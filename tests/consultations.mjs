import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
const dir = new URL("../supabase/migrations/", import.meta.url);
export async function checkConsultations(db) {
  const migration = readFileSync(
    new URL(
      readdirSync(dir).find((n) => n.endsWith("_consultations.sql")),
      dir,
    ),
    "utf8",
  );
  const rows = async (q) => (await db.query(q)).rows;
  const token = async (v) =>
    db.query("select set_config('request.headers',$1,false)", [
      JSON.stringify({ "x-academy-token": v }),
    ]);
  const hashes = await rows(
    "select encode(sha256('test'),'hex') as a,encode(sha256('expire'),'hex') as b",
  );
  let i = 0;
  await db.exec(
    "reset role;begin;" +
      migration.replace(/[a-f0-9]{64}/g, () =>
        i++ ? hashes[0].b : hashes[0].a,
      ) +
      "commit;",
  );
  const insert =
    "insert into public.academy_consultations(name,phone,consent_version) values('test','01000000000','v1-30d-transfer')";
  const list = "select status from public.academy_consultations";
  await db.exec("set role anon");
  await assert.rejects(rows(insert), { code: "42501" });
  await token("test");
  await rows(insert);
  await assert.rejects(rows(insert), { code: "PT429" });
  await assert.rejects(rows(list), { code: "42501" });
  await db.exec("reset role;set role authenticated");
  assert.deepEqual(await rows(list), []);
  await db.exec(
    "reset role;update public.academy_profiles set role='admin' where auth_user_id=auth.uid();set role authenticated",
  );
  assert.deepEqual(await rows(list), [{ status: "new" }]);
  await rows("update public.academy_consultations set status='contacted'");
  await assert.rejects(
    rows("update public.academy_consultations set phone='000000000'"),
    { code: "42501" },
  );
  await db.exec(
    "reset role;update public.academy_consultations set created_at=now()-interval '31 days';set role anon;select public.academy_expire_consultations();reset role",
  );
  assert.equal((await rows(list)).length, 1);
  await db.exec("set role anon");
  await token("expire");
  await db.exec("select public.academy_expire_consultations();reset role");
  assert.equal((await rows(list)).length, 0);
  console.log("PASS: intake, duplicate prevention, admin status, expiry");
}
