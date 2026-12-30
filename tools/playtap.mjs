// Real-tap playthrough: every level, from a fresh start to the escape, on a touch phone, by tapping the screen where a
// player would tap (things in the picture, the shelf, lock wheels and keys, the turn arrows, Step back), never by
// calling the game. What to do next comes from the game's own hint logic (Engine.nextStep). After every tap it checks
// that the expected thing happened (the item is on the shelf, the step is done, the view changed, the caption says so)
// and that nothing else did. Halfway through each level it reloads the page and checks the game carries on where it was.
// Before playing, it taps everything on every wall once ("tap what looks interesting"), and just before the escape
// it taps everything again, checking each tap does what the rules say and says something.
//
//   node tools/playtap.mjs [--levels inn,attic] [--sizes 412x915,360x780] [--real] [--dir <game folder>] [--out <folder>]
//
// --shots <folder> (for checking by eye; no sweeps then): during the way out, a picture a moment into every tap or drag and one once it
// settles, as <folder>/<level>/NNN-<step>-<during|after>.png, and <folder>/<level>/steps.json saying what each tap was.
// --real plays with the animations on (slower; catches taps lost while the picture moves). Failures (something a
// player would see go wrong) and notes (a tap that says nothing, a middle covered, a light that misses) go to
// <out>/playtap.md and .json, each with a screenshot marking where the finger went. Exit code 1 if anything failed.
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { args, launch, serve, phone, openGame, ensureDir, slug, ROOT } from './lib/harness.mjs';

const o = args({ out: join(ROOT, 'tools', 'out') });
const fast = !o.real, out = o.out + '/playtap';
await ensureDir(out);
const srv = await serve(o.dir, o.port), browser = await launch();
const report = [];
let shotN = 0;

for (const size of o.sizes) {
  let ids = o.levels;
  for (let i = 0; !ids || i < ids.length; i++) {
    const { ctx, page } = await phone(browser, size);   // a new phone for each level: no save from the last one
    await page.addInitScript({ path: join(ROOT, 'tools', 'lib', 'probe.js') });
    const cdp = await ctx.newCDPSession(page);
    await openGame(page, srv.url, { fast });
    ids ||= await page.evaluate(() => __ll.E.LEVELS.map(L => L.id));
    const id = ids[i];
    const r = await playLevel(page, cdp, id, size);
    console.log(`${size.join('x')} ${id}: ${r.escaped ? 'escaped' : 'NOT escaped'} in ${r.taps} taps, ${r.fails} failures, ${r.notes} notes`);
    await ctx.close();
  }
}
await browser.close(); srv.close();

const fails = report.filter(x => x.kind === 'fail'), notes = report.filter(x => x.kind === 'note');
const md = ['# Real-tap playthrough', '', `${fails.length} failures, ${notes.length} notes. ${fast ? 'Animations off' : 'Animations on'}.`, '',
  ...report.map(x => `- **${x.kind}** ${x.size} ${x.level}: ${x.msg}${x.shot ? ` ([shot](${x.shot}))` : ''}`)].join('\n');
await writeFile(out + '/playtap.md', md); await writeFile(out + '/playtap.json', JSON.stringify(report, null, 1));
console.log(`\n${fails.length} failures, ${notes.length} notes. Report: ${out}/playtap.md`);
for (const x of report) console.log(`  ${x.kind === 'fail' ? 'x' : '-'} ${x.size} ${x.level}: ${x.msg}`);
process.exit(fails.length ? 1 : 0);

