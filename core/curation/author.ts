// A Claude session writes one day, as a proof (docs/author-proof-slice.md; Brandon, 1 Dec 2026: "shift off of API
// first, then tune what we can't shift"). Pure: what each session is told, and what the import reads back from the
// files a session writes, checked by the same code the API's writer and build use. The sessions are started by
// scripts/author.mts (scripts/author-session.ts), which also runs the import against test's database.
//
// - **One copy of every rule.** A session's system prompt is a short frame (core/prompts/session-*.md) followed by the
//   app's own prompt files, word for word, read at run time as the API's calls read them (sessionSystem() in
//   core/curation/author-system.ts, apart so the find command loads no prompt reader).
// - **The author never checks itself.** The fact-checker is a fresh session, given only what was written and the texts
//   it was written from.
// - **Nothing about a child beyond the card call's own lines** (rule 7): a day's task gives each child exactly
//   cardHead()'s words.

import type { DaySlot } from "../../lib/lenses.ts";
import { SUBJECTS } from "../../lib/plan.ts";
import { checkCards, cleanCards, type CardBody, type RawCards } from "./cards.ts";
import { firstLayerProblem, parseIdeas, type RawIdeas } from "./ideas.ts";
import type { Check } from "./lessons.ts";
import type { IdeaLayer, OfferedItem } from "./types.ts";

// --- The sessions ---

// lessons: the lesson writer. layers: one tile's four layers (session-day.md). cards: one child's four cards for one
// tile (session-cards.md). check: a fresh fact-checker, of lessons by lesson-check.md and of layers by ideas.md's rule.
export type SessionKind = "lessons" | "layers" | "cards" | "check";

// A model and an effort. "default" leaves the effort to the model's own (medium on Opus 5.5 and Haiku 5.5, high on
// Sonnet 5.5).
export const EFFORTS = ["low", "medium", "high", "xhigh", "max", "default"] as const;
export type Effort = (typeof EFFORTS)[number];
export type Setting = { name: string; model: string; effort: Effort };

// Every model a run uses, each set by Brandon (1 Dec 2026: "the # of cards, and the agent model and effort level are
// controlled by me directly when I use the session to create the cards. this includes all models used"). The defaults
// are in author-settings.json at the repository's root; a run's --<role> model[:effort] changes one for that run.
export const ROLES = ["lessons", "lesson-check", "layers", "chain-check", "cards", "flag", "gate"] as const;
export type Role = (typeof ROLES)[number];
export type Settings = { days: number; roles: Record<Role, Setting> };

const ALIASES: Record<string, string> = { opus: "claude-opus-5-5", sonnet: "claude-sonnet-5-5", haiku: "claude-haiku-5-5", fable: "claude-fable-5-2" };

// "opus", "claude-sonnet-5-5:high", "sonnet:default": a model, and an effort if given.
export function parseSetting(name: string, text: string, fallbackEffort: Effort = "default"): Setting {
  const [m, e] = text.trim().split(":");
  const model = ALIASES[m.toLowerCase()] ?? m;
  if (!/^claude-[a-z0-9-]+$/.test(model)) throw new Error(`${name}: "${m}" is not a model (opus, sonnet, haiku, or a claude-… id)`);
  const effort = (e ?? fallbackEffort) as Effort;
  if (!EFFORTS.includes(effort)) throw new Error(`${name}: effort "${e}" must be one of ${EFFORTS.join(", ")}`);
  return { name, model, effort };
}

// The settings file, then the run's own changes. Throws, naming what is wrong, before any session starts.
export function readSettings(file: unknown, overrides: Partial<Record<Role, string>> = {}, days?: string): Settings {
  const f = file as { days?: unknown; roles?: Record<string, { model?: unknown; effort?: unknown }> } | null;
  if (!f || typeof f !== "object" || !f.roles) throw new Error("author-settings.json has no roles");
  const roles = {} as Record<Role, Setting>;
  for (const role of ROLES) {
    const r = f.roles[role];
    if (!r || typeof r.model !== "string" || typeof r.effort !== "string") throw new Error(`author-settings.json: role "${role}" needs a model and an effort`);
    const base = parseSetting(role, `${r.model}:${r.effort}`);
    roles[role] = overrides[role] ? parseSetting(role, overrides[role]!, base.effort) : base;
  }
  const n = Number(days ?? f.days ?? 1);
  if (!Number.isInteger(n) || n < 1 || n > 14) throw new Error(`days must be a whole number from 1 to 14, not "${days ?? f.days}"`);
  return { days: n, roles };
}

export const settingText = (s: Setting) => `${s.model}${s.effort === "default" ? " at its default effort" : `, effort ${s.effort}`}`;

