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
import { tileWhole, type TileCount } from "./cron.ts";
import { addDays } from "./week.ts";
import { dayWords, type WeekView } from "./writing.ts";

// --- The sessions ---

// lessons: the lesson writer. layers: one tile's four layers (session-day.md). cards: one child's four cards for one
// tile (session-cards.md). check: a fresh fact-checker, of lessons by lesson-check.md and of layers by ideas.md's rule.
export type SessionKind = "lessons" | "layers" | "cards" | "check";

// A model and an effort. "default" leaves the effort to the model's own (medium on Opus 5.5 and Haiku 5.5, high on
// Sonnet 5.5 and Fable 5.2). Every model offered takes all five efforts (the Messages API reference in Claude Code's
// claude-api skill, cached 3 Nov 2026, *Thinking & Effort*; read 1 Dec 2026).
export const EFFORTS = ["default", "low", "medium", "high", "xhigh", "max"] as const;
export type Effort = (typeof EFFORTS)[number];
export type Setting = { name: string; model: string; effort: Effort };

// Every model a run uses, each set by a guardian on /parent/writing (Brandon, 1 Dec 2026: "the # of cards, and the
// agent model and effort level are controlled by me directly … this includes all models used"; "I want a place that's
// clear, a page in the quark site … that gives me the ability to change agent models/efforts"). Saved in
// author_settings (20261201000000); with no row saved, AUTHOR_DEFAULTS. A run's --<role> model[:effort] changes one for
// that run. layer-check was chain-check until 1 Dec 2026; --chain-check still works.
export const ROLES = ["lessons", "lesson-check", "layers", "layer-check", "cards", "flag", "gate"] as const;
export type Role = (typeof ROLES)[number];
export const ROLE_ALIASES: Readonly<Record<string, Role>> = { "chain-check": "layer-check" };

export type Model = { id: string; name: string; alias: string; ownEffort: Exclude<Effort, "default">; sessionsOnly: boolean };
// Fable 5.2 runs only as a session on the subscription, never as one of the two API calls (Brandon, 1 Dec 2026, at go:
// "offer Fable 5.2 as a model for the five roles that run as sessions on the subscription, with whatever efforts it
// takes; leave it off the two API roles").
export const MODELS: readonly Model[] = [
  { id: "claude-opus-5-5", name: "Opus 5.5", alias: "opus", ownEffort: "medium", sessionsOnly: false },
  { id: "claude-sonnet-5-5", name: "Sonnet 5.5", alias: "sonnet", ownEffort: "high", sessionsOnly: false },
  { id: "claude-haiku-5-5", name: "Haiku 5.5", alias: "haiku", ownEffort: "medium", sessionsOnly: false },
  { id: "claude-fable-5-2", name: "Fable 5.2", alias: "fable", ownEffort: "high", sessionsOnly: true },
];

// What each role is, in the words /parent/writing shows beside it. A session runs on the subscription; an API call is
// paid from the API.
export const ROLE_INFO: Readonly<Record<Role, { label: string; line: string; runs: "session" | "api" }>> = {
  lessons: { label: "Lessons", runs: "session", line: "Picks the day's short lessons, finds a free picture or recording for each, and writes them." },
  "lesson-check": { label: "Lesson check", runs: "session", line: "A fresh session reads each lesson against its article and pictures, and names anything they do not support." },
  layers: { label: "Layers", runs: "session", line: "For each tile, writes the four layers a child goes through, each a step deeper." },
  "layer-check": { label: "Layer check", runs: "session", line: "A fresh session names any fact, date, number or name in the layers that is wrong or made up." },
  cards: { label: "Cards", runs: "session", line: "For each child and tile, writes that child's four cards at the child's own reading level." },
  flag: { label: "Item flag", runs: "api", line: "Reads each new picture or recording once, so anything a parent should see first is held for you. Paid from the API." },
  gate: { label: "Gate", runs: "api", line: "Reads every card against your rulebook and the safety floor, and holds back any that break it. Paid from the API." },
};

export const modelsFor = (role: Role | "check"): readonly Model[] => (role !== "check" && ROLE_INFO[role].runs === "api" ? MODELS.filter((m) => !m.sessionsOnly) : MODELS);
export const modelName = (id: string) => MODELS.find((m) => m.id === id)?.name ?? id;

