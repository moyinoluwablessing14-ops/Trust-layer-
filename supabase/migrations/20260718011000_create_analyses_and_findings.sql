create extension if not exists "pgcrypto";

create table if not exists public.analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  source_type text not null check (source_type in ('paste', 'upload', 'github_url')),
  raw_diff text not null,
  task_description text,
  logic_score integer,
  security_score integer,
  intent_match_score integer,
  status text not null default 'pending' check (status in ('pending', 'complete', 'failed'))
);

create table if not exists public.findings (
  id uuid primary key default gen_random_uuid(),
  analysis_id uuid not null references public.analyses(id) on delete cascade,
  category text not null check (category in ('logic', 'security')),
  severity text not null check (severity in ('low', 'medium', 'high', 'critical')),
  description text not null,
  line_number integer,
  suggested_fix text
);

create index if not exists analyses_user_id_idx on public.analyses(user_id);
create index if not exists findings_analysis_id_idx on public.findings(analysis_id);

alter table public.analyses enable row level security;
alter table public.findings enable row level security;

create policy "Users can select their own analyses"
  on public.analyses
  for select
  using (user_id = auth.uid());

create policy "Users can insert their own analyses"
  on public.analyses
  for insert
  with check (user_id = auth.uid());

create policy "Users can update their own analyses"
  on public.analyses
  for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "Users can delete their own analyses"
  on public.analyses
  for delete
  using (user_id = auth.uid());

create policy "Users can select findings for their analyses"
  on public.findings
  for select
  using (
    exists (
      select 1
      from public.analyses
      where analyses.id = findings.analysis_id
        and analyses.user_id = auth.uid()
    )
  );

create policy "Users can insert findings for their analyses"
  on public.findings
  for insert
  with check (
    exists (
      select 1
      from public.analyses
      where analyses.id = findings.analysis_id
        and analyses.user_id = auth.uid()
    )
  );

create policy "Users can update findings for their analyses"
  on public.findings
  for update
  using (
    exists (
      select 1
      from public.analyses
      where analyses.id = findings.analysis_id
        and analyses.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.analyses
      where analyses.id = findings.analysis_id
        and analyses.user_id = auth.uid()
    )
  );

create policy "Users can delete findings for their analyses"
  on public.findings
  for delete
  using (
    exists (
      select 1
      from public.analyses
      where analyses.id = findings.analysis_id
        and analyses.user_id = auth.uid()
    )
  );
