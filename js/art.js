// Lilac Lantern 18: drawing. Turns room data into SVG strings. No DOM: it only builds text.
// Scenes are 100 x 100 (wall above y 66, floor below). Every countable thing is drawn exactly `n` times,
// apart from each other, so a count in a clue is a count on screen.
const Art = (() => {
  const COL = { red: '#e0574c', orange: '#f0913a', yellow: '#f2cf4a', green: '#58b868', blue: '#4a8fe0', purple: '#9b6ad6', pink: '#ec86b8', white: '#efe9e0' };
  const col = c => COL[c] || c;
  const f = n => +n.toFixed(2);
  const R = (x, y, w, h, fill, rx = 0, ex = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${rx}" fill="${fill}" ${ex}/>`;
  const C = (x, y, r, fill, ex = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" ${ex}/>`;
  const P = (d, fill, ex = '') => `<path d="${d}" fill="${fill}" ${ex}/>`;
  const T = (x, y, s, fill, txt, ex = '') => `<text x="${f(x)}" y="${f(y)}" font-size="${f(s)}" fill="${fill}" text-anchor="middle" dominant-baseline="central" font-family="Rubik,system-ui,sans-serif" font-weight="700" ${ex}>${txt}</text>`;
  const L = (x1, y1, x2, y2, st, w = 1, ex = '') => `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${st}" stroke-width="${w}" stroke-linecap="round" ${ex}/>`;
  const G = (x, y, s, inner) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})">${inner}</g>`;

  // ---------- symbols, drawn in a box from -10 to 10 ----------
  const GLY = {
    moon: c => P('M3 -8A8.5 8.5 0 1 0 8 4A7 7 0 1 1 3 -8Z', c),
    star: c => P('M0 -9L2.6 -2.8L9 -2.8L3.9 1.2L5.8 8L0 4L-5.8 8L-3.9 1.2L-9 -2.8L-2.6 -2.8Z', c),
    sun: c => C(0, 0, 4.6, c) + [0, 45, 90, 135, 180, 225, 270, 315].map(a => L(6.5 * Math.cos(a * Math.PI / 180), 6.5 * Math.sin(a * Math.PI / 180), 9 * Math.cos(a * Math.PI / 180), 9 * Math.sin(a * Math.PI / 180), c, 1.8)).join(''),
    leaf: c => P('M-7 7C-8 -3 -2 -8 8 -8C8 2 3 8 -7 7Z', c) + L(-6, 6, 4, -4, '#0005', 1.1),
    wave: c => P('M-9 -2C-6 -7 -3 -7 0 -2S6 3 9 -2', 'none', `stroke="${c}" stroke-width="2.6" stroke-linecap="round"`) + P('M-9 5C-6 0 -3 0 0 5S6 10 9 5', 'none', `stroke="${c}" stroke-width="2.6" stroke-linecap="round"`),
    drop: c => P('M0 -9C3 -4 7 0 7 3.5A7 7 0 0 1 -7 3.5C-7 0 -3 -4 0 -9Z', c),
    flame: c => P('M0 -9C4 -4 7 -1 7 3A7 6 0 0 1 -7 3C-7 -1 -4 0 -3 -4C-1 -2 0 -5 0 -9Z', c),
    bell: c => P('M-7 5C-6 3 -6 -1 -5 -3A5 5 0 0 1 5 -3C6 -1 6 3 7 5Z', c) + C(0, 7, 2, c) + R(-1, -9, 2, 3, c),
    eye: c => P('M-9 0C-5 -6 5 -6 9 0C5 6 -5 6 -9 0Z', c) + C(0, 0, 2.8, '#0008'),
    crown: c => P('M-8 6L-9 -5L-4 0L0 -7L4 0L9 -5L8 6Z', c),
    spiral: c => P('M0 0A1.5 1.5 0 0 1 3 0A3 3 0 0 1 -3 0A4.5 4.5 0 0 1 6 0A6 6 0 0 1 -6 0A7.5 7.5 0 0 1 9 0', 'none', `stroke="${c}" stroke-width="1.9" stroke-linecap="round"`),
    heart: c => P('M0 8C-4 4 -9 1 -9 -3A4.5 4.5 0 0 1 0 -5A4.5 4.5 0 0 1 9 -3C9 1 4 4 0 8Z', c),
    fish: c => P('M-6 0C-2 -6 5 -5 7 0C5 5 -2 6 -6 0ZM-6 0L-10 -4L-10 4Z', c),
    tree: c => P('M0 -9L7 2H-7Z', c) + R(-1.5, 2, 3, 6, c),
    diamond: c => P('M0 -9L7 0L0 9L-7 0Z', c),
    cherry: c => C(-4, 4, 4, '#e0574c') + C(4, 5, 4, '#e0574c') + P('M-4 0C-3 -5 0 -8 3 -9M4 1C3 -4 3 -6 3 -9', 'none', `stroke="${c}" stroke-width="1.4"`),
    seven: c => T(0, 0.5, 19, c, '7'),
    clover: c => C(0, -4.5, 4, c) + C(-4.5, 0.5, 4, c) + C(4.5, 0.5, 4, c) + R(-0.8, 2, 1.6, 7, c),
    key: c => C(-4, 0, 4.5, 'none', `stroke="${c}" stroke-width="2.4"`) + R(0, -1.2, 9, 2.4, c) + R(5.5, 0, 2, 4, c),
  };
  const glyph = (name, x, y, s, c = '#f5e6b8') => G(x, y, s / 20, (GLY[name] || GLY.star)(c));

  // ---------- items (inventory and hidden finds), box -10..10 ----------
  const ICON = {
    coin: () => C(0, 0, 8, '#e6b847') + C(0, 0, 5.5, '#c8972e') + T(0, 0.5, 8, '#fff3c4', '\u2605'),
    card: () => R(-6, -8.5, 12, 17, '#f5efe4', 2, 'stroke="#c9a0e6" stroke-width="1"') + glyph('star', 0, 0, 9, '#9b6ad6'),
    ticket: () => P('M-9 -5H9V-1.5A1.5 1.5 0 0 0 9 1.5V5H-9V1.5A1.5 1.5 0 0 0 -9 -1.5Z', '#f2cf4a') + L(-4, -5, -4, 5, '#a8862a', 0.8, 'stroke-dasharray="1.4 1.2"'),
    chip: () => C(0, 0, 8.5, '#9b6ad6') + C(0, 0, 8.5, 'none', 'stroke="#fff" stroke-width="2.2" stroke-dasharray="3 3.7"') + C(0, 0, 4.6, '#c9a0e6'),
    key: () => glyph('key', 0, 0, 20, '#f2c94c'),
    key2: () => glyph('key', 0, 0, 20, '#d6dde8'),
    magnet: () => R(-7, -8, 14, 16, '#4a8fe0', 3) + T(0, 0.5, 12, '#fff', 'W'),
    bag: () => P('M-7 -3C-8 4 -6 8 0 8S8 4 7 -3Z', '#a87a4a') + P('M-4 -3L-2 -7H2L4 -3Z', '#8a6038'),
    lens: () => C(-2, -2, 6, '#bfe3ff', 'stroke="#c9a06a" stroke-width="2"') + L(2.5, 2.5, 8, 8, '#8a6038', 3),
    sheet: () => R(-6, -8, 12, 16, '#f5efe4', 1) + L(-4, -4, 4, -4, '#555', 0.6) + L(-4, -1, 4, -1, '#555', 0.6) + L(-4, 2, 4, 2, '#555', 0.6) + C(-1, -1, 1.3, '#333') + C(2, 2, 1.3, '#333'),
    trowel: () => P('M-2 -9H2L4 1L0 4L-4 1Z', '#c0c6cc') + R(-1.2, 3, 2.4, 7, '#8a6038', 1),
    tile: () => R(-7, -7, 14, 14, '#e8d9b0', 2, 'stroke="#a88a4a" stroke-width="1"') + T(0, 0.5, 11, '#5a4020', 'E'),
    bar: () => P('M-8 7L5 -6C6 -8 9 -8 9 -5L7 -5', 'none', 'stroke="#c0c6cc" stroke-width="2.6" stroke-linecap="round"'),
    note: () => R(-7, -8, 14, 16, '#f5efe4', 1) + L(-4, -3, 4, -3, '#888', 0.8) + L(-4, 0, 4, 0, '#888', 0.8) + L(-4, 3, 2, 3, '#888', 0.8),
    fuse: () => R(-3, -8, 6, 16, '#bfe3ff99', 2, 'stroke="#ccc" stroke-width="1"') + R(-3.5, -9, 7, 3, '#c0c6cc') + R(-3.5, 6, 7, 3, '#c0c6cc') + L(0, -6, 0, 6, '#e0574c', 0.8),
    block: () => R(-7, -7, 14, 14, '#9b6ad6', 2) + C(-3, -3, 1.6, '#fff') + C(3, -3, 1.6, '#fff') + C(-3, 3, 1.6, '#fff') + C(3, 3, 1.6, '#fff'),
    knife: () => P('M-8 8L3 -3C5 -6 8 -8 9 -9C8 -6 6 -3 4 -1Z', '#c0c6cc') + L(-8, 8, -4, 4, '#8a6038', 3),
    tubes: () => R(-8, -6, 5, 13, '#e0574c', 1.5) + R(-2.5, -6, 5, 13, '#4a8fe0', 1.5) + R(3, -6, 5, 13, '#f2cf4a', 1.5),
    gear: () => C(0, 0, 6.5, '#c8972e') + [0, 45, 90, 135, 180, 225, 270, 315].map(a => R(-1.6, -9, 3.2, 4, '#c8972e', 0.5, `transform="rotate(${a})"`)).join('') + C(0, 0, 2.5, '#5a4020'),
    oil: () => P('M-6 -2H5V8H-6Z', '#c8972e') + P('M5 0L9 -5', 'none', 'stroke="#c8972e" stroke-width="2"') + R(-3, -5, 5, 3, '#8a6038'),
    needle: () => P('M0 -9L2 0L0 9L-2 0Z', '#e0574c') + P('M0 0L2 0L0 9L-2 0Z', '#d6dde8'),
    torch: () => R(-2.5, -2, 5, 11, '#555c66', 1) + P('M-4 -2H4L5 -7H-5Z', '#8a929c') + C(0, -8, 3, '#fff3b0'),
    match: () => R(-7, -4, 14, 9, '#e0574c', 1) + R(-5, -2, 10, 5, '#f2cf4a') + L(-3, -9, 2, -3, '#a87a4a', 1.4) + C(-3, -9, 1.6, '#e0574c'),
  };
  const icon = (name, x = 0, y = 0, s = 20) => G(x, y, s / 20, (ICON[name] || ICON.note)());
  const iconSvg = name => `<svg viewBox="-10 -10 20 20" aria-hidden="true">${(ICON[name] || ICON.note)()}</svg>`;

  // ---------- playing cards ----------
  const SUIT = { S: ['\u2660', '#1c1c24'], H: ['\u2665', '#d23b3b'], D: ['\u2666', '#d23b3b'], C: ['\u2663', '#1c1c24'] };
  const cardFace = (c, x, y, w, h) => {
    const [s, k] = SUIT[c.slice(-1)];
    return R(x, y, w, h, '#fbf7ef', w * 0.12, 'stroke="#0003" stroke-width="0.4"') + T(x + w / 2, y + h * 0.36, h * 0.34, k, c.slice(0, -1)) + T(x + w / 2, y + h * 0.72, h * 0.34, k, s);
  };
  const cardBack = (x, y, w, h) => R(x, y, w, h, '#6b3a8a', w * 0.12, 'stroke="#fff6" stroke-width="0.5"') + R(x + w * 0.15, y + h * 0.1, w * 0.7, h * 0.8, 'none', w * 0.08, 'stroke="#c9a0e6" stroke-width="0.5"');

  // ---------- pictures for the sliding puzzles, in a 90 x 90 box ----------
  const PIC = {
    moon: () => R(0, 0, 90, 90, '#1d2a5a') + C(60, 28, 16, '#f6e9b8') + C(52, 24, 14, '#1d2a5a') + glyph('star', 18, 16, 7, '#fff') + glyph('star', 32, 36, 5, '#fff') + glyph('star', 78, 60, 5, '#fff') + P('M0 70C20 55 40 62 55 70S80 62 90 66V90H0Z', '#2e4a3a') + P('M0 80C25 70 50 78 90 74V90H0Z', '#1f3628'),
    rose: () => R(0, 0, 90, 90, '#3a1f2e') + P('M45 88V50', 'none', 'stroke="#3f8a4a" stroke-width="4"') + P('M45 70C35 62 28 66 26 72C34 74 40 72 45 70Z', '#58b868') + P('M45 62C55 54 62 58 64 64C56 66 50 64 45 62Z', '#58b868') + C(45, 36, 20, '#d23b5a') + C(40, 32, 11, '#e85a78') + C(50, 38, 9, '#b82a48') + P('M38 30C44 24 52 28 50 36C46 32 42 32 38 30Z', '#f08aa0'),
    island: () => R(0, 0, 90, 90, '#2a6a8a') + P('M10 60C20 40 60 38 78 56C70 70 30 72 10 60Z', '#e8d39a') + P('M30 52C36 40 54 40 58 50C50 56 38 56 30 52Z', '#58b868') + P('M44 42V24', 'none', 'stroke="#8a6038" stroke-width="2.5"') + P('M44 24C36 20 30 24 28 28M44 24C52 18 60 22 62 26M44 24C40 16 44 12 48 12', 'none', 'stroke="#3f8a4a" stroke-width="3" stroke-linecap="round"') + P('M8 80C14 78 18 82 24 80M60 78C66 76 70 80 76 78', 'none', 'stroke="#bfe3ff" stroke-width="1.5"') + glyph('star', 74, 16, 9, '#f2cf4a'),
    lantern: () => R(0, 0, 90, 90, '#151a33') + C(45, 48, 30, '#f2a54a33') + R(41, 8, 8, 8, '#8a6038') + P('M30 20H60L64 30V66L60 76H30L26 66V30Z', '#c9a0e6') + P('M34 28H56V68H34Z', '#ffd27a') + C(45, 50, 8, '#fff3b0') + R(28, 76, 34, 5, '#8a6038', 2) + glyph('heart', 45, 48, 9, '#e85a78'),
  };
  const picSvg = (name, tile, n) => {
    const s = 90 / n, ox = (tile - 1) % n * s, oy = Math.floor((tile - 1) / n) * s;
    return `<svg viewBox="${f(ox)} ${f(oy)} ${f(s)} ${f(s)}" preserveAspectRatio="none">${(PIC[name] || PIC.moon)()}</svg>`;
  };

  // ---------- props ----------
  const wood = '#7a5232', woodD = '#5a3a22', brass = '#d6a94a', felt = '#1f6b4a';
  const spread = (n, x, w) => [...Array(n)].map((_, i) => x + w * (i + 0.5) / n);
  const A = {
    door(p, st) {
      const { x, y, w, h } = p;
      if (st.open) return R(x - 1.5, y - 1.5, w + 3, h + 1.5, '#2a1a14', 1.5) + R(x, y, w, h, '#fff3c8') + `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#doorLight)"/>` + P(`M${x} ${y}L${x + w * 0.28} ${y + 3}V${y + h + 2}L${x} ${y + h}Z`, p.color);
      if (p.kind === 'vault') return C(x + w / 2, y + h / 2, w * 0.62, '#4a4f58') + C(x + w / 2, y + h / 2, w * 0.52, p.color) + C(x + w / 2, y + h / 2, w * 0.2, '#3a3f48') + [0, 60, 120].map(a => R(x + w / 2 - w * 0.36, y + h / 2 - 1, w * 0.72, 2, '#c0c6cc', 1, `transform="rotate(${a} ${x + w / 2} ${y + h / 2})"`)).join('');
      let s = R(x - 1.5, y - 1.5, w + 3, h + 1.5, '#2a1a14', 1.5) + R(x, y, w, h, p.color, 1);
      if (p.kind === 'glass') s += R(x + 3, y + 3, w - 6, h * 0.55, '#bfe3ff55', 1) + L(x + w / 2, y + 3, x + w / 2, y + 3 + h * 0.55, p.color, 1.2);
      else if (p.kind === 'hatch') s += [1, 2, 3, 4].map(i => L(x + 1, y + h * i / 5, x + w - 1, y + h * i / 5, '#0004', 0.8)).join('');
      else s += R(x + 3, y + 4, w - 6, h * 0.36, '#0002', 1) + R(x + 3, y + h * 0.5, w - 6, h * 0.42, '#0002', 1);
      s += C(x + w * 0.82, y + h * 0.55, 1.4, brass);
      if (p.locks === 2) s += C(x + w * 0.82, y + h * 0.62, 1.1, '#c0c6cc');
      return s;
    },
    frame(p, st) {
      const { x, y, w, h } = p, ix = x + 2, iy = y + 2, iw = w - 4, ih = h - 4;
      let s = R(x, y, w, h, brass, 1) + R(ix, iy, iw, ih, p.content === 'letters' || p.content === 'glyphkey' || p.content === 'map' ? '#efe3c8' : '#1d2440');
      const ct = p.content;
      if (ct === 'stars') { const pts = [[.2, .3], [.5, .22], [.8, .35], [.33, .7], [.66, .72], [.15, .62], [.86, .7], [.5, .5]]; s += pts.slice(0, p.n).map(([a, b]) => glyph('star', ix + iw * a, iy + ih * b, Math.min(iw, ih) * 0.2, '#f6e9b8')).join(''); }
      if (ct === 'ships') { s += R(ix, iy + ih * 0.62, iw, ih * 0.38, '#2a5a7a'); const xs = spread(p.n, ix, iw); s += xs.map((sx, i) => { const sy = iy + ih * (i % 2 ? 0.66 : 0.56), k = iw / p.n * 0.36; return P(`M${f(sx - k)} ${f(sy)}H${f(sx + k)}L${f(sx + k * 0.7)} ${f(sy + k * 0.5)}H${f(sx - k * 0.7)}Z`, '#e8d9b0') + P(`M${f(sx)} ${f(sy - k * 1.6)}V${f(sy)}H${f(sx + k * 0.8)}Z`, '#fff'); }).join(''); }
      if (ct === 'letters') s += T(x + w / 2, y + h / 2, Math.min(h * 0.38, w / Math.max(3, p.letters.length) * 1.3), '#3a2a1a', p.letters, 'letter-spacing="1"');
      if (ct === 'glyphkey' || ct === 'map') {
        const pairs = ct === 'map' ? p.map : p.key, cols = pairs.length > 4 ? 2 : 1, rows = Math.ceil(pairs.length / cols);
        s += pairs.map(([g, v], i) => { const cx = ix + iw * ((Math.floor(i / rows)) + 0.5) / cols, cy = iy + ih * (i % rows + 0.5) / rows, sz = Math.min(ih / rows * 0.75, iw / cols * 0.3); return glyph(g, cx - sz * 0.7, cy, sz, '#6b3a8a') + T(cx + sz * 0.7, cy, sz * 0.95, '#3a2a1a', v); }).join('');
      }
      if (ct === 'colors') s += p.colors.map((c, i) => R(ix, iy + ih * i / p.colors.length, iw, ih / p.colors.length + 0.2, col(c))).join('');
      if (ct === 'blobs') s += R(ix, iy, iw, ih, '#efe3c8') + spread(p.order.length, ix, iw).map((cx, i) => C(cx, iy + ih / 2, Math.min(iw / p.order.length * 0.36, ih * 0.3), col(p.order[i]))).join('');
      if (ct === 'cards') s += R(ix, iy, iw, ih, felt) + ['AS', 'KH', 'QD'].map((c, i) => cardFace(c, ix + iw * (0.12 + i * 0.27), iy + ih * 0.15, iw * 0.24, ih * 0.7)).join('');
      if (ct === 'notes') s += [0.3, 0.45, 0.6, 0.75].map(k => L(ix + 1, iy + ih * k, ix + iw - 1, iy + ih * k, '#c9a0e6', 0.4)).join('') + [[.25, .6], [.45, .45], [.65, .52], [.82, .38]].map(([a, b]) => C(ix + iw * a, iy + ih * b, 1.4, '#f6e9b8')).join('');
      return s;
    },
    paper: p => R(p.x, p.y, p.w, p.h, '#f2e8d2', 0.8, 'transform="rotate(-3 ' + (p.x + p.w / 2) + ' ' + (p.y + p.h / 2) + ')"') + [0.3, 0.48, 0.66].map(k => L(p.x + p.w * 0.2, p.y + p.h * k, p.x + p.w * 0.8, p.y + p.h * k, '#8a7a6a', 0.7)).join('') + C(p.x + p.w / 2, p.y + 1.5, 1.2, '#e0574c'),
    shelf(p) { const { x, y, w, h } = p, rows = 3, bw = w / 8; let s = R(x, y, w, h, woodD, 1); for (let r = 0; r < rows; r++) { const ry = y + h * r / rows; s += R(x + 1, ry + h / rows - 2, w - 2, 2, wood); p.books.slice(r * 4, r * 4 + 4).forEach((c, i) => { s += R(x + 2 + i * bw * 1.9, ry + 3 + (i % 2), bw * 1.5, h / rows - 5 - (i % 2), col(c), 0.6); }); } return s; },
    jars: p => R(p.x, p.y + p.h - 2, p.w, 2, wood) + spread(p.n, p.x, p.w).map((cx, i) => R(cx - p.w / p.n * 0.3, p.y + 2, p.w / p.n * 0.6, p.h - 4, ['#bfe3ff88', '#f2cf4a88', '#ec86b888'][i % 3], 1.5) + R(cx - p.w / p.n * 0.33, p.y + 1, p.w / p.n * 0.66, 2, '#8a6038', 0.5)).join(''),
    candles: p => spread(p.n, p.x, p.w).map(cx => R(cx - 1.4, p.y + p.h * 0.35, 2.8, p.h * 0.65, '#f5efe4', 0.6) + glyph('flame', cx, p.y + p.h * 0.2, p.h * 0.3, '#f2a54a')).join(''),
    plant: p => P(`M${p.x + p.w * 0.25} ${p.y + p.h * 0.6}H${p.x + p.w * 0.75}L${p.x + p.w * 0.68} ${p.y + p.h}H${p.x + p.w * 0.32}Z`, '#a8603a') + [[-.35, -.1], [.3, -.15], [-.1, -.4], [.15, -.45], [0, -.2]].map(([a, b]) => P(`M${p.x + p.w / 2} ${p.y + p.h * 0.6}Q${p.x + p.w * (0.5 + a)} ${p.y + p.h * (0.6 + b)} ${p.x + p.w * (0.5 + a * 1.3)} ${p.y + p.h * (0.6 + b * 1.4)}`, 'none', 'stroke="#3f8a4a" stroke-width="3" stroke-linecap="round"')).join(''),
    rug: p => `<ellipse cx="${p.x + p.w / 2}" cy="${p.y + p.h / 2}" rx="${p.w / 2}" ry="${p.h / 2}" fill="${p.color}"/><ellipse cx="${p.x + p.w / 2}" cy="${p.y + p.h / 2}" rx="${p.w / 2 - 3}" ry="${p.h / 2 - 2}" fill="none" stroke="#fff3" stroke-width="0.8" stroke-dasharray="2 1.5"/>`,
    table: p => R(p.x, p.y, p.w, 3, wood, 1) + R(p.x + 2, p.y + 3, 2.4, p.h - 3, woodD) + R(p.x + p.w - 4.4, p.y + 3, 2.4, p.h - 3, woodD),
    desk: p => R(p.x, p.y, p.w, 3, wood, 1) + R(p.x + 1, p.y + 3, p.w * 0.36, p.h - 3, woodD) + R(p.x + 3, p.y + 5, p.w * 0.36 - 4, (p.h - 6) / 2, wood, 0.6) + C(p.x + 1 + p.w * 0.18, p.y + 5 + (p.h - 6) / 4, 0.8, brass) + R(p.x + p.w - 3.4, p.y + 3, 2.4, p.h - 3, woodD),
    lockbox: p => R(p.x, p.y, p.w, p.h, '#6b4a2a', 1.5) + R(p.x, p.y, p.w, p.h * 0.25, '#8a6038', 1.5) + R(p.x + p.w * 0.2, p.y + p.h * 0.42, p.w * 0.6, p.h * 0.36, '#2a1a14', 1) + spread(4, p.x + p.w * 0.2, p.w * 0.6).map(cx => R(cx - p.w * 0.05, p.y + p.h * 0.46, p.w * 0.1, p.h * 0.28, '#e8d9b0', 0.4)).join(''),
    clock(p) { const cx = p.x + p.w / 2, cy = p.y + p.h / 2, r = Math.min(p.w, p.h) / 2; return C(cx, cy, r, brass) + C(cx, cy, r * 0.86, '#f5efe4') + [...Array(12)].map((_, i) => C(cx + r * 0.72 * Math.sin(i * Math.PI / 6), cy - r * 0.72 * Math.cos(i * Math.PI / 6), i % 3 ? r * 0.04 : r * 0.08, '#3a2a1a')).join('') + hands(cx, cy, r, p.time); },
    watch(p) { const cx = p.x + p.w / 2, cy = p.y + p.h / 2, r = Math.min(p.w, p.h) / 2.2; return P(`M${cx - r} ${cy - r * 0.6}Q${p.x} ${p.y} ${p.x + 2} ${p.y + 1}`, 'none', `stroke="${brass}" stroke-width="0.7"`) + C(cx, cy, r, brass) + C(cx, cy, r * 0.84, '#f5efe4') + [...Array(12)].map((_, i) => C(cx + r * 0.68 * Math.sin(i * Math.PI / 6), cy - r * 0.68 * Math.cos(i * Math.PI / 6), i % 3 ? r * 0.04 : r * 0.08, '#3a2a1a')).join('') + hands(cx, cy, r, p.time); },
    grandclock(p) { const cx = p.x + p.w / 2, r = p.w * 0.4; return R(p.x + p.w * 0.1, p.y + p.w * 0.9, p.w * 0.8, p.h - p.w * 0.9, woodD, 1) + R(p.x + p.w * 0.3, p.y + p.w * 1.2, p.w * 0.4, p.h * 0.45, '#2a1a14', 1) + C(cx, p.y + p.h * 0.62, p.w * 0.12, brass) + R(p.x, p.y, p.w, p.w * 1.0, wood, 2) + A.clock({ x: cx - r, y: p.y + p.w * 0.5 - r, w: r * 2, h: r * 2, time: p.time }); },
    fridge: p => R(p.x, p.y, p.w, p.h, '#dfe6ea', 3) + L(p.x, p.y + p.h * 0.32, p.x + p.w, p.y + p.h * 0.32, '#9aa4ac', 0.8) + R(p.x + p.w - 5, p.y + 4, 1.6, p.h * 0.22, '#9aa4ac', 0.8) + R(p.x + p.w - 5, p.y + p.h * 0.38, 1.6, p.h * 0.3, '#9aa4ac', 0.8) + [...p.letters].map((ch, i) => R(p.x + 4 + i * (p.w - 10) / 4, p.y + p.h * 0.48, (p.w - 12) / 4 * 0.85, p.h * 0.16, ['#e0574c', '#4a8fe0', '#58b868', '#f2a54a'][i], 1.2) + T(p.x + 4 + i * (p.w - 10) / 4 + (p.w - 12) / 8 * 0.85, p.y + p.h * 0.56, p.h * 0.12, '#fff', ch)).join(''),
    oven(p) { let s = R(p.x, p.y, p.w, p.h, '#3a3f48', 2) + R(p.x, p.y, p.w, p.h * 0.18, '#2a2e35', 2) + [0.2, 0.4, 0.6, 0.8].map(k => C(p.x + p.w * k, p.y + p.h * 0.09, 1.3, '#c0c6cc')).join(''); s += p.open ? R(p.x + 3, p.y + p.h * 0.26, p.w - 6, p.h * 0.66, '#f2a54a55', 1.5) + R(p.x + p.w * 0.2, p.y + p.h * 0.7, p.w * 0.6, p.h * 0.14, '#e8d9b0', 3) + spread(p.n, p.x + p.w * 0.22, p.w * 0.56).map(cx => `<ellipse cx="${f(cx)}" cy="${f(p.y + p.h * 0.66)}" rx="${f(p.w * 0.07)}" ry="${f(p.h * 0.08)}" fill="#fbf3e0"/>`).join('') : R(p.x + 3, p.y + p.h * 0.26, p.w - 6, p.h * 0.66, '#1c1f24', 1.5) + R(p.x + 6, p.y + p.h * 0.32, p.w - 12, p.h * 0.36, '#f2a54a22', 1); return s; },
    cupboard: p => R(p.x, p.y, p.w, p.h, wood, 1.5) + R(p.x + 2, p.y + 2, p.w / 2 - 3, p.h - 4, woodD, 1) + R(p.x + p.w / 2 + 1, p.y + 2, p.w / 2 - 3, p.h - 4, woodD, 1) + R(p.x + p.w / 2 - 6, p.y + p.h / 2 - 3, 12, 6, '#2a1a14', 1) + spread(4, p.x + p.w / 2 - 5.5, 11).map(cx => R(cx - 1, p.y + p.h / 2 - 2, 2, 4, '#e8d9b0', 0.3)).join(''),
    pots: p => R(p.x, p.y + p.h - 3, p.w, 3, wood) + spread(p.blooms.length, p.x, p.w).map((cx, i) => { const pw = p.w / p.blooms.length * 0.6; return P(`M${f(cx - pw / 2)} ${f(p.y + p.h * 0.5)}H${f(cx + pw / 2)}L${f(cx + pw * 0.36)} ${f(p.y + p.h - 3)}H${f(cx - pw * 0.36)}Z`, '#a8603a') + L(cx, p.y + p.h * 0.5, cx, p.y + p.h * 0.12, '#3f8a4a', 1.4) + (p.blooms[i] ? glyph('clover', cx, p.y + p.h * 0.14, pw * 0.9, '#ec86b8') : P(`M${f(cx)} ${f(p.y + p.h * 0.2)}l-2 3h4z`, '#3f8a4a')); }).join(''),
    fusebox: p => R(p.x, p.y, p.w, p.h, '#6a727c', 1.5) + R(p.x + 2, p.y + 2, p.w - 4, p.h - 4, '#3a3f48', 1) + spread(4, p.x + 2, p.w - 4).map(cx => R(cx - 1.2, p.y + p.h * 0.3, 2.4, p.h * 0.4, '#c0c6cc', 0.6)).join(''),
    lamp: p => L(p.x + p.w / 2, p.y, p.x + p.w / 2, p.y + p.h * 0.35, '#3a3a3a', 0.8) + (p.lit ? C(p.x + p.w / 2, p.y + p.h * 0.8, p.w * 0.8, '#ffd27a22') : '') + P(`M${p.x + p.w * 0.2} ${p.y + p.h * 0.75}L${p.x + p.w * 0.35} ${p.y + p.h * 0.35}H${p.x + p.w * 0.65}L${p.x + p.w * 0.8} ${p.y + p.h * 0.75}Z`, '#8a6a9a') + C(p.x + p.w / 2, p.y + p.h * 0.8, p.w * 0.12, p.lit ? '#fff3b0' : '#555'),
    chest: p => (p.open ? P(`M${p.x} ${p.y}L${p.x + 3} ${p.y - p.h * 0.6}H${p.x + p.w - 3}L${p.x + p.w} ${p.y}Z`, woodD) : '') + R(p.x, p.y + (p.open ? 0 : 0), p.w, p.h, wood, 1.5) + R(p.x, p.y + p.h * 0.3, p.w, 1.6, brass) + (p.open ? R(p.x + 2, p.y + 1, p.w - 4, 3, '#1c1410') : R(p.x + p.w / 2 - 2, p.y + p.h * 0.24, 4, 5, brass, 0.6)),
    scale(p) { const cx = p.x + p.w / 2; return R(cx - 1.5, p.y + p.h * 0.2, 3, p.h * 0.8, '#8a6038') + R(cx - p.w * 0.2, p.y + p.h - 3, p.w * 0.4, 3, woodD, 1) + L(p.x + p.w * 0.1, p.y + p.h * 0.22, p.x + p.w * 0.9, p.y + p.h * 0.22, brass, 1.6) + [0.12, 0.88].map(k => L(p.x + p.w * k, p.y + p.h * 0.22, p.x + p.w * k, p.y + p.h * 0.5, '#c0a060', 0.5) + `<ellipse cx="${f(p.x + p.w * k)}" cy="${f(p.y + p.h * 0.52)}" rx="${f(p.w * 0.12)}" ry="${f(p.h * 0.04)}" fill="${brass}"/>`).join(''); },
    tools: p => [0.2, 0.5, 0.8].map((k, i) => L(p.x + p.w * k, p.y, p.x + p.w * k, p.y + p.h, '#8a6038', 1.6) + (i === 0 ? P(`M${p.x + p.w * k - 4} ${p.y + p.h}h8l-4 -5z`, '#c0c6cc') : i === 1 ? R(p.x + p.w * k - 4, p.y + p.h - 3, 8, 3, '#c0c6cc') : P(`M${p.x + p.w * k - 3} ${p.y + p.h - 6}h6v6h-6z`, '#c0c6cc')) ).join(''),
    lectern: p => R(p.x + p.w / 2 - 2, p.y + p.h * 0.4, 4, p.h * 0.6, woodD) + R(p.x + p.w * 0.2, p.y + p.h - 3, p.w * 0.6, 3, woodD, 1) + P(`M${p.x} ${p.y + p.h * 0.42}L${p.x + p.w / 2} ${p.y + p.h * 0.34}L${p.x + p.w} ${p.y + p.h * 0.42}V${p.y + p.h * 0.04}L${p.x + p.w / 2} ${p.y}L${p.x} ${p.y + p.h * 0.04}Z`, '#f5efe4') + (p.msg ? p.msg.map((g, i) => glyph(g, p.x + p.w * (0.12 + i * 0.19), p.y + p.h * 0.21, p.w * 0.17, '#4a2a6a')).join('') : [0.12, 0.2, 0.28].map(k => L(p.x + 2, p.y + p.h * k, p.x + p.w - 2, p.y + p.h * k, '#bbb', 0.4)).join('')),
    slideframe: (p, st) => R(p.x - 1.5, p.y - 1.5, p.w + 3, p.h + 3, brass, 1) + tilesSvg(p, st),
    lightgrid: (p, st) => { const n = st.size || 3, on = st.on || Array(n * n).fill(0), cw = p.w / n; let s = R(p.x - 1, p.y - 1, p.w + 2, p.h + 2, '#0004', 2); on.forEach((v, i) => { const cx = p.x + cw * (i % n + 0.5), cy = p.y + cw * (Math.floor(i / n) + 0.5); s += (v ? C(cx, cy, cw * 0.48, '#ffd27a33') : '') + R(cx - cw * 0.24, cy - cw * 0.32, cw * 0.48, cw * 0.64, v ? '#ffd27a' : '#3a3550', cw * 0.12) + R(cx - cw * 0.14, cy - cw * 0.4, cw * 0.28, cw * 0.1, '#8a6038'); }); return s; },
    armchair: p => R(p.x, p.y + p.h * 0.1, p.w, p.h * 0.7, '#7a3a4a', 4) + R(p.x + 4, p.y + p.h * 0.45, p.w - 8, p.h * 0.3, '#8a4a5a', 3) + R(p.x, p.y + p.h * 0.4, 5, p.h * 0.5, '#6a2a3a', 2) + R(p.x + p.w - 5, p.y + p.h * 0.4, 5, p.h * 0.5, '#6a2a3a', 2) + R(p.x + 4, p.y + p.h * 0.85, 2, p.h * 0.15, woodD) + R(p.x + p.w - 6, p.y + p.h * 0.85, 2, p.h * 0.15, woodD),
    piano: p => R(p.x, p.y, p.w, p.h * 0.55, '#1c1418', 2) + R(p.x, p.y + p.h * 0.5, p.w, p.h * 0.2, '#f5efe4', 0.5) + [...Array(14)].map((_, i) => L(p.x + p.w * i / 14, p.y + p.h * 0.5, p.x + p.w * i / 14, p.y + p.h * 0.7, '#999', 0.3)).join('') + p.glyphs.map((g, i) => glyph(g, p.x + p.w * (0.14 + i * 0.18), p.y + p.h * 0.6, p.h * 0.13, '#6b3a8a')).join('') + R(p.x + 2, p.y + p.h * 0.7, 3, p.h * 0.3, '#1c1418') + R(p.x + p.w - 5, p.y + p.h * 0.7, 3, p.h * 0.3, '#1c1418'),
    musicstand: p => L(p.x + p.w / 2, p.y + p.h * 0.45, p.x + p.w / 2, p.y + p.h, '#2a2a2a', 1.2) + L(p.x + p.w * 0.25, p.y + p.h, p.x + p.w * 0.75, p.y + p.h, '#2a2a2a', 1.2) + R(p.x, p.y, p.w, p.h * 0.45, '#2a2a2a', 1) + (p.order ? R(p.x + 1.5, p.y + 1.5, p.w - 3, p.h * 0.45 - 3, '#f5efe4') + p.order.map((g, i) => glyph(g, p.x + 4 + (i % 3) * (p.w - 8) / 2.2 + 1, p.y + p.h * (i < 3 ? 0.12 : 0.3), p.w * 0.24, '#4a2a6a')).join('') : ''),
    sofa: p => R(p.x, p.y, p.w, p.h * 0.6, '#5a4a8a', 4) + R(p.x + 4, p.y + p.h * 0.45, p.w - 8, p.h * 0.35, '#6a5a9a', 3) + [0.25, 0.5, 0.75].map(k => R(p.x + p.w * k - p.w * 0.11, p.y + p.h * 0.14, p.w * 0.22, p.h * 0.36, '#7a6aaa', 3)).join('') + R(p.x, p.y + p.h * 0.3, 6, p.h * 0.6, '#4a3a7a', 3) + R(p.x + p.w - 6, p.y + p.h * 0.3, 6, p.h * 0.6, '#4a3a7a', 3),
    window: p => R(p.x, p.y, p.w, p.h, wood, 1) + R(p.x + 2, p.y + 2, p.w - 4, p.h - 4, '#16204a') + C(p.x + p.w * 0.75, p.y + p.h * 0.3, p.h * 0.12, '#f6e9b8') + [[.2, .3], [.4, .2], [.3, .6], [.55, .5], [.8, .7], [.6, .8]].slice(0, p.n).map(([a, b]) => C(p.x + p.w * a, p.y + p.h * b, 0.7, '#fff')).join('') + L(p.x + p.w / 2, p.y + 2, p.x + p.w / 2, p.y + p.h - 2, wood, 1.4) + L(p.x + 2, p.y + p.h / 2, p.x + p.w - 2, p.y + p.h / 2, wood, 1.4),
    soil: p => `<ellipse cx="${p.x + p.w / 2}" cy="${p.y + p.h / 2}" rx="${p.w / 2}" ry="${p.h / 2}" fill="#4a3424"/>` + spread(5, p.x + 4, p.w - 8).map((cx, i) => P(`M${f(cx)} ${f(p.y + p.h * 0.4)}l-1.5 -3m1.5 3l1.5 -3`, 'none', 'stroke="#58b868" stroke-width="0.9"')).join(''),
    glyphnote: p => R(p.x, p.y, p.w, p.h, '#e8d9b0', 1.2) + ((p.order || p.msg) || []).map((g, i, a) => glyph(g, p.x + 2 + (p.w - 4) * (i + 0.5) / a.length, p.y + p.h / 2, Math.min(p.h * 0.7, (p.w - 4) / a.length * 0.8), '#4a2a6a')).join(''),
    quilt: p => R(p.x, p.y, p.w, p.h, '#8a6a4a', 1) + p.pattern.map((v, i) => { const cw = (p.w - 2) / 3, ch = (p.h - 2) / 3, x = p.x + 1 + cw * (i % 3), y = p.y + 1 + ch * Math.floor(i / 3); return R(x + 0.4, y + 0.4, cw - 0.8, ch - 0.8, ['#c9a0e6', '#e8d9b0', '#9ac6a0', '#f2b5a0'][(i * 7) % 4]) + (v ? glyph('crown', x + cw / 2, y + ch / 2, Math.min(cw, ch) * 0.6, '#b0802a') : ''); }).join(''),
    books: p => [...Array(p.n)].map((_, i) => R(p.x + (i % 2) * 2, p.y + p.h - (i + 1) * p.h / p.n, p.w - 2, p.h / p.n - 0.8, ['#7a3a4a', '#3a5a7a', '#5a7a3a', '#7a6a3a'][i % 4], 0.6)).join(''),
    trunk: p => R(p.x, p.y + p.h * 0.25, p.w, p.h * 0.75, '#6b4a2a', 1.5) + P(`M${p.x} ${p.y + p.h * 0.3}Q${p.x + p.w / 2} ${p.y - p.h * 0.1} ${p.x + p.w} ${p.y + p.h * 0.3}Z`, '#7a5a3a') + spread(6, p.x + 8, p.w - 16).map(cx => R(cx - 2.6, p.y + p.h * 0.45, 5.2, 5.2, '#e8d9b0', 0.8)).join('') + R(p.x, p.y + p.h * 0.7, p.w, 1.5, brass),
    crates: p => [...Array(p.n)].map((_, i) => { const cw = p.w / 3 - 1, ch = p.h / 2 - 1, row = i < 3 ? 1 : 0, k = i < 3 ? i : i - 3, x = p.x + k * (cw + 1) + (row ? 0 : cw / 2), y = p.y + row * (ch + 1); return R(x, y, cw, ch, '#a87a4a', 0.6) + R(x + 1, y + 1, cw - 2, ch - 2, 'none', 0, 'stroke="#7a5232" stroke-width="0.8"') + L(x + 1, y + 1, x + cw - 1, y + ch - 1, '#7a5232', 0.8); }).join(''),
    telescope: p => L(p.x + p.w * 0.5, p.y + p.h * 0.55, p.x + p.w * 0.3, p.y + p.h, '#3a3a3a', 1.4) + L(p.x + p.w * 0.5, p.y + p.h * 0.55, p.x + p.w * 0.7, p.y + p.h, '#3a3a3a', 1.4) + P(`M${p.x + p.w * 0.1} ${p.y + p.h * 0.75}L${p.x + p.w * 0.85} ${p.y + p.h * 0.1}L${p.x + p.w * 0.95} ${p.y + p.h * 0.22}L${p.x + p.w * 0.22} ${p.y + p.h * 0.86}Z`, brass) + C(p.x + p.w * 0.9, p.y + p.h * 0.16, p.w * 0.06, '#1c1f24'),
    mobile: p => L(p.x + p.w / 2, p.y, p.x + p.w / 2, p.y + p.h * 0.25, '#aaa', 0.5) + L(p.x + 2, p.y + p.h * 0.25, p.x + p.w - 2, p.y + p.h * 0.25, '#aaa', 0.6) + spread(p.n, p.x + 2, p.w - 4).map((cx, i) => L(cx, p.y + p.h * 0.25, cx, p.y + p.h * (0.5 + (i % 2) * 0.15), '#aaa', 0.4) + C(cx, p.y + p.h * (0.62 + (i % 2) * 0.15), p.h * 0.13, ['#e0574c', '#f2cf4a', '#4a8fe0', '#58b868', '#ec86b8', '#f0913a'][i % 6])).join(''),
    globe: p => R(p.x + p.w / 2 - 1, p.y + p.h * 0.7, 2, p.h * 0.25, woodD) + R(p.x + p.w * 0.25, p.y + p.h - 2, p.w * 0.5, 2, woodD, 1) + C(p.x + p.w / 2, p.y + p.h * 0.4, p.w * 0.42, '#3a7aa8') + P(`M${p.x + p.w * 0.3} ${p.y + p.h * 0.3}q4 -3 7 0t4 5q-4 4 -8 1z`, '#58b868'),
    radio: p => R(p.x, p.y, p.w, p.h, '#7a5232', 3) + R(p.x + 3, p.y + 3, p.w * 0.45, p.h - 6, '#3a2a1a', 2) + [...Array(5)].map((_, i) => L(p.x + 5, p.y + 5 + i * (p.h - 10) / 4, p.x + p.w * 0.45, p.y + 5 + i * (p.h - 10) / 4, '#6a5a4a', 0.6)).join('') + C(p.x + p.w * 0.75, p.y + p.h * 0.4, p.h * 0.18, '#e8d9b0') + (p.pattern ? R(p.x + p.w * 0.52, p.y + p.h * 0.7, p.w * 0.44, p.h * 0.2, '#f5efe4', 0.6) + p.pattern.map((v, i) => C(p.x + p.w * (0.56 + i * 0.07), p.y + p.h * 0.8, p.h * 0.05, v ? '#1c1418' : '#ddd')).join('') : ''),
    safe: p => R(p.x, p.y, p.w, p.h, '#4a4f58', 2) + R(p.x + 2.5, p.y + 2.5, p.w - 5, p.h - 5, '#5a606a', 1.5) + C(p.x + p.w / 2, p.y + p.h / 2, p.w * 0.18, '#c0c6cc') + C(p.x + p.w / 2, p.y + p.h / 2, p.w * 0.12, '#3a3f48') + R(p.x + p.w * 0.78, p.y + p.h * 0.4, 2, p.h * 0.2, '#c0c6cc', 1),
    horse: p => P(`M${p.x} ${p.y + p.h * 0.85}Q${p.x + p.w / 2} ${p.y + p.h * 1.05} ${p.x + p.w} ${p.y + p.h * 0.85}`, 'none', `stroke="${wood}" stroke-width="2"`) + R(p.x + p.w * 0.2, p.y + p.h * 0.4, p.w * 0.55, p.h * 0.25, '#e8d9b0', 3) + R(p.x + p.w * 0.65, p.y + p.h * 0.15, p.w * 0.22, p.h * 0.3, '#e8d9b0', 3) + C(p.x + p.w * 0.8, p.y + p.h * 0.25, 1, '#333') + L(p.x + p.w * 0.3, p.y + p.h * 0.65, p.x + p.w * 0.25, p.y + p.h * 0.88, '#e8d9b0', 2) + L(p.x + p.w * 0.65, p.y + p.h * 0.65, p.x + p.w * 0.7, p.y + p.h * 0.88, '#e8d9b0', 2),
    tower: p => p.toys.map((t, i) => { const bh = p.h / 5, y = p.y + p.h - (i + 1) * bh, x = p.x + (i % 2 ? 1.5 : 0); const pips = [[[.5, .5]], [[.3, .3], [.7, .7]], [[.25, .25], [.5, .5], [.75, .75]], [[.3, .3], [.7, .3], [.3, .7], [.7, .7]], [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]]][t.n - 1]; return R(x, y + 0.4, p.w - 1.5, bh - 0.8, col(t.c), 1) + pips.map(([a, b]) => C(x + (p.w - 1.5) * a, y + bh * b, bh * 0.07, '#fff')).join(''); }).join(''),
    xylo: p => R(p.x, p.y + p.h * 0.7, p.w, 2, woodD) + p.colors.map((c, i) => R(p.x + 2 + i * (p.w - 4) / p.colors.length, p.y + i * 1.2, (p.w - 4) / p.colors.length - 1.5, p.h - i * 2.4, col(c), 1)).join(''),
    toybox: p => R(p.x, p.y, p.w, p.h, '#e0574c', 2) + R(p.x, p.y, p.w, p.h * 0.2, '#c0473c', 2) + spread(6, p.x + 6, p.w - 12).map((cx, i) => R(cx - 3, p.y + p.h * 0.4, 6, 6, ['#f2cf4a', '#4a8fe0', '#58b868'][i % 3], 1)).join(''),
    easel: p => L(p.x + p.w * 0.2, p.y + p.h, p.x + p.w * 0.45, p.y, woodD, 1.6) + L(p.x + p.w * 0.8, p.y + p.h, p.x + p.w * 0.55, p.y, woodD, 1.6) + R(p.x + 2, p.y + p.h * 0.1, p.w - 4, p.h * 0.55, p.msg ? '#f5efe4' : '#8a8f96', 1) + (p.msg ? p.msg.map((g, i) => glyph(g, p.x + 4 + (p.w - 8) * (i + 0.5) / p.msg.length, p.y + p.h * 0.37, (p.w - 8) / p.msg.length * 0.78, '#4a2a6a')).join('') : '') + R(p.x, p.y + p.h * 0.65, p.w, 2, woodD),
    paints: p => p.map.map(([c, d], i) => { const cx = p.x + p.w * (i + 0.5) / p.map.length, pw = p.w / p.map.length * 0.8; return R(cx - pw / 2, p.y + p.h * 0.3, pw, p.h * 0.7, '#ddd', 1.5) + R(cx - pw / 2, p.y + p.h * 0.2, pw, p.h * 0.25, col(c), 1.5) + T(cx, p.y + p.h * 0.7, p.h * 0.4, '#333', d); }).join(''),
    cloth: p => P(`M${p.x} ${p.y}H${p.x + p.w}V${p.y + p.h}Q${p.x + p.w * 0.75} ${p.y + p.h * 0.9} ${p.x + p.w / 2} ${p.y + p.h}T${p.x} ${p.y + p.h}Z`, '#b8a8c8') + [0.3, 0.55, 0.8].map(k => L(p.x + p.w * k, p.y + 1, p.x + p.w * k - 2, p.y + p.h - 2, '#9a8aaa', 0.8)).join(''),
    gears: p => [[0.35, 0.4, 0.3], [0.72, 0.7, 0.22]].map(([a, b, r]) => G(p.x + p.w * a, p.y + p.h * b, p.w * r / 10, ICON.gear())).join(''),
    gridpanel: (p, st) => { const n = st.size || 4, v = st.v || [], cw = p.w / n; let s = R(p.x - 1.5, p.y - 1.5, p.w + 3, p.h + 3, brass, 1.5) + R(p.x, p.y, p.w, p.h, '#2a2620'); for (let i = 0; i < n * n; i++) { const x = p.x + cw * (i % n), y = p.y + cw * Math.floor(i / n); s += R(x + 0.5, y + 0.5, cw - 1, cw - 1, '#efe3c8', 0.8) + (v[i] ? T(x + cw / 2, y + cw / 2, cw * 0.55, (st.given || [])[i] ? '#3a2a1a' : '#6b3a8a', v[i]) : ''); } return s; },
    portholes: p => spread(p.n, p.x, p.w).map(cx => C(cx, p.y + p.h / 2, p.h / 2, brass) + C(cx, p.y + p.h / 2, p.h / 2 - 1.8, '#2a5a7a') + P(`M${f(cx - p.h * 0.3)} ${f(p.y + p.h * 0.6)}q${f(p.h * 0.15)} ${f(-p.h * 0.1)} ${f(p.h * 0.3)} 0t${f(p.h * 0.3)} 0`, 'none', 'stroke="#bfe3ff" stroke-width="0.6"')).join(''),
    logbook: p => R(p.x, p.y, p.w, p.h, '#5a3a22', 1.5) + R(p.x + 1.5, p.y + 1.5, p.w / 2 - 2, p.h - 3, '#f5efe4') + R(p.x + p.w / 2 + 0.5, p.y + 1.5, p.w / 2 - 2, p.h - 3, '#f5efe4') + (p.letters ? T(p.x + p.w / 2, p.y + p.h / 2, Math.min(p.h * 0.36, p.w / p.letters.length * 1.2), '#2a1a14', p.letters, 'letter-spacing="0.6"') : [0.3, 0.5, 0.7].map(k => L(p.x + 4, p.y + p.h * k, p.x + p.w - 4, p.y + p.h * k, '#ccc', 0.5)).join('')),
    ropes: p => spread(p.n, p.x, p.w).map(cx => R(cx - 0.8, p.y, 1.6, 3, '#8a6038') + [0.8, 0.6, 0.4].map(k => `<ellipse cx="${f(cx)}" cy="${f(p.y + p.h * 0.55)}" rx="${f(p.w / p.n * 0.38 * k)}" ry="${f(p.h * 0.38 * k)}" fill="none" stroke="#c8a870" stroke-width="1.2"/>`).join('')).join(''),
    shells: p => R(p.x, p.y + p.h - 1.5, p.w, 1.5, wood) + spread(p.n, p.x, p.w).map((cx, i) => P(`M${f(cx - p.h * 0.4)} ${f(p.y + p.h - 1.5)}Q${f(cx)} ${f(p.y)} ${f(cx + p.h * 0.4)} ${f(p.y + p.h - 1.5)}Z`, ['#f2d0c0', '#efe3c8', '#f2b5a0'][i % 3]) + L(cx, p.y + p.h * 0.3, cx, p.y + p.h - 1.5, '#c09080', 0.4)).join(''),
    compass(p) { const cx = p.x + p.w / 2, cy = p.y + p.h / 2, r = p.w / 2; let s = C(cx, cy, r, brass) + C(cx, cy, r - 2, '#efe3c8') + P(`M${cx} ${cy - r * 0.8}L${cx + r * 0.12} ${cy}L${cx} ${cy + r * 0.8}L${cx - r * 0.12} ${cy}Z`, '#c9b080') + P(`M${cx - r * 0.8} ${cy}L${cx} ${cy - r * 0.12}L${cx + r * 0.8} ${cy}L${cx} ${cy + r * 0.12}Z`, '#c9b080'); if (p.key) s += p.key.map(([g, l], i) => { const a = i / p.key.length * Math.PI * 2, gx = cx + Math.sin(a) * r * 0.62, gy = cy - Math.cos(a) * r * 0.62; return glyph(g, gx - r * 0.07, gy, r * 0.17, '#4a2a6a') + T(gx + r * 0.1, gy, r * 0.17, '#3a2a1a', l); }).join('') + P(`M${cx} ${cy - r * 0.35}L${cx + 1.2} ${cy}L${cx} ${cy + r * 0.35}L${cx - 1.2} ${cy}Z`, '#e0574c'); return s; },
    stained: p => R(p.x, p.y, p.w, p.h, '#3a3a3a', 1) + p.pattern.map((v, i) => { const cw = (p.w - 2) / p.pattern.length; return P(`M${f(p.x + 1 + i * cw + 0.4)} ${f(p.y + p.h - 1)}V${f(p.y + p.h * 0.25)}Q${f(p.x + 1 + i * cw + cw / 2)} ${f(p.y + 1)} ${f(p.x + 1 + (i + 1) * cw - 0.4)} ${f(p.y + p.h * 0.25)}V${f(p.y + p.h - 1)}Z`, v ? ['#d23b5a', '#4a8fe0', '#f2cf4a', '#58b868', '#9b6ad6'][i % 5] : '#dfeaf099'); }).join(''),
    flowers: p => R(p.x, p.y + p.h - 3, p.w, 3, wood) + p.toys.map((t, i) => { const cx = p.x + p.w * (i + 0.5) / p.toys.length, cy = p.y + p.h * 0.35, r = p.w / p.toys.length * 0.32; return L(cx, cy, cx, p.y + p.h - 3, '#3f8a4a', 1.2) + [...Array(t.n)].map((_, k) => `<ellipse cx="${f(cx)}" cy="${f(cy - r * 0.55)}" rx="${f(r * 0.28)}" ry="${f(r * 0.55)}" fill="${col(t.c)}" stroke="#0004" stroke-width="0.3" transform="rotate(${f(k * 360 / t.n)} ${f(cx)} ${f(cy)})"/>`).join('') + C(cx, cy, r * 0.22, '#f2cf4a'); }).join(''),
    fountain: p => `<ellipse cx="${p.x + p.w / 2}" cy="${p.y + p.h * 0.8}" rx="${p.w / 2}" ry="${p.h * 0.18}" fill="#8a8f96"/><ellipse cx="${p.x + p.w / 2}" cy="${p.y + p.h * 0.78}" rx="${p.w / 2 - 3}" ry="${p.h * 0.12}" fill="#4a8fc0"/>` + R(p.x + p.w / 2 - 2, p.y + p.h * 0.3, 4, p.h * 0.5, '#9aa0a8') + `<ellipse cx="${p.x + p.w / 2}" cy="${p.y + p.h * 0.3}" rx="${p.w * 0.2}" ry="${p.h * 0.06}" fill="#8a8f96"/>` + P(`M${p.x + p.w / 2} ${p.y + p.h * 0.28}Q${p.x + p.w * 0.3} ${p.y} ${p.x + p.w * 0.2} ${p.y + p.h * 0.7}M${p.x + p.w / 2} ${p.y + p.h * 0.28}Q${p.x + p.w * 0.7} ${p.y} ${p.x + p.w * 0.8} ${p.y + p.h * 0.7}`, 'none', 'stroke="#bfe3ff" stroke-width="1"'),
    chandelier: p => L(p.x + p.w / 2, p.y, p.x + p.w / 2, p.y + p.h * 0.4, brass, 0.8) + `<ellipse cx="${p.x + p.w / 2}" cy="${p.y + p.h * 0.6}" rx="${p.w * 0.4}" ry="${p.h * 0.15}" fill="none" stroke="${brass}" stroke-width="1.2"/>` + spread(5, p.x + p.w * 0.1, p.w * 0.8).map(cx => R(cx - 0.8, p.y + p.h * 0.4, 1.6, p.h * 0.2, '#f5efe4') + glyph('flame', cx, p.y + p.h * 0.32, 3, '#ffd27a')).join(''),
    harp: p => P(`M${p.x + p.w * 0.2} ${p.y + p.h}V${p.y + p.h * 0.1}Q${p.x + p.w * 0.6} ${p.y} ${p.x + p.w * 0.9} ${p.y + p.h * 0.3}L${p.x + p.w * 0.35} ${p.y + p.h}Z`, 'none', `stroke="${brass}" stroke-width="2"`) + [...Array(6)].map((_, i) => L(p.x + p.w * (0.25 + i * 0.1), p.y + p.h * (0.12 + i * 0.04), p.x + p.w * (0.25 + i * 0.03), p.y + p.h * 0.95, '#f5efe4', 0.3)).join(''),
    neon: p => R(p.x, p.y, p.w, p.h, '#1c0f20', 2) + p.pattern.map((v, i) => { const cw = (p.w - 4) / 3; return R(p.x + 2 + cw * (i % 3) + 0.8, p.y + 2 + cw * Math.floor(i / 3) + 0.8, cw - 1.6, cw - 1.6, v ? '#ff7ad8' : 'none', 1, `stroke="${v ? '#ffb8ec' : '#5a3a6a'}" stroke-width="0.8"` + (v ? ' class="neon"' : '')); }).join(''),
    slot: (p, st) => { const face = st.face || [null, null, null]; let s = R(p.x, p.y, p.w, p.h, '#8a2a4a', 3) + R(p.x + 2, p.y + 2, p.w - 4, p.h * 0.16, '#f2cf4a', 2) + T(p.x + p.w / 2, p.y + 2 + p.h * 0.08, p.h * 0.1, '#8a2a4a', 'BELLS') + R(p.x + 3, p.y + p.h * 0.26, p.w - 6, p.h * 0.28, '#1c1418', 2); face.forEach((g, i) => { const cx = p.x + 3 + (p.w - 6) * (i + 0.5) / 3; s += R(cx - (p.w - 6) / 6 + 0.8, p.y + p.h * 0.28, (p.w - 6) / 3 - 1.6, p.h * 0.24, '#f5efe4', 1) + glyph(g || 'bell', cx, p.y + p.h * 0.4, p.h * 0.15, g ? '#b0802a' : '#ccc'); }); return s + R(p.x + p.w * 0.3, p.y + p.h * 0.62, p.w * 0.4, p.h * 0.05, '#1c1418', 1) + L(p.x + p.w + 1, p.y + p.h * 0.3, p.x + p.w + 1, p.y + p.h * 0.12, '#c0c6cc', 1.4) + C(p.x + p.w + 1, p.y + p.h * 0.1, 2, '#e0574c') + R(p.x + 2, p.y + p.h * 0.76, p.w - 4, p.h * 0.2, '#6a1a3a', 2); },
    mirror: p => `<ellipse cx="${p.x + p.w / 2}" cy="${p.y + p.h / 2}" rx="${p.w / 2}" ry="${p.h / 2}" fill="${brass}"/><ellipse cx="${p.x + p.w / 2}" cy="${p.y + p.h / 2}" rx="${p.w / 2 - 1.8}" ry="${p.h / 2 - 1.8}" fill="#9fb4c4"/>` + R(p.x + 3, p.y + p.h * 0.56, p.w - 6, p.h * 0.2, felt, 1) + p.cards.map((c, i) => cardFace(c, p.x + p.w * (0.22 + i * 0.3), p.y + p.h * 0.26, p.w * 0.26, p.h * 0.28)).join('') + P(`M${p.x + p.w * 0.3} ${p.y + p.h * 0.15}L${p.x + p.w * 0.5} ${p.y + p.h * 0.1}`, 'none', 'stroke="#fff8" stroke-width="0.8"'),
    scratchbox: p => R(p.x, p.y, p.w, p.h, '#5a2a6a', 2) + R(p.x + 2, p.y + 2, p.w - 4, p.h * 0.3, '#f2cf4a', 1.5) + T(p.x + p.w / 2, p.y + 2 + p.h * 0.15, p.h * 0.13, '#5a2a6a', 'SCRATCH') + [0, 1, 2].map(i => R(p.x + 3 + i * (p.w - 6) / 3, p.y + p.h * 0.45, (p.w - 6) / 3 - 1, p.h * 0.4, '#c0c6cc', 1)).join(''),
    pokertable: p => `<ellipse cx="${p.x + p.w / 2}" cy="${p.y + p.h * 0.45}" rx="${p.w / 2}" ry="${p.h * 0.45}" fill="#5a3a22"/><ellipse cx="${p.x + p.w / 2}" cy="${p.y + p.h * 0.43}" rx="${p.w / 2 - 3}" ry="${p.h * 0.38}" fill="${felt}"/>` + R(p.x + p.w * 0.2, p.y + p.h * 0.8, 3, p.h * 0.2, woodD) + R(p.x + p.w * 0.8 - 3, p.y + p.h * 0.8, 3, p.h * 0.2, woodD) + [0, 1, 2, 3, 4].map(i => cardBack(p.x + p.w * (0.3 + i * 0.085), p.y + p.h * 0.25, p.w * 0.07, p.h * 0.32)).join(''),
    bjtable: p => P(`M${p.x} ${p.y}H${p.x + p.w}V${p.y + p.h * 0.3}A${p.w / 2} ${p.h * 0.7} 0 0 1 ${p.x} ${p.y + p.h * 0.3}Z`, '#5a3a22') + P(`M${p.x + 3} ${p.y + 2}H${p.x + p.w - 3}V${p.y + p.h * 0.3}A${p.w / 2 - 3} ${p.h * 0.6} 0 0 1 ${p.x + 3} ${p.y + p.h * 0.3}Z`, '#1f5a6b') + T(p.x + p.w / 2, p.y + p.h * 0.62, p.h * 0.14, '#ffffff88', '21') + cardBack(p.x + p.w * 0.42, p.y + p.h * 0.12, p.w * 0.07, p.h * 0.34) + cardBack(p.x + p.w * 0.51, p.y + p.h * 0.12, p.w * 0.07, p.h * 0.34) + R(p.x + p.w * 0.82, p.y + p.h * 0.06, p.w * 0.12, p.h * 0.3, '#3a2a1a', 1),
    stool: p => C(p.x + p.w / 2, p.y + 2, p.w / 2, '#8a2a4a') + L(p.x + p.w / 2, p.y + 3, p.x + p.w / 2, p.y + p.h, '#c0c6cc', 1.6) + L(p.x + 2, p.y + p.h, p.x + p.w - 2, p.y + p.h, '#c0c6cc', 1.6),
    bucket: p => P(`M${p.x + 1} ${p.y + 3}H${p.x + p.w - 1}L${p.x + p.w - 3} ${p.y + p.h}H${p.x + 3}Z`, '#c0c6cc') + `<ellipse cx="${p.x + p.w / 2}" cy="${p.y + 3}" rx="${p.w / 2 - 1}" ry="2" fill="#8fb4c8"/>`,
    monitor: p => R(p.x, p.y, p.w, p.h, '#2a2e35', 1.5) + R(p.x + 1.5, p.y + 1.5, p.w - 3, p.h - 3, '#1f3a2a') + p.cards.map((c, i) => cardFace(c, p.x + 3 + i * (p.w - 6) / p.cards.length + 0.5, p.y + 3, (p.w - 6) / p.cards.length - 1, p.h - 6)).join('') + R(p.x + p.w / 2 - 1, p.y + p.h, 2, 2, '#2a2e35'),
    boxes: p => { let s = R(p.x, p.y, p.w, p.h, '#5a606a', 1); const cols = 5, rows = 3, cw = (p.w - 2) / cols, ch = (p.h - 2) / rows; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = p.x + 1 + c * cw, y = p.y + 1 + r * ch; s += R(x + 0.5, y + 0.5, cw - 1, ch - 1, '#8a929c', 0.6) + C(x + cw - 2.2, y + ch / 2, 0.7, '#3a3f48'); if (r === 1) s += glyph(p.order[c], x + cw * 0.42, y + ch / 2, Math.min(cw, ch) * 0.55, '#2a1a3a'); } return s; },
    ledger: p => R(p.x, p.y, p.w, p.h, '#3a2a1a', 1.5) + R(p.x + 1.5, p.y + 1.5, p.w - 3, p.h - 3, p.map ? '#f5efe4' : '#2a2620') + (p.map ? p.map.map(([g, d], i) => { const cx = p.x + 3 + (p.w - 6) * ((i % 3) + 0.5) / 3, cy = p.y + p.h * (i < 3 ? 0.32 : 0.7); return glyph(g, cx - 3, cy, p.h * 0.24, '#4a2a6a') + T(cx + 3, cy, p.h * 0.24, '#2a1a14', d); }).join('') : ''),
    sky: p => [...Array(p.n)].map((_, i) => glyph('star', p.x + 6 + (p.w - 12) * (i + 0.5) / p.n, p.y + p.h * (i % 2 ? 0.62 : 0.35), 5.2, '#f6e9b8')).join(''),
    lanterns: p => P(`M${p.x} ${p.y + 2}Q${p.x + p.w / 2} ${p.y + p.h * 0.45} ${p.x + p.w} ${p.y + 2}`, 'none', 'stroke="#aaa" stroke-width="0.6"') + spread(6, p.x + 4, p.w - 8).map((cx, i) => { const cy = p.y + 2 + Math.sin(Math.PI * (i + 0.5) / 6) * p.h * 0.22 + p.h * 0.2, k = p.h * 0.32; return (p.lit ? C(cx, cy + k * 0.5, k * 0.9, '#ffd27a33') : '') + `<ellipse cx="${f(cx)}" cy="${f(cy + k * 0.5)}" rx="${f(k * 0.45)}" ry="${f(k * 0.6)}" fill="${p.lit ? ['#ffb86a', '#ff8fb8', '#ffd27a'][i % 3] : '#4a4058'}"/>` + (p.lit && p.order ? glyph(p.order[i], cx, cy + k * 0.5, k * 0.6, '#5a2a1a') : ''); }).join(''),
    chimes: p => R(p.x, p.y, p.w, 2, woodD, 1) + p.glyphs.map((g, i) => { const cx = p.x + p.w * (i + 0.5) / p.glyphs.length; return L(cx, p.y + 2, cx, p.y + 4, '#aaa', 0.4) + R(cx - 2.2, p.y + 4, 4.4, p.h - 6 - i * 0.8, '#c0c6cc', 1.5) + glyph(g, cx, p.y + 9, 3.6, '#4a2a6a'); }).join(''),
    chimney: p => { let s = R(p.x, p.y, p.w, p.h, '#8a3a2a'); for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) s += R(p.x + c * p.w / 4 + (r % 2 ? p.w / 8 : 0) - (r % 2 && c === 3 ? p.w / 8 : 0), p.y + r * p.h / 8, p.w / 4 - 0.6, p.h / 8 - 0.6, '#a84a3a', 0.4); s += R(p.x - 2, p.y - 3, p.w + 4, 4, '#6a2a1a'); if (p.letters) s += R(p.x + 3, p.y + p.h * 0.36, p.w - 6, p.h * 0.22, '#1c141888', 1.5) + T(p.x + p.w / 2, p.y + p.h * 0.47, p.h * 0.15, '#ffd27a', p.letters, 'letter-spacing="1"'); return s; },
  };
  function hands(cx, cy, r, [h, m]) {
    const am = m / 60 * Math.PI * 2, ah = ((h % 12) + m / 60) / 12 * Math.PI * 2;
    return L(cx, cy, cx + Math.sin(ah) * r * 0.45, cy - Math.cos(ah) * r * 0.45, '#2a1a14', r * 0.1) + L(cx, cy, cx + Math.sin(am) * r * 0.68, cy - Math.cos(am) * r * 0.68, '#2a1a14', r * 0.06) + C(cx, cy, r * 0.07, '#2a1a14');
  }
  function tilesSvg(p, st) {
    const n = st.size || 3, t = st.t || [], cw = p.w / n;
    let s = R(p.x, p.y, p.w, p.h, '#1c1418');
    t.forEach((tile, i) => { if (!tile) return; const x = p.x + cw * (i % n), y = p.y + cw * Math.floor(i / n); s += `<svg x="${f(x + 0.3)}" y="${f(y + 0.3)}" width="${f(cw - 0.6)}" height="${f(cw - 0.6)}" viewBox="${f(((tile - 1) % n) * 90 / n)} ${f(Math.floor((tile - 1) / n) * 90 / n)} ${f(90 / n)} ${f(90 / n)}">${(PIC[st.pic] || PIC.moon)()}</svg>`; });
    return s;
  }

  // ---------- a whole wall ----------
  // run: the player's run (done steps, puzzle states); pzState(propId): the puzzle state drawn on a prop
  function wall(room, k, run, propState) {
    const E = typeof Engine !== 'undefined' ? Engine : globalThis.Engine;
    let s = `<defs><linearGradient id="wallG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${room.wall}" stop-opacity=".75"/><stop offset="1" stop-color="${room.wall}"/></linearGradient>`
      + `<radialGradient id="glowG" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".16"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></radialGradient>`
      + `<radialGradient id="doorLight" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="#fffbe8"/><stop offset="1" stop-color="#ffd27a"/></radialGradient></defs>`;
    s += R(0, 0, 100, 66, room.sky && k > 0 ? '#151a33' : 'url(#wallG)') + R(0, 66, 100, 34, room.floor) + R(0, 65, 100, 1.6, '#0005') + R(0, 0, 100, 100, 'url(#glowG)');
    for (const p of room.props) {
      if (p.on !== k || !E.visible(p, run.done)) continue;
      const v = E.view(room, p, run.done);
      const fn = A[p.art];
      s += `<g class="prop" data-prop="${p.id}" tabindex="-1">${fn ? fn(v, { ...propState(p.id), open: p.id === 'door' && run.escaped }) : ''}${R(p.x, p.y, p.w, p.h, 'transparent', 0, 'class="hit"')}</g>`;
    }
    for (const s2 of room.steps) {
      if (s2.kind !== 'take' || s2.on !== k || run.done[s2.id] || !E.ready(room, run, s2)) continue;
      const item = room.items[s2.item];
      s += `<g class="find" data-take="${s2.id}">${C(s2.at[0], s2.at[1], 6.5, 'transparent', 'class="hit"')}<g class="tw">${icon(item.icon, s2.at[0], s2.at[1], 5.5)}</g></g>`;
    }
    return s;
  }
  // a single prop, drawn larger for a close look
  function closeUp(room, p, run, st) {
    const E = typeof Engine !== 'undefined' ? Engine : globalThis.Engine;
    const v = E.view(room, p, run.done), pad = Math.max(p.w, p.h) * 0.08;
    const box = [p.x - pad, p.y - pad, p.w + pad * 2, p.h + pad * 2];
    return { viewBox: box.map(f).join(' '), svg: (A[p.art] ? A[p.art](v, st) : '') };
  }

  return { wall, closeUp, glyph, icon, iconSvg, cardFace, cardBack, picSvg, PIC, COL, col, GLY, ICON };
})();
if (typeof module !== 'undefined' && module) module.exports = Art;
