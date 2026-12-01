// Write a week's short lessons by hand, as the lesson firings do on Vercel but with no 300-second limit
// (docs/week-without-hands-slice.md). For a week the firings do not aim at: they write for the week the next Sunday
// build makes, so a week already begun with nothing built (a missed Saturday and a Sunday with no build) is written here,
// then built with week:build. Rounds of one lesson a tile, each under the lessons.write lock and recorded as a firing's
// is (by "hand"), until the week has no open day-slot, four rounds in a row write nothing (a listen tile can take
// several: its recording must be public domain in the US), or the run passes $25 (the run line, decided 20 Oct 2026).
// Another writer holding the week's lock is waited for.
//   npm run lessons:write -- --week 6 --plan          (the week's open day-slots; nothing spent or written)
//   npm run lessons:write -- --week 6
//   npm run lessons:write:live -- --week 6
// --start YYYY-MM-DD as week:build takes it (default: the week's own, else counted on from week 1's start). The lessons go
// into the library on review like the firings'; nothing here reaches a child: week:build makes the cards, the gate checks
// each, and a guardian's tap makes the week live (rule 5).

import { parseArgs } from "node:util";
import { setTimeout as sleep } from "node:timers/promises";
import { createClient } from "@supabase/supabase-js";
import { writeRound } from "../core/curation/lessons.ts";
import { makeRoundDeps } from "../core/curation/lessons-job.ts";
import { prepareWeek } from "../core/curation/week-job.ts";
import { meteredComplete, modelFor } from "../core/model.ts";
import { makeMeter } from "../core/runs.ts";
import { announceTarget } from "./target.ts";

const RUN_LINE = 25; // dollars: a run past this stops (CLAUDE.md, Stops)
const ROUND_SECONDS = 600; // no new try starts after this in a round; a try already going runs to its end
const WAIT_SECONDS = 60; // another writer has the week's lock: wait this long and try again,
const WAITS = 15; // this many times

announceTarget();
const { values: args } = parseArgs({
  options: {
    week: { type: "string" },
    start: { type: "string" },
    plan: { type: "boolean", default: false },
  },
});
const week = Number(args.week);
if (!Number.isInteger(week) || week < 1) throw new Error("Say which week: npm run lessons:write -- --week 6");
if (args.start && !/^\d{4}-\d{2}-\d{2}$/.test(args.start)) throw new Error("--start must be YYYY-MM-DD");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in the env file (.env.local, or .env.live.local for a :live script).");
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
// Fail before spending anything if a model isn't set: the writer's calls are on curate, the checker's on gate.
const models = { writer: modelFor("curate"), checker: modelFor("gate") };

const prepare = async () => {
  try {
    return await prepareWeek(db, { week, start: args.start });
  } catch (e) {
    console.error(`\nStopped: ${e instanceof Error ? e.message : String(e)}\nNothing was spent.`);
    process.exit(1);
  }
};
const first = await prepare();
const where = (gaps: { day: number; slot: string }[]) => gaps.map((g) => `day ${g.day} ${g.slot}`).join(", ");
console.log(`Week ${week}, starting ${first.start}: ${first.plan.slots.length} tiles a day${first.plan.slots.includes("puzzle") ? "" : " (no Puzzle: the trading boat is here)"}; ${first.plan.thread ? `the theme ${first.plan.thread.title} on one tile a day` : "no theme"}.`);
if (first.existing) console.log(`  The week has a theme row already (from ${first.existing.week_start}); lessons written here fill what it has not built.`);
if (first.gaps.length === 0) {
  console.log("Nothing to write: the library fills every day of the week.");
  process.exit(0);
}
console.log(`Open: ${first.gaps.length} day-slot${first.gaps.length === 1 ? "" : "s"} (${where(first.gaps)}).`);
console.log(`The writer on ${models.writer}, the checker on ${models.checker}. About $0.40 a lesson.`);
if (args.plan) {
  console.log("\n--plan: stopped before spending anything; nothing was written.");
  process.exit(0);
}

const names = first.children.map((c) => c.nickname);
let total = 0;
let empty = 0;
let waits = 0;
const began = Date.now();
for (let round = 1; ; round++) {
  const p = await prepare();
  if (p.gaps.length === 0) {
    console.log(`\nDone: every day of week ${week} has its short lessons. $${total.toFixed(2)} in all, ${Math.round((Date.now() - began) / 60_000)} minutes. Next: npm run week:build -- --week ${week} (the :live twin on live).`);
    break;
  }
  if (total >= RUN_LINE) {
    console.error(`\nStopped: this run has spent $${total.toFixed(2)}, past the $${RUN_LINE} line. Still open: ${where(p.gaps)}.`);
    process.exit(1);
  }
  const meter = makeMeter(); // each round its own tally, so its model_runs row counts it once
  const deps = makeRoundDeps(db, { complete: meteredComplete(meter), meter });
  console.log(`\nRound ${round}: writing for ${p.gaps.length} open day-slot${p.gaps.length === 1 ? "" : "s"}, one lesson a tile.`);
  const r = await writeRound(deps, { familyId: p.family.id, names, week, gaps: p.gaps, start: p.start, deadline: Date.now() + ROUND_SECONDS * 1000, by: "hand" });
  if (r.kind === "blocked") {
    if (++waits > WAITS) {
      console.error(`\nStopped: another writer has held week ${week}'s lock for ${WAITS} minutes. Run this again later.`);
      process.exit(1);
    }
    console.log(`  Another writer (a lesson firing or a Sunday build) is writing week ${week}: waiting ${WAIT_SECONDS} seconds.`);
    await sleep(WAIT_SECONDS * 1000);
    continue;
  }
  total += r.cost;
  if (r.kind === "failed") {
    console.error(`\nStopped: ${r.error}\n$${total.toFixed(2)} spent in all. Run this again: it writes only what is still open.`);
    process.exit(1);
  }
  for (const w of r.written) console.log(`  day ${w.day} ${w.slot}: ${w.title}${w.holiday ? ` (for ${w.holiday})` : ""}`);
  for (const m of r.missed) console.log(`  day ${m.day} ${m.slot}: none written this round (tried ${m.tried.map((t) => t.title).join("; ") || "nothing in time"})`);
  console.log(`  ${r.written.length} written, ${r.missed.length} not, $${r.cost.toFixed(2)}; $${total.toFixed(2)} in all.`);
  empty = r.written.length ? 0 : empty + 1;
  if (empty >= 4) {
    console.error(`\nStopped: four rounds in a row wrote nothing. Still open: ${where(p.gaps)}. The tries are on /parent; add lessons to plan/short-lessons.yaml, or run this again.`);
    process.exit(1);
  }
}
