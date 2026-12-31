// Lilac Lantern: how each tool does its work, as data. No DOM. app.js (perform) plays them.
// An action: the tool's pivot (the point of its drawing, 0..48, that does the work: a blade's tip, a hook's crook) and
// its size in the view (1: drawn 48 units wide), then its poses, keys: [{ t: 0..1 of the work, at: [x, y] where the pivot
// is, in the view's units, r: its turn in degrees from how the shelf shows it, k: scale, o: opacity }]. arrive: the share of
// the time spent coming from the shelf. contact: when, in the work (0..1), it touches and the room changes.
// hide: a region of the view (points) the tool passes behind (into a gap, a slot, a hole). ghost: the old drawing's
// [data-mv] parts and how they leave; parts: the new drawing's [data-mv] parts and how they come; each { origin: [x, y],
// k: [[t, transform, opacity]], dur, delay }. then: 'shelf' (back to the shelf), 'stay' (the room draws it there now),
// 'gone' (used up); left out: back to the shelf while something still needs it, else gone.
const Actions = (() => {
  const A = {
    inn: {
      // the candle's flame brought close to the lower panes and moved slowly along them: in its light, scratches in the glass
      // catch and read O W L; then it is stood on the sill below them, still lit
      pane: {
        pivot: [24, 14], size: 1, dur: 2600, arrive: .22, contact: .12, then: 'stay',
        keys: [{ t: 0, at: [150, 290] }, { t: .12, at: [112, 276] }, { t: .35, at: [128, 274] }, { t: .55, at: [146, 273] }, { t: .72, at: [160, 276] }, { t: .9, at: [152, 296] }, { t: 1, at: [150, 300] }],
        parts: { owl: { origin: [130, 262], dur: 2100, ease: 'linear', k: [[0, 'none', 0], [.5, 'none', .7], [.8, 'none', 1], [1, 'none', 1]] },
          candleDown: { origin: [150, 310], dur: 2100, k: [[0, 'none', 0], [.97, 'none', 0], [1, 'none', 1]] } },
      },
      // the poker, held up by its handle, its hook end goes up behind the coat's hanging loop on the peg, catches it, lifts it
      // off the peg; the coat drops to the floor in a heap, and the poker is laid down beside it
      coatDown: {
        pivot: [39, 15], size: 2.3, dur: 2300, arrive: .25, contact: .46, then: 'stay',
        keys: [{ t: 0, at: [86, 176], r: -50 }, { t: .28, at: [72, 124], r: -52 }, { t: .4, at: [69, 113], r: -50 }, { t: .46, at: [68, 110], r: -50 }, { t: .58, at: [67, 96], r: -46 },
          { t: .72, at: [96, 190], r: -30 }, { t: .9, at: [190, 470], r: 20 }, { t: 1, at: [204, 518.6], r: 28 }],
        ghost: { coat: { origin: [70, 334], dur: 760, k: [[0, 'none'], [.22, 'translateY(-12px)'], [.8, 'translateY(168px) scaleY(.26)', .85], [1, 'translateY(186px) scaleY(.16)', 0]] } },
        parts: { coatHeap: { origin: [84, 520], dur: 760, k: [[0, 'none', 0], [.62, 'scaleY(.6)', 0], [1, 'none', 1]] },
          pokerDown: { origin: [176, 520], dur: 960, k: [[0, 'none', 0], [.96, 'none', 0], [1, 'none', 1]] } },
      },
    },
    attic: {
      // the iron ring: lowered over the hasp, its hook slid under the staple the padlock went through, and caught there; the
      // lid then comes up on its hinges with the ring on it (the open hatch draws the ring where it stopped)
      out: {
        pivot: [28.5, 43.6], size: .5, dur: 1500, arrive: .35, contact: 1, then: 'stay',
        keys: [{ t: 0, at: [178, 518] }, { t: .35, at: [178.5, 536] }, { t: .6, at: [181, 543] }, { t: .8, at: [182.25, 541.3] }, { t: 1, at: [182.25, 540.8] }],
      },
      // the wet rag wiped along the row of blobs in short strokes, left to right; the grime comes away behind it, so the blobs
      // come up one by one, in the order they are read
      palette: { pivot: [24, 26], size: 1.1, dur: 2300, arrive: .2, contact: .05,
        keys: [{ t: 0, at: [56, 214] }, { t: .2, at: [58, 208], r: -6 }, { t: .32, at: [78, 218], r: 6 }, { t: .44, at: [96, 206], r: -6 }, { t: .56, at: [114, 218], r: 6 }, { t: .68, at: [130, 206], r: -6 }, { t: .8, at: [142, 216], r: 4 }, { t: 1, at: [160, 236], o: 0 }],
        ghost: { grime: { origin: [142, 214], dur: 1500, delay: 340, ease: 'linear', k: [[0, 'none', 1], [.94, 'scaleX(.04)', 1], [1, 'scaleX(0)', 0]] } } },
      // the knife's edge goes under the string beside the knot and saws it, back and forth; the string parts and falls, the
      // paper it held slips off the canvases and down to the floor
      string: {
        pivot: [36, 18], size: 1.5, dur: 2100, arrive: .28, contact: .62,
        keys: [{ t: 0, at: [140, 430], r: 35 }, { t: .14, at: [134, 438], r: 35 }, { t: .24, at: [126, 440], r: 35 }, { t: .34, at: [136, 440], r: 35 }, { t: .44, at: [125, 440], r: 35 },
          { t: .54, at: [136, 440], r: 35 }, { t: .62, at: [126, 441], r: 35 }, { t: .8, at: [150, 420], r: 20 }, { t: 1, at: [160, 400], r: 0 }],
        ghost: { string: { origin: [118, 440], dur: 700, k: [[0, 'none'], [.3, 'translateY(6px) scaleX(1.02)', 1], [1, 'translateY(60px) scaleY(.6)', 0]] },
          wrap: { origin: [118, 502], dur: 900, delay: 120, k: [[0, 'none'], [.35, 'translateY(4px) skewX(2deg)'], [.8, 'translate(20px,30px) scale(.8,.3)', .9], [1, 'translate(32px,8px) scale(.7,.1)', 0]] } },
        parts: { paperDown: { origin: [150, 514], dur: 1020, k: [[0, 'none', 0], [.65, 'scaleY(.4)', 0], [1, 'none', 1]] } },
      },
      // the palette knife's blade goes into the seam at the near end of the loose board, is pushed in, and levered: its
      // handle goes down, the board's end comes up off the joist; the board is lifted out and leant in the corner
      board: {
        pivot: [41.2, 12], size: 1.1, dur: 1700, arrive: .3, contact: .42,
        keys: [{ t: 0, at: [262, 506], r: 125 }, { t: .2, at: [264, 516], r: 125 }, { t: .4, at: [265, 528], r: 125 }, { t: .72, at: [265, 528], r: 98 }, { t: .84, at: [265, 528], r: 98 }, { t: 1, at: [262, 504], r: 112 }],
        hide: [[252, 519], [280, 519], [290, 572], [246, 572]],
        ghost: { board: { origin: [269, 480], dur: 1100, k: [[0, 'none'], [.28, 'scaleY(.72)'], [.55, 'scaleY(-.55)'], [.8, 'translate(28px,0) scale(.68,-1.45)'], [1, 'translate(46px,4px) scale(.46,-1.86)', 0]] } },
        parts: { boardLean: { origin: [316, 488], dur: 1100, k: [[0, 'none', 0], [.78, 'none', 0], [1, 'none', 1]] } },
      },
    },
  };
  // a drop leaving a spout at (x, y) of the tool's drawing along (dx, dy), at each time t of the work
  const drops = (ts, dx, dy) => { const k = [[0, 'none', 0]]; for (const t of ts) k.push([t - .01, 'none', 0], [t, 'none', 1], [t + .09, `translate(${dx}px,${dy}px) scale(.6)`, 0]); k.push([1, 'none', 0]); return k; };
  A.clocks = {
    // the oil can, tipped spout down over each axle in turn, a drop from the spout onto each; at the last the gum gives, the
    // gears turn, each its own way, the small ones faster; the oil shines on the axles
    gears: {
      add: '<g data-tp="drop"><path d="M44 12.5c-1.6 2.4-2.4 3.8-2.4 5a2.4 2.4 0 0 0 4.8 0c0-1.2-.8-2.6-2.4-5z" fill="#c89a3a" stroke="#5a4010" stroke-width=".6"/></g>',
      pivot: [44, 12], size: 1.3, dur: 2600, arrive: .22, contact: .78,
      tool: { drop: { origin: [44, 12], k: drops([.2, .45, .7], 9.8, -12.6) } },
      keys: [{ t: 0, at: [66, 226], r: 120 }, { t: .14, at: [84, 238], r: 142 }, { t: .28, at: [84, 238], r: 142 }, { t: .36, at: [132, 222], r: 130 }, { t: .4, at: [132, 222], r: 142 }, { t: .53, at: [132, 222], r: 142 },
        { t: .6, at: [146, 276], r: 130 }, { t: .64, at: [146, 276], r: 142 }, { t: .8, at: [146, 276], r: 142 }, { t: 1, at: [196, 210], r: 40 }],
      parts: { g0: { origin: [84, 252], dur: 1400, ease: 'cubic-bezier(.4,0,.3,1)', k: [[0, 'rotate(-120deg)'], [1, 'none']] },
        g1: { origin: [132, 236], dur: 1400, ease: 'cubic-bezier(.4,0,.3,1)', k: [[0, 'rotate(168deg)'], [1, 'none']] },
        g2: { origin: [146, 280], dur: 1400, ease: 'cubic-bezier(.4,0,.3,1)', k: [[0, 'rotate(-140deg)'], [1, 'none']] },
        g3: { origin: [96, 296], dur: 1400, ease: 'cubic-bezier(.4,0,.3,1)', k: [[0, 'rotate(210deg)'], [1, 'none']] },
        oil: { origin: [0, 0], dur: 500, k: [[0, 'none', 0], [1, 'none', 1]] } },
    },
    // the loupe held close over the engraved plate and moved along its lines, reading; then the close look through it
    engrave: {
      pivot: [19, 19], size: 1.25, dur: 2200, arrive: .25, contact: .95, then: 'shelf',
      keys: [{ t: 0, at: [166, 362] }, { t: .2, at: [194, 363] }, { t: .4, at: [166, 371] }, { t: .6, at: [194, 371] }, { t: .8, at: [168, 379] }, { t: 1, at: [192, 379] }],
    },
    // the case's glass door swings open on its left hinge; the pendulum goes in and its hook drops onto the bracket; it is
    // given a push and swings; the glass shuts; then, the clock going, the lower door's catch lets go and it swings open
    hang: {
      // drawn as the clock draws it hanging: hook, long rod, bob
      draw: '<rect x="22" y="1" width="4" height="4" rx=".8" fill="#8a6420"/><rect x="22.9" y="4" width="2.2" height="32" fill="url(#gGold)"/><rect x="22.9" y="4" width="2.2" height="32" fill="none" stroke="#6a4a10" stroke-width=".4" stroke-opacity=".6"/><circle cx="24" cy="40" r="7" fill="url(#gGold)"/><circle cx="24" cy="40" r="7" fill="none" stroke="#6a4a10" stroke-width="1.2"/><ellipse cx="21.6" cy="37.6" rx="2.2" ry="1.7" fill="#fff" opacity=".45"/>',
      pivot: [24, 3], size: 1.55, dur: 2100, arrive: .24, contact: .3,
      keys: [{ t: 0, at: [232, 384], r: 0 }, { t: .3, at: [192, 400], r: 4 }, { t: .44, at: [180, 402], r: 7.6 }, { t: .5, at: [180, 405], r: 7.6 }, { t: .52, at: [180, 405], r: 7.6, o: 0 }, { t: 1, at: [180, 405], r: 7.6, o: 0 }],
      parts: { glass: { origin: [146, 442], dur: 2000, k: [[0, 'none'], [.08, 'scaleX(.1)'], [.42, 'scaleX(.1)'], [.52, 'none'], [1, 'none']] },
        pend: { origin: [180, 405], dur: 2000, ease: 'linear', k: [[0, 'none', 0], [.135, 'none', 0], [.14, 'none', 1], [.22, 'rotate(-9deg)'], [.32, 'rotate(7deg)'], [.42, 'rotate(-5deg)'], [.52, 'rotate(4deg)'], [.62, 'rotate(-3deg)'], [.72, 'rotate(2deg)'], [.84, 'rotate(-1deg)'], [1, 'none']] },
        lowerOpen: { origin: [146, 512], dur: 2000, k: [[0, 'none', 0], [.78, 'none', 0], [.82, 'none', 1], [1, 'none', 1]] } },
      ghost: { lower: { origin: [146, 512], dur: 2000, k: [[0, 'none'], [.6, 'none'], [.82, 'scaleX(-.35) skewY(-6deg)'], [.83, 'scaleX(-.35) skewY(-6deg)', 0], [1, 'scaleX(-.35)', 0]] } },
    },
  };
  // the screwdriver at each of the vent's four screws in turn, its tip in the slot, twisting; each screw turns out and drops;
  // with the last out the grille tips forward and falls to the floor, the screws with it; the screwdriver is put down by it
  const SCREWS = [[32, 110], [76, 110], [32, 132], [76, 132]], AT = [.1, .3, .5, .7];
  // the blade lies along each screw's slot (its slot's angle in Scenes, SLOTS there: the shaft is square to it), and the screwdriver
  // turns once round its own shaft while the screw turns once: the round handle keeps its width and its grooves go round, the
  // flat blade narrows to its thickness and widens again
  const SLOTS = [-30, -50, -40, -25], TURN = .15, face = i => SLOTS[i] - 55;
  const twist = (t0, [x, y], i) => [{ t: t0, at: [x, y], r: face(i) }, { t: t0 + TURN, at: [x, y], r: face(i) }, { t: t0 + TURN + .01, at: [x + 1, y + 1], r: face(i) }];
  const rolled = look => [[0, ...look(0)]].concat(...AT.map(t0 => Array.from({ length: 25 }, (_, j) => [t0 + TURN * j / 24, ...look(j * 15 * Math.PI / 180)])), [[1, ...look(0)]]);
  const GROOVES = [-30, 0, 30, 150, 180, 210];
  const DRIVER = '<g data-tp="lie"><g transform="rotate(-35 24 24)"><rect x="2" y="18" width="20" height="12" rx="5" fill="#c8402a"/>' + GROOVES.map((_, i) => `<path data-tp="g${i}" d="M5 24h14" stroke="#8a2418" stroke-width="1.2"/>`).join('')
    + '<rect x="22" y="22.4" width="17" height="3.2" rx="1" fill="url(#gSteel)"/><g data-tp="blade"><path d="M39 22.4L42.4 21.4H46V26.6H42.4L39 25.6z" fill="#b4bcc4" stroke="#5a626c" stroke-width=".6"/><path d="M42.4 22.4H45.4" stroke="#fff" stroke-width=".6" opacity=".6"/></g></g></g>';
  const u = t => ((t - .08) * 2890) / 2600;   // a time of the work, as a share of the parts' own 2600 ms from the touch
  A.train = {
    vent: {
      draw: DRIVER, pivot: [42, 11.4], size: .9, dur: 3400, arrive: .15, contact: .08, then: 'stay',
      tool: Object.assign({ blade: { origin: [42, 24], k: rolled(p => [`scaleY(${Math.max(.3, Math.abs(Math.cos(p))).toFixed(3)})`]) },
        // put down, it lies on the floor, seen as flat as the room draws it there
        lie: { origin: [42, 11.4], k: [[0, 'rotate(6deg) scaleY(1) rotate(-6deg)'], [.9, 'rotate(6deg) scaleY(1) rotate(-6deg)'], [1, 'rotate(6deg) scaleY(.55) rotate(-6deg)']] } },
        ...GROOVES.map((g, i) => ({ [`g${i}`]: { origin: [12, 24], k: rolled(p => { const q = p + g * Math.PI / 180; return [`translateY(${(6 * Math.sin(q)).toFixed(2)}px)`, +Math.max(0, Math.min(1, Math.cos(q) / .4)).toFixed(2)]; }) } }))),
      keys: [{ t: 0, at: [44, 124], r: face(0) }].concat(...SCREWS.map((p, i) => twist(AT[i], p, i)), [{ t: .9, at: [140, 300], r: -40 }, { t: 1, at: [180.4, 511.7], r: -6, k: .833 }]),
      ghost: Object.assign({ grille: { origin: [54, 121], dur: 2600, ease: 'linear', k: [[0, 'none'], [.86, 'none'], [.89, 'translate(0,4px) rotate(-6deg)'], [.98, 'translateY(384px) scaleY(.5)', 1], [1, 'translateY(386px) scaleY(.5)', 0]] } },
        ...SCREWS.map(([x, y], i) => ({ [`s${i}`]: { origin: [x, y], dur: 2600, ease: 'linear', k: [[0, 'none'], [Math.max(.001, u(AT[i])), 'none'], [u(AT[i] + .15), 'rotate(360deg) scale(1.15)'], [u(AT[i] + .19), 'translateY(10px) rotate(400deg) scale(1.1)', 0], [1, 'none', 0]] } }))),
      parts: { grilleDown: { origin: [60, 500], dur: 2600, k: [[0, 'none', 0], [.975, 'none', 0], [1, 'none', 1]] },
        driverDown: { origin: [168, 514], dur: 2659, ease: 'linear', k: [[0, 'none', 0], [.996, 'none', 0], [1, 'none', 1]] } },   // drawn by the room as the flying one comes to rest on it, not before
    },
  };
  A.observatory = {
    // the crank in the wheel's hub is wound round (the turn in app.js); the wheel turns with it, the chain runs, and up in the
    // dome the shutter slides aside off the slit
    dome: {
      pivot: [10, 36], size: 1.2, dur: 2600, arrive: .25, contact: .15, then: 'stay',
      keys: [{ t: 0, at: [96, 270], r: -30 }, { t: .15, at: [68, 294], r: 0 }, { t: .36, at: [68, 294], r: 180 }, { t: .57, at: [68, 294], r: 360 }, { t: .78, at: [68, 294], r: 540 }, { t: 1, at: [68, 294], r: 720 }],
      parts: { wheel: { origin: [68, 294], dur: 1660, ease: 'linear', k: [[0, 'rotate(-720deg)'], [1, 'none']] }, crankIn: { origin: [68, 294], dur: 1680, k: [[0, 'none', 0], [.98, 'none', 0], [1, 'none', 1]] } },
      ghost: { shutter: { origin: [73, 102], dur: 1660, k: [[0, 'none'], [.95, 'translateX(-78px)'], [1, 'translateX(-78px)', 0]] } } },
  };
  // a pin (or needle) pushed straight into a pinhole on a face that looks at you: its tip at the hole, then in, so less and less
  // of it shows; a click inside; drawn out again
  const poke = ([x, y]) => ({
    pivot: [10, 38], size: 1.3, dur: 1600, arrive: .3, contact: .7,
    // pushed in till it clicks, and left there, half its length in (the room draws it so)
    then: 'stay', keys: [{ t: 0, at: [x + 22, y - 22] }, { t: .35, at: [x, y] }, { t: .62, at: [x, y], k: .52 }, { t: .7, at: [x, y], k: .47 }, { t: .8, at: [x, y], k: .5 }, { t: 1, at: [x, y], k: .5 }],
  });
  A.moonbox = {
      // the pale panel slides away to the right, along its grooves, into the slit in the lacquer (clip: seen only this side of it)
      slide: { ghost: { panel: { origin: [112, 262], dur: 800, ease: 'cubic-bezier(.4,0,.2,1)', clip: [112, 256, 136, 142], k: [[0, 'none'], [.12, 'translateX(-3px)'], [1, 'translateX(124px)']] } } },   // its end stays in the slit
    poke: poke([180, 276]),
    // the blue lens set into the empty bezel: it comes face on, presses home, and is the eye's glass from then on
    // as big as the bore's glass (radius 40) all the way: held face on just in front of it, set down into it, and it is the
    // eye's glass from then on, the four moons coming into it once it sits
    eye: { pivot: [24, 24], size: 40 / 17.25, dur: 1500, arrive: .35, contact: .72, then: 'stay',
      // seated, it hands over to the room's own drawing of it at the same size and place: the same lens, now in the candle's light
      keys: [{ t: 0, at: [184, 278], r: -8 }, { t: .4, at: [181, 287], r: -2 }, { t: .7, at: [180, 291] }, { t: .74, at: [180, 291] }, { t: 1, at: [180, 291], o: 0 }],
      parts: { moons: { origin: [180, 291], dur: 600, delay: 250, k: [[0, 'none', 0], [1, 'none', 1]] } } },
  };
  A.hive = { poke: Object.assign(poke([180, 300]), { pivot: [10, 40] }),
    // the slip drawn out of its slot by its tab, coming down out of it and curling
    tab: { parts: { card: { origin: [180, 420], dur: 650, ease: 'cubic-bezier(.3,0,.2,1)', k: [[0, 'scaleY(.4)'], [.7, 'scaleY(1.04)'], [1, 'none']] } } },
    // the honey plate slides away along its grooves into the slit, its end left in it
    slider: { ghost: { plate: { origin: [130, 270], dur: 800, ease: 'cubic-bezier(.4,0,.2,1)', clip: [126, 264, 104, 112], k: [[0, 'none'], [.12, 'translateX(-3px)'], [1, 'translateX(88px)']] } } } };
  A.compass = {
    // the spyglass, its big end down, held close over the rim and moved along it mark by mark: each tiny mark reads as a number
    peepIn: { pivot: [7, 34], size: 1.2, dur: 2600, arrive: .22, contact: .5, then: 'shelf',
      keys: [{ t: 0, at: [140, 300], r: 0 }, { t: .22, at: [150, 282], r: 0 }, { t: .34, at: [154, 277], r: 0 }, { t: .5, at: [181, 270], r: 6 }, { t: .66, at: [207, 277], r: 12 }, { t: .82, at: [207, 277], r: 12 }, { t: 1, at: [226, 262], r: 12 }] },
    // one end drawn out of its ring: the rope drops from the other ring and swings, and the coin knotted in it falls to the table
    rope: { ghost: { ropeUp: { origin: [140, 298], dur: 200, k: [[0, 'none', 1], [1, 'none', 0]] } },
      parts: { ropeDown: { origin: [140, 298], dur: 900, ease: 'ease-out', k: [[0, 'rotate(-70deg) scaleY(.35)'], [.45, 'rotate(12deg)'], [.7, 'rotate(-6deg)'], [.86, 'rotate(2deg)'], [1, 'none']] },
        coinDrop: { origin: [180, 502], dur: 700, delay: 120, ease: 'ease-in', k: [[0, 'translateY(-190px)', 0], [.15, 'translateY(-180px)', 1], [.8, 'none'], [.9, 'translateY(-8px)'], [1, 'none']] } } },
    // the coin turned edge on and set in the screw's wide slot; turned, the screw with it, three quarters and more; the screw
    // comes loose and the plate swings away on its hinge
    plate: { whole: true, pivot: [24, 24], size: 1, dur: 2800, arrive: .25, contact: .2,
      tool: { whole: { origin: [24, 24], k: [[0, 'none'], [.18, 'scaleY(.16)'], [.86, 'scaleY(.16)'], [1, 'none']] } },
      keys: [{ t: 0, at: [180, 300] }, { t: .2, at: [180, 332] }, { t: .4, at: [180, 332], r: 90 }, { t: .6, at: [180, 332], r: 180 }, { t: .8, at: [180, 332], r: 270 }, { t: .9, at: [180, 318], r: 270 }, { t: 1, at: [196, 298], r: 270, o: 0 }],
      ghost: { screwHead: { origin: [180, 332], dur: 2000, ease: 'linear', k: [[0, 'none'], [.63, 'rotate(270deg) scale(1.06)'], [.7, 'rotate(270deg) scale(1.1)', 0], [1, 'none', 0]] },
        plateShut: { origin: [100, 332], dur: 2000, k: [[0, 'none', 1], [.66, 'none', 1], [.95, 'scaleX(.06)', 1], [.96, 'scaleX(.05)', 0], [1, 'scaleX(.05)', 0]] } },
      parts: { plateEdge: { origin: [92, 332], dur: 2000, k: [[0, 'none', 0], [.95, 'none', 0], [.96, 'none', 1], [1, 'none', 1]] } } },
  };
  A.musicbox = {
    // the flap, hinged at its foot, falls open towards you and comes to rest on its stops
    flap: { ghost: { flap: { origin: [180, 388], dur: 650, ease: 'cubic-bezier(.5,0,.6,1)', k: [[0, 'none'], [.85, 'scaleY(-.42)'], [.93, 'scaleY(-.5)'], [1, 'scaleY(-.48)', 0]] } },
      parts: { flapOpen: { origin: [180, 388], dur: 650, k: [[0, 'none', 0], [.9, 'none', 0], [1, 'none', 1]] } } },
    // the panel slides away along its grooves into the slit, its end left in it
    slide: { ghost: { panel: { origin: [98, 256], dur: 800, ease: 'cubic-bezier(.4,0,.2,1)', clip: [94, 250, 168, 98], k: [[0, 'none'], [.12, 'translateX(-3px)'], [1, 'translateX(146px)']] } } },
  };
  A.starbox = {
    // the slat slides away along its grooves into the slit at its right end, its end left showing
    slat: { ghost: { slat: { origin: [88, 250], dur: 800, ease: 'cubic-bezier(.4,0,.2,1)', clip: [84, 246, 188, 64], k: [[0, 'none'], [.12, 'translateX(-3px)'], [1, 'translateX(170px)']] } } },
    // the cloth wiped over the soot in strokes, left to right and back, lower each time; the soot comes away a stroke at a time
    sky: { pivot: [24, 26], size: 1.4, dur: 2600, arrive: .2, contact: .05,
      keys: [{ t: 0, at: [96, 268] }, { t: .18, at: [264, 266], r: 8 }, { t: .34, at: [96, 304], r: -8 }, { t: .52, at: [264, 316], r: 8 }, { t: .7, at: [96, 352], r: -8 }, { t: .88, at: [264, 370], r: 6 }, { t: 1, at: [270, 360], o: 0 }],
      ghost: { soot: { origin: [180, 317], dur: 2000, ease: 'linear', k: [[0, 'none', 1], [.22, 'none', .75], [.45, 'none', .5], [.68, 'none', .28], [.9, 'none', .08], [1, 'none', 0]] } } },
  };
  // a match taken from the box and struck; its flame flares, settles; the wall lamp's glass is lifted, the match put to the
  // wick under it, the wick catches; the glass let down again; the match shaken out
  const MATCH = '<path d="M8 40L35 13" stroke="#d8b878" stroke-width="2.6" stroke-linecap="round"/><circle cx="36" cy="12" r="3.2" fill="#a8301e"/>'
    + '<g data-tp="flame"><path d="M36 10c-3-4-3-8 0-13 3 5 3 9 0 13z" fill="#ffd070"/><path d="M36 9c-1.4-2-1.4-4 0-7 1.4 3 1.4 5 0 7z" fill="#fff6d0"/><circle cx="36" cy="6" r="9" fill="#ffb040" opacity=".22"/></g>';
  const light = ([x, y]) => ({
    draw: MATCH, pivot: [36, 12], size: 1.1, dur: 2600, arrive: .2, contact: .45, then: 'gone',
    tool: { flame: { origin: [36, 8], k: [[0, 'scale(0)', 0], [.08, 'scale(0)', 0], [.1, 'scale(1.5)', 1], [.16, 'none', 1], [.76, 'none', 1], [.82, 'scale(0)', 0], [1, 'scale(0)', 0]] } },
    keys: [{ t: 0, at: [x + 30, y + 80], r: -45 }, { t: .08, at: [x + 26, y + 84], r: -45 }, { t: .11, at: [x + 40, y + 74], r: -40 }, { t: .25, at: [x, y + 62], r: -45 }, { t: .4, at: [x, y + 31], r: -45 }, { t: .45, at: [x, y + 28], r: -45 },
      { t: .56, at: [x, y + 32], r: -45 }, { t: .7, at: [x + 4, y + 70], r: -45 }, { t: .78, at: [x + 12, y + 72], r: -25 }, { t: .84, at: [x - 4, y + 74], r: -60 }, { t: 1, at: [x + 10, y + 92], r: -45, o: 0 }],
    pre: { wglass: { origin: [x, y + 6], k: [[0, 'none'], [.16, 'none'], [.3, 'translateY(-16px)'], [1, 'translateY(-16px)']] } },
    parts: { wglass: { origin: [x, y + 6], dur: 1300, k: [[0, 'translateY(-16px)'], [.3, 'translateY(-16px)'], [.55, 'none'], [1, 'none']] } },
  });
  A.lighthouse = { stoveLamp: light([66, 160]), doorLamp: light([298, 160]) };
  A.darkroom = {
    // the developer's cap twisted off; the bottle tipped at the tray's edge; a stream runs into the tray, which fills
    pour: {
      draw: '<path d="M17 11h14v4c4 2 5 5 5 9v18c0 2-1 3-3 3H15c-2 0-3-1-3-3V24c0-4 1-7 5-9z" fill="#5a2e10"/><rect x="13" y="25" width="22" height="12" fill="#fff"/><text x="24" y="33.2" font-size="6.4" text-anchor="middle" fill="#000" font-family="system-ui,sans-serif" font-weight="800">DEV</text><rect x="21" y="8" width="6" height="4" fill="#3a2410"/>'
        + '<g data-tp="cap"><rect x="20" y="3" width="8" height="7" rx="1.4" fill="#2a2420"/></g><g data-tp="stream"><path d="M24 7L4 -4" stroke="#7a5428" stroke-width="2.6" stroke-linecap="round" opacity=".9"/></g>',
      pivot: [24, 8], size: 1.3, dur: 2800, arrive: .2, contact: .32,
      tool: { cap: { origin: [24, 6], k: [[0, 'none'], [.06, 'rotate(-40deg)'], [.14, 'translate(-6px,-14px) rotate(-90deg)', 0], [1, 'translate(-6px,-14px)', 0]] },
        stream: { origin: [24, 7], k: [[0, 'scale(0)', 0], [.3, 'scale(0)', 0], [.36, 'none', 1], [.78, 'none', 1], [.84, 'scale(0)', 0], [1, 'scale(0)', 0]] } },
      keys: [{ t: 0, at: [150, 276], r: 0 }, { t: .16, at: [146, 286], r: 0 }, { t: .3, at: [104, 296], r: -120 }, { t: .5, at: [102, 296], r: -126 }, { t: .66, at: [104, 296], r: -116 }, { t: .8, at: [102, 296], r: -122 }, { t: .9, at: [144, 284], r: -20 }, { t: 1, at: [156, 268], r: 0, o: 0 }],
      parts: { pool: { origin: [82, 340], dur: 1300, ease: 'linear', k: [[0, 'scaleY(.2)', 0], [.15, 'scaleY(.3)', .4], [1, 'none', 1]] } },
    },
    // in the red light the sheet comes out of its packet and slides face up into the developer; the tray is rocked
    develop: {
      draw: '<rect x="9" y="11" width="30" height="26" rx="1" fill="#f4f0e6"/><rect x="9" y="11" width="30" height="26" rx="1" fill="none" stroke="#c8c0ae"/>',
      pivot: [24, 24], size: 1.6, dur: 1800, arrive: .3, contact: .8, then: 'gone',
      keys: [{ t: 0, at: [96, 290], r: -24 }, { t: .4, at: [84, 316], r: -8 }, { t: .7, at: [82, 326], r: 0, k: .9 }, { t: .8, at: [82, 328], r: 0, k: .9, o: 0 }, { t: 1, at: [82, 328], o: 0 }],
      parts: { sheet: { origin: [82, 328], dur: 600, k: [[0, 'none', .6], [.4, 'rotate(1.5deg)'], [.7, 'rotate(-1.5deg)'], [1, 'none', 1]] } },
    },
  };
  A.lampshop = {
    // the fuse, upright, lined up with the empty right-hand clips and pushed in until it snaps; then the main lever is thrown
    // up, and the lights come on
    power: {
      draw: '<rect x="20" y="10" width="8" height="28" rx="2" fill="#bfe3ff" opacity=".6"/><path d="M24 11v26" stroke="#c46a3a" stroke-width="1.2"/><rect x="19" y="4" width="10" height="8" rx="1.5" fill="#c0c6cc"/><rect x="19" y="36" width="10" height="8" rx="1.5" fill="#c0c6cc"/>',
      pivot: [24, 24], size: 1, dur: 2200, arrive: .25, contact: .8, then: 'gone',
      keys: [{ t: 0, at: [330, 222], r: 20, k: 1.15 }, { t: .3, at: [316, 236], r: 0, k: 1.1 }, { t: .45, at: [315, 238], k: 1.02 }, { t: .5, at: [315, 238], k: .98 }, { t: .55, at: [315, 238], k: 1 }, { t: .8, at: [315, 238] }, { t: .82, at: [315, 238], o: 0 }, { t: 1, at: [315, 238], o: 0 }],
      pre: { lever: { origin: [288, 282], k: [[0, 'none'], [.6, 'none'], [.74, 'rotate(180deg)'], [1, 'rotate(180deg)']] } },
    },
  };
  // scissors drawn open-able: two blades, each with its ring, crossing at the screw (26, 24); the blades point right
  const SCISSORS = '<g data-tp="a"><circle cx="11" cy="17" r="6" fill="none" stroke="#c8402a" stroke-width="3"/><path d="M16 20l26 10" stroke="#9aa4ae" stroke-width="3" stroke-linecap="round"/></g>'
    + '<g data-tp="b"><circle cx="11" cy="31" r="6" fill="none" stroke="#c8402a" stroke-width="3"/><path d="M16 28l26-10" stroke="#c4ccd4" stroke-width="3" stroke-linecap="round"/></g><circle cx="26" cy="24" r="1.8" fill="#3a3e44"/>';
  const snips = (n, from, to) => { const k = [[0, 'none']], d = (to - from) / n; for (let i = 0; i < n; i++) k.push([from + d * (i + .5), 'rotate(22deg)'], [from + d * (i + 1), 'none']); return k; };
  A.post = {
    // the key turns in the drawer's lock; the drawer slides out towards you, the key still in it
    drawer: { old: true, parts: { drawerOut: { origin: [116, 380], dur: 700, delay: 60, ease: 'cubic-bezier(.3,0,.2,1)', k: [[0, 'translateY(-32px) scaleY(.4)'], [.8, 'translateY(1px)'], [1, 'none']] } } },
  };
  A.theatre = {
    // the key turns in the padlock; the cover, lock and all, swings back on its hinges at the left
    cover: { old: true, ghost: { coverShackle: { origin: [175, 236], dur: 240, ease: 'cubic-bezier(.2,.9,.3,1.3)', k: [[0, 'none'], [1, 'translateY(-6px)']] }, cover: { origin: [116, 241], dur: 900, delay: 300, ease: 'cubic-bezier(.4,0,.3,1)', k: [[0, 'none', 1], [.1, 'translateX(1px)', 1], [.86, 'scaleX(-.17)', 1], [1, 'scaleX(-.17)', 0]] } } },
    // the scissors come to the bottom of the sack, open, and snip across it twice; at the second snip the cloth parts, the
    // sand runs out in a stream and heaps on the floor, the key drops with it; the scissors are laid down by the heap
    sandbag: {
      draw: SCISSORS, pivot: [36, 24], size: 1.1, dur: 2400, arrive: .25, contact: .55, then: 'stay',
      tool: { a: { origin: [26, 24], k: snips(2, .05, .55) }, b: { origin: [26, 24], k: snips(2, .05, .55).map(([t, tr]) => [t, tr.replace('22deg', '-22deg')]) } },
      keys: [{ t: 0, at: [88, 297], r: 180 }, { t: .2, at: [66, 297], r: 180 }, { t: .4, at: [61, 297], r: 180 }, { t: .55, at: [57, 297], r: 180 }, { t: .72, at: [92, 340], r: 200 }, { t: 1, at: [138.4, 464.6], r: 320, k: .636 }],
      ghost: { bag: { origin: [62, 204], dur: 900, k: [[0, 'none'], [.6, 'scale(.55,.72)', .9], [1, 'scale(.45,.63)', 0]] } },
      parts: { stream: { origin: [62, 268], dur: 900, k: [[0, 'scaleY(0)'], [.3, 'none'], [1, 'none']] },
        heap: { origin: [62, 470], dur: 1100, k: [[0, 'scaleY(0)', 0], [.25, 'scaleY(.15)', 1], [1, 'none']] },
        bkey: { origin: [62, 446], dur: 1100, ease: 'linear', k: [[0, 'translateY(-170px)', 0], [.3, 'translateY(-170px)', 1], [.62, 'none'], [.74, 'translateY(-5px)'], [.84, 'none'], [1, 'none']] },
        scissorsDown: { origin: [132, 470], dur: 1080, k: [[0, 'none', 0], [.97, 'none', 0], [1, 'none', 1]] } },
    },
  };
  // one way for everything a hand or a lock opens (a drawer, a lid, a little door, a sheet pulled off): the open drawing's
  // part comes from where, and as, it was shut. slide: out toward you; hinge: up or down on its hinge, the open part
  // growing out of the hinge line; move: from where it was to where it now lies; shut: the old part folding to its hinge
  const ease = 'cubic-bezier(.3,0,.2,1)';
  const slide = (origin, from = 'translateY(-30px) scaleY(.4)', dur = 620, delay = 0) => ({ origin, dur, delay, ease, k: [[0, from], [.8, 'translateY(1px)'], [1, 'none']] });
  const hinge = (origin, dur = 600, delay = 0, creak = false) => ({ origin, dur, delay, ease, k: creak ? [[0, 'scaleY(.04)'], [.3, 'scaleY(.24)'], [.45, 'scaleY(.22)'], [.85, 'scaleY(1.04)'], [1, 'none']] : [[0, 'scaleY(.04)'], [.75, 'scaleY(1.05)'], [1, 'none']] });
  const shut = (origin, dur = 260) => ({ origin, dur, ease: 'ease-in', k: [[0, 'none', 1], [.9, 'scaleY(.06)', 1], [1, 'scaleY(.04)', 0]] });
  const move = (origin, from, dur = 720) => ({ origin, dur, ease: 'cubic-bezier(.4,0,.3,1)', k: [[0, from], [.85, 'translateY(2px)'], [1, 'none']] });
  const OPENS = {
    // wound, the clock whirs round from twelve to where it stops, a quarter past nine: the minute hand nine and a quarter
    // times round, the hour hand on to nine, slowing as it stops
    inn: { wind: { old: true, parts: { minHand: { origin: [180, 190], dur: 1900, ease: 'cubic-bezier(.4,0,.25,1)', k: [[0, 'rotate(-3330deg)'], [1, 'none']] }, hourHand: { origin: [180, 190], dur: 1900, ease: 'cubic-bezier(.4,0,.25,1)', k: [[0, 'rotate(-277.5deg)'], [1, 'none']] } } },
      cushion: { parts: { cushionDown: move([108, 508], 'translate(41px,-146px) rotate(-6deg)', 760) } },
      caddy: { ghost: { caddyShut: shut([180, 186]) }, parts: { caddyLid: hinge([180, 186], 520, 60) } } },
    attic: { sheet: { ghost: { sheetOn: { origin: [180, 336], dur: 640, ease: 'ease-in', k: [[0, 'none', 1], [.55, 'translateY(110px) scaleY(.55)', 1], [1, 'translateY(196px) scaleY(.1)', 0]] } },
        parts: { sheetHeap: { origin: [180, 532], dur: 800, ease, k: [[0, 'scaleY(0)', 0], [.5, 'scaleY(0)', 0], [.62, 'scaleY(.3)', 1], [.85, 'scaleY(1.08)'], [1, 'none']] } } },
      padlock: { parts: { shackle: move([180, 170], 'translateY(30px)', 380) } } },
    train: { pillow: { parts: { pillowAside: { origin: [284, 375], dur: 760, ease, k: [[0, 'translate(-202px,0)'], [.35, 'translate(-130px,-24px) rotate(-5deg)'], [.75, 'translate(-12px,-8px) rotate(2deg)'], [.9, 'translateY(1px)'], [1, 'none']] } } },
      tray: { ghost: { trayUp: shut([180, 338], 300) }, parts: { trayDown: hinge([180, 338], 420, 260), bitRoll: { origin: [180, 345], dur: 1000, ease, k: [[0, 'translateX(-26px)', 0], [.62, 'translateX(-26px)', 0], [.7, 'translateX(-22px)', 1], [1, 'none', 1]] } } },
      caseDial: { parts: { caseLid: { origin: [180, 190], dur: 720, ease, k: [[0, 'scaleY(3.33)'], [.14, 'scaleY(3.33)'], [.85, 'scaleY(.95)'], [1, 'none']] } } },
      steam: { parts: { water: { origin: [188, 285], dur: 1500, ease: 'linear', k: [[0, 'scaleY(0)', 1], [.1, 'none', 1], [.75, 'none', 1], [1, 'none', 0]] }, fog: { origin: [180, 196], dur: 2000, ease: 'ease-in-out', k: [[0, 'none', 0], [.35, 'none', 0], [1, 'none', 1]] } } } },
    lampshop: { till: { parts: { tillOut: { origin: [180, 470], dur: 360, ease: 'cubic-bezier(.2,.9,.3,1.2)', k: [[0, 'translateY(-46px) scaleY(.3)'], [.7, 'translateY(4px)'], [1, 'none']] } } } },
    theatre: { drawer: { parts: { drawerOut: { origin: [290, 340], dur: 820, ease, k: [[0, 'translateY(-30px) scaleY(.4)'], [.3, 'translateY(-24px) scaleY(.5)'], [.42, 'translateY(-24px) scaleY(.5)'], [.9, 'translateY(1px)'], [1, 'none']] } } } },
    post: { sack: { ghost: { sackUp: { origin: [104, 512], dur: 520, ease: 'ease-in', k: [[0, 'none', 1], [.85, 'rotate(-62deg)', 1], [1, 'rotate(-80deg)', 0]] } },
        parts: { sackDown: { origin: [80, 512], dur: 560, k: [[0, 'none', 0], [.8, 'none', 0], [.9, 'none', 1], [1, 'none', 1]] }, letters: { origin: [132, 500], dur: 900, delay: 360, ease, k: [[0, 'translate(-26px,-6px) scale(.4)', 0], [.2, 'translate(-22px,-4px) scale(.5)', 1], [1, 'none', 1]] } } },
      safe: { ghost: { safeShut: shut([180, 548], 240) }, parts: { safeDoor: hinge([180, 548], 420, 120) } } },
    lighthouse: { chest: { ghost: { chestShut: shut([180, 220], 260) }, parts: { chestLid: hinge([180, 220], 1100, 120, true) } } },
    compass: { lidDial: { ghost: { latch: { origin: [180, 176], dur: 260, ease: 'ease-in', k: [[0, 'none', 1], [.85, 'translateY(-14px) scaleY(.5)', 1], [1, 'translateY(-14px) scaleY(.5)', 0]] }, lidShut: { origin: [180, 0], dur: 520, delay: 200, ease: 'ease-in', k: [[0, 'none', 1], [.9, 'scaleY(.04)', 1], [1, 'scaleY(.02)', 0]] } }, parts: { lidUp: { origin: [180, 118], dur: 760, delay: 200, ease, k: [[0, 'scaleY(.02)', 0], [.4, 'scaleY(.02)', 0], [.42, 'scaleY(.05)', 1], [.85, 'scaleY(1.04)', 1], [1, 'none', 1]] }, boxLid: hinge([180, 150], 760, 200) } } },
    hive: { lidDial: { ghost: { latch: { origin: [180, 176], dur: 260, ease: 'ease-in', k: [[0, 'none', 1], [.85, 'translateY(-14px) scaleY(.5)', 1], [1, 'translateY(-14px) scaleY(.5)', 0]] }, lidShut: { origin: [180, 0], dur: 520, delay: 200, ease: 'ease-in', k: [[0, 'none', 1], [.9, 'scaleY(.04)', 1], [1, 'scaleY(.02)', 0]] } }, parts: { lidUp: { origin: [180, 118], dur: 760, delay: 200, ease, k: [[0, 'scaleY(.02)', 0], [.4, 'scaleY(.02)', 0], [.42, 'scaleY(.05)', 1], [.85, 'scaleY(1.04)', 1], [1, 'none', 1]] }, boxLid: hinge([180, 150], 760, 200) } } },
    clocks: { drawer: { parts: { drawerIn: slide([180, 214], 'scaleY(.1)', 640) } } },
    observatory: { case: { parts: { caseLid: hinge([180, 176], 700, 60) } },
      // the arms go round on their tilted circles, then the sun rises: worked out from the drawing's own arms (js/scenes.js)
      ...(typeof Scenes !== 'undefined' && Scenes.orreryParts ? { orrery: { parts: Scenes.orreryParts() } } : {}) },
  };
  for (const [lv, steps] of Object.entries(OPENS)) for (const [id, a] of Object.entries(steps)) { if (A[lv] && A[lv][id]) throw new Error('two movements for ' + lv + ' ' + id); (A[lv] = A[lv] || {})[id] = a; }
  return { of:(level, step) => (A[level] || {})[step] || null, ALL: A };
})();
if (typeof module !== 'undefined') module.exports = Actions;
