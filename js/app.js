// Lilac Lantern 18: the screen. Main screen (kinds of escape), level select, and play: the picture, turning,
// close-ups, the shelf of things you carry, the torch beam, locks, hints, the clock, saving and the Menu.
(() => {
const TEST = new URLSearchParams(location.search).has('test');
const E = Engine, KEY = 'lilacLantern18';
const $ = id => document.getElementById(id);
const NS = 'http://www.w3.org/2000/svg';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let fast = false;
const still = () => fast || reduced.matches;
const wait = ms => (fast ? Promise.resolve() : new Promise(r => setTimeout(r, ms)));
$('defsIn').innerHTML = Art.DEFS;

// ---------- saved state ----------
const blank = () => ({ v: 2, sound: true, glint: true, screen: 'home', type: 'rooms', cur: null, runs: {}, best: {}, esc: {}, hints: {} });
let S;
function load() {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!o || o.v !== 2) return blank();   // the old eighteen-room game's saves are not carried over
    const s = { ...blank(), ...o };
    for (const id of Object.keys(s.runs)) if (!E.level(id)) delete s.runs[id];
    if (s.cur && !E.level(s.cur)) { s.cur = null; s.screen = 'home'; }
    if (!E.TYPES[s.type]) s.type = 'rooms';
    if (s.screen === 'play' && !s.cur) s.screen = 'home';
    for (const [id, r] of Object.entries(s.runs)) {
      const L = E.level(id);
      if (!r || typeof r !== 'object' || !Array.isArray(r.items) || !L.views[r.view]) s.runs[id] = E.freshRun(L);
    }
    return s;
  } catch { return blank(); }
}
S = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

const LV = () => E.level(S.cur);
const RUN = () => (S.runs[S.cur] ||= E.freshRun(LV()));
const unlocked = L => L.n === 1 || !!S.esc[E.levelsOf(L.type).find(x => x.n === L.n - 1)?.id];

// ---------- sound: a few made-up tones, nothing downloaded ----------
let actx = null;
function tone(freqs, { dur = .12, type = 'sine', vol = .12, gap = .07, noise = false } = {}) {
  if (!S.sound || TEST) return;
  try {
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    const t0 = actx.currentTime;
    freqs.forEach((fq, i) => {
      const g = actx.createGain(), t = t0 + i * gap;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      let src;
      if (noise) { const b = actx.createBuffer(1, actx.sampleRate * dur, actx.sampleRate), d = b.getChannelData(0); for (let k = 0; k < d.length; k++) d[k] = (Math.random() * 2 - 1) * (1 - k / d.length); src = actx.createBufferSource(); src.buffer = b; const fl = actx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = fq; src.connect(fl); fl.connect(g); }
      else { src = actx.createOscillator(); src.type = type; src.frequency.value = fq; src.connect(g); }
      g.connect(actx.destination); src.start(t); src.stop(t + dur + .02);
    });
  } catch {}
}
const SND = {
  tap: () => tone([520], { dur: .05, vol: .05, type: 'triangle' }),
  take: () => tone([660, 990], { dur: .14, vol: .1, type: 'triangle' }),
  open: () => tone([900], { dur: .28, vol: .12, noise: true }),
  wrong: () => tone([150, 120], { dur: .16, vol: .1, type: 'square', gap: .1 }),
  click: () => tone([1400], { dur: .04, vol: .08, type: 'square' }),
  solve: () => tone([523, 659, 784, 1047], { dur: .22, vol: .1, type: 'triangle' }),
  win: () => tone([392, 523, 659, 784, 1047, 1319], { dur: .35, vol: .1, type: 'triangle', gap: .09 }),
  tick: () => tone([1200], { dur: .03, vol: .04, type: 'square' }),
  tune: () => tone([784, 659, 698, 587, 523, 659, 784], { dur: .3, vol: .07, type: 'sine', gap: .16 }),
};

// ---------- small helpers ----------
let capT = 0;
function cap(t, ms = 2600) {
  const c = $('cap'); if (!t) return;
  c.textContent = t; c.classList.add('on'); clearTimeout(capT); capT = setTimeout(() => c.classList.remove('on'), ms);
}
function shake() { const v = $('view'); v.classList.remove('shake'); void v.offsetWidth; v.classList.add('shake'); }
const lockIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>';

