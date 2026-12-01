// What a Claude session is told (docs/author-proof-slice.md): a short frame of its own (core/prompts/session-*.md), then
// the app's own prompt files, word for word, each under a heading naming it, read at run time as the API's calls read
// them. One copy of every rule: nothing here restates one. Apart from core/curation/author.ts so that the find command
// a session runs (scripts/author-find.mts) loads no prompt reader.
//
// The layers and the cards are separate sessions, as the API's idea call and card call are separate (Brandon, 1 Dec
// 2026, the fix round): a layers session is given ideas.md, a cards session manner.md and card.md as the card call is.

import { kidFacingPrompt, readPrompt } from "../prompts.ts";
import type { SessionKind } from "./author.ts";

const FRAME: Record<SessionKind, string> = { lessons: "session-lessons.md", layers: "session-day.md", cards: "session-cards.md", check: "session-check.md" };

export function sessionSystem(kind: SessionKind): string {
  const files: [string, string][] =
    kind === "lessons"
      ? [
          ["lesson-ideas.md", readPrompt("lesson-ideas.md")],
          ["lesson.md", readPrompt("lesson.md")],
        ]
      : kind === "layers"
        ? [["ideas.md", readPrompt("ideas.md")]]
        : kind === "cards"
          ? [["manner.md and card.md", kidFacingPrompt("card.md")]]
          : [["lesson-check.md", readPrompt("lesson-check.md")]];
  return [readPrompt(FRAME[kind]), ...files.map(([name, text]) => `---\n\n# The app's own rules: ${name}\n\n${text}`)].join("\n\n");
}
