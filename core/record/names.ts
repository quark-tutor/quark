// The family's names taken out of anything a session is given (docs/record-slice.md, stop 1's design 7; rule 7: model
// prompts never include identifying details). Every child's nickname and every guardian's name, word by word, is
// replaced in a child's words and a card's text before a session reads them. Pure; tests use invented names.

export const NAME_MARK = "[a name]";

// Each name's words, longest first, so "Mary Ann" goes before "Ann". A word of one letter is left alone.
export function nameWords(names: readonly string[]): string[] {
  const words = new Set<string>();
  for (const n of names) for (const w of n.split(/[\s,]+/)) if ([...w.replace(/[^\p{L}]/gu, "")].length >= 2) words.add(w.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, ""));
  return [...words].filter(Boolean).sort((a, b) => b.length - a.length);
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const pattern = (words: readonly string[]) => (words.length ? new RegExp(`(?<![\\p{L}])(?:${words.map(escape).join("|")})(?:['’]s)?(?![\\p{L}])`, "giu") : null);

export function takeOutNames(text: string, words: readonly string[]): string {
  const re = pattern(words);
  return re ? text.replace(re, NAME_MARK) : text;
}

// The first name found in a text, or null: a session's writing is checked for one before it is kept.
export function nameIn(text: string, words: readonly string[]): string | null {
  const re = pattern(words);
  return re ? (re.exec(text)?.[0] ?? null) : null;
}
