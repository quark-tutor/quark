-- Brandon's own Claude writes the boys' days (docs/author-live-slice.md; reviewed at its stop 1, 1 Dec 2026).
-- What a run of `npm run author:day[:live]` does, set by a guardian on /parent/writing: how many days a run writes
-- when it is given no number, and each role's model and effort (lessons, lesson-check, layers, layer-check, cards,
-- flag, gate). One row a family. No row means the starting values in core/curation/author.ts; this migration writes
-- none. Guardians read their family's row; only the server writes it, after checking every model and effort
-- (app/parent/writing/actions.ts), so a page cannot store a model the command would refuse. Nothing about a child.

create table author_settings (
  family_id uuid primary key references families(id) on delete cascade,
  days int not null check (days between 1 and 14),
  roles jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references guardians(id) on delete set null
);

alter table author_settings enable row level security;
create policy family_read on author_settings for select using (family_id = current_family_id());

grant select on author_settings to authenticated;
grant all on author_settings to service_role;
