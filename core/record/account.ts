// A short account of each child in plain words (docs/record-slice.md, item 3; stop 1's design 3). Pure: what the
// account session is given (the facts, with every family name taken out, and the child as "the child"), the counts code
// writes itself, code's checks on what the session wrote, a fresh checker's findings, and what is kept. Every line
// points to the lessons it rests on. It is a description, never a grade, a score, a label or a comparison (the brief,
// Decided already; rule 8: effort words, never brilliance words).
//
// Private to the family: the facts hold a child's words. Tests use invented ones.

import { DOMAINS, domainLabel } from "../agenda/agenda.ts";
import { CANNOT_TELL, outcomeText, VERDICT_TEXT, type LessonFact } from "./facts.ts";
import { nameIn, takeOutNames } from "./names.ts";
import type { KeptTie } from "./ties.ts";

export const SECTIONS = [
  { id: "deep", heading: "Where he goes deep" },
  { id: "stops", heading: "Where he stops" },
  { id: "at_once", heading: "What he gets at once" },
  { id: "reaches", heading: "What he reaches for" },
  { id: "words", heading: "In his own words" },
] as const;
export type SectionId = (typeof SECTIONS)[number]["id"];
const SECTION_IDS: readonly string[] = SECTIONS.map((s) => s.id);

// A heading may be empty when the lessons show nothing for it: the account never says more than they show.
export const ACCOUNT_LIMITS = { perSection: 3, lines: 12, words: 35 } as const;

export type AccountLine = { section: SectionId; text: string; lessons: string[] };

// What an account may not say, held by code before any checker reads it. Each is a word or shape that grades, scores,
// labels, compares, guesses why, praises cleverness or gives advice.
// Words that name a lesson's content (a bright star, a sharp note, a slow movement) are left to the checker. A quoted
// answer of his is not held to the list: his own words may say "because".
export const BANNED: readonly { re: RegExp; why: string }[] = [
  { re: /\b(scores?|scored|scoring|marks?|ratings?|rank(?:ed|s)?|percent(?:age)?|graded|grade level)\b|%/i, why: "a grade or a score" },
  { re: /\b\d+\s*(?:out of|\/)\s*\d+\b/i, why: "a score" },
  { re: /\b(smart|clever|brilliant|gifted|genius|talented|naturally|natural at|a natural|intelligent|quick learner|quick study)\b/i, why: "a brilliance word (rule 8)" },
  { re: /\b(advanced|weak at|weakness|struggl\w*|lazy|careless|falls? behind|ahead of|for his age|above grade|below grade)\b/i, why: "a label for a child" },
  { re: /\b(brother|sibling|other child|older one|younger one|child 1|child 2|than (?:his|the other))\b/i, why: "a comparison with the other child" },
  { re: /\b(because|probably|likely|perhaps|maybe|seems?|appears? to|must be|tends? to)\b/i, why: "a guess at why" },
  { re: /\b(should|needs? to|ought|recommend\w*|next time)\b/i, why: "advice" },
  { re: /\b(enjoy\w*|loves|loved|bored|boring|frustrat\w*|excited|upset|confident|anxious)\b/i, why: "a guess at what he felt" },
  { re: /\b(learner|kind of kid|type of kid)\b/i, why: "a label for a child" },
];

// A line's own words, his quoted answers taken out.
const unquoted = (s: string) => s.replace(/“[^”]*”|"[^"]*"/g, '""');

const countWords = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

export function parseAccount(text: string): AccountLine[] | { problem: string } {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch (e) {
    return { problem: `account.json is not JSON: ${(e as Error).message.slice(0, 120)}` };
  }
  const list = Array.isArray(raw) ? raw : (raw as { lines?: unknown })?.lines;
  if (!Array.isArray(list)) return { problem: "account.json must be { lines: [{ section, text, lessons }] }" };
  return list.map((l) => {
    const o = (l ?? {}) as Record<string, unknown>;
    return { section: String(o.section ?? "") as SectionId, text: String(o.text ?? "").trim(), lessons: Array.isArray(o.lessons) ? o.lessons.map(String) : [] };
  });
}

// Code's checks, by line number from 1: a heading of the five; at most three lines a heading and twelve in all; each
// one sentence of 35 words or fewer; each pointing to at least one lesson, and only to lessons he has had; no banned
// word; no family name.
export function accountProblems(lines: readonly AccountLine[], his: ReadonlySet<string>, names: readonly string[]): string[] {
  const out: string[] = [];
  if (lines.length > ACCOUNT_LIMITS.lines) out.push(`${lines.length} lines; at most ${ACCOUNT_LIMITS.lines}`);
  for (const s of SECTION_IDS) {
    const n = lines.filter((l) => l.section === s).length;
    if (n > ACCOUNT_LIMITS.perSection) out.push(`${n} lines under "${s}"; at most ${ACCOUNT_LIMITS.perSection}`);
  }
  lines.forEach((l, i) => {
    const at = `line ${i + 1}`;
    if (!SECTION_IDS.includes(l.section)) out.push(`${at}: "${l.section}" is not a heading (${SECTION_IDS.join(", ")})`);
    if (!l.text) out.push(`${at}: no words`);
    if (countWords(l.text) > ACCOUNT_LIMITS.words) out.push(`${at}: ${countWords(l.text)} words; at most ${ACCOUNT_LIMITS.words}`);
    if (!l.lessons.length) out.push(`${at}: points to no lesson`);
    for (const k of l.lessons) if (!his.has(k)) out.push(`${at}: "${k}" is not a lesson he has had`);
    for (const b of BANNED) {
      const m = b.re.exec(unquoted(l.text));
      if (m) out.push(`${at}: "${m[0]}" is ${b.why}`);
    }
    const name = nameIn(l.text, names);
    if (name) out.push(`${at}: names someone ("${name}"); say "he" or "the child"`);
  });
  return out;
}

