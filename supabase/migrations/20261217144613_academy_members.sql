set local lock_timeout='3s';
alter table public.academy_profiles
  add column phone text check (phone is null or phone ~ '^0[1-9][0-9]{7,9}$'),
  add column agreement_version text,
  add column joined_at timestamptz;

-- Check verified email against Auth without exposing auth.users to the Data API.
create function academy_private.academy_validate_member() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if new.auth_user_id is distinct from auth.uid() or not exists (
    select 1 from auth.users where id=auth.uid() and email_confirmed_at is not null
  ) then raise insufficient_privilege; end if;
  new.joined_at := now();
  return new;
end $$;
revoke all on function academy_private.academy_validate_member() from public,anon,authenticated;
create trigger academy_validate_member before insert on public.academy_profiles
for each row when (new.agreement_version is not null)
execute function academy_private.academy_validate_member();

grant insert(auth_user_id,display_name,phone,active,agreement_version),
      update(display_name,phone) on public.academy_profiles to authenticated;
create policy academy_student_join on public.academy_profiles for insert to authenticated
with check (
  auth_user_id=(select auth.uid()) and active and role='student'
  and agreement_version='2026-12-v1' and joined_at=now()
  and length(btrim(display_name)) between 1 and 40
);
create policy academy_member_edit on public.academy_profiles for update to authenticated
using (active and auth_user_id=(select auth.uid()))
with check (active and auth_user_id=(select auth.uid()) and length(btrim(display_name)) between 1 and 40);
