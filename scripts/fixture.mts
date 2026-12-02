// Put the TEST database in a known state for a proof, and look at it. For quark-test only: it has no :live
// twin, and announceTarget() refuses when .env.local says live. Every command says what it is about to
// touch before it touches it, and names no child.
//   npm run fixture -- show <week>          what the week holds: status, and per day the ideas, cards and verdicts
//   npm run fixture -- unpass <week>        set the week's first passed card back to pending, clearing its gate notes
//   npm run fixture -- delete-week <week>   delete the week's theme with its ideas, cards and questions
//   npm run fixture -- clear-tile <week> <day> <slot>   delete one tile of one day (its ideas, cards and questions) and
//                                           keep its lesson, so author:day can be seen to write it from that lesson
//                                           (docs/author-live-slice.md, a half-built day)
//   npm run fixture -- audit [n]            the last n audit rows (default 12): when, what, and the target
//   npm run fixture -- runs [n]             the last n model runs (default 10): how long, and the calls and cost per job
//   npm run fixture -- speech [n]           the last n calls to Google for the tutor's voice and ears, and the lines stored
//   npm run fixture -- answers [n]          the last n answers on the wall (default 20) and the last sessions; a child is
//                                           "child 1" or "child 2", oldest first, never by name
//   npm run fixture -- words <date>         every card of a day: title, verdict, text, question, hints, reader notes, and an answer in the text
//   npm run fixture -- card <id>            one card: its words as shown, what "Read it to me" sends, and what is stored
//   npm run fixture -- numbers <week>       every number shape in the week's spoken words, and how each goes to the voice
//   npm run fixture -- lines <week>         per day and child, the lines the night's firing would make, their characters and cost
//   npm run fixture -- lines <date>         per child, each card on the wall that day, its id and how many of its lines are stored
//   npm run fixture -- day <date>           per child and slot, what the wall can show that day: each layer's verdict,
//                                           its item's approval, and the gate's reasons for a card held back
//   npm run fixture -- device <n>           pair a device to child n (1 or 2, oldest first) and print its cookie, so
//                                           the kid view can be asked with curl, as a paired iPad asks it
//   npm run fixture -- code <n>             a six-digit pairing code for child n, as /parent makes one, to type at /kid/pair
//   npm run fixture -- sign-in [n]          a one-time sign-in link on the dev server for guardian n (1, oldest first)
//   npm run fixture -- agenda-forget <key>  delete one of the family's own agenda entries (f-001), never one from the source
//   npm run fixture -- forget <device id>   forget that device, as "Forget this iPad" does
//   npm run fixture -- record-proof         set week 6 live and plant invented answers on its cards, one case of each fact
//                                           the record works out (docs/record-slice.md); record-proof check compares
//   npm run fixture -- judge [model]        the judge of a child's answer over slice 1's invented answers and the answers
//                                           to a hint, the word rule beside it (scripts/judge-table.mts); reads no database
//   npm run fixture -- today <date>         move that day's cards to today where the family lives and set their week
//                                           live, for a look on June's iPad when test's week has no card today
//   npm run fixture -- live <week>          set the week live on test, as the Looks-good tap would, so the wall shows it
//   npm run fixture -- clear <date>         delete every answer to that day's cards, so a look can start the day over
//   npm run fixture -- devices              the paired devices: id, child n, when paired and last seen, forgotten or not
//   npm run fixture -- places               the ladder places on test (docs/trading-boat-slice.md): child 1 at the older
//                                           boy's rungs, child 2 at the younger's; the trading boat's prices come from them
//   npm run fixture -- clear-math           delete the held Math tile's cards from test, with their questions, answers
//                                           and idea rows (docs/trading-boat-slice.md, The clean-up); once
//   npm run fixture -- boat <n>             child n's trading boat: money, boat, cargo, island, day and where he is
//   npm run fixture -- boat <n> money <m>   set child n's money to m, so the look can reach a boat's price (check 11)
//   npm run fixture -- boat <n> reset       start child n's trading boat over: his game and its log are deleted
//   npm run fixture -- boat <n> log         child n's trading log, as /parent shows it
//   npm run fixture -- week-check <week>    a week's checks with a known answer: days, tiles, Puzzle, each first card's item and credit
//   npm run fixture -- tries [n]            why the app's writer did not use each idea it tried, in its last n rounds (6)
//   npm run fixture -- lessons              the library: the file's lessons and the app's (docs/week-without-hands-slice.md),
//                                           how many no week has used per tile, and each lesson the app wrote, with its items
//   npm run fixture -- no-pick <week>       put test where live is on a Saturday nobody picked: the family's latest week is
//                                           renumbered <week>, and every file lesson no week has used is counted as that week's,
//                                           so the next week has no theme and no lessons, and the writer sees every title, as live
// The family's times tables for the trading boat, which put it on the wall, are `npm run boat:tables` (test) and
// `boat:tables:live`, not a fixture: scripts/boat-tables.mts.
// unpass only ever writes `pending`: nothing here can pass a card, so the gate stays the only thing that does; today
// moves a date and sets a week live, as a guardian's Looks-good tap would, and writes an audit row naming itself.

import { createClient } from "@supabase/supabase-js";
import { givesAway } from "../core/curation/cards.ts";
import { todayIn } from "../core/curation/week.ts";
import { sayCost } from "../core/prices.ts";
import type { CardRow } from "../core/wall/flow.ts";
import { forVoice, readLine, speechPath } from "../core/wall/speech.ts";
import { dayLines, nightLines, wallLines } from "../core/wall/speech-ahead.ts";
import { createHash, randomBytes, randomInt } from "node:crypto";
import { dayLogs, type TurnRow } from "../core/boat/log.ts";
import { announceTarget } from "./target.ts";

const TUTOR_VOICE = "en-US-Chirp3-HD-Sulafat"; // core/speech.ts, which only the server may import
const DEVICE_COOKIE = "quark_device"; // lib/pairing.ts, whose imports plain Node can't resolve

announceTarget();
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local.");
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

type Reply = { data: unknown; error: { message: string } | null };
function must<R extends Reply>(r: R, what: string): NonNullable<R["data"]> {
  if (r.error) throw new Error(`${what}: ${r.error.message}`);
  return (r.data ?? []) as NonNullable<R["data"]>;
}

const [command, arg] = process.argv.slice(2);
const families = must(await db.from("families").select("id"), "families") as { id: string }[];
if (families.length !== 1) throw new Error(`Expected one family, found ${families.length}.`);
const familyId = families[0].id;

async function theme(week: number) {
  if (!Number.isInteger(week) || week < 1) throw new Error("Say which week: npm run fixture -- show 1");
  const rows = must(await db.from("themes").select("id, title, status, week_start, plan_week").eq("family_id", familyId).eq("plan_week", week), "themes") as {
    id: string;
    title: string;
    status: string;
    week_start: string;
    plan_week: number;
  }[];
  if (rows.length === 0) throw new Error(`Week ${week} has no theme.`);
  return rows[0];
}

async function describe(themeId: string) {
  const [ideas, cards] = await Promise.all([
    db.from("ideas").select("day").eq("theme_id", themeId),
    db.from("cards").select("id, day, slot, layer, policy").eq("theme_id", themeId).order("day").order("slot").order("layer"),
  ]);
  const days = new Map<string, { cards: number; policy: Record<string, number> }>();
  for (const c of must(cards, "cards") as { id: string; day: string; policy: string }[]) {
    const d = days.get(c.day) ?? { cards: 0, policy: {} };
    d.cards += 1;
    d.policy[c.policy] = (d.policy[c.policy] ?? 0) + 1;
    days.set(c.day, d);
  }
  return { ideas: (must(ideas, "ideas") as unknown[]).length, days: [...days.entries()].sort() };
}

