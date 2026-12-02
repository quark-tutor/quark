import { describe, expect, it } from "vitest";
import { accountFacts, accountProblems, coverage, keepAccount, parseAccount, parseAccountCheck, type AccountLine } from "./account.ts";
import { bandOf, firstSentence, lessonLine, lessonOf, liveFrom, outcomeText, recordFacts, type AttemptFull, type CardRow, type RecordRows, type TopicRow } from "./facts.ts";
import { nameIn, nameWords, takeOutNames } from "./names.ts";
import { keepTies, parseTieCheck, parseTies, tieProblems, PLANTED_LESSON, batches } from "./ties.ts";

// Invented rows: two invented children, invented lessons, invented answers.
const TZ = "Pacific/Honolulu";
const OLDER = "child-older";
const YOUNGER = "child-younger";
const topic = (key: string, subject: string, slot: string, band: "2-3" | "4-5"): TopicRow => ({
  id: `${key}/${band}`,
  key: `${key}/${band}`,
  kind: key.startsWith("short/") ? "short" : "thread",
  subject,
  slot,
  title: `Title of ${key}`,
  summary: `Summary of ${key} for ${band}`,
  grade_band: band,
});
const TOPICS = ["short/river", "short/drum", "short/clock", "short/sums"].flatMap((k) => {
  const subject = k === "short/sums" ? "math" : k === "short/drum" ? "music" : "science";
  const slot = k === "short/sums" ? "puzzle" : "look";
  return [topic(k, subject, slot, "2-3"), topic(k, subject, slot, "4-5")];
});

let cardN = 0;
function chain(child: string, day: string, lesson: string, opts: { slot?: string; hints?: number; layers?: number; theme?: string; skipPolicy?: number } = {}): CardRow[] {
  return Array.from({ length: opts.layers ?? 4 }, (_, i) => {
    const id = `card-${++cardN}`;
    return {
      id,
      child_id: child,
      theme_id: opts.theme ?? "theme-live",
      day,
      slot: opts.slot ?? "look",
      layer: i + 1,
      policy: opts.skipPolicy === i + 1 ? "blocked" : "passed",
      body: { title: `Layer ${i + 1}`, text: "Text.", image_alt: "", question: `Question ${i + 1}?`, hints: Array.from({ length: opts.hints ?? 2 }, (_, h) => `Hint ${h + 1}`), handoff: "Ask a person." },
      created_at: `2026-12-01T00:00:0${i}Z`,
      idea: { topic_id: `${lesson}/2-3`, title: `Idea ${i + 1}`, statement: "A statement.", item_id: null, item_approved: false },
      question_id: `q-${id}`,
    };
  });
}
let at = 0;
const answer = (child: string, card: CardRow, words: string, verdict: string | null, correct: boolean | null, hints_used = 0, seconds: number | null = 10): AttemptFull => ({
  question_id: card.question_id!,
  child_id: child,
  answer: words,
  verdict,
  correct,
  hints_used,
  seconds,
  created_at: `2026-12-07T20:00:${String(++at).padStart(2, "0")}Z`,
});

function rows(cards: CardRow[], attempts: AttemptFull[], extra: Partial<RecordRows> = {}): RecordRows {
  return {
    timezone: TZ,
    children: [
      { id: OLDER, nickname: "Pip", birth_month: "2017-05-01" },
      { id: YOUNGER, nickname: "Wren", birth_month: "2019-03-01" },
    ],
    topics: TOPICS,
    themes: [
      { id: "theme-live", week_start: "2026-12-07", plan_week: 6, status: "live" },
      { id: "theme-review", week_start: "2026-12-14", plan_week: 7, status: "review" },
    ],
    live: [{ action: "fixture.live", theme: "theme-live", created_at: "2026-12-02T18:00:00Z" }],
    cards,
    attempts,
    sessions: [],
    ...extra,
  };
}