async function playLevel(page, cdp, id, size) {
  const P = (fn, ...a) => page.evaluate(([fn, a]) => __probe[fn](...a), [fn, a]);
  const sz = size.join('x');
  let taps = 0, nf = 0, nn = 0;
  const seenNotes = new Set();
  async function record(kind, msg, at) {
    if (kind === 'note') { if (seenNotes.has(msg)) return; seenNotes.add(msg); nn++; } else nf++;
    let shot = null;
    if (kind === 'fail' || at) {
      if (at) await P('mark', at[0], at[1], at[2] || '');
      shot = `${out}/${slug(`${sz}-${id}-${++shotN}`)}.png`;
      await page.screenshot({ path: shot }); await P('unmark');
    }
    report.push({ kind, size: sz, level: id, msg, shot });
  }
  // settled: with animations on, once the game takes taps again (an item in use, a lock opening), and then a moment more
  const settle = async (ms = 0) => { if (fast) return page.waitForTimeout(30 + ms / 10); await page.waitForFunction(() => !window.__ll.busy, null, { timeout: 4000 }).catch(() => {}); await page.waitForTimeout(650 + ms); };
  const shots = o.shots && o.shots !== true ? join(String(o.shots), id) : null, log = []; let shooting = false, step = '', n = 0;
  if (shots) await ensureDir(shots);
  const shoot = async (ph) => { const p = `${String(n).padStart(3, '0')}-${slug(step)}-${ph}.png`; await page.screenshot({ path: join(shots, p) }); return p; };
  async function tap(x, y) { taps++; if (shooting) { n++; log.push({ n, step, at: [Math.round(x), Math.round(y)] }); } await page.touchscreen.tap(x, y); if (shooting) { await page.waitForTimeout(160); log.at(-1).during = await shoot('during'); } await settle(); if (shooting) log.at(-1).after = await shoot('after'); }
  async function touchDrag(pts, holdMs = 0) {
    const tp = ([x, y]) => ({ touchPoints: [{ x, y, id: 1, radiusX: 6, radiusY: 6, force: 1 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', ...tp(pts[0]) });
    for (const p of pts.slice(1)) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', ...tp(p) }); await page.waitForTimeout(16); }
    if (holdMs) await page.waitForTimeout(holdMs);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    taps++; if (shooting) { n++; log.push({ n, step, drag: pts.map(p => p.map(Math.round)) }); log.at(-1).during = await shoot('during'); } await settle(); if (shooting) log.at(-1).after = await shoot('after');
  }
  const snap = () => P('snap');
  const diff = (a, b) => ({ doneAdd: b.done.filter(x => !a.done.includes(x)), doneDel: a.done.filter(x => !b.done.includes(x)),
    itemsAdd: b.items.filter(x => !a.items.includes(x)), itemsDel: a.items.filter(x => !b.items.includes(x)), view: b.view !== a.view ? b.view : null, held: b.held });
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  // compare what happened with what was meant; anything else is a failure
  async function expect(before, after, want, what, at) {
    const d = diff(before, after), bad = [];
    const wd = want.done || [], wa = want.itemsAdd || [], wr = want.itemsDel || [];
    if (!same(d.doneAdd.sort(), [...wd].sort())) bad.push(`steps done ${JSON.stringify(d.doneAdd)} (wanted ${JSON.stringify(wd)})`);
    if (d.doneDel.length) bad.push(`steps undone ${d.doneDel}`);
    if (!same(d.itemsAdd.sort(), [...wa].sort())) bad.push(`items added ${JSON.stringify(d.itemsAdd)} (wanted ${JSON.stringify(wa)})`);
    if (!same(d.itemsDel.sort(), [...wr].sort())) bad.push(`items gone ${JSON.stringify(d.itemsDel)} (wanted ${JSON.stringify(wr)})`);
    if ((want.view || null) !== d.view && !(want.viewMay && want.viewMay.includes(d.view))) bad.push(`view ${d.view ? 'became ' + d.view : 'stayed ' + after.view}${want.view ? ' (wanted ' + want.view + ')' : ''}`);
    if ('held' in want && want.held !== after.held) bad.push(`holding ${after.held} (wanted ${want.held})`);
    if (want.cap != null && want.cap !== '' && !(after.capOn && after.cap === want.cap)) bad.push(`caption "${after.capOn ? after.cap : ''}" (wanted "${want.cap}")`);
    if (want.pz && !want.pz(JSON.parse(after.pz))) bad.push(`lock state ${after.pz}`);
    if (after.inspect && !want.inspect) bad.push('a close-up of an item opened');
    { const st = await P('stale'); if (st.length) bad.push('the screen is not the state: ' + st.join(', ')); }
    if (shooting && log.length && !log.at(-1).what) { log.at(-1).what = what; log.at(-1).cap = after.capOn ? after.cap : ''; log.at(-1).ok = !bad.length; }
    if (bad.length) await record('fail', `${what}: ${bad.join('; ')}`, at);
    return !bad.length;
  }

  await page.evaluate(id => __ll.goPlay(id), id);
  await settle(200);
  const Lv = await P('level');
  const spot = sid => Lv.spots.find(s => s.id === sid);
  const comboWith = (a, b, done) => Lv.steps.find(s => s.kind === 'combine' && !done.includes(s.id) && s.items.includes(a) && s.items.includes(b) && a !== b && (s.needs || []).every(n => done.includes(n)));

  // ---- getting about ----
  async function pressChrome(elId, want, what) {
    const t = await P('elTap', elId), b = await snap();
    if (!t.ok) { await record('fail', `${what}: ${elId} cannot be tapped (${t.why || 'covered by ' + JSON.stringify(t.midHits)})`, t.x != null ? [t.x, t.y] : null); return false; }
    await tap(t.x, t.y); const a = await snap();
    return expect(b, a, want, what, [t.x, t.y]);
  }
  function chain(view) { const c = [view]; while (Lv.views[c[0]].up) c.unshift(Lv.views[c[0]].up); return c; }
  async function goTo(view, why) {
    for (let n = 0; n < 12; n++) {
      const s = await snap(), cur = s.view; if (cur === view) return true;
      const ch = chain(view), at = ch.indexOf(cur);
      if (at < 0 && Lv.views[cur].up) { if (!await pressChrome('zoomOut', { view: Lv.views[cur].up }, `${why}: Step back from ${cur}`)) break; continue; }
      if (at < 0) {   // on another wall: turn the short way
        const i = Lv.walls.indexOf(cur), j = Lv.walls.indexOf(ch[0]), k = Lv.walls.length, right = (j - i + k) % k <= k / 2;
        if (!await pressChrome(right ? 'turnR' : 'turnL', { view: Lv.walls[(i + (right ? 1 : -1) + k) % k] }, `${why}: turn ${right ? 'right' : 'left'} from ${cur}`)) break;
        continue;
      }
      const to = ch[at + 1], sp = Lv.spots.find(x => x.go === to && x.view === cur);
      if (!await tapSpot(sp.id, { view: to }, `${why}: tap ${sp.id} to look at ${to}`)) break;
    }
    const s = await snap();
    if (s.view !== view) { await record('fail', `${why}: could not reach ${view} by tapping (stuck at ${s.view}); moved there directly`); await P('setState', id, s.done, view, { items: s.items, held: s.held, pz: JSON.parse(s.pz), hints: {} }); }
    return s.view === view;
  }

  // a tap on a thing in the picture. In the dark the light jumps to just above the finger, as it does for a player
  async function tapSpot(sid, want, what) {
    const t = await P('spotTap', sid), b = await snap();
    if (!t.ok) { await record('fail', `${what}: ${sid} cannot be tapped (${t.why}; its middle is ${JSON.stringify(t.midHits)})`, t.rect ? [(t.rect.left + t.rect.right) / 2, (t.rect.top + t.rect.bottom) / 2, sid] : null); return false; }
    if (!t.mid) await record('note', `${sid} (${b.view}): its middle is covered by ${JSON.stringify(t.midHits)}; tapped another part of it`, [t.x, t.y, sid]);
    await tap(t.x, t.y);
    let a = await snap();
    if (a.capOn && /Too dark/.test(a.cap) && !/Too dark/.test(want.cap || '') && same(a.done, b.done)) {
      await record('note', `${sid} (${b.view}): tapped in the dark on its middle, the light jumped above the finger and missed it ("${a.cap}"); retried lower`, [t.x, t.y, sid]);
      const r = t.rect, y2 = Math.min(r.bottom - 2, t.y + (r.bottom - t.y) * .8);
      const w = await page.evaluate(([x, y]) => __probe.what(x, y), [t.x, y2]);
      if (w.kind === 'spot' && w.id === sid) { await tap(t.x, y2); a = await snap(); }
    }
    return expect(b, a, want, what, [t.x, t.y, sid]);
  }
  // hold a light over a mark: the finger goes down below it and slides up, so the light sits on it, and stays a moment
  async function shineOn(sid, want, what) {
    const sp = spot(sid), [x, y, w, h] = sp.hit, b = await snap();
    const [cx, cy] = await P('toScr', x + w / 2, y + h / 2), [, below] = await P('toScr', x + w / 2, y + h / 2 + 50), [, start] = await P('toScr', x + w / 2, Math.min(630, y + h / 2 + 110));
    await touchDrag([[cx, start], [cx, (start + below) / 2], [cx, below], [cx + 3, below], [cx, below]], fast ? 120 : 900);
    await settle(300);
    return expect(b, await snap(), want, what, [cx, below, 'finger']);
  }
  async function hold(it, why) {
    let s = await snap();
    if (s.held === it) return true;
    if (s.held && comboWith(s.held, it, s.done)) {   // the two would join: put the one in hand away first, the player's way
      const t = await P('itemTap', s.held); await tap(t.x, t.y);
      let a = await snap(); if (!a.inspect) { await record('fail', `${why}: tapping the held ${s.held} again did not open its close-up`, [t.x, t.y]); }
      else { const d = await P('elTap', 'iDrop'); await tap(d.x, d.y); a = await snap(); if (a.held || a.inspect) await record('fail', `${why}: Put away left ${a.held} held`, [d.x, d.y]); }
      s = await snap();
    }
    const t = await P('itemTap', it);
    if (!t.ok) { await record('fail', `${why}: ${it} cannot be tapped on the shelf (${t.why || 'covered'})`); return false; }
    await tap(t.x, t.y);
    return expect(s, await snap(), { held: it }, `${why}: hold ${it}`, [t.x, t.y]);
  }

  // ---- locks ----
  async function solve(s) {
    const pz = s.pz, st = () => snap().then(x => JSON.parse(x.pz)[s.id]?.v);
    const pressKey = async (key, dir, want, what) => {
      const t = await P('pzTap', key, dir ?? null), b = await snap();
      if (!t.ok) { await record('fail', `${what}: ${t.why} (middle: ${JSON.stringify(t.midHits)})`); return false; }
      if (!t.mid) await record('note', `${s.view}: the middle of lock control ${key}${dir != null ? ' (' + (dir < 0 ? 'above' : 'below') + ')' : ''} is covered by ${JSON.stringify(t.midHits)}`, [t.x, t.y]);
      await tap(t.x, t.y);
      return expect(b, await snap(), want, what, [t.x, t.y, String(key)]);
    };
    const finish = { done: [s.id], cap: s.say, viewMay: [Lv.views[s.view].up] };
    if (pz.type === 'dial') {
      let v = (await st()) || [...pz.start]; let swiped = false;
      for (let k = 0; k < pz.answer.length; k++) {
        const n = (Array.isArray(pz.syms[0]) ? pz.syms[k] : pz.syms).length;
        for (let g = 0; g < n && v[k] !== pz.answer[k]; g++) {
          const fwd = (pz.answer[k] - v[k] + n) % n, dir = fwd <= n - fwd ? 1 : -1, nv = [...v]; nv[k] = (v[k] + dir + n) % n;
          const last = nv.every((x, i) => x === pz.answer[i]);
          const want = last ? finish : { pz: p => same(p[s.id]?.v, nv) };
          if (!swiped) {   // the first turn of each lock is a swipe: up brings the symbol below into the window
            swiped = true;
            const t = await P('pzTap', k, null), b = await snap(), [x, y] = [t.x, t.y];
            await touchDrag([[x, y], [x, y - dir * 14], [x, y - dir * 30]]);
            const ok = await expect(b, await snap(), want, `${s.view}: swipe wheel ${k + 1} ${dir > 0 ? 'up' : 'down'}`, [x, y, 'swipe']);
            if (!ok) { await P('setState', id, b.done, b.view, { items: b.items, held: b.held, pz: { ...JSON.parse(b.pz), [s.id]: { v: nv } } }); }
          } else if (!await pressKey(k, dir, want, `${s.view}: turn wheel ${k + 1} ${dir > 0 ? 'on' : 'back'} to ${nv[k]}`)) return;
          v = (await st()) || nv;
          if ((await snap()).done.includes(s.id)) return;
        }
      }
    } else if (pz.type === 'keypad') {
      let typed = '';
      for (const d of pz.answer) { typed += d; const tv = typed; if (!await pressKey(d, null, { pz: p => p[s.id]?.v === tv }, `${s.view}: key ${d}`)) return; }
      await pressKey('OK', null, finish, `${s.view}: key OK`);
    } else if (pz.type === 'order') {
      for (let i = 0; i < pz.answer.length; i++) {
        const k = pz.answer[i], last = i === pz.answer.length - 1, sofar = pz.answer.slice(0, i + 1);
        if (!await pressKey(k, null, last ? finish : { pz: p => same(p[s.id]?.v, sofar) }, `${s.view}: press ${k}`)) return;
      }
    } else if (pz.type === 'switches' || pz.type === 'grid') {
      const presses = await page.evaluate(([id, sid]) => { const L = __ll.E.level(id), s = __ll.E.step(L, sid), v = (__ll.run.pz[sid] || {}).v || s.pz.answer.map(() => 0);
        return s.pz.type === 'grid' ? __ll.E.gridPresses(s.pz, v) : v.map((x, i) => x !== s.pz.answer[i] ? i : -1).filter(i => i >= 0); }, [id, s.id]);
      for (let i = 0; i < presses.length; i++) {
        const before = JSON.parse((await snap()).pz)[s.id]?.v || pz.answer.map(() => 0), nv = [...before];
        if (pz.type === 'switches') nv[presses[i]] ^= 1; else { const n = pz.size, x = presses[i] % n, y = Math.floor(presses[i] / n); for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, c = y + dy; if (a >= 0 && c >= 0 && a < n && c < n) nv[c * n + a] ^= 1; } }
        if (!await pressKey(presses[i], null, i === presses.length - 1 ? finish : { pz: p => same(p[s.id]?.v, nv) }, `${s.view}: press ${pz.type === 'grid' ? 'star' : 'switch'} ${presses[i] + 1}`)) return;
      }
    }
    await settle(500);
  }

  // ---- "tap what looks interesting": everything on every view reachable now, once, checked against the rules ----
  async function sweep(label, { skipEscape = true } = {}) {
    const views = await page.evaluate(() => { const L = __ll.L, r = __ll.run, E = __ll.E;
      return Object.keys(L.views).filter(v => E.route(L, v).taps.every(id => { const sp = E.spot(L, id); return E.spotShown(L, r, sp) && E.canGo(r, sp); })); });
    for (const v of views) {
      if (!await goTo(v, `${label} sweep`)) continue;
      const list = await page.evaluate(() => __ll.E.spotsIn(__ll.L, __ll.run, __ll.run.view).map(s => s.id));
      for (const sid of list) {
        const sp = spot(sid);
        // what the rules say this tap does now (on a copy of the run); the light counts as on the thing
        const pred = await page.evaluate(sid => { const L = __ll.L, c = JSON.parse(JSON.stringify(__ll.run)), r = __ll.E.tap(L, c, sid, { lit: true });
          return { kind: r.kind, text: r.text, go: r.go, step: r.step && r.step.id, escape: !!(r.step && r.step.escape), show: (r.kind === 'use' && r.step.show) || null, done: Object.keys(c.done), items: c.items, view: c.view }; }, sid);
        if (pred.escape && skipEscape) continue;
        const s = await snap();
        if (!(await page.evaluate(sid => !!document.querySelector(`#scene [data-spot="${sid}"]`), sid))) continue;   // gone after an earlier tap of this sweep
        if (pred.kind === 'go') { if (await tapSpot(sid, { view: pred.go }, `${label} sweep: ${sid} to look closer`)) await pressChrome('zoomOut', { view: v }, `${label} sweep: Step back from ${pred.go}`); continue; }
        if (pred.kind === 'none') continue;   // too dark to see
        const isStep = ['take', 'open', 'use', 'escape'].includes(pred.kind);
        const want = isStep ? { done: pred.done.filter(x => !s.done.includes(x)), itemsAdd: pred.items.filter(x => !s.items.includes(x)), itemsDel: s.items.filter(x => !pred.items.includes(x)), cap: pred.text, view: pred.show } : { cap: pred.text };
        await tapSpot(sid, want, `${label} sweep: ${sid} (${pred.kind})`);
        if (pred.show) await pressChrome('zoomOut', { view: v }, `${label} sweep: Step back from ${pred.show}`);
        if (!pred.text && pred.kind !== 'toggle') await record('fail', `${v}: tapping ${sid} ${label === 'end' ? 'after its part is done ' : ''}says nothing (no caption, nothing happens)`);   // every tap says something
      }
    }
  }

  // ---- play ----
  const start = await snap();
  if (start.cap !== Lv.intro && !(start.capOn)) await record('fail', 'no intro caption at the start');
  if (!shots) await sweep('start');   // with --shots the way out is played as a player would, every step pictured
  const mid = Math.floor(Lv.plan.length / 2);
  let reloaded = false;
  for (let guard = 0; guard < 120; guard++) {
    const s0 = await snap(); if (s0.escaped) break;
    const s = await P('next');
    if (!s) { await record('fail', `nothing left to do, yet not escaped (done: ${s0.done})`); break; }
    if (!reloaded && s0.done.length >= mid) {
      reloaded = true;
      await page.reload(); await page.waitForFunction(() => window.__ll && window.__probe); await page.waitForTimeout(650);
      // the screen as the reload drew it, against a fresh drawing in that same mode: before the test's fast mode goes back on
      // (a fresh drawing in fast mode differs from a box drawn in 3D, though the screen is right)
      const stale0 = await P('stale');
      await page.evaluate(f => { __ll.fast = f; }, fast); await settle(200);
      const s1 = await snap(), keys = ['view', 'done', 'items', 'held', 'pz', 'flags'], lost = keys.filter(k => !same(s0[k], s1[k]));
      if (lost.length || s1.screen !== 'play') await record('fail', `reload mid-level lost ${lost.map(k => `${k} (${JSON.stringify(s0[k])} became ${JSON.stringify(s1[k])})`).join(', ')}${s1.screen !== 'play' ? '; came back on ' + s1.screen : ''}`);
      if (stale0.length) await record('fail', 'after reload the screen is not the state: ' + stale0.join(', '));
      if (!/Carrying on/.test(s1.cap)) await record('fail', `reload mid-level: no "Carrying on" caption (got "${s1.cap}")`);
    }
    if (s.escape && !shots) await sweep('end');
    const w = s.id; shooting = !!shots; step = w;
    if (shooting) { n++; log.push({ n, step, what: 'before ' + w }); log.at(-1).after = await shoot('before'); }
    if (s.kind === 'combine') {
      await hold(s.items[0], w);
      const b = await snap(), t = await P('itemTap', s.items[1]); await tap(t.x, t.y);
      await expect(b, await snap(), { done: [w], itemsAdd: [s.make], itemsDel: s.items.filter(i => !(s.keep || []).includes(i)), held: s.make, cap: s.say }, `${w}: put ${s.items.join(' and ')} together`, [t.x, t.y]);
    } else if (s.kind === 'solve') {
      await goTo(s.view, w); await solve(s); await settle(600);   // a lock that opens holds taps for a moment, then steps back
    } else {
      const sp = spot(s.spot);
      await goTo(sp.view, w);
      if (s.kind === 'use') await hold(s.item, w);
      if (s.lamp) await hold(s.lamp, w);
      // a used thing goes only if the engine lets it go: kept by keep, or while a step still to do wants it (the attic knife)
      const usedUp = s.kind === 'use' && await page.evaluate(sid => { const E = __ll.E, L = __ll.L, r = JSON.parse(JSON.stringify(__ll.run)), st = E.step(L, sid); E.apply(L, r, st); return !r.items.includes(st.item); }, w);
      const want = { done: [w], itemsAdd: s.kind === 'take' ? [s.item] : s.make ? [s.make] : [], itemsDel: usedUp ? [s.item] : [], cap: s.say || null, view: s.show || null };   // show: a use that takes you close to see it
      if (s.beam) await shineOn(s.spot, want, `${w}: hold the light on ${s.spot}`);
      else await tapSpot(s.spot, want, `${w}: tap ${s.spot}${s.kind === 'use' ? ' holding ' + s.item : ''}`);
    }
    shooting = false;
    const s1 = await snap();
    if (!s1.done.includes(w)) {   // the step did not happen by tapping: do it through the rules, so the rest of the level is still checked
      await page.evaluate(([id, w]) => { const L = __ll.E.level(id), r = __ll.run; __ll.E.apply(L, r, __ll.E.step(L, w)); r.escaped = false; __ll.goPlay(id); }, [id, w]);
      if (s.escape) break;
    }
  }
  // the escape: the celebration, then the card with the way on
  await page.waitForTimeout(fast ? 100 : 1600);
  let e = await snap();
  if (e.escaped) {
    if (!e.cel) await record('fail', 'escaped, but no celebration');
    else {
      await page.waitForTimeout(fast ? 50 : 4000);
      await page.touchscreen.tap(size[0] / 2, size[1] / 2); await page.waitForTimeout(fast ? 80 : 600);
      e = await snap(); if (!e.done_card) await record('fail', 'a tap on the celebration did not bring up the escaped card');
    }
  }
  if (shots) { if (e.escaped) { step = 'escaped'; n++; log.push({ n, step, what: 'the escaped card', after: await shoot('after') }); } await writeFile(join(shots, 'steps.json'), JSON.stringify(log, null, 1)); }
  if (page.errors.length) { await record('fail', 'page errors: ' + page.errors.join(' | ')); page.errors.length = 0; }
  return { escaped: e.escaped, taps, fails: nf, notes: nn };
}
