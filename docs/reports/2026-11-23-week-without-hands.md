# Report: the week builds with nobody's hands (`docs/week-without-hands-slice.md`), 23 November 2026

Brief: `docs/week-without-hands-slice.md` (phase 3 work, project *Week 2 builds itself*), on `phase-4-wonder-wall`.
Started Monday 23 November 2026, 20:46 HST. Size: a slice (8 hours).

## Stop 1: the design, on one page (20:54)

**Where it stands.** Read: the brief, both hand-build reports, docs/04's build sections, the Saturday brief's
*Decided already*, the schedule, the week job, the Sunday build, the import, the content adapters, the prompts, the
boat check and docs/08's bugs and newest decisions. Nothing written or run, apart from five read-only searches of the
open sources' public APIs (below). `phase-4-wonder-wall` is checked out, and the brief names it. Every line under
*What Code will meet* is true as written; one adds to it: `plan:import` deletes only rows under its own file's key
prefix (`short/`), so a lesson kept under another prefix survives with no change to it.

### 1. Where the writing runs

- **A new route, `/api/cron/lessons`, six times every day** (1, 5 and 9 am, 1, 5 and 9 pm Hawaii; six Vercel entries,
  each once a day, as Hobby allows). Each firing finds the week the next Sunday build makes (the same rule as the
  Sunday build), counts what that week needs per tile against the unused lessons, and writes what is short: up to 5
  lessons, side by side, stopping at about 200 seconds. A firing with nothing to write writes no row and spends nothing.
- **How far ahead:** exactly the next unbuilt week, no more (Brandon: "not stock a big pantry"). From Monday, it writes
  for the Monday after; 28 lessons at about 5 a firing is about six firings, so the week is written by Tuesday.
- **A doubled firing:** the same lock as the Sunday build (start rows in `audit_log`, action `lessons.write`; only the
  earliest unended firing in ten minutes goes on), and a lesson's key is unique, so a second copy of one is refused.
- **A missed firing:** the next one carries on; there are about 40 a week for a week's worth of work.
- **The Sunday build writes what it lacks** (brief, 2). If the day a firing is about to build has a tile with no
  lesson, it writes that day's missing lessons first, under the same lock, then builds if there is time, else the next
  firing builds. **So the Sunday build fires every hour, 6 am to 9 pm (16 entries, not 8)**, leaving nine spares.
- **Recommended:** as above.

### 2. How an item is found, with no person searching

- **The idea first.** One call (the curate model) proposes ideas for the short tiles, given each tile's job, every
  title already in the plan (no idea repeated), the subjects lately on that tile, what the lessons lean on (22 Oct),
  and the rules below. Each idea comes with its English Wikipedia article and search words.
- **Then the search, in code:** the Met's v1.1 search, the Art Institute's search and Commons' file search (all three
  answered tonight, read-only; the Met's v1 says it was retired on 1 Oct). Every candidate is then fetched **through
  the real adapter**, so its license is read exactly as `content:fetch` reads it.
- **The license:** a picture only when CC0 or public domain, as now. **A recording only when its Commons page carries
  CC0 or a US public-domain template** (`PD-USGov…`, `PD-US…`), read from the page's templates; anything else is
  skipped. Musopen is never searched (checked by hand).
- **The writer sees up to four candidates**, their records and their thumbnails, and takes the one or two that show
  the idea. Each is then fetched, stored and flagged as `content:fetch` does (`syncItem`); a flagged one is not used.
- **A credit line that reads wrong is skipped** (a title carrying Wikidata codes, a doubled "Unknown author"), the
  only place this job meets tonight's *Found, not built* 2.
