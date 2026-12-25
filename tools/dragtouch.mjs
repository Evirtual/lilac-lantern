// The light in the dark, dragged by a real finger (touch events, as a phone sends them; a mouse or made-up pointer
// events do not show a drag the browser takes for a scroll). For every dark level, on every dark wall, carrying a light:
//   - a slow drag and a quick one: no pointercancel, the light follows the finger along the way and stays where it
//     is let go; nothing else happens (no step done, nothing taken or used, no view change, the page never scrolls)
//   - a drag across a mark that needs the light held on it does not find it; holding the light on it does
//   - a drag that starts away from the light: it glides there over a few frames, it does not jump
//   - the four corners of the room on screen can be lit, the bottom ones too
//   - a tap still does what a tap does
//
//   node tools/dragtouch.mjs [--levels theatre] [--sizes 412x915,360x780] [--dir <game folder>]
// Fails (exit code 1) on any of those.
import { join } from 'node:path';
import { args, launch, serve, phone, openGame, ROOT } from './lib/harness.mjs';

const o = args();
const sizes = o.sizes;
const srv = await serve(o.dir, o.port), browser = await launch();
const fails = [], log = m => console.log(m), fail = m => { fails.push(m); console.log('  x ' + m); };

for (const size of sizes) {
  const { page } = await phone(browser, size, { scale: 1.5 });
  await page.addInitScript({ path: join(ROOT, 'tools', 'lib', 'probe.js') });
  await openGame(page, srv.url, { fast: false });
  const cdp = await page.context().newCDPSession(page);
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const ids = o.levels || await page.evaluate(() => __ll.E.LEVELS.filter(L => L.dark).map(L => L.id));
  for (const id of ids) {
    // the first moment on the way out that a light is carried, on each wall that is dark then
    const info = await page.evaluate(id => {
      const L = __ll.E.level(id), p = __ll.E.plan(L), r = __ll.E.freshRun(L); let k = 0;
      for (; k <= p.length && !__ll.E.lightR(L, r); k++) __ll.E.apply(L, r, __ll.E.step(L, p[k]));
      return { order: p.slice(0, k), walls: L.walls.filter(w => __ll.E.isDark(L, r, w)), R: __ll.E.lightR(L, r),
        beamSteps: L.steps.filter(s => s.beam).map(s => ({ id: s.id, spot: s.spot, view: L.spots.find(x => x.id === s.spot).view, lamp: s.lamp || null })) };
    }, id);
    const label = `${size.join('x')} ${id}`;
    if (!info.walls.length) { fail(`${label}: no dark wall with a light`); continue; }
    for (const wall of info.walls) {
      await page.evaluate(([id, order, wall]) => __probe.setState(id, order, wall), [id, info.order, wall]);
      await page.waitForTimeout(300);
      const L = `${label} ${wall}`;
      const g = await page.evaluate(() => { const v = document.getElementById('view').getBoundingClientRect(); return { l: v.left, t: v.top, r: v.right, b: v.bottom }; });
      const beam = () => page.evaluate(() => ({ ...__ll.beam }));
      const toScr = (x, y) => page.evaluate(([x, y]) => __probe.toScr(x, y), [x, y]);
      const state = () => page.evaluate(() => { const s = __probe.snap(); return JSON.stringify([s.view, s.done, s.items, s.held, s.escaped, scrollY, document.scrollingElement.scrollTop]); });
      const watch = () => page.evaluate(() => { window.__ev = { pointercancel: 0, click: 0 }; for (const t of ['pointercancel', 'click']) document.getElementById('scene').addEventListener(t, () => window.__ev[t]++); });
      // a drag along a line, a move a frame; where the light is on each frame against where the finger points
      async function drag(from, to, n, gap, { lift = true } = {}) {
        await watch(); const before = await state(), path = [];
        await touch('touchStart', ...from); await page.waitForTimeout(gap);
        for (let i = 1; i <= n; i++) { const p = [from[0] + (to[0] - from[0]) * i / n, from[1] + (to[1] - from[1]) * i / n]; await touch('touchMove', ...p); await page.waitForTimeout(gap); path.push({ finger: p, beam: await beam() }); }
        if (lift) { await touch('touchEnd'); await page.waitForTimeout(350); }
        return { before, path, ev: await page.evaluate(() => window.__ev), after: await state() };
      }
      // the light, on the screen
      const beamScr = async () => { const b = await beam(); return toScr(b.x, b.y); };
      const skip = n => (process.env.SKIP || '').includes(n);
      // 1. a slow drag and a quick one, across the room
      for (const [name, n, gap] of skip('1') ? [] : [['slow', 30, 30], ['quick', 6, 16]]) {
        const from = [g.l + (g.r - g.l) * .25, g.t + (g.b - g.t) * .3], to = [g.l + (g.r - g.l) * .75, g.t + (g.b - g.t) * .6];
        const d = await drag(from, to, n, gap);
        if (d.ev.pointercancel) fail(`${L}: ${name} drag: the browser cancelled the finger (pointercancel), so the light stopped following`);
        if (d.ev.click) fail(`${L}: ${name} drag: letting go counted as a tap`);
        if (d.after !== d.before) fail(`${L}: ${name} drag changed the game: ${d.before} -> ${d.after}`);
        const end = await beamScr(), want = [to[0], to[1] - 50 * Math.max(0, Math.min(1, (g.b - to[1]) / 120))];
        const off = Math.hypot(end[0] - want[0], end[1] - want[1]);
        if (off > 6) fail(`${L}: ${name} drag: the light stopped ${off.toFixed(0)} px from where the finger let go`);
        // along the way the light keeps up: never more than a light's width behind once it has caught up
        const lag = [];
        for (const s of d.path.slice(4)) { const b = await toScr(s.beam.x, s.beam.y); lag.push(Math.hypot(b[0] - s.finger[0], b[1] - (s.finger[1] - 50 * Math.max(0, Math.min(1, (g.b - s.finger[1]) / 120))))); }
        const worst = Math.max(...lag);
        if (name === 'slow' && worst > 30) fail(`${L}: slow drag: the light fell ${worst.toFixed(0)} px behind the finger`);
        log(`${L}: ${name} drag, ${n} moves: light ended ${off.toFixed(1)} px from the finger's point, at most ${worst.toFixed(0)} px behind on the way, ${d.ev.pointercancel} cancels`);
      }
      // 2. a drag that lands away from the light: a glide over a few frames, no jump
      if (!skip('2')) {
        const b0 = await beamScr(), far = [b0[0] < (g.l + g.r) / 2 ? g.r - 40 : g.l + 40, Math.min(g.b - 160, b0[1] + 140)];
        // the light's place on every frame, from inside the page
        await page.evaluate(() => { window.__fr = []; const t0 = performance.now(); const f = () => { const b = __ll.beam; window.__fr.push([b.x, b.y]); if (performance.now() - t0 < 600) requestAnimationFrame(f); }; requestAnimationFrame(f); });
        await touch('touchStart', ...far);
        await page.waitForTimeout(700); await touch('touchEnd'); await page.waitForTimeout(200);
        const fr = await page.evaluate(() => window.__fr), scr = []; for (const p of fr) scr.push(await toScr(...p));
        const moves = scr.slice(1).map((p, i) => Math.hypot(p[0] - scr[i][0], p[1] - scr[i][1])).filter(d => d > .5);
        const first = Math.max(0, ...moves), all = Math.hypot(far[0] - b0[0], far[1] - 50 - b0[1]);
        if (first > all * .6) fail(`${L}: a finger away from the light: it jumped ${first.toFixed(0)} of ${all.toFixed(0)} px in one frame`);
        if (moves.length < 3) fail(`${L}: a finger away from the light: it got there in ${moves.length} frames, a jump`);
        if (moves.length > 15) fail(`${L}: a finger away from the light: ${moves.length} frames to get there, slow`);
        const end = await beamScr(); if (Math.hypot(end[0] - far[0], end[1] - (far[1] - 50)) > 6) fail(`${L}: the light did not reach the finger that landed away from it`);
        log(`${L}: landing ${all.toFixed(0)} px away, it glided there in ${moves.length} frames, at most ${first.toFixed(0)} px in one`);
      }
      // 3. the corners of the room on screen can be lit, the bottom ones too
      for (const [cx, cy, name] of skip('3') ? [] : [[g.l + 3, g.t + 3, 'top left'], [g.r - 3, g.t + 3, 'top right'], [g.l + 3, g.b - 3, 'bottom left'], [g.r - 3, g.b - 3, 'bottom right']]) {
        await drag([(g.l + g.r) / 2, (g.t + g.b) / 2], [cx, cy], 12, 16);
        const b = await beamScr(), R = await page.evaluate(R => { const m = document.getElementById('scene').getScreenCTM(); return R * m.a; }, info.R);
        const reach = Math.hypot(b[0] - cx, b[1] - cy);
        if (reach > R * .8) fail(`${L}: the ${name} corner cannot be lit: the light stops ${reach.toFixed(0)} px from it (lights ${(R * .8).toFixed(0)} px round)`);
      }
      // 4. a mark found only by holding the light on it: a drag across it does not find it, holding the light on it does
      // (once a level, each such mark at the moment on the way out that it can be found)
      for (const bs of wall === info.walls[0] ? info.beamSteps : []) {
        const ready = await page.evaluate(([id, sid, lamp]) => { const L = __ll.E.level(id), p = __ll.E.plan(L), before = p.slice(0, p.indexOf(sid));
          __probe.setState(id, before, L.spots.find(x => x.id === L.steps.find(s => s.id === sid).spot).view, lamp ? { held: lamp } : {});
          const r = __ll.run; return (!lamp || r.items.includes(lamp)) && __ll.E.ready(L, r, __ll.E.step(L, sid)) && __ll.E.isDark(L, r, r.view) && __ll.E.lightR(L, r) > 0; }, [id, bs.id, bs.lamp]);
        if (!ready) { fail(`${label}: could not set up the mark ${bs.spot} to test`); continue; }
        await page.waitForTimeout(300);
        const hit = await page.evaluate(sid => __ll.E.spotHit(__ll.L, __ll.run, __ll.E.spot(__ll.L, sid)), bs.spot), c = await toScr(hit[0] + hit[2] / 2, hit[1] + hit[3] / 2);
        // top to bottom through it, from well above to well below (or the other way, near the bottom), at a steady pace
        const R = await page.evaluate(() => __ll.E.lightR(__ll.L, __ll.run) * document.getElementById('scene').getScreenCTM().a), clear = R + hit[3] / 2 * (await page.evaluate(() => document.getElementById('scene').getScreenCTM().a)) + 30;
        const down = c[1] + clear < g.b - 10, ends = down ? [c[1] - clear, c[1] + clear] : [c[1] + Math.min(clear, g.b - 10 - c[1]), c[1] - clear];
        await drag([c[0], ends[0] + 50], [c[0], ends[1] + 50 * Math.max(0, Math.min(1, (g.b - ends[1]) / 120))], 12, 16);
        await page.waitForTimeout(900);
        const found = await page.evaluate(sid => !!__ll.run.done[sid], bs.id);
        if (found) fail(`${label} ${bs.view}: dragging across ${bs.spot} found it, without holding the light there`);
        else {
          const lift = 50 * Math.max(0, Math.min(1, (g.b - c[1]) / 120));
          await drag([c[0] - 60, c[1] + lift], [c[0], c[1] + lift], 8, 16, { lift: false });
          await page.waitForTimeout(1100); await touch('touchEnd'); await page.waitForTimeout(300);
          if (!await page.evaluate(sid => !!__ll.run.done[sid], bs.id)) fail(`${label} ${bs.view}: holding the light on ${bs.spot} did not find it`);
          else log(`${label} ${bs.view}: ${bs.spot}: a drag across it left it alone; holding the light on it found it`);
        }
      }
      await page.evaluate(([id, order, wall]) => __probe.setState(id, order, wall), [id, info.order, wall]); await page.waitForTimeout(300);
      // 5. a tap still acts: tap a thing in the room, the light goes there first and the tap says something
      {
        const sp = await page.evaluate(() => { const E = __ll.E, L = __ll.L, r = __ll.run; const s = E.spotsIn(L, r, r.view).find(sp => !sp.go && !L.steps.some(x => x.spot === sp.id && !r.done[x.id])); return s ? { id: s.id, hit: E.spotHit(L, r, s) } : null; });
        if (sp) {
          const c = await toScr(sp.hit[0] + sp.hit[2] / 2, sp.hit[1] + sp.hit[3] / 2);
          await page.evaluate(() => document.getElementById('cap').classList.remove('on'));
          await watch(); await touch("touchStart", ...c); await page.waitForTimeout(60); await touch("touchEnd"); await page.waitForTimeout(400);
          const said = await page.evaluate(() => ({ on: document.getElementById('cap').classList.contains('on'), t: document.getElementById('cap').textContent }));
          if (!said.on || /Too dark/.test(said.t)) fail(`${L}: a tap on ${sp.id} did not act (${said.t})`);
          else log(`${L}: a tap on ${sp.id} says "${said.t}"`);
        }
      }
    }
  }
  if (page.errors.length) fail(`${size.join('x')}: page errors: ${page.errors.join(' | ')}`);
  await page.context().close();
}
await browser.close(); srv.close();
console.log(`\n${fails.length} failures`);
process.exit(fails.length ? 1 : 0);
