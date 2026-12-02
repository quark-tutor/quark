# Curation engine

The engine follows a multi-year plan, not a random stream. It runs every week on its own, and a guardian taps once to make the week live.

## The long-term plan

The backbone is a knowledge sequence such as the [Core Knowledge Sequence](https://www.coreknowledge.org), organized as a timeline of history. Each theme ties several subjects together. For example, an Ancient Egypt week might include:

- the Nile and the pyramids on the map
- Egyptian art on the wall
- simple machines and levers in science
- hieroglyphs as a puzzle
- Greek and Egyptian myths in the car

Tying the subjects together is what makes knowledge stick.

**A theme a week** (decided 8 Nov 2026; docs/08, *A theme a week*). Egypt, the first stretch, runs four weeks. After it, a theme is one week: seven topics, one a day, each on the slot it was written for, in the file's order. Brandon: "Parents choose the theme for now. Let's keep it simple. … So simple, one week at a time, themes suggested on Saturday and chosen. Cards built on Sunday for approval."

- **The Saturday pick.** Each Saturday Code offers themes: the bank in `plan/candidates/themes.md`, plus new ones. The parents pick one, a new theme or the same one again, which is then a new file with seven new topics. Code writes it as `plan/<theme>.yaml` with the next `sequence`, beside the week's short lessons, and the Sunday build builds it for the parents' tap. The standing brief is `docs/saturday-pick-slice.md`.
- **The theme leads by a week.** Saturday 21 Nov 2026 picks week 6's theme and week 5's short lessons, which leaves a week to write a theme, and to fetch its pictures.
- **Week 5,** from Monday 23 Nov 2026, is the Moon (`plan/the-moon.yaml`, sequence 2).
- **Since the 30 Nov 2026 release the Saturday pick is the theme alone.** The short lessons are the app's (*How the app writes its short lessons*, below), and a theme is still a Code job's until the next slice offers themes on `/parent` all week. A theme file names its own week in its chapter's `week:` line (`week: 7` holds family week 7), so a theme written late lands on the week it names. The Moon keeps `week: 1`, counted on from Egypt as before. **A week no theme holds is short lessons alone**, "Week N: short lessons", every tile from the library. **Decided (23 Nov 2026, go):** Brandon: "Themes keep working: a theme file names its week, so one written later lands on the week it names, and a week with none is short lessons alone." *Replaces* "a week no stretch holds is refused" (8 Nov), below.

**How a week's stretch is found** (built 8 Nov 2026, `docs/theme-a-week-slice.md`; no table, no migration).

- **The order.** The stretches run in `sequence` order, 1, 2, 3, with no gap and no two alike. `sequenceProblems()` in `lib/plan.ts` names a gap or a clash. `plan:import` refuses either before it writes anything, and `prepareWeek()` refuses either in the database's own rows, because a deleted file leaves its rows behind.
- **Which weeks a stretch holds.** A stretch holds its topics ÷ 7 weeks, rounded up, and each starts the week after the one before it ends (`stretchForWeek()` in `core/curation/schedule.ts`): Egypt (sequence 1, 24 topics) holds weeks 1 to 4, sequence 2 holds week 5, sequence 3 week 6. `prepareWeek()` loads every stretch and gives the schedule the week's own seven topics, from day 1.
- **A theme is one chapter of seven.** `validatePlan()` refuses a stretch after the first unless it is one chapter of exactly seven topics. With each subject at most once and every slot fed, the seven topics are the seven subjects, one each.
- **A week no stretch holds** is refused before anything is spent, naming the file to write: "No theme for week 6: the plan's stretches reach week 5. Write plan/<theme>.yaml with sequence: 3 (one week: seven topics), then run npm run plan:import." The Sunday build ends such a firing as `refused`, and `/parent`'s line says it in plain words ("no theme for week 6: the plan's stretches reach week 5"). `week:build` prints it, and any other refusal before spending, as "Stopped: …" and "Nothing was spent.", with no stack trace (9 Nov 2026; a test holds it).
- **Titles.** The week's title and the thread's title come from the week's own stretch. The thread's title comes from the file name, so a theme file is named as its title should read ("ancient-greece" reads "Ancient Greece").
- **What goes into the prompts.** The chapter and `earlierInThread` come from that stretch alone. So a theme's day 1 has no earlier topics, and Egypt's never reach the Moon's prompts.
- **What stays.** Weeks 1 to 4 are scheduled exactly as before, and the schedule test holds them. `week:build --stretch` is gone, since a week's stretch now comes from the files.

**The Hawaiʻi standard** (Brandon, 8 Nov 2026; docs/08, *A theme a week*). The boys live in Hawaiʻi and know more about it than the tutor does in real ways, so a Hawaiʻi card written for a visitor is poor.

- **No quota.** Since week 5 there is no "Hawaiʻi in every slot".
- **The test.** A Hawaiʻi topic or lesson is offered only when a child who lives here would learn something from it.
- **The sources.** It is written in specifics from sources deeper than an encyclopedia, as docs/08 lists them.
- **The parents judge.** Brandon and June judge each Hawaiʻi offer at the pick, and may hand Code a line of what they or the boys know, which is written in (nothing naming a child).
- **A line inside another theme.** It stays when it ties the topic to what the boys know firsthand. The Moon keeps two: basalt, the same rock as Hawaiʻi Island's lava flows; and the Apollo crews training on Kīlauea and at Kapoho.
- **A Hawaiʻi theme week** is written with June, never checked after the fact.

## The weekly cycle

1. Read last week's activity and the results of delayed checks (see [Teaching that tests itself](12-teaching-that-tests-itself.md)), the questions kids asked and any notes from parents.
2. Choose next week's theme from the plan, adjusted for what caught each child's interest.
3. Pull material only from trusted, free, public-domain or museum sources (see [Resources](05-resources.md)).
4. Write explanations at each child's level, through the [lenses](17-lenses.md) that open the theme for that child. For example, one version for a 7-year-old who likes building things and another for a 9-year-old who likes stories. The lens changes the way in, never the facts.
5. Load the touch points, queue the audio and send the parent digest.

## Per-child profile (draft)

- Age and reading level
- Current interests (sharks, knights, space, Minecraft and so on)
- Topics explored and how deep they went
- Questions asked
- Parent notes ("go deeper on this", "skip that for now")

## Open technical questions

- [ ] Can a content item be stored as a portable format (JSON or Markdown with metadata) so families and contributors can share themes?
- [x] How is the long-term plan represented: a shared, versioned file anyone can improve? **Decided (13 Oct 2026): the plan is YAML under `plan/`, one file per stretch, imported by `npm run plan:import`.** The format is in `lib/plan.ts`; the first stretch is `plan/ancient-egypt.yaml`. A stretch is a running thread: its weeks are chapters, each covering the five wall slots (history or geography feeds the "then" card, and literature sits beside it there), and its topics run one a day. Every stretch after Egypt is a one-week theme (8 Nov 2026; "The long-term plan", above). Beside the stretches, `plan/short-lessons.yaml` holds the library of short lessons (decided 16 Oct 2026). How the two are mixed into a week is below, under "How a week is mixed".
- [ ] Which parts need a live AI model, and which can be pre-generated and reviewed by people?
- [x] Which outside content items need a person to approve them? **Decided (13 Oct 2026): items from open-access APIs that are CC0 or public domain and carry no model-tagged flag (`nudity`, `violence`, `frightening`, `needs_review`) are approved automatically.** Flagged items wait for a guardian on a review page in `/parent`. How it is built is below.
- [x] Does every topic get a picture? **Decided (15 Oct 2026): yes, every topic, puzzles included, with one or two approved items, so a topic can look different when it comes back in the week.** Claude Code proposes candidates and Brandon picks; how it is built is below.
- [x] Musopen and CC BY-SA items for Egypt. **Decided (15 Oct 2026): keep them, and add an open item beside each.** Handel's Israel in Egypt keeps its Musopen source and adds the 1888 Edison recording from Commons; the Rosetta Stone topic keeps its CC BY-SA photo and adds a CC0 photo of the stone and a public-domain photo of Howard Carter. The shakuhachi recording was dropped because its public-domain date is unknown.
- [x] Does a week go live on its own? **Decided (13 Oct 2026): no.** The weekly job leaves a theme in status `review`. A guardian sees each child's cards and what the gate held back, and taps once to make it live. Nothing goes live on its own. (The line first said "what the gate changed"; the gate never changes a card, see "How the gate is built". How the tap is built is below, "How a week goes live".)
- [x] Can a guardian change which model does which job from `/parent`? **Decided (16 Oct 2026): no, the models page is read-only.** The models stay in `.env.local` (and Vercel's environment), which keeps the page simple and hard to change by accident. How it is built is below.

## How the approval rule is built

Everything a child sees comes from `content_items` with `approved = true`. `npm run content:fetch` fills that table from the sources the imported plan names, and `/parent/content` is where a guardian decides the rest.

- **Sources and adapters.** `content_sources` has four rows, each with its rule in `license_note`: the Met (CC0 when `isPublicDomain`), the Art Institute of Chicago (CC0 when `is_public_domain`, images through IIIF at 843 pixels), Wikimedia Commons (the license read from each file's own page) and Musopen (checked by hand, never approved automatically, because its site refuses automated requests). Each has one adapter under `core/content/` that fetches one item by its id with plain `fetch`. There is no search: the plan names exact items.
- **Flags.** The gate model looks at each item's image and what its source says about it (`core/prompts/flag-content.md`) and returns flags from a fixed list: `nudity`, `violence`, `frightening` and `needs_review`, with one sentence for parents. Frightening is judged for a 7-year-old: a mummy's face can pass, a flayed figure can't.
- **The rule.** An item is approved automatically only when its license is CC0 or public domain and it has no flags (`core/content/rule.ts`). `approved_how` records `auto` or `guardian`. Everything else stays unapproved and waits. A guardian's rejection is kept in `rejected_at` and `rejected_by`, and a rejected item is never approved again.
- **The stored copy.** Every approved or waiting image is copied into the private Storage bucket `content` at `<source>/<external_id>.<ext>`, recorded in `metadata.storage_path` beside the original URL, because the wall works offline and never loads images from museum sites. An original over 20 MB (Storage takes at most 50 MB a file, and a 30,000-pixel scan is no use on an iPad) is stored as the source's large preview instead, 1280 pixels wide for Commons, and `metadata.stored_from` says `preview`. The Art Institute's image server wants the same `AIC-User-Agent` header as its API. Recordings keep their URL only, for now.
- **Running it again** changes nothing: an item already in the table isn't fetched, flagged or copied again. A failed fetch stops the run and names the item.
- **The review page.** `/parent/content` lists the items waiting, then the approved ones, then the rejected ones, each with its picture, source, license, flags and the model's note. Any guardian can approve or reject; both are written to the audit log.

## How a topic gets its picture

Every topic in a stretch names one or two items in its `sources`, so that no card comes out text only and a topic can look different when it comes back later in the week. The adapters fetch by exact id and never search, so finding the items is a separate step that a person signs off on.

- **Finding candidates.** For each topic without sources, Claude Code searches the Met (Collection API search), the Art Institute of Chicago (API search, public domain only) and Wikimedia Commons (file search), using throwaway code that isn't kept and isn't added to the adapters. Every candidate is then fetched through the real adapter, so its id and license are the ones `content:fetch` will see.
- **The rules for a candidate.** CC0 or public domain only; for Commons, the license on the file's own page. No nudity. Nothing frightening for a 7-year-old: a mummy's face can pass, a flayed figure can't. A real object or place that shows the topic's mechanism (a nilometer for the flood, a sledge for hauling, a weight carved with number signs for the puzzle) before a modern illustration. A "listen" topic gets a recording, preferably from Commons, because Musopen is checked by hand and never approved automatically.
- **The candidates file.** `plan/candidates/<stretch>.md` has one section per topic (week, slot, title) with 2-4 candidates: source, id, title, URL, license, what it shows and why it fits, with the one or two Claude Code would take marked. It's committed before anything changes, and a guardian picks. The chosen items go into the stretch's `sources` and each topic's `sources`. The file stays as the record of why each was picked.
- **The validator warning.** `planWarnings()` in `lib/plan.ts` names every topic without sources, and `plan:import` prints them. It's a warning, not an error, so a stretch can be imported while its pictures are still being found. A test holds the Egypt stretch to none.
- **When a topic has no good item.** The candidates file says so plainly, naming what was looked for and not found (for Egypt: a photo of a nilometer's scale marks, a knotted 3-4-5 rope, papyrus being made, a recording of a ney). If one of a topic's items fits, the rest of the topic stays text only. If none fits, the topic stays text only, the warning keeps it visible, and the week report and `/parent/week` name the gap. Anything better done by hand than shown goes to [open questions](08-open-questions.md) as a possible parent activity.
- **After picking.** `plan:import`, then `content:fetch`, which flags and approves as above. Anything flagged waits at `/parent/content` for a guardian. The first run, on 15 Oct 2026, added 33 items for Egypt: all passed automatically, with no flags.
- **Layer 1 always has one** (decided 15 Oct 2026). Layer 1 is the card a child meets first, so when a day-slot's topic has an approved item, layer 1 of its idea chain must use one; layers 2-4 may go text only. The ideas prompt says so, and `firstLayerProblem()` in `core/curation/ideas.ts` checks it the way the hint check works. A chain whose layer 1 has no item (or an id that wasn't offered) is sent back once with the problem named. If it still has none, the chain is kept, and the `week:build` report lists it under "first cards without a picture" with the number of chains sent back. The first day 1 rebuild after this (15 Oct 2026) needed no second asks: all five first cards had an item, and the six text-only layers per child were all in layers 2-4.
- **A topic whose only item can't show its first idea.** Week 1's listen topic had only the Aida recording, so "instruments from paintings and tombs" had nothing to show. A Met harp (`met-arched-harp`) and a bronze sistrum (`met-bronze-sistrum`) were added beside it, picked the same way as the rest.

## How a week is built

`npm run week:build -- --week 1` turns the family's week 1 of the plan, mixed as below, into a theme, its shared ideas, and every child's cards and questions. The theme is `generating` while it runs and `review` when it's done; nothing goes live here, and every card is written with policy `pending`; the gate then checks each one (below, "How the gate is built"). A week already built is refused unless `--rebuild` is given, which deletes that week's ideas, cards and questions first (or, with `--child`, only that child's cards). `--days` builds fewer days, for a cheap trial. The run ends with a report: ideas and cards per child, the lenses used, cards without a picture, slots with no approved item, and the tokens and cost per model. `/parent/week/<theme>` shows the result, read-only, with each card's verdict from the gate: each card's picture (tap to open it large, from a signed URL to the private copy) or recording (a player that never autoplays; for Commons sound files the MP3 copy Wikimedia keeps, which iPad Safari plays), with its title, creator, date, source, license and credit line, and, where a topic has no approved item, a note naming the plan topic so the gap can be filled.

- **Units.** A theme is one week. A day is five cards, one per slot: look, wonder, listen, then, puzzle. An idea is one fact or concept, anchored to a plan topic and, where one is approved, a content item, with its question and answer key; ideas are shared by every child. A card is one child's rendering of an idea, at that child's level, through a lens. Layers 1-4 are separate cards on the same idea, each a step deeper, linked by `parent_idea_id` and `parent_card_id`.
- **Ideas** (`core/curation/ideas.ts`, `core/prompts/ideas.md` v5, on `QUARK_MODEL_CURATE`). One call per day and slot returns a chain of four layers on that day-slot's topic (a thread topic or a short lesson): title (the idea's name, below), statement (the fact in plain words, mechanism named), question, acceptable answers with a one-line rubric, and which approved content item it uses, if any. The call says whether the topic is part of the thread (with its chapter and the thread's last six topics, to build on) or a short lesson, which has to make a whole in four layers, and passes on any parent's part ("play the first movement for him"), with its topic's own perspective and values points. Layers 1-2 draw on the 2-3 summary and layers 3-4 may add the 4-5 material, since both children share the chain. Only approved items are offered; a slot whose topic has none is text only, and the report lists it. `source_refs` holds the plan topic keys and the item with its attribution.
- **Lenses** (`lib/lenses.ts`). A pure function picks a lens per day-slot for each child; see [Lenses](17-lenses.md), "How the picker works".
- **The idea's name** (card v6 and ideas v5, 23 Oct 2026). An idea's title is its name: the word or two someone who knows the subject would use ("Perspective", "Erosion", "A round"), or the plain name of what it is about ("The Nile's flood"); never a phrase that teases, puns or describes an action. The name is stored on the shared idea and passed to the next day's ideas call, so both children's cards and a later week use the same word (with the card prompt alone, the two children got different names for the same idea in 6 of 20 places). Each card takes it word for word as its title and says it in its words, and the question never asks for it.
- **Cards** (`core/curation/cards.ts`, `core/prompts/card.md` v6 behind `manner.md`, on `QUARK_MODEL_WRITE`). One call per child per day-slot renders the four layers as cards: title, text, image_alt, question, hints and handoff. Since v6 a card never states its own answer before asking it, and a later card says an earlier card's answer plainly before it builds on it; a card that needs a parent's part with no recording or picture of it says so from its first words ("Ask Mom or Dad to play you…"); and an interest that opens a card is walked through, never named to the child. `read_aloud` is no longer written, checked, gated or sent to the iPad ("Read it to me" says the text and the question); stored cards keep the column. Rules 1 and 2 of v6 have no code check, only the prompt, a test that the prompt carries them, and the gate's reader notes, because a card held back twice is an empty tile on a child's wall. The prompt carries the idea chain, the lens and its question, the child's nickname, age and reading level and nothing else about the child (rule 7), the family's own words (`values_profiles.statement`), the topic's own perspective and values points, and any parent's part, which the first card's handoff asks the child to get a parent for (never naming an app, a website or a link), so a card is written right the first time rather than fixed by the gate. An interest may open the first card on at most a quarter of the week's day-slots (`cards.door`), and never changes what is taught. Science cards pair how it works with who it helps. `cards.level` records the reading level and age written for.
- **Checks, in code.** Each card is checked before it's saved: four cards, two or three hints, a handoff, a description when there's a picture, no brilliance words, no links, and no hint that gives the answer away (every meaningful word of an accepted answer appearing in a hint counts). A failed check sends the call back once with the problems named. A card still failing after that is saved as `blocked` with the reason in `policy_notes`, and is never shown.
- **Questions.** One `questions` row per card: the card's question, the idea's answer key, and the hints in order. The handoff ("Ask Dad what a dam does to a river") stays on the card, not among the hints. `difficulty` is left empty until phase 6.
- **Models and cost** (decided 14 Oct 2026). Ideas run on the strongest model because they carry the facts and are shared; cards run on a cheaper one because they are many and are mostly writing. At Claude Opus 5.5 for ideas and Claude Sonnet 5.5 for cards, a seven-day week for two children is about 35 idea calls and 70 card calls, estimated at about $5.70.
- **`--plan`** prints, before anything is spent, each child's reading level and age as the cards will be written for them ("written for chapter_books, age 9"), and what the family's settings decide for each day-slot.
- **Card v6 on live: week 1, built 23 Oct 2026 to start Monday 26 Oct** (`docs/reports/2026-10-23-first-live-week.md`). 140 ideas, 280 cards, 571 seconds, **$14.32** (ideas $1.85, cards $5.63, the gate $6.84). The card checks held back 2 (a hint that gives the answer away); the gate passed the other 278. Every first card has a picture or recording where its topic has one. Both boys are written for chapter books, from the school's reading tests (no `/parent` page sets a level; it was set by SQL). The gate's reader notes, about 265 of 280: the lens's question pasted on as the opener on about 80 cards (`card.md` tells every card to open with the lens's question); the answer before the question on about 40, one card in seven, against about half on v5's day 1; an earlier card's point not said again on about 20; a lesson said outright on about 18 (the `learns_to_act` line); loose facts on about 15; none says an interest was named to the child. On test, one day rebuilt on v6 ($3.79 for two runs) took titles said in the card's own words from 16 to 29 of 40 and answer-first notes from about 10 to 3, while notes on cards that leave out what the child needs rose from 2 to 7.

## How a week is mixed

Decided 16 Oct 2026 (docs/08, "The plan: short lessons and child-chosen depth" and "Mixed weeks"): a week is a mix. One slot a day carries the running thread, a stretch such as Ancient Egypt, and the other four carry short lessons, each one idea chain on one slot, not tied to a stretch or a week. Both children get the same short lessons, and each card is still written at the child's own level and through the child's own lens.

- **The library.** `plan/short-lessons.yaml` holds the short lessons in the order they run: a key that is never reused, a subject (the same seven as stretches), a slot, a title, a summary per grade band in the stretch style, one or two sources (CC0 or public domain, picked like a stretch's; the candidates and the reasons are in `plan/candidates/short-lessons.md`), its values points (required, `[]` for none, so the gate in step 5 can read every lesson's answer) with a perspective when there are any, and an optional parent note. `validateLibrary()` in `lib/plan.ts` checks it, and `libraryWarnings()` names lessons without sources. Any subject may sit on any slot (the slot is what the child does); whale calls are science on the listen card.
- **The rows.** `plan:import` writes each lesson as two `plan_topics` rows, `short/<key>/2-3` and `short/<key>/4-5`, with `kind` `short`, no week and no parent, and `position` its place in the library. A stretch's chapter rows are `kind` `week` and its topics `kind` `thread`, with `position` counting through the whole stretch (Egypt 1-24). Stretch keys didn't change. Migration `20261016000001_mixed_weeks`.
- **The schedule.** `weekSchedule()` in `core/curation/schedule.ts` is pure. Day d of the family's week N takes topic d of the week's own thread (the seven topics of the stretch that holds the week, "The long-term plan", above) on the slot it was written for, so the thread moves through the slots: Egypt's order is then, wonder, look, listen, then, puzzle in every chapter, and its first week has the thread on then, wonder, look, listen, then, puzzle, then. Each other slot takes the next short lesson written for it that no earlier week used (a theme with a lower `themes.plan_week`); a rebuild keeps the week's own lessons first, so adding to the library changes only weeks not yet built. The whole week is scheduled even when `--days` builds fewer, and if any slot runs out the build stops before spending anything and names the slots. On a day after a stretch's last topic, inside its own last week (Egypt's week 4, days 4 to 7), all five slots take short lessons and the report says "the thread has ended" (narrowed 8 Nov 2026); a week no stretch holds is refused, as above. Week 1 uses exactly the 28 lessons in the library.
- **The library, week by week.** Since 23 Nov 2026 the library holds **144 lessons**: 28 a week for weeks 1 to 3, 32 for week 4, and 28 for week 5. Weeks 2 and 3 were each picked by Brandon and June from 40 candidates (`plan/candidates/short-lessons-2.md`, `-3.md`; the 12 a week does not take are offered again the next). Week 4's 32 were picked on Monday 16 Nov from the 51 in `plan/candidates/short-lessons-4.md`, two days late, so its Sunday build refused and the week was built by hand ("How the Sunday build is built", below). They are the ★ 32 with two changes: William Tell in the place of Clair de lune, which had gone to the Moon, and seed dispersal in the place of pāhoehoe and ʻaʻā, which Brandon struck at the pick. A week takes a slot's lessons in the library's order, so a week's count per slot follows the thread's slots that week: week 2 was look 6, wonder 5, listen 6, then 5, puzzle 6; week 3 was look 5, wonder 6, listen 6, then 5, puzzle 6. **Week 4** has Egypt's last three topics on days 1 to 3, so it needs **32**: look 7, wonder 7, listen 6, then 6, puzzle 6. From **week 5** every week has a theme, so it needs **28**, its count per slot following the theme's slots: week 5, the Moon, needs look 5, wonder 6, listen 6, then 5, puzzle 6 (`week:build:live -- --week 5 --plan` said so on live, 9 Nov 2026, before week 5's 28 were picked). Week 4's 51 candidates are in `plan/candidates/short-lessons-4.md`. **Week 5's 28** were picked on Monday 23 Nov, a day late ("How the Sunday build is built", below), from week 4's seventeen left-overs and twelve new (`plan/candidates/short-lessons-5.md`): the phonautograph was not offered, since week 4's phonograph had told its story, and five beats to a bar took its place. Sarah Josepha Hale's Thanksgiving lands on Thanksgiving, day 4, and the flag of Hawaiʻi on day 7, the day after Lā Kūʻokoʻa. Three Commons files were swapped while the lessons were written because their credit lines read badly (a Commons title carrying Wikidata codes, "Carnation, Lily, Lily and Rosetitle QS:…"; a maker given as "Unknown authorUnknown author"). A lesson the family's settings would hold back for a child (`week:build --plan` names it, before anything is spent) leaves the library before its week is built, and the next candidate in its slot takes its place, so no tile is empty for it: Taps left week 3 on 7 Nov 2026, because live holds point 20 at Not yet until 10 for both boys, and it stays in the candidates file.
- **No math in the week (16 Nov 2026).** The Math tile of 9 Nov wrote each child's problem into the puzzle slot of a math week; it was held after its look failed, and on 16 Nov its code was removed from the build (`weekSchedule()`, the Sunday build, `week:build` and `validatePlan` are `main`'s again; `--math` and the two "from week" lines are gone). Every week keeps Puzzle and its 28 short lessons, and every theme feeds all five slots. Math is now the trading boat, a game worked out in code day by day, not written on Sunday and not part of the week (docs/12, *How the trading boat is built*). Since 17 Nov 2026 (the trading boat, slice 2) it takes Puzzle's place on the wall whenever the family's times tables give it prices, but the week is built as before: the Sunday build, the Saturday pick and the nightly lines still make the seven Puzzle cards, so Puzzle is ready the moment the tables are set to *Not yet*. The week page says "While the trading boat is on the wall, it takes Puzzle's place, and the Puzzle cards below are not shown." A week without Puzzle, and a Saturday pick of fewer lessons, is a later slice's.
- **No Puzzle cards while the boat is here (built 23 Nov 2026; on Vercel from the 30 Nov release).** The build asks whether the boat is here for the family, from the same tables and promise check as `lib/boat-here.ts`. When it is, a week's tiles are look, wonder, listen and then: 16 ideas and 16 cards a day for each child, not 20, and no Puzzle lesson taken. A week keeps the tiles of its first built day, so a change of tables on a Sunday cannot mix them. If the tables go to *Not yet* in the middle of such a week, there is no Puzzle tile until the next week. The week page reads "Each day has 4 tiles. There are no Puzzle cards this week: the trading boat takes Puzzle's place on the wall." `week:build` prints "No Puzzle cards: the trading boat takes Puzzle's place on the wall." **Decided (23 Nov 2026, in the brief):** Brandon, on taking slice 2's proposal: "That's fine to add it in." *Replaces* the bullet above's "the week is built as before" (17 Nov).
- **A slot that runs out is a gap, not a refusal (23 Nov 2026).** `weekSchedule()` returns the day-slots it cannot fill, and the app writes them (*How the app writes its short lessons*, below). A week no theme holds takes every tile from the library. **Decided (23 Nov 2026, in the brief):** Brandon: "The only reason a day should be short is if a parent blocks a tile on Sunday before the cards release." *Replaces* "if any slot runs out the build stops before spending anything" (16 Oct), above.
- **The theme.** Found by `themes.plan_week` (unique per family), titled from the thread's chapter on its first day ("Week 1: The river, with short lessons"), with `topic_ids` listing every row the week uses, both bands, and the chapter rows. A rebuild gives an existing theme this run's title and topics, which is how the day 1 built on 15 Oct became a mixed week.
- **Values points per topic.** A thread topic carries its chapter's perspective and values points (Egypt week 3's points ride on its topics); a short lesson carries its own. The ideas and card prompts take them per chain, not per week.
- **Music Quark can't hold** (decided 16 Oct 2026). When no open recording exists, the lesson keeps a picture (Beethoven's handwritten first page for four-notes), its summary says a parent plays it, and its parent note says what to play. The ideas are written for listening with a parent, and the first card's handoff asks the child to get a parent for it. The kid view never links to the music and Quark never copies it in (rule 4).
- **The report.** `week:build` prints, before it spends anything, which slot carries the thread each day and which short lessons run, then the usual report.

