// Hit checks: every view of every level, in every state it can be in on the way out (each step of the plan, plus
// states from random orders of the steps), on touch phones. For each thing you can tap it asks the screen
// (document.elementFromPoint) what a finger at its middle, and at points across it, lands on:
//   fail  its middle lands on another thing, on the game's controls (top bar, clock, Step back, arrows, shelf, hint),
//         or off the screen; no point of it can be tapped; a thing that should be hidden can still be tapped;
//         a glint lies outside its thing; a lock control's middle is covered
//   warn  under 40 css px across (a finger is about 45); its middle sits under where captions show, or within 16 px
//         of the side of the screen (where Android's back swipe starts); less than half of it can be tapped
//
//   node tools/hitcheck.mjs [--levels attic] [--sizes 412x915,360x780] [--walks 12] [--insets 32,0,24,0] [--dir <game folder>] [--out <folder>]
//   --insets top,right,bottom,left: the phone's system bars (safe-area insets), in css px; nothing to tap may sit under them
//
// Writes <out>/hitcheck/hitcheck.md and .json, and a screenshot of each view with a problem, every thing you can
// tap outlined (red: fails, amber: warns, green: fine). Exit code 1 if anything fails.
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { args, launch, serve, phone, openGame, ensureDir, slug, ROOT } from './lib/harness.mjs';

const o = args({ out: join(ROOT, 'tools', 'out'), walks: 12 });
if (o.insets && o.insets !== true) { const [top, right, bottom, left] = String(o.insets).split(',').map(Number); o.insets = { top, right, bottom, left }; } else o.insets = null;
const out = o.out + '/hitcheck';
await ensureDir(out);
const srv = await serve(o.dir, o.port), browser = await launch();
const found = [];

for (const size of o.sizes) {
  const sz = size.join('x');
  const { page } = await phone(browser, size);
  await page.addInitScript({ path: join(ROOT, 'tools', 'lib', 'probe.js') }); await page.addInitScript({ path: join(ROOT, 'tools', 'lib', 'checks.js') });
  if (o.insets) await (await page.context().newCDPSession(page)).send('Emulation.setSafeAreaInsetsOverride', { insets: o.insets });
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
      const res = await page.evaluate(ins => __checkView(ins), o.insets);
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

