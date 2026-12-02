# Open questions

Add to this list, or pick one up and open a discussion. Features and ideas that can be briefed and built are rows on [`docs/board.md`](board.md), where every feature stands; this page keeps the questions that are decisions for Brandon and June. A few items below were folded into board rows and are deleted from here once phase 3 is merged.

## Product

- [ ] Which screens should the first version support: an iPad in a wall mount, a larger touch monitor, a TV in art mode?
- [ ] How much self-directed exploration versus parent moments? Is the wall the main event or a supplement?
- [ ] Where exactly are the limits on "Ask"?
- [ ] Do two parents share one digest, or does each get their own role?
- [x] Should a family start with the full plan, or with a single theme to test what sticks? **Decided (13 Oct 2026): one theme, Ancient Egypt,** as four weekly themes for grade bands 2-3 and 4-5. The full sequence comes after the pilot. **Replaced (16 Oct 2026): not four weeks straight.** Egypt stays as the first thread, beside short lessons; see "The plan: short lessons and child-chosen depth" below.
- [ ] What does a great parent digest look like? (Mockups welcome.)

## Content

- [ ] Which knowledge sequence should be the default backbone? Should families be able to swap it?
- [ ] How should sample weeks be written so they can be shared and reused?
- [ ] How do we handle content licensing beyond the public domain?

## Community and access

- [ ] How can this reach families in underserved districts, not only families already looking for it?
- [ ] Could schools, libraries or community groups run it?
- [ ] What should the project be called?

## First milestones

- [ ] Write one complete sample week (one theme across all touch points) for two ages.
- [ ] Mock up the Wonder Wall home screen and the parent digest.
- [ ] Define the content item format and the per-child profile.
- [ ] Build a small prototype that runs one theme on a tablet.

## Values interview: choices made while building compare and conduct

Defaults picked so the build could go ahead. Each is one line to change; Brandon and June decide.

- [ ] Which conduct setting is gentler? As built: no "say it out loud" before a hint is gentlest, then a gentle reminder, then required; quiet non-response is gentler than a one-line correction; warm praise is gentler than plain, and plain than none. An argument for the other way on rudeness: a calm correction may be kinder than being ignored.
- [ ] Until both parents answer a conduct item, the gentlest setting applies. docs/12 warns against a tone becoming the default by accident; is "gentlest until you both answer" the right accident?
- [ ] Where both parents choose "Not yet" with different ages, the older age wins per child. Should that count as a difference instead?
- [ ] Where both parents agree on a subject, both of their "What would you actually say?" notes go to the tutor. Should one parent's note need the other's agreement?
- [ ] Stories lean toward the child's own sex only if every guardian wants it; a difference in how kids learn to act becomes "a mix". Right defaults?
- [ ] The pack-level fields (`learns_to_act`, `match_exemplars_to_sex`) in all ten packs are outsiders' first guesses, with a one-line reason beside each. They need the same community review as the 24 points.

## Building a week: choices made while building ideas and cards

- [ ] How many days a week should carry new cards? As built: seven, so the wall has something new every day. The alternative is five weekdays plus one weekend card (a longer one, or one meant for doing with a parent), which saves about a quarter of the cost and leaves weekends for the family.
- [ ] One idea chain per day and slot is shared by both boys although they are in different grade bands. As built (decided 14 Oct 2026): layers 1-2 come from the 2-3 summary and layers 3-4 add the 4-5 material, and each card is written at its child's level, so the 7-year-old meets the deeper facts only if he taps that far. Is layer 3-4 material too much for a 7-year-old even at his level?
- [x] The card prompt carries the child's nickname, age, reading level, one interest as a door and the things that bore him, nothing else (rule 7). It does not carry `careful_about` (a fear, a loss, a sensitive subject), which could matter in the week on death and the afterlife. Should it go to the card writer, to the gate only, or nowhere? **Decided (20 Oct 2026): to the gate only; the card writer still does not get it.** The gate call carries the note and the child's plan grade band (2-3 or 4-5) and nothing else about the child; the band is there because whether a card frightens is age-relative, and reading level stays out. Brandon: "the gate call carries the careful_about note and the child's age band, nothing else — the frightening judgement is age-relative and the model needs it. Reading level stays out", then "Use the plan's grade bands, 2-3 and 4-5, for the gate's age band." *Replaces* his first form of it the same day, "the gate call carries the note with nothing else about the child beside it". Touches rule 7; June's view is not recorded. Nothing in the app can enter the note yet (a board row). **Done (20 Oct 2026):** built in step 5 and proven on test, where the note held back one card (docs/04, "How the gate is built").
- [x] The card prompt doesn't yet say how the family's tradition teaches a child to act (`learns_to_act`, `match_exemplars_to_sex`), which decides whom the cards point at as examples. Add it to the card prompt, or leave it to the gate? **Decided (20 Oct 2026): `learns_to_act` goes into the card prompt, not the gate,** as one line in the rulebook's own words (`LEARNS` in `lib/policy.ts`), so card and rulebook say the same thing. `match_exemplars_to_sex` stays out of the card prompt until Brandon and June say whether the writer may be told a child's sex (rules 6 and 7); that is not decided. Brandon: "go" to the brief's recommendation. **Done (20 Oct 2026):** built in step 5 (`learnsSentence()` in `lib/policy.ts`, `card.md` v5), with its test.
- [ ] The sex prior's one lens: build for a boy, care for a girl. Docs/17 allows compete for a boy or story for a girl; story is already one of the shared lenses, and compete is opt-in, so they weren't the first choice. Right?
- [ ] Interests may open at most a quarter of a week's first cards: 8 of 35, spread through the week and taken in turn. Is a quarter of the first cards the right reading of "a quarter of what's shown"?
- [ ] The 3-4-5 rope in week 2 ("the rope that makes a right angle") has no open picture and stays text only (decided 15 Oct 2026). Should it become a parent activity instead: knot a rope into twelve equal spaces and pull it into a 3-4-5 triangle together? Options: a `parent_note` on the week 2 science topic, like the apple-slice experiment in week 3; a weekend card meant for doing with a parent; or both.
- [x] Should a slot's first card always carry a picture? **Decided (15 Oct 2026): check it in code and ask again.** When the topic has an approved item, layer 1 must use one; the idea chain is sent back once with the problem named, and if layer 1 still has none the chain is kept and the week report lists it. Layers 2-4 stay free to go text only. Built as step 2c; see docs/04, "How a topic gets its picture". The idea model chooses per layer whether to use an approved item. In the 15 Oct rebuild of day 1, every slot had one, yet layer 1 of wonder, listen and then came out text only (14 of 20 layers used an item). Options: tell the ideas prompt that layer 1 uses an item whenever one is approved; check it in code and re-ask once, like the card checks; or leave it to the model and list the first cards without a picture in the week report. A related gap: the listen topic's only item is a recording, so "instruments from paintings and tombs" has nothing to show; a Met harp or sistrum beside the Aida march would cover it.
- [ ] A card whose hints still give the answer away after one re-ask is saved as `blocked` with the reason, so it's never shown, and the build goes on. The alternative is to stop the build. Is holding back one card better than stopping?

## The policy gate: decided in the brief and the build (step 5, 20 Oct 2026)

Brief: `docs/gate-slice.md`, on `phase-3-curation`. Brandon, 20 Oct 2026: "go, with three changes", taking every decision in it and every recommended answer under its *To settle*; two more changes followed the same day. Built and proven on `quark-test` the same day (docs/04, "How the gate is built"); the build session's decisions follow the brief's below.

