// An agenda the lesson writer can draw on (docs/agenda-slice.md): the source's pages cut into groups, then each group
// drafted by one Claude session on the family's own subscription and checked by a fresh one. No database, no key and no
// API money: the drafts go into the work folder outside the repository, and scripts/agenda-import.mts writes them into
// a Quark. It runs when Brandon runs it.
//
//   npm run agenda -- pages [--pdf <file>]
//     Cuts grades 2 to 6 of the source into 25 groups (a grade and a domain), each with its pages' text and its units.
//   npm run agenda -- draft [--grade N] [--domain hg|sc|va|mu|li] [--drafter model[:effort]] [--checker model[:effort]]
//                           [--again] [--plan]
//     For each group not yet drafted (or again, with --again): the drafter, code's checks, a fresh checker, one fix
//     round on what it names, and a fresh checker again. Groups run by grade, in waves, so a group may build on the ones
//     before it. Every model and effort, and the Claude account, are printed before any session starts.
//   npm run agenda -- status
//     Each group: drafted or not, its entries, and what the last checker still named. Counts only.
//
// Private to the family: nothing this prints quotes an entry or the source. Entries are named by key alone.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import {
  ALL_GROUPS,
  domainLabel,
  domainOf,
  draftProblems,
  groupId,
  keep,
  mayBuildOn,
  parseCheck,
  parseDraft,
  waves,
  type Draft,
  type Entry,
  type Finding,
  type Group,
  type Unit,
} from "../core/agenda/agenda.ts";
import { groups as cutGroups, type GroupPages } from "../core/agenda/sequence.ts";
import { parseSetting, settingText, type Setting } from "../core/curation/author.ts";
import { readPrompt } from "../core/prompts.ts";
import { runSession, signedIn, type SessionRun } from "./author-session.ts";

const READ_AND_DO = "Read task.md in your working folder and do what it says, as your instructions set out.";
const FILE_TOOLS = ["Read", "Write", "Glob", "Grep"];
const AT_ONCE = 3;
// The models Brandon set at stop 1's go (1 Dec 2026): "The drafter on Fable 5.2 at high; the checker on Sonnet 5.5 at
// high".
const DEFAULTS = { drafter: "fable:high", checker: "sonnet:high" };

const { values: args, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    dir: { type: "string", default: "C:/Users/BrandonReisen/quark-author/agenda" },
    pdf: { type: "string", default: "C:/Users/BrandonReisen/quark-author/sources/core-knowledge-sequence.pdf" },
    grade: { type: "string" },
    domain: { type: "string" },
    drafter: { type: "string" },
    checker: { type: "string" },
    again: { type: "boolean", default: false },
    plan: { type: "boolean", default: false },
  },
});
const ROOT = args.dir!;
const PAGES = join(ROOT, "pages");
const GROUPS = join(ROOT, "groups");
const log = (s: string) => console.log(s);
const readJson = <T,>(path: string): T | null => {
  try {
    return JSON.parse(readFileSync(path, "utf8")) as T;
  } catch {
    return null;
  }
};
const write = (path: string, text: string) => writeFileSync(path, text.endsWith("\n") ? text : `${text}\n`);
const stamp = () => new Date().toLocaleString("sv-SE", { timeZone: "Pacific/Honolulu" }).replace(" ", "-").replace(/:/g, "").slice(0, 15);

// --- pages ---

function pdftotext(): string {
  for (const exe of ["pdftotext", "C:/Program Files/Git/mingw64/bin/pdftotext.exe"]) {
    const r = spawnSync(exe, ["-v"], { encoding: "utf8", windowsHide: true });
    if (!r.error) return exe;
  }
  throw new Error("pdftotext was not found: it comes with Git for Windows (C:/Program Files/Git/mingw64/bin).");
}

