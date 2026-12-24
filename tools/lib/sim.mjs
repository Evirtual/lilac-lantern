// The game's rules, loaded in node from a copy of the game (js/levels.js and js/engine.js, as the page loads them),
// and a player who does random things: taps whatever shows in any view they can reach, holding whatever they carry
// or nothing, puts any two things together, and presses lock controls at random.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export function loadGame(dir) {
  const src = ['levels', 'engine'].map(f => readFileSync(join(dir, 'js', f + '.js'), 'utf8')).join(';\n');
  return new Function('module', src + ';return Engine')(undefined);
}

export function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9 >>> 0) / 4294967296); }
export const clone = r => JSON.parse(JSON.stringify(r));

// views the player can be in now: every view whose way in is open
export const openViews = (E, L, run) => Object.keys(L.views).filter(v => E.route(L, v).taps.every(id => { const sp = E.spot(L, id); return E.spotShown(L, run, sp) && E.canGo(run, sp); }));

// the keys a lock has
export function lockKeys(s) {
  const pz = s.pz;
  if (pz.type === 'dial') return pz.answer.flatMap((_, k) => [[k, 1], [k, -1]]);
  if (pz.type === 'keypad') return ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', 'OK'].map(k => [k, 1]);
  if (pz.type === 'order') return pz.keys.map(k => [k, 1]);
  return pz.answer.map((_, k) => [k, 1]);
}

// every action a player could take now, as functions that do it on run
export function actions(E, L, run) {
  const out = [];
  const holds = [null, ...run.items];
  for (const v of openViews(E, L, run)) {
    const lit = !E.isDark(L, run, v) || E.lightR(L, run) > 0;
    for (const sp of E.spotsIn(L, run, v)) for (const h of holds) out.push({ what: `tap ${sp.id} holding ${h || 'nothing'}`, spot: sp.id, held: h, lit, do: r => { r.held = h; return E.tap(L, r, sp.id, { lit }); } });
    const s = L.steps.find(x => x.kind === 'solve' && x.view === v);
    if (s && !run.done[s.id]) for (const [k, d] of lockKeys(s)) out.push({ what: `press ${s.id} ${k}${d < 0 ? ' back' : ''}`, do: r => E.press(L, r, s.id, k, d) });
  }
  for (const a of run.items) for (const b of run.items) if (a !== b) out.push({ what: `put ${a} with ${b}`, do: r => { r.held = a; return E.combine(L, r, a, b); } });
  return out;
}

// can the level still be escaped from here, by the steps in any order the rules allow?
export function winnable(E, L, run) {
  const r = clone(run);
  for (let k = 0; k < 300 && !r.escaped; k++) { const s = E.nextStep(L, r); if (!s) return false; E.apply(L, r, s); }
  return r.escaped;
}
