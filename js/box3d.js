// Lilac Lantern: a puzzle box as a real box that turns in place on its table. No game rules here.
// The box is built once from ready-drawn faces (SVG) in CSS 3D: four sides, a lid that is a slab with its own edges and
// hinges at the back, a plinth, four feet, and parts that move out of it (a drawer, a sliding panel). Turning it changes
// one transform, and the light on each face one opacity, so a phone's compositor does the work: nothing is drawn again.
//
// Units are the view's own (360 x 640). The front face, at rest, lies exactly where the flat view drew it
// (RECT: x 50..310, y 226..472), and the lid's far edge where its trapezoid's top was (66..294 at y 150): the eye is
// far above the box (EYE), so the top shows and the sides do not. So every spot of a face is where it always was.
const Box3D = (() => {
  const RECT = [50, 226, 260, 246], D = 260, EYE = [180, -392], PERSP = 1857;
  const SIDES = ['front', 'right', 'back', 'left'];
  // the light: from the candle, front left. A face turned towards it is lit, away from it shaded
  const LIGHT = -50, REST = Math.cos(LIGHT * Math.PI / 180);   // how lit a face is, face on
  const css = (el, o) => { for (const k in o) el.style.setProperty(k, o[k]); return el; };
  const div = (cls, parent) => { const d = document.createElement('div'); d.className = cls; if (parent) parent.append(d); return d; };
  const svg = (vb, inner) => `<svg viewBox="${vb.join(' ')}" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true">${inner}</svg>`;

  // host: an element laid exactly over the view (360 x 640 units, at k px a unit, from left/top). spec: the box's drawings
  //   faces: { front, right, back, left } (st) => svg inside RECT;  top(st), under(st): the lid's top and underside (0 0 W D+2o),
  //   inside(st): looking into the open box (0 0 W D), lid: { h, over, edge }, plinth: { h, over, edge }, feet: { inset, r, y, svg(i) },
  //   parts(st): [{ face, rect: [x, y, w, h] in RECT units, out: 0..1, depth, front: svg (0 0 w h), floor, wall, slide: px across }]
  function create(host, spec) {
    let k = 1, theta = 0, lidOpen = 0, st = null, anim = null;
    const [X, Y, W, H] = RECT, lid = spec.lid || { h: 12, over: 5 }, pl = spec.plinth || { h: 10, over: 4 };
    host.classList.add('bx3d');
    const cam = div('bx-cam', host), box = div('bx-box', cam);
    const faces = SIDES.map((s, i) => { const f = div('bx-face bx-' + s, box); f.dataset.side = i; const sh = div('bx-shade', f); return { f, sh, i, s }; });
    const lidG = div('bx-lid', box);
    const lidTop = div('bx-plane', lidG), lidUnder = div('bx-plane', lidG), lidBands = SIDES.map(() => div('bx-plane', lidG));
    const inside = div('bx-plane bx-in', box), walls = [0, 1, 2].map(() => div('bx-plane', box));   // the floor inside, and the three inside walls you see over the front
    const plBands = SIDES.map(() => div('bx-plane', box));
    const feet = [0, 1, 2, 3].map(() => div('bx-foot', box));
    let parts = [];

    // everything in px from k: the box is laid out again only when the screen changes size
    function layout(kk) {
      k = kk; const px = v => (v * k).toFixed(2) + 'px';
      css(cam, { width: px(360), height: px(640), perspective: px(PERSP), 'perspective-origin': `${px(EYE[0])} ${px(EYE[1])}` });
      css(box, { left: px(X), top: px(Y), width: px(W), height: px(H), 'transform-origin': `50% 50% 0` });
      for (const o of faces) css(o.f, { width: px(W), height: px(H), transform: `rotateY(${o.i * 90}deg) translateZ(${px(D / 2)})` });
      const o = lid.over, LW = W + 2 * o, LD = D + 2 * o;
      css(lidG, { width: px(W), height: '0px', 'transform-origin': `50% 0 ${px(-D / 2)}` });
      css(lidTop, { left: px(-o), top: px(-LD / 2), width: px(LW), height: px(LD), transform: `translateY(${px(-lid.h)}) rotateX(90deg)` });
      css(lidUnder, { left: px(-o), top: px(-LD / 2), width: px(LW), height: px(LD), transform: `rotateX(-90deg)` });
      lidBands.forEach((b, i) => css(b, { left: px((W - LW) / 2), top: px(-lid.h), width: px(LW), height: px(lid.h), transform: `rotateY(${i * 90}deg) translateZ(${px(LD / 2)})` }));
      const dep = spec.depth || 40;
      css(inside, { left: '0px', top: px(-D / 2), width: px(W), height: px(D), transform: `translateY(${px(dep)}) rotateX(90deg)` });
      css(walls[0], { left: '0px', top: '0px', width: px(W), height: px(dep), transform: `translateZ(${px(-D / 2 + 1)})` });
      css(walls[1], { left: px(-D / 2 + 1), top: '0px', width: px(D), height: px(dep), transform: 'rotateY(90deg)' });
      css(walls[2], { left: px(W - D / 2 - 1), top: '0px', width: px(D), height: px(dep), transform: 'rotateY(-90deg)' });
      const p2 = pl.over, PW = W + 2 * p2;
      plBands.forEach((b, i) => css(b, { left: px((W - PW) / 2), top: px(H - pl.h), width: px(PW), height: px(pl.h), transform: `rotateY(${i * 90}deg) translateZ(${px(D / 2 + p2)})` }));
      const ft = spec.feet; if (ft) feet.forEach((e, i) => css(e, { left: px(ft.x(i) - ft.r), top: px(ft.y - ft.r), width: px(2 * ft.r), height: px(2 * ft.r) }));
      draw(st); pose();
    }
    // the drawings, for the state the level is in: drawn again only when that changes, never while turning
    function draw(s) {
      st = s; if (!s) return;
      for (const o of faces) { o.f.querySelector('svg')?.remove(); o.f.insertAdjacentHTML('afterbegin', svg(RECT, spec.faces[o.s](s))); }
      const o = lid.over, LW = W + 2 * o, LD = D + 2 * o;
      lidTop.innerHTML = svg([0, 0, LW, LD], spec.top(s)); lidUnder.innerHTML = svg([0, 0, LW, LD], spec.under(s));
      lidBands.forEach((b, i) => { b.innerHTML = svg([0, 0, LW, lid.h], spec.lidEdge(i, s)); });
      plBands.forEach((b, i) => { b.innerHTML = svg([0, 0, W + 2 * pl.over, pl.h], spec.plinthEdge(i, s)); });
      inside.innerHTML = svg([0, 0, W, D], spec.inside(s));
      walls.forEach((w, i) => { w.innerHTML = svg([0, 0, i ? D : W, spec.depth || 40], spec.innerWall(i, s)); });
      if (spec.feet) feet.forEach((e, i) => { e.innerHTML = spec.feet.svg(i, s); e.hidden = !!spec.feet.gone?.(i, s); });
      // parts: built again when their set changes; how far out each is, is a transform
      parts.forEach(p => p.g.remove());
      parts = (spec.parts ? spec.parts(s) : []).map(p => makePart(p));
      lidOpen = spec.lidOpen ? spec.lidOpen(s) : 0;
      pose();
    }
    // a drawer: a real tray with a front, two sides and a floor, that comes out of its face along the face's normal
    function makePart(p) {
      const px = v => (v * k).toFixed(2) + 'px', [x, y, w, h] = p.rect, side = SIDES.indexOf(p.face);
      // a frame in the face's own place (as the face, but holding 3D things), and the part at its rect in it
      const fr0 = div('bx-part', box); css(fr0, { left: '0px', top: '0px', width: px(W), height: px(H), transform: `rotateY(${side * 90}deg) translateZ(${px(D / 2)})`, 'transform-origin': '50% 50% 0' });
      const g = div('bx-part', fr0); css(g, { left: px(x - X), top: px(y - Y), width: px(w), height: px(h) });
      const t = div('bx-tray', g); css(t, { left: '0px', top: '0px', width: px(w), height: px(h) });
      if (p.kind === 'drawer') {
        const dd = p.depth, th = p.wallTh || 5, fy = p.floorY || h - th, tp = p.top || 4, sh = fy - tp;   // fy: the tray's floor under the front's top edge (a shallow tray behind a deep front shows what lies in it)
        const fr = div('bx-plane', t), fl = div('bx-plane bx-both', t), sl = div('bx-plane bx-both', t), sr = div('bx-plane bx-both', t), bk = div('bx-plane', t);
        css(fr, { width: px(w), height: px(h) }); fr.innerHTML = svg([0, 0, w, h], p.front);
        // the floor: flat, from the front back into the box, its near edge just inside the front's bottom
        css(fl, { left: px(th), top: px(fy - dd / 2), width: px(w - 2 * th), height: px(dd), transform: `translateZ(${px(-dd / 2)}) rotateX(90deg)` }); fl.innerHTML = svg([0, 0, w - 2 * th, dd], p.floor);
        // the two sides and the back, standing on the floor, seen from inside
        css(sl, { left: px(th - dd / 2), top: px(tp), width: px(dd), height: px(sh), transform: `translateZ(${px(-dd / 2)}) rotateY(90deg)` }); sl.innerHTML = svg([0, 0, dd, sh], p.wall);
        css(sr, { left: px(w - th - dd / 2), top: px(tp), width: px(dd), height: px(sh), transform: `translateZ(${px(-dd / 2)}) rotateY(-90deg)` }); sr.innerHTML = svg([0, 0, dd, sh], p.wall);
        css(bk, { left: px(th), top: px(tp), width: px(w - 2 * th), height: px(sh), transform: `translateZ(${px(-dd)})` }); bk.innerHTML = svg([0, 0, w - 2 * th, sh], p.wall);
        p.place = v => css(t, { transform: `translateZ(${px(v * p.depth)})` });
      } else if (p.kind === 'slide') {
        css(t, { width: px(w), height: px(h), overflow: 'hidden' });
        const inner = div('bx-slider', t); css(inner, { width: px(w), height: px(h) }); inner.innerHTML = svg([0, 0, w, h], p.front);
        p.place = v => css(inner, { transform: `translateX(${px(v * w)})` });
      }
      p.g = fr0; p.place(p.out || 0); return p;
    }
    // turning: theta in degrees (0: the front faces you; -90: the right side does). Each face's light from its angle
    function pose() {
      const px = v => (v * k).toFixed(2) + 'px';
      box.style.transform = `translateZ(${px(-D / 2)}) rotateY(${theta.toFixed(2)}deg)`;
      lidG.style.transform = `rotateX(${(lidOpen * 104).toFixed(1)}deg)`;
      for (const o of faces) {
        const a = (theta + o.i * 90) * Math.PI / 180, lit = Math.max(0, Math.cos(a - LIGHT * Math.PI / 180));
        // rel: the faces are pictures already lit as they are seen at rest; turned, a face only darkens from there as it turns from the light
        o.sh.style.opacity = (spec.rel ? Math.max(0, (REST - lit) / REST * .55) : 0.62 - 0.62 * lit).toFixed(3);
        o.sh.style.setProperty('--sheen', (Math.max(0, Math.cos(a - LIGHT * Math.PI / 180)) ** 8 * .35).toFixed(3));
      }
      const ft = spec.feet;
      if (ft) feet.forEach((e, i) => { e.style.transform = `translateZ(${px(ft.z(i))}) rotateY(${(-theta).toFixed(2)}deg)`; });
    }
    function set(t) { theta = t; pose(); }
    // a turn to the face i (0 front, 1 right, 2 back, 3 left), the short way round; resolves when it has settled
    function turnTo(target, { ms = 420, still = false } = {}) {
      if (anim) cancelAnimationFrame(anim.id);
      if (still) return new Promise(r => { host.classList.add('bx-fade'); setTimeout(() => { set(target); host.classList.remove('bx-fade'); setTimeout(r, 160); }, 110); });
      const from = theta, t0 = performance.now(), dur = Math.max(160, ms * Math.min(1, Math.abs(target - from) / 90));
      return new Promise(r => { const step = now => { const u = Math.min(1, (now - t0) / dur), e = 1 - (1 - u) ** 3; set(from + (target - from) * e); if (u < 1) anim = { id: requestAnimationFrame(step) }; else { anim = null; r(); } }; anim = { id: requestAnimationFrame(step) }; });
    }
    // before the first turn: every side drawn once, all but invisibly, so the first turn does not stall while they are
    // rasterised (one 50 ms frame at a slowed CPU without it)
    function warm() {
      const t = theta, o = host.style.opacity, next = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      host.style.opacity = '.002';
      return [45, -45, 135, -135].reduce((p, a) => p.then(() => { set(t + a); return next(); }), Promise.resolve()).then(() => { set(t); host.style.opacity = o; });
    }
    function setPart(i, v) { const p = parts[i]; if (p) p.place(v); }
    function setLid(v) { lidOpen = v; pose(); }
    return { layout, draw, set, warm, turnTo, setPart, setLid, get theta() { return theta; }, get parts() { return parts; }, el: host, RECT };
  }
  // the CSS the box needs, once
  const STYLE = `.bx3d{position:absolute;pointer-events:none;transition:opacity .11s}.bx3d.bx-fade{opacity:0}
.bx-cam{position:absolute;left:0;top:0;transform-style:preserve-3d}
.bx-box,.bx-lid,.bx-part,.bx-tray{position:absolute;transform-style:preserve-3d}
.bx-box{will-change:transform}
.bx-face,.bx-plane,.bx-foot{position:absolute;left:0;top:0;backface-visibility:hidden}
.bx-plane.bx-both{backface-visibility:visible}
.bx-face svg,.bx-plane svg,.bx-slider svg{display:block}
.bx-shade{position:absolute;inset:0;background:linear-gradient(90deg,#000 0,#000 100%);opacity:0;will-change:opacity}
.bx-slider{position:absolute;left:0;top:0;will-change:transform}
.bx-foot svg{display:block;width:100%;height:100%}`;
  return { create, RECT, D, EYE, PERSP, SIDES, STYLE };
})();
if (typeof module !== 'undefined') module.exports = Box3D;
