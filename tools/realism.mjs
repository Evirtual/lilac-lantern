// Build realism: things drawn partly behind other things, for a person to judge. Each level is played by its solution;
// after every step every view is drawn (lit, without the dark), and each solid shape, and each thing drawn as a whole
// (an item, a key in its hole), is compared with every solid shape drawn after it, over it. A pair is listed when the later
// one hides between 12% and 88% of the earlier one: the earlier is then partly cut by something in front of it, as the
// train's vent was by the door frame, or a later shape pokes out over an edge, as the clock's pendulum did over its glass.
// A later shape wholly inside the earlier one is a detail on it and is not listed. Most pairs left are meant (a hinge on its door, a face in its clock); the crops are for a person to say which are not.
//   behind   the earlier shape is partly hidden by the later one
//   edge     a frame drawn as an outline (no fill) runs across a shape that is partly inside it and partly out
// Glass, glows, shadows, light and the vignette are see-through and are not counted as hiding anything.
//
//   node tools/realism.mjs [--levels train,clocks] [--min 12] [--max 88] [--crops 0] [--dir <game folder>] [--out <folder>]
//
// Writes <out>/realism/realism.md and .json (each pair once, with the steps it shows at), and a crop of each pair
// (<level>-<n>.png: the earlier shape outlined red, the later blue). Always exits 0: these are for reading.
import { join } from 'node:path';
import { writeFile } from 'node:fs/promises';
import { args, launch, serve, phone, openGame, ensureDir, ROOT } from './lib/harness.mjs';

