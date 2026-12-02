import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { apiEstimate, dayCost, firstOpenDay, gatePerCard, startProblem, tilePlan, AUTHOR_DEFAULTS, cardProblemsText, cardsFrom, chainFrom, daysToWrite, ideaProblems, lessonProblems, lessonVerdict, modelsFor, parseSetting, pickPairs, readCheck, readSettings, ROLE_INFO, ROLES, savedFromForm, seeded, settingText, type FoundFile, type PairKey } from "./author";
import { sessionSystem } from "./author-system";
import { cardHead, cardPrompt, type CardContext } from "./cards";
import { lessonIdeasData, lessonTileData, usedData } from "./lessons-job";
import type { IdeaLayer, OfferedItem, WeekTopic } from "./types";
import { kidFacingPrompt, readPrompt } from "../prompts";

// docs/author-proof-slice.md: a Claude session writes one day, held to every rule the API's writer and build are held
// to, read from the same prompt files, and checked by the same code.

describe("one copy of every rule", () => {
  it("gives each session its frame, then the app's own prompt files word for word", () => {
    const lessons = sessionSystem("lessons");
    expect(lessons.startsWith(readPrompt("session-lessons.md"))).toBe(true);
    expect(lessons).toContain(readPrompt("lesson-ideas.md"));
    expect(lessons).toContain(readPrompt("lesson.md"));
    // The layers and the cards are separate sessions, each given what its own API call is given (the fix round).
    const layers = sessionSystem("layers");
    expect(layers.startsWith(readPrompt("session-day.md"))).toBe(true);
    expect(layers).toContain(readPrompt("ideas.md"));
    expect(layers).not.toContain(readPrompt("card.md"));
    const cards = sessionSystem("cards");
    expect(cards.startsWith(readPrompt("session-cards.md"))).toBe(true);
    expect(cards).toContain(kidFacingPrompt("card.md")); // manner.md first, as the card call has it
    expect(cards).not.toContain(readPrompt("ideas.md"));
    const check = sessionSystem("check");
    expect(check.startsWith(readPrompt("session-check.md"))).toBe(true);
    expect(check).toContain(readPrompt("lesson-check.md"));
  });

  it("holds a chain to ideas.md's own rule, and names only what is wrong or contradicts the texts", () => {
    expect(readPrompt("ideas.md")).toContain("Use only what the topic summaries say or what is well established");
    for (const f of ["session-day.md", "session-check.md"]) {
      const text = readPrompt(f);
      expect(text).toContain("what the topic summaries say or what is well established");
      expect(text).toContain("an invented or wrong fact, date, number, name or cause");
      expect(text).toMatch(/A true, well-established fact the (summaries|texts) do not give is not named/);
    }
    expect(readPrompt("session-check.md")).toContain("A lesson is held to the app's own checker's rules, below this frame, from **lesson-check.md**, in full.");
  });

  it("fits each system prompt on one Windows command line", () => {
    for (const kind of ["lessons", "layers", "cards", "check"] as const) expect(sessionSystem(kind).length).toBeLessThan(30_000);
  });

  it("keeps the frames free of the rules themselves: no frame names a values subject or a reading level", () => {
    for (const f of ["session-lessons.md", "session-day.md", "session-cards.md", "session-check.md"]) {
      const text = readPrompt(f);
      expect(text).not.toMatch(/religion|evolution|chapter books|brilliance|Hawaiʻi/i);
    }
  });

  it("gives the session the ideas call's own words: the tile lines, then the titles, as one call has them", () => {
    const need = { slot: "look" as const, day: 1, date: "2026-12-14", holiday: null, hawaiiDays: [] };
    const ctx = { used: ["Why ice floats", "The Great Wave"], recent: { look: ["art"] }, upcoming: ["A round"] };
    expect(lessonIdeasData(need, ctx, [])).toBe([...lessonTileData(need, ctx, []), "", ...usedData(ctx)].join("\n"));
    expect(lessonIdeasData(need, ctx, [])).toBe(
      [
        "The tile: look: a picture to look at closely, and one idea about how it was made or what it shows.",
        "The date: Monday, December 14, 2026.",
        "No holiday that day: propose ordinary ideas, each holiday: false.",
        "Subjects lately on this tile, most recent last: art.",
        "Already written for the same week, on every tile (make this lesson different from all of them in its subject and its idea: not a second lesson on light and color, or on how a map shows hills): A round.",
        "",
        "Every lesson and topic the family has already had (propose none of these again, under any name):",
        "- Why ice floats",
        "- The Great Wave",
      ].join("\n"),
    );
  });

  it("gives the session the card call's own words up to the chain, and nothing more about the child", () => {
    const topic: WeekTopic = { id: "t1", keys: ["session/x/2-3"], kind: "short", subject: "science", slot: "wonder", title: "Why ice floats", younger: "y", older: "o", items: [], perspective: null, valuesPoints: [], parentNote: null };
    const layers: IdeaLayer[] = [1, 2, 3, 4].map((n) => ({ layer: n as 1, title: `T${n}`, statement: "s", question: "q", answer_key: { accept: ["a"], rubric: "r" }, content_item_id: null }));
    const ctx: CardContext = {
      child: { id: "c1", nickname: "Pip", age: 7, reading: "reads_alone", interests: ["sharks"], boredBy: ["trains"] },
      chain: { day: 1, slot: "wonder", topic, layers },
      lens: "build",
      door: "sharks",
      statement: "We like questions.",
      learns: null,
      perspective: null,
      valuesPoints: [],
    };
    const head = cardHead(ctx).filter((l) => l !== "").join("\n");
    expect(cardPrompt(ctx).startsWith(head)).toBe(true);
    expect(head.endsWith("The idea chain:")).toBe(true);
    expect(head).not.toMatch(/T1|Statement/);
  });
});

