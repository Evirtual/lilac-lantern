# Lilac Lantern 18

A free-play escape game in one page. You search lit rooms, open puzzle boxes, and hunt through the dark with a torch.
Things are hidden under, behind and inside other things, items combine, and locks need clues found elsewhere.
Works offline and installs as an app (PWA). Free to play: no money, no ads, nothing to buy. Progress and settings are
kept on your device under their own storage key (`lilacLantern18`), separate from Nightcap 21, Velvet River 6,
Chime Rush 40, Lucky Foil 5 and Jade Lattice 9.

## Kinds of escape

The main screen picks a kind. Each kind has its own levels, which open one after another.

| Kind | How it plays | Levels built |
| --- | --- | --- |
| Rooms | Turn between the walls of a room, step into close-ups (under the bed, inside the wardrobe), find and combine things | 1: The Guest Room<br>2: The Kitchen<br>3: The Study<br>4: The Greenhouse |
| Puzzle boxes | Turn one box on a table to its four sides; knobs, drawers and panels open into more of the box | 1: The Music Box<br>2: The Sea Chest<br>3: The Sliding Box<br>4: The Clockwork Box |
| Lights out | The power is off. A torch lights a circle where you point; get the lights back on, then find the way out | 1: The Cellar<br>2: The Darkroom<br>3: The Attic<br>4: The Lighthouse |

Six levels per kind are planned; four per kind are built so far, and the level screen says so.

## Playing

- Tap anything worth a closer look. Some taps step into a close-up; the arrow at the top of the picture steps back out.
- What you find goes on the shelf under the picture. Tap a thing to hold it, then tap where it goes. Hold one thing and
  tap another to put them together. Tap the held thing again to look at it up close: clues such as a code on a tag are
  read there, not in text boxes.
- In the dark, a working torch you carry lights a circle that follows your pointer or finger (drawn a little above the
  finger so it stays visible). Some marks show only in its light.
- Locks are worked in their close-ups: symbol wheels, a keypad, buttons pressed in order. A wrong code or order starts
  again and says so.
- **Hint** always talks about your next step, in three parts you open one at a time: a nudge, where to look, the answer.
  Each part opened is counted.
- Glints: a thing still to be found catches the light now and then (Menu, on by default).
- The clock runs only while you play: not when paused, in the Menu, in the hint sheet or while the app is in the
  background. A reload carries on in the same view with the same things carried.
- An escape fills the screen: rays in the colour of its kind, gold keys falling, **Escaped!** on one line, the level,
  the time counting up to your escape time, hints used, and a new best against the old one. A tap closes it once the
  time has shown for a moment; the card with **Levels** and **Next level** follows.
- Reduced motion turns the zooms, slides and the escape celebration into quick, still changes; Sound can be turned off in the Menu.

## How the pictures are made

Every view is SVG drawn by code, 360 x 480, with no image files. Wood grain, plaster, cloth and stone come from SVG
noise filters; light is layered on top (lamp and candle glows blended with "screen", darkness, a vignette). The torch
beam is a soft hole cut in a darkness layer, and marks that only show in torchlight sit behind a mask that matches it.

## Files

- `index.html` (page), `css/app.css`
- `js/levels.js`: the levels as data (views, spots to tap, items, steps with their hints)
- `js/engine.js`: the rules, with no DOM: taps, combining, locks, the next step for hints, the whole way out
- `js/art.js`: the drawing kit (materials, lights, item icons, locks); `js/scenes.js`: every view of every level
- `js/app.js`: screens, the scene, the shelf, the torch beam, hints, clock, saving and the Menu
- `sw.js`, `precache.json`, `manifest.webmanifest`, `icon-*.png`, `apple-touch-icon.png`: offline cache and install
- `tools/icons.html` draws the icons (`?save` with `npm run serve` running writes them)

## Tests

```
npm test
```

Engine tests with `node:test`: three kinds with levels numbered from 1; every level well formed (views, spots inside
the picture, one way into each close-up, every item got once and used); every level escapable using every step, with
the way out last; every level played to the end by taps, held items and lock presses; clues that add up to their locks
(chalk marks and the dial, the two halves of a tag and the keypad, flower heights and their order, painted arrows, the recipe card
and the spice jars, biscuit rows and the number lock, compass dots and the point lock, the dice photo and the door code, the sea chart and the safe,
the book spines and their word, the hidden inlay and the wheels, the rafter scratches and the trunk, the plant label and the door
lock, the card’s time and the clock, the logbook flags and the signal box);
taps that say why they can't work yet, and the dark hiding things; wrong codes and orders starting again; three short
hints for every step; every view drawn in every state with clean SVG; the browser tests listing every level; and no dedication anywhere.

UI tests run in a browser: `npm run serve`, then open http://127.0.0.1:5195/tests/ui.html (or `npm run test:ui`).
They play the real app in a frame through a `?test`-only hook: the main screen and level screens, every level escaped
by tapping through the screen, the torch beam, combining on the shelf, hints, pause and the clock, reload and a damaged
save, the escape celebration (its time, hints and best lines, closing by tap and key), restart and reset with their confirm steps, Menu settings, and layout at 355x640, 412x915 and 1280x800. Your saved
game is put back afterwards.

Shared tooling comes from [arcade-kit](https://github.com/Evirtual/arcade-kit), a dev dependency pinned to a release tag (`npm install` fetches it). The local server, the offline file list and the UI test runner run from the package, and the test-and-deploy pipeline is its reusable workflow. `sw.js` and `js/version.js` are copied in by `npm run kit`; do not edit them here, CI fails if they differ from the pinned kit. To move to a newer kit: `npx arcade-kit bump vX.Y.Z` (see the kit's README).

Deploys: every push to main runs the engine tests and the UI tests in headless Chromium on GitHub Actions. Only if they
all pass is the commit published to GitHub Pages. The deploy stamps the commit id into `sw.js` (so installed copies
update) and writes `version.json`, shown at the bottom of the Menu's More tab.

Saves from the earlier eighteen-room version of the game are not carried over: the new game starts fresh.
