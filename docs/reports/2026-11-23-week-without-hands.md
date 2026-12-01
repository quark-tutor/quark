# Report: the week builds with nobody's hands (`docs/week-without-hands-slice.md`), 23 and 30 November 2026

Brief: `docs/week-without-hands-slice.md` (phase 3 work, project *Week 2 builds itself*), on `phase-4-wonder-wall`.
Started Monday 23 November 2026, 20:46 HST. Stopped 21:53 by the workspace's API limit, resumed Monday 30 November at
20:19, and closed at 22:16 by Brandon's `/wwc:release` at *Your look*. The release follows in
`docs/reports/2026-11-30-release.md`. Size: about 2 hours, on a job sized as a slice (8 hours).

## Couldn't check

- **The writer and the Sunday route on Vercel.** Both are proven through the dev server only. Their first firings on
  Vercel come after the release: the first lesson firing at 1 am Tuesday 1 December, and the first Sunday with
  nobody's hands on 6 December (*What happens on Sunday 6 December*, below).
- **Brandon's check 1 was a five-minute read, not a full one.** A real read of a week is about two hours (his words,
  below). The estimate of "about 10 minutes" was wrong: I fitted it to the method's ten-minute cap, not to the read. It
  is a bug line in docs/08.
- **Week 6 on live** is the release's stop. M1 to M3 are Code's on Brandon's go there, and M4, the read and the tap, is
  his. Their results are in the release report.

## Not done

Nothing of the brief's: every check in it was taken, by me before stop 2 or by Brandon at it. The brief's stop 3
asked what happens on the first Sunday with nobody's hands; that is answered below.

## Your look: Brandon's words

Stop 2, at 22:13 on 30 November:

> The look: 1 pass, on a five-minute read, not a full one; a real read of a week is about two hours, so "about ten
> minutes" was wrong and the report should say so. 2 pass, nothing seen that is wrong. 3 pass.

Then `/wwc:release` at *Your look*, 22:16: checks 1 to 3 passed.

1. **Are these lessons ones you would have picked?** Passed, on a five-minute read.
2. **Does any card state something you know to be wrong?** Passed: nothing seen that is wrong.
3. **Does `/parent` tell you plainly what the app did this week?** Passed.

## What was done

### Stop 1: the design (23 Nov, 20:46 to 20:54)

The brief and the records were read, and five read-only searches were made of the open sources' public APIs. Stop 1
proposed, each with its recommended answer:
- where the writing runs, and how a missed or doubled firing is survived;
- how an item is found with no person searching;
- how a lesson's facts are checked with no Code session;
- values points;
- where an app-written lesson is kept, with the one migration's SQL;
- a week with no theme;
- no Puzzle while the boat is here;
- where nothing can be found;
- what it holds to with no pick;
- the cost;
- what `/parent` says;
- whether it fit by Saturday 28 November.

It also asked for Brandon's word to take this job ahead of the Saturday 28 November row.

### Go, with four changes (23 Nov, 21:10)

Brandon: "go, with four changes."
1. "Holidays are placed on their days, as decided 28 Oct; the writer is given next week's dates and holidays."
2. "Never text only. A first card always has a picture or recording; try another idea until one is found."
3. "Themes keep working: a theme file names its week, so one written later lands on the week it names, and a week with
   none is short lessons alone. If this puts Saturday at risk, say so and leave it for the theme job."
4. "No whole Hawaiʻi lesson, but a Hawaiʻi tie-in line inside another lesson is allowed when the reference supports
   it."

And: "Also confirm Vercel's limit on the number of cron entries before building on 23 of them." Its usage page (last
updated 15 Jul 2026) reads "Hobby | 100 cron jobs | Once per day | Per-hour (±59 min)", so 23 entries fit. Change 3 was
about an hour with its tests and did not put Saturday at risk, so it was built. The row went to *building*.

### The build, then the emergency stop (23 Nov, 21:10 to 21:53)

- **The schedule** leaves gaps rather than refusing. A week no theme holds is "Week N: short lessons", a theme names
  its week in its chapter's `week:` line, and a week has four tiles while the boat is here.