describe("every model a run uses, set on /parent/writing (1 Dec 2026)", () => {
  it("starts from the proof's values when nothing is saved: the layers on Opus 5.5 and the cards on Sonnet 5.5, each at the API's own default", () => {
    const s = readSettings(null);
    expect(Object.keys(s.roles)).toEqual([...ROLES]);
    expect(s.roles.layers).toEqual({ name: "layers", model: "claude-opus-5-5", effort: "medium" }); // Opus 5.5's API default
    expect(s.roles.cards).toEqual({ name: "cards", model: "claude-sonnet-5-5", effort: "high" }); // Sonnet 5.5's API default
    expect(s.roles["lesson-check"]).toEqual({ name: "lesson-check", model: "claude-sonnet-5-5", effort: "medium" }); // the planted set's choice
    expect(s.days).toBe(1);
    expect(Object.values(s.from).every((f) => f === "start")).toBe(true);
    expect(s.daysFrom).toBe("start");
    expect(AUTHOR_DEFAULTS.roles["layer-check"]).toEqual({ model: "claude-sonnet-5-5", effort: "medium" });
  });

  it("reads what a guardian saved, marks it as the page's, and takes a run's own change to any role and its days", () => {
    const saved = { days: 5, roles: { ...AUTHOR_DEFAULTS.roles, cards: { model: "claude-fable-5-2", effort: "high" }, gate: { model: "claude-haiku-5-5", effort: "low" } } };
    const s = readSettings(saved);
    expect(s.roles.cards).toEqual({ name: "cards", model: "claude-fable-5-2", effort: "high" });
    expect(s.days).toBe(5);
    expect(s.from.cards).toBe("page");
    expect(s.daysFrom).toBe("page");
    const r = readSettings(saved, { cards: "opus:max", gate: "sonnet" }, "3");
    expect(r.roles.cards).toEqual({ name: "cards", model: "claude-opus-5-5", effort: "max" });
    expect(r.roles.gate).toEqual({ name: "gate", model: "claude-sonnet-5-5", effort: "low" }); // the saved effort kept
    expect(r.from.gate).toBe("run");
    expect(r.from.layers).toBe("page");
    expect([r.days, r.daysFrom]).toEqual([3, "run"]);
  });

  it("offers Fable 5.2 to the five sessions and never to the two API calls (Brandon, 1 Dec 2026, at go)", () => {
    for (const role of ROLES) {
      const ids = modelsFor(role).map((m) => m.id);
      expect(ids.includes("claude-fable-5-2"), role).toBe(ROLE_INFO[role].runs === "session");
      expect(ids).toEqual(expect.arrayContaining(["claude-opus-5-5", "claude-sonnet-5-5", "claude-haiku-5-5"]));
    }
    expect(parseSetting("layers", "fable:xhigh")).toEqual({ name: "layers", model: "claude-fable-5-2", effort: "xhigh" });
    expect(() => parseSetting("gate", "fable")).toThrow(/runs only as a session/);
    expect(() => readSettings({ days: 1, roles: { ...AUTHOR_DEFAULTS.roles, flag: { model: "claude-fable-5-2", effort: "high" } } })).toThrow(/Item flag: Fable 5.2 runs only as a session.*Save the page again/);
  });

  it("refuses a model or an effort it does not offer, and days outside 1 to 14, naming each", () => {
    expect(parseSetting("flag", "haiku:default")).toEqual({ name: "flag", model: "claude-haiku-5-5", effort: "default" });
    expect(() => readSettings(null, { layers: "gpt-5" })).toThrow(/"gpt-5" is not a model offered here/);
    expect(() => readSettings(null, { layers: "opus:huge" })).toThrow(/effort "huge"/);
    expect(() => readSettings(null, {}, "0")).toThrow(/--days: days must be/);
    expect(() => readSettings(null, {}, "15")).toThrow(/from 1 to 14/);
    expect(settingText({ model: "claude-haiku-5-5", effort: "default" })).toBe("Haiku 5.5, its own effort (medium)");
    expect(settingText({ model: "claude-fable-5-2", effort: "max" })).toBe("Fable 5.2, effort max");
  });

  it("checks what the page sends before it is saved", () => {
    const form = new Map<string, string>([["days", "3"], ...ROLES.flatMap((r) => [[`${r}.model`, AUTHOR_DEFAULTS.roles[r].model], [`${r}.effort`, AUTHOR_DEFAULTS.roles[r].effort]] as [string, string][])]);
    const ok = savedFromForm((n) => form.get(n) ?? null);
    expect(ok).toEqual({ days: 3, roles: AUTHOR_DEFAULTS.roles });
    form.set("gate.model", "claude-fable-5-2");
    form.set("cards.effort", "loud");
    form.set("days", "20");
    const bad = savedFromForm((n) => form.get(n) ?? null);
    expect("problems" in bad && bad.problems).toEqual([
      "Cards: effort \"loud\" must be one of default, low, medium, high, xhigh, max",
      "Gate: Fable 5.2 runs only as a session on the subscription, and this role is an API call",
      "Days a run writes: days must be a whole number from 1 to 14, not \"20\"",
    ]);
  });

  it("writes the days asked for, crossing into the next week after day 7", () => {
    expect(daysToWrite(7, 6, "2026-12-14", 4)).toEqual([
      { week: 7, day: 6, start: "2026-12-14" },
      { week: 7, day: 7, start: "2026-12-14" },
      { week: 8, day: 1, start: "2026-12-21" },
      { week: 8, day: 2, start: "2026-12-21" },
    ]);
  });

  it("sends an API role's effort as the API's own effort field, and leaves it out for the model's default", () => {
    const src = readFileSync(new URL("../model.ts", import.meta.url), "utf8");
    expect(src).toContain("const effort = options.effort ?? (thinking === \"low\" ? \"low\" : undefined);");
    expect(src).toContain("...(effort && { effort }),");
  });
});

