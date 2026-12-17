import Hero from "./components/Hero";
import Programs from "./components/Programs";
import Consultation from "./components/Consultation";
import { Button } from "./components/ui";
import { catalog } from "./catalog";
export const revalidate = 300;
export default async function Home() {
  const { courses, source } = await catalog();
  return (
    <>
      <Hero />
      <div className="trustStrip" aria-label="교육 특징">
        <div>
          <strong>{String(courses.length).padStart(2, "0")}</strong>
          <span>실무 중심 교육과정</span>
        </div>
        <div>
          <strong>PROJECT</strong>
          <span>직접 만드는 결과물</span>
        </div>
        <div>
          <strong>BUSAN</strong>
          <span>부산 오프라인 교육 준비 중</span>
        </div>
      </div>
      <Programs courses={courses} source={source} />
      <section className="about section" id="about">
        <div>
          <span className="label">02 / ABOUT US</span>
          <h2>
            기술을 넘어
            <br />
            실제 결과물로.
          </h2>
          <p>
            IT 실무 경험을 바탕으로 초보자도 따라갈 수 있는 단계별 프로젝트
            교육을 지향합니다.
          </p>
          <div className="infoActions">
            <Button href="/about">소개 더보기 ↗</Button>
            <Button href="/facilities">시설 안내 ↗</Button>
          </div>
        </div>
        <div className="features">
          {[
            ["01", "초보자 맞춤", "기초부터 차근차근"],
            ["02", "프로젝트 실습", "나만의 홈페이지와 콘텐츠"],
            ["03", "실무 연결", "업무 개선과 창업 아이디어"],
          ].map(([n, t, d]) => (
            <div key={n}>
              <span>{n}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </section>
      <Consultation />
    </>
  );
}
