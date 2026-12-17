import { academy } from "../../../academy-api";
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== "Bearer " + secret)
    return new Response(null, { status: 401 });
  try {
    const res = await academy("/rest/v1/rpc/academy_expire_consultations", {
      method: "POST",
      headers: { "x-academy-token": secret },
      body: "{}",
    });
    if (res.ok) return new Response(null, { status: 204 });
  } catch {}
  return new Response(null, { status: 503 });
}
