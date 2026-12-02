// The record of what the boys have had, and how they answered (docs/record-slice.md). Run by Brandon when he chooses,
// never on a schedule. `record` reads test and `record:live` reads live. Claude sessions on the family's own
// subscription tie each lesson had to the agenda and write a short account of each child; fresh sessions check both.
// No key and no API money: the sessions run as scripts/author-session.ts starts them.
//
//   npm run record[:live] -- [--plan] [--files] [--again] [--tie m:e] [--tie-check m:e] [--account m:e] [--account-check m:e]
//     Reads the record's rows, works out what each child had and did (core/record/facts.ts), ties the lessons not yet
//     tied (all with --again) in batches of 20, then writes each child's account. Every model and effort, and the Claude
//     account, are printed before any session starts. The run's folder, record.json (what the next slice's writer will
//     be given) and record.html go into the work folder; then the ties and the accounts go into the Quark, unless
//     --files, which writes nothing to the database. --plan starts nothing.
//   npm run record[:live] -- --keep <run>
//     Writes the ties and the accounts of a run already made into the Quark, with no new session (the release's step).
//   Test only: --until <date> reads the record as of that day, and --plant gives the first tie batch a lesson no entry
//     fits and the first account check a line the facts do not show, to prove each is caught; neither is kept.
//
// Private to the family (rule 7): a child is "child 1" (the older) or "child 2"; this prints counts and lesson keys,
// never a child's words or anything said of him. Those are in the family's Quark and in the work folder only.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { createClient } from "@supabase/supabase-js";
import { parseSetting, settingText, type Setting } from "../core/curation/author.ts";
import { todayIn } from "../core/curation/week.ts";
import { readPrompt } from "../core/prompts.ts";
import {
  accountFacts,
  accountProblems,
  coverage,
  coverageText,
  keepAccount,
  parseAccount,
  parseAccountCheck,
  type AccountLine,
  type LineFinding,
} from "../core/record/account.ts";
import { recordFacts, type LessonFact } from "../core/record/facts.ts";
import { notThere, readAgenda, readRecordRows, readTies, type AgendaRow } from "../core/record/load.ts";
import { nameWords } from "../core/record/names.ts";
import { batches, keepTies, parseTieCheck, parseTies, PLANTED_LESSON, tieProblems, type KeptTie, type Tie, type TieFinding, type TieLesson } from "../core/record/ties.ts";
import { runSession, signedIn, type SessionRun } from "./author-session.ts";
import { recordHtml } from "./record-file.ts";
import { announceTarget } from "./target.ts";

const target = announceTarget();
const READ_AND_DO = "Read task.md in your working folder and do what it says, as your instructions set out.";
const FILE_TOOLS = ["Read", "Write", "Glob", "Grep"];
const AT_ONCE = 3;
// The models Brandon took at stop 1's go (2 Dec 2026, "Questions 1, 2 and 3: yes"): tie and tie-check on Sonnet 5.5 at
// high, the account on Fable 5.2 at high, the account check on Opus 5.5 at high.
const DEFAULTS = { tie: "sonnet:high", "tie-check": "sonnet:high", account: "fable:high", "account-check": "opus:high" } as const;
type RoleName = keyof typeof DEFAULTS;

const { values: args } = parseArgs({
  options: {
    dir: { type: "string", default: "C:/Users/BrandonReisen/quark-author/record" },
    plan: { type: "boolean", default: false },
    files: { type: "boolean", default: false },
    keep: { type: "string" },
    again: { type: "boolean", default: false },
    until: { type: "string" },
    plant: { type: "boolean", default: false },
    tie: { type: "string" },
    "tie-check": { type: "string" },
    account: { type: "string" },
    "account-check": { type: "string" },
  },
});
if (target === "live" && args.until) throw new Error("--until runs on test only: live's record is as of today.");
if (target === "live" && args.plant) throw new Error("--plant runs on test only.");
if (args.until && !/^\d{4}-\d{2}-\d{2}$/.test(args.until)) throw new Error("--until takes a day: --until 2026-12-13");
if (args.keep && (args.files || args.again || args.plant)) throw new Error("--keep writes a run already made; it takes none of --files, --again or --plant.");

