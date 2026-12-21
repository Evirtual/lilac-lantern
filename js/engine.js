// Lilac Lantern 18: escape-room engine. Pure functions over plain data. No DOM, no clock, no Math.random.
// The rooms themselves are data in js/rooms.js (RoomData). This file knows how a room is played:
// which steps can be taken, what a tap on a thing does, how each kind of puzzle is checked and solved,
// and what each clue in the room adds up to, so the tests can prove every room can be escaped.
const Engine = (() => {
  const ROOMS = (typeof RoomData !== 'undefined' ? RoomData : globalThis.RoomData);
  const ORDER = ['easy', 'medium', 'hard', 'expert'];
  const LEVELS = {
    easy: { name: 'Easy', says: 'Clues close at hand; two to four puzzles a room' },
    medium: { name: 'Medium', says: 'Clues on other walls; items to combine' },
    hard: { name: 'Hard', says: 'Three puzzles a room, clues spread over four walls' },
    expert: { name: 'Expert', says: 'Three puzzles a room, longer codes, more steps' },
  };
  const byId = {};
  for (const r of ROOMS) byId[r.id] = r;
  for (const lv of ORDER) LEVELS[lv].rooms = ROOMS.filter(r => r.level === lv).map(r => r.id);
  const room = id => byId[id];
  const prop = (r, id) => r.props.find(p => p.id === id);
  const step = (r, id) => r.steps.find(s => s.id === id);

  // ---------- seeded numbers (tests and play give the same results) ----------
  function rng(seed) {
    let a = seed >>> 0 || 1;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // ---------- a prop as it looks now: some change once a step is done ----------
  function view(r, p, done) {
    if (!p.after || !done[p.after.step]) return p;
    return { ...p, ...p.after };
  }
  const finalView = (r, id) => { const p = prop(r, id); return p.after ? { ...p, ...p.after } : p; };
  const visible = (p, done) => (!p.showAfter || !!done[p.showAfter]) && (!p.hideAfter || !done[p.hideAfter]);

  // ---------- a run through a room ----------
  const freshRun = () => ({ done: {}, items: [], seen: [], wall: 0, elapsed: 0, hints: 0, hint: null, pz: {}, assist: {}, escaped: false });
  const has = (run, items = []) => items.every(i => run.items.includes(i));
  function ready(r, run, s) {
    if (run.done[s.id]) return false;
    const n = s.needs || {};
    if (n.steps && !n.steps.every(id => run.done[id])) return false;
    if (s.kind === 'take') return true;
    return has(run, n.items);
  }
  // marks a step done and moves items; returns what the player is told
  function apply(r, run, s) {
    run.done[s.id] = true;
    const n = s.needs || {};
    if (s.kind !== 'take' && n.items) run.items = run.items.filter(i => !n.items.includes(i) || (s.keep || []).includes(i));
    if (s.kind === 'take') run.items.push(s.item);
    for (const g of s.gives || []) if (!run.items.includes(g)) run.items.push(g);
    if (s.escape) run.escaped = true;
    return s.done || '';
  }
  // the first step that can be taken now, in the room's own order: what a hint talks about
  const nextStep = (r, run) => r.steps.find(s => ready(r, run, s)) || null;
  // the whole way out, step by step (null if the room can't be escaped)
  function plan(r) {
    const run = freshRun(), out = [];
    for (let k = 0; k < 100 && !run.escaped; k++) {
      const s = nextStep(r, run);
      if (!s) return null;
      apply(r, run, s); out.push(s.id);
    }
    return run.escaped ? out : null;
  }
  // where a step happens: the wall of its prop, or of the thing to pick up
  const wallOf = (r, s) => (s.kind === 'take' ? s.on : prop(r, s.prop).on);

  // what a tap on a prop does now
  function tap(r, run, propId) {
    const p = prop(r, propId);
    const look = view(r, p, run.done).look;
    for (const s of r.steps) {
      if (s.prop !== propId || run.done[s.id]) continue;
      const n = s.needs || {};
      if (n.steps && !n.steps.every(id => run.done[id])) return { kind: 'locked', step: s, text: s.locked || p.say || '', look };
      if (!has(run, n.items)) return { kind: 'locked', step: s, text: s.locked || p.say || '', look };
      return { kind: s.kind, step: s, look };
    }
    return { kind: look ? 'look' : 'say', text: look ? '' : (p.say || ''), look };
  }

  // ---------- cards (21 and poker) ----------
  const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
  const cRank = c => RANKS.indexOf(c.slice(0, -1)) + 2;            // 2..14
  const cSuit = c => c.slice(-1);                                  // S H D C
  const bjVal = c => { const k = c.slice(0, -1); return k === 'A' ? 11 : 'JQK'.includes(k) ? 10 : +k; };
  function bjTotal(cards) {
    let t = 0, aces = 0;
    for (const c of cards) { t += bjVal(c); if (c[0] === 'A') aces++; }
    while (t > 21 && aces) { t -= 10; aces--; }
    return t;
  }
  // the dealer stands on 17 or more; returns the dealer's cards after drawing from the shoe
  function bjDealer(pz, hits) {
    const shoe = pz.shoe.slice(hits), d = pz.dealer.slice();
    while (bjTotal(d) < 17 && shoe.length) d.push(shoe.shift());
    return d;
  }
  function bjResult(pz, hits) {
    const p = pz.player.concat(pz.shoe.slice(0, hits)), pt = bjTotal(p);
    if (pt > 21) return { win: false, p, d: pz.dealer, pt, dt: bjTotal(pz.dealer), why: 'bust' };
    const d = bjDealer(pz, hits), dt = bjTotal(d);
    return { win: dt > 21 || pt > dt, push: dt === pt, p, d, pt, dt, why: dt > 21 ? 'dealer bust' : pt > dt ? 'higher' : dt === pt ? 'push' : 'lower' };
  }
  const POKER = ['high card', 'pair', 'two pair', 'three of a kind', 'straight', 'flush', 'full house', 'four of a kind', 'straight flush'];
  function pokerRank(cards) {
    const rs = cards.map(cRank).sort((a, b) => b - a), cnt = {};
    for (const x of rs) cnt[x] = (cnt[x] || 0) + 1;
    const groups = Object.values(cnt).sort((a, b) => b - a);
    const flush = new Set(cards.map(cSuit)).size === 1;
    const u = [...new Set(rs)];
    const straight = u.length === 5 && (u[0] - u[4] === 4 || u.join() === '14,5,4,3,2');
    if (straight && flush) return 8;
    if (groups[0] === 4) return 7;
    if (groups[0] === 3 && groups[1] === 2) return 6;
    if (flush) return 5;
    if (straight) return 4;
    if (groups[0] === 3) return 3;
    if (groups[0] === 2 && groups[1] === 2) return 2;
    if (groups[0] === 2) return 1;
    return 0;
  }
  // swap the chosen cards (positions) for the next cards on the deck, left to right
  function pokerDraw(pz, swap) {
    const pile = pz.pile.slice(), hand = pz.hand.slice();
    for (const i of [...swap].sort((a, b) => a - b)) hand[i] = pile.shift();
    return hand;
  }

  // ---------- the puzzles ----------
  const pos = ['first', 'second', 'third', 'fourth', 'fifth'];
  function clueOk(c, code) {
    if (c.guess) {
      let place = 0, common = 0;
      for (let i = 0; i < code.length; i++) if (c.guess[i] === code[i]) place++;
      for (const d of new Set(c.guess)) common += Math.min([...c.guess].filter(x => x === d).length, [...code].filter(x => x === d).length);
      return place === c.place && common - place === c.near;
    }
    if (c.distinct) return new Set(code).size === code.length;
    if (c.sum != null) return [...code].reduce((a, d) => a + +d, 0) === c.sum;
    if (c.twice) return +code[c.twice[0]] === 2 * +code[c.twice[1]];
    if (c.more) return +code[c.more[0]] > +code[c.more[1]];
    if (c.odd != null) return +code[c.odd] % 2 === 1;
    if (c.even != null) return +code[c.even] % 2 === 0;
    return false;
  }
  function clueText(c) {
    if (c.guess) {
      const a = c.place ? `${c.place} right and in place` : '', b = c.near ? `${c.near} right, wrong place` : '';
      return `${[...c.guess].join(' ')}: ` + ([a, b].filter(Boolean).join(', ') || 'nothing right');
    }
    if (c.distinct) return 'No digit is used twice.';
    if (c.sum != null) return `The digits add up to ${c.sum}.`;
    if (c.twice) return `The ${pos[c.twice[0]]} digit is twice the ${pos[c.twice[1]]}.`;
    if (c.more) return `The ${pos[c.more[0]]} digit is bigger than the ${pos[c.more[1]]}.`;
    if (c.odd != null) return `The ${pos[c.odd]} digit is odd.`;
    if (c.even != null) return `The ${pos[c.even]} digit is even.`;
    return '';
  }
  function logicSolutions(pz) {
    const out = [];
    for (let n = 0; n < 10 ** pz.len; n++) {
      const code = String(n).padStart(pz.len, '0');
      if (pz.clues.every(c => clueOk(c, code))) out.push(code);
    }
    return out;
  }
  // sliding tiles: tiles[pos] = tile number, 0 is the gap; solved is 1..n-1 then 0
  const slideGoal = n => [...Array(n * n)].map((_, i) => (i + 1) % (n * n));
  const near4 = (n, i) => [i - n, i + n, i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1].filter(j => j >= 0 && j < n * n);
  function slideStart(pz) {
    const n = pz.size, t = slideGoal(n), R = rng(pz.seed);
    let gap = n * n - 1, prev = -1;
    for (let k = 0; k < pz.steps; k++) {
      const opts = near4(n, gap).filter(j => j !== prev);
      const j = opts[Math.floor(R() * opts.length)];
      t[gap] = t[j]; t[j] = 0; prev = gap; gap = j;
    }
    return t;
  }
  function slideMove(t, n, i) {
    const g = t.indexOf(0);
    if (!near4(n, g).includes(i)) return null;
    const u = t.slice(); u[g] = u[i]; u[i] = 0; return u;
  }
  // shortest list of taps (positions) that solves it
  function slideSolve(t, n) {
    const goal = slideGoal(n).join(), start = t.join();
    if (start === goal) return [];
    const prev = new Map([[start, null]]), q = [t];
    for (let h = 0; h < q.length; h++) {
      const cur = q[h], g = cur.indexOf(0);
      for (const j of near4(n, g)) {
        const u = cur.slice(); u[g] = u[j]; u[j] = 0;
        const k = u.join();
        if (prev.has(k)) continue;
        prev.set(k, [cur.join(), j]);
        if (k === goal) {
          const path = []; let x = k;
          while (prev.get(x)) { const [p, m] = prev.get(x); path.unshift(m); x = p; }
          return path;
        }
        q.push(u);
      }
    }
    return null;
  }
  // lights: a press flips the light and its neighbours up, down, left and right; all lit wins
  function lightsPress(on, n, i) {
    const u = on.slice();
    for (const j of [i, ...near4(n, i)]) u[j] = u[j] ? 0 : 1;
    return u;
  }
  const lightsStart = pz => pz.scramble.reduce((on, i) => lightsPress(on, pz.size, i), Array(pz.size * pz.size).fill(1));
  function lightsSolve(on, n) {
    // try every set of presses on the top row, then each row below fixes the row above it
    for (let m = 0; m < 1 << n; m++) {
      let u = on.slice(); const presses = [];
      for (let c = 0; c < n; c++) if (m >> c & 1) { u = lightsPress(u, n, c); presses.push(c); }
      for (let r = 1; r < n; r++) for (let c = 0; c < n; c++) if (!u[(r - 1) * n + c]) { u = lightsPress(u, n, r * n + c); presses.push(r * n + c); }
      if (u.every(Boolean)) return presses;
    }
    return null;
  }
  function weightSolutions(pz) {
    const out = [];
    for (let m = 1; m < 1 << pz.stones.length; m++) {
      let s = 0; for (let i = 0; i < pz.stones.length; i++) if (m >> i & 1) s += pz.stones[i];
      if (s === pz.target) out.push(pz.stones.map((_, i) => i).filter(i => m >> i & 1));
    }
    return out;
  }
  // grids filled in from givens: 'magic' (every row, column and diagonal adds to the same) and 'sudoku'
  function gridOk(pz, v) {
    const n = pz.size;
    if (v.some(x => !x)) return false;
    if (pz.type === 'magic') {
      if (new Set(v).size !== v.length || v.some(x => !pz.nums.includes(x))) return false;
      const lines = [];
      for (let k = 0; k < n; k++) { lines.push([...Array(n)].map((_, j) => k * n + j)); lines.push([...Array(n)].map((_, j) => j * n + k)); }
      lines.push([...Array(n)].map((_, j) => j * n + j)); lines.push([...Array(n)].map((_, j) => j * n + n - 1 - j));
      return lines.every(l => l.reduce((a, i) => a + v[i], 0) === pz.target);
    }
    const b = Math.sqrt(n), units = [];
    for (let k = 0; k < n; k++) {
      units.push([...Array(n)].map((_, j) => k * n + j), [...Array(n)].map((_, j) => j * n + k));
      const r0 = Math.floor(k / b) * b, c0 = (k % b) * b;
      units.push([...Array(n)].map((_, j) => (r0 + Math.floor(j / b)) * n + c0 + j % b));
    }
    return units.every(u => new Set(u.map(i => v[i])).size === n);
  }
  function gridSolutions(pz) {
    const out = [], v = pz.grid.slice(), blanks = v.map((x, i) => (x ? -1 : i)).filter(i => i >= 0);
    const nums = pz.type === 'magic' ? pz.nums.filter(x => !v.includes(x)) : [...Array(pz.size)].map((_, i) => i + 1);
    const go = k => {
      if (out.length > 2) return;
      if (k === blanks.length) { if (gridOk(pz, v)) out.push(v.slice()); return; }
      for (const x of nums) {
        if (pz.type === 'magic' && v.includes(x)) continue;
        v[blanks[k]] = x; go(k + 1); v[blanks[k]] = 0;
      }
    };
    go(0);
    return out;
  }
  // the slot: each reel turns through its strip in a seeded shuffle, so every reel shows a bell within
  // a few spins; holding the bells you have and spinning again always gets there
  function slotFace(pz, reel, spin) {
    const R = rng(pz.seed * 31 + reel * 7 + Math.floor(spin / pz.strip.length) * 101);
    const order = pz.strip.slice();
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    return order[spin % pz.strip.length];
  }
  // the hidden pictures under a scratch card
  const scratchWin = pz => pz.grid.map((s, i) => (s === pz.sym ? i : -1)).filter(i => i >= 0);

  // ---------- hands-on puzzles: no words needed ----------
  // a torn picture: pieces dealt out of place (seeded); swap two pieces until every one is home
  function jigsawStart(pz) {
    const n = pz.cols * pz.rows, R = rng(pz.seed);
    for (;;) {
      const t = [...Array(n).keys()];
      for (let i = n - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; }
      if (t.filter((x, i) => x === i).length <= 1) return t;
    }
  }
  // the swaps that finish it: each one puts at least one piece home
  function jigsawSolve(t) {
    const u = t.slice(), out = [];
    for (let i = 0; i < u.length; i++) if (u[i] !== i) { const j = u.indexOf(i); out.push([i, j]); [u[i], u[j]] = [u[j], u[i]]; }
    return out;
  }
  const swap = (t, i, j) => { const u = t.slice(); [u[i], u[j]] = [u[j], u[i]]; return u; };
  // picture rings: each tap turns a ring one eighth; lined up is every ring at 0
  const RING_STEPS = 8;
  const ringTurn = (r, i) => r.map((x, k) => (k === i ? (x + 1) % RING_STEPS : x));

  const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const shift = (w, k) => [...w].map(ch => ALPHA[(ALPHA.indexOf(ch) + k + 260) % 26]).join('');
  const clockAdd = ([h, m], add) => { let t = ((h % 12) * 60 + m + add) % 720; if (t < 0) t += 720; const hh = Math.floor(t / 60); return [hh === 0 ? 12 : hh, t % 60]; };

  // ---------- what the clues in a room add up to (the tests check this equals each puzzle's answer) ----------
  function derive(r, pz) {
    const f = pz.from, P = id => finalView(r, id);
    if (!f) return null;
    if (f.count) return f.count.map(id => String(P(id).n)).join('');
    if (f.written) return P(f.written).code;
    if (f.colors) return P(f.colors).colors.map(c => pz.buttons.indexOf(c));
    if (f.order) return (P(f.order).order || P(f.order).msg).map(g => pz.buttons.indexOf(g));
    if (f.symbols) return (P(f.symbols).order || P(f.symbols).msg).slice();
    if (f.rank) return P(f.rank).toys.slice().sort((a, b) => a.n - b.n).map(t => pz.buttons.indexOf(t.c));
    if (f.caesar) return shift(P(f.caesar.text).letters, -P(f.caesar.shift).n);
    if (f.glyph) { const key = new Map(P(f.glyph.key).key); return P(f.glyph.msg).msg.map(g => key.get(g)).join(''); }
    if (f.map) { const m = new Map(P(f.map.legend).map); return P(f.map.order).order.map(s => String(m.get(s))).join(''); }
    if (f.pattern) { const p = P(f.pattern); return (p.pattern || p.blooms).join(''); }
    if (f.clock) return clockAdd(P(f.clock).time, f.add);
    if (f.cells) return P(f.cells).pattern.map((x, i) => (x ? i : -1)).filter(i => i >= 0);
    if (f.shoe) return P(f.shoe).cards;
    return null;
  }

  // ---------- puzzle state, input and checking ----------
  function init(pz) {
    switch (pz.type) {
      case 'combo': case 'logic': return { v: Array(pz.len).fill(0) };
      case 'word': return { v: Array(pz.answer.length).fill(0) };
      case 'seq': return { v: [] };
      case 'slide': return { t: slideStart(pz) };
      case 'lights': return { on: lightsStart(pz) };
      case 'anagram': return { t: [...pz.letters], pick: -1 };
      case 'switches': return { v: Array(pz.answer.length).fill(0) };
      case 'clock': return { v: [12, 0] };
      case 'weights': return { v: [] };
      case 'magic': case 'sudoku': return { v: pz.grid.slice(), pick: -1 };
      case 'slot': return { spin: -1, hold: [], face: Array(pz.reels).fill(null), spins: 0 };
      case 'scratch': return { open: [], cards: 0 };
      case 'poker': return { hand: pz.hand.slice(), swap: [], drawn: false };
      case 'bj': return { hits: 0, over: false };
      case 'jigsaw': return { t: jigsawStart(pz), pick: -1 };
      case 'rings': return { r: pz.start.slice() };
      case 'shelf': return { t: pz.start.slice(), pick: -1 };
      case 'sym': return { v: Array(pz.answer.length).fill(0) };
    }
    return {};
  }
  const setOf = pz => pz.set || '0123456789';
  // is the state a solve?
  function check(pz, s) {
    switch (pz.type) {
      case 'combo': case 'logic': return s.v.map(i => setOf(pz)[i]).join('') === pz.answer;
      case 'word': return s.v.map(i => ALPHA[i]).join('') === pz.answer;
      case 'seq': return s.v.length === pz.answer.length && s.v.every((x, i) => x === pz.answer[i]);
      case 'slide': return s.t.join() === slideGoal(pz.size).join();
      case 'lights': return s.on.every(Boolean);
      case 'anagram': return s.t.join('') === pz.answer;
      case 'switches': return s.v.join('') === pz.answer;
      case 'clock': return s.v[0] === pz.answer[0] && s.v[1] === pz.answer[1];
      case 'weights': return s.v.reduce((a, i) => a + pz.stones[i], 0) === pz.target;
      case 'magic': case 'sudoku': return gridOk(pz, s.v);
      case 'slot': return s.face.every(f => f === pz.target);
      case 'scratch': return scratchWin(pz).every(i => s.open.includes(i));
      case 'poker': return s.drawn && pokerRank(s.hand) >= pz.goal;
      case 'bj': return s.over && bjResult(pz, s.hits).win;
      case 'jigsaw': return s.t.every((x, i) => x === i);
      case 'rings': return s.r.every(x => x === 0);
      case 'shelf': return s.t.join() === pz.answer.join();
      case 'sym': return s.v.length === pz.answer.length && s.v.every((x, i) => pz.syms[x] === pz.answer[i]);
    }
    return false;
  }
  // the inputs that solve a puzzle from a state, for tests and for the hint that shows the next move
  function moves(pz, s) {
    switch (pz.type) {
      case 'slide': return slideSolve(s.t, pz.size);
      case 'lights': return lightsSolve(s.on, pz.size);
      case 'jigsaw': return jigsawSolve(s.t).map(([i]) => i);
      case 'rings': return s.r.flatMap((x, i) => Array(x ? RING_STEPS - x : 0).fill(i));
    }
    return null;
  }
  // the last part of a full hint: what to do, in words
  const NAMES = { moon: 'moon', star: 'star', sun: 'sun', leaf: 'leaf', wave: 'wave', drop: 'drop', flame: 'flame', bell: 'bell', eye: 'eye', crown: 'crown', spiral: 'spiral', heart: 'heart', fish: 'fish', tree: 'tree', diamond: 'diamond', cherry: 'cherry', seven: 'seven', key: 'key', clover: 'clover' };
  const cardName = c => c.slice(0, -1) + { S: '\u2660', H: '\u2665', D: '\u2666', C: '\u2663' }[cSuit(c)];
  function tell(pz) {
    switch (pz.type) {
      case 'combo': case 'logic': return `the code is ${[...pz.answer].map(ch => (pz.set ? NAMES[pz.syms[setOf(pz).indexOf(ch)]] : ch)).join(' ')}`;
      case 'word': return `the word is ${pz.answer}`;
      case 'seq': return 'press ' + pz.answer.map(i => NAMES[pz.buttons[i]] || pz.buttons[i]).join(', ');
      case 'slide': case 'lights': return 'the next move now glows in the puzzle';
      case 'jigsaw': return 'the next place to fill now glows: drag the piece that belongs there onto it';
      case 'rings': return 'the ring to turn now glows: turn it until the picture lines up';
      case 'shelf': return 'put them in this order: ' + pz.answer.map(i => (pz.labels ? pz.labels[i] + ' ' : '') + (NAMES[pz.buttons[i]] || pz.buttons[i])).join(', ');
      case 'sym': return 'the symbols are ' + pz.answer.map(g => NAMES[g] || g).join(', ');
      case 'anagram': return `it spells ${pz.answer}`;
      case 'switches': return [...pz.answer].map(x => (x === '1' ? 'up' : 'down')).join(', ');
      case 'clock': return `set it to ${pz.answer[0]}:${String(pz.answer[1]).padStart(2, '0')}`;
      case 'weights': return 'use the ' + weightSolutions(pz)[0].map(i => pz.stones[i]).join(' and the ');
      case 'magic': case 'sudoku': {
        const v = gridSolutions(pz)[0], n = pz.size;
        return 'rows: ' + [...Array(n)].map((_, r) => v.slice(r * n, r * n + n).join(' ')).join(' / ');
      }
      case 'slot': return 'keep the bells you get held and spin again until all three reels show a bell';
      case 'scratch': return 'scratch the squares ' + scratchWin(pz).map(i => `${['top', 'middle', 'bottom'][Math.floor(i / 3)]} ${['left', 'centre', 'right'][i % 3]}`).join(', ');
      case 'poker': return 'swap your ' + pz.solution.map(i => cardName(pz.hand[i])).join(' and ');
      case 'bj': return pz.hits ? `take ${pz.hits} card${pz.hits > 1 ? 's' : ''} (hit${pz.hits > 1 ? ' ' + pz.hits + ' times' : ''}), then stand` : 'stand at once';
    }
    return '';
  }
  // a hint for a step: [a nudge, the whole answer]
  function hintFor(r, s) {
    const [a, b] = s.hint;
    if (s.kind !== 'solve') return [a, b];
    return [a, (b ? b + ': ' : '') + tell(s.puzzle)[0].toUpperCase() + tell(s.puzzle).slice(1) + '.'];
  }

  const fmtTime = ms => { const t = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, s = t % 60; return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`; };

  return {
    ROOMS, ORDER, LEVELS, room, prop, step, view, visible, freshRun, ready, apply, nextStep, plan, wallOf, tap,
    init, check, moves, tell, hintFor, jigsawStart, jigsawSolve, swap, ringTurn, RING_STEPS, PIC_NAMES: ['moon', 'rose', 'island', 'lantern', 'picnic', 'candle', 'ship', 'dancers', 'lyre', 'clockface', 'compass', 'vault'], derive, clueOk, clueText, logicSolutions, slideStart, slideMove, slideSolve, slideGoal,
    lightsPress, lightsStart, lightsSolve, weightSolutions, gridOk, gridSolutions, slotFace, scratchWin,
    bjTotal, bjResult, bjDealer, pokerRank, pokerDraw, POKER, cardName, cRank, cSuit, shift, clockAdd, ALPHA, rng, fmtTime, NAMES,
  };
})();
if (typeof module !== 'undefined' && module) module.exports = Engine;
