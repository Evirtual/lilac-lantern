// Logic tests beyond the engine tests: a player who does things in any order. Run with:
//   node --test tests/logic.test.mjs            (GAME=<folder> to test another copy of the game)
// For a report of softer problems (taps that say nothing, locks that can be guessed before their clue, captions
// that contradict what is drawn there), run: node tools/logic.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
import { loadGame, rng, clone, actions, winnable, openViews } from '../tools/lib/sim.mjs';

const DIR = process.env.GAME ? resolve(process.env.GAME) : resolve(dirname(fileURLToPath(import.meta.url)), '..');
const E = loadGame(DIR);
const WALKS = +process.env.WALKS || 60;
const SHELF = 4;   // the shelf shows four things (js/app.js SLOTS): a fifth would be carried but out of sight

test('every item is used: put to use, joined with another, held as a light, or read for its clue', () => {
  for (const L of E.LEVELS) for (const it of Object.keys(L.items)) {
    const used = L.steps.some(s => (s.kind === 'use' && s.item === it) || (s.kind === 'combine' && s.items.includes(it)) || s.lamp === it)
      || (L.light && it in L.light) || L.items[it].shows;
    const got = (L.start.items || []).includes(it) || L.steps.some(s => s.item === it && s.kind === 'take' || s.make === it);
    assert.ok(got, `${L.id}: ${it} can be had`);
    assert.ok(used, `${L.id}: ${it} is found but never needed`);
  }
});

test('random players: whatever is done in whatever order, the level can still be escaped, and the shelf never overflows', () => {
  const bad = [];
  for (const L of E.LEVELS) {
    for (let w = 0; w < WALKS; w++) {
      const rnd = rng(w * 7919 + L.id.length), run = E.freshRun(L), log = [];
      for (let k = 0; k < 400 && !run.escaped; k++) {
        // mostly the useful thing (so walks get deep), else anything at all
        const acts = actions(E, L, run);
        const useful = acts.filter(a => { const c = clone(run); const n = Object.keys(c.done).length; a.do(c); return Object.keys(c.done).length > n; });
        const pool = useful.length && rnd() < .6 ? useful : acts;
        if (!pool.length) break;
        const a = pool[Math.floor(rnd() * pool.length)];
        const before = clone(run); a.do(run); log.push(a.what);
        if (run.items.length > SHELF) { bad.push(`${L.id}: ${run.items.length} things carried (${run.items}) after ${log.join(', ')}`); break; }
        if (!run.escaped && !winnable(E, L, run)) { bad.push(`${L.id}: can no longer be escaped after ${log.join(', ')} (done: ${Object.keys(run.done)}, carrying ${run.items})`); break; }
        if (!run.escaped && !E.hint(L, run)) { bad.push(`${L.id}: no hint to give after ${log.join(', ')}`); break; }
        if (run.held && !run.items.includes(run.held)) { bad.push(`${L.id}: holding ${run.held}, which is not carried, after ${log.join(', ')}`); break; }
        void before;
      }
      if (bad.length && bad[bad.length - 1].startsWith(L.id)) break;   // one example a level is enough
    }
  }
  assert.deepEqual(bad, []);
});

test('the wrong thing in hand: nothing changes, and the right thing is never refused', () => {
  const bad = [];
  for (const L of E.LEVELS) {
    const plan = E.plan(L);
    for (let i = 0; i < plan.length; i++) {
      const run = E.freshRun(L); for (const sid of plan.slice(0, i)) E.apply(L, run, E.step(L, sid));
      for (const v of openViews(E, L, run)) for (const sp of E.spotsIn(L, run, v)) for (const h of run.items) {
        const c = clone(run); c.held = h; const before = clone(c);
        const r = E.tap(L, c, sp.id, { lit: true });
        if (r.kind === 'wrong') {
          if (JSON.stringify(c) !== JSON.stringify(before)) bad.push(`${L.id}: ${h} on ${sp.id} was refused but changed things`);
          const want = L.steps.find(s => s.spot === sp.id && !run.done[s.id] && s.kind === 'use' && s.item === h);
          if (want) bad.push(`${L.id}: ${h} on ${sp.id} is what ${want.id} needs, yet "${r.text}"`);
          if (!r.text) bad.push(`${L.id}: ${h} on ${sp.id} refused without a word`);
        }
      }
    }
  }
  assert.deepEqual(bad, []);
});