describe("what the import refuses in a lesson", () => {
  const found: FoundFile = {
    idea: { tile: "look", title: "x", subject: "art", holiday: false, articles: ["X"], shows: "x", searches: [{ source: "met", query: "x" }] },
    article: { title: "X", url: "https://en.wikipedia.org/wiki/X" },
    candidates: [{ n: 1, url: "https://www.metmuseum.org/art/collection/search/1", type: "image", title: "A print", license: "CC0", record: "Title: A print", image: "c1.jpg" }],
  };
  const lesson = { tile: "look", idea: found.idea, found: "found-look-1", use: [1], title: "Woodblock prints", subject: "art", summary_2_3: "a", summary_4_5: "b", parent_note: "" };

  it("passes a whole lesson that chose a candidate its find run found", () => {
    expect(lessonProblems(lesson, "look", found, ["Why ice floats"])).toEqual([]);
  });
  it("refuses a candidate the find run did not find, an empty summary, a used title and no article", () => {
    expect(lessonProblems({ ...lesson, use: [2] }, "look", found, [])).toEqual(["candidate 2 is not one the find run found"]);
    expect(lessonProblems({ ...lesson, summary_4_5: " " }, "look", found, [])).toEqual([`"summary_4_5" is empty`]);
    expect(lessonProblems(lesson, "look", found, ["woodblock prints"])).toEqual([`the family has already had "Woodblock prints"`]);
    expect(lessonProblems(lesson, "look", { ...found, article: null }, [])).toContain("its find run found no Wikipedia article: the lesson cannot be written from one");
    expect(lessonProblems(lesson, "look", null, [])).toEqual([`"found" must name a folder the find command wrote (found-look-<n>)`]);
  });
  it("reads the checker's verdict as the app's writer does", () => {
    const clean = { unsupported: [], repeats: "", values_points: [], whole_hawaii: false, title_names_idea: true };
    expect(lessonVerdict(clean)).toEqual({ kind: "clean" });
    expect(lessonVerdict({ ...clean, repeats: "The Great Wave" })).toEqual({ kind: "drop", why: `repeats "The Great Wave"` });
    expect(lessonVerdict({ ...clean, values_points: [17] })).toEqual({ kind: "drop", why: "touches values point 17" });
    expect(lessonVerdict({ ...clean, whole_hawaii: true })).toEqual({ kind: "drop", why: "a whole Hawaiʻi lesson" });
    expect(lessonVerdict({ ...clean, unsupported: [{ claim: "every snowflake has six arms", why: "the article says most" }] })).toEqual({ kind: "fix", problems: ["Not supported by the article or the records: every snowflake has six arms (the article says most)"] });
    expect(readCheck({ unsupported: [] })).toBeNull();
  });
  it("refuses an idea file the find command cannot run", () => {
    expect(ideaProblems(found.idea)).toEqual([]);
    expect(ideaProblems({ ...found.idea, searches: [{ source: "google", query: "x" }] })).toEqual([`search 1 needs a "source" (met, aic or commons) and a "query"`]);
  });
});

