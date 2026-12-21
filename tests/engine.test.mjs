// Engine tests. Run with:  npm test
// js/rooms.js and js/engine.js are the same files the page loads, so what is tested is exactly what players get.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = f => readFileSync(new URL('../js/' + f, import.meta.url), 'utf8');
const E = new Function('module', read('rooms.js') + ';\n' + read('engine.js') + ';return Engine')(undefined);
const PUBLISHED = { easy: 3, medium: 4, hard: 5, expert: 6 };   // rooms per level, as the Menu and README say
const solves = r => r.steps.filter(s => s.kind === 'solve');

test('four levels with 3, 4, 5 and 6 rooms: 18 rooms, every id and name different', () => {
  assert.deepEqual(E.ORDER, ['easy', 'medium', 'hard', 'expert']);
  for (const lv of E.ORDER) assert.equal(E.LEVELS[lv].rooms.length, PUBLISHED[lv], lv);
  assert.equal(E.ROOMS.length, 18);
  assert.equal(new Set(E.ROOMS.map(r => r.id)).size, 18);
  assert.equal(new Set(E.ROOMS.map(r => r.name)).size, 18);
  for (const lv of E.ORDER.slice(2)) for (const id of E.LEVELS[lv].rooms) assert.ok(solves(E.room(id)).length >= 3, `${id}: hard and expert rooms have at least three puzzles`);
  for (const r of E.ROOMS) assert.ok(solves(r).length >= 2, `${r.id}: at least two puzzles`);
});

test('the first room is the casino, won by a bell slot, a scratch card, poker and 21, in that order', () => {
  const r = E.room(E.LEVELS.easy.rooms[0]);
  assert.equal(r.id, 'casino');
  assert.deepEqual(E.plan(r).map(id => E.step(r, id)).filter(s => s.kind === 'solve').map(s => s.puzzle.type), ['slot', 'scratch', 'poker', 'bj']);
  assert.ok(r.steps.filter(s => s.kind === 'take').length >= 2, 'keys and tokens to find');
});

test('every room is well formed: things on real walls, steps refer to real things, every item is given once and used', () => {
  for (const r of E.ROOMS) {
    assert.ok(r.walls.length >= 3 && r.walls.length <= 4, `${r.id}: walls`);
    const ids = new Set(r.props.map(p => p.id));
    assert.equal(ids.size, r.props.length, `${r.id}: prop ids unique`);
    assert.equal(new Set(r.steps.map(s => s.id)).size, r.steps.length, `${r.id}: step ids unique`);
    for (const p of r.props) {
      assert.ok(Number.isInteger(p.on) && p.on >= 0 && p.on < r.walls.length, `${r.id}.${p.id}: wall`);
      assert.ok(p.x >= 0 && p.y >= 0 && p.x + p.w <= 100 && p.y + p.h <= 100, `${r.id}.${p.id}: inside the scene`);
      for (const k of ['showAfter', 'hideAfter']) if (p[k]) assert.ok(E.step(r, p[k]), `${r.id}.${p.id}: ${k}`);
      if (p.after) assert.ok(E.step(r, p.after.step), `${r.id}.${p.id}: after`);
    }
    const given = [], used = new Set();
    for (const s of r.steps) {
      assert.ok(['take', 'use', 'solve'].includes(s.kind), `${r.id}.${s.id}: kind`);
      assert.ok(Array.isArray(s.hint) && s.hint[0], `${r.id}.${s.id}: has a hint`);
      if (s.kind !== 'solve') assert.ok(s.hint[1], `${r.id}.${s.id}: has a full hint`);
      if (s.kind === 'take') {
        assert.ok(r.items[s.item], `${r.id}.${s.id}: item`); given.push(s.item);
        assert.ok(s.on >= 0 && s.on < r.walls.length && s.at[0] > 3 && s.at[0] < 97 && s.at[1] > 3 && s.at[1] < 97, `${r.id}.${s.id}: where`);
      } else {
        assert.ok(ids.has(s.prop), `${r.id}.${s.id}: prop ${s.prop}`);
        if (s.kind === 'solve') assert.ok(s.title && s.puzzle, `${r.id}.${s.id}: puzzle`);
      }
      for (const g of s.gives || []) { assert.ok(r.items[g], `${r.id}.${s.id}: gives ${g}`); given.push(g); }
      for (const i of (s.needs || {}).items || []) used.add(i);
      for (const d of (s.needs || {}).steps || []) assert.ok(E.step(r, d), `${r.id}.${s.id}: needs ${d}`);
    }
    assert.equal(new Set(given).size, given.length, `${r.id}: each item comes from one place`);
    assert.deepEqual([...used].sort(), given.slice().sort(), `${r.id}: every item found is used, and nothing is needed that can't be found`);
    assert.equal(r.steps.filter(s => s.escape).length, 1, `${r.id}: one way out`);
  }
});

