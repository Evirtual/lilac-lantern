// Close-ups in the clear: in every close-up of every level, all that can be tapped (lock keys, things, their tap areas)
// and every word or number written there (a keypad with a code typed, so its display shows digits) must lie whole on
// the screen and under none of the game's controls: the title bar's buttons and words, Step back, the clock, the turn
// arrows, the view's name, the shelf and the hint. The boxes are the drawn shapes themselves, measured on screen, not the app's own idea of
// where the lock is. A close-up is checked as it first opens, and just before each step done in it.
//
//   node tools/clearance.mjs [--levels inn,post] [--sizes 412x704,360x640,704x412] [--dir <game folder>] [--out <folder>]
//
// Default sizes: phone browsers with their bars (412x704, 360x640), full-screen phones (412x915, 360x780), a short phone
// (360x560, the picture shown smaller with the room blurred at its sides), and phones on their side (704x412, 915x412,
// 640x360). Writes <out>/clearance/clearance.md and a screenshot of each close-up with a problem. Exit code 1 on a failure.
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { args, launch, serve, phone, openGame, ensureDir, slug, ROOT } from './lib/harness.mjs';

const o = args({ out: join(ROOT, 'tools', 'out'), sizes: '412x704,360x640,412x915,360x780,360x560,704x412,915x412,640x360' });
const out = o.out + '/clearance';
await ensureDir(out);
const srv = await serve(o.dir, o.port), browser = await launch();
const fails = [], counts = {};

