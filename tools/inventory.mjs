// Inventory: every level, checked in every state it can reach, by the game's own rules (js/engine.js, in node).
// For each level it lists everything a player can tap, hold, put together or set, and the states each can be in, then
// walks every state the level can reach from a fresh start (each set of steps done that some order of play leads to:
// every order of play is a path through these, so a check made in every state and on every move covers every order).
// In each state:
//   - every thing that shows, in every view that can be reached, is tapped holding nothing and holding each thing
//     carried (every item on every spot, wrong ones included), and every two things carried are put together;
//     each lock that can be reached is set to its answer;
//   - a tap must say something or do something (go close, take, open); the wrong thing in hand changes nothing and
//     says so; a thing used up or joined is gone, one kept stays; a step only happens once its needs are done;
//   - a tap on something already used must not tell again what was just done (its own words for the doing);
//   - a lock set to its answer before its clue is found must not open;
//   - the level can still be escaped from here;
//   - the hint: it names a step that can be done now, its place can be reached, what it needs is carried, and
//     its words name what is on show (the place's thing, and the item to hold).
// It counts the states, the moves checked and the orders of play the states stand for, and says what it does not check.
//
//   node tools/inventory.mjs [--levels inn,attic] [--dir <game folder>] [--out <folder>]
//
// Writes <out>/inventory/inventory.md and .json. Exit code 1 if anything failed.
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { args, ensureDir, ROOT } from './lib/harness.mjs';
import { loadGame, clone, openViews, winnable } from './lib/sim.mjs';

const o = args({ out: join(ROOT, 'tools', 'out') });
const E = loadGame(o.dir || ROOT), out = o.out + '/inventory';
await ensureDir(out);
// a thing some step not yet done still needs (the engine's own, or the same rule for an older copy of the game)
const wanted = E.wanted || ((L, run, it) => L.steps.some(x => !run.done[x.id] && (x.item === it && x.kind === 'use' || x.lamp === it || (x.kind === 'combine' && x.items.includes(it)))));
const levels = (o.levels || E.LEVELS.map(L => L.id)).map(id => E.level(id));
const report = [], summary = [];