if (target === "live") {
  if (args.plan) console.log("THIS READS THE BOYS' RECORD FROM THE LIVE COPY, AND STARTS NOTHING AND WRITES NOTHING.");
  else if (args.files) console.log("THIS READS THE BOYS' RECORD FROM THE LIVE COPY, AND WRITES NOTHING TO IT: the record goes into the work folder only.");
  else console.log("THIS WRITES TIES AND ACCOUNTS INTO THE BOYS' QUARK, THE LIVE COPY. Nothing reads them but the page, and nothing reaches the boys.");
}

const ROOT = join(args.dir!, target);
const log = (s: string) => console.log(s);
const write = (path: string, text: string) => writeFileSync(path, text.endsWith("\n") ? text : `${text}\n`);
const stamp = () => new Date().toLocaleString("sv-SE", { timeZone: "Pacific/Honolulu" }).replace(" ", "-").replace(/:/g, "").slice(0, 15);
const childLabel = (i: number) => `child ${i + 1}${i === 0 ? " (the older)" : i === 1 ? " (the younger)" : ""}`;

// --- The database ---

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error(`Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in ${target === "live" ? ".env.live.local" : ".env.local"}.`);
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const families = (await db.from("families").select("id")).data ?? [];
if (families.length !== 1) throw new Error(`Expected one family, found ${families.length}.`);
const FAMILY = families[0].id as string;

// --- The roles ---

const roles = Object.fromEntries(
  (Object.keys(DEFAULTS) as RoleName[]).map((r) => [r, { ...parseSetting("check", args[r] ?? DEFAULTS[r], "high"), name: r } as Setting]),
) as Record<RoleName, Setting>;

function printRoles() {
  log("Every model this run uses:");
  for (const r of Object.keys(DEFAULTS) as RoleName[]) log(`  ${r.padEnd(14)} ${settingText(roles[r]).padEnd(30)} (${args[r] ? "changed for this run" : "the default Brandon took, 2 Dec 2026"})`);
}

function account() {
  const a = signedIn();
  log(`Claude account: ${a.email}${a.org ? ` (${a.org})` : ""}, plan ${a.plan}, signed in through ${a.method}.`);
  if (a.method !== "claude.ai") throw new Error("The sessions run on the subscription only: sign in to Claude Code with the claude.ai account, not an API key.");
}

function sessionLine(s: SessionRun): string {
  return `    ${s.label}: ${s.model}${s.effort === "default" ? "" : ` at ${s.effort}`}, ${Math.round(s.seconds / 6) / 10} min, ${s.turns} turns, $${s.price.toFixed(2)} at API prices, ${s.billing === "none" ? "subscription" : s.billing}; ${s.outcome}${s.asked ? `; ASKED ${s.asked}` : ""}${s.denied.length ? `; ${s.denied.length} refused` : ""}`;
}

// --- Read ---

if (!args.keep) printRoles();
const rows = await readRecordRows(db, FAMILY);
const today = args.until ?? todayIn(rows.timezone);
const facts = recordFacts(rows, today);
const kids = rows.children;
const agenda = await readAgenda(db, FAMILY);
if (!agenda.length) throw new Error("This Quark has no agenda: the record ties lessons to it. Nothing was written.");
const entryKeys = new Set(agenda.map((e) => e.key));
const entryInfo = new Map(agenda.map((e) => [e.key, { name: e.name, grade: e.grade, domain: e.domain }]));
let tied = new Map<string, KeptTie>();
let tablesThere = true;
try {
  tied = await readTies(db, FAMILY);
} catch (e) {
  if (!notThere(e)) throw e;
  tablesThere = false;
  if (!args.files && !args.plan) throw new Error("This Quark has no lesson_ties table yet: the record's migration (20261203000000_record) goes first. Nothing was written.");
  log("The record's tables are not in this Quark yet, so every lesson is untied. Nothing will be written to it.");
}
const guardians = ((await db.from("guardians").select("display_name").eq("family_id", FAMILY)).data ?? []) as { display_name: string }[];
const NAMES = nameWords([...kids.map((k) => k.nickname), ...guardians.map((g) => g.display_name)]);

