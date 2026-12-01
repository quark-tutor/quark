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

## Stop 2: Your look, on test (07:20 to 08:06)

### Couldn't check

- **The blind pairs page in Chrome.** The extension refused the file: "Can't interact with browser-internal or
  unparseable URLs. Navigate to a web page first." I checked it by reading the file with node instead (my check 4).
- **My first picture of the week page.** "Error capturing screenshot: CDP sendCommand "Page.captureScreenshot" timed
  out after 30000ms on tab 1775816236. The renderer may be frozen or unresponsive." The second try, in a new tab, worked.
- **Closing my second tab.** "Tab 1775816239 is not in Claude's tab group for this session." It may still be open in
  your Chrome, on test's week 7 page.
- **Your two `/usage` readings** are yours (*Before the job*, and after the look). They cover the whole job, my
  building included; the run's own load is in table 1.
- **No picture is committed**, as this project's reports keep none (the repository is public). The one picture is at
  `C:\Users\BrandonReisen\quark-author\pictures\week7-day1-week-page.jpg`.

### What was done

- **The one command:** `npm run author:day -- --week 7 --day 1 --start 2026-12-14`, test only (no `:live` twin; it
  refuses a live env file). It prints `Target: test`, then the Claude account and plan (`claude auth status`), and
  refuses unless the sign-in is `claude.ai`. Then:
  1. the lesson writer session (Opus 5.5, medium) proposes ideas, runs its one command (`scripts/author-find.mts`, the
     app's own search, moved into `core/content/find.ts` unchanged), looks at the pictures and writes four lessons;
  2. a fresh fact-check session reads each lesson against its article, records and pictures; a named claim goes back
     once (by `--resume`), then the lesson is dropped and another idea tried, up to three lessons a tile;
  3. the import's code checks, the item store and flag (on the API, as now), and the lessons saved as `session/…`;
  4. the day writer session (Sonnet 5.5, medium) writes the four chains and both children's cards;
  5. a fresh fact-check session reads each chain against its lesson's summaries and article; the build's own checks
     (`parseIdeas`, `firstLayerProblem`, `checkCards`) run on every file; one rewrite each;
  6. the import goes through `buildWeek()`'s own two writers (`week-job.ts`, `writers`), then the gate on the API.
- **How a session starts** (`scripts/author-session.ts`): `claude -p`, `--restricted`, `--strict-mcp-config` (no
  connector), `--permission-mode acceptEdits` with `--permission-prompts none`, its own folder outside the repository,
  no key or secret in its environment, `--max-budget-usd 15`. `dontAsk` refused even a write in the session's own
  folder on this machine (smoke test, 07:23), so `acceptEdits` is the flag to the same effect: writes inside the folder
  go through, writes outside it are refused by `--restricted`, and any other command is refused with "this session has
  no approver".
- **One copy of every rule:** a session's system prompt is a new frame (`core/prompts/session-lessons.md`,
  `session-day.md`, `session-check.md`) followed by the app's own prompt files, word for word
  (`core/curation/author-system.ts`). Its data comes from the API's own functions (`lessonTileData()`, `usedData()`,
  `lessonCheckData()`, `ideasPrompt()`, `cardHead()`, `childPlan()`), which the API's calls now use too, with the same
  words (a test holds one call's words).
- **The measures' tools:** `npm run author -- compare` (a built day rewritten by a session, checked and gated in
  memory), `check-api` (the same chain fact-check on the API's own chains), `pairs` and `planted`.
- **Tests:** 582 (18 new), typecheck clean, `npm run build` clean. The push changed no migration, so no migrations run
  started (the last is 24 Nov's).
- **Commits:** `d95d4bc`, `41a9af6`, `f32143f`, pushed.

### The table

**1. The run: week 7, day 1 (Monday 14 December) on test, one command, 07:36 to 07:54**

| Stage | Model, effort | Sessions | Minutes | Tokens in (cached) | Out | At API prices |
|---|---|---|---|---|---|---|
| Lesson writer | Opus 5.5, medium | 5 (1 + 4 resumes) | 7.2 | 3,379,537 (3,258,421) | 40,938 | $8.92 |
| Lesson fact-check | Opus 5.5, high | 5 | 2.9 | 379,700 (267,199) | 19,560 | $1.34 |
| Day writer | Sonnet 5.5, medium | 3 (1 + 2 resumes) | 5.1 | 411,258 (353,179) | 47,268 | $1.87 |
| Chain fact-check | Opus 5.5, high | 2 | 1.7 | 173,054 (101,808) | 11,526 | $0.82 |
| **In all** | | **15** | **17.9 wall** | **4,343,549 (92% cached)** | **119,292** | **$12.96** |

- **Billed:** every session reported `apiKeySource: none`, the subscription. **Questions asked: 0.** It ended by
  itself; nothing waited on a prompt. **Refused:** 2 commands (a `cat` heredoc and a `sed -i`); the writer carried on
  with its Write tool.
- **API money for the day:** $0.78 (item flags $0.05, the gate $0.73), against the API's own day on test's week 6 of
  **$3.66** (four lessons $2.04, the build $1.62). A day's API money falls by about four fifths.
- **The load at API prices: $12.96**, about 3.5 times the API's own day. $8.92 of it is the lesson writer: each resume
  re-reads its whole conversation, articles and pictures included, up to a million cached tokens a resume ($1.43 to
  $2.44 each). For you to judge (go's change two).

**2. The four new lessons**

| Tile | Kept | Ideas searched | Lessons written | Refused, and why |
|---|---|---|---|---|
| Look | Cloisonné, and a case of vases showing how it is made, step by step | 1 | 1 | none |
| Wonder | Dew, and why drops of water form on cool grass | 5 | 3 | nacre and the magnifying lens: each sent back, then dropped, for wording stronger than its article ("a lens is a piece of transparent material that focuses light", where the article says "focuses or disperses" and a compound lens is several pieces) |
| Listen | A chaconne, one melody sixteen times, in Holst's First Suite in E-flat | 4 | 1 | xylophone, saxophone, pizzicato: no recording that is public domain in the US; the chaconne sent back once ("a tune that comes back", where the article says a repeated harmonic pattern) |
| Then | Flattery, in Aesop's The Fox and the Crow | 2 | 1 | sent back once: a definition of flattery the article does not give |

Every kept lesson passed every code check; its 6 items were stored and approved, none flagged. Wonder took the third
and last lesson a tile may submit.

**3. The fact-check, with planted errors** (8 planted in copies of today's final lessons and chains, two of each kind,
and the library's snowflake lesson; scored by hand)

| Setting | Caught | True claims wrongly named | At API prices |
|---|---|---|---|
| Opus 5.5, high | 9 of 9 | 0 | $0.89 |
| Opus 5.5, medium | 9 of 9 | 0 | $0.85 |
| **Sonnet 5.5, medium** | **9 of 9** | **0** | **$0.44** |
| Haiku 5.5, its default | 7 of 9 (missed "twelve times" and the windy night) | 2 (it called the fable picture's fox a hare) | $0.03 |

- **Chosen: Sonnet 5.5 at medium**, the cheapest that catches 8 or more and names 2 or fewer; it is now the default.
  Re-checking the real run's final 4 lessons and 4 chains, it found all 8 clean, as Opus at high had.
- Every other claim named was in the snowflake lesson, and each is stronger than its articles ("No two snowflakes are
  quite alike", where the article says "unlikely"; "All six arms grow at the same moment… so they match", where the
  arms "grow independently"). All four settings named its "every snowflake has six arms".

**4. The code checks and the gate**

| Day | Writer | Cards | Passed | Held by the card checks | Held by the gate | Not imported (fact-check) |
|---|---|---|---|---|---|---|
| Week 7, day 1 (new) | session | 32 | 32 | 0 | 0 | 0 |
| Week 6, day 7 (13 Dec) | session | 32 written | 16 | 0 | 0 | 16: the Wonder and Then tiles |
| Week 6, day 7 (13 Dec) | API | 32 | 27 | 5 | 0 | (no fact-check) |

- **The same chain fact-check on the API's own chains for 13 Dec** (`check-api`, Opus at high, nothing sent back)
  named **6 to 8 claims in every chain, 30 in all**; the session's first drafts had 1 or 2 a chain. Under the import's
  rule all four of the API's chains would have gone back.
- Of the session's two tiles not imported: Wonder's chain kept a claim from the API's own lesson, whose two summaries
  contradict each other (cats "born with" the righting reflex; it "begins to appear at 3–4 weeks"). Then's re-check
  named a new nitpick ("only by comparing nights").
- The comparison day was picked at random (07:36, `Math.random`), before either day was read.

**5. The do-not-build lines** (stop 1, as changed at go)

- The API's card picked in 6 or more of the 10 pairs: **yours, check 1.**
- The chosen fact-checker catches fewer than 8 of the 9: **no** (9 of 9).
- Fewer than 3 of the 4 tiles kept, or a kept lesson fails a code check: **no** (4 of 4, every check passed).
- More than 4 more of the session's 32 cards held back than the API's day: **no on the new day** (0); **crossed on the
  comparison day**, if a tile the fact-check would not import counts as held back (16 against the API's 5). The API's
  chains, held to the same check, fare worse (30 claims named against the session's first drafts' 6).
- A question asked, or a wait: **no.**
- The load is a measure, not a line (go): $12.96 at API prices for the day.

**6. API money this job:** $1.15 (the new day $0.78, the comparison's gate $0.37; the planted set, the re-check and
`check-api` spent none). Under the $25 line.

### My checks

1. **The day is on test's week page.** Where: `/parent/week/bb757967-ef85-42a0-9bea-d8453ad48fa2` on the dev server,
   signed in as test's guardian. Do: open it; read it by script. See: "Being built: 1 of 7 days", "The week starting
   Monday, Dec 14", "Kiddo: 16 passed. Held back: 0 by the card checks, 0 by your rulebook, 0 by the checker" and the
   same for Bug, no Looks-good button. **Pass**: as written. Picture: `quark-author\pictures\week7-day1-week-page.jpg`.
2. **Four tiles, each first card with its item.** Same page. See: Look "1. Cloisonné", Wonder "1. Dew", Listen
   "1. Chaconne" (a player), Then "1. Flattery", for both children; 32 pictures and 8 players on the page, 22 pictures
   loaded and the rest waiting to be scrolled to. **Pass.**
3. **The first cards are the session's lessons.** `npm run fixture -- week-check 7`. See: each first card's topic is a
   `session/…` key, with its credit line. **Pass**, with one credit line that reads wrong (*Found, not built*).
4. **The blind pairs page.** Read with node (Chrome refused the file). See: 10 pairs, 20 cards, none empty, no writer
   named on the page; tiles 3, 3, 2, 2; each child 5; layers 3, 3, 1, 3; A is the session's 5 times. **Pass.**
5. **The day page for your look.** Read with node. See: 4 lessons, 5 pictures and 1 recording, all files present, 8
   first cards, none empty. **Pass.**

### Found, not built

- The Listen card's credit line reads wrong: "w: Gustav HolstThe President's Own Marine Band, Composed in 1909".
  `creditProblem()` passes it, and the API's writer uses the same check.
- A lesson writer's fix round resumes its whole conversation, $1.43 to $2.44 at API prices each; a fresh session given
  only that lesson's folder would read a small part of it.
- The chain fact-check holds a chain to its lesson's summaries and article, while `ideas.md` lets a chain use "what is
  well established": the two rules disagree, and the API's chains carry 6 to 8 such claims each.
- The library's snowflake lesson (`short/snowflake-six`, `plan/short-lessons.yaml`) still says "Every snowflake has six
  arms" and "all of them have six", against the Snowflake article.
- Test's week 6 Wonder lesson on Marey's falling cat has summaries that contradict each other (born with the righting
  reflex; it appears at 3–4 weeks). Live was not read.
- `npm run author -- planted` scores by matching words; I scored this job's sets by hand.

### Your look

**About 14 minutes**, over ten: the ten pairs are the brief's own measure and stay; checks 2 and 3 read one page of
four lessons and eight first cards, not every card. Nothing needs the dev server.

1. Open `C:\Users\BrandonReisen\quark-author\blind-pairs.html` (double-click it). For each of the ten pairs, which
   card would you rather the boys had? Reply with ten letters, A, B, or = for no difference, in order. Pass □ Fail □ —
   if fail, what you saw.
2. Open `C:\Users\BrandonReisen\quark-author\week7-day1.html` (double-click it): four lessons a Claude session chose
   for test's Monday 14 December. Are these lessons you would have picked for the boys? Pass □ Fail □ — if fail, what
   you saw.
3. Open `C:\Users\BrandonReisen\quark-author\week7-day1.html` (double-click it) and read the four lessons and each
   child's first card. Does any of them state something you know to be wrong? Pass □ Fail □ — if fail, what you saw.

Then your second `/usage` reading, with the first.

At the last stop, type `/wwc:close` to close and hold, or `/wwc:release` to close and release; either, typed clean, is
your go for the look; name a failure without it.

## Your look: Brandon's words (08:35)

Brandon: "The look. Check 1, the ten pairs in order: B, A, A, B, B, B, =, =, A, A. Check 2: pass, "those are fine
lessons". Check 3: pass, nothing wrong. The /usage readings: the first was not taken; the second, at 08:35, is 7% of the
week used (all models), 8% on the top model, and that covers everything since the week began on Sunday night, last
night's job and release included."

**Check 1, the blind pairs, scored against the key** (`quark-author\blind-pairs-key.json`, seed 1201):

| Pair | Tile, child, layer | Pick | Writer |
|---|---|---|---|
| 1 | Wonder, Kiddo, layer 4 (tile not imported) | B | API |
| 2 | Listen, Kiddo, layer 2 | A | session |
| 3 | Then, Bug, layer 1 (tile not imported) | A | API |
| 4 | Then, Kiddo, layer 2 (tile not imported) | B | session |
| 5 | Wonder, Kiddo, layer 1 (tile not imported) | B | API |
| 6 | Look, Kiddo, layer 1 | B | API |
| 7 | Wonder, Bug, layer 2 (tile not imported) | = | no difference |
| 8 | Look, Bug, layer 4 | = | no difference |
| 9 | Listen, Bug, layer 3 | A | API |
| 10 | Listen, Bug, layer 4 | A | API |

- **The API's card 6, the session's 2, no difference 2.** The same split holds on the imported tiles alone (API 3,
  session 1, none 1) and on the two tiles not imported (API 3, session 1, none 1).
- **Stop 1's line "the API's card is picked in 6 or more of the 10 pairs" is reached, exactly.** With the comparison
  day's fact-check line (table 5), two of the do-not-build lines are crossed; the other three hold.
- The day writer ran on Sonnet 5.5 at medium, where the API writes chains on Opus 5.5 and cards on Sonnet 5.5. Stop 1
  named the next try if the pairs went against it: Opus for the chains.

**Check 2:** pass ("those are fine lessons"). **Check 3:** pass, nothing wrong.

**The `/usage` readings:** the first was not taken. The second, 7% of the week on all models and 8% on the top model,
covers everything since Sunday night, last night's job and release included, so it does not separate this job or the
run. The run's own load stays table 1: $12.96 at API prices for the day.

## Fix round 1: back to Your look (09:22 to 09:36)

Brandon: "Not closed. Check 1 fails: the API's card was picked in 6 of 10. The session was not given what the API has. A
fix round, back to Your look. One: write the day's four layers on Opus 5.5 and the cards on Sonnet 5.5, each at the
effort the API's own calls run at; find each model's default and say it in the report. Two: the layers and the cards
are written by separate sessions, the layers one tile at a time, as the API's calls are. Three: a chain is held to
ideas.md's own rule, "what the topic summaries say or what is well established". Its fact-checker names an invented or
wrong fact, date, number, name or cause, and a claim that contradicts the texts, and nothing else; lesson-check.md stays
as it is for lessons. session-day.md says the same. Then rewrite the comparison day and draw ten new blind pairs. Four,
from Brandon, 1 Dec 2026: "the # of cards, and the agent model and effort level are controlled by me directly when I use
the session to create the cards. this includes all models used". The command takes how many days to write, and the
model and effort of every role, with defaults in one settings file; it prints every role's model and effort before any
session starts."

### Each model's default, at the effort the API's own calls run at

- The API's idea and card calls (`core/model.ts`) send no `thinking` and no `effort`, so each runs at its model's own
  default (the Messages API reference in Claude Code's `claude-api` skill, cached 3 Nov 2026, *Thinking & Effort*):
  - **Opus 5.5:** omitting `thinking` runs adaptive thinking, which cannot be turned off; the default effort is
    **medium**.
  - **Sonnet 5.5:** omitting `thinking` runs adaptive thinking; the default effort is **high**.
- On test, ideas run on Opus 5.5 and cards on Sonnet 5.5 (`week:build --plan`). So **the layers session runs on Opus 5.5
  at medium, and the cards sessions on Sonnet 5.5 at high**. The first day's cards were written on Sonnet at medium, one
  level below the API's own.

### What changed

1. **The layers and the cards are separate sessions**, as the API's calls are.
   - A layers session for each tile is given `ideasPrompt()`'s own words, and the four run side by side.
   - Then a cards session for each child and tile is given `cardPrompt()`'s own words, with that tile's finished chain,
     four at a time.
   - The frames are `session-day.md` v2 (one tile's layers) and `session-cards.md` v1, followed by `ideas.md`, and by
     `manner.md` and `card.md`, word for word.
2. **A chain is held to `ideas.md`'s own rule.** `session-check.md` v2 names, in a chain, only an invented or wrong fact,
   date, number, name or cause, or a claim that contradicts the texts. A true, well-established fact the summaries do
   not give is not named. Lessons stay held to `lesson-check.md` as it is. `session-day.md` says the same.
3. **Every model and effort, and the days, are Brandon's to set.**
   - `author-settings.json` at the root holds every role's default: lessons, lesson-check, layers, chain-check, cards,
     flag and gate.
   - A run takes `--days N` (crossing into the next week after day 7) and `--<role> model[:effort]`.
   - It prints the days, the lessons and cards it will write, and every role's model and effort before any session
     starts.
   - The flag and the gate run on their roles' model and effort through a new `effort` option in `core/model.ts`. No
     existing call changes.
   - The run as printed (`--plan`, 09:27): "This run writes 3 days: week 7 day 6 (2026-12-19), week 7 day 7 (2026-12-20),
     week 8 day 1 (2026-12-21). Each day: 4 tiles (look, wonder, listen, then), so 12 lessons and 96 cards for 2
     children", then the seven roles, `cards claude-sonnet-5-5, effort max (changed for this run)`.
4. **Tests:** 586, typecheck and build clean. Commit `c62def8`.

### The comparison day, rewritten (week 6, day 7, 09:28 to 09:31)

| Stage | Model, effort | Sessions | Out | At API prices |
|---|---|---|---|---|
| Layers, one a tile | Opus 5.5, medium | 4, side by side | 10,102 | $0.49 |
| Chain fact-check | Sonnet 5.5, medium | 1 | 2,044 | $0.07 |
| Cards, one a child and tile | Sonnet 5.5, high | 8, four at a time | 57,025 | $0.94 |
| **In all** | | **13, 3.4 minutes** | | **$1.49** |

- **Every layer was found clean on its first check, and no card file was sent back.**
- **Cards:** the session's 32 cards were all imported, and the gate (in memory, Opus 5.5 at medium, $0.77) passed all
  32; the API's own day had 27 pass and 5 held back by the card checks.
- The first comparison run took $2.10 at API prices (5 sessions); separate small sessions read far less than one long
  one.
- Every session reported the subscription; no question was asked.

### Under the new chain rule

- **The API's own layers for 13 December** (`check-api`, Sonnet 5.5 at medium): all four clean. Under the first rule
  they had 30 claims named.
- **The planted set again** (Sonnet 5.5 at medium): **9 of 9 caught**. Each chain was named for its planted claim alone,
  each lesson for its planted claim, and the snowflake lesson for "every snowflake has six arms" with two claims stronger
  than its articles. No true claim was named. $0.42.

### The do-not-build lines, now

- The API's card picked in 6 or more of 10 pairs: **yours, check 1, on the new pairs.**
- The chosen fact-checker catches fewer than 8 of 9: **no** (9 of 9, under both chain rules).
- Fewer than 3 of 4 tiles kept, or a kept lesson fails a code check: **no.**
- More than 4 more of the session's 32 cards held back than the API's day: **no** (0 against the API's 5).
- A question asked, or a wait: **no.**

### My checks (this round)

1. **Every role printed before any session starts.** `author:day -- --week 7 --day 6 --days 3 --cards sonnet:max
   --plan`. See: the three days, "12 lessons and 96 cards", the seven roles, the change marked, "no session started".
   **Pass.**
2. **The rewritten day runs as the API's calls do.** Read from the run's record. See: 4 layers sessions, Opus 5.5 at
   medium; 8 cards sessions, Sonnet 5.5 at high, one per child and tile; every `apiKeySource: none`; 0 questions.
   **Pass.**
3. **The new chain rule.** The planted set and `check-api`, read by hand. See: 9 of 9 caught, none true named; the
   API's four layers clean. **Pass.**
4. **The new pairs page.** Read with node (Chrome refuses a local file). See: 10 pairs, 20 cards, none empty, no writer
   named; tiles 3, 3, 2, 2; each child 5; layers 3, 3, 2, 2; A is the session's card 4 times; every pair from an
   imported tile. **Pass.**

### Your look (again)

**About 9 minutes.** Checks 2 and 3 of the first look stand: the lessons were not changed.

1. Open `C:\Users\BrandonReisen\quark-author\blind-pairs-2601.html` (double-click it): ten new pairs from the rewritten
   13 December. For each, which card would you rather the boys had? Reply with ten letters, A, B, or = for no
   difference, in order. Pass □ Fail □ — if fail, what you saw.
2. Open `C:\Users\BrandonReisen\quark-author\blind-pairs-2601.html` (double-click it) and read its twenty cards. Does any
   card state something you know to be wrong? Pass □ Fail □ — if fail, what you saw.

At the last stop, type `/wwc:close` to close and hold; typed clean, it is your go for the look; name a failure without
it.

## Your look again: Brandon's words (11:48)

Brandon: "The look again. Check 1: the first five pairs, in order: =, =, =, =, =. "there is no difference between them
now. i wouldn't pick one over the other on any of them". With five ties the API's card cannot reach six. Check 2: pass.
"i briefly read through all 10, nothing jumps out as wrong"."

**Check 1, the new blind pairs, scored against the key** (`quark-author\blind-pairs-2601-key.json`, seed 2601; every
pair is from an imported tile):

| Pair | Tile, child, layer | Pick | Writer |
|---|---|---|---|
| 1 | Then, Kiddo, layer 2 | = | no difference |
| 2 | Listen, Bug, layer 4 | = | no difference |
| 3 | Look, Kiddo, layer 1 | = | no difference |
| 4 | Wonder, Kiddo, layer 4 | = | no difference |
| 5 | Listen, Kiddo, layer 2 | = | no difference |
| 6 to 10 | | no letter given | |

- **No difference in all five scored: the API's card 0, the session's 0.** In his words, the same holds for every pair.
- **The do-not-build line "the API's card is picked in 6 or more of the 10 pairs" is not reached**: with five ties it
  cannot be. The first look's split was the API's card 6, the session's 2, no difference 2.
- **No do-not-build line is crossed now:** the five in *The do-not-build lines, now* all hold.

**Check 2:** pass ("i briefly read through all 10, nothing jumps out as wrong").
