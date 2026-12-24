// Logic report: softer problems the tests do not fail on, for a person to judge. Taps every thing that shows, in
// every state on the way out and in random orders, with nothing held and with each thing carried, and lists:
//   silent     a tap that says nothing and does nothing
//   repeat     a tap on something already used that tells again what was just done ("You prise the board up...")
//   empty      a caption saying a place is empty, while something to pick up lies on it
//   early      a lock that can be reached and opened before its clue can be known (the rules let a guess open it),
//              with how many tries a guess needs at most
//   carried    things still carried at the escape that did nothing more (fine, but worth a look)
//
//   node tools/logic.mjs [--levels attic] [--walks 40] [--dir <game folder>]
// Writes <out>/logic.md. Always exits 0: these are for reading.
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { args, ensureDir, ROOT } from './lib/harness.mjs';
import { loadGame, rng, clone, openViews } from './lib/sim.mjs';

const o = args({ out: join(ROOT, 'tools', 'out'), walks: 40 });
const E = loadGame(o.dir);
const found = new Map();
const note = (kind, level, msg) => { const k = `${kind}|${level}|${msg}`; if (!found.has(k)) found.set(k, { kind, level, msg }); };
const EMPTY = /\b(empty|nothing|only|just dust|no more)\b/i;

for (const L of E.LEVELS) {
  if (o.levels && !o.levels.includes(L.id)) continue;
  const states = [], plan = E.plan(L);
  for (let i = 0; i < plan.length; i++) { const r = E.freshRun(L); for (const sid of plan.slice(0, i)) E.apply(L, r, E.step(L, sid)); states.push(r); }
  for (let w = 0; w < +o.walks; w++) {
    const rnd = rng(w + 11), r = E.freshRun(L);
    for (let k = 0; k < 100; k++) { const can = L.steps.filter(s => !s.escape && E.ready(L, r, s)); if (!can.length) break; E.apply(L, r, can[Math.floor(rnd() * can.length)]); states.push(clone(r)); }
  }
  for (const run of states) {
    for (const v of openViews(E, L, run)) for (const sp of E.spotsIn(L, run, v)) {
      const c = clone(run); c.held = null;
      const r = E.tap(L, c, sp.id, { lit: true });
      if (r.kind === 'say' && !r.text) {
        const used = L.steps.filter(s => s.spot === sp.id && run.done[s.id]).map(s => s.id), lock = sp.goUntil && run.done[sp.goUntil] ? sp.goUntil : null;
        note('silent', L.id, `${v}/${sp.id}${used.length ? ` once ${used.join(', ')} is done` : lock ? ` once ${lock} is open` : ''}: says nothing`);
      }
      if (r.kind === 'say' && r.text) {
        const same = L.steps.find(s => s.spot === sp.id && run.done[s.id] && s.say === r.text);
        if (same) note('repeat', L.id, `${v}/${sp.id}: after ${same.id}, tapping again says "${r.text}" again`);
        if (EMPTY.test(r.text)) {
          const [x, y, w, h] = E.spotHit(L, run, sp);
          const lying = E.spotsIn(L, run, v).find(o2 => o2 !== sp && L.steps.some(s => s.spot === o2.id && s.kind === 'take' && !run.done[s.id] && E.ready(L, run, s)) && (() => {
            const [a, b, ww, hh] = E.spotHit(L, run, o2); return a < x + w + 12 && a + ww > x - 12 && b < y + h + 12 && b + hh > y - 12; })());
          if (lying) note('empty', L.id, `${v}/${sp.id} says "${r.text}" while ${lying.id} (to pick up) lies on or right by it`);
        }
      }
    }
    // locks reachable before their clue: the rules open a lock by its answer whatever its needs say
    for (const s of L.steps.filter(x => x.kind === 'solve' && !run.done[x.id] && (x.needs || []).some(n => !run.done[n]))) {
      if (!openViews(E, L, run).includes(s.view)) continue;
      const pz = s.pz, tries = pz.type === 'dial' ? pz.answer.reduce((n, _, k) => n * E.symsOf(pz, k).length, 1) : pz.type === 'keypad' ? 10 ** pz.answer.length
        : pz.type === 'order' ? [...Array(pz.answer.length)].reduce((n, _, i) => n * (pz.keys.length - i), 1) : 2 ** pz.answer.length;
      note('early', L.id, `${s.view}: can be opened before ${s.needs.filter(n => !run.done[n]).join(', ')} (its clue) by a guess; at most ${tries} tries${tries <= 120 ? ' (a player may well hit it by fiddling)' : ''}`);
    }
  }
  for (const s of L.steps.filter(x => x.kind === 'solve' && !(x.needs || []).length)) {
    const gate = E.route(L, s.view).taps.map(id => E.spot(L, id)).find(sp => sp.goAfter);
    note('early', L.id, `${s.view}: names no clue step, so ${gate ? `once ${gate.goAfter} is done ` : 'from the start '}it opens to a guess (whatever its clue is, the rules do not wait for it)`);
  }
  const end = E.freshRun(L); for (const sid of plan) E.apply(L, end, E.step(L, sid));
  if (end.items.length) note('carried', L.id, `still carried at the escape: ${end.items.join(', ')}`);
}
const list = [...found.values()];
const order = ['early', 'empty', 'repeat', 'silent', 'carried'];
list.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind) || a.level.localeCompare(b.level));
await ensureDir(o.out);
await writeFile(o.out + '/logic.md', ['# Logic report', '', ...order.map(k => `- ${k}: ${list.filter(x => x.kind === k).length}`), '', ...list.map(x => `- **${x.kind}** ${x.level}: ${x.msg}`)].join('\n'));
for (const x of list) console.log(`${x.kind.padEnd(7)} ${x.level}: ${x.msg}`);
console.log(`\n${list.length} notes. Report: ${o.out}/logic.md`);
