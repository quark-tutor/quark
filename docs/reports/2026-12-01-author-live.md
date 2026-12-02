# Report: Brandon's own Claude writes the boys' days (`docs/author-live-slice.md`), 1 December 2026

## Stop 1: the design (16:44)

**Where the job stands.** Read: the brief, the proof's report, docs/04's five sections, `scripts/author.mts`,
`author-session.ts`, `author-settings.json`, the live twins, `/parent`, `/parent/models`, the boat's setting, the cron
and lesson-firing code, `vercel.json` and the 30 Nov release report. Nothing is written yet, and nothing was run.
- **Branch:** `phase-4-wonder-wall` is checked out, as the brief names.
- **Board:** the row is the top (and only) row of Next. One row is in hand beside it: *A Claude session writes one day,
  as a proof*, on hold, waiting on the next release of `phase-4-wonder-wall`. This job's release is that release.
- **Size:** a slice (8 hours), clock from 16:36.

**One thing the reading found, which shapes the design.** The Sunday build and the app's lesson writer carry on only a
week *they* made. Any other theme starting next Monday or later is "already built" and left alone (`nextWeek()` in
`core/curation/cron.ts`). So if your command wrote days 1 to 3 of week 7, Sunday would refuse the whole week, days 4 to
7 would never be built, and the tap would refuse the week. The backstop (item 8) cannot work without a change here, so
it is part of the design below (question 1).

**And one about week 7.** Since the 30 Nov release, the app's lesson writer fires six times a day for week 7 (from
Monday 7 December). By about Wednesday morning it will very likely have written all 28 of week 7's short lessons, at
about $13.50, before this job's release can make it Saturday-only. So your first run on live, after the release, would
write week 7's layers and cards from the app's lessons (item 5), saving the build's writing (about $6) but not the
lessons. The whole saving starts with week 8. I did not read live to check this: it is a stop's command.

### The stops, and the risky steps

| Stop | What it guards or checks | Passes the test |
|---|---|---|
| 1. The design | after reading | yes |
| 2. First touch, on test | direction: the page is the place you meant, and changes the printout | yes |
| 3. Your look, on test | direction: page and printout, before they point at the boys' Quark | yes |
| 4. The release | the migration on live and the push to `main` | yes |

Risky steps, each behind a stop:
- **The live database:** the migration and `author:day:live -- --plan` (it reads live and writes nothing): stop 4.
- **The push to `main`**, which changes the lesson writer to Saturdays and the Sunday build's day logic: stop 4.
- **Money:** on test only before stop 4: my checks run real sessions on test, about $3 of API money in all (the gate and
  item flags), under the $25 line. No stop needed.
- **A real person, anything a child sees, a secret:** none. The page is for guardians only.

Nothing between go and the plate needs your hands (Claude Code here is signed in to the subscription, as the proof
used), and no planned command meets the deny list. The migration on test is applied by the workflow when the branch is
pushed: a step, not a stop.

**Your look, reworded** into the shape the page asks (three checks, each standing alone). Go takes it:
1. Open test's `/parent/writing`. Can you set every role's model and effort, and the days, the way you would want?
2. Open test's `/parent/writing`. Do the lines at its top tell you plainly how far ahead the days are written, and by
   when you must write?
3. Open the `--plan` printout file I name at stop 3. Does it tell you plainly what the run will do, and as whom?

Each ends Pass □ Fail □ — if fail, what you saw.

### The design

**1. The page.**
- **Where:** `/parent/writing`, titled **Writing the days**. `/parent` gets one new short section after *Weeks*, with
  the first standing line and a link, "Set what a run does". Nothing else on `/parent` moves.
- **Who:** any guardian can read and change it (rule 2). A save writes an audit row (`author.settings`: the roles and
  days, no child). The page never shows or stores the Claude account's address.
