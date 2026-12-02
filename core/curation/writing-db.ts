// Where the writing stands, read from the database (docs/author-live-slice.md, item 3): the weeks from the one today
// falls in, each day's state, the first week not begun that is not wholly written with its short lessons counted, what a
// day costs from the family's own runs, and the command's last run. Used by /parent/writing, /parent's one line and
// `author:day` itself. Reads with the client it is given: the page passes the service role, scoped here to the one
// family. Relative imports with extensions, as week-job.ts has.

import type { SupabaseClient } from "@supabase/supabase-js";
import { estimate, type RecordedRun } from "../runs.ts";
import { AUTHOR_ACTION, type AuthorTarget } from "./author-db.ts";
import { boatHereForFamily } from "./boat-week.ts";
import { slotsOf, type CronTarget, type DayCount } from "./cron.ts";
import { readDayCounts } from "./cron-job.ts";
import { LESSONS_ACTION } from "./lessons.ts";
import { addDays, nextMonday } from "./week.ts";
import { prepareWeek } from "./week-job.ts";
import { dayWritten, MEASURED_COSTS, momentIn, type Costs, type LastRun, type Moment, type WeekView } from "./writing.ts";

type Reply = { data: unknown; error: { message: string } | null };
function must<R extends Reply>(r: R, what: string): NonNullable<R["data"]> {
  if (r.error) throw new Error(`${what}: ${r.error.message}`);
  return (r.data ?? []) as NonNullable<R["data"]>;
}

export type ThemeLite = { id: string; week_start: string; plan_week: number | null; status: string };
export type WeekDetail = WeekView & { themeId: string | null; counts: Map<number, DayCount>; slots: readonly string[] };

// The weeks from the one today falls in: every theme from then on, and the Mondays after them up to and including the
// first week not begun that is not wholly written. A Monday with no theme takes the next plan week, as the Sunday build
// counts it (nextWeek: the highest plan week plus one).
export async function readWeeks(db: SupabaseClient, family: { id: string; timezone: string }, now: Moment, opts: { lessonsFor?: "target" | "none"; upTo?: number } = {}): Promise<{ weeks: WeekDetail[]; childIds: string[] }> {
  const themes = must(await db.from("themes").select("id, week_start, plan_week, status").eq("family_id", family.id).order("week_start"), "themes") as ThemeLite[];
  const childIds = (must(await db.from("children").select("id").eq("family_id", family.id), "children") as { id: string }[]).map((c) => c.id);
  const boat = await boatHereForFamily(db, family.id);
  const today = now.date;
  const first = nextMonday(today);
  const current = themes.find((t) => t.week_start <= today && today < addDays(t.week_start, 7));
  let number = Math.max(0, ...themes.filter((t) => t.week_start < first).map((t) => t.plan_week ?? 0));

  const weeks: WeekDetail[] = [];
  const add = async (start: string, theme: ThemeLite | undefined, week: number) => {
    const counts = theme ? await readDayCounts(db, theme.id, theme.week_start) : new Map<number, DayCount>();
    const slots = slotsOf(counts, boat);
    weeks.push({
      week,
      start,
      status: (theme?.status ?? null) as WeekView["status"],
      days: Array.from({ length: 7 }, (_, i) => dayWritten(counts.get(i + 1), slots, childIds)),
      tiles: slots.length,
      lessonsIn: null,
      gaps: null,
      themeId: theme?.id ?? null,
      counts,
      slots,
    });
  };
  if (current) await add(current.week_start, current, current.plan_week ?? 0);
  const upTo = opts.upTo ?? 0;
  for (let k = 0; k < 52; k++) {
    const monday = addDays(first, 7 * k);
    const theme = themes.find((t) => t.week_start === monday);
    number = theme?.plan_week ?? number + 1;
    await add(monday, theme, number);
    const w = weeks.at(-1)!;
    const open = w.status !== "live" && w.status !== "done" && w.days.some((s) => s !== "written");
    const later = themes.some((t) => t.week_start > monday);
    if (open && !later && w.week >= upTo) break;
  }

  if (opts.lessonsFor !== "none") {
    const target = weeks.find((w) => w.start > today && w.status !== "live" && w.status !== "done" && w.days.some((s) => s !== "written"));
    if (target) {
      const p = await prepareWeek(db, { week: target.week, start: target.start });
      target.gaps = p.gaps.length;
      target.lessonsIn = p.plan.slots.length * 7 - p.gaps.length;
      target.tiles = p.plan.slots.length;
    }
  }
  return { weeks, childIds };
}

// What a day costs on the API, from the family's own runs: a short lesson from the app's writer's rounds, a day of the
// app's build from estimate(), and a day on your Claude from the gate's part of it and the item flags.
export async function readCosts(db: SupabaseClient, familyId: string, children: number): Promise<Costs> {
  const [runs, rounds] = await Promise.all([
    db.from("model_runs").select("kind, ok, days, children, models, finished_at").eq("family_id", familyId).order("finished_at", { ascending: false }).limit(60),
    db.from("audit_log").select("target").eq("family_id", familyId).eq("action", LESSONS_ACTION).eq("target->>outcome", "wrote").order("created_at", { ascending: false }).limit(40),
  ]);
  const e = runs.error ? null : estimate((runs.data ?? []) as RecordedRun[], children);
  const written = (rounds.error ? [] : (rounds.data as { target: CronTarget }[])).map((r) => r.target as { lessons?: unknown[]; cost?: number });
  const lessons = written.reduce((n, t) => n + (t.lessons?.length ?? 0), 0);
  const spent = written.reduce((n, t) => n + (t.cost ?? 0), 0);
  return {
    lessonEach: lessons >= 4 ? spent / lessons : MEASURED_COSTS.lessonEach,
    appDay: e ? e.week / 7 : MEASURED_COSTS.appDay,
    ownDay: e && e.gatePerChildDay ? e.gatePerChildDay * children + 0.05 : MEASURED_COSTS.ownDay,
  };
}

// The command's last run that ended, from its own end row.
export async function readLastRun(db: SupabaseClient, familyId: string): Promise<LastRun | null> {
  const r = await db
    .from("audit_log")
    .select("created_at, target")
    .eq("family_id", familyId)
    .eq("action", AUTHOR_ACTION)
    .in("target->>outcome", ["wrote", "stopped", "failed"])
    .order("created_at", { ascending: false })
    .limit(1);
  const row = (must(r, "audit_log") as { created_at: string; target: AuthorTarget }[])[0];
  if (!row) return null;
  const t = row.target;
  return { at: row.created_at, outcome: t.outcome as LastRun["outcome"], days: t.days ?? [], plan: t.plan ?? null, api: t.api ?? null, reason: t.reason };
}

// Everything the standing lines need.
export async function readWriting(db: SupabaseClient, family: { id: string; timezone: string }, at = new Date()) {
  const now = momentIn(family.timezone, at);
  const { weeks, childIds } = await readWeeks(db, family, now);
  const [costs, last] = await Promise.all([readCosts(db, family.id, childIds.length), readLastRun(db, family.id)]);
  return { now, weeks, costs, last, childIds };
}
