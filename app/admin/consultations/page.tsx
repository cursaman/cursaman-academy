import { sessionKey as cookie } from "../../member";
import { logout } from "../../account-actions";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { academy } from "../../academy-api";
import { details } from "../../course-data";
import Refresh from "./Refresh";
export const metadata = {
  title: "상담 관리",
  robots: { index: false, follow: false },
};
const path = "/admin/consultations";
const states = { new: "접수", contacted: "상담 중", closed: "완료" };
type Inquiry = {
  id: string;
  name: string;
  phone: string;
  message: string | null;
  course_slug: string | null;
  created_at: string;
  status: keyof typeof states;
};
async function isAdmin(token: string) {
  const r = await academy(
    "/rest/v1/academy_profiles?select=role&role=eq.admin&active=is.true",
    { headers: { Authorization: "Bearer " + token } },
  );
  return r.ok && (await r.json()).length === 1;
}
async function change(data: FormData) {
  "use server";
  const token = (await cookies()).get(cookie)?.value;
  const id = String(data.get("id")),
    status = String(data.get("status")),
    old = String(data.get("old"));
  if (
    !token ||
    !/^[-a-f0-9]{36}$/.test(id) ||
    !Object.hasOwn(states, status) ||
    !Object.hasOwn(states, old)
  )
    redirect(path + "?notice=failed");
  let saved = false;
  try {
    const r = await academy(
      "/rest/v1/academy_consultations?id=eq." +
        id +
        "&status=eq." +
        old +
        "&select=id",
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer " + token,
          Prefer: "return=representation",
        },
        body: JSON.stringify({ status }),
      },
    );
    saved = r.ok && (await r.json()).length === 1;
  } catch {}
  redirect(path + "?notice=" + (saved ? "saved" : "failed"));
}
export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; page?: string }>;
}) {
  const { notice, page } = await searchParams;
  const current = Math.max(1, Math.min(10000, parseInt(page || "1") || 1));
  const token = (await cookies()).get(cookie)?.value;
  let rows: Inquiry[] | null = null;
  try {
    if (token && (await isAdmin(token))) {
      const r = await academy(
        "/rest/v1/academy_consultations?select=id,name,phone,message,course_slug,created_at,status&order=created_at.desc,id.desc&limit=21&offset=" +
          (current - 1) * 20,
        { headers: { Authorization: "Bearer " + token } },
      );
      if (r.ok) rows = await r.json();
    }
  } catch {}
  return (
    <section className="section inbox">
      <span className="label">ACADEMY / ADMIN</span>
      <h1>상담 관리</h1>
      {!rows ? (
        <div>
          <p>활성 아카데미 관리자만 접근할 수 있습니다.</p>
          <a className="btn" href={token ? "/mypage" : "/login"}>
            {token ? "내 계정 확인" : "관리자 로그인"}
          </a>
        </div>
      ) : (
        <>
          <form action={logout}>
            <button className="btn">로그아웃</button>
          </form>
          <Refresh />
          {notice === "failed" && (
            <p role="alert">변경하지 못했습니다. 최신 상태를 확인하세요.</p>
          )}
          {notice === "saved" && <p role="status">상태를 변경했습니다.</p>}
          {!rows.length && <p>상담 내역이 없습니다.</p>}
          {rows.slice(0, 20).map((row) => (
            <article className="card" key={row.id}>
              <strong>
                {states[row.status]} ·{" "}
                {new Date(row.created_at).toLocaleString("ko-KR", {
                  timeZone: "Asia/Seoul",
                })}
              </strong>
              <h3>
                {row.name} · {row.phone}
              </h3>
              <p>
                {details.find((c) => c.slug === row.course_slug)?.title ??
                  "기타 문의"}
              </p>
              <p style={{ whiteSpace: "pre-wrap" }}>{row.message}</p>
              <form action={change}>
                <input type="hidden" name="id" value={row.id} />
                <input type="hidden" name="old" value={row.status} />
                <label>
                  진행 상태
                  <select name="status" defaultValue={row.status}>
                    {Object.entries(states).map(([v, label]) => (
                      <option key={v} value={v}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                <button className="btn">상태 저장</button>
              </form>
            </article>
          ))}
          {current > 1 && (
            <a href={path + "?page=" + (current - 1)}>← 이전　</a>
          )}
          {rows.length > 20 && (
            <a href={path + "?page=" + (current + 1)}>다음 →</a>
          )}
        </>
      )}
    </section>
  );
}
