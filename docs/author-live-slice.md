# Brief: Brandon's own Claude writes the boys' days

**Phase 3 work on `phase-4-wonder-wall`.** Drafted 1 December 2026 in the chat, 16:35. Board row: "Brandon's own Claude
writes the boys' days", at *next*, under the project *The family's own Claude writes the week* (put there by the chat
on Brandon's word, 1 Dec 2026: "yes, let's go ahead and tackle that first"). The board, this brief and one bug line in
docs/08 are in the folder uncommitted: on go Code commits them with the row at *building*.

**Status: ready.**

**Size:** a slice. **Wanted on live by Friday 4 December,** so Brandon has the command and its page before the app's
Saturday writing. What it costs if it is later: about $23.50 a week on the API, as now.

## Why

The proof passed (`docs/reports/2026-12-01-author-proof.md`): Claude sessions on Brandon's subscription wrote a day on
test that he could not tell from the API's ("there is no difference between them now"), with every card passing, for
$0.78 of API money against $3.66. But the command writes only into test, so the boys' weeks are still written by the
API, about $23.50 a week. Brandon, 1 Dec 2026: "$24 a week just isn't realistic for a family for an app"; "shift off of
API first, then tune what we can't shift".

This job points the same command at the real Quark, gives Brandon a page on the parents' side that sets what a run
does and shows where the writing stands, and makes the API the backstop. Nothing about what the boys see changes.

## What is true when this is done

1. **One command writes days into the real Quark.** `npm run author:day:live`, run by Brandon when he chooses, never on
   a schedule or a hook. It is the proof's command with live as its target: the same sessions on the subscription, the
   same fact-checks, the same import through the build's own code checks, the same gate on the API. The sessions still
   touch no database and no key.
2. **A page on the parents' side sets what a run does.** Brandon, 1 Dec 2026: "I want a place that's clear, a page in
   the quark site, something, that gives me the ability to change agent models/efforts, change what running this
   means. Maybe we still have to go to code or powershell to run the NPM, but it should be able to take its settings
   from the parent app." On that page a guardian sets:
   - every role's model and effort, all seven (lessons, lesson check, layers, layer check, cards, and the two API
     calls a run makes, the item flag and the gate), each with a line saying in plain words what that role does;
   - what a run means: how many days it writes when it is given no number.
   The command reads these from the Quark it is pointed at, every run. `--days` and `--<role> model[:effort]` still
   change one run, and the printout marks what was changed. The page shows the command to run, to copy.
3. **The same page shows where the writing stands.** Brandon, 1 Dec 2026: "it should have some visibility (10 days are
   currently written, write more by December 5th or api will)". In plain words, always true to the day it is read:
   how many days ahead are written and through which date; by which day and time more must be written before the app
   writes it instead, and about what that would cost; and the last run (when, which days, as which Claude account's
   plan, what it spent on the API).
4. **He says how much.** `--days N` writes N days, crossing into the next week; `--week` and `--day` say where to
   start. He may write more than one week ahead.
5. **It writes only what is missing.** A tile that already has a lesson for that day keeps it, and the session writes
   that tile's layers and cards from it. A day already built is left alone, and the command says so. Running it twice
   does no harm.
6. **It says what it will do before it does it.** `--plan`, and the first lines of every run, print: that the target is
   live, in words that cannot be missed; the Claude account and plan it is signed in as (missing from `--plan` today);
   the days; the lessons and cards it will write and those it will leave; every role's model and effort and where each
   came from (the page, or this run); and about what the gate and flags will cost on the API.
7. **What it writes waits for a parent.** Its days land in review exactly as the Sunday build's do. A week with all
   seven days built reads "ready for you to read", and the tap on Looks good is a guardian's, as now (rule 5).
8. **The API is the backstop, not the writer.** The app's lesson writer fires on Saturdays only, Hawaii time (Brandon,
   1 Dec 2026: "it's fine pausing the api writer until just saturdays to give us this week to get the new process up
   to speed"); the hourly Sunday build stays as released. A week Brandon has written costs only its gate and flags,
   about $5.50; a week he has not is still written and built with nobody's hands, at about $23.50.
9. **Nothing is written at the release.** Brandon, 1 Dec 2026: "I dont want it writing anything at release in this
   slice." The first run on live is his, when he chooses.

## What Code will meet (read by the chat, 1 Dec; check each)

- `scripts/author.mts` refuses any target but test ("there is no :live author script"), and `package.json` has
  `author` and `author:day` on `.env.local` only. `week:build:live` and `lessons:write:live` show how a live twin is
  made.
- A run's settings are in `author-settings.json` at the root today, with a line on what each role does. The page
  replaces it as the place they are set; nothing in the database holds them yet, so a migration is likely.
- `author:day` writes new lessons for every tile of its day. Its `compare` mode already writes layers and cards from a
  day's existing lessons; item 5 needs that inside `author:day`.
