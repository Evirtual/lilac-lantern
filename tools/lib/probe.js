// Loaded into the game page before it starts (page.addInitScript). Reads the game through its ?test hook (window.__ll)
// and the screen (elementFromPoint), never through the tool's own idea of a level, so it works on any version of the code.
window.__probe = (() => {
  const ll = () => window.__ll, E = () => ll().E, L = () => ll().L, run = () => ll().run;
  const $ = id => document.getElementById(id);
  const scene = () => $('scene');
  const toScr = (x, y) => { const p = new DOMPoint(x, y).matrixTransform(scene().getScreenCTM()); return [p.x, p.y]; };
  const toView = (x, y) => { const p = new DOMPoint(x, y).matrixTransform(scene().getScreenCTM().inverse()); return [p.x, p.y]; };
  const shown = el => !!el && !el.hidden && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden' && +getComputedStyle(el).opacity > 0.05;
  // what a finger at a screen point lands on, named the way a report wants it
  function what(x, y) {
    const el = document.elementFromPoint(x, y);
    if (!el) return { kind: 'nothing' };
    const sp = el.closest('[data-spot]'); if (sp && el.closest('#scene')) return { kind: 'spot', id: sp.dataset.spot };
    const pz = el.closest('[data-pz]'); if (pz && el.closest('#scene')) return { kind: 'pz', id: pz.dataset.pz, dir: el.closest('[data-dir]')?.dataset.dir || null };
    if (el.closest('#scene')) return { kind: 'picture' };
    const named = el.closest('[id]');
    return { kind: 'chrome', id: named ? named.id : el.tagName.toLowerCase(), cls: String(el.className?.baseVal ?? el.className ?? '') };
  }
  // the screen rect of a picture rect [x, y, w, h]
  function scrRect([x, y, w, h]) { const a = toScr(x, y), b = toScr(x + w, y + h); return { left: a[0], top: a[1], right: b[0], bottom: b[1], width: b[0] - a[0], height: b[1] - a[1] }; }
  // points to try inside a rect: the middle first, then a grid inward from the edges
  function points(r, n = 5) {
    const out = [[(r.left + r.right) / 2, (r.top + r.bottom) / 2]];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) out.push([r.left + r.width * (i + .5) / n, r.top + r.height * (j + .5) / n]);
    return out;
  }
  // the screen against a fresh drawing of the state: the room picture, the door leaf over it, and the shelf. A stale picture
  // (a thing taken still drawn, a step done but not shown) differs. Compared as the browser parses both, so quoting can't
  function stale() {
    if (!ll().fresh) return [];   // older builds (main before this check) cannot redraw to compare
    const f = ll().fresh(), out = [], norm = (tag, s) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); e.innerHTML = s || ''; return e.innerHTML; };
    // the light's circle follows the finger by its own cx and cy, not by a redraw: those two are not the state
    // nor are the dark sides' width (fitted to the screen), or where the pricked card's dots are thrown (the lamp's aim)
    const still = h => h.replace(/(<circle id="bIn") cx="[^"]*" cy="[^"]*"/, '$1').replace(/(<rect id="dk[LR]") width="[^"]*"/g, '$1').replace(/(<g id="pinThrow") transform="[^"]*"/, '$1');
    // where they part: a little of each from the first character that differs
    const at = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return ` at ${i}: drawn ${JSON.stringify(b.slice(Math.max(0, i - 40), i + 80))} / fresh ${JSON.stringify(a.slice(Math.max(0, i - 40), i + 80))}`; };
    { const a = still(norm('svg', f.s)), b = still(scene().innerHTML); if (a !== b) out.push('room picture' + at(a, b)); }
    // a lifted hatch shows its underside by its pose, not by a redraw
    { const un = h => h.replace(/(<g class="under") style="[^"]*"/, '$1'), a = un(norm('svg', f.leaf)), b = un($('leaf').innerHTML); if (a !== b) out.push('door leaf' + at(a, b)); }
    const shelf = [...document.querySelectorAll('#inv .slot[data-item]')].map(e => e.dataset.item).join(',');
    if (shelf !== f.shelf) out.push(`shelf shows ${shelf || 'nothing'}, carrying ${f.shelf || 'nothing'}`);
    return out;
  }
  function snap() {
    const r = run();
    return { view: r.view, done: Object.keys(r.done).filter(k => r.done[k]).sort(), items: [...r.items], held: r.held, escaped: !!r.escaped,
      pz: JSON.stringify(r.pz), cap: $('cap').textContent, capOn: $('cap').classList.contains('on'), flags: JSON.stringify(r.flags),
      screen: ll().S.screen, cel: !$('cel').hidden, done_card: !$('done').hidden, inspect: !$('inspect').hidden };
  }
  const plain = s => s && JSON.parse(JSON.stringify(s));
  function next() { const s = E().nextStep(L(), run()); return s ? plain(s) : null; }
  function level() {
    const Lv = L();
    return { id: Lv.id, type: Lv.type, name: Lv.name, walls: Lv.walls, views: Lv.views, steps: plain(Lv.steps), spots: plain(Lv.spots), items: plain(Lv.items), plan: E().plan(Lv), light: Lv.light || {} };
  }
  // where to tap to hit a spot: its middle if a finger there lands on it, else the first point inside that does
  function spotTap(id) {
    const Lv = L(), sp = E().spot(Lv, id), el = scene().querySelector(`[data-spot="${id}"]`);
    if (!el) return { ok: false, why: 'not on screen' };
    const b = el.getBoundingClientRect(), r = { left: b.left, top: b.top, right: b.right, bottom: b.bottom, width: b.width, height: b.height }, pts = points(r);   // where it is drawn: a rectangle, or its outline on a box
    const mid = what(...pts[0]);
    for (const p of pts) { const w = what(...p); if (w.kind === 'spot' && w.id === id) return { ok: true, x: p[0], y: p[1], mid: p === pts[0], midHits: mid, rect: r }; }
    return { ok: false, why: 'no point of it can be tapped', midHits: mid, rect: r };
  }
  // where to tap a lock control (and for a wheel, its part above (dir -1) or below (dir 1))
  function pzTap(key, dir) {
    const g = [...scene().querySelectorAll('[data-pz]')].find(e => e.dataset.pz === String(key));
    if (!g) return { ok: false, why: `no control ${key}` };
    const part = dir != null ? g.querySelector(`[data-dir="${dir}"]`) || g : g;
    const r = part.getBoundingClientRect(), pts = points(r, 3);
    for (const p of pts) { const w = what(...p); if (w.kind === 'pz' && w.id === String(key) && (dir == null || !g.querySelector('[data-dir]') || +w.dir === dir)) return { ok: true, x: p[0], y: p[1], mid: p === pts[0], midHits: what(...pts[0]), rect: { left: r.left, top: r.top, width: r.width, height: r.height } }; }
    return { ok: false, why: `control ${key}${dir != null ? ' dir ' + dir : ''} cannot be tapped`, midHits: what(...pts[0]) };
  }
  function elTap(id) { const el = $(id); if (!shown(el)) return { ok: false, why: id + ' not shown' }; const r = el.getBoundingClientRect(), p = [(r.left + r.right) / 2, (r.top + r.bottom) / 2], w = what(...p); return { ok: w.kind === 'chrome' && (w.id === id || el.contains(document.elementFromPoint(...p))), x: p[0], y: p[1], disabled: !!el.disabled, midHits: w }; }
  function itemTap(it) { const el = $('inv').querySelector(`[data-item="${it}"]`); if (!el) return { ok: false, why: `${it} not on the shelf` }; const r = el.getBoundingClientRect(), p = [(r.left + r.right) / 2, (r.top + r.bottom) / 2]; return { ok: el.contains(document.elementFromPoint(...p)), x: p[0], y: p[1] }; }
  // put a run in place and draw a view of it, as if the player had got there
  function setState(id, done, view, extra = {}) {
    const Lv = E().level(id), r = E().freshRun(Lv);
    for (const sid of done) { const s = E().step(Lv, sid); if (s && !r.done[sid]) E().apply(Lv, r, s); }
    // a lock opened shows its answer, as it does once a player has opened it
    for (const s of Lv.steps) if (s.kind === 'solve' && r.done[s.id]) r.pz[s.id] = { v: s.pz.type === 'keypad' ? s.pz.answer : [...s.pz.answer] };
    r.escaped = false; Object.assign(r, extra); r.view = view || r.view;
    ll().S.runs[id] = r; ll().goPlay(id); $('cap').classList.remove('on');
    for (const id of ['hints', 'inspect', 'done', 'cel', 'pauseCover']) if ($(id)) $(id).hidden = true;
    return snap();
  }
  // the clue spots and lit state of a dark room, for the light
  const dark = () => E().isDark(L(), run(), run().view), lightR = () => E().lightR(L(), run());
  const beam = () => ll().beam;
  function mark(x, y, label = '') {
    const d = document.createElement('div'); d.className = '__mark';
    d.style.cssText = `position:fixed;z-index:99999;left:${x - 9}px;top:${y - 9}px;width:18px;height:18px;border-radius:50%;border:3px solid #ff2d6a;box-shadow:0 0 0 2px #fff;pointer-events:none`;
    if (label) { const t = document.createElement('b'); t.textContent = label; t.style.cssText = 'position:absolute;left:20px;top:-4px;white-space:nowrap;font:700 12px sans-serif;color:#fff;background:#ff2d6acc;padding:1px 4px;border-radius:4px'; d.appendChild(t); }
    document.body.appendChild(d);
  }
  function box(r, label, col = '#ff2d6a') {
    const d = document.createElement('div'); d.className = '__mark';
    d.style.cssText = `position:fixed;z-index:99998;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border:2px solid ${col};background:${col}22;pointer-events:none;font:700 10px sans-serif;color:#fff;text-shadow:0 0 2px #000,0 0 2px #000;overflow:visible`;
    d.textContent = label; document.body.appendChild(d);
  }
  const unmark = () => document.querySelectorAll('.__mark').forEach(e => e.remove());
  return { what, scrRect, points, snap, stale, next, level, spotTap, pzTap, elTap, itemTap, setState, dark, lightR, beam, toScr, toView, mark, box, unmark, shown };
})();