test('hints only ever point at something that can be done now, on a thing that is there', () => {
  const bad = [];
  for (const L of E.LEVELS) for (let w = 0; w < 40; w++) {
    const rnd = rng(w + 1), run = E.freshRun(L);
    for (let k = 0; k < 200 && !run.escaped; k++) {
      const h = E.hint(L, run);
      if (!h) { bad.push(`${L.id}: no hint before the escape`); break; }
      const s = h.step;
      if (s.spot) { const sp = E.spot(L, s.spot); if (!E.spotShown(L, run, sp)) bad.push(`${L.id}: the hint for ${s.id} is about ${s.spot}, which is not there yet`); }
      if (s.kind === 'use' && !run.items.includes(s.item)) bad.push(`${L.id}: the hint for ${s.id} needs ${s.item}, not carried`);
      if (s.kind === 'solve' && !openViews(E, L, run).includes(s.view)) bad.push(`${L.id}: the hint for ${s.id} is a lock that cannot be reached`);
      const can = L.steps.filter(x => E.ready(L, run, x));
      E.apply(L, run, can[Math.floor(rnd() * can.length)]);
    }
  }
  assert.deepEqual([...new Set(bad)], []);
});

test('a run saved as text and read back plays on the same', () => {
  for (const L of E.LEVELS) {
    const plan = E.plan(L), half = Math.floor(plan.length / 2), run = E.freshRun(L);
    for (const sid of plan.slice(0, half)) E.apply(L, run, E.step(L, sid));
    const back = JSON.parse(JSON.stringify(run));
    assert.deepEqual(back, run);
    assert.equal(E.nextStep(L, back)?.id, E.nextStep(L, run)?.id, `${L.id}: the same next step`);
    assert.ok(winnable(E, L, back), `${L.id}: still escapable`);
  }
});

test('found by the random players, kept fixed: the floorboard first, then the canvases; the lamp joined too early', () => {
  // the attic: prising up the floorboard with the palette knife used to use the knife up, so the canvases could never be cut
  const at = E.level('attic'), r = E.freshRun(at);
  for (const id of ['sheet', 'shutters', 'knife']) E.apply(at, r, E.step(at, id));
  r.held = 'knife';
  assert.equal(E.tap(at, r, 'board', { lit: true }).kind, 'use');
  assert.ok(r.items.includes('knife'), 'the knife is still carried after lifting the board');
  r.held = 'knife';   // a thing kept goes back on the shelf, let go: picked up again
  assert.equal(E.tap(at, r, 'canvases', { lit: true }).kind, 'use', 'and still cuts the string');
  assert.ok(winnable(E, at, r));
  // the lighthouse: the lamp joined with the stencil before the door's wall lamp was lit left no lamp to light it with. The wall
  // lamps are lit with the matches now, which are kept: joined early, the door's lamp can still be lit and the room left
  const lh = E.level('lighthouse'), q = E.freshRun(lh);
  for (const id of ['lampBody', 'wick', 'lamp', 'stoveLamp', 'chest', 'stencil']) E.apply(lh, q, E.step(lh, id));
  assert.equal(E.combine(lh, q, 'lamp', 'stencil').ok, true, 'they join before the door\'s lamp is lit');
  assert.ok(!q.done.doorLamp && E.ready(lh, q, E.step(lh, 'doorLamp')) && winnable(E, lh, q), 'the door\'s lamp can still be lit, and the room left');
  E.apply(lh, q, E.step(lh, 'doorLamp'));
  assert.ok(winnable(E, lh, q), 'and after it too');
});

