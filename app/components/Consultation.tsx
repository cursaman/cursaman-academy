"use client";
import { useEffect, useState } from "react";
import { submitInquiry } from "../intake";
import { details } from "../course-data";
import { Button } from "./ui";
export default function Consultation() {
  const [course, setCourse] = useState("");
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);
  const messages: Record<string, string> = {
    sent: "상담 신청이 접수됐습니다. 입력하신 연락처로 안내드리겠습니다.",
    invalid: "이름과 국내 연락처, 관심 과정 및 필수 동의를 확인해 주세요.",
    retry:
      "최근 신청이 있거나 접수가 많습니다. 중복 신청 여부를 확인하고 2분 후 다시 시도해 주세요.",
    error: "접수 결과를 확인할 수 없습니다. 잠시 후 다시 시도해 주세요.",
    draft:
      "상담 초안을 이 브라우저에 저장했습니다. 학원에 전송되지 않았습니다.",
    blocked: "이 브라우저에 저장할 수 없습니다.",
  };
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
            setResult("");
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
          method="post"
          onChange={() => setResult("")}
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            const form = e.currentTarget,
              data = new FormData(form);
            setBusy(true);
            setResult("");
            try {
              const status = await submitInquiry(data);
              if (status === "sent") {
                form.reset();
                setCourse("");
              }
              setResult(status);
            } catch {
              setResult("error");
            } finally {
              setBusy(false);
            }
          }}
        >
          <fieldset disabled={busy}>
            <label>
              이름
              <input name="name" maxLength={50} required placeholder="성함" />
            </label>
            <label>
              연락처
              <input
                name="phone"
                maxLength={20}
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
                  setResult("");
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
              문의 내용 (선택)
              <textarea
                name="message"
                maxLength={2000}
                rows={3}
                placeholder="민감한 개인정보는 입력하지 마세요."
              />
            </label>

            <div className="notice">
              <label className="consent">
                <input type="checkbox" name="privacy" required />
                [필수] 개인정보 수집·이용 동의
              </label>
              <p>
                커사맨 AI 아카데미는 상담 답변과 연락을 위해 이름, 연락처, 관심
                과정 및 직접 작성한 문의 내용을 신청일로부터 최대 30일간
                보관합니다.
              </p>
              <label className="consent">
                <input type="checkbox" name="transfer" required />
                [필수] 개인정보 국외 이전 동의
              </label>
              <p>
                신청 시 위 항목을 암호화 통신으로 Vercel Inc. (미국,
                privacy@vercel.com)에 전송해 요청을 처리하고, Supabase Pte. Ltd.
                (인도 뭄바이 서버, privacy@supabase.com)에 최대 30일간
                보관합니다.
              </p>
              두 동의를 각각 거부할 수 있습니다. 거부 시 온라인 접수는 제한되며
              초안 저장은 가능합니다.
            </div>
            <button className="btn" type="submit">
              {busy ? "접수 중…" : "상담 신청하기"}
            </button>
            <button
              type="button"
              className="draft"
              onClick={(e) => {
                const form = e.currentTarget.form!;
                const data = new FormData(form);
                if (!data.get("name") || !data.get("phone") || !course) {
                  form.reportValidity();
                  return;
                }
                data.delete("privacy");
                data.delete("transfer");
                try {
                  localStorage.setItem(
                    "academy-consultation-draft",
                    JSON.stringify(Object.fromEntries(data)),
                  );
                  setResult("draft");
                } catch {
                  setResult("blocked");
                }
              }}
            >
              상담 초안 저장
            </button>
            <small>
              초안은 이 기기에 남습니다. 공용 기기에서는 저장하지 마세요.
            </small>
          </fieldset>
          {result && <p role="status">{messages[result]}</p>}
        </form>
      </section>
    </>
  );
}
