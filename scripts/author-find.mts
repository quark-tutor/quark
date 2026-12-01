// The one command a Claude session writing lessons may run (docs/author-proof-slice.md): find what the app's own writer
// would find for one idea, with the app's own code (core/content/find.ts, core/content/search.ts), and write it into the
// session's folder, which is the working directory. No env file, no database, no key: nothing here reaches anything but
// Wikipedia and the open collections.
//   node <repo>/scripts/author-find.mts idea-look-1.json
// Writes found-look-1/: article.txt (the article or articles, as the app's writer reads them), candidates.md (each
// candidate's record and credit line), c<n>.<ext> (each picture, for the session to look at) and found.json (for the
// import). Appends one line to finds.jsonl, which the run counts as a try.

import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { ideaProblems, type FoundFile, type IdeaFile } from "../core/curation/author.ts";
import { findCandidates } from "../core/content/find.ts";
import { wikipediaArticles } from "../core/content/search.ts";

const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/gif": "gif", "image/webp": "webp" };

const file = process.argv[2];
if (!file || !/^idea-[a-z]+-\d+\.json$/.test(basename(file)) || basename(file) !== file) {
  console.log("Give one idea file in this folder, named idea-<tile>-<n>.json: node …/author-find.mts idea-look-1.json");
  process.exit(1);
}
if (!existsSync(file)) {
  console.log(`There is no ${file} in this folder. Write the idea there first.`);
  process.exit(1);
}
let raw: unknown;
try {
  raw = JSON.parse(readFileSync(file, "utf8"));
} catch (e) {
  console.log(`${file} is not valid JSON: ${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
}
const problems = ideaProblems(raw);
if (problems.length) {
  console.log(`${file} cannot be searched:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
const idea = raw as IdeaFile;
const out = file.replace(/^idea-/, "found-").replace(/\.json$/, "");
mkdirSync(out, { recursive: true });

const reference = await wikipediaArticles(idea.articles).catch(() => null);
const found = reference ? await findCandidates(idea, idea.tile) : [];

if (reference) writeFileSync(join(out, "article.txt"), `${reference.title.includes(`" and "`) ? "The Wikipedia articles" : "The Wikipedia article"} "${reference.title}" (${reference.url}):\n\n${reference.text}\n`);
const md: string[] = [`# Candidates for "${idea.title}" (${idea.tile})`, ""];
const record: FoundFile = { idea, article: reference ? { title: reference.title, url: reference.url } : null, candidates: [] };
for (const c of found) {
  const image = c.image ? `c${c.n}.${EXT[c.image.mediaType] ?? "jpg"}` : null;
  if (c.image && image) writeFileSync(join(out, image), c.image.data);
  md.push(`## Candidate ${c.n}${image ? ` (picture: ${out}/${image})` : " (a recording)"}`, "", c.record, "");
  record.candidates.push({ n: c.n, url: c.url, type: c.type, title: c.title, license: c.license, record: c.record, image });
}
writeFileSync(join(out, "candidates.md"), md.join("\n"));
writeFileSync(join(out, "found.json"), JSON.stringify(record, null, 2));
appendFileSync("finds.jsonl", `${JSON.stringify({ at: new Date().toISOString(), file, tile: idea.tile, title: idea.title, article: reference?.title ?? null, candidates: found.length })}\n`);

if (!reference) console.log(`No Wikipedia article "${idea.articles[0]}" (missing, too short, or a page of meanings). Nothing was searched; try another idea.`);
else if (found.length === 0) console.log(`Article "${reference.title}" found (${out}/article.txt), but no open ${idea.tile === "listen" ? "recording that is public domain in the US" : "picture"}. Try another idea.`);
else {
  console.log(`Article "${reference.title}": ${out}/article.txt`);
  console.log(`${found.length} candidate${found.length === 1 ? "" : "s"}: ${out}/candidates.md`);
  for (const c of record.candidates) console.log(`  ${c.n}. ${c.title}${c.image ? ` (look at ${out}/${c.image})` : " (a recording)"}`);
}
