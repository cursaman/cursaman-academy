import { Button, Card } from "../../components/ui";
export const metadata = { title: "교육 시설 안내 | 커사맨 AI 아카데미" };
const spaces = [
  ["01", "AI 실습 강의실", "개인별 PC 실습 및 프로젝트 수업을 위한 공간"],
  ["02", "소그룹 교육 공간", "질문과 토론, 협업 중심의 수업 공간"],
  ["03", "상담 공간", "교육과정 및 기업교육 상담 공간"],
  ["04", "콘텐츠 제작 공간", "이미지·영상 제작 실습을 위한 공간"],
];
export default function Facilities() {
  return (
    <>
      <section className="business section">
        <span className="label">FACILITIES / PLANNING</span>
        <h1>배움에 집중하는 공간</h1>
        <p>부산 BTM빌딩 8층 · 약 50평 규모 검토 중</p>
      </section>
      <section className="section">
        <h2>교육 공간 구성 계획</h2>
        <p>아래는 실제 시설 사진이나 확정 도면이 아닌 공간 구성 제안입니다.</p>
        <div className="facilityGrid">
          {spaces.map(([n, t, d]) => (
            <Card key={n}>
              <div className="facilityVisual" aria-hidden="true">
                <span>{n}</span>
                <div className="facilityLines" />
              </div>
              <h3>{t}</h3>
              <p>{d}</p>
            </Card>
          ))}
        </div>
        <div className="infoNotice">
          <h3>방문 안내</h3>
          <p>
            BTM빌딩 8층 개설 예정. 정확한 주소, 운영시간, 주차 및 접근성 정보는
            확인 후 공개합니다. 학원 등록과 시설 안전 확인 전에는 정식 운영하지
            않습니다.
          </p>
          <Button href="/#contact">상담 안내 ↗</Button>
        </div>
      </section>
    </>
  );
}
