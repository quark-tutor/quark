// Claude sessions on the family's own subscription write the short lessons, the layers and the cards: proven on test
// (docs/author-proof-slice.md), then pointed at the boys' Quark (docs/author-live-slice.md). `author:day` writes into
// test and `author:day:live` into live; the measures' tools run on test only. It runs when Brandon runs it, never on a
// schedule or a hook (Brandon, 1 Dec 2026).
//
//   npm run author:day[:live] -- [--week N --day D] [--days N] [--start YYYY-MM-DD, test only] [--<role> model[:effort]] [--plan]
//     For each day: the lessons, their fact-check, the import; each tile's layers, their fact-check; each child's cards
//     for each tile; the import; the gate. --days crosses into the next week after day 7.
//   npm run author -- compare --week 6 --day 7 [--<role> model[:effort]]
//     A built day's layers and cards written again by sessions from the day's own lessons, checked by code and the gate
//     in memory, beside the API's own cards for that day. Nothing is written to the database.
//   npm run author -- check-api --week 6 --day 7      The chain fact-check on the API's own layers for a built day.
//   npm run author -- pairs --run <compare folder> [--seed n]      Ten blind pairs from a compare run.
//   npm run author -- planted --set <folder> [--check model[:effort]]      A fact-checker on planted errors.
//   npm run author -- gate-cost --week 7 --day 2 [--n 8]      The gate on n built cards at each model and effort, in memory.
//
// Every role's model and effort (set on /parent/writing, changed for one run by --<role>) is printed before
// any session starts (Brandon, 1 Dec 2026: "the # of cards, and the agent model and effort level are controlled by me
// directly when I use the session to create the cards. this includes all models used"). The roles: lessons,
// lesson-check, layers, layer-check, cards (Claude Code sessions on the subscription, scripts/author-session.ts) and
// flag, gate (API calls). The layers and the cards are separate sessions, one tile and one child-and-tile at a time, as
// the API's idea and card calls are, each told what that call is told (core/curation/author-system.ts). The sessions
// touch no database and no key; this script does the import, the item store and the gate. Work folders are outside the
// repository, under C:\Users\BrandonReisen\quark-author, since they hold the children's nicknames.

import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { createClient } from "@supabase/supabase-js";
import type { DaySlot } from "../lib/lenses.ts";
import { sessionSystem } from "../core/curation/author-system.ts";
import {
  apiEstimate,
  cardProblemsText,
  cardsFrom,
  chainFrom,
  daysToWrite,
  EFFORTS,
  modelsFor,
  firstOpenDay,
  gatePerCard,
  lessonProblems,
  lessonVerdict,
  parseSetting,
  pickPairs,
  readChainCheck,
  readCheck,
  readSettings,
  ROLE_ALIASES,
  ROLES,
  seeded,
  settingText,
  SOURCE_TEXT,
  startProblem,
  TILE_WORDS,
  tilePlan,
  type TileAction,
  type FoundFile,
  type LessonFile,
  type PairKey,
  type Role,
  type Setting,
} from "../core/curation/author.ts";
import { cardPrompt, type CardBody, type CardContext } from "../core/curation/cards.ts";
import { gateInMemory, gateSetup, type GateSetup } from "../core/curation/gate-run.ts";
import type { GateCard, PolicyNotes } from "../core/curation/gate.ts";
import { ideasPrompt, topicForDay } from "../core/curation/ideas.ts";
import { nextNeeds, type Draft, type LessonIdea, type Need } from "../core/curation/lessons.ts";
import { lessonCheckData, lessonTileData, makeRoundDeps, usedData, type Found } from "../core/curation/lessons-job.ts";
import type { IdeaChain, IdeaLayer, WeekTopic } from "../core/curation/types.ts";
import { buildDays, prepareWeek, type Prepared, type Writers } from "../core/curation/week-job.ts";
import { addDays, childPlan, nextMonday, pool } from "../core/curation/week.ts";
import { retryOnce } from "../core/content/search.ts";
import { sourceRef } from "../core/content/sources.ts";
import { fetchFromSource } from "../core/content/sync.ts";
import { meteredComplete, type complete, type CompleteOptions } from "../core/model.ts";
import { makeMeter, runRow, type Meter } from "../core/runs.ts";
import { authorAudit, authorThemes, readSaved } from "../core/curation/author-db.ts";
import { readDayCounts } from "../core/curation/cron-job.ts";
import { scrubNames } from "../core/curation/cron.ts";
import { appWorking, dayWords, momentIn, standingLines } from "../core/curation/writing.ts";
import { readWeeks, readWriting } from "../core/curation/writing-db.ts";
import { runSession, signedIn, type SessionRun } from "./author-session.ts";
import { announceTarget } from "./target.ts";

const RUN_LINE = 25; // dollars of API money a run may spend (CLAUDE.md, Stops)
const LESSON_TRIES = 3; // lessons a tile may submit: the first, and two more after a drop
const CARD_SESSIONS_AT_ONCE = 4;
const REPO = resolve(".").replace(/\\/g, "/");
const FIND = `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON ${REPO}/scripts/author-find.mts`;
const READ_AND_DO = "Read task.md in your working folder and do what it says, as your instructions set out.";
const FILE_TOOLS = ["Read", "Write", "Glob", "Grep"];

const target = announceTarget();

const { values: args, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    week: { type: "string" },
    day: { type: "string" },
    days: { type: "string" },
    start: { type: "string" },
    plan: { type: "boolean", default: false },
    dir: { type: "string", default: "C:/Users/BrandonReisen/quark-author" },
    run: { type: "string" },
    set: { type: "string" },
    seed: { type: "string" },
    check: { type: "string" },
    n: { type: "string" },
    ...Object.fromEntries([...ROLES, ...Object.keys(ROLE_ALIASES)].map((r) => [r, { type: "string" as const }])),
  },
});
const command = positionals[0] ?? "day";
// Live runs only `day`, into the boys' Quark; the measures' tools stay on test (docs/author-live-slice.md, stop 1).
if (target === "live" && command !== "day") throw new Error(`"${command}" runs on test only: npm run author -- ${command}.`);
if (target === "live") console.log("THIS WRITES INTO THE BOYS' QUARK, THE LIVE COPY. Nothing reaches them until a guardian taps Looks good.");
const ROOT = target === "live" ? join(args.dir!, "live") : args.dir!;

const readJson = <T,>(path: string): T | null => {
  try {
    return JSON.parse(readFileSync(path, "utf8")) as T;
  } catch {
    return null;
  }
};
const write = (path: string, text: string) => writeFileSync(path, text.endsWith("\n") ? text : `${text}\n`);
const stamp = () => new Date().toLocaleString("sv-SE", { timeZone: "Pacific/Honolulu" }).replace(" ", "-").replace(/:/g, "").slice(0, 15);
const log = (s: string) => console.log(s);

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error(`Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in ${target === "live" ? ".env.live.local" : ".env.local"}.`);
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

// What a run does: the settings a guardian saved on /parent/writing for this copy of Quark (or the starting values),
// then this run's own changes (--<role> model[:effort], --days N).
const given = args as unknown as Record<string, string | undefined>;
const overrides: Partial<Record<Role, string>> = {};
for (const r of ROLES) if (given[r]) overrides[r] = given[r];
for (const [alias, r] of Object.entries(ROLE_ALIASES)) if (given[alias] && !overrides[r]) overrides[r] = given[alias];
const families = (await db.from("families").select("id")).data ?? [];
if (families.length !== 1) throw new Error(`Expected one family, found ${families.length}.`);
const FAMILY = families[0].id as string;
const settings = readSettings(await readSaved(db, FAMILY), overrides, args.days);
const roles = settings.roles;

function printRoles(only?: Role[]) {
  log("Every model this run uses, and where each was set:");
  for (const role of only ?? ROLES) log(`  ${role.padEnd(12)} ${settingText(roles[role]).padEnd(34)} (${SOURCE_TEXT[settings.from[role]]})`);
}

