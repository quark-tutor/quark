import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { coverage, SECTIONS } from "@/core/record/account";
import { CANNOT_TELL, firstSentence, lessonLine, outcomeText, VERDICT_TEXT, type LessonFact } from "@/core/record/facts";
import { recordFacts } from "@/core/record/facts";
import { readAccounts, readAgenda, readRecordRows, readTies, type AgendaRow } from "@/core/record/load";
import { todayIn } from "@/core/curation/week";
import { devDay, devViewOn } from "@/lib/dev-view";
import { requireGuardian } from "@/lib/guardian";
import { createClient } from "@/lib/supabase/server";
import styles from "./record.module.css";

export const metadata: Metadata = { title: "The record · Quark" };

// The record (docs/record-slice.md, item 4): for each child, his account, what he has had by the agenda, and each
// lesson with what he did and said. Read only, for any guardian. The facts are worked out from the family's rows on
// each read (core/record/facts.ts); the ties and the accounts are what `npm run record` kept. The judge's line on an
// answer is not shown. On the dev server against test, ?day= reads it as of another day, as the test view does.
export default function RecordPage({ searchParams }: { searchParams: Promise<{ child?: string; day?: string }> }) {
  return (
    <main className={styles.page}>
      <Link href="/parent" className={styles.back}>
        ← Quark
      </Link>
      <h1 className={styles.title}>The record</h1>
      <p className={styles.muted}>What each of the boys has had, what he did with it, and what he said. Nothing reads it yet but this page.</p>
      <Suspense fallback={<p className={styles.muted}>Loading…</p>}>
        <Record searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const anchor = (lesson: string) => `l-${lesson.replace(/[^a-z0-9]+/gi, "-")}`;
const longDay = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
const TILE: Record<string, string> = { look: "Look", wonder: "Wonder", listen: "Listen", then: "Then", puzzle: "Puzzle" };

async function Record({ searchParams }: { searchParams: Promise<{ child?: string; day?: string }> }) {
  await connection();
  const guardian = await requireGuardian();
  if (!guardian) return <p>This account isn&rsquo;t set up as a guardian. Ask whoever runs Quark to add you.</p>;
  const supabase = await createClient();
  const params = await searchParams;
  const [rows, agenda, ties, accounts] = await Promise.all([
    readRecordRows(supabase, guardian.familyId),
    readAgenda(supabase, guardian.familyId),
    readTies(supabase, guardian.familyId),
    readAccounts(supabase, guardian.familyId),
  ]);
  const testDay = devViewOn() ? (params.day && DAY.test(params.day) ? params.day : await devDay()) : null;
  const today = testDay ?? todayIn(rows.timezone);
  const facts = recordFacts(rows, today);
  const kids = rows.children;
  if (!kids.length) return <p className={styles.muted}>No children yet.</p>;
  const n = Math.min(Math.max(Number(params.child) || 1, 1), kids.length);
  const child = kids[n - 1];
  const his = facts.get(child.id) ?? [];
  const account = accounts.get(child.id) ?? null;
  const entries = new Map(agenda.map((e) => [e.key, e]));
  const cov = coverage(his, ties, agenda);
  const byEntry = new Map<string, string[]>();
  for (const f of his) for (const e of ties.get(f.lesson)?.entries ?? []) byEntry.set(e.key, [...new Set([...(byEntry.get(e.key) ?? []), f.lesson])]);
  const titleOf = new Map(his.map((f) => [f.lesson, f.title]));
  const weeks = [...new Set(his.map((f) => f.week))];
  const q = (k: number) => `/parent/record?child=${k}${testDay ? `&day=${testDay}` : ""}`;

  return (
    <>
      {testDay ? <p className={styles.test}>Test view: the record as of {longDay(testDay)}.</p> : null}
      <nav className={styles.tabs} aria-label="Children">
        {kids.map((k, i) => (
          <Link key={k.id} href={q(i + 1)} className={i + 1 === n ? styles.tabOn : styles.tab} aria-current={i + 1 === n ? "page" : undefined}>
            {k.nickname}
          </Link>
        ))}
      </nav>
      <p className={styles.counts}>
        {his.length} lessons had through {longDay(today)}; {his.filter((f) => f.answered).length} answered. Mathematics and the trading boat are not in the record.
      </p>

      <section className={styles.section}>
        <h2>The account</h2>
        {account ? (
          <>
            <p className={styles.muted}>
              Written by a Claude session from the lessons he had through {longDay(account.through)} and checked by a fresh one. Each line names the lessons it rests on.
            </p>
            {SECTIONS.map((s) => {
              const lines = account.lines.filter((l) => l.section === s.id);
              return (
                <div key={s.id} className={styles.heading}>
                  <h3>{s.heading}</h3>
                  {lines.length ? (
                    <ul className={styles.lines}>
                      {lines.map((l, i) => (
                        <li key={i}>
                          {l.text}{" "}
                          <span className={styles.refs}>
                            {l.lessons.map((k, j) => (
                              <span key={k}>
                                {j ? " · " : ""}
                                <a href={`#${anchor(k)}`}>{titleOf.get(k) ?? k}</a>
                              </span>
                            ))}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className={styles.muted}>Nothing the lessons show yet.</p>
                  )}
                </div>
              );
            })}
            {account.dropped ? (
              <p className={styles.muted}>
                {account.dropped} line{account.dropped === 1 ? " was" : "s were"} taken out: a fresh checker still found {account.dropped === 1 ? "it" : "them"} not shown by the lessons.
              </p>
            ) : null}
          </>
        ) : (
          <p className={styles.muted}>No account yet. It is written when the record is built (npm run record).</p>
        )}
      </section>

      <section className={styles.section}>
        <h2>What he has had, by the agenda</h2>
        <p className={styles.muted}>
          The agenda&rsquo;s entries his lessons teach some of.
          {cov.noFit ? ` ${cov.noFit} lesson${cov.noFit === 1 ? " fits" : "s fit"} no entry.` : ""}
          {cov.untied ? ` ${cov.untied} lesson${cov.untied === 1 ? " is" : "s are"} not tied yet.` : ""}
        </p>
        {cov.domains.map((d) => {
          const hit = d.grades.filter((g) => g.touched);
          const all = agenda.filter((e) => e.domain === d.domain);
          const touched = all.filter((e) => byEntry.has(e.key));
          return (
            <div key={d.domain} className={styles.domain}>
              <h3>
                {d.label}{" "}
                <span className={styles.muted}>{hit.length ? hit.map((g) => `grade ${g.grade ?? "any"}: ${g.touched} of ${g.of}`).join(" · ") : "none yet"}</span>
              </h3>
              {touched.length ? (
                <ul className={styles.entries}>
                  {touched.map((e) => (
                    <li key={e.key}>
                      <Link href={`/parent/agenda?grade=${e.grade ?? "own"}#${e.key}`}>{e.name}</Link> <span className={styles.muted}>grade {e.grade ?? "any"}</span>:{" "}
                      {byEntry.get(e.key)!.map((k, j) => (
                        <span key={k}>
                          {j ? " · " : ""}
                          <a href={`#${anchor(k)}`}>{titleOf.get(k) ?? k}</a>
                        </span>
                      ))}
                    </li>
                  ))}
                </ul>
              ) : null}
              <details className={styles.rest}>
                <summary>
                  The {all.length - touched.length} {touched.length ? "other " : ""}entr{all.length - touched.length === 1 ? "y" : "ies"} in {d.label.toLowerCase()}
                </summary>
                <ul className={styles.entries}>
                  {all
                    .filter((e) => !byEntry.has(e.key))
                    .map((e: AgendaRow) => (
                      <li key={e.key} className={styles.muted}>
                        {e.name}, grade {e.grade ?? "any"}
                      </li>
                    ))}
                </ul>
              </details>
            </div>
          );
        })}
      </section>

      <section className={styles.section}>
        <h2>His lessons</h2>
        <details className={styles.rest}>
          <summary>What Quark cannot tell</summary>
          <ul>
            {CANNOT_TELL.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </details>
        {!his.length ? <p className={styles.muted}>Nothing yet.</p> : null}
        {weeks.map((w) => (
          <div key={String(w)}>
            <h3 className={styles.week}>{w ? `Week ${w}` : "A week"}</h3>
            {his
              .filter((f) => f.week === w)
              .map((f) => (
                <LessonCard key={`${f.day}-${f.slot}`} f={f} tie={ties.get(f.lesson) ?? null} entries={entries} />
              ))}
          </div>
        ))}
      </section>
    </>
  );
}

function LessonCard({ f, tie, entries }: { f: LessonFact; tie: { entries: { key: string; line: string }[]; none: string | null; note: string | null } | null; entries: Map<string, AgendaRow> }) {
  return (
    <article id={anchor(f.lesson)} className={styles.lesson}>
      <h4 className={styles.lessonName}>
        <span className={styles.muted}>
          {longDay(f.day)} · {TILE[f.slot] ?? f.slot}
        </span>{" "}
        {f.title}
      </h4>
      {f.summary ? <p className={styles.summary}>{firstSentence(f.summary)}</p> : null}
      <p className={styles.tie}>
        <span className={styles.label}>Agenda</span>
        {!tie ? (
          <span className={styles.muted}>not tied yet</span>
        ) : tie.entries.length ? (
          tie.entries.map((e, i) => {
            const entry = entries.get(e.key);
            return (
              <span key={e.key}>
                {i ? "; " : ""}
                {entry ? <Link href={`/parent/agenda?grade=${entry.grade ?? "own"}#${e.key}`}>{entry.name}</Link> : e.key}
                <span className={styles.muted}>: {e.line}</span>
              </span>
            );
          })
        ) : (
          <span>
            fits no entry <span className={styles.muted}>({tie.none})</span>
          </span>
        )}
        {tie?.note ? <span className={styles.note}> A checker questioned this: {tie.note}</span> : null}
      </p>
      <p className={styles.what}>{lessonLine(f)}</p>
      {f.answered ? (
        <ol className={styles.layers}>
          {f.layers
            .filter((l) => l.outcome !== "not_reached")
            .map((l) => (
              <li key={l.layer}>
                <span className={styles.muted}>Layer {l.layer}.</span> {l.question}{" "}
                <span className={styles.outcome}>
                  {outcomeText(l)}
                  {l.seconds ? `, ${l.seconds} s` : ""}
                </span>
                {l.guesses.length ? (
                  <ul className={styles.guesses}>
                    {l.guesses.map((g, i) => (
                      <li key={i}>
                        <q>{g.words}</q>{" "}
                        <span className={styles.muted}>
                          {VERDICT_TEXT[g.verdict]}
                          {g.hintsBefore ? `, after ${g.hintsBefore} hint${g.hintsBefore === 1 ? "" : "s"}` : ""}
                          {g.seconds !== null ? `, ${g.seconds} s` : ""}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
        </ol>
      ) : null}
      {f.cannotTell.length ? <p className={styles.cannot}>{f.cannotTell.join(" ")}</p> : null}
    </article>
  );
}
