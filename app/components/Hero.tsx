import { Button } from "./ui";
export default function Hero() {
  return (
    <section className="hero">
      <div className="heroCopy">
        <span className="eyebrow">
          <i /> BUSAN · PRACTICAL AI EDUCATION
        </span>
        <h1>
          AI를 배우고,
          <br />
          직접 만들고,
          <br />
          <em>가능성을 넓히다.</em>
        </h1>
        <p>
          처음 배우는 생성형 AI부터 실제 서비스 개발까지.
          <br />
          커사맨과 함께 나만의 결과물을 완성하세요.
        </p>
        <div className="actions">
          <Button href="#courses">교육과정 둘러보기 ↓</Button>
          <Button variant="outline" href="#contact">
            상담 신청
          </Button>
        </div>
      </div>
      <svg className="visual" viewBox="0 0 560 500" aria-hidden="true">
        <defs>
          <linearGradient id="fiber" x2="1" y2="1">
            <stop stopColor="#c5ff7b" />
            <stop offset=".32" stopColor="#b0ecff" />
            <stop offset=".65" stopColor="#527bff" />
            <stop offset="1" stopColor="#89bcff" />
          </linearGradient>
        </defs>
        <g fill="none" stroke="url(#fiber)" strokeWidth="1.35" opacity=".85">
          {Array.from({ length: 88 }, (_, i) => (
            <ellipse
              key={i}
              cx="280"
              cy="250"
              rx="224"
              ry="116"
              transform={`rotate(${i * 2.05 - 65} 280 250) translate(0 ${(54 * Math.sin((i * Math.PI) / 44)).toFixed(2)})`}
            />
          ))}
        </g>
        <g textAnchor="middle" fill="white" fontWeight="bold">
          <text x="274" y="276" fontSize="82" letterSpacing="-6">
            AI
          </text>
          <text x="327" y="232" fontSize="24" fill="var(--accent)">
            ✳
          </text>
        </g>
        <g fill="var(--accent)" stroke="#bdff7140" strokeWidth="12">
          {[
            [109, 105],
            [499, 207],
            [167, 442],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="6" />
          ))}
        </g>
      </svg>
      <div className="heroFoot">
        <span>
          <b>01 LEARN</b> 생성형 AI
        </span>
        <span>
          <b>02 BUILD</b> 웹 서비스
        </span>
        <span>
          <b>03 CREATE</b> 디지털 콘텐츠
        </span>
      </div>
    </section>
  );
}
