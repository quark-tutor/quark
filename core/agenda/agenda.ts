// An agenda the lesson writer can draw on (docs/agenda-slice.md). A family's own distillation of a curriculum into
// units: about 180 entries for grades 2 to 6 in five domains, drafted by Claude sessions on the parent's subscription
// (scripts/agenda.mts), checked by fresh ones, written in by scripts/agenda-import.mts, and made the family's own on
// /parent/agenda. Nothing reads it yet: the writer keeps its autonomy, and the agenda will be an input to draw on, never
// an order (Brandon, 1 Dec 2026). Pure: what an entry is, the checks a drafted group must pass, and the rules a
// guardian's change must keep.
//
// Private to the family (Brandon, 1 Dec 2026: "3 private"). No entry's words, and nothing of the source, are in the
// repository: an entry's key carries no words, and every printout and error here names keys and counts only. Tests use
// invented entries.

// --- The domains and the ways of thinking ---

export const DOMAINS = [
  { id: "history-geography", code: "hg", label: "History and geography" },
  { id: "science", code: "sc", label: "Science" },
  { id: "visual-arts", code: "va", label: "Visual arts" },
  { id: "music", code: "mu", label: "Music" },
  { id: "literature", code: "li", label: "Literature" },
] as const;
export type Domain = (typeof DOMAINS)[number]["id"];
export type DomainCode = (typeof DOMAINS)[number]["code"];
export const domainOf = (code: string) => DOMAINS.find((d) => d.code === code);
export const domainLabel = (id: string) => DOMAINS.find((d) => d.id === id)?.label ?? id;
export const codeOf = (id: Domain): DomainCode => DOMAINS.find((d) => d.id === id)!.code;

export const GRADES = [2, 3, 4, 5, 6] as const;

// What an entry is good for practising (stop 1, design 3, taken at go): an entry names one to three.
export const WAYS = [
  { id: "look-closely", label: "Looking closely" },
  { id: "cause-effect", label: "Asking why: cause and effect" },
  { id: "compare", label: "Comparing" },
  { id: "evidence", label: "How do we know?" },
  { id: "point-of-view", label: "Another's point of view" },
  { id: "time-place", label: "Placing it in time and on the map" },
  { id: "pattern", label: "Finding patterns" },
  { id: "retell", label: "Telling it back in your own words" },
  { id: "meaning", label: "Reading for meaning" },
] as const;
export type Way = (typeof WAYS)[number]["id"];
export const wayLabel = (id: string) => WAYS.find((w) => w.id === id)?.label ?? id;
const WAY_IDS: readonly string[] = WAYS.map((w) => w.id);

// The limits an entry is held to, by the drafter's code checks and by the page.
export const LIMITS = { nameChars: 80, lineWords: 70, names: 8, nameItemChars: 80, practisesMin: 1, practisesMax: 3 } as const;

// --- A group: one grade of one domain, the unit of a drafting session ---

export type Group = { grade: number; domain: Domain };
export const groupId = (g: Group) => `${g.grade}-${codeOf(g.domain)}`;
export function parseGroupId(id: string): Group | null {
  const m = /^([2-6])-([a-z]{2})$/.exec(id);
  const d = m ? domainOf(m[2]) : undefined;
  return m && d ? { grade: Number(m[1]), domain: d.id } : null;
}
export const ALL_GROUPS: readonly Group[] = GRADES.flatMap((grade) => DOMAINS.map((d) => ({ grade, domain: d.id })));

// The order groups are drafted in, as waves run side by side (stop 1, design 2): by grade; within a grade, history and
// geography and science first, then the arts, music and literature, which may build on those two.
const FIRST: readonly Domain[] = ["history-geography", "science"];
export function waves(groups: readonly Group[]): Group[][] {
  const out: Group[][] = [];
  for (const grade of GRADES) {
    const mine = groups.filter((g) => g.grade === grade);
    const a = mine.filter((g) => FIRST.includes(g.domain));
    const b = mine.filter((g) => !FIRST.includes(g.domain));
    if (a.length) out.push(a);
    if (b.length) out.push(b);
  }
  return out;
}

