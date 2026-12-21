# Lilac Lantern 18

A free-play escape-room game in one page, made for Lyda. Eighteen rooms over four levels: turn between the walls of
each room, find what is hidden, read the clues and open every lock. Works offline and installs as an app (PWA).
Free to play: no money, no ads, nothing to buy. Rooms, progress, settings and statistics are kept on your device under
their own storage key (`lilacLantern18`), separate from Nightcap 21, Velvet River 6, Chime Rush 40, Lucky Foil 5 and
Jade Lattice 9.

## The levels

| Level | Rooms | Rooms in it |
| --- | ---: | --- |
| Easy | 3 | The Lucky Lantern Casino (the first room), The Midnight Kitchen, The Garden Shed |
| Medium | 4 | The Quiet Library, The Music Room, The Glass Greenhouse, The Dusty Attic |
| Hard | 5 | The Old Observatory, The Professor's Study, The Toy Room, The Painter's Studio, The Clockwork Room |
| Expert | 6 | The Lighthouse Lamp Room, The Map Room, The Moonlit Conservatory, The Empty Ballroom, The Night Vault, The Lantern Rooftop |

Rooms open one after another within a level; every level is open from the start. The casino is won by its games, in
order: a bell slot machine, a scratch card, a poker hand and a hand of 21, plus a silver key hidden under a table.
These are small free-play versions written for this game: nothing is bet.

## Puzzles

Every room has its own puzzles, never one reused from another room, and no room uses the same kind twice. Puzzles
are hands-on and need very few words, so they work for players whose first language isn't English. The kinds: torn
photos to put back together (drag a piece onto another, or tap two), picture dials whose rings turn until the picture
lines up, things to put in order on a shelf (books, toys, the lanterns of the last lock), picture-wheel locks,
combination locks from counted clues, number locks from symbol charts, colour and symbol sequences, sliding pictures,
lanterns to light (each tap flips its neighbours), switches, clocks set from clues, balance scales, a magic square,
a 4 by 4 mini-Sudoku, a bell slot machine, scratch cards, poker and 21. Clues sit on other walls, behind things that
must be opened first, or only appear once something else is done.

## Playing

- Turn with the arrows under the room (or the arrow keys). Tap anything: clues open close up and are saved in **Notes**.
- Hidden things (a token by a plant, a key under a table) are picked up with a tap and go into the row of things you
  carry. Holding the right item, tap what it belongs to. **Hidden things twinkle** (Look tab) makes them glint.
- Puzzles open in a panel, keep their progress when closed, and say plainly when an answer is wrong.
- **Hint** first gives a nudge for the next step, then the whole answer for it (for sliding pictures and lanterns, the
  next move glows). Every new hint shown is counted; seeing the same one again is not.
- The clock runs only while the room is on screen: it stops when paused, while the Menu is open and while the app is in
  the background. A reload carries on in the same room, on the same wall, with the same things carried.
- An escape opens the door with sparkles and a card with your time and hints; reduced motion turns the motion off.
- Menu tabs: **Play** (every room by level, with best times; start this room again, with a confirm step), **Look**
  (Lilac, Midnight or Paper colours; twinkle), **Stats** (per level: rooms escaped, best total time, hints), **Rules**,
  **More** (the dedication, reset all progress with a confirm step, the version line).

## Files

- `index.html` (page), `css/app.css`, `js/rooms.js` (the 18 rooms as data), `js/engine.js` (rules, puzzle checks and
  solvers, clue arithmetic; no DOM), `js/art.js` (draws the rooms as SVG; no DOM), `js/app.js` (screen, Menu).
- `sw.js`, `precache.json`, `manifest.webmanifest`, `icon-*.png`, `apple-touch-icon.png`: offline cache and install.
- `tools/icons.html` draws the icons (`?save` with `npm run serve` running writes them).

## Tests

```
npm test
```

Engine tests with `node:test`: 3, 4, 5 and 6 rooms per level; the casino's games in order; every room well formed (things
on real walls, every item found once and used); every room escapable with every step used and the way out last; taps on
locked things say why; every clue in a room works out to its puzzle's answer (counts, colours, symbol charts, the symbols to set,
clocks, patterns, the cards seen in a mirror); every puzzle has exactly one answer, the one stored (scales,
magic square and Sudoku by brute force; sliding pictures and lanterns by a solver; 21 won by exactly one number of hits);
no puzzle repeated anywhere; no puzzle asks for English words, riddles or long clues, and texts stay short.

UI tests run in a browser: `npm run serve`, then open http://127.0.0.1:5195/tests/ui.html. They play the real app in a
frame through a `?test`-only hook: the welcome card, looking and notes, turning, locks that say why, hints, wrong
answers, lost casino hands dealt again, **all 18 rooms escaped by tapping through the screen**, reload and a damaged
save, restart and reset, pause, Look and the status-bar colour, and layout at 355x640, 412x915 and 1280x800 for every
wall and every kind of puzzle panel. Your saved game is put back afterwards.

Shared tooling comes from [arcade-kit](https://github.com/Evirtual/arcade-kit), a dev dependency pinned to a release tag (`npm install` fetches it). The local server, the offline file list and the UI test runner run from the package, and the test-and-deploy pipeline is its reusable workflow. `sw.js` and `js/version.js` are copied in by `npm run kit`; do not edit them here, CI fails if they differ from the pinned kit. To move to a newer kit: `npx arcade-kit bump vX.Y.Z` (see the kit's README).

Deploys: every push to main runs the engine tests and the UI tests in headless Chromium on GitHub Actions. Only if they
all pass is the commit published to GitHub Pages. The deploy stamps the commit id into `sw.js` (so installed copies
update) and writes `version.json`, shown at the bottom of the Menu's More tab.
