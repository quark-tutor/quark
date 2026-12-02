"use server";

import { refresh } from "next/cache";
import { bringBackProblem, entryFromForm, nextFamilyKey } from "@/core/agenda/agenda";
import { audit } from "@/lib/audit";
import { requireGuardian, type Guardian } from "@/lib/guardian";
import { createAdminClient } from "@/lib/supabase/admin";

// A guardian making the agenda theirs (docs/agenda-slice.md, item 5): set an entry aside and bring it back, mark one as
// mattering most, change an entry's words, add one of their own. Every guardian has an equal say (rule 2), and an entry
// set aside is brought back only by the guardian who set it aside, as a blackball is lifted (stop 1, question 2). Only the
// server writes agenda_entries; each change writes an audit row inside the family's own Quark. An error names no entry's
// words: the repository is public and its logs are the host's.

export type AgendaState = { saved?: boolean; problems?: string[]; key?: string };

type Row = { id: string; key: string; name: string; lines: string; names: string[]; set_aside_by: string | null; set_aside_at: string | null; marked_at: string | null };

async function entryOf(guardian: Guardian, key: string): Promise<Row | null> {
  const { data, error } = await createAdminClient()
    .from("agenda_entries")
    .select("id, key, name, lines, names, set_aside_by, set_aside_at, marked_at")
    .eq("family_id", guardian.familyId)
    .eq("key", key)
    .maybeSingle();
  if (error) throw new Error("Couldn't read the entry.");
  return data as Row | null;
}

async function update(guardian: Guardian, id: string, fields: Record<string, unknown>) {
  const { error } = await createAdminClient().from("agenda_entries").update(fields).eq("id", id).eq("family_id", guardian.familyId);
  if (error) throw new Error("Couldn't save the change.");
}

const keyFrom = (formData: FormData) => {
  const k = formData.get("key");
  return typeof k === "string" ? k : "";
};

export async function setAside(formData: FormData): Promise<void> {
  const guardian = await requireGuardian();
  if (!guardian) return;
  const e = await entryOf(guardian, keyFrom(formData));
  if (!e || e.set_aside_at) return;
  await update(guardian, e.id, { set_aside_by: guardian.id, set_aside_at: new Date().toISOString() });
  await audit(guardian, "agenda.set_aside", { key: e.key });
  refresh();
}

export async function bringBack(formData: FormData): Promise<void> {
  const guardian = await requireGuardian();
  if (!guardian) return;
  const e = await entryOf(guardian, keyFrom(formData));
  if (!e) return;
  const guardians = await createAdminClient().from("guardians").select("id").eq("family_id", guardian.familyId).eq("active", true);
  if (guardians.error) throw new Error("Couldn't read the family's guardians.");
  if (bringBackProblem(e, guardian.id, (guardians.data ?? []).map((g) => g.id as string))) return;
  await update(guardian, e.id, { set_aside_by: null, set_aside_at: null });
  await audit(guardian, "agenda.brought_back", { key: e.key, set_aside_by: e.set_aside_by });
  refresh();
}

export async function mark(formData: FormData): Promise<void> {
  const guardian = await requireGuardian();
  if (!guardian) return;
  const e = await entryOf(guardian, keyFrom(formData));
  if (!e || e.marked_at) return;
  await update(guardian, e.id, { marked_by: guardian.id, marked_at: new Date().toISOString() });
  await audit(guardian, "agenda.marked", { key: e.key });
  refresh();
}

export async function unmark(formData: FormData): Promise<void> {
  const guardian = await requireGuardian();
  if (!guardian) return;
  const e = await entryOf(guardian, keyFrom(formData));
  if (!e || !e.marked_at) return;
  await update(guardian, e.id, { marked_by: null, marked_at: null });
  await audit(guardian, "agenda.unmarked", { key: e.key });
  refresh();
}

// An entry's name, lines and what it names, changed. The audit row keeps what each changed field was and became.
export async function changeEntry(_prev: AgendaState, formData: FormData): Promise<AgendaState> {
  const guardian = await requireGuardian();
  if (!guardian) return { problems: ["This account isn't a guardian."] };
  const key = keyFrom(formData);
  const e = await entryOf(guardian, key);
  if (!e) return { problems: ["That entry isn't in the agenda."], key };
  const f = entryFromForm((n) => (typeof formData.get(n) === "string" ? (formData.get(n) as string) : null), () => [], false);
  if ("problems" in f) return { problems: f.problems, key };
  const before: Record<string, unknown> = {};
  const after: Record<string, unknown> = {};
  if (f.name !== e.name) [before.name, after.name] = [e.name, f.name];
  if (f.lines !== e.lines) [before.lines, after.lines] = [e.lines, f.lines];
  if (JSON.stringify(f.names) !== JSON.stringify(e.names)) [before.names, after.names] = [e.names, f.names];
  if (!Object.keys(after).length) return { saved: true, key };
  await update(guardian, e.id, { ...after, changed_by: guardian.id, changed_at: new Date().toISOString() });
  await audit(guardian, "agenda.changed", { key: e.key, before, after });
  refresh();
  return { saved: true, key };
}

// An entry of the family's own: a grade or any, a domain, its lines, what it names, the ways of thinking.
export async function addEntry(_prev: AgendaState, formData: FormData): Promise<AgendaState> {
  const guardian = await requireGuardian();
  if (!guardian) return { problems: ["This account isn't a guardian."] };
  const f = entryFromForm(
    (n) => (typeof formData.get(n) === "string" ? (formData.get(n) as string) : null),
    (n) => formData.getAll(n).filter((v): v is string => typeof v === "string"),
    true,
  );
  if ("problems" in f) return { problems: f.problems };
  const db = createAdminClient();
  const keys = await db.from("agenda_entries").select("key").eq("family_id", guardian.familyId);
  if (keys.error) return { problems: ["Couldn't read the agenda."] };
  const key = nextFamilyKey((keys.data ?? []).map((r) => r.key as string));
  const { error } = await db.from("agenda_entries").insert({
    family_id: guardian.familyId,
    key,
    origin: "family",
    grade: f.grade,
    domain: f.domain,
    position: 0,
    name: f.name,
    lines: f.lines,
    names: f.names,
    practises: f.practises,
    added_by: guardian.id,
  });
  if (error) return { problems: ["Couldn't add it."] };
  await audit(guardian, "agenda.added", { key, grade: f.grade, domain: f.domain, name: f.name, lines: f.lines, names: f.names, practises: f.practises });
  refresh();
  return { saved: true, key };
}
