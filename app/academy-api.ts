export async function academy(path: string, init: RequestInit = {}) {
  const base = process.env.ACADEMY_SUPABASE_URL,
    key = process.env.ACADEMY_SUPABASE_PUBLISHABLE_KEY;
  if (!base || !key) throw new Error("Missing academy configuration");
  return fetch(new URL(path, base), {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
    headers: {
      apikey: key,
      "Content-Type": "application/json",
      ...init.headers,
    },
  });
}