// An API role's calls: on its own model and effort, counted on its own meter.
function roleComplete(s: Setting, meter: Meter): typeof complete {
  const metered = meteredComplete(meter) as (o: CompleteOptions) => Promise<unknown>;
  return ((o: CompleteOptions) => metered({ ...o, model: s.model, ...(s.effort === "default" ? {} : { effort: s.effort }) })) as typeof complete;
}
async function roleGate(familyId: string): Promise<GateSetup> {
  const setup = await gateSetup(db, familyId);
  return { ...setup, model: roles.gate.model };
}

// --- The account, before any session starts (Brandon, 1 Dec 2026, at go) ---

function account() {
  const a = signedIn();
  log(`Claude account: ${a.email}${a.org ? ` (${a.org})` : ""}, plan ${a.plan}, signed in through ${a.method}.`);
  if (a.method !== "claude.ai") throw new Error("The sessions run on the subscription only: sign in to Claude Code with the claude.ai account, not an API key.");
}

// --- The record of a run ---

type Run = {
  command: string;
  started: string;
  folder: string;
  roles: Record<Role, Setting>;
  sessions: SessionRun[];
  lessons: Record<string, unknown>[];
  days: Record<string, unknown>[];
  day: Record<string, unknown>;
  api: { flags: number; gate: number };
  ended?: string;
  stopped?: string;
};

function sessionLine(s: SessionRun): string {
  const u = s.usage;
  return `  ${s.label}: ${s.model}${s.effort === "default" ? "" : ` at ${s.effort}`}, ${Math.round(s.seconds / 6) / 10} min, ${s.turns} turns, ${u.input + u.cacheRead + u.cacheWrite} in (${u.cacheRead} cached), ${u.output} out, $${s.price.toFixed(2)} at API prices, ${s.billing === "none" ? "subscription" : s.billing}; ${s.outcome}${s.asked ? `; ASKED ${s.asked}` : ""}${s.denied.length ? `; ${s.denied.length} refused` : ""}`;
}

async function session(r: Run, input: Parameters<typeof runSession>[0]): Promise<SessionRun> {
  log(`Session ${input.label} (${input.setting.model}${input.setting.effort === "default" ? "" : `, ${input.setting.effort}`})…`);
  const s = await runSession(input);
  r.sessions.push(s);
  log(sessionLine(s));
  write(join(r.folder, "run.json"), JSON.stringify(r, null, 2));
  return s;
}

// --- The lessons ---

type TileState = {
  need: Need;
  rewritten: boolean;
  submitted: number;
  tries: { round: number; title: string; outcome: string }[];
  kept: { lesson: LessonFile; items: Found[] } | null;
  givenUp: string | null;
};

const articleOf = (dir: string): { title: string; url: string; text: string } | null => {
  const path = join(dir, "article.txt");
  if (!existsSync(path)) return null;
  const all = readFileSync(path, "utf8");
  const at = all.indexOf("\n\n");
  const head = all.slice(0, at);
  return { title: head.match(/"(.*)" \(/)?.[1] ?? "", url: head.match(/\((https?:[^)]+)\)/)?.[1] ?? "", text: all.slice(at + 2).trim() };
};

async function lessonsStage(r: Run, label: string, p: Prepared, needs: Need[], deps: ReturnType<typeof makeRoundDeps>) {
  const dir = join(r.folder, `${label}-lessons`);
  mkdirSync(dir, { recursive: true });
  const ctx = await deps.context();
  const task = [
    `# Short lessons for day ${needs[0].day} of week ${p.week}`,
    "",
    `Write one lesson for each of these ${needs.length} tiles: ${needs.map((n) => n.slot).join(", ")}.`,
    "",
    ...needs.flatMap((n) => [`## ${n.slot}`, "", ...lessonTileData(n, ctx, []), ""]),
    "## For every tile",
    "",
    ...usedData(ctx),
    "",
    "## The command",
    "",
    `\`${FIND} idea-<tile>-<n>.json\``,
    "",
    "It is the only command you may run, exactly as written, with the name of one idea file in this folder.",
  ];
  write(join(dir, "task.md"), task.join("\n"));
  const tiles = new Map<DaySlot, TileState>(needs.map((n) => [n.slot, { need: n, rewritten: false, submitted: 1, tries: [], kept: null, givenUp: null }]));
  const system = sessionSystem("lessons");
  const tools = [...FILE_TOOLS, "Bash"];
  const allow = [`Bash(${FIND}:*)`];
  let author = await session(r, { label: `${label}-lessons-1`, cwd: dir, logDir: join(r.folder, "sessions"), system, prompt: READ_AND_DO, setting: roles.lessons, tools, allow });

  for (let round = 1; round <= 2 * LESSON_TRIES; round++) {
    const pending = [...tiles.values()].filter((t) => !t.kept && !t.givenUp);
    if (pending.length === 0) break;
    const messages: string[] = [];
    const codeProblems = new Map<DaySlot, string[]>();
    const files = new Map<DaySlot, { lesson: LessonFile; found: FoundFile; foundDir: string }>();
    for (const t of pending) {
      const slot = t.need.slot;
      const lesson = readJson<LessonFile>(join(dir, `lesson-${slot}.json`));
      const foundDir = lesson?.found ? join(dir, lesson.found.replace(/[^a-z0-9-]/gi, "")) : "";
      const found = foundDir ? readJson<FoundFile>(join(foundDir, "found.json")) : null;
      const problems = lesson ? lessonProblems(lesson, slot, found, ctx.used) : [`there is no readable lesson-${slot}.json`];
      if (problems.length) codeProblems.set(slot, problems);
      else files.set(slot, { lesson: lesson!, found: found!, foundDir });
    }

    // The fact-check: a fresh session, given each lesson, its article, its chosen items' records and pictures, and the
    // earlier titles that share a word with it: the same words the app's checker is given (lesson-check.md, as it is).
    const verdicts = new Map<DaySlot, ReturnType<typeof lessonVerdict> | null>();
    if (files.size) {
      const cdir = join(r.folder, `${label}-check-lessons-${round}`);
      mkdirSync(cdir, { recursive: true });
      const list: string[] = [];
      for (const [slot, f] of files) {
        const article = articleOf(f.foundDir)!;
        const items = f.lesson.use.map((n) => f.found.candidates.find((c) => c.n === n)!);
        const pictures: string[] = [];
        items.forEach((c, i) => {
          if (c.image) {
            const name = `item-${slot}-${i + 1}${c.image.slice(c.image.lastIndexOf("."))}`;
            copyFileSync(join(f.foundDir, c.image), join(cdir, name));
            pictures.push(name);
          }
        });
        const data = lessonCheckData(f.lesson, items.map((c) => ({ image: c.image ? ({} as never) : undefined, record: c.record })), article, ctx.used);
        write(join(cdir, `lesson-${slot}.md`), [pictures.length ? `The pictures: ${pictures.join(", ")} (open each with Read).` : "No pictures: the items are recordings.", "", data].join("\n"));
        list.push(`- lesson-${slot}.md (a lesson): write check-${slot}.json`);
      }
      write(join(cdir, "task.md"), ["# Lessons to check", "", ...list].join("\n"));
      await session(r, { label: `${label}-check-lessons-${round}`, cwd: cdir, logDir: join(r.folder, "sessions"), system: sessionSystem("check"), prompt: READ_AND_DO, setting: roles["lesson-check"], tools: FILE_TOOLS });
      for (const slot of files.keys()) {
        const c = readCheck(readJson(join(cdir, `check-${slot}.json`)));
        verdicts.set(slot, c ? lessonVerdict(c) : null);
      }
    }

    for (const t of pending) {
      const slot = t.need.slot;
      const f = files.get(slot);
      const title = f?.lesson.title ?? readJson<LessonFile>(join(dir, `lesson-${slot}.json`))?.title ?? "(no lesson)";
      let outcome: { fix: string[] } | { drop: string } | "kept" | "recheck";
      const code = codeProblems.get(slot);
      const v = verdicts.get(slot);
      if (code) outcome = { fix: code.map((x) => `Code check: ${x}`) };
      else if (v === null || v === undefined) outcome = "recheck";
      else if (v.kind === "drop") outcome = { drop: v.why };
      else if (v.kind === "fix") outcome = { fix: v.problems };
      else {
        // Stored and flagged as content:fetch does; a flagged first item means another idea, as the app's writer does.
        const kept: Found[] = [];
        let flagged = false;
        for (const [i, n] of f!.lesson.use.entries()) {
          const c = f!.found.candidates.find((x) => x.n === n)!;
          const ref = sourceRef(c.url);
          const item = await retryOnce(() => fetchFromSource(ref, {}));
          const found: Found = { n: c.n, url: c.url, type: c.type, title: c.title, license: c.license, ref, item, record: c.record };
          if (await deps.store(found)) kept.push(found);
          else if (i === 0) flagged = true;
          if (flagged) break;
        }
        outcome = flagged ? { drop: "its item was flagged for a parent to look at" } : "kept";
        if (!flagged) t.kept = { lesson: f!.lesson, items: kept };
      }
      if (outcome === "recheck") {
        t.tries.push({ round, title, outcome: "the checker wrote no verdict; checked again" });
        continue;
      }
      if (outcome === "kept") {
        t.tries.push({ round, title, outcome: "kept" });
        continue;
      }
      if ("fix" in outcome && !t.rewritten) {
        t.rewritten = true;
        t.tries.push({ round, title, outcome: `sent back: ${outcome.fix.join("; ")}` });
        messages.push(`lesson-${slot}.json ("${title}") has these problems. Write it again without them, under the same name, from the same found folder:\n${outcome.fix.map((x) => `- ${x}`).join("\n")}`);
        continue;
      }
      const why = "drop" in outcome ? outcome.drop : `still not right after one rewrite: ${outcome.fix.join("; ")}`;
      t.tries.push({ round, title, outcome: `dropped: ${why}` });
      if (t.submitted >= LESSON_TRIES) {
        t.givenUp = `no lesson kept after ${t.submitted} lessons`;
        continue;
      }
      t.submitted += 1;
      t.rewritten = false;
      messages.push(`lesson-${slot}.json ("${title}") was dropped: ${why}. Try a new idea for the ${slot} tile, from step 1, and write the new lesson as lesson-${slot}.json.`);
    }
    if (messages.length) {
      author = await session(r, { label: `${label}-lessons-${round + 1}`, cwd: dir, logDir: join(r.folder, "sessions"), system, prompt: messages.join("\n\n"), setting: roles.lessons, tools, allow, resume: author.sessionId });
    }
  }

  // The kept lessons, saved as the app's writer saves its own, under session/… keys.
  const articles = new Map<DaySlot, string>();
  for (const t of tiles.values()) {
    const finds = (existsSync(join(dir, "finds.jsonl")) ? readFileSync(join(dir, "finds.jsonl"), "utf8").trim().split("\n").filter(Boolean) : []).map((l) => JSON.parse(l) as { tile: string; title: string; article: string | null; candidates: number });
    const row: Record<string, unknown> = { label, tile: t.need.slot, day: t.need.day, date: t.need.date, finds: finds.filter((f) => f.tile === t.need.slot), tries: t.tries, givenUp: t.givenUp };
    if (t.kept) {
      const l = t.kept.lesson;
      const draft: Draft = { use: l.use, title: l.title, subject: l.subject, summary_2_3: l.summary_2_3, summary_4_5: l.summary_4_5, parent_note: l.parent_note };
      row.key = await deps.save({ need: t.need, idea: l.idea as unknown as LessonIdea, draft, items: t.kept.items, reference: { title: "", url: "", text: "" } });
      row.title = l.title;
      row.items = t.kept.items.map((c) => c.url);
      const a = articleOf(join(dir, l.found));
      if (a) articles.set(t.need.slot, `"${a.title}":\n\n${a.text}`);
      log(`  ${t.need.slot}: kept "${l.title}" as session/${String(row.key)}`);
    } else log(`  ${t.need.slot}: no lesson kept (${t.givenUp ?? "the run ended"})`);
    r.lessons.push(row);
  }
  return articles;
}