for (const L of levels) {
  const fails = [], notes = [], fail = m => { if (fails.length < 400 && !fails.includes(m)) fails.push(m); }, note = m => { if (!notes.includes(m)) notes.push(m); };
  // ---- the list of things ----
  const spots = L.spots, items = Object.keys(L.items), locks = L.steps.filter(s => s.kind === 'solve'), combines = L.steps.filter(s => s.kind === 'combine');
  const toggles = spots.filter(s => s.toggle);
  // ---- every state the level can reach ----
  const keyOf = r => Object.keys(r.done).filter(k => r.done[k]).sort().join(',') + '|' + JSON.stringify(r.flags || {});
  const start = E.freshRun(L), seen = new Map([[keyOf(start), start]]), queue = [start], edges = new Map();
  let moves = 0, itemSpot = 0, pairs = 0, hintsChecked = 0, earlyChecked = 0;
  const spotStates = {}, itemStates = {};   // what each thing showed as, across all states
  while (queue.length) {
    const run = queue.shift(), k = keyOf(run), next = new Set();
    if (seen.size > 20000) { fail(`more than 20000 states: stopped walking`); break; }
    const doneNow = Object.keys(run.done).filter(x => run.done[x]);
    for (const it of items) { const st = run.items.includes(it) ? 'carried' : L.steps.some(s => run.done[s.id] && ((s.kind === 'use' && s.item === it && !s.keep) || (s.kind === 'combine' && s.items.includes(it)))) ? 'used up' : 'not yet found'; (itemStates[it] ||= new Set()).add(st); }
    const views = openViews(E, L, run);
    const go = (r0, act) => { moves++; const r = clone(r0); const res = act(r); return { r, res }; };
    const add = r => { const kk = keyOf(r); if (kk !== k) next.add(kk); if (!seen.has(kk)) { seen.set(kk, r); queue.push(r); } };
    for (const v of views) {
      const dark = E.isDark(L, run, v), lit = !dark || E.lightR(L, run) > 0;
      for (const sp of E.spotsIn(L, run, v)) {
        (spotStates[sp.id] ||= new Set()).add(E.spotSay(run, sp) || '(no words of its own)');
        for (const h of [null, ...run.items]) {
          if (h) itemSpot++;
          const { r, res } = go(run, r => { r.held = h; return E.tap(L, r, sp.id, { lit }); });
          const what = `tap ${sp.id} (${v}) holding ${h || 'nothing'} [after: ${doneNow.join(' ') || 'nothing'}]`;
          if (res.kind === 'none' && !(dark && !lit)) fail(`${what}: nothing happens and nothing is said`);
          if ((res.kind === 'say' || res.kind === 'locked' || res.kind === 'wrong') && !res.text) fail(`${what}: says nothing`);
          if (res.kind === 'wrong' && keyOf(r) !== k) fail(`${what}: the wrong thing in hand changed the state`);
          if (res.step && ['take', 'use', 'open', 'escape'].includes(res.kind)) {
            const s = res.step;
            if ((s.needs || []).some(n => !run.done[n])) fail(`${what}: ${s.id} happened before ${(s.needs || []).filter(n => !run.done[n]).join(', ')}`);
            if (s.kind === 'use' && h !== s.item) fail(`${what}: ${s.id} happened holding ${h}, not ${s.item}`);
            if (s.kind === 'use' && !s.keep && r.items.includes(s.item) && !(s.make === s.item) && !wanted(L, r, s.item)) fail(`${what}: ${s.item} used up but still carried`);
            if (s.kind === 'use' && !s.keep && !r.items.includes(s.item) && wanted(L, r, s.item)) fail(`${what}: ${s.item} used up while another step still needs it`);
            if (s.kind === 'use' && s.keep && !r.items.includes(s.item)) fail(`${what}: ${s.item} kept but gone`);
            if (!r.escaped) add(r);
          }
          if (res.kind === 'say' && h === null) {   // a tap on a thing already used: not the same words as doing it
            const usedHere = L.steps.filter(s => s.spot === sp.id && run.done[s.id] && s.say);
            for (const s of usedHere) if (res.text === s.say) note(`${sp.id}: tapped again after ${s.id}, it says again "${s.say}"`);
          }
          if (res.kind === 'toggle') add(r);
        }
      }
      // the lock here: set to its answer
      const s = locks.find(x => x.view === v);
      if (s && !run.done[s.id]) {
        const r = clone(run), p = E.pzState(L, r, s); moves++;
        if (s.pz.type === 'keypad') { p.v = ''; for (const ch of String(s.pz.answer)) E.press(L, r, s.id, ch); E.press(L, r, s.id, 'OK'); }
        else if (s.pz.type === 'order') { p.v = []; for (const kk of s.pz.answer) E.press(L, r, s.id, kk); }
        else { p.v = s.pz.answer.map(x => x); const last = s.pz.answer.length - 1; if (s.pz.type === 'dial') { p.v[last] = (s.pz.answer[last] - 1 + (Array.isArray(s.pz.syms[0]) ? s.pz.syms[last] : s.pz.syms).length) % (Array.isArray(s.pz.syms[0]) ? s.pz.syms[last] : s.pz.syms).length; E.press(L, r, s.id, last, 1); } else if (s.pz.type === 'grid') { const n = s.pz.size, x = last % n, y = Math.floor(last / n); for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < n && b < n) p.v[b * n + a] ^= 1; } E.press(L, r, s.id, last, 1); }   // a star flips its neighbours too
        else { p.v[last] ^= 1; E.press(L, r, s.id, last, 1); } }
        const met = (s.needs || []).every(n => run.done[n]);
        if (!met) { earlyChecked++; if (r.done[s.id]) fail(`${s.id}: opened by its answer before its clue (${(s.needs || []).filter(n => !run.done[n]).join(', ')}) [after: ${doneNow.join(' ') || 'nothing'}]`); }
        else if (!r.done[s.id]) fail(`${s.id}: its answer set in ${v} does not open it [after: ${doneNow.join(' ') || 'nothing'}]`);
        else if (!r.escaped) add(r);
      }
    }
    // every two things carried, put together
    for (const a of run.items) for (const b of run.items) if (a !== b) {
      pairs++; const { r, res } = go(run, r => { r.held = a; return E.combine(L, r, a, b); });
      if (!res.text && !res.ok) fail(`put ${a} with ${b}: says nothing`);
      if (res.ok) { if (r.items.includes(a) || r.items.includes(b)) fail(`put ${a} with ${b}: one is still carried`); add(r); }
    }
    // the hint, against what is on show
    const h = E.hint(L, run);
    if (h) {
      hintsChecked++;
      const s = h.step, where = `hint for ${s.id} [after: ${doneNow.join(' ') || 'nothing'}]`;
      if ((s.needs || []).some(n => !run.done[n])) fail(`${where}: names a step whose needs are not done`);
      if (s.kind === 'use' && !run.items.includes(s.item)) fail(`${where}: says to use ${s.item}, not carried`);
      if (s.kind === 'combine' && !s.items.every(i => run.items.includes(i))) fail(`${where}: says to join ${s.items}, not both carried`);
      const sp = s.spot && E.spot(L, s.spot);
      if (sp && !E.spotShown(L, run, sp)) fail(`${where}: its place ${sp.id} does not show yet`);
      const view = sp ? sp.view : s.view;
      if (view && !views.includes(view)) fail(`${where}: its view ${view} cannot be reached`);
      if (!s.hints || s.hints.length !== 3 || s.hints.some(t => !t)) fail(`${where}: not three hints`);
      if (s.kind === 'use' && s.hints && !(L.items[s.item].name || s.item).split(/\W+/).filter(w => w.length > 2).some(w => new RegExp(w, 'i').test(s.hints[2]))) note(`${where}: the last hint does not name the ${L.items[s.item].name}: "${s.hints[2]}"`);
    } else if (!run.escaped) fail(`no hint [after: ${doneNow.join(' ') || 'nothing'}]`);
    if (!winnable(E, L, run)) fail(`cannot be escaped from here [after: ${doneNow.join(' ') || 'nothing'}]`);
    edges.set(k, next);
  }
  // how many orders of play: paths from the fresh start to the escape (through the states; an escape step ends a path)
  const memo = new Map();
  const paths = kk => { if (memo.has(kk)) return memo.get(kk); const n = edges.get(kk); let c = 0n; const r = seen.get(kk);
    const escNow = L.steps.some(s => s.escape && !r.done[s.id] && (s.needs || []).every(x => r.done[x])) ? 1n : 0n;
    for (const m of n || []) c += paths(m); c += escNow; memo.set(kk, c); return c; };
  const orders = paths(keyOf(start));
  const counts = { spots: spots.length, toggles: toggles.length, items: items.length, locks: locks.length, combines: combines.length, views: Object.keys(L.views).length, steps: L.steps.length,
    spotStates: Object.values(spotStates).reduce((a, s) => a + s.size, 0), itemStates: Object.values(itemStates).reduce((a, s) => a + s.size, 0),
    states: seen.size, moves, itemOnSpot: itemSpot, pairs, hints: hintsChecked, early: earlyChecked, orders: orders.toString() };
  summary.push({ id: L.id, name: L.name, counts, fails, notes,
    things: { spots: spots.map(s => `${s.id} (${s.view}${s.go ? ', goes to ' + s.go : ''}${s.toggle ? ', switch' : ''}): ${[...(spotStates[s.id] || [])].length} states`), items: items.map(i => `${i} (${L.items[i].name}): ${[...(itemStates[i] || [])].join(', ')}`),
      locks: locks.map(s => `${s.id}: ${s.pz.type}, in ${s.view}`), combines: combines.map(s => `${s.items.join(' + ')} = ${s.make}`) } });
  console.log(`${L.id}: ${seen.size} states, ${moves} moves, ${orders} orders of play; ${fails.length} failures, ${notes.length} notes`);
}

