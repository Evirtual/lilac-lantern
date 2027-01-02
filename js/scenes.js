// Lilac Lantern: the pictures of every view, level by level. SVG text only, no DOM.
// Each view is a function of the run (what is done, what is lit) and returns its 360 x 640 picture.
// Tall on purpose: a phone shows all of it; a short or wide screen crops ceiling and floor, never what you tap.
// st: { run, L, beam: a light is on screen in the dark, thumb, pz: lock state }
const Scenes = (() => {
  const { W, H, R, P, C, E, L: Ln, T, shine, shadow, glow, vignette, grain, room, wheels, pad, readout, progress, moon, clockFace, flame, boards } = Art;   // flame: the inn's candles
  const done = (st, id) => !!st.run.done[id];
  const lockOf = (st, id) => st.L.steps.find(s => s.id === id);
  // a wheel lock's windows drawn small, as its room shows it: each window shows what its wheel is set to, as close up
  // an order lock seen in the room: the same lights as close up, smaller, lit as far as you have pressed
  const roomDots = (st, id, cx, y, k) => { const pz = lockOf(st, id).pz, n = pz.answer.length, solved = !!st.run.done[id], got = solved ? n : (st.run.pz[id]?.v || []).length;
    return `<g transform="translate(${cx} ${y}) scale(${k}) translate(${-cx} ${-y})">` + progress(n, got, solved, cx, y) + '</g>'; };
  const lockWindows = (st, id, xs, y, w, h, size) => { const pz = lockOf(st, id).pz, v = st.run.done[id] ? pz.answer : (st.run.pz[id]?.v || pz.start);
    return xs.map((x, i) => R(x - w / 2, y, w, h, '#2a1a04', `rx="${w / 7}"`) + R(x - w / 2 + w * .1, y + h * .06, w * .8, h * .88, '#e8d8a8', `rx="${w / 10}"`)
      + T(x, y + h / 2, size, '#2a1a04', pz.syms ? pz.syms[v[i]] : v[i], 'font-family="Georgia,serif" font-weight="700"')).join(''); };
  const item = (id, x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s}) translate(-24 -24)">` + Art.icon(id).replace(/<\/?svg[^>]*>/g, '') + '</g>';
  // a thing put into a hole: its tip (Art.tip) set on the hole's point, so the two can't drift apart
  const seat = (id, [x, y], s = 1, rot = 0) => { const [tx, ty] = Art.tip(id); return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s}) translate(${-tx} ${-ty})">` + Art.icon(id).replace(/<\/?svg[^>]*>/g, '') + '</g>'; };
  // a key in its lock: where it meets the hole at this point, its bit inside, out of sight (cut off where it goes in), as the
  // app lands it. Something with no bit is seated by its tip
  const seatIn = (id, [x, y], s = 1, rot = 0) => {
    const k = Art.inset(id); if (!k) return seat(id, [x, y], s, rot);
    const r = rot * Math.PI / 180, u = [k.u[0] * Math.cos(r) - k.u[1] * Math.sin(r), k.u[0] * Math.sin(r) + k.u[1] * Math.cos(r)], a = Math.atan2(u[1], u[0]) * 180 / Math.PI, n = `kin-${id}-${Math.round(x)}-${Math.round(y)}`;
    return `<clipPath id="${n}" clipPathUnits="userSpaceOnUse"><rect x="-400" y="-400" width="400" height="800" transform="translate(${x} ${y}) rotate(${a.toFixed(2)})"/></clipPath>`
      + `<g clip-path="url(#${n})">` + seat(id, [x + u[0] * k.b * s, y + u[1] * k.b * s], s, rot) + '</g>';
  };
  // Where a used thing goes in: the hole's point in its view, and the scale and angle it is drawn at there once it is in (no
  // scale: as big as the spot makes it). The room draws the hole and what stays in it from here, and the app flies the thing
  // to it, held by its tip, so it comes to rest as big and at the angle the room then draws it
  const SCOPE = [200, 295, -134], KNOB = [-58, 23], scopePt = ([x, y]) => { const a = SCOPE[2] * Math.PI / 180; return [+(SCOPE[0] + x * Math.cos(a) - y * Math.sin(a)).toFixed(2), +(SCOPE[1] + x * Math.sin(a) + y * Math.cos(a)).toFixed(2)]; };
  // the star socket is cut to the star key's working end as it goes in (a box's last key flies at keyScale, below): its star
  // (art.js SK, radius 8.6 and 3.8 in its drawing) at this scale, on the box's back face. Measured on screen at four sizes
  // (31 Dec): as wide as the key's star, the same way up; a little shorter, as the face is seen from above
  const STAR_S = .93;
  const HOLE = {
    inn: { wind: { at: [170, 203], s: .62, rot: 280 } },   // the clock's winding hole, low on the left of the face; the key rests bow to the left, clear of the hands, and turns in from below
    train: { cupboard: { at: [180, 404], s: .42, key: true }, vent: { at: [32, 110], s: .6 } },   // the keyhole on the cupboard doors (a small key for a small lock, left in it); the screwdriver to the vent's first screw
    post: { drawer: { at: [116, 379], s: .4, key: true } },   // the drawer's little lock; the key stays in it as the drawer comes out
    compass: { plate: { at: [180, 332], s: 1 }, out: { at: [180, 392], key: true } },   // the wide screw in the middle of the plate
    theatre: { cover: { at: [175, 254], s: .36, key: true } },   // the padlock's keyhole on the cover
    observatory: { dome: { at: [68, 294], s: 1.2, rot: 0 }, focus: { at: scopePt(KNOB), s: .5625 } },   // the dome wheel's hub; the knob's stub on the telescope
    musicbox: { wind: { at: [180, 417], s: 1.6 }, out: { at: [180, 426], key: true } },
    // the boxes' last locks: the key goes into the keyhole drawn there, and stays in it as the door or lid opens
    moonbox: { out: { at: [180, 404], key: true } }, hive: { out: { at: [180, 328], key: true } },   // the square winding hole on the side
    darkroom: { bulb: { at: [292, 156], s: .85, rot: 180 } },   // the safelight's empty socket: the bulb hangs from it, cap up
  };
  const hole = (L, id) => (HOLE[L.id] || {})[id];
  // where the app lands a used thing: [x, y, size, angle] in the view's units. A turn ends at 0.8 of the size it lands at, so it
  // lands at the drawn size over 0.8; a crank's turn ends a quarter on, so it lands a quarter back. A key turns a quarter and
  // back (unlocked, let go), so it lands as it then hangs. No angle: the room draws nothing there after
  function useAt(L, id) {
    const h = hole(L, id); if (!h) return null;
    // a key left in its lock: it lands lined up with the slot, shaft up, as it hangs there (the room draws it hanging, where its lock now is)
    if (h.key) { const sp = L.steps.find(s => s.id === id), s = h.s || keyScale(L, Engine.spot(L, sp.spot)); return [h.at[0], h.at[1], 48 * s / .8, keyHang(sp.item)]; }
    const st = L.steps.find(s => s.id === id), turn = !st.act || st.act === 'turn', crank = turn && !/key/i.test(st.item || '');
    return [h.at[0], h.at[1], h.s ? 48 * h.s / (turn ? .8 : 1) : null, h.rot == null ? null : h.rot - (crank ? 90 : 0)];
  }
  // A key left turned in its lock: its bit in the hole, hanging straight down from it, bow below, as a key hangs in a door. As big
  // as a key for that lock: about the size the spot gives a thing, less a quarter (it lay across knobs and handles when bigger)
  const KEY_K = .6;
  const keyScale = (L, sp) => Math.max(36, Math.min(104, Math.min(sp.hit[2], sp.hit[3]) * .9 * 1.35)) * KEY_K / 48;
  const keyHang = id => -90 - Art.tilt(id);
  // a real keyhole, cut through the plate and sized to the bit of a key of the size the room draws in it: the round for the
  // shaft (at x, y, where the key goes in), the slot under it for the bit, its far wall lit, its near wall in shadow
  const keyhole = (x, y, k = 1) => { const r = 3.2 * k, d = `M${x - 1.6 * k} ${y}l${-1.6 * k} ${8 * k}h${6.4 * k}l${-1.6 * k} ${-8 * k}z`;
    return C(x, y - .8 * k, r, '#3a2608') + P(d, '#3a2608', `transform="translate(0 ${-.8 * k})"`) + C(x, y, r, '#05040a') + P(d, '#05040a') + P(`M${x - 3.6 * k} ${y + 8.4 * k}h${7.2 * k}`, 'none', `stroke="#fff" stroke-opacity=".35" stroke-width="${.8 * k}"`); };
  // a motif engraved into brass: a cut line with the light catching its lower edge
  const engrave = (d, w = 1.4) => P(d, 'none', `stroke="#fff" stroke-opacity=".3" stroke-width="${w + .2}" stroke-linecap="round" stroke-linejoin="round" transform="translate(.5 .7)"`) + P(d, 'none', `stroke="#3a2608" stroke-opacity=".8" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`);   // the turn that sets a key's shaft pointing up from its bow
  // a box's key in its gold lock plate: a dark edge and a shadow cast on the plate, so it reads as a key. Its metal stays what it
  // is on the shelf, in the hand and in the lock (KEY_TINT: the same from the moment it leaves the shelf, app.js useFx; a key
  // does not change metal on the way)
  const KEY_TINT = "";
  const KEY_ON_PLATE = KEY_TINT + 'drop-shadow(0 0 .8px #170b00) drop-shadow(0 0 .8px #170b00) drop-shadow(2.2px 3.2px 1px rgba(8,4,0,.85))';
  // the star key's end is a star, as its hole is, so it is not cut off at the hole as a bit is: the star is seen whole in the hole,
  // a little in and in its shadow, the shaft coming out from under it. s: as in the lock; f: from 0, as it lands (larger, in front of
  // the hole), to 1, in; roll: degrees turned round its shaft. Only the star and its hole turn in front; the bow narrows, seen edge
  // on, and the round shaft keeps its width
  const starKeyIn = (x, y, s, f = 1, roll = 0) => {
    const art = Art.icon('starKey').replace(/<\/?svg[^>]*>/g, '').replace(/^\s*<g transform="rotate\(-30 24 24\)">/, '').replace(/<\/g>\s*$/, ''), HX = 38.6, land = s / .8, z = land + (s - land) * f, id = 'sk' + Math.round(f * 100) + '-' + Math.round(roll * 10);
    const at = (X, zz, c, inner, flt) => `<g transform="translate(${x} ${y}) rotate(-90) scale(${+zz.toFixed(4)} ${+(zz * c).toFixed(4)}) translate(${-X.toFixed(3)} -24)"${flt ? ` style="filter:${flt}"` : ''}>${inner}</g>`;
    const pts = Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, r = i % 2 ? 3.8 : 8.6; return (HX + r * Math.cos(a)).toFixed(2) + ' ' + (24 + r * Math.sin(a)).toFixed(2); }), star = 'M' + pts.join('L') + 'z', turned = `transform="rotate(${+roll.toFixed(1)} ${HX} 24)"`;
    const X = HX + (30.2 - HX) * f, end = X - 3.465, cut = (n, yy, h) => `<clipPath id="${id + n}"><rect x="-10" y="${yy}" width="${(end + 10).toFixed(2)}" height="${h}"/></clipPath>`, c = Math.max(.18, Math.abs(Math.cos(roll * Math.PI / 180)));
    return (roll ? C(x, y, 12, 'url(#gGold)') + C(x, y, 12, '#2a1a04', 'opacity=".35"') + at(HX, land, 1, `<path ${turned} d="${star}" fill="#05060e"/>`) : '')
      + `<g style="filter:${KEY_ON_PLATE}">` + at(X, z, c, cut('k', -20, 90) + `<g clip-path="url(#${id}k)">${art}</g>`) + (c < 1 ? at(X, z, 1, cut('s', 20.45, 7.1) + `<g clip-path="url(#${id}s)">${art}</g>`) : '') + '</g>'
      + at(HX, land * (1 - .1 * f), 1, `<g ${turned}><clipPath id="${id}p"><path d="${star}"/></clipPath><g clip-path="url(#${id}p)">${art}</g><path d="${star}" fill="#05060e" opacity="${(.34 * f).toFixed(3)}"/><path d="${star}" fill="none" stroke="#2a1a04" stroke-width=".7" stroke-linejoin="round"/></g>`);
  };
  const starScale = L => +keyScale(L, Engine.spot(L, L.steps.find(s => s.id === 'out').spot)).toFixed(3);
  const keyIn = (L, x, y) => { if (L.id === 'starbox') return starKeyIn(x, y, starScale(L)); const s = L.steps.find(s => s.id === 'out'), k = seatIn(s.item, [x, y], +keyScale(L, Engine.spot(L, s.spot)).toFixed(3), keyHang(s.item)); return L.type === 'boxes' ? `<g style="filter:${KEY_ON_PLATE}">${k}</g>` : k; };
  const rug = (y, col = '#5a2228', edge = '#d6a94a') => P(`M50 ${y}h260l40 ${H - y}H10z`, col, 'filter="url(#fCloth)"') + P(`M62 ${y + 10}h236l30 ${H - y - 14}H32z`, 'none', `stroke="${edge}" stroke-opacity=".45" stroke-width="2"`);

  // ------------------------------------------------------------------ THE LANTERN INN
  // the brass push-button lock, and the keyhole plate under it; the bolt shows until it is drawn back
  // twelve buttons as in its close-up; once it lets you in, its little window shows green
  const innLock = (bolt, st) => { let s = R(198, 224, 44, 56, 'url(#gBrassBody)', 'rx="6"') + R(204, 230, 32, 10, '#1a1208', 'rx="2"') + (bolt ? R(206, 232, 28, 6, '#4dff88', 'rx="1" opacity=".8"') : '')
      + readout(220, 235, 6.4, bolt ? '#0a2a14' : '#c8f0d0', bolt ? lockOf(st, 'latch').pz.answer : st.run.pz.latch?.v || '', lockOf(st, 'latch').pz.answer, 'font-family="Georgia,serif"');   // as close up: what is typed, then the code
    for (let i = 0; i < 12; i++) s += C(209 + (i % 3) * 11, 246 + Math.floor(i / 3) * 8.6, 2.7, '#efe6d0');
    if (!bolt) s += R(240, 238, 12, 6, '#8a9098');
    return s + R(208, 294, 36, 52, 'url(#gGold)', 'rx="6"') + E(226, 310, 9, 9, 'url(#gBrassRim)') + C(226, 330, 3.4, '#1a0c04') + P('M224 330h4l1.4 9h-6.8z', '#1a0c04'); };
  // a wall sconce with a lit candle: the room's own light
  const sconce = (x, y) => R(x - 7, y + 4, 14, 26, '#6a4a14', 'rx="3"') + R(x - 7, y + 4, 14, 26, 'none', 'rx="3" stroke="#3a2408" stroke-width="1"') + C(x, y + 8, 1.4, '#3a2408') + C(x, y + 26, 1.4, '#3a2408') + R(x - 3, y, 6, 26, 'url(#gGold)', 'rx="2"') + E(x, y + 26, 12, 4, 'url(#gGold)') + R(x - 5, y - 22, 10, 22, '#f2e8d0', 'rx="2"') + flame(x, y - 28, 1.2) + glow(x, y - 26, 60, 'Candle', 1);
  // the tea caddy, shut or with its lid up and the clock key inside: the one drawing for the room and the close-up
  // a coat's two sleeves as it hangs: from each shoulder [l, r] at y down its side to a cuff at cy, a shade darker than the
  // body (they lie over it, in its shadow), a seam, the cuff band, the dark of the opening
  // a coat hanging from a peg or a loop, body and sleeves one piece of cloth (one shape: one light, one weave). A sleeve is sewn
  // on at the shoulder seam on the coat's outer edge, rounds over the shoulder with no point or gap, and hangs down the side, most
  // of it behind the front, a little outside it; soft folds, a crease at the elbow, the cuff open at the bottom.
  // cx: the middle; s: the shoulder line; sw: half the width there; hw: half the width at the hem (y b); k: how the sides run
  // (over 1: a narrow chest flaring to the hem; under 1: steep from a loop); ts: where down the side a sleeve is sewn (0: the
  // shoulder); sl: a sleeve's width; tc: where its cuff is (of the way down)
  const coat = (cx, s, sw, hw, b, { fill = 'url(#gCoat)', ink = '#141a26', fx = 'filter="url(#fCloth)"', k = 1.5, sl = 14, tc = .6, ts = 0, nk = 6 } = {}) => {
    const f1 = n => +n.toFixed(1), at = t => sw + (hw - sw) * Math.pow(Math.max(0, t), k), yAt = t => s + 8 + (b - s - 8) * t, pts = q => q.map(p => p.join(' ')).join('L');
    const edge = (d, t0 = 0, t1 = 1, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const t = t0 + (t1 - t0) * i / n; return [f1(cx + d * at(t)), f1(yAt(t))]; });
    const body = `M${cx - nk} ${s - 2}L` + pts(edge(-1)) + 'L' + pts(edge(1).reverse()) + `L${cx + nk} ${s - 2}Q${cx} ${s + 3} ${cx - nk} ${s - 2}Z`;
    let sl2 = '', over = '';
    for (const d of [-1, 1]) {
      const M = 12, out = [], inn = [];
      for (let i = 0; i <= M; i++) { const t = ts + (tc - ts) * i / M, e = at(t), cap = Math.sin(Math.min(1, i / 3) * Math.PI / 2);   // the round shoulder: out to full width in the first steps
        out.push([f1(cx + d * (e + sl * .62 * cap)), f1(yAt(t))]); inn.push([f1(cx + d * (e - sl * .38 * cap)), f1(yAt(t))]); }
      const top = [f1(cx + d * at(ts)), f1(yAt(ts) - 2)], ring = [top, ...out, ...inn.reverse()];
      sl2 += 'M' + pts(d < 0 ? ring : ring.reverse()) + 'Z';   // wound the same way as the body, so the one shape has no holes
      const seen = 'M' + pts([top, ...out, ...edge(d, ts, tc, 12).reverse()]) + 'Z', e1 = at(tc), yc = yAt(tc), tm = (ts + tc) / 2, em = at(tm), ym = yAt(tm);
      over += P(seen, '#000', `opacity="${d < 0 ? .1 : .22}"`) + P(seen, 'none', `stroke="${ink}" stroke-opacity=".55" stroke-width="1.2" stroke-linejoin="round"`)
        + P(`M${f1(cx + d * (at(ts + .12) + sl * .3))} ${f1(yAt(ts + .12))}Q${f1(cx + d * (em + sl * .36))} ${f1(ym)} ${f1(cx + d * (e1 + sl * .28))} ${f1(yc - 8)}`, 'none', `stroke="${ink}" stroke-opacity=".3" stroke-width="1"`)
        + P(`M${f1(cx + d * em)} ${f1(ym - 2)}q${f1(d * sl * .3)} 5 ${f1(d * sl * .58)} 2`, 'none', `stroke="${ink}" stroke-opacity=".4" stroke-width="1.1" stroke-linecap="round"`)
        + Ln(f1(cx + d * e1), f1(yc - 6), f1(cx + d * (e1 + sl * .6)), f1(yc - 6), ink, 1.8, 'stroke-opacity=".7"') + E(f1(cx + d * (e1 + sl * .24)), f1(yc), f1(sl * .4), 1.8, '#07080c');
    }
    const shade = 'M' + pts(edge(1)) + 'L' + pts(edge(1).map(([x, y]) => [f1(cx + (x - cx) * .4), y]).reverse()) + 'Z';
    return P(body + sl2, fill, fx) + P(shade, '#000', 'opacity=".16"') + over; };
  // the tea caddy, a tin seen from the front and a little from above; its top's back edge runs x 70..290 at y 186, its front
  // edge x 66..294 at y 214. The lid is hinged on that back edge and closes flush with the tin. Shut: it lies on the top,
  // its top face and its thin front showing. Open: it stands on the same back edge, corner on corner (its sides go on up the
  // tin's own edges), leaning far back so it ends below Step back and the clock (y 154; they reach y 149 on a small
  // phone): its inside towards you, a rim round it. In front of it the opening, darker going down, its side walls and thin
  // edge; the key stands in it, the tin's front drawn after it hides its foot
  const caddyTin = st => { const open = done(st, 'caddy'); let s = '';
    if (open) {
      s += '<defs><linearGradient id="gCadIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34523f"/><stop offset=".55" stop-color="#0c1810"/><stop offset="1" stop-color="#030604"/></linearGradient>'
        + '<linearGradient id="gCadSide" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22382a"/><stop offset="1" stop-color="#020403"/></linearGradient>'
        + '<linearGradient id="gCadLid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e3a2a"/><stop offset="1" stop-color="#0e2018"/></linearGradient></defs>';
      s += '<g data-mv="caddyLid">' + P('M70 186L75 154H285L290 186Z', '#2a4a36') + P('M76 184L80 159H280L284 184Z', 'url(#gCadLid)')
        + P('M75 154H285L284.4 158H75.6Z', 'url(#gGold)') + P('M285 154L290 186', 'none', 'stroke="#4a6a56" stroke-width="1.6"') + P('M75 154L70 186', 'none', 'stroke="#1a3024" stroke-width="1.6"')
        + R(94, 183, 18, 6, 'url(#gGold)', 'rx="1.5"') + R(248, 183, 18, 6, 'url(#gGold)', 'rx="1.5"') + '</g>';
      s += P('M70 186H290L294 214H66Z', 'url(#gCadIn)') + P('M70 186L66 214H84L84 186Z', 'url(#gCadSide)') + P('M290 186L294 214H276L276 186Z', 'url(#gCadSide)')
        + P('M66 214L70 186H290L294 214', 'none', 'stroke="#6a8a76" stroke-width="1.6" stroke-linejoin="round"');
      if (!done(st, 'winder')) s += item('winder', 180, 196, 1.3, 110);   // standing in the tin, its bow over the rim
    }
    s += R(66, 214, 228, 290, '#1e3a2a', 'rx="8"') + R(66, 214, 228, 290, '#000', 'rx="8" filter="url(#fGrain)"') + R(66, 214, 228, 12, 'url(#gGold)')
      + R(66, 492, 228, 12, 'url(#gGold)') + R(80, 236, 200, 250, 'none', 'rx="6" stroke="#d6a94a" stroke-opacity=".5" stroke-width="2"');
    if (!open) s += '<g data-mv="caddyShut">' + P('M70 176H290L294 202H66Z', '#3e5e4a') + P('M70 176H290', 'none', 'stroke="#6a8a76" stroke-width="1.6"')
      + R(66, 202, 228, 12, '#2a4a36') + R(66, 202, 228, 2, '#4a6a56') + R(94, 181, 18, 5, 'url(#gGold)', 'rx="1.5"') + R(248, 181, 18, 5, 'url(#gGold)', 'rx="1.5"') + '</g>';
    return s + R(96, 262, 168, 156, 'url(#gBrassBody)', 'rx="14"') + R(96, 262, 168, 156, 'none', 'rx="14" stroke="#5a3e10" stroke-width="2"'); };
  const sconceOut = (x, y) => R(x - 7, y + 4, 14, 26, '#6a4a14', 'rx="3"') + R(x - 7, y + 4, 14, 26, 'none', 'rx="3" stroke="#3a2408" stroke-width="1"') + C(x, y + 8, 1.4, '#3a2408') + C(x, y + 26, 1.4, '#3a2408') + R(x - 3, y, 6, 26, 'url(#gGold)', 'rx="2"') + E(x, y + 26, 12, 4, 'url(#gGold)') + E(x, y - 1, 8, 3, '#efe4c8') + P(`M${x - 7} ${y - 1}c0 5 2 9 3 12M${x + 6} ${y}c1 4 0 7-1 9`, 'none', 'stroke="#efe4c8" stroke-width="2.4" stroke-linecap="round"') + Ln(x, y - 2, x, y - 6, '#1a1208', 1.2);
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
      // the candle you held to it is left on the sill, still lit; the letters show in the lower panes, in its light
      if (lit) s += '<g data-mv="owl">' + glow(150, 290, 100, 'Candle', .85) + '<g filter="url(#fChalk)">' + [['O', 109], ['W', 130], ['L', 151]].map(([c, x]) => T(x, 262, 22, '#fff8e0', c, 'font-family="Georgia,serif" opacity=".85"')).join('') + '</g></g>';
      if (lit) s += '<g data-mv="candleDown">' + shadow(150, 331, 16, 3, .5) + item('candle', 150, 310, 1) + '</g>';
      // curtains on a brass rod
      s += R(54, 110, 226, 5, 'url(#gGold)', 'rx="2"') + C(54, 112, 5, 'url(#gGold)') + C(280, 112, 5, 'url(#gGold)')
        + P('M58 114h34c-4 70 6 150-2 236H52c8-86-2-166 6-236z', 'url(#gCurt)', 'filter="url(#fCloth)"')
        + P('M242 114h34c6 70-4 150 4 236h-40c-6-86 4-166 2-236z', 'url(#gCurt)', 'filter="url(#fCloth)"');
      // the window seat: lid, panelled front
      s += shadow(146, 470, 110, 10, .6) + P('M48 376h188l8 28H40z', 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(40, 404, 204, 64, 'url(#gWood)', 'filter="url(#fWoodV)"')
        + [52, 116, 180].map(x => R(x, 414, 52, 44, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"')).join('') + R(40, 404, 204, 3, '#0006');
      if (!done(st, 'cushion')) s += P('M56 352c0-8 6-12 14-12h158c8 0 14 4 14 12v20c0 6-4 8-10 8H66c-6 0-10-2-10-8z', 'url(#gQuilt)', 'filter="url(#fCloth)"')
        + [100, 150, 200].map(x => C(x, 360, 2.4, '#2a1838')).join('') + P('M62 374h176', 'none', 'stroke="#2a1838" stroke-opacity=".6" stroke-width="3"');
      else if (!done(st, 'matches')) s += shadow(162, 397, 22, 2.6, .45) + P('M144 395.6l34-3v4.4l-34 3z', '#8a2a1a') + P('M146 393.8l30-2.6', 'none', 'stroke="#4a1a10" stroke-width="1.4"') + P('M140 386.4l34-3 4 9.2-34 3z', '#c8402a') + P('M150 385.5l8-.7 4 9.2-8 .7z', '#f2d24a') + P('M141 386.3l33-2.9', 'none', 'stroke="#fff" stroke-opacity=".3"') + P('M182 394.6l12-2.4', 'none', 'stroke="#e8d0a0" stroke-width="1.6" stroke-linecap="round"') + E(194.6, 392, 1.8, 1.3, '#a0201a', 'transform="rotate(-11 194.6 392)"');   // the matchbox lying on the lid where the cushion was, a loose match beside it
      // the writing desk and the tea caddy on it
      s += shadow(304, 470, 50, 8) + R(256, 316, 96, 12, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(262, 328, 84, 46, 'url(#gWood)', 'filter="url(#fWoodV)"')
        + R(270, 338, 68, 26, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"') + E(304, 351, 5, 3, 'url(#gGold)')
        + R(264, 374, 8, 94, 'url(#gWoodDk)') + R(336, 374, 8, 94, 'url(#gWoodDk)');
      // the tea caddy: the same tall tin as its close-up, drawn small: lid, gold bands, the brass plate and its three letter wheels
      s += shadow(300, 314, 36, 5) + `<g transform="translate(300 316) scale(.3) translate(-180 -504)">${caddyTin(st)}${lockWindows(st, 'caddy', [128, 180, 232], 308, 40, 64, 36)}${T(180, 452, 13, '#d6a94a', 'FINE TEAS', 'letter-spacing="4" font-family="Georgia,serif"')}</g>`;
      s += rug(520);
      // the cushion, knocked to the floor
      if (done(st, 'cushion')) s += '<g data-mv="cushionDown">' + shadow(108, 520, 80, 7, .6) + P('M48 494c2-5 6-7 12-7h108c8 0 12 2 14 7l8 18c2 6-1 9-8 9H38c-7 0-10-3-8-9z', 'url(#gQuilt)', 'filter="url(#fCloth)"')
        + P('M32 512c40 3 120 3 156 0', 'none', 'stroke="#2a1838" stroke-opacity=".6" stroke-width="3"') + [76, 110, 144].map(x => E(x, 502, 2.6, 1.6, '#2a1838')).join('') + P('M54 492c36-3 90-3 120 0', 'none', 'stroke="#fff" stroke-opacity=".15" stroke-width="2"') + '</g>';
      // the window wall's sconce has burnt down to a cold puddle of wax: the light here comes in from the lamp round the corner,
      // so there is no flame to hold to the glass until you light one
      s += sconceOut(26, 200) + innLight(-40, 150) + P('M94 324h146l60 316H40z', 'url(#gMoon)', 'filter="url(#fSoft)" style="mix-blend-mode:screen" pointer-events="none"');
      return s + vignette();
    },
    caddy(st) {
      const open = done(st, 'caddy');
      let s = R(0, 0, W, 470, '#2a1c14') + R(0, 0, W, 470, 'url(#pStripe)', 'opacity=".3"') + P('M0 462H360V560H0z', 'url(#gWood)', 'filter="url(#fWood)"') + R(0, 462, W, 3, '#fff', 'opacity=".14"') + R(0, 462, W, 98, '#000', 'opacity=".15"')
        + R(0, 560, W, 80, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(0, 560, W, 80, '#000', 'opacity=".45"') + R(0, 560, W, 3, '#fff', 'opacity=".12"');   // it stands on the table: the wall behind, the top, the front edge
      s += shadow(180, 506, 140, 10, .75) + caddyTin(st);
      s += wheels(lockOf(st, 'caddy').pz, st.pz, 180, 340, { w: 44, gap: 52 });
      s += T(180, 452, 13, '#d6a94a', 'FINE TEAS', 'letter-spacing="4" font-family="Georgia,serif"');
      return s + glow(-30, 120, 420, 'Warm', .6) + vignette(.9);
    },
    hearth(st) {
      const windHole = ([x, y]) => C(x, y, 5.6, '#b68a3a') + C(x, y, 5.6, 'none', 'stroke="#5a3e10" stroke-width="1"') + C(x, y, 3.4, '#1a0c04') + R(x - 1.4, y - 1.4, 2.8, 2.8, '#b68a3a');
      const wound = done(st, 'wind'), [ch, cm] = wound ? st.L.clock : [0, 0];
      let s = room({ paper: 'url(#pStripe)' });
      // the chimney breast, the stone surround, the cold grate
      s += R(70, 92, 220, 362, 'url(#gWallCream)') + grain(70, 92, 220, 362) + R(70, 92, 8, 362, '#000', 'opacity=".25"') + R(282, 92, 8, 362, '#000', 'opacity=".25"');
      s += R(86, 262, 188, 208, 'url(#gStone)', 'filter="url(#fStone)"') + R(86, 262, 188, 208, 'url(#pBrick)', 'opacity=".7"')
        + P('M118 466V354c0-24 24-38 62-38s62 14 62 38v112z', '#0a0604') + P('M128 466V360c0-18 20-30 52-30s52 12 52 30v106z', '#140c08')
        + P('M128 466V360c0-18 20-30 52-30s52 12 52 30v106z', 'url(#pBrick)', 'opacity=".16"') + P('M128 400V360c0-18 20-30 52-30s52 12 52 30v40c-30-10-74-10-104 0z', '#000', 'opacity=".45"')   // sooty brick at the back
        // the grate: a basket with its back rail higher (it has depth), on two short feet on the hearth floor; the ash heaped in it
        + E(180, 467, 58, 3, '#000', 'opacity=".55"') + R(140, 418, 80, 3, '#1c1c1c') + P('M130 430l10-12M230 430l-10-12', 'none', 'stroke="#1c1c1c" stroke-width="3"')
        + P('M134 462c4-10 12-16 22-15 6-7 16-9 24-6 9-5 20-3 26 3 8-1 14 6 16 18z', '#45403c') + P('M146 451c5-4 11-5 16-3 6-4 14-5 20-2 7-2 13 0 17 4', 'none', 'stroke="#6e6862" stroke-width="2" stroke-linecap="round"') + R(134, 458, 96, 4, '#000', 'opacity=".25"')
        + R(146, 441, 36, 8, '#2a1a12', 'rx="4" transform="rotate(-8 164 445)"') + C(147, 447, 4, '#3a2618') + C(147, 447, 1.8, '#6a4a30') + R(178, 446, 34, 7, '#24160e', 'rx="3.5" transform="rotate(10 195 449)"') + C(211, 452, 3.6, '#3a2618') + C(211, 452, 1.6, '#6a4a30')
        + P('M156 455l3-1 1 2-3 1zM188 457l4-1-1 2zM172 451l2 0 0 1.6-2 .4zM205 455l3 .5-2 1.5z', '#1a120e')
        + [140, 160, 180, 200, 220].map(x => R(x - 2, 430, 4, 34, '#1a1a1a')).join('') + R(130, 428, 100, 5, '#2a2a2a') + R(130, 461, 100, 4, '#222')
        + [136, 224].map(x => R(x - 2.5, 464, 5, 6, '#1a1a1a') + E(x, 470, 4.5, 1.8, '#1a1a1a')).join('')
        // the stone hearth in front of it, on the floor
        + P('M82 470h196l12 22H70z', 'url(#gStone)', 'filter="url(#fStone)"') + R(70, 492, 220, 4, '#0006') + Ln(82, 470, 278, 470, '#fff', 1, 'stroke-opacity=".15"');
      // the mantelpiece and what stands on it
      s += P('M76 239h208l4 9H72z', 'url(#gWoodLt)') + P('M76 239h208l4 9H72z', '#fff', 'opacity=".16"') + Ln(72, 248, 288, 248, '#fff', 1, 'stroke-opacity=".25"') + R(72, 248, 216, 16, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(72, 262, 216, 4, '#0007') + R(84, 264, 14, 22, 'url(#gWood)') + R(262, 264, 14, 22, 'url(#gWood)');
      s += E(180, 246.5, 44, 2.6, '#000', 'opacity=".45"') + P('M146 246v-68c0-24 14-34 34-34s34 10 34 34v68z', 'url(#gWood)', 'filter="url(#fWoodV)"') + R(140, 239, 80, 8, 'url(#gWoodLt)', 'rx="2"')
        + C(180, 190, 28, 'url(#gGold)') + clockFace(180, 190, 24, ch, cm, wound) + windHole(HOLE.inn.wind.at) + (wound ? seatIn('winder', HOLE.inn.wind.at, HOLE.inn.wind.s, HOLE.inn.wind.rot) : '');   // once wound, the clock key stays in its hole, low on the left, clear of the hands that tell the time
      if (!done(st, 'stub')) s += E(106, 245.6, 15, 1.8, '#000', 'opacity=".5"') + item('stub', 106, 224.5, 1.15);   // the short stub on its saucer, as it is on the shelf; it goes with its saucer
      s += E(254, 245.5, 12, 2.4, '#0008') + P('M244 245c-4-18 2-30 10-30s14 12 10 30z', 'url(#gVase)') + P('M250 217c0-6 8-6 8 0', 'none', 'stroke="#1f4a4c" stroke-width="3"');
      // the hanging lantern, with no oil in it
      s += Ln(50, 92, 50, 128, '#2a2420', 2) + P('M36 132h28l-4 8H40z', '#2e2a26') + R(38, 140, 24, 60, '#8fa4ae', 'rx="3" opacity=".25"')
        + P('M38 140v60M62 140v60M50 140v8', 'none', 'stroke="#2e2a26" stroke-width="2.4"') + R(34, 200, 32, 12, '#2e2a26', 'rx="3"') + R(38, 140, 24, 60, 'url(#gGlass)', 'rx="3"');
      // the fire irons: a square iron foot flat on the floor, one post with a ring on top, a crossbar with a hook at each end;
      // the poker hangs from the left hook by a loop (gold grip up, its hook at the bottom), the brush from the right, both
      // clear of the floor and of the post. With the poker gone its hook is bare
      s += E(306, 499, 26, 3.4, '#000', 'opacity=".55"') + P('M292 489h28l5 9h-38z', '#2e3236') + R(292, 489, 28, 1.4, '#5a6068') + R(303.5, 318, 5, 172, '#3a3e44') + R(304.5, 318, 1.3, 170, '#6a7078', 'opacity=".6"')
        + C(306, 312, 5, 'none', 'stroke="#3a3e44" stroke-width="2.6"') + R(286, 324, 40, 4, '#3a3e44', 'rx="2"')
        + P('M288 326v7a3 3 0 0 0 6 0M324 326v7a3 3 0 0 1-6 0', 'none', 'stroke="#3a3e44" stroke-width="2.2" stroke-linecap="round"');
      if (!done(st, 'poker')) s += C(291, 336, 3.4, 'none', 'stroke="#2e3236" stroke-width="2"') + R(287.5, 339, 7, 18, '#b68a3a', 'rx="3"') + R(289, 341, 1.6, 14, '#f0d08a', 'opacity=".55"')
        + R(289.5, 356, 3, 116, '#2e3236') + P('M291 471c0 9-9 10-10 3', 'none', 'stroke="#2e3236" stroke-width="3.2" stroke-linecap="round"');
      s += C(321, 336, 3.4, 'none', 'stroke="#2e3236" stroke-width="2"') + R(319.5, 339, 3, 124, '#2e3236') + R(316, 462, 10, 6, '#2e3236', 'rx="1.5"')
        + P('M317 468l-2 16h16l-2-16z', '#5a4a3a') + P('M318.5 470l-1.5 13M321 470v14M323.5 470l1.5 13', 'none', 'stroke="#2a2018" stroke-width="1"');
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
      if (out) {
        // through the doorway: the landing, lit by its own candle, and the top of the stairs going down
        s += '<clipPath id="litInnDoor"><rect x="122" y="116" width="126" height="354"/></clipPath><g clip-path="url(#litInnDoor)">'
          + R(122, 116, 126, 304, 'url(#gWallInn)') + R(122, 116, 126, 304, 'url(#pStripe)') + R(122, 300, 126, 4, '#3e2a22') + R(122, 304, 126, 108, '#2a1810', 'opacity=".4"') + R(122, 404, 126, 10, '#3e2a22')
          + R(122, 414, 126, 56, 'url(#gFloor)', 'filter="url(#fWood)"') + boards(414, 470, 180, 250) + P('M150 414h60l12 56h-84z', '#6a2228') + P('M156 414h48l10 56h-68z', 'none', 'stroke="#d6a94a" stroke-opacity=".4" stroke-width="1.5"')
          + R(136, 190, 40, 32, 'url(#gGold)') + R(140, 194, 32, 24, '#3a4a5a') + P('M140 214l10-10 8 6 6-4 8 8v4h-32z', '#2a3a2a') + sconce(204, 236)
          + Ln(226, 316, 262, 352, '#4a2c16', 6) + R(222, 312, 10, 102, 'url(#gWoodDk)') + R(220, 306, 14, 8, '#5a361d', 'rx="2"') + [238, 250].map(x => Ln(x, 322 + (x - 226), x, 404 + (x - 226) * .6, '#4a2c16', 3)).join('')
          + R(122, 116, 126, 354, '#140a04', 'opacity=".15"') + '</g>'
          + P('M122 470H248L292 566H82z', '#ffcf7a', 'opacity=".1" style="mix-blend-mode:screen" pointer-events="none"') + glow(190, 260, 160, 'Warm', .5);
      }
      else {
        s += shadow(220, 284, 26, 6) + innLock(bolt, st);
      }
      // the coat on its high peg (the rail ends short of the door frame), or on the floor
      s += R(18, 98, 92, 8, 'url(#gWoodLt)', 'rx="2"') + [40, 68, 96].map(x => C(x, 104, 4, 'url(#gGold)')).join('');
      if (!done(st, 'coatDown')) s += '<g data-mv="coat">' + shadow(70, 330, 40, 8, .4) + P('M68 106l-6 10M68 106l8 10', 'none', 'stroke="#aab" stroke-width="2"')
        + coat(68, 112, 14, 38, 334) + P('M60 116l8 54 8-54', 'none', 'stroke="#141a26" stroke-width="3"') + [170, 210, 250].map(y => C(72, y, 3, '#c8a050')).join('')
        + P('M47 250h24l-2 8H49z', '#1c2434') + '</g>';
      // the washstand
      s += shadow(308, 470, 40, 7) + R(274, 330, 70, 10, 'url(#gWoodLt)') + R(280, 340, 58, 34, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(280, 374, 6, 94, 'url(#gWoodDk)') + R(332, 374, 6, 94, 'url(#gWoodDk)')
        + E(309, 330, 30, 7, 'url(#gEnamel)') + P('M296 330c-6-30 2-46 12-48 2-6 10-6 12 0 10 2 16 18 10 48z', 'url(#gEnamel)') + P('M327 290c13 2 13 20 1 25', 'none', 'stroke="#8a8e86" stroke-width="4.5" stroke-linecap="round"')   // a jug: its handle, its open mouth and its lip poured out to a spout
          + E(314, 284, 9, 3, '#6a6e66') + P('M306 283l-14-8 6 12z', 'url(#gEnamel)') + P('M306 283l-14-8', 'none', 'stroke="#8a8e86" stroke-width="1.2"');
      s += rug(520, '#3a2a4a');
      if (done(st, 'coatDown')) {
        // the coat in a heap on the floor: a sleeve flung out, the collar, the pocket the key fell from
        s += '<g data-mv="coatHeap">' + shadow(84, 524, 70, 7, .6) + P('M20 514c2-14 18-24 40-24 12-6 32-8 48-2 16 3 30 10 34 20 2 9-4 15-14 15-22 4-46 4-68 2-22-1-40-3-40-11z', 'url(#gCoat)', 'filter="url(#fCloth)"')
          + P('M104 498c16-4 34 2 42 14-8 5-20 5-30 1z', '#2a3446', 'filter="url(#fCloth)"') + P('M30 506c8-8 22-12 34-8l-4 8c-10-2-20 0-26 6z', '#141a26')
          + P('M60 500c4 8 4 16 0 24', 'none', 'stroke="#141a26" stroke-width="2"') + [[68, 504], [70, 516]].map(([x, y]) => E(x, y, 2.6, 1.8, '#c8a050')).join('') + P('M80 512h34l-2 7H82z', '#1c2434');
          // light along the folds, the sleeve's cuff and the turned-up collar, so the heap reads as a coat
          + P('M28 512c14-10 34-14 52-10M70 494c14-2 28 2 38 8M44 520c20 2 46 2 70-2', 'none', 'stroke="#5a6a8a" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"') + P('M138 506c4 2 8 6 8 6l-6 3-7-5z', '#1c2434') + P('M34 504c6-10 16-14 26-12l-6 10z', '#3a4660') + '</g>';
        // the poker you hooked it down with, put down by the heap
        s += '<g data-mv="pokerDown">' + shadow(176, 528, 34, 3, .5) + '<g transform="translate(176 520) rotate(28) scale(1.6) translate(-24 -24)">' + Art.icon('poker').replace(/<\/?svg[^>]*>/g, '') + '</g></g>';
        if (!done(st, 'doorKey')) s += item('doorKey', 98, 512, .66, -10);
      }
      s += innLight(360, 200);
      return s + vignette();
    },
    latch(st) {
      const solved = done(st, 'latch');
      let s = R(0, 0, W, H, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(40, 40, 280, 560, 'url(#gWoodLt)', 'filter="url(#fWoodV)" opacity=".5"') + R(40, 40, 280, 560, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="3"');
      s += dkHung(64, 100, 232, 450, 22, .45) + R(64, 100, 232, 450, 'url(#gBrassBody)', 'rx="22"') + R(64, 100, 232, 450, '#000', 'rx="22" filter="url(#fGrain)"')
        + R(64, 100, 232, 450, 'none', 'rx="22" stroke="#5a3e10" stroke-width="2"') + [[84, 120], [276, 120], [84, 530], [276, 530]].map(([x, y]) => C(x, y, 6, 'url(#gBrassRim)') + Ln(x - 4, y, x + 4, y, '#5a3e10', 1.5)).join('');
      s += R(96, 136, 168, 60, '#1a1208', 'rx="8" data-read') + readout(180, 166, 34, '#f4e8c8', st.pz.v, lockOf(st, 'latch').pz.answer, 'font-family="Georgia,serif"', 2);
      s += pad(118, 250, { face: 'url(#gEnamel)', rim: '#6a4a14', ink: '#3a2410', ok: '#2a6a2a', clear: '#8a2a1a', round: true });
      s += R(120, 496, 120, 18, '#1a1208', 'rx="9"') + R(solved ? 124 : 180, 499, 56, 12, solved ? '#5ab46a' : '#b84a3a', 'rx="6"');
      return s + glow(-20, 80, 420, 'Warm', .55) + vignette(.85);
    },
  };

  // ------------------------------------------------------------------ THE MOON BOX
  // ---- shared by the four puzzle boxes: each box is one solid box turned in the hands, face on, its lid seen from above
  // the light falls from one side (the candle or the lamp) on every face, so the box reads as the same box as it turns
  const bxDefs = '<defs><linearGradient id="bxShadeL" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>'
    + '<linearGradient id="bxShadeR" x1="1" x2="0"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>'
    + '<linearGradient id="bxDeep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".75"/><stop offset="1" stop-color="#000" stop-opacity=".15"/></linearGradient></defs>';
  // the face and the lid shaded from the lit side, with a lit edge on that side and a dark one on the other
  const bxShade = (side = 'L') => P('M66 150h228l16 76H50z', `url(#bxShade${side})`, 'opacity=".7" pointer-events="none"') + R(50, 226, 260, 246, `url(#bxShade${side})`, 'pointer-events="none"')
    + R(side === 'L' ? 50 : 307, 226, 3, 246, '#fff', 'opacity=".12" pointer-events="none"') + R(side === 'L' ? 307 : 50, 226, 3, 246, '#000', 'opacity=".3" pointer-events="none"');
  // a box with a flat bottom sits on its cloth: a tight dark line where it touches, a soft shadow away from the light
  // while a face is drawn for the 3D box: what comes out of it (drawers), collected here
  let P3 = null;
  const bxRest = (side = 'L') => shadow(side === 'L' ? 196 : 164, 490, 176, 20, .55) + shadow(180, 474, 136, 6, .85);
  // a drawer pulled out towards you, from its hole [x, y, w, h]: the hole's edges run down to the drawer's front, which is
  // the hole's size again a little nearer; what lies in it (inside) is drawn before the front, so it sits in the drawer
  function bxDrawer(x, y, w, h, { deep = 60, front = '#3a2010', fx = '', wall = '#1a0c06', floor = '#3a1a2a', knob = 'url(#gBrassRim)', bar = false, inside = '', art = null, stand = '' } = {}) {
    if (P3) {   // for the 3D box: a real tray, out about 60 % of its depth; what lies in it on its floor
      const dd = Math.max(64, deep * 1.5), wt = 4;
      // stand: what stands up in the tray, in its part that is out of the box, drawn in a box as wide as the tray and 90 high, the floor at its foot
      P3.parts.push({ kind: 'drawer', face: P3.face, rect: [x, y, w, h], depth: dd, out: .6, wallTh: wt, top: 3, floorY: h - 5, stand,
        front: R(0, 0, w, h, front, `rx="2" ${fx}`) + R(0, 0, w, 2.4, '#fff', 'opacity=".18"') + R(0, h - 2.4, w, 2.4, '#000', 'opacity=".4"') + R(1, 1, w - 2, h - 2, 'none', 'rx="2" stroke="#000" stroke-opacity=".35" stroke-width="1.4"')
          + (art ? art(w, h) : knob ? (bar ? R(w / 2 - 12, h / 2 - 4, 24, 8, knob, 'rx="3"') : C(w / 2, h / 2 + 1.4, 7, '#000', 'opacity=".4"') + C(w / 2, h / 2, 6, knob) + C(w / 2 - 2, h / 2 - 2, 1.8, '#fff', 'opacity=".55"')) : ''),
        floor: R(0, 0, w - 2 * wt, dd, floor, 'filter="url(#fCloth)"') + R(0, 0, w - 2 * wt, dd * .3, '#000', 'opacity=".5"') + `<g transform="translate(${-x - wt} ${dd * .62 - (y + h / 2)})">${stand ? "" : inside}</g>`,
        wall: R(0, 0, 400, 100, wall) + R(0, 0, 400, 1.6, '#fff', 'opacity=".25"'), outer: R(0, 0, 400, 100, front, fx) + R(0, 0, 400, 100, '#000', 'opacity=".25"') + R(0, 0, 400, 1.6, '#fff', 'opacity=".2"') });
      return R(x, y, w, h, '#05030a');
    }
    // pulled out a short way, toward you: its front a little lower, the same width as the hole it came from (above it), its sides straight
    deep = Math.min(deep, 30); const fy = y + deep, fh = h;
    return R(x - 2, y - 2, w + 4, 6, '#05040a', 'opacity=".8"')
      + P(`M${x} ${y}h${w}l1 ${deep}H${x - 1}z`, wall) + P(`M${x + 6} ${y + 6}h${w - 12}l1 ${deep - 10}H${x + 5}z`, floor, 'filter="url(#fCloth)"')
      + P(`M${x + 6} ${y + 6}h${w - 12}l1 ${deep - 10}H${x + 5}z`, 'url(#bxDeep)', 'opacity=".6"')
      + P(`M${x} ${y}l-1 ${deep}h6l1-${deep - 4}z`, '#fff', 'opacity=".08"') + P(`M${x + w} ${y}l1 ${deep}h-6l-1-${deep - 4}z`, '#000', 'opacity=".3"')
      + inside
      + shadow(x + w / 2, fy + fh + 4, w / 2 + 4, 5, .6) + R(x - 1, fy, w + 2, fh, front, `rx="3" ${fx}`) + R(x - 1, fy, w + 2, 3, '#fff', 'opacity=".15"') + R(x - 1, fy, w + 2, fh, 'none', 'rx="3" stroke="#000" stroke-opacity=".35" stroke-width="1.5"')
      + (knob ? (bar ? R(x + w / 2 - 12, fy + fh / 2 - 4, 24, 8, knob, 'rx="3"') : C(x + w / 2, fy + fh / 2, 6, knob)) : '');   // the same pull it had shut: a bar or a knob
  }
  // close to the front of a chest whose lid shuts with a hasp: the lock body with its number wheels is fixed on the face,
  // and a brass strap from the lid drops into it. Shut: the lid's top going away above, its thick edge, the seam.
  // Open: the lid has gone up and back, taking its strap; you see over the front edge into the box, where contents lie
  function bxLockUp(st, stepId, { open, top, topFx = '', edge, face, faceFx = '', bands = [], band = 'url(#gGold)', trim = 'url(#gGold)', light = 'L',
    lidIn, lidInFx = '', wall, floor, floorFx = 'filter="url(#fCloth)"', title = '', ink = '#2a1808', contents = '', topOver = '', faceOver = '' }) {
    let s = bxDefs;
    if (!open) {
      s += '<g data-mv="lidShut">';
      s += R(0, 0, W, 196, top, topFx) + topOver + R(0, 0, W, 196, 'url(#bxDeep)', 'opacity=".45"');
      s += bands.map(x => P(`M${x - 16 + (180 - x) * .1} 0h32l${(x - 180) * .1} 196h-32z`, band) + P(`M${x - 16 + (180 - x) * .1} 0h32l${(x - 180) * .1} 196h-32z`, 'url(#bxDeep)', 'opacity=".35"')).join('');
      s += R(0, 196, W, 30, edge, topFx) + R(0, 196, W, 3, '#fff', 'opacity=".2"') + R(0, 220, W, 6, trim) + bands.map(x => R(x - 16, 196, 32, 30, band)).join('');
      if (title) s += T(180, 150, 11, ink, title, 'letter-spacing="2" font-family="Georgia,serif" opacity=".8"');   // between the straps
      s += '</g>';
    } else {
      s += R(0, 0, W, 230, '#0a0806');
      // the lid's inside, leaning back on its hinges
      s += '<g data-mv="lidUp">' + P('M30 0h300l-6 118H36z', lidIn, lidInFx) + topOver + P('M30 0h300l-6 118H36z', '#000', 'opacity=".3"') + '</g>';
      // over the front edge, into the box: the back wall, the floor, the side walls
      s += P('M36 118h288l36 104H0z', '#0a0604') + P('M36 118h288l-8 24H44z', wall) + P('M44 142h272l30 80H14z', floor, floorFx) + P('M44 142h272l30 80H14z', 'url(#bxDeep)', 'opacity=".5"')
        + P('M36 118l8 24-30 80H0z', '#000', 'opacity=".45"') + P('M324 118l-8 24 30 80h14z', '#000', 'opacity=".6"') + R(36, 114, 288, 5, trim) + glow(180, 170, 120, 'Warm', .25)
        + [75, 244].map(x => hinge2d(x, 116, 40, 84, 22)).join('');   // the lid's two strap hinges, where the 3D box has them
      s += contents;
      s += R(0, 218, W, 8, edge, topFx) + R(0, 218, W, 2, '#fff', 'opacity=".25"');
    }
    s += R(0, 226, W, 4, '#000', 'opacity=".7"') + R(0, 230, W, 410, face, faceFx) + faceOver + R(0, 230, W, 34, '#000', 'opacity=".3"');
    // the lock body, its slot for the strap, the wheels
    s += R(98, 251, 168, 152, '#000', 'rx="14" opacity=".35"') + R(96, 248, 168, 152, 'url(#gBrassBody)', 'rx="14"') + R(96, 248, 168, 152, 'none', 'rx="14" stroke="#5a3e10" stroke-width="2"') + R(166, 252, 28, 8, '#1a1208', 'rx="3"');
    s += wheels(lockOf(st, stepId).pz, st.pz, 180, 330, { w: 44, gap: 52 });
    if (!open) s += '<g data-mv="latch">' + R(162, 170, 36, 12, 'url(#gGold)', 'rx="5"') + R(168, 176, 24, 80, 'url(#gBrassBody)', 'rx="4"') + R(168, 176, 24, 80, 'none', 'rx="4" stroke="#5a3e10" stroke-width="1.5"') + C(180, 194, 3, '#5a3e10') + shadow(182, 258, 16, 3, .5) + '</g>';
    return s + R(0, 0, W, H, `url(#bxShade${light})`, 'opacity=".5" pointer-events="none"');
  }
  // the same lock seen on the front of the box, small: the lid's strap over the seam into the lock body with three windows;
  // once open, the strap has gone up with the lid and the windows show the numbers it was set to
  function bxFrontLock(open, nums) {
    let s = shadow(182, 272, 40, 4, .5) + R(146, 236, 68, 34, 'url(#gBrassBody)', 'rx="6"') + R(146, 236, 68, 34, 'none', 'rx="6" stroke="#5a3e10" stroke-width="2"');
    [0, 1, 2].forEach(i => { const x = 158 + i * 22;
      s += R(x - 8, 242, 16, 22, '#1a1208', 'rx="3"') + R(x - 6, 244, 12, 18, '#efe2c4', 'rx="2"') + T(x, 253, 11, '#3a2410', nums[i], 'font-family="Georgia,serif"'); });
    if (!open) s += '<g data-mv="latch">' + R(170, 206, 20, 34, 'url(#gBrassBody)', 'rx="3"') + R(170, 206, 20, 34, 'none', 'rx="3" stroke="#5a3e10" stroke-width="1.2"') + C(180, 216, 2, '#5a3e10') + '</g>';
    return s;
  }
  // a pin or needle pushed into a hole, seen end on: only its head shows
  // a pin pushed into its hole and left there: as the hand left it, half its length in (the flight ends just so)
  // the moon lens as the shelf draws it, at the size it has in the box (rim included, radius 40: the bore's inside), with
  // what is seen through it between its blue and its glass
  const LENS_K = 40 / 17.25, mbLens = (x, y, through = '') => { const g = s => `<g transform="translate(${x} ${y}) scale(${LENS_K}) translate(-24 -24)">${s}</g>`;
    return g('<circle cx="24" cy="24" r="16" fill="#1e3a8a"/>') + through + g('<circle cx="24" cy="24" r="16" fill="url(#gGlass)"/><circle cx="24" cy="24" r="16" fill="none" stroke="#c99a3e" stroke-width="2.5"/><path d="M17 15a11 11 0 0 1 9-4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>'); };
  const bxPinIn = (id, x, y, pv) => `<g transform="translate(${x} ${y}) scale(.65) translate(${-pv[0]} ${-pv[1]})">` + Art.icon(id).replace(/<\/?svg[^>]*>/g, '') + '</g>';
  // a lid's strap hinge in a close-up, as the 3D box has it (js/box3d.js): the strap up the lid's inside from the pin, the
  // pin along the back edge, a plate over the rim and down the inner wall. x: its left, y: the pin's line, w its width,
  // len the strap's length up the lid, down: how far the plate goes down from the pin
  const hinge2d = (x, y, w, len, down) => { const { f } = Art, ink = '#3a2508', k = w / 38, scr = (cx, cy) => C(cx, cy, 2.3 * k, '#6b4a14') + C(cx - .5 * k, cy - .6 * k, 1.2 * k, '#d9a94a'), ph = w * .27;
    return `<g transform="translate(${f(x)} ${f(y - len)}) scale(${f(k)} ${f(len / 100)})">` + P('M19 1C26 6 27 14 24 21L28 62C30 74 38 76 38 84V100H0V84C0 76 8 74 10 62L14 21C11 14 12 6 19 1Z', 'url(#gGold)', `stroke="${ink}" stroke-width="${f(1 / k)}"`) + '</g>'
      + [[19, 13], [19, 44], [9, 87], [29, 87]].map(([a, b]) => scr(x + a * k, y - len + b * len / 100)).join('')
      + P(`M${f(x)} ${f(y)}h${f(w)}v${f(down - 3)}q0 3-3 3h${f(6 - w)}q-3 0-3-3z`, 'url(#gGold)', `stroke="${ink}" stroke-width=".9"`) + R(x, y, w, Math.min(5, down / 3), '#e2b04a') + scr(x + w * .22, y + down * .62) + scr(x + w * .78, y + down * .62)
      + R(x - .5, y - ph / 2 - 1, w + 1, ph, '#7d5416', `rx="${f(ph / 3)}"`) + R(x - .5, y - ph / 2 - .4, w + 1, ph * .7, '#d9a53e', `rx="${f(ph / 3)}"`) + R(x - .5, y - ph / 2 + .6, w + 1, ph * .22, '#fff0b8', 'rx="1"')
      + [1, 2, 3, 4].map(i => R(x + w * i / 5 - .5, y - ph / 2 - 1, 1, ph, ink)).join(''); };
  // a lid lifted on its hinges at the back: the inside of the box below, the lid's own inside leaning back above it (in a
  // close-up; on the box's four sides the 3D box draws its lid)
  function bxOpenLid({ inner = '#1a0c06', wall = 'url(#gWood)', lid = 'url(#gWoodLt)', lidFx = '', glowCol = 'Warm' } = {}, st) {
    if (P3) return '';   // for the 3D box: its own lid and inside
    return P('M66 150h228l16 76H50z', inner) + P('M66 150h228l-4 22H70z', wall, 'opacity=".9"') + P('M66 150h228l16 76H50z', 'url(#bxDeep)', 'opacity=".5"')
      + P('M66 150h228l16 76H50z', 'none', 'stroke="#000" stroke-opacity=".5" stroke-width="3"')
      + '<g data-mv="boxLid">' + P('M66 150L78 92h204l12 58z', lid, lidFx) + P('M66 150L78 92h204l12 58z', '#000', 'opacity=".35"') + P('M66 150L78 92h204l12 58z', 'none', 'stroke="#000" stroke-opacity=".45" stroke-width="2"')
      + R(66, 148, 228, 4, '#000', 'opacity=".5"')
      // the lid's own thickness along its far edge, and the two strap hinges that hold it to the back of the box
      + P('M78 92h204l1.4 7H76.6z', '#000', 'opacity=".45"') + '</g>'
      + [97, 231].map(x => hinge2d(x, 150, 32, 24, 12)).join('');
  }

  // the box on a velvet cloth, face on, its lid seen from above; the candle beside it is the only light
  // ---- the moon box's art: black-purple lacquer with gold maki-e (low hills, clouds), mother-of-pearl moons, raised
  // edges catching the light on their bevels
  // (its mother-of-pearl and gold dust: the shared gradients mbPearl, mbGoldDust in js/art.js)
  // a face's raised border: lit bevels top and left (the light is up on the left), shaded bottom and right
  const mbBevel = (x, y, w, h, b = 7) => P(`M${x} ${y}h${w}l${-b} ${b}H${x + b}z`, '#fff', 'opacity=".13"') + P(`M${x} ${y}l${b} ${b}v${h - 2 * b}l${-b} ${b}z`, '#fff', 'opacity=".07"')
    + P(`M${x} ${y + h}l${b} ${-b}h${w - 2 * b}l${b} ${b}z`, '#000', 'opacity=".35"') + P(`M${x + w} ${y}l${-b} ${b}v${h - 2 * b}l${b} ${b}z`, '#000', 'opacity=".25"')
    + R(x + b, y + b, w - 2 * b, h - 2 * b, 'none', 'stroke="#000" stroke-opacity=".35" stroke-width="1"');
  // low hills in gold dust along the foot of each face; the range carries on round the box (each face its own stretch)
  const mbHills = face => { const k = { front: 0, right: 1, back: 2, left: 3 }[face], ridge = (y0, a, ph) => { let d = `M60 456V${y0}`; for (let i = 0; i <= 8; i++) { const x = 60 + i * 30, y = y0 - a * (.5 + .5 * Math.sin(i * 1.3 + k * 2.1 + ph)); d += `L${x} ${y.toFixed(1)}`; } return d + 'L300 456z'; };
    return P(ridge(436, 18, 1), 'url(#mbGoldDust)', 'opacity=".5"') + P(ridge(446, 12, 0), 'url(#mbGoldDust)') + P(ridge(446, 12, 0).replace(/V[\d.]+/, 'M60 446').replace(/L300 456z$/, ''), 'none', 'stroke="#e8c86a" stroke-opacity=".55" stroke-width="1"'); };
  // a curling cloud in gold outline, lacquer showing through
  const mbCloud = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">` + P('M-18 4a6 6 0 0 1 6-8a8 8 0 0 1 14-4a7 7 0 0 1 12 4a5 5 0 0 1 4 8z', '#d6a94a', 'opacity=".22"')
    + P('M-18 4a6 6 0 0 1 6-8a8 8 0 0 1 14-4a7 7 0 0 1 12 4a5 5 0 0 1 4 8z', 'none', 'stroke="#e8c86a" stroke-opacity=".7" stroke-width="1"') + P('M2 -4a3 3 0 1 1 3 3', 'none', 'stroke="#e8c86a" stroke-opacity=".7" stroke-width="1"') + '</g>';
  // a turned brass knob seen from the front: its foot ring, the turned body, a bead, the light on it
  const mbKnob = (x, y) => C(x + 1, y + 2.4, 8, '#000', 'opacity=".45"') + C(x, y, 8, 'url(#gBrassRim)') + C(x, y, 5.6, '#7a5418') + C(x, y, 4.8, 'url(#gBrassBody)') + C(x, y, 1.6, '#5a3e10') + C(x - 2, y - 2.2, 1.6, '#fff', 'opacity=".7"')
    + C(x, y, 8, 'none', 'stroke="#3a2608" stroke-opacity=".6" stroke-width=".8"');
  // the drawer's front: its own frame inside the edge, a shadow gap round it, the knob
  const mbDrawerArt = (w, h) => R(5, 5, w - 10, h - 10, 'none', 'rx="2" stroke="#d6a94a" stroke-opacity=".55" stroke-width="1.2"') + R(6, 6, w - 12, 1.2, '#fff', 'opacity=".12"') + mbKnob(w / 2, h / 2);
  // engraved into the lacquer: the cut's lower edge catches the light, its upper edge is in shadow, gold rubbed in
  const mbEngraved = (x, y, size, text) => T(x, y + .9, size, '#f3d68a', text, 'letter-spacing="2.5" font-family="Georgia,serif" opacity=".35"') + T(x, y - .5, size, '#000', text, 'letter-spacing="2.5" font-family="Georgia,serif" opacity=".7"')
    + T(x, y, size, '#8a6420', text, 'letter-spacing="2.5" font-family="Georgia,serif" opacity=".9"');
  // (its shades are mixed here, not laid over it see-through: a turning box has less to draw)
  const dim = (c, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * (1 - k)).toString(16).padStart(2, '0')).join('');
  const hollow = (x, y, w, h, d, { back, side, floor, lip = '#8a5a2a' }) => { const a = +(d * .23).toFixed(1), b = +(d * .31).toFixed(1);
    return R(x + a, y, w - a, h - b, back) + R(x + a, y, w - a, h - b, 'url(#bxDeep)', 'opacity=".45"') + P(`M${x} ${y}h${a}v${h - b}l${-a} ${b}z`, dim(side, .28))
      + P(`M${x} ${y + h}l${a} ${-b}h${w - a}v${b}z`, floor) + P(`M${x} ${y + h}l${a} ${-b}h${w - a}v${b * .4}H${x + a * .6}z`, dim(floor, .3))
      + P(`M${x} ${y}h${w}v14H${x}zM${x} ${y}h${w}v6H${x}z`, '#000', 'opacity=".45"') + P(`M${x + a} ${y}V${y + h - b}H${x + w}`, 'none', 'stroke="#000" stroke-opacity=".6"')
      + P(`M${x} ${y}h1.4v${h - 1.6}h${w - 1.4}v1.6H${x}z`, lip); };
  // bolt: its tongue across the seam at the free edge, shot (shut and locked); drawn back once the key has turned
  const bxSeam = ([x, y, w, h], hinge, col = 'url(#gGold)', bolt = true) => (bolt ? (bolt === 'slide' ? `<g class="bx-bolt" style="--bx:${hinge === 'left' ? -10 : hinge === 'right' ? 10 : 0}px;--by:${hinge === 'bottom' ? 10 : 0}px">` : '<g>') + (hinge === 'bottom' ? R(x + w / 2 - 5, y - 5, 10, 9, col, 'rx="1.5"') + R(x + w / 2 - 5, y - 5, 10, 1.4, '#fff', 'opacity=".4"')
      : R(hinge === 'right' ? x - 5 : x + w - 4, y + h / 2 - 5, 9, 10, col, 'rx="1.5"') + R(hinge === 'right' ? x - 5 : x + w - 4, y + h / 2 - 5, 9, 1.4, '#fff', 'opacity=".4"')) + '</g>' : '') + R(x - 1, y - 1, w + 2, h + 2, 'none', 'stroke="#000" stroke-opacity=".7" stroke-width="2"') + R(x + .6, y + .6, w - 1.2, h - 1.2, 'none', 'stroke="#fff" stroke-opacity=".12" stroke-width="1"')
    + (hinge === 'bottom' ? [x + 16, x + w - 34].map(hx => R(hx, y + h - 3, 18, 7, col, 'rx="2"') + R(hx, y + h, 18, 1.2, '#000', 'opacity=".5"')).join('')
      : [y + 10, y + h - 26].map(hy => R(hinge === 'right' ? x + w - 3 : x - 4, hy, 7, 16, col, 'rx="2"') + R(hinge === 'right' ? x + w : x - .6, hy, 1.2, 16, '#000', 'opacity=".5"')).join(''));
  // a box's last bolt: across the seam while locked; when it opens, drawn back into the door before the door moves (the face's
  // drawing has the door cut out of it then, so the bolt goes out of sight into the door's edge); the door's own picture, none
  const boltOf = st => st.boltBack ? false : done(st, 'out') ? 'slide' : true;
  function boxScene(st, face, inner) {
    let s = R(0, 0, W, H, '#0c0814') + once(glow(180, 280, 360, 'Warm', .25))
      + R(0, 404, W, 236, 'url(#gWoodDk)', 'filter="url(#fWood)"') + R(0, 404, W, 6, '#3a2010')
      + P('M-40 448h440v192H-40z', 'url(#gVelvet)', 'filter="url(#fCloth)"') + P('M-40 448h440', 'none', 'stroke="#d6a94a" stroke-opacity=".4" stroke-width="2"');
    s += bxDefs + '<!--box-->' + shadow(196, 500, 160, 22, .75);
    // the feet (brass corner plates down to the cloth) are the 3D box's own: js/box3d.js, BoxArt.moonbox.feet
    // the lid, then the face; once the moons unlock it, the lid stands open on every side, as the other boxes' lids do
    if (done(st, 'phases')) s += bxOpenLid({ inner: '#120a22', wall: 'url(#gLacquer)', lid: 'url(#gLacquerTop)', glowCol: 'Warm' }, st);
    else s += P('M66 150h228l16 76H50z', 'url(#gLacquerTop)') + P('M66 150h228l16 76H50z', '#000', 'filter="url(#fGrain)"') + P('M78 158h204l11 60H67z', 'none', 'stroke="#d6a94a" stroke-opacity=".55" stroke-width="2"')
      + moon('crescent', 180, 188, 16, '#e8c86a', 'transparent');
    s += R(50, 226, 260, 246, 'url(#gLacquer)') + R(50, 226, 260, 246, '#000', 'filter="url(#fGrain)"') + mbBevel(50, 234, 260, 230) + R(50, 226, 260, 8, 'url(#gGold)') + R(50, 464, 260, 8, 'url(#gGold)')
      + R(62, 242, 236, 214, 'none', 'stroke="#d6a94a" stroke-opacity=".5" stroke-width="2" rx="4"') + mbHills(face)
      + ({ front: mbCloud(92, 262, .8) + mbCloud(272, 262, .8), back: mbCloud(96, 264, .8) + mbCloud(266, 264, .8), right: '', left: '' }[face] || '');
    // stars painted in gold
    for (const [x, y, r] of [[78, 262, 2], [284, 268, 1.6], [90, 436, 1.4], [272, 440, 2], [70, 350, 1.2], [292, 352, 1.4]]) s += C(x, y, r, '#f3d68a', 'opacity=".8"');
    s += bxShade('L') + inner;
    return s + '<!--/box-->' + glow(-60, 300, 420, 'Candle', .9) + vignette(1.1);
  }
  const box = {
    front(st) {
      const glass = done(st, 'eye');
      // the lens's bore goes into the box: the brass ring, the bore's wall (lit on the right, as we look down into it), its far end
      let s = C(180, 297, 53, '#000', 'opacity=".4"') + C(180, 296, 52, 'url(#gBrassRim)') + C(180, 296, 46, '#3a2608') + C(180, 296, 44, '#1a1006')
        + P('M136 296a44 44 0 0 0 88 0a44 40 0 0 1 -88 0z', '#8a6420', 'opacity=".55"') + C(180, 291, 40, glass ? '#1e3a8a' : '#05040a');
      if (glass) s += mbLens(180, 291, '<g data-mv="moons">' + st.L.shown.map((k, i) => moon(k, 156.75 + i * 15.5, 291, 7, '#f4ecd0', '#0a1034')).join('') + '</g>');
      else s += C(180, 291, 40, '#000', 'opacity=".5"') + P('M150 274a38 38 0 0 1 30-18', 'none', 'stroke="#fff" stroke-opacity=".1" stroke-width="2"');
      s += R(106, 364, 148, 56, 'url(#gBrassBody)', 'rx="10"') + ['new', 'crescent', 'half', 'full'].map((k, i) => C(128 + i * 35, 392, 13, '#2a1a04') + moon(k, 128 + i * 35, 392, 10, 'url(#mbPearl)', '#1a1208') + C(128 + i * 35, 392, 10, 'none', 'stroke="#5a3e10" stroke-opacity=".6" stroke-width=".8"')).join('') + roomDots(st, 'phases', 180, 373, .42);
      // the turned foot lies on its side by the box, its hollow showing; the crescent it held beside it
      return boxScene(st, 'front', s);
    },
    right(st) {
      const open = done(st, 'drawer');
      // a little constellation inlaid in gold
      const cs = [[112, 276], [146, 258], [182, 270], [214, 252], [248, 284]];
      let s = cs.slice(1).map(([x, y], i) => Ln(cs[i][0], cs[i][1], x, y, '#d6a94a', 1, 'stroke-opacity=".4"')).join('') + cs.map(([x, y], i) => Art.starPath(x, y, i % 2 ? 4 : 5.5, 2, 5, 0)).join('');
      // shut: the drawer's front in its opening, a dark shadow gap all round
      if (!open) s += R(114, 336, 132, 56, '#05030a', 'rx="2"') + R(117, 339, 126, 50, 'url(#gLacquerSide)', 'rx="2"') + R(117, 339, 126, 2.2, '#fff', 'opacity=".16"') + R(117, 386.6, 126, 2.4, '#000', 'opacity=".4"')
        + `<g transform="translate(117 339)">${mbDrawerArt(126, 50)}</g>`;
      else s += bxDrawer(114, 336, 132, 56, { deep: 58, front: 'url(#gLacquerSide)', wall: '#140a22', floor: '#3a1a2a', art: mbDrawerArt,
        stand: done(st, 'lens') ? '' : E(62, 88, 38, 3, '#000', 'opacity=".5"') + `<g data-take="lens" data-k="${(48 / 34.5).toFixed(4)}">` + mbLens(62, 50) + '</g>',   // the blue glass, as big as the bore it fits, stood on edge against the back: taller than the tray, its rim over the front
        inside: done(st, 'lens') ? '' : shadow(180, 374, 28, 5, .5) + E(180, 368, 26, 10, '#1e3a8a') + E(180, 368, 26, 10, 'url(#gGlass)') + E(180, 368, 26, 10, 'none', 'stroke="#c99a3e" stroke-width="2"') + E(172, 365, 8, 2.4, '#fff', 'opacity=".5"') });
      return boxScene(st, 'right', s);
    },
    back(st) {
      const poked = done(st, 'poke');
      let s = C(180, 276, 20, 'url(#gBrassRim)') + [0, 60, 120, 180, 240, 300].map(a => { const x = 180 + 22 * Math.cos(a * Math.PI / 180), y = 276 + 22 * Math.sin(a * Math.PI / 180); return E(x, y, 6, 4, '#d6a94a', `transform="rotate(${a} ${x} ${y})" opacity=".7"`); }).join('')
        + C(180, 276, 3, '#05040a') + (poked ? bxPinIn('pin', 180, 276, [10, 38]) : '');
      // the lock: a brass escutcheon with a crescent moon engraved round a real keyhole, sized to the moon key's bit
      s += R(156, 372, 48, 64, 'url(#gBrassBody)', 'rx="8"') + R(156, 372, 48, 64, 'none', 'rx="8" stroke="#5a3e10" stroke-width="1.2"') + P('M192 384A20 20 0 1 0 192 424A24 24 0 0 1 192 384z', 'url(#mbPearl)') + P('M192 384A20 20 0 1 0 192 424A24 24 0 0 1 192 384z', 'none', 'stroke="#3a2608" stroke-opacity=".7" stroke-width="1"') + keyhole(180, 404);   // the crescent inlaid in mother-of-pearl
      s += mbEngraved(180, 334, 12, 'BY MOONLIGHT ONLY') + bxSeam(END3.moonbox.rect, 'left', 'url(#gGold)', boltOf(st));
      return boxScene(st, 'back', s);
    },
    left(st) {
      const slid = done(st, 'slide');
      // a panel of paler wood set in the lacquer, in gold-lipped grooves top and bottom; it slides away into the box
      // through a slit at its right edge, leaving its end in the slit
      let s = R(108, 256, 144, 6, 'url(#gGold)', 'rx="2"') + R(108, 392, 144, 6, 'url(#gGold)', 'rx="2"');
      if (slid) s += hollow(112, 262, 136, 130, 74, { back: '#24183c', side: '#3a285a', floor: '#54407a', lip: '#a8843a' })
        + (done(st, 'pin') ? '' : shadow(180, 381, 36, 2.4, .7) + Ln(146, 378, 212, 376, '#d6a94a', 2.6) + C(214, 376, 4, '#e8c86a') + C(146, 378, 1.6, '#fff', 'opacity=".6"'))
        + R(236, 262, 12, 130, 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + R(236, 262, 12, 130, '#000', 'opacity=".25"');
      else s += '<g data-mv="panel">' + R(112, 262, 136, 130, 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + R(112, 262, 136, 130, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"')
        + R(112, 262, 4, 130, '#fff', 'opacity=".12"') + moon('full', 180, 327, 22, '#e8dcb8', '#000') + '</g>';
      s += R(248, 258, 4, 138, '#05040a');   // the slit it slides into
      return boxScene(st, 'left', s);
    },
    phases(st) {
      const pz = lockOf(st, 'phases').pz, solved = done(st, 'phases');
      // the box's plain lacquer round the bar, running on past the picture's top and foot on a tall screen
      let s = R(-200, -400, W + 400, H + 800, 'url(#gLacquer)') + R(0, 0, W, H, '#000', 'filter="url(#fGrain)"');
      // the wide brass bar of the box's front, close: the four moons in a row
      s += dkHung(14, 262, 332, 160, 22, .45) + R(14, 262, 332, 160, 'url(#gBrassBody)', 'rx="22"') + R(14, 262, 332, 160, '#000', 'rx="22" filter="url(#fGrain)"') + R(14, 262, 332, 160, 'none', 'rx="22" stroke="#5a3e10" stroke-width="2"');
      s += progress(pz.answer.length, st.pz.v.length, solved, 180, 286);
      pz.keys.forEach((k, i) => {
        const x = 72 + i * 72, y = 352, d = solved || st.pz.v.includes(k) ? 4 : 0;
        s += `<g data-pz="${k}" class="pzk" role="button" aria-label="${k} moon">` + shadow(x, y + 30, 32, 8, .6) + C(x, y, 34, 'url(#gBrassRim)') + C(x, y + d, 27, '#2a1a04') + (d ? C(x, y, 30, 'none', 'stroke="#000" stroke-opacity=".5" stroke-width="6"') : '')   // pressed in, it sits down inside its rim and stays there
          + moon(k, x, y + d, d ? 20 : 22, '#f4ecd0', '#141a30') + C(x, y + d, d ? 24 : 27, 'url(#gDome)', `opacity="${d ? .15 : .4}"`) + C(x, y, 36, 'transparent') + '</g>';
      });
      return s + glow(-40, 120, 420, 'Candle', .6) + vignette(.9);
    },
    inside(st) {
      // the lid stands up behind, its starry underside toward you; below it, looking down into the wide, shallow box
      let s = R(0, 0, W, H, '#0c0814') + P('M44 104h272l-10 116H54z', 'url(#gLacquerTop)') + P('M56 114h248l-8 96H64z', '#120a22');
      for (let i = 0; i < 18; i++) s += C(70 + (i * 47) % 220, 128 + (i * 31) % 72, (i % 3) * .6 + .7, '#f3d68a', 'opacity=".7"');
      s += moon('crescent', 262, 150, 13, '#e8c86a', 'transparent');
      // its rim, the four inside walls going down, the velvet floor; the lid's two strap hinges over the back rim
      s += bxDefs + shadow(180, 486, 176, 14, .7) + R(16, 220, 328, 256, 'url(#gLacquer)', 'rx="6"') + R(16, 220, 328, 256, '#000', 'rx="6" filter="url(#fGrain)"') + R(16, 220, 328, 5, 'url(#gGold)', 'rx="2"')
        + R(28, 232, 304, 232, '#120a22') + P('M28 232h304l-20 20H48z', '#2a1a40') + P('M28 232l20 20v192l-20 20z', '#1a1030') + P('M332 232l-20 20v192l20 20z', '#0a0614') + P('M28 464l20-20h264l20 20z', '#08040e')
        + R(48, 252, 264, 192, 'url(#gVelvet)', 'filter="url(#fCloth)"') + R(48, 252, 264, 192, 'url(#bxShadeL)', 'opacity=".6"') + R(48, 252, 264, 18, '#000', 'opacity=".35"')
        + [88, 236].map(x => hinge2d(x, 220, 36, 46, 26)).join('');
      // the note, folded open
      s += shadow(180, 352, 70, 7, .5) + '<g transform="rotate(-3 180 316)">' + R(105, 274, 150, 84, '#f1e6cc', 'rx="2"') + R(105, 274, 150, 84, '#000', 'filter="url(#fGrain)"')
        + T(180, 304, 13.5, '#4a3020', 'Three feet stand firm.', 'font-family="Georgia,serif" font-style="italic" font-weight="400"') + T(180, 330, 13.5, '#4a3020', 'One turns.', 'font-family="Georgia,serif" font-style="italic" font-weight="400"') + [112, 248].map(x => C(x + .8, 282, 3.4, '#000', 'opacity=".4"') + C(x, 281, 3.4, 'url(#gGold)') + C(x - 1, 280, 1, '#fff', 'opacity=".7"')).join('') + '</g>';   // pinned at its corners
      // the key's groove in the velvet
      const bed = d => `<g transform="translate(184 409) rotate(30) scale(2.75) translate(-24 -24)"><g transform="rotate(-30 24 24)">${d}</g></g>`;
      s += bed(P('M3.4 20.9h37.9v5.4h-1.2v4.6h-4.9v-4.6h-1.2v6.2h-4.9v-6.2H3.4z', '#12040c') + P('M3.4 20.9h37.9', 'none', 'stroke="#000" stroke-width=".7" opacity=".7"') + P('M3.4 26.3h26.3M30.1 32.5h4.9M35.2 30.9h4.9', 'none', 'stroke="#a04068" stroke-width=".45" opacity=".55"'));
      if (!done(st, 'shaft')) s += item('shaft', 184, 409, 2.75, 30);   // the same key as on the shelf: threaded end, two teeth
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
  // the night outside a doorway, clipped to it. kind: street (the lamp shop), yard (the post office), alley (the theatre)
  const DK_STARS = [[14, 18], [52, 40], [88, 12], [130, 34], [170, 20], [212, 46], [250, 14], [290, 36], [330, 22], [30, 70], [110, 64], [196, 76], [276, 70], [342, 58], [70, 96], [232, 100], [150, 110], [312, 112]];
  function dkNight(x, y, w, h, kind, id) {
    let s = `<defs><clipPath id="dkc${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath></defs><g clip-path="url(#dkc${id})">`;
    s += R(x, y, w, h, 'url(#gSky)') + DK_STARS.map(([sx, sy], i) => C(sx, 100 + sy, i % 3 ? .9 : 1.4, '#f4efd8', `opacity="${.4 + (i % 4) * .15}"`)).join('');
    const gnd = y + h, cob = (y0, col) => { let c = R(x, y0, w, gnd - y0, col); for (let yy = y0 + 6, k = 6; yy < gnd; k *= 1.35, yy += k) c += Ln(x, yy, x + w, yy, '#000', 1, 'stroke-opacity=".22"'); return c + Art.boards(gnd, y0, 180, 250, 26, '#000', .16); };
    if (kind === 'street') {
      // one street, fixed in the world: the doorway and the door's glass look onto the same houses, moon and lamp
      { const x = 100, w = 160;
      // the far pavement at 292; houses across the road, a lit window or two; a street lamp on the kerb
      s += moon('full', x + w * .78, 162, 11) + glow(x + w * .78, 162, 60, 'White', .35);
      s += R(x - 20, 150, w + 40, 142, '#2a2238') + R(x - 20, 150, w + 40, 142, 'url(#pBrick)', 'opacity=".35"') + P(`M${x - 20} 150h${w + 40}l-12-16H${x - 8}z`, '#1a1428');
      for (const [wx, wy, lit] of [[x + 10, 176, 1], [x + 58, 176, 0], [x + 104, 176, 0], [x + 10, 232, 0], [x + 58, 232, 1], [x + 104, 232, 0]]) s += R(wx, wy, 24, 34, lit ? '#ffcf7a' : '#141a2e') + R(wx, wy, 24, 34, 'none', 'stroke="#4a3a4a" stroke-width="2"') + Ln(wx + 12, wy, wx + 12, wy + 34, '#4a3a4a', 1.4) + (lit ? glow(wx + 12, wy + 17, 30, 'Warm', .5) : '');
      s += R(x, 286, w, 8, '#3a3644') + cob(294, '#1e1c28') + R(x, 294, w, 3, '#000', 'opacity=".4"');
      const lx = x + w * .3; s += R(lx - 2, 196, 4, 96, '#14161a') + P(`M${lx - 9} 196h18l-4-16h-10z`, '#ffe9b8') + P(`M${lx - 11} 196h22M${lx - 6} 180h12`, 'none', 'stroke="#14161a" stroke-width="2.4"') + glow(lx, 190, 70, 'Warm', .8) + E(lx, 300, 40, 6, '#ffcf7a', 'opacity=".12"');
      }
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
  // the shop door's sign on its string, inside the glass; its lock and handle
  const SHOP_DOOR = { x: 100, y: 116, w: 160, h: 386 };
  const shopSign = () => C(180, 127, 3, '#6a4a20') + C(179.4, 126.4, 1, '#e8c86a') + P('M180 128v5.6a2.2 2.2 0 0 1-4.4 0', 'none', 'stroke="#c99a3e" stroke-width="1.6" stroke-linecap="round"') + Ln(178, 135.4, 138, 156, '#c8b898', 1.2) + Ln(178, 135.4, 222, 156, '#c8b898', 1.2) + R(122, 159, 120, 46, '#000', 'rx="4" opacity=".3"') + R(120, 156, 120, 46, '#7a1a1a', 'rx="4"') + T(180, 179, 20, '#f4e8c8', 'CLOSED', 'letter-spacing="3" font-family="Georgia,serif"');
  const shopLock = () => R(166, 322, 44, 56, 'url(#gBrassBody)', 'rx="6"') + C(188, 342, 5, '#1a0c04') + P('M185.6 342h4.8l1.6 12h-8z', '#1a0c04') + C(228, 355, 10, '#000', 'opacity=".3" filter="url(#fSoft)"') + C(226, 352, 10, 'url(#gBrassRim)');
  const pendant = (x, on) => E(x, 87, 7, 2.5, '#2a2620') + Ln(x, 86, x, 70 + 2, '#1a1a1a', 2) + R(x - 4, 66, 8, 6, '#2a2620', 'rx="1"') + P(`M${x - 22} 92c0-14 10-22 22-22s22 8 22 22z`, '#2e4a40') + P(`M${x - 18} 88c2-8 8-13 14-14`, 'none', 'stroke="#fff" stroke-opacity=".18" stroke-width="2"') + E(x, 92, 22, 4, on ? '#fff3c8' : '#3a3a30') + (on ? glow(x, 100, 190, 'Warm', 1) : '');
  const shopLight = st => powered(st) ? R(0, 0, W, H, '#ffcf7a', 'opacity=".06" style="mix-blend-mode:screen" pointer-events="none"') : R(0, 0, W, H, '#0a1418', 'opacity=".3" pointer-events="none"');
  // a lantern for the shelves: ring handle, brass top, glass with a wick, a base
  // the rag hung over the easel's ledge (its top face y 334-340, its front 340-350; the left front leg runs down behind it):
  // the top lies on the ledge and bends over its front edge, the rest hangs in loose folds to an uneven hem, one corner longer;
  // its shadow on the ledge and on the leg. Paint smeared along the folds
  function easelRag() {
    const c = '#d6c6a0', d = '#8a7850', l = '#efe2c0';
    const hem = 'M100 341C99 352 101 360 99 368Q105 372 111 368.6Q117 375 124 371.6Q131 379 138 377Q144 385 150 387Q154 401 158.6 398.6Q160.4 380 162 362C162 352 160 347 161 341z';
    const folds = [[112, 116, 369], [128, 134, 376], [145, 152, 390]];
    let s = E(132, 334.6, 32, 1.8, '#000', 'opacity=".3"') + P('M161 341q5 1 5 5t-5 4z', '#000', 'opacity=".2"')   // its shadow on the ledge, top and front
      + P('M110 398c2 4 4 10 3 16l5-1c0-6-1-11-4-16z', '#000', 'opacity=".2"');   // and on the leg under the hem
    // the part lying on top of the ledge, bunched; the roll over the front edge, lit from above and shading into the hanging part
    s += P('M100 337Q103 328 112 330Q118 326 126 329.5Q134 327 142 330Q152 328.6 158 333L161 337z', c)
      + P('M99 336Q130 332.6 162 336Q163.4 340 161 342Q150 340.6 140 342.4Q128 340.4 116 342.6Q108 340.8 100 342.2Q97.6 340 99 336z', c)
      + P('M99.4 336Q130 332.6 161.6 336Q162 337.6 161.4 338.6Q130 335.6 99.8 338.8Q99 337.6 99.4 336z', l, 'opacity=".8"')
      + P(hem, c)
      // folds run from the top, over the roll and down the hanging part, so it reads as one cloth
      + folds.map(([x0, x1, y1]) => P(`M${x0 - 2.6} 331C${x0 - 3} 350 ${x1 + 1} 366 ${x1 - 1.6} ${y1}L${x1 + 2.4} ${y1 + 1}C${x1 + 4} 366 ${x0 + 1} 350 ${x0 + 1.6} 331z`, d, 'opacity=".38"')).join('')
      + folds.map(([x0, x1, y1]) => P(`M${x0 + 5} 334C${x0 + 5} 352 ${x1 + 7} 366 ${x1 + 5.6} ${y1 - 3}`, 'none', `stroke="${l}" stroke-width="1.6" stroke-linecap="round" opacity=".5"`)).join('')
      // paint, smeared across the folds and fading out at both ends
      + P('M115 345Q121 357 132 367', 'none', 'stroke="url(#gSmR)" stroke-width="4.4"') + P('M137 350Q145 362 151 378', 'none', 'stroke="url(#gSmB)" stroke-width="3.8"') + P('M122 358Q127 364 128 373', 'none', 'stroke="url(#gSmY)" stroke-width="3.2"')
      + P('M108 333.4q6-2.4 12-1M128 332q6-2 12 0M146 333q5-2 9 0', 'none', `stroke="${d}" stroke-width=".9" opacity=".6"`);
    return s;
  }
  const shopLamp = (x, y, s = 1, col = '#2e2a26') => `<g transform="translate(${x} ${y}) scale(${s})">` + P('M-6 -30c0-9 12-9 12 0', 'none', `stroke="${col}" stroke-width="2"`) + P('M-14 -30h28l-5 8h-18z', col) + R(-13, -22, 26, 34, '#a8c4c8', 'rx="4" opacity=".3"')
    + R(-2, 2, 4, 8, '#e8e0cc', 'opacity=".7"') + P('M-13 -22v34M13 -22v34', 'none', `stroke="${col}" stroke-width="2.4"`) + R(-16, 12, 32, 10, col, 'rx="3"') + R(-13, -22, 26, 34, 'url(#gGlass)', 'rx="4"') + '</g>';
  // a small bracket under a wall shelf
  const shelfBracket = (x, y) => P(`M${x - 2} ${y}h4v14l-14 -14z`, '#3a2414');
  // the shades hanging over the lamp shelves: a globe, a bell, a tulip, a drum; each on its cord from the ceiling
  function shopShade(x, i, on) {
    const glass = on ? '#ffeebb' : '#c8dce0', op = on ? .75 : .2, rim = '#8a6420';
    let s = E(x, 88, 6, 2.2, '#2a2620') + Ln(x, 87, x, 146, '#1a1a1a', 1.6) + R(x - 5, 144, 10, 8, 'url(#gGold)', 'rx="1"');
    const shape = [`M${x - 6} 154c-30 6-34 50-14 60h40c20-10 16-54-14-60z`, `M${x - 30} 214c0-40 12-62 30-62s30 22 30 62z`, `M${x - 6} 152c-16 6-26 24-24 44 2 14 12 20 30 20s28-6 30-20c2-20-8-38-24-44z`, `M${x - 26} 156h52l4 58h-60z`][i];
    s += R(x - 9, 150, 18, 6, 'url(#gGold)', 'rx="1"') + P(shape, glass, `opacity="${op}"`) + R(x - 2.6, 180, 5.2, 4, '#b8a070', `opacity="${on ? 1 : .6}"`) + P(`M${x - 2.6} 184c-6 3-7 9-5 12 2 4 13 4 15 0 2-3 1-9-5-12z`, on ? '#fffbe8' : '#d8d0b8', `opacity="${on ? 1 : .45}"`)
        + P(`M${x - 2} 185V192.4l.8-1.2.8 1.2.8-1.2.8 1.2.8-1.2V185`, 'none', `stroke="${on ? '#ff9a3a' : '#8a7a5a'}" stroke-width=".7" stroke-linejoin="round" opacity="${on ? 1 : .6}"`)
      + P(shape, 'url(#gGlass)') + P(shape, 'none', `stroke="${rim}" stroke-opacity=".5" stroke-width="1.2"`) + E(x, 214, i === 2 ? 22 : i === 0 ? 12 : 30, 2.4, rim, 'opacity=".8"')
      + P(i === 3 ? `M${x - 20} 200L${x - 18.4} 166` : `M${x - 18} ${[176, 196, 180][i]}c0-10 4-16 10-20`, 'none', 'stroke="#fff" stroke-opacity=".45" stroke-width="2.4" stroke-linecap="round"');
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
      if (!done(st, 'shopKey')) s += E(180, 498, 16, 2, '#000', 'opacity=".6"') + '<g transform="translate(0 498) scale(1 .45) translate(0 -498)">' + item('shopKey', 180, 488, .6, -8) + '</g>';   // lying on the floor
      // the lantern, the bell, the till
      if (!done(st, 'lantern')) s += shadow(76, 334, 28, 5) + item('lantern', 76, 290, 2.1);   // as it looks on the shelf: empty, clear glass

      s += shadow(152, 330, 20, 4) + E(152, 328, 18, 4, '#3a2a18') + P('M138 328c0-14 6-20 14-20s14 6 14 20z', 'url(#gGold)') + C(152, 306, 3, 'url(#gGold)') + P('M142 322c0-7 3-11 7-12', 'none', 'stroke="#fff" stroke-opacity=".5" stroke-width="1.6"');
      s += shadow(254, 332, 56, 6) + P('M208 330l6-58h80l6 58z', 'url(#gBrassBody)') + R(214, 236, 80, 38, 'url(#gBrassBody)', 'rx="6"') + R(222, 244, 64, 22, '#1a1208', 'rx="3"')
        + readout(254, 255, 14, '#f4e8c8', done(st, 'till') ? lockOf(st, 'till').pz.answer : st.run.pz.till?.v || '', lockOf(st, 'till').pz.answer, 'font-family="Georgia,serif"')
        + [...Array(12)].map((_, i) => C(236 + (i % 3) * 18, 279 + Math.floor(i / 3) * 9, 3.6, '#efe6d0')).join('')   // 1 to 9, C, 0, OK: as in its close-up + R(206, 326, 96, 8, '#5a3e10', 'rx="2"');
      // the till's drawer, shot out over the edge of the counter
      if (done(st, 'till')) s += shadow(254, 338, 54, 3) + R(208, 314, 92, 10, '#1a0e06') + E(232, 319, 6, 2, 'url(#gGold)') + E(270, 320, 6, 2, 'url(#gGold)') + [0, 1, 2, 3].map(i => R(211 + i * 22, 315, 20, 8, 'none', 'stroke="#5a3e10" stroke-width="1"')).join('') + R(204, 322, 100, 15, 'url(#gBrassBody)', 'rx="3"') + R(206, 323, 96, 1.4, '#fff3c8', 'opacity=".45"') + R(244, 327, 20, 5, '#5a3e10', 'rx="2"');   // its four compartments
      return s + shopLight(st) + vignette();
    },
    till(st) {
      const open = done(st, 'till');
      let s = R(0, 0, W, H, '#1a120c') + R(0, 560, W, 80, 'url(#gWoodLt)', 'filter="url(#fWood)"');
      s += shadow(180, 566, 160, 16, .7) + P('M30 560l14-110h272l14 110z', 'url(#gBrassBody)') + R(40, 70, 280, 390, 'url(#gBrassBody)', 'rx="20"') + R(40, 70, 280, 390, '#000', 'rx="20" filter="url(#fGrain)"')
        + R(40, 70, 280, 390, 'none', 'rx="20" stroke="#5a3e10" stroke-width="2"') + P('M60 90c40-30 200-30 240 0', 'none', 'stroke="#f6dc90" stroke-width="3" opacity=".6"');
      s += R(80, 116, 200, 74, '#1a1208', 'rx="10" data-read') + readout(180, 153, 40, '#f4e8c8', st.pz.v, lockOf(st, 'till').pz.answer, 'font-family="Georgia,serif"', 2);
      s += pad(118, 236, { gap: 62, size: 48, face: 'url(#gEnamel)', rim: '#6a4a14', ink: '#3a2410', ok: '#2a6a2a', clear: '#8a2a1a', round: true });
      // the drawer, shut or out with the coins in it
      if (!open) s += R(56, 476, 248, 52, '#5a3e10', 'rx="6"') + R(62, 482, 236, 40, 'url(#gBrassBody)', 'rx="4"') + R(160, 496, 40, 10, '#3a2410', 'rx="5"');
      else {
        s += '<g data-mv="tillOut">';
        s += R(46, 470, 268, 82, '#3a2410', 'rx="6"') + R(54, 476, 252, 58, '#1a0e06', 'rx="4"') + R(46, 534, 268, 18, 'url(#gBrassBody)', 'rx="4"');
        for (let i = 0; i < 4; i++) s += R(62 + i * 62, 480, 54, 50, 'none', 'stroke="#5a3e10" stroke-width="2"');
        for (const [x, y] of [[78, 506], [90, 500], [204, 510], [262, 504], [276, 512]]) s += E(x, y, 10, 4, 'url(#gGold)');
        if (!done(st, 'fuse')) s += item('fuse', 213, 504, 1);   // in the third compartment, clear of the dividers
        s += '</g>';
      }
      return s + shopLight(st) + vignette(.9);
    },
    shelves(st) {
      const on = powered(st), strong = done(st, 'light');
      let s = shopRoom();
      // hanging lamps for sale, each with a price tag tied to its rim; once taken, only the strings hang there
      const tagsTaken = done(st, 'tags');
      [75, 145, 215, 285].forEach((x, i) => {
        s += shopShade(x, i, on) + Ln(x, 215, x + 4, tagsTaken ? 246 : 256, '#c8b898', 1);
        if (!tagsTaken) s += `<g transform="rotate(${[-8, 6, -4, 9][i]} ${x + 4} 256)">` + P(`M${x - 10} 262l14-8 14 8v32h-28z`, '#efe2c4') + C(x + 4, 262, 2, '#6a5a40') + R(x - 10, 290, 28, 4, '#000', 'opacity=".08"') + '</g>';
      });
      // the pencilled prices: too faint for a candle; the lantern's light shows them
      const nums = st.L.tags.map((n, i) => T([79, 149, 219, 289][i], 280, 16, '#5e5868', n, 'font-family="Georgia,serif" font-style="italic"')).join('');
      if (tagsTaken) { /* on the shelf now */ }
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
      // the sign hung inside the glass, the lock and the handle: drawn once, on the door shut or on it open
      let s = shopRoom() + pendant(180, on);
      // a price list pinned by the door
      s += dkHung(30, 120, 50, 80, 1, .3) + R(30, 120, 50, 80, '#efe2c4', 'opacity=".95"') + ['LAMPS', 'OIL', 'WICKS'].map((w, i) => T(55, 140 + i * 20, 9, '#3a3040', w, 'letter-spacing="1"')).join('') + C(55, 125, 2.4, '#c8402a');
      // the doorway; open at the end, the door swung in on its hinges and the night street beyond
      s += R(92, 108, 176, 394, '#1a1410') + R(92, 108, 176, 4, '#3a2a20');
      if (out) {
        s += dkNight(100, 116, 160, 386, 'street', 'ls2') + R(100, 492, 160, 10, '#2a2420');
      } else {
        // the door: glass in the top half; the shutter down outside, or rolled up once the power's back
        s += R(100, 116, 160, 386, 'url(#gWood)', 'filter="url(#fWoodV)"');
        if (on) s += (st.leaf ? R(116, 132, 128, 172, '#141a26') : dkNight(116, 132, 128, 172, 'street', 'ls1')) + R(116, 132, 128, 12, '#4a5058') + R(116, 142, 128, 3, '#2a2e34');
        else { s += R(116, 132, 128, 172, '#2a2e34'); for (let y = 136; y < 304; y += 10) s += R(116, y, 128, 5, '#4a5058'); }
        s += R(116, 132, 128, 172, 'url(#gGlass)') + R(116, 304, 128, 6, '#1a1410') + R(118, 330, 124, 150, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"');
        s += shopSign() + dkHung(166, 322, 44, 56, 6, .35) + shopLock();
      }
      // the fuse box, its cable running up to the ceiling
      s += '<g transform="translate(12 0)">' + dkConduit(318, 92, 202) + dkHung(264, 200, 72, 102) + R(264, 200, 72, 102, 'url(#gGrey)', 'rx="4"') + R(264, 200, 72, 102, '#000', 'rx="4" filter="url(#fGrain)"') + dkScrews([[269, 205], [331, 205], [269, 297], [331, 297]]);
      // three fuse holders, each a pair of clips; the fuses in them are the glass fuse you carry, standing up. The right-hand
      // holder is empty until you put yours in
      const fuseUp = x => R(x - 4, 224, 8, 28, '#bfe3ff', 'rx="2" opacity=".6"') + Ln(x, 225, x, 251, '#c46a3a', 1.2) + R(x - 5, 218, 10, 8, '#c0c6cc', 'rx="1.5"') + R(x - 5, 250, 10, 8, '#c0c6cc', 'rx="1.5"');
      s += R(272, 210, 56, 80, '#1a1c20', 'rx="2"') + [285, 300, 315].map(x => R(x - 6, 216, 12, 4, '#5a5e64') + R(x - 6, 256, 12, 4, '#5a5e64')).join('') + fuseUp(285) + fuseUp(300) + (on ? fuseUp(315) : '')
        // the main switch: a lever on its plate, down for off, thrown up for on; the lamp beside it
        + R(280, 272, 16, 20, '#3a3e44', 'rx="2"') + `<g data-mv="lever"><g transform="rotate(${on ? 0 : 180} 288 282)">` + Ln(288, 282, 288, 268, '#9aa4ae', 3) + R(284, 262, 8, 8, '#c8402a', 'rx="2"') + '</g></g>' + C(288, 282, 2.4, '#1a1c20')
        + T(288, 298, 5, '#c0c6cc', on ? 'ON' : 'OFF', 'font-weight="700" letter-spacing=".5"')
        + C(316, 282, 4, on ? '#4dff88' : '#5a1a1a') + (on ? glow(316, 282, 20, 'Green', .9) : '') + '</g>';   // the box, clear of the door frame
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
  // the suitcase seen from above: straps, the brass dial plate, and the front edge with its two catches. Opened, the catches
  // spring up and the lid lifts off the front edge: the red lining shows, the screwdriver handle in it. One drawing, room and close-up
  function caseFace(st, lock = '') {
    const open = done(st, 'caseDial');
    // the lid, as seen from above: leather, stitching, the two straps, the brass plate and its lock
    const lid = R(14, 190, 332, 270, '#6a3a1e', 'rx="18"') + R(14, 190, 332, 270, '#000', 'rx="18" filter="url(#fGrain)"') + R(14, 190, 332, 270, 'none', 'rx="18" stroke="#3a1e0c" stroke-width="4"')
      + R(28, 204, 304, 206, 'none', 'rx="12" stroke="#d6a94a" stroke-opacity=".35" stroke-width="2" stroke-dasharray="6 5"')
      + [92, 268].map(x => R(x - 12, 190, 24, 226, '#3a1e0c')).join('')
      + R(96, 228, 168, 150, 'url(#gBrassBody)', 'rx="14"') + R(96, 228, 168, 150, 'none', 'rx="14" stroke="#5a3e10" stroke-width="2"') + lock;
    if (!open) return lid + R(14, 416, 332, 44, '#4a2814', 'rx="10"') + Ln(30, 422, 330, 422, '#2a1408', 2) + [92, 268].map(x => R(x - 16, 408, 32, 22, 'url(#gGold)', 'rx="3"') + R(x - 4, 424, 8, 4, '#5a3e10')).join('');
    // open: the case below, lined in red, the catches sprung on its front edge, the screwdriver handle lying in it; the lid
    // lifted on its hinges at the back, tilted away, so it shows shorter, still its top
    return R(14, 266, 332, 194, '#6a3a1e', 'rx="18"') + R(14, 266, 332, 194, 'none', 'rx="18" stroke="#3a1e0c" stroke-width="4"')
      + R(30, 282, 300, 144, '#7a2a3a', 'rx="8" filter="url(#fCloth)"') + P('M30 282h300l-22 34H52z', '#000', 'opacity=".55"') + P('M30 282l22 34v90l-22 20z', '#000', 'opacity=".3"') + P('M330 282l-22 34v90l22 20z', '#000', 'opacity=".42"') + P('M30 426l22-20h256l22 20z', '#ff9ab0', 'opacity=".13"') + R(52, 316, 256, 12, '#000', 'opacity=".3"') + R(52, 316, 256, 90, 'none', 'stroke="#3a0c18" stroke-opacity=".8" stroke-width="1.6"') + R(30, 282, 300, 144, 'none', 'rx="8" stroke="#c07a84" stroke-opacity=".5" stroke-width="1.6"')
      + R(14, 426, 332, 34, '#4a2814', 'rx="10"') + [92, 268].map(x => R(x - 6, 424, 12, 6, '#5a3e10') + `<g transform="rotate(14 ${x - 14} 428)">` + R(x - 13, 431, 28, 18, '#000', 'rx="3" opacity=".3"') + R(x - 14, 428, 28, 18, 'url(#gGold)', 'rx="3"') + R(x - 12, 429.4, 24, 1.4, '#fff3c8', 'opacity=".55"') + '</g>').join('')
      + (done(st, 'handle') ? '' : shadow(180, 396, 54, 4, .5) + item('handle', 180, 386, 1.1, 80))
      + '<g data-mv="caseLid"><g transform="translate(0 190) scale(1 .3) translate(0 -190)">' + lid + '</g></g>';
  }
  const train = {
    berth(st) {
      let s = compartment();
      // the luggage rack, the suitcase on it
      s += R(14, 132, 332, 5, 'url(#gGold)', 'rx="2"') + R(14, 142, 332, 3, 'url(#gGold)', 'rx="1.5"') + [30, 110, 190, 270, 340].map(x => Ln(x, 132, x - 4, 110, '#b68a3a', 2) + R(x - 9, 104, 10, 9, '#5a3e10', 'rx="2"') + R(x - 8, 104.6, 8, 1.4, '#d6a94a', 'opacity=".6"') + C(x - 4, 108.5, 1.3, '#d6a94a')).join('');
      // on the right of the rack, clear of the clock chip over the top middle
      // the suitcase: the same case as its close-up, drawn small, its catches up and lid lifted once opened
      s += shadow(290, 132, 40, 4) + '<g transform="translate(290 134) scale(.17) translate(-180 -460)">' + caseFace(st, lockWindows(st, 'caseDial', [128, 180, 232], 268, 40, 70, 40)) + '</g>' + glow(290, 110, 50, 'Warm', .35);
      // the window: night fields, poles, far lights, rain
      s += R(52, 148, 256, 158, '#2a1808', 'rx="16"') + R(62, 158, 236, 138, 'url(#gNight)', 'rx="10"')
        + P('M62 254c40-18 70-14 100-4s60 6 90-8 36-4 46-2v56H62z', '#070a18') + P('M62 270c50-10 110-6 236-14v40H62z', '#04060e')
        + [90, 170, 250].map(x => Ln(x, 206, x + 2, 262, '#04060e', 2.4) + Ln(x - 12, 212, x + 14, 212, '#04060e', 2)).join('')
        + [[120, 250, '#ffcf7a'], [216, 244, '#ffcf7a'], [270, 252, '#fff2d0']].map(([x, y, c]) => C(x, y, 2, c) + glow(x, y, 14, 'Candle', .8)).join('')
        + [...Array(18)].map((_, i) => { const x = 76 + (i * 41) % 212, y = 174 + (i * 53) % 106; return Ln(x, y, x - 10, y + 14, 'url(#gRain)', 1.1); }).join('')
        + R(62, 158, 236, 138, 'url(#gGlass)', 'rx="10" opacity=".55"') + R(62, 158, 236, 12, '#c8b48a', 'rx="4"') + R(62, 168, 236, 3, '#0006');
      // the fold-down table under the window, and the little recess behind it
      if (!done(st, 'tray')) s += '<g data-mv="trayUp">' + R(116, 302, 128, 36, 'url(#gWoodLt)', 'rx="3" filter="url(#fWoodV)"') + R(116, 302, 128, 36, 'none', 'rx="3" stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"') + R(170, 330, 20, 5, 'url(#gGold)', 'rx="2"') + '</g>';
      else {
        // folded down level: the wall it was stowed against, the hinge, and the table top coming out toward you
        s += R(116, 302, 128, 36, '#3a2414', 'rx="3"') + R(116, 302, 128, 8, '#000', 'opacity=".3"') + R(116, 334, 128, 4, '#8a929c')
          + '<g data-mv="trayDown">' + shadow(180, 362, 80, 4, .6) + P('M116 338h128l9 16H107z', 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(107, 354, 146, 5, '#6a4026') + R(107, 354, 146, 1.5, '#fff', 'opacity=".15"') + '</g>';
        if (!done(st, 'bit')) s += '<g data-mv="bitRoll">' + shadow(180, 349, 26, 2.4, .5) + item('bit', 180, 345, .95, 80) + '</g>';
      }
      // the berth: mattress, blanket over the front, pillow
      s += shadow(180, 470, 180, 10, .6) + R(14, 366, 332, 28, '#d8ccb0', 'rx="8"') + R(14, 366, 332, 28, '#000', 'rx="8" filter="url(#fCloth)" opacity=".4"')
        + P('M140 380h206v76c-40 8-160 8-206 0z', '#2a3a6a', 'filter="url(#fCloth)"') + P('M140 392h206', 'none', 'stroke="#d6a94a" stroke-opacity=".5" stroke-width="3"') + R(14, 392, 126, 64, '#3a2414', 'filter="url(#fWoodV)"');
      // the pillow lies on the mattress, puffed up, its shadow on the sheet under it; moved, it lies on the blanket the same way
      const pillow = x => E(x + 52, 387, 54, 3.4, '#000', 'opacity=".28"') + P(`M${x} 375c0-9 7-14 16-14h72c9 0 16 5 16 14v5c0 6-4 8-10 8H${x + 10}c-6 0-10-2-10-8z`, 'url(#gPillow)', 'filter="url(#fCloth)"') + P(`M${x + 14} 366q38-4 76 0`, 'none', 'stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"');
      if (!done(st, 'pillow')) s += pillow(30);
      else {
        s += '<g data-mv="pillowAside">' + pillow(232) + '</g>';
        if (!done(st, 'ticket')) s += E(76, 382, 26, 2.2, '#000', 'opacity=".2"') + '<g transform="translate(76 380) scale(1 .45) translate(-76 -380)">' + item('ticket', 76, 380, 1.2, -8) + '</g>';   // the same ticket as on the shelf, lying flat on the sheet
      }
      return s + trainLamp() + vignette();
    },
    case(st) {
      let s = R(0, 0, W, H, '#2a3a6a', 'filter="url(#fCloth)"') + R(0, 0, W, H, '#000', 'opacity=".35"');
      s += shadow(180, 470, 170, 20, .7) + caseFace(st, wheels(lockOf(st, 'caseDial').pz, st.pz, 180, 303, { w: 44, gap: 52 }));
      return s + glow(180, 40, 360, 'Warm', .55) + vignette(.9);
    },
    basin(st) {
      const fog = done(st, 'steam'), open = done(st, 'cupboard');
      let s = compartment();
      // a towel on its rail
      s += R(26, 196, 72, 5, 'url(#gSteel)', 'rx="2"') + P('M32 200h60v110c-10 6-50 6-60 0z', '#e8e0d0', 'filter="url(#fCloth)"') + P('M32 290h60', 'none', 'stroke="#8a3a3a" stroke-width="4"');
      // the mirror, clear or fogged, with what the steam shows
      s += R(104, 120, 152, 152, 'url(#gSteel)', 'rx="10"') + R(112, 128, 136, 136, 'url(#gMirror)', 'rx="6"') + P('M120 250l40-110M150 254l50-120', 'none', 'stroke="#fff" stroke-opacity=".12" stroke-width="8"');
      if (fog) s += '<g data-mv="water" opacity="0">' + R(186.6, 285, 3, 9, '#d8eef6', 'rx="1.5" opacity=".85"') + E(188, 293, 6, 1.6, '#d8eef6', 'opacity=".6"') + '</g>';
      if (fog) s += '<g data-mv="fog">' + R(112, 128, 136, 136, '#f2f2ee', 'rx="6" opacity=".62" filter="url(#fFuzz)"')
        // drawn with a fingertip: wide soft strokes wiped clear through the fog, a little wobbly, a drip running from each
        + '<g filter="url(#fChalk)">' + st.L.steam.map((k, i) => shape(k, 140 + i * 27, 196, 10, 'none', 'stroke="#7a8a96" stroke-width="4.6" stroke-linejoin="round" stroke-linecap="round" opacity=".85"')
          + Ln(140 + i * 27 + (i % 2 ? 3 : -2), 208, 140 + i * 27 + (i % 2 ? 3 : -2), 220 + (i * 5) % 12, '#7a8a96', 1.6, 'stroke-linecap="round" opacity=".6"')).join('') + '</g>' + '</g>';
      // the basin and its taps
      // a little washstand cabinet: an enamel top with the bowl set into it, a fixed panel, the cupboard below
      s += shadow(180, 462, 90, 6, .6) + R(104, 300, 152, 158, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(104, 300, 152, 158, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"')
        + R(118, 312, 124, 34, 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + R(118, 312, 124, 34, 'none', 'stroke="#1a0c04" stroke-opacity=".45" stroke-width="1.5"')
        + P('M104 288h152l8 10H96z', '#eceae4') + R(96, 298, 168, 8, 'url(#gEnamel)') + R(96, 306, 168, 3, '#0007') + E(180, 293, 54, 4.6, '#9aa09a') + E(180, 294, 44, 3, '#7a807a')
        + R(176, 270, 8, 22, 'url(#gSteel)', 'rx="3"') + P('M184 274h14v6h-8v6h-6z', 'url(#gSteel)') + R(170, 264, 20, 4, 'url(#gSteel)', 'rx="2"') + R(178, 266, 4, 5, 'url(#gSteel)') + C(180, 266, 3.4, '#c84a3a') + C(179, 265, 1.1, '#fff', 'opacity=".5"');   // the hot tap's handle, a red cap on it
      if (fog) s += [0, 1, 2].map(i => P(`M${172 + i * 8} ${270 - i * 4}c-6-12 6-18 0-30`, 'none', 'stroke="#fff" stroke-opacity=".35" stroke-width="4" stroke-linecap="round" filter="url(#fSoft)"')).join('');
      // the cupboard under it
      s += R(118, 354, 124, 104, '#0e0704', 'rx="3"');
      if (!open) s += R(120, 356, 59, 100, 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + R(181, 356, 59, 100, 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + R(173, 396, 14, 18, 'url(#gGold)', 'rx="2"') + C(HOLE.train.cupboard.at[0], HOLE.train.cupboard.at[1] - 2, 2, '#1a0c04') + R(HOLE.train.cupboard.at[0] - 1, HOLE.train.cupboard.at[1] - 2, 2, 6, '#1a0c04');
      else {
        s += R(122, 412, 116, 8, '#4a2c16') + R(122, 412, 116, 1.4, '#000', 'opacity=".35"') + R(122, 420, 116, 4, '#3a2414') + P('M120 356L94 348V466L120 456z', 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + P('M240 356L266 348V466L240 456z', 'url(#gWoodLt)', 'filter="url(#fWoodV)"')
          + P('M120 356L94 348V466L120 456zM240 356L266 348V466L240 456z', 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="1.5"');
        s += P('M247.2 394.2L254.8 391.8V411.2L247.2 413.6z', 'url(#gGold)') + P('M247.2 394.2L254.8 391.8V411.2L247.2 413.6z', 'none', 'stroke="#6a4a10" stroke-width=".8"') + E(251, 399.8, 1.9, 2.3, '#1a0c04') + P('M250.2 400.6L251.8 400.2V407L250.2 407.5z', '#1a0c04') + seatIn('cupKey', [251, 402.3], HOLE.train.cupboard.s, keyHang('cupKey'));   // the little key, left hanging in the lock on the open door (its hole, through the door's slant)
        if (!done(st, 'squareKey')) s += E(181, 417.4, 18, 2.6, '#000', 'opacity=".6" filter="url(#fSoft)"') + '<g transform="translate(0 420) scale(1 .3) translate(0 -420)">' + item('squareKey', 180, 408, .85, 25) + '</g>';   // lying flat along the shelf board, handle and shaft both on it, seen a little from above; its shadow right under it
      }
      // the reading lamp
      s += R(304, 228, 16, 26, 'url(#gGold)', 'rx="4"') + C(312, 234, 1.6, '#5a3e10') + C(312, 248, 1.6, '#5a3e10') + R(309, 208, 6, 22, 'url(#gGold)') + E(312, 210, 24, 4, '#2a1a12')
        + P('M290 152h44l8 58h-60z', '#7a2a2a') + P('M290 152h44l8 58h-60z', '#000', 'filter="url(#fCloth)" opacity=".4"') + E(312, 152, 22, 3, '#5a1a1a');
      return s + trainLamp() + vignette();
    },
    door(st) {
      const out = done(st, 'out'), vent = done(st, 'vent');
      let s = compartment();
      // the air vent, high on the wall above your coat, inside its panel and clear of the door frame: four screws at its corners (the
      // first is where the screwdriver goes, HOLE.train.vent). Once open, its grille lies on the floor below it, the same grille seen flat
      const V = { x: 28, y: 106, w: 52, h: 30 }, screws = [[V.x + 4, V.y + 4], [V.x + V.w - 4, V.y + 4], [V.x + 4, V.y + V.h - 4], [V.x + V.w - 4, V.y + V.h - 4]];
      // each screw a domed head with its slot, each slot at its own angle, as the screwdriver's blade meets it (SLOTS in js/actions.js)
      if (!vent) s += '<g data-mv="grille">' + shadow(V.x + V.w / 2, V.y + V.h + 2, V.w / 2, 2, .4) + R(V.x, V.y, V.w, V.h, 'url(#gSteel)', 'rx="3"') + [0, 1, 2, 3].map(i => R(V.x + 6, V.y + 8 + i * 5, V.w - 12, 2.6, '#3a4048')).join('') + '</g>'
        + screws.map(([x, y], i) => `<g data-mv="s${i}">` + C(x, y, 3, '#1a1e22') + C(x, y, 2.4, '#aab4be') + C(x - .7, y - .7, .9, '#fff', 'opacity=".6"') + `<path d="M${x - 2.2} ${y}h4.4" stroke="#1a1e22" stroke-width=".9" transform="rotate(${[-30, -50, -40, -25][i]} ${x} ${y})"/>` + '</g>').join('');
      else {
        s += R(V.x, V.y, V.w, V.h, '#05040a', 'rx="3"') + R(V.x + 2, V.y + 2, V.w - 4, 4, '#000', 'opacity=".5"') + screws.map(([x, y]) => C(x, y, 1.2, '#2a2e34')).join('');   // the empty holes the screws came out of
        if (!done(st, 'cupKey')) s += item('cupKey', 53, 121, .6, 10);
        s += '<g data-mv="grilleDown">' + shadow(60, 508, 32, 4, .5) + P('M34 494L86 493L93 507L28 508z', 'url(#gSteel)') + [0, 1, 2, 3].map(i => Ln(38 + i * .8, 496.5 + i * 2.8, 85 + i * 1.4, 495.5 + i * 2.8, '#3a4048', 1.4)).join('') + P('M28 508L93 507v2.4L28 510.4z', '#3a4048')
          + [[40, 500], [62, 503], [80, 499], [70, 509]].map(([x, y]) => C(x, y, 2, '#aab4be') + C(x, y, 2, 'none', 'stroke="#1a1e22" stroke-width=".8"')).join('') + '</g>'   // the four screws, dropped with it
          + '<g data-mv="driverDown">' + shadow(168, 522, 30, 3, .5) + '<g transform="translate(0 522) scale(1 0.55) translate(0 -522)">' + item('driver', 168, 514, .75, -6) + '</g>' + '</g>';   // the screwdriver, put down by the fallen grille
      }
      // the sliding door and its corridor window
      s += R(86, 118, 188, 354, '#1a0e06');
      if (out) {
        // slid back into the wall: the corridor, its windows on the night, a brass rail, the carpet running along
        s += '<clipPath id="litTrainDoor"><rect x="94" y="126" width="172" height="340"/></clipPath><g clip-path="url(#litTrainDoor)">'
          + R(94, 126, 172, 340, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(94, 126, 172, 22, '#e6d8bc') + R(94, 148, 172, 3, '#b89a5a')
          + [[100, 172], [186, 172]].map(([x, y]) => R(x - 4, y - 4, 82, 104, '#2a1808', 'rx="10"') + R(x, y, 74, 96, 'url(#gNight)', 'rx="8"') + P(`M${x} ${y + 76}c20-8 40-6 74-12v32H${x}z`, '#05081a')
            + [0, 1, 2, 3, 4].map(i => Ln(x + 8 + i * 15, y + 10 + (i * 23) % 50, x + 2 + i * 15, y + 22 + (i * 23) % 50, 'url(#gRain)', 1.1)).join('') + R(x, y, 74, 96, 'url(#gGlass)', 'rx="8" opacity=".5"')).join('')
          + R(94, 300, 172, 5, 'url(#gGold)', 'rx="2"') + [120, 240].map(x => R(x - 2, 304, 4, 10, '#8a6420')).join('') + R(94, 318, 172, 112, '#000', 'opacity=".18"')
          + R(94, 430, 172, 36, '#5a2236', 'filter="url(#fCloth)"') + R(94, 430, 172, 4, '#000', 'opacity=".4"') + Ln(94, 440, 266, 440, '#d6a94a', 1.5, 'stroke-opacity=".3"')
          + glow(180, 140, 120, 'Warm', .7) + '</g>'
          + P('M94 472H266L300 570H60z', '#ffcf7a', 'opacity=".08" style="mix-blend-mode:screen" pointer-events="none"');
      }
      else s += '<g>' + R(94, 126, 172, 340, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(120, 144, 120, 116, '#0a0c14') + R(120, 144, 120, 116, 'url(#gGlass)')
        + [...Array(7)].map((_, i) => R(120, 146 + i * 16, 120, 9, '#c8b48a', 'opacity=".85"')).join('') + R(120, 274, 120, 170, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2" rx="3"')
        + R(222, 294, 36, 46, 'url(#gSteel)', 'rx="5"') + R(222, 294, 36, 46, 'none', 'rx="5" stroke="#3a4048"') + R(231, 308, 18, 18, '#1a1e22', 'rx="2"') + R(236, 313, 8, 8, '#5a626c') + R(236, 313, 8, 2, '#fff', 'opacity=".3"') + '</g>';   // a guard's square-arbor lock: the square stands in its recess, for the hollow end of his key
      // the button panel by the door
      const solved = done(st, 'buttons');
      const bpz = lockOf(st, 'buttons').pz, lit = solved ? bpz.answer.length : (st.run.pz.buttons?.v || []).length;   // as close up: four lights over four buttons, two by two
      s += R(280, 244, 60, 96, 'url(#gBrassBody)', 'rx="8"') + [0, 1, 2, 3].map(i => C(298 + i * 8, 256, 2.6, i < lit ? '#ffe08a' : '#2a1c10', 'stroke="#000" stroke-opacity=".5" stroke-width=".5"')).join('') + (lit ? glow(310, 256, 18, 'Warm', .9) : '');
      bpz.keys.forEach((k, i) => { const x = 296 + (i % 2) * 28, y = 280 + Math.floor(i / 2) * 32; s += C(x, y, 11, 'url(#gEnamel)') + shape(k, x, y, 5, '#3a2410'); });
      // your coat on a hook
      s += C(52, 156, 5, 'url(#gGold)') + coat(53, 158, 13, 31, 326, { fill: '#3a3046', ink: '#1a1622', sl: 13, tc: .62 }) + P('M37 240c-2 30-3 56-3 84M46 210c-2 40-2 80 0 114M64 214c2 40 4 80 4 110', 'none', 'stroke="#1a1622" stroke-opacity=".5" stroke-width="2"') + P('M22 326h62', 'none', 'stroke="#1a1622" stroke-width="3"') + P('M46 160l6 40 6-40', 'none', 'stroke="#1a1622" stroke-width="3"');   // folds and a shaded side: cloth, not a flat shape
      return s + trainLamp() + vignette();
    },
    buttons(st) {
      const pz = lockOf(st, 'buttons').pz, solved = done(st, 'buttons');
      let s = R(0, 0, W, H, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(0, 0, W, H, '#000', 'opacity=".3"');
      s += dkHung(24, 200, 312, 260, 26, .45) + R(24, 200, 312, 260, 'url(#gBrassBody)', 'rx="26"') + R(24, 200, 312, 260, '#000', 'rx="26" filter="url(#fGrain)"') + R(24, 200, 312, 260, 'none', 'rx="26" stroke="#5a3e10" stroke-width="2"');
      s += progress(pz.answer.length, st.pz.v.length, solved, 180, 244);
      pz.keys.forEach((k, i) => {
        const x = 124 + (i % 2) * 112, y = 314 + Math.floor(i / 2) * 92, d = solved || st.pz.v.includes(k) ? 4 : 0;
        s += `<g data-pz="${k}" class="pzk" role="button" aria-label="${k} button">` + shadow(x, y + 30, 32, 8, .6) + C(x, y + d, 32, 'url(#gBrassRim)') + C(x, y + d, 26, 'url(#gEnamel)')
          + shape(k, x, y + d, 12, '#3a2410') + C(x, y + d, 26, 'url(#gDome)', 'opacity=".35"') + C(x, y, 36, 'transparent') + '</g>';
      });
      return s + glow(180, 40, 380, 'Warm', .5) + vignette(.9);
    },
  };

  // ------------------------------------------------------------------ THE COMPASS BOX
  // an old sea chest on a chart table; a ship's lamp to one side
  function chestScene(st, inner) {
    let s = R(0, 0, W, H, '#0a0c14') + once(glow(180, 280, 360, 'Warm', .22))
      + R(0, 404, W, 236, 'url(#gWoodDk)', 'filter="url(#fWood)"') + R(0, 404, W, 6, '#3a2010')
      + once(P('M14 452h332l14 188H0z', '#d8c8a0') + P('M14 452h332l14 188H0z', '#000', 'filter="url(#fGrain)" opacity=".7"')
      + P('M40 500c40-20 80 10 120-6s70-14 110 4 40 30 60 20', 'none', 'stroke="#6a5a40" stroke-opacity=".5" stroke-width="2"') + P('M60 560c50-10 90 8 150-2s90 4 130-6', 'none', 'stroke="#6a5a40" stroke-opacity=".4" stroke-width="2" stroke-dasharray="4 4"'));
    // the foot of the picture fades into the dark under it (the pale paper would end there in a hard line); in the room run
    // on beside the picture as well
    s += '<linearGradient id="chFoot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".3" stop-color="#000" stop-opacity=".1"/><stop offset=".6" stop-color="#000" stop-opacity=".4"/><stop offset=".85" stop-color="#000" stop-opacity=".78"/><stop offset="1" stop-color="#000"/></linearGradient>'
      + R(0, 491, W, 150, 'url(#chFoot)');   // the paper fades out over about twice the height, gently, with no dark band
    s += bxDefs + '<!--box-->' + bxRest('R');
    // the chest: lid seen from above (lifted once its lock is open), then the face; brass corners and bands
    if (done(st, 'lidDial')) s += bxOpenLid({ inner: '#2a1208', wall: 'url(#gWoodLt)', lid: 'url(#gWood)', lidFx: 'filter="url(#fWood)"' }, st);
    else s += P('M66 150h228l16 76H50z', 'url(#gWoodLt)', 'filter="url(#fWood)"') + P('M66 150h228l16 76H50z', '#000', 'opacity=".2"') + [118, 242].map(x => P(`M${x - 8} 150h16l3 76h-22z`, 'url(#gGold)')).join('');
    s += R(50, 226, 260, 246, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(50, 226, 260, 246, '#000', 'opacity=".15"') + R(50, 226, 260, 8, 'url(#gGold)') + R(50, 464, 260, 8, 'url(#gGold)');
    // planks, one above another, each its own shade; a nail every hand's width along the brass bands; the edges bevelled
    [234, 290, 352, 414].forEach((y, i) => { s += R(50, y, 260, [56, 62, 62, 50][i], '#000', `opacity="${[.04, .12, .02, .1][i]}"`); if (i) s += R(50, y - 1.4, 260, 1.8, '#140800', 'opacity=".75"') + R(50, y + .4, 260, 1, '#ffd9a0', 'opacity=".14"'); });
    for (let x = 64; x < 300; x += 24) s += C(x, 230, 1.5, '#5a3a0a') + C(x - .4, 229.6, .6, '#fff', 'opacity=".5"') + C(x, 468, 1.5, '#5a3a0a') + C(x - .4, 467.6, .6, '#fff', 'opacity=".5"');
    s += mbBevel(50, 226, 260, 246, 6);
    for (const [x, y] of [[50, 226], [278, 226], [50, 440], [278, 440]]) s += R(x, y, 32, 32, 'url(#gGold)', 'rx="3"') + R(x + 2, y + 2, 28, 28, 'none', 'rx="2" stroke="#fff" stroke-opacity=".3" stroke-width="1"') + R(x, y + 29, 32, 3, '#000', 'opacity=".3"')
      + [[8, 8], [24, 8], [8, 24], [24, 24]].map(([dx, dy]) => C(x + dx, y + dy, 2.2, '#6a4a10') + C(x + dx - .6, y + dy - .6, .9, '#fff', 'opacity=".55"')).join('');
    s += bxShade('R') + inner;
    return s + '<!--/box-->' + glow(400, 180, 460, 'Candle', .8) + vignette(1.1);
  }
  const rosePts = (cx, cy, r) => [0, 90, 180, 270].map(a => { const t = a * Math.PI / 180, x = Math.sin(t), y = -Math.cos(t); return P(`M${cx} ${cy}L${cx + x * r - y * r * .18} ${cy + y * r + x * r * .18}L${cx + x * r} ${cy + y * r}z`, '#efe2c4') + P(`M${cx} ${cy}L${cx + x * r + y * r * .18} ${cy + y * r - x * r * .18}L${cx + x * r} ${cy + y * r}z`, '#8a3a2a'); }).join('');
  const chest = {
    front(st) {
      const open = done(st, 'rose');
      let s = C(180, 330, 54, 'url(#gBrassRim)') + C(180, 330, 46, '#efe2c4') + C(180, 330, 46, '#000', 'filter="url(#fGrain)" opacity=".5"') + rosePts(180, 330, 40) + C(180, 330, 4, 'url(#gGold)') + roomDots(st, 'rose', 180, 393, .45)
        + [['N', 180, 280], ['E', 230, 330], ['S', 180, 380], ['W', 130, 330]].map(([t, x, y]) => T(x, y, 10, '#3a2410', t, 'font-family="Georgia,serif"')).join('');
      // a drawer with no handle, flush in the face; the compass springs it out towards you
      if (!open) s += R(92, 404, 176, 52, '#2a1608', 'rx="3"') + R(96, 408, 168, 44, 'url(#gWoodLt)', 'rx="2" filter="url(#fWood)"') + R(96, 408, 168, 2, '#fff', 'opacity=".12"');
      else s += bxDrawer(92, 404, 176, 52, { deep: 62, front: 'url(#gWoodLt)', fx: 'filter="url(#fWood)"', wall: '#2a1408', floor: '#5a2a1a', knob: '',
        // stood up in the tray, leaning on its back, their tops over the front: what you can take, you can see
        stand: (done(st, 'spyglass') ? '' : shadow(52, 88, 34, 3, .5) + item('spyglass', 52, 60, 1.5, -48)) + (done(st, 'corkscrew') ? '' : shadow(120, 88, 16, 3, .5) + item('corkscrew', 120, 62, 1.15)),
        inside: (done(st, 'spyglass') ? '' : item('spyglass', 134, 434, 1.1, 10)) + (done(st, 'corkscrew') ? '' : item('corkscrew', 226, 434, 1)) });
      // the lid's lock: a strap from the lid into a lock body with three number wheels, just under the seam
      s += bxFrontLock(done(st, 'lidDial'), done(st, 'lidDial') ? st.L.rim : (st.run.pz.lidDial?.v || lockOf(st, 'lidDial').pz.start));   // the windows show what the wheels are set to
      return chestScene(st, s);
    },
    right(st) {
      const seen = done(st, 'peepIn');
      let s = C(180, 322, 60, 'url(#gBrassRim)') + C(180, 322, 48, '#123a3a') + C(180, 322, 48, 'url(#gGlass)') + P('M146 296a40 40 0 0 1 30-16', 'none', 'stroke="#fff" stroke-opacity=".25" stroke-width="4"');
      for (let i = 0; i < 8; i++) { const a = (i + .5) * Math.PI / 4; s += C(180 + 54 * Math.cos(a), 322 + 54 * Math.sin(a), 3, '#6a4a10'); }   // the bolts between the marks, never on one
      st.L.rim.forEach((n, i) => { const a = (-120 + i * 30) * Math.PI / 180, x = 180 + 54 * Math.cos(a), y = 322 + 54 * Math.sin(a);
        // once seen through the glass, the tiny engraving catches the light and reads a little larger, still cut in the rim
        s += seen ? C(x, y, 8, '#ffe39a', 'opacity=".28"') + T(x, y, 10, '#3a2410', n, 'font-family="Georgia,serif" font-weight="700"') : Ln(x - 3, y - 1.2, x + 3, y + 1, '#3a2410', .9, 'stroke-opacity=".55"') + Ln(x - 1.4, y + 2.4, x + 1.8, y - 2.2, '#3a2410', .9, 'stroke-opacity=".55"'); });   // unseen: the same two scratches at every mark, nothing to read without the glass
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
        s += P('M140 262v16M135 266h10M133 274c2 5 12 5 14 0', 'none', 'stroke="#3a2410" stroke-width="1.6" stroke-linecap="round"') + C(140, 260, 2.2, 'none', 'stroke="#3a2410" stroke-width="1.4"')   // the start, an anchor in the chart's own ink
           + P('M244 262l5 14h-10z', '#3a2410') + T(244, 284, 9, '#3a2410', 'N', 'font-family="Georgia,serif"');
        // the plate, swung open on its hinge: seen edge-on at the side
        s += '<g data-mv="plateEdge">' + shadow(96, 420, 14, 4, .5) + P('M84 246l16 6v160l-16 8z', 'url(#gBrassBody)') + P('M84 246l16 6v160l-16 8z', 'none', 'stroke="#5a3e10" stroke-width="1.5"') + '</g>';
      } else {
        s += '<g data-mv="plateShut">' + shadow(180, 418, 80, 6, .5) + R(100, 252, 160, 160, 'url(#gBrassBody)', 'rx="6"') + R(100, 252, 160, 160, '#000', 'rx="6" filter="url(#fGrain)"') + R(108, 260, 144, 144, 'none', 'rx="4" stroke="#5a3e10" stroke-width="2"')
          + T(180, 290, 11, '#5a3e10', 'SHIP\u2019S CHART', 'letter-spacing="2.5" font-family="Georgia,serif"') + '</g>'
          + '<g data-mv="screwHead">' + C(...HOLE.compass.plate.at, 14, 'url(#gBrassRim)') + R(HOLE.compass.plate.at[0] - 12, HOLE.compass.plate.at[1] - 2, 24, 4, '#3a2410', 'rx="2"') + '</g>';
      }
      return chestScene(st, s);
    },
    left(st) {
      const pulled = done(st, 'rope');
      let s = [140, 220].map(x => C(x, 290, 10, 'none', 'stroke="url(#gGold)" stroke-width="5"')).join('');
      // pulled: one end drawn right out of its ring, the rope hanging long and slack, its frayed end loose
      s += pulled ? C(220, 298, 4, '#1a0c04') + '<g data-mv="ropeDown">' + P('M140 298c-8 40-16 86-10 116s14 26 2 34', 'none', 'stroke="#c8a86a" stroke-width="9" stroke-linecap="round"') + P('M140 298c-8 40-16 86-10 116s14 26 2 34', 'none', 'stroke="#8a6a3a" stroke-width="9" stroke-dasharray="3 5" stroke-linecap="round"') + P('M132 448l-8 4M132 448l-6 7M132 448l-1 9', 'none', 'stroke="#c8a86a" stroke-width="2" stroke-linecap="round"') + '</g>'
        : '<g data-mv="ropeUp">' + P('M140 298c0 20 80 20 80 0', 'none', 'stroke="#c8a86a" stroke-width="9" stroke-linecap="round"') + P('M140 298c0 20 80 20 80 0', 'none', 'stroke="#8a6a3a" stroke-width="9" stroke-dasharray="3 5" stroke-linecap="round"') + '</g>';
      if (pulled && !done(st, 'coin')) s += '<g data-mv="coinDrop">' + item('coin', 180, 502, .75) + '</g>';
      // and on its shank, where the anchor key's tip goes in, the keyhole itself
      s += bxSeam(END3.compass.rect, 'bottom', 'url(#gGold)', boltOf(st)) + R(156, 360, 48, 64, 'url(#gBrassBody)', 'rx="8"') + engrave('M180 372v40M170 380h20M164 404c6 10 26 10 32 0') + engrave('M176 367.5a4 4 0 1 0 8 0a4 4 0 1 0-8 0') + keyhole(180, 392);
      return chestScene(st, s);
    },
    rose(st) {
      const pz = lockOf(st, 'rose').pz, solved = done(st, 'rose');
      let s = R(0, 0, W, H, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(0, 0, W, H, '#000', 'opacity=".3"');
      s += C(183, 335, 142, '#000', 'opacity=".45" filter="url(#fSoft)"') + C(180, 330, 142, 'url(#gBrassRim)') + C(180, 330, 127, '#efe2c4') + C(180, 330, 127, '#000', 'filter="url(#fGrain)" opacity=".5"') + rosePts(180, 330, 92);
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
      // the lock on the chest's front, under the lid's edge; once open, the lid is up and you see into the chest
      const open = done(st, 'lidDial');
      // inside: the bottle, and nothing else that looks as if it could be taken
      const contents = (done(st, 'bottle') ? '' : shadow(184, 197, 58, 4, .65) + '<g transform="translate(0 197) scale(1 .62) translate(0 -197)">' + item('bottle', 182, 184, 1.6, -80) + '</g>');   // lying on the floor, seen from above
      let s = bxLockUp(st, 'lidDial', { open, top: 'url(#gWoodLt)', topFx: 'filter="url(#fWood)"', edge: 'url(#gWood)', face: 'url(#gWood)', faceFx: 'filter="url(#fWoodV)"', bands: [94, 266], light: 'R',
        lidIn: 'url(#gWood)', lidInFx: 'filter="url(#fWood)"', wall: 'url(#gWoodLt)', floor: '#5a2a1a', title: 'CAPTAIN\u2019S CHEST', contents });
      // brass corners where the lid meets the face
      s += R(0, 230, 40, 48, 'url(#gGold)', 'rx="3"') + R(320, 230, 40, 48, 'url(#gGold)', 'rx="3"') + C(20, 254, 4, '#6a4a10') + C(340, 254, 4, '#6a4a10');
      if (!open) s += [94, 266].map(x => [40, 110].map(y => C(x + (180 - x) * .1 * (1 - y / 196), y, 4, '#6a4a10')).join('')).join('');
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
    // its floor in plain wood and its two sides, so it reads as a box come out toward you
    + dkQuad([[x + 2, y + 2], [x + w - 2, y + 2], [x + w + 4, y + d], [x - 4, y + d]], 'url(#gWood)', 'filter="url(#fWood)"') + dkQuad([[x + 2, y + 2], [x + w - 2, y + 2], [x + w + 4, y + d], [x - 4, y + d]], '#000', 'opacity=".3"')
    + dkQuad([[x + 2, y + 2], [x + 8, y + 2], [x + 2, y + d], [x - 6, y + d]], wood) + dkQuad([[x + w - 8, y + 2], [x + w - 2, y + 2], [x + w + 6, y + d], [x + w - 2, y + d]], wood) + dkQuad([[x + w - 8, y + 2], [x + w - 2, y + 2], [x + w + 6, y + d], [x + w - 2, y + d]], '#000', 'opacity=".35"')
    + R(x - 6, y + d, w + 12, h + 2, wood, 'rx="2" filter="url(#fWood)"') + R(x - 6, y + d, w + 12, 2, '#fff', 'opacity=".12"') + shadow(x + w / 2, y + d + h + 6, w / 2 + 6, 4, .5);
  const theatre = {
    stage(st) {
      const up = houseUp(st);
      let s = R(0, 0, W, H, '#120810');
      // the stage floor, its footlights, and the tape marks only a strong light shows
      s += P('M0 380h360v110H0z', 'url(#gFloor)', 'filter="url(#fWood)"') + boards(380, 490, 180, 200, 30) + R(0, 380, W, 8, '#2a1408') + R(0, 486, W, 6, '#1a0a06');
      for (let i = 0; i < 9; i++) s += P(`M${28 + i * 38} 390a10 6 0 0 1 20 0z`, '#3a3030') + (up ? glow(38 + i * 38, 386, 26, 'Warm', .9) : '');
      const tapes = st.L.tapes.map((c, i) => { const x = 117 + i * 42,   // close enough together that one torch beam shows all four
        col = { red: '#d83a2a', blue: '#3a6ad8', amber: '#f0a020', green: '#3aa84a' }[c];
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
      s += R(104, 150, 152, 38, '#2a1008', 'rx="6"') + R(104, 150, 152, 38, 'none', 'rx="6" stroke="url(#gGold)" stroke-width="3"') + T(180, 169, 17, '#e8c86a', 'EST. 1887', 'letter-spacing="3" font-family="Georgia,serif"');
      // the prompter's desk at the side of the stage: a sloped top, the prompt book, the scissors left on it
      s += shadow(56, 400, 40, 5, .6) + R(26, 350, 60, 48, 'url(#gWoodDk)', 'filter="url(#fWoodV)"') + R(26, 350, 60, 48, 'none', 'stroke="#1a0a06" stroke-width="2"')
        + P('M20 352l4-18h64l4 18z', 'url(#gWood)', 'filter="url(#fWood)"') + P('M20 352h72v4H20z', '#1a0a06') + R(46, 360, 20, 4, 'url(#gGold)', 'rx="1" opacity=".7"')
        + P('M30 346l2-9h22l-1 9z', '#efe2c4') + P('M54 346l1-9h5l-1 9z', '#7a1a1a');
      if (!done(st, 'scissors')) s += E(68, 348.6, 15, 1.6, '#000', 'opacity=".45"') + '<g transform="translate(0 348) scale(1 0.5) translate(0 -348)">' + item('scissors', 68, 341, .6, 10) + '</g>';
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
      if (!done(st, 'sandbag')) s += '<g data-mv="bag">' + P('M40 204c-10 20-14 60-10 92 10 8 54 8 64 0 4-32 0-72-10-92z', '#8a7a5a', 'filter="url(#fCloth)"') + P('M44 204h36', 'none', 'stroke="#5a4a30" stroke-width="4"') + '</g>';
      else {
        s += P('M48 204c-6 20-6 40 0 60 8 4 22 4 28 0 6-20 6-40 0-60z', '#8a7a5a', 'filter="url(#fCloth)"') + P('M50 262l6 8 6-6 6 6 6-8', 'none', 'stroke="#5a4a30" stroke-width="1.4"') 
          // the sack's worth of sand, poured straight down: a low heap under the cut, grains still dropping from it, a few spilled wide
          + '<g data-mv="stream">' + Ln(62, 268, 62, 330, '#d8c08a', 1.6, 'stroke-dasharray="1.5 7" opacity=".7"') + '</g><g data-mv="heap">' + shadow(62, 470, 40, 4, .5)
          + P('M24 470c4-10 14-20 26-24 8-3 16-2 24 2 12 6 20 14 24 22z', '#b89a62') + P('M30 468c6-10 16-16 30-18 12 0 22 6 30 18z', '#c8b07a', 'filter="url(#fGrain)"')
          + P('M44 452c8-5 18-6 28-2', 'none', 'stroke="#e4d2a2" stroke-width="2" stroke-linecap="round" opacity=".8"')
          + [[18, 468], [106, 467], [100, 470], [22, 471], [112, 471], [12, 470]].map(([x, y]) => C(x, y, 1.3, '#c8b07a')).join('') + '</g>';
        if (!done(st, 'boardKey')) s += '<g data-mv="bkey">' + item('boardKey', 62, 446, .75) + '</g>';
        s += '<g data-mv="scissorsDown">' + shadow(132, 478, 20, 3, .5) + '<g transform="translate(0 478) scale(1 0.5) translate(0 -478)">' + item('scissors', 132, 470, .7, -20) + '</g>' + '</g>';   // the scissors, put down by the heap after the cut
      }
      // the lighting board, fixed to the wall, its cable up to the grid; a locked cover over it until the key opens it
      s += dkConduit(222, 0, 196) + dkHung(116, 196, 118, 90, 6) + R(116, 196, 118, 90, '#1a1c20', 'rx="6"') + R(116, 196, 118, 90, 'none', 'rx="6" stroke="#4a5058" stroke-width="2"');
      if (!done(st, 'cover')) s += '<g data-mv="cover">' + R(116, 196, 118, 90, 'url(#gGrey)', 'rx="6"') + R(116, 196, 118, 90, '#000', 'rx="6" filter="url(#fGrain)"') + [204, 278].map(y => R(112, y, 6, 10, '#3a3e44', 'rx="1"')).join('') + T(175, 214, 8, '#2a2e32', 'HOUSE LIGHTS', 'letter-spacing="1.5"')
        + '<g data-mv="coverShackle">' + P('M168 240v-8a7 7 0 0 1 14 0v8', 'none', 'stroke="#9aa4ae" stroke-width="3"') + '</g>' + R(164, 240, 22, 26, 'url(#gGold)', 'rx="3"') + keyhole(HOLE.theatre.cover.at[0], HOLE.theatre.cover.at[1], .62) + '</g>';
      else {
        // the panel as in close-up: four coloured buttons, the faders below; the cover hangs open on its hinges
        s += T(175, 252, 5.5, '#9aa4ae', 'HOUSE LIGHTS', 'letter-spacing="1"') + [0, 1, 2, 3].map(i => C(140 + i * 23, 230, 8, '#0a0c0e') + C(140 + i * 23, 230, 6.4, ['#d83a2a', '#3aa84a', '#3a6ad8', '#f0a020'][i], `opacity="${up ? 1 : .7}"`)).join('')
          + [...Array(8)].map((_, i) => R(129 + i * 11.5, 260, 3, 18, '#0a0c0e', 'rx="1"') + R(126 + i * 11.5, 264 + (i * 13) % 12, 9, 4, '#9aa4ae', 'rx="1"')).join('')
          + C(140, 212, 2.2, up ? '#ffe08a' : '#3a3020') + C(163, 212, 2.2, up ? '#ffe08a' : '#3a3020') + C(186, 212, 2.2, up ? '#ffe08a' : '#3a3020') + C(209, 212, 2.2, up ? '#ffe08a' : '#3a3020')
          + dkQuad([[116, 198], [96, 190], [96, 296], [116, 284]], 'url(#gGrey)') + dkQuad([[116, 198], [96, 190], [96, 296], [116, 284]], '#000', 'opacity=".3"')
          // the padlock, opened, left hanging from the staple of the hasp on the cover's edge, its key still in it
          + R(95, 230, 9, 24, '#1a1c20', 'rx="1.6"') + R(95.6, 230.4, 7.4, 22.6, 'url(#gIron)', 'rx="1.4"') + Ln(96.4, 231.2, 102.4, 231.2, '#c8d0d8', .7) + C(99.3, 234, 1.1, '#c8d0d8') + C(99.3, 250, 1.1, '#c8d0d8')
          + P('M96 238.4h-4.6a4.4 4.4 0 0 0 0 8.8h4.6', 'none', 'stroke="#1a1c20" stroke-width="3.2"') + P('M96 238h-4.6a4.2 4.2 0 0 0 0 8.4h4.6', 'none', 'stroke="#9aa4ae" stroke-width="1.6"')
          + P('M85 258v-14a5 5 0 0 1 10 0v6', 'none', 'stroke="#9aa4ae" stroke-width="2.4"') + Ln(90, 238, 90, 241, '#3a3e44', 2.4)   // the shackle through the staple, the staple's front over it
          + R(81, 259, 16, 18, '#000', 'rx="3" opacity=".35" transform="translate(2 2)"') + R(80, 258, 16, 18, 'url(#gGold)', 'rx="3"') + R(92.6, 259, 3.4, 16, '#8a6420', 'rx="1.4" opacity=".7"') + Ln(82, 259.2, 92, 259.2, '#fff3c8', .8, 'stroke-opacity=".7"') + keyhole(88, 266, .55)
          // its small key, still in the keyhole, hanging down by its bow: the key that was carried, as it was on the shelf
          + seatIn(st.L.steps.find(x => x.id === 'cover').item, [88, 266], HOLE.theatre.cover.s, keyHang(st.L.steps.find(x => x.id === 'cover').item));
      }
      // the prop table: a crown for the play, and the torch
      s += shadow(165, 470, 64, 6) + P('M112 344h106l4 8H108z', 'url(#gWoodLt)') + P('M112 344h106l4 8H108z', '#fff', 'opacity=".14"') + Ln(108, 352, 222, 352, '#fff', 1, 'stroke-opacity=".22"') + R(108, 352, 114, 10, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(114, 362, 8, 106, 'url(#gWoodDk)') + R(208, 362, 8, 106, 'url(#gWoodDk)') + R(122, 380, 86, 4, 'url(#gWoodDk)')
        + E(138, 349.6, 16, 2, '#000', 'opacity=".45"') + P('M124 349l-2-16 8 8 8-12 8 12 8-8-2 16z', 'url(#gGold)') + C(138, 343, 2, '#c8302a') + C(130, 333, 1.6, '#3a6ad8') + C(146, 333, 1.6, '#3a6ad8');
      if (!done(st, 'torch')) s += E(184, 349.6, 22, 2, '#000', 'opacity=".45"') + item('torch', 186, 338.4, 1.1, 30);   // lying on the table on its lens rim and body
      // the dressing table: a mirror standing on it, ringed with bulbs; a drawer
      s += dkHung(244, 168, 92, 156, 4, .45) + R(244, 168, 92, 158, '#2a1a10', 'rx="4"') + R(252, 176, 76, 140, 'url(#gMirror)', 'rx="2"') + P('M262 186l20-8M262 200l34-14', 'none', 'stroke="#fff" stroke-opacity=".25" stroke-width="3"');
      for (let i = 0; i < 6; i++) for (const x of [248, 332]) s += C(x, 180 + i * 26, 4.5, up ? '#fff3c8' : '#5a5040') + (up ? glow(x, 180 + i * 26, 16, 'Warm', .8) : '');
      s += shadow(290, 470, 54, 6) + P('M242 316h96l4 8H238z', 'url(#gWoodLt)') + P('M242 316h96l4 8H238z', '#fff', 'opacity=".14"') + Ln(238, 324, 342, 324, '#fff', 1, 'stroke-opacity=".22"') + R(238, 324, 104, 10, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(244, 334, 92, 132, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(244, 334, 92, 4, '#000', 'opacity=".4"')
        + E(262, 321.4, 9, 2, '#000', 'opacity=".45"') + E(262, 320.4, 8, 2.6, '#c8a0a0') + R(258, 310.4, 8, 10, '#e8d0d8', 'rx="2"') + E(319, 321.4, 11, 1.6, '#000', 'opacity=".45"') + R(310, 314, 18, 7, '#3a2a40', 'rx="2"') + R(310, 314, 18, 1.4, '#fff', 'opacity=".15"');
      if (!done(st, 'drawer')) s += R(250, 340, 80, 30, 'url(#gWoodLt)', 'rx="2"') + C(290, 355, 3, 'url(#gGold)');
      else {
        s += '<g data-mv="drawerOut">' + dkDrawerOut(250, 340, 80, 30, 34) + C(290, 391, 3, 'url(#gGold)');
        if (!done(st, 'battery')) s += E(290, 366, 13, 2.4, '#000', 'opacity=".45"') + item('battery', 290, 360, .62, 30);   // lying on the drawer's floor
        s += '</g>';
      }
      return s + theatreLight(st) + vignette();
    },
    exit(st) {
      const up = houseUp(st), out = done(st, 'out'), free = done(st, 'door');
      const pushBar = () => R(124, 304, 8, 14, '#3a4048') + R(228, 304, 8, 14, '#3a4048') + R(120, 292, 120, 14, 'url(#gSteel)', 'rx="5"') + R(126, 318, 112, 3, '#000', 'opacity=".25"');
      let s = brickWall();
      // the EXIT sign beside the door, pointing to it: on its own battery, it glows dimly even with the power off
      s += dkHung(264, 186, 72, 24, 3) + R(264, 186, 72, 24, '#0e1a12', 'rx="3"') + R(264, 186, 72, 24, 'none', 'rx="3" stroke="#3a4a3e" stroke-width="1.5"') + (up ? '' : glow(300, 198, 34, 'Green', .35)) + T(305.5, 198, 13, up ? '#7dffa0' : '#4f9f68', 'EXIT', 'letter-spacing="3"') + P('M269 198l7-4.5v9z', up ? '#7dffa0' : '#2a5a3a') + (up ? glow(300, 198, 56, 'Green', .9) : '');
      // the stage door: steel, a push bar; it swings out into the alley
      s += R(104, 126, 152, 344, '#1a1e1c');
      if (out) {
        s += dkNight(112, 132, 136, 338, 'alley', 'th1');
      } else s += R(112, 132, 136, 338, '#2e4a40') + R(112, 132, 136, 338, '#000', 'filter="url(#fGrain)"') + R(112, 132, 4, 338, '#000', 'opacity=".3"') + [150, 440].map(y => R(108, y, 6, 18, '#3a4048', 'rx="1"')).join('')
        + pushBar();
      // the keypad beside it
      s += dkHung(266, 240, 64, 96, 6) + R(266, 240, 64, 96, 'url(#gGrey)', 'rx="6"') + R(274, 248, 48, 14, '#0a1410', 'rx="2"')
        // the same light as close up: a bar under the keys, red to the right while locked, green to the left once open
        // dead until the house power is up from the lighting board
        + R(280, 328, 36, 6, '#0a1410', 'rx="3"') + (done(st, 'board') ? R(free ? 281 : 298, 329, 17, 4, free ? '#5ab46a' : '#b84a3a', 'rx="2"') + (free ? glow(290, 331, 14, 'Green', .9) : '') + R(276, 250, 44, 10, '#7dffa0', 'opacity=".12" rx="2"') : '');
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
      s += dkHung(16, 160, 328, 330, 16, .45) + R(16, 160, 328, 330, '#2a2e34', 'rx="16"') + R(16, 160, 328, 330, 'none', 'rx="16" stroke="#4a5058" stroke-width="2"');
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
      s += dkHung(64, 100, 232, 450, 22, .45) + R(64, 100, 232, 450, 'url(#gGrey)', 'rx="22"') + R(64, 100, 232, 450, '#000', 'rx="22" filter="url(#fGrain)"') + R(64, 100, 232, 450, 'none', 'rx="22" stroke="#3a3e44" stroke-width="2"');
      s += R(96, 136, 168, 60, '#0a1410', 'rx="8" data-read') + readout(180, 166, 34, '#7dffa0', st.pz.v, st.L.steps.find(s => s.view === 'pad').pz.answer, '', 2);
      s += pad(118, 250, { face: 'url(#gSteel)', rim: '#3a3e44', ink: '#1a1e22', ok: '#2a6a2a', clear: '#8a2a1a', round: false });
      s += R(120, 496, 120, 18, '#0a1410', 'rx="9"') + R(solved ? 124 : 180, 499, 56, 12, solved ? '#5ab46a' : '#b84a3a', 'rx="6"');
      return s + theatreLight(st) + vignette(.85);
    },
  };

  // ------------------------------------------------------------------ THE PAINTER'S ATTIC
  // a room right under the roof, all seen from one eye height (the floorboards run to 180,250). The easel stands
  // under the long slope of the roof, lit by a skylight; the shelf and the trapdoor walls are the two gable ends,
  // their walls rising to a point under the ridge beam. A lamp on the paint shelf gives the warm light.
  const paint = { red: '#d83a2a', blue: '#3a6ad8', yellow: '#f0c020', green: '#3aa84a' };
  const ATK = 232;                                                  // where the slope meets the low wall, easel side
  const slopeX = (xk, y) => 180 + (xk - 180) * (709 - y) / (709 - ATK);   // rafters on the slope fan out toward you
  const gableY = x => 44 + .8 * Math.abs(x - 180);                 // the gable's two roof edges
  const toVP = (x, y, k) => [180 + (x - 180) * k, 250 + (y - 250) * k];  // a point slid toward you, along the boards
  const atticFloor = (splats = [[60, 530], [214, 560], [312, 548], [140, 546], [246, 512]]) => {
    let s = '<g clip-path="url(#cFloor470)">' + R(0, 470, W, H - 470, 'url(#gFloor)', 'filter="url(#fWood)"') + boards(470, H, 180, 250) + R(0, 470, W, 50, '#000', 'opacity=".35"') + '</g>';
    const cols = ['red', 'blue', 'yellow', 'green', 'red'];
    splats.forEach(([x, y], i) => { s += E(x, y, 8 + (y - 470) * .05, 2.4 + (y - 470) * .02, paint[cols[i]], 'opacity=".45"'); });
    return s + R(0, 454, W, 18, '#3e2a22') + R(0, 454, W, 2.5, '#6a5046') + R(0, 471, W, 3, '#0006');
  };
  // a gable end: plaster wall up to a point, the roof's underside on both sides, rafters and boards running at you
  function atticGable() {
    const wall = `M-20 ${gableY(-20)}L180 44L380 ${gableY(380)}V470H-20z`;
    let s = R(0, 0, W, 470, 'url(#gWood)', 'filter="url(#fWood)"') + R(0, 0, W, 470, '#1a0c04', 'opacity=".35"');
    // roof boards, running toward you from the gable edge
    for (let x = -40; x <= 400; x += 22) { if (Math.abs(x - 180) < 14) continue; const y = gableY(x), [x2, y2] = toVP(x, y, 4); s += Ln(x, y, x2, y2, '#140a04', 1.2, 'stroke-opacity=".55"'); }
    // rafters: the same slope as the gable edge, each one nearer, so higher and wider
    [1.2, 1.55, 2.05, 2.8].forEach((k, i) => {
      const a = toVP(-200, gableY(-200), k), b = toVP(180, 44, k), c = toVP(560, gableY(560), k);
      s += P(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}L${c[0]} ${c[1]}`, 'none', `stroke="#2a1608" stroke-width="${8 + i * 5}" stroke-linejoin="bevel"`)
        + P(`M${a[0]} ${a[1] + 4 + i * 2}L${b[0]} ${b[1] + 4 + i * 2}L${c[0]} ${c[1] + 4 + i * 2}`, 'none', 'stroke="#7a4a2a" stroke-opacity=".35" stroke-width="2"');
    });
    // the ridge beam, running away over your head
    s += P('M168 44h24l6-44h-36z', 'url(#gWoodDk)', 'filter="url(#fWood)"') + Ln(169, 44, 163, 0, '#7a4a2a', 1.5, 'stroke-opacity=".5"');
    // the plaster wall, darker up under the roof, with a trim along the edge
    s += P(wall, 'url(#gWallCream)') + P(wall, '#000', 'filter="url(#fGrain)"') + P(`M-20 ${gableY(-20)}L180 44L380 ${gableY(380)}`, 'none', 'stroke="#000" stroke-opacity=".28" stroke-width="26" filter="url(#fSoft)"')
      + P(`M-20 ${gableY(-20)}L180 44L380 ${gableY(380)}`, 'none', 'stroke="#5a3a22" stroke-width="7" stroke-linejoin="round"') + R(166, 32, 28, 16, '#3a2010', 'rx="2"');
    return s;
  }
  // the long side: a low wall, then the slope of the roof coming over you, a skylight in it
  function atticSlope() {
    let s = R(0, 0, W, ATK, 'url(#gWood)', 'filter="url(#fWood)"') + R(0, 0, W, ATK, '#1a0c04', 'opacity=".3"');
    for (let y = ATK - 16, d = 16; y > -10; d *= 1.18, y -= d) s += Ln(0, y, W, y, '#140a04', 1.2, 'stroke-opacity=".5"');   // boards, wider apart as they come nearer
    // the skylight well, between two rafters
    const q = (xk, y) => slopeX(xk, y);
    s += P(`M${q(124, 150)} 150L${q(124, 26)} 26L${q(236, 26)} 26L${q(236, 150)} 150z`, '#3a2a20') + P(`M${q(132, 142)} 142L${q(132, 34)} 34L${q(228, 34)} 34L${q(228, 142)} 142z`, 'url(#gNight)');
    for (let i = 0; i < 12; i++) { const x = q(140 + (i * 37) % 84, 40), y = 44 + (i * 29) % 92; s += Ln(x, y, x - 3, y + 12, 'url(#gRain)', 1.1); }
    [[150, 70], [200, 112], [172, 128], [214, 58]].forEach(([x, y]) => { s += E(x, y, 2, 2.6, '#cfe0ff', 'opacity=".5"'); });
    s += P(`M${q(132, 142)} 142L${q(132, 34)} 34L${q(228, 34)} 34L${q(228, 142)} 142z`, 'url(#gGlass)') + Ln(q(180, 142), 142, q(180, 34), 34, '#3a2a20', 4) + Ln(q(132, 88), 88, q(228, 88), 88, '#3a2a20', 4)
      + P(`M${q(124, 150)} 150L${q(236, 150)} 150L${q(232, 156)} 156L${q(128, 156)} 156z`, '#5a3a22');
    // rafters, thick near you, the skylight between two of them
    for (const xk of [-70, 24, 118, 242, 336, 430]) s += P(`M${xk - 7} ${ATK}L${q(xk - 7, 0) - 4} 0H${q(xk + 7, 0) + 4}L${xk + 7} ${ATK}z`, 'url(#gWoodDk)', 'filter="url(#fWoodV)"') + Ln(xk + 7, ATK, q(xk + 7, 0) + 4, 0, '#7a4a2a', 1.4, 'stroke-opacity=".4"');
    // the low wall under the slope, and the wall plate
    s += R(0, ATK, W, 470 - ATK, 'url(#gWallCream)') + grain(0, ATK, W, 470 - ATK) + R(0, ATK, W, 40, '#000', 'opacity=".22"') + R(0, ATK - 8, W, 12, 'url(#gWoodDk)', 'filter="url(#fWood)"') + R(0, ATK + 4, W, 3, '#0006');
    return s;
  }
  // light: the lamp on the paint shelf (lx: where it is from this side), cool night light from above
  const atticLight = lx => glow(lx, 300, 440, 'Warm', .42) + glow(180, 60, 340, 'White', .16) + R(0, 0, W, H, '#1a1020', 'opacity=".14" pointer-events="none"');
  // the painting: a house at dusk with five windows in a row; lit: which glow
  function housePic(lit, x, y, w, h) {
    let s = R(x, y, w, h, 'url(#gDusk)') + C(x + w * .8, y + h * .2, 11, '#fff0c8', 'opacity=".9"') + glow(x + w * .8, y + h * .2, 40, 'Warm', .7)
      + P(`M${x} ${y + h * .8}c50-16 ${w - 70} -12 ${w} -6V${y + h}H${x}z`, '#2a3a2a')
      + R(x + 12, y + 84, w - 24, 76, '#6a3e3a') + R(x + 12, y + 84, w - 24, 76, '#000', 'filter="url(#fGrain)"')
      + P(`M${x + 2} ${y + 86}L${x + w / 2} ${y + 40}L${x + w - 2} ${y + 86}z`, '#3a2228') + R(x + w * .66, y + 46, 14, 26, '#3a2228');
    lit.forEach((on, i) => { const wx = x + 20 + i * 32, wy = y + 102;
      s += R(wx, wy, 24, 30, on ? '#ffd36a' : '#1a2238') + (on ? glow(wx + 12, wy + 15, 22, 'Candle', .9) : '') + Ln(wx + 12, wy, wx + 12, wy + 30, '#3a2228', 2) + Ln(wx, wy + 15, wx + 24, wy + 15, '#3a2228', 2); });
    return s + R(x, y, w, h, '#000', 'filter="url(#fCloth)" opacity=".22"') + R(x - 3, y - 3, w + 6, h + 6, 'none', 'stroke="#efe6d0" stroke-width="4"') + R(x - 5, y - 5, w + 10, h + 10, 'none', 'stroke="#7a5a3a" stroke-width="1.5"');
  }
  // the paint shelf's lamp: a little oil lamp with a glass chimney
  const oilLamp = (x, y) => shadow(x, y + 2, 16, 3, .5) + E(x, y - 2, 13, 4, 'url(#gGold)') + P(`M${x - 10} ${y - 4}c0-14 20-14 20 0z`, 'url(#gGold)') + R(x - 3, y - 20, 6, 6, '#6a4a10')
    + P(`M${x - 7} ${y - 16}c-4-10 0-18 3-24h8c3 6 7 14 3 24z`, '#fff6e0', 'opacity=".35"') + flame(x, y - 26, 1.1) + glow(x, y - 26, 90, 'Candle', .9);
  // the palette: kidney-shaped, hung on a nail through its thumb hole
  const palettePath = 'M42 214c0-30 26-48 62-48 32 0 58 16 58 40 0 14-10 18-22 22-9 3-9 13-3 19 7 8-3 19-27 19-40 0-68-20-68-52z';
  // the house-shaped cabinet on the shelf: the close-up's own drawing, small. Five shutters, a door below; v: which shutters are open;
  // open, the door stands open, and what is still inside shows
  // one shutter, shut (louvres) or open (its two leaves folded back, light inside), and its number on a brass plate under it
  const shutter = (o, x, i) => R(x, 236, 44, 84, '#140a04', 'rx="3"')
    + (o ? R(x + 4, 240, 36, 76, '#ffd36a', 'opacity=".85"') + glow(x + 22, 278, 40, 'Candle', .7) + R(x - 9, 238, 9, 80, 'url(#gWoodLt)') + R(x + 44, 238, 9, 80, 'url(#gWoodLt)') + C(x - 5, 278, 1.6, '#2a1608') + C(x + 49, 278, 1.6, '#2a1608')
      : R(x, 236, 44, 84, 'url(#gWoodLt)', 'rx="3" filter="url(#fWoodV)"') + [250, 264, 278, 292, 306].map(y => Ln(x + 4, y, x + 40, y, '#3a2010', 1.4, 'stroke-opacity=".7"')).join('') + Ln(x + 22, 238, x + 22, 318, '#3a2010', 1.4))
    + R(x + 10, 324, 24, 20, 'url(#gGold)', 'rx="3"') + T(x + 22, 334, 15, '#3a2208', i + 1, 'font-family="Georgia,serif" font-weight="700"');
  // the lower door: shut, or swung open toward you on its left hinges, the tin and the knife inside
  function cabDoor(open, st) {
    let s = '';
    if (!open) s += R(56, 380, 248, 140, 'url(#gWoodLt)', 'rx="4" filter="url(#fWoodV)"') + R(68, 392, 224, 116, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"') + C(280, 450, 6, 'url(#gGold)') + [400, 500].map(y => R(52, y, 8, 14, '#3a3e44', 'rx="1"')).join('');
    else {
      s += R(56, 380, 248, 140, '#120804', 'rx="4"') + R(60, 384, 240, 20, '#000', 'opacity=".4"') + R(56, 500, 248, 20, '#2a1608') + R(56, 500, 248, 2, '#5a3a22')
        + P('M56 380L18 368V534L56 520z', 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + P('M56 380L18 368V534L56 520z', 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"') + C(28, 450, 6, 'url(#gGold)');
      if (!done(st, 'turps')) s += shadow(120, 504, 30, 5, .6) + item('turps', 120, 466, 1.9);
      if (!done(st, 'knife')) s += shadow(244, 504, 40, 4, .5) + '<g transform="translate(0 504) scale(1 0.5) translate(0 -504)">' + item('knife', 244, 490, 1.6, 30) + '</g>';
    }
    return s;
  }
  function cabinetSmall(v, open, st) {
    let s = shadow(266, 298, 62, 4, .55) + '<g transform="translate(266 296) scale(.387) translate(-180 -540)">'
      + P('M24 206L180 112L336 206z', 'url(#gWoodDk)', 'filter="url(#fWood)"') + Ln(24, 206, 180, 112, '#7a4a2a', 3) + R(30, 204, 300, 336, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(30, 204, 300, 336, 'none', 'stroke="#1a0c04" stroke-opacity=".6" stroke-width="3"');
    v.forEach((o, i) => { s += shutter(o, 46 + i * 56, i); });
    s += cabDoor(open, st);
    return s + '</g>';
  }
  // the canvases leaning on the wall, backs out: stretcher bars, a cross bar
  const canvasBack = (x0, x1, top, bot, lean) => P(`M${x0} ${bot}L${x0 + lean} ${top}H${x1 - lean}L${x1} ${bot}z`, '#5a361d') + P(`M${x0 + 8} ${bot - 6}L${x0 + lean + 7} ${top + 7}H${x1 - lean - 7}L${x1 - 8} ${bot - 6}z`, '#d8ccb0', 'filter="url(#fCloth)"');
  const attic = {
    easel(st) {
      const bare = done(st, 'sheet');
      let s = atticSlope() + atticFloor([[40, 520], [214, 552], [312, 536], [134, 530], [246, 506]]);
      // moonlight from the skylight, falling across the easel
      s += P('M132 140L232 140L300 520L60 520z', 'url(#gGlowWhite)', 'opacity=".22" style="mix-blend-mode:screen" pointer-events="none"');
      // the easel: two front legs, a back leg behind, the mast; the canvas stands on its ledge, held by a clamp
      s += shadow(180, 520, 112, 9, .55) + Ln(180, 150, 182, 494, '#4a2c16', 6) + Ln(152, 98, 98, 522, '#7a4a2a', 7) + Ln(208, 98, 262, 522, '#7a4a2a', 7)
        + Ln(180, 86, 180, 500, '#6a3e20', 8) + Ln(108, 446, 252, 446, '#6a3e20', 5);
      if (bare) s += housePic(st.L.lit, 84, 136, 192, 200);
      else {
        s += '<g data-mv="sheetOn">' + R(84, 136, 192, 200, '#efe6d0') + P('M78 150c0-14 6-18 20-18h164c14 0 20 4 20 18l4 190c-10 4-18-4-26 2-10 6-18-2-30 2-10 4-20-4-30 0-12 4-22-2-34 2-12 4-22-6-34-2-10 4-20-2-30-2z', '#e8e0cc', 'filter="url(#fCloth)"')
          + [104, 142, 186, 226, 262].map((x, i) => P(`M${x} 140c${i % 2 ? 4 : -4} 60 ${i % 2 ? -6 : 6} 130 ${i % 2 ? 2 : -2} 198`, 'none', 'stroke="#a89a7c" stroke-opacity=".45" stroke-width="3"')).join('')
          + P('M86 146c40-10 150-10 188 0', 'none', 'stroke="#fff" stroke-opacity=".4" stroke-width="3"') + '</g>';
      }
      s += R(170, 124, 20, 22, '#5a361d', 'rx="3"') + R(170, 124, 20, 4, '#8a5a34', 'rx="2"') + C(180, 136, 2.4, '#2a1608');
      // the ledge: a tray on the front legs, its top and its front
      s += R(70, 334, 220, 6, '#b07a48') + R(70, 340, 220, 10, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(70, 350, 220, 4, '#0006') + R(70, 334, 220, 1.5, '#e8c89a', 'opacity=".5"');
      // the rag, hung over the front of the ledge
      if (!done(st, 'rag')) s += easelRag();
      // the stool, spattered
      s += shadow(54, 502, 42, 6) + Ln(54, 410, 54, 490, '#4a2c16', 5) + Ln(24, 410, 16, 500, '#5a361d', 5) + Ln(84, 410, 92, 502, '#5a361d', 5) + Ln(22, 466, 88, 466, '#5a361d', 3)
        + E(54, 410, 40, 7, '#4a2c16') + E(54, 406, 40, 9, 'url(#gWoodLt)') + [['red', 42, 404], ['blue', 66, 408], ['yellow', 52, 402]].map(([c, x, y]) => E(x, y, 3.4, 1.6, paint[c], 'opacity=".85"')).join('');
      // a crate turned over, a jar of brushes and two tubes of paint on it
      s += shadow(306, 514, 46, 6) + R(266, 452, 80, 60, 'url(#gWood)', 'filter="url(#fWoodV)"') + P('M266 452l8-8h66l6 8z', '#8a5a34') + Ln(268, 472, 344, 472, '#1a0c04', 1.5, 'stroke-opacity=".6"') + Ln(268, 492, 344, 492, '#1a0c04', 1.5, 'stroke-opacity=".6"')
        + ['#c8402a', '#3a6ad8', '#e0b04a', '#7a4a2a'].map((c, i) => Ln(292 + i * 6, 430, 284 + i * 10, 372 + (i % 2) * 10, c, 4)).join('')
        + R(286, 404, 36, 46, '#a8c4c8', 'rx="5" opacity=".4"') + R(286, 404, 36, 46, 'url(#gGlass)', 'rx="5"') + R(286, 430, 36, 20, '#6a8a8a', 'rx="4" opacity=".35"')
        + shadow(330, 446, 10, 1.4, .5) + R(322, 440, 16, 5, '#efe6d0', 'rx="2"') + R(322, 440, 4, 5, paint.blue) + shadow(281, 446, 9, 1.4, .5) + R(274, 440, 14, 5, '#efe6d0', 'rx="2"') + R(285, 440, 3, 5, paint.red);   // both tubes lie on the crate's top, inside its edges
      // the sheet, pulled off, in a heap on the floor
      if (bare) s += '<g data-mv="sheetHeap">' + shadow(180, 532, 64, 6, .5) + P('M120 530c4-16 22-24 44-22 14-10 36-8 48 2 16 0 30 8 28 20-30 8-90 8-120 0z', '#e8e0cc', 'filter="url(#fCloth)"') + P('M140 520c14-6 30-4 44 2M180 512c10 4 20 10 24 18', 'none', 'stroke="#a89a7c" stroke-opacity=".6" stroke-width="2"') + '</g>';
      return s + atticLight(420) + vignette();
    },
    shelf(st) {
      const clean = done(st, 'palette');
      let s = atticGable() + atticFloor();
      // the palette, hung on a nail through its thumb hole
      s += P(palettePath, '#000', 'opacity=".35" filter="url(#fSoft2)" transform="translate(4 6)"') + P(palettePath, 'url(#gWoodLt)', 'filter="url(#fWood)"') + P(palettePath, 'none', 'stroke="#3a2010" stroke-opacity=".5"')
        + C(132, 186, 7, '#a89a7e') + C(132, 186, 7, '#000', 'opacity=".25"') + C(132, 181, 2.6, '#3a3e44') + Ln(132, 181, 132, 186, '#2a2e34', 2);
      if (clean) st.L.blobs.forEach((c, i) => { s += E(64 + i * 22, 210, 9, 7, paint[c]) + E(61 + i * 22, 207, 3, 2, '#fff', 'opacity=".4"'); });
      else s += '<g data-mv="grime">' + E(96, 214, 46, 22, '#4a3a26', 'filter="url(#fFuzz)" opacity=".9"') + E(84, 208, 20, 10, '#3a2a1a', 'opacity=".6"') + '</g>';
      // the shelf on two brackets: the lamp, the jars, the little cabinet
      s += R(22, 290, 316, 6, '#a07048') + R(22, 296, 316, 9, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(22, 305, 316, 3, '#0007')
        + [52, 308].map(x => P(`M${x - 3} 305h6l-1 30h-4z`, '#2a2e34') + C(x, 326, 1.4, '#8a929c')).join('');
      ['#d83a2a', '#e0b04a', '#3a6ad8', '#7a3a8a', '#3aa84a', '#f0f0e0'].forEach((c, i) => { const x = 66 + i * 22, h = 22 + (i % 3) * 3;
        s += R(x, 290 - h, 17, h, c, 'rx="3"') + R(x, 290 - h, 17, h, 'url(#gGlass)', 'rx="3"') + R(x - 1, 286 - h, 19, 5, '#5a5048', 'rx="1.5"') + R(x + 2, 290 - h + 6, 3, h - 10, '#fff', 'opacity=".25"'); });
      s += oilLamp(42, 290);
      const sp = st.run.pz.shutters, v = done(st, 'shutters') ? st.L.lit : sp ? sp.v : [0, 0, 0, 0, 0];
      s += cabinetSmall(v, done(st, 'shutters'), st);
      // the canvases, leaning on the wall: tied with string, or untied, the front one's back covered in colour tests
      s += shadow(118, 502, 92, 7, .6) + canvasBack(34, 196, 368, 500, 12) + canvasBack(40, 192, 360, 500, 14);
      // the front canvas from behind: the cloth wrapped round a raw-wood stretcher and tacked along its edge, a cross bar of the same pale wood
      s += P('M46 500L58 376H178L190 500z', '#e2d6ba', 'filter="url(#fCloth)"') + P('M56 492L66 386H170L180 492z', '#d6c8a8', 'filter="url(#fCloth)"') + P('M56 492L66 386H170L180 492z', 'none', 'stroke="#b08a5a" stroke-width="7"')
        + [...Array(9)].map((_, i) => C(66 + i * 13, 381, 1.3, '#5a5048')).join('') + [...Array(9)].map((_, i) => C(60 + i * 15, 496, 1.3, '#5a5048')).join('');
      // tied up as a parcel: brown paper wrapped over the backs, folded at the corners, the string round it both ways and knotted
      if (!done(st, 'string')) s += '<g data-mv="wrap">' + P('M44 502L56 374H180L192 502z', '#a8875a', 'filter="url(#fCloth)"') + P('M44 502L56 374H180L192 502z', '#000', 'filter="url(#fGrain)" opacity=".35"')
          + P('M56 374l18 22M180 374l-16 24M44 502l20-18M192 502l-22-16M60 420c40 6 90-4 124 4M52 470c50-6 90 6 134-2', 'none', 'stroke="#6a4a2a" stroke-opacity=".45" stroke-width="1.4"') + P('M56 374H180', 'none', 'stroke="#d8b88a" stroke-width="2" stroke-opacity=".6"') + '</g>'
        + '<g data-mv="string">' + P('M44 440c30 4 110 4 150-2M118 372c2 40 2 90 2 130', 'none', 'stroke="#3a2010" stroke-width="3.4"') + P('M44 440c30 4 110 4 150-2M118 372c2 40 2 90 2 130', 'none', 'stroke="#c8a878" stroke-width="1.6"') + P('M112 434c4 8 10 8 14 0M118 438l-8 14M120 438l9 12', 'none', 'stroke="#c8a878" stroke-width="2.2"') + '</g>';
      else {
        s += P('M60 438h116', 'none', 'stroke="#b08a5a" stroke-width="6"') + P('M118 388v102', 'none', 'stroke="#b08a5a" stroke-width="6"');
        Object.entries(st.L.colours).forEach(([c, n], i) => { const x = 70 + (i % 2) * 54, y = 398 + Math.floor(i / 2) * 50; s += R(x, y, 26, 24, paint[c], 'filter="url(#fChalk)"') + T(x + 38, y + 12, 17, '#3a2410', n, 'font-family="Georgia,serif"'); });
        // the paper fallen in a crumpled heap at the foot of the stack, the cut string across it
        s += '<g data-mv="paperDown">' + shadow(150, 514, 50, 5, .5) + P('M104 514c4-12 18-16 32-14 10-6 26-6 36 2 12 2 22 8 22 14-20 4-64 4-90-2z', '#a8875a', 'filter="url(#fCloth)"') + P('M116 506l14 6 8-8 12 8 10-6', 'none', 'stroke="#6a4a2a" stroke-opacity=".5" stroke-width="1.4"')
          + P('M70 506c16-6 30 4 44-2s20 2 30-2', 'none', 'stroke="#c8a878" stroke-width="2"') + '</g>';
      }
      // a roll of canvas on the floor
      s += shadow(288, 512, 54, 5) + R(236, 476, 102, 32, '#e8e0cc', 'rx="16" filter="url(#fCloth)"') + R(244, 478, 90, 8, '#fff', 'rx="4" opacity=".25"') + E(238, 492, 9, 16, '#d0c6ae') + E(238, 492, 4, 7, '#8a7a5a');
      return s + atticLight(40) + vignette();
    },
    hatch(st) {
      const out = done(st, 'out'), free = done(st, 'padlock');
      let s = atticGable() + atticFloor([[40, 520], [300, 548], [332, 512], [70, 552], [96, 498]]);
      // the round window up in the gable: rooftops in the rain
      s += '<clipPath id="litRoundWin"><circle cx="180" cy="172" r="33"/></clipPath>' + shadow(182, 178, 44, 44, .3) + C(180, 172, 42, 'url(#gWoodLt)', 'filter="url(#fWood)"') + C(180, 172, 42, 'none', 'stroke="#2a1608" stroke-width="2"') + C(180, 172, 33, 'url(#gNight)')
        + '<g clip-path="url(#litRoundWin)">' + P('M142 194h12v-14h8v8h14v-12l10-8 10 8v6h8v-10h6v12h18v40H142z', '#05081a') + R(186, 178, 4, 6, '#ffd36a', 'opacity=".7"') + R(160, 188, 3, 4, '#ffd36a', 'opacity=".5"') + '</g>'
        + [...Array(10)].map((_, i) => { const x = 156 + (i * 17) % 48, y = 146 + (i * 23) % 44; return Ln(x, y, x - 3, y + 12, 'url(#gRain)', 1.1); }).join('')
        + C(180, 172, 33, 'url(#gGlass)') + Ln(147, 172, 213, 172, '#5a361d', 4) + Ln(180, 139, 180, 205, '#5a361d', 4) + C(180, 172, 33, 'none', 'stroke="#1a0c04" stroke-width="2"') + glow(180, 172, 70, 'White', .2);
      // a charcoal sketch pinned up: a jug and an apple
      s += '<g transform="rotate(-3 88 270)">' + R(56, 226, 64, 84, '#efe6d0') + R(56, 226, 64, 84, '#000', 'filter="url(#fGrain)"')
        + P('M76 296c-10-4-10-30-2-40h-2v-6h20v6h-2c8 10 8 36-2 40z', 'none', 'stroke="#3a3040" stroke-width="1.8"') + P('M94 262c8 0 8 16 0 18', 'none', 'stroke="#3a3040" stroke-width="1.8"')
        + C(104, 292, 7, 'none', 'stroke="#3a3040" stroke-width="1.6"') + P('M104 285c0-4 2-6 4-6', 'none', 'stroke="#3a3040" stroke-width="1.4"') + Ln(66, 300, 112, 300, '#3a3040', 1.2) + P('M70 288l6 6M70 282l8 8M84 296l8-6M98 298l10-2', 'none', 'stroke="#3a3040" stroke-opacity=".5"') + C(88, 230, 3, '#d83a2a') + '</g>';
      // a painter's smock on a peg
      s += R(258, 206, 80, 8, 'url(#gWoodDk)', 'rx="2"') + C(298, 214, 4, '#3a2010') + C(318, 214, 3, '#3a2010') + P('M298 216c-8 0-20 6-28 14l-8 72 11 2 5-52 2 112h36l2-112 5 52 11-2-8-72c-8-8-20-14-28-14z', '#cfc6b0', 'filter="url(#fCloth)"') + P('M304 236l-2 126h14l2-112 5 52 11-2-8-72c-6-6-14-10-22-12z', '#5a4a30', 'opacity=".22"') + P('M280 362h36', 'none', 'stroke="#8a7a5a" stroke-width="2"')
        + P('M290 218l8 16 8-16', 'none', 'stroke="#8a7a5a" stroke-width="2"') + P('M298 236v126M280 250l2 56M316 250l-2 56', 'none', 'stroke="#a89a7c" stroke-opacity=".55" stroke-width="2"') + R(286, 300, 14, 12, 'none', 'stroke="#a89a7c" stroke-opacity=".6"')
        + [['blue', 284, 300], ['red', 306, 332], ['yellow', 292, 344], ['green', 312, 290]].map(([c, x, y]) => E(x, y, 3.4, 2.4, paint[c], 'opacity=".7"')).join('') + shadow(300, 368, 24, 4, .25);
      // the trapdoor, hinged at its far edge; the lid, when open, lies back flat on the boards
      const T0 = 500, T1 = 542, hw = y => 58 * (y - 250) / (T0 - 250), quad = (y0, y1, k = 1) => `M${180 - hw(y0) * k} ${y0}H${180 + hw(y0) * k}L${180 + hw(y1) * k} ${y1}H${180 - hw(y1) * k}z`;
      s += P(quad(T0 - 3, T1 + 3, 1.06), '#1a0c04');
      if (out) {
        s += P(quad(T0, T1), '#f0d49a') + P(quad(T0, T0 + 14), '#3a2414') + P(quad(T0 + 14, T0 + 20), '#a07a4a', 'opacity=".6"') + glow(180, 530, 120, 'Warm', 1)
          + [0, 1, 2].map(i => Ln(168, T0 + 12 + i * 11, 192, T0 + 12 + i * 11, '#5a361d', 3)).join('') + Ln(166, T0 + 2, 163, T1, '#5a361d', 4) + Ln(194, T0 + 2, 197, T1, '#5a361d', 4);
      } else {
        s += P(quad(T0, T1), 'url(#gWoodLt)', 'filter="url(#fWood)"') + [-33, -11, 11, 33].map(d => Ln(180 + d, T0, 180 + d * hw(T1) / hw(T0), T1, '#1a0c04', 1.4, 'stroke-opacity=".6"')).join('')
          + [134, 226].map(x => R(x - 7, T0 - 2, 14, 6, '#3a3e44', 'rx="1"')).join('')
          // the hasp over the near edge, its staple, the padlock through it, or lying open beside
          + E(180, 542, 15, 2.4, '#000', 'opacity=".5"') + R(167, 527, 26, 15, '#121518', 'rx="2"') + R(167, 525, 26, 14.5, 'url(#gIron)', 'rx="2"') + R(167.5, 525.5, 25, 13.5, 'none', 'rx="2" stroke="#c8d0d8" stroke-opacity=".35"')
          + [171.5, 188.5].map(x => C(x, 529, 1.7, '#8a929c') + Ln(x - 1.2, 529, x + 1.2, 529, '#2a2e32', .7)).join('') + R(176.5, 536, 12, 3.6, '#0c0604', 'rx="1.5"');   // the hasp, screwed down over the near edge, its slot
        // the staple the padlock went through, standing up through the slot in the hasp: with the padlock off, a loop to hook into
        if (free) s += P('M180.5 539.5v-4a4.5 4.5 0 0 1 9 0v4', 'none', 'stroke="#000" stroke-opacity=".35" stroke-width="3"') + P('M178 538v-4.5a4.5 4.5 0 0 1 9 0v4.5', 'none', 'stroke="#1a1e22" stroke-width="3.6"') + P('M177.6 537.4v-4a4.6 4.6 0 0 1 9.2 0', 'none', 'stroke="#aab2bc" stroke-width="1.3"');
        // the padlock lies on the boards like the hatch: drawn as seen from above, then laid into the floor's slope. Shut, its
        // shackle runs through the staple; open, it lies beside with the shackle swung out
        const flat = (cx, cy, a, inner) => '<g transform="translate(' + cx + ' ' + cy + ') scale(1 .42) rotate(' + a + ')">' + inner + '</g>';
        // its body has thickness: the top face lit, the front edge below it a darker side (stacked copies, so it follows the
        // turn), a light along the top's rim, the number wheels set into a recess; the shackle a round bar, light above, dark
        // below, with its own thin shadow; a contact shadow tight under the body. Shut and open alike
        const shk = open => open ? 'M-8 12v10a8 8 0 0 0 16 0v-4' : 'M-8 12v24a8 8 0 0 0 16 0v-24', v = st.run.pz.padlock?.v || lockOf(st, 'padlock').pz.start, pp = lockOf(st, 'padlock').pz;
        const lock = (cx, cy, a, open) => E(cx, cy + 5, 17, 5.4, '#000', 'opacity=".35"') + E(cx, cy + 4, 13, 3.4, '#000', 'opacity=".5"')
          + flat(cx + 1.5, cy + 3.5, a, P(shk(open), 'none', 'stroke="#000" stroke-opacity=".3" stroke-width="3.6"'))
          + flat(cx, cy, a, P(shk(open), 'none', 'stroke="#5a626c" stroke-width="3.8"') + P(shk(open), 'none', 'stroke="#d0d8e0" stroke-width="1.4" transform="translate(-.6 -.6)"'))
          + [3, 2, 1].map(d => flat(cx, cy + d, a, R(-14, -12, 28, 24, d === 3 ? '#0e1114' : '#1a1e22', 'rx="5"'))).join('')
          + flat(cx, cy, a, R(-14, -12, 28, 24, 'url(#gIron)', 'rx="5"') + R(-13.4, -11.4, 26.8, 22.8, 'none', 'rx="4.6" stroke="#dfe6ec" stroke-opacity=".4" stroke-width="1"') + R(-12.5, -5.5, 25, 11, '#0c0e10', 'rx="2"')
            + [0, 1, 2, 3].map(i => R(-10.5 + i * 5.6, -4, 4, 8, '#d8dee4', 'rx="1"') + T(-8.5 + i * 5.6, .4, 5, '#1a1e22', pp.syms ? pp.syms[v[i]] : v[i], 'font-family="Georgia,serif" font-weight="700"')).join(''));
        s += free ? lock(224, 529, 64, true) : lock(180, 517, 0, false);
      }
      // the loose board, one of the floorboards; lifted, the gap below it and the joist
      const bx = (xw, y) => 180 + (xw - 180) * (y - 250) / 220;
      if (!done(st, 'board')) s += '<g data-mv="board">' + P(`M${bx(248, 480)} 480L${bx(282, 480)} 480L${bx(282, 534)} 534L${bx(248, 534)} 534z`, 'url(#gFloor)', 'filter="url(#fWood)"') + Ln(bx(248, 480), 480, bx(282, 480), 480, '#0c0604', 2) + Ln(bx(248, 534), 534, bx(282, 534), 534, '#0c0604', 2) + Ln(bx(265, 482), 482, bx(267, 534), 534, '#0c0604', 1, 'stroke-opacity=".3"') + C(bx(265, 528), 528, 1.4, '#3a3e44') + C(bx(265, 486), 486, 1.2, '#3a3e44') + '</g>';
      else {
        s += P(`M${bx(248, 480)} 480L${bx(282, 480)} 480L${bx(282, 534)} 534L${bx(248, 534)} 534z`, '#0c0604') + Ln(bx(252, 508), 508, bx(278, 508), 508, '#3a2414', 3);
        if (!done(st, 'ring')) s += E(bx(265, 524), 526, 13, 3.4, '#000', 'opacity=".45"') + `<g transform="translate(${bx(265, 522)} 522) scale(1 .45) rotate(-70)">` + item('ring', 0, 0, .78) + '</g>';   // the ring and its hook, lying flat: the same tool as on the shelf
        // the board, prised up and leant on the wall in the corner
        s += '<g data-mv="boardLean">' + shadow(318, 490, 14, 3, .5) + P('M302 490L322 488L330 384L316 382z', 'url(#gFloor)', 'filter="url(#fWoodV)"') + P('M302 490L322 488L323 494L303 496z', '#2a1608') + Ln(316, 382, 302, 490, '#0c0604', 1.4, 'stroke-opacity=".5"') + '</g>';
      }
      // the trunk, on the floor
      s += shadow(74, 492, 66, 7) + R(14, 414, 118, 76, 'url(#gWood)', 'rx="5" filter="url(#fWoodV)"') + P('M14 420c0-22 26-32 59-32s59 10 59 32z', 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(14, 418, 118, 3, '#1a0c04', 'opacity=".6"')
        + [36, 110].map(x => R(x - 5, 392, 10, 98, 'url(#gGold)', 'opacity=".8"')).join('') + R(65, 418, 16, 18, 'url(#gGold)', 'rx="2"') + C(73, 428, 2, '#2a1a04');
      // the palette knife, put down on the floor in front of the trunk, lying flat: you are done with it (its curved lid would let it slide)
      if (done(st, 'board') && done(st, 'string')) s += shadow(84, 512, 34, 3, .55) + '<g transform="translate(0 508) scale(1 .55) translate(0 -508)">' + item('knife', 84, 504, 1.05, 4) + '</g>';   // put down once both its jobs are done
      return s + atticLight(-60) + vignette();
    },
    cabinet(st) {
      const pz = lockOf(st, 'shutters').pz, open = done(st, 'shutters'), v = open ? pz.answer : st.pz.v;
      let s = R(0, 0, W, H, 'url(#gWallCream)') + grain(0, 0, W, H) + R(0, 0, W, H, '#000', 'opacity=".3"');
      // the shelf board it stands on, and the house-shaped cabinet, near
      s += R(0, 540, W, 14, '#a07048') + R(0, 554, W, 22, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(0, 576, W, 6, '#0007');
      s += shadow(180, 544, 160, 10, .7) + P('M24 206L180 112L336 206z', 'url(#gWoodDk)', 'filter="url(#fWood)"') + Ln(24, 206, 180, 112, '#7a4a2a', 3) + R(30, 204, 300, 336, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(30, 204, 300, 336, 'none', 'stroke="#1a0c04" stroke-opacity=".6" stroke-width="3"');
      // five shutters, like the windows of a house
      v.forEach((o, i) => {
        const x = 46 + i * 56;
        s += `<g data-pz="${i}" class="pzk" role="button" aria-label="Shutter ${i + 1}: ${o ? 'open' : 'shut'}">` + shutter(o, x, i) + R(x - 6, 230, 56, 116, 'transparent') + '</g>';
      });
      // the lower door: shut, or swung open toward you on its left hinges, the tin and the knife inside
      s += cabDoor(open, st);
      return s + glow(-30, 300, 420, 'Warm', .5) + vignette(.9);
    },
    padlock(st) {
      // close to the trapdoor: its planks, the hasp, the padlock hanging through the staple
      let s = R(0, 0, W, H, 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + [60, 150, 240, 330].map(x => R(x - 2, 0, 4, H, '#1a0c04', 'opacity=".55"')).join('') + R(0, 0, W, H, '#000', 'opacity=".35"');
      s += '<g transform="translate(0 36)">';   // the lock, set lower, clear of the buttons at the top
      s += R(118, 0, 124, 150, 'url(#gIron)', 'rx="6"') + [28, 120].map(y => C(140, y, 6, '#2a2e34') + C(220, y, 6, '#2a2e34')).join('') + R(140, 52, 80, 70, '#000', 'opacity=".25" rx="6"');
      // the shackle; once the number is right the body drops on it: the shackle stands up, its free leg out of the body
      const sh = done(st, 'padlock') ? 'M100 250V140a80 80 0 0 1 160 0v34' : 'M100 250V170a80 80 0 0 1 160 0v80';
      s += '<g data-mv="shackle">' + P(sh, 'none', 'stroke="url(#gSteel)" stroke-width="26"') + P(sh, 'none', 'stroke="#000" stroke-opacity=".25" stroke-width="4"') + '</g>' + (done(st, 'padlock') ? E(260, 244, 13, 5, '#05060a') : '')
        + P('M162 122V92a18 18 0 0 1 36 0v30', 'none', 'stroke="#2a2e34" stroke-width="10"') + P('M162 122V92a18 18 0 0 1 36 0v30', 'none', 'stroke="#8a929c" stroke-width="3" stroke-opacity=".6"');
      s += shadow(180, 540, 140, 16, .7) + R(44, 240, 272, 290, 'url(#gIron)', 'rx="28"') + R(44, 240, 272, 290, '#000', 'rx="28" filter="url(#fGrain)"') + R(44, 240, 272, 290, 'none', 'rx="28" stroke="#1a1c1e" stroke-width="3"')
        + R(60, 256, 240, 10, '#fff', 'rx="5" opacity=".12"');
      s += wheels(lockOf(st, 'padlock').pz, st.pz, 180, 390, { w: 44, gap: 56, face: 'url(#gSteel)', ink: '#1a1e22', dim: '#3a4048' });
      return s + '</g>' + glow(-60, 300, 440, 'Warm', .35) + vignette(.9);
    },
  };

  // ------------------------------------------------------------------ THE BEEHIVE BOX
  // a honey-gold box on green baize, carved with a honeycomb and with bees; count them as you turn
  function hiveScene(st, inner) {
    let s = R(0, 0, W, H, '#120c06') + once(glow(180, 280, 360, 'Warm', .3))
      + R(0, 404, W, 236, 'url(#gWoodDk)', 'filter="url(#fWood)"') + R(0, 404, W, 6, '#3a2010')
      + P('M-40 448h440v192H-40z', '#24442a', 'filter="url(#fCloth)"') + P('M-40 448h440', 'none', 'stroke="#d6a94a" stroke-opacity=".4" stroke-width="2"');
    s += bxDefs + '<!--box-->' + bxRest('L');
    // the lid seen from above, lifted on its hinges once its lock is open
    if (done(st, 'lidDial')) s += bxOpenLid({ inner: '#2a1804', wall: 'url(#gHoney)', lid: 'url(#gHoneyTop)', glowCol: 'Warm' }, st) + (st.L && st.L.walls.includes(st.v) ? '' : P('M66 150L78 92h204l12 58z', 'url(#pHex)', 'opacity=".6"'));
    else s += P('M66 150h228l16 76H50z', 'url(#gHoneyTop)') + P('M66 150h228l16 76H50z', 'url(#pHex)') + P('M78 158h204l11 60H67z', 'none', 'stroke="#5a3a0a" stroke-opacity=".5" stroke-width="2"');
    s += R(50, 226, 260, 246, 'url(#gHoney)') + R(50, 226, 260, 246, 'url(#pHex)') + R(50, 226, 260, 246, '#000', 'filter="url(#fGrain)"') + R(50, 226, 260, 8, '#6a4210') + R(50, 464, 260, 8, '#6a4210');
    // stacked like a hive's boxes: a joint, its lower lip lit, between each; the edges bevelled
    for (const y of [300, 386]) s += R(50, y - 2.4, 260, 4, '#2a1602', 'opacity=".85"') + R(50, y + 1.6, 260, 1.6, '#ffe7a0', 'opacity=".4"') + R(50, y + 3.2, 260, 10, '#000', 'opacity=".07"');
    s += mbBevel(50, 226, 260, 246, 6);
    // wax run down from under the lid's lip
    for (const [x, h] of [[74, 14], [132, 22], [220, 12], [286, 18]]) s += P(`M${x - 5} 234c0 ${h} 10 ${h} 10 0z`, '#c8861a') + C(x - 1.5, 236 + h * .4, 1.6, '#fff', 'opacity=".35"');
    s += bxShade('L') + inner;
    return s + '<!--/box-->' + glow(-60, 300, 420, 'Candle', .9) + vignette(1.1);
  }
  // a bee seen from above, as it sits on the comb: four wings spread (fore and hind), a striped body, head and feelers
  // forward; its own soft shadow under it. Centred on its thorax-and-body, 37 across the wings and 31 long, head up
  const BEE = '<ellipse cx="1" cy="3" rx="6.6" ry="12" fill="#2a1604" opacity=".3"/>' + [1, -1].map(q => `<g transform="scale(${q} 1)">`
      + '<path d="M2 -3.4C8 -12 18 -13 18.6 -7.6C18.6 -2.6 9 -.6 2.4 -1.6Z" fill="#fffaea" fill-opacity=".9" stroke="#5a3a10" stroke-width=".7"/>'
      + '<path d="M2.4 -1C9 -.6 14 3 12.4 6.4C10 9 4.6 4.6 2 .8Z" fill="#fff8e2" fill-opacity=".75" stroke="#5a3a10" stroke-width=".7"/>'
      + '<path d="M3 -3.2Q9 -8 15.6 -8.8M3 -.4Q7.4 1.4 10.4 5" fill="none" stroke="#a88a50" stroke-width=".5"/></g>').join('')
    + '<path d="M0 -.6C5.4 -.6 6.2 5 4.8 9C3.6 12.4 1.6 14.6 0 15.4C-1.6 14.6 -3.6 12.4 -4.8 9C-6.2 5 -5.4 -.6 0 -.6Z" fill="#f0b428" stroke="#3a2408" stroke-width=".8"/>'
    + '<path d="M-5.4 3.2Q0 5.2 5.4 3.2L5.4 5.6Q0 7.6 -5.4 5.6ZM-4.8 8.2Q0 10.2 4.8 8.2L3.9 10.7Q0 12.4 -3.9 10.7Z" fill="#2e1a08"/>'
    + '<circle cy="-3.4" r="4.3" fill="#8a5a1a" stroke="#3a2408" stroke-width=".8"/><path d="M-2.6 -5.4Q0 -7 2.6 -5.4" stroke="#d8a850" stroke-width="1.1" fill="none"/>'
    + '<circle cy="-9.2" r="3.1" fill="#3a2408"/><path d="M-1.4 -11.8Q-2.4 -14.8 -5 -15.4M1.4 -11.8Q2.4 -14.8 5 -15.4" fill="none" stroke="#3a2408" stroke-width=".9" stroke-linecap="round"/>';
  // the same bee as lines, for engraving
  const BEE_LINES = 'M2 -3.4C8 -12 18 -13 18.6 -7.6C18.6 -2.6 9 -.6 2.4 -1.6ZM2.4 -1C9 -.6 14 3 12.4 6.4C10 9 4.6 4.6 2 .8ZM-2 -3.4C-8 -12 -18 -13 -18.6 -7.6C-18.6 -2.6 -9 -.6 -2.4 -1.6ZM-2.4 -1C-9 -.6 -14 3 -12.4 6.4C-10 9 -4.6 4.6 -2 .8Z'
    + 'M0 -.6C5.4 -.6 6.2 5 4.8 9C3.6 12.4 1.6 14.6 0 15.4C-1.6 14.6 -3.6 12.4 -4.8 9C-6.2 5 -5.4 -.6 0 -.6ZM-5 4.4Q0 6.4 5 4.4M-4.4 9.4Q0 11.4 4.4 9.4'
    + 'M4.3 -3.4A4.3 4.3 0 1 0 -4.3 -3.4A4.3 4.3 0 1 0 4.3 -3.4ZM3.1 -9.2A3.1 3.1 0 1 0 -3.1 -9.2A3.1 3.1 0 1 0 3.1 -9.2ZM-1.4 -11.8Q-2.4 -14.8 -5 -15.4M1.4 -11.8Q2.4 -14.8 5 -15.4';
  const bee = (x, y, k = 1.2, rot = 0) => `<g class="bee" transform="translate(${x} ${y}) rotate(${rot}) scale(${f(k * .95)})">${BEE}</g>`;
  // where they sit: clear of the joints (y 300 and 386) and of the hinges, the counts the puzzle's (L.bees)
  const bees = (st, side) => ({ right: [[98, 268, 10], [260, 266, -15], [180, 350, 0], [90, 432, 14], [268, 432, -12]], back: [[104, 343, 14], [254, 350, -16]], left: [[90, 266, -10], [272, 268, 18], [90, 432, 6], [184, 432, -12]], front: [] })[side]
    .slice(0, st.L.bees[side]).map(([x, y, r]) => bee(x, y, 1.3, r)).join('');
  // a flat-topped hexagon, and the ring of six round a middle one (clockwise from the top)
  const hex = (x, y, r, fill, ex = '') => P('M' + [0, 60, 120, 180, 240, 300].map(a => `${f(x + r * Math.cos(a * Math.PI / 180))} ${f(y + r * Math.sin(a * Math.PI / 180))}`).join('L') + 'z', fill, ex);
  const ring6 = (x, y, d) => [-90, -30, 30, 90, 150, 210].map(a => [x + d * Math.cos(a * Math.PI / 180), y + d * Math.sin(a * Math.PI / 180)]);
  const { f } = Art;
  const hive = {
    front(st) {
      const pz = lockOf(st, 'comb').pz, sp = st.run.pz.comb, v = done(st, 'comb') ? pz.answer : sp ? sp.v : pz.answer.map(() => 0);
      // the honeycomb lock, set in the face: the same seven cells as its close-up, the middle one plain
      let s = R(110, 276, 140, 126, '#3a2408', 'rx="12"') + R(110, 276, 140, 126, 'none', 'rx="12" stroke="#6a4210" stroke-width="3"') + R(114, 280, 132, 10, '#000', 'opacity=".3"') + hex(180, 339, 16, '#5a3a0a') + hex(180, 339, 10, '#4a2e08');
      ring6(180, 339, 30).forEach(([x, y], i) => { s += hex(x, y, 16, v[i] ? '#ffc840' : '#2a1804', 'stroke="#6a4210" stroke-width="2"') + (v[i] ? glow(x, y, 24, 'Warm', .6) : ''); });
      // a thin drawer with no handle; the comb pops it out towards you
      if (!done(st, 'comb')) s += R(110, 410, 140, 42, '#5a3a0a', 'rx="4"') + R(114, 414, 132, 34, 'url(#gHoneyTop)', 'rx="3"') + R(114, 414, 132, 2, '#fff', 'opacity=".2"');
      else s += bxDrawer(110, 410, 140, 42, { deep: 56, front: 'url(#gHoneyTop)', wall: '#3a2408', floor: '#5a3a0a', knob: '', stand: done(st, 'bit') ? '' : shadow(62, 88, 18, 3, .5) + item('keyBit', 62, 66, 1.1, -50), inside: done(st, 'bit') ? '' : item('keyBit', 180, 438, .9) });
      // the lid's lock: a strap from the lid into a lock body with three number wheels, just under the seam
      s += bxFrontLock(done(st, 'lidDial'), done(st, 'lidDial') ? lockOf(st, 'lidDial').pz.answer : (st.run.pz.lidDial?.v || lockOf(st, 'lidDial').pz.start));
      return hiveScene(st, s);
    },
    right(st) {
      // a slip of paper in a slot, its tab pointing up; pulled the way it points, it stands up out of the slot, its foot
      // still held in it, its top curling over towards you
      let s = bees(st, 'right') + R(146, 418, 68, 10, '#140a02', 'rx="3"') + R(146, 426, 68, 2, '#fff', 'opacity=".2"');
      if (!done(st, 'tab')) s += R(168, 404, 24, 18, '#efe2c4', 'rx="2"') + Ln(172, 410, 188, 410, '#8a7a5a', 1);
      else s += '<g data-mv="card">' + P('M156 420c-2-8 6-14 6-40h60c0 26-8 32-6 40z', '#000', 'opacity=".22" filter="url(#fSoft)"')   // its shadow on the face, to one side
        + P('M152 422c2-14 2-30-2-44h60c-4 14-4 30-2 44z', '#efe2c4') + P('M152 422c2-14 2-30-2-44h60c-4 14-4 30-2 44z', '#000', 'filter="url(#fGrain)" opacity=".4"')
        + P('M150 378c8-6 52-6 60 0c-6 4-54 4-60 0z', '#d8c8a4') + [392, 404].map(y => Ln(158, y, 202, y, '#6a5a40', 1.4)).join('') + '</g>' + R(146, 418, 68, 6, '#140a02', 'rx="3"');
      return hiveScene(st, s);
    },
    back(st) {
      let s = bees(st, 'back') + hex(180, 300, 30, 'none', 'stroke="#6a4210" stroke-width="4"') + C(180, 300, 3.4, '#140a02');
      if (done(st, 'poke')) s += bxPinIn('needle', 180, 300, [10, 40]);
      // the slot the bee head dropped into: it sticks out of it, ready to pull
      s += R(140, 416, 80, 10, '#140a02', 'rx="3"') + R(140, 424, 80, 2, '#fff', 'opacity=".2"');
      // it stands up out of the slot, its lower half down inside it
      if (done(st, 'poke') && !done(st, 'bow')) s += '<clipPath id="hvSlotTop"><rect x="0" y="0" width="360" height="421"/></clipPath><g clip-path="url(#hvSlotTop)">' + item('beeHead', 180, 412, .85) + '</g>' + R(140, 421, 80, 5, '#140a02') + R(140, 424, 80, 2, '#fff', 'opacity=".2"');
      return hiveScene(st, s);
    },
    left(st) {
      const slid = done(st, 'slider');
      let s = bees(st, 'left') + P('M232 424l20-6 14 8 20-10 22 4', 'none', 'stroke="#3a2408" stroke-width="3"');
      if (!done(st, 'needle')) s += Ln(242, 428, 302, 414, '#d8dee4', 2.2) + C(300, 414, 2.4, 'none', 'stroke="#5a626c" stroke-width="1"') + P('M301 415c7 5 4 13-3 15', 'none', 'stroke="#d83a2a" stroke-width="1.4"');   // threaded red, as on the shelf
      // the honey plate runs in grooves; it slides away into the box through a slit at its right edge, leaving its end showing
      s += R(126, 264, 108, 5, '#6a4210', 'rx="2"') + R(126, 371, 108, 5, '#6a4210', 'rx="2"');
      if (slid) s += R(130, 270, 100, 100, '#140a02', 'rx="4"') + R(130, 270, 100, 100, 'url(#bxDeep)', 'opacity=".5"') + bxSeam(END3.hive.rect, 'right', '#8a5a14', boltOf(st))
        // the lock behind the plate: a brass escutcheon, a bee engraved on it over a real keyhole
        + R(158, 294, 44, 60, 'url(#gBrassBody)', 'rx="6"') + '<g transform="translate(180 305) scale(.62)">' + engrave(BEE_LINES, 1.8) + '</g>' + keyhole(180, 328)
        + R(218, 270, 12, 100, 'url(#gHoneyTop)') + R(218, 270, 12, 100, '#000', 'opacity=".3"');
      else s += '<g data-mv="plate">' + R(130, 270, 100, 100, 'url(#gHoneyTop)', 'rx="4"') + R(130, 270, 100, 100, 'none', 'rx="4" stroke="#6a4210" stroke-width="3"') + R(132, 272, 96, 3, '#fff', 'opacity=".25"')
        // a drop of honey carved in it, in a cell of the comb (not a bee: the bees on the sides are for counting)
        + hex(180, 320, 30, 'none', 'stroke="#6a4210" stroke-width="2.4"')
        + P('M180 298c-10 14-16 22-16 30a16 16 0 0 0 32 0c0-8-6-16-16-30z', '#c8861a', 'stroke="#6a4210" stroke-width="2.4"') + P('M173 326a8 8 0 0 0 5 9', 'none', 'stroke="#fff3c0" stroke-width="2.4" stroke-linecap="round" opacity=".7"') + '</g>';
      s += R(230, 266, 4, 108, '#140a02');   // the slit it slides into
      return hiveScene(st, s);
    },
    lid(st) {
      const open = done(st, 'lidDial');
      // the lock on the box's front, under the lid's edge; once open, the lid is up and you see into the box:
      // a bit of old comb, the key stem, and the pressed flower (six petals clockwise from the top, some dyed gold)
      let contents = shadow(84, 172, 26, 2.4, .5) + '<g transform="translate(0 170) scale(1 .6) translate(0 -170)">' + [[70, 160], [84, 152], [84, 168], [98, 160]].map(([x, y]) => hex(x, y, 8, '#c8861a', 'stroke="#6a4210" stroke-width="1.5"')).join('') + '</g>'
        + (done(st, 'stem') ? '' : shadow(148, 198, 36, 3, .55) + '<g transform="translate(0 198) scale(1 .6) translate(0 -198)">' + item('stem', 146, 188, 1.5, -10) + '</g>')
        + shadow(254, 212, 38, 3, .5) + '<g transform="translate(0 212) scale(1 .62) translate(0 -212)">' + R(220, 150, 68, 60, '#efe6d0', 'rx="2" transform="rotate(4 254 180)"');
      // long petals pointing out from the middle, so it reads as a flower, not a ring of dots
      ring6(254, 180, 12).forEach(([x, y], i) => { const ang = Math.atan2(y - 180, x - 254) * 180 / Math.PI + 90; contents += E(x, y, 5, 9.5, st.L.petals[i] ? '#e8b020' : '#d8d0e0', `stroke="#8a7a5a" stroke-width="1" transform="rotate(${ang.toFixed(1)} ${x} ${y})"`) + Ln(254 + (x - 254) * .5, 180 + (y - 180) * .5, 254 + (x - 254) * 1.45, 180 + (y - 180) * 1.45, '#8a7a5a', .7, 'stroke-opacity=".6"'); });
      contents += C(254, 180, 5.5, '#8a5a14') + '</g>';   // the card lies flat
      let s = bxLockUp(st, 'lidDial', { open, top: 'url(#gHoneyTop)', edge: 'url(#gHoney)', face: 'url(#gHoney)', trim: '#6a4210', light: 'L',
        lidIn: 'url(#gHoneyTop)', wall: 'url(#gHoney)', floor: '#3a2a10', title: 'THE HIVE', ink: '#3a2410', contents,
        topOver: open ? P('M30 0h300l-6 118H36z', 'url(#pHex)', 'opacity=".6"') : R(0, 0, W, 196, 'url(#pHex)', 'opacity=".8"'),
        faceOver: R(0, 230, W, 410, 'url(#pHex)', 'opacity=".9"') + [[60, 14], [132, 24], [236, 12], [300, 20]].map(([x, h]) => P(`M${x - 7} 230c0 ${h} 14 ${h} 14 0z`, '#c8861a')).join('') });
      return s + glow(-40, 120, 420, 'Candle', .6) + vignette(.9);
    },
    comb(st) {
      const pz = lockOf(st, 'comb').pz, solved = done(st, 'comb'), v = solved ? pz.answer : st.pz.v;
      let s = R(0, 0, W, H, 'url(#gHoney)') + R(0, 0, W, H, 'url(#pHex)') + R(0, 0, W, H, '#000', 'opacity=".35"');
      s += dkHung(30, 204, 300, 272, 26, .45) + R(30, 204, 300, 272, '#3a2408', 'rx="26"') + R(30, 204, 300, 272, 'none', 'rx="26" stroke="#6a4210" stroke-width="5"');   // the same rounded window as on the box
      // the middle cell is plain, as on the box: a bee carved here would be one more bee to count on the front, which has none
      s += hex(180, 340, 46, '#5a3a0a', 'stroke="#2a1804" stroke-width="3"') + hex(180, 340, 30, '#4a2e08');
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
    // a cobweb in the top corner: four spokes out from it, rings of thread sagging between them
    18: (x, y, w, h, k) => { const ox = x + 6 * k, oy = y + 2, A = [0, 28, 58, 90].map(d => d * Math.PI / 180), pt = (r, a) => [ox + r * Math.cos(a), oy + r * Math.sin(a)];
      let d = A.map(a => { const [px, py] = pt(28 * k, a); return `M${ox} ${oy}L${px.toFixed(1)} ${py.toFixed(1)}`; }).join('');
      for (const r of [9, 17, 25]) for (let i = 0; i < 3; i++) { const [ax, ay] = pt(r * k, A[i]), [bx, by] = pt(r * k, A[i + 1]), [mx, my] = pt(r * k * .82, (A[i] + A[i + 1]) / 2); d += `M${ax.toFixed(1)} ${ay.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`; }
      return P(d, 'none', `stroke="#d8d0c0" stroke-opacity=".6" stroke-width="${.7 * k}"`)
      + [[-14, -2], [-4, -1], [8, -2], [16, -1], [2, -3]].map(([dx, dy]) => E(x + w / 2 + dx * k, y + h + dy * k, 3 * k, 1 * k, '#6a5e50', 'opacity=".7"')).join(''); },
    19: (x, y, w, h, k) => P(`M${x + w / 2 - 22 * k} ${y + h}c${-2 * k} ${-10 * k} 0 ${-16 * k} ${6 * k} ${-18 * k}l${2 * k} ${-12 * k}c0 ${-4 * k} ${5 * k} ${-4 * k} ${5 * k} 0l0 ${10 * k}l${2 * k} ${-14 * k}c0 ${-4 * k} ${5 * k} ${-4 * k} ${5 * k} 0l0 ${14 * k}l${3 * k} ${-12 * k}c${1 * k} ${-4 * k} ${6 * k} ${-3 * k} ${5 * k} ${1 * k}l${-2 * k} ${14 * k}l${6 * k} ${-6 * k}c${3 * k} ${-3 * k} ${7 * k} 0 ${4 * k} ${3 * k}l${-8 * k} ${12 * k}c${-2 * k} ${4 * k} ${-2 * k} ${6 * k} ${-2 * k} ${8 * k}z`, '#5a3a6a') + R(x + w / 2 - 22 * k, y + h - 4 * k, 22 * k, 4 * k, '#3a2448'),
  };
  // the stamp safe as seen across the room: the same face as in close-up, a third the size
  const safeFace = (st, x, y) => {
    let s = dkHung(x, y, 100, 163, 5, .3) + shadow(x + 50, y + 164, 56, 5) + R(x, y, 100, 163, 'url(#gIron)', 'rx="5"') + R(x, y, 100, 163, '#000', 'rx="5" filter="url(#fGrain)"') + R(x, y, 100, 163, 'none', 'rx="5" stroke="#1a1c1e" stroke-width="1.5"')
      + [[6, 6], [94, 6], [6, 157], [94, 157]].map(([dx, dy]) => C(x + dx, y + dy, 2, 'url(#gSteel)')).join('') + R(x + 17, y + 15, 66, 25, '#0a1410', 'rx="3"');
    // the display, as in the close-up: the digits typed so far (the code, once open), a dash for each still to come
    const code = String(st.L.steps.find(t => t.id === 'safe').pz.answer), typed = done(st, 'safe') ? code : String(st.run.pz.safe?.v || '');
    s += [0, 1, 2, 3].map(i => typed[i] ? T(x + 30 + i * 13, y + 27.5, 12, '#4dff88', typed[i], 'font-family="ui-monospace,monospace"') : R(x + 26 + i * 13, y + 27, 8, 2, '#2a6a3a')).join('');
    for (let i = 0; i < 12; i++) s += R(x + 21 + (i % 3) * 20.7, y + 47 + Math.floor(i / 3) * 20.7, 16, 16, 'url(#gSteel)', 'rx="3"') + R(x + 21 + (i % 3) * 20.7, y + 47 + Math.floor(i / 3) * 20.7, 16, 16, 'none', 'rx="3" stroke="#3a3e44"');
    if (!done(st, 'safe')) s += R(x + 7, y + 131, 86, 28, '#2a2e32', 'rx="2"') + R(x + 10, y + 134, 80, 22, 'none', 'stroke="#4a5058" rx="2"') + R(x + 43, y + 143, 14, 4, '#8a929c', 'rx="2"');
    else {
      s += R(x + 7, y + 131, 86, 28, '#0a0806', 'rx="2"') + R(x + 7, y + 151, 86, 8, '#2a2e32') + R(x + 7, y + 151, 86, 1.2, '#4a5058') + dkQuad([[x + 7, y + 159], [x + 93, y + 159], [x + 97, y + 172], [x + 3, y + 172]], '#2a2e32');
      if (!done(st, 'yardKey')) s += item('yardKey', x + 29, y + 145, .5);
      s += E(x + 72, y + 155, 20, 1.6, '#000', 'opacity=".5"') + `<g transform="rotate(3 ${x + 70} ${y + 145})">` + R(x + 54, y + 133, 36, 22, '#efe2c4') + st.L.night.map((u, i) => R(x + 59 + i * 6, y + 139 + (u ? 0 : 7), 3.4, 6, '#c8302a')).join('') + '</g>';
    }
    return s;
  };
  const post = {
    counter(st) {
      const on = postOn(st);
      let s = postRoom() + pendant(180, on);
      // the sheet of stamps, framed under glass on the wall; the stamp lamp makes some glow
      s += Ln(56, 157, 100, 134, '#2a1a10', 1.2) + Ln(144, 157, 100, 134, '#2a1a10', 1.2) + C(100, 134, 2.4, '#8a6420') + dkHung(30, 156, 140, 116, 3) + R(30, 156, 140, 116, '#3a2414', 'rx="3"') + R(36, 162, 128, 104, '#efe6d0');
      const at = i => [40 + (i % 4) * 31, 166 + Math.floor(i / 4) * 33];
      st.L.stamps.forEach((n, i) => { s += postStamp(...at(i), n, i); });
      const marks = st.L.glow.map(i => { const [x, y] = at(i); // the stamp itself fluoresces under the lamp: its paper glows violet-white and its own printed value shines
        return C(x + 13, y + 14, 30, 'url(#gGlowUv)', 'opacity=".9" style="mix-blend-mode:screen"') + R(x, y, 26, 29, '#b89aff', 'opacity=".55"') + R(x + 3, y + 3, 20, 15, '#d8c4ff', 'opacity=".75"') + T(x + 13, y + 23, 11, '#ffffff', st.L.stamps[i], 'stroke="#4a1ab8" stroke-width="1.4" paint-order="stroke"'); }).join('');
      if (done(st, 'stamps')) s += marks;
      else if (st.beam && st.run.held === 'uv') s += `<g mask="url(#mReveal)">${marks}</g>`;
      s += R(36, 162, 128, 104, 'url(#gGlass)') + P('M44 262l52-96h14l-52 96z', '#fff', 'opacity=".07"');   // the glass over them, a streak of glare
      // the counter's top, seen from a little above; the parcel scale and a parcel stand on it; the stamp safe
      s += P('M18 327h324l4 9H14z', 'url(#gWoodLt)') + P('M18 327h324l4 9H14z', '#fff', 'opacity=".14"') + Ln(14, 336, 346, 336, '#fff', 1, 'stroke-opacity=".22"');
      s += E(78, 334.6, 32, 2, '#000', 'opacity=".5"') + E(109, 330.6, 13, 1.5, '#000', 'opacity=".45"') + '<g transform="translate(0 -5.4)">' + R(48, 326, 60, 14, '#3a3e44', 'rx="3"') + R(64, 306, 28, 22, '#e8e0cc', 'rx="3"') + Ln(78, 312, 84, 320, '#c8302a', 1.6) + R(76, 300, 4, 7, '#5a5e64') + E(78, 300, 34, 6, 'url(#gSteel)') + E(78, 299, 30, 4, '#fff', 'opacity=".15"')
        + '</g>' + R(98, 314.6, 22, 16, '#c8a878', 'rx="1"') + R(98, 314.6, 22, 1.4, '#fff', 'opacity=".2"') + Ln(98, 322.6, 120, 322.6, '#6a4a2a', 1.2) + Ln(109, 314.6, 109, 330.6, '#6a4a2a', 1.2);
      s += safeFace(st, 214, 174);
      // the counter and its drawer
      s += shadow(180, 504, 180, 10, .7) + R(14, 336, 332, 16, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(14, 350, 332, 4, '#0008') + R(22, 354, 316, 146, 'url(#gWood)', 'filter="url(#fWoodV)"');
      s += R(196, 368, 128, 116, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"') + R(22, 470, 316, 30, '#000', 'opacity=".25"');
      // the sign, a plate on the counter's front panel (clear of the clock at the top on any phone): two lines, room round the letters
      s += shadow(261, 452, 50, 4, .5) + R(212, 402, 98, 48, '#7a1a1a', 'rx="4"') + R(215, 405, 92, 42, 'none', 'stroke="#d6a94a" stroke-opacity=".55" rx="3"') + shine(212, 402, 98, 4, 0, 2, '#fff', 'opacity=".15"')
        + T(262, 417.8, 13, '#f4e8c8', 'POST', 'letter-spacing="4" font-family="Georgia,serif"') + T(262, 434.8, 13, '#f4e8c8', 'OFFICE', 'letter-spacing="3" font-family="Georgia,serif"');
      if (!done(st, 'drawer')) s += R(58, 360, 116, 38, 'url(#gWoodLt)', 'rx="3" filter="url(#fWoodV)"') + R(106, 372, 20, 15, 'url(#gGold)', 'rx="2"') + keyhole(116, 379, .62);
      else {
        s += '<g data-mv="drawerOut">' + dkDrawerOut(58, 360, 116, 38, 32) + R(106, 404, 20, 15, 'url(#gGold)', 'rx="2"') + keyhole(116, 411, .62) + seatIn('drawerKey', [116, 411], HOLE.post.drawer.s, keyHang('drawerKey')) + E(84, 384, 12, 3, '#efe2c4', 'opacity=".6"');   // the key still in its lock, out with the drawer
        if (!done(st, 'uv')) s += item('uv', 122, 376, .62, 80);
        s += '</g>';
      }
      return s + postLight(st) + vignette();
    },
    sorting(st) {
      const on = false;   // its switch is left off at night (the card in the safe): its lamp stays dark when the power comes on
      let s = postRoom() + pendant(120, on);
      // the sorting table, the pigeonhole case standing on it, parcels on the shelf below
      s += shadow(120, 502, 104, 8, .6) + R(20, 312, 200, 10, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(20, 322, 200, 3, '#0008') + [26, 206].map(x => R(x, 322, 8, 178, 'url(#gWoodDk)')).join('') + R(26, 440, 188, 6, 'url(#gWoodDk)')
        + [[44, 408, 46, 32, '#b08a5a'], [94, 418, 36, 22, '#c8a070'], [150, 412, 40, 28, '#a07848']].map(([x, y, w, h, c]) => R(x, y, w, h, c, 'rx="1"') + Ln(x + w / 2, y, x + w / 2, y + h, '#5a3a1a', 1.2) + Ln(x, y + h / 2, x + w, y + h / 2, '#5a3a1a', 1.2) + R(x + 4, y + 4, 12, 8, '#efe2c4', 'opacity=".8"')).join('');
      s += R(28, 136, 184, 176, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(24, 130, 192, 8, 'url(#gWoodLt)', 'rx="1"');
      for (let i = 0; i < 9; i++) {
        const n = 11 + i, x = 36 + (i % 3) * 60, y = 144 + Math.floor(i / 3) * 56;
        s += R(x, y, 52, 40, '#140a04') + R(x, y, 52, 10, '#000', 'opacity=".4"') + R(x - 2, y + 40, 56, 8, 'url(#gWoodLt)') + R(x + 16, y + 40.6, 20, 7, '#d6a94a', 'rx="1"') + T(x + 26, y + 44.3, 5.8, '#2a1a08', n, 'font-weight="700"');   // the box numbers, readable from the room
        if (holeThing[n]) s += holeThing[n](x, y, 52, 40, .5);
        if (n === st.L.box) s += P(`M${x + 12} ${y + 35}h28l3 5h-34z`, '#efe2c4') + (done(st, 'battery') ? '' : R(x + 19, y + 31, 15, 6, '#2a2e34', 'rx="2"') + R(x + 19, y + 31, 6, 6, '#d6a94a', 'rx="2"'));   // the envelope lying flat, the battery on it
      }
      // the post bike against the wall, its lamp on the handlebars
      const wh = (x, y) => C(x, y, 30, 'none', 'stroke="#1a1a1a" stroke-width="5"') + C(x, y, 3, '#8a929c') + [0, 30, 60, 90, 120, 150].map(a => { const c = Math.cos(a * Math.PI / 180) * 27, d = Math.sin(a * Math.PI / 180) * 27; return Ln(x - c, y - d, x + c, y + d, '#8a929c', .8); }).join('');
      s += '<g transform="translate(-14 0)">' + shadow(272, 500, 84, 6, .6) + wh(232, 468) + wh(318, 468)
        + P('M232 468l34 0 -8-52M266 468l42-46M258 416h50M232 468l26-52M308 418l10 50', 'none', 'stroke="#c8302a" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"')
        + R(248, 404, 22, 7, '#2a2a2a', 'rx="3"') + Ln(258, 411, 258, 418, '#3a3e44', 3) + Ln(308, 418, 304, 396, '#3a3e44', 3.4) + Ln(292, 394, 314, 398, '#2a2a2a', 4) + C(266, 468, 7, 'none', 'stroke="#3a3e44" stroke-width="2"')
        + R(302, 404, 44, 30, '#5a4a30', 'rx="2" opacity=".25"') + R(302, 404, 44, 30, 'none', 'stroke="#6a5a3a" stroke-width="2.4" rx="2"') + [313, 324, 335].map(x => Ln(x, 404, x, 434, '#6a5a3a', 1.6)).join('') + Ln(302, 419, 346, 419, '#6a5a3a', 1.4) + Ln(318, 434, 314, 448, '#3a3e44', 2) + C(314, 448, 1.8, '#5a5e64')   // the stay down to the fork
        + P('M306 404l-2-7M328 404l-14-7', 'none', 'stroke="#3a2a1a" stroke-width="2" stroke-linecap="round"')   // straps up to the handlebars
        + R(299, 399, 24, 3, '#3a3e44', 'rx="1"') + R(305.6, 392.6, 7, 9, '#3a3e44', 'rx="2"') + Ln(306, 395.4, 312.4, 396.6, '#8a929c', .9) + C(309, 401.6, 1.6, '#8a929c');   // the clamp round the bar, its bolt below   // the lamp bracket, clamped to the stem
      if (!done(st, 'deadLamp')) s += R(300, 384, 22, 15, '#c8302a', 'rx="5"') + R(302, 386, 14, 3, '#fff', 'rx="1.5" opacity=".3"') + E(322, 391.5, 3.4, 7.4, '#3a3e44') + E(323, 391.5, 2, 5.6, '#e8e0c8', 'opacity=".6"');
      s += '</g>';
      // the mail sack on the floor, or lying tipped over with the letters spilled out of it
      if (!done(st, 'sack')) s += '<g data-mv="sackUp">' + shadow(104, 512, 64, 6) + P('M48 512c-10-50 0-90 30-104h52c30 14 40 54 30 104z', '#8a7a5a', 'filter="url(#fCloth)"') + P('M78 408c-4-10 4-16 8-10 6-8 16-8 20 0 6-8 14-4 12 10', '#7a6a4a') + P('M76 410c12-6 44-6 56 0', 'none', 'stroke="#5a4a30" stroke-width="5"') + T(104, 466, 18, '#5a4a30', 'MAIL', 'letter-spacing="3"') + P('M60 440c4 30 4 50 0 66', 'none', 'stroke="#000" stroke-opacity=".15" stroke-width="6"') + '</g>';
      else {
        s += '<g data-mv="sackDown">' + shadow(92, 516, 66, 6) + P('M30 512c-6-20 0-40 22-48 30-8 60-6 76 2l8 46c-24 8-70 10-106 0z', '#8a7a5a', 'filter="url(#fCloth)"') + E(132, 490, 9, 24, '#2a2014') + P('M52 470c10 8 10 30 4 40', 'none', 'stroke="#000" stroke-opacity=".15" stroke-width="5"') + T(80, 494, 12, '#5a4a30', 'MAIL', 'letter-spacing="2" transform="rotate(-4 80 494)"') + '</g>';
        s += '<g data-mv="letters">';
        for (const [x, y, a] of [[140, 506, -10], [166, 516, 14], [192, 508, -24], [150, 530, 30], [200, 530, 8], [128, 518, -4]]) s += R(x - 14, y - 9, 28, 18, '#efe2c4', `transform="rotate(${a} ${x} ${y})"`) + R(x - 10, y - 5, 10, 2, '#6a5a40', `transform="rotate(${a} ${x} ${y})"`) + R(x + 5, y - 7, 7, 8, '#c8402a', `opacity=".8" transform="rotate(${a} ${x} ${y})"`);
        if (!done(st, 'drawerKey')) s += item('drawerKey', 172, 528, .6, 20);
        s += '</g>';
      }
      return s + postLight({ ...st, run: { ...st.run, done: {} } }) + vignette();
    },
    door(st) {
      const on = postOn(st), out = done(st, 'out');
      const postLock = () => R(204, 300, 40, 56, 'url(#gBrassBody)', 'rx="6"') + C(224, 318, 5, '#1a0c04') + P('M221.6 318h4.8l1.6 14h-8z', '#1a0c04');   // on the door shut or open
      let s = postRoom() + pendant(180, on);
      s += dkHung(22, 156, 76, 104, 1, .3) + R(22, 156, 76, 104, '#efe2c4') + R(22, 156, 76, 104, '#000', 'filter="url(#fGrain)"') + T(60, 184, 10, '#7a1a1a', 'KEEP', 'letter-spacing="1"') + T(60, 202, 10, '#7a1a1a', 'LETTERS', 'letter-spacing="1"') + T(60, 220, 10, '#7a1a1a', 'DRY', 'letter-spacing="1"') + P('M47 242a13 10 0 0 1 26 0q-3.2-2.4-6.5 0-3.2-2.4-6.5 0-3.2-2.4-6.5 0-3.2-2.4-6.5 0z', '#3a6a8a') + P('M60 232v-2', 'none', 'stroke="#3a6a8a" stroke-width="1.4" stroke-linecap="round"') + P('M60 242v9a2.4 2.4 0 0 1-4.8 0', 'none', 'stroke="#3a3028" stroke-width="1.6" stroke-linecap="round"')
        + C(27, 161, 2, '#c8402a') + C(93, 161, 2, '#c8402a');
      // the yard door; at the end it stands open, swung in on its hinges, the lit yard beyond
      s += R(108, 120, 144, 380, '#1a1410') + R(108, 120, 144, 4, '#3a2a20');
      if (out) {
        s += dkNight(116, 128, 128, 372, 'yard', 'po1') + R(116, 492, 128, 8, '#2a2420');
      } else {
        s += R(116, 128, 128, 372, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(116, 128, 4, 372, '#000', 'opacity=".3"') + [[130, 144, 100, 140], [130, 304, 100, 180]].map(([x, y, w, h]) => R(x, y, w, h, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"')).join('')
          + [150, 450].map(y => R(112, y, 8, 22, '#2a2a2a', 'rx="1"')).join('') + dkHung(204, 300, 40, 56, 6, .35) + postLock();
      }
      // the main switches in their box, the cable up to the ceiling
      const sp = st.run.pz.power, v = done(st, 'power') ? st.L.night : sp ? sp.v : [0, 0, 0, 0, 0];
      s += dkConduit(301, 92, 196) + dkHung(262, 196, 78, 116, 5) + R(262, 196, 78, 116, 'url(#gGrey)', 'rx="5"') + R(262, 196, 78, 116, '#000', 'rx="5" filter="url(#fGrain)"') + dkScrews([[267, 201], [335, 201], [267, 307], [335, 307]]);
      v.forEach((u, i) => { const x = 272 + i * 14; s += R(x, 226, 8, 50, '#1a1c20', 'rx="3"') + R(x - 2, u ? 228 : 258, 12, 16, '#c8302a', 'rx="3"'); });
      s += C(326, 211, 3.6, on ? '#4dff88' : '#5a1a1a') + (on ? glow(326, 211, 20, 'Green', .9) : '');   // the lamp top right, as close up
      return s + postLight(st) + vignette();
    },
    safe(st) {
      const open = done(st, 'safe');
      let s = R(0, 0, W, H, '#1a1410') + R(0, 560, W, 80, 'url(#gWoodLt)', 'filter="url(#fWood)"');
      s += shadow(180, 566, 160, 16, .7) + R(30, 70, 300, 490, 'url(#gIron)', 'rx="16"') + R(30, 70, 300, 490, '#000', 'rx="16" filter="url(#fGrain)"') + R(30, 70, 300, 490, 'none', 'rx="16" stroke="#1a1c1e" stroke-width="3"')
        + [[48, 88], [312, 88], [48, 542], [312, 542]].map(([x, y]) => C(x, y, 6, 'url(#gSteel)')).join('');
      s += R(80, 116, 200, 74, '#0a1410', 'rx="10" data-read') + readout(180, 153, 40, '#7dffa0', st.pz.v, lockOf(st, 'safe').pz.answer, '', 2);
      s += pad(118, 236, { gap: 62, size: 48, face: 'url(#gSteel)', rim: '#3a3e44', ink: '#1a1e22', ok: '#2a6a2a', clear: '#8a2a1a' });
      if (!open) s += '<g data-mv="safeShut">' + R(52, 464, 256, 84, '#2a2e32', 'rx="6"') + R(60, 472, 240, 68, 'none', 'stroke="#4a5058" stroke-width="2" rx="4"') + R(160, 500, 40, 12, '#8a929c', 'rx="6"') + '</g>';
      else {
        // the little door has dropped open on its hinge: the compartment behind it
        s += R(52, 464, 256, 84, '#0a0806', 'rx="6"') + R(52, 464, 256, 12, '#000', 'opacity=".5"') + R(52, 528, 256, 20, '#24282c') + R(52, 528, 256, 2, '#4a5058') + '<g data-mv="safeDoor">' + dkQuad([[52, 548], [308, 548], [320, 586], [40, 586]], '#2a2e32') + R(166, 566, 28, 8, '#8a929c', 'rx="4"') + '</g>';
        if (!done(st, 'yardKey')) s += shadow(118, 542, 40, 3, .6) + item('yardKey', 118, 520, 1.4);   // lying on the compartment's floor
        // the card: which switches stay on at night
        s += shadow(248, 544, 60, 3, .6) + R(196, 470, 108, 6, '#000', 'opacity=".45"') + '<g transform="translate(0 4)">' + R(194, 472, 108, 68, '#efe2c4') + R(194, 472, 108, 68, '#000', 'opacity=".08"') + T(248, 484, 9, '#7a1a1a', 'AT NIGHT', 'letter-spacing="2"')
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
        if (n === st.L.box) s += shadow(x + 44, y + 76, 36, 2.4, .4) + P(`M${x + 16} ${y + 64}h56l6 12h-68z`, '#efe2c4') + P(`M${x + 16} ${y + 64}l28 6 28-6`, 'none', 'stroke="#c8b898" stroke-width="1.4"') + (done(st, 'battery') ? '' : E(x + 44, y + 71, 16, 2, '#000', 'opacity=".3"') + item('battery', x + 44, y + 64, .8, 30));   // the envelope lies flat on the shelf, the battery lying on it; the envelope stays
      }
      return s + postLight(st) + vignette(.9);
    },
    board(st) {
      const pz = lockOf(st, 'power').pz, solved = done(st, 'power'), v = solved ? pz.answer : st.pz.v;
      let s = R(0, 0, W, H, 'url(#gWallPost)') + R(0, 0, W, H, '#000', 'opacity=".35"');
      s += dkHung(20, 170, 320, 330, 14, .45) + R(20, 170, 320, 330, 'url(#gGrey)', 'rx="14"') + R(20, 170, 320, 330, '#000', 'rx="14" filter="url(#fGrain)"') + R(20, 170, 320, 330, 'none', 'rx="14" stroke="#2a2e32" stroke-width="3"');
      s += T(180, 202, 12, '#1a1e22', 'MAIN SWITCHES', 'letter-spacing="3"') + C(300, 202, 5, solved ? '#4dff88' : '#5a1a1a') + (solved ? glow(300, 202, 26, 'Green', .9) : '');
      // left on at night: the lamps, the yard (its gate runs on power) and the sign; the sorting room and the heater off
      ['LAMPS', 'YARD', 'SORTING', 'SIGN', 'HEATER'].forEach((lab, i) => {
        const x = 60 + i * 60, ky = v[i] ? 286 : 356;
        s += `<g data-pz="${i}" class="pzk" role="button" aria-label="Switch ${i + 1}: ${v[i] ? 'up' : 'down'}">` + T(x, 238, 10, '#1a1e22', 'ON', 'font-weight="700"') + T(x, 404, 10, '#1a1e22', 'OFF', 'font-weight="700"')
          + R(x - 9, 252, 18, 138, '#1a1c20', 'rx="9"') + shadow(x, ky + 18, 18, 5, .5) + R(x - 17, ky - 16, 34, 32, v[i] ? '#c8302a' : '#7a2a24', 'rx="7"') + R(x - 13, ky - 13, 26, 8, '#fff', 'rx="4" opacity=".2"')
          + R(x - 28, 420, 56, 20, '#1a1e22', 'rx="4"') + T(x, 430, 10.5, '#f4ecd8', lab, 'font-weight="700" letter-spacing=".3"')   // a name plate, light on dark: read by a lighter's light
          + R(x - 26, 228, 52, 214, 'transparent') + '</g>';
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
  // the shop door open: the wet street at night, the lamp that showed through the glass, the houses across the way;
  // the door itself swung in on its hinges
  const clockStreet = () => '<clipPath id="litClockDoor"><rect x="116" y="124" width="128" height="380"/></clipPath><g clip-path="url(#litClockDoor)">'
    + R(116, 124, 128, 380, 'url(#gNight)') + C(150, 150, 1, '#fff', 'opacity=".6"') + C(226, 140, .9, '#fff', 'opacity=".5"')
    + P('M116 250h22v-18h10v18h26l14-22 14 22h42v170H116z', '#0a0e1c') + [[124, 270], [150, 300], [196, 262], [222, 300], [130, 340], [206, 344]].map(([x, y], i) => R(x, y, 12, 16, i % 3 ? '#ffcf7a' : '#2a3048', 'opacity=".85"')).join('')
    + R(116, 420, 128, 84, '#1c2230') + [432, 448, 468, 494].map(y => Ln(116, y, 244, y, '#000', 1.2, 'stroke-opacity=".45"')).join('') + R(116, 416, 128, 6, '#4a4e56')
    + E(204, 470, 10, 30, '#ffe8a8', 'opacity=".18" filter="url(#fSoft)"') + Ln(204, 176, 204, 418, '#14161c', 4) + R(198, 414, 12, 6, '#14161c') + P('M194 156h20l-3 20h-14z', '#14161c') + C(204, 166, 6, '#ffe8a8') + glow(204, 166, 70, 'Warm', .9)
    + [...Array(10)].map((_, i) => { const x = 122 + (i * 29) % 118, y = 140 + (i * 47) % 260; return Ln(x, y, x - 3, y + 14, 'url(#gRain)', 1.1); }).join('') + '</g>'
    + R(110, 496, 140, 10, '#5a5650') + P('M116 504H244L272 600H88z', '#9fc0ff', 'opacity=".05" style="mix-blend-mode:screen" pointer-events="none"');
  const clocks = {
    bench(st) {
      const oiled = done(st, 'gears');
      let s = clockRoom();
      // shelves of clock parts high on the wall
      s += R(20, 112, 200, 8, 'url(#gWoodLt)') + R(20, 119, 200, 3, '#0007') + [40, 78, 118, 160, 196].map((x, i) => { const r = 10 - i % 2 * 3, y = 112 - r; return shadow(x, 112, r * .9, 1.6, .55) + C(x, y, r, 'url(#gGold)') + C(x, y, r, 'none', 'stroke="#5a3e10" stroke-width=".8"') + C(x, y, 4, '#5a3e10'); }).join('');   // standing on their rims
      // the bench top, seen from above at the back and its front edge, and the drawer under it
      s += P('M14 306h332l14 64H0z', 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(0, 370, W, 18, 'url(#gWood)', 'filter="url(#fWood)"') + R(0, 387, W, 4, '#0008')
        + R(20, 391, 320, 109, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(20, 391, 320, 109, '#000', 'opacity=".25"');
      // the gear train in its brass frame, standing on the bench on a foot of its own (the right wheel at x 146: its teeth, out to 174, stay inside the right post at 176)
      s += shadow(112, 334, 80, 6) + R(48, 204, 128, 118, '#3a2a10', 'rx="4" stroke="#6a4c1c" stroke-width="2"') + R(48, 204, 128, 118, '#000', 'rx="4" opacity=".25"') + R(44, 200, 136, 4, 'url(#gGold)') + R(44, 200, 4, 130, 'url(#gGold)') + R(176, 200, 4, 130, 'url(#gGold)') + R(38, 326, 148, 7, 'url(#gBrassBody)', 'rx="2"');
      const t = oiled ? 14 : 0;
      s += [[84, 252, 28, 12, 'url(#gGold)', t], [132, 236, 20, 9, 'url(#gBrassBody)', -t], [146, 280, 24, 10, 'url(#gGold)', t * 1.5], [96, 296, 16, 8, 'url(#gBrassBody)', -t]].map((g, i) => `<g data-mv="g${i}">` + gear(...g) + '</g>').join('');
      // each wheel turns on an axle held between the back plate and a brass bridge in front, both screwed to pillars at the corners
      const bridge = d => P(d, 'none', 'stroke="#5a3e10" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"') + P(d, 'none', 'stroke="url(#gGold)" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round"');
      s += bridge('M62 220L84 252L96 296L62 312') + bridge('M162 220L132 236L146 280L162 312') + [[62, 220], [162, 220], [62, 312], [162, 312]].map(([x, y]) => C(x, y, 4.6, 'url(#gBrassBody)', 'stroke="#5a3e10"') + C(x, y, 1.4, '#5a3e10')).join('')
        + [[84, 252], [132, 236], [146, 280], [96, 296]].map(([x, y]) => C(x, y, 3.6, 'url(#gGold)', 'stroke="#5a3e10"') + C(x - 1, y - 1, 1, '#fff3c8', 'opacity=".8"')).join('');
      // rust and old gum on the teeth: oiled, it stays (oil frees, it does not clean), and each axle shines wet
      s += [[66, 236], [118, 250], [152, 268], [90, 290]].map(([x, y]) => E(x, y, 10, 6, '#3a2a10', `opacity="${oiled ? .45 : .75}" filter="url(#fFuzz)"`)).join('');
      if (oiled) s += [[84, 252], [132, 236], [146, 280], [96, 296]].map(([x, y]) => '<g data-mv="oil">' + E(x, y + 3, 4.4, 2.6, '#5a4010', 'opacity=".8"') + E(x - 1.4, y + 2, 1.6, .9, '#fff3c8', 'opacity=".9"') + '</g>').join('') + glow(112, 268, 60, 'Warm', .35);
      // the bench lamp, bent low
      s += E(318, 334, 22, 6, '#1e2226') + E(318, 331, 18, 4.6, '#3a3e44') + Ln(318, 330, 318, 210, '#2a2e34', 5) + Ln(318, 212, 291, 160, '#2a2e34', 5) + C(318, 212, 6, '#3a3e44') + P('M240 176l40-30 22 28-26 26z', '#2e4a40') + P('M280 146l22 28', 'none', 'stroke="#4e7a68" stroke-width="2"') + C(291, 160, 6, '#3a3e44') + C(291, 160, 2.4, '#7a828c') + E(262, 196, 22, 7, '#fff3c8', 'transform="rotate(-38 262 196)"') + glow(250, 214, 120, 'Warm', 1);
      // the drawer: its front carries the same PARTS label and three-wheel brass plate as its close-up; opened, it is pulled out
      // toward you with the cloth bundle inside, as the close-up shows it
      const plate = (y) => T(180, y + 10, 6, '#3a2410', 'PARTS', 'letter-spacing="2" font-family="Georgia,serif"') + R(150, y + 18, 60, 38, 'url(#gBrassBody)', 'rx="5"') + lockWindows(st, 'drawer', [164, 180, 196], y + 22, 12, 30, 11);
      if (done(st, 'drawer')) s += bxDrawer(104, 404, 152, 70, { deep: 30, front: 'url(#gWoodLt)', fx: 'filter="url(#fWoodV)"', wall: '#140a04', floor: '#2a1a10', knob: '',
        inside: P('M141 416q20-3 40 0t38-1l1 13q-20 2-40 0t-39 1z', '#c8b48a', 'filter="url(#fCloth)"') + P('M150 418q4 5 2 10M196 417q-3 6 0 11', 'none', 'stroke="#8a7650" stroke-width="1" opacity=".6"') + P('M206 415.6l13 0 1 13-11 .4q3-7-3-13.4z', '#a8946a') + (done(st, 'pendulum') ? '' : R(170, 418, 20, 8, 'url(#gGold)', 'rx="3"')) }) + plate(434);
      else s += `<g${oiled ? ' transform="translate(0 6)"' : ''}>` + R(104, 404, 152, 70, 'url(#gWoodLt)', 'rx="3" filter="url(#fWoodV)"') + R(104, 404, 152, 70, 'none', 'rx="3" stroke="#1a0c04" stroke-opacity=".6" stroke-width="2"') + plate(404) + '</g>';
      // the tray of tiny screws, and the loupe
      // the tray of screws at the front edge of the bench, in front of the gear frame's foot and clear of it
      s += shadow(94, 369, 66, 3) + P('M34 342h120l4 17H30z', '#2a2e34') + R(30, 359, 128, 8, '#1a1e22', 'rx="1.5"') + P('M34 342h120', 'none', 'stroke="#6a7078" stroke-width="1.4"') // four compartments, screws by size: each a round head with its slot
        + [62, 94, 126].map(x => Ln(x, 342, x, 359, '#4a5058', 2)).join('') + [...Array(16)].map((_, i) => { const c = Math.floor(i / 4), r = 1.8 + c * .7, x = 38 + c * 32 + (i % 2) * 11 + (i % 4 > 1 ? 4 : 0), y = 347 + (i % 4 > 1 ? 7 : 0); return E(x, y, r, r * .55, '#c0c6cc') + Ln(x - r * .7, y, x + r * .7, y, '#5a6068', .8); }).join('');
      if (!done(st, 'loupe')) s += E(247.4, 329.6, 20, 10, '#000', 'opacity=".35"') + Ln(272.6, 333, 290.6, 335.6, '#000', 5.4, 'stroke-opacity=".35" stroke-linecap="round"') + '<g transform="translate(0 342) scale(1 0.5) translate(0 -342)">' + item('loupe', 256, 314, 1.45, -30) + '</g>';   // lying on the bench
      return s + clockLight(250, 214) + vignette();
    },
    drawer(st) {
      // the drawer front, as on the bench: the PARTS label and the brass plate with its wheels. It stays where you look;
      // opened, the drawer comes out toward you, so its inside shows above the front, the bench edge further back
      const open = done(st, 'drawer');
      let s = R(0, 0, W, H, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(0, 0, W, H, '#000', 'opacity=".35"');
      if (!open) s += R(0, 150, W, 24, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(0, 173, W, 4, '#0008');
      else {
        s += '<g data-mv="drawerIn">' + R(0, 70, W, 24, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(0, 93, W, 4, '#0008') + R(22, 97, 316, 30, '#0a0602')
          + P('M30 214L44 118H316L330 214z', '#2a1a10', 'filter="url(#fCloth)"') + P('M30 214L44 118h10L42 214z', '#5a3a20') + P('M330 214L316 118h-10L318 214z', '#3a2410') + '</g>';
        s += '<g data-mv="drawerIn">' + shadow(180, 186, 90, 6, .5) + P('M98 152q42-6 84-1t80-1l2 32q-40 4-82 1t-83 2z', '#c8b48a', 'filter="url(#fCloth)"') + P('M118 156q8 12 4 24M214 154q-6 14 0 27', 'none', 'stroke="#8a7650" stroke-width="1.4" opacity=".55"') + P('M236 150.6l26 .4 2 32-22 .8q6-16-6-33.2z', '#a8946a') + '</g>';   // the cloth stays; the pendulum on it goes
        if (!done(st, 'pendulum')) s += '<g transform="translate(180 167) rotate(90) scale(1.6) translate(-24 -24)">' + Art.icon('pendulum').replace(/<\/?svg[^>]*>/g, '') + '</g>';
      }
      s += shadow(180, 454, 160, 8, .5) + R(30, 214, 300, 236, 'url(#gWoodLt)', 'rx="6" filter="url(#fWoodV)"') + R(30, 214, 300, 236, 'none', 'rx="6" stroke="#1a0c04" stroke-opacity=".6" stroke-width="3"')
        + T(180, 244, 12, '#3a2410', 'PARTS', 'letter-spacing="5" font-family="Georgia,serif"') + R(84, 264, 192, 150, 'url(#gBrassBody)', 'rx="12"') + R(84, 264, 192, 150, 'none', 'rx="12" stroke="#5a3e10" stroke-width="2"');
      s += wheels(lockOf(st, 'drawer').pz, st.pz, 180, 339, { w: 44, gap: 54 });
      return s + glow(320, 140, 380, 'Warm', .5) + vignette(.9);
    },
    clocks(st) {
      const going = done(st, 'hang');
      let s = clockRoom();
      [['I', 70, 198], ['II', 180, 194], ['III', 290, 198]].forEach(([lab, x, y], i) => { s += oneHand(x, y, 40, st.L.hands[i], lab); });
      // the tall clock: hood and face, the engraved plate, the case with its glass and door
      s += shadow(180, 548, 70, 8) + P('M124 290c0-14 24-22 56-22s56 8 56 22v62H124z', 'url(#gWood)', 'filter="url(#fWoodV)"') + C(180, 314, 30, 'url(#gGold)') + clockFace(180, 314, 25, going ? 10 : 12, going ? 10 : 0)
        + R(130, 350, 100, 190, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(124, 536, 112, 8, 'url(#gWoodDk)');
      // the engraved plate: three lines of writing, far too small to read without a glass
      s += R(146, 356, 68, 30, 'url(#gBrassBody)', 'rx="3"') + R(146, 356, 68, 30, 'none', 'rx="3" stroke="#5a3e10" stroke-width="1"')
        + [[363, 34], [371, 44], [379, 36]].map(([y, w]) => Ln(180 - w / 2, y, 180 + w / 2, y, '#3a2410', 1.6, 'stroke-dasharray="1.2 .8 2.4 .8 1.6 1.6 2 .8 .9 .8"')).join('');
      s += R(146, 402, 68, 80, '#0e0804', 'rx="4"');
      // the pendulum hangs inside the case, behind the glass: its hook on a bracket under the window's top edge, its bob clear of the
      // bottom, and cut to the window so nothing of it can show over the frame. As on the shelf: its hook, rim and shine
      // the bracket is there whether the pendulum is or not: something to hang it on
      s += R(170, 402, 20, 4, '#3a2410') + R(176, 403, 8, 3, '#5a3e10') + P('M180 406v3', 'none', 'stroke="#8a929c" stroke-width="1.6"');
      if (going) s += '<clipPath id="tallCase"><rect x="146" y="402" width="68" height="80" rx="4"/></clipPath><g clip-path="url(#tallCase)"><g data-mv="pend">'
        + R(176, 405, 8, 6, '#8a6420', 'rx="1.4"') + Ln(180, 411, 174, 456, 'url(#gGold)', 3.4) + C(173, 464, 11, 'url(#gGold)') + C(173, 464, 11, 'none', 'stroke="#6a4a10" stroke-width="2"') + E(169, 460, 3.6, 2.8, '#fff', 'opacity=".45"') + glow(173, 464, 28, 'Warm', .5) + '</g></g>';
      // the glass is a little door of its own, hinged on the left, a knob on the right
      s += '<g data-mv="glass">' + R(146, 402, 68, 80, 'url(#gGlass)', 'rx="4"') + R(146, 402, 68, 80, 'none', 'rx="4" stroke="#b68a3a" stroke-width="2"') + C(209, 442, 2.2, 'url(#gGold)') + '</g>';
      if (!going) s += '<g data-mv="lower">' + R(146, 490, 68, 44, 'url(#gWoodLt)', 'rx="2" filter="url(#fWoodV)"') + C(204, 512, 3, 'url(#gGold)') + '</g>';
      else {
        s += R(146, 490, 68, 44, '#0e0804', 'rx="2"') + '<g data-mv="lowerOpen">' + P('M146 490l-24-6v56l24-6z', 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + C(128, 512, 2.6, 'url(#gGold)') + '</g>';
        if (!done(st, 'windKey')) s += item('windKey', 180, 514, .9, -10);
      }
      // watch cases on hooks; the cuckoo clock, its bird asleep
      s += R(30, 336, 74, 6, 'url(#gWoodLt)') + [42, 66, 90].map((x, i) => Ln(x, 342, x, 360 + i * 8, '#8a929c', 1.2) + C(x, 359 + i * 8, 2.2, 'none', 'stroke="#8a929c" stroke-width="1.2"') + R(x - 2, 360 + i * 8, 4, 3, '#8a929c') + C(x, 372 + i * 8, 11, 'url(#gSteel)') + C(x, 372 + i * 8, 8, '#f4ecd8') + Ln(x, 372 + i * 8, x, 367 + i * 8, '#2a2e34', 1.2) + Ln(x, 372 + i * 8, x + 3.5, 373 + i * 8, '#2a2e34', 1.2)).join('')   // pocket watches: a crown at the top, a white face and hands
;
      s += P('M254 352l42-24 42 24v86h-84z', 'url(#gWood)', 'filter="url(#fWoodV)"') + P('M248 354l48-30 48 30', 'none', 'stroke="#3a2010" stroke-width="6" stroke-linejoin="round"') + C(296, 404, 18, '#f4ecd8') + clockFace(296, 404, 16, 5, 20)
        + R(284, 360, 24, 22, '#0e0804', 'rx="2"') + Ln(280, 436, 280, 471, '#9aa2ac', 2.2, 'stroke-dasharray="2.4 1.4"') + Ln(312, 436, 312, 487, '#9aa2ac', 2.2, 'stroke-dasharray="2.4 1.4"') + R(274, 434, 44, 4, '#3a2010') + P('M276 470h8l-1 12h-6zM308 486h8l-1 12h-6z', 'url(#gGold)');
      return s + clockLight(-20, 160) + vignette();
    },
    door(st) {
      const out = done(st, 'out'), free = done(st, 'face');
      let s = clockRoom();
      s += R(20, 150, 82, 92, '#efe2c4', 'transform="rotate(-3 61 196)"') + R(20, 150, 82, 92, '#000', 'filter="url(#fGrain)" transform="rotate(-3 61 196)"')
        + T(61, 180, 11, '#7a1a1a', 'SORRY', 'letter-spacing="1" transform="rotate(-3 61 196)"') + T(61, 198, 9, '#3a2410', 'WE ARE', 'transform="rotate(-3 61 196)"') + T(61, 216, 11, '#7a1a1a', 'CLOSED', 'letter-spacing="1" transform="rotate(-3 61 196)"') + [[40, 156], [82, 156]].map(([x, y]) => C(x, y, 2.2, '#8a7a5a', 'transform="rotate(-3 61 196)"') + C(x, y, 1, '#3a2410', 'transform="rotate(-3 61 196)"')).join('')
        + P('M38 157L61 127L80 155', 'none', 'stroke="#6a5030" stroke-width="1.3"') + C(61, 126, 2.6, '#5a5e64') + C(60.4, 125.4, .9, '#c8ccd0');   // the nail, and the string from it to the eyelets
      // the shelf by the door, its top seen from a little above; the oil can and the little clock stand on it
      s += P('M259 220h82l3 6H256z', 'url(#gWoodLt)') + P('M259 220h82l3 6H256z', '#fff', 'opacity=".14"') + Ln(256, 226, 344, 226, '#fff', 1, 'stroke-opacity=".22"') + R(256, 226, 88, 8, 'url(#gWoodLt)') + R(256, 233, 88, 3, '#0007') + P('M264 234l6 20M336 234l-6 20', 'none', 'stroke="#3a2010" stroke-width="3"');
      if (!done(st, 'oil')) s += E(282, 224, 14, 1.6, '#000', 'opacity=".5"') + item('oilcan', 282, 207, 1.0);
      s += E(328, 224, 11, 1.5, '#000', 'opacity=".5"') + R(318, 204, 20, 20, 'url(#gBrassBody)', 'rx="3"') + R(321, 200, 14, 5, '#8a6420', 'rx="2"') + C(328, 214, 6.4, '#f4ecd8') + Ln(328, 214, 328, 209.5, '#1a1a1a', 1.2) + Ln(328, 214, 332, 214, '#1a1a1a', 1.2);
      // the door, with glass at the top and the street lamp beyond
      s += R(108, 116, 144, 388, '#1a1008');
      // the clock lock and its keyhole plate: on the door shut, or carried on it open, the hands where they were set
      // the brass panel of its close-up, small: the clock face, the HOURS and MINUTES wheels, the light that turns green
      const fp = lockOf(st, 'face').pz, fv = free ? fp.answer : (st.run.pz.face?.v || fp.start), fs = [fp.syms[0][fv[0]], fp.syms[1][fv[1]]];   // as close up: the hands and the windows follow the wheels
      const clockLock = () => R(150, 228, 60, 98, 'url(#gBrassBody)', 'rx="9"') + R(150, 228, 60, 98, 'none', 'rx="9" stroke="#5a3e10" stroke-width="1.5"') + C(180, 254, 21, 'url(#gGold)') + clockFace(180, 254, 17, +fs[0] % 12, +fs[1])
        + [166, 194].map((x, i) => R(x - 7, 284, 14, 20, '#2a1a04', 'rx="2"') + T(x, 296.5, 7, '#f3d68a', fs[i], 'font-family="Georgia,serif"')).join('') + R(173, 310, 14, 8, '#1a1208', 'rx="3"') + C(180, 314, 2.4, free ? '#4dff88' : '#c8302a') + R(158, 334, 44, 52, 'url(#gBrassBody)', 'rx="6"') + C(180, 360, 14, '#1a0c04') + C(180, 360, 11, 'url(#gBrassRim)') + R(175, 355, 10, 10, '#1a0c04', 'rx="1"') + R(177, 357, 6, 6, '#6a4a10');   // a winding hole: a brass boss round a square arbor, for the winding key
      if (out) s += clockStreet();
      else s += '<g>' + R(116, 124, 128, 380, 'url(#gWood)', 'filter="url(#fWoodV)"')
        + R(132, 138, 96, 84, '#0e1a30') + (st.leaf ? '' : C(204, 162, 6, '#ffe8a8') + glow(204, 162, 40, 'Warm', .8)) + R(132, 138, 96, 84, 'url(#gGlass)') + R(178, 138, 4, 84, '#1a1008') + R(132, 178, 96, 4, '#1a1008')
        + R(132, 396, 96, 92, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"');
      // the clock lock on the door, and the winding hole under it
      // and the knob to pull it by, by its latch edge (it hinges on the left)
      if (!out) s += shadow(180, 304, 30, 4) + clockLock() + shadow(232, 336, 9, 2.2, .5) + R(226, 316, 12, 30, 'url(#gBrassBody)', 'rx="5"') + C(232, 330, 7, 'url(#gGold)', 'stroke="#5a3e10" stroke-width="1.2"') + C(230, 328, 2.4, '#fff', 'opacity=".4"') + '</g>';
      // the umbrella stand
      s += shadow(300, 500, 36, 5) + R(270, 410, 60, 90, '#3a4a5a', 'rx="4"') + R(270, 410, 60, 8, '#5a6a7a', 'rx="3"') + Ln(284, 410, 278, 360, '#1a1a1a', 4) + P('M270 360c4-10 14-10 16 0', 'none', 'stroke="#1a1a1a" stroke-width="4"') + P('M309 410l2-34q1-3 3 0l5 33z', '#9a2418') + P('M313 377l1.6 32', 'none', 'stroke="#5a1008" stroke-width="1"') + R(309.6, 392, 8.6, 2.4, '#c99a3e', 'transform="rotate(4 314 393)"')   // a red umbrella, furled and tied, its crook handle up
        + P('M314 377v-9q0-6 6-6t5 6', 'none', 'stroke="#7a4a20" stroke-width="3.2" stroke-linecap="round"');
      return s + clockLight(204, 162) + vignette();
    },
    face(st) {
      const pz = lockOf(st, 'face').pz, v = done(st, 'face') ? pz.answer : st.pz.v, h = +pz.syms[0][v[0]] % 12, m = +pz.syms[1][v[1]];
      let s = R(0, 0, W, H, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(0, 0, W, H, '#000', 'opacity=".25"');
      s += dkHung(50, 76, 260, 474, 24, .45) + R(50, 76, 260, 474, 'url(#gBrassBody)', 'rx="24"') + R(50, 76, 260, 474, '#000', 'rx="24" filter="url(#fGrain)"') + R(50, 76, 260, 474, 'none', 'rx="24" stroke="#5a3e10" stroke-width="2"');
      s += C(180, 200, 84, 'url(#gGold)') + clockFace(180, 200, 74, h, m);
      s += T(124, 312, 11, '#3a2410', 'HOURS', 'letter-spacing="3" font-family="Georgia,serif"') + T(236, 312, 11, '#3a2410', 'MINUTES', 'letter-spacing="3" font-family="Georgia,serif"');
      s += wheels(pz, st.pz || { v }, 180, 400, { w: 70, gap: 112 });
      s += R(150, 494, 60, 30, '#1a1208', 'rx="8"') + C(180, 509, 7, done(st, 'face') ? '#5ab46a' : '#b84a3a');
      return s + glow(-30, 100, 420, 'Warm', .5) + vignette(.85);
    },
    // the engraved plate close up, seen through the magnifying glass: the words large, the rest dim round the rim
    plate() {
      let s = R(0, 0, W, H, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(0, 0, W, H, '#000', 'opacity=".3"');
      s += shadow(180, 418, 150, 10, .6) + R(20, 226, 320, 184, 'url(#gBrassBody)', 'rx="10"') + R(20, 226, 320, 184, '#000', 'rx="10" filter="url(#fGrain)" opacity=".6"') + R(20, 226, 320, 184, 'none', 'rx="10" stroke="#5a3e10" stroke-width="2"')
        + [[36, 242], [324, 242], [36, 394], [324, 394]].map(([x, y]) => C(x, y, 5, 'url(#gGold)') + Ln(x - 3, y, x + 3, y, '#5a3e10', 1.2)).join('');
      // cut into the brass: a light edge under each line, the cut itself dark
      const cut = (y, sz, t) => T(180, y + 1.4, sz, '#ffe9a8', t, 'font-family="Georgia,serif" letter-spacing="2" opacity=".55"') + T(180, y, sz, '#3a2410', t, 'font-family="Georgia,serif" letter-spacing="2"');
      s += cut(272, 30, 'TO OPEN,') + cut(318, 34, 'A QUARTER') + cut(362, 34, 'TO FOUR');
      // the glass: the room dims outside it; a brass rim, a wooden handle, a gleam on the glass
      s += P('M0 0H360V640H0zM180 168a152 152 0 1 0 .1 0z', '#000', 'fill-rule="evenodd" opacity=".55"')
        // the shelf's own magnifying glass (art.js loupe), made big over the plate: its handle at the same slant, its collar
        // up to the rim, the same brass; only the rim drawn thinner at this size, so the words stay clear
        + '<g transform="translate(-42.15 97.85) scale(11.6923)">'
        + '<path d="M32 32l9.4 9.4" stroke="#3a2010" stroke-width="7" stroke-linecap="round"/><path d="M33.2 33.2l7.6 7.6" stroke="#7a4a24" stroke-width="4" stroke-linecap="round"/><path d="M28.1 28.1l5.1 5.1" stroke="#c99a3e" stroke-width="6.5"/>'
        + '<circle cx="19" cy="19" r="13" fill="url(#gGlass)" opacity=".5"/>'
        + '<circle cx="19" cy="19" r="13" fill="none" stroke="#5a3e10" stroke-width="1.75"/><circle cx="19" cy="19" r="13" fill="none" stroke="#e0b450" stroke-width="1.05"/></g>'
        + P('M70 268a122 122 0 0 1 78-82', 'none', 'stroke="#fff" stroke-opacity=".35" stroke-width="8" stroke-linecap="round"');   // the shine as before, near the rim, clear of the words
      return s + glow(-30, 100, 420, 'Warm', .4) + vignette(.85);
    },
  };

  // ------------------------------------------------------------------ THE STAR BOX
  // a blue lacquered box painted with gold stars, on a dark cloth, a candle to one side
  const deco = [[72, 246], [286, 260], [64, 452], [300, 444], [120, 236], [250, 236]];
  function starScene(st, inner, plain) {
    let s = R(0, 0, W, H, '#0a0a16') + once(glow(180, 280, 360, 'Warm', .22))
      + R(0, 404, W, 236, 'url(#gWoodDk)', 'filter="url(#fWood)"') + R(0, 404, W, 6, '#2a1a10')
      + P('M-40 448h440v192H-40z', '#3a2244', 'filter="url(#fCloth)"') + P('M-40 448h440', 'none', 'stroke="#d6a94a" stroke-opacity=".4" stroke-width="2"');
    s += bxDefs + '<!--box-->' + shadow(196, 500, 160, 22, .75);
    s += P('M66 150h228l16 76H50z', 'url(#gStarTop)') + P('M78 158h204l11 60H67z', 'none', 'stroke="#d6a94a" stroke-opacity=".5" stroke-width="2"')
      + [[110, 180], [180, 172], [250, 186], [146, 204], [222, 206]].map(([x, y]) => Art.starPath(x, y, 5, 2.2, 5, 0)).join('');
    s += R(50, 226, 260, 246, 'url(#gStarBox)') + R(50, 226, 260, 246, '#000', 'filter="url(#fGrain)"') + R(50, 226, 260, 6, 'url(#gGold)') + R(50, 466, 260, 6, 'url(#gGold)');
    for (let i = 0; i < 46; i++) s += C(56 + (i * 61) % 248, 232 + (i * 37) % 236, i % 5 ? .8 : 1.3, '#e8dcff', `opacity="${i % 3 ? .5 : .85}"`);   // star dust
    s += R(60, 236, 240, 226, 'none', 'stroke="#d6a94a" stroke-opacity=".55" stroke-width="1.4"') + R(64, 240, 232, 218, 'none', 'stroke="#d6a94a" stroke-opacity=".2" stroke-width=".8"') + [[60, 236], [300, 236], [60, 462], [300, 462]].map(([x, y]) => Art.starPath(x, y, 5, 2, 4, 0)).join('') + mbBevel(50, 226, 260, 246, 6);
    if (!plain) s += deco.map(([x, y]) => Art.starPath(x, y, 6, 2.6, 5, 0)).join('');
    s += bxShade('L') + inner;
    return s + '<!--/box-->' + glow(-60, 300, 420, 'Candle', .9) + vignette(1.1);
  }
  // a star of the grid lock, lit or dark
  const gridStar = (x, y, r, on) => P(Art.starPath(x, y, r, r * .45, 5, 0).match(/d="([^"]+)"/)[1], on ? '#ffd84a' : '#141a3a', `stroke="${on ? '#fff0a0' : '#3a4a8a'}" stroke-width="2"`) + (on ? glow(x, y, r * 1.4, 'Warm', .7) : '');
  const starbox = {
    front(st) {
      const pz = lockOf(st, 'stars').pz, sp = st.run.pz.stars, v = done(st, 'stars') ? pz.answer : sp ? sp.v : pz.answer.map(() => 0);
      let s = R(80, 238, 200, 160, '#0a0e24', 'rx="10"') + R(80, 238, 200, 160, 'none', 'rx="10" stroke="url(#gGold)" stroke-width="3"');
      // as close up: each star on a dark disc, the words under them
      v.forEach((on, i) => { s += C(130 + (i % 3) * 50, 268 + Math.floor(i / 3) * 50, 21, '#161c40') + gridStar(130 + (i % 3) * 50, 268 + Math.floor(i / 3) * 50, 15, on); });
      s += T(180, 392, 6.4, '#d6a94a', 'EACH STAR WAKES ITS NEIGHBOURS', 'letter-spacing=".8" font-family="Georgia,serif"');
      if (!done(st, 'stars')) s += R(92, 410, 176, 54, 'url(#gStarTop)', 'rx="4"') + R(92, 410, 176, 54, 'none', 'rx="4" stroke="#d6a94a" stroke-opacity=".6" stroke-width="2"') + R(168, 432, 24, 8, 'url(#gGold)', 'rx="3"');
      else s += bxDrawer(92, 410, 176, 54, { deep: 58, front: 'url(#gStarTop)', wall: '#0a0e24', floor: '#3a2244', knob: 'url(#gGold)', bar: true,
        stand: done(st, 'tip') ? '' : shadow(44, 88, 22, 3, .5) + item('tip', 54, 50, 1.5, 40),   // stood up, its top over the front
        inside: (done(st, 'tip') ? '' : '') + shadow(224, 460, 36, 4, .5) + '<g transform="rotate(-4 224 438)">' + R(186, 420, 76, 36, '#efe2c4') + T(224, 431, 6.4, '#3a2410', 'WAKE THE MOONS,', 'font-family="Georgia,serif"') + T(224, 445, 6.4, '#3a2410', 'SMALLEST FIRST', 'font-family="Georgia,serif"') + '</g>' });
      return starScene(st, s, true);
    },
    // the card from the drawer, close up and readable
    note() {
      let s = R(0, 0, W, H, '#0a0a16') + R(0, 0, W, H, '#3a2244', 'filter="url(#fCloth)" opacity=".8"');
      // inside the drawer: its velvet floor, the back wall above and the front below, gold lipped
      s += R(0, 0, W, 150, '#0a0e24') + R(0, 146, W, 6, '#000', 'opacity=".5"') + R(0, 500, W, 140, 'url(#gStarTop)') + R(0, 500, W, 4, 'url(#gGold)') + R(0, 504, W, 10, '#000', 'opacity=".3"');
      s += '<g transform="rotate(-3 180 320)">' + R(40, 231, 288, 184, '#000', 'rx="4" opacity=".45" filter="url(#fSoft)"') + R(36, 226, 288, 184, '#efe2c4', 'rx="4"') + R(36, 226, 288, 184, '#000', 'rx="4" filter="url(#fGrain)" opacity=".35"')
        + R(48, 238, 264, 160, 'none', 'stroke="#b8a070" stroke-width="1.5" rx="2"')
        + T(180, 292, 22, '#3a2410', 'WAKE THE MOONS,', 'font-family="Georgia,serif" letter-spacing="1"') + T(180, 340, 22, '#3a2410', 'SMALLEST FIRST', 'font-family="Georgia,serif" letter-spacing="1"') + '</g>';
      return s + glow(-60, 300, 420, 'Candle', .8) + vignette(.9);
    },
    right(st) {
      const slid = done(st, 'slat');
      let s = R(84, 246, 192, 4, 'url(#gGold)', 'rx="2"') + R(84, 306, 192, 4, 'url(#gGold)', 'rx="2"');
      if (slid) {
        s += hollow(88, 250, 184, 56, 60, { back: '#141a3e', side: '#232c5e', floor: '#35407e', lip: '#a8843a' });
        if (!done(st, 'cloth')) s += shadow(170, 305, 30, 2.4, .6) + '<g transform="translate(168 286) rotate(-3) scale(1.15) translate(-24 -24)">' + Art.icon('cloth').replace(/<\/?svg[^>]*>/g, '') + '</g>';
        s += R(258, 250, 14, 56, 'url(#gStarTop)') + [264].map(x => Ln(x, 258, x, 298, '#0a0e24', 1.4, 'stroke-opacity=".7"')).join('') + R(258, 250, 14, 56, '#000', 'opacity=".3"');
      } else s += '<g data-mv="slat">' + R(88, 250, 184, 56, 'url(#gStarTop)') + R(88, 250, 184, 56, 'none', 'stroke="#d6a94a" stroke-opacity=".7" stroke-width="2"') + R(88, 250, 184, 2, '#fff', 'opacity=".15"')
        + [120, 150, 180, 210, 240].map(x => Ln(x, 258, x, 298, '#0a0e24', 1.4, 'stroke-opacity=".7"')).join('') + '</g>';
      s += R(272, 246, 4, 64, '#05060e');   // the slit it slides into
      // a comet painted below, its tail streaming back
      s += P('M120 380c40-10 80-30 118-52', 'none', 'stroke="#d6a94a" stroke-opacity=".35" stroke-width="6" stroke-linecap="round"') + P('M130 382c36-8 70-26 108-54', 'none', 'stroke="#f3d68a" stroke-opacity=".5" stroke-width="2"') + Art.starPath(244, 326, 9, 4, 5, 0);
      return starScene(st, s);
    },
    back(st) {
      const clean = done(st, 'sky');
      let s = R(66, 238, 228, 158, 'url(#gGold)', 'rx="6"') + R(72, 244, 216, 146, '#04050c', 'rx="4"');
      // under the soot nothing of the pattern is drawn at all: only the wipe shows it
      if (clean) st.L.sky.forEach((on, i) => { if (on) s += Art.starPath(124 + (i % 3) * 56, 270 + Math.floor(i / 3) * 46, 16, 7, 5, 0) + glow(124 + (i % 3) * 56, 270 + Math.floor(i / 3) * 46, 26, 'Warm', .5); });
      if (clean) s += Ln(124, 270, 236, 270, '#ffe08a', 1, 'stroke-opacity=".35" stroke-dasharray="3 4"') + Ln(124, 362, 180, 270, '#ffe08a', 1, 'stroke-opacity=".3" stroke-dasharray="3 4"') + Ln(236, 362, 180, 270, '#ffe08a', 1, 'stroke-opacity=".3" stroke-dasharray="3 4"');
      if (!clean) s += '<g data-mv="soot">' + R(72, 244, 216, 146, '#1a1410', 'rx="4" filter="url(#fFuzz)" opacity=".96"') + R(72, 244, 216, 146, '#2a2418', 'rx="4" filter="url(#fGrain)"') + '</g>';
      s += R(72, 244, 216, 146, 'url(#gGlass)', 'rx="4"');
      // the star socket: a five-pointed hole the size of the star key's working end, which goes in end first and turns
      const sock = Art.starPath(180, 434, 8.6 * STAR_S, 3.8 * STAR_S, 5, 0).match(/d="([^"]+)"/)[1];
      if (done(st, 'out')) s += glow(180, 434, 60, 'Warm', .7);   // once turned it glows, behind the lock; the key's star sits whole in the hole (starKeyIn)
      s += C(180, 434, 18, 'url(#gGold)') + C(180, 434, 18, 'none', 'stroke="#6a4a10" stroke-width="1.2"') + C(180, 434, 12, '#2a1a04', 'opacity=".35"') + P(sock, '#3a2608', 'transform="translate(0 -.8)"') + P(sock, '#05060e') + '<g data-lock="starKey"></g>';   // where the app draws the key going in and turning (js/app.js starTurn)
      return starScene(st, s, true);
    },
    left(st) {
      const open = done(st, 'moons');
      let s = R(60, 250, 240, 120, '#0a0e24', 'rx="60"') + R(60, 250, 240, 120, 'none', 'rx="60" stroke="url(#gGold)" stroke-width="3"');
      const pz = lockOf(st, 'moons').pz;
      // the same moons as close up, smaller: asleep dim, awake shining
      pz.keys.forEach((k, i) => { const r = (6 + st.L.sizes[i] * 8) * .7, x = 96 + i * 56, awake = done(st, 'moons') || (st.run.pz.moons?.v || []).includes(k);
        s += awake ? moon('full', x, 310, r, '#f4ecd0', '#1a2238') : C(x, 310, r, '#3a4058') + C(x - r * .3, 310 - r * .3, r * .35, '#4a5068', 'opacity=".6"'); });
      s += roomDots(st, 'moons', 180, 382, .6);
      if (!open) s += R(124, 396, 112, 60, 'url(#gStarTop)', 'rx="4"') + R(124, 396, 112, 60, 'none', 'rx="4" stroke="#d6a94a" stroke-opacity=".6" stroke-width="2"') + R(126, 398, 108, 2, '#fff', 'opacity=".15"');
      else s += bxDrawer(124, 396, 112, 60, { deep: 52, front: 'url(#gStarTop)', wall: '#0a0e24', floor: '#3a2244', knob: '', stand: done(st, 'body') ? '' : shadow(52, 88, 24, 3, .5) + item('body', 77, 47, 1.5, -20), inside: done(st, 'body') ? '' : item('body', 180, 424, 1) });
      return starScene(st, s);
    },
    stars(st) {
      const pz = lockOf(st, 'stars').pz, solved = done(st, 'stars'), v = solved ? pz.answer : st.pz.v;
      let s = R(0, 0, W, H, 'url(#gStarBox)') + R(0, 0, W, H, '#000', 'filter="url(#fGrain)"');
      s += dkHung(36, 186, 288, 288, 18, .45) + R(36, 186, 288, 288, '#0a0e24', 'rx="18"') + R(36, 186, 288, 288, 'none', 'rx="18" stroke="url(#gGold)" stroke-width="4"');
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
      s += dkHung(36, 230, 288, 200, 100, .45) + R(36, 230, 288, 200, '#0a0e24', 'rx="100"') + R(36, 230, 288, 200, 'none', 'rx="100" stroke="url(#gGold)" stroke-width="4"');
      pz.keys.forEach((k, i) => {
        const r = 6 + st.L.sizes[i] * 8, x = 76 + i * 69;   // sizes far enough apart to tell by eye
        // asleep, a moon is a dim grey disc; pressed awake, it shines and glows
        const awake = solved || (st.pz.v || []).includes(k);
        // the glow goes outside the button, so what you tap is the moon, not its light
        s += (awake ? glow(x, 330, r * 2.4, 'Candle', .7) : '') + `<g data-pz="${k}" class="pzk" role="button" aria-label="Moon ${i + 1}: ${awake ? 'awake' : 'asleep'}">` + (awake ? moon('full', x, 330, r, '#f4ecd0', '#1a2238') : C(x, 330, r, '#3a4058') + C(x - r * .3, 330 - r * .3, r * .35, '#4a5068', 'opacity=".6"'))
          + C(x, 330, r, 'url(#gDome)', 'opacity=".3"') + C(x, 330, 38, 'transparent') + '</g>';
      });
      s += progress(4, got, solved, 180, 470);
      return s + glow(-40, 120, 420, 'Candle', .5) + vignette(.9);
    },
  };

  // ------------------------------------------------------------------ THE LIGHTHOUSE
  // a round whitewashed room at the foot of the tower; drawn as it is, the dark comes from the screen
  const lightRoom = () => room({ wall: 'url(#gWhitewash)', paper: '', floorY: 500, beams: true }) + R(0, 0, W, H, '#000', 'opacity=".12" filter="url(#fGrain)"');
  // a wall lamp on its bracket; lit, it throws a warm pool round itself
  // one small wall lamp lights its corner most: the wall falls off into shadow away from it
  const lampFall = (x, y) => `<defs><radialGradient id="lf${x}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="420"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".3" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#05030a" stop-opacity=".72"/></radialGradient></defs>` + R(0, 0, W, H, `url(#lf${x})`, 'pointer-events="none"') + glow(x, y - 10, 140, 'Warm', .6);
  const wallLamp = (x, y, lit) => R(x - 6, y + 58, 12, 22, '#2a2e34', 'rx="2"') + R(x - 3, y + 60, 6, 3, '#000', 'opacity=".2" filter="url(#fSoft)"') + Ln(x, y + 40, x, y + 64, '#2a2e34', 4) + R(x - 16, y + 52, 32, 6, '#2a2e34', 'rx="2"') + P(`M${x - 13} ${y + 6}h26l-4 34h-18z`, lit ? '#fff3c8' : '#3a3e44', 'opacity=".8"')
    + R(x - 15, y, 30, 6, '#2a2e34', 'rx="2"') + P(`M${x - 6} ${y}c0-8 12-8 12 0`, 'none', 'stroke="#2a2e34" stroke-width="2"') + '<g data-mv="wglass">' + R(x - 13, y + 6, 26, 34, 'url(#gGlass)') + R(x - 13, y + 6, 26, 34, 'none', 'stroke="#2a2e34" stroke-width="1.2"') + '</g>' + (lit ? E(x, y + 26, 4, 8, '#ffd070') + glow(x, y + 26, 150, 'Warm', 1) : '');
  // a knot in a hanging rope: a fat twist with the strand crossing it
  const ropeKnot = (x, y) => E(x, y, 5, 8, '#b8955a') + P(`M${x - 4.6} ${y - 4}c3 0 7 4 9 9`, 'none', 'stroke="#6a4a20" stroke-width="1.4"') + P(`M${x - 2} ${y - 7}c3 1 5 3 6 6`, 'none', 'stroke="#f0d8a0" stroke-opacity=".6" stroke-width="1"');
  // the pricks that go right through the card, thrown on the plaster as dots of warm light: the card's grid, 10 apart, rows 1.18 apart, centred at 136 210
  const PIN_GAP = 6;   // close enough that all four sit inside the dimmed lamp's light
  const pinWall = code => { const g = Engine.pinGrid(code), x0 = 136 - (g.cols - 1) * PIN_GAP / 2, y0 = 210 - (g.rows - 1) * PIN_GAP * 1.18 / 2;
    return g.holes.map(([c, r]) => glow(x0 + c * PIN_GAP, y0 + r * PIN_GAP * 1.18, 9, 'Warm', .5) + C(x0 + c * PIN_GAP, y0 + r * PIN_GAP * 1.18, 2.8, '#ffe9b0', 'class="pin"')).join(''); };
  const lighthouse = {
    desk(st) {
      let s = lightRoom();
      // the bare plaster panel; what the stencil throws on it
      s += R(36, 128, 200, 160, '#d2cec2', 'filter="url(#fSoft)" opacity=".6"') + R(40, 132, 192, 152, '#d2cec2', 'opacity=".85"') + R(40, 132, 192, 152, '#000', 'opacity=".06" filter="url(#fGrain)"');
      // what the card throws on the wall, in warm lamplight, small enough to sit inside the lamp's light
      // they land where the lamp is aimed (js/app.js placeBeam moves them with it), on the plaster only; read, they stay where they landed
      const at = st.run.flags?.pinAt || [136, 210], dots = `<g clip-path="url(#cPlaster)"><g id="pinThrow" transform="translate(${at[0] - 136} ${at[1] - 210})">` + glow(136, 210, 80, 'Warm', .5) + pinWall(st.L.code) + '</g></g>';
      const nums = '<defs><clipPath id="cPlaster"><rect x="40" y="132" width="192" height="152"/></clipPath></defs>' + R(36, 128, 200, 160, '#1a1408', 'opacity=".55"') + dots;
      if (done(st, 'shine')) s += `<g opacity=".85">${nums.replace('id="pinThrow" ', '')}</g>`;
      else if (st.beam && st.run.held === 'projector') s += `<g mask="url(#mReveal)">${nums}</g>`;
      // the round window with the night sea, and a chart of the coast pinned under it
      s += C(298, 176, 34, '#2a2e34') + C(298, 176, 28, '#0a1426') + P('M270 186c10-4 18 2 28-2s18-4 28 0v14h-56z', '#081020') + C(306, 166, 2, '#f4efd8') + C(284, 160, 1, '#f4efd8') + Ln(298, 148, 298, 204, '#2a2e34', 3) + Ln(270, 176, 326, 176, '#2a2e34', 3) + C(298, 176, 34, 'none', 'stroke="#4a4e54" stroke-width="2"');
      s += dkHung(262, 222, 72, 54, 1, .3) + R(262, 222, 72, 54, '#e8dcc0') + P('M262 236c14 4 18 14 30 12s14 10 18 22l-48 0z', '#c8b890') + P('M262 236c14 4 18 14 30 12s14 10 18 22', 'none', 'stroke="#6a5a40" stroke-width="1"') + C(316, 240, 2, '#c8302a') + Ln(300, 230, 326, 262, '#6a5a40', .6, 'stroke-dasharray="2 2"') + C(266, 226, 1.6, '#8a6420') + C(330, 226, 1.6, '#8a6420');
      // the desk, the log book and the oil lamp
      s += shadow(180, 504, 170, 8, .6) + P('M28 314h304l8 12H20z', 'url(#gWoodLt)', 'filter="url(#fWood)"') + P('M28 314h304l8 12H20z', '#000', 'opacity=".12"') + R(20, 326, 320, 14, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(20, 339, 320, 4, '#0008') + R(32, 343, 22, 160, 'url(#gWood)') + R(306, 343, 22, 160, 'url(#gWood)') + R(54, 343, 120, 40, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(104, 360, 20, 6, 'url(#gGold)', 'rx="2"');
      // the log book lies open on the top, its pages bowed up from the spine, the cover's edge under them
      s += shadow(122, 325, 66, 2.4, .35) + P('M58 323.6h128l1 1.8H57z', '#3a2a1a') + P('M60 322.4l62 .4 62-.4 1.4 1.4H58.6z', '#c8b898')
        + P('M122 313.4C104 311.6 84 312.6 68 314.4L60 322.6c20-1.4 42-1.6 62-.4z', '#e6dcc4') + P('M122 313.4c18-1.8 38-.8 54 1l8 8.2c-20-1.4-42-1.6-62-.4z', '#efe6d0') + Ln(122, 313.4, 122, 322.4, '#8a7a5a', .8)
        + [[74, 315.6, 112, 315], [71, 318.6, 106, 318.2], [131, 315, 168, 315.6], [132, 318.2, 160, 318.6]].map(([a, b, c, d]) => Ln(a, b, c, d, '#6a5a40', .8)).join('')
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
      // the shelf with the wick tin: its top seen from a little above, the tin standing on it
      s += dkHung(24, 352, 86, 8, 1, .3) + P('M27 346h80l3 6H24z', 'url(#gWoodLt)') + P('M27 346h80l3 6H24z', '#fff', 'opacity=".14"') + Ln(24, 352, 110, 352, '#fff', 1, 'stroke-opacity=".22"') + R(24, 352, 86, 8, 'url(#gWoodLt)') + R(24, 359, 86, 3, '#0007') + [36, 98].map(x => P(`M${x - 2} 360h4v12l-12-12z`, '#3a2414')).join('');
      if (!done(st, 'wick')) s += E(67, 349.6, 16, 1.8, '#000', 'opacity=".5"') + item('wick', 67, 331.6, 1);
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
      return s + (lit ? lampFall(66, 190) : '') + vignette();
    },
    door(st) {
      const lit = done(st, 'doorLamp'), out = done(st, 'out'), free = done(st, 'bolts');
      // the iron bands, the two bolts and the ring: on the door shut or carried on it open. keepers: the staples the bolts shoot into, on the frame
      const lhFit = (free, keepers) => [200, 330, 450].map(y => R(122, y, 124, 10, '#2a2e34') + C(132, y + 5, 2, '#5a5e64') + C(236, y + 5, 2, '#5a5e64')).join('')
        + [240, 400].map(y => R(free ? 210 : 230, y, 44, 10, 'url(#gSteel)', 'rx="3"') + R(free ? 228 : 248, y - 6, 8, 16, '#3a3e44', 'rx="2"') + (keepers ? R(244, y - 4, 16, 18, '#2a2e34') : '')).join('') + R(134, 334, 12, 9, '#5a5e64', 'rx="2"') + C(140, 338.5, 1.8, '#2a2e34') + C(140, 352, 9, 'none', 'stroke="#2a2e34" stroke-width="4.4"') + C(140, 352, 9, 'none', 'stroke="#7a8088" stroke-width="2.6"') + P('M133 348a9 9 0 0 1 5-5', 'none', 'stroke="#c8ccd2" stroke-width="1.2" stroke-linecap="round" opacity=".7"');
      let s = lightRoom() + wallLamp(298, 160, lit);
      // the bolt box beside the door, the same face as in close-up
      s += dkHung(38, 254, 66, 86, 5) + R(38, 254, 66, 86, 'url(#gIron)', 'rx="5"') + R(46, 262, 50, 14, 'url(#gBrassBody)', 'rx="2"') + [0, 1, 2, 3].map(i => R(49 + i * 12, 264, 9, 10, '#14120e', 'rx="1"')).join('') + [...Array(12)].map((_, i) => C(57 + (i % 3) * 14, 286 + Math.floor(i / 3) * 12, 4.4, 'url(#gBrassBody)', 'stroke="#5a3e10" stroke-width=".8"')).join('')
        + R(free ? 62 : 70, 331, 14, 4, 'url(#gSteel)', 'rx="1"') + dkScrews([[42, 258], [100, 258], [42, 336], [100, 336]]);
      // the door to the lamp stairs, banded with iron, and its two bolts; open at the end on the stone stair going up
      s += P('M114 494V180c0-36 32-54 70-54s70 18 70 54v314z', '#1a1410');
      if (out) {
        s += `<defs><clipPath id="dkcLh"><path d="M122 494V180c0-30 28-46 62-46s62 16 62 46v314z"/></clipPath></defs><g clip-path="url(#dkcLh)">` + R(114, 126, 140, 368, '#3a3632') + R(114, 126, 140, 368, 'url(#pBrick)', 'opacity=".25"') + R(114, 126, 140, 368, '#000', 'opacity=".25"');
        for (let i = 0; i < 9; i++) { const y = 486 - i * 40, x0 = 122 + i * 6, x1 = 246 - (i % 2) * 20 - i * 4; s += P(`M${x0} ${y}h${x1 - x0}l-8 -10h${-(x1 - x0) + 16}z`, '#8a8478') + R(x0, y, x1 - x0, 8, '#5a5650') + R(x0, y + 8, x1 - x0, 32, '#000', 'opacity=".25"'); }
        s += R(204, 126, 10, 368, '#4a4640') + P('M240 494c-10-100-10-260-30-368', 'none', 'stroke="#6a4a2a" stroke-width="3"') + glow(190, 120, 220, 'Warm', .7) + '</g>'
          + [240, 400].map(y => R(244, y - 4, 16, 18, '#2a2e34')).join('');   // the keepers stay on the frame
      } else s += P('M122 494V180c0-30 28-46 62-46s62 16 62 46v314z', 'url(#gWood)', 'filter="url(#fWoodV)"') + [150, 184, 218].map(x => Ln(x, x === 184 ? 134 : 142, x, 494, '#000', 1.4, 'stroke-opacity=".3"')).join('')
        + lhFit(free, true);
      // an oilskin coat hung from the peg by its loop: no shoulders to fill it, so it falls from the peg in a steep slope,
      // the hood flat behind, the sleeves hanging limp down its sides. Under it the sea boots, one fallen over on the floor
      s += '<g transform="translate(312 506) scale(.9) translate(-300 -506)">' + R(296, 286, 8, 8, '#5a3a1a', 'rx="2"') + P('M296 292c0-6 8-6 8 0v6h-8z', 'none', 'stroke="#8a6a10" stroke-width="2"')
        + P('M286 300c2-10 26-10 28 0l-4 14h-20z', '#b88a14') + coat(300, 294, 5, 38, 470, { fill: '#d8a820', ink: '#8a6a10', k: .5, ts: .16, tc: .66, sl: 15, nk: 3 }) + P('M300 300v170', 'none', 'stroke="#8a6a10" stroke-width="2"') + [330, 360, 390, 420].map(y => C(304, y, 2, '#6a5010')).join('')
        + shadow(300, 506, 50, 4) + P('M250 492h30v14h-30c-4 0-6-3-6-7s2-7 6-7z', '#2a2e2a') + P('M280 490h10c6 0 10 6 10 12v4h-20z', '#2a2e2a') + R(244, 494, 4, 10, '#3a403a', 'rx="1"')   // the fallen boot, lying along the floor
        + P('M318 470h18v28l10 2c4 2 4 6 0 6h-22c-4 0-6-2-6-6z', '#2a2e2a') + R(318, 470, 18, 5, '#3a403a') + '</g>';
      return s + (lit ? lampFall(298, 190) : '') + vignette();
    },
    chest(st) {
      const open = done(st, 'chest');
      // looking down at the chest on the floorboards: its lid, the front with the lock, the iron bands
      let s = R(0, 0, W, H, 'url(#gFloor)', 'filter="url(#fWood)"') + R(0, 0, W, H, '#000', 'opacity=".35"') + boards(0, H, 180, -400, 40);
      s += shadow(180, 472, 176, 12, .75);   // at its foot, where it stands on the boards
      // the same low, wide chest as on the floor: the lid seen from above, the front with its two bands and the brass plate
      if (!open) s += '<g data-mv="chestShut">' + P('M34 220h292l10 80H24z', 'url(#gWoodLt)', 'filter="url(#fWood)"') + [70, 290].map(x => P(`M${x - 7} 220h14l${x < 180 ? -2 : 2} 80h-14z`, '#2a2e34')).join('') + P('M34 220h292', 'none', 'stroke="#fff" stroke-opacity=".15" stroke-width="2"') + '</g>';
      else {
        // the lid thrown back, its inside towards you; the chest open, the card lying inside
        s += '<g data-mv="chestLid">' + P('M34 220l-10-110h312l-10 110z', 'url(#gWood)', 'filter="url(#fWoodV)"') + P('M34 220l-10-110h312l-10 110z', '#000', 'opacity=".35"') + R(60, 130, 240, 70, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"')
          + [70, 290].map(x => P(`M${x - 7} 220l${x < 180 ? -3 : 3} -110h14l${x < 180 ? 3 : -3} 110z`, '#2a2e34')).join('') + '</g>'
          + P('M34 220h292l10 80H24z', '#1a0e06') + P('M42 226h276l-10 40H52z', '#4a3018', 'filter="url(#fWood)"') + P('M42 226h276l-10 40H52z', 'url(#bxDeep)', 'opacity=".55"') + P('M42 226l10 40-22 34h-4z', '#5e3c20') + P('M318 226l-10 40 22 34h4z', '#2e1c0e') + P('M52 266h256l22 34H30z', '#6a5038', 'filter="url(#fCloth)"') + P('M52 266h256l6 9H46z', '#000', 'opacity=".4"') + P('M52 266h256', 'none', 'stroke="#000" stroke-opacity=".6" stroke-width="1.4"') + P('M34 220h292l-3 7H37z', '#8a5a30', 'opacity=".55"') + R(26, 292, 308, 8, '#000', 'opacity=".35"') + (done(st, 'stencil') ? '' : shadow(180, 291, 58, 4, .5));
        if (!done(st, 'stencil')) s += item('stencil', 180, 266, 2.4, 4);
      }
      s += R(24, 300, 312, 170, 'url(#gWood)', 'rx="6" filter="url(#fWoodV)"') + R(24, 300, 312, 14, '#000', 'opacity=".25"') + R(24, 300, 312, 170, 'none', 'rx="6" stroke="#1a0c04" stroke-opacity=".6" stroke-width="3"')
        + [70, 290].map(x => R(x - 7, 300, 14, 170, '#2a2e34') + [320, 400, 450].map(y => C(x, y, 2.4, '#5a5e64')).join('')).join('') + R(28, 448, 304, 22, '#000', 'opacity=".15"');
      s += T(180, 311, 10, '#efe2c4', 'KEEPER', 'letter-spacing="5" font-family="Georgia,serif"');
      s += R(84, 321, 192, 146, 'url(#gBrassBody)', 'rx="12"') + R(84, 321, 192, 146, 'none', 'rx="12" stroke="#5a3e10" stroke-width="2"') + [[93, 330], [267, 330], [93, 458], [267, 458]].map(([x, y]) => C(x, y, 3, '#5a3e10')).join('');
      s += wheels(lockOf(st, 'chest').pz, st.pz, 180, 394, { w: 44, gap: 54 });
      return s + vignette(.9);
    },
    bolts(st) {
      const open = done(st, 'bolts');
      let s = R(0, 0, W, H, 'url(#gWhitewash)') + R(0, 0, W, H, '#000', 'opacity=".3"');
      s += dkHung(40, 84, 280, 476, 14, .45) + R(40, 84, 280, 476, 'url(#gIron)', 'rx="14"') + R(40, 84, 280, 476, '#000', 'rx="14" filter="url(#fGrain)"') + R(40, 84, 280, 476, 'none', 'rx="14" stroke="#1a1c1e" stroke-width="3"');
      // a mechanical bolt box, no power in it: brass push buttons, and four number wheels behind little windows that click
      // round as each button goes in (blank until pressed)
      const v = (st.pz.v || '').padEnd(4, ' ');
      s += R(70, 112, 220, 84, 'url(#gBrassBody)', 'rx="8"') + R(70, 112, 220, 84, 'none', 'rx="8" stroke="#5a3e10" stroke-width="2"') + '<g data-read="">';   // its windows: read whole (data-read), so a close-up keeps them clear of the controls
      for (let i = 0; i < 4; i++) { const x = 84 + i * 52; s += R(x - 2, 124, 40, 60, '#3a2a10', 'rx="3"') + R(x, 126, 36, 56, '#14120e', 'rx="2"') + R(x, 126, 36, 14, '#000', 'opacity=".5"') + R(x, 168, 36, 14, '#000', 'opacity=".5"') + T(x + 18, 154, 32, '#efe4c8', v[i].trim() || '\u00b7') + R(x, 126, 36, 6, '#fff', 'opacity=".08"'); } s += '</g>';
      s += pad(118, 236, { gap: 62, size: 48, face: 'url(#gBrassBody)', rim: '#5a3e10', ink: '#2a1a08', ok: '#2a1a08', clear: '#2a1a08', round: true });
      // the bolt's tongue in its keeper: shot out while locked, drawn back once open
      s += R(120, 506, 120, 22, '#1a1c1e', 'rx="3"') + R(open ? 124 : 176, 510, 60, 14, 'url(#gSteel)', 'rx="2"') + T(180, 544, 9, '#c8ccd0', open ? 'BOLT DRAWN' : 'BOLT SHOT', 'font-weight="700" letter-spacing="1.5"');
      return s + vignette(.9);
    },
  };

  // ------------------------------------------------------------------ THE OBSERVATORY
  // a round stone room under a wooden dome; a green desk lamp is the light, and the moon once the dome's slit is open
  const obsRoom = () => room({ wall: 'url(#gWallObs)', paper: '', floorY: 500, beams: false });
  const obsLight = (x, y) => glow(x, y, 380, 'Warm', .45) + R(0, 0, W, H, '#080a18', 'opacity=".2" pointer-events="none"');
  // the three figures on the star chart, as stars joined by lines: [points, closed]. How many stars each has is the case's code
  const OBS_FIG = {
    crescent: [[[30, -40], [-8, -36], [-34, -6], [-22, 30], [18, 44]], false],
    cup: [[[-50, -30], [-32, 36], [32, 36], [50, -30]], false],
    crown: [[[-55, 30], [-62, -30], [-30, -2], [0, -42], [30, -2], [62, -30], [55, 30]], true],
  };
  const OBS_ORDER = ['crescent', 'cup', 'crown'];   // the case's wheels, left to right
  function obsFigure(kind, cx, cy, k = 1) {
    const [pts, closed] = OBS_FIG[kind], at = pts.map(([x, y]) => [cx + x * k, cy + y * k]);
    return P('M' + at.map(([x, y]) => f(x) + ' ' + f(y)).join('L') + (closed ? 'z' : ''), 'none', 'stroke="#4a5a8a" stroke-width="' + f(1.6 * k) + '" stroke-dasharray="' + f(4 * k) + ' ' + f(3 * k) + '" stroke-opacity=".8"')
      + at.map(([x, y]) => C(x, y, 5.5 * k, '#1a2a5a', 'class="star"') + C(x - 1.6 * k, y - 1.6 * k, 1.6 * k, '#fff', 'opacity=".5"')).join('');
  }
  // the same figures engraved on the case as plain outlines, not stars: you match them by their shape
  function obsSymbol(kind, cx, cy, s, col = '#3a2410', w = 2.6) {
    const st = 'fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"';
    if (kind === 'crescent') return P('M' + f(cx + s * .3) + ' ' + f(cy - s) + 'A' + f(s) + ' ' + f(s) + ' 0 1 0 ' + f(cx + s * .3) + ' ' + f(cy + s) + 'A' + f(s * .78) + ' ' + f(s * .78) + ' 0 1 1 ' + f(cx + s * .3) + ' ' + f(cy - s) + 'z', 'none', st);
    if (kind === 'cup') return P('M' + f(cx - s) + ' ' + f(cy - s * .8) + 'Q' + f(cx - s) + ' ' + f(cy + s * .4) + ' ' + f(cx) + ' ' + f(cy + s * .35) + 'Q' + f(cx + s) + ' ' + f(cy + s * .4) + ' ' + f(cx + s) + ' ' + f(cy - s * .8) + 'z' + 'M' + f(cx) + ' ' + f(cy + s * .35) + 'V' + f(cy + s) + 'M' + f(cx - s * .55) + ' ' + f(cy + s) + 'H' + f(cx + s * .55), 'none', st);
    return P('M' + f(cx - s) + ' ' + f(cy + s * .6) + 'L' + f(cx - s * 1.1) + ' ' + f(cy - s * .6) + 'L' + f(cx - s * .5) + ' ' + f(cy) + 'L' + f(cx) + ' ' + f(cy - s * .9) + 'L' + f(cx + s * .5) + ' ' + f(cy) + 'L' + f(cx + s * 1.1) + ' ' + f(cy - s * .6) + 'L' + f(cx + s) + ' ' + f(cy + s * .6) + 'z', 'none', st);
  }
  // a planet, told apart by more than its colour: the red one plain with craters, the ringed one, the blue one with a white cap, the striped one
  function obsPlanet(kind, x, y, r) {
    if (kind === 'red') return C(x, y, r, '#c4502e') + E(x - r * .3, y - r * .2, r * .22, r * .16, '#8a2e18') + E(x + r * .35, y + r * .3, r * .18, r * .13, '#8a2e18') + C(x - r * .35, y - r * .35, r * .3, '#fff', 'opacity=".2"');
    if (kind === 'blue') return C(x, y, r, '#3a72d0') + E(x, y - r * .72, r * .55, r * .26, '#eef4ff') + C(x - r * .35, y - r * .3, r * .3, '#fff', 'opacity=".2"');
    if (kind === 'striped') return C(x, y, r, '#d89a5a') + [-.55, -.2, .15, .5].map((dy, i) => E(x, y + dy * r, r * Math.sqrt(1 - dy * dy) * .97, r * .09, i % 2 ? '#a8602a' : '#f0d0a0')).join('') + C(x - r * .35, y - r * .35, r * .3, '#fff', 'opacity=".15"');
    // ringed: the back of the ring, the planet, then the front of the ring over it
    return P('M' + f(x - r * 1.75) + ' ' + f(y) + 'A' + f(r * 1.75) + ' ' + f(r * .5) + ' 0 0 1 ' + f(x + r * 1.75) + ' ' + f(y), 'none', 'stroke="#e8d8a8" stroke-width="' + f(r * .22) + '"')
      + C(x, y, r, '#d8c08a') + E(x, y - r * .3, r * .9, r * .12, '#c0a060', 'opacity=".6"')
      + P('M' + f(x - r * 1.75) + ' ' + f(y) + 'A' + f(r * 1.75) + ' ' + f(r * .5) + ' 0 0 0 ' + f(x + r * 1.75) + ' ' + f(y), 'none', 'stroke="#f4e8c0" stroke-width="' + f(r * .22) + '"');
  }
  // the chart: drawn in close-up units (x 24..336, y 112..532); the desk shows it small
  function obsChart() {
    let s = R(24, 112, 312, 420, '#e9dfc4', 'rx="3"') + R(24, 112, 312, 420, '#000', 'rx="3" filter="url(#fGrain)"') + R(36, 124, 288, 396, 'none', 'stroke="#8a7650" stroke-width="1.4" stroke-opacity=".7"')
      + [180, 300, 420].map(y => P('M36 ' + (y + 20) + 'Q180 ' + (y - 16) + ' 324 ' + (y + 20), 'none', 'stroke="#8a7650" stroke-width="1" stroke-opacity=".35"')).join('')
      + T(180, 146, 14, '#3a2a1a', 'STAR CHART', 'letter-spacing="4" font-family="Georgia,serif"');
    [['cup', 220, 'THE CUP'], ['crown', 340, 'THE CROWN'], ['crescent', 452, 'THE CRESCENT']].forEach(([k, y, name]) => { s += obsFigure(k, 180, y) + T(180, y + (k === 'crescent' ? 56 : 54), 11, '#5a4a30', name, 'letter-spacing="2" font-family="Georgia,serif"'); });
    return s;
  }
  // the brass sun on top of the orrery: down in its collar, sprung up on its rod, or gone
  function obsSun(st, x, y, r, up, mv) {
    if (mv && done(st, 'orrery') && !done(st, 'sunKey')) return '<g data-mv="sunUp">' + obsSun(st, x, y, r, up) + '</g>';   // it rises once the arms have gone round
    // the sun lifted off: the rod ends in a brass socket, a short collar seen a little from above, the keyed hole the sun's stem sat in
    if (done(st, 'sunKey')) { const t = y - up; return R(x - r * .1, t, r * .2, up, 'url(#gGold)') + R(x - r * .45, t, r * .9, r * .28, 'url(#gGold)') + R(x - r * .45, t + r * .2, r * .9, r * .08, '#000', 'opacity=".3"') + E(x, t + r * .28, r * .45, r * .14, '#8a6420')
      + E(x, t, r * .45, r * .14, 'url(#gGold)') + E(x, t, r * .45, r * .14, 'none', `stroke="#6a4a10" stroke-width="${f(r * .04)}"`) + E(x, t + r * .01, r * .2, r * .07, '#1a0e04') + R(x - r * .04, t - r * .1, r * .08, r * .08, '#1a0e04') + E(x - r * .22, t - r * .05, r * .1, r * .03, '#fff', 'opacity=".5"'); }
    const sy = done(st, 'orrery') ? y - up : y;
    let s = done(st, 'orrery') ? R(x - r * .1, sy, r * .2, up, 'url(#gGold)') : '';
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; s += P('M' + f(x + r * .8 * Math.cos(a - .25)) + ' ' + f(sy + r * .8 * Math.sin(a - .25)) + 'L' + f(x + r * 1.45 * Math.cos(a)) + ' ' + f(sy + r * 1.45 * Math.sin(a)) + 'L' + f(x + r * .8 * Math.cos(a + .25)) + ' ' + f(sy + r * .8 * Math.sin(a + .25)) + 'z', 'url(#gGold)', 'stroke="#6a4a10" stroke-width="' + f(r * .05) + '"'); }
    return s + C(x, sy, r, 'url(#gGold)') + C(x, sy, r, 'none', 'stroke="#6a4a10" stroke-width="' + f(r * .07) + '"') + C(x - r * .3, sy - r * .3, r * .3, '#fff', 'opacity=".45"') + (done(st, 'orrery') ? glow(x, sy, r * 3, 'Warm', .7) : '');
  }
  // the orrery's arms, each holding a planet round the sun; they stand at one place shut, and swing round once it opens
  // each arm: its planet, its length, where it points before and after the orrery turns (never near upright, where the pillar would hide it)
  const OBS_ARMS = [['red', 1, -150, 200], ['ringed', 1.5, -30, -14], ['blue', 2, 160, 168], ['striped', 2.5, 20, 12]];
  function obsArms(st, x, y, k, mv) {
    const on = done(st, 'orrery'), g = (id, inner) => mv && on ? `<g data-mv="${id}">${inner}</g>` : inner;
    return OBS_ARMS.map(([p, rr, a0, a1], i) => { const ang = (on ? a1 : a0) * Math.PI / 180, px = x + 30 * rr * k * Math.cos(ang), py = y + 12 * rr * k * Math.sin(ang);
      return g('orA' + i, Ln(x, y, px, py, '#5a3e10', 3.4 * k, 'stroke-linecap="round"') + Ln(x, y, px, py, '#d8b058', 2 * k, 'stroke-linecap="round"')) + g('orP' + i, obsPlanet(p, px, py, 7 * k)); }).join('');
  }
  // the orrery opening, in its close-up: each arm sweeps round on its tilted circle (the innermost twice, the rest once) to
  // where it stops, the arm turning and lengthening as it goes and its planet riding its end; then the sun rises on its rod
  function orreryParts(x = 180, y = 300, k = 1.8, dur = 1500) {
    const parts = {}, N = 24, out = t => 1 - Math.pow(1 - t, 2.4);
    OBS_ARMS.forEach(([, rr, a0, a1], i) => {
      const end = a1 + (i ? 360 : 720), at = a => { const r = a * Math.PI / 180; return [30 * rr * k * Math.cos(r), 12 * rr * k * Math.sin(r)]; };
      const [ex, ey] = at(a1), psi1 = Math.atan2(ey, ex) * 180 / Math.PI, l1 = Math.hypot(ex, ey);
      const arm = [], pl = []; let prev = null;
      for (let j = 0; j <= N; j++) {
        const t = j / N, a = a0 + (end - a0) * out(t), [qx, qy] = at(a);
        let psi = Math.atan2(qy, qx) * 180 / Math.PI; if (prev != null) while (psi - prev > 180) psi -= 360; if (prev != null) while (psi - prev < -180) psi += 360; prev = psi;
        arm.push([t, `rotate(${psi.toFixed(2)}deg) scaleX(${(Math.hypot(qx, qy) / l1).toFixed(3)}) rotate(${(-psi1).toFixed(2)}deg)`]);
        pl.push([t, j === N ? 'none' : `translate(${(qx - ex).toFixed(2)}px,${(qy - ey).toFixed(2)}px)`]);
      }
      parts['orA' + i] = { origin: [x, y], dur, ease: 'linear', k: arm };
      parts['orP' + i] = { origin: [x, y], dur, ease: 'linear', k: pl };
    });
    parts.sunUp = { origin: [x, 236], dur: 620, delay: dur - 150, ease: 'cubic-bezier(.3,0,.2,1)', k: [[0, 'translateY(46px)'], [.8, 'translateY(-3px)'], [1, 'none']] };
    return parts;
  }
  const obsOutside = () => '<clipPath id="litObsDoor"><rect x="116" y="124" width="128" height="380"/></clipPath><g clip-path="url(#litObsDoor)">'
    + R(116, 124, 128, 380, 'url(#gNight)') + [...Array(22)].map((_, i) => C(120 + (i * 53) % 120, 132 + (i * 37) % 200, (i % 3) * .4 + .6, '#fff', 'opacity=".75"')).join('')
    + P('M116 360c30-30 60-36 90-24s30 10 38 4v164H116z', '#0a0e1c') + P('M116 400c40-16 80-18 128-4v108H116z', '#141a2a')
    + [[150, 372], [158, 378], [228, 352]].map(([x, y]) => C(x, y, 1.6, '#ffcf7a')).join('')
    + P('M170 504l10-104h4l22 104z', '#2a3040') + '</g>' + R(110, 496, 140, 10, '#5a5650')
    + P('M116 504H244L272 600H88z', '#9fc0ff', 'opacity=".06" style="mix-blend-mode:screen" pointer-events="none"');
  // the keyhole plate: a brass sun with rays, the keyhole in it
  // the door's lock by its latch edge (it hinges on the left): the brass sun round the keyhole, and the knob above it
  const obsLock = () => '<g transform="translate(30 0)">' + obsSunLock() + '</g>' + shadow(212, 306, 10, 2.4, .5) + C(210, 300, 8.5, 'url(#gBrassBody)') + C(210, 300, 8.5, 'none', 'stroke="#5a3e10" stroke-width="1.2"') + C(207.5, 297.5, 3, '#fff', 'opacity=".35"');
  const obsSunLock = () => { let s = shadow(182, 352, 26, 4, .4);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; s += Ln(180 + 18 * Math.cos(a), 348 + 18 * Math.sin(a), 180 + 28 * Math.cos(a), 348 + 28 * Math.sin(a), 'url(#gGold)', 3); }
    return s + C(180, 348, 19, 'url(#gBrassBody)') + C(180, 348, 19, 'none', 'stroke="#5a3e10" stroke-width="1.5"') + C(180, 343, 4.2, '#1a0c04') + P('M177.6 344h4.8l1.6 11h-8z', '#1a0c04'); };

  const observatory = {
    scope(st) {
      const open = done(st, 'dome'), focused = done(st, 'focus');
      let s = obsRoom();
      // the dome: curved wooden panels over the room, an iron rail at its foot; the slit up the middle
      s += R(0, 0, W, 210, 'url(#gWoodDk)', 'filter="url(#fWoodV)"') + R(0, 0, W, 210, '#000', 'opacity=".35"')
        + [-80, 20, 96, 264, 340, 440].map(x => P('M' + x + ' 210Q' + f(180 + (x - 180) * .7) + ' 90 ' + f(180 + (x - 180) * .45) + ' 0', 'none', 'stroke="#120a06" stroke-width="3" stroke-opacity=".8"')).join('');
      if (open) s += R(18, 0, 110, 204, 'url(#gNight)') + [[30, 96], [64, 104], [110, 92], [44, 140], [98, 128], [116, 176], [30, 186], [74, 188]].map(([x, y]) => C(x, y, 1.2, '#fff', 'opacity=".9"')).join('')
        + moon('crescent', 72, 152, 16, '#f4efd8', '#0e1636') + R(-60, 0, 76, 204, 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + R(-60, 0, 76, 204, '#000', 'opacity=".45"');   // the shutter, slid aside
      else s += '<g data-mv="shutter">' + R(18, 0, 110, 204, 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + R(18, 0, 110, 204, '#000', 'opacity=".3"') + [60, 110, 160].map(y => Ln(18, y, 128, y, '#120a06', 2)).join('') + '</g>';
      s += R(14, 0, 5, 206, 'url(#gGold)') + R(127, 0, 5, 206, 'url(#gGold)') + R(0, 204, W, 10, 'url(#gIron)') + R(0, 213, W, 3, '#0008');
      // the dome wheel on the wall, its chain up to the rail; the square socket at its hub takes a crank
      s += Ln(68, 258, 68, 214, '#4a4e56', 3, 'stroke-dasharray="4 2"') + shadow(72, 300, 38, 36, .4) + '<g data-mv="wheel">' + C(68, 294, 34, 'none', 'stroke="#2a2e34" stroke-width="9"') + C(68, 294, 34, 'none', 'stroke="#6a7078" stroke-width="3"')
        + [0, 60, 120].map(a => { const c = Math.cos(a * Math.PI / 180) * 32, n = Math.sin(a * Math.PI / 180) * 32; return Ln(68 - c, 294 - n, 68 + c, 294 + n, '#3a3e44', 4); }).join('') + '</g>'
        + C(...HOLE.observatory.dome.at, 12, 'url(#gSteel)') + R(HOLE.observatory.dome.at[0] - 6, HOLE.observatory.dome.at[1] - 6, 12, 12, '#14161a', 'rx="1"');
      if (open) s += '<g data-mv="crankIn">' + seat('crank', HOLE.observatory.dome.at, HOLE.observatory.dome.s, HOLE.observatory.dome.rot) + '</g>';
      // the telescope on its iron pier, aimed up at the slit, long enough that its far end looks out through it
      s += '<g transform="translate(-25 0)">' + shadow(226, 500, 48, 7) + E(226, 497, 40, 7, '#1a1c20') + P('M212 300h28l10 196h-48z', 'url(#gIron)') + P('M212 300h6l-6 196h-10z', '#fff', 'opacity=".08"') + C(225, 296, 15, 'url(#gIron)') + '</g>';
      s += '<g transform="translate(' + SCOPE[0] + ' ' + SCOPE[1] + ') rotate(' + SCOPE[2] + ')">' + R(-100, -6, 26, 12, '#2a2e34', 'rx="2"') + R(-104, -8, 6, 16, '#14161a', 'rx="2"')
        + R(-78, -17, 204, 34, 'url(#gBrassBody)', 'rx="6"') + shine(-78, -17, 204, 6, 5, 10, '#fff', 'opacity=".22"') + [-44, 0, 40, 84].map(x => R(x, -18, 6, 36, 'url(#gGold)')).join('')
        + R(124, -21, 26, 42, 'url(#gBrassBody)', 'rx="3"') + R(148, -19, 4, 38, '#1e2a48')
        + R(KNOB[0] - 5, 15, 10, 6, '#3a3e44', 'rx="1"') + (focused ? C(...KNOB, 9, 'url(#gGold)') + C(...KNOB, 9, 'none', 'stroke="#6a4a10" stroke-width="1.6" stroke-dasharray="1.4 1.4"') : '') + '</g>';
      // the stool, and the little table with the logbook
      s += shadow(86, 506, 38, 6) + Ln(66, 448, 54, 504, '#3a2414', 5) + Ln(106, 448, 118, 504, '#3a2414', 5) + Ln(86, 450, 86, 506, '#2a180c', 5) + E(86, 446, 36, 10, 'url(#gWood)') + E(86, 443, 36, 9, 'url(#gWoodLt)', 'filter="url(#fWood)"');
      s += shadow(306, 504, 34, 5) + R(302, 454, 8, 48, 'url(#gWoodDk)') + E(306, 502, 22, 5, 'url(#gWoodDk)') + E(306, 452, 42, 9, 'url(#gWoodLt)', 'filter="url(#fWood)"')
        + P('M276 446l29 3v-12l-29-3z', '#efe6d0') + P('M305 449l29-3v-12l-29 3z', '#e6dcc4') + [438, 442].map(y => Ln(281, y, 300, y + 2, '#5a4a30', .8) + Ln(310, y + 2, 329, y, '#5a4a30', .8)).join('');
      s += obsLight(-40, 300);
      if (open) s += P('M18 204h110l140 296H-40z', 'url(#gMoon)', 'filter="url(#fSoft)" style="mix-blend-mode:screen" pointer-events="none"') + glow(72, 152, 100, 'White', .35);
      return s + vignette();
    },
    desk(st) {
      const open = done(st, 'case'), bright = done(st, 'lampUp');
      let s = obsRoom();
      // the star chart pinned to the wall, as close up but small; in the shadow until the lamp is turned up, too dim to make out
      s += shadow(124, 318, 84, 6, .4) + '<g transform="translate(40 116) scale(.5333) translate(-24 -112)">' + (bright ? obsChart() : R(24, 112, 312, 420, '#6a6250', 'rx="3"') + R(24, 112, 312, 420, '#000', 'rx="3" filter="url(#fGrain)"')) + '</g>' + [[46, 122], [196, 122], [46, 334], [196, 334]].map(([x, y]) => C(x, y, 2.4, '#b8302a')).join('');
      // the desk: its top, the drawer pulled out a little on the left, a shut one on the right
      s += P('M14 340h332l14 30H0z', 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(0, 370, W, 12, 'url(#gWood)') + R(0, 381, W, 3, '#0008') + R(24, 384, 312, 116, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(24, 384, 312, 116, '#000', 'opacity=".2"');
      s += bxDrawer(60, 388, 120, 40, { deep: 22, front: 'url(#gWoodLt)', fx: 'filter="url(#fWoodV)"', wall: '#140a04', floor: '#2a1a10', inside: done(st, 'arm') ? '' : item('arm', 118, 402, .95, 42) });
      s += R(198, 390, 120, 40, 'url(#gWoodLt)', 'rx="3" filter="url(#fWoodV)"') + R(198, 390, 120, 40, 'none', 'rx="3" stroke="#000" stroke-opacity=".35" stroke-width="1.5"') + C(258, 410, 5, 'url(#gBrassRim)');
      // the green desk lamp, at the right end of the desk beside the case, clear of it and of its lid when open
      s += P('M338 334c6 2 9 8 9 20s-4 30-2 60', 'none', 'stroke="#1a1410" stroke-width="2.4" stroke-linecap="round"') + '<g transform="translate(-6 0)">' + shadow(328, 338, 14, 3, .4) + R(318, 326, 20, 10, 'url(#gBrassBody)', 'rx="4"') + R(325.5, 204, 5, 124, 'url(#gBrassBody)') + C(328, 206, 5, 'url(#gBrassBody)') + P('M306 202h44l-8-34h-28z', '#1e5a3a') + P('M314 168h28l3 8h-34z', '#3a8a5a', 'opacity=".6"') + '</g>' + E(322, 202, 22, 4, bright ? '#fff3c8' : '#8a7a50') + glow(326, 214, bright ? 140 : 60, 'Warm', bright ? 1 : .6);
      // the instrument case on the desk: rosewood, a brass plate with its three wheels and the three figures over them
      s += '<g transform="translate(-16 0)">';   // the case, moved left off the lamp
      if (open) s += P('M230 297h100l-6-47h-88z', '#3a1a14') + P('M240 291h80l-5-35h-70z', 'url(#gVelvet)', 'filter="url(#fCloth)"')   // the lid stands on its hinge at the case's back edge: no wall between
        + R(230, 291, 100, 5, '#2a120e') + [[244, 293], [316, 293]].map(([x, y]) => R(x - 7, y, 14, 4, 'url(#gGold)', 'rx="1.5"') + Ln(x - 7, y + 2, x + 7, y + 2, '#5a3e10', .6)).join('');
      s += shadow(280, 346, 58, 5) + R(228, 296, 104, 48, 'url(#gRosewood)', 'rx="4"') + shine(228, 296, 104, 4, 0, 4, '#fff', 'opacity=".15"') + R(248, 304, 64, 34, 'url(#gBrassBody)', 'rx="3"')
        + OBS_ORDER.map((k, i) => obsSymbol(k, 262 + i * 18, 310, 3.4, '#3a2410', .9)).join('') + lockWindows(st, 'case', [262, 280, 298], 316, 13, 18, 10);
      if (!open) s += P('M226 296h108l-6-8h-96z', 'url(#gRosewood)');
      s += '</g>';
      return s + (bright ? obsLight(326, 214) : R(0, 0, W, H, '#05060e', 'opacity=".45" pointer-events="none"')) + vignette();
    },
    chart() {
      let s = R(0, 0, W, H, 'url(#gWallObs)') + R(0, 0, W, H, '#000', 'filter="url(#fGrain)"');
      // a little smaller than the wall, hung from its top edge, so the view's name line under it leaves THE CRESCENT clear when the phone is sideways
      s += '<g transform="translate(180 112) scale(.92) translate(-180 -112)">' + shadow(184, 540, 150, 10, .5) + obsChart() + [[34, 122], [326, 122], [34, 522], [326, 522]].map(([x, y]) => C(x, y, 4, '#b8302a') + C(x - 1, y - 1, 1.4, '#fff', 'opacity=".6"')).join('') + '</g>';
      return s + glow(320, 80, 420, 'Warm', .45) + vignette(.85);
    },
    case(st) {
      const open = done(st, 'case');
      let s = R(0, 0, W, H, 'url(#gWood)', 'filter="url(#fWood)"') + R(0, 0, W, H, '#000', 'opacity=".3"');
      if (open) s += '<g data-mv="caseLid">' + P('M52 176h256l-6-110H58z', '#3a1a14') + P('M66 170h228l-5-92H71z', 'url(#gVelvet)', 'filter="url(#fCloth)"') + R(52, 172, 256, 8, 'url(#gGold)') + '</g>'
        + P('M44 180h272l12 100H32z', '#1a0c10') + P('M52 186h256l-12 26H64z', 'url(#gVelvet)', 'filter="url(#fCloth)"') + P('M52 186h256l-12 26H64z', '#000', 'opacity=".55"') + P('M52 186l12 26-20 68h-8z', 'url(#gVelvet)') + P('M52 186l12 26-20 68h-8z', '#000', 'opacity=".3"') + P('M308 186l-12 26 20 68h8z', 'url(#gVelvet)') + P('M308 186l-12 26 20 68h8z', '#000', 'opacity=".62"') + P('M64 212h232l20 68H44z', 'url(#gVelvet)', 'filter="url(#fCloth)"') + P('M64 212h232l4 12H60z', '#000', 'opacity=".4"') + P('M44 180h272l1.6 7H43z', 'url(#gGold)') + R(36, 272, 288, 8, '#000', 'opacity=".4"') + E(180, 237, 42, 21, '#1a060c') + E(180, 241, 36, 15, '#4a1426') + P('M138 237a42 21 0 0 0 84 0', 'none', 'stroke="#ff9ab0" stroke-opacity=".4" stroke-width="1.6"')
        + (done(st, 'knob') ? '' : item('knob', 180, 233, 1.3));
      else s += P('M44 180h272l12 100H32z', 'url(#gRosewood)') + P('M44 180h272l12 100H32z', '#000', 'filter="url(#fGrain)" opacity=".6"') + R(150, 270, 60, 10, 'url(#gGold)', 'rx="2"');
      s += shadow(180, 528, 160, 14, .7) + R(32, 280, 296, 240, 'url(#gRosewood)', 'rx="8"') + R(32, 280, 296, 240, '#000', 'rx="8" filter="url(#fGrain)" opacity=".6"') + shine(32, 280, 296, 8, 0, 5, '#fff', 'opacity=".12"')
        + [[32, 280], [308, 280], [32, 500], [308, 500]].map(([x, y]) => R(x, y, 20, 20, 'url(#gGold)', 'rx="2"')).join('');
      s += R(64, 296, 232, 202, 'url(#gBrassBody)', 'rx="12"') + R(64, 296, 232, 202, 'none', 'rx="12" stroke="#5a3e10" stroke-width="2"');
      s += OBS_ORDER.map((k, i) => obsSymbol(k, 114 + i * 66, 322, 14)).join('');   // above the windows, on the plate, none of it hidden
      s += wheels(lockOf(st, 'case').pz, st.pz, 180, 420, { w: 50, gap: 66 });
      return s + glow(320, 80, 420, 'Warm', .5) + vignette(.85);
    },
    eyepiece(st) {
      let s = R(0, 0, W, H, '#020208') + C(180, 320, 150, 'url(#gNight)');
      for (let i = 0; i < 26; i++) { const x = 50 + (i * 97) % 260, y = 190 + (i * 61) % 260; if (Math.abs(y - 320) > 40) s += C(x, y, (i % 3) * .3 + .5, '#fff', 'opacity=".55"'); }
      const r = { red: 13, ringed: 15, blue: 14, striped: 21 };
      const sharp = done(st, 'focus');
      s += (sharp ? '<g>' : '<filter id="fObsBlur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter><g filter="url(#fObsBlur)" opacity=".8">') + st.L.planets.map((p, i) => obsPlanet(p, 72 + i * 72, 320, r[p])).join('') + '</g>';
      if (!st.thumb && sharp) s += '<g class="shoot" pointer-events="none">' + Ln(196, 226, 250, 206, '#fff', 1.4, 'stroke-opacity=".35"') + Ln(232, 213, 250, 206, '#fff', 2.2) + C(251, 205.6, 2.4, '#fff') + '</g>';   // once, as you first look
      s += P('M0 0H360V640H0zM180 170a150 150 0 1 0 .1 0z', '#020208', 'fill-rule="evenodd"') + C(180, 320, 150, 'none', 'stroke="#14161c" stroke-width="22"') + C(180, 320, 162, 'none', 'stroke="url(#gBrassBody)" stroke-width="6"')
        + P('M84 236a120 120 0 0 1 60-50', 'none', 'stroke="#fff" stroke-opacity=".12" stroke-width="8" stroke-linecap="round"');
      return s;
    },
    orrery(st) {
      const pz = lockOf(st, 'orrery').pz, solved = done(st, 'orrery'), v = (st.pz && st.pz.v) || [];
      let s = R(0, 0, W, H, 'url(#gWallObs)') + R(0, 0, W, H, '#000', 'filter="url(#fGrain)"') + R(0, 470, W, 170, 'url(#gWood)', 'filter="url(#fWood)"') + R(0, 470, W, 4, '#fff', 'opacity=".12"');
      // the pillar, the arms and their planets, the sun on top
      s += R(174, 230, 12, 150, 'url(#gGold)') + obsArms(st, 180, 300, 1.8, true) + obsSun(st, 180, 236, 28, 46, true);
      // the base: a wide brass drum, its four planet buttons along the front
      s += shadow(180, 474, 170, 12, .7) + R(20, 380, 320, 92, 'url(#gBrassBody)', 'rx="16"') + R(20, 380, 320, 92, '#000', 'rx="16" filter="url(#fGrain)" opacity=".5"') + shine(20, 380, 320, 16, 0, 6, '#fff', 'opacity=".2"');
      s += R(116, 352, 128, 30, 'url(#gBrassBody)', 'rx="6"') + R(116, 352, 128, 30, 'none', 'rx="6" stroke="#5a3e10" stroke-width="1.5"') + R(124, 359, 112, 16, '#1a120a', 'rx="8"')
        + progress(pz.answer.length, solved ? pz.answer.length : v.length, solved, 180, 367);
      const rr = { red: 11, ringed: 10, blue: 12, striped: 15 };
      pz.keys.forEach((k, i) => { const x = 66 + i * 76, y = 426, d = solved || v.includes(k) ? 4 : 0;
        s += '<g data-pz="' + k + '" class="pzk" role="button" aria-label="The ' + k + ' planet">' + C(x, y, 32, 'url(#gBrassRim)') + C(x, y + d, 25, '#120e14') + (d ? C(x, y, 28, 'none', 'stroke="#000" stroke-opacity=".5" stroke-width="5"') : '')
          + obsPlanet(k, x, y + d, rr[k]) + C(x, y, 34, 'transparent') + '</g>'; });
      return s + glow(-40, 120, 420, 'Warm', .5) + vignette(.9);
    },
    door(st) {
      const out = done(st, 'out');
      let s = obsRoom();
      // a thick coat on a peg
      s += C(62, 142, 4, 'url(#gGold)') + shadow(66, 282, 34, 5, .4) + coat(62, 146, 16, 40, 278, { sl: 13, k: 1.3 }) + P('M62 150v128', 'none', 'stroke="#000" stroke-opacity=".35" stroke-width="2"') + [190, 220, 250].map(y => C(66, y, 2.2, '#2a2420')).join('');
      // the shelf by the door, and the tin of spare parts on it: a wooden handle stands up out of it
      s += R(10, 362, 88, 8, 'url(#gWoodLt)') + R(10, 369, 88, 3, '#0007') + P('M18 372l6 14M90 372l-6 14', 'none', 'stroke="#2a180c" stroke-width="3"');
      s += shadow(62, 362, 30, 3) + R(36, 326, 52, 36, 'url(#gSteel)', 'rx="3"') + R(36, 326, 52, 5, '#5a626c', 'rx="2"') + R(36, 340, 52, 9, '#2a5a7a') + T(62, 344.5, 6, '#e8e0c8', 'PARTS', 'letter-spacing="1"');
      if (!done(st, 'grip')) s += E(62, 326.6, 21, 2, '#000', 'opacity=".45"') + '<g transform="translate(0 326) scale(1 0.6) translate(0 -326)">' + item('grip', 60, 317.4, .95, 35) + '</g>';   // lying on the tin's lid, seen a little from above
      // the doorway; the door itself, with a round window and the brass sun round its keyhole
      s += R(108, 116, 144, 388, '#1a1008');
      if (out) s += obsOutside();
      else s += '<g>' + R(116, 124, 128, 380, 'url(#gWood)', 'filter="url(#fWoodV)"') + C(180, 182, 28, '#1a1008') + C(180, 182, 24, 'url(#gNight)') + (st.leaf ? '' : C(172, 176, 1.2, '#fff') + C(190, 190, .9, '#fff')) + C(180, 182, 24, 'url(#gGlass)') + C(180, 182, 26, 'none', 'stroke="url(#gGold)" stroke-width="3"')
        + R(132, 236, 96, 60, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"') + R(132, 396, 96, 92, 'none', 'stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"') + obsLock() + '</g>';
      // the cabinet, and the orrery on it
      s += shadow(308, 502, 48, 6) + R(266, 374, 86, 126, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(262, 368, 94, 8, 'url(#gWoodLt)') + R(274, 392, 70, 92, 'none', 'stroke="#000" stroke-opacity=".35" stroke-width="2"');
      s += shadow(300, 368, 44, 4) + R(262, 340, 76, 26, 'url(#gBrassBody)', 'rx="5"') + R(297, 282, 6, 60, 'url(#gGold)') + obsArms(st, 300, 304, .68) + obsSun(st, 300, 280, 12, 22)
        + lockOf(st, 'orrery').pz.keys.map((k, i) => C(273 + i * 18, 353, 5, done(st, 'orrery') ? '#8a6a2a' : 'url(#gBrassRim)')).join('');
      return s + obsLight(-30, 220) + vignette();
    },
  };

  // ------------------------------------------------------------------ THE MUSIC BOX
  // a walnut box with brass corners on a dark cloth; a glass window on its works, a candle to one side
  function mbScene(st, inner) {
    let s = R(0, 0, W, H, '#0e0a10') + once(glow(180, 280, 360, 'Warm', .22))
      + R(0, 404, W, 236, 'url(#gWoodDk)', 'filter="url(#fWood)"') + R(0, 404, W, 6, '#2a1a10')
      + P('M-40 448h440v192H-40z', '#2a3a2e', 'filter="url(#fCloth)"') + P('M-40 448h440', 'none', 'stroke="#d6a94a" stroke-opacity=".4" stroke-width="2"');
    s += bxDefs + '<!--box-->' + shadow(196, 500, 160, 22, .75);
    const out = done(st, 'out');
    if (out) s += mbOpen();   // the lid up on its back hinge, the figure rising out of the box
    else s += P('M66 150h228l16 76H50z', 'url(#gWood)', 'filter="url(#fWood)"') + P('M66 150h228l16 76H50z', '#1a0c04', 'opacity=".35"') + P('M80 160h200l10 56H70z', 'none', 'stroke="#d6a94a" stroke-opacity=".45" stroke-width="2"');
    s += R(50, 226, 260, 246, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(50, 226, 260, 246, '#1a0c04', 'opacity=".3"') + R(50, 226, 260, 6, 'url(#gGold)') + R(50, 466, 260, 6, 'url(#gGold)')
      + R(60, 236, 240, 226, 'none', 'stroke="#ecd6a4" stroke-opacity=".75" stroke-width="4.4"') + R(64.5, 240.5, 231, 217, 'none', 'stroke="#1a0a02" stroke-opacity=".55" stroke-width="1"') + R(57.5, 233.5, 245, 231, 'none', 'stroke="#1a0a02" stroke-opacity=".4" stroke-width="1"') + mbBevel(50, 226, 260, 246, 6)
      + [[50, 226], [290, 226], [50, 452], [290, 452]].map(([x, y]) => R(x, y, 20, 20, 'url(#gGold)', 'rx="2"') + R(x + 1.5, y + 1.5, 17, 17, 'none', 'rx="1.5" stroke="#fff" stroke-opacity=".3" stroke-width=".8"') + C(x + 10, y + 10, 2, '#6a4a10')).join('');
    s += [76, 284].map(x => shadow(x + 4, 502, 20, 4, .6) + E(x, 486, 18, 14, 'url(#gBrassRim)') + E(x - 5, 481, 7, 4, '#fff', 'opacity=".25"')).join('');
    s += bxShade('L') + inner;
    return s + '<!--/box-->' + glow(-60, 300, 420, 'Candle', .9) + vignette(1.1);
  }
  // escaped: the lid stands open, its velvet face to you, and the little lantern carrier rises out of the box and turns to the tune.
  // The figure is its own layer and moves only by transform and opacity (css .mbFig, .mbArm, .mbLamp); with reduced motion it just stands there
  const mbOpen = () => P('M66 150L84 34h192l18 116z', 'url(#gWood)', 'filter="url(#fWood)"') + P('M76 144L91 44h178l15 100z', 'url(#gVelvet)', 'filter="url(#fCloth)"') + P('M76 144L91 44h178l15 100z', '#000', 'opacity=".2"')
    + P('M66 150L84 34h192l18 116', 'none', 'stroke="url(#gGold)" stroke-width="3"') + P('M66 150h228l16 76H50z', '#140a06') + P('M78 158h204l11 60H67z', 'url(#gVelvet)', 'filter="url(#fCloth)"') + P('M78 158h204l11 60H67z', '#000', 'opacity=".45"')
    + '<clipPath id="mbAbove"><path d="M0 0H360V221H0z"/></clipPath><g clip-path="url(#mbAbove)"><g transform="translate(252 262) scale(1.35) translate(-180 -196)"><g class="mbFig">'
    + R(177, 150, 6, 60, 'url(#gBrassBody)') + E(180, 150, 18, 5, 'url(#gGold)')
    // the cloaked figure is round, so it looks the same from every side: it stays put over the stand's middle (x 180) while its raised
    // arm swings round that upright line (scaleX about it) and the lantern travels with the arm's hand, right to left and back
    + P('M168 148l6-34h12l6 34z', '#9a7ac8') + P('M174 114h12l-2 10h-8z', '#7a5aa8') + P('M171 148l5-30', 'none', 'stroke="#fff" stroke-opacity=".25" stroke-width="2"') + C(180, 106, 7, '#f0d8c0') + P('M172 104c2-8 14-8 16 0l-2-1c-3-4-9-4-12 0z', '#5a3a2a')
    + '<g transform="translate(180 0)"><g class="mbArm"><g transform="translate(-180 0)">' + P('M186 118l12-14', 'none', 'stroke="#9a7ac8" stroke-width="4" stroke-linecap="round"') + '</g></g></g>'
    + '<g class="mbLamp">' + Ln(198, 104, 198, 98, '#3a2a10', 1.2) + R(194, 98, 8, 11, '#ffd27a', 'rx="2"') + R(194, 98, 8, 11, 'none', 'rx="2" stroke="#6a4a10" stroke-width="1.4"') + glow(198, 104, 24, 'Warm', .9) + '</g>'
    + '</g></g></g>' + R(50, 222, 260, 6, 'url(#gGold)');

  // the works seen through the glass: a pinned brass cylinder over a steel comb of five numbered teeth.
  // [x0, y0, w]: where the window is and how wide; k: how big. Once wound, the teeth light one after another in the tune's order
  function mbWorks(st, x0, y0, w, k, play) {
    const tx = i => x0 + w * (.14 + i * .18), tw = w * .11;
    let s = R(x0, y0 + 12 * k, w, 34 * k, 'url(#gGold)', 'rx="' + f(16 * k) + '"') + shine(x0, y0 + 12 * k, w, 16 * k, 2 * k, 8 * k, '#fff', 'opacity=".25"');
    // the pins, each wholly on the roller: near its rounded ends moved in to clear the curve
    const rr = 16 * k, ry0 = y0 + 12 * k, ry1 = y0 + 46 * k, pr = 1.5 * k, inset = y => { const d = Math.min(y - ry0, ry1 - y) - pr; return d >= rr ? 0 : rr - Math.sqrt(Math.max(0, rr * rr - (rr - d) * (rr - d))); };
    for (let i = 0; i < 28; i++) { const y = y0 + 16 * k + ((i * 7) % 26) * k, m = inset(y) + pr + k; s += C(Math.min(Math.max(x0 + w * (.06 + (i * .37) % .88), x0 + m), x0 + w - m), y, pr, '#5a3e10'); }
    s += R(x0 + 4 * k, y0 + 96 * k, w - 8 * k, 14 * k, 'url(#gSteel)') + R(x0 + 4 * k, y0 + 96 * k, w - 8 * k, 2 * k, '#fff', 'opacity=".4"') + R(x0 + 4 * k, y0 + 108 * k, w - 8 * k, 2 * k, '#000', 'opacity=".35"') + [.06, .94].map(p => C(x0 + w * p, y0 + 103 * k, 2.6 * k, '#5a626c') + Ln(x0 + w * p - 1.8 * k, y0 + 103 * k, x0 + w * p + 1.8 * k, y0 + 103 * k, '#2a3038', .8 * k)).join('');   // the comb's plate, screwed down at its ends
    for (let i = 0; i < 5; i++) {
      // a tooth cut from the one steel plate: wide at its root, tapering to a thin tip that touches the cylinder's pins
      const tip = tw * .32, root = tw * .78, y1 = y0 + 46 * k, y2 = y0 + 98 * k, tooth = `M${f(tx(i) - root / 2)} ${f(y2)}L${f(tx(i) - tip / 2)} ${f(y1)}h${f(tip)}L${f(tx(i) + root / 2)} ${f(y2)}z`;
      // played, it is plucked by a pin: its tip lights and the tooth springs, each time it plays (the same times as the tune)
      const at = play ? st.L.tune.flatMap((n, j) => n - 1 === i ? [0, 5].map(pass => (.8 + j * .8 + pass).toFixed(1)) : []) : [];
      if (at.length) s += `<g class="twang" style="animation:${at.map(d => `twang .7s ease-out ${d}s 1 both`).join(',')}">`;
      s += P(`M${f(tx(i) - root / 2)} ${f(y2)}L${f(tx(i) - tip / 2)} ${f(y1)}h${f(tip)}L${f(tx(i) + root / 2)} ${f(y2)}z`, 'url(#gSteel)') + P(`M${f(tx(i) - root / 2)} ${f(y2)}L${f(tx(i) - tip / 2)} ${f(y1)}h${f(tip * .4)}L${f(tx(i) - root * .1)} ${f(y2)}z`, '#fff', 'opacity=".35"')
        + P(`M${f(tx(i) - root / 2)} ${f(y2)}L${f(tx(i) - tip / 2)} ${f(y1)}h${f(tip)}L${f(tx(i) + root / 2)} ${f(y2)}z`, 'none', `stroke="#2a3038" stroke-width="${f(.8 * k)}"`);
      if (at.length) s += at.map(d => `<g class="pluck" style="animation-delay:${d}s">` + P(tooth, '#ffe680', 'opacity=".8"') + P(tooth, 'none', `stroke="#fff6c8" stroke-width="${f(.8 * k)}"`) + glow(tx(i), y1, 14 * k, 'Warm', 1) + '</g>').join('') + '</g>';
      s += R(tx(i) - tw * .8, y0 + 112 * k, tw * 1.6, 20 * k, 'url(#gBrassBody)', 'rx="' + f(3 * k) + '"') + T(tx(i), y0 + 122.5 * k, 13 * k, '#3a2410', i + 1, 'font-family="Georgia,serif" font-weight="700"');
    }
    if (play) {
      // each plucked tooth flashes gold in turn, twice over; with reduced motion they don't, and the order is written on the glass instead
      s += '<g class="tuneNum">' + R(x0 + w * .08, y0 - 4 * k, w * .84, 14 * k, '#140c08', 'rx="' + f(4 * k) + '" opacity=".85"') + T(x0 + w / 2, y0 + 3 * k, 9 * k, '#ffd84a', 'THE TUNE: ' + st.L.tune.join(' \u00b7 '), 'font-weight="700" letter-spacing="1"') + '</g>';
    }
    return s;
  }
  const mbKey = (x, y, k, n, down) => R(x - 18 * k, y + (down ? 5 : 0) * k, 36 * k, 80 * k, down ? '#d8ccb0' : '#f4ecd8', 'rx="' + f(6 * k) + '"') + R(x - 18 * k, y + (down ? 5 : 0) * k, 36 * k, 6 * k, '#fff', 'opacity=".5" rx="' + f(3 * k) + '"')
    + T(x, y + (62 + (down ? 5 : 0)) * k, 15 * k, '#6a5a40', n, 'font-family="Georgia,serif" font-weight="700"');
  const musicbox = {
    front(st) {
      let s = R(86, 244, 188, 132, 'url(#gBrassBody)', 'rx="8"') + R(96, 254, 168, 112, '#140c08', 'rx="4"') + mbWorks(st, 104, 250, 152, .78, false)
        + R(96, 254, 168, 112, 'url(#gGlass)', 'rx="4" opacity=".7"') + P('M104 264l30-6M104 276l50-12', 'none', 'stroke="#fff" stroke-opacity=".2" stroke-width="2"');
      s += R(150, 396, 60, 60, 'url(#gBrassBody)', 'rx="10"') + R(150, 396, 60, 60, 'none', 'rx="10" stroke="#5a3e10" stroke-width="1.5"')
        // a note of music engraved round a real keyhole, sized to the note key's bit
        + engrave('M157 446a5 4 -20 1 1 -0.1 0M162 444V408c6 3 9 6 8 12', 1.5) + keyhole(180, 426);
      return mbScene(st, s);
    },
    right(st) {
      const slid = done(st, 'slide');
      let s = R(94, 250, 172, 6, 'url(#gGold)', 'rx="2"') + R(94, 342, 172, 6, 'url(#gGold)', 'rx="2"');
      if (slid) s += hollow(98, 256, 150, 86, 74, { back: '#3a2012', side: '#5a3418', floor: '#7a4a24' }) + (done(st, 'mbStem') ? '' : shadow(180, 331, 34, 3, .55) + item('mbStem', 176, 308, 1.5, 35))
        + R(244, 256, 18, 86, 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + R(244, 256, 18, 86, '#000', 'opacity=".3"');
      else s += '<g data-mv="panel">' + R(98, 256, 164, 86, 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + R(98, 256, 164, 86, '#000', 'opacity=".15"') + [130, 160, 190, 220].map(x => Ln(x, 266, x, 332, '#1a0c04', 1.2, 'stroke-opacity=".35"')).join('') + '</g>';
      s += R(262, 252, 4, 94, '#05040a');
      s += shadow(182, 444, 30, 4, .5) + C(...HOLE.musicbox.wind.at, 28, 'url(#gBrassRim)') + C(...HOLE.musicbox.wind.at, 20, 'url(#gBrassBody)') + R(HOLE.musicbox.wind.at[0] - 7, HOLE.musicbox.wind.at[1] - 7, 14, 14, '#05040a', 'rx="1"');
      if (done(st, 'wind')) s += R(HOLE.musicbox.wind.at[0] - 6, HOLE.musicbox.wind.at[1] - 6, 12, 12, 'url(#gGold)', 'rx="1"') + seat('mbWings', HOLE.musicbox.wind.at, HOLE.musicbox.wind.s);   // the stem filling the hole, the bow on it, its hub over the hole
      return mbScene(st, s);
    },
    back(st) {
      const open = done(st, 'flap');
      let s = '<g fill="none" stroke="#e8d8b0" stroke-opacity=".7" stroke-width="2.2">' + // a lyre: a rounded sound box, two horns rising from it and curling out at their tips, a yoke across them, four strings
        P('M160 280q20 14 40 0', 'none') + P('M163 281c-16-8-18-26-6-34c6-4 2-12-8-9M197 281c16-8 18-26 6-34c6-4-2-12 8-9', 'none') + Ln(153, 251, 207, 251, '#e8d8b0', 2.6)
        + [172, 177.3, 182.7, 188].map(x => Ln(x, 252, x, 286, '#e8d8b0', 1)).join('') + '</g>';
      if (open) s += hollow(116, 296, 128, 92, 74, { back: '#3a2012', side: '#5a3418', floor: '#7a4a24' }) + (done(st, 'mbWings') ? '' : shadow(186, 377, 34, 3, .55) + item('mbWings', 184, 356, 1.5))
        + '<g data-mv="flapOpen">' + P('M116 388h128l6 46H110z', 'url(#gWoodLt)', 'filter="url(#fWoodV)"') + P('M116 388h128l6 46H110z', '#000', 'opacity=".25"') + C(180, 428, 3.4, 'url(#gGold)') + '</g>';
      else s += '<g data-mv="flap">' + R(116, 296, 128, 92, 'url(#gWoodLt)', 'rx="4" filter="url(#fWoodV)"') + R(116, 296, 128, 92, 'none', 'rx="4" stroke="#1a0c04" stroke-opacity=".5" stroke-width="2"') + C(180, 304, 4, 'url(#gGold)') + '</g>'
        + R(124, 384, 14, 6, 'url(#gGold)') + R(222, 384, 14, 6, 'url(#gGold)');
      return mbScene(st, s);
    },
    left(st) {
      const pz = lockOf(st, 'keys').pz, solved = done(st, 'keys'), v = st.run.pz.keys?.v || [];
      let s = R(56, 256, 248, 116, 'url(#gBrassBody)', 'rx="10"') + R(56, 256, 248, 116, 'none', 'rx="10" stroke="#5a3e10" stroke-width="2"');
      pz.keys.forEach((k, i) => { s += mbKey(84 + i * 48, 270, 1, i + 1, solved || v.includes(k)); });
      if (solved) s += hollow(128, 392, 104, 60, 56, { back: '#3a2012', side: '#5a3418', floor: '#7a4a24' }) + (done(st, 'noteKey') ? '' : shadow(184, 444, 24, 2.4, .55) + item('noteKey', 184, 424, 1.1)) + P('M128 392l-18 -4v68l18-4z', 'url(#gWoodLt)', 'filter="url(#fWoodV)"');
      else s += R(128, 392, 104, 60, 'none', 'rx="4" stroke="#1a0c04" stroke-opacity=".55" stroke-width="2"');
      return mbScene(st, s);
    },
    comb(st) {
      let s = R(0, 0, W, H, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(0, 0, W, H, '#1a0c04', 'opacity=".45"');
      s += dkHung(14, 150, 332, 360, 18, .4) + R(14, 150, 332, 360, 'url(#gBrassBody)', 'rx="18"') + R(30, 166, 300, 328, '#140c08', 'rx="8"') + mbWorks(st, 44, 186, 272, 2.2, true)
        + R(30, 166, 300, 328, 'url(#gGlass)', 'rx="8" opacity=".35"');
      return s + glow(-30, 120, 420, 'Candle', .6) + vignette(.85);
    },
    keys(st) {
      const pz = lockOf(st, 'keys').pz, solved = done(st, 'keys'), v = (st.pz && st.pz.v) || [];
      let s = R(0, 0, W, H, 'url(#gWood)', 'filter="url(#fWoodV)"') + R(0, 0, W, H, '#1a0c04', 'opacity=".4"');
      s += dkHung(16, 190, 328, 330, 20, .4) + R(16, 190, 328, 330, 'url(#gBrassBody)', 'rx="20"') + R(16, 190, 328, 330, '#000', 'rx="20" filter="url(#fGrain)" opacity=".5"');
      s += progress(pz.answer.length, solved ? pz.answer.length : v.length, solved, 180, 222);
      pz.keys.forEach((k, i) => { const x = 60 + i * 60;
        s += '<g data-pz="' + k + '" class="pzk" role="button" aria-label="Key ' + (i + 1) + '">' + R(x - 25, 250, 50, 240, '#2a1a04', 'rx="8"') + mbKey(x, 256, 1.25, i + 1, solved || v.includes(k)) + R(x - 28, 246, 56, 250, 'transparent') + '</g>'; });
      return s + glow(-30, 120, 420, 'Candle', .6) + vignette(.85);
    },
  };

  // ------------------------------------------------------------------ THE DARKROOM
  // black walls, three trays, an enlarger. Pitch dark till the red safelight is in; then the whole room is seen in its red light:
  // the picture is drawn as in white light and the red light multiplies over it, so bright red ink vanishes into the paper
  const drRoom = () => room({ wall: 'url(#gDarkWall)', paper: '', floorY: 500, beams: false }) + R(0, 0, W, H, '#000', 'opacity=".12" filter="url(#fGrain)"');
  // a safelight is pure red: only the red in each colour comes back, so paper and anything full red (the scribble) look alike
  const drRed = st => done(st, 'bulb') ? R(0, 0, W, H, '#ff0000', 'style="mix-blend-mode:multiply" pointer-events="none"') + R(0, 0, W, H, '#000', 'opacity=".22" pointer-events="none"') + glow(292, 156, 300, 'Red', .3) : '';
  // the note's four pale numbers, and the bright scribble over them that only white light shows
  // (the highlighter is see-through: in white light its bright zigzags drown the pencil; in red light they are as pale as the paper and
  // the pencil stands out dark, so then the numbers are drawn over it)
  function drNote(code, x, y, k, red) {
    // the numbers in blue pencil, which has no red in it: dark under a red light
    const nums = T(x, y, 58 * k, '#2f6fc0', code.split('').join(' '), 'font-family="Georgia,serif" font-weight="700" letter-spacing="' + f(4 * k) + '"');
    let s = red ? '' : nums;
    // over them, close zigzags in warm highlighter: full of red, so under red light the same as the paper, and gone
    const cols = ['#ff9f6a', '#ff8fb0', '#ffd25a', '#ff7a5a'];
    for (let i = 0; i < 9; i++) { const yy = y - 40 * k + i * 9 * k;
      let d = 'M' + f(x - 124 * k) + ' ' + f(yy);
      for (let j = 0; j < 12; j++) d += 'l' + f(10 * k) + ' ' + f((j % 2 ? 1 : -1) * 9 * k) + 'l' + f(10.6 * k) + ' ' + f((j % 2 ? -1 : 1) * 9 * k);
      s += P(d, 'none', 'stroke="' + cols[i % 4] + '" stroke-width="' + f(7.5 * k) + '" stroke-linecap="round" stroke-linejoin="round"'); }
    return s + (red ? nums : '');
  }

  // the photo in the tray: this door in grey, its frame, and a key lying on top of the frame at its right end
  const drPhoto = (x, y, w, h) => R(x, y, w, h, '#d8d4cc') + R(x + w * .2, y + h * .2, w * .6, h * .76, '#5a5650') + R(x + w * .14, y + h * .14, w * .72, h * .07, '#3a3632')
    + R(x + w * .28, y + h * .3, w * .44, h * .2, 'none', 'stroke="#46423c" stroke-width="2"') + C(x + w * .62, y + h * .62, w * .02, '#2a2622')
    + '<g transform="translate(' + f(x + w * .74) + ' ' + f(y + h * .115) + ') rotate(-8)">' + C(-w * .05, 0, w * .025, 'none', 'stroke="#1a1816" stroke-width="2.4"') + R(-w * .025, -w * .008, w * .07, w * .016, '#1a1816') + '</g>'
    + C(x + w * .74, y + h * .14, w * .09, 'none', 'stroke="#fff" stroke-width="2" stroke-dasharray="3 3" opacity=".7"');
  const drTray = (x, y, w, lab, fill) => P('M' + (x + 6) + ' ' + y + 'h' + (w - 12) + 'l6 34H' + x + 'z', '#e8e4dc') + P('M' + (x + 12) + ' ' + (y + 4) + 'h' + (w - 24) + 'l4 24H' + (x + 8) + 'z', fill || '#bab6ae')
    + R(x, y + 34, w, 8, '#c8c4bc') + R(x + w / 2 - 19, y + 33, 38, 11, '#fff', 'rx="2"') + T(x + w / 2, y + 38.5, 9, '#000', lab, 'font-weight="800" letter-spacing="1"');
  const drOutside = () => '<clipPath id="litDrDoor"><rect x="116" y="124" width="128" height="380"/></clipPath><g clip-path="url(#litDrDoor)">'
    + R(116, 124, 128, 380, '#d8cfb8') + R(116, 124, 128, 380, '#000', 'filter="url(#fGrain)" opacity=".3"') + P('M116 420h128v84H116z', '#8a7050') + R(150, 170, 60, 80, '#3a3028') + R(154, 174, 52, 72, '#f4ecd8') + glow(180, 130, 160, 'Warm', .9) + '</g>'
    + R(110, 496, 140, 10, '#5a5650') + P('M116 504H244L272 600H88z', '#ffe8a8', 'opacity=".08" style="mix-blend-mode:screen" pointer-events="none"');

  const darkroom = {
    sink(st) {
      const open = done(st, 'cabinet');
      let s = drRoom();
      // a drying line with pegs, nothing on it yet
      s += Ln(24, 140, 158, 140, '#8a8070', 1.4) + [46, 80, 114, 146].map(x => R(x - 2, 135, 4, 13, '#c8b090', 'rx="1"')).join('') + C(24, 140, 3, '#5a5650') + C(158, 140, 3, '#5a5650');   // short of the cabinet door's swing
      // the chemicals cabinet: shut, a keypad on its door; open, its shelf of brown bottles
      s += dkHung(200, 128, 128, 142) + R(200, 128, 128, 142, 'url(#gGrey)', 'rx="4"') + R(200, 128, 128, 142, '#000', 'rx="4" filter="url(#fGrain)"');
      if (open) s += R(206, 134, 116, 130, '#1a1c20') + R(206, 196, 116, 4, '#5a5e64') + [230, 262, 296].map(x => shadow(x, 196, 12, 1.6, .6)).join('') + (done(st, 'developer') ? '' : item('developer', 230, 178, .85, 10)) + [262, 296].map((x, i) => item('developer', x, 178, .85, 10).replace('>DEV<', i ? '>FIX<' : '>STOP<')).join('')
        + P('M200 128l-26 8v130l26 4z', 'url(#gGrey)');
      else s += T(244, 146, 8, '#1a1c20', 'CHEMICALS', 'font-weight="700" letter-spacing="1.5"') + R(286, 176, 30, 44, '#1a1c20', 'rx="3"') + [...Array(9)].map((_, i) => R(290 + (i % 3) * 8.4, 182 + Math.floor(i / 3) * 11, 6, 7, '#8a9098', 'rx="1"')).join('') + C(210, 200, 3, '#c0c6cc');
      // the counter, the three trays on it, the cupboards under it
      s += R(0, 300, W, 8, '#3a3e44') + R(0, 352, W, 12, '#4a4e56') + R(0, 363, W, 3, '#0008') + R(12, 366, 336, 134, '#2a2622') + [92, 180, 268].map(x => Ln(x, 372, x, 494, '#000', 1.6, 'stroke-opacity=".5"')).join('');
      const tr1 = done(st, 'develop') ? '#c8b478' : done(st, 'pour') ? '#b89a58' : '';
      s += drTray(30, 312, 104, 'DEV', tr1) + drTray(142, 312, 90, 'STOP', '#a8b4b8') + drTray(238, 312, 94, 'FIX', '#a8b4b8');
      // poured: a dark pool to the brim with light glancing off it; dry, the bare pale plastic
      if (done(st, 'pour')) s += '<g data-mv="pool">' + P('M40 316h84l4 24H36z', '#2a1a0c', 'opacity=".85"') + P('M48 321c12-2 24 2 36 0M56 330c10-2 22 2 34 0', 'none', 'stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".75"') + E(100, 324, 12, 2, '#fff', 'opacity=".55"') + '</g>';
      if (done(st, 'develop')) s += '<g data-mv="sheet">' + P('M52 318h60l3 20H49z', '#f4f0e6', 'opacity=".9"') + '</g>';
      return s + drRed(st) + vignette();
    },
    cabinet(st) {
      const open = done(st, 'cabinet');
      let s = R(0, 0, W, H, 'url(#gDarkWall)') + R(0, 0, W, H, '#000', 'opacity=".3"');
      s += dkHung(40, 84, 280, 476, 14, .45) + R(40, 84, 280, 476, 'url(#gGrey)', 'rx="14"') + R(40, 84, 280, 476, '#000', 'rx="14" filter="url(#fGrain)"');
      s += R(80, 116, 200, 74, '#140a08', 'rx="10" data-read') + readout(180, 153, 40, '#ff6a4a', open ? st.L.code : st.pz.v, st.L.code, '', 2);
      s += pad(118, 236, { gap: 62, size: 48, face: 'url(#gSteel)', rim: '#3a3e44', ink: '#1a1e22', ok: '#0a2a0a', clear: '#000' }) + C(180, 516, 6, open ? '#4dff88' : '#5a1a1a') + (open ? glow(180, 516, 24, 'Green', .9) : '');
      return s + drRed(st) + vignette(.9);
    },
    tray(st) {
      let s = R(0, 0, W, H, '#3a3e44') + R(0, 0, W, H, '#000', 'opacity=".3" filter="url(#fGrain)"');
      s += shadow(180, 520, 170, 14, .6) + R(24, 150, 312, 360, '#e8e4dc', 'rx="10"') + R(40, 166, 280, 328, '#b89a58', 'rx="6"') + R(40, 166, 280, 328, '#fff', 'rx="6" opacity=".08"');
      s += R(70, 200, 220, 260, '#f4f0e6') + '<g class="develop">' + drPhoto(70, 200, 220, 260) + '</g>' + R(70, 200, 220, 260, 'none', 'stroke="#fff" stroke-opacity=".5" stroke-width="1.5"');
      s += [[100, 180], [260, 480], [60, 470]].map(([x, y]) => E(x, y, 24, 5, 'none', 'stroke="#fff" stroke-opacity=".15" stroke-width="1.5"')).join('') + R(150, 490, 60, 20, '#fff', 'rx="3"') + T(180, 500, 14, '#000', 'DEV', 'font-weight="800" letter-spacing="2"');
      return s + drRed(st) + vignette(.85);
    },
    bench(st) {
      let s = drRoom();
      // the shelf, and on it the safelight's box
      s += R(20, 254, 124, 8, 'url(#gWoodLt)') + R(20, 261, 124, 3, '#0007') + dkHung(36, 196, 80, 58, 2, .3)
        + R(36, 196, 80, 58, done(st, 'redBulb') ? '#8a6a20' : '#d8a428', 'rx="2"') + R(36, 196, 80, 14, '#1a1408') + T(76, 203, 7, '#ffd84a', 'SAFELIGHT', 'font-weight="700" letter-spacing="1"');
      if (!done(st, 'redBulb')) s += item('redBulb', 76, 230, .9);
      else s += P('M36 196l12-22h56l12 22z', '#b08a24');
      // the darkroom timer on the wall
      s += dkHung(266, 200, 66, 66, 33) + C(299, 233, 33, '#1a1c20') + C(299, 233, 27, '#e8e4dc') + T(299, 251, 6, '#3a3632', 'TIMER', 'font-weight="700" letter-spacing="1"') + Ln(299, 233, 299, 212, '#c8302a', 2) + C(299, 233, 2.4, '#1a1c20');
      // the enlarger: a lamp housing on an arm up its column, bellows, a lens over the easel; the paper on the easel under it
      s += R(0, 410, W, 14, 'url(#gWoodLt)', 'filter="url(#fWood)"') + R(0, 423, W, 3, '#0008') + R(14, 426, 332, 74, '#2a2622') + Ln(180, 432, 180, 494, '#000', 1.6, 'stroke-opacity=".5"');
      s += shadow(190, 412, 76, 5) + R(118, 396, 150, 14, '#3a3e44', 'rx="2"') + R(228, 136, 10, 262, 'url(#gSteel)') + R(196, 170, 40, 12, '#3a3e44')
        + R(158, 150, 64, 56, '#2a2e34', 'rx="6"') + R(162, 154, 56, 10, '#4a4e56', 'rx="3"') + P('M166 206h48l-6 46h-36z', '#1a1c20') + [216, 228, 240].map(y => Ln(170, y, 210, y, '#3a3e44', 1.4)).join('')
        + R(176, 252, 28, 20, '#3a3e44', 'rx="3"') + E(190, 274, 12, 4, '#2a3a5a');
      s += R(132, 366, 112, 34, '#5a5e64', 'rx="2"') + P('M136 366h104l4 14H132z', '#6a6e74') + R(132, 380, 112, 2, '#000', 'opacity=".3"');   // the baseboard: its top, then its front edge
      // the exposed sheet, sealed back in its black packet under the lens: white light must not reach it
      if (!done(st, 'print')) s += P('M146 368h84l4 10H142z', '#000', 'opacity=".4" transform="translate(0 1.5)"') + P('M146 367h84l4 10H142z', '#16161c') + P('M146 367h84l4 10H142z', 'none', 'stroke="#4a4a56" stroke-width=".8"') + P('M146 367l42 5 42-5', 'none', 'stroke="#3a3a44" stroke-width="1"') + R(142, 377, 92, 2.4, '#08080c') + P('M166 371.2h28l.8 4.4h-29.6z', '#e8e0cc') + T(180, 373.5, 3.6, '#c8402a', 'PHOTO', 'font-weight="700" letter-spacing=".6"');   // lying flat on it
      return s + drRed(st) + vignette();
    },
    door(st) {
      const out = done(st, 'out'), red = done(st, 'bulb');
      let s = drRoom();
      // the note pinned by the door, small: its numbers under bright scribble
      s += dkHung(30, 218, 72, 96, 2, .35) + '<g transform="rotate(-3 66 266)">' + R(30, 218, 72, 96, '#f4f0e6') + drNote(st.L.code, 66, 266, .27, red) + '</g>' + C(66, 222, 2.4, '#c8302a');
      // the safelight lamp by the door: an empty socket, or the red bulb glowing in it
      s += dkHung(276, 128, 32, 18, 3, .3) + R(276, 128, 32, 14, '#3a3e44', 'rx="3"') + R(HOLE.darkroom.bulb.at[0] - 6, HOLE.darkroom.bulb.at[1] - 14, 12, 14, '#8a9098');
      if (red) s += seat('redBulb', HOLE.darkroom.bulb.at, HOLE.darkroom.bulb.s, HOLE.darkroom.bulb.rot) + glow(292, 166, 70, 'Red', 1);
      // the doorway, its frame thick across the top; the door
      s += R(104, 104, 152, 18, '#2a2622') + R(104, 104, 152, 3, '#4a4640') + R(108, 116, 144, 388, '#14100c');
      if (out) s += drOutside();
      else s += '<g>' + R(116, 124, 128, 380, '#2e2a26') + R(116, 124, 128, 380, '#000', 'filter="url(#fGrain)" opacity=".5"') + R(136, 194, 88, 32, '#fff', 'rx="2"') + T(180, 210.5, 12, '#000', 'KEEP SHUT', 'font-weight="800" letter-spacing="1"')
        + R(132, 396, 96, 92, 'none', 'stroke="#000" stroke-opacity=".5" stroke-width="2"') + shadow(212, 372, 22, 4, .4) + R(190, 300, 40, 74, '#8a9098', 'rx="5"') + R(190, 300, 40, 74, 'none', 'rx="5" stroke="#4a5058"') + C(210, 340, 4.4, '#1a1c20') + P('M207.6 341h4.8l1.6 12h-8z', '#1a1c20')
          // the lever handle, by the latch edge, above its keyhole
          + shadow(200, 320, 14, 2, .5) + P('M210 312l-24 3.4v5.2l24-1.6z', '#b8bec6') + P('M210 312l-24 3.4', 'none', 'stroke="#fff" stroke-opacity=".5"') + C(210, 316, 6, '#c8ced6', 'stroke="#4a5058" stroke-width="1"') + '</g>';
      return s + drRed(st) + vignette();
    },
    note(st) {
      let s = R(0, 0, W, H, 'url(#gDarkWall)') + R(0, 0, W, H, '#000', 'opacity=".25"');
      s += '<g transform="rotate(-2 180 330)">' + shadow(186, 476, 140, 10, .6) + R(40, 190, 280, 280, '#f4f0e6', 'rx="2"') + R(40, 190, 280, 280, '#000', 'rx="2" filter="url(#fGrain)" opacity=".25"')
        + drNote(st.L.code, 180, 330, 1, done(st, 'bulb')) + '</g>' + C(180, 198, 5, '#c8302a');
      return s + drRed(st) + vignette(.85);
    },
  };

  const ALL = { inn, moonbox: box, lampshop: shop, train, compass: chest, theatre, attic, hive, post, clocks, starbox, lighthouse, observatory, musicbox, darkroom };
  // the picture of a view; a missing view draws a plain dark wall, so a typo never breaks the screen
  function view(L, id, st) {
    const fn = ALL[L.id] && ALL[L.id][id];
    if (!fn) return R(0, 0, W, H, '#111');
    let s = fn({ ...st, L, v: id });
    // the main screen's picture of the inn hangs low (its window clear of the words): the ceiling and its beams go on above it
    if (st.thumb && st.tid === 'rooms') s += R(0, -200, W, 200.5, '#2a2130') + [-20, 120, 260].map(x => P(`M${x} 0.5h44l14 -200.5h-72z`, '#3a2010')).join('') + '<radialGradient id="gVigUp" gradientUnits="userSpaceOnUse" cx="180" cy="320" r="460.8" gradientTransform="translate(180 320) scale(.5625 1) translate(-180 -320)"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>' + R(0, -200, W, 200.5, 'url(#gVigUp)');
    const side = L.walls.indexOf(id), b3 = side >= 0 && box3d(L);
    if (b3) { const sp = boxSplit(s); if (sp) s = (!st.live && st.tid === 'boxes' ? '<g class="cardRoom" transform="translate(0 -132)">' + R(-40, 630, 440, 140, '#6a1a3a') + runOn(sp.under, st) + '</g>' : runOn(sp.under, st)) + '<!--box-->' + (st.live ? '' : (st.tid === 'boxes' ? '<g class="cardBox" transform="translate(180 204) scale(.81) translate(-180 -320)">' : '') + Box3D.flat(box3full(L, st), { ...st, L }, Box3D.rest(side), st.thumb ? `bxt${st.tid || ''}_` : 'bxs') + (st.tid === 'boxes' ? '</g>' : ''))   /* the home card: the box alone smaller and higher, its room still covering the card */ + (st.thumb ? sp.over : sp.over.replace('<rect x="0" y="0" width="360" height="640" fill="url(#gVig)"', '<rect x="-1080" y="0" width="2520" height="640" fill="url(#gVigW)"') + R(-1080, 556, 2520, 84, 'url(#gFootFade)', 'pointer-events="none"') + R(-1080, 639.5, 2520, 640, '#000', 'pointer-events="none"')); }
    // a box lets you out through a little door in its face: the piece around the keyhole, cut from the box's own picture,
    // swings open on its left hinge with the key still turned in it, and warm light shows inside
    const o = L.type === 'boxes' && !b3 && L.steps.find(x => x.id === 'out'), sp = o && Engine.spot(L, o.spot);
    if (sp && sp.view === id && !st.run.done.out && !st.thumb && (o.needs || []).every(n => st.run.done[n])) {
      // the seam of the little door, faint, so it is there before it opens
      const [dx, dy, dw, dh] = exitDoor(L);
      s += R(dx + .75, dy + .75, dw - 1.5, dh - 1.5, 'none', 'stroke="#1a0e04" stroke-opacity=".4" stroke-width="1.5" rx="3"') + Ln(dx + 2, dy + 2, dx + dw - 2, dy + 2, '#fff', 1, 'stroke-opacity=".12"');
    }
    if (sp && sp.view === id && st.run.done.out) {
      const cx = sp.hit[0] + sp.hit[2] / 2, cy = sp.hit[1] + sp.hit[3] / 2, [dx, dy, dw, dh] = exitDoor(L), d = { x: dx, y: dy, w: dw, h: dh };
      s += R(d.x - 2, d.y - 2, d.w + 4, d.h + 4, '#1a0e04', 'rx="3"') + R(d.x, d.y, d.w, d.h, '#2a1606') + glow(cx, cy, 80, 'Warm', 1) + glow(cx, cy, 40, 'Candle', .9);
    }
    return s;
  }
  // the way out of each level, in its own view's units: [x, y, w, h, the side it opens to]. A box's little door is cut
  // just round its lock. The exit uncovers the open way from the side away from that one, as the door swings or slides.
  // [x, y, w, h, how it moves, how far, round top]: swing = the angle it stops at (less than 0: away from you), slide = how far left,
  // lift = the angle a hatch stops at, still showing its top. The door that moves is the shut door's own picture (leaf())
  const EXIT = { inn: [122, 116, 126, 354, 'swing', 64], lampshop: [SHOP_DOOR.x, SHOP_DOOR.y, SHOP_DOOR.w, SHOP_DOOR.h, 'swing', 62], train: [94, 126, 172, 340, 'slide', 122],
    theatre: [112, 132, 136, 338, 'swing', -74], attic: [112, 500, 136, 42, 'lift', 70], post: [116, 128, 128, 372, 'swing', 62], clocks: [116, 124, 128, 380, 'swing', 64],
    lighthouse: [122, 134, 124, 360, 'swing', 66, 62],
    observatory: [116, 124, 128, 380, 'swing', 64],
    darkroom: [116, 124, 128, 380, 'swing', 64],
    // the hive's little door is the dark panel the honey plate slid off, up to the plate's end still showing
    hive: [130, 270, 88, 100, 'swing', 66] };
  function exitDoor(L) {
    if (EXIT[L.id]) return EXIT[L.id];
    const o = L.steps.find(x => x.id === 'out'), h = Engine.spot(L, o.spot).hit;
    return [h[0] - 14, h[1] - 12, h[2] + 28, h[3] + 24, 'swing', 66];
  }
  // the key turned in the shut lock, the moment before the way opens (where the open drawings put it on the leaf)
  const KEYAT = { moonbox: [180, 404], compass: [180, 392], hive: [180, 328], musicbox: [180, 426], inn: [226, 335], lampshop: [187.5, 350], train: [239.5, 318], post: [223.5, 328], clocks: [179.5, 358], observatory: [210, 348], darkroom: [210, 348] };
  // a thing hooked on rather than turned in a lock: where it hangs, and its scale (the attic's ring, on the hatch's staple)
  const HOOKAT = { attic: [180, 531, .5] };
  // where the thing that lets you out comes to rest, in the view's units: [x, y, size, angle]. A key ends where and as exitKey
  // draws it: it lands lined up with the slot, as it hangs, at 1/0.8 of the size; it turns a quarter and back
  function exitAt(L) {
    const h = HOOKAT[L.id]; if (h) return [h[0], h[1], 48 * h[2], 0];   // upright, as the open hatch draws it: the room takes it over at once
    const o = L.steps.find(x => x.id === 'out'), p = keyPoint(L); if (!o || !o.item || o.act || !p) return null;
    return [p[0], p[1], 48 * keyScale(L, Engine.spot(L, o.spot)) / .8, keyHang(o.item)];
  }
  function keyPoint(L) {
    if (KEYAT[L.id]) return KEYAT[L.id]; if (L.type !== 'boxes') return null;
    const o = L.steps.find(x => x.id === 'out'), h = Engine.spot(L, o.spot).hit; return [h[0] + h[2] / 2, h[1] + h[3] / 2];
  }
  function exitKey(L) {
    const o = L.steps.find(x => x.id === 'out'); if (!o || !o.item) return '';
    if (o.act) return HOOKAT[L.id] ? item(o.item, ...HOOKAT[L.id]) : '';
    const p = keyPoint(L); return p ? keyIn(L, ...p) : '';
  }
  // the open way's door: the shut picture of its view (its key turned in its lock), for the app to cut to the doorway and set
  // at its angle over the open picture. The door you see open is the one you saw shut, lock, key, glass and all
  function leaf(L, id, st) {
    const o = L.steps.find(x => x.id === 'out'), sp = o && st.run.done.out && !st.thumb && !box3d(L) && Engine.spot(L, o.spot);
    if (!sp || sp.view !== id) return '';
    // a hatch that lifts shows its underside once past upright (js/app.js poseLeaf): boards, two battens across them, nail heads
    const [ex, ey, ew, eh, how] = exitDoor(L), under = how !== 'lift' ? '' : `<g class="under" style="opacity:0">` + R(ex, ey, ew, eh, '#5a3a1e') + R(ex, ey, ew, eh, '#000', 'filter="url(#fGrain)" opacity=".35"')
      + [1, 2, 3].map(i => Ln(ex + i * ew / 4, ey, ex + i * ew / 4, ey + eh, '#1a0c04', 1.4, 'stroke-opacity=".7"')).join('')
      + [.22, .68].map(f => R(ex + 4, ey + eh * f, ew - 8, eh * .16, '#6a4626') + R(ex + 4, ey + eh * f + eh * .16 - 1.4, ew - 8, 1.4, '#000', 'opacity=".45"') + [.1, .5, .9].map(g => C(ex + 4 + (ew - 8) * g, ey + eh * (f + .08), 1.3, '#2a2e34')).join('')).join('')
      + R(ex, ey, ew, eh, '#000', 'opacity=".25"') + '</g>';
    const lit = L.redLight && st.run.done[L.redLight];   // the key in the red light too, as the door it is in
    return view(L, id, { ...st, leaf: true, run: { ...st.run, done: { ...st.run.done, out: false } } }) + (lit ? '<g filter="url(#fRedLit)">' + exitKey(L) + '</g>' : exitKey(L)) + under;
  }
  // ------------------------------------------------------------------ A BOX IN 3D (js/box3d.js)
  // A puzzle box turns on its table in 3D. Its four faces are the walls' own pictures (the part between <!--box--> and
  // <!--/box-->, seen through the face's rectangle), so every face, and all that is on it, is the one you tap at rest.
  // What only shows as it turns comes from here: the lid as a slab with its edges, the inside under an open lid, the feet.
  const LW3 = 270, LD3 = 270;   // the lid: the box's 260 square, over 5 all round
  const lid3 = ({ paint, fx = '', inlay = '#d6a94a', motif = '' }) => R(0, 0, LW3, LD3, paint, fx) + R(0, 0, LW3, LD3, '#000', 'filter="url(#fGrain)" opacity=".5"')
    + R(16, 16, LW3 - 32, LD3 - 32, 'none', `rx="3" stroke="${inlay}" stroke-opacity=".6" stroke-width="2.4"`) + R(24, 24, LW3 - 48, LD3 - 48, 'none', `rx="2" stroke="${inlay}" stroke-opacity=".25" stroke-width="1"`)
    + motif + R(0, 0, LW3, LD3, 'url(#bxShadeL)', 'opacity=".6"') + R(0, LD3 - 3, LW3, 3, '#fff', 'opacity=".18"');
  const edge3 = (paint, trim = 'url(#gGold)', fx = '') => R(0, 0, LW3, 12, paint, fx) + R(0, 0, LW3, 12, '#000', 'opacity=".25"') + R(0, 0, LW3, 1.6, '#fff', 'opacity=".3"') + R(0, 8, LW3, 2, trim) + R(0, 10.6, LW3, 1.4, '#000', 'opacity=".5"');
  // what lies on the floor (on): in the box's floor units, 260 square, its back at the top
  const in3 = (floor, wall, on = () => '', fx = '', lit) => ({ inside: st => R(0, 0, 260, 260, floor, fx) + R(0, 0, 260, 260, '#000', 'opacity=".35"') + R(0, 0, 260, 40, '#000', 'opacity=".4"') + on(st),
    innerWall: (i, st) => R(0, 0, 260, 40, wall) + R(0, 0, 260, 40, '#000', 'opacity=".45"') + (lit && lit(st) ? litDef + R(0, 0, 260, 40, `url(#gWallLit${lit(st).trim()})`, 'style="mix-blend-mode:screen"') : '') + R(0, 0, 260, 2.4, 'url(#gGold)') });
  // the light from inside on an inside wall: brightest low down, by the floor it comes from
  const litDef = '<defs><linearGradient id="gWallLit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfd8ff" stop-opacity=".05"/><stop offset="1" stop-color="#e8eeff" stop-opacity=".55"/></linearGradient>'
    + '<linearGradient id="gWallLitW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd890" stop-opacity=".04"/><stop offset="1" stop-color="#ffcf7a" stop-opacity=".4"/></linearGradient></defs>';
  // feet: brass plates bent round the corners down to the table (floor: how far below the box's middle it is)
  const plates3 = (floor, metal) => ({ floor, plate: { drop: floor - 123, metal } });
  // what the star and music boxes keep, seen down through the open lid (the floor, 260 square, its back at the top)
  const orrery = () => { let s = R(0, 0, 260, 260, '#070a1c') + C(130, 130, 128, 'url(#gGlowWhite)', 'opacity=".55" style="mix-blend-mode:screen"');
    for (let i = 0; i < 40; i++) s += C(10 + (i * 67) % 240, 10 + (i * 101) % 240, (i % 3) * .5 + .5, '#dfe6ff', 'opacity=".7"');
    for (const r of [34, 60, 86, 108]) s += E(130, 134, r, r * .9, 'none', 'stroke="#000" stroke-opacity=".5" stroke-width="3"') + E(130, 130, r, r * .9, 'none', 'stroke="url(#gGold)" stroke-width="2.4"');
    s += [[34, 40, 7, '#c8d8ff'], [60, 160, 9, '#e8b070'], [86, 250, 6, '#a8e0d0'], [108, 320, 11, '#f0d8a0']].map(([r, a, pr, c]) => { const x = 130 + r * Math.cos(a * Math.PI / 180), y = 130 + r * .9 * Math.sin(a * Math.PI / 180); return C(x + 2, y + 3, pr, '#000', 'opacity=".45"') + C(x, y, pr, c) + C(x - pr * .3, y - pr * .35, pr * .35, '#fff', 'opacity=".6"'); }).join('');
    return s + C(130, 130, 30, 'url(#gGlowWarm)', 'style="mix-blend-mode:screen"') + C(130, 130, 14, 'url(#gGold)') + C(126, 126, 5, '#fff', 'opacity=".7"'); };
  const mechanism = () => { let s = R(0, 0, 260, 260, '#140a06') + R(0, 0, 260, 260, 'url(#gVelvet)', 'opacity=".5"') + C(130, 120, 130, 'url(#gGlowWarm)', 'opacity=".7" style="mix-blend-mode:screen"');
    // the brass cylinder, its pins in rows, on its bed; the steel comb in front of it, its teeth touching the pins
    s += R(36, 70, 188, 10, '#000', 'opacity=".4"') + R(30, 84, 200, 70, '#3a2810', 'rx="4"') + R(40, 92, 180, 54, 'url(#gBrassBody)', 'rx="27"') + shine(40, 92, 180, 27, 0, 10, '#fff', 'opacity=".25"');
    for (let i = 0; i < 48; i++) s += C(48 + (i * 37) % 164, 96 + (i * 13) % 46, 1.3, '#fff3c8');
    s += C(34, 119, 14, 'url(#gBrassRim)') + C(226, 119, 14, 'url(#gBrassRim)') + R(52, 160, 156, 26, '#8a9098') + R(52, 160, 156, 4, '#fff', 'opacity=".4"');
    for (let i = 0; i < 18; i++) s += R(54 + i * 8.6, 140, 5.6, 22, '#c8ccd2') + R(54 + i * 8.6, 140, 1.6, 22, '#fff', 'opacity=".5"');
    // the governor's fan and the spring barrel at the side
    return s + C(202, 214, 22, 'url(#gBrassRim)') + C(202, 214, 15, '#5a3e10') + [0, 60, 120].map(a => R(198, 194, 8, 40, 'url(#gGold)', `transform="rotate(${a} 202 214)"`)).join('') + C(70, 216, 26, 'url(#gBrassBody)') + C(70, 216, 6, '#3a2810'); };
  const BOX3 = {
    moonbox: () => { const A = BoxArt.moonbox, b = st => ({ done: st.run.done, shown: st.L.shown, L: st.L });
      // the frame holds the swung foot's place by the box from the start, so the box keeps its size when it turns aside
      return { reach: [[186, 158, 96], [160, 158, 152], [186, 112, 96], [160, 112, 152]], top: st => A.top(b(st)), under: st => A.under(b(st)), lidEdge: (i, st) => A.lidEdge(i, b(st)), inside: st => A.inside(b(st)), innerWall: (i, st) => A.innerWall(i, b(st)),
        lidOpen: st => done(st, 'phases') ? 1 : 0, feet: { ...A.feet, swing: st => A.feet.swing(b(st)),
          // behind the swung foot, under the corner: the cup with its hollow, the crescent in it till you take it
          extra: st => done(st, 'foot') ? [{ c: [119, 135, 119], r: 12, air: true, key: 'mbCup', svg: A.cup(b(st)) }] : [] }, defs: A.defs }; },
    // the lid: planks across, two brass straps nailed over them, and a compass rose let into the wood between them
    compass: () => ({ top: () => lid3({ paint: 'url(#gWoodLt)', fx: 'filter="url(#fWood)"', motif: [54, 108, 162, 216].map(y => R(0, y - 1, LW3, 1.8, '#140800', 'opacity=".6"')).join('')
      + C(135, 135, 40, '#3a2008', 'opacity=".35"') + C(135, 135, 44, 'none', 'stroke="#e8c890" stroke-opacity=".75" stroke-width="2.6"') + C(135, 135, 36, 'none', 'stroke="#e8c890" stroke-opacity=".4" stroke-width="1"') + [0, 45, 90, 135, 180, 225, 270, 315].map(a => P(`M135 ${a % 90 ? 113 : 101}L139 131L135 135L131 131z`, a ? '#f0d8a8' : '#d8402e', `opacity="${a ? .85 : 1}" transform="rotate(${a} 135 135)"`)).join('') + C(135, 135, 3, '#d6a94a')
      + [73, 197].map(x => R(x - 8, 0, 16, LD3, 'url(#gGold)') + R(x - 8, 0, 1.4, LD3, '#fff', 'opacity=".35"') + R(x + 6.6, 0, 1.4, LD3, '#000', 'opacity=".35"') + [20, 74, 128, 182, 236].map(y => C(x, y, 1.8, '#6a4a10') + C(x - .5, y - .5, .7, '#fff', 'opacity=".5"')).join('')).join('') }), under: () => R(0, 0, LW3, LD3, 'url(#gWood)', 'filter="url(#fWood)"') + R(0, 0, LW3, LD3, '#000', 'opacity=".3"'),
      lidEdge: () => edge3('url(#gWood)', 'url(#gGold)', 'filter="url(#fWood)"'), ...in3('#5a2a1a', 'url(#gWoodLt)', st => done(st, 'bottle') ? '' : shadow(134, 142, 40, 12, .6) + item('bottle', 132, 136, 1.6, -80), 'filter="url(#fCloth)"'), lidOpen: st => done(st, 'lidDial') ? 1 : 0 }),
    // the lid: comb carved all over, one cell in the middle deeper, a bee crawling out of it
    hive: () => ({ top: () => lid3({ paint: 'url(#gHoneyTop)', inlay: '#5a3a0a', motif: R(0, 0, LW3, LD3, 'url(#pHex)') + hex(135, 135, 42, '#7a4c0e', 'stroke="#5a3a0a" stroke-width="3.4"') + hex(135, 137, 34, '#2a1804')
      + `<g transform="translate(135 132) scale(1.25)">${BEE}</g>` }), under: () => R(0, 0, LW3, LD3, 'url(#gHoneyTop)') + R(0, 0, LW3, LD3, 'url(#pHex)', 'opacity=".6"') + R(0, 0, LW3, LD3, '#000', 'opacity=".3"'),
      lidEdge: () => edge3('url(#gHoney)', '#6a4210'), ...in3('#3a2a10', 'url(#gHoney)', st => { let s = [[34, 60], [48, 52], [48, 68], [62, 60]].map(([x, y]) => hex(x, y, 8, '#c8861a', 'stroke="#6a4210" stroke-width="1.5"')).join('')
        + (done(st, 'stem') ? '' : shadow(104, 150, 40, 8, .5) + item('stem', 100, 140, 1.5, -10)) + shadow(196, 140, 34, 8, .5) + '<g transform="rotate(4 194 112)">' + R(162, 82, 64, 60, '#efe6d0', 'rx="2"');
        ring6(194, 112, 12).forEach(([x, y], i) => { const a = Math.atan2(y - 112, x - 194) * 180 / Math.PI + 90; s += E(x, y, 5, 9.5, st.L.petals[i] ? '#e8b020' : '#d8d0e0', `stroke="#8a7a5a" stroke-width="1" transform="rotate(${a.toFixed(1)} ${f(x)} ${f(y)})"`) + Ln(194 + (x - 194) * .5, 112 + (y - 112) * .5, 194 + (x - 194) * 1.45, 112 + (y - 112) * 1.45, '#8a7a5a', .7, 'stroke-opacity=".6"'); });
        return s + C(194, 112, 5.5, '#8a5a14') + '</g>'; }, 'filter="url(#fCloth)"'), lidOpen: st => done(st, 'lidDial') ? 1 : 0 }),
    // the lid: a star chart, its stars joined in figures, inside a ring of the twelve months
    starbox: () => ({ top: () => lid3({ paint: 'url(#gStarTop)', motif: C(135, 135, 92, 'none', 'stroke="#d6a94a" stroke-opacity=".85" stroke-width="2.2"') + C(135, 135, 80, 'none', 'stroke="#d6a94a" stroke-opacity=".5" stroke-width="1.2"')
      + Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, c = Math.cos(a), sn = Math.sin(a); return Ln(135 + 80 * c, 135 + 80 * sn, 135 + 92 * c, 135 + 92 * sn, '#d6a94a', 1.2, 'stroke-opacity=".5"') + C(135 + 86 * Math.cos(a + Math.PI / 12), 135 + 86 * Math.sin(a + Math.PI / 12), 1.4, '#d6a94a', 'opacity=".7"'); }).join('')
      + [[[70, 90], [135, 70], [200, 100]], [[105, 170], [175, 180], [230, 210]], [[60, 220], [105, 170]]].map(l => P('M' + l.map(p => p.join(' ')).join('L'), 'none', 'stroke="#e8dcff" stroke-opacity=".55" stroke-width="1.4" stroke-dasharray="3 3"')).join('')
      + [[70, 90], [135, 70], [200, 100], [105, 170], [175, 180], [230, 210], [60, 220]].map(([x, y]) => Art.starPath(x, y, 7, 3, 5, 0)).join('') }), under: () => { let s = R(0, 0, LW3, LD3, '#0a0e24'); const cs = [[60, 60], [100, 90], [150, 70], [200, 110], [160, 170], [90, 200], [210, 220]]; s += cs.slice(1).map(([x, y], i) => Ln(cs[i][0], cs[i][1], x, y, '#c8d4ff', 1, 'stroke-opacity=".35"')).join(''); for (let i = 0; i < 30; i++) s += C(12 + (i * 71) % 246, 12 + (i * 113) % 246, (i % 3) * .5 + .6, '#e8eeff', 'opacity=".75"'); return s + cs.map(([x, y]) => C(x, y, 2.6, '#fff')).join(''); },
      lidEdge: () => edge3('url(#gStarBox)'), ...in3('#0a0e24', 'url(#gStarBox)', undefined, '', st => done(st, 'out') && ' '), inside: orrery, lidOpen: st => done(st, 'out') ? 1 : 0,
      feet: plates3(149, 'url(#gGold)') }),
    // the lid: a stave of music let into the wood in pale wood and ebony, notes on it, and a rose of inlay over it
    musicbox: () => ({ top: () => lid3({ paint: 'url(#gWood)', fx: 'filter="url(#fWood)"', motif: [0, 1, 2, 3, 4].map(i => Ln(40, 176 + i * 7, 230, 176 + i * 7, '#e8cf98', 1.2, 'stroke-opacity=".55"')).join('')
      + [[70, 197], [98, 190], [126, 183], [154, 190], [182, 204], [210, 197]].map(([x, y]) => E(x, y, 4.6, 3.4, '#140a04', `transform="rotate(-20 ${x} ${y})"`) + Ln(x + 4, y - 1, x + 4, y - 24, '#140a04', 1.4)).join('') + P('M54 168c-10 10-10 28 0 40', 'none', 'stroke="#e8cf98" stroke-opacity=".55" stroke-width="2"')
      + C(135, 100, 40, 'none', 'stroke="#e8cf98" stroke-opacity=".55" stroke-width="3"') + C(135, 100, 33, 'none', 'stroke="#140a04" stroke-opacity=".5" stroke-width="1.2"') + Array.from({ length: 8 }, (_, i) => E(135, 80, 5, 14, '#e8cf98', `opacity=".5" transform="rotate(${i * 45} 135 100)"`)).join('') + C(135, 100, 6, '#d6a94a') }), under: () => R(0, 0, LW3, LD3, 'url(#gVelvet)'),
      lidEdge: () => edge3('url(#gWood)', 'url(#gGold)', 'filter="url(#fWood)"'), ...in3('#140a06', 'url(#gVelvet)', undefined, '', st => done(st, 'out') && 'W'), inside: mechanism, lidOpen: st => done(st, 'out') ? 1 : 0, feet: plates3(155) }),
  };
  // the box's 3D parts for a level, or null; and a wall's picture cut in three: the room, the box, the light over both
  const box3d = L => BOX3[L.id] ? BOX3[L.id]() : null;
  // all of a box for js/box3d.js, in the state st: its parts above, and each face as its wall draws it (the part between
  // the markers), with the drawers that come out of it
  // ---- how each box ends: its last lock opens the box itself. A door built into a face swings open on its hinges, the key
  // still turned in its lock on it, and light comes out from what the box kept. (The star and music boxes: their lids.)
  // inside: the room's back wall behind the door, in the door's own units (0..w, 0..h); back: the door's inside, the bolt
  // drawn back into its case
  const doorBack = (w, h, wood, free) => { const x = free === 'right' ? w - 46 : 6; return R(0, 0, w, h, wood) + R(0, 0, w, h, '#000', 'opacity=".25"') + R(3, 3, w - 6, h - 6, 'none', 'stroke="#000" stroke-opacity=".4" stroke-width="1.4"')
    + R(x, h / 2 - 16, 40, 32, 'url(#gBrassBody)', 'rx="3"') + R(x, h / 2 - 16, 40, 32, 'none', 'rx="3" stroke="#5a3e10" stroke-width="1"') + [6, 26].map(dx => C(x + dx + 4, h / 2 - 10, 1.6, '#5a3e10') + C(x + dx + 4, h / 2 + 10, 1.6, '#5a3e10')).join('')
    + R(free === 'right' ? x + 40 : x - 3, h / 2 - 4, 3, 8, 'url(#gGold)', 'rx="1"'); };   // the bolt: drawn back, only its end shows
  const END3 = {
    moonbox: { face: 'back', rect: [104, 352, 152, 96], hinge: 'left', depth: 72, light: '#e4ecff', wall: '#1a1030', edge: '#2a1a48',
      back: (w, h) => doorBack(w, h, 'url(#gLacquer)', 'right'),
      inside: (w, h) => { let s = R(0, 0, w, h, '#10163a') + R(0, 0, w, h, '#000', 'filter="url(#fCloth)" opacity=".5"');
        for (let i = 0; i < 14; i++) s += C(8 + (i * 53) % (w - 16), 8 + (i * 37) % (h - 16), (i % 3) * .5 + .6, '#f3f0ff', 'opacity=".8"');
        return s + C(w / 2, h / 2, 70, 'url(#gGlowWhite)', 'style="mix-blend-mode:screen"') + C(w / 2, h / 2, 44, 'url(#gGlowWhite)', 'style="mix-blend-mode:screen"') + C(w / 2, h / 2 + 2, 27, '#000', 'opacity=".3"') + C(w / 2, h / 2, 26, '#f4f2ff') + C(w / 2, h / 2, 26, 'url(#mbPearl)', 'opacity=".7"') + C(w / 2, h / 2, 26, 'none', 'stroke="#c8c0e0" stroke-width="1.4"')
          + [[-8, -6, 5], [7, 4, 3.4], [-4, 10, 2.6], [10, -10, 2]].map(([dx, dy, r]) => C(w / 2 + dx, h / 2 + dy, r, '#c8c4e4', 'opacity=".35"')).join('') + C(w / 2 - 9, h / 2 - 10, 7, '#fff', 'opacity=".5"'); } },
    compass: { face: 'left', rect: [150, 346, 100, 92], hinge: 'bottom', depth: 64, light: '#ffd890', wall: '#2a1208', edge: '#5a3418',
      back: (w, h) => doorBack(w, h, 'url(#gWood)', 'right'),
      inside: (w, h) => R(0, 0, w, h, '#2a1208') + R(0, 0, w, h, 'url(#gWood)', 'opacity=".5"') + C(w / 2, h / 2, 48, 'url(#gGlowWarm)', 'opacity=".9" style="mix-blend-mode:screen"')
        + C(w / 2, h / 2 + 2, 31, '#000', 'opacity=".4"') + C(w / 2, h / 2, 30, 'url(#gBrassRim)') + C(w / 2, h / 2, 24, '#f1e6cc') + P(`M${w / 2} ${h / 2 - 21}l4 17 17 4-17 4-4 17-4-17-17-4 17-4z`, '#b8282a') + P(`M${w / 2} ${h / 2 - 21}l4 17-4 4z`, '#7a1414')
        + C(w / 2, h / 2, 2.4, 'url(#gGold)') + C(w / 2, h / 2, 24, 'url(#gGlass)') + C(w / 2 - 8, h / 2 - 10, 5, '#fff', 'opacity=".4"') },
    hive: { face: 'left', rect: [130, 270, 88, 100], hinge: 'left',   // hinged away from the honey plate's slit, so it swings clear of the plate depth: 60, light: '#ffc850', wall: '#3a2204', edge: '#8a5a14',
      back: (w, h) => doorBack(w, h, 'url(#gHoneyTop)', 'right'),
      inside: (w, h) => { let s = R(0, 0, w, h, '#4a2a04');
        for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) { const x = 8 + c * 15 + (r % 2) * 7.5, y = 10 + r * 16; s += hex(x, y, 8.4, (r + c) % 3 ? '#e8a020' : '#ffd060', 'stroke="#8a5a10" stroke-width="1.4"'); }
        s += C(w / 2, h / 2, 50, 'url(#gGlowWarm)', 'opacity=".9" style="mix-blend-mode:screen"');
        // the queen, gold, on the comb
        return s + `<g transform="translate(${w / 2} ${h / 2 + 4})">` + E(0, 8, 9, 14, '#2a1a04') + E(0, 8, 8, 13, 'url(#gGold)') + [2, 8, 14].map(y => R(-8, y, 16, 2.4, '#2a1a04', 'opacity=".8"')).join('') + C(0, -8, 6, '#2a1a04')
          + E(-9, -2, 9, 5, '#fff', 'opacity=".55" transform="rotate(-24 -9 -2)"') + E(9, -2, 9, 5, '#fff', 'opacity=".55" transform="rotate(24 9 -2)"') + C(-2, -10, 1.4, '#fff', 'opacity=".7"') + '</g>'; } },
  };
  function box3full(L, st) {
    const spec = box3d(L), faces = {}, parts = [], keep = P3;
    L.walls.forEach((v, i) => { P3 = { face: Box3D.SIDES[i], parts }; try { const sp = boxSplit(ALL[L.id][v]({ ...st, L, v, as3d: true })); faces[Box3D.SIDES[i]] = () => sp ? sp.box + keyLeft(L, st, v) : ''; } finally { P3 = keep; } });
    const e = END3[L.id], run = st.run;
    if (e && run) {
      const out = !!run.done.out, i = Box3D.SIDES.indexOf(e.face), v = L.walls[i], [, , w, h] = e.rect;
      let front = '';
      if (out) { P3 = { face: e.face, parts: [] }; try { const sp = boxSplit(ALL[L.id][v]({ ...st, L, v, as3d: true, boltBack: true, run: { ...run, done: { ...run.done, out: false } } })); front = (sp ? sp.box : '') + exitKey(L); } finally { P3 = keep; } }
      parts.push({ kind: 'door', face: e.face, rect: e.rect, hinge: e.hinge, depth: e.depth, open: out ? 1 : 0, light: e.light, wall: e.wall, edge: e.edge, front, back: e.back(w, h), inside: e.inside(w, h) });
    }
    return { ...spec, faces, parts: () => parts };
  }
  // a box that opens by its lid: the key stays turned in its lock, on the face it went into (a door carries its key with it)
  const keyLeft = (L, st, v) => { const o = L.steps.find(x => x.id === 'out'); return !END3[L.id] && o && st.run && st.run.done.out && Engine.spot(L, o.spot).view === v ? exitKey(L) : ''; };
  // the room runs on past the picture's sides (a wide screen, or a phone where the picture is fitted smaller): the wall
  // and the table mirrored at each edge (they meet themselves, so there is no seam), and past those the room again as
  // drawn (a phone on its side shows 460 units past the picture), over the room stretched wide (it fills what a slanted
  // edge leaves). Each copy is cut to its own width: a glow or a line reaching past the edge would otherwise show twice
  // next to it, a step in the light where the picture ends. Under the seams, the room moved 3 units each way: where two
  // soft edges meet, that is what shows through, not the stretched room. The vignette over it all is gVigW: gVig as it
  // lay over -360..720, in picture units, so it carries on past the copies without an edge
  // and at its foot the room fades into the screen's black, so where the picture is fitted small it has no hard edge
  const once = s => `<!--once-->${s}<!--/once-->`;
  const runOn = (under, st) => {
    if (st.thumb) return under;
    const tiles = (id, p) => `<use href="#${id}" transform="matrix(3 0 0 1 -360 0)"/><use href="#${id}" transform="translate(-3 0)"/><use href="#${id}" transform="translate(3 0)"/><g id="${id}" clip-path="url(#bxTile)">${p}</g><use href="#${id}" transform="matrix(-1 0 0 1 0 0)"/><use href="#${id}" transform="matrix(-1 0 0 1 ${2 * W} 0)"/><use href="#${id}" transform="translate(-720 0)"/><use href="#${id}" transform="translate(720 0)"/>`;
    return `<clipPath id="bxTile"><rect x="0" y="-640" width="${W}" height="1920"/></clipPath>` + under.split(/<!--once-->([\s\S]*?)<!--\/once-->/).map((p, i) => i % 2 ? p : p.trim() ? tiles('bxRoom' + i, p) : '').join('');
  };
  const boxSplit = s => { const a = s.indexOf('<!--box-->'), b = s.indexOf('<!--/box-->'); return a < 0 || b < a ? null : { under: s.slice(0, a), box: s.slice(a, b), over: s.slice(b) }; };
  return { KEY_TINT, starKeyIn, starScale, view, ALL, exitDoor, exitKey, exitAt, useAt, leaf, box3d, box3full, boxSplit, orreryParts };
})();
globalThis.Scenes = Scenes;