if (command === "show") {
  const t = await theme(Number(arg));
  const d = await describe(t.id);
  console.log(`Week ${t.plan_week}: "${t.title}", starting ${t.week_start}, status ${t.status}. ${d.ideas} ideas.`);
  for (const [day, c] of d.days) console.log(`  ${day}: ${c.cards} cards (${Object.entries(c.policy).map(([p, n]) => `${n} ${p}`).join(", ")})`);
} else if (command === "unpass") {
  const t = await theme(Number(arg));
  const found = must(
    await db.from("cards").select("id, day, slot, layer, policy_notes").eq("theme_id", t.id).eq("policy", "passed").order("day").order("slot").order("layer").limit(1),
    "cards",
  ) as { id: string; day: string; slot: string; layer: number; policy_notes: { validation?: string[] } | null }[];
  if (found.length === 0) throw new Error(`Week ${t.plan_week} has no passed card to set back.`);
  const c = found[0];
  console.log(`About to set the ${c.day} ${c.slot} card, layer ${c.layer}, of week ${t.plan_week} back to pending (its gate notes are cleared).`);
  // Only the card checks' own notes stay: the gate's verdict is what is taken back.
  const notes = c.policy_notes?.validation?.length ? { validation: c.policy_notes.validation } : null;
  const { error } = await db.from("cards").update({ policy: "pending", policy_notes: notes }).eq("id", c.id);
  if (error) throw new Error(`cards: ${error.message}`);
  console.log("Done. npm run gate -- --week N checks it again.");
} else if (command === "delete-week") {
  const t = await theme(Number(arg));
  const d = await describe(t.id);
  console.log(`About to delete week ${t.plan_week} ("${t.title}", starting ${t.week_start}, status ${t.status}): ${d.ideas} ideas and ${d.days.reduce((n, [, c]) => n + c.cards, 0)} cards over ${d.days.length} days, with their questions.`);
  const { error } = await db.from("themes").delete().eq("id", t.id);
  if (error) throw new Error(`themes: ${error.message}`);
  console.log("Done. Its audit rows and model runs stay.");
} else if (command === "clear-tile") {
  const [, , dayText, slot] = process.argv.slice(2);
  const t = await theme(Number(arg));
  const day = Number(dayText);
  if (!Number.isInteger(day) || day < 1 || day > 7 || !slot) throw new Error("npm run fixture -- clear-tile <week> <day> <slot>");
  const ideas = must(await db.from("ideas").select("id").eq("theme_id", t.id).eq("day", day).eq("slot", slot), "ideas") as { id: string }[];
  console.log(`About to delete week ${t.plan_week}, day ${day}, ${slot}: ${ideas.length} ideas with their cards and questions. Its lesson stays in plan_topics.`);
  const { error } = await db.from("ideas").delete().eq("theme_id", t.id).eq("day", day).eq("slot", slot);
  if (error) throw new Error(`ideas: ${error.message}`);
  console.log("Done.");
} else if (command === "runs") {
  // What recent runs spent, read-only: when, how long, and the calls and cost per job. Counts and money only.
  const n = arg ? Number(arg) : 10;
  const rows = must(await db.from("model_runs").select("kind, ok, days, started_at, finished_at, models, cost").eq("family_id", familyId).order("finished_at", { ascending: false }).limit(n), "model_runs") as {
    kind: string;
    ok: boolean;
    days: number | null;
    started_at: string;
    finished_at: string;
    models: { use: string; calls: number; cost: number | null; input: number; output: number }[];
    cost: number;
  }[];
  for (const r of rows.reverse()) {
    const seconds = Math.round((Date.parse(r.finished_at) - Date.parse(r.started_at)) / 1000);
    const calls = r.models.map((m) => `${m.use} ${m.calls} (${Math.round(m.input / 1000)}k in, ${Math.round(m.output / 1000)}k out, $${(m.cost ?? 0).toFixed(2)})`).join(", ");
    console.log(`${r.finished_at.slice(0, 19)}  ${r.kind}${r.ok ? "" : " (stopped)"}  ${r.days ?? "-"} day  ${seconds}s  ${calls}  $${Number(r.cost).toFixed(2)}`);
  }
} else if (command === "speech") {
  // The tutor's voice and ears, read-only: the last n calls to Google (a line said for the first time, or a clip
  // heard), and how many lines are stored per voice. Counts and money only: no child, no words.
  const n = arg ? Number(arg) : 10;
  const rows = must(await db.from("speech_runs").select("kind, model, characters, seconds, cost, created_at").eq("family_id", familyId).order("created_at", { ascending: false }).limit(n), "speech_runs") as {
    kind: string;
    model: string;
    characters: number;
    seconds: number;
    cost: number;
    created_at: string;
  }[];
  for (const r of rows.reverse()) {
    const size = r.kind === "say" ? `${r.characters} characters` : `${Number(r.seconds).toFixed(1)} s`;
    console.log(`${r.created_at.slice(0, 19)}  ${r.kind}  ${r.model}  ${size}  ${Number(r.cost).toFixed(5)}`);
  }
  const voices = must(await db.storage.from("content").list("speech"), "speech") as { name: string }[];
  for (const v of voices) {
    const files = must(await db.storage.from("content").list(`speech/${v.name}`, { limit: 1000 }), "speech") as unknown[];
    console.log(`Stored lines in ${v.name}: ${files.length}`);
  }
} else if (command === "answers") {
  // What the wall recorded, read-only (docs/wonder-wall-1-slice.md, decision 3).
  const n = arg ? Number(arg) : 20;
  const kids = must(await db.from("children").select("id").eq("family_id", familyId).order("birth_month"), "children") as { id: string }[];
  const who = (id: string) => `child ${kids.findIndex((k) => k.id === id) + 1}`;
  const rows = must(
    await db
      .from("attempts")
      .select("created_at, child_id, session_id, answer, correct, verdict, judged_by, reasoning, hints_used, seconds, mode, questions(cards(day, slot, layer))")
      .eq("family_id", familyId)
      .order("created_at", { ascending: false })
      .limit(n),
    "attempts",
  ) as unknown as {
    created_at: string;
    child_id: string;
    session_id: string;
    answer: string;
    correct: boolean | null;
    verdict: string | null;
    judged_by: string | null;
    reasoning: string | null;
    hints_used: number;
    seconds: number | null;
    mode: string;
    questions: { cards: { day: string; slot: string; layer: number } | null } | null;
  }[];
  for (const r of rows.reverse()) {
    const c = r.questions?.cards;
    const verdict = r.verdict ? `${r.verdict} (${r.judged_by})` : r.correct === null ? "open" : r.correct ? "right" : "not right";
    console.log(
      `${r.created_at.slice(0, 19)}  ${who(r.child_id)}  ${c ? `${c.day} ${c.slot} layer ${c.layer}` : "?"}  ${verdict}  hints ${r.hints_used}  ${r.seconds ?? "-"}s  session ${r.session_id.slice(0, 8)}  "${r.answer}"${r.reasoning ? `  judge: ${r.reasoning}` : ""}`,
    );
  }
  const sessions = must(
    await db.from("sessions").select("id, child_id, started_at, ended_at, ended_reason, device").eq("family_id", familyId).order("started_at", { ascending: false }).limit(6),
    "sessions",
  ) as { id: string; child_id: string; started_at: string; ended_at: string | null; ended_reason: string | null; device: string | null }[];
  console.log("Sessions, newest last:");
  for (const s of sessions.reverse()) {
    console.log(`  ${s.id.slice(0, 8)}  ${who(s.child_id)}  ${s.started_at.slice(0, 19)} to ${s.ended_at?.slice(0, 19) ?? "-"}  ${s.ended_reason ?? "open"}  device ${s.device?.slice(0, 8) ?? "-"}`);
  }
} else if (command === "day") {
  // What each child's wall can show on one day, read-only: per child and slot, each layer's verdict, whether its
  // item is approved, and the gate's reasons for a card held back. Rule 5 in rows, for a missing tile.
  if (!/^\d{4}-\d{2}-\d{2}$/.test(arg ?? "")) throw new Error("Say which day: npm run fixture -- day 2026-10-22");
  const kids = must(await db.from("children").select("id, careful_about").eq("family_id", familyId).order("birth_month"), "children") as {
    id: string;
    careful_about: string | null;
  }[];
  const rows = must(
    await db
      .from("cards")
      .select("child_id, slot, layer, policy, policy_notes, body, themes(status), ideas(content_items(approved)), questions(id)")
      .eq("family_id", familyId)
      .eq("day", arg)
      .order("slot")
      .order("layer"),
    "cards",
  ) as unknown as {
    child_id: string;
    slot: string;
    layer: number;
    policy: string;
    policy_notes: { validation?: string[]; gate?: { by: string; reasons: { rule: string; subject?: number; note: string }[] } } | null;
    body: { title?: string };
    themes: { status: string } | null;
    ideas: { content_items: { approved: boolean } | null } | null;
    questions: { id: string }[];
  }[];
  console.log(`${arg}: ${rows.length} cards, theme ${[...new Set(rows.map((r) => r.themes?.status))].join(", ") || "none"}.`);
  kids.forEach((k, i) => {
    // Whether a caution note is on file, never what it says.
    console.log(`child ${i + 1}${k.careful_about?.trim() ? ", with a caution note on file" : ""}:`);
    for (const r of rows.filter((r) => r.child_id === k.id)) {
      const item = r.ideas?.content_items ? (r.ideas.content_items.approved ? "item approved" : "item NOT approved") : "no item";
      const question = r.questions.length ? "" : ", no question";
      console.log(`  ${r.slot.padEnd(6)} layer ${r.layer}  ${r.policy.padEnd(7)}  ${item}${question}`);
      if (r.policy === "passed") continue;
      console.log(`      "${r.body?.title ?? ""}"`);
      for (const why of r.policy_notes?.gate?.reasons ?? []) {
        console.log(`      ${r.policy_notes!.gate!.by}: ${why.rule}${why.subject ? ` (subject ${why.subject})` : ""}: ${why.note}`);
      }
      for (const v of r.policy_notes?.validation ?? []) console.log(`      card check: ${v}`);
    }
  });
} else if (command === "words") {
  // Every card of one day, read-only, for reading the card prompt's work: per child, slot and layer, the title, the
  // verdict, the text, the question, the gate's reader notes, and "ANSWER IN TEXT" when the text already holds an
  // accepted answer by the hint check's word rule (card v6: never the answer before the question). Test only.
  if (!/^\d{4}-\d{2}-\d{2}$/.test(arg ?? "")) throw new Error("Say which day: npm run fixture -- words 2026-10-25");
  const kids = must(await db.from("children").select("id").eq("family_id", familyId).order("birth_month"), "children") as { id: string }[];
  const rows = must(
    await db.from("cards").select("child_id, slot, layer, policy, policy_notes, body, questions(answer_key)").eq("family_id", familyId).eq("day", arg).order("slot").order("layer"),
    "cards",
  ) as unknown as {
    child_id: string;
    slot: string;
    layer: number;
    policy: string;
    policy_notes: { gate?: { reader?: string[] } } | null;
    body: { title: string; text: string; question: string; hints: string[] };
    questions: { answer_key: { accept: string[]; rubric: string } }[];
  }[];
  let inText = 0;
  let notes = 0;
  kids.forEach((k, i) => {
    console.log(`\nchild ${i + 1}:`);
    for (const r of rows.filter((r) => r.child_id === k.id)) {
      const key = r.questions[0]?.answer_key ?? { accept: [], rubric: "" };
      const gives = givesAway(r.body.text, key);
      if (gives) inText += 1;
      const reader = r.policy_notes?.gate?.reader ?? [];
      notes += reader.length;
      console.log(`\n  ${r.slot} layer ${r.layer}, ${r.policy}: "${r.body.title}"${gives ? "  ANSWER IN TEXT" : ""}`);
      console.log(`    ${r.body.text}\n    Q: ${r.body.question}\n    Accept: ${key.accept.join("; ") || "(open)"}`);
      r.body.hints.forEach((h, j) => console.log(`    Hint ${j + 1}: ${h}`));
      for (const n of reader) console.log(`    Reader: ${n}`);
    }
  });
  console.log(`\n${rows.length} cards; ${inText} with an accepted answer in the text; ${notes} reader notes.`);
} else if (command === "card") {
  // One card, read-only: the words the card page shows, the line "Read it to me" says, and, on a card written
  // before card v6, the writer's read_aloud (never said), each with whether it is stored in the tutor's voice.
  // Test only: it prints a card.
  if (!arg) throw new Error("Say which card: npm run fixture -- card <card id>");
  const row = must(await db.from("cards").select("day, slot, layer, body").eq("family_id", familyId).eq("id", arg).maybeSingle(), "cards") as {
    day: string;
    slot: string;
    layer: number;
    body: { title: string; text: string; read_aloud?: string; question: string };
  };
  const stored = async (text: string) => ((await db.storage.from("content").createSignedUrl(speechPath(TUTOR_VOICE, text.trim()), 60)).data ? "stored" : "not stored");
  console.log(`${row.day} ${row.slot} layer ${row.layer}: ${row.body.title}`);
  const parts: [string, string][] = [
    ["text, shown", row.body.text],
    ["question, shown", row.body.question],
    ["Read it to me sends to the voice", forVoice(readLine(row.body))],
    ...(row.body.read_aloud ? [["read_aloud, never said", row.body.read_aloud] as [string, string]] : []),
  ];
  for (const [name, text] of parts) console.log(`\n${name}, ${await stored(text)}:\n  ${text}`);
} else if (command === "numbers") {
  // Every number in the week's spoken words (text, question, hints, handoff), grouped by its shape (each digit
  // shown as 9), with how often it comes, how it goes to the voice (forVoice()) and a few examples. Test only: it
  // prints card words.
  const t = await theme(Number(arg));
  const rows = must(await db.from("cards").select("body").eq("theme_id", t.id), "cards") as { body: { text: string; question: string; hints: string[]; handoff: string } }[];
  const shapes = new Map<string, { count: number; examples: Set<string> }>();
  for (const { body } of rows) {
    for (const words of [body.text, body.question, body.handoff, ...body.hints]) {
      for (const m of words.matchAll(/(?:\S+\s){0,2}\S*\d\S*(?:\s\S+){0,2}/g)) {
        for (const token of m[0].match(/\S*\d\S*/g) ?? []) {
          const shape = token.replace(/\d/g, "9");
          const s = shapes.get(shape) ?? { count: 0, examples: new Set<string>() };
          s.count += 1;
          if (s.examples.size < 3) s.examples.add(m[0]);
          shapes.set(shape, s);
        }
      }
    }
  }
  for (const [shape, s] of [...shapes.entries()].sort((a, b) => b[1].count - a[1].count)) {
    const sent = forVoice(shape) === shape ? "as written" : `sent as ${forVoice(shape)}`;
    console.log(`${shape}  ×${s.count}  ${sent}  ${[...s.examples].map((e) => `“${e}”`).join("  ")}`);
  }
} else if (command === "lines" && /^\d{4}-\d{2}-\d{2}$/.test(arg ?? "")) {
  // One day, read-only: per child, each card the wall can show, its id and title, and how many of its lines are
  // stored in the tutor's voice, made ahead or by a tap. For picking a card for a look before and after a firing.
  const kids = must(await db.from("children").select("id").eq("family_id", familyId).order("birth_month"), "children") as { id: string }[];
  const rows = must(
    await db
      .from("cards")
      .select("id, family_id, child_id, day, slot, layer, policy, body, themes(status, family_id), ideas(content_item_id, content_items(approved)), questions(id)")
      .eq("family_id", familyId)
      .eq("day", arg),
    "cards",
  ) as unknown as (Omit<CardRow, "theme" | "item" | "itemId" | "question"> & {
    themes: { status: string; family_id: string } | null;
    ideas: { content_item_id: string | null; content_items: { approved: boolean } | null } | null;
    questions: { id: string }[];
  })[];
  const asRow = (r: (typeof rows)[number]): CardRow => ({
    ...r,
    theme: r.themes,
    itemId: r.ideas?.content_item_id ?? null,
    item: r.ideas?.content_items ? ({ approved: r.ideas.content_items.approved } as CardRow["item"]) : null,
    question: r.questions[0] ? { id: r.questions[0].id, prompt: "", answer_key: { accept: [], rubric: "" } } : null,
  });
  const stored = async (path: string) => !!(await db.storage.from("content").createSignedUrl(path, 60)).data;
  for (const [i, k] of kids.entries()) {
    const lines = dayLines(rows.filter((r) => r.child_id === k.id).map(asRow), { familyId, childId: k.id, deviceId: "" }, arg, TUTOR_VOICE);
    console.log(`child ${i + 1}: ${lines.length} lines on the wall`);
    for (const id of [...new Set(lines.map((l) => l.cardId))]) {
      const own = lines.filter((l) => l.cardId === id);
      const r = rows.find((x) => x.id === id)!;
      const kept = await Promise.all(own.map((l) => stored(l.path)));
      console.log(`  ${r.slot.padEnd(6)} layer ${r.layer}  ${id}  "${r.body.title}"  read line ${kept[0] ? "stored" : "not stored"}, ${kept.filter(Boolean).length} of ${own.length} stored`);
    }
  }
} else if (command === "lines") {
  // What the night's firing would make for each day of a week (docs/lines-ahead-slice.md), per child: the lines its
  // passed cards give, through the firing's own dayLines(), as if the week were live, with their characters and
  // what they come to at list price. Read-only, and it prints no card's words.
  const t = await theme(Number(arg));
  const kids = must(await db.from("children").select("id").eq("family_id", familyId).order("birth_month"), "children") as { id: string }[];
  const rows = must(
    await db.from("cards").select("id, child_id, day, slot, layer, policy, body, questions(id)").eq("theme_id", t.id).eq("policy", "passed").order("day"),
    "cards",
  ) as unknown as { id: string; child_id: string; day: string; slot: string; layer: number; policy: string; body: CardRow["body"]; questions: { id: string }[] }[];
  const asLive = (r: (typeof rows)[number]): CardRow => ({
    ...r,
    family_id: familyId,
    theme: { status: "live", family_id: familyId },
    itemId: null,
    item: null,
    question: r.questions[0] ? { id: r.questions[0].id, prompt: "", answer_key: { accept: [], rubric: "" } } : null,
  });
  const wall = wallLines(TUTOR_VOICE);
  console.log(`Week ${t.plan_week} (${t.status}), from ${t.week_start}: ${rows.length} passed cards. The wall's own sentences: ${wall.length} lines, ${wall.reduce((a, l) => a + l.text.length, 0)} characters, made once ever.`);
  const all = { lines: 0, characters: 0, read: 0, readCharacters: 0, longest: 0 };
  const days = [...new Set(rows.map((r) => r.day))];
  for (const day of days) {
    const per = kids.map((k) =>
      dayLines(rows.filter((r) => r.day === day && r.child_id === k.id).map(asLive), { familyId, childId: k.id, deviceId: "" }, day, TUTOR_VOICE),
    );
    const night = nightLines([], per);
    const characters = night.reduce((a, l) => a + l.text.length, 0);
    all.lines += night.length;
    all.characters += characters;
    for (const l of per.flat().filter((l) => l.rank === 0)) {
      all.read += 1;
      all.readCharacters += l.text.length;
    }
    all.longest = Math.max(all.longest, ...night.map((l) => l.text.length));
    const cards = kids.map((k) => rows.filter((r) => r.day === day && r.child_id === k.id).length);
    console.log(
      `${day}: ${per.map((p, i) => `child ${i + 1} ${cards[i]} cards, ${p.length} lines`).join("; ")}; ${night.length} files, ${characters.toLocaleString()} characters, $${sayCost(characters).toFixed(2)} at list price`,
    );
  }
  const n = days.length || 1;
  console.log(
    `A day on average: ${(all.lines / n).toFixed(0)} lines, ${Math.round(all.characters / n).toLocaleString()} characters, $${sayCost(all.characters / n).toFixed(2)}; ` +
      `read lines ${Math.round(all.read / n)} a day, about ${Math.round(all.readCharacters / Math.max(all.read, 1))} characters each; the longest line ${all.longest}. ` +
      `A 30-day month at this rate: ${Math.round((all.characters / n) * 30).toLocaleString()} characters.`,
  );
} else if (command === "sign-in") {
  // A one-time sign-in link on the dev server for test's guardian n (oldest first), made by the service role's
  // generateLink, which sends no email (docs/agenda-slice.md: Code's checks without Chrome). Test only: this script reads
  // .env.local alone, and announceTarget refuses live values there.
  const gs = must(await db.from("guardians").select("auth_user_id, display_name").eq("family_id", familyId).eq("active", true).order("created_at"), "guardians") as { auth_user_id: string; display_name: string }[];
  const g = gs[Number(arg ?? 1) - 1];
  if (!g) throw new Error(`Say which guardian, 1 to ${gs.length}: npm run fixture -- sign-in 1`);
  const user = await db.auth.admin.getUserById(g.auth_user_id);
  if (user.error || !user.data.user?.email) throw new Error(`The guardian's account: ${user.error?.message ?? "no email"}`);
  const link = await db.auth.admin.generateLink({ type: "magiclink", email: user.data.user.email });
  if (link.error) throw new Error(`generateLink: ${link.error.message}`);
  console.log(`A one-time sign-in link for ${g.display_name}, on test, for the dev server:\n${process.env.DEV_ORIGIN ?? "http://localhost:3000"}/auth/confirm?token_hash=${link.data.properties.hashed_token}&type=magiclink`);
} else if (command === "agenda-forget") {
  // Delete one of the family's own agenda entries on test (docs/agenda-slice.md: Code's check that a guardian can add
  // one leaves nothing behind). Never an entry from the source; the page itself deletes nothing.
  if (!/^f-\d{3}$/.test(arg ?? "")) throw new Error("Say which of the family's own entries: npm run fixture -- agenda-forget f-001");
  const gone = must(await db.from("agenda_entries").delete().eq("family_id", familyId).eq("origin", "family").eq("key", arg).select("key"), "agenda_entries") as { key: string }[];
  console.log(gone.length ? `Deleted ${arg}.` : `No entry ${arg} of the family's own.`);
} else if (command === "audit") {
  const n = arg ? Number(arg) : 12;
  const rows = must(await db.from("audit_log").select("created_at, action, target").eq("family_id", familyId).order("created_at", { ascending: false }).limit(n), "audit_log") as {
    created_at: string;
    action: string;
    target: unknown;
  }[];
  for (const r of rows.reverse()) console.log(`${r.created_at}  ${r.action}  ${JSON.stringify(r.target)}`);
} else if (command === "device") {
  // A device row as claim_device_pairing writes it, without the six digits: the token is printed once and only
  // its hash is kept (lib/pairing.ts).
  const kids = must(await db.from("children").select("id").eq("family_id", familyId).order("birth_month"), "children") as { id: string }[];
  const child = kids[Number(arg) - 1];
  if (!child) throw new Error(`Say which child, 1 to ${kids.length}: npm run fixture -- device 1`);
  const token = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const [row] = must(await db.from("devices").insert({ family_id: familyId, child_id: child.id, token_hash: tokenHash }).select("id"), "devices") as { id: string }[];
  console.log(`Paired device ${row.id} to child ${arg}. Its cookie:\n${DEVICE_COOKIE}=${token}\nForget it after: npm run fixture -- forget ${row.id}`);
} else if (command === "code") {
  // A six-digit pairing code for child n, as /parent makes one (app/parent/actions.ts), for pairing the laptop's
  // browser at /kid/pair on the dev server without signing in as a guardian. It lasts ten minutes and is printed
  // once; only its hash is kept, as a guardian's would be.
  const kids = must(await db.from("children").select("id").eq("family_id", familyId).order("birth_month"), "children") as { id: string }[];
  const child = kids[Number(arg) - 1];
  if (!child) throw new Error(`Say which child, 1 to ${kids.length}: npm run fixture -- code 1`);
  const [guardian] = must(await db.from("guardians").select("id").eq("family_id", familyId).order("created_at").limit(1), "guardians") as { id: string }[];
  if (!guardian) throw new Error("Test's family has no guardian to make the code as.");
  const code = randomInt(0, 1_000_000).toString().padStart(6, "0");
  const codeHash = createHash("sha256").update(code).digest("hex");
  must(await db.from("device_pairings").insert({ family_id: familyId, child_id: child.id, code_hash: codeHash, created_by: guardian.id }).select("id"), "device_pairings");
  console.log(`Pairing code for child ${arg}: ${code}. Type it at /kid/pair on the dev server within ten minutes.`);
} else if (command === "forget") {
  must(await db.from("devices").update({ revoked_at: new Date().toISOString() }).eq("family_id", familyId).eq("id", arg).select("id"), "devices");
  console.log(`Forgot device ${arg}.`);
} else if (command === "today") {
  // For a look on June's iPad (docs/judge-slice.md, stop 2): test's week may have no card today. Every card of the day
  // named keeps its verdict and moves to today, and its week goes live. Test only, as everything here.
  if (!/^\d{4}-\d{2}-\d{2}$/.test(arg ?? "")) throw new Error("Say which day to move: npm run fixture -- today 2026-10-25");
  const tz = (must(await db.from("families").select("timezone").eq("id", familyId).single(), "families") as { timezone: string }).timezone;
  const to = todayIn(tz);
  const cards = must(await db.from("cards").select("id, theme_id, policy").eq("family_id", familyId).eq("day", arg), "cards") as { id: string; theme_id: string; policy: string }[];
  if (cards.length === 0) throw new Error(`No cards on ${arg}.`);
  const themes = [...new Set(cards.map((c) => c.theme_id))];
  if (themes.length !== 1) throw new Error(`The cards of ${arg} are in ${themes.length} weeks; expected one.`);
  const today = must(await db.from("cards").select("id").eq("family_id", familyId).eq("day", to), "cards") as unknown[];
  if (today.length) throw new Error(`${to} already has ${today.length} cards; nothing moved.`);
  console.log(`About to move the ${cards.length} cards of ${arg} (${cards.filter((c) => c.policy === "passed").length} passed) to ${to}, and set their week live.`);
  must(await db.from("cards").update({ day: to }).eq("family_id", familyId).eq("day", arg).select("id"), "cards");
  must(await db.from("themes").update({ status: "live" }).eq("family_id", familyId).eq("id", themes[0]).select("id"), "themes");
  must(await db.from("audit_log").insert({ family_id: familyId, guardian_id: null, action: "fixture.today", target: { from: arg, to, theme: themes[0] } }).select("id"), "audit_log");
  console.log(`Done. ${to} has the cards of ${arg}, and the week is live on test.`);
} else if (command === "live") {
  // For a look on June's iPad with the test view: the wall shows a live week only.
  const t = await theme(Number(arg));
  console.log(`About to set week ${t.plan_week} ("${t.title}", starting ${t.week_start}, status ${t.status}) live on test.`);
  must(await db.from("themes").update({ status: "live" }).eq("family_id", familyId).eq("id", t.id).select("id"), "themes");
  must(await db.from("audit_log").insert({ family_id: familyId, guardian_id: null, action: "fixture.live", target: { theme: t.id } }).select("id"), "audit_log");
  console.log("Done.");
} else if (command === "clear") {
  // For a look on test: every attempt on the questions of that day's cards goes, for both children, so the wall shows
  // the day fresh. It writes an audit row.
  if (!/^\d{4}-\d{2}-\d{2}$/.test(arg ?? "")) throw new Error("Say which day: npm run fixture -- clear 2026-11-11");
  const cards = must(await db.from("cards").select("id").eq("family_id", familyId).eq("day", arg), "cards") as { id: string }[];
  const questions = cards.length ? (must(await db.from("questions").select("id").in("card_id", cards.map((c) => c.id)), "questions") as { id: string }[]) : [];
  const gone = questions.length ? (must(await db.from("attempts").delete().in("question_id", questions.map((q) => q.id)).select("id"), "attempts") as unknown[]) : [];
  must(await db.from("audit_log").insert({ family_id: familyId, guardian_id: null, action: "fixture.clear", target: { day: arg, attempts: gone.length } }).select("id"), "audit_log");
  console.log(`Deleted ${gone.length} answers to the cards of ${arg}.`);
} else if (command === "devices") {
  const kids = (must(await db.from("children").select("id").eq("family_id", familyId).order("birth_month"), "children") as { id: string }[]).map((k) => k.id);
  const rows = must(await db.from("devices").select("id, child_id, created_at, last_seen, revoked_at").eq("family_id", familyId).order("created_at"), "devices") as {
    id: string;
    child_id: string;
    created_at: string;
    last_seen: string | null;
    revoked_at: string | null;
  }[];
  for (const d of rows) console.log(`${d.id}  child ${kids.indexOf(d.child_id) + 1}  paired ${d.created_at.slice(0, 16)}  seen ${d.last_seen?.slice(0, 16) ?? "never"}${d.revoked_at ? "  forgotten" : ""}`);
} else if (command === "places") {
  // The boys' starting places on the parents' ladder (docs/math-tutor-proposal.md, The ladder), on test's two invented
  // children, oldest first. The trading boat's prices and the most in one sum come from them.
  const PLACES: Record<1 | 2, { done: string[]; working: string[] }> = {
    1: { done: ["add-20", "add-100", "place-value"], working: ["add-1000", "groups-of", "times-2-5-10"] },
    2: { done: ["add-20", "add-100", "place-value", "groups-of", "times-2-5-10"], working: ["times-3-4"] },
  };
  const kids = must(await db.from("children").select("id").eq("family_id", familyId).order("birth_month"), "children") as { id: string }[];
  if (kids.length !== 2) throw new Error(`Expected two children on test, found ${kids.length}.`);
  const skills = new Map((must(await db.from("skills").select("id, key").not("key", "is", null), "skills") as { id: string; key: string }[]).map((s) => [s.key, s.id]));
  if (!skills.size) throw new Error("skills holds no ladder: run npm run ladder:import.");
  for (const n of [1, 2] as const) {
    const kid = kids[n - 1];
    const p = PLACES[n];
    console.log(`About to set child ${n}: done ${p.done.join(", ")}; working ${p.working.join(", ")}. Any other place of child ${n} is cleared.`);
    must(await db.from("mastery").delete().eq("child_id", kid.id).select("child_id"), "mastery");
    const rows = [...p.done.map((k) => ({ key: k, place: "done" })), ...p.working.map((k) => ({ key: k, place: "working" }))].map((r) => {
      const id = skills.get(r.key);
      if (!id) throw new Error(`No rung "${r.key}" in skills.`);
      return { child_id: kid.id, skill_id: id, place: r.place };
    });
    must(await db.from("mastery").insert(rows).select("child_id"), "mastery");
  }
  console.log("Done.");
} else if (command === "clear-math") {
  // The held Math tile's cards on test (docs/trading-boat-slice.md, The clean-up): every card whose body carries a math
  // part, the answers to it first (attempts do not cascade), then the math days' shared idea rows, whose delete takes
  // their cards and questions with it. Test only, as everything here; it writes an audit row.
  const cards = must(await db.from("cards").select("id, idea_id, day").eq("family_id", familyId).not("body->math", "is", null), "cards") as { id: string; idea_id: string; day: string }[];
  const questions = cards.length ? (must(await db.from("questions").select("id").in("card_id", cards.map((c) => c.id)), "questions") as { id: string }[]) : [];
  const ideas = [...new Set(cards.map((c) => c.idea_id))];
  console.log(`About to delete ${cards.length} math cards on ${new Set(cards.map((c) => c.day)).size} days, their ${questions.length} questions and the answers to them, and ${ideas.length} math idea rows.`);
  const gone = questions.length ? (must(await db.from("attempts").delete().in("question_id", questions.map((q) => q.id)).select("id"), "attempts") as unknown[]) : [];
  if (ideas.length) must(await db.from("ideas").delete().in("id", ideas).is("topic_id", null).select("id"), "ideas");
  const left = must(await db.from("cards").select("id").eq("family_id", familyId).not("body->math", "is", null), "cards") as unknown[];
  if (left.length) throw new Error(`${left.length} math cards are still there.`);
  must(await db.from("audit_log").insert({ family_id: familyId, guardian_id: null, action: "fixture.clear-math", target: { cards: cards.length, attempts: gone.length, ideas: ideas.length } }).select("id"), "audit_log");
  console.log(`Deleted ${gone.length} answers, ${ideas.length} idea rows and, with them, ${cards.length} math cards. None is left.`);
} else if (command === "boat") {
  // The trading boat on test (docs/trading-boat-slice.md): look at a child's game, set his money, or start it over.
  const [what, amount] = process.argv.slice(4);
  const kids = must(await db.from("children").select("id").eq("family_id", familyId).order("birth_month"), "children") as { id: string }[];
  const kid = kids[Number(arg) - 1];
  if (!kid) throw new Error("Say which child: npm run fixture -- boat 1");
  if (what === "money") {
    const m = Number(amount);
    if (!Number.isInteger(m) || m < 0) throw new Error("Say how much: npm run fixture -- boat 1 money 720");
    console.log(`About to set child ${arg}'s trading boat money to $${m}.`);
    must(await db.from("boat_games").upsert({ child_id: kid.id, family_id: familyId, money: m, updated_at: new Date().toISOString() }).select("child_id"), "boat_games");
    must(await db.from("audit_log").insert({ family_id: familyId, guardian_id: null, action: "fixture.boat-money", target: { child: Number(arg), money: m } }).select("id"), "audit_log");
    console.log("Done.");
  } else if (what === "log") {
    // The parents' log as /parent shows it (core/boat/log.ts), for a look from the command line.
    const rows = must(
      await db.from("boat_turns").select("day, played_on, trade, kind, island, good, count, price, step, expected, answer, verdict, short, money").eq("child_id", kid.id).order("created_at"),
      "boat_turns",
    ) as TurnRow[];
    for (const d of dayLogs(rows)) {
      console.log(d.head);
      for (const line of d.lines) console.log(`  - ${line}`);
    }
    if (!rows.length) console.log(`Child ${arg} has no trading yet.`);
  } else if (what === "reset") {
    console.log(`About to delete child ${arg}'s trading boat and its log, so it starts over at home with $20.`);
    const turns = must(await db.from("boat_turns").delete().eq("child_id", kid.id).select("id"), "boat_turns") as unknown[];
    must(await db.from("boat_games").delete().eq("child_id", kid.id).select("child_id"), "boat_games");
    must(await db.from("audit_log").insert({ family_id: familyId, guardian_id: null, action: "fixture.boat-reset", target: { child: Number(arg), turns: turns.length } }).select("id"), "audit_log");
    console.log(`Deleted the game and ${turns.length} log rows.`);
  } else {
    const g = must(await db.from("boat_games").select("money, space, cargo, island, sailing, today").eq("child_id", kid.id).maybeSingle(), "boat_games") as {
      money: number;
      space: number;
      cargo: { good: string; count: number; paid: number }[];
      island: string;
      sailing: { good: string; island: string; price: number } | null;
      today: { n: number; on: string; stop: string } | null;
    } | null;
    // must() gives [] for no row.
    if (!g || Array.isArray(g)) console.log(`Child ${arg} has not played yet.`);
    else {
      console.log(`Child ${arg}: $${g.money}, a ${g.space}-crate boat, on ${g.island}; day ${g.today?.n ?? "-"} (${g.today?.on ?? "-"}) at ${g.today?.stop ?? "-"}.`);
      console.log(`  On board: ${g.cargo.length ? g.cargo.map((l) => `${l.count} ${l.good} (paid $${l.paid})`).join(", ") : "nothing"}.`);
      if (g.sailing) console.log(`  Sailing on the ${g.sailing.good} rumor to ${g.sailing.island}, at $${g.sailing.price}.`);
    }
  }
} else if (command === "week-check") {
  // A week's checks with a known answer (docs/week-without-hands-slice.md, stop 2): its days, its tiles, Puzzle or not,
  // each first card's picture or recording, its credit line as the week page and the wall build it, and the gate.
  const week = Number(arg);
  const theme = must(await db.from("themes").select("id, week_start, status, plan_week").eq("family_id", familyId).eq("plan_week", week).single(), "themes") as { id: string; week_start: string; status: string };
  const kids = must(await db.from("children").select("id, nickname").eq("family_id", familyId).order("birth_month"), "children") as { id: string; nickname: string }[];
  const cards = must(
    await db.from("cards").select("child_id, day, slot, layer, policy, ideas(content_item_id, plan_topics(key, title))").eq("theme_id", theme.id),
    "cards",
  ) as unknown as { child_id: string; day: string; slot: string; layer: number; policy: string; ideas: { content_item_id: string | null; plan_topics: { key: string; title: string } | null } | null }[];
  const itemIds = [...new Set(cards.map((c) => c.ideas?.content_item_id).filter((id): id is string => !!id))];
  const items = new Map(
    (must(await db.from("content_items").select("id, type, title, creator, license, attribution, metadata, content_sources(name)").in("id", itemIds), "content_items") as unknown as {
      id: string; type: string; title: string | null; creator: string | null; license: string; attribution: string | null; metadata: { date?: string } | null; content_sources: { name: string } | null;
    }[]).map((i) => [i.id, i]),
  );
  const days = [...new Set(cards.map((c) => c.day))].sort();
  const slots = [...new Set(cards.map((c) => c.slot))];
  console.log(`Week ${week} (theme ${theme.id}), from ${theme.week_start}, status ${theme.status}: days ${days.join(", ")}; tiles ${slots.join(", ")}; Puzzle cards: ${cards.filter((c) => c.slot === "puzzle").length}.`);
  for (const k of kids) {
    const mine = cards.filter((c) => c.child_id === k.id);
    const byPolicy = mine.reduce<Record<string, number>>((a, c) => ((a[c.policy] = (a[c.policy] ?? 0) + 1), a), {});
    console.log(`  child ${kids.indexOf(k) + 1}: ${mine.length} cards (${Object.entries(byPolicy).map(([p, n]) => `${p} ${n}`).join(", ")}); per day ${days.map((d) => mine.filter((c) => c.day === d).length).join("/")}.`);
  }
  const { credit, creditProblem } = await import("../core/content/credit.ts");
  console.log("First cards (layer 1), one line per day and tile, both children:");
  for (const d of days) {
    for (const s of ["look", "wonder", "listen", "then", "puzzle"]) {
      const firsts = cards.filter((c) => c.day === d && c.slot === s && c.layer === 1);
      if (!firsts.length) continue;
      const missing = firsts.filter((c) => !c.ideas?.content_item_id).length;
      const held = firsts.filter((c) => c.policy !== "passed").length;
      const item = items.get(firsts.find((c) => c.ideas?.content_item_id)?.ideas?.content_item_id ?? "");
      const line = item ? credit({ type: item.type, title: item.title ?? "Untitled", creator: item.creator, date: item.metadata?.date ?? null, source: item.content_sources?.name ?? null, license: item.license, attribution: item.attribution }) : null;
      const wrongKind = item && (s === "listen" ? item.type !== "audio" : item.type !== "image");
      console.log(`  day ${d} ${s}: ${firsts[0].ideas?.plan_topics?.key ?? "?"}; ${missing ? `${missing} WITHOUT an item` : `${item?.type}${wrongKind ? " (WRONG KIND)" : ""}`}${held ? `; ${held} held back` : ""}\n      ${line ? `${line.title} | ${line.lines.join(" | ")}${creditProblem(line) ? `
      CREDIT READS WRONG: ${creditProblem(line)}` : ""}` : "(no credit)"}`);
    }
  }
} else if (command === "tries") {
  // Why the app's writer did not use each idea, in its last rounds: the lessons.write end rows (no row names a child).
  const rows = must(
    await db.from("audit_log").select("created_at, target").eq("family_id", familyId).eq("action", "lessons.write").eq("target->>outcome", "wrote").order("created_at", { ascending: false }).limit(Number(arg ?? 6)),
    "audit_log",
  ) as { created_at: string; target: { missed?: { slot: string; day: number; tried: { title: string; why: string }[] }[] } }[];
  for (const r of rows) for (const m of r.target.missed ?? []) for (const t of m.tried) console.log(`${r.created_at.slice(0, 16)} day ${m.day} ${m.slot}: ${t.title}\n    ${t.why}`);
} else if (command === "lessons") {
  const rows = must(await db.from("plan_topics").select("id, key, slot, title, subject, position, sources").eq("kind", "short").eq("grade_band", "2-3").order("position"), "plan_topics") as {
    id: string;
    key: string;
    slot: string;
    title: string;
    subject: string;
    position: number;
    sources: { url: string; license: string }[];
  }[];
  const themes = must(await db.from("themes").select("plan_week, topic_ids").eq("family_id", familyId), "themes") as { plan_week: number | null; topic_ids: string[] }[];
  const used = new Set(themes.flatMap((t) => t.topic_ids ?? []));
  const app = rows.filter((r) => r.key.startsWith("app/"));
  console.log(`The library: ${rows.length - app.length} lessons from the file, ${app.length} written by the app. Weeks built: ${themes.map((t) => t.plan_week).join(", ") || "none"}.`);
  for (const slot of ["look", "wonder", "listen", "then", "puzzle"]) {
    console.log(`  ${slot}: ${rows.filter((r) => r.slot === slot && !used.has(r.id)).length} no week has used`);
  }
  for (const r of app) console.log(`  ${r.position} ${r.slot} ${r.key.split("/")[1]}: ${r.title} (${r.subject}) ${used.has(r.id) ? "[used]" : ""}\n      ${r.sources.map((x) => `${x.url} (${x.license})`).join("\n      ")}`);
} else if (command === "drop-lesson") {
  // One lesson the app wrote, taken out of test's library before any week uses it (a repeat, say), so the writer
  // writes that tile's day again.
  const rows = must(await db.from("plan_topics").select("id, key").like("key", `app/${arg}/%`), "plan_topics") as { id: string; key: string }[];
  if (rows.length === 0) throw new Error(`No lesson the app wrote has the key ${arg}.`);
  const themes = must(await db.from("themes").select("topic_ids").eq("family_id", familyId), "themes") as { topic_ids: string[] }[];
  if (themes.some((t) => rows.some((r) => (t.topic_ids ?? []).includes(r.id)))) throw new Error(`A week already uses ${arg}; delete that week first.`);
  console.log(`About to delete the app's lesson ${arg} (${rows.length} rows) from test's library.`);
  must(await db.from("plan_topics").delete().in("id", rows.map((r) => r.id)).select("id"), "plan_topics");
  must(await db.from("audit_log").insert({ family_id: familyId, guardian_id: null, action: "fixture.drop-lesson", target: { key: arg } }).select("id"), "audit_log");
  console.log("Done.");
} else if (command === "no-pick") {
  const week = Number(arg);
  if (!Number.isInteger(week) || week < 2) throw new Error("Say the week number test's latest week becomes: npm run fixture -- no-pick 5");
  const themes = must(await db.from("themes").select("id, plan_week, week_start, topic_ids").eq("family_id", familyId).order("week_start"), "themes") as { id: string; plan_week: number | null; week_start: string; topic_ids: string[] }[];
  if (themes.length === 0) throw new Error("Test has no week to renumber.");
  const latest = themes.at(-1)!;
  const used = new Set(themes.flatMap((t) => t.topic_ids ?? []));
  const lessons = must(await db.from("plan_topics").select("id, key").eq("kind", "short").like("key", "short/%"), "plan_topics") as { id: string; key: string }[];
  const unused = lessons.filter((l) => !used.has(l.id));
  console.log(`About to renumber test's latest week (from ${latest.week_start}) from week ${latest.plan_week} to week ${week}, and count ${unused.length / 2} file lessons no week has used as that week's.`);
  must(await db.from("themes").update({ plan_week: week, topic_ids: [...(latest.topic_ids ?? []), ...unused.map((l) => l.id)] }).eq("id", latest.id).select("id"), "themes");
  must(await db.from("audit_log").insert({ family_id: familyId, guardian_id: null, action: "fixture.no-pick", target: { week, from: latest.plan_week, counted: unused.length } }).select("id"), "audit_log");
  console.log(`Done. Test's next week is ${week + 1}; all ${lessons.length / 2} file lessons are used.`);
} else if (command === "judge") {
  await (await import("./judge-table.mts")).runJudgeTable(arg);
} else if (command === "record-proof") {
  // The record's checks with a known answer (docs/record-slice.md, stop 1's design 8): week 6 is set live, as the tap
  // would, and invented answers are planted on its cards for each case, so what the record says of each can be checked
  // against what was planted. `record-proof check` reads the record's facts through 13 Dec and compares. Test only.
  const { readRecordRows } = await import("../core/record/load.ts");
  const { recordFacts } = await import("../core/record/facts.ts");
  const UNTIL = "2026-12-13";
  const t = await theme(6);
  const kids = (must(await db.from("children").select("id").eq("family_id", familyId).order("birth_month"), "children") as { id: string }[]).map((k) => k.id);
  if (kids.length !== 2) throw new Error(`Expected two children on test, found ${kids.length}.`);
  const live = (must(await db.from("themes").select("plan_week, status").eq("family_id", familyId).eq("status", "live"), "themes") as { plan_week: number }[]).map((x) => x.plan_week);
  // Each case: a child, and what is planted on his next chain of week 6 with four layers passed, from 7 to 11 Dec.
  type Plant = { child: number; plant: (hints: number) => { layer: number; verdict: string | null; correct: boolean | null }[]; expect: string[]; what: string };
  const right = (layer: number) => ({ layer, verdict: "right", correct: true });
  const nope = (layer: number) => ({ layer, verdict: "not_yet", correct: false });
  const CASES: Plant[] = [
    { child: 1, what: "right at the first try to layer 4", plant: () => [1, 2, 3, 4].map(right), expect: ["first_try", "first_try", "first_try", "first_try"] },
    { child: 1, what: "hints then right; an answer to the hint", plant: () => [nope(1), { layer: 1, verdict: "close", correct: false }, right(1), nope(2), { layer: 2, verdict: "hint", correct: false }, right(2)], expect: ["right_later", "right_later", "not_answered", "not_reached"] },
    { child: 2, what: "the hints run out and he is sent to a person", plant: (h) => Array.from({ length: h + 1 }, () => nope(1)), expect: ["handed_off", "not_reached", "not_reached", "not_reached"] },
    { child: 1, what: "an open question answered at layer 4", plant: () => [right(1), right(2), right(3), { layer: 4, verdict: null, correct: null }], expect: ["first_try", "first_try", "first_try", "open"] },
    { child: 2, what: "no verdict, as before 1 Nov", plant: () => [{ layer: 1, verdict: null, correct: false }, { layer: 1, verdict: null, correct: true }], expect: ["right_later", "not_answered", "not_reached", "not_reached"] },
    { child: 2, what: "left after one guess", plant: () => [nope(1)], expect: ["left", "not_reached", "not_reached", "not_reached"] },
  ];
  const VISIT_ONLY = { child: 2, day: "2026-12-12" }; // his wall opened, nothing answered
  const NO_VISIT = { child: 1, day: "2026-12-13" }; // nothing at all
  const proofPath = "C:/Users/BrandonReisen/quark-author/record/test/proof.json";

  if (arg === "check") {
    const { existsSync, readFileSync } = await import("node:fs");
    if (!existsSync(proofPath)) throw new Error("No proof.json: run npm run fixture -- record-proof first.");
    const proof = JSON.parse(readFileSync(proofPath, "utf8")) as { cases: { child: number; day: string; slot: string; what: string; expect: string[] }[]; visit: { child: number; day: string } };
    const facts = recordFacts(await readRecordRows(db, familyId), UNTIL);
    let failed = 0;
    for (const c of proof.cases) {
      const f = (facts.get(kids[c.child - 1]) ?? []).find((x) => x.day === c.day && x.slot === c.slot);
      const got = f ? f.layers.map((l) => l.outcome) : [];
      const ok = JSON.stringify(got) === JSON.stringify(c.expect);
      if (!ok) failed += 1;
      console.log(`${ok ? "pass" : "FAIL"}  child ${c.child} ${c.day} ${c.slot}: ${c.what}. Expected ${c.expect.join(", ")}; the record says ${got.join(", ") || "nothing"}.`);
    }
    const visit = (facts.get(kids[proof.visit.child - 1]) ?? []).filter((x) => x.day === proof.visit.day);
    const visitOk = visit.length > 0 && visit.every((x) => !x.answered && x.wallOpened && x.cannotTell.some((s) => /Quark cannot tell/.test(s)));
    if (!visitOk) failed += 1;
    console.log(`${visitOk ? "pass" : "FAIL"}  child ${proof.visit.child} ${proof.visit.day}: his wall opened and nothing answered; ${visit.length} lessons, each "not answered; whether he opened this card, Quark cannot tell".`);
    const noVisit = (facts.get(kids[NO_VISIT.child - 1]) ?? []).filter((x) => x.day === NO_VISIT.day);
    const noVisitOk = noVisit.length > 0 && noVisit.every((x) => !x.answered && !x.wallOpened);
    if (!noVisitOk) failed += 1;
    console.log(`${noVisitOk ? "pass" : "FAIL"}  child ${NO_VISIT.child} ${NO_VISIT.day}: no visit; ${noVisit.length} lessons, each "not answered; his wall was not opened that day".`);
    const after = [...facts.values()].flat().filter((x) => x.day > UNTIL).length;
    if (after) failed += 1;
    console.log(`${after ? "FAIL" : "pass"}  no lesson after ${UNTIL} is had: ${after}.`);
    console.log(failed ? `${failed} failed.` : "Every case as planted.");
    process.exit(failed ? 1 : 0);
  }

  console.log(`About to set week 6 (starting ${t.week_start}, status ${t.status}) live on test, delete every answer and every planted visit on its cards, and plant ${CASES.length} cases of invented answers and one visit with no answer. Weeks live on test now: ${live.join(", ") || "none"}.`);
  const cards = must(await db.from("cards").select("id, child_id, day, slot, layer, policy, body, questions(id), ideas(plan_topics(key, subject))").eq("theme_id", t.id).order("day").order("slot").order("layer"), "cards") as unknown as {
    id: string;
    child_id: string;
    day: string;
    slot: string;
    layer: number;
    policy: string;
    body: { hints: string[] };
    questions: { id: string }[];
    ideas: { plan_topics: { key: string; subject: string } | null } | null;
  }[];
  const qs = cards.flatMap((c) => c.questions.map((q) => q.id));
  for (let i = 0; i < qs.length; i += 100) must(await db.from("attempts").delete().in("question_id", qs.slice(i, i + 100)).select("id"), "attempts");
  must(await db.from("sessions").delete().eq("family_id", familyId).eq("device", "record-proof").select("id"), "sessions");
  if (t.status !== "live") {
    must(await db.from("themes").update({ status: "live" }).eq("family_id", familyId).eq("id", t.id).select("id"), "themes");
    must(await db.from("audit_log").insert({ family_id: familyId, guardian_id: null, action: "fixture.live", target: { theme: t.id } }).select("id"), "audit_log");
  }
  // A day's chains for a child: slots whose four layers all passed, in the wall's slot order.
  const chainsOf = (child: string, day: string) => {
    const bySlot = new Map<string, typeof cards>();
    for (const c of cards.filter((x) => x.child_id === child && x.day === day)) bySlot.set(c.slot, [...(bySlot.get(c.slot) ?? []), c]);
    return ["look", "wonder", "listen", "then"].map((s) => bySlot.get(s) ?? []).filter((l) => l.length === 4 && l.every((c) => c.policy === "passed" && c.questions.length));
  };
  const session = async (child: string, day: string) =>
    (must(await db.from("sessions").insert({ family_id: familyId, child_id: child, device: "record-proof", started_at: `${day}T22:00:00Z`, ended_at: `${day}T22:20:00Z` }).select("id").single(), "sessions") as { id: string }).id;
  const planted: { child: number; day: string; slot: string; what: string; expect: string[] }[] = [];
  const sessions = new Map<string, string>();
  let n = 0;
  // Each child's whole chains from 7 to 11 Dec, in order; a case takes the next one, and a chain whose first layer has
  // fewer than two hints is passed over, so "hints then right" stays a case of its own.
  const POOL_DAYS = ["2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11"];
  const pools = kids.map((k) => POOL_DAYS.flatMap((d) => chainsOf(k, d)).filter((ch) => ch.every((x) => x.body.hints.length >= 2) && ch[0].ideas?.plan_topics?.subject !== "math"));
  for (const c of CASES) {
    const child = kids[c.child - 1];
    const chain = pools[c.child - 1].shift();
    if (!chain) throw new Error(`Child ${c.child} has no whole chain left from 7 to 11 Dec.`);
    const day = chain[0].day;
    const sk = `${c.child}:${day}`;
    if (!sessions.has(sk)) sessions.set(sk, await session(child, day));
    const hintsSeen = new Map<number, number>();
    const rows = c.plant(chain[0].body.hints.length).map((p) => {
      const card = chain[p.layer - 1];
      const before = hintsSeen.get(p.layer) ?? 0;
      if (p.verdict === "not_yet" || p.verdict === "close" || (p.verdict === null && p.correct === false)) hintsSeen.set(p.layer, before + 1);
      n += 1;
      return {
        family_id: familyId,
        session_id: sessions.get(sk)!,
        child_id: child,
        question_id: card.questions[0].id,
        mode: "teach",
        answer: `invented answer ${n}`,
        correct: p.correct,
        verdict: p.verdict,
        judged_by: p.verdict ? "model" : null,
        reasoning: p.verdict ? "An invented answer for the record's proof." : null,
        hints_used: Math.min(before, card.body.hints.length),
        seconds: 5 + (n % 20),
        created_at: `${day}T22:${String(n % 60).padStart(2, "0")}:00Z`,
      };
    });
    must(await db.from("attempts").insert(rows).select("id"), "attempts");
    planted.push({ child: c.child, day, slot: chain[0].slot, what: c.what, expect: c.expect });
    console.log(`  child ${c.child} ${day} ${chain[0].slot} ${chain[0].ideas?.plan_topics?.key ?? "?"}: ${c.what} (${rows.length} answers)`);
  }
  await session(kids[VISIT_ONLY.child - 1], VISIT_ONLY.day);
  console.log(`  child ${VISIT_ONLY.child} ${VISIT_ONLY.day}: his wall opened, nothing answered`);
  must(await db.from("audit_log").insert({ family_id: familyId, guardian_id: null, action: "fixture.record-proof", target: { theme: t.id, cases: CASES.length, answers: n } }).select("id"), "audit_log");
  const { mkdirSync, writeFileSync } = await import("node:fs");
  mkdirSync("C:/Users/BrandonReisen/quark-author/record/test", { recursive: true });
  writeFileSync(proofPath, JSON.stringify({ cases: planted, visit: VISIT_ONLY }, null, 2));
  console.log(`Done: ${n} invented answers. Week 6 is live on test. Check with: npm run fixture -- record-proof check`);
} else {
  console.log("Usage: npm run fixture -- show <week> | unpass <week> | delete-week <week> | audit [n] | runs [n] | answers [n] | speech [n] | card <id> | numbers <week> | day <date> | device <n> | forget <device id> | judge [model] | today <date>");
  process.exit(1);
}