// The entries a group's drafter may name in builds_on: every entry of an earlier grade, and, for the arts, music and
// literature, the same grade's history and geography and science.
export function mayBuildOn<T extends { grade: number | null; domain: string }>(g: Group, entries: readonly T[]): T[] {
  return entries.filter((e) => e.grade !== null && (e.grade < g.grade || (e.grade === g.grade && !FIRST.includes(g.domain) && FIRST.includes(e.domain as Domain))));
}

// --- What a drafter writes, and what is kept ---

// A unit of the source, as the pages step lists it: "World II", "III", "II.C", "V.A". Its title stays in the work folder.
export type Unit = { unit: string; title: string; pages: number[] };

// entries.json, as a drafting session writes it. builds_on names an earlier entry by its key, or an entry of the same
// file by "#n" (1-based).
export type DraftEntry = { name: string; lines: string; names: string[]; builds_on: string[]; practises: string[]; units: string[]; pages: number[] };
export type Skipped = { unit: string; reason: string };
export type Draft = { entries: DraftEntry[]; skipped: Skipped[] };

// An entry as kept, in the work folder and in agenda_entries.
export type SourceRef = { section: string; units: string[]; pages: number[] };
export type Entry = {
  key: string;
  origin: "source" | "family";
  grade: number | null;
  domain: Domain;
  position: number;
  name: string;
  lines: string;
  names: string[];
  builds_on: string[];
  practises: string[];
  source_ref: SourceRef | null;
};

export const entryKey = (g: Group, n: number) => `${groupId(g)}-${String(n).padStart(2, "0")}`;
export const KEY = /^(?:[2-6]-(?:hg|sc|va|mu|li)-\d{2}|f-\d{3})$/;
export const keyGrade = (key: string) => (/^[2-6]-/.test(key) ? Number(key[0]) : null);

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const isStrings = (x: unknown): x is string[] => Array.isArray(x) && x.every((s) => typeof s === "string");

// The draft a session wrote, read loosely, or why it cannot be read.
export function parseDraft(text: string): Draft | { problem: string } {
  let j: unknown;
  try {
    j = JSON.parse(text);
  } catch (e) {
    return { problem: `entries.json is not JSON: ${(e as Error).message}` };
  }
  const o = j as { entries?: unknown; skipped?: unknown };
  if (!Array.isArray(o.entries)) return { problem: "entries.json has no entries list" };
  const entries = o.entries.map((e) => {
    const x = (e ?? {}) as Record<string, unknown>;
    return {
      name: typeof x.name === "string" ? x.name.trim() : "",
      lines: typeof x.lines === "string" ? x.lines.trim() : "",
      names: isStrings(x.names) ? x.names.map((s) => s.trim()).filter(Boolean) : [],
      builds_on: isStrings(x.builds_on) ? x.builds_on.map((s) => s.trim()) : [],
      practises: isStrings(x.practises) ? x.practises.map((s) => s.trim()) : [],
      units: isStrings(x.units) ? x.units.map((s) => s.trim()) : [],
      pages: Array.isArray(x.pages) ? x.pages.map(Number) : [],
    };
  });
  const skipped = Array.isArray(o.skipped)
    ? o.skipped.map((s) => {
        const x = (s ?? {}) as Record<string, unknown>;
        return { unit: String(x.unit ?? "").trim(), reason: String(x.reason ?? "").trim() };
      })
    : [];
  return { entries, skipped };
}