function pagesCommand() {
  if (!existsSync(args.pdf!)) throw new Error(`The source is not at ${args.pdf}.`);
  const r = spawnSync(pdftotext(), ["-enc", "UTF-8", args.pdf!, "-"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, windowsHide: true });
  if (r.status !== 0) throw new Error(`pdftotext failed: ${(r.stderr || "").trim().slice(0, 200)}`);
  const pages = r.stdout.replace(/\r\n?/g, "\n").split("\f");
  if (pages.at(-1)?.trim() === "") pages.pop();
  mkdirSync(PAGES, { recursive: true });
  // The front pages, which carry the source's own notice of its licence, for the import's source.json.
  write(join(PAGES, "front.txt"), pages.slice(0, 4).map((t, i) => `=== PDF page ${i + 1} ===\n${t.trim()}`).join("\n\n"));
  const cut = cutGroups(pages);
  log(`${pages.length} PDF pages. Into ${PAGES}:`);
  for (const g of cut) {
    const id = groupId(g);
    write(join(PAGES, `${id}.txt`), g.text);
    write(join(PAGES, `${id}.units.json`), JSON.stringify({ section: g.section, pages: g.pages.map((p) => p.printed), units: g.units }, null, 2));
    const pp = g.pages.length ? `pp. ${g.pages[0].printed}–${g.pages.at(-1)!.printed}` : "no pages";
    log(`  ${id.padEnd(5)} ${pp.padEnd(13)} ${String(g.pages.length).padStart(2)} pages, ${String(g.units.length).padStart(2)} units: ${g.units.map((u) => u.unit).join(", ")}`);
  }
  const empty = cut.filter((g) => !g.pages.length || !g.units.length);
  if (empty.length) throw new Error(`No pages or no units for ${empty.map(groupId).join(", ")}.`);
}

// --- draft ---

type GroupFile = {
  group: string;
  section: string;
  drafted: string;
  drafter: Setting;
  checker: Setting;
  entries: Entry[];
  skipped: { unit: string; reason: string }[];
  findings: Finding[]; // what the last checker still named
  first: Finding[]; // what the first checker named
  sessions: Pick<SessionRun, "label" | "model" | "effort" | "seconds" | "turns" | "price" | "billing" | "outcome" | "asked">[];
};

const groupFile = (g: Group) => join(GROUPS, `${groupId(g)}.json`);
const readGroup = (g: Group) => readJson<GroupFile>(groupFile(g));
function pagesOf(g: Group): { text: string; section: string; pages: number[]; units: Unit[] } {
  const id = groupId(g);
  const meta = readJson<{ section: string; pages: number[]; units: Unit[] }>(join(PAGES, `${id}.units.json`));
  if (!meta || !existsSync(join(PAGES, `${id}.txt`))) throw new Error(`No pages for ${id}: run npm run agenda -- pages first.`);
  return { text: readFileSync(join(PAGES, `${id}.txt`), "utf8"), ...meta };
}

function sessionLine(s: SessionRun): string {
  return `    ${s.label}: ${s.model}${s.effort === "default" ? "" : ` at ${s.effort}`}, ${Math.round(s.seconds / 6) / 10} min, ${s.turns} turns, $${s.price.toFixed(2)} at API prices, ${s.billing === "none" ? "subscription" : s.billing}; ${s.outcome}${s.asked ? `; ASKED ${s.asked}` : ""}${s.denied.length ? `; ${s.denied.length} refused` : ""}`;
}

function account() {
  const a = signedIn();
  log(`Claude account: ${a.email}${a.org ? ` (${a.org})` : ""}, plan ${a.plan}, signed in through ${a.method}.`);
  if (a.method !== "claude.ai") throw new Error("The sessions run on the subscription only: sign in to Claude Code with the claude.ai account, not an API key.");
}

function drafterTask(g: Group, p: ReturnType<typeof pagesOf>, earlier: number): string {
  const lit = g.domain === "literature" ? "\n\nThese pages start at the language arts section's fifth numbered part: the parts before it are reading, writing and grammar skills, and are not this agenda's." : "";
  return `# Grade ${g.grade}, ${domainLabel(g.domain).toLowerCase()}

Distil these pages into this grade and domain's agenda entries, as your instructions set out.

- **The pages:** \`pages.txt\`, the guide's ${p.section} section for grade ${g.grade}, printed pages ${p.pages[0]} to ${p.pages.at(-1)}.
- **The units** to account for, in \`units.json\`: ${p.units.map((u) => u.unit).join(", ")}.
- **Earlier entries** you may build on: ${earlier ? `${earlier}, in \`earlier.json\`` : "none yet (\`earlier.json\` is empty)"}.${lit}

