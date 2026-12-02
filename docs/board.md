# Board

Every Quark feature Brandon has said yes to, one row each, run as GTD (`docs/working-with-claude.md` in
`BrandonReisen/working-with-claude`, *The board*). Bugs are lines under *Bugs* in `docs/08-open-questions.md`;
open questions that are decisions for Brandon and June stay in docs/08. This repository is public: no row names a
child, and "the boys" is the most a row says.

- **Inbox** (`not fully formed`): `/wwc:idea` files here; only Brandon clarifies it, in bulk.
- **Next** (`next`): the build list in Brandon's order, top down; the top row is the next brief. *Depends on*
  names the slice to build first, by its opening words.
- **Projects** (`project`, `someday`, `live`): the name, " — ", the goal. Its slices name it in *Project*: the
  one up at `next`, the rest at `later`, in build order. The phases of CLAUDE.md's build order are projects.
- **Waiting on** (`waiting on`): one significant thing outside the job that has to arrive.
- **Someday** (`someday`): set aside; back only by Brandon's hand.
- **In hand** (`building`, `on test`, `on hold`): one row at a time. **Live** (`live`): deleted 14 days after it
  moved; a project's live slices stay until the project is live.

**Reset on 1 December 2026.** The board is the guide for how Quark is developed, in Brandon's order, and nothing
else. Every row and bug line that stood here before is in `docs/board-archive.md`, unsorted; a line comes back only
by Brandon's word.

Size: minutes · an hour · a job · a slice · several slices · — (blank until checked against the code). A *Where*
is a path in this repository or a link; words alone have nothing to open.

| Feature | Stage | Moved | Project | Depends on | Waiting on | Size | Where |
|---|---|---|---|---|---|---|---|
| The record of what the boys have had and how they answered — each lesson tied to the agenda where it fits, what each boy did with it and said, and a short account of each boy in plain words, on a page the parents can read; the writer is not changed yet | building | 2 Dec 2026 | The family's own Claude writes the week | — | — | a slice | `docs/record-slice.md` |
| An agenda the lesson writer can draw on — a private distillation of the Core Knowledge Sequence for grades 2 to 6, about 200 units, that the parents can read and make their own; the writer is not changed yet | live | 1 Dec 2026 | The family's own Claude writes the week | — | — | a slice | `docs/agenda-slice.md` |
| Brandon's own Claude writes the boys' days — one command, run when he chooses, writes as many days as he asks into the real Quark on his subscription, and the API fills only what he has not written | live | 1 Dec 2026 | The family's own Claude writes the week | — | — | a slice | `docs/author-live-slice.md` |
| A Claude session writes one day, as a proof: on test, with no API call for the writing, measured against the API's own cards | live | 1 Dec 2026 | The family's own Claude writes the week | — | — | a slice | `docs/author-proof-slice.md` |
| The family's own Claude writes the week — the lessons, ideas and cards are written by Claude sessions on the parent's subscription, and the API is left with the gate, the judge and the Sunday fallback (Brandon, 1 Dec 2026: "shift off of API first, then tune what we can't shift") | project | 1 Dec 2026 | — | — | — | several slices | `docs/author-proof-slice.md`, *The process this job proves* |
| What cannot shift off the API is tuned from tables — the gate, the item flag, the judge and the Sunday fallback each run on the model and effort a test table chooses (Brandon, 1 Dec 2026: "the first step is probably breaking out what everything is actually trying to do in each step, then we can talk about choosing the appropriate model and effort and/or running tests") | project | 1 Dec 2026 | — | The family's own Claude writes the week | — | — | `docs/author-proof-slice.md`, *Not in this job* |
| The parents' side, redesigned — easy to find your way around, each part saying what it does and how it works, and what each step costs and why (Brandon, 1 Dec 2026: "everything is basically just dumped onto a single page right now") | project | 1 Dec 2026 | — | — | — | — | `app/parent/page.tsx` |
| A shorter weekly read — a parent can judge a week's cards in far less than the two hours it takes now, still once a week (Brandon, 1 Dec 2026: "this is about two hours of reading at least"; "if parents struggle to remember a weekly task a daily task will never get done") | project | 1 Dec 2026 | — | — | — | — | `app/parent/week/[theme]/page.tsx` |
| A math games rotation — a new math game about each month, in the trading boat's place (Brandon, 1 Dec 2026: "the trading boat game will only hold us for a month or so, i see a monthly math game rotation in the future") | project | 1 Dec 2026 | — | — | — | — | `docs/trading-boat-2-slice.md` |
