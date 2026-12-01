import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { cardProblemsText, cardsFrom, chainFrom, ideaProblems, lessonProblems, lessonVerdict, pickPairs, readCheck, seeded, SETTINGS, WRITERS, type FoundFile, type PairKey } from "./author";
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
    const day = sessionSystem("day");
    expect(day.startsWith(readPrompt("session-day.md"))).toBe(true);
    expect(day).toContain(readPrompt("ideas.md"));
    expect(day).toContain(kidFacingPrompt("card.md")); // manner.md first, as the card call has it
    const check = sessionSystem("check");
    expect(check.startsWith(readPrompt("session-check.md"))).toBe(true);
    expect(check).toContain(readPrompt("lesson-check.md"));
  });

  it("fits each system prompt on one Windows command line", () => {
    for (const kind of ["lessons", "day", "check"] as const) expect(sessionSystem(kind).length).toBeLessThan(30_000);
  });

  it("keeps the frames free of the rules themselves: no frame names a values subject or a reading level", () => {
    for (const f of ["session-lessons.md", "session-day.md", "session-check.md"]) {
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

describe("the writers' and checker's settings", () => {
  it("names the model and effort for each session (stop 1, and go's fourth fact-checker setting)", () => {
    expect(WRITERS.lessons).toEqual({ name: "opus-medium", model: "claude-opus-5-5", effort: "medium" });
    expect(WRITERS.day).toEqual({ name: "sonnet-medium", model: "claude-sonnet-5-5", effort: "medium" });
    expect(Object.keys(SETTINGS)).toEqual(["opus-high", "opus-medium", "sonnet-medium", "haiku-default"]);
    expect(SETTINGS["haiku-default"].effort).toBe("default");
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
  it("has no live twin", () => {
    const pkg = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8")) as { scripts: Record<string, string> };
    expect(Object.keys(pkg.scripts).filter((k) => k.startsWith("author"))).toEqual(["author", "author:day"]);
    for (const k of ["author", "author:day"]) expect(pkg.scripts[k]).not.toContain(".env.live.local");
  });
});

describe("the fact-checker the planted set chose", () => {
  it("is Sonnet 5.5 at medium (1 Dec 2026)", async () => {
    const { DEFAULT_CHECKER } = await import("./author");
    expect(DEFAULT_CHECKER).toEqual({ name: "sonnet-medium", model: "claude-sonnet-5-5", effort: "medium" });
  });
});
