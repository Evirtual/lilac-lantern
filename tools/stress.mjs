// Stress: a player who does not wait. For every step of every level that moves something on screen (taking, using,
// opening, going close), with the animations on, on a touch phone: the run is set to just before the step, on its view,
// with its item in hand, and the step's thing is tapped; then, while it moves, one of:
//   again     the same place tapped again at once (a double tap: the second tap may do the next thing there, such as
//             take what the first uncovered)
//   other     a turn arrow, or Step back in a close-up, tapped at once
//   menu      the Menu opened while it moves, and closed again
//   away      the app sent to the background (the page hidden and frozen, as Android does) and back
//   reload    the page reloaded while it moves (the app killed and opened again)
//   reduced   no disturbance, but the phone asks for reduced motion
// Once it settles it checks: the step is done once (for reload: done or not, but whole), nothing else changed, the item
// is on the shelf or gone as the rules say, an escape is counted once and kept (the next level opens) whatever happened, no flying copy or ghost picture is left over, the screen is the state
// (the picture, the door and the shelf drawn fresh from the run are what shows), and the page threw no error.
// A picture is kept of each failure, and of the moment the Menu closes over a moving thing (for a person to look at).
//
//   node tools/stress.mjs [--levels inn,attic] [--only again,menu] [--size 412x915] [--slow 4 (CPU four times slower)] [--dir <game folder>] [--out <folder>]
//
// Writes <out>/stress/stress.md and .json. Exit code 1 if anything failed.
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { args, launch, serve, phone, openGame, ensureDir, slug, ROOT } from './lib/harness.mjs';

const o = args({ out: join(ROOT, 'tools', 'out'), size: '412x915' });
const out = o.out + '/stress', size = String(o.size).split('x').map(Number);
const KINDS = o.only ? String(o.only).split(',') : ['again', 'other', 'menu', 'away', 'reload', 'reduced'];
await ensureDir(out);
const srv = await serve(o.dir, o.port), browser = await launch();
const report = [], counts = {};

async function newPhone(reduced) {
  const { ctx, page } = await phone(browser, size);
  if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript({ path: join(ROOT, 'tools', 'lib', 'probe.js') });
  const cdp = await ctx.newCDPSession(page);
  if (o.slow) await cdp.send('Emulation.setCPUThrottlingRate', { rate: +o.slow });   // --slow 4: a phone four times slower
  await openGame(page, srv.url, { fast: false });
  return { ctx, page, cdp };
}
const P = (page, fn, ...a) => page.evaluate(([fn, a]) => __probe[fn](...a), [fn, a]);
const settle = async page => { await page.waitForFunction(() => !window.__ll.busy && !document.querySelector('.flyer, .ghost'), null, { timeout: 6000 }).catch(() => {}); await page.waitForTimeout(700); };

