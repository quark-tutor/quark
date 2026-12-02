import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { AUTHOR_DEFAULTS, dayCost, DAYS_MAX, EFFORTS, modelsFor, readSettings, ROLE_INFO, ROLES, settingText, type Effort } from "@/core/curation/author";
import { readSaved } from "@/core/curation/author-db";
import { calendar, standingLines, type CalMonth } from "@/core/curation/writing";
import { readWriting } from "@/core/curation/writing-db";
import { requireGuardian } from "@/lib/guardian";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { WritingCalendar } from "./calendar";
import { CopyCommand } from "./copy-command";
import { WritingForm } from "./writing-form";
import styles from "./writing.module.css";

export const metadata: Metadata = { title: "Writing the days · Quark" };

// Writing the days on your own Claude (docs/author-live-slice.md): what a run of `npm run author:day[:live]` does,
// set by any guardian (rule 2), and the command to run it. The command reads these settings from the copy of Quark it
// is pointed at, every run. The page never shows or stores the Claude account's address. Nothing here reaches a child.
export default function WritingPage() {
  return (
    <main className={styles.page}>
      <Link href="/parent" className={styles.back}>
        ← Quark
      </Link>
      <h1 className={styles.title}>Writing the days</h1>
      <p className={styles.muted}>Your own Claude writes the boys&rsquo; days on your subscription. The app writes only what you have not.</p>
      <Suspense fallback={<p className={styles.muted}>Loading…</p>}>
        <Writing />
      </Suspense>
    </main>
  );
}

// The command for the copy this page runs on: Vercel's is live; a laptop's is test unless its env file says live.
const live = () => !!process.env.VERCEL || process.env.QUARK_TARGET === "live";

async function Writing() {
  await connection();
  const guardian = await requireGuardian();
  if (!guardian) return <p>This account isn&rsquo;t set up as a guardian. Ask whoever runs Quark to add you.</p>;

  const supabase = await createClient();
  const [saved, guardians, family] = await Promise.all([
    readSaved(supabase, guardian.familyId),
    supabase.from("guardians").select("id, display_name"),
    supabase.from("families").select("id, timezone").single(),
  ]);
  if (guardians.error) throw guardians.error;
  if (family.error) throw family.error;
  // Where the writing stands, read on the server with the service role, scoped to this guardian's family: the plan and
  // the week's lessons are read as the build reads them (core/curation/writing-db.ts).
  // Shown as a small calendar (fix round 1), the one line under it, a day's cost from the gate's and the item flag's
  // settings as saved, and the last run.
  let standing: ReturnType<typeof standingLines> | null = null;
  let months: CalMonth[] = [];
  let cost: string | null = null;
  let standingError: string | null = null;
  try {
    const data = await readWriting(createAdminClient(), { id: family.data.id, timezone: family.data.timezone ?? "Pacific/Honolulu" });
    standing = standingLines(data);
    months = calendar({ now: data.now, weeks: data.weeks, cutoff: standing.cutoff });
    const tiles = standing.target?.tiles ?? data.weeks.at(-1)?.tiles ?? 4;
    cost = dayCost(readSettings(saved).roles, tiles, data.childIds.length).line;
  } catch (e) {
    standingError = e instanceof Error ? e.message : String(e);
  }
  const nameOf = new Map((guardians.data ?? []).map((g) => [g.id, g.display_name as string]));
  const timeZone = "Pacific/Honolulu";
  const when = (iso: string) => new Date(iso).toLocaleString("en-US", { timeZone, weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });

  const rows = ROLES.map((role) => {
    const s = (saved?.roles[role] as { model?: string; effort?: string } | undefined) ?? AUTHOR_DEFAULTS.roles[role];
    return {
      role,
      ...ROLE_INFO[role],
      model: String(s.model),
      effort: String(s.effort),
      models: modelsFor(role).map((m) => ({ id: m.id, name: m.name, ownEffort: m.ownEffort })),
    };
  });
  const command = live() ? "npm run author:day:live" : "npm run author:day";

  return (
    <>
      <section className={styles.section}>
        <h2>Where the writing stands</h2>
        {standing ? (
          <>
            <WritingCalendar months={months} />
            <p className={styles.line2}>
              {standing.cutoffLine.startsWith("◆") ? (
                <>
                  <span className={styles.diamondInline}>◆</span>
                  {standing.cutoffLine.slice(1)}
                </>
              ) : (
                standing.cutoffLine
              )}
            </p>
            <p className={styles.line2}>{cost}</p>
            <p className={[styles.line2, styles.muted].join(" ")}>{standing.last}</p>
          </>
        ) : (
          <p className={styles.error}>Couldn&rsquo;t read where the writing stands: {standingError}</p>
        )}
      </section>

      <section className={styles.section}>
        <h2>What a run does</h2>
        <p className={styles.muted}>
          {saved
            ? `Last changed by ${nameOf.get(saved.updated_by ?? "") ?? "a guardian"} on ${when(saved.updated_at)}.`
            : "Never changed: these are the starting values."}{" "}
          A run reads these every time. A run&rsquo;s own changes on the command line count for that run only.
        </p>
        <WritingForm days={saved?.days ?? AUTHOR_DEFAULTS.days} daysMax={DAYS_MAX} rows={rows} efforts={[...EFFORTS]} />
      </section>

      <section className={styles.section}>
        <h2>To run it</h2>
        <p>In PowerShell or Claude Code, in the quark folder. First, to see what it would do, writing nothing:</p>
        <CopyCommand command={`${command} -- --plan`} />
        <p>Then, to write:</p>
        <CopyCommand command={command} />
        <p className={styles.muted}>
          For one run only, add your changes after <code>--</code>: <code>--days 3</code> writes three days, and{" "}
          <code>--cards sonnet:max</code> changes one role (now: {settingText({ model: rows.find((r) => r.role === "cards")!.model, effort: rows.find((r) => r.role === "cards")!.effort as Effort })}).
        </p>
      </section>
    </>
  );
}
