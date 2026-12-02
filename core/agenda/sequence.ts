// Cutting the source's pages into the agenda's groups (docs/agenda-slice.md, stop 1, design 2): one grade of one domain,
// grades 2 to 6, as the text of the PDF comes out of pdftotext in its reading order, one string a page. Pure, and
// generic: it holds no words of the source beyond its running heads (a grade and a subject), and every test uses
// invented pages.
//
// - A page belongs to the grade its running foot names and to the subject of the last running head at or above it.
// - Mathematics is left out (it lives in the games), and so are the language arts' skills: literature is that section
//   from its fifth numbered part on (poetry, fiction, drama, speeches, sayings).
// - The units are the numbered parts (I., II., …), and for visual arts, music and literature each lettered part (A.,
//   B., …) as well, where a numbered part has them. History and geography counts its two runs of numbers apart, as "World" and "American".
// - Printed page numbers: the PDF page less the offset most pages agree on.

import { DOMAINS, GRADES, type Domain, type Group, type Unit } from "./agenda.ts";

// A running head's subject, and the section name an entry's source line gives.
const HEADS: readonly { head: RegExp; domain: Domain | null; section: string }[] = [
  { head: /History and Geography/, domain: "history-geography", section: "History and Geography" },
  { head: /Science/, domain: "science", section: "Science" },
  { head: /Visual Arts/, domain: "visual-arts", section: "Visual Arts" },
  { head: /Music/, domain: "music", section: "Music" },
  { head: /English Language Arts/, domain: "literature", section: "Language Arts" },
  { head: /Mathematics/, domain: null, section: "Mathematics" },
];
export const sectionOf = (d: Domain) => HEADS.find((h) => h.domain === d)!.section;

const FOOT = /Core Knowledge Sequence \| Grade (\d)/;
const HEAD = /Grade (\d) \| ([A-Za-z ]+?)\s*$/m;
const OVERVIEW = /Overview of Topics/;

export type Page = { pdf: number; printed: number; text: string };
export type GroupPages = Group & { section: string; pages: Page[]; text: string; units: Unit[] };

