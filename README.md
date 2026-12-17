# cursaman-academy
커사맨 AI 아카데미 홈페이지 초기 프론트엔드.

Node.js 20.9 이상에서 `npm install` 후 `npm run dev` 실행. http://localhost:3000 접속. `npm run build`로 빌드 확인.

교육과정 필터, 반응형 메뉴와 상담 초안 로컬 저장을 지원한다. 실제 상담 접수, 회원가입, 관리자, 결제 및 정산은 후속 단계다. 교육과정 및 주소는 개설 준비용 예시다.

## Supabase

로컬 연동 시 .env.local에 ACADEMY_SUPABASE_URL과 ACADEMY_SUPABASE_PUBLISHABLE_KEY를 설정한다. 서버에서 공개 과정의 순서와 설명만 조회한다. 재검증 간격은 300초다. 홈페이지의 #courses 요소에서 data-source 값으로 supabase 또는 local을 확인한다.

환경 변수가 없거나 조회에 실패하면 기존 공개 과정으로 복구한다. 공개 중단 시 정적 목록과 상세 경로도 함께 변경한다. 비공개 자료는 정적 파일에 넣지 않는다.

공유 프로젝트에 최초 SQL이 이미 적용됐다. npm run test:db는 네트워크 연결 없이 메모리 PostgreSQL에서 인증 역할과 auth.uid()를 모사한다. 운영 환경의 권한은 별도 검증한다.