export type LineFinding = { line: number; what: string };

export function parseAccountCheck(text: string): LineFinding[] | { problem: string } {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch (e) {
    return { problem: `check.json is not JSON: ${(e as Error).message.slice(0, 120)}` };
  }
  const list = Array.isArray(raw) ? raw : (raw as { findings?: unknown })?.findings;
  if (!Array.isArray(list)) return { problem: "check.json must be a list of findings, or { findings: [...] }" };
  return list
    .map((f) => {
      const o = (f ?? {}) as Record<string, unknown>;
      return { line: Number(o.line), what: String(o.what ?? "").trim() };
    })
    .filter((f) => Number.isInteger(f.line) && f.line > 0 && f.what);
}

// What is kept: every line the last checker did not name. A named line is dropped, and counted.
export function keepAccount(lines: readonly AccountLine[], findings: readonly LineFinding[]): { lines: AccountLine[]; dropped: number } {
  const named = new Set(findings.map((f) => f.line));
  const kept = lines.filter((_, i) => !named.has(i + 1));
  return { lines: kept, dropped: lines.length - kept.length };
}

// --- What he has had, by the agenda (code's part of the account) ---

export type Coverage = {
  domains: { domain: string; label: string; grades: { grade: number | null; touched: number; of: number; lessons: number }[] }[];
  noFit: number; // lessons he had that fit no entry
  untied: number; // lessons he had that are not tied yet
};

export function coverage(facts: readonly LessonFact[], ties: ReadonlyMap<string, Pick<KeptTie, "entries" | "none">>, entries: readonly { key: string; grade: number | null; domain: string }[]): Coverage {
  const lessons = [...new Set(facts.map((f) => f.lesson))];
  const touched = new Map<string, Set<string>>(); // entry key → his lessons tied to it
  let noFit = 0;
  let untied = 0;
  for (const l of lessons) {
    const t = ties.get(l);
    if (!t) untied += 1;
    else if (!t.entries.length) noFit += 1;
    else for (const e of t.entries) touched.set(e.key, (touched.get(e.key) ?? new Set()).add(l));
  }
  const domains = DOMAINS.map((d) => {
    const mine = entries.filter((e) => e.domain === d.id);
    const grades = [...new Set(mine.map((e) => e.grade))].sort((a, b) => (a ?? 99) - (b ?? 99));
    return {
      domain: d.id,
      label: d.label,
      grades: grades.map((g) => {
        const at = mine.filter((e) => e.grade === g);
        const hit = at.filter((e) => touched.has(e.key));
        return { grade: g, touched: hit.length, of: at.length, lessons: new Set(hit.flatMap((e) => [...touched.get(e.key)!])).size };
      }),
    };
  });
  return { domains, noFit, untied };
}

export function coverageText(c: Coverage): string {
  const lines = c.domains
    .map((d) => {
      const hit = d.grades.filter((g) => g.touched);
      return hit.length ? `${d.label}: ${hit.map((g) => `grade ${g.grade ?? "any"}, ${g.touched} of ${g.of} entries (${g.lessons} lesson${g.lessons === 1 ? "" : "s"})`).join("; ")}.` : null;
    })
    .filter(Boolean);
  if (c.noFit) lines.push(`${c.noFit} lesson${c.noFit === 1 ? "" : "s"} fit no entry.`);
  if (c.untied) lines.push(`${c.untied} lesson${c.untied === 1 ? "" : "s"} not tied yet.`);
  return lines.join("\n") || "Nothing he has had is tied to the agenda yet.";
}

// --- What the account session is given ---

// His lessons, newest first, with the ties named and every family name taken out of his words and the cards' words.
// No nickname, age, birth month, interests or reading level: he is "the child".
export function accountFacts(
  facts: readonly LessonFact[],
  ties: ReadonlyMap<string, Pick<KeptTie, "entries" | "none">>,
  entryNames: ReadonlyMap<string, { name: string; grade: number | null; domain: string }>,
  names: readonly string[],
) {
  const out = (s: string) => takeOutNames(s, names);
  return {
    lessons: facts.map((f) => {
      const t = ties.get(f.lesson);
      return {
        lesson: f.lesson,
        date: f.day,
        tile: f.slot,
        subject: f.subject,
        title: out(f.title),
        agenda: !t
          ? "not tied yet"
          : t.entries.length
            ? t.entries.map((e) => {
                const n = entryNames.get(e.key);
                return { key: e.key, name: n?.name ?? e.key, grade: n?.grade ?? null, domain: n ? domainLabel(n.domain) : null, what_it_teaches_of_it: e.line };
              })
            : `none fits: ${t.none}`,
        answered: f.answered,
        wall_opened_that_day: f.wallOpened,
        layers_on_his_wall: f.layersOnWall,
        deepest_layer_answered: f.deepest,
        seconds: f.seconds,
        layers: f.layers.map((l) => ({
          layer: l.layer,
          question: out(l.question),
          hints_on_card: l.hintsOnCard,
          how_it_ended: outcomeText(l),
          hints_seen: l.hintsSeen,
          seconds: l.seconds,
          his_answers: l.guesses.map((g) => ({ words: out(g.words), verdict: VERDICT_TEXT[g.verdict], hints_seen_before: g.hintsBefore, seconds: g.seconds })),
        })),
        cannot_tell: f.cannotTell,
      };
    }),
    cannot_tell_ever: CANNOT_TELL,
  };
}