describe("a lesson", () => {
  it("is its plan key without the band", () => {
    expect(lessonOf("short/river/2-3")).toBe("short/river");
    expect(lessonOf("egypt/w2/history/4-5")).toBe("egypt/w2/history");
    expect(lessonOf("app/the-wave/4-5")).toBe("app/the-wave");
  });

  it("reads the summary of the band nearer the child's age", () => {
    expect(bandOf("2017-05-01", "2026-12-13")).toBe("4-5");
    expect(bandOf("2019-03-01", "2026-12-13")).toBe("2-3");
    expect(bandOf("2017-12-01", "2026-11-30")).toBe("2-3");
  });
});

describe("what a child has had, and what happened", () => {
  it("right at the first try to layer 4", () => {
    const c = chain(OLDER, "2026-12-07", "short/river");
    const f = recordFacts(rows(c, c.map((x) => answer(OLDER, x, "yes", "right", true))), "2026-12-13").get(OLDER)!;
    expect(f).toHaveLength(1);
    expect(f[0].lesson).toBe("short/river");
    expect(f[0].layers.map((l) => l.outcome)).toEqual(["first_try", "first_try", "first_try", "first_try"]);
    expect(f[0].deepest).toBe(4);
    expect(f[0].seconds).toBe(40);
    expect(f[0].summary).toBe("Summary of short/river for 4-5");
    expect(lessonLine(f[0])).toBe("Answered 4 of the 4 layers on his wall; 4 right at the first try.");
  });

  it("hints, then right; an answer to the hint spends none", () => {
    const c = chain(OLDER, "2026-12-07", "short/river");
    const a = [answer(OLDER, c[0], "a", "not_yet", false, 0), answer(OLDER, c[0], "b", "close", false, 1), answer(OLDER, c[0], "c", "right", true, 2)];
    const b = [answer(OLDER, c[1], "d", "not_yet", false, 0), answer(OLDER, c[1], "e", "hint", false, 1), answer(OLDER, c[1], "f", "right", true, 1)];
    const f = recordFacts(rows(c, [...a, ...b]), "2026-12-13").get(OLDER)![0];
    expect(f.layers[0]).toMatchObject({ outcome: "right_later", hintsSeen: 2 });
    expect(f.layers[1]).toMatchObject({ outcome: "right_later", hintsSeen: 1 });
    expect(f.layers[2]).toMatchObject({ outcome: "not_answered", hintsSeen: 0 });
    expect(f.layers[3].outcome).toBe("not_reached");
    expect(outcomeText(f.layers[0])).toBe("right after 2 hints");
    expect(f.layers[1].guesses.map((g) => g.verdict)).toEqual(["not_yet", "hint", "right"]);
    expect(f.deepest).toBe(2);
  });

  it("the hints run out and he is sent to a person", () => {
    const c = chain(YOUNGER, "2026-12-08", "short/river", { hints: 2 });
    const a = [0, 1, 2].map((h) => answer(YOUNGER, c[0], `guess ${h}`, "not_yet", false, h));
    const f = recordFacts(rows(c, a), "2026-12-13").get(YOUNGER)![0];
    expect(f.layers.map((l) => l.outcome)).toEqual(["handed_off", "not_reached", "not_reached", "not_reached"]);
    expect(outcomeText(f.layers[0])).toBe("the 2 hints ran out, and he was sent to a person");
    expect(f.cannotTell).toContain("What was said with the person he was sent to, Quark does not record.");
  });

  it("left after hints, and an open question", () => {
    const left = chain(OLDER, "2026-12-08", "short/drum");
    const open = chain(OLDER, "2026-12-09", "short/clock");
    const a = [answer(OLDER, left[0], "x", "not_yet", false), ...open.slice(0, 3).map((x) => answer(OLDER, x, "y", "right", true)), answer(OLDER, open[3], "my own idea", null, null)];
    const f = recordFacts(rows([...left, ...open], a), "2026-12-13").get(OLDER)!;
    const byLesson = new Map(f.map((x) => [x.lesson, x]));
    expect(byLesson.get("short/drum")!.layers[0]).toMatchObject({ outcome: "left", hintsSeen: 1 });
    expect(byLesson.get("short/clock")!.layers[3]).toMatchObject({ outcome: "open" });
    expect(byLesson.get("short/clock")!.layers[3].guesses[0].verdict).toBe("open");
    expect(f[0].lesson).toBe("short/clock"); // newest first
  });

  it("no verdict before the judge: right or not by the word rule", () => {
    const c = chain(YOUNGER, "2026-12-07", "short/river");
    const a = [answer(YOUNGER, c[0], "no", null, false, 0), answer(YOUNGER, c[0], "yes", null, true, 1)];
    const f = recordFacts(rows(c, a), "2026-12-13").get(YOUNGER)![0];
    expect(f.layers[0]).toMatchObject({ outcome: "right_later", hintsSeen: 1 });
    expect(f.layers[0].guesses.map((g) => g.verdict)).toEqual(["not_right_by_rule", "right_by_rule"]);
    expect(f.noVerdict).toBe(true);
    expect(f.cannotTell.some((t) => t.startsWith("Before 1 Nov 2026"))).toBe(true);
  });

  it("not answered: the wall opened that day, or not", () => {
    const opened = chain(YOUNGER, "2026-12-09", "short/river");
    const not = chain(YOUNGER, "2026-12-10", "short/drum");
    const f = recordFacts(rows([...opened, ...not], [], { sessions: [{ child_id: YOUNGER, started_at: "2026-12-09T20:00:00Z", ended_at: "2026-12-09T20:10:00Z" }] }), "2026-12-13").get(YOUNGER)!;
    const byLesson = new Map(f.map((x) => [x.lesson, x]));
    expect(byLesson.get("short/river")).toMatchObject({ answered: false, wallOpened: true, deepest: 0 });
    expect(byLesson.get("short/river")!.cannotTell[0]).toMatch(/whether he opened this card, Quark cannot tell/);
    expect(byLesson.get("short/drum")).toMatchObject({ answered: false, wallOpened: false });
    expect(lessonLine(byLesson.get("short/drum")!)).toBe("Not answered. His wall was not opened that day.");
  });

  it("a day before the week was made live is not had, unless he answered it", () => {
    const early = chain(OLDER, "2026-12-01", "short/river");
    const answered = chain(OLDER, "2026-12-01", "short/drum", { slot: "wonder" });
    const live = [{ action: "theme.live", theme: "theme-live", created_at: "2026-12-02T03:00:00Z" }]; // 1 Dec, 5 pm in Hawaii
    expect(liveFrom({ id: "theme-live", week_start: "2026-11-30", plan_week: 6, status: "live" }, live, TZ)).toBe("2026-12-01");
    const later = [{ action: "theme.live", theme: "theme-live", created_at: "2026-12-03T03:00:00Z" }];
    const f = recordFacts(rows([...early, ...answered], [answer(OLDER, answered[0], "yes", "right", true)], { live: later }), "2026-12-13").get(OLDER)!;
    expect(f.map((x) => x.lesson)).toEqual(["short/drum"]);
  });

  it("not a day to come, not a week not live, not mathematics", () => {
    const future = chain(OLDER, "2026-12-14", "short/river");
    const review = chain(OLDER, "2026-12-08", "short/drum", { theme: "theme-review" });
    const math = chain(OLDER, "2026-12-08", "short/sums", { slot: "puzzle" });
    expect(recordFacts(rows([...future, ...review, ...math], []), "2026-12-13").get(OLDER)).toEqual([]);
  });

  it("a layer held back stops his wall at the one before", () => {
    const c = chain(OLDER, "2026-12-07", "short/river", { skipPolicy: 2 });
    const f = recordFacts(rows(c, [answer(OLDER, c[0], "yes", "right", true)]), "2026-12-13").get(OLDER)![0];
    expect(f.layersOnWall).toBe(1);
    expect(f.layers.map((l) => l.outcome)).toEqual(["first_try"]);
  });

  it("the two children's facts are their own", () => {
    const a = chain(OLDER, "2026-12-07", "short/river");
    const b = chain(YOUNGER, "2026-12-07", "short/river");
    const f = recordFacts(rows([...a, ...b], [answer(OLDER, a[0], "yes", "right", true)]), "2026-12-13");
    expect(f.get(OLDER)![0].answered).toBe(true);
    expect(f.get(YOUNGER)![0].answered).toBe(false);
  });
});

