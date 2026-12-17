"use client";
import { useEffect, useState } from "react";
import { details } from "../course-data";
import { Button } from "./ui";
export default function Consultation() {
  const [course, setCourse] = useState("");
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    const selected = new URLSearchParams(window.location.search).get("course");
    if (selected && details.some((c) => c.title === selected))
      setCourse(selected);
  }, []);
  return (
    <>
      <section className="business section" id="business">
        <span className="label">03 / ENTERPRISE AX</span>
        <h2>
          기업의 AI 전환을
          <br />
          실제 업무에서 시작합니다.
        </h2>
        <p>기업 맞춤형 교육 · 업무 프로세스 분석 · AI 서비스 개발</p>
        <Button
          href="#contact"
          onClick={() => {
            setCourse("기업 AX 실전 과정");
            setSaved(false);
          }}
        >
          기업교육 문의 ↗
        </Button>
      </section>
      <section className="section contact" id="contact">
        <div>
          <span className="label">04 / CONTACT</span>
          <h2>
            새로운 시작을
            <br />
            함께 준비하세요.
          </h2>
          <p>부산 사직동 BTM빌딩 8층 (개설 예정)</p>
          <p>교육 일정 및 수강료는 확정 후 안내합니다.</p>
        </div>
        <form
          onChange={() => setSaved(false)}
          onSubmit={(e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(e.currentTarget));
            try {
              localStorage.setItem(
                "academy-consultation-draft",
                JSON.stringify(data),
              );
              setSaved(true);
            } catch {
              setSaved(false);
              alert("이 브라우저에서 저장할 수 없습니다.");
            }
          }}
        >
          <label>
            이름
            <input name="name" required placeholder="성함" />
          </label>
          <label>
            연락처
            <input
              name="phone"
              type="tel"
              required
              placeholder="010-0000-0000"
            />
          </label>
          <label>
            관심 과정
            <select
              name="course"
              value={course}
              onChange={(e) => {
                setCourse(e.target.value);
                setSaved(false);
              }}
              required
            >
              <option value="">과정을 선택하세요</option>
              {details.map((c) => (
                <option key={c.n}>{c.title}</option>
              ))}
              <option>기타 문의</option>
            </select>
          </label>
          <label>
            문의 내용
            <textarea
              name="message"
              rows={3}
              placeholder="궁금한 내용을 입력하세요"
            />
          </label>
          <p className="notice">
            현재 시범 화면입니다. 입력 내용은 이 브라우저에만 저장되며 학원에
            전송되지 않습니다.
          </p>
          <button className="btn" type="submit">
            상담 초안 저장
          </button>
          {saved && (
            <p role="status">
              상담 초안이 이 브라우저에 저장되었습니다. 실제 접수는 이루어지지
              않았습니다.
            </p>
          )}
        </form>
      </section>
    </>
  );
}
