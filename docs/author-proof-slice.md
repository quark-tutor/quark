# Brief: a Claude session writes one day, as a proof

**Phase 3 work on `phase-4-wonder-wall`.** Drafted 1 December 2026 in the chat, 06:10. Board row: "A Claude session
writes one day, as a proof", at *next*, under the project *The family's own Claude writes the week* (both put on the
board by the chat on 1 December, when the board was reset; `docs/board-archive.md` holds what stood there before).
The board, the archive, docs/08's emptied bug list, one changed line in `CLAUDE.md` (a bug Code sees is a line in
the report, and nowhere else) and this brief are in the folder uncommitted: on go Code commits them with the row at
*building*.

**Status: draft, for Brandon's read.**

**Size:** a slice. Nothing in it touches live, `main`, or what the boys see. What it costs if it is later: about
$23.50 a week on the API, as now.

## Why

The week now builds with nobody's hands, and costs about $23.50 a week on the API ($12 for the lessons, $11.50 for
the build; `docs/reports/2026-11-30-release.md`). Until 23 November the lessons were written by a Claude Code session
for no API money at all. Brandon, 1 December 2026, in the chat:

- "$24 a week just isn't realistic for a family for an app."
- "API tokens are the least efficient from a user perspective … if the formal structure is orders of magnitude more
  expensive no-one will use it".
- "shift off of API first, then tune what we can't shift".
- "just running 14 days times 5 cards and then saying 'is this good?' is not a good test method."

His own Claude Code use, priced at the API's rates, is thirty to forty times what the subscription costs him. So the
writing moves to Claude sessions on the subscription, and this job proves it on one day before anything is built
around it.

## The process this job proves

```
author session        writes lessons, ideas, cards       subscription
fact-check session    a fresh session, checks sources    subscription
the import            saves it; the code checks run      code
the gate              every card against the rulebook    API, as now
(Sunday fallback      fills what is missing              API, as released; not in this job)
parent reads, taps    once a week, the whole week        a person
the wall, the judge                                      as now
```

## What is true when this is done

1. **A Claude session writes a day on test with no API call for the writing.** One command starts a Claude Code
   session with no person in it. It writes one day for test's family: four short lessons (look, wonder, listen,
   then), each lesson's four-layer idea chain, and both test children's cards. It is held to every rule the API's
   writer and build are held to, read from the same prompt files (`core/prompts/`), never from a copy of them.
2. **A fresh session checks the facts.** A second session, which has not seen the author's reasoning, reads each
   lesson and each idea chain against the source and names every claim the source does not support. A named claim
   goes back to the author once; if it remains, that lesson is dropped and another idea is tried. This covers the
   idea chains too, which nothing checks today (docs/08, the loose-fact bug lines).
3. **The day gets into Quark through one door.** An import takes what the session wrote, runs the code checks the
   build runs today (a hint that gives the answer away, an idea repeated, a credit line that reads wrong, four
   layers, a first card with its item), and writes the lessons, items, ideas and cards to test. What fails a check
   is refused with its reason, and the session is told.
4. **The gate reads the cards as now** (`npm run gate`, on the API), so rule 5 is unchanged.
5. **It is measured, in a table,** against the API's own work on the same material (*The measures*, below).

## What Code will meet (read by the chat, 1 Dec; check each)

- Ideas and cards are made only inside the build (`core/curation/week-job.ts`, `ideas.ts`, `cards.ts`): there is no
  way to bring in an idea chain or a card written elsewhere. That import is this job's real new code.
- The app's lesson writer saves a lesson under `app/<key>/<band>` in `plan_topics`, kind `short`, from position
  100001 (`core/curation/lessons-job.ts`), and `plan:import` leaves those rows alone.
- An item is fetched, stored and flagged by `syncItem` (`core/content/sync.ts`); the flag is an API call on the gate
  model (`core/content/flag.ts`).
- The card prompt carries the child's nickname, age and reading level and nothing else about the child
  (`core/curation/cards.ts`, rule 7). The author session is given exactly that and no more.
- Test's week 6 (Monday 7 to Sunday 13 December) was written and built by the API on 30 November
  (`docs/reports/2026-11-23-week-without-hands.md`, stop 2): 28 lessons, their idea chains and both children's cards.
  It is the comparison.
- The judge's model and effort were chosen from a table over 365 answers (`scripts/judge-table.mts`, 28 Oct). That
  is the pattern for this job's measures.
- The method's plugin has an agent that reads with fresh eyes (`agents/readback.md` in
  `BrandonReisen/working-with-claude`): one way a fresh session is had.

## The measures

Code builds each of these and fills the table in the report. None is "read the week and say whether it is good".

- **Blind pairs (steps 5 and 6).** The author session writes idea chains and cards for one day of test's week 6
  from that day's four existing lessons, so the lesson is the same and only the writer differs. Code makes ten
  pairs: the API's card and the session's card for the same lesson, child and layer, side by side, in a random
  order, unlabelled, in a file on Brandon's PC that is not committed. Brandon picks the better of each, or "no
  difference". Code keeps the key and scores it.
- **New lessons (steps 1 to 3).** The session writes four new lessons for a day test has not built. Counted: tries
  for each lesson kept, the reasons for each try refused, and whether each kept lesson passes every code check.
