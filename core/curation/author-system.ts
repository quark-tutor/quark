// What a Claude session is told (docs/author-proof-slice.md): a short frame of its own (core/prompts/session-*.md), then
// the app's own prompt files, word for word, each under a heading naming it, read at run time as the API's calls read
// them. One copy of every rule: nothing here restates one. Apart from core/curation/author.ts so that the find command
// a session runs (scripts/author-find.mts) loads no prompt reader.

import { kidFacingPrompt, readPrompt } from "../prompts.ts";
import type { SessionKind } from "./author.ts";

export function sessionSystem(kind: SessionKind): string {
  const files: [string, string][] =
    kind === "lessons"
      ? [
          ["lesson-ideas.md", readPrompt("lesson-ideas.md")],
          ["lesson.md", readPrompt("lesson.md")],
        ]
      : kind === "day"
        ? [
            ["ideas.md", readPrompt("ideas.md")],
            ["manner.md and card.md", kidFacingPrompt("card.md")],
          ]
        : [["lesson-check.md", readPrompt("lesson-check.md")]];
  return [readPrompt(`session-${kind}.md`), ...files.map(([name, text]) => `---\n\n# The app's own rules: ${name}\n\n${text}`)].join("\n\n");
}
