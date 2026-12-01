# Report: a Claude session writes one day, as a proof (`docs/author-proof-slice.md`), 1 December 2026

## Stop 1: the design, on one page (06:26 to 06:33)

**Where it stands.** Nothing built, nothing run, nothing spent. Branch `phase-4-wonder-wall`, which the brief names. The
brief's row is the top (and only) row at *next*; no other row is in hand. On go: `git pull --rebase --autostash origin
phase-4-wonder-wall`, then the row moves to *building*, committed with this file, the brief, the board, the archive,
docs/08's emptied bug list and CLAUDE.md's one line (as the brief says). `docs/week-page-slice.md` stays untracked.
Size: a slice (8 hours), counted from 06:26.

**The plan in one line.** One command on Brandon's PC runs four `claude -p` sessions on the subscription (a lesson
writer, a fresh fact-checker, a day writer, a fresh fact-checker), and between them the import, the item store and the
gate, which are code; the sessions touch no database, no key and no live anything.

### The design, with my recommendation for each (go takes them all)

1. **Started with no person in it.** `npm run author:day -- --week 7 --day 1` (test only; no `:live` twin is made in
   this job). It is a node script on `.env.local`, which prints `Target: test`, and starts each session as
   `claude -p` with:
   - `--restricted`: Brandon's settings files are not read, only the tools named exist (Read, Write, Glob, Grep, and
     for the lesson writer Bash), and the file tools are held to the session's own folder and `core/prompts/`;
   - `--permission-mode dontAsk` and `--permission-prompts none`: anything not allowed is refused on the spot, never
     asked, so nothing can wait on a prompt. There is no question tool to ask with;
   - the one allowed command, the lesson writer's: `node <repo>/scripts/author-find.mts …` (below);
   - an environment with `ANTHROPIC_API_KEY`, the Supabase, Google and cron secrets and `CLAUDECODE` taken out, so a
     session cannot bill the API or reach a database. Each session's own first line says how it is signed in; any
     session that reports an API key stops the run (an emergency stop);
   - `--max-budget-usd 15` per session, a runaway guard on the subscription priced at API rates;
   - its working folder outside the repository, `C:\Users\BrandonReisen\quark-author\<run>\`, so Quark's CLAUDE.md is
     not loaded and no work file (nicknames, later real ones) reaches the public repository.
2. **How many sessions, which model, which effort.**
   - **Lesson writer:** one session for the day's four lessons, **Opus 5.5 at medium**. Choosing an idea, reading a
     picture and keeping to the source is the API's curate job, which runs on Opus; medium, not high, because it reads
     and writes rather than reasons long.
   - **Day writer:** one session for the day's four idea chains and both children's cards, **Sonnet 5.5 at medium**.
     Cards are Sonnet's job on the API already; the chains are reshaped from lessons that were just fact-checked, and
     the chain fact-check catches what slips. One session for both, so the cards are written by the one that knows why
     each layer is there. If the blind pairs go against it, the next try is Opus for the chains, named in the report.
   - **Fact-checker:** always a fresh session, never resumed from the writer. Its model and effort are chosen by a
     small table, as the judge's were: the planted set (below) run three ways, Opus 5.5 high, Opus 5.5 medium and
     Sonnet 5.5 medium; the cheapest that catches at least 8 of the 9 errors and wrongly names no more than 2 true
     claims checks the real run. Until then, Opus 5.5 at high.
   - A fix round **resumes** the writer's own session (`--resume`), so it rewrites with what it already read.
3. **One copy of every rule.** Each session's system prompt is put together at run time from `core/prompts/`, as the
   API's calls are: a short new frame file for each kind of session (`session-lessons.md`, `session-day.md`,
   `session-check.md`: how the session works, files in and out) followed by the API's own files, word for word:
   `lesson-ideas.md` and `lesson.md` for the lesson writer; `ideas.md`, `manner.md` and `card.md` for the day writer;
   `lesson-check.md` for the fact-checker, with the frame adding the same test for an idea chain. The data each session
   is given comes from the same functions the API's calls use (`ideasPrompt()`, `cardPrompt()`, and the lesson
   writer's data lines, moved out of `lessons-job.ts` into one function both use). A test holds that the API's own
   prompts come out byte for byte as before.
4. **What the session hands the import, and what is refused.** JSON files in its folder, in the API's own schemas,
   which the import reads from the code (one copy): a lesson is `lesson.md`'s draft plus its idea and which search it
   chose from; a day is `IDEA_SCHEMA` for each tile and `CARD_SCHEMA` for each child and tile. The import refuses,
   with the reason, and the session is told once (by resume):
   - a lesson: a file that does not parse; an empty field; a candidate that was not found, is not open, is not public
     domain in the US (a recording), has a credit line that reads wrong, or will not fetch; a first item the flag holds
     for a parent; a title the family has had; a values point, or a whole Hawaiʻi lesson (from the checker's answer,
     as the API's writer does); a claim the checker still names after the one rewrite (that lesson is dropped, and the
     writer tries another idea, up to the API writer's six ideas a tile);
   - a chain: not four layers; a layer with an empty field; layers 1 to 3 with no accepted answer; layer 1 without an
     item when the lesson has one; an item id it was not offered (dropped, as `parseIdeas()` does); a claim the checker
     still names after one rewrite (that chain is not imported, and that tile has no cards that day, counted);
   - a card: everything `checkCards()` checks (a hint that gives the answer away, two or three hints, the picture's
     words, a brace, a brilliance word, a link). After one rewrite, a card still failing is saved held back, exactly as
     the API's build saves it, so the two are counted alike.
   - **How it gets in:** `buildWeek()` already takes the idea and card writers as two of its deps. The import plugs the
     session's checked files in at exactly those two, so the save path, the lenses and doors, the card rows, the
     questions and the database's own refusals are the build's, unchanged. Then `gateTheme()`, on the API, as now.
5. **The item flag stays an API call** (the gate's model, about a cent an item, through `syncItem()` as now). It is a
   check, the author never checks itself, and moving it is the later *tuned from tables* project.
6. **Candidates are found by the app's own search.** The lesson writer's one allowed command runs `search.ts` and the
   adapters: it writes the Wikipedia article's text and up to four open candidates (each record, credit line and a
   thumbnail the session opens and looks at) into the session's folder. The licence rule, the US public-domain rule
   for recordings and the credit-line check are the app's, one copy; nothing the app would not offer can be chosen.
   The command needs no key and no database.
7. **Where a session's lesson is kept.** `plan_topics`, key `session/<key>/<band>`, kind `short`, placed after every
   lesson there is (as the app's `app/…` rows are), so it lands on the day it was written for and is told apart from
   the library's and the app's. `plan:import` deletes only its own files' rows (`short/…` and each stretch's), so
   `session/…` survives it; checked in `scripts/import-plan.mts`.
8. **The day.** New lessons: test's **week 7, day 1, Monday 14 December**, four tiles (the boat takes Puzzle's
   place), built alone, so the theme stays *generating* until its other days are built. Blind pairs: one day of
   test's week 6, picked at random before either is read; the session's chains and cards for it are checked and gated
   **in memory** and kept in its folder, never written over the API's day.
9. **The measures and their table** (*The measures* in the brief, each filled by me):
   - **The run:** session · model · effort · minutes · turns · tokens in, cached, out · what those tokens cost at API
     prices · questions asked · where it stopped.
   - **New lessons:** tile · lesson kept · tries · each refused try's reason · every code check passed · claims named
     (first check, after the rewrite).
   - **Blind pairs:** pair · tile · child · layer · Brandon's pick · which writer · score.
   - **Fact-check:** each planted claim, caught or not, at each of the three settings · true claims wrongly named.
   - **Checks and the gate:** day · writer · cards · passed · held back by the card checks · held back by the gate.
   - **Money:** the API's own day on test's week 6 (four lessons at $0.51, $2.04, and a build day at $1.62: **$3.66**)
     beside the session's day (the API's gate and flags only) and the sessions' tokens at API prices.
   - **"Do not build on this"** if any one holds: the API's card is picked in 6 or more of the 10 pairs; the chosen
     fact-checker catches fewer than 8 of the 9 errors; fewer than 3 of the 4 tiles get a lesson kept, or a kept lesson
     fails a code check; the session's day has more than 4 more of its 32 cards held back than the API's day; any
     question is asked or the run waits on anything; or the day's sessions cost more than $10 at API prices (about three
     times the API's own day).
10. **API spend:** the gate on the new day's 32 cards and on the comparison day's 32 (about $0.83 each), the item
    flags (about $0.10), and a second run of each while building: **about $2 to $5**, under the $25 line, so no stop.

### Read against the records

- *What Code will meet*: each line holds, but one. The card prompt carries the nickname, age and reading level **and**
  the one interest used as a way in, the things to avoid as a way in, the family's statement and how it wants its
  children to learn to act (`cardPrompt()`). The day writer is given exactly `cardPrompt()`'s lines, from that
  function, and nothing more.
- The planted set's snowflake is the library's Bentley lesson (`plan/short-lessons.yaml`); docs/08's loose-fact line
  is now in `docs/board-archive.md` (live week 1's "every snowflake with six matching arms"). I plant beside whichever
  words the library's lesson and its chain actually use.
- **Risky steps.** No live database, no real person, nothing a child sees: test only, invented children. Money: the
  API's gate and flags, under $25. The subscription is the new one, guarded by the stripped key, the sign-in check and
  the per-session cap, not a stop. No migration is needed. No planned command meets the deny list, and no step needs
  Brandon's hands.
- **Stops:** the brief's two stand. Stop 2 checks direction (*Your look*). There is no new screen in a child's or a
  parent's hand, so no first-touch stop.

### One thing the brief cannot settle: Brandon's two `/usage` readings

This session is Claude Code on the same subscription, so a reading before go and after the look covers my building as
well as the run. **Recommended:** keep both readings as the brief says, reported as the whole job's, and take the run's
own load from each session's token counts, which are exact. On yes: as written.

### Stop 2, *Your look*, in the method's shape

About **14 minutes**: over ten. I cut check 3 from every card to the four lessons and the day's eight first cards
(the fact-checker reads every chain in full), and keep the ten pairs, the brief's own measure. The dev server runs on
test for it; you sign in at `/parent` as test's guardian.

1. Open `C:\Users\BrandonReisen\quark-author\blind-pairs.html`. For each of the ten pairs, which card would you rather
   the boys had: A, B, or no difference? Pass □ Fail □ — if fail, what you saw.
2. Open test's week 7 at `/parent/week/<theme>` (the link in stop 2), Monday 14 December. Are these four lessons ones
   you would have picked? Pass □ Fail □ — if fail, what you saw.
3. Open test's week 7 at `/parent/week/<theme>` (the link in stop 2), Monday 14 December, and read the four lessons
   and each boy's four first cards. Does any of them state something you know to be wrong? Pass □ Fail □ — if fail,
   what you saw.

Then `/wwc:close`. There is no release.

**Reply go to take all of these.**

### Go, with three changes (07:20)

Brandon: "go, with three changes. One: add Haiku 5.5 at its default effort to the fact-checker's table, a fourth
setting. Two: the day's sessions costing more than $10 at API prices is a measure in the table, not a "do not build on
this" line; Brandon judges the load himself. Three: before building on them, confirm --restricted and
--permission-prompts against `claude --help` on this machine, and use the flags that exist to the same effect. The
/usage readings: as you recommend. Also: the command prints which Claude account it is signed in as before any session
starts. And two decisions for the log, changing nothing else in this job. Brandon, 1 Dec 2026: the author runs when
Brandon runs the command, never on a schedule or a hook ("can we have this be a command I run when I choose to do
it?"), which replaces "on my PC overnight"; and it may write more than one week ahead when he has allowance left ("i
might want to do more than 7 days of lessons to bank a few extra cards")."

- **Pulled:** `git pull --rebase --autostash origin phase-4-wonder-wall`: already up to date.
- **Change three, checked** on this machine's Claude Code 2.1.333 (`claude --help`): `--restricted`,
  `--permission-prompts <host|none>`, `--permission-mode` (with `dontAsk`), `--tools`, `--allowedTools`, `--effort`
  (low to max), `--model`, `--max-budget-usd`, `--output-format stream-json` and `--resume` all exist as the design
  uses them. The design stands unchanged.
- **The account line:** `claude auth status --json` reports the sign-in method, the plan and the account. The command
  prints the account and the plan before any session starts, and refuses unless the method is `claude.ai` (the
  subscription). This report never records the account's address.
- **Changes one and two** are in the plan: four fact-checker settings (Opus 5.5 high, Opus 5.5 medium, Sonnet 5.5
  medium, Haiku 5.5 at its default effort); the load is a column, and the $10 line is gone from *do not build*.
- **The two decisions** go to the log at the close.
