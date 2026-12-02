-- The record of what the boys have had, and how they answered (docs/record-slice.md; its stop 1 design, taken at go on
-- 2 Dec 2026). Two tables, written only by `npm run record[:live]` on the service role and read by guardians on
-- /parent/record. Nothing reads them yet but that page: the lesson writer is unchanged.
--
-- What each child had and did is not stored: it is worked out from the rows Quark already keeps (cards, questions,
-- attempts, sessions) each time it is read (core/record/facts.ts). Only what Claude sessions write is kept here. None of
-- the day-one tables fits: child_observations keeps numbers about a child, which this record never gives, and skills and
-- mastery hold the trading boat's ladder. This migration writes no rows.

-- Each lesson the family's children have had, tied to the agenda entries it teaches some of, or to none. A lesson is its
-- plan key without the grade band (short/<key>, app/<key>, session/<key>, <stretch>/w<n>/<subject>). Tied once.
create table lesson_ties (
  family_id uuid not null references families(id) on delete cascade,
  lesson text not null check (length(lesson) between 1 and 200),
  entries jsonb not null default '[]', -- [{ key, line }], best first, at most three: agenda_entries keys
  none text check (length(none) <= 400), -- what the lesson is about, when no entry fits
  note text check (length(note) <= 2000), -- what a fresh checker still questioned of the tie
  run text not null, -- the run that tied it (its folder in the work folder)
  tied_at timestamptz not null default now(),
  primary key (family_id, lesson),
  check (jsonb_typeof(entries) = 'array' and jsonb_array_length(entries) <= 3),
  check ((jsonb_array_length(entries) = 0) = (none is not null))
);

-- A short account of one child in plain words, one row a run; the page shows the latest. Every line points to the
-- lessons it rests on. It is a description, never a grade, a score or a label.
create table child_accounts (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references families(id) on delete cascade,
  child_id uuid not null references children(id) on delete cascade,
  through date not null, -- the last day it counts
  lessons int not null check (lessons >= 0), -- the lessons he had through then
  lines jsonb not null, -- [{ section, text, lessons[] }]
  dropped int not null default 0 check (dropped >= 0), -- lines a fresh checker still named, taken out
  models jsonb not null, -- { account: { model, effort }, check: { model, effort } }
  run text not null,
  written_at timestamptz not null default now(),
  check (jsonb_typeof(lines) = 'array' and jsonb_array_length(lines) <= 12)
);

create index child_accounts_latest on child_accounts (family_id, child_id, written_at desc);

alter table lesson_ties enable row level security;
alter table child_accounts enable row level security;
create policy family_read on lesson_ties for select using (family_id = current_family_id());
create policy family_read on child_accounts for select using (family_id = current_family_id());

grant select on lesson_ties, child_accounts to authenticated;
grant all on lesson_ties, child_accounts to service_role;