// The days a run writes, from week W's day D, n of them, crossing into the next week after day 7 (Brandon, 1 Dec 2026:
// "i might want to do more than 7 days of lessons to bank a few extra cards"). `start` is week W's first day.
export function daysToWrite(week: number, day: number, start: string, n: number): { week: number; day: number; start: string }[] {
  const out: { week: number; day: number; start: string }[] = [];
  for (let i = 0; i < n; i++) {
    const d = day - 1 + i;
    const k = Math.floor(d / 7);
    const at = new Date(`${start}T00:00:00Z`);
    at.setUTCDate(at.getUTCDate() + 7 * k);
    out.push({ week: week + k, day: (d % 7) + 1, start: at.toISOString().slice(0, 10) });
  }
  return out;
}

// --- What a lesson session hands back ---

export type IdeaFile = {
  tile: DaySlot;
  title: string;
  subject: string;
  holiday: boolean;
  articles: string[];
  shows: string;
  searches: { source: "met" | "aic" | "commons"; query: string }[];
};

export type LessonFile = {
  tile: DaySlot;
  idea: IdeaFile;
  found: string; // the find run's folder, found-<tile>-<n>
  use: number[];
  title: string;
  subject: string;
  summary_2_3: string;
  summary_4_5: string;
  parent_note: string;
};

// A candidate as the find command recorded it (found.json in its folder).
export type FoundCandidate = { n: number; url: string; type: string; title: string; license: string; record: string; image: string | null };
export type FoundFile = { idea: IdeaFile; article: { title: string; url: string } | null; candidates: FoundCandidate[] };

const SOURCES = new Set(["met", "aic", "commons"]);
const TILES = new Set(["look", "wonder", "listen", "then", "puzzle"]);
const str = (v: unknown) => typeof v === "string" && v.trim() !== "";

// What is wrong with an idea file, in plain words; empty when the find command may run it.
export function ideaProblems(raw: unknown): string[] {
  const i = raw as Partial<IdeaFile> | null;
  if (!i || typeof i !== "object") return ["the idea file is not a JSON object"];
  const out: string[] = [];
  if (!TILES.has(i.tile as string)) out.push(`"tile" must be one of look, wonder, listen, then, puzzle`);
  if (!str(i.title)) out.push(`"title" is empty`);
  if (!SUBJECTS.includes(i.subject as never)) out.push(`"subject" must be one of ${SUBJECTS.join(", ")}`);
  if (typeof i.holiday !== "boolean") out.push(`"holiday" must be true or false`);
  if (!Array.isArray(i.articles) || i.articles.filter(str).length === 0 || i.articles.length > 2) out.push(`"articles" must name one or two English Wikipedia articles`);
  if (!str(i.shows)) out.push(`"shows" is empty`);
  if (!Array.isArray(i.searches) || i.searches.length === 0) out.push(`"searches" must hold one to three searches`);
  else
    i.searches.forEach((s, k) => {
      if (!s || !SOURCES.has(s.source) || !str(s.query)) out.push(`search ${k + 1} needs a "source" (met, aic or commons) and a "query"`);
    });
  return out;
}

// The import's code checks on a lesson file, before the fact-check: the file's shape, its find run, and the candidates
// it chose. Each is a reason the API's writer would not save it either.
export function lessonProblems(raw: unknown, tile: DaySlot, found: FoundFile | null, used: string[]): string[] {
  const l = raw as Partial<LessonFile> | null;
  if (!l || typeof l !== "object") return ["the lesson file is not a JSON object"];
  const out: string[] = [];
  if (l.tile !== tile) out.push(`"tile" must be "${tile}"`);
  for (const k of ["title", "summary_2_3", "summary_4_5"] as const) if (!str(l[k])) out.push(`"${k}" is empty`);
  if (!SUBJECTS.includes(l.subject as never)) out.push(`"subject" must be one of ${SUBJECTS.join(", ")}`);
  if (typeof l.parent_note !== "string") out.push(`"parent_note" must be a string ("" when none)`);
  if (!found) out.push(`"found" must name a folder the find command wrote (found-${tile}-<n>)`);
  else {
    if (!found.article) out.push("its find run found no Wikipedia article: the lesson cannot be written from one");
    const nums = new Set(found.candidates.map((c) => c.n));
    if (!Array.isArray(l.use) || l.use.length === 0) out.push(`"use" must name at least one candidate`);
    else for (const n of l.use) if (!nums.has(n)) out.push(`candidate ${n} is not one the find run found`);
  }
  if (str(l.title) && used.some((t) => t.trim().toLowerCase() === l.title!.trim().toLowerCase())) out.push(`the family has already had "${l.title!.trim()}"`);
  return out;
}

