import { Button, Card } from "../../components/ui";
export const metadata = { title: "아카데미 소개 | 커사맨 AI 아카데미" };
export default function About() {
  return (
    <>
      <section className="business section">
        <span className="label">ABOUT / CURSAMAN</span>
        <h1>배움에서 실전으로.</h1>
        <p>AI를 활용해 스스로 결과물을 만드는 실무 중심 교육을 준비합니다.</p>
      </section>
      <section className="section">
        <h2>교육 철학</h2>
        <div className="grid">
          {[
            ["쉽게 시작하기", "처음 배우는 분도 이해할 수 있는 단계별 실습"],
            ["직접 만들기", "홈페이지, 콘텐츠, 업무 자동화 프로젝트"],
            ["실무에 연결하기", "개인 목표와 기업 업무에 적용하는 교육"],
          ].map(([t, d]) => (
            <Card key={t}>
              <h3>{t}</h3>
              <p>{d}</p>
            </Card>
          ))}
        </div>
        <div className="infoActions">
          <Button href="/facilities">교육 시설 안내 ↗</Button>
          <Button href="/instructors">대표 및 강사 소개 ↗</Button>
        </div>
      </section>
    </>
  );
}