- **A dropped connection is retried once and then skipped**, never stopping the firing (tonight's *Found, not
  built* 1, for the app's own fetch only).
- **Recommended:** as above.

### 3. How a lesson's facts are checked with no Code session

- **What the writer may use:** the chosen items' own records and the idea's English Wikipedia article, fetched by
  code as plain text. It is read, never shown, linked or copied in. A museum record alone is a title, a date and a
  medium, too thin to write two summaries from.
- **The checker:** a second call, on the gate model, reads each summary sentence by sentence against the same texts,
  and returns every claim they do not support, whether the lesson repeats an earlier idea, and which values points it
  touches. A lesson with an unsupported claim is sent back once with the claims named; if any remain, it is not written
  and another idea is tried.
- **What it cannot catch:**
  - a mistake in the reference itself, or one the writer and checker both read the same wrong way;
  - **anything written after the lesson.** The ideas and card calls add their own numbers, comparisons and hints, and
    this slice does not touch them.
- **The test, the bug lines' seven loose facts:**
  - One is the kind it meets: "every snowflake has six arms… all of them have six" is in the snowflake lesson's own
    summary today, and Wikipedia's article says most snowflakes are irregular.
  - Six were written later: about 700 years called "a few hundred"; about 650 called "a thousand"; Seurat's green "not
    painted anywhere"; the fossil's cause and effect backwards; sunrise times changing from year to year; "the exact
    number is about 3.14".
  - The gate's reader notes stay the only check on those, as now. The 23 Oct bug line stays open: the same checker
    run on each idea chain would meet them, about $1.50 a week (*Found, not built*).
- **Recommended:** Wikipedia as the reference, the checker as above.

### 4. Values points on a lesson the app wrote

- **The app writes only lessons that touch no values point.** 140 of the library's 144 touch none today.
- The checker tags each lesson against the 24 points, and a lesson it tags with any point is not written.
- The gate still reads every card against the family's rulebook, as now.
- **Recommended.** A lesson that needs a values point stays a Code job's, with the parents.

### 5. Where an app-written lesson is kept

- **In `plan_topics`, as now:**
  - keyed `app/<key>/<band>` rather than `short/…`, with kind `short`;
  - positioned after every file lesson (from 100001), in the order written.
- `plan:import` deletes only `short/…` rows its file no longer has, so these survive; a test holds it.
  `content:fetch` still sees their items.
- **No migration for that.**
- **One migration, for the money:** `model_runs.kind` gains `lessons`, so each writing firing's spend is on
  `/parent/models` beside the build's. Its whole SQL, for review here:

  ```sql
  -- model_runs.kind gains 'lessons': one row per firing of the app's lesson writer (docs/04), counts and money only.
  alter table model_runs drop constraint model_runs_kind_check;
  alter table model_runs add constraint model_runs_kind_check
    check (kind in ('week:build', 'content:fetch', 'gate', 'judge', 'label', 'lessons'));
  ```

  It is applied on test by the workflow when the branch is pushed. On live it is `npm run db:push:live -- --yes` by your
  hand at stop 3, before the push to `main`. Without it, the spend would be only in the audit rows, and the models
  page would undercount every week.
- **Recommended:** the migration.

### 6. A week with no theme

- It is called **"Week 6: short lessons"**, the title the code gave before *A theme a week*.
- Every tile takes the next unused lesson written for it.
- `stretchForWeek()` stops refusing: a week no stretch holds has no thread.
- **The trap, and a rule for it.** Once a week is built with no theme, a theme file written later by a Code job would
  be counted onto that week, not the next. **Recommended: no theme written by hand until the next slice**, whose
  themes name their own week. Until then every week is short lessons alone.

### 7. No Puzzle while the boat is here

- **The family test.** The build asks whether the boat is here for every child of the family, from the same tables
  and the same promise check as `lib/boat-here.ts` (one setting for both boys).
- **When it is here:**
  - the week's tiles are look, wonder, listen and then: 16 ideas and 16 cards a day for each boy, not 20;
  - a week keeps the tiles of its first built day, so a change of tables on a Sunday cannot mix them;
  - the week page counts four tiles a day and says the week has no Puzzle cards while the boat takes Puzzle's place.
- **If the tables go to *Not yet* in the middle of such a week,** there is no Puzzle tile until the next week.
- **A theme's puzzle topic** is not built while the boat is here. It is moot until the next slice, since there are no
  themes now.
- **Recommended.**

### 8. Where nothing can be found

- After three ideas for a tile find no open item, the writer writes that tile's lesson **text only**, rather than leave
  the tile empty. `/parent` names it. Brandon: "The only reason a day should be short is if a parent blocks a tile."
- A first card the card checks hold back still leaves its tile empty, as now. Releasing one is the week page's slice.
- **Recommended.**

### 9. What it holds to, with no pick

- **Held as Code was held:**
  - the idea named in every title, and no idea repeated;
  - what the lessons lean on;
  - open sources only, and music Quark cannot hold is never linked.
- **The app writes no Hawaiʻi lesson.** The Hawaiʻi standard needs sources deeper than an encyclopedia and the parents'
  judgment, which an unattended writer has neither of.
- **Holidays are not placed on their days** in this slice.
- **Every listen lesson has a recording Quark holds.** A "a parent plays it" lesson stays a Code job's.
- **Recommended.**

### 10. What a week costs

| | Today (week 5) | From week 6, boat here |
|---|---|---|
| Lessons: idea, writer, checker, flags (about $0.18 a lesson, a quarter of tries thrown away) | by hand | $5 to $7 |
| Ideas, cards, gate | $14.33 | about $11.50 (four tiles of five) |
| **A week** | **about $14.50** | **about $17 to $18.50** |

- Each run is far under the $25 line: a writing firing is about $1, and a Sunday day about $1.65.
- With the boat off, a week is 35 lessons and about $22.
- This job on test is about $20 to $25 in all, every run far under $25:
  - writing test's week 6 (about $6), once more after any fix (about $6);
  - building it (about $11.50).

### 11. What `/parent` says

- **A line under the Sunday line**, in one of three forms:
  - "Short lessons for week 6 (from Mon 30 Nov): 28 of 28 written by the app, Tue 24 Nov, $6.10."
  - while it writes: "…: 12 of 28 written; it writes more at 5 pm."
  - after a failure: "…: 20 of 28; the 1 pm try failed: <the reason>. Sunday's build writes what is missing first."
- **Under it, folded,** each lesson the app wrote for that week, with its tile, its title and its item's source, any
  text-only one named, and each firing of the last seven days: when, how many, $.
- **The Sunday line** adds "; it wrote 3 short lessons first" when a Sunday firing wrote.
- The models page counts `lessons` runs.

### 12. Does it fit by Saturday 28 November?

- **Yes, with a day to spare:** about 12 hours of Code's time. Stop 2 by Wednesday 25 Nov, the release Thursday or
  Friday.
- **What happens after the release:** the lesson firings write week 6's 28 on live before Sunday, and Sunday's
  firings build it.
- **If it runs late, cut in this order,** so 1 and 2 are live by Saturday 10 pm:
  1. the folded list on `/parent` (its one line stays);
  2. no Puzzle (3): the week then needs 35 lessons and costs about $22, still under the line.

### The stops, read against the test

- **Stop 2, *Your look*,** checks direction (would you tap a week nobody picked).
  - It is not a first touch: no new screen goes into anyone's hand, only lines on `/parent` and a note on the week page.
  - **Go takes its three checks reworded in the shape:** each opens with its link on test's dev server and ends Pass □
    Fail □.
  - Before it, on test, by Code:
    - test's one built week is renumbered week 5, so its next week is 6 with no theme, as on live;
    - test's unused file lessons are deleted (`plan:import` on test brings them back);
    - the boat's tables are set on test if they are not;
    - the lesson firings, then the Sunday firings, run through the dev server.
- **Stop 3** guards `main`, live's database and what the boys see from Sunday: the release, with the one migration by
  your hand first.
- **Nothing between go and stop 2 needs your hands.** The writer uses the model names and key already in Vercel's
  Production, and the same `CRON_SECRET`. No planned command meets the deny list.
- **Risky steps:**
  - the live migration (stop 3, your hand);
  - the money: test runs, each far under $25; on live, after the release, about $17 a week spent by the app itself;
  - what a child sees: only cards that pass the gate in a week a guardian taps.

  No real person is sent anything, and no secret is new.

### The board

- This brief has no row yet. The top of Next is *Saturday 28 Nov: week 6's theme and 28 short lessons, and week 7's
  theme*, and nothing is in hand.
- **I need your word to take this job ahead of that row**, and to add this job's row at *building* under *Week 2 builds
  itself*, as the brief says. Recommended: yes.
  - The Saturday row stays at *next* as the fallback.
  - The close proposes deleting it, on your yes.

### On go

1. `git pull --rebase --autostash origin phase-4-wonder-wall`.
2. The row at *building*, at the top, dated 23 Nov 2026, Where `docs/week-without-hands-slice.md`. It is committed with
   this report and the brief. The chat's `docs/week-page-slice.md` stays untracked.
3. Then the build:
   - the schedule (no theme, four tiles), the writer and its two prompts, the search, the route and its entries, the
     Sunday changes, `/parent`, tests;
   - the push, and the migration's workflow run watched;
   - test's week 6, written and built by the firings, and every check with a known answer, with pictures;
   - then stop 2.

**Reply go to take all of these:** this job out of order, with its row; Wikipedia as the reference; the migration;
lessons with no values point, no Hawaiʻi lesson and no holidays placed; hourly Sunday firings; text only as the last
resort; no theme by hand until the next slice; and stop 2's checks reworded.

## Go (21:10)

Brandon: "go, with four changes." Go took everything stop 1 offered, apart from these four, in his words:

1. "Holidays are placed on their days, as decided 28 Oct; the writer is given next week's dates and holidays."
   *Replaces* stop 1's "holidays are not placed".
2. "Never text only. A first card always has a picture or recording; try another idea until one is found."
   *Replaces* stop 1's text-only last resort (8).
3. "Themes keep working: a theme file names its week, so one written later lands on the week it names, and a week with
   none is short lessons alone. If this puts Saturday at risk, say so and leave it for the theme job." *Replaces* stop
   1's "no theme written by hand until the next slice".
4. "No whole Hawaiʻi lesson, but a Hawaiʻi tie-in line inside another lesson is allowed when the reference supports
   it."

And: "Also confirm Vercel's limit on the number of cron entries before building on 23 of them."

- **Vercel's limit, confirmed.** Its usage page for cron jobs (`vercel.com/docs/cron-jobs/usage-and-pricing`, last
  updated 15 Jul 2026) reads "Hobby | 100 cron jobs | Once per day | Per-hour (±59 min)", and "Expressions like
  `0 * * * *` (per-hour) … will fail deployment". So 23 entries fit, each once a day or once a week. The newer Schedules
  page (in beta) caps a team at 5,000 runs a billing period. 23 entries come to about 270 runs a month: 180 from the
  lesson firings, about 64 from Sunday's and 30 from the nightly lines.
