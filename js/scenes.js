// Lilac Lantern: the pictures of every view, level by level. SVG text only, no DOM.
// Each view is a function of the run (what is done, what is lit) and returns its 360 x 640 picture.
// Tall on purpose: a phone shows all of it; a short or wide screen crops ceiling and floor, never what you tap.
// st: { run, L, beam: a light is on screen in the dark, thumb, pz: lock state }
const Scenes = (() => {
  const { W, H, R, P, C, E, L: Ln, T, shadow, glow, vignette, grain, room, wheels, pad, typed, progress, moon, clockFace, flame, boards } = Art;   // flame: the inn's candles
  const done = (st, id) => !!st.run.done[id];
  const lockOf = (st, id) => st.L.steps.find(s => s.id === id);
  const item = (id, x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s}) translate(-24 -24)">` + Art.icon(id).replace(/<\/?svg[^>]*>/g, '') + '</g>';
  const rug = (y, col = '#5a2228', edge = '#d6a94a') => P(`M50 ${y}h260l40 ${H - y}H10z`, col, 'filter="url(#fCloth)"') + P(`M62 ${y + 10}h236l30 ${H - y - 14}H32z`, 'none', `stroke="${edge}" stroke-opacity=".45" stroke-width="2"`);

  // ------------------------------------------------------------------ THE LANTERN INN
  // a wall sconce with a lit candle: the room's own light
  const sconce = (x, y) => R(x - 3, y, 6, 26, 'url(#gGold)', 'rx="2"') + E(x, y + 26, 12, 4, 'url(#gGold)') + R(x - 5, y - 22, 10, 22, '#f2e8d0', 'rx="2"') + flame(x, y - 28, 1.2) + glow(x, y - 26, 60, 'Candle', 1);
  const innLight = (x, y) => glow(x, y, 420, 'Warm', .55) + R(0, 0, W, H, '#140a04', 'opacity=".18" pointer-events="none"');

  const inn = {
    window(st) {
      const lit = done(st, 'pane');
      let s = room({ paper: 'url(#pStripe)' });
      // the window: night, rain, a far-off light
      s += R(84, 122, 166, 212, '#2a180c') + R(94, 132, 146, 192, 'url(#gNight)')
        + C(206, 170, 13, '#f4efd8') + C(211, 166, 12, '#16224a', 'opacity=".9"')
        + [[112, 150], [130, 176], [150, 142], [226, 214], [120, 210], [184, 196]].map(([x, y]) => C(x, y, .9, '#fff', 'opacity=".8"')).join('')
        + P('M94 286c20-14 40-18 62-10s40 4 58-6 20-4 26-2v56H94z', '#05081a') + C(132, 292, 3, '#ffcf7a') + glow(132, 292, 26, 'Candle', .9)
        + [...Array(16)].map((_, i) => { const x = 98 + (i * 37) % 140, y = 140 + (i * 53) % 150; return Ln(x, y, x - 3, y + 22, 'url(#gRain)', 1.2); }).join('')
        + R(94, 132, 146, 192, 'url(#gGlass)', 'opacity=".5"')
        + R(164, 132, 6, 192, '#2a180c') + R(94, 224, 146, 6, '#2a180c') + R(78, 330, 178, 12, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(78, 341, 178, 3, '#0007');
      // the letters scratched in the glass, once a flame is held to it
      if (lit) s += glow(150, 214, 90, 'Candle', .8) + '<g filter="url(#fChalk)">' + ['O', 'W', 'L'].map((c, i) => T(132 + i * 36, 190, 30, '#fff8e0', c, 'font-family="Georgia,serif" opacity=".85"')).join('') + '</g>';
      // curtains on a brass rod
      s += R(54, 110, 226, 5, 'url(#gGold)', 'rx="2"') + C(54, 112, 5, 'url(#gGold)') + C(280, 112, 5, 'url(#gGold)')
        + P('M58 114h34c-4 70 6 150-2 236H52c8-86-2-166 6-236z', 'url(#gCurt)', 'filter="url(#fCloth)"')
        + P('M242 114h34c6 70-4 150 4 236h-40c-6-86 4-166 2-236z', 'url(#gCurt)', 'filter="url(#fCloth)"');
      // the window seat: lid, panelled front
      s += shadow(146, 470, 110, 10, .6) + P('M48 376h188l8 28H40z', 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(40, 404, 204, 64, 'url(#gWood)', 'filter="url(#fWoodV)"')
        + [52, 116, 180].map(x => R(x, 414, 52, 44, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"')).join('') + R(40, 404, 204, 3, '#0006');
      if (!done(st, 'cushion')) s += P('M56 352c0-8 6-12 14-12h158c8 0 14 4 14 12v20c0 6-4 8-10 8H66c-6 0-10-2-10-8z', 'url(#gQuilt)', 'filter="url(#fCloth)"')
        + [100, 150, 200].map(x => C(x, 360, 2.4, '#2a1838')).join('') + P('M62 374h176', 'none', 'stroke="#2a1838" stroke-opacity=".6" stroke-width="3"');
      else if (!done(st, 'matches')) s += `<g transform="rotate(-6 163 396)">` + R(143, 388, 40, 18, '#c8402a', 'rx="2"') + R(143, 388, 40, 5, '#f2d24a') + R(146, 402, 34, 2, '#5a2a1a', 'opacity=".6"') + '</g>';
      // the writing desk and the tea caddy on it
      s += shadow(304, 470, 50, 8) + R(256, 316, 96, 12, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(262, 328, 84, 46, 'url(#gWood)', 'filter="url(#fWoodV)"')
        + R(270, 338, 68, 26, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"') + E(304, 351, 5, 3, 'url(#gGold)')
        + R(264, 374, 8, 94, 'url(#gWoodDk)') + R(336, 374, 8, 94, 'url(#gWoodDk)');
      s += shadow(300, 314, 36, 5) + R(268, 274, 64, 42, '#1e3a2a', 'rx="3"') + R(268, 274, 64, 42, '#000', 'rx="3" filter="url(#fGrain)"') + R(264, 266, 72, 10, '#2a4a36', 'rx="3"')
        + R(268, 274, 64, 3, 'url(#gGold)') + R(280, 284, 40, 22, 'url(#gGold)', 'rx="3"') + [289, 300, 311].map(x => R(x - 4, 287, 8, 16, '#2a1a04', 'rx="2"')).join('')
        + (done(st, 'caddy') ? P('M264 266l6-26h60l6 26z', '#2a4a36') : '');
      s += rug(520);
      // the cushion, knocked to the floor
      if (done(st, 'cushion')) s += '<g transform="rotate(8 104 508)">' + P('M30 498c0-8 6-12 14-12h122c8 0 14 4 14 12v14c0 6-4 8-10 8H40c-6 0-10-2-10-8z', 'url(#gQuilt)', 'filter="url(#fCloth)"') + '</g>';
      s += sconce(26, 200) + innLight(26, 180) + P('M94 324h146l60 316H40z', 'url(#gMoon)', 'filter="url(#fSoft)" style="mix-blend-mode:screen" pointer-events="none"');
      return s + vignette();
    },
    caddy(st) {
      const open = done(st, 'caddy');
      let s = R(0, 0, W, H, 'url(#gWood)', 'filter="url(#fWood)"') + R(0, 0, W, H, '#000', 'opacity=".3"');
      s += shadow(180, 520, 150, 22, .7);
      if (open) s += P('M60 214l18-100h204l18 100z', '#2a4a36') + P('M74 204l14-80h184l14 80z', '#0e2018') + R(60, 206, 240, 8, 'url(#gGold)');
      s += R(66, 214, 228, 290, '#1e3a2a', 'rx="8"') + R(66, 214, 228, 290, '#000', 'rx="8" filter="url(#fGrain)"') + R(66, 214, 228, 12, 'url(#gGold)')
        + R(66, 492, 228, 12, 'url(#gGold)') + R(80, 236, 200, 250, 'none', 'rx="6" stroke="#d6a94a" stroke-opacity=".5" stroke-width="2"');
      if (!open) s += R(56, 196, 248, 26, '#2a4a36', 'rx="6"') + R(56, 196, 248, 6, '#4a6a56', 'rx="3"') + R(56, 216, 248, 6, 'url(#gGold)');
      else {
        s += R(70, 190, 220, 30, '#06100c', 'rx="4"');
        if (!done(st, 'winder')) s += item('winder', 180, 220, 1.3, -12);
      }
      s += R(96, 262, 168, 156, 'url(#gBrassBody)', 'rx="14"') + R(96, 262, 168, 156, 'none', 'rx="14" stroke="#5a3e10" stroke-width="2"');
      s += wheels(lockOf(st, 'caddy').pz, st.pz, 180, 340, { w: 44, gap: 52 });
      s += T(180, 452, 13, '#d6a94a', 'FINE TEAS', 'letter-spacing="4" font-family="Georgia,serif"');
      return s + glow(-30, 120, 420, 'Warm', .6) + vignette(.9);
    },
    hearth(st) {
      const wound = done(st, 'wind'), [ch, cm] = wound ? st.L.clock : [0, 0];
      let s = room({ paper: 'url(#pStripe)' });
      // the chimney breast, the stone surround, the cold grate
      s += R(70, 92, 220, 362, 'url(#gWallCream)') + grain(70, 92, 220, 362) + R(70, 92, 8, 362, '#000', 'opacity=".25"') + R(282, 92, 8, 362, '#000', 'opacity=".25"');
      s += R(86, 262, 188, 208, 'url(#gStone)', 'filter="url(#fStone)"') + R(86, 262, 188, 208, 'url(#pBrick)', 'opacity=".7"')
        + P('M118 466V354c0-24 24-38 62-38s62 14 62 38v112z', '#0a0604') + P('M128 466V360c0-18 20-30 52-30s52 12 52 30v106z', '#140c08')
        + P('M122 460c10-26 30-36 58-36s48 10 58 36z', '#5a5450', 'filter="url(#fFuzz)"') + P('M140 460c8-14 22-20 40-20s32 6 40 20z', '#7a726c', 'filter="url(#fFuzz)" opacity=".7"')
        + [140, 160, 180, 200, 220].map(x => R(x - 2, 430, 4, 34, '#1a1a1a')).join('') + R(130, 428, 100, 5, '#2a2a2a');
      // the mantelpiece and what stands on it
      s += R(72, 248, 216, 16, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(72, 262, 216, 4, '#0007') + R(84, 264, 14, 22, 'url(#gWood)') + R(262, 264, 14, 22, 'url(#gWood)');
      s += shadow(180, 248, 40, 5) + P('M146 248v-70c0-24 14-34 34-34s34 10 34 34v70z', 'url(#gWood)', 'filter="url(#fWoodV)"') + R(140, 240, 80, 9, 'url(#gWoodLt)', 'rx="2"')
        + C(180, 190, 28, 'url(#gGold)') + clockFace(180, 190, 24, ch, cm) + (wound ? '' : C(188, 200, 2, '#1a0c04'));
      s += E(106, 246, 14, 4, 'url(#gGold)');
      if (!done(st, 'stub')) s += R(98, 216, 16, 30, '#f2e8d0', 'rx="2"') + P('M98 222c4 2 6-1 8 1s5 1 8-1', 'none', 'stroke="#d8c8a8" stroke-width="2"') + Ln(106, 216, 106, 210, '#2a2018', 1.4);
      s += E(254, 246, 12, 3, '#0006') + P('M244 246c-4-18 2-30 10-30s14 12 10 30z', 'url(#gVase)') + P('M250 218c0-6 8-6 8 0', 'none', 'stroke="#1f4a4c" stroke-width="3"');
      // the hanging lantern, with no oil in it
      s += Ln(50, 92, 50, 128, '#2a2420', 2) + P('M36 132h28l-4 8H40z', '#2e2a26') + R(38, 140, 24, 60, '#8fa4ae', 'rx="3" opacity=".25"')
        + P('M38 140v60M62 140v60M50 140v8', 'none', 'stroke="#2e2a26" stroke-width="2.4"') + R(34, 200, 32, 12, '#2e2a26', 'rx="3"') + R(38, 140, 24, 60, 'url(#gGlass)', 'rx="3"');
      // the fire irons
      s += shadow(306, 500, 22, 5) + E(306, 496, 16, 5, '#2a2a2a') + R(304, 340, 4, 156, '#3a3e44');
      if (!done(st, 'poker')) s += R(296, 318, 4, 176, '#2e3236') + P('M298 318c-8 0-10-10-2-12', 'none', 'stroke="#2e3236" stroke-width="3.5" stroke-linecap="round"') + R(294, 304, 8, 16, '#b68a3a', 'rx="3"');
      s += R(312, 330, 4, 164, '#2e3236') + R(310, 318, 8, 14, '#b68a3a', 'rx="3"') + P('M312 494l-6 8M316 494l6 8', 'none', 'stroke="#2e3236" stroke-width="3"');
      s += rug(520, '#2a3a5a') + innLight(-40, 220);
      return s + vignette();
    },
    door(st) {
      const out = done(st, 'out'), bolt = done(st, 'latch');
      let s = room({ paper: 'url(#pStripe)' });
      // a little sampler on the wall
      s += R(280, 140, 54, 66, 'url(#gGold)') + R(285, 145, 44, 56, '#ece0c4') + P('M296 186v-18l11-10 11 10v18z', 'none', 'stroke="#8a4a4a" stroke-width="2"') + R(303, 174, 8, 12, '#8a4a4a');
      // the door
      s += R(114, 108, 142, 364, '#2a1a10') + R(122, 116, 126, 354, 'url(#gWood)', 'filter="url(#fWoodV)"');
      for (const [x, y, w, h] of [[134, 130, 44, 118], [192, 130, 44, 118], [134, 268, 44, 186], [192, 268, 44, 186]]) s += R(x, y, w, h, 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + R(x, y, w, h, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"');
      if (out) s += R(122, 116, 126, 354, '#fff2d0') + glow(185, 300, 300, 'White', 1) + P('M122 116l50-12v380l-50-14z', 'url(#gWood)', 'filter="url(#fWoodV)"');
      else {
        // the brass push-button lock, and the keyhole under it
        s += shadow(220, 284, 26, 6) + R(198, 224, 44, 56, 'url(#gBrassBody)', 'rx="6"') + R(204, 230, 32, 10, '#1a1208', 'rx="2"');
        for (let i = 0; i < 9; i++) s += C(209 + (i % 3) * 11, 250 + Math.floor(i / 3) * 9, 3, '#efe6d0');
        if (!bolt) s += R(240, 238, 12, 6, '#8a9098');
        s += R(208, 294, 36, 52, 'url(#gGold)', 'rx="6"') + E(226, 310, 9, 9, 'url(#gBrassRim)') + C(226, 330, 3.4, '#1a0c04') + P('M224 330h4l1.4 9h-6.8z', '#1a0c04');
      }
      // the coat on its high peg, or on the floor
      s += R(18, 98, 100, 8, 'url(#gWoodLt)', 'rx="2"') + [40, 68, 96].map(x => C(x, 104, 4, 'url(#gGold)')).join('');
      if (!done(st, 'coatDown')) s += shadow(70, 330, 40, 8, .4) + P('M68 106l-6 10M68 106l8 10', 'none', 'stroke="#aab" stroke-width="2"')
        + P('M54 116c-18 30-24 120-24 218h76c0-98-6-188-24-218l-14-6z', 'url(#gCoat)', 'filter="url(#fCloth)"') + P('M60 116l8 54 8-54', 'none', 'stroke="#141a26" stroke-width="3"') + [170, 210, 250].map(y => C(72, y, 3, '#c8a050')).join('')
        + P('M42 250h28l-2 8H44z', '#1c2434');
      // the washstand
      s += shadow(308, 470, 40, 7) + R(274, 330, 70, 10, 'url(#gWoodLt)') + R(280, 340, 58, 34, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(280, 374, 6, 94, 'url(#gWoodDk)') + R(332, 374, 6, 94, 'url(#gWoodDk)')
        + E(309, 330, 30, 7, 'url(#gEnamel)') + P('M296 330c-6-30 2-46 12-48 2-6 10-6 12 0 10 2 16 18 10 48z', 'url(#gEnamel)') + P('M326 296c10 2 10 14 2 18', 'none', 'stroke="#a4a89e" stroke-width="3"');
      s += rug(520, '#3a2a4a');
      if (done(st, 'coatDown')) {
        s += '<g transform="rotate(-6 80 506)">' + P('M22 490c20-14 70-18 110-8 8 4 8 30-4 38-40 10-90 8-106-4-6-6-6-20 0-26z', 'url(#gCoat)', 'filter="url(#fCloth)"') + P('M54 494h50l-2 10H56z', '#1c2434') + '</g>';
        if (!done(st, 'doorKey')) s += item('doorKey', 84, 500, .8, -20);
      }
      s += innLight(360, 200);
      return s + vignette();
    },
    latch(st) {
      const solved = done(st, 'latch');
      let s = R(0, 0, W, H, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(40, 40, 280, 560, 'url(#gWoodLt)', 'filter="url(#fWoodV)" opacity=".5"') + R(40, 40, 280, 560, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="3"');
      s += shadow(180, 548, 130, 16, .7) + R(64, 100, 232, 450, 'url(#gBrassBody)', 'rx="22"') + R(64, 100, 232, 450, '#000', 'rx="22" filter="url(#fGrain)"')
        + R(64, 100, 232, 450, 'none', 'rx="22" stroke="#5a3e10" stroke-width="2"') + [[84, 120], [276, 120], [84, 530], [276, 530]].map(([x, y]) => C(x, y, 6, 'url(#gBrassRim)') + Ln(x - 4, y, x + 4, y, '#5a3e10', 1.5)).join('');
      s += R(96, 136, 168, 60, '#1a1208', 'rx="8"') + T(180, 167, 34, '#f4e8c8', typed(st.pz, 4), 'font-family="Georgia,serif" letter-spacing="2"');
      s += pad(118, 250, { face: 'url(#gEnamel)', rim: '#6a4a14', ink: '#3a2410', ok: '#2a6a2a', clear: '#8a2a1a', round: true });
      s += R(120, 496, 120, 18, '#1a1208', 'rx="9"') + R(solved ? 124 : 180, 499, 56, 12, solved ? '#5ab46a' : '#b84a3a', 'rx="6"');
      return s + glow(-20, 80, 420, 'Warm', .55) + vignette(.85);
    },
  };

  // ------------------------------------------------------------------ THE MOON BOX
  // the box on a velvet cloth, face on, its lid seen from above; the candle beside it is the only light
  function boxScene(st, face, inner) {
    let s = R(0, 0, W, H, '#0c0814') + glow(180, 280, 360, 'Warm', .25)
      + R(0, 404, W, 236, 'url(#gWoodDk)', 'filter="url(#fWood)"') + R(0, 404, W, 6, '#3a2010')
      + P('M10 448h340l10 192H0z', 'url(#gVelvet)', 'filter="url(#fCloth)"') + P('M10 448h340', 'none', 'stroke="#d6a94a" stroke-opacity=".4" stroke-width="2"');
    s += shadow(180, 500, 160, 22, .75);
    const foot = x => shadow(x, 504, 22, 5, .6) + E(x, 488, 20, 18, 'url(#gBrassRim)') + E(x, 482, 10, 6, '#fff', 'opacity=".25"');
    s += foot(82) + (face === 'front' && done(st, 'foot') ? '' : foot(278));
    // the lid, then the face
    s += P('M66 150h228l16 76H50z', 'url(#gLacquerTop)') + P('M66 150h228l16 76H50z', '#000', 'filter="url(#fGrain)"') + P('M78 158h204l11 60H67z', 'none', 'stroke="#d6a94a" stroke-opacity=".55" stroke-width="2"')
      + moon('crescent', 180, 188, 16, '#e8c86a', 'transparent');
    if (done(st, 'phases')) s += P('M52 222h256', 'none', 'stroke="#ffe39a" stroke-width="2" opacity=".8"') + glow(180, 222, 120, 'Warm', .5);
    s += R(50, 226, 260, 246, 'url(#gLacquer)') + R(50, 226, 260, 246, '#000', 'filter="url(#fGrain)"') + R(50, 226, 260, 8, 'url(#gGold)') + R(50, 464, 260, 8, 'url(#gGold)')
      + R(62, 242, 236, 214, 'none', 'stroke="#d6a94a" stroke-opacity=".5" stroke-width="2" rx="4"');
    // stars painted in gold
    for (const [x, y, r] of [[78, 262, 2], [284, 268, 1.6], [90, 436, 1.4], [272, 440, 2], [70, 350, 1.2], [292, 352, 1.4]]) s += C(x, y, r, '#f3d68a', 'opacity=".8"');
    s += inner;
    if (done(st, 'out')) s += glow(180, 470, 260, 'White', .9);
    return s + glow(-60, 300, 420, 'Candle', .9) + vignette(1.1);
  }
  const box = {
    front(st) {
      const glass = done(st, 'eye');
      let s = C(180, 296, 52, 'url(#gBrassRim)') + C(180, 296, 44, glass ? '#16205a' : '#05040a');
      if (glass) s += st.L.shown.map((k, i) => moon(k, 147 + i * 22, 296, 9, '#f4ecd0', '#0a1034')).join('') + C(180, 296, 44, 'url(#gGlass)') + glow(180, 296, 60, 'White', .25);
      else s += C(180, 296, 44, '#000', 'opacity=".6"') + P('M150 276a40 40 0 0 1 30-18', 'none', 'stroke="#fff" stroke-opacity=".12" stroke-width="3"');
      s += R(106, 364, 148, 56, 'url(#gBrassBody)', 'rx="10"') + ['new', 'crescent', 'half', 'full'].map((k, i) => C(128 + i * 35, 392, 13, '#2a1a04') + moon(k, 128 + i * 35, 392, 10, '#f3d68a', '#1a1208')).join('');
      if (done(st, 'foot')) s += '<g transform="translate(316 512) rotate(30)">' + E(0, 0, 20, 16, 'url(#gBrassRim)') + '</g>' + E(278, 492, 16, 6, '#0a0604')
        + (done(st, 'bow') ? '' : item('bow', 280, 528, .9, -20));
      return boxScene(st, 'front', s);
    },
    right(st) {
      const open = done(st, 'drawer');
      let s = [[120, 280], [240, 280], [180, 254]].map(([x, y]) => C(x, y, 3, '#f3d68a', 'opacity=".7"')).join('') + P('M118 300c20 14 104 14 124 0', 'none', 'stroke="#d6a94a" stroke-opacity=".45" stroke-width="2"');
      if (!open) s += R(114, 336, 132, 56, '#0e0a1a', 'rx="4"') + R(118, 340, 124, 48, 'url(#gLacquerSide)', 'rx="3"') + C(180, 364, 7, 'url(#gBrassRim)');
      else {
        s += R(114, 336, 132, 56, '#05040a', 'rx="4"') + P('M100 384h160l12 64H88z', '#1a1032') + P('M108 392h144l8 46H100z', '#3a1a2a', 'filter="url(#fCloth)"') + R(88, 440, 184, 18, 'url(#gLacquerSide)', 'rx="3"') + C(180, 449, 6, 'url(#gBrassRim)');
        if (!done(st, 'lens')) s += E(180, 412, 26, 10, '#1e3a8a') + E(180, 412, 26, 10, 'url(#gGlass)') + E(180, 412, 26, 10, 'none', 'stroke="#c99a3e" stroke-width="2"');
      }
      return boxScene(st, 'right', s);
    },
    back(st) {
      const poked = done(st, 'poke');
      let s = C(180, 276, 20, 'url(#gBrassRim)') + [0, 60, 120, 180, 240, 300].map(a => { const x = 180 + 22 * Math.cos(a * Math.PI / 180), y = 276 + 22 * Math.sin(a * Math.PI / 180); return E(x, y, 6, 4, '#d6a94a', `transform="rotate(${a} ${x} ${y})" opacity=".7"`); }).join('')
        + C(180, 276, 3, '#05040a') + (poked ? R(179, 252, 2, 22, '#e8c86a') : '');
      s += R(156, 372, 48, 64, 'url(#gBrassBody)', 'rx="8"') + P('M186 388a14 14 0 1 0 0 28a10 10 0 1 1 0-28z', '#05040a');
      s += T(180, 334, 12, '#d6a94a', 'BY MOONLIGHT ONLY', 'letter-spacing="2.5" font-family="Georgia,serif" opacity=".7"');
      return boxScene(st, 'back', s);
    },
    left(st) {
      const slid = done(st, 'slide');
      let s = '';
      if (slid) s += R(112, 262, 136, 130, '#05040a', 'rx="3"') + R(118, 268, 124, 118, '#140c26') + (done(st, 'pin') ? '' : Ln(146, 328, 214, 318, '#d6a94a', 2.6) + C(214, 318, 4, '#e8c86a'));
      s += `<g${slid ? ' transform="translate(0 -70)"' : ''}>` + R(112, 262, 136, 130, 'url(#gWoodLt)', 'rx="3" filter="url(#fWoodV)"') + R(112, 262, 136, 130, 'none', 'rx="3" stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"')
        + moon('full', 180, 327, 22, '#e8dcb8', '#000') + '</g>';
      return boxScene(st, 'left', s);
    },
    phases(st) {
      const pz = lockOf(st, 'phases').pz, solved = done(st, 'phases');
      let s = R(0, 0, W, H, 'url(#gLacquer)') + R(0, 0, W, H, '#000', 'filter="url(#fGrain)"');
      for (let i = 0; i < 40; i++) s += C((i * 89) % 360, (i * 157) % 640, (i % 3) * .6 + .6, '#f3d68a', 'opacity=".5"');
      s += shadow(180, 472, 160, 18, .7) + R(24, 200, 312, 260, 'url(#gBrassBody)', 'rx="26"') + R(24, 200, 312, 260, '#000', 'rx="26" filter="url(#fGrain)"') + R(24, 200, 312, 260, 'none', 'rx="26" stroke="#5a3e10" stroke-width="2"');
      s += progress(pz.answer.length, st.pz.v.length, solved, 180, 244);
      pz.keys.forEach((k, i) => {
        const x = 66 + i * 76, y = 352, d = solved || st.pz.v.includes(k) ? 4 : 0;
        s += `<g data-pz="${k}" class="pzk" role="button" aria-label="${k} moon">` + shadow(x, y + 30, 32, 8, .6) + C(x, y + d, 34, 'url(#gBrassRim)') + C(x, y + d, 27, '#2a1a04')
          + moon(k, x, y + d, 22, '#f4ecd0', '#141a30') + C(x, y + d, 27, 'url(#gDome)', 'opacity=".4"') + C(x, y, 36, 'transparent') + '</g>';
      });
      return s + glow(-40, 120, 420, 'Candle', .6) + vignette(.9);
    },
    inside(st) {
      let s = R(0, 0, W, H, '#0c0814') + P('M40 30h280l-12 110H52z', 'url(#gLacquerTop)') + P('M52 40h256l-10 90H62z', '#120a22');
      for (let i = 0; i < 18; i++) s += C(64 + (i * 47) % 230, 52 + (i * 31) % 70, (i % 3) * .6 + .7, '#f3d68a', 'opacity=".7"');
      s += moon('crescent', 260, 80, 14, '#e8c86a', 'transparent');
      s += R(36, 140, 288, 420, 'url(#gLacquer)', 'rx="6"') + R(52, 156, 256, 388, 'url(#gVelvet)', 'rx="4" filter="url(#fCloth)"') + R(52, 156, 256, 30, '#000', 'opacity=".4"');
      // the note, folded open
      s += shadow(184, 294, 80, 8, .5) + '<g transform="rotate(-3 180 246)">' + R(96, 196, 168, 100, '#f1e6cc', 'rx="2"') + R(96, 196, 168, 100, '#000', 'filter="url(#fGrain)"')
        + T(180, 230, 15, '#4a3020', 'Three feet stand firm.', 'font-family="Georgia,serif" font-style="italic" font-weight="400"') + T(180, 258, 15, '#4a3020', 'One turns.', 'font-family="Georgia,serif" font-style="italic" font-weight="400"') + '</g>';
      // the key's groove in the velvet
      s += R(110, 338, 140, 26, '#2a0a18', 'rx="10"');
      if (!done(st, 'shaft')) s += '<g transform="translate(180 351)">' + R(-56, -4, 92, 8, '#d6a94a', 'rx="2"') + R(18, 3, 8, 10, '#d6a94a') + R(30, 3, 6, 8, '#d6a94a') + R(-60, -8, 6, 16, '#8a6420', 'rx="2"') + '</g>';
      return s + glow(-60, 300, 460, 'Candle', .8) + vignette(1);
    },
  };

  // ------------------------------------------------------------------ LIGHTS OUT: shared bits for the four dark rooms
  // the rooms share one eye level: room() sends the floorboards to (180, 250), so the horizon outside a door is y 250 too
  const dkPt = ([x, y]) => `${Art.f(x)} ${Art.f(y)}`;
  const dkQuad = (pts, fill, ex = '') => P('M' + pts.map(dkPt).join('L') + 'z', fill, ex);
  // something hung on a wall: a soft shadow just below and right of it (not a floor shadow)
  const dkHung = (x, y, w, h, rx = 4, op = .4) => R(x + 3, y + 5, w, h, '#000', `rx="${rx}" opacity="${op}" filter="url(#fSoft)"`);
  const dkScrews = pts => pts.map(([x, y]) => C(x, y, 2.2, '#c0c6cc') + Ln(x - 1.4, y - 1.4, x + 1.4, y + 1.4, '#3a3e44', .8)).join('');
  // a cable run in a metal conduit, clipped to the wall, from the ceiling down to a box
  const dkConduit = (x, y0, y1) => { let s = R(x - 3.5, y0, 7, y1 - y0, '#4a4e54') + R(x - 2, y0, 2, y1 - y0, '#8a9098', 'opacity=".6"');
    for (let y = y0 + 22; y < y1 - 8; y += 46) s += R(x - 6, y, 12, 5, '#5a5e64', 'rx="1"') + C(x, y + 2.5, 1.2, '#2a2e32');
    return s; };
  // a door seen from inside, swung on its hinge: in toward the room (its free edge nearer, so taller), or out (further, shorter).
  // edge: the hinge x; y, h: the doorway; open: how far across the free edge ends (+ right, - left); k: its scale about the horizon
  const dkDoorQuad = (x, y, h, open, k) => { const fx = 180 + (x + open - 180) * k, ft = 250 + (y - 250) * k, fb = 250 + (y + h - 250) * k;
    return { at: (u, v) => [x + (fx - x) * u, y + h * v + ((ft + (fb - ft) * v) - (y + h * v)) * u], pts: [[x, y], [fx, ft], [fx, fb], [x, y + h]] }; };
  const dkPanel = (q, u0, v0, u1, v1, ex) => dkQuad([q.at(u0, v0), q.at(u1, v0), q.at(u1, v1), q.at(u0, v1)], 'none', ex);
  // the night outside a doorway, clipped to it. kind: street (the lamp shop), yard (the post office), alley (the theatre)
  const DK_STARS = [[14, 18], [52, 40], [88, 12], [130, 34], [170, 20], [212, 46], [250, 14], [290, 36], [330, 22], [30, 70], [110, 64], [196, 76], [276, 70], [342, 58], [70, 96], [232, 100], [150, 110], [312, 112]];
  function dkNight(x, y, w, h, kind, id) {
    let s = `<defs><clipPath id="dkc${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath></defs><g clip-path="url(#dkc${id})">`;
    s += R(x, y, w, h, 'url(#gSky)') + DK_STARS.map(([sx, sy], i) => C(sx, 100 + sy, i % 3 ? .9 : 1.4, '#f4efd8', `opacity="${.4 + (i % 4) * .15}"`)).join('');
    const gnd = y + h, cob = (y0, col) => { let c = R(x, y0, w, gnd - y0, col); for (let yy = y0 + 6, k = 6; yy < gnd; k *= 1.35, yy += k) c += Ln(x, yy, x + w, yy, '#000', 1, 'stroke-opacity=".22"'); return c + Art.boards(gnd, y0, 180, 250, 26, '#000', .16); };
    if (kind === 'street') {
      // the far pavement at 292; houses across the road, a lit window or two; a street lamp on the kerb
      s += moon('full', x + w * .78, y + 46, 11) + glow(x + w * .78, y + 46, 60, 'White', .35);
      s += R(x - 20, 150, w + 40, 142, '#2a2238') + R(x - 20, 150, w + 40, 142, 'url(#pBrick)', 'opacity=".35"') + P(`M${x - 20} 150h${w + 40}l-12-16H${x - 8}z`, '#1a1428');
      for (const [wx, wy, lit] of [[x + 10, 176, 1], [x + 58, 176, 0], [x + 104, 176, 0], [x + 10, 232, 0], [x + 58, 232, 1], [x + 104, 232, 0]]) s += R(wx, wy, 24, 34, lit ? '#ffcf7a' : '#141a2e') + R(wx, wy, 24, 34, 'none', 'stroke="#4a3a4a" stroke-width="2"') + Ln(wx + 12, wy, wx + 12, wy + 34, '#4a3a4a', 1.4) + (lit ? glow(wx + 12, wy + 17, 30, 'Warm', .5) : '');
      s += R(x, 286, w, 8, '#3a3644') + cob(294, '#1e1c28') + R(x, 294, w, 3, '#000', 'opacity=".4"');
      const lx = x + w * .3; s += R(lx - 2, 196, 4, 96, '#14161a') + P(`M${lx - 9} 196h18l-4-16h-10z`, '#ffe9b8') + P(`M${lx - 11} 196h22M${lx - 6} 180h12`, 'none', 'stroke="#14161a" stroke-width="2.4"') + glow(lx, 190, 70, 'Warm', .8) + E(lx, 300, 40, 6, '#ffcf7a', 'opacity=".12"');
    } else if (kind === 'yard') {
      // a cobbled yard; its brick wall across, the iron gate standing open, a lamp over it now the power's on
      s += moon('full', x + w * .74, y + 40, 10) + glow(x + w * .74, y + 40, 56, 'White', .35);
      s += R(x, 222, w, 66, '#3a2420') + R(x, 222, w, 66, 'url(#pBrick)', 'opacity=".6"') + R(x, 218, w, 6, '#4a3a34');
      const gx = x + w * .42; s += R(gx, 234, 40, 54, '#0a0e1a') + [0, 1, 2, 3, 4, 5].map(i => Ln(gx + 3 + i * 6.8, 236, gx + 3 + i * 6.8, 288, '#2a2e34', 2)).join('') + Ln(gx, 244, gx + 40, 244, '#2a2e34', 2) + Ln(gx, 278, gx + 40, 278, '#2a2e34', 2)
        + P(`M${gx - 6} 238l6 -4h40l6 4`, 'none', 'stroke="#2a2e34" stroke-width="3"') + R(gx + 14, 210, 12, 10, '#ffe9b8', 'rx="2"') + glow(gx + 20, 214, 70, 'Warm', .9) + E(gx + 20, 296, 50, 8, '#ffcf7a', 'opacity=".14"');
      s += cob(288, '#24222a');
      s += R(x + 8, 300, 30, 22, '#5a4a30') + R(x + 8, 300, 30, 4, '#6a5a3a') + R(x + 12, 290, 22, 12, '#6a5a3a');   // crates by the wall
    } else {
      // a narrow alley: the back of the next building, close; a drainpipe, a bin, wet cobbles shining under the door lamp
      s += moon('crescent', x + w * .3, y + 22, 8) + R(x, 170, w, 130, '#2e1c18') + R(x, 170, w, 130, 'url(#pBrick)', 'opacity=".55"') + R(x, 170, w, 40, '#000', 'opacity=".3"') + R(x, 164, w, 8, '#1a1c20') + R(x, 172, w, 2, '#000', 'opacity=".5"');
      s += R(x + w * .7, 170, 7, 130, '#1a1c20') + R(x + w * .7 + 1.5, 170, 2, 130, '#4a4e54', 'opacity=".6"');
      s += R(x + w * .18, 196, 34, 40, '#ffcf7a', 'opacity=".75"') + R(x + w * .18, 196, 34, 40, 'none', 'stroke="#3a2a22" stroke-width="3"') + Ln(x + w * .18 + 17, 196, x + w * .18 + 17, 236, '#3a2a22', 2) + glow(x + w * .18 + 17, 216, 40, 'Warm', .5);
      s += cob(300, '#1e1a1e') + E(x + w * .5, 340, 40, 8, '#9fc0ff', 'opacity=".18"');
      s += R(x + w * .74, 262, 26, 38, '#2a3a2e', 'rx="2"') + R(x + w * .72, 258, 30, 6, '#3a4a3e', 'rx="2"');
      s += glow(x + w * .5, y - 10, 160, 'Warm', .35);
    }
    return s + '</g>';
  }
  // ------------------------------------------------------------------ THE LAMP SHOP
  // the shop is drawn as it is; the darkness on top, with your light cut out of it, comes from the screen
  const powered = st => done(st, 'power');
  const shopRoom = () => room({ wall: 'url(#gWallShop)', paper: 'url(#pStripe)', floorY: 500, beams: false }) + R(0, 330, W, 154, 'url(#pPanel)', 'opacity=".9"');
  const pendant = (x, on) => E(x, 87, 7, 2.5, '#2a2620') + Ln(x, 86, x, 70 + 2, '#1a1a1a', 2) + R(x - 4, 66, 8, 6, '#2a2620', 'rx="1"') + P(`M${x - 22} 92c0-14 10-22 22-22s22 8 22 22z`, '#2e4a40') + P(`M${x - 18} 88c2-8 8-13 14-14`, 'none', 'stroke="#fff" stroke-opacity=".18" stroke-width="2"') + E(x, 92, 22, 4, on ? '#fff3c8' : '#3a3a30') + (on ? glow(x, 100, 190, 'Warm', 1) : '');
  const shopLight = st => powered(st) ? R(0, 0, W, H, '#ffcf7a', 'opacity=".06" style="mix-blend-mode:screen" pointer-events="none"') : R(0, 0, W, H, '#0a1418', 'opacity=".3" pointer-events="none"');
  // a lantern for the shelves: ring handle, brass top, glass with a wick, a base
  const shopLamp = (x, y, s = 1, col = '#2e2a26') => `<g transform="translate(${x} ${y}) scale(${s})">` + P('M-6 -30c0-9 12-9 12 0', 'none', `stroke="${col}" stroke-width="2"`) + P('M-14 -30h28l-5 8h-18z', col) + R(-13, -22, 26, 34, '#a8c4c8', 'rx="4" opacity=".3"')
    + R(-2, 2, 4, 8, '#e8e0cc', 'opacity=".7"') + P('M-13 -22v34M13 -22v34', 'none', `stroke="${col}" stroke-width="2.4"`) + R(-16, 12, 32, 10, col, 'rx="3"') + R(-13, -22, 26, 34, 'url(#gGlass)', 'rx="4"') + '</g>';
  // a small bracket under a wall shelf
  const shelfBracket = (x, y) => P(`M${x - 2} ${y}h4v14l-14 -14z`, '#3a2414');
  // the shades hanging over the lamp shelves: a globe, a bell, a tulip, a drum; each on its cord from the ceiling
  function shopShade(x, i, on) {
    const glass = on ? '#ffeebb' : '#c8dce0', op = on ? .75 : .2, rim = '#8a6420';
    let s = E(x, 88, 6, 2.2, '#2a2620') + Ln(x, 87, x, 146, '#1a1a1a', 1.6) + R(x - 5, 144, 10, 8, 'url(#gGold)', 'rx="1"');
    const shape = [`M${x - 6} 154c-30 6-34 50-14 60h40c20-10 16-54-14-60z`, `M${x - 30} 214c0-40 12-62 30-62s30 22 30 62z`, `M${x - 6} 152c-16 6-26 24-24 44 2 14 12 20 30 20s28-6 30-20c2-20-8-38-24-44z`, `M${x - 26} 156h52l4 58h-60z`][i];
    s += R(x - 9, 150, 18, 6, 'url(#gGold)', 'rx="1"') + P(shape, glass, `opacity="${op}"`) + C(x, 192, 8, on ? '#fffbe8' : '#d8d0b8', `opacity="${on ? 1 : .45}"`) + (on ? P(`M${x - 3} 193c1-3 5-3 6 0`, 'none', 'stroke="#ff9a3a" stroke-width=".8"') : '')
      + P(shape, 'url(#gGlass)') + P(shape, 'none', `stroke="${rim}" stroke-opacity=".5" stroke-width="1.2"`) + E(x, 214, i === 2 ? 22 : i === 0 ? 12 : 30, 2.4, rim, 'opacity=".8"')
      + P(`M${x - 18} ${[176, 196, 180, 172][i]}c0-10 4-16 10-20`, 'none', 'stroke="#fff" stroke-opacity=".45" stroke-width="2.4" stroke-linecap="round"');
    return s + (on ? glow(x, 190, 90, 'Warm', 1) : '');
  }
  const shop = {
    counter(st) {
      const on = powered(st);
      let s = shopRoom() + pendant(90, on) + pendant(270, on);
      // the shelves behind, with boxes of wicks and mantles
      for (const y of [176, 252]) s += R(20, y, 320, 8, 'url(#gWoodLt)') + R(20, y + 8, 320, 3, '#0007') + shelfBracket(40, y + 8) + shelfBracket(320, y + 8);
      const boxCols = ['#8a3a2a', '#c89a3a', '#3a5a7a', '#5a7a3a', '#7a4a6a'];
      for (let i = 0; i < 9; i++) s += R(28 + i * 35, 140 + (i % 3) * 6, 28, 36 - (i % 3) * 6, boxCols[i % 5], 'rx="2"') + R(28 + i * 35, 150, 28, 6, '#f1e6cc', 'opacity=".6"') + R(28 + i * 35, 140 + (i % 3) * 6, 4, 36 - (i % 3) * 6, '#000', 'opacity=".18"');
      for (let i = 0; i < 6; i++) s += shopLamp(52 + i * 52, 234.4, .8);
      // the counter, and the dark gap under it
      s += shadow(180, 504, 180, 10, .7) + R(14, 328, 332, 18, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(14, 344, 332, 4, '#0008') + R(22, 348, 316, 122, 'url(#gWood)', 'filter="url(#fWoodV)"')
        + [34, 134, 234].map(x => R(x, 360, 92, 98, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"')).join('') + R(22, 470, 316, 30, '#050302') + R(22, 470, 316, 3, '#000', 'opacity=".6"');
      if (!done(st, 'shopKey')) s += item('shopKey', 180, 488, .6, -8);
      // the lantern, the bell, the till
      if (!done(st, 'lantern')) s += shadow(76, 332, 30, 5) + '<g transform="translate(76 294) scale(1.7)">' + P('M-14 -26h28l-5 8h-18z', '#2e2a26') + P('M-7 -26c0-10 14-10 14 0', 'none', 'stroke="#2e2a26" stroke-width="2"')
        + R(-13, -18, 26, 34, '#a8c4c8', 'rx="4" opacity=".3"') + R(-2, 4, 4, 9, '#e8e0cc', 'opacity=".6"') + P('M-13 -18v34M13 -18v34', 'none', 'stroke="#2e2a26" stroke-width="2.4"') + R(-16, 16, 32, 6, '#2e2a26', 'rx="3"') + R(-13, -18, 26, 34, 'url(#gGlass)', 'rx="4"') + '</g>';
      s += shadow(152, 330, 20, 4) + E(152, 328, 18, 4, '#3a2a18') + P('M138 328c0-14 6-20 14-20s14 6 14 20z', 'url(#gGold)') + C(152, 306, 3, 'url(#gGold)') + P('M142 322c0-7 3-11 7-12', 'none', 'stroke="#fff" stroke-opacity=".5" stroke-width="1.6"');
      s += shadow(254, 332, 56, 6) + P('M208 330l6-58h80l6 58z', 'url(#gBrassBody)') + R(214, 236, 80, 38, 'url(#gBrassBody)', 'rx="6"') + R(222, 244, 64, 22, '#1a1208', 'rx="3"')
        + T(254, 255, 14, '#f4e8c8', done(st, 'till') ? '2 6 0 4' : '0 0 0 0', 'font-family="Georgia,serif"')
        + [...Array(12)].map((_, i) => C(224 + (i % 4) * 20, 286 + Math.floor(i / 4) * 13, 4.5, '#efe6d0')).join('') + R(206, 326, 96, 8, '#5a3e10', 'rx="2"');
      // the till's drawer, shot out over the edge of the counter
      if (done(st, 'till')) s += shadow(254, 352, 50, 5) + R(208, 328, 92, 10, '#1a0e06') + E(232, 333, 6, 2, 'url(#gGold)') + E(270, 334, 6, 2, 'url(#gGold)') + R(204, 336, 100, 16, 'url(#gBrassBody)', 'rx="3"') + R(244, 341, 20, 5, '#5a3e10', 'rx="2"');
      return s + shopLight(st) + vignette();
    },
    till(st) {
      const open = done(st, 'till');
      let s = R(0, 0, W, H, '#1a120c') + R(0, 560, W, 80, 'url(#gWoodLt)', 'filter="url(#fWood)"');
      s += shadow(180, 566, 160, 16, .7) + P('M30 560l14-110h272l14 110z', 'url(#gBrassBody)') + R(40, 70, 280, 390, 'url(#gBrassBody)', 'rx="20"') + R(40, 70, 280, 390, '#000', 'rx="20" filter="url(#fGrain)"')
        + R(40, 70, 280, 390, 'none', 'rx="20" stroke="#5a3e10" stroke-width="2"') + P('M60 90c40-30 200-30 240 0', 'none', 'stroke="#f6dc90" stroke-width="3" opacity=".6"');
      s += R(80, 116, 200, 74, '#1a1208', 'rx="10"') + T(180, 154, 40, '#f4e8c8', typed(st.pz, 4), 'font-family="Georgia,serif" letter-spacing="2"');
      s += pad(118, 236, { gap: 62, size: 48, face: 'url(#gEnamel)', rim: '#6a4a14', ink: '#3a2410', ok: '#2a6a2a', clear: '#8a2a1a', round: true });
      // the drawer, shut or out with the coins in it
      if (!open) s += R(56, 476, 248, 52, '#5a3e10', 'rx="6"') + R(62, 482, 236, 40, 'url(#gBrassBody)', 'rx="4"') + R(160, 496, 40, 10, '#3a2410', 'rx="5"');
      else {
        s += R(46, 470, 268, 82, '#3a2410', 'rx="6"') + R(54, 476, 252, 58, '#1a0e06', 'rx="4"') + R(46, 534, 268, 18, 'url(#gBrassBody)', 'rx="4"');
        for (let i = 0; i < 4; i++) s += R(62 + i * 62, 480, 54, 50, 'none', 'stroke="#5a3e10" stroke-width="2"');
        for (const [x, y] of [[78, 506], [90, 500], [204, 510], [262, 504], [276, 512]]) s += E(x, y, 10, 4, 'url(#gGold)');
        if (!done(st, 'fuse')) s += item('fuse', 180, 500, 1.1);
      }
      return s + shopLight(st) + vignette(.9);
    },
    shelves(st) {
      const on = powered(st), strong = done(st, 'light');
      let s = shopRoom();
      // hanging lamps for sale, each with a price tag tied to its rim
      [75, 145, 215, 285].forEach((x, i) => {
        s += shopShade(x, i, on) + Ln(x, 215, x + 4, 256, '#c8b898', 1) + `<g transform="rotate(${[-8, 6, -4, 9][i]} ${x + 4} 256)">` + P(`M${x - 10} 262l14-8 14 8v32h-28z`, '#efe2c4') + C(x + 4, 262, 2, '#6a5a40') + R(x - 10, 290, 28, 4, '#000', 'opacity=".08"') + '</g>';
      });
      // the pencilled prices: too faint for a candle; the lantern's light shows them
      const nums = st.L.tags.map((n, i) => T([79, 149, 219, 289][i], 280, 16, '#3a3040', n, 'font-family="Georgia,serif" opacity=".85"')).join('');
      if (done(st, 'tags')) s += nums;
      else if (st.beam && strong) s += `<g mask="url(#mReveal)">${nums}</g>`;
      // the shelving, standing on the floor: lamps for sale, and cans at the bottom
      s += shadow(180, 546, 176, 8, .7) + R(16, 316, 328, 230, 'url(#gWoodDk)', 'filter="url(#fWoodV)"') + R(12, 308, 336, 10, 'url(#gWoodLt)', 'rx="2"') + R(12, 318, 336, 3, '#0008');
      for (const y of [420, 534]) s += R(16, y, 328, 10, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(16, y + 10, 328, 3, '#0008');
      s += R(16, 316, 10, 230, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(334, 316, 10, 230, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(16, 326, 328, 14, '#000', 'opacity=".25"');
      for (let i = 0; i < 5; i++) s += shadow(56 + i * 62, 420, 20, 3, .5) + shopLamp(56 + i * 62, 394, 1.05, i % 2 ? '#5a3e10' : '#2e2a26');
      for (const [x, col, lab] of [[60, '#7a3a2a', 'WICKS'], [120, '#3a5a2a', 'MANTLES'], [184, '#6a6a6a', 'GLASS']]) s += shadow(x, 534, 24, 3, .5) + R(x - 22, 470, 44, 64, col, 'rx="4"') + R(x - 22, 486, 44, 18, '#efe2c4', 'opacity=".75"') + T(x, 495, 6.5, '#3a2a1a', lab, 'letter-spacing=".5"') + R(x - 22, 470, 6, 64, '#fff', 'opacity=".1" rx="3"');
      if (!done(st, 'oil')) s += shadow(284, 534, 26, 3, .5) + item('oil', 284, 504, 1.75);
      return s + shopLight(st) + vignette();
    },
    door(st) {
      const on = powered(st), out = done(st, 'out');
      let s = shopRoom() + pendant(180, on);
      // a price list pinned by the door
      s += dkHung(30, 120, 50, 80, 1, .3) + R(30, 120, 50, 80, '#efe2c4', 'opacity=".95"') + ['LAMPS', 'OIL', 'WICKS'].map((w, i) => T(55, 140 + i * 20, 9, '#3a3040', w, 'letter-spacing="1"')).join('') + C(55, 125, 2.4, '#c8402a');
      // the doorway; open at the end, the door swung in on its hinges and the night street beyond
      s += R(92, 108, 176, 394, '#1a1410') + R(92, 108, 176, 4, '#3a2a20');
      if (out) {
        s += dkNight(100, 116, 160, 386, 'street', 'ls2') + R(100, 492, 160, 10, '#2a2420');
        const q = dkDoorQuad(100, 116, 386, -50, 1.12);
        s += dkQuad(q.pts, 'url(#gWood)', 'filter="url(#fWoodV)"') + dkQuad(q.pts, '#000', 'opacity=".25"') + dkQuad([q.at(.12, .04), q.at(.88, .04), q.at(.88, .45), q.at(.12, .45)], '#1a2030')
          + dkPanel(q, .12, .52, .88, .92, 'stroke="#1a0c04" stroke-opacity=".6" stroke-width="2"') + C(...q.at(.82, .6), 5, 'url(#gBrassRim)');
      } else {
        // the door: glass in the top half; the shutter down outside, or rolled up once the power's back
        s += R(100, 116, 160, 386, 'url(#gWood)', 'filter="url(#fWoodV)"');
        if (on) s += dkNight(116, 132, 128, 172, 'street', 'ls1') + R(116, 132, 128, 12, '#4a5058') + R(116, 142, 128, 3, '#2a2e34');
        else { s += R(116, 132, 128, 172, '#2a2e34'); for (let y = 136; y < 304; y += 10) s += R(116, y, 128, 5, '#4a5058'); }
        s += R(116, 132, 128, 172, 'url(#gGlass)') + R(116, 304, 128, 6, '#1a1410') + R(118, 330, 124, 150, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"');
        // the sign on its string, hung inside the glass
        s += C(180, 134, 2, '#8a6420') + Ln(180, 134, 138, 156, '#c8b898', 1.2) + Ln(180, 134, 222, 156, '#c8b898', 1.2) + R(122, 159, 120, 46, '#000', 'rx="4" opacity=".3"') + R(120, 156, 120, 46, '#7a1a1a', 'rx="4"') + T(180, 179, 20, '#f4e8c8', 'CLOSED', 'letter-spacing="3" font-family="Georgia,serif"');
        // the lock and the handle
        s += dkHung(166, 322, 44, 56, 6, .35) + R(166, 322, 44, 56, 'url(#gBrassBody)', 'rx="6"') + C(188, 342, 5, '#1a0c04') + P('M185.6 342h4.8l1.6 12h-8z', '#1a0c04') + C(228, 355, 10, '#000', 'opacity=".3" filter="url(#fSoft)"') + C(226, 352, 10, 'url(#gBrassRim)');
      }
      // the fuse box, its cable running up to the ceiling
      s += dkConduit(318, 92, 202) + dkHung(264, 200, 72, 102) + R(264, 200, 72, 102, 'url(#gGrey)', 'rx="4"') + R(264, 200, 72, 102, '#000', 'rx="4" filter="url(#fGrain)"') + dkScrews([[269, 205], [331, 205], [269, 297], [331, 297]]);
      if (on) s += R(272, 210, 56, 80, '#1a1c20', 'rx="2"') + [0, 1, 2].map(i => R(280 + i * 15, 222, 10, 30, '#bfe3ff', 'rx="2" opacity=".7"')).join('') + C(300, 274, 4, '#4dff88') + glow(300, 274, 20, 'Green', .9);
      else s += R(270, 206, 60, 90, 'none', 'stroke="#2a2e32" stroke-width="2" rx="3"') + P('M302 220l-10 18h8l-4 16 12-20h-8l4-14z', '#f2c418') + C(300, 274, 4, '#5a1a1a');
      return s + shopLight(st) + vignette();
    },
  };

  // ------------------------------------------------------------------ THE NIGHT TRAIN
  // a sleeper compartment: curved cream ceiling, panelled walls, a carpet; one small lamp overhead
  const compartment = () => {
    let s = R(0, 0, W, H, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(0, 0, W, H, '#1a0c06', 'opacity=".35"');
    s += P('M0 0h360v74c-70-26-290-26-360 0z', '#e6d8bc') + P('M0 74c70-26 290-26 360 0', 'none', 'stroke="#b89a5a" stroke-width="3"') + grain(0, 0, W, 74);
    for (const x of [0, 120, 240]) s += R(x + 8, 90, 104, 370, 'none', 'stroke="#120804" stroke-opacity=".45" stroke-width="2" rx="4"');
    s += R(0, 456, W, 14, '#2a1808') + R(0, 456, W, 2, '#6a4a2a');
    s += R(0, 470, W, 170, '#3a1a26', 'filter="url(#fCloth)"') + [...Array(6)].map((_, i) => P(`M${i * 70 - 20} 470l${-40 + i * 16} 170`, 'none', 'stroke="#d6a94a" stroke-opacity=".12" stroke-width="2"')).join('') + R(0, 470, W, 40, '#000', 'opacity=".35"');
    return s;
  };
  const trainLamp = () => E(180, 52, 34, 8, '#2a1a0a') + P('M150 52c0 12 14 18 30 18s30-6 30-18z', '#ffe9b8', 'opacity=".9"') + glow(180, 70, 340, 'Warm', .6);
  const shape = (k, x, y, r, fill, ex = '') => k === 'circle' ? C(x, y, r, fill, ex)
    : k === 'triangle' ? P(`M${x} ${y - r}L${x + r * .95} ${y + r * .72}H${x - r * .95}z`, fill, ex)
    : k === 'diamond' ? P(`M${x} ${y - r * 1.1}L${x + r * .85} ${y}L${x} ${y + r * 1.1}L${x - r * .85} ${y}z`, fill, ex)
    : R(x - r * .8, y - r * .8, r * 1.6, r * 1.6, fill, ex);
  const train = {
    berth(st) {
      let s = compartment();
      // the luggage rack, the suitcase on it
      s += R(14, 132, 332, 5, 'url(#gGold)', 'rx="2"') + R(14, 142, 332, 3, 'url(#gGold)', 'rx="1.5"') + [30, 110, 190, 270, 340].map(x => Ln(x, 132, x - 4, 112, '#b68a3a', 2)).join('');
      s += shadow(256, 132, 60, 4) + R(198, 88, 116, 46, '#9a5a2e', 'rx="6"') + R(198, 88, 116, 46, '#000', 'rx="6" filter="url(#fGrain)" opacity=".7"') + R(198, 100, 116, 4, '#4a2a12')
        + R(222, 88, 7, 46, '#4a2a12') + R(284, 88, 7, 46, '#4a2a12') + R(240, 108, 32, 14, 'url(#gGold)', 'rx="2"') + [248, 256, 264].map(x => R(x - 2.5, 111, 5, 8, '#2a1a04', 'rx="1"')).join('') + glow(256, 110, 50, 'Warm', .35);
      // the window: night fields, poles, far lights, rain
      s += R(52, 148, 256, 158, '#2a1808', 'rx="16"') + R(62, 158, 236, 138, 'url(#gNight)', 'rx="10"')
        + P('M62 254c40-18 70-14 100-4s60 6 90-8 36-4 46-2v56H62z', '#070a18') + P('M62 270c50-10 110-6 236-14v40H62z', '#04060e')
        + [90, 170, 250].map(x => Ln(x, 206, x + 2, 262, '#04060e', 2.4) + Ln(x - 12, 212, x + 14, 212, '#04060e', 2)).join('')
        + [[120, 250, '#ffcf7a'], [216, 244, '#ffcf7a'], [270, 252, '#fff2d0']].map(([x, y, c]) => C(x, y, 2, c) + glow(x, y, 14, 'Candle', .8)).join('')
        + [...Array(18)].map((_, i) => { const x = 68 + (i * 41) % 224, y = 164 + (i * 53) % 120; return Ln(x, y, x - 10, y + 14, 'url(#gRain)', 1.1); }).join('')
        + R(62, 158, 236, 138, 'url(#gGlass)', 'rx="10" opacity=".55"') + R(62, 158, 236, 12, '#c8b48a', 'rx="4"') + R(62, 168, 236, 3, '#0006');
      // the fold-down table under the window, and the little recess behind it
      if (!done(st, 'tray')) s += R(116, 302, 128, 36, 'url(#gWoodLt)', 'rx="3" filter="url(#fWoodV)"') + R(116, 302, 128, 36, 'none', 'rx="3" stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"') + R(170, 330, 20, 5, 'url(#gGold)', 'rx="2"');
      else {
        s += R(136, 314, 88, 26, '#0e0704', 'rx="3"') + shadow(180, 316, 80, 4, .6) + P('M104 300h152l-6 14H110z', 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(110, 313, 140, 3, '#0008');
        if (!done(st, 'bit')) s += item('bit', 180, 327, .7, 50);
      }
      // the berth: mattress, blanket over the front, pillow
      s += shadow(180, 470, 180, 10, .6) + R(14, 366, 332, 28, '#d8ccb0', 'rx="8"') + R(14, 366, 332, 28, '#000', 'rx="8" filter="url(#fCloth)" opacity=".4"')
        + P('M140 380h206v76c-40 8-160 8-206 0z', '#2a3a6a', 'filter="url(#fCloth)"') + P('M140 392h206', 'none', 'stroke="#d6a94a" stroke-opacity=".5" stroke-width="3"') + R(14, 392, 126, 64, '#3a2414', 'filter="url(#fWoodV)"');
      if (!done(st, 'pillow')) s += P('M30 378c0-8 6-12 14-12h76c8 0 14 4 14 12v20c0 6-4 10-10 10H40c-6 0-10-4-10-10z', 'url(#gPillow)', 'filter="url(#fCloth)"');
      else {
        s += '<g transform="rotate(-6 286 390)">' + P('M236 378c0-8 6-12 14-12h76c8 0 14 4 14 12v20c0 6-4 10-10 10h-84c-6 0-10-4-10-10z', 'url(#gPillow)', 'filter="url(#fCloth)"') + '</g>';
        if (!done(st, 'ticket')) s += '<g transform="rotate(-8 76 398)">' + R(46, 388, 60, 22, '#efe2c4', 'rx="2"') + R(60, 393, 38, 3, '#8a3a2a') + R(60, 399, 28, 2, '#6a5a40') + R(60, 403, 20, 2, '#6a5a40') + '</g>';
      }
      return s + trainLamp() + vignette();
    },
    case(st) {
      const open = done(st, 'caseDial');
      let s = R(0, 0, W, H, '#2a3a6a', 'filter="url(#fCloth)"') + R(0, 0, W, H, '#000', 'opacity=".35"');
      s += shadow(180, 520, 160, 20, .7) + R(26, 150, 308, 360, '#6a3a1e', 'rx="18"') + R(26, 150, 308, 360, '#000', 'rx="18" filter="url(#fGrain)"')
        + R(26, 150, 308, 360, 'none', 'rx="18" stroke="#3a1e0c" stroke-width="4"') + R(40, 164, 280, 332, 'none', 'rx="12" stroke="#d6a94a" stroke-opacity=".35" stroke-width="2" stroke-dasharray="6 5"');
      for (const x of [80, 280]) s += R(x - 12, 150, 24, 360, '#3a1e0c') + R(x - 14, 360, 28, 20, 'url(#gGold)', 'rx="3"');
      s += R(96, 220, 168, 160, 'url(#gBrassBody)', 'rx="14"') + R(96, 220, 168, 160, 'none', 'rx="14" stroke="#5a3e10" stroke-width="2"');
      s += wheels(lockOf(st, 'caseDial').pz, st.pz, 180, 300, { w: 44, gap: 52 });
      if (!open) s += R(100, 420, 160, 70, '#4a2814', 'rx="8"') + R(100, 420, 160, 70, 'none', 'rx="8" stroke="#2a1408" stroke-width="2"') + Ln(118, 438, 242, 438, '#2a1408', 2);
      else {
        s += R(100, 420, 160, 70, '#1a0c08', 'rx="8"') + R(106, 426, 148, 58, '#7a2a3a', 'rx="6" filter="url(#fCloth)"') + P('M100 420l20-40h120l20 40z', '#5a3018');
        if (!done(st, 'handle')) s += item('handle', 180, 454, 1.3, 35);
      }
      return s + glow(180, 40, 360, 'Warm', .55) + vignette(.9);
    },
    basin(st) {
      const fog = done(st, 'steam'), open = done(st, 'cupboard');
      let s = compartment();
      // a towel on its rail
      s += R(26, 196, 72, 5, 'url(#gSteel)', 'rx="2"') + P('M32 200h60v110c-10 6-50 6-60 0z', '#e8e0d0', 'filter="url(#fCloth)"') + P('M32 290h60', 'none', 'stroke="#8a3a3a" stroke-width="4"');
      // the mirror, clear or fogged, with what the steam shows
      s += R(104, 120, 152, 152, 'url(#gSteel)', 'rx="10"') + R(112, 128, 136, 136, 'url(#gMirror)', 'rx="6"') + P('M120 250l40-110M150 254l50-120', 'none', 'stroke="#fff" stroke-opacity=".12" stroke-width="8"');
      if (fog) s += R(112, 128, 136, 136, '#f2f2ee', 'rx="6" opacity=".62" filter="url(#fFuzz)"')
        + st.L.steam.map((k, i) => shape(k, 140 + i * 27, 196, 10, 'none', 'stroke="#5a6a76" stroke-width="3" stroke-linejoin="round" opacity=".9"')).join('');
      // the basin and its taps
      s += shadow(180, 344, 80, 8, .5) + P('M110 300h140c0 28-30 44-70 44s-70-16-70-44z', 'url(#gEnamel)') + E(180, 300, 70, 12, '#e8eae6') + E(180, 302, 56, 8, '#b8bcb6')
        + R(176, 276, 8, 22, 'url(#gSteel)', 'rx="3"') + P('M184 280h14v6h-8v6h-6z', 'url(#gSteel)') + C(166, 284, 6, '#c84a3a') + C(196, 270, 0.1, 'none');
      if (fog) s += [0, 1, 2].map(i => P(`M${172 + i * 8} ${270 - i * 4}c-6-12 6-18 0-30`, 'none', 'stroke="#fff" stroke-opacity=".35" stroke-width="4" stroke-linecap="round" filter="url(#fSoft)"')).join('');
      // the cupboard under it
      s += R(118, 354, 124, 104, '#0e0704', 'rx="3"');
      if (!open) s += R(120, 356, 59, 100, 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + R(181, 356, 59, 100, 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + R(173, 396, 14, 18, 'url(#gGold)', 'rx="2"') + C(180, 402, 2, '#1a0c04') + R(179, 402, 2, 6, '#1a0c04');
      else {
        s += P('M120 356l-24 10v84l24 6z', 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + P('M240 356l24 10v84l-24 6z', 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + R(122, 420, 116, 4, '#3a2414');
        if (!done(st, 'squareKey')) s += item('squareKey', 180, 410, .9);
      }
      // the reading lamp
      s += R(306, 210, 12, 18, 'url(#gGold)') + P('M290 152h44l8 58h-60z', '#7a2a2a') + P('M290 152h44l8 58h-60z', '#000', 'filter="url(#fCloth)" opacity=".4"');
      return s + trainLamp() + vignette();
    },
    door(st) {
      const out = done(st, 'out'), vent = done(st, 'vent');
      let s = compartment();
      // the vent above the door
      if (!vent) s += R(16, 96, 88, 36, 'url(#gSteel)', 'rx="3"') + [0, 1, 2, 3, 4].map(i => R(22, 101 + i * 6, 76, 3, '#3a4048')).join('') + [[21, 101], [99, 101], [21, 127], [99, 127]].map(([x, y]) => C(x, y, 2, '#1a1e22')).join('');
      else {
        s += R(16, 96, 88, 36, '#05040a', 'rx="3"');
        if (!done(st, 'cupKey')) s += item('cupKey', 60, 114, .7, 10);
        s += '<g transform="rotate(14 86 506)">' + R(36, 490, 100, 30, 'url(#gSteel)', 'rx="3"') + [0, 1, 2, 3].map(i => R(42, 494 + i * 6, 88, 3, '#3a4048')).join('') + '</g>';
      }
      // the sliding door and its corridor window
      s += R(86, 118, 188, 354, '#1a0e06') + (out ? R(94, 126, 172, 340, '#f6e6c0') + glow(180, 300, 260, 'Warm', 1) : '');
      s += `<g${out ? ' transform="translate(150 0)"' : ''}>` + R(94, 126, 172, 340, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(120, 144, 120, 116, '#0a0c14') + R(120, 144, 120, 116, 'url(#gGlass)')
        + [...Array(7)].map((_, i) => R(120, 146 + i * 16, 120, 9, '#c8b48a', 'opacity=".85"')).join('') + R(120, 274, 120, 170, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2" rx="3"')
        + R(218, 286, 44, 62, 'url(#gSteel)', 'rx="5"') + R(231, 308, 18, 18, '#1a1e22', 'rx="2"') + R(236, 313, 8, 8, '#5a626c') + R(224, 330, 32, 8, '#3a4048', 'rx="4"') + '</g>';
      // the button panel by the door
      const solved = done(st, 'buttons');
      s += R(280, 244, 60, 96, 'url(#gBrassBody)', 'rx="8"') + C(310, 256, 3.4, solved ? '#4dff88' : '#5a1a1a') + (solved ? glow(310, 256, 18, 'Green', .9) : '');
      ['circle', 'triangle', 'square', 'diamond'].forEach((k, i) => { const x = 296 + (i % 2) * 28, y = 280 + Math.floor(i / 2) * 32; s += C(x, y, 11, 'url(#gEnamel)') + shape(k, x, y, 5, '#3a2410'); });
      // your coat on a hook
      s += C(52, 156, 5, 'url(#gGold)') + P('M40 162c-16 30-20 100-18 164h62c2-64-2-134-18-164z', '#3a3046', 'filter="url(#fCloth)"') + P('M46 160l6 40 6-40', 'none', 'stroke="#1a1622" stroke-width="3"');
      return s + trainLamp() + vignette();
    },
    buttons(st) {
      const pz = lockOf(st, 'buttons').pz, solved = done(st, 'buttons');
      let s = R(0, 0, W, H, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(0, 0, W, H, '#000', 'opacity=".3"');
      s += shadow(180, 472, 160, 18, .7) + R(24, 200, 312, 260, 'url(#gBrassBody)', 'rx="26"') + R(24, 200, 312, 260, '#000', 'rx="26" filter="url(#fGrain)"') + R(24, 200, 312, 260, 'none', 'rx="26" stroke="#5a3e10" stroke-width="2"');
      s += progress(pz.answer.length, st.pz.v.length, solved, 180, 244);
      pz.keys.forEach((k, i) => {
        const x = 66 + i * 76, y = 352, d = solved || st.pz.v.includes(k) ? 4 : 0;
        s += `<g data-pz="${k}" class="pzk" role="button" aria-label="${k} button">` + shadow(x, y + 30, 32, 8, .6) + C(x, y + d, 32, 'url(#gBrassRim)') + C(x, y + d, 26, 'url(#gEnamel)')
          + shape(k, x, y + d, 12, '#3a2410') + C(x, y + d, 26, 'url(#gDome)', 'opacity=".35"') + C(x, y, 36, 'transparent') + '</g>';
      });
      return s + glow(180, 40, 380, 'Warm', .5) + vignette(.9);
    },
  };

  // ------------------------------------------------------------------ THE COMPASS BOX
  // an old sea chest on a chart table; a ship's lamp to one side
  function chestScene(st, inner) {
    let s = R(0, 0, W, H, '#0a0c14') + glow(180, 280, 360, 'Warm', .22)
      + R(0, 404, W, 236, 'url(#gWoodDk)', 'filter="url(#fWood)"') + R(0, 404, W, 6, '#3a2010')
      + P('M14 452h332l14 188H0z', '#d8c8a0') + P('M14 452h332l14 188H0z', '#000', 'filter="url(#fGrain)" opacity=".7"')
      + P('M40 500c40-20 80 10 120-6s70-14 110 4 40 30 60 20', 'none', 'stroke="#6a5a40" stroke-opacity=".5" stroke-width="2"') + P('M60 560c50-10 90 8 150-2s90 4 130-6', 'none', 'stroke="#6a5a40" stroke-opacity=".4" stroke-width="2" stroke-dasharray="4 4"');
    s += shadow(180, 500, 160, 22, .75);
    // the chest: lid seen from above, then the face; brass corners and bands
    s += P('M66 150h228l16 76H50z', 'url(#gWoodLt)', 'filter="url(#fWood)"') + P('M66 150h228l16 76H50z', '#000', 'opacity=".2"') + [118, 242].map(x => P(`M${x - 8} 150h16l3 76h-22z`, 'url(#gGold)')).join('');
    s += R(50, 226, 260, 246, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(50, 226, 260, 246, '#000', 'opacity=".15"') + R(50, 226, 260, 8, 'url(#gGold)') + R(50, 464, 260, 8, 'url(#gGold)');
    for (const [x, y] of [[50, 226], [278, 226], [50, 440], [278, 440]]) s += R(x, y, 32, 32, 'url(#gGold)', 'rx="3"') + C(x + 16, y + 16, 3, '#6a4a10');
    s += inner;
    if (done(st, 'out')) s += glow(180, 230, 260, 'White', .9);
    return s + glow(400, 180, 460, 'Candle', .8) + vignette(1.1);
  }
  const rosePts = (cx, cy, r) => [0, 90, 180, 270].map(a => { const t = a * Math.PI / 180, x = Math.sin(t), y = -Math.cos(t); return P(`M${cx} ${cy}L${cx + x * r - y * r * .18} ${cy + y * r + x * r * .18}L${cx + x * r} ${cy + y * r}z`, '#efe2c4') + P(`M${cx} ${cy}L${cx + x * r + y * r * .18} ${cy + y * r - x * r * .18}L${cx + x * r} ${cy + y * r}z`, '#8a3a2a'); }).join('');
  const chest = {
    front(st) {
      const open = done(st, 'rose');
      let s = C(180, 320, 54, 'url(#gBrassRim)') + C(180, 320, 46, '#efe2c4') + C(180, 320, 46, '#000', 'filter="url(#fGrain)" opacity=".5"') + rosePts(180, 320, 40) + C(180, 320, 4, 'url(#gGold)')
        + [['N', 180, 270], ['E', 230, 320], ['S', 180, 370], ['W', 130, 320]].map(([t, x, y]) => T(x, y, 10, '#3a2410', t, 'font-family="Georgia,serif"')).join('');
      if (!open) s += R(92, 404, 176, 52, '#2a1608', 'rx="3"') + R(96, 408, 168, 44, 'url(#gWoodLt)', 'rx="2" filter="url(#fWood)"');
      else {
        s += R(92, 404, 176, 52, '#05040a', 'rx="3"') + P('M80 404h200l14 64H66z', '#3a2010') + P('M88 410h184l8 48H80z', '#5a2a1a', 'filter="url(#fCloth)"') + R(66, 462, 228, 16, 'url(#gWoodLt)', 'filter="url(#fWood)"');
        if (!done(st, 'spyglass')) s += item('spyglass', 134, 434, 1.1, 10);
        if (!done(st, 'corkscrew')) s += item('corkscrew', 226, 434, 1);
      }
      // the lid's lock: a brass hasp with three number wheels on the lid's front edge, so the lid shows how it opens
      const lifted = done(st, 'lidDial'), nums = lifted ? st.L.rim : ['', '', ''];
      s += shadow(180, 252, 40, 5, .5) + R(146, 196, 68, 52, 'url(#gBrassBody)', 'rx="6"') + R(146, 196, 68, 52, 'none', 'rx="6" stroke="#5a3e10" stroke-width="2"')
        + R(170, 186, 20, 14, 'url(#gGold)', 'rx="3"') + C(180, 193, 3, '#5a3e10');
      nums.forEach((n, i) => { const x = 158 + i * 22;
        s += R(x - 8, 208, 16, 28, '#1a1208', 'rx="3"') + R(x - 6, 210, 12, 24, '#efe2c4', 'rx="2"') + Ln(x - 6, 216, x + 6, 216, '#00000030', 1) + Ln(x - 6, 228, x + 6, 228, '#00000030', 1)
          + (n !== '' ? T(x, 222, 13, '#3a2410', n, 'font-family="Georgia,serif"') : T(x, 222, 12, '#3a241080', '?', 'font-family="Georgia,serif"')); });
      if (lifted) s += glow(180, 222, 50, 'Warm', .5);
      return chestScene(st, s);
    },
    right(st) {
      const seen = done(st, 'peepIn');
      let s = C(180, 322, 60, 'url(#gBrassRim)') + C(180, 322, 48, '#123a3a') + C(180, 322, 48, 'url(#gGlass)') + P('M146 296a40 40 0 0 1 30-16', 'none', 'stroke="#fff" stroke-opacity=".25" stroke-width="4"');
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; s += C(180 + 54 * Math.cos(a), 322 + 54 * Math.sin(a), 3, '#6a4a10'); }
      st.L.rim.forEach((n, i) => { const a = (-120 + i * 30) * Math.PI / 180, x = 180 + 54 * Math.cos(a), y = 322 + 54 * Math.sin(a);
        s += seen ? C(x, y, 11, '#1a1208', 'opacity=".75"') + T(x, y, 15, '#ffe39a', n, 'font-family="Georgia,serif"') : T(x, y, 4, '#3a2410', n, 'opacity=".7"'); });
      s += [[96, 260], [264, 260], [96, 420], [264, 420]].map(([x, y]) => C(x, y, 3, '#f3d68a', 'opacity=".5"')).join('');
      return chestScene(st, s);
    },
    back(st) {
      const open = done(st, 'plate');
      let s = '';
      if (open) {
        s += R(100, 252, 160, 160, '#e8dcbc') + R(100, 252, 160, 160, '#000', 'filter="url(#fGrain)" opacity=".6"') + R(100, 252, 160, 160, 'none', 'stroke="#8a6a3a" stroke-width="2"');
        // the voyage: four legs from the anchor, numbered
        const pts = [[140, 284], [140, 372], [222, 372], [222, 288], [168, 288]], dir = { S: [0, 1], E: [1, 0], N: [0, -1], W: [-1, 0] };
        for (let i = 0; i < 4; i++) {
          const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], [dx, dy] = dir[st.L.route[i]];
          s += Ln(x1, y1, x2, y2, '#8a3a2a', 2.4, 'stroke-dasharray="5 4"') + P(`M${x2} ${y2}l${-dx * 9 - dy * 5} ${-dy * 9 + dx * 5}l${dy * 10} ${-dx * 10}z`, '#8a3a2a')
            + T((x1 + x2) / 2 + (dy ? 12 : 0), (y1 + y2) / 2 + (dx ? -11 : 0), 11, '#3a2410', i + 1, 'font-family="Georgia,serif"');
        }
        s += T(140, 270, 13, '#3a2410', '\u2693', 'font-family="Georgia,serif"') + P('M244 262l5 14h-10z', '#3a2410') + T(244, 284, 9, '#3a2410', 'N', 'font-family="Georgia,serif"');
        // the plate, swung open on its hinge: seen edge-on at the side
        s += shadow(96, 420, 14, 4, .5) + P('M84 246l16 6v160l-16 8z', 'url(#gBrassBody)') + P('M84 246l16 6v160l-16 8z', 'none', 'stroke="#5a3e10" stroke-width="1.5"');
      } else {
        s += shadow(180, 418, 80, 6, .5) + R(100, 252, 160, 160, 'url(#gBrassBody)', 'rx="6"') + R(100, 252, 160, 160, '#000', 'rx="6" filter="url(#fGrain)"') + R(108, 260, 144, 144, 'none', 'rx="4" stroke="#5a3e10" stroke-width="2"')
          + C(180, 332, 14, 'url(#gBrassRim)') + R(168, 330, 24, 4, '#3a2410', 'rx="2"') + T(180, 290, 11, '#5a3e10', 'SHIP\u2019S CHART', 'letter-spacing="2.5" font-family="Georgia,serif"');
      }
      return chestScene(st, s);
    },
    left(st) {
      const pulled = done(st, 'rope');
      let s = R(166, 252, 28, 6, '#1a0c04', 'rx="2"') + [140, 220].map(x => C(x, 290, 10, 'none', 'stroke="url(#gGold)" stroke-width="5"')).join('');
      s += pulled ? P('M140 298c-4 40 84 40 80 0', 'none', 'stroke="#c8a86a" stroke-width="9" stroke-linecap="round"') + P('M140 298c-4 40 84 40 80 0', 'none', 'stroke="#8a6a3a" stroke-width="9" stroke-dasharray="3 5" stroke-linecap="round"')
        : P('M140 298c0 20 80 20 80 0', 'none', 'stroke="#c8a86a" stroke-width="9" stroke-linecap="round"') + P('M140 298c0 20 80 20 80 0', 'none', 'stroke="#8a6a3a" stroke-width="9" stroke-dasharray="3 5" stroke-linecap="round"');
      if (pulled && !done(st, 'coin')) s += item('coin', 180, 502, .75);
      s += R(156, 360, 48, 64, 'url(#gBrassBody)', 'rx="8"') + P('M180 374v22M174 380h12M170 394c4 6 16 6 20 0', 'none', 'stroke="#05040a" stroke-width="3.4" stroke-linecap="round"');
      return chestScene(st, s);
    },
    rose(st) {
      const pz = lockOf(st, 'rose').pz, solved = done(st, 'rose');
      let s = R(0, 0, W, H, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(0, 0, W, H, '#000', 'opacity=".3"');
      s += shadow(180, 470, 160, 18, .7) + C(180, 330, 150, 'url(#gBrassRim)') + C(180, 330, 134, '#efe2c4') + C(180, 330, 134, '#000', 'filter="url(#fGrain)" opacity=".5"') + rosePts(180, 330, 96);
      s += progress(pz.answer.length, st.pz.v.length, solved, 180, 146);
      const at = { N: [180, 222], E: [288, 330], S: [180, 438], W: [72, 330] };
      for (const k of pz.keys) {
        const [x, y] = at[k], d = solved || st.pz.v.includes(k) ? 3 : 0;
        s += `<g data-pz="${k}" class="pzk" role="button" aria-label="${k}">` + shadow(x, y + 26, 26, 6, .5) + C(x, y + d, 28, 'url(#gBrassRim)') + C(x, y + d, 22, '#3a2410')
          + T(x, y + d, 22, '#f4e8c8', k, 'font-family="Georgia,serif"') + C(x, y + d, 22, 'url(#gDome)', 'opacity=".35"') + C(x, y, 32, 'transparent') + '</g>';
      }
      return s + glow(380, 120, 420, 'Candle', .6) + vignette(.9);
    },
    lid(st) {
      const open = done(st, 'lidDial');
      let s = R(0, 0, W, H, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(0, 0, W, H, '#000', 'opacity=".25"');
      for (const x of [64, 296]) s += R(x - 14, 0, 28, H, 'url(#gGold)') + [100, 320, 540].map(y => C(x, y, 4, '#6a4a10')).join('');
      s += shadow(180, 392, 110, 10, .5) + R(96, 222, 168, 160, 'url(#gBrassBody)', 'rx="14"') + R(96, 222, 168, 160, 'none', 'rx="14" stroke="#5a3e10" stroke-width="2"');
      s += wheels(lockOf(st, 'lidDial').pz, st.pz, 180, 302, { w: 44, gap: 52 });
      s += T(180, 196, 13, '#3a2410', 'CAPTAIN\u2019S CHEST', 'letter-spacing="3" font-family="Georgia,serif"');
      if (!open) s += R(92, 428, 176, 80, 'url(#gWood)', 'rx="4" filter="url(#fWood)"') + R(92, 428, 176, 80, 'none', 'rx="4" stroke="#1a0c04" stroke-opacity=".6" stroke-width="2"');
      else {
        s += R(92, 428, 176, 80, '#140a04', 'rx="4"') + R(100, 436, 160, 64, '#3a1a2a', 'rx="3" filter="url(#fCloth)"') + P('M92 428l-10-30h196l-10 30z', 'url(#gWood)');
        if (!done(st, 'bottle')) s += item('bottle', 180, 466, 1.5, -65);
      }
      return s + glow(380, 120, 420, 'Candle', .5) + vignette(.9);
    },
  };

  // ------------------------------------------------------------------ THE LITTLE THEATRE
  // drawn as it is; the dark on top comes from the screen until the house lights are up
  const houseUp = st => done(st, 'board');
  const theatreLight = st => houseUp(st) ? glow(180, 140, 420, 'Warm', .6) + R(0, 0, W, H, '#ffcf7a', 'opacity=".05" style="mix-blend-mode:screen" pointer-events="none"') : R(0, 0, W, H, '#0a0612', 'opacity=".3" pointer-events="none"');
  const brickWall = () => R(0, 0, W, 470, 'url(#gBrick)') + R(0, 0, W, 470, 'url(#pBrick)', 'opacity=".8"') + R(0, 0, W, 470, '#000', 'opacity=".35"')
    + R(0, 470, W, 170, 'url(#gFloor)', 'filter="url(#fWood)"') + boards(470, H, 180, 250) + R(0, 470, W, 40, '#000', 'opacity=".4"') + R(0, 462, W, 8, '#1a0e0a') + R(0, 462, W, 1.5, '#3a2a22');
  // a drawer pulled out toward you: the dark hole it came from, its floor seen from above, its front lower and nearer
  const dkDrawerOut = (x, y, w, h, d, wood = 'url(#gWoodLt)') => R(x, y, w, h, '#0a0604', 'rx="2"')
    + dkQuad([[x + 2, y + 2], [x + w - 2, y + 2], [x + w + 4, y + d], [x - 4, y + d]], '#3a2414') + dkQuad([[x + 2, y + 2], [x + 8, y + 2], [x + 4, y + d], [x - 4, y + d]], '#000', 'opacity=".35"')
    + R(x - 6, y + d, w + 12, h + 2, wood, 'rx="2" filter="url(#fWood)"') + R(x - 6, y + d, w + 12, 2, '#fff', 'opacity=".12"') + shadow(x + w / 2, y + d + h + 6, w / 2 + 6, 4, .5);
  const theatre = {
    stage(st) {
      const up = houseUp(st);
      let s = R(0, 0, W, H, '#120810');
      // the stage floor, its footlights, and the tape marks only a strong light shows
      s += P('M0 380h360v110H0z', 'url(#gFloor)', 'filter="url(#fWood)"') + boards(380, 490, 180, 200, 30) + R(0, 380, W, 8, '#2a1408') + R(0, 486, W, 6, '#1a0a06');
      for (let i = 0; i < 9; i++) s += P(`M${28 + i * 38} 390a10 6 0 0 1 20 0z`, '#3a3030') + (up ? glow(38 + i * 38, 386, 26, 'Warm', .9) : '');
      const tapes = st.L.tapes.map((c, i) => { const x = 90 + i * 60, col = { red: '#d83a2a', blue: '#3a6ad8', amber: '#f0a020', green: '#3aa84a' }[c];
        return P(`M${x - 14} 446l28 16M${x + 14} 446l-28 16`, 'none', `stroke="${col}" stroke-width="6" stroke-linecap="round"`); }).join('');
      if (done(st, 'marks')) s += tapes;
      else if (st.beam && done(st, 'torchOn')) s += `<g mask="url(#mReveal)">${tapes}</g>`;
      // the stalls, seat backs in the dark
      s += R(0, 492, W, 148, '#0c0608');
      for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) s += P(`M${8 + i * 46 + r * 10} ${640 - r * 44}v-26c0-8 30-8 30 0v26z`, '#4a1622', `opacity="${.9 - r * .2}"`);
      // the arch, its gold sign, the curtain
      s += P('M0 0h360v380h-30V130c0-30-40-50-150-50S30 100 30 130v250H0z', '#5a1a24') + P('M30 380V130c0-30 40-50 150-50s150 20 150 50v250', 'none', 'stroke="url(#gGold)" stroke-width="8"');
      s += P('M40 196h280v184H40z', 'url(#gCurt)', 'filter="url(#fCloth)"') + [70, 110, 150, 190, 230, 270, 300].map(x => P(`M${x} 196v184`, 'none', 'stroke="#000" stroke-opacity=".3" stroke-width="6"')).join('') + P('M40 196h280v16H40z', '#3a0a14') + P('M40 140h280v56H40z', '#2a0a12')
        + P('M40 374c40 6 240 6 280 0v8H40z', '#000', 'opacity=".35"');
      s += R(104, 150, 152, 38, '#2a1008', 'rx="6"') + R(104, 150, 152, 38, 'none', 'rx="6" stroke="url(#gGold)" stroke-width="3"') + T(180, 170, 17, '#e8c86a', 'EST. 1887', 'letter-spacing="3" font-family="Georgia,serif"');
      // the prompter's desk at the side of the stage: a sloped top, the prompt book, the scissors left on it
      s += shadow(56, 400, 40, 5, .6) + R(26, 350, 60, 48, 'url(#gWoodDk)', 'filter="url(#fWoodV)"') + R(26, 350, 60, 48, 'none', 'stroke="#1a0a06" stroke-width="2"')
        + P('M20 352l4-18h64l4 18z', 'url(#gWood)', 'filter="url(#fWood)"') + P('M20 352h72v4H20z', '#1a0a06') + R(46, 360, 20, 4, 'url(#gGold)', 'rx="1" opacity=".7"')
        + P('M30 346l2-9h22l-1 9z', '#efe2c4') + P('M54 346l1-9h5l-1 9z', '#7a1a1a');
      if (!done(st, 'scissors')) s += item('scissors', 68, 342, .6, 10);
      return s + theatreLight(st) + vignette();
    },
    wings(st) {
      const up = houseUp(st);
      let s = brickWall();
      // ropes from the fly gallery, tied off on the pin rail
      s += R(0, 300, 42, 8, 'url(#gWoodDk)') + R(0, 308, 42, 2, '#000', 'opacity=".5"') + P('M34 310l-6 10h12z', '#2a1408');
      for (const [i, x] of [8, 18, 28].entries()) s += C(x, 296, 3, '#3a2414') + R(x - 2, 290, 4, 22, '#6a4a2a', 'rx="1.5"') + Ln(x, 0, x, 300, '#a89070', 2) + P(`M${x - 3} 300c-4 4-2 8 3 8s7-4 3-8`, 'none', 'stroke="#a89070" stroke-width="2"') + P(`M${x} 308c-2 14 ${i * 2} 28 -4 ${40 + i * 6}`, 'none', 'stroke="#a89070" stroke-width="2"');
      // the sandbag, or the cut sack and its sand
      s += Ln(62, 0, 62, 200, '#a89070', 2.4);
      if (!done(st, 'sandbag')) s += P('M40 204c-10 20-14 60-10 92 10 8 54 8 64 0 4-32 0-72-10-92z', '#8a7a5a', 'filter="url(#fCloth)"') + P('M44 204h36', 'none', 'stroke="#5a4a30" stroke-width="4"');
      else {
        s += P('M48 204c-6 20-6 40 0 60 8 4 22 4 28 0 6-20 6-40 0-60z', '#8a7a5a', 'filter="url(#fCloth)"') + P('M50 262l6 8 6-6 6 6 6-8', 'none', 'stroke="#5a4a30" stroke-width="1.4"') + P('M14 470c10-30 30-40 48-40s40 10 50 40z', '#c8b07a', 'filter="url(#fFuzz)"');
        if (!done(st, 'boardKey')) s += item('boardKey', 62, 446, .75);
      }
      // the lighting board, fixed to the wall, its cable up to the grid; a locked cover over it until the key opens it
      s += dkConduit(222, 0, 196) + dkHung(116, 196, 118, 90, 6) + R(116, 196, 118, 90, '#1a1c20', 'rx="6"') + R(116, 196, 118, 90, 'none', 'rx="6" stroke="#4a5058" stroke-width="2"');
      if (!done(st, 'cover')) s += R(116, 196, 118, 90, 'url(#gGrey)', 'rx="6"') + R(116, 196, 118, 90, '#000', 'rx="6" filter="url(#fGrain)"') + [204, 278].map(y => R(112, y, 6, 10, '#3a3e44', 'rx="1"')).join('') + T(175, 214, 8, '#2a2e32', 'HOUSE LIGHTS', 'letter-spacing="1.5"')
        + R(164, 240, 22, 26, 'url(#gGold)', 'rx="3"') + P('M168 240v-8a7 7 0 0 1 14 0v8', 'none', 'stroke="#9aa4ae" stroke-width="3"') + C(175, 253, 2.4, '#3a2410');
      else {
        // the panel as in close-up: four coloured buttons, the faders below; the cover hangs open on its hinges
        s += T(175, 252, 5.5, '#9aa4ae', 'HOUSE LIGHTS', 'letter-spacing="1"') + [0, 1, 2, 3].map(i => C(140 + i * 23, 230, 8, '#0a0c0e') + C(140 + i * 23, 230, 6.4, ['#d83a2a', '#3aa84a', '#3a6ad8', '#f0a020'][i], `opacity="${up ? 1 : .7}"`)).join('')
          + [...Array(8)].map((_, i) => R(129 + i * 11.5, 260, 3, 18, '#0a0c0e', 'rx="1"') + R(126 + i * 11.5, 264 + (i * 13) % 12, 9, 4, '#9aa4ae', 'rx="1"')).join('')
          + C(140, 212, 2.2, up ? '#ffe08a' : '#3a3020') + C(163, 212, 2.2, up ? '#ffe08a' : '#3a3020') + C(186, 212, 2.2, up ? '#ffe08a' : '#3a3020') + C(209, 212, 2.2, up ? '#ffe08a' : '#3a3020')
          + dkQuad([[116, 198], [96, 190], [96, 296], [116, 284]], 'url(#gGrey)') + dkQuad([[116, 198], [96, 190], [96, 296], [116, 284]], '#000', 'opacity=".3"');
      }
      // the prop table: a crown for the play, and the torch
      s += shadow(165, 470, 64, 6) + R(108, 352, 114, 10, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(114, 362, 8, 106, 'url(#gWoodDk)') + R(208, 362, 8, 106, 'url(#gWoodDk)') + R(122, 380, 86, 4, 'url(#gWoodDk)')
        + shadow(138, 352, 16, 3, .5) + P('M124 350l-2-16 8 8 8-12 8 12 8-8-2 16z', 'url(#gGold)') + C(138, 344, 2, '#c8302a') + C(130, 334, 1.6, '#3a6ad8') + C(146, 334, 1.6, '#3a6ad8');
      if (!done(st, 'torch')) s += item('torch', 172, 338, 1.1, 30);
      // the dressing table: a mirror standing on it, ringed with bulbs; a drawer
      s += dkHung(244, 168, 92, 156, 4, .45) + R(244, 168, 92, 158, '#2a1a10', 'rx="4"') + R(252, 176, 76, 140, 'url(#gMirror)', 'rx="2"') + P('M262 186l20-8M262 200l34-14', 'none', 'stroke="#fff" stroke-opacity=".25" stroke-width="3"');
      for (let i = 0; i < 6; i++) for (const x of [248, 332]) s += C(x, 180 + i * 26, 4.5, up ? '#fff3c8' : '#5a5040') + (up ? glow(x, 180 + i * 26, 16, 'Warm', .8) : '');
      s += shadow(290, 470, 54, 6) + R(238, 324, 104, 10, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(244, 334, 92, 132, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(244, 334, 92, 4, '#000', 'opacity=".4"')
        + E(262, 322, 8, 3, '#c8a0a0') + R(258, 312, 8, 10, '#e8d0d8', 'rx="2"') + R(310, 316, 18, 7, '#3a2a40', 'rx="2"');
      if (!done(st, 'drawer')) s += R(250, 340, 80, 30, 'url(#gWoodLt)', 'rx="2"') + C(290, 355, 3, 'url(#gGold)');
      else {
        s += dkDrawerOut(250, 340, 80, 30, 34) + C(290, 391, 3, 'url(#gGold)');
        if (!done(st, 'battery')) s += item('battery', 290, 358, .62, 80);
      }
      return s + theatreLight(st) + vignette();
    },
    exit(st) {
      const up = houseUp(st), out = done(st, 'out'), free = done(st, 'door');
      let s = brickWall();
      // the EXIT sign beside the door, pointing to it
      s += dkHung(264, 186, 72, 24, 3) + R(264, 186, 72, 24, '#0e1a12', 'rx="3"') + R(264, 186, 72, 24, 'none', 'rx="3" stroke="#3a4a3e" stroke-width="1.5"') + T(300, 198, 14, up ? '#7dffa0' : '#2a5a3a', 'EXIT', 'letter-spacing="3"') + P('M270 198l8-5v10z', up ? '#7dffa0' : '#2a5a3a') + (up ? glow(300, 198, 56, 'Green', .9) : '');
      // the stage door: steel, a push bar; it swings out into the alley
      s += R(104, 126, 152, 344, '#1a1e1c');
      if (out) {
        s += dkNight(112, 132, 136, 338, 'alley', 'th1');
        const q = dkDoorQuad(112, 132, 338, 28, .74);
        s += dkQuad(q.pts, '#2e4a40') + dkQuad(q.pts, '#000', 'opacity=".35"') + dkQuad([q.at(.1, .48), q.at(.92, .48), q.at(.92, .52), q.at(.1, .52)], 'url(#gSteel)');
      } else s += R(112, 132, 136, 338, '#2e4a40') + R(112, 132, 136, 338, '#000', 'filter="url(#fGrain)"') + R(112, 132, 4, 338, '#000', 'opacity=".3"') + [150, 440].map(y => R(108, y, 6, 18, '#3a4048', 'rx="1"')).join('')
        + R(124, 304, 8, 14, '#3a4048') + R(228, 304, 8, 14, '#3a4048') + R(120, 292, 120, 14, 'url(#gSteel)', 'rx="5"') + R(126, 318, 112, 3, '#000', 'opacity=".25"');
      // the keypad beside it
      s += dkHung(266, 240, 64, 96, 6) + R(266, 240, 64, 96, 'url(#gGrey)', 'rx="6"') + R(274, 248, 48, 14, '#0a1410', 'rx="2"') + C(316, 255, 3, free ? '#4dff88' : '#ff4a3a') + (free ? glow(316, 255, 14, 'Green', .9) : '');
      for (let i = 0; i < 12; i++) s += R(276 + (i % 3) * 15, 270 + Math.floor(i / 3) * 15, 11, 11, '#c0c6cc', 'rx="2"');
      // the fire bucket, full of sand, standing by the wall
      s += shadow(56, 470, 32, 5, .6) + P('M28 396h56l-6 70H34z', '#c8302a') + P('M28 396h10l-2 70h-2z', '#fff', 'opacity=".12"') + E(56, 396, 28, 6, '#8a2018') + E(56, 397, 24, 4, '#c8b07a') + T(56, 432, 10, '#f4e8c8', 'FIRE', 'letter-spacing="1"')
        + P('M30 398c4 20 48 20 52 0', 'none', 'stroke="#3a3a3a" stroke-width="2"');
      return s + theatreLight(st) + vignette();
    },
    board(st) {
      const pz = lockOf(st, 'board').pz, solved = done(st, 'board');
      const col = { red: '#d83a2a', green: '#3aa84a', blue: '#3a6ad8', amber: '#f0a020' };
      let s = R(0, 0, W, H, '#14161a') + R(0, 0, W, H, '#000', 'filter="url(#fGrain)"');
      s += shadow(180, 500, 170, 18, .7) + R(16, 160, 328, 330, '#2a2e34', 'rx="16"') + R(16, 160, 328, 330, 'none', 'rx="16" stroke="#4a5058" stroke-width="2"');
      for (let i = 0; i < 8; i++) s += R(42 + i * 38, 400, 8, 70, '#14161a', 'rx="3"') + R(36 + i * 38, 420 + (i * 13) % 40, 20, 12, '#9aa4ae', 'rx="2"');
      s += progress(pz.answer.length, st.pz.v.length, solved, 180, 204);
      pz.keys.forEach((k, i) => {
        const x = 66 + i * 76, y = 310, on = solved || st.pz.v.includes(k), d = on ? 4 : 0;
        s += `<g data-pz="${k}" class="pzk" role="button" aria-label="${k} button">` + shadow(x, y + 30, 30, 8, .6) + C(x, y + d, 32, '#0a0c0e') + C(x, y + d, 26, col[k], `opacity="${on ? 1 : .55}"`)
          + (on ? glow(x, y + d, 50, 'White', .4) : '') + C(x, y + d, 26, 'url(#gDome)', 'opacity=".4"') + C(x, y, 36, 'transparent') + '</g>';
      });
      s += T(180, 380, 11, '#9aa4ae', 'HOUSE LIGHTS', 'letter-spacing="3"');
      return s + theatreLight(st) + vignette(.9);
    },
    pad(st) {
      const solved = done(st, 'door');
      let s = brickWall() + R(0, 0, W, H, '#000', 'opacity=".25"');
      s += shadow(180, 548, 130, 16, .7) + R(64, 100, 232, 450, 'url(#gGrey)', 'rx="22"') + R(64, 100, 232, 450, '#000', 'rx="22" filter="url(#fGrain)"') + R(64, 100, 232, 450, 'none', 'rx="22" stroke="#3a3e44" stroke-width="2"');
      s += R(96, 136, 168, 60, '#0a1410', 'rx="8"') + T(180, 167, 34, '#7dffa0', typed(st.pz, 4), 'letter-spacing="2"');
      s += pad(118, 250, { face: 'url(#gSteel)', rim: '#3a3e44', ink: '#1a1e22', ok: '#2a6a2a', clear: '#8a2a1a', round: false });
      s += R(120, 496, 120, 18, '#0a1410', 'rx="9"') + R(solved ? 124 : 180, 499, 56, 12, solved ? '#5ab46a' : '#b84a3a', 'rx="6"');
      return s + theatreLight(st) + vignette(.85);
    },
  };

  // ------------------------------------------------------------------ THE PAINTER'S ATTIC
  // a room under the roof: rafters slope in at both sides, bare boards with old paint on them
  const paint = { red: '#d83a2a', blue: '#3a6ad8', yellow: '#f0c020', green: '#3aa84a' };
  const atticRoom = () => {
    let s = room({ wall: 'url(#gWallCream)', paper: '', beams: true });
    s += P('M0 86h96L0 300z', 'url(#gWoodDk)', 'filter="url(#fWood)"') + P('M360 86h-96l96 214z', 'url(#gWoodDk)', 'filter="url(#fWood)"')
      + Ln(96, 86, 0, 300, '#7a5030', 5) + Ln(264, 86, 360, 300, '#7a5030', 5);
    for (const [x, y, c] of [[60, 530, 'red'], [214, 598, 'blue'], [306, 566, 'yellow'], [140, 616, 'green'], [246, 520, 'red']]) s += E(x, y, 9, 4, paint[c], 'opacity=".5"');
    return s;
  };
  const atticLight = () => glow(180, 30, 460, 'White', .3) + glow(-30, 380, 300, 'Warm', .35) + R(0, 0, W, H, '#1a1020', 'opacity=".12" pointer-events="none"');
  // the painting: a house at dusk with five windows in a row; lit: which glow
  function housePic(lit, x, y, w, h) {
    let s = R(x, y, w, h, 'url(#gDusk)') + C(x + w * .8, y + h * .2, 11, '#fff0c8', 'opacity=".9"') + glow(x + w * .8, y + h * .2, 40, 'Warm', .7)
      + P(`M${x} ${y + h * .8}c50-16 ${w - 70} -12 ${w} -6V${y + h}H${x}z`, '#2a3a2a')
      + R(x + 12, y + 84, w - 24, 76, '#6a3e3a') + R(x + 12, y + 84, w - 24, 76, '#000', 'filter="url(#fGrain)"')
      + P(`M${x + 2} ${y + 86}L${x + w / 2} ${y + 40}L${x + w - 2} ${y + 86}z`, '#3a2228') + R(x + w * .66, y + 46, 14, 26, '#3a2228');
    lit.forEach((on, i) => { const wx = x + 20 + i * 32, wy = y + 102;
      s += R(wx, wy, 24, 30, on ? '#ffd36a' : '#1a2238') + (on ? glow(wx + 12, wy + 15, 22, 'Candle', .9) : '') + Ln(wx + 12, wy, wx + 12, wy + 30, '#3a2228', 2) + Ln(wx, wy + 15, wx + 24, wy + 15, '#3a2228', 2); });
    return s + R(x, y, w, h, 'none', 'stroke="#c8a050" stroke-width="5"');
  }
  const attic = {
    easel(st) {
      let s = atticRoom();
      // the easel: three legs, a ledge, a canvas
      s += shadow(180, 520, 110, 10, .6) + Ln(132, 112, 92, 520, '#7a4a2a', 7) + Ln(228, 112, 268, 520, '#7a4a2a', 7) + Ln(180, 104, 180, 500, '#5a361d', 6)
        + R(76, 336, 208, 12, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(76, 347, 208, 3, '#0007');
      if (done(st, 'sheet')) s += housePic(st.L.lit, 84, 136, 192, 200);
      else s += R(84, 136, 192, 200, '#efe6d0') + P('M76 128h208c4 70-4 140 6 214h-22c-6-16-12-6-18 4h-30c-8-14-14-12-22 0h-36c-6-12-14-14-22-2h-40c-8-70 2-150-24-216z', '#e8e0cc', 'filter="url(#fCloth)"')
        + [110, 150, 200, 246].map(x => P(`M${x} 132c-4 60 6 140-2 206`, 'none', 'stroke="#a89a7c" stroke-opacity=".5" stroke-width="3"')).join('');
      // the rag on the ledge
      if (!done(st, 'rag')) s += P('M98 340c10-4 20 2 30-2 12-4 22 0 36 2l-4 30c-10 4-22-4-34 0-10 4-20 0-26-4z', '#c8b48a', 'filter="url(#fCloth)"') + C(142, 356, 3, '#3a6ad8', 'opacity=".6"') + C(116, 350, 2.4, '#d83a2a', 'opacity=".6"');
      // the stool, and the brushes in a jar
      s += shadow(64, 500, 40, 6) + Ln(36, 408, 28, 498, '#5a361d', 5) + Ln(92, 408, 100, 498, '#5a361d', 5) + Ln(64, 412, 64, 498, '#5a361d', 5) + E(64, 406, 40, 10, 'url(#gWoodLt)')
        + [['red', 50, 402], ['blue', 76, 408], ['yellow', 62, 400]].map(([c, x, y]) => C(x, y, 3, paint[c], 'opacity=".8"')).join('');
      s += shadow(298, 492, 30, 5) + ['#c8402a', '#3a6ad8', '#e0b04a', '#7a4a2a'].map((c, i) => Ln(286 + i * 8, 444, 280 + i * 12, 386 + (i % 2) * 8, c, 4)).join('')
        + R(276, 430, 44, 60, '#a8c4c8', 'rx="6" opacity=".4"') + R(276, 430, 44, 60, 'url(#gGlass)', 'rx="6"');
      if (done(st, 'sheet')) s += P('M140 524c20-20 70-28 120-18 14 6 18 20 4 28-50 12-110 8-124-10z', '#e8e0cc', 'filter="url(#fCloth)"');
      return s + atticLight() + vignette();
    },
    shelf(st) {
      const clean = done(st, 'palette');
      let s = atticRoom();
      // the palette on its nail
      s += C(98, 162, 3, '#3a3e44') + shadow(102, 268, 58, 6, .4)
        + P('M38 214c0-32 30-48 66-48s56 18 56 40c0 14-12 18-24 22-10 4-8 16-2 22 6 8-4 18-26 18-42 0-70-20-70-54z', 'url(#gWoodLt)', 'filter="url(#fWood)"') + E(126, 228, 9, 7, '#2a1a10');
      if (clean) st.L.blobs.forEach((c, i) => { s += E(62 + i * 22, 200, 9, 8, paint[c]) + E(59 + i * 22, 197, 3, 2, '#fff', 'opacity=".4"'); });
      else s += E(94, 208, 50, 30, '#4a3a26', 'filter="url(#fFuzz)" opacity=".9"') + E(80, 200, 20, 12, '#3a2a1a', 'opacity=".6"');
      // the little cabinet, made like a house: five shutters in a row
      const sp = st.run.pz.shutters, v = done(st, 'shutters') ? st.L.lit : sp ? sp.v : [0, 0, 0, 0, 0];
      s += shadow(260, 288, 60, 5, .5) + P('M190 186L260 152L330 186z', 'url(#gWoodDk)') + R(196, 184, 128, 100, 'url(#gWood)', 'filter="url(#fWoodV)"');
      v.forEach((o, i) => { const x = 204 + i * 24; s += R(x, 200, 18, 28, o ? '#ffd36a' : 'url(#gWoodLt)') + (o ? '' : Ln(x + 2, 208, x + 16, 208, '#3a2010', 1) + Ln(x + 2, 216, x + 16, 216, '#3a2010', 1)); });
      s += done(st, 'shutters') ? R(206, 242, 108, 36, '#140a04', 'rx="2"') + glow(260, 260, 40, 'Warm', .4) : R(206, 242, 108, 36, 'url(#gWoodLt)', 'rx="2"') + C(300, 260, 3, 'url(#gGold)');
      // the shelf of jars
      s += R(20, 324, 320, 10, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(20, 334, 320, 3, '#0007');
      ['#d83a2a', '#e0b04a', '#3a6ad8', '#7a3a8a', '#3aa84a', '#f0f0e0', '#2a2a2a', '#c8602a', '#5ab4c8'].forEach((c, i) => { const x = 32 + i * 33; s += R(x, 296, 24, 28, c, 'rx="4"') + R(x, 296, 24, 28, 'url(#gGlass)', 'rx="4"') + R(x - 1, 292, 26, 6, '#5a5048', 'rx="2"'); });
      // the canvases, tied, or loose with their colour tests on show
      s += shadow(116, 522, 90, 8, .6) + P('M30 520l18-140h132l14 140z', '#5a361d') + P('M40 520l16-130h124l12 130z', '#efe6d0');
      if (!done(st, 'string')) s += P('M36 520l16-140h130l14 140z', '#d8ccb0') + R(52, 392, 128, 120, 'none', 'stroke="#7a4a2a" stroke-width="5" stroke-opacity=".6"') + Ln(30, 450, 196, 450, '#c8a86a', 3) + Ln(114, 380, 116, 520, '#c8a86a', 3) + C(115, 450, 5, '#c8a86a');
      else {
        s += P('M48 520l14-128h120l12 128z', '#c8b48a') + R(62, 402, 112, 106, '#efe6d0') + R(62, 402, 112, 106, '#000', 'filter="url(#fGrain)"');
        Object.entries(st.L.colours).forEach(([c, n], i) => { const x = 82 + (i % 2) * 52, y = 418 + Math.floor(i / 2) * 46; s += R(x, y, 26, 22, paint[c], 'filter="url(#fChalk)"') + T(x + 40, y + 11, 16, '#3a2410', n, 'font-family="Georgia,serif"'); });
        s += P('M44 520c20-8 40 6 60-4', 'none', 'stroke="#c8a86a" stroke-width="3"');
      }
      // a roll of canvas
      s += shadow(286, 510, 54, 6) + R(236, 466, 100, 40, '#e8e0cc', 'rx="20" filter="url(#fCloth)"') + R(236, 466, 100, 12, '#fff', 'rx="6" opacity=".25"') + E(316, 486, 12, 20, '#d0c6ae') + E(316, 486, 5, 8, '#8a7a5a');
      return s + atticLight() + vignette();
    },
    hatch(st) {
      const out = done(st, 'out'), free = done(st, 'padlock');
      let s = atticRoom();
      // the round window
      s += C(270, 170, 46, 'url(#gWoodLt)', 'filter="url(#fWood)"') + C(270, 170, 37, 'url(#gNight)')
        + [...Array(9)].map((_, i) => { const x = 244 + (i * 17) % 52, y = 140 + (i * 23) % 56; return Ln(x, y, x - 3, y + 12, 'url(#gRain)', 1.1); }).join('')
        + P('M234 196c12-10 22-6 34-12s24-4 38 2v6c-24 14-50 14-72 4z', '#05081a') + C(270, 170, 37, 'url(#gGlass)') + Ln(233, 170, 307, 170, '#5a361d', 4) + Ln(270, 133, 270, 207, '#5a361d', 4);
      // a sketch pinned to the wall
      s += R(70, 150, 60, 74, '#efe6d0', 'transform="rotate(-4 100 187)"') + P('M80 206c10-30 30-40 40-24', 'none', 'stroke="#3a3040" stroke-width="2" transform="rotate(-4 100 187)"') + C(100, 152, 3, '#d83a2a');
      // the trunk
      s += shadow(82, 432, 64, 8) + R(22, 352, 120, 78, 'url(#gWood)', 'rx="6" filter="url(#fWoodV)"') + P('M22 358c0-22 26-30 60-30s60 8 60 30z', 'url(#gWoodLt)', 'filter="url(#fWood)"')
        + [46, 118].map(x => R(x - 5, 330, 10, 100, 'url(#gGold)', 'opacity=".8"')).join('') + R(74, 356, 16, 18, 'url(#gGold)', 'rx="2"');
      // the trapdoor in the floor
      s += P('M106 478h148l18 76H88z', '#1a0c04');
      if (out) s += P('M112 482h136l15 68H97z', '#f6e2b0') + glow(180, 520, 120, 'Warm', 1) + P('M112 482l18-112h100l18 112z', 'url(#gWood)', 'filter="url(#fWoodV)"') + R(166, 400, 28, 8, '#3a3e44', 'rx="3"');
      else {
        s += P('M112 482h136l15 68H97z', 'url(#gWood)', 'filter="url(#fWood)"') + [140, 180, 220].map(x => Ln(x, 482, x + (x - 180) * .2, 550, '#1a0c04', 1.6, 'stroke-opacity=".6"')).join('')
          + R(118, 488, 20, 8, '#3a3e44', 'rx="2"') + R(222, 488, 20, 8, '#3a3e44', 'rx="2"');
        // the staple and its padlock, or the padlock lying open
        s += P('M172 516v-10a8 8 0 0 1 16 0v10', 'none', 'stroke="#5a5e62" stroke-width="4"');
        s += free ? '<g transform="rotate(30 214 534)">' + R(200, 522, 28, 26, 'url(#gIron)', 'rx="5"') + P('M206 522v-12a8 8 0 0 1 16 0', 'none', 'stroke="#8a929c" stroke-width="4"') + '</g>'
          : P('M170 510v-10a10 10 0 0 1 20 0v10', 'none', 'stroke="#8a929c" stroke-width="4"') + R(162, 508, 36, 34, 'url(#gIron)', 'rx="6"') + [0, 1, 2, 3].map(i => R(166 + i * 7.5, 520, 5, 10, '#d8dee4', 'rx="1"')).join('');
      }
      // the loose board, and what is under it
      if (!done(st, 'board')) s += R(278, 504, 72, 16, 'url(#gWoodLt)', 'filter="url(#fWood)" transform="rotate(-3 314 512)"') + R(278, 518, 72, 3, '#0008');
      else {
        s += R(280, 504, 66, 22, '#0c0604') + '<g transform="rotate(-24 300 500)">' + R(270, 470, 72, 16, 'url(#gWoodLt)', 'filter="url(#fWood)"') + '</g>';
        if (!done(st, 'ring')) s += item('ring', 314, 515, .9);
      }
      return s + atticLight() + vignette();
    },
    cabinet(st) {
      const pz = lockOf(st, 'shutters').pz, open = done(st, 'shutters'), v = open ? pz.answer : st.pz.v;
      let s = R(0, 0, W, H, 'url(#gWallCream)') + grain(0, 0, W, H) + R(0, 0, W, H, '#000', 'opacity=".3"');
      s += shadow(180, 548, 150, 16, .7) + P('M24 206L180 112L336 206z', 'url(#gWoodDk)', 'filter="url(#fWood)"') + R(30, 204, 300, 336, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(30, 204, 300, 336, 'none', 'stroke="#1a0c04" stroke-opacity=".6" stroke-width="3"');
      // five shutters, like the windows of a house
      v.forEach((o, i) => {
        const x = 46 + i * 56;
        s += `<g data-pz="${i}" class="pzk" role="button" aria-label="Shutter ${i + 1}: ${o ? 'open' : 'shut'}">` + R(x, 236, 44, 84, '#140a04', 'rx="3"');
        s += o ? R(x + 4, 240, 36, 76, '#ffd36a', 'opacity=".85"') + glow(x + 22, 278, 40, 'Candle', .7) + R(x - 10, 238, 10, 80, 'url(#gWoodLt)') + R(x + 44, 238, 10, 80, 'url(#gWoodLt)')
          : R(x, 236, 44, 84, 'url(#gWoodLt)', 'rx="3" filter="url(#fWoodV)"') + [250, 264, 278, 292, 306].map(y => Ln(x + 4, y, x + 40, y, '#3a2010', 1.4, 'stroke-opacity=".7"')).join('') + Ln(x + 22, 238, x + 22, 318, '#3a2010', 1.4);
        s += T(x + 22, 336, 12, '#e8d8b8', i + 1, 'font-family="Georgia,serif" opacity=".7"') + R(x - 6, 230, 56, 112, 'transparent') + '</g>';
      });
      // the lower door: shut, or open on the tin and the knife
      if (!open) s += R(56, 380, 248, 140, 'url(#gWoodLt)', 'rx="4" filter="url(#fWoodV)"') + R(68, 392, 224, 116, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"') + C(280, 450, 6, 'url(#gGold)');
      else {
        s += R(56, 380, 248, 140, '#120804', 'rx="4"') + R(56, 500, 248, 6, '#3a2010') + P('M56 380l-30 14v120l30 6z', 'url(#gWoodLt)', 'filter="url(#fWoodV)"');
        if (!done(st, 'turps')) s += item('turps', 120, 460, 1.9);
        if (!done(st, 'knife')) s += item('knife', 244, 464, 1.6, 30);
      }
      return s + glow(-30, 80, 420, 'Warm', .5) + vignette(.9);
    },
    padlock(st) {
      let s = R(0, 0, W, H, 'url(#gWood)', 'filter="url(#fWood)"') + R(0, 0, W, H, '#000', 'opacity=".3"');
      s += P('M100 250V170a80 80 0 0 1 160 0v80', 'none', 'stroke="url(#gSteel)" stroke-width="26"') + P('M100 250V170a80 80 0 0 1 160 0v80', 'none', 'stroke="#000" stroke-opacity=".25" stroke-width="4"');
      s += shadow(180, 540, 140, 16, .7) + R(44, 240, 272, 290, 'url(#gIron)', 'rx="28"') + R(44, 240, 272, 290, '#000', 'rx="28" filter="url(#fGrain)"') + R(44, 240, 272, 290, 'none', 'rx="28" stroke="#1a1c1e" stroke-width="3"')
        + R(60, 256, 240, 10, '#fff', 'rx="5" opacity=".12"');
      s += wheels(lockOf(st, 'padlock').pz, st.pz, 180, 390, { w: 44, gap: 56, face: 'url(#gSteel)', ink: '#1a1e22', dim: '#3a4048' });
      return s + atticLight() + vignette(.9);
    },
  };

  // ------------------------------------------------------------------ THE BEEHIVE BOX
  // a honey-gold box on green baize, carved with a honeycomb and with bees; count them as you turn
  function hiveScene(st, inner) {
    let s = R(0, 0, W, H, '#120c06') + glow(180, 280, 360, 'Warm', .3)
      + R(0, 404, W, 236, 'url(#gWoodDk)', 'filter="url(#fWood)"') + R(0, 404, W, 6, '#3a2010')
      + P('M10 448h340l10 192H0z', '#24442a', 'filter="url(#fCloth)"') + P('M10 448h340', 'none', 'stroke="#d6a94a" stroke-opacity=".4" stroke-width="2"');
    s += shadow(180, 500, 160, 22, .75);
    s += P('M66 150h228l16 76H50z', 'url(#gHoneyTop)') + P('M66 150h228l16 76H50z', 'url(#pHex)') + P('M78 158h204l11 60H67z', 'none', 'stroke="#5a3a0a" stroke-opacity=".5" stroke-width="2"');
    s += R(50, 226, 260, 246, 'url(#gHoney)') + R(50, 226, 260, 246, 'url(#pHex)') + R(50, 226, 260, 246, '#000', 'filter="url(#fGrain)"') + R(50, 226, 260, 8, '#6a4210') + R(50, 464, 260, 8, '#6a4210');
    for (const [x, h] of [[74, 14], [132, 22], [220, 12], [286, 18]]) s += P(`M${x - 5} 234c0 ${h} 10 ${h} 10 0z`, '#c8861a');
    s += inner;
    if (done(st, 'out')) s += glow(180, 320, 260, 'White', .9);
    return s + glow(-60, 300, 420, 'Candle', .9) + vignette(1.1);
  }
  // a carved bee: striped body, two wings
  const bee = (x, y, k = 1.2, rot = 0) => `<g class="bee" transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">` + E(-4, -7, 6, 4, '#f4ecd0', 'opacity=".85" transform="rotate(-30 -4 -7)"') + E(4, -7, 6, 4, '#f4ecd0', 'opacity=".85" transform="rotate(30 4 -7)"')
    + E(0, 0, 9, 6, '#f0b020') + R(-4, -5.6, 2.6, 11.2, '#2a1a04') + R(1.6, -5.6, 2.6, 11.2, '#2a1a04') + C(-9, 0, 3.4, '#2a1a04') + E(0, 0, 9, 6, 'none', 'stroke="#2a1a04" stroke-width="1"') + '</g>';
  const bees = (st, side) => ({ right: [[96, 268, 10], [262, 262, -15], [180, 304, 0], [104, 366, 20], [252, 372, -10]], back: [[104, 262, 15], [256, 382, -20]], left: [[86, 262, -10], [276, 270, 25], [84, 404, 5], [182, 432, -15]], front: [] })[side]
    .slice(0, st.L.bees[side]).map(([x, y, r]) => bee(x, y, 1.3, r)).join('');
  // a flat-topped hexagon, and the ring of six round a middle one (clockwise from the top)
  const hex = (x, y, r, fill, ex = '') => P('M' + [0, 60, 120, 180, 240, 300].map(a => `${f(x + r * Math.cos(a * Math.PI / 180))} ${f(y + r * Math.sin(a * Math.PI / 180))}`).join('L') + 'z', fill, ex);
  const ring6 = (x, y, d) => [-90, -30, 30, 90, 150, 210].map(a => [x + d * Math.cos(a * Math.PI / 180), y + d * Math.sin(a * Math.PI / 180)]);
  const { f } = Art;
  const hive = {
    front(st) {
      const pz = lockOf(st, 'comb').pz, sp = st.run.pz.comb, v = done(st, 'comb') ? pz.answer : sp ? sp.v : pz.answer.map(() => 0);
      let s = R(110, 262, 140, 136, '#3a2408', 'rx="12"') + R(110, 262, 140, 136, 'none', 'rx="12" stroke="#6a4210" stroke-width="3"') + hex(180, 330, 16, '#5a3a0a');
      ring6(180, 330, 30).forEach(([x, y], i) => { s += hex(x, y, 16, v[i] ? '#ffc840' : '#2a1804', 'stroke="#6a4210" stroke-width="2"') + (v[i] ? glow(x, y, 24, 'Warm', .6) : ''); });
      if (!done(st, 'comb')) s += R(110, 410, 140, 42, '#5a3a0a', 'rx="4"') + R(114, 414, 132, 34, 'url(#gHoneyTop)', 'rx="3"');
      else {
        s += R(110, 410, 140, 42, '#140a02', 'rx="4"') + P('M100 446h160l10 34H90z', 'url(#gHoneyTop)') + R(100, 446, 160, 6, '#3a2408');
        if (!done(st, 'bit')) s += item('keyBit', 180, 431, .9);
      }
      // the lid's lock: three number wheels on its front edge
      const lifted = done(st, 'lidDial'), nums = lifted ? lockOf(st, 'lidDial').pz.answer : ['', '', ''];
      s += shadow(180, 252, 40, 5, .5) + R(146, 196, 68, 52, 'url(#gBrassBody)', 'rx="6"') + R(146, 196, 68, 52, 'none', 'rx="6" stroke="#5a3e10" stroke-width="2"');
      nums.forEach((n, i) => { const x = 158 + i * 22; s += R(x - 8, 208, 16, 28, '#1a1208', 'rx="3"') + R(x - 6, 210, 12, 24, '#efe2c4', 'rx="2"') + (n !== '' ? T(x, 222, 13, '#3a2410', n, 'font-family="Georgia,serif"') : T(x, 222, 12, '#3a241080', '?', 'font-family="Georgia,serif"')); });
      if (lifted) s += glow(180, 222, 50, 'Warm', .5);
      return hiveScene(st, s);
    },
    right(st) {
      let s = bees(st, 'right') + R(146, 418, 68, 10, '#140a02', 'rx="3"');
      if (!done(st, 'tab')) s += R(168, 404, 24, 18, '#efe2c4', 'rx="2"') + Ln(172, 410, 188, 410, '#8a7a5a', 1);
      else s += '<g transform="rotate(-6 180 432)">' + R(132, 420, 96, 26, '#efe2c4', 'rx="2"') + [138, 150].map((x, i) => Ln(x, 428 + i * 8, x + 76, 428 + i * 8, '#6a5a40', 1.6)).join('') + '</g>';
      return hiveScene(st, s);
    },
    back(st) {
      let s = bees(st, 'back') + hex(180, 300, 30, 'none', 'stroke="#6a4210" stroke-width="4"') + C(180, 300, 3.4, '#140a02');
      if (done(st, 'poke')) s += Ln(180, 274, 180, 296, '#c8ccd0', 2);
      s += R(140, 416, 80, 10, '#140a02', 'rx="3"');
      if (done(st, 'poke') && !done(st, 'bow')) s += item('beeHead', 180, 431, .85);
      return hiveScene(st, s);
    },
    left(st) {
      const slid = done(st, 'slider');
      let s = bees(st, 'left') + P('M232 424l20-6 14 8 20-10 22 4', 'none', 'stroke="#3a2408" stroke-width="3"');
      if (!done(st, 'needle')) s += Ln(242, 428, 302, 414, '#d8dee4', 2.2) + C(300, 414, 2.4, 'none', 'stroke="#5a626c" stroke-width="1"');
      if (slid) s += R(130, 270, 100, 100, '#140a02', 'rx="10"') + P('M168 312a12 12 0 1 1 24 0c0 8-6 10-6 14v14h-12v-14c0-4-6-6-6-14z', '#000');
      s += `<g${slid ? ' transform="translate(0 -74)"' : ''}>` + R(130, 270, 100, 100, 'url(#gHoneyTop)', 'rx="10"') + R(130, 270, 100, 100, 'none', 'rx="10" stroke="#6a4210" stroke-width="3"')
        + hex(180, 320, 26, 'none', 'stroke="#6a4210" stroke-width="3"') + hex(180, 320, 12, '#c8861a') + '</g>';
      return hiveScene(st, s);
    },
    lid(st) {
      const open = done(st, 'lidDial');
      let s = R(0, 0, W, H, 'url(#gHoneyTop)') + R(0, 0, W, H, 'url(#pHex)') + R(0, 0, W, H, '#000', 'opacity=".25"');
      s += shadow(180, 392, 110, 10, .5) + R(96, 222, 168, 160, 'url(#gBrassBody)', 'rx="14"') + R(96, 222, 168, 160, 'none', 'rx="14" stroke="#5a3e10" stroke-width="2"');
      s += wheels(lockOf(st, 'lidDial').pz, st.pz, 180, 302, { w: 44, gap: 52 });
      s += T(180, 196, 13, '#3a2410', 'THE HIVE', 'letter-spacing="4" font-family="Georgia,serif"');
      if (!open) s += R(80, 424, 220, 92, 'url(#gHoney)', 'rx="6"') + R(80, 424, 220, 92, 'none', 'rx="6" stroke="#5a3a0a" stroke-opacity=".6" stroke-width="2"');
      else {
        s += R(80, 424, 220, 92, '#140a02', 'rx="6"') + R(88, 432, 204, 76, '#3a2a10', 'rx="4" filter="url(#fCloth)"') + P('M80 424l-12-34h244l-12 34z', 'url(#gHoneyTop)');
        if (!done(st, 'stem')) s += item('stem', 146, 468, 1.5);
        // the pressed flower: six petals clockwise from the top, some dyed gold
        s += R(206, 432, 80, 74, '#efe6d0', 'rx="2" transform="rotate(4 246 469)"');
        ring6(246, 469, 18).forEach(([x, y], i) => { s += E(x, y, 9, 9, st.L.petals[i] ? '#e8b020' : '#d8d0e0', 'stroke="#8a7a5a" stroke-width="1"'); });
        s += C(246, 469, 7, '#8a5a14');
      }
      return s + glow(-40, 120, 420, 'Candle', .6) + vignette(.9);
    },
    comb(st) {
      const pz = lockOf(st, 'comb').pz, solved = done(st, 'comb'), v = solved ? pz.answer : st.pz.v;
      let s = R(0, 0, W, H, 'url(#gHoney)') + R(0, 0, W, H, 'url(#pHex)') + R(0, 0, W, H, '#000', 'opacity=".35"');
      s += shadow(180, 490, 150, 18, .7) + C(180, 340, 150, '#3a2408') + C(180, 340, 150, 'none', 'stroke="#6a4210" stroke-width="5"');
      s += hex(180, 340, 46, '#5a3a0a', 'stroke="#2a1804" stroke-width="3"') + bee(180, 342, 2.4);
      ring6(180, 340, 80).forEach(([x, y], i) => {
        s += `<g data-pz="${i}" class="pzk" role="button" aria-label="Cell ${i + 1}: ${v[i] ? 'lit' : 'dark'}">` + hex(x, y, 44, v[i] ? '#ffc840' : '#2a1804', 'stroke="#6a4210" stroke-width="3"')
          + (v[i] ? hex(x, y, 30, '#fff0a0', 'opacity=".5"') + glow(x, y, 60, 'Warm', .7) : hex(x, y, 30, '#000', 'opacity=".25"')) + hex(x, y, 44, 'transparent') + '</g>';
      });
      return s + glow(-40, 120, 420, 'Candle', .6) + vignette(.9);
    },
  };

  // ------------------------------------------------------------------ THE POST OFFICE
  // drawn as it is; the dark on top comes from the screen until the main switches are set
  const postOn = st => done(st, 'power');
  const postRoom = () => room({ wall: 'url(#gWallPost)', paper: 'url(#pStripe)', floorY: 500, beams: false }) + R(0, 330, W, 154, 'url(#pPanel)', 'opacity=".8"');
  const postLight = st => postOn(st) ? R(0, 0, W, H, '#ffcf7a', 'opacity=".06" style="mix-blend-mode:screen" pointer-events="none"') : R(0, 0, W, H, '#0a0c18', 'opacity=".3" pointer-events="none"');
  const postStamp = (x, y, n, i) => R(x, y, 26, 29, '#f8f2e2', 'stroke="#d8ccb0" stroke-dasharray="2 2"') + R(x + 3, y + 3, 20, 15, ['#c8402a', '#3a6a8a', '#5a8a3a', '#8a5a2a'][i % 4]) + T(x + 13, y + 23, 9, '#3a2410', n);
  // what is in each pigeonhole, drawn in a cell w wide whose floor is at y + h; k scales it (1 in close-up)
  const holeThing = {
    12: (x, y, w, h, k) => C(x + w / 2, y + h - 13 * k, 13 * k, '#c8b898') + P(`M${x + w / 2 - 11 * k} ${y + h - 18 * k}c8 ${6 * k} 16 ${6 * k} 22 ${-2 * k}M${x + w / 2 - 12 * k} ${y + h - 10 * k}c8 ${6 * k} 18 ${4 * k} 24 ${-4 * k}M${x + w / 2 - 4 * k} ${y + h - 26 * k}c-4 ${8 * k} -2 ${18 * k} 4 ${24 * k}`, 'none', `stroke="#8a7a5a" stroke-width="${1.4 * k}"`)
      + P(`M${x + w / 2 + 12 * k} ${y + h - 8 * k}c${8 * k} ${2 * k} ${14 * k} ${6 * k} ${22 * k} ${8 * k}`, 'none', `stroke="#c8b898" stroke-width="${1.6 * k}"`),
    13: (x, y, w, h, k) => `<g transform="rotate(-8 ${x + w / 2} ${y + h})">` + R(x + w / 2 - 24 * k, y + h - 36 * k, 48 * k, 34 * k, '#e8e0cc') + R(x + w / 2 + 10 * k, y + h - 32 * k, 10 * k, 12 * k, '#c8402a') + Ln(x + w / 2 - 20 * k, y + h - 24 * k, x + w / 2 + 4 * k, y + h - 24 * k, '#6a5a40', k) + Ln(x + w / 2 - 20 * k, y + h - 16 * k, x + w / 2 + 6 * k, y + h - 16 * k, '#6a5a40', k) + Ln(x + w / 2 - 20 * k, y + h - 9 * k, x + w / 2, y + h - 9 * k, '#6a5a40', k) + '</g>',
    15: (x, y, w, h, k) => [[-10, -4, -20, '#c8602a'], [2, -3, 15, '#a8402a'], [10, -5, -5, '#c8802a'], [-2, -7, 40, '#b8502a']].map(([dx, dy, a, c]) => E(x + w / 2 + dx * k, y + h + dy * k, 10 * k, 4 * k, 'none', `stroke="${c}" stroke-width="${1.8 * k}" transform="rotate(${a} ${x + w / 2 + dx * k} ${y + h + dy * k})"`)).join(''),
    17: (x, y, w, h, k) => `<g transform="rotate(-14 ${x + w / 2} ${y + h - 6 * k})">` + R(x + w / 2 - 26 * k, y + h - 8 * k, 34 * k, 3.4 * k, '#9aa4ae', `rx="${1.6 * k}"`) + E(x + w / 2 + 16 * k, y + h - 6.4 * k, 10 * k, 6 * k, '#b8c0c8') + E(x + w / 2 + 17 * k, y + h - 7.4 * k, 6 * k, 3 * k, '#e8eef2', 'opacity=".6"') + '</g>',
    18: (x, y, w, h, k) => P(`M${x} ${y + 2}l${18 * k} 0M${x} ${y + 2}l0 ${18 * k}M${x} ${y + 2}l${14 * k} ${12 * k}M${x + 6 * k} ${y + 2}c0 ${5 * k} ${-1 * k} ${6 * k} ${-6 * k} ${6 * k}M${x + 12 * k} ${y + 2}c0 ${9 * k} ${-3 * k} ${12 * k} ${-12 * k} ${12 * k}`, 'none', `stroke="#c8c0b0" stroke-opacity=".45" stroke-width="${.7 * k}"`)
      + [[-14, -2], [-4, -1], [8, -2], [16, -1], [2, -3]].map(([dx, dy]) => E(x + w / 2 + dx * k, y + h + dy * k, 3 * k, 1 * k, '#6a5e50', 'opacity=".7"')).join(''),
    19: (x, y, w, h, k) => P(`M${x + w / 2 - 22 * k} ${y + h}c${-2 * k} ${-10 * k} 0 ${-16 * k} ${6 * k} ${-18 * k}l${2 * k} ${-12 * k}c0 ${-4 * k} ${5 * k} ${-4 * k} ${5 * k} 0l0 ${10 * k}l${2 * k} ${-14 * k}c0 ${-4 * k} ${5 * k} ${-4 * k} ${5 * k} 0l0 ${14 * k}l${3 * k} ${-12 * k}c${1 * k} ${-4 * k} ${6 * k} ${-3 * k} ${5 * k} ${1 * k}l${-2 * k} ${14 * k}l${6 * k} ${-6 * k}c${3 * k} ${-3 * k} ${7 * k} 0 ${4 * k} ${3 * k}l${-8 * k} ${12 * k}c${-2 * k} ${4 * k} ${-2 * k} ${6 * k} ${-2 * k} ${8 * k}z`, '#5a3a6a') + R(x + w / 2 - 22 * k, y + h - 4 * k, 22 * k, 4 * k, '#3a2448'),
  };
  // the stamp safe as seen across the room: the same face as in close-up, a third the size
  const safeFace = (st, x, y) => {
    let s = dkHung(x, y, 100, 163, 5, .3) + shadow(x + 50, y + 164, 56, 5) + R(x, y, 100, 163, 'url(#gIron)', 'rx="5"') + R(x, y, 100, 163, '#000', 'rx="5" filter="url(#fGrain)"') + R(x, y, 100, 163, 'none', 'rx="5" stroke="#1a1c1e" stroke-width="1.5"')
      + [[6, 6], [94, 6], [6, 157], [94, 157]].map(([dx, dy]) => C(x + dx, y + dy, 2, 'url(#gSteel)')).join('') + R(x + 17, y + 15, 66, 25, '#0a1410', 'rx="3"') + [0, 1, 2, 3].map(i => R(x + 26 + i * 13, y + 27, 8, 2, '#2a6a3a')).join('');
    for (let i = 0; i < 12; i++) s += R(x + 21 + (i % 3) * 20.7, y + 47 + Math.floor(i / 3) * 20.7, 16, 16, 'url(#gSteel)', 'rx="3"') + R(x + 21 + (i % 3) * 20.7, y + 47 + Math.floor(i / 3) * 20.7, 16, 16, 'none', 'rx="3" stroke="#3a3e44"');
    if (!done(st, 'safe')) s += R(x + 7, y + 131, 86, 28, '#2a2e32', 'rx="2"') + R(x + 10, y + 134, 80, 22, 'none', 'stroke="#4a5058" rx="2"') + R(x + 43, y + 143, 14, 4, '#8a929c', 'rx="2"');
    else {
      s += R(x + 7, y + 131, 86, 28, '#0a0806', 'rx="2"') + dkQuad([[x + 7, y + 159], [x + 93, y + 159], [x + 97, y + 172], [x + 3, y + 172]], '#2a2e32');
      if (!done(st, 'yardKey')) s += item('yardKey', x + 29, y + 145, .5);
      s += `<g transform="rotate(3 ${x + 70} ${y + 145})">` + R(x + 54, y + 134, 36, 23, '#efe2c4') + st.L.night.map((u, i) => R(x + 59 + i * 6, y + 139 + (u ? 0 : 7), 3.4, 6, '#c8302a')).join('') + '</g>';
    }
    return s;
  };
  const post = {
    counter(st) {
      const on = postOn(st);
      let s = postRoom() + pendant(180, on);
      s += dkHung(124, 96, 112, 28) + R(124, 96, 112, 28, '#7a1a1a', 'rx="4"') + R(126, 98, 108, 24, 'none', 'stroke="#d6a94a" stroke-opacity=".5" rx="3"') + T(180, 110, 12, '#f4e8c8', 'POST OFFICE', 'letter-spacing="3" font-family="Georgia,serif"');
      // the sheet of stamps, framed under glass on the wall; the stamp lamp makes some glow
      s += Ln(56, 157, 100, 134, '#2a1a10', 1.2) + Ln(144, 157, 100, 134, '#2a1a10', 1.2) + C(100, 134, 2.4, '#8a6420') + dkHung(30, 156, 140, 116, 3) + R(30, 156, 140, 116, '#3a2414', 'rx="3"') + R(36, 162, 128, 104, '#efe6d0');
      const at = i => [40 + (i % 4) * 31, 166 + Math.floor(i / 4) * 33];
      st.L.stamps.forEach((n, i) => { s += postStamp(...at(i), n, i); });
      const marks = st.L.glow.map(i => { const [x, y] = at(i); return R(x - 2, y - 2, 30, 33, '#b48cff', 'opacity=".3" rx="3"') + R(x - 3, y - 3, 32, 35, 'none', 'stroke="#efe0ff" stroke-width="3" rx="3"') + C(x + 13, y + 10, 22, 'url(#gGlowUv)', 'opacity=".6" style="mix-blend-mode:screen"') + T(x + 13, y + 23, 10, '#1a0a3a', st.L.stamps[i]); }).join('');
      if (done(st, 'stamps')) s += marks;
      else if (st.beam && st.run.held === 'uv') s += `<g mask="url(#mReveal)">${marks}</g>`;
      s += R(36, 162, 128, 104, 'url(#gGlass)');
      // the parcel scale on the counter, and the stamp safe
      s += shadow(78, 340, 36, 4) + R(48, 326, 60, 14, '#3a3e44', 'rx="3"') + R(64, 306, 28, 22, '#e8e0cc', 'rx="3"') + Ln(78, 312, 84, 320, '#c8302a', 1.6) + R(76, 300, 4, 7, '#5a5e64') + E(78, 300, 34, 6, 'url(#gSteel)') + E(78, 299, 30, 4, '#fff', 'opacity=".15"')
        + R(98, 318, 22, 16, '#c8a878', 'rx="1"') + Ln(98, 326, 120, 326, '#6a4a2a', 1.2) + Ln(109, 318, 109, 334, '#6a4a2a', 1.2);
      s += safeFace(st, 214, 174);
      // the counter and its drawer
      s += shadow(180, 504, 180, 10, .7) + R(14, 336, 332, 16, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(14, 350, 332, 4, '#0008') + R(22, 354, 316, 146, 'url(#gWood)', 'filter="url(#fWoodV)"');
      s += R(196, 368, 128, 116, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"') + R(22, 470, 316, 30, '#000', 'opacity=".25"');
      if (!done(st, 'drawer')) s += R(58, 360, 116, 38, 'url(#gWoodLt)', 'rx="3" filter="url(#fWoodV)"') + R(108, 374, 16, 10, 'url(#gGold)', 'rx="2"') + C(116, 379, 1.6, '#1a0c04');
      else {
        s += dkDrawerOut(58, 360, 116, 38, 32) + R(108, 406, 16, 10, 'url(#gGold)', 'rx="2"') + E(84, 384, 12, 3, '#efe2c4', 'opacity=".6"');
        if (!done(st, 'uv')) s += item('uv', 122, 376, .62, 80);
      }
      return s + postLight(st) + vignette();
    },
    sorting(st) {
      const on = postOn(st);
      let s = postRoom() + pendant(120, on);
      // the sorting table, the pigeonhole case standing on it, parcels on the shelf below
      s += shadow(120, 502, 104, 8, .6) + R(20, 312, 200, 10, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(20, 322, 200, 3, '#0008') + [26, 206].map(x => R(x, 322, 8, 178, 'url(#gWoodDk)')).join('') + R(26, 440, 188, 6, 'url(#gWoodDk)')
        + [[44, 408, 46, 32, '#b08a5a'], [94, 418, 36, 22, '#c8a070'], [150, 412, 40, 28, '#a07848']].map(([x, y, w, h, c]) => R(x, y, w, h, c, 'rx="1"') + Ln(x + w / 2, y, x + w / 2, y + h, '#5a3a1a', 1.2) + Ln(x, y + h / 2, x + w, y + h / 2, '#5a3a1a', 1.2) + R(x + 4, y + 4, 12, 8, '#efe2c4', 'opacity=".8"')).join('');
      s += R(28, 136, 184, 176, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(24, 130, 192, 8, 'url(#gWoodLt)', 'rx="1"');
      for (let i = 0; i < 9; i++) {
        const n = 11 + i, x = 36 + (i % 3) * 60, y = 144 + Math.floor(i / 3) * 56;
        s += R(x, y, 52, 40, '#140a04') + R(x, y, 52, 10, '#000', 'opacity=".4"') + R(x - 2, y + 40, 56, 8, 'url(#gWoodLt)') + R(x + 19, y + 41.5, 14, 5, '#d6a94a', 'rx="1"') + T(x + 26, y + 44.2, 4, '#3a2410', n);
        if (holeThing[n]) s += holeThing[n](x, y, 52, 40, .5);
        if (n === st.L.box && !done(st, 'battery')) s += R(x + 12, y + 24, 28, 15, '#efe2c4', `transform="rotate(4 ${x + 26} ${y + 32})"`);
      }
      // the post bike against the wall, its lamp on the handlebars
      const wh = (x, y) => C(x, y, 30, 'none', 'stroke="#1a1a1a" stroke-width="5"') + C(x, y, 3, '#8a929c') + [0, 30, 60, 90, 120, 150].map(a => { const c = Math.cos(a * Math.PI / 180) * 27, d = Math.sin(a * Math.PI / 180) * 27; return Ln(x - c, y - d, x + c, y + d, '#8a929c', .8); }).join('');
      s += '<g transform="translate(-14 0)">' + shadow(272, 500, 84, 6, .6) + wh(232, 468) + wh(318, 468)
        + P('M232 468l34 0 -8-52M266 468l42-46M258 416h50M232 468l26-52M308 418l10 50', 'none', 'stroke="#c8302a" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"')
        + R(248, 404, 22, 7, '#2a2a2a', 'rx="3"') + Ln(258, 411, 258, 418, '#3a3e44', 3) + Ln(308, 418, 304, 396, '#3a3e44', 3.4) + Ln(292, 394, 314, 398, '#2a2a2a', 4) + C(266, 468, 7, 'none', 'stroke="#3a3e44" stroke-width="2"')
        + R(302, 404, 44, 30, '#5a4a30', 'rx="2" opacity=".25"') + R(302, 404, 44, 30, 'none', 'stroke="#6a5a3a" stroke-width="2.4" rx="2"') + [313, 324, 335].map(x => Ln(x, 404, x, 434, '#6a5a3a', 1.6)).join('') + Ln(302, 419, 346, 419, '#6a5a3a', 1.4) + Ln(318, 434, 318, 448, '#3a3e44', 2);
      if (!done(st, 'deadLamp')) s += Ln(310, 398, 306, 394, '#3a3e44', 2.4) + R(300, 384, 22, 15, '#c8302a', 'rx="5"') + R(302, 386, 14, 3, '#fff', 'rx="1.5" opacity=".3"') + E(322, 391.5, 3.4, 7.4, '#3a3e44') + E(323, 391.5, 2, 5.6, '#e8e0c8', 'opacity=".6"');
      s += '</g>';
      // the mail sack on the floor, or lying tipped over with the letters spilled out of it
      if (!done(st, 'sack')) s += shadow(104, 512, 64, 6) + P('M48 512c-10-50 0-90 30-104h52c30 14 40 54 30 104z', '#8a7a5a', 'filter="url(#fCloth)"') + P('M78 408c-4-10 4-16 8-10 6-8 16-8 20 0 6-8 14-4 12 10', '#7a6a4a') + P('M76 410c12-6 44-6 56 0', 'none', 'stroke="#5a4a30" stroke-width="5"') + T(104, 466, 18, '#5a4a30', 'MAIL', 'letter-spacing="3"') + P('M60 440c4 30 4 50 0 66', 'none', 'stroke="#000" stroke-opacity=".15" stroke-width="6"');
      else {
        s += shadow(92, 516, 66, 6) + P('M30 512c-6-20 0-40 22-48 30-8 60-6 76 2l8 46c-24 8-70 10-106 0z', '#8a7a5a', 'filter="url(#fCloth)"') + E(132, 490, 9, 24, '#2a2014') + P('M52 470c10 8 10 30 4 40', 'none', 'stroke="#000" stroke-opacity=".15" stroke-width="5"') + T(80, 494, 12, '#5a4a30', 'MAIL', 'letter-spacing="2" transform="rotate(-4 80 494)"');
        for (const [x, y, a] of [[140, 506, -10], [166, 516, 14], [192, 508, -24], [150, 530, 30], [200, 530, 8], [128, 518, -4]]) s += R(x - 14, y - 9, 28, 18, '#efe2c4', `transform="rotate(${a} ${x} ${y})"`) + R(x - 10, y - 5, 10, 2, '#6a5a40', `transform="rotate(${a} ${x} ${y})"`) + R(x + 5, y - 7, 7, 8, '#c8402a', `opacity=".8" transform="rotate(${a} ${x} ${y})"`);
        if (!done(st, 'drawerKey')) s += item('drawerKey', 172, 528, .6, 20);
      }
      return s + postLight(st) + vignette();
    },
    door(st) {
      const on = postOn(st), out = done(st, 'out');
      let s = postRoom() + pendant(180, on);
      s += dkHung(22, 156, 76, 104, 1, .3) + R(22, 156, 76, 104, '#efe2c4') + R(22, 156, 76, 104, '#000', 'filter="url(#fGrain)"') + T(60, 184, 10, '#7a1a1a', 'KEEP', 'letter-spacing="1"') + T(60, 202, 10, '#7a1a1a', 'LETTERS', 'letter-spacing="1"') + T(60, 220, 10, '#7a1a1a', 'DRY', 'letter-spacing="1"') + P('M48 236h24l-12 12z', '#3a6a8a')
        + C(27, 161, 2, '#c8402a') + C(93, 161, 2, '#c8402a');
      // the yard door; at the end it stands open, swung in on its hinges, the lit yard beyond
      s += R(108, 120, 144, 380, '#1a1410') + R(108, 120, 144, 4, '#3a2a20');
      if (out) {
        s += dkNight(116, 128, 128, 372, 'yard', 'po1') + R(116, 492, 128, 8, '#2a2420');
        const q = dkDoorQuad(116, 128, 372, -44, 1.12);
        s += dkQuad(q.pts, 'url(#gWood)', 'filter="url(#fWoodV)"') + dkQuad(q.pts, '#000', 'opacity=".2"') + dkPanel(q, .1, .05, .9, .4, 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"') + dkPanel(q, .1, .48, .9, .95, 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"')
          + dkQuad([q.at(.62, .45), q.at(.92, .45), q.at(.92, .6), q.at(.62, .6)], 'url(#gBrassBody)');
      } else {
        s += R(116, 128, 128, 372, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(116, 128, 4, 372, '#000', 'opacity=".3"') + [[130, 144, 100, 140], [130, 304, 100, 180]].map(([x, y, w, h]) => R(x, y, w, h, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"')).join('')
          + [150, 450].map(y => R(112, y, 8, 22, '#2a2a2a', 'rx="1"')).join('') + dkHung(204, 300, 40, 56, 6, .35) + R(204, 300, 40, 56, 'url(#gBrassBody)', 'rx="6"') + C(224, 318, 5, '#1a0c04') + P('M221.6 318h4.8l1.6 14h-8z', '#1a0c04');
      }
      // the main switches in their box, the cable up to the ceiling
      const sp = st.run.pz.power, v = done(st, 'power') ? st.L.night : sp ? sp.v : [0, 0, 0, 0, 0];
      s += dkConduit(301, 92, 196) + dkHung(262, 196, 78, 116, 5) + R(262, 196, 78, 116, 'url(#gGrey)', 'rx="5"') + R(262, 196, 78, 116, '#000', 'rx="5" filter="url(#fGrain)"') + dkScrews([[267, 201], [335, 201], [267, 307], [335, 307]]);
      v.forEach((u, i) => { const x = 272 + i * 14; s += R(x, 226, 8, 50, '#1a1c20', 'rx="3"') + R(x - 2, u ? 228 : 258, 12, 16, '#c8302a', 'rx="3"'); });
      s += C(301, 294, 4, on ? '#4dff88' : '#5a1a1a') + (on ? glow(301, 294, 20, 'Green', .9) : '');
      return s + postLight(st) + vignette();
    },
    safe(st) {
      const open = done(st, 'safe');
      let s = R(0, 0, W, H, '#1a1410') + R(0, 560, W, 80, 'url(#gWoodLt)', 'filter="url(#fWood)"');
      s += shadow(180, 566, 160, 16, .7) + R(30, 70, 300, 490, 'url(#gIron)', 'rx="16"') + R(30, 70, 300, 490, '#000', 'rx="16" filter="url(#fGrain)"') + R(30, 70, 300, 490, 'none', 'rx="16" stroke="#1a1c1e" stroke-width="3"')
        + [[48, 88], [312, 88], [48, 542], [312, 542]].map(([x, y]) => C(x, y, 6, 'url(#gSteel)')).join('');
      s += R(80, 116, 200, 74, '#0a1410', 'rx="10"') + T(180, 154, 40, '#7dffa0', typed(st.pz, 4), 'letter-spacing="2"');
      s += pad(118, 236, { gap: 62, size: 48, face: 'url(#gSteel)', rim: '#3a3e44', ink: '#1a1e22', ok: '#2a6a2a', clear: '#8a2a1a' });
      if (!open) s += R(52, 464, 256, 84, '#2a2e32', 'rx="6"') + R(60, 472, 240, 68, 'none', 'stroke="#4a5058" stroke-width="2" rx="4"') + R(160, 500, 40, 12, '#8a929c', 'rx="6"');
      else {
        // the little door has dropped open on its hinge: the compartment behind it
        s += R(52, 464, 256, 84, '#0a0806', 'rx="6"') + R(52, 464, 256, 12, '#000', 'opacity=".5"') + dkQuad([[52, 548], [308, 548], [320, 586], [40, 586]], '#2a2e32') + R(166, 566, 28, 8, '#8a929c', 'rx="4"');
        if (!done(st, 'yardKey')) s += item('yardKey', 118, 505, 1.4);
        // the card: which switches stay on at night
        s += '<g transform="rotate(3 248 506)">' + R(194, 472, 108, 68, '#efe2c4') + T(248, 484, 9, '#7a1a1a', 'AT NIGHT', 'letter-spacing="2"')
          + st.L.night.map((u, i) => { const x = 210 + i * 19; return R(x - 3, 494, 6, 34, '#3a3040', 'rx="2"') + R(x - 6, u ? 494 : 516, 12, 12, '#c8302a', 'rx="2"'); }).join('') + '</g>';
      }
      return s + postLight(st) + vignette(.9);
    },
    holes(st) {
      let s = R(0, 0, W, H, '#1a120c') + R(24, 140, 312, 380, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(24, 140, 312, 380, '#000', 'opacity=".2"') + R(18, 132, 324, 12, 'url(#gWoodLt)', 'rx="2"');
      for (let i = 0; i < 9; i++) {
        const n = 11 + i, x = 40 + (i % 3) * 96, y = 168 + Math.floor(i / 3) * 112;
        s += R(x, y - 12, 88, 90, '#0c0604', 'rx="2"') + R(x, y - 12, 88, 26, '#000', 'opacity=".45"') + R(x, y - 12, 6, 90, '#000', 'opacity=".3"');
        if (holeThing[n]) s += holeThing[n](x, y - 12, 88, 88, 1);
        s += R(x - 6, y + 76, 100, 18, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(x - 6, y + 76, 100, 2, '#fff', 'opacity=".12"') + R(x + 28, y + 79, 32, 13, 'url(#gBrassBody)', 'rx="2"') + T(x + 44, y + 85.5, 10, '#3a2410', n);
        if (n === st.L.box && !done(st, 'battery')) s += R(x + 14, y + 30, 60, 40, '#efe2c4', 'transform="rotate(4 ' + (x + 44) + ' ' + (y + 50) + ')"') + P(`M${x + 14} ${y + 30}l30 20 30-20`, 'none', 'stroke="#c8b898" stroke-width="1.4" transform="rotate(4 ' + (x + 44) + ' ' + (y + 50) + ')"') + item('battery', x + 44, y + 48, .8);
      }
      return s + postLight(st) + vignette(.9);
    },
    board(st) {
      const pz = lockOf(st, 'power').pz, solved = done(st, 'power'), v = solved ? pz.answer : st.pz.v;
      let s = R(0, 0, W, H, 'url(#gWallPost)') + R(0, 0, W, H, '#000', 'opacity=".35"');
      s += shadow(180, 520, 160, 18, .7) + R(20, 170, 320, 330, 'url(#gGrey)', 'rx="14"') + R(20, 170, 320, 330, '#000', 'rx="14" filter="url(#fGrain)"') + R(20, 170, 320, 330, 'none', 'rx="14" stroke="#2a2e32" stroke-width="3"');
      s += T(180, 202, 12, '#1a1e22', 'MAIN SWITCHES', 'letter-spacing="3"') + C(300, 202, 5, solved ? '#4dff88' : '#5a1a1a') + (solved ? glow(300, 202, 26, 'Green', .9) : '');
      ['LAMPS', 'SORTING', 'YARD', 'SIGN', 'HEATER'].forEach((lab, i) => {
        const x = 60 + i * 60, ky = v[i] ? 286 : 356;
        s += `<g data-pz="${i}" class="pzk" role="button" aria-label="Switch ${i + 1}: ${v[i] ? 'up' : 'down'}">` + T(x, 238, 9, '#1a1e22', 'ON') + T(x, 404, 9, '#1a1e22', 'OFF')
          + R(x - 9, 252, 18, 138, '#1a1c20', 'rx="9"') + shadow(x, ky + 18, 18, 5, .5) + R(x - 17, ky - 16, 34, 32, v[i] ? '#c8302a' : '#7a2a24', 'rx="7"') + R(x - 13, ky - 13, 26, 8, '#fff', 'rx="4" opacity=".2"')
          + T(x, 430, 8, '#1a1e22', lab, 'letter-spacing=".5"') + R(x - 26, 228, 52, 190, 'transparent') + '</g>';
      });
      return s + postLight(st) + vignette(.9);
    },
  };

  // ------------------------------------------------------------------ THE CLOCKMAKER'S SHOP
  // olive walls, every clock stopped; the bench lamp and a street lamp through the door glass are the light
  const clockRoom = () => room({ wall: 'url(#gWallClock)', paper: 'url(#pStripe)', floorY: 500, beams: false });
  const clockLight = (x, y) => glow(x, y, 400, 'Warm', .5) + R(0, 0, W, H, '#140e04', 'opacity=".16" pointer-events="none"');
  // a wall clock with a single hand, pointing at hour n; its Roman number on a plaque below
  function oneHand(cx, cy, r, n, label) {
    let s = shadow(cx + 4, cy + 6, r, r * .9, .45) + C(cx, cy, r + 6, 'url(#gWood)', 'filter="url(#fWoodV)"') + C(cx, cy, r + 6, 'none', 'stroke="#1a0c04" stroke-opacity=".6" stroke-width="2"') + C(cx, cy, r, '#f4ecd8');
    for (let k = 1; k <= 12; k++) { const a = k * Math.PI / 6; s += T(cx + r * .76 * Math.sin(a), cy - r * .76 * Math.cos(a), r * .22, '#3a2410', k, 'font-family="Georgia,serif" font-weight="400"'); }
    const a = n * Math.PI / 6;
    s += Ln(cx, cy, cx + r * .58 * Math.sin(a), cy - r * .58 * Math.cos(a), '#1a1a1a', r * .07) + P(`M${f(cx + r * .62 * Math.sin(a))} ${f(cy - r * .62 * Math.cos(a))}l${f(-5 * Math.cos(a) - 4 * Math.sin(a))} ${f(-5 * Math.sin(a) + 4 * Math.cos(a))}l${f(10 * Math.cos(a))} ${f(10 * Math.sin(a))}z`, '#1a1a1a')
      + C(cx, cy, r * .08, '#b68a3a') + C(cx, cy, r, 'url(#gDome)', 'opacity=".3"');
    return s + R(cx - 18, cy + r + 10, 36, 18, 'url(#gBrassBody)', 'rx="3"') + T(cx, cy + r + 19, 11, '#3a2410', label, 'font-family="Georgia,serif"');
  }
  // a gear: a wheel with teeth round it
  function gear(cx, cy, r, teeth, fill, rot = 0) {
    let d = '';
    for (let i = 0; i < teeth * 2; i++) { const a = (rot + i * 180 / teeth) * Math.PI / 180, q = i % 2 ? r : r + r * .16; d += (i ? 'L' : 'M') + f(cx + q * Math.cos(a)) + ' ' + f(cy + q * Math.sin(a)); }
    return P(d + 'z', fill, 'stroke="#5a3e10" stroke-width="1.2"') + C(cx, cy, r * .62, '#00000040') + C(cx, cy, r * .5, fill) + C(cx, cy, r * .14, '#2a1a04');
  }
  const clocks = {
    bench(st) {
      const oiled = done(st, 'gears');
      let s = clockRoom();
      // shelves of clock parts high on the wall
      s += R(20, 112, 200, 8, 'url(#gWoodLt)') + R(20, 119, 200, 3, '#0007') + [[40, 100], [78, 104], [118, 98], [160, 102], [196, 100]].map(([x, y], i) => C(x, y, 10 - i % 2 * 3, 'url(#gGold)') + C(x, y, 4, '#5a3e10')).join('');
      // the gear train in its brass frame, standing at the back of the bench
      s += shadow(110, 334, 80, 6) + R(44, 200, 136, 4, 'url(#gGold)') + R(44, 200, 4, 134, 'url(#gGold)') + R(176, 200, 4, 134, 'url(#gGold)');
      const t = oiled ? 14 : 0;
      s += gear(84, 252, 28, 12, 'url(#gGold)', t) + gear(132, 236, 20, 9, 'url(#gBrassBody)', -t) + gear(146, 290, 24, 10, 'url(#gGold)', t * 1.5) + gear(98, 304, 16, 8, 'url(#gBrassBody)', -t);
      if (!oiled) s += [[66, 236], [118, 250], [150, 278], [92, 296]].map(([x, y]) => E(x, y, 10, 6, '#3a2a10', 'opacity=".75" filter="url(#fFuzz)"')).join('');
      else s += glow(112, 268, 60, 'Warm', .35);
      // the bench lamp, bent low
      s += Ln(318, 330, 318, 210, '#2a2e34', 5) + Ln(318, 212, 270, 168, '#2a2e34', 5) + C(318, 212, 6, '#3a3e44') + P('M240 176l40-30 22 28-26 26z', '#2e4a40') + E(262, 196, 22, 7, '#fff3c8', 'transform="rotate(-38 262 196)"') + glow(250, 214, 120, 'Warm', 1);
      // the bench top, seen from above at the back and its front edge, and the drawer under it
      s += P('M14 306h332l14 64H0z', 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(0, 370, W, 18, 'url(#gWood)', 'filter="url(#fWood)"') + R(0, 387, W, 4, '#0008')
        + R(20, 391, 320, 109, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(20, 391, 320, 109, '#000', 'opacity=".25"');
      s += R(104, 404, 152, 70, 'url(#gWoodLt)', `rx="3" filter="url(#fWoodV)"${oiled ? ' transform="translate(0 6)"' : ''}`) + R(104, 404, 152, 70, 'none', `rx="3" stroke="#1a0c04" stroke-opacity=".6" stroke-width="2"${oiled ? ' transform="translate(0 6)"' : ''}`)
        + R(164, oiled ? 442 : 436, 32, 8, 'url(#gGold)', 'rx="3"');
      // the tray of tiny screws, and the loupe
      s += shadow(108, 352, 64, 4) + R(40, 326, 136, 30, '#2a2e34', 'rx="3"') + [...Array(18)].map((_, i) => C(50 + (i % 9) * 14, 334 + Math.floor(i / 9) * 13, 2 + (i % 3) * .6, '#c0c6cc')).join('');
      if (!done(st, 'loupe')) s += shadow(254, 336, 26, 4) + item('loupe', 254, 318, 1, 70);
      return s + clockLight(250, 214) + vignette();
    },
    drawer(st) {
      const open = done(st, 'drawer');
      let s = R(0, 0, W, H, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(0, 0, W, H, '#000', 'opacity=".3"');
      s += R(30, 160, 300, 220, 'url(#gWoodLt)', 'rx="6" filter="url(#fWoodV)"') + R(30, 160, 300, 220, 'none', 'rx="6" stroke="#1a0c04" stroke-opacity=".6" stroke-width="3"');
      s += R(84, 220, 192, 140, 'url(#gBrassBody)', 'rx="12"') + R(84, 220, 192, 140, 'none', 'rx="12" stroke="#5a3e10" stroke-width="2"');
      s += wheels(lockOf(st, 'drawer').pz, st.pz, 180, 290, { w: 44, gap: 54 });
      s += T(180, 196, 12, '#3a2410', 'PARTS', 'letter-spacing="5" font-family="Georgia,serif"');
      if (!open) s += R(30, 400, 300, 140, '#1a0e06', 'rx="4"') + R(30, 400, 300, 140, 'url(#gWood)', 'rx="4" opacity=".6"');
      else {
        s += P('M18 392h324l-16 156H34z', '#140a04') + R(44, 420, 272, 112, '#2a1a10', 'filter="url(#fCloth)"') + R(30, 392, 300, 10, 'url(#gWoodLt)');
        if (!done(st, 'pendulum')) s += R(96, 456, 168, 34, '#c8b48a', 'rx="6" filter="url(#fCloth)"') + '<g transform="translate(180 474) rotate(90) scale(1.6) translate(-24 -24)">' + Art.icon('pendulum').replace(/<\/?svg[^>]*>/g, '') + '</g>';
      }
      return s + glow(320, 140, 380, 'Warm', .5) + vignette(.9);
    },
    clocks(st) {
      const going = done(st, 'hang');
      let s = clockRoom();
      [['I', 70, 198], ['II', 180, 194], ['III', 290, 198]].forEach(([lab, x, y], i) => { s += oneHand(x, y, 40, st.L.hands[i], lab); });
      // the tall clock: hood and face, the engraved plate, the case with its glass and door
      s += shadow(180, 548, 70, 8) + P('M124 290c0-14 24-22 56-22s56 8 56 22v62H124z', 'url(#gWood)', 'filter="url(#fWoodV)"') + C(180, 314, 30, 'url(#gGold)') + clockFace(180, 314, 25, going ? 10 : 12, going ? 10 : 0)
        + R(130, 350, 100, 190, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(124, 536, 112, 8, 'url(#gWoodDk)');
      s += R(146, 356, 68, 30, 'url(#gBrassBody)', 'rx="3"') + [362, 368, 374, 380].map(y => Ln(154, y, 206, y, '#5a3e10', .7, 'stroke-opacity=".7" stroke-dasharray="2 1.4"')).join('');
      s += R(146, 402, 68, 80, '#0e0804', 'rx="4"');
      if (going) s += Ln(180, 404, 172, 462, 'url(#gGold)', 3) + C(171, 468, 12, 'url(#gGold)') + glow(171, 468, 30, 'Warm', .5);
      s += R(146, 402, 68, 80, 'url(#gGlass)', 'rx="4"') + R(146, 402, 68, 80, 'none', 'rx="4" stroke="#b68a3a" stroke-width="2"');
      if (!going) s += R(146, 490, 68, 44, 'url(#gWoodLt)', 'rx="2" filter="url(#fWoodV)"') + C(204, 512, 3, 'url(#gGold)');
      else {
        s += R(146, 490, 68, 44, '#0e0804', 'rx="2"') + P('M146 490l-20 6v44l20-6z', 'url(#gWoodLt)');
        if (!done(st, 'windKey')) s += item('windKey', 180, 514, .9, -10);
      }
      // watch cases on hooks; the cuckoo clock, its bird asleep
      s += R(30, 336, 74, 6, 'url(#gWoodLt)') + [42, 66, 90].map((x, i) => Ln(x, 342, x, 360 + i * 8, '#8a929c', 1.2) + C(x, 372 + i * 8, 11, 'url(#gSteel)') + C(x, 372 + i * 8, 7, '#2a2e34')).join('')
        + R(34, 410, 74, 44, '#2a1a10', 'rx="3"') + [48, 70, 92].map(x => C(x, 432, 8, 'url(#gGold)')).join('');
      s += P('M254 352l42-24 42 24v86h-84z', 'url(#gWood)', 'filter="url(#fWoodV)"') + P('M248 354l48-30 48 30', 'none', 'stroke="#3a2010" stroke-width="6" stroke-linejoin="round"') + C(296, 404, 18, '#f4ecd8') + clockFace(296, 404, 16, 5, 20)
        + R(284, 360, 24, 22, '#0e0804', 'rx="2"') + Ln(280, 438, 280, 470, '#3a3e44', 1.4) + Ln(312, 438, 312, 486, '#3a3e44', 1.4) + P('M276 470h8l-1 12h-6zM308 486h8l-1 12h-6z', 'url(#gGold)');
      return s + clockLight(-20, 160) + vignette();
    },
    door(st) {
      const out = done(st, 'out'), free = done(st, 'face');
      let s = clockRoom();
      s += R(20, 150, 82, 92, '#efe2c4', 'transform="rotate(-3 61 196)"') + R(20, 150, 82, 92, '#000', 'filter="url(#fGrain)" transform="rotate(-3 61 196)"')
        + T(61, 180, 11, '#7a1a1a', 'SORRY', 'letter-spacing="1" transform="rotate(-3 61 196)"') + T(61, 198, 9, '#3a2410', 'WE ARE', 'transform="rotate(-3 61 196)"') + T(61, 216, 11, '#7a1a1a', 'CLOSED', 'letter-spacing="1" transform="rotate(-3 61 196)"') + Ln(46, 140, 61, 126, '#3a2410', 1.2) + Ln(76, 140, 61, 126, '#3a2410', 1.2);
      // the shelf by the door, with the oil can
      s += R(256, 226, 88, 8, 'url(#gWoodLt)') + R(256, 233, 88, 3, '#0007') + P('M264 234l6 20M336 234l-6 20', 'none', 'stroke="#3a2010" stroke-width="3"');
      if (!done(st, 'oil')) s += shadow(300, 228, 22, 3) + item('oilcan', 300, 204, 1.05);
      s += C(318, 214, 9, 'url(#gGold)');
      // the door, with glass at the top and the street lamp beyond
      s += R(108, 116, 144, 388, '#1a1008');
      if (out) s += R(116, 124, 128, 380, '#101a34') + C(206, 176, 9, '#f4efd8') + P('M116 440c40-18 90-18 128 0v64H116z', '#070b18') + glow(180, 300, 220, 'White', .5);
      s += `<g${out ? ' transform="translate(116 0) scale(.3 1) translate(-116 0)"' : ''}>` + R(116, 124, 128, 380, 'url(#gWood)', 'filter="url(#fWoodV)"')
        + R(132, 138, 96, 84, '#0e1a30') + C(204, 162, 6, '#ffe8a8') + glow(204, 162, 40, 'Warm', .8) + R(132, 138, 96, 84, 'url(#gGlass)') + R(178, 138, 4, 84, '#1a1008') + R(132, 178, 96, 4, '#1a1008')
        + R(132, 396, 96, 92, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"');
      // the clock lock on the door, and the big keyhole under it
      s += shadow(180, 304, 30, 4) + C(180, 268, 32, 'url(#gGold)') + clockFace(180, 268, 26, free ? 3 : 12, free ? 45 : 0)
        + R(158, 330, 44, 56, 'url(#gBrassBody)', 'rx="6"') + C(180, 350, 6, '#1a0c04') + P('M176 350h8l2 18h-12z', '#1a0c04') + '</g>';
      // the umbrella stand
      s += shadow(300, 500, 36, 5) + R(270, 410, 60, 90, '#3a4a5a', 'rx="4"') + R(270, 410, 60, 8, '#5a6a7a', 'rx="3"') + Ln(284, 410, 278, 360, '#1a1a1a', 4) + P('M270 360c4-10 14-10 16 0', 'none', 'stroke="#1a1a1a" stroke-width="4"') + Ln(312, 410, 320, 380, '#7a1a1a', 4) + C(320, 378, 4, '#c99a3e');
      return s + clockLight(204, 162) + vignette();
    },
    face(st) {
      const pz = lockOf(st, 'face').pz, v = done(st, 'face') ? pz.answer : st.pz.v, h = +pz.syms[0][v[0]] % 12, m = +pz.syms[1][v[1]];
      let s = R(0, 0, W, H, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(0, 0, W, H, '#000', 'opacity=".25"');
      s += shadow(180, 548, 130, 14, .7) + R(50, 76, 260, 474, 'url(#gBrassBody)', 'rx="24"') + R(50, 76, 260, 474, '#000', 'rx="24" filter="url(#fGrain)"') + R(50, 76, 260, 474, 'none', 'rx="24" stroke="#5a3e10" stroke-width="2"');
      s += C(180, 200, 84, 'url(#gGold)') + clockFace(180, 200, 74, h, m);
      s += T(124, 312, 11, '#3a2410', 'HOURS', 'letter-spacing="3" font-family="Georgia,serif"') + T(236, 312, 11, '#3a2410', 'MINUTES', 'letter-spacing="3" font-family="Georgia,serif"');
      s += wheels(pz, st.pz || { v }, 180, 400, { w: 70, gap: 112 });
      s += R(150, 494, 60, 30, '#1a1208', 'rx="8"') + C(180, 509, 7, done(st, 'face') ? '#5ab46a' : '#b84a3a');
      return s + glow(-30, 100, 420, 'Warm', .5) + vignette(.85);
    },
  };

  // ------------------------------------------------------------------ THE STAR BOX
  // a blue lacquered box painted with gold stars, on a dark cloth, a candle to one side
  const deco = [[72, 246], [286, 260], [64, 452], [300, 444], [120, 236], [250, 236]];
  function starScene(st, inner, plain) {
    let s = R(0, 0, W, H, '#0a0a16') + glow(180, 280, 360, 'Warm', .22)
      + R(0, 404, W, 236, 'url(#gWoodDk)', 'filter="url(#fWood)"') + R(0, 404, W, 6, '#2a1a10')
      + P('M10 448h340l10 192H0z', '#3a2244', 'filter="url(#fCloth)"') + P('M10 448h340', 'none', 'stroke="#d6a94a" stroke-opacity=".4" stroke-width="2"');
    s += shadow(180, 500, 160, 22, .75);
    s += P('M66 150h228l16 76H50z', 'url(#gStarTop)') + P('M78 158h204l11 60H67z', 'none', 'stroke="#d6a94a" stroke-opacity=".5" stroke-width="2"')
      + [[110, 180], [180, 172], [250, 186], [146, 204], [222, 206]].map(([x, y]) => Art.starPath(x, y, 5, 2.2, 5, 0)).join('');
    s += R(50, 226, 260, 246, 'url(#gStarBox)') + R(50, 226, 260, 246, '#000', 'filter="url(#fGrain)"') + R(50, 226, 260, 6, 'url(#gGold)') + R(50, 466, 260, 6, 'url(#gGold)');
    if (!plain) s += deco.map(([x, y]) => Art.starPath(x, y, 6, 2.6, 5, 0)).join('');
    s += [70, 290].map(x => P(`M${x - 14} 472h28l-6 26h-16z`, 'url(#gGold)')).join('');
    s += inner;
    if (done(st, 'out')) s += glow(180, 320, 260, 'White', .9);
    return s + glow(-60, 300, 420, 'Candle', .9) + vignette(1.1);
  }
  // a star of the grid lock, lit or dark
  const gridStar = (x, y, r, on) => P(Art.starPath(x, y, r, r * .45, 5, 0).match(/d="([^"]+)"/)[1], on ? '#ffd84a' : '#141a3a', `stroke="${on ? '#fff0a0' : '#3a4a8a'}" stroke-width="2"`) + (on ? glow(x, y, r * 1.4, 'Warm', .7) : '');
  const starbox = {
    front(st) {
      const pz = lockOf(st, 'stars').pz, sp = st.run.pz.stars, v = done(st, 'stars') ? pz.answer : sp ? sp.v : pz.answer.map(() => 0);
      let s = R(80, 238, 200, 160, '#0a0e24', 'rx="10"') + R(80, 238, 200, 160, 'none', 'rx="10" stroke="url(#gGold)" stroke-width="3"');
      v.forEach((on, i) => { s += gridStar(130 + (i % 3) * 50, 268 + Math.floor(i / 3) * 50, 15, on); });
      if (!done(st, 'stars')) s += R(92, 410, 176, 54, 'url(#gStarTop)', 'rx="4"') + R(92, 410, 176, 54, 'none', 'rx="4" stroke="#d6a94a" stroke-opacity=".6" stroke-width="2"') + R(168, 432, 24, 8, 'url(#gGold)', 'rx="3"');
      else {
        s += R(92, 410, 176, 54, '#05060e', 'rx="4"') + P('M84 444h192l10 30H74z', 'url(#gStarTop)') + R(84, 444, 192, 5, '#0a0e24');
        if (!done(st, 'tip')) s += item('tip', 132, 436, .9, 12);
        s += '<g transform="rotate(-4 230 436)">' + R(194, 418, 72, 40, '#efe2c4') + T(230, 430, 7, '#3a2410', 'WAKE THE MOONS,', 'letter-spacing=".4"') + T(230, 444, 7, '#3a2410', 'SMALLEST FIRST', 'letter-spacing=".4"') + '</g>';
      }
      return starScene(st, s, true);
    },
    right(st) {
      const slid = done(st, 'slat');
      let s = R(88, 250, 184, 56, '#05060e', 'rx="4"');
      if (slid && !done(st, 'cloth')) s += R(116, 318, 128, 64, '#05060e', 'rx="6"') + '<g transform="translate(180 350) scale(2.2) translate(-24 -24)">' + Art.icon('cloth').replace(/<\/?svg[^>]*>/g, '') + '</g>';
      else if (slid) s += R(116, 318, 128, 64, '#05060e', 'rx="6"');
      s += `<g${slid ? ' transform="translate(84 0)"' : ''}>` + R(88, 250, 184, 56, 'url(#gStarTop)', 'rx="4"') + R(88, 250, 184, 56, 'none', 'rx="4" stroke="#d6a94a" stroke-opacity=".7" stroke-width="2"')
        + [120, 150, 180, 210, 240].map(x => Ln(x, 258, x, 298, '#0a0e24', 1.4, 'stroke-opacity=".7"')).join('') + '</g>';
      if (!slid) s += R(116, 318, 128, 64, 'url(#gStarBox)', 'rx="6"');
      return starScene(st, s);
    },
    back(st) {
      const clean = done(st, 'sky');
      let s = R(66, 238, 228, 158, 'url(#gGold)', 'rx="6"') + R(72, 244, 216, 146, '#04050c', 'rx="4"');
      st.L.sky.forEach((on, i) => { if (on) s += Art.starPath(124 + (i % 3) * 56, 270 + Math.floor(i / 3) * 46, 16, 7, 5, 0) + glow(124 + (i % 3) * 56, 270 + Math.floor(i / 3) * 46, 26, 'Warm', .5); });
      s += Ln(124, 270, 236, 270, '#ffe08a', 1, 'stroke-opacity=".35" stroke-dasharray="3 4"') + Ln(124, 362, 180, 270, '#ffe08a', 1, 'stroke-opacity=".3" stroke-dasharray="3 4"') + Ln(236, 362, 180, 270, '#ffe08a', 1, 'stroke-opacity=".3" stroke-dasharray="3 4"');
      if (!clean) s += R(72, 244, 216, 146, '#1a1410', 'rx="4" filter="url(#fFuzz)" opacity=".96"') + R(72, 244, 216, 146, '#2a2418', 'rx="4" filter="url(#fGrain)"');
      s += R(72, 244, 216, 146, 'url(#gGlass)', 'rx="4"');
      // the star-shaped keyhole
      s += C(180, 434, 26, 'url(#gGold)') + C(180, 434, 22, '#2a1a04') + P(Art.starPath(180, 434, 15, 6.4, 5, 0).match(/d="([^"]+)"/)[1], '#05060e');
      if (done(st, 'out')) s += item('starKey', 186, 428, 1.1);
      return starScene(st, s, true);
    },
    left(st) {
      const open = done(st, 'moons');
      let s = R(60, 250, 240, 120, '#0a0e24', 'rx="60"') + R(60, 250, 240, 120, 'none', 'rx="60" stroke="url(#gGold)" stroke-width="3"');
      const pz = lockOf(st, 'moons').pz;
      pz.keys.forEach((k, i) => { const r = 8 + st.L.sizes[i] * 6; s += moon('full', 96 + i * 56, 310, r, '#f4ecd0', '#1a2238'); });
      s += R(124, 396, 112, 60, open ? '#05060e' : 'url(#gStarTop)', 'rx="4"') + R(124, 396, 112, 60, 'none', 'rx="4" stroke="#d6a94a" stroke-opacity=".6" stroke-width="2"');
      if (open) { s += P('M116 430h128l12 34H104z', 'url(#gStarTop)'); if (!done(st, 'body')) s += item('body', 180, 422, 1); }
      return starScene(st, s);
    },
    stars(st) {
      const pz = lockOf(st, 'stars').pz, solved = done(st, 'stars'), v = solved ? pz.answer : st.pz.v;
      let s = R(0, 0, W, H, 'url(#gStarBox)') + R(0, 0, W, H, '#000', 'filter="url(#fGrain)"');
      s += shadow(180, 500, 150, 16, .7) + R(36, 186, 288, 288, '#0a0e24', 'rx="18"') + R(36, 186, 288, 288, 'none', 'rx="18" stroke="url(#gGold)" stroke-width="4"');
      v.forEach((on, i) => {
        const x = 88 + (i % 3) * 92, y = 238 + Math.floor(i / 3) * 92;
        s += `<g data-pz="${i}" class="pzk" role="button" aria-label="Star ${i + 1}: ${on ? 'lit' : 'dark'}">` + C(x, y, 40, '#141a3a') + gridStar(x, y, 32, on) + C(x, y, 44, 'transparent') + '</g>';
      });
      s += T(180, 516, 12, '#d6a94a', 'EACH STAR WAKES ITS NEIGHBOURS', 'letter-spacing="2" font-family="Georgia,serif"');
      return s + glow(-40, 120, 420, 'Candle', .5) + vignette(.9);
    },
    moons(st) {
      const pz = lockOf(st, 'moons').pz, solved = done(st, 'moons'), got = solved ? pz.answer.length : (st.pz.v || []).length;
      let s = R(0, 0, W, H, 'url(#gStarBox)') + R(0, 0, W, H, '#000', 'filter="url(#fGrain)"');
      s += shadow(180, 470, 160, 16, .7) + R(16, 230, 328, 200, '#0a0e24', 'rx="100"') + R(16, 230, 328, 200, 'none', 'rx="100" stroke="url(#gGold)" stroke-width="4"');
      pz.keys.forEach((k, i) => {
        const r = 12 + st.L.sizes[i] * 8, x = 64 + i * 77;
        s += `<g data-pz="${k}" class="pzk" role="button" aria-label="Moon ${i + 1}">` + moon('full', x, 330, r, '#f4ecd0', '#1a2238') + C(x, 330, r, 'url(#gDome)', 'opacity=".3"') + C(x, 330, 38, 'transparent') + '</g>';
      });
      s += progress(4, got, solved, 180, 470);
      return s + glow(-40, 120, 420, 'Candle', .5) + vignette(.9);
    },
  };

  // ------------------------------------------------------------------ THE LIGHTHOUSE
  // a round whitewashed room at the foot of the tower; drawn as it is, the dark comes from the screen
  const lightRoom = () => room({ wall: 'url(#gWhitewash)', paper: '', floorY: 500, beams: true }) + R(0, 0, W, H, '#000', 'opacity=".12" filter="url(#fGrain)"');
  // a wall lamp on its bracket; lit, it throws a warm pool round itself
  const wallLamp = (x, y, lit) => R(x - 6, y + 58, 12, 22, '#2a2e34', 'rx="2"') + R(x - 3, y + 60, 6, 3, '#000', 'opacity=".2" filter="url(#fSoft)"') + Ln(x, y + 40, x, y + 64, '#2a2e34', 4) + R(x - 16, y + 52, 32, 6, '#2a2e34', 'rx="2"') + P(`M${x - 13} ${y + 6}h26l-4 34h-18z`, lit ? '#fff3c8' : '#3a3e44', 'opacity=".8"')
    + R(x - 15, y, 30, 6, '#2a2e34', 'rx="2"') + P(`M${x - 6} ${y}c0-8 12-8 12 0`, 'none', 'stroke="#2a2e34" stroke-width="2"') + R(x - 13, y + 6, 26, 34, 'url(#gGlass)') + (lit ? E(x, y + 26, 4, 8, '#ffd070') + glow(x, y + 26, 150, 'Warm', 1) : '');
  // a knot in a hanging rope: a fat twist with the strand crossing it
  const ropeKnot = (x, y) => E(x, y, 5, 8, '#b8955a') + P(`M${x - 4.6} ${y - 4}c3 0 7 4 9 9`, 'none', 'stroke="#6a4a20" stroke-width="1.4"') + P(`M${x - 2} ${y - 7}c3 1 5 3 6 6`, 'none', 'stroke="#f0d8a0" stroke-opacity=".6" stroke-width="1"');
  const lighthouse = {
    desk(st) {
      let s = lightRoom();
      // the bare plaster panel; what the stencil throws on it
      s += R(36, 128, 200, 160, '#d2cec2', 'filter="url(#fSoft)" opacity=".6"') + R(40, 132, 192, 152, '#d2cec2', 'opacity=".85"') + R(40, 132, 192, 152, '#000', 'opacity=".06" filter="url(#fGrain)"');
      const nums = R(36, 128, 200, 160, '#1a1408', 'opacity=".55"') + T(136, 214, 46, '#fff6c8', st.L.code.split('').join(' '), 'letter-spacing="4" font-family="Georgia,serif" stroke="#ffcf6a" stroke-width="1"') + glow(136, 210, 90, 'Warm', .5) + [[60, 150], [212, 160], [70, 266], [204, 270]].map(([x, y]) => C(x, y, 5, '#fff6c8', 'opacity=".7"')).join('');
      if (done(st, 'shine')) s += `<g opacity=".85">${nums}</g>`;
      else if (st.beam && st.run.held === 'projector') s += `<g mask="url(#mReveal)">${nums}</g>`;
      // the round window with the night sea, and a chart of the coast pinned under it
      s += C(298, 176, 34, '#2a2e34') + C(298, 176, 28, '#0a1426') + P('M270 186c10-4 18 2 28-2s18-4 28 0v14h-56z', '#081020') + C(306, 166, 2, '#f4efd8') + C(284, 160, 1, '#f4efd8') + Ln(298, 148, 298, 204, '#2a2e34', 3) + Ln(270, 176, 326, 176, '#2a2e34', 3) + C(298, 176, 34, 'none', 'stroke="#4a4e54" stroke-width="2"');
      s += dkHung(262, 222, 72, 54, 1, .3) + R(262, 222, 72, 54, '#e8dcc0') + P('M262 236c14 4 18 14 30 12s14 10 18 22l-48 0z', '#c8b890') + P('M262 236c14 4 18 14 30 12s14 10 18 22', 'none', 'stroke="#6a5a40" stroke-width="1"') + C(316, 240, 2, '#c8302a') + Ln(300, 230, 326, 262, '#6a5a40', .6, 'stroke-dasharray="2 2"') + C(266, 226, 1.6, '#8a6420') + C(330, 226, 1.6, '#8a6420');
      // the desk, the log book and the oil lamp
      s += shadow(180, 504, 170, 8, .6) + R(20, 326, 320, 14, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(20, 339, 320, 4, '#0008') + R(32, 343, 22, 160, 'url(#gWood)') + R(306, 343, 22, 160, 'url(#gWood)') + R(54, 343, 120, 40, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(104, 360, 20, 6, 'url(#gGold)', 'rx="2"');
      s += '<g transform="rotate(-4 122 346)">' + R(52, 330, 140, 16, '#efe6d0') + R(52, 330, 70, 16, '#e6dcc4') + Ln(122, 330, 122, 346, '#8a7a5a', 1) + [60, 128].map(x => Ln(x, 336, x + 54, 336, '#6a5a40', 1) + Ln(x, 341, x + 40, 341, '#6a5a40', 1)).join('') + '</g>'
        + R(204, 318, 6, 10, '#2a3a5a', 'rx="1"') + Ln(214, 326, 236, 312, '#3a2a1a', 1.6) + E(207, 318, 4, 1.6, '#1a1a2a');
      if (!done(st, 'lampBody')) s += shadow(291, 330, 24, 4) + item('lampBody', 291, 300, 1.4);
      // the chair, pushed in at the desk, its back to you
      s += shadow(270, 512, 56, 6) + R(220, 432, 100, 12, 'url(#gWoodLt)', 'rx="3"') + R(224, 444, 8, 66, 'url(#gWood)') + R(308, 444, 8, 66, 'url(#gWood)') + R(232, 444, 76, 4, '#000', 'opacity=".3"')
        + R(224, 352, 8, 80, 'url(#gWood)') + R(308, 352, 8, 80, 'url(#gWood)') + R(220, 348, 100, 12, 'url(#gWood)', 'rx="4"') + [248, 264, 280, 296].map(x => R(x - 2, 360, 4, 72, 'url(#gWoodDk)')).join('');
      return s + vignette();
    },
    stove(st) {
      const lit = done(st, 'stoveLamp');
      let s = lightRoom() + wallLamp(66, 160, lit);
      // the shelf with the wick tin
      s += dkHung(24, 352, 86, 8, 1, .3) + R(24, 352, 86, 8, 'url(#gWoodLt)') + R(24, 359, 86, 3, '#0007') + [36, 98].map(x => P(`M${x - 2} 360h4v12l-12-12z`, '#3a2414')).join('');
      if (!done(st, 'wick')) s += item('wick', 67, 334, 1);
      // the iron stove standing on the floor, its pipe up through the ceiling
      s += R(176, 80, 28, 240, 'url(#gIron)') + R(172, 150, 36, 6, '#2a2e34') + shadow(190, 506, 70, 7) + R(136, 322, 108, 172, 'url(#gIron)', 'rx="8"') + R(136, 322, 108, 172, '#000', 'rx="8" filter="url(#fGrain)"') + R(128, 314, 124, 14, '#2a2e34', 'rx="4"')
        + R(156, 366, 68, 56, '#14161a', 'rx="4"') + [166, 182, 198, 214].map(x => Ln(x, 370, x, 418, '#3a3e44', 3)).join('') + R(218, 390, 10, 6, '#5a5e64', 'rx="2"') + R(146, 494, 12, 10, '#2a2e34') + R(222, 494, 12, 10, '#2a2e34')
        + R(140, 326, 6, 160, '#fff', 'opacity=".06"');
      // three ropes on a peg board, knotted
      s += dkHung(270, 150, 64, 10, 2, .3) + R(270, 150, 64, 10, 'url(#gWoodDk)', 'rx="2"');
      [282, 302, 322].forEach((x, i) => {
        s += R(x - 2.5, 154, 5, 10, '#5a3a1a', 'rx="2"') + Ln(x, 160, x + (i - 1) * 3, 336, '#c8a86a', 4) + P(`M${x + (i - 1) * 3 - 2} 336l-2 7M${x + (i - 1) * 3} 336v8M${x + (i - 1) * 3 + 2} 336l2 7`, 'none', 'stroke="#c8a86a" stroke-width="1.4"');
        for (let k = 0; k < st.L.knots[i]; k++) s += ropeKnot(x + (i - 1) * 3 * ((184 + k * 32) - 160) / 176, 184 + k * 32);
      });
      // the sea chest on the floor, front left
      s += shadow(92, 548, 76, 6);
      if (done(st, 'chest')) s += dkQuad([[24, 470], [160, 470], [154, 424], [30, 424]], 'url(#gWood)', 'filter="url(#fWoodV)"') + dkQuad([[30, 428], [154, 428], [158, 466], [26, 466]], '#2a1a0c') + [44, 140].map(x => dkQuad([[x - 4, 470], [x + 4, 470], [x + 4, 425], [x - 4, 425]], '#2a2e34')).join('');
      s += R(22, 466, 140, 76, 'url(#gWood)', 'rx="5" filter="url(#fWoodV)"') + R(22, 466, 140, 16, 'url(#gWoodLt)', 'rx="5"') + R(22, 466, 140, 76, 'none', 'rx="5" stroke="#1a0c04" stroke-opacity=".6" stroke-width="2"')
        + [40, 144].map(x => R(x - 4, 466, 8, 76, '#2a2e34')).join('') + R(76, 486, 32, 24, 'url(#gBrassBody)', 'rx="3"') + [84, 92, 100].map(x => R(x - 2, 492, 4, 10, '#2a1a04', 'rx="1"')).join('');
      if (done(st, 'chest')) s += R(22, 462, 140, 6, '#0a0604');
      return s + vignette();
    },
    door(st) {
      const lit = done(st, 'doorLamp'), out = done(st, 'out'), free = done(st, 'bolts');
      let s = lightRoom() + wallLamp(298, 160, lit);
      // the bolt box beside the door, the same face as in close-up
      s += dkHung(38, 254, 66, 86, 5) + R(38, 254, 66, 86, 'url(#gIron)', 'rx="5"') + R(46, 262, 50, 14, '#0a1410', 'rx="2"') + [...Array(12)].map((_, i) => R(52 + (i % 3) * 14, 282 + Math.floor(i / 3) * 12, 10, 9, '#c0c6cc', 'rx="2"')).join('')
        + C(71, 334, 2.4, free ? '#4dff88' : '#5a1a1a') + dkScrews([[42, 258], [100, 258], [42, 336], [100, 336]]);
      // the door to the lamp stairs, banded with iron, and its two bolts; open at the end on the stone stair going up
      s += P('M114 494V180c0-36 32-54 70-54s70 18 70 54v314z', '#1a1410');
      if (out) {
        s += `<defs><clipPath id="dkcLh"><path d="M122 494V180c0-30 28-46 62-46s62 16 62 46v314z"/></clipPath></defs><g clip-path="url(#dkcLh)">` + R(114, 126, 140, 368, '#3a3632') + R(114, 126, 140, 368, 'url(#pBrick)', 'opacity=".25"') + R(114, 126, 140, 368, '#000', 'opacity=".25"');
        for (let i = 0; i < 9; i++) { const y = 486 - i * 40, x0 = 122 + i * 6, x1 = 246 - (i % 2) * 20 - i * 4; s += P(`M${x0} ${y}h${x1 - x0}l-8 -10h${-(x1 - x0) + 16}z`, '#8a8478') + R(x0, y, x1 - x0, 8, '#5a5650') + R(x0, y + 8, x1 - x0, 32, '#000', 'opacity=".25"'); }
        s += R(204, 126, 10, 368, '#4a4640') + P('M240 494c-10-100-10-260-30-368', 'none', 'stroke="#6a4a2a" stroke-width="3"') + glow(190, 120, 220, 'Warm', .7) + '</g>';
        const q = dkDoorQuad(122, 134, 360, -40, 1.1);
        s += dkQuad(q.pts, 'url(#gWood)', 'filter="url(#fWoodV)"') + dkQuad(q.pts, '#000', 'opacity=".2"') + [.18, .54, .86].map(v => dkQuad([q.at(0, v), q.at(1, v), q.at(1, v + .03), q.at(0, v + .03)], '#2a2e34')).join('');
      } else s += P('M122 494V180c0-30 28-46 62-46s62 16 62 46v314z', 'url(#gWood)', 'filter="url(#fWoodV)"') + [150, 184, 218].map(x => Ln(x, x === 184 ? 134 : 142, x, 494, '#000', 1.4, 'stroke-opacity=".3"')).join('')
        + [200, 330, 450].map(y => R(122, y, 124, 10, '#2a2e34') + C(132, y + 5, 2, '#5a5e64') + C(236, y + 5, 2, '#5a5e64')).join('')
        + [240, 400].map(y => R(free ? 210 : 230, y, 44, 10, 'url(#gSteel)', 'rx="3"') + R(free ? 228 : 248, y - 6, 8, 16, '#3a3e44', 'rx="2"') + R(244, y - 4, 16, 18, '#2a2e34')).join('') + C(140, 340, 7, 'none', 'stroke="#2a2e34" stroke-width="3"');
      // an oilskin coat on a peg, the sea boots under it
      s += R(296, 286, 8, 8, '#5a3a1a', 'rx="2"') + P('M300 292c-12 0-16 8-16 18l-18 8c-10 6-12 20-12 40l-2 60c4 4 12 4 16 0l2-44 2 98h56l2-98 2 44c4 4 12 4 16 0l-2-60c0-20-2-34-12-40l-18-8c0-10-4-18-16-18z', '#d8a820', 'filter="url(#fCloth)"')
        + P('M300 300v176M284 318c8 6 24 6 32 0', 'none', 'stroke="#8a6a10" stroke-width="2"') + P('M270 330l-2 80M330 330l2 80', 'none', 'stroke="#8a6a10" stroke-width="1.4" opacity=".6"') + [326, 356, 386, 416].map(y => C(304, y, 2, '#6a5010')).join('')
        + shadow(300, 506, 40, 4) + P('M276 470h18v30c0 4-2 6-6 6h-18c-4 0-4-6 0-8l6-2z', '#2a2e2a') + P('M306 470h18v28l10 2c4 2 4 6 0 6h-22c-4 0-6-2-6-6z', '#2a2e2a') + R(276, 470, 18, 5, '#3a403a') + R(306, 470, 18, 5, '#3a403a');
      return s + vignette();
    },
    chest(st) {
      const open = done(st, 'chest');
      // looking down at the chest on the floorboards: its lid, the front with the lock, the iron bands
      let s = R(0, 0, W, H, 'url(#gFloor)', 'filter="url(#fWood)"') + R(0, 0, W, H, '#000', 'opacity=".35"') + boards(0, H, 180, -400, 40);
      s += shadow(180, 556, 170, 14, .7);
      if (!open) s += P('M34 150h292l10 80H24z', 'url(#gWoodLt)', 'filter="url(#fWood)"') + [70, 290].map(x => P(`M${x - 7} 150h14l${x < 180 ? -2 : 2} 80h-14z`, '#2a2e34')).join('') + P('M34 150h292', 'none', 'stroke="#fff" stroke-opacity=".15" stroke-width="2"');
      else {
        // the lid thrown back, its inside towards you; the chest open, the card lying inside
        s += P('M34 150l-10-110h312l-10 110z', 'url(#gWood)', 'filter="url(#fWoodV)"') + P('M34 150l-10-110h312l-10 110z', '#000', 'opacity=".35"') + R(60, 60, 240, 70, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"')
          + P('M34 150h292l10 80H24z', '#1a0e06') + P('M40 156h280l6 68H34z', '#3a2a1c', 'filter="url(#fCloth)"') + P('M34 150h292l-4 10H38z', '#000', 'opacity=".5"');
        if (!done(st, 'stencil')) s += item('stencil', 180, 196, 2.4, 4);
      }
      s += R(24, 230, 312, 316, 'url(#gWoodLt)', 'rx="6" filter="url(#fWoodV)"') + R(24, 230, 312, 316, '#000', 'opacity=".12" rx="6"') + R(24, 230, 312, 14, '#000', 'opacity=".25"') + [70, 290].map(x => R(x - 7, 230, 14, 316, '#2a2e34') + [260, 400, 520].map(y => C(x, y, 2.4, '#5a5e64')).join('')).join('')
        + R(28, 520, 304, 26, '#000', 'opacity=".15"');
      s += T(180, 278, 12, '#efe2c4', 'KEEPER', 'letter-spacing="5" font-family="Georgia,serif"');
      s += shadow(180, 476, 100, 8, .5) + R(84, 310, 192, 160, 'url(#gBrassBody)', 'rx="12"') + R(84, 310, 192, 160, 'none', 'rx="12" stroke="#5a3e10" stroke-width="2"') + [[94, 320], [266, 320], [94, 460], [266, 460]].map(([x, y]) => C(x, y, 3, '#5a3e10')).join('');
      s += wheels(lockOf(st, 'chest').pz, st.pz, 180, 390, { w: 44, gap: 54 });
      return s + vignette(.9);
    },
    bolts(st) {
      const open = done(st, 'bolts');
      let s = R(0, 0, W, H, 'url(#gWhitewash)') + R(0, 0, W, H, '#000', 'opacity=".3"');
      s += shadow(180, 566, 150, 14, .7) + R(40, 84, 280, 476, 'url(#gIron)', 'rx="14"') + R(40, 84, 280, 476, '#000', 'rx="14" filter="url(#fGrain)"') + R(40, 84, 280, 476, 'none', 'rx="14" stroke="#1a1c1e" stroke-width="3"');
      s += R(80, 116, 200, 74, '#0a1410', 'rx="10"') + T(180, 154, 40, '#7dffa0', typed(st.pz, 4), 'letter-spacing="2"');
      s += pad(118, 236, { gap: 62, size: 48, face: 'url(#gSteel)', rim: '#3a3e44', ink: '#1a1e22', ok: '#2a6a2a', clear: '#8a2a1a' });
      s += C(180, 516, 6, open ? '#4dff88' : '#5a1a1a') + (open ? glow(180, 516, 24, 'Green', .9) : '');
      return s + vignette(.9);
    },
  };

  const ALL = { inn, moonbox: box, lampshop: shop, train, compass: chest, theatre, attic, hive, post, clocks, starbox, lighthouse };
  // the picture of a view; a missing view draws a plain dark wall, so a typo never breaks the screen
  function view(L, id, st) {
    const fn = ALL[L.id] && ALL[L.id][id];
    return fn ? fn({ ...st, L }) : R(0, 0, W, H, '#111');
  }
  return { view, ALL };
})();
globalThis.Scenes = Scenes;
