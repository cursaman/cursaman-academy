# cursaman-academy
커사맨 AI 아카데미 홈페이지 초기 프론트엔드.

Node.js 20.9 이상에서 `npm install` 후 `npm run dev` 실행. http://localhost:3000 접속. `npm run build`로 빌드 확인.

교육과정 필터, 상담 신청 및 관리, 회원가입과 내 정보 수정을 지원한다. 종합 관리자, 결제 및 정산은 후속 단계다. 교육과정 및 주소는 개설 준비용 예시다.

## 회원 인증

1. 새 사용자는 /signup에서 공용 Auth 계정을 생성한다. 이미 공용 계정이 있다면 /login에서 기존 비밀번호로 로그인한다.
2. 이메일 확인을 요구하는 프로젝트는 받은 메일에서 인증을 마친다. PKCE 교환은 같은 브라우저가 필요하다. 확인 후 다른 창에서 열었거나 다른 서비스로 이동했다면 아카데미에서 다시 로그인한다.
3. /signup/complete에서 필수 동의와 닉네임을 제출하면 일반 회원이 된다. 기존 비활성 프로필을 덮어쓰지 않는다.
4. /mypage는 회원 본인만 볼 수 있다. 로그아웃은 현재 세션만 대상으로 한다. 서버 쿠키는 최대 30분이다. 비밀번호 변경은 공용 계정에 적용된다.

Supabase 인증 메일과 비밀번호 복구를 운영하기 전에 허용 목록에서 https://cursaman-academy.vercel.app/auth/callback 과 메일 템플릿을 확인한다. 공유 서비스의 기본 Site URL은 변경하지 않는다. 실제 인증 정보는 테스트 파일에 기록하지 않는다.

## 상담 운영

- /admin/consultations는 기존 Supabase 이메일 계정 중 academy_profiles에 auth_user_id가 연결된 active 관리자(role=admin)만 사용한다. 다른 앱의 계정이나 이메일 일치만으로 권한을 부여하지 않는다. 첫 관리자는 운영자가 본인 확인 후 별도로 지정한다.
- 설정 전에는 Supabase Table Editor에서 academy_consultations를 확인한다. 상태 값은 new(접수), contacted(상담 중), closed(완료)다.
- 서버 전용 ACADEMY_INTAKE_SECRET과 CRON_SECRET은 서로 다른 난수를 쓴다. 교체할 때는 별도 마이그레이션으로 트리거와 만료 정책의 SHA-256 비교값도 갱신한다. 실제 값은 저장소에 기록하지 않는다.
- Vercel Cron이 매일 UTC 17시대에 29일 이상 지난 신청을 정리한다. 첫 실행과 이후 실패 여부를 배포 로그에서 확인한다. 장애 시 보관 기한이 넘지 않도록 운영자가 만료 건을 정리한다. 초안은 사용자의 브라우저 저장소에 별도로 남는다.
- 이메일 알림은 ACADEMY_RESEND_KEY, ACADEMY_ALERT_FROM(인증된 발신자), ACADEMY_ALERT_TO(승인된 수신자)가 모두 설정된 경우에만 보낸다. 메일에 신청자 정보는 포함하지 않는다. 발송 오류가 접수를 취소하지 않는다.
- 고지 내용이나 보유 기간을 바꾸면 폼, 서버의 consent_version, DB 검증과 만료 처리 기준을 함께 변경한다.

## Supabase

로컬 연동 시 .env.local에 ACADEMY_SUPABASE_URL과 ACADEMY_SUPABASE_PUBLISHABLE_KEY를 설정한다. 서버에서 공개 과정의 순서와 설명만 조회한다. 재검증 간격은 300초다. 홈페이지의 #courses 요소에서 data-source 값으로 supabase 또는 local을 확인한다.

환경 변수가 없거나 조회에 실패하면 기존 공개 과정으로 복구한다. 공개 중단 시 정적 목록과 상세 경로도 함께 변경한다. 비공개 자료는 정적 파일에 넣지 않는다.

공유 프로젝트에 최초 SQL이 이미 적용됐다. npm run test:db는 네트워크 연결 없이 메모리 PostgreSQL에서 인증 역할과 auth.uid()를 모사한다. 운영 환경의 권한은 별도 검증한다.
