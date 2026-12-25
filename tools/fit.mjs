// Fit: on phone screens upright and on their side, with the phone's system bars over the page (safe-area insets),
// everything a player must tap is wholly on the screen clear of the bars, not cut off, not covered at its middle,
// and big enough: the main screen, each kind's level map (every stop, scrolled to), every view of every level fresh,
// halfway and with everything done (things in the picture, lock controls, shelf, arrows, Step back, clock, header),
// and every layer: hints, an item close up, pause, each Menu tab with its confirm steps, and the escaped card.
//
//   node tools/fit.mjs [--sizes 360x640,...] [--levels inn,attic] [--no-insets] [--dir <game folder>] [--out <folder>]
//
// Default sizes: 360x640 360x780 412x915 390x844 upright, 915x412 780x360 on the side. Default bars: upright 32 px
// above and 24 below; on the side 32 at each side and 16 below. Writes <out>/fit/fit.md and .json, and a screenshot
// of each screen with a problem (red: fails, amber: warns, green: fine). Exit code 1 if anything fails.
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { args, launch, serve, phone, openGame, ensureDir, slug, ROOT } from './lib/harness.mjs';

const o = args({ out: join(ROOT, 'tools', 'out'), sizes: '360x640,360x780,412x915,390x844,915x412,780x360' });
const out = o.out + '/fit';
await ensureDir(out);
const srv = await serve(o.dir, o.port), browser = await launch();
const found = [];
const KEY = 'lilacLantern18';

for (const size of o.sizes) {
  const [w, h] = size, sz = size.join('x'), side = w > h;
  const ins = o['no-insets'] ? { top: 0, right: 0, bottom: 0, left: 0 } : side ? { top: 0, right: 32, bottom: 16, left: 32 } : { top: 32, right: 0, bottom: 24, left: 0 };
  const { ctx, page } = await phone(browser, size);
  for (const f of ['probe.js', 'checks.js']) await page.addInitScript({ path: join(ROOT, 'tools', 'lib', f) });
  await (await ctx.newCDPSession(page)).send('Emulation.setSafeAreaInsetsOverride', { insets: ins });
  await openGame(page, srv.url);
  const check = async (label, fn, arg) => {
    const res = await page.evaluate(fn, arg);
    if (!res.issues.length) return;
    for (const b of res.boxes) await page.evaluate(([r, l, c]) => __probe.box(r, l, c), [b.r, b.id, b.col]);
    const shot = `${out}/${slug(`${sz}-${label}`)}.png`;
    await page.screenshot({ path: shot }); await page.evaluate(() => __probe.unmark());
    for (const i of res.issues) found.push({ ...i, size: sz, where: label, shot });
  };
  const ctl = (sel, label, opt = {}) => check(label, ([sel, label, ins, opt]) => __checkControls(sel, label, ins, opt), [sel, label, ins, opt]);
  const HEAD = '.top button';
  const PLAY = `${HEAD}, #zoomOut, #pauseBtn, #turnL, #turnR, #inv .slot[data-item], #hintBtn`;

  // the main screen, each doorway brought to the middle
  const kinds = await page.evaluate(() => __ll.E.TYPE_ORDER);
  for (let i = 0; i < kinds.length; i++) {
    await page.evaluate(i => { __ll.goHome(); document.querySelector(`#doorDots [data-i="${i}"]`).click(); }, i); await page.waitForTimeout(150);
    // the room itself runs under the bars on purpose (it is tapped anywhere); its words are checked in tests/ui.html
    await ctl(`${HEAD}, #doorPrev:not(:disabled), #doorNext:not(:disabled), #enter`, `home ${kinds[i]}`);
    await ctl('#doorDots button', `home ${kinds[i]} dots`, { most: 'warn' });
  }
  // each kind's map, all open (every level but the last escaped), every stop scrolled to
  await page.evaluate(KEY => { const S = __ll.S; for (const L of __ll.E.LEVELS) if (L.n < __ll.E.levelsOf(L.type).length) { S.esc[L.id] = 1; S.best[L.id] = { t: 95, h: 2 }; } __ll.save(); }, KEY);
  for (const t of kinds) { await page.evaluate(t => __ll.goLevels(t), t); await page.waitForTimeout(80); await ctl(`${HEAD}, #path .node:not(.soon)`, `map ${t}`, { scroll: true }); }

  // every view of every level: fresh, halfway, all done but the escape
  const ids = o.levels || await page.evaluate(() => __ll.E.LEVELS.map(L => L.id));
  for (const id of ids) {
    const stages = await page.evaluate(id => { const L = __ll.E.level(id), p = __ll.E.plan(L); return { fresh: [], half: p.slice(0, Math.floor(p.length / 2)), done: p.slice(0, -1) }; }, id);
    const views = await page.evaluate(id => Object.keys(__ll.E.level(id).views), id);
    for (const [st, order] of Object.entries(stages)) for (const v of views) {
      await page.evaluate(([id, order, v]) => __probe.setState(id, order, v), [id, order, v]); await page.waitForTimeout(25);
      const label = `${id} ${v} ${st}`;
      await check(label, ([ins, label]) => { const a = __checkView(ins), b = __checkControls('.top button, #zoomOut, #pauseBtn, #turnL, #turnR, #inv .slot[data-item], #hintBtn', label, ins);
        return { issues: [...a.issues.map(i => ({ ...i, msg: `${label}: ${i.msg}` })), ...b.issues], boxes: [...a.boxes, ...b.boxes] }; }, [ins, label]);
    }
  }

  // the layers, over a level halfway through
  await page.evaluate(() => { const L = __ll.E.level('inn'), p = __ll.E.plan(L); __probe.setState('inn', p.slice(0, 6), L.walls[0]); });
  await page.evaluate(() => document.getElementById('hintBtn').click()); await page.waitForTimeout(60);
  for (let k = 0; k < 4; k++) { await ctl('#hints button', `hints, ${k} folds open`, { scroll: true }); await page.evaluate(() => document.getElementById('hShow')?.click()); await page.waitForTimeout(40); }
  await page.evaluate(() => document.getElementById('hintX').click());
  await page.evaluate(() => { const it = __ll.run.items[0]; __ll.run.held = null; const b = () => document.querySelector(`#inv [data-item="${it}"]`); b().click(); b().click(); }); await page.waitForTimeout(60);
  await ctl('#inspect button', 'item close up');
  await page.evaluate(() => document.getElementById('iKeep').click());
  await page.evaluate(() => document.getElementById('pauseBtn').click()); await page.waitForTimeout(60);
  await ctl('#pauseCover button', 'paused');
  await page.evaluate(() => document.getElementById('resume').click());
  const tabs = await page.evaluate(() => { document.getElementById('menuBtn').click(); return [...document.querySelectorAll('.tab')].map(t => t.dataset.tab); });
  await page.waitForTimeout(80);
  for (const t of tabs) {
    await page.evaluate(t => document.querySelector(`.tab[data-tab="${t}"]`).click(), t); await page.waitForTimeout(50);
    await ctl('#menu button, #menu [role=switch], #menu [role=tab]', `menu ${t}`, { scroll: true });
    for (const [open, label] of [['restart', 'start again'], ['progReset', 'reset all']]) {
      const there = await page.evaluate(id => { const b = document.getElementById(id); if (!b || !b.getClientRects().length || b.closest('[hidden]')) return false; b.click(); return true; }, open);
      if (!there) continue;
      await page.waitForTimeout(40);
      await ctl('#menu .dbody:not([hidden]) button', `menu ${t}, ${label} asks`, { scroll: true });
      await page.evaluate(id => document.getElementById(id).click(), open === 'restart' ? 'restartNo' : 'progNo');
    }
  }
  await page.evaluate(() => document.getElementById('menuClose').click()); await page.waitForTimeout(60);
  // the escaped card: play the last step of the Inn for real
  await page.evaluate(() => { const L = __ll.E.level('inn'), p = __ll.E.plan(L); __probe.setState('inn', p.slice(0, -1), 'door'); __ll.run.held = 'doorKey'; __ll.goPlay('inn');
    document.querySelector('#scene [data-spot="keyhole"]').dispatchEvent(new MouseEvent('click', { bubbles: true })); });
  await page.waitForTimeout(300); await page.evaluate(() => document.getElementById('cel').click()); await page.waitForTimeout(150);
  await ctl('#done button', 'escaped card');
  if (page.errors.length) found.push({ kind: 'fail', size: sz, where: 'page', msg: 'page errors: ' + page.errors.join(' | ') });
  console.log(`${sz}: ${found.filter(f => f.size === sz && f.kind === 'fail').length} failures, ${found.filter(f => f.size === sz && f.kind === 'warn').length} warnings`);
  await ctx.close();
}
await browser.close(); srv.close();

