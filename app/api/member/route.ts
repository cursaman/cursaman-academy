import { member } from "../../member";
export async function GET() {
  const user = await member();
  return Response.json(
    { loggedIn: Boolean(user), admin: user?.profile?.role === "admin" },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