log(`Through ${today}${args.until ? " (--until, test only)" : ", today where the family lives"}.`);
kids.forEach((k, i) => {
  const f = facts.get(k.id) ?? [];
  const answered = f.filter((x) => x.answered).length;
  const opened = f.filter((x) => !x.answered && x.wallOpened).length;
  log(`  ${childLabel(i)}: ${f.length} lessons had; ${answered} answered, ${f.length - answered} not answered (${opened} of them on a day his wall was opened); ${f.reduce((n, x) => n + x.layers.reduce((m, l) => m + l.guesses.length, 0), 0)} answers kept.`);
});
const allFacts = [...facts.values()].flat();
const lessons = [...new Set(allFacts.map((f) => f.lesson))].sort();
const toTie = args.again ? lessons : lessons.filter((l) => !tied.has(l));
log(`Lessons had: ${lessons.length}, ${lessons.length - lessons.filter((l) => !tied.has(l)).length} tied already. To tie: ${toTie.length}, in ${batches(toTie).length} session batch${batches(toTie).length === 1 ? "" : "es"} of at most 20.`);
log(`Agenda: ${agenda.length} entries.`);

// --- Keep a run already made ---

type AccountFile = { child: number; through: string; lessons: number; lines: AccountLine[]; dropped: number; models: Record<string, { model: string; effort: string }> };

async function writeToQuark(run: string, ties: KeptTie[], accounts: AccountFile[]) {
  const tieRows = ties.map((t) => ({ family_id: FAMILY, lesson: t.lesson, entries: t.entries, none: t.entries.length ? null : t.none, note: t.note, run, tied_at: new Date().toISOString() }));
  for (let i = 0; i < tieRows.length; i += 100) {
    const r = await db.from("lesson_ties").upsert(tieRows.slice(i, i + 100), { onConflict: "family_id,lesson" });
    if (r.error) throw new Error(`Couldn't write ties ${i + 1} to ${Math.min(i + 100, tieRows.length)}: ${r.error.message}. Those before them were written.`);
  }
  for (const a of accounts) {
    const child = kids[a.child - 1];
    if (!child) throw new Error(`The run has an account for child ${a.child}, and this Quark has ${kids.length} children. Ties were written; no account was.`);
    const r = await db.from("child_accounts").insert({ family_id: FAMILY, child_id: child.id, through: a.through, lessons: a.lessons, lines: a.lines, dropped: a.dropped, models: a.models, run });
    if (r.error) throw new Error(`Couldn't write child ${a.child}'s account: ${r.error.message}.`);
  }
  const audit = await db.from("audit_log").insert({ family_id: FAMILY, guardian_id: null, action: "record.kept", target: { run, ties: ties.length, accounts: accounts.length, through: accounts[0]?.through ?? null } });
  if (audit.error) throw new Error(`The ties and accounts were written, but the audit row was not: ${audit.error.message}`);
  log(`Wrote ${ties.length} ties and ${accounts.length} accounts.`);
}

