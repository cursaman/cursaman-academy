# 커사맨 AI 아카데미 작업 지침

- 작업 전에 `git status`, 최근 커밋, README와 [진행 기록](PROGRESS.md)을 확인한다. 기존 화면과 기능을 유지한다.
- App Router와 TypeScript strict를 사용한다. 기본은 서버 컴포넌트로 두고 상태나 브라우저 API가 필요한 컴포넌트에만 use client를 적용한다.
- 과정은 `app/course-data.ts`에서 관리한다. 기존 slug와 상담 링크의 course 제목 호환성을 유지한다. 새 과정에는 Programs의 아이콘과 필터를 확인한다.
- 루트 레이아웃의 Header와 Footer, ui의 Button과 Card를 재사용한다. 공통 색상과 간격은 globals.css의 :root에서 관리한다.
- 개설 준비 및 상담 시범 안내를 유지한다. 개인정보, 초안 데이터, 환경 변수, API 키를 코드·로그·스크린샷에 남기지 않는다. 테스트에는 가상 데이터를 쓴다.
- 의존성 설치는 프로젝트 루트에서 npm ci로 재현한다. 변경 시 package-lock.json도 검토한다.
- 단계별로 아래 회귀 검사를 진행한다. 커밋 전에 npm run build, npx tsc --noEmit, git diff --check를 통과시킨다.
- 명시된 배포 대상과 권한을 확인하고 원격 변경을 덮어쓰지 않는다. 배포 시 Vercel Production의 커밋 SHA, READY 상태, 실제 URL을 확인하고 진행 기록을 갱신한다.

## 공유 Supabase

- cursaman의 edu-platform을 사용한다. 기존 프로젝트 데이터, 인증 설정 및 다른 앱의 권한은 변경하지 않는다.
- 테이블·인덱스·함수·트리거·정책은 academy_ 로, Storage 버킷은 academy- 로 시작한다. 접두사 외에 권한 회수와 RLS를 함께 적용한다.
- auth.users는 공용이다. 활성 academy_profiles 소속과 권한을 별도로 검증한다. 클라이언트에서 역할을 부여하지 않는다.
- 새 변경은 supabase/migrations에 별도 SQL로 기록한다. 기존 마이그레이션을 재적용하거나 공유 DB를 초기화하지 않는다. npm run test:db 후 대상 프로젝트, 충돌, 권한을 검증한다.
- 홈페이지의 공개 과정 순서와 설명은 app/catalog.ts에서 읽는다. 상세 경로 및 장애 시 표시할 공개 정보는 course-data.ts와 함께 관리한다.

## 회귀 검사

1. 메인, 소개, 시설, 강사, 과정 6개를 모바일·태블릿·PC에서 확인한다. 가로 넘침과 헤더의 본문 가림을 확인한다.
2. 모바일 메뉴, 키보드 탐색, 필터 순서별 카드 수(6·1·2·1·2), 각 카드의 제목과 상세 경로를 검사한다.
3. 상세 상담과 기업교육 문의에서 관심 과정이 선택되는지 확인한다. 초안 저장 후 입력 변경 시 저장 안내가 사라져야 한다.
4. 존재하지 않는 과정은 404를 반환해야 한다.
