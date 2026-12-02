-- An agenda the lesson writer can draw on (docs/agenda-slice.md; reviewed at its stop 1, 1 Dec 2026).
-- A family's own distillation of a curriculum into units, kept private to the family: grades 2 to 6, five domains,
-- drafted by Claude sessions on the parent's subscription from the Core Knowledge Sequence and written in by
-- `npm run agenda:import[:live]`. Guardians read it and make it theirs on /parent/agenda. Nothing reads it yet: the
-- lesson writer is unchanged. Nothing about a child.
--
-- This migration writes no rows. The source's attribution line, and every entry's words, come from the work folder
-- outside the repository (the repository is public; the Foundation's materials are NonCommercial and ShareAlike).
-- Guardians read their family's rows; only the server writes them (app/parent/agenda/actions.ts and the import), as
-- with author_settings, so a page cannot skip a rule such as "only the guardian who set an entry aside brings it back".

-- Where a family's agenda came from: one row a family.
create table agendas (
  family_id uuid primary key references families(id) on delete cascade,
  source jsonb not null, -- { title, edition, attribution, licence, licence_url }
  imported_at timestamptz not null default now()
);

-- One unit of the agenda. key carries no words: <grade>-<domain code>-<nn> from the source, f-<nnn> a family's own.
create table agenda_entries (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references families(id) on delete cascade,
  key text not null,
  origin text not null check (origin in ('source', 'family')),
  grade int check (grade between 2 and 6),
  domain text not null check (domain in ('history-geography', 'science', 'visual-arts', 'music', 'literature')),
  position int not null default 0,
  name text not null check (length(name) between 1 and 200),
  lines text not null check (length(lines) between 1 and 1200),
  names text[] not null default '{}', -- the works, people, places or pieces it names, up to eight
  builds_on text[] not null default '{}', -- keys of entries of the same or an earlier grade
  practises text[] not null default '{}', -- ways of thinking, from core/agenda/agenda.ts
  source_ref jsonb, -- where in the source: { section, units, pages }; null for a family's own
  added_by uuid references guardians(id) on delete set null,
  set_aside_by uuid references guardians(id) on delete set null,
  set_aside_at timestamptz,
  marked_by uuid references guardians(id) on delete set null,
  marked_at timestamptz,
  changed_by uuid references guardians(id) on delete set null,
  changed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (family_id, key),
  check (origin = 'family' or (grade is not null and source_ref is not null))
);

create index agenda_entries_family_grade on agenda_entries (family_id, grade, domain, position);

alter table agendas enable row level security;
alter table agenda_entries enable row level security;
create policy family_read on agendas for select using (family_id = current_family_id());
create policy family_read on agenda_entries for select using (family_id = current_family_id());

grant select on agendas, agenda_entries to authenticated;
grant all on agendas, agenda_entries to service_role;
