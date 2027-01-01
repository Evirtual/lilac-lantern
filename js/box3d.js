// Lilac Lantern: a puzzle box as a real box on its table, seen by one camera. No game rules here.
// The box is a set of flat drawings (SVG), each laid on a plane of the box: four faces, the lid as a slab (top, underside,
// four edges) on two strap hinges at the back, the rim and the inside under it, drawers that come out of a face, feet,
// and its shadow on the table. The same planes are drawn two ways, through the same camera:
//   flat(): one SVG picture, each plane set on its projected corners. The room shows this at rest, so all that is tapped
//           and all that moves (a tool, a drawer) is where the eye sees it on the box.
//   create(): CSS 3D, for turning. Turning changes one transform, and the shade on each face one opacity, so a phone's
//           compositor does the work. At the angle it rests at, it is the flat picture exactly.
// Units are the view's own (360 x 640). Box coordinates: from the box's middle, x to the right, y down, z towards you
// (its front at z = D/2) before it is turned. A face's drawing is in the view's units, its rectangle RECT.
const Box3D = (() => {
  const RECT = [50, 226, 260, 246], D = 260, [RX, RY, W, H] = RECT;
  const SIDES = ['front', 'right', 'back', 'left'];
  // the camera: a little above the box, looking down at it (pitch), from far enough that it does not bend (persp); the box
  // at rest is turned a little (turn), so a strip of the next side shows and you can tell there is more to it
  const CAM = { pitch: 17, persp: 3600, s: .72, cx: 180, cy: 395, turn: -13 };
  const LIDA = 108;   // how far an open lid leans back on its hinges
  const LIGHT = -50;  // the candle, front left: a face turned to it is lit, away from it shaded
  const rad = a => a * Math.PI / 180, f2 = n => +n.toFixed(2), f5 = n => +n.toFixed(5);   // f5: a matrix's factors (two places bend a plane by units)
  const ry = ([x, y, z], a) => { const c = Math.cos(rad(a)), s = Math.sin(rad(a)); return [x * c + z * s, y, -x * s + z * c]; };
  const rx = ([x, y, z], a) => { const c = Math.cos(rad(a)), s = Math.sin(rad(a)); return [x, y * c - z * s, y * s + z * c]; };
  const add = (p, q) => [p[0] + q[0], p[1] + q[1], p[2] + q[2]], sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], mul = (p, k) => [p[0] * k, p[1] * k, p[2] * k];
  const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const unit = v => { const n = Math.hypot(...v) || 1; return mul(v, 1 / n); };
  // the lid turned on its hinge (the back of the top), by a degrees
  const HINGE = [0, -H / 2, -D / 2];
  const lidT = (p, a) => a ? add(rx(sub(p, HINGE), a), HINGE) : p;
  // box coordinates to the camera's: turned (theta), tipped towards you, scaled and set in the view
  const world = (p, theta) => { const q = rx(ry(p, theta), -CAM.pitch); return [CAM.cx + q[0] * CAM.s, CAM.cy + q[1] * CAM.s, q[2] * CAM.s]; };
  const screen = w => { const k = CAM.persp / (CAM.persp - w[2]); return [CAM.cx + (w[0] - CAM.cx) * k, CAM.cy + (w[1] - CAM.cy) * k]; };
  const proj = (p, theta) => screen(world(p, theta));
  const rest = side => -side * 90 + CAM.turn;
  // how much shade a face gets, turned to angle a (0: facing you)
  const shadeAt = a => { const lit = Math.max(0, Math.cos(rad(a - LIGHT))), r = Math.cos(rad(LIGHT)); return Math.max(0, (r - lit) / r * .55); };

  // a corner plate's half, the corner at its left (x 0): a band along the box's foot (top high), sweeping down into the leg at
  // the corner; a rolled top edge, an engraved line round it, slotted screws, the bent edge catching the light, darker towards
  // the table. On a round foot (short) the leg ends in the boss the foot screws into
  const PL = { w: 58, top: 9, leg: 22 };
  const plateOutline = (w, T) => { const L = PL.leg, y = Math.min(T - 3, 27);
    return `M0 0H${w}V7.5C${w - 9} 8 ${w - 13} 15 ${w - 24} 16.5C${L + 9} 17.6 ${L} ${f2(Math.min(20, y - 2))} ${L} ${y}` + (T - y > 6 ? `V${T - 5}Q${L} ${T - 1.6} ${L + 4.5} ${T - 1}V${T}` : `V${T}`) + 'H0Z'; };
  const plateSvg = (w, T, pl) => { const d = plateOutline(w, T), ink = '#3a2508', L = PL.leg;
    const screw = (x, y, a) => `<circle cx="${x}" cy="${y}" r="2.3" fill="${ink}"/><circle cx="${x}" cy="${y}" r="1.7" fill="url(#gGold)"/><path d="M${x - 1.5} ${y}h3" stroke="${ink}" stroke-width=".8" transform="rotate(${a} ${x} ${y})"/>`;
    return `<linearGradient id="bxPlDk" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></linearGradient>`
      + `<path d="${d}" fill="${pl.metal || 'url(#gBrassBody)'}"/><path d="${d}" fill="url(#bxPlDk)"/>`
      + `<path d="M.8 1.2H${w - .8}" stroke="#fff" stroke-opacity=".55" stroke-width="1.6"/><path d="M1 4.3H${w - 1}" stroke="${ink}" stroke-opacity=".35" stroke-width=".8"/>`
      + `<path d="M3.6 ${T - 3.4}V7.6H${w - 8}" fill="none" stroke="${ink}" stroke-opacity=".45" stroke-width=".8"/>`
      + `<path d="M.9 1V${T - .6}" stroke="#fff" stroke-opacity=".4" stroke-width="1.2"/>`
      + screw(w - 13, 4.4, 30) + screw(11, 12, 70) + (T > 32 ? screw(11, T - 10, 10) : '')
      + `<path d="${d}" fill="none" stroke="${ink}" stroke-width="1.1"/>`
      + (T < 30 ? `<path d="M2 ${T - 2.4}H${L - 1}" stroke="${ink}" stroke-opacity=".6" stroke-width="1.2"/>` : ''); };
  const plateBack = (w, T) => `<path d="${plateOutline(w, T)}" fill="#160d05" stroke="#3a2508" stroke-width="1.1"/>`;
  // ---------- the planes. Each: vb: its drawing's box [x, y, w, h]; o: where the drawing's (x, y) is (box coordinates);
  // u, v: the drawing's x and y directions (unit); svg; lid: moves with the lid; both: seen from behind too; shade: its
  // angle, for the light; on: the face (0..3) it lies on or comes out of, drawn after it; z: drawn before (-) the rest
  function planes(spec, st) {
    const out = [], lid = spec.lid || { h: 12, over: 5 }, o = lid.over, LW = W + 2 * o, LD = D + 2 * o, h = lid.h;
    const open = (spec.lidOpen ? spec.lidOpen(st) : 0) > 0, th = spec.wall || 7, dep = spec.depth || 40;
    const parts = spec.parts ? spec.parts(st) : [], doors = parts.filter(p => p.kind === 'door' && p.open > 0);
    SIDES.forEach((s, i) => { const d = doors.find(p => p.face === s), svg = spec.faces[s](st);
      out.push({ id: 'face' + i, vb: RECT, o: ry([-W / 2, -H / 2, D / 2], i * 90), u: ry([1, 0, 0], i * 90), v: [0, 1, 0], shade: i * 90, cut: d && d.rect,
        svg: d ? `<clipPath id="bxCut${i}"><path clip-rule="evenodd" d="M${RX} ${RY}h${W}v${H}h${-W}z M${d.rect[0]} ${d.rect[1]}v${d.rect[3]}h${d.rect[2]}v${-d.rect[3]}z"/></clipPath><g clip-path="url(#bxCut${i})">${svg}</g>` : svg }); });
    // the lid: its top, its underside and its four edges, all on the hinges. Its back edge is flush with the box's back,
    // over the line it turns on, so it swings up clear of the box (the other three overhang the box by o)
    out.push({ id: 'lidTop', vb: [0, o, LW, LD - o], o: [-W / 2 - o, -H / 2 - h, -D / 2], u: [1, 0, 0], v: [0, 0, 1], svg: spec.top(st), lid: true });
    out.push({ id: 'lidUnder', vb: [0, 0, LW, LD - o], o: [-W / 2 - o, -H / 2, D / 2 + o], u: [1, 0, 0], v: [0, 0, -1], svg: spec.under(st), lid: true });
    for (let i = 0; i < 4; i++) out.push({ id: 'lidEdge' + i, vb: i === 1 ? [0, 0, LW - o, h] : i === 3 ? [o, 0, LW - o, h] : [0, 0, LW, h],
      o: i === 2 ? [W / 2 + o, -H / 2 - h, -D / 2] : i === 3 ? [-W / 2 - o, -H / 2 - h, -D / 2] : ry([-W / 2 - o, -H / 2 - h, D / 2 + o], i * 90),
      u: ry([1, 0, 0], i * 90), v: [0, 1, 0], svg: spec.lidEdge(i, st), lid: true, shade: i * 90 });
    // two strap hinges at the back, each one piece of brass: a long strap screwed to the lid's underside, rolled round a pin
    // on the line the lid turns on, a leaf down the lid's back edge and a plate down the box's back; inside, a plate over the
    // rim and down the inner wall. The pin is drawn as its two halves: the one behind shows from the back (an open lid hides
    // most of it); the one in front stands on the rim's inner edge, so the lid's underside, swinging up past it, stays
    // behind it the whole way. As the lid swings only the strap and the leaf move, with it: the pin and the plates stay
    const hw = 38, sl = 100, ink = '#3a2508', pinY = -H / 2 - 2.5, pr = 5.5;
    const screw = (x, y) => `<circle cx="${x}" cy="${y}" r="2.3" fill="#6b4a14"/><circle cx="${x - .5}" cy="${y - .6}" r="1.2" fill="#d9a94a"/>`;
    const pin = hh => `<rect width="${hw}" height="${hh}" rx="3" fill="#7d5416"/><rect y=".6" width="${hw}" height="${f2(hh * .7)}" rx="3" fill="#d9a53e"/><rect y="1.6" width="${hw}" height="2.2" rx="1" fill="#fff0b8"/>`
      + [1, 2, 3, 4].map(i => `<rect x="${f2(hw * i / 5 - .5)}" width="1" height="${hh}" fill="${ink}"/>`).join('');
    for (const hx of [-W / 2 + 32, W / 2 - 32 - hw]) {
      out.push({ id: 'hBack', vb: [0, 0, hw, 16], o: [hx + hw, -H / 2, -D / 2 - .7], u: [-1, 0, 0], v: [0, 1, 0], shade: 180, on: 2,   // short: what a back has under it (a door) stays clear
        svg: `<rect width="${hw}" height="16" rx="2.5" fill="url(#gGold)" stroke="${ink}" stroke-width=".9"/>` + screw(8, 10.5) + screw(19, 10.5) + screw(30, 10.5) });
      out.push({ id: 'hLeaf', vb: [0, 0, hw, h], o: [hx + hw, -H / 2 - h, -D / 2 - .7], u: [-1, 0, 0], v: [0, 1, 0], shade: 180, on: 2, lid: true,
        svg: `<rect width="${hw}" height="${h}" rx="2" fill="url(#gGold)" stroke="${ink}" stroke-width=".9"/>` });
      out.push({ id: 'hPin', vb: [0, 0, hw, 2 * pr], o: [hx + hw, pinY - pr, -D / 2 - pr + 1], u: [-1, 0, 0], v: [0, 1, 0], shade: 180, on: 2, svg: pin(2 * pr) });
      if (!open) continue;
      out.push({ id: 'hStrap', vb: [0, 0, hw, sl], o: [hx, -H / 2 + .8, -D / 2 + sl], u: [1, 0, 0], v: [0, 0, -1], lid: true, on: 'lidUnder',
        svg: `<path d="M19 1C26 6 27 14 24 21L28 62C30 74 38 76 38 84V${sl}H0V84C0 76 8 74 10 62L14 21C11 14 12 6 19 1Z" fill="url(#gGold)" stroke="${ink}" stroke-width="1"/>` + screw(19, 13) + screw(19, 44) + screw(9, 87) + screw(29, 87) });
      out.push({ id: 'hRim', vb: [0, 0, hw, th + 1], o: [hx, -H / 2 - .8, -D / 2], u: [1, 0, 0], v: [0, 0, 1], on: 'rim', svg: `<rect width="${hw}" height="${th + 1}" fill="#e2b04a"/>` });
      out.push({ id: 'hIn', vb: [0, 0, hw, 20], o: [hx, -H / 2 - .8, -D / 2 + th + 1], u: [1, 0, 0], v: [0, 1, 0], on: 'rim',
        svg: `<path d="M0 0H${hw}V17Q${hw} 20 ${hw - 3} 20H3Q0 20 0 17Z" fill="url(#gGold)"/><path d="M0 0V17Q0 20 3 20H${hw - 3}Q${hw} 20 ${hw} 17V0" fill="none" stroke="${ink}" stroke-width=".9"/>` + screw(8, 11) + screw(30, 11) });
      out.push({ id: 'hPin', vb: [0, 0, hw, pr + 3.5], o: [hx, pinY - pr - 1, -D / 2 + th - .5], u: [1, 0, 0], v: [0, 1, 0], on: 'rim', svg: pin(pr + 3.5) });
    }
    if (open) {
      // the rim, the walls' thickness seen from above; the inside: its floor deep down and its four walls (each between
      // the two it meets, so none shows past a corner)
      out.push({ id: 'rim', vb: [0, 0, W, D], o: [-W / 2, -H / 2, -D / 2], u: [1, 0, 0], v: [0, 0, 1],
        svg: `<path d="M0 0H${W}V${D}H0Z M${th} ${th}V${D - th}H${W - th}V${th}Z" fill-rule="evenodd" fill="${spec.rimPaint || '#2a1a10'}"/><path d="M${th} ${th}V${D - th}H${W - th}V${th}Z" fill="none" stroke="url(#gGold)" stroke-width="1.6"/><rect width="${W}" height="${D}" fill="none" stroke="#000" stroke-opacity=".5"/>` });
      out.push({ id: 'floor', vb: [0, 0, W, D], o: [-W / 2, -H / 2 + dep, -D / 2], u: [1, 0, 0], v: [0, 0, 1], svg: spec.inside(st), z: -2 });
      const iw = (i, o3, u3, n) => out.push({ id: 'wall' + i, vb: [th, 0, n - 2 * th, dep], o: o3, u: u3, v: [0, 1, 0], svg: spec.innerWall(i, st), z: -1 });
      iw(0, [-W / 2 + th, -H / 2, -D / 2 + th], [1, 0, 0], W);       // back, seen from the front
      iw(1, [-W / 2 + th, -H / 2, D / 2 - th], [0, 0, -1], D);       // left, seen from the right
      iw(2, [W / 2 - th, -H / 2, -D / 2 + th], [0, 0, 1], D);        // right, seen from the left
      iw(0, [W / 2 - th, -H / 2, D / 2 - th], [-1, 0, 0], W);        // front, seen from the back
    }
    // a door in a face, on its hinges (left, right, or at its foot): the room behind it, and the door standing open, its
    // inside showing the bolt drawn back
    for (const p of doors) {
      const i = SIDES.indexOf(p.face), [x, y, w, hh] = p.rect, dd = p.depth || 60, t5 = p.thick || 5, key = 'door' + p.face;
      const F = (lx, ly, lz) => ry([x - RX - W / 2 + lx, y - RY - H / 2 + ly, D / 2 + lz], i * 90), U = d => ry(d, i * 90);
      const wall = p.wall || '#120a06', sv = (ww, h2, fill, ex = '') => `<rect width="${ww}" height="${h2}" fill="${fill}"/>${ex}`;
      out.push({ id: 'cBack', vb: [0, 0, w, hh], o: F(0, 0, -dd), u: U([1, 0, 0]), v: U([0, 1, 0]), svg: p.inside || sv(w, hh, wall), on: i });
      out.push({ id: 'cFloor', vb: [0, 0, w, dd], o: F(0, hh, -dd), u: U([1, 0, 0]), v: U([0, 0, 1]), svg: sv(w, dd, wall, `<rect width="${w}" height="${dd}" fill="#fff" opacity=".06"/>`), on: i });
      out.push({ id: 'cTop', vb: [0, 0, w, dd], o: F(0, 0, 0), u: U([1, 0, 0]), v: U([0, 0, -1]), svg: sv(w, dd, wall, `<rect width="${w}" height="${dd}" fill="#000" opacity=".5"/>`), on: i });
      out.push({ id: 'cL', vb: [0, 0, dd, hh], o: F(0, 0, 0), u: U([0, 0, -1]), v: U([0, 1, 0]), svg: sv(dd, hh, wall, `<rect width="${dd}" height="${hh}" fill="#000" opacity=".3"/>`), on: i });
      out.push({ id: 'cR', vb: [0, 0, dd, hh], o: F(w, 0, -dd), u: U([0, 0, 1]), v: U([0, 1, 0]), svg: sv(dd, hh, wall, `<rect width="${dd}" height="${hh}" fill="#fff" opacity=".05"/>`), on: i });
      // the door turned a degrees on its hinge: its outside, its inside, its free edge
      const A = p.angle || (p.hinge === 'bottom' ? 92 : 108);
      const leaf = a => { let o, u, v;
        if (p.hinge === 'right') { o = add(F(w, 0, .6), U(ry([-w, 0, 0], a))); u = U(ry([1, 0, 0], a)); v = U([0, 1, 0]); }
        else if (p.hinge === 'bottom') { o = add(F(0, hh, .6), U(rx([0, -hh, 0], -a))); u = U([1, 0, 0]); v = U(rx([0, 1, 0], -a)); }
        else { o = F(0, 0, .6); u = U(ry([1, 0, 0], -a)); v = U([0, 1, 0]); }
        const n = unit(cross(u, v)), yaw = p.hinge === 'right' ? a : p.hinge === 'bottom' ? 0 : -a;
        const edge = p.hinge === 'right' ? { o: sub(o, mul(n, t5)), u: n, v } : p.hinge === 'bottom' ? { o: sub(o, mul(n, t5)), u, v: n } : { o: add(o, mul(u, w)), u: mul(n, -1), v };
        return [{ id: 'dOut', vb: p.rect, o, u, v, svg: p.front, shade: i * 90 + yaw },
          { id: 'dIn', vb: [0, 0, w, hh], o: sub(add(o, mul(u, w)), mul(n, t5)), u: mul(u, -1), v, svg: p.back || sv(w, hh, wall), shade: i * 90 + yaw + 180 },
          { id: 'dEdge', vb: p.hinge === 'bottom' ? [0, 0, w, t5] : [0, 0, t5, hh], ...edge, svg: sv(p.hinge === 'bottom' ? w : t5, p.hinge === 'bottom' ? t5 : hh, p.edge || '#3a2412', '<rect width="100%" height="100%" fill="#fff" opacity=".12"/>') }]; };
      const open = leaf(A * p.open);
      open.forEach((q, j) => { q.on = i; q.door = key; q.at = fr => leaf(A * p.open * fr)[j]; out.push(q); });
    }
    // drawers, straight out of their faces along their rails: a front, two sides (outside and in) and a floor, each only as far
    // as it is out (e), from just in front of its hole (.4): the picture at rest is painted in order, with no depth of its own,
    // so what is still in the box would show through its face
    for (const p of parts) {
      if (p.kind !== 'drawer') continue;
      const i = SIDES.indexOf(p.face), [x, y, w, hh] = p.rect, dd = p.depth, e = (p.out || 0) * dd, wt = p.wallTh || 4, top = p.top || 4, fy = p.floorY || hh - 6;
      const F = (lx, ly, lz) => ry([x - RX - W / 2 + lx, y - RY - H / 2 + ly, D / 2 + lz], i * 90), U = d => ry(d, i * 90);
      out.push({ id: 'hole', vb: [0, 0, w, hh], o: F(0, 0, .3), u: U([1, 0, 0]), v: U([0, 1, 0]), on: i, svg: `<rect width="${w}" height="${hh}" fill="#05030a"/><rect width="${w}" height="${hh * .5}" fill="#000"/>` });
      if (!e) continue;
      const side = p.outer || p.wall, n0 = out.length, key = p.face + p.rect.join(','), back = U([0, 0, .5 - e]);   // shut, its front is just in front of its hole: it starts as the shut drawer it was, not as a black hole
      out.push({ id: 'dFloor', vb: [0, dd - e + .4, w - 2 * wt, e - .4], o: F(wt, fy, .4), u: U([1, 0, 0]), v: U([0, 0, 1]), svg: p.floor, on: i });
      if (p.stand) out.push({ id: 'dStand', vb: [0, 0, w - 2 * wt, 90], o: F(wt, fy - 90, e * .45), u: U([1, 0, 0]), v: U([0, 1, 0]), svg: p.stand, both: true, on: i });
      out.push({ id: 'dLin', vb: [0, 0, e - .4, fy - top], o: F(wt, top, e), u: U([0, 0, -1]), v: U([0, 1, 0]), svg: p.wall, on: i });
      out.push({ id: 'dRin', vb: [dd - e + .4, 0, e - .4, fy - top], o: F(w - wt, top, .4), u: U([0, 0, 1]), v: U([0, 1, 0]), svg: p.wall, on: i });
      out.push({ id: 'dLout', vb: [dd - e + .4, 0, e - .4, hh], o: F(0, 0, .4), u: U([0, 0, 1]), v: U([0, 1, 0]), svg: side, shade: i * 90 - 90, on: i });
      out.push({ id: 'dRout', vb: [0, 0, e - .4, hh], o: F(w, 0, e), u: U([0, 0, -1]), v: U([0, 1, 0]), svg: side, shade: i * 90 + 90, on: i });
      out.push({ id: 'dFront', vb: [0, 0, w, hh], o: F(0, 0, e), u: U([1, 0, 0]), v: U([0, 1, 0]), svg: p.front, shade: i * 90, on: i });
      for (const q of out.slice(n0)) { q.drawer = key; q.shut = back; }
    }
    // the feet: a brass plate bent round each corner, screwed to both faces it meets, standing on the table. Each face carries the halves at its two ends, so a plate turns with its faces and
    // takes their shade; from behind, below the box, the dark inside of a plate shows
    // a round foot lying on the cloth: its two ends are discs that turn with the box, the open end (where it screwed in,
    // what it held inside) and its pad; the ball between them is round from every side
    for (const f of spec.feet?.extra ? spec.feet.extra(st) : []) if (f.ends) {
      const n = unit(f.ends.n), uu = unit(cross([0, 1, 0], n)), vv = cross(n, uu);
      for (const [k, sv] of [[1, f.ends.mouth], [-1, f.ends.pad]]) { const r = f.ends.r, u2 = mul(uu, k), c = add(f.c, mul(n, k * f.ends.d));
        out.push({ id: 'footEnd', vb: [0, 0, 30, 30], o: sub(sub(c, mul(u2, r)), mul(vv, r)), u: mul(u2, 2 * r / 30), v: mul(vv, 2 * r / 30), svg: sv, with: f.key }); }
    }
    const pl = spec.feet && spec.feet.plate, sw = spec.feet?.swing?.(st);
    // a corner plate that swings aside (sw: { pin: [x, z], a, key }): turned about an upright pin at the far end of its half on the
    // right face, out to the right; it moves as a door does (at: how it stands part of the way)
    const swing = (p, r) => { const q = ry([p.o[0] - sw.pin[0], p.o[1], p.o[2] - sw.pin[1]], r);
      return { ...p, o: [q[0] + sw.pin[0], q[1], q[2] + sw.pin[1]], u: ry(p.u, r), shade: p.shade != null ? p.shade + r : undefined }; };
    const pushPl = (p, mine) => { if (!mine) { out.push(p); return; } const { on, corner, ...q } = p; out.push({ ...swing(q, sw.a), door: sw.key, at: fr => swing(q, sw.a * fr) }); };
    if (pl) for (let i = 0; i < 4; i++) for (const e of [0, 1]) {
      const mine = !!sw && ((i === 0 && e === 1) || (i === 1 && e === 0));   // the front right corner's two halves
      const w = PL.w, T = PL.top + pl.drop, g = 1.2, F = p => ry(p, i * 90), u = F([1, 0, 0]), v = [0, 1, 0];
      const o = F([e ? W / 2 - w + g : -W / 2 - g, H / 2 - PL.top, D / 2 + g]), corner = F([e ? W / 2 + g : -W / 2 - g, H / 2 + pl.drop, D / 2 + g]);
      const flip = s => `<g transform="translate(${w} 0) scale(-1 1)">${s}</g>`, out1 = plateSvg(w, T, pl), in1 = plateBack(w, T);
      const shp = `<path d="${plateOutline(w, T)}"/>`;   // the shade falls on the plate, not on the air round its leg
      pushPl({ id: 'plate', vb: [0, 0, w, T], o, u, v, svg: e ? flip(out1) : out1, shade: i * 90, sh: e ? flip(shp) : shp, on: i, corner }, mine);
      // its inside: the same outline seen the other way (so from behind), only below the box, a hair in from the plate
      if (!mine) out.push({ id: 'plateIn', vb: [0, PL.top, w, pl.drop], o: add(add(o, mul(u, w)), F([0, PL.top, -.8])), u: mul(u, -1), v, svg: e ? in1 : flip(in1) });
      // swung out, its back is seen whole, top to toe: plain brass, duller than its face, the screws' ends through it
      else { const bk = `<path d="${plateOutline(w, T)}" fill="url(#gBrassBody)"/><path d="${plateOutline(w, T)}" fill="#2a1806" opacity=".55"/><path d="${plateOutline(w, T)}" fill="none" stroke="#3a2508" stroke-width="1.1"/>`;
        pushPl({ id: 'plateIn', vb: [0, 0, w, T], o: add(add(o, mul(u, w)), F([0, 0, -.8])), u: mul(u, -1), v, svg: e ? bk : flip(bk), shade: i * 90 + 180, sh: e ? shp : flip(shp) }, mine); }
    }
    return out;
  }
  // the box's shadow on the table, a dark contact under each foot, and what lies there: on the table, turning with the box
  function floorPlane(spec, st) {
    const ft = spec.feet, fy = ft ? ft.floor : H / 2, m = 46, w = W + 2 * m, d = D + 2 * m;
    let s = `<defs><radialGradient id="bxFoot"><stop offset="0" stop-color="#000" stop-opacity=".9"/><stop offset=".55" stop-color="#000" stop-opacity=".5"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>`;
    for (let i = 0; i < 6; i++) s += `<rect x="${m - 26 + i * 8}" y="${m - 22 + i * 7}" width="${W + 52 - i * 16}" height="${D + 44 - i * 14}" rx="${40 - i * 5}" fill="#000" opacity=".11"/>`;
    // where a plate stands on the cloth, along both sides of its corner; under a round foot, a round patch
    const dot = (x, z, rx, rz) => `<ellipse cx="${f2(m + W / 2 + x)}" cy="${f2(m + D / 2 + z)}" rx="${f2(rx)}" ry="${f2(rz)}" fill="url(#bxFoot)"/>`;
    if (ft && ft.svg) for (const f of feetOf(spec, st)) if (!f.air) s += dot(f.c[0], f.c[2], f.r * 1.15, f.r * 1.15);
    else if (ft && ft.plate) { const sw = ft.swing?.(st);
      for (const [sx, sz] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) { const x = sx * (W / 2 + 1), z = sz * (D / 2 + 1), d3 = dot(x - sx * 12, z, 15, 5) + dot(x, z - sz * 12, 5, 15) + dot(x, z, 6, 6);
        // a swung plate still stands on the cloth, turned out about its pin: its contact turns with it (rotate(-a): ry in the floor's x, z)
        s += sw && sx === 1 && sz === 1 ? `<g transform="rotate(${-sw.a} ${f2(m + W / 2 + sw.pin[0])} ${f2(m + D / 2 + sw.pin[1])})">${d3}</g>` : d3; } }
    if (spec.floorArt) s += `<g transform="translate(${m + W / 2} ${m + D / 2})">${spec.floorArt(st)}</g>`;
    for (const p of (spec.parts ? spec.parts(st) : []).filter(p => p.kind === 'door' && p.open > 0 && p.light)) {
      const i = SIDES.indexOf(p.face), [x, , w] = p.rect, c = ry([x - RX - W / 2 + w / 2, 0, D / 2 + w * .55], i * 90), r = w * .9;
      s += `<radialGradient id="bxSpill${i}"><stop offset="0" stop-color="${p.light}" stop-opacity=".55"/><stop offset=".6" stop-color="${p.light}" stop-opacity=".18"/><stop offset="1" stop-color="${p.light}" stop-opacity="0"/></radialGradient>`
        + `<ellipse cx="${f2(m + W / 2 + c[0])}" cy="${f2(m + D / 2 + c[2])}" rx="${f2(r)}" ry="${f2(r)}" fill="url(#bxSpill${i})" style="mix-blend-mode:screen"/>`;
    }
    return { id: 'shadow', vb: [0, 0, w, d], o: [-W / 2 - m, fy, -D / 2 - m], u: [1, 0, 0], v: [0, 0, 1], svg: s, z: -9 };
  }
  const placed = (p, lidA) => {
    if (!p.lid || !lidA) return p;
    const o = lidT(p.o, lidA), u = sub(lidT(add(p.o, p.u), lidA), o), v = sub(lidT(add(p.o, p.v), lidA), o);
    return { ...p, o, u, v };
  };
  const lidAngle = (spec, st) => (spec.lidOpen ? spec.lidOpen(st) : 0) * LIDA;
  // the feet, and what else stands round the box's foot facing you as a ball does (extra: { c, r, svg }, a turned foot lying by its stub)
  const feetOf = (spec, st) => { const ft = spec.feet; return !ft ? [] : (ft.svg ? [0, 1, 2, 3].filter(i => !ft.gone?.(i, st)).map(i => ({ i, c: [ft.x(i) - W / 2, ft.y - H / 2, ft.z(i)], r: ft.r, svg: ft.svg(i, st) })) : []).concat(ft.extra ? ft.extra(st) : []); };

  // ---------- the flat picture: every plane set on its projected corners, farthest first; a plane is drawn in a few strips,
  // each its own affine piece, so its perspective holds to a fraction of a unit
  let N = 0;
  function flat(spec, st, theta, idp = 'bxs') {   // idp: its clip ids' own prefix (a page may hold several pictures)
    const lidA = lidAngle(spec, st), eye = [CAM.cx, CAM.cy, CAM.persp], items = [], faceZ = {}; N = 0;   // the same picture, the same markup
    const all = [floorPlane(spec, st), ...planes(spec, st)].map(p => placed(p, lidA));
    for (const p of all) {
      const [x0, y0, w, h] = p.vb, c = [p.o, add(p.o, mul(p.u, w)), add(add(p.o, mul(p.u, w)), mul(p.v, h)), add(p.o, mul(p.v, h))].map(q => world(q, theta));
      const n = cross(sub(c[1], c[0]), sub(c[3], c[0])), toEye = sub(eye, c[0]), z = (c[0][2] + c[1][2] + c[2][2] + c[3][2]) / 4;
      if (/^face/.test(p.id)) faceZ[p.id.slice(4)] = z; else if (p.id === 'rim' || p.id === 'lidUnder') faceZ[p.id] = z;
      if (!p.both && n[0] * toEye[0] + n[1] * toEye[1] + n[2] * toEye[2] <= 0) continue;   // turned away
      items.push({ p, z, draw: () => {
        const strips = Math.max(1, Math.min(6, Math.round(h / 45))), shP = p.sh && p.shade != null ? shadeAt(theta + p.shade) : 0; let s = '';
        const S = (a, b) => screen(world(add(add(p.o, mul(p.u, a)), mul(p.v, b)), theta));
        for (let k = 0; k < strips; k++) {
          const b0 = h * k / strips, b1 = h * (k + 1) / strips, A = S(0, b0), B = S(w, b0), C = S(0, b1), Dd = S(w, b1), id = `${idp}${++N}`;
          const m = [(B[0] - A[0]) / w, (B[1] - A[1]) / w, (C[0] - A[0]) / (b1 - b0), (C[1] - A[1]) / (b1 - b0)];
          m.push(A[0] - m[0] * x0 - m[2] * (y0 + b0), A[1] - m[1] * x0 - m[3] * (y0 + b0));
          // strips overlap a hair, so no seam shows: each reaches on into the next along its own way down the plane (on screen
          // that may run up, as on a lid leaning back seen from behind: pushed straight down, the overlap was a gap and showed
          // the dark behind as a line)
          const g = k > 0 ? .9 : 0, g2 = k < strips - 1 ? .9 : 0, ln = Math.hypot(C[0] - A[0], C[1] - A[1]) || 1, ex = (C[0] - A[0]) / ln, ey = (C[1] - A[1]) / ln;
          const P = (q, d) => `${f2(q[0] + ex * d)} ${f2(q[1] + ey * d)}`;
          s += `<clipPath id="${id}"><path d="M${P(A, -g)}L${P(B, -g)}L${P(Dd, g2)}L${P(C, g2)}Z"/></clipPath>`
            + `<g clip-path="url(#${id})"><g transform="matrix(${m.map(f5).join(' ')})">${p.svg}${p.sh && shP > .005 ? `<g fill="#000" opacity="${shP.toFixed(3)}" pointer-events="none">${p.sh}</g>` : ''}</g></g>`;
        }
        if (p.shade != null && !p.sh) { const sh = shadeAt(theta + p.shade); if (sh > .005) { const q = [S(0, 0), S(w, 0), S(w, h), S(0, h)], c2 = p.cut ? [[0, 0], [0, 1], [1, 1], [1, 0]].map(([a, b]) => S(p.cut[0] - x0 + a * p.cut[2], p.cut[1] - y0 + b * p.cut[3])) : null; s += `<path fill-rule="evenodd" d="M${q.map(r => r.map(f2).join(' ')).join('L')}Z${c2 ? 'M' + c2.map(r => r.map(f2).join(' ')).join('L') + 'Z' : ''}" fill="#000" opacity="${sh.toFixed(3)}" pointer-events="none"/>`; } }
        return s;
      } });
    }
    // what lies on a face, or comes out of it, is drawn just after it, nearest last; what lies on the rim or on the lid's
    // underside (a hinge's plate, its strap), after that and no sooner than its own depth, a pin last
    for (const t of items) t.key = t.p.z ? t.p.z * 1e4 + t.z : typeof t.p.on === 'string' ? Math.max(t.z, (faceZ[t.p.on] ?? t.z) + .5) + (t.p.id === 'hPin' ? .2 : 0)
      : t.p.on != null ? (faceZ[t.p.on] ?? t.z) + .001 + (t.z + 500) * 1e-6 : t.z;
    // a corner plate goes over what stands under its corner (a round foot): no sooner than the corner's own depth
    for (const t of items) if (t.p.corner) t.key = Math.max(t.key, world(t.p.corner, theta)[2] + .01);
    for (const f of feetOf(spec, st)) {
      const w = world(f.c, theta), [sx, sy] = screen(w), k = CAM.s * CAM.persp / (CAM.persp - w[2]), r = f.r * k;
      items.push({ key: w[2], draw: () => `<svg x="${f2(sx - r)}" y="${f2(sy - r)}" width="${f2(2 * r)}" height="${f2(2 * r)}" overflow="visible">${f.svg.replace(/^<svg/, '<svg width="100%" height="100%"')}</svg>` });
    }
    items.sort((a, b) => a.key - b.key);
    return (spec.defs ? `<defs>${spec.defs}</defs>` : '') + items.map(t => t.draw()).join('');
  }
  // a point of a face's drawing (side i), or of the shut lid's top as the old flat view drew it (the trapezoid 66..294 at
  // y 150 to 50..310 at y 226), where the box at rest shows it
  // what of the picture the box takes at rest on a side, open lid included: [x0, y0, x1, y1] (the picture is fitted round it)
  // reach: more points (box coordinates) the frame must hold, such as something lying on the table by the box
  function bounds(side, lidOpen = 0, reach = []) {
    const w = RECT[2], h = RECT[3], o = 5, th = 12, a = LIDA * Math.PI / 180, pts = [];
    for (const x of [-w / 2 - o, w / 2 + o]) for (const z of [-D / 2 - o, D / 2 + o]) { pts.push([x, h / 2 + 41, z]); pts.push([x, -h / 2 - th, z]); }
    if (lidOpen) for (const x of [-w / 2 - o, w / 2 + o]) for (const zz of [D / 2 + o, -D / 2]) {
      const y0 = -h / 2 - th, dz = zz + D / 2; pts.push([x, -h / 2 + (y0 + h / 2) * Math.cos(a) - dz * Math.sin(a), -D / 2 + (y0 + h / 2) * Math.sin(a) + dz * Math.cos(a)]); }
    pts.push(...reach);
    const q = pts.map(p => proj(p, rest(side)));
    return [Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1]))];
  }
  function boxPoint(side, [x, y], theta = rest(side), lidOpen = 0) {
    if (y < RY && !lidOpen) {
      // (t below 0: a tap area may reach on past the lid's far edge, into the air over it)
      const t = Math.max(-.6, Math.min(1, (y - 150) / 76)), u = (x - (66 - 16 * t)) / (228 + 32 * t), o = 5, LW = W + 2 * o, LD = D + 2 * o;
      return proj(ry([-W / 2 - o + u * LW, -H / 2 - 12, -D / 2 - o + t * LD], side * 90), theta);
    }
    return proj(ry([x - RX - W / 2, y - RY - H / 2, D / 2], side * 90), theta);
  }
  // a rectangle tapped on a face, as the outline it has on the box at rest (a path's d)
  const hitPath = (side, [x, y, w, h], lidOpen) => 'M' + [[0, 0], [.5, 0], [1, 0], [1, .5], [1, 1], [.5, 1], [0, 1], [0, .5]]
    .map(([a, b]) => boxPoint(side, [x + a * w, y + b * h], rest(side), lidOpen).map(f2).join(' ')).join('L') + 'Z';

  // ---------- the turning box in CSS 3D: the same planes as divs, each set by a matrix
  function create(host, spec, { still = false } = {}) {
    let k = 1, theta = 0, st = null, anim = null, lidA = 0, els = [], feet = [], seen = null;   // seen: the drawers out, as last drawn
    host.classList.add('bx3d');
    const cam = div('bx-cam', host), box = div('bx-box', cam), lidG = div('bx-lid', box);
    const px = v => (v * k).toFixed(2) + 'px';
    const mat = p => { const n = unit(cross(p.u, p.v)); return `matrix3d(${[...p.u, 0, ...p.v, 0, ...n, 0].map(f5).join(',')},${f2(p.o[0] * k)},${f2(p.o[1] * k)},${f2(p.o[2] * k)},1)`; };   // matrix3d takes plain numbers (px)
    function layout(kk) {
      k = kk;
      css(cam, { width: px(360), height: px(640), perspective: px(CAM.persp), 'perspective-origin': `${px(CAM.cx)} ${px(CAM.cy)}` });
      css(box, { left: px(CAM.cx), top: px(CAM.cy) });
      css(lidG, { 'transform-origin': `0 ${px(HINGE[1])} ${px(HINGE[2])}` });
      draw(st);
    }
    function draw(s, sp, wait = 0) {   // sp: the box's drawings for this state, when they change; wait: ms before what opened moves (the box coming back into view first)
      if (sp) spec = sp; st = s; if (!s) return;
      els.forEach(e => e.remove()); feet.forEach(f => f.el.remove());
      const lid0 = lidA; lidA = lidAngle(spec, s);
      els = [floorPlane(spec, s), ...planes(spec, s)].map(p => {
        const [x0, y0, w, h] = p.vb, e = div('bx-plane' + (p.both ? ' bx-both' : ''), p.lid ? lidG : box);
        css(e, { width: px(w), height: px(h), transform: mat(p) });   // a lid's plane laid out shut: the lid turns them all on the hinge
        e.innerHTML = `<svg viewBox="${x0} ${y0} ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${p.svg}</svg>`;
        if (p.shade != null) { e._sh = div('bx-shade', e); e._shade = p.shade; if (p.sh) { e._sh.style.background = 'none'; e._sh.innerHTML = `<svg viewBox="${x0} ${y0} ${w} ${h}" preserveAspectRatio="none" style="display:block;width:100%;height:100%">${p.sh}</svg>`; } if (p.cut) { const [cx, cy, cw, ch] = p.cut, X0 = x0, Y0 = y0; e._sh.style.clipPath = `path(evenodd, 'M0 0H${(w * k).toFixed(1)}V${(h * k).toFixed(1)}H0Z M${((cx - X0) * k).toFixed(1)} ${((cy - Y0) * k).toFixed(1)}h${(cw * k).toFixed(1)}v${(ch * k).toFixed(1)}h${(-cw * k).toFixed(1)}Z')`; } }
        e._p = p;
        return e;
      });
      // what has just opened moves open: a drawer slides out along its rails, the lid swings up on its hinges
      const out = new Set(els.filter(e => e._p.drawer || e._p.door).map(e => e._p.drawer || e._p.door)), was = seen; seen = out;
      if (was && !still) {
        for (const e of els) if (e._p.door && !was.has(e._p.door) && e._p.at) e.animate([0, .12, .25, .37, .5, .62, .75, .87, 1].map(fr => ({ transform: mat(e._p.at(fr)) })), { duration: 1300, delay: 520 + wait, fill: 'backwards', easing: 'cubic-bezier(.35,.1,.3,1)' });   // after the bolt is drawn back
        // its shading turns with it: the light falls on it as it is turned at each moment, not as it will end
        for (const e of els) if (e._p.door && !was.has(e._p.door) && e._p.at && e._sh) e._sh.animate([0, .12, .25, .37, .5, .62, .75, .87, 1].map(fr => ({ opacity: shadeAt(theta + (e._p.at(fr).shade ?? e._shade)).toFixed(3) })), { duration: 1300, delay: 520 + wait, fill: 'backwards', easing: 'cubic-bezier(.35,.1,.3,1)' });
        for (const e of els) if (e._p.drawer && !was.has(e._p.drawer)) e.animate([{ transform: mat({ ...e._p, o: add(e._p.o, e._p.shut) }) }, { transform: mat(e._p) }], { duration: 700, delay: wait, fill: 'backwards', easing: 'cubic-bezier(.3,0,.2,1)' });
        if (!lid0 && lidA) lidG.animate([{ transform: 'none' }, { transform: `rotateX(${lidA.toFixed(1)}deg)` }], { duration: 1100, delay: wait, fill: 'backwards', easing: 'cubic-bezier(.4,0,.2,1)' });
      }
      const had = new Set(feet.map(f => f.key)), first = !feet.length && !was;
      if (!still && !first) for (const e of els) if (e._p.with && !had.has(e._p.with)) e.animate([{ opacity: 0 }, { opacity: 0, offset: .85 }, { opacity: 1 }], { duration: 800 });
      feet = feetOf(spec, s).map(f => { const el = div('bx-foot', box), r = f.r; css(el, { width: px(2 * r), height: px(2 * r) }); el.innerHTML = f.svg; return { el, c: f.c, r, key: f.key }; });
      pose();
      // something that comes off the box (a foot turned loose) goes from where it was to where it lies, with a little hop
      if (!still && !first) for (const f of feet) if (f.key && !had.has(f.key)) { const src = feetOf(spec, s).find(q => q.key === f.key)?.from; if (!src) continue;
        const to = f.c.slice(), t0 = performance.now(), step = now => { const u = Math.min(1, (now - t0) / 700), e = 1 - (1 - u) ** 3; f.c = [0, 1, 2].map(j => src[j] + (to[j] - src[j]) * e); f.c[1] -= Math.sin(u * Math.PI) * 14; pose(); if (u < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step); }
    }
    function pose() {
      box.style.transform = `scale3d(${CAM.s},${CAM.s},${CAM.s}) rotateX(${-CAM.pitch}deg) rotateY(${theta.toFixed(2)}deg)`;
      lidG.style.transform = lidA ? `rotateX(${lidA.toFixed(1)}deg)` : '';
      for (const e of els) if (e._sh) e._sh.style.opacity = shadeAt(theta + e._shade).toFixed(3);
      for (const f of feet) f.el.style.transform = `translate3d(${px(f.c[0])},${px(f.c[1])},${px(f.c[2])}) rotateY(${(-theta).toFixed(2)}deg) rotateX(${CAM.pitch}deg) translate(${px(-f.r)},${px(-f.r)})`;
    }
    function set(t) { theta = t; pose(); }
    function turnTo(target, { ms = 420 } = {}) {
      if (anim) cancelAnimationFrame(anim.id);
      const from = theta, t0 = performance.now(), dur = Math.max(160, ms * Math.min(1, Math.abs(target - from) / 90));
      return new Promise(r => { const step = now => { const u = Math.min(1, (now - t0) / dur), e = 1 - (1 - u) ** 3; set(from + (target - from) * e); if (u < 1) anim = { id: requestAnimationFrame(step) }; else { anim = null; r(); } }; anim = { id: requestAnimationFrame(step) }; });
    }
    // before the first turn: every side drawn once, all but invisibly, so the first turn does not stall
    function warm() {
      const t = theta, o = host.style.opacity, next = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      host.style.opacity = '.002';
      return [45, -45, 135, -135].reduce((p, a) => p.then(() => { set(t + a); return next(); }), Promise.resolve()).then(() => { set(t); host.style.opacity = o; });
    }
    return { layout, draw, set, warm, turnTo, get theta() { return theta; }, el: host, RECT };
  }
  const css = (el, o) => { for (const n in o) el.style.setProperty(n, o[n]); return el; };
  const div = (cls, parent) => { const d = document.createElement('div'); d.className = cls; if (parent) parent.append(d); return d; };
  const STYLE = `.bx3d{position:absolute;pointer-events:none}
.bx-cam{position:absolute;left:0;top:0;transform-style:preserve-3d}
.bx-box,.bx-lid{position:absolute;left:0;top:0;width:0;height:0;transform-style:preserve-3d}
.bx-box{will-change:transform}
.bx-plane,.bx-foot{position:absolute;left:0;top:0;transform-origin:0 0;backface-visibility:hidden}
.bx-plane.bx-both{backface-visibility:visible}
.bx-plane svg,.bx-foot svg{display:block;width:100%;height:100%}
.bx-shade{position:absolute;inset:0;background:#000;opacity:0;will-change:opacity}`;
  return { create, flat, planes, bounds, boxPoint, hitPath, rest, RECT, D, CAM, SIDES, STYLE };
})();
if (typeof module !== 'undefined') module.exports = Box3D;
