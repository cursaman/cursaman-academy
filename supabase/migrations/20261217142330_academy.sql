-- cursaman / edu-platform. Apply once as a single transaction.
begin;
set local lock_timeout = '3s';
set local search_path = pg_catalog;

create table public.academy_profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  display_name text not null, role text not null default 'student' check (role in ('student','instructor','admin')),
  active boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.academy_profiles enable row level security;
revoke all on public.academy_profiles from public, anon, authenticated, service_role;

create table public.academy_courses (
  slug text primary key check (slug ~ '^[a-z0-9-]+$'),
  title text not null unique, category text not null, description text not null,
  level text not null, duration text not null, audience text not null,
  tools text not null, result text not null, weeks text[] not null check (cardinality(weeks)>0),
  position integer not null unique, published boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.academy_courses enable row level security;
revoke all on public.academy_courses from public, anon, authenticated, service_role;

create table public.academy_instructors (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.academy_profiles on delete set null,
  name text not null, bio text, published boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.academy_instructors enable row level security;
revoke all on public.academy_instructors from public, anon, authenticated, service_role;

create table public.academy_course_sessions (
  id uuid primary key default gen_random_uuid(),
  course_slug text not null references public.academy_courses,
  instructor_id uuid references public.academy_instructors,
  starts_at timestamptz not null, ends_at timestamptz not null check (ends_at > starts_at),
  capacity integer not null check (capacity>0), tuition_krw integer check (tuition_krw>=0),
  created_at timestamptz not null default now()
);
alter table public.academy_course_sessions enable row level security;
revoke all on public.academy_course_sessions from public, anon, authenticated, service_role;

create table public.academy_consultations (
  id uuid primary key default gen_random_uuid(),
  course_slug text references public.academy_courses,
  name text not null check (length(trim(name)) between 1 and 80),
  phone text not null check (length(phone) between 7 and 30), message text check(length(message)<=2000),
  consent_at timestamptz not null, consent_version text not null,
  status text not null default 'new' check(status in ('new','contacted','closed')),
  created_at timestamptz not null default now()
);
alter table public.academy_consultations enable row level security;
revoke all on public.academy_consultations from public, anon, authenticated, service_role;

create table public.academy_enrollments (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.academy_profiles,
  session_id uuid not null references public.academy_course_sessions,
  status text not null default 'pending' check(status in ('pending','approved','cancelled','completed')),
  unique(profile_id,session_id), unique(id,session_id),
  created_at timestamptz not null default now()
);
alter table public.academy_enrollments enable row level security;
revoke all on public.academy_enrollments from public, anon, authenticated, service_role;

create table public.academy_payments (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null references public.academy_enrollments,
  order_ref text not null unique, amount_krw integer not null check(amount_krw>0),
  status text not null default 'pending' check(status in ('pending','paid','failed','refunded')),
  created_at timestamptz not null default now()
);
alter table public.academy_payments enable row level security;
revoke all on public.academy_payments from public, anon, authenticated, service_role;

create table public.academy_refunds (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.academy_payments, refund_ref text not null unique,
  amount_krw integer not null check(amount_krw>0), processed_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.academy_refunds enable row level security;
revoke all on public.academy_refunds from public, anon, authenticated, service_role;

create table public.academy_attendance (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null references public.academy_enrollments,
  lesson_at timestamptz not null, status text not null check(status in ('present','absent','late','excused')),
  unique(enrollment_id,lesson_at),
  created_at timestamptz not null default now()
);
alter table public.academy_attendance enable row level security;
revoke all on public.academy_attendance from public, anon, authenticated, service_role;

create table public.academy_assignments (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.academy_course_sessions,
  title text not null, instructions text, due_at timestamptz, unique(id,session_id),
  created_at timestamptz not null default now()
);
alter table public.academy_assignments enable row level security;
revoke all on public.academy_assignments from public, anon, authenticated, service_role;

create table public.academy_submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null, enrollment_id uuid not null, session_id uuid not null, content text not null,
  foreign key(assignment_id,session_id) references public.academy_assignments(id,session_id),
  foreign key(enrollment_id,session_id) references public.academy_enrollments(id,session_id),
  unique(assignment_id,enrollment_id),
  created_at timestamptz not null default now()
);
alter table public.academy_submissions enable row level security;
revoke all on public.academy_submissions from public, anon, authenticated, service_role;

create table public.academy_notices (
  id uuid primary key default gen_random_uuid(),
  title text not null, body text not null, published boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.academy_notices enable row level security;
revoke all on public.academy_notices from public, anon, authenticated, service_role;

create table public.academy_reviews (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null unique references public.academy_enrollments,
  rating smallint not null check(rating between 1 and 5), body text, published boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.academy_reviews enable row level security;
revoke all on public.academy_reviews from public, anon, authenticated, service_role;

create table public.academy_certificates (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null unique references public.academy_enrollments, serial text not null unique,
  created_at timestamptz not null default now()
);
alter table public.academy_certificates enable row level security;
revoke all on public.academy_certificates from public, anon, authenticated, service_role;

create table public.academy_settings (
  key text primary key, value jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.academy_settings enable row level security;
revoke all on public.academy_settings from public, anon, authenticated, service_role;

create table public.academy_admin_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.academy_profiles on delete set null, action text not null, target_ref text,
  created_at timestamptz not null default now()
);
alter table public.academy_admin_logs enable row level security;
revoke all on public.academy_admin_logs from public, anon, authenticated, service_role;

create index academy_consultations_queue on public.academy_consultations(status,created_at);
create index academy_sessions_course on public.academy_course_sessions(course_slug, starts_at);
create index academy_enrollments_session on public.academy_enrollments(session_id);

grant select on public.academy_profiles to authenticated;
create policy academy_profile_self on public.academy_profiles for select to authenticated
  using (active and auth_user_id = (select auth.uid()));

grant select on public.academy_courses to anon, authenticated;
create policy academy_course_public on public.academy_courses for select to anon, authenticated
  using (published);

insert into public.academy_courses
  (slug,title,category,description,level,duration,audience,tools,result,weeks,position,published)
values
  ('generative-ai','생성형 AI 첫걸음','입문','ChatGPT 활용부터 일상과 업무에 필요한 프롬프트까지.','초급','4주','AI를 처음 배우는 일반인과 직장인','ChatGPT, 생성형 AI 도구','나만의 프롬프트 모음과 업무 활용 문서',array['AI 기본 개념과 안전한 사용','질문 설계와 프롬프트 실습','문서 작성 및 정보 검증','개인 프로젝트 완성'],1,true),
  ('web-development','AI 홈페이지 제작','개발','기획부터 Next.js, GitHub, Vercel 배포까지 직접 완성합니다.','초급','4주','홈페이지를 직접 만들고 싶은 초보자','Next.js, GitHub, Vercel','반응형 홈페이지 및 배포 실습',array['사이트 기획과 메뉴 설계','AI 활용 화면 구현','반응형 디자인 및 기능 개선','GitHub 관리와 Vercel 배포'],2,true),
  ('ai-content','AI 이미지 & 영상 제작','콘텐츠','이미지 생성, 영상 기획, 편집을 하나의 프로젝트로 경험합니다.','초급','4주','콘텐츠 제작에 관심 있는 분','이미지 생성 도구, 영상 편집 도구','짧은 홍보 영상',array['콘텐츠 기획과 스토리보드','이미지 생성 및 수정','영상 편집과 자막','최종 영상 제작 및 검토'],3,true),
  ('automation','AI 업무 자동화','업무','반복 업무를 줄이는 문서, 데이터 및 자동화 실습.','실무','4주','반복 업무를 줄이고 싶은 직장인과 사업자','ChatGPT, 스프레드시트, 자동화 도구','업무 자동화 시나리오',array['반복 업무 분석','문서 및 데이터 처리','자동화 흐름 설계','실습 및 오류 검증'],4,true),
  ('vibe-coding','바이브 코딩 & 서비스 개발','개발','AI와 함께 데이터베이스를 연결하고 웹서비스를 구현합니다.','실무','8주','웹 개발 기초를 익힌 학습자','Next.js, Supabase, GitHub, Vercel','데이터베이스 연동 웹서비스',array['서비스 기획','UI 설계','프론트엔드 구현','데이터베이스 설계','회원 인증','API 연동','테스트 및 보안','배포와 발표'],5,true),
  ('enterprise-ax','기업 AX 실전 과정','업무','기업 업무를 분석하고 AI 적용 과제를 설계합니다.','맞춤형','협의','기업 대표 및 실무 담당자','업무 분석 및 AI 도구','기업 맞춤 AI 도입 실행안',array['업무 현황 진단','AI 적용 후보 선정','파일럿 설계 및 실습','성과 지표 및 실행 계획'],6,true);

commit;
select count(*) as academy_public_courses from public.academy_courses where published;
