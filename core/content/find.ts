// Finding open candidates for one short-lesson idea: the searches the idea names, each hit fetched through its real
// adapter, its licence read as content:fetch reads it, its credit line checked, and (for a picture) a copy the writer
// can look at. Shared by the app's lesson writer (core/curation/lessons-job.ts) and a Claude session's one command
// (scripts/author-find.mts, docs/author-proof-slice.md), so both offer exactly the same candidates: one copy of the
// licence rule, the US public-domain rule for recordings and the credit-line check. No database, no model, no key.

import type { DaySlot } from "../../lib/lenses.ts";
import type { LessonIdea } from "../curation/lessons.ts";
import { credit, creditProblem } from "./credit.ts";
import { isOpenLicense } from "./rule.ts";
import { retryOnce, searchAic, searchCommons, searchMet, usPublicDomainRecording } from "./search.ts";
import { sourceRef, type SourceRef } from "./sources.ts";
import { fetchFromSource } from "./sync.ts";
import { USER_AGENT, type FetchedItem } from "./types.ts";

export const MODEL_MAX_BYTES = 5 * 1024 * 1024;
const MODEL_TYPES = new Set(["image/jpeg", "image/png", "image/gif", "image/webp"]);
export type FoundImageType = "image/jpeg" | "image/png" | "image/gif" | "image/webp";
export const SOURCE_NAMES: Record<string, string> = { met: "The Metropolitan Museum of Art", aic: "The Art Institute of Chicago", commons: "Wikimedia Commons" };
export const CANDIDATES = 4; // the most the writer is shown for one idea

// An open candidate as the writer and the store need it, numbered for the writer.
export type Found = {
  n: number;
  url: string;
  type: string;
  title: string;
  license: string;
  ref: SourceRef;
  item: FetchedItem;
  record: string;
  image?: { data: Uint8Array; mediaType: FoundImageType };
};

export async function download(url: string): Promise<{ data: Uint8Array; contentType: string }> {
  const aic: Record<string, string> = new URL(url).hostname.endsWith("artic.edu") ? { "AIC-User-Agent": USER_AGENT } : {};
  const res = await retryOnce(() => fetch(url, { headers: { "User-Agent": USER_AGENT, ...aic } }));
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return { data: new Uint8Array(await res.arrayBuffer()), contentType: res.headers.get("content-type") ?? "" };
}

// The item as the writer reads it: what its source says, and its credit line.
export function recordOf(source: string, item: FetchedItem, lines: string[]): string {
  const m = item.metadata;
  return [
    `Title: ${item.title}`,
    `Maker: ${item.creator ?? "unknown"}`,
    `Date: ${m.date ?? "unknown"}`,
    `Kind: ${item.type}${m.description ? `; ${m.description}` : ""}`,
    Array.isArray(m.tags) && m.tags.length ? `Tags: ${(m.tags as string[]).slice(0, 12).join(", ")}` : null,
    `Source: ${SOURCE_NAMES[source] ?? source}; license: ${item.license}`,
    `Credit as shown: ${lines.join(" · ")}`,
  ]
    .filter(Boolean)
    .join("\n");
}

// The idea's searches, up to CANDIDATES open items that would show it. Recordings only on a listen tile and only when
// public domain in the US; a picture only when the writer can see it. A source that is down, or an item that will not
// fetch, is one fewer candidate, never a failure.
export async function findCandidates(idea: Pick<LessonIdea, "searches">, slot: DaySlot): Promise<Found[]> {
  const audio = slot === "listen";
  const urls: { url: string; templates?: string[] }[] = [];
  for (const s of idea.searches.slice(0, 3)) {
    try {
      // A recording search reads more hits: public-domain recordings often sit below CC BY-SA ones (30 Nov 2026).
      if (audio || s.source === "commons") urls.push(...(await searchCommons(s.query, audio ? "audio" : "image", audio ? 8 : 4)));
      else if (s.source === "met") urls.push(...(await searchMet(s.query)).map((url) => ({ url })));
      else urls.push(...(await searchAic(s.query)).map((url) => ({ url })));
    } catch {
      // one source down is one search fewer, never the end of the firing
    }
  }
  const seen = new Set<string>();
  const found: Found[] = [];
  for (const { url, templates } of urls) {
    if (found.length >= CANDIDATES) break;
    if (seen.has(url)) continue;
    seen.add(url);
    if (audio && !usPublicDomainRecording(templates ?? [])) continue; // a recording only when public domain in the US
    try {
      const ref = sourceRef(url);
      const item = await retryOnce(() => fetchFromSource(ref, {}));
      if (item.type !== (audio ? "audio" : "image")) continue;
      if (!isOpenLicense(item.license)) continue; // CC0 or public domain, as the approval rule reads it
      const c = credit({ type: item.type, title: item.title, creator: item.creator, date: item.metadata.date ?? null, source: SOURCE_NAMES[ref.source] ?? null, license: item.license, attribution: item.attribution });
      if (creditProblem(c)) continue;
      let image: Found["image"];
      if (!audio) {
        const look = await download(item.thumbnail_url ?? item.url).catch(() => null);
        const type = look?.contentType.split(";")[0].trim().toLowerCase();
        if (look && type && MODEL_TYPES.has(type) && look.data.byteLength <= MODEL_MAX_BYTES) image = { data: look.data, mediaType: type as FoundImageType };
        if (!image) continue; // a picture the writer cannot see is not offered
      }
      found.push({ n: found.length + 1, url, type: item.type, title: item.title, license: item.license, ref, item, record: recordOf(ref.source, item, c.lines), image });
    } catch {
      // an item that will not fetch is skipped
    }
  }
  return found;
}