The first mixed build, day 1 of week 1 on 16 Oct 2026, put Egypt on the then card (The Nile, from source to sea) beside great-wave, leap-years, carnival-of-the-animals and two-dice. Every first card had a picture or recording, with no chain sent back; 11 of 20 layers used an item for each child. It cost $0.85. The 7-year-old's two-dice layer 1 was held back by the hint check, a false positive (see docs/08).

## How the app writes its short lessons

Built 23 and 30 Nov 2026 (`docs/week-without-hands-slice.md`, report `docs/reports/2026-11-23-week-without-hands.md`; the decisions are in docs/08, *The week builds with nobody's hands*). Proven on `quark-test` through the dev server. On Vercel from the release of 30 Nov 2026.

- **Where it runs.** `/api/cron/lessons` has six `vercel.json` entries, each once a day: 1, 5 and 9, am and pm, Hawaii (`0 11`, `0 15`, `0 19`, `0 23`, `0 3` and `0 7` UTC). The route has the Sunday build's shape: `CRON_SECRET`, 403 off Vercel unless the target is test, and `maxDuration` 300. A firing starts no new try past 270 seconds (`FIRING_SECONDS`). A firing with nothing to write writes no row and spends nothing.
  - **On Saturdays only, from 1 Dec 2026** (`docs/author-live-slice.md`; on Vercel from its release). The six entries are `0 11 * * 6`, `0 15 * * 6`, `0 19 * * 6`, `0 23 * * 6`, `0 3 * * 0` and `0 7 * * 0`: 1, 5 and 9 am and 1, 5 and 9 pm on Saturday, Hawaii (the last two are Sunday in UTC). `LESSON_HOURS` in `core/curation/writing.ts` holds the same hours, and a test holds the two together. **Decided (1 Dec 2026, in the live brief):** Brandon: "it's fine pausing the api writer until just saturdays to give us this week to get the new process up to speed". *Replaces* six firings every day (23 Nov).
  - **It carries on the weeks Brandon's command started,** as its own (`ownThemes`: the command's `author.day` theme rows), and writes only the lessons they still lack.
