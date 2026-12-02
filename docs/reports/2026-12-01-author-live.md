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