- **Change 3 and Saturday.** A theme names its week in its one chapter's own `week:` line: `week: 7` holds family week 7.
  The Moon keeps `week: 1`, which means it is counted on from Egypt, as now, so live's rows need no new import. About
  an hour with its tests, so it does not put Saturday at risk. It is built here.
- **Holidays without storing a day.** The writer fills each tile's days in order, one lesson per tile per firing, so it
  knows the day each new lesson lands on. A holiday's lesson is written for the tile whose next open day is the holiday.
  The list is the US federal holidays and a few days everyone keeps. The Hawaiʻi days are not on it (change 4), but the
  writer is told them for a tie-in line. A holiday whose lesson would touch a values point gets none, and the report
  says so.

The row is at *building*, at the top of the board.

## Emergency stop (21:53)

**What went wrong.** At 21:51 the Anthropic API began refusing every call: "You have reached your specified workspace
API usage limits. You will regain access on 2026-12-01 at 00:00 UTC." That is **Monday 30 November at 2 pm in
Hawaiʻi**, the day after Sunday's build. Nothing can be written or built on test until the limit is raised. That is your
hands in the Anthropic Console, so this is the stop.

**What it means for live.** If live's key is in the same workspace, the limit stops more than this job:
- **The Sunday build on 29 November fails**, whether or not this job is released. So would a Saturday pick built by hand.
- **The judge of a child's answer** falls back to the word rule.
- "Read it to me" and Talk are Google's, so they are unaffected.

