import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  authenticate,
  logout,
  saveProfile,
  resetPassword,
} from "../account-actions";
import { member } from "../member";
import AccountSubmit from "./AccountSubmit";
export type Params = { notice?: string; error?: string };
const titles = {
  signup: "회원가입",
  login: "로그인",
  recover: "비밀번호 찾기",
  reset: "새 비밀번호 설정",
  join: "아카데미 가입 마무리",
  profile: "마이페이지",
};
const messages: Record<string, string> = {
  mail: "이메일을 확인해 주세요. 발송 대상이면 안내 메일이 도착합니다. 같은 브라우저에서 링크를 열어 주세요.",
  email: "이메일 주소를 확인해 주세요.",
  password: "비밀번호는 10~128자로 입력하고 두 칸이 같은지 확인해 주세요.",
  auth: "인증을 완료하지 못했습니다. 입력 정보와 이메일 인증 여부를 확인하거나 잠시 후 다시 시도해 주세요.",
  expired:
    "링크가 만료됐거나 다른 브라우저에서 열렸습니다. 인증을 마쳤다면 로그인해 주세요.",
  profile: "이름, 국내 연락처 형식과 필수 동의를 확인해 주세요.",
  save: "회원정보를 저장할 수 없습니다. 이미 가입했거나 이용이 제한된 경우 운영자에게 문의해 주세요.",
  joined: "아카데미 회원가입이 완료됐습니다.",
  saved: "회원정보를 수정했습니다.",
  logout: "로그아웃했습니다.",
  reset: "비밀번호를 변경했습니다.",
};
export async function Account({
  kind,
  params,
}: {
  kind: keyof typeof titles;
  params: Params;
}) {
  const join = kind === "join",
    profile = kind === "profile",
    signup = kind === "signup",
    login = kind === "login",
    reset = kind === "reset";
  const user = await member();
  if ((join || profile) && !user) redirect("/login");
  if (profile && !user?.profile) redirect("/signup/complete");
  if (join && user?.profile) redirect("/mypage");
  if ((login || signup) && user) redirect("/mypage");
  if (reset && !(await cookies()).has("academy-recovery"))
    redirect("/forgot-password?error=expired");
  const msg = messages[params.error || params.notice || ""];
  return (
    <section className="section account">
      <div className="accountBox">
        <span className="label">
          {signup
            ? "01 / ACCOUNT"
            : join
              ? "02 / MEMBERSHIP"
              : "CURSAMAN · MEMBERS"}
        </span>
        <h1>{titles[kind]}</h1>
        {typeof msg === "string" && (
          <p role={params.error ? "alert" : "status"}>{msg}</p>
        )}
        {join || profile ? (
          <>
            <p>
              {user?.email} ·{" "}
              {join
                ? "이메일 인증 완료"
                : user?.profile?.role === "admin"
                  ? "관리자"
                  : user?.profile?.role === "instructor"
                    ? "강사"
                    : "일반 회원"}
            </p>
            {join && (
              <p>
                공용 계정 인증이 완료됐습니다. 아래 정보를 제출하면 아카데미
                회원으로 등록됩니다.
              </p>
            )}
            <form action={saveProfile}>
              <input type="hidden" name="join" value={join ? "yes" : "no"} />
              <label>
                이름 또는 닉네임
                <input
                  required
                  maxLength={40}
                  name="name"
                  autoComplete="nickname"
                  defaultValue={user?.profile?.display_name}
                />
              </label>
              <label>
                연락처 (선택)
                <input
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  maxLength={20}
                  defaultValue={user?.profile?.phone ?? ""}
                />
              </label>
              {join && (
                <div className="notice">
                  <label className="consent">
                    <input type="checkbox" name="terms" required />
                    [필수] 이용약관 동의
                  </label>
                  <label className="consent">
                    <input type="checkbox" name="privacy" required />
                    [필수] 개인정보 수집·이용 동의
                  </label>
                  <label className="consent">
                    <input type="checkbox" name="transfer" required />
                    [필수] 개인정보 국외 이전 동의
                  </label>
                  <p>
                    회원 관리와 연락을 위해 계정 식별자, 이름 또는 닉네임,
                    선택한 연락처와 동의 기록을 탈퇴 시까지 보관합니다. 제출 시
                    미국 Vercel과 인도 Supabase로 암호화 전송됩니다. 동의를
                    거부하면 가입할 수 없습니다.
                  </p>
                </div>
              )}
              <AccountSubmit text={join ? "회원가입 완료" : "회원정보 저장"} />
            </form>
            {user?.profile?.role === "admin" && (
              <Link href="/admin/consultations">상담 관리 →</Link>
            )}
            <form action={logout}>
              <button className="draft">로그아웃</button>
            </form>
          </>
        ) : (
          <>
            {signup && (
              <p>
                이미 커사맨 공용 계정이 있나요?{" "}
                <Link href="/login">기존 계정으로 로그인</Link>한 뒤 아카데미에
                가입하세요.
              </p>
            )}
            {(reset || kind === "recover") && (
              <p>
                비밀번호 변경은 같은 인증 계정을 사용하는 다른 서비스에도
                적용됩니다.
              </p>
            )}
            <form action={reset ? resetPassword : authenticate}>
              <input type="hidden" name="mode" value={kind} />
              {!reset && (
                <label>
                  이메일
                  <input
                    type="email"
                    name="email"
                    required
                    autoComplete="email"
                    maxLength={254}
                  />
                </label>
              )}
              {kind !== "recover" && (
                <label>
                  비밀번호
                  <input
                    type="password"
                    name="password"
                    autoComplete={login ? "current-password" : "new-password"}
                    required
                    minLength={login ? 1 : 10}
                    maxLength={128}
                    placeholder={login ? "비밀번호 입력" : "10자 이상"}
                  />
                </label>
              )}
              {(signup || reset) && (
                <label>
                  비밀번호 확인
                  <input
                    type="password"
                    name="repeat"
                    required
                    autoComplete="new-password"
                    minLength={10}
                    maxLength={128}
                  />
                </label>
              )}
              {signup && (
                <div className="notice">
                  <p>
                    공용 계정 인증을 위해 이메일과 비밀번호를 암호화 전송합니다.
                    미국 Vercel이 요청을 처리하고 인도 Supabase가 공용 계정 삭제
                    시까지 이메일과 비밀번호 해시를 보관합니다. 동의를 거부하면
                    계정을 만들 수 없습니다.
                  </p>
                  <label className="consent">
                    <input type="checkbox" name="accountConsent" required />
                    [필수] 공용 계정 생성 및 국외 이전 동의
                  </label>
                </div>
              )}
              <AccountSubmit
                text={
                  signup
                    ? "인증 메일 요청"
                    : login
                      ? "로그인"
                      : reset
                        ? "비밀번호 변경"
                        : "재설정 메일 요청"
                }
              />
            </form>
            <div className="accountLinks">
              {login ? (
                <>
                  <Link href="/signup">회원가입</Link>
                  <Link href="/forgot-password">비밀번호 찾기</Link>
                </>
              ) : (
                <Link href="/login">로그인으로 이동</Link>
              )}
            </div>
          </>
        )}
        <div className="accountLinks">
          <a href="/terms" target="_blank" rel="noopener">
            이용약관 ↗
          </a>
          <a href="/privacy" target="_blank" rel="noopener">
            개인정보처리방침 ↗
          </a>
        </div>
      </div>
    </section>
  );
}
