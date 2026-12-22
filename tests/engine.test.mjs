// Engine tests. Run with:  npm test
// js/levels.js, js/engine.js, js/art.js and js/scenes.js are the files the page loads, so what is tested is what players get.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const file = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const { E, Scenes, Art } = new Function('module', ['levels', 'engine', 'art', 'scenes'].map(f => file(`js/${f}.js`)).join(';\n') + ';return { E: Engine, Scenes, Art }')(undefined);
const inBox = ([x, y, w, h]) => x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= 360 && y + h <= 480;

test('three kinds of escape, each with levels numbered from 1; every id and name different', () => {
  assert.deepEqual(E.TYPE_ORDER, ['rooms', 'boxes', 'dark']);
  for (const t of E.TYPE_ORDER) {
    const ls = E.levelsOf(t);
    assert.ok(ls.length >= 1, `${t} has a level`);
    assert.deepEqual(ls.map(L => L.n), ls.map((_, i) => i + 1), `${t}: levels 1, 2, ...`);
  }
  assert.equal(new Set(E.LEVELS.map(L => L.id)).size, E.LEVELS.length);
  assert.equal(new Set(E.LEVELS.map(L => L.name)).size, E.LEVELS.length);
});

test('every level is well formed: views, spots, steps and items all refer to real things', () => {
  for (const L of E.LEVELS) {
    assert.ok(L.walls.length >= 3, `${L.id}: at least three walls (or sides) to turn between`);
    for (const w of L.walls) assert.ok(L.views[w] && !L.views[w].up, `${L.id}: wall ${w}`);
    for (const [id, v] of Object.entries(L.views)) {
      if (!v.up) continue;
      assert.ok(L.views[v.up], `${L.id}.${id}: hangs off a real view`);
      assert.equal(L.spots.filter(sp => sp.go === id).length, 1, `${L.id}.${id}: exactly one spot leads into it`);
      assert.doesNotThrow(() => E.route(L, id), `${L.id}.${id}: reachable from a wall`);
    }
    assert.equal(new Set(L.spots.map(s => s.id)).size, L.spots.length, `${L.id}: spot ids differ`);
    for (const sp of L.spots) {
      assert.ok(L.views[sp.view], `${L.id}.${sp.id}: on a real view`);
      assert.ok(inBox(sp.hit), `${L.id}.${sp.id}: inside the picture`);
      if (sp.moved) assert.ok(inBox(sp.moved.hit), `${L.id}.${sp.id}: moved, still inside`);
      for (const k of ['showAfter', 'hideAfter', 'goAfter', 'goUntil']) if (sp[k]) assert.ok(E.step(L, sp[k]), `${L.id}.${sp.id}.${k}`);
      if (sp.glint) assert.ok(L.steps.some(s => s.kind === 'take' && s.spot === sp.id), `${L.id}.${sp.id}: glints only on things to pick up`);
    }
    assert.equal(new Set(L.steps.map(s => s.id)).size, L.steps.length, `${L.id}: step ids differ`);
    for (const s of L.steps) {
      if (s.spot) assert.ok(E.spot(L, s.spot), `${L.id}.${s.id}: real spot`);
      for (const n of s.needs || []) assert.ok(E.step(L, n), `${L.id}.${s.id}: needs a real step`);
      if (s.kind === 'solve') { assert.ok(L.views[s.view] && L.views[s.view].up, `${L.id}.${s.id}: a lock in a close-up`); assert.ok(['dial', 'keypad', 'order'].includes(s.pz.type)); }
      for (const it of [s.item, s.make, ...(s.items || [])].filter(Boolean)) assert.ok(L.items[it], `${L.id}.${s.id}: real item ${it}`);
    }
    // every item comes from one place and is used, apart from clues you look at and the torch
    const gets = it => (L.start.items || []).filter(x => x === it).length + L.steps.filter(s => (s.kind === 'take' && s.item === it) || s.make === it).length;
    for (const it of Object.keys(L.items)) {
      assert.equal(gets(it), 1, `${L.id}: ${it} is got exactly once`);
      const used = L.steps.some(s => (s.kind === 'use' && s.item === it) || (s.items || []).includes(it));
      assert.ok(used || L.items[it].shows || L.beam === it, `${L.id}: ${it} is used, read or lights the dark`);
    }
    assert.equal(L.steps.filter(s => s.escape).length, 1, `${L.id}: one way out`);
  }
});