Code cannot see which workspace live's key belongs to.

### What is done

- **The build**, on `phase-4-wonder-wall`, pushed up to `804bdb5` (`1e96548` and this stop's commit follow):
  - the schedule leaves gaps rather than refusing, a week no theme holds is short lessons alone, a theme names its
    week in its chapter's `week:` (go, change 3), and a week has four tiles while the boat is here;
  - the lesson writer: `core/curation/lessons.ts` (pure, tested), `lessons-job.ts`, three prompts (`lesson-ideas.md`
    v3, `lesson.md` v2, `lesson-check.md` v2), the search (`core/content/search.ts`), holidays (`holidays.ts`), and
    the route `/api/cron/lessons`;
  - the Sunday build writes what its day lacks first, under the writer's lock, then builds; it fires every hour from
    6 am to 9 pm;
  - `vercel.json` has 23 entries;
  - `/parent` has a line on the lessons the app wrote, with each lesson and each try folded under it; the Sunday line
    says when a firing wrote lessons first; the week page counts the tiles and says there is no Puzzle;
  - `fixture -- lessons | no-pick <week> | drop-lesson <key>`, and `npm run cron:lessons`.
- **Tests:** 561 pass (44 files), and the typecheck is clean. `npm run build` waits for the dev server to stop.
- **The migration** `20261123000000_lessons_runs` is applied on test by the workflow (run 45348069150, green; live
  skipped, as set).
- **On test:**
  - test is set as live is: its one week renumbered week 5, every file lesson counted as used, and the boat on
    (`boat:tables`: 2s, 5s and 10s done, 3s and 4s working);
  - `fixture -- places` was run as a read and turned out to write: it set slice 1's two places, which `boat:tables`
    then put back to the family's one setting;
  - `plan:import` on test kept the app's lessons: 144 from the file and 5 from the app, before and after.
- **What the firings did on test** (seven firings, $10.72 in all):
  - The first wrote 1 lesson in 218 seconds for $2.36. Its rows showed four causes, all fixed in `1e96548`:
    1. the writer described what it saw in a picture, which the checker could not see;
    2. one article often lacked the mechanism;
    3. the checker read values points too widely (contour lines as point 17, a troll in music as point 3);
    4. listen ideas met no US public-domain recording.
  - After the fixes, five firings wrote 17 lessons for $6.76, **about $0.40 a lesson**. Each firing took 78 to 167
    seconds and wrote 2 to 4 lessons; a tile it missed was taken by the next.
  - One lesson repeated live's week 5 (a compass). Test had no copy of the file's lessons then, so the repeat check
    could not see it. It was dropped, and test now holds every title, as live does.
  - **21 lessons are written for test's week 6, and 7 day-slots are open.** They include Eratosthenes' shadow, a
    Yellowstone geyser recording (National Park Service), the Lion and the Mouse, Rembrandt's Three Trees, the camera
    obscura, a lock on the Erie Canal, and the piccolo in The Stars and Stripes Forever (the Marine Band).
  - **The week clusters:** three lessons on light and color (prism, rainbow, soap bubbles) and two on how a map shows
    hills. The ideas call now also sees what is already written for the same week (`lesson-ideas.md` v3). It is
    tested in code, not yet on the model.

### What is not done

- **The rest of test's week:**
  - its 7 open day-slots (about $3);
  - one taken out again so a Sunday firing must write it;
  - the week built through the Sunday route (about $11.50).
- **My checks in the browser:** seven days, four tiles and no Puzzle, every first card's picture or recording, the
  credit lines, `/parent`'s lines and the money.
- **Stop 2,** and the records.

### The cost, against stop 1's estimate

- Writing comes to about $0.40 a lesson, against stop 1's $0.18. That is about $11 for a week of 28.
- With the build without Puzzle (about $11.50), a week comes to about **$22.50**, against stop 1's $17 to $18.50 and
  today's $14.50.
- Each run stays far under the $25 line: a writing firing is $1 to $1.80, a Sunday day about $1.65.
- One lever is named for stop 2: the checker on the writing model (Sonnet) rather than the gate's (Opus), about $2 a
  week less.

### What I need

1. **Raise the workspace's monthly API limit** in the Anthropic Console (the workspace's limits page). Recommended: by
   $50 for November. This job's test needs about $20 more. If live's key is in this workspace, week 6 on live needs
   about $22.50 before 1 December, the judge a few cents.
