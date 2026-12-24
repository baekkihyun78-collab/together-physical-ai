-- 설문 응답: 누구나 보낼 수 있고, 관리자만 볼 수 있습니다.
create table public.survey_responses (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  answers jsonb not null
    check (jsonb_typeof(answers) = 'object' and answers <> '{}'::jsonb and octet_length(answers::text) <= 8000)
);
create index survey_responses_created_at on public.survey_responses (created_at desc);

-- 관리자 명단: Supabase 대시보드에서만 추가합니다.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

alter table public.survey_responses enable row level security;
alter table public.admins enable row level security;

revoke all on public.survey_responses, public.admins from anon, authenticated;
grant insert (answers) on public.survey_responses to anon, authenticated;
grant select on public.survey_responses, public.admins to authenticated;

create policy "누구나 응답 보내기" on public.survey_responses
  for insert to anon, authenticated with check (true);
create policy "자기 관리자 여부 확인" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));
create policy "관리자만 응답 보기" on public.survey_responses
  for select to authenticated
  using (exists (select 1 from public.admins where user_id = (select auth.uid())));