// --- The layers: one session a tile, as the API's idea call is one call a tile ---

type DayInput = {
  p: Prepared;
  day: number;
  topics: Map<DaySlot, WeekTopic>;
  articles: Map<DaySlot, string>; // the article a session lesson was written from, where there is one
};

function chainText(slot: DaySlot, topic: WeekTopic, layers: IdeaLayer[], article: string | undefined): string {
  const items = new Map(topic.items.map((i) => [i.id, i]));
  return [
    `# The layers for the ${slot} tile`,
    "",
    `The lesson: ${topic.title} (${topic.subject})`,
    `Summary for the younger child (grades 2-3): ${topic.younger}`,
    `Summary for the older child (grades 4-5): ${topic.older}`,
    topic.items.length ? `Its items: ${topic.items.map((i) => `${i.type} "${i.title}"${i.creator ? `, ${i.creator}` : ""}${i.description ? `. ${i.description}` : ""}`).join("; ")}` : "No items.",
    "",
    ...(article ? ["The Wikipedia article the lesson was written from:", "", article, ""] : ["No article is kept for this lesson: read the layers against its summaries and items, and what is well established."]),
    "",
    "The chain:",
    ...layers.flatMap((l) => {
      const item = l.content_item_id ? items.get(l.content_item_id) : undefined;
      return [
        `Layer ${l.layer}, "${l.title}"`,
        `  Statement: ${l.statement}`,
        `  Question: ${l.question}`,
        `  Accepted answers: ${l.answer_key.accept.join("; ") || "(none: a question to talk about)"}`,
        `  Rubric: ${l.answer_key.rubric}`,
        item ? `  With it: ${item.type} "${item.title}"` : "  No item with it.",
      ];
    }),
  ].join("\n");
}

async function layersStage(r: Run, input: DayInput, label: string): Promise<{ chains: Map<DaySlot, IdeaLayer[]>; dropped: Map<DaySlot, string>; notes: string[] }> {
  const { p, day, topics } = input;
  const slots = [...topics.keys()];
  const system = sessionSystem("layers");
  const dirOf = (slot: DaySlot) => join(r.folder, `${label}-layers-${slot}`);
  const sessions = new Map<DaySlot, string>();
  await Promise.all(
    slots.map(async (slot) => {
      mkdirSync(dirOf(slot), { recursive: true });
      // ideasPrompt()'s own words, as the idea call is given them. A short lesson is one day, so no earlier chain is on
      // its topic; a thread's topic would need the week's saved chains here.
      write(join(dirOf(slot), "task.md"), [`# The ${slot} tile, day ${day} of week ${p.week}: write chain.json`, "", ideasPrompt(p.plan, slot, day, [])].join("\n"));
      const s = await session(r, { label: `${label}-layers-${slot}-1`, cwd: dirOf(slot), logDir: join(r.folder, "sessions"), system, prompt: READ_AND_DO, setting: roles.layers, tools: FILE_TOOLS });
      sessions.set(slot, s.sessionId);
    }),
  );

  const rewritten = new Set<DaySlot>();
  const clean = new Set<DaySlot>();
  const dropped = new Map<DaySlot, string>();
  const notes: string[] = [];
  const chains = new Map<DaySlot, IdeaLayer[]>();
  for (let round = 1; round <= 3; round++) {
    const problems = new Map<DaySlot, string[]>();
    for (const slot of slots) {
      if (dropped.has(slot) || clean.has(slot)) continue;
      const res = chainFrom(readJson(join(dirOf(slot), "chain.json")), topics.get(slot)!.items);
      if (res.layers) chains.set(slot, res.layers);
      else chains.delete(slot);
      if (res.problems.length) problems.set(slot, res.problems.map((x) => `Code check: ${x}`));
    }
    // The fact-check, by ideas.md's own rule (session-check.md), on every chain not yet found clean.
    const toCheck = slots.filter((s) => chains.has(s) && !clean.has(s) && !dropped.has(s) && !problems.has(s));
    if (toCheck.length) {
      const cdir = join(r.folder, `${label}-check-layers-${round}`);
      mkdirSync(cdir, { recursive: true });
      for (const slot of toCheck) write(join(cdir, `chain-${slot}.md`), chainText(slot, topics.get(slot)!, chains.get(slot)!, input.articles.get(slot)));
      write(join(cdir, "task.md"), ["# Idea chains to check", "", ...toCheck.map((s) => `- chain-${s}.md (an idea chain): write check-${s}.json`)].join("\n"));
      await session(r, { label: `${label}-check-layers-${round}`, cwd: cdir, logDir: join(r.folder, "sessions"), system: sessionSystem("check"), prompt: READ_AND_DO, setting: roles["layer-check"], tools: FILE_TOOLS });
      for (const slot of toCheck) {
        const c = readChainCheck(readJson(join(cdir, `check-${slot}.json`)));
        if (!c) notes.push(`round ${round}: the checker wrote no verdict on the ${slot} chain`);
        else if (c.unsupported.length) problems.set(slot, c.unsupported.map((u) => `Named by the fact-check (layer ${u.layer}): ${u.claim} (${u.why})`));
        else clean.add(slot);
      }
    }
    const back: DaySlot[] = [];
    for (const [slot, list] of problems) {
      if (!rewritten.has(slot)) {
        rewritten.add(slot);
        back.push(slot);
        notes.push(`round ${round}: the ${slot} layers sent back: ${list.join("; ")}`);
      } else {
        dropped.set(slot, `still named after one rewrite: ${list.join("; ")}`);
        notes.push(`round ${round}: the ${slot} layers not imported: ${list.join("; ")}`);
      }
    }
    if (back.length === 0 && slots.every((s) => clean.has(s) || dropped.has(s))) break;
    if (round === 3) break;
    await Promise.all(
      back.map((slot) =>
        session(r, {
          label: `${label}-layers-${slot}-2`,
          cwd: dirOf(slot),
          logDir: join(r.folder, "sessions"),
          system,
          prompt: `chain.json has these problems. Write it again without them, under the same name:\n${problems.get(slot)!.map((x) => `- ${x}`).join("\n")}`,
          setting: roles.layers,
          tools: FILE_TOOLS,
          resume: sessions.get(slot),
        }),
      ),
    );
  }
  for (const slot of slots) {
    if (dropped.has(slot)) continue;
    if (!chains.has(slot)) dropped.set(slot, "no chain that passes the build's checks");
    else if (!clean.has(slot)) dropped.set(slot, "the fact-check never found this chain clean");
  }
  for (const s of dropped.keys()) chains.delete(s);
  return { chains, dropped, notes };
}

