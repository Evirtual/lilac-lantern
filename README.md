# Lilac Lantern

A free-play escape game in one page, played by lantern light. You search an old inn, a night train, a painter’s attic and a clockmaker’s shop, open a
lacquered puzzle box, a sea chest, a beehive box and a star box, and hunt through a dark lamp shop, a theatre, a post office and a lighthouse by the light you can find. Things are hidden under, behind and inside other
things, items combine, and locks need clues found elsewhere.
Works offline and installs as an app (PWA). Free to play: no money, no ads, nothing to buy. Progress and settings are
kept on your device under their own storage key (`lilacLantern18`), separate from Nightcap 21, Velvet River 6,
Chime Rush 40, Lucky Foil 5 and Jade Lattice 9.

## Kinds of escape

The main screen is a row of three lit doorways: swipe (or use the arrow keys) to bring one to the front, then
**Step in**. Each kind has its own levels, shown as lanterns along a winding path that open one after another.

| Kind | How it plays | Levels built |
| --- | --- | --- |
| Rooms | Turn between the walls of a room, step into close-ups (a tea caddy, a suitcase, the lock by the door), find and combine things | 1: The Lantern Inn<br>2: The Night Train<br>3: The Painter’s Attic<br>4: The Clockmaker’s Shop<br>5: The Observatory |
| Puzzle boxes | Turn one box to its four sides: it turns in 3D on its table, by the arrows or with a finger; slides, drawers, plates and feet open into more of the box | 1: The Moon Box<br>2: The Compass Box<br>3: The Beehive Box<br>4: The Star Box<br>5: The Music Box |
| Lights out | The lights are off. A small flame lights a small circle where you point; a lantern or a torch reaches further. Get the lights on, then find the way out | 1: The Lamp Shop<br>2: The Little Theatre<br>3: The Post Office<br>4: The Lighthouse<br>5: The Darkroom |

Six levels per kind are planned; five per kind are built so far. The path, the stats and the escaped card all say so.

## Playing

- Tap anything worth a closer look. Some taps step into a close-up; **Step back** at the top of the picture steps back out. The arrows beside the wall's name turn the room.
- What you find goes on the shelf under the picture (four places). Tap a thing to hold it, then tap where it goes. Hold one thing and
  tap another to put them together. Tap the held thing again to look at it up close: clues such as a code on a tag are
  read there, not in text boxes.
- In the dark, the light you carry lights a circle that follows your pointer or finger (drawn a little above the
  finger so it stays visible). A candle's circle is small; a lit lantern's is bigger and reaches what the candle can't.
  Some marks show only in its light.
- Locks are worked in their close-ups: symbol wheels, a keypad, buttons pressed in order, switches or shutters
  that flip on and off until every one is set right, and a panel of stars where each press also flips its neighbours. A wrong code or order starts again and says so.
- Some marks show only under one light, held: the post office’s violet stamp lamp shows which stamps glow.
- The **Hint** lamp opens a folded note about your next step, in three folds you open one at a time: a nudge, where to
  look, the answer. Each fold opened is counted, and the lamp shows how many.
- Glints: a thing still to be found catches the light now and then (Menu, on by default).
- The clock runs only while you play: not when paused, in the Menu, in the hint sheet or while the app is in the
  background. A reload carries on in the same view with the same things carried.
- An escape fills the screen: rays in the colour of its kind, gold keys falling, **Escaped!** on one line, the level,
  the time counting up to your escape time, hints used, and a new best against the old one. A tap closes it once the
  time has shown for a moment; the card with **Levels** and **Next level** follows.
- Reduced motion turns the zooms, slides and the escape celebration into quick, still changes.
- The header: Menu and Back on the left, Rules (?) and Sound on the right. On the main screen Back and ? hide (the
  rules are in the Menu, and on the ? key) and the name sits between Menu and Sound. The speaker, the
  M key and the switch in the Menu are one setting. The Menu is a drawer with Play, Stats and Rules.

## How the pictures are made

Every view is SVG drawn by code, 360 x 640, with no image files. Everything you can tap sits in the middle
360 x 480 (y 80 to 560); a short or wide screen crops the top and bottom of the picture, never that part. Wood grain, plaster, cloth and stone come from SVG
noise filters; light is layered on top (lamp and candle glows blended with "screen", darkness, a vignette). The light
in the dark is a soft hole cut in a darkness layer, and marks that only show in that light sit behind a mask that matches it.

## Files