// The starting values, as author-settings.json had them on 1 Dec 2026 (the proof's fix round): the writers at the API's
// own calls' models and efforts, the fact-checkers on Sonnet 5.5 at medium (the planted set), flag and gate as the app's.
export const DAYS_MAX = 14;
export const AUTHOR_DEFAULTS: { days: number; roles: Record<Role, { model: string; effort: Effort }> } = {
  days: 1,
  roles: {
    lessons: { model: "claude-opus-5-5", effort: "medium" },
    "lesson-check": { model: "claude-sonnet-5-5", effort: "medium" },
    layers: { model: "claude-opus-5-5", effort: "medium" },
    "layer-check": { model: "claude-sonnet-5-5", effort: "medium" },
    cards: { model: "claude-sonnet-5-5", effort: "high" },
    flag: { model: "claude-opus-5-5", effort: "medium" },
    gate: { model: "claude-opus-5-5", effort: "medium" },
  },
};

// Where a role's setting came from: the page (a guardian saved it), the starting values (nothing saved yet), or this run.
export type Source = "page" | "start" | "run";
export type Settings = { days: number; daysFrom: Source; roles: Record<Role, Setting>; from: Record<Role, Source> };
export type SavedSettings = { days: number; roles: Record<string, { model?: unknown; effort?: unknown }> } | null;

// Why a model and an effort cannot be a role's, or null. The page saves nothing that this refuses, and the command
// refuses the same on a run's own change.
export function settingProblem(role: Role | "check", model: string, effort: string): string | null {
  const label = role === "check" ? "check" : ROLE_INFO[role].label;
  if (!modelsFor(role).some((m) => m.id === model)) {
    const known = MODELS.some((m) => m.id === model);
    return known
      ? `${label}: ${modelName(model)} runs only as a session on the subscription, and this role is an API call`
      : `${label}: "${model}" is not a model offered here (${modelsFor(role).map((m) => m.alias).join(", ")})`;
  }
  if (!(EFFORTS as readonly string[]).includes(effort)) return `${label}: effort "${effort}" must be one of ${EFFORTS.join(", ")}`;
  return null;
}

// "opus", "claude-sonnet-5-5:high", "fable:default": a model, and an effort if given.
export function parseSetting(name: Role | "check", text: string, fallbackEffort: Effort = "default"): Setting {
  const [m, e] = text.trim().split(":");
  const model = MODELS.find((x) => x.alias === m.toLowerCase())?.id ?? m;
  const effort = (e ?? fallbackEffort) as Effort;
  const problem = settingProblem(name, model, effort);
  if (problem) throw new Error(problem);
  return { name, model, effort };
}

const daysProblem = (n: number) => (Number.isInteger(n) && n >= 1 && n <= DAYS_MAX ? null : `days must be a whole number from 1 to ${DAYS_MAX}, not "${n}"`);

// The settings a guardian saved (author_settings), or the starting values, then the run's own changes. A saved role the
// page could not have saved (a model since removed) throws, naming it, before any session starts.
export function readSettings(saved: SavedSettings, overrides: Partial<Record<Role, string>> = {}, days?: string): Settings {
  const roles = {} as Record<Role, Setting>;
  const from = {} as Record<Role, Source>;
  for (const role of ROLES) {
    const s = saved?.roles[role];
    const base = s ? { model: String(s.model), effort: String(s.effort) } : AUTHOR_DEFAULTS.roles[role];
    const problem = settingProblem(role, base.model, base.effort);
    if (problem) throw new Error(`The saved settings on /parent/writing: ${problem}. Save the page again.`);
    roles[role] = overrides[role] ? parseSetting(role, overrides[role]!, base.effort as Effort) : { name: role, model: base.model, effort: base.effort as Effort };
    from[role] = overrides[role] ? "run" : saved ? "page" : "start";
  }
  const n = Number(days ?? saved?.days ?? AUTHOR_DEFAULTS.days);
  const bad = daysProblem(n);
  if (bad) throw new Error(days !== undefined ? `--days: ${bad}` : bad);
  return { days: n, daysFrom: days !== undefined ? "run" : saved ? "page" : "start", roles, from };
}

