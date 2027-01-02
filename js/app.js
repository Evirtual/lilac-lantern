// Lilac Lantern: the screen. The main screen (a doorway for each kind of escape), the lantern path of levels,
// and play: the picture, turning, close-ups, the shelf of things you carry, light in the dark, locks, hints,
// the clock, saving, the celebration and the Menu.
(() => {
const TEST = new URLSearchParams(location.search).has('test');
const E = Engine, KEY = 'lilacLantern18', VW = Art.W, VH = Art.H;
const $ = id => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let fast = false;
const still = () => fast || reduced.matches;
const wait = ms => (fast ? Promise.resolve() : new Promise(r => setTimeout(r, ms)));
// waits, or less if the player taps or presses a key first
const waitOrTap = ms => fast ? Promise.resolve() : new Promise(r => { const done = () => { clearTimeout(t); removeEventListener('pointerdown', done, true); removeEventListener('keydown', done, true); r(); };
  const t = setTimeout(done, ms); addEventListener('pointerdown', done, true); addEventListener('keydown', done, true); });
// how tall, and how wide, this phone's own fonts draw (Georgia is another font on Android): the middle of the drawn height over
// the line the letters stand on, a digit's width and a space's, as parts of the size. Measured once for each
const inkAt = new Map(), inkPen = document.createElement('canvas').getContext('2d');
Art.setInk((fam, wt, sl, of) => { const k = [fam, wt, sl, of].join('|'); let m = inkAt.get(k);
  if (!m) { inkPen.font = `${sl} ${wt} 200px ${fam}`; const b = inkPen.measureText(of), w = Math.max(...[...'0123456789'].map(d => inkPen.measureText(d).width)); inkAt.set(k, m = { mid: (b.actualBoundingBoxAscent - b.actualBoundingBoxDescent) / 400, w: w / 200, sp: inkPen.measureText(' ').width / 200 }); }
  return m; });
$('defsIn').innerHTML = Art.DEFS;
// a picture put in place of the one shown: only what differs is changed in the page, so only that is drawn again (a digit
// typed: its place on the display and the key pressed, not the whole room with its grain and shadows). Movements that ran on
// the old picture let go of it, as if it had been replaced; they still end when they would
function repaint(el, html) {
  for (const a of el.getAnimations?.({ subtree: true }) || []) if (!a.animationName && !a.transitionProperty && a.effect && a.effect.target !== el) { try { a.effect.target = null; } catch { a.cancel(); } }
  const next = el.cloneNode(false); next.innerHTML = html; same(el, next);
}
function same(a, b) {
  const x = [...a.childNodes], y = [...b.childNodes]; let i = 0, n = x.length, m = y.length;
  if (n !== m) { while (i < n && i < m && x[i].isEqualNode(y[i])) i++; while (n > i && m > i && x[n - 1].isEqualNode(y[m - 1])) { n--; m--; } }   // some came or went: those before and after them stay
  if (n - i !== m - i) { const at = x[n] || null; for (let k = i; k < n; k++) x[k].remove(); for (let k = i; k < m; k++) a.insertBefore(y[k], at); return; }
  for (; i < n; i++) { const p = x[i], q = y[i];
    if (p.nodeName !== q.nodeName) { p.replaceWith(q); continue; }
    if (p.nodeType !== 1) { if (p.data !== q.data) p.data = q.data; continue; }
    const was = p.getAttributeNames(), now = q.getAttributeNames(); if (was.join() !== now.join()) for (const k of was) p.removeAttribute(k);   // another thing in its place: written as if drawn anew
    for (const { name, value } of q.attributes) if (p.getAttribute(name) !== value) p.setAttribute(name, value);
    if (p.firstChild || q.firstChild) same(p, q); }
}

// ---------- saved state ----------
// v3: the game started over with new levels; saves from before are not carried over
const blank = () => ({ v: 3, sound: true, glint: true, dialSeen: false, screen: 'home', type: 'rooms', cur: null, runs: {}, best: {}, esc: {}, hints: {} });
let S;
function load() {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!o || o.v !== 3) return { ...blank(), ...(o && typeof o.sound === 'boolean' ? { sound: o.sound } : {}) };
    const s = { ...blank(), ...o };
    for (const id of Object.keys(s.runs)) if (!E.level(id)) delete s.runs[id];
    if (s.cur && !E.level(s.cur)) { s.cur = null; s.screen = 'home'; }
    if (!E.TYPES[s.type]) s.type = 'rooms';
    if (s.screen === 'play' && !s.cur) s.screen = 'home';
    if (s.screen === 'play' && s.runs[s.cur]?.escaped) s.screen = 'levels';   // closed after an escape: back on the map, the next level open, not in a replay
    for (const [id, r] of Object.entries(s.runs)) {
      const L = E.level(id);
      s.runs[id] = !r || typeof r !== 'object' || !Array.isArray(r.items) || !L.views[r.view] ? E.freshRun(L) : mend(L, r);
    }
    // counts and bests that are not numbers (a damaged save) are left out, rather than shown as nonsense
    const num = x => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : null);
    for (const k of ['esc', 'hints']) { s[k] = s[k] && typeof s[k] === 'object' ? s[k] : {}; for (const [id, n] of Object.entries(s[k])) if (!E.level(id) || num(n) === null) delete s[k][id]; }
    s.best = s.best && typeof s.best === 'object' ? s.best : {};
    for (const [id, b] of Object.entries(s.best)) if (!E.level(id) || !b || num(b.t) === null) delete s.best[id]; else b.h = num(b.h) ?? 0;
    return s;
  } catch { return blank(); }
}
// a run read back from a save keeps only what the level still has: a thing, a step or a lock it no longer knows
// (a damaged save, or one from before a level changed) is dropped, not left to break the screen
function mend(L, r) {
  const num = x => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : 0), obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  const steps = new Set(L.steps.map(st => st.id));
  r.items = r.items.filter(i => typeof i === 'string' && L.items[i]);
  if (r.held != null && !r.items.includes(r.held)) r.held = null;
  r.done = Object.fromEntries(Object.entries(obj(r.done)).filter(([k, v]) => steps.has(k) && v));
  r.pz = Object.fromEntries(Object.entries(obj(r.pz)).filter(([k, v]) => {
    const st = E.step(L, k), pz = st && st.pz; if (!pz || !v || typeof v !== 'object') return false;
    return pz.type === 'keypad' ? typeof v.v === 'string' && /^\d*$/.test(v.v) && v.v.length <= pz.answer.length : Array.isArray(v.v) && (pz.type === 'order' || (v.v.length === pz.answer.length && v.v.every((x, k) => Number.isInteger(x) && x >= 0 && x < (pz.type === 'dial' ? E.symsOf(pz, k).length : 2))));
  }));
  r.flags = obj(r.flags); r.hints = obj(r.hints);
  r.elapsed = num(r.elapsed); r.hintsUsed = num(r.hintsUsed); r.escaped = !!r.escaped;
  return E.restore(L, r);   // stuck without a thing still needed (a save from an older version): it is back on the shelf
}
S = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

const LV = () => E.level(S.cur);
const RUN = () => (S.runs[S.cur] ||= E.freshRun(LV()));
const prevOf = L => E.levelsOf(L.type).find(x => x.n === L.n - 1);
const unlocked = L => L.n === 1 || !!S.esc[prevOf(L)?.id];
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

