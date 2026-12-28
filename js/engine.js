// Lilac Lantern: escape engine. Pure functions over plain data: no DOM, no clock, no randomness.
// The levels are data in js/levels.js. This file knows how a level is played: what a tap on a spot does,
// how items combine, how each kind of lock is worked, what the next step is (for hints), and the whole
// way out (for the tests).
const Engine = (() => {
  const LEVELS = (typeof LevelData !== 'undefined' ? LevelData : globalThis.LevelData);
  const TYPES = {
    rooms: { name: 'Rooms', says: 'Look around a room and find the way out' },
    boxes: { name: 'Puzzle boxes', says: 'Turn a box and open its secrets' },
    dark: { name: 'Lights out', says: 'Search the dark by the light you carry' },
  };
  const TYPE_ORDER = ['rooms', 'boxes', 'dark'];
  const PLANNED = 6;   // levels planned for each kind; fewer are built so far
  const byId = {};
  for (const L of LEVELS) byId[L.id] = L;
  const level = id => byId[id];
  const levelsOf = type => LEVELS.filter(L => L.type === type).sort((a, b) => a.n - b.n);
  const spot = (L, id) => L.spots.find(s => s.id === id);
  const step = (L, id) => L.steps.find(s => s.id === id);

  // ---------- a run through a level ----------
  const freshRun = L => ({
    done: {}, items: [...(L.start.items || [])], held: L.start.held || null, flags: { ...(L.start.flags || {}) },
    view: L.walls[0], elapsed: 0, hints: {}, hintsUsed: 0, pz: {}, escaped: false,
  });
  const needsMet = (run, s) => (s.needs || []).every(id => run.done[id]);
  const isDark = (L, run, view) => !!(L.dark && L.dark(run, view));
  // how far the light you carry reaches in the dark: the brightest thing you have (0: no light)
  // a light held up close to a lock lights a fair part of it: in a close-up it reaches at least CLOSE
  const CLOSE = 90;
  // and held up to a lock you work (a keypad, wheels, buttons), it lights all of it: what you entered shows wherever your finger is
  const LOCK = 320;
  const lightR = (L, run) => { const r = Math.max(0, ...Object.entries(L.light || {}).filter(([it]) => run.items.includes(it)).map(([, r]) => r));
    if (!r || !L.views[run.view]?.up) return r;
    return Math.max(r * 1.4, L.steps.some(s => s.kind === 'solve' && s.view === run.view) ? LOCK : CLOSE); };   // held up close a light reaches further, so a better light still shows as better
  // a card pricked all over in an even grid; only the pricks that make the code go right through.
  // Each digit is 3 pricks wide and 5 high, two blank columns between digits, so no two run together. The card, its picture and the dots on the wall all come from this
  const PIN_FONT = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001011001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111' };
  const pinGrid = code => { const holes = []; [...code].forEach((d, i) => [...PIN_FONT[d]].forEach((b, k) => { if (b === '1') holes.push([i * 5 + k % 3, Math.floor(k / 3)]); }));
    return { cols: code.length * 5 - 2, rows: 5, holes }; };
  const pinRead = g => Array.from({ length: (g.cols + 2) / 5 }, (_, i) => { const bits = Array.from({ length: 15 }, (_, k) => g.holes.some(([c, r]) => c === i * 5 + k % 3 && r === Math.floor(k / 3)) ? '1' : '0').join('');
    return Object.keys(PIN_FONT).find(d => PIN_FONT[d] === bits) ?? '?'; }).join('');
  // a spot shows once its step is done, and a pick-up is gone once taken (unless more is still to do there)
  // showAfter: a step, or a list of steps that must all be done
  const after = (run, a) => !a || [].concat(a).every(id => run.done[id]);
  const spotShown = (L, run, sp) => after(run, sp.showAfter) && (!sp.hideAfter || !run.done[sp.hideAfter])
    && !(L.steps.some(s => s.kind === 'take' && s.spot === sp.id && run.done[s.id]) && !L.steps.some(o => o.spot === sp.id && !run.done[o.id]) && !sp.say);
  const spotHit = (L, run, sp) => (sp.moved && run.done[sp.moved.after] ? sp.moved.hit : sp.hit);
  // what a spot says once things have changed there: sayAfter { step: text }, the last listed step that is done wins
  const saidNow = (run, sp) => { let t = null; for (const [id, x] of Object.entries(sp.sayAfter || {})) if (run.done[id]) t = x; return t; };
  const spotSay = (run, sp) => saidNow(run, sp) ?? sp.say ?? '';
  const spotsIn = (L, run, view) => L.spots.filter(sp => sp.view === view && spotShown(L, run, sp));
  const canGo = (run, sp) => !!sp.go && (!sp.goAfter || !!run.done[sp.goAfter]) && (!sp.goUntil || !run.done[sp.goUntil]);
  // the wall a view hangs off, and the spots to tap from that wall to reach it
  function route(L, view) {
    const taps = [];
    for (let v = view; L.views[v].up; v = L.views[v].up) taps.unshift(L.spots.find(sp => sp.go === v && sp.view === L.views[v].up).id);
    let wall = view; while (L.views[wall].up) wall = L.views[wall].up;
    return { wall, taps };
  }
  const viewOf = (L, s) => (s.kind === 'solve' ? s.view : s.kind === 'combine' ? null : spot(L, s.spot).view);
  const reachable = (L, run, view) => route(L, view).taps.every(id => { const sp = spot(L, id); return !sp.goAfter || !!run.done[sp.goAfter]; });

  // marks a step done and moves items; returns what the player is told
  // a thing some step not yet done still needs: to use, to join, or to hold as its light
  const wanted = (L, run, it) => L.steps.some(x => !run.done[x.id] && (x.item === it && x.kind === 'use' || x.lamp === it || (x.kind === 'combine' && x.items.includes(it))));
  // a save from before that rule, stuck without a thing still needed: the thing back on the shelf, if it was found and not
  // joined into another
  function restore(L, run) {
    // a thing made in a step that a newer version split in two: the later half done means the earlier one was too
    for (const s of L.steps) if (s.kind === 'combine' && !run.done[s.id] && L.steps.some(x => run.done[x.id] && x.kind === 'combine' && x.items.includes(s.make))) run.done[s.id] = true;
    for (const it of Object.keys(L.items)) {
      if (run.items.includes(it) || !wanted(L, run, it)) continue;
      const found = (L.start.items || []).includes(it) || L.steps.some(s => run.done[s.id] && (s.kind === 'take' && s.item === it || s.make === it));
      const joined = L.steps.some(s => run.done[s.id] && s.kind === 'combine' && s.items.includes(it) && !(s.keep || []).includes(it));
      if (found && !joined) run.items.push(it);
    }
    return run;
  }
  function apply(L, run, s) {
    run.done[s.id] = true;
    if (s.kind === 'take') run.items.push(s.item);
    // a thing used up leaves the shelf; one kept goes back on it, let go, so it is not still in hand at the next lock
    // ... and a thing another step still wants (the palette knife lifts the board and cuts the string, in either order) is
    // only used up by the last of them
    if (s.kind === 'use') { if (!s.keep && !wanted(L, run, s.item)) run.items = run.items.filter(i => i !== s.item); if (run.held === s.item) run.held = null; }
    if (s.kind === 'use' && s.make) { run.items.push(s.make); run.held = s.make; }   // e.g. an empty can, filled at a tap
    if (s.kind === 'combine') { const at = Math.min(...s.items.map(i => run.items.indexOf(i)).filter(i => i >= 0)); run.items = run.items.filter(i => !s.items.includes(i) || (s.keep || []).includes(i)); run.items.splice(Math.min(at, run.items.length), 0, s.make); run.held = s.make; }   // the made thing takes the first part's place on the shelf
    if (s.escape) run.escaped = true;
    return s.say || '';
  }

  // what a tap on a spot does now. lit: the spot can be seen (the room is lit, or the torch beam is on it)
  function tap(L, run, spotId, { lit = false } = {}) {
    const sp = spot(L, spotId);
    if (!sp || !spotShown(L, run, sp)) return { kind: 'none', text: '' };
    if (sp.toggle) { run.flags[sp.toggle] = !run.flags[sp.toggle]; return { kind: 'toggle', text: run.flags[sp.toggle] ? 'Lamp on' : 'Lamp off' }; }
    const dark = isDark(L, run, sp.view);
    if (dark && !lit) return { kind: 'none', text: '' };
    const pending = L.steps.filter(s => s.spot === spotId && !run.done[s.id]);
    const s = pending.find(x => needsMet(run, x) && !(x.beam && !dark) && !(x.lamp && run.held !== x.lamp));   // lamp: a mark only that light, held, shows
    if (s) {
      if (s.kind === 'use' && run.held !== s.item) {
        if (run.held) return { kind: 'wrong', step: s, text: 'That doesn\u2019t fit here' };
        if (canGo(run, sp)) return { kind: 'go', go: sp.go, text: '' };
        return { kind: 'locked', step: s, text: saidNow(run, sp) || s.locked || sp.say || '' };
      }
      const text = apply(L, run, s);
      return { kind: s.escape ? 'escape' : s.kind, step: s, text };
    }
    if (canGo(run, sp)) return { kind: 'go', go: sp.go, text: '' };
    const blocked = pending.find(x => !needsMet(run, x));
    if (blocked && blocked.locked) return { kind: 'locked', step: blocked, text: saidNow(run, sp) || blocked.locked };
    return { kind: 'say', text: spotSay(run, sp) };
  }

  // two things you carry, put together
  function combine(L, run, a, b) {
    const s = L.steps.find(x => x.kind === 'combine' && !run.done[x.id] && a !== b && x.items.includes(a) && x.items.includes(b) && needsMet(run, x));
    if (!s || !s.items.every(i => run.items.includes(i))) {
      // they do belong together, but not yet: say why, rather than that they never will
      const later = L.steps.find(x => x.kind === 'combine' && !run.done[x.id] && a !== b && x.items.includes(a) && x.items.includes(b) && x.locked);
      return { ok: false, later: !!later, text: later ? later.locked : 'Those don\u2019t go together' };
    }
    return { ok: true, step: s, text: apply(L, run, s) };
  }

  // ---------- locks ----------
  // a dial's symbols: one list for every wheel, or a list per wheel (a clock's hours and minutes)
  const symsOf = (pz, k) => (Array.isArray(pz.syms[0]) ? pz.syms[k] : pz.syms);
  // a star grid: a press flips that star and the ones beside it (up, down, left, right)
  function gridFlip(pz, v, k) {
    const n = pz.size, x = k % n, y = Math.floor(k / n);
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < n && b < n) v[b * n + a] ^= 1; }
  }
  // the fewest presses that turn a grid from v into its answer (every pattern of a 3 x 3 grid can be reached)
  function gridPresses(pz, v) {
    const N = pz.answer.length; let best = null;
    for (let m = 0; m < 1 << N; m++) {
      const w = [...v], ks = [];
      for (let k = 0; k < N; k++) if (m >> k & 1) { gridFlip(pz, w, k); ks.push(k); }
      if (w.every((x, i) => x === pz.answer[i]) && (!best || ks.length < best.length)) best = ks;
    }
    return best;
  }
  function pzState(L, run, s) {
    const pz = s.pz;
    if (!run.pz[s.id]) run.pz[s.id] = pz.type === 'dial' ? { v: [...pz.start] } : pz.type === 'keypad' ? { v: '' } : pz.type === 'switches' || pz.type === 'grid' ? { v: pz.answer.map(() => 0) } : { v: [] };
    return run.pz[s.id];
  }
  // one press on a lock: a dial wheel (its index; dir -1 turns it back a symbol), a keypad key ('0'-'9', 'C', 'OK'), an order button (its key)
  // or a switch (its index): switches flip on and off, and open the lock once every one is set as the answer says;
  // or a star of a grid (its index), which flips its neighbours too
  // A lock waits for its clue: until the steps it needs are done, setting its answer does not open it (early: the
  // answer is set, but cannot be known yet). A keypad or a button order then starts again; wheels, switches and stars
  // stay where they are, and settle() opens the lock once the clue is found.
  const atAnswer = (pz, st) => st.v.every((x, i) => x === pz.answer[i]);
  function settle(L, run, stepId) {
    const s = step(L, stepId), pz = s?.pz;
    if (!s || run.done[s.id] || !needsMet(run, s) || !run.pz[s.id] || pz.type === 'keypad' || pz.type === 'order' || !atAnswer(pz, run.pz[s.id])) return null;
    return { solved: true, wrong: false, early: false, state: run.pz[s.id], text: apply(L, run, s) };
  }
  function press(L, run, stepId, key, dir = 1) {
    const s = step(L, stepId), was = !!run.done[stepId], r = pressRaw(L, run, s, key, dir);
    if (!r.solved || was) return { ...r, early: false };
    if (!needsMet(run, s)) {
      if (s.pz.type === 'keypad') r.state.v = ''; else if (s.pz.type === 'order') r.state.v = [];
      return { solved: false, wrong: false, early: true, state: r.state, text: '' };
    }
    return { ...r, early: false, text: apply(L, run, s) };
  }
  function pressRaw(L, run, s, key, dir) {
    const pz = s.pz, st = pzState(L, run, s);
    if (run.done[s.id]) return { solved: true, wrong: false, state: st, text: '' };
    let solved = false, wrong = false;
    if (pz.type === 'dial') {
      const n = symsOf(pz, key).length; st.v[key] = (st.v[key] + (dir < 0 ? n - 1 : 1)) % n;
      solved = st.v.every((x, i) => x === pz.answer[i]);
    } else if (pz.type === 'keypad') {
      if (key === 'C') st.v = '';
      else if (key === 'OK') { solved = st.v === pz.answer; wrong = !solved; if (wrong) st.v = ''; }
      else if (st.v.length < pz.answer.length) st.v += key;
    } else if (pz.type === 'switches') {
      st.v[key] = st.v[key] ? 0 : 1;
      solved = st.v.every((x, i) => x === pz.answer[i]);
    } else if (pz.type === 'grid') {
      gridFlip(pz, st.v, key);
      solved = st.v.every((x, i) => x === pz.answer[i]);
    } else if (pz.type === 'order') {
      st.v.push(key);
      if (st.v.some((k, i) => k !== pz.answer[i])) { wrong = true; st.v = []; }
      else solved = st.v.length === pz.answer.length;
    }
    return { solved, wrong, state: st, text: '' };
  }

  // ---------- the way out ----------
  // can this step be taken now, with what is carried? Who holds what, and the lights, are the player's to set
  function ready(L, run, s) {
    if (run.done[s.id] || !needsMet(run, s)) return false;
    if (s.kind === 'use' && !run.items.includes(s.item)) return false;
    if (s.kind === 'combine') return s.items.every(i => run.items.includes(i));
    if (s.beam && !lightR(L, run)) return false;
    if (s.spot) { const sp = spot(L, s.spot); if (!after(run, sp.showAfter)) return false; }
    return reachable(L, run, viewOf(L, s));
  }
  const nextStep = (L, run) => L.steps.find(s => ready(L, run, s)) || null;
  function plan(L) {
    const run = freshRun(L), out = [];
    for (let k = 0; k < 200 && !run.escaped; k++) {
      const s = nextStep(L, run);
      if (!s) return null;
      apply(L, run, s); out.push(s.id);
    }
    return run.escaped ? out : null;
  }

  // ---------- hints: nudge, where, answer; each one shown is counted once ----------
  function hint(L, run) {
    const s = nextStep(L, run);
    return s ? { step: s, shown: run.hints[s.id] || 0, texts: s.hints } : null;
  }
  function revealHint(L, run) {
    const h = hint(L, run);
    if (!h || h.shown >= 3) return h;
    run.hints[h.step.id] = h.shown + 1; run.hintsUsed++;
    return hint(L, run);
  }

  const fmtTime = s => { s = Math.max(0, Math.floor(s)); const m = Math.floor(s / 60); return `${m}:${String(s % 60).padStart(2, '0')}`; };
  const nextLevel = L => levelsOf(L.type).find(x => x.n === L.n + 1) || null;

  return { restore, wanted, LEVELS, TYPES, TYPE_ORDER, PLANNED, CLOSE, LOCK, pinGrid, pinRead, level, levelsOf, spot, step, freshRun, isDark, lightR, spotShown, spotHit, spotSay, spotsIn, canGo, route, viewOf,
    reachable, tap, combine, press, settle, pzState, symsOf, gridFlip, gridPresses, ready, nextStep, plan, hint, revealHint, fmtTime, nextLevel, apply };
})();
if (typeof module !== 'undefined') module.exports = Engine;
globalThis.Engine = Engine;