// ---------- a scene picture: the view, darkness with the torch beam cut out, glints, and the spots to tap ----------
// for a thumbnail the beam sits still where it shows the most (dark levels would be black otherwise)
function sceneMarkup(L, run, view, { thumb = false, tid = '' } = {}) {
  const dark = E.isDark(L, run, view);
  const beamOn = !thumb && dark && hasBeam(L, run);
  const step = L.steps.find(s => s.kind === 'solve' && s.view === view);
  const pz = step ? E.pzState(L, run, step) : null;
  let s = Scenes.view(L, view, { run, beam: beamOn, thumb, pz });
  if (beamOn) s = `<defs><mask id="mReveal"><rect width="360" height="480" fill="#000"/><circle id="bIn" cx="${beam.x}" cy="${beam.y}" r="64" fill="url(#gBeamIn)"/></mask></defs>` + s;
  if (dark) {
    const [bx, by, br] = thumb ? (L.thumbBeam || [180, 200, 90]) : beamOn ? [beam.x, beam.y, 64] : [-200, -200, 0];
    const mid = thumb ? 'mDarkT' + tid : 'mDark';
    s += `<defs><mask id="${mid}"><rect width="360" height="480" fill="#fff"/><circle ${thumb ? '' : 'id="bHole"'} cx="${bx}" cy="${by}" r="${br}" fill="url(#gBeamHole)"/></mask></defs>`
      + `<rect width="360" height="480" fill="#030208" opacity=".95" mask="url(#${mid})" pointer-events="none"/>`
      + `<circle ${thumb ? '' : 'id="bWarm"'} cx="${bx}" cy="${by}" r="${br * 1.3}" fill="url(#gGlowBeam)" style="mix-blend-mode:screen" pointer-events="none"/>`;
  }
  if (thumb) return s;
  // glints on things still to be found, now and then
  if (S.glint && !dark) for (const sp of E.spotsIn(L, run, view)) {
    if (!sp.glint) continue;
    const st = L.steps.find(x => x.spot === sp.id && x.kind === 'take');
    if (!st || run.done[st.id]) continue;
    const [gx, gy] = sp.glint, delay = ((gx * 7 + gy * 3) % 40) / 10;
    s += `<path class="glint" style="animation-delay:${delay}s" d="M${gx} ${gy - 7}l1.6 5.4 5.4 1.6-5.4 1.6-1.6 5.4-1.6-5.4-5.4-1.6 5.4-1.6z" fill="#fff8e0"/>`;
  }
  // the spots: biggest first, so a small thing on a big one stays tappable
  const spots = E.spotsIn(L, run, view).map(sp => [sp, E.spotHit(L, run, sp)]).sort((a, b) => b[1][2] * b[1][3] - a[1][2] * a[1][3]);
  for (const [sp, [x, y, w, h]] of spots) s += `<rect class="hit" data-spot="${sp.id}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>`;
  return s;
}
function thumbSvg(L, tid) {
  const run = E.freshRun(L);
  return `<svg viewBox="0 0 360 480" aria-hidden="true">${sceneMarkup(L, run, L.walls[0], { thumb: true, tid })}</svg>`;
}

// ---------- screens ----------
function show(screen) {
  S.screen = screen;
  for (const id of ['home', 'levels', 'play']) $(id).hidden = id !== screen;
  $('backBtn').classList.toggle('gone', screen === 'home');
  if (screen !== 'play') stopClock();
  save();
}
function goHome() {
  show('home');
  $('tTitle').textContent = 'LILAC LANTERN'; $('tSub').textContent = 'Escape games';
  $('types').innerHTML = E.TYPE_ORDER.map(t => {
    const ls = E.levelsOf(t), got = ls.filter(L => S.esc[L.id]).length;
    return `<button class="tcard" data-type="${t}"><div class="thumb">${thumbSvg(ls[0], t)}</div><div><b>${E.TYPES[t].name}</b><span>${E.TYPES[t].says}</span><em>${got} of ${ls.length} escaped</em></div></button>`;
  }).join('');
}
function goLevels(type) {
  S.type = type; show('levels');
  const ls = E.levelsOf(type);
  $('tTitle').textContent = E.TYPES[type].name.toUpperCase(); $('tSub').textContent = `${ls.length} ${ls.length === 1 ? 'level' : 'levels'}`;
  $('lvLead').textContent = E.TYPES[type].says + '.';
  $('lvGrid').innerHTML = ls.map(L => {
    const open = unlocked(L), b = S.best[L.id];
    const line = !open ? 'Escape the one before' : b ? `Best ${E.fmtTime(b.t)}, ${b.h ? b.h + (b.h === 1 ? ' hint' : ' hints') : 'no hints'}` : S.runs[L.id] && !S.runs[L.id].escaped ? 'In progress' : 'Not escaped yet';
    return `<button class="ltile" data-level="${L.id}" ${open ? '' : 'disabled'}><div class="thumb"><span class="num">${L.n}</span>${open ? '' : `<span class="lockd">${lockIcon}</span>`}${thumbSvg(L, L.id)}</div><b>${L.name}</b><small>${line}</small></button>`;
  }).join('');
  $('lvFoot').textContent = ls.length < 6 ? `${ls.length} of 6 planned levels are built so far.` : '';
}
function goPlay(id) {
  S.cur = id; const L = LV();
  if (S.runs[id] && S.runs[id].escaped) S.runs[id] = E.freshRun(L);
  const run = RUN();
  show('play');
  $('tTitle').textContent = L.name.toUpperCase();
  beam = { x: 200, y: 200 };
  drawAll();
  if (!run.elapsed && !Object.keys(run.done).length) cap(L.type === 'dark' ? 'Dark. Move the torch to look around' : L.type === 'boxes' ? 'Turn the box. Tap what looks interesting' : 'Tap what looks interesting', 3200);
  startClock();
}

