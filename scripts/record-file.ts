// The record as one HTML file in the work folder, for Brandon to read before anything is kept (docs/record-slice.md,
// stop 2). Written by scripts/record.mts beside record.json, outside the repository: it holds the boys' words. A child
// is "child 1 (the older)" or "child 2 (the younger)", and every family name is taken out, as in what the sessions saw.

import { SECTIONS, coverageText, type AccountLine, type Coverage } from "../core/record/account.ts";
import { CANNOT_TELL, firstSentence, lessonLine, outcomeText, VERDICT_TEXT, type LessonFact } from "../core/record/facts.ts";
import { takeOutNames } from "../core/record/names.ts";
import type { KeptTie } from "../core/record/ties.ts";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const anchor = (child: number, lesson: string) => `c${child}-${lesson.replace(/[^a-z0-9]+/gi, "-")}`;

export type FileChild = {
  n: number;
  label: string;
  facts: LessonFact[];
  coverage: Coverage;
  account: { lines: AccountLine[]; dropped: number } | null;
};

export function recordHtml(o: {
  target: string;
  through: string;
  made: string;
  children: FileChild[];
  ties: ReadonlyMap<string, Pick<KeptTie, "entries" | "none" | "note">>;
  entries: ReadonlyMap<string, { name: string; grade: number | null }>;
  names: readonly string[];
  models: string;
}): string {
  const out = (s: string) => esc(takeOutNames(s, o.names));
  const tieHtml = (lesson: string) => {
    const t = o.ties.get(lesson);
    if (!t) return `<p class="tie muted">Not tied to the agenda yet.</p>`;
    const note = t.note ? ` <span class="note">A checker questioned this: ${esc(t.note)}</span>` : "";
    if (!t.entries.length) return `<p class="tie">Agenda: <b>none fits</b>. ${esc(t.none ?? "")}${note}</p>`;
    return `<p class="tie">Agenda: ${t.entries.map((e) => `<b>${esc(o.entries.get(e.key)?.name ?? e.key)}</b> <span class="muted">(${esc(e.key)})</span>: ${esc(e.line)}`).join("; ")}${note}</p>`;
  };
  const lesson = (c: FileChild, f: LessonFact) => `
    <article id="${anchor(c.n, f.lesson)}" class="lesson">
      <h4>${esc(f.day)} · ${esc(f.slot)} · ${out(f.title)} <span class="muted">${esc(f.lesson)}</span></h4>
      ${f.summary ? `<p class="muted">${out(firstSentence(f.summary)!)}</p>` : ""}
      ${tieHtml(f.lesson)}
      <p><b>${esc(lessonLine(f))}</b></p>
      ${f.answered ? `<ol class="layers">${f.layers
        .filter((l) => l.outcome !== "not_reached")
        .map(
          (l) => `<li><span class="muted">Layer ${l.layer}:</span> ${out(l.question)} <i>${esc(outcomeText(l))}</i>${l.seconds ? ` <span class="muted">${l.seconds}s</span>` : ""}
            ${l.guesses.length ? `<ul>${l.guesses.map((g) => `<li>“${out(g.words)}” <span class="muted">${esc(VERDICT_TEXT[g.verdict])}${g.hintsBefore ? `, after ${g.hintsBefore} hint${g.hintsBefore === 1 ? "" : "s"}` : ""}${g.seconds !== null ? `, ${g.seconds}s` : ""}</span></li>`).join("")}</ul>` : ""}</li>`,
        )
        .join("")}</ol>` : ""}
      ${f.cannotTell.length ? `<p class="muted">Cannot tell: ${f.cannotTell.map(esc).join(" ")}</p>` : ""}
    </article>`;
  const account = (c: FileChild) => {
    if (!c.account) return `<p class="muted">No account in this run.</p>`;
    return (
      SECTIONS.map((s) => {
        const lines = c.account!.lines.filter((l) => l.section === s.id);
        return `<h4>${esc(s.heading)}</h4>${lines.length ? `<ul>${lines.map((l) => `<li>${out(l.text)} ${l.lessons.map((k) => `<a href="#${anchor(c.n, k)}">${esc(k)}</a>`).join(" ")}</li>`).join("")}</ul>` : `<p class="muted">Nothing the lessons show yet.</p>`}`;
      }).join("") + (c.account.dropped ? `<p class="muted">${c.account.dropped} line${c.account.dropped === 1 ? " was" : "s were"} taken out: a fresh checker still named ${c.account.dropped === 1 ? "it" : "them"}.</p>` : "")
    );
  };
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>The record, ${esc(o.target)}, through ${esc(o.through)}</title>
<style>
body{font:16px/1.5 system-ui,sans-serif;max-width:52rem;margin:2rem auto;padding:0 1rem;color:#222}
h1{font-size:1.6rem}h2{margin-top:3rem;border-top:2px solid #ccc;padding-top:1rem}h4{margin:1.2rem 0 .3rem}
.muted{color:#777;font-size:.9em}.lesson{border-top:1px solid #eee;padding:.5rem 0}.tie{margin:.2rem 0}
.note{color:#a15c00}.layers li{margin:.3rem 0}pre{white-space:pre-wrap;font:inherit}
</style></head><body>
<h1>The record, through ${esc(o.through)}</h1>
<p class="muted">Read from ${esc(o.target)} on ${esc(o.made)}. Private to the family: this file is in the work folder only. Every name is taken out. ${esc(o.models)}</p>
<p class="muted">What Quark cannot tell, for every lesson: ${CANNOT_TELL.map(esc).join(" ")}</p>
${o.children
  .map(
    (c) => `<h2>${esc(c.label)}</h2>
<p>${c.facts.length} lessons had; ${c.facts.filter((f) => f.answered).length} answered.</p>
<h3>The account</h3>${account(c)}
<h3>What he has had, by the agenda</h3><pre>${esc(coverageText(c.coverage))}</pre>
<h3>His lessons, newest first</h3>${c.facts.map((f) => lesson(c, f)).join("")}`,
  )
  .join("")}
</body></html>
`;
}
