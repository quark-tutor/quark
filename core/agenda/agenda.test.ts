import { describe, expect, it } from "vitest";
import {
  agendaLine,
  agendaProblems,
  ALL_GROUPS,
  bringBackProblem,
  countTable,
  draftProblems,
  entryFromForm,
  groupId,
  keep,
  mayBuildOn,
  nextFamilyKey,
  parseCheck,
  parseDraft,
  parseGroupId,
  sourceText,
  waves,
  type Draft,
  type Entry,
  type Unit,
} from "./agenda";

// Every entry here is invented: the agenda's real words stay out of the repository (docs/agenda-slice.md, item 4).
const UNITS: Unit[] = [
  { unit: "World I", title: "Invented maps", pages: [10] },
  { unit: "World II", title: "Invented river kingdom", pages: [10, 11] },
  { unit: "American I", title: "Invented harbour town", pages: [12] },
];
const entry = (over: Partial<Draft["entries"][number]> = {}): Draft["entries"][number] => ({
  name: "The river kingdom of Zell",
  lines: "Why a river made a kingdom rich, and how its farmers read the floods.",
  names: ["The Zell flood stone"],
  builds_on: [],
  practises: ["time-place", "cause-effect"],
  units: ["World II"],
  pages: [10, 11],
  ...over,
});
const good: Draft = {
  entries: [entry({ name: "Maps of Zell", units: ["World I"], pages: [10] }), entry({ builds_on: ["#1", "2-hg-01"] }), entry({ name: "Harbour town", units: ["American I"], pages: [12] })],
  skipped: [],
};

describe("groups and waves", () => {
  it("has 25 groups, five grades of five domains", () => {
    expect(ALL_GROUPS).toHaveLength(25);
    expect(parseGroupId("4-va")).toEqual({ grade: 4, domain: "visual-arts" });
    expect(parseGroupId("7-hg")).toBeNull();
  });
  it("drafts by grade, history and science before the arts, music and literature", () => {
    const w = waves(ALL_GROUPS.filter((g) => g.grade <= 3));
    expect(w.map((x) => x.map(groupId))).toEqual([["2-hg", "2-sc"], ["2-va", "2-mu", "2-li"], ["3-hg", "3-sc"], ["3-va", "3-mu", "3-li"]]);
  });
  it("lets a group build on earlier grades, and the arts on the same grade's history and science", () => {
    const es = [
      { key: "2-li-01", grade: 2, domain: "literature" },
      { key: "3-hg-01", grade: 3, domain: "history-geography" },
      { key: "3-mu-01", grade: 3, domain: "music" },
      { key: "4-hg-01", grade: 4, domain: "history-geography" },
    ];
    expect(mayBuildOn({ grade: 3, domain: "visual-arts" }, es).map((e) => e.key)).toEqual(["2-li-01", "3-hg-01"]);
    expect(mayBuildOn({ grade: 3, domain: "science" }, es).map((e) => e.key)).toEqual(["2-li-01"]);
  });
});

describe("a drafted group", () => {
  it("passes when every unit is an entry's and every field keeps its rule", () => {
    expect(draftProblems(good, UNITS, new Set(["2-hg-01"]))).toEqual([]);
  });
  it("names an entry by its number, never by its words", () => {
    const bad: Draft = {
      entries: [entry({ lines: Array(80).fill("word").join(" "), practises: ["daydreaming"], builds_on: ["9-xx-01", "#2"], units: ["World IX"], pages: [99], names: Array(9).fill("x") })],
      skipped: [],
    };
    const p = draftProblems(bad, UNITS, new Set());
    expect(p).toContain("Entry 1: the lines are 80 words; one or two sentences, at most 70 words.");
    expect(p).toContain('Entry 1: practises has "daydreaming", not on the list.');
    expect(p).toContain('Entry 1: builds_on "9-xx-01" is not a key you were given.');
    expect(p).toContain('Entry 1: builds_on "#2" is not an entry of this file.');
    expect(p).toContain('Entry 1: unit "World IX" is not one of this group\'s units.');
    expect(p).toContain("Entry 1: page 99 is not one of this group's pages.");
    expect(p).toContain("Entry 1: names 9 things; at most 8.");
    expect(p).toContain('Unit "World I" has no entry and is not skipped.');
    expect(p.join(" ")).not.toContain("Zell");
  });
  it("takes a skipped unit with a reason, and not one both skipped and covered", () => {
    const d: Draft = { entries: [entry({ units: ["World II", "American I"] })], skipped: [{ unit: "World I", reason: "a skill" }, { unit: "American I", reason: "" }] };
    expect(draftProblems(d, UNITS, new Set())).toEqual(['Skipped "American I" gives no reason.']);
    const both: Draft = { entries: [entry({ units: ["World I", "World II", "American I"] })], skipped: [{ unit: "World I", reason: "a skill" }] };
    expect(draftProblems(both, UNITS, new Set())).toEqual(['"World I" is both an entry\'s unit and skipped.']);
  });
  it("reads a session's file loosely, and says when it cannot", () => {
    expect(parseDraft("not json")).toHaveProperty("problem");
    expect(parseDraft('{"skipped":[]}')).toEqual({ problem: "entries.json has no entries list" });
    const d = parseDraft(JSON.stringify({ entries: [{ name: " A ", lines: "B", practises: ["compare"], units: ["World I"], pages: ["10"] }] }));
    expect(d).toEqual({ entries: [{ name: "A", lines: "B", names: [], builds_on: [], practises: ["compare"], units: ["World I"], pages: [10] }], skipped: [] });
  });
  it("keeps entries under keys with no words, resolving a builds-on within the file", () => {
    const kept = keep({ grade: 2, domain: "history-geography" }, good, "History and Geography");
    expect(kept.map((e) => e.key)).toEqual(["2-hg-01", "2-hg-02", "2-hg-03"]);
    expect(kept[1].builds_on).toEqual(["2-hg-01", "2-hg-01"]);
    expect(kept[1].source_ref).toEqual({ section: "History and Geography", units: ["World II"], pages: [10, 11] });
    expect(sourceText(kept[1])).toBe("Grade 2 · History and Geography · World II · pp. 10–11");
  });
});