if (args.keep) {
  const run = join(ROOT, "runs", args.keep);
  if (!existsSync(join(run, "ties.json")) || !existsSync(join(run, "accounts.json"))) throw new Error(`No ties.json and accounts.json in ${run}. Nothing was written.`);
  const ties = JSON.parse(readFileSync(join(run, "ties.json"), "utf8")) as KeptTie[];
  const accounts = JSON.parse(readFileSync(join(run, "accounts.json"), "utf8")) as AccountFile[];
  const made = existsSync(join(run, "summary.json")) ? (JSON.parse(readFileSync(join(run, "summary.json"), "utf8")) as { roles: Record<string, Setting>; target: string }) : null;
  if (made && made.target !== target) throw new Error(`Run ${args.keep} was made on ${made.target}, not ${target}. Nothing was written.`);
  log(`The run's models (no session starts now): ${made ? Object.entries(made.roles).map(([r, s]) => `${r} ${settingText(s)}`).join("; ") : "not recorded"}.`);
  const problems = tieProblems(ties, ties.map((t) => t.lesson), entryKeys);
  const strange = ties.filter((t) => !lessons.includes(t.lesson)).map((t) => t.lesson);
  if (strange.length) problems.push(`${strange.length} tied lessons are not lessons had here: ${strange.slice(0, 5).join(", ")}`);
  accounts.forEach((a) => {
    const child = kids[a.child - 1];
    const his = new Set((child ? facts.get(child.id) : [])?.map((f) => f.lesson));
    for (const p of accountProblems(a.lines, his, NAMES)) problems.push(`child ${a.child}: ${p}`);
  });
  if (!tablesThere) problems.push("this Quark has no record tables yet");
  log(`Run ${args.keep}: ${ties.length} ties (${ties.filter((t) => !t.entries.length).length} with no fit, ${ties.filter((t) => t.note).length} questioned), ${accounts.length} accounts (${accounts.map((a) => `child ${a.child}: ${a.lines.length} lines through ${a.through}`).join("; ")}).`);
  if (problems.length) {
    log(problems.map((p) => `  ${p}`).join("\n"));
    throw new Error(`Stopped: the run has ${problems.length} problem${problems.length === 1 ? "" : "s"}. Nothing was written.`);
  }
  await writeToQuark(args.keep, ties, accounts);
  process.exit(0);
}

account();
log(`Sessions: at most ${batches(toTie).length * 4} for the ties and ${kids.length * 4} for the accounts (a session, a check, a fix and a second check each), and a resume a round if code's checks fail. Each has a $5 runaway guard at API prices. API money: none.`);
if (args.plan) {
  log("--plan: nothing was started. Nothing was written to the database.");
  process.exit(0);
}

const run = join(ROOT, "runs", stamp());
mkdirSync(join(run, "sessions"), { recursive: true });
log(`Work folder: ${run}`);
const began = Date.now();
const sessions: SessionRun[] = [];

async function go(label: string, cwd: string, prompt: string, file: string, setting: Setting, resume?: string): Promise<SessionRun> {
  log(`  ${label}…`);
  const s = await runSession({ label, cwd, logDir: join(run, "sessions"), system: readPrompt(file), prompt, setting, tools: FILE_TOOLS, resume, maxBudget: 5 });
  sessions.push(s);
  log(sessionLine(s));
  return s;
}

// --- Ties ---

const topicsByKey = new Map(rows.topics.map((t) => [t.key, t]));
function tieLesson(lesson: string): TieLesson {
  const seen = allFacts.filter((f) => f.lesson === lesson).sort((a, b) => b.layersOnWall - a.layersOnWall)[0];
  return {
    lesson,
    title: seen.title,
    subject: seen.subject,
    tile: seen.slot,
    summary_2_3: topicsByKey.get(`${lesson}/2-3`)?.summary ?? null,
    summary_4_5: topicsByKey.get(`${lesson}/4-5`)?.summary ?? null,
    layers: seen.layers.map((l) => ({ layer: l.layer, title: l.idea.title, statement: l.idea.statement })),
  };
}
const agendaJson = JSON.stringify(
  agenda.map((e: AgendaRow) => ({ key: e.key, grade: e.grade, domain: e.domain, name: e.name, lines: e.lines, names: e.names })),
  null,
  2,
);

type BatchResult = { ties: KeptTie[]; first: TieFinding[]; left: TieFinding[]; planted: Tie | null };

