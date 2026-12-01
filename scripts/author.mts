// A Claude session writes one day, as a proof (docs/author-proof-slice.md). Test only: there is no :live twin, and the
// script refuses a live env file. It runs when Brandon runs it, never on a schedule or a hook (Brandon, 1 Dec 2026).
//
//   npm run author:day -- --week 7 --day 1 --start 2026-12-14 [--plan] [--checker opus-high]
//     The lessons, the fact-check, the import, the day's chains and cards, their fact-check, the import, the gate.
//   npm run author -- compare --week 6 --day 3 [--checker opus-high]
//     The day's chains and cards written by a session from the day's own lessons, checked by code and the gate in
//     memory, beside the API's own cards for that day. Nothing is written to the database.
//   npm run author -- pairs --run <compare run folder> [--seed n]
//     Ten blind pairs from a compare run, as a page on this PC, with the key beside it.
//   npm run author -- planted --set <folder> --checker <setting>
//     The fact-checker on a set of copies with planted false claims, scored against the set's key.
//
// Each session is a `claude -p` on the subscription (scripts/author-session.ts), told only what the app's own calls are
// told (core/curation/author-system.ts). The sessions touch no database and no key; this script does the import, the
// item store and the gate, which are code, the gate and the item flag on the API as now. Work folders are outside the
// repository, under C:\Users\BrandonReisen\quark-author, since they hold the children's nicknames.

import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { createClient } from "@supabase/supabase-js";
import type { DaySlot } from "../lib/lenses.ts";
import { sessionSystem } from "../core/curation/author-system.ts";
import {
  cardProblemsText,
  cardsFrom,
  chainFrom,
  DEFAULT_CHECKER,
  lessonProblems,
  lessonVerdict,
  pickPairs,
  readChainCheck,
  readCheck,
  seeded,
  SETTINGS,
  WRITERS,
  type FoundFile,
  type LessonFile,
  type PairKey,
  type Setting,
} from "../core/curation/author.ts";
import { cardHead, type CardBody } from "../core/curation/cards.ts";
import { gateSetup } from "../core/curation/gate-run.ts";
import { runGate, type GateCard, type PolicyNotes } from "../core/curation/gate.ts";
import { ideasPrompt, topicForDay } from "../core/curation/ideas.ts";
import { nextNeeds, type Draft, type LessonIdea, type Need } from "../core/curation/lessons.ts";
import { lessonCheckData, lessonTileData, makeRoundDeps, usedData, type Found } from "../core/curation/lessons-job.ts";
import type { IdeaChain, IdeaLayer, WeekTopic } from "../core/curation/types.ts";
import { buildDays, prepareWeek, type Prepared, type Writers } from "../core/curation/week-job.ts";
import { addDays, childPlan } from "../core/curation/week.ts";
import { retryOnce } from "../core/content/search.ts";
import { sourceRef } from "../core/content/sources.ts";
import { fetchFromSource } from "../core/content/sync.ts";
import { meteredComplete } from "../core/model.ts";
import { makeMeter, runRow } from "../core/runs.ts";
import { runSession, signedIn, type SessionRun } from "./author-session.ts";
import { announceTarget } from "./target.ts";

const RUN_LINE = 25; // dollars of API money a run may spend (CLAUDE.md, Stops)
const LESSON_TRIES = 3; // lessons a tile may submit: the first, and two more after a drop
const REPO = resolve(".").replace(/\\/g, "/");
const FIND = `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON ${REPO}/scripts/author-find.mts`;
const READ_AND_DO = "Read task.md in your working folder and do what it says, as your instructions set out.";

const target = announceTarget();
if (target !== "test") throw new Error("A Claude session writes on test only in this job: there is no :live author script.");