// The problems code finds in a group's draft, each naming the entry by its number in the file and never quoting it.
// `earlier` is the keys the group may build on (mayBuildOn).
export function draftProblems(draft: Draft, units: readonly Unit[], earlier: ReadonlySet<string>): string[] {
  const p: string[] = [];
  const known = new Set(units.map((u) => u.unit));
  const pages = new Set(units.flatMap((u) => u.pages));
  if (!draft.entries.length) p.push("There are no entries.");
  draft.entries.forEach((e, i) => {
    const n = `Entry ${i + 1}`;
    if (!e.name) p.push(`${n}: no name.`);
    else if (e.name.length > LIMITS.nameChars) p.push(`${n}: the name is ${e.name.length} characters; at most ${LIMITS.nameChars}.`);
    if (!e.lines) p.push(`${n}: no lines.`);
    else if (words(e.lines) > LIMITS.lineWords) p.push(`${n}: the lines are ${words(e.lines)} words; one or two sentences, at most ${LIMITS.lineWords} words.`);
    if (e.names.length > LIMITS.names) p.push(`${n}: names ${e.names.length} things; at most ${LIMITS.names}.`);
    if (e.names.some((s) => s.length > LIMITS.nameItemChars)) p.push(`${n}: an item in names is over ${LIMITS.nameItemChars} characters; name the thing, don't describe it.`);
    const bad = e.practises.filter((w) => !WAY_IDS.includes(w));
    if (bad.length) p.push(`${n}: practises has ${bad.map((b) => `"${b}"`).join(", ")}, not on the list.`);
    if (e.practises.length < LIMITS.practisesMin || e.practises.length > LIMITS.practisesMax) p.push(`${n}: practises names ${e.practises.length}; name one to three.`);
    if (new Set(e.practises).size !== e.practises.length) p.push(`${n}: practises names one twice.`);
    for (const b of e.builds_on) {
      const self = /^#(\d+)$/.exec(b);
      if (self) {
        const k = Number(self[1]);
        if (k < 1 || k > draft.entries.length) p.push(`${n}: builds_on "${b}" is not an entry of this file.`);
        else if (k === i + 1) p.push(`${n}: builds_on names itself.`);
      } else if (!earlier.has(b)) p.push(`${n}: builds_on "${b}" is not a key you were given.`);
    }
    if (!e.units.length) p.push(`${n}: no units.`);
    for (const u of e.units) if (!known.has(u)) p.push(`${n}: unit "${u}" is not one of this group's units.`);
    if (!e.pages.length) p.push(`${n}: no pages.`);
    for (const pg of e.pages) if (!pages.has(pg)) p.push(`${n}: page ${pg} is not one of this group's pages.`);
  });
  const covered = new Set(draft.entries.flatMap((e) => e.units));
  const skipped = new Map<string, string>();
  for (const s of draft.skipped) {
    if (!known.has(s.unit)) p.push(`Skipped "${s.unit}" is not one of this group's units.`);
    else if (!s.reason) p.push(`Skipped "${s.unit}" gives no reason.`);
    else if (covered.has(s.unit)) p.push(`"${s.unit}" is both an entry's unit and skipped.`);
    skipped.set(s.unit, s.reason);
  }
  for (const u of units) if (!covered.has(u.unit) && !skipped.has(u.unit)) p.push(`Unit "${u.unit}" has no entry and is not skipped.`);
  return p;
}

