import { pickLenses, SLOT_ORDER, type DaySlot, type Lens, type LensHistory } from "../../lib/lenses.ts";
import type { LearnsToAct } from "../../lib/values.ts";
import { levelOf, planDoors, type CardBody, type CardChild, type CardContext, type WrittenCards } from "./cards.ts";
import { firstLayerProblem } from "./ideas.ts";
import type { IdeaChain, WeekPlan } from "./types.ts";

// One week of the plan into a theme, its shared ideas, and every child's cards and questions
// (docs/04, "How a week is built"). The week is already mixed (plan.schedule, "How a week is mixed"):
// each day-slot's topic is a thread topic or a short lesson, with its own perspective and points. The database and the model come in as deps so this can be
// tested. The theme is 'generating' while this runs and 'review' when it's done; nothing here
// makes a week live.

export type WeekChild = CardChild & { sex: "boy" | "girl" | null; history: LensHistory };

export type CardRow = {
  theme_id: string;
  idea_id: string;
  child_id: string;
  day: string; // the date
  slot: DaySlot;
  lens: Lens;
  layer: number;
  parent_card_id: string | null;
  body: CardBody;
  level: string;
  door: string | null;
  policy: "pending" | "blocked";
  policy_notes: { validation: string[] } | null;
};

export type QuestionRow = {
  card_id: string;
  idea_id: string;
  prompt: string;
  answer_key: { accept: string[]; rubric: string };
  hints: string[];
};

export type WeekDeps = {
  findTheme: () => Promise<{ id: string } | null>;
  createTheme: () => Promise<string>;
  setStatus: (themeId: string, status: "generating" | "review") => Promise<void>;
  deleteIdeas: (themeId: string) => Promise<void>; // cascades to cards and questions
  deleteDay: (themeId: string, day: number) => Promise<void>; // one day's ideas; cascades to its cards and questions
  deleteTile: (themeId: string, day: number, slot: DaySlot) => Promise<void>; // one tile of one day; cascades the same
  deleteCards: (themeId: string, childId: string) => Promise<void>; // cascades to questions
  loadIdeas: (themeId: string) => Promise<IdeaChain[]>;
  saveIdeas: (themeId: string, chain: IdeaChain) => Promise<string[]>; // ideas.id per layer
  saveCard: (row: CardRow) => Promise<string>;
  saveQuestion: (row: QuestionRow) => Promise<void>;
  writeIdeaChain: (slot: DaySlot, day: number, earlier: IdeaChain[]) => Promise<IdeaChain>;
  writeCards: (ctx: CardContext) => Promise<WrittenCards>;
};

export type WeekOptions = {
  plan: WeekPlan;
  weekStart: string; // YYYY-MM-DD, day 1
  // How many days the week plan covers. Without `day`, the days built; with it, the horizon the lenses
  // and doors are planned over (7), so a week built a day at a time has the lenses and doors of one
  // built whole.
  days: number;
  // Build only this day into the week's theme (the Sunday build, a day a firing). Day 1 makes the
  // theme; the theme goes to review when every day has been built. A day that already has ideas is
  // refused unless `rebuild`, which clears that one day first. For every child: not with onlyChild.
  day?: number;
  children: WeekChild[];
  statement: string | null;
  learns: LearnsToAct | null;
  pointNames: Map<number, string>;
  rebuild: boolean;
  // With `day`: build only these tiles into the day, keeping its other tiles (docs/author-live-slice.md, stop 1: a
  // half-built day gets only its missing tiles). A tile listed here that has anything already is cleared first.
  fill?: DaySlot[];
  onlyChild?: string; // a child id
  concurrency?: number; // card calls in flight for each child (default CARD_CALLS_PER_CHILD)
};

export type ChildReport = {
  nickname: string;
  cards: number;
  lenses: Partial<Record<Lens, number>>;
  doors: number;
  withoutPicture: number;
  reasked: number;
  heldBack: string[]; // cards still failing the checks after a second try: saved as blocked
};

export type WeekReport = {
  themeId: string;
  ideas: number;
  textOnly: string[]; // day-slots whose topic had no approved item at all
  firstWithoutPicture: string[]; // day-slots whose topic had an item but whose layer 1 still has none
  ideasReasked: number; // idea chains sent back once because layer 1 had no item
  children: ChildReport[];
};

export function addDays(date: string, n: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// Today's date (YYYY-MM-DD) where the family lives, so a Sunday evening in Hawaii that is already
// Monday in UTC is still Sunday.
export function todayIn(timeZone: string, now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone }).format(now);
}

// The Monday after a date, never the date itself: a Monday asks for the Monday a week on.
export function nextMonday(date: string): string {
  return addDays(date, (8 - new Date(`${date}T00:00:00Z`).getUTCDay()) % 7 || 7);
}

// Run fn over items, n at a time, in order of starting.
export async function pool<T, R>(items: T[], n: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, worker));
  return out;
}

