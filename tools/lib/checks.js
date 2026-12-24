// Checks that run in the game page (loaded with page.addInitScript, after probe.js). Shared by tools/hitcheck.mjs and tools/fit.mjs.
// one view of a level, as drawn now: every thing to tap in it, and every lock control
window.__checkView = function checkView(ins) {
  ins = ins || { top: 0, right: 0, bottom: 0, left: 0 };
  const P = __probe, E = __ll.E, L = __ll.L, r = __ll.run, v = r.view, issues = [], boxes = [];
  const MIN = 40, EDGE = 16;
  const add = (kind, msg) => issues.push({ kind, msg });
  const vw = innerWidth, vh = innerHeight, safe = { left: ins.left, top: ins.top, right: vw - ins.right, bottom: vh - ins.bottom };
  const out = (x, y) => x < safe.left || y < safe.top || x > safe.right || y > safe.bottom;
  // where a caption shows: measured with a long one, then put back
  const cap = document.getElementById('cap'), was = [cap.textContent, cap.className];
  cap.textContent = 'Close to the flame, letters scratched in the glass: O W L, and more'; cap.classList.add('on');
  const cr = cap.getBoundingClientRect(); cap.textContent = was[0]; cap.className = was[1];
  const shownSpots = E.spotsIn(L, r, v);
  const pending = sp => L.steps.some(s => s.spot === sp.id && !r.done[s.id]);
  for (const sp of shownSpots) {
    const hit = E.spotHit(L, r, sp), sr = P.scrRect(hit), el = document.querySelector(`#scene [data-spot="${sp.id}"]`);
    let worst = 'ok';
    const bad = (kind, msg) => { add(kind, `${sp.id}: ${msg}`); if (kind === 'fail' || worst === 'ok') worst = kind; };
    if (!el) { bad('fail', 'should show but is not in the picture'); continue; }
    const [cx, cy] = [(sr.left + sr.right) / 2, (sr.top + sr.bottom) / 2];
    let covered = false;   // under a small thing on it, which is fine
    if (out(cx, cy)) bad('fail', `its middle is off the screen or under a system bar (${cx.toFixed(0)},${cy.toFixed(0)})`);
    else {
      const m = P.what(cx, cy);
      if (m.kind === 'spot' && m.id !== sp.id) {
        // a small thing on a big one is how the game is drawn: fine while most of the big one is free, or while all that
        // is left there is to pick up the small thing lying on it. Else a player cannot get at what the big one still does
        const inner = P.points({ left: sr.left + sr.width * .1, top: sr.top + sr.height * .1, width: sr.width * .8, height: sr.height * .8, right: 0, bottom: 0 }, 6).slice(1);
        const own = inner.filter(p => { const w = P.what(...p); return w.kind === 'spot' && w.id === sp.id; }).length / inner.length;
        const pickUp = L.steps.some(s => s.spot === m.id && s.kind === 'take' && !r.done[s.id]);
        if (own < .5 && !(pickUp && !pending(sp))) bad(pending(sp) ? 'fail' : 'warn', `its middle lands on ${m.id}; only ${Math.round(own * 100)}% of it can be tapped${pending(sp) ? ', and it still has a part to play' : ''}`);
        else covered = true;
      } else if (m.kind === 'chrome') bad('fail', `its middle is under the game's ${m.id}`);
      else if (m.kind !== 'spot') bad('fail', `its middle lands on ${m.kind}`);
    }
    // a few points inward from the middle: what covers part of it
    const inner = P.points({ left: sr.left + sr.width * .1, top: sr.top + sr.height * .1, width: sr.width * .8, height: sr.height * .8, right: 0, bottom: 0 }, 4).slice(1);
    const cover = new Set(), offs = inner.filter(([x, y]) => out(x, y)).length;
    let own = 0;
    for (const p of inner) { const w = P.what(...p); if (w.kind === 'spot' && w.id === sp.id) own++; else if (w.kind === 'chrome') cover.add(w.id); }
    if (cover.size) bad('warn', `part of it is under the game's ${[...cover].join(', ')}`);
    if (offs) bad(offs / inner.length > .25 ? 'fail' : 'warn', `${Math.round(offs / inner.length * 100)}% of it is off the screen or under a system bar`);
    if (own === 0 && !covered) bad('fail', 'no point of it can be tapped');
    if (Math.min(sr.width, sr.height) < MIN) bad('warn', `small to tap: ${sr.width.toFixed(0)} x ${sr.height.toFixed(0)} px`);
    if (cx < safe.left + EDGE || cx > safe.right - EDGE) bad('warn', `its middle is ${Math.min(cx - safe.left, safe.right - cx).toFixed(0)} px from the side of the screen`);
    if (cx > cr.left && cx < cr.right && cy > cr.top && cy < cr.bottom) bad('warn', 'its middle sits where captions show');
    if (sp.glint) { const [gx, gy] = sp.glint, [x, y, w, h] = hit; if (gx < x || gx > x + w || gy < y || gy > y + h) bad('fail', `its glint (${gx},${gy}) is outside it [${hit}]`); }
    boxes.push({ id: sp.id, r: { left: sr.left, top: sr.top, width: sr.width, height: sr.height }, col: worst === 'fail' ? '#ff2d6a' : worst === 'warn' ? '#ffb020' : '#30e090' });
  }
  // things of this view that should not show now must not be tappable
  const ids = new Set(shownSpots.map(s => s.id));
  for (const el of document.querySelectorAll('#scene [data-spot]')) if (!ids.has(el.dataset.spot)) add('fail', `${el.dataset.spot}: tappable though it should not show now`);
  for (const sp of L.spots.filter(s => s.view === v && !ids.has(s.id))) if (document.querySelector(`#scene [data-spot="${sp.id}"]`)) add('fail', `${sp.id}: hidden, yet in the picture`);
  // glints drawn now sit on something you can tap
  for (const g of document.querySelectorAll('#scene .glint')) {
    const b = g.getBBox(), gx = b.x + b.width / 2, gy = b.y + b.height / 2;
    if (!shownSpots.some(sp => { const [x, y, w, h] = E.spotHit(L, r, sp); return gx >= x && gx <= x + w && gy >= y && gy <= y + h; })) add('fail', `a glint at (${gx.toFixed(0)},${gy.toFixed(0)}) is on nothing you can tap`);
  }
  // lock controls
  for (const g of document.querySelectorAll('#scene [data-pz]')) {
    const b = g.getBoundingClientRect(), k = g.dataset.pz, cx = (b.left + b.right) / 2, cy = (b.top + b.bottom) / 2;
    if (b.left < safe.left - 1 || b.top < safe.top - 1 || b.right > safe.right + 1 || b.bottom > safe.bottom + 1) add('fail', `lock control ${k}: not wholly on the screen (${[b.left, b.top, b.right, b.bottom].map(n => n.toFixed(0))})`);
    const w = P.what(cx, cy);
    if (!(w.kind === 'pz' && w.id === k)) add('fail', `lock control ${k}: its middle lands on ${w.kind === 'spot' ? 'spot ' + w.id : w.kind === 'chrome' ? "the game's " + w.id : w.kind + (w.id ? ' ' + w.id : '')}`);
    if (Math.min(b.width, b.height) < MIN) add('warn', `lock control ${k}: small to tap, ${b.width.toFixed(0)} x ${b.height.toFixed(0)} px`);
    for (const part of g.querySelectorAll('[data-dir]')) {
      const pr = part.getBoundingClientRect(), pw = P.what((pr.left + pr.right) / 2, (pr.top + pr.bottom) / 2);
      if (!(pw.kind === 'pz' && pw.id === k && pw.dir === part.dataset.dir)) add('fail', `lock wheel ${+k + 1}: its ${part.dataset.dir < 0 ? 'upper (turn back)' : 'lower (turn on)'} part lands on ${JSON.stringify(pw)}`);
      if (pr.height < 34) add('warn', `lock wheel ${+k + 1}: its ${part.dataset.dir < 0 ? 'upper (turn back)' : 'lower (turn on)'} part is only ${pr.height.toFixed(0)} px tall`);
    }
    boxes.push({ id: 'pz ' + k, r: { left: b.left, top: b.top, width: b.width, height: b.height }, col: '#30b0ff' });
  }
  return { issues, boxes };
}

