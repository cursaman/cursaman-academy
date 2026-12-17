import { Button, Card } from "../../components/ui";
export const metadata = { title: "대표 및 강사 소개 | 커사맨 AI 아카데미" };
export default function Instructors() {
  return (
    <>
      <section className="business section">
        <span className="label">INSTRUCTORS / PRACTICAL LEARNING</span>
        <h1>실무 경험을 교육으로</h1>
        <p>기술을 이해하고 직접 구현하는 학습을 지향합니다.</p>
      </section>
      <section className="section">
        <div className="profileCard">
          <div className="profileMark" aria-hidden="true">
            C<span>✳</span>
          </div>
          <div>
            <span className="label">FOUNDER / 교육 기획</span>
            <h2>커사맨</h2>
            <p>
              IT 기술지원 및 고객 교육 경험을 바탕으로 생성형 AI와 웹서비스 제작
              교육을 기획합니다.
            </p>
            <div className="tags">
              <span>생성형 AI</span>
              <span>웹서비스 개발</span>
              <span>업무 자동화</span>
              <span>기업 AX</span>
            </div>
          </div>
        </div>
        <h2>교육 분야</h2>
        <div className="grid">
          {[
            ["AI 활용", "기초부터 실무 프롬프트까지"],
            ["웹 개발", "홈페이지 기획과 구현, 배포"],
            ["콘텐츠 및 AX", "콘텐츠 제작과 업무 개선"],
          ].map(([t, d]) => (
            <Card key={t}>
              <h3>{t}</h3>
              <p>{d}</p>
            </Card>
          ))}
        </div>
        <p>
          대표 소개는 개설 준비용 초안입니다. 강사 명단, 자격 및 담당 과정은
          확정 후 공개합니다.
        </p>
        <Button href="/#contact">교육 상담 ↗</Button>
      </section>
    </>
  );
}