export async function buildWeek(opts: WeekOptions, deps: WeekDeps): Promise<WeekReport> {
  const { plan, children } = opts;
  const days = Math.min(7, Math.max(1, opts.days));
  const kids = opts.onlyChild ? children.filter((c) => c.id === opts.onlyChild) : children;
  if (kids.length === 0) throw new Error(`No child ${opts.onlyChild} in this family`);
  if (opts.day !== undefined) return buildOneDay(opts, deps, days, kids);

  // 1. The theme: refuse to build a week twice unless asked to rebuild it.
  const existing = await deps.findTheme();
  if (existing && !opts.rebuild) {
    throw new Error(`Week ${plan.week} is already built (theme ${existing.id}). Run again with --rebuild to replace it.`);
  }
  let themeId: string;
  let chains: IdeaChain[] = [];
  if (existing) {
    themeId = existing.id;
    await deps.setStatus(themeId, "generating");
    if (opts.onlyChild) {
      await deps.deleteCards(themeId, opts.onlyChild);
      chains = await deps.loadIdeas(themeId);
    } else {
      await deps.deleteIdeas(themeId);
    }
  } else {
    themeId = await deps.createTheme();
  }

  // 2. Ideas, shared by every child: slots side by side, days in order within a slot so each day's
  //    first layer can be new.
  if (chains.length === 0) {
    const bySlot = await pool([...plan.slots], plan.slots.length, async (slot) => {
      const written: IdeaChain[] = [];
      for (let day = 1; day <= days; day++) {
        const chain = await deps.writeIdeaChain(slot, day, written);
        chain.ids = await deps.saveIdeas(themeId, chain);
        written.push(chain);
      }
      return written;
    });
    chains = bySlot.flat();
  }
  chains = chains.filter((c) => c.day <= days).sort((a, b) => a.day - b.day || SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot));
  const textOnly = chains.filter((c) => c.topic.items.length === 0).map((c) => `day ${c.day} ${c.slot}`);
  const firstWithoutPicture = chains
    .filter((c) => firstLayerProblem(c.layers, c.topic.items))
    .map((c) => `day ${c.day} ${c.slot} (${c.topic.title})`);
  const ideasReasked = chains.filter((c) => (c.asked ?? 1) > 1).length;

  // 3. Each child's cards.
  const reports = await writeChildCards(opts, deps, themeId, chains, kids, days);

  await deps.setStatus(themeId, "review");
  return { themeId, ideas: chains.length * 4, textOnly, firstWithoutPicture, ideasReasked, children: reports };
}

// Card calls in flight for one child. A child has five chains a day, so a day is one round, not four
// then one; the children go side by side, so a day of two children has ten calls out at once. Measured
// on 20 Oct 2026 (docs/reports/2026-10-20-looks-good-slice.md): a day took 195 to 268 seconds a child
// after a child, four at a time, against a Hobby function's 300.
export const CARD_CALLS_PER_CHILD = 5;

// Each child's cards for the chains given: a lens and maybe a door per day-slot, four cards per chain.
// Lenses and doors are planned over all `days` of the week and the chains take their own, which is why
// a day built alone gets the lens and door it would have had in a week built whole. The children are
// written side by side; each one's own cards, lenses and doors are the same whatever the order.
// One child's lens and way in for every day-slot of the week, keyed "day:slot", planned over all `days`: a day built
// alone, or written by a Claude session (docs/author-proof-slice.md), gets the lens and door it would have in a week
// built whole.
export function childPlan(week: number, child: WeekChild, days: number): { lensOf: Map<string, Lens>; doors: Map<string, string> } {
  const picks = pickLenses({ sex: child.sex, pilotWeek: week, history: child.history, days });
  return { lensOf: new Map(picks.map((p) => [`${p.day}:${p.slot}`, p.lens])), doors: planDoors(child.interests, picks.map((p) => `${p.day}:${p.slot}`)) };
}

