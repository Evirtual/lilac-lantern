// Contact sheets, for checking the rooms by eye: one image per level, every view (columns) at a fresh start,
// halfway along the way out, and with everything done but the escape (rows), as a phone shows them.
//
//   node tools/contact.mjs [--levels attic] [--size 412x915] [--hits] [--stages fresh,half,done] [--dir <game folder>] [--out <folder>]
//
// --hits outlines every thing you can tap (with its id) and every lock control, to see that each covers what is drawn.
// Writes <out>/contact/<level>.png (and <level>-hits.png with --hits).
import { join } from 'node:path';
import { args, launch, serve, phone, openGame, ensureDir, ROOT } from './lib/harness.mjs';

const o = args({ out: join(ROOT, 'tools', 'out'), size: '412x915', stages: 'fresh,half,done' });
const size = String(o.size).split('x').map(Number), out = o.out + '/contact', stages = String(o.stages).split(',');
await ensureDir(out);
const srv = await serve(o.dir, o.port), browser = await launch();
const { page } = await phone(browser, size, { scale: 1 });
for (const f of ['probe.js']) await page.addInitScript({ path: join(ROOT, 'tools', 'lib', f) });
await openGame(page, srv.url);
const ids = o.levels || await page.evaluate(() => __ll.E.LEVELS.map(L => L.id));
const sheet = await browser.newPage({ viewport: { width: 400, height: 300 } });

for (const id of ids) {
  const info = await page.evaluate(id => { const L = __ll.E.level(id), p = __ll.E.plan(L);
    return { name: L.name, views: Object.keys(L.views), names: Object.fromEntries(Object.entries(L.views).map(([k, v]) => [k, v.name])),
      stages: { fresh: [], half: p.slice(0, Math.floor(p.length / 2)), done: p.slice(0, -1) }, plan: p }; }, id);
  const cells = [];
  for (const st of stages) for (const v of info.views) {
    await page.evaluate(([id, order, v]) => __probe.setState(id, order, v), [id, info.stages[st], v]);
    await page.waitForTimeout(250);
    if (o.hits) await page.evaluate(() => {
      const E = __ll.E, L = __ll.L, r = __ll.run;
      for (const sp of E.spotsIn(L, r, r.view)) __probe.box(__probe.scrRect(E.spotHit(L, r, sp)), sp.id, '#30e090');
      for (const g of document.querySelectorAll('#scene [data-pz]')) { const b = g.getBoundingClientRect(); __probe.box({ left: b.left, top: b.top, width: b.width, height: b.height }, 'pz ' + g.dataset.pz, '#30b0ff'); }
    });
    cells.push({ st, v, img: (await page.screenshot({ type: 'jpeg', quality: 80 })).toString('base64') });
    await page.evaluate(() => __probe.unmark());
  }
  const W = Math.round(size[0] * .6), cols = info.views.length;
  const html = `<body style="margin:0;background:#16101e;color:#eee;font:13px system-ui,sans-serif">
    <h1 style="font-size:18px;margin:10px 12px">${info.name} (${id})${o.hits ? ' with what can be tapped' : ''} <small style="color:#aaa;font-weight:400">${size.join('x')}</small></h1>
    <div style="display:grid;grid-template-columns:70px repeat(${cols},${W}px);gap:8px;padding:0 12px 12px">
    <div></div>${info.views.map(v => `<div><b>${v}</b><br><span style="color:#aaa">${info.names[v]}</span></div>`).join('')}
    ${stages.map(st => `<div style="writing-mode:vertical-rl;transform:rotate(180deg);text-align:center;font-weight:700">${st}${st !== 'fresh' ? ` (${info.stages[st].length} of ${info.plan.length} steps)` : ''}</div>`
      + cells.filter(c => c.st === st).map(c => `<img style="width:${W}px;display:block" src="data:image/jpeg;base64,${c.img}">`).join('')).join('')}
    </div></body>`;
  await sheet.setViewportSize({ width: 70 + cols * (W + 8) + 24, height: 300 });
  await sheet.setContent(html);
  const file = `${out}/${id}${o.hits ? '-hits' : ''}.png`;
  await sheet.screenshot({ path: file, fullPage: true });
  console.log(file);
}
await browser.close(); srv.close();