describe("what the import refuses in a chain and its cards", () => {
  const items: OfferedItem[] = [{ id: "i1", type: "image", title: "A print", creator: null, attribution: "A print" }];
  const layer = (n: number, accept = ["north"], item = "") => ({ title: `Idea ${n}`, statement: "The Nile flows north.", question: "Which way?", accept, rubric: "north", content_item_id: item });
  const chain = { layer_1: layer(1, ["north"], "i1"), layer_2: layer(2), layer_3: layer(3), layer_4: layer(4, []) };

  it("takes four layers, and drops an item id that was not offered, as parseIdeas does", () => {
    const r = chainFrom({ ...chain, layer_2: layer(2, ["north"], "nope") }, items);
    expect(r.problems).toEqual([]);
    expect(r.layers![1].content_item_id).toBeNull();
  });
  it("refuses three layers, and layer 1 without an item when the lesson has one", () => {
    expect(chainFrom({ layer_1: chain.layer_1, layer_2: chain.layer_2, layer_3: chain.layer_3 }, items).problems[0]).toMatch(/expected 4 layers, got 3/);
    expect(chainFrom({ ...chain, layer_1: layer(1) }, items).problems[0]).toMatch(/layer 1 has no content_item_id/);
  });
  it("runs the build's card checks: a hint that gives the answer away, too few hints, a brilliance word", () => {
    const layers = chainFrom(chain, items).layers!;
    const card = (hints: string[], text = "Look at the river.") => ({ title: "The Nile's flood", text, image_alt: "A river.", question: "Which way?", hints, handoff: "Ask Mom." });
    const r = cardsFrom({ card_1: card(["Is it north?", "Think of the sea."]), card_2: card(["Where?"]), card_3: card(["Up?", "Down?"], "You are so smart."), card_4: card(["Who?", "Why?"]) }, layers);
    expect(cardProblemsText(r)).toEqual([
      `card 1: hint 1 gives the answer away: "Is it north?"`,
      "card 2: needs two or three hints, has 1",
      `card 3: uses a brilliance word ("smart"); use effort words`,
    ]);
    expect(cardsFrom({ card_1: card(["a", "b"]) }, layers).whole).toMatch(/expected 4 cards, got 1/);
  });
});

