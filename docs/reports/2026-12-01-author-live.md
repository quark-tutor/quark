# Report: Brandon's own Claude writes the boys' days (`docs/author-live-slice.md`), 1 December 2026

**Closed at 18:14 by Brandon's `/wwc:release` at *Your look*, after one fix round.**
- The job ran from 16:36 (stop 1 at 16:44; go at 16:53) to the close, on `phase-4-wonder-wall`.
- The release follows in this session: its report is `docs/reports/2026-12-01-release.md`.
- Nothing the boys see changed.
- One migration, `20261201000000_author_settings`: on test by the workflow (run 46799134531, green); it goes on live at the release's stop.
- API money: about **$4.21, all on test**. Cost: not read.

**What it does.** `npm run author:day:live`, run by Brandon when he chooses, writes days into the boys' Quark with Claude
sessions on his subscription. It writes only what is missing, in order, and the gate and item flags stay on the API.
- `/parent/writing` sets every role's model and effort, and how many days a run writes.
- It shows where the writing stands as a small calendar, with a diamond on the day the app would start writing on its own.
- The app's lesson writer now fires on Saturdays only. The Sunday build finishes a week the command started.

## Couldn't check

- **The Sunday build carrying on a week the command started, on test's database.** `cron:week` fires for the Monday
  after today. On test that is 7 December, test's week 6, which is built, so it cannot be aimed at test's week 7 without
  moving dates. It is proven by tests: a half-built day keeps its whole tiles and gets only the rest, and the command's
  theme rows count as the build's own. Test's week 7 has its theme row (check 7). The first real case is live's first
  Sunday after a partly written week.
- **The app and the command leaving each other's week alone at the real times** (a Saturday, a Sunday). Proven by tests on
  the times.
- **The item flags' cost at each setting.** Not measured. It is taken to scale as the gate's call does, which is stated
  in the code and on the page's figure. The gate's cost was measured at every setting.
- **Anything on live.** The migration, the deploy, `author:day:live -- --plan` and live's page are the release's stop.
- **Pictures.** Most screenshots timed out: "Page.captureScreenshot timed out after 30000ms". Two were taken in a fresh
  group: `C:\Users\BrandonReisen\quark-author\pictures\author-live\writing-page.jpg` (stop 3) and `writing-calendar.png`
  (fix round 1). No picture is committed, since the repository is public; the others were read by script.
- **A tab of mine may still be open,** on test's `/parent`. Closing it was refused: "Tab 1775816772 is not in Claude's tab
  group for this session."

## Brandon's look

**`/wwc:release` at *Your look*, 18:14: checks 1 and 2 of the look after fix round 1 passed.**

- **The first touch (stop 2, 17:10):** "The first touch: the page is the place I meant, and it is good for the settings
  for a run. "it doesn't give any status for where we are pre-run. meaning how many days are currently saved, when we
  need to build more before API steps in". That is the standing lines at the top, still to build, as designed at stop 1.
  Go on to stop 3."