test('a thing used up or joined into another is never still wanted elsewhere, whichever comes first', () => {
  // for each step that takes an item away (a use that does not keep it, or a joining), and each other step that wants
  // that item: play everything else that can be done first, then the taking-away step, and the level must still be escapable
  const bad = [];
  for (const L of E.LEVELS) for (const a of L.steps) {
    const gone = a.kind === 'use' && !a.keep ? [a.item] : a.kind === 'combine' ? a.items : [];
    for (const b of L.steps) if (b !== a && gone.some(i => b.item === i || b.lamp === i || (b.items || []).includes(i))) {
      const r = E.freshRun(L);
      for (let k = 0; k < 300; k++) { const s = L.steps.find(x => x !== a && x !== b && !x.escape && E.ready(L, r, x)); if (!s) break; E.apply(L, r, s); }
      if (!E.ready(L, r, a) || r.done[b.id]) continue;
      if (a.kind === 'combine') { if (!E.combine(L, r, ...a.items).ok) continue; } else E.apply(L, r, a);
      if (!winnable(E, L, r)) bad.push(`${L.id}: ${a.id} before ${b.id} leaves the level stuck (carrying ${r.items})`);
    }
  }
  assert.deepEqual(bad, []);
});

// every state a player can be in: along the way out, and along random orders
function everyState(L, walks = 40) {
  const states = [], plan = E.plan(L);
  for (let i = 0; i < plan.length; i++) { const r = E.freshRun(L); for (const sid of plan.slice(0, i)) E.apply(L, r, E.step(L, sid)); states.push(r); }
  for (let w = 0; w < walks; w++) {
    const rnd = rng(w + 11), r = E.freshRun(L);
    for (let k = 0; k < 100; k++) { const can = L.steps.filter(s => !s.escape && E.ready(L, r, s)); if (!can.length) break; E.apply(L, r, can[Math.floor(rnd() * can.length)]); states.push(clone(r)); }
  }
  return states;
}

test('no tap is silent, none tells again what was just done, and no caption calls a place empty with a thing to take on it', () => {
  // a tap on anything shown, with nothing in hand and the light on it, always says something; a used clue still
  // says its clue (in other words than the step did), and "empty" is only said once what lay there is taken
  const bad = new Set(), EMPTY = /\b(empty|nothing|only|just dust|no more)\b/i;
  for (const L of E.LEVELS) for (const run of everyState(L)) for (const v of openViews(E, L, run)) for (const sp of E.spotsIn(L, run, v)) {
    const c = clone(run); c.held = null;
    const r = E.tap(L, c, sp.id, { lit: true });
    if (r.kind === 'go' || r.kind === 'toggle' || r.kind === 'escape') continue;   // the way out has its celebration
    if (!r.text) { bad.add(`${L.id}: ${v}/${sp.id} says nothing (done: ${Object.keys(run.done)})`); continue; }
    if (r.kind === 'say' && L.steps.some(s => s.spot === sp.id && run.done[s.id] && s.say === r.text)) bad.add(`${L.id}: ${v}/${sp.id} says "${r.text}" again`);
    if (EMPTY.test(r.text)) {
      const [x, y, w, h] = E.spotHit(L, run, sp);
      const lying = E.spotsIn(L, run, v).find(o => o !== sp && L.steps.some(s => s.spot === o.id && s.kind === 'take' && !run.done[s.id] && E.ready(L, run, s))
        && (([a, b, ww, hh]) => a < x + w + 12 && a + ww > x - 12 && b < y + h + 12 && b + hh > y - 12)(E.spotHit(L, run, o)));
      if (lying) bad.add(`${L.id}: ${v}/${sp.id} says "${r.text}" while ${lying.id} lies there to take`);
    }
  }
  assert.deepEqual([...bad], []);
});

test('what a thing says after a change: keyed by real steps, short, no full stop, in the voice of the rest', () => {
  for (const L of E.LEVELS) for (const sp of L.spots) {
    for (const [id, t] of Object.entries(sp.sayAfter || {})) {
      assert.ok(E.step(L, id), `${L.id}.${sp.id}: sayAfter names a step: ${id}`);
      assert.ok(t.length > 5 && t.length <= 64 && !/\.$/.test(t), `${L.id}.${sp.id}: short, no full stop: ${t}`);
    }
    if (sp.say) assert.ok(sp.say.length <= 64 && !/\.$/.test(sp.say), `${L.id}.${sp.id}: short, no full stop: ${sp.say}`);
  }
});