test('every level can be escaped, using every step, with the way out last', () => {
  for (const L of E.LEVELS) {
    const plan = E.plan(L);
    assert.ok(plan, `${L.id}: escapable`);
    assert.deepEqual([...plan].sort(), L.steps.map(s => s.id).sort(), `${L.id}: every step is part of the way out`);
    assert.ok(E.step(L, plan.at(-1)).escape, `${L.id}: the way out comes last`);
  }
});

// plays a level the way the screen does: the right item in hand, the lights as they need to be, locks pressed
function play(L) {
  const run = E.freshRun(L);
  for (const id of E.plan(L)) {
    const s = E.step(L, id);
    assert.ok(E.ready(L, run, s), `${L.id}.${id}: ready in turn`);
    if (s.kind === 'combine') { assert.ok(E.combine(L, run, ...s.items).ok, `${L.id}.${id}: combines`); continue; }
    if (s.kind === 'solve') {
      for (const sp of E.route(L, s.view).taps) assert.ok(E.canGo(run, E.spot(L, sp)), `${L.id}.${id}: the way in to the lock is open`);
      const pz = s.pz, st = E.pzState(L, run, s);
      let r;
      if (pz.type === 'dial') for (let k = 0; k < pz.answer.length; k++) while (st.v[k] !== pz.answer[k]) r = E.press(L, run, id, k);
      if (pz.type === 'keypad') { for (const d of pz.answer) E.press(L, run, id, d); r = E.press(L, run, id, 'OK'); }
      if (pz.type === 'order') for (const k of pz.answer) r = E.press(L, run, id, k);
      assert.ok(r.solved && run.done[id], `${L.id}.${id}: solved`);
      continue;
    }
    const sp = E.spot(L, s.spot);
    for (const t of E.route(L, sp.view).taps) assert.ok(E.canGo(run, E.spot(L, t)), `${L.id}.${id}: can step in to ${sp.view}`);
    if (s.beam && L.id === 'guest') run.flags.lamp = false;
    run.held = s.kind === 'use' ? s.item : null;
    const r = E.tap(L, run, s.spot, { lit: true });
    assert.ok(run.done[id], `${L.id}.${id}: done by a tap (got ${r.kind}: ${r.text})`);
    if (L.id === 'guest') run.flags.lamp = true;
  }
  return run;
}
test('every level can be played to the end by tapping, holding and pressing', () => {
  for (const L of E.LEVELS) assert.ok(play(L).escaped, L.id);
});

