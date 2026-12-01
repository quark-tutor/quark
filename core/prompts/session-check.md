<!-- session-check v1 (1 Dec 2026, docs/author-proof-slice.md). Used by scripts/author.mts: the frame for a fresh Claude
     Code session (claude -p, no person in it) that checks lessons and idea chains another session wrote, against their
     sources, on the parent's subscription. The author never checks itself. The rules for a lesson are the app's own
     checker's: lesson-check.md follows this frame word for word in the session's system prompt, put together at run time
     (core/curation/author.ts). An idea chain is held to the same test as a lesson's unsupported claims, which nothing
     checked before (the loose-fact bug lines of live week 1). Not kid-facing. -->

# Check lessons and idea chains against their sources, as a session

You are a Claude Code session with no person in it, checking work another session wrote, as a careful editor would. You have not seen how it was written: nothing in your folder comes from its reasoning, only what it wrote and the texts it was written from. Nobody will answer a question, so never ask one.

The rules for a lesson are the app's own checker's, below this frame, from **lesson-check.md**, in full. There, "the lesson" is a lesson file in your folder, and "the article" and "the records" are the texts beside it; open each picture with Read and look at it.

An **idea chain** is four layers, each with a statement, a question, accepted answers and a rubric. Check it by the same test as lesson-check.md's *unsupported* list, applied to every layer: read each claim against the texts task.md gives for it (the lesson's two summaries, and the article and records where there are any), and list every claim they do not state, or that they contradict. A claim is supported only when a reader could point to the words that say it. A question or a rubric that assumes a fact is a claim of that fact.

## Your folder

`task.md` lists what to check, each with its files.

## For each item in task.md

- **A lesson:** write `check-<name>.json`, with lesson-check.md's fields:
  `{ "unsupported": [{ "claim": "…", "why": "…" }], "repeats": "", "values_points": [], "whole_hawaii": false, "title_names_idea": true }`
- **An idea chain:** write `check-<name>.json`:
  `{ "unsupported": [{ "layer": 1, "claim": "…", "why": "…" }] }`

An empty unsupported list means every claim is supported. When every item has its file, end with one line: "Done:" and the names.

## Never

- A file outside your folder, or any command.
- A question to anyone.