- **The lesson writer:**
  - the code: `core/curation/lessons.ts` (pure, tested) and `lessons-job.ts`;
  - three prompts: `lesson-ideas.md` v3, `lesson.md` v2 and `lesson-check.md` v2;
  - the search (`core/content/search.ts`) and the holidays (`holidays.ts`);
  - the route `/api/cron/lessons`, with six entries.
- **The Sunday build** writes what its day lacks first, under the writer's lock, then builds, every hour from 6 am to
  9 pm. `vercel.json` has 23 entries.
- **`/parent`** has a line on the lessons the app wrote, with each lesson and each try folded under it, and the Sunday
  line says when a firing wrote first. The week page counts the tiles and says there is no Puzzle.
- **For testing:** `fixture -- lessons | no-pick <week> | drop-lesson <key>`, and `npm run cron:lessons`.
- **The migration** `20261123000000_lessons_runs` was applied on test by the workflow (run 45348069150, green; live
  skipped, as set).
- **On test,** set as live is: its one week renumbered week 5, every file lesson counted as used, and the boat on.
  - The first firing wrote 1 lesson in 218 seconds for $2.36, and its rows showed four causes, all fixed (`1e96548`).
  - Five more firings wrote 17 lessons for $6.76, about $0.40 a lesson, each in 78 to 167 seconds.
  - One lesson repeated live's week 5 (a compass) and was dropped, and test now holds every title, as live does.
  - The week clustered (three lessons on light, two on how a map shows hills), so the ideas call now also sees what
    is already written for the same week.
- **At 21:51 the Anthropic API refused every call:** "You have reached your specified workspace API usage limits." That
  was the emergency stop (21:53). 21 lessons were written for test's week 6, with 7 day-slots open.

### Go, and the rest (30 Nov, 20:19 to 21:00)

Brandon: "go. Today is Monday 30 November 2026, about 8:20 pm. The workspace limit is now $150 a month and December has
rolled, $0 spent. Live's key is in the same workspace, as far as Brandon knows. Since the stop: the Saturday 28 Nov pick
was missed, Sunday 29 Nov made no week 6, and the boys have only the boat this week. One addition for stop 2's report:
the week already begun (week 6, 30 Nov to 6 Dec) is not the one the writer aims at now. Say how week 6 is written and
built on live by hand after the release, from which day, with which commands at which stop, and what it costs, so the
boys have cards by Tuesday 1 Dec evening."

- **A week already begun is written by hand** (`1c3b95e`). The firings write for the week the next Sunday build makes,
  which on live from today is "week 6 from Monday 7 December", so the week begun gets nothing from them.
  - `npm run lessons:write`, with its twin `lessons:write:live`, runs the firings' own rounds from the laptop, with no
    300-second limit, under the firings' lock, and records each round as "by hand".
  - `--plan` spends nothing.
  - It stops when nothing is open, after four rounds in a row that write nothing, or past $25.
- **A recording search reads 8 hits, not 4.** On test, two rounds missed day 7's listen: 8 of their 12 ideas found "no
  recording that is public domain in the US". All the while, the US Fish and Wildlife Service's `Wolf_howls.ogg` sat on
  Commons below CC BY-SA files. With 8 hits the next round wrote it.
- **A credit line that would read wrong is refused** (`6a353cd`), from my check 5. The check sits beside `credit()` in
  `core/content/credit.ts` and is tested on test's own 28 lines.
- **`/parent`** dates a week by its latest round and names a run by hand. The models page names a writing run "Short
  lessons written for week 6" (`9635305`).
- **The fixture:** `tries [n]` and `week-check <week>`.
- **On test:**
  - `lessons:write -- --week 6` wrote the 7 open day-slots ($2.80, then $0.39).
  - Day 7's Then lesson was taken out again, so that a Sunday firing had to write it.
  - The Sunday route built test's week 6 (from Monday 7 December) in seven firings, 20:34 to 20:51, for $11.34. The
    seventh wrote day 7's Then lesson (Galileo's moons, $0.36) and built the day in the same firing, 230 seconds in all.
- **Fixed on the way:** `next typegen` (inside `npm run typecheck`) run beside the dev server sent `/parent` into a
  reload loop. A restart cleared it. It is a bug line now.

### Stop 2, the look and the close (21:00 to 22:16)