- **What it writes.** It writes for the week the next Sunday build makes (`nextWeek()`), and only what that week's tiles still lack (`weekSchedule()`'s gaps). Each round writes one lesson a tile, for that tile's next open day, so a lesson lands on the day it was written for. Nothing is written ahead of that week (Brandon: "not stock a big pantry"). From a Monday the firings aim at the Monday after, so a week already begun gets nothing from them.
- **One lesson.** The code is `core/curation/lessons.ts` (pure, tested) and `lessons-job.ts` (the real deps). A lesson is written in five steps:
  1. **The ideas.** Three are asked for at a time (`core/prompts/lesson-ideas.md` v3). The call is given each tile's job, every title already in the plan, what the week already has, the subjects lately on the tile, and the open days' holidays and Hawaiʻi days.
  2. **The sources.** For each idea, its English Wikipedia article is read, never shown or linked. The open candidates come from the Met's v1.1 search, the Art Institute's and Commons' (`core/content/search.ts`). Each is fetched through the real adapter, so its license is read as `content:fetch` reads it. A picture is used only when CC0 or public domain. A recording is used only when its Commons page is US public domain or CC0; a recording search reads 8 hits (30 Nov). The writer is shown up to 4 candidates, with their thumbnails.
  3. **The writing.** The lesson is written from the chosen items' records and the article (`lesson.md` v2).
  4. **The check.** A second call, on the gate model, checks it against the same texts (`lesson-check.md` v2). It names every claim they do not support, whether the lesson repeats an earlier idea, and which values points it touches. A lesson with an unsupported claim goes back once, with the claims named; then the next idea is tried.
  5. **The store.** The items are stored and flagged as `content:fetch` does (`syncItem`). The lesson is saved as `plan_topics` rows `app/<key>/2-3` and `app/<key>/4-5`, kind `short`, at positions from 100001. `plan:import` deletes only `short/…` rows its file lacks, so these survive it.
- **What is never written:**
  - a lesson that touches any values point;
  - one that repeats an idea;
  - a whole Hawaiʻi lesson (a tie-in line is allowed when the article supports it);
  - one whose item is flagged;
  - one whose first item's credit line would read wrong (`creditProblem()` in `core/content/credit.ts`): Wikidata codes, a doubled "Unknown author", an upload or edit trail where the maker goes, a description where the maker goes, or an upload date for an old picture;
  - a lesson with no picture or recording. A tile whose ideas all miss is tried again the next round.
