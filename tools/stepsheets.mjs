// Step sheets, for checking by eye that everything sits where it belongs at every step: each level is played by its
// solution, and after every step each view (walls and close-ups) whose drawing changed is drawn whole (the room lit,
// with no darkness over it), before and after, with the place the step happened at enlarged beside them.
//
//   node tools/stepsheets.mjs [--levels inn,attic] [--per 4] [--out <folder>] [--each]
//
// Writes <out>/steps/<level>-<n>.png, a few steps a sheet, and <out>/steps/<level>.json (which views changed when);
// --each also keeps every view drawn, whole, as <out>/steps/<level>/<step number>-<view>.jpg
import { join } from 'node:path';
import { writeFile, mkdir } from 'node:fs/promises';
import { args, launch, serve, phone, openGame, ensureDir, ROOT } from './lib/harness.mjs';

const o = args({ out: join(ROOT, 'tools', 'out'), per: 4 });
const out = o.out + '/steps', per = +o.per, Z = 2;   // pictures at twice the view's 360 x 640
await ensureDir(out);
const srv = await serve(o.dir, o.port), browser = await launch();
const { page } = await phone(browser, [412, 915], { scale: Z });
await openGame(page, srv.url);
await page.evaluate(() => {
  const box = document.createElement('div'); box.id = 'shotBox';
  Object.assign(box.style, { position: 'fixed', left: 0, top: 0, width: '360px', height: '640px', zIndex: 99999, background: '#000' });
  box.innerHTML = '<svg viewBox="0 0 360 640" width="360" height="640" style="display:block"><g id="shotScene"></g><g id="shotLeaf"></g></svg>';
  document.body.append(box);
  // the run after the first k steps of the solution, and one view of it as drawn, without the darkness
  window.__stepView = (id, k, view) => {
    const E = __ll.E, L = E.level(id), run = E.freshRun(L);
    // a lock is opened as a player opens it: its answer set on it first, so it shows what was entered
    for (const s of E.plan(L).slice(0, k)) { const st = E.step(L, s); if (st.kind === 'solve' && st.pz) { const p = E.pzState(L, run, st); p.v = Array.isArray(st.pz.answer) ? [...st.pz.answer] : st.pz.answer; } E.apply(L, run, st); }
    run.view = view;
    const st = L.steps.find(s => s.kind === 'solve' && s.view === view), pz = st ? E.pzState(L, run, st) : null, o = { run, beam: false, thumb: false, pz };
    return [Scenes.view(L, view, o), Scenes.leaf(L, view, o) || ''];
  };
});
const ids = o.levels || await page.evaluate(() => __ll.E.LEVELS.map(L => L.id));
const sheet = await browser.newPage({ viewport: { width: 400, height: 300 } });
const b64 = buf => buf.toString('base64');