const { values: args, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    week: { type: "string" },
    day: { type: "string" },
    start: { type: "string" },
    plan: { type: "boolean", default: false },
    checker: { type: "string" },
    dir: { type: "string", default: "C:/Users/BrandonReisen/quark-author" },
    run: { type: "string" },
    set: { type: "string" },
    seed: { type: "string" },
  },
});
const command = positionals[0] ?? "day";
const ROOT = args.dir!;
const checker: Setting = args.checker ? SETTINGS[args.checker] : DEFAULT_CHECKER;
if (!checker) throw new Error(`No setting "${args.checker}": ${Object.keys(SETTINGS).join(", ")}`);

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local.");
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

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
  checker: string;
  sessions: SessionRun[];
  lessons: Record<string, unknown>[];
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

async function lessonsStage(r: Run, p: Prepared, needs: Need[], deps: ReturnType<typeof makeRoundDeps>) {
  const dir = join(r.folder, "lessons");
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
  const tools = ["Read", "Write", "Glob", "Grep", "Bash"];
  const allow = [`Bash(${FIND}:*)`];
  let author = await session(r, { label: "lessons-1", cwd: dir, logDir: join(r.folder, "sessions"), system, prompt: READ_AND_DO, setting: WRITERS.lessons, tools, allow });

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
    // earlier titles that share a word with it: the same words the app's checker is given.
    const verdicts = new Map<DaySlot, ReturnType<typeof lessonVerdict> | null>();
    if (files.size) {
      const cdir = join(r.folder, `check-lessons-${round}`);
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
        list.push(`- lesson-${slot}.md: write check-${slot}.json`);
      }
      write(join(cdir, "task.md"), ["# Lessons to check", "", ...list].join("\n"));
      await session(r, { label: `check-lessons-${round}`, cwd: cdir, logDir: join(r.folder, "sessions"), system: sessionSystem("check"), prompt: READ_AND_DO, setting: checker, tools: ["Read", "Write", "Glob", "Grep"] });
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
      if (code) outcome = { fix: code.map((p) => `Code check: ${p}`) };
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
      author = await session(r, { label: `lessons-${round + 1}`, cwd: dir, logDir: join(r.folder, "sessions"), system, prompt: messages.join("\n\n"), setting: WRITERS.lessons, tools, allow, resume: author.sessionId });
    }
  }

  // The kept lessons, saved as the app's writer saves its own, under session/… keys.
  for (const t of tiles.values()) {
    const finds = (existsSync(join(dir, "finds.jsonl")) ? readFileSync(join(dir, "finds.jsonl"), "utf8").trim().split("\n").filter(Boolean) : []).map((l) => JSON.parse(l) as { tile: string; title: string; article: string | null; candidates: number });
    const row: Record<string, unknown> = { tile: t.need.slot, day: t.need.day, date: t.need.date, finds: finds.filter((f) => f.tile === t.need.slot), tries: t.tries, givenUp: t.givenUp };
    if (t.kept) {
      const l = t.kept.lesson;
      const draft: Draft = { use: l.use, title: l.title, subject: l.subject, summary_2_3: l.summary_2_3, summary_4_5: l.summary_4_5, parent_note: l.parent_note };
      const idea = l.idea as unknown as LessonIdea;
      row.key = await deps.save({ need: t.need, idea, draft, items: t.kept.items, reference: { title: "", url: "", text: "" } });
      row.title = l.title;
      row.items = t.kept.items.map((c) => c.url);
      log(`  ${t.need.slot}: kept "${l.title}" as session/${String(row.key)}`);
    } else log(`  ${t.need.slot}: no lesson kept (${t.givenUp ?? "the run ended"})`);
    r.lessons.push(row);
  }
}

// --- The day: chains and cards ---

type DayInput = {
  p: Prepared;
  day: number;
  topics: Map<DaySlot, WeekTopic>;
  articles: Map<DaySlot, string>; // the article a session lesson was written from, where there is one
};

type DayOutcome = {
  chains: Map<DaySlot, IdeaLayer[]>;
  cards: Map<string, { cards: CardBody[]; problems: string[][] }>; // key "slot:childId"
  dropped: { slot: DaySlot; why: string }[];
  notes: string[];
};

const cardFile = (slot: DaySlot, nickname: string) => `cards-${slot}-${nickname.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.json`;