- **Its words, as they would read today on live** (after the release; the counts are from the records, not read):

  > **Where the writing stands** · Tuesday 1 December
  > - The boys have days written through **Sunday 6 December**: 6 days, today included. Week 6 is live.
  > - **Week 7** (Monday 7 to Sunday 13 December): no day written yet. The app has written some of its 28 short
  >   lessons.
  > - **Write week 7 before 1 am on Saturday 5 December.** From then the app writes the short lessons week 7 still
  >   lacks (about $0.48 each), and from 6 am on Sunday 6 December it builds every day not written (about $1.64 a
  >   day). A day written on your Claude costs about $0.82 of API money, for the gate and the item flags.
  > - **Last run:** none yet.

  Once week 7's lessons are all in (likely by Wednesday), the third line reads: "Week 7's short lessons are all in.
  Write its days before 6 am on Sunday 6 December. From then the app builds every day not written: about $1.64 a day,
  $11.50 for the week." After a run, the last line reads, for example: "Last run: Friday 4 December at 7:12 pm, days
  1 to 3 of week 7 (7 to 9 December), on the Claude Max subscription. API money $2.46: the gate $2.31, item flags
  $0.15."
- **What a run does:** "Days a run writes when you give it no number" (1 to 14, now 1). Then the seven roles, each a
  model, an effort and its line:

  | Role | Its line on the page | Starts at |
  |---|---|---|
  | Lessons | Picks the day's short lessons, finds a free picture or recording for each, and writes them. | Opus 5.5, medium |
  | Lesson check | A fresh session reads each lesson against its article and pictures, and names anything they do not support. | Sonnet 5.5, medium |
  | Layers | For each tile, writes the four layers a child goes through, each a step deeper. | Opus 5.5, medium |
  | Layer check | A fresh session names any fact, date, number or name in the layers that is wrong or made up. | Sonnet 5.5, medium |
  | Cards | For each child and tile, writes that child's four cards at the child's own reading level. | Sonnet 5.5, high |
  | Item flag | Reads each new picture or recording once, so anything a parent should see first is held for you. Paid from the API. | Opus 5.5, medium |
  | Gate | Reads every card against your rulebook and the safety floor, and holds back any that break it. Paid from the API. | Opus 5.5, medium |

- **Models offered:** Opus 5.5, Sonnet 5.5 and Haiku 5.5, the three the proof measured. Fable 5.2 is not offered: it
  was never measured here.
- **Efforts offered:** the model's own, low, medium, high, xhigh and max, as the command takes them now. In the build I
  check each against the API reference, and drop any a model does not take.
- **To run it:** the page shows `npm run author:day:live`, and `npm run author:day:live -- --plan`, each with a Copy
  button, and one line on a run's own changes (`-- --days 3`, `-- --cards sonnet:max`). On test it shows
  `npm run author:day`.
- **`author-settings.json`** is deleted. Its starting values and role lines move into code
  (`core/curation/author.ts`). The role `chain-check` is renamed `layer-check`, as the brief calls it; `--chain-check`
  still works.

