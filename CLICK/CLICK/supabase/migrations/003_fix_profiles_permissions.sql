-- Repair migration: grants, RLS policies, signup trigger, create_profile RPC,
-- and scalability indexes.
-- Idempotent — safe to run multiple times.
-- Run this if the app reports "permission denied for table …", missing profiles
-- after signup, or any 42501 / PGRST errors.

-- ---------------------------------------------------------------------------
-- 1. Table-level grants (Postgres 42501 without these, even with RLS policies)
--
--    anon   = unauthenticated HTTP requests (public reads only)
--    authenticated = logged-in users (read + write, constrained by RLS)
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

grant select on table public.profiles to anon;
grant select, insert, update on table public.profiles to authenticated;

grant select on table public.topics to anon;
grant select, insert, update on table public.topics to authenticated;

grant select on table public.remixes to anon;
grant select, insert, update on table public.remixes to authenticated;

grant select on table public.clicks to anon;
grant select, insert, delete on table public.clicks to authenticated;

-- ---------------------------------------------------------------------------
-- 2. RLS policies (idempotent recreate)
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.topics enable row level security;
alter table public.remixes enable row level security;
alter table public.clicks enable row level security;

-- Profiles
drop policy if exists "Profiles are viewable by everyone" on public.profiles;
create policy "Profiles are viewable by everyone"
  on public.profiles for select
  using (true);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Topics
drop policy if exists "Topics are viewable by everyone" on public.topics;
create policy "Topics are viewable by everyone"
  on public.topics for select
  using (true);

drop policy if exists "Authenticated users can create topics" on public.topics;
create policy "Authenticated users can create topics"
  on public.topics for insert
  with check (auth.uid() = author_id);

drop policy if exists "Authors can update own topics" on public.topics;
create policy "Authors can update own topics"
  on public.topics for update
  using (auth.uid() = author_id)
  with check (auth.uid() = author_id);

-- Remixes
drop policy if exists "Remixes are viewable by everyone" on public.remixes;
create policy "Remixes are viewable by everyone"
  on public.remixes for select
  using (true);

drop policy if exists "Authenticated users can create remixes" on public.remixes;
create policy "Authenticated users can create remixes"
  on public.remixes for insert
  with check (auth.uid() = author_id);

-- Clicks
drop policy if exists "Clicks are viewable by everyone" on public.clicks;
create policy "Clicks are viewable by everyone"
  on public.clicks for select
  using (true);

drop policy if exists "Users can add clicks" on public.clicks;
create policy "Users can add clicks"
  on public.clicks for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can remove own clicks" on public.clicks;
create policy "Users can remove own clicks"
  on public.clicks for delete
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- 3. Auto-create profile on signup (security definer bypasses RLS)
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username, email)
  values (
    new.id,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'username'), ''),
      split_part(coalesce(new.email, ''), '@', 1),
      'user'
    ),
    coalesce(new.email, '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 4. RPC fallback for profile creation (validates caller identity)
-- ---------------------------------------------------------------------------
create or replace function public.create_profile(
  user_id uuid,
  user_username text,
  user_email text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or auth.uid() <> user_id then
    raise exception 'Not authorized to create profile for this user';
  end if;

  insert into public.profiles (id, username, email)
  values (
    user_id,
    coalesce(nullif(trim(user_username), ''), 'user'),
    coalesce(user_email, '')
  )
  on conflict (id) do nothing;
end;
$$;

revoke all on function public.create_profile(uuid, text, text) from public;
grant execute on function public.create_profile(uuid, text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- 5. Scalability indexes
-- ---------------------------------------------------------------------------
create index if not exists topics_author_id_idx on public.topics (author_id);
create index if not exists remixes_author_id_idx on public.remixes (author_id);
create index if not exists clicks_user_id_idx on public.clicks (user_id, target_type);
create index if not exists clicks_target_idx on public.clicks (target_id, target_type);
