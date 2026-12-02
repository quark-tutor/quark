import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { bringBackProblem, DOMAINS, GRADES, sourceText, WAYS, wayLabel, type Entry } from "@/core/agenda/agenda";
import { requireGuardian } from "@/lib/guardian";
import { createClient } from "@/lib/supabase/server";
import { bringBack, mark, setAside, unmark } from "./actions";
import styles from "./agenda.module.css";
import { AddForm, ChangeForm } from "./entry-forms";

export const metadata: Metadata = { title: "The agenda · Quark" };

// The agenda (docs/agenda-slice.md, item 5): what the lesson writer may draw on, once it reads it, distilled from a
// curriculum guide and made the family's own. Any guardian reads it and changes it (rule 2). Nothing on it reaches a
// child, and nothing reads it yet. The source's attribution line comes from the database, as the import wrote it.
export default function AgendaPage({ searchParams }: { searchParams: Promise<{ grade?: string }> }) {
  return (
    <main className={styles.page}>
      <Link href="/parent" className={styles.back}>
        ← Quark
      </Link>
      <h1 className={styles.title}>The agenda</h1>
      <p className={styles.muted}>
        What the lesson writer can draw on for ideas: units worth teaching, each with what it is for. It is never an order to follow. Nothing reads it
        yet.
      </p>
      <Suspense fallback={<p className={styles.muted}>Loading…</p>}>
        <Agenda searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

type Row = Entry & { added_by: string | null; set_aside_by: string | null; set_aside_at: string | null; marked_by: string | null; marked_at: string | null; changed_by: string | null; changed_at: string | null };
type Source = { title: string; edition: string; attribution: string; licence: string; licence_url: string };

async function Agenda({ searchParams }: { searchParams: Promise<{ grade?: string }> }) {
  await connection();
  const guardian = await requireGuardian();
  if (!guardian) return <p>This account isn&rsquo;t set up as a guardian. Ask whoever runs Quark to add you.</p>;
  const supabase = await createClient();
  const [head, rows, guardians] = await Promise.all([
    supabase.from("agendas").select("source, imported_at").maybeSingle(),
    supabase.from("agenda_entries").select("*").order("grade").order("domain").order("position").order("key"),
    supabase.from("guardians").select("id, display_name, active"),
  ]);
  for (const r of [head, rows, guardians]) if (r.error) throw r.error;
  const entries = (rows.data ?? []) as Row[];
  const source = (head.data?.source ?? null) as Source | null;
  const who = new Map((guardians.data ?? []).map((g) => [g.id as string, g.display_name as string]));
  const activeIds = (guardians.data ?? []).filter((g) => g.active).map((g) => g.id as string);
  const nameOf = (id: string | null) => (id ? (who.get(id) ?? "A guardian") : "A guardian");
  const byKey = new Map(entries.map((e) => [e.key, e]));

  const grades = GRADES.filter((g) => entries.some((e) => e.grade === g));
  const params = await searchParams;
  const chosen: number | "own" = params.grade === "own" ? "own" : grades.includes(Number(params.grade) as (typeof GRADES)[number]) ? Number(params.grade) : (grades[0] ?? "own");
  const shown = entries.filter((e) => (chosen === "own" ? e.origin === "family" : e.grade === chosen));
  const own = entries.filter((e) => e.origin === "family");
  const aside = entries.filter((e) => e.set_aside_at).length;
  const marked = entries.filter((e) => e.marked_at).length;

  const card = (e: Row) => {
    const isAside = !!e.set_aside_at;
    const backProblem = isAside ? bringBackProblem(e, guardian.id, activeIds) : null;
    return (
      <article key={e.key} id={e.key} className={`${styles.entry} ${isAside ? styles.aside : ""} ${e.marked_at ? styles.marked : ""}`}>
        <h3 className={styles.entryName}>
          {e.name}
          {e.marked_at ? <span className={styles.badge}>Matters most · {nameOf(e.marked_by)}</span> : null}
          {e.origin === "family" ? <span className={styles.badgeOwn}>Your own</span> : null}
        </h3>
        <p className={styles.lines}>{e.lines}</p>
        {e.names.length ? (
          <p className={styles.detail}>
            <span className={styles.label}>Names</span> {e.names.join(" · ")}
          </p>
        ) : null}
        {e.builds_on.length ? (
          <p className={styles.detail}>
            <span className={styles.label}>Builds on</span>{" "}
            {e.builds_on.map((k, i) => {
              const t = byKey.get(k);
              return (
                <span key={k}>
                  {i ? " · " : ""}
                  {t ? <Link href={`/parent/agenda?grade=${t.grade ?? "own"}#${k}`}>{t.name}</Link> : k}
                  {t && t.grade !== e.grade ? <span className={styles.muted}> (grade {t.grade})</span> : null}
                </span>
              );
            })}
          </p>
        ) : null}
        {e.practises.length ? (
          <p className={styles.detail}>
            <span className={styles.label}>Good for</span> {e.practises.map(wayLabel).join(" · ")}
          </p>
        ) : null}
        <p className={styles.from}>
          {e.origin === "source" ? sourceText(e) : `Added by ${nameOf(e.added_by)}${e.grade ? `, grade ${e.grade}` : ", any grade"}`}
          {e.changed_at ? ` · changed by ${nameOf(e.changed_by)}` : ""}
          {isAside ? ` · set aside by ${nameOf(e.set_aside_by)}` : ""}
        </p>
        <div className={styles.actions}>
          {isAside ? (
            backProblem ? (
              <span className={styles.muted}>Only {nameOf(e.set_aside_by)} can bring it back.</span>
            ) : (
              <form action={bringBack}>
                <input type="hidden" name="key" value={e.key} />
                <button type="submit" className={styles.small}>
                  Bring back
                </button>
              </form>
            )
          ) : (
            <form action={setAside}>
              <input type="hidden" name="key" value={e.key} />
              <button type="submit" className={styles.small}>
                Set aside
              </button>
            </form>
          )}
          <form action={e.marked_at ? unmark : mark}>
            <input type="hidden" name="key" value={e.key} />
            <button type="submit" className={styles.small}>
              {e.marked_at ? "Unmark" : "Mark as one that matters most"}
            </button>
          </form>
          <details className={styles.change}>
            <summary className={styles.small}>Change</summary>
            <ChangeForm entryKey={e.key} name={e.name} lines={e.lines} names={e.names} />
          </details>
        </div>
      </article>
    );
  };

  return (
    <>
      {source ? (
        <p className={styles.source}>
          From <i>{source.title}</i> ({source.edition}), grades 2 to 6, distilled by Claude sessions and checked against its pages. {source.attribution}{" "}
          <a href={source.licence_url}>{source.licence}</a>.
        </p>
      ) : null}
      <p className={styles.counts}>
        {entries.length - own.length} entries from the source, {own.length} of your own. {aside} set aside, {marked} marked as mattering most.
      </p>
      <nav className={styles.tabs} aria-label="Grades">
        {grades.map((g) => (
          <Link key={g} href={`/parent/agenda?grade=${g}`} className={chosen === g ? styles.tabOn : styles.tab} aria-current={chosen === g ? "page" : undefined}>
            Grade {g}
          </Link>
        ))}
        <Link href="/parent/agenda?grade=own" className={chosen === "own" ? styles.tabOn : styles.tab} aria-current={chosen === "own" ? "page" : undefined}>
          Your own
        </Link>
      </nav>

      {!entries.length ? <p className={styles.muted}>There is no agenda here yet.</p> : null}

      {DOMAINS.map((d) => {
        const inDomain = shown.filter((e) => e.domain === d.id);
        if (!inDomain.length) return null;
        const ordered = [...inDomain.filter((e) => !e.set_aside_at), ...inDomain.filter((e) => e.set_aside_at)];
        return (
          <section key={d.id} className={styles.section}>
            <h2>
              {d.label} <span className={styles.muted}>{inDomain.length}</span>
            </h2>
            {ordered.map(card)}
          </section>
        );
      })}

      {chosen === "own" && !own.length ? <p className={styles.muted}>None yet. Add one below: Hawaiʻi, a family interest, anything you want the writer to know is worth teaching.</p> : null}

      <section className={styles.section}>
        <h2>Add one of your own</h2>
        <AddForm grades={[...GRADES]} domains={DOMAINS.map((d) => ({ id: d.id, label: d.label }))} ways={WAYS.map((w) => ({ id: w.id, label: w.label }))} grade={chosen === "own" ? null : chosen} />
      </section>
    </>
  );
}
