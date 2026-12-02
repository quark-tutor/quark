// Each lesson the boys have had, tied to the agenda where it fits (docs/record-slice.md, item 1; stop 1's design 1).
// Pure: what a tie session is given and must write, code's checks on what it wrote, a fresh checker's findings, and
// what is kept. The sessions are started by scripts/record.mts. A lesson that fits no entry is kept as that, with a
// line saying what it is about instead; it is never forced onto an entry.
//
// Private to the family: a tie names agenda entries by key, and its lines are in the family's Quark and the work
// folder only. Tests use invented lessons and entries.

export const TIE_BATCH = 20; // lessons a session
export const TIE_MAX = 3; // entries a lesson may name, best first
export const TIE_LINE_WORDS = 30;

// What a tie session is told of a lesson: no card, no answer and no child.
export type TieLesson = {
  lesson: string;
  title: string;
  subject: string;
  tile: string;
  summary_2_3: string | null;
  summary_4_5: string | null;
  layers: { layer: number; title: string; statement: string }[];
};

// And of each agenda entry: its key, grade, domain, name, lines and the names it holds.
export type TieEntry = { key: string; grade: number | null; domain: string; name: string; lines: string; names: string[] };

export type Tie = { lesson: string; entries: { key: string; line: string }[]; none: string | null };
// A kept tie: note says what a fresh checker still questioned, and the page marks it.
export type KeptTie = Tie & { note: string | null };

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

export function parseTies(text: string): Tie[] | { problem: string } {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch (e) {
    return { problem: `ties.json is not JSON: ${(e as Error).message.slice(0, 120)}` };
  }
  const list = Array.isArray(raw) ? raw : (raw as { ties?: unknown })?.ties;
  if (!Array.isArray(list)) return { problem: "ties.json must be a list of ties, or { ties: [...] }" };
  return list.map((t) => {
    const o = (t ?? {}) as Record<string, unknown>;
    const entries = Array.isArray(o.entries) ? o.entries.map((e) => ({ key: String((e as Record<string, unknown>)?.key ?? ""), line: String((e as Record<string, unknown>)?.line ?? "").trim() })) : [];
    const none = typeof o.none === "string" && o.none.trim() ? o.none.trim() : null;
    return { lesson: String(o.lesson ?? ""), entries, none };
  });
}

// Code's checks: every lesson asked for once and no other; at most three known entries, each once, each with a line;
// a line for "none fits", and none beside an entry; every line short.
export function tieProblems(ties: readonly Tie[], lessons: readonly string[], entryKeys: ReadonlySet<string>): string[] {
  const out: string[] = [];
  const asked = new Set(lessons);
  const seen = new Set<string>();
  for (const t of ties) {
    if (!asked.has(t.lesson)) out.push(`${t.lesson || "(no lesson)"}: not a lesson in this batch`);
    else if (seen.has(t.lesson)) out.push(`${t.lesson}: tied twice`);
    seen.add(t.lesson);
    if (t.entries.length > TIE_MAX) out.push(`${t.lesson}: ${t.entries.length} entries named; at most ${TIE_MAX}`);
    const keys = new Set<string>();
    for (const e of t.entries) {
      if (!entryKeys.has(e.key)) out.push(`${t.lesson}: "${e.key}" is not an agenda entry`);
      if (keys.has(e.key)) out.push(`${t.lesson}: ${e.key} named twice`);
      keys.add(e.key);
      if (!e.line) out.push(`${t.lesson}: ${e.key} has no line saying what of the entry the lesson teaches`);
      else if (words(e.line) > TIE_LINE_WORDS) out.push(`${t.lesson}: ${e.key}'s line is ${words(e.line)} words; at most ${TIE_LINE_WORDS}`);
    }
    if (!t.entries.length && !t.none) out.push(`${t.lesson}: no entry and no line saying none fits`);
    if (t.entries.length && t.none) out.push(`${t.lesson}: names entries and also says none fits; say one`);
    if (t.none && words(t.none) > TIE_LINE_WORDS) out.push(`${t.lesson}: the none-fits line is ${words(t.none)} words; at most ${TIE_LINE_WORDS}`);
  }
  for (const l of lessons) if (!seen.has(l)) out.push(`${l}: not tied`);
  return out;
}

// A fresh checker's finding: a lesson, and what is wrong with its tie (an entry named that the lesson does not teach,
// a line that says more than the lesson, or an entry it plainly teaches left out, by key).
export type TieFinding = { lesson: string; entry: string | null; what: string };

export function parseTieCheck(text: string): TieFinding[] | { problem: string } {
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
      return { lesson: String(o.lesson ?? ""), entry: o.entry ? String(o.entry) : null, what: String(o.what ?? "").trim() };
    })
    .filter((f) => f.lesson && f.what);
}

// What is kept: each tie, with what the last checker still named of it as its note.
export function keepTies(ties: readonly Tie[], findings: readonly TieFinding[]): KeptTie[] {
  return ties.map((t) => {
    const named = findings.filter((f) => f.lesson === t.lesson);
    return { ...t, note: named.length ? named.map((f) => (f.entry ? `${f.entry}: ${f.what}` : f.what)).join(" ") : null };
  });
}

// Lessons in batches of TIE_BATCH, in the order given.
export function batches<T>(items: readonly T[], n = TIE_BATCH): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += n) out.push(items.slice(i, i + n));
  return out;
}

// The lesson planted on test to prove "none fits" is kept as that (stop 1's design 8): one no curriculum of these five
// domains teaches. It is given to the first batch on test only, and never kept.
export const PLANTED_LESSON: TieLesson = {
  lesson: "plant/chess-moves",
  title: "How the chess pieces move",
  subject: "games",
  tile: "wonder",
  summary_2_3: "Each chess piece moves its own way: the rook in straight lines, the bishop on diagonals, the knight in an L.",
  summary_4_5: "The six kinds of chess piece and how each one moves, and why the knight is the only piece that can jump.",
  layers: [
    { layer: 1, title: "The rook", statement: "A rook moves any number of squares in a straight line along a row or a column." },
    { layer: 2, title: "The bishop", statement: "A bishop moves any number of squares along a diagonal, so it stays on one colour all game." },
    { layer: 3, title: "The knight", statement: "A knight moves two squares one way and one square to the side, an L, and it jumps over pieces." },
    { layer: 4, title: "Castling", statement: "Castling moves the king two squares towards a rook and the rook to the king's other side, in one move." },
  ],
};
