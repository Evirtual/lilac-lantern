(() => {
const E = Engine, A = Art;
const KEY = 'lilacLantern18';
const TEST = new URLSearchParams(location.search).has('test');
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const $ = id => document.getElementById(id);
const THEMES = ['lilac', 'midnight', 'paper'];
// the browser and status bar take the colour at the top of the page, so they meet it without a seam
const THEME_BG = { lilac: '#4a2b63', midnight: '#1f3160', paper: '#fdf9ff' };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

// ---------- state + storage ----------
const blankStats = () => ({ escapes: 0, hints: 0 });
let S = { v: 1, theme: 'lilac', twinkle: false, intro: false, room: E.ROOMS[0].id, runs: {}, best: {}, done: {}, stats: {} };
let fast = false, paused = false, note = '', noteTone = '', runFrom = null, celebrating = false;
const okN = x => Number.isInteger(x) && x >= 0 && x < 1e12;
const levelOf = r => r.level, indexIn = r => E.LEVELS[r.level].rooms.indexOf(r.id);
const unlocked = id => { const r = E.room(id), i = indexIn(r); return i === 0 || (S.done[E.LEVELS[r.level].rooms[i - 1]] || 0) > 0; };

// a saved puzzle state is kept only if it has the shape a fresh one has
function pzOk(pz, st) {
  const f = E.init(pz);
  if (!st || typeof st !== 'object') return false;
  for (const k of Object.keys(f)) {
    const a = f[k], b = st[k];
    if (Array.isArray(a)) { if (!Array.isArray(b) || (a.length && b.length !== a.length && !['v', 'open', 'hold', 'swap'].includes(k))) return false; if (!b.every(x => x === null || typeof x === 'number' || typeof x === 'string')) return false; }
    else if (typeof a !== typeof b) return false;
  }
  if (pz.type === 'slide' && [...st.t].sort((x, y) => x - y).join() !== E.slideGoal(pz.size).slice().sort((x, y) => x - y).join()) return false;
  if ((pz.type === 'combo' || pz.type === 'logic' || pz.type === 'word') && !st.v.every(x => Number.isInteger(x) && x >= 0 && x < (pz.type === 'word' ? 26 : 10))) return false;
  if (pz.type === 'sym' && !st.v.every(x => Number.isInteger(x) && x >= 0 && x < pz.syms.length)) return false;
  if ((pz.type === 'jigsaw' || pz.type === 'shelf') && (st.t.slice().sort((x, y) => x - y).join() !== f.t.slice().sort((x, y) => x - y).join() || !Number.isInteger(st.pick) || st.pick >= st.t.length)) return false;
  if (pz.type === 'rings' && !st.r.every(x => Number.isInteger(x) && x >= 0 && x < E.RING_STEPS)) return false;
  return true;
}
// rebuilds a run from what was saved: steps are replayed, so items always match what was done
function readRun(room, r) {
  if (!r || typeof r !== 'object') return null;
  const run = E.freshRun(), want = new Set(r.done && typeof r.done === 'object' ? Object.keys(r.done).filter(k => r.done[k] === true) : []);
  for (let changed = true; changed;) {
    changed = false;
    for (const s of room.steps) if (want.has(s.id) && !run.done[s.id] && E.ready(room, run, s)) { E.apply(room, run, s); changed = true; }
  }
  if (Number.isInteger(r.wall) && r.wall >= 0 && r.wall < room.walls.length) run.wall = r.wall;
  if (Number.isFinite(r.elapsed) && r.elapsed >= 0) run.elapsed = Math.round(r.elapsed);
  if (okN(r.hints)) run.hints = r.hints;
  if (Array.isArray(r.seen)) run.seen = r.seen.filter(id => room.props.some(p => p.id === id));
  if (r.pz && typeof r.pz === 'object') for (const s of room.steps) if (s.kind === 'solve' && !run.done[s.id] && r.pz[s.id] && pzOk(s.puzzle, r.pz[s.id])) run.pz[s.id] = r.pz[s.id];
  if (r.assist && typeof r.assist === 'object') for (const s of room.steps) if (r.assist[s.id] === true) run.assist[s.id] = true;
  if (r.hint && E.step(room, r.hint.step) && [1, 2].includes(r.hint.level)) run.hint = { step: r.hint.step, level: r.hint.level };
  return run;
}
function load() {
  let s = null, raw = null;
  try { raw = localStorage.getItem(KEY); s = JSON.parse(raw); } catch {}
  if (s && typeof s === 'object') {
    if (THEMES.includes(s.theme)) S.theme = s.theme;
    S.twinkle = !!s.twinkle; S.intro = !!s.intro;
    if (s.best && typeof s.best === 'object') for (const r of E.ROOMS) { const b = s.best[r.id]; if (b && okN(b.ms) && okN(b.hints)) S.best[r.id] = { ms: b.ms, hints: b.hints }; }
    if (s.done && typeof s.done === 'object') for (const r of E.ROOMS) if (okN(s.done[r.id])) S.done[r.id] = s.done[r.id];
    if (s.stats && typeof s.stats === 'object') for (const lv of E.ORDER) { const x = s.stats[lv]; if (x && okN(x.escapes) && okN(x.hints)) S.stats[lv] = { escapes: x.escapes, hints: x.hints }; }
    let bad = 0;
    if (s.runs && typeof s.runs === 'object') for (const r of E.ROOMS) if (s.runs[r.id]) { const run = readRun(r, s.runs[r.id]); if (run) S.runs[r.id] = run; else bad++; }
    if (E.room(s.room) && unlocked(s.room)) S.room = s.room;
    if (bad) note = 'Part of the saved game could not be read, so that room starts fresh';
  } else if (raw) note = 'The saved game could not be read: a fresh start';
  for (const lv of E.ORDER) if (!S.stats[lv]) S.stats[lv] = blankStats();
}
function save() {
  const run = RUN();
  if (run && runFrom != null) { const now = performance.now(); run.elapsed += now - runFrom; runFrom = now; }
  if (run) run.elapsed = Math.round(run.elapsed);
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {}
}
load();
const R = () => E.room(S.room);
const RUN = () => S.runs[S.room] || (S.runs[S.room] = E.freshRun());

// ---------- the clock: runs only while the room is on screen ----------
const menuOpen = () => $('menu').open;
const running = () => { const r = S.runs[S.room]; return !!(r && !r.escaped && !paused && S.intro && !menuOpen() && document.visibilityState === 'visible'); };
function syncClock() {
  const on = running();
  if (on && runFrom == null) runFrom = performance.now();
  else if (!on && runFrom != null) { RUN().elapsed += performance.now() - runFrom; runFrom = null; save(); }
}
const elapsed = () => RUN().elapsed + (runFrom != null ? performance.now() - runFrom : 0);
let lastSave = 0;
setInterval(() => {
  syncClock();
  $('vTime').textContent = E.fmtTime(elapsed());
  if (runFrom != null && performance.now() - lastSave > 5000) { lastSave = performance.now(); save(); }
}, 250);
document.addEventListener('visibilitychange', () => { syncClock(); save(); });
addEventListener('pagehide', () => { syncClock(); if (!TEST) save(); });   // the UI tests put your saved game back as they leave

// ---------- messages ----------
function setMsg(t, tone = '') {
  const m = $('msg'), s = m.firstElementChild, changed = s.textContent !== t;
  m.className = tone; s.textContent = t;
  fitMsg();
  if (changed && t && !fast && !RM.matches) { s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); }
}
function fitMsg() {
  const m = $('msg'), s = m.firstElementChild;
  s.style.fontSize = '';
  let px = parseFloat(getComputedStyle(s).fontSize);
  while ((s.scrollWidth > m.clientWidth - 2 || s.offsetHeight > m.clientHeight) && px > 8) s.style.fontSize = (px -= 0.5) + 'px';
}
// a value shrinks to fit its box instead of being cut off
function fitVal(b) {
  b.style.fontSize = '';
  let px = parseFloat(getComputedStyle(b).fontSize);
  while (b.scrollWidth > b.clientWidth + 0.5 && px > 8) b.style.fontSize = (px -= 0.5) + 'px';
}
const fitAll = () => { fitMsg(); for (const b of document.querySelectorAll('#bar b, #wallName b, #wallName small')) fitVal(b); };
let shownNote = null; // the note on screen now, so closing the Menu does not wipe it
function message() {
  if (note) { shownNote = [note, noteTone]; return setMsg(note, noteTone); }
  shownNote = null;
  const run = RUN();
  if (run.escaped) return setMsg(`Escaped in ${E.fmtTime(run.elapsed)}`, 'good');
  if (paused) return setMsg('Paused: the clock is stopped');
  setMsg(run.items.length ? 'Tap a thing you carry to read about it' : 'Tap anything that looks interesting');
}

// ---------- the scene ----------
// puzzle states that are drawn on a wall (a sliding picture, lanterns, a number panel, the slot reels)
function propState(propId) {
  const r = R(), run = RUN();
  const s = r.steps.find(x => x.kind === 'solve' && x.prop === propId && ['slide', 'lights', 'sudoku', 'slot'].includes(x.puzzle.type));
  if (!s) return {};
  const pz = s.puzzle, solved = run.done[s.id], st = run.pz[s.id] || E.init(pz);
  if (pz.type === 'slide') return { size: pz.size, pic: pz.pic, t: solved ? E.slideGoal(pz.size) : st.t };
  if (pz.type === 'lights') return { size: pz.size, on: solved ? Array(pz.size ** 2).fill(1) : st.on };
  if (pz.type === 'sudoku') return { size: pz.size, v: solved ? E.gridSolutions(pz)[0] : st.v, given: pz.grid };
  if (pz.type === 'slot') return { face: solved ? Array(pz.reels).fill(pz.target) : st.face };
  return {};
}
let lastWall = -1;
function renderScene() {
  const r = R(), run = RUN(), sc = $('scene');
  sc.innerHTML = A.wall(r, run.wall, run, propState);
  sc.setAttribute('aria-label', `${r.name}: ${r.walls[run.wall]} wall`);
  sc.classList.toggle('hide', paused);
  document.documentElement.classList.toggle('twinkle', S.twinkle);
}
function renderInv() {
  const r = R(), run = RUN(), inv = $('inv');
  const had = [...inv.querySelectorAll('.slot.has')].map(b => b.dataset.item);
  inv.innerHTML = [...Array(6)].map((_, i) => {
    const id = run.items[i];
    if (!id) return '<div class="slot" aria-hidden="true"></div>';
    const it = r.items[id];
    return `<button class="slot has${!had.includes(id) && !fast && !RM.matches && renderedRoom === r.id ? ' new' : ''}" data-item="${id}" aria-label="${esc(it.name)}" title="${esc(it.name)}">${A.iconSvg(it.icon)}</button>`;
  }).join('');
  renderedRoom = r.id;
}
let renderedRoom = null;

function render() {
  const r = R(), run = RUN();
  renderScene();
  renderInv();
  const lv = E.LEVELS[r.level];
  $('vRoom').textContent = `${lv.name} ${indexIn(r) + 1}/${lv.rooms.length}`;
  $('vTime').textContent = E.fmtTime(elapsed());
  $('vHints').textContent = String(run.hints);
  $('wallName').firstElementChild.textContent = r.walls[run.wall];
  $('wallName').lastElementChild.textContent = `Wall ${run.wall + 1} of ${r.walls.length}`;
  const off = run.escaped || paused;
  $('turnL').disabled = $('turnR').disabled = off;
  $('hintBtn').disabled = off;
  $('notesCount').textContent = String(notesList().length);
  $('pauseBtn').disabled = run.escaped || !S.intro;
  renderPause();
  $('pauseCover').hidden = !paused || run.escaped;
  $('introCover').hidden = S.intro;
  $('doneCover').hidden = !run.escaped || celebrating;
  if (run.escaped) renderDone();
  message();
  note = ''; noteTone = '';
  fitAll();
}
function renderPause() {
  $('pauseBtn').innerHTML = paused
    ? '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>'
    : '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1.2"/><rect x="13.5" y="5" width="4" height="14" rx="1.2"/></svg>';
  $('pauseBtn').setAttribute('aria-label', paused ? 'Resume' : 'Pause');
  $('pauseBtn').title = (paused ? 'Resume' : 'Pause') + ' (P)';
}
const nextRoom = r => {
  const ids = E.LEVELS[r.level].rooms, i = ids.indexOf(r.id);
  if (i < ids.length - 1) return ids[i + 1];
  const li = E.ORDER.indexOf(r.level);
  return li < E.ORDER.length - 1 ? E.LEVELS[E.ORDER[li + 1]].rooms[0] : null;
};
function renderDone() {
  const r = R(), run = RUN(), ids = E.LEVELS[r.level].rooms, last = ids[ids.length - 1] === r.id;
  const finale = !nextRoom(r);
  $('doneTitle').textContent = finale ? 'All 18 escaped!' : last ? `${E.LEVELS[r.level].name} done!` : 'Escaped!';
  $('doneLine').textContent = `${r.name} \u00b7 ${E.fmtTime(run.elapsed)} \u00b7 ${run.hints ? plural(run.hints, 'hint') : 'no hints'}`;
  $('doneBest').hidden = !run.newBest;
  $('doneFor').hidden = !finale;
  $('doneFor').textContent = 'Every lock opened. Well done, Lyda.';
  const n = nextRoom(r);
  $('doneNext').hidden = !n;
  $('doneNext').textContent = n && E.room(n).level !== r.level ? `Start ${E.LEVELS[E.room(n).level].name}` : 'Next room';
  $('doneBtns').style.gridTemplateColumns = n ? '' : '1fr';
}

// ---------- notes: clues seen and things carried that have writing on them ----------
function notesList() {
  const r = R(), run = RUN(), out = [];
  for (const id of run.seen) { const p = E.prop(r, id), v = E.view(r, p, run.done); if (v.look) out.push([r.walls[p.on], v.look]); }
  for (const id of run.items) if (r.items[id].text) out.push([r.items[id].name, r.items[id].text]);
  return out;
}
function openNotes() {
  closeCovers();
  const n = notesList();
  $('notesList').innerHTML = n.length ? n.map(([w, t]) => `<li><b>${esc(w)}:</b> ${esc(t)}</li>`).join('') : '<li>Nothing yet. Tap clues on the walls: they are saved here.</li>';
  $('notesCard').hidden = false;
}

// ---------- tapping things ----------
const blocked = () => { const run = RUN(); return run.escaped || paused || !S.intro || celebrating; };
function flash(propId) {
  if (fast || RM.matches) return;
  const g = $('scene').querySelector(`[data-prop="${propId}"]`);
  if (g) { g.classList.remove('flash'); void g.getBBox; g.classList.add('flash'); }
}
function addSeen(id) { const run = RUN(); if (!run.seen.includes(id)) run.seen.push(id); }
function tapProp(id) {
  if (blocked()) return;
  const r = R(), run = RUN(), t = E.tap(r, run, id);
  if (t.kind === 'use') return doStep(t.step);
  if (t.kind === 'solve') return openPz(t.step);
  if (t.look) { addSeen(id); save(); showLook(id, t.kind === 'locked' ? t.text : ''); render(); return; }
  note = t.text || 'Nothing more to do here.';
  flash(id); render();
}
function take(sid) {
  if (blocked()) return;
  const r = R(), run = RUN(), s = E.step(r, sid);
  if (!s || !E.ready(r, run, s)) return;
  doStep(s);
}
function doStep(s) {
  const r = R(), run = RUN();
  E.apply(r, run, s);
  if (run.hint && run.hint.step === s.id) run.hint = null;
  if (s.kind === 'take') { note = `Found: ${r.items[s.item].name}`; noteTone = 'gold'; }
  else { note = s.done || ''; noteTone = 'good'; flash(s.prop); }
  if (run.escaped) return finish();
  save(); render();
}

// ---------- close looks ----------
function showLook(id, sub) {
  closeCovers();
  const r = R(), run = RUN(), p = E.prop(r, id), v = E.view(r, p, run.done);
  const c = A.closeUp(r, p, run, propState(id));
  $('lookSvg').setAttribute('viewBox', c.viewBox);
  $('lookSvg').innerHTML = `<rect x="-10" y="-10" width="120" height="120" fill="${r.wall}"/>` + c.svg;
  $('lookText').textContent = v.look;
  $('lookSub').textContent = sub || '';
  $('lookSub').hidden = !sub;
  $('look').hidden = false;
}

// ---------- puzzles ----------
let openStep = null, pzFb = '', pzTone = '', solving = false;
function openPz(s) {
  closeCovers();
  openStep = s.id; pzFb = ''; pzTone = '';
  const run = RUN();
  if (!run.pz[s.id]) run.pz[s.id] = E.init(s.puzzle);
  $('pzTitle').textContent = s.title;
  $('panel').hidden = false;
  renderPz();
}
function closePz() { openStep = null; $('panel').hidden = true; save(); render(); }
const glyphBtn = g => `<svg viewBox="-10 -10 20 20">${A.GLY[g] ? A.GLY[g]('#3a1f4a') : ''}</svg>`;
const cardSvg = c => `<svg viewBox="0 0 10 14">${c ? A.cardFace(c, 0, 0, 10, 14) : A.cardBack(0, 0, 10, 14)}</svg>`;
const wheels = (v, show, lbl = () => '') => `<div class="row">${v.map((x, k) => `<div class="wheel"><button data-act="up" data-k="${k}" aria-label="Next on wheel ${k + 1}">&#9650;</button><b class="val" aria-label="Wheel ${k + 1}">${show(x, k)}</b><button data-act="dn" data-k="${k}" aria-label="Back on wheel ${k + 1}">&#9660;</button>${lbl(k) ? `<span class="lbl">${lbl(k)}</span>` : ''}</div>`).join('')}</div>`;
function renderPz() {
  const s = E.step(R(), openStep); if (!s) { openStep = null; $('panel').hidden = true; return; }
  const pz = s.puzzle, st = RUN().pz[openStep], run = RUN();
  const assist = run.assist[openStep] ? (E.moves(pz, st) || [])[0] : -1;
  let h = '';
  switch (pz.type) {
    case 'combo': h = `<p class="lead">${pz.len} wheels, 0 to 9.</p>` + wheels(st.v, x => x) + '<button class="wide try" data-act="try">Try it</button>'; break;
    case 'logic': h = `<ul class="clues">${pz.clues.map(c => `<li>${esc(E.clueText(c))}</li>`).join('')}</ul>` + wheels(st.v, x => x) + '<button class="wide try" data-act="try">Try it</button>'; break;
    case 'word': h = `<p class="lead">${pz.answer.length} letter wheels.</p>` + wheels(st.v, x => E.ALPHA[x]) + '<button class="wide try" data-act="try">Try it</button>'; break;
    case 'clock': h = '<p class="lead">Set the hours and minutes.</p>' + wheels(st.v, (x, k) => (k ? String(x).padStart(2, '0') : x), k => (k ? 'min' : 'hour')) + '<button class="wide try" data-act="try">Set it</button>'; break;
    case 'switches': h = `<p class="lead">Each switch up or down.</p><div class="row swrow"${even(st.v.length, 7)}>${st.v.map((x, i) => `<button class="sw${x ? ' up' : ''}" data-act="sw" data-i="${i}" aria-pressed="${!!x}" aria-label="Switch ${i + 1}, ${x ? 'up' : 'down'}"><small>${i + 1}</small></button>`).join('')}</div><button class="wide try" data-act="try">Try it</button>`; break;
    case 'seq': {
      h = `<p class="lead">Play them in the right order: ${pz.answer.length} in all.</p><div class="seqbar">${pz.answer.map((_, i) => `<i class="${i < st.v.length ? 'on' : ''}"></i>`).join('')}</div><div class="row"${even(pz.buttons.length, 5)}>`
        + pz.buttons.map((b, i) => A.GLY[b] ? `<button class="sq" data-act="seq" data-k="${i}" aria-label="${b}" style="background:#efe3c8">${glyphBtn(b)}</button>`
          : `<button class="sq col" data-act="seq" data-k="${i}" aria-label="${b}" style="background:${A.col(b)}">${b}</button>`).join('') + '</div>';
      break;
    }
    case 'slide': {
      const n = pz.size;
      h = `<p class="lead">Tap a tile next to the gap to slide it.</p><div class="board" style="grid-template-columns:repeat(${n},1fr)">` + st.t.map((t, i) => t
        ? `<button class="tile${assist === i ? ' glow' : ''}" data-act="tile" data-i="${i}" aria-label="Tile ${t}">${A.picSvg(pz.pic, t, n)}<em>${t}</em></button>`
        : `<button class="gap" disabled aria-label="Gap"></button>`).join('') + '</div>';
      break;
    }
    case 'lights': {
      const n = pz.size;
      h = `<p class="lead">A tap flips a lantern and its neighbours. Light them all.</p><div class="board" style="grid-template-columns:repeat(${n},1fr);width:min(100%,${n * 56}px)">` + st.on.map((v, i) => `<button class="lt${v ? ' on' : ''}${assist === i ? ' glow' : ''}" data-act="lt" data-i="${i}" aria-label="Lantern ${i + 1}, ${v ? 'lit' : 'dark'}"></button>`).join('') + '</div>';
      break;
    }
    case 'jigsaw': h = `<p class="lead">Swap the pieces to fix the picture.</p><div class="board jig${E.check(pz, st) ? ' whole' : ''}" style="grid-template-columns:repeat(${pz.cols},1fr);grid-template-rows:repeat(${pz.rows},1fr)">` + st.t.map((t, i) => `<button class="piece${st.pick === i ? ' pick' : ''}${assist === i ? ' glow' : ''}" data-act="pc" data-i="${i}" data-drag aria-label="Piece ${t + 1}${t === i ? ', in place' : ''}">${A.pieceSvg(pz.pic, t, pz.cols, pz.rows)}</button>`).join('') + '</div><p class="tip">Drag a piece onto another, or tap two.</p>'; break;
    case 'shelf': h = `<p class="lead">Swap them into the right order.</p><div class="shelf ${pz.look}">` + st.t.map((b, i) => `<button class="c${b}${st.pick === i ? ' pick' : ''}" data-act="pc" data-i="${i}" data-drag aria-label="${pz.buttons[b]}${pz.labels ? ' ' + pz.labels[b] : ''}">${glyphBtn(pz.buttons[b])}${pz.labels ? `<b>${pz.labels[b]}</b>` : ''}</button>`).join('') + '</div><p class="tip">Drag one onto another, or tap two.</p>'; break;
    case 'rings': h = `<p class="lead">Tap a ring to turn it. Line up the picture.</p><div class="dial">${A.ringsSvg(pz.pic, st.r, assist)}</div>`; break;
    case 'sym': h = `<p class="lead">${pz.answer.length} picture wheels.</p>` + wheels(st.v, x => glyphBtn(pz.syms[x])) + '<button class="wide try" data-act="try">Try it</button>'; break;
    case 'anagram': h = `<p class="lead riddle">\u201c${esc(pz.riddle)}\u201d</p><p class="lead">Tap two tiles to swap them.</p><div class="tiles">${st.t.map((c, i) => `<button class="${st.pick === i ? 'pick' : ''}" data-act="ag" data-i="${i}" aria-label="Tile ${c}">${c}</button>`).join('')}</div>`; break;
    case 'weights': {
      const sum = st.v.reduce((a, i) => a + pz.stones[i], 0), tilt = Math.max(-1, Math.min(1, (sum - pz.target) / pz.target));
      h = balance(pz.target, sum, tilt)
        + `<p class="lead">Put stones on the right pan to match ${pz.target} exactly.</p><div class="row"${even(pz.stones.length, 6)}>${pz.stones.map((w, i) => `<button class="st${st.v.includes(i) ? ' on' : ''}" data-act="st" data-i="${i}" aria-pressed="${st.v.includes(i)}">${w}</button>`).join('')}</div>`;
      break;
    }
    case 'magic': case 'sudoku': {
      const n = pz.size, nums = pz.type === 'magic' ? pz.nums : [...Array(n)].map((_, i) => i + 1);
      h = `<p class="lead">${pz.type === 'magic' ? `Use ${nums[0]} to ${nums[nums.length - 1]} once each. Every row, column and diagonal adds up to ${pz.target}.` : `Each row, column and 2\u00d72 box holds 1 to ${n} once.`}</p>`
        + `<div class="board s${n}" style="grid-template-columns:repeat(${n},1fr);width:min(100%,${n * 62}px)">` + st.v.map((v, i) => `<button class="cell${pz.type === 'sudoku' && ((Math.floor(i / n / 2) + Math.floor(i % n / 2)) % 2) ? ' bx' : ''}${pz.grid[i] ? ' given' : ''}${st.pick === i ? ' pick' : ''}" data-act="cell" data-i="${i}" ${pz.grid[i] ? 'disabled' : ''} aria-label="Square ${i + 1}: ${v || 'empty'}">${v || ''}</button>`).join('') + '</div>'
        + `<div class="digs"${even(nums.length + 1, 6)}>${nums.map(d => `<button data-act="dig" data-d="${d}">${d}</button>`).join('')}<button data-act="dig" data-d="0" aria-label="Clear">&#x232B;</button></div>`;
      break;
    }
    case 'slot': {
      const spun = st.spin >= 0;
      h = `<p class="lead">Line up three bells. Hold the reels you like, then spin the rest.</p><div class="reels">${st.face.map((g, k) => `<div class="reel"><div class="face${spinAnim ? ' spin' : ''}">${g ? glyphBtn(g) : '<b>?</b>'}</div><button data-act="hold" data-k="${k}" aria-pressed="${st.hold.includes(k)}" ${spun ? '' : 'disabled'}>${st.hold.includes(k) ? 'Held' : 'Hold'}</button></div>`).join('')}</div>`
        + `<button class="wide" data-act="spin">Spin</button><p class="sub small">Spins so far: ${st.spins}. Free play: nothing is bet.</p>`;
      spinAnim = false;
      break;
    }
    case 'scratch': {
      const left = pz.tries - st.open.length, win = new Set(E.scratchWin(pz));
      h = `<p class="lead">Find three ${pz.sym}s. You can scratch ${pz.tries} squares: ${left} left.</p><div class="scr">${pz.grid.map((g, i) => st.open.includes(i) ? `<button class="open${win.has(i) ? ' win' : ''}" disabled aria-label="${g}">${glyphBtn(g)}</button>` : `<button data-act="scr" data-i="${i}" aria-label="Scratch square ${i + 1}" ${left ? '' : 'disabled'}>?</button>`).join('')}</div>`
        + (left ? '' : '<button class="side wideb" data-act="again">Take a fresh card</button>');
      break;
    }
    case 'poker': {
      h = `<p class="lead">Make ${['', 'a pair', 'two pair', 'three of a kind', 'a straight', 'a flush', 'a full house'][pz.goal]} or better. Tap cards to swap, then draw once.</p>`
        + `<div class="cards">${st.hand.map((c, i) => `<button class="cd${st.swap.includes(i) ? ' out' : ''}" data-act="pk" data-i="${i}" ${st.drawn ? 'disabled' : ''} aria-pressed="${st.swap.includes(i)}" aria-label="${E.cardName(c)}">${cardSvg(c)}</button>`).join('')}</div>`
        + `<p class="small">Next on the deck, face up</p><div class="cards">${pz.pile.map(c => `<span class="cd">${cardSvg(c)}</span>`).join('')}</div>`
        + (st.drawn ? '<button class="side wideb" data-act="again">Deal again</button>' : `<button class="wide try" data-act="draw">${st.swap.length ? `Swap ${st.swap.length}` : 'Keep all'} and draw</button>`);
      break;
    }
    case 'bj': {
      const res = E.bjResult(pz, st.hits), pc = pz.player.concat(pz.shoe.slice(0, st.hits)), pt = E.bjTotal(pc);
      const dc = st.over ? res.d : [pz.dealer[0], null];
      h = `<p class="lead">Beat the dealer without going over 21. The dealer draws to 17.</p>`
        + `<p class="small">Dealer${st.over ? ` \u00b7 ${E.bjTotal(dc)}` : ''}</p><div class="cards">${dc.map(c => `<span class="cd">${cardSvg(c)}</span>`).join('')}</div>`
        + `<p class="small">You \u00b7 ${pt}</p><div class="cards">${pc.map(c => `<span class="cd">${cardSvg(c)}</span>`).join('')}</div>`
        + (st.over ? '<button class="side wideb" data-act="again">Deal again</button>' : '<div class="btn2"><button class="side" data-act="hit">Hit</button><button class="side go" data-act="stand">Stand</button></div>');
      break;
    }
  }
  $('pzBody').innerHTML = h;
  if (ringAnim >= 0) {
    // the ring just tapped swings from where it was to where it is now
    const g = $('pzBody').querySelector(`.spin[data-k="${ringAnim}"]`), to = st.r[ringAnim] || E.RING_STEPS;
    if (g && !matchMedia('(prefers-reduced-motion: reduce)').matches) { g.style.transition = 'none'; g.style.transform = `rotate(${(to - 1) * 45}deg)`; g.getBoundingClientRect(); g.style.transition = ''; g.style.transform = `rotate(${to * 45}deg)`; }
    ringAnim = -1;
  }
  $('pzFb').textContent = pzFb; $('pzFb').className = 'fb ' + pzTone;
}
let spinAnim = false, ringAnim = -1;
// a row of n buttons that would wrap past max per line is split into even lines (4 + 4, not 7 + 1)
const even = (n, max) => n > max ? ` style="display:grid;grid-template-columns:repeat(${Math.ceil(n / Math.ceil(n / max))},max-content);justify-content:center"` : '';
// a balance: a post, a beam that tips towards the heavier side, and two pans that hang level from its ends
function balance(left, right, tilt) {
  const a = tilt * 14 * Math.PI / 180, ex = 70 * Math.cos(a), ey = 70 * Math.sin(a);
  const pan = (x, y, label) => `<g class="mv" style="transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px)"><path d="M0 0L-24 34M0 0L24 34" stroke="#c9a85a" stroke-width="1.2" fill="none"/><path d="M-30 34H30Q28 52 0 54Q-28 52 -30 34Z" fill="var(--side2)" stroke="#d6a94a" stroke-width="2"/><text x="0" y="45" text-anchor="middle" dominant-baseline="central" font-family="Rubik,system-ui" font-weight="700" font-size="14" fill="var(--ink)">${label}</text></g>`;
  return `<svg class="pans" viewBox="0 0 200 96" aria-label="Left pan ${left}, right pan ${right}" role="img"><path d="M88 94H112L104 86H96Z" fill="#a27628"/><rect x="98" y="22" width="4" height="66" rx="2" fill="#d6a94a"/>`
    + `<g class="mv" style="transform-origin:100px 22px;transform:rotate(${(tilt * 14).toFixed(1)}deg)"><rect x="26" y="20" width="148" height="4" rx="2" fill="#e2bb62"/></g><circle cx="100" cy="22" r="5" fill="#f2d48a"/>`
    + pan(100 - ex, 22 - ey, left) + pan(100 + ex, 22 + ey, right) + '</svg>';
}
function pzAct(b) {
  if (solving) return;
  const s = E.step(R(), openStep); if (!s) return;
  const pz = s.puzzle, st = RUN().pz[openStep], act = b.dataset.act, k = +b.dataset.k, i = +b.dataset.i;
  pzFb = ''; pzTone = '';
  let auto = false;
  const bumpW = d => {
    if (pz.type === 'clock') { if (k === 0) st.v[0] = (st.v[0] + d + 11) % 12 + 1; else st.v[1] = (st.v[1] + d * 5 + 60) % 60; }
    else { const m = pz.type === 'word' ? 26 : pz.type === 'sym' ? pz.syms.length : 10; st.v[k] = (st.v[k] + d + m) % m; }
  };
  switch (act) {
    case 'close': return closePz();
    case 'up': bumpW(1); break;
    case 'dn': bumpW(-1); break;
    case 'sw': st.v[i] ^= 1; break;
    case 'try': auto = true; if (!E.check(pz, st)) { pzFb = pz.type === 'clock' ? 'Nothing happens at that time.' : pz.type === 'switches' ? 'The switches click, but nothing happens.' : pz.type === 'sym' ? 'Not those pictures.' : `Not that ${pz.type === 'word' ? 'word' : 'code'}.`; pzTone = 'bad'; } break;
    case 'seq':
      st.v.push(k);
      b.classList.add('hit');
      if (st.v.length === pz.answer.length) { auto = true; if (!E.check(pz, st)) { st.v = []; pzFb = 'Not that order. Start again.'; pzTone = 'bad'; } }
      break;
    case 'tile': { const u = E.slideMove(st.t, pz.size, i); if (!u) { pzFb = 'Only a tile next to the gap can slide.'; break; } st.t = u; auto = true; break; }
    case 'lt': st.on = E.lightsPress(st.on, pz.size, i); auto = true; break;
    case 'pc': if (st.pick < 0) { st.pick = i; break; } if (st.pick !== i) { st.t = E.swap(st.t, st.pick, i); auto = true; } st.pick = -1; break;
    case 'drop': st.pick = -1; st.t = E.swap(st.t, i, +b.dataset.j); auto = true; break;
    case 'ring': st.r = E.ringTurn(st.r, k); ringAnim = k; auto = true; break;
    case 'ag': if (st.pick < 0) st.pick = i; else { if (st.pick !== i) { const t = st.t[i]; st.t[i] = st.t[st.pick]; st.t[st.pick] = t; } st.pick = -1; auto = true; } break;
    case 'st': st.v = st.v.includes(i) ? st.v.filter(x => x !== i) : st.v.concat(i); auto = true; break;
    case 'cell': st.pick = st.pick === i ? -1 : i; break;
    case 'dig': {
      if (st.pick < 0) { pzFb = 'Pick an empty square first.'; break; }
      const d = +b.dataset.d;
      if (d && pz.type === 'magic' && st.v.includes(d)) { const j = st.v.indexOf(d); if (!pz.grid[j]) st.v[j] = 0; else { pzFb = `${d} is already given.`; break; } }
      st.v[st.pick] = d;
      if (st.v.every(Boolean)) { auto = true; if (!E.check(pz, st)) { pzFb = pz.type === 'magic' ? `Every square is filled, but not every line adds up to ${pz.target}.` : 'Every square is filled, but a number repeats in a row, column or box.'; pzTone = 'bad'; } }
      break;
    }
    case 'hold': st.hold = st.hold.includes(k) ? st.hold.filter(x => x !== k) : st.hold.concat(k); break;
    case 'spin':
      st.spin++; st.spins++;
      st.face = st.face.map((f, r) => (st.hold.includes(r) && f ? f : E.slotFace(pz, r, st.spin)));
      st.hold = st.hold.filter(r => st.face[r] === pz.target);
      spinAnim = true; auto = true;
      if (!E.check(pz, st)) { const n = st.face.filter(f => f === pz.target).length; pzFb = n ? `${plural(n, 'bell')}. Hold ${n > 1 ? 'them' : 'it'} and spin again.` : 'No bells. Spin again.'; }
      break;
    case 'scr':
      if (st.open.includes(i) || st.open.length >= pz.tries) break;
      st.open.push(i); auto = true;
      if (!E.check(pz, st)) { const got = st.open.filter(x => pz.grid[x] === pz.sym).length; if (st.open.length >= pz.tries) { pzFb = `Only ${got} ${pz.sym}${got === 1 ? '' : 's'}. No win on this card.`; pzTone = 'bad'; } else pzFb = `${got} ${pz.sym}${got === 1 ? '' : 's'} so far.`; }
      break;
    case 'pk': st.swap = st.swap.includes(i) ? st.swap.filter(x => x !== i) : st.swap.concat(i); break;
    case 'draw': st.hand = E.pokerDraw(pz, st.swap); st.drawn = true; auto = true; if (!E.check(pz, st)) { pzFb = `That makes ${E.POKER[E.pokerRank(st.hand)]}. Not enough to win.`; pzTone = 'bad'; } break;
    case 'hit': {
      st.hits++;
      const pt = E.bjTotal(pz.player.concat(pz.shoe.slice(0, st.hits)));
      if (pt > 21) { st.over = true; pzFb = `Bust with ${pt}. The dealer wins this hand.`; pzTone = 'bad'; }
      else if (pt === 21) pzFb = '21! Now stand.';
      break;
    }
    case 'stand': {
      st.over = true; auto = true;
      const res = E.bjResult(pz, st.hits);
      if (!res.win) { pzFb = res.push ? `A tie at ${res.pt}: no win.` : `Dealer has ${res.dt}, you have ${res.pt}. The dealer wins.`; pzTone = 'bad'; }
      break;
    }
    case 'again': {
      const f = E.init(pz);
      if (pz.type === 'scratch') { f.cards = st.cards + 1; pzFb = 'A fresh card, the same lucky pictures under it.'; }
      RUN().pz[openStep] = f;
      break;
    }
  }
  if (auto && E.check(pz, RUN().pz[openStep])) return solved(s);
  save(); renderPz(); renderScene();
}
function solved(s) {
  solving = true;
  pzFb = s.puzzle.type === 'bj' ? 'You win the hand!' : s.puzzle.type === 'poker' ? `${E.POKER[E.pokerRank(RUN().pz[s.id].hand)][0].toUpperCase() + E.POKER[E.pokerRank(RUN().pz[s.id].hand)].slice(1)}: you win!` : 'Solved!';
  pzTone = 'good';
  renderPz(); renderScene();
  const run0 = RUN(), room0 = S.room;
  // a restart or a change of room in the pause before this lands must not apply it to the new run
  const go = () => { solving = false; if (RUN() !== run0 || S.room !== room0 || run0.done[s.id]) return; openStep = null; $('panel').hidden = true; doStep(s); };
  if (fast || RM.matches) go(); else setTimeout(go, 750);
}

// ---------- hints ----------
function hint() {
  if (blocked()) return;
  const r = R(), run = RUN();
  const s = openStep ? E.step(r, openStep) : E.nextStep(r, run);
  if (!s) return;
  let level, fresh = true;
  if (run.hint && run.hint.step === s.id) { if (run.hint.level === 1) level = 2; else { level = 2; fresh = false; } }
  else level = 1;
  run.hint = { step: s.id, level };
  if (fresh) { run.hints++; S.stats[r.level].hints++; bump($('vHints')); }
  if (level === 2 && s.kind === 'solve' && ['slide', 'lights', 'jigsaw', 'rings'].includes(s.puzzle.type)) run.assist[s.id] = true;
  save();
  const text = E.hintFor(r, s)[level - 1];
  const keepPz = openStep;
  if (!keepPz) closeCovers();
  $('hintTitle').textContent = `Hint ${level} of 2`;
  $('hintText').textContent = text;
  $('hintSub').textContent = (fresh ? '' : 'Shown again, not counted again. ') + `${plural(run.hints, 'hint')} used in this room.` + (level === 1 ? ' Ask again for the whole answer.' : '');
  $('hintCard').hidden = false;
  render();
  if (keepPz) renderPz();
}

// ---------- escaping ----------
function finish() {
  const r = R(), run = RUN();
  syncClock();
  if (runFrom != null) { run.elapsed += performance.now() - runFrom; runFrom = null; }
  run.elapsed = Math.round(run.elapsed);
  closeCovers();
  S.done[r.id] = (S.done[r.id] || 0) + 1;
  S.stats[r.level].escapes++;
  const b = S.best[r.id];
  run.newBest = !b || run.elapsed < b.ms;
  if (run.newBest) S.best[r.id] = { ms: run.elapsed, hints: run.hints };
  save();
  if (!fast && !RM.matches) { celebrating = true; setTimeout(() => { celebrating = false; render(); }, 1300); }
  render();
  celebrate();
}
function celebrate() {
  if (fast || RM.matches) return;
  const rc = $('sceneBox').getBoundingClientRect(), fx = $('fx');
  const cols = ['--acc', '--acc2', '--gold', '--gold2'].map(v => getComputedStyle(document.documentElement).getPropertyValue(v).trim());
  for (let k = 0; k < 80; k++) {
    const b = document.createElement('i'); b.className = 'bit' + (k % 3 ? '' : ' star');
    b.style.background = cols[k % cols.length];
    b.style.left = rc.left + rc.width / 2 + 'px'; b.style.top = rc.top + rc.height * 0.42 + 'px';
    fx.append(b);
    const ang = Math.random() * Math.PI * 2, sp = 120 + Math.random() * 260, dx = Math.cos(ang) * sp, dy = Math.sin(ang) * sp - 140;
    b.animate([{ transform: 'translate(-50%,-50%) rotate(0) scale(.3)', opacity: 1 },
      { transform: `translate(${dx}px,${dy}px) rotate(${360 + Math.random() * 360}deg) scale(1)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${dx * 1.15}px,${dy + 420}px) rotate(${900 + Math.random() * 360}deg) scale(.8)`, opacity: 0 }],
      { duration: 1500 + Math.random() * 700, easing: 'cubic-bezier(.2,.7,.4,1)', delay: 200 + Math.random() * 250 }).onfinish = () => b.remove();
  }
}
function bump(el) { if (fast || RM.matches) return; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }

// ---------- moving about ----------
function turn(d) {
  if (blocked()) return;
  const r = R(), run = RUN();
  closeCovers();
  run.wall = (run.wall + d + r.walls.length) % r.walls.length;
  save(); render();
  const sc = $('scene');
  if (!fast && !RM.matches) { sc.classList.remove('turnL', 'turnR'); void sc.getBBox; sc.classList.add(d < 0 ? 'turnL' : 'turnR'); setTimeout(() => sc.classList.remove('turnL', 'turnR'), 300); }
}
function goRoom(id) {
  if (!unlocked(id)) return;
  syncClock();
  if (runFrom != null) { RUN().elapsed += performance.now() - runFrom; runFrom = null; }
  closeCovers();
  S.room = id; paused = false;
  if (S.runs[id] && S.runs[id].escaped) S.runs[id] = E.freshRun();
  const r = R(), run = RUN();
  note = run.elapsed || Object.keys(run.done).length ? `Back in ${r.name}: ${E.fmtTime(run.elapsed)} on the clock` : (r.intro ? r.intro : `${r.name}: find the way out`);
  if (run.elapsed) noteTone = '';
  save(); render();
}
function togglePause() {
  if (RUN().escaped || !S.intro) return;
  paused = !paused;
  if (paused) closeCovers();
  syncClock(); render();
}
function closeCovers() {
  for (const id of ['look', 'hintCard', 'notesCard']) $(id).hidden = true;
  if (openStep) { openStep = null; $('panel').hidden = true; }
}

// ---------- menu ----------
function renderMenu() {
  const r = R(), run = RUN();
  $('nowPlaying').innerHTML = `Now: ${esc(r.name)} \u00b7 <span class="nw">${run.escaped ? 'escaped in ' + E.fmtTime(run.elapsed) : E.fmtTime(elapsed()) + ' on the clock'}</span>`;
  $('roomList').innerHTML = E.ORDER.map(lv => {
    const ids = E.LEVELS[lv].rooms, esc2 = ids.filter(id => S.done[id]).length;
    return `<div class="lvlh"><h3>${E.LEVELS[lv].name}</h3><small>${esc2} of ${ids.length} escaped</small></div><div class="rooms">` + ids.map((id, i) => {
      const rm = E.room(id), open = unlocked(id), b = S.best[id], cur = id === S.room, sr = S.runs[id];
      const status = !open ? 'locked' : b ? `best ${E.fmtTime(b.ms)}` : sr && (sr.elapsed > 0 || Object.keys(sr.done).length) && !sr.escaped ? `${E.fmtTime(sr.elapsed)} so far` : 'new';
      return `<button class="rm${S.done[id] ? ' esc' : ''}${cur ? ' cur' : ''}" data-room="${id}" ${open ? '' : 'disabled'}><i>${S.done[id] ? '\u2713' : i + 1}</i><b>${esc(rm.name)}</b><small>${status}</small></button>`;
    }).join('') + '</div>';
  }).join('');
  $('restartNote').textContent = run.escaped ? 'You escaped this room. Pick it above to play it again.' : 'Start this room over: items, clues and puzzles go back to the beginning and the clock to 0:00.';
  $('restart').disabled = run.escaped || (!run.elapsed && !Object.keys(run.done).length);
  $('optTwinkle').setAttribute('aria-checked', String(S.twinkle));
  $('optTwinkleNote').textContent = S.twinkle ? 'On: hidden things you can pick up glint now and then. Easier to spot.' : 'Off: hidden things stay still. You have to look for them.';
  document.querySelectorAll('.themeopt').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.theme === S.theme)));
  let te = 0, tn = 0, th = 0;
  const rows = E.ORDER.map(lv => {
    const ids = E.LEVELS[lv].rooms, e = ids.filter(id => S.done[id]).length, all = e === ids.length;
    te += e; tn += ids.length; th += S.stats[lv].hints;
    return `<tr><td>${E.LEVELS[lv].name}</td><td>${e} / ${ids.length}</td><td>${all && ids.every(id => S.best[id]) ? E.fmtTime(ids.reduce((a, id) => a + S.best[id].ms, 0)) : '\u2014'}</td><td>${S.stats[lv].hints}</td></tr>`;
  });
  $('statsTable').innerHTML = '<tr><th>Level</th><th>Escaped</th><th>Best total</th><th>Hints</th></tr>' + rows.join('') + `<tr class="tot"><td>All</td><td>${te} / ${tn}</td><td></td><td>${th}</td></tr>`;
  $('progNote').textContent = `${te} of ${tn} rooms escaped so far. Resetting locks every room but the first of each level again and clears times, hints and rooms in progress. Your colours stay.`;
}
function buildStatic() {
  $('lvlTable').innerHTML = '<tr><th>Level</th><th>Rooms</th><th>What to expect</th></tr>' + E.ORDER.map(lv => `<tr><td>${E.LEVELS[lv].name}</td><td>${E.LEVELS[lv].rooms.length}</td><td>${E.LEVELS[lv].says}</td></tr>`).join('');
}
const mtabs = [...document.querySelectorAll('.mtab')];
function showTab(id, focus) {
  for (const b of mtabs) { const on = b.dataset.tab === id; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); }
  document.querySelectorAll('.mpanel').forEach(p => { p.hidden = p.id !== 'tab-' + id; });
  $('menu').querySelector('.sheet').scrollTop = 0;
}
mtabs.forEach((b, i) => {
  b.addEventListener('click', () => showTab(b.dataset.tab));
  b.addEventListener('keydown', e => {
    const k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: mtabs.length - 1 }[e.key];
    if (k === undefined) return;
    e.preventDefault(); showTab(mtabs[(k + mtabs.length) % mtabs.length].dataset.tab, true);
  });
});
function confirmBox(base, on, ask) {
  $(base === 'prog' ? 'progReset' : base).hidden = on; $(base + 'Confirm').hidden = !on;
  if (on) $(base + 'Ask').textContent = ask;
}
function applyTheme() {
  document.documentElement.dataset.theme = S.theme;
  document.querySelector('meta[name=theme-color]').content = THEME_BG[S.theme];
}
function openMenu(tab = 'play') {
  closeCovers();
  confirmBox('restart', false); confirmBox('prog', false);
  renderMenu(); showTab(tab); $('menu').showModal(); syncClock();
}