- **The look (stop 3, 17:58):** "Check 1: pass, "i changed the models a bit and they all saved". Check 2: the words are
  clear enough but leave room to misread; replace them with a calendar. Not released yet: two fixes, back to Your look."
  - Check 1 (can you set every role's model and effort, and the days): **passed**.
  - Check 2 (do the lines say plainly how far ahead, and by when): **failed**, in his words above.
  - Check 3 (the printout) had no word, so it was asked again.
- **Fix round 1 (17:58 to 18:10).**
  - One, from Brandon, 1 Dec 2026: "all the writing leaves room for misinterpretation. we should just have a small
    calendar. if cards are already written for a day it has one color on it, if they're not written it's blank. for
    the cutoff date where API writes automatically a diamond or something".
  - Two: "what a day costs on the API follows the models and efforts set for the item flag and the gate. The page says
    $0.68 and the printout $0.82 for the same thing, and neither changed when the gate was set to Sonnet 5.5. Both show
    one figure, worked out from the roles as set, and say which model it assumes."
  - The fix: the calendar, and one figure from the roles, measured (*What was done*, 5 and 6).
- **The look again (18:14):** `/wwc:release`, typed clean.
  - Check 1 (does the calendar show plainly which days are written, today, and the day the app starts writing on its
    own): **passed**.
  - Check 2 (does `--plan` tell you plainly what the run will do, and as whom): **passed**.

## What was done

1. **The command** (`scripts/author.mts`): `author:day:live` beside test's `author:day`, the same script.
   - On live it prints `Target: LIVE`, then "THIS WRITES INTO THE BOYS' QUARK, THE LIVE COPY. Nothing reaches them until
     a guardian taps Looks good." The measures' tools refuse live.
   - **Before any session starts,** it prints:
     - today, and where the writing stands, in words;
     - the days it will write, each tile's plan, and what it leaves alone;
     - the lessons and cards that makes;
     - the API money, from the gate's and the flag's settings;
     - every role's model and effort, with where each was set;
     - the Claude account and plan.

     It names no child. `--plan` stops there.
   - **With no `--week` and `--day`,** it starts at the first day not written, in the first week not begun that is not
     live. `--days N` (1 to 14) counts from the start.
   - **Each tile** is kept, written from its lesson, written whole, or cleared and written again. A written day is left
     alone, and a live week is never touched.
   - **It refuses**, in plain words, with nothing spent:
     - a begun or live week;
     - a start that leaves an earlier day not written;
     - `--start` on live;
     - the coming week while the app works on it (Saturday from 1 am while it lacks a lesson; Sunday 6 am to 10:30 pm).
   - **It stops** after a day whose tile got no lesson, or past $25.
   - **The record:** each run writes `audit_log` rows, action `author.day`: a start row, a theme row for each week it
     writes into, and an end row with the days, the plan ("max"), the counts and the API money. No child, no address.
2. **The settings** (`core/curation/author.ts`; migration `20261201000000_author_settings`).
   - There is one row a family, which guardians read and only the server writes. With none saved, the starting values
     apply (the proof's `author-settings.json`, now deleted).
   - Models offered: Opus 5.5, Sonnet 5.5, Haiku 5.5, and Fable 5.2 for the five sessions only. Every model offered takes
     every effort.
   - `chain-check` is `layer-check`, and `--chain-check` still works.
3. **The page,** `/parent/writing`, *Writing the days*, for any guardian. `/parent` has one new section after *Weeks*,
   with a line in words and a link.
   - **Where the writing stands:** the calendar, one line on the cutoff and what the app's writing would cost, a day's API
     money on your Claude, and the last run.
   - **What a run does:** the days, and the seven roles, each with its line, model and effort. A save is checked on the
     server and audited (`author.settings`).
   - **To run it:** the command and its `--plan`, each with a Copy button.
4. **The build and the app.**
   - `buildWeek` takes `fill`: only the tiles given go into a day, each cleared first if anything is there, and the day's
     other tiles stay.
   - The Sunday build fills a half-built day by tile (`tilesToFill()`), and it and the lesson writer count the command's
     weeks as their own.
   - `vercel.json`: the lesson writer fires on Saturdays only, at 1, 5 and 9 am and 1, 5 and 9 pm Hawaii. The Sunday
     build's sixteen are unchanged.
5. **The calendar (fix round 1)** (`calendar.tsx`, `calendar()`).
   - It shows today's month, and each month after it up to the last day written or the diamond.
   - Written days are filled, days with some tiles are filled lightly, days not written are blank, and today is ringed.
   - The cutoff has a red diamond, and there is a short legend.
   - The sentences it replaced are gone from the page. `/parent`'s line and the printout keep their words.
6. **One cost figure (fix round 1).**
   - `gatePerCard()`, `flagsPerLesson()`, `apiEstimate()` and `dayCost()` serve the page and the printout alike, each naming
     the model and effort it assumes.
   - The gate's cost a card was measured with a new measures' tool, `npm run author -- gate-cost --week 7 --day 2 --n 8`
     (table 2).
7. **For testing:** `npm run fixture -- clear-tile <week> <day> <slot>`.
8. **Tests:** 607 (21 new); typecheck and `npm run build` clean. Lint shows only the two older errors on record since
   22 Oct (`app/parent/page.tsx`, `core/curation/cron.ts`).
9. **Records:**
   - docs/04: *How a Claude session writes a day*, *How the writing page is built* (new), *How the app writes its short
     lessons*, *How the Sunday build is built*, with their *Decided:* lines;
   - docs/08, *Brandon's own Claude writes the boys' days*;
   - CLAUDE.md's *Where we are*, and the README status;
   - the board row to *on hold*, waiting on the next release, which the release moves;
   - `npm run docs:board`.

## The tables

**1. The runs on test**

| Run | What it wrote | Sessions | Minutes | At API prices on the subscription | API money |
|---|---|---|---|---|---|
| `author:day` (no `--week`), 17:23 | week 7 day 2: 4 lessons, 4 tiles, 32 cards, 32 passed | 18 | 8.6 | $4.19 | $0.84 (flags $0.05, the gate $0.79) |
| `author:day -- --week 7 --day 2`, 17:32, after `clear-tile 7 2 look` | the look tile from its kept lesson: 8 cards, 8 passed | 4 | 1.6 | $0.31 | $0.19 |
| the same again, 17:35 | nothing: "left alone: already written" | 0 | | | $0 |
| `author -- gate-cost --week 7 --day 2 --n 8`, 18:03 | nothing: the gate in memory at 15 settings | | | | about $3.18 |

Every session was on the subscription, and 0 questions were asked. The four lessons kept were the difference engine, the
daguerreotype, the rattlesnake's rattle, and stalactites.

**2. The gate's cost a card, by setting** (eight cards of test's week 7 day 2; about 4,560 tokens in at every setting)

| | low | medium | high | xhigh | max |
|---|---|---|---|---|---|
| Opus 5.5 | $0.0205 | **$0.0241** | $0.0251 | $0.0281 | $0.1515 |
| Sonnet 5.5 | $0.0104 | $0.0104 | $0.0128 | $0.0156 | $0.0913 |
| Haiku 5.5 | $0.0005 | $0.0006 | $0.0007 | $0.0008 | $0.0053 |

- Opus 5.5 at medium matches live's runs, $0.024 a card.
- A new day (32 cards, 4 lessons) costs about $0.82 on the starting values, and $0.38 with the gate on Sonnet 5.5 at medium.

## My checks

1. **A setting saved on the page is read by the command.**
   - Where: test's `/parent/writing`.
   - Do: set Cards to Max, save, run `--plan`; set it back to High, save, run again.
   - See: "Saved. The next run reads it."; `cards        Sonnet 5.5, effort max             (the page)`, then High.
   - **Pass.**
2. **A run with no `--week` writes the first day not written.**
   - Do: `npm run author:day`, with test's week 7 day 1 written.
   - See: "from the first day not written: Week 7 day 2, Tuesday 15 December", and every card passed.
   - **Pass** (table 1).
3. **An existing lesson is kept, and only the missing tile is written.**
   - Do: `fixture -- clear-tile 7 2 look`, then `author:day -- --week 7 --day 2 --plan` and the run.
   - See: "look (its lesson kept; layers and cards written from it); wonder (kept, already written); …", and only look
     imported.
   - **Pass.** The plan said "1 tile of layers; 8 cards", and the run said "Imported look: 8 cards; … the gate passed 8".
     The day holds 32 cards.
4. **A second run changes nothing.**
   - Do: the same command again.
   - See: "left alone: already written" and "Nothing to write … nothing spent".
   - **Pass.**
5. **A built day is left alone.**
   - Do: `author:day -- --week 6 --day 2 --plan`, with test's week 6 built.
   - See: "Nothing to write".
   - **Pass.**
6. **A start out of order is refused.**
   - Do: `author:day -- --week 7 --day 4 --plan`, with day 2 not written.
   - See: "Refused: Day 2 of week 7 (Tuesday 15 December) is not written yet. The days are written in order, … No session
     started, nothing written, nothing spent."
   - **Pass.**
7. **The run's record names no child and no address.**
   - Do: `fixture -- audit 8`.
   - See: `author.day` rows started, theme and wrote, with `"plan":"max"`, counts and money; and test's week 7 recorded
     as the command's.
   - **Pass.**
8. **The calendar says where the writing stands, true to test** (fix round 1).
   - See: December 2026 starting on a Tuesday; 7 to 15 filled; 1 ringed; a diamond on 12; the legend; "◆ Saturday 12
     December, 1 am: the app starts writing week 7 on its own, the 20 short lessons it still lacks, then from 6 am on
     Sunday 13 December each day not written. About $17 if you write none of it."; the last run.
   - **Pass.** Picture: `writing-calendar.png`.
9. **`/parent` has the one new section, after *Weeks*, with the short line.**
   - See: "Children | iPads | Our Family's Beliefs | Weeks | Writing the days | Pictures and recordings | Models and
     costs | The trading boat | Coming next", and "No day is written from today on. Week 7: write it before 1 am on
     Saturday 12 December, or the app will."
   - **Pass,** read by script.
10. **The Saturday schedule's times.**
    - See: six lesson entries, all Saturday in Hawaii (1, 5, 9, 13, 17, 21), the sixteen Sunday entries unchanged, and a
      test holding them to `LESSON_HOURS`.
    - **Pass.**
11. **The page and the printout show one figure, which moves with the gate** (fix round 1).
    - See: "about $0.38 … (Sonnet 5.5, effort medium)" on both, with Brandon's settings of 17:47; "about $0.82 … $0.0241
      each (Opus 5.5, effort medium)" with `--gate opus` for one run.
    - **Pass.**

## Found, not built

- The layers session for a theme's thread topic gets no earlier chains (`ideasPrompt(p.plan, slot, day, [])`). A week
  with a theme would lose each day's carry-on from the day before. Every week since week 6 is short lessons alone.
- The item flags' cost at each setting is not measured; the page and the printout scale it from the gate's.
- Most Chrome screenshots time out on this machine, "Page.captureScreenshot timed out after 30000ms"; a fresh group
  worked twice.

## Not done

Nothing: every check in the brief was taken. The release's stop (stop 4) is the release's report.

## On live

Nothing yet. The release's stop puts the migration on live, pushes `main`, and runs only `author:day:live -- --plan`
and a read of live's page. No day is written and no session is started at the release. Brandon's settings of 17:47
(Fable 5.2 for lessons, the gate on Sonnet 5.5, and others) are on test only; live starts from the starting values.

## Slices for The family's own Claude writes the week

2 slices on the board becomes 4, in build order:
1. **A Claude session writes one day, as a proof:** done; this release carries it.
2. **Brandon's own Claude writes the boys' days:** this job.
3. **What the author is given:** a plan for each boy, and what the boys have done (the brief's *Not in this job*; Brandon,
   1 Dec 2026: "a plan is based on; some experimental lessons to the children, and how they respond"). Its own
   conversation first.
4. **The connector:** Quark's operations offered to a Claude session in the cloud, so another family's own Claude writes
   their week (the proof's report).

## What you now do differently

- **To write the boys' days,** run `npm run author:day:live` in PowerShell in the quark folder, whenever you choose.
  - Run it with `-- --plan` first: it writes nothing and shows what it would do, as whom, and about what it costs.
  - With no other words it starts at the first day not written and writes the page's number of days. Add `-- --days 7`
    for a week.
- **What a run does is set on live's `/parent/writing`:** every role's model and effort, and the days. A change on the
  command line (`-- --cards sonnet:max`) counts for that run only.
- **The calendar on that page** shows how far ahead the days are written. The red diamond is when the app starts writing
  on its own. Write before it to keep the API from writing that week.
- **The app's lesson writer now runs only on Saturdays.** A week you do not write is still written on Saturday and built
  on Sunday, with nobody's hands. A week you start is finished by the app on Sunday.
- **On a Saturday, while the coming week still lacks a lesson, and on Sunday from 6 am to 10:30 pm,** the command leaves
  the coming week to the app; it says so and names when to come back.
- **The days still wait for your tap** on the week's page, as now.

## Commits

`556e17a`, `a42690e`, `14debe9`, `89f5c28`, `a554842`, `77eb0a5`, `ae87d58`, `1396409`, `eb3fc1f`, `6b0be2a`, `38f903e`,
`07651bf` (the close's records), and this report's commit.
