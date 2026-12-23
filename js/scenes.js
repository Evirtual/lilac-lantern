// Lilac Lantern 18: the pictures of every view, level by level. SVG text only, no DOM.
// Each view is a function of the run (what is done, what is lit) and returns its 360 x 640 picture.
// Tall on purpose: a phone shows all of it; a short or wide screen crops ceiling and floor, never what you tap.
// st: { run, L, beam: a light is on screen in the dark, thumb, pz: lock state }
const Scenes = (() => {
  const { W, H, R, P, C, E, L: Ln, T, shadow, glow, vignette, grain, room, wheels, pad, typed, progress, moon, clockFace, flame } = Art;   // flame: the inn's candles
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

  // ------------------------------------------------------------------ THE LAMP SHOP
  // the shop is drawn as it is; the darkness on top, with your light cut out of it, comes from the screen
  const powered = st => done(st, 'power');
  const shopRoom = () => room({ wall: 'url(#gWallShop)', paper: 'url(#pStripe)', floorY: 500, beams: false }) + R(0, 330, W, 154, 'url(#pPanel)', 'opacity=".9"');
  const pendant = (x, on) => Ln(x, 0, x, 70, '#1a1a1a', 2) + P(`M${x - 22} 92c0-14 10-22 22-22s22 8 22 22z`, '#2e4a40') + E(x, 92, 22, 4, on ? '#fff3c8' : '#3a3a30') + (on ? glow(x, 100, 190, 'Warm', 1) : '');
  const shopLight = st => powered(st) ? R(0, 0, W, H, '#ffcf7a', 'opacity=".06" style="mix-blend-mode:screen" pointer-events="none"') : R(0, 0, W, H, '#0a1418', 'opacity=".3" pointer-events="none"');
  // a lantern for the shelves: brass top, glass, a base
  const shopLamp = (x, y, s = 1, col = '#2e2a26') => `<g transform="translate(${x} ${y}) scale(${s})">` + P('M-14 -30h28l-5 8h-18z', col) + R(-13, -22, 26, 34, '#a8c4c8', 'rx="4" opacity=".3"') + P('M-13 -22v34M13 -22v34', 'none', `stroke="${col}" stroke-width="2.4"`) + R(-16, 12, 32, 10, col, 'rx="3"') + R(-13, -22, 26, 34, 'url(#gGlass)', 'rx="4"') + '</g>';
  const shop = {
    counter(st) {
      const on = powered(st);
      let s = shopRoom() + pendant(90, on) + pendant(270, on);
      // the shelves behind, with boxes of wicks and mantles
      for (const y of [176, 252]) s += R(20, y, 320, 8, 'url(#gWoodLt)') + R(20, y + 8, 320, 3, '#0007');
      const boxCols = ['#8a3a2a', '#c89a3a', '#3a5a7a', '#5a7a3a', '#7a4a6a'];
      for (let i = 0; i < 9; i++) s += R(28 + i * 35, 140 + (i % 3) * 6, 28, 36 - (i % 3) * 6, boxCols[i % 5], 'rx="2"') + R(28 + i * 35, 150, 28, 6, '#f1e6cc', 'opacity=".6"');
      for (let i = 0; i < 6; i++) s += shopLamp(52 + i * 52, 228, .8);
      // the counter, and the dark gap under it
      s += shadow(180, 504, 180, 10, .7) + R(14, 328, 332, 18, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(14, 344, 332, 4, '#0008') + R(22, 348, 316, 122, 'url(#gWood)', 'filter="url(#fWoodV)"')
        + [34, 134, 234].map(x => R(x, 360, 92, 98, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"')).join('') + R(22, 470, 316, 30, '#050302');
      if (!done(st, 'shopKey')) s += item('shopKey', 180, 486, .6, -8);
      // the lantern, the bell, the till
      if (!done(st, 'lantern')) s += shadow(76, 332, 30, 5) + '<g transform="translate(76 294) scale(1.7)">' + P('M-14 -26h28l-5 8h-18z', '#2e2a26') + P('M0 -26v-8M-6 -34h12', 'none', 'stroke="#2e2a26" stroke-width="2.4" stroke-linecap="round"')
        + R(-13, -18, 26, 34, '#a8c4c8', 'rx="4" opacity=".3"') + P('M-13 -18v34M13 -18v34', 'none', 'stroke="#2e2a26" stroke-width="2.4"') + R(-16, 16, 32, 6, '#2e2a26', 'rx="3"') + R(-13, -18, 26, 34, 'url(#gGlass)', 'rx="4"') + '</g>';
      s += shadow(152, 330, 20, 4) + E(152, 328, 18, 4, '#3a2a18') + P('M138 328c0-14 6-20 14-20s14 6 14 20z', 'url(#gGold)') + C(152, 306, 3, 'url(#gGold)');
      s += shadow(254, 332, 56, 6) + P('M208 330l6-58h80l6 58z', 'url(#gBrassBody)') + R(214, 236, 80, 38, 'url(#gBrassBody)', 'rx="6"') + R(222, 244, 64, 22, '#1a1208', 'rx="3"')
        + T(254, 255, 14, '#f4e8c8', done(st, 'till') ? '2 6 0 4' : '0 0 0 0', 'font-family="Georgia,serif"')
        + [...Array(12)].map((_, i) => C(224 + (i % 4) * 20, 286 + Math.floor(i / 4) * 13, 4.5, '#efe6d0')).join('') + R(206, 326, 96, 8, '#5a3e10', 'rx="2"');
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
      // hanging lamps, each with a price tag on a string
      [75, 145, 215, 285].forEach((x, i) => {
        s += Ln(x, 92, x, 140, '#1a1a1a', 2) + P(`M${x - 26} 140h52l-8 12h-36z`, '#2e4a40') + E(x, 190, 30, 36, on ? '#ffeebb' : '#a8c4c8', `opacity="${on ? .8 : .28}"`) + E(x, 190, 30, 36, 'url(#gGlass)') + R(x - 12, 224, 24, 8, '#2e4a40', 'rx="2"')
          + (on ? glow(x, 190, 90, 'Warm', 1) : '')
          + Ln(x, 232, x + 4, 256, '#c8b898', 1) + `<g transform="rotate(${[-8, 6, -4, 9][i]} ${x + 4} 256)">` + P(`M${x - 10} 262l14-8 14 8v32h-28z`, '#efe2c4') + C(x + 4, 262, 2, '#6a5a40') + '</g>';
      });
      // the pencilled prices: too faint for a candle; the lantern's light shows them
      const nums = st.L.tags.map((n, i) => T([79, 149, 219, 289][i], 280, 16, '#3a3040', n, 'font-family="Georgia,serif" opacity=".85"')).join('');
      if (done(st, 'tags')) s += nums;
      else if (st.beam && strong) s += `<g mask="url(#mReveal)">${nums}</g>`;
      // the shelving: lamps for sale, and cans at the bottom
      s += R(16, 316, 328, 226, 'url(#gWoodDk)', 'filter="url(#fWoodV)"') + R(16, 316, 328, 10, 'url(#gWoodLt)');
      for (const y of [420, 534]) s += R(16, y, 328, 10, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(16, y + 10, 328, 3, '#0008');
      for (let i = 0; i < 5; i++) s += shadow(56 + i * 62, 420, 20, 3, .5) + shopLamp(56 + i * 62, 394, 1.05, i % 2 ? '#5a3e10' : '#2e2a26');
      for (const [x, col] of [[60, '#7a3a2a'], [120, '#3a5a2a'], [184, '#6a6a6a']]) s += R(x - 22, 470, 44, 64, col, 'rx="4"') + R(x - 22, 486, 44, 18, '#efe2c4', 'opacity=".75"');
      if (!done(st, 'oil')) s += item('oil', 284, 494, 1.75);
      return s + shopLight(st) + vignette();
    },
    door(st) {
      const on = powered(st), out = done(st, 'out');
      let s = shopRoom() + pendant(180, on);
      // the door: glass in the top half, the shutter down outside
      s += R(92, 108, 176, 394, '#1a1410') + R(100, 116, 160, 386, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(116, 132, 128, 172, out ? '#cfe6ff' : '#2a2e34');
      if (!out) for (let y = 136; y < 304; y += 10) s += R(116, y, 128, 5, '#4a5058');
      else s += glow(180, 220, 200, 'White', 1);
      s += R(116, 132, 128, 172, 'url(#gGlass)') + R(116, 304, 128, 6, '#1a1410') + R(118, 330, 124, 150, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"');
      // the sign
      s += Ln(150, 136, 138, 156, '#c8b898', 1.2) + Ln(210, 136, 222, 156, '#c8b898', 1.2) + R(120, 156, 120, 46, '#7a1a1a', 'rx="4"') + T(180, 179, 20, '#f4e8c8', out ? 'OPEN' : 'CLOSED', 'letter-spacing="3" font-family="Georgia,serif"');
      // the lock and the handle
      s += shadow(188, 380, 24, 4) + R(166, 322, 44, 56, 'url(#gBrassBody)', 'rx="6"') + C(188, 342, 5, '#1a0c04') + P('M185.6 342h4.8l1.6 12h-8z', '#1a0c04') + C(226, 352, 10, 'url(#gBrassRim)');
      // the fuse box
      s += shadow(300, 306, 38, 5) + R(264, 200, 72, 102, 'url(#gGrey)', 'rx="4"') + R(264, 200, 72, 102, '#000', 'rx="4" filter="url(#fGrain)"');
      if (on) s += R(272, 210, 56, 80, '#1a1c20', 'rx="2"') + [0, 1, 2].map(i => R(280 + i * 15, 222, 10, 30, '#bfe3ff', 'rx="2" opacity=".7"')).join('') + C(300, 274, 4, '#4dff88') + glow(300, 274, 20, 'Green', .9);
      else s += R(270, 206, 60, 90, 'none', 'stroke="#2a2e32" stroke-width="2" rx="3"') + P('M302 220l-10 18h8l-4 16 12-20h-8l4-14z', '#f2c418') + C(300, 274, 4, '#5a1a1a');
      // a price list by the door
      s += R(30, 120, 50, 80, '#efe2c4', 'opacity=".9"') + ['LAMPS', 'OIL', 'WICKS'].map((w, i) => T(55, 140 + i * 20, 9, '#3a3040', w, 'letter-spacing="1"')).join('');
      return s + shopLight(st) + vignette();
    },
  };

  const ALL = { inn, moonbox: box, lampshop: shop };
  // the picture of a view; a missing view draws a plain dark wall, so a typo never breaks the screen
  function view(L, id, st) {
    const fn = ALL[L.id] && ALL[L.id][id];
    return fn ? fn({ ...st, L }) : R(0, 0, W, H, '#111');
  }
  return { view, ALL };
})();
globalThis.Scenes = Scenes;
