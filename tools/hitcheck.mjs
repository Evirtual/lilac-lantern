// Hit checks: every view of every level, in every state it can be in on the way out (each step of the plan, plus
// states from random orders of the steps), on touch phones. For each thing you can tap it asks the screen
// (document.elementFromPoint) what a finger at its middle, and at points across it, lands on:
//   fail  its middle lands on another thing, on the game's controls (top bar, clock, Step back, arrows, shelf, hint),
//         or off the screen; no point of it can be tapped; a thing that should be hidden can still be tapped;
//         a glint lies outside its thing; a lock control's middle is covered
//   warn  under 40 css px across (a finger is about 45); its middle sits under where captions show, or within 16 px
//         of the side of the screen (where Android's back swipe starts); less than half of it can be tapped
//
//   node tools/hitcheck.mjs [--levels attic] [--sizes 412x915,360x780] [--walks 12] [--dir <game folder>] [--out <folder>]
//
// Writes <out>/hitcheck/hitcheck.md and .json, and a screenshot of each view with a problem, every thing you can
// tap outlined (red: fails, amber: warns, green: fine). Exit code 1 if anything fails.
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { args, launch, serve, phone, openGame, ensureDir, slug, ROOT } from './lib/harness.mjs';

const o = args({ out: join(ROOT, 'tools', 'out'), walks: 12 });
const out = o.out + '/hitcheck';
await ensureDir(out);
const srv = await serve(o.dir, o.port), browser = await launch();
const found = [];

for (const size of o.sizes) {
  const sz = size.join('x');
  const { page } = await phone(browser, size);
  await page.addInitScript({ path: join(ROOT, 'tools', 'lib', 'probe.js') });
  await openGame(page, srv.url);
  const ids = o.levels || await page.evaluate(() => __ll.E.LEVELS.map(L => L.id));
  for (const id of ids) {
    // the states: each step of the plan, and random orders of whatever can be done (seeded, so a run repeats)
    const cases = await page.evaluate(([id, walks]) => {
      const E = __ll.E, L = E.level(id), seen = new Map();
      let seed = 7;
      const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
      const add = order => { const r = E.freshRun(L); for (const sid of order) E.apply(L, r, E.step(L, sid));
        for (const v of Object.keys(L.views)) {
          const sp = E.spotsIn(L, r, v).map(s => s.id + ':' + E.spotHit(L, r, s).join(',')).sort().join(' ');
          const solve = L.steps.find(s => s.kind === 'solve' && s.view === v);
          const key = v + '|' + sp + '|' + (solve ? !!r.done[solve.id] : '') + '|' + E.isDark(L, r, v);
          if (!seen.has(key)) seen.set(key, { view: v, order: [...order] });
        } };
      const plan = E.plan(L);
      for (let i = 0; i < plan.length; i++) add(plan.slice(0, i));   // the escape itself ends the level: not a state to tap in
      for (let w = 0; w < walks; w++) {
        const r = E.freshRun(L), order = [];
        for (let k = 0; k < 200; k++) {
          const can = L.steps.filter(s => !s.escape && E.ready(L, r, s));
          if (!can.length) break;
          const s = can[Math.floor(rnd() * can.length)]; E.apply(L, r, s); order.push(s.id); add(order);
        }
      }
      return [...seen.values()];
    }, [id, +o.walks]);
    let n = 0;
    for (const c of cases) {
      await page.evaluate(([id, order, view]) => __probe.setState(id, order, view), [id, c.order, c.view]);
      await page.waitForTimeout(20);
      const res = await page.evaluate(checkView);
      const issues = res.issues;
      n++;
      if (!issues.length) continue;
      // one screenshot per view and set of problems
      const sig = c.view + issues.map(i => i.msg).join();
      if (found.some(f => f.sig === sig && f.size === sz && f.level === id)) continue;
      for (const b of res.boxes) await page.evaluate(([r, l, col]) => __probe.box(r, l, col), [b.r, b.id, b.col]);
      const shot = `${out}/${slug(`${sz}-${id}-${c.view}-${found.length}`)}.png`;
      await page.screenshot({ path: shot }); await page.evaluate(() => __probe.unmark());
      for (const i of issues) found.push({ ...i, size: sz, level: id, view: c.view, after: c.order.join(' ') || '(fresh)', shot, sig });
    }
    console.log(`${sz} ${id}: ${cases.length} view states checked`);
  }
}
await browser.close(); srv.close();

// the same problem in many states is reported once, with how many states show it
const groups = new Map();
for (const f of found) { const k = `${f.level}|${f.view}|${f.msg}`; const g = groups.get(k) || { ...f, sizes: new Set(), states: 0 }; g.sizes.add(f.size); g.states++; groups.set(k, g); }
const list = [...groups.values()].sort((a, b) => (a.kind === b.kind ? 0 : a.kind === 'fail' ? -1 : 1) || a.level.localeCompare(b.level));
const fails = list.filter(x => x.kind === 'fail');
const md = ['# Hit checks', '', `${fails.length} failures, ${list.length - fails.length} warnings (each once, however many states show it).`, '',
  ...list.map(x => `- **${x.kind}** ${x.level} / ${x.view}: ${x.msg} [${[...x.sizes].join(', ')}; ${x.states} state(s), first after: ${x.after}] ([shot](${x.shot}))`)].join('\n');
await writeFile(out + '/hitcheck.md', md);
await writeFile(out + '/hitcheck.json', JSON.stringify(list.map(x => ({ ...x, sizes: [...x.sizes], sig: undefined })), null, 1));
for (const x of list) console.log(`  ${x.kind === 'fail' ? 'x' : '-'} ${x.level}/${x.view}: ${x.msg} [${[...x.sizes].join(', ')}]`);
console.log(`\n${fails.length} failures, ${list.length - fails.length} warnings. Report: ${out}/hitcheck.md`);
process.exit(fails.length ? 1 : 0);

// ---- runs in the page: one view, as drawn now ----
function checkView() {
  const P = __probe, E = __ll.E, L = __ll.L, r = __ll.run, v = r.view, issues = [], boxes = [];
  const MIN = 40, EDGE = 16;
  const add = (kind, msg) => issues.push({ kind, msg });
  const vw = innerWidth, vh = innerHeight;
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
    if (cx < 0 || cy < 0 || cx > vw || cy > vh) bad('fail', `its middle is off the screen (${cx.toFixed(0)},${cy.toFixed(0)})`);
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
    const cover = new Set(), offs = inner.filter(([x, y]) => x < 0 || y < 0 || x > vw || y > vh).length;
    let own = 0;
    for (const p of inner) { const w = P.what(...p); if (w.kind === 'spot' && w.id === sp.id) own++; else if (w.kind === 'chrome') cover.add(w.id); }
    if (cover.size) bad('warn', `part of it is under the game's ${[...cover].join(', ')}`);
    if (offs) bad('warn', 'part of it is off the screen');
    if (own === 0 && !covered) bad('fail', 'no point of it can be tapped');
    if (Math.min(sr.width, sr.height) < MIN) bad('warn', `small to tap: ${sr.width.toFixed(0)} x ${sr.height.toFixed(0)} px`);
    if (cx < EDGE || cx > vw - EDGE) bad('warn', `its middle is ${Math.min(cx, vw - cx).toFixed(0)} px from the side of the screen`);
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
