# Brief: an agenda the lesson writer can draw on

**Phase 3 work on `phase-4-wonder-wall`.** Drafted 1 December 2026 in the chat, 20:30. Board row: "An agenda the lesson
writer can draw on", at *next*, under the project *The family's own Claude writes the week* (put there by the chat on
Brandon's word, 1 Dec 2026: "Yes" to "Shall I write the brief for slice one?"). The board, this brief and two bug lines
in docs/08 are in the folder uncommitted: on go Code commits them with the row at *building*.

**Status: ready.**

**Size:** a slice. Nothing in it changes what the lesson writer does or what the boys see: it makes the agenda and the
place the parents edit it. What it costs if it is later: the writer goes on choosing with no agenda.

## Why

Quark's writer chooses each lesson with two rules, no idea repeated and lean on what earlier lessons covered. The
vision page (docs/01) says what the tutor is for, and docs/02 draws a long-term plan feeding the engine, but neither
reaches an agent, and the plan is a name and a link. Brandon, 1 Dec 2026:

- "we do already have a vision, it's just not being handed to our agents."
- "we want to give the lesson writer a vision, access to an agenda which it can use for inspiration, and access to
  what topics the children have already covered and how their responses were. I think we should avoid telling the
  lesson writer to follow a curriculum directly. It should have autonomy to choose lessons but have the curriculum as
  input".
- of the Core Knowledge Foundation: "they have a lot of good, free, age appropriate educational items".
- of the agenda: "It's really a distillation of the curricula to what is useful for our card maker."

Three slices follow from that: the agenda (this job), the record of what the boys have had and how they responded, and
the writer given all three. This is the first.

## What is true when this is done

1. **The family has an agenda.** About 200 entries, distilled from the Core Knowledge Sequence (2023) for grades 2 to
   6, in five domains: history and geography, science, visual arts, music, and literature (stories, poems, sayings).
   Mathematics is left out: it lives in the games.
2. **An entry is a unit, not a lesson and not a card.** For example "Ancient Greece", "The water cycle". Each holds:
   its name; its grade and domain; one or two lines on what it is for and why it matters, kept close to the
   Sequence's own account; what it builds on (earlier entries, by name); and what it is good for practising (from a
   short list of ways of thinking, proposed at stop 1); and where in the Sequence it comes from.
3. **It is drafted by Claude sessions on the subscription and checked by a fresh one,** with the machinery the author
   command has: every model and effort printed before a session starts, and Brandon's to set. The checker reads each
   grade and domain's entries against the Sequence's own pages and names any entry that says what the Sequence does
   not, and any unit of the Sequence that has no entry.
4. **It is private to the family.** It is kept in the family's own Quark and in the work folder outside the
   repository. No entry's text, and nothing copied from the Sequence, is in the repository, a commit, a report or a
   log (the repository is public; the Foundation's materials are NonCommercial and ShareAlike). Tests use invented
   entries.
5. **A guardian can read it and make it theirs,** on a page on the parents' side: the entries by grade and domain; an
   entry set aside, and brought back; an entry marked as one that matters most; an entry of the family's own added
   (Hawaiʻi, anything else); an entry's lines changed. Every guardian has equal say, and each change is in the audit
   log. The page says where the agenda came from, with the Foundation's own attribution line.
6. **It is on live, and nothing reads it yet.** The writer is unchanged in this job.

## Before the job (Brandon's hands)

- Download the free PDF of *The Core Knowledge Sequence: Content and Skill Guidelines for Preschool–Grade 8* (2023)
  from coreknowledge.org, and save it as `C:\Users\BrandonReisen\quark-author\sources\core-knowledge-sequence.pdf`.
  It stays outside the repository.

## What Code will meet (read by the chat, 1 Dec; check each)

- The Foundation's terms (coreknowledge.org, *Terms of Use*): materials are under CC BY-NC-SA 4.0 "where expressly
  identified as covered by that license", with an attribution line to use. Whether the Sequence PDF itself is so
  marked is to be read from the PDF's own first pages. docs/10 (October) says its topic order may be followed and its
  text not bundled. The chat is not a lawyer and neither is Code: the report says what the PDF states and stops there.
- `scripts/author-session.ts` starts a Claude Code session with no person in it, in its own folder outside the
  repository, with only the tools named; `scripts/author.mts` and `core/curation/author.ts` hold the roles, their
  settings and the printout. A session can be given files to read; a PDF this size is read a part at a time.
- `/parent/writing` and `author_settings` (1 Dec) show how a page for guardians saves a family's own settings, with
  the audit log, and how a command reads them from the Quark it is pointed at.
- The library's lessons carry subjects and slots, not grades or units (`plan/short-lessons.yaml`, `lib/plan.ts`).
  Nothing ties a lesson to a unit yet; that is the next slice.

## Stops

1. **After reading: the design, on one page,** with Code's recommended answer for each:
   - what the PDF says of its own licence, and what follows for a family's private use;
   - how the Sequence is cut for the sessions (by grade and domain), how many sessions, and each role's model and
     effort with the reason (Brandon reviews these here);
   - an entry's fields as they will be kept, and the short list of ways of thinking an entry can name;
   - what a unit is where the Sequence's grain differs between domains (a history unit, a list of poems, a list of
     paintings), with one worked example from each domain, described and not copied into the report;
   - where the agenda is kept, the migration, and how it is kept out of the repository and its logs;
   - the page: where it lives, what it is called, how it is reached, and what a guardian can do on it;
   - what the job will spend on the API, if anything, against the $25 line;
   - what the release runs on live, and what each command must print (stop 4).
   Anything the records and this brief cannot settle comes with its recommended answer; "go" takes them all.