test('every room can be escaped, using every step, and the way out is the last step', () => {
  for (const r of E.ROOMS) {
    const p = E.plan(r);
    assert.ok(p, `${r.id}: can't be escaped`);
    assert.equal(p.length, r.steps.length, `${r.id}: every step is part of the way out`);
    assert.ok(E.step(r, p[p.length - 1]).escape, `${r.id}: escape comes last`);
    assert.equal(E.step(r, p[p.length - 1]).on ?? E.prop(r, E.step(r, p.at(-1)).prop).on, 0, `${r.id}: the way out is on the first wall`);
  }
});

test('a tap does what it says: locked things say why, and a step can only be taken when it is ready', () => {
  for (const r of E.ROOMS) {
    const run = E.freshRun();
    for (const id of E.plan(r)) {
      const s = E.step(r, id);
      if (s.kind !== 'take') {
        const t = E.tap(r, run, s.prop);
        assert.equal(t.kind, s.kind, `${r.id}.${id}: tapping ${s.prop} should ${s.kind}, got ${t.kind}`);
        assert.equal(t.step.id, id, `${r.id}.${id}: tap picks the step`);
      }
      assert.ok(E.ready(r, run, s), `${r.id}.${id}: ready in turn`);
      E.apply(r, run, s);
    }
    assert.ok(run.escaped);
    // before anything is done, a step that needs something says so instead of opening
    const fresh = E.freshRun();
    for (const s of r.steps) if (s.kind !== 'take' && !E.ready(r, fresh, s)) {
      const t = E.tap(r, fresh, s.prop);
      assert.ok(t.kind === 'locked' || t.step?.id !== s.id, `${r.id}.${s.id}: should not open yet`);
      if (t.kind === 'locked') assert.ok(t.text || t.look, `${r.id}.${s.id}: a locked tap says something`);
    }
  }
});

test('every clue in a room adds up to its puzzle\u2019s answer', () => {
  let checked = 0;
  for (const r of E.ROOMS) for (const s of solves(r)) {
    const pz = s.puzzle, want = E.derive(r, pz);
    if (!pz.from) continue;
    checked++;
    const name = `${r.id}.${s.id}`;
    if (pz.type === 'scratch') assert.deepEqual(want, E.scratchWin(pz), name);
    else if (pz.type === 'bj') assert.deepEqual(pz.shoe.slice(0, want.length), want, name + ': the cards you can see are the next in the shoe');
    else assert.deepEqual(want, pz.answer, name);
  }
  assert.ok(checked >= 28, `clue-backed puzzles: ${checked}`);
});