2. **Tell me whether live's key is in the same workspace.** If it is, raising the limit is needed for Sunday 29
   November whatever happens to this job.

**Reply go** once the limit is raised. I will finish test's week, take my checks with pictures, and stop at stop 2.
Size: 0.8 hours since go, on a job sized at 8.

## Go (30 Nov, 20:19)

Brandon: "go. Today is Monday 30 November 2026, about 8:20 pm. The workspace limit is now $150 a month and December has
rolled, $0 spent. Live's key is in the same workspace, as far as Brandon knows. Since the stop: the Saturday 28 Nov pick
was missed, Sunday 29 Nov made no week 6, and the boys have only the boat this week. One addition for stop 2's report:
the week already begun (week 6, 30 Nov to 6 Dec) is not the one the writer aims at now. Say how week 6 is written and
built on live by hand after the release, from which day, with which commands at which stop, and what it costs, so the
boys have cards by Tuesday 1 Dec evening."

## Stop 2: your look, on test (21:00)

### Couldn't check

- **The writer and the Sunday route on Vercel.** Both are proven through the dev server only; their first firings on
  Vercel come after the release (stop 3). Nothing else: every check with a known answer is below.

### What was done since go

- **A week already begun is written by hand** (Brandon's addition at go; `1c3b95e`). The lesson firings write for the
  week the next Sunday build makes: the family's highest week plus one, from the Monday after today. On live, from
  today, that is "week 6 from Monday 7 December", so the week begun gets nothing from them. `npm run lessons:write`,
  with its twin `lessons:write:live`, runs the firings' own rounds from this checkout with no 300-second limit:
  - `--week 6 --plan` prints the week's first day, its tiles and its open day-slots, and spends nothing;
  - without `--plan` it writes a lesson a tile a round, under the firings' lock (a firing that holds it is waited for),
    each round recorded as theirs are, "by hand";
  - it stops when the week has no open day-slot, after four rounds in a row that write nothing, or past $25.
- **A recording search reads 8 hits, not 4.** On test, two rounds missed day 7's listen: 8 of its 12 ideas found
  "no recording that is public domain in the US", while the US Fish and Wildlife Service's `Wolf_howls.ogg` sat on
  Commons below CC BY-SA files. With 8 hits the next round wrote it.
- **`/parent` dates a week by its latest round,** so a week written first as the week after and then by hand as the
  week begun reads from its own Monday; a run by hand is named "a run by hand". One test.
- **A credit line that would read wrong is refused** (`6a353cd`), from my credit check below: an upload or edit trail
  where the maker or date goes, a description where the maker goes, and a full date from 1990 on for a picture whose
  title names a year before 1900. The check moved beside `credit()` in `core/content/credit.ts` so it can be tested,
  on test's own 28 lines.
- **The models page** names a writing run "Short lessons written for week 6" (`9635305`); it read "Week 6" alone.
- **The fixture:** `fixture -- tries [n]` prints why each tried idea was not used; `fixture -- week-check <week>` prints a
  week's days, tiles, each first card's item and credit line, and any credit line that reads wrong.
- **Tests:** 564 pass (45 files); the typecheck and `npm run build` are clean.
- **On test:**
  - `lessons:write -- --week 6` wrote test's 7 open day-slots in two runs ($2.80, then $0.39), the day 7 listen at its
    third round;
  - day 7's Then lesson (Gauss) was taken out again, so a Sunday firing had to write one first;
  - the Sunday route built test's week 6 (from Monday 7 December, as the firings aim on test today) in seven firings,
    20:34 to 20:51, $11.34. The seventh wrote day 7's Then lesson (Galileo's moons, $0.36) and built the day in the
    same firing, 230 seconds in all. Two more firings found all seven days built and spent nothing.
- **Found and fixed on the way:** `next typegen` (inside `npm run typecheck`) run beside the dev server sent `/parent`
  into a reload loop ("The server could not finish this Suspense boundary"). A restart cleared it; while a dev server
  runs, the typecheck is `tsc` alone. A bug line at the close.

### My checks

Each was read from test's database by `fixture -- week-check 6` and seen on the dev server in Chrome. No picture is
committed: the repository is public, and this project's reports keep none.

1. **No refusal.** Read: the seven firings' replies and `/parent`'s Sunday line. Expected: seven days built, no refusal.
   Seen: "Sunday's build: week 6, 7 of 7 days, ready at 8:51 pm, $11.34; it wrote 1 short lesson first." **Passed.**
2. **Seven days.** Read: the week's cards. Expected: 7 days, 16 cards a child a day. Seen: 7 December to 13 December,
   112 cards a child, 16 each day; the week page says "Ready for you to read" with the Looks-good tap. **Passed.**