- `index.html` (page), `css/app.css`
- `js/levels.js`: the levels as data (views, spots to tap, items, steps with their hints)
- `js/engine.js`: the rules, with no DOM: taps, combining, locks, the next step for hints, the whole way out
- `js/art.js`: the drawing kit (materials, lights, item icons, locks); `js/scenes.js`: every view of every level
- `js/app.js`: screens, the scene, the shelf, the light in the dark, hints, clock, saving and the Menu
- `privacy.html`: the privacy policy, linked from the Menu (Rules, Free play) and needed by Google Play
- `app/`: the Android app, made from these same files (see `app/README.md`)
- `sw.js`, `precache.json`, `manifest.webmanifest`, `icon-*.png`, `apple-touch-icon.png`: offline cache and install
- `tools/icons.html` draws the icons (`?save` with `npm run serve` running writes them)
- `tools/og.html` draws `og-image.jpg`, the 1200x630 picture a shared link shows, from the main screen's own doorways; "Save" downloads it

## Tests

```
npm test
```

Engine tests with `node:test`: three kinds with levels numbered from 1, never more than the six planned; every level
well formed (views, spots inside the part every screen shows, one way into each close-up, every item got once and used);
every level escapable using every step, with the way out last and never more than four things carried; every level
played to the end by taps, held items and lock presses; clues that add up to their locks (the letters in the window and
the tea caddy, the stopped clock and the brass lock, the moons in the round window and the moon buttons, the pencilled
price tags and the till, the ticket and the suitcase, the steamed mirror and the door buttons, the sea chart and the
compass, the porthole's rim and the lid, the tape on the stage and the lighting board, the year over the stage and
the stage door, the lit windows in the painting and the cabinet shutters, the palette’s colours read through the
colour tests and the padlock, the bees counted from the right and the hive’s lid, the gold petals and the honeycomb,
the glowing stamps and the safe, the card in the safe and the main switches, the one-handed clocks and the bench
drawer, a quarter to four and the clock lock, the stars on the back and the star panel, the moons smallest first, the
knotted ropes and the sea chest, the stencil's numbers and the bolts; the desk wall staying dark without a wall lamp); a mark that shows only under the stamp
lamp held; taps that say why they can't work yet, and the dark hiding things until a big enough light
comes; wrong codes and orders starting again; three short hints for every step; every view drawn in every state with
clean SVG and every lock control pressable; the browser tests listing every level; and no dedication anywhere.

UI tests run in a browser: `npm run serve`, then open http://127.0.0.1:5195/tests/ui.html (or `npm run test:ui`).
They play the real app in a frame through a `?test`-only hook: the doorways and the level path, every level escaped
by tapping through the screen, candle, lantern, match and torch light in the dark, combining on the shelf, the hint note, pause and
the clock, reload and a damaged or old save, the escape celebration (its time, hints and best lines, closing by tap and
key), restart and reset with their confirm steps, sound from the header, M key and Menu, the Menu drawer, and layout at
28 screen sizes (phones upright and on their side, tablets, open folding phones, laptops and monitors, from 280x653 to
3440x1440), and 7 more with the phone's own bars set as the Android app reports them (a Pixel 10 Pro's 66px over and
36px under, a thin swipe bar, the three-button bar, none, on its side, a desktop), including that no control covers anything
you can tap, that nothing tappable lies under the phone's bars, that the header and shelf start at the safe zone, and that
buttons and lock controls are at least 32px.
A layout test lists every fault at its size together; `tests/ui.html?only=layout` runs just those. Your saved
game is put back afterwards.

The phone's own bars: `css/safe-zone.css`, from arcade-kit and the same in every game, gives `--safe-top` and
`--safe-bottom` (a small bar gets a gap, a tall one none, so a Pixel 10 Pro's 66px bar stays 66). The header starts at
`--safe-top` and the shelf ends at `--safe-bottom`; the room takes the height between.

Screen sizes: `css/fit.css`, loaded last, leaves the upright phone look alone. The picture shrinks on a short screen
so the header, clock and shelf never sit over what you can tap (the blurred room fills its sides); a phone on its side
puts the room in the middle at full height with the controls at the two sides; a long level name goes onto two lines.

Shared tooling comes from [arcade-kit](https://github.com/Evirtual/arcade-kit), a dev dependency pinned to a release tag (`npm install` fetches it). The local server, the offline file list and the UI test runner run from the package, and the test-and-deploy pipeline is its reusable workflow. `sw.js` and `js/version.js` are copied in by `npm run kit`; do not edit them here, CI fails if they differ from the pinned kit. To move to a newer kit: `npx arcade-kit bump vX.Y.Z` (see the kit's README).

Deploys: every push to main runs the engine tests and the UI tests in headless Chromium on GitHub Actions. Only if they
all pass is the commit published to GitHub Pages. The deploy stamps the commit id into `sw.js` (so installed copies
update) and writes `version.json`, shown at the bottom of the Menu's Rules tab.

Saves from earlier versions of the game are not carried over: the new game starts fresh, keeping only the sound setting.
