// Lilac Lantern: the drawing kit. Builds SVG text only, no DOM.
// Every view is 360 x 640. Materials come from noise filters (wood grain, plaster, cloth, stone) and gradients;
// light is drawn in layers on top: glows blended with "screen", darkness, then a vignette.
const Art = (() => {
  const W = 360, H = 640;
  const f = n => +(+n).toFixed(1), f2 = n => +(+n).toFixed(2);
  const R = (x, y, w, h, fill, ex = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" ${ex}/>`;
  const P = (d, fill, ex = '') => `<path d="${d}" fill="${fill}" ${ex}/>`;
  const C = (x, y, r, fill, ex = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" ${ex}/>`;
  const E = (x, y, rx, ry, fill, ex = '') => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" ${ex}/>`;
  const L = (x1, y1, x2, y2, st, w = 1, ex = '') => `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${st}" stroke-width="${w}" stroke-linecap="round" ${ex}/>`;
  // text; ex may set its own font-family or font-weight (an attribute written twice keeps only the first, so the
  // defaults are left out when ex has its own)
  // it stands with the middle of its drawn height on y, whatever font the phone has: digits by their own height (those of the
  // code, on a keypad's display: of), words by their capitals. Measured in the page (js/app.js: ink); without one, a usual font's
  let ink = null;
  const setInk = fn => { ink = fn; }, MET = { mid: .35, w: .6, sp: .25 }, FONT = 'Rubik,system-ui,sans-serif', own = (ex, a, d) => (new RegExp(a + '="([^"]+)"').exec(ex) || [0, d])[1];
  const met = (ex, of) => { const s = String(of); return ink ? ink(own(ex, 'font-family', FONT), own(ex, 'font-weight', '700'), own(ex, 'font-style', 'normal'), /[a-z]/i.test(s) ? 'H' : s.replace(/[^0-9]/g, '') || s) : MET; };
  const T = (x, y, s, fill, txt, ex = '', of = txt) => `<text x="${Array.isArray(x) ? x.map(f2).join(' ') : f(x)}" y="${f2(y + s * met(ex, of).mid)}" font-size="${f(s)}" fill="${fill}" text-anchor="middle"${/font-family=/.test(ex) ? '' : ` font-family="${FONT}"`}${/font-weight=/.test(ex) ? '' : ' font-weight="700"'} ${ex}>${txt}</text>`;
  // a keypad's display, n places: what is typed, then a dash for each still to come. Every place keeps its spot, so a digit
  // typed changes that place only (a dash is not as wide as a digit: written as one line, the whole row moved at every press)
  const readout = (x, y, s, fill, v, code, ex = '', gap = 0) => { const n = code.length, m = met(ex, code), st = m.w * s + m.sp * s + 2 * gap;
    return T(Array.from({ length: 2 * n - 1 }, (_, i) => x + (i - n + 1) * st / 2), y, s, fill, (v + '_'.repeat(n)).slice(0, n).split('').join(' '), ex, code); };
  const G = (inner, ex = '') => `<g ${ex}>${inner}</g>`;
  // the light along the top of a rounded shape (a rect x, y, w with corners of radius r): a band b0..b1 down from its top,
  // its ends following the corners, so the shine never shows past the rounded edge
  const shine = (x, y, w, r, b0, b1, fill = '#fff', ex = '') => { const r2 = Math.min(r, w / 2), at = b => { const d = Math.min(b, r2); return r2 - Math.sqrt(Math.max(0, r2 * r2 - (r2 - d) * (r2 - d))); };
    const i0 = at(b0), i1 = at(b1), arc = (b, i) => b < r2 ? `A${f(r2)} ${f(r2)} 0 0 1 ` : 'L';
    return P(`M${f(x + i0)} ${f(y + b0)}H${f(x + w - i0)}${b0 < r2 ? `A${f(r2)} ${f(r2)} 0 0 1 ${f(x + w - i1)} ${f(y + Math.min(b1, r2))}` : ''}${b1 > r2 ? `V${f(y + b1)}` : ''}H${f(x + i1)}${b1 > r2 ? `V${f(y + Math.max(b0, r2))}` : ''}${b0 < r2 ? `A${f(r2)} ${f(r2)} 0 0 1 ${f(x + i0)} ${f(y + b0)}` : ''}Z`, fill, ex); };
  const shadow = (x, y, rx, ry, op = .55) => E(x, y, rx, ry, '#000', `opacity="${op}" filter="url(#fSoft)"`);
  const glow = (x, y, r, kind = 'Warm', op = 1) => C(x, y, r, `url(#gGlow${kind})`, `opacity="${op}" style="mix-blend-mode:screen" pointer-events="none"`);
  const vignette = (op = 1) => R(0, 0, W, H, 'url(#gVig)', `opacity="${op}" pointer-events="none"`);
  const grain = (x, y, w, h) => R(x, y, w, h, '#000', 'filter="url(#fGrain)" pointer-events="none"');
  // floorboards running toward a vanishing point
  function boards(y0, y1, vx, vy, step = 34, col = '#1a0d06', op = .55) {
    let s = '';
    for (let x = -500; x <= 860; x += step) s += L(x, y0, vx + (x - vx) * (y1 - vy) / (y0 - vy), y1, col, 1.2, `stroke-opacity="${op}"`);
    return s;
  }
  // a room wall, 360 x 640: beamed ceiling, papered wall, skirting, boards running away toward the middle
  function room({ wall = 'url(#gWallInn)', paper = 'url(#pPaper)', floorY = 470, beams = true } = {}) {
    let s = R(0, 0, W, 86, 'url(#gCeil)');
    if (beams) for (const x of [-20, 120, 260]) s += P(`M${x} 0h44l-6 86h-32z`, 'url(#gWoodDk)', 'filter="url(#fWood)"');
    s += R(0, 80, W, 10, '#5a4038') + R(0, 89, W, 3, '#0006')
      + R(0, 92, W, floorY - 92, wall) + (paper ? R(0, 92, W, floorY - 92, paper) : '') + grain(0, 92, W, floorY - 92)
      + R(0, 92, W, 60, '#000', 'opacity=".25"')
      + `<g clip-path="url(#cFloor${floorY})">` + R(0, floorY, W, H - floorY, 'url(#gFloor)', 'filter="url(#fWood)"') + boards(floorY, H, 180, 250) + R(0, floorY, W, 50, '#000', 'opacity=".35"') + '</g>'
      + R(0, floorY - 16, W, 18, '#3e2a22') + R(0, floorY - 16, W, 2.5, '#6a5046') + R(0, floorY + 1, W, 3, '#0006');
    return s;
  }

  // ---------- items, drawn in a 0..48 box ----------
  const metal = id => `<linearGradient id="${id}" x2="0" y2="1"><stop offset="0" stop-color="#eef2f6"/><stop offset=".45" stop-color="#8a929c"/><stop offset="1" stop-color="#2a3038"/></linearGradient>`;
  const keyShape = (col, dark) => `<circle cx="14" cy="24" r="7" fill="none" stroke="${col}" stroke-width="3.6"/><rect x="20" y="22.2" width="20" height="3.6" rx="1.2" fill="${col}"/><rect x="33" y="25" width="3" height="5" fill="${col}"/><rect x="37.5" y="25" width="2.6" height="4" fill="${col}"/><circle cx="14" cy="24" r="7" fill="none" stroke="${dark}" stroke-width=".8" opacity=".6"/>`;
  const flame = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="9" fill="url(#gGlowCandle)"/><path d="M0 -8c3.4 4 4 7 0 10c-4-3-3.4-6 0-10z" fill="#ffd36a"/><path d="M0 -4c1.4 2 1.6 3.6 0 5c-1.6-1.4-1.4-3 0-5z" fill="#fff6d0"/></g>`;
  // a carrying lantern: ring, cap, glass chimney with the wick in it, and a glass fount below that shows the oil:
  // clear and empty, or full and amber. lit: a flame and its glow. wick false: an empty burner, no wick
  const lanternIcon = (tank, lit, wick = true) => `<path d="M19.5 8.5a4.5 4.5 0 0 1 9 0" fill="none" stroke="#3a2a18" stroke-width="2.2"/>`
    + (lit ? `<circle cx="24" cy="22" r="17" fill="url(#gGlowCandle)"/>` : '')
    + `<path d="M15 13.5h18l-4-5H19z" fill="#5a4630"/>`
    + (wick ? `<rect x="17" y="13.5" width="14" height="15" rx="2" fill="${lit ? '#ffe9a8' : '#cfe0ea'}" opacity="${lit ? .62 : .3}"/>` : `<rect x="17" y="13.5" width="14" height="15" rx="2" fill="#4a5662" opacity=".55"/>`)   // no wick: clear smoky glass, so the empty burner shows
    
    + (wick ? `<rect x="22.6" y="23" width="2.8" height="5.5" fill="${lit ? '#3a2a18' : '#efe6d0'}"/>` : `<path d="M20.5 28h7" stroke="#8a7050" stroke-width="1.8"/><circle cx="24" cy="26.6" r="1.3" fill="#0a0806"/>`)
    + (lit ? flame(24, 19.6, .95) : '')
    + `<path d="M19.2 15.5v11" stroke="#fff" stroke-width="1" opacity=".45"/><path d="M17 13.5v15M31 13.5v15" stroke="#5a4630" stroke-width="2"/><rect x="15.5" y="28.5" width="17" height="3" rx="1" fill="#5a4630"/>`
    + `<ellipse cx="24" cy="37" rx="10.5" ry="6" fill="${tank ? '#e39a26' : '#25303a'}"/>`
    + (tank ? `<path d="M14.6 35.4h18.8" stroke="#ffd27a" stroke-width="1.4"/><ellipse cx="24" cy="39.4" rx="8" ry="2.6" fill="#b86a12"/>` : `<ellipse cx="24" cy="37" rx="10.5" ry="6" fill="#cfe0ea" opacity=".12"/>`)
    + `<ellipse cx="24" cy="37" rx="10.5" ry="6" fill="none" stroke="#5a4630" stroke-width="2"/><path d="M17.5 34.6c2-1.6 4-2 6-2" stroke="#fff" stroke-width="1.2" fill="none" opacity="${tank ? .7 : .5}"/><rect x="15" y="42" width="18" height="3" rx="1.2" fill="#5a4630"/>`;
  // a crumpled cloth: a lumpy outline, folds in shadow with light along them, a corner hanging loose, paint smeared on it.
  // wet: darker, a wet sheen, drips
  const ragIcon = wet => { const [c, d, l] = wet ? ['#a89a7a', '#6e6046', '#c4b896'] : ['#d6c6a0', '#9a8862', '#efe2c0'];
    const drop = (x, y, k) => `<path d="M${x} ${y - 4 * k}C${x + 1.6 * k} ${y - 1.4 * k} ${x + 2.6 * k} ${y} ${x + 2.6 * k} ${y + 1.2 * k}A${2.6 * k} ${2.6 * k} 0 0 1 ${x - 2.6 * k} ${y + 1.2 * k}C${x - 2.6 * k} ${y} ${x - 1.6 * k} ${y - 1.4 * k} ${x} ${y - 4 * k}z" fill="#d8ecf4" fill-opacity=".85" stroke="#7a9aa8" stroke-width=".5"/><path d="M${x - 1.1 * k} ${y + .4 * k}a1.2 1.2 0 0 0 .8 1.4" fill="none" stroke="#fff" stroke-width=".5" opacity=".8"/>`;
    // the same cloth as on the easel, held up by a pinch of it off to the left: it hangs lopsided, folds falling from the pinch
    // to an uneven hem, the far corner longest. Paint smeared across the folds, fading out at both ends
    const hem = [[11.6, 33.4], [19.6, 35.6], [27.6, 38.8], [35, 42.6]];
    return `<path d="M15.4 8.6C10.6 15.4 8 23.6 7 31.4Q10 34.8 13.6 32.8Q17.4 37.2 22.4 35Q27 39.4 31.4 38Q35.4 45.4 39.4 43.6C37.8 31 30.4 17 21.6 8.6z" fill="${c}"/>`
      + hem.map(([x, y]) => `<path d="M17.6 10C${(x + 18) / 2 - 1.2} 19 ${x - 1.4} 26 ${x - 1.6} ${y - 1}L${x + 1.6} ${y}C${x + .8} 26 ${(x + 18) / 2 + 1} 19 19.6 10z" fill="${d}" opacity=".42"/>`).join('')
      + hem.slice(0, 3).map(([x, y]) => `<path d="M19.6 10.4C${(x + 20) / 2 + 2} 19 ${x + 4.4} 27 ${x + 3.6} ${y - 2.2}" fill="none" stroke="${l}" stroke-width="1.2" stroke-linecap="round" opacity=".55"/>`).join('')
      + ['R#d83a2a', 'B#3a6ad8', 'Y#e6b030'].map(k => `<linearGradient id="gSm${k[0]}i" x2="1" y2="1"><stop offset="0" stop-color="${k.slice(1)}" stop-opacity="0"/><stop offset=".5" stop-color="${k.slice(1)}" stop-opacity=".7"/><stop offset="1" stop-color="${k.slice(1)}" stop-opacity="0"/></linearGradient>`).join('')   // its own, so the icon carries them wherever it is drawn
      + '<path d="M12.6 20Q17 25 22.6 30.4" fill="none" stroke="url(#gSmRi)" stroke-width="2.8"/><path d="M23 21.4Q27.4 27 31.6 34.6" fill="none" stroke="url(#gSmBi)" stroke-width="2.4"/><path d="M15.4 29Q18.6 31 20.6 34" fill="none" stroke="url(#gSmYi)" stroke-width="2"/>'
      + `<path d="M14.4 9.8Q13.6 4.6 18 4.6Q22.6 4.4 22.2 9.6Q18.4 11.6 14.4 9.8z" fill="${l}"/><path d="M15.6 7.6q2.6 1.4 5.2 0" fill="none" stroke="${d}" stroke-width=".8" opacity=".7"/>`
      + (wet ? drop(13.4, 39.4, .72) + drop(26.6, 42, .62) : ''); };
  // a five-pointed star head, gold; short: one point left off (a gap where it goes)
  // a star whose every ray has a light face and a dark face either side of its ridge (the outline drawn over them)
  const starFacets = (cx, cy, r1, r2, n, short) => { let d = ''; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / n, r = short && i === 0 ? r2 : r1, al = a - Math.PI / n, ar = a + Math.PI / n;
      const T = f(cx + r * Math.cos(a)) + ' ' + f(cy + r * Math.sin(a)), Lp = f(cx + r2 * Math.cos(al)) + ' ' + f(cy + r2 * Math.sin(al)), Rp = f(cx + r2 * Math.cos(ar)) + ' ' + f(cy + r2 * Math.sin(ar)), C0 = f(cx) + ' ' + f(cy);
      d += '<path d="M' + C0 + 'L' + Lp + 'L' + T + 'z" fill="#f4d27c"/><path d="M' + C0 + 'L' + T + 'L' + Rp + 'z" fill="#b4862c"/>'; }
    return d + starPath(cx, cy, r1, r2, n, short).replace('fill="url(#gGold)"', 'fill="none"'); };
  const starPath = (cx, cy, r1, r2, n, short) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, r = i % 2 ? r2 : (short && i === 0 ? r2 : r1); d += (i ? 'L' : 'M') + f(cx + r * Math.cos(a)) + ' ' + f(cy + r * Math.sin(a)); } return '<path d="' + d + 'z" fill="url(#gGold)" stroke="#6a4a10" stroke-width="1"/>'; };
  // the pricked card's even grid of pricks, every one drawn alike (the ones that go right through look the same): cols x rows from x0 y0, gap apart, rows 1.18 gaps apart (E.pinGrid's shape)
  const pinCard = (cols, rows, x0, y0, gap, side) => { let s = ''; for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
    const x = x0 + (side ? r * 1.18 : c) * gap, y = y0 + (side ? c : r * 1.18) * gap; s += `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${(gap * .32).toFixed(2)}" fill="#7a6440" class="prick"/>`; } return s; };
  // the star key: a round, straight shaft, one width from the bow to the star, lit from above along its length, that ends right at
  // the star: cut along the star's two back edges, so the star sits on its end. Its front point runs straight on along the
  // shaft, so held shaft up at its socket it stands as the socket does (scenes.js: the socket is this star at the size the key
  // goes in). Drawn so the join never shows a seam: the outlines first, under everything; the shaft once under the star (so no
  // outline lies under the join); the star's dark sides as one solid star, its light sides over them; then the shaft's end over
  // the star, cut along its back edges. short: one point missing. The star keeps its whole shape: where the
  // point goes is an empty dark setting with a gold rim, and the hole for the point's peg
  const SK = { cx: 38.6, r1: 8.6, r2: 3.8, turn: 18 };
  const starKeyArt = short => {
    const { cx, r1, r2, turn } = SK, pts = [], LT = '#f4d27c', DK = '#b4862c', OL = '#6a4a10', q = v => f(v[0]) + ' ' + f(v[1]);
    for (let i = 0; i < 10; i++) { const a = (turn - 90 + i * 36) * Math.PI / 180, r = i % 2 ? r2 : r1; pts.push([cx + r * Math.cos(a), 24 + r * Math.sin(a)]); }
    const star = 'M' + pts.map(q).join('L') + 'z', shaft = 'M10.4 21.7H' + cx + 'V26.3H10.4z';
    // the shaft's end: along the star's back edges, from the notch (pts[7]) out to the back points
    const n = pts[7], edge = (o, y) => n[0] + (o[0] - n[0]) * (y - 24) / (o[1] - 24);
    const end = 'M10.4 21.7H' + f(edge(pts[8], 21.7)) + 'L' + q(n) + 'L' + f(edge(pts[6], 26.3)) + ' 26.3H10.4z';
    let fac = '<path d="' + star + '" fill="' + DK + '"/>';
    for (let i = 0; i < 5; i++) fac += '<path d="M' + f(cx) + ' 24L' + q(pts[(2 * i + 9) % 10]) + 'L' + q(pts[2 * i]) + 'z" fill="' + LT + '"/>';
    const notch = short ? '<g transform="translate(' + cx + ' 24) rotate(' + turn + ')"><path d="M0 -8.6L2.23 -3.07H-2.23Z" fill="#d9b05a"/><path d="M0 -7.5L1.72 -3.1H-1.72Z" fill="#1c1004" stroke="#6a4a10" stroke-width=".35" stroke-linejoin="round"/><rect x="-.8" y="-3.2" width="1.6" height="1.5" rx=".25" fill="#1c1004"/></g>' : '';
    return '<defs><linearGradient id="gSkSh" gradientUnits="userSpaceOnUse" x1="0" y1="21.7" x2="0" y2="26.3"><stop offset="0" stop-color="#f3d68a"/><stop offset=".55" stop-color="#d0a24a"/><stop offset="1" stop-color="#9a7228"/></linearGradient>'
      + '<linearGradient id="gSkHi" gradientUnits="userSpaceOnUse" x1="11" x2="30.5"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".55" stop-color="#fff" stop-opacity=".4"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>'
      + '<path d="' + shaft + '" fill="none" stroke="' + OL + '" stroke-width="2"/><path d="' + star + '" fill="none" stroke="' + OL + '" stroke-width="2" stroke-linejoin="round"/>'
      + '<path d="' + shaft + '" fill="url(#gSkSh)"/>' + fac + notch + '<path d="' + end + '" fill="url(#gSkSh)"/><rect x="11" y="22.6" width="19.5" height=".8" fill="url(#gSkHi)"/>'
      + '<rect x="4" y="10" width="7" height="28" rx="2.4" fill="url(#gGold)" stroke="' + OL + '" stroke-width="1"/><path d="M6 14v20" stroke="#fff" stroke-width="1" opacity=".45"/>';
  };
  // a key made as one piece of gold, as a jeweller joins it (the note, the anchor, the sun): every part's dark outline first,
  // then every part filled by one light across the whole, so no join between them shows. goldKey: a round shaft lit from above,
  // as the star key's, from x0 to x1 along y, h half its width, its teeth [x, width, length] under it; line goes under all,
  // fill over it. goldOver: the light across the bow, from x1 y1 to x2 y2. keyCollar: the ring that holds bow and shaft
  const OUT = 'fill="none" stroke="#6a4a10" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
  const keyLight = (id, x1, y1, x2, y2, st) => '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '">' + st.map(([o, c]) => '<stop offset="' + o + '" stop-color="' + c + '"/>').join('') + '</linearGradient>';
  const goldOver = (id, ...at) => keyLight(id, ...at, [[0, '#f9e2a0'], [.45, '#dcb057'], [1, '#a27a2c']]);
  const goldKey = (id, x0, x1, y, h, teeth) => {
    const b = y + h, sh = 'M' + x0 + ' ' + f(y - h) + 'H' + (x1 - 1) + 'q1 0 1 1V' + f(b - 1) + 'q0 1 -1 1H' + x0 + 'z', bit = teeth.map(([x, w, l]) => 'M' + x + ' ' + f(b - 1) + 'h' + w + 'v' + f(l + 1) + 'h' + -w + 'z').join('');
    return { defs: keyLight(id + 'S', 0, f(y - h), 0, f(b), [[0, '#f3d68a'], [.55, '#d0a24a'], [1, '#9a7228']]) + keyLight(id + 'B', 0, f(b), 0, f(b + teeth[0][2]), [[0, '#c0923c'], [1, '#a67c30']]),
      line: '<path d="' + sh + bit + '" ' + OUT + '/>',
      fill: '<path d="' + bit + '" fill="url(#' + id + 'B)"/><path d="' + sh + '" fill="url(#' + id + 'S)"/><path d="M' + (x0 + 1) + ' ' + f(y - h + .9) + 'H' + (x1 - 2) + '" stroke="#fff" stroke-width=".7" opacity=".4"/>' };
  };
  const keyCollar = (x, y, h, w) => '<rect x="' + x + '" y="' + f(y - h) + '" width="' + w + '" height="' + 2 * h + '" rx="1" fill="url(#gGold)" stroke="#6a4a10" stroke-width=".9"/><path d="M' + f(x + .7) + ' ' + f(y - h + 1) + 'h' + f(w - 1.4) + '" stroke="#fff" stroke-width=".6" opacity=".5"/>';
  const noteKeyArt = () => {   // a real note: its stem let into its head, its flag grown out of the stem's top, tapering
    const k = goldKey('nk', 15, 42, 27, 2, [[34, 3, 5], [38.5, 2.6, 3]]), g = 'fill="url(#nkN)"', head = a => '<ellipse cx="11" cy="27.4" rx="7" ry="5.3" transform="rotate(-20 11 27.4)" ' + a + '/>';
    const stem = 'M14.6 8.4q0-1 1-1h1.2q1 0 1 1V27h-3.2z', flag = 'M17.2 7.6C18.2 12 26.4 13 24.6 21.6C23.2 17.4 20.6 16 17.2 15.6z', p = (d, a) => '<path d="' + d + '" ' + a + '/>';
    return '<defs>' + k.defs + goldOver('nkN', 4, 8, 20, 34) + '</defs>' + k.line + head(OUT) + p(stem, OUT) + p(flag, OUT) + k.fill + head(g) + p(stem, g) + p(flag, g)
      + '<path d="M15.7 9V22M6.2 28a5.4 4 -20 0 1 4.6-4" fill="none" stroke="#fff" stroke-width=".8" stroke-linecap="round" opacity=".5"/>' + keyCollar(18.6, 27, 3.4, 2.6);
  };
  const anchorKeyArt = () => {   // ring, stock, shank and arms with their flukes in one; the shaft out of the block at its middle
    const k = goldKey('ck', 13, 40, 24.2, 1.85, [[33, 3, 4.2], [37.4, 2.6, 2.8]]), g = 'url(#ckN)', bars = 'M12 14.6V32.6M7 19H17M4.6 26.6C6 34.6 18 34.6 19.4 26.6', fluke = 'M2.6 29.6L4.2 24.4L8 28.2zM21.4 29.6L19.8 24.4L16 28.2z';
    const ring = (c, w) => '<circle cx="12" cy="11.4" r="3.2" fill="none" stroke="' + c + '" stroke-width="' + w + '"/>', bar = (c, w) => '<path d="' + bars + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"/>';
    return '<defs>' + k.defs + goldOver('ckN', 2, 8, 22, 34) + '</defs>' + k.line + bar('#6a4a10', 5) + '<path d="' + fluke + '" ' + OUT + '/>' + ring('#6a4a10', 4) + k.fill + ring(g, 2) + bar(g, 3) + '<path d="' + fluke + '" fill="' + g + '"/>'
      + '<rect x="8.8" y="20.6" width="6.8" height="7.2" rx="1.6" fill="url(#gGold)" stroke="#6a4a10" stroke-width=".9"/><path d="M9.8 21.8h4.8" stroke="#fff" stroke-width=".6" opacity=".5"/>';
  };
  const sunKeyArt = () => {   // the shaft runs in under the sun, a collar where it comes out
    const k = goldKey('uk', 15, 42, 24, 2, [[34, 3, 5], [38.5, 2.6, 3]]);
    return '<defs>' + k.defs + '</defs>' + k.line + k.fill + starPath(13, 24, 12, 7.6, 8, 0) + '<circle cx="13" cy="24" r="6" fill="#e8c86a" stroke="#6a4a10" stroke-width="1"/><circle cx="13" cy="24" r="2" fill="#4a300a"/>' + keyCollar(25, 24, 3.6, 3.2);
  };
  const ICON = {
    poker: () => `<g transform="rotate(-40 24 24)"><rect x="4" y="22.4" width="34" height="3.2" rx="1.6" fill="#3a3e44"/><path d="M38 24c5 0 6 6 1 7" fill="none" stroke="#3a3e44" stroke-width="3" stroke-linecap="round"/><rect x="2" y="20" width="10" height="8" rx="3" fill="#b68a3a"/><path d="M6 24h28" stroke="#9aa4ae" stroke-width=".8" opacity=".7"/></g>`,
    matches: () => `<g transform="rotate(-18 24 24)"><rect x="24" y="17.5" width="20" height="15" rx="1" fill="#d8c08a"/><rect x="25.4" y="18.9" width="17.2" height="12.2" fill="#6a4a2a"/>${[20.4, 23.4, 26.4, 29.4].map(y => `<rect x="25.4" y="${y}" width="14" height="1.8" fill="#e8d0a0"/><ellipse cx="40.4" cy="${y + .9}" rx="1.9" ry="1.4" fill="#a0201a"/>`).join('')}<rect x="6" y="16" width="26" height="18" rx="2" fill="#c8402a"/><rect x="6" y="16" width="26" height="5" fill="#f2d24a"/><rect x="9" y="29" width="20" height="3" fill="#5a2a1a" opacity=".6"/><path d="M32 16.6v16.8" stroke="#7a2418" stroke-width="1"/></g>`,
    stub: () => `<path d="M11 38.6q13 6.4 26 0v1.8q-13 6.4-26 0z" fill="#8a7c60"/><ellipse cx="24" cy="38.6" rx="13" ry="3.6" fill="#e2d6ba"/><ellipse cx="24" cy="38.8" rx="9" ry="2.3" fill="#c9bb9c"/><rect x="17" y="21.5" width="14" height="17.5" rx="2" fill="#f2e8d0"/><path d="M17 26c3 2 5-1 7 1s4 1 7-1" fill="none" stroke="#d8c8a8" stroke-width="2"/><path d="M24 22.4v-2.6q0-.6.5-1" fill="none" stroke="#2a2018" stroke-width=".9" stroke-linecap="round"/>`,
    candle: () => `<path d="M11 42q13 6.4 26 0v1.8q-13 6.4-26 0z" fill="#8a7c60"/><ellipse cx="24" cy="42" rx="13" ry="3.6" fill="#e2d6ba"/><ellipse cx="24" cy="42.2" rx="9" ry="2.3" fill="#c9bb9c"/><rect x="17" y="24" width="14" height="18.4" rx="2" fill="#f2e8d0"/><path d="M17 28c3 2 5-1 7 1s4 1 7-1" fill="none" stroke="#d8c8a8" stroke-width="2"/><path d="M24 24v-4" stroke="#2a2018" stroke-width="1.4"/>` + flame(24, 15, 1.1),
    winder: () => `<g transform="rotate(-30 24 24)"><path d="M24 19C20 9 7 7 7 14s12 8 17 6c5 2 17 1 17-6s-13-5-17 5z" fill="url(#gGold)"/><path d="M24 19C20 9 7 7 7 14s12 8 17 6c5 2 17 1 17-6s-13-5-17 5z" fill="none" stroke="#8a6420" stroke-width="1"/><circle cx="12.5" cy="14" r="2" fill="#8a6420"/><circle cx="35.5" cy="14" r="2" fill="#8a6420"/><rect x="21.2" y="19" width="5.6" height="20" rx="1.4" fill="#c99a3e"/><rect x="22.2" y="22" width="1.4" height="15" fill="#ffe9a8" opacity=".6"/><circle cx="24" cy="19.6" r="3.6" fill="#c99a3e" stroke="#8a6420" stroke-width="1"/><circle cx="24" cy="19.6" r="1.2" fill="#8a6420"/><rect x="20.4" y="37" width="7.2" height="5" rx="1" fill="#8a6420"/><rect x="22.6" y="38.4" width="2.8" height="2.4" fill="#2a1a06"/></g>`,
    doorKey: () => `<g transform="rotate(25 24 24)">${keyShape('#8a8478', '#2a2620')}</g>`,
    pin: () => `<path d="M10 38L38 10" stroke="#d6a94a" stroke-width="2.4" stroke-linecap="round"/><circle cx="38" cy="10" r="4" fill="#e8c86a"/><circle cx="37" cy="9" r="1.4" fill="#fff" opacity=".6"/>`,
    lens: () => `<circle cx="24" cy="24" r="16" fill="#1e3a8a"/><circle cx="24" cy="24" r="16" fill="url(#gGlass)"/><circle cx="24" cy="24" r="16" fill="none" stroke="#c99a3e" stroke-width="2.5"/><path d="M17 15a11 11 0 0 1 9-4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>`,   // plain blue glass, as in the drawer and once fitted
    shaft: () => `<g transform="rotate(-30 24 24)"><rect x="12" y="22" width="28" height="4" rx="1.2" fill="#d6a94a"/><rect x="31" y="25" width="3" height="6" fill="#d6a94a"/><rect x="36" y="25" width="3" height="4.5" fill="#d6a94a"/><rect x="5" y="22.6" width="8" height="2.8" fill="#9a7a3a"/><path d="M6.5 22v4M8.5 22v4M10.5 22v4" stroke="#5a3e10" stroke-width=".9"/><path d="M14 23h22" stroke="#fff" stroke-width=".7" opacity=".5"/></g>`,
    bow: () => `<path d="M28 7A17 17 0 1 0 28 41A21 21 0 0 1 28 7z" fill="url(#gGold)" stroke="#6a4a10" stroke-width="1.2"/><path d="M14 16a13 13 0 0 0 0 16" fill="none" stroke="#fff" stroke-width="1.4" opacity=".55"/><rect x="19" y="20.5" width="14" height="7" rx="1.4" fill="#b68a3a" stroke="#6a4a10" stroke-width="1"/><circle cx="33" cy="24" r="2" fill="#3a2a10"/>`,
    moonKey: () => `<g transform="rotate(-30 24 24)"><path d="M15 11A13 13 0 1 0 15 37A16 16 0 0 1 15 11z" fill="url(#gGold)" stroke="#6a4a10" stroke-width="1"/><path d="M5 18a10 10 0 0 0 0 12" fill="none" stroke="#fff" stroke-width="1.2" opacity=".5"/><rect x="12" y="22" width="30" height="4" rx="1.2" fill="#d6a94a"/><rect x="34" y="25" width="3" height="6" fill="#d6a94a"/><rect x="39" y="25" width="3" height="4.5" fill="#d6a94a"/><path d="M14 23h25" stroke="#fff" stroke-width=".7" opacity=".5"/><rect x="6.6" y="20.4" width="6.4" height="7.2" rx="1.6" fill="#b68a3a" stroke="#6a4a10" stroke-width=".9"/><path d="M8.6 20.8v6.4M10.8 20.8v6.4" stroke="#6a4a10" stroke-width=".6" opacity=".7"/><path d="M7.4 21.6h4.8" stroke="#fff" stroke-width=".6" opacity=".5"/></g>`,
    oil: () => `<path d="M12 18h22v20c0 2-1 3-3 3H15c-2 0-3-1-3-3z" fill="#2a5a7a"/><rect x="12" y="24" width="22" height="9" fill="#e8c86a"/><path d="M23 25.2c-2 3-3 4.2-3 5.4a3 3 0 0 0 6 0c0-1.2-1-2.4-3-5.4z" fill="#e39a26" stroke="#8a4a10" stroke-width=".8"/><path d="M24 15L34 7h5" fill="none" stroke="#8a9098" stroke-width="3" stroke-linecap="round"/><rect x="16" y="13" width="10" height="5" rx="1" fill="#8a9098"/><path d="M17 14.2h8" stroke="#fff" stroke-width=".7" opacity=".5"/>`,
    lantern: () => lanternIcon(false, false),
    filled: () => lanternIcon(true, false),
    lamp: () => lanternIcon(true, true),
    tags: () => [[4, 10, -10, '2'], [15, 6, 6, '6'], [26, 10, -4, '0'], [36, 7, 9, '4']].map(([x, y, a, d]) => `<g transform="rotate(${a} ${x + 5} ${y + 14})"><path d="M${x} ${y + 6}l5-5 5 5v20H${x}z" fill="#efe2c4"/><circle cx="${x + 5}" cy="${y + 6}" r="1.4" fill="#6a5a40"/>${T(x + 5, y + 17, 10, '#5e5868', d, 'font-family="Georgia,serif" font-style="italic" font-weight="400"')}</g>`).join(''),
    shopKey: () => `<g transform="rotate(-25 24 24)">${keyShape('#e0b04a', '#6a4a10')}</g>`,
    // the night train
    ticket: () => '<g transform="rotate(-10 24 24)"><path d="M6 14h36v6a4 4 0 0 0 0 8v6H6v-6a4 4 0 0 0 0-8z" fill="#efe2c4"/><path d="M14 14v20" stroke="#b8a888" stroke-dasharray="2 2"/><rect x="18" y="18" width="18" height="3" fill="#8a3a2a"/><rect x="18" y="24" width="14" height="2" fill="#6a5a40"/><rect x="18" y="28" width="10" height="2" fill="#6a5a40"/></g>',
    bit: () => '<g transform="rotate(-35 24 24)"><rect x="10" y="22.4" width="22" height="3.2" rx="1" fill="url(#gSteel)"/><path d="M32 22.4L35.4 21.4H39V26.6H35.4L32 25.6z" fill="#b4bcc4" stroke="#5a626c" stroke-width=".6"/><path d="M35.4 22.4H38.4" stroke="#fff" stroke-width=".6" opacity=".6"/><rect x="8" y="21" width="5" height="6" rx="1" fill="#5a6068"/></g>',
    handle: () => '<g transform="rotate(-35 24 24)"><rect x="6" y="17" width="26" height="14" rx="6" fill="#c8402a"/><path d="M10 20h20M10 24h20M10 28h20" stroke="#8a2418" stroke-width="1.4"/><rect x="32" y="21" width="8" height="6" rx="1" fill="#5a6068"/><circle cx="36" cy="24" r="1.6" fill="#1a1a1a"/></g>',
    driver: () => '<g transform="rotate(-35 24 24)"><rect x="2" y="18" width="20" height="12" rx="5" fill="#c8402a"/><path d="M5 21h14M5 24h14M5 27h14" stroke="#8a2418" stroke-width="1.2"/><rect x="22" y="22.4" width="17" height="3.2" rx="1" fill="url(#gSteel)"/><path d="M39 22.4L42.4 21.4H46V26.6H42.4L39 25.6z" fill="#b4bcc4" stroke="#5a626c" stroke-width=".6"/><path d="M42.4 22.4H45.4" stroke="#fff" stroke-width=".6" opacity=".6"/></g>',
    cupKey: () => '<g transform="rotate(-20 24 24)"><circle cx="15" cy="24" r="6" fill="none" stroke="#c9b26a" stroke-width="3"/><rect x="20" y="22.5" width="16" height="3" rx="1" fill="#c9b26a"/><rect x="31" y="25" width="2.6" height="4" fill="#c9b26a"/></g>',
    // a railway guard's carriage key: a T handle to turn it by, a round shaft, and a hollow square end that fits over the lock's square
    squareKey: () => '<g transform="rotate(-25 24 24)"><rect x="5" y="8" width="7" height="32" rx="3" fill="url(#gSteel)" stroke="#3a4048" stroke-width="1"/><path d="M7 12v24" stroke="#fff" stroke-width="1" opacity=".4"/><rect x="12" y="21" width="26" height="6" fill="#8a929c"/><rect x="36" y="19" width="7" height="10" rx="1" fill="#6a727c"/><path d="M37.4 20.4h4" stroke="#fff" stroke-width=".7" opacity=".4"/><ellipse cx="43" cy="24" rx="1.8" ry="5" fill="#8a929c" stroke="#3a4048" stroke-width=".6"/><rect x="42.2" y="22.2" width="1.6" height="3.6" fill="#1a1e24"/></g>',
    // the compass box
    coin: () => '<circle cx="24" cy="24" r="14" fill="url(#gGold)"/><circle cx="24" cy="24" r="11" fill="none" stroke="#8a6420" stroke-width="1.2"/>' + T(24, 24, 15, '#8a6420', '1', 'font-family="Georgia,serif" font-weight="700"') + '<path d="M17 15a10 10 0 0 1 8-4" stroke="#fff" stroke-width="1.6" fill="none" opacity=".6"/>',
    spyglass: () => '<g transform="rotate(-30 24 24)"><rect x="4" y="19" width="14" height="10" rx="2" fill="url(#gGold)"/><rect x="17" y="20.5" width="12" height="7" fill="#8a5a2a"/><rect x="28" y="21.5" width="14" height="5" rx="1" fill="url(#gGold)"/><rect x="16" y="18.5" width="3" height="11" fill="#6a4a10"/><rect x="27" y="20" width="2.4" height="8" fill="#6a4a10"/><ellipse cx="4.5" cy="24" rx="1.6" ry="5" fill="#9ad0ff" opacity=".8"/></g>',
    corkscrew: () => '<rect x="10" y="8" width="28" height="7" rx="3.5" fill="#6a3a1a"/><rect x="22" y="15" width="4" height="6" fill="#9aa4ae"/><path d="M24 21c-6 1-6 4 0 5s6 4 0 5-6 4 0 5 4 3 0 4" fill="none" stroke="#9aa4ae" stroke-width="2.4" stroke-linecap="round"/>',
    bottle: () => '<g transform="rotate(-25 24 24)"><path d="M18 18h12v20c0 3-2 5-6 5s-6-2-6-5z" fill="#2a6a4a" opacity=".85"/><rect x="21" y="8" width="6" height="11" fill="#2a6a4a" opacity=".85"/><rect x="20.5" y="4" width="7" height="6" rx="1" fill="#c89a6a"/><rect x="21" y="26" width="6" height="12" rx="1" fill="#efe2c4" opacity=".8"/><path d="M20 20v14" stroke="#fff" stroke-width="1.4" opacity=".45"/></g>',
    chestKey: () => '<g transform="rotate(-30 24 24)">' + anchorKeyArt() + '</g>',
    // the little theatre
    torch: () => '<g transform="rotate(-30 24 24)"><rect x="6" y="18" width="24" height="12" rx="3" fill="#3a4048"/><path d="M30 16h8l4-3v22l-4-3h-8z" fill="#5a6068"/><ellipse cx="42" cy="24" rx="1.8" ry="10" fill="#4a5058"/><rect x="14" y="16" width="5" height="3" rx="1" fill="#c8402a"/></g>',
    battery: () => '<g transform="rotate(-30 24 24)"><rect x="8" y="16" width="30" height="16" rx="3" fill="#2a2e34"/><rect x="8" y="16" width="12" height="16" rx="3" fill="#d6a94a"/><rect x="38" y="20" width="4" height="8" rx="1" fill="#9aa4ae"/><path d="M28 22v4M26 24h4" stroke="#efe6d0" stroke-width="1.6"/></g>',
    lit: () => '<defs><linearGradient id="gBeamT" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fffbe6" stop-opacity=".85"/><stop offset="1" stop-color="#fffbe6" stop-opacity="0"/></linearGradient></defs><g transform="rotate(-30 24 24)"><path d="M40 15L47 13V35L40 33z" fill="url(#gBeamT)"/><rect x="4" y="18" width="24" height="12" rx="3" fill="#3a4048"/><path d="M28 16h8l4-3v22l-4-3h-8z" fill="#5a6068"/><ellipse cx="40" cy="24" rx="2" ry="10" fill="#fffbe6"/><rect x="12" y="16" width="5" height="3" rx="1" fill="#4dbb5a"/></g>',
    scissors: () => '<g transform="rotate(-20 24 24)"><circle cx="11" cy="17" r="6" fill="none" stroke="#c8402a" stroke-width="3"/><circle cx="11" cy="31" r="6" fill="none" stroke="#c8402a" stroke-width="3"/><path d="M16 20l26 10M16 28l26-10" stroke="#9aa4ae" stroke-width="3" stroke-linecap="round"/><circle cx="26" cy="24" r="1.8" fill="#3a3e44"/></g>',
    boardKey: () => '<g transform="rotate(20 24 24)"><rect x="6" y="18" width="13" height="12" rx="4" fill="#8a8478"/><circle cx="12.5" cy="24" r="2.4" fill="#2a2620"/><rect x="19" y="22.5" width="20" height="3" rx="1" fill="#8a8478"/><rect x="33" y="25" width="2.6" height="4.4" fill="#8a8478"/><rect x="36.8" y="25" width="2.4" height="3.4" fill="#8a8478"/></g>',
    fuse: () => `<g transform="rotate(-30 24 24)"><rect x="12" y="18" width="24" height="12" rx="3" fill="#bfe3ff" opacity=".6"/><rect x="8" y="17" width="7" height="14" rx="1.5" fill="#c0c6cc"/><rect x="33" y="17" width="7" height="14" rx="1.5" fill="#c0c6cc"/><path d="M15 24h18" stroke="#c46a3a" stroke-width="1.2"/></g>`,
    // the painter's attic
    rag: () => ragIcon(false),
    turps: () => '<rect x="12" y="14" width="24" height="28" rx="3" fill="url(#gSteel)"/><rect x="12" y="22" width="24" height="12" fill="#c8402a"/><path d="M16 28h16" stroke="#f4e8c8" stroke-width="2"/><rect x="18" y="8" width="12" height="7" rx="2" fill="#5a626c"/><path d="M14 16h20" stroke="#fff" stroke-width="1" opacity=".5"/>',
    wetRag: () => ragIcon(true),
    knife: () => '<g transform="rotate(-35 24 24)"><rect x="4" y="21" width="16" height="6" rx="3" fill="#7a4a2a"/><rect x="19" y="22.5" width="6" height="3" fill="#9aa4ae"/><path d="M25 21h14c4 0 6 2 6 3s-2 3-6 3H25z" fill="url(#gSteel)"/><path d="M27 23h12" stroke="#fff" stroke-width=".8" opacity=".6"/></g>',
    ring: () => '<ellipse cx="24" cy="21.5" rx="15" ry="13" fill="none" stroke="#2a2e34" stroke-width="6"/><ellipse cx="24" cy="21.5" rx="15" ry="13" fill="none" stroke="#5a626c" stroke-width="3"/><path d="M12 16.5a14 12 0 0 1 12-7.5" fill="none" stroke="#aab4be" stroke-width="1.6" stroke-linecap="round"/>'
      + '<path d="M24 37.6v3.4a4.5 4.5 0 0 0 9 0v-2.6" fill="none" stroke="#2a2e34" stroke-width="4.6" stroke-linecap="round"/><path d="M24 37.6v3.4a4.5 4.5 0 0 0 9 0v-2.6" fill="none" stroke="#5a626c" stroke-width="2.4" stroke-linecap="round"/>'
      + '<rect x="19.6" y="28.8" width="8.8" height="9.6" rx="2" fill="#2a2e34"/><rect x="20.6" y="29.6" width="6.8" height="7.8" rx="1.6" fill="#4a5058"/><path d="M21.2 30.8h5.6" stroke="#aab4be" stroke-width="1" stroke-linecap="round"/>'
      + '<ellipse cx="24" cy="28.6" rx="3.5" ry="1.7" fill="#2a2e34"/><ellipse cx="24" cy="28.3" rx="2.7" ry="1.2" fill="#7a828c"/><path d="M22.4 27.9h2.2" stroke="#d0d8e0" stroke-width=".6" stroke-linecap="round"/>',   // ring through a collar; the hook's shank up through the collar, riveted flat on its top; the hook below
    // the beehive box
    needle: () => '<path d="M10 40L38 8" stroke="#c8ccd0" stroke-width="2" stroke-linecap="round"/><ellipse cx="35.5" cy="11" rx="1.2" ry="3" transform="rotate(40 35.5 11)" fill="none" stroke="#5a626c" stroke-width="1"/><path d="M36 12c6 6 2 14-4 16" stroke="#d83a2a" stroke-width="1.4" fill="none"/>',
    stem: () => '<g transform="rotate(-30 24 24)"><rect x="8" y="22" width="32" height="4" rx="1.4" fill="#e0b04a"/><circle cx="8" cy="24" r="3" fill="#b68a3a"/><circle cx="40" cy="24" r="2.4" fill="#b68a3a"/><path d="M10 23h28" stroke="#fff" stroke-width=".7" opacity=".5"/><path d="M31 21.6l1.4 4.8M33.6 21.6l1.4 4.8M36.2 21.6l1.4 4.8" stroke="#6a4a10" stroke-width=".9"/></g>',   // its end threaded, to screw into the bit
    keyBit: () => '<g transform="rotate(-20 24 24)"><rect x="8" y="19" width="14" height="6" rx="1.6" fill="#b68a3a" stroke="#6a4a10" stroke-width="1"/><circle cx="9.5" cy="22" r="1.6" fill="#3a2a10"/><path d="M12.5 19.8l1.2 4.4M15.5 19.8l1.2 4.4M18.5 19.8l1.2 4.4" stroke="#6a4a10" stroke-width=".8" opacity=".8"/><path d="M22 19h18v6h-2v8h-5v-4h-3v6h-5v-6h-3z" fill="#e0b04a" stroke="#6a4a10" stroke-width="1"/><path d="M23 20.4h16" stroke="#fff" stroke-width=".8" opacity=".55"/></g>',
    blade: () => '<g transform="rotate(-30 24 24)"><rect x="6" y="22" width="17" height="4" rx="1.4" fill="#e0b04a"/><circle cx="6" cy="24" r="3" fill="#b68a3a"/><path d="M22 21h18v6h-2v8h-5v-4h-3v6h-5v-6h-3z" fill="#e0b04a" stroke="#6a4a10" stroke-width="1"/><path d="M23 22.4h16" stroke="#fff" stroke-width=".8" opacity=".55"/></g>',
    beeHead: () => '<g transform="translate(24 21) rotate(180) scale(.95)">' + [1, -1].map(q => `<g transform="scale(${q} 1)"><path d="M2 -3.4C8 -12 18 -13 18.6 -7.6C18.6 -2.6 9 -.6 2.4 -1.6Z" fill="#f4ecd0" fill-opacity=".85" stroke="#5a3a10" stroke-width=".8"/><path d="M2.4 -1C9 -.6 14 3 12.4 6.4C10 9 4.6 4.6 2 .8Z" fill="#f4ecd0" fill-opacity=".7" stroke="#5a3a10" stroke-width=".8"/></g>`).join('')
      + '<path d="M0 -.6C5.4 -.6 6.2 5 4.8 9C3.6 12.4 1.6 14.6 0 15.4C-1.6 14.6 -3.6 12.4 -4.8 9C-6.2 5 -5.4 -.6 0 -.6Z" fill="url(#gGold)" stroke="#3a2410" stroke-width=".9"/><path d="M-5.4 3.2Q0 5.2 5.4 3.2L5.4 5.6Q0 7.6 -5.4 5.6ZM-4.8 8.2Q0 10.2 4.8 8.2L3.9 10.7Q0 12.4 -3.9 10.7Z" fill="#3a2410"/><circle cy="-3.4" r="4.3" fill="url(#gGold)" stroke="#3a2410" stroke-width=".9"/><circle cy="-9.2" r="3.1" fill="#3a2410"/></g><rect x="20.4" y="31.4" width="7.2" height="10.6" rx="2" fill="url(#gGold)" stroke="#3a2410" stroke-width=".9"/><circle cx="24" cy="37.6" r="2" fill="#3a2410"/>',   // the key's bow: the bee from above, head down on the brass collar with the hole the stem goes in
    hiveKey: () => '<g transform="rotate(-30 24 24)"><g transform="translate(9.5 24) rotate(90) scale(.64)">' + [1, -1].map(q => `<g transform="scale(${q} 1)"><path d="M2 -3.4C8 -12 18 -13 18.6 -7.6C18.6 -2.6 9 -.6 2.4 -1.6Z" fill="#f4ecd0" fill-opacity=".85" stroke="#5a3a10" stroke-width="1"/><path d="M2.4 -1C9 -.6 14 3 12.4 6.4C10 9 4.6 4.6 2 .8Z" fill="#f4ecd0" fill-opacity=".7" stroke="#5a3a10" stroke-width="1"/></g>`).join('')
      + '<path d="M0 -.6C5.4 -.6 6.2 5 4.8 9C3.6 12.4 1.6 14.6 0 15.4C-1.6 14.6 -3.6 12.4 -4.8 9C-6.2 5 -5.4 -.6 0 -.6Z" fill="url(#gGold)" stroke="#3a2410" stroke-width="1.1"/><path d="M-5.4 3.2Q0 5.2 5.4 3.2L5.4 5.6Q0 7.6 -5.4 5.6ZM-4.8 8.2Q0 10.2 4.8 8.2L3.9 10.7Q0 12.4 -3.9 10.7Z" fill="#3a2410"/><circle cy="-3.4" r="4.3" fill="url(#gGold)" stroke="#3a2410" stroke-width="1.1"/><circle cy="-9.2" r="3.1" fill="#3a2410"/></g>'
      + '<rect x="18" y="22" width="5" height="4" fill="#e0b04a"/><path d="M22 21h18v6h-2v8h-5v-4h-3v6h-5v-6h-3z" fill="#e0b04a" stroke="#6a4a10" stroke-width="1"/><path d="M23 22.4h16" stroke="#fff" stroke-width=".8" opacity=".55"/><rect x="14.6" y="20.6" width="5.6" height="6.8" rx="1.6" fill="url(#gGold)" stroke="#3a2410" stroke-width=".9"/></g>',   // the bee bigger, its head on a brass collar that holds the blade, as on the key head
    // the night post office
    lighter: () => '<rect x="15" y="18" width="18" height="24" rx="3" fill="#2a6ad8"/><path d="M17 19.4V14.6h2v4.8M22 19.4V14.6h2v4.8" fill="#8a929c"/><circle cx="20.5" cy="16" r="3" fill="#5a626c"/><path d="M18 14.4l5 3.2M18.4 17.6l4.4-3.2" stroke="#3a3e44" stroke-width=".7"/><circle cx="20.5" cy="16" r="1" fill="#8a929c"/><rect x="25" y="12" width="6" height="7.4" rx="1" fill="#8a929c"/><rect x="15" y="18" width="18" height="6" rx="2" fill="url(#gSteel)"/><path d="M28 10c2 2 2 3.6 0 5-2-1.4-2-3 0-5z" fill="#ffd36a"/><path d="M18 26v12" stroke="#fff" stroke-width="1.4" opacity=".35"/>',
    deadLamp: () => '<rect x="10" y="16" width="22" height="18" rx="5" fill="#c8302a"/><ellipse cx="32" cy="25" rx="6" ry="10" fill="#3a3e44"/><ellipse cx="33" cy="25" rx="4" ry="8" fill="#6a727c"/><rect x="16" y="34" width="6" height="8" fill="#3a3e44"/><path d="M13 20h14" stroke="#fff" stroke-width="1.4" opacity=".35"/>',
    bikeLamp: () => '<defs><linearGradient id="gBeamB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fffbe6" stop-opacity=".85"/><stop offset="1" stop-color="#fffbe6" stop-opacity="0"/></linearGradient></defs><path d="M33 17.6L45 14V36L33 32.4z" fill="url(#gBeamB)"/><rect x="8" y="16" width="22" height="18" rx="5" fill="#c8302a"/><ellipse cx="30" cy="25" rx="6" ry="10" fill="#3a3e44"/><ellipse cx="31" cy="25" rx="4" ry="8" fill="#fffbe6"/><rect x="14" y="34" width="6" height="8" fill="#3a3e44"/>',
    drawerKey: () => `<g transform="rotate(-20 24 24)">${keyShape('#d6a94a', '#6a4a10')}</g>`,
    uv: () => '<path d="M30 14L46 6v36l-16-8z" fill="url(#gBeamUv)"/><rect x="6" y="17" width="24" height="16" rx="4" fill="#2a2e34"/><rect x="26" y="14" width="6" height="22" rx="2" fill="#4a4e56"/><rect x="28" y="16" width="3" height="18" rx="1" fill="#c8a8ff"/><rect x="11" y="21" width="9" height="3" rx="1" fill="#8a6aff"/>',
    yardKey: () => `<g transform="rotate(-25 24 24)">${keyShape('#5a5e62', '#1a1c1e')}</g><path d="M11.4 37.6C10 34.4 14.6 32 18.6 33.4C20.6 34.2 19.8 36.8 17.6 36.6" fill="none" stroke="#a8946a" stroke-width=".9"/><g transform="rotate(-12 13 41)"><rect x="5" y="36" width="16" height="10" rx="2" fill="#efe2c4"/><circle cx="7.6" cy="38.2" r=".9" fill="#7a6a4a"/><text x="13.6" y="41.4" font-size="5.2" text-anchor="middle" dominant-baseline="central" font-family="Rubik,system-ui,sans-serif" font-weight="700" fill="#3a3040">YARD</text></g>`,   // its tag says YARD, as you are told
    // the clockmaker's shop
    // a hand magnifying glass: a round glass in a brass rim, a wooden handle (the item's id stays loupe, for saved games)
    loupe: () => '<path d="M32 32l9.4 9.4" stroke="#3a2010" stroke-width="7" stroke-linecap="round"/><path d="M33.2 33.2l7.6 7.6" stroke="#7a4a24" stroke-width="4" stroke-linecap="round"/><path d="M29.6 29.6l3.6 3.6" stroke="#c99a3e" stroke-width="6.5" stroke-linecap="butt"/><circle cx="19" cy="19" r="13" fill="#bfe0f2" opacity=".55"/><circle cx="19" cy="19" r="13" fill="url(#gGlass)"/><path d="M11.5 16a8.5 8.5 0 0 1 6.5-6.4" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".85"/><circle cx="19" cy="19" r="13" fill="none" stroke="#5a3e10" stroke-width="5"/><circle cx="19" cy="19" r="13" fill="none" stroke="#e0b450" stroke-width="3"/>',
    oilcan: () => '<path d="M30 30L44 12" stroke="#8a929c" stroke-width="3" stroke-linecap="round"/><path d="M10 40h24l-3-15H13z" fill="url(#gSteel)"/><path d="M13 25c2-7 16-7 18 0z" fill="#8a929c"/><rect x="20" y="15" width="4" height="4" rx="1" fill="#5a626c"/><rect x="10" y="38" width="24" height="3" rx="1" fill="#3a3e44"/><path d="M10 29c-5 0-5 8 0 8" stroke="#5a626c" stroke-width="2.4" fill="none"/><path d="M14 30h18" stroke="#c8402a" stroke-width="3"/>',
    pendulum: () => '<g transform="rotate(-18 24 24)"><rect x="20" y="2" width="8" height="5" rx="1.4" fill="#8a6420"/><rect x="22.6" y="6" width="2.8" height="26" fill="url(#gGold)"/><circle cx="24" cy="37" r="9" fill="url(#gGold)"/><circle cx="24" cy="37" r="9" fill="none" stroke="#6a4a10" stroke-width="1.2"/><circle cx="21" cy="34" r="2.4" fill="#fff" opacity=".5"/></g>',
    windKey: () => '<g transform="rotate(-30 24 24)"><path d="M4 15c0-5 8-5 12 0v18c-4 5-12 5-12 0z" fill="url(#gGold)"/><path d="M4 15c0-5 8-5 12 0v18c-4 5-12 5-12 0z" fill="none" stroke="#6a4a10" stroke-width="1"/><circle cx="10" cy="24" r="2.6" fill="#6a4a10"/><rect x="16" y="22" width="22" height="4" rx="1.2" fill="#c99a3e"/><rect x="36" y="19.5" width="7" height="9" rx="1.4" fill="#8a6420"/><ellipse cx="43" cy="24" rx="1.8" ry="4.5" fill="#b68a3a" stroke="#6a4a10" stroke-width=".6"/><rect x="42.2" y="22.3" width="1.6" height="3.4" fill="#2a1a04"/></g>',
    // the star box
    cloth: () => '<path d="M8 18c6-6 14 0 20-4s12-2 12 4l-2 18c-6 6-12 0-20 4S6 40 8 34z" fill="#5a7ac8"/><path d="M12 22c6 2 12-2 18 0M11 30c7 2 14-2 20 0" stroke="#3a5aa8" stroke-width="1.6" fill="none"/><path d="M28 14c4 6 2 16 10 22" stroke="#7a9ae8" stroke-width="1.4" fill="none" opacity=".7"/>',
    tip: () => '<g transform="rotate(-28 24 26)"><rect x="22.4" y="36" width="3.2" height="5" rx="1.2" fill="#b68a3a" stroke="#6a4a10" stroke-width=".7"/><path d="M24 9L24 36L12 36z" fill="#f4d27c"/><path d="M24 9L36 36L24 36z" fill="#b4862c"/><path d="M24 9L36 36H12z" fill="none" stroke="#6a4a10" stroke-width="1.2" stroke-linejoin="round"/><path d="M24 10.5V35" stroke="#fff3c8" stroke-width=".7" opacity=".6"/></g>',   // one point of the star, the same shape as the others, with its peg
    // the star key (next) with one point of its star end missing, the top one: the star point you find clicks in there
    body: () => '<g transform="rotate(-30 24 24)">' + starKeyArt(true) + '</g>',   // the star key, one point missing: an empty dark setting for it
    // the star key: a T handle to turn it by, a shaft, and its working end a star in section, seen here from the side with its
    // star face towards you: it goes into the star socket end first, like a box spanner
    starKey: () => '<g transform="rotate(-30 24 24)">' + starKeyArt(false) + '</g>',
    // the lighthouse
    lampBody: () => lanternIcon(true, false, false),
    wickLamp: () => lanternIcon(true, false, true),
    wick: () => '<ellipse cx="24" cy="36" rx="15" ry="6" fill="#5a626c"/><rect x="9" y="24" width="30" height="12" fill="url(#gSteel)"/><ellipse cx="24" cy="24" rx="15" ry="6" fill="#3a3e44"/><ellipse cx="24" cy="24" rx="11" ry="4" fill="#efe6d0"/><ellipse cx="24" cy="24" rx="7" ry="2.6" fill="none" stroke="#c8bca0" stroke-width="1.4"/><path d="M30 22c6-6 8-12 4-16" stroke="#efe6d0" stroke-width="3" fill="none" stroke-linecap="round"/>',
    stencil: () => '<g transform="rotate(-8 24 24)"><rect x="6" y="12" width="36" height="24" rx="2" fill="#d8c8a0"/><rect x="6" y="12" width="36" height="24" rx="2" fill="none" stroke="#8a7650" stroke-width="1.2"/>' + pinCard(Engine.pinGrid('0000').cols, 5, 8.6, 18.8, 1.75) + '</g>',
    projector: () => '<path d="M33 14L48 4v40L33 34z" fill="url(#gGlowWhite)" opacity=".45"/><g transform="translate(-6 0)">' + lanternIcon(true, true) + '</g><g transform="translate(29 13) scale(.5)"><rect x="0" y="0" width="22" height="42" rx="2" fill="#d8c8a0"/><rect x="0" y="0" width="22" height="42" rx="2" fill="none" stroke="#8a7650" stroke-width="1.6"/>' + pinCard(Engine.pinGrid('0000').cols, 5, 4.5, 2.8, 2.1, true) + '</g><path d="M25 15.4h5.6M25 33.6h5.6" stroke="#3a2a18" stroke-width="1.4" stroke-linecap="round"/><path d="M28.6 13.6h3.6v3.4M28.6 35.4h3.6v-3.4" fill="none" stroke="#6a5a40" stroke-width="1.2"/>',
    // the observatory
    arm: () => '<rect x="4" y="30" width="12" height="12" rx="2" fill="#8a6420"/><rect x="7" y="33" width="6" height="6" fill="#2a1a04"/><path d="M12 36H22L37 13" stroke="#6a4a10" stroke-width="6.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 36H22L37 13" stroke="url(#gGold)" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="37" cy="13" r="4.2" fill="#c99a3e" stroke="#6a4a10" stroke-width="1"/><circle cx="37" cy="13" r="1.6" fill="#3a2408"/>',
    grip: () => '<g transform="rotate(-35 24 24)"><rect x="8" y="16" width="26" height="16" rx="8" fill="#7a4a24"/><rect x="11" y="18.5" width="20" height="3.4" rx="1.7" fill="#c08a4a" opacity=".55"/><rect x="34" y="21" width="9" height="6" fill="url(#gGold)"/><path d="M36.5 21v6M39 21v6M41.5 21v6" stroke="#6a4a10" stroke-width=".9"/></g>',
    crank: () => '<rect x="4" y="30" width="12" height="12" rx="2" fill="#8a6420"/><rect x="7" y="33" width="6" height="6" fill="#2a1a04"/><path d="M12 36H22L33.4 20" stroke="#6a4a10" stroke-width="6.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 36H22L33.4 20" stroke="url(#gGold)" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="35" cy="18" r="4.4" fill="url(#gGold)" stroke="#6a4a10" stroke-width="1"/><rect x="33.7" y="12" width="2.6" height="8" fill="#8a929c"/><ellipse cx="35" cy="19.6" rx="1.9" ry="1" fill="#5a626c"/><rect x="29.6" y="2.4" width="10.8" height="10.6" rx="4.6" fill="#7a4a24"/><rect x="31.8" y="4" width="3" height="7" rx="1.5" fill="#c08a4a" opacity=".55"/>',
    knob: () => '<circle cx="24" cy="24" r="16" fill="#6a4a10"/>' + [...Array(20)].map((_, i) => { const a = i * Math.PI / 10; return '<path d="M' + f(24 + 13 * Math.cos(a)) + ' ' + f(24 + 13 * Math.sin(a)) + 'L' + f(24 + 16 * Math.cos(a)) + ' ' + f(24 + 16 * Math.sin(a)) + '" stroke="#e8c86a" stroke-width="1.6"/>'; }).join('') + '<circle cx="24" cy="24" r="12" fill="url(#gGold)"/><circle cx="24" cy="24" r="12" fill="none" stroke="#6a4a10" stroke-width="1"/><circle cx="24" cy="24" r="4" fill="#3a2408"/><path d="M16 19a9 9 0 0 1 7-5" stroke="#fff" stroke-width="1.6" opacity=".5" fill="none" stroke-linecap="round"/>',
    sunKey: () => '<g transform="rotate(-30 24 24)">' + sunKeyArt() + '</g>',
    // the music box
    mbWings: () => '<path d="M24 24C18 12 6 10 6 18s12 10 18 6c6 4 18 2 18-6S30 12 24 24z" fill="url(#gGold)" stroke="#6a4a10" stroke-width="1.2"/><circle cx="24" cy="23" r="3.6" fill="#3a2408"/><rect x="22.4" y="21.4" width="3.2" height="3.2" fill="#c99a3e"/>',
    mbStem: () => '<g transform="rotate(-35 24 24)"><rect x="6" y="21" width="30" height="6" rx="1.4" fill="url(#gGold)" stroke="#6a4a10" stroke-width="1"/><rect x="36" y="19" width="6" height="10" rx="1" fill="#8a6420"/><ellipse cx="42" cy="24" rx="1.8" ry="5" fill="#b68a3a" stroke="#6a4a10" stroke-width=".6"/><rect x="41.2" y="22.2" width="1.6" height="3.6" fill="#2a1a04"/><rect x="4" y="20" width="5" height="8" fill="#c99a3e"/></g>',
    mbWinder: () => '<g transform="rotate(-35 24 24)"><rect x="18" y="21.4" width="22" height="5.2" rx="1.4" fill="url(#gGold)" stroke="#6a4a10" stroke-width="1"/><g transform="translate(5 0)"><path d="M14 24C10 13 1 12 1 18s8 8 13 6c5 2 13 0 13-6s-9-5-13 6z" fill="url(#gGold)" stroke="#6a4a10" stroke-width="1.1" transform="rotate(-90 14 24)"/></g><circle cx="19" cy="24" r="3.8" fill="#b68a3a" stroke="#6a4a10" stroke-width="1"/><rect x="17.6" y="22.6" width="2.8" height="2.8" fill="#e8c86a" stroke="#3a2408" stroke-width=".6"/><rect x="39" y="19.5" width="6" height="9" rx="1" fill="#8a6420"/></g>',
    noteKey: () => '<g transform="rotate(-30 24 24)">' + noteKeyArt() + '</g>',
    // the darkroom
    redBulb: () => '<path d="M24 6c8 0 13 6 13 13 0 5-3 8-5 11v4H16v-4c-2-3-5-6-5-11 0-7 5-13 13-13z" fill="#d8301e"/><path d="M18 12c3-3 7-3 9-2" stroke="#ff9a8a" stroke-width="2.4" fill="none" stroke-linecap="round"/><rect x="16" y="34" width="16" height="9" rx="1.5" fill="url(#gSteel)"/><path d="M16 37h16M16 40h16" stroke="#5a626c" stroke-width="1"/><rect x="21" y="43" width="6" height="3" rx="1" fill="#3a3e44"/>',
    developer: () => '<g transform="rotate(-10 24 24)"><rect x="20" y="4" width="8" height="7" rx="1.4" fill="#2a2420"/><path d="M17 11h14v4c4 2 5 5 5 9v18c0 2-1 3-3 3H15c-2 0-3-1-3-3V24c0-4 1-7 5-9z" fill="#5a2e10" opacity=".95"/><rect x="13" y="25" width="22" height="12" fill="#fff"/><text x="24" y="33.2" font-size="6.4" text-anchor="middle" fill="#000" font-family="system-ui,sans-serif" font-weight="800">DEV</text></g>',
    // exposed photo paper sealed in its black light-tight packet (white light would fog it); the sheet's edge just shows
    print: () => '<g transform="rotate(-12 24 24)"><rect x="9" y="11" width="30" height="26" rx="1.5" fill="#16161c"/><path d="M9 12.5l15 10 15-10" fill="none" stroke="#3a3a44" stroke-width="1.4"/><rect x="9" y="11" width="30" height="26" rx="1.5" fill="none" stroke="#4a4a56" stroke-width="1"/><rect x="12" y="26.4" width="19" height="7.4" rx=".6" fill="#efe6d0"/><rect x="12" y="26.4" width="19" height="2" fill="#c8402a"/><text x="21.5" y="31.6" font-size="3.6" font-weight="700" text-anchor="middle" fill="#2a2420" font-family="Rubik,sans-serif" letter-spacing=".2">PHOTO</text></g>',
    darkKey: () => '<g transform="rotate(-25 24 24)">' + keyShape('#9aa0a6', '#2a2e34') + '</g>',
  };
  const icon = id => `<svg viewBox="0 0 48 48" aria-hidden="true">${(ICON[id] || ICON.pin)()}</svg>`;

  // ---------- lock parts; every control carries data-pz ----------
  // a row of turning wheels, one symbol or letter each; key: the wheel's index
  function wheels(pz, st, cx, cy, { face = 'url(#gWheel)', ink = '#2a1a04', dim = '#4a3410', w = 50, gap = 66 } = {}) {
    let s = '';
    const n = pz.answer.length;
    for (let k = 0; k < n; k++) {
      const sy = Array.isArray(pz.syms[0]) ? pz.syms[k] : pz.syms;   // a list per wheel, or one for all
      const x = cx + (k - (n - 1) / 2) * gap, v = st.v[k], prev = (v + sy.length - 1) % sy.length, next = (v + 1) % sy.length;
      s += `<g data-pz="${k}" class="pzk" role="button" aria-label="Wheel ${k + 1}: ${sy[v]}">`
        + R(x - w / 2 - 3, cy - 68, w + 6, 136, '#1c1208', 'rx="12"') + R(x - w / 2, cy - 64, w, 128, face, 'rx="10"')
        // the symbols on the wheel's rim, one more each way, clipped to its window: when it turns they roll round (js/app.js pressLock)
        + `<clipPath id="wc${k}_${cx}_${cy}"><rect x="${x - w / 2}" y="${cy - 64}" width="${w}" height="128" rx="10"/></clipPath><g clip-path="url(#wc${k}_${cx}_${cy})"><g class="wroll">`
        + T(x, cy - 86, 15, dim, sy[(prev + sy.length - 1) % sy.length], 'font-family="Georgia,serif"') + T(x, cy - 42, 15, dim, sy[prev], 'font-family="Georgia,serif"') + T(x, cy + 2, sy[v].length > 1 ? 26 : 32, ink, sy[v], 'font-family="Georgia,serif"') + T(x, cy + 44, 15, dim, sy[next], 'font-family="Georgia,serif"') + T(x, cy + 88, 15, dim, sy[(next + 1) % sy.length], 'font-family="Georgia,serif"') + '</g></g>'
        + R(x - w / 2, cy - 64, w, 128, 'url(#gWheelShade)', 'rx="10" pointer-events="none"')
        // the taps: the symbol above the window turns the wheel back to it; the window and the one below turn it on
        + R(x - w / 2 - 3, cy - 68, w + 6, 46, 'transparent', 'data-dir="-1"') + R(x - w / 2 - 3, cy - 22, w + 6, 90, 'transparent', 'data-dir="1"') + '</g>';
    }
    return s + R(cx - n * gap / 2, cy - 20, n * gap, 2, '#fff', 'opacity=".22" pointer-events="none"') + R(cx - n * gap / 2, cy + 22, n * gap, 2, '#000', 'opacity=".25" pointer-events="none"');
  }
  // twelve push buttons, 1-9 then C 0 OK, in a grid from (x, y)
  function pad(x0, y0, { gap = 62, size = 50, face = 'url(#gKey)', rim = '#2a2e34', ink = '#e8ecf0', ok = '#7dffb0', clear = '#ffb0a0', round = false } = {}) {
    return ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'].map((k, i) => {
      const x = x0 + (i % 3) * gap, y = y0 + Math.floor(i / 3) * gap, r = round ? size / 2 : size / 5;
      return `<g data-pz="${k}" class="pzk" role="button" aria-label="Key ${k === 'C' ? 'clear' : k}">` + shadow(x, y + 5, size / 2, size / 3, .5)
        + R(x - size / 2 - 2, y - size / 2 - 2, size + 4, size + 4, rim, `rx="${r + 2}"`) + R(x - size / 2, y - size / 2, size, size, face, `rx="${r}"`)
        + R(x - size / 2 + 4, y - size / 2 + 3, size - 8, size / 3, '#fff', `rx="${r}" opacity=".18"`)
        + T(x, y, k === 'OK' ? size * .3 : size * .42, k === 'OK' ? ok : k === 'C' ? clear : ink, k) + '</g>';
    }).join('');
  }
  // lamps showing how many presses of an order lock are in
  function progress(n, got, solved, cx, y) {
    let s = '';
    for (let i = 0; i < n; i++) { const x = cx + (i - (n - 1) / 2) * 30, on = solved || i < got; s += C(x, y, 7, on ? '#ffe08a' : '#2a1c10', 'stroke="#000" stroke-opacity=".5"') + (on ? glow(x, y, 22, 'Warm', .9) : ''); }
    return s;
  }
  // a moon, as on the box: new, crescent, half, full
  function moon(kind, x, y, r, lit = '#f4ecd0', dark = '#1a2238') {
    let s = C(x, y, r, dark) + C(x, y, r, 'none', `stroke="${lit}" stroke-opacity=".5" stroke-width="${f(r * .08)}"`);
    if (kind === 'full') s += C(x, y, r, lit) + C(x - r * .3, y - r * .2, r * .18, '#000', 'opacity=".08"') + C(x + r * .25, y + r * .3, r * .12, '#000', 'opacity=".08"');
    if (kind === 'half') s += P(`M${f(x)} ${f(y - r)}a${f(r)} ${f(r)} 0 0 1 0 ${f(2 * r)}z`, lit);
    if (kind === 'crescent') s += P(`M${f(x)} ${f(y - r)}a${f(r)} ${f(r)} 0 0 1 0 ${f(2 * r)}a${f(r * .62)} ${f(r)} 0 0 0 0 ${f(-2 * r)}z`, lit);
    return s;
  }
  // a clock face with its two hands; h: hour 0-11, m: minutes
  function clockFace(cx, cy, r, h, m, mv) {   // mv: the hands are parts that move (a clock set going)
    let s = C(cx, cy, r, '#f4ecd8') + C(cx, cy, r, 'none', 'stroke="#3a2410" stroke-width="' + r * .04 + '"');
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; s += L(cx + r * .8 * Math.sin(a), cy - r * .8 * Math.cos(a), cx + r * .92 * Math.sin(a), cy - r * .92 * Math.cos(a), '#3a2410', r * (k % 3 ? .04 : .08)); }
    const ha = (h % 12 + m / 60) * Math.PI / 6, ma = m / 60 * 2 * Math.PI;
    const g = (id, x) => mv ? `<g data-mv="${id}">${x}</g>` : x;
    s += g('hourHand', L(cx, cy, cx + r * .5 * Math.sin(ha), cy - r * .5 * Math.cos(ha), '#1a1a1a', r * .09)) + g('minHand', L(cx, cy, cx + r * .78 * Math.sin(ma), cy - r * .78 * Math.cos(ma), '#1a1a1a', r * .05)) + C(cx, cy, r * .07, '#b68a3a');
    return s + C(cx, cy, r, 'url(#gDome)', 'opacity=".35"');
  }

  // the shared materials, put into the page once
  const DEFS = `
    <linearGradient id="gCeil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2130"/><stop offset="1" stop-color="#4a3e48"/></linearGradient>
    <linearGradient id="gWallLilac" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d5a6a"/><stop offset=".6" stop-color="#7c6773"/><stop offset="1" stop-color="#5a4652"/></linearGradient>
    <pattern id="pPaper" width="24" height="30" patternUnits="userSpaceOnUse"><path d="M12 3c4 4 4 8 0 12c-4-4-4-8 0-12zM0 18c4 4 4 8 0 12M24 18c-4 4-4 8 0 12" fill="none" stroke="#fff" stroke-opacity=".07" stroke-width="1.1"/><circle cx="12" cy="22" r="1.3" fill="#fff" fill-opacity=".06"/><path d="M0 0v30" stroke="#000" stroke-opacity=".05"/></pattern>
    <linearGradient id="gFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2416"/><stop offset="1" stop-color="#6b4227"/></linearGradient>
    <linearGradient id="gWood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a4b2a"/><stop offset=".5" stop-color="#5c361d"/><stop offset="1" stop-color="#43260f"/></linearGradient>
    <linearGradient id="gWoodLt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a653b"/><stop offset="1" stop-color="#6a4022"/></linearGradient>
    <linearGradient id="gWoodDk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2010"/><stop offset="1" stop-color="#1a0c04"/></linearGradient>
    <linearGradient id="gRosewood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a2a20"/><stop offset=".5" stop-color="#561a14"/><stop offset="1" stop-color="#3a0f0a"/></linearGradient>
    <linearGradient id="gRoseTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a3a2a"/><stop offset="1" stop-color="#6a2418"/></linearGradient>
    <linearGradient id="gQuilt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d5a8f"/><stop offset=".55" stop-color="#5d3e70"/><stop offset="1" stop-color="#3f2752"/></linearGradient>
    <linearGradient id="gPillow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efe6dc"/><stop offset="1" stop-color="#b8a99c"/></linearGradient>
    <linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1636"/><stop offset="1" stop-color="#2b3d6e"/></linearGradient>
    <linearGradient id="gCurt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a1c2c"/><stop offset=".25" stop-color="#6e3550"/><stop offset=".5" stop-color="#4a2236"/><stop offset=".75" stop-color="#7a3d5a"/><stop offset="1" stop-color="#3a1c2c"/></linearGradient>
    <linearGradient id="gCoat" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a3446"/><stop offset=".3" stop-color="#4a5a74"/><stop offset=".55" stop-color="#36425a"/><stop offset=".8" stop-color="#4c5c78"/><stop offset="1" stop-color="#232c3c"/></linearGradient>
    <linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3d68a"/><stop offset=".5" stop-color="#b68a3a"/><stop offset="1" stop-color="#7a5a20"/></linearGradient>
    <linearGradient id="gBrassBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dc90"/><stop offset=".35" stop-color="#c8973e"/><stop offset=".7" stop-color="#a87828"/><stop offset="1" stop-color="#6a4a14"/></linearGradient>
    <radialGradient id="gBrassRim" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".5" stop-color="#c8973e"/><stop offset="1" stop-color="#5a3e10"/></radialGradient>
    <radialGradient id="gDome" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient>
    <linearGradient id="gWheel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a6420"/><stop offset=".5" stop-color="#f0d488"/><stop offset="1" stop-color="#8a6420"/></linearGradient>
    <linearGradient id="gWheelShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></linearGradient>
    <linearGradient id="gSteel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d8dee4"/><stop offset=".5" stop-color="#9aa2ac"/><stop offset="1" stop-color="#5a626c"/></linearGradient>
    <linearGradient id="gKey" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a606a"/><stop offset="1" stop-color="#363a42"/></linearGradient>
    <linearGradient id="gGrey" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a9094"/><stop offset="1" stop-color="#4a5054"/></linearGradient>
    <linearGradient id="gShade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c9b28e"/><stop offset=".5" stop-color="#efdcb8"/><stop offset="1" stop-color="#b89e78"/></linearGradient>
    <linearGradient id="gShadeLit" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffcf7a"/><stop offset=".5" stop-color="#fff3c8"/><stop offset="1" stop-color="#f2b25a"/></linearGradient>
    <radialGradient id="gVase" cx=".35" cy=".35" r=".8"><stop offset="0" stop-color="#7fb4b0"/><stop offset="1" stop-color="#1f4a4c"/></radialGradient>
    <radialGradient id="gGlass" cx=".3" cy=".3" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#9ac" stop-opacity=".12"/><stop offset="1" stop-color="#123" stop-opacity=".35"/></radialGradient>
    <linearGradient id="gGap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050307"/><stop offset="1" stop-color="#1a100c"/></linearGradient>
    <linearGradient id="gStone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a5650"/><stop offset="1" stop-color="#3a3632"/></linearGradient>
    <linearGradient id="gFelt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a1a2a"/><stop offset="1" stop-color="#4a0a14"/></linearGradient>
    <linearGradient id="gMirror" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cfd8e4"/><stop offset=".5" stop-color="#7a8698"/><stop offset="1" stop-color="#3a4250"/></linearGradient>
    <linearGradient id="gMoon" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#9fc0ff" stop-opacity=".2"/><stop offset="1" stop-color="#9fc0ff" stop-opacity="0"/></linearGradient>
    <radialGradient id="gGlowWarm"><stop offset="0" stop-color="#ffd08a" stop-opacity=".75"/><stop offset=".35" stop-color="#ffb35c" stop-opacity=".28"/><stop offset="1" stop-color="#ff9a40" stop-opacity="0"/></radialGradient>
    <radialGradient id="gGlowCandle"><stop offset="0" stop-color="#ffe0a0" stop-opacity=".9"/><stop offset=".2" stop-color="#ffb050" stop-opacity=".35"/><stop offset="1" stop-color="#ff8a30" stop-opacity="0"/></radialGradient>
    <linearGradient id="mbPearl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6f0fa"/><stop offset=".35" stop-color="#d6eeec"/><stop offset=".6" stop-color="#f4e4d4"/><stop offset="1" stop-color="#dcd2f2"/></linearGradient>
    <linearGradient id="mbGoldDust" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3d68a" stop-opacity=".55"/><stop offset="1" stop-color="#b8862e" stop-opacity=".12"/></linearGradient>
    <radialGradient id="gGlowWhite"><stop offset="0" stop-color="#fff8e8" stop-opacity=".8"/><stop offset=".4" stop-color="#ffe8c0" stop-opacity=".25"/><stop offset="1" stop-color="#ffe0b0" stop-opacity="0"/></radialGradient>
    <radialGradient id="gGlowRed"><stop offset="0" stop-color="#ff4a4a" stop-opacity=".8"/><stop offset="1" stop-color="#ff2a2a" stop-opacity="0"/></radialGradient>
    <radialGradient id="gGlowGreen"><stop offset="0" stop-color="#4dff88" stop-opacity=".8"/><stop offset="1" stop-color="#2aff6a" stop-opacity="0"/></radialGradient>
    <radialGradient id="gGlowUv"><stop offset="0" stop-color="#c8a8ff" stop-opacity=".7"/><stop offset="1" stop-color="#8a5aff" stop-opacity="0"/></radialGradient>
    <linearGradient id="gBeamUv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c8a8ff" stop-opacity=".75"/><stop offset="1" stop-color="#b48cff" stop-opacity="0"/></linearGradient><radialGradient id="gGlowBeamUv"><stop offset="0" stop-color="#b48cff" stop-opacity=".55"/><stop offset="1" stop-color="#7a4aff" stop-opacity="0"/></radialGradient>
    <radialGradient id="gTintFire"><stop offset="0" stop-color="#ffd9a8"/><stop offset=".6" stop-color="#ffc88a"/><stop offset="1" stop-color="#ffb878" stop-opacity="0"/></radialGradient>
    <radialGradient id="gGlowBeamFire"><stop offset="0" stop-color="#ffc070" stop-opacity=".42"/><stop offset=".55" stop-color="#ff9a40" stop-opacity=".16"/><stop offset="1" stop-color="#ff8a30" stop-opacity="0"/></radialGradient>
    <radialGradient id="gGlowBeam"><stop offset="0" stop-color="#fff4d8" stop-opacity=".25"/><stop offset="1" stop-color="#fff4d8" stop-opacity="0"/></radialGradient>
    <!-- paint smeared on cloth: it fades in and out along the stroke, no hard ends -->
    <filter id="fRedLit" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".8 0 0 0 .02  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"/></filter>
    <linearGradient id="gSmR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d83a2a" stop-opacity="0"/><stop offset=".5" stop-color="#d83a2a" stop-opacity="0.7"/><stop offset="1" stop-color="#d83a2a" stop-opacity="0"/></linearGradient>
    <linearGradient id="gSmB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a6ad8" stop-opacity="0"/><stop offset=".5" stop-color="#3a6ad8" stop-opacity="0.65"/><stop offset="1" stop-color="#3a6ad8" stop-opacity="0"/></linearGradient>
    <linearGradient id="gSmY" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6b030" stop-opacity="0"/><stop offset=".5" stop-color="#e6b030" stop-opacity="0.7"/><stop offset="1" stop-color="#e6b030" stop-opacity="0"/></linearGradient>
    <linearGradient id="gFootFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000"/></linearGradient>
    <radialGradient id="gVig" cx=".5" cy=".5" r=".72"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient><radialGradient id="gVigW" gradientUnits="userSpaceOnUse" cx="180" cy="320" r="460.8" gradientTransform="translate(180 320) scale(1.6875 1) translate(-180 -320)"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>
    <radialGradient id="gBeamHole"><stop offset="0" stop-color="#000"/><stop offset=".55" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient>
    <radialGradient id="gBeamIn"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
    <filter id="fGrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .14 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <filter id="fWood" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .7" numOctaves="1" seed="9"/><feColorMatrix values="0 0 0 0 .12  0 0 0 0 .06  0 0 0 0 .02  0 0 0 .36 0"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in2="SourceGraphic" mode="multiply"/></filter>
    <filter id="fWoodV" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".7 .012" numOctaves="1" seed="3"/><feColorMatrix values="0 0 0 0 .12  0 0 0 0 .06  0 0 0 0 .02  0 0 0 .36 0"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in2="SourceGraphic" mode="multiply"/></filter>
    <filter id="fCloth" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="2" seed="2"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .22 0"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in2="SourceGraphic" mode="multiply"/></filter>
    <filter id="fStone" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="4" seed="11"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 -.1"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in2="SourceGraphic" mode="multiply"/></filter>
    <filter id="fSoft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5"/></filter>
    <filter id="fSoft2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2"/></filter>
    <filter id="fChalk" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="7"/><feDisplacementMap in="SourceGraphic" scale="2.2"/></filter>
    <filter id="fFuzz" x="-50%" y="-50%" width="200%" height="200%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2"/><feDisplacementMap in="SourceGraphic" scale="6"/><feGaussianBlur stdDeviation=".6"/></filter>
    <linearGradient id="gWallCream" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a89a7e"/><stop offset=".6" stop-color="#b8aa8c"/><stop offset="1" stop-color="#8c7e64"/></linearGradient>
    <pattern id="pTiles" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="#fff" fill-opacity=".05"/><path d="M0 .5H30M.5 0V30" stroke="#3a3226" stroke-opacity=".45"/><path d="M2 3h10" stroke="#fff" stroke-opacity=".12" stroke-width="2"/></pattern>
    <linearGradient id="gEnamel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c8ccc4"/><stop offset=".4" stop-color="#eef0e8"/><stop offset="1" stop-color="#a4a89e"/></linearGradient>
    <linearGradient id="gIce" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8f8ff"/><stop offset="1" stop-color="#8ac4dc"/></linearGradient>
    <linearGradient id="gSea2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a4430"/><stop offset=".5" stop-color="#43301e"/><stop offset="1" stop-color="#2a1c10"/></linearGradient>
    <linearGradient id="gIron" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a5e62"/><stop offset="1" stop-color="#24282c"/></linearGradient>
    <linearGradient id="gDarkWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2628"/><stop offset="1" stop-color="#3a3436"/></linearGradient>
    <linearGradient id="gDay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe6ff"/><stop offset=".6" stop-color="#f4f0d8"/><stop offset="1" stop-color="#8ab46a"/></linearGradient>
    <linearGradient id="gWallInn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a4a3e"/><stop offset=".55" stop-color="#7a6450"/><stop offset="1" stop-color="#4a3a30"/></linearGradient>
    <linearGradient id="gWallShop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e4a44"/><stop offset=".6" stop-color="#3e5c52"/><stop offset="1" stop-color="#22382f"/></linearGradient>
    <pattern id="pStripe" width="28" height="10" patternUnits="userSpaceOnUse"><rect width="14" height="10" fill="#fff" fill-opacity=".05"/><path d="M14 0v10" stroke="#000" stroke-opacity=".08"/></pattern>
    <pattern id="pPanel" width="60" height="90" patternUnits="userSpaceOnUse"><rect x="6" y="8" width="48" height="74" rx="3" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="2"/><path d="M8 10h44" stroke="#fff" stroke-opacity=".08"/></pattern>
    <linearGradient id="gNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b1e"/><stop offset=".7" stop-color="#16224a"/><stop offset="1" stop-color="#2a2a4a"/></linearGradient>
    <linearGradient id="gLacquer" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a1a4a"/><stop offset=".5" stop-color="#1a1032"/><stop offset="1" stop-color="#0c0818"/></linearGradient>
    <linearGradient id="gLacquerTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3270"/><stop offset="1" stop-color="#2a1a48"/></linearGradient>
    <linearGradient id="gLacquerSide" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#140c26"/><stop offset="1" stop-color="#22163e"/></linearGradient>
    <linearGradient id="gVelvet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a0e22"/><stop offset="1" stop-color="#6a1a3a"/></linearGradient>
    <linearGradient id="gCopper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0b08a"/><stop offset=".5" stop-color="#b8683e"/><stop offset="1" stop-color="#6a3018"/></linearGradient>
    <linearGradient id="gBrick" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a2e22"/><stop offset="1" stop-color="#3a1c14"/></linearGradient>
    <pattern id="pBrick" width="40" height="20" patternUnits="userSpaceOnUse"><path d="M0 .5H40M0 10.5H40M.5 0V10M20.5 10V20" stroke="#1a0a06" stroke-opacity=".6"/></pattern>
    <linearGradient id="gRain" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ab" stop-opacity="0"/><stop offset="1" stop-color="#cde" stop-opacity=".5"/></linearGradient>
    <linearGradient id="gDusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2450"/><stop offset=".55" stop-color="#c86a5a"/><stop offset="1" stop-color="#f4b86a"/></linearGradient>
    <linearGradient id="gHoney" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8aa3a"/><stop offset=".5" stop-color="#c8861a"/><stop offset="1" stop-color="#8a5410"/></linearGradient>
    <linearGradient id="gHoneyTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4c460"/><stop offset="1" stop-color="#c8861a"/></linearGradient>
    <pattern id="pHex" width="17.32" height="30" patternUnits="userSpaceOnUse"><path d="M8.66 0L17.32 5V15L8.66 20L0 15V5zM8.66 20V30" fill="none" stroke="#5a3a0a" stroke-opacity=".35" stroke-width="1.2"/></pattern>
    <linearGradient id="gStarBox" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a3a7a"/><stop offset=".55" stop-color="#1a2456"/><stop offset="1" stop-color="#0e1434"/></linearGradient>
    <linearGradient id="gStarTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e2a60"/><stop offset="1" stop-color="#34468e"/></linearGradient>
    <linearGradient id="gWhitewash" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8b4a8"/><stop offset=".6" stop-color="#c8c4b6"/><stop offset="1" stop-color="#9a968a"/></linearGradient>
    <linearGradient id="gWallClock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3e3a2a"/><stop offset=".6" stop-color="#5a5238"/><stop offset="1" stop-color="#36301e"/></linearGradient>
    <linearGradient id="gWallPost" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3e2a2a"/><stop offset=".6" stop-color="#5a3a34"/><stop offset="1" stop-color="#34221f"/></linearGradient>
    <linearGradient id="gWallObs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22263a"/><stop offset=".6" stop-color="#363a52"/><stop offset="1" stop-color="#262838"/></linearGradient>
    <clipPath id="cFloor470"><rect y="470" width="360" height="170"/></clipPath>
    <clipPath id="cFloor500"><rect y="500" width="360" height="140"/></clipPath>`;

  // the point of a thing that goes into a hole, in its 48-unit drawing (after the drawing's own tilt): what you hold it by as
  // it flies to the hole, and what the room puts in the hole once it is there. A key: its bit; the rest by their own end
  // (a key's: the far end of its shaft, measured from its drawing; tools/keytips in the review notes)
  const TIP = { winder: [31.8, 37.5], mbWinder: [38.74, 13.67], mbWings: [24, 23], crank: [10, 36], knob: [24, 24], coin: [24, 24], redBulb: [24, 43], driver: [42, 11.4],
    doorKey: [38.59, 30.8], moonKey: [39.59, 15], shopKey: [38.59, 17.2], cupKey: [35.28, 19.9], squareKey: [42.13, 15.55], chestKey: [37.94, 15.95], boardKey: [38.28, 29.2], hiveKey: [39.59, 15],
    drawerKey: [39.13, 18.49], yardKey: [38.59, 17.2], windKey: [41.32, 14], starKey: [44.09, 12.4], sunKey: [39.59, 15], noteKey: [41.09, 17.6], darkKey: [38.59, 17.2] };
  const tip = id => TIP[id] || (/key/i.test(id) ? [40.32, 19.2] : [24, 24]);
  // the part of a key that goes into its lock and is hidden there: in its drawing before the tilt, the key runs along x (bow
  // left, bit right), the clock's winder along y (wings up, socket down); its teeth (or socket) start here, and all from
  // there to the tip is inside the lock. inset(id): the point where the key meets the hole (its tip less the bit), the unit
  // way along the key towards the tip, and the bit's length, in the 48-unit drawing after its tilt; null for what has none
  const TEETH = { doorKey: 33, shopKey: 33, drawerKey: 33, yardKey: 33, darkKey: 33, moonKey: 34, cupKey: 31, squareKey: 36, chestKey: 32.6, boardKey: 33,
    hiveKey: 22, windKey: 36, starKey: 31, sunKey: 33.6, noteKey: 33.6, winder: 37, mbWinder: 39 };   // the music box's winding key: its dark square end
  const inset = id => {
    if (TEETH[id] == null) return null;
    const a = (tilt(id) + (id === 'winder' ? 90 : 0)) * Math.PI / 180, u = [Math.cos(a), Math.sin(a)], [tx, ty] = tip(id);
    const b = (tx - 24) * u[0] + (ty - 24) * u[1] + 24 - TEETH[id] + .8;   // the tip's place along the key, less where the teeth start
    return { at: [tx - u[0] * b, ty - u[1] * b], u, b };
  };
  // a key is drawn bow to the left, its shaft to the right, tilted by this much (degrees, clockwise): its drawing's own turn
  const tilt = id => { const m = /^<g transform="rotate\((-?[\d.]+) 24 24\)">/.exec(ICON[id] ? ICON[id]() : ''); return m ? +m[1] : 0; };

  return { W, H, f, R, P, C, E, L, T, G, shine, starPath, shadow, glow, vignette, grain, boards, room, icon, tip, tilt, inset, wheels, pad, readout, setInk, progress, moon, clockFace, flame, DEFS };
})();
globalThis.Art = Art;