2. **First touch: one grade of one domain, on the page, on test.** Before the other grades are drafted. Brandon reads
   it beside the Sequence's own pages and says whether this is the distillation he meant: the right grain, the right
   lines, enough to be useful to a card maker.
3. **Your look, on test: the whole agenda.** Checks direction: that the agenda is one Brandon would hand to the writer.
   Code takes every check with a known answer itself (the count by grade and domain, every unit of the Sequence with
   an entry or a reason, the checker's findings, an entry set aside and brought back, an entry added, a change in the
   audit log, nothing of the agenda in the repository). Brandon's look, under ten minutes:
   - read two grade-and-domain groups of his choosing: are these entries ones you would want the writer to draw on?
   - set one aside, mark one, add one of your own: is the page the place to make it yours?
   Each ends Pass □ Fail □ — if fail, what you saw. Then `/wwc:release`.
4. **The release.** Guards a migration on live, the push to `main`, and the agenda written into live's database. The
   report says what will run, what it touches and what each command must print. On Brandon's go, Code runs each,
   checks it against the report, and stops as an emergency on anything different (the standing rule of 30 November).
   No lesson, card or day is written.

## Decided already (do not reopen)

- **The writer keeps its autonomy.** The agenda is an input to draw on, never an order to follow, and nothing in Quark
  enforces a sequence or a quota (Brandon, 1 Dec 2026, quoted above).
- **Grades 2 to 6** (Brandon, 1 Dec 2026: "2 to 6 is fine for now"), and the five domains above.
- **Private to the family** (Brandon, 1 Dec 2026: "3 private").
- **The source is the Core Knowledge Sequence** (Brandon, 1 Dec 2026).
- **Brandon reviews it; he talks to June himself** (1 Dec 2026: "I will talk to her, I'm fine to review without her
  direct input").
- **He controls every role's model and effort,** printed before any session starts.
- **One voice** (the plugin's page). What Code finds goes in the report under *Found, not built* and nowhere else.

## Not in this job

- **The record:** each lesson the boys have had tied to an entry, and how each boy responded, his own words included
  (Brandon, 1 Dec 2026: "yes, he should see what the boys said"). The next slice.
- **The writer given the vision, the agenda and the record,** and its note on each lesson (what it is for, why now,
  which entry), shown on the week page. The slice after.
- **Another family's agenda,** or one shared between families.
- **The Foundation's teaching materials** (its history, science, arts and language units). The Sequence alone here.

## Read first

1. `docs/01-vision.md`, `docs/02-how-it-works.md`, `docs/05-resources.md`, `docs/10-prior-art.md` (*Content modules by
   license*, *What this means for us*).
2. `docs/reports/2026-12-01-author-proof.md` and `docs/reports/2026-12-01-author-live.md`: the sessions, the roles, the
   page and its settings.
3. `scripts/author-session.ts`, `scripts/author.mts`, `core/curation/author.ts`, `author-system.ts`;
   `app/parent/writing/`, `core/curation/writing.ts`, `lib/audit.ts`.
4. `core/prompts/lesson-ideas.md`: what the writer is told today when it chooses, which is what the agenda will sit
   beside.

## Records to update at the end

`docs/04-curation-engine.md` (a *How the agenda is built* section, and *Decided:* for each line above),
`docs/02-how-it-works.md` where it says what the long-term plan is, `docs/08-open-questions.md`, `CLAUDE.md` *Where we
are*, `docs/board.md`, the report (`docs/reports/<date>-agenda.md`). `/wwc:release`.
