// Lilac Lantern 18: the levels as data. No DOM.
// A level has views (walls you turn between, and close-ups under them), spots you can tap in each view,
// items, and steps: the whole way out in order. js/engine.js plays them; js/scenes.js draws them.
//
// Every view is a 360 x 640 picture, drawn tall to fill a phone. Short or wide screens crop the top and bottom,
// so everything you can tap sits in the middle 360 x 480 (y 80 to 560); above and below is ceiling and floor.
//
// spot:  { id, view, hit:[x,y,w,h], say?, go?: view to zoom into,
//          goAfter?: step that must be done before go works, goUntil?: step after which go stops,
//          showAfter?/hideAfter?: step ids, moved?: { after, hit }, glint?: [x,y] }
// step:  { id, kind: open | take | use | combine | solve, spot? | view? (solve), needs?: [step ids],
//          item? (take: what you get; use: what you must hold), items? (combine: the two), make? (combine),
//          beam?: found only by holding a light on it, keep?: a use that keeps the item, escape?, say?, locked?,
//          hints: [nudge, where, answer] }
// light: { item: radius } for the dark: what you carry that lights it, and how far
const LevelData = [
  // ================================================================== ROOMS 1
  {
    id: 'inn', type: 'rooms', n: 1, name: 'The Lantern Inn',
    intro: 'Locked in at the inn. Tap what looks interesting',
    walls: ['window', 'hearth', 'door'],
    views: {
      window: { name: 'The window' }, hearth: { name: 'The fireplace' }, door: { name: 'The door' },
      caddy: { up: 'window', name: 'The tea caddy' }, latch: { up: 'door', name: 'The brass lock' },
    },
    start: { items: [] },
    // the clock on the mantel, once wound: it stops at a quarter past nine
    clock: [9, 15],
    // the letters scratched in the window glass
    word: ['O', 'W', 'L'],
    items: {
      poker: { name: 'Iron poker' }, matches: { name: 'Matches' }, stub: { name: 'Candle stub' },
      candle: { name: 'Lit candle' }, winder: { name: 'Clock key' }, doorKey: { name: 'Door key' },
    },
    spots: [
      // the window wall
      { id: 'pane', view: 'window', hit: [92, 134, 150, 186] },
      { id: 'cushion', view: 'window', hit: [56, 340, 186, 40], say: 'A plain wooden seat', moved: { after: 'cushion', hit: [30, 486, 150, 44] } },
      { id: 'matchSpot', view: 'window', hit: [128, 384, 70, 30], showAfter: 'cushion', glint: [160, 396] },
      { id: 'caddySpot', view: 'window', hit: [262, 262, 74, 54], go: 'caddy' },
      { id: 'desk', view: 'window', hit: [256, 320, 92, 148], say: 'A writing desk. Only dust in it' },
      { id: 'winderSpot', view: 'caddy', hit: [130, 192, 100, 56], showAfter: 'caddy', glint: [172, 214] },
      // the fireplace wall
      { id: 'clock', view: 'hearth', hit: [142, 150, 76, 92] },
      { id: 'stubSpot', view: 'hearth', hit: [84, 196, 42, 52], glint: [106, 206] },
      { id: 'pokerSpot', view: 'hearth', hit: [286, 300, 46, 200], glint: [306, 312] },
      { id: 'ashes', view: 'hearth', hit: [120, 384, 120, 76], say: 'Cold ashes. Nothing in them' },
      { id: 'lantern', view: 'hearth', hit: [22, 120, 56, 104], say: 'A hanging lantern. No oil in it' },
      // the door wall
      { id: 'coat', view: 'door', hit: [26, 102, 82, 236], moved: { after: 'coatDown', hit: [20, 478, 120, 56] } },
      { id: 'pocket', view: 'door', hit: [52, 486, 62, 40], showAfter: 'coatDown', glint: [84, 500] },
      { id: 'latchSpot', view: 'door', hit: [196, 222, 48, 60], go: 'latch', goUntil: 'latch' },
      { id: 'keyhole', view: 'door', hit: [206, 292, 40, 56] },
      { id: 'jug', view: 'door', hit: [272, 280, 72, 186], say: 'A washstand. The jug is dry' },
    ],
    steps: [
      { id: 'poker', kind: 'take', spot: 'pokerSpot', item: 'poker', say: 'An iron poker with a hook on the end',
        hints: ['Something long might reach what you can\u2019t.', 'Beside the fireplace.', 'Take the poker from its stand by the fire.'] },
      { id: 'cushion', kind: 'open', spot: 'cushion', say: 'Under the cushion: a box of matches',
        hints: ['Seats can hide things.', 'The window seat.', 'Lift the cushion on the window seat.'] },
      { id: 'matches', kind: 'take', spot: 'matchSpot', item: 'matches', needs: ['cushion'], say: 'A box of matches',
        hints: ['The cushion was hiding something.', 'On the window seat.', 'Take the matches.'] },
      { id: 'stub', kind: 'take', spot: 'stubSpot', item: 'stub', say: 'A candle stub. Cold',
        hints: ['A little light would help somewhere.', 'On the mantelpiece.', 'Take the candle stub from the mantelpiece.'] },
      { id: 'candle', kind: 'combine', items: ['matches', 'stub'], make: 'candle', say: 'The wick takes. A small warm flame',
        hints: ['Two things you carry belong together.', 'The matches and the candle stub.', 'Tap the matches, then the candle stub.'] },
      { id: 'pane', kind: 'use', spot: 'pane', item: 'candle', say: 'Close to the flame, letters scratched in the glass: O W L', locked: 'Rain on the glass. Dark out there',
        hints: ['Hold a light close to something you can see through.', 'The window.', 'Hold the lit candle and tap the window.'] },
      { id: 'caddy', kind: 'solve', view: 'caddy', say: 'The caddy lid springs up',
        pz: { type: 'dial', syms: ['A', 'E', 'L', 'N', 'O', 'W'], start: [0, 3, 1], answer: [4, 5, 2] },
        hints: ['The tea caddy wants a three-letter word.', 'Letters showed in the window glass.', 'Set the caddy to O, W, L.'] },
      { id: 'winder', kind: 'take', spot: 'winderSpot', item: 'winder', needs: ['caddy'], say: 'A small brass clock key',
        hints: ['The caddy held something.', 'Inside the tea caddy.', 'Take the clock key from the caddy.'] },
      { id: 'wind', kind: 'use', spot: 'clock', item: 'winder', say: 'It ticks, whirs, and stops at a quarter past nine', locked: 'Stopped at twelve. A little keyhole in its face',
        hints: ['A stopped clock wants winding.', 'The clock on the mantelpiece.', 'Hold the clock key and tap the clock.'] },
      { id: 'coatDown', kind: 'use', spot: 'coat', item: 'poker', say: 'You hook it down. It lands with a clink', locked: 'A coat on a high peg, out of reach',
        hints: ['Something hangs out of reach.', 'The coat on the peg by the door.', 'Hold the poker and tap the coat.'] },
      { id: 'doorKey', kind: 'take', spot: 'pocket', item: 'doorKey', needs: ['coatDown'], say: 'A key, in the coat pocket',
        hints: ['Something clinked when the coat fell.', 'The coat on the floor.', 'Take the key from the coat pocket.'] },
      { id: 'latch', kind: 'solve', view: 'latch', say: 'Clack. The bolt slides back',
        pz: { type: 'keypad', answer: '0915' },
        hints: ['The brass lock wants four numbers.', 'A time, on the clock.', 'Enter 0915: a quarter past nine.'] },
      { id: 'out', kind: 'use', spot: 'keyhole', item: 'doorKey', needs: ['latch'], escape: true, locked: 'Locked. A keyhole, and a brass lock above it',
        hints: ['The bolt is back. One lock is left.', 'The keyhole in the door.', 'Hold the door key and tap the keyhole.'] },
    ],
  },

  // ================================================================== PUZZLE BOXES 1
  {
    id: 'moonbox', type: 'boxes', n: 1, name: 'The Moon Box',
    intro: 'A lacquered box. Turn it and tap what looks interesting',
    walls: ['front', 'right', 'back', 'left'],
    views: {
      front: { name: 'Front' }, right: { name: 'Right side' }, back: { name: 'Back' }, left: { name: 'Left side' },
      phases: { up: 'front', name: 'The moon buttons' }, inside: { up: 'front', name: 'Under the lid' },
    },
    start: { items: [] },
    // what the round window shows once its glass is in: the moons in a row, left to right
    shown: ['half', 'new', 'full', 'crescent'],
    items: {
      pin: { name: 'Brass pin' }, lens: { name: 'Moon glass' }, shaft: { name: 'Key with no head' },
      bow: { name: 'Crescent key head' }, moonKey: { name: 'Moon key' },
    },
    spots: [
      { id: 'panel', view: 'left', hit: [112, 262, 136, 130] },
      { id: 'pinSpot', view: 'left', hit: [136, 304, 88, 40], showAfter: 'slide', glint: [180, 322] },
      { id: 'pinhole', view: 'back', hit: [156, 252, 48, 48] },
      { id: 'keyhole', view: 'back', hit: [156, 372, 48, 64] },
      { id: 'drawer', view: 'right', hit: [114, 336, 132, 56] },
      { id: 'lensSpot', view: 'right', hit: [140, 392, 80, 40], showAfter: 'drawer', glint: [180, 410] },
      { id: 'eye', view: 'front', hit: [130, 246, 100, 100] },
      { id: 'plate', view: 'front', hit: [106, 364, 148, 56], go: 'phases', goAfter: 'eye', goUntil: 'phases', say: 'Four little brass moons. They won\u2019t press' },
      { id: 'lid', view: 'front', hit: [56, 150, 248, 76], go: 'inside', goAfter: 'phases', say: 'The lid is shut tight' },
      { id: 'foot', view: 'front', hit: [254, 462, 56, 44] },
      { id: 'bowSpot', view: 'front', hit: [240, 510, 80, 40], showAfter: 'foot', glint: [282, 526] },
      { id: 'shaftSpot', view: 'inside', hit: [116, 330, 128, 44], glint: [180, 348] },
      { id: 'note', view: 'inside', hit: [96, 196, 168, 100], say: '\u201cThree feet stand firm. One turns.\u201d' },
    ],
    steps: [
      { id: 'slide', kind: 'open', spot: 'panel', say: 'The panel slides. A pin was behind it',
        hints: ['Every side has a secret.', 'The left side: a panel of paler wood.', 'Slide the panel on the left side.'] },
      { id: 'pin', kind: 'take', spot: 'pinSpot', item: 'pin', needs: ['slide'], say: 'A long brass pin',
        hints: ['The panel hid something.', 'Behind the sliding panel.', 'Take the pin.'] },
      { id: 'poke', kind: 'use', spot: 'pinhole', item: 'pin', say: 'Click. Something gave way inside', locked: 'A tiny hole, too small for a finger',
        hints: ['Something thin goes into something small.', 'The tiny hole on the back.', 'Hold the pin and tap the hole on the back.'] },
      { id: 'drawer', kind: 'open', spot: 'drawer', needs: ['poke'], say: 'A drawer slides out', locked: 'A drawer, held fast from inside',
        hints: ['Something clicked inside.', 'The drawer on the right side.', 'Open the drawer on the right side.'] },
      { id: 'lens', kind: 'take', spot: 'lensSpot', item: 'lens', needs: ['drawer'], say: 'A disc of deep blue glass',
        hints: ['The drawer is open.', 'In the drawer on the right side.', 'Take the glass disc.'] },
      { id: 'eye', kind: 'use', spot: 'eye', item: 'lens', say: 'Through the glass: four moons in a row', locked: 'An empty round window',
        hints: ['A round glass for a round hole.', 'The round window on the front.', 'Hold the moon glass and tap the round window.'] },
      { id: 'phases', kind: 'solve', view: 'phases', say: 'The lid unlocks with a soft click',
        pz: { type: 'order', keys: ['new', 'crescent', 'half', 'full'], answer: ['half', 'new', 'full', 'crescent'] },
        hints: ['The four moon buttons want an order.', 'The round window shows the moons in a row.', 'Press half, new, full, crescent.'] },
      { id: 'shaft', kind: 'take', spot: 'shaftSpot', item: 'shaft', needs: ['phases'], say: 'A key with no head',
        hints: ['The lid is open now.', 'Under the lid.', 'Take the headless key.'] },
      { id: 'foot', kind: 'open', spot: 'foot', needs: ['phases'], say: 'The foot turns. It\u2019s hollow', locked: 'A brass foot. It won\u2019t move',
        hints: ['The note under the lid talks about feet.', 'The front right foot.', 'Twist the front right foot.'] },
      { id: 'bow', kind: 'take', spot: 'bowSpot', item: 'bow', needs: ['foot'], say: 'A brass crescent: the head of a key',
        hints: ['The foot was hollow.', 'Under the front right foot.', 'Take the crescent.'] },
      { id: 'mend', kind: 'combine', items: ['shaft', 'bow'], make: 'moonKey', say: 'The head screws onto the key',
        hints: ['Two halves of one thing.', 'The headless key and the crescent.', 'Tap the key, then the crescent.'] },
      { id: 'out', kind: 'use', spot: 'keyhole', item: 'moonKey', escape: true, locked: 'A keyhole shaped like a crescent',
        hints: ['A crescent key, a crescent keyhole.', 'The back of the box.', 'Hold the moon key and tap the keyhole on the back.'] },
    ],
  },

  // ================================================================== LIGHTS OUT 1
  {
    id: 'lampshop', type: 'dark', n: 1, name: 'The Lamp Shop',
    intro: 'The power is out. Move your candle to look around',
    walls: ['counter', 'shelves', 'door'],
    views: {
      counter: { name: 'The counter' }, shelves: { name: 'The lamp shelves' }, door: { name: 'The shop door' },
      till: { up: 'counter', name: 'The till' },
    },
    start: { items: ['candle'] },
    dark: run => !run.done.power,
    light: { candle: 54, lamp: 96 },
    thumbBeam: [180, 300, 120],
    // the pencilled price tags on the lamps, left to right
    tags: [2, 6, 0, 4],
    items: {
      candle: { name: 'Candle' }, oil: { name: 'Lamp oil' }, lantern: { name: 'Empty lantern' }, filled: { name: 'Lantern with oil' },
      lamp: { name: 'Lit lantern' }, tags: { name: 'Price tags', shows: '2604' }, shopKey: { name: 'Shop key' }, fuse: { name: 'Fuse' },
    },
    spots: [
      // the counter
      { id: 'lanternSpot', view: 'counter', hit: [44, 258, 64, 86], glint: [76, 300] },
      { id: 'tillSpot', view: 'counter', hit: [202, 236, 104, 98], go: 'till' },
      { id: 'under', view: 'counter', hit: [140, 470, 80, 40], glint: [180, 488] },
      { id: 'bell', view: 'counter', hit: [130, 306, 44, 34], say: 'Ding. Nobody comes' },
      { id: 'fuseSpot', view: 'till', hit: [120, 470, 120, 50], showAfter: 'till', glint: [180, 494] },
      // the shelves
      { id: 'oilSpot', view: 'shelves', hit: [254, 452, 60, 82], glint: [284, 480] },
      { id: 'tagSpot', view: 'shelves', hit: [40, 250, 280, 50] },
      { id: 'globes', view: 'shelves', hit: [40, 140, 280, 100], say: 'Glass lamps, all dark' },
      // the door
      { id: 'boxSpot', view: 'door', hit: [262, 200, 76, 104] },
      { id: 'lock', view: 'door', hit: [166, 322, 44, 56] },
      { id: 'sign', view: 'door', hit: [110, 150, 140, 60], say: 'The sign says CLOSED' },
    ],
    steps: [
      { id: 'oil', kind: 'take', spot: 'oilSpot', item: 'oil', say: 'A can of lamp oil',
        hints: ['A lamp shop keeps fuel somewhere.', 'Low on the lamp shelves.', 'Light the bottom shelf and take the can of oil.'] },
      { id: 'lantern', kind: 'take', spot: 'lanternSpot', item: 'lantern', say: 'A lantern. Its tank is empty',
        hints: ['Your candle is small. Something could give more light.', 'On the counter.', 'Take the lantern from the counter.'] },
      { id: 'fill', kind: 'combine', items: ['lantern', 'oil'], make: 'filled', say: 'You fill the tank',
        hints: ['The lantern needs fuel.', 'The lantern and the oil.', 'Tap the lantern, then the oil.'] },
      { id: 'light', kind: 'combine', items: ['filled', 'candle'], make: 'lamp', say: 'The wick catches. Much more light',
        hints: ['The lantern needs a flame.', 'The lantern and the candle.', 'Tap the lantern, then the candle.'] },
      { id: 'tags', kind: 'take', spot: 'tagSpot', item: 'tags', beam: true, needs: ['light'], say: 'Faint pencil on the price tags: 2, 6, 0, 4',
        hints: ['Something faint wants a stronger light.', 'The tags hanging from the lamps on the shelves.', 'With the lantern lit, hold its light on the price tags.'] },
      { id: 'shopKey', kind: 'take', spot: 'under', item: 'shopKey', needs: ['light'], say: 'A key, far under the counter', locked: 'Something glints under the counter. The candle doesn\u2019t reach',
        hints: ['Something is out of reach of a small light.', 'Under the counter.', 'With the lantern lit, take the key from under the counter.'] },
      { id: 'till', kind: 'solve', view: 'till', say: 'Ching! The drawer shoots out',
        pz: { type: 'keypad', answer: '2604' },
        hints: ['The till wants four numbers.', 'The price tags on the lamps.', 'Ring up 2604 on the till.'] },
      { id: 'fuse', kind: 'take', spot: 'fuseSpot', item: 'fuse', needs: ['till'], say: 'A spare fuse, in with the coins',
        hints: ['The till drawer is open.', 'In the till drawer.', 'Take the fuse from the till drawer.'] },
      { id: 'power', kind: 'use', spot: 'boxSpot', item: 'fuse', say: 'Clunk. The lights flicker on', locked: 'The fuse box. One fuse is missing',
        hints: ['The lights need power.', 'The fuse box by the door.', 'Hold the fuse and tap the fuse box.'] },
      { id: 'out', kind: 'use', spot: 'lock', item: 'shopKey', needs: ['power'], escape: true, locked: 'Locked, and the shutter outside is down. It runs on power',
        hints: ['The power is back. Now the door.', 'The lock on the shop door.', 'Hold the shop key and tap the lock.'] },
    ],
  },
];
if (typeof module !== 'undefined') module.exports = LevelData;
globalThis.LevelData = LevelData;