// What the page sends, checked: every role a model and an effort it may have, and the days. The problems, in the page's
// words, or the row to save.
export function savedFromForm(get: (name: string) => string | null): { problems: string[] } | { days: number; roles: Record<Role, { model: string; effort: Effort }> } {
  const problems: string[] = [];
  const roles = {} as Record<Role, { model: string; effort: Effort }>;
  for (const role of ROLES) {
    const model = get(`${role}.model`) ?? "";
    const effort = get(`${role}.effort`) ?? "";
    const p = settingProblem(role, model, effort);
    if (p) problems.push(p);
    else roles[role] = { model, effort: effort as Effort };
  }
  const days = Number(get("days"));
  const bad = daysProblem(days);
  if (bad) problems.push(`Days a run writes: ${bad}`);
  return problems.length ? { problems } : { days, roles };
}

export const effortText = (model: string, effort: Effort) =>
  effort === "default" ? `its own effort (${MODELS.find((m) => m.id === model)?.ownEffort ?? "the model's default"})` : `effort ${effort}`;
export const settingText = (s: Pick<Setting, "model" | "effort">) => `${modelName(s.model)}, ${effortText(s.model, s.effort)}`;
export const SOURCE_TEXT: Readonly<Record<Source, string>> = { page: "the page", start: "the page: starting values, never saved", run: "changed for this run" };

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

// --- What a run writes, and what it leaves (docs/author-live-slice.md, items 4 and 5; stop 1, 4 and 5) ---

// A tile on a day: kept (whole: its four layers and each child's four cards), written whole (no lesson yet: the lesson,
// its layers and cards), written from its lesson (a lesson, whoever wrote it, and nothing built), or written again
// (something there, not all: cleared, then written from its lesson, or whole if it has none).
export type TileAction = "keep" | "write" | "from-lesson" | "rewrite";
export function tilePlan(slots: readonly DaySlot[], tiles: Partial<Record<DaySlot, TileCount>> | undefined, gaps: ReadonlySet<DaySlot>, childIds: string[]): { slot: DaySlot; action: TileAction }[] {
  return slots.map((slot) => {
    const t = tiles?.[slot];
    if (tileWhole(t, childIds)) return { slot, action: "keep" as const };
    const any = !!t && t.ideas + Object.values(t.cards).reduce((a, b) => a + b, 0) > 0;
    return { slot, action: any ? ("rewrite" as const) : gaps.has(slot) ? ("write" as const) : ("from-lesson" as const) };
  });
}
export const TILE_WORDS: Readonly<Record<TileAction, string>> = {
  keep: "kept, already written",
  write: "its lesson, layers and cards written",
  "from-lesson": "its lesson kept; layers and cards written from it",
  rewrite: "half there: cleared, then written again",
};

type WeekLike = Pick<WeekView, "week" | "start" | "status" | "days">;
const begun = (w: WeekLike, today: string) => w.start <= today;
const closed = (w: WeekLike) => w.status === "live" || w.status === "done";

// Where a run starts with no --week and --day: the first day not written, in the first week not begun that is not live.
export function firstOpenDay(weeks: WeekLike[], today: string): { week: number; day: number; start: string } | null {
  for (const w of weeks) {
    if (begun(w, today) || closed(w)) continue;
    const i = w.days.findIndex((s) => s !== "written");
    if (i >= 0) return { week: w.week, day: i + 1, start: w.start };
  }
  return null;
}

// Why a run may not start at week W's day D, or null. A week that has begun, or is live or done, is never written; and
// the days are written in order, from the first week not begun, because a tile's next lesson lands on its earliest open
// day (stop 1, 4).
export function startProblem(weeks: WeekLike[], today: string, at: { week: number; day: number }): string | null {
  const w = weeks.find((x) => x.week === at.week);
  if (!w) return `Week ${at.week} is not one this copy of Quark can write: the next week not begun is ${weeks.find((x) => !begun(x, today))?.week ?? "?"}.`;
  if (begun(w, today)) return `Week ${w.week} began on ${dayWords(w.start)}: the command writes only weeks that have not begun.`;
  if (closed(w)) return `Week ${w.week} is live: the command never writes into a week a guardian has tapped.`;
  for (const x of weeks) {
    if (begun(x, today) || closed(x) || x.week > at.week) continue;
    const last = x.week === at.week ? at.day - 1 : 7;
    const i = x.days.slice(0, last).findIndex((s) => s !== "written");
    if (i >= 0) {
      const date = addDays(x.start, i);
      return `Day ${i + 1} of week ${x.week} (${dayWords(date)}) is not written yet. The days are written in order, because a tile's next lesson lands on its earliest open day. Leave out --week and --day to start there.`;
    }
  }
  return null;
}

