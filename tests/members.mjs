import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
export async function checkMembers(db) {
  const dir = new URL("../supabase/migrations/", import.meta.url);
  const sql = readFileSync(
    new URL(
      readdirSync(dir).find((x) => x.endsWith("_members.sql")),
      dir,
    ),
    "utf8",
  );
  await db.exec(
    "reset role;select set_config('test.uid',(select id::text from auth.users where id not in (select auth_user_id from public.academy_profiles)),false);alter table auth.users add column email_confirmed_at timestamptz;begin;" +
      sql +
      "commit;set role authenticated",
  );
  const run = async (q) => (await db.query(q)).rows;
  const insert =
    "insert into public.academy_profiles(auth_user_id,display_name,active,agreement_version) values(auth.uid(),'Test',true,'2026-12-v1')";
  await assert.rejects(run(insert), { code: "42501" });
  await db.exec(
    "reset role;update auth.users set email_confirmed_at=now() where id=auth.uid();set role authenticated",
  );
  await assert.rejects(run(insert.replace("auth.uid()", "gen_random_uuid()")), {
    code: "42501",
  });
  await assert.rejects(run(insert.replace("'2026-12-v1'", "null")), {
    code: "42501",
  });
  await run(insert);
  await assert.rejects(run(insert), { code: "23505" });
  assert.deepEqual(await run("select role from public.academy_profiles"), [
    { role: "student" },
  ]);
  await assert.rejects(run("update public.academy_profiles set role='admin'"), {
    code: "42501",
  });
  await run("update public.academy_profiles set display_name='Edited'");
  await db.exec(
    "reset role;update public.academy_profiles set active=false where auth_user_id=auth.uid();set role authenticated",
  );
  assert.deepEqual(await run("select role from public.academy_profiles"), []);
  await assert.rejects(run(insert), { code: "23505" });
  await assert.rejects(run("update public.academy_profiles set active=true"), {
    code: "42501",
  });
  console.log("PASS: verified signup, ownership, duplicate, edit, suspension");
}