describe("the blind pairs", () => {
  it("picks ten spread across the tiles, the children and the layers, the same from the same seed", () => {
    const all: PairKey[] = [];
    for (const slot of ["look", "wonder", "listen", "then"] as const) for (const child of ["a", "b"]) for (const layer of [1, 2, 3, 4]) all.push({ slot, child, layer });
    const one = pickPairs(all, 10, seeded(7));
    expect(one).toHaveLength(10);
    expect(new Set(one.map((k) => `${k.slot}${k.child}${k.layer}`)).size).toBe(10);
    for (const slot of ["look", "wonder", "listen", "then"]) expect(one.filter((k) => k.slot === slot).length).toBeLessThanOrEqual(3);
    expect(one.filter((k) => k.child === "a")).toHaveLength(5);
    expect(pickPairs(all, 10, seeded(7))).toEqual(one);
  });
});

describe("a session runs on the subscription, with no key and no database", () => {
  it("takes every secret and the API key out of a session's environment", async () => {
    const { sessionEnv } = await import("../../scripts/author-session.ts");
    const env = sessionEnv({ PATH: "p", USERPROFILE: "u", ANTHROPIC_API_KEY: "k", SUPABASE_SECRET_KEY: "s", NEXT_PUBLIC_SUPABASE_URL: "x", GOOGLE_APPLICATION_CREDENTIALS_JSON: "g", CRON_SECRET: "c", QUARK_TARGET: "test", CLAUDECODE: "1" } as unknown as NodeJS.ProcessEnv);
    expect(Object.keys(env).sort()).toEqual(["PATH", "USERPROFILE"]);
  });
  it("starts every session restricted, with nothing asked and no connector", () => {
    const src = readFileSync(new URL("../../scripts/author-session.ts", import.meta.url), "utf8");
    for (const flag of ["--restricted", "--strict-mcp-config", '"--permission-prompts",\n    "none"', '"--permission-mode",\n    "acceptEdits"']) expect(src).toContain(flag);
    expect(src).not.toMatch(/dangerously|bypassPermissions/);
  });
  it("has one live twin, author:day:live, and the measures' tools stay on test (docs/author-live-slice.md)", () => {
    const pkg = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8")) as { scripts: Record<string, string> };
    expect(Object.keys(pkg.scripts).filter((k) => k.startsWith("author"))).toEqual(["author", "author:day", "author:day:live"]);
    for (const k of ["author", "author:day"]) expect(pkg.scripts[k]).not.toContain(".env.live.local");
    expect(pkg.scripts["author:day:live"]).toBe(pkg.scripts["author:day"].replace(".env.local", ".env.live.local"));
    const src = readFileSync(new URL("../../scripts/author.mts", import.meta.url), "utf8");
    expect(src).toMatch(/target === "live" && command !== "day"/);
  });
});

describe("the cards are written from the card call's own words", () => {
  it("gives each cards session cardPrompt(), with its tile's finished chain, and each layers session ideasPrompt()", () => {
    const src = readFileSync(new URL("../../scripts/author.mts", import.meta.url), "utf8");
    expect(src).toContain("cardPrompt(ctx)");
    expect(src).toContain("ideasPrompt(p.plan, slot, day, [])");
    expect(src).toContain('setting: roles.layers');
    expect(src).toContain('setting: roles.cards');
  });
});

