// Film strips of the game's own animations, played in the real game (animations on) and slowed down, so each movement
// can be looked at frame by frame: where it starts, where it ends, what it turns about, what it passes in front of.
// For each step of a level's solution (or the steps named): the run is set to just before the step, on the view where
// it happens, holding what it needs; then the step is done by a real tap, every animation in the page slowed by --slow,
// and pictures taken from the tap until the game is still again. The last frame is checked against the still picture
// of the new state (no jump at the end), and the strip shows the region the step acts on, zoomed.
//
//   node tools/filmstrip.mjs [--levels inn] [--steps wind,out] [--slow 12] [--frames 10] [--size 412x915] [--whole] [--hold ms] [--out <folder>]
//
// Writes <out>/film/<level>-<nn>-<step>.png (a strip: the frames, each with its time at full speed) and film.json:
// per step, the animations seen (from the page's own list), how long, and whether the end matched the still picture.
import { writeFile, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { args, launch, serve, phone, openGame, ensureDir, ROOT } from './lib/harness.mjs';

const o = args({ out: join(ROOT, 'tools', 'out') });
const slow = +o.slow || 12, want = +o.frames || 10, size = String(o.size || '412x915').split('x').map(Number), only = o.steps ? String(o.steps).split(',') : null;
const out = o.out + '/film'; await ensureDir(out);
const srv = await serve(o.dir, o.port), browser = await launch();
const rows = [];
const levels = o.levels || await (async () => { const { page } = await phone(browser, size); await openGame(page, srv.url); const l = await page.evaluate(() => __ll.E.LEVELS.map(L => L.id)); await page.close(); return l; })();

for (const lid of levels) {
  const plan = await (async () => { const { page } = await phone(browser, size); await openGame(page, srv.url); const p = await page.evaluate(id => __ll.E.plan(__ll.E.level(id)), lid); await page.close(); return p; })();
  for (const [n, sid] of plan.entries()) {
    if (only && !only.includes(sid)) continue;
    const r = await film(lid, sid, n); rows.push(r);
    console.log(`${lid} ${String(n + 1).padStart(2)} ${sid}: ${r.kind}${r.skip ? ' (' + r.skip + ')' : `, ${r.frames} frames over ${r.ms} ms, ${r.anims.join(' ') || 'no animation'}; end ${r.endOk ? 'matches' : 'DIFFERS from'} the still picture`}`);
  }
}
await writeFile(out + '/film.json', JSON.stringify(rows, null, 1));
await browser.close(); srv.close();

async function film(lid, sid, n) {
  const { ctx, page } = await phone(browser, size, { scale: 2 });
  await page.addInitScript({ path: join(ROOT, 'tools', 'lib', 'probe.js') });
  await openGame(page, srv.url, { fast: true });
  // just before the step: everything before it done, on its view, holding its thing (a lock: set one short of its answer)
  const set = await page.evaluate(([lid, sid]) => {
    const { E } = __ll, L = E.level(lid); __ll.goPlay(lid); const run = __ll.run;
    for (const s of E.plan(L)) { if (s === sid) break; E.apply(L, run, E.step(L, s)); }
    const st = E.step(L, sid), kind = st.kind;
    if (kind === 'combine') { run.held = st.items[0]; __ll.save(); __ll.goPlay(lid); return { kind, tap: { item: st.items[1] } }; }
    if (kind === 'solve') {
      // reach the lock as a player does, from the view it is in (a box is drawn there first, so what the lock opens can move on the way back)
      const from = L.spots.find(sp => sp.go === st.view); if (from) { run.view = from.view; __ll.save(); __ll.goPlay(lid); }
      const pz = st.pz, a = pz.answer; run.view = st.view;
      if (pz.type === 'keypad') { run.pz[sid] = { v: a.slice(0, -1) }; __ll.save(); __ll.goPlay(lid); return { kind, tap: { pz: a.at(-1), then: 'OK' } }; }
      if (pz.type === 'order') { run.pz[sid] = { v: a.slice(0, -1) }; __ll.save(); __ll.goPlay(lid); return { kind, tap: { pz: a.at(-1) } }; }
      if (pz.type === 'dial') { const v = [...a], n = (Array.isArray(pz.syms[0]) ? pz.syms.at(-1) : pz.syms).length; v[v.length - 1] = (a.at(-1) - 1 + n) % n; run.pz[sid] = { v }; __ll.save(); __ll.goPlay(lid); return { kind, tap: { pz: a.length - 1, dir: 1 } }; }
      return { kind, skip: 'lock of type ' + pz.type };
    }
    const sp = E.spot(L, st.spot); run.view = sp.view; if (kind === 'use') run.held = st.item; if (st.lamp) run.held = st.lamp;
    __ll.save(); __ll.goPlay(lid);
    return { kind, tap: { spot: st.spot }, beam: !!st.beam, hit: E.spotHit(L, run, sp) };
  }, [lid, sid]);
  const base = { level: lid, step: sid, n: n + 1, kind: set.kind };
  if (set.skip || set.beam) { await ctx.close(); return { ...base, skip: set.skip || 'found by holding the light: no tap' }; }
  // where to tap, and the region to show: the spot (or the lock control), widened
  const t = set.tap.spot ? await page.evaluate(id => __probe.spotTap(id), set.tap.spot) : set.tap.item ? await page.evaluate(it => __probe.itemTap(it), set.tap.item) : await page.evaluate(([k, d]) => __probe.pzTap(k, d), [set.tap.pz, set.tap.dir ?? null]);
  if (!t.ok) { await ctx.close(); return { ...base, skip: 'cannot tap: ' + t.why }; }
  const vp = page.viewportSize();
  let box;
  if (set.tap.spot && t.rect && t.rect.width) { const r = t.rect, s = Math.max(150, Math.max(r.width, r.height) * 1.8); box = { x: (r.left + r.right) / 2 - s / 2, y: (r.top + r.bottom) / 2 - s / 2, width: s, height: s }; }   // where the spot is drawn (on a box, its outline)
  else if (set.hit) { const [x, y, w, h] = set.hit, c = await page.evaluate(([x, y]) => __probe.toScr(x, y), [x + w / 2, y + h / 2]), k = await page.evaluate(() => document.getElementById('scene').getScreenCTM().a); const s = Math.max(150, Math.max(w, h) * k * 1.8); box = { x: c[0] - s / 2, y: c[1] - s / 2, width: s, height: s }; }
  else box = { x: 0, y: 0, width: vp.width, height: vp.height };
  if (o.whole) box = { x: 0, y: 0, width: vp.width, height: vp.height };   // --whole: the whole screen, for what moves far (a thing falling to the floor, a box opening)
  box.x = Math.max(0, Math.min(vp.width - box.width, box.x)); box.y = Math.max(0, Math.min(vp.height - box.height, box.y));
  box.width = Math.min(box.width, vp.width); box.height = Math.min(box.height, vp.height);
  // animations on, all slowed (web animations, css animations and transitions), and the page's own record of what ran
  const cdp = await ctx.newCDPSession(page); await cdp.send('Animation.enable'); await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 / slow });
  // the game's own waits (a timer raced with each animation, pauses between) slowed the same, so the order is as at full speed
  await page.evaluate(k => { const t0 = window.setTimeout; window.setTimeout = (f, ms, ...r) => t0(f, (ms || 0) * k, ...r); }, slow);
  await page.evaluate(() => { __ll.fast = false; __ll.redraw?.(); window.__seen = new Set(); const a0 = Element.prototype.animate; Element.prototype.animate = function (k, op) { window.__seen.add((this.id || (this.className?.baseVal ?? this.className) || this.tagName) + ''); return a0.call(this, k, op); }; });
  const frames = [], t0 = Date.now();
  frames.push({ ms: 0, buf: await page.screenshot({ clip: box }) });
  await page.touchscreen.tap(t.x, t.y);
  if (set.tap.then) { await page.waitForTimeout(200); const t2 = await page.evaluate(k => __probe.pzTap(k, null), set.tap.then); await page.touchscreen.tap(t2.x, t2.y); }
  // frames until still: not busy, no animation running (glints and the like run for ever: only finite ones count)
  for (let i = 0; i < 400; i++) {
    const fl = await page.evaluate(() => [...document.querySelectorAll('.flyer')].map(f => (+getComputedStyle(f).opacity).toFixed(2)).join(' '));
    frames.push({ ms: Math.round((Date.now() - t0) / slow), fl, buf: await page.screenshot({ clip: box }) });
    const still = await page.evaluate(() => !__ll.busy && !document.getAnimations().some(a => a.playState === 'running' && a.effect && isFinite(a.effect.getComputedTiming().endTime)));
    if (still && i > 2 && (Date.now() - t0) / slow >= (+o.hold || 0)) break;   // --hold ms: film on at least that long (a lock steps back after a pause)
  }
  await page.waitForTimeout(300);
  const last = await page.screenshot({ clip: box });
  // the still picture of the new state, drawn fresh, against the last frame
  const stale = await page.evaluate(() => __probe.stale());
  const anims = await page.evaluate(() => [...window.__seen]);
  // pick frames: first, last, and evenly between
  const pick = frames.length <= want ? frames : [...Array(want)].map((_, i) => frames[Math.round(i * (frames.length - 1) / (want - 1))]);
  pick.push({ ms: 'still', buf: last });
  const strip = await browser.newPage({ viewport: { width: 1900, height: 1200 } });
  const cw = +o.cell || 300, chh = Math.round(cw * box.height / box.width);
  await strip.setContent(`<body style="margin:0;background:#17121e;color:#eee;font:12px system-ui"><div id=w style="display:inline-block;padding:8px"><b>${lid} ${n + 1}. ${sid}</b> (${set.kind}) slowed ${slow}x; time at full speed<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px;width:${(cw + 4) * 6}px">${pick.map(f => `<div><div>${f.ms === 'still' ? 'settled' : f.ms + ' ms'}${f.fl ? ' · flying, opacity ' + f.fl : ''}</div><img width=${cw} height=${chh} src="data:image/png;base64,${f.buf.toString('base64')}"></div>`).join('')}</div></div>`);
  await strip.waitForFunction(() => [...document.images].every(i => i.complete));
  const file = `${out}/${lid}-${String(n + 1).padStart(2, '0')}-${sid}.png`;
  await (await strip.$('#w')).screenshot({ path: file }); await strip.close();
  await ctx.close();
  return { ...base, frames: frames.length, ms: frames.at(-1).ms, anims, endOk: !stale.length, stale, file };
}
