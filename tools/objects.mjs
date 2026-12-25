// Object sheets, for checking by eye that a thing is the same thing everywhere it appears. One image per level:
//   - every item, a row: where it lies in the room, the room once it is taken, its shelf icon, its close-up,
//     and where it is used, before and after
//   - every close-up you can step into, a row: the thing in the room, and the close-up
// In the dark the light is put on the thing, as a player would. A phone, 412 x 919.
//
//   node tools/objects.mjs [--levels attic] [--dir <game folder>] [--out <folder>]
// Writes <out>/objects/<level>.png and the pieces in <out>/objects/<level>/.
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { args, launch, serve, phone, openGame, ensureDir, ROOT } from './lib/harness.mjs';

const o = args({ out: join(ROOT, 'tools', 'out') });
const out = o.out + '/objects';
await ensureDir(out);
const srv = await serve(o.dir, o.port), browser = await launch();
const { page } = await phone(browser, [412, 919], { scale: 2 });
await page.addInitScript({ path: join(ROOT, 'tools', 'lib', 'probe.js') });
await openGame(page, srv.url);
const ids = o.levels || await page.evaluate(() => __ll.E.LEVELS.map(L => L.id));

for (const id of ids) {
  const dir = join(out, id); await ensureDir(dir);
  const info = await page.evaluate(id => {
    const E = __ll.E, L = E.level(id), plan = E.plan(L);
    return { name: L.name, dark: !!L.dark, plan, items: Object.fromEntries(Object.entries(L.items).map(([k, v]) => [k, v.name])),
      steps: L.steps.map(s => ({ id: s.id, kind: s.kind, item: s.item, items: s.items, make: s.make, spot: s.spot, show: s.show, keep: s.keep })),
      spots: L.spots.map(s => ({ id: s.id, view: s.view, hit: s.hit, go: s.go, goAfter: s.goAfter })), views: Object.fromEntries(Object.entries(L.views).map(([k, v]) => [k, v.name])) };
  }, id);
  const spot = sid => info.spots.find(s => s.id === sid);
  const upTo = (sid, incl) => { const i = info.plan.indexOf(sid); return info.plan.slice(0, i + (incl ? 1 : 0)); };
  let n = 0;
  const pic = async (name, fn) => { const p = join(dir, `${String(++n).padStart(3, '0')}-${name}.png`); await fn(p); return p; };
  // the room at a moment of the way out, cropped round a thing (its hit box, with room round it)
  async function room(order, view, sid, held, name) {
    await page.evaluate(([id, order, view, held]) => __probe.setState(id, order, view, held ? { held } : {}), [id, order, view, held || null]);
    await page.waitForTimeout(120);
    const sp = spot(sid), [x, y, w, h] = sp.hit, pad = 40;
    const [a, b] = await page.evaluate(([x, y]) => __probe.toScr(x, y), [x - pad, y - pad]), [c, d] = await page.evaluate(([x, y]) => __probe.toScr(x, y), [x + w + pad, y + h + pad]);
    if (info.dark) { await page.mouse.move((a + c) / 2, (b + d) / 2); await page.waitForTimeout(80); }
    return pic(name, p => page.screenshot({ path: p, clip: { x: Math.max(0, a), y: Math.max(0, b), width: Math.min(412, c) - Math.max(0, a), height: Math.min(919, d) - Math.max(0, b) } }));
  }
  async function whole(order, view, name) {
    await page.evaluate(([id, order, view]) => __probe.setState(id, order, view), [id, order, view]); await page.waitForTimeout(120);
    if (info.dark) { const [x, y] = await page.evaluate(() => __probe.toScr(180, 330)); await page.mouse.move(x, y); await page.waitForTimeout(80); }
    return pic(name, p => page.screenshot({ path: p }));
  }
  async function tray(order, it) {
    await page.evaluate(([id, order]) => __probe.setState(id, order, null), [id, order]); await page.waitForTimeout(80);
    const slot = await page.evaluate(it => { const e = document.querySelector(`#inv .slot[data-item="${it}"]`); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left - 6, y: r.top - 6, width: r.width + 12, height: r.height + 12 }; }, it);
    const shelf = slot ? await pic(`${it}-shelf`, p => page.screenshot({ path: p, clip: slot })) : null;
    await page.evaluate(it => { __ll.run.held = it; const e = document.querySelector(`#inv .slot[data-item="${it}"]`); e.click(); e.click(); }, it); await page.waitForTimeout(120);
    const box = await page.evaluate(() => { const e = document.querySelector('#inspect:not([hidden]) .note, #inspect:not([hidden]) > *'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; });
    const close = box ? await pic(`${it}-closeup`, p => page.screenshot({ path: p, clip: box })) : null;
    await page.evaluate(() => { document.getElementById('inspect').hidden = true; });
    return { shelf, close };
  }

  const rows = [];
  for (const [it, name] of Object.entries(info.items)) {
    const take = info.steps.find(s => s.kind === 'take' && s.item === it), made = info.steps.find(s => (s.kind === 'combine' || s.kind === 'use') && s.make === it);
    const uses = info.steps.filter(s => (s.kind === 'use' && s.item === it) || (s.kind === 'combine' && s.items.includes(it)));
    const got = take || made; if (!got) continue;
    const cells = [];
    if (take) {
      const sp = spot(take.spot);
      cells.push(['in the room', await room(upTo(take.id), sp.view, sp.id, null, `${it}-room`)]);
      cells.push(['taken', await room(upTo(take.id, true), sp.view, sp.id, null, `${it}-taken`)]);
    } else cells.push([`made: ${made.kind === 'combine' ? made.items.join(' + ') : 'with ' + made.item}`, null]);
    const t = await tray(upTo(got.id, true), it);
    cells.push(['on the shelf', t.shelf], ['close up', t.close]);
    for (const u of uses) {
      if (u.kind === 'combine') { cells.push([`joined with ${u.items.find(x => x !== it)} → ${u.make}`, null]); continue; }
      const sp = spot(u.spot);
      cells.push([`${u.id}: before`, await room(upTo(u.id), sp.view, sp.id, it, `${it}-${u.id}-before`)]);
      cells.push([`${u.id}: after`, await room(upTo(u.id, true), sp.view, sp.id, null, `${it}-${u.id}-after`)]);
      if (u.show) cells.push([`${u.id}: shown`, await whole(upTo(u.id, true), u.show, `${it}-${u.id}-shown`)]);
    }
    rows.push({ title: `${name} (${it})`, cells });
  }
  for (const sp of info.spots.filter(s => s.go)) {
    const at = sp.goAfter ? upTo(sp.goAfter, true) : [];
    rows.push({ title: `${info.views[sp.go] || sp.go}: from ${info.views[sp.view] || sp.view}`, cells: [
      ['in the room', await room(at, sp.view, sp.id, null, `go-${sp.go}-room`)],
      ['close up', await whole(at, sp.go, `go-${sp.go}-view`)],
      ['done', await whole(info.plan.slice(0, -1), sp.go, `go-${sp.go}-done`)]] });
  }
  const url = p => pathToFileURL(p).href;
  const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:10px;background:#1b1622;color:#eee;font:13px system-ui}h1{font-size:18px;margin:4px 0 10px}
    .row{display:flex;gap:10px;align-items:flex-start;margin-bottom:14px;padding-bottom:10px;border-bottom:1px solid #333}.t{width:150px;flex:none;font-weight:600;color:#fc6}
    figure{margin:0;width:180px}figure img{max-width:180px;max-height:300px;display:block;background:#000}figcaption{color:#bbb;font-size:11px;margin-top:3px}</style>
    <h1>${info.name}: every thing, everywhere it appears</h1>` + rows.map(r => `<div class="row"><div class="t">${r.title}</div>${r.cells.map(([c, p]) => `<figure>${p ? `<img src="${url(p)}">` : ''}<figcaption>${c}</figcaption></figure>`).join('')}</div>`).join('');
  await writeFile(join(dir, 'sheet.html'), html);
  const sheet = await browser.newPage({ viewport: { width: 1700, height: 800 } });
  await sheet.goto(url(join(dir, 'sheet.html'))); await sheet.waitForTimeout(400);
  await sheet.screenshot({ path: join(out, `${id}.png`), fullPage: true }); await sheet.close();
  console.log(`${id}: ${rows.length} rows`);
}
await browser.close(); srv.close();