for (const id of ids) {
  const info = await page.evaluate(id => { const E = __ll.E, L = E.level(id), p = E.plan(L);
    return { name: L.name, views: Object.keys(L.views), plan: p, steps: p.map(s => { const st = E.step(L, s), sp = st.spot && E.spot(L, st.spot); return { id: st.id, kind: st.kind, act: st.act || '', item: st.item || '', say: st.say || '', view: sp ? sp.view : st.view || '', hit: sp ? sp.hit : null, show: st.show || '' }; }) }; }, id);
  const last = {}, marks = {}, rows = [];
  let shots = 0;
  for (let k = 0; k <= info.plan.length; k++) {
    const changed = [];
    for (const v of info.views) {
      const [s, leaf] = await page.evaluate(([id, k, v]) => __stepView(id, k, v), [id, k, v]);
      const m = s + leaf;
      if (marks[v] === m) continue;
      await page.evaluate(([s, leaf]) => { document.getElementById('shotScene').innerHTML = s; document.getElementById('shotLeaf').innerHTML = leaf; }, [s, leaf]);
      await page.waitForTimeout(30);
      const img = b64(await page.screenshot({ clip: { x: 0, y: 0, width: 360, height: 640 }, type: 'jpeg', quality: 88 }));
      shots++;
      if (o.each) { await mkdir(`${out}/${id}`, { recursive: true }); await writeFile(`${out}/${id}/${String(k).padStart(2, '0')}-${v}.jpg`, Buffer.from(img, 'base64')); }
      changed.push({ v, before: last[v] || null, after: img });
      marks[v] = m; last[v] = img;
    }
    rows.push({ k, step: k ? info.steps[k - 1] : null, changed });
  }
  await writeFile(`${out}/${id}.json`, JSON.stringify({ id, shots, rows: rows.map(r => ({ k: r.k, step: r.step && r.step.id, changed: r.changed.map(c => c.v) })) }, null, 1));
  // the sheets: a row a step, each changed view before and after, and the step's own place enlarged
  const T = 190, TH = T * 640 / 360;
  const zoom = (img, hit) => {
    if (!hit) return '';
    const [x, y, w, h] = hit, cx = x + w / 2, cy = y + h / 2, half = Math.max(w, h) * .8 + 16, side = 260, k = side / (2 * half);
    return `<div style="width:${side}px;height:${side}px;background:#000 url(data:image/jpeg;base64,${img}) no-repeat;background-size:${360 * k}px ${640 * k}px;background-position:${-(cx - half) * k}px ${-(cy - half) * k}px;outline:2px solid #f5c451"></div>`;
  };
  const cell = (img, label) => `<figure style="margin:0"><figcaption style="color:#aaa;font-size:11px">${label}</figcaption>${img ? `<img style="width:${T}px;height:${TH}px;display:block" src="data:image/jpeg;base64,${img}">` : `<div style="width:${T}px;height:${TH}px;background:#222;display:grid;place-items:center;color:#777">fresh</div>`}</figure>`;
  const chunks = [];
  for (let i = 0; i < rows.length; i += per) chunks.push(rows.slice(i, i + per));
  for (const [n, ch] of chunks.entries()) {
    const html = `<body style="margin:0;background:#16101e;color:#eee;font:13px system-ui,sans-serif;padding:8px 12px">
      <h1 style="font-size:17px;margin:4px 0 8px">${info.name} (${id}): steps ${ch[0].k}–${ch.at(-1).k} of ${info.plan.length} <small style="color:#aaa;font-weight:400">${shots} views drawn; lit, without the dark</small></h1>
      ${ch.map(r => `<section style="margin:0 0 12px;padding-top:6px;border-top:1px solid #444">
        <div style="font-weight:700;margin-bottom:4px">${r.k ? `${r.k}. ${r.step.id} <span style="color:#c9b">${r.step.kind}${r.step.act ? ' ' + r.step.act : ''}${r.step.item ? ' · ' + r.step.item : ''} at ${r.step.view || '-'}${r.step.show ? ' → ' + r.step.show : ''}</span> <span style="color:#999;font-weight:400">${r.step.say}</span>` : 'fresh start'}</div>
        <div style="display:flex;gap:14px;flex-wrap:nowrap;align-items:flex-start">
        ${r.changed.length ? r.changed.map(c => `<div style="display:flex;gap:4px;align-items:flex-start">${r.k ? cell(c.before, c.v + ' before') : ''}${cell(c.after, r.k ? c.v + ' after' : c.v)}${r.k && r.step.hit && r.step.view === c.v ? zoom(c.after, r.step.hit) : ''}</div>`).join('') : '<i style="color:#888">no view changed</i>'}
        </div></section>`).join('')}</body>`;
    const width = Math.max(...ch.map(r => r.changed.reduce((a, c) => a + (r.k ? 2 * (T + 4) : T + 4) + (r.k && r.step.hit && r.step.view === c.v ? 264 : 0) + 14, 0))) + 30;
    await sheet.setViewportSize({ width: Math.max(600, width), height: 300 });
    await sheet.setContent(html);
    const file = `${out}/${id}-${n + 1}.png`;
    await sheet.screenshot({ path: file, fullPage: true });
    console.log(file);
  }
  console.log(`${id}: ${shots} views drawn`);
}
await browser.close(); srv.close();