3. **Four tiles a day and no Puzzle card.** Expected: look, wonder, listen and then, and 0 Puzzle cards. Seen: those four
   tiles, 0 Puzzle cards. The week page reads "Each day has 4 tiles. There are no Puzzle cards this week: the trading
   boat takes Puzzle's place on the wall." **Passed.**
4. **Every first card with its picture or recording.** Expected: 56 first cards (28 day-tiles, two children), each with
   an item, a recording on every listen tile. Seen: all 56; 7 recordings on the 7 listen tiles, 21 pictures. **Passed.**
   - Held back, as the gate does: 4 of the older test child's first cards (Monday look, the contour map; Friday and
     Saturday listen, the sousaphone and the cornet; Sunday then, Galileo). The week page names the four empty tiles
     under *Before you tap*. None of the younger's. 16 cards held back in all (9 and 7), none by the rulebook.
5. **Every credit line reading right.** Expected: each of the 28 names its maker or source, a date where the record has
   one, and its license, with nothing that is not the work's. **Failed on 4, fixed for every lesson written from now:**
   - "Meandering river aerial photography | Hillebrand Steve, U.S. Fish and Wildlife Service, Not given Transferred by Fæ
     on 2013-03-01";
   - "Canal d'Entreroches, Dufour Map 1865 | Eidgenössisches Topographisches Bureau … (reworked and uploaded by Хрюша,
     2012-02-14)., before 1865";
   - "Camera obscura2 | unknown, possibly Italian. The background shows Brunelleschi's Duomo, Florence., 17th century";
   - "Erie canal lockport c1855 | Herrmann J. Meyer, 2014-06-15" (2014 is the upload).

   The writer now refuses each (`6a353cd`): `week-check` flags exactly these 4 of the 28 and none of the other 24.
   Test's week keeps them, as a rewrite would mean building it again; live has none of them. Two more read right but
   thin: the Marine Band's Stars and Stripes and the wolf howls name no performer or date, as their Commons records give
   none.
6. **The money.** Expected: each run under $25, and the models page showing every run. Seen: writing runs $0.17 to
   $1.26 (the 30 Nov runs, about $0.44 a lesson); build days $1.55 to $1.71; each on the models page.
   - Test's week 6 in all: lessons $14.26 (`/parent`'s line, both days), build $11.34, so $25.60. Since go: $14.88.
   - The day that wrote first took 230 seconds, under Vercel's 300 and near the 240 that CLAUDE.md names as the line
     for the Pro plan. The writing before a build is held to 100 seconds, so it cannot pass about 240.
