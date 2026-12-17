-- Only SHA-256 digests are stored here. Rotate with matching Vercel secrets.
set local lock_timeout='3s';
create schema academy_private;
revoke all on schema academy_private from public, anon, authenticated;
create index academy_consultations_phone_time on public.academy_consultations(phone,created_at);
create index academy_consultations_time on public.academy_consultations(created_at);
alter table public.academy_consultations alter column consent_at set default now();

-- Private trigger checks quotas across rows without granting applicants SELECT.
create function academy_private.academy_check_intake() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if encode(sha256(convert_to(current_setting('request.headers',true)::jsonb->>'x-academy-token','UTF8')),'hex')
     is distinct from '4fc29d3286b00d672014b75ac686f43b2faeab58b3ade728c4d713c8c51bd8b1' then
    raise insufficient_privilege;
  end if;
  if new.phone !~ '^0[1-9][0-9]{7,9}$' or length(trim(new.name)) not between 1 and 50
     or new.consent_version <> 'v1-30d-transfer' or
     (new.course_slug is not null and not exists
       (select from public.academy_courses where slug=new.course_slug and published)) then
    raise check_violation;
  end if;
  perform pg_advisory_xact_lock(hashtext('academy_intake'),1);
  if exists(select from public.academy_consultations where phone=new.phone and created_at>now()-interval '2 minutes')
     or (select count(*) from public.academy_consultations where created_at>now()-interval '1 minute')>=30 then
    raise sqlstate 'PT429' using message='Please retry later';
  end if;
  return new;
end $$;
revoke all on function academy_private.academy_check_intake() from public,anon,authenticated;
create trigger academy_check_intake before insert on public.academy_consultations
for each row execute function academy_private.academy_check_intake();

grant insert(name,phone,message,course_slug,consent_version) on public.academy_consultations to anon;
create policy academy_intake on public.academy_consultations for insert to anon
with check (status='new' and consent_at=now() and created_at=now());

grant select, update(status) on public.academy_consultations to authenticated;
create policy academy_admin_read on public.academy_consultations for select to authenticated
using (exists(select from public.academy_profiles where auth_user_id=(select auth.uid()) and active and role='admin'));
create policy academy_admin_status on public.academy_consultations for update to authenticated
using (exists(select from public.academy_profiles where auth_user_id=(select auth.uid()) and active and role='admin'))
with check (exists(select from public.academy_profiles where auth_user_id=(select auth.uid()) and active and role='admin'));

-- The invoker cannot select rows. DELETE without WHERE only reaches rows allowed by RLS.
grant delete on public.academy_consultations to anon;
create policy academy_expiry on public.academy_consultations for delete to anon using (
  created_at <= now()-interval '29 days' and
  encode(sha256(convert_to(current_setting('request.headers',true)::jsonb->>'x-academy-token','UTF8')),'hex')='70eb5d9ec6c026e2f3a86e237d2241fd616bf2e51425a96f98957f5ca05388d0'
);
create function public.academy_expire_consultations() returns void
language sql security invoker set search_path='' as $$
  delete from public.academy_consultations;
$$;
revoke all on function public.academy_expire_consultations() from public,authenticated,service_role;
grant execute on function public.academy_expire_consultations() to anon;
