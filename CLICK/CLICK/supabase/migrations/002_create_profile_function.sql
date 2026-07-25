-- Security-definer function to create a profile.
-- Runs as the owner (superuser) so it bypasses RLS.
-- Authenticated users may call it via supabase.rpc().
create or replace function public.create_profile (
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
