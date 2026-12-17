"use server";
import { academy } from "./academy-api";
import { details } from "./course-data";
import { after } from "next/server";

async function notifyAdmin() {
  const key = process.env.ACADEMY_RESEND_KEY;
  const from = process.env.ACADEMY_ALERT_FROM;
  const to = process.env.ACADEMY_ALERT_TO;
  if (!key || !from || !to) return;
  try {
    const result = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(5000),
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: "커사맨 AI 아카데미 신규 상담",
        text: "새 상담이 접수됐습니다. 관리자 화면에서 확인해 주세요.",
      }),
    });
    if (!result.ok) throw new Error();
  } catch {
    console.warn("Academy notification failed");
  }
}

export async function submitInquiry(data: FormData) {
  if (!(data instanceof FormData)) return "invalid";
  const get = (name: string) => String(data.get(name) ?? "").trim();
  const name = get("name"),
    phone = get("phone").replace(/[-\s]/g, ""),
    message = get("message");
  const course = details.find((c) => c.title === get("course"));
  if (
    !name ||
    name.length > 50 ||
    !/^0[1-9]\d{7,9}$/.test(phone) ||
    message.length > 2000 ||
    (!course && get("course") !== "기타 문의") ||
    get("privacy") !== "on" ||
    get("transfer") !== "on"
  )
    return "invalid";
  const secret = process.env.ACADEMY_INTAKE_SECRET;
  if (!secret) return "error";
  try {
    const res = await academy("/rest/v1/academy_consultations", {
      method: "POST",
      headers: { "x-academy-token": secret, Prefer: "return=minimal" },
      body: JSON.stringify({
        name,
        phone,
        message: message || null,
        course_slug: course?.slug ?? null,
        consent_version: "v1-30d-transfer",
      }),
    });
    if (res.status !== 201) return res.status === 429 ? "retry" : "error";
    after(notifyAdmin);
    return "sent";
  } catch {
    return "error";
  }
}