describe("the checker's findings", () => {
  it("reads both lists", () => {
    const f = parseCheck(JSON.stringify({ unsupported: [{ entry: 2, what: "an invented flood date" }], missing: [{ unit: "American I", what: "no entry" }] }));
    expect(f).toEqual([
      { kind: "unsupported", entry: 2, what: "an invented flood date" },
      { kind: "missing", unit: "American I", what: "no entry" },
    ]);
    expect(parseCheck('{"unsupported":[]}')).toHaveProperty("problem");
  });
});

describe("the whole agenda", () => {
  const e = (key: string, grade: number, builds_on: string[] = []): Entry => ({ key, origin: "source", grade, domain: "science", position: 1, name: "x", lines: "y", names: [], builds_on, practises: ["pattern"], source_ref: { section: "Science", units: ["I"], pages: [1] } });
  it("refuses a key twice, a builds-on to nothing, and one to a later grade", () => {
    expect(agendaProblems([e("2-sc-01", 2), e("3-sc-01", 3, ["2-sc-01"])])).toEqual([]);
    expect(agendaProblems([e("2-sc-01", 2, ["3-sc-01", "2-sc-09"]), e("3-sc-01", 3), e("3-sc-01", 3)])).toEqual([
      "3-sc-01 is there twice.",
      "2-sc-01 builds on 3-sc-01, of a later grade.",
      "2-sc-01 builds on 2-sc-09, which is not in the agenda.",
    ]);
  });
  it("counts by grade and domain", () => {
    const t = countTable([e("2-sc-01", 2), e("2-sc-02", 2), e("3-sc-01", 3)]);
    expect(t.split("\n")[0]).toBe("grade  hg  sc  va  mu  li  all");
    expect(t.split("\n")[1]).toBe("    2   0   2   0   0   0    2");
  });
});

describe("a guardian's say (rule 2)", () => {
  it("lets only the guardian who set an entry aside bring it back", () => {
    const held = { set_aside_by: "g-june", set_aside_at: "2026-12-01T00:00:00Z" };
    expect(bringBackProblem(held, "g-june", ["g-june", "g-brandon"])).toBeNull();
    expect(bringBackProblem(held, "g-brandon", ["g-june", "g-brandon"])).toBe("Only the guardian who set this entry aside can bring it back.");
    expect(bringBackProblem(held, "g-brandon", ["g-brandon"])).toBeNull(); // set aside by a guardian since removed
    expect(bringBackProblem({ set_aside_by: null, set_aside_at: null }, "g-june", ["g-june"])).toBe("This entry isn't set aside.");
  });
  it("checks a family's own entry as the page sends it", () => {
    const form = (m: Record<string, string>, practises: string[] = []) =>
      entryFromForm((n) => m[n] ?? null, (n) => (n === "practises" ? practises : []), true);
    expect(form({ name: "Our island's fishponds", lines: "How the ponds were built and kept.", names: "A pond\n\nA wall", grade: "any", domain: "history-geography" }, ["cause-effect", "nonsense"])).toEqual({
      name: "Our island's fishponds",
      lines: "How the ponds were built and kept.",
      names: ["A pond", "A wall"],
      grade: null,
      domain: "history-geography",
      practises: ["cause-effect"],
    });
    expect(form({ name: "", lines: "", grade: "9", domain: "cooking" })).toEqual({ problems: ["Give it a name.", "Say in a line or two what it is for and why it matters.", "Choose a grade from 2 to 6, or any.", "Choose a domain."] });
  });
  it("gives /parent one line of counts", () => {
    expect(agendaLine([])).toMatch(/^No agenda yet/);
    expect(agendaLine([{ origin: "source", set_aside_at: "x", marked_at: null }, { origin: "source", set_aside_at: null, marked_at: "x" }, { origin: "family", set_aside_at: null, marked_at: null }])).toBe(
      "2 entries from the source and 1 of your own; 1 set aside, 1 marked as mattering most. Nothing reads it yet.",
    );
  });
  it("numbers a family's own entries", () => {
    expect(nextFamilyKey([])).toBe("f-001");
    expect(nextFamilyKey(["2-hg-01", "f-001", "f-007"])).toBe("f-008");
  });
});
