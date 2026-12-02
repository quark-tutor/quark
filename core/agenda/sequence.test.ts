import { describe, expect, it } from "vitest";
import { classify, cutLiterature, groups, pageOffset, unitsOf, type Page } from "./sequence";

// Invented pages in the shape pdftotext gives the source: a running head, a running foot, numbered and lettered parts.
// None of the source's own words are here (docs/agenda-slice.md, item 4).
const foot = (g: number) => `Core Knowledge Sequence | Grade ${g}`;
const pdf: string[] = [
  "Cover", // 1
  `Overview of Topics Grade 2\n${foot(2)}\n1`, // 2, printed 1
  `Grade 2 | History and Geography\nWorld History and Geography\nI. Invented maps\nA. Reading a map\nII. Invented kingdoms\n${foot(2)}\n2`, // 3
  `American History and Geography\nI. An invented town\n${foot(2)}\n3`, // 4
  `Grade 2 | Mathematics\nI. Counting\n${foot(2)}\n4`, // 5
  `Grade 2 | English Language Arts\nIV. Grammar\nV. Poetry\n“An invented poem”\nVI. Fiction\nA. Stories\nB. Myths\n${foot(2)}\n5`, // 6
  "", // 7, blank
  "Grade3", // 8, a grade's title page
  `Grade 3 | Visual Arts\nI. Periods\nA. One\nB. Two\nC. Three\nD. Four\nE. Five\nF. Six\nG. Seven\nH. Eight\nI. Nine • with a bullet\n${foot(3)}\n7`, // 9
];

describe("cutting the source", () => {
  it("finds the printed page numbers from the offset most pages agree on", () => {
    expect(pageOffset(pdf)).toBe(1);
  });
  it("gives each page its grade and subject, carried down from the running head", () => {
    expect(classify(pdf).map((k) => `${k.grade}:${k.domain}`)).toEqual([
      "null:null",
      "2:null",
      "2:history-geography",
      "2:history-geography",
      "2:skip",
      "2:literature",
      "2:null",
      "3:null",
      "3:visual-arts",
    ]);
  });
  it("counts history's two runs apart, at the numbered parts", () => {
    const g = groups(pdf).find((x) => x.grade === 2 && x.domain === "history-geography")!;
    expect(g.units.map((u) => u.unit)).toEqual(["World I", "World II", "American I"]);
    expect(g.pages.map((p) => p.printed)).toEqual([2, 3]);
    expect(g.text).toContain("=== Page 2 ===");
  });
  it("starts literature at the fifth numbered part, and lists a numbered part with its lettered parts", () => {
    const pages: Page[] = [{ pdf: 6, printed: 5, text: pdf[5] }];
    const lit = cutLiterature(pages);
    expect(lit[0].text.startsWith("V. Poetry")).toBe(true);
    expect(unitsOf("literature", lit).map((u) => u.unit)).toEqual(["V", "VI", "VI.A", "VI.B"]);
  });
  it("reads a ninth lettered part as a letter, not the first numeral, and drops a bullet from a title", () => {
    const g = groups(pdf).find((x) => x.grade === 3 && x.domain === "visual-arts")!;
    expect(g.units.map((u) => u.unit)).toEqual(["I", "I.A", "I.B", "I.C", "I.D", "I.E", "I.F", "I.G", "I.H", "I.I"]);
    expect(g.units.at(-1)!.title).toBe("Nine");
  });
  it("leaves mathematics out", () => {
    expect(groups(pdf).some((g) => g.text.includes("Counting"))).toBe(false);
  });
});