// The offset most pages agree on: a page that prints its own number has it alone on a line.
export function pageOffset(pages: readonly string[]): number {
  const votes = new Map<number, number>();
  pages.forEach((text, i) => {
    for (const line of text.split("\n")) {
      const m = /^\s*(\d{1,3})\s*$/.exec(line);
      if (!m) continue;
      const off = i + 1 - Number(m[1]);
      if (off >= 0) votes.set(off, (votes.get(off) ?? 0) + 1);
    }
  });
  return [...votes.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0;
}

// Each page's grade and subject, carried down from the last running head; an overview page has neither.
export function classify(pages: readonly string[]): { grade: number | null; domain: Domain | null | "skip" }[] {
  let grade: number | null = null;
  let domain: Domain | null | "skip" = null;
  return pages.map((text) => {
    // A blank page belongs to nothing; a grade's title page ("Grade 5" alone) starts that grade.
    if (!text.trim()) return { grade, domain: null };
    const titlePage = /^\s*Grade\s*(\d)\s*$/m.exec(text);
    if (titlePage && text.trim().split(/\s+/).length <= 4) {
      grade = Number(titlePage[1]);
      domain = null;
      return { grade, domain: null };
    }
    const foot = FOOT.exec(text);
    const g = foot ? Number(foot[1]) : null;
    if (g !== null && g !== grade) {
      grade = g;
      domain = null;
    }
    if (OVERVIEW.test(text)) return { grade, domain: null };
    const head = HEAD.exec(text);
    if (head && Number(head[1]) === grade) {
      const h = HEADS.find((x) => x.head.test(head[2]));
      if (h) domain = h.domain ?? "skip";
    }
    return { grade, domain };
  });
}

const NUMERALS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
const NUMBERED = /^\s*(X|IX|VIII|VII|VI|V|IV|III|II|I)\.\s+(\S.*)$/;
const LETTERED = /^\s*([A-H])\.\s+(\S.*)$/;
const RUN = /^\s*(World|American) History and Geography\s*$/;
const title = (s: string) => s.replace(/\s*[�•].*$/, "").replace(/\s+\d\s*$/, "").trim().slice(0, 120);

// Literature starts at the language arts' fifth numbered part: the lines before it are cut.
export function cutLiterature(pages: readonly Page[]): Page[] {
  const out: Page[] = [];
  let on = false;
  for (const p of pages) {
    if (on) {
      out.push(p);
      continue;
    }
    const lines = p.text.split("\n");
    const at = lines.findIndex((l) => {
      const m = NUMBERED.exec(l);
      return m && NUMERALS.indexOf(m[1]) >= 4;
    });
    if (at >= 0) {
      on = true;
      out.push({ ...p, text: lines.slice(at).join("\n") });
    }
  }
  return out;
}

// The units of one group's pages. History and geography and science count numbered parts; visual arts, music and
// literature count a numbered part and each of its lettered parts. A lettered part is read by its order: "I." after
// "H." is the ninth letter, not the first numeral.
export function unitsOf(domain: Domain, pages: readonly Page[]): Unit[] {
  const lettered = domain === "music" || domain === "literature" || domain === "visual-arts";
  const units: Unit[] = [];
  let run = "";
  let numeral: { id: string; title: string; pages: number[]; letters: Unit[] } | null = null;
  const close = () => {
    if (!numeral) return;
    // A numbered part is a unit of its own too, since some list what they hold under the number itself; a drafter
    // skips it when everything it holds is in its lettered parts.
    units.push({ unit: numeral.id, title: numeral.title, pages: numeral.pages });
    if (lettered) units.push(...numeral.letters);
    numeral = null;
  };
  const seen = new Set<string>();
  const nextLetter = () => String.fromCharCode(65 + (numeral?.letters.length ?? 0));
  for (const p of pages) {
    for (const line of p.text.split("\n")) {
      const r = RUN.exec(line);
      if (r && domain === "history-geography") {
        close();
        run = r[1];
        continue;
      }
      const cont = numeral ? new RegExp(`^\\s*(${nextLetter()})\\.\\s+(\\S.*)$`).exec(line) : null;
      if (cont && numeral && nextLetter() !== "A") {
        if (!numeral.pages.includes(p.printed)) numeral.pages.push(p.printed);
        numeral.letters.push({ unit: `${numeral.id}.${cont[1]}`, title: title(cont[2]), pages: [p.printed] });
        continue;
      }
      const n = NUMBERED.exec(line);
      if (n) {
        const id = run ? `${run} ${n[1]}` : n[1];
        if (seen.has(id)) continue;
        close();
        seen.add(id);
        numeral = { id, title: title(n[2]), pages: [p.printed], letters: [] };
        continue;
      }
      if (numeral && !numeral.pages.includes(p.printed)) numeral.pages.push(p.printed);
      const l = LETTERED.exec(line);
      if (l && numeral && l[1] === nextLetter()) {
        numeral.letters.push({ unit: `${numeral.id}.${l[1]}`, title: title(l[2]), pages: [p.printed] });
        continue;
      }
      const last = numeral?.letters.at(-1);
      if (last && !last.pages.includes(p.printed)) last.pages.push(p.printed);
    }
  }
  close();
  return units;
}

// Every group of grades 2 to 6, with its pages, its text (each page marked with its printed number) and its units.
export function groups(pdfPages: readonly string[]): GroupPages[] {
  const offset = pageOffset(pdfPages);
  const kinds = classify(pdfPages);
  const out: GroupPages[] = [];
  for (const grade of GRADES) {
    for (const d of DOMAINS) {
      let pages: Page[] = pdfPages
        .map((text, i) => ({ pdf: i + 1, printed: i + 1 - offset, text }))
        .filter((_, i) => kinds[i].grade === grade && kinds[i].domain === d.id);
      if (d.id === "literature") pages = cutLiterature(pages);
      const text = pages.map((p) => `=== Page ${p.printed} ===\n${p.text.trim()}`).join("\n\n");
      out.push({ grade, domain: d.id, section: sectionOf(d.id), pages, text, units: unitsOf(d.id, pages) });
    }
  }
  return out;
}
