// Lilac Lantern 18: the pictures of every view, level by level. SVG text only, no DOM.
// Each view is a function of the run (what is done, what is lit) and returns its 360 x 480 picture.
// st: { run, L, beam: the torch beam is on screen (marks that only show in it get the reveal mask), thumb, pz: lock state }
const Scenes = (() => {
  const { R, P, C, E, L: Ln, T, shadow, glow, vignette, grain, room, sym, arrow, dial, keypad, order, FLOWER } = Art;
  const done = (st, id) => !!st.run.done[id];

  // ------------------------------------------------------------------ THE GUEST ROOM
  const bedsideTable = (st, open, battery) => shadow(88, 356, 46, 8)
    + R(52, 270, 72, 76, 'url(#gWood)', 'filter="url(#fWood)"') + R(46, 262, 84, 9, 'url(#gWoodLt)', 'rx="2" filter="url(#fWood)"') + R(46, 270, 84, 2, '#0006')
    + (open ? P('M56 280h64l6-12H50z', '#1a0e08') + (battery ? `<g transform="translate(0 -2)"><rect x="74" y="271" width="22" height="6" rx="2" fill="#2b2b2b"/><rect x="74" y="271" width="9" height="6" rx="2" fill="#c8892e"/><rect x="95" y="272.5" width="2.4" height="3" fill="#bbb"/></g>` : '') : '')
    + `<g ${open ? 'transform="translate(-4 8) scale(1.07) translate(-1.8 -1)"' : ''}>` + R(57, 279, 62, 26, 'url(#gWoodLt)', 'rx="2" filter="url(#fWood)"') + R(57, 279, 62, 26, 'none', 'rx="2" stroke="#2a160a" stroke-opacity=".6"') + E(88, 292, 6, 3, 'url(#gGold)') + '</g>'
    + R(57, 310, 62, 32, '#000', 'rx="2" opacity=".16"') + R(54, 346, 6, 10, '#3a2010') + R(116, 346, 6, 10, '#3a2010');
  const lamp = on => E(88, 261, 14, 3, '#000', 'opacity=".4"') + E(88, 246, 11, 15, 'url(#gVase)') + R(86, 222, 4, 12, '#b68a3a')
    + P('M76 198h24l9 28H67z', on ? 'url(#gShadeLit)' : 'url(#gShade)') + Ln(67, 226, 109, 226, '#8a6a40', 1.5);
  // the room's own light: the lamp when on, the moon always
  const roomLight = (st, lx, ly) => {
    const on = st.run.flags.lamp;
    return R(0, 0, 360, 480, '#0b0614', `opacity="${on ? .22 : 0}" pointer-events="none"`) + (on ? glow(lx, ly, 330, 'Warm', 1) : '');
  };

  const guest = {
    bed(st) {
      const on = st.run.flags.lamp;
      let s = room();
      // the chalk marks: only a torch held close shows them
      if (st.beam) s += `<g mask="url(#mReveal)" filter="url(#fChalk)">` + sym('circle', 304, 124, 16, '#f4f1ea') + sym('triangle', 305, 152, 16, '#f4f1ea') + sym('wave', 304, 178, 20, '#f4f1ea') + '</g>';
      // window, night outside
      s += R(24, 74, 88, 130, '#d8ccc0') + R(30, 80, 76, 118, 'url(#gSky)') + C(84, 104, 9, '#f6f0d8') + C(88, 101, 8, '#1a2650', 'opacity=".95"')
        + C(44, 96, .9, '#fff') + C(60, 88, .7, '#fff') + C(52, 120, .8, '#fff') + C(96, 130, .6, '#fff')
        + P('M30 180l14-10 12 6 16-14 18 10 16-8v34H30z', '#0a0f22') + R(66, 80, 4, 118, '#d8ccc0') + R(30, 137, 76, 4, '#d8ccc0')
        + R(20, 200, 96, 8, '#e8dcd0') + R(20, 207, 96, 3, '#0005')
        + R(8, 62, 122, 4, 'url(#gGold)', 'rx="2"')
        + P('M10 64h26c2 40-2 90 4 182H6c6-92 2-142 4-182z', 'url(#gCurt)', 'filter="url(#fCloth)"')
        + P('M100 64h28c2 40-2 90 4 182h-36c6-92 2-142 4-182z', 'url(#gCurt)', 'filter="url(#fCloth)"');
      // painting
      s += R(198, 98, 88, 66, '#000', 'opacity=".4" filter="url(#fSoft2)" transform="translate(3 5)"') + R(192, 90, 92, 70, 'url(#gGold)')
        + `<linearGradient id="gSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9a86a"/><stop offset=".45" stop-color="#c46a5a"/><stop offset=".46" stop-color="#2f5a72"/><stop offset="1" stop-color="#1c3546"/></linearGradient>`
        + R(199, 97, 78, 56, 'url(#gSea)') + C(252, 118, 8, '#ffe2a8', 'opacity=".9"') + P('M199 123c14-6 24-2 34 0s22-4 44-2v3H199z', '#5a3a4a', 'opacity=".7"')
        + P('M212 136l8-12 2 12zM222 136h14l-4 4h-8z', '#f0e6d8') + grain(199, 97, 78, 56);
      // bed
      s += shadow(232, 424, 140, 14)
        + P('M138 300V214c0-14 10-22 26-24 40-6 112-6 152 0 16 2 26 10 26 24v86z', 'url(#gWood)', 'filter="url(#fWoodV)"')
        + P('M150 296v-76c0-8 6-14 16-15 36-5 100-5 136 0 10 1 16 7 16 15v76z', '#000', 'opacity=".18"')
        + P('M148 290c-2-22 4-30 22-32 22-2 46-2 62 2 8 4 8 20 4 30z', 'url(#gPillow)', 'filter="url(#fCloth)"')
        + P('M244 290c-4-10-4-26 4-30 16-4 40-4 62-2 18 2 24 10 22 32z', 'url(#gPillow)', 'filter="url(#fCloth)"')
        + P('M132 282c40-6 156-6 196 0l26 98H106z', 'url(#gQuilt)', 'filter="url(#fCloth)"')
        + P('M150 300c30 4 60 2 80-4M180 330c40 8 90 4 120-6M126 352c50 6 120 8 210-2', 'none', 'stroke="#2a1838" stroke-opacity=".5" stroke-width="5" stroke-linecap="round" filter="url(#fSoft2)"')
        + P('M150 296c30 4 60 2 80-4M180 326c40 8 90 4 120-6', 'none', 'stroke="#b79acb" stroke-opacity=".3" stroke-width="3" stroke-linecap="round" filter="url(#fSoft2)"')
        + P('M106 380h248l4 18c-50 6-206 6-256 0z', '#4b2f5f', 'filter="url(#fCloth)"')
        + P('M110 384c4 6 8 10 14 12M160 384c2 6 4 10 6 14M214 384v14M268 384c-2 6-4 10-6 14M330 384c-4 6-8 10-14 12', 'none', 'stroke="#2a1838" stroke-opacity=".5" stroke-width="2"')
        + P('M108 396c50 6 196 6 248 0v26H108z', 'url(#gGap)') + R(112, 398, 10, 26, 'url(#gWoodLt)', 'rx="2"') + R(342, 398, 10, 26, 'url(#gWoodLt)', 'rx="2"');
      s += bedsideTable(st, done(st, 'drawer'), !done(st, 'battery')) + lamp(on);
      s += P('M60 440h250l24 40H30z', '#6a2a30', 'filter="url(#fCloth)"') + P('M70 446h230l18 30H46z', 'none', 'stroke="#d6a94a" stroke-opacity=".5" stroke-width="2"');
      s += roomLight(st, 88, 222) + P('M30 200h76l120 280H40z', 'url(#gMoon)', `filter="url(#fSoft)" style="mix-blend-mode:screen" opacity="${on ? .45 : 1}" pointer-events="none"`);
      return s + vignette();
    },
    under(st) {
      let s = R(0, 0, 360, 480, '#070404') + P('M0 170h360v310H0z', 'url(#gFloor)', 'filter="url(#fWood)"');
      for (let x = -400; x <= 760; x += 48) s += Ln(180 + (x - 180) * .12, 172, x, 480, '#0a0503', 1.4, 'stroke-opacity=".6"');
      s += R(0, 150, 360, 22, '#1e140f') + P('M0 0h360v150c-60 10-300 10-360 0z', '#0d0907')
        + `<g fill="#2a1a10" filter="url(#fWood)">` + R(0, 18, 360, 14, '#2a1a10') + R(0, 58, 360, 16, '#2a1a10') + R(0, 104, 360, 18, '#2a1a10') + '</g>'
        + P('M0 140c60 14 300 14 360 0v14c-60 12-300 12-360 0z', '#3a2414')
        + `<g fill="#8a8078" opacity=".55" filter="url(#fFuzz)">` + C(54, 300, 10, '#8a8078') + C(300, 250, 7, '#8a8078') + C(318, 388, 13, '#8a8078') + C(110, 210, 5, '#8a8078') + '</g>'
        + P('M30 410c10-10 30-12 44-4 8 6 4 16-6 18-14 2-32 0-38-14z', '#3c4f6a');
      if (!done(st, 'torch')) s += shadow(262, 318, 40, 7, .6) + `<g transform="rotate(-8 262 300)"><defs><linearGradient id="uMetal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8ecf0"/><stop offset=".4" stop-color="#8a929c"/><stop offset="1" stop-color="#2a3038"/></linearGradient></defs>`
        + R(214, 292, 76, 18, 'url(#uMetal)', 'rx="5"') + P('M226 293v16M232 293v16M238 293v16', 'none', 'stroke="#1a1e24" stroke-opacity=".6"')
        + R(286, 288, 16, 26, 'url(#uMetal)', 'rx="4"') + E(302, 301, 3.5, 11, '#bfe3ff', 'opacity=".85"') + '</g>';
      // the shoebox: pushed aside, then its lid off
      const moved = done(st, 'moveBox'), lid = done(st, 'lid');
      s += `<g ${moved ? 'transform="translate(-96 18) rotate(-4 190 300)"' : ''}>` + shadow(190, 352, 88, 12, .6)
        + P('M112 270h150l14 14v62H126l-14-14z', '#6a4c30') + P('M112 270h150v62H112z', '#a8845c')
        + (lid ? P('M114 262h146l16 14H128z', '#2a1c10') + (done(st, 'scrap') ? '' : `<g transform="rotate(-6 196 268)">` + P('M176 262h34l-3 4 3 4-3 4H176z', '#f1e6cc') + T(193, 268, 7, '#3a2a40', '86') + '</g>')
          : P('M108 262h158v16H108z', '#c09a6c') + P('M266 262l14 14v6l-14-4z', '#7a5a3a'))
        + R(150, 294, 74, 24, '#efe6d4', 'rx="3" opacity=".85"') + P('M158 302h44M158 309h30', 'none', 'stroke="#6a5a48" stroke-width="2"') + '</g>';
      if (lid) s += `<g transform="translate(150 300) rotate(-20)">` + R(0, 0, 150, 14, '#c09a6c') + '</g>';
      s += R(0, 0, 360, 480, 'url(#gGlowWarm)', 'opacity=".25" style="mix-blend-mode:screen" transform="translate(0 260) scale(1 .9)"');
      return s + vignette(1.3);
    },
    wardrobe(st) {
      const open = done(st, 'ward'), unlocked = done(st, 'dial');
      let s = room() + R(24, 110, 60, 96, 'url(#gGold)') + R(29, 115, 50, 86, 'url(#gMirror)') + P('M34 120l20 0-16 40z', '#fff', 'opacity=".18"');
      s += shadow(180, 420, 120, 12, .65);
      // the wardrobe: cornice, two doors, feet
      s += R(90, 56, 180, 16, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(84, 50, 192, 8, 'url(#gWood)') + R(96, 72, 168, 340, 'url(#gWood)', 'filter="url(#fWoodV)"');
      if (open) {
        s += R(104, 78, 152, 328, '#120a06') + R(108, 92, 144, 4, '#6a6a70') + P('M150 96c-10 30-14 120-8 200h60c6-80 2-170-8-200z', '#151b28', 'opacity=".9"')
          + P('M96 72l-34 14v316l34 10z', 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + P('M264 72l34 14v316l-34 10z', 'url(#gWoodLt)', 'filter="url(#fWoodV)"');
      } else {
        for (const x of [104, 184]) s += R(x, 80, 72, 324, 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + R(x + 10, 92, 52, 140, 'none', 'stroke="#2a160a" stroke-opacity=".5" stroke-width="2"') + R(x + 10, 250, 52, 140, 'none', 'stroke="#2a160a" stroke-opacity=".5" stroke-width="2"');
        s += Ln(180, 80, 180, 404, '#1a0c04', 2) + R(166, 236, 6, 30, 'url(#gGold)', 'rx="3"') + R(188, 236, 6, 30, 'url(#gGold)', 'rx="3"');
        // the dial lock through both handles
        s += `<g transform="translate(180 268) scale(.2) translate(-180 -270)">` + dial({ syms: ['circle', 'triangle', 'wave', 'square', 'star', 'cross'] }, { v: unlocked ? [0, 1, 2] : [4, 3, 5] }, unlocked).replace(/data-pz="\d"/g, '') + '</g>';
      }
      s += R(100, 410, 12, 12, '#2a160a') + R(248, 410, 12, 12, '#2a160a');
      // chair
      s += shadow(310, 412, 44, 8) + R(282, 260, 8, 150, 'url(#gWoodDk)') + R(334, 260, 8, 150, 'url(#gWoodDk)') + R(278, 252, 68, 10, 'url(#gWoodLt)', 'rx="3"')
        + R(286, 272, 52, 6, 'url(#gWoodLt)') + R(286, 292, 52, 6, 'url(#gWoodLt)') + P('M274 330h76l6 14h-88z', '#5d3e70', 'filter="url(#fCloth)"') + R(276, 344, 8, 70, 'url(#gWoodDk)') + R(340, 344, 8, 70, 'url(#gWoodDk)');
      s += P('M20 440h320l20 40H0z', '#6a2a30', 'filter="url(#fCloth)"');
      s += roomLight(st, -60, 220);
      return s + vignette();
    },
    wardIn(st) {
      let s = R(0, 0, 360, 480, 'url(#gWoodDk)', 'filter="url(#fWoodV)"') + R(0, 0, 360, 60, '#120804') + R(0, 58, 360, 8, '#3a2210')
        + R(20, 90, 320, 8, 'url(#gSteel)', 'rx="4"');
      // hangers and the long coat
      s += P('M180 98l-6 -10a6 6 0 1 1 12 0', 'none', 'stroke="#aab" stroke-width="2"') + P('M120 120l60-22 60 22', 'none', 'stroke="#aab" stroke-width="3"')
        + shadow(184, 300, 90, 160, .5)
        + P('M124 118c-18 40-26 180-22 320h156c4-140-4-280-22-320l-36-14-20 60-20-60z', 'url(#gCoat)', 'filter="url(#fCloth)"')
        + P('M160 104l20 60 20-60 8 4-22 90h-12l-22-90z', '#1c2434') + P('M180 164v270', 'none', 'stroke="#141a26" stroke-width="2"')
        + [200, 250, 300, 350].map(y => C(188, y, 4, '#c8a050')).join('')
        + P('M80 120c-8 60-10 160-4 300h30c-6-140-2-240 8-300z', '#5a2a3a', 'filter="url(#fCloth)" opacity=".9"')
        + P('M280 120c8 60 10 160 4 300h-30c6-140 2-240-8-300z', '#3a4a3a', 'filter="url(#fCloth)" opacity=".9"');
      // the pocket, and a screwdriver handle just showing
      if (!done(st, 'screwdriver')) s += `<g transform="rotate(-70 174 262)">` + R(164, 256, 22, 10, '#e0b83a', 'rx="4"') + '</g>';
      s += P('M146 262h66l-2 8h-62z', '#2a3446') + P('M146 262h66', 'none', 'stroke="#141a26" stroke-width="2"');
      s += R(40, 440, 60, 22, '#3a2010', 'rx="8"') + R(110, 444, 60, 20, '#3a2010', 'rx="8"');
      s += glow(180, 600, 420, 'Warm', .5);
      return s + vignette(1.2);
    },
    dial(st) {
      return R(0, 0, 360, 480, 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + Ln(180, 0, 180, 480, '#1a0c04', 3)
        + R(150, 40, 20, 110, 'url(#gGold)', 'rx="10"') + R(190, 40, 20, 110, 'url(#gGold)', 'rx="10"')
        + dial(st.L.steps.find(s => s.id === 'dial').pz, st.pz, done(st, 'dial')) + glow(-40, 120, 400, 'Warm', .6) + vignette(.8);
    },
    door(st) {
      let s = room();
      // a framed sampler of a house
      s += R(30, 110, 70, 86, 'url(#gGold)') + R(36, 116, 58, 74, '#e8dcc0') + P('M48 170v-24l17-14 17 14v24z', 'none', 'stroke="#8a4a4a" stroke-width="2"') + R(60, 154, 10, 16, '#8a4a4a');
      s += R(126, 66, 128, 352, '#2a1a10') + R(132, 72, 116, 344, 'url(#gWood)', 'filter="url(#fWoodV)"');
      for (const [x, y, w, h] of [[144, 86, 40, 120], [196, 86, 40, 120], [144, 226, 40, 170], [196, 226, 40, 170]]) s += R(x, y, w, h, 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + R(x, y, w, h, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"');
      if (done(st, 'out')) s += R(132, 72, 116, 344, '#fff2d0') + glow(190, 240, 260, 'White', 1) + P('M132 72l46 -10v360l-46 -6z', 'url(#gWood)', 'filter="url(#fWoodV)"');
      // handle plate with keyhole
      s += R(204, 262, 24, 50, 'url(#gGold)', 'rx="5"') + E(216, 276, 8, 8, 'url(#gGold)') + C(216, 296, 3, '#1a0c04') + P('M214 296h4l1 8h-6z', '#1a0c04');
      // keypad on the wall
      s += R(264, 198, 42, 60, 'url(#gSteel)', 'rx="5"') + R(268, 202, 34, 10, '#0e1a14', 'rx="2"');
      for (let i = 0; i < 9; i++) s += R(270 + (i % 3) * 11, 216 + Math.floor(i / 3) * 12, 8, 9, '#2a2e34', 'rx="2"');
      s += C(300, 207, 2, done(st, 'keypad') ? '#4dff88' : '#ff4a4a') + glow(300, 207, 10, done(st, 'keypad') ? 'Green' : 'Red', .9);
      // the vent low on the wall
      if (done(st, 'vent')) {
        s += R(38, 392, 70, 36, '#050304') + (done(st, 'keyTag') ? '' : `<g transform="translate(46 388) scale(.7)">` + Art.icon('keyTag').replace(/<\/?svg[^>]*>/g, '') + '</g>')
          + `<g transform="rotate(-10 120 430)">` + R(110, 396, 60, 34, 'url(#gSteel)', 'rx="3" opacity=".9"') + '</g>';
      } else {
        s += R(34, 388, 78, 44, 'url(#gSteel)', 'rx="3"');
        for (let y = 394; y < 428; y += 6) s += R(40, y, 66, 3, '#2a2e34');
        s += [[38, 392], [108, 392], [38, 428], [108, 428]].map(([x, y]) => C(x, y, 1.8, '#5a606a')).join('');
      }
      s += P('M120 440h140l14 40H106z', '#6a2a30', 'filter="url(#fCloth)"');
      s += roomLight(st, -40, 300);
      return s + vignette();
    },
    vent(st) {
      let s = R(0, 0, 360, 480, 'url(#gWallLilac)') + R(0, 0, 360, 480, 'url(#pPaper)') + grain(0, 0, 360, 480) + R(0, 400, 360, 80, '#3e2a22') + R(0, 400, 360, 4, '#6a5046');
      if (done(st, 'vent')) {
        s += R(70, 130, 220, 200, '#050304') + R(76, 136, 208, 188, '#0d0907') + P('M76 136l40 40h128l40-40z', '#1a120e') + P('M76 324l40-40h128l40 40z', '#140c08')
          + `<g fill="#8a8078" opacity=".4" filter="url(#fFuzz)">` + C(120, 300, 10, '#8a8078') + C(250, 296, 7, '#8a8078') + '</g>';
        if (!done(st, 'keyTag')) s += `<g transform="translate(118 196) scale(2.6)">` + Art.icon('keyTag').replace(/<\/?svg[^>]*>/g, '') + '</g>';
        s += `<g transform="rotate(14 300 420)">` + R(230, 340, 120, 110, 'url(#gSteel)', 'rx="6"') + '</g>';
      } else {
        s += shadow(184, 340, 120, 12, .5) + R(60, 120, 240, 220, 'url(#gSteel)', 'rx="8"');
        for (let y = 140; y < 320; y += 16) s += R(76, y, 208, 9, '#22262c', 'rx="3"') + R(76, y + 9, 208, 2, '#fff', 'opacity=".2"');
        for (const [x, y] of [[74, 132], [286, 132], [74, 328], [286, 328]]) s += C(x, y, 7, 'url(#gSteel)', 'stroke="#3a4048"') + Ln(x - 4, y - 4, x + 4, y + 4, '#2a2e34', 2);
      }
      s += glow(-40, 200, 420, 'Warm', .55);
      return s + vignette(.9);
    },
    keypad(st) {
      return R(0, 0, 360, 480, 'url(#gWallLilac)') + R(0, 0, 360, 480, 'url(#pPaper)') + grain(0, 0, 360, 480)
        + keypad({ answer: '4186' }, st.pz, done(st, 'keypad')) + glow(-40, 200, 420, 'Warm', .5) + vignette(.8);
    },
  };

  // ------------------------------------------------------------------ THE MUSIC BOX
  // the box on a table by candlelight, seen from four sides. w: how wide this side is
  function boxSide(st, w, inner) {
    const x0 = 180 - w / 2, x1 = 180 + w / 2;
    let s = R(0, 0, 360, 480, '#120a08') + glow(60, 120, 360, 'Candle', .55)
      // the table top, far edge to near
      + P('M-20 230L380 230L380 480L-20 480z', 'url(#gWood)', 'filter="url(#fWood)"') + R(0, 226, 360, 6, '#0006')
      // a candle at the back
      + R(44, 150, 14, 70, '#efe6d4') + P('M51 132c5 6 5 12 0 16-5-4-5-10 0-16z', '#ffd070') + glow(51, 140, 120, 'Candle', 1) + E(51, 222, 18, 4, 'url(#gGold)')
      + shadow(180, 392, w / 2 + 26, 14, .75);
    // feet, body, lid (seen a little from above)
    s += [x0 + 10, x1 - 22].map(x => R(x, 372, 12, 14, 'url(#gGold)', 'rx="2"')).join('')
      + R(x0, 186, w, 190, 'url(#gRosewood)', 'filter="url(#fWood)"')
      + R(x0 + 8, 196, w - 16, 170, 'none', 'stroke="#d6a94a" stroke-opacity=".7" stroke-width="2"')
      + P(`M${x0 - 6} 186L${x0 + 14} 146H${x1 - 14}L${x1 + 6} 186z`, 'url(#gRoseTop)', 'filter="url(#fWood)"')
      + R(x0 - 6, 180, w + 12, 10, 'url(#gGold)')
      + [[x0, 186], [x1 - 14, 186], [x0, 362], [x1 - 14, 362]].map(([x, y]) => R(x, y, 14, 14, 'url(#gGold)')).join('');
    s += inner;
    s += glow(60, 120, 520, 'Candle', .35);
    return s + vignette(1.1);
  }
  const box = {
    front(st) {
      let i = '';
      if (done(st, 'flowers')) i += R(68, 176, 224, 8, '#ffd08a', 'opacity=".55" filter="url(#fSoft2)"');
      if (done(st, 'wind')) {
        i += R(110, 270, 140, 64, '#2a120c', 'rx="6"');
        [['rose', 133], ['lily', 167], ['tulip', 201], ['daisy', 235]].forEach(([k, x]) => i += C(x, 302, 15, 'url(#gBrassRim)') + C(x, 302, 12, '#1f3a5a') + `<g transform="translate(${x} 302) scale(.33) translate(${-x} -302)">` + FLOWER[k](x, 302) + '</g>');
        i += C(180, 352, 11, 'url(#gGold)') + C(180, 350, 3, '#1a0804') + P('M178.5 350h3l1 7h-5z', '#1a0804');
        i += `<g transform="translate(0 -60)">` + R(110, 262, 140, 12, 'url(#gGold)', 'rx="3"') + '</g>';
      } else {
        i += R(110, 270, 140, 64, 'url(#gGold)', 'rx="6"') + R(118, 278, 124, 48, 'none', 'stroke="#7a5a20" stroke-width="1.5" rx="4"')
          + P('M130 302c10-10 20-10 30 0s20 10 30 0 20-10 30 0', 'none', 'stroke="#7a5a20" stroke-width="1.5"');
      }
      if (done(st, 'out')) i += P('M84 340h192l14 40H70z', 'url(#gRosewood)') + P('M92 344h176l8 22H84z', 'url(#gFelt)') + C(180, 354, 9, 'none', 'stroke="#f3d68a" stroke-width="3"') + C(180, 345, 4, '#bfe3ff') + glow(180, 350, 80, 'Warm', 1);
      return boxSide(st, 220, i);
    },
    right(st) {
      let i = '';
      const open = done(st, 'sideDrawer');
      if (open) {
        i += R(124, 290, 112, 36, '#120604') + P('M112 318h136l8 30H104z', '#d6b07a', 'filter="url(#fWood)"') + P('M104 348h152v18H104z', 'url(#gRosewood)')
          + E(180, 357, 7, 4, 'url(#gGold)');
        if (!done(st, 'crank')) i += `<g transform="translate(150 300) scale(1.3)">` + Art.icon('crank').replace(/<\/?svg[^>]*>/g, '') + '</g>';
      } else {
        i += R(120, 288, 120, 40, 'url(#gRosewood)', 'filter="url(#fWood)"') + R(120, 288, 120, 40, 'none', 'stroke="#d6a94a" stroke-opacity=".6"') + E(180, 308, 7, 4, 'url(#gGold)');
      }
      return boxSide(st, 150, i);
    },
    back(st) {
      // the enamel picture: four flowers in a vase, standing at their own heights
      const H = st.L.heights, base = 330;
      let i = R(92, 238, 146, 106, 'url(#gGold)', 'rx="6"') + R(98, 244, 134, 94, '#e8e0d0', 'rx="4"');
      [['rose', 124], ['lily', 152], ['tulip', 180], ['daisy', 208]].forEach(([k, x]) => {
        const top = base - 20 - H[k] * 16;
        i += Ln(x, base - 14, x, top, '#3a7a3a', 2.4) + `<g transform="translate(${x} ${top}) scale(.42) translate(${-x} ${-top})">` + FLOWER[k](x, top) + '</g>';
      });
      i += P('M140 316h68l-6 22h-56z', '#3a5a8a') + R(138, 312, 72, 6, '#4a6a9a', 'rx="3"');
      i += grain(98, 244, 134, 94);
      i += C(276, 310, 22, 'url(#gBrassRim)') + R(268, 302, 16, 16, '#120604');
      if (done(st, 'wind')) i += `<g transform="translate(262 296) scale(1.1)">` + Art.icon('crank').replace(/<\/?svg[^>]*>/g, '') + '</g>';
      return boxSide(st, 220, i);
    },
    left(st) {
      const out = done(st, 'knob');
      let i = R(150, 228, 60, 60, 'none', 'stroke="#d6a94a" stroke-opacity=".5" rx="30"')
        + C(180, 286, 18, 'url(#gBrassRim)') + R(176, out ? 274 : 282, 8, out ? 14 : 6, 'url(#gGold)') + C(180, out ? 274 : 282, 9, 'url(#gBrassRim)')
        + (out ? shadow(180, 300, 14, 4, .5) : '');
      return boxSide(st, 150, i);
    },
    flowers(st) {
      const s = st.L.steps.find(x => x.id === 'flowers');
      return R(0, 0, 360, 480, 'url(#gRosewood)', 'filter="url(#fWood)"') + R(30, 70, 300, 340, 'none', 'stroke="#d6a94a" stroke-opacity=".6" stroke-width="3" rx="16"')
        + order(s.pz, st.pz, 'flower', done(st, 'flowers')) + glow(40, 40, 420, 'Candle', .45) + vignette(.9);
    },
    lid(st) {
      let s = R(0, 0, 360, 480, '#120a08') + R(20, 20, 320, 160, 'url(#gGold)', 'rx="8"') + R(30, 30, 300, 140, 'url(#gMirror)', 'rx="4"')
        + P('M40 40l90 0-60 110z', '#fff', 'opacity=".2"')
        + R(20, 180, 320, 280, 'url(#gRosewood)', 'rx="10"') + R(36, 196, 288, 248, 'url(#gFelt)', 'rx="6" filter="url(#fCloth)"')
        // the comb and cylinder
        + R(60, 390, 240, 30, 'url(#gGold)', 'rx="6"') + [...Array(20)].map((_, k) => Ln(70 + k * 11, 392, 70 + k * 11, 418, '#7a5a20', 1.4)).join('');
      // a slot under where the dancer stood
      s += E(180, 318, 34, 12, '#1a0604');
      if (done(st, 'dancer') && !done(st, 'tinyKey')) s += `<g transform="translate(160 300) scale(.85)">` + Art.icon('tinyKey').replace(/<\/?svg[^>]*>/g, '') + '</g>';
      // the dancer on her round stand
      const dx = done(st, 'dancer') ? 90 : 0;
      s += `<g transform="translate(${dx} 0)">` + shadow(180, 322, 40, 8, .6) + E(180, 318, 38, 12, 'url(#gGold)') + E(180, 314, 36, 10, '#f6ead8')
        + P('M180 300l-26 4c10-10 20-14 26-12 6-2 16 2 26 12z', '#f2c8d8') + P('M176 300l-4-56h16l-4 56z', '#f6dce6') + C(180, 232, 9, '#f6e0d0')
        + P('M172 250l-22-24M188 250l22-24', 'none', 'stroke="#f6e0d0" stroke-width="3" stroke-linecap="round"') + P('M172 228c2-8 14-8 16 0', '#5a3a2a') + '</g>';
      s += glow(180, 200, 420, 'Candle', .4);
      return s + vignette(1);
    },
  };

  // ------------------------------------------------------------------ THE CELLAR
  function stoneWall() {
    let s = R(0, 0, 360, 480, 'url(#gStone)', 'filter="url(#fStone)"');
    for (let y = 0, row = 0; y < 400; y += 40, row++) {
      s += Ln(0, y, 360, y, '#1a1816', 2, 'stroke-opacity=".6"');
      for (let x = (row % 2) * 45; x < 360; x += 90) s += Ln(x, y, x, y + 40, '#1a1816', 2, 'stroke-opacity=".6"');
    }
    return s + R(0, 400, 360, 80, '#2a2622', 'filter="url(#fStone)"') + R(0, 398, 360, 4, '#0008');
  }
  // the bare bulb, lit once the fuse is in
  const bulb = (st, x) => Ln(x, 0, x, 34, '#111', 1.5) + R(x - 5, 32, 10, 8, '#555') + E(x, 48, 9, 11, done(st, 'power') ? '#fff6d8' : '#3a3a36', 'opacity=".95"')
    + (done(st, 'power') ? glow(x, 48, 420, 'White', 1) + R(0, 0, 360, 480, '#ffe8c0', 'opacity=".14" style="mix-blend-mode:screen" pointer-events="none"') : '');
  const cellar = {
    shelves(st) {
      let s = stoneWall() + bulb(st, 300);
      // painted arrows, low on the wall
      s += `<g opacity=".8">` + st.L.painted.map((d, i) => arrow(d, 72 + i * 54, 362, 34, '#d8d0b8')).join('') + '</g>';
      // shelves and jars
      for (const y of [150, 240]) s += R(20, y, 320, 10, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(20, y + 10, 320, 4, '#0007');
      const jars = [[50, 150, '#6a3a1a'], [92, 150, '#3a5a2a'], [134, 150, '#8a5a1a'], [290, 150, '#5a2a3a'], [60, 240, '#4a3a2a'], [110, 240, '#6a6a2a'], [290, 240, '#3a2a1a']];
      for (const [x, y, c] of jars) s += R(x - 16, y - 46, 32, 46, c, 'rx="7"') + R(x - 16, y - 46, 32, 46, 'url(#gGlass)', 'rx="7"') + R(x - 12, y - 54, 24, 10, '#8a6a4a', 'rx="3"');
      // the jar with a metal lid
      s += R(222, 104, 34, 46, '#5a5a6a', 'rx="7" opacity=".7"') + R(222, 104, 34, 46, 'url(#gGlass)', 'rx="7"');
      if (!done(st, 'jar')) s += R(220, 96, 38, 10, 'url(#gSteel)', 'rx="3"');
      else s += `<g transform="rotate(-24 286 144)">` + R(266, 140, 38, 10, 'url(#gSteel)', 'rx="3"') + '</g>' + (done(st, 'fuse') ? '' : `<g transform="translate(222 98) scale(.7)">` + Art.icon('fuse').replace(/<\/?svg[^>]*>/g, '') + '</g>');
      s += R(170, 188, 40, 52, '#2a2a2a', 'rx="4"') + R(180, 180, 20, 8, '#555', 'rx="2"');
      // barrel
      s += shadow(70, 452, 52, 8) + P('M30 334c-4 40-4 80 0 120h80c4-40 4-80 0-120z', 'url(#gWood)', 'filter="url(#fWoodV)"') + R(28, 352, 84, 5, '#3a3a3a') + R(28, 430, 84, 5, '#3a3a3a') + E(70, 334, 40, 8, '#2a1a0e');
      return s + vignette(1.2);
    },
    fuse(st) {
      let s = stoneWall() + bulb(st, 70);
      // pipes
      s += R(0, 84, 360, 12, 'url(#gGrey)') + R(318, 84, 12, 316, 'url(#gGrey)');
      // the fuse box
      s += shadow(184, 300, 70, 8, .6) + R(120, 140, 120, 160, 'url(#gGrey)', 'rx="6"') + R(126, 146, 108, 148, '#2a2e32', 'rx="4"');
      const fuses = x => R(x, 196, 26, 52, '#d8d0c0', 'rx="4"') + R(x + 4, 206, 18, 32, '#bfe3ff', 'opacity=".5"') + R(x + 8, 188, 10, 8, '#999') + R(x + 8, 248, 10, 8, '#999');
      s += fuses(136) + fuses(198) + R(170, 190, 22, 66, '#111', 'rx="3"');
      if (done(st, 'power')) s += fuses(167) + R(132, 156, 96, 16, '#1a1a1a') + C(222, 164, 4, '#4dff88') + glow(222, 164, 20, 'Green', .9);
      if (!done(st, 'fusebox')) s += R(118, 138, 124, 164, 'url(#gGrey)', 'rx="6"') + R(130, 150, 100, 20, '#e8c040') + T(180, 160, 11, '#1a1a1a', '\u26a1') + R(228, 210, 6, 24, '#2a2e32', 'rx="3"');
      else s += P('M120 140l-40 14v146l40 0z', 'url(#gGrey)', 'opacity=".95"');
      // the nail and key
      s += C(306, 140, 3, '#666');
      if (!done(st, 'padKey')) s += `<g transform="translate(290 128) rotate(80 16 24) scale(.7)">` + Art.icon('padKey').replace(/<\/?svg[^>]*>/g, '') + '</g>';
      return s + vignette(1.2);
    },
    hatch(st) {
      let s = stoneWall() + bulb(st, 300);
      // the hatch above the steps
      s += R(110, 30, 140, 70, 'url(#gWoodDk)', 'filter="url(#fWood)"') + R(110, 30, 140, 70, 'none', 'stroke="#000" stroke-width="3"') + R(110, 60, 140, 6, '#3a3a3a');
      if (done(st, 'out')) s += R(110, 30, 140, 70, '#dfeaff') + glow(180, 60, 300, 'White', 1) + P('M110 30l-20-26h180l-20 26z', 'url(#gWoodDk)');
      if (!done(st, 'padlock')) s += R(168, 64, 24, 8, '#4a4a4a') + P('M170 100v-14a10 10 0 0 1 20 0v14', 'none', 'stroke="#9aa4ae" stroke-width="4"') + R(162, 98, 36, 34, 'url(#gSteel)', 'rx="5"') + C(180, 112, 3, '#222');
      else s += `<g transform="rotate(70 140 300)">` + R(132, 290, 30, 28, 'url(#gSteel)', 'rx="5"') + '</g>';
      // stone steps up
      for (let k = 0; k < 6; k++) { const y = 420 - k * 48, w = 200 - k * 18; s += R(180 - w / 2, y, w, 48, '#4a4640', 'filter="url(#fStone)"') + R(180 - w / 2, y, w, 6, '#6a6660') + R(180 - w / 2, y + 42, w, 6, '#0006'); }
      // the arrow panel
      s += R(240, 240, 64, 76, 'url(#gGrey)', 'rx="6"') + R(246, 246, 52, 64, '#2a2e32', 'rx="4"');
      [['up', 272, 260], ['right', 288, 278], ['down', 272, 296], ['left', 256, 278]].forEach(([d, x, y]) => s += arrow(d, x, y, 12, '#cfd6dc'));
      s += C(296, 252, 2.5, done(st, 'arrows') ? '#4dff88' : done(st, 'power') ? '#ff4a4a' : '#333');
      return s + vignette(1.2);
    },
    arrows(st) {
      const s = st.L.steps.find(x => x.id === 'arrows');
      return stoneWall() + R(30, 50, 300, 420, 'url(#gGrey)', 'rx="18"') + R(40, 60, 280, 400, '#2a2e32', 'rx="12"')
        + order(s.pz, st.pz, 'arrow', done(st, 'arrows')) + glow(300, -40, 400, 'White', .5) + vignette(.8);
    },
  };

  const ALL = { guest, musicbox: box, cellar };
  // the picture of a view; missing views draw a plain dark wall so a typo never breaks the screen
  function view(L, id, st) {
    const fn = ALL[L.id] && ALL[L.id][id];
    return fn ? fn({ ...st, L }) : R(0, 0, 360, 480, '#111');
  }
  return { view, ALL };
})();
globalThis.Scenes = Scenes;