describe("names taken out", () => {
  const words = nameWords(["Pip", "Mary Ann Smith", "J"]);
  it("takes out every word of every name, and leaves other words", () => {
    expect(words).toEqual(["Smith", "Mary", "Pip", "Ann"]);
    expect(takeOutNames("pip's dog met Mary and annie", words)).toBe("[a name] dog met [a name] and annie");
    expect(nameIn("he told Ann", words)).toBe("Ann");
    expect(nameIn("he told annie", words)).toBeNull();
  });
});

describe("ties", () => {
  const keys = new Set(["3-sc-02", "4-hg-01", "2-mu-03"]);
  it("refuses an unknown entry, a lesson twice or left out, a tie with no line, and none beside an entry", () => {
    const ties = parseTies(
      JSON.stringify({
        ties: [
          { lesson: "short/river", entries: [{ key: "3-sc-02", line: "What a river carries." }], none: null },
          { lesson: "short/river", entries: [], none: "A drum." },
          { lesson: "short/drum", entries: [{ key: "9-xx-01", line: "x" }, { key: "2-mu-03", line: "" }], none: "also none" },
        ],
      }),
    );
    if ("problem" in ties) throw new Error(ties.problem);
    const p = tieProblems(ties, ["short/river", "short/drum", "short/clock"], keys);
    expect(p).toContain("short/river: tied twice");
    expect(p).toContain('short/drum: "9-xx-01" is not an agenda entry');
    expect(p).toContain("short/drum: 2-mu-03 has no line saying what of the entry the lesson teaches");
    expect(p).toContain("short/drum: names entries and also says none fits; say one");
    expect(p).toContain("short/clock: not tied");
  });

  it("keeps a lesson with no fit as that, and a checker's finding as its note", () => {
    const ties = [
      { lesson: "short/river", entries: [{ key: "3-sc-02", line: "What a river carries." }], none: null },
      { lesson: "plant/chess-moves", entries: [], none: "How chess pieces move." },
    ];
    expect(tieProblems(ties, ["short/river", "plant/chess-moves"], keys)).toEqual([]);
    const found = parseTieCheck(JSON.stringify({ findings: [{ lesson: "short/river", entry: "3-sc-02", what: "Too loose." }] }));
    if ("problem" in found) throw new Error(found.problem);
    const kept = keepTies(ties, found);
    expect(kept[0].note).toBe("3-sc-02: Too loose.");
    expect(kept[1]).toMatchObject({ entries: [], none: "How chess pieces move.", note: null });
  });

  it("refuses more than three entries, and batches twenty", () => {
    const four = [{ lesson: "short/river", entries: ["3-sc-02", "4-hg-01", "2-mu-03", "3-sc-02"].map((key) => ({ key, line: "a" })), none: null }];
    expect(tieProblems(four, ["short/river"], keys)[0]).toBe("short/river: 4 entries named; at most 3");
    expect(batches(Array.from({ length: 45 }, (_, i) => i)).map((b) => b.length)).toEqual([20, 20, 5]);
    expect(PLANTED_LESSON.layers).toHaveLength(4);
  });
});

