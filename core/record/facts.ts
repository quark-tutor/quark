// The record of what the boys have had, and how they answered (docs/record-slice.md, item 2; stop 1's design 2). Pure:
// from the rows Quark already holds, which lessons each child has had and what happened, worked out the same way for
// the parents' page (/parent/record) and the command (scripts/record.mts). Nothing here is stored: the facts are worked
// out again from the rows each time, so they can never disagree with them. Where Quark cannot tell, the facts say so.
//
// Private to the family (rule 7): a child's words are in these facts, so nothing here logs or prints them. Tests use
// invented rows.

import { chainState, reachable, type AttemptRow, type ChainLayer, type Slot } from "../wall/card.ts";
import type { CardBody } from "../curation/cards.ts";

// --- What a lesson is ---

// A lesson is one plan row, both grade bands counted as one: its key without the band (short/great-wave,
// app/<key>, session/<key>, or a thread's <stretch>/w<n>/<subject>).
export const lessonOf = (planKey: string) => planKey.replace(/\/(2-3|4-5)$/, "");

// Mathematics and the trading boat are left out (the brief, Decided already). Every Puzzle lesson is mathematics, so
// Puzzle goes with it.
export const leftOut = (t: { subject: string; slot?: string | null }) => t.subject === "math" || t.slot === "puzzle";

// --- The rows, as read (core/record/load.ts) ---

export type TopicRow = { id: string; key: string; kind: string; subject: string; slot: string | null; title: string; summary: string | null; grade_band: string };
export type ThemeRow = { id: string; week_start: string; plan_week: number | null; status: string };
// Who made a week live, and when: theme.live (the Looks-good tap), theme.review (taken back), and on test fixture.live
// and fixture.today, which do what the tap does.
export type LiveRow = { action: string; theme: string | null; created_at: string };
export type IdeaRow = { topic_id: string | null; title: string; statement: string; item_id: string | null; item_approved: boolean };
export type CardRow = {
  id: string;
  child_id: string;
  theme_id: string;
  day: string;
  slot: string;
  layer: number;
  policy: string;
  body: CardBody;
  created_at: string;
  idea: IdeaRow | null;
  question_id: string | null;
};
export type AttemptFull = AttemptRow & { child_id: string; answer: string | null; hints_used: number; seconds: number | null };
export type SessionRow = { child_id: string; started_at: string; ended_at: string | null };
export type ChildRow = { id: string; nickname: string; birth_month: string };

export type RecordRows = {
  timezone: string;
  children: ChildRow[]; // oldest first: child 1 is the older
  topics: TopicRow[];
  themes: ThemeRow[];
  live: LiveRow[];
  cards: CardRow[];
  attempts: AttemptFull[];
  sessions: SessionRow[];
};

// --- The facts ---

// How a layer ended for him, by the wall's own chainState():
// - first_try: right at the first try;
// - right_later: right after hints (or after an answer to a hint);
// - handed_off: the hints ran out and he was sent to a person;
// - open: an open question, which he answered, and which goes to a person;
// - left: he guessed, and stopped before it ended;
// - not_answered: on his wall at this layer, and no answer;
// - not_reached: a layer before it did not open it.
export const OUTCOMES = ["first_try", "right_later", "handed_off", "open", "left", "not_answered", "not_reached"] as const;
export type Outcome = (typeof OUTCOMES)[number];

// One answer as it was kept: his words, the verdict (or, before the judge of 1 Nov, right or not by the word rule),
// the hints he had seen before it, and the seconds it took on the iPad's clock.
export type GuessVerdict = "right" | "close" | "hint" | "not_yet" | "not_a_guess" | "open" | "right_by_rule" | "not_right_by_rule";
export type Guess = { words: string; verdict: GuessVerdict; hintsBefore: number; seconds: number | null; at: string };

export type LayerFact = {
  layer: number;
  title: string;
  question: string; // as he saw it
  idea: { title: string; statement: string }; // the shared idea the card was written from: no child in it
  hintsOnCard: number;
  outcome: Outcome;
  hintsSeen: number;
  guesses: Guess[];
  seconds: number; // the seconds of his answers to it, summed
};

export type LessonFact = {
  lesson: string; // the key without the band
  planKey: string; // his band's row
  day: string;
  week: number | null;
  slot: string;
  subject: string;
  kind: string;
  title: string; // the lesson's own title in the plan
  summary: string | null; // his band's summary
  layersOnWall: number;
  answered: boolean;
  wallOpened: boolean; // a visit that day: the wall or a card was loaded
  deepest: number; // the deepest layer he answered, 0 for none
  layers: LayerFact[];
  seconds: number;
  noVerdict: boolean; // an answer from before the judge (1 Nov 2026)
  cannotTell: string[];
};

// What Quark cannot tell, for every lesson (the brief, item 2; Not in this job: recording more is its own decision).
export const CANNOT_TELL: readonly string[] = [
  "Whether he opened a card and left it without answering: Quark records an answer, not a look.",
  "Whether he had it read to him, or played its recording.",
  "Whether he spoke his answer or typed it.",
  "A blank, an “I don’t know”, or anything the judge read as not a guess: none of these is kept.",
  "What happened when he was sent to a person.",
];