- **The fact-check, with planted errors.** Code plants eight false claims in copies of real lessons and idea chains
  (a wrong date, a wrong number, a cause reversed, a "never" or "always" the source does not say), beside the
  snowflake lesson's "all of them have six" that docs/08 already names. Counted: planted claims caught, and true
  claims wrongly named.
- **The code checks and the gate.** For the session's cards and for the API's on the same day: cards passed, held
  back by the card checks, held back by the gate.
- **Nobody's hands.** The run starts from one command and ends with no question asked and nothing waiting on a
  prompt. Counted: questions asked (expected: none), minutes, and where it stopped if it did.
- **The load.** For each session: its model, its tokens, and what those tokens would have cost on the API. Beside
  them, Brandon's own reading of his weekly usage before and after (*Before the job*).
- **The API money.** What this job spent on the API: the gate on the day's cards, and any item flags.

## Before the job (Brandon's hands)

- Read your weekly usage in Claude Code (`/usage`) and note the figure. Do no other heavy Claude work while the job
  runs, so the second reading means something. After the look, read it again and give Code both.

## Stops

1. **After reading: the design, on one page.** Code says, with its recommended answer for each:
   - how the session is started with no person in it, on Brandon's PC, and what stops it asking for a permission;
   - whether the author is one session or several (a lesson writer, a card writer), and which model and effort each
     runs on, with the reason. Brandon, 1 Dec 2026: "claude will default to the highest models … often they're not
     appropriate and even more often effort level isn't considered". The fact-checker is always a separate session;
   - how the sessions read the prompt files so there is one copy of every rule;
   - what the session hands the import (its file format), and what the import refuses;
   - whether an item's flag stays an API call in this job, or the session looks at the picture itself;
   - how a candidate picture or recording is found: the app's own search (`core/content/search.ts`), run for the
     session, or the session's own;
   - where a session-written lesson is kept, so that it is told apart from the app's and survives `plan:import`;
   - the table's columns, and what result would mean "do not build on this";
   - what the job will spend on the API, against the $25 line.
   Anything the records and this brief cannot settle comes with its recommended answer; "go" takes them all.
2. **Your look, on test.** Checks direction: that a day written by a session is one Brandon would tap, before the
   schedule and the connector are built on it. Code takes every measure above with a known answer itself and fills
   the table. Brandon's look is judgment only:
   - the ten blind pairs: for each, which card is better, or no difference;
   - the four new lessons: are these lessons ones you would have picked?
   - does any card or lesson state something you know to be wrong?
   Each ends Pass □ Fail □ — if fail, what you saw. Then `/wwc:close`. There is no release: nothing in this job is
   wanted on live.

## Decided already (do not reopen)

- **The writing shifts off the API first; what cannot shift is tuned after** (Brandon, 1 Dec 2026, quoted above).
- **It runs on Brandon's PC overnight for now** (Brandon, 1 Dec 2026: "on my PC overnight is fine for now"). The
  cloud, and a connector, come after the proof.
- **The approval stays once a week, for the whole week** (Brandon, 1 Dec 2026: "we're not going to go day by day. if
  parents struggle to remember a weekly task a daily task will never get done").
- **The API's writer and the hourly Sunday build stay as released** (Brandon, 1 Dec 2026: "he can stay put for
  now"). This job changes neither.
- **The author never checks itself.** The fact-check is a separate session, and the gate stays a separate check.
- **Rule 5 and rule 7 stand.** Every card passes the gate and waits for a guardian's tap; a session is told about a
  child only what the card prompt carries today.
- **Open sources only,** the idea named in every title, no idea repeated, what the lessons lean on, no whole
  Hawaiʻi lesson, never text only: the session is held to them as the app's writer is.

## Not in this job

- **The schedule** (the session started by Windows each night) and **the API writer moved to a late fallback**.
  Next slice, about a job, once the proof says yes. Later costs about $12 a week until then.
- **The connector** (Quark's operations offered to a Claude session in the cloud, as BUTLR's are). After the
  schedule; it is what lets another family's own Claude write their week.
- **The gate, the item flag and the judge on a cheaper model or effort**, from tables. After the shift.
- **Spend recorded by step**, and a page that says what each step does and costs. With the parents' side.
- **The parents' side redesigned**, a shorter weekly read, and **the math games rotation**. Their own rows.
- Anything on live.

## Read first

1. `docs/reports/2026-11-30-release.md` and `docs/reports/2026-11-23-week-without-hands.md`: what the API's writer
   and build do, what they cost, and test's week 6.
2. `docs/04-curation-engine.md`: "How a week is mixed", "How a week is built", "How the Sunday build is built".
3. `core/prompts/` whole; `core/curation/lessons.ts`, `lessons-job.ts`, `ideas.ts`, `cards.ts`, `week-job.ts`,
   `gate-run.ts`; `core/content/search.ts`, `sync.ts`, `credit.ts`, `flag.ts`.
4. `scripts/judge-table.mts` and `core/wall/judge.ts`'s opening comment: a table that chose a model and an effort.
5. `docs/08-open-questions.md`, *Bugs* (the loose-fact lines) and *How Quark is built with Claude*.

## Records to update at the end

`docs/04-curation-engine.md` (a *How it is built* section for the session's day and its import, and *Decided:* for
each line above), `docs/08-open-questions.md`, `CLAUDE.md` *Where we are*, `docs/board.md` (the project row and this
slice), the report (`docs/reports/<date>-author-proof.md`) with the table. `/wwc:close`.
