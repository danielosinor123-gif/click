-- Click MVP schema

create extension if not exists "pgcrypto";

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  username text unique not null,
  email text not null,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table public.topics (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  author_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  click_count integer not null default 0
);

create table public.remixes (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.topics (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  remix_type text not null,
  content text not null,
  created_at timestamptz not null default now(),
  click_count integer not null default 0
);

create type public.click_target_type as enum ('topic', 'remix');

create table public.clicks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  target_id uuid not null,
  target_type public.click_target_type not null,
  created_at timestamptz not null default now(),
  unique (user_id, target_id, target_type)
);

create index topics_created_at_idx on public.topics (created_at desc);
create index remixes_topic_id_idx on public.remixes (topic_id, created_at desc);
create index clicks_target_idx on public.clicks (target_id, target_type);

create or replace function public.handle_new_user ()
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

create trigger on_auth_user_created
after insert on auth.users for each row
execute function public.handle_new_user ();

create or replace function public.increment_click_count ()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.target_type = 'topic' then
    update public.topics
    set click_count = click_count + 1
    where id = new.target_id;
  else
    update public.remixes
    set click_count = click_count + 1
    where id = new.target_id;
  end if;
  return new;
end;
$$;

create trigger on_click_insert
after insert on public.clicks for each row
execute function public.increment_click_count ();

create or replace function public.decrement_click_count ()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.target_type = 'topic' then
    update public.topics
    set click_count = greatest(click_count - 1, 0)
    where id = old.target_id;
  else
    update public.remixes
    set click_count = greatest(click_count - 1, 0)
    where id = old.target_id;
  end if;
  return old;
end;
$$;

create trigger on_click_delete
after delete on public.clicks for each row
execute function public.decrement_click_count ();

alter table public.profiles enable row level security;
alter table public.topics enable row level security;
alter table public.remixes enable row level security;
alter table public.clicks enable row level security;

create policy "Profiles are viewable by everyone"
on public.profiles for select
using (true);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid () = id)
  with check (auth.uid () = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid () = id);

create policy "Topics are viewable by everyone"
on public.topics for select
using (true);

create policy "Authenticated users can create topics"
on public.topics for insert
with check (auth.uid () = author_id);

create policy "Authors can update own topics"
on public.topics for update
using (auth.uid () = author_id)
with check (auth.uid () = author_id);

create policy "Remixes are viewable by everyone"
on public.remixes for select
using (true);

create policy "Authenticated users can create remixes"
on public.remixes for insert
with check (auth.uid () = author_id);

create policy "Clicks are viewable by everyone"
on public.clicks for select
using (true);

create policy "Users can add clicks"
on public.clicks for insert
with check (auth.uid () = user_id);

create policy "Users can remove own clicks"
  on public.clicks for delete
  using (auth.uid () = user_id);

grant usage on schema public to anon, authenticated;

grant select on public.profiles to anon;
grant select, insert, update on public.profiles to authenticated;

grant select on public.topics to anon;
grant select, insert, update on public.topics to authenticated;

grant select on public.remixes to anon;
grant select, insert, update on public.remixes to authenticated;

grant select on public.clicks to anon;
grant select, insert, delete on public.clicks to authenticated;