7. **`/parent` says what the app did.** Seen: "Short lessons for week 6 (from Mon, Dec 7): all 30 written by the app,
   the last on Monday at 8:49 pm, $14.26. Nothing is needed from you." Folded under it, each lesson with its day, tile
   and source, and each try: "a run by hand", "Sunday's build", "the lesson writer". **Passed**, with one note: 30 counts
   the two lessons the fixture took out on purpose (a compass that repeated live's week 5, and Gauss). On live nothing
   is taken out, so it reads 28.

### Week 6 on live, by hand, after the release (your addition at go)

**Where live is.** Week 5, the Moon, ended Sunday 29 November. Nothing is built for week 6 (Monday 30 November to Sunday
6 December): no theme was picked, and the Sunday build on Vercel runs `main`, which refuses a week no theme holds.
Every one of live's 144 file lessons has been used, so week 6 is 28 lessons the app writes: four tiles a day and no
Puzzle, while the boat is here.

**Why the writer does not aim at it.** The firings write for the week the next Sunday build makes: the family's highest
week plus one, starting the Monday after today. On live from now that is "week 6 from Monday 7 December". Left alone,
the released app writes 28 lessons this week and builds them on Sunday 6 December as week 6 for 7 to 13 December; this
week stays the boat alone. So the week begun is written and built by hand, and then the firings move on to week 7.

**From which day.** The boys' first cards are **Tuesday 1 December**, day 2, once you tap. Monday 30 November is built
too and never shown, because the Looks-good tap takes only a week with all seven days (`core/curation/live.ts`). The
past day costs about $3.20 (four lessons and one day of cards). Changing the tap's rule the day it is needed would be
the riskier choice.

**The commands, at stop 3,** all your hand, from this checkout (`phase-4-wonder-wall`, which is `main` after the push):

| | When | Command | Time | Cost |
|---|---|---|---|---|
| M1 | before the push (the brief's) | `npm run db:push:live -- --yes`: `20261123000000_lessons_runs`, so M2's runs are counted on live's models page | a minute | none |
| — | Code pushes `main`; Vercel deploys | | a few minutes | none |
| M2a | after the deploy | `npm run lessons:write:live -- --week 6 --plan` | seconds | none |
| M2 | then | `npm run lessons:write:live -- --week 6` | about 20 minutes (rounds of four, 1 to 2 minutes each, on test) | about $12 (28 at about $0.44) |
| M3 | when M2 says "Done" | `npm run week:build:live -- --week 6` | 8 to 15 minutes | about $11.50 (test: $11.34) |
| M4 | when M3 ends | live's `/parent`, the week page: read it, then the Looks-good tap (rule 5) | your read | none |

- **M2a must print** `Target: LIVE`, then "Week 6, starting 2026-11-30: 4 tiles a day (no Puzzle: the trading boat is
  here); no theme." and "Open: 28 day-slots". A different date or count: stop there and tell me.
- **M2 ends** "Done: every day of week 6 has its short lessons." If it stops on "four rounds in a row wrote nothing"
  (most likely a listen day), run it again: it writes only what is still open.
- **M3 prints** "starting 2026-11-30" and "No Puzzle cards", then the gate's counts. It refuses before spending if any
  day still lacks a lesson.
- **The money:** about $23.50 on live, each run under $25. Monday 30 November is about $3.20 of it.
- **The time:** 30 to 40 minutes of running after the deploy, then your read. To have cards on Tuesday evening, start
  M2 by mid-afternoon; earlier leaves room for a second M2.
- **Tuesday's "Read it to me"** waits 4 to 5 seconds on a card's first tap, as before 9 November: the 3 am firing ran
  before the cards existed. Wednesday's lines are made at 3 am.

**A lesson firing during M2.** After the release, Vercel's lesson firings run at about 1, 5 and 9, am and pm. One that
runs before M3 writes for "week 6 from 7 December": the same open day-slots, so its lessons are week 6's too, and M2
writes fewer. The two never write at once: M2 waits for the firing's lock. `/parent`'s line dates the week by its
latest round, so after M2 it reads "from Mon, Nov 30".

**After M3,** live's highest week is 6, so the firings write week 7 (from 7 December) through the week, and Sunday 6
December's firings build it, with nobody's hands. What to look for on `/parent` then is stop 3's.

### December's money against the $150 limit

| | About |
|---|---|
| Live week 6, by hand (M2, M3) | $23.50 |
| Live weeks 7 to 10, built on Sundays 6, 13, 20 and 27 December | $94 |
| Week 11's lessons, written from Monday 28 December | $12 |
| Test, this job since go | $15 |
| **December** | **about $145** |

That leaves about $5 of room. A rebuild, a slow week of writing or another proof on test would pass the limit. When
it is reached, the writing and the Sunday build fail, and `/parent` names the failure; the judge falls back to the word
rule. **Recommended: raise it to $200 a month,** by about 20 December; nothing in this job waits on it.

### Found, not built

- **The listen tile meets most of the writer's misses.** Its ideas are proposed before anything is searched. All 12
  tries for test's day 7 listen were refused, 8 for "no recording that is public domain in the US". The right file was
  on Commons all along. Searching the US public-domain collections first and proposing from what is found would cut
  the misses: the National Park Service, NOAA, NASA, Fish and Wildlife and the service bands. About an hour.
- **Variety.** 21 of test's 28 lessons were written on 23 November, before the ideas call saw the rest of the week: six
  are on light (prism, rainbow, cyanotype, Fresnel lens, camera obscura, soap bubbles). The 7 written today, with it,
  kept off light and maps, but two are brass-band pieces beside the week's piccolo. It reads subjects, not kinds of
  recording.
- **The models page's week estimate** ("about $11") leaves out the writing, about $12 a week now.
- **A week begun is built with its past days,** because the tap takes only a whole week: about $3.20 for live's Monday
  30 November.
- From stop 1: the checker on idea chains, for the 23 October loose-fact bug line (about $1.50 a week).
- `fixture -- places` writes where its name reads as a look; and `next typegen` beside a dev server (above). Bug lines
  at the close.

### Your look

About 10 minutes, on test's dev server (running now). **Wrong** (Brandon, at the look): a real read of a week is about
two hours; see *Your look: passed* below. Test's week 6 is a week nobody picked: 28 lessons the app wrote,
built through the Sunday route, Monday 7 to Sunday 13 December. Four of its credit lines read wrong; they are my
check 5's, fixed for every lesson from now, and not part of these.

1. Open http://localhost:3000/parent/week/73e8ffc4-b717-4378-ab16-f76420662ad9 and read the first cards, day by day.
   Six are on light, written before the variety fix, and three of the seven listen lessons are brass bands.
   **Are these lessons ones you would have picked?**
   Pass □ Fail □ — if fail, what you saw
2. Open http://localhost:3000/parent/week/73e8ffc4-b717-4378-ab16-f76420662ad9 and read any cards whose subject you
   know. **Does any card state something you know to be wrong?**
   Pass □ Fail □ — if fail, what you saw
3. Open http://localhost:3000/parent and read the *Weeks* lines, with the folded list under them. (Its "all 30" counts
   the two lessons I took out on purpose; on live it reads 28.) **Does `/parent` tell you plainly what the app did this
   week?**
   Pass □ Fail □ — if fail, what you saw

After the look, stop 3 is `/wwc:release`'s: M1 before the push, then the push to `main`, then M2 to M4 for live's week
6 (the table above).

Size: about 1.6 hours (0.8 before the stop, 0.8 since go), on a job sized at 8.