describe("the account", () => {
  const his = new Set(["short/river", "short/drum"]);
  const names = nameWords(["Pip", "Wren", "Brandon Reisen"]);
  const line = (section: string, text: string, lessons = ["short/river"]): AccountLine => ({ section: section as AccountLine["section"], text, lessons });

  it("passes a line that describes what he did, and quotes him", () => {
    const lines = [line("deep", "He answered all four layers of the river lesson, the last after two hints."), line("words", 'Asked why rivers bend, he said "because the water pushes the sand".')];
    expect(accountProblems(lines, his, names)).toEqual([]);
  });

  it("refuses a grade, a brilliance word, a comparison, a guess at why, advice, a name and an unknown lesson", () => {
    const p = accountProblems(
      [
        line("deep", "He scored well on the river lesson."),
        line("at_once", "He is clearly smart about rivers."),
        line("stops", "He stops sooner than his brother."),
        line("reaches", "He kept at it, probably because he likes water."),
        line("words", "He should try the drum lesson again.", ["short/drum"]),
        line("deep", "Pip went deep on the drum.", ["short/drum", "short/kites"]),
        line("nope", "x", []),
      ],
      his,
      names,
    );
    expect(p).toContain('line 1: "scored" is a grade or a score');
    expect(p).toContain('line 2: "smart" is a brilliance word (rule 8)');
    expect(p).toContain('line 3: "than his" is a comparison with the other child');
    expect(p).toContain('line 4: "probably" is a guess at why');
    expect(p).toContain('line 5: "should" is advice');
    expect(p).toContain('line 6: names someone ("Pip"); say "he" or "the child"');
    expect(p).toContain('line 6: "short/kites" is not a lesson he has had');
    expect(p).toContain('line 7: "nope" is not a heading (deep, stops, at_once, reaches, words)');
    expect(p).toContain("line 7: points to no lesson");
  });

  it("holds the length: three lines a heading, twelve in all, 35 words a line", () => {
    const long = line("deep", Array.from({ length: 36 }, () => "word").join(" "));
    expect(accountProblems([long], his, names)).toEqual(["line 1: 36 words; at most 35"]);
    expect(accountProblems(Array.from({ length: 4 }, () => line("deep", "He answered.")), his, names)).toContain('4 lines under "deep"; at most 3');
  });

  it("drops a line the last checker still named, and counts it", () => {
    const parsed = parseAccount(JSON.stringify({ lines: [line("deep", "One."), line("stops", "Two."), line("words", "Three.")] }));
    if ("problem" in parsed) throw new Error(parsed.problem);
    const found = parseAccountCheck(JSON.stringify({ findings: [{ line: 2, what: "Not shown." }] }));
    if ("problem" in found) throw new Error(found.problem);
    expect(keepAccount(parsed, found)).toEqual({ lines: [parsed[0], parsed[2]], dropped: 1 });
  });

  it("gives the session his facts with every family name taken out, and nothing else of him", () => {
    const c = chain(OLDER, "2026-12-07", "short/river");
    const f = recordFacts(rows(c, [answer(OLDER, c[0], "Wren told me, Pip knows", "right", true)]), "2026-12-13").get(OLDER)!;
    const given = JSON.stringify(accountFacts(f, new Map(), new Map(), names));
    expect(given).toContain("[a name] told me, [a name] knows");
    expect(given).not.toMatch(/Pip|Wren|2017|birth|nickname/);
  });

  it("counts what he has had by the agenda's domains and grades, and the lessons that fit none", () => {
    const c = [...chain(OLDER, "2026-12-07", "short/river"), ...chain(OLDER, "2026-12-08", "short/drum"), ...chain(OLDER, "2026-12-09", "short/clock")];
    const f = recordFacts(rows(c, []), "2026-12-13").get(OLDER)!;
    const ties = new Map([
      ["short/river", { entries: [{ key: "3-sc-02", line: "a" }], none: null }],
      ["short/drum", { entries: [], none: "A drum." }],
    ]);
    const cov = coverage(f, ties, [
      { key: "3-sc-02", grade: 3, domain: "science" },
      { key: "3-sc-03", grade: 3, domain: "science" },
      { key: "2-mu-01", grade: 2, domain: "music" },
    ]);
    expect(cov.noFit).toBe(1);
    expect(cov.untied).toBe(1);
    expect(cov.domains.find((d) => d.domain === "science")!.grades).toEqual([{ grade: 3, touched: 1, of: 2, lessons: 1 }]);
    expect(cov.domains.find((d) => d.domain === "music")!.grades).toEqual([{ grade: 2, touched: 0, of: 1, lessons: 0 }]);
  });
});

describe("the one-line summary", () => {
  it("is the summary's first sentence", () => {
    expect(firstSentence("Cassini heard Jupiter. Its radio picked up waves.")).toBe("Cassini heard Jupiter.");
    expect(firstSentence("About 3.5 kilohertz, it said. More.")).toBe("About 3.5 kilohertz, it said.");
    expect(firstSentence(null)).toBeNull();
  });
});