test('every puzzle has exactly one answer, the one stored, and is not solved before you start', () => {
  for (const r of E.ROOMS) for (const s of solves(r)) {
    const pz = s.puzzle, name = `${r.id}.${s.id} (${pz.type})`, st = E.init(pz);
    assert.equal(E.check(pz, st), false, name + ': solved at the start');
    switch (pz.type) {
      case 'logic': assert.deepEqual(E.logicSolutions(pz), [pz.answer], name); for (const c of pz.clues) assert.ok(E.clueText(c), name + ': clue text'); break;
      case 'combo': case 'word': {
        assert.equal(pz.type === 'combo' ? pz.answer.length : pz.answer.length, pz.len ?? pz.answer.length, name);
        const v = [...pz.answer].map(ch => (pz.type === 'word' ? E.ALPHA : '0123456789').indexOf(ch));
        assert.ok(E.check(pz, { v }), name); assert.ok(!E.check(pz, { v: v.map((x, i) => (i ? x : (x + 1) % 10)) }), name + ': a wrong code fails');
        break;
      }
      case 'seq': assert.ok(E.check(pz, { v: pz.answer.slice() }), name); assert.ok(pz.answer.every(i => i >= 0 && i < pz.buttons.length), name); break;
      case 'slide': {
        const t = E.slideStart(pz), path = E.slideSolve(t, pz.size);
        assert.ok(path && path.length >= 8, `${name}: ${path?.length} moves`);
        let u = t; for (const i of path) u = E.slideMove(u, pz.size, i);
        assert.ok(E.check(pz, { t: u }), name);
        break;
      }
      case 'lights': {
        const on = E.lightsStart(pz), p = E.lightsSolve(on, pz.size);
        assert.ok(p && p.length >= 3, name);
        assert.ok(E.check(pz, { on: p.reduce((o, i) => E.lightsPress(o, pz.size, i), on) }), name);
        break;
      }
      case 'anagram': assert.equal([...pz.letters].sort().join(''), [...pz.answer].sort().join(''), name); assert.notEqual(pz.letters, pz.answer, name); assert.ok(pz.riddle, name); break;
      case 'switches': assert.ok(/^[01]+$/.test(pz.answer) && pz.answer.includes('0') && pz.answer.includes('1'), name); break;
      case 'clock': assert.ok(pz.answer[0] >= 1 && pz.answer[0] <= 12 && pz.answer[1] % 5 === 0, name); break;
      case 'weights': assert.equal(E.weightSolutions(pz).length, 1, name); assert.ok(E.weightSolutions(pz)[0].length >= 2, name); break;
      case 'magic': case 'sudoku': { const sols = E.gridSolutions(pz); assert.equal(sols.length, 1, name); assert.ok(E.check(pz, { v: sols[0] }), name); break; }
      case 'slot': {
        // hold every bell and spin the rest: always all bells within two turns of the strip
        let face = Array(pz.reels).fill(null), spins = 0;
        while (!face.every(f => f === pz.target) && spins < pz.strip.length * 2) { face = face.map((f, k) => (f === pz.target ? f : E.slotFace(pz, k, spins))); spins++; }
        assert.ok(face.every(f => f === pz.target), name + ': holding bells always wins');
        break;
      }
      case 'scratch': assert.equal(E.scratchWin(pz).length, 3, name); assert.ok(pz.tries >= 3, name); assert.ok(E.check(pz, { open: E.scratchWin(pz) }), name); break;
      case 'poker': {
        assert.ok(E.pokerRank(pz.hand) < pz.goal, name + ': not won before drawing');
        assert.ok(E.pokerRank(E.pokerDraw(pz, pz.solution)) >= pz.goal, name + ': the stored swap wins');
        assert.ok(E.check(pz, { hand: E.pokerDraw(pz, pz.solution), drawn: true }), name);
        break;
      }
      case 'bj': {
        const wins = [0, 1, 2, 3, 4].filter(h => E.bjResult(pz, h).win);
        assert.deepEqual(wins, [pz.hits], name + ': exactly one way to win');
        break;
      }
      case 'jigsaw': {
        const t = E.jigsawStart(pz);
        assert.ok(t.filter((x, i) => x !== i).length >= pz.cols * pz.rows - 1, name + ': at most one piece starts at home');
        assert.ok(pz.cols * pz.rows >= 6 && E.PIC_NAMES.includes(pz.pic), name + ': a real picture in 6 or more pieces');
        const u = E.jigsawSolve(t).reduce((v, [i, j]) => E.swap(v, i, j), t);
        assert.ok(E.check(pz, { t: u }), name + ': swapping finishes it');
        break;
      }
      case 'rings': {
        assert.ok(pz.start.every(x => Number.isInteger(x) && x > 0 && x < E.RING_STEPS), name + ': every ring starts turned');
        assert.ok(E.PIC_NAMES.includes(pz.pic), name + ': a real picture');
        const m = E.moves(pz, E.init(pz)), u = m.reduce((r, k) => E.ringTurn(r, k), E.init(pz).r);
        assert.ok(E.check(pz, { r: u }), name + ': the turns the hint gives line it up');
        break;
      }
      case 'shelf': assert.deepEqual(pz.answer.slice().sort(), pz.start.slice().sort(), name); assert.ok(pz.answer.some((x, i) => x !== pz.start[i]), name); assert.ok(pz.answer.every((x, i) => x !== pz.start[i]), name + ': nothing starts in its place'); assert.ok(E.check(pz, { t: pz.answer.slice() }), name); break;
      case 'sym': assert.ok(pz.answer.every(g => pz.syms.includes(g)) && new Set(pz.syms).size === pz.syms.length, name); assert.ok(!E.check(pz, E.init(pz)), name); assert.ok(E.check(pz, { v: pz.answer.map(g => pz.syms.indexOf(g)) }), name); break;
      default: assert.fail(name + ': unknown type');
    }
    const [nudge, full] = E.hintFor(r, s);
    assert.ok(nudge && full && full.length > 10, name + ': hint');
  }
});