async function tieBatch(n: number, batch: TieLesson[]): Promise<BatchResult | null> {
  const id = `batch-${String(n).padStart(2, "0")}`;
  const base = join(run, "ties", id);
  const dir = join(base, "tie");
  mkdirSync(dir, { recursive: true });
  const keys = batch.map((l) => l.lesson);
  const task = (what: string) => `# Lessons ${id}\n\n${what}\n\n- **The lessons:** \`lessons.json\`, ${batch.length} of them.\n- **The agenda:** \`agenda.json\`, ${agenda.length} entries.\n`;
  write(join(dir, "lessons.json"), JSON.stringify(batch, null, 2));
  write(join(dir, "agenda.json"), agendaJson);
  write(join(dir, "task.md"), `${task("Tie each lesson to the agenda, as your instructions set out.")}\nWrite \`ties.json\`.`);
  const read = (): Tie[] | { problem: string; problems?: string[] } => {
    const path = join(dir, "ties.json");
    if (!existsSync(path)) return { problem: "no ties.json was written" };
    const t = parseTies(readFileSync(path, "utf8"));
    if ("problem" in t) return t;
    const p = tieProblems(t, keys, entryKeys);
    return p.length ? { problem: `${p.length} problems`, problems: p } : t;
  };
  const codeChecked = async (sessionId: string, round: string): Promise<Tie[] | null> => {
    let t = read();
    if ("problem" in t) {
      const what = t.problems ?? [t.problem];
      write(join(base, `code-${round}.json`), JSON.stringify(what, null, 2));
      log(`  ${id}: code's checks found ${what.length}; the tie session fixes them.`);
      await go(`${id}-fix-code-${round}`, dir, `Code's checks found these in ties.json. Fix each, and write ties.json again in full:\n\n${what.map((w) => `- ${w}`).join("\n")}`, "record-tie.md", roles.tie, sessionId);
      t = read();
    }
    if ("problem" in t) {
      write(join(base, "failed.json"), JSON.stringify(t.problems ?? [t.problem], null, 2));
      log(`  ${id}: still failing code's checks; not kept.`);
      return null;
    }
    return t;
  };
  const check = async (ties: Tie[], k: number): Promise<TieFinding[] | null> => {
    const c = join(base, `check-${k}`);
    mkdirSync(c, { recursive: true });
    write(join(c, "lessons.json"), JSON.stringify(batch, null, 2));
    write(join(c, "agenda.json"), agendaJson);
    write(join(c, "ties.json"), JSON.stringify({ ties }, null, 2));
    write(join(c, "task.md"), `${task("Check these ties against the lessons and the agenda, as your instructions set out.")}- **The ties:** \`ties.json\`.\n\nWrite \`check.json\`.`);
    await go(`${id}-check-${k}`, c, READ_AND_DO, "record-tie-check.md", roles["tie-check"]);
    const path = join(c, "check.json");
    const f = existsSync(path) ? parseTieCheck(readFileSync(path, "utf8")) : { problem: "no check.json was written" };
    if ("problem" in f) {
      log(`  ${id}: the checker's file could not be read (${f.problem}); not kept.`);
      return null;
    }
    return f;
  };
  const first = await go(`${id}-tie`, dir, READ_AND_DO, "record-tie.md", roles.tie);
  let ties = await codeChecked(first.sessionId, "1");
  if (!ties) return null;
  const found = await check(ties, 1);
  if (!found) return null;
  let left = found;
  log(`  ${id}: the checker named ${found.length}.`);
  if (found.length) {
    write(join(dir, "findings-1.json"), JSON.stringify(found, null, 2));
    await go(
      `${id}-fix`,
      dir,
      `A fresh checker read your ties against the lessons and the agenda and named what follows (also in findings-1.json). Where a finding is right, fix the tie. Where it is wrong, leave the tie as it is. Write ties.json again in full, then end with one line for each finding: "n: fixed" or "n: kept, because …".\n\n${found.map((f, i) => `${i + 1}. ${f.lesson}${f.entry ? ` (${f.entry})` : ""}: ${f.what}`).join("\n")}`,
      "record-tie.md",
      roles.tie,
      first.sessionId,
    );
    ties = await codeChecked(first.sessionId, "2");
    if (!ties) return null;
    const again = await check(ties, 2);
    if (!again) return null;
    left = again;
    log(`  ${id}: the second checker named ${again.length}.`);
  }
  const kept = keepTies(ties, left);
  const planted = ties.find((t) => t.lesson === PLANTED_LESSON.lesson) ?? null;
  return { ties: kept.filter((t) => t.lesson !== PLANTED_LESSON.lesson), first: found, left, planted };
}

