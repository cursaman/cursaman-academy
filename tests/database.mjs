import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const db = new PGlite();
const sql = readFileSync(
  new URL("../supabase/migrations/20261217142330_academy.sql", import.meta.url),
  "utf8",
);
const rows = async (q) => (await db.query(q)).rows;
try {
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
create schema auth; grant usage on schema auth to authenticated;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql as $$select current_setting('test.uid')::uuid$$;
create table public.other_data (id int); insert into public.other_data values(1);
alter default privileges in schema public grant all on tables to anon,authenticated,service_role;`);
  await db.exec(sql);
  assert.equal(
    (
      await rows(
        "select * from pg_tables where schemaname='public' and rowsecurity and left(tablename,8)='academy_'",
      )
    ).length,
    16,
  );
  assert.deepEqual(await rows("select * from public.other_data"), [{ id: 1 }]);
  await db.exec(`insert into auth.users values(gen_random_uuid()),(gen_random_uuid()),(gen_random_uuid());
insert into public.academy_profiles(auth_user_id,display_name,active) select id,'test',true from auth.users limit 2;
select set_config('test.uid',(select id::text from auth.users where id not in (select auth_user_id from public.academy_profiles)),false);
update public.academy_courses set published=false where position=1;
set role anon;`);
  assert.equal((await rows("select * from public.academy_courses")).length, 5);
  await assert.rejects(rows("select * from public.academy_profiles"), {
    code: "42501",
  });
  await db.exec("reset role; set role authenticated;");
  assert.equal((await rows("select * from public.academy_profiles")).length, 0);
  await db.exec(
    "reset role; select set_config('test.uid',(select auth_user_id::text from public.academy_profiles limit 1),false); set role authenticated",
  );
  assert.equal((await rows("select * from public.academy_profiles")).length, 1);
  await assert.rejects(
    rows("update public.academy_profiles set role='admin'"),
    { code: "42501" },
  );
  await (await import("./consultations.mjs")).checkConsultations(db);
  await (await import("./members.mjs")).checkMembers(db);
  await db.exec("reset role; delete from auth.users; set role authenticated");
  assert.equal((await rows("select * from public.academy_profiles")).length, 0);
  console.log("PASS: schema, isolation, RLS, account deletion, grants");
} finally {
  await db.close();
}