- **Stop 2** was written at 21:00 (`9ab97f0`). The look passed at 22:13 (above).
- **A decision, standing from tonight** (docs/08, *Code runs a stop's live commands on Brandon's go*). Brandon: "my
  approval to proceed should be sufficient for code to go. if they hit a barrier they can't get through an e-stop is
  always around".
  - A planned stop still comes before any live command, with the report saying what will run, what it touches and
    what it must print.
  - On his go, Code runs the commands itself and checks each against the report, and stops as an emergency on
    anything different.
  - A refused command is not tried another way.
  - The tap on Looks good is never Code's.
- Stop 3 was written again so that Code runs M1 to M3 (`a6d1b6b`). Before that, a `week:build -- --week 6 --plan` on
  test (about 22:14) printed "Week 6: short lessons: starting 2026-12-07, 7 days." and "No Puzzle cards…".
- `/wwc:release` at 22:16: the close, then the release.
- **The plate:** 564 tests pass (45 files), the typecheck is clean, and `npm run build` is clean (the dev server
  stopped first).

## My checks

Each was read from test's database by `fixture -- week-check 6` and seen on the dev server in Chrome. No picture is
committed: the repository is public, and this project's reports keep none.

1. **No refusal.** Expected: seven days built, no refusal. Seen: "Sunday's build: week 6, 7 of 7 days, ready at 8:51
   pm, $11.34; it wrote 1 short lesson first." **Passed.**
2. **Seven days.** Expected: 7 days, 16 cards a child a day. Seen: 7 to 13 December, 112 cards a child, 16 each day.
   **Passed.**
3. **Four tiles a day and no Puzzle card.** Seen: look, wonder, listen and then, 0 Puzzle cards. The week page reads
   "Each day has 4 tiles. There are no Puzzle cards this week: the trading boat takes Puzzle's place on the wall."
   **Passed.**
4. **Every first card with its picture or recording.** Seen: all 56 first cards, 7 recordings on the 7 listen tiles
   and 21 pictures. **Passed.**
   - The gate held back 4 of the older test child's first cards, and the week page names them under *Before you tap*.
   - 16 cards were held back in all (9 and 7), none of them by the rulebook.
5. **Every credit line reading right.** **Failed on 4 of 28; fixed for every lesson written from now.**
   - The four that read wrong:
     - the meanders photo carries a Commons transfer ("Not given Transferred by Fæ on 2013-03-01");
     - the Dufour map's maker includes an upload ("reworked and uploaded by …");
     - the camera obscura's maker is a description;
     - the Erie Canal print of about 1855 is dated 2014.
   - The writer now refuses each. `week-check` flags exactly these 4, and none of the other 24.
   - Test's week keeps them. Live has none.
6. **The money.** Every run was under $25, and each is on the models page.
   - Writing runs cost $0.17 to $1.26 (about $0.44 a lesson on 30 Nov), and build days $1.55 to $1.71.
   - Test's week 6 in all: $25.60 (lessons $14.26, build $11.34).
   - The day that wrote first took 230 seconds, under Vercel's 300. The writing before a build is held to 100
     seconds. **Passed.**
7. **`/parent` says what the app did.** Seen: "Short lessons for week 6 (from Mon, Dec 7): all 30 written by the app,
   the last on Monday at 8:49 pm, $14.26. Nothing is needed from you.", with each lesson and each try folded under it.
   **Passed.** The 30 counts two lessons the fixture took out on purpose; on live it reads 28.

## Week 6 on live: the release's stop

- **Why the writer does not aim at it.** The firings aim at "week 6 from 7 December". Every one of live's 144 file
  lessons has been used, so week 6 is 28 lessons the app writes: four tiles a day and no Puzzle.
- **From which day.** The boys' first cards are on **Tuesday 1 December**, once tapped. Monday 30 November is built
  too, and never shown, because the tap takes only a week with all seven days (`core/curation/live.ts`). Monday costs
  about $3.20.
- **Each step,** from this checkout. Every command except the push touches **LIVE**.