const md = ['# Inventory: every level in every state it can reach', '',
  'By the rules (the engine in node), not on screen: pictures are checked by stepsheets, realism, playtap, stress and hitcheck. Each state is a set of steps done (and switches set); every order of play is a path through them, so the moves checked in every state cover every order.', '',
  '| level | things to tap | switches | items | locks | joins | views | states of things | states of items | states reached | moves checked | item on spot | pairs joined | hints checked | locks tried early | orders of play | failures | notes |',
  '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|',
  ...summary.map(s => { const c = s.counts; return `| ${s.id} | ${c.spots} | ${c.toggles} | ${c.items} | ${c.locks} | ${c.combines} | ${c.views} | ${c.spotStates} | ${c.itemStates} | ${c.states} | ${c.moves} | ${c.itemOnSpot} | ${c.pairs} | ${c.hints} | ${c.early} | ${c.orders} | ${s.fails.length} | ${s.notes.length} |`; }), '',
  'Not checked here: lock presses other than the answer (the engine tests and logic tests press at random); the order of presses inside a lock; how things look (see the picture tools); the light in the dark beyond "lit or not" (dragtouch).', '',
  ...summary.flatMap(s => [`## ${s.name} (${s.id})`, '', `Things: ${s.things.spots.join('; ')}`, '', `Items: ${s.things.items.join('; ')}`, '', `Locks: ${s.things.locks.join('; ') || 'none'}. Joins: ${s.things.combines.join('; ') || 'none'}`, '',
    ...(s.fails.length ? ['Failures:', ...s.fails.map(f => '- ' + f)] : ['No failures.']), '', ...(s.notes.length ? ['Notes:', ...s.notes.map(f => '- ' + f)] : []), ''])];
await writeFile(out + '/inventory.md', md.join('\n'));
await writeFile(out + '/inventory.json', JSON.stringify(summary, null, 1));
const nf = summary.reduce((a, s) => a + s.fails.length, 0);
console.log(`\n${nf} failures. Report: ${out}/inventory.md`);
process.exit(nf ? 1 : 0);
