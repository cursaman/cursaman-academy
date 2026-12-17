import { cookies } from "next/headers";
import { academy } from "./academy-api";
export const sessionKey = "academy-session";
export const options = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};
export async function saveSession(session: {
  access_token: string;
  expires_in: number;
}) {
  if (!session.access_token || !session.expires_in) throw new Error();
  const jar = await cookies();
  jar.set(sessionKey, session.access_token, {
    ...options,
    maxAge: Math.min(session.expires_in, 1800),
  });
}
export async function authPost(path: string, body: unknown) {
  const result = await academy("/auth/v1/" + path, {
    method: "POST",
    body: JSON.stringify(body),
  });
  if (!result.ok) throw new Error("Authentication unavailable");
  return result.json();
}
type Profile = {
  role: "student" | "admin" | "instructor";
  display_name: string;
  phone: string | null;
};
export async function member() {
  const token = (await cookies()).get(sessionKey)?.value;
  if (!token) return null;
  try {
    const headers = { Authorization: "Bearer " + token };
    const user = await academy("/auth/v1/user", { headers });
    if (!user.ok) return null;
    const { id, email, email_confirmed_at } = await user.json();
    if (!id || !email_confirmed_at) return null;
    const response = await academy(
      "/rest/v1/academy_profiles?select=role,display_name,phone&auth_user_id=eq." +
        encodeURIComponent(id),
      { headers },
    );
    if (!response.ok) return null;
    const profiles: Profile[] = await response.json();
    return { id, email, token, profile: profiles[0] };
  } catch {
    return null;
  }
}