// ---------- wiring ----------
buildStatic();
applyTheme();
$('scene').addEventListener('click', e => {
  const t = e.target.closest('[data-take]'); if (t) return take(t.dataset.take);
  const p = e.target.closest('[data-prop]'); if (p) return tapProp(p.dataset.prop);
});
$('inv').addEventListener('click', e => {
  const b = e.target.closest('[data-item]'); if (!b || blocked()) return;
  const it = R().items[b.dataset.item];
  note = it.text ? `${it.name}: ${it.text}` : `${it.name}. Tap the thing it belongs to.`; noteTone = 'gold';
  render();
});
$('panel').addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled && !dragged) pzAct(b); dragged = false; });
$('panel').addEventListener('keydown', e => { const b = e.target.closest('[data-act]'); if (b && b.tagName !== 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pzAct(b); } });
let drag = null, dragged = false;
$('panel').addEventListener('pointerdown', e => {
  const b = e.target.closest('[data-drag]'); if (!b || solving) return;
  drag = { b, x: e.clientX, y: e.clientY, on: false }; dragged = false;
});
addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.on && Math.hypot(dx, dy) < 8) return;
  if (!drag.on) { drag.on = true; drag.b.classList.add('dragging'); try { drag.b.setPointerCapture(e.pointerId); } catch {} }
  e.preventDefault();
  drag.b.style.transform = `translate(${dx}px,${dy}px) scale(1.06)`;
  const over = document.elementsFromPoint(e.clientX, e.clientY).map(x => x.closest('[data-drag]')).find(x => x && x !== drag.b);
  drag.b.parentNode.querySelectorAll('.over').forEach(x => x !== over && x.classList.remove('over'));
  if (over && over.parentNode === drag.b.parentNode) over.classList.add('over');
}, { passive: false });
const endDrag = e => {
  if (!drag) return;
  const d = drag; drag = null;
  if (!d.on) return;
  dragged = true; setTimeout(() => { dragged = false; }, 0);
  const over = e && document.elementsFromPoint(e.clientX, e.clientY).map(x => x.closest('[data-drag]')).find(x => x && x !== d.b && x.parentNode === d.b.parentNode);
  d.b.style.transform = ''; d.b.classList.remove('dragging');
  if (over) pzAct({ dataset: { act: 'drop', i: d.b.dataset.i, j: over.dataset.i } });
  else renderPz();
};
addEventListener('pointerup', endDrag);
addEventListener('pointercancel', () => endDrag(null));
$('turnL').onclick = () => turn(-1);
$('turnR').onclick = () => turn(1);
$('hintBtn').onclick = hint;
$('hintOk').onclick = () => { $('hintCard').hidden = true; };
$('notesBtn').onclick = () => { if (!blocked() || RUN().escaped) openNotes(); };
$('notesClose').onclick = () => { $('notesCard').hidden = true; };
$('lookClose').onclick = () => { $('look').hidden = true; };
$('roomsBtn').onclick = () => openMenu('play');
$('pauseBtn').onclick = togglePause;
$('resume').onclick = togglePause;
$('introGo').onclick = () => { S.intro = true; const r = R(); if (r.intro && !RUN().elapsed) note = r.intro; save(); render(); syncClock(); };
$('doneNext').onclick = () => { const n = nextRoom(R()); if (n) goRoom(n); };
$('doneRooms').onclick = () => openMenu('play');
$('menuBtn').onclick = () => openMenu('play');
$('menuClose').onclick = () => $('menu').close();
$('menu').addEventListener('close', () => { syncClock(); if (shownNote && !note) [note, noteTone] = shownNote; render(); });
$('menu').addEventListener('click', e => { if (e.target === $('menu')) $('menu').close(); });
$('roomList').addEventListener('click', e => { const b = e.target.closest('[data-room]'); if (b && !b.disabled) { $('menu').close(); goRoom(b.dataset.room); } });
$('restart').onclick = () => { confirmBox('restart', true, `Start ${R().name} again? What you carry, the clues you found and the clock all go back to the start. This can\u2019t be undone.`); $('restartYes').focus(); };
$('restartNo').onclick = () => confirmBox('restart', false);
$('restartYes').onclick = () => { closeCovers(); solving = false; S.runs[S.room] = E.freshRun(); runFrom = null; confirmBox('restart', false); save(); $('menu').close(); note = `${R().name}: started again`; render(); };
$('optTwinkle').onclick = () => { S.twinkle = !S.twinkle; save(); renderMenu(); render(); };
document.querySelectorAll('.themeopt').forEach(b => b.addEventListener('click', () => { S.theme = b.dataset.theme; save(); applyTheme(); renderMenu(); }));
$('progReset').onclick = () => { confirmBox('prog', true, 'Reset all progress? Every escape, best time, hint count and room in progress is cleared. This can\u2019t be undone.'); $('progYes').focus(); };
$('progNo').onclick = () => confirmBox('prog', false);
$('progYes').onclick = () => {
  closeCovers(); solving = false;
  S.runs = {}; S.best = {}; S.done = {}; for (const lv of E.ORDER) S.stats[lv] = blankStats();
  S.room = E.ROOMS[0].id; runFrom = null; paused = false;
  save(); confirmBox('prog', false); renderMenu(); render();
  $('progNote').textContent = 'Progress reset. Every level starts from its first room.';
};
document.addEventListener('pointerup', e => { const b = e.target.closest && e.target.closest('button'); if (b && e.pointerType !== '') setTimeout(() => b.blur(), 0); });
addEventListener('keydown', e => {
  if (menuOpen() || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key, lk = k.toLowerCase();
  if (k === 'Escape') { if (!$('hintCard').hidden) $('hintCard').hidden = true; else if (openStep) closePz(); else closeCovers(); return; }
  if (openStep) { if (lk === 'h') { e.preventDefault(); hint(); } return; }
  if (k === 'ArrowLeft') { e.preventDefault(); return turn(-1); }
  if (k === 'ArrowRight') { e.preventDefault(); return turn(1); }
  if (lk === 'h') { e.preventDefault(); return hint(); }
  if (lk === 'n') { e.preventDefault(); return openNotes(); }
  if (lk === 'p') { e.preventDefault(); return togglePause(); }
  if (lk === 'r') { e.preventDefault(); return openMenu('play'); }
});
new ResizeObserver(fitAll).observe($('app'));

if (!note) {
  const r = R(), run = RUN();
  if (run.escaped) note = '';
  else if (run.elapsed || Object.keys(run.done).length) note = `Room restored: ${r.name}, ${E.fmtTime(run.elapsed)} on the clock`;
  else if (S.intro) note = r.intro || `${r.name}: find the way out`;
}
render();
document.fonts?.ready.then(fitAll);

if (TEST) window.__ll = {
  get S() { return S; }, E, A, save, elapsed,
  get room() { return R(); }, get run() { return RUN(); }, get openStep() { return openStep; }, get paused() { return paused; },
  // fast: no motion and no waiting, so a test never waits on the clock
  set fast(v) { fast = v; document.documentElement.classList.toggle('fast', !!v); },
  go: goRoom, propState,
};
try { if ('serviceWorker' in navigator && !TEST && (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname))) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch {}
})();

showVersion(document.getElementById('ver'));