function chainText(slot: DaySlot, topic: WeekTopic, layers: IdeaLayer[], article: string | undefined): string {
  const items = new Map(topic.items.map((i) => [i.id, i]));
  return [
    `# The chain for the ${slot} tile`,
    "",
    `The lesson: ${topic.title} (${topic.subject})`,
    `Summary for the younger child (grades 2-3): ${topic.younger}`,
    `Summary for the older child (grades 4-5): ${topic.older}`,
    topic.items.length ? `Its items: ${topic.items.map((i) => `${i.type} "${i.title}"${i.creator ? `, ${i.creator}` : ""}${i.description ? `. ${i.description}` : ""}`).join("; ")}` : "No items.",
    "",
    ...(article ? ["The Wikipedia article the lesson was written from:", "", article, ""] : ["No article is kept for this lesson: check against its summaries and items."]),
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

async function dayStage(r: Run, input: DayInput, label: string): Promise<DayOutcome> {
  const { p, day, topics } = input;
  const dir = join(r.folder, label);
  mkdirSync(dir, { recursive: true });
  const slots = [...topics.keys()];
  const kids = p.children;
  const plans = new Map(kids.map((k) => [k.id, childPlan(p.week, k, 7)]));
  const task: string[] = [`# Day ${day} of week ${p.week}: ${slots.length} tiles, ${kids.length} children`, ""];
  for (const slot of slots) {
    const topic = topics.get(slot)!;
    task.push(`## The ${slot} tile`, "", `### The chain: write chain-${slot}.json`, "", ideasPrompt(p.plan, slot, day, []), "");
    for (const k of kids) {
      const plan = plans.get(k.id)!;
      const at = `${day}:${slot}`;
      const head = cardHead({
        child: k,
        chain: { topic, day, slot },
        lens: plan.lensOf.get(at)!,
        door: plan.doors.get(at) ?? null,
        statement: p.statement,
        learns: p.learns,
        perspective: topic.perspective,
        valuesPoints: topic.valuesPoints.map((n) => ({ number: n, name: p.pointNames.get(n) ?? `point ${n}` })),
      });
      task.push(`### ${k.nickname}'s cards: write ${cardFile(slot, k.nickname)}`, "", ...head.filter((l) => l !== ""), "(The chain is yours: chain-" + slot + ".json.)", "");
    }
  }
  write(join(dir, "task.md"), task.join("\n"));

  const system = sessionSystem("day");
  const tools = ["Read", "Write", "Glob", "Grep"];
  let writer = await session(r, { label: `${label}-1`, cwd: dir, logDir: join(r.folder, "sessions"), system, prompt: READ_AND_DO, setting: WRITERS.day, tools });

  const chainRewritten = new Set<DaySlot>();
  const cardsRewritten = new Set<string>();
  const checkedClean = new Set<DaySlot>();
  const dropped = new Map<DaySlot, string>();
  const notes: string[] = [];
  let chains = new Map<DaySlot, IdeaLayer[]>();
  let cards = new Map<string, { cards: CardBody[]; problems: string[][] }>();

  for (let round = 1; round <= 3; round++) {
    chains = new Map();
    cards = new Map();
    const messages: string[] = [];
    const chainProblems = new Map<DaySlot, string[]>();
    for (const slot of slots) {
      if (dropped.has(slot)) continue;
      const res = chainFrom(readJson(join(dir, `chain-${slot}.json`)) ?? null, topics.get(slot)!.items);
      if (res.layers) chains.set(slot, res.layers);
      if (res.problems.length) chainProblems.set(slot, res.problems.map((x) => `Code check: ${x}`));
    }

    // The chain fact-check, for chains not yet found clean (a fresh session each round).
    const toCheck = [...chains.keys()].filter((s) => !checkedClean.has(s) && !chainProblems.has(s));
    if (toCheck.length) {
      const cdir = join(r.folder, `check-${label}-${round}`);
      mkdirSync(cdir, { recursive: true });
      for (const slot of toCheck) write(join(cdir, `chain-${slot}.md`), chainText(slot, topics.get(slot)!, chains.get(slot)!, input.articles.get(slot)));
      write(join(cdir, "task.md"), ["# Idea chains to check", "", ...toCheck.map((s) => `- chain-${s}.md (an idea chain): write check-${s}.json`)].join("\n"));
      await session(r, { label: `check-${label}-${round}`, cwd: cdir, logDir: join(r.folder, "sessions"), system: sessionSystem("check"), prompt: READ_AND_DO, setting: checker, tools: ["Read", "Write", "Glob", "Grep"] });
      for (const slot of toCheck) {
        const c = readChainCheck(readJson(join(cdir, `check-${slot}.json`)));
        if (!c) notes.push(`round ${round}: the checker wrote no verdict on the ${slot} chain`);
        else if (c.unsupported.length) chainProblems.set(slot, c.unsupported.map((u) => `Not supported by the lesson's texts (layer ${u.layer}): ${u.claim} (${u.why})`));
        else checkedClean.add(slot);
      }
    }

    for (const slot of slots) {
      if (dropped.has(slot)) continue;
      const problems = chainProblems.get(slot);
      if (problems) {
        if (!chainRewritten.has(slot)) {
          chainRewritten.add(slot);
          checkedClean.delete(slot);
          notes.push(`round ${round}: the ${slot} chain sent back: ${problems.join("; ")}`);
          messages.push(`chain-${slot}.json has these problems. Write it again without them, then write its cards again from the new chain:\n${problems.map((x) => `- ${x}`).join("\n")}`);
        } else {
          dropped.set(slot, `still not right after one rewrite: ${problems.join("; ")}`);
          notes.push(`round ${round}: the ${slot} chain not imported: ${problems.join("; ")}`);
        }
        continue;
      }
      const layers = chains.get(slot);
      if (!layers) continue;
      // A child's cards get one rewrite for the code checks, as the API's build asks once more; after it, cards still
      // failing a check are saved held back, as the build saves them.
      for (const k of kids) {
        const name = cardFile(slot, k.nickname);
        const res = cardsFrom(readJson(join(dir, name)), layers);
        const text = cardProblemsText(res);
        const at = `${slot}:${k.id}`;
        if (text.length && !cardsRewritten.has(at)) {
          cardsRewritten.add(at);
          notes.push(`round ${round}: ${name} sent back: ${text.join("; ")}`);
          messages.push(`${name} has these problems. Write all four cards again and fix them:\n${text.map((x) => `- ${x}`).join("\n")}`);
        } else if (res.cards) cards.set(at, { cards: res.cards, problems: res.problems });
        else {
          dropped.set(slot, `${name}: ${text.join("; ")}`);
          notes.push(`round ${round}: the ${slot} tile not imported: ${name} is not four cards after its rewrite`);
        }
      }
    }
    if (messages.length === 0) break;
    if (round === 3) {
      notes.push("three rounds ended with files still sent back");
      break;
    }
    writer = await session(r, { label: `${label}-${round + 1}`, cwd: dir, logDir: join(r.folder, "sessions"), system, prompt: messages.join("\n\n"), setting: WRITERS.day, tools, resume: writer.sessionId });
  }
  // Imported: a chain found clean by the fact-check, with every child's four cards. Anything else is not.
  for (const slot of slots) {
    if (dropped.has(slot)) continue;
    if (!chains.has(slot)) dropped.set(slot, "no chain that passes the build's checks");
    else if (!checkedClean.has(slot)) dropped.set(slot, "the fact-check never found this chain clean");
    else if (kids.some((k) => !cards.has(`${slot}:${k.id}`))) dropped.set(slot, "a child's cards were still sent back when the rounds ended");
  }
  for (const s of dropped.keys()) chains.delete(s);
  for (const at of [...cards.keys()]) if (!chains.has(at.split(":")[0] as DaySlot)) cards.delete(at);
  return { chains, cards, dropped: [...dropped].map(([slot, why]) => ({ slot, why })), notes };
}

// --- Commands ---

function newRun(name: string): Run {
  const folder = join(ROOT, `${stamp()}-${name}`);
  mkdirSync(join(folder, "sessions"), { recursive: true });
  log(`Work folder: ${folder}`);
  return { command: process.argv.slice(2).join(" "), started: new Date().toISOString(), folder, checker: checker.name, sessions: [], lessons: [], day: {}, api: { flags: 0, gate: 0 } };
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

async function dayCommand() {
  const week = Number(args.week);
  const day = Number(args.day);
  if (!Number.isInteger(week) || !Number.isInteger(day) || day < 1 || day > 7) throw new Error("npm run author:day -- --week 7 --day 1 [--start YYYY-MM-DD]");
  const p0 = await prepareWeek(db, { week, start: args.start });
  if (p0.existing?.week_start && args.start && p0.existing.week_start !== args.start) throw new Error(`Week ${week} already starts ${p0.existing.week_start}.`);
  const flagMeter = makeMeter();
  const deps = makeRoundDeps(db, { complete: meteredComplete(flagMeter), meter: flagMeter }, { prefix: "session" });
  const needs = nextNeeds(p0.gaps.filter((g) => g.day === day), p0.start, await deps.takenHolidays(p0.family.id, week));
  log(`Week ${week}, day ${day}: ${addDays(p0.start, day - 1)}. Tiles: ${p0.plan.slots.join(", ")}. Lessons to write: ${needs.map((n) => n.slot).join(", ") || "none"}.`);
  log(`Children: ${p0.children.map((k) => `${k.nickname} (age ${k.age}, ${k.reading})`).join("; ")}.`);
  log(`Settings: lessons ${WRITERS.lessons.name}, day ${WRITERS.day.name}, fact-check ${checker.name}.`);
  if (args.plan) return log("--plan: no session started, nothing written, nothing spent.");
  account();
  const r = newRun(`week${week}-day${day}`);
  try {
    if (needs.length) await lessonsStage(r, p0, needs, deps);
    await deps.recordRun(p0.family.id, week, true);
    r.api.flags = runRow("lessons", flagMeter.usage(), { ok: true, startedAt: new Date() }).cost ?? 0;

    const p = await prepareWeek(db, { week, start: p0.start });
    const gapSlots = new Set(p.gaps.filter((g) => g.day === day).map((g) => g.slot));
    const topics = new Map<DaySlot, WeekTopic>();
    for (const slot of p.plan.slots) if (!gapSlots.has(slot)) topics.set(slot, topicForDay(p.plan, slot, day));
    if (topics.size === 0) throw new Error(`Day ${day} has no lesson on any tile: nothing to build.`);
    const articles = new Map<DaySlot, string>();
    for (const row of r.lessons) {
      const l = readJson<LessonFile>(join(r.folder, "lessons", `lesson-${String(row.tile)}.json`));
      const a = l ? articleOf(join(r.folder, "lessons", l.found)) : null;
      if (a && row.key) articles.set(row.tile as DaySlot, `"${a.title}":\n\n${a.text}`);
    }
    const out = await dayStage(r, { p, day, topics, articles }, "day");
    const kept = [...out.chains.keys()];
    r.day = { tiles: [...topics.keys()], kept, dropped: out.dropped, notes: out.notes };
    if (kept.length === 0) throw new Error("No chain was imported: nothing to build.");

    // The import: the build's own path, with the session's checked chains and cards as its two writers.
    const writers: Writers = {
      writeIdeaChain: async (slot, d) => ({ day: d, slot, topic: topics.get(slot)!, layers: out.chains.get(slot)!, asked: 1 }) as IdeaChain,
      writeCards: async (ctx) => {
        const c = out.cards.get(`${ctx.chain.slot}:${ctx.child.id}`)!;
        return { cards: c.cards, asked: 1, problems: c.problems };
      },
    };
    const gateMeter = makeMeter();
    const setup = await gateSetup(db, p.family.id);
    const pp: Prepared = { ...p, plan: { ...p.plan, slots: kept }, gaps: p.gaps.filter((g) => g.day !== day) };
    const built = await buildDays(pp, { day }, { complete: meteredComplete(gateMeter), meter: gateMeter, gate: setup, pendingOnly: true, writers });
    r.api.gate = runRow("week:build", gateMeter.usage(), { ok: true, startedAt: new Date() }).cost ?? 0;
    const g = built.gate;
    r.day = { ...r.day, theme: built.report.themeId, cards: built.report.children.reduce((n, c) => n + c.cards, 0), heldByChecks: built.report.children.flatMap((c) => c.heldBack), gate: g && { passed: g.passed, byCode: g.blockedByCode, byModel: g.blockedByModel, pending: g.pending, heldBack: g.heldBack }, gateError: built.gateError };
    log(`\nImported: theme ${built.report.themeId}, ${String(r.day.cards)} cards; held back by the card checks ${built.report.children.reduce((n, c) => n + c.heldBack.length, 0)}; the gate passed ${g?.passed ?? "?"}, held back ${g ? g.blockedByCode + g.blockedByModel : "?"}, left pending ${g?.pending ?? "?"}.`);
    if (r.api.flags + r.api.gate > RUN_LINE) log(`Past the $${RUN_LINE} run line.`);
  } catch (e) {
    r.stopped = e instanceof Error ? e.message : String(e);
    log(`\nStopped: ${r.stopped}`);
    process.exitCode = 1;
  } finally {
    finish(r);
  }
}

async function compareCommand() {
  const week = Number(args.week);
  const day = Number(args.day);
  if (!Number.isInteger(week) || !Number.isInteger(day)) throw new Error("npm run author -- compare --week 6 --day 3");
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
  account();
  const r = newRun(`compare-week${week}-day${day}`);
  try {
    const out = await dayStage(r, { p, day, topics, articles: new Map() }, "day");
    // The session's cards through the gate in memory: nothing is written to the database.
    const setup = await gateSetup(db, p.family.id);
    const gateMeter = makeMeter();
    const cards: GateCard[] = [];
    const bodies: Record<string, CardBody> = {};
    for (const [at, c] of out.cards) {
      const [slot, childId] = at.split(":") as [DaySlot, string];
      const topic = topics.get(slot)!;
      c.cards.forEach((body, i) => {
        const id = `${slot}:${childId}:${i + 1}`;
        bodies[id] = body;
        const problems = c.problems[i] ?? [];
        cards.push({ id, childId, label: `${date} ${slot}, layer ${i + 1}`, policy: problems.length ? "blocked" : "pending", notes: problems.length ? { validation: problems } : null, body, subjects: topic.valuesPoints, perspective: topic.perspective });
      });
    }
    const verdicts: Record<string, { policy: string; notes: PolicyNotes | null }> = {};
    const report = await runGate(
      { cards, children: setup.children, rulebook: setup.rulebook, missing: setup.missing ?? undefined, floor: setup.floor, system: setup.system, model: setup.model, pendingOnly: true },
      { complete: meteredComplete(gateMeter), saveVerdict: async (id, policy, notes) => void (verdicts[id] = { policy, notes }), currentHash: async () => setup.rulebook?.hash ?? null },
    );
    r.api.gate = runRow("gate", gateMeter.usage(), { ok: true, startedAt: new Date() }).cost ?? 0;
    const api = (await db.from("cards").select("id, child_id, slot, layer, policy, policy_notes, body").eq("theme_id", p.existing.id).eq("day", date)).data as { id: string; child_id: string; slot: DaySlot; layer: number; policy: string; policy_notes: PolicyNotes | null; body: CardBody }[];
    const apiCount = { cards: api.length, passed: api.filter((c) => c.policy === "passed").length, byChecks: api.filter((c) => c.policy === "blocked" && c.policy_notes?.validation?.length && !c.policy_notes.gate).length, byGate: api.filter((c) => c.policy === "blocked" && c.policy_notes?.gate).length };
    const sessionCount = { cards: cards.length, passed: report.passed, byChecks: report.heldBackByChecks, byGate: report.blockedByCode + report.blockedByModel, pending: report.pending };
    r.day = { date, tiles: [...topics.keys()], kept: [...out.chains.keys()], dropped: out.dropped, notes: out.notes, session: sessionCount, api: apiCount, gateHeld: report.heldBack };
    write(join(r.folder, "cards.json"), JSON.stringify({ date, week, day, topics: Object.fromEntries([...topics].map(([s, t]) => [s, { title: t.title, items: t.items.map((i) => ({ id: i.id, title: i.title, type: i.type })) }])), children: Object.fromEntries(p.children.map((k) => [k.id, k.nickname])), session: Object.fromEntries(Object.entries(bodies).map(([id, b]) => [id, { body: b, verdict: verdicts[id]?.policy ?? cards.find((c) => c.id === id)!.policy }])), api: api.map((c) => ({ slot: c.slot, child: c.child_id, layer: c.layer, body: c.body, policy: c.policy })) }, null, 2));
    log(`\nSession's cards: ${sessionCount.cards}; passed ${sessionCount.passed}; held by the card checks ${sessionCount.byChecks}; held by the gate ${sessionCount.byGate}; pending ${sessionCount.pending}.`);
    log(`API's cards:     ${apiCount.cards}; passed ${apiCount.passed}; held by the card checks ${apiCount.byChecks}; held by the gate ${apiCount.byGate}.`);
  } catch (e) {
    r.stopped = e instanceof Error ? e.message : String(e);
    log(`\nStopped: ${r.stopped}`);
    process.exitCode = 1;
  } finally {
    finish(r);
  }
}

// The same chain fact-check on the API's own chains for a built day, so the two writers are held to one check. Nothing
// is sent back and nothing is written to the database: it counts what the checker names.
async function checkApiCommand() {
  const week = Number(args.week);
  const day = Number(args.day);
  if (!Number.isInteger(week) || !Number.isInteger(day)) throw new Error("npm run author -- check-api --week 6 --day 7 [--checker <setting>]");
  const p = await prepareWeek(db, { week });
  if (!p.existing) throw new Error(`Week ${week} is not built.`);
  const rows = (await db.from("ideas").select("slot, topic_id, layer, title, statement, question, answer_key, content_item_id").eq("theme_id", p.existing.id).eq("day", day).order("layer")).data as { slot: DaySlot; topic_id: string; layer: number; title: string; statement: string; question: string; answer_key: { accept: string[]; rubric: string }; content_item_id: string | null }[];
  account();
  const r = newRun(`check-api-week${week}-day${day}-${checker.name}`);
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
    await session(r, { label: `check-api-${checker.name}`, cwd: cdir, logDir: join(r.folder, "sessions"), system: sessionSystem("check"), prompt: READ_AND_DO, setting: checker, tools: ["Read", "Write", "Glob", "Grep"] });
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
  const data = readJson<{ date: string; topics: Record<string, { title: string; items: { title: string }[] }>; children: Record<string, string>; session: Record<string, { body: CardBody }>; api: { slot: DaySlot; child: string; layer: number; body: CardBody }[] }>(join(run, "cards.json"));
  if (!data) throw new Error(`No cards.json in ${run}`);
  // The session's last version of every tile's cards, imported or not: the pairs compare the two writers; whether a
  // tile passed the fact-check is its own measure. A tile not imported is marked in the key.
  const imported = new Set(Object.keys(data.session).map((id) => id.split(":")[0]));
  for (const slot of Object.keys(data.topics) as DaySlot[]) {
    if (imported.has(slot)) continue;
    const chain = chainFrom(readJson(join(run, "day", `chain-${slot}.json`)), []);
    if (!chain.layers) continue;
    for (const [childId, nickname] of Object.entries(data.children)) {
      const res = cardsFrom(readJson(join(run, "day", cardFile(slot, nickname))), chain.layers);
      res.cards?.forEach((body, i) => (data.session[`${slot}:${childId}:${i + 1}`] = { body }));
    }
  }
  const all: PairKey[] = data.api.filter((a) => data.session[`${a.slot}:${a.child}:${a.layer}`]).map((a) => ({ slot: a.slot, child: a.child, layer: a.layer }));
  const seed = Number(args.seed ?? Date.now() % 100000);
  const rand = seeded(seed);
  const picked = pickPairs(all, 10, rand);
  const key: { pair: number; slot: string; child: string; layer: number; A: string; B: string; imported: boolean }[] = [];
  const sections = picked.map((k, i) => {
    const api = data.api.find((a) => a.slot === k.slot && a.child === k.child && a.layer === k.layer)!.body;
    const ses = data.session[`${k.slot}:${k.child}:${k.layer}`].body;
    const sessionFirst = rand() < 0.5;
    key.push({ pair: i + 1, slot: k.slot, child: data.children[k.child], layer: k.layer, A: sessionFirst ? "session" : "api", B: sessionFirst ? "api" : "session", imported: imported.has(k.slot) });
    const [a, b] = sessionFirst ? [ses, api] : [api, ses];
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
</style></head><body><main><h1>Ten blind pairs, test's ${esc(data.date)}</h1><p class="m">Each pair is the same lesson, child and layer, written twice: once by the app's API calls, once by a Claude session. Which is which is not shown, and the order changes from pair to pair. For each, which card would you rather the boy had: A, B, or no difference? Answer Code with ten letters, such as "A B = A …", using = for no difference.</p>${sections.join("")}</main></body></html>`;
  write(join(ROOT, "blind-pairs.html"), html);
  write(join(ROOT, "blind-pairs-key.json"), JSON.stringify({ run, seed, key }, null, 2));
  log(`Ten pairs from ${all.length}: ${join(ROOT, "blind-pairs.html")} (key beside it, seed ${seed}).`);
}

async function plantedCommand() {
  const set = args.set;
  if (!set || !existsSync(join(set, "task.md"))) throw new Error("npm run author -- planted --set <folder with task.md and key.json> --checker <setting>");
  account();
  const r = newRun(`planted-${checker.name}`);
  const cdir = join(r.folder, "check");
  mkdirSync(cdir, { recursive: true });
  for (const f of readdirSync(set)) if (f !== "key.json") copyFileSync(join(set, f), join(cdir, f));
  try {
    await session(r, { label: `planted-${checker.name}`, cwd: cdir, logDir: join(r.folder, "sessions"), system: sessionSystem("check"), prompt: READ_AND_DO, setting: checker, tools: ["Read", "Write", "Glob", "Grep"] });
    const key = readJson<{ name: string; planted: { id: string; words: string[] }[] }[]>(join(set, "key.json"))!;
    const named: Record<string, { layer?: number; claim: string; why: string }[]> = {};
    for (const k of key) named[k.name] = ((readJson<{ unsupported?: { layer?: number; claim: string; why: string }[] }>(join(cdir, `check-${k.name}.json`))?.unsupported) ?? []);
    const caught: string[] = [];
    const missed: string[] = [];
    for (const k of key)
      for (const pl of k.planted) {
        const hit = named[k.name].some((u) => pl.words.every((w) => `${u.claim} ${u.why}`.toLowerCase().includes(w.toLowerCase())));
        (hit ? caught : missed).push(pl.id);
      }
    const other = Object.entries(named).flatMap(([name, list]) => list.filter((u) => !key.find((k) => k.name === name)!.planted.some((pl) => pl.words.every((w) => `${u.claim} ${u.why}`.toLowerCase().includes(w.toLowerCase())))).map((u) => ({ name, ...u })));
    r.day = { caught, missed, other };
    write(join(r.folder, "score.json"), JSON.stringify({ setting: checker.name, caught, missed, other }, null, 2));
    log(`\n${checker.name}: caught ${caught.length} of ${caught.length + missed.length} (${missed.length ? `missed ${missed.join(", ")}` : "none missed"}); ${other.length} other claims named, to be read by hand:`);
    for (const o of other) log(`  ${o.name}${o.layer ? ` layer ${o.layer}` : ""}: ${o.claim} (${o.why})`);
  } finally {
    finish(r);
  }
}

if (command === "day") await dayCommand();
else if (command === "compare") await compareCommand();
else if (command === "pairs") pairsCommand();
else if (command === "planted") await plantedCommand();
else if (command === "check-api") await checkApiCommand();
else throw new Error(`No command "${command}": day, compare, pairs or planted.`);