const tieBatches = batches(toTie.map(tieLesson));
if (args.plant) {
  if (!tieBatches.length) tieBatches.push([]);
  tieBatches[0].push(PLANTED_LESSON);
}
const newTies: KeptTie[] = [];
let firstNamed = 0;
let leftNamed = 0;
let planted = null as Tie | null;
const failed: string[] = [];
for (let i = 0; i < tieBatches.length; i += AT_ONCE) {
  const wave = tieBatches.slice(i, i + AT_ONCE);
  const results = await Promise.all(
    wave.map((b, j) =>
      tieBatch(i + j + 1, b).catch((e: Error) => {
        log(`  batch ${i + j + 1}: stopped: ${e.message.slice(0, 200)}`);
        return null;
      }),
    ),
  );
  results.forEach((r, j) => {
    if (!r) return failed.push(`batch-${String(i + j + 1).padStart(2, "0")}`);
    newTies.push(...r.ties);
    firstNamed += r.first.length;
    leftNamed += r.left.length;
    planted ??= r.planted;
  });
}
for (const t of newTies) tied.set(t.lesson, t);
log(`Ties: ${newTies.length} made (${newTies.filter((t) => !t.entries.length).length} with no fit); the first checkers named ${firstNamed}, the second still name ${leftNamed}, kept with a note.${failed.length ? ` Not kept: ${failed.join(", ")}.` : ""}`);
if (args.plant) log(`Planted lesson with no fit (${PLANTED_LESSON.lesson}): ${planted ? (planted.entries.length ? `tied to ${planted.entries.map((e) => e.key).join(", ")}: NOT CAUGHT` : "none fits: caught") : "no tie came back"}. Not kept.`);

// --- Accounts ---

type AccountResult = { lines: AccountLine[]; dropped: number; first: LineFinding[]; left: LineFinding[]; plantedCaught: boolean | null };

function plantLine(his: LessonFact[]): AccountLine | null {
  const f = his.find((x) => !x.answered) ?? his.find((x) => x.deepest < 4);
  return f ? { section: "deep", text: "He answered all four layers of this lesson right at the first try.", lessons: [f.lesson] } : null;
}

