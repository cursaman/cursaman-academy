import { details } from "./course-data";

export type CourseCardData = Omit<(typeof details)[number], "desc"> & {
  desc: string;
};

// Only known public routes have a detail page and an icon.
export async function catalog() {
  const url = process.env.ACADEMY_SUPABASE_URL;
  const key = process.env.ACADEMY_SUPABASE_PUBLISHABLE_KEY;
  const fallback = { source: "local", courses: details };
  if (!url || !key) return fallback;
  try {
    const endpoint = new URL("/rest/v1/academy_courses", url);
    endpoint.search =
      "?select=slug,description&published=eq.true&order=position.asc";
    const response = await fetch(endpoint, {
      headers: { apikey: key },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) throw new Error();
    const rows: unknown = await response.json();
    if (!Array.isArray(rows)) throw new Error();
    const courses: CourseCardData[] = [];
    for (const row of rows) {
      if (typeof row?.slug !== "string" || typeof row.description !== "string")
        throw new Error();
      const course = details.find((c) => c.slug === row.slug);
      if (course) courses.push({ ...course, desc: row.description });
    }
    return { source: "supabase", courses };
  } catch {
    console.warn("Academy catalog unavailable. Using public static courses.");
    return fallback;
  }
}