test('the clues add up: what you find is the answer to its lock', () => {
  const g = E.level('guest');
  const dialStep = E.step(g, 'dial');
  assert.deepEqual(dialStep.pz.answer.map(i => dialStep.pz.syms[i]), g.items.chalk.shows, 'chalk marks set the wardrobe dial');
  assert.notDeepEqual(dialStep.pz.start, dialStep.pz.answer, 'the dial does not start open');
  assert.equal(g.items.keyTag.shows + g.items.scrap.shows, g.items.keyFull.shows, 'the two halves make the whole tag');
  assert.equal(E.step(g, 'keypad').pz.answer, g.items.keyFull.shows, 'the mended tag is the keypad code');
  const m = E.level('musicbox');
  const order = Object.entries(m.heights).sort((a, b) => b[1] - a[1]).map(([k]) => k);
  assert.deepEqual(E.step(m, 'flowers').pz.answer, order, 'flowers pressed tallest to shortest, as the picture on the back shows');
  assert.equal(new Set(Object.values(m.heights)).size, 4, 'no two flowers the same height');
  const c = E.level('cellar');
  assert.deepEqual(E.step(c, 'arrows').pz.answer, c.painted, 'the painted arrows open the arrow lock');
  const k = E.level('kitchen');
  assert.deepEqual(E.step(k, 'rackDrawer').pz.answer, k.items.recipe.shows, 'the recipe card sets the spice order');
  assert.deepEqual(k.recipe, k.items.recipe.shows, 'the card shows the recipe');
  assert.deepEqual(E.step(k, 'lock').pz.answer, k.rows, 'the biscuit rows set the number lock');
  assert.ok(k.rows.every(n => n >= 1 && n <= 9), 'every row can be counted');
  const sc = E.level('seachest');
  assert.deepEqual(E.step(sc, 'dirlock').pz.answer, Object.entries(sc.compass).sort((a, b) => a[1] - b[1]).map(([p]) => p), 'the dots by the compass points set the order');
  const d = E.level('darkroom');
  assert.equal(E.step(d, 'pad').pz.answer, d.dice.join(''), 'the dice on the photo are the door code');
  assert.equal(d.items.photo.shows, d.dice.join(''), 'the photo shows those dice');
  assert.ok(d.dice.every(n => n >= 1 && n <= 6), 'real dice');
  const st = E.level('study');
  assert.equal(E.step(st, 'safe').pz.answer, st.code, 'the numbers on the chart open the safe');
  assert.deepEqual(E.step(st, 'books').pz.answer, st.word, 'the books spell the word');
  assert.equal(st.word.join(''), 'KEYS', 'a real word');
  const sb = E.level('slidebox'), sd = E.step(sb, 'dial').pz;
  assert.deepEqual(sd.answer.map(i => sd.syms[i]), sb.inlay, 'the inlay sets the wheels');
  assert.notDeepEqual(sd.start, sd.answer, 'the wheels do not start right');
  const at = E.level('attic');
  assert.deepEqual(E.step(at, 'trunk').pz.answer, at.tally, 'the scratches on the rafter open the trunk');
  const gh = E.level('greenhouse');
  assert.equal(E.step(gh, 'lock').pz.answer.join(''), gh.code, 'the plant label opens the door lock');
  assert.equal(gh.items.label.shows, gh.code, 'the label shows the code');
  const cw = E.level('clockwork'), cp = E.step(cw, 'clock').pz;
  assert.deepEqual(cp.answer, [cw.time[0], cw.time[1] / 5], 'the card sets the clock (hour, minutes in fives)');
  assert.equal(cw.items.card.shows, cw.time[0] + ':' + cw.time[1], 'the card shows that time');
  const lh = E.level('lighthouse');
  assert.deepEqual(E.step(lh, 'flags').pz.answer, lh.flags, 'the flags in the log open the signal box');
});

test('taps that cannot work yet say why, and the dark hides things', () => {
  const g = E.level('guest'), run = E.freshRun(g);
  assert.equal(E.tap(g, run, 'doors', { lit: true }).kind, 'locked', 'wardrobe locked before the dial');
  assert.equal(E.tap(g, run, 'keyhole', { lit: true }).text, 'Locked. A keyhole and a keypad');
  assert.equal(E.tap(g, run, 'chalk', { lit: true }).kind, 'say', 'chalk unseen with the lamp on');
  assert.ok(!run.done.chalk);
  assert.equal(E.tap(g, run, 'torchSpot', { lit: true }).text, 'Wedged behind the shoebox', 'the torch is stuck behind the box at first');
  assert.equal(E.tap(g, run, 'lamp').kind, 'toggle'); assert.equal(run.flags.lamp, false);
  assert.ok(E.isDark(g, run, 'bed') && !E.isDark(g, run, 'under'), 'walls go dark, close-ups do not');
  assert.equal(E.tap(g, run, 'drawer', { lit: false }).kind, 'none', 'nothing found in the dark without light');
  assert.equal(E.tap(g, run, 'lamp').kind, 'toggle', 'the lamp switch works in the dark');
  const c = E.level('cellar'), cr = E.freshRun(c);
  assert.ok(E.isDark(c, cr, 'shelves'));
  assert.equal(E.tap(c, cr, 'jar', { lit: false }).kind, 'none');
  assert.equal(E.tap(c, cr, 'jar', { lit: true }).kind, 'open');
  // the wrong thing in hand
  const m = E.level('musicbox'), mr = E.freshRun(m);
  mr.items.push('tinyKey'); mr.held = 'tinyKey';
  assert.equal(E.tap(m, mr, 'socket').kind, 'wrong');
  mr.held = null;
  assert.equal(E.tap(m, mr, 'socket').text, 'A square socket');
  assert.equal(E.tap(m, mr, 'sideDrawer').text, 'Stuck fast');
});