- **Holidays** (`core/curation/holidays.ts`). These are the US federal holidays and a few days everyone keeps. Each is written for the first tile whose next open day it is, once a week. The Hawaiʻi days are given to the writer for a tie-in line only.
- **The lock.** Each round records itself in `audit_log` (`lessons.write`, no guardian). Only the earliest unended round in ten minutes goes on, as with the Sunday build's lock. The Sunday build and a run by hand take the same lock.
- **The money.** Each firing writes a `model_runs` row of kind `lessons` (migration `20261123000000_lessons_runs`: on test by the workflow, run 45348069150; on live at the release's stop). `/parent/models` names it "Short lessons written for week N". On test a lesson cost about $0.44 (30 Nov), so about $12 a week of 28.
- **By hand.** `npm run lessons:write -- --week N [--start YYYY-MM-DD] [--plan]`, and its twin `lessons:write:live`, are for a week the firings do not aim at, such as a week already begun. They run the same rounds from the laptop, with no 300-second limit and under the same lock, and record each round as "by hand".
  - `--plan` prints the week's first day, its tiles and its open day-slots, and spends nothing.
  - A run stops when nothing is open, after four rounds in a row that write nothing, or past $25.
- **What `/parent` says.**
  - **The line under the Sunday line**, dated by the latest round's week: "Short lessons for week 6 (from Mon, Dec 7): all 30 written by the app, the last on Monday at 8:49 pm, $14.26. Nothing is needed from you." While writing, it says how many are written; after a failure, what failed.
  - **Folded under it:** each lesson with its day, tile and source, and each try by who made it: "the lesson writer", "Sunday's build" or "a run by hand".
  - **The Sunday line** adds "; it wrote 1 short lesson first" when a firing wrote before it built.
- **What it cannot catch:**
  - a mistake in the reference itself, or one that the writer and the checker both read the same wrong way;
  - anything written after the lesson. The ideas and card calls add their own numbers and comparisons, and the gate's reader notes are still the only check on those (the 23 Oct bug line).
- **Measured on test (23 and 30 Nov 2026):**
  - test's week 6 is 28 lessons the app wrote, for $14.26 with two lessons taken out on purpose;
  - the Sunday route built it in seven firings, 20:34 to 20:51, for $11.34, which comes to $25.60 for the week;
  - the firing that wrote a missing lesson first and then built its day took 230 seconds.
- **Decided (23 Nov 2026, in the brief): the parents do not pick short lessons; the app stocks itself, with no big pantry.** *Replaces* "one stop and one reply carry the theme and the 28" (8 Nov).
- **Decided (23 Nov 2026, go):** "Never text only. A first card always has a picture or recording; try another idea until one is found." Holidays are placed on their days. There is no whole Hawaiʻi lesson, but a tie-in line is allowed when the reference supports it. *Replaces* stop 1's text-only last resort and "holidays are not placed".

## How a Claude session writes a day

Built 1 Dec 2026, as a proof (`docs/author-proof-slice.md`, report `docs/reports/2026-12-01-author-proof.md`; the decisions are in docs/08, *A Claude session writes one day, as a proof*). Pointed at the boys' Quark the same evening (`docs/author-live-slice.md`, report `docs/reports/2026-12-01-author-live.md`; the decisions are in docs/08, *Brandon's own Claude writes the boys' days*), with the page that sets what a run does (*How the writing page is built*, below).

Claude Code sessions on the parent's own subscription write a day's short lessons, each tile's four layers and each child's cards. Fresh sessions check the facts. The build's own code and the gate, on the API as now, take it from there. The writing costs no API money; a day costs only its gate and item flags.

**Where it runs.** On Brandon's PC, when he runs it, never on a schedule or a hook: `npm run author:day` writes into test, and `npm run author:day:live` into the boys' Quark. The measures' tools (`compare`, `check-api`, `pairs`, `planted`, `gate-cost`) run on test only.
- Before any session starts, it prints:
  - `Target: LIVE` or `Target: test`, and on live, on a line of its own: "THIS WRITES INTO THE BOYS' QUARK, THE LIVE COPY. Nothing reaches them until a guardian taps Looks good.";
  - today, and where the writing stands, in words (*How the writing page is built*);
  - the days it will write, each tile's plan, and the lessons and cards that makes, and what it leaves alone;
  - about what the gate and the item flags will cost, on the models and efforts set for them;
  - every role's model and effort, and where each was set ("the page", "the page: starting values, never saved", or "changed for this run");
  - the Claude account and plan, from `claude auth status`. It refuses unless the sign-in is `claude.ai`, the subscription.
- It names no child. `--plan` prints all of that and stops.
- Its work folders hold the children's nicknames, so they stay outside the repository: `C:\Users\BrandonReisen\quark-author\`, and its `live\` folder for live runs.

**What a run writes, and where it starts** (1 Dec 2026, live):
- **With no `--week` and `--day`,** a run starts at the first day not written, in the first week not begun that is not live.
- **`--week N --day D`** start there instead. It is refused for a week that has begun, or is live or done, and when a day before it (from the first week not begun) is not written: the days are written in order, because a tile's next lesson lands on its earliest open day.
- **`--days N`** (1 to 14; with none, the page's number) counts days from the start, crossing into the next week. `--start` is for test only.
- **Each tile of a day** is one of four:
  - kept, when it has its four layers and each child's four cards;
  - written from its lesson, when it has a lesson, whoever wrote it, and nothing built;
  - written whole (lesson, layers and cards), when it has no lesson yet;
  - cleared and written again, when something is there but not all.
- **A written day** is left alone, and a live week is never touched. Running it twice writes nothing twice: with the same `--week` and `--day` the second run writes nothing, and with none each run writes the next days not written.
- **The import** is the build's own one-day path with `fill`: only the tiles the sessions wrote go in, and the day's whole tiles stay as they are (`buildWeek`'s `fill`, `deleteTile`). The days land in review exactly as the Sunday build's do, and the tap is a guardian's.
- **A tile whose lesson no session can write** leaves a gap. The run builds that day's other tiles, then stops, saying why.
- **The coming week is the app's while the app works on it:** on the Saturday before, from 1 am, while the week lacks a lesson; on the Sunday before, from 6 am to 10:30 pm. The run refuses at its start, or stops before its next day, saying so.
- **The record.** Each run writes `audit_log` rows, action `author.day`: a start row, and a theme row for every week it writes into, so the Sunday build and the lesson writer carry that week on as their own. Its end row (`wrote`, `stopped` or `failed`) holds the days, the subscription's plan, the counts and the API money, with no child and no address.
- **It stops** before its next day once past $25 of API money.

**The roles.** A guardian sets them on `/parent/writing`. The command reads them from the Quark it is pointed at, every run (`author_settings`, migration `20261201000000_author_settings`). With nothing saved, the starting values below apply. `--<role> model[:effort]` changes one role for a run: an alias such as `sonnet` or `fable`, and an effort from `low` to `max`, or `default`. `layer-check` was `chain-check`, and `--chain-check` still works.

| Role | What it is | Starting value |
|---|---|---|
| `lessons` | a session: proposes ideas, finds open pictures and recordings, writes the day's short lessons | Opus 5.5, medium |
| `lesson-check` | a fresh session: checks each lesson against its article and records | Sonnet 5.5, medium |
| `layers` | a session for each tile: writes its four layers | Opus 5.5, medium |
| `layer-check` | a fresh session: checks the day's layers by `ideas.md`'s own rule | Sonnet 5.5, medium |
| `cards` | a session for each child and tile: writes that child's four cards | Sonnet 5.5, high |
| `flag` | an API call for each new item, as `content:fetch` makes it | Opus 5.5, medium |
| `gate` | an API call for each card: the policy gate | Opus 5.5, medium |

- **Models offered:** Opus 5.5, Sonnet 5.5, Haiku 5.5 and, for the five sessions only, Fable 5.2.
- **Efforts offered:** the model's own, low, medium, high, xhigh and max. Every model offered takes all five (the Messages API reference in Claude Code's `claude-api` skill, cached 3 Nov 2026). The model's own is medium on Opus 5.5 and Haiku 5.5, and high on Sonnet 5.5 and Fable 5.2.

The writers' starting values are the API's own calls' settings. Those calls send no effort, so each runs at its model's default: medium on Opus 5.5 and high on Sonnet 5.5. `core/model.ts` takes an `effort` option, which only the `flag` and `gate` roles here use.

**What a day costs on the API, from the roles as set** (fix round 1, 1 Dec 2026). The page and the printout use one figure: `dayCost()` and `apiEstimate()` in `core/curation/author.ts`. Each names the model and effort it assumes for the gate and for the item flags.
- **The gate's cost a card was measured** on test with `npm run author -- gate-cost --week 7 --day 2 --n 8`. It is about 4,560 tokens in at every setting, and out by setting:

  | | low | medium | high | xhigh | max |
  |---|---|---|---|---|---|
  | Opus 5.5 | $0.0205 | $0.0241 | $0.0251 | $0.0281 | $0.1515 |
  | Sonnet 5.5 | $0.0104 | $0.0104 | $0.0128 | $0.0156 | $0.0913 |
  | Haiku 5.5 | $0.0005 | $0.0006 | $0.0007 | $0.0008 | $0.0053 |

  Opus 5.5 at medium matches live's runs, $0.024 a card.
- **The item flags** are $0.0125 a new lesson on Opus 5.5 at medium. On another setting they scale as the gate's call does (an assumption: the same kind of short reading call).
- **A new day** of four tiles for two children: 32 cards and 4 lessons. That is about $0.82 on the starting values, and about $0.38 with the gate on Sonnet 5.5 at medium.

**A session** (`scripts/author-session.ts`):
- It is `claude -p` with the task on standard input, and these flags:
  - `--restricted`;
  - `--strict-mcp-config`, so no connector loads;
  - `--tools`, naming Read, Write, Glob and Grep. The lesson writer may also run one command: `node scripts/author-find.mts`.
  - `--permission-mode acceptEdits` and `--permission-prompts none`. Nothing is ever asked: a write outside the session's folder, or any other command, is refused on the spot. `dontAsk` refused a write in the session's own folder on this machine (1 Dec), which is why it is not used.
  - `--max-budget-usd 15`;
  - `--model` and `--effort`, from the role;
  - `--output-format stream-json`.
- Its environment has no `ANTHROPIC_*` variable and no Supabase, Google or cron secret. A session whose first line reports an API key, rather than the subscription, stops the run.
- Its folder is outside the repository, under `C:\Users\BrandonReisen\quark-author\<run>\`, because it holds the children's nicknames. Every session's stream is kept there in `sessions/<label>.jsonl`.

**One copy of every rule** (`core/curation/author-system.ts`):
- A session's system prompt is a short frame, followed by the app's own prompt files, word for word:

  | Frame | Followed by |
  |---|---|
  | `session-lessons.md` | `lesson-ideas.md` and `lesson.md` |
  | `session-day.md` v2 | `ideas.md` |
  | `session-cards.md` | `manner.md` and `card.md`, as `kidFacingPrompt()` gives them |
  | `session-check.md` v2 | `lesson-check.md` |

- Its task data comes from the API's own functions: `lessonTileData()`, `usedData()`, `lessonCheckData()`, `ideasPrompt()` and `cardPrompt()`. The API's calls use these functions too, and a test holds their words.

**A day, in order:**
1. **The lessons.**
   - The lesson writer proposes ideas for the day's tiles.
   - It runs `scripts/author-find.mts`: the app's own search and adapters (`core/content/find.ts`), with no key and no database. This puts the Wikipedia article and up to four open candidates, with their records, credit lines and thumbnails, in its folder.
   - It writes the lessons.
   - A fresh check session reads each lesson against its article, records and pictures, under `lesson-check.md`. A named claim goes back once, by `--resume`. If it is still named, the lesson is dropped and another idea is tried, up to three lessons a tile.
   - The import runs the writer's code checks (`lessonProblems()`), then stores and flags the items (`syncItem`, on the API).
   - The lesson is saved to `plan_topics` as `session/<key>/<band>`, kind `short`, after every lesson there is. `plan:import` keeps these rows.
2. **The layers.**
   - One session a tile, the four side by side, is given `ideasPrompt()`'s words and writes `chain.json`.
   - A fresh check session reads the day's layers by `ideas.md`'s own rule: a chain may use "what the topic summaries say or what is well established". It names only an invented or wrong fact, date, number, name or cause, or a claim that contradicts the texts.
   - The build's own checks then run: `parseIdeas()` and `firstLayerProblem()`.
   - A chain gets one rewrite, by resume. A chain still failing is not imported, and its tile has no cards that day.
3. **The cards.**
   - One session for each child and tile, four at a time, is given `cardPrompt()`'s words with that tile's finished layers. That means the nickname, age, reading level, lens, way in and the family's words, and nothing else about the child (rule 7).
   - `checkCards()` runs on every card. A card gets one rewrite; one still failing is saved held back, as the build saves it.
4. **The import and the gate.**
   - `buildDays()` takes the sessions' layers and cards as `buildWeek()`'s two writers (`writers` in `week-job.ts`). So saving the layers and cards, the lenses and doors, the questions and the database's own refusals all happen exactly as in the build.
   - Then the gate, on the API (rule 5).
   - A run stops before the next day once it is past $25 of API money.

**The measures' tools** (`npm run author -- <command>`):
- `compare`: writes a built day's layers and cards again from its own lessons, then checks and gates them in memory beside the API's cards. Nothing is written to the database.
- `check-api`: runs the chain fact-check on the API's own layers.
- `pairs`: draws ten blind pairs from a compare run, with the key in a separate file.
- `planted`: runs a fact-checker on a set of planted errors.

**Measured on test (1 Dec 2026):**
- **A new day: week 7, day 1, Monday 14 December.**
  - It used stop 1's design: one day writer on Sonnet 5.5 at medium, and Opus 5.5 at high as the fact-checker.
  - Four lessons were kept, and the gate passed 32 of 32 cards. No question was asked.
  - The sessions came to $12.96 at API prices, $8.92 of it the lesson writer's resumes.
  - API money was $0.78, against the API's own day at $3.66.
- **The comparison day (week 6, day 7) rewritten by the design above:**
  - 13 sessions in 3.4 minutes, $1.49 at API prices;
  - every chain clean on its first check;
  - the gate passed all 32 cards, where the API's own day had 27 passed and 5 held back by the card checks.
- **Blind pairs:** on Brandon's second look there was no difference in any pair he scored. The first look, with the one day writer, went 6 to the API's card, 2 to the session's, and 2 with no difference.
- **Planted errors:** Sonnet 5.5 at medium caught 9 of 9 and named no true claim.

**What it cannot catch:**
- a mistake in the reference itself, or one the writer and the checker both read the same wrong way;
- a credit line that reads wrong but passes `creditProblem()` (the report's *Found, not built*).

- **Decided (1 Dec 2026, in the brief): the writing shifts off the API first; what cannot shift is tuned after.**
- **Decided (1 Dec 2026, in the brief): the approval stays once a week, for the whole week.**
- **Decided (1 Dec 2026, in the brief): the API's writer and the hourly Sunday build stay as released.**
- **Decided (1 Dec 2026, in the brief): the author never checks itself.** The fact-check is a separate session, and the gate stays a separate check.
- **Decided (1 Dec 2026, in the brief): rules 5 and 7 stand.** Every card passes the gate and waits for a guardian's tap, and a session is told about a child only what the card prompt carries.
- **Decided (1 Dec 2026, in the brief): the session is held to the app's writer's rules,** as the app's writer is: open sources only, the idea named in every title, no idea repeated, no whole Hawaiʻi lesson, never text only.
- **Decided (1 Dec 2026, go): the author runs when Brandon runs the command, never on a schedule or a hook.** *Replaces* the brief's "on my PC overnight for now".
- **Decided (1 Dec 2026, go): it may write more than one week ahead.** This is the session's rule. The app's firings still write only for the next unbuilt week.
- **Decided (1 Dec 2026, in the job): the fact-checker is Sonnet 5.5 at medium**, the cheapest of four settings that caught at least 8 of 9 planted errors. *Replaces* stop 1's "until then, Opus 5.5 at high".
- **Decided (1 Dec 2026, fix round):**
  - the layers run on Opus 5.5 and the cards on Sonnet 5.5, each at the API's own calls' effort;
  - they are separate sessions, one a tile and one a child and tile.
  - *Replaces* stop 1's one day writer on Sonnet 5.5 at medium.
- **Decided (1 Dec 2026, fix round): a chain is held to `ideas.md`'s own rule.** *Replaces* `session-check.md` v1, which held a chain to everything a lesson is held to. Lessons stay held to `lesson-check.md`.
- **Decided (1 Dec 2026, fix round): Brandon sets every role's model and effort, and how many days.** The defaults are in one settings file, and every role is printed before any session starts. *Replaces* stop 1's fixed models and efforts.
- **Decided (1 Dec 2026, in the live brief): a command Brandon runs when he chooses writes into the real Quark,** never a schedule or a hook (Brandon: "can we have this be a command I run when I choose to do it?"). *Replaces* "test only: there is no `:live` twin" (the proof).
- **Decided (1 Dec 2026, in the live brief): he controls how much is written and every role's model and effort, now from the page.** The page starts from the values `author-settings.json` had. *Replaces* "the defaults are in one settings file" (the proof's fix round); the file is deleted.
- **Decided (1 Dec 2026, in the live brief): he may write more than one week ahead.** The load on his subscription is not a limit to design around now.
- **Decided (1 Dec 2026, in the live brief): the page's flag and gate settings are for the command's runs.** What the app's own Saturday writing and Sunday build run on is not changed.
- **Decided (1 Dec 2026, in the live brief): nothing is written at the release; the first run on live is Brandon's.**
- **Decided (1 Dec 2026, stop 1, Brandon's "go"):** with no `--week` a run starts at the first day not written; the days are written in order; a tile is kept, written from its lesson, written whole, or cleared and written again; the live printout names no child; `chain-check` is `layer-check`; the page is `/parent/writing`, *Writing the days*.
- **Decided (1 Dec 2026, stop 1, question 2: "yes"): the command leaves the coming week to the app while the app works on it.** That is Saturday from 1 am while the week lacks a lesson, and Sunday from 6 am to 10:30 pm.
- **Decided (1 Dec 2026, at go): Fable 5.2 is offered to the five sessions, and not to the item flag or the gate.** Brandon: "offer Fable 5.2 as a model for the five roles that run as sessions on the subscription, with whatever efforts it takes; leave it off the two API roles".
- **Decided (1 Dec 2026, fix round 1): one figure for a day's API money, worked out from the gate's and the item flag's models and efforts,** measured per setting. *Replaces* stop 3's two figures: the page's $0.68, from the app's past builds, and the printout's fixed $0.82.

## How the writing page is built

Built 1 Dec 2026 (`docs/author-live-slice.md`, report `docs/reports/2026-12-01-author-live.md`). `/parent/writing`, titled *Writing the days*, is linked from `/parent` by one section after *Weeks*. Any guardian can read it and change it (rule 2). Nothing on it reaches a child, and it never shows or stores the Claude account's address.

- **Where the writing stands** is a small calendar (`app/parent/writing/calendar.tsx`; `calendar()` in `core/curation/writing.ts`). It shows today's month, and each month after it up to the last day written or the diamond.
  - A day whose cards are written is filled. A day with only some tiles written is filled lightly, and shows in the legend only when one is shown.
  - A day not written is blank, and today is ringed. Days before today are greyed.
  - A red diamond marks the day the app starts writing on its own. That is the Saturday before a week at 1 am, while the week lacks a short lesson, or else the Sunday before at 6 am (`deadlineFor()`).
  - A short legend sits under it.
- **Under the calendar, one line** names the cutoff's day and time and what the app's writing would cost (`cutoffLine`). An example: "◆ Saturday 5 December, 1 am: the app starts writing week 7 on its own, the 12 short lessons it still lacks, then from 6 am on Sunday 6 December each day not written. About $17 if you write none of it."
  - The app's costs come from the family's own runs (`readCosts()` in `writing-db.ts`): a short lesson from its writer's rounds, and a day from `estimate()`.
- **Then the cost of a day on your Claude,** from the gate's and the item flag's roles as saved (*How a Claude session writes a day*, above).
- **Then the last run:** when, which days, on which plan, and what it spent on the API.
- **The words stay** in `/parent`'s one line ("Days are written through Sunday 6 December. Week 7: write it before 1 am on Saturday 5 December, or the app will.") and at the top of every `--plan` (`standingLines()`).
- **What a run does:** the days a run writes when given no number, and the seven roles. Each role has its line in plain words, a model and an effort.
  - A save is checked on the server against what the command accepts (`savedFromForm()`).
  - It is written by the server to `author_settings`, with an audit row `author.settings` that holds the settings and no child.
  - The page says who last changed it, and when.
- **To run it:** the command for the copy it runs on (`npm run author:day:live` on Vercel; `npm run author:day` on the laptop against test), and its `--plan` form, each with a Copy button.
- **The data** is read on the server with the service role, scoped to the guardian's family. The weeks come from the one today falls in, as the Sunday build counts them. The first week not begun that is not wholly written has its short lessons counted by `prepareWeek()` (`readWriting()` in `core/curation/writing-db.ts`).
- **Decided (1 Dec 2026, fix round 1): a small calendar, not sentences.** Brandon: "all the writing leaves room for misinterpretation. we should just have a small calendar. if cards are already written for a day it has one color on it, if they're not written it's blank. for the cutoff date where API writes automatically a diamond or something". *Replaces* stop 3's sentences on the page. `/parent`'s line and the printout keep their words.

## How the agenda is built

Built 1 Dec 2026 (`docs/agenda-slice.md`, report `docs/reports/2026-12-01-agenda.md`; the decisions are in docs/08, *An
agenda the lesson writer can draw on*). It is the first of three slices that give the lesson writer something to draw
on. **Nothing reads the agenda yet:** the writer is unchanged.

The agenda is a family's own distillation of the Core Knowledge Sequence (2023), grades 2 to 6, into units a lesson
could be about, each with what it is for. It has five domains: history and geography, science, visual arts, music, and
literature. Mathematics is left out: it lives in the games. The family reads it and makes it theirs on
`/parent/agenda`.

**Private to the family.** The agenda is kept in the family's own Quark and in the work folder,
`C:\Users\BrandonReisen\quark-author\agenda\`, outside the repository.
- No entry's words, and nothing from the source, are in the repository, a commit, a report or a log.
  - The repository is public, and the Foundation's materials are CC BY-NC-SA 4.0.
  - An entry's key carries no words: `<grade>-<domain code>-<nn>` (`4-hg-03`), and `f-<nnn>` for one of the family's
    own.
  - The commands print keys and counts only, and so do the page's errors.
- The session frames hold no words of the source, and the tests use invented entries.
- The source's attribution line is written into the database by the import, from the work folder's `source.json`, not
  into the code.
- Pictures of the page are kept in the work folder's `pictures\`, not beside a report.

**The pages step** (`npm run agenda -- pages`; `core/agenda/sequence.ts`, pure). It reads the PDF (in
`quark-author\sources\`) through `pdftotext`, which comes with Git for Windows, as raw text in reading order. It cuts the
text into 25 groups, one grade of one domain each, with each page marked by its printed number.
- **Which group a page is in:** the grade its running foot names, and the subject of the last running head at or above
  it.
- **Literature** is the language arts section from its fifth numbered part on: poetry, fiction, drama, speeches and
  sayings. The reading, writing and grammar skills are left out.
- **The units:**
  - History and geography and science count numbered parts. History counts its World and American runs apart.
  - Visual arts, music and literature count a numbered part and each of its lettered parts.
  - A lettered part is read by its order, so "I." after "H." is the ninth letter.
  - Grades 2 to 6 give 154 units.

**The drafting** (`npm run agenda -- draft [--grade N] [--domain hg|sc|va|mu|li] [--drafter m[:e]] [--checker m[:e]]
[--again] [--plan]`; `scripts/agenda.mts`).
- **Before any session starts,** it prints the drafter's and checker's model and effort, where each was set, and the
  Claude account and plan. It refuses unless signed in to the subscription.
- **The sessions** are `claude -p` with the file tools only, in their own folders (`scripts/author-session.ts`). They
  have no person, no key, no database and no connector, and a $5 runaway guard each.
- **Each group** runs these steps:
  1. A drafter (`core/prompts/agenda-draft.md`) writes it.
  2. Code's checks (`draftProblems()`), with one resume on a problem.
  3. A fresh checker (`agenda-check.md`) names any line the pages do not support, and any unit with no entry or no fair
     reason.
  4. One fix round, with the drafter resumed.
  5. A fresh checker again.
  6. What is left is kept with the group in `groups/<group>.json`.
- **Groups run by grade, in waves of up to three.** Within a grade, history and geography and science go first. A
  group may build on any earlier grade's entries, and the arts, music and literature on the same grade's history and
  science.
- **An entry holds:**
  - its name;
  - the grade and domain;
  - one or two lines on what it is for and why it matters, kept close to the source's own account;
  - what it names (up to eight works, people, places or pieces);
  - what it builds on, by key, of the same or an earlier grade;
  - what it is good for practising, one to three of nine ways of thinking (`WAYS` in `core/agenda/agenda.ts`);
  - where in the source it comes from (section, units, printed pages).
- **A unit with no entry is skipped with its reason:** a skill rather than something a lesson could be about, a unit
  covered whole by another entry, or a numbered part all of whose contents are in its lettered parts.

**The import** (`npm run agenda:import[:live] [-- --replace] [-- --plan]`; `scripts/agenda-import.mts`; no model, no
money).
- It reads `source.json` and `groups/*.json` and checks them whole (`agendaProblems()`): no key twice, and no builds-on
  to a missing entry or a later grade.
- It prints the count by grade and domain, then writes `agendas` (one row a family: the source, its attribution line and
  licence) and `agenda_entries`, with an audit row `agenda.imported` (counts).
- It refuses when the Quark already holds the source's entries.
- `--replace` is for test only. It deletes the source's entries first, and keeps the family's own.

**The page** (`/parent/agenda`, *The agenda*; linked from `/parent` by one section after *Writing the days*, with a line
of counts).
- **At the top:** what the agenda is ("never an order to follow. Nothing reads it yet."), where it came from with the
  Foundation's attribution line and the licence link, and the counts.
- **Tabs** for grades 2 to 6 and *Your own*. Under a grade come its five domains. Each entry shows:
  - its name, lines and what it names;
  - what it builds on, linked, with an earlier grade marked;
  - what it is good for;
  - where in the source it comes from.
- **On each entry:** *Set aside* / *Bring back*, *Mark as one that matters most* / *Unmark*, and *Change* (the name,
  lines and what it names).
- **Set aside entries** sit greyed at the end of their domain, saying who set them aside.
- **Add one of your own:** name, grade or any, domain, lines, what it names, and the ways of thinking.
- **Rule 2.** Every guardian has the same say, and only the server writes (`app/parent/agenda/actions.ts`).
  - An entry set aside is brought back only by the guardian who set it aside, as only the guardian who placed a
    blackball can lift it. One set aside by a guardian since removed can be brought back by anyone.
  - A mark is anyone's to make or take off, and the page says who made it.
- **The audit log.** Each change writes an audit row inside the family's Quark: `agenda.set_aside`,
  `agenda.brought_back`, `agenda.marked`, `agenda.unmarked`, `agenda.changed` (what each changed field was and became)
  and `agenda.added`.
- **Nothing on it reaches a child,** and it names no child.

**The tables** (`20261202000000_agenda`):
- `agendas`, one row a family;
- `agenda_entries`, one row an entry, unique by family and key, with who set it aside, marked it, changed it or added
  it, and when.

Guardians read their family's rows, and only the server writes them.

**For testing:** `npm run fixture -- sign-in [n]` prints a one-time sign-in link on the dev server for test's guardian
n, made by `generateLink`, which sends no email. `fixture -- agenda-forget <key>` deletes one of the family's own
entries on test.

**Measured** (1 Dec 2026): 213 entries in 25 groups, from 154 units, 13 skipped.

| Grade | hg | sc | va | mu | li | All |
|---|---|---|---|---|---|---|
| 2 | 15 | 6 | 5 | 5 | 5 | 36 |
| 3 | 18 | 6 | 6 | 5 | 4 | 39 |
| 4 | 24 | 7 | 5 | 6 | 6 | 48 |
| 5 | 28 | 7 | 6 | 5 | 5 | 51 |
| 6 | 13 | 7 | 9 | 5 | 5 | 39 |
| All | 98 | 33 | 31 | 26 | 25 | 213 |

- The sessions: 77 sessions (Fable 5.2 drafting, Sonnet 5.5 checking, both at high), about 31 minutes in all, $32.91 at
  API prices on the subscription. API money: none.
- The first checkers named 25 lines, and the second 2.

- **Decided (1 Dec 2026, in the brief): the writer keeps its autonomy.** The agenda is an input to draw on, never an
  order to follow, and nothing in Quark enforces a sequence or a quota. Brandon: "I think we should avoid telling the
  lesson writer to follow a curriculum directly. It should have autonomy to choose lessons but have the curriculum as
  input".
- **Decided (1 Dec 2026, in the brief): the source is the Core Knowledge Sequence, grades 2 to 6, in the five domains
  above.** Brandon: "2 to 6 is fine for now".
- **Decided (1 Dec 2026, in the brief): private to the family.** Brandon: "3 private". It is not in the repository,
  and another family's agenda, or one shared, is not built.
- **Decided (1 Dec 2026, in the brief): Brandon reviews it, and talks to June himself.** Brandon: "I will talk to her,
  I'm fine to review without her direct input".
- **Decided (1 Dec 2026, in the brief): he controls every role's model and effort,** printed before any session starts.
- **Decided (1 Dec 2026, stop 1's go): the design.**
  - An entry adds "what it names" to the brief's fields.
  - Nine ways of thinking.
  - The grain by domain, as above.
  - History units on war, religion or government are kept as the source has them.
  - Pictures go in the work folder.
  - Live gets the agenda as drafted, not test's changes.
- **Decided (1 Dec 2026, stop 1, question 2: "yes"): an entry set aside is brought back only by the guardian who set
  it aside.**
- **Decided (1 Dec 2026, at go): the drafter on Fable 5.2 at high, the checker on Sonnet 5.5 at high.**
- **Decided (1 Dec 2026, 21:50, the first touch): the grain and the lines stand as drafted.** Brandon: "these are very
  clear and easy to understand."

## How the gate is built

Built 20 Oct 2026, phase 3 step 5 (`docs/gate-slice.md`; the decisions are in docs/08, "The policy gate"). Rule 5: a card leaves `pending` only through the gate, to `passed` or `blocked`. Nothing else in the code sets `passed`, and the gate never rewrites a card, so `rewritten` stays unused: a card it holds back is rebuilt (`week:build --rebuild --child`) or left out.

- **When it runs.** At the end of `week:build`, once every card is saved, and on its own as `npm run gate -- --week N [--child X]` (and `gate:live`, not run yet). Both call `runGate()` in `core/curation/gate.ts`, which is pure: the database and the model are passed in, as in `buildWeek`. A card the card checks held back is left alone; a card with a verdict on today's rulebook and floor is skipped; every other card is checked once, including one checked against an older rulebook. `week:build` checks that `QUARK_MODEL_GATE` is set before it spends anything, and lists, before spending, what the family's settings decide for each child's slots; with `--plan` it stops there, having spent and written nothing.
- **The family's settings come from the merge.** `lib/family-rulebook.ts` holds `loadFamilyInputs()`, `merge()` and `familyRulebook()`, the functions the compare page calls and the rulebook is saved from (moved unchanged from `lib/family-save.ts`), so the gate has no rule of its own about what the guardians' answers mean. If the family has no rulebook, or the saved `source_hash` is not the hash of the answers now, the gate checks nothing, every card stays `pending`, and the command exits with an error.
- **Rules in code first.** For each subject a card's topic marks: any one guardian's blackball, or "Don't bring it up", holds back the topic's cards for every child; "Not yet" holds them back for a child younger than the age set for that child. The reason names the subject and never the guardian ("Subject 5 (Age of the Earth and universe) is blocked by a guardian."). A subject not settled yet (one guardian has answered, or they differ) is not held back in code: it goes to the model as parent-led. Coarse on purpose: a topic that touches a never subject holds back all four layers.
- **Then one model call per card**, on `QUARK_MODEL_GATE` (Opus 5.5), with `core/prompts/gate.md` and then `gate/safety-floor.md` as the system prompt. The call carries the rulebook copy that names no child (`renderPolicy(..., { forGate: true })`: the "Not yet" lines without nicknames, since code has applied the ages, and no speak-first paragraph, which is about the live tutor); the topic's subjects, each with its perspective and the family's setting; the child's grade band (2-3 for 8 and under, 4-5 for 9 and over); the `careful_about` note when the parents wrote one; and the card as the child would see it (title, text, question, hints, handoff, image_alt; `read_aloud` until card v6). Nothing else about the child: no nickname field, exact age, birth month, sex, reading level, interests, lens, door or `cards.level` (rule 7; a test holds it). A card's own words may carry the nickname, because the writer used it; that is left as written.
- **The verdict.** JSON: `pass` or `block`; reasons, each a rule (`parent_led`, `perspective`, `blocked_topic`, `rule_1`, `rule_6`, `frightening`, `caution`), a subject number and one sentence for parents; and up to two reader notes, the card read as an experienced teacher would, which never change the verdict. A handoff that names a parent is by design and is never a note (`gate.md` v2). A block with no reasons, a pass with reasons, a refusal or a reply that doesn't parse leaves the card `pending`. A caution reason that repeats four words in a row of the parents' note is replaced with a sentence code writes, so the note is never quoted back.
- **What is stored.** `cards.policy_notes.gate`, beside the card checks' `validation`: `{ by: "code" | "model", rulebook: <source_hash>, floor, floor_first_guess, model?, reasons, reader?, checked_at }`. The rulebook's hash is read again before each verdict is written; if it changed during the run, no more verdicts are written, the rest stay `pending`, and the command exits with an error.
- **Fail closed.** A model error, a refusal or an unreadable reply leaves the card `pending`, and anything left pending ends the run with an error; a card is never `passed` by default. The report counts one fault once, without each reply's request id.
- **The safety floor**, `gate/safety-floor.md` v1: docs/09's three items (body safety, how to tell a trusted adult, emergency basics), always taught at an age-appropriate level, marked "A first guess, pending June" until June has read it and a commit removes the line. The gate reads it ahead of the family's rulebook: a card on the floor is never held back by a blackball or by a never or parent-led setting, only by rule 1 or 6. Each verdict records the floor's version and whether it was still a first guess. It changes by commit only; no screen changes it.
- **The report and the page.** `week:build` and `gate` print passed, held back in code, held back by the checker, left pending and why, the reasons by rule, the reader notes, and the gate's tokens and cost per card; `gate` on its own writes a `model_runs` row of kind `gate`. `/parent/week/<theme>` opens with the counts and the floor's version, and each card says "Held back by the card checks", "Held back by your rulebook, before any checker read it", "Held back by the checker", "A teacher's eye" for a reader note, or "Checked against an older rulebook". It never says which guardian blocked a subject.
- **The card writer** is told how the family wants its children to learn to act, in the rulebook's own words (`learnsSentence()` in `lib/policy.ts`; `card.md` v5). It still does not get `careful_about`, and a test holds that.
- **Cost, measured on test (20 Oct 2026).** $0.026 a card the model reads: about 4,600 tokens in and 360 out a call on a one-guardian Quick-start rulebook (about 6,500 characters in the gate's copy). That is half the step 1 estimate, because the gate thinks little (about 250 thinking tokens a call, against about 2,270 on a card call). Day 1 with the gate cost $1.66 (ideas $0.20, cards $0.68, the gate $0.77). A full week is about $11.55 as `estimate()` prices it, or $13.44 if all 280 cards reach the model; the run line is $25 (docs/08). The live rulebook carries both parents' notes and own words, so it is longer; measured on live below.
- **Cost, measured on live (20 Oct 2026).** `gate:live` on week 1: 40 cards, 39 read by the model, **$0.93 in all, $0.024 a card** (about 4,670 tokens in and 257 out a call). The live rulebook is **6,823 characters** in the gate's copy, only about 5% longer than the test one, so the cost per card is no higher and the week estimate above stands. Result: 39 passed, 0 held back in code, 0 by the checker, 0 pending; 1 card was left as the card checks held it.
- **`gate.md` v2 on its first real run (live, 20 Oct 2026).** 36 of the 39 cards drew a reader note, and none was about a handoff naming a parent, so the v2 line held. One run is a small sample. About half the notes say the card's text gives the answer just before the question; that is the card prompt's to fix (step 4d), not the gate's. Card v6 brought it to about one card in seven on live week 1 (*How a week is built*, above).

Proven on `quark-test`, 20 Oct 2026, on day 1 with how-fossils-form (subject 5) and doubling-grains (subject 24) moved onto it for the test: 28 cards passed, 8 were held back in code by a blackball on subject 5, 2 by the checker (a Great Wave layer for the caution note, a bank-interest layer as parent-led) and none were left pending. With the blackball lifted, the hash changed and a re-check of every card ($0.99) sent the fossils cards to the model, which passed layers 1, 2 and 4 and held back layer 3 as parent-led. A run with a model name that doesn't exist left all 38 cards `pending`, exited with an error and spent nothing. The twenty-question test run is described in `gate/values-interview.md`.

## How the models and costs page is built

`/parent/models` shows what Quark spends on language models and on which ones, so a guardian doesn't need a terminal to find out. It is read-only (decided 16 Oct 2026), any guardian can open it, and it is linked from `/parent`. Nothing on it reaches the kid view.

- **Which model does which job.** Ideas (`QUARK_MODEL_CURATE`), cards (`QUARK_MODEL_WRITE`), and the gate and content flags (`QUARK_MODEL_GATE`), read from the environment where the page runs, with each one's price. A variable that isn't set says so. Locally that is `.env.local`; on Vercel the same names are set in the project's environment.
- **Prices.** The table in `core/prices.ts` (Anthropic's list prices, dollars per million tokens, input and output), with `PRICES_CHECKED`, the date they were last checked against Anthropic's list (16 Oct 2026). Whoever checks them again moves the date.
- **Every run.** `core/model.ts` counts calls and tokens per job and model as a run goes. At the end, `week:build` and `content:fetch` write one row to `model_runs` (migration `20261016000000_model_runs`), including a run that stopped part way, since it still spent money: the kind of run, whether it finished, when, the theme, week, days built, how many children it built for, and per job and model the calls, tokens in and out and cost. Counts and money only: no prompts, no card text, and never which child (rule 7). A run is priced when it ends (`runRow()` in `core/runs.ts`), so a later price change doesn't rewrite it. Guardians read the rows through row-level security; only the scripts write them. If the table is missing the script says so and finishes anyway. Runs before 16 Oct weren't recorded; day 1 on 15 Oct cost $0.91.
- **The estimate.** `estimate()` in `core/runs.ts` takes the five most recent finished `week:build` runs and prices ideas per day (they are shared) and cards per child per day, then a seven-day week for the family's children and a month (52 weeks over 12). A one-child rebuild counts toward cards only; a run that stopped counts toward neither. It includes the second asks those runs needed, and the gate per child per day from the builds that ran it (20 Oct 2026; `npm run gate` on its own is a re-check and doesn't count). It leaves out fetching pictures (once per item). The page shows it beside the first guess above ($5.70 a week), says plainly that it is an estimate and what it is based on, and points to Anthropic's console for the real bill. Until a week build is recorded, the page shows only the first guess.

## How the Sunday build is built

Built 20 Oct 2026, phase 3 step 6 (`docs/looks-good-slice.md`; the decisions are in docs/08, "The Sunday cron and the Looks-good page"; report `docs/reports/2026-10-20-looks-good-slice.md`). Proven on `quark-test` (20 Oct 2026), and running on Vercel since 7 Nov 2026 (`docs/week-3-slice.md`, report `docs/reports/2026-11-07-week-3.md`): it built live week 3, a day a firing, on 7 and 8 Nov, the first week Quark built by itself.

- **Why a day a firing.** A week does not fit one function and a day does. Built a child after a child, a day of week 1 took 195 to 268 seconds, a week would be about 25 minutes, and a Hobby function stops at 300 seconds. So one route builds the next unbuilt day of next week each time it is called, and Vercel calls it eight times.
- **The eight calls.** `vercel.json`: eight entries on `/api/cron/week`, on Sunday, Hawaii time, 6 am, 8 am, 10 am, noon, 2 pm, 4 pm, 6 pm and 8 pm (the UTC expressions `0 16 * * 0` to `0 4 * * 1`, then the spare `0 6 * * 1`; Hawaii has no daylight saving). Hobby fires an entry anywhere within its hour, so the week is ready by 7 pm Sunday and the 8 pm firing is a spare for a day an earlier one lost. A test holds the eight, their Hawaii times and the route's `maxDuration`. **Since the 30 Nov 2026 release there are sixteen**, one every hour from 6 am to 9 pm Sunday (`0 16 * * 0` to `0 7 * * 1`), because a firing may write a day's missing lessons before it builds the day (below). `vercel.json` has 23 entries in all: these 16, the 6 lesson firings and the nightly lines (Hobby allows 100, each once a day; checked 23 Nov 2026).
- **The route.** `app/api/cron/week/route.ts`, `GET`, `maxDuration = 300` (accepted beside `cacheComponents`; `next build` puts it in `functions-config-manifest.json`). It compares the `Authorization` header with `Bearer <CRON_SECRET>` by hash and `timingSafeEqual` (`lib/cron-auth.ts`), and answers 401, having read and written nothing, when the header is wrong or `CRON_SECRET` is not set. Off Vercel it answers 403 unless `QUARK_TARGET` is `test`, so a call to localhost cannot reach a live key. Its reply is `{outcome, week, day, theme, reason, cost, seconds}` and never a nickname; it is 200 except `failed`, which is 500 so Vercel's log shows it. It is outside `proxy.ts`'s matcher.
- **Which week and which day.** `nextWeek()` in `core/curation/cron.ts` (pure): next Monday is the Monday after today where the family lives (04:00 UTC on a Monday is still Sunday in Hawaii). A theme the cron made for that Monday is gone on with; any other theme starting then or later is "already built" and left alone, never rebuilt; otherwise the week is the family's highest plan week plus one, however many Sundays were skipped. The cron's own themes are known by a `theme` row it writes the moment a theme is made, so a firing that stops after making one does not strand the week. The day is the earliest one that is not complete: exactly 20 ideas and, for each child, 20 cards and 20 questions. A day that is short is cleared and built again. So would be a day written twice, but since 17 Nov 2026 the database refuses a second copy of an idea or a card (*The lock*, below). A theme that is `live` or `done` is never touched.
- **Refusals, before anything is spent.** In this order: another firing already working on the day; the week already built; a model name or the API key missing; no stretch holds the week, or the stretches are out of order (`stretchForWeek()`'s errors, naming the file to write; 8 Nov 2026); the library cannot fill the week (`weekSchedule()`'s error, naming the short slots); the gate cannot run (no rulebook, or a saved one older than the guardians' answers). Each ends the firing as a `refused` row. With no family, or two, the refusal is only the reply: `audit_log` needs a family to write to. **Since the 30 Nov 2026 release**, the two refusals for content are gone. A week no stretch holds is short lessons alone, and a library that cannot fill the day is written first (next).
- **It writes what its day lacks (built 23 Nov 2026).** If the day a firing is about to build has a tile with no lesson, the firing first writes that day's missing lessons under the lesson writer's lock (*How the app writes its short lessons*, above). The writing is held to 100 seconds (`BUILD_AFTER_WRITING_SECONDS`), so the firing then builds the day if there is time; otherwise the next firing builds it. On test the seventh firing wrote one lesson and built its day in 230 seconds (30 Nov 2026). `/parent`'s Sunday line adds "; it wrote 1 short lesson first".
- **It carries on a week Brandon's command started, and fills a half-built day by tile** (1 Dec 2026, `docs/author-live-slice.md`; on Vercel from its release).
  - A theme the command wrote into has an `author.day` theme row, and `ownThemes` counts it. So `nextWeek()` goes on with it rather than calling it "already built".
  - A day that is partial keeps its whole tiles. `tilesToFill()` in `cron.ts` names the tiles that are not whole, and the build fills only those (`fill`), each cleared first if anything is there. A count read without its tiles is still cleared and built whole.
  - The end row names the tiles it built (`tiles`).
  - A week Brandon wrote whole gets "all seven days of week N are built", and spends nothing.
  - **Decided (1 Dec 2026, stop 1, question 1: "yes"):** a week the command started is finished by the app on Sunday, and only what Brandon did not write is paid for. *Replaces* "any other theme starting then or later is already built and left alone", for the command's weeks. It also replaces "a day that is short is cleared and built again", which now holds only for a count read without its tiles.
- **The record.** One `audit_log` row (`week.cron`, no guardian) when a firing starts, one when it makes a theme, and one when it ends as `built`, `nothing`, `refused` or `failed`, linked by the start row's id. A failure's text goes through `faultText()` and then has every nickname taken out. A firing that spent also writes a `model_runs` row (`week:build`, one day), counted by `/parent/models`; a firing stopped by the time limit writes none, so the page undercounts it.
- **The lock.** Vercel's delivery is best effort: a firing can be missed or delivered twice. Each firing writes its start row, then reads the start rows of the last ten minutes for the same week and day, and only the earliest that has not ended goes on (ties broken on the id); a firing that has ended holds nothing, so a hand retry after a failure is not kept waiting. After taking the lock it reads the day's counts again and builds nothing if another firing built it meanwhile. The lock stands in front of a duplicate delivery. Behind it, `buildWeek` refuses a day that already has ideas, and behind that the database itself refuses a second copy.
  - **The two unique indexes** (17 Nov 2026, migration `20261117000001_unique_ideas_cards`; `docs/unique-indexes-slice.md`, report `docs/reports/2026-11-17-unique-indexes.md`):
    - `ideas_theme_day_slot_layer`: one idea for a theme, day, slot and layer.
    - `cards_idea_child`: one card for an idea and a child.
    - A card's day, slot and layer come from its idea, so the cards index also means one card per child, day, slot and layer within a week.
    - They replace the plain indexes `ideas (theme_id, day, slot, layer)` and `cards (idea_id)`. `cards (child_id, day, slot, layer)`, which the wall reads by, stays.
    - An idea whose day is null is not covered. None has been written since 14 Oct 2026.
    - They are on test (run 44264033725) and on live (by Brandon's hand, 17 Nov 2026). Weeks 1 to 4 on live were built before them, with no day written twice.
  - **A refused write.** It is met only when two builds write the same day at once: the lock has failed, or a hand `--day` run starts in the same minute as a firing.
    - The firing ends `failed`, and its audit row carries the database's own sentence: `ideas: duplicate key value violates unique constraint "ideas_theme_day_slot_layer"`, or `cards_idea_child`.
    - `/parent` shows that sentence if nothing else built that Sunday.
    - The day is left partial: the next firing clears it and builds it again. After the 8 pm spare, the theme stays `generating` until `week:build:live -- --week N --day D --rebuild` repairs it (*One-day mode*).
    - `week:build` stops with the same sentence and its advice to run again with `--rebuild`.
    - Proven on test (17 Nov 2026): a copied idea and a copied card were each refused with the first row unchanged; a day built through `cron:week` ended complete; and a planted partial day was cleared and built again with nothing refused.
  - **Decided (17 Nov 2026): the database refuses a second copy, and the lock, `buildWeek`'s refusal and `--rebuild` stay in front of it.**
    - Brandon, 21:31: "i would say the day can't be written twice". Then "go" at stop 1 (22:05).
    - The go took the indexes as reviewed, with the two plain indexes they make redundant dropped.
    - The go also took the database's own sentence as the refusal, with no code to reword it.
    - *Replaces* "the real lock would be unique indexes on `ideas` and `cards`, a migration that is a board row".
- **One-day mode.** `buildWeek` with `day` builds that day into the week's theme: day 1 makes the theme, the earlier days' chains are loaded so each slot carries on from its own, the lenses and doors are planned over all seven days and the day takes its own (a test builds a week out of order, a day at a time, and gets the lenses, doors and levels of one built whole), and the theme stays `generating` until all seven days are in. A day that already has ideas is refused unless `rebuild`, which clears that one day first. `week:build -- --week N --day D [--rebuild]` is the same rule by hand, and the repair for a lost day (on live it is `week:build:live`, a live command at a stop).
- **The gate in a firing.** The cards of the week still pending are checked, and only those (`pendingOnly` in `runGate`): a verdict reached under another rulebook is left to the tap's refusal and to `npm run gate`, so a rulebook changed on Sunday morning cannot make a later firing re-judge, and spend on, the whole week. A firing that finds all seven days built still checks what an earlier firing left pending (nothing, and $0, when nothing is).
- **One copy of the wiring.** `core/curation/week-job.ts` (`prepareWeek`, `buildDays`), `gate-run.ts`, `cron.ts` (pure) and `cron-job.ts` (the database side of a firing) are used by the scripts and the route alike; a test holds that `buildWeek` and `runGate` are reached only through them. Each run counts its own model calls with a meter (`makeMeter()`, `meteredComplete()`), because a warm Vercel instance keeps an earlier firing's counts in the process-wide counter.
- **Hand tools.** `npm run cron:week` fires the route once against the dev server on this laptop (test; it uses `node:http` because `fetch` gives up after five minutes). `npm run fixture` (test only, no live twin) shows a week, sets one passed card back to pending, deletes a week, and reads the audit log and the model runs.
- **How to stop it.** Vercel, the project's Settings, Cron Jobs, Disable Cron Jobs (it stays off through later deploys); or remove `CRON_SECRET` from Vercel's environment, so every firing is a 401. It started on 7 Nov 2026, when Brandon set `CRON_SECRET` and the three model names in Vercel's production environment (`ANTHROPIC_API_KEY` was there from 28 Oct) and redeployed Production. A setting reaches only a deployment made after it, in its own environment: after a redeploy of a Preview deployment the route still answered 401, and the Production redeploy of `1f2dc5c` fixed it.
- **The second cron.** `vercel.json`'s ninth entry is not the Sunday build's: `/api/cron/speech` at `0 13 * * *`, every night at 3 am Hawaii, makes the tutor's lines for the day's passed cards (7 and 8 Nov 2026, `docs/lines-ahead-slice.md`; docs/13, *How the tutor's voice and ears are built*, "Lines made ahead"). It shares the Sunday build's shape and its `CRON_SECRET`, writes `speech.ahead` audit rows rather than `week.cron`, spends Google's characters rather than Anthropic's tokens, and needs no lock. `npm run cron:speech` is its hand tool, and Disable Cron Jobs or removing `CRON_SECRET` stops it with the Sunday build. Vercel's Hobby plan allows 100 cron jobs a project, each at most once a day (checked 7 Nov 2026).

**How long a day takes, and the rule (decided 20 Oct 2026).** Measured on `quark-test`, the whole of week 1 through the route:

| Day | Seconds | Cost | Cards and gate |
|---|---|---|---|
| 1 | 209.4 | $1.71 | a child after a child, four at a time; the gate four at a time |
| 2 | 237.0 | $1.86 | the same |
| 3 | 198.6 | $1.71 | the same |
| 4 | 206.2 | $1.79 | the same |
| 5 | 268.5 | $1.88 | the same: over the 240-second line, the stop |
| 6 | 131.4 | $1.85 | both children at once, five calls a child; the gate eight at a time |
| 7 | 125.2 | $1.84 | the same |

The old days ran 195 to 268 seconds, and the time did not follow the number of calls (days 4 and 5 both made 12 card calls and took 206 and 268), so it is the model's latency that moves it. At 125 to 131 seconds a day has about 170 seconds of room under the cap. **The rule: a day under 240 seconds is fine; a day over 240 is the Pro conversation** (Pro stops a function at 800 seconds), and the first thing to look at is whether the latency or the work has grown. The week cost $12.64 through the route (the estimate on `/parent/models` says about $13), inside the $25 run line.

**On Vercel, with pictures: live week 3 (7 and 8 Nov 2026).** The first week built by the route on Vercel, from the rows on live's `/parent/models` (each row's time is when its firing ended) and day 1's reply:

| Day | Firing (Hawaii) | Ended | Ideas / cards / gate calls | Cost |
|---|---|---|---|---|
| 1 | Sat 7 Nov, by hand with `curl`, after M1 | 8:24 pm | 5 / 13 / 39 | $1.95, in 133.7 seconds |
| 2 | Sun 8 Nov, 6 am | 6:21 am | 5 / 13 / 39 | $1.99 |
| 3 | 8 am | 8:30 am | 5 / 12 / 40 | $2.01 |
| 4 | 10 am | 10:04 am | 5 / 14 / 40 | $2.03 |
| 5 | noon | 12:22 pm | 5 / 14 / 40 | $2.07 |
| 6 | 2 pm | 2:39 pm | 5 / 15 / 38 | $2.11 |
| 7 | 4 pm | 4:21 pm | 5 / 12 / 40 | $1.96 |

The week cost **$14.11**, the same as live weeks 1 and 2 built by hand ($14 each); `/parent` said "Sunday's build: week 3, 6 of 7 days, $12.16." The 6 pm and 8 pm firings found nothing to build. Of 280 cards, 274 passed and 6 were held back (4 by the card checks, 2 by the checker), so three first cards were missing; it was tapped on Monday 9 Nov at 10:43 am, on Brandon's word, with the three tiles empty. Day 1, with pictures, took 133.7 seconds, under the 240-second line. Sunday's six all finished, with no "Stopped part way", so each ran inside the function's 300 seconds; how long each took is not on any page (*Limits*, below).

**A short library, a refused Sunday: live week 4 (15 and 16 Nov 2026).** Saturday 14 Nov's pick was missed, so on Sunday 15 Nov the library had no unused short lessons. The first firing refused, as built: `/parent` said "Sunday's build refused at 6:19 am: not enough short lessons for week 4: the look card needs 7 and 0 are left; …. Nothing was spent." On Monday 16 Nov the 32 were picked, written, checked on test and put on live, and the week was built by hand (`docs/week-4-slice.md`, report `docs/reports/2026-11-16-week-4.md`). It was built from `main` in a worktree, `.claude/worktrees/week-4-main`, because the phase branch sends the gate `gate.md` v4 (the Math tile's `not_here` rule) and `main`, which Vercel runs, sends v2. A live script finds its env file only at its own root, so the live env file was copied into the worktree for the build and deleted after it. The build: 140 ideas, 615 seconds before the gate, **$14.53** (ideas $1.70, cards $6.44, the gate $6.39). Of 280 cards, 266 passed, 13 were held back by the card checks and 1 by the checker, so five first cards are missing later in the week. Brandon tapped it as built on Monday afternoon, about 3 pm, and Monday's cards showed from the tap. **A missed Saturday costs one day:** the Sunday build refuses and spends nothing, and the week is built by hand on Monday.

**A second missed Saturday: live week 5 (22 and 23 Nov 2026).** Saturday 21 Nov's pick was missed too, so on Sunday 22 Nov the library again had no unused short lessons for week 5 (the Moon, 23 to 29 Nov). `/parent`'s line on Sunday's build was not read in the job; the build on Monday found no week 5 day on live, so Sunday's firings wrote nothing. On Monday 23 Nov the 28 were picked, written, checked on test and put on live, and the week was built by hand (`docs/week-5-slice.md`, report `docs/reports/2026-11-23-week-5.md`). This time it ran from the main checkout: the phase branch differed from `main` only in `docs/`, so a hand build sends the same as Vercel's code. The fetch on live stopped twice on a dropped connection ("fetch failed") and finished on its third run, keeping what each run had stored ($0.35 in all). The build: 140 ideas, 571 seconds before the gate, **$14.33** (ideas $1.77, cards $5.90, the gate $6.66, $0.024 a card). Of 280 cards, 274 passed and 6 were held back by the card checks, none by the family's settings or the checker, so three first cards are missing: both boys' Monday then (the acronym) and the younger's Tuesday listen (the pedal harp), each for a hint that gives the answer away. Brandon's `/wwc:close` at the week page's look passed it at 19:08 on Monday. **Two missed Saturdays in a row each cost a day.**

**A third missed Saturday, written by the app: live week 6 (30 Nov 2026).** Saturday 28 Nov's pick was missed too, and Sunday 29 Nov made no week 6 (30 Nov to 6 Dec). The release of the week builds with nobody's hands came on Monday 30 Nov at 22:30 HST. Code then ran these from the main checkout, on Brandon's go at the release's stop (`docs/reports/2026-11-30-release.md`):
- `lessons:write:live -- --week 6`, in two runs: 14 rounds wrote 26 lessons for $11.33 and stopped on four empty rounds at the listen tile; a second run wrote the last two for $2.23. That is 28 lessons for $13.56, every listen lesson with a US public-domain recording.
- `week:build:live -- --week 6`: 112 ideas, 516 seconds before the gate, **$11.51** (ideas $1.39, cards $4.79, the gate $5.34, $0.024 a card).
  - Of 224 cards, 220 passed. 3 were held back by the card checks (hints that give the answer away) and 1 by the checker: rule 6, a cornet question that called any player "he".
  - Two first cards are missing: the older boy's Sunday listen and the younger's Friday listen.
  - Day 3 has two lessons on John Harrison's sea clocks, its then and its look, written in the same round (a bug line in docs/08).
- Monday 30 Nov was built too, and is never shown. The week was tapped by Brandon (M4); week 7 is the firings' and Sunday 6 Dec's.

**The rate-limit failure mode.** With ten card calls and eight gate calls in flight, a rate limit is the likeliest way a firing fails. The SDK retries a rate-limited call twice by itself; if it still fails, the firing ends as a `failed` row, the day is left half built, and the next firing clears and rebuilds it (the 8 pm spare covers one lost firing; two lost leave a day missing on Monday, which `/parent` names and the tap refuses). Nothing was rate-limited in the two days built this way, but it has not been provoked.

**Limits, known and left.**
- **A day with pictures is proved,** on Vercel: live week 3's day 1 took 133.7 seconds (7 Nov 2026), against the 160 estimated before it. **A Sunday firing's seconds are on no page.** `/parent/models` shows when a run ended, not when it began, and Hobby fires an entry anywhere within its hour, so the seconds of Sunday 8 Nov's six days are only in live's `audit_log` (each firing's start row and its end row), read by a query on live.
- **The lens plan can drift once phase 4 records taps.** The lenses are planned at each firing from the child's history, which is empty now. When the wall records taps, the boys will tap on Sunday, so a later firing could plan different lenses than an earlier one; the fix then is to keep the week's lens plan from day 1.
- **A firing stopped at the cap writes no run row**, so `/parent/models` undercounts it. A week left `generating` (a lost day) shows on `/parent` as "being built", cannot be tapped, and the cron moves on to the next week; the lost days are built by hand.

## How a week goes live

Built 20 Oct 2026, the same step. Rule 5 and the 13 Oct decision: a week reaches a child only after a guardian has seen it and said it looks good. The Sunday build leaves a week in `review`; the tap makes it `live`.

- **The tap.** `/parent/week/[theme]` opens with the week's state ("Ready for you to read", "Live from Monday 26 October", "Being built: 5 of 7 days") and one button. Any one guardian can press it (rule 2); one is enough. `makeWeekLive()` in `app/parent/week/[theme]/actions.ts` reads everything again on the server and never takes it from the page, and the status moves only by an update that matches a theme still in `review`, so two guardians tapping at once leave one winner and the other is told the week is already live. It writes an audit row (`theme.live`: the theme, the week, the rulebook's hash, the floor's version, the cards passed and held back); if that row cannot be written the status goes back.
- **What refuses it** (`liveProblems()` in `core/curation/live.ts`, pure, tested): a week not in `review`; fewer than seven days built for any child (added in the build, because a trial week would otherwise go live with empty days); any card still pending, or marked passed with no verdict behind it; any verdict reached under a rulebook other than the one the guardians' answers make now, which is the hash of the answers (`currentRulebookHash()`), not the saved rulebook, so a saved one that lags refuses too and the page says to open the rulebook page once; any verdict reached under an older safety floor. It checks the floor's version, not whether the floor is still a first guess: removing the "A first guess, pending June" line is not a new floor version (decided 20 Oct 2026), each verdict records the flag itself, and the page counts the verdicts reached while it was one. The reasons are listed together, and a refusal from the server redraws the page, so a stale tab shows the truth.
- **Taking it back.** Any guardian can take a live week back to review until its first day begins where the family lives (Monday, midnight, Hawaii), with a `theme.review` row. After that, holding back one card is the Wonder Wall's.
- **What a guardian reads first, per child:** what passed, what was held back by the card checks, by their rulebook and by the checker, what is not checked; the day-slots whose first card is missing, by name ("No Look card on Tuesday for…"); the deeper layers held back, counted; the safety floor's version and whether it is still a first guess; and whether every card was checked against the rulebook as it is today. The copy says "checker", "held back" and "your rulebook", never "AI", and when the fix is a command at the laptop it says "whoever runs Quark can check them again". The week is "made live by [guardian] on Sunday at 7:12 pm"; naming the guardian is fine, since the audit log is open to every guardian.
- **`/parent`** says which week is ready to read, and one line on the latest Sunday's build from the audit rows: "Sunday's build: week 2, 7 of 7 days, ready at 6:04 pm, $12.31.", or what refused and that nothing was spent, or which firing did not finish. `/parent/models` says whether the Sunday build is set up (whether `CRON_SECRET` is set, never its value). No email and no notification.
- **What live means today: the Wonder Wall shows a card only when its theme is `live`, the card has `passed`, and its day is today** (*How the Wonder Wall is built*, below). On `quark-test` since 22 Oct 2026; on live since Monday 26 Oct 2026, when week 1, tapped Looks good before it began, reached both boys' iPads.
- **The gap this left, closed.** A signed-in guardian's session could update `themes` and `cards` directly through Supabase's data API (`20261010000002`), and insert `audit_log` rows, so the tap's checks could be gone around. Migration `20261021000000_server_writes_weeks` takes that away (*How the Wonder Wall is built*, below): on test since 21 Oct 2026; on live since 23 Oct 2026, before any theme was made live there.

## How the Wonder Wall is built

Built 21 and 22 Oct 2026, phase 4 slice 1 (`docs/wonder-wall-1-slice.md`; report `docs/reports/2026-10-21-wonder-wall-1-slice.md`), on `phase-4-wonder-wall`: proven on `quark-test` in the laptop's browser and on a real iPad in Safari; released to `main` on 23 Oct 2026, and on live since Monday 26 Oct 2026, on both boys' iPads as Home Screen apps (`docs/reports/2026-10-23-first-live-week.md`). Nothing on the wall calls a model but the judge of an answer (since the tutor's slice 2, 28 Oct 2026: docs/12, *How the judge of an answer is built*).

- **The read path.** `lib/wall.ts` (server-only) does every read and write the kid view makes, always starting from `getDevice()`: the device cookie resolved to one child, and the service-role client scoped in code to that child and that child's family. The rule is one query (this family's and this child's cards, `passed`, `day` = today in the family's timezone, in a theme of this family that is `live`), and `onWall()` in `core/wall/flow.ts` checks every row again, with its item: a card whose picture or recording is no longer approved is not shown. A slot's chain runs from layer 1 while each layer is on the wall, so a held-back layer stops the child at the one before, and a slot whose first card is held back has no tile: the others keep their order with no gap (on test, 22 Oct: the gate held back the younger invented child's Wonder card for the test copy's caution note, and that wall had four tiles). An answer to a card outside the rule is refused and writes nothing. `core/wall/flow.test.ts` holds each rule on a fake store that returns every card it holds; `lib/kid-wiring.test.ts` holds that nothing else under `app/kid` or `app/api/kid` queries the database, that nothing on the kid path logs but a failed hear's message (docs/13; since 28 Oct 2026) and why the judge gave no verdict (docs/12), and that nothing links out or plays by itself. `getDevice()` waits on Next's `connection()` before its lookup (26 Oct 2026): `partialPrefetching` renders each kid page a second time as a runtime prefetch, where every `fetch()` rejects once that render ends, and on Vercel each visit logged a failed lookup inside a render nobody saw.
- **The pages.** `/kid`: "Hi, [nickname]." and up to five tiles in the day's order, each the slot's name and the card's title, with no picture, count or star, and no mark on the first tile. Since 9 Nov 2026 the order turns by one each day (`slotOrder()` in `core/wall/card.ts`, used by `wallFor()` in `core/wall/flow.ts`; `docs/tile-rotation-slice.md`): Look, Wonder, Listen, Then, Puzzle on Monday 26 Oct 2026, then each day the front tile goes to the back, counted on the family's day (`todayIn()`), the same for both children; a slot with no tile leaves the others in their turned order. Since 17 Nov 2026, while the trading boat is here for a child (the family's times tables give it prices; docs/12, *How the trading boat is built*), the Math tile, *The trading boat*, stands where Puzzle falls in the day's order and Puzzle's tile is not shown; a Puzzle card's page goes back to the wall. Only the wall reads it: the Sunday build, the nightly lines and the week page keep the slot order, and the week page says "On the Wonder Wall the tiles change order each day."; a finished card's tile is grey, "Done for today"; never scrolls at 820 × 1180 (stacked) or 1180 × 820 (three and two). `/kid/card/[id]` opens at the layer the child is at: the picture (a signed URL to the family's private copy) or a one-button player that loads nothing until tapped (recordings from Wikimedia's copy for now), the credit line, the card's words, "Read it to me", the question, one box, "That's my answer" and Talk under them (since 23 Oct), with "Back to the wall" at the top (the Home Screen app has no back gesture). Every sentence the wall says of its own is in `core/wall/words.ts`, effort words only (a test holds it).
- **Answering.** `POST /api/kid/answer`. Since 28 Oct 2026 a model judges each real guess and returns a verdict only (docs/12, *How the judge of an answer is built*); the word rule below judges when the model gives no verdict within 3 seconds. `judgeGuess()` in `core/wall/answer.ts` uses the hint check's word rule (`words()` and the stop list, exported from `core/curation/cards.ts`), with a one-letter slip forgiven in a word of five letters or more unless the question itself uses the word, a guard on "not", "no", "never" and "n't", a choice of two (a guess holding both choices is not right), curly apostrophes, "yeah" and "nope", and digits as number words. Its rule is `every` (`WALL_RULE` in `lib/wall.ts`; `any` is there, unused). "I don't know", "idk" or a guess with no letter or digit gets "Have a guess first. Any guess is fine.", no hint and no row, before any model call. A guess judged not yet gets "Here's a clue:" and the next written hint, never "Not yet" (until 28 Oct, "Here's something to think about:"); a close one gets "You're close." before the clue; an answer to the clue rather than the question gets "Good thinking. Now, the question:", the question again and no hint spent; after the last hint, one more guess, then "This one is for a person:" and the handoff, and the card is done for today. A right guess gets "That's it." and "Go deeper" to the next passed layer; layer 4, and any question with no accepted answers, takes any real guess and goes to its handoff ("That's one to talk about."). Each guess stays on screen as a bubble beside the reply it got, on the page only: after a reload the hints come back from the database without the guesses, so nothing a child typed is sent back to the browser. The replies are as big and as dark as the question, and after each one the question is shown again, smaller, just above the box. Where a child is comes from the attempts alone (`chainState()` in `core/wall/card.ts`), so a reload or another iPad agree.
- **Read aloud and Talk.** The tutor's voice since 23 Oct 2026 (docs/13, *How the tutor's voice and ears are built*; decisions in docs/08, *The tutor's voice, both ways*): "Read it to me" on a card says the card as the page shows it, its words then its question, in Google's Chirp 3 HD Sulafat, made overnight for the day's cards or else on the first tap, and stored (since 8 Nov 2026, with that day's release); beside a hint and the handoff it says that line, once it is on screen. On a tap only; it says "Getting it ready…" until the voice starts, a second tap stops it, and the voice says one line at a time. A card's recording plays on under the voice, by design, and leaving the card stops both (Brandon, 8 Nov 2026). Talk, under the box, is hold-to-talk: the words land in the box for the child to fix or send. The browser's own speech, `pickVoice()` and `/kid/voices` are gone.
- **What is recorded, and nothing more.** A `sessions` row per visit (a new one when the child has done nothing for 30 minutes, the one before ended as `child_left`; `ended_at` moved to each load and answer) and an `attempts` row per real guess (the guess trimmed to 200 characters, `correct` true, false or empty for an open question, the hints seen before it, the seconds from the question, clamped to an hour; since 28 Oct 2026 also the judge's verdict, `model` or `rule` for who judged, and the judge's one line, for the parents and never sent to the iPad). No mastery, review schedule or lens history. Each reply carries only the brief's decision 3 fields: never the answer key, a hint or handoff not yet reached, the gate's notes, or anything about the child but the nickname.
- **Only the server writes a week.** Migration `20261021000000_server_writes_weeks` revokes insert and update on `themes`, `ideas`, `cards`, `questions`, `sessions` and `attempts`, and insert on `audit_log`, from signed-in guardians, who keep reading all of it; the five `/parent` audit writes (forgetting an iPad, the beliefs saves, approving and rejecting an item, placing and lifting a blackball) go through `lib/audit.ts` on the service role. On test since 21 Oct (the migrations run on the branch push; a guardian's own write to a card's `policy`, a theme's `status`, `sessions` and `audit_log` refused); on live since 23 Oct 2026, by `db:push:live` after the release.
- **For testing.** `npm run fixture -- answers [n]` (what the wall recorded) and `npm run fixture -- day <date>` (what each child's wall can show that day, with the gate's reasons for a card held back), both on test only and naming no child. The dev server takes the iPad's address from `DEV_ORIGIN` (`next.config.ts`). Every check on a real iPad uses one invented child, Bug, on June's iPad (decided 22 Oct 2026).
