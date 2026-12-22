// Lilac Lantern 18: the drawing kit. Builds SVG text only, no DOM.
// Every view is 360 x 480. Materials come from noise filters (wood grain, plaster, cloth, stone) and gradients;
// light is drawn in layers on top: glows blended with "screen", darkness, then a vignette.
const Art = (() => {
  const f = n => +(+n).toFixed(1);
  const R = (x, y, w, h, fill, ex = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" ${ex}/>`;
  const P = (d, fill, ex = '') => `<path d="${d}" fill="${fill}" ${ex}/>`;
  const C = (x, y, r, fill, ex = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" ${ex}/>`;
  const E = (x, y, rx, ry, fill, ex = '') => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" ${ex}/>`;
  const L = (x1, y1, x2, y2, st, w = 1, ex = '') => `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${st}" stroke-width="${w}" stroke-linecap="round" ${ex}/>`;
  const T = (x, y, s, fill, txt, ex = '') => `<text x="${f(x)}" y="${f(y)}" font-size="${f(s)}" fill="${fill}" text-anchor="middle" dominant-baseline="central" font-family="Rubik,system-ui,sans-serif" font-weight="700" ${ex}>${txt}</text>`;
  const G = (inner, ex = '') => `<g ${ex}>${inner}</g>`;
  const shadow = (x, y, rx, ry, op = .55) => E(x, y, rx, ry, '#000', `opacity="${op}" filter="url(#fSoft)"`);
  const glow = (x, y, r, kind = 'Warm', op = 1) => C(x, y, r, `url(#gGlow${kind})`, `opacity="${op}" style="mix-blend-mode:screen" pointer-events="none"`);
  const vignette = (op = 1) => R(0, 0, 360, 480, 'url(#gVig)', `opacity="${op}" pointer-events="none"`);
  const grain = (x, y, w, h) => R(x, y, w, h, '#000', 'filter="url(#fGrain)" pointer-events="none"');
  // floorboards running toward a vanishing point
  function boards(y0, y1, vx, vy, step = 34, col = '#1a0d06', op = .55) {
    let s = '';
    for (let x = -400; x <= 760; x += step) s += L(x, y0, vx + (x - vx) * (y1 - vy) / (y0 - vy), y1, col, 1.2, `stroke-opacity="${op}"`);
    return s;
  }
  // a wall-and-floor room: ceiling, papered wall, skirting, boards
  function room({ wall = 'url(#gWallLilac)', paper = true, floorY = 330, vx = 180, vy = 190 } = {}) {
    return R(0, 0, 360, 40, 'url(#gCeil)') + R(0, 34, 360, 8, '#8a7a7e') + R(0, 41, 360, 2, '#0004')
      + R(0, 42, 360, floorY - 42, wall) + (paper ? R(0, 42, 360, floorY - 42, 'url(#pPaper)') : '') + grain(0, 42, 360, floorY - 42)
      + `<g clip-path="url(#cFloor${floorY})">` + R(0, floorY, 360, 480 - floorY, 'url(#gFloor)', 'filter="url(#fWood)"') + boards(floorY, 480, vx, vy) + R(0, floorY, 360, 40, '#000', 'opacity=".35"') + '</g>'
      + R(0, floorY - 14, 360, 16, '#3e2a22') + R(0, floorY - 14, 360, 2.5, '#6a5046') + R(0, floorY + 1, 360, 3, '#0006');
  }

  // ---------- symbols (dial wheels, chalk): drawn as strokes in a -10..10 box ----------
  const SYM = {
    circle: 'M0 -8A8 8 0 1 1 -.01 -8Z',
    triangle: 'M0 -9L8.5 7H-8.5Z',
    wave: 'M-10 0C-7 -7 -3 -7 0 0S7 7 10 0',
    square: 'M-7 -7H7V7H-7Z',
    star: 'M0 -9L2.6 -2.8L9 -2.8L3.9 1.2L5.8 8L0 4L-5.8 8L-3.9 1.2L-9 -2.8L-2.6 -2.8Z',
    cross: 'M-7 -7L7 7M7 -7L-7 7',
  };
  const wsym = (name, x, y, s, col, w = 2.4) => (SYM[name] ? sym(name, x, y, s, col, w) : T(x, y, s * 1.25, col, name, 'font-family="Georgia,serif"'));
  const sym = (name, x, y, s, col, w = 2.4) => `<path d="${SYM[name]}" transform="translate(${f(x)} ${f(y)}) scale(${f(s / 20)})" fill="none" stroke="${col}" stroke-width="${f(w * 20 / s)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  // arrows for the cellar lock: up, right, down, left
  const ARROW = { up: 0, right: 90, down: 180, left: 270 };
  const arrow = (dir, x, y, s, fill) => `<path d="M0 -9L8 1H3.5V9H-3.5V1H-8Z" transform="translate(${f(x)} ${f(y)}) rotate(${ARROW[dir]}) scale(${f(s / 20)})" fill="${fill}"/>`;

  // ---------- items, drawn in a 0..48 box; their clues are part of the drawing ----------
  const metal = id => `<linearGradient id="${id}" x2="0" y2="1"><stop offset="0" stop-color="#eef2f6"/><stop offset=".45" stop-color="#8a929c"/><stop offset="1" stop-color="#2a3038"/></linearGradient>`;
  const torchBody = (g, lens) => `<g transform="rotate(-35 24 24)"><rect x="6" y="19" width="28" height="10" rx="3" fill="url(#${g})"/><path d="M12 19v10M16 19v10M20 19v10" stroke="#1a1e24" stroke-opacity=".5"/><rect x="33" y="16" width="9" height="16" rx="3" fill="url(#${g})"/><ellipse cx="42" cy="24" rx="2.2" ry="7" fill="${lens}"/></g>`;
  const keyShape = (col, dark) => `<circle cx="14" cy="24" r="7" fill="none" stroke="${col}" stroke-width="3.6"/><rect x="20" y="22.2" width="20" height="3.6" rx="1.2" fill="${col}"/><rect x="33" y="25" width="3" height="5" fill="${col}"/><rect x="37.5" y="25" width="2.6" height="4" fill="${col}"/><circle cx="14" cy="24" r="7" fill="none" stroke="${dark}" stroke-width=".8" opacity=".6"/>`;
  // a paper tag on the key: whole, or torn down the middle with a jagged edge
  const tag = (digits, torn) => { const w = torn ? 14 : 30, d = torn ? 'M3 30h12l-2 3 2 3-2 3 2 2-2 3H3z' : 'M1 30h30v14H1z'; return `<g transform="rotate(-12 14 30)"><path d="${d}" fill="#f1e6cc"/><text x="${torn ? 9 : 16}" y="37.5" font-size="${torn ? 8.5 : 8}" text-anchor="middle" dominant-baseline="central" font-family="Rubik,system-ui" font-weight="700" fill="#3a2a40" letter-spacing=".5">${digits}</text></g><path d="M10 26l2 4" stroke="#8a6a3a" stroke-width="1"/>`; };
const die = (x, y, w, n, col = '#2a2a2a') => { const q = w / 4, P2 = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[n]; return R(x - w / 2, y - w / 2, w, w, '#f6f2ea', `rx="${w / 5}"`) + P2.map(([a, b]) => C(x + a * q, y + b * q, w / 10, col)).join(''); };
  function flag(k, x, y, w, h) {
    let s = R(x, y, w, h, '#fff');
    if (k === 'red') s = R(x, y, w, h, '#c8202a');
    if (k === 'blue') s = R(x, y, w, h, '#1e4a9a') + R(x + w / 3, y + h / 3, w / 3, h / 3, '#fff');
    if (k === 'cross') s = R(x, y, w, h, '#f2c418') + R(x + w * .4, y, w * .2, h, '#1e4a9a') + R(x, y + h * .4, w, h * .2, '#1e4a9a');
    if (k === 'check') { s = R(x, y, w, h, '#fff'); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) s += R(x + i * w / 4, y + j * h / 3, w / 4, h / 3, '#1a1a1a'); }
    return s + R(x, y, w, h, 'none', 'stroke="#000" stroke-opacity=".35"');
  }
  // a clock face with its two hands; h: hour 0-11, m: minute in fives 0-11
  function clockFace(cx, cy, r, h, m) {
    let s = C(cx, cy, r, '#f4ecd8') + C(cx, cy, r, 'none', 'stroke="#3a2410" stroke-width="' + r * .04 + '"');
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; s += L(cx + r * .82 * Math.sin(a), cy - r * .82 * Math.cos(a), cx + r * .92 * Math.sin(a), cy - r * .92 * Math.cos(a), '#3a2410', r * .05); }
    const ha = (h % 12 + m / 12) * Math.PI / 6, ma = m * Math.PI / 6;
    s += L(cx, cy, cx + r * .5 * Math.sin(ha), cy - r * .5 * Math.cos(ha), '#1a1a1a', r * .09) + L(cx, cy, cx + r * .78 * Math.sin(ma), cy - r * .78 * Math.cos(ma), '#1a1a1a', r * .05) + C(cx, cy, r * .07, '#b68a3a');
    return s;
  }
  const ICON = {
    torch: () => `<defs>${metal('iM1')}</defs>` + torchBody('iM1', '#8a98a8'),
    lit: () => `<defs>${metal('iM2')}<radialGradient id="iB"><stop offset="0" stop-color="#fff6c8"/><stop offset="1" stop-color="#ffd86a" stop-opacity="0"/></radialGradient></defs><circle cx="40" cy="10" r="12" fill="url(#iB)"/>` + torchBody('iM2', '#fff8d0'),
    battery: () => `<g transform="rotate(-30 24 24)"><rect x="8" y="17" width="30" height="14" rx="4" fill="#2b2b2b"/><rect x="8" y="17" width="12" height="14" rx="4" fill="#d08a2a"/><rect x="8" y="17" width="30" height="5" rx="3" fill="#fff" opacity=".18"/><rect x="38" y="21" width="4" height="6" rx="1" fill="#ccc"/></g>`,
    chalk: () => `<rect x="5" y="7" width="38" height="34" rx="3" fill="#3a3046"/><rect x="5" y="7" width="38" height="34" rx="3" fill="#000" filter="url(#fGrain)"/>` + sym('circle', 14, 18, 11, '#f4f1ea', 1.6) + sym('triangle', 33, 18, 11, '#f4f1ea', 1.6) + sym('wave', 24, 32, 13, '#f4f1ea', 1.6),
    screwdriver: () => `<g transform="rotate(-40 24 24)"><rect x="4" y="19" width="18" height="10" rx="4" fill="#e0b83a"/><path d="M8 19v10M12 19v10M16 19v10" stroke="#8a6a1a" stroke-opacity=".5"/><rect x="22" y="22.5" width="18" height="3" fill="#c0c6cc"/><path d="M40 22.5l4 1.5-4 1.5z" fill="#c0c6cc"/></g>`,
    keyTag: () => `<g transform="translate(4 -8)">${keyShape('#d6a94a', '#6a4a10')}</g>` + tag('41', 'right'),
    scrap: () => `<g transform="rotate(8 24 24)"><path d="M14 14h22v20H14l2-3-2-3 2-3-2-3 2-3z" fill="#f1e6cc"/><text x="26" y="24" font-size="11" text-anchor="middle" dominant-baseline="central" font-family="Rubik,system-ui" font-weight="700" fill="#3a2a40">86</text></g>`,
    keyFull: () => `<g transform="translate(4 -8)">${keyShape('#d6a94a', '#6a4a10')}</g>` + tag('4186', null),
    crank: () => `<path d="M10 38V18h22" fill="none" stroke="#c99a3e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="28" y="13" width="12" height="10" rx="2" fill="#8a6420"/><rect x="5" y="34" width="10" height="9" rx="4" fill="#4a2a18"/>`,
    tinyKey: () => `<g transform="translate(24 24) scale(.8) translate(-24 -24)">${keyShape('#e8c86a', '#7a5a20')}</g>`,
    fuse: () => `<g transform="rotate(-30 24 24)"><rect x="12" y="18" width="24" height="12" rx="3" fill="#bfe3ff" opacity=".6"/><rect x="8" y="17" width="7" height="14" rx="1.5" fill="#c0c6cc"/><rect x="33" y="17" width="7" height="14" rx="1.5" fill="#c0c6cc"/><path d="M15 24h18" stroke="#c46a3a" stroke-width="1.2"/></g>`,
    padKey: () => keyShape('#9aa4ae', '#3a4048'),
    can: () => `<path d="M12 20h20v18c0 2-2 3-4 3H16c-2 0-4-1-4-3z" fill="#6a8a6a"/><path d="M32 24l10-8" stroke="#6a8a6a" stroke-width="4" stroke-linecap="round"/><ellipse cx="43" cy="15" rx="3" ry="2" fill="#4a6a4a"/><path d="M14 20c0-10 16-10 16 0" fill="none" stroke="#4a6a4a" stroke-width="3"/>`,
    fullCan: () => `<path d="M12 20h20v18c0 2-2 3-4 3H16c-2 0-4-1-4-3z" fill="#6a8a6a"/><rect x="12" y="20" width="20" height="4" fill="#5ab4e8" opacity=".8"/><path d="M32 24l10-8" stroke="#6a8a6a" stroke-width="4" stroke-linecap="round"/><ellipse cx="43" cy="15" rx="3" ry="2" fill="#4a6a4a"/><circle cx="45" cy="21" r="1.5" fill="#5ab4e8"/><circle cx="43" cy="26" r="1.2" fill="#5ab4e8"/><path d="M14 20c0-10 16-10 16 0" fill="none" stroke="#4a6a4a" stroke-width="3"/>`,
    benchKey: () => `<g transform="translate(24 24) scale(.75) translate(-24 -24) rotate(-30 24 24)">${keyShape('#5a5e64', '#1a1c20')}</g>`,
    trowel: () => `<g transform="rotate(-40 24 24)"><path d="M24 22h18c2 0 3 2 1 3l-8 5H24z" fill="#b8c0c8"/><rect x="18" y="24" width="7" height="3" fill="#8a9098"/><rect x="4" y="22" width="15" height="7" rx="3" fill="#a8582a"/></g>`,
    label: () => `<g transform="rotate(-10 24 24)"><path d="M8 16h30l6 8-6 8H8z" fill="#f4ead2"/><circle cx="38" cy="24" r="2" fill="#8a6a3a"/><text x="22" y="24.5" font-size="11" text-anchor="middle" dominant-baseline="central" font-family="Rubik,system-ui" font-weight="700" fill="#3a5a2a">528</text></g>`,
    gear: () => `<g transform="translate(24 24)">${[...Array(10)].map((_, k) => `<rect x="-3" y="-17" width="6" height="7" fill="#c99a3e" transform="rotate(${k * 36})"/>`).join('')}<circle r="12" fill="#d6a94a"/><circle r="12" fill="none" stroke="#8a6420" stroke-width="1.5"/><circle r="4" fill="#3a2410"/></g>`,
    card: () => `<g transform="rotate(-6 24 24)"><rect x="6" y="6" width="36" height="36" rx="3" fill="#f4ead2"/>${clockFace(24, 24, 14, 4, 4)}</g>`,
    oil: () => `<path d="M12 18h22v20c0 2-1 3-3 3H15c-2 0-3-1-3-3z" fill="#b8302a"/><rect x="12" y="24" width="22" height="8" fill="#f2c418"/><path d="M30 18l6-10h4" fill="none" stroke="#8a9098" stroke-width="3" stroke-linecap="round"/><rect x="16" y="13" width="10" height="5" rx="1" fill="#8a9098"/>`,
    lighter: () => `<rect x="14" y="18" width="20" height="24" rx="3" fill="url(#gGold)"/><rect x="14" y="18" width="20" height="4" fill="#8a6420"/><rect x="22" y="10" width="10" height="9" rx="1" fill="#c0c6cc"/><circle cx="27" cy="14" r="2.4" fill="#5a5e64"/><path d="M18 26v12" stroke="#fff" stroke-opacity=".4" stroke-width="2"/>`,
    poker: () => `<g transform="rotate(-40 24 24)"><rect x="4" y="22.5" width="36" height="3" rx="1.5" fill="#3a3e44"/><path d="M40 21l5 3-5 3z" fill="#3a3e44"/><path d="M34 24l3-6" stroke="#3a3e44" stroke-width="2.4" stroke-linecap="round"/><rect x="2" y="20" width="10" height="8" rx="3" fill="#b68a3a"/></g>`,
    smallKey: () => `<g transform="translate(24 24) scale(.72) translate(-24 -24) rotate(-20 24 24)">${keyShape('#7a7268', '#2a2622')}</g><circle cx="20" cy="30" r="3" fill="#2a2a2a" opacity=".5"/><circle cx="30" cy="20" r="2" fill="#2a2a2a" opacity=".4"/>`,
    lens: () => `<circle cx="19" cy="19" r="12" fill="#bfe0ee" opacity=".45"/><circle cx="19" cy="19" r="12" fill="none" stroke="#c99a3e" stroke-width="3.5"/><path d="M13 14a8 8 0 0 1 7-4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/><path d="M28 28l13 13" stroke="#3a2010" stroke-width="6" stroke-linecap="round"/>`,
    doorKey: () => `<g transform="rotate(25 24 24)">${keyShape('#c8c0b0', '#4a4438')}</g>`,
    pin: () => `<path d="M10 38L38 10" stroke="#d6a94a" stroke-width="2.4" stroke-linecap="round"/><circle cx="38" cy="10" r="4" fill="#e8c86a"/><circle cx="37" cy="9" r="1.4" fill="#fff" opacity=".6"/>`,
    crowbar: () => `<path d="M12 40L34 12c2-3 6-3 8 0" fill="none" stroke="#5a6068" stroke-width="5" stroke-linecap="round"/><path d="M12 40l-4-2" stroke="#5a6068" stroke-width="5" stroke-linecap="round"/><path d="M14 36L33 13" stroke="#9aa4ae" stroke-width="1.2" opacity=".7"/>`,
    atticKey: () => `<g transform="rotate(-25 24 24)">${keyShape('#4a4e54', '#1a1c20')}</g>`,
    recipe: () => `<g transform="rotate(-6 24 24)"><rect x="4" y="9" width="40" height="30" rx="2" fill="#f4ead2"/><path d="M8 15h22" stroke="#8a5a3a" stroke-width="1.6"/>` + ['red', 'yellow', 'green', 'brown'].map((k, i) => C(10 + i * 9.5, 28, 3.6, SPICE[k]) + T(10 + i * 9.5, 35.5, 4.5, '#6a4a3a', i + 1)).join('') + '</g>',
    matches: () => `<g transform="rotate(-18 24 24)"><rect x="8" y="16" width="32" height="18" rx="2" fill="#c8402a"/><rect x="8" y="16" width="32" height="5" fill="#f2d24a"/><rect x="26" y="9" width="2.6" height="14" fill="#e8d0a0"/><ellipse cx="27.3" cy="9" rx="2.4" ry="3" fill="#a0201a"/><rect x="11" y="29" width="26" height="3" fill="#5a2a1a" opacity=".6"/></g>`,
    ice: () => `<rect x="7" y="9" width="34" height="30" rx="6" fill="#bfe6f6" opacity=".85"/><g transform="translate(6 6) scale(.75)" opacity=".75">${keyShape('#d6a94a', '#6a4a10')}</g><rect x="7" y="9" width="34" height="30" rx="6" fill="url(#gGlass)"/><path d="M12 14l8 0M12 18l4 0" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>`,
    brassKey: () => `<g transform="rotate(-20 24 24)">${keyShape('#e0b04a', '#6a4a10')}</g>`,
    knife: () => `<g transform="rotate(-38 24 24)"><path d="M22 21h20c2 0 3 1.5 1 3l-4 3H22z" fill="#d6dce2"/><path d="M22 21h20" stroke="#fff" stroke-width=".8"/><rect x="5" y="20" width="18" height="8" rx="3" fill="#7a4a2a"/><circle cx="10" cy="24" r="1" fill="#d6a94a"/><circle cx="17" cy="24" r="1" fill="#d6a94a"/></g>`,
    magnet: () => `<path d="M10 30c-2-8 4-16 12-18 8-2 16 2 17 10 1 8-5 14-13 15-8 1-14-1-16-7z" fill="#2e2a2c"/><path d="M14 22c3-5 9-7 14-6" stroke="#6a6468" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="20" cy="28" r="1.2" fill="#b8c0c8"/><circle cx="29" cy="24" r="1" fill="#b8c0c8"/><circle cx="26" cy="32" r="1.1" fill="#b8c0c8"/>`,
    film: () => `<rect x="10" y="12" width="18" height="26" rx="3" fill="#1e1e1e"/><rect x="12" y="8" width="14" height="5" rx="1.5" fill="#5a5a5a"/><rect x="10" y="16" width="18" height="7" fill="#e8b020"/><path d="M28 18h12v14H28" fill="#3a2a1a"/><path d="M30 19v2M34 19v2M38 19v2M30 29v2M34 29v2M38 29v2" stroke="#e8d8b0" stroke-width="1.2"/>`,
    bulb: () => `<circle cx="24" cy="20" r="11" fill="#c8202a"/><circle cx="20" cy="16" r="3.5" fill="#ff8a8a" opacity=".7"/><rect x="18" y="29" width="12" height="10" rx="1.5" fill="#b8b8b8"/><path d="M18 32h12M18 35h12" stroke="#777" stroke-width="1"/>`,
    photo: () => `<g transform="rotate(-5 24 24)"><rect x="3" y="9" width="42" height="30" rx="1.5" fill="#f2f2ee"/><rect x="6" y="12" width="36" height="24" fill="#2a2228"/>` + [3, 6, 2].map((n, i) => die(13 + i * 11, 24, 9, n)).join('') + '</g>',
  };
  const icon = id => `<svg viewBox="0 0 48 48" aria-hidden="true">${(ICON[id] || ICON.battery)()}</svg>`;

  // ---------- locks, drawn in their close-up views; every control carries data-pz ----------
  // a brass combination lock with three symbol wheels
  function dial(pz, st, open) {
    let s = shadow(180, 400, 130, 16, .6)
      + P('M96 150c0-60 168-60 168 0v40h-26v-40c0-30-116-30-116 0v40H96z', 'url(#gSteel)', open ? 'transform="translate(0 -46)"' : '')
      + `<rect x="70" y="176" width="220" height="220" rx="26" fill="url(#gBrassBody)"/>`
      + `<rect x="70" y="176" width="220" height="220" rx="26" fill="none" stroke="#5a3e10" stroke-width="2" opacity=".6"/>`
      + `<rect x="84" y="190" width="192" height="40" rx="10" fill="#fff" opacity=".12"/>`;
    for (let k = 0; k < 3; k++) {
      const x = 112 + k * 68, v = st.v[k], prev = (v + pz.syms.length - 1) % pz.syms.length, next = (v + 1) % pz.syms.length;
      s += `<g data-pz="${k}" class="pzk" role="button" aria-label="Wheel ${k + 1}: ${pz.syms[v]}">`
        + `<rect x="${x - 26}" y="232" width="52" height="128" rx="12" fill="#1c1208"/>`
        + `<rect x="${x - 23}" y="236" width="46" height="120" rx="10" fill="url(#gWheel)"/>`
        + wsym(pz.syms[prev], x, 254, 14, '#4a3410', 2) + wsym(pz.syms[v], x, 296, 26, '#2a1a04', 3) + wsym(pz.syms[next], x, 338, 14, '#4a3410', 2)
        + `<rect x="${x - 23}" y="236" width="46" height="120" rx="10" fill="url(#gWheelShade)" pointer-events="none"/>`
        + `<rect x="${x - 26}" y="232" width="52" height="128" fill="transparent"/></g>`;
    }
    s += R(84, 278, 192, 2, '#fff', 'opacity=".25" pointer-events="none"') + R(84, 314, 192, 2, '#000', 'opacity=".25" pointer-events="none"');
    return s;
  }
  // a door keypad: display, 1-9, C 0 OK
  function keypad(pz, st, solved) {
    let s = shadow(180, 452, 120, 14, .6) + `<rect x="80" y="44" width="200" height="400" rx="22" fill="url(#gSteel)"/>`
      + `<rect x="80" y="44" width="200" height="400" rx="22" fill="#000" filter="url(#fGrain)"/>`
      + `<rect x="100" y="66" width="160" height="58" rx="8" fill="#0e1a14"/>`
      + T(180, 96, 32, '#7dffb0', (st.v + '_'.repeat(pz.answer.length)).slice(0, pz.answer.length).split('').join(' '), 'font-family="ui-monospace,Consolas,monospace" letter-spacing="2"')
      + C(250, 140, 5, solved ? '#4dff88' : '#ff4a4a') + glow(250, 140, 22, solved ? 'Green' : 'Red', .9);
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];
    keys.forEach((k, i) => {
      const x = 120 + (i % 3) * 60, y = 190 + Math.floor(i / 3) * 62;
      s += `<g data-pz="${k}" class="pzk" role="button" aria-label="Key ${k}">` + `<rect x="${x - 24}" y="${y - 24}" width="48" height="48" rx="10" fill="#2a2e34"/>`
        + `<rect x="${x - 22}" y="${y - 23}" width="44" height="44" rx="9" fill="url(#gKey)"/>` + T(x, y, k === 'OK' ? 15 : 20, k === 'OK' ? '#7dffb0' : k === 'C' ? '#ffb0a0' : '#e8ecf0', k) + '</g>';
    });
    return s;
  }
  // enamel flower buttons (music box) or arrow buttons (cellar): press them in order
  const FLOWER = {
    rose: (x, y) => [0, 72, 144, 216, 288].map(a => E(x + 9 * Math.cos(a * Math.PI / 180), y + 9 * Math.sin(a * Math.PI / 180), 10, 8, '#c8304a', `transform="rotate(${a} ${x + 9 * Math.cos(a * Math.PI / 180)} ${y + 9 * Math.sin(a * Math.PI / 180)})"`)).join('') + C(x, y, 7, '#8a1a30') + P(`M${x - 4} ${y}a4 4 0 0 1 8 0`, 'none', 'stroke="#e85a70" stroke-width="2"'),
    lily: (x, y) => [0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="${x}" cy="${y - 11}" rx="5" ry="12" fill="#f6f2ea" transform="rotate(${a} ${x} ${y})"/>`).join('') + C(x, y, 4, '#e8a030') + [30, 150, 270].map(a => C(x + 6 * Math.cos(a * Math.PI / 180), y + 6 * Math.sin(a * Math.PI / 180), 1.6, '#a85a10')).join(''),
    tulip: (x, y) => P(`M${x - 12} ${y - 10}c0 16 4 22 12 22s12-6 12-22l-6 6-6-10-6 10z`, '#f07a2a') + P(`M${x - 6} ${y - 4}l6-10 6 10`, 'none', 'stroke="#ffb070" stroke-width="2"'),
    daisy: (x, y) => [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(a => `<ellipse cx="${x}" cy="${y - 10}" rx="3" ry="8" fill="#fffdf4" transform="rotate(${a} ${x} ${y})"/>`).join('') + C(x, y, 6, '#f2c418'),
  };
  const SPICE = { red: '#b8321e', yellow: '#e0a820', green: '#5a7a2a', brown: '#6a3a1a' };
  function spiceJar(x, y, col, pressed) {
    const d = pressed ? 6 : 0;
    return shadow(x, y + 62, 26, 6, .6) + `<g transform="translate(0 ${d})">`
      + R(x - 24, y - 50, 48, 104, '#d8e2e4', 'rx="10" opacity=".35"') + R(x - 21, y - 8, 42, 58, col, 'rx="8"') + R(x - 21, y - 8, 42, 58, '#000', 'rx="8" filter="url(#fGrain)"')
      + R(x - 24, y - 50, 48, 104, 'url(#gGlass)', 'rx="10"') + R(x - 16, y - 44, 6, 86, '#fff', 'rx="3" opacity=".22"')
      + R(x - 26, y - 66, 52, 18, 'url(#gGold)', 'rx="4"') + R(x - 26, y - 58, 52, 2, '#5a3e10', 'opacity=".5"') + '</g>';
  }
  const POINT = { N: [180, 150], E: [290, 260], S: [180, 370], W: [70, 260] };
  function order(pz, st, kind, solved) {
    let s = '';
    if (kind === 'spice') {
      pz.answer.forEach((_, i) => { const x = 180 + (i - 1.5) * 30, on = solved || i < st.v.length; s += C(x, 96, 7, on ? '#ffe08a' : '#2a1c10', 'stroke="#000" stroke-opacity=".5"') + (on ? glow(x, 96, 20, 'Warm', .9) : ''); });
      pz.keys.forEach((k, i) => { const x = 72 + i * 72, y = 230; s += `<g data-pz="${k}" class="pzk" role="button" aria-label="${k} spice">` + spiceJar(x, y, SPICE[k], solved || st.v.includes(k)) + R(x - 32, y - 70, 64, 140, 'transparent') + '</g>'; });
      return s;
    }
    if (kind === 'flag') {
      pz.answer.forEach((_, i) => { const x = 180 + (i - 1.5) * 30, on = solved || i < st.v.length; s += C(x, 440, 7, on ? '#ffe08a' : '#2a1c10', 'stroke="#000" stroke-opacity=".5"') + (on ? glow(x, 440, 20, 'Warm', .9) : ''); });
      pz.keys.forEach((k, i) => { const x = i % 2 ? 196 : 40, y = i < 2 ? 90 : 250, up = solved || st.v.includes(k);
        s += `<g data-pz="${k}" class="pzk" role="button" aria-label="${k} flag">` + R(x, y, 124, 140, '#2a2e34', 'rx="12"') + R(x + 16, y + 10, 4, 124, '#8a9098') + flag(k, x + 20, up ? y + 14 : y + 54, 88, 60) + (up ? C(x + 110, y + 124, 5, '#4dff88') : '') + R(x, y, 124, 140, 'transparent') + '</g>'; });
      return s;
    }
    if (kind === 'book') {
      // loose books on a shelf, each with a gilt letter on its spine; a pressed book sinks in
      const cols = ['#5a1e22', '#1e3a2a', '#22304e', '#4a3418'];
      pz.answer.forEach((_, i) => { const x = 180 + (i - 1.5) * 30, on = solved || i < st.v.length; s += C(x, 96, 7, on ? '#ffe08a' : '#2a1c10', 'stroke="#000" stroke-opacity=".5"') + (on ? glow(x, 96, 20, 'Warm', .9) : ''); });
      pz.keys.forEach((k, i) => {
        const x = 78 + i * 68, pressed = solved || st.v.includes(k), y = pressed ? 156 : 140;
        s += `<g data-pz="${k}" class="pzk" role="button" aria-label="Book ${k}">` + R(x - 28, y, 56, 236, cols[i], 'rx="4"') + R(x - 28, y, 56, 236, '#000', 'rx="4" filter="url(#fGrain)"')
          + R(x - 28, y, 10, 236, '#fff', 'opacity=".08"') + R(x + 18, y, 10, 236, '#000', 'opacity=".25"')
          + [y + 24, y + 210].map(yy => R(x - 28, yy, 56, 5, 'url(#gGold)')).join('')
          + R(x - 18, y + 84, 36, 46, 'none', 'stroke="#d6a94a" stroke-width="1.5" rx="3"') + T(x, y + 108, 28, '#f3d68a', k, 'font-family="Georgia,serif"')
          + R(x - 30, 130, 60, 256, 'transparent') + '</g>';
      });
      return s;
    }
    if (kind === 'compass') {
      s += C(180, 260, 150, 'url(#gBrassRim)') + C(180, 260, 136, '#1c2a32') + C(180, 260, 136, 'url(#gDome)', 'opacity=".35"');
      for (let a = 0; a < 360; a += 15) s += L(180 + 128 * Math.cos(a * Math.PI / 180), 260 + 128 * Math.sin(a * Math.PI / 180), 180 + (a % 45 ? 120 : 112) * Math.cos(a * Math.PI / 180), 260 + (a % 45 ? 120 : 112) * Math.sin(a * Math.PI / 180), '#d6a94a', a % 45 ? 1 : 2);
      pz.answer.forEach((_, i) => { const x = 180 + (i - 1.5) * 30, on = solved || i < st.v.length; s += C(x, 446, 7, on ? '#ffe08a' : '#2a1c10', 'stroke="#000" stroke-opacity=".5"') + (on ? glow(x, 446, 20, 'Warm', .9) : ''); });
      pz.keys.forEach(k => { const [x, y] = POINT[k]; s += `<g data-pz="${k}" class="pzk" role="button" aria-label="Point ${k}">` + shadow(x, y + 5, 34, 30, .5) + C(x, y, 36, 'url(#gBrassRim)') + C(x, y, 29, '#e8dcc0') + C(x, y, 29, 'url(#gDome)', 'opacity=".45"') + T(x, y + 1, 30, '#3a2410', k, 'font-family="Georgia,serif"') + C(x, y, 36, 'transparent') + '</g>'; });
      return s;
    }
    const n = pz.answer.length, cells = kind === 'flower' ? [[120, 200], [240, 200], [120, 320], [240, 320]] : [[180, 170], [270, 260], [180, 350], [90, 260]];
    // progress lamps: how many presses so far
    for (let i = 0; i < n; i++) { const x = 180 + (i - (n - 1) / 2) * 30, on = solved || i < st.v.length; s += C(x, kind === 'flower' ? 110 : 440, 7, on ? '#ffe08a' : '#2a1c10', 'stroke="#000" stroke-opacity=".5"') + (on ? glow(x, kind === 'flower' ? 110 : 440, 20, 'Warm', .9) : ''); }
    pz.keys.forEach((k, i) => {
      const [x, y] = cells[i];
      s += `<g data-pz="${k}" class="pzk" role="button" aria-label="${k}">` + shadow(x, y + 6, 44, 40, .5)
        + C(x, y, 46, 'url(#gBrassRim)') + C(x, y, 38, kind === 'flower' ? '#1f3a5a' : '#3a3e44')
        + C(x, y, 38, 'url(#gDome)', 'opacity=".55"')
        + (kind === 'flower' ? FLOWER[k](x, y) : arrow(k, x, y, 40, '#e8ecf0'))
        + C(x, y, 46, 'transparent') + '</g>';
    });
    return s;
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
    <radialGradient id="gGlowWhite"><stop offset="0" stop-color="#fff8e8" stop-opacity=".8"/><stop offset=".4" stop-color="#ffe8c0" stop-opacity=".25"/><stop offset="1" stop-color="#ffe0b0" stop-opacity="0"/></radialGradient>
    <radialGradient id="gGlowRed"><stop offset="0" stop-color="#ff4a4a" stop-opacity=".8"/><stop offset="1" stop-color="#ff2a2a" stop-opacity="0"/></radialGradient>
    <radialGradient id="gGlowGreen"><stop offset="0" stop-color="#4dff88" stop-opacity=".8"/><stop offset="1" stop-color="#2aff6a" stop-opacity="0"/></radialGradient>
    <radialGradient id="gGlowBeam"><stop offset="0" stop-color="#fff4d8" stop-opacity=".25"/><stop offset="1" stop-color="#fff4d8" stop-opacity="0"/></radialGradient>
    <radialGradient id="gVig" cx=".5" cy=".5" r=".72"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>
    <radialGradient id="gBeamHole"><stop offset="0" stop-color="#000"/><stop offset=".55" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient>
    <radialGradient id="gBeamIn"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
    <filter id="fGrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .14 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <filter id="fWood" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .32" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 .12  0 0 0 0 .06  0 0 0 0 .02  0 0 0 .5 -.05"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in2="SourceGraphic" mode="multiply"/></filter>
    <filter id="fWoodV" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".3 .014" numOctaves="3" seed="3"/><feColorMatrix values="0 0 0 0 .12  0 0 0 0 .06  0 0 0 0 .02  0 0 0 .5 -.05"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in2="SourceGraphic" mode="multiply"/></filter>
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
    <clipPath id="cFloor330"><rect y="330" width="360" height="150"/></clipPath>`;

  return { f, R, P, C, E, L, T, G, shadow, glow, vignette, grain, boards, room, sym, arrow, icon, dial, keypad, order, FLOWER, SPICE, die, flag, clockFace, DEFS };
})();
globalThis.Art = Art;