// --- The cards: one session a child and tile, as the API's card call is, given cardPrompt()'s own words ---

const nick = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

async function cardsStage(r: Run, input: DayInput, chains: Map<DaySlot, IdeaLayer[]>, label: string): Promise<{ cards: Map<string, { cards: CardBody[]; problems: string[][] }>; dropped: Map<DaySlot, string>; notes: string[] }> {
  const { p, day, topics } = input;
  const system = sessionSystem("cards");
  const plans = new Map(p.children.map((k) => [k.id, childPlan(p.week, k, 7)]));
  const jobs = [...chains].flatMap(([slot, layers]) => p.children.map((child) => ({ slot, layers, child, dir: join(r.folder, `${label}-cards-${slot}-${nick(child.nickname)}`) })));
  const ids = new Map<string, string>();
  await pool(jobs, CARD_SESSIONS_AT_ONCE, async (j) => {
    mkdirSync(j.dir, { recursive: true });
    const topic = topics.get(j.slot)!;
    const at = `${day}:${j.slot}`;
    const plan = plans.get(j.child.id)!;
    const ctx: CardContext = {
      child: j.child,
      chain: { day, slot: j.slot, topic, layers: j.layers } as IdeaChain,
      lens: plan.lensOf.get(at)!,
      door: plan.doors.get(at) ?? null,
      statement: p.statement,
      learns: p.learns,
      perspective: topic.perspective,
      valuesPoints: topic.valuesPoints.map((n) => ({ number: n, name: p.pointNames.get(n) ?? `point ${n}` })),
    };
    write(join(j.dir, "task.md"), [`# ${j.child.nickname}'s cards for the ${j.slot} tile, day ${day}: write cards.json`, "", cardPrompt(ctx)].join("\n"));
    const s = await session(r, { label: `${label}-cards-${j.slot}-${nick(j.child.nickname)}-1`, cwd: j.dir, logDir: join(r.folder, "sessions"), system, prompt: READ_AND_DO, setting: roles.cards, tools: FILE_TOOLS });
    ids.set(j.dir, s.sessionId);
  });

  // One rewrite for the code checks, as the API's build asks once more; after it, cards still failing a check are
  // saved held back, as the build saves them. A file that is still not four cards leaves its tile out.
  const notes: string[] = [];
  const back = jobs.filter((j) => cardProblemsText(cardsFrom(readJson(join(j.dir, "cards.json")), j.layers)).length);
  await pool(back, CARD_SESSIONS_AT_ONCE, async (j) => {
    const text = cardProblemsText(cardsFrom(readJson(join(j.dir, "cards.json")), j.layers));
    notes.push(`${j.slot}, ${j.child.nickname}: sent back: ${text.join("; ")}`);
    await session(r, { label: `${label}-cards-${j.slot}-${nick(j.child.nickname)}-2`, cwd: j.dir, logDir: join(r.folder, "sessions"), system, prompt: `cards.json has these problems. Write all four cards again and fix them:\n${text.map((x) => `- ${x}`).join("\n")}`, setting: roles.cards, tools: FILE_TOOLS, resume: ids.get(j.dir) });
  });
  const cards = new Map<string, { cards: CardBody[]; problems: string[][] }>();
  const dropped = new Map<DaySlot, string>();
  for (const j of jobs) {
    const res = cardsFrom(readJson(join(j.dir, "cards.json")), j.layers);
    if (res.cards) cards.set(`${j.slot}:${j.child.id}`, { cards: res.cards, problems: res.problems });
    else dropped.set(j.slot, `${j.child.nickname}'s cards: ${res.whole}`);
  }
  for (const at of [...cards.keys()]) if (dropped.has(at.split(":")[0] as DaySlot)) cards.delete(at);
  return { cards, dropped, notes };
}

// --- Commands ---

function newRun(name: string): Run {
  const folder = join(ROOT, `${stamp()}-${name}`);
  mkdirSync(join(folder, "sessions"), { recursive: true });
  log(`Work folder: ${folder}`);
  return { command: process.argv.slice(2).join(" "), started: new Date().toISOString(), folder, roles, sessions: [], lessons: [], days: [], day: {}, api: { flags: 0, gate: 0 } };
}

function finish(r: Run) {
  r.ended = new Date().toISOString();
  write(join(r.folder, "run.json"), JSON.stringify(r, null, 2));
  const price = r.sessions.reduce((n, s) => n + s.price, 0);
  const minutes = Math.round((Date.parse(r.ended) - Date.parse(r.started)) / 6000) / 10;
  log(`\nThe sessions:`);
  for (const s of r.sessions) log(sessionLine(s));
  log(`In all: ${r.sessions.length} sessions, ${minutes} minutes, $${price.toFixed(2)} at API prices on the subscription; questions asked: ${r.sessions.reduce((n, s) => n + s.asked, 0)}.`);
  log(`API money: item flags $${r.api.flags.toFixed(2)}, the gate $${r.api.gate.toFixed(2)}.`);
  log(`Record: ${join(r.folder, "run.json")}`);
}

// The day command (docs/author-live-slice.md): it says what it will do before it does it, writes only what is missing,
// in order, and leaves the coming week to the app while the app works on it. Its days land in review like the Sunday
// build's, and a guardian's tap makes a week live (rule 5).
const closedWeek = (s: string | null) => s === "live" || s === "done";
const tileList = (tiles: { slot: DaySlot; action: TileAction }[]) => tiles.map((t) => `${t.slot} (${TILE_WORDS[t.action]})`).join("; ");
const round = (n: number) => Math.round(n * 100) / 100;

