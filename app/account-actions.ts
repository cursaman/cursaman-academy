"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { randomBytes, createHash } from "node:crypto";
import { academy } from "./academy-api";
import { member, authPost, options, sessionKey, saveSession } from "./member";

async function start(
  kind: "signup" | "recover",
  email: string,
  password?: string,
) {
  const verifier = randomBytes(48).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  const jar = await cookies();
  jar.set("academy-flow", kind + "." + verifier, { ...options, maxAge: 3600 });
  const callback =
    process.env.NODE_ENV === "production"
      ? "https://cursaman-academy.vercel.app/auth/callback"
      : "http://localhost:3000/auth/callback";
  return authPost(kind + "?redirect_to=" + encodeURIComponent(callback), {
    email,
    password,
    code_challenge: challenge,
    code_challenge_method: "s256",
  });
}
export async function authenticate(data: FormData) {
  const email = String(data.get("email") || "").trim(),
    password = String(data.get("password") || "");
  const kind = data.get("mode");
  const path =
    kind === "signup"
      ? "/signup"
      : kind === "recover"
        ? "/forgot-password"
        : "/login";
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 254)
    redirect(path + "?error=email");
  if (
    kind === "signup" &&
    (password.length < 10 ||
      password !== data.get("repeat") ||
      !data.has("accountConsent"))
  )
    redirect(path + "?error=password");
  if (password.length > 128) redirect(path + "?error=password");
  let destination = "/mypage";
  try {
    if (kind === "recover") {
      await start("recover", email);
      destination = "/forgot-password?notice=mail";
    } else if (kind === "signup") {
      const session = await start("signup", email, password);
      if (session.access_token) {
        await saveSession(session);
        destination = "/signup/complete";
      } else destination = "/signup?notice=mail";
    } else {
      const session = await authPost("token?grant_type=password", {
        email,
        password,
      });
      await saveSession(session);
    }
  } catch {
    redirect(path + "?error=auth");
  }
  redirect(destination);
}
export async function saveProfile(data: FormData) {
  const user = await member();
  if (!user) redirect("/login");
  const display_name = String(data.get("name") || "").trim(),
    phone = String(data.get("phone") || "").replace(/[\s-]/g, "");
  const join = data.get("join") === "yes";
  const dest = join ? "/signup/complete" : "/mypage";
  if (join && user.profile) redirect("/mypage");
  if (!join && !user.profile) redirect("/signup/complete");
  if (
    !display_name ||
    display_name.length > 40 ||
    (phone && !/^0[1-9]\d{7,9}$/.test(phone)) ||
    (join &&
      (!data.has("terms") || !data.has("privacy") || !data.has("transfer")))
  )
    redirect(dest + "?error=profile");
  let ok = false;
  try {
    const response = await academy(
      "/rest/v1/academy_profiles" + (join ? "" : "?auth_user_id=eq." + user.id),
      {
        method: join ? "POST" : "PATCH",
        headers: {
          Authorization: "Bearer " + user.token,
          Prefer: "return=representation",
        },
        body: JSON.stringify({
          display_name,
          phone: phone || null,
          ...(join
            ? {
                auth_user_id: user.id,
                agreement_version: "2026-12-v1",
                active: true,
              }
            : {}),
        }),
      },
    );
    ok = response.ok && (await response.json()).length === 1;
  } catch {}
  if (!ok) redirect(dest + "?error=save");
  redirect("/mypage?notice=" + (join ? "joined" : "saved"));
}
export async function logout() {
  const jar = await cookies();
  const token = jar.get(sessionKey)?.value;
  jar.delete(sessionKey);
  jar.delete("academy-flow");
  jar.delete("academy-recovery");
  jar.set("academy-admin", "", { path: "/admin/consultations", maxAge: 0 });
  if (token)
    await academy("/auth/v1/logout?scope=local", {
      method: "POST",
      headers: { Authorization: "Bearer " + token },
    }).catch(() => {});
  redirect("/login?notice=logout");
}
export async function resetPassword(data: FormData) {
  const jar = await cookies();
  const token = jar.get("academy-recovery")?.value;
  if (!token) redirect("/forgot-password?error=expired");
  const password = String(data.get("password") || "");
  if (
    password.length < 10 ||
    password.length > 128 ||
    password !== data.get("repeat")
  )
    redirect("/reset-password?error=password");
  const r = await academy("/auth/v1/user", {
    method: "PUT",
    headers: { Authorization: "Bearer " + token },
    body: JSON.stringify({ password }),
  }).catch(() => null);
  if (!r?.ok) redirect("/reset-password?error=auth");
  jar.delete("academy-recovery");
  jar.delete(sessionKey);
  redirect("/login?notice=reset");
}