// any controls a player must tap (buttons, slots, map stops...) inside root: wholly in the safe part of the screen,
// not cut off by a box around them, not covered at their middle, big enough
window.__checkControls = function checkControls(sel, label, ins, { scroll = false, most = 'fail' } = {}) {
  ins = ins || { top: 0, right: 0, bottom: 0, left: 0 };
  const vw = innerWidth, vh = innerHeight, safe = { left: ins.left, top: ins.top, right: vw - ins.right, bottom: vh - ins.bottom }, issues = [], boxes = [];
  const shown = el => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden' && !el.closest('[hidden]') && +getComputedStyle(el).opacity > .05 && getComputedStyle(el).pointerEvents !== 'none';
  const name = el => (el.id ? '#' + el.id : '') || el.getAttribute('aria-label') || el.dataset.level || el.dataset.item || el.textContent.trim().slice(0, 24) || el.className;
  for (const el of document.querySelectorAll(sel)) {
    if (!shown(el) || el.disabled) continue;
    if (scroll) el.scrollIntoView({ block: 'center', inline: 'nearest' });   // in a list that scrolls: brought into sight first, as a player would
    const n = `${label}: ${name(el)}`, r = el.getBoundingClientRect();
    let worst = 'ok'; const bad = (k, m) => { if (k === 'fail' && most === 'warn') k = 'warn'; issues.push({ kind: k, msg: `${n}: ${m}` }); if (k === 'fail' || worst === 'ok') worst = k; };
    if (r.left < safe.left - 1 || r.top < safe.top - 1 || r.right > safe.right + 1 || r.bottom > safe.bottom + 1)
      bad('fail', `not wholly on the screen${ins.top || ins.bottom || ins.left || ins.right ? ' clear of the system bars' : ''} (${[r.left, r.top, r.right, r.bottom].map(x => x.toFixed(0))} in ${[safe.left, safe.top, safe.right, safe.bottom].map(x => x.toFixed(0))})`);
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const cs = getComputedStyle(a); if (cs.overflow === 'visible' && cs.overflowX === 'visible' && cs.overflowY === 'visible') continue;
      const ar = a.getBoundingClientRect();
      if (r.left < ar.left - 1 || r.top < ar.top - 1 || r.right > ar.right + 1 || r.bottom > ar.bottom + 1) { bad('fail', `cut off by ${a.id ? '#' + a.id : a.className} (${[r.left, r.top, r.right, r.bottom].map(x => x.toFixed(0))} in ${[ar.left, ar.top, ar.right, ar.bottom].map(x => x.toFixed(0))})`); break; }
    }
    const cx = Math.min(Math.max((r.left + r.right) / 2, 0), vw - 1), cy = Math.min(Math.max((r.top + r.bottom) / 2, 0), vh - 1), top = document.elementFromPoint(cx, cy);
    if (!top || !(el === top || el.contains(top))) bad('fail', `its middle is covered by ${top ? (top.id ? '#' + top.id : top.className?.baseVal ?? top.className ?? top.tagName) || top.tagName : 'nothing'}`);
    const m = Math.min(r.width, r.height);
    if (m < 32) bad('fail', `too small to tap: ${r.width.toFixed(0)} x ${r.height.toFixed(0)} px`); else if (m < 40) bad('warn', `small to tap: ${r.width.toFixed(0)} x ${r.height.toFixed(0)} px`);
    boxes.push({ id: name(el), r: { left: r.left, top: r.top, width: r.width, height: r.height }, col: worst === 'fail' ? '#ff2d6a' : worst === 'warn' ? '#ffb020' : '#30e090' });
  }
  return { issues, boxes };
};