async function dayCommand() {
  const family = (await db.from("families").select("id, timezone").single()).data as { id: string; timezone: string } | null;
  if (!family) throw new Error("No family on this copy of Quark.");
  const now = momentIn(family.timezone);
  if (target === "live" && args.start) throw new Error("--start is for test only: on live, every week has its own dates.");
  const asked = args.week !== undefined || args.day !== undefined;
  const week = Number(args.week);
  const day = Number(args.day);
  if (asked && (!Number.isInteger(week) || !Number.isInteger(day) || day < 1 || day > 7)) throw new Error("Give --week N and --day D together (D from 1 to 7), or neither to start at the first day not written.");

  const time = `${Math.floor(now.minutes / 60) % 12 || 12}:${String(now.minutes % 60).padStart(2, "0")} ${now.minutes < 720 ? "am" : "pm"}`;
  log(`Today: ${dayWords(now.date)}, ${time} (${family.timezone}).`);
  const standing = standingLines(await readWriting(db, family));
  log("Where the writing stands:");
  for (const line of [standing.ahead, standing.next, standing.deadline]) if (line) log(`  ${line}`);

  // Where it starts: the first day not written, or --week and --day (refused out of order, in a begun or a live week).
  let start: { week: number; day: number; start: string };
  if (asked && target === "test" && args.start) {
    start = { week, day, start: args.start }; // test only: a week placed by hand, as the proof did
  } else {
    const { weeks } = await readWeeks(db, family, now, { lessonsFor: "none", upTo: asked ? week : 0 });
    if (asked) {
      const problem = startProblem(weeks, now.date, { week, day });
      if (problem) throw new Error(problem);
      start = { week, day, start: weeks.find((w) => w.week === week)!.start };
    } else {
      const open = firstOpenDay(weeks, now.date);
      if (!open) throw new Error("Every week not begun is written, as far as this copy plans.");
      start = open;
    }
  }
  const days = daysToWrite(start.week, start.day, start.start, settings.days);
  const { weeks, childIds } = await readWeeks(db, family, now, { lessonsFor: "none", upTo: days.at(-1)!.week });

  // What each day gets.
  const prepared = new Map<number, Prepared>();
  const prep = async (d: { week: number; start: string }) => {
    if (!prepared.has(d.week)) prepared.set(d.week, await prepareWeek(db, { week: d.week, start: d.start }));
    return prepared.get(d.week)!;
  };
  type Planned = { week: number; day: number; start: string; date: string; leave: string | null; tiles: { slot: DaySlot; action: TileAction }[] };
  const planned: Planned[] = [];
  for (const d of days) {
    const date = addDays(d.start, d.day - 1);
    const w = weeks.find((x) => x.week === d.week);
    if (w && closedWeek(w.status)) {
      planned.push({ ...d, date, leave: `left alone: week ${d.week} is live`, tiles: [] });
      continue;
    }
    if (w && w.days[d.day - 1] === "written") {
      planned.push({ ...d, date, leave: "left alone: already written", tiles: [] });
      continue;
    }
    const p = await prep(d);
    const gaps = new Set(p.gaps.filter((g) => g.day === d.day).map((g) => g.slot));
    planned.push({ ...d, date, leave: null, tiles: tilePlan(p.plan.slots, w?.counts.get(d.day)?.tiles, gaps, childIds) });
  }
  const toWrite = planned.flatMap((x) => x.tiles.filter((t) => t.action !== "keep"));
  const lessons = toWrite.filter((t) => t.action === "write").length;
  const kept = toWrite.filter((t) => t.action === "from-lesson" || t.action === "rewrite").length;
  const cards = toWrite.length * 4 * childIds.length;
  log(`\nThis run writes ${days.length === 1 ? "1 day" : `${days.length} days`} (${SOURCE_TEXT[settings.daysFrom]}), ${asked ? `from week ${start.week} day ${start.day}` : "from the first day not written"}:`);
  for (const x of planned) log(`  Week ${x.week} day ${x.day}, ${dayWords(x.date)}: ${x.leave ?? tileList(x.tiles)}.`);
  log(`In all: ${lessons} short ${lessons === 1 ? "lesson" : "lessons"} to write and ${kept} kept; ${toWrite.length} ${toWrite.length === 1 ? "tile" : "tiles"} of layers; ${cards} cards for ${childIds.length} children.`);
  log(`API money, about $${apiEstimate(cards, lessons, roles.gate, roles.flag).toFixed(2)}: the gate on ${cards} cards at about $${gatePerCard(roles.gate).toFixed(4)} each (${settingText(roles.gate)}) and the item flags on ${lessons} new ${lessons === 1 ? "lesson" : "lessons"} (${settingText(roles.flag)}). A run stops before its next day once past $${RUN_LINE}.`);
  printRoles();
  account();

  // The coming week is the app's while it works on it (stop 1, question 2).
  const coming = nextMonday(now.date);
  const busy = async (d: { week: number; start: string }) => (d.start === coming ? appWorking(coming, (await prep(d)).gaps.length > 0, momentIn(family.timezone)) : null);
  const firstWrite = planned.find((x) => !x.leave);
  const refuse = firstWrite ? await busy(firstWrite) : null;
  if (refuse) throw new Error(`Week ${firstWrite!.week} is the app's right now: ${refuse}. Write the week after it, or come back after 10:30 pm.`);
  if (!firstWrite) return log("Nothing to write: every day asked for is written or live. No session started, nothing spent.");
  if (args.plan) return log("--plan: no session started, nothing written, nothing spent.");

  const plan = signedIn().plan;
  const r = newRun(`week${start.week}-day${start.day}${days.length > 1 ? `-${days.length}days` : ""}`);
  const startedRow = await authorAudit(db, family.id, { outcome: "started", days: planned.filter((x) => !x.leave).map(({ week, day, date }) => ({ week, day, date })), plan });
  const wrote: { week: number; day: number; date: string }[] = [];
  // Every week the command writes into is recorded as its own (a theme row), whoever made the theme, so the Sunday build
  // and the app's lesson writer carry it on (stop 1, question 1).
  const recorded = await authorThemes(db, family.id);
  const record = async (id: string, wk: number) => {
    if (recorded.has(id)) return;
    recorded.add(id);
    await authorAudit(db, family.id, { outcome: "theme", started: startedRow, theme: id, week: wk });
  };
  const counts = { lessons: 0, tiles: 0, cards: 0, passed: 0, held_back: 0 };
  let stopped: string | null = null;
  try {
    for (const x of planned) {
      if (x.leave) {
        log(`\n== Week ${x.week}, day ${x.day} (${x.date}): ${x.leave}.`);
        continue;
      }
      const label = `w${x.week}d${x.day}`;
      log(`\n== Week ${x.week}, day ${x.day} (${x.date})`);
      const working = await busy(x);
      if (working) {
        stopped = `stopped before week ${x.week} day ${x.day}: ${working}`;
        break;
      }
      // The day as it is now: another run, or the app, may have written some of it since the plan was read.
      const p0 = await prepareWeek(db, { week: x.week, start: x.start });
      const theme0 = p0.existing;
      const now0 = theme0 ? (await readDayCounts(db, theme0.id, theme0.week_start)).get(x.day) : undefined;
      const tiles0 = tilePlan(p0.plan.slots, now0?.tiles, new Set(p0.gaps.filter((g) => g.day === x.day).map((g) => g.slot)), childIds).filter((t) => t.action !== "keep");
      if (tiles0.length === 0) {
        log("  Already written: left alone.");
        continue;
      }

      const flagMeter = makeMeter();
      const deps = makeRoundDeps(db, { complete: roleComplete(roles.flag, flagMeter), meter: flagMeter }, { prefix: "session" });
      const wanted = new Set(tiles0.map((t) => t.slot));
      const needs = nextNeeds(p0.gaps.filter((g) => g.day === x.day && wanted.has(g.slot)), p0.start, await deps.takenHolidays(p0.family.id, x.week));
      const articles = needs.length ? await lessonsStage(r, label, p0, needs, deps) : new Map<DaySlot, string>();
      await deps.recordRun(p0.family.id, x.week, true);
      r.api.flags += runRow("lessons", flagMeter.usage(), { ok: true, startedAt: new Date() }).cost ?? 0;
      counts.lessons += articles.size;

      const p = await prepareWeek(db, { week: x.week, start: p0.start });
      const stillGaps = new Set(p.gaps.filter((g) => g.day === x.day && wanted.has(g.slot)).map((g) => g.slot));
      const topics = new Map<DaySlot, WeekTopic>();
      for (const t of tiles0) if (!stillGaps.has(t.slot)) topics.set(t.slot, topicForDay(p.plan, t.slot, x.day));
      const row: Record<string, unknown> = { label, week: x.week, day: x.day, tiles: [...topics.keys()], kept: [] as DaySlot[], dropped: [], notes: [] };
      r.days.push(row);
      if (topics.size) {
        const input: DayInput = { p, day: x.day, topics, articles };
        const layers = await layersStage(r, input, label);
        const cardsOut = await cardsStage(r, input, layers.chains, label);
        const keep = [...layers.chains.keys()].filter((s) => !cardsOut.dropped.has(s));
        Object.assign(row, { kept: keep, dropped: [...layers.dropped, ...cardsOut.dropped].map(([slot, why]) => ({ slot, why })), notes: [...layers.notes, ...cardsOut.notes] });
        if (keep.length) {
          // The import: the build's own path, with the sessions' checked layers and cards as its two writers, into only
          // the tiles they wrote (fill), so the day's whole tiles stay as they are.
          const writers: Writers = {
            writeIdeaChain: async (slot, dd) => ({ day: dd, slot, topic: topics.get(slot)!, layers: layers.chains.get(slot)!, asked: 1 }) as IdeaChain,
            writeCards: async (ctx) => {
              const c = cardsOut.cards.get(`${ctx.chain.slot}:${ctx.child.id}`)!;
              return { cards: c.cards, asked: 1, problems: c.problems };
            },
          };
          const gateMeter = makeMeter();
          const built = await buildDays(p, { day: x.day }, {
            complete: roleComplete(roles.gate, gateMeter),
            meter: gateMeter,
            gate: await roleGate(p.family.id),
            pendingOnly: true,
            fill: keep,
            writers,
            // A week this command starts is carried on by the Sunday build and the app's lesson writer (stop 1, question 1).
            onTheme: (id) => record(id, x.week),
          });
          r.api.gate += runRow("week:build", gateMeter.usage(), { ok: true, startedAt: new Date() }).cost ?? 0;
          await record(built.report.themeId, x.week);
          const g = built.gate;
          const n = built.report.children.reduce((a, c) => a + c.cards, 0);
          Object.assign(row, { theme: built.report.themeId, cards: n, heldByChecks: built.report.children.flatMap((c) => c.heldBack), gate: g && { passed: g.passed, byCode: g.blockedByCode, byModel: g.blockedByModel, pending: g.pending, heldBack: g.heldBack }, gateError: built.gateError });
          counts.tiles += keep.length;
          counts.cards += n;
          counts.passed += g?.passed ?? 0;
          counts.held_back += g ? g.blockedByCode + g.blockedByModel : 0;
          wrote.push({ week: x.week, day: x.day, date: x.date });
          log(`  Imported ${keep.join(", ")}: ${n} cards; held back by the card checks ${built.report.children.reduce((a, c) => a + c.heldBack.length, 0)}; the gate passed ${g?.passed ?? "?"}, held back ${g ? g.blockedByCode + g.blockedByModel : "?"}, left pending ${g?.pending ?? "?"}.`);
        }
        const left = [...topics.keys()].filter((s) => !keep.includes(s));
        if (left.length) log(`  Not written this run: ${left.join(", ")} (their checks did not pass; the next run or Sunday's build writes them).`);
      }
      write(join(r.folder, "run.json"), JSON.stringify(r, null, 2));
      // A tile with no lesson leaves a gap: writing on past it would put each later lesson one day early (stop 1, 4).
      if (stillGaps.size) {
        stopped = `stopped after week ${x.week} day ${x.day}: its ${[...stillGaps].join(" and ")} ${stillGaps.size === 1 ? "tile has" : "tiles have"} no lesson, and the days after it are not written, because a tile's next lesson lands on its earliest open day`;
        break;
      }
      if (r.api.flags + r.api.gate > RUN_LINE) {
        stopped = `stopped past the $${RUN_LINE} run line, before the next day`;
        break;
      }
    }
    if (stopped) {
      r.stopped = stopped;
      log(`\n${stopped[0].toUpperCase()}${stopped.slice(1)}.`);
    }
    await authorAudit(db, family.id, { outcome: stopped ? "stopped" : "wrote", started: startedRow, days: wrote, plan, ...counts, api: { flags: round(r.api.flags), gate: round(r.api.gate) }, ...(stopped ? { reason: stopped } : {}) });
  } catch (e) {
    r.stopped = e instanceof Error ? e.message : String(e);
    log(`\nStopped: ${r.stopped}`);
    process.exitCode = 1;
    const names = ((await db.from("children").select("nickname")).data ?? []).map((k) => k.nickname as string);
    const reason = scrubNames(r.stopped, names).slice(0, 300);
    await authorAudit(db, family.id, { outcome: "failed", started: startedRow, days: wrote, plan, ...counts, api: { flags: round(r.api.flags), gate: round(r.api.gate) }, reason }).catch(() => undefined);
  } finally {
    finish(r);
  }
}

