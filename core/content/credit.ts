// The credit lines shown under a picture or recording, built from what content_items stores.
// Every adapter's attribution repeats the title, creator and date, so it isn't shown again; only
// the Met's accession number and credit line are taken from it. Commons fields are cleaned of what
// the file page carries along: the edit trail ("derivative work: Przykuta → [edit]"), the source
// file's name, Wikidata codes after a date, and an upload time. A recording keeps the work's date
// with the composer, apart from the performance (docs/08, "Review of the 2c rebuild").

export type CreditInput = {
  type: string;
  title: string;
  creator: string | null;
  date: string | null;
  source: string | null; // content_sources.name
  license: string;
  attribution: string | null;
};

export type Credit = { title: string; lines: string[] };

const MET = "The Metropolitan Museum of Art";

export function cleanCreator(creator: string | null): { creator: string | null; derivative: boolean } {
  if (!creator) return { creator: null, derivative: false };
  let s = creator.replace(/→/g, " ").replace(/\[edit\]/gi, " ");
  s = s.replace(/^\S[^:]*\.(?:jpe?g|png|gif|tiff?|svg|webp|ogg|oga|opus|flac|wav|mp3|webm):\s*/i, ""); // "Nile_River_Delta_at_Night.JPG: "
  const derivative = /\bderivative work\b/i.test(s);
  s = s.replace(/[\s,;]*\bderivative work\b.*$/i, ""); // the editor who cropped it, not the maker
  s = s.replace(/\s+/g, " ").trim().replace(/[,;:]$/, "").trim();
  if (/^(no idea|unknown)\b.*\bsee source\b/i.test(s)) s = "";
  return { creator: s || null, derivative };
}

export function cleanDate(date: string | null): string | null {
  if (!date) return null;
  let s = date.replace(/date QS:.*$/i, ""); // "1903date QS:P571,+1903-00-00T00:00:00Z/9"
  s = s.replace(/\s*\(sources?:.*\)\s*$/i, "");
  s = s.replace(/^(\d{4}-\d{2}-\d{2})[ T]\d{1,2}:\d{2}(?::\d{2})?$/, "$1"); // an upload or camera time
  s = s.replace(/\s+/g, " ").trim();
  return s || null;
}

export function credit(item: CreditInput): Credit {
  const { creator, derivative } = cleanCreator(item.creator);
  // A derivative file's date is when it was edited, not when the picture was made.
  let date = derivative ? null : cleanDate(item.date);

  let maker = creator;
  let performance: string | null = null;
  if (item.type === "audio" && creator) {
    const split = creator.match(/^(?:composed by\s+)?(.+?)[\s,;]+performed by\s+(.+)$/i);
    if (split) {
      maker = split[1].trim();
      const performer = split[2].trim();
      // "Composed 1913 Performed 2006" gives both; a single date with a named performer is the work's.
      const dates = date?.match(/^composed\s+(.+?)\s+performed\s+(.+)$/i);
      if (dates) date = dates[1];
      performance = `Performed by ${performer}${dates ? `, ${dates[2]}` : ""}`;
    }
  }

  let source = item.source;
  if (source === MET && item.attribution) {
    const details = item.attribution.match(/The Metropolitan Museum of Art, (.+)$/)?.[1].replace(/\.+$/, "");
    if (details) source = `${MET}, ${details}`;
  }

  const lines = [
    [maker, date].filter(Boolean).join(", "),
    performance,
    [source, item.license].filter(Boolean).join(" · "),
  ].filter((l): l is string => !!l);
  return { title: item.title, lines };
}

// A credit line that would read wrong under the picture: the app's lesson writer skips such a candidate
// (core/curation/lessons-job.ts; docs/week-without-hands-slice.md). Test's week 6 (30 Nov 2026) added the last three: four of its 28 first cards credited a Commons upload as the maker
// or the date, a description as the maker, and 2014 for a print of about 1855.
export function creditProblem(c: Credit): string | null {
  const all = [c.title, ...c.lines].join(" | ");
  if (/QS:|P\d{3,}/.test(all)) return "Wikidata codes in its credit line";
  if (/(unknown author)\s*\1/i.test(all)) return "a doubled \"Unknown author\"";
  if (c.title.length > 160) return "a title too long to credit";
  const maker = c.lines.length > 1 ? c.lines[0] : ""; // the maker and date line, when there is one beside the source's
  if (/\b(transferred|uploaded|reworked|retouched|cropped)\s+(by|from)\b|\bnot given\b/i.test(maker)) return "the file's upload in its credit line, not the maker";
  if (/[a-z]{3,}\.\s+[A-Z][a-z]/.test(maker)) return "a description in its credit line where the maker goes";
  const named = c.title.match(/\b(?:c\.?\s?)?(1[0-8]\d\d)\b/);
  const dated = maker.match(/\b((?:19|20)\d\d)-\d\d-\d\d\b/);
  if (named && dated && Number(dated[1]) >= 1990) return `a date of ${dated[1]} for a picture the title dates ${named[1]}: the upload, not the picture`;
  return null;
}