export const dayIn = (timeZone: string, at: string) => new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date(at));

const verdictOf = (a: AttemptFull): GuessVerdict => {
  if (a.verdict) return a.verdict as GuessVerdict;
  if (a.correct === null) return "open";
  return a.correct ? "right_by_rule" : "not_right_by_rule";
};

// The day a week was made live where the family lives: its latest go-live row. A week with none was made live some
// other way, so its own first day.
export function liveFrom(theme: ThemeRow, live: readonly LiveRow[], timeZone: string): string {
  const rows = live.filter((r) => r.theme === theme.id && r.action !== "theme.review").sort((a, b) => a.created_at.localeCompare(b.created_at));
  const last = rows.at(-1);
  return last ? dayIn(timeZone, last.created_at) : theme.week_start;
}

// A card that could be on his wall: it passed, and its picture or recording, if it has one, is approved.
const shown = (c: CardRow) => c.policy === "passed" && c.question_id !== null && (c.idea?.item_id == null || c.idea.item_approved);

// Every lesson each child has had, and what happened, through `today` (the family's day; on test, a day chosen).
// A lesson is had when its first card was on his wall: its week live and made live on or before that day, the card
// passed, and the day come. A card he answered was on his wall, whatever else the rows say.
export function recordFacts(rows: RecordRows, today: string): Map<string, LessonFact[]> {
  const topics = new Map(rows.topics.map((t) => [t.id, t]));
  const byKey = new Map(rows.topics.map((t) => [t.key, t]));
  const themes = new Map(rows.themes.filter((t) => t.status === "live").map((t) => [t.id, t]));
  const from = new Map([...themes.values()].map((t) => [t.id, liveFrom(t, rows.live, rows.timezone)]));
  const attemptsBy = new Map<string, AttemptFull[]>();
  for (const a of rows.attempts) {
    const k = `${a.child_id}:${a.question_id}`;
    attemptsBy.set(k, [...(attemptsBy.get(k) ?? []), a]);
  }
  const visits = new Set<string>();
  for (const s of rows.sessions) {
    visits.add(`${s.child_id}:${dayIn(rows.timezone, s.started_at)}`);
    if (s.ended_at) visits.add(`${s.child_id}:${dayIn(rows.timezone, s.ended_at)}`);
  }

  // A child's chains: one per theme, day and slot, its rows one per layer (the first made), as the wall builds them.
  const chains = new Map<string, CardRow[]>();
  for (const c of [...rows.cards].sort((a, b) => a.layer - b.layer || a.created_at.localeCompare(b.created_at))) {
    if (!themes.has(c.theme_id) || !shown(c) || c.day > today) continue;
    const k = `${c.child_id}|${c.theme_id}|${c.day}|${c.slot}`;
    const list = chains.get(k) ?? [];
    if (!list.some((x) => x.layer === c.layer)) list.push(c);
    chains.set(k, list);
  }

  const out = new Map<string, LessonFact[]>(rows.children.map((c) => [c.id, []]));
  for (const [k, list] of chains) {
    const [childId, themeId, day, slot] = k.split("|");
    if (!out.has(childId)) continue;
    const reach = reachable(list);
    if (!reach.length) continue;
    const first = reach[0];
    const topic = first.idea?.topic_id ? topics.get(first.idea.topic_id) : undefined;
    if (!topic || leftOut({ subject: topic.subject, slot })) continue;
    const atts = reach.flatMap((c) => attemptsBy.get(`${childId}:${c.question_id}`) ?? []);
    if (day < from.get(themeId)! && !atts.length) continue;

    const lesson = lessonOf(topic.key);
    const chain: ChainLayer[] = reach.map((c) => ({ cardId: c.id, slot: slot as Slot, layer: c.layer, body: c.body, questionId: c.question_id!, answerKey: { accept: [], rubric: "" } }));
    const layers: LayerFact[] = reach.map((c, i) => {
      const mine = (attemptsBy.get(`${childId}:${c.question_id}`) ?? []).sort((a, b) => a.created_at.localeCompare(b.created_at));
      const st = chainState(chain.slice(0, i + 1), atts);
      let outcome: Outcome;
      if (st.at < i) outcome = "not_reached";
      else if (st.kind === "answered") outcome = mine[0]?.correct === true ? "first_try" : "right_later";
      else if (st.kind === "handed_off") outcome = "handed_off";
      else if (st.kind === "open") outcome = "open";
      else outcome = mine.length ? "left" : "not_answered";
      return {
        layer: c.layer,
        title: c.body.title,
        question: c.body.question,
        idea: { title: c.idea?.title ?? "", statement: c.idea?.statement ?? "" },
        hintsOnCard: c.body.hints.length,
        outcome,
        hintsSeen: outcome === "not_reached" ? 0 : st.hintsSeen,
        guesses: mine.map((a) => ({ words: a.answer ?? "", verdict: verdictOf(a), hintsBefore: a.hints_used, seconds: a.seconds, at: a.created_at })),
        seconds: mine.reduce((n, a) => n + (a.seconds ?? 0), 0),
      };
    });
    const answered = atts.length > 0;
    const wallOpened = answered || visits.has(`${childId}:${day}`);
    const deepest = Math.max(0, ...layers.filter((l) => l.guesses.length).map((l) => l.layer));
    const noVerdict = atts.some((a) => !a.verdict && a.correct !== null); // an open question's answer has none by design
    const cannotTell: string[] = [];
    if (!answered && wallOpened) cannotTell.push("His wall was opened that day; whether he opened this card, Quark cannot tell.");
    if (layers.some((l) => l.outcome === "handed_off" || l.outcome === "open")) cannotTell.push("What was said with the person he was sent to, Quark does not record.");
    if (noVerdict) cannotTell.push("Before 1 Nov 2026 an answer was kept as right or not right by the word rule, with no verdict.");
    const theme = themes.get(themeId)!;
    const own = bandRow(topic, byKey, bandOf(rows.children.find((c) => c.id === childId)!.birth_month, today));
    out.get(childId)!.push({
      lesson,
      planKey: own.key,
      day,
      week: theme.plan_week,
      slot,
      subject: topic.subject,
      kind: topic.kind,
      title: topic.title,
      summary: own.summary,
      layersOnWall: reach.length,
      answered,
      wallOpened,
      deepest,
      layers,
      seconds: layers.reduce((n, l) => n + l.seconds, 0),
      noVerdict,
      cannotTell,
    });
  }
  for (const list of out.values()) list.sort((a, b) => b.day.localeCompare(a.day) || SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot));
  return out;
}