| | Who | Command | Must print |
|---|---|---|---|
| M1 | Code | `npm run db:push:live -- --yes` | `Target: LIVE`; applies `20261123000000_lessons_runs` and nothing else; "Finished supabase db push." |
| Push | Code | `git push origin phase-4-wonder-wall:main` | a fast-forward from `eef7b90`; Vercel's deploy of that commit, success |
| M2a | Code | `npm run lessons:write:live -- --week 6 --plan` | `Target: LIVE`; "Week 6, starting 2026-11-30: 4 tiles a day (no Puzzle: the trading boat is here); no theme."; "Open: 28 day-slots" |
| M2 | Code | `npm run lessons:write:live -- --week 6` | "Done: every day of week 6 has its short lessons."; about $12, under $25 |
| M3a | Code | `npm run week:build:live -- --week 6 --plan` | `Target: LIVE`; "Week 6: short lessons: starting 2026-11-30, 7 days."; "No Puzzle cards"; seven days of four lessons |
| M3 | Code | `npm run week:build:live -- --week 6` | the gate's counts; about $11.50, under $25 |
| M4 | **Brandon** | live's `/parent`, the week page: read it, then tap Looks good | |

- **The plan's limits.** Code stops as an emergency on anything different. If M2 ends on "four rounds in a row wrote
  nothing", Code runs it again once.
- **The tap.** If you tap before 3 am, the 3 am firing makes Tuesday's lines, since it reads the family's live week.
  If you tap after, Tuesday's first "Read it to me" on each card waits 4 to 5 seconds.

## What happens on Sunday 6 December, with nobody touching anything

- **Through the week,** from the first lesson firing after M3, the firings write week 7's 28 short lessons (Monday 7
  to Sunday 13 December). Each firing writes a lesson a tile, 2 to 4 lessons on test, so the 28 should be written by
  about Thursday. Week 7 has no theme, so it is "Week 7: short lessons", four tiles a day while the boat is here.
  - During the week, `/parent` reads "Short lessons for week 7 (from Mon, Dec 7): 12 of 28 written; …".
  - When all 28 are written, it reads "…: all 28 written by the app, … Nothing is needed from you."
- **On Sunday,** firings run every hour from 6 am to 9 pm, each building one day into review. A day with a tile still
  short is written first. Seven days need seven firings, so the week should be ready by about 1 pm.
- **What to look for on `/parent` that afternoon:** "Sunday's build: week 7, 7 of 7 days, ready at …, $…", then the
  week page to read and tap. A failure is named on the same line, the next firing carries on, and nothing is spent on
  a refusal.

## December's money against the $150 limit

| | About |
|---|---|
| Live week 6, by hand (M2, M3) | $23.50 |
| Live weeks 7 to 10, built on Sundays 6, 13, 20 and 27 December | $94 |
| Week 11's lessons, written from Monday 28 December | $12 |
| Test, this job since go | $15 |
| **December** | **about $145** |

That leaves about $5 of room. When the limit is reached, the writing and the Sunday build fail, and `/parent` names
the failure; the judge falls back to the word rule. **Recommended: raise it to $200 a month,** by about 20 December.

## Decisions (docs/08, *The week builds with nobody's hands*, and *Code runs a stop's live commands on Brandon's go*)

- **In the brief (23 Nov):**
  - the parents do not pick short lessons;
  - the app stocks itself, with no big pantry;
  - a day is short only by a parent's block;
  - no Puzzle cards while the boat is here;
  - rule 5 stands.
- **At go (23 Nov, 21:10):** the design, with Brandon's four changes: holidays on their days, never text only, themes
  name their week, and a Hawaiʻi tie-in line only.
- **At go (30 Nov, 20:19):** week 6 written and built on live by hand after the release.
- **In the job (30 Nov):** a credit line that would read wrong is refused, and a recording search reads 8 hits.
- **At the look (30 Nov, 22:13):** Code runs a planned stop's live commands on Brandon's go, and the tap is never
  Code's. *Replaces* 18 Oct's "live-database commands and money are run by Brandon's hand".
- **`/wwc:release` at *Your look* (30 Nov, 22:16).**

## What you now do differently

- **No Saturday pick of short lessons.** The app writes them through the week. You read the week on its page and tap,
  as before. A theme is still a Code job when you want one, and its file names the week it is for.