async function compareCommand() {
  const week = Number(args.week);
  const day = Number(args.day);
  if (!Number.isInteger(week) || !Number.isInteger(day)) throw new Error("npm run author -- compare --week 6 --day 7");
  const p = await prepareWeek(db, { week });
  if (!p.existing) throw new Error(`Week ${week} is not built: nothing to compare with.`);
  const date = addDays(p.start, day - 1);
  const ideaRows = (await db.from("ideas").select("slot, topic_id").eq("theme_id", p.existing.id).eq("day", day).eq("layer", 1)).data as { slot: DaySlot; topic_id: string }[];
  const topics = new Map<DaySlot, WeekTopic>();
  for (const row of ideaRows.sort((a, b) => p.plan.slots.indexOf(a.slot) - p.plan.slots.indexOf(b.slot))) {
    const t = p.topicById.get(row.topic_id);
    if (!t) throw new Error(`Day ${day}'s ${row.slot} idea points at a topic the week no longer has.`);
    if (topicForDay(p.plan, row.slot, day).id !== t.id) throw new Error(`Day ${day}'s ${row.slot}: the schedule and the built ideas disagree.`);
    topics.set(row.slot, t);
  }
  log(`Week ${week}, day ${day} (${date}): ${[...topics].map(([s, t]) => `${s} "${t.title}"`).join("; ")}.`);
  printRoles(["layers", "layer-check", "cards", "gate"]);
  account();
  const r = newRun(`compare-week${week}-day${day}`);
  try {
    const input: DayInput = { p, day, topics, articles: new Map() };
    const layers = await layersStage(r, input, "day");
    // Cards for every chain that passes the build's checks, imported or not, so the pairs compare the writers; whether a
    // tile passed the fact-check is its own measure.
    const written = new Map<DaySlot, IdeaLayer[]>();
    for (const slot of topics.keys()) {
      const res = chainFrom(readJson(join(r.folder, `day-layers-${slot}`, "chain.json")), topics.get(slot)!.items);
      if (res.layers) written.set(slot, res.layers);
    }
    const cardsOut = await cardsStage(r, input, written, "day");
    const imported = new Set([...layers.chains.keys()].filter((s) => !cardsOut.dropped.has(s)));

    // The imported tiles' cards through the gate in memory: nothing is written to the database.
    const gateMeter = makeMeter();
    const cards: GateCard[] = [];
    const bodies: Record<string, { body: CardBody; imported: boolean }> = {};
    for (const [at, c] of cardsOut.cards) {
      const [slot, childId] = at.split(":") as [DaySlot, string];
      const topic = topics.get(slot)!;
      c.cards.forEach((body, i) => {
        const id = `${slot}:${childId}:${i + 1}`;
        bodies[id] = { body, imported: imported.has(slot) };
        if (!imported.has(slot)) return;
        const problems = c.problems[i] ?? [];
        cards.push({ id, childId, label: `${date} ${slot}, layer ${i + 1}`, policy: problems.length ? "blocked" : "pending", notes: problems.length ? { validation: problems } : null, body, subjects: topic.valuesPoints, perspective: topic.perspective });
      });
    }
    const gated = await gateInMemory(await roleGate(p.family.id), cards, roleComplete(roles.gate, gateMeter));
    const report = gated.report;
    r.api.gate = runRow("gate", gateMeter.usage(), { ok: true, startedAt: new Date() }).cost ?? 0;
    const api = (await db.from("cards").select("id, child_id, slot, layer, policy, policy_notes, body").eq("theme_id", p.existing.id).eq("day", date)).data as { id: string; child_id: string; slot: DaySlot; layer: number; policy: string; policy_notes: PolicyNotes | null; body: CardBody }[];
    const apiCount = { cards: api.length, passed: api.filter((c) => c.policy === "passed").length, byChecks: api.filter((c) => c.policy === "blocked" && c.policy_notes?.validation?.length && !c.policy_notes.gate).length, byGate: api.filter((c) => c.policy === "blocked" && c.policy_notes?.gate).length };
    const sessionCount = { written: Object.keys(bodies).length, imported: cards.length, passed: report.passed, byChecks: report.heldBackByChecks, byGate: report.blockedByCode + report.blockedByModel, pending: report.pending };
    r.day = { date, tiles: [...topics.keys()], kept: [...imported], dropped: [...layers.dropped, ...cardsOut.dropped].map(([slot, why]) => ({ slot, why })), notes: [...layers.notes, ...cardsOut.notes], session: sessionCount, api: apiCount, gateHeld: report.heldBack };
    write(join(r.folder, "cards.json"), JSON.stringify({ date, week, day, topics: Object.fromEntries([...topics].map(([s, t]) => [s, { title: t.title, items: t.items.map((i) => ({ id: i.id, title: i.title, type: i.type })) }])), children: Object.fromEntries(p.children.map((k) => [k.id, k.nickname])), session: Object.fromEntries(Object.entries(bodies).map(([id, b]) => [id, { body: b.body, imported: b.imported, verdict: gated.verdicts.get(id)?.policy ?? null }])), api: api.map((c) => ({ slot: c.slot, child: c.child_id, layer: c.layer, body: c.body, policy: c.policy })) }, null, 2));
    log(`\nSession's cards: ${sessionCount.written} written, ${sessionCount.imported} imported; passed ${sessionCount.passed}; held by the card checks ${sessionCount.byChecks}; held by the gate ${sessionCount.byGate}; pending ${sessionCount.pending}.`);
    log(`API's cards:     ${apiCount.cards}; passed ${apiCount.passed}; held by the card checks ${apiCount.byChecks}; held by the gate ${apiCount.byGate}.`);
  } catch (e) {
    r.stopped = e instanceof Error ? e.message : String(e);
    log(`\nStopped: ${r.stopped}`);
    process.exitCode = 1;
  } finally {
    finish(r);
  }
}

