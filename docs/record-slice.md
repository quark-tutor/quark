# Brief: the record of what the boys have had, and how they answered

**Phase 3 work on `phase-4-wonder-wall`.** Drafted 2 December 2026 in the chat, 05:15. Board row: "The record of what
the boys have had and how they answered", at *next*, under the project *The family's own Claude writes the week* (put
there by the chat on Brandon's word, 2 Dec 2026: "yes please" to "Would you like me to write the brief for the record
next?"). The board and this brief are in the folder uncommitted: on go Code commits them with the row at *building*.

**Status: ready.**

**Size:** a slice. Nothing in it changes what the lesson writer does or what the boys see. What it costs if it is
later: the writer goes on choosing with no knowledge of what a boy did with a lesson.

## Why

Quark records every answer a boy gives: his words, the verdict and its reason, the hints he had seen, the seconds he
took. Nothing reads it. The day-one schema has tables for the loop (observations of a child, mastery, a review
schedule) and nothing writes to them. Brandon, 1 Dec 2026:

- "Is there even a feedback mechanism from what the kids have been doing?"
- "we want to give the lesson writer a vision, access to an agenda which it can use for inspiration, and access to
  what topics the children have already covered and how their responses were."
- on whether the writer sees the boys' own words: "yes, he should see what the boys said".
- "a plan is based on; some experimental lessons to the children, and how they respond."

The agenda is on live (`docs/reports/2026-12-01-agenda.md`). This is the second of the three slices: the record. The
third gives the writer the vision, the agenda and the record.

## What is true when this is done

1. **Every lesson the boys have had is tied to the agenda where it fits.** Claude sessions on the subscription read
   each lesson and name the agenda entry or entries it belongs to, or say that none fits. A lesson off the agenda is
   kept as that, never forced onto an entry. A fresh session checks the ties. A lesson written from now on is tied
   the same way, the next time the record is built.
2. **For each boy and each lesson he has had, the record says what happened,** from what Quark already holds: whether
   he answered at all; how far down the four layers he went; where he was right at the first try; where he needed
   hints, and how many; where the hints ran out and he was sent to a person; how long he took; and his own words.
   Where Quark cannot tell two things apart (a card he never opened and one he opened and left), the record says so
   and does not guess.
3. **For each boy, a short account in plain words,** written by a Claude session from those facts and checked by a
   fresh one against them: what he has had, by the agenda's domains and grades; where he goes deep and where he stops;
   what he gets at once and what he reaches for; anything his own words show. Every line of it points to the lessons
   it rests on, and it says nothing those lessons do not show. It is a description, never a grade, a score or a
   label for a child.
4. **A guardian can read all of it,** on a page on the parents' side: each boy's account; the agenda with what he has
   touched and what he has not; and each lesson with what he did and said. It is read only.
5. **It is built by a command Brandon runs when he chooses,** `npm run record` and its live twin, with every role's
   model and effort printed before a session starts, and his to set. It writes what the third slice's writer will be
   given into the work folder, and the ties and the accounts into the family's Quark.
6. **It is private to the family.** A boy's words, his name and anything said of him are in the family's Quark and in
   the work folder outside the repository, and nowhere else: not in the repository, a commit, a report or a log
   (rule 7; the repository is public). Reports give counts and keys.
7. **It is on live, and nothing reads it yet** but the page. The writer is unchanged in this job.

## What Code will meet (read by the chat, 1 Dec; check each)

- `attempts` holds one row for each answer: the child, the question, the answer as heard, `correct`, `verdict`
  (right, close, hint, not_yet, not_a_guess), `judged_by`, the judge's `reasoning`, `hints_used`, `seconds`,
  `created_at`. `rushed` and `input` are in the table; the chat found nothing that sets `rushed`.
- No row is written when a card is opened, read aloud or left. `sessions` holds a visit's start and last touch.
- `child_observations`, `mastery`, `review_schedule`, `skills`, `parent_notes`, `ask_log` and `experiments` are in the
  first migration and nothing reads or writes them.
- The agenda: `agendas` and `agenda_entries` (`core/agenda/`), keys like `4-hg-03`, set aside and marked by guardians.
- A lesson is a row of `plan_topics` (the library's, the app's under `app/`, a session's under `session/`, a thread's
  under its stretch). Its layers are `ideas`, its cards `cards`, the questions the boys answered hang from those.
  Nothing ties a lesson to an agenda entry.
- The trading boat keeps its own turns (`boat_turns`). Mathematics is not on the agenda.
- Test's children are invented and have few answers. `scripts/fixture.mts` writes invented data on test.
- `scripts/author-session.ts` and `scripts/agenda.mts` start sessions on the subscription with no person in them, in a
  folder outside the repository, and print every role's model and effort first.