async function writeAccount(i: number): Promise<AccountResult | null> {
  const child = kids[i];
  const his = facts.get(child.id) ?? [];
  const id = `child-${i + 1}`;
  const base = join(run, "accounts", id);
  const dir = join(base, "write");
  mkdirSync(dir, { recursive: true });
  const given = JSON.stringify(accountFacts(his, tied, entryInfo, NAMES), null, 2);
  const cov = coverageText(coverage(his, tied, agenda));
  const hisKeys = new Set(his.map((f) => f.lesson));
  write(join(dir, "facts.json"), given);
  write(join(dir, "task.md"), `# One child's account\n\nWrite the child's account from the facts, as your instructions set out.\n\n- **The facts:** \`facts.json\`, ${his.length} lessons he has had through ${today}, ${his.filter((f) => f.answered).length} of them answered.\n- **What code has written already,** by the agenda's domains and grades (do not repeat it):\n\n${cov.split("\n").map((l) => `  ${l}`).join("\n")}\n\nWrite \`account.json\`.`);
  const read = (): AccountLine[] | { problem: string; problems?: string[] } => {
    const path = join(dir, "account.json");
    if (!existsSync(path)) return { problem: "no account.json was written" };
    const a = parseAccount(readFileSync(path, "utf8"));
    if ("problem" in a) return a;
    const p = accountProblems(a, hisKeys, NAMES);
    return p.length ? { problem: `${p.length} problems`, problems: p } : a;
  };
  const codeChecked = async (sessionId: string, round: string): Promise<AccountLine[] | null> => {
    let a = read();
    if ("problem" in a) {
      const what = a.problems ?? [a.problem];
      write(join(base, `code-${round}.json`), JSON.stringify(what, null, 2));
      log(`  ${id}: code's checks found ${what.length}; the writer fixes them.`);
      await go(`${id}-fix-code-${round}`, dir, `Code's checks found these in account.json (lines numbered from 1). Fix each, and write account.json again in full:\n\n${what.map((w) => `- ${w}`).join("\n")}`, "record-account.md", roles.account, sessionId);
      a = read();
    }
    if ("problem" in a) {
      write(join(base, "failed.json"), JSON.stringify(a.problems ?? [a.problem], null, 2));
      log(`  ${id}: still failing code's checks; not kept.`);
      return null;
    }
    return a;
  };
  const check = async (lines: AccountLine[], k: number, plant: AccountLine | null): Promise<{ findings: LineFinding[]; plantAt: number | null } | null> => {
    const c = join(base, `check-${k}`);
    mkdirSync(c, { recursive: true });
    const shown = plant ? [...lines, plant] : lines;
    write(join(c, "facts.json"), given);
    write(join(c, "account.json"), JSON.stringify({ lines: shown.map((l, n) => ({ line: n + 1, ...l })) }, null, 2));
    write(join(c, "task.md"), `# One child's account\n\nCheck the account against the facts, as your instructions set out.\n\n- **The facts:** \`facts.json\`, ${his.length} lessons.\n- **The account:** \`account.json\`, ${shown.length} lines.\n\nWrite \`check.json\`.`);
    await go(`${id}-check-${k}`, c, READ_AND_DO, "record-account-check.md", roles["account-check"]);
    const path = join(c, "check.json");
    const f = existsSync(path) ? parseAccountCheck(readFileSync(path, "utf8")) : { problem: "no check.json was written" };
    if ("problem" in f) {
      log(`  ${id}: the checker's file could not be read (${f.problem}); not kept.`);
      return null;
    }
    return { findings: f, plantAt: plant ? shown.length : null };
  };
  const first = await go(`${id}-write`, dir, READ_AND_DO, "record-account.md", roles.account);
  let lines = await codeChecked(first.sessionId, "1");
  if (!lines) return null;
  const plant = args.plant && i === 0 ? plantLine(his) : null;
  const c1 = await check(lines, 1, plant);
  if (!c1) return null;
  const plantedCaught = c1.plantAt ? c1.findings.some((f) => f.line === c1.plantAt) : null;
  const found = c1.findings.filter((f) => f.line !== c1.plantAt);
  let left = found;
  log(`  ${id}: the checker named ${found.length} of ${lines.length} lines${plant ? `, and the planted line ${plantedCaught ? "(caught)" : "(NOT CAUGHT)"}` : ""}.`);
  if (found.length) {
    write(join(dir, "findings-1.json"), JSON.stringify(found, null, 2));
    await go(
      `${id}-fix`,
      dir,
      `A fresh checker read your account against the facts and named what follows, by line number from 1 (also in findings-1.json). Where a finding is right, fix the line or take it out. Where it is wrong, leave the line as it is. Write account.json again in full, then end with one line for each finding: "n: fixed", "n: taken out" or "n: kept, because …".\n\n${found.map((f) => `${f.line}. ${f.what}`).join("\n")}`,
      "record-account.md",
      roles.account,
      first.sessionId,
    );
    lines = await codeChecked(first.sessionId, "2");
    if (!lines) return null;
    const c2 = await check(lines, 2, null);
    if (!c2) return null;
    left = c2.findings;
    log(`  ${id}: the second checker named ${left.length} of ${lines.length} lines; those are taken out.`);
  }
  const kept = keepAccount(lines, left);
  return { ...kept, first: found, left, plantedCaught };
}