- **`/parent` tells you where the week stands.** Under the Sunday line: "Short lessons for week N (from …): all 28
  written by the app … Nothing is needed from you." Folded under it, each lesson and each try.
- **At a stop before a live command, your go is enough.** You no longer type the `:live` commands: Code runs them,
  checks each against the report, and stops on anything different. The tap on Looks good stays yours.
- **A week already begun is written by hand** at a stop: `lessons:write:live -- --week N`, then
  `week:build:live -- --week N`, run by Code on your go.

## Found, not built (for Brandon to take or drop)

- **The listen tile meets most of the writer's misses.** Its ideas are proposed before anything is searched, so most
  misses are "no recording that is public domain in the US". Searching the US public-domain collections first (the
  National Park Service, NOAA, NASA, Fish and Wildlife and the service bands) and proposing from what is found would
  cut them. About an hour.
- **Variety.** Six of test's lessons are on light, all written before the variety fix. Of the 7 written on 30 Nov, two
  are brass-band pieces beside the week's piccolo: the ideas call reads subjects, not kinds of recording.
- **The models page's week estimate** ("about $11") leaves out the writing, about $12 a week now.
- **A week already begun is built with its past days,** because the tap takes only a whole week: about $3.20 for
  live's Monday 30 November.
- **The checker on idea chains,** for the 23 October loose-fact bug line (about $1.50 a week), from stop 1.
- **Saturday 28 Nov's row.** The pick was missed, and the app now writes the short lessons. Recommended: delete the
  row, and leave `docs/saturday-pick-slice.md` as history. **Reply yes to delete it.**

## Slices for Week 2 builds itself

The brief names the project's next slice. Brandon, 23 Nov 2026: "we should have all week to pick the next weeks
theme".
- **Themes on `/parent`:** offered all week, and written by the app when picked.

6 slices becomes 7 (6 again if the Saturday row is deleted). **Reply yes to add it** at `later`, under the project.

## On live

Nothing at the close. The release's stop carries M1, the push and M2a to M3, run by Code on Brandon's go; M4 is his.

## Money

| | Test | Live |
|---|---|---|
| 23 Nov (seven firings) | $10.72 | — |
| 30 Nov (two runs by hand, seven Sunday firings) | $14.88 | — |
| **The job** | **$25.60** | **$0** |

Each run was under $25. Google's voice spent nothing. Cost: not read.

## Records updated at the close

- `docs/04-curation-engine.md`:
  - *How the app writes its short lessons* (new);
  - "The long-term plan": the Saturday pick is the theme alone, and a theme names its week;
  - "How a week is mixed": no Puzzle while the boat is here, and a gap is not a refusal;
  - "How the Sunday build is built": sixteen firings, and it writes what its day lacks;
  - each with its *Decided:* lines.
- `docs/08-open-questions.md`:
  - *The week builds with nobody's hands*;
  - *Code runs a stop's live commands on Brandon's go*;
  - three bug lines: the *Your look* estimate, `next typegen` beside the dev server, and `fixture -- places` writing.
- `docs/03-touch-points.md`: four tiles while the boat is here, and `/parent`'s line.
- `CLAUDE.md`: *Where we are*, its last bullet, and a line under *Stops* for the 30 Nov decision.
- `README.md`: its status line.
- `docs/board.md`: the row to *on hold*, waiting on the next release (the release moves it to *live*).
- `Quark board.html` was rebuilt (untracked).

## Commits

This job's, on `phase-4-wonder-wall`, all pushed:

- `0a9e204` the brief, stop 1 and go; the row to building
- `4051041` the app writes its own short lessons
- `804bdb5` `/parent` says what the app wrote, the Sunday line says what a firing wrote first, and the week page
- `1e96548` on test's first firings: the checker sees the pictures, an idea may name two articles, values points read
  narrowly
- `864f37e` the ideas call sees what is already written for the same week; the emergency stop
- `3e0301e` the emergency stop's time as the clock read it
- `1c3b95e` a week already begun is written by hand
- `6a353cd` a credit line that would read wrong is refused
- `9635305` the models page names a run that wrote short lessons
- `9ab97f0` stop 2
- `a6d1b6b` the look passed, the estimate was wrong, and stop 3 runs by Code on Brandon's go
- the close: the records and this report