describe("what a run writes and where it starts (docs/author-live-slice.md)", () => {
  const kids = ["c1", "c2"];
  const whole = { ideas: 4, cards: { c1: 4, c2: 4 }, questions: { c1: 4, c2: 4 } };
  const half = { ideas: 4, cards: { c1: 4 }, questions: { c1: 4 } };
  const all = (s: "written" | "partial" | "empty") => Array(7).fill(s) as ("written" | "partial" | "empty")[];
  const today = "2026-12-01";
  const w6 = { week: 6, start: "2026-11-30", status: "live" as const, days: all("written") };
  const w7 = (days = all("empty"), status: "review" | "generating" | "live" | null = null) => ({ week: 7, start: "2026-12-07", status, days });
  const w8 = { week: 8, start: "2026-12-14", status: null, days: all("empty") };

  it("keeps a whole tile, writes a missing one from its lesson or whole, and writes a half-there tile again", () => {
    const plan = tilePlan(["look", "wonder", "listen", "then"], { look: whole, listen: half }, new Set(["then"]), kids);
    expect(plan).toEqual([
      { slot: "look", action: "keep" },
      { slot: "wonder", action: "from-lesson" },
      { slot: "listen", action: "rewrite" },
      { slot: "then", action: "write" },
    ]);
    expect(tilePlan(["look"], undefined, new Set(), kids)).toEqual([{ slot: "look", action: "from-lesson" }]);
  });

  it("starts at the first day not written in the first week not begun, skipping a live week", () => {
    expect(firstOpenDay([w6, w7(), w8], today)).toEqual({ week: 7, day: 1, start: "2026-12-07" });
    expect(firstOpenDay([w6, w7(["written", "written", "partial", "empty", "empty", "empty", "empty"], "generating"), w8], today)).toEqual({ week: 7, day: 3, start: "2026-12-07" });
    expect(firstOpenDay([w6, w7(all("written"), "review"), w8], today)).toEqual({ week: 8, day: 1, start: "2026-12-14" });
    expect(firstOpenDay([w6, w7(all("written"), "live"), w8], today)).toEqual({ week: 8, day: 1, start: "2026-12-14" });
  });

  it("refuses a begun week, a live week, and a start that leaves an earlier day not written", () => {
    expect(startProblem([w6, w7(), w8], today, { week: 6, day: 3 })).toBe("Week 6 began on Monday 30 November: the command writes only weeks that have not begun.");
    expect(startProblem([w6, w7(all("written"), "live"), w8], today, { week: 7, day: 1 })).toBe("Week 7 is live: the command never writes into a week a guardian has tapped.");
    expect(startProblem([w6, w7(), w8], today, { week: 7, day: 2 })).toBe(
      "Day 1 of week 7 (Monday 7 December) is not written yet. The days are written in order, because a tile's next lesson lands on its earliest open day. Leave out --week and --day to start there.",
    );
    expect(startProblem([w6, w7(), w8], today, { week: 8, day: 1 })).toMatch(/^Day 1 of week 7/);
    expect(startProblem([w6, w7(["written", "written", "empty", "empty", "empty", "empty", "empty"], "generating"), w8], today, { week: 7, day: 3 })).toBeNull();
    expect(startProblem([w6, w7(), w8], today, { week: 7, day: 1 })).toBeNull();
    expect(startProblem([w6, w7(all("written"), "review"), w8], today, { week: 7, day: 4 })).toBeNull(); // a written day is left alone by the run
    expect(startProblem([w6, w7(), w8], today, { week: 12, day: 1 })).toMatch(/^Week 12 is not one this copy of Quark can write/);
  });

  it("works out a run's API money from the gate's and the item flag's models and efforts as set (fix round 1)", () => {
    const opus = { model: "claude-opus-5-5", effort: "medium" as const };
    const sonnet = { model: "claude-sonnet-5-5", effort: "medium" as const };
    expect(gatePerCard(opus)).toBeCloseTo(0.0241, 4); // measured on test, 1 Dec 2026; live's runs: $0.024
    expect(gatePerCard({ model: "claude-opus-5-5", effort: "default" })).toBe(gatePerCard(opus)); // Opus 5.5's own is medium
    expect(gatePerCard(sonnet)).toBeCloseTo(0.0104, 4);
    expect(gatePerCard({ model: "claude-sonnet-5-5", effort: "default" })).toBeCloseTo(0.0128, 4); // Sonnet 5.5's own is high
    expect(gatePerCard({ model: "claude-opus-5-5", effort: "max" })).toBeCloseTo(0.1514, 3);
    expect(apiEstimate(32, 4, opus, opus)).toBeCloseTo(0.82, 2);
    expect(apiEstimate(32, 4, sonnet, opus)).toBeCloseTo(0.38, 2); // the gate on Sonnet 5.5: the figure moves with it
    const day = dayCost({ gate: sonnet, flag: opus }, 4, 2);
    expect(day.cost).toBe(apiEstimate(32, 4, sonnet, opus));
    expect(day.line).toBe("A day written on your Claude costs about $0.38 of API money: the gate on 32 cards (Sonnet 5.5, effort medium) and the item flags on 4 new lessons (Opus 5.5, effort medium).");
  });
});