const accountResults = await Promise.all(
  kids.map((_, i) =>
    writeAccount(i).catch((e: Error) => {
      log(`  child ${i + 1}: stopped: ${e.message.slice(0, 200)}`);
      return null;
    }),
  ),
);
const models = { account: { model: roles.account.model, effort: roles.account.effort }, check: { model: roles["account-check"].model, effort: roles["account-check"].effort } };
const accounts: AccountFile[] = accountResults.flatMap((r, i) => (r ? [{ child: i + 1, through: today, lessons: (facts.get(kids[i].id) ?? []).length, lines: r.lines, dropped: r.dropped, models }] : []));

// --- The files ---

const children = kids.map((k, i) => ({
  n: i + 1,
  label: childLabel(i),
  facts: facts.get(k.id) ?? [],
  coverage: coverage(facts.get(k.id) ?? [], tied, agenda),
  account: accountResults[i] ? { lines: accountResults[i]!.lines, dropped: accountResults[i]!.dropped } : null,
}));
write(join(run, "ties.json"), JSON.stringify(newTies, null, 2));
write(join(run, "accounts.json"), JSON.stringify(accounts, null, 2));
write(
  join(run, "record.json"),
  JSON.stringify(
    {
      through: today,
      made: new Date().toISOString(),
      children: children.map((c) => ({ child: c.label, account: c.account, coverage: c.coverage, ...accountFacts(c.facts, tied, entryInfo, NAMES) })),
    },
    null,
    2,
  ),
);
const minutes = Math.round((Date.now() - began) / 6000) / 10;
const price = sessions.reduce((n, s) => n + s.price, 0);
const modelsLine = `Models: ${(Object.keys(DEFAULTS) as RoleName[]).map((r) => `${r} ${settingText(roles[r])}`).join("; ")}.`;
write(
  join(run, "record.html"),
  recordHtml({ target: target === "live" ? "LIVE" : "test", through: today, made: new Date().toLocaleString("en-US", { timeZone: "Pacific/Honolulu" }), children, ties: tied, entries: entryInfo, names: NAMES, models: modelsLine }),
);
const summary = {
  run,
  target,
  through: today,
  roles,
  lessons: lessons.length,
  tied: newTies.length,
  noFit: newTies.filter((t) => !t.entries.length).length,
  questioned: newTies.filter((t) => t.note).length,
  tieFirstNamed: firstNamed,
  tieLeftNamed: leftNamed,
  tieFailed: failed,
  plantedNoFit: args.plant ? (planted ? !planted.entries.length : null) : undefined,
  accounts: accountResults.map((r, i) => (r ? { child: i + 1, lines: r.lines.length, dropped: r.dropped, firstNamed: r.first.length, leftNamed: r.left.length, plantedCaught: r.plantedCaught } : { child: i + 1, failed: true })),
  sessions: sessions.length,
  asked: sessions.reduce((n, s) => n + s.asked, 0),
  minutes,
  price,
};
write(join(run, "summary.json"), JSON.stringify(summary, null, 2));
summary.accounts.forEach((a) => log(`  child ${a.child}: ${"failed" in a ? "no account (failed)" : `${a.lines} lines kept, ${a.dropped} taken out; the first checker named ${a.firstNamed}, the second ${a.leftNamed}${a.plantedCaught === null ? "" : `; planted line ${a.plantedCaught ? "caught" : "NOT CAUGHT"}`}`}.`));
log(`In all: ${sessions.length} sessions, ${minutes} minutes, $${price.toFixed(2)} at API prices on the subscription; questions asked: ${summary.asked}. API money: none.`);
log(`Files: ${join(run, "record.html")}, record.json, ties.json, accounts.json, summary.json.`);

if (failed.length || accounts.length !== kids.length) {
  log("Not everything was made, so nothing was written to the database. The run's folder holds what was.");
  process.exit(1);
}
if (args.files) {
  log("--files: Nothing was written to the database.");
  process.exit(0);
}
await writeToQuark(run.split(/[\\/]/).at(-1)!, newTies, accounts);