let ph = await newPhone(false), phR = KINDS.includes('reduced') ? await newPhone(true) : null;
const ids = o.levels || await ph.page.evaluate(() => __ll.E.LEVELS.map(L => L.id));
for (const id of ids) {
  const steps = await ph.page.evaluate(id => { const E = __ll.E, L = E.level(id);
    return E.plan(L).map((sid, k) => { const s = E.step(L, sid); return { k, id: s.id, kind: s.kind, spot: s.spot || null, item: s.item || null, escape: !!s.escape, light: !!(s.beam || s.lamp), view: s.spot ? E.spot(L, s.spot).view : s.view }; }); }, id);
  const plan = steps.map(s => s.id);
  counts[id] = { steps: steps.length, tried: 0, failed: 0, skipped: [] };
  for (const s of steps) {
    if (!s.spot || !['take', 'use', 'open'].includes(s.kind)) { counts[id].skipped.push(`${s.id} (${s.kind}: nothing tapped flies)`); continue; }
    if (s.light) { counts[id].skipped.push(`${s.id} (found by holding a light on it: dragtouch and playtap do that)`); continue; }
    for (const kind of KINDS) {
      let cur = kind === 'reduced' ? phR : ph;
      const { page, cdp } = cur, errs0 = page.errors.length;
      // just before the step, its item in hand
      const before = await P(page, 'setState', id, plan.slice(0, s.k), s.view, {});
      if (s.item && s.kind === 'use') await page.evaluate(it => { __ll.run.held = it; __ll.goPlay(__ll.L.id); }, s.item);
      await page.waitForTimeout(250);
      const wants = await page.evaluate(([id, sid]) => { const E = __ll.E, L = E.level(id), r = JSON.parse(JSON.stringify(__ll.run)); E.apply(L, r, E.step(L, sid));
        const out = x => ({ done: Object.keys(x.done).filter(k => x.done[k]).sort(), items: [...x.items].sort() });
        // two taps: the second lands on whatever shows under the finger now (often the thing the first uncovered): any one
        // step ready after the first, done by the rules
        const one = out(r), two = r.escaped ? [] : L.steps.filter(x => E.ready(L, r, x) && x.kind !== 'solve').map(x => { const q = JSON.parse(JSON.stringify(r)); E.apply(L, q, x); return out(q); });
        return { one, two }; }, [id, s.id]);
      const want = kind === 'again' ? null : wants.one;
      const esc0 = await page.evaluate(id => __ll.S.esc[id] || 0, id);
      const t = await P(page, 'spotTap', s.spot);
      // the browser sometimes loses the room under #view (js/app.js, the pointerdown on #view): no place in it is found by the
      // probe, but a finger must still do the step. So it is tapped all the same, in its middle, and judged as any other tap
      if (!t.ok && t.rect && t.midHits?.id === 'view') { counts[id].lost = (counts[id].lost || 0) + 1; Object.assign(t, { ok: true, x: (t.rect.left + t.rect.right) / 2, y: (t.rect.top + t.rect.bottom) / 2 }); }
      if (!t.ok) { const why = await page.evaluate(r => { const x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2, d = e => e.id || e.tagName + '.' + String(e.className?.baseVal ?? e.className); const cs = id => { const e = document.getElementById(id), c = e && getComputedStyle(e); return c ? `${id}: ${c.display}/${c.visibility}/pe=${c.pointerEvents}/op=${c.opacity}/tf=${c.transform}` : id + ' missing'; };
        return { under: document.elementsFromPoint(x, y).slice(0, 6).map(d), view: [...document.getElementById('view').children].map(d).join(' '), styles: ['stage', 'scene', 'view'].map(cs).join('; '), scenes: document.querySelectorAll('[id=scene]').length, at: [Math.round(x), Math.round(y)], stage: (b => [b.x, b.y, b.width, b.height].map(Math.round))(document.getElementById('stage').getBoundingClientRect()), win: [innerWidth, innerHeight], busy: __ll.busy, paused: __ll.paused, body: document.body.className }; }, t.rect || { left: 0, right: 0, top: 0, bottom: 0 });
        const shot = `${out}/${slug(`${id}-${s.k}-${s.id}-${kind}-untappable`)}.png`; await page.screenshot({ path: shot }); report.push({ kind: 'fail', level: id, step: s.id, how: kind, msg: `${s.spot} cannot be tapped (${t.why}; a finger at its middle lands on ${JSON.stringify(t.midHits)}; under it ${JSON.stringify(why)})`, shot }); counts[id].failed++; continue; }
      counts[id].tried++;
      let shot = null;
      await page.touchscreen.tap(t.x, t.y);
      if (kind === 'again') { await page.waitForTimeout(40); await page.touchscreen.tap(t.x, t.y); }
      if (kind === 'other') { await page.waitForTimeout(90); const e = await P(page, 'elTap', 'zoomOut'); const e2 = e.ok ? e : await P(page, 'elTap', 'turnR'); if (e2.ok) await page.touchscreen.tap(e2.x, e2.y); }
      if (kind === 'menu') {
        await page.waitForTimeout(150); await page.click('#menuBtn').catch(() => {}); await page.waitForTimeout(500); await page.click('#menuClose').catch(() => {});
        await page.waitForTimeout(60); shot = `${out}/${slug(`${id}-${s.k}-${s.id}-menu-closed`)}.png`; await page.screenshot({ path: shot });
      }
      if (kind === 'away') {
        await page.waitForTimeout(150);
        await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); });
        await cdp.send('Page.setWebLifecycleState', { state: 'frozen' }); await new Promise(r => setTimeout(r, 1500)); await cdp.send('Page.setWebLifecycleState', { state: 'active' });
        await page.evaluate(() => { delete document.hidden; delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')); });
      }
      if (kind === 'reload') {
        await page.waitForTimeout(150); await page.reload(); await page.waitForFunction(() => window.__ll && document.fonts.status === 'loaded', null, { timeout: 15000 }); await page.evaluate(() => { __ll.fast = false; });
        await page.evaluate(id => __ll.goPlay(id), id);
      }
      const t0 = Date.now(); await settle(page); const took = Date.now() - t0 - 700;
      const a = await P(page, 'snap'), bad = [];
      const items = [...a.items].sort();
      const is = w => JSON.stringify(a.done) === JSON.stringify(w.done) && JSON.stringify(items) === JSON.stringify(w.items);
      // a double tap is two taps: the step, and then what a tap on the same thing does next by the rules (or nothing, if the
      // second came while the game was busy). After a reload an escaped level starts again fresh (a replay): its win must be kept
      const fresh = a.done.length === 0;
      const isWant = is(wants.one) || (kind === 'again' && wants.two.some(is)) || (kind === 'reload' && s.escape && fresh);
      const isBefore = JSON.stringify(a.done) === JSON.stringify([...before.done].sort()) && JSON.stringify(items) === JSON.stringify([...before.items].sort());
      if (!(isWant || (kind === 'reload' && isBefore))) bad.push(`after: steps ${JSON.stringify(a.done.filter(x => !before.done.includes(x)))} done, shelf ${JSON.stringify(items)} (wanted steps ${JSON.stringify(wants.one.done.filter(x => !before.done.includes(x)))}, shelf ${JSON.stringify(wants.one.items)}${kind === 'again' ? ' or, two taps, that and one more step ready then' : ''})`);
      const left = await page.evaluate(() => ({ fly: document.querySelectorAll('.flyer').length, ghost: document.querySelectorAll('.ghost').length, busy: __ll.busy }));
      if (s.escape) { const esc1 = await page.evaluate(id => __ll.S.esc[id] || 0, id); if (esc1 !== esc0 + 1) bad.push(`the escape was counted ${esc1 - esc0} times (wanted once)`); }
      if (left.fly) bad.push(`${left.fly} flying copy left on screen`);
      if (left.ghost) bad.push(`${left.ghost} ghost picture left on screen`);
      if (left.busy) bad.push('the game still busy: taps are ignored');
      if (a.screen === 'play' && !a.escaped) { const st = await P(page, 'stale'); if (st.length) bad.push('the screen is not the state: ' + st.join(', ')); }
      if (kind === 'reduced' && took > 1600) bad.push(`with reduced motion it took ${took} ms to settle`);
      const errs = page.errors.slice(errs0); if (errs.length) bad.push('page errors: ' + errs.join(' | '));
      if (bad.length) { counts[id].failed++; const p = `${out}/${slug(`${id}-${s.k}-${s.id}-${kind}`)}.png`; await page.screenshot({ path: p }); report.push({ kind: 'fail', level: id, step: s.id, how: kind, msg: bad.join('; '), shot: p }); }
      else if (shot) report.push({ kind: 'look', level: id, step: s.id, how: kind, msg: 'the moment the Menu closed while it moved', shot });
      // an escape ends the level: a new phone, so the next step starts from a page in play
      if (s.escape || a.escaped || a.cel || a.done_card) {
        await cur.ctx.close(); const n = await newPhone(kind === 'reduced'); if (kind === 'reduced') phR = n; else ph = n;
      }
    }
  }
  console.log(`${id}: ${counts[id].tried} disturbed taps, ${counts[id].failed} failed${counts[id].lost ? `, ${counts[id].lost} with the room lost by the browser` : ''}; not tried: ${counts[id].skipped.length}`);
}
await browser.close(); srv.close();
const fails = report.filter(x => x.kind === 'fail');
const md = ['# Stress: a player who does not wait', '', `${fails.length} failures. Disturbances: ${KINDS.join(', ')}. ${size.join('x')}, animations on.`, '',
  '| level | steps | disturbed taps | failed | not tried |', '|---|---|---|---|---|', ...Object.entries(counts).map(([id, c]) => `| ${id} | ${c.steps} | ${c.tried} | ${c.failed} | ${c.skipped.join(', ')} |`), '',
  ...report.map(x => `- **${x.kind}** ${x.level} ${x.step} (${x.how}): ${x.msg}${x.shot ? ` ([shot](${x.shot}))` : ''}`)].join('\n');
await writeFile(out + '/stress.md', md); await writeFile(out + '/stress.json', JSON.stringify({ counts, report }, null, 1));
console.log(`\n${fails.length} failures. Report: ${out}/stress.md`);
for (const x of fails) console.log(`  x ${x.level} ${x.step} (${x.how}): ${x.msg}`);
process.exit(fails.length ? 1 : 0);