// The checker's verdict on a lesson, as the API's writer reads it (writeLesson in core/curation/lessons.ts): a repeat, a
// values point or a whole Hawaiʻi lesson is not written; unsupported claims and a title that does not name the idea go
// back once.
export type LessonVerdict = { kind: "clean" } | { kind: "drop"; why: string } | { kind: "fix"; problems: string[] };
export function lessonVerdict(check: Check): LessonVerdict {
  if (check.repeats.trim()) return { kind: "drop", why: `repeats "${check.repeats.trim()}"` };
  if (check.values_points.length) return { kind: "drop", why: `touches values point${check.values_points.length === 1 ? "" : "s"} ${check.values_points.join(", ")}` };
  if (check.whole_hawaii) return { kind: "drop", why: "a whole Hawaiʻi lesson" };
  const problems = [
    ...check.unsupported.map((u) => `Not supported by the article or the records: ${u.claim} (${u.why})`),
    ...(check.title_names_idea ? [] : ["The title does not name the idea the lesson teaches."]),
  ];
  return problems.length ? { kind: "fix", problems } : { kind: "clean" };
}

export function readCheck(raw: unknown): Check | null {
  const c = raw as Partial<Check> | null;
  if (!c || !Array.isArray(c.unsupported) || typeof c.repeats !== "string" || !Array.isArray(c.values_points) || typeof c.whole_hawaii !== "boolean" || typeof c.title_names_idea !== "boolean") return null;
  return { unsupported: c.unsupported.filter((u) => u && str(u.claim)).map((u) => ({ claim: u.claim, why: String(u.why ?? "") })), repeats: c.repeats, values_points: c.values_points.filter((n) => Number.isInteger(n)), whole_hawaii: c.whole_hawaii, title_names_idea: c.title_names_idea };
}

// --- What a day session hands back ---

export type ChainResult = { layers: IdeaLayer[]; problems: string[] } | { layers: null; problems: string[] };

// A chain file through the build's own checks: four layers with every field (parseIdeas, which drops an item id that
// was not offered), and layer 1 with an item when the topic has one (firstLayerProblem).
export function chainFrom(raw: unknown, items: OfferedItem[]): ChainResult {
  let layers: IdeaLayer[];
  try {
    layers = parseIdeas(raw as RawIdeas, items);
  } catch (e) {
    return { layers: null, problems: [e instanceof Error ? e.message : String(e)] };
  }
  const first = firstLayerProblem(layers, items);
  return { layers, problems: first ? [first] : [] };
}

export type CardsResult = { cards: CardBody[] | null; whole: string | null; problems: string[][] };

// A child's cards for a chain through the build's own checks (checkCards): every field, two or three hints, no hint
// giving the answer away, the picture's words, no brace, no brilliance word, no link.
export function cardsFrom(raw: unknown, layers: IdeaLayer[]): CardsResult {
  const clean = cleanCards(raw as RawCards);
  const check = checkCards(clean, { layers } as Parameters<typeof checkCards>[1]);
  if (check.whole) return { cards: null, whole: check.whole, problems: [] };
  const cards = (["card_1", "card_2", "card_3", "card_4"] as const).map((k) => ({ ...clean[k]!, hints: (clean[k]!.hints ?? []).map((h) => h.trim()).filter(Boolean) }));
  return { cards, whole: null, problems: check.cards };
}

export const cardProblemsText = (r: CardsResult) => (r.whole ? [r.whole] : r.problems.flatMap((p, i) => p.map((x) => `card ${i + 1}: ${x}`)));

export type ChainCheck = { unsupported: { layer: number; claim: string; why: string }[] };
export function readChainCheck(raw: unknown): ChainCheck | null {
  const c = raw as Partial<ChainCheck> | null;
  if (!c || !Array.isArray(c.unsupported)) return null;
  return { unsupported: c.unsupported.filter((u) => u && str(u.claim)).map((u) => ({ layer: Number(u.layer) || 0, claim: u.claim, why: String(u.why ?? "") })) };
}

// --- The blind pairs ---

// A small seeded generator, so a run's picks and orders can be made again from its seed.
export function seeded(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}

export type PairKey = { slot: DaySlot; child: string; layer: number };

// Ten of a day's card pairs, spread: no tile more than three times, no child more than five, no layer more than three.
export function pickPairs(all: PairKey[], n: number, rand: () => number): PairKey[] {
  const order = all.map((k) => ({ k, r: rand() })).sort((a, b) => a.r - b.r).map((x) => x.k);
  const count = (pick: PairKey[], f: (k: PairKey) => string, v: string) => pick.filter((k) => f(k) === v).length;
  const children = new Set(all.map((k) => k.child)).size || 1;
  const picked: PairKey[] = [];
  for (const k of order) {
    if (picked.length >= n) break;
    if (count(picked, (x) => x.slot, k.slot) >= 3) continue;
    if (count(picked, (x) => x.child, k.child) >= Math.ceil(n / children)) continue;
    if (count(picked, (x) => String(x.layer), String(k.layer)) >= 3) continue;
    picked.push(k);
  }
  for (const k of order) if (picked.length < n && !picked.includes(k)) picked.push(k);
  return picked;
}