const SLOT_ORDER = ["look", "wonder", "listen", "then", "puzzle"];

// The band nearer his age, for the lesson's one-line summary: the plan writes each lesson for grades 2-3 and 4-5, and
// a child's cards are written from both. Ages 9 and up read the 4-5 row's.
export function bandOf(birthMonth: string, today: string): "2-3" | "4-5" {
  const [by, bm] = birthMonth.split("-").map(Number);
  const [ty, tm] = today.split("-").map(Number);
  return ty - by - (tm < bm ? 1 : 0) >= 9 ? "4-5" : "2-3";
}

function bandRow(topic: TopicRow, byKey: Map<string, TopicRow>, want: "2-3" | "4-5"): TopicRow {
  if (topic.grade_band === want) return topic;
  return byKey.get(topic.key.replace(/\/(2-3|4-5)$/, `/${want}`)) ?? topic;
}

// --- Words for the facts, as the page and the file say them ---

export function outcomeText(l: Pick<LayerFact, "outcome" | "hintsSeen" | "guesses">): string {
  const hints = (n: number) => `${n} hint${n === 1 ? "" : "s"}`;
  switch (l.outcome) {
    case "first_try":
      return "right at the first try";
    case "right_later":
      return l.hintsSeen ? `right after ${hints(l.hintsSeen)}` : `right at try ${l.guesses.findIndex((g) => g.verdict === "right" || g.verdict === "right_by_rule") + 1}`;
    case "handed_off":
      return `the ${hints(l.hintsSeen)} ran out, and he was sent to a person`;
    case "open":
      return "an open question: he answered, and it went to a person";
    case "left":
      return l.hintsSeen ? `left after ${hints(l.hintsSeen)}` : "left after a guess";
    case "not_answered":
      return "not answered";
    case "not_reached":
      return "not reached";
  }
}

export const VERDICT_TEXT: Readonly<Record<GuessVerdict, string>> = {
  right: "right",
  close: "close",
  hint: "an answer to the hint",
  not_yet: "not yet",
  not_a_guess: "not a guess",
  open: "an open question's answer",
  right_by_rule: "right (word rule, before the judge)",
  not_right_by_rule: "not right (word rule, before the judge)",
};

// The line a lesson gets in a list: how far down he went, in words.
export function lessonLine(f: LessonFact): string {
  if (!f.answered) return f.wallOpened ? "Not answered. His wall was opened that day." : "Not answered. His wall was not opened that day.";
  const reached = f.layers.filter((l) => l.outcome !== "not_reached" && l.outcome !== "not_answered").length;
  const firsts = f.layers.filter((l) => l.outcome === "first_try").length;
  const end = f.layers.find((l) => l.outcome === "handed_off" || l.outcome === "open" || l.outcome === "left");
  const parts = [`Answered ${reached} of the ${f.layersOnWall} layer${f.layersOnWall === 1 ? "" : "s"} on his wall`];
  if (firsts) parts.push(`${firsts} right at the first try`);
  if (end) parts.push(`layer ${end.layer}: ${outcomeText(end)}`);
  return `${parts.join("; ")}.`;
}

// A lesson's one-line summary: the first sentence of its plan summary, which may run to a paragraph.
export function firstSentence(text: string | null, max = 220): string | null {
  if (!text) return null;
  const m = /^[\s\S]+?[.!?](?=\s+[A-Z“"(]|\s*$)/.exec(text.trim());
  const s = (m ? m[0] : text.trim()).replace(/\s+/g, " ");
  return s.length > max ? `${s.slice(0, max - 1).replace(/\s+\S*$/, "")}…` : s;
}
