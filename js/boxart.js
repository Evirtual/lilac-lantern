// Lilac Lantern: the puzzle boxes drawn for Box3D: each face flat on, as it is when it faces you, in the view's own units
// (the face is RECT, x 50..310, y 226..472), so what you tap on a face is where it always was. st: { done: {step: true} }.
const BoxArt = (() => {
  const { R, P, C, E, L: Ln, T, shadow, glow, moon, starPath } = Art;
  const [X, Y, W, H] = [50, 226, 260, 246];
  const done = (st, id) => !!st.done[id];
  // the light catches a raised edge on its top and left, and leaves a dark line on its bottom and right
  const bevel = (x, y, w, h, lit = .22, dark = .45, t = 2) => R(x, y, w, t, '#fff', `opacity="${lit}"`) + R(x, y, t, h, '#fff', `opacity="${lit * .7}"`) + R(x, y + h - t, w, t, '#000', `opacity="${dark}"`) + R(x + w - t, y, t, h, '#000', `opacity="${dark * .8}"`);
  // a hole cut into the face: dark, its upper and left walls in shade, its lower lip catching light
  const hole = (x, y, w, h, rx = 3) => R(x, y, w, h, '#05030a', `rx="${rx}"`) + R(x, y, w, h * .45, '#000', `rx="${rx}" opacity=".6"`) + R(x, y + h - 1.6, w, 1.6, '#fff', 'opacity=".14"');
  const screw = (x, y, r = 2.6, a = 30) => C(x, y, r + .8, '#000', 'opacity=".35"') + C(x, y, r, 'url(#gBrassRim)') + Ln(x - r * .8 * Math.cos(a * Math.PI / 180), y - r * .8 * Math.sin(a * Math.PI / 180), x + r * .8 * Math.cos(a * Math.PI / 180), y + r * .8 * Math.sin(a * Math.PI / 180), '#4a3008', .9);

  // ---------------------------------------------------------------- THE MOON BOX: night lacquer, gold inlay, brass
  const mb = {};
  // every side: lacquer with its grain, a sunk panel framed by a gold bead, brass corner guards screwed on, a shadow
  // under the lid's overhang at the top
  const mbSide = (st, inner, seed = 1) => {
    let s = R(X, Y, W, H, 'url(#gLacquer)') + R(X, Y, W, H, '#000', 'filter="url(#fGrain)" opacity=".9"');
    // the sunk panel: a step down from the frame, its shaded upper edge and lit lower one
    s += R(X + 16, Y + 18, W - 32, H - 40, '#120b26') + R(X + 16, Y + 18, W - 32, H - 40, 'url(#gLacquer)', 'opacity=".7"')
      + R(X + 16, Y + 18, W - 32, 4, '#000', 'opacity=".45"') + R(X + 16, Y + 18, 3, H - 40, '#000', 'opacity=".3"') + R(X + 16, Y + H - 25, W - 32, 2, '#fff', 'opacity=".08"')
      + R(X + 13, Y + 15, W - 26, H - 34, 'none', 'rx="2" stroke="url(#gGold)" stroke-width="2.4"')
      + R(X + 20, Y + 22, W - 40, H - 48, 'none', 'rx="1" stroke="#d6a94a" stroke-opacity=".3" stroke-width="1"');
    // a little gold moon at the middle of each side of the frame, phases going round
    const ph = ['new', 'crescent', 'half', 'full'];
    for (const [x, y, i] of [[X + W / 2, Y + 15, 0], [X + W - 13, Y + H / 2 - 8, 1], [X + W / 2, Y + H - 19, 2], [X + 13, Y + H / 2 - 8, 3]]) s += C(x, y, 6.4, '#1a1032') + moon(ph[(i + seed) % 4], x, y, 4.8, '#e8c86a', '#2a1a48') + C(x, y, 6.4, 'none', 'stroke="url(#gGold)" stroke-width="1.4"');
    // gold stars in the lacquer, each side its own
    for (let i = 0; i < 9; i++) { const x = X + 26 + ((i * 97 + seed * 41) % (W - 52)), y = Y + 30 + ((i * 61 + seed * 29) % (H - 70)); s += C(x, y, (i % 3) * .5 + .8, '#f3d68a', `opacity="${.45 + (i % 2) * .3}"`); }
    // the lacquer's gloss: the candle's light lies on it as a soft band, nearer the lit edge
    s += R(X, Y, W, H, 'url(#bxGloss)');
    s += inner;
    // the lid's overhang casts a band of shade across the top
    s += R(X, Y, W, 10, '#000', 'opacity=".5"') + R(X, Y + 10, W, 8, '#000', 'opacity=".18"');
    // brass corner guards, folded round the edge: on each side, the half that shows, with two screws
    for (const [cx, cy, sx, sy] of [[X, Y + 10, 1, 1], [X + W, Y + 10, -1, 1], [X, Y + H, 1, -1], [X + W, Y + H, -1, -1]]) {
      const d = `M${cx} ${cy}h${sx * 30}l${-sx * 6} ${sy * 7}h${-sx * 17}v${sy * 17}l${-sx * 7} ${sy * 6}z`;
      s += P(d, '#000', `opacity=".35" transform="translate(${sx} ${sy * 1.6})"`) + P(d, 'url(#gBrassBody)') + P(d, 'none', 'stroke="#5a3e10" stroke-width="1"') + screw(cx + sx * 9, cy + sy * 9, 2.2, 20 + seed * 30);
    }
    // the edges of the box: the near corner posts, a lit edge on the candle's side, a dark one on the far side
    s += R(X, Y, 3, H, '#fff', 'opacity=".1"') + R(X + W - 3, Y, 3, H, '#000', 'opacity=".35"');
    return s;
  };
  mb.front = st => {
    const glass = done(st, 'eye');
    // the eye: a brass bezel standing proud of the face, a deep round hole in it; with the lens in, four moons in the glass
    let s = shadow(184, 304, 56, 56, .55) + C(180, 296, 54, '#3a2508') + C(180, 296, 52, 'url(#gBrassRim)') + C(180, 296, 52, 'none', 'stroke="#fff" stroke-opacity=".25" stroke-width="1.2"')
      + C(180, 296, 46, '#5a3e10') + C(180, 296, 44.5, '#120a02');
    if (glass) s += C(180, 296, 44, '#1e3a8a') + st.shown.map((m, i) => moon(m, 147 + i * 22, 296, 9, '#f4ecd0', '#0a1034')).join('') + C(180, 296, 44, 'url(#gGlass)') + P('M146 282a38 38 0 0 1 28-22', 'none', 'stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"');
    else s += C(180, 296, 44, '#020104') + C(180, 290, 38, '#000', 'opacity=".9"') + C(180, 300, 30, '#0a0618') + P('M140 304a40 40 0 0 0 80 0', 'none', 'stroke="#fff" stroke-opacity=".08" stroke-width="2"');   // looking into it: deep, only its far lip catches a little light
    for (let a = 0; a < 360; a += 45) { const r = a * Math.PI / 180; s += screw(180 + 49 * Math.cos(r), 296 + 49 * Math.sin(r), 1.6, a); }
    // the moon bar: a brass plate screwed on, four moons in round wells
    s += shadow(182, 424, 80, 6, .6) + R(104, 362, 152, 60, '#3a2508', 'rx="11"') + R(106, 364, 148, 56, 'url(#gBrassBody)', 'rx="10"') + bevel(106, 364, 148, 56, .3, .4)
      + ['new', 'crescent', 'half', 'full'].map((m, i) => { const x = 128 + i * 35; return C(x, 393, 14, '#1a1004') + C(x, 394, 12.5, '#2a1a04') + moon(m, x, 393, 10, '#f3d68a', '#120c02') + C(x, 391, 10, 'url(#gDome)', 'opacity=".35"'); }).join('')
      + screw(113, 371, 1.8) + screw(247, 371, 1.8) + screw(113, 413, 1.8) + screw(247, 413, 1.8)
      + (st.phasesDots || '');
    return mbSide(st, s, 1);
  };
  mb.right = st => {
    const cs = [[112, 276], [146, 258], [182, 270], [214, 252], [248, 284]];
    let s = cs.slice(1).map(([x, y], i) => Ln(cs[i][0], cs[i][1], x, y, '#d6a94a', 1, 'stroke-opacity=".5"')).join('')
      + cs.map(([x, y], i) => starPath(x, y, i % 2 ? 4.4 : 6, 2.2, 5, 0) + C(x, y, 1, '#fff', 'opacity=".6"')).join('');
    // the drawer's opening: its frame of brass, and the dark behind the drawer once it is out
    s += R(110, 332, 140, 64, 'url(#gGold)', 'rx="4"') + hole(114, 336, 132, 56, 2);
    return mbSide(st, s, 2);
  };
  mb.back = st => {
    const poked = done(st, 'poke');
    // a brass rosette with a pinhole in its heart
    let s = shadow(182, 280, 24, 24, .5) + C(180, 276, 22, 'url(#gBrassRim)') + C(180, 276, 22, 'none', 'stroke="#5a3e10" stroke-width="1"')
      + [0, 60, 120, 180, 240, 300].map(a => { const x = 180 + 24 * Math.cos(a * Math.PI / 180), y = 276 + 24 * Math.sin(a * Math.PI / 180); return E(x, y, 7, 4.4, 'url(#gGold)', `transform="rotate(${a} ${x} ${y})"`); }).join('')
      + C(180, 276, 8, '#5a3e10') + C(180, 276, 3.2, '#000') + C(180, 277.4, 2, '#000') + (poked ? C(180, 276, 4.4, '#e8c86a') + C(178.8, 274.8, 1.4, '#fff', 'opacity=".7"') : '');
    s += T(180, 330, 11, '#d6a94a', 'BY MOONLIGHT ONLY', 'letter-spacing="2.6" font-family="Georgia,serif" opacity=".8"');
    // the keyhole plate: a crescent cut through brass, with the slot for the key's bit under it, both deep
    s += shadow(182, 440, 30, 5, .55) + R(154, 370, 52, 68, '#3a2508', 'rx="9"') + R(156, 372, 48, 64, 'url(#gBrassBody)', 'rx="8"') + bevel(156, 372, 48, 64, .3, .4)
      + P('M191 384A14 14 0 1 0 191 412A17 17 0 0 1 191 384z', '#020104') + R(174.5, 404, 5, 20, '#020104', 'rx="1.5"')
      + P('M191 384A14 14 0 1 0 191 412', 'none', 'stroke="#fff" stroke-opacity=".25" stroke-width="1"') + screw(162, 378, 1.6) + screw(198, 378, 1.6) + screw(162, 430, 1.6) + screw(198, 430, 1.6);
    return mbSide(st, s, 3);
  };
  mb.left = st => {
    // the slide's track: gold rails top and bottom, the hollow behind it, and the slit at the right it slides into
    let s = R(106, 254, 148, 7, 'url(#gGold)', 'rx="2"') + R(106, 391, 148, 7, 'url(#gGold)', 'rx="2"')
      + R(112, 261, 136, 130, '#06040c') + R(112, 261, 136, 30, '#000', 'opacity=".6"') + R(112, 261, 8, 130, '#000', 'opacity=".5"')
      + R(118, 378, 124, 10, '#2a1a3a') + R(118, 378, 124, 2, '#fff', 'opacity=".12"')   // a little ledge at the bottom of the hollow
      + (done(st, 'pin') ? '' : shadow(180, 380, 36, 2.4, .7) + Ln(146, 376, 212, 374, '#d6a94a', 2.6) + C(214, 374, 4, '#e8c86a') + C(146, 376, 1.6, '#fff', 'opacity=".6"'))
      + R(248, 258, 5, 138, '#020104') + R(253, 258, 1.2, 138, '#fff', 'opacity=".12"');
    return mbSide(st, s, 4);
  };
  // the lid, from above: its own frame and panel, a crescent of gold in the middle, the front edge at the bottom
  const LO = 5, LW = W + 2 * LO, LD = 260 + 2 * LO;
  mb.top = st => {
    let s = R(0, 0, LW, LD, 'url(#gLacquerTop)') + R(0, 0, LW, LD, '#000', 'filter="url(#fGrain)" opacity=".8"')
      + R(18, 18, LW - 36, LD - 36, 'none', 'rx="3" stroke="url(#gGold)" stroke-width="3"') + R(26, 26, LW - 52, LD - 52, 'none', 'rx="2" stroke="#d6a94a" stroke-opacity=".35" stroke-width="1.2"')
      + moon('crescent', LW / 2, LD / 2, 34, '#e8c86a', 'transparent') + C(LW / 2 - 9, LD / 2 - 12, 3, '#fff', 'opacity=".25"');
    for (let i = 0; i < 22; i++) { const x = 34 + (i * 71) % (LW - 68), y = 34 + (i * 113) % (LD - 68); if (Math.hypot(x - LW / 2, y - LD / 2) > 92) s += C(x, y, (i % 3) * .5 + .7, '#f3d68a', 'opacity=".6"'); }
    // the moon's month round the crescent, inlaid in mother-of-pearl: new, waxing, half, gibbous, full and back (mirrored)
    const ph = ['new', 'crescent', 'half', 'full', 'full', 'half', 'crescent', 'new'];
    ph.forEach((k, i) => { const a = (i / 8) * 2 * Math.PI - Math.PI / 2, x = LW / 2 + 66 * Math.cos(a), y = LD / 2 + 66 * Math.sin(a), m = i > 4 ? ` transform="translate(${(2 * x).toFixed(1)} 0) scale(-1 1)"` : '';
      s += C(x, y + .8, 9.4, '#000', 'opacity=".4"') + C(x, y, 9.4, '#1a1032') + `<g${m}>` + moon(k, x, y, 7.6, 'url(#mbPearl)', '#22163e') + '</g>' + C(x, y, 9.4, 'none', 'stroke="#d6a94a" stroke-opacity=".7" stroke-width="1"'); });
    // gold clouds drifting in the corners
    const cloud = (x, y, sc, fl) => `<g transform="translate(${x} ${y}) scale(${fl * sc} ${sc})">` + P('M-18 4a6 6 0 0 1 6-8a8 8 0 0 1 14-4a7 7 0 0 1 12 4a5 5 0 0 1 4 8z', '#d6a94a', 'opacity=".22"')
      + P('M-18 4a6 6 0 0 1 6-8a8 8 0 0 1 14-4a7 7 0 0 1 12 4a5 5 0 0 1 4 8z', 'none', 'stroke="#e8c86a" stroke-opacity=".7" stroke-width="1"') + P('M2 -4a3 3 0 1 1 3 3', 'none', 'stroke="#e8c86a" stroke-opacity=".7" stroke-width="1"') + '</g>';
    s += cloud(62, 56, 1.3, 1) + cloud(LW - 62, 60, 1.1, -1) + cloud(66, LD - 58, 1.1, 1) + cloud(LW - 64, LD - 56, 1.3, -1);
    // the candle's light falls across it from the left
    return s + R(0, 0, LW, LD, 'url(#bxTopLight)') + R(0, LD - 3, LW, 3, '#fff', 'opacity=".2"');
  };
  mb.under = st => { let s = R(0, 0, LW, LD, '#120a22') + R(10, 10, LW - 20, LD - 20, 'url(#gLacquerTop)', 'opacity=".8"');
    for (let i = 0; i < 26; i++) s += C(24 + (i * 47) % (LW - 48), 24 + (i * 31) % (LD - 48), (i % 3) * .6 + .7, '#f3d68a', 'opacity=".7"');
    return s + moon('crescent', LW * .72, LD * .3, 18, '#e8c86a', 'transparent') + R(0, 0, LW, LD, '#000', 'opacity=".25"'); };
  mb.lidEdge = (i, st) => R(0, 0, LW, 12, 'url(#gLacquerSide)') + R(0, 0, LW, 2, '#fff', 'opacity=".25"') + R(0, 7, LW, 2.4, 'url(#gGold)') + R(0, 10.5, LW, 1.5, '#000', 'opacity=".5"');
  // the plinth: a brass moulding round the foot of the box, its lit rounded top, a dark cove, then the flat band
  mb.plinthEdge = (i, st) => R(0, 0, W + 8, 14, 'url(#gBrassBody)') + R(0, 0, W + 8, 3, '#ffe39a', 'opacity=".55"') + R(0, 3, W + 8, 2, '#3a2508', 'opacity=".7"') + R(0, 5, W + 8, 1, '#fff', 'opacity=".25"') + R(0, 12, W + 8, 2, '#000', 'opacity=".55"');
  // inside: the velvet, the card and the key in its groove, as the close-up under the lid shows them (its floor, 264 x 192 seen
  // at a slant, is this one's 260 x 260: what lies on it is stretched back to front to match)
  const mbFloor = s => `<g transform="scale(.985 1.354) translate(-48 -252)">${s}</g>`, geo = 'font-family="Georgia,serif" font-style="italic" font-weight="400"';
  mb.inside = st => R(0, 0, W, 260, '#0a0614') + R(10, 10, W - 20, 240, 'url(#gVelvet)', 'filter="url(#fCloth)"') + R(10, 10, W - 20, 30, '#000', 'opacity=".5"')
    + mbFloor('<g transform="rotate(-3 180 316)">' + R(105, 274, 150, 84, '#f1e6cc', 'rx="2"') + R(105, 274, 150, 84, '#000', 'filter="url(#fGrain)" opacity=".6"')
      + T(180, 304, 13.5, '#4a3020', 'Three feet stand firm.', geo) + T(180, 330, 13.5, '#4a3020', 'One turns.', geo) + '</g>'
      + '<g transform="translate(184 409) rotate(30) scale(2.75) translate(-24 -24)"><g transform="rotate(-30 24 24)">' + P('M3.4 20.9h37.9v5.4h-1.2v4.6h-4.9v-4.6h-1.2v6.2h-4.9v-6.2H3.4z', '#12040c') + '</g></g>'
      + (done(st, 'shaft') ? '' : `<g transform="translate(184 409) rotate(30) scale(2.75) translate(-24 -24)">${Art.icon('shaft').replace(/<\/?svg[^>]*>/g, '')}</g>`));
  mb.lidOpen = st => done(st, 'phases') ? 1 : 0;
  // brass plates bent round the corners, down to the cloth (the table under the box at 158), as on the other boxes: three stand
  // firm; the front right one turns, swung aside on a pin at the far end of its half on the right face, out to the right. It
  // stays on its pin and still stands on the cloth; the box stands on the other three. Behind it, under the box's corner, a
  // little brass cup with a hollow in it, where the crescent lay
  mb.feet = {
    floor: 158, plate: { drop: 35 },
    swing: st => done(st, 'foot') ? { pin: [131.2, 73.2], a: 40, key: 'mbFoot' } : null,   // 40: far enough to show the hollow, its corner still on the box's
  };
  // the cup under the corner, facing you from every side as a ball does (its middle on the box's corner, a hair in; clear of the cloth)
  mb.cup = st => '<svg viewBox="-20 -20 40 40">' + R(-15, -20, 30, 33, 'url(#gBrassBody)', 'rx="4" stroke="#3a2508" stroke-width="1.3"') + R(-15, -20, 30, 4, '#000', 'opacity=".45"') + R(-13, 9, 26, 2.4, '#000', 'opacity=".35"')
    + E(0, -2, 10.5, 9.5, '#140a02', 'stroke="#3a2508" stroke-width="1.4"') + P('M-9 -5A10 9 0 0 1 9 -5', 'none', 'stroke="#000" stroke-opacity=".7" stroke-width="3"') + E(-8, -14, 4, 1.4, '#fff', 'opacity=".35"')
    + (done(st, 'bow') ? '' : '<g transform="translate(-15 -16)">' + P('M17 8A7.5 7.5 0 1 0 21.5 19.5A9 9 0 0 1 17 8z', 'url(#gGold)', 'stroke="#6a4a10" stroke-width=".8"') + '</g>') + '</svg>';
  mb.parts = st => [
    { kind: 'drawer', face: 'right', rect: [114, 336, 132, 56], depth: 92, out: done(st, 'drawer') ? .94 : 0,
      front: R(0, 0, 132, 56, 'url(#gLacquerSide)', 'rx="2"') + bevel(0, 0, 132, 56, .18, .5) + C(66, 28, 7.4, '#3a2508') + C(66, 28, 6.4, 'url(#gBrassRim)') + C(64, 26, 2, '#fff', 'opacity=".5"'),
      floor: R(0, 0, 122, 92, '#3a1a2a') + R(0, 0, 122, 92, '#000', 'filter="url(#fCloth)" opacity=".5"') + R(0, 0, 122, 24, '#000', 'opacity=".55"')
        + (done(st, 'lens') ? '' : E(61, 66, 26, 20, '#000', 'opacity=".5" filter="url(#fSoft)"') + E(61, 62, 24, 18, '#1e3a8a') + E(61, 62, 24, 18, 'url(#gGlass)') + E(61, 62, 24, 18, 'none', 'stroke="#c99a3e" stroke-width="2.4"') + E(53, 56, 8, 3, '#fff', 'opacity=".55"')),
      wall: R(0, 0, 92, 10, '#2a1a48') + R(0, 0, 92, 1.4, '#fff', 'opacity=".25"'), floorY: 10, top: 2 },
    { kind: 'slide', face: 'left', rect: [112, 261, 136, 130], out: done(st, 'slide') ? .91 : 0,
      front: R(0, 0, 136, 130, 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + bevel(0, 0, 136, 130, .2, .4) + moon('full', 68, 65, 22, '#e8dcb8', '#000') + R(124, 50, 5, 30, '#3a2410', 'rx="2"') },
  ];
  // inside the box, above its floor: lacquer walls going down, darker the deeper, a gold lip along the top
  mb.innerWall = (i, st) => R(0, 0, i ? 260 : W, 40, '#1e1236') + R(0, 0, i ? 260 : W, 40, 'url(#bxDeepIn)') + R(0, 0, i ? 260 : W, 3, 'url(#gGold)');
  mb.defs = '<linearGradient id="bxGloss" x1="0" x2="1" y1="0" y2=".3"><stop offset="0" stop-color="#ffd9a0" stop-opacity="0"/><stop offset=".18" stop-color="#ffd9a0" stop-opacity=".13"/><stop offset=".34" stop-color="#ffd9a0" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient><linearGradient id="bxDeepIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></linearGradient><linearGradient id="bxTopLight" x1="0" x2="1"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".16"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>';
  // the room: the table, its velvet cloth, the candle to the left; the box's own shadow on the cloth
  mb.room = st => R(0, 0, 360, 640, '#0c0814') + glow(180, 280, 360, 'Warm', .25)
    + R(0, 404, 360, 236, 'url(#gWoodDk)', 'filter="url(#fWood)"') + R(0, 404, 360, 6, '#3a2010')
    + P('M10 448h340l10 192H0z', 'url(#gVelvet)', 'filter="url(#fCloth)"') + P('M10 448h340', 'none', 'stroke="#d6a94a" stroke-opacity=".4" stroke-width="2"')
    + shadow(200, 506, 176, 26, .75) + shadow(186, 492, 150, 10, .6);
  mb.light = () => glow(-60, 300, 420, 'Candle', .9) + Art.vignette(1.1);
  return { moonbox: mb };
})();
if (typeof module !== 'undefined') module.exports = BoxArt;