// What a run's API money comes to, about: the gate on every card it writes, and the item flags on its new lessons, each
// on the model and effort set for it (Brandon, 1 Dec 2026, fix round 1: "what a day costs on the API follows the models
// and efforts set for the item flag and the gate … one figure, worked out from the roles as set"). The page and the
// printout both use dayCost() and apiEstimate(), so they show the same figure.
//
// The gate's tokens a card, measured on test on 1 Dec 2026 (`npm run author -- gate-cost --week 7 --day 2 --n 8`: eight
// of a written day's cards, both children, every layer, at each setting): about 4,560 in at every setting, and out as
// below. Opus 5.5 at medium came to $0.0241 a card, as live's runs have ($0.024, 20 Oct to 30 Nov 2026).
const GATE_IN = 4560;
const GATE_OUT: Readonly<Record<string, Readonly<Record<Exclude<Effort, "default">, number>>>> = {
  "claude-opus-5-5": { low: 113, medium: 295, high: 343, xhigh: 494, max: 6661 },
  "claude-sonnet-5-5": { low: 131, medium: 128, high: 369, xhigh: 647, max: 8220 },
  "claude-haiku-5-5": { low: 139, medium: 330, high: 463, xhigh: 674, max: 9788 },
};
// Dollars per million tokens (core/prices.ts's, as checked; restated here so this file stays free of the app's imports).
const PRICE: Readonly<Record<string, { input: number; output: number }>> = {
  "claude-opus-5-5": { input: 4, output: 20 },
  "claude-sonnet-5-5": { input: 2, output: 10 },
  "claude-haiku-5-5": { input: 0.1, output: 0.5 },
};
const ownEffort = (model: string, effort: Effort): Exclude<Effort, "default"> => (effort === "default" ? (MODELS.find((m) => m.id === model)?.ownEffort ?? "medium") : effort);
// One gate call's money on a setting.
export function gatePerCard(s: Pick<Setting, "model" | "effort">): number {
  const price = PRICE[s.model] ?? PRICE["claude-opus-5-5"];
  const out = (GATE_OUT[s.model] ?? GATE_OUT["claude-opus-5-5"])[ownEffort(s.model, s.effort)];
  return (GATE_IN * price.input + out * price.output) / 1e6;
}
// The item flags on one new lesson: $0.0125 measured on Opus 5.5 at medium (1 Dec 2026, $0.05 for four lessons), and
// on any other setting in the same proportion as the gate's call, which is the same kind of short reading call.
export function flagsPerLesson(s: Pick<Setting, "model" | "effort">): number {
  return 0.0125 * (gatePerCard(s) / gatePerCard({ model: "claude-opus-5-5", effort: "medium" }));
}
export const apiEstimate = (cards: number, lessons: number, gate: Pick<Setting, "model" | "effort">, flag: Pick<Setting, "model" | "effort">) => cards * gatePerCard(gate) + lessons * flagsPerLesson(flag);
// A day written on your Claude: every tile's four cards for each child, and a new lesson on each tile.
export function dayCost(roles: Pick<Record<Role, Pick<Setting, "model" | "effort">>, "gate" | "flag">, tiles: number, children: number): { cost: number; cards: number; lessons: number; line: string } {
  const cards = tiles * 4 * children;
  const cost = apiEstimate(cards, tiles, roles.gate, roles.flag);
  return {
    cost,
    cards,
    lessons: tiles,
    line: `A day written on your Claude costs about $${cost.toFixed(2)} of API money: the gate on ${cards} cards (${settingText(roles.gate)}) and the item flags on ${tiles} new lessons (${settingText(roles.flag)}).`,
  };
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
