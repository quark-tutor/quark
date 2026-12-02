import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { agendaLine } from "@/core/agenda/agenda";
import type { CronRow } from "@/core/curation/cron";
import { LESSONS_ACTION } from "@/core/curation/lessons";
import { lessonsSummary } from "@/core/curation/lessons-line";
import { longDay } from "@/core/curation/live";
import { readyWeek, sundayLine } from "@/core/curation/sunday-line";
import { todayIn } from "@/core/curation/week";
import { standingLines } from "@/core/curation/writing";
import { readWriting } from "@/core/curation/writing-db";
import { ageFrom } from "@/lib/beliefs";
import { requireGuardian } from "@/lib/guardian";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { forgetDevice, signOut } from "./actions";
import { BoatSection } from "./boat-section";
import { PairIpad } from "./pair-ipad";
import styles from "./parent.module.css";

export default function ParentPage() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Quark</h1>
        <form action={signOut}>
          <button className={styles.link}>Sign out</button>
        </form>
      </header>
      <Suspense fallback={<p className={styles.muted}>Loading…</p>}>
        <ParentHome />
      </Suspense>
    </main>
  );
}

async function ParentHome() {
  await connection(); // ages are computed from today's date, per request
  const guardian = await requireGuardian();
  if (!guardian) {
    return <p>This account isn&rsquo;t set up as a guardian. Ask whoever runs Quark to add you.</p>;
  }

  const supabase = await createClient();
  // Waiting content items aren't readable through row-level security, so the server counts them.
  const waiting = createAdminClient()
    .from("content_items")
    .select("id", { count: "exact", head: true })
    .eq("approved", false)
    .is("rejected_at", null);
  // The Sunday build's own rows (no guardian wrote them): the last nine days is enough to find this Sunday's.
  const since = new Date(Date.now() - 9 * 86_400_000).toISOString();
  const [family, guardians, kids, devices, answers, content, themes, cron, lessonRows, agenda, record] = await Promise.all([
    supabase.from("families").select("name, timezone").single(),
    supabase.from("guardians").select("id, display_name").eq("active", true).order("created_at"),
    supabase.from("children").select("id, nickname, birth_month").order("birth_month"),
    supabase
      .from("devices")
      .select("id, child_id, created_at, last_seen")
      .is("revoked_at", null)
      .order("created_at"),
    supabase.from("guardian_answers").select("guardian_id"),
    waiting,
    supabase.from("themes").select("id, title, week_start, plan_week, status").order("week_start"),
    supabase.from("audit_log").select("id, created_at, target").eq("action", "week.cron").gte("created_at", since).order("created_at").returns<CronRow[]>(),
    // The app's own lesson writer's rows (docs/week-without-hands-slice.md), the same nine days.
    supabase.from("audit_log").select("id, created_at, target").eq("action", LESSONS_ACTION).gte("created_at", since).order("created_at").returns<CronRow[]>(),
    // The agenda's counts (docs/agenda-slice.md): from the source, the family's own, set aside, marked.
    supabase.from("agenda_entries").select("origin, set_aside_at, marked_at"),
    // The record (docs/record-slice.md): when its accounts were last written.
    supabase.from("child_accounts").select("written_at, through").order("written_at", { ascending: false }).limit(1),
  ]);
  for (const result of [family, guardians, kids, devices, answers, content, themes, cron, lessonRows, agenda, record]) if (result.error) throw result.error;

  const timeZone = family.data?.timezone ?? "Pacific/Honolulu";
  const ready = readyWeek(themes.data ?? [], todayIn(timeZone));
  const sunday = sundayLine(cron.data ?? [], timeZone, new Date());
  const written = lessonsSummary(lessonRows.data ?? [], timeZone);
  const dayOf = (date: string | null) =>
    date ? new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric" }) : "";
  const sourceOf = (url: string) => (url.includes("metmuseum.org") ? "the Met" : url.includes("artic.edu") ? "the Art Institute of Chicago" : "Wikimedia Commons");
  const statusOf = (t: { status: string; week_start: string }) =>
    t.status === "review" ? "ready for you to read" : t.status === "live" ? `live from ${longDay(t.week_start)}` : t.status === "generating" ? "being built" : t.status;
  const when = (iso: string | null) =>
    iso ? new Date(iso).toLocaleString("en-US", { timeZone, dateStyle: "medium", timeStyle: "short" }) : "never";
  // The writing's one line (docs/author-live-slice.md): how far ahead the days are written, and by when to write more.
  let writing: string | null = null;
  try {
    const fam = (await createAdminClient().from("families").select("id, timezone").eq("id", guardian.familyId).single()).data;
    if (fam) writing = standingLines(await readWriting(createAdminClient(), { id: fam.id, timezone: fam.timezone ?? timeZone })).short;
  } catch {
    writing = null; // the writing page says what went wrong
  }
  const children = kids.data ?? [];
  const nickname = new Map(children.map((k) => [k.id, k.nickname]));
  const paired = devices.data ?? [];
  const answeredBy = new Map<string, number>();
  for (const a of answers.data ?? []) answeredBy.set(a.guardian_id, (answeredBy.get(a.guardian_id) ?? 0) + 1);

  return (
    <>
      <p className={styles.muted}>
        Signed in as {guardian.displayName}. {family.data?.name}:{" "}
        {(guardians.data ?? []).map((g) => g.display_name).join(" and ")}.
      </p>

      <section className={styles.section}>
        <h2>Children</h2>
        <ul className={styles.list}>
          {children.map((kid) => (
            <li key={kid.id}>
              {kid.nickname}, age {ageFrom(kid.birth_month)}
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section}>
        <h2>iPads</h2>
        {paired.length === 0 ? (
          <p className={styles.muted}>No iPads paired yet.</p>
        ) : (
          <ul className={styles.list}>
            {paired.map((device) => (
              <li key={device.id} className={styles.device}>
                <span>
                  <strong>{nickname.get(device.child_id)}&rsquo;s iPad</strong>
                  <br />
                  <span className={styles.muted}>
                    Paired {when(device.created_at)}. Last opened {when(device.last_seen)}.
                  </span>
                </span>
                <form action={forgetDevice.bind(null, device.id)}>
                  <button className={styles.danger}>Forget this iPad</button>
                </form>
              </li>
            ))}
          </ul>
        )}
        <PairIpad kids={children.map(({ id, nickname }) => ({ id, nickname }))} />
      </section>

      <section className={styles.section}>
        <h2>Our Family&rsquo;s Beliefs</h2>
        <p className={styles.muted}>
          How Quark handles 24 sensitive subjects. Each parent answers on their own, then you compare.
        </p>
        <ul className={styles.list}>
          {(guardians.data ?? []).map((g) => (
            <li key={g.id}>
              {g.display_name}: {answeredBy.get(g.id) ?? 0} of 24 answered
            </li>
          ))}
        </ul>
        <p className={styles.row}>
          <Link href="/parent/beliefs" className={styles.button}>
            {answeredBy.get(guardian.id) ? "Review your answers" : "Start"}
          </Link>
          <Link href="/parent/beliefs/compare">Compare answers</Link>
          <Link href="/parent/beliefs/rulebook">Read the rulebook</Link>
        </p>
      </section>

      {themes.data?.length || sunday || written ? (
        <section className={styles.section}>
          <h2>Weeks</h2>
          {ready ? (
            <p>
              <Link href={`/parent/week/${ready.id}`}>Week {ready.plan_week ?? ""} is ready for you to read</Link>
            </p>
          ) : null}
          {sunday ? <p className={styles.muted}>{sunday}</p> : null}
          {written ? (
            <>
              <p className={styles.muted}>{written.line}</p>
              <details>
                <summary className={styles.muted}>What the app wrote for week {written.week}, and each try</summary>
                <ul className={styles.list}>
                  {written.lessons.map((l) => (
                    <li key={l.key}>
                      {dayOf(l.date)} · {l.slot}: {l.title}
                      {l.holiday ? ` (for ${l.holiday})` : ""}{" "}
                      <span className={styles.muted}>
                        {(l.items ?? []).map((u, i) => (
                          <span key={u}>
                            {i ? ", " : "from "}
                            <a href={u}>{sourceOf(u)}</a>
                          </span>
                        ))}
                      </span>
                    </li>
                  ))}
                </ul>
                <ul className={styles.list}>
                  {written.tries.map((t, i) => (
                    <li key={i} className={styles.muted}>
                      {t.at}, {t.by}: {t.outcome === "wrote" ? `wrote ${t.written}, $${t.cost.toFixed(2)}` : t.outcome}
                      {t.error ? ` (${t.error})` : ""}
                      {t.missed.map((m) => `; ${m.slot} for day ${m.day} not written yet${m.tried.length ? ` (last idea: ${m.tried.at(-1)!.why})` : ""}`).join("")}
                    </li>
                  ))}
                </ul>
              </details>
            </>
          ) : null}
          <ul className={styles.list}>
            {(themes.data ?? []).map((t) => (
              <li key={t.id}>
                <Link href={`/parent/week/${t.id}`}>{t.title}</Link>{" "}
                <span className={styles.muted}>
                  from {new Date(`${t.week_start}T00:00:00Z`).toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric" })},{" "}
                  {statusOf(t)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className={styles.section}>
        <h2>Writing the days</h2>
        <p className={styles.muted}>{writing ?? "Your own Claude writes the boys’ days on your subscription; the app writes only what you have not."}</p>
        <p className={styles.row}>
          <Link href="/parent/writing">Set what a run does</Link>
        </p>
      </section>

      <section className={styles.section}>
        <h2>The agenda</h2>
        <p className={styles.muted}>{agendaLine(agenda.data ?? [])}</p>
        <p className={styles.row}>
          <Link href="/parent/agenda">Read it and make it yours</Link>
        </p>
      </section>

      <section className={styles.section}>
        <h2>The record</h2>
        <p className={styles.muted}>
          What each of the boys has had, what he did with it and what he said, and a short account of each.
          {record.data?.[0] ? ` Last built ${new Date(record.data[0].written_at).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone })}, through ${new Date(`${record.data[0].through}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" })}.` : " Not built yet."}
        </p>
        <p className={styles.row}>
          <Link href="/parent/record">Read it</Link>
        </p>
      </section>

      <section className={styles.section}>
        <h2>Pictures and recordings</h2>
        <p className={styles.muted}>
          {content.count
            ? `${content.count} waiting for one of you to look at.`
            : "Nothing waiting. Quark approves an item by itself only when it is free of copyright and nothing in it was flagged."}
        </p>
        <p className={styles.row}>
          <Link href="/parent/content" className={styles.button}>
            {content.count ? "Review them" : "See them all"}
          </Link>
        </p>
      </section>

      <section className={styles.section}>
        <h2>Models and costs</h2>
        <p className={styles.muted}>Which model does each job, and what each week build has spent.</p>
        <p className={styles.row}>
          <Link href="/parent/models">See models and costs</Link>
        </p>
      </section>

      <BoatSection kids={children.map(({ id, nickname }) => ({ id, nickname }))} />

      <section className={styles.section}>
        <h2>Coming next</h2>
        <p className={styles.muted}>The test run, the weekly theme and the Sunday digest.</p>
      </section>
    </>
  );
}
