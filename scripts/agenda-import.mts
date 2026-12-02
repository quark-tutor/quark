// An agenda the lesson writer can draw on (docs/agenda-slice.md): the drafted agenda, from the work folder outside the
// repository, written into the copy of Quark the env file points at. `agenda:import` writes into test and
// `agenda:import:live` into live. No model is called and nothing is spent.
//
//   npm run agenda:import[:live] [-- --replace] [-- --plan]
//     Reads source.json (where the agenda came from, and its attribution line) and groups/*.json (the kept entries), checks
//     them all, prints the count by grade and domain, and writes them. It refuses when the Quark already holds an entry
//     from the source. --replace (test only) first deletes the source's entries, and keeps the family's own.
//
// Private to the family: it prints keys and counts, never an entry's words. One audit row, agenda.imported, holds the
// counts.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { createClient } from "@supabase/supabase-js";
import { agendaProblems, countTable, type Entry } from "../core/agenda/agenda.ts";
import { announceTarget } from "./target.ts";

const target = announceTarget();
const { values: args } = parseArgs({
  options: {
    dir: { type: "string", default: "C:/Users/BrandonReisen/quark-author/agenda" },
    replace: { type: "boolean", default: false },
    plan: { type: "boolean", default: false },
  },
});
if (target === "live") console.log("THIS WRITES THE AGENDA INTO THE BOYS' QUARK, THE LIVE COPY. Nothing reads it yet, and nothing reaches them.");
if (target === "live" && args.replace) throw new Error("--replace runs on test only: live's agenda is the family's, and a guardian changes it on /parent/agenda.");

type Source = { title: string; edition: string; attribution: string; licence: string; licence_url: string };
const read = <T,>(path: string): T => JSON.parse(readFileSync(path, "utf8")) as T;

const sourcePath = join(args.dir!, "source.json");
if (!existsSync(sourcePath)) throw new Error(`No source.json in ${args.dir}: it says where the agenda came from, with its attribution line.`);
const source = read<Source>(sourcePath);
for (const k of ["title", "edition", "attribution", "licence", "licence_url"] as const) if (!source[k]?.trim()) throw new Error(`source.json has no ${k}.`);

const groupsDir = join(args.dir!, "groups");
const files = existsSync(groupsDir) ? readdirSync(groupsDir).filter((f) => /^[2-6]-[a-z]{2}\.json$/.test(f)).sort() : [];
if (!files.length) throw new Error(`No drafted groups in ${groupsDir}: run npm run agenda -- draft first.`);
const entries: Entry[] = files.flatMap((f) => read<{ entries: Entry[] }>(join(groupsDir, f)).entries);
const problems = agendaProblems(entries);
if (problems.length) {
  console.log(problems.map((p) => `  ${p}`).join("\n"));
  throw new Error(`Stopped: the agenda has ${problems.length} problem${problems.length === 1 ? "" : "s"}. Nothing was written.`);
}

console.log(`Source: ${source.title}, ${source.edition} (${source.licence}).`);
console.log(`Groups: ${files.map((f) => f.replace(".json", "")).join(" ")}`);
console.log(countTable(entries));

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error(`Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in ${target === "live" ? ".env.live.local" : ".env.local"}.`);
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const families = (await db.from("families").select("id")).data ?? [];
if (families.length !== 1) throw new Error(`Expected one family, found ${families.length}.`);
const FAMILY = families[0].id as string;

const there = await db.from("agenda_entries").select("key, origin").eq("family_id", FAMILY);
if (there.error) throw new Error(`Couldn't read the agenda: ${there.error.message}`);
const fromSource = (there.data ?? []).filter((r) => r.origin === "source").length;
const own = (there.data ?? []).filter((r) => r.origin === "family").length;
console.log(`Already there: ${fromSource} from the source, ${own} of the family's own.`);
if (fromSource && !args.replace) throw new Error("Stopped: this Quark already holds the agenda. Nothing was written.");
if (args.plan) {
  console.log(`--plan: would write ${entries.length} entries${args.replace ? `, after deleting the ${fromSource} from the source` : ""}. Nothing was written.`);
  process.exit(0);
}

if (args.replace && fromSource) {
  const del = await db.from("agenda_entries").delete().eq("family_id", FAMILY).eq("origin", "source");
  if (del.error) throw new Error(`Couldn't delete the source's entries: ${del.error.message}`);
  console.log(`Deleted ${fromSource} entries from the source; the family's own ${own} stay.`);
}
const head = await db.from("agendas").upsert({ family_id: FAMILY, source, imported_at: new Date().toISOString() }, { onConflict: "family_id" });
if (head.error) throw new Error(`Couldn't write where the agenda came from: ${head.error.message}`);
const rows = entries.map((e) => ({ family_id: FAMILY, key: e.key, origin: "source", grade: e.grade, domain: e.domain, position: e.position, name: e.name, lines: e.lines, names: e.names, builds_on: e.builds_on, practises: e.practises, source_ref: e.source_ref }));
for (let i = 0; i < rows.length; i += 100) {
  const ins = await db.from("agenda_entries").insert(rows.slice(i, i + 100));
  if (ins.error) throw new Error(`Couldn't write entries ${i + 1} to ${Math.min(i + 100, rows.length)}: ${ins.error.message}. Those before them were written.`);
}
const audit = await db.from("audit_log").insert({ family_id: FAMILY, guardian_id: null, action: "agenda.imported", target: { entries: entries.length, groups: files.length, replaced: args.replace ? fromSource : 0 } });
if (audit.error) throw new Error(`The entries were written, but the audit row was not: ${audit.error.message}`);
const after = await db.from("agenda_entries").select("key", { count: "exact", head: true }).eq("family_id", FAMILY).eq("origin", "source");
console.log(`Wrote ${entries.length} entries. The agenda now holds ${after.count ?? "?"} from the source and ${own} of the family's own.`);