// ---------- sound: a few made-up tones, nothing downloaded ----------
let actx = null, quietT = 0, soundsTill = 0;   // soundsTill: when (on the sound's own clock) the last sound set going ends
// The phone's sound stays switched on for as long as this is awake, silent or not, and that costs battery. So it sleeps
// after 4 quiet seconds (a tune still playing keeps it awake to its end); a touch wakes it before the sound that comes of it
function wakeSound() {
  clearTimeout(quietT); if (!actx) return;
  if (actx.state !== 'running' && !document.hidden) actx.resume();
  quietT = setTimeout(() => { if (actx.currentTime < soundsTill) wakeSound(); else actx.suspend(); }, 4000 + Math.max(0, soundsTill - actx.currentTime) * 1000);
}
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { if (S.sound) wakeSound(); }, true);
// quiet as soon as the game is out of sight: another tab, another app, the screen off; back in sight, awake only if a tune
// was still playing (else at the next touch)
document.addEventListener('visibilitychange', () => { if (!actx) return; if (document.hidden) { clearTimeout(quietT); actx.suspend(); } else if (actx.currentTime < soundsTill) wakeSound(); });
function tone(freqs, { dur = .12, type = 'sine', vol = .12, gap = .07, noise = false, delay = 0 } = {}) {
  if (!S.sound || TEST) return;
  try {
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    const t0 = actx.currentTime + .005;   // asleep, its clock stands still: the sound starts as it wakes, none of it lost
    soundsTill = Math.max(soundsTill, t0 + delay + (freqs.length - 1) * gap + dur + .02); wakeSound();
    freqs.forEach((fq, i) => {
      const g = actx.createGain(), t = t0 + delay + i * gap;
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
  fold: () => tone([300], { dur: .18, vol: .06, noise: true }),
  // the music box: its five teeth, low to high, played in the tune's order twice, as the teeth light (the same times as .pluck in the picture)
  tune: (notes, starts = [.8, 5.8], gap = .8) => { for (const delay of starts) tone(notes.map(n => [523, 587, 659, 784, 880][n - 1]), { dur: .7, vol: .09, type: 'triangle', gap, delay }); },
};
const SOUND_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>';
const SOUND_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M15.5 8.5l6.5 7M22 8.5l-6.5 7" stroke-width="2.8"/></svg>';
function drawSound() {
  $('soundBtn').innerHTML = S.sound ? SOUND_ON : SOUND_OFF;
  $('soundBtn').setAttribute('aria-pressed', S.sound); $('soundBtn').setAttribute('aria-label', S.sound ? 'Sound on' : 'Sound off');
  $('soundBtn').title = (S.sound ? 'Sound on' : 'Sound off') + ' (M)';
  $('optSound').setAttribute('aria-checked', S.sound);
}
function setSound(on) { S.sound = on; drawSound(); save(); if (on) SND.tap(); }

// ---------- small helpers ----------
let capT = 0;
let capN = 0;   // counts captions shown, to tell whether something else was said since
function cap(t, ms = 2800) {
  const c = $('cap'); if (!t) return;
  capN++; c.textContent = t; c.classList.add('on'); clearTimeout(capT); capT = setTimeout(() => c.classList.remove('on'), ms);
}
function shake() { const v = $('view'); v.classList.remove('shake'); void v.offsetWidth; v.classList.add('shake'); }
// letters are made smaller in px as shown. The phone's own text size (85 to 200%) multiplies every size written, so what is
// written is the size wanted over that; read from the page, 1 where nothing multiplies
function textK(el) { const was = el.style.fontSize; el.style.fontSize = '100px'; const k = parseFloat(getComputedStyle(el).fontSize) / 100 || 1; el.style.fontSize = was; return k; }
function fitOne(el, min = 10) {   // one line, smaller if it must: never a word left alone below
  el.style.fontSize = '';
  if (el.scrollWidth <= el.clientWidth + .5) return;
  let fs = parseFloat(getComputedStyle(el).fontSize); const z = textK(el);
  while (el.scrollWidth > el.clientWidth + .5 && fs > min) { fs -= .5; el.style.fontSize = fs / z + 'px'; }
}
// the title stays on one line while it can (down to 10px: smaller letters first, as chosen), at least 14px clear of the buttons on each side (its own 8 and the
// header's gap of 6: only long names get smaller); a long name on a narrow phone goes onto two balanced lines;
// on a phone on its side it gets two lines at most in its column
function fitTitle() { fitTitleText(); belowTitle(); }
// the clock and Step back start under the name and the line under it, however tall they are (large phone text can put a
// long name on two lines): never over them
function belowTitle() {
  const c = document.querySelector('.chips'), p = c && c.offsetParent; if (!p) return;
  const t = document.querySelector('.title').getBoundingClientRect(), b = t.height ? t.bottom - p.getBoundingClientRect().top + 8 : 0;
  $('app').style.setProperty('--tb', Math.max(0, b).toFixed(1) + 'px');
}
function fitTitleText() {
  const h = $('tTitle'); h.classList.remove('two');
  if (SIDE.matches && S.screen === 'play') {   // on its side the title has a narrow column of its own: two lines at most, above the clock
    h.style.fontSize = ''; let fs = parseFloat(getComputedStyle(h).fontSize); const z = textK(h);
    while ((h.offsetHeight > fs * 2.6 || h.scrollWidth > h.clientWidth + .5) && fs > 10) { fs -= .5; h.style.fontSize = fs / z + 'px'; }
    return;
  }
  fitOne(h, 10);
  if (h.scrollWidth <= h.clientWidth + .5) return;
  h.classList.add('two');
  let fs = parseFloat(getComputedStyle(h).fontSize); const z = textK(h);   // smaller until no word sticks out and it takes two lines at most (down to 8px: a long word with large phone text)
  while ((h.scrollWidth > h.clientWidth + .5 || h.offsetHeight > fs * 2.6) && fs > 8) { fs -= .5; h.style.fontSize = fs / z + 'px'; }
}
function setTitle(t, sub = '') { $('tTitle').textContent = t; $('tSub').textContent = sub; $('tSub').hidden = !sub; fitTitle(); fitScene(); }   // the main screen has the name alone, one line like the other games

// the picture fits the space it has. It fills the view where it can, but the header, the clock and the shelf never sit
// over the part of a room you can tap (y 80 to 560): on a short screen it shrinks, with a blur of the room at its sides
// (a puzzle box's room runs on sharp instead: backRun).
// Upright, the mapping keeps what the levels were drawn for: y 151 just under the clock, y 564 at the top of the shelf.
// On a phone turned on its side the controls move to the sides, and y 80 to 560 fills the height.
const SIDE = matchMedia('(orientation:landscape) and (max-height:620px)');
let vb = [0, 0, VW, VH];
// a box is framed round all four of its sides at rest, lid open: turning it moves nothing but the box, not the room or the shelf
const boxAllB = {};   // each box's own: what lies by it on the table is in its frame (Scenes.box3d(L).reach)
const boxAll = (L = LV()) => boxAllB[L.id] ||= [0, 1, 2, 3].map(i => Box3D.bounds(i, 1, Scenes.box3d(L)?.reach)).reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
// written only when it changes: the same again would have the browser work the picture out anew
const setIf = (el, a, v) => { if (el.getAttribute(a) !== String(v)) el.setAttribute(a, v); };
let dkW = 22;   // how wide the dark fades in at the picture's sides
function fitScene() {
  if (S.screen !== 'play') return;
  const v = $('view').getBoundingClientRect(), w = v.width, h = v.height; if (!w || !h) return;
  const cover = Math.max(w / VW, h / VH);
  let s, oy, ox = null, pw;
  if (SIDE.matches) {
    s = Math.min(cover, (h - 2) / 480); oy = (h - 480 * s) / 2 - 80 * s;
    pw = VW * s; $('app').style.setProperty('--pw', pw.toFixed(1) + 'px');   // the side columns are laid out by the whole picture's width
    // a lock close-up on a phone on its side: the lock (and what is to tap there) fills the space between the side controls,
    // so its wheels and keys are big enough for a thumb
    // and in any close-up what is written or to tap there stays clear of the controls: shown smaller if it must
    // a box stands whole above the caption, its lid open or shut
    const Lb = LV(), sideB = boxSide(Lb, RUN().view);
    // by a box, the words take the free width either side of the picture, up to the Hint button, in fewer lines (so the box can stay big)
    { const hb = $('hintBtn').getBoundingClientRect(), x = sideB >= 0 && hb.width ? Math.max(0, Math.min(hb.left - v.left - 8 - (w + pw) / 2, (w - pw) / 2 - 12)) : 0;
      $('app').style.setProperty('--capx', x.toFixed(1) + 'px'); }
    if (sideB >= 0) { const bn = boxAll(), top = 8, bot = $('where').getBoundingClientRect().top - v.top - capRoom(Lb);
      if (bot > top) { s = Math.min(s, (bot - top) / (bn[3] - bn[1])); oy = Math.min(Math.max(oy, top - bn[1] * s), bot - bn[3] * s); } }
    const lk = lockBounds(), nd = needBounds(), near = lk && nd ? [Math.min(lk[0], nd[0]), Math.min(lk[1], nd[1]), Math.max(lk[2], nd[2]), Math.max(lk[3], nd[3])] : lk || nd;
    if (near) {
      const rr = el => el.getBoundingClientRect(), z = $('zoomOut'), lft = Math.max(rr($('pauseBtn')).right, z.hidden ? 0 : rr(z).right) - v.left + 8;
      const rgt = rr(document.querySelector('.shelf')).left - v.left - 8, top = 8, bot = rr($('where')).top - v.top - capRoom(Lb);
      const mid = w / 2, half = Math.min(mid - lft, rgt - mid);   // in the middle of the screen, as everything else: as wide as the narrower side allows
      const zs = Math.min(2 * half / (near[2] - near[0]), (bot - top) / (near[3] - near[1]), s * 1.35);
      const ox0 = (w - VW * s) / 2, fits = near[1] * s + oy >= top && near[3] * s + oy <= bot && near[0] * s + ox0 >= lft && near[2] * s + ox0 <= rgt;
      if (half > 0 && bot > top && (lk && zs > s * 1.05 || !fits)) {
        const s2 = lk && zs > s * 1.05 ? zs : Math.min(s, zs), sk = Math.min(s, keyScale());   // keys a finger can hit come first: then the top stays whole, and its foot (a bolt, a label) may lie under the caption while it shows
        s = Math.max(s2, sk); ox = mid - (near[0] + near[2]) / 2 * s; oy = sk > s2 ? top - near[1] * s : (top + bot) / 2 - (near[1] + near[3]) / 2 * s;
      }
    }
  }
  else {
    const c = $('pauseBtn').getBoundingClientRect().bottom - v.top, sh = document.querySelector('.shelf').getBoundingClientRect().top - v.top;
    s = Math.min(cover, (sh - c) / 413);
    oy = Math.min(Math.max((h - VH * s) / 2, c - 151 * s), sh - 564 * s);
    // a close-up draws its lock or thing higher than a wall does: what is there to read or tap starts below Step back and the
    // clock, and ends above the caption's room over the view's name (capRoom), so no words lie on it. Moved up or down if
    // there is room, else shown a little smaller (blurred room at the sides)
    const need = needBounds();
    if (need) {
      const rr = el => el.getBoundingClientRect(), z = $('zoomOut'), top = Math.max(c, z.hidden ? 0 : rr(z).bottom - v.top) + 6, bot = rr($('where')).top - v.top - capRoom(LV());
      const ci = capInfo(LV()), wh = rr($('where')), capBot = wh.top - v.top - 8 - ci.mb, cx = (wh.left + wh.right) / 2 - v.left;
      const pl = capPlace(need, s, oy, w, top, bot, capBot, cx, ci.w / 2 + 8) || capPlace(need, s, oy, w, top, bot, capBot, cx, ci.w / 2 + 8, false);   // failing that, only what is read or tapped stays clear of the top
      capPlace.last = pl ? pl.slice(2) : ['neither']; if (pl) [s, oy] = pl;
      else if (oy + need[1] * s < top || oy + need[3] * s > bot) {
        if ((need[3] - need[1]) * s <= bot - top) oy = Math.min(Math.max(oy, top - need[1] * s), bot - need[3] * s);
        else { s = Math.max(Math.min(s, (bot - top) / (need[3] - need[1])), Math.min(s, keyScale())); oy = top - need[1] * s; }
      }
    }
    // a box, its lid open or shut, stands whole between the clock and two lines of caption above the view's name, and
    // within the screen's width: smaller where it must be (a narrow phone), lowered or raised to fit
    const L = LV(), side = boxSide(L, RUN().view);
    if (side >= 0) {
      const bn = boxAll(), top = c + 6,   // open or shut, on any side, the box keeps its size: fitted round all four sides, lid open
        bot = $('where').getBoundingClientRect().top - v.top - capRoom(L);   // the caption's room: its longest text's lines at this size, large phone text too
      s = Math.min(s, (w - 8) / (bn[2] - bn[0]), (bot - top) / (bn[3] - bn[1]));
      oy = Math.min(Math.max(oy, top - bn[1] * s), bot - bn[3] * s);
      oy = (oy + bot - bn[3] * s) / 2;   // a little lower: halfway down to the lowest it may stand, a clear gap above the words
      ox = Math.min(Math.max((w - VW * s) / 2, 4 - bn[0] * s), w - 4 - bn[2] * s);
    }
    pw = VW * s;
  }
  if (ox === null) ox = (w - VW * s) / 2;
  vb = [-ox / s, -oy / s, w / s, h / s];
  // a close-up narrower than the screen fades out at its sides, rather than stopping at a hard edge: into the blurred room
  // behind it, or in the dark, into the dark beside it (over more of it than where the picture reaches the screen's sides).
  // The mask is on the stage, round the picture and its light: on the picture's own svg it changed where its shapes are measured
  { const up = !!LV().views[RUN().view]?.up, gap = up && (ox > 1 || ox + VW * s < w - 1), sc = $('stage'), dk = $('dkL'), soft = gap && !dk;
    if (dk) for (const id of ['dkL', 'dkR']) setIf($(id), 'width', dkW = gap ? 64 : 22);
    sc.classList.toggle('fades', soft);
    if (soft) { const f = Math.min(44, VW * .12) * s; [ox, ox + f, ox + VW * s - f, ox + VW * s].forEach((x, i) => sc.style.setProperty('--sx' + i, x.toFixed(1) + 'px')); } }
  const box = vb.map(n => +n.toFixed(2)).join(' ');
  for (const id of ['scene', 'tint', 'leaf', 'night', 'warm']) setIf($(id), 'viewBox', box);
  document.body.classList.toggle('bars', s < cover - .001);
  $('app').style.setProperty('--pw', pw.toFixed(1) + 'px');
  poseLeaf(1);
  boxFit();
  backRun();
  if ($('nRect')) { const b = nightBox(); for (const id of ['nRect', 'nMask']) ['x', 'y', 'width', 'height'].forEach((a, i) => setIf($(id), a, b[i])); }
  placeBeam();
}
// in a close-up with a lock: what must be seen and tapped there (the lock's controls and the things to tap), in picture units, with a margin
// what in a close-up must stay in sight, clear of the controls over the picture: what can be tapped, the words and numbers
// written there, and a lock's display or face above its keys (as lockBounds, without its room for the caption). null on a wall
// the caption at its biggest in this level: as many lines, and as wide, as the level's longest words take at this width and
// the phone's text size (measured once for each, in a copy with the caption's own font and width; anything can be said in a
// close-up: what is held, what a pair makes)
const capAt = {};
// its key: what the measure depends on: the width the words have (the caption's own, or less where the room has less beside
// it), font and spacing; the same whether the room is shown or not (free: the room's width from the caption's left on)
const capKey = (L, cs, free = Infinity) => [L.id, Math.min(parseFloat(cs.maxWidth) || 1e9, free).toFixed(1), cs.font, cs.letterSpacing].join('|');
// the caption stands centred, as wide as its words: so the room is measured from its middle, either side, not from its left
// edge (which moves with what it says: an empty caption gave a narrow key, and the first turn of a box measured it all again)
const capFree = c => { const p = c.offsetParent; if (!p) return Infinity; const ps = getComputedStyle(p), mid = c.offsetLeft + c.offsetWidth / 2;
  return 2 * Math.min(mid - parseFloat(ps.paddingLeft || 0), p.clientWidth - parseFloat(ps.paddingRight || 0) - mid); };
function capMeasure(L, cs, at) {   // at: the caption, to measure beside it in the room; none: in the page, at the caption's own width
  const t = [L.intro, 'Turn the wheels. When they are right, it opens by itself', 'It won\u2019t open yet. Find its clue first', 'Nothing gives yet. Find its clue first', 'Too dark to see. Bring the light closer'],
    walk = o => { if (o && typeof o === 'object') for (const [k, x] of Object.entries(o)) typeof x === 'string' ? /^(say|locked|text|later|name)$/.test(k) && t.push(x) : walk(x); };
  walk(L);
  // all of them at once, each in its own copy, so the page is laid out once for all (not once for each, a long frame)
  const ms = t.filter(Boolean).map(x => { const m = document.createElement('p'); m.textContent = x; m.setAttribute('aria-hidden', 'true');
    Object.assign(m.style, { position: 'absolute', visibility: 'hidden', pointerEvents: 'none', margin: 0, ...(at ? {} : { left: 0, top: 0 }), font: cs.font, letterSpacing: cs.letterSpacing, maxWidth: cs.maxWidth, textWrap: cs.textWrap || 'balance', textAlign: 'center', whiteSpace: 'normal' }); return m; });
  at ? at.after(...ms) : document.body.append(...ms); let n = 1, wd = 0; const lh = parseFloat(getComputedStyle(ms[0]).lineHeight) || parseFloat(cs.fontSize) * 1.4;
  for (const m of ms) { n = Math.max(n, Math.round(m.getBoundingClientRect().height / lh)); const r = document.createRange(); r.selectNodeContents(m); for (const q of r.getClientRects()) wd = Math.max(wd, q.width); }
  ms.forEach(m => m.remove()); return { n, wd };
}
function capInfo(L) {
  const c = $('cap'), cs = getComputedStyle(c), lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.4, key = capKey(L, cs, capFree(c));
  if (!(key in capAt)) capAt[key] = capMeasure(L, cs, c);
  return { lines: capAt[key].n, w: capAt[key].wd, lh, mb: parseFloat(cs.marginBottom) };
}
// measured ahead: while a kind's list is open and nothing moves, one level in each idle moment, the levels you can open first,
// so a level starts with its answer ready. Only when the caption's width is known here (on its side, or at another text size,
// the room sets its own: the key differs, and the level measures as before). A touch or a scroll puts it off for a while
let capIdle = 0, capSoon = 0, capTouch = 0, capWait = 0;   // capWait: how often no gap was long enough. While anything glints or a screen draws 120 pictures a second, none ever is: then any gap will do
for (const ev of ['pointerdown', 'scroll', 'wheel']) addEventListener(ev, () => { capTouch = performance.now(); }, { capture: true, passive: true });
function capAhead() {
  if (capIdle || S.screen === 'home') return;
  const ric = window.requestIdleCallback || (f => setTimeout(() => f({ timeRemaining: () => 20 }), 300));
  capIdle = ric(dl => {
    capIdle = 0; if (S.screen === 'home' || document.hidden) return;
    if (performance.now() - capTouch < 600 || dl.timeRemaining() < 15 && ++capWait < 5) { setTimeout(capAhead, 250); return; }
    capWait = 0;
    if (S.screen === 'play') {   // in a level: its own, and in the next such moment the blurred room laid out unseen (css/fit.css), before the first close-up asks for them
      const c = $('cap'), cs = getComputedStyle(c);
      if (busy) setTimeout(capAhead, 250); else if (!(capKey(LV(), cs, capFree(c)) in capAt)) { capInfo(LV()); setTimeout(capAhead, 250); } else document.body.classList.add('bdset');
      return; }
    const cs = getComputedStyle($('cap')); if (!/px$/.test(cs.maxWidth)) return;
    const ls = E.levelsOf(S.type), L = [...ls.filter(unlocked), ...ls.filter(x => !unlocked(x))].find(x => !(capKey(x, cs) in capAt));
    if (!L) return;
    capAt[capKey(L, cs)] = capMeasure(L, cs); capAhead();
  });
}
// the caption's room over the view's name, in px: its gap, the 20 px it stands higher, its lines, and 10 px free above them
const capRoom = L => { const ci = capInfo(L); return 8 + ci.mb + ci.lines * ci.lh + 10; };
// what is drawn in a close-up, as the caption sees it (in the picture's units): small things (a hole, a knob, letters) whole,
// a big panel by its edges, and all of it where one of its sides runs down through the caption's column. Not the room's
// own walls and floor (as wide as the picture), shadows, glows or what is hardly there
const obsAt = {};
function obstacles() {
  const L = LV(), run = RUN(), key = [L.id, run.view, Object.keys(run.done).length, run.items.length, run.held || ''].join('|');
  if (obsAt[key]) return obsAt[key];
  const sc = $('scene'), inv = sc.getScreenCTM().inverse(), out = [];
  for (const e of sc.querySelectorAll('rect,circle,ellipse,path,line,polyline,polygon,text,image')) {
    if (e.closest('defs,clipPath,mask,pattern,marker,symbol') || e.classList.contains('hit') || e.classList.contains('glint')) continue;
    const op = e.getAttribute('opacity') ?? e.parentNode.getAttribute?.('opacity'), fl = (e.getAttribute('filter') || '') + (e.getAttribute('fill') || '') + (e.getAttribute('style') || '');
    if (op != null && +op < .3 || /fSoft|blur|Glow|Shade|blend/i.test(fl) || e.getAttribute('fill') === 'none' && !e.getAttribute('stroke')) continue;
    let b; try { b = e.getBBox(); } catch { continue; } if (b.width < .5 && b.height < .5) continue;
    const m = inv.multiply(e.getScreenCTM()), p = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].map(([x, y]) => new DOMPoint(x, y).matrixTransform(m));
    const x0 = Math.min(...p.map(q => q.x)), x1 = Math.max(...p.map(q => q.x)), y0 = Math.min(...p.map(q => q.y)), y1 = Math.max(...p.map(q => q.y));
    if (x1 - x0 >= 330 || y1 - y0 >= 600) continue;
    out.push([x0, y0, x1, y1, e.tagName === 'text' || (x1 - x0 < 80 && y1 - y0 < 80)]);
  }
  return obsAt[key] = out;
}
// where a close-up stands so the caption lies on nothing: all of it above the caption if it can (a little smaller at most),
// else the caption on a plain stretch of it (wood, brass) with no edge, hole or letters under it; what is read or tapped
// always above. null: neither, at any size down to keys a finger can hit
function capPlace(need, s0, oy0, w, top, capTop, capBot, cx, hw, tops = true) {
  const obs = obstacles(), fl = keyScale() ? Math.min(s0, keyScale()) : 0, topSmall = !tops ? Infinity : Math.min(Infinity, ...obs.filter(o => o[4] && o[1] > -20).map(o => o[1]));
  const at = (sc, lastOnly) => {
    const ox = (w - VW * sc) / 2, xa = (cx - hw - ox) / sc, xb = (cx + hw - ox) / sc, iv = [];
    for (const [x0, y0, x1, y1, small] of obs) {
      if (x1 < xa || x0 > xb) continue;
      if (small || x0 > xa || x1 < xb) iv.push([y0, y1]); else iv.push([y0 - 1.5, y0 + 1.5], [y1 - 1.5, y1 + 1.5]);
    }
    iv.sort((a, b) => a[0] - b[0]); const mg = [];
    for (const q of iv) { const l = mg[mg.length - 1]; if (l && q[0] <= l[1]) l[1] = Math.max(l[1], q[1]); else mg.push(q.slice()); }
    const gaps = []; let a = -Infinity; for (const [p0, p1] of mg) { gaps.push([a, p0]); a = Math.max(a, p1); } gaps.push([a, Infinity]);
    const lo = top - Math.min(need[1], topSmall) * sc, hi = capTop - need[3] * sc; let best = null;   // holes and letters stay clear of Step back and the clock too
    for (const [ga, gb] of lastOnly ? gaps.slice(-1) : gaps) {
      const l2 = Math.max(lo, capBot - gb * sc), h2 = Math.min(hi, capTop - ga * sc);
      if (l2 <= h2) { const o = Math.min(Math.max(oy0, l2), h2); if (!best || Math.abs(o - oy0) < Math.abs(best - oy0)) best = o; }
    }
    return best;
  };
  for (const [lastOnly, lim] of [[true, .85], [false, .75], [true, .5]])   // last: all of it above, smaller, but keys a finger can hit
    for (let sc = s0; sc >= Math.max(fl, s0 * lim) - 1e-6; sc -= s0 * .025) { const o = at(sc, lastOnly); if (o != null) return [sc, o, (lastOnly ? 'above' : 'on a plain stretch') + (tops ? '' : ', top: tapped only'), sc / s0]; }
  return null;
}
function needBounds() {
  const L = LV(), run = RUN();
  if (!L.views[run.view]?.up) return null;
  // a lock's keys and what is written on it, or a plate of number windows marked data-read, read whole (a keypad's display is written as "_ _ _ _" before you type: the same room), and
  // above a clock lock's wheels its face; else what is written there
  const st = L.steps.find(x => x.kind === 'solve' && x.view === run.view), up = st && Array.isArray(st.pz.syms?.[0]) ? 200 : 0;
  const sc = $('scene'), box = e => { const b = e.getBBox(); return [b.x, b.y, b.width, b.height]; };
  const bs = [...sc.querySelectorAll('[data-pz]'), ...sc.querySelectorAll('text, [data-read]')].map(box)
    .concat(E.spotsIn(L, run, run.view).map(sp => E.spotHit(L, run, sp))).filter(b => b[2] > 0 && b[3] > 0 && b[1] < VH && b[1] + b[3] > 0);
  if (!bs.length) return null;
  return [Math.min(...bs.map(b => b[0])), Math.max(0, Math.min(...bs.map(b => b[1])) - up), Math.max(...bs.map(b => b[0] + b[2])), Math.min(VH, Math.max(...bs.map(b => b[1] + b[3])))];
}
// how small the picture may get before a lock's key is under 32px on screen (keys come before the caption's room). A view
// marked whole has something below its lock once it is solved, with no key left to press: then the picture fits whole (the stamp
// safe's open compartment, under its keypad, above the view's name on a short screen)
const keyScale = () => { const L = LV(), run = RUN(), lk = L.steps.find(x => x.kind === 'solve' && x.view === run.view); if (L.views[run.view]?.whole && lk && run.done?.[lk.id]) return 0; const m = Math.min(...[...$('scene').querySelectorAll('[data-pz]')].map(e => { const b = e.getBBox(); return Math.min(b.width, b.height); }).filter(n => n > 0)); return isFinite(m) ? 33 / m : 0; };
function lockBounds() {
  const L = LV(), run = RUN();
  if (!L.views[run.view]?.up || !L.steps.some(x => x.kind === 'solve' && x.view === run.view)) return null;
  const bs = [...$('scene').querySelectorAll('[data-pz]')].map(e => { const b = e.getBBox(); return [b.x, b.y, b.width, b.height]; })
    .concat(E.spotsIn(L, run, run.view).map(sp => E.spotHit(L, run, sp))).filter(b => b[2] > 0 && b[3] > 0);
  if (!bs.length) return null;
  // room round the controls: above them sits what they show (a keypad's display, an order lock's lamps), below them
  // the caption that appears over the bottom of the scene
  const st = L.steps.find(x => x.kind === 'solve' && x.view === run.view), m = 12, up = st.pz.type === 'keypad' ? 96 : Array.isArray(st.pz.syms?.[0]) ? 200 : 64, down = 84;   // a clock lock shows its face above the wheels
  return [Math.min(...bs.map(b => b[0])) - m, Math.max(0, Math.min(...bs.map(b => b[1])) - up), Math.max(...bs.map(b => b[0] + b[2])) + m, Math.min(VH, Math.max(...bs.map(b => b[1] + b[3])) + down)];
}
SIDE.addEventListener?.('change', () => { fitTitle(); fitScene(); });
// iPhone Safari ignores user-scalable=no: stop its pinch gestures here (the CSS already stops double-tap zoom)
for (const ev of ['gesturestart', 'gesturechange']) document.addEventListener(ev, e => e.preventDefault(), { passive: false });
const bare = svg => svg.replace(/<\/?svg[^>]*>/g, '');

// ---------- a scene picture: the view, darkness with the light cut out, glints, and the spots to tap ----------
const lightR = (L, run) => E.lightR(L, run);
// the light's colour is the colour of what makes it: a flame (match, candle, lighter, oil lamp, the lamp behind the stencil) is warm,
// a torch or bike lamp a pale white, the UV lamp violet
const lightTint = (L, run) => { if (run.held === 'uv') return 'Uv';
  const src = Object.entries(L.light || {}).filter(([it]) => run.items.includes(it)).sort((a, b) => b[1] - a[1])[0]?.[0] || '';   // the strongest light you carry
  return /match|candle|lighter|lamp|lantern|projector/i.test(src) && !/bike/i.test(src) ? 'Fire' : ''; };
// the open way's door, the shut door's own picture cut to its doorway, set at t of the way open (1: as it stays). It swings
// on its hinge in perspective from the room's vanishing point (slides into the wall; lifts on its far edge, for a hatch)
function leafPose(t) {
  const [dx, dy, dw, dh, how, far, round] = Scenes.exitDoor(LV()), k = $('stage').clientWidth / vb[2], X = x => (x - vb[0]) * k, Y = y => (y - vb[1]) * k;
  const W = $('stage').clientWidth, H = $('stage').clientHeight, x0 = X(dx), y0 = Y(dy), x1 = X(dx + dw), y1 = Y(dy + dh), vx = X(180), vy = Y(250);
  const ins = l => `inset(${y0}px ${W - x1}px ${H - y1}px ${l}px${round ? ` round ${round * k}px ${round * k}px 0 0` : ''})`, P = `perspective(${Math.round(1100 * k)}px) `;
  if (how === 'slide') return { origin: '0 0', clip: ins(x0 + far * k * t), transform: `translateX(${-far * k * t}px)` };
  // a hatch in the floor: cut as the floor draws it, narrowing towards the vanishing point
  const nar = (dw / 2) * (1 - (dy - 250) / (dy + dh - 250)) * k;
  // (the floor in the picture is already seen from above at a slant: turning that picture in 3D only squashes it. The lid
  // instead folds over its far edge and stands up above the hole, its underside, in shadow, towards you)
  if (how === 'lift') { const s = 1 - t * (1 + far / 33); return { flip: 1 / (1 + far / 33), origin: `${(x0 + x1) / 2}px ${y0}px`, clip: `polygon(${x0 + nar}px ${y0}px, ${x1 - nar}px ${y0}px, ${x1}px ${y1}px, ${x0}px ${y1}px)`, transform: `scaleY(${s.toFixed(3)})`, filter: `brightness(${(1 - .5 * Math.min(1, t * 2)).toFixed(2)})` }; }
  return { origin: `${vx}px ${vy}px`, clip: ins(x0), transform: P + `translateX(${x0 - vx}px) rotateY(${-far * t}deg) translateX(${vx - x0}px)` };
}
function poseLeaf(t) {
  const lf = $('leaf'); if (lf.hasAttribute('hidden')) return;
  const p = leafPose(t); lf.style.transformOrigin = p.origin; lf.style.clipPath = p.clip; lf.style.transform = p.transform; lf.style.filter = p.filter || '';
  // a lifted hatch: past upright you see its underside, plain boards and battens, not the top's hardware
  const u = lf.querySelector('.under'); if (u) u.style.opacity = p.flip && t > p.flip ? 1 : 0;
}
// the darkness with the light in the middle: big enough to cover the whole screen wherever the light is slid to
const nightBox = () => { const ax = Math.max(VW - vb[0], vb[0] + vb[2]) + 24, ay = Math.max(VH - vb[1], vb[1] + vb[3]) + 24; return [VW / 2 - ax, VH / 2 - ay, 2 * ax, 2 * ay].map(n => +n.toFixed(1)); };
// slides the darkness, its glow and the tint to where the light is (in a lit room or without a light they stay put)
function placeBeam() {
  const on = $('scene').classList.contains('beam'), k = $('stage').clientWidth / vb[2], t = on ? `translate(${((beam.x - VW / 2) * k).toFixed(2)}px,${((beam.y - VH / 2) * k).toFixed(2)}px)` : '';
  for (const id of ['night', 'warm', 'tint']) $(id).style.transform = t;
  const pt = document.getElementById('pinThrow'); if (pt) pt.setAttribute('transform', `translate(${(beam.x - 136).toFixed(1)} ${(beam.y - 210).toFixed(1)})`);   // the pricked card's dots go where the lamp is aimed
}
// a box's tap areas, larger than what they cover: the box is drawn smaller to keep clear of the words, its tap areas not.
// Each side of an area grows on its own: up to half the gap to the next area that way (a thin seam kept between), the rest
// of 0.6 of its size on a side that is free; first up and down, then sideways (by the heights they have then). An area lying
// on a bigger one (drawn over it) keeps off that one's middle, so both stay tappable. An area on the lid keeps off the face
// and one on the face off the lid (the two are mapped differently onto the box); one reaching from the lid onto the face may
// grow either way
function boxGrow(rs) {
  const RY = Box3D.RECT[1], n = rs.length, G = .6, meet = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
  const mid = r => [r[0] + r[2] * .3, r[1] + r[3] * .3, r[2] * .4, r[3] * .4], ov = (a0, a1, b0, b1) => a0 < b1 && b0 < a1;
  // what each keeps off: an area it did not touch (half the gap each: j), or the middle of a bigger one it lies on (all the gap)
  const obs = rs.map((r, i) => rs.flatMap((q, j) => j === i ? [] : !meet(r, q) ? [{ j, q }] : q[2] * q[3] > r[2] * r[3] && !meet(r, mid(q)) ? [{ q: mid(q) }] : []));
  const grow = (i, a0, a1, want, cLo, cHi, list) => {   // list: [lo, hi, half] of what faces this side or that
    for (const [lo, hi, half] of list) { if (lo >= a1) cHi = Math.min(cHi, Math.max(0, lo - a1 - 2) / (half ? 2 : 1)); else if (hi <= a0) cLo = Math.min(cLo, Math.max(0, a0 - hi - 2) / (half ? 2 : 1)); }
    const gLo = Math.max(0, Math.min(cLo, Math.max(want / 2, want - cHi))), gHi = Math.max(0, Math.min(cHi, Math.max(want / 2, want - gLo))); return [a0 - gLo, a1 + gHi]; };
  const ys = rs.map((r, i) => grow(i, r[1], r[1] + r[3], G * r[3], r[1] >= RY ? r[1] - RY : 1e9, r[1] + r[3] <= RY ? RY - r[1] - r[3] : 1e9,
    obs[i].filter(o => ov(r[0], r[0] + r[2], o.q[0], o.q[0] + o.q[2])).map(o => [o.q[1], o.q[1] + o.q[3], o.j != null])));
  const xs = rs.map((r, i) => grow(i, r[0], r[0] + r[2], G * r[2], 1e9, 1e9,
    obs[i].filter(o => { const [y0, y1] = o.j != null ? ys[o.j] : [o.q[1], o.q[1] + o.q[3]]; return ov(ys[i][0], ys[i][1], y0, y1); }).map(o => [o.q[0], o.q[0] + o.q[2], o.j != null])));
  return rs.map((r, i) => [xs[i][0], ys[i][0], xs[i][1] - xs[i][0], ys[i][1] - ys[i][0]]);
}
function sceneMarkup(L, run, view, { thumb = false, tid = '', live = false } = {}) {
  const dark = E.isDark(L, run, view), r = lightR(L, run);
  const beamOn = !thumb && dark && r > 0;
  const step = L.steps.find(s => s.kind === 'solve' && s.view === view);
  const pz = step ? E.pzState(L, run, step) : null;
  let s = Scenes.view(L, view, { run, beam: beamOn, thumb, tid, pz, live }); const leaf = Scenes.leaf(L, view, { run, beam: beamOn, thumb, pz });
  // flame light turns what it falls on amber, pale plaster too: a tint multiplied into the room under the light
  const tint = beamOn && lightTint(L, run) === 'Fire' ? `<circle id="bTint" cx="${VW / 2}" cy="${VH / 2}" r="${r * 1.15}" fill="url(#gTintFire)" pointer-events="none"/>` : '';
  if (beamOn) s = `<defs><mask id="mReveal"><rect width="${VW}" height="${VH}" fill="#000"/><circle id="bIn" cx="${beam.x}" cy="${beam.y}" r="${r}" fill="url(#gBeamIn)"/></mask></defs>` + s;
  let night = '', glow = '';
  if (dark) {
    const [bx, by, br] = thumb ? (L.thumbBeam || [180, 300, 110]) : beamOn ? [VW / 2, VH / 2, r] : [-300, -300, 0];
    const mid = thumb ? 'mDarkT' + tid : 'mDark';
    const [rx, ry, rw, rh] = beamOn ? nightBox() : [0, 0, VW, VH];
    night = `<defs><mask id="${mid}"><rect id="${thumb ? '' : 'nMask'}" x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="#fff"/><circle ${thumb ? '' : 'id="bHole"'} cx="${bx}" cy="${by}" r="${br}" fill="url(#gBeamHole)"/></mask></defs>`
      + `<rect id="${thumb ? '' : 'nRect'}" x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="#030208" mask="url(#${mid})" pointer-events="none"/>`;
    // a lamp held for its own marks tints the light. In a level the #warm layer screens it over the room; in a picture, the circle itself
    glow = `<circle ${thumb ? '' : 'id="bWarm"'} cx="${bx}" cy="${by}" r="${br * 1.3}" fill="url(#gGlowBeam${thumb ? '' : lightTint(L, run)})" ${thumb ? 'style="mix-blend-mode:screen" ' : ''}pointer-events="none"/>`;
  }
  if (thumb) return s + night + glow;
  // in the dark, the picture's sides fade into the dark beside it (on a phone wider than the picture, and sideways), so the
  // light held near a side falls off over the join as it does in the room, with no edge where the picture ends
  // Under it all, the dark ground beside the picture: the tint is multiplied into what lies under it, and over nothing its amber
  // would show as it is (bright bars at the sides)
  if (beamOn) s = `<rect x="-${VW * 4}" y="-${VH * 4}" width="${VW * 9}" height="${VH * 9}" fill="#030208" pointer-events="none"/>` + s
    + '<defs><linearGradient id="dkSide"><stop offset="0" stop-color="#030208"/><stop offset="1" stop-color="#030208" stop-opacity="0"/></linearGradient></defs>'
    + `<rect id="dkL" width="${dkW}" height="${VH}" fill="url(#dkSide)" pointer-events="none"/><rect id="dkR" width="${dkW}" height="${VH}" fill="url(#dkSide)" transform="translate(${VW} 0) scale(-1 1)" pointer-events="none"/>`;
  // glints on things still to be picked up, now and then
  if (S.glint && !dark) for (const sp of E.spotsIn(L, run, view)) {
    if (!sp.glint) continue;
    const st = L.steps.find(x => x.spot === sp.id && x.kind === 'take');
    if (!st || run.done[st.id] || (st.needs || []).some(n => !run.done[n])) continue;
    const [gx, gy] = boxAt(L, view, sp.glint), delay = ((gx * 7 + gy * 3) % 40) / 10;
    s += `<path class="glint" style="animation-delay:${delay}s" d="M${gx} ${gy - 8}l1.8 6.2 6.2 1.8-6.2 1.8-1.8 6.2-1.8-6.2-6.2-1.8 6.2-1.8z" fill="#fff8e0"/>`;
  }
  // the spots: biggest first, so a small thing on a big one stays tappable
  const spots = E.spotsIn(L, run, view).map(sp => [sp, E.spotHit(L, run, sp)]).sort((a, b) => b[1][2] * b[1][3] - a[1][2] * a[1][3]);
  const side = boxSide(L, view), big = side >= 0 ? boxGrow(spots.map(q => q[1])) : null;
  spots.forEach(([sp, r], i) => { const [x, y, w, h] = big ? big[i] : r; s += side >= 0 ? `<path class="hit" data-spot="${sp.id}" d="${Box3D.hitPath(side, [x, y, w, h], lidUp(L, run))}"/>` : `<rect class="hit" data-spot="${sp.id}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>`; });
  return { s, night, glow, leaf, tint };
}
const thumbSvg = (L, tid) => `<svg viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sceneMarkup(L, E.freshRun(L), L.walls[0], { thumb: true, tid })}</svg>`;

// ---------- screens ----------
// stepping into a kind, and back out: one continuous move. The screen you leave grows towards you (stepping in) or
// draws back (stepping out) as it fades, and the next settles in behind it; the header stays where it is. Snapshots
// moved by the compositor, so nothing is drawn again while it runs. Still, it is skipped: the screen just changes
function move(dir, go) {
  if (still() || !document.startViewTransition) { go(); return; }
  const root = document.documentElement; root.dataset.move = dir;
  document.startViewTransition(go).finished.finally(() => { delete root.dataset.move; });
}
function show(screen) {
  S.screen = screen; document.body.dataset.screen = screen;
  $('cap').classList.remove('on'); clearTimeout(capT);   // words said in one room never stay into the next screen or room
  for (const id of ['home', 'levels', 'play']) $(id).hidden = id !== screen;
  // Back, and the ? beside it, only where there is somewhere to go back from: the main screen has the rules in the Menu (and the ? key)
  for (const id of ['backBtn', 'rulesBtn']) $(id).classList.toggle('gone', screen === 'home');
  if (screen !== 'play') stopClock();
  save();
  syncBack();   // the phone's Back: see below
}

// the main screen: a doorway for each kind, swiped between
let door = 0;
function goHome() {
  show('home'); setTitle('LILAC LANTERN');
  $('doors').innerHTML = E.TYPE_ORDER.map((t, i) => {
    const ls = E.levelsOf(t), got = ls.filter(L => S.esc[L.id]).length;
    return `<button class="door" data-type="${t}" data-i="${i}" aria-label="${E.TYPES[t].name}: ${got} of ${ls.length} built ${ls.length === 1 ? 'level' : 'levels'} escaped"><div class="arch">${thumbSvg(ls[0], t)}<i class="shade"></i></div><span class="num">${got} of ${ls.length} escaped</span><b>${E.TYPES[t].name}</b><p>${E.TYPES[t].says}</p></button>`;
  }).join('');
  $('doorDots').innerHTML = E.TYPE_ORDER.map((t, i) => `<button data-i="${i}" aria-label="${E.TYPES[t].name}"></button>`).join('');
  door = Math.max(0, E.TYPE_ORDER.indexOf(S.type));
  requestAnimationFrame(() => { centreDoor(door, false); markDoor(); shapeDoors(); });
  markDoor();
}
// a doorway brought to the middle by a tap or key stays chosen while the row slides there (the scroll on the way passes others)
let aim = null, aimT = 0;
function centreDoor(i, smooth = true) {
  const d = $('doors').children[i]; if (!d) return;
  aim = i; clearTimeout(aimT); aimT = setTimeout(() => { aim = null; followScroll(); }, 900);
  const box = $('doors');
  box.scrollTo({ left: d.offsetLeft - (box.clientWidth - d.offsetWidth) / 2, behavior: smooth && !still() ? 'smooth' : 'auto' });
  door = i; markDoor();
}
// the doorways shrink and fade with their distance from the middle, frame by frame as the row moves, so a swipe has no jumps
let shapeQueued = false;
// on a wide screen all the doorways fit in a row and nothing slides: the chosen one stands forward
const rowFits = () => { const b = $('doors'); return b.scrollWidth <= b.clientWidth + 1; };
function shapeDoors() {
  shapeQueued = false;
  const box = $('doors'), c = box.scrollLeft + box.clientWidth / 2, fits = rowFits();
  // every place is read before anything is set: a read after a write makes the browser restyle and lay out again, once per doorway
  const offs = [...box.children].map(d => fits ? 0 : (d.offsetLeft + d.offsetWidth / 2 - c) / (d.offsetWidth + 16));   // -1 one place left .. +1 one place right
  for (const [i, d] of [...box.children].entries()) {
    const off = offs[i], k = fits ? (i === door ? 0 : .6) : Math.min(1, Math.abs(off));
    d.style.setProperty('--k', k.toFixed(4)); d.style.setProperty('--px', (Math.max(-1, Math.min(1, off)) * -18).toFixed(2));
    const dot = $('doorDots').children[i]; if (dot) dot.style.setProperty('--on', (1 - k).toFixed(4));
  }
}
const queueShape = () => { if (!shapeQueued) { shapeQueued = true; requestAnimationFrame(shapeDoors); } };
function markDoor() {
  [...$('doors').children].forEach((d, i) => { d.classList.toggle('side', i !== door); d.setAttribute('aria-current', i === door); });
  [...$('doorDots').children].forEach((d, i) => d.classList.toggle('on', i === door));
  $('doorPrev').disabled = door === 0; $('doorNext').disabled = door === E.TYPE_ORDER.length - 1;
  S.type = E.TYPE_ORDER[door];
  $('home').dataset.at = door;   // side by side, Step in stands under the chosen room
  if (rowFits()) shapeDoors();
}
function nearestDoor() {
  const box = $('doors'), c = box.scrollLeft + box.clientWidth / 2;
  let best = door, bd = 1e9;
  [...box.children].forEach((d, i) => { const k = Math.abs(d.offsetLeft + d.offsetWidth / 2 - c); if (k < bd) { bd = k; best = i; } });
  return best;
}
// only while the main screen shows: hiding it resets the row's scroll, which must not choose a kind
const followScroll = () => { if ($('home').hidden || rowFits()) return; const best = nearestDoor(); if (best !== door) { door = best; markDoor(); } };
$('doors').addEventListener('scroll', () => {
  if ($('home').hidden) return;
  queueShape();
  if (aim !== null) { if (nearestDoor() === aim) { aim = null; clearTimeout(aimT); } return; }
  followScroll();
}, { passive: true });
// when the row comes to rest, the doorway in the middle is the one chosen, whatever moved it
$('doors').addEventListener('scrollend', () => { aim = null; clearTimeout(aimT); followScroll(); });
$('doors').addEventListener('click', e => {
  const d = e.target.closest('.door'); if (!d) return;
  if (+d.dataset.i === door) { SND.tap(); move('in', () => goLevels(d.dataset.type)); } else { SND.tap(); centreDoor(+d.dataset.i); }
});
$('doorPrev').onclick = () => { SND.tap(); centreDoor(Math.max(0, door - 1)); };
$('doorNext').onclick = () => { SND.tap(); centreDoor(Math.min(E.TYPE_ORDER.length - 1, door + 1)); };
$('doorDots').addEventListener('click', e => { const b = e.target.closest('button'); if (b) centreDoor(+b.dataset.i); });
$('enter').onclick = () => { SND.tap(); const t = E.TYPE_ORDER[door]; move('in', () => goLevels(t)); };

// one kind's levels, along a lantern path; the last stop says how many are still to come
// a level escaped has its lantern lit beside it (the words under it already say so: Best, or Escaped)
const LIT = '<span class="lit" aria-hidden="true"><svg viewBox="0 0 22 34" width="22" height="34"><path d="M11 0v5" stroke="#8a6a2a" stroke-width="2"/><path d="M5 6h12l-2 4H7z" fill="#8a6a2a"/><rect x="5" y="10" width="12" height="16" rx="2" fill="#ffd98a"/><path d="M5 10h12v16H5zM11 10v16" fill="none" stroke="#5a3e10" stroke-width="1.6"/><path d="M4 26h14l-2 4H6z" fill="#8a6a2a"/></svg></span>';
// fireflies behind the path: two in the empty side of each level's row (the other column), drifting inside that space,
// so never over a name or its words; on a screen wider than the path, a few more at the sides. Those scrolled out of
// sight are paused
let ffSeen = null;
function fireflies(type, w, n, xs, ys) {
  const bg = $('lvbg'); bg.className = $('path').className = '';
  bg.classList.add(type); $('path').classList.add('path', type);
  let seed = 7; const rnd = (a, b) => { seed = (seed * 9301 + 49297) % 233280; return a + seed / 233280 * (b - a); };
  const one = (x, y, hw, hh) => `<i class="ff" style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;--t:${rnd(16, 28).toFixed(1)}s;--d:-${rnd(0, 20).toFixed(1)}s;--o:${rnd(.6, 1).toFixed(2)};--g:${rnd(2.5, 5).toFixed(1)}s;--e:-${rnd(0, 4).toFixed(1)}s;--ax:${rnd(-hw, hw).toFixed(0)}px;--ay:${rnd(-hh, hh).toFixed(0)}px;--bx:${rnd(-hw, hw).toFixed(0)}px;--by:${rnd(-hh, hh).toFixed(0)}px"></i>`;
  // the free side of a row: across, between the level's own words (75 px either side of it) and the screen's edge;
  // down, from the bottom of the words of the level above to the top of the level below, as drawn (a long name or lock line takes two lines)
  const P = $('path').getBoundingClientRect(), nodes = [...$('path').querySelectorAll('.node')], edge = (el, k) => el.getBoundingClientRect()[k] - P.top;
  const bottomOf = n => Math.max(...[...n.children].map(c => edge(c, 'bottom')));
  const topOf = n => Math.min(edge(n, 'top'), ...[...n.children].map(c => edge(c, 'top')));   // its number sits above its window
  let f = '';
  for (let i = 0; i < n; i++) {
    const c = w - xs(i), room = Math.abs(c - xs(i)) - 75 - 16, hw = Math.max(0, Math.min(46, room - 11));
    const top = (i ? bottomOf(nodes[i - 1]) : 0) + 14, bot = (i + 1 < n ? topOf(nodes[i + 1]) : ys(i) + 200) - 14, fly = 18, gap = bot - top - 2 * (fly + 11);
    if (room < 22 || gap < 0) continue;
    // four to a row (fewer where it is short), spread down the free side, each drifting a little way inside it
    const k4 = Math.max(1, Math.min(4, Math.floor(gap / 40) + 1));
    for (let k = 0; k < k4; k++) f += one(c + (k % 2 ? 1 : -1) * hw / 3, top + fly + 11 + (k4 > 1 ? k * gap / (k4 - 1) : gap / 2), hw * .6, fly);
  }
  $('path').insertAdjacentHTML('afterbegin', f);   // first, so the path's line and the levels are drawn over them
  // wide screens: the sides, outside the path's column
  const side = ($('levels').clientWidth - w) / 2; let g = '';
  if (side >= 70) for (let k = 0; k < 6; k++) { const left = k % 2 === 0, x = left ? rnd(20, side - 30) : side + w + rnd(30, side - 20); g += one(x, rnd(80, ($('levels').clientHeight || 600) - 80), 24, 40); }
  bg.innerHTML = g;
  if (ffSeen) ffSeen.disconnect();
  if ('IntersectionObserver' in window) { ffSeen = new IntersectionObserver(es => { for (const e of es) e.target.classList.toggle('off', !e.isIntersecting); }, { root: $('pathwrap') }); for (const el of $('path').querySelectorAll('.ff')) ffSeen.observe(el); }
}
const STEP_Y = 220;
function goLevels(type) {
  S.type = type; show('levels');
  const ls = E.levelsOf(type), got = ls.filter(L => S.esc[L.id]).length;
  setTitle(E.TYPES[type].name.toUpperCase(), `${got} of ${ls.length} escaped`);
  const now = ls.find(L => unlocked(L) && !S.esc[L.id]);
  const nodes = ls.map(L => {
    const open = unlocked(L), b = S.best[L.id], r = S.runs[L.id];
    const cls = !open ? 'lock' : S.esc[L.id] ? 'done' : L === now ? 'now' : '';
    const keep = n => n.replace(/ (\S+)$/, '\u00a0$1');   // no lone last word: "The Clockmaker's / Shop" cannot happen
    const line = !open ? `Escape ${keep(prevOf(L).name)} first` : b ? `Best ${E.fmtTime(b.t)} \u00b7 ${b.h ? plural(b.h, 'hint') : 'no hints'}` : S.esc[L.id] ? 'Escaped' : r && !r.escaped && (r.elapsed || Object.keys(r.done).length) ? `In progress \u00b7 ${E.fmtTime(r.elapsed)}` : 'Next to escape';
    return { html: `<button class="node ${cls}" data-level="${L.id}" ${open ? '' : 'disabled'}>${S.esc[L.id] ? LIT : ''}<span class="win">${thumbSvg(L, L.id)}</span><span class="n">${L.n}</span><b>${keep(L.name)}</b><span class="s">${line}</span></button>` };
  });
  if (ls.length < E.PLANNED) nodes.push({ html: `<div class="node soon" aria-label="More levels coming later: ${ls.length} of ${E.PLANNED} built so far"><span class="win"></span><span class="n">${ls.length + 1}</span><b>Coming later</b><span class="s">${ls.length} of ${E.PLANNED} built so far</span></div>` });
  const w = Math.min(412, $('levels').clientWidth || 412), xs = i => (i % 2 ? .68 : .32) * w, ys = i => 24 + i * STEP_Y, h = ys(nodes.length - 1) + 200;
  $('path').style.height = h + 'px';
  $('path').innerHTML = nodes.map((n, i) => n.html.replace(/^<(button|div) class="node/, `<$1 style="left:${xs(i)}px;top:${ys(i)}px" class="node`)).join('');
  // the path runs from under one stop's words to the top of the next window: from where its words end as laid out (a name
  // or a note on two lines, or the phone's large text, ends lower; a fixed place put the dots through the letters)
  const bot = [...$('path').children].map((e, i) => Math.max(ys(i) + 172, ys(i) + e.offsetHeight + 10));
  let d = '';
  for (let i = 1; i < nodes.length; i++) { const y0 = bot[i - 1], y1 = ys(i) - 8, k = Math.min(40, (y1 - y0) / 2); d += `M${xs(i - 1)} ${y0} C ${xs(i - 1)} ${y0 + k}, ${xs(i)} ${y1 - k}, ${xs(i)} ${y1}`; }
  $('path').insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 ${w} ${h}" style="height:${h}px" aria-hidden="true"><path d="${d}" fill="none" stroke="#ffcf7a" stroke-opacity=".38" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round"/></svg>`);
  fireflies(type, w, nodes.length, xs, ys);
  const nowEl = now && $('path').querySelector(`[data-level="${now.id}"]`);
  $('pathwrap').scrollTop = nowEl ? Math.max(0, nowEl.offsetTop - 120) : 0;
  capAhead();
}
$('path').addEventListener('click', e => { const b = e.target.closest('[data-level]'); if (b && !b.disabled) { SND.tap(); goPlay(b.dataset.level); } });

function goPlay(id) {
  S.cur = id; const L = LV();
  if (S.runs[id] && S.runs[id].escaped) S.runs[id] = E.freshRun(L);
  const run = RUN();
  // the blurred room without its filters (grain, wood, cloth, soft shadows): under a 28px blur at 38% light they cannot be
  // seen, and drawing them at the phone's full resolution made the first close-up's long frame (raster)
  document.body.classList.remove('bdset');
  { const bd = bdLayers(); bd._t.innerHTML = ownIds(thumbSvg(L, 'bd').replace(/\sfilter="url\(#[^"]+\)"/g, ''), 'bdT'); bdRunDrop(bd); bdShow(false); }
  show('play');
  beam = { x: 180, y: 300 };
  drawAll();
  if (!run.elapsed && !Object.keys(run.done).length) cap(L.intro, 3400);
  startClock();
  clearTimeout(capSoon); capSoon = setTimeout(capAhead, 1000);   // not while the room comes up
}

// ---------- playing ----------
let beam = { x: 180, y: 300 };
const isWall = v => LV().walls.includes(v);
let tuneAt = null;   // the music box's tune plays as you come to look through its glass, not again while you stay
// the room's picture now; with a box in 3D, the room under it and what you tap (in #scene), and the light and the glints
// that go over the box
// the backdrop holds its drawings, each built once: the level's blurred room, and a box's room run on round the picture,
// one for each wall of the box (bd._rs, by wall and what is done; bd._r: the one for the wall now). The blurred one, when not
// shown, is left out of drawing, its styles and layout kept (bdShow); the walls' rooms each lie on a layer of their own,
// drawn at opacity 0. So going into a close-up and back, or turning the box, builds and styles nothing anew (some 1500
// elements, or a whole room: a long frame on a phone). The rooms run on come first, the blurred one last
function bdLayers() {
  const bd = $('backdrop');
  if (!bd._t) { bd.innerHTML = '<div class="bdl bt"></div>'; bd._t = bd.firstChild; bd._r = null; bd._rs = new Map(); }
  return bd;
}
function bdRunDrop(bd, keep) { for (const [k, l] of bd._rs) if (!keep || !keep(k)) { l.remove(); bd._rs.delete(k); } if (bd._r && !bd._r.isConnected) bd._r = null; }
// both stay in the page, so each drawing's own ids (its gradients, patterns, clips) get a prefix: what the picture and the box
// point to never finds the backdrop's copies, which may be drawn differently (the thumbnail's)
const ownIds = (svg, p) => { const ids = [...new Set([...svg.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]))]; if (!ids.length) return svg;
  const re = new RegExp('(url\\(#|href="#|\\bid=")(' + ids.map(i => i.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?=[")])', 'g'); return svg.replace(re, '$1' + p + '$2'); };
// the one not shown is left out of the drawing altogether (content-visibility: its styles and layout are kept, so showing
  // it again builds nothing; at opacity 0 alone it was still drawn: on the phone, the first close-up's long frame was raster)
function bdShow(run) { const bd = bdLayers(); bd._t.style.opacity = run ? 0 : ''; bd._t.style.contentVisibility = run ? 'hidden' : '';
  for (const l of bd._rs.values()) l.style.opacity = run && l === bd._r ? '' : 0; }   // the walls' rooms: drawn already, on layers of their own (fit.css): showing another changes its opacity only
// a box's room runs on round the picture on a wide screen: where the blurred backdrop would be, the same wall and
// table, lined up with the picture and mirrored at its sides (no seam)
function backRun() {
  if (!S || !S.cur || document.body.dataset.screen !== 'play') return; const bd = bdLayers();
  const L = LV(), run = RUN();
  const on = !!(L.type === 'boxes' && L.walls.includes(run.view) && ($('stage').getBoundingClientRect().width < innerWidth - 1 || document.body.classList.contains('bars')));
  bd.classList.toggle('run', on); document.body.classList.toggle('runon', on);
  if (!on) { bdShow(false); return; }
  const now = bdKey(L, run, run.view); bdRunDrop(bd, k => { const [a, , c] = k.split('|'), [x, , z] = now.split('|'); return a === x && c === z; });   // what is done changed: drawn again
  bd._r = bd._rs.get(now) || bdRoom(bd, L, run, run.view); bdShow(true);
  const r = $('scene').getBoundingClientRect(), vw = $('view').getBoundingClientRect(); if (!r.width) return;
  bd.style.setProperty('--vt', vw.top.toFixed(1) + 'px'); bd.style.setProperty('--vb', vw.bottom.toFixed(1) + 'px');   // the view's own fades, top and foot, carry on at the sides
  const k = r.width / vb[2], x0 = vb[0] - r.left / k, y0 = vb[1] - r.top / k;
  bd._box = [x0, y0, innerWidth / k, innerHeight / k].map(n => +n.toFixed(2)).join(' ');
  for (const q of bd._rs.values()) if (q.firstChild.getAttribute('viewBox') !== bd._box) q.firstChild.setAttribute('viewBox', bd._box);   // all framed alike: a turn only shows another
  bdAhead();
}
const bdKey = (L, run, view) => [L.id, view, Object.keys(run.done).length].join('|');
// a wall's room run on: the same room as the picture, drawn the same way (a thumbnail's simpler drawing would show a step
// where they meet); without what is tapped or glints on the box, which the picture covers here anyway. What lies over the box
// is a layer of its own in the picture (its glow screens onto nothing there): kept apart here too, or the light differs
function bdRoom(bd, L, run, view) {
  const { m, over } = roomNow(L, view === run.view ? run : { ...run, view }), room = (m.s + `<g style="isolation:isolate">${over}</g>`).replace(/<path class="(hit|glint)"[^>]*\/>/g, '').replace(/\bbx(Room\d*|Tile)\b/g, 'bk$1');
  const l = document.createElement('div'); l.className = 'bdl rn';
  l.innerHTML = `<svg viewBox="${bd._box || '0 0 360 640'}" preserveAspectRatio="none" aria-hidden="true">${room}</svg>`;
  bd._t.before(l); bd._rs.set(bdKey(L, run, view), l); return l;
}
// the walls a turn comes to, built ahead while nothing moves (one in each quiet moment), and drawn unseen at opacity 0,
// so they are styled, laid out and drawn already: a turn then only shows another (before, the end of each turn built and styled the next
// wall's room in its last frame, a long frame on a phone)
let bdIdle = 0, bdWait = 0;   // bdWait: as capWait
function bdAhead() {
  if (bdIdle) return;
  const ric = window.requestIdleCallback || (f => setTimeout(() => f({ timeRemaining: () => 20 }), 300));
  bdIdle = ric(dl => {
    bdIdle = 0; const bd = $('backdrop');
    if (document.body.dataset.screen !== 'play' || !bd.classList.contains('run') || document.hidden || !S.cur) return;
    if (busy || bxDrag || performance.now() - capTouch < 600 || dl.timeRemaining() < 15 && ++bdWait < 5) { setTimeout(bdAhead, 250); return; }
    bdWait = 0;
    const L = LV(), run = RUN(), i = L.walls.indexOf(run.view); if (i < 0) return;
    const w = [L.walls[(i + 1) % 4], L.walls[(i + 3) % 4], L.walls[(i + 2) % 4]].find(v => !bd._rs.has(bdKey(L, run, v)));
    if (!w) return;
    bdRoom(bd, L, run, w).style.opacity = 0;   // styled, laid out and drawn unseen (the next frame)
    requestAnimationFrame(() => requestAnimationFrame(bdAhead));
  });
}
function roomNow(L, run) {
  const live = boxLive(L, run.view), m = sceneMarkup(L, run, run.view, { live }); let over = '';
  if (live) { const sp = Scenes.boxSplit(m.s), hits = []; if (sp) { over = sp.over.replace(/<path class="hit"[^>]*\/>/g, h => { hits.push(h); return ''; }); m.s = sp.under + hits.join(''); } }
  return { m, over };
}
let drawnFor = null;
function drawScene() {
  const L = LV(), run = RUN(); queueMicrotask(syncBack);
  const here = L.id + ':' + run.view; if (L.tune && run.view === 'comb' && tuneAt !== here) SND.tune(L.tune); tuneAt = here;
  const { m, over } = roomNow(L, run);
  const put = drawnFor === here ? repaint : (el, h) => { el.innerHTML = h; }; drawnFor = here;   // the same view again: only what changed in it
  put($('scene'), m.s); put($('leaf'), m.leaf || ''); $('leaf').toggleAttribute('hidden', !m.leaf); put($('night'), m.night); put($('warm'), m.glow); put($('tint'), m.tint || ''); $('tint').toggleAttribute('hidden', !m.tint);
  $('night').toggleAttribute('hidden', !m.night); $('warm').toggleAttribute('hidden', !m.glow);   // no layers, and no blending, in a lit room (an svg has no .hidden)
  $('scene').setAttribute('aria-label', L.views[run.view].name);
  // in the dark with a light, a finger drags the light: the browser must not take the drag as a scroll
  $('scene').classList.toggle('beam', E.isDark(L, run, run.view) && lightR(L, run) > 0);
  // a match is the only light: it burns down, goes out, and the next is struck
  const burn = !still() && E.isDark(L, run, run.view) && lightR(L, run) > 0 && Object.entries(L.light || {}).filter(([it]) => run.items.includes(it)).sort((a, b) => b[1] - a[1])[0]?.[0] === 'matches';
  for (const id of ['night', 'warm', 'scene']) $(id).classList.toggle('burn', burn);
  $('scene').classList.toggle('boxw', L.type === 'boxes' && L.walls.includes(run.view));   // a finger turns the box: the browser must not take the swipe
  $('zoomOut').hidden = isWall(run.view);
  fitScene();
  const wi = L.walls.indexOf(run.view), wall = E.route(L, run.view).wall;
  $('turnL').disabled = $('turnR').disabled = wi < 0;
  $('viewName').textContent = L.views[run.view].name;
  $('dots').innerHTML = L.walls.map(w => `<i class="${w === wall ? 'on' : ''}"></i>`).join('');
  boxShow(L, run, over);   // a box: the 3D box at rest on this side, or put away
}
const SLOTS = 4;
function drawShelf(pop) {
  const L = LV(), run = RUN();
  let h = '';
  for (let i = 0; i < SLOTS; i++) {
    const it = run.items[i];
    h += it ? `<button class="slot${run.held === it ? ' held' : ''}${it === pop ? ' pop' : ''}" data-item="${it}" aria-pressed="${run.held === it}" aria-label="${L.items[it].name}${run.held === it ? ', held' : ''}">${Art.icon(it)}</button>` : '<div class="slot" aria-hidden="true"></div>';
  }
  $('inv').innerHTML = h;
}
function drawTop() {
  const L = LV(), run = RUN();
  setTitle(L.name.toUpperCase(), `${E.TYPES[L.type].name} \u00b7 ${L.n}`);
  $('clock').textContent = E.fmtTime(run.elapsed);
  $('hintN').textContent = run.hintsUsed ? ` \u00b7 ${run.hintsUsed}` : '';
  $('hintBtn').setAttribute('aria-label', `Hint (${plural(run.hintsUsed, 'hint')} opened so far)`);
}
function drawAll(pop) { drawScene(); drawShelf(pop); drawTop(); }

// an animation that never holds the game up: a background tab may slow it to a crawl
const anim = (el, kf, o) => Promise.race([el.animate(kf, o).finished.catch(() => {}), new Promise(r => setTimeout(r, o.duration + (o.delay || 0) + 120))]);

// ---------- an item seen going where it is used, and coming off the room onto the shelf ----------
// A copy of the item's own drawing flies between its place on the shelf and the thing in the room, grows or shrinks to
// the size it is drawn there, and does what it does: a key goes in and turns, a rag wipes, scissors snip, a needle pokes.
// Only then does the room show what changed. With reduced motion (or the tests' fast mode) the room just changes.
const ACTS = {
  // a winder, crank, knob or coin: wound round, clockwise, a half turn at a time with a moment to grip again between, and
  // left a quarter on from where it started, as the room draws it
  turn: [[0, ''], [.14, ' scale(.8)'], [.34, ' scale(.8) rotate(180deg)'], [.42, ' scale(.8) rotate(180deg)'], [.62, ' scale(.8) rotate(360deg)'], [.7, ' scale(.8) rotate(360deg)'], [1, ' scale(.8) rotate(450deg)'], 1250],
  unlock: [[0, ''], [.3, ' scale(.8)'], [.65, ' scale(.8) rotate(-90deg)'], [1, ' scale(.8)'], 620],   // a key: lined up with the slot it goes in, turns a quarter and back, and hangs
  place: [[0, ' translateY(-10px)'], [.6, ' translateY(3px) scale(.96)'], [1, ''], 260],
  wipe: [[0, ''], [.2, ' translateX(-16px) rotate(-10deg)'], [.45, ' translateX(16px) rotate(10deg)'], [.7, ' translateX(-12px) rotate(-6deg)'], [1, ''], 600],
  cut: [[0, ''], [.3, ' rotate(-16deg)'], [.55, ' rotate(6deg)'], [.8, ' rotate(-16deg)'], [1, ''], 400],
  poke: [[0, ''], [.5, ' translate(8px,-8px) scale(.82)'], [1, ''], 320],
  pour: [[0, ''], [.3, ' rotate(-55deg)'], [.8, ' rotate(-55deg)'], [1, ''], 680],
  hook: [[0, ''], [.4, ' translateY(-22px) rotate(-24deg)'], [.7, ' translateY(12px)'], [1, ''], 480],
  hold: [[0, ''], [.5, ' scale(1.08)'], [1, ''], 460],
  screw: [[0, ''], [.25, ' rotate(-16deg)'], [.5, ' rotate(12deg)'], [.75, ' rotate(-8deg)'], [1, ''], 520],   // a bulb: twisted into its socket, and left as it hangs
};
const actOf = (it, act) => act || (/key/i.test(it) ? 'turn' : 'place');
// where a thing lies to be picked up: on a box, on its face as it is turned towards you (the flat drawing's place is beside it)
function takeBox(L, run, sp) {
  const [x, y, w, h] = E.spotHit(L, run, sp), m = $('scene').getScreenCTM(), q = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(p => PT(m, boxAt(L, sp.view, p))), c = PT(m, boxAt(L, sp.view, [x + w / 2, y + h / 2]));
  const bw = Math.max(...q.map(p => p.x)) - Math.min(...q.map(p => p.x)), bh = Math.hypot(q[3].x - q[0].x, q[3].y - q[0].y);
  return { x: c.x - bw / 2, y: c.y - bh / 2, w: bw, h: bh };
}
function spotBox(L, run, sp) {
  const [x, y, w, h] = E.spotHit(L, run, sp), m = $('scene').getScreenCTM(), a = new DOMPoint(x, y).matrixTransform(m), b = new DOMPoint(x + w, y + h).matrixTransform(m);
  return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y };
}
const slotOf = it => document.querySelector(`#inv .slot[data-item="${it}"]`);
// a thing in the room's own light (the darkroom's red safelight): it is seen in that light while it is in the room
const redLit = () => { const L = LV(), run = RUN(); return !!(L && L.redLight && run && run.done[L.redLight]); };
function flyer(it, x, y, w, inRoom = false) {
  const f = document.createElement('div'); f.className = 'flyer' + (inRoom && redLit() ? ' red' : ''); f.innerHTML = Art.icon(it);
  Object.assign(f.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: w + 'px' }); document.body.append(f); return f;
}
// the size an item is drawn at over a thing in the room: about as big as the thing, within reason
const drawnSize = (b, k = 1) => Math.max(36, Math.min(104, Math.min(b.w, b.h) * .9 * k));
// a point in the room's units, with a size and angle ([x, y, w, r], w null: as big as the spot makes it), on screen: {x, y, w, r}
function onScreen(a) {
  if (!a) return null; const m = $('scene').getScreenCTM(), q = new DOMPoint(a[0], a[1]).matrixTransform(m);
  return { x: q.x, y: q.y, w: a[2] == null ? null : a[2] * m.a, r: a[3] == null ? null : a[3] };
}
// turning round its own shaft: [offset, degrees] along the turn, with the flyer's own path (it grows a little smaller as it goes
// in). A key shows its face as it flies, turns edge on just before the hole (fly: the share of the flight it takes), so that its
// bit goes in upright, in line with the keyhole's slot, as a real key does; in, it turns a quarter, until its bow faces you, and
// stays so, as the room draws it in its lock. A winder: two whole turns, a half at a time with a moment to grip again between,
// and it ends flat, as it came (a quarter on from where it started, as the room draws it)
const ROLL = {
  unlock: { fly: .35, f: [[0, ''], [.3, ' scale(.8)'], [1, ' scale(.8)'], 860], path: [[0, 90], [.32, 90], [.88, 0], [1, 0]] },
  turn: { fly: 0, f: [[0, ''], [.12, ' scale(.8)'], [1, ' scale(.8)'], 1700], path: [[0, 0], [.12, 0], [.3, 180], [.36, 180], [.54, 360], [.6, 360], [.78, 540], [.84, 540], [1, 720]] },
};
// half the width of each one's round shaft, in its 48-unit drawing, measured from the drawings just outside the hole (the hive
// key's neck, the winders' stems): it is round, so it keeps its width all the way round
const SHAFT = { doorKey: 1.8, shopKey: 1.8, drawerKey: 1.8, yardKey: 1.8, darkKey: 1.8, moonKey: 2, sunKey: 3, noteKey: 3, cupKey: 1.5, squareKey: 3, chestKey: 2.85,
  boardKey: 1.5, hiveKey: 2, windKey: 2, winder: 2.8, mbWinder: 3.1 };
// what lies across the shaft (bow, bit, wings) narrows as it turns towards edge on and widens again, never thinner than the
// metal (EDGE of its width), a little darker as its edge and back come round; the axis is the shaft's own middle line, through
// the point where it meets the hole, so that line stays put. The shaft itself is a strip of the drawing along that line that
// does not change
const EDGE = .18;
// a bow with a hole in it is solid metal seen edge on: how far back from the lock it reaches along the shaft, from and to (the same
// units). There a piece of the shaft, drawn out that long, covers it as it comes edge on
const RING = Object.assign({ cupKey: [22.7, 7.7], boardKey: [26.2, 13.2] }, ...['doorKey', 'shopKey', 'drawerKey', 'yardKey', 'darkKey'].map(k => ({ [k]: [27, 9.4] })));
function keyRoll(f, it, ins, R, fly0, filt) {
  const u = ins.u, o = ins.at, h = SHAFT[it] || 0, deg = Math.PI / 180;
  const phi = Math.atan2(u[1], u[0]) / deg, pc = (x, y) => `${(x / 48 * 100).toFixed(2)}% ${(y / 48 * 100).toFixed(2)}%`;
  const svg = f.firstElementChild, wrap = document.createElement('div'); wrap.style.cssText = `position:absolute;inset:0;transform-origin:${pc(...o)}`; f.prepend(wrap); wrap.append(svg);
  const look = t => { const c = Math.cos(t * deg), s = Math.max(Math.abs(c), EDGE); return { transform: `rotate(${phi.toFixed(2)}deg) scaleY(${s.toFixed(3)}) rotate(${(-phi).toFixed(2)}deg)`, filter: `brightness(${(.86 + .14 * c).toFixed(3)})` }; };
  const along = P => { const ks = []; for (let i = 0; i < P.length - 1; i++) { const [o0, t0] = P[i], [o1, t1] = P[i + 1], n = Math.max(1, Math.ceil(Math.abs(t1 - t0) / 10)); for (let j = 0; j < n; j++) ks.push([o0 + (o1 - o0) * j / n, t0 + (t1 - t0) * j / n]); }
    return ks.concat([P.at(-1)]); };
  // a strip of the drawing along the shaft, from a to b along it from the lock
  const strip = (a, b) => { const H = h + .25, n = [-u[1] * H, u[0] * H], at = (d, q) => pc(o[0] + u[0] * d + n[0] * q, o[1] + u[1] * d + n[1] * q), e = svg.cloneNode(true);
    Object.assign(e.style, { position: 'absolute', inset: 0, filter: fly0 || 'none', visibility: '', clipPath: `polygon(${at(a, 1)}, ${at(b, 1)}, ${at(b, -1)}, ${at(a, -1)})` }); f.append(e); return e; };
  const ring = RING[it], k = ring && (ring[0] - ring[1]) / 3, solid = ring && strip(-4, -1), shows = c => Math.max(0, Math.min(1, (.45 - Math.abs(c)) / .25));
  if (solid) Object.assign(solid.style, { opacity: 0, transformOrigin: pc(...o), transform: `rotate(${phi.toFixed(2)}deg) translateX(${((4 * k - ring[0]) / 48 * 100).toFixed(2)}%) scaleX(${k.toFixed(3)}) rotate(${(-phi).toFixed(2)}deg)` });
  const both = (P, o) => { wrap.animate(P.map(([offset, t]) => ({ offset, ...look(t) })), o); if (solid) solid.animate(P.map(([offset, t]) => ({ offset, opacity: shows(Math.cos(t * deg)) })), o); };
  const band = h ? strip(-400, 400) : null;
  return {
    // in flight its face shows; just before the hole it turns to where its turn starts
    fly: dur => { const t = R.path[0][1]; if (t) both(along([[0, 0], [1 - R.fly, 0], [1, t]]), { duration: dur, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' }); },
    turn: d => { both(along(R.path), { duration: d, easing: 'ease-in-out', fill: 'forwards' }); if (band) band.animate([{ filter: fly0 || 'none' }, { filter: filt || 'none' }], { duration: d * .3, fill: 'forwards' }); },
    end: () => { band?.remove(); solid?.remove(); wrap.getAnimations().forEach(x => x.cancel()); f.prepend(svg); wrap.remove(); },
  };
}
// the star key: its end is a star, as its hole is, so it is never cut off at the hole. It comes straight to the hole, lined up with
// it as the box's side lies (its star on the hole's own star); then the room's own drawing of it (Scenes.starKeyIn) takes over, on
// that side: in it goes, a quarter turn and back, and it stays as the room then draws it
const STAR_TURN = [[0, 0, 0], [.3, 1, 0], [.62, 1, 90], [.94, 1, 0], [1, 1, 0]], STAR_MS = 860;   // when, how far in, degrees turned
async function starTurn(f, x0, y0, w0) {
  const L = LV(), [x, y] = Scenes.exitAt(L), s = Scenes.starScale(L), side = B3 && B3.host.style.display !== 'none' && B3.host.querySelector('[data-lock="starKey"]')?.closest('.bx-plane');
  if (!side) return null;
  // the flight's end as a matrix: the key's star (38.6, 24 before its tilt) on the hole, its shaft hanging, on the box's own slant
  const at = (a, b) => onScreen(onBox(L, RUN().view, [a, b])), to = at(x, y), px = at(x + 20, y), py = at(x, y + 20);
  const c = PT(new DOMMatrix().translate(24, 24).rotate(-30).translate(-24, -24), [38.6, 24]), ox = c.x * w0 / 48, oy = c.y * w0 / 48;
  const M = new DOMMatrix([(px.x - to.x) / 20, (px.y - to.y) / 20, (py.x - to.x) / 20, (py.y - to.y) / 20, 0, 0]).rotate(-60).scale(s / .8 * 48 / w0), dx = to.x - x0 - ox, dy = to.y - y0 - oy;
  f.style.transformOrigin = `${ox}px ${oy}px`;
  await anim(f, [{ transform: 'none' }, { transform: `translate(${dx * .55}px,${dy * .55 - 46}px) rotate(-30deg) scale(${(1 + Math.hypot(M.a, M.b)) / 2 * 1.06})`, offset: .55 }, { transform: `translate(${dx}px,${dy}px) matrix(${[M.a, M.b, M.c, M.d].map(v => v.toFixed(5)).join(',')},0,0)` }], { duration: 360, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' });
  // its own small layer on that side, under the side's shade: only it is drawn again each frame, not the whole side
  const R = 44, vb = side.firstElementChild.viewBox.baseVal, k = side.offsetWidth / vb.width, on = document.createElement('div');
  Object.assign(on.style, { position: 'absolute', left: (x - R - vb.x) * k + 'px', top: (y - R - vb.y) * k + 'px', width: 2 * R * k + 'px', height: 2 * R * k + 'px', willChange: 'transform' });
  on.innerHTML = `<svg viewBox="${x - R} ${y - R} ${2 * R} ${2 * R}" style="display:block;width:100%;height:100%"></svg>`; side.firstElementChild.after(on);
  const ease = t => t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);
  const show = p => { const i = Math.max(1, STAR_TURN.findIndex(q => q[0] >= p)), a = STAR_TURN[i - 1], b = STAR_TURN[i], e = ease((p - a[0]) / (b[0] - a[0])); on.firstElementChild.innerHTML = Scenes.starKeyIn(x, y, s, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e); };
  show(0); f.style.visibility = 'hidden';
  await new Promise(r => { const t0 = performance.now(), step = now => { const p = Math.max(0, Math.min(1, (now - t0) / STAR_MS)); show(p); if (p < 1) requestAnimationFrame(step); else r(); }; requestAnimationFrame(step); });
  const done = async () => { f.remove(); on.remove(); const i = slotOf('starKey')?.querySelector('svg'); if (i) i.style.visibility = ''; };   // the room now draws it just so
  done.stays = true; return done;
}
// fly from the shelf to the thing and act there; returns how to finish once the room has changed
// to: where it comes to rest instead, on screen, {x, y, w} (its middle and size)
async function useFx(it, sp, act, keep, to) {
  const slot = slotOf(it); if (still() || !slot) return null;
  const L = LV(), run = RUN(), s = slot.getBoundingClientRect(), w0 = s.width * .76, x0 = s.left + (s.width - w0) / 2, y0 = s.top + (s.height - w0) / 2;
  const how0 = actOf(it, act), how = how0 === 'turn' && /key/i.test(it) ? 'unlock' : how0, ins = how === 'turn' || how === 'unlock' ? Art.inset(it) : null, [ox, oy] = ins ? ins.at.map(v => v / 48) : how === 'turn' || how === 'unlock' || how === 'screw' ? Art.tip(it).map(v => v / 48) : [.5, .5];   // a thing that goes into a hole is held by its tip (a key's bit), and turns about it
  // a key (or the clock's winder) is held where it meets the hole: it lands with its tip at the hole, slides in until it meets
  // it, the bit going out of sight as it goes, and turns about the hole with only its bow and stem showing, as the room draws it
  const cut = ins && (c => { const [ux, uy] = ins.u, L = 400, p = (x, y) => `${(x / 48 * 100).toFixed(2)}% ${(y / 48 * 100).toFixed(2)}%`;
    return `polygon(${p(c[0] - uy * L, c[1] + ux * L)}, ${p(c[0] - uy * L - ux * L, c[1] + ux * L - uy * L)}, ${p(c[0] + uy * L - ux * L, c[1] - ux * L - uy * L)}, ${p(c[0] + uy * L, c[1] - ux * L)})`; });
  const tipAt = ins ? cut(Art.tip(it)) : '', inAt = ins ? cut(ins.at) : '', w = s.width * .76, back = ins ? ` translate(${(-ins.u[0] * ins.b * w / 48).toFixed(2)}px,${(-ins.u[1] * ins.b * w / 48).toFixed(2)}px)` : '';
  const sb = spotBox(L, run, sp), w1 = to && to.w ? to.w : drawnSize(sb, how === 'turn' || how === 'unlock' ? 1.35 : 1), b = to ? { x: to.x - w1 / 2, y: to.y - w1 / 2, w: w1, h: w1 } : sb, k = w1 / w0, dx = b.x + b.w / 2 - (x0 + w0 * ox), dy = b.y + b.h / 2 - (y0 + w0 * oy);
  const f = flyer(it, x0, y0, w0, true), icon = slot.querySelector('svg'); if (icon) icon.style.visibility = 'hidden'; if (!keep) slot.classList.remove('held');   // the hand is empty as the thing goes
  // a box's key or winder is one metal all the way, from the shelf into its gold plate (Scenes.KEY_TINT): only its edge and shadow come as it goes in
  const lit = f.classList.contains('red') ? 'url(#fRedLit) ' : '', tint = L.type === 'boxes' && ins ? Scenes.KEY_TINT : '';
  if (tint && f.firstElementChild) f.firstElementChild.style.filter = lit + tint + 'drop-shadow(0 6px 6px #0009)';
  if (it === 'starKey') { const fin = await starTurn(f, x0, y0, w0); if (fin) return fin; }
  f.style.transformOrigin = `${ox * 100}% ${oy * 100}%`; if (ins) f.style.clipPath = tipAt;
  // a key or a winder turns round its own shaft (keyRoll), as real ones do: the table's flat swing gives way
  const R = ins && ROLL[how], roll = R && keyRoll(f, it, ins, R, lit + tint, lit + (tint ? tint + 'drop-shadow(0 0 .9px #170b00) drop-shadow(0 0 .9px #170b00)' : ''));
  if (roll) roll.fly(360);
  const at = `translate(${dx}px,${dy}px) scale(${k})` + ((r => r ? ` rotate(${r}deg)` : '')((to && to.r != null ? to.r : how === 'unlock' ? -90 - Art.tilt(it) : 0) + (R && how === 'turn' ? 90 : 0)));   // a key comes lined up with its slot, shaft up   // at the angle the room will draw it at, once turned
  await anim(f, [{ transform: 'none' }, { transform: `translate(${dx * .55}px,${dy * .55 - 46}px) scale(${(1 + k) / 2 * 1.06})`, offset: .55 }, { transform: at + back }], { duration: 360, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' });
  // a key, a winder and the screwdriver turn round their own shaft (keyRoll), as real ones do: the table's flat swing gives way
  const a = R ? R.f : ACTS[how] || ACTS.place, d = a.at(-1);
  // in the lock it lies on the door: its shadow goes as it goes in, as the room draws it, with none
  // (a box's key keeps the edge and shadow it has in its gold lock plate, Scenes keyIn: it reads as a key there)
  const inPlate = L.type === 'boxes' ? tint + 'drop-shadow(0 0 .9px #170b00) drop-shadow(0 0 .9px #170b00) drop-shadow(2.6px 3.6px 1px rgba(8,4,0,.85))' : 'drop-shadow(0 0 0 #0000)';
  if (ins) f.querySelector('svg')?.animate([{ filter: lit + tint + 'drop-shadow(0 6px 6px #0009)' }, { filter: lit + inPlate }], { duration: d * .3, fill: 'forwards' });
  if (roll) roll.turn(d);
  await anim(f, a.slice(0, -1).map(([o, t]) => ins ? { offset: o, transform: at + (o ? '' : back) + t, clipPath: o ? inAt : tipAt } : { offset: o, transform: at + t }), { duration: d, easing: 'ease-in-out', fill: 'forwards' });
  // stays: the room will show it (back on the shelf, or drawn where it is, or drawn put down): it goes as the room is redrawn.
  // Otherwise it is used up: it fades away first, and then the room changes, so nothing hangs over what the change uncovers
  const done = async () => {
    if (keep) { if (roll) roll.end(); if (ins) { f.getAnimations().forEach(x => x.cancel()); f.style.clipPath = ''; } f.style.transformOrigin = ''; const s2 = (slotOf(it) || slot).getBoundingClientRect(); await anim(f, [{ transform: at }, { transform: `translate(${s2.left + (s2.width - w0) / 2 - x0}px,${s2.top + (s2.height - w0) / 2 - y0}px)` }], { duration: 380, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }); }
    else if (!(to && to.r != null)) await anim(f, [{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: 'forwards' });   // where the room now draws it just where it came to rest (a key in its lock), it is simply the room's
    f.remove(); const i2 = slotOf(it)?.querySelector('svg'); if (i2) i2.style.visibility = '';
  };
  done.stays = !!keep || !!(to && to.r != null);
  return done;
}
// ---------- a tool doing its real work (js/actions.js): it goes to the exact place, turned the right way, and moves as
// it would; at the moment it touches, the room changes, and the room's own parts answer from there: what was there
// before lifts, swings or drops away (a copy of the old drawing's [data-mv] part), what is there now comes into place
// (the new drawing's [data-mv] part, from where it was). Then the tool goes: back to the shelf, or it is left where it
// is (the room draws it from then on), or it is used up. Points are the view's own units; the tool's pivot is the
// point of its drawing (0..48) that does the work: a blade's tip, a hook's crook, a key's bit
const PT = (m, [x, y]) => new DOMPoint(x, y).matrixTransform(m);
// the parts that move: in the room's picture, and on the 3D box
const mvAll = () => [...$('scene').querySelectorAll('[data-mv]'), ...(B3 && B3.host.style.display !== 'none' ? B3.host.querySelectorAll('[data-mv]') : [])];
// a box's wall: the side of the box it is (or -1), and a point drawn on that side where the box at rest shows it
function boxSide(L, view) { return L.type === 'boxes' && Scenes.box3d(L) ? L.walls.indexOf(view) : -1; }
function lidUp(L, run) { const sp = Scenes.box3d(L); return sp && sp.lidOpen ? sp.lidOpen({ L, run }) : 0; }
// where a used thing lands, on the box as the camera shows it: the point on the turned face, the size as the face is drawn there
function useAtOn(L, id, vw = RUN().view) { return onBox(L, vw, Scenes.useAt(L, id)); }
function onBox(L, vw, a) { if (!a || boxSide(L, vw) < 0) return a;
  const p = boxAt(L, vw, [a[0], a[1]]), q = boxAt(L, vw, [a[0] + 10, a[1]]), k = Math.hypot(q[0] - p[0], q[1] - p[1]) / 10; return [p[0], p[1], a[2] == null ? null : a[2] * k, a[3]]; }
function boxAt(L, view, p) { const i = boxSide(L, view); return i < 0 ? p : Box3D.boxPoint(i, p, undefined, lidUp(L, RUN())); }
// the room changes, and its parts answer: the old ones leave (copies of them over the new room), the new ones come into place
// copies of the parts that leave, taken from the drawing as it is now (a lock takes them before it draws itself open)
// a leaving part keeps its depth: what is drawn just after it (its next siblings, then those of each group round it, nearest
// first; none that move themselves), as markup. Once the room is drawn anew, its copy goes back just before the first of
// those still drawn the same, and only once (before, it went over the whole room: the observatory's shutter slid off over
// the telescope that stands before it). level: only its own siblings (on a box's face, which has no room for a turn)
function drawnAfter(e, root, level = false) {
  const out = [];
  for (let n = e; n && n !== root && out.length < 12; n = level ? null : n.parentNode)
    for (let s = n.nextElementSibling; s && out.length < 12; s = s.nextElementSibling) if (!s.matches('[data-mv]') && !s.querySelector('[data-mv]')) out.push(s.outerHTML);
  return out;
}
function placeGhost(g, root, sameLevel) {
  for (const sig of g._after || []) {
    const tag = /^<([\w:-]+)/.exec(sig); if (!tag) continue;
    const hit = [...root.getElementsByTagName(tag[1])].filter(x => x.outerHTML === sig); if (hit.length !== 1) continue;
    const f = hit[0];
    if (sameLevel) { if (f.parentNode !== root) continue; root.insertBefore(g._w, f); return; }
    const m = f.parentNode.getScreenCTM().inverse().multiply(root.getScreenCTM()).multiply(g._m);
    g._w.setAttribute('transform', `matrix(${[m.a, m.b, m.c, m.d, m.e, m.f].map(n => +n.toFixed(4)).join(' ')})`);
    f.parentNode.insertBefore(g._w, f); return;
  }
  root.append(g._w);   // nothing drawn after it is left as it was: over the room, as before
}
function ghostsOf(A) {
  const sc0 = $('scene'), seen = new Set();
  return !A.ghost ? [] : mvAll().filter(e => A.ghost[e.dataset.mv] && !(e.parentNode.closest && e.parentNode.closest('[data-mv]') && A.ghost[e.parentNode.closest('[data-mv]').dataset.mv]) && !seen.has(e.dataset.mv) && seen.add(e.dataset.mv)).map(e => {
    const g = e.cloneNode(true); g.dataset.mv = e.dataset.mv;
    const pl = B3 && e.closest('.bx-plane'); if (pl) { g._pl = [...B3.host.querySelectorAll('.bx-plane')].indexOf(pl); g._w = g; g._after = drawnAfter(e, pl.querySelector('svg'), true); return g; }   // on the box: put back in its face, once it is drawn anew
    const m = sc0.getScreenCTM().inverse().multiply(e.parentNode.getScreenCTM()); g._m = m; g._after = drawnAfter(e, sc0);
    const w = document.createElementNS('http://www.w3.org/2000/svg', 'g'); w.setAttribute('transform', `matrix(${[m.a, m.b, m.c, m.d, m.e, m.f].map(n => +n.toFixed(4)).join(' ')})`); w.append(g); g._w = w; return g; })
    .map(g => { const c = A.ghost[g.dataset.mv].clip; if (!c) return g;   // it goes into a slit: seen only on this side of it
      const id = 'mvc' + Math.random().toString(36).slice(2, 8), cg = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      cg.innerHTML = `<clipPath id="${id}"><rect x="${c[0]}" y="${c[1]}" width="${c[2]}" height="${c[3]}"/></clipPath>`; cg.setAttribute('clip-path', `url(#${id})`);
      if (g._w === g) { cg.append(g); g._w = cg; } else { g._w.append(cg); cg.append(g); } return g; });
}
function answer(A, change, pre) {
  const olds = pre || ghostsOf(A);
  change();
  if (still()) return Promise.resolve();
  const sc = $('scene'), all = [], kf = o => o.k.map(([t, tr, op]) => ({ offset: t, transform: tr || 'none', opacity: op == null ? 1 : op }));
  for (const g of olds) { const o = A.ghost[g.dataset.mv]; g.removeAttribute('data-mv'); if (g._pl != null) { const pl = B3 && B3.host.querySelectorAll('.bx-plane')[g._pl]; if (!pl) continue; placeGhost(g, pl.querySelector('svg'), true); } else placeGhost(g, sc); g.style.transformOrigin = `${o.origin[0]}px ${o.origin[1]}px`;
    all.push(anim(g, kf(o), { duration: o.dur || 600, easing: o.ease || 'ease-in-out', delay: o.delay || 0, fill: 'forwards' }).then(() => g._w.remove()));
    for (const n of g.querySelectorAll('[data-mv]')) { const o2 = A.ghost[n.dataset.mv]; n.removeAttribute('data-mv'); if (!o2) continue; n.style.transformOrigin = `${o2.origin[0]}px ${o2.origin[1]}px`; all.push(anim(n, kf(o2), { duration: o2.dur || 600, easing: o2.ease || 'ease-in-out', delay: o2.delay || 0, fill: 'forwards' })); } }
  for (const e of mvAll()) { const o = A.parts && A.parts[e.dataset.mv]; if (!o) continue; e.style.transformOrigin = `${o.origin[0]}px ${o.origin[1]}px`;
    all.push(anim(e, kf(o), { duration: o.dur || 600, easing: o.ease || 'ease-in-out', delay: o.delay || 0, fill: 'backwards' }).then(() => { e.style.transformOrigin = ''; if (!e.getAttribute('style')) e.removeAttribute('style'); })); }
  return Promise.all(all);
}
async function perform(A, it, change) {
  const slot = it && slotOf(it);
  if (still()) { change(); return; }
  if (!slot) { await answer(A, change); return; }   // no tool: a hand opens it (a drawer, a slide, a flap)
  const m = $('scene').getScreenCTM(), s0 = slot.getBoundingClientRect(), Lb = LV(), vw = RUN().view, on = p => boxAt(Lb, vw, p);
  // on a box the tool is as big as the turned face is drawn where it works (the box is drawn smaller than the room)
  const kb = (p => { const a = on(p), b = on([p[0] + 10, p[1]]); return Math.hypot(b[0] - a[0], b[1] - a[1]) / 10; })(A.keys[0].at);
  const [px, py] = (A.pivot || Art.tip(it)).map(v => v / 48), w = 48 * (A.size || 1) * m.a * kb, dur = A.dur || 1200;
  const pose = (k, extra = '') => { const q = PT(m, on(k.at)); return `translate(${(q.x - px * w).toFixed(1)}px,${(q.y - py * w).toFixed(1)}px) rotate(${k.r || 0}deg) scale(${k.k || 1})${extra}`; };
  const f = flyer(it, 0, 0, w, true); f.style.transformOrigin = `${px * 100}% ${py * 100}%`;
  // a tool with moving parts (blades that open and close, a can that drips) is drawn by the action, its parts named
  if (A.draw) f.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true" style="overflow:visible">${A.draw}</svg>`;
  else if (A.whole) { const sv = f.querySelector('svg'); sv.innerHTML = `<g data-tp="whole">${sv.innerHTML}</g>`; }   // the tool's whole drawing moves as one part: a coin turned edge-on
  else if (A.add) { const sv = f.querySelector('svg'); sv.style.overflow = 'visible'; sv.insertAdjacentHTML('beforeend', A.add); }   // a drop at a spout, a spark at a match head
  const icon = slot.querySelector('svg'); if (icon) icon.style.visibility = 'hidden'; slot.classList.remove('held');
  // where it goes in: a part of the room it passes behind (into a gap, a hole, under a flap), a path with that region cut out
  let wrap = null;
  if (A.hide) {
    wrap = document.createElement('div'); wrap.className = 'actclip'; document.body.append(wrap); wrap.append(f);
    const pts = A.hide.map(p => PT(m, on(p))), W = innerWidth, H = innerHeight;
    wrap.style.clipPath = `path(evenodd, 'M-10 -10H${W + 10}V${H + 10}H-10Z M${pts.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L')}Z')`;
  }
  const q0 = { x: s0.left + s0.width / 2, y: s0.top + s0.height / 2 }, k0 = s0.width * .76 / w;
  const from = `translate(${(q0.x - px * w).toFixed(1)}px,${(q0.y - py * w).toFixed(1)}px) rotate(0deg) scale(${k0.toFixed(3)})`;
  // the way there: out of the shelf, up and over, coming to the first pose of the work; then the work itself
  const k1 = A.keys[0], arrive = A.arrive || .3, q1 = PT(m, on(k1.at));
  const frames = [{ offset: 0, transform: from }, { offset: arrive * .55, transform: `translate(${((q0.x + q1.x) / 2 - px * w).toFixed(1)}px,${(Math.min(q0.y, q1.y) - 60 - py * w).toFixed(1)}px) rotate(${(k1.r || 0) * .6}deg) scale(${((k0 + (k1.k || 1)) / 2).toFixed(3)})` }]
    .concat(A.keys.map(k => ({ offset: arrive + (1 - arrive) * k.t, transform: pose(k), opacity: k.o == null ? 1 : k.o })));
  frames.forEach(fr => { if (fr.opacity == null) fr.opacity = 1; });
  const run = f.animate(frames, { duration: dur, easing: 'linear', fill: 'forwards' });
  // what the tool works on moves before the touch: a lamp's glass lifted for the match, a lid raised (pre: as parts, in the
  // work's own time); the new drawing's parts carry on from there
  for (const e of mvAll()) { const o = A.pre && A.pre[e.dataset.mv]; if (!o) continue; e.style.transformOrigin = `${o.origin[0]}px ${o.origin[1]}px`;
    e.animate(o.k.map(([t, tr, op]) => ({ offset: t, transform: tr || 'none', opacity: op == null ? 1 : op })), { duration: dur * (1 - arrive), delay: dur * arrive, easing: o.ease || 'ease-in-out', fill: 'both' }); }
  for (const [n, o] of Object.entries(A.tool || {})) for (const e of f.querySelectorAll(`[data-tp="${n}"]`)) { e.style.transformOrigin = `${o.origin[0]}px ${o.origin[1]}px`;
    const kf = o.k.map(([t, tr, op]) => ({ offset: arrive + (1 - arrive) * t, transform: tr || 'none', opacity: op == null ? 1 : op })); kf.unshift({ ...kf[0], offset: 0 });
    e.animate(kf, { duration: dur, fill: 'forwards' }); }
  // the moment it touches: the room changes, and its parts answer
  const at = (arrive + (1 - arrive) * (A.contact == null ? 0 : A.contact)) * dur;
  const touched = wait(at).then(() => answer(A, change));
  await Promise.all([Promise.race([run.finished.catch(() => {}), new Promise(r => setTimeout(r, dur + 150))]), touched]);
  // and then it goes: left in place (the room now draws it there), back to the shelf, or used up
  const then = A.then || (RUN().items.includes(it) ? 'shelf' : 'gone');
  if (then === 'shelf') { const s2 = (slotOf(it) || slot).getBoundingClientRect(); await anim(f, [{ transform: getComputedStyle(f).transform }, { transform: `translate(${(s2.left + s2.width / 2 - px * w).toFixed(1)}px,${(s2.top + s2.height / 2 - py * w).toFixed(1)}px) scale(${(s2.width * .76 / w).toFixed(3)})` }], { duration: 320, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }); }
  else if (then !== 'stay') await anim(f, [{ opacity: getComputedStyle(f).opacity }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
  (wrap || f).remove(); const i2 = slotOf(it)?.querySelector('svg'); if (i2) i2.style.visibility = '';
}

// from the thing in the room onto the shelf, at the size it was drawn there
// where a thing to take is drawn as itself (data-take, its drawing's share of the shelf icon in data-k): taken from there at that size
function drawnBox(it) { const e = document.querySelector(`[data-take="${it}"]`); if (!e) return null; const r = e.getBoundingClientRect(), w = Math.max(r.width, r.height) * (+e.dataset.k || 1);
  return r.width ? { x: r.left + r.width / 2 - w / 2, y: r.top + r.height / 2 - w / 2, w, h: w, exact: true } : null; }
async function takeFx(it, b) {
  const slot = slotOf(it); if (!slot) return;
  if (still()) { slot.classList.add('pop'); return; }
  const s = slot.getBoundingClientRect(), w0 = s.width * .76, x0 = s.left + (s.width - w0) / 2, y0 = s.top + (s.height - w0) / 2, w1 = b.exact ? b.w : drawnSize(b);
  const icon = slot.querySelector('svg'); if (icon) icon.style.visibility = 'hidden';
  const f = flyer(it, x0, y0, w0, true), from = `translate(${b.x + b.w / 2 - (x0 + w0 / 2)}px,${b.y + b.h / 2 - (y0 + w0 / 2)}px) scale(${w1 / w0})`;
  await anim(f, [{ transform: from }, { transform: from + ' translateY(-14px) scale(1.08)', offset: .25 }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
  f.remove(); if (icon) icon.style.visibility = ''; slot.classList.add('pop');
}
// a copy of the room as it is now, laid over it, to fade or slide away while the room under it is drawn anew; laid after
// the room, so every url() still finds the room's own patterns and masks
function overOld() { const g = $('stage').cloneNode(true); g.querySelectorAll('.b3under,.bx3d,.b3over').forEach(e => e.remove()); g.removeAttribute('id'); g.className = 'ghost'; g.setAttribute('aria-hidden', 'true'); $('stage').after(g); return g; }
async function moveTo(view, dir, from, keepCap) {
  const run = RUN(), sc = $('stage');   // the room moves with its darkness and light
  if (!keepCap) $('cap').classList.remove('on');   // a caption about where you were goes; one still true where you go stays
  if (still()) { run.view = view; drawScene(); save(); return; }
  if (dir === 'in' || dir === 'out') {
    const [x, y] = from || [VW / 2, VH / 2], o = `${(x - vb[0]) / vb[2] * 100}% ${(y - vb[1]) / vb[3] * 100}%`;
    // as a turn: the new view is drawn first, never smaller than the screen, and the old one grows (in) or shrinks (out)
    // and fades over it, so no frame shows anything empty or dark around or between them
    const ghost = overOld(); ghost.style.transformOrigin = o; sc.style.transformOrigin = o; if ($('night').classList.contains('burn')) sc.classList.add('moving');   // a burning match holds still (css/app.css)
    run.view = view; drawScene(); save();
    try {
      await Promise.all([
        anim(ghost, dir === 'in' ? [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(2.2)', opacity: 0 }] : [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.7)', opacity: 0 }], { duration: 420, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }),
        anim(sc, dir === 'in' ? [{ transform: 'scale(1.25)' }, { transform: 'scale(1)' }] : [{ transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.2,.6,.4,1)' })]);
    } finally { ghost.remove(); sc.classList.remove('moving'); }
  } else {
    const d = dir === 'right' ? -1 : 1;
    // a turn never shows anything empty or dark: the next wall is drawn first, under the old one, and the old one
    // slides off and fades over it while the new one drifts in, a little larger than the screen so its edges never show.
    // The old wall is a copy laid after the room, so the room's own patterns and masks are the ones every url() finds.
    const ghost = overOld(); if ($('night').classList.contains('burn')) sc.classList.add('moving');
    run.view = view; drawScene(); save();
    try {
      await Promise.all([
        anim(ghost, [{ transform: 'translateX(0)', opacity: 1 }, { transform: `translateX(${d * 16}%)`, opacity: 0 }], { duration: 300, easing: 'ease-in-out', fill: 'forwards' }),
        anim(sc, [{ transform: `translateX(${-d * 4}%) scale(1.1)` }, { transform: 'translateX(0) scale(1)' }], { duration: 300, easing: 'ease-out' })]);
    } finally { ghost.remove(); sc.classList.remove('moving'); }
  }
}
let busy = false;
async function turn(d) {
  const L = LV(), run = RUN(), i = L.walls.indexOf(run.view);
  if (i < 0 || busy || paused) return;
  busy = true; SND.tap();
  if (L.type === 'boxes') await boxTurn(d); else await moveTo(L.walls[(i + d + L.walls.length) % L.walls.length], d > 0 ? 'right' : 'left');
  busy = false;
}
// ---------- a puzzle box on its table (js/box3d.js). While things may move, the box is a real box in CSS 3D, standing in
// the room: the room's picture (#scene) under it, the box, then the light over it. What you tap is in #scene, where the
// box shows it (the box lets a finger through). A turn changes one transform; the room, the table and the light stand
// still. With reduced motion the room's picture draws the box itself, seen by the same camera (Scenes.view)
let B3 = null, bxStyled = false;
const stageK = () => $('stage').clientWidth / vb[2];
const boxLive = (L, view) => !still() && boxSide(L, view) >= 0;
// what the box's drawings show: what is done, carried and set
const boxSig = (L, run) => [L.id, Object.keys(run.done).filter(k => run.done[k]).sort(), run.items, JSON.stringify(run.pz || {})].join('|');
function boxMake(L) {
  if (!bxStyled) { const st = document.createElement('style'); st.textContent = Box3D.STYLE; document.head.append(st); bxStyled = true; }
  const host = document.createElement('div'), over = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  over.setAttribute('preserveAspectRatio', 'xMidYMid meet'); over.setAttribute('class', 'over b3over'); over.setAttribute('aria-hidden', 'true');
  host.style.zIndex = 1; over.style.zIndex = 2; over.style.pointerEvents = 'none';
  $('scene').after(host); host.after(over);
  return { level: L.id, host, over, bx: Box3D.create(host, Scenes.box3full(L, { L, run: RUN() })), sig: '', k: 0, vb: '' };
}
function boxDrop() { if (B3) { B3.host.remove(); B3.over.remove(); B3 = null; } }
// after each picture: on a box's wall, the box set up for what it now shows, at rest on that side; elsewhere, put away
// the 3D box and what lies over it, placed on the picture as it is framed now (again whenever the framing changes: the
// first framing of a box comes before the fonts and the controls under it have their final size)
function boxFit() {
  // not on the way into a close-up (the box is put away at the end of this picture): set up for the close-up's framing, the
  // box would be built again from scratch for nothing, a long frame on a phone
  const b = B3; if (!b || b.host.style.display === 'none' || !boxLive(LV(), RUN().view)) return;
  const k = stageK(), vbs = vb.join(' ');
  if (b.k !== k || b.vb !== vbs) {
    Object.assign(b.host.style, { left: (-vb[0] * k).toFixed(1) + 'px', top: (-vb[1] * k).toFixed(1) + 'px', width: (VW * k).toFixed(1) + 'px', height: (VH * k).toFixed(1) + 'px' });
    b.over.setAttribute('viewBox', vbs); b.k = k; b.vb = vbs; b.bx.layout(k);
  }
}
function boxShow(L, run, over) {
  if (S.screen !== 'play' || !boxLive(L, run.view)) { if (B3) { if (S.screen !== 'play' || B3.level !== L.id) boxDrop(); else B3.host.style.display = B3.over.style.display = 'none'; } return; }
  if (!B3 || B3.level !== L.id) { boxDrop(); B3 = boxMake(L); }
  const b = B3, back = b.host.style.display === 'none';   // coming back from a close-up: what opened there moves once the box is in view
  b.host.style.display = ''; b.over.style.display = '';
  boxFit();
  const sig = boxSig(L, run); if (sig !== b.sig) { b.sig = sig; b.bx.draw({ L, run }, Scenes.box3full(L, { L, run }), back ? 420 : 0); }
  b.over.innerHTML = over;
  if (!bxDrag) b.bx.set(Box3D.rest(L.walls.indexOf(run.view)));
}
const wallAt = (L, theta) => L.walls[((Math.round(-(theta - Box3D.CAM.turn) / 90) % 4) + 4) % 4];
// come to rest on a side: that wall's room and light drawn, the box where it stopped
function boxRest(view) { const run = RUN(); if (view !== run.view) { run.view = view; save(); } drawScene(); }
async function boxTurn(d) {
  const L = LV(), run = RUN(), i = L.walls.indexOf(run.view), next = L.walls[(i + d + 4) % 4];
  if (!B3 || !boxLive(L, run.view)) {   // reduced motion: no turning, a short cross-fade to the next side (none at all for the tests' fast play)
    if (fast) { run.view = next; drawScene(); save(); return; }
    const ghost = overOld(); run.view = next; drawScene(); save();
    try { await anim(ghost, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }); } finally { ghost.remove(); }
    return;
  }
  await B3.bx.turnTo(Box3D.rest(i + d)); boxRest(next);
}
// a swipe across a box turns it with the finger (a finger across 230 of the picture turns it a quarter), and it settles on
// the nearest side; a quick flick that has not passed half way carries it on to the next side. A swipe never taps
let bxDrag = null, bxSwiped = false;
const boxWall = () => { const L = LV(), run = RUN(); return S.screen === 'play' && L.type === 'boxes' && L.walls.includes(run.view) && !busy && !paused && !run.escaped; };
$('scene').addEventListener('pointerdown', e => { bxSwiped = false; if (!boxWall() || e.target.closest('.pzk')) return; bxDrag = { id: e.pointerId, x: e.clientX, y: e.clientY, last: [[e.clientX, performance.now()]] }; });
$('scene').addEventListener('pointermove', e => {
  const g = bxDrag; if (!g || e.pointerId !== g.id) return;
  const dx = e.clientX - g.x;
  if (!g.on) { if (Math.abs(dx) < 14 || Math.abs(dx) < Math.abs(e.clientY - g.y) * 1.2) return;
    g.on = true; bxSwiped = true; busy = true; try { $('scene').setPointerCapture(e.pointerId); } catch {}
    if (B3 && boxLive(LV(), RUN().view)) { g.b = B3; g.t0 = B3.bx.theta; } }
  g.dx = dx; g.last.push([e.clientX, performance.now()]); if (g.last.length > 5) g.last.shift();
  if (g.b) g.b.bx.set(g.t0 + g.dx / (230 * stageK()) * 90);
});
async function boxLetGo(e) {
  const g = bxDrag; if (!g || (e && e.pointerId !== g.id)) return; bxDrag = null;
  if (!g.on) return;
  const L = LV(), dir = Math.sign(g.dx || 0);
  if (!g.b) {   // reduced motion: a swipe of some length is a turn, as the arrows' cross-fade
    if (Math.abs(g.dx || 0) > 30) { SND.tap(); await boxTurn(-dir); } busy = false; return; }
  const bx = g.b.bx, a = g.last[0], z = g.last.at(-1), v = (z[0] - a[0]) / Math.max(1, z[1] - a[1]), T0 = Box3D.CAM.turn;
  let target = Math.round((bx.theta - T0) / 90) * 90 + T0;
  if (Math.abs(v) > .4 && target === g.t0 && Math.sign(v) === Math.sign(bx.theta - g.t0)) target += Math.sign(v) * 90;
  target = Math.max(g.t0 - 90, Math.min(g.t0 + 90, target));   // one side at a time
  if (target !== g.t0) SND.tap();
  await bx.turnTo(target); boxRest(wallAt(L, target));
  busy = false;
}
$('scene').addEventListener('pointerup', boxLetGo); $('scene').addEventListener('pointercancel', boxLetGo);
let opened = null;   // a lock just opened in this close-up: what it said, to say again on the wall when stepping back
async function zoomOut() {
  const L = LV(), run = RUN(), up = L.views[run.view].up;
  if (!up || busy) return;
  const said = opened && opened.view === run.view && opened.n === capN ? opened.text : null; opened = null;
  busy = true; SND.tap();
  await moveTo(up, 'out', null, !!said);
  busy = false;
  if (said) cap(said, 2400);   // what the lock said stays on through the step back, and a while on the wall
}

// the light covers a spot if the spot comes near enough its middle
function beamCovers(L, run, sp) {
  const [x, y, w, h] = E.spotHit(L, run, sp);
  const cx = Math.max(x, Math.min(beam.x, x + w)), cy = Math.max(y, Math.min(beam.y, y + h));
  return Math.hypot(cx - beam.x, cy - beam.y) < lightR(L, run) * .8;
}
async function tapSpot(id) {
  const L = LV(), run = RUN(), sp = E.spot(L, id);
  if (busy || paused || run.escaped) return;
  const dark = E.isDark(L, run, sp.view);
  const lit = !dark || (lightR(L, run) > 0 && beamCovers(L, run, sp));
  // a pattern thrown by a lamp is read where it lands: kept there, all of it on the wall
  const th = L.steps.find(x => x.spot === id && x.throws && !run.done[x.id]); if (th && lit && E.ready(L, run, th) && run.held === th.lamp) { const [a, b, c, d] = th.throws; if (beam.x < a || beam.x > c || beam.y < b || beam.y > d) { SND.tap(); cap('Some of the dots fall off the plaster. Aim at the middle of it'); return; } run.flags.pinAt = [beam.x, beam.y]; }
  const view0 = run.view, r = E.tap(L, run, id, { lit });   // the view it was done in (an escape moves on from it)
  const [x, y, w, h] = E.spotHit(L, run, sp), mid = [x + w / 2, y + h / 2];
  switch (r.kind) {
    case 'go': {
      busy = true; SND.tap(); await moveTo(r.go, 'in', mid); busy = false;
      await settleHere();
      // wheels have no wrong answer to give: the first time you meet a set of them, the game says how they work, once
      { const d = L.steps.find(x => x.kind === 'solve' && x.view === run.view && x.pz && x.pz.type === 'dial');
        if (d && !run.done[d.id] && !S.dialSeen) { S.dialSeen = true; save(); cap('Turn the wheels. When they are right, it opens by itself', 4200); } }
      return;
    }
    case 'take': { const b = drawnBox(r.step.item) || takeBox(L, run, sp); SND.take(); drawAll(); cap(r.text); busy = true; await takeFx(r.step.item, b); busy = false; break; }
    case 'open': case 'use': {
      // a step with its own movement (js/actions.js): the tool, or the hand, does it, and the room answers at the touch
      const A = Actions.of(L.id, r.step.id);
      if (A && !A.old) {
        busy = true; await perform(A, r.kind === 'use' ? r.step.item : null, () => { SND.open(); drawAll(); }); busy = false;
        if (r.step.show) { busy = true; await moveTo(r.step.show, 'in', mid); busy = false; cap(r.text); save(); return; }
        cap(r.text); break;
      }
      let fin = null; if (r.kind === 'use' && r.step.item) { busy = true; fin = await useFx(r.step.item, sp, r.step.act, r.step.keep, onScreen(useAtOn(L, r.step.id, view0))); }
      if (fin && !fin.stays) { await fin(); fin = null; }
      // the tool flies and turns as before (A.old), and the room's parts answer it: a wheel turning with its crank
      if (A) { const g0 = fin && fin(); fin = null; await Promise.all([answer(A, () => { SND.open(); drawAll(); }), g0]); busy = false; }
      else { SND.open(); drawAll(); busy = false; }
      const gone = fin && fin();
      // a use that lets you see something takes you close: the clue is in the picture, the caption only repeats it. The thing
      // used is gone from the room first, so it never hangs over the close-up
      if (r.step.show) { busy = true; await gone; await moveTo(r.step.show, 'in', mid); busy = false; cap(r.text); save(); return; }
      cap(r.text); break;
    }
    case 'escape': {
      // the escape counts the moment the way opens, before it is shown: an app closed while the door swings keeps the win
      const won = recordEscape(L, run);
      // a ring hooked on comes to rest where, and as big as, it then stays on the hatch
      // a way out with its own movement (js/actions.js): the tool does it, and the room takes it over where it stops
      const A = Actions.of(L.id, r.step.id);
      busy = true; const fin = A ? null : r.step.item ? await useFx(r.step.item, sp, r.step.act, false, onScreen(onBox(L, view0, Scenes.exitAt(L)))) : null;
      if (A) await perform(A, r.step.item, drawAll);
      SND.open(); $('cap').classList.remove('on');   // the name of the key you held is no longer true; its own words come once it is open
      // you see the way out open: the door (lid, hatch) you unlocked opens, the key still turned in its lock on it,
      // and stays a moment before the celebration (700 ms after escaped()) comes up over it
      if (still()) { if (fin) fin(); drawAll(); }
      else {
        await wait(250); drawAll(); if (fin) fin();
        if (boxLive(L, run.view)) await wait(1950);   // a box's door or lid swings open in 3D (js/box3d.js): seen open before the celebration
        // the door you unlocked turns on its hinge as one piece, its lock and key on it, and stays where it stops: the same
        // layer the room keeps while the way stands open
        const p0 = leafPose(0), p1 = leafPose(1);
        if (!$('leaf').hasAttribute('hidden')) $('leaf').style.transformOrigin = p1.origin; const un = $('leaf').querySelector('.under'); if (un && p1.flip) { un.style.opacity = 1; anim(un, [{ opacity: 0 }, { opacity: 0, offset: p1.flip }, { opacity: 1, offset: p1.flip }, { opacity: 1 }], { duration: 620, easing: 'cubic-bezier(.35,.1,.3,1)' }); } await anim($('leaf'), [{ transform: p0.transform, clipPath: p0.clip, filter: p0.filter || 'none' }, { transform: p1.transform, clipPath: p1.clip, filter: p1.filter || 'none' }], { duration: 620, easing: 'cubic-bezier(.35,.1,.3,1)' });
        await wait(300);
      }
      if (r.text) cap(r.text);   // "Cool night air. You're out": said once the way stands open
      // the music box: the lid is up and its figure rises and turns once to the tune before the celebration comes over it (a tap
      // skips it; with reduced motion a short pause). The clock stopped as the key turned (run.escaped), so the time is not longer
      if (L.tune && !fast) { SND.tune(L.tune, [.3], .45); await waitOrTap(still() ? 700 : 2700); }
      busy = false; escaped(won); break;
    }
    case 'wrong': SND.wrong(); shake(); cap(r.text); break;
    case 'locked': SND.wrong(); cap(r.text); break;
    case 'none': if (dark) cap('Too dark to see. Bring the light closer', 1800); break;
    default: SND.tap(); cap(r.text);
  }
  save();
}
// a control goes in under the finger and comes back (a wheel: rolls round to its next symbol, by: how far). What moves is a
// copy of it on a layer of its own over the room, the control itself out of sight meanwhile: moved inside the room's picture,
// the browser split that whole picture into new layers at every press, and the phone showed it without its top until that was
// drawn (seen on a Pixel 6: a quarter of the screen gone for a picture). One that lights up is moved where it is, as its
// glow blends with the room under it: step by step, which splits nothing
let pressed = null;
function pressIn(el, by = 0) {
  if (pressed) pressed();
  if (!el) return;
  const kf = k => [{ transform: 'none' }, { transform: `translateY(${2 * k}px) scale(.93)`, offset: .35 }, { transform: 'none' }], o = { duration: 260, easing: 'ease-out' };
  if (!by && /blend/.test(el.outerHTML)) {
    const t0 = performance.now(), out = x => 1 - (1 - x) ** 2, end = pressed = () => { if (pressed === end) pressed = null; el.style.transform = el.style.transformBox = el.style.transformOrigin = ''; if (!el.getAttribute('style')) el.removeAttribute('style'); };
    const step = () => { if (pressed !== end) return; const p = (performance.now() - t0) / 260; if (p >= 1) return end(); const q = out(Math.max(0, p)), d = q < .35 ? q / .35 : (1 - q) / .65; el.style.transform = `translateY(${(2 * d).toFixed(2)}px) scale(${(1 - .07 * d).toFixed(4)})`; requestAnimationFrame(step); };
    el.style.transformBox = 'fill-box'; el.style.transformOrigin = '50% 50%'; step(); return;
  }
  // its layer starts and ends on whole pixels, or the copy would stand a part of one beside the control
  const M = $('scene').getScreenCTM(), sg = $('stage'), st = sg.getBoundingClientRect(), k = M.a, ox = M.e - st.left - sg.clientLeft, oy = M.f - st.top - sg.clientTop, b = el.getBBox(), m = 12;   // a unit in px, and where the picture starts on the stage
  const l = Math.floor((b.x - m) * k + ox), t = Math.floor((b.y - m) * k + oy), w = Math.ceil((b.width + 2 * m) * k), h = Math.ceil((b.height + 2 * m) * k), up = document.createElement('div');
  up.className = 'pressed'; up.setAttribute('aria-hidden', 'true');
  Object.assign(up.style, { left: l + 'px', top: t + 'px', width: w + 'px', height: h + 'px', transformOrigin: `${(b.x + b.width / 2) * k + ox - l}px ${(b.y + b.height / 2) * k + oy - t}px` });
  up.innerHTML = `<svg viewBox="${(l - ox) / k} ${(t - oy) / k} ${w / k} ${h / k}">${el.outerHTML.replace(/ (data-pz|data-dir|role|aria-label)="[^"]*"/g, '').replace('class="pzk"', '')}</svg>`;
  $('scene').after(up); el.style.opacity = 0;
  const end = pressed = () => { if (pressed === end) pressed = null; if (el.style.opacity) el.removeAttribute('style'); up.remove(); };
  (by ? anim(up.querySelector('.wroll'), [{ transform: `translateY(${by}px)` }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.3,.6,.3,1)' }) : anim(up, kf(k), o)).then(end);
}
// a press on a lock in a close-up
async function pressLock(key, dir = 1) {
  const L = LV(), run = RUN(), s = L.steps.find(x => x.kind === 'solve' && x.view === run.view);
  if (!s || busy || paused || run.done[s.id]) return;
  const r = E.press(L, run, s.id, s.pz.type === 'dial' || s.pz.type === 'switches' || s.pz.type === 'grid' ? +key : key, dir);
  SND.click(); if (pressed) pressed();
  const A0 = r.solved && !still() && Actions.of(L.id, s.id), pre = A0 && A0.ghost ? ghostsOf(A0) : null;   // what the lock held shut, as it was
  drawScene();
  // the control pressed goes in under the finger and comes back to how the lock now draws it (a button that stays down, stays down)
  // a wheel rolls round to its next symbol (the one that was below the window comes up into it), not a jump
  if (!still()) { const el = document.querySelector(`#scene .pzk[data-pz="${key}"]`), roll = s.pz.type === 'dial'; if (!roll || el?.querySelector('.wroll')) pressIn(el, roll ? 44 * dir : 0); }
  if (r.wrong) { SND.wrong(); shake(); cap(s.pz.type === 'keypad' ? 'Not that number' : 'Wrong order. From the start', 1800); }
  // the answer is set before its clue is found: the lock waits for the clue (the player chose this over lucky guesses)
  if (r.early) { SND.wrong(); cap(s.pz.type === 'keypad' || s.pz.type === 'order' ? 'It won\u2019t open yet. Find its clue first' : 'Nothing gives yet. Find its clue first', 2200); }
  if (r.solved) await lockOpened(L, run, s, r, pre);
  save();
}
async function lockOpened(L, run, s, r, pre) {
  SND.solve(); cap(r.text); save();
  // what the lock held shut opens as it would (its movement in js/actions.js), or at once
  const A = Actions.of(L.id, s.id); if (A) await answer(A, drawAll, pre || undefined); else drawAll();
  // in the dark, the light glides to what the lock opened, so you see it come out
  const shown = L.spots.find(sp => sp.view === s.view && sp.showAfter === s.id && sp.glint);
  if (shown && beamOn()) { beamAim = [...shown.glint]; if (still()) { setBeam(...beamAim); beamAim = null; } else if (!aimRaf) aimRaf = requestAnimationFrame(stepBeam); }
  // a lock that opened something to take stays open in front of you. Otherwise it steps back to its wall after a
  // moment; taps in that moment still count (Step back goes at once), and if something else was said meanwhile, it stays
  if (!L.spots.some(sp => sp.view === s.view && sp.showAfter === s.id)) {
    const n = capN; opened = { view: s.view, text: r.text, n };
    await wait(700);
    if (RUN() === run && run.view === s.view && opened && opened.n === n && capN === n && !paused) await zoomOut();
    drawAll();
  }
  save();
}
// in a lock's close-up whose wheels were left at its answer before the clue was found: once the clue is found, it opens
async function settleHere() {
  const L = LV(), run = RUN(), s = L.steps.find(x => x.kind === 'solve' && x.view === run.view), o = s && E.settle(L, run, s.id);
  if (o) await lockOpened(L, run, s, o);
}
// a tap on the shelf: hold it; tap it again to look; tap another to put them together
function tapItem(it) {
  const L = LV(), run = RUN(), was = run.held;
  if (paused) return;
  if (run.held && run.held !== it) {
    const held = run.held, r0 = lightR(L, run), a = slotOf(held)?.getBoundingClientRect(), b = slotOf(it)?.getBoundingClientRect();
    const r = E.combine(L, run, run.held, it);
    // no match: you simply hold the other thing instead
    if (r.ok) { SND.solve(); drawAll(r.step.make); cap(r.text); joinFx(held, it, r.step.make, a, b); lightGrows(r0, lightR(L, run)); setTimeout(settleHere, 900); }
    else { SND.tap(); run.held = it; drawAll(); cap(r.later ? r.text : L.items[it].name); }   // a pair that belongs together, but not yet, says why; else the caption names what you now hold
    save(); return;
  }
  if (run.held === it) { openInspect(it); return; }
  run.held = it; SND.tap(); drawAll(); save();
  if (it !== was) cap(L.items[it].name);   // the caption never names something you no longer hold
}
// two things put together: the one held goes to the other, they meet, and what they make settles into its place on the
// shelf. Drawn over the shelf as it now is, so the next tap is never held up
function joinFx(held, it, make, a, b) {
  if (still() || !a || !b) return;
  const out = slotOf(make), c = out && out.getBoundingClientRect(), w = Math.min(a.width, b.width) * .8, mid = r => [r.left + r.width / 2 - w / 2, r.top + r.height / 2 - w / 2];
  const [ax, ay] = mid(a), [bx, by] = mid(b), fa = flyer(held, ax, ay, w), fb = flyer(it, bx, by, w), icon = out && out.querySelector('svg');
  if (icon) icon.style.visibility = 'hidden';
  const dx = bx - ax, dy = by - ay, ease = 'cubic-bezier(.4,0,.3,1)';
  anim(fa, [{ transform: 'none' }, { transform: `translate(${dx * .5}px,${dy * .5 - w * .5}px) rotate(-12deg) scale(1.08)`, offset: .5 }, { transform: `translate(${dx * .82}px,${dy * .82}px) rotate(-6deg) scale(.9)`, offset: .9, opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(.8)`, opacity: 0 }], { duration: 380, easing: ease, fill: 'forwards' }).then(() => fa.remove());
  anim(fb, [{ transform: 'none' }, { transform: 'none', offset: .75 }, { transform: 'scale(1.1)', offset: .9, opacity: 1 }, { transform: 'scale(.8)', opacity: 0 }], { duration: 420, fill: 'forwards' }).then(() => fb.remove());
  if (!c) return;
  const [cx, cy] = mid(c), fm = flyer(make, bx, by, w); fm.style.opacity = '0';
  anim(fm, [{ transform: 'scale(.7)', opacity: 0 }, { transform: 'scale(.7)', opacity: 0, offset: .4 }, { transform: 'scale(1.18)', opacity: 1, offset: .58 },
    { transform: `translate(${(cx - bx) * .9}px,${(cy - by) * .9}px) scale(1.06)`, offset: .82, opacity: 1 }, { transform: `translate(${cx - bx}px,${cy - by}px) scale(.97)`, offset: .92, opacity: 1 }, { transform: `translate(${cx - bx}px,${cy - by}px)`, opacity: 1 }],
    { duration: 760, easing: 'ease-out', fill: 'forwards' }).then(() => { fm.remove(); const i2 = slotOf(make)?.querySelector('svg'); if (i2) i2.style.visibility = ''; if (icon) icon.style.visibility = ''; });
}
// a lamp just lit, or made brighter: its light spreads out from the size it was, not at once
function lightGrows(r0, r1) {
  if (still() || !(r1 > 0) || r1 === r0) return;
  const k = Math.max(0, r0) / r1;
  for (const id of ['bIn', 'bHole', 'bWarm', 'bTint']) { const e = document.getElementById(id), r = e && +e.getAttribute('r'); if (r) anim(e, [{ r: (r * k) + 'px' }, { r: (r * 1.04) + 'px', offset: .8 }, { r: r + 'px' }], { duration: 700, easing: 'cubic-bezier(.3,0,.2,1)' }); }
}
function openInspect(it) {
  const L = LV(), item = L.items[it];
  $('iTitle').textContent = item.name;
  $('iPic').innerHTML = Art.icon(it) + (item.shows ? `<p>${typeof item.shows === 'string' ? item.shows.split('').join(' ') : item.shows.join(' ')}</p>` : '');
  $('inspect').hidden = false; $('iKeep').focus();
}
$('iDrop').onclick = () => { RUN().held = null; $('inspect').hidden = true; drawAll(); save(); };
$('iKeep').onclick = () => { $('inspect').hidden = true; };
$('inspect').onclick = e => { if (e.target.id === 'inspect') $('inspect').hidden = true; };

// the light follows the pointer (a little above a finger, so the finger doesn't hide it)
let beamT = 0;
// where a finger points in the picture. On a touch screen the light sits a little above the finger, so the finger
// doesn't hide it; near the bottom of the room it comes down to the finger, so the bottom can be lit too
function toView(e) {
  const sc = $('scene'), m = sc.getScreenCTM(); if (!m) return null;
  const v = $('view').getBoundingClientRect(), lift = e.pointerType === 'touch' ? 50 * Math.max(0, Math.min(1, (v.bottom - e.clientY) / 120)) : 0;
  const p = new DOMPoint(e.clientX, e.clientY - lift).matrixTransform(m.inverse());
  // and the light stays on the part of the picture that is on screen
  const a = new DOMPoint(v.left, v.top).matrixTransform(m.inverse()), b = new DOMPoint(v.right, v.bottom).matrixTransform(m.inverse());
  return [Math.max(a.x, Math.min(b.x, p.x)), Math.max(a.y, Math.min(b.y, p.y))];
}
// the light goes where the finger is: it glides there if the finger lands away from it, then follows the finger
// directly; one move a frame however many the finger sends
let beamAim = null, aimRaf = 0, drag = null;
const beamOn = () => { const L = LV(), run = RUN(); return S.screen === 'play' && lightR(L, run) > 0 && E.isDark(L, run, run.view); };
function moveBeam(e) {
  if (!beamOn()) return;
  const p = toView(e); if (!p) return;
  beamAim = p;
  if (still()) { setBeam(...beamAim); return; }
  if (!aimRaf) aimRaf = requestAnimationFrame(stepBeam);
}
function stepBeam() {
  aimRaf = 0; if (!beamAim) return;
  const dx = beamAim[0] - beam.x, dy = beamAim[1] - beam.y, d = Math.hypot(dx, dy);
  if (d < 24) { setBeam(...beamAim); beamAim = null; return; }
  setBeam(beam.x + dx * .4, beam.y + dy * .4); aimRaf = requestAnimationFrame(stepBeam);
}
// a tap acts where the finger is: the light gets there first
const beamThere = () => { if (beamAim) { cancelAnimationFrame(aimRaf); aimRaf = 0; setBeam(...beamAim); beamAim = null; } };
function setBeam(x, y) {
  beam = { x: Math.max(0, Math.min(VW, x)), y: Math.max(0, Math.min(VH, y)) };
  const c = $('bIn'); if (c && $('scene').querySelector('[mask="url(#mReveal)"]')) { c.setAttribute('cx', beam.x); c.setAttribute('cy', beam.y); }   // marks only the light shows, inside the room's picture
  placeBeam();
  // marks that only show in the light are found by holding it on them (a thrown pattern: all of it on the wall)
  const L = LV(), run = RUN();
  clearTimeout(beamT);
  const s = L.steps.find(x => x.beam && !run.done[x.id] && (!x.lamp || run.held === x.lamp) && E.spot(L, x.spot).view === run.view && E.ready(L, run, x) && beamCovers(L, run, E.spot(L, x.spot)) && (!x.throws || (beam.x >= x.throws[0] && beam.x <= x.throws[2] && beam.y >= x.throws[1] && beam.y <= x.throws[3])));
  if (s) beamT = setTimeout(() => { if (lightR(L, RUN())) tapSpot(s.spot); }, fast ? 0 : 650);
}
$('scene').addEventListener('pointerdown', e => {
  tappedUp = false;
  if (!beamOn()) { drag = null; return; }
  if (drag && e.pointerId !== drag.id) return;   // a second finger (a thumb resting on the glass) does not take the light
  // a drag never becomes a tap (a finger's moves come here wherever it goes: touch keeps to where it went down)
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
  moveBeam(e);
});
window.addEventListener('pointermove', e => {
  if (e.pointerType === 'touch' || drag || S.screen !== 'play' || $('scene').contains(e.target)) return;
  moveBeam(e);   // the header and the shelf cover the top and bottom of the room: over them, the mouse still steers the light
});
$('scene').addEventListener('pointermove', e => {
  if (drag && e.pointerId === drag.id && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 12) drag.moved = true;
  if (drag ? e.pointerId === drag.id : e.pointerType !== 'touch') moveBeam(e);   // only the finger holding the light moves it
});
// a wheel turns by a tap on the symbol wanted, or by a swipe: up brings the one below into the window, down the one above
let swipe = null;
$('scene').addEventListener('pointerdown', e => { const k = e.target.closest('.pzk[data-pz]'); swipe = k && /^Wheel/.test(k.getAttribute('aria-label')) ? { k: k.dataset.pz, y: e.clientY, used: false } : null; });
$('scene').addEventListener('pointermove', e => {
  if (!swipe) return; const dy = e.clientY - swipe.y;
  if (Math.abs(dy) > 22) { swipe.used = true; swipe.y = e.clientY; pressLock(swipe.k, dy < 0 ? 1 : -1); }
});
function sceneTap(t) {
  if (swipe && swipe.used) { swipe = null; return; }
  swipe = null;
  const k = t.closest('[data-pz]'); if (k) { pressLock(k.dataset.pz, +(t.closest('[data-dir]')?.dataset.dir || 1)); return; }
  const sp = t.closest('[data-spot]'); if (sp) tapSpot(sp.dataset.spot);
}
// in the dark a finger taps as it lifts: after a quick flick of the light the browser takes the next tap for one that
// stops a fling and sends no click. A drag lets go of the light and does nothing else
let tappedUp = false;   // the click that follows a finger lifted is that same finger: already done
$('scene').addEventListener('pointerup', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag; drag = null;
  tappedUp = true; if (d.moved) return;
  beamThere(); sceneTap(e.target);
});
$('scene').addEventListener('pointercancel', () => { drag = null; });
$('scene').addEventListener('click', e => {
  if (tappedUp) { tappedUp = false; return; }   // done as the finger lifted
  if (bxSwiped) { bxSwiped = false; return; }   // a box turned by a swipe: not a tap
  sceneTap(e.target);
});
// the room covers all of #view, so a finger never lands on #view itself, unless the browser has lost the room under it: seen now
// and then after something moved and the Menu was opened, the room drawn as always but no tap reaching it, until a style of
// it changed. Then one is changed (0 and none stand the same here), and the tap goes to what is under the finger, if it is
// lifted where it came down
let lostAt = null;
$('view').addEventListener('pointerdown', e => { lostAt = e.target === $('view') ? [e.clientX, e.clientY] : null; if (lostAt) $('stage').style.zIndex = $('stage').style.zIndex ? '' : 0; });
$('view').addEventListener('click', e => { if (e.target !== $('view')) return; const at = lostAt; lostAt = null; if (!at || Math.hypot(e.clientX - at[0], e.clientY - at[1]) > 14) return; const u = document.elementFromPoint(e.clientX, e.clientY);
  if (u && u.closest('#stage')) u.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY })); });
$('inv').addEventListener('click', e => { const b = e.target.closest('[data-item]'); if (b) tapItem(b.dataset.item); });
$('turnL').onclick = () => turn(-1);
$('turnR').onclick = () => turn(1);
$('zoomOut').onclick = zoomOut;

// ---------- hints: a note that unfolds, one fold at a time ----------
const FOLDS = ['Nudge', 'Where to look', 'The answer'];
function drawHints() {
  const L = LV(), run = RUN(), h = E.hint(L, run);
  if (!h) { $('tiers').innerHTML = '<div class="fold">Nothing left to find.</div>'; $('hNote').textContent = ''; return; }
  $('tiers').innerHTML = FOLDS.map((name, i) => i < h.shown ? `<div class="fold"><b>${name}</b>${h.texts[i]}</div>`
    : `<div class="fold shut">${name}<button ${i === h.shown ? 'id="hShow"' : 'disabled'}>Unfold</button></div>`).join('');
  $('hNote').textContent = `Folds opened in this level: ${run.hintsUsed}`;
  const b = $('hShow');
  if (b) b.onclick = () => { E.revealHint(L, run); S.hints[L.id] = (S.hints[L.id] || 0) + 1; SND.fold(); drawHints(); drawTop(); save(); ($('hShow') || $('hintX')).focus(); };
}
function openHints() { if (S.screen !== 'play' || RUN().escaped || paused) return; drawHints(); $('hints').hidden = false; stopClock(); ($('hShow') || $('hintX')).focus(); }
function closeHints() { $('hints').hidden = true; startClock(); }
$('hintBtn').onclick = openHints;
$('hintX').onclick = closeHints;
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
document.addEventListener('visibilitychange', () => { document.body.classList.toggle('away', document.hidden); if (document.hidden) { stopClock(); save(); } else startClock(); });

// ---------- escaped ----------
// the win, kept at once: how many times escaped, and the best time (what was best before, to show the new one beside it)
function recordEscape(L, run) {
  stopClock();
  S.esc[L.id] = (S.esc[L.id] || 0) + 1;
  const b = S.best[L.id], isBest = !b || run.elapsed < b.t;
  if (isBest) S.best[L.id] = { t: run.elapsed, h: run.hintsUsed };
  save();
  return { b, isBest };
}
function escaped({ b, isBest }) {
  const L = LV(), run = RUN();
  const nx = E.nextLevel(L), left = E.levelsOf(L.type).length - E.levelsOf(L.type).filter(x => S.esc[x.id]).length;
  setTimeout(() => celebrate(L, run, b, isBest).then(() => {
    $('dLine').textContent = `${E.fmtTime(run.elapsed)} \u00b7 ${run.hintsUsed === 0 ? 'no hints' : plural(run.hintsUsed, 'hint')}`;
    $('dMore').textContent = nx ? `Next: ${nx.name}` : `That was the last ${E.TYPES[L.type].name} level built so far${left ? '' : ', and you have escaped them all'}. More are coming.`;
    $('dNext').textContent = nx ? 'Next level' : 'Other kinds';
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
// the phone's status bar takes the colour of what fills the top of the screen, so the celebration has no seam above it
const statusBar = c => { const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = c; };
const PAGE_BAR = document.querySelector('meta[name=theme-color]')?.content || '#120b1a';
// with a popup, the pause cover or the Menu open, the top of the screen is the page under a dark layer: the bar follows it
const DIM_BAR = '#060409';   // #120b1a under #000a
const MENU_FULL = matchMedia('(max-width:600px)'), MENU_BAR = '#2c1c3e';   // a full-screen Menu: the bar takes its top colour
function syncBar() {
  const open = !$('cel').hidden ? '#000000' : $('menu').open && MENU_FULL.matches ? MENU_BAR : $('menu').open || [...document.querySelectorAll('.dim')].some(d => !d.hidden) ? DIM_BAR : PAGE_BAR;
  if (document.querySelector('meta[name=theme-color]')?.content !== open) statusBar(open);
}
MENU_FULL.addEventListener?.('change', syncBar);
new MutationObserver(syncBar).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden', 'open'] });
function celebrate(L, run, before, isBest) {
  return new Promise(resolve => {
    const el = $('cel'), t = run.elapsed, calm = still();
    el.style.setProperty('--rc', CEL_COL[L.type] || '#ffc83a');
    const wayOut = L.steps.find(x => x.escape)?.item;   // the level's own way out, as it was drawn on the shelf: the bee key, the star key, the ring
    el.querySelector('.cart').innerHTML = wayOut ? Art.icon(wayOut) : CEL_ART; el.querySelector('.cart').dataset.item = wayOut || '';
    $('celPlace').textContent = `${L.name} \u00b7 level ${L.n}`;
    const hints = run.hintsUsed === 0 ? 'No hints used' : plural(run.hintsUsed, 'hint') + ' used';
    const best = !before ? ['First escape', ''] : isBest ? [`New best time, was ${E.fmtTime(before.t)}`, 'new'] : [`Best ${E.fmtTime(before.t)}`, ''];
    $('celSub').replaceChildren(...[[hints, ''], best].map(([txt, cls]) => Object.assign(document.createElement('span'), { textContent: txt, className: cls })));
    el.hidden = false; el.classList.remove('in', 'pulse'); void el.offsetWidth; el.classList.add('in'); statusBar('#000000');
    fitOne($('celTitle')); fitOne($('celPlace'));
    SND.win();
    // gold keys falling behind the words
    const cv = el.querySelector('canvas'), ctx = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
    const W = cv.width = innerWidth * dpr, H = cv.height = innerHeight * dpr, area = Math.min(1, innerWidth * innerHeight / (1100 * 800));
    const N = fast ? 0 : calm ? 12 : Math.round(60 * (.4 + .6 * area));
    const keys = Array.from({ length: N }, () => ({ x: Math.random() * W, y: calm ? Math.random() * H : -Math.random() * H * 1.2, vx: (Math.random() - .5) * 1.6 * dpr, vy: (1.5 + Math.random() * 3) * dpr, s: (7 + Math.random() * 6) * dpr, a: Math.random() * 6.28, va: (Math.random() - .5) * .12 }));
    let alive = true, lastDraw = 0;
    // the keys that fall are the level's own way out, as on the shelf (the bee key, the star key, the ring), drawn once as a picture
    let keyPic = null;
    if (wayOut) { const im = new Image(); im.onload = () => { keyPic = im; if (calm && N) draw(); }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="96" height="96"><defs>${Art.DEFS}</defs>${Art.icon(wayOut).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`); }
    const drawKey = k => {
      if (keyPic) { ctx.save(); ctx.translate(k.x, k.y); ctx.rotate(k.a); const z = k.s * 5; ctx.drawImage(keyPic, -z / 2, -z / 2, z, z); ctx.restore(); return; }
      ctx.save(); ctx.translate(k.x, k.y); ctx.rotate(k.a);
      let g = k.g;   // a key's gold depends only on its size: made once, not 60 times a frame
      if (!g) { g = k.g = ctx.createLinearGradient(-k.s, -k.s, k.s, k.s); g.addColorStop(0, '#fff6c0'); g.addColorStop(.5, '#f2c14a'); g.addColorStop(1, '#a8680e'); }
      ctx.strokeStyle = g; ctx.fillStyle = g; ctx.lineWidth = k.s * .45;
      ctx.beginPath(); ctx.arc(-k.s * 1.1, 0, k.s * .7, 0, 6.283); ctx.stroke();
      ctx.fillRect(-k.s * .4, -k.s * .22, k.s * 2.2, k.s * .44); ctx.fillRect(k.s * 1.2, k.s * .1, k.s * .35, k.s * .6); ctx.fillRect(k.s * 1.65, k.s * .1, k.s * .3, k.s * .45);
      ctx.restore();
    };
    const draw = ts => {   // ts: a frame's time; none for the first drawing
      if (!alive) return;
      ctx.clearRect(0, 0, W, H);
      const now = performance.now(), f = lastDraw ? Math.min(3, (now - lastDraw) / (1000 / 60)) : 1; if (ts !== undefined) lastDraw = now;   // 1 at 60 Hz, and for the first frame
      for (const k of keys) {
        if (!calm) { k.vy += .05 * dpr * f; k.x += k.vx * f; k.y += k.vy * f; k.a += k.va * f; if (k.y - k.s * 3 > H) { k.y = -k.s * 3; k.vy = (1.5 + Math.random() * 2.5) * dpr; k.x = Math.random() * W; } }
        drawKey(k);
      }
      if (!calm) requestAnimationFrame(draw);
    };
    if (N && !(calm && wayOut)) draw(); else ctx.clearRect(0, 0, W, H);   // standing still they are drawn once, when their picture is ready
    // the time counts up to the escape time, ticking, then holds
    const tEl = $('celTime');
    let counting = !calm && t > 0, pos = 0, rate = 1 / Math.min(2600, 900 + t * 8), last = 0, lastTick = 0, shownAt = 0;
    const showT = v => { tEl.textContent = E.fmtTime(v); };
    const done = () => { counting = false; showT(t); shownAt = performance.now(); el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse'); };
    const step = now => {
      if (!counting || !alive) return;
      pos = Math.min(1, pos + (now - last) * rate); last = now;
      showT(Math.floor(t * (1 - Math.pow(1 - pos, 3))));
      if (now - lastTick > 90) { SND.tick(); lastTick = now; }
      if (pos < 1) requestAnimationFrame(step); else done();
    };
    if (counting) { showT(0); setTimeout(() => { last = performance.now(); requestAnimationFrame(step); }, 450); } else done();
    const tap = () => {
      if (counting) { rate = Math.max(rate, (1 - pos) / 600); return; }
      if (!fast && performance.now() - shownAt < 700) return;   // the time stays up a moment before a tap can close it
      alive = false; el.hidden = true; statusBar(PAGE_BAR); el.onclick = null; removeEventListener('keydown', key, true); celEnd = null; resolve();
    };
    const key = e => { if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') { e.preventDefault(); e.stopImmediatePropagation(); tap(); } };
    el.onclick = tap; addEventListener('keydown', key, true);
    celEnd = () => { alive = false; el.hidden = true; statusBar(PAGE_BAR); el.onclick = null; removeEventListener('keydown', key, true); celEnd = null; };
  });
}
$('dLevels').onclick = () => { $('done').hidden = true; goLevels(LV().type); };
$('dNext').onclick = () => { const nx = E.nextLevel(LV()); $('done').hidden = true; if (nx) goPlay(nx.id); else goHome(); };

// ---------- header ----------
$('backBtn').onclick = back;
function back() {
  if (!$('done').hidden || !$('cel').hidden) return;
  if (S.screen === 'play') { if (!isWall(RUN().view)) return zoomOut(); setPause(false); save(); goLevels(LV().type); }
  else if (S.screen === 'levels') move('out', goHome);
}
$('soundBtn').onclick = () => setSound(!S.sound);
$('rulesBtn').onclick = () => openMenu('rules');

// ---------- menu: a drawer from the left ----------
function openMenu(tab = 'play') {
  stopClock();
  $('levelPart').hidden = S.screen !== 'play'; $('nextPart').hidden = S.screen === 'play';
  if (S.screen === 'play') {
    const L = LV(), run = RUN(), n = Object.keys(run.done).length;
    $('levelKind').textContent = `${E.TYPES[L.type].name}, level ${L.n}`; $('levelName').textContent = L.name;
    $('levelTiles').innerHTML = tiles([[E.fmtTime(run.elapsed), 'on the clock'], [`${n}/${L.steps.length}`, 'steps done'], [run.hintsUsed, run.hintsUsed === 1 ? 'hint opened' : 'hints opened']]);
  } else drawNext();
  $('appPart').hidden = !!window.Capacitor;   // the app does not offer itself
  $('restartConfirm').hidden = true; $('restart').hidden = false; $('progConfirm').hidden = true; $('progReset').hidden = false;
  drawSound(); $('optGlint').setAttribute('aria-checked', S.glint);
  drawStats();
  $('progNote').textContent = `Resetting clears every level, time and hint count; settings stay.`;
  selTab(tab);
  $('menu').showModal();
}
function selTab(tab) {
  for (const b of document.querySelectorAll('.tab')) { const on = b.dataset.tab === tab; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; }
  for (const p of document.querySelectorAll('#menu .dbody')) p.hidden = p.id !== 'tab-' + tab;
  $('tab-' + tab).append($('verFoot'));   // the name and version at the end of every tab, scrolling with it
}
// labelled numbers: a big value with a small label under it
const tiles = list => list.map(([v, l]) => `<div class="tile"><b>${v}</b><span>${l}</span></div>`).join('');
// outside a level: for each kind, the first level not yet escaped and how far it has got
let goOnId = null;
function drawNext() {
  $('playTiles').innerHTML = tiles(E.TYPE_ORDER.map(t => { const ls = E.levelsOf(t); return [`${ls.filter(L => S.esc[L.id]).length}/${ls.length}`, E.TYPES[t].name]; }));
  // Continue: the level you were in, if not yet escaped; else the next level of the kind you last chose; else of any kind
  const nextOf = t => E.levelsOf(t).find(x => !S.esc[x.id]), cur = S.cur && E.level(S.cur);
  const L = cur && !S.esc[cur.id] && unlocked(cur) ? cur : nextOf(S.type) || E.TYPE_ORDER.map(nextOf).find(Boolean);
  goOnId = L ? L.id : null; $('goOn').hidden = !L;
  if (L) { const r = S.runs[L.id], started = r && !r.escaped && (Object.keys(r.done).length || r.elapsed); $('goOn').textContent = `${started ? 'Continue' : 'Play'} ${L.name}`; }
  $('nextRows').innerHTML = E.TYPE_ORDER.map(t => {
    const ls = E.levelsOf(t), L = ls.find(x => !S.esc[x.id]);
    if (!L) return `<div class="srow"><i class="k">${E.TYPES[t].name}</i><span>${ls.length === 1 ? 'The level' : 'All ' + ls.length} escaped</span><span class="t">Done</span></div>`;
    const n = Object.keys(S.runs[L.id]?.done || {}).length;
    return `<div class="srow"><i class="k">${E.TYPES[t].name}</i><span>${L.n}. ${L.name}</span><span class="t${n ? '' : ' no'}">${n ? `${n} of ${plural(L.steps.length, 'step')}` : 'New'}</span></div>`;
  }).join('');
}
// every level: how many escaped, escapes in all, hints opened in all
function allTiles() {
  const got = E.LEVELS.filter(L => S.esc[L.id]).length, times = Object.values(S.esc).reduce((a, b) => a + b, 0), hints = Object.values(S.hints).reduce((a, b) => a + b, 0);
  return tiles([[`${got}/${E.LEVELS.length}`, 'levels escaped'], [times, times === 1 ? 'escape in all' : 'escapes in all'], [hints, hints === 1 ? 'hint opened' : 'hints opened']]);
}
function drawStats() {
  $('allTiles').innerHTML = allTiles();
  $('statCards').innerHTML = E.TYPE_ORDER.map(t => {
    const ls = E.levelsOf(t), got = ls.filter(L => S.esc[L.id]).length;
    const rows = ls.map(L => {
      const b = S.best[L.id], h = S.hints[L.id] || 0;
      return `<div class="srow"><span>${L.n}. ${L.name}</span><span class="t${b ? '' : ' no'}">${b ? E.fmtTime(b.t) : 'Not yet'}</span>${S.esc[L.id] || h ? `<small>Escaped ${plural(S.esc[L.id] || 0, 'time')} \u00b7 ${plural(h, 'hint')} opened</small>` : ''}</div>`;
    }).join('');
    return `<div class="kcard"><div class="kh"><h3>${E.TYPES[t].name}</h3><em>${got} of ${ls.length} escaped</em></div><div class="bar"><i style="width:${ls.length ? got / ls.length * 100 : 0}%"></i></div>${rows}<p class="fine">${ls.length} of ${E.PLANNED} planned levels built so far</p></div>`;
  }).join('');
}
$('menuBtn').onclick = () => openMenu();
$('menuClose').onclick = () => $('menu').close();
$('menu').addEventListener('close', () => { startClock(); if (S.screen === 'play') drawAll(); });
$('menu').addEventListener('click', e => { if (e.target.id === 'menu') $('menu').close(); });
document.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('.tab'); if (b) selTab(b.dataset.tab); });
document.querySelector('.tabs').addEventListener('keydown', e => {
  const tabs = [...document.querySelectorAll('.tab')], i = tabs.findIndex(b => b.getAttribute('aria-selected') === 'true');
  const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
  e.preventDefault(); const nb = tabs[(i + d + tabs.length) % tabs.length]; selTab(nb.dataset.tab); nb.focus();
});
$('goOn').onclick = () => { const id = goOnId; if (!id) return; $('menu').close(); goPlay(id); };
$('optSound').onclick = () => setSound(!S.sound);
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
  if (!$('done').hidden || !$('cel').hidden) return;
  if (lk === 'm') { e.preventDefault(); return setSound(!S.sound); }
  if (k === '?') { e.preventDefault(); return openMenu('rules'); }
  if (S.screen === 'home' && (k === 'ArrowLeft' || k === 'ArrowRight') && !e.target.closest('input')) { e.preventDefault(); return centreDoor(Math.max(0, Math.min(E.TYPE_ORDER.length - 1, door + (k === 'ArrowRight' ? 1 : -1)))); }
  if (S.screen !== 'play' || !$('hints').hidden || !$('inspect').hidden) return;
  if (k === 'ArrowLeft') { e.preventDefault(); return turn(-1); }
  if (k === 'ArrowRight') { e.preventDefault(); return turn(1); }
  if (lk === 'h') { e.preventDefault(); return openHints(); }
  if (lk === 'p') { e.preventDefault(); return setPause(!paused); }
});

// ---------- the phone's back gesture (and a browser's Back): one step back, as the arrow ----------
// The page keeps one history entry for every step there is to go back: a list, a level, each close-up deeper, and one
// more for what is open over them (Menu, hints, a picture looked at, the pause). Back takes the top one, and the page
// follows. An entry is only added in answer to a tap or a key (a browser passes over entries a page adds by itself, and
// Back would leave the game): a level carried on at start adds its entries at the first touch. Steps taken with the
// arrow, Esc or a tap take their entries away again, so nothing is left behind and on the main screen Back leaves.
// Not in the Android app: there app/native.js takes Back itself
const NATIVE = document.documentElement.classList.contains('native');
function depth() {   // close-ups in from the wall
  if (S.screen !== 'play' || !S.cur) return 0;
  const L = LV(); let v = RUN().view, n = 0;
  while (L.views[v] && L.views[v].up && n < 9) { v = L.views[v].up; n++; }
  return n;
}
const ended = () => !$('done').hidden || !$('cel').hidden;   // a level's end: Back goes to its list
const steps = () => (S.screen === 'levels' ? 1 : S.screen === 'play' ? 2 + (ended() ? 0 : depth()) : 0)
  + $('menu').open + !$('hints').hidden + !$('inspect').hidden + !!paused;
const kept = () => (history.state && history.state.ll) || 0;
const touching = () => TEST || !navigator.userActivation || navigator.userActivation.isActive;
let dropping = 0;   // entries are being taken away: the Back that does it is not the player's
function syncBack() {
  if (dropping || NATIVE) return;
  const want = steps(); let have = kept();
  if (have < want && touching()) while (have < want) history.pushState({ ll: ++have }, '');
  if (have > want) { dropping = setTimeout(() => { dropping = 0; syncBack(); }, 1000); history.go(want - have); }
}
let celEnd = null;   // set while a level's end shows: closes it without going on to the next level
function stepBack() {
  if ($('menu').open) return $('menu').close();
  if (!$('hints').hidden) return closeHints();
  if (!$('inspect').hidden) { $('inspect').hidden = true; return; }
  if (!$('cel').hidden && celEnd) { celEnd(); return goLevels(LV().type); }
  if (!$('done').hidden) return $('dLevels').click();
  if (paused) return setPause(false);
  back();   // the arrow's step: a close-up to its wall, a level to its list, a list to the main screen
}
if (!NATIVE) {
  addEventListener('popstate', () => {
    if (dropping) { clearTimeout(dropping); dropping = 0; return syncBack(); }
    for (let n = 0; n < 3; n++) { const w = steps(); if (w <= kept()) break; stepBack(); if (steps() === w) break; }   // a step that takes a while (a close-up sliding out) counts when it lands
    syncBack();
  });
  for (const e of ['pointerup', 'keydown']) addEventListener(e, () => setTimeout(syncBack), true);   // the first touch adds what a carried-on level needs
}
const watch = new MutationObserver(syncBack);
for (const id of ['hints', 'inspect', 'pauseCover', 'done', 'cel']) watch.observe($(id), { attributes: true, attributeFilter: ['hidden'] });
watch.observe(document.body, { attributes: true, attributeFilter: ['data-screen'] });
watch.observe($('menu'), { attributes: true, attributeFilter: ['open'] });

addEventListener('resize', () => { fitTitle(); fitScene(); if (S.screen === 'home') { centreDoor(door, false); shapeDoors(); } });

// ---------- start where the player left off ----------
drawSound();
if (S.screen === 'play' && S.cur) { goPlay(S.cur); const run = RUN(); if (run.elapsed || Object.keys(run.done).length) cap(`Carrying on where you left off, at ${E.fmtTime(run.elapsed)}`, 2600); }
else if (S.screen === 'levels') goLevels(S.type);
else goHome();
document.fonts?.ready.then(() => { inkAt.clear(); for (const of of ['0', 'H']) for (const fam of ['Georgia,serif', 'Rubik,system-ui,sans-serif']) Art.T(0, 0, 1, '', of, `font-family="${fam}"`); if (S.screen === 'play' && !busy) drawScene(); fitTitle(); fitScene(); });   // what is written in the room stands by its own font's height, once that is here

if (TEST) window.__ll = {
  pw: () => parseFloat($('app').style.getPropertyValue('--pw')) || 0,
  get S() { return S; }, E, save, load,
  get L() { return LV(); }, get run() { return RUN(); }, get paused() { return paused; }, get place() { return capPlace.last; }, get busy() { return busy; }, get beam() { return beam; }, get door() { return door; },
  set fast(v) { fast = !!v; document.documentElement.classList.toggle('fast', fast); },
  setBeam, goHome, goLevels, goPlay,
  // what the room would draw now, fresh: the tools check the screen shows it (no stale picture left after a step)
  redraw: () => drawScene(),
  takeAt: id => takeBox(LV(), RUN(), E.spot(LV(), id)),   // where a thing's way to the shelf starts
  capInfo: L => capInfo(L), capAt: () => capAt, capKey: L => { const c = $('cap'); return capKey(L, getComputedStyle(c), S.screen === 'play' ? capFree(c) : Infinity); },   // the room drawn again as it is (after fast is turned off: a box comes up in 3D)
  fresh: () => { const L = LV(), run = RUN(); return { ...roomNow(L, run).m, shelf: run.items.join(',') }; },
};
try { if ('serviceWorker' in navigator && !TEST && !window.Capacitor &&   // the Android app has every file inside already
    (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname))) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch {}
})();

showVersion(document.getElementById('ver'));
