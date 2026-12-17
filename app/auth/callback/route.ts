import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { authPost, options, saveSession } from "../../member";
export async function GET(request: Request) {
  const jar = await cookies();
  const code = new URL(request.url).searchParams.get("code");
  const [kind, verifier] = (jar.get("academy-flow")?.value || "").split(".");
  if (!code || !verifier) redirect("/login?error=expired");
  jar.delete("academy-flow");
  try {
    const session = await authPost("token?grant_type=pkce", {
      auth_code: code,
      code_verifier: verifier,
    });
    if (!session.access_token) throw new Error();
    if (kind === "recover")
      jar.set("academy-recovery", session.access_token, {
        ...options,
        maxAge: 600,
      });
    else await saveSession(session);
  } catch {
    redirect("/login?error=expired");
  }
  redirect(kind === "recover" ? "/reset-password" : "/signup/complete");
}
