# Play tools

Tools that play and look at the game the way a player on a phone does. Each runs with one command from the game
folder, serves the game itself (no server to start), and drives the Chromium that Playwright installed (or the one in
`EXE`), with `playwright-core` from `C:/Users/3dgar/arcade-kit` (or `ARCADE_KIT=<its package.json>`).
They read the levels from the game, so they work on any version of the code. Reports, screenshots and sheets go to
`tools/out/` (not committed). Common options: `--levels inn,attic`, `--sizes 412x915,360x780`, `--dir <another copy of
the game>`, `--out <folder>`.

| Command | What it checks | Fails on |
|---|---|---|
| `npm test` | the engine tests (levels well formed, every level escapable, clues add up, every lock waits for its clue) | any |
| `node --test tests/logic.test.mjs` | random players doing anything in any order (taps on anything with anything held, joining any two things, pressing locks): the level stays escapable, the shelf (4 places) never overflows, a hint is always there and doable; the wrong thing in hand changes nothing and the right one is never refused; nothing used up or joined is still wanted elsewhere; every item is needed; a saved run plays on the same; in every state, every tap says something (a used clue says its clue again, in other words), and nothing is called empty while a thing to take lies on it | any |
| `node tools/uitest.mjs [--only word]` | `tests/ui.html`, the browser tests, in a headless browser (the whole game through its `?test` hook, layout at 28 sizes, progress, saves) | any |
| `node tools/playtap.mjs [--real]` | every level from a fresh start to the escape with **real touch taps** on a touch phone (412x915 and 360x780) at the place on screen of each thing: spots, shelf items, lock wheels (both ways, and a swipe), keys, switches, turn arrows, Step back. After each tap: what was meant happened (step done, item on the shelf or gone, view changed, caption shown) and nothing else. Taps everything once at the start and before the escape (each must do what the rules say, and say something: a silent tap fails), holds the light on marks in the dark by sliding a finger, reloads the page halfway and checks it carries on, ends with the celebration and the card. `--real` keeps the animations | a tap that did not do what was meant |
| `node tools/hitcheck.mjs [--insets 32,0,24,0]` | every view of every level in every state on the way out and from random orders: what a finger lands on (`elementFromPoint`) at the middle of every thing to tap and across it; covered by another thing, by the game's controls or off the screen; hidden things not tappable; glints on their thing; lock controls and wheel halves reachable; small targets (under 40 px), targets under the caption or by the screen's side | covered middles, untappable things, stray glints |
| `node tools/fit.mjs [--no-insets]` | at 360x640, 360x780, 412x915, 390x844, 915x412 and 780x360 with system bars over the page (safe-area insets): every control a player must tap, on the main screen, every map stop (scrolled to), every view fresh/halfway/done, hints, an item close up, pause, every Menu tab and its confirm steps, the escaped card. Wholly on screen clear of the bars, not cut off by a box, middle not covered, at least 32 px (warns under 40) | any of those |
| `node tools/logic.mjs` | a report to read, not a test: taps that say nothing, captions repeated after use, "empty" captions with something lying there, locks that name no clue step (a guess could open them), things still carried at the end | never |
| `node tools/contact.mjs [--hits]` | contact sheets: one image per level, every view at fresh, halfway and done (`--hits` outlines what can be tapped, to compare with the drawing) | never |

Screenshots of problems mark the finger (playtap) or outline each thing (red fails, amber warns, green fine).