// The same chain fact-check on the API's own layers for a built day, so the two writers are held to one check. Nothing
// is sent back and nothing is written to the database: it counts what the checker names.
async function checkApiCommand() {
  const week = Number(args.week);
  const day = Number(args.day);
  if (!Number.isInteger(week) || !Number.isInteger(day)) throw new Error("npm run author -- check-api --week 6 --day 7");
  const p = await prepareWeek(db, { week });
  if (!p.existing) throw new Error(`Week ${week} is not built.`);
  const rows = (await db.from("ideas").select("slot, topic_id, layer, title, statement, question, answer_key, content_item_id").eq("theme_id", p.existing.id).eq("day", day).order("layer")).data as { slot: DaySlot; topic_id: string; layer: number; title: string; statement: string; question: string; answer_key: { accept: string[]; rubric: string }; content_item_id: string | null }[];
  printRoles(["layer-check"]);
  account();
  const r = newRun(`check-api-week${week}-day${day}`);
  const cdir = join(r.folder, "check");
  mkdirSync(cdir, { recursive: true });
  const slots = [...new Set(rows.map((x) => x.slot))];
  for (const slot of slots) {
    const mine = rows.filter((x) => x.slot === slot);
    const topic = p.topicById.get(mine[0].topic_id)!;
    const layers: IdeaLayer[] = mine.map((x) => ({ layer: x.layer as 1, title: x.title, statement: x.statement, question: x.question, answer_key: x.answer_key, content_item_id: x.content_item_id }));
    write(join(cdir, `chain-${slot}.md`), chainText(slot, topic, layers, undefined));
  }
  write(join(cdir, "task.md"), ["# Idea chains to check", "", ...slots.map((s) => `- chain-${s}.md (an idea chain): write check-${s}.json`)].join("\n"));
  try {
    await session(r, { label: "check-api", cwd: cdir, logDir: join(r.folder, "sessions"), system: sessionSystem("check"), prompt: READ_AND_DO, setting: roles["layer-check"], tools: FILE_TOOLS });
    const named = Object.fromEntries(slots.map((s) => [s, readChainCheck(readJson(join(cdir, `check-${s}.json`)))?.unsupported ?? null]));
    r.day = { named };
    for (const [s, list] of Object.entries(named)) log(`  ${s}: ${list === null ? "no verdict" : list.length ? `${list.length} named: ${list.map((u) => `layer ${u.layer}: ${u.claim}`).join("; ")}` : "clean"}`);
  } finally {
    finish(r);
  }
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const cardHtml = (b: CardBody) =>
  `<h3>${esc(b.title)}</h3><p>${esc(b.text)}</p><p class="q"><b>Question:</b> ${esc(b.question)}</p><ol class="h">${b.hints.map((h) => `<li>${esc(h)}</li>`).join("")}</ol><p class="o"><b>Handoff:</b> ${esc(b.handoff)}</p>`;

function pairsCommand() {
  const run = args.run;
  if (!run) throw new Error("npm run author -- pairs --run <compare run folder>");
  const data = readJson<{ date: string; topics: Record<string, { title: string; items: { title: string }[] }>; children: Record<string, string>; session: Record<string, { body: CardBody; imported: boolean }>; api: { slot: DaySlot; child: string; layer: number; body: CardBody }[] }>(join(run, "cards.json"));
  if (!data) throw new Error(`No cards.json in ${run}`);
  const all: PairKey[] = data.api.filter((a) => data.session[`${a.slot}:${a.child}:${a.layer}`]).map((a) => ({ slot: a.slot, child: a.child, layer: a.layer }));
  const seed = Number(args.seed ?? Date.now() % 100000);
  const rand = seeded(seed);
  const picked = pickPairs(all, 10, rand);
  const key: { pair: number; slot: string; child: string; layer: number; A: string; B: string; imported: boolean }[] = [];
  const sections = picked.map((k, i) => {
    const api = data.api.find((a) => a.slot === k.slot && a.child === k.child && a.layer === k.layer)!.body;
    const ses = data.session[`${k.slot}:${k.child}:${k.layer}`];
    const sessionFirst = rand() < 0.5;
    key.push({ pair: i + 1, slot: k.slot, child: data.children[k.child], layer: k.layer, A: sessionFirst ? "session" : "api", B: sessionFirst ? "api" : "session", imported: ses.imported });
    const [a, b] = sessionFirst ? [ses.body, api] : [api, ses.body];
    const topic = data.topics[k.slot];
    return `<section><h2>Pair ${i + 1}</h2><p class="m">${esc(data.children[k.child])}'s ${esc(k.slot)} card, layer ${k.layer} of 4. The lesson: ${esc(topic.title)}${topic.items[0] ? `; the picture or recording: ${esc(topic.items[0].title)}` : ""}.</p><div class="row"><div class="card"><div class="tag">A</div>${cardHtml(a)}</div><div class="card"><div class="tag">B</div>${cardHtml(b)}</div></div><p class="pick">Which would you rather he had? &nbsp; A ☐ &nbsp; B ☐ &nbsp; no difference ☐</p></section>`;
  });
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Blind pairs</title><style>
:root{--bg:#fbfaf7;--fg:#1d1d1b;--muted:#6b6a65;--card:#fff;--line:#dedbd2}
@media (prefers-color-scheme:dark){:root{--bg:#1a1a18;--fg:#ecebe6;--muted:#a8a69e;--card:#242421;--line:#3a3935}}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.5 Georgia,serif;padding:16px}main{max-width:1100px;margin:auto}
h1{font-size:1.4rem}section{border-top:1px solid var(--line);padding:12px 0}.m{color:var(--muted)}
.row{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media (max-width:700px){.row{grid-template-columns:1fr}}
.card{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:12px;position:relative}.tag{position:absolute;top:8px;right:12px;font-weight:bold;color:var(--muted)}
.card h3{margin:0 24px 6px 0;font-size:1.05rem}.q,.o{margin:6px 0}.h{margin:4px 0 4px 20px;padding:0}.pick{font-weight:bold}
</style></head><body><main><h1>Ten blind pairs, test's ${esc(data.date)}</h1><p class="m">Each pair is the same lesson, child and layer, written twice: once by the app's API calls, once by Claude sessions. Which is which is not shown, and the order changes from pair to pair. For each, which card would you rather the boy had: A, B, or no difference? Answer Code with ten letters, such as "A B = A …", using = for no difference.</p>${sections.join("")}</main></body></html>`;
  const name = args.seed ? `blind-pairs-${seed}` : "blind-pairs";
  write(join(ROOT, `${name}.html`), html);
  write(join(ROOT, `${name}-key.json`), JSON.stringify({ run, seed, key }, null, 2));
  log(`Ten pairs from ${all.length}: ${join(ROOT, `${name}.html`)} (key beside it, seed ${seed}).`);
}

async function plantedCommand() {
  const set = args.set;
  if (!set || !existsSync(join(set, "task.md"))) throw new Error("npm run author -- planted --set <folder with task.md and key.json> [--check model[:effort]]");
  const checker = args.check ? parseSetting("check", args.check) : roles["lesson-check"];
  log(`The fact-checker: ${settingText(checker)}.`);
  account();
  const r = newRun(`planted-${checker.model.replace(/^claude-/, "")}-${checker.effort}`);
  const cdir = join(r.folder, "check");
  mkdirSync(cdir, { recursive: true });
  for (const f of readdirSync(set)) if (f !== "key.json") copyFileSync(join(set, f), join(cdir, f));
  try {
    await session(r, { label: "planted", cwd: cdir, logDir: join(r.folder, "sessions"), system: sessionSystem("check"), prompt: READ_AND_DO, setting: checker, tools: FILE_TOOLS });
    const key = readJson<{ name: string; planted: { id: string; words: string[] }[] }[]>(join(set, "key.json")) ?? [];
    const named: Record<string, { layer?: number; claim: string; why: string }[]> = {};
    for (const k of key) named[k.name] = readJson<{ unsupported?: { layer?: number; claim: string; why: string }[] }>(join(cdir, `check-${k.name}.json`))?.unsupported ?? [];
    const hits = (pl: { words: string[] }, u: { claim: string; why: string }) => pl.words.every((w) => `${u.claim} ${u.why}`.toLowerCase().includes(w.toLowerCase()));
    const caught = key.flatMap((k) => k.planted.filter((pl) => named[k.name].some((u) => hits(pl, u))).map((pl) => pl.id));
    const missed = key.flatMap((k) => k.planted.filter((pl) => !named[k.name].some((u) => hits(pl, u))).map((pl) => pl.id));
    const other = Object.entries(named).flatMap(([name, list]) => list.filter((u) => !key.find((k) => k.name === name)!.planted.some((pl) => hits(pl, u))).map((u) => ({ name, ...u })));
    r.day = { caught, missed, other };
    write(join(r.folder, "score.json"), JSON.stringify({ checker, caught, missed, other }, null, 2));
    log(`\n${settingText(checker)}: caught ${caught.length} of ${caught.length + missed.length} (${missed.length ? `missed ${missed.join(", ")}` : "none missed"}); ${other.length} other claims named, to be read by hand:`);
    for (const o of other) log(`  ${o.name}${o.layer ? ` layer ${o.layer}` : ""}: ${o.claim} (${o.why})`);
  } finally {
    finish(r);
  }
}

// What the gate costs a card at each model and effort the page offers it (docs/author-live-slice.md, fix round 1:
// "what a day costs on the API follows the models and efforts set for the item flag and the gate"). The gate runs in
// memory on a built day's own cards, at every setting in turn; nothing is written to the database. Tokens in and out per
// card, by setting, go into core/curation/author.ts's GATE_CARD_TOKENS.
async function gateCostCommand() {
  const week = Number(args.week);
  const day = Number(args.day);
  if (!Number.isInteger(week) || !Number.isInteger(day)) throw new Error("npm run author -- gate-cost --week 7 --day 2 [--n 8]");
  const n = Number(args.n ?? 8);
  const p = await prepareWeek(db, { week });
  if (!p.existing) throw new Error(`Week ${week} is not built.`);
  const date = addDays(p.start, day - 1);
  const rows = (await db.from("cards").select("id, child_id, slot, layer, body, ideas(topic_id)").eq("theme_id", p.existing.id).eq("day", date).order("slot").order("layer")).data as unknown as { id: string; child_id: string; slot: DaySlot; layer: number; body: CardBody; ideas: { topic_id: string } }[];
  // Every layer and both children, spread over the tiles: the first n in turn.
  const picked = rows.filter((_, i) => i % Math.max(1, Math.floor(rows.length / n)) === 0).slice(0, n);
  const cards: GateCard[] = picked.map((c) => {
    const topic = p.topicById.get(c.ideas.topic_id);
    return { id: c.id, childId: c.child_id, label: `${date} ${c.slot}, layer ${c.layer}`, policy: "pending", notes: null, body: c.body, subjects: topic?.valuesPoints ?? [], perspective: topic?.perspective ?? null };
  });
  const setup = await roleGate(p.family.id);
  log(`The gate on ${cards.length} of week ${week} day ${day}'s cards, at each model and effort offered (nothing written):`);
  const out: { model: string; effort: string; calls: number; input: number; output: number; perCard: number }[] = [];
  for (const m of modelsFor("gate")) {
    for (const effort of EFFORTS.filter((e) => e !== "default")) {
      const meter = makeMeter();
      await gateInMemory({ ...setup, model: m.id }, cards, roleComplete({ name: "gate", model: m.id, effort }, meter));
      const u = meter.usage().filter((x) => x.model === m.id);
      const calls = u.reduce((a, x) => a + x.calls, 0);
      const input = u.reduce((a, x) => a + x.input, 0);
      const output = u.reduce((a, x) => a + x.output, 0);
      const cost = runRow("gate", meter.usage(), { ok: true, startedAt: new Date() }).cost ?? 0;
      out.push({ model: m.id, effort, calls, input: Math.round(input / Math.max(1, calls)), output: Math.round(output / Math.max(1, calls)), perCard: cost / Math.max(1, calls) });
      log(`  ${m.name.padEnd(11)} ${effort.padEnd(7)} ${calls} calls, ${Math.round(input / Math.max(1, calls))} in and ${Math.round(output / Math.max(1, calls))} out a card, ${(cost / Math.max(1, calls)).toFixed(4)} a card`);
    }
  }
  const file = join(ROOT, `gate-cost-${stamp()}.json`);
  write(file, JSON.stringify({ week, day, date, cards: cards.length, out }, null, 2));
  log(`Record: ${file}`);
}

if (command === "day") {
  // A refusal before any session starts is said in plain words, with no stack: nothing was written or spent.
  await dayCommand().catch((e) => {
    console.log(`
Refused: ${e instanceof Error ? e.message : String(e)}
No session started, nothing written, nothing spent.`);
    process.exitCode = 1;
  });
}
else if (command === "compare") await compareCommand();
else if (command === "pairs") pairsCommand();
else if (command === "planted") await plantedCommand();
else if (command === "check-api") await checkApiCommand();
else if (command === "gate-cost") await gateCostCommand();
else throw new Error(`No command "${command}": day, compare, check-api, pairs, planted or gate-cost.`);
