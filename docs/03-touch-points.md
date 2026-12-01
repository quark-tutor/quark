# Touch points

The wall screen is the anchor. The other touch points use time families already spend together, so none of them need a new block in the schedule.

| Touch point | Where and when | What it delivers | Who drives it |
| --- | --- | --- | --- |
| **Wonder Wall** | Touchscreen in the kitchen or hallway, open anytime | Something new every day (a painting, a science idea, music, history on a map, a puzzle), each 3–4 layers deep. An "Ask" button for kid-safe questions. Per-child profiles and explorer stamps. | Kids, on their own |
| **Ambient art and music** | TV or frame in art mode, a speaker at breakfast | Artist of the week on the wall, composer of the week playing | Nobody, it just runs |
| **Car audio** | Drives to school and activities | A queued audiobook, story-history or kids' science podcast | Kids pick from a short approved list |
| **Dinner question** | Dinner table, 5 minutes | One question tied to the week's theme, plus a few facts for parents | Parents |
| **Bedtime read-aloud** | 20 minutes, most nights | A great book read 2–3 grade levels above the child's own reading level | Parents |
| **Weekend hour** | Saturday or Sunday | One hands-on activity: an experiment, a museum, a build or a nature walk | Parents, with a ready-made plan |
| **Bookshelf** | The child's room | A few rotating library picks that match the theme | The tutor picks, parents fetch |
| **Parent digest** | Weekly, by email or phone | What each child explored and asked, next week's plan, and three dinner questions. Reply to steer it. | Tutor to parents |

## Wonder Wall: first sketch

- Locked to one app (for example, Guided Access on an iPad, or a kiosk browser). No way out to the open web.
- Home screen shows today's five cards: Look (art), Wonder (science), Listen (music), Then (history on a map), Puzzle. Since 17 Nov 2026, while the family's times tables give it prices, Math, *The trading boat*, takes Puzzle's place (docs/12, *How the trading boat is built*).
- Each card goes 3–4 layers deeper on tap, then ends with a question to take to a person.
- Each child has a profile, with explanations written at their level.
- Explorer passport: stamps for eras, artists and ideas they've explored.

As built in slice 1 (22 Oct 2026): a layer opens on a right answer, not a tap, to layer 4, and a handoff ends the card for the day; an iPad belongs to one child; no stamps yet. docs/04, *How the Wonder Wall is built*.

As built in the tutor's slice 1 (23 Oct 2026): "Read it to me" on a card, a hint and the handoff speaks in the tutor's one voice, Google's Sulafat, only after a tap, reading the words on the screen; and a **Talk** button under the answer box: the child holds it, says an answer, lets go, and the words land in the box a moment later, to fix by keyboard or send with "That's my answer". Nothing is sent before the child taps it. docs/13, *How the tutor's voice and ears are built*.

As built 9 Nov 2026 (the tiles rotate daily, `docs/tile-rotation-slice.md`): the five tiles change order each day, the same for both children. The front tile goes to the back, so tomorrow's first tile is the one after today's first in Look, Wonder, Listen, Then, Puzzle, and in five days each tile is first once and last once. The turn counts from Monday 26 Oct 2026, the first day, whose order was Look, Wonder, Listen, Then, Puzzle. Within a day the order holds, and a finished tile stays in its place. The reason is the boys' own use: a tile was used less the further down the wall it sat (docs/08, *The tiles rotate daily*). docs/04, *How the Wonder Wall is built*.

As built 30 Nov 2026 (the week builds with nobody's hands, `docs/week-without-hands-slice.md`): while the trading boat is on the wall, a week has cards for four tiles a day, Look, Wonder, Listen and Then, and no Puzzle cards are built. The short lessons on those tiles are written by the app itself, each with its picture or recording, and every card still passes the gate and waits for a parent's tap. `/parent` says what the app wrote for the week and what each firing did (docs/04, *How the app writes its short lessons*).