// The group's entries as kept: keys in file order, "#n" resolved to the key it names.
export function keep(g: Group, draft: Draft, section: string): Entry[] {
  const keys = draft.entries.map((_, i) => entryKey(g, i + 1));
  return draft.entries.map((e, i) => ({
    key: keys[i],
    origin: "source",
    grade: g.grade,
    domain: g.domain,
    position: i + 1,
    name: e.name,
    lines: e.lines,
    names: e.names,
    builds_on: e.builds_on.map((b) => (/^#\d+$/.test(b) ? keys[Number(b.slice(1)) - 1] : b)),
    practises: e.practises,
    source_ref: { section, units: e.units, pages: [...new Set(e.pages)].sort((a, b) => a - b) },
  }));
}

// --- The checker's findings ---

export type Finding = { kind: "unsupported" | "missing"; entry?: number; unit?: string; what: string };

// check.json, as a checking session writes it: { "unsupported": [{ "entry": 3, "what": "…" }], "missing": [{ "unit":
// "World II", "what": "…" }] }. An empty file of both lists means nothing was found.
export function parseCheck(text: string): Finding[] | { problem: string } {
  let j: unknown;
  try {
    j = JSON.parse(text);
  } catch (e) {
    return { problem: `check.json is not JSON: ${(e as Error).message}` };
  }
  const o = j as { unsupported?: unknown; missing?: unknown };
  if (!Array.isArray(o.unsupported) || !Array.isArray(o.missing)) return { problem: "check.json needs both an unsupported and a missing list" };
  const out: Finding[] = [];
  for (const u of o.unsupported) {
    const x = (u ?? {}) as Record<string, unknown>;
    out.push({ kind: "unsupported", entry: Number(x.entry), what: String(x.what ?? "").trim() });
  }
  for (const m of o.missing) {
    const x = (m ?? {}) as Record<string, unknown>;
    out.push({ kind: "missing", unit: String(x.unit ?? "").trim(), what: String(x.what ?? "").trim() });
  }
  return out;
}

// --- The whole agenda, checked before it is written into a Quark ---

// Problems across every group to be written: a key twice, a builds_on naming no entry, or one of a later grade.
export function agendaProblems(entries: readonly Entry[]): string[] {
  const p: string[] = [];
  const byKey = new Map<string, Entry>();
  for (const e of entries) {
    if (!KEY.test(e.key)) p.push(`"${e.key}" is not a key.`);
    if (byKey.has(e.key)) p.push(`${e.key} is there twice.`);
    byKey.set(e.key, e);
  }
  for (const e of entries) {
    for (const b of e.builds_on) {
      const t = byKey.get(b);
      if (!t) p.push(`${e.key} builds on ${b}, which is not in the agenda.`);
      else if (e.grade !== null && t.grade !== null && t.grade > e.grade) p.push(`${e.key} builds on ${b}, of a later grade.`);
    }
  }
  return p;
}

// Entries by grade and domain, for the import's printout and the report: counts only.
export function counts(entries: readonly Pick<Entry, "grade" | "domain">[]): { grade: number | null; domain: Domain; n: number }[] {
  const m = new Map<string, { grade: number | null; domain: Domain; n: number }>();
  for (const e of entries) {
    const k = `${e.grade ?? "any"}|${e.domain}`;
    const c = m.get(k) ?? { grade: e.grade, domain: e.domain, n: 0 };
    c.n += 1;
    m.set(k, c);
  }
  return [...m.values()].sort((a, b) => (a.grade ?? 99) - (b.grade ?? 99) || DOMAINS.findIndex((d) => d.id === a.domain) - DOMAINS.findIndex((d) => d.id === b.domain));
}

export function countTable(entries: readonly Pick<Entry, "grade" | "domain">[]): string {
  const c = counts(entries);
  const head = `grade  ${DOMAINS.map((d) => d.code).join("  ")}  all`;
  const rows = [...new Set(c.map((x) => x.grade))].map((g) => {
    const cells = DOMAINS.map((d) => String(c.find((x) => x.grade === g && x.domain === d.id)?.n ?? 0).padStart(2));
    const all = c.filter((x) => x.grade === g).reduce((a, x) => a + x.n, 0);
    return `${String(g ?? "any").padStart(5)}  ${cells.join("  ")}  ${String(all).padStart(3)}`;
  });
  return [head, ...rows, `  all  ${String(entries.length).padStart(DOMAINS.length * 4 + 1)}`].join("\n");
}

// --- A guardian's changes on /parent/agenda (rule 2: every guardian has an equal say) ---

export type Held = { set_aside_by: string | null; set_aside_at: string | null };

// An entry set aside is brought back only by the guardian who set it aside, as only the guardian who placed a blackball
// can lift it (stop 1, question 2: yes). One set aside by a guardian since removed can be brought back by anyone.
export function bringBackProblem(e: Held, guardianId: string, guardianIds: readonly string[]): string | null {
  if (!e.set_aside_at) return "This entry isn't set aside.";
  if (e.set_aside_by && e.set_aside_by !== guardianId && guardianIds.includes(e.set_aside_by)) return "Only the guardian who set this entry aside can bring it back.";
  return null;
}

// A guardian's own entry, or a change to an entry's words, as the page sends it: the cleaned fields, or the problems in
// the page's words.
export type EntryForm = { name: string; lines: string; names: string[]; grade: number | null; domain: Domain; practises: string[] };
export function entryFromForm(get: (name: string) => string | null, getAll: (name: string) => string[], full: boolean): { problems: string[] } | EntryForm {
  const problems: string[] = [];
  const name = (get("name") ?? "").trim();
  const lines = (get("lines") ?? "").trim().replace(/\s+/g, " ");
  const names = (get("names") ?? "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  if (!name) problems.push("Give it a name.");
  else if (name.length > LIMITS.nameChars) problems.push(`Keep the name to ${LIMITS.nameChars} characters.`);
  if (!lines) problems.push("Say in a line or two what it is for and why it matters.");
  else if (words(lines) > LIMITS.lineWords) problems.push(`Keep the lines to ${LIMITS.lineWords} words.`);
  if (names.length > LIMITS.names) problems.push(`Name at most ${LIMITS.names} works, people or places, one a line.`);
  if (names.some((s) => s.length > LIMITS.nameItemChars)) problems.push(`Keep each named thing to ${LIMITS.nameItemChars} characters.`);
  let grade: number | null = null;
  let domain: Domain = "history-geography";
  let practises: string[] = [];
  if (full) {
    const g = get("grade") ?? "";
    grade = g === "" || g === "any" ? null : Number(g);
    if (grade !== null && !(GRADES as readonly number[]).includes(grade)) problems.push("Choose a grade from 2 to 6, or any.");
    const d = get("domain") ?? "";
    if (!DOMAINS.some((x) => x.id === d)) problems.push("Choose a domain.");
    else domain = d as Domain;
    practises = getAll("practises").filter((w) => WAY_IDS.includes(w));
    if (practises.length > LIMITS.practisesMax) problems.push(`Choose at most ${LIMITS.practisesMax} ways of thinking.`);
  }
  return problems.length ? { problems } : { name, lines, names, grade, domain, practises };
}

// The next key for a family's own entry.
export function nextFamilyKey(keys: readonly string[]): string {
  const n = keys.map((k) => /^f-(\d{3})$/.exec(k)).filter(Boolean).map((m) => Number(m![1]));
  return `f-${String((n.length ? Math.max(...n) : 0) + 1).padStart(3, "0")}`;
}

// /parent's one line about the agenda.
export function agendaLine(rows: readonly { origin: string; set_aside_at: string | null; marked_at: string | null }[]): string {
  if (!rows.length) return "No agenda yet. It is what the lesson writer will draw on for ideas, and you make it yours.";
  const own = rows.filter((r) => r.origin === "family").length;
  const aside = rows.filter((r) => r.set_aside_at).length;
  const marked = rows.filter((r) => r.marked_at).length;
  return `${rows.length - own} entries from the source and ${own} of your own; ${aside} set aside, ${marked} marked as mattering most. Nothing reads it yet.`;
}

// Where an entry comes from, in the page's words: "Grade 4 · World II · pp. 64–65".
export function sourceText(e: Pick<Entry, "grade" | "source_ref">): string {
  if (!e.source_ref) return "";
  const pages = e.source_ref.pages;
  const pp = !pages.length ? "" : pages.length === 1 ? ` · p. ${pages[0]}` : ` · pp. ${pages[0]}–${pages[pages.length - 1]}`;
  return `Grade ${e.grade} · ${e.source_ref.section} · ${e.source_ref.units.join(", ")}${pp}`;
}
