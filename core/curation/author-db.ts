// What a run of `npm run author:day[:live]` reads and leaves in the database (docs/author-live-slice.md): the settings a
// guardian saved on /parent/writing (author_settings, 20261201000000), and the run's own audit rows (action author.day,
// no guardian): a start row, a theme row when it makes a week's theme (so the Sunday build and the app's lesson writer
// carry that week on, as their own; Brandon, 1 Dec 2026, at stop 1: "Question 1: yes"), and an end row. No row names a
// child or the Claude account's address. The same reads serve the script (service role) and the page (a guardian's
// session, through row-level security). Relative imports with extensions, as week-job.ts has.

import type { SupabaseClient } from "@supabase/supabase-js";
import type { SavedSettings } from "./author.ts";

export const AUTHOR_ACTION = "author.day";

export type AuthorTarget = {
  outcome: "started" | "theme" | "wrote" | "stopped" | "failed";
  started?: string; // on every row after the first: the start row it belongs to
  theme?: string | null;
  week?: number | null;
  days?: { week: number; day: number; date: string }[]; // the days the run set out to write (start row) or wrote (end row)
  plan?: string; // the subscription's plan, such as "max"; never the address
  lessons?: number;
  tiles?: number;
  cards?: number;
  passed?: number;
  held_back?: number;
  api?: { flags: number; gate: number };
  reason?: string;
  [more: string]: unknown;
};

type Reply = { data: unknown; error: { message: string } | null };
function must<R extends Reply>(r: R, what: string): R["data"] {
  if (r.error) throw new Error(`${what}: ${r.error.message}`);
  return r.data;
}

// The family's saved settings, or null when none is saved (the starting values apply). A missing table reads as none
// saved, so the page and the command still work before the migration reaches a copy.
export async function readSaved(db: SupabaseClient, familyId: string): Promise<(SavedSettings & { updated_at: string; updated_by: string | null }) | null> {
  const r = await db.from("author_settings").select("days, roles, updated_at, updated_by").eq("family_id", familyId).maybeSingle();
  if (r.error && /author_settings/.test(r.error.message) && /does not exist|schema cache/.test(r.error.message)) return null;
  return must(r, "author_settings") as (SavedSettings & { updated_at: string; updated_by: string | null }) | null;
}

// One audit row of a run; its id.
export async function authorAudit(db: SupabaseClient, familyId: string, target: AuthorTarget): Promise<string> {
  const row = must(await db.from("audit_log").insert({ family_id: familyId, guardian_id: null, action: AUTHOR_ACTION, target }).select("id").single(), "audit_log") as { id: string };
  return row.id;
}

// The themes a run of the command made: each has a theme row written the moment it was created.
export async function authorThemes(db: SupabaseClient, familyId: string): Promise<Set<string>> {
  const rows = must(
    await db.from("audit_log").select("target").eq("family_id", familyId).eq("action", AUTHOR_ACTION).eq("target->>outcome", "theme"),
    "audit_log",
  ) as { target: AuthorTarget }[];
  return new Set(rows.map((r) => r.target.theme).filter((id): id is string => !!id));
}
