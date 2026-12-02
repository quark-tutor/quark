// The rows the record is worked out from (docs/record-slice.md), read the same way by the parents' page, on the
// guardian's own client (row-level security keeps it to the family), and by scripts/record.mts, on the service role
// scoped here to the one family. Reads only: nothing here writes.

import type { SupabaseClient } from "@supabase/supabase-js";
import type { AccountLine } from "./account.ts";
import type { AttemptFull, CardRow, ChildRow, LiveRow, RecordRows, SessionRow, ThemeRow, TopicRow } from "./facts.ts";
import type { KeptTie } from "./ties.ts";

const PAGE = 1000; // the most rows Supabase gives in one reply

type Reply<T> = PromiseLike<{ data: T[] | null; error: { message: string } | null }>;

async function all<T>(make: (from: number, to: number) => Reply<T>, what: string): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const r = await make(from, from + PAGE - 1);
    if (r.error) throw new Error(`${what}: ${r.error.message}`);
    out.push(...(r.data ?? []));
    if ((r.data ?? []).length < PAGE) return out;
  }
}

const LIVE_ACTIONS = ["theme.live", "theme.review", "fixture.live", "fixture.today"];

type RawCard = Omit<CardRow, "idea" | "question_id"> & {
  ideas: { topic_id: string | null; title: string; statement: string; content_item_id: string | null; content_items: { approved: boolean } | null } | null;
  questions: { id: string }[] | null;
};

export async function readRecordRows(db: SupabaseClient, familyId: string): Promise<RecordRows> {
  const [family, children, themes, audit] = await Promise.all([
    db.from("families").select("timezone").eq("id", familyId).single(),
    db.from("children").select("id, nickname, birth_month").eq("family_id", familyId).order("birth_month"),
    db.from("themes").select("id, week_start, plan_week, status").eq("family_id", familyId),
    db.from("audit_log").select("action, target, created_at").eq("family_id", familyId).in("action", LIVE_ACTIONS),
  ]);
  for (const [r, what] of [
    [family, "families"],
    [children, "children"],
    [themes, "themes"],
    [audit, "audit_log"],
  ] as const)
    if (r.error) throw new Error(`${what}: ${r.error.message}`);
  const liveIds = ((themes.data ?? []) as ThemeRow[]).filter((t) => t.status === "live").map((t) => t.id);
  const [cards, attempts, sessions, topics] = await Promise.all([
    liveIds.length
      ? all<RawCard>(
          (a, b) =>
            db
              .from("cards")
              .select("id, child_id, theme_id, day, slot, layer, policy, body, created_at, ideas(topic_id, title, statement, content_item_id, content_items(approved)), questions(id)")
              .eq("family_id", familyId)
              .in("theme_id", liveIds)
              .eq("policy", "passed")
              .order("id")
              .range(a, b)
              .returns<RawCard[]>(),
          "cards",
        )
      : Promise.resolve([] as RawCard[]),
    all<AttemptFull>(
      (a, b) =>
        db
          .from("attempts")
          .select("question_id, child_id, answer, correct, verdict, hints_used, seconds, created_at")
          .eq("family_id", familyId)
          .order("created_at")
          .order("id")
          .range(a, b)
          .returns<AttemptFull[]>(),
      "attempts",
    ),
    all<SessionRow>((a, b) => db.from("sessions").select("child_id, started_at, ended_at").eq("family_id", familyId).order("started_at").order("id").range(a, b).returns<SessionRow[]>(), "sessions"),
    all<TopicRow>(
      (a, b) =>
        db
          .from("plan_topics")
          .select("id, key, kind, subject, slot, title, summary, grade_band")
          .in("kind", ["short", "thread"])
          .order("key")
          .range(a, b)
          .returns<TopicRow[]>(),
      "plan_topics",
    ),
  ]);
  return {
    timezone: (family.data as { timezone: string }).timezone,
    children: (children.data ?? []) as ChildRow[],
    themes: (themes.data ?? []) as ThemeRow[],
    live: ((audit.data ?? []) as { action: string; target: { theme?: string } | null; created_at: string }[]).map((r) => ({ action: r.action, theme: r.target?.theme ?? null, created_at: r.created_at })) as LiveRow[],
    topics,
    attempts,
    sessions,
    cards: cards.map(({ ideas, questions, ...c }) => ({
      ...c,
      idea: ideas ? { topic_id: ideas.topic_id, title: ideas.title, statement: ideas.statement, item_id: ideas.content_item_id, item_approved: ideas.content_items?.approved === true } : null,
      question_id: questions?.[0]?.id ?? null,
    })),
  };
}

// The agenda's entries as the record names them.
export type AgendaRow = { key: string; grade: number | null; domain: string; name: string; lines: string; names: string[]; origin: string; set_aside_at: string | null; position: number };

export async function readAgenda(db: SupabaseClient, familyId: string): Promise<AgendaRow[]> {
  return all<AgendaRow>(
    (a, b) =>
      db
        .from("agenda_entries")
        .select("key, grade, domain, name, lines, names, origin, set_aside_at, position")
        .eq("family_id", familyId)
        .order("grade")
        .order("domain")
        .order("position")
        .order("key")
        .range(a, b)
        .returns<AgendaRow[]>(),
    "agenda_entries",
  );
}

// The family's ties, by lesson. Throws if the table is not there (scripts/record.mts reads that as "not yet").
export async function readTies(db: SupabaseClient, familyId: string): Promise<Map<string, KeptTie & { tied_at: string; run: string }>> {
  const rows = await all<KeptTie & { tied_at: string; run: string }>(
    (a, b) => db.from("lesson_ties").select("lesson, entries, none, note, tied_at, run").eq("family_id", familyId).order("lesson").range(a, b).returns<(KeptTie & { tied_at: string; run: string })[]>(),
    "lesson_ties",
  );
  return new Map(rows.map((r) => [r.lesson, r]));
}

export type AccountRow = { child_id: string; through: string; lessons: number; lines: AccountLine[]; dropped: number; models: Record<string, { model: string; effort: string }>; run: string; written_at: string };

// Each child's latest account.
export async function readAccounts(db: SupabaseClient, familyId: string): Promise<Map<string, AccountRow>> {
  const r = await db.from("child_accounts").select("child_id, through, lessons, lines, dropped, models, run, written_at").eq("family_id", familyId).order("written_at", { ascending: false }).limit(200);
  if (r.error) throw new Error(`child_accounts: ${r.error.message}`);
  const out = new Map<string, AccountRow>();
  for (const row of (r.data ?? []) as AccountRow[]) if (!out.has(row.child_id)) out.set(row.child_id, row);
  return out;
}

export const notThere = (e: unknown) => /does not exist|Could not find the table|schema cache/i.test(String((e as Error)?.message ?? e));