// one line per problem, with every size and place it shows
const g = new Map();
for (const f of found) { const k = f.kind + '|' + f.msg.replace(/^(\w+ \w+) (fresh|half|done): /, '$1: ').replace(/^\w+ \w+: (#\w+)/, 'in a level: $1').replace(/^home \w+ dots/, 'home dots').replace(/\([-\d, ]+( in [-\d, ]+)?\)/g, '').replace(/\d+ x \d+ px/, 'N px'); const x = g.get(k) || { kind: f.kind, msg: f.msg.replace(/^\w+ \w+ (fresh|half|done): (#\w+)/, 'in a level: $2'), sizes: new Set(), shot: f.shot, n: 0 }; x.sizes.add(f.size); x.n++; g.set(k, x); }
const list = [...g.values()].sort((a, b) => (a.kind === 'fail' ? 0 : 1) - (b.kind === 'fail' ? 0 : 1));
const fails = list.filter(x => x.kind === 'fail').length;
await writeFile(out + '/fit.md', ['# Fit', '', `${fails} failures, ${list.length - fails} warnings. Bars: ${o['no-insets'] ? 'none' : 'upright 32 above, 24 below; sideways 32 each side, 16 below'}.`, '',
  ...list.map(x => `- **${x.kind}** ${x.msg} [${[...x.sizes].join(', ')}${x.n > x.sizes.size ? `; ${x.n} times` : ''}]${x.shot ? ` ([shot](${x.shot}))` : ''}`)].join('\n'));
await writeFile(out + '/fit.json', JSON.stringify(list.map(x => ({ ...x, sizes: [...x.sizes] })), null, 1));
for (const x of list) console.log(`  ${x.kind === 'fail' ? 'x' : '-'} ${x.msg} [${[...x.sizes].join(', ')}]`);
console.log(`\n${fails} failures, ${list.length - fails} warnings. Report: ${out}/fit.md`);
process.exit(fails ? 1 : 0);