**2. Where the settings are kept.**
- **Migration `20261201000000_author_settings`:** a table `author_settings`, one row a family: `days` (1 to 14), `roles`
  (each role's model and effort), `updated_at`, `updated_by` (a guardian).
- **Access:** guardians of the family read it (`current_family_id()`). Only the server writes it, after checking every
  model and effort against the lists above, as the week's tap is written.
- **No row** means the starting values. The migration writes no row and no values.
- **The command** reads the row of the one family, with the env file's own key, every run. It prints each role with
  where it came from: "(the page)", "(the page: starting values, never saved)" or "(this run)".
- **The last run** is kept in `audit_log` (action `author.day`): a start row and an end row with the days, the
  subscription's plan (such as "max", never the address), the API money and the counts. No child, no card text.

**3. Live, and what guards it.**
- `npm run author:day:live` reads `.env.live.local`, the same script as test's.
  - It prints `Target: LIVE (<host>)` first, then, on a line of its own: "THIS WRITES INTO THE BOYS' QUARK, THE LIVE
    COPY. Nothing reaches them until a guardian taps Looks good."
  - The live-file Vitest check holds it.
- **Refused, before any session starts:**
  - signed in to Claude Code with anything but the subscription (claude.ai), as now;
  - a week that has begun, or is live or done (week 6 now);
  - `--start` on live, where weeks have real dates;
  - a start that leaves an earlier day not written (below);
  - the coming week while the app is working on it (question 2);
  - `compare`, `check-api`, `pairs` and `planted`, which stay test only.
- **No child is named** in the printout or the run's record (now it prints the nicknames and ages). The work folder,
  which holds the nicknames, stays outside the repository; live runs go under `quark-author\live\`.

**4. What "missing" means.**
- **A tile on a day** is written when it has its four layers and each child's four cards. A tile with nothing is
  written. A tile with some but not all is cleared and written again, that tile alone.
- **A tile with a lesson and no layers** keeps its lesson, whoever wrote it, and the sessions write its layers and
  cards from it (item 5).
- **A day** is written when every tile is. A written day is left alone, and `--plan` says so.
- **A half-built day** (a tile dropped by a failed check, or a firing that stopped part way) gets only its missing
  tiles. This needs one change in the build's own one-day code: a "fill" mode beside `--rebuild`, which keeps a day's
  whole tiles.
- **A week** that is live or done is never touched. A week in review can still have a missing tile filled; it goes
  back to "being built" and then to review, as a Sunday firing's day does.
- **A lesson no session can write** (three ideas dropped) leaves a gap. The run builds that day's other tiles, then
  stops: "Stopped after Tuesday 8 December: its listen tile has no lesson. The days after it are not written, because
  a tile's next lesson lands on its earliest open day." This is how the schedule works now; writing on past a gap
  would put each later lesson one day early.
- **Running it twice** writes nothing twice and overwrites nothing. With the same `--week` and `--day`, the second run
  writes nothing. With no `--week`, each run writes the next days not written, so a second run writes further ahead,
  as "write more" means.

**5. `--week`, `--day` and `--days` on live.**
- **With neither,** a run starts at the first day not written, in the first week that has not begun. Today on live
  that is week 7, day 1, Monday 7 December.
- **`--week N --day D`** start there instead, printed with the date ("week 8 day 1, Monday 14 December"). It is refused
  when a day before it, from the first week not begun, is not written: "Day 2 of week 7 (Tuesday 8 December) is not
  written yet. The days are written in order. Leave out --week and --day to start there."
- **`--days N`** (1 to 14, default the page's number) counts days from the start, crossing into the next week. Written
  days in that range are left alone and named.

**6. The Saturday schedule, the deadline, and Sunday.**
- **`vercel.json`'s lesson writer:** six firings, Saturday only, Hawaii time: 1 am, 5 am, 9 am, 1 pm, 5 pm and 9 pm.
  In UTC: `0 11 * * 6`, `0 15 * * 6`, `0 19 * * 6`, `0 23 * * 6`, `0 3 * * 0`, `0 7 * * 0`. The sixteen Sunday build
  firings, 6 am to 9 pm, stay as released.
- **The last moment the page names:** for a week with a tile that has no lesson, **before 1 am on the Saturday before
  it**. For a week whose lessons are all in, **before 6 am on the Sunday before it**. Each is the first firing that
  would spend on that week.
- **The command leaves the coming week to the app while it works** (question 2): on Saturday from 1 am while that week
  has a tile with no lesson, and on Sunday from 6 am to 10:30 pm. A run that crosses into that window stops before its
  next day, saying why.
- **The Sunday build, when your days are there** (question 1). It carries on a week your command started, as if it
  were its own. It builds only the days not written, and in a half-built day only the missing tiles. Before that, it
  writes any lesson a day lacks, as now. A week you wrote whole gets "nothing: all seven days of week 7 are built" and
  spends nothing. The app's lesson writer carries on your weeks the same way.

**7. What it costs on the API.**

| | A day | A week |
|---|---|---|
| Written on your Claude | about $0.82 (the gate, 32 cards at $0.024; item flags up to $0.05) | about $5.70 |
| Written by the app | about $3.60 (four lessons at $0.48; the build $1.64) | about $25 |

- A run of 14 days is about $11.50, under the $25 line.
- A run still stops before its next day once it is past $25. `--plan` prints the estimate first.

**8. The release (stop 4).** On your go, Code runs these and checks each against this table, stopping as an emergency on
anything different:

| | Command | Must print | Touches | Undone by |
|---|---|---|---|---|
| M1 | `npm run db:push:live -- --yes` | `Target: LIVE`; "Applying migration 20261201000000_author_settings.sql..."; "Finished supabase db push." | LIVE: one new, empty table and its access rules | a migration that drops the table; nothing reads it before the deploy |
| Push | `git push origin phase-4-wonder-wall:main` | a fast-forward line ending `phase-4-wonder-wall -> main` | `main`, and Vercel's production | a revert pushed to `main`, or Vercel's redeploy of the old build |
| Deploy | Vercel production | "Deployment has completed"; the migrations run on `main` green, its live job skipped as set | the lesson writer now fires on Saturdays only; the Sunday build fills partial days by tile | the same |
| M2 | `npm run author:day:live -- --plan` | `Target: LIVE`; the LIVE line; "Claude account: …, plan max, signed in through claude.ai"; "week 7 day 1, Monday 7 December"; every role "(the page: starting values, never saved)"; the API estimate; "--plan: no session started, nothing written, nothing spent." | reads LIVE, writes nothing | nothing to undo |
| Page | live's `/parent/writing`, read in the browser | the four standing lines, with the dates of that day | reads LIVE | nothing to undo |

No day is written and no session is started at the release.

### Questions

1. **The Sunday build carries on a week your command started, and fills a half-built day by tile.** This changes the
   released Sunday build in two places: a theme your command made counts as one it may carry on (your command records
   it in `audit_log` when it makes it), and a partial day keeps its whole tiles rather than being cleared and rebuilt
   whole. Recommended: yes. On yes, a week you start is finished by the app on Sunday, and only what you did not write
   is paid for. On no, a week you start must be finished by you, or the boys' wall is empty from the first day not
   written.
2. **The command leaves the coming week to the app while the app works on it** (Saturday from 1 am while that week
   lacks a lesson; Sunday 6 am to 10:30 pm). Recommended: yes, so your sessions and the app never write the same day
   at once. On yes, the deadline on the page is a real one. On no, the two can collide on a day; the database refuses a
   second copy, so one of them stops part way and that day is written again.

Decided by me, said here:
- The page's name and place, its words, and the models and efforts offered (1 above).
- The live printout names no child (3).
- The days are written in order (4 and 5).
- My checks on test run real sessions: two or three days on test's week 7, about $3 of API money, as the proof did.

**On go:** `git pull --rebase --autostash origin phase-4-wonder-wall`, then the board row to *building*, committed with
the brief, the chat's bug line in docs/08 and this file. Then the build, in this order:
- the migration, pushed to test;
- the settings in code and the page bare, and the command reading them, with `--plan` complete;
- **stop 2**, the first touch;
- then the standing lines, the fill, the Sunday build and lesson writer changes, the Saturday schedule, the live twin's
  refusals, my checks;
- **stop 3**, your look.

reply go to take all of these

**Go (16:53).** Brandon: "go. Question 1: yes. Question 2: yes. One change: offer Fable 5.2 as a model for the five
roles that run as sessions on the subscription, with whatever efforts it takes; leave it off the two API roles."

## Stop 2: the first touch, on test (17:04)

**Where the job stands.** The thinnest path is on test: the page sets what a run does, and the command reads it.
- **The migration** `20261201000000_author_settings` is on test: the migrations run 46799134531 was green; the live job
  skipped, as set.
- **The page,** `/parent/writing`, titled *Writing the days*: the days a run writes, and the seven roles. Each role has
  its line, a model and an effort. Fable 5.2 is offered to the five sessions and not to the item flag or the gate (your
  change at go). It also shows the command, with Copy buttons. `/parent` has one new section, *Writing the days*, after
  *Weeks*, with a link "Set what a run does".
- **The command** reads the page's settings from the Quark it is pointed at, every run, and prints where each came from.
  `--plan` now prints the Claude account too, and names no child. `author:day:live` exists; on live it prints "THIS
  WRITES INTO THE BOYS' QUARK, THE LIVE COPY…" under `Target: LIVE`, and refuses the measures' tools.
- **`author-settings.json` is deleted;** its starting values and lines are in `core/curation/author.ts`. `chain-check`
  is now `layer-check`, and `--chain-check` still works.
- **Tests:** 589, all passing; typecheck clean.

**Checked by me** (the screenshots timed out twice, "Page.captureScreenshot timed out after 30000ms", once in a new tab
and once in a fresh group, so the page was read by script):
- The page reads as above, signed in as test's guardian, with "Never changed: these are the starting values."
- I set Cards to Max and saved. The page said "Saved. The next run reads it." and kept Max, and `--plan` printed
  `cards        Sonnet 5.5, effort max             (the page)`. I set it back to High and saved, and `--plan` printed High.
- **Fixed along the way:** after a save, the form showed the old effort while the new one was saved (React resets a
  form after its action). The form now keeps what was saved.

**Still to build after this stop:** where the writing stands (the lines at the top), the first day not written as the
default start, what "missing" means by tile, the Sunday build and lesson writer carrying your weeks, the Saturday
schedule, the refusals, and my checks.

**Your first touch.** The dev server on this laptop is running, against test. Use it for five minutes, then say what is
wrong or surprising:
- the page: http://localhost:3000/parent/writing
- the printout, in PowerShell in the quark folder (or `!` in Claude Code): `npm run author:day -- --week 7 --day 2 --plan`.
  For now it needs `--week` and `--day`; the first day not written becomes the default after this stop.

Change a setting, save, and run the printout again. Is this the place you meant?

**The first touch, 17:10.** Brandon: "The first touch: the page is the place I meant, and it is good for the settings
for a run. "it doesn't give any status for where we are pre-run. meaning how many days are currently saved, when we need
to build more before API steps in". That is the standing lines at the top, still to build, as designed at stop 1. Go on
to stop 3."

## Stop 3: your look, on test (17:40)

### Couldn't check

- **The Sunday build carrying a week the command started, on test's database.** `cron:week` fires for the Monday after
  today. On test that is 7 December, test's week 6, which is already built, so it cannot be aimed at test's week 7 without
  moving dates. It is proven by tests instead: a half-built day keeps its whole tiles and gets only the rest, and the
  command's theme rows count as the build's own. Week 7's theme on test now has its theme row (check 7).
- **The app leaving the coming week to the command, and the reverse, at their real times** (a Saturday, a Sunday). Proven
  by tests on the times: Saturday from 1 am while a lesson is missing, Sunday from 6 am to 10:30 pm.
- **Anything on live.** `author:day:live -- --plan` and live's page are stop 4's, after the migration and the deploy.
- **Pictures.** Four of five screenshots timed out: "Page.captureScreenshot timed out after 30000ms". One worked, in a
  fresh group (`/parent/writing`, check 8). `/parent` was read by script. No picture is committed, since the repository
  is public; the one picture is `C:\Users\BrandonReisen\quark-author\pictures\author-live\writing-page.jpg`.
- **A tab of mine may still be open,** on test's `/parent`. Closing it was refused: "Tab 1775816772 is not in Claude's tab
  group for this session."

### What was done

- **Where the writing stands** (your word at the first touch). It is at the top of `/parent/writing`, and in one line on
  `/parent` under *Writing the days*, and at the top of every `--plan`. It shows:
  - how far ahead the days are written, today included, and each week's state;
  - the first week not begun that is not wholly written: its days and its short lessons;
  - by when to write it, or the app does, and about what the app's writing would cost;
  - what a day costs on your Claude;
  - the last run: when, which days, on which plan, what it spent on the API.

  The costs come from the family's own runs (`core/curation/writing.ts`, `writing-db.ts`).
- **The command** (`scripts/author.mts`):
  - With no `--week` and `--day`, it starts at the first day not written, in the first week not begun.
  - It plans each tile: kept (whole), written from its lesson, written whole (no lesson yet), or cleared and written
    again (half there). A written day is left alone, and a live week is never touched.
  - It refuses, in plain words and with nothing spent:
    - a begun or a live week;
    - a start that leaves an earlier day not written;
    - `--start` on live;
    - the coming week while the app is working on it.
  - It stops after a day whose tile got no lesson.
  - It records each run (started, its weeks, how it ended) in `audit_log` as `author.day`: no child, no address.
  - It records every week it writes into as its own, so the Sunday build and the lesson writer carry that week on.
- **The build** fills a day by tile: `buildWeek`'s `fill` and `deleteTile`. The Sunday build uses it for a half-built
  day: it keeps the day's whole tiles and builds the rest. The lesson writer and the Sunday build count the command's
  weeks as their own (`ownThemes`).
- **`vercel.json`:** the lesson writer fires on Saturdays only, at 1, 5 and 9 am and 1, 5 and 9 pm Hawaii
  (`0 11 * * 6`, `0 15 * * 6`, `0 19 * * 6`, `0 23 * * 6`, `0 3 * * 0`, `0 7 * * 0`). The Sunday build's sixteen are
  unchanged.
- **For testing:** `npm run fixture -- clear-tile <week> <day> <slot>` deletes one tile of one day and keeps its lesson.
- **Tests:** 606, all passing (17 new since stop 2). Typecheck and `npm run build` are clean. Lint shows only the two older
  errors on record since 22 Oct (`app/parent/page.tsx`, `core/curation/cron.ts`).
- **API money this job:** $1.03, all on test (the two writing runs: $0.84 and $0.19).

### My checks

1. **A setting saved on the page is read by the command.**
   - Where: test's `/parent/writing`.
   - Do: set Cards to Max, save, run `author:day -- --plan`; set it back to High, save, run again.
   - See: "Saved. The next run reads it."; `cards        Sonnet 5.5, effort max             (the page)`, then High.
   - **Pass** (stop 2).
2. **A run with no `--week` writes the first day not written.**
   - Where: test, with week 7 day 1 written (the proof's).
   - Do: `npm run author:day`.
   - See: "from the first day not written: Week 7 day 2, Tuesday 15 December", four tiles written whole, and the import
     with every card passed.
   - **Pass.**
     - The printout said exactly that.
     - It kept four lessons (the difference engine, the daguerreotype, the rattlesnake's rattle, stalactites).
     - "Imported look, wonder, listen, then: 32 cards; held back by the card checks 0; the gate passed 32".
     - It ran 18 sessions in 8.6 minutes, every one on the subscription, with 0 questions asked.
     - API money: $0.84 (item flags $0.05, the gate $0.79).
3. **An existing lesson is kept, and only the missing tile is written.**
   - Where: test's week 7 day 2, after `fixture -- clear-tile 7 2 look`.
   - Do: `author:day -- --week 7 --day 2 --plan`, then the run.
   - See: "look (its lesson kept; layers and cards written from it); wonder (kept, already written); …", and only look
     imported.
   - **Pass.**
     - The plan said exactly that: "1 tile of layers; 8 cards", about $0.19.
     - The run: 4 sessions, 1.6 minutes, "Imported look: 8 cards; … the gate passed 8".
     - The day holds 32 cards, all passed.
4. **A second run changes nothing.**
   - Do: the same command again.
   - See: "left alone: already written" and "Nothing to write … nothing spent".
   - **Pass,** word for word.
5. **A built day is left alone.**
   - Do: `author:day -- --week 6 --day 2 --plan` (test's week 6 is built, in review).
   - See: "Nothing to write".
   - **Pass.**
6. **A start out of order is refused.**
   - Do: `author:day -- --week 7 --day 4 --plan`, with day 2 not written.
   - See: a refusal naming the day.
   - **Pass:** "Refused: Day 2 of week 7 (Tuesday 15 December) is not written yet. The days are written in order, because
     a tile's next lesson lands on its earliest open day. Leave out --week and --day to start there. No session started,
     nothing written, nothing spent."
7. **The run's record names no child and no address.**
   - Do: `fixture -- audit 8`.
   - See: `author.day` rows started, theme, wrote; `"plan":"max"`; counts and API money; no nickname or address.
   - **Pass.** The theme row records test's week 7 as the command's.
8. **The page says where the writing stands, true to test.**
   - Where: test's `/parent/writing`.
   - See:
     - "No day is written from today on … The next written day is Monday 7 December" (test's weeks are a week later than
       live's);
     - "Week 7 (Monday 14 December to Sunday 20 December): days 1 and 2 written. 8 of its 28 short lessons are in.";
     - "Write week 7 before 1 am on Saturday 12 December. …";
     - "Last run: Tuesday 1 December at 5:34 pm, wrote day 2 of week 7 (Tuesday 15 December), on the Claude Max
       subscription. API money $0.19: the gate $0.19, item flags $0.00."
   - **Pass.** I fixed "days 1 to 2" to "days 1 and 2" first. Picture: `writing-page.jpg`.
9. **`/parent` has the one new section, after *Weeks*, with the short line.**
   - See: the order "Children | iPads | Our Family's Beliefs | Weeks | Writing the days | Pictures and recordings |
     Models and costs | The trading boat | Coming next", and "No day is written from today on. Week 7: write it before
     1 am on Saturday 12 December, or the app will."
   - **Pass,** read by script.
10. **The Saturday schedule's times.**
    - Do: read `vercel.json`, and the test that holds it.
    - See: six lesson entries, all Saturday in Hawaii (1, 5, 9, 13, 17, 21), and the sixteen Sunday entries unchanged.
    - **Pass.**

### Found, not built

- The layers session for a theme's thread topic gets no earlier chains (`ideasPrompt(p.plan, slot, day, [])`). A week
  with a theme would lose each day's carry-on from the day before. Every week since week 6 is short lessons alone.

### What live's lines would read at the release

As they would read on Friday 4 December, if week 7's lessons are all in by then (likely) and nothing is written:
- "The boys have days written through Sunday 6 December: 3 days, today included. Week 6 is live."
- "Week 7 (Monday 7 December to Sunday 13 December): no day written yet. All 28 of its short lessons are in."
- "Write week 7's days before 6 am on Sunday 6 December. From then the app builds each day not written: about $1.64 a
  day, $11 for the 7 days left." (The costs are live's own runs'.)

### Your look

About 8 minutes. The dev server on this laptop is running, against test.

1. Open http://localhost:3000/parent/writing. Can you set every role's model and effort, and the days, the way you would
   want? **Pass □ Fail □ — if fail, what you saw**
2. Open http://localhost:3000/parent/writing. Do the lines under *Where the writing stands* tell you plainly how far ahead
   the days are written, and by when you must write? On test they begin "No day is written from today on", because
   test's weeks sit a week later than live's. **Pass □ Fail □ — if fail, what you saw**
3. Run `npm run author:day -- --plan` in PowerShell in the quark folder, or open
   `C:\Users\BrandonReisen\quark-author\plan-printout.txt`. Does it tell you plainly what the run will do, and as whom?
   **Pass □ Fail □ — if fail, what you saw**

At the last stop, type `/wwc:close` to close and hold, or `/wwc:release` to close and release (stop 4's table is in stop
1, *The release*); either, typed clean, is your go for the look; name a failure without it.

**The look, 17:58: a fix round.** Brandon: "The look. Check 1: pass, "i changed the models a bit and they all saved". Check 2: the words are clear enough but leave room to misread; replace them with a calendar. Not released yet: two fixes, back to Your look." One, from Brandon, 1 Dec 2026: "all the writing leaves room for misinterpretation. we should just have a small calendar. if cards are already written for a day it has one color on it, if they're not written it's blank. for the cutoff date where API writes automatically a diamond or something". Under *Where the writing stands*, a small month calendar: written days filled with one color, days not written blank, today marked, the day the app starts writing on its own with a diamond; a short legend, and one line under it naming the cutoff's day and time and what the app's writing would cost; the last run line kept; the sentences it replaces go; the line on /parent and the --plan printout may stay as words. Two: what a day costs on the API follows the models and efforts set for the item flag and the gate (the page said $0.68 and the printout $0.82, and neither changed with the gate on Sonnet 5.5); both show one figure, worked out from the roles as set, saying which model it assumes.

## Your look again, after fix round 1 (18:10)

Check 1 of the look passed. Check 2 failed, and was replaced by the calendar. Check 3 had no word, so it is asked again.

### What was fixed

1. **A small calendar, in place of the sentences** (`app/parent/writing/calendar.tsx`; `calendar()` in
   `core/curation/writing.ts`). It sits under *Where the writing stands*.
   - It shows today's month, and each month after it up to the last day written or the diamond.
   - A day whose cards are written is filled. A day with only some tiles written is filled lightly (it appears in the
     legend only when one is shown). A day not written is blank, and today is ringed.
   - The day the app starts writing on its own carries a red diamond. Days before today are greyed.
   - A short legend sits under it.
   - **One line names the cutoff's day and time, and what the app's writing would cost,** for example: "◆ Saturday 5
     December, 1 am: the app starts writing week 7 on its own, the 12 short lessons it still lacks, then from 6 am on
     Sunday 6 December each day not written. About $17 if you write none of it."
   - Then the cost line (fix 2), and the last run line, kept. The sentences it replaces are gone from the page.
     `/parent`'s line and the `--plan` printout stay as words.
2. **One figure for a day's API money, from the roles as set.**
   - `dayCost()` and `apiEstimate()` in `core/curation/author.ts` serve both the page and the printout. Each says which
     model and effort it assumes for the gate and for the item flags.
   - **The gate's cost a card, measured** on test with a new measures' tool, `npm run author -- gate-cost --week 7 --day 2
     --n 8`. It runs the gate in memory on eight of a written day's cards, at every model and effort the page offers it,
     and writes nothing. About 4,560 tokens in at every setting, and out:

     | | low | medium | high | xhigh | max |
     |---|---|---|---|---|---|
     | Opus 5.5 | $0.0205 | **$0.0241** | $0.0251 | $0.0281 | $0.1515 |
     | Sonnet 5.5 | $0.0104 | $0.0104 | $0.0128 | $0.0156 | $0.0913 |
     | Haiku 5.5 | $0.0005 | $0.0006 | $0.0007 | $0.0008 | $0.0053 |

     Opus 5.5 at medium matches live's runs ($0.024 a card). "The model's own" is medium on Opus and Haiku, and high on
     Sonnet. The measure spent about $3.18 on test.
   - **The item flags** are $0.0125 a new lesson on Opus 5.5 at medium (the proof's $0.05 for four). On any other setting
     they scale as the gate's call does: it is the same kind of short reading call (an assumption, stated in the code).
   - The old figures are gone: $0.68 on the page came from the app's past builds, and $0.82 in the printout was fixed.

**Tests:** 607, all passing; typecheck and build clean. **API money this job:** about $4.21, all on test ($1.03 in the
writing runs, about $3.18 in the measure).

### My checks, taken again

8. **The calendar says where the writing stands, true to test.**
   - Where: test's `/parent/writing`, with week 6 (7 to 13 December) and week 7's days 1 and 2 (14 and 15 December)
     written, and week 7 lacking 20 short lessons.
   - See: December 2026 starting on a Tuesday; 7 to 15 filled; 1 ringed; the rest blank; a diamond on 12; the legend;
     "◆ Saturday 12 December, 1 am: the app starts writing week 7 on its own, the 20 short lessons it still lacks, then
     from 6 am on Sunday 13 December each day not written. About $17 if you write none of it."; the last run line.
   - **Pass.** Picture: `C:\Users\BrandonReisen\quark-author\pictures\author-live\writing-calendar.png`.
11. **The page and the printout show one figure, and it moves with the gate.**
    - Where: test, with your settings of 17:47 (the gate on Sonnet 5.5 at medium, the item flag on Opus 5.5 at medium).
    - See: the page's "about $0.38 … the gate on 32 cards (Sonnet 5.5, effort medium) and the item flags on 4 new lessons
      (Opus 5.5, effort medium)", and the same $0.38 in `--plan`; and $0.82 with `--gate opus` for one run.
    - **Pass,** word for word: the printout read "API money, about $0.38: the gate on 32 cards at about $0.0104 each
      (Sonnet 5.5, effort medium) …", and with `--gate opus` "about $0.82 … at about $0.0241 each (Opus 5.5, effort
      medium) … (changed for this run)".

Checks 1 to 7, 9 and 10 stand: nothing they read was changed.

**What live's page would show at the release** (Friday 4 December, if week 7's lessons are all in and nothing is
written): December with 1 to 3 greyed, 4 ringed and filled, 5 and 6 filled, 7 onwards blank, and a diamond on Sunday 6;
"◆ Sunday 6 December, 6 am: the app starts building week 7 on its own, each day not written: about $11 for the 7 days
left."; and the cost line from the starting values: about $0.82, the gate and the item flags on Opus 5.5 at medium. Your
changes of 17:47 are on test only.

### Your look

About 5 minutes. The dev server on this laptop is running, against test.

1. Open http://localhost:3000/parent/writing. Does the calendar under *Where the writing stands* show you plainly which
   days are written, which day is today, and the day the app starts writing on its own? On test, 7 to 15 December are
   written and the diamond is on Saturday 12 December. **Pass □ Fail □ — if fail, what you saw**
2. Run `npm run author:day -- --plan` in PowerShell in the quark folder, or open
   `C:\Users\BrandonReisen\quark-author\plan-printout.txt`. Does it tell you plainly what the run will do, and as whom?
   **Pass □ Fail □ — if fail, what you saw**

At the last stop, type `/wwc:close` to close and hold, or `/wwc:release` to close and release (stop 4's table is in stop
1, *The release*); either, typed clean, is your go for the look; name a failure without it.