for (const size of o.sizes) {
  const sz = size.join('x'), { ctx, page } = await phone(browser, size);
  await openGame(page, srv.url);
  const ids = o.levels || await page.evaluate(() => __ll.E.LEVELS.map(L => L.id));
  for (const id of ids) {
    // the states: each close-up fresh, and before each step done in one
    const cases = await page.evaluate(id => { const E = __ll.E, L = E.level(id), plan = E.plan(L), ups = Object.keys(L.views).filter(v => L.views[v].up), out = [];
      for (const v of ups) out.push({ view: v, k: 0 });
      plan.forEach((sid, k) => { const s = E.step(L, sid), v = s.view || (s.spot && E.spot(L, s.spot).view); if (v && L.views[v]?.up) out.push({ view: v, k }); });
      return out; }, id);
    for (const c of cases) {
      const r = await page.evaluate(([id, c]) => {
        const E = __ll.E, L = E.level(id); __ll.goPlay(id); const run = __ll.run;
        for (const sid of E.plan(L).slice(0, c.k)) E.apply(L, run, E.step(L, sid));
        // a keypad with a code half typed: the digits on its display must be read too
        for (const s of L.steps) if (s.kind === 'solve' && s.view === c.view && s.pz.type === 'keypad' && !run.done[s.id]) { run.pz ||= {}; run.pz[s.id] = { ...(run.pz[s.id] || {}), v: String(s.pz.answer).slice(0, 3) }; }
        run.view = c.view; __ll.save(); __ll.goPlay(id);
        const sc = document.getElementById('scene'), m = sc.getScreenCTM(), vr = document.getElementById('view').getBoundingClientRect();
        const scr = ([x, y, w, h]) => { const a = new DOMPoint(x, y).matrixTransform(m), b = new DOMPoint(x + w, y + h).matrixTransform(m); return [Math.min(a.x, b.x), Math.min(a.y, b.y), Math.max(a.x, b.x), Math.max(a.y, b.y)]; };
        const bb = e => { const b = e.getBBox(); const t = e.getCTM && sc.getCTM() ? sc.getCTM().inverse().multiply(e.getCTM()) : null;
          const pts = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].map(([x, y]) => t ? new DOMPoint(x, y).matrixTransform(t) : { x, y });
          const xs = pts.map(p => p.x), ys = pts.map(p => p.y); return [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)]; };
        const must = [];
        sc.querySelectorAll('[data-pz]').forEach((e, i) => must.push({ what: `lock part ${e.getAttribute('data-pz')}#${i}`, r: scr(bb(e)) }));
        sc.querySelectorAll('text').forEach(e => { if (!e.textContent.trim() || e.closest('[opacity="0"]') || getComputedStyle(e).visibility === 'hidden') return; must.push({ what: `text "${e.textContent.trim().slice(0, 12)}"`, r: scr(bb(e)) }); });
        for (const sp of E.spotsIn(L, run, c.view)) must.push({ what: `tap area ${sp.id}`, r: scr(E.spotHit(L, run, sp)) });
        // the title bar is see-through but for its buttons and its words: those are what can cover the room (the words by
        // the room their letters take, not the width of their box)
        const ctl = [['Menu', '#menuBtn'], ['Back', '#backBtn'], ['title', '#tTitle', 1], ['level name', '#tSub', 1], ['Rules', '#rulesBtn'], ['Sound', '#soundBtn'], ['Step back', '#zoomOut'], ['clock', '#pauseBtn'], ['left arrow', '#turnL'], ['right arrow', '#turnR'], ['view name', '#where'], ['shelf', '.shelf'], ['hint', '#hintBtn']]
          .map(([n, q, words]) => { const e = document.querySelector(q); if (!e || e.hidden || e.disabled && /arrow/.test(n)) return null; const b = words ? (rg => { rg.selectNodeContents(e); return rg.getBoundingClientRect(); })(document.createRange()) : e.getBoundingClientRect(); return b.width && b.height && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).opacity !== '0' ? { n, r: [b.left, b.top, b.right, b.bottom] } : null; }).filter(Boolean);
        const bad = [];
        for (const t of must) {
          const [x0, y0, x1, y1] = t.r;
          if (x1 - x0 < .5 || y1 - y0 < .5) continue;
          if (x0 < vr.left - 1 || x1 > vr.right + 1 || y0 < vr.top - 1 || y1 > vr.bottom + 1) bad.push(`${t.what} is cut off by the edge of the screen`);
          for (const k of ctl) { const w = Math.min(x1, k.r[2]) - Math.max(x0, k.r[0]), h = Math.min(y1, k.r[3]) - Math.max(y0, k.r[1]); if (w > 1 && h > 1) bad.push(`${t.what} is under the ${k.n} (${Math.round(w)}x${Math.round(h)} px)`); }
        }
        return { n: must.length, bad, bars: document.body.classList.contains('bars') };
      }, [id, c]);
      counts[`${sz} ${id}`] = (counts[`${sz} ${id}`] || 0) + r.n;
      if (r.bad.length) { const shot = `${out}/${slug(`${sz}-${id}-${c.view}-${c.k}`)}.png`; await page.screenshot({ path: shot }); fails.push({ sz, id, view: c.view, k: c.k, bad: r.bad, shot }); console.log(`  x ${sz} ${id}/${c.view} (before step ${c.k}): ${r.bad.slice(0, 3).join('; ')}${r.bad.length > 3 ? ` and ${r.bad.length - 3} more` : ''}`); }
    }
  }
  console.log(`${sz}: ${Object.entries(counts).filter(([k]) => k.startsWith(sz + ' ')).reduce((a, [, n]) => a + n, 0)} things checked, ${fails.filter(f => f.sz === sz).length} close-ups with a problem`);
  await ctx.close();
}
const md = ['# Close-ups in the clear', '', `${fails.length} close-ups with a problem, over ${o.sizes.map(s => s.join('x')).join(', ')}.`, '',
  ...fails.map(f => `- **${f.sz} ${f.id}/${f.view}** (before step ${f.k}): ${f.bad.join('; ')} ([shot](${f.shot}))`)];
await writeFile(`${out}/clearance.md`, md.join('\n') + '\n');
console.log(`\n${fails.length} close-ups with a problem. Report: ${out}/clearance.md`);
await browser.close(); srv.close();
process.exit(fails.length ? 1 : 0);
