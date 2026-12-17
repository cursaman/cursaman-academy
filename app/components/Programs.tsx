"use client";
import { useState } from "react";
import Link from "next/link";
import type { CourseCardData } from "../catalog";
import { Card } from "./ui";
const icons = {
  "generative-ai": "M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9Z",
  "web-development": "M8 6L2 12L8 18M16 6L22 12L16 18M14 3L10 21",
  "ai-content": "M3 4H21V20H3ZM10 8L16 12L10 16Z",
  automation: "M3 10V5H18L15 2M21 14V19H6L9 22M8 12H16",
  "vibe-coding": "M2 7L12 2L22 7L12 12ZM2 12L12 17L22 12M2 17L12 22L22 17",
  "enterprise-ax": "M3 21V11H9V21M9 21V3H17V21M17 9H21V21H2M12 7H14M12 11H14",
};
function CourseCard({ course: c }: { course: CourseCardData }) {
  return (
    <Card>
      <div className="cardTop">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        >
          <path d={icons[c.slug]} />
        </svg>
        <span>
          {c.n} / {c.type}
        </span>
      </div>
      <h3>
        <Link href={"/courses/" + c.slug}>{c.title}</Link>
      </h3>
      <p>{c.desc}</p>
      <div className="cardBottom">
        <span>
          {c.duration} · {c.level}
        </span>
        <strong>상세보기 ↗</strong>
      </div>
    </Card>
  );
}
export default function Programs({
  courses,
  source,
}: {
  courses: readonly CourseCardData[];
  source: string;
}) {
  const [filter, setFilter] = useState("전체");
  return (
    <section className="section" id="courses" data-source={source}>
      <div className="sectionHead">
        <div>
          <span className="label">01 / PROGRAMS</span>
          <h2>실무 중심 교육과정</h2>
          <p>목표에 맞는 과정을 선택하고 직접 결과물을 만들어 보세요.</p>
        </div>
        <div className="filters">
          {["전체", "입문", "개발", "콘텐츠", "업무"].map((t) => (
            <button
              key={t}
              aria-pressed={filter === t}
              onClick={() => setFilter(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      <div className="grid" aria-live="polite">
        {courses
          .filter((c) => filter === "전체" || c.type === filter)
          .map((c) => (
            <CourseCard key={c.slug} course={c} />
          ))}
      </div>
    </section>
  );
}