test('no puzzle is used twice: every puzzle in all 18 rooms is different', () => {
  const seen = new Map();
  const sig = pz => { const { from, ...rest } = pz; return JSON.stringify(rest); };
  const answers = new Map();
  for (const r of E.ROOMS) for (const s of solves(r)) {
    const k = sig(s.puzzle);
    assert.ok(!seen.has(k), `${r.id}.${s.id} repeats ${seen.get(k)}`);
    seen.set(k, `${r.id}.${s.id}`);
    const a = s.puzzle.type + ':' + JSON.stringify(s.puzzle.answer ?? s.puzzle.pic ?? s.puzzle.grid ?? s.puzzle.scramble ?? s.puzzle.seed ?? s.puzzle.hand ?? s.puzzle.player ?? s.puzzle.stones);
    assert.ok(!answers.has(a), `${r.id}.${s.id}: same answer as ${answers.get(a)}`);
    answers.set(a, `${r.id}.${s.id}`);
  }
  for (const pz of E.ROOMS.flatMap(r => solves(r).map(s => s.puzzle)).filter(p => p.type === 'slide')) {
    const starts = E.ROOMS.flatMap(r => solves(r).map(s => s.puzzle)).filter(p => p.type === 'slide' && p !== pz).map(p => E.slideStart(p).join());
    assert.ok(!starts.includes(E.slideStart(pz).join()), 'two sliding puzzles start the same');
  }
  // each room uses a mix: no puzzle type twice in one room
  for (const r of E.ROOMS) { const t = solves(r).map(s => s.puzzle.type); assert.equal(new Set(t).size, t.length, `${r.id}: a type twice`); }
  // and the whole game uses many kinds
  const types = new Set(E.ROOMS.flatMap(r => solves(r).map(s => s.puzzle.type)));
  assert.ok(types.size >= 14, `${types.size} kinds of puzzle`);
});

test('puzzles need few words: no letter-code, word-guess or riddle puzzles, and short texts', () => {
  for (const r of E.ROOMS) {
    for (const s of solves(r)) assert.ok(!['logic', 'word', 'anagram'].includes(s.puzzle.type), `${r.id}.${s.id}: ${s.puzzle.type} asks for English words or long clues`);
    for (const p of r.props) for (const t of [p.look, p.say, p.after?.look]) if (t) assert.ok(t.split(/\s+/).length <= 14, `${r.id}.${p.id}: "${t}" is long`);
    for (const [k, it] of Object.entries(r.items)) if (it.text) assert.ok(it.text.split(/\s+/).length <= 12, `${r.id} item ${k}: long`);
  }
});

test('cards: blackjack totals, dealer draws to 17, poker hands ranked', () => {
  assert.equal(E.bjTotal(['AS', 'KD']), 21);
  assert.equal(E.bjTotal(['AS', 'AD', '9C']), 21);
  assert.equal(E.bjTotal(['10S', '6H', '9D']), 25);
  assert.deepEqual(E.bjDealer({ dealer: ['9C', '7D'], shoe: ['5D', '10C'] }, 0), ['9C', '7D', '5D']);
  assert.equal(E.pokerRank(['2H', '5H', '9H', 'JH', 'KH']), 5);
  assert.equal(E.pokerRank(['QS', '9H', 'QH', '9C', 'QD']), 6);
  assert.equal(E.pokerRank(['10S', 'JD', 'QC', 'KH', 'AS']), 4);
  assert.equal(E.pokerRank(['AS', '2D', '3C', '4H', '5S']), 4);
  assert.equal(E.pokerRank(['7S', '7D', '2C', '9H', 'KS']), 1);
});

test('helpers: Caesar shift, clock arithmetic, time format', () => {
  assert.equal(E.shift('MINT', 3), 'PLQW');
  assert.equal(E.shift('YZ', 2), 'AB');
  assert.deepEqual(E.clockAdd([11, 40], 165), [2, 25]);
  assert.deepEqual(E.clockAdd([2, 10], -220), [10, 30]);
  assert.deepEqual(E.clockAdd([11, 0], 60), [12, 0]);
  assert.equal(E.fmtTime(61000), '1:01');
  assert.equal(E.fmtTime(3661000), '1:01:01');
});