async function writeChildCards(opts: WeekOptions, deps: WeekDeps, themeId: string, chains: IdeaChain[], kids: WeekChild[], days: number): Promise<ChildReport[]> {
  const { plan } = opts;
  const concurrency = opts.concurrency ?? CARD_CALLS_PER_CHILD;
  const forChild = async (child: WeekChild): Promise<ChildReport> => {
    const { lensOf, doors } = childPlan(plan.week, child, days);
    const opened = chains.filter((c) => doors.has(`${c.day}:${c.slot}`)).length;
    const report: ChildReport = { nickname: child.nickname, cards: 0, lenses: {}, doors: opened, withoutPicture: 0, reasked: 0, heldBack: [] };

    await pool(chains, concurrency, async (chain) => {
      const key = `${chain.day}:${chain.slot}`;
      const lens = lensOf.get(key)!;
      const door = doors.get(key) ?? null;
      const written = await deps.writeCards({
        child,
        chain,
        lens,
        door,
        statement: opts.statement,
        learns: opts.learns,
        perspective: chain.topic.perspective,
        valuesPoints: chain.topic.valuesPoints.map((n) => ({ number: n, name: opts.pointNames.get(n) ?? `point ${n}` })),
      });
      if (written.asked > 1) report.reasked += 1;
      report.lenses[lens] = (report.lenses[lens] ?? 0) + 1; // per day-slot

      let parent: string | null = null;
      for (const [i, body] of written.cards.entries()) {
        const layer = chain.layers[i];
        const problems = written.problems[i] ?? [];
        const cardId: string = await deps.saveCard({
          theme_id: themeId,
          idea_id: chain.ids![i],
          child_id: child.id,
          day: addDays(opts.weekStart, chain.day - 1),
          slot: chain.slot,
          lens,
          layer: layer.layer,
          parent_card_id: parent,
          body,
          level: levelOf(child),
          door: i === 0 ? door : null,
          policy: problems.length ? "blocked" : "pending",
          policy_notes: problems.length ? { validation: problems } : null,
        });
        await deps.saveQuestion({ card_id: cardId, idea_id: chain.ids![i], prompt: body.question, answer_key: layer.answer_key, hints: body.hints });
        parent = cardId;
        report.cards += 1;
        if (!layer.content_item_id) report.withoutPicture += 1;
        if (problems.length) report.heldBack.push(`day ${chain.day} ${chain.slot} layer ${layer.layer}: ${problems.join("; ")}`);
      }
    });
    return report;
  };
  return Promise.all(kids.map(forChild));
}

// One day of the week into its theme: the Sunday build, a day a firing (docs/looks-good-slice.md). Day 1
// makes the theme; a day that already has ideas, built or half built, is refused unless `rebuild`, which
// clears that one day first. Behind this refusal, the database refuses a second idea for a theme, day, slot
// and layer, and a second card for an idea and a child (20261117000001_unique_ideas_cards), so two builds of
// one day at once end with one of them stopped, never a day written twice. The ideas carry on from the
// earlier days of their slot, and the theme goes to review once every day is in.
async function buildOneDay(opts: WeekOptions, deps: WeekDeps, days: number, kids: WeekChild[]): Promise<WeekReport> {
  const { plan } = opts;
  const day = opts.day!;
  if (!Number.isInteger(day) || day < 1 || day > days) throw new Error(`Day ${day} is outside this week's ${days} days`);
  if (opts.onlyChild) throw new Error("A day is built for every child, so a one-day build can't be limited to one child.");

  const existing = await deps.findTheme();
  let themeId: string;
  let saved: IdeaChain[] = [];
  if (!existing) {
    if (day !== 1) throw new Error(`Week ${plan.week} has no theme yet: build day 1 first.`);
    themeId = await deps.createTheme();
  } else {
    themeId = existing.id;
    saved = await deps.loadIdeas(themeId);
    if (opts.fill) {
      // Only the tiles asked for: each one that has anything is cleared, and the day's other tiles stay as they are.
      await deps.setStatus(themeId, "generating");
      for (const slot of opts.fill) if (saved.some((c) => c.day === day && c.slot === slot)) await deps.deleteTile(themeId, day, slot);
      saved = saved.filter((c) => !(c.day === day && opts.fill!.includes(c.slot)));
    } else if (saved.some((c) => c.day === day)) {
      if (!opts.rebuild) {
        throw new Error(`Day ${day} of week ${plan.week} is already built, or half built (theme ${themeId}). Run again with --rebuild to replace that day.`);
      }
      await deps.setStatus(themeId, "generating");
      await deps.deleteDay(themeId, day);
      saved = saved.filter((c) => c.day !== day);
    } else {
      // A day is being added, so the week is not ready to read: back to generating until every day is in.
      await deps.setStatus(themeId, "generating");
    }
  }
  const earlier = saved.filter((c) => c.day < day);

  // Ideas, shared by every child: slots side by side, each carrying on from its earlier days.
  const slots = opts.fill ?? [...plan.slots];
  const chains = await pool(slots, slots.length, async (slot) => {
    const chain = await deps.writeIdeaChain(slot, day, earlier.filter((c) => c.slot === slot));
    chain.ids = await deps.saveIdeas(themeId, chain);
    return chain;
  });
  const textOnly = chains.filter((c) => c.topic.items.length === 0).map((c) => `day ${c.day} ${c.slot}`);
  const firstWithoutPicture = chains
    .filter((c) => firstLayerProblem(c.layers, c.topic.items))
    .map((c) => `day ${c.day} ${c.slot} (${c.topic.title})`);
  const ideasReasked = chains.filter((c) => (c.asked ?? 1) > 1).length;

  const reports = await writeChildCards(opts, deps, themeId, chains, kids, days);

  const built = new Set([...saved.map((c) => c.day), day]);
  if (Array.from({ length: days }, (_, i) => i + 1).every((d) => built.has(d))) await deps.setStatus(themeId, "review");
  return { themeId, ideas: chains.length * 4, textOnly, firstWithoutPicture, ideasReasked, children: reports };
}