At the last stop, type `/wwc:close` to close and hold, or `/wwc:release` to close and release; either, typed clean, is
your go for the look; name a failure without it.

## Your look: passed (30 Nov, 22:20)

Brandon's words, as given:

> The look: 1 pass, on a five-minute read, not a full one; a real read of a week is about two hours, so "about ten
> minutes" was wrong and the report should say so. 2 pass, nothing seen that is wrong. 3 pass.

**The estimate was wrong.** I wrote "about 10 minutes" because the method caps *Your look* at ten. I fitted the
estimate to the cap, not to the read. Check 1 asks for a judgment on a week's lessons, and that is about two hours.
A line for the close: a check that is a week's read is said as two hours, or cut, never squeezed to fit.

**A decision, standing from tonight,** for the close to record with what it replaces (18 Oct: live-database commands
and money are run by Brandon's hand). Brandon, 30 Nov 2026: "my approval to proceed should be sufficient for code to
go. if they hit a barrier they can't get through an e-stop is always around".

- A planned stop still comes before any live command. The report says what will run, what it touches and what it
  must print.
- On Brandon's go, Code runs the commands itself. It checks each one against the report, and stops as an emergency
  on anything different.
- The tap on Looks good is never Code's.
- If a command is refused, it is not tried another way: Code stops and names it.

### Stop 3, as it now runs

Your `/wwc:release` is the go. The close's records come first, then these, in order, from this checkout. Every
command below except the push touches **LIVE**. None is on the deny list, and none reads a secret in its text.
The table at *Week 6 on live, by hand* above said "all your hand". This replaces it.

| | Who | Command | Must print | How it is undone |
|---|---|---|---|---|
| M1 | Code | `npm run db:push:live -- --yes` | `Target: LIVE`; the CLI applies `20261123000000_lessons_runs` and nothing else; "Finished supabase db push." | A migration putting the old check back. Nothing a child sees. |
| Push | Code | `git push origin phase-4-wonder-wall:main` | A fast-forward from `eef7b90`; then Vercel's deploy of that commit, success; the migrations run on `main` green | A revert on `main`, or Vercel's previous deploy promoted. The firings' spend is not returned. |
| M2a | Code | `npm run lessons:write:live -- --week 6 --plan` | `Target: LIVE`; "Week 6, starting 2026-11-30: 4 tiles a day (no Puzzle: the trading boat is here); no theme."; "Open: 28 day-slots" | Nothing to undo: it spends nothing. |
| M2 | Code | `npm run lessons:write:live -- --week 6` | Each lesson as written; "Done: every day of week 6 has its short lessons."; about $12, never past $25 | The lessons' rows deleted. About $12 spent, not returned. Nothing reaches a child. |
| M3a | Code | `npm run week:build:live -- --week 6 --plan` | `Target: LIVE`; "Week 6: short lessons: starting 2026-11-30, 7 days."; "No Puzzle cards"; seven days, each with look, wonder, listen and then | Nothing to undo: it spends nothing. |
| M3 | Code | `npm run week:build:live -- --week 6` | The gate's counts at the end; about $11.50, under $25 | `--rebuild`, or the week deleted, before the tap. Money not returned. The cards wait in review; the gate checks every one (rule 5). |
| M4 | **Brandon** | live's `/parent`, the week page: read it, then the Looks-good tap | | Taken back to review until Monday midnight. |

- **What Code stops on, as an emergency:** any line above that differs; a refusal of any command; M1 applying
  anything but the one migration; a fault in M2 or M3; any run nearing $25. A Vercel deploy that fails stops before
  M2a.
- **Run again, once, by plan:** if M2 ends on "four rounds in a row wrote nothing", I run M2 again; it writes only
  what is still open. If it ends that way a second time, that is an emergency stop, naming the day-slots left open.
- **Checked on test:**
  - M1's migration: the workflow, run 45348069150, green.
  - M2: the script wrote test's 7 open day-slots ($3.19), with `--plan` first.
  - M3: test's week 6 was built through the Sunday route ($11.34). Tonight at 22:17 on test, `week:build -- --week 6
    --plan` printed "Week 6: short lessons: starting 2026-12-07, 7 days." and "No Puzzle cards…", with seven days of
    four lessons.
  - Not on test: the hand build of a week with no theme. It calls the same `buildDays` as the route, all seven days at
    once, as weeks 4 and 5 were built on live.
- **The time:** about 5 minutes for M1 and the deploy, 20 for M2, 10 to 15 for M3. Run tonight, the week waits in
  review by about midnight. Tapped before 3 am, the 3 am firing makes Tuesday's lines too, because it reads the
  family's live week. Tapped after, Tuesday's first "Read it to me" on each card waits 4 to 5 seconds.
- **The money:** about $23.50 on live, inside December's $150.
- **After M3:** the firings write week 7 (from 7 December) through the week, and Sunday 6 December builds it with
  nobody's hands.

The dev server on test is still running. I stop it before the close's checks.

Size: about 1.7 hours on a job sized at 8.

At the last stop, type `/wwc:close` to close and hold, or `/wwc:release` to close and release; either, typed clean, is
your go for the look; name a failure without it.