- The proof's sessions are given `cardPrompt()`'s own lines about a child (nickname, age, reading level, one interest,
  what to avoid, the family's statement, how it wants its children to learn to act). On live those are the real boys'.
  They go to Claude on Brandon's subscription, as they go to the API today, and into the work folder under
  `C:\Users\BrandonReisen\quark-author`, outside the repository. Nothing about a child goes in a report, a commit or a
  log in the repository (rule 7; the repository is public). The page never shows or stores the Claude account's
  address.
- `/parent` is one page of seven sections with links out (`app/parent/page.tsx`); `/parent/models` is the models and
  costs page. Every guardian has equal say (rule 2), and a change a guardian makes is written to the audit log
  (`lib/audit.ts`).
- `vercel.json`: the lesson writer fires six times every day; the Sunday build hourly from Sunday 06:00 to 21:00
  Hawaii.
- Flags that work on this machine, and each model's default effort: the proof's report, *Go* and *Fix round 1*.

## Stops

1. **After reading: the design, on one page,** with Code's recommended answer for each:
   - the page: where it lives, what it is called, how it is reached from `/parent`, its words (the standing lines of
     item 3 written out as they would read today, on live), which models and efforts can be chosen, and what happens
     to `author-settings.json`;
   - where the settings are kept, the migration, and how the command reads them from the Quark it is pointed at;
   - how live is targeted and what guards it, and what the command refuses;
   - what "missing" means for a tile, a day and a week, and what the command does with a day that is half built;
   - how `--week`, `--day` and `--days` read on live, where weeks have real dates;
   - the Saturday schedule in `vercel.json`, in Hawaii time, the exact day and time the page names as the last moment
     to write, and what the Sunday build does when Brandon's days are there;
   - what a day and a week will cost on the API, against the $25 line;
   - what the release runs on live, and what each command must print (stop 4).
   Anything the records and this brief cannot settle comes with its recommended answer; "go" takes them all.
2. **First touch: the page, bare, on test.** The earliest moment Brandon can change a setting on the page and see the
   command's `--plan` printout change. Before any polish. He says whether it is the place he meant.
3. **Your look, on test.** Checks direction: that the page and the command say and do what Brandon expects, before
   they are pointed at the boys' Quark. Code takes every check with a known answer itself (a built day left alone, an
   existing lesson kept, a second run that changes nothing, a setting saved and read by the command, the Saturday
   schedule's times). Brandon's look, under ten minutes:
   - the page: can you set what a run does, and does it tell you plainly where the writing stands?
   - the `--plan` printout: does it tell you plainly what the run will do and as whom?
   Each ends Pass □ Fail □ — if fail, what you saw. Then `/wwc:release`.
4. **The release.** Guards a migration on live and the push to `main`. The report says what will run, what it touches
   and what each command must print. On Brandon's go, Code applies the migration, pushes, waits for the deploy, and
   runs `author:day:live -- --plan`, which reads live and writes nothing, checking each against the report and
   stopping as an emergency on anything different (the standing rule of 30 November). **No day is written, and no
   session is started.**

## Decided already (do not reopen)

- **The writing shifts off the API first; what cannot shift is tuned after** (Brandon, 1 Dec 2026).
- **A command Brandon runs when he chooses, never a schedule or a hook** (Brandon, 1 Dec 2026: "can we have this be a
  command I run when I choose to do it?").
- **He controls how much is written and every role's model and effort** (Brandon, 1 Dec 2026: "the # of cards, and the
  agent model and effort level are controlled by me directly … this includes all models used"), now from the page.
  The page starts from the values `author-settings.json` has today.
- **He may write more than one week ahead** (Brandon, 1 Dec 2026: "i might want to do more than 7 days of lessons to
  bank a few extra cards").
- **The load on his subscription is not a limit to design around now** (Brandon, 1 Dec 2026: "if i'm on an account
  where i'm not close to hitting my limit any work i can get done on quark is gravy").
- **The approval stays once a week, for the whole week;** the tap is a guardian's.
- **The roles stay as the proof left them:** separate sessions for lessons, layers and cards, a fresh fact-checker,
  the script as conductor. A lesson is checked by `lesson-check.md`; its layers by `ideas.md`'s own rule.
- **The page's flag and gate settings are for the command's runs.** What the app's own Saturday writing and Sunday
  build run on is not changed here.
- **One voice** (the plugin's page). What Code finds goes in the report under *Found, not built* and nowhere else.

## Not in this job

- **What the author is given:** a plan for each boy, and what the boys have done. Brandon, 1 Dec 2026: "a long term
  plan is not an order of lessons … a plan is based on; some experimental lessons to the children, and how they
  respond". Its own conversation, then its own slices. This job moves today's engine as it is.
- **Running the command from the page.** It is run in PowerShell or Claude Code, as Brandon said.
- **The gate, the item flag and the judge tuned from tables,** and the app's own calls set from a page. The next
  project.
- **The parents' side redesigned.** This job adds one page and a link to it, and rearranges nothing else.
- **The connector,** a lesson's fix round in a fresh session, a shorter weekly read.

## Read first

1. `docs/reports/2026-12-01-author-proof.md`, whole.
2. `docs/04-curation-engine.md`: "How a Claude session writes a day", "How the app writes its short lessons", "How the
   Sunday build is built", "How a week goes live", "How the models and costs page is built".
3. `scripts/author.mts`, `scripts/author-session.ts`, `author-settings.json`; `scripts/week-build.mts` and
   `scripts/lessons-write.mts` for a live twin and a planned stop's printout.
4. `app/parent/page.tsx`, `app/parent/models/page.tsx`, `app/parent/actions.ts`, `lib/audit.ts`,
   `lib/boat-setting.ts` (a setting a guardian saves from a page).
5. `core/curation/cron.ts`, `cron-job.ts`, `sunday-line.ts`, `lessons-line.ts`; `vercel.json`.
6. `docs/reports/2026-11-30-release.md`: what a live command's planned stop looked like.

## Records to update at the end

`docs/04-curation-engine.md` ("How a Claude session writes a day", a section for the page, and *Decided:* for each
line above), `docs/08-open-questions.md`, `CLAUDE.md` *Where we are*, `docs/board.md`, the report
(`docs/reports/<date>-author-live.md`). `/wwc:release`.