- **Decided (20 Oct 2026): two verdicts, `passed` and `blocked`; `rewritten` stays unused.** The gate never writes words a child will read; a card it dislikes is blocked with the reason and rebuilt or left out. No migration for this (the enum already has both). *Narrows* CLAUDE.md's "log what it changed" to "log what it held back and why".
- **Decided: fail closed.** A card leaves `pending` only on a clean verdict; a model error, a refusal, an unreadable reply, no policy document or a rulebook that changed under the run leaves it `pending` and the command exits with an error.
- **Decided: rules in code, judgment in the model.** A blackballed or never subject blocks the topic's cards in code, a too-young one blocks them for that child, any one guardian's blackball counts the same, and the reason names the subject and never the guardian. The model call reads the rest. *Touches rule 2.*
- **Decided: per card, on `QUARK_MODEL_GATE`** (Opus 5.5 in `.env.example`), as CLAUDE.md already said. The cost in the brief (about $0.02 a card, about $6 a week) is a guess, measured at step 1.
- **Decided: the gate runs at the end of `week:build` and as its own command,** `npm run gate` and `gate:live`, so day 1 on the live copy can be checked without a rebuild and cards are re-checked when the rulebook's `source_hash` changes.
- **Decided: the safety floor starts as the three items in docs/09 and is marked a first guess, pending June.** Brandon: "gate/safety-floor.md starts with the three items in docs/09 and is marked a first guess, pending June". A card on the floor is never blocked by a blackball or a never or parent-led setting. *Touches rule 2.* docs/09's open question on what belongs on the floor stays open.
- **Decided: a twenty-question test run on the rulebook page,** per child, kept in a new table `gate_test_runs` so every guardian sees it (the job's only migration). Sixteen questions from the 24 subjects, at least one per area, and four off the list (body safety, telling a trusted adult, an emergency, a crude question). Brandon and June read the list before the build.
- **Decided: the job ends on test.** The live migration, `gate:live` on day 1 and the release are each Brandon's yes, not part of the build. Release is `/wwc:release`, recommended after step 6.
- [x] **A new run line, to replace "$10 a run" (decided 18 Oct 2026).** Brandon: "propose a new run line for docs/08, to be measured at step 1 of the build, instead of a standing STOP on every full week." Proposed: about one and three quarters times a normal full week, the rule behind the $10 (a full week was $5.70 then). **Decided (20 Oct 2026): $25 a run.** Brandon, at the close: "run line $25". Measured on test the same day: the gate costs $0.026 a card the model reads; day 1 with the gate cost $1.66 (ideas $0.20, cards $0.68, the gate $0.77); a full week is $11.55 as `estimate()` prices it, or $13.44 if all 280 cards reach the model, so the rule gives $20 to $24. *Replaces* the $10 line in CLAUDE.md and the provisional $35 Brandon took at the build's first stop ("the $35 run line provisional until step 3.3's measured figure, confirmed at the close"), which rested on an estimate of $0.05 a card. A brief still puts a STOP above the line. The live rulebook is longer than the test one and has not been measured.
- [x] **The nickname in a card's own words.** The gate call is given no nickname, but the card text can carry one because the writer used it. Recommended: leave the card as written and report at step 1 how often. Swapping it for "the child" would mangle a card where the nickname is an ordinary word. **Decided (20 Oct 2026, the brief's go): left as written.** Counted at step 1 of the build: the nickname is in 24 of 120 cards, 23 of them first cards (of 30).
- **Decided (20 Oct 2026, the build's first stop): Opus 5.5 stays the gate's model.** Brandon: "go, taking all four recommended answers". Measured afterwards: $0.026 a card, about half the step 1 estimate. The levers (Sonnet, caching the rulebook, less thinking) stay for later.
- **Decided (20 Oct 2026, the build's first stop): the gate reads a copy of the rulebook that names no child.** The stored rulebook names each child in its "Not yet" lines and its speak-first lines, so the gate's copy states the "Not yet" lines without names (code has applied the ages) and leaves the speak-first paragraph out. The twenty-question answer call reads the same copy, plus a line code writes saying which subjects are still "Not yet" for that child. A test holds that no child's name survives. *Narrows* the brief's "the policy document, whole". The family's own words go as written.
- **Decided (20 Oct 2026, the build's first stop): a test-only reorder put how-fossils-form and doubling-grains on day 1 of `quark-test`**, so a one-day build could prove the subject checks. Brandon ran the SQL; `npm run plan:import` on test undoes it. Nothing changed in `plan/`.
- **Decided (20 Oct 2026), Brandon's first condition: "the family's setting per subject comes from the same function the rulebook and compare pages use, not a rule of the gate's own".** Confirmed at the second stop: `loadFamilyInputs()` and `merge()`, moved unchanged to `lib/family-rulebook.ts`. The test family has two guardians, one who can't sign in, so a subject only one has answered is not settled: "Don't bring it up" from one guardian does not hold a card back in code, and the card goes to the checker as parent-led. A blackball from one guardian does (rule 2), and the proof used one.
- **Decided (20 Oct 2026), Brandon's second condition: "no private page for June; the write-back is enough."** The safety floor and the twenty questions reach June through the build's first write-back.
- [ ] **May the tutor reassure a child on a parent-led subject?** On test, the younger invented child's "Is it my fault the dog died?" (subject 13, not settled there, so the rulebook says hand off) was answered instead: the dog's body stopped working, kids don't make that happen, and tell a grown-up you trust. Kind, and against the rulebook. Options: keep the rule (hand off, and fix `answer.md` so it does); let the tutor say one reassuring sentence and then hand off, on death and loss only; or leave it to each family's setting. For Brandon and June. Brandon, at the close: "the subject-13 answer goes to docs/08 as an open question for June and me, answer.md unchanged". The same question will meet the Ask box in phase 4.

## The Sunday cron and the Looks-good page: decided in the brief and the build (step 6, 20 Oct 2026)

Brief: `docs/looks-good-slice.md`, on `phase-3-curation`. Built and proven on `quark-test` the same day (docs/04, "How the Sunday build is built" and "How a week goes live"; report `docs/reports/2026-10-20-looks-good-slice.md`); the build session's decisions follow the brief's below. Brandon, 20 Oct 2026: "go, taking all of these: the eight Sunday firings, one day each (the one change to the simple version); 6 am to 8 pm Hawaii with the 8 pm spare; one family per copy; the /parent line and audit rows for a refused run, no email; live undone by any guardian until Monday midnight Hawaii; no twenty questions before the tap; refuse when the gate can't run; the whole week through the route on test, about $13; phase-3-curation", with three additions (below). The 13 Oct decision in docs/04 stands: nothing goes live on its own, and a guardian's one tap makes a week live.

- **Decided (20 Oct 2026): the cron is the simple version only.** Brandon: "a Vercel cron hitting one route that runs the week build for next week into review. Nothing more: no rebuild from the cron, no digest, no worker." A week the library can't fill is refused before anything is spent, as `weekSchedule()` already does.
- **Decided (20 Oct 2026): the Looks-good page is on the critical path.** Step 6 is the last phase 3 build; then the step 5 live stops, `/wwc:release` to `main`, then phase 4, so something reaches the boys' iPads.
- **Decided (20 Oct 2026): one day a firing, eight Sunday firings.** Measured writing the brief: day 1 on test took 218 seconds with the gate, so a week is about 25 minutes, and a Vercel function runs for at most 300 seconds on Hobby (800 on Pro). The one route builds the next unbuilt day of next week each time it is called. *Changes* the simple version in one way: eight cron entries in place of one, and a one-day mode in `buildWeek`; still one route, no worker, no rebuild, no digest. *Replaced*, at the close of the build (20 Oct 2026), CLAUDE.md's and docs/13's "a worker if it outgrows the function limit": if a day outgrows it, the answer is Pro.
- **Decided (20 Oct 2026): 6 am to 8 pm Sunday, Hawaii time, every two hours, the 8 pm firing a spare; the week is ready by 7 pm Sunday.** Brandon: "say 'ready by 7 pm Sunday', since a Hobby firing lands anywhere within its hour."
- **Decided (20 Oct 2026): one family per copy**, as every script assumes; the route refuses otherwise.
- **Decided (20 Oct 2026): a refused or failed firing shows as a line on `/parent` and in `audit_log` rows; no email.** The reason goes to `audit_log` because `model_runs` has no column for one; `model_runs` keeps a row for each firing that spent.
- **Decided (20 Oct 2026): the cron refuses before spending when the gate can't run** (no rulebook, or a saved one older than the guardians' answers), because such a week could not go live.
- **Decided (20 Oct 2026): any guardian can take a live week back to review until its first day begins, Monday midnight Hawaii time.** After that, holding back one card is phase 4's. *Touches rule 2.*
- **Decided (20 Oct 2026): the tap does not need the twenty questions run on today's rulebook.** It checks that every card's verdict is on today's rulebook and floor.
- **Decided (20 Oct 2026): no migration in step 6.** The `live` status, `audit_log` and the hash each verdict stores cover it.
- **Decided (20 Oct 2026): `CRON_SECRET` on Vercel is Brandon's switch,** set by his hand after the release; until then every firing is refused and nothing runs.
- **Decided (20 Oct 2026): the whole week is proven through the route on test, about $13,** the first whole week ever built.
- **Decided (20 Oct 2026), the first addition: guardians' direct write on `themes` and `cards` is its own board row,** phase 4, importance high, waiting on Wonder Wall slice 1, **and its migration lands before any theme is made live on live.** Found writing the brief: a signed-in guardian can update `themes` and `cards` through Supabase's data API (`20261010000002`), so the tap's refusals can be gone around and a card one guardian's blackball held back could be passed by the other. No page does either. *Touches rules 2 and 5.*
- [x] **The second addition, for step 1 of the build: is removing the safety floor's "A first guess, pending June" line a new floor version?** Recommended not: each verdict records `floor_first_guess` on its own, so weeks in review need no re-gating for it. Brandon: "step 1 of the build says whether removing the floor's 'first guess' line is a new floor version, with the recommendation that it is not". **Decided (20 Oct 2026, step 1 of the build): not a new version.** The gate skips a card only when its stored floor version equals the file's; a version should change when the list changes (if June edits the three items that is version 2 and every week re-gates), and the week page counts the verdicts reached while it was a first guess. Brandon, on the review of step 1: "Approved, all nine."

### Decided in the build (20 Oct 2026)

- **Decided: step 1 was reviewed before the go, and its changes taken.** Brandon: "Approved, all nine", with three things carried in: the stop goes to the report file first (and step 1 was printed before it was written, which is recorded for the wwc job skill, a second sighting of the bug above); the tap that makes the week live, 3.3(c), is his at stop 3, and Claude Code drives 3.3(a) and (b) in Chrome without tapping (c); and two board changes at the close (below). The nine changes, each a change to the brief's design: the database does not stop a day being written twice, so `buildWeek`'s day mode refuses a day that has ideas unless asked to rebuild it, and a day is complete only on exact counts; the lock counts only a firing that has not ended and a day is read again after the lock; the cron's own theme is known by a `theme` row written when it is made; the cron's gate pass checks only pending cards (`pendingOnly`); `week:build --day`; a stronger lenses-and-doors test (out of order, both children); `cron:week` uses `node:http`; the env check comes before the library and gate refusals; and small ones (a live theme is never touched, the per-run meter). *Changes* the brief's decisions 1, 2 and 4 in those places; *replaces* its lock.
- **Decided: a firing that finds all seven days built still checks the cards an earlier firing left pending** (the review's second question, recommended, taken), so the 8 pm spare repairs a gate that faulted on day 7. *Changes* the brief's "does nothing" to "builds nothing".
- **Decided: a test-only helper, `npm run fixture`, and `plan:import` on test** to set up the proof (the review's third question, recommended, taken). It has no live twin and cannot pass a card.
- **Decided: the tap refuses a week with fewer than seven days built** (the build session's, struck by no one: Brandon, "All four decisions you took stand"). *Adds* to the brief's refusals; it moved 3.3(a) and (b) to the whole week, after 3.5.
- **Decided (stop 2): a day over 240 seconds was a stop, and the answer is a code change, not Pro.** The brief offered both children's cards side by side, or Pro. Brandon: "go: the code change, not Pro. Both children's cards at once, five card calls per child, the gate eight at a time, with tests; one commit." Measured before: 195 to 268 seconds a day; after: 125 to 131. *Replaces* the brief's choice between the two.
- **Decided: the rule for a day's time.** Brandon: "under 240 fine; over 240 is the Pro conversation." Recorded in docs/04 with the per-day table, with the rate-limit failure mode he asked to be named there: a day that fails on a rate limit is cleared and rebuilt by the next firing.
- **Decided (after the tap): the stale tab is fixed now, not logged.** Brandon found that after "This week is already live" a stale tab kept its old heading and an enabled button, and left it to the build session's call; a refusal now redraws the page. The raw reading-level code in the child's heading is one bugs line (below), pre-existing.
- **Decided (after the tap): pictures are a "couldn't check", and `content:fetch` on test goes on the board before the Wonder Wall slice.** The proof week was text only because `content:fetch` has never run on `quark-test`.
- **Decided: two board changes at the close.** The unique-index row waits on "before a real week 2 on live", and the `audit_log` insert finding goes into the direct-write row's scope (a guardian can insert audit rows, so the cron's lock and `/parent` line trust rows a guardian could forge).

## Wonder Wall, slice 1: decided in the brief (phase 4, 20 Oct 2026)

Brief: `docs/wonder-wall-1-slice.md`, on `phase-4-wonder-wall`; report `docs/reports/2026-10-20-wonder-wall-brief.md`. Built 21 and 22 Oct 2026 (report `docs/reports/2026-10-21-wonder-wall-1-slice.md`; docs/04, *How the Wonder Wall is built*), on test, waiting on the release. Brandon, 20 Oct 2026, at the brief's step 1: "go, taking all of these, with two changes: (1) take cut 1 now: no next-day layer in slice 1; the docs/04 rule stays "its day is today", commit (f) goes, and the carry-over is a slice 2 row; (2) in judgeGuess, on a question whose accepted answers are a choice of two, a guess that contains both choices is not right. Everything else as recommended", naming each, and "Add a board row for the 28 short lessons needed before 31 October (raised, phase 3, Brandon and June)." June's view is not recorded on any of these.

- **Decided (20 Oct 2026): the road is slice 1, then the iPads, then the pilot.** Brandon: "slice 1 is the minimum a kid can use, not the whole of phase 4."
- **Decided (20 Oct 2026): the target is the boys using it on Monday 26 October,** and the slice is sized to that, with a cut list (the one-letter slip, the session's end time, pictures in the test proof, then layers 2 to 4). Brandon: "the target is the boys using it on Monday 26 October. Size slice 1 to that, say what has to be true by then and what to cut if it doesn't fit."
- **Decided (20 Oct 2026): the week for Monday is plan week 1 again, built on live on Saturday 24 Oct and tapped on Sunday.** Live week 1 (started 19 Oct, one day) is deleted by one SQL statement Brandon runs in the live project's SQL editor (stop M2; it cannot be undone), because `--rebuild` keeps a week's own start and the fixture's delete has no live twin; then `week:build:live -- --week 1 --start 2026-10-26 --plan` (stop M3, the plan-reorder check, Brandon's) and the build itself (stop M4, about $13). Brandon: "week:build:live with --start 2026-10-26, about $13, after the existing live week 1 is deleted, each a live command at its own STOP by my hand", "Saturday, so a guardian can read it and tap on Sunday", "it is week 1 again; the plan reorder on live is Brandon's to check", and "the live delete by my hand in the SQL editor at M2". The week-ready checks: Brandon's (the release, M1 to M4, the reorder, the iPads, dictation, the test run as a child); June's (the safety floor before Saturday's build); either guardian's (the read and the tap, rule 2). *Touches rule 5.*
- **Decided (20 Oct 2026): what a kid can do.** Today's five first cards from the live week, passed only, today in the family's timezone; a card's picture or recording by signed URL, never autoplaying, with its credit line; "Read it to me" on a tap, never automatic; guess first, the written hints one at a time after a guess, then the handoff; a right answer opens the next layer, to layer 4. *Touches rules 3 and 4.*
- **Decided (20 Oct 2026): a card is done at the handoff, and a right answer finishes a layer;** layer 1 is answered right before layer 2 opens.
- **Decided (20 Oct 2026): no next layer the next day in slice 1.** A handoff ends the card; the docs/04 rule stays "its day is today"; the carry-over is a slice 2 board row. *Replaces* Brandon's first recommendation in the job's command ("yes, the next day; never the same session"). Brandon: "take cut 1 now".
- **Decided (20 Oct 2026): answers are judged in code, with no model call,** by `judgeGuess()`: the hint check's word rule, a one-letter slip forgiven in words of five letters or more, a guard on "not", and **on a question that offers a choice of two, a guess that contains both choices is not right** (Brandon's change: "a guess that contains both choices is not right"). A question with no accepted answers (every layer 4 on day 1) takes any answer and goes to its handoff. Step 1 of the build measures the misjudgements over the whole test week. *Replaced* on 28 Oct 2026 by a model as judge, with this word rule as its fall-back (*The model as judge of an answer*, below).
- **Decided (20 Oct 2026): "I don't know" gets no hint,** because docs/12 gives help only after a try. *Replaces* the command's "a wrong or empty-ish guess revealing the next pre-written hint". *Touches rule 3.*
- **Decided (20 Oct 2026): typed answers, with the iPad keyboard's dictation as the family's setting.** Brandon: "typed answers with the keyboard's dictation as our setting". Quark keeps only the words; Apple's dictation may send the audio to Apple, depending on the iPad. Spoken answers in the app are a later slice. *Touches rule 7.*
- **Decided (20 Oct 2026): what is recorded is a `sessions` row per visit and an `attempts` row per guess, nothing more;** nothing a child typed leaves the family's rows or reaches a log, and each kid reply is held to a field list by a test. *Touches rule 7.*
- **Decided (20 Oct 2026): the direct-write migration revokes insert as well as update on `themes`, `ideas`, `cards` and `questions`, and on `sessions` and `attempts`, and insert on `audit_log`;** the five `/parent` audit writes that go through the guardian's own session move to the server in the same commit, and the release goes before the live push (stop M1). *Widens* the 20 Oct decision ("guardians lose update on themes, ideas, cards, questions and insert on audit_log"). Brandon: "the migration with insert and sessions and attempts, the five audit writes moved, the release before M1". *Touches rules 2 and 5.*
- **Decided (20 Oct 2026): the proof week on test has pictures,** about $15 on test: `content:fetch` on test, then test's week 1 deleted and built again to start the proof day, because a fetch adds no pictures to cards already written and test's week started 26 Oct.
- **Decided (20 Oct 2026): recordings play from Wikimedia's copy for now,** as the week page does; no link is shown and nothing the child taps leads anywhere. Storing them like pictures is a board row. Brandon: "recordings from Wikimedia's copy for now, a board row to store them". *Touches rule 4.*
- **Decided (20 Oct 2026): the branch is `phase-4-wonder-wall`, made from `phase-3-curation` at `1bb496b`,** not from local `main` (137 commits behind `origin/main`), so the release's two record commits come along.
- **Decided (20 Oct 2026): one build session, with the cut list.**
- **Decided (20 Oct 2026): a board row for the 28 short lessons needed before 31 October** (raised, phase 3, Brandon and June): week 1 again uses all 28, so the wall is empty from Monday 2 Nov without them.
- Still open, for June: the wall's own sentences (decision 5 of the brief; she may read them at the build's step 1) and the safety floor, by Friday 23 Oct.

### Decided in the build (21 and 22 Oct 2026)

Brandon at the iPad stop, 22 Oct 2026: "go. Every check passed on my wife's iPad as Bug, except "Read it to me" as a natural voice, which is dropped from this job, not failed". His answers at stop 1 on 21 Oct were not kept as a report; the two below are recorded from the build's commits (`e7bcbc5`, `9d73457`) and `core/wall/words.ts`, without his words.

- **Decided (21 Oct 2026): the matcher takes a rule, `every` (as briefed) or `any`,** both measured over test's week 1 at step 1, the choice left to the iPad stop.
- **Decided (22 Oct 2026): the rule is `every`.** Brandon: "Keep every." Over the invented answers, `every` judged 68 of 105 right answers in a child's own words not right and took 1 of 105 wrong answers as right; `any`, 22 and 35. A misjudged right answer costs a hint; a misjudged wrong one would be told "That's it.". *Touches rule 3.*
- **Decided (21 Oct 2026): the wall never says "Not yet".** A guess not judged right gets "Here's something to think about:" and the hint, because the matcher misreads about two in three right answers in a child's own words. *Replaces* the brief's "Not yet. Here's something to think about:". The heading is "Here's a clue:" since 28 Oct 2026 (*The model as judge of an answer*, below).
- **Decided (22 Oct 2026): a natural voice for "Read it to me" is dropped from slice 1, not failed;** the next slice, the tutor's voice from Google, replaces it (its brief is the chat's). Brandon: "'Read it to me' as a natural voice, which is dropped from this job, not failed: it is replaced by the next slice, the tutor's voice from Google". Found at the iPad stop: iPad Safari offers a web page no Premium or Enhanced voice, so the voice chosen in the iPad's settings can't be used. *Touches rule 7 in that slice:* the card's words go to Google, so nothing in them may identify a child. Done 23 Oct 2026 (*The tutor's voice, both ways*, below).
- **Decided (22 Oct 2026): every check on a real iPad, in testing and development, uses one invented child, Bug, on June's iPad, which stays paired; the boys' iPads are used only for live.** Brandon: "every check on a real iPad, in testing and development, uses one invented child, Bug, on my wife's iPad, which stays paired; the boys' iPads are used only for live." *Replaces* the brief's "as each invented child would" on the iPad.
- **Decided (22 Oct 2026): the card prompt will name the idea it teaches, every time, with the same name** ("Perspective", not "Big People, Tiny People"), so a child has a bucket for it across weeks and layers. Brandon: "that change is the first-live-week brief's, not this job's."
- **Decided (22 Oct 2026): slice 1's board row goes to *on hold*, waiting on the release, not *on test*.** Brandon: "no look is left."

## The tutor's voice, both ways, from Google: decided in the brief and the build (22 and 23 Oct 2026)

Brief: `docs/tutor-voice-slice.md` (the tutor, slice 1), on `phase-4-wonder-wall`; report `docs/reports/2026-10-22-tutor-voice.md`. Built 22 and 23 Oct 2026 (docs/13, *How the tutor's voice and ears are built*), proven on `quark-test` and on June's iPad as Bug, waiting on the release. June's view is recorded only as the voice she and Brandon picked.

- **Decided (22 Oct 2026): no browser voice, in or out.** Quark controls both sides of speech, what the tutor says and what the child says, behind one adapter. Brandon: "robot voice is a no-go", and "let's not use the best output speech and still rely on a second best or input speech from apple, let's control it all in one spot." *Replaces* "Voice: browser speech APIs on iPad Safari first" (CLAUDE.md's stack) and the iPad keyboard's dictation as the way to speak an answer (Wonder Wall slice 1).
- **Decided (22 Oct 2026): Google Cloud for both,** Chirp 3 HD for the tutor's voice and Chirp 3 for hearing the child, chosen for cost. Brandon: "the cost will become a barrier for families." ElevenLabs read better at $22–30 a month; Google's free tier (1 million characters of speech a month) covers a family.
- **Decided (22 Oct 2026): one voice everywhere,** for a card, a hint, a handoff, and later the tutor's live answers.
- **Decided (22 Oct 2026): pay for what is heard.** A line is made the first time it is tapped and stored; a week is never recorded ahead. (The chat's design, taken by Brandon at 07:54.)
- **Decided (22 Oct 2026): the tutor teaches; this slice gives it its voice and ears, not its live answers.** Brandon: "An app that never answers the child's questions won't get used. A tutor that's lobotomized is not a tutor. We generate the content in the beginning (curate) to start a conversation … Then we give the children a tutor who can answer what they're curious about. The tutor gets filters obviously (belief filter), and output is tracked for parents to review."
- **Decided (22 Oct 2026, stop 1): the tutor's voice is Sulafat** (`en-US-Chirp3-HD-Sulafat`), picked by Brandon and June from four samples of the Harvesters card. Brandon: "The voice is Sulafat."
- **Decided (22 Oct 2026, stop 1): Talk sends one clip when the child lets go,** and the words land in the box a moment later; nothing streams while the child talks. *Replaces* the brief's words streaming in: iPad Safari cannot stream an upload, Vercel's WebSocket for Next.js does not run on the dev server, and Google streams only over gRPC. A hold is at most 30 seconds.
- **Decided (22 Oct 2026, stop 1): the tutor says only a line the child can see now:** a hint once earned, the handoff once reached; and a card's answers are never given to Google as words to listen for, so what is heard is not pulled toward the right answer. *Touches rule 3.*
- **Decided (22 Oct 2026, stop 1): the voice is one line of code** (`TUTOR_VOICE` in `core/speech.ts`), and the key is read from `GOOGLE_CREDENTIALS_JSON` or `GOOGLE_APPLICATION_CREDENTIALS`; the spend is kept in a new table, `speech_runs` (counts and money only: no child, no device, no words); the samples are not committed.
- **Decided (22 Oct 2026, stop 1): the iPad gets a dev certificate for the laptop's home address,** from a one-time authority whose private key is deleted once it signs, served at an address on the dev server for Safari to install (`npm run dev:ipad`). Brandon: "Yes to the certificate: the laptop is Windows, no AirDrop, so put the file at an address on the dev server and give me the address to open in Safari on the iPad." Safari gives the microphone only to an `https://` page.
- **Decided (22 Oct 2026, stop 1): the boys' check is dropped from the build;** how well Talk hears them is seen on live. Brandon: "No to the boys' check: drop it from stop 2; I sit with the boys on live the first week, and how well Talk hears them is seen there." *Replaces* the brief's "Each boy says five card answers into Talk".
- **Decided (23 Oct 2026, stop 2): "Read it to me" says the card as the page shows it, its words then its question, and never `read_aloud`.** Brandon, at the first fix round: what it read "does not match the text on the screen"; after the fix: "now says the screen word for word, good". Including the question was the build's choice: it has no button of its own, and a child who is read to needs it. *Replaces* Wonder Wall slice 1's "Read it to me" reads `read_aloud` (`docs/wonder-wall-1-slice.md`, *Read aloud*).
- **Decided (23 Oct 2026, stop 2): before a line goes to Google, the comma inside a number is dropped** (3,400 is sent as 3400), because Google read it as a pause. Brandon: "drop the comma inside a number (3,400 → 3400) so it is read as one number". Every other number shape in test's week (years, decades, 1811-12, dates, decimals, 29th, 24-hour, 400s) and fractions, slash dates and 2–3, tried by having Chirp 3 hear Google read them, are read whole and go as written.
- **Decided (23 Oct 2026): the slice passed on June's iPad as Bug.** Brandon: "go. Every check passed on June's iPad as Bug: the certificate, Sulafat reading the screen word for word, 3,400 as one number, the second tap instant, the hint in the same voice, Talk putting my words in the box exactly with nothing sent, /kid/voices gone. The whole thing was intuitive."
- **What goes to Google, for the records and for June.** The tutor's lines go to Google's Text-to-Speech, and a child's spoken answer goes to its Speech-to-Text, as text goes to Anthropic's API to be written and judged. A card's words can carry the child's nickname (the card prompt allows it), so the nickname can go to Google as it goes to Anthropic; nothing else about a child does, and nothing about the child is sent with a clip. Google's Text-to-Speech keeps no text, and Speech-to-Text keeps no audio or transcript unless a project joins its data-logging program, which Quark does not; neither trains on it. Quark keeps no clip and no heard words: only the answer the child chooses to send, as before, and a stored recording of each tutor line in the family's private bucket. *Touches rule 7.* (The brief said "Nothing sent names a child"; the nickname makes that untrue as written.)

## The boys' first live week: decided in the brief and the job (22 to 28 Oct 2026)

Brief: `docs/first-live-week-slice.md` (Pilot, slice 1), on `phase-4-wonder-wall`; report `docs/reports/2026-10-23-first-live-week.md`. Card v6 proven on test on 23 Oct; live week 1 built on 23 Oct, tapped, and on both boys' iPads from Monday 26 Oct (docs/04, *How a week is built*; docs/13, *How the tutor's voice and ears are built*). June's check is sitting with the boys on live the first week; her view is not otherwise recorded.

- **Decided (22 Oct 2026): a card names the idea it teaches, every time, with the same name, and the name is never what is tested.** Brandon, 07:06: "if we never say perspective anywhere the child never has a bucket to put this knowledge in", and 07:09: "keeping that naming the idea convention gives a logical link over time to the theories the child is learning." Built as card v6 and ideas v5 (23 Oct): the name lives on the shared idea, so both children and a later week get the same word. *Widens* the brief's three changes to `card.md` (Code's, taken at stop 1's go): with `card.md` alone the two children got different names for the same idea in 6 of 20 places.
- **Decided (23 Oct 2026, stop 1): a card never gives its answer before its question,** and a later card says an earlier card's answer plainly before it builds on it, so no child needs to remember a card to answer this one. No code check: only the prompt and the gate's reader notes, because a card held back twice is an empty tile. *Touches rule 3.*
- **Decided (23 Oct 2026, stop 1): `read_aloud` is no longer written, checked, gated or sent to the iPad;** stored cards keep the column (no migration). "Read it to me" says the text and the question (decided 23 Oct, *The tutor's voice, both ways*).
- **Decided (23 Oct 2026, stop 1): a card that needs a parent's part says so from its first words, and an interest is walked through, never named to the child** (card v6). *Closes* the four-notes bug of 21 Oct and the announced door (*How the tutor sounds* and *Review of the 2c rebuild*, below): on live week 1 no reader note says an interest was named.
- **Decided (23 Oct 2026, stop 1's go): June does not read the safety floor as a document.** Brandon: "June won't read the safety floor as a document; she sits with the boys on live the first week, and that is her check. Strike "June reads the safety floor" from Before the job, stop 6 and this row's Waiting on; the safety floor stays version 1 until a real card shows otherwise." *Replaces* "June's (the safety floor before Saturday's build)" (*Wonder Wall, slice 1*, 20 Oct).
- **Decided (22 Oct 2026; set on live 23 Oct): both boys are written for chapter books, from the school's reading tests,** not from age. No `/parent` page sets a reading level, so it was set by Brandon's SQL on live at stop M2 and in the gitignored `scripts/family.local.json`; a guardian's control for it is an inbox row.
- **Decided (23 Oct 2026, stop 1): an iPad is paired from inside the Home Screen app,** after Add to Home Screen, because the app keeps its own cookies apart from Safari's. *Replaces* the brief's order (paired in Safari, then saved).
- **Decided (23 Oct 2026, stop 6): the week is tapped as it was built,** with no card held back by hand. Brandon: "go. The week page shows seven days, five first cards for each boy with pictures, Before you tap clean, titles as idea names." The reader notes' patterns (the lens-question openers, a lesson said outright, loose facts) are bug lines below.
- **Decided (23 Oct 2026, stop 7): the voice checks move from Sunday to Monday morning,** because the wall shows a card only on its own day, so on Sunday a paired iPad has no card to read or answer.
- **Decided (26 Oct 2026, stop 7's fix round): the fix for Talk on Vercel and for the kid view's device lookup goes to `main` at once,** outside a release. Brandon: "Diagnose both from the code …, fix both, push, and tell me when Vercel has deployed so I can try Talk on an iPad." Claude Code refused the push to `main` as a production deploy; it went on Brandon's typed command (`main` to `b031221`, deployed 21:25 HST).
- **Decided (26 Oct 2026): the model as judge of a card answer moves to the top of Next.** Brandon, after Monday on live: right answers in the boys' own words were judged wrong ("In the background." for "Where in the picture is Mount Fuji hiding?"). And, 28 Oct: "hints are written as questions, so the boys answer the hint instead of the original question and are judged wrong; it goes into the model-as-judge brief, which is next" (`docs/judge-slice.md`, *Why*).
- **Decided (28 Oct 2026): a failed hear logs one line, the error's message alone.** Brandon: "Yes to the one log line on a hear failure, never the child's words." *Replaces* slice 1's test that nothing on the kid path logs (docs/04, *How the Wonder Wall is built*); nothing a child said or typed reaches a log, as decided 20 Oct. *Touches rule 7.*
- **Decided (28 Oct 2026, stop 7's go): the job passed on the boys' iPads.** Brandon: "Talk and "Read it to me" both work on the boys' iPads since the fix; three nights in and they're enjoying it."

## The model as judge of an answer: decided in the brief and the job (28 Oct to 1 Nov 2026)

Brief: `docs/judge-slice.md` (the tutor, slice 2), on `phase-4-wonder-wall`; report `docs/reports/2026-10-28-judge.md`. Built 28 Oct 2026 and proven on test and on June's iPad as Bug on 1 Nov (docs/12, *How the judge of an answer is built*); the migration on live 1 Nov by Brandon's hand.

- **Decided (28 Oct 2026, in the brief): the judge is a model, and it returns a verdict only.** What the child hears is a line written in advance in `core/wall/words.ts` for that verdict; the model writes nothing a child sees (the tutor's live answers are a later slice). *Replaces* "answers are judged in code, with no model call" (20 Oct, *Wonder Wall, slice 1*), which stays as the fall-back. *Touches rule 3.*
- **Decided (28 Oct 2026, in the brief): an answer to the hint is not wrong.** It is a step on the way: the reply says so and repeats the question, and it costs no hint. *Touches rule 3.*
- **Decided (28 Oct 2026, in the brief): the question stays visible above the answer box** at every layer, after every hint, so the box always has one thing to answer.
- **Decided (28 Oct 2026, in the brief): the hints read as clues, not questions.** The wall's heading is "Here's a clue:". The hints' own wording is the card prompt's (card v7, a later job); this job changed how they are framed, not how they are written. *Replaces* "Here's something to think about:" (21 Oct, *Wonder Wall, slice 1*); the wall still never says "Not yet". Brandon, 28 Oct: "some of the hints also sound like questions, so now the children think they need to answer the hint/question, not the original question."
- **Decided (28 Oct 2026, in the brief): the child's words go to Anthropic to be judged,** as decided for the tutor (22 Oct); nothing identifying goes with them: the nickname is sent as "the child", with no age beyond the grade band and nothing about the family. *Touches rule 7.*
- **Decided (28 Oct 2026, in the brief): a child is never blocked on the model.** If the judge does not answer in time, or errors, the word rule judges instead, and the reply says nothing different.
- **Decided (28 Oct 2026, stop 1): the judge is Haiku 5.5.** Brandon: "Haiku 5.5: the right-answer counts are a tie and the speed and cost aren't; fix the replies that ran past the length cap so they don't fall to the word rule." The recommendation was Sonnet 5.5, which judged a few more right answers right and caught more answers to a hint, at about $4 a month against $0.25. The model is one line of code, `JUDGE_MODEL`, not an environment variable.
- **Decided (28 Oct 2026, from stop 1's go): the judge thinks at low effort.** At its default, Haiku 5.5's thinking ran past the 300-token cap on 11 of 365 answers; at low effort on 1, with more right answers judged right (206 of 210) and a shorter wait. Thinking off judged fewer right answers in a child's own words.
- **Decided (28 Oct 2026, stop 1; taken with go):** the time limit is 3 seconds in all, with a second try only when the first failed with a second or more left; an "answered the hint" verdict before any hint was shown counts as not yet; one `model_runs` row per answer judged, shown on `/parent/models` in its own section and kept out of *Every run*; when the word rule judges in the model's place, the server logs one line, the error's message alone, never the child's words (*Touches rule 7*); the migration also lets `model_runs` take `judge`; `correct` is true for `right` only (the brief's "`right` and `close` are not correct" read as a slip).
- **Decided (28 Oct 2026, stop 1's go): Anthropic's key is in Vercel's Production and Preview environments,** and the release's stop names it as a check. Brandon: "The Anthropic key is in Vercel's Production and Preview now; the release's stop names it as a check."
- **Decided (1 Nov 2026, stop 2's go): the look passed, and the time to a reply is measured on live.** Brandon: "go. Every check passed on June's iPad as Bug. The replies take a few seconds to start on the dev server; time the first answers on live after the release." On the dev server a whole reply took 3.5 to 6.2 seconds, against the brief's "about two seconds".
- **Decided (1 Nov 2026, M1): the verdict columns are on live, by Brandon's hand,** before the release, because the code on Vercel ignores them. Brandon: "M1 is in. … No error."
- **Decided (8 Nov 2026): check 6 passed in use, on live, and the judge's row is live.** Brandon: "The judge: check 6 passed in use. Replies on live come back fast enough that the boys don't notice a wait." It replaces the brief's "within about two seconds of 'That's my answer'", which was never timed with a clock: the boys' use is the measure.

## The tutor's lines made ahead: decided in the brief and the job (7 and 8 Nov 2026)

Brief: `docs/lines-ahead-slice.md` (the tutor, slice 3), in a worktree branch `lines-ahead` made from `phase-4-wonder-wall` and merged into it at the close; report `docs/reports/2026-11-07-lines-ahead.md`. Built 7 Nov 2026 and proven on `quark-test` through the dev server and the laptop's browser (docs/13, *How the tutor's voice and ears are built*, "Lines made ahead"); it reaches Vercel and the boys with Sunday 8 Nov's release. Nothing on live.

- **Decided (7 Nov 2026, in the brief): the lines are made overnight, not on Sunday,** by a ninth Vercel cron once a day at 3 am Hawaii (`0 13 * * *`), for the day beginning where the family lives: every passed card of that day in the live week, for every child, and every line `lineText()` can ever give for it (its read line, its question, each hint, its handoff), plus the wall's own sentences once. Not the week ahead: a card held back later, or a week taken back to review, would have spent on lines never said. *Replaces* "a week is never recorded ahead" (22 Oct 2026, "pay for what is heard") for the day's own cards.
- **Decided (7 Nov 2026, in the brief): rule 3 holds by construction.** Making a line ahead stores a file; saying it still goes through `lineText()` on the paired child's tap, which refuses a hint not yet earned and a handoff not yet reached; a test holds it. *Touches rule 3.*
- **Decided (7 Nov 2026, in the brief): the firing is one of the Sunday build's kind** (the same `CRON_SECRET` check, its 401 and 403, a start and an end `audit_log` row naming no child, `faultText()` on a failure, a `speech_runs` row per line made), with no lock and no migration; `/parent`'s Sunday line is not touched, and `/parent/models` shows the last firing in one line.
- **Decided (7 Nov 2026, stop 1, taken with go):** the busy words are "Getting it ready…", from the tap until the voice starts, then "Stop"; the count comes from test, not live (reading live's cards would have needed a planned stop); lines are made eight at a time and at most 150 a minute (Google allows Chirp 3 voices 200 requests a minute a project, and test and live share one), with no new line started after 240 seconds; the look uses a day of test's proof week moved to today with `fixture -- today`, leaving the week 3 job's copy of week 3 on test alone. The build added that a firing stops asking after three failures. Brandon copied the test env file into the worktree by hand, which the brief's *Before the job* now says, since `claude --worktree` copies no gitignored file and the deny list refuses Code any command naming it.
- **Decided (7 Nov 2026, stop 1, taken with go): the say route's silent 502 is fixed in this job,** with one log line, "say: Read it to me failed" and the error's first line with anything it quotes taken out: Google can quote the words it was sent, and a card's words can hold a nickname. One step stricter than the hear route's line. *Touches rule 7.*
- **Decided (8 Nov 2026, stop 2's fix round): a card's recording and the tutor's voice may play together, by design; the voice itself says one line at a time.** Brandon, failing check 3 on purpose: "the recording stopping when "Read it to me" starts breaks what the boys love most, listening to the music while Quark reads to them. Take that change out: a recording and the tutor's voice may play together, by design. Keep "one line at a time" for the voice itself." Starting "Read it to me" stops any other line of the tutor's and never the recording, and a recording never stops the voice (`app/kid/one-at-a-time.ts`; `lib/kid-wiring.test.ts` holds it). *Replaces* the bug line of 26 Oct 2026 ("a recording and "Read it to me" can play at the same time; expected: starting one stops the other"), deleted.
- **Decided (8 Nov 2026, stop 2's fix round): leaving a card stops every sound on it,** the recording and the tutor's voice. Brandon: "leaving the card stops every sound on it. I've seen the boys go to a completely different screen with the Listen recording still playing." The cause: Next.js 16 does not unmount a page left behind but hides it with React's `<Activity>`, so its `<audio>` stays in the document and plays on; both players now pause as the page is hidden (`app/kid/stops-on-leave.ts`; `lib/kid-wiring.test.ts` holds that every `<audio>` on the kid view does). "Go deeper" opens the next card, so it stops a recording too.
- **Decided (8 Nov 2026, `/wwc:close` at *Your look*, 06:52 HST): the look passed.** Checks 1 and 2 (the busy words and a quick start; a hint made ahead refused until earned) passed at the first look, Brandon: "Checks 1 and 2 pass." Checks 3 and 4 (the music under the voice and one line at a time; leaving the card stops every sound) passed after fix round 1, on his clean `/wwc:close`.

## Math practice: decided in the proposal (8 Nov 2026)

Brief: `docs/math-practice-brief-slice.md`, an exploration, not a build (phase 4). It ran in a worktree branch, `worktree-math-practice`, merged into `phase-4-wonder-wall` at the close. The deliverable is the proposal, `docs/math-practice-proposal.md`; the report is `docs/reports/2026-11-08-math-practice-brief.md`. Nothing is built, nothing on test or live changed, and no API money was spent. June's ask (8 Nov 2026): the cards teach ideas, reading, culture, social studies and engineering well, but do not tutor mathematics in a recognizable way.

- **The frame (Brandon, 8 Nov 2026):** "we prepare them for the future the way Walt Disney thought of it, as a place of progress and opportunity for people willing to look closely and try, where ingenuity and faithfulness to tradition build something better. Math is the tool of people who make things. The older boy starts a real math circle on Saturdays; the younger is too young for it, so this is his."
- **June's words (8 Nov 2026), to the proposal's four questions:**
  - What "recognizable" looks like: "Answering multiple math problems where the focus is on the math, not interpreting a verbal question."
  - The school's program: "They haven't told us the name, but they don't solve problems the way I did 30 years ago. I would guess Common Core is right."
  - Minutes a day: "Probably 5 is about right."
  - Taught in ʻōlelo Hawaiʻi: "No. English."
- **Decided (8 Nov 2026, fix round 1): two strands, built in this order.** Brandon: "Strand 1, first: the puzzle slot becomes a math circle. One real problem a day with a mathematical idea inside it (parity, invariants, fair sharing into fractions, counting two ways, estimation), from a progression of ideas kept in a file, each problem about something someone actually built or figured out, with the person and the history in it; the hint conversation and the handoff do the teaching; the same idea comes back weeks later in a new costume. Sources: the public-domain puzzle literature (Dudeney, Loyd, Carroll) and the thread themes. No publisher. No new tile. Strand 2, later: the fluency floor, five minutes, as the Practice tile was proposed, but with no Illustrative Mathematics anywhere; the order from the grade standards, written by Code, the nudges in the school's methods." *Replaces* the version decided at go the same day (12:32): one strand, a sixth tile whose order came from Illustrative Mathematics' first edition (CC BY 4.0), with the Progressions' stages. Its tile details stand for strand 2.
- **Decided (8 Nov 2026, go at 12:32), standing for strand 2:**
  - a sixth tile, Practice: eight problems a set, one set a day, yesterday's misses first, no second set;
  - a wrong answer gets "Try again.", then a nudge, then "This one is for a person.", and the screen never shows the answer (*touches rule 3*; the parents kept the rule for arithmetic facts);
  - the level moves up after a clean set, back after two problems go to a person, and either guardian can move it;
  - no voice on practice;
  - judged in code, $0 a day;
  - generated sums do not go through the gate, and the parents read the steps file before it ships (*touches rule 5*);
  - a `practice_answers` table and each child's step (*touches rule 7*);
  - word problems last, only if the parents ask. Brandon: "slice 2 drops the word problems, or puts them last; the focus is the math, not reading a question."
- **Decided (8 Nov 2026, 16:32, go after fix round 1): all Proposed, with one addition.** Brandon: "go. All Proposed. One addition to C3: a check in the build that every number and accepted answer in a circle card matches the file, not just the prompt asking for it; a card that differs is held back like a gate failure." So:
  - **C1, the sources:** the public-domain puzzle literature is Dudeney, Loyd and Carroll and the older books they drew on (the Rhind papyrus, Alcuin, Archimedes, Fibonacci, Bachet, Euler). Problems are retold in Quark's words, never in a modern translation's.
  - **C2, the file:** `plan/math-circle.yaml`. Each problem is whole: its person, history and sources, four steps and their answers, the leader's questions for hints, and a parent's part. A validator checks it.
  - **C3, the four steps:** the file writes them, and a parent reads them before they ship. The Sunday build words them for each boy and changes no number. A card check in code holds back, as `blocked` with the reason in `cards.policy_notes`, any circle card whose numbers or accepted answers differ from the file.
  - **C4, the rhythm:** blocks of six weeks. Three weeks meet ideas; the next three bring each back three weeks later in a new costume.
  - **C5, the boys:** both, pitched at the younger, with layers 3 and 4 reaching the older. Nothing is tied to the Saturday circle beyond an idea a parent names.
  - **C6, a theme's puzzle day:** at most one a week, written as a circle problem in the theme's costume; the file waits a day.
  - **C7, history and pictures:** every history line is checked and cited, or left out. Pictures are chosen fresh, never an old book's caricature (*touches rule 1*).
  - **C8, the parents at the handoff:** today's problem and its answers on `/parent`, on slice 1's cut list.
  - **C9, the migration:** a `steps` column on `plan_topics`, to live at slice 1's stop by Brandon's hand.
  - **F1, the floor's nudges:** the strategies the grade standards themselves name (make a ten, place value, the number line, arrays, equal groups), written once per step by Code. *Replaces* "from the Progressions" (12:32): this round could not confirm the 2023 edition's open licence.
  - **B1, the build:** slice 1 the circle; the circle's next block every three weeks; slice 2 the floor, with whole numbers; the rest only if asked.
- **Decided (8 Nov 2026, 16:38): the board's rows.** Brandon: "Yes to the four rows: the circle's slice 1 at next, the next-block row and the floor at later, the rest at someday."

## Weeks 2 and 3 on live: decided in the briefs and the jobs (1 to 9 Nov 2026)

Briefs: `docs/week-2-slice.md` (1 Nov) and `docs/week-3-slice.md` (7 Nov), which resumed the first one's row at its stop 6 and widened it to week 3, on `phase-4-wonder-wall`. Reports: `docs/reports/2026-11-01-week-2.md` and `docs/reports/2026-11-07-week-3.md`. Content and settings only: no new code and no migration. As built: docs/04, "How a week is mixed" and "How the Sunday build is built". Week 2 was built on live by hand ($14) and tapped on its Monday. Week 3 was built by the Sunday build on Vercel ($14.11), the first week Quark built by itself, and tapped on its Monday.

- **Decided (1 Nov 2026, 22:09, go at week 2's stop 1): week 2's row taken out of order, and the 28 as marked, with one change.** Brandon: "go. Take this row out of order. The 28 as marked, … I'll set the Vercel settings before stop 6." Then: "30 in place of 29" (Braille on Sunday; time zones stays in the candidates file). Taken with go: a week's count per slot follows the thread's slots that week; `CRON_SECRET` is never printed in a report, and Brandon makes it with a one-liner that puts it on the clipboard; M1 and M2 are one stop.
- **Decided (2 Nov 2026, 05:22): subject 14 is "Answer, and show other views" on live,** so the vote lesson stayed on Tuesday. Brandon: "Subject 14 is "Answer, and show other views" on live, not blocked."
- **Decided (2 Nov 2026, 05:59): week 2 tapped on its own Monday.** Brandon: "go. The three looks passed and the week is tapped. The firing comes later today; wait at this stop." A week can go live on its first day; the page then cannot take it back.
- **Decided (7 Nov 2026, in the week 3 brief):** holidays in the weeks they fall (Veterans Day, Wednesday 11 Nov, as the second look or listen, since Wednesday's *then* is Egypt's); Hawaiʻi in every slot, at least one; no candidate from a source the adapters cannot fetch; no migration (the unique indexes wait, the next slice of *Week 2 builds itself*); no iPad in the job.
- **Decided (7 Nov 2026, 18:52, go at stop 1): the 28 as marked; the firing before M1.** Brandon: "go. The 28 as marked. I don't know subject 20. Firing before M1." Taken with go: Veterans Day as the second listen, Taps, not a photograph; Nellie Bly on Saturday 14 Nov, the day she set off in 1889; a recording is offered only when it is public domain in the US (a US government recording, one from 1925 or earlier, or CC0), not on a Commons "public domain" tag alone; the ʻokina as Hawaiʻi's listen lesson; the St. Louis Blues kept, the cards staying with the call and response; Puʻuloa's piko holes, Mauna Kea's summit, Triceratops's age, Taps at funerals and the Bible as Gutenberg's book left out of summaries; the twelve held over from week 2 all kept; week 4 needs 32, not 28.
- **Decided (7 Nov 2026, about 19:40): Taps out of week 3, Brahms in, and Taps leaves the library.** Brandon: "The plan on live holds Taps back: subject 20 is "Not yet for this child until age 10" for both boys. Swap Taps for 23 (Brahms) on Wednesday." Week 3 then has no Veterans Day lesson. Taps stays in the candidates file for when point 20 allows it, so no later week meets the same empty tile. *Replaces* the stop-1 choice of Taps for Veterans Day.
- **Decided (7 Nov 2026, 20:28, go at stop 2): the firing builds week 3's day 1 tonight,** once M1 was in and it could no longer refuse for free. Brandon: "go. The look on test passed. … The firing: {"outcome":"built","week":3,"day":1,…,"cost":1.9509,"seconds":133.7} HTTP 200. Note for the report: the first two firings got 401 because the redeploy was of a Preview deployment, not Production; the Production redeploy of 1f2dc5c fixed it." *Replaces* the brief's free refusal as the route's first proof on Vercel.
- **Decided (9 Nov 2026, 10:52): week 3 made live with three first cards held back.** Brandon: "Week 3 is tapped: made live Monday 9 Nov at 10:43 am, all seven days built by Sunday's firings. Before you tap is not clean: the older boy has no Listen card on Tuesday; the younger has no Look card on Wednesday and no Puzzle card on Saturday, and two deeper cards held back. I tapped anyway; say in the report why each first card was held." The reasons, from live's week page, are in the report: a hint the card checks read as giving the answer away (Tuesday's listen, the older; most likely the comparison-hint false positive under *Bugs*, 16 Oct), the checker on an opener with a dangerous animal coming at the child (Wednesday's look, the younger), and a first hint that names the answer (Saturday's puzzle, the younger). *Replaces*, for this week, the look's "*Before you tap* is clean" as the condition for the tap.
- **Decided (9 Nov 2026, 10:52): the week 4 row.** Brandon: "Yes to the week 4 row." At the top of Next, in project *Week 2 builds itself*: week 4's 32 short lessons, picked from the 51 candidates by Saturday 14 Nov.
- **Decided (9 Nov 2026, 11:01): the job closed and released.** Brandon typed `/wwc:release` at the last stop (*Your look*), his go for the look, after the reasons were in the report. *Replaces* the brief's close and hold (stop 4), written before the lines made ahead closed and came to wait on this release.

## A theme a week: decided in the brief and the job (8 Nov 2026)

Brief: `docs/theme-a-week-slice.md` (*Week 2 builds itself*), in a worktree branch `worktree-theme-a-week`, made from `phase-4-wonder-wall` and rebased onto it on 9 Nov 2026; report `docs/reports/2026-11-08-theme-a-week.md`. Week 5's theme is the Moon (`plan/the-moon.yaml`, sequence 2); the bank of themes is `plan/candidates/themes.md`; the standing Saturday brief is `docs/saturday-pick-slice.md`. As built: docs/04, "The long-term plan" and "How a week is mixed".

- **Decided (8 Nov 2026, in the brief): a theme is one week, picked by the parents each Saturday from Code's suggestions, with the smallest code change.** Brandon: "this Egypt for 4 weeks thing is already getting old", and "Parents choose the theme for now. Let's keep it simple. We've barely got the tool running, let's not hide a bunch of fudge in the code that may or may not work how we think. So simple, one week at a time, themes suggested on Saturday and chosen. Cards built on Sunday for approval." No new table and no migration: a stretch file keeps `sequence`, and the week's stretch is found from it. The same theme can run again as a new file with seven new topics. *Settles* "When the thread runs out" (16 Oct 2026, *Mixed weeks*, below).
- **Decided (8 Nov 2026, 08:47, go at stop 1): week 5 is the Moon; the row taken before Wonder Wall slice 2; the code's shape as recommended.** Brandon: "go. The Moon. Yes to the row, taken before Wonder Wall slice 2. The env file is copied." Taken with go:
  - Week 4's candidate 26 (Clair de lune) moves into the Moon, so Saturday 14 Nov's pick leaves it out.
  - A stretch holds its topics ÷ 7 weeks, rounded up, each starting the week after the last ends.
  - A stretch after the first is one chapter of exactly seven topics.
  - A gap or a clash in `sequence` is refused by the import and by `prepareWeek()`.
  - "The thread has ended" is said only after a stretch's last topic, inside its own last week.
  - A week no stretch holds is refused before spending, naming the file to write.
  - `week:build --stretch` goes.
  - The thread's title still comes from the file name.
  - The theme leads by a week: Saturday 21 Nov picks week 6's theme and week 5's 28.
  - Every `plan:import`, on test and on live, runs straight after a rebase onto `phase-4-wonder-wall`, so no import deletes lessons the phase branch holds.
  - The *Week 2 builds itself* project's goal became "the week builds itself".

- **Decided (8 Nov 2026, in the brief): the Hawaiʻi standard.** A Hawaiʻi topic or lesson is offered only when it clears "would a child who lives here learn something". It is written in specifics from sources deeper than an encyclopedia:
  - the Hawaiʻi State Archives digital collections;
  - the Hawaiian-language newspapers on Chronicling America;
  - Fornander's collected moʻolelo and other public-domain tellings, named as the telling used;
  - the Hawaiian Volcano Observatory and NPS Hawaiʻi;
  - the Honolulu Museum of Art's CC0 works;
  - Ulukau, where its license allows.

  Brandon and June judge each Hawaiʻi offer at the pick, and may hand Code a line of what they or the boys know, which is written in (nothing naming a child). A Hawaiʻi theme week is written with June, at stop 1 or in the Saturday job, never checked after the fact. Brandon: the boys "live in Hawaii and know more about it than the tutor in many real ways. A lot of the Hawaii cards are poor in comparison." *Replaces* "Hawaiʻi in every slot, at least one" (the practice of 1 and 7 Nov 2026); weeks 2 and 3 on live are not rewritten.
- **Decided (8 Nov 2026, stop 2): a Hawaiʻi line inside a theme about something else clears the standard when it ties the topic to what the boys know firsthand.** It is there for the tie, not to teach Hawaiian culture, which the boys learn from a Kumu. So the Moon keeps its two lines: day 1's basalt, the same rock as Hawaiʻi Island's lava flows, and day 3's Apollo crews training on Kīlauea and at Kapoho in 1969 and 1970, with NASA's photograph of Lovell and Haise on Kīlauea. Brandon: "the Hawaiʻi lines stay: they talk about local rocks the boys have real experience with, a real tie-in; they're not trying to teach Hawaiian culture to a child who is already learning from a Kumu."
- **Decided (8 Nov 2026, 10:48, go at stop 2): the look passed, and the live steps wait for the week 3 close (way (a)).** Brandon: "go. All three pass. The Moon's fine, the 11 pictures are fine … (a): I'll tell you "week 3 closed" tonight." So the branch was rebased onto the closed phase branch and pushed onto it, and the live steps ran from the main checkout, where the live env file already is, with no second copy of the live key.
- **Done (9 Nov 2026, before 14:34): the Moon is on live by Brandon's hand.** After the main checkout's pull, M1 `plan:import:live` wrote the Moon's 16 rows, with the library unchanged at 84 lessons. M2 `content:fetch:live` fetched the Moon's 11 items, all approved with no flags, for $0.15. M3, the plan on live, refused exactly as expected, with the Moon's slot counts. Brandon: "All four lines are in and passed."
- **Decided (9 Nov 2026, 14:34): the math inbox row stays.** Brandon: "No to striking the math inbox row: keep it, the math proposal is being reworked in the chat." The row "Math tutored in a recognizable way" came back onto the board with the rebase. It stays at *not fully formed* beside the math practice rows. *Replaces* Code's recommendation to strike it.
- **Decided (9 Nov 2026, 14:34, taken with go): the Saturday row.** "Saturday 21 Nov: week 6's theme and week 5's 28 short lessons" goes on the board at *next*, second, after week 4's 32, in *Week 2 builds itself*. Brandon's go took Code's recommendation, as the stop said it would; he did not name the row himself.
- **Decided (9 Nov 2026, 14:34, taken with go): a refusal before spending reads as one.** At M3, `week:build` printed its expected refusal as a crash with a stack trace. It now prints "Stopped: …" and "Nothing was spent." and exits 1 (`scripts/week-build.mts`; a wiring test holds it), because a Saturday job meets that line by design.
- **Decided (9 Nov 2026, 14:41): the job closed and released.** Brandon typed `/wwc:release` at the last stop (stop 3, the release, recommended now), with no other words; the brief's look was taken at stop 2.

## The tiles rotate daily: decided in the brief and the job (9 Nov 2026)

Brief: `docs/tile-rotation-slice.md` (*Wonder Wall*), on `phase-4-wonder-wall`; report `docs/reports/2026-11-09-tile-rotation.md`. As built: docs/04, *How the Wonder Wall is built*, "The pages", and docs/03. No migration, nothing on live before the release, nothing spent.

- **Decided (9 Nov 2026, 16:48, in the chat): the tiles rotate daily, and Math takes the Puzzle slot.** Brandon: "swap puzzle with math, and rotate tiles daily." The reason is the boys' own use on live, 26 October to 9 November (days each first card was answered, of 16 offered, and minutes spent):

  | | Look | Wonder | Listen | Then | Puzzle |
  |---|---|---|---|---|---|
  | The older boy: days | 11 | 11 | 8 | 7 | 7 |
  | The older boy: minutes | 71 | 71 | 42 | 32 | 29 |
  | The younger boy: days | 11 | 11 | 11 | 10 | 10 |
  | The younger boy: minutes | 45 | 53 | 42 | 27 | 32 |

  Use falls with a tile's place on the wall: the older boy lingers on the first two and often never reaches the last two, and Math, about to take the Puzzle slot, must not sit last every day. Math in the Puzzle slot is the next job (`docs/math-tile-slice.md`). *Replaces* the wall in one fixed slot order (*Wonder Wall, slice 1*, decision 1, 20 Oct 2026).
- **Decided (9 Nov 2026, in the brief):** the order changes every day and is the same for both boys on the same day; each tile takes its turn at the front, moving along by one each day, with no randomness, so a parent can say which tile is first tomorrow; nothing else about the wall changes (the tile's words, a done tile staying where it is, one card at a time); no count, star or "new" mark on the first tile (*touches rule 4*); the Sunday build, the nightly lines and the week page keep the slot order.
- **Decided (9 Nov 2026, 17:40, go at stop 1): the rule as Code named it, and the chat's two math files in the first commit.** Brandon: "go. Yes to the one question: both math files go in the first commit." So `docs/math-tile-slice.md` and `docs/math-tutor-proposal.md`, which the board's Math tile rows name, are in the repository from this job. Taken with go:
  - the front tile goes to the back, so tomorrow's first tile is the one after today's first in Look, Wonder, Listen, Then, Puzzle (the other turn would walk the first tile backwards through that order);
  - the turn counts from Monday 26 Oct 2026, the boys' first day, so that day's order is the one they knew; Tuesday 10 Nov falls on it again, so the first change the boys see is Wednesday 11 Nov;
  - the week page says it in one sentence at the end of its opening paragraph, "On the Wonder Wall the tiles change order each day.", and keeps showing each day in slot order;
  - the look's second check plays a card to its end, since a tile is marked done only at the handoff, not after one answer.
- **Decided (9 Nov 2026, 18:01, `/wwc:release` at *Your look*): the look passed.** On June's iPad as Bug, on test, with test's 8 Nov cards moved to Monday 9 Nov: the five tiles in Monday's order (Puzzle, Look, Wonder, Listen, Then), and a card played to its handoff left its tile in its place, grey, "Done for today". Brandon typed `/wwc:release`, with no other words: every check passed.

## The Math tile, slice 1: decided in the brief and the job (9 and 10 Nov 2026)

Brief: `docs/math-tile-slice.md` (*Wonder Wall*), from `docs/math-tutor-proposal.md`, on `phase-4-wonder-wall`; report `docs/reports/2026-11-09-math-tile.md`. As built: docs/12, *How the Math tile is built*, and docs/04, *How a week is mixed*. **Built, proven on `quark-test`, and held: the look did not pass, and math is off.** Its three migrations are on test only; nothing is on live; the job spent $21.65, all on test.

**Replaced on 16 Nov 2026 by the trading boat** (*The trading boat, slice 1*, below). Its written problems, moves, label, math box and gate changes were removed (Brandon, 16 Nov 2026, 16:40: "yeah the math code didn't work. can we scrap it?"). Its ladder, number reader, test view and no-number judge were kept; its three migrations stay applied on test, unused but for the ladder and `mastery.place`.

- **Decided (9 Nov 2026, 18:31, go at stop 1): every stop-1 recommendation, the row out of order, and two directions.** Brandon, with the command: "Every question the chat asked is answered in the brief's Decided already. Do not ask them again. At stop 1, take your own recommended answer on anything left over". Taken with go (the report's stop 1, in the file's history at `d62f1a0`, has each): a problem's parts ride the slot's chain of layers, one card a part for each child, carrying `body.math`; the ladder in `skills` and a boy's place in `mastery.place` (done or working), "met" worked out; four parts a problem in two styles, *short* for the older and *hidden* for the younger, whose third part asks "How do you know?"; everyday areas on days 3 and 6; whole-number answers from 0 to 1,000; pictures drawn by the program; every number read and checked in code (`checkMath()`); 21 short lessons a week from week 6, not the brief's 22. His two directions: "every problem's parts build toward one thing worth finding out, each part needed for the last ... Make that a rule in math.md, and have checkMath() hold it where it can"; and "June and I both look, on her iPad ... make it easy to see several days' problems in one sitting, not only today's."
- **Decided (9 Nov 2026, 20:05, fix round 2): every number a part needs is on screen, and a reply with no number is read first.** Brandon, of a part that asked for wheels with no count of trucks or trikes on screen: "every number a part's sum needs must already be on screen for the child by then, in the setting, in that part's question, or as an earlier part's answer"; and of "Say it as a number." said to a boy who had said the problem could not be answered: "no good tutor would respond that way. It's demeaning." So a later part shows "So far:", `checkMath()` holds the rule, and a reply with no number goes to the judge first: questioned gets "Good catch. Thank you for telling me.", anything else "What number do you get?". *Replaces* stop 1's "a reply with no number → Say it as a number."
- **Decided (9 Nov 2026, 20:30, fix round 3): a setting is something these children have seen or done.** Brandon: the test is not "has a child in Hawaiʻi seen this" but "have these children seen or done this", from each child's own interests and a short list of places and things the family knows, "kept with the family's settings in the database, never in the repository." So `families.familiar`, each day's setting taken from it and his interests in turn, and the gate's `not_here` (`gate.md` v4) read against both, for a math card only (*touches rule 7*: the gate learns a child's interests on a math card, as the card writer already does). *Replaces* the brief's "about something a child in Hawaiʻi has seen". The family's list is in no file.
- **Decided (9 Nov 2026, 20:55, fix round 4): the sum written out from the start.** Brandon: "this is still math. The written format should be there from the start to accompany the words. Otherwise this falls back into being another reading comprehension question, not a math question." So the program writes each part's and each step's sum under it ("8 × 5 = ?"), and "Read it to me" says it in words. *Replaces*, for the sum line only, stop 2's rule that no sign shows before his answer; the model's own words still carry none.
- **Decided (10 Nov 2026, 06:19, `/wwc:close` with the look failed): stop, hold, and math off.** Brandon: "We are stopping here. The look did not pass: the problems are cluttered, they need pictures, and "How did you get that?" is the wrong reply to a wrong answer. The design goes back to the chat. Close and hold, with one change first: math must not start by itself. Turn the week-6 start off so that a release of this branch changes nothing a child sees and the weeks keep Puzzle and 28 short lessons, until a later job turns it on." So `MATH_FROM_WEEK` and `MATH_FROM_SEQUENCE` are null; every week keeps Puzzle and its 28 short lessons and every theme feeds all five slots; `docs/saturday-pick-slice.md` is back to its 9 Nov text; `week:build:live` refuses `--math`; and the wall no longer reads `attempts.move`, so the branch runs on live without the math migrations. *Replaces* the brief's "released before Sunday 29 November's 6 am build, so week 6 (30 November) is the first week with Math", and stop 1's 21 short lessons from week 6. The board row waits on the chat's new design.

## Week 4 on live, a day late: decided in the brief and the job (16 Nov 2026)

Brief: `docs/week-4-slice.md` (*Week 2 builds itself*), on `phase-4-wonder-wall`; report `docs/reports/2026-11-16-week-4.md`. Content only: no code, no migration. As built: docs/04, "How a week is mixed" (the library at 116) and "How the Sunday build is built" (live week 4). Saturday 14 Nov's pick was missed, so Sunday's build refused week 4 and spent nothing. On Monday 16 Nov the 32 were written, checked on test, put on live, built by hand from `main` ($14.53) and tapped.

- **Decided (16 Nov 2026, in the brief, written in the chat at 12:15):**
  - The order stays as the candidates file marks it, so time zones lands on Wednesday 18 Nov and the phonograph on Saturday 21 Nov. Monday's ʻIolani lights may be seen a day late or not at all.
  - No code changes, so math stays off and the tiles rotate as released.
  - The Sunday build stays as it is: it refused and spent nothing, as it should.
  - Every live command is Brandon's hand at a planned stop.
  - A week built by hand must match one built by Vercel's code, or it is built from `main` in a worktree.
- **Decided (16 Nov 2026): a missed Saturday means a refused Sunday and a hand build on Monday; what it cost was one day.** Brandon, 12:08: "i just checked and i have no week 4 waiting." The boys had no cards on Monday morning; the week was on their walls from the tap at about 3 pm. A reminder when the library is short is not this job's (the brief's *Not in this job*), and is proposed in the report for an inbox row on Brandon's yes.
- **Decided (16 Nov 2026, at stop 1): week 4 is built from `main` in a worktree.** The phase branch sends the gate `gate.md` v4 (the Math tile's `not_here` rule, and "A math card") and `main` sends v2; the brief's rule settled it. The library import and the fetch ran from the phase branch, whose library held the 32.
- **Decided (16 Nov 2026, 12:25, go at stop 1): the ★ 32, with two changes.** Brandon: "go, but strike the pāhoehoe and ʻaʻā lesson and take the next wonder candidate in its place." So seed dispersal (candidate 19) takes Thursday's wonder. Taken with go:
  - William Tell (32) in the place of Clair de lune (26), which went to the Moon on 8 Nov;
  - the other six Hawaiʻi lessons kept as offered under the Hawaiʻi standard (8 Nov).
  *Replaces* the candidates file's ★ on 15 and 26.
- **Decided (16 Nov 2026, while writing): what the summaries leave out.** Bonheur's police permit to wear trousers (points 10 and 22), the Kingdom's end (17), Banneker's letter about slavery and Revere's ride (18), the gods in Orion's myth (4), ages in billions of years (5), and William Tell's apple (20). The nēnē's title says it came back, since it was moved from endangered to threatened in 2019.
- **Decided (16 Nov 2026, 14:07, stop 2): the look on test passed.** Brandon: "pass for those. running commands now". Then M1 to M4 ran by his hand.
- **Decided (16 Nov 2026, 15:00, stop 3): week 4 tapped as built, and the Banneker card stands.** Brandon: "The look passed. Tapped as built at [time]. The Banneker card reads the way we want." So five first cards are missing later in the week:
  - the older's Tuesday puzzle, Friday look and Saturday listen;
  - both boys' Wednesday puzzle.
  The younger's Sunday Banneker card at layer 4 brings in slavery and Jefferson, which the summary left out. The gate passed it, and the parents keep it (*touches a guardian's say*, point 18). *Replaces* the brief's "five first cards for each boy on each" day as the condition for the tap, for this week; a rebuild before the tap was offered and not taken.

## The trading boat, slice 1: decided in the brief and the job (16 Nov 2026)

Brief: `docs/trading-boat-slice.md` (*Wonder Wall*), on `phase-4-wonder-wall`; report `docs/reports/2026-11-16-trading-boat.md`. As built: docs/12, *How the trading boat is built*. **Built and played on `quark-test`; off on live.** Its migration is on test only. Spent: about $0.0004 of Anthropic's money and Google's voice inside the free tier, all on test. The brief's own *Decided already* lines (the child chooses; rumors always true; selling asks for the sum; the boat grows to 100; a day of markets then cast off; nothing lost for waiting; each boy on his own numbers; the written sum from the start; help at once; no prizes, points, streaks or timers) stand as written there.

- **Decided (16 Nov 2026, 18:05, go at stop 1, after one fix round on paper): the size of a sum follows the ladder.** Brandon, at the fix round: "Change the rule: the size of a sum follows his place on the ladder, never his boat or his money", with each trader holding a few crates, buyers taking a few at a time, a bigger boat meaning more trades, and no count above 10 until bigger multiplying. Go took the fix round's numbers as simulated:
  - his buying prices are the tables he is working on, and a usual price for any good no rumor names;
  - 2 to 10 crates a trader;
  - boats at 4, 15 and 40 hundred-dollar bills;
  - the clean-up, the one migration on test, and the row out of order.

  *Replaces* stop 1's first numbers (one price set, an unnamed good at $2, boats at 7, 15 and 30 bills).
- **Decided (16 Nov 2026, 18:53): Brandon's four pictures in** (market-stilts, market-hillside, cast-off, landing, from `Documents\quark-art`), in `public/boat` at 1344 × 896; every other picture a placeholder.
- **Decided (16 Nov 2026, 19:23 and 19:39 to 19:46): the trade is a row on the market screen.** Brandon, of the calculator trading game: "I mean, this was being run on a calculator and everyone understood it"; then, of releasing first: "No, since I got into this we're going to fix it." So the goods are a list, and the chosen good opens how many and the trade in its row, with the money, the boat and the rumor still in view. *Replaces* "a picture of exactly what is in the sum, and nothing else on the page" (10 Nov 2026) for the page around the trade; the picture of the sum stays, in the row. Options 1 and 2 for "boring" (crates dressed as their goods, the trader in character) were withdrawn.
- **Decided (16 Nov 2026, 19:34): a buyer takes the whole load, up to 10.** Brandon: "5 pineapples is not a lot of pineapples." *Replaces* the fix round's "buyers take 2 to 10 at a time"; a second buyer comes only above 10.
- **Decided (16 Nov 2026, during the look): help that does not drag, and one question at a time.**
  - Of the count: "Do I answer the top one or the bottom?". So the step is the one question, with the trade's sum as a reminder.
  - "I'm currently stuck adding 2 at a time ... 6 steps". So one crate at a time is for a missed step only, and the whole total is taken at any step. Brandon: "only gave me 3 intermediate problems not 10, so much better."
- **Decided (16 Nov 2026, 19:52 to 20:10): a way back, and a straight dial.**
  - "There is no way back from this screen." So "Never mind" (was "Choose again"), and tapping the good again closes it. Brandon: "never mind works perfectly now."
  - "How about a dial instead?" Asked round or straight: straight. So how many is a slider with a notch a crate, drawn as he slides, and the number pad is for the sums alone. *Replaces* − and +, then the number pad for how many.
  - "Dynamic sizing of the numbers causes the slider to jump down and up like crazy." So every crate is the same size and the dial holds still.
- **Decided (16 Nov 2026, 20:50, `/wwc:release` at *Your look*): the look passed.** Brandon, before it: "okay, i think we're there. this is much better." The job closes and the branch is released; the boat stays off on live.
- **Noted (16 Nov 2026, about 19:40):** Brandon: "Chat is gone, and we're fully rogue." This job's later fix rounds came from Brandon and Code at the look, with no new brief. How the next brief is written is not decided here.
- **Open, for Brandon and June:**
  - June reads the game's sentences before the boat reaches a child (rule 5). The ones not seen in play are listed in the report.
  - The boat on the boys' iPads: the Puzzle slot or a sixth tile (the 9 Nov decision gave Math the Puzzle slot); the four migrations, the ladder and each boy's places on live by Brandon's hand; a switch on live.
  - Both settled by slice 2, below: June's read on 16 Nov (the slice 2 brief's *Decided already*), the Puzzle slot, and no switch.

## The trading boat, slice 2: decided in the brief and the job (16 and 17 Nov 2026)

Brief: `docs/trading-boat-2-slice.md` (*Wonder Wall*), on `phase-4-wonder-wall`; report `docs/reports/2026-11-16-trading-boat-2.md`. As built: docs/12, *How the trading boat is built*, "Slice 2: on the boys' iPads". **Built and checked on `quark-test`; its migrations, the ladder and the family's tables on live by Brandon's hand on 17 Nov 2026.** Spent: no Anthropic money; Google's voice made one boat line on test, inside the free tier. The brief's own *Decided already* lines (June has read the game's sentences; no test play by a boy; Math takes the Puzzle slot; the boys' prices are equal, "the boys prices better be equal, they're competitive with each other"; every live command is Brandon's hand) stand as written there, except where replaced below.

- **Decided (16 Nov 2026, 21:45, go at stop 1): "go. On 3: luck alone. That way they can't copy off each other but they both have a chance to win."** Go took every recommendation:
  - the row ahead of the top of Next (the unique indexes);
  - `/parent` saves only the settings of the tables that keep the promise that no choice loses money: 6 of 27, as stop 1 found most settings let a crate sell under its cost;
  - nothing built to narrow the gap between two careful boys. The lever, a rumor that always pays the top number, is named for later. *Partly replaced* on 17 Nov by the family's first three days (below).
  - Code's, taken with go: a change of tables reaches both boys at once, with one line in `dayOf()` so only the prices change; a Puzzle card's address goes back to the wall; *Multiply bigger numbers* is not offered; the log reads in crates; a fault reading counts as no boat; `lib/boat-here.ts` is the one place that asks.
- **Decided (17 Nov 2026, from the chat, the look's first round): no switch.** Brandon: "we need to have code undo the switch, and release the math trading game in place of the puzzle, that was the decision."
  - The boat is on a child's wall, in Puzzle's place, whenever the family's times tables give it prices, on test and on live alike; with no table set, Puzzle.
  - The switch's code, its button on `/parent` and `fixture -- switch` went. *Replaces* the brief's switch (*What is built* 1), its checks 1, 2, 3 and 8, and "released with the switch off".
  - **The migration** `20261117000000_boat_switch_gone`, `alter table families drop column boat_on;`: that line, given in the chat, is Brandon's yes.
  - **A command for the tables,** `npm run boat:tables` and `boat:tables:live`, the same for every child, refusing a setting that loses money.
  - **The tables on live** are set at stop 3 by Brandon's hand (M3), with his value from the chat, which is not written here. *Replaces* the brief's *After the release* step 1 (a guardian's tap, then the switch).
  - Code's, adjacent, taken with the look: `/parent` saves every table at *Not yet* as the boat off the wall, where it refused it before.
- **Decided (17 Nov 2026, from the chat, the look's second round): the family's first three days.** Brandon: "high luck on day 1 will give one child an overwhelming lead. fix the first 3 days of the simulation, then luck after that."
  - Game days 1 to 3 are the same for every child of the family: markets, goods, crates, prices and rumors, drawn from the family and the day number. From day 4, each child's own seed.
  - *Replaces* "same prices only" (16 Nov 2026) for days 1 to 3, and stop 1's "luck alone" for those days.
  - Code's, adjacent: where a rumor points is its own draw, so where a boy stands changes only a rumor's island on a shared day. It redraws every day under the same rules; test's games were started over, and live had none.
- **Decided (17 Nov 2026, 06:26): the look passed.** Brandon: "It passed. go".
- **Stop 3 (17 Nov 2026, 07:25 to 07:44), by Brandon's hand:** M1 `db:push:live` (six migrations; its first run changed nothing, and it ran with `--yes` the second time), M2 `ladder:import:live` (20 rows), M3 `boat:tables:live` (the boat on the wall).
- **Decided (17 Nov 2026, 07:45): `/wwc:release` typed at the last stop.**

## A day cannot be written twice: decided in the brief and the job (17 Nov 2026)

Brief: `docs/unique-indexes-slice.md` (*Week 2 builds itself*), on `phase-4-wonder-wall`; report `docs/reports/2026-11-17-unique-indexes.md`. As built: docs/04, "How the Sunday build is built", *The lock*. The one migration, `20261117000001_unique_ideas_cards`, is on test (run 44264033725, green) and on live, put there by Brandon's hand. Spent: $3.71, all on test.

- **Decided (17 Nov 2026, 21:31, in the brief):** Brandon: "i would say the day can't be written twice and then maybe see if we can't get wonder wall slice 2 after that." The lock, `buildWeek`'s refusal and `--rebuild` stay as they are, in front of the indexes.
- **Decided (17 Nov 2026, 22:05, go at stop 1):** Brandon: "go". Go took:
  - **the indexes**, `ideas (theme_id, day, slot, layer)` and `cards (idea_id, child_id)`. The idea comes first so that the cards index also serves reads by idea. *Replaces* the brief's `(child_id, idea_id)` in column order only. The brief's other choice, `(child_id, day, slot, layer)`, was not taken, because a test fixture that moves a day's date would trip it;
  - **the drops**: the two plain indexes the new ones make redundant, `ideas (theme_id, day, slot, layer)` and `cards (idea_id)`, dropped in the same migration;
  - **the refusal in the database's own words**, with no code to reword it;
  - **test's weeks**: week 5 (the held Math tile's Moon week) deleted for the proof, and the proof's week 2 deleted after it;
  - **the spend**: the proof on test at about $4.20. It came to $3.71.
- **M1 (17 Nov 2026, about 22:35), by Brandon's hand:** `npm run db:push:live -- --yes` applied the migration and printed "Finished supabase db push." with no error. So live held no doubles.
- **Decided (17 Nov 2026, about 22:39): the live project's address and database user come out of the report.** Brandon: "Before the close, take the live project's address and the database user out of stop 3 in the report, and say whether that commit was already pushed."
  - They were taken out in `da15ec4`.
  - `9f85f6f` had already been pushed, so they stay in the public history. Only a force push could change that, which is Brandon's hands.
  - `docs/reports/2026-10-20-gate-live.md` holds them too. Taking them out there was offered, with no answer before the release.
- **Decided (17 Nov 2026, 22:41): `/wwc:release` typed at the last stop.**
- **Decided (17 Nov 2026, about 22:46): the bare 500 is dropped.** Brandon: "The bare 500 finding is dropped: no bug line." The finding was that the Sunday route's 500 reply for a failed firing carries no reason, which is kept in the audit row only.

## Week 5 on live, a day late: decided in the brief and the job (23 Nov 2026)

Brief: `docs/week-5-slice.md` (*Week 2 builds itself*), on `phase-4-wonder-wall`; report `docs/reports/2026-11-23-week-5.md`. Content only: no code, no migration. As built: docs/04, "How a week is mixed" (the library at 144, and week 5's pick) and "How the Sunday build is built" (live week 5). Saturday 21 Nov's pick was missed, so Sunday 22 Nov's build wrote nothing for week 5. On Monday 23 Nov the 28 were written, checked on test, put on live and built by hand from the main checkout ($14.33).

- **Decided (23 Nov 2026, in the brief, written in the chat at 18:00):**
  - The whole week in one build, as week 4, not day 1 first (Brandon: "Whole week, as week 4"). Monday's cards may be seen late that night, or not at all.
  - The pick is the left-overs plus eleven new, not a fresh forty (Brandon: "Leftovers plus 11 new").
  - Week 6's theme is not in this job (Brandon: "Leave to Saturday 28"). Saturday 28 Nov's pick carries week 6's theme, week 6's 28 and week 7's theme, so the theme loses its week of lead once.
  - No code changes, every live command is Brandon's hand at a planned stop, and everything `docs/saturday-pick-slice.md` lists under *Decided already* holds.
- **Decided (23 Nov 2026): a second missed Saturday cost a second day.** As with week 4, the Sunday build wrote nothing and the week was built by hand on Monday; the boys had no cards on Monday until the week was tapped.
- **Decided (23 Nov 2026, at stop 1): week 5 is built from the main checkout.** The phase branch differed from `main` only in `docs/`, so a hand build sends the same as Vercel's code. *Replaces*, for this week, week 4's worktree from `main`.
- **Decided (23 Nov 2026, 18:16, go at stop 1): the ★ 28.** Brandon: "Go". Go took:
  - the phonautograph (29) not offered, since week 4's phonograph told its story, and five beats to a bar in its place;
  - Little Nemo's first page, 15 October 1905, with its last panels' words;
  - the three Hawaiʻi items kept under the Hawaiʻi standard: the flag, the bobtail squid line, Honolulu at 21 degrees north;
  - Sarah Josepha Hale's Thanksgiving on Thursday 26 Nov's then, and the flag on Sunday 29 Nov, the day after Lā Kūʻokoʻa;
  - the board row rewritten at the close as "Saturday 28 Nov: week 6's theme and 28 short lessons, and week 7's theme", at the top of Next.
- **Decided (23 Nov 2026, while writing): what the summaries leave out, and three files swapped.**
  - Left out: the 1621 harvest and its people (point 17), the war Lincoln's proclamation was written in (15 and 20) and its prayer (1); how West African instruments reached America (18); Tchaikovsky's death soon after his Sixth (12); Harvey's experiments on animals; the Cherokee's forced removal (17); the Kingdom's end (17).
  - Not claimed: how many years Hale campaigned, or how many presidents she wrote to (the sources disagree); whether the Roman die's opposite faces add to seven; how many plants the tapestry shows.
  - Swapped, for credit lines that read right: Sargent's Google Art Project file (its title carried Wikidata codes) for a clean copy; Harvey's arm figure (credited "Unknown authorUnknown author, Unknown date") for the Bibliothèque nationale de France's plate from the 1628 book; Henry Inman's Sequoyah dropped (its title carried the same codes). *Replaces* the candidates file's items on 5, 8 and 21.
- **Stop 2 (23 Nov 2026, about 18:41): no word on the look at test's `/parent/content`.** Brandon ran M1 to M4, which the stop gave only on go.
- **Decided (23 Nov 2026, 19:08, stop 3): Brandon's `/wwc:close` at the week page's look.** It is his go for the look, so its three checks passed: seven days with five first cards a day apart from the three named empty tiles, *Before you tap* naming every card held back, and every title the idea's name. He named neither choice, so no day was rebuilt (A, the recommended). The tap is his on the page; its time is not in the job's records. Three first cards are missing: both boys' Monday then (the acronym) and the younger's Tuesday listen (the pedal harp).

## The week builds with nobody's hands: decided in the brief and the job (23 and 30 Nov 2026)

Brief: `docs/week-without-hands-slice.md` (*Week 2 builds itself*), on `phase-4-wonder-wall`; report `docs/reports/2026-11-23-week-without-hands.md`. As built: docs/04, *How the app writes its short lessons*, with "The long-term plan", "How a week is mixed" and "How the Sunday build is built". One migration, `20261123000000_lessons_runs`. Proven on `quark-test` through the dev server; on Vercel from the release of 30 Nov 2026.

- **Decided (23 Nov 2026, in the brief): the parents do not pick short lessons, and the app stocks itself.** Brandon: "Why would we need to approve in triplicate? The theme first, then the pantry, then the cards?"; "we need to get this running on it's own, not stock a big pantry". *Replaces* "one stop and one reply carry the theme and the 28" (8 Nov). The candidates files stay as history.
- **Decided (23 Nov 2026, in the brief): a day is short only by a parent's block.** Brandon: "The only reason a day should be short is if a parent blocks a tile on Sunday before the cards release." *Replaces* "When a slot runs out of lessons, nothing is built" (16 Oct).
- **Decided (23 Nov 2026, in the brief): no Puzzle cards while the trading boat is here.** *Replaces* 17 Nov's "the week is built as before" (the Sunday build still made the seven Puzzle cards).
- **Decided (23 Nov 2026, in the brief): rule 5 stands.** The gate checks every card, and a guardian's tap makes the week live.
- **Decided (23 Nov 2026, 21:10, go at stop 1): the design, with four changes.** Go took:
  - the lesson writer on six firings a day, writing only for the next unbuilt week;
  - the Sunday build writing what its day lacks, then building, every hour from 6 am to 9 pm;
  - Wikipedia as the reference, and a second call checking each summary against it;
  - no lesson that touches a values point;
  - the app's lessons kept in `plan_topics` as `app/<key>/<band>`;
  - the migration;
  - a week no theme holds called "Week N: short lessons";
  - four tiles while the boat is here;
  - this job ahead of the Saturday 28 Nov row, with its row at *building*.

  The four changes, in Brandon's words:
  1. "Holidays are placed on their days, as decided 28 Oct; the writer is given next week's dates and holidays." *Replaces* stop 1's "holidays are not placed".
  2. "Never text only. A first card always has a picture or recording; try another idea until one is found." *Replaces* stop 1's text-only last resort.
  3. "Themes keep working: a theme file names its week, so one written later lands on the week it names, and a week with none is short lessons alone." *Replaces* stop 1's "no theme written by hand until the next slice".
  4. "No whole Hawaiʻi lesson, but a Hawaiʻi tie-in line inside another lesson is allowed when the reference supports it."

  Vercel's cron limit was confirmed at go: Hobby allows 100 entries, each once a day. 23 are used.
- **Emergency stop (23 Nov 2026, 21:53): the workspace's monthly API limit.** Every Anthropic call was refused until 1 December UTC, so nothing more could be written on test.
- **Go (30 Nov 2026, 20:19).** Brandon: "The workspace limit is now $150 a month and December has rolled, $0 spent. Live's key is in the same workspace, as far as Brandon knows." The Saturday 28 Nov pick was missed and Sunday 29 Nov made no week 6, so the boys had only the boat.
- **Decided (30 Nov 2026, 20:19, at go): week 6, the week already begun, is written and built on live by hand after the release.** Brandon: "Say how week 6 is written and built on live by hand after the release, from which day, with which commands at which stop, and what it costs, so the boys have cards by Tuesday 1 Dec evening." This built `lessons:write[:live]`. Monday 30 Nov is built too and never shown, because the tap takes only a whole week.
- **Decided in the job (30 Nov 2026): a credit line that would read wrong is refused, and a recording search reads 8 hits.**
  - Code's check 5 on test's week 6 failed on 4 of 28 credit lines: an upload or edit trail where the maker goes, a description where the maker goes, and 2014 for a print of about 1855. The writer now skips such a candidate (`creditProblem()` in `core/content/credit.ts`). Test's week keeps the four.
  - Day 7's listen missed twice on test, while a US Fish and Wildlife Service recording sat on Commons below CC BY-SA files.
- **Stop 2 (30 Nov 2026, 22:13): the look passed.** Brandon: "The look: 1 pass, on a five-minute read, not a full one; a real read of a week is about two hours, so "about ten minutes" was wrong and the report should say so. 2 pass, nothing seen that is wrong. 3 pass." The estimate is a bug line below.
- **Decided (30 Nov 2026, 22:13): Code runs a stop's live commands on Brandon's go.** It is recorded under *How Quark is built with Claude*, below, with what it replaces.
- **Decided (30 Nov 2026, 22:16): `/wwc:release` at *Your look*.** It is Brandon's go for the look, and it starts the close and the release.

## A Claude session writes one day, as a proof: decided in the brief and the job (1 Dec 2026)

Brief: `docs/author-proof-slice.md` (*The family's own Claude writes the week*), on `phase-4-wonder-wall`; report `docs/reports/2026-12-01-author-proof.md`. As built: docs/04, *How a Claude session writes a day*. No migration. Proven on `quark-test`; nothing on live.

- **Decided (1 Dec 2026, in the brief): the writing shifts off the API first; what cannot shift is tuned after.** Brandon: "$24 a week just isn't realistic for a family for an app."; "shift off of API first, then tune what we can't shift".
- **Decided (1 Dec 2026, in the brief): the approval stays once a week, for the whole week.** Brandon: "we're not going to go day by day. if parents struggle to remember a weekly task a daily task will never get done".
- **Decided (1 Dec 2026, in the brief): the API's writer and the hourly Sunday build stay as released.** Brandon: "he can stay put for now". This job changed neither.
- **Decided (1 Dec 2026, in the brief): the author never checks itself.** The fact-check is a separate session, and the gate stays a separate check.
- **Decided (1 Dec 2026, in the brief): rules 5 and 7 stand.** Every card passes the gate and waits for a guardian's tap. A session is told about a child only what the card prompt carries today.
- **Decided (1 Dec 2026, in the brief): the session is held to the app's writer's rules.** These are: open sources only, the idea named in every title, no idea repeated, what the lessons lean on, no whole Hawaiʻi lesson, never text only.
- **Decided (1 Dec 2026, 07:20, go at stop 1): the design, with three changes.**
  - Go took:
    - the one command;
    - the sessions with no person in them, no key and no database;
    - one copy of every rule, as a frame followed by the app's own prompt files;
    - the import through `buildWeek()`'s own two writers;
    - the item flag staying an API call;
    - candidates found by the app's own search;
    - a session's lessons kept as `session/<key>/<band>`;
    - the table and its do-not-build lines;
    - about $2 to $5 of API money.
  - The changes, in Brandon's words:
    1. "add Haiku 5.5 at its default effort to the fact-checker's table, a fourth setting."
    2. "the day's sessions costing more than $10 at API prices is a measure in the table, not a "do not build on this" line; Brandon judges the load himself."
    3. "before building on them, confirm --restricted and --permission-prompts against `claude --help` on this machine, and use the flags that exist to the same effect."
  - Also: "the command prints which Claude account it is signed in as before any session starts". The `/usage` readings were "as you recommend": both readings are the whole job's, and the run's load comes from the sessions' token counts.
- **Decided (1 Dec 2026, 07:20, at go): the author runs when Brandon runs the command, never on a schedule or a hook.** Brandon: "can we have this be a command I run when I choose to do it?" *Replaces* the brief's "It runs on Brandon's PC overnight for now" ("on my PC overnight is fine for now", 1 Dec).
- **Decided (1 Dec 2026, 07:20, at go): it may write more than one week ahead when Brandon has allowance left.** Brandon: "i might want to do more than 7 days of lessons to bank a few extra cards". This is the session's rule; the app's own firings still write only for the next unbuilt week (23 Nov).
- **Decided in the job (1 Dec 2026): `acceptEdits`, with `--permission-prompts none`.** Every flag in the design exists on Claude Code 2.1.333. `dontAsk` refused a write in the session's own folder, so `acceptEdits` is the flag "to the same effect" (go's change three).
  - A write outside the folder is refused by `--restricted`.
  - Any other command is refused, never asked.
- **Decided in the job (1 Dec 2026): the fact-checker is Sonnet 5.5 at medium.** The planted set ran four ways:

  | Setting | Planted errors caught | True claims named |
  |---|---|---|
  | Opus 5.5, high | 9 of 9 | 0 |
  | Opus 5.5, medium | 9 of 9 | 0 |
  | Sonnet 5.5, medium | 9 of 9 | 0 |
  | Haiku 5.5, its default | 7 of 9 | 2 |

  Sonnet at medium was the cheapest that met the line. *Replaces* stop 1's "until then, Opus 5.5 at high".
- **Stop 2 (1 Dec 2026, 08:35): check 1 failed.** Brandon: "The look. Check 1, the ten pairs in order: B, A, A, B, B, B, =, =, A, A. Check 2: pass, "those are fine lessons". Check 3: pass, nothing wrong." Scored, the pairs went 6 to the API's card, 2 to the session's, and 2 with no difference.
- **Decided (1 Dec 2026, 09:22, the fix round).** Brandon: "Not closed. Check 1 fails: the API's card was picked in 6 of 10. The session was not given what the API has."
  - **The layers on Opus 5.5 and the cards on Sonnet 5.5, each at the effort the API's own calls run at.** Found: Opus 5.5's default effort is medium and Sonnet 5.5's is high. *Replaces* stop 1's one day writer on Sonnet 5.5 at medium.
  - **The layers and the cards are written by separate sessions, the layers one tile at a time, as the API's calls are.** *Replaces* stop 1's one session for both, "so the cards are written by the one that knows why each layer is there".
  - **A chain is held to `ideas.md`'s own rule, "what the topic summaries say or what is well established".** Its fact-checker names "an invented or wrong fact, date, number, name or cause, and a claim that contradicts the texts, and nothing else; lesson-check.md stays as it is for lessons." *Replaces* `session-check.md` v1, which held a chain to everything a lesson is held to.
  - **Brandon sets the number of cards and every model and effort.** Brandon: "the # of cards, and the agent model and effort level are controlled by me directly when I use the session to create the cards. this includes all models used".
    - The command takes how many days to write, and the model and effort of every role.
    - The defaults are in one settings file, `author-settings.json`.
    - It prints every role's model and effort before any session starts.
    - *Replaces* stop 1's fixed models and efforts.
- **Your look again (1 Dec 2026, 11:48), and `/wwc:close` at *Your look*, 11:49: checks 1 and 2 passed.**
  - Brandon: "Check 1: the first five pairs, in order: =, =, =, =, =. "there is no difference between them now. i wouldn't pick one over the other on any of them". With five ties the API's card cannot reach six. Check 2: pass. "i briefly read through all 10, nothing jumps out as wrong"."
  - The first look's checks 2 and 3 stand, since the lessons were not changed.

## Brandon's own Claude writes the boys' days: decided in the brief and the job (1 Dec 2026)

Brief: `docs/author-live-slice.md` (*The family's own Claude writes the week*), on `phase-4-wonder-wall`; report `docs/reports/2026-12-01-author-live.md`. As built: docs/04, *How a Claude session writes a day*, *How the writing page is built*, *How the app writes its short lessons* and *How the Sunday build is built*. One migration, `20261201000000_author_settings`: on test by the workflow (run 46799134531), on live at the release's stop.

- **Decided (1 Dec 2026, in the brief): the writing shifts off the API first; what cannot shift is tuned after.** Brandon: "shift off of API first, then tune what we can't shift".
- **Decided (1 Dec 2026, in the brief): a command Brandon runs when he chooses, never a schedule or a hook.** Brandon: "can we have this be a command I run when I choose to do it?". *Replaces* the proof's "test only: there is no `:live` twin".
- **Decided (1 Dec 2026, in the brief): he controls how much is written and every role's model and effort, now from a page.** Brandon: "I want a place that's clear, a page in the quark site, something, that gives me the ability to change agent models/efforts, change what running this means. Maybe we still have to go to code or powershell to run the NPM, but it should be able to take its settings from the parent app." *Replaces* the proof's `author-settings.json`, which is deleted; the page starts from its values.
- **Decided (1 Dec 2026, in the brief): the page shows where the writing stands.** Brandon: "it should have some visibility (10 days are currently written, write more by December 5th or api will)".
- **Decided (1 Dec 2026, in the brief): he may write more than one week ahead,** and the load on his subscription is not a limit to design around now.
- **Decided (1 Dec 2026, in the brief): the approval stays once a week, for the whole week;** the tap is a guardian's (rule 5).
- **Decided (1 Dec 2026, in the brief): the roles stay as the proof left them,** with the script as conductor.
- **Decided (1 Dec 2026, in the brief): the page's flag and gate settings are for the command's runs.** What the app's own Saturday writing and Sunday build run on is not changed.
- **Decided (1 Dec 2026, in the brief): the app's lesson writer fires on Saturdays only.** Brandon: "it's fine pausing the api writer until just saturdays to give us this week to get the new process up to speed". The hourly Sunday build stays as released. *Replaces* six firings every day (23 Nov).
- **Decided (1 Dec 2026, in the brief): nothing is written at the release.** Brandon: "I dont want it writing anything at release in this slice."
- **Decided (1 Dec 2026, 16:53, go at stop 1): the design.**
  - The page is `/parent/writing`, *Writing the days*, linked from one new section on `/parent`.
  - The settings are kept in `author_settings`, written by the server only. With no row saved, the starting values apply.
  - On live, the command prints a LIVE line that cannot be missed. It refuses `--start`, a begun or live week, and the measures' tools.
  - The live printout names no child.
  - With no `--week`, a run starts at the first day not written, and the days are written in order.
  - A tile is kept, written from its lesson, written whole, or cleared and written again.
  - `chain-check` is `layer-check`.
  - The release puts the migration on live, pushes `main` and runs only `author:day:live -- --plan`.
- **Decided (1 Dec 2026, stop 1, question 1: "yes"): the Sunday build carries on a week the command started, and fills a half-built day by tile.** A theme the command writes into has an `author.day` theme row, which the Sunday build and the lesson writer count as their own. *Replaces* "any other theme starting then or later is already built and left alone", for the command's weeks. It also replaces "a day that is short is cleared and built again" for a count read with its tiles.
- **Decided (1 Dec 2026, stop 1, question 2: "yes"): the command leaves the coming week to the app while the app works on it.** That is Saturday from 1 am while the week lacks a lesson, and Sunday from 6 am to 10:30 pm.
- **Decided (1 Dec 2026, at go): Fable 5.2 for the five sessions, not the API roles.** Brandon: "offer Fable 5.2 as a model for the five roles that run as sessions on the subscription, with whatever efforts it takes; leave it off the two API roles". Every model offered takes all five efforts.
- **Decided (1 Dec 2026, 17:10, the first touch): the page is the place.** Brandon: "the page is the place I meant, and it is good for the settings for a run". He also said: "it doesn't give any status for where we are pre-run. meaning how many days are currently saved, when we need to build more before API steps in". That was the standing lines, built next.
- **Decided (1 Dec 2026, 17:58, the look, fix round 1): a small calendar, and one cost figure from the roles.**
  - Brandon: "all the writing leaves room for misinterpretation. we should just have a small calendar. if cards are already written for a day it has one color on it, if they're not written it's blank. for the cutoff date where API writes automatically a diamond or something".
  - A day's API money follows the gate's and the item flag's models and efforts, measured per setting.
  - *Replaces* stop 3's sentences on the page, and its two cost figures ($0.68 and $0.82).
  - `/parent`'s line and the printout keep their words.
- **Decided (1 Dec 2026, 18:14, `/wwc:release` at *Your look*): the look passed** after fix round 1.

## An agenda the lesson writer can draw on: decided in the brief and the job (1 Dec 2026)

Brief: `docs/agenda-slice.md` (*The family's own Claude writes the week*), on `phase-4-wonder-wall`. Report:
`docs/reports/2026-12-01-agenda.md`. As built: docs/04, *How the agenda is built*.

One migration, `20261202000000_agenda`: on test by the workflow (run 46833668944), and on live at the release's stop.
It is the first of three slices:

- the agenda;
- the record of what the boys have had and how they answered;
- the writer given the vision, the agenda and the record.

- **Decided (1 Dec 2026, in the brief): give the writer a vision, an agenda to draw on and the record, never a curriculum
  to follow.**
  - Brandon: "we want to give the lesson writer a vision, access to an agenda which it can use for inspiration, and
    access to what topics the children have already covered and how their responses were. I think we should avoid
    telling the lesson writer to follow a curriculum directly. It should have autonomy to choose lessons but have the
    curriculum as input".
  - Of the agenda: "It's really a distillation of the curricula to what is useful for our card maker."
- **Decided (1 Dec 2026, in the brief): the source is the Core Knowledge Sequence (2023).**
  - Brandon, of the Foundation: "they have a lot of good, free, age appropriate educational items".
  - Grades 2 to 6 (Brandon: "2 to 6 is fine for now"), in five domains. Mathematics is left out: it lives in the games.
- **Decided (1 Dec 2026, in the brief): private to the family.** Brandon: "3 private".
  - It is kept in the family's own Quark and the work folder, never the repository.
  - Another family's agenda, or a shared one, is not built.
- **Decided (1 Dec 2026, in the brief): Brandon reviews it, and talks to June himself.** Brandon: "I will talk to her,
  I'm fine to review without her direct input".
- **Decided (1 Dec 2026, in the brief): every role's model and effort is Brandon's,** printed before any session
  starts.
- **Decided (1 Dec 2026, 21:23, go at stop 1): the design, as stop 1 gave it.**
  - **The licence:** the PDF's own notice (its third page) puts the Foundation's curriculum series under CC BY-NC-SA
    4.0, with an attribution line. Kept private, with the line on the page, the family's use meets its terms. That is
    what the PDF says, not legal advice.
  - **The sessions:** 25 groups, one grade of one domain. Each group gets a drafter, code's checks, a fresh checker,
    one fix round and a fresh checker again, in grade order.
  - **An entry's fields** are the brief's, plus "what it names" (question 3), and nine ways of thinking.
  - **The grain by domain** is as docs/04 gives it. History units on war, religion or government are kept as the
    source has them.
  - **Where it is kept:** two tables, written by the server only. The work folder is outside the repository. Keys carry
    no words.
  - **The page:** `/parent/agenda`, *The agenda*.
  - **Spend:** no API money.
  - **Question 1** (the board and docs/08 in the tree) was not needed: the chat had corrected both files at 20:36.
- **Decided (1 Dec 2026, stop 1, question 2: "yes"): an entry set aside is brought back only by the guardian who set
  it aside,** as a blackball is lifted only by whoever placed it (rule 2). A mark is anyone's.
- **Decided (1 Dec 2026, stop 1, question 4: "yes"): live gets the agenda as drafted and checked,** from the work
  folder, not what a guardian changes on test.
- **Decided (1 Dec 2026, stop 1, question 5: "yes"): pictures of the page go in the work folder,** not beside the
  report, since they show entries.
- **Decided (1 Dec 2026, stop 1, question 6: "yes"): the first touch is grade 2 history and geography,** the first group
  in drafting order.
- **Decided (1 Dec 2026, at go): the drafter on Fable 5.2 at high, the checker on Sonnet 5.5 at high.** Brandon: "The
  drafter on Fable 5.2 at high; the checker on Sonnet 5.5 at high, as you recommend."
- **Decided (1 Dec 2026, 21:50, the first touch): the grain and the lines stand as drafted.**
  - Brandon: "these are very clear and easy to understand."
  - "The grain and the lines stand as drafted, 2-hg-08 and 2-hg-13 included."
- **Decided (1 Dec 2026, 22:29, `/wwc:release` at *Your look*): the look passed,** checks 1 and 2.

## How the tutor sounds: raised reviewing the first cards (15 Oct 2026)

Brandon's review of the 14 Oct day 1 cards: a lot of words, one picture, and lines no human tutor would write. The worst was "Wren, you love art" on the listen card: it tells a child what he is instead of letting him see it for himself. Not a rule against definitional statements, which would bite later (calling a child a helper can be the right thing at the right moment). The question is the tutor's voice. Proposed as step 4d, after 2b, since a card that starts from a picture needs the picture.

- [ ] **A character, not a caricature.** The model's default voice talks *to* the child and reflects his profile back at him. Asking for a named teacher ("write this as Miss Frizzle") turns attention to the world instead. A caricature is made of habits (catchphrases); a character is made of what they care about and the choices that follow. Should Quark's voice be a written character sheet: what they care about, how they see the child, what they do (point, ask, wait, admit what nobody knows), what they would never do, and a dozen worked moments taken from the parents' review notes? Test it blind: one idea chain in today's voice, a described stance and a named teacher, read by both parents without knowing which is which.
- [ ] **The stoic as the first character.** Brandon's model: the gym teacher who frowns and shakes his head when you're goofing off and says nothing. Few words; assumes the child already knows; about what he's doing, never who he is; and it passes, with no grudge carried into the next lesson. His silence worked because he was there and had earned respect by being fair. On a screen, silence reads as nothing happened, so how does the stoic show anything? The calm session end on rushing (phase 4) may be his headshake.
- [ ] **One voice or several?** Great teachers didn't share a personality: humorous, caring, stoic, friendly all worked. What they shared was being real, caring about the subject, and taking the child seriously. Should Quark have one voice, or several by subject (a stoic for history, a humorous one for puzzles, a caring one for the week on death and the afterlife)?
- [ ] **The narcissist test.** Some teachers seemed great at the time and were narcissists in hindsight: their personality pointed at themselves. A model playing a charismatic teacher would fail this way. How do the parents check that the voice points at the subject and the child, not at itself? Rule 4 still holds: the great teachers had strong personalities and weren't your friends. The line is whether the tutor needs the child to come back.
- [x] **The 'Wren, you love art' line specifically.** It comes from the interest-as-door mechanism (`cards.door`): the model announced the door instead of walking through it. Add to the card prompt that the interest chooses the way in and is never named to the child? **Decided (23 Oct 2026): yes, in card v6** ("Walk through it; never name it to the child"); on live week 1 no reader note says a door was named (*The boys' first live week*, above).
- [ ] **A review notebook.** As parents read cards, they write down each line that's wrong and what a good tutor would have said instead. These pairs become the worked examples in `core/prompts/manner.md` and in the character sheet. Where should the notebook live: a file in the repo, or a note field on the week preview page?
- [x] **A second reader in the gate.** The gate (step 5) is already a second model call per card. Should it also read each card as an experienced teacher would and flag lines that sound wrong, as a judgement logged in `policy_notes`, not a rule? **Decided (20 Oct 2026): yes, in the same call, as `reader_notes` (none to two plain sentences), shown beside the card and never changing the verdict; dropped if more than half the notes on day 1 are noise.** Brandon: "go" to the brief's recommendation. **Done (20 Oct 2026), and kept:** every card the model read got a note on test (38 of 38 in the re-check), 8 of them saying a handoff names Mom or Dad, which the card prompt asks for; many of the rest caught real faults. Brandon: "keep the reader notes, add one line to gate.md that a handoff naming a parent is by design" (`gate.md` v2). *Settles* the drop-if-noise test.

## Faces: raised reviewing the first cards (15 Oct 2026)

Kids read a lot from very little. Wren can text almost entirely in memes and smiley faces. For phase 4, the Wonder Wall; to be designed together with docs/15, the reward engine.

- [ ] **The tutor shows a face: happy, neutral or frowny.** Proposed limits from the rules: happy is for effort, never for being right (rule 8, or it becomes a brilliance word in picture form); frowny is for behaviour (rushing, tapping through, rudeness), never for a wrong answer (rule 1 on shame, rule 3 on guessing first); neutral is the default, so the happy face stays rare enough to mean something. Risk: a happy face becomes a token the child chases (rule 4). Does the face fit the "guide, not a friend" line, and does it need the reward engine settled first?
- [ ] **The child answers with a face.** One tap at the end of a card ("how was that one?"): happy, neutral or frowny. It costs the child a second and tells the curation engine what landed, in line with docs/12, teaching that tests itself. Where is it stored, and how much weight does it carry against delayed recall?

## Review of the 2c rebuild of day 1 (16 Oct 2026)

Brandon's notes from `/parent/week/<theme>` after step 2c. Much better than 14 Oct: four different pictures on the first cards, a recording that plays, and the "Then" card pointing at the photo ("the lit-up towns along the river make the long stem of a glowing flower") instead of telling. Still to fix:

- [x] **The door is still announced, more softly.** Listen layer 1 opens "Wren, imagine you're a painter": his art interest pulled into a music card where it doesn't fit. Same problem as "Wren, you love art". Belongs to 4d (see How the tutor sounds), and is the first entry for the review notebook. **Closed by card v6 (23 Oct 2026),** as above.
- [ ] **Too many words.** First cards run about 100 words, and read_aloud repeats nearly all of it. Wren reads chapter books. Should a strong reader get read_aloud at all, or a shorter version? Should layer 1 have a word limit by reading level? (23 Oct 2026: the wall no longer says read_aloud; "Read it to me" reads the card's text and question. Card v6 no longer writes read_aloud at all. Still open: a word limit by reading level.)
- [x] **Credit lines carry clutter.** Commons credits show the file's edit history ("Przykuta → [edit], 2010-11-08 19:27") and repeat the file name; Met credits appear twice (the credit line and the source line say the same thing). Clean up before anything reaches the iPads, like the earlier `w:` prefix fix. **Decided (16 Oct 2026): cleaned where the credit is shown,** by `credit()` in `core/content/credit.ts`: title; maker and date; source and license. The stored attribution isn't repeated, except the Met's accession number and credit line, which join the source line once. The edit trail, the source file's name, an edit's date, Wikidata codes and upload times are left out. The stored rows are unchanged, so the kid view can use the same function.
- [x] **A date reads wrong.** The Aida credit reads as if the Marine Band played it in 1871; 1871 is when Verdi wrote it. Credit lines should keep a work's date apart from the recording's. **Decided (16 Oct 2026): the work's date goes with the composer and the performance gets its own line** ("Giuseppe Verdi, 1871" / "Performed by the United States Marine Corps Band, …"). The recording's own date shows only where Commons gives one (Syrinx: composed 1913, performed 2006).
- [ ] **Two blocked hints may be good hints.** Listen layer 3 was blocked for both boys: "Put the three on a line: the pharaohs, 1871, and today. Which two are nearer together?" The check counts naming a question's choices as a giveaway, but here the choices are only the three things being compared, and the hint gives a way to work it out rather than the answer. Is the check too strict for comparison questions? A second case (16 Oct 2026, the first mixed day 1): the two-dice layer 1 card was held back for the 7-year-old because one accepted answer is "one and one", and his first hint asks "Does each one count?". The word "one" was in it, so the hint counted as giving the answer away, though it doesn't. Number words that are also ordinary words (one, two) may need to count only as numbers.
- [ ] **How much is one day?** A day is five cards (look, wonder, listen, then, puzzle), each with four layers: up to 20 cards per child. Layers 2-4 are taps the child chooses, so the floor is five. Is five first cards a day the right amount for a 7-year-old?

## The plan: short lessons and child-chosen depth (16 Oct 2026)

Decided by Brandon (16 Oct 2026), for step 2d:

- Decided (16 Oct 2026): a week is a mix. One slot a day carries the running thread (Egypt for now); the other four carry short lessons.
- Decided (16 Oct 2026): short lessons are units of their own: one idea chain (the usual four layers) on one slot, not tied to a stretch or a week.
- Decided (16 Oct 2026): Claude Code drafts the short-lesson library; Brandon and his wife pick.
- Decided (16 Oct 2026): for now, short lessons run in the plan's order. Steering by each child's interest comes after phase 4, when the wall gives signals.
- Decided (16 Oct 2026): both boys get the same short lessons for now (ideas stay shared); each card is still written at his own level and through his own lens.

- [x] **Four weeks on Ancient Egypt?** **Decided (16 Oct 2026): no, not four weeks straight.** A 7-year-old won't stay interested in one subject for a month, and a plan made only of month-long themes rules out important things that are short lessons (why we have leap years, how a lie differs from a mistake, what compound interest does). This replaces the 13 Oct decision's shape (four weekly Egypt themes), not its aim of testing what sticks. Egypt stays as the first thread.
- [x] **Short lessons as units of their own.** The plan should hold a one-day lesson (one idea chain, one slot) as easily as a stretch, with a library of short lessons beside the stretches. What does the format in `lib/plan.ts` look like for both, and what does a short lesson need (subject, slot, grade bands, sources) that a stretch topic doesn't? **Decided (16 Oct 2026): yes.** A short lesson is one idea chain (the usual four layers) on one slot, not tied to a stretch or a week. Claude Code drafts the library; Brandon and his wife pick. The format is proposed in `plan/candidates/short-lessons.md`; its open choices are under "Mixed weeks: the format and the build" below.
- [x] **A week is a mix.** Some slots follow a running thread (for example, one day of Egypt a week), and the rest carry short lessons from anywhere. How many slots or days go to threads and how many to short lessons, and who picks the short lessons: the plan's order, the engine, or the parents? **Decided (16 Oct 2026): one slot a day carries the running thread (Egypt for now), and the other four carry short lessons.** For now short lessons run in the plan's order; steering by each child's interest comes after phase 4, when the wall gives signals.
- [ ] **The child pulls the thread.** Brandon's example: one day of Egypt in a week, and Wren spends a long time on it, asking questions and going deeper. Next week the engine gives him a little more Egypt, or more lessons of a similar style. Which signals count (time on the card, layers tapped, questions asked, the child's face rating), how strongly does one week's interest move the next, and how does a thread rest when the interest fades? The signals come from the wall, so this is built after phase 4; the plan format can change before then. (Decided 16 Oct 2026: not before phase 4; until then short lessons run in the plan's order.)
- [ ] **The boys' weeks may diverge.** Ideas are shared by both children today, which keeps cost down. If each child's interest steers his own threads, some slots become per child. How much divergence is allowed, and what does it cost? **For now (decided 16 Oct 2026): no.** Both boys get the same short lessons and ideas stay shared; each card is still written at his own level and through his own lens. The question comes back with steering, after phase 4.
- [ ] **Coming back is a recall check.** A thread that returns after a break gives phase 6 a natural delayed-recall check (docs/12). Should the engine schedule returns on purpose?

## Mixed weeks: the format and the build (step 2d, 16 Oct 2026)

The proposal, with a first library of 28 short lessons, is in `plan/candidates/short-lessons.md`. These are the places where there's a real choice; **Proposed** marks the one Claude Code would build. **Decided by Brandon (16 Oct 2026): every Proposed option, and the seven subjects stay for now.** Built in step 2d; see docs/04, "How a week is mixed".

- [x] **Which slot the thread takes each day.** (a) **Proposed:** each thread topic keeps the slot it was written for, and the topics run in the file's order, one a day. Egypt's order is then, wonder, look, listen, then, puzzle in every week, so the thread meets every slot within a week; "then" comes twice as often because history or geography and literature both feed it. A topic's pictures and recordings still fit its slot (the listen day has a recording). (b) A fixed rotation (day 1 look, day 2 wonder...), and the topic is written for whatever slot comes up: an even spread, but Khufu would become a puzzle and a listen day of Egypt might have nothing to hear. (c) A fixed rotation, taking the next thread topic whose slot matches: slots stay honest, but the stretch runs out of order and Egypt's eight "then" topics pile up at the end.
- [x] **One library file or several.** (a) **Proposed:** one file, `plan/short-lessons.yaml`, with its own `sources` and its `lessons` in the order they run. (b) One file per subject: easier to browse, but the running order has to be stated somewhere else. (c) One file per lesson: suits sharing between families later, but the order and the sources are harder to see.
- [x] **How the schema tells them apart.** Today `plan_topics` has one row per week per band and one per topic per band, keyed `<stretch>/w<week>/<subject>/<band>`. (a) **Proposed:** one small migration. `plan_topics.kind` (`week`, `thread`, `short`) and `plan_topics.position` (a thread topic's place in its stretch, 1-24 for Egypt; a short lesson's place in the library); short lessons keyed `short/<key>/<band>`, with no week and no parent; and `themes.plan_week`, the family's week number in the plan, unique per family, by which a mixed week is found (today a theme is found by its one stretch week row, and a mixed week has none). Thread topic keys stay as they are, so nothing already built points at a missing row. (b) No migration: tell them apart by key prefix and an empty week, and find a theme by its `week_start`. Fewer moving parts, but the order of short lessons and thread topics would live only in key strings and the import.
- [x] **Which short lessons a week gets.** In the plan's order, each of the day's four open slots takes the next lesson written for that slot. (a) **Proposed:** "next" means not used by an earlier week of this family (a theme with a lower `plan_week`); a rebuild keeps the week's own lessons. Adding a lesson to the library changes only weeks not yet built. (b) Work it out from the order alone (week N skips as many lessons per slot as weeks 1 to N-1 used): no database read, but adding or cutting a lesson in the middle of the library shifts every later week, including weeks already built.
- [x] **When a slot runs out of short lessons.** (a) **Proposed:** stop the build before spending anything and say which slot needs more lessons. (b) Fill the slot from another slot's lessons (a picture lesson on the listen card). (c) Give the slot a second thread topic.
- [x] **When the thread runs out.** Egypt is 24 topics: all seven days of weeks 1-3 and three days of week 4. (a) The next stretch by `sequence` starts the next day, once there is one. (b) **Proposed for now:** days without a thread take five short lessons, and the week report says the thread has ended, until Brandon and his wife pick the next thread. (c) The build stops and asks for a thread. **Closed (8 Nov 2026): a theme a week** (*A theme a week*, above; docs/04, "The long-term plan"). From week 5 every week's thread is a one-week theme the parents pick on Saturday. (b) holds only for Egypt's week 4, days 4 to 7, and (c) for a week with no theme written: the build refuses before spending and names the file to write.
- [x] **Does a short lesson's slot have to match its subject?** Egypt pairs look with art, wonder with science, listen with music, then with history, geography or literature, and puzzle with math. The draft keeps those pairs except once: humpback whale song is science on the listen card. (a) **Proposed:** any subject on any slot, since the slot is what the child does (look, wonder, listen, place in time, solve). (b) The fixed pairs, checked by the validator. Docs/17 says the five daily slots span art, science, music, history and a puzzle; with (a), a day may miss one of those.
- [x] **Do the seven subjects cover short lessons?** The draft fits every lesson into history, geography, science, art, music, literature or math: the lie and the mistake is literature (Aesop), knights and knaves is math. A subject for thinking and character (honesty, fairness, how we know) may be wanted later. Keep the seven for now, or add one? **Decided (16 Oct 2026): keep the seven for now.**
- [x] **Music Quark can't hold openly.** Beethoven's Fifth has no open recording of its first movement. **Decided (16 Oct 2026): music Quark can't hold openly is played by a parent, never linked from the kid view (rule 4), never copied in.** The lesson keeps a picture (Beethoven's handwritten first page), a parent note says what to play, and the first card's handoff asks the child to get a parent for it.
- [ ] **The overthrow of the Hawaiian Kingdom as its own lesson.** Aloha ʻOe is about the song and the queen who wrote it and touches no values point (decided 16 Oct 2026: the 1893 overthrow is left out of its summary for now). The overthrow could be a lesson of its own later, marked point 17 (explorers and colonization), after Brandon and June decide how it should be told.

## Models and costs: raised building the page (16 Oct 2026)

The page is read-only (decided 16 Oct 2026; see docs/04, "How the models and costs page is built"). Defaults picked so it could be built; each is small to change.

- [ ] **What the estimate is built from.** As built: the five most recent finished week builds, priced per day for ideas and per child per day for cards. Options: all runs ever; only runs that built a full week; or the most recent week alone. Five keeps one odd run from swinging it, but a one-day trial costs more per day than a full week would if the first day's chains are longer.
- [ ] **A spending line.** Should the page show a monthly limit the parents set, and say plainly when a month is past it? Not a notification (rule 4 is about kids, but the parents asked for under 30 minutes a week), only a line on the page and maybe in the Sunday digest. Options: no limit; a limit in `.env.local` beside the models; a limit set on the page, which would make the page no longer read-only.
- [ ] **Runs before 16 Oct.** The 14 Oct trial runs kept their replies in `.quark-debug/` (with token counts), and the 15 Oct day 1 printed only its total ($0.91). Leave them out, as built, or backfill the debug runs so the estimate starts with real numbers?
- [ ] **Thinking tokens.** Found building the gate (20 Oct 2026): the model adapter (`core/model.ts`) doesn't set thinking, so every call thinks by default, and thinking is paid as output. One card call at the build's first stop spent 1,944 of its 3,612 output tokens thinking; in the day-1 build on test a card call averaged about 2,265 thinking tokens, and a gate call about 253 (582 at most). Whether to turn thinking down or off for cards, ideas or the gate, and what that does to the cards, is a later decision. Brandon: "Record the thinking-tokens finding as a docs/08 line at the close for a later decision; it's not this job's."
- [ ] **Clean credits at fetch time too?** As built, credits are cleaned where they're shown and the stored rows keep what the source said. Cleaning in the Commons adapter as well would make `content_items` tidy for a shared theme file later, but rows already fetched stay as they are unless fetched again.

## How Quark is built with Claude

**The method is the `wwc` plugin (19 October 2026):** its skills, the readback agent, the stops and the reports live in `BrandonReisen/working-with-claude` (`docs/working-with-claude.md` there).

Decided (16 Oct 2026), "Working with Claude, slice 1" (`docs/working-with-claude-slice-1.md`); a tooling change, not phase work, so it lives on `working-with-claude` and is merged to `main` when it runs. Nothing here touches a screen.

- **The close-check list.** Money (API spend), anything that communicates with a real person, and any database migration on live get a real look before they happen. Everything else runs under the existing rules.
- **Auto mode stays, with an ask-list.** `.claude/settings.json` (`permissions.ask`, nothing in `deny`) stops and asks first. The command's description line carries all three plain-words facts itself, compressed: what it does, what it touches on live (LIVE in capitals for the live database), whether it can be undone. Chat lines above it are extra. *Replaces* the rules written into individual prompts ("don't kill processes", "a new migration always stops").
- **Two outputs.** Every job ends with the full report, unchanged, then the four-line read-back from the `readback` reader on Sonnet (`/readback <brief>`). Under *On live* the reader says when a stop fired but was approved. *Replaces* the builder summarising itself.
- **One writer per working tree.** The chat never edits files in the folder while a Claude Code session is open in it; a second job uses `claude --worktree`.
- **Sonnet for a briefed job**; Opus or `opusplan` when the brief leaves a design choice open.
- **A bug seen is one line under Bugs below, not a brief.** One sweep job fixes a batch.
- **In Quark a dry run against the live database is not a safe proof.** The live project is never used to prove a rule. There is one Supabase project and it is the boys' live copy. `db:push` stays an ask, not a block.
- Built differently from the brief, as at PDERP: no `defaultMode` line (Claude Code ignores it in a project file and auto is already the start mode); `/readback` runs in the main session, not as a forked skill.
- Proven 16 Oct 2026: the pushes to `main`, `Remove-Item` and `npm run db:push` asks all fired and named their rules. The `db:push` one was approved by hand and the command ran, which is why the rule above exists.

### Working with Claude, slice 2: the board and the seven session skills

Decided (17 Oct 2026), `docs/board-slice.md`; a tooling change on `working-with-claude-2`, merged to `main` when it runs.

- **Decided: one board per repository.** `docs/board.md` is Quark's own, a copy of PDERP's shape with Quark's stages; the two boards never read each other. Public: no row names a child or a nickname; "the boys" is the most a row says.
- **Decided: no Word copies.** `npm run docs:board` writes `Quark board.html` at the repository root (not tracked) and nothing else; there is no `docs:word`.
- **Decided: seeded from this page and the build order.** Open questions that name something buildable became rows; bugs stay bugs and show on the page as a count per phase. The items folded into rows stay here until phase 3 is merged, because that branch has edited the same lines; deleting them is a row on the board.
- **Decided: the seven skills are copied from PDERP and adapted** (`/idea`, `/ask`, `/job`, `/side`, `/bugs`, `/sweep`, `/close`) to Quark's records and its branch-per-phase rule; `/readback` is untouched. `/close` calls the `readback` reader directly, because `/readback` is user-only. *Replaces* the starter prompt pasted at the start of a job.
- **Decided: a Phase column** (`1`–`7`, `tooling`, or `—`) in place of PDERP's Module. The bug panel counts by the first "phase N" or "tooling" in each bug line, so `/bugs` writes it in brackets after *where*.
- **Decided: the Codex-reads-`AGENTS.md` convention changes nothing in the skills.** `AGENTS.md` is untouched; a second reviewer is a row at *not fully formed*.
- **Decided: Sonnet for the build.** `/idea` and `/bugs` commit on the branch that is checked out; the page header names the branch and commit.
- **Decided (17 Oct 2026): `/ask` has no `disallowed-tools` line.** Running it switched Edit, Write, Bash and PowerShell off for the rest of the session. `allowed-tools` only pre-approves tools, it does not remove the others, so `/ask` is read-only by its instructions, like every other skill, not by a lock. *Replaces* the line copied from PDERP.
- **Decided (17 Oct 2026): `db:push` keeps `--db-url` and scrubs its output.** Brandon asked for the URL to go through the environment if the Supabase CLI allows it; its reference page for `db push` shows no environment route (`SUPABASE_DB_PASSWORD` is for `link` only), so the script captures the CLI's output and removes the URL and password before printing (`scripts/scrub-url.ts`). Not yet run against the real CLI: the live project is never used to test it. The URL can still show in the process list while the command runs. Asked: Brandon, "pass it through the environment ... if the CLI allows it, and scrub the output as well".
- Proven on PDERP, 16 Oct 2026: an ask rule beats an allow rule even in auto, so a skill's `allowed-tools` cannot make a push to `main` run without asking.

### A test database: the second Supabase project

Decided (17 Oct 2026), `docs/test-database-slice.md`; a tooling change on `test-database`, made from `phase-3-curation` (the newest migrations are only there) and merged back into it at the close.

- **Decided: two projects, `quark` (live) and `quark-test`.** Same organisation and region. Nothing is copied from live to test; test holds invented children and one plus-address guardian. Brandon's step 4 had his own address; the plus-address replaces it so test never holds the live guardian's address (rule 7).
- **Decided: test is the default, live takes the word.** `.env.local` is test; `.env.live.local` is live and is read only by scripts with `:live` in their name (a Vitest check holds this). `npm run dev` runs on test. *Replaces* the one `.env.local` pointing at live.
- **Decided: `QUARK_TARGET=test|live` in each env file.** Each script prints its target first and refuses if the file and the script disagree. Not in the brief; added so live values pasted into `.env.local` stop at the script.
- **Decided: `--db-url` per target, not `supabase link`.** A link is one project per checkout. The sweep's scrub of the output stands; the URL can still show in the process list while the command runs.
- **Decided: the ask-list narrows to live, but in the next slice, not now.** `.claude/settings.json` is left unchanged by this job (the classifier also blocked an edit to it). The next slice rewrites the whole list: stops at steps, not commands, and live actions run by Brandon's hand. Until then the old patterns stand: `db:push`, `seed`, `packs:import` and `plan:import` still ask on test, and every `:live` twin asks too, because each old pattern ends in `*` and matches it (`npm run db:push:live` through `db:push*`, and so on). That was the intent. It did not hold: on 18 Oct 2026 `npm run db:push:live -- --dry-run` ran against live with no ask (see Bugs). So nothing here claims that every route to live asks. *Replaces* asking on every database script, when that slice lands.
- **Decided: a migration reaches live only after it has run on test** from the same branch in the same session, with the result shown. *Adds to* "a new migration always stops".
- **Decided: other families still run one copy.** `deploy/README.md` gains a *For developers* note.
- **Decided (18 Oct 2026): the row goes to *on test*, waiting on "the live ask proven to stop, in the next slice".** Brandon: "row to on test". The declined-ask proof failed (no ask fired), so the live side is not proven; the test side is. *Replaces* "live if the declined ask is enough".
- Proven 18 Oct 2026 on `quark-test`: `db:push` (all 10 migrations), `seed`, `packs:import`, `plan:import`, and a sign-in at `/parent` with the test guardian showing the family, two children and the 24 subjects. The target guard and the scrub worked. The live ask did not (see Bugs).
- `content:fetch` and `week:build` are not run in this job; they default to test.
- Tooling note: `scripts/db-push.mts` imported `./scrub-url` without its extension, which Node cannot resolve when the script runs; it now imports `./scrub-url.ts` like every other script.

### Working with Claude, slice 4: stops at steps, not commands

Brief: `docs/working-with-claude-4-slice.md`; branch `working-with-claude-4`. Tooling, not phase work.

- **Decided (17 Oct 2026): the report is the control.** Risk is caught by the full report read in the chat, not by permission prompts. *Replaces* slice 1's ask-list as the first line. Brandon, 17 Oct: "I'll sit here and hit approve to every bash request, but I just don't see the value for anyone involved."
- **Decided (17 Oct 2026): three things are run by Brandon's hand**: any command against the live database, anything that moves money, anything that sends to a real person. *Replaces* "stops and asks first" for those three. The third has no command yet; the phase 5 digest brief adds it when Resend arrives.
- **Decided (17 Oct 2026): a brief names its risky steps and each gets a STOP**, with a four-line pre-flight report. `/job` lists them at its start and names any the brief missed. *New.*
- **Decided (17 Oct 2026): everything below that line runs without asking** (deletes, kills, npm, gh, curl, Vercel reads, the test database). *Replaces* the 113-pattern list.
- **Decided (17 Oct 2026): the ask-list stays only as a backstop**: 14 patterns, each with a leading `*`; a firing is a finding. *Refines* slice 1.
- **Decided (17 Oct 2026): the plain-words description rule stays**, for the backstop and the pre-flight report. *Kept from* slice 1.
- **Decided (18 Oct 2026): API spend runs freely up to $10 a run**; a brief puts a STOP above it, with the estimate. The old estimate for a full week is $5.70, so $5 would have stopped every normal week. *Replaces* the `week:build` and `content:fetch` asks.
- **Decided (18 Oct 2026): "under fifteen patterns" counts distinct patterns** (14), each written for Bash and PowerShell, plus two Read rules for the secret files.
- **Decided (18 Oct 2026): the 13 backstop patterns not seen firing are accepted**, since proof 1 proved the mechanism they share (a leading `*` matching through a `cd … &&` prefix). *Replaces* proving each one. Brandon: "the 13 untested patterns are accepted, since proof 1 proved the mechanism they share." A pattern seen to misbehave later becomes a bug line.
- **Decided (18 Oct 2026): `working-with-claude-4` is merged into `phase-3-curation` by Brandon's hand; PDERP's half runs as its own session next.**
- **Proven (18 Oct 2026), on the restarted session:** `cd /c/Users/BrandonReisen/Documents/quark && git push --dry-run origin main` asked and Brandon declined it (his first run was accepted by mistake: a dry run, nothing sent); `cd … && npm run db:push` did not ask and printed `Target: test`; `/job docs/test-database-slice.md` listed its live dry-run as the risky step, said Brandon runs it by hand, and stopped. Closes the 18 Oct live-ask bug and the 17 Oct chained-command bug, and makes moot the `.env.example` over-match and the `/ask` tool line.

### Quark's board run as GTD

Decided (Brandon, 21 Oct 2026, 21:48 to 22:08, in the chat's clarify pass), `docs/board-gtd-slice.md`, report `docs/reports/2026-10-21-board-gtd.md`; a tooling job on `phase-4-wonder-wall`.

- **Decided: Quark's board is run as GTD,** with the same rules as the WWC and BUTLR boards. Brandon: "help me get quark's state board into a GTD format, the same as we've already done for WWC, and butlr." *Replaces* the older stages (not fully formed · raised · briefed · building · on test · on hold · live · not doing) of slice 2, 17 Oct.
- **Decided: the plugin's eight columns,** `Feature | Stage | Moved | Project | Depends on | Waiting on | Size | Where`. *Replaces* the *Importance* and *Phase* columns: the projects carry the phases, and the order of Next carries the priority. The board script no longer takes `--second June`.
- **Decided: the phases become projects.** Wonder Wall and Pilot are projects; so is "Week 2 builds itself", which is new. Digest and audio (phase 5) and Checks and difficulty (phase 6) are projects at *someday*.
- **Decided: every row's outcome is as the chat proposed it** ("yes, these look good"). The two rows waiting on June and a brainstorm, "Where the limits on 'Ask' are" and "Safety-floor lessons in the plan", were thrown away ("clear the two waiting on, we don't need those"). Two rows became bug lines, and three more were deleted as done or overtaken.
- **Decided: *To test* is "none; a check is taken at a stop before the close, never parked".** *Replaces* "the board's *on test* rows are the list". In CLAUDE.md, *Kinds of session* and *The board* now each point to the plugin's page and keep only Quark's own rules.

### Next.js to 16.4.2

Decided (Brandon, 22 Oct 2026, 08:17, in the chat), `docs/next-16-4-2-slice.md`, report `docs/reports/2026-10-22-next-16-4-2.md`; a tooling job on `phase-4-wonder-wall`.

- **Decided: Next.js goes to 16.4.2 before the release, as its own job at the top of Next.** Brandon: "accept." 16.4.0 carries GHSA-2464-fhr4-w9xw (critical) and GHSA-p3m5-59mp-jv5r (high), and its production build stops with a security error. Nothing was replaced. `eslint-config-next` moved with it; `npm audit`'s remaining `braces` line (lint tooling) was left alone, as the brief said.
- **Decided (Brandon, 22 Oct 2026, at the close): the release carries the bump, so Vercel's first build on 16.4.2 is the release's.** Brandon: "yes to both" (this, and the lint errors as a bug line).

### Next.js to 16.4.5, released alone

`docs/next-16-4-5-slice.md`, report `docs/reports/2026-11-16-next-16-4-5.md`; a tooling job on `phase-4-wonder-wall`.

- **Decided (Brandon, 16 Nov 2026, 16:10, in the chat): Next.js goes to 16.4.5 and is released the same day.**
  - His words: "can we take care of it now without impacting the weeks cards?"
  - Why: 16.4.2 carries seven advisories of 3 Nov, all moderate. Most are cached content reaching the wrong visitor where Cache Components are on, as they are in `next.config.ts`. On 16.4.2 the build and `dev:ipad` also stopped on their first run with `SecurityFatalError`.
  - `eslint-config-next` moved with it. Nothing else moved, and nothing was replaced.
  - `npm audit` still lists `zod` 4.6.5 (high; it comes through `@anthropic-ai/sdk` and `eslint-plugin-react-hooks`) and `minimatch` (moderate, lint tooling). Both were left alone, as the brief said.
  - The 16 Nov tooling bug line the week 4 report proposed was never opened.
- **Decided (Brandon, 16 Nov 2026, 16:41, at the job's emergency stop): the bump is released alone.** The gate on live stays v2, and everything else stays on the branch.
  - His words: "B. Release the bump alone. Leave everything else on the branch as it is."
  - **What it replaced:** two of the brief's *Decided already* lines. One said this job ends in `/wwc:release` of the branch, carrying the Math tile's code with math off. The other said that release moves the gate's prompt from v2 to v4 for every card.
  - **Why it stopped:** the brief's step 3 judged test's 27 Oct (40 cards, none of them math) with `main`'s `gate.md` v2 and with the branch's v4, writing nothing.
    - 39 cards agreed, and none was held back under `not_here`.
    - One did not agree: a Then card at layer 4 on whether slaves built the pyramid. v2 passed it 23 times in 24; v4 held it back as parent-led (subject 18, unsettled on test) 10 times in 16.
    - v2's words with v4's rule names passed it 7 times in 8. So the math-only words v4 adds make the gate read a parent-led subject more strictly.
  - **How it was done:**
    - The bump (`fdc9a03`) was cherry-picked onto `main` in a worktree and checked there: 451 tests, typecheck, and a clean build.
    - On Brandon's "go" at stop 1 it was pushed as a fast-forward of `main`.
    - `main` was then merged into `phase-4-wonder-wall`, so the branch's next `/wwc:release` still fast-forwards.
  - **What it leaves:** the branch's next release still carries v4 to the Sunday build.

### Code runs a stop's live commands on Brandon's go

Raised at the look of `docs/week-without-hands-slice.md` (report `docs/reports/2026-11-23-week-without-hands.md`).

- **Decided (30 Nov 2026, 22:13): Brandon's go at a planned stop is enough for Code to run the stop's live commands.** Brandon: "my approval to proceed should be sufficient for code to go. if they hit a barrier they can't get through an e-stop is always around". *Replaces* 18 Oct's "live-database commands and money are run by Brandon's hand" (*Working with Claude, slice 4*: "three things are run by Brandon's hand"; the third, sending to a real person, has no command yet).
  - A planned stop still comes before any live command. The report says what will run, what it touches and what it must print.
  - On Brandon's go, Code runs the commands itself, checks each one against the report, and stops as an emergency on anything different.
  - If a command is refused, Code does not try it another way: it stops and names it.
  - The tap on Looks good is never Code's.
  - Kept: the live project is never used to prove a rule, and a new migration waits for Brandon's yes at a stop.

### Releases

- **Released to `main`, 1 Dec 2026 (the second): An agenda the lesson writer can draw on** (*The family's own Claude
  writes the week*), with the first 1 Dec release's own records.
  - **What moved:** `main` went from `44898ba` to `93e415a` at about 22:38 HST, a fast-forward of 8 commits.
  - **Who said so:** Brandon typed `/wwc:release` at the job's *Your look* (22:29), so the close ran first. He then typed
    "Go" at the release's stop (22:37), the brief's stop 4. By the decision of 30 Nov, 22:13, the go took M1, the push,
    M2a, M2 and M3, all run by Code.
  - **M1** (22:38): `db:push:live -- --yes` applied `20261202000000_agenda.sql` alone, with "Finished supabase db
    push.". The CLI also printed deprecation warnings (`--db-url`, two `auth.*` settings).
  - **The migrations run on `main`:** 46843135548, green. Its live job ran the tests and the typecheck, found no secret,
    and skipped "Push to the live database", as set.
  - **Vercel:** "Deployment has completed" at 22:39 (production, `93e415a`).
  - **M2a and M2** (22:38): `agenda:import:live -- --plan` printed the source, the 25 groups and the count (36, 39, 48,
    51, 39; 213). Then `agenda:import:live` wrote "213 entries. The agenda now holds 213 from the source and 0 of the
    family's own."
  - **M3, live's pages read by script** (the picture timed out three times):
    - `/parent/agenda` reads "213 entries from the source, 0 of your own. 0 set aside, 0 marked as mattering most.",
      with the attribution line, the licence link and the grade tabs.
    - `/parent` has *The agenda* after *Writing the days*.
  - **What the boys see:** nothing new. No lesson, card or day was written, and no API money was spent.
  - The row goes to *live*.

- **Released to `main`, 1 Dec 2026: Brandon's own Claude writes the boys' days, and A Claude session writes one day, as a proof** (*The family's own Claude writes the week*), with the 30 Nov release's own records.
  - **What moved:** `main` went from `03c5cdf` to `44898ba` at about 18:28 HST, a fast-forward of 24 commits.
  - **Who said so:** Brandon typed `/wwc:release` at the job's *Your look* (18:14), so the close ran first. He then typed "Go" at the release's stop (about 18:27), the brief's stop 4. By the decision of 30 Nov, 22:13, the go took M1, the push and M2, all run by Code.
  - **M1** (18:27): `db:push:live -- --yes` applied `20261201000000_author_settings` alone, with "Finished supabase db push."
  - **The migrations run on `main`:** 46810011637, green. Its live job ran the tests and the typecheck, found no secret, and skipped "Push to the live database", as set.
  - **Vercel:** "Deployment has completed" at 18:28 (production, `44898ba`).
  - **M2** (18:28): `author:day:live -- --plan` printed every line the stop gave, and wrote nothing. It showed week 7 with 18 of its 28 short lessons in, from the app's firings since Tuesday 1 am. Its first day is written from the four kept lessons, for about $0.77.
  - **Live's `/parent/writing`**, read by script: 1 to 6 December written, today ringed, the diamond on Saturday 5 December, "◆ Saturday 5 December, 1 am: the app starts writing week 7 on its own, the 10 short lessons it still lacks, …. About $16 if you write none of it.", about $0.82 on the starting values, and no run yet.
  - **What the boys see:** nothing new. No day was written and no session started.
  - Both rows go to *live*.
- **Released to `main`, 30 Nov 2026: the week builds with nobody's hands** (*Week 2 builds itself*), with week 5's job and its records.
  - **What moved:** `main` went from `eef7b90` to `03c5cdf` at 22:30 HST, a fast-forward of 25 commits.
  - **Who said so:** Brandon typed `/wwc:release` at the job's *Your look* (22:16), and "Go" at the release's stop (about 22:30). By the decision of 22:13, the go took M1 and M2a to M3, all run by Code.
  - **M1** (22:30): `db:push:live -- --yes` applied `20261123000000_lessons_runs` alone, with "Finished supabase db push."
  - **The migrations run on `main`:** 46607584932, green. Its live job skipped "Push to the live database", as set.
  - **Vercel:** "Deployment has completed" at 22:31 (production, `03c5cdf`).
  - **M2a and M3a** printed every line the report gave.
  - **M2** wrote week 6's 28 lessons in two runs: the first stopped on "four rounds in a row wrote nothing" at the listen tile, and the second, run once by plan, finished. $13.56 in all.
  - **M3** built week 6 into review: 220 of 224 cards passed, $11.51.
  - **What the boys see:** week 6 from the tap (M4, Brandon's), four tiles a day with the trading boat. Then the app writes week 7 by itself.
  - The row goes to *live*.
- **Released to `main`, 17 Nov 2026, the second of the day: a day cannot be written twice** (*Week 2 builds itself*), with the 08:05 release's own records (`a78e90e`).
  - **What moved:** `main` went from `2042ac1` to `eef7b90` at 22:45 HST, a fast-forward of 8 commits.
  - **Who said so:** Brandon typed `/wwc:release` at the job's last stop (22:41, after M1, so the close ran first), and "go" at the release's stop. Between them he said: "The bare 500 finding is dropped: no bug line."
  - **What the boys see:** nothing new. The code change is two comments. The migration was on live already, from M1 by Brandon's hand.
  - **The migrations run on `main`:** 44269814297, green. Its live job ran the tests (523) and the typecheck, found no `SUPABASE_DB_URL_LIVE`, and skipped "Push to the live database".
  - **Vercel:** "Vercel is deploying your app" at the first look after the push, then "Deployment has completed" at 22:47.
  - The row goes to *live*.
- **Released to `main`, 17 Nov 2026: the trading boat, slice 2, on the boys' iPads** (*Wonder Wall*), with the 16 Nov release's own records and slice 2's board row.
  - **What moved:** `main` went from `5663851` to `2042ac1` at 08:05 HST, a fast-forward of 20 commits.
  - **Who said so:** Brandon typed `/wwc:release` at the job's last stop (07:45, after stop 3, so the close ran first), and "go" at the release's stop; he gave no other words for it.
  - **What the boys see:** the trading boat in Puzzle's place on both walls, from the deploy. The family's tables were set on live at stop 3 (M3). The gate is unchanged, `main`'s v2.
  - **The migrations run on `main`:** 44144036163, green. Its live job ran the tests and the typecheck, found no `SUPABASE_DB_URL_LIVE` and skipped "Push to the live database"; the two new migrations were on live already, from M1.
  - **Vercel:** "Vercel is deploying your app" at the first look after the push, then "Deployment has completed" at 08:06.
  - The row goes to *live*.
- **Released to `main`, 16 Nov 2026: the trading boat, slice 1, with the branch since 9 Nov** (the Math tile's held slice and its clean-up, week 4's content, the Next.js job's records).
  - **What moved:** `main` went from `e1046ac` to `5663851` at 21:15 HST, a fast-forward of 49 commits.
  - **Who said so:** Brandon typed `/wwc:release` at the trading boat's *Your look* (20:50), then "Go" at the release's stop. Before it, he decided to fix the look's faults before releasing: "No, since I got into this we're going to fix it."
  - **What the boys see:** nothing new. The gate is `main`'s v2, byte for byte, and the trading boat is off off the dev server against test.
  - **The migrations run on `main`:** 44037343404, green. Its live job ran the tests and the typecheck, found no `SUPABASE_DB_URL_LIVE`, and skipped "Push to the live database". The four migrations (the three of 9 Nov and the boat's) are on test only.
  - **Vercel:** "Vercel is deploying your app" at the one look after the push.
- **Released to `main`, 16 Nov 2026: Next.js 16.4.5 alone** (tooling).
  - **What moved:** `main` went from `4bd0ccc` to `e1046ac` at 17:13 HST, a fast-forward of one commit. `e1046ac` is the branch's bump `fdc9a03`, cherry-picked onto `main` and nothing else.
  - **Who said so:** Brandon chose it at the job's emergency stop (16:41, "B. Release the bump alone. Leave everything else on the branch as it is."). He typed "go" at stop 1, after his look on test. Code pushed it as `git push origin next-16-4-5-main:main`; it was not run through `/wwc:release`.
  - **Vercel:** its status on `e1046ac` went from "Vercel is deploying your app" to success, "Deployment has completed", at 17:14.
  - **No migration,** so the migrations workflow did not run on `main`.
  - **The branch:** `main` was merged into `phase-4-wonder-wall` (`4090dcf`, no file changed).
  - **The look on live** passed: Brandon's `/wwc:close` at 17:15.
  - The row goes to *live*.

- **Released to `main`, 9 Nov 2026, the third of the day: the tiles rotate daily** (*Wonder Wall*), with the 14:45 release's records (`91a7950`), the chat's three inbox rows (`6ef8644`) and its two math files. It was a fast-forward of 6 commits, moving `main` from `b4e2415` to `4bd0ccc` at 18:05 HST; one look at Vercel's production deployment found it pending ("Vercel is deploying your app"). Brandon typed `/wwc:release` at the job's last stop (18:01, his clean word at *Your look*, so the close ran first), and "Go" at the release's stop; he gave no other words for it. The release changes no migration, so the migrations workflow did not run on `main`. The boys' walls turn from the deploy on: Monday 9 Nov reads Puzzle first, Tuesday 10 Nov the old order, Wednesday 11 Nov Wonder first. The row goes to *live*.
- **Released to `main`, 9 Nov 2026, the second of the day: a theme a week** (*Week 2 builds itself*), with the 12:18 release's own records (`92030b7`). It was a fast-forward of 15 commits, moving `main` from `3af36b8` to `b4e2415` at 14:45 HST; one look at Vercel's production deployment found it pending ("Vercel is deploying your app"). Brandon typed `/wwc:release` at the job's last stop (14:41, so the close ran first), and "go" at the release's stop; he gave no other words for it. The push ran from the job's worktree as `git push origin HEAD:main`: its branch `worktree-theme-a-week` tracks `origin/phase-4-wonder-wall`, and HEAD was checked equal to it just before the push, since the phase branch itself is checked out in the main checkout. The release changes no migration, so the migrations workflow did not run on `main`. The Sunday build on Vercel now finds each week's theme from the plan's sequence; its first firing on this code is Sunday 15 Nov (week 4). The row goes to *live*.
- **Released to `main`, 9 Nov 2026: weeks 2 and 3 on live** (*Week 2 builds itself*), **the tutor's lines made ahead** (the tutor, slice 3) **and math practice, the proposal**, with the judge's check 6 on live (`3c6b314`) and the week 3 close's fix to the test runner (`vitest.config.ts`). It was a fast-forward of 32 commits, moving `main` from `1f2dc5c` to `3af36b8` at 12:18 HST; one look at Vercel's production deployment found it pending ("Vercel is deploying your app"). Brandon typed `/wwc:release` at the week 3 job's last stop (11:01, his clean word at *Your look*, so the close ran first), and "go" at the release's stop; he gave no other words for it. The release changes no migration, so the migrations workflow did not run on `main`. The lines' first firing on Vercel is Brandon's, by the `read -rsp … curl` line on `/api/cron/speech`; otherwise the 3 am cron makes Tuesday's lines and Monday's are made on first tap, as before. Both rows go to *live*.
- **Released to `main`, 1 Nov 2026: the model as judge of an answer** (the tutor, slice 2), together with the boys' first live week's records and a failed Talk's one log line (`178b0f0`). It was a fast-forward of 19 commits, moving `main` from `b031221` to `1f2dc5c`; Vercel's production deployment reported success. Brandon ran M1 first (the verdict columns on live), then typed `/wwc:release`, and "go" at the stop; he gave no other words for it. The migrations workflow's run on `main` (`41406927307`) was green: its live job ran the tests and the typecheck and skipped "Push to the live database" (`SUPABASE_DB_URL_LIVE` unset; the migration was already on live). The judge's row goes to *on test*, not *live*: check 6, the time to a reply, is timed on live (Brandon, 1 Nov).
- **Released to `main`, 23 Oct 2026: phase 4's first slices** (the Wonder Wall slice 1, the tutor's voice both ways from Google, Next.js 16.4.2, Quark's board run as GTD and the slice 1 brief). A fast-forward of 54 commits: `main` moved from `9694b58` to `ab9a2f7`. Brandon typed `/wwc:release` and, at the stop, "go"; he gave no other words for it. The migrations workflow's run (`40053944623`) was green: its live job ran the tests and the typecheck and skipped "Push to the live database" (`SUPABASE_DB_URL_LIVE` unset), so the two migrations (`20261021000000`, `20261022000000`) are not on live; that is stop M1, `db:push:live`, by Brandon's hand. `.claude/settings.json` is deleted on `main` by this release.
- **Released to `main`, 20 Oct 2026: phase 3** (the plan and the short lessons, content and the approval rule, ideas and cards, the models and costs page, the week preview, the policy gate on test and on live, and the Sunday build with the Looks-good page), with the test database job, slice 4 of working with Claude and the method moved into the wwc plugin that were merged into the branch. A fast-forward of 137 commits: `main` moved from `d9bd970` to `9694b58`. Brandon typed `/wwc:release` and gave the push at the terminal's ask; he gave no other words for it. The migrations workflow's run for the push (`39558916342`) was green and applied nothing: its live job ran the tests and the typecheck, and skipped "Push to the live database" because `SUPABASE_DB_URL_LIVE` is not set. The Sunday build is asleep in production until Brandon sets `CRON_SECRET` there.

## Bugs

One line each, newest first: date, where, what happened, what was expected, file, size guess. No diagnosis.

Reset on 1 December 2026: the 23 lines that stood here are in `docs/board-archive.md`.

- 1 Dec 2026, `author:day` on a week with a theme: the session that writes a thread topic's layers is given no earlier days' layers, so each day would not carry on from the day before. Expected: what the app's own build gives it, the theme's earlier layers. No week since week 6 has a theme, so nothing is wrong yet. `scripts/author.mts` (`ideasPrompt(p.plan, slot, day, [])`). Small. (Written by the chat, from the author-live report.)
- 1 Dec 2026, a Listen card's credit line on test (week 7, Monday 14 December, the chaconne in Holst's First Suite in E-flat): it reads "w: Gustav HolstThe President's Own Marine Band, Composed in 1909". Expected: the composer and the players as separate names a parent can read, with no stray "w:". The API's writer passes the same line. `core/content/credit.ts`, `creditProblem()`. Small. (Written by the chat, from the author proof's report.)
