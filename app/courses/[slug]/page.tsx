import { Button, Card } from "../../components/ui";
import { notFound } from "next/navigation";
import { details } from "../../course-data";
export function generateStaticParams() {
  return details.map((c) => ({ slug: c.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const c = details.find((x) => x.slug === slug);
  return { title: c ? c.title + " | 커사맨 AI 아카데미" : "교육과정" };
}
export default async function CoursePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const c = details.find((x) => x.slug === slug);
  if (!c) notFound();
  return (
    <>
      <section className="business section">
        <span className="label">PROGRAM / {c.level}</span>
        <h1>{c.title}</h1>
        <p>{c.audience}</p>
        <Button href={"/?course=" + encodeURIComponent(c.title) + "#contact"}>
          관심 과정 상담 ↗
        </Button>
      </section>
      <section className="section">
        <div className="grid">
          {[
            ["교육기간", c.duration],
            ["활용 도구", c.tools],
            ["최종 결과물", c.result],
          ].map(([k, v]) => (
            <Card key={k}>
              <span className="label">{k}</span>
              <h3>{v}</h3>
            </Card>
          ))}
        </div>
        <h2>교육 커리큘럼</h2>
        <div className="curriculum">
          {c.weeks.map((w, i) => (
            <div key={w}>
              <b>
                {c.slug === "enterprise-ax" ? "단계" : "주차"} {i + 1}
              </b>
              <span>{w}</span>
            </div>
          ))}
        </div>
        <p>
          개설 준비용 교육 계획입니다. 일정, 수강료, 도구 이용 비용 및 세부
          내용은 확정 후 안내합니다.
        </p>
        <Button href={"/?course=" + encodeURIComponent(c.title) + "#contact"}>
          상담 초안 작성
        </Button>
      </section>
    </>
  );
}
