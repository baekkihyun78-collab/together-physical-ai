-- 로봇 교육 사전 설문: 테이블, 접수 설정, 권한
-- 이미 이 테이블이 있는 프로젝트(survey-site)에서는 실행하지 마세요. 관리자 등록 방법은 README에 있습니다.
begin;

-- 1. 관리자 명단
create table public.survey_admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.survey_admins enable row level security;
revoke all on public.survey_admins from public, anon, authenticated;
grant select on public.survey_admins to authenticated;
create policy "본인이 관리자인지만 확인" on public.survey_admins
  for select to authenticated using (user_id = (select auth.uid()));

-- 2. 접수 설정 (항상 한 줄)
create table public.survey_settings (
  id smallint primary key default 1 check (id = 1),
  is_open boolean not null default true,
  opens_at timestamptz,
  closes_at timestamptz,
  check (opens_at is null or closes_at is null or opens_at < closes_at)
);
insert into public.survey_settings default values;
alter table public.survey_settings enable row level security;
revoke all on public.survey_settings from public, anon, authenticated;
grant select on public.survey_settings to anon, authenticated;
grant update (is_open, opens_at, closes_at) on public.survey_settings to authenticated;
create policy "누구나 접수 상태 확인" on public.survey_settings
  for select to anon, authenticated using (true);
create policy "관리자만 접수 설정 변경" on public.survey_settings
  for update to authenticated
  using (exists (select 1 from public.survey_admins))
  with check (exists (select 1 from public.survey_admins));

-- 3. 응답 (문항을 바꿔도 테이블은 그대로 쓰도록 답을 jsonb 한 칸에 저장)
create table public.presurvey_responses (
  id bigint generated always as identity primary key,
  submitted_at timestamptz not null default now(),
  answers jsonb not null
    check (jsonb_typeof(answers) = 'object' and octet_length(answers::text) <= 8000)
);
alter table public.presurvey_responses enable row level security;
revoke all on public.presurvey_responses from public, anon, authenticated;
grant insert (answers) on public.presurvey_responses to anon;
grant select, delete on public.presurvey_responses to authenticated;
-- 마감 뒤에는 화면을 우회해 보내도 데이터베이스가 거절합니다.
create policy "접수 중일 때만 제출" on public.presurvey_responses
  for insert to anon with check (exists (
    select 1 from public.survey_settings
    where is_open
      and (opens_at is null or now() >= opens_at)
      and (closes_at is null or now() < closes_at)));
create policy "관리자만 조회" on public.presurvey_responses
  for select to authenticated using (exists (select 1 from public.survey_admins));
create policy "관리자만 삭제" on public.presurvey_responses
  for delete to authenticated using (exists (select 1 from public.survey_admins));

commit;