// ---------- playing ----------
let beam = { x: 200, y: 200 };
// a working torch you carry lights the dark, whatever you hold in your hand
const hasBeam = (L, run) => !!L.beam && run.items.includes(L.beam);
const isWall = v => LV().walls.includes(v);
function drawScene() {
  const L = LV(), run = RUN();
  $('scene').innerHTML = sceneMarkup(L, run, run.view);
  $('scene').setAttribute('aria-label', L.views[run.view].name);
  $('zoomOut').hidden = isWall(run.view);
  const wi = L.walls.indexOf(run.view), wall = E.route(L, run.view).wall;
  $('turnL').disabled = $('turnR').disabled = wi < 0;
  $('viewName').textContent = L.views[run.view].name;
  $('dots').innerHTML = L.walls.map(w => `<i class="${w === wall ? 'on' : ''}"></i>`).join('');
}
function drawShelf(pop) {
  const L = LV(), run = RUN();
  let h = '';
  for (let i = 0; i < 6; i++) {
    const it = run.items[i];
    h += it ? `<button class="slot${run.held === it ? ' held' : ''}${it === pop ? ' pop' : ''}" data-item="${it}" aria-pressed="${run.held === it}" aria-label="${L.items[it].name}${run.held === it ? ', held' : ''}">${Art.icon(it)}</button>` : '<div class="slot" aria-hidden="true"></div>';
  }
  $('inv').innerHTML = h;
}
function drawTop() {
  const L = LV(), run = RUN();
  $('tSub').textContent = `${E.TYPES[L.type].name} \u00b7 Level ${L.n}`;
  $('clock').textContent = E.fmtTime(run.elapsed);
  $('hintN').textContent = run.hintsUsed;
}
function drawAll(pop) { drawScene(); drawShelf(pop); drawTop(); }