Write \`entries.json\`.
`;
}

function checkerTask(g: Group, p: ReturnType<typeof pagesOf>): string {
  return `# Grade ${g.grade}, ${domainLabel(g.domain).toLowerCase()}

Check these entries against the pages, as your instructions set out.

- **The pages:** \`pages.txt\`, the guide's ${p.section} section for grade ${g.grade}, printed pages ${p.pages[0]} to ${p.pages.at(-1)}.
- **The units:** \`units.json\`.
- **The entries:** \`entries.json\`.

Write \`check.json\`.
`;
}

const findingsText = (f: Finding[]) =>
  f.map((x, i) => `${i + 1}. ${x.kind === "unsupported" ? `Entry ${x.entry}` : `Unit ${x.unit}`}: ${x.what}`).join("\n");

// One group: draft, code's checks, check, one fix round, check again. Returns null if it could not be kept.
async function draftGroup(g: Group, run: string, drafter: Setting, checker: Setting, earlier: Entry[]): Promise<GroupFile | null> {
  const id = groupId(g);
  const p = pagesOf(g);
  const sessions: SessionRun[] = [];
  const base = join(run, id);
  const draftDir = join(base, "draft");
  mkdirSync(draftDir, { recursive: true });
  write(join(draftDir, "pages.txt"), p.text);
  write(join(draftDir, "units.json"), JSON.stringify(p.units, null, 2));
  write(join(draftDir, "earlier.json"), JSON.stringify(earlier.map((e) => ({ key: e.key, grade: e.grade, domain: e.domain, name: e.name })), null, 2));
  write(join(draftDir, "task.md"), drafterTask(g, p, earlier.length));
  const earlierKeys = new Set(earlier.map((e) => e.key));
  const go = async (label: string, cwd: string, kind: "draft" | "check", prompt: string, resume?: string) => {
    log(`  ${id} ${label}…`);
    const s = await runSession({
      label: `${id}-${label}`,
      cwd,
      logDir: join(run, "sessions"),
      system: readPrompt(kind === "draft" ? "agenda-draft.md" : "agenda-check.md"),
      prompt,
      setting: kind === "draft" ? drafter : checker,
      tools: FILE_TOOLS,
      resume,
      maxBudget: 5,
    });
    sessions.push(s);
    log(sessionLine(s));
    return s;
  };
  const readDraft = (): { draft: Draft; problems: string[] } | { problem: string } => {
    const path = join(draftDir, "entries.json");
    if (!existsSync(path)) return { problem: "no entries.json was written" };
    const d = parseDraft(readFileSync(path, "utf8"));
    return "problem" in d ? d : { draft: d, problems: draftProblems(d, p.units, earlierKeys) };
  };
  // Code's checks, with one resume to fix what they find.
  const codeChecked = async (sessionId: string, round: string): Promise<Draft | null> => {
    let d = readDraft();
    if ("problem" in d || d.problems.length) {
      const what = "problem" in d ? [d.problem] : d.problems;
      log(`  ${id}: code's checks found ${what.length}; the drafter fixes them.`);
      await go(`fix-code-${round}`, draftDir, "draft", `Code's checks found these in entries.json. Fix each, and write entries.json again in full:\n\n${what.map((w) => `- ${w}`).join("\n")}`, sessionId);
      d = readDraft();
    }
    if ("problem" in d || d.problems.length) {
      log(`  ${id}: still failing code's checks (${"problem" in d ? 1 : d.problems.length}); not kept.`);
      write(join(base, "failed.json"), JSON.stringify("problem" in d ? [d.problem] : d.problems, null, 2));
      return null;
    }
    return d.draft;
  };
  const check = async (draft: Draft, n: number): Promise<Finding[] | null> => {
    const dir = join(base, `check-${n}`);
    mkdirSync(dir, { recursive: true });
    write(join(dir, "pages.txt"), p.text);
    write(join(dir, "units.json"), JSON.stringify(p.units, null, 2));
    write(join(dir, "task.md"), checkerTask(g, p));
    const named = new Map(earlier.map((e) => [e.key, e.name]));
    const shown = {
      entries: draft.entries.map((e, i) => ({
        entry: i + 1,
        ...e,
        builds_on: e.builds_on.map((b) => (/^#\d+$/.test(b) ? `${b}: ${draft.entries[Number(b.slice(1)) - 1]?.name ?? "?"}` : `${b}: ${named.get(b) ?? "?"}`)),
      })),
      skipped: draft.skipped,
    };
    write(join(dir, "entries.json"), JSON.stringify(shown, null, 2));
    await go(`check-${n}`, dir, "check", READ_AND_DO);
    const path = join(dir, "check.json");
    const f = existsSync(path) ? parseCheck(readFileSync(path, "utf8")) : { problem: "no check.json was written" };
    if ("problem" in f) {
      log(`  ${id}: the checker's file could not be read (${f.problem}); not kept.`);
      return null;
    }
    return f;
  };

  const first = await go("draft", draftDir, "draft", READ_AND_DO);
  let draft = await codeChecked(first.sessionId, "1");
  if (!draft) return null;
  const found = await check(draft, 1);
  if (!found) return null;
  let findings = found;
  log(`  ${id}: the checker named ${found.filter((f) => f.kind === "unsupported").length} unsupported, ${found.filter((f) => f.kind === "missing").length} missing.`);
  if (found.length) {
    write(join(draftDir, "findings-1.json"), JSON.stringify(found, null, 2));
    await go(
      "fix",
      draftDir,
      "draft",
      `A fresh checker read your entries against the pages and named what follows (also in findings-1.json; entries are numbered from 1 in your file's order). Where a finding is right, fix the entry or account for the unit. Where it is wrong, leave it as it is. Write entries.json again in full, then end with one line for each finding: "n: fixed" or "n: kept, because …".\n\n${findingsText(found)}`,
      first.sessionId,
    );
    draft = await codeChecked(first.sessionId, "2");
    if (!draft) return null;
    const again = await check(draft, 2);
    if (!again) return null;
    findings = again;
    log(`  ${id}: the second checker named ${again.filter((f) => f.kind === "unsupported").length} unsupported, ${again.filter((f) => f.kind === "missing").length} missing.`);
  }
  const entries = keep(g, draft, p.section);
  const file: GroupFile = {
    group: id,
    section: p.section,
    drafted: new Date().toISOString(),
    drafter,
    checker,
    entries,
    skipped: draft.skipped,
    findings,
    first: found,
    sessions: sessions.map(({ label, model, effort, seconds, turns, price, billing, outcome, asked }) => ({ label, model, effort, seconds, turns, price, billing, outcome, asked })),
  };
  mkdirSync(GROUPS, { recursive: true });
  write(groupFile(g), JSON.stringify(file, null, 2));
  log(`  ${id}: kept, ${entries.length} entries, ${draft.skipped.length} units skipped, ${findings.length} findings left.`);
  return file;
}

async function inBatches<T, R>(items: T[], n: number, f: (t: T) => Promise<R>): Promise<R[]> {
  const out: R[] = [];
  for (let i = 0; i < items.length; i += n) out.push(...(await Promise.all(items.slice(i, i + n).map(f))));
  return out;
}

async function draftCommand() {
  const drafter: Setting = { ...parseSetting("check", args.drafter ?? DEFAULTS.drafter, "high"), name: "drafter" };
  const checker: Setting = { ...parseSetting("check", args.checker ?? DEFAULTS.checker, "high"), name: "checker" };
  const grade = args.grade ? Number(args.grade) : null;
  const domain = args.domain ? (domainOf(args.domain)?.id ?? args.domain) : null;
  let todo = ALL_GROUPS.filter((g) => (grade === null || g.grade === grade) && (domain === null || g.domain === domain));
  if (!todo.length) throw new Error("No group matches --grade and --domain (grades 2 to 6; domains hg, sc, va, mu, li).");
  if (!args.again) todo = todo.filter((g) => !readGroup(g));
  log("Every model this run uses:");
  log(`  drafter  ${settingText(drafter).padEnd(34)} (${args.drafter ? "changed for this run" : "the default Brandon set, 1 Dec 2026"})`);
  log(`  checker  ${settingText(checker).padEnd(34)} (${args.checker ? "changed for this run" : "the default Brandon set, 1 Dec 2026"})`);
  account();
  const plan = waves(todo);
  log(`Groups to draft: ${todo.length}, in ${plan.length} wave${plan.length === 1 ? "" : "s"}: ${plan.map((w) => w.map(groupId).join(" ")).join(" | ")}`);
  log(`Sessions: at most ${todo.length * 4} (a draft, a check, a fix and a second check a group), and a resume a round if code's checks fail. Each has a $5 runaway guard at API prices. API money: none.`);
  if (args.plan) return log("--plan: nothing was started.");
  if (!todo.length) return log("Nothing to draft: every group asked for is drafted. --again drafts it again.");
  for (const g of todo) pagesOf(g);
  const run = join(ROOT, "runs", stamp());
  mkdirSync(join(run, "sessions"), { recursive: true });
  log(`Work folder: ${run}`);
  const began = Date.now();
  const kept: GroupFile[] = [];
  const failed: string[] = [];
  for (const wave of plan) {
    const all = ALL_GROUPS.map(readGroup).filter((x): x is GroupFile => !!x).flatMap((x) => x.entries);
    const results = await inBatches(wave, AT_ONCE, (g) =>
      draftGroup(g, run, drafter, checker, mayBuildOn(g, all.filter((e) => !(e.grade === g.grade && e.domain === g.domain)))).catch((e: Error) => {
        log(`  ${groupId(g)}: stopped: ${e.message.slice(0, 200)}`);
        return null;
      }),
    );
    results.forEach((r, i) => (r ? kept.push(r) : failed.push(groupId(wave[i]))));
    if (failed.length) {
      log(`Stopped after this wave: ${failed.join(", ")} could not be kept, and later groups may build on them.`);
      break;
    }
  }
  const sessions = kept.flatMap((k) => k.sessions);
  const price = sessions.reduce((n, s) => n + s.price, 0);
  const minutes = Math.round((Date.now() - began) / 6000) / 10;
  const summary = { run, drafter, checker, kept: kept.map((k) => ({ group: k.group, entries: k.entries.length, skipped: k.skipped.length, first: k.first.length, left: k.findings.length })), failed, sessions: sessions.length, minutes, price };
  write(join(run, "summary.json"), JSON.stringify(summary, null, 2));
  log(`\nKept ${kept.length} group${kept.length === 1 ? "" : "s"}: ${kept.map((k) => `${k.group} (${k.entries.length} entries, ${k.first.length} named, ${k.findings.length} left)`).join("; ")}.`);
  if (failed.length) log(`Not kept: ${failed.join(", ")}.`);
  log(`In all: ${sessions.length} sessions, ${minutes} minutes, $${price.toFixed(2)} at API prices on the subscription; questions asked: ${sessions.reduce((n, s) => n + s.asked, 0)}. API money: none.`);
  log(`Record: ${join(run, "summary.json")}`);
}

// --- status ---

function statusCommand() {
  log("group  entries  skipped  first-named  left  drafted");
  let n = 0;
  for (const g of ALL_GROUPS) {
    const f = readGroup(g);
    if (f) n += f.entries.length;
    log(`${groupId(g).padEnd(5)}  ${f ? String(f.entries.length).padStart(7) : "      -"}  ${f ? String(f.skipped.length).padStart(7) : "      -"}  ${f ? String(f.first.length).padStart(11) : "          -"}  ${f ? String(f.findings.length).padStart(4) : "   -"}  ${f ? f.drafted.slice(0, 16) : "not yet"}`);
  }
  log(`${n} entries in ${readdirSync(GROUPS, { withFileTypes: true }).filter((d) => d.name.endsWith(".json")).length} groups.`);
}

const command = positionals[0];
if (command === "pages") pagesCommand();
else if (command === "draft") await draftCommand();
else if (command === "status") {
  mkdirSync(GROUPS, { recursive: true });
  statusCommand();
} else throw new Error(`npm run agenda -- pages | draft | status (not "${command ?? ""}")`);