## Stops

1. **After reading: the design, on one page,** with Code's recommended answer for each:
   - how a lesson is tied to the agenda: what the session is given, how many entries a lesson may name, what "none
     fits" needs, and where the tie is kept;
   - what counts as a lesson a boy has had, and how each fact in item 2 is worked out from the rows, with what cannot
     be told;
   - the account: what it may say and may not, how each line points to its lessons, how long it is, and how the fresh
     checker holds it to the facts;
   - whether any of the unused day-one tables is the right home for any of this, or new ones are;
   - the roles, and each one's model and effort with the reason (Brandon reviews these here);
   - the page: where it lives, what it is called, how it is reached, and what it shows;
   - what is given to a session about a child, and how a child's words are kept out of the repository and its logs;
   - how it is tried on test, where the children are invented;
   - what the job will spend on the API, if anything, against the $25 line;
   - what stop 2 reads on live and where it writes; what the release runs on live, and what each must print.
   Anything the records and this brief cannot settle comes with its recommended answer; "go" takes them all.
2. **First touch: the record of the real boys, read from live, written nowhere but the work folder.** Guards a read of
   the boys' own words on live and their going to Claude sessions on Brandon's subscription. The report says what will
   run, what it reads and that it writes nothing to live. On Brandon's go, Code builds the record from live and writes
   it as a file in the work folder, which is not committed. Brandon reads it and says whether it is true of his boys,
   and whether it is what he would hand the writer. Before the page is polished and before anything is kept.
3. **Your look, on test: the page.** Checks direction: that the page is where a parent would read this. Code takes
   every check with a known answer itself (each fact against invented answers whose outcome is known, a lesson with
   no fit kept as that, an account's every line pointing to a lesson that shows it, a planted false line caught by the
   checker, nothing of a child in the repository). Brandon's look, under ten minutes:
   - the page on test: can you find what a child has had, what he did with it, and what he said?
   - is the account written the way you would want a boy of yours described?
   Each ends Pass □ Fail □ — if fail, what you saw. Then `/wwc:release`.
4. **The release.** Guards a migration on live, the push to `main`, and the ties and accounts written into live's
   database. The report says what will run, what it touches and what each command must print. On Brandon's go, Code
   runs each, checks it against the report, and stops as an emergency on anything different (the standing rule of 30
   November). No lesson, card or day is written.

## Decided already (do not reopen)

- **The writer will see what the boys have had, how they answered, and their own words** (Brandon, 1 Dec 2026, quoted
  above). This job makes that record; the third slice hands it over.
- **Private to the family,** as the agenda is (Brandon, 1 Dec 2026: "3 private").
- **A command Brandon runs when he chooses,** never a schedule or a hook, with every role's model and effort his.
- **A description, not a judgment of a child.** No score, no grade, no label, no comparison of one boy with the other
  as better or worse.
- **Mathematics and the trading boat are left out.** The record is for the lesson writer.
- **One voice** (the plugin's page). What Code finds goes in the report under *Found, not built* and nowhere else,
  saying of each what breaks and for whom.

## Not in this job

- **The writer given the vision, the agenda and the record,** and its note on each lesson. The next slice.
- **Recording more than Quark records now:** a card opened and left, "Read it to me", a recording played, whether a
  handoff happened at the table. Each is its own decision.
- **Anything a parent writes about a lesson or a boy.**
- **Asking an idea again later,** mastery, or anything that changes what a boy is shown.

## Read first

1. `docs/reports/2026-12-01-agenda.md` and `docs/agenda-slice.md`: the agenda, its keys, its page, and how its text is
   kept out of the repository.
2. `supabase/migrations/20261010000000_initial_schema.sql` (the child, plan, idea, card, question, attempt and session
   tables, and the unused ones), `20261029000000_attempt_verdict.sql`.
3. `core/wall/answer.ts`, `flow.ts`, `judge.ts`, `lib/wall.ts`: what is written when a boy answers, and what a
   verdict means.
4. `core/agenda/`, `scripts/agenda.mts`, `scripts/author-session.ts`, `app/parent/agenda/`.
5. `CLAUDE.md`, rule 7 and *Children are never named*.

## Records to update at the end

`docs/04-curation-engine.md` (a *How the record is built* section, and *Decided:* for each line above),
`docs/07-safety-and-privacy.md` where it says what is kept about a child and who reads it, `docs/08-open-questions.md`,
`CLAUDE.md` *Where we are*, `docs/board.md`, the report (`docs/reports/<date>-record.md`). `/wwc:release`.