// an animation that never holds the game up: a background tab may slow it to a crawl
const anim = (el, kf, o) => Promise.race([el.animate(kf, o).finished.catch(() => {}), new Promise(r => setTimeout(r, o.duration + 120))]);
async function moveTo(view, dir, from) {
  const run = RUN(), sc = $('scene');
  $('cap').classList.remove('on');
  if (still()) { run.view = view; drawScene(); save(); return; }
  if (dir === 'in' || dir === 'out') {
    const [x, y] = from || [180, 240], o = `${x / 3.6}% ${y / 4.8}%`;
    sc.style.transformOrigin = o;
    await anim(sc, dir === 'in' ? [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(2.2)', opacity: 0 }] : [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.7)', opacity: 0 }], { duration: 260, easing: 'cubic-bezier(.5,0,.8,.4)' });
    run.view = view; drawScene(); save();
    await anim(sc, dir === 'in' ? [{ transform: 'scale(.8)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }] : [{ transform: 'scale(1.3)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.6,.4,1)' });
  } else {
    const d = dir === 'right' ? -1 : 1;
    await anim(sc, [{ transform: 'translateX(0)', opacity: 1 }, { transform: `translateX(${d * 30}%)`, opacity: 0 }], { duration: 180, easing: 'ease-in' });
    run.view = view; drawScene(); save();
    await anim(sc, [{ transform: `translateX(${-d * 30}%)`, opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], { duration: 220, easing: 'ease-out' });
  }
}
let busy = false;
async function turn(d) {
  const L = LV(), run = RUN(), i = L.walls.indexOf(run.view);
  if (i < 0 || busy || paused) return;
  busy = true; SND.tap();
  await moveTo(L.walls[(i + d + L.walls.length) % L.walls.length], d > 0 ? 'right' : 'left');
  busy = false;
}
async function zoomOut() {
  const L = LV(), run = RUN(), up = L.views[run.view].up;
  if (!up || busy) return;
  busy = true; SND.tap();
  await moveTo(up, 'out');
  busy = false;
}

// the beam covers a spot if its centre is near enough
function beamCovers(L, run, sp) {
  const [x, y, w, h] = E.spotHit(L, run, sp);
  const cx = Math.max(x, Math.min(beam.x, x + w)), cy = Math.max(y, Math.min(beam.y, y + h));
  return Math.hypot(cx - beam.x, cy - beam.y) < 46;
}
async function tapSpot(id) {
  const L = LV(), run = RUN(), sp = E.spot(L, id);
  if (busy || paused || run.escaped) return;
  const dark = E.isDark(L, run, sp.view);
  const lit = !dark || (hasBeam(L, run) && beamCovers(L, run, sp));
  const r = E.tap(L, run, id, { lit });
  const [x, y, w, h] = E.spotHit(L, run, sp), mid = [x + w / 2, y + h / 2];
  switch (r.kind) {
    case 'go': busy = true; SND.tap(); await moveTo(r.go, 'in', mid); busy = false; return;
    case 'take': SND.take(); drawAll(r.step.item); cap(r.text); break;
    case 'open': SND.open(); if (r.step.id === 'wind') SND.tune(); drawAll(); cap(r.text); break;
    case 'use': SND.open(); drawAll(); cap(r.text); break;
    case 'toggle': SND.click(); drawAll(); cap(r.text, 1400); break;
    case 'escape': SND.open(); drawAll(); cap(r.text); escaped(); break;
    case 'wrong': SND.wrong(); shake(); cap(r.text); break;
    case 'locked': SND.wrong(); cap(r.text); break;
    case 'none': if (dark) cap('Too dark to see', 1600); break;
    default: SND.tap(); cap(r.text);
  }
  save();
}
// a press on a lock in a close-up
async function pressLock(key) {
  const L = LV(), run = RUN(), s = L.steps.find(x => x.kind === 'solve' && x.view === run.view);
  if (!s || busy || paused || run.done[s.id]) return;
  const r = E.press(L, run, s.id, s.pz.type === 'dial' ? +key : key);
  SND.click();
  drawScene();
  if (r.wrong) { SND.wrong(); shake(); cap(s.pz.type === 'keypad' ? 'Wrong code' : 'Wrong order. From the start', 1800); }
  if (r.solved) { SND.solve(); cap(r.text); save(); busy = true; await wait(700); busy = false; if (RUN().view === s.view) await zoomOut(); drawAll(); }
  save();
}
// a tap on the shelf: hold it; tap it again to look; tap another to put them together
function tapItem(it) {
  const L = LV(), run = RUN();
  if (paused) return;
  if (run.held && run.held !== it) {
    const r = E.combine(L, run, run.held, it);
    // no match: you simply hold the other thing instead
    if (r.ok) { SND.solve(); drawAll(r.step.make); cap(r.text); }
    else { SND.tap(); run.held = it; drawAll(); }
    save(); return;
  }
  if (run.held === it) { openInspect(it); return; }
  run.held = it; SND.tap(); drawAll(); save();
}
function openInspect(it) {
  const L = LV();
  $('iTitle').textContent = L.items[it].name;
  $('iPic').innerHTML = Art.icon(it);
  $('inspect').hidden = false; $('iKeep').focus();
}
$('iDrop').onclick = () => { RUN().held = null; $('inspect').hidden = true; drawAll(); save(); };
$('iKeep').onclick = () => { $('inspect').hidden = true; };
$('inspect').onclick = e => { if (e.target.id === 'inspect') $('inspect').hidden = true; };

// the torch beam follows the pointer (a little above a finger, so the finger doesn't hide it)
let beamT = 0;
function moveBeam(e) {
  const L = LV(), run = RUN();
  if (!hasBeam(L, run) || !E.isDark(L, run, run.view)) return;
  const r = $('scene').getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width * 360, y = (e.clientY - r.top) / r.height * 480 - (e.pointerType === 'touch' ? 50 : 0);
  setBeam(x, y);
}
function setBeam(x, y) {
  beam = { x: Math.max(0, Math.min(360, x)), y: Math.max(0, Math.min(480, y)) };
  for (const id of ['bHole', 'bIn', 'bWarm']) { const c = $(id); if (c) { c.setAttribute('cx', beam.x); c.setAttribute('cy', beam.y); } }
  // marks that only show in the beam are found by holding the light on them
  const L = LV(), run = RUN();
  clearTimeout(beamT);
  const s = L.steps.find(x => x.beam && !run.done[x.id] && E.spot(L, x.spot).view === run.view && E.ready(L, run, x) && beamCovers(L, run, E.spot(L, x.spot)));
  if (s) beamT = setTimeout(() => { if (hasBeam(L, RUN())) tapSpot(s.spot); }, fast ? 0 : 650);
}
$('scene').addEventListener('pointermove', moveBeam);
$('scene').addEventListener('pointerdown', moveBeam);
$('scene').addEventListener('click', e => {
  const k = e.target.closest('[data-pz]'); if (k) { pressLock(k.dataset.pz); return; }
  const sp = e.target.closest('[data-spot]'); if (sp) tapSpot(sp.dataset.spot);
});
$('inv').addEventListener('click', e => { const b = e.target.closest('[data-item]'); if (b) tapItem(b.dataset.item); });
$('turnL').onclick = () => turn(-1);
$('turnR').onclick = () => turn(1);
$('zoomOut').onclick = zoomOut;

// ---------- hints ----------
function drawHints() {
  const L = LV(), run = RUN(), h = E.hint(L, run);
  if (!h) { $('tiers').innerHTML = ''; $('hNote').textContent = 'Nothing left to find.'; return; }
  $('tiers').innerHTML = ['Nudge', 'Where', 'Answer'].map((name, i) => {
    if (i < h.shown) return `<div class="tier"><i>${i + 1}</i><p>${h.texts[i]}</p></div>`;
    if (i === h.shown) return `<div class="tier"><i>${i + 1}</i><button id="hShow">Show ${name.toLowerCase()}</button></div>`;
    return `<div class="tier off"><i>${i + 1}</i><p class="lbl">${name}</p></div>`;
  }).join('');
  $('hNote').textContent = `Hints opened in this level: ${run.hintsUsed}`;
  const b = $('hShow');
  if (b) b.onclick = () => { E.revealHint(L, run); S.hints[L.id] = (S.hints[L.id] || 0) + 1; drawHints(); drawTop(); save(); $('hShow')?.focus(); };
}
function openHints() { if (S.screen !== 'play' || RUN().escaped) return; drawHints(); $('hints').hidden = false; stopClock(); ($('hShow') || $('hintOk')).focus(); }
function closeHints() { $('hints').hidden = true; startClock(); }
$('hintBtn').onclick = openHints;
$('hintOk').onclick = closeHints;
$('hints').onclick = e => { if (e.target.id === 'hints') closeHints(); };

// ---------- the clock: runs only while the level is on screen and being played ----------
let tick = 0, paused = false;
const clockShouldRun = () => S.screen === 'play' && !paused && !RUN().escaped && !document.hidden && !$('menu').open && $('hints').hidden;
function startClock() {
  stopClock();
  if (!clockShouldRun()) return;
  tick = setInterval(() => { if (!clockShouldRun()) return stopClock(); RUN().elapsed++; $('clock').textContent = E.fmtTime(RUN().elapsed); if (RUN().elapsed % 5 === 0) save(); }, 1000);
}
function stopClock() { clearInterval(tick); tick = 0; }
function setPause(p) { paused = p; $('pauseCover').hidden = !p; if (p) { stopClock(); save(); $('resume').focus(); } else startClock(); }
$('pauseBtn').onclick = () => setPause(true);
$('resume').onclick = () => setPause(false);
document.addEventListener('visibilitychange', () => { if (document.hidden) { stopClock(); save(); } else startClock(); });

// ---------- escaped ----------
function escaped() {
  const L = LV(), run = RUN();
  stopClock();
  S.esc[L.id] = (S.esc[L.id] || 0) + 1;
  const b = S.best[L.id], isBest = !b || run.elapsed < b.t;
  if (isBest) S.best[L.id] = { t: run.elapsed, h: run.hintsUsed };
  save();
  const nx = E.nextLevel(L);
  setTimeout(() => celebrate(L, run, b, isBest).then(() => {
    $('dTitle').textContent = 'Escaped!';
    $('dLine').textContent = `${E.fmtTime(run.elapsed)} \u00b7 ${run.hintsUsed === 0 ? 'no hints' : run.hintsUsed === 1 ? '1 hint' : run.hintsUsed + ' hints'}`;
    $('dBest').hidden = !(isBest && b);
    $('dNext').textContent = nx ? 'Next level' : 'Other kinds';
    $('rays').innerHTML = [...Array(12)].map((_, i) => `<path d="M50 50L${50 + 60 * Math.cos(i * Math.PI / 6 - .1)} ${50 + 60 * Math.sin(i * Math.PI / 6 - .1)}L${50 + 60 * Math.cos(i * Math.PI / 6 + .1)} ${50 + 60 * Math.sin(i * Math.PI / 6 + .1)}Z" fill="#ffe39a" opacity=".35"/>`).join('');
    $('done').hidden = false; $('dNext').focus();
  }), fast ? 0 : 700);
}

// ---------- the escape celebration ----------
// Full screen: rays in the colour of the kind, gold keys falling, the title on one line, the time counting up,
// then hints and best time. A tap while the time counts speeds it up (never skips it); once it has shown for a
// moment, a tap closes it and the card with the way on takes over.
const CEL_COL = { rooms: '#c9a0ff', boxes: '#ffc83a', dark: '#7ad8ff' };
const CEL_ART = '<svg viewBox="0 0 100 100"><defs><linearGradient id="celK" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6c0"/><stop offset=".5" stop-color="#f2c14a"/><stop offset="1" stop-color="#a8680e"/></linearGradient></defs>'
  + '<g transform="rotate(-35 50 50)"><circle cx="30" cy="50" r="17" fill="none" stroke="url(#celK)" stroke-width="9"/><rect x="45" y="45" width="44" height="10" rx="3" fill="url(#celK)"/><rect x="72" y="53" width="7" height="13" rx="1.5" fill="url(#celK)"/><rect x="82" y="53" width="6" height="10" rx="1.5" fill="url(#celK)"/><circle cx="30" cy="50" r="17" fill="none" stroke="#7a4a08" stroke-width="1.5" opacity=".5"/></g></svg>';
function fitOne(el) {   // one line, smaller if it must: never a word left alone below
  el.style.fontSize = '';
  let fs = parseFloat(getComputedStyle(el).fontSize), k = 0;
  while (el.scrollWidth > el.clientWidth + .5 && fs > 10 && k++ < 80) { fs -= .5; el.style.fontSize = fs + 'px'; }
}
function celebrate(L, run, before, isBest) {
  return new Promise(resolve => {
    const el = $('cel'), t = run.elapsed, calm = still();
    el.style.setProperty('--rc', CEL_COL[L.type] || '#ffc83a');
    el.querySelector('.cart').innerHTML = CEL_ART;
    $('celPlace').textContent = `${L.name} \u00b7 level ${L.n}`;
    const hints = run.hintsUsed === 0 ? 'No hints used' : run.hintsUsed === 1 ? '1 hint used' : run.hintsUsed + ' hints used';
    const best = !before ? ['First escape', ''] : isBest ? [`New best time, was ${E.fmtTime(before.t)}`, 'new'] : [`Best ${E.fmtTime(before.t)}`, ''];
    $('celSub').replaceChildren(...[[hints, ''], best].map(([txt, cls]) => Object.assign(document.createElement('span'), { textContent: txt, className: cls })));
    el.hidden = false; el.classList.remove('in', 'pulse'); void el.offsetWidth; el.classList.add('in');
    fitOne($('celTitle')); fitOne($('celPlace'));
    SND.win();
    // gold keys falling behind the words
    const cv = el.querySelector('canvas'), ctx = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
    const W = cv.width = innerWidth * dpr, H = cv.height = innerHeight * dpr, area = Math.min(1, innerWidth * innerHeight / (1100 * 800));
    const N = fast ? 0 : calm ? 12 : Math.round(60 * (.4 + .6 * area));
    const keys = Array.from({ length: N }, () => ({ x: Math.random() * W, y: calm ? Math.random() * H : -Math.random() * H * 1.2, vx: (Math.random() - .5) * 1.6 * dpr, vy: (1.5 + Math.random() * 3) * dpr, s: (7 + Math.random() * 6) * dpr, a: Math.random() * 6.28, va: (Math.random() - .5) * .12 }));
    let alive = true;
    const drawKey = k => {
      ctx.save(); ctx.translate(k.x, k.y); ctx.rotate(k.a);
      const g = ctx.createLinearGradient(-k.s, -k.s, k.s, k.s); g.addColorStop(0, '#fff6c0'); g.addColorStop(.5, '#f2c14a'); g.addColorStop(1, '#a8680e');
      ctx.strokeStyle = g; ctx.fillStyle = g; ctx.lineWidth = k.s * .45;
      ctx.beginPath(); ctx.arc(-k.s * 1.1, 0, k.s * .7, 0, 6.283); ctx.stroke();
      ctx.fillRect(-k.s * .4, -k.s * .22, k.s * 2.2, k.s * .44); ctx.fillRect(k.s * 1.2, k.s * .1, k.s * .35, k.s * .6); ctx.fillRect(k.s * 1.65, k.s * .1, k.s * .3, k.s * .45);
      ctx.restore();
    };
    const draw = () => {
      if (!alive) return;
      ctx.clearRect(0, 0, W, H);
      for (const k of keys) {
        if (!calm) { k.vy += .05 * dpr; k.x += k.vx; k.y += k.vy; k.a += k.va; if (k.y - k.s * 3 > H) { k.y = -k.s * 3; k.vy = (1.5 + Math.random() * 2.5) * dpr; k.x = Math.random() * W; } }
        drawKey(k);
      }
      if (!calm) requestAnimationFrame(draw);
    };
    if (N) draw(); else ctx.clearRect(0, 0, W, H);
    // the time counts up to the escape time, ticking, then holds
    const tEl = $('celTime');
    let counting = !calm && t > 0, pos = 0, rate = 1 / Math.min(2600, 900 + t * 8), last = 0, lastTick = 0, shownAt = 0;
    const show = v => { tEl.textContent = E.fmtTime(v); };
    const done = () => { counting = false; show(t); shownAt = performance.now(); el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse'); };
    const step = now => {
      if (!counting || !alive) return;
      pos = Math.min(1, pos + (now - last) * rate); last = now;
      show(Math.floor(t * (1 - Math.pow(1 - pos, 3))));
      if (now - lastTick > 90) { SND.tick(); lastTick = now; }
      if (pos < 1) requestAnimationFrame(step); else done();
    };
    if (counting) { show(0); setTimeout(() => { last = performance.now(); requestAnimationFrame(step); }, 450); } else done();
    const tap = () => {
      if (counting) { rate = Math.max(rate, (1 - pos) / 600); return; }
      if (!fast && performance.now() - shownAt < 700) return;   // the time stays up a moment before a tap can close it
      alive = false; el.hidden = true; el.onclick = null; removeEventListener('keydown', key, true); resolve();
    };
    const key = e => { if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') { e.preventDefault(); e.stopImmediatePropagation(); tap(); } };
    el.onclick = tap; addEventListener('keydown', key, true);
  });
}
$('dLevels').onclick = () => { $('done').hidden = true; goLevels(LV().type); };
$('dNext').onclick = () => { const nx = E.nextLevel(LV()); $('done').hidden = true; if (nx) goPlay(nx.id); else goHome(); };

// ---------- header and lists ----------
$('backBtn').onclick = back;
function back() {
  if (!$('done').hidden || !$('cel').hidden) return;
  if (S.screen === 'play') { if (!isWall(RUN().view)) return zoomOut(); setPause(false); save(); goLevels(LV().type); }
  else if (S.screen === 'levels') goHome();
}
$('types').addEventListener('click', e => { const b = e.target.closest('[data-type]'); if (b) { SND.tap(); goLevels(b.dataset.type); } });
$('lvGrid').addEventListener('click', e => { const b = e.target.closest('[data-level]'); if (b && !b.disabled) { SND.tap(); goPlay(b.dataset.level); } });

// ---------- menu ----------
function openMenu(tab = 'play') {
  stopClock();
  $('levelPart').hidden = S.screen !== 'play';
  if (S.screen === 'play') { const L = LV(), run = RUN(); $('restartNote').textContent = `${L.name}: ${E.fmtTime(run.elapsed)} on the clock, ${Object.keys(run.done).length} of ${L.steps.length} steps done.`; }
  $('restartConfirm').hidden = true; $('restart').hidden = false; $('progConfirm').hidden = true; $('progReset').hidden = false;
  $('optSound').setAttribute('aria-checked', S.sound); $('optGlint').setAttribute('aria-checked', S.glint);
  drawStats();
  const n = Object.keys(S.esc).length;
  $('progNote').textContent = `${n} of ${E.LEVELS.length} levels escaped. Resetting clears every level, time and hint count; settings stay.`;
  selTab(tab);
  $('menu').showModal();
}
function selTab(tab) {
  for (const b of document.querySelectorAll('.mtab')) { const on = b.dataset.tab === tab; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; }
  for (const p of document.querySelectorAll('.mpanel')) p.hidden = p.id !== 'tab-' + tab;
}
function drawStats() {
  let h = '<tr><th>Level</th><th>Escaped</th><th>Best</th><th>Hints</th></tr>';
  for (const t of E.TYPE_ORDER) for (const L of E.levelsOf(t)) {
    const b = S.best[L.id];
    h += `<tr><td>${E.TYPES[t].name} ${L.n}: ${L.name}</td><td>${S.esc[L.id] ? S.esc[L.id] + '\u00d7' : '\u2013'}</td><td>${b ? E.fmtTime(b.t) : '\u2013'}</td><td>${S.hints[L.id] || 0}</td></tr>`;
  }
  $('statsTable').innerHTML = h;
}
$('menuBtn').onclick = () => openMenu();
$('menuClose').onclick = () => $('menu').close();
$('menu').addEventListener('close', () => { startClock(); if (S.screen === 'play') drawAll(); });
$('menu').addEventListener('click', e => { if (e.target.id === 'menu') $('menu').close(); });
document.querySelector('.mtabs').addEventListener('click', e => { const b = e.target.closest('.mtab'); if (b) selTab(b.dataset.tab); });
$('optSound').onclick = () => { S.sound = !S.sound; $('optSound').setAttribute('aria-checked', S.sound); save(); };
$('optGlint').onclick = () => { S.glint = !S.glint; $('optGlint').setAttribute('aria-checked', S.glint); save(); };
$('restart').onclick = () => { $('restart').hidden = true; $('restartConfirm').hidden = false; $('restartAsk').textContent = `Start ${LV().name} again? What you found and the clock go back to the start.`; $('restartNo').focus(); };
$('restartNo').onclick = () => { $('restartConfirm').hidden = true; $('restart').hidden = false; };
$('restartYes').onclick = () => { S.runs[S.cur] = E.freshRun(LV()); save(); $('menu').close(); goPlay(S.cur); };
$('progReset').onclick = () => { $('progReset').hidden = true; $('progConfirm').hidden = false; $('progAsk').textContent = 'Reset all progress? Every level locks again and all times and counts are cleared.'; $('progNo').focus(); };
$('progNo').onclick = () => { $('progConfirm').hidden = true; $('progReset').hidden = false; };
$('progYes').onclick = () => { const k = { sound: S.sound, glint: S.glint }; S = { ...blank(), ...k }; save(); $('menu').close(); goHome(); };

// ---------- keys ----------
document.addEventListener('keydown', e => {
  if ($('menu').open || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key, lk = k.toLowerCase();
  if (k === 'Escape') {
    if (!$('hints').hidden) { e.preventDefault(); return closeHints(); }
    if (!$('inspect').hidden) { e.preventDefault(); $('inspect').hidden = true; return; }
    if (paused) { e.preventDefault(); return setPause(false); }
    e.preventDefault(); return back();
  }
  if (S.screen !== 'play' || !$('hints').hidden || !$('inspect').hidden || !$('done').hidden) return;
  if (k === 'ArrowLeft') { e.preventDefault(); return turn(-1); }
  if (k === 'ArrowRight') { e.preventDefault(); return turn(1); }
  if (lk === 'h') { e.preventDefault(); return openHints(); }
  if (lk === 'p') { e.preventDefault(); return setPause(!paused); }
});

// ---------- start where the player left off ----------
if (S.screen === 'play' && S.cur) { goPlay(S.cur); const run = RUN(); if (run.elapsed || Object.keys(run.done).length) cap(`Carrying on: ${E.fmtTime(run.elapsed)} on the clock`, 2600); }
else if (S.screen === 'levels') goLevels(S.type);
else goHome();

if (TEST) window.__ll = {
  get S() { return S; }, E, save, load,
  get L() { return LV(); }, get run() { return RUN(); }, get paused() { return paused; }, get beam() { return beam; },
  set fast(v) { fast = !!v; document.documentElement.classList.toggle('fast', fast); },
  setBeam, goHome, goLevels, goPlay,
};
try { if ('serviceWorker' in navigator && !TEST && (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname))) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch {}
})();

showVersion(document.getElementById('ver'));