test('locks: a wrong code or order starts again; items that do not belong together say so', () => {
  const g = E.level('guest'), run = E.freshRun(g);
  for (const d of '1234') E.press(g, run, 'keypad', d);
  const r = E.press(g, run, 'keypad', 'OK');
  assert.ok(r.wrong && !r.solved && r.state.v === '', 'wrong code clears');
  const c = E.level('cellar'), cr = E.freshRun(c);
  E.press(c, cr, 'arrows', 'up');
  const w = E.press(c, cr, 'arrows', 'down');
  assert.ok(w.wrong && w.state.v.length === 0, 'wrong arrow starts again');
  run.items.push('torch', 'scrap');
  assert.equal(E.combine(g, run, 'torch', 'scrap').ok, false);
  assert.equal(E.combine(g, run, 'torch', 'torch').ok, false);
});

test('hints: three steps for every step (nudge, where, answer), short, and always about what comes next', () => {
  for (const L of E.LEVELS) {
    for (const s of L.steps) {
      assert.equal(s.hints.length, 3, `${L.id}.${s.id}`);
      assert.equal(new Set(s.hints).size, 3, `${L.id}.${s.id}: three different hints`);
      for (const h of s.hints) assert.ok(h.length > 5 && h.length <= 90, `${L.id}.${s.id}: hint length: ${h}`);
      for (const t of [s.say, s.locked].filter(Boolean)) assert.ok(t.length <= 60, `${L.id}.${s.id}: short text: ${t}`);
    }
    const run = E.freshRun(L), first = E.hint(L, run);
    assert.equal(first.step.id, E.plan(L)[0], `${L.id}: the first hint is about the first step`);
    assert.equal(first.shown, 0);
    E.revealHint(L, run); E.revealHint(L, run); E.revealHint(L, run); E.revealHint(L, run);
    assert.equal(run.hintsUsed, 3, `${L.id}: a step has three hints, counted once each`);
  }
});

test('every view draws in every state on the way out, with no broken numbers or missing pieces', () => {
  for (const L of E.LEVELS) {
    const run = E.freshRun(L);
    const check = () => {
      for (const v of Object.keys(L.views)) {
        const step = L.steps.find(s => s.kind === 'solve' && s.view === v);
        const svg = Scenes.view(L, v, { run, beam: true, pz: step ? E.pzState(L, run, step) : null });
        assert.ok(svg.length > 500, `${L.id}.${v}: drawn`);
        assert.ok(!/NaN|undefined|\[object/.test(svg), `${L.id}.${v}: clean SVG`);
      }
    };
    check();
    for (const id of E.plan(L)) { E.apply(L, run, E.step(L, id)); check(); }
    for (const it of Object.keys(L.items)) assert.ok(!/NaN|undefined/.test(Art.icon(it)), `${L.id}: icon ${it}`);
  }
});

test('no dedication anywhere: the game is about the game', () => {
  for (const f of ['index.html', 'README.md', 'manifest.webmanifest', 'package.json', 'js/levels.js', 'js/app.js', 'js/scenes.js', 'tests/ui.html']) {
    assert.ok(!/lyda/i.test(file(f)), `${f} mentions no dedication`);
    assert.ok(!/made for/i.test(file(f)), `${f}: no "made for"`);
  }
});

test('the browser tests play every built level', () => {
  const m = file('tests/ui.html').match(/const LEVEL_IDS = (\[[^\]]*\])/);
  assert.ok(m, 'tests/ui.html lists its levels');
  assert.deepEqual(JSON.parse(m[1].replace(/'/g, '"')), E.LEVELS.map(L => L.id), 'every level, in order');
});
