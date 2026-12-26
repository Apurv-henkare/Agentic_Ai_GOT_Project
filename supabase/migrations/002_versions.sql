-- The Tribunal: two versions (SPEC.md sections 5 and 11, decision D22)
-- Run once in the Supabase SQL Editor, after 001_init.sql.
-- Old runs are kept and become version 1.

begin;

-- Which version a run used: 1 = one LLM for all 7, 2 = 7 different LLMs.
alter table public.runs
  add column version smallint not null default 1 check (version in (1, 2));

-- A version 2 run has no single model, so runs.model is empty for it.
alter table public.runs alter column model drop not null;
alter table public.runs
  add constraint runs_model_matches_version check ((version = 1) = (model is not null));

-- The LLM that played each participant.
alter table public.outputs add column model text;
update public.outputs o set model = r.model from public.runs r where r.id = o.run_id;
alter table public.outputs alter column model set not null;

commit;