const o = args({ out: join(ROOT, 'tools', 'out'), min: 12, max: 88, crops: 1 });
const out = o.out + '/realism', lo = +o.min / 100, hi = +o.max / 100, Z = 2;
await ensureDir(out);
const srv = await serve(o.dir, o.port), browser = await launch();
const { page } = await phone(browser, [412, 915], { scale: Z });
await openGame(page, srv.url);
await page.evaluate(() => {
  const box = document.createElement('div'); box.id = 'shotBox';
  Object.assign(box.style, { position: 'fixed', left: 0, top: 0, width: '360px', height: '640px', zIndex: 99999, background: '#000' });
  box.innerHTML = '<svg id="shotSvg" viewBox="0 0 360 640" width="360" height="640" style="display:block"><g id="shotScene"></g><g id="shotLeaf"></g><g id="shotMarks"></g></svg>';
  document.body.append(box);
  // the run after the first k steps of the solution, one view of it drawn, without the darkness
  window.__drawAt = (id, k, view) => {
    const E = __ll.E, L = E.level(id), run = E.freshRun(L);
    for (const s of E.plan(L).slice(0, k)) { const st = E.step(L, s); if (st.kind === 'solve' && st.pz) { const p = E.pzState(L, run, st); p.v = Array.isArray(st.pz.answer) ? [...st.pz.answer] : st.pz.answer; } E.apply(L, run, st); }
    run.view = view;
    const st = L.steps.find(s => s.kind === 'solve' && s.view === view), pz = st ? E.pzState(L, run, st) : null, op = { run, beam: false, thumb: false, pz };
    document.getElementById('shotScene').innerHTML = Scenes.view(L, view, op); document.getElementById('shotLeaf').innerHTML = Scenes.leaf(L, view, op) || '';
    document.getElementById('shotMarks').innerHTML = '';
  };
  // the shapes as drawn, in order, each with its box in the view's units
  window.__shapes = () => {
    const svg = document.getElementById('shotSvg'), inv = svg.getScreenCTM().inverse(), list = [];
    const seeThrough = el => {
      const f = (el.getAttribute('fill') || '') + ' ' + (el.getAttribute('style') || '') + ' ' + (el.getAttribute('filter') || '');
      if (/Glass|Glow|Shadow|shadow|Light|Rain|Vign|vign|mix-blend|Beam|Haze|Fog|Mist|Shine|Dust|Grain|Cloth\)" opacity/.test(f)) return true;
      const op = +(el.getAttribute('opacity') ?? 1) * +(el.getAttribute('fill-opacity') ?? 1);
      if (op < .6) return true;
      for (let p = el.parentElement; p && p.id !== 'shotSvg'; p = p.parentElement) { if (+(p.getAttribute('opacity') ?? 1) < .6 || p.tagName === 'mask' || p.tagName === 'clipPath' || p.tagName === 'defs' || p.tagName === 'pattern') return true; }
      return false;
    };
    const box = el => { const b = el.getBBox(), m = inv.multiply(el.getScreenCTM()); const pts = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].map(([x, y]) => new DOMPoint(x, y).matrixTransform(m));
      const xs = pts.map(p => p.x), ys = pts.map(p => p.y); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
    const desc = el => { const a = n => el.getAttribute(n); const t = el.tagName;
      return t === 'g' ? 'a drawn thing ' + (el.outerHTML.match(/<g transform="[^"]*"/) || [''])[0].slice(3, 90)
        : t + ' ' + ['x', 'y', 'width', 'height', 'cx', 'cy', 'r', 'rx', 'ry', 'd'].filter(n => a(n) != null).map(n => `${n}=${String(a(n)).slice(0, 40)}`).join(' ') + ` fill=${a('fill') || ''}`; };
    let n = 0;
    const walk = node => {
      for (const el of node.children) {
        const t = el.tagName;
        if (t === 'defs' || t === 'clipPath' || t === 'mask' || t === 'linearGradient' || t === 'radialGradient' || t === 'filter' || t === 'pattern' || t === 'title' || t === 'text') continue;
        if (t === 'g') {
          // an item or a thing in its hole (scaled): one whole
          if (/scale\(/.test(el.getAttribute('transform') || '') && !seeThrough(el)) { el.dataset.rn = n; list.push({ n: n++, kind: 'thing', solid: true, frame: false, b: box(el), d: desc(el) }); }
          else walk(el);
          continue;
        }
        if (!/^(rect|circle|ellipse|path|polygon)$/.test(t)) continue;
        const fill = el.getAttribute('fill'), stroke = el.getAttribute('stroke'), b = box(el), w = b[2] - b[0], h = b[3] - b[1];
        if (w < 4 || h < 4 || (w >= 356 && h >= 400)) continue;   // hairlines and whole backgrounds
        const frame = (fill === 'none' || fill === 'transparent') && stroke && stroke !== 'none' && +(el.getAttribute('stroke-width') || 1) >= 1.5 && w >= 24 && h >= 24 && !seeThrough(el);
        const solid = fill && fill !== 'none' && fill !== 'transparent' && !seeThrough(el);
        if (!frame && !solid) continue;
        el.dataset.rn = n; list.push({ n: n++, kind: t, solid, frame, b, d: desc(el) });
      }
    };
    walk(document.getElementById('shotScene'));
    return list;
  };
  window.__mark = (a, b) => { const r = (bx, c) => `<rect x="${bx[0]}" y="${bx[1]}" width="${bx[2] - bx[0]}" height="${bx[3] - bx[1]}" fill="none" stroke="${c}" stroke-width="1.2" stroke-dasharray="3 2"/>`;
    document.getElementById('shotMarks').innerHTML = r(a, '#ff3040') + r(b, '#40a0ff'); };
});

const area = b => Math.max(0, b[2] - b[0]) * Math.max(0, b[3] - b[1]);
const inter = (a, b) => area([Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])]);
const ids = o.levels || await page.evaluate(() => __ll.E.LEVELS.map(L => L.id));
const found = [], counts = {};
for (const id of ids) {
  const info = await page.evaluate(id => { const E = __ll.E, L = E.level(id); return { views: Object.keys(L.views), plan: E.plan(L) }; }, id);
  const seen = new Map(); let drawn = 0, shapes = 0, pairs = 0;
  for (let k = 0; k <= info.plan.length; k++) for (const v of info.views) {
    await page.evaluate(([id, k, v]) => __drawAt(id, k, v), [id, k, v]);
    const list = await page.evaluate(() => __shapes()); drawn++; shapes += list.length;
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const A = list[i], B = list[j], aA = area(A.b); if (!aA) continue; pairs++;
      // a later shape wholly inside the earlier one is a detail set on it (a panel on a door, a face in its clock): not counted
      if (B.b[0] >= A.b[0] - 1 && B.b[1] >= A.b[1] - 1 && B.b[2] <= A.b[2] + 1 && B.b[3] <= A.b[3] + 1) continue;
      let why = null, f = 0;
      if (B.solid && A.solid) { f = inter(A.b, B.b) / aA; if (f > lo && f < hi) why = 'behind'; }
      if (!why && B.frame && A.solid) { const inside = inter(A.b, B.b) / aA; if (inside > lo && inside < hi && area(A.b) < area(B.b)) { why = 'edge'; f = inside; } }
      if (!why) continue;
      const key = `${v}|${why}|${A.d}|${B.d}`;
      if (seen.has(key)) { seen.get(key).steps.push(k); continue; }
      seen.set(key, { level: id, view: v, why, f: +f.toFixed(2), a: A, b: B, steps: [k], first: k });
    }
  }
  counts[id] = { views: info.views.length, states: info.plan.length + 1, drawn, shapes, pairs, listed: seen.size };
  let n = 0;
  for (const p of seen.values()) {
    p.n = ++n; p.crop = `${id}-${n}.png`;
    if (+o.crops) {
      await page.evaluate(([id, k, v]) => __drawAt(id, k, v), [id, p.first, p.view]);
      await page.evaluate(([a, b]) => __mark(a, b), [p.a.b, p.b.b]);
      const u = [Math.min(p.a.b[0], p.b.b[0]), Math.min(p.a.b[1], p.b.b[1]), Math.max(p.a.b[2], p.b.b[2]), Math.max(p.a.b[3], p.b.b[3])];
      const x = Math.max(0, u[0] - 24), y = Math.max(0, u[1] - 24), w = Math.min(360 - x, u[2] - u[0] + 48), h = Math.min(640 - y, u[3] - u[1] + 48);
      await page.screenshot({ path: `${out}/${p.crop}`, clip: { x, y, width: Math.max(8, w), height: Math.max(8, h) } });
    }
    found.push(p);
  }
  console.log(`${id}: ${counts[id].drawn} views drawn, ${counts[id].shapes} shapes, ${counts[id].pairs} pairs compared, ${seen.size} listed`);
}
const md = ['# Build realism: shapes partly behind others', '', `Played by the solution, every view after every step, lit. Listed when a later solid shape hides ${o.min}–${o.max}% of an earlier one (behind), or an outline frame runs across a shape (edge). Each pair once; "steps" are the numbers of steps done when it shows. Crops: earlier red, later blue.`, '',
  '| level | views | states | views drawn | shapes | pairs compared | listed |', '|---|---|---|---|---|---|---|',
  ...Object.entries(counts).map(([id, c]) => `| ${id} | ${c.views} | ${c.states} | ${c.drawn} | ${c.shapes} | ${c.pairs} | ${c.listed} |`), '',
  ...found.map(p => `- **${p.level} ${p.n}** ${p.view}, ${p.why} ${Math.round(p.f * 100)}%, steps ${p.steps[0]}${p.steps.length > 1 ? '–' + p.steps.at(-1) : ''}: ${p.a.d} | under | ${p.b.d}  (${p.crop})`)];
await writeFile(`${out}/realism.md`, md.join('\n'));
await writeFile(`${out}/realism.json`, JSON.stringify({ counts, found: found.map(({ a, b, ...p }) => ({ ...p, a: a.d, b: b.d, ab: a.b, bb: b.b })) }, null, 1));
console.log(`${found.length} pairs listed; ${out}/realism.md`);
await browser.close(); srv.close();
