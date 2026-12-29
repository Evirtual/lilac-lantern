// The phone's Back, as a player has it: the game without ?test, real clicks, and the browser's own Back. Every step in
// (a list, a level, a close-up, the Menu) must add exactly one history entry, and every Back must undo exactly one, until
// on the main screen Back leaves the game. A level carried on at start adds no entries until the first touch, then its own.
// (A browser passes over entries a page adds without a tap; this headless one may not, so the count is what it checks.)
//
//   node tools/backsteps.mjs [--dir <game folder>]     EXE=<chrome> picks the browser, as the other tools
import { serve, phone, launch, args, ROOT } from './lib/harness.mjs';
const dir = args({ dir: ROOT }).dir;
const b = await launch(), srv = await serve(dir, 0);
const { page } = await phone(b, [411, 704], { scale: 1 });
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
await page.goto('about:blank'); await page.goto(srv.url + '/'); await page.waitForFunction(() => document.fonts.status === 'loaded'); await page.waitForTimeout(400);
const base = await page.evaluate(() => history.length);
const at = () => page.evaluate(b => ({ screen: document.body.dataset.screen, where: document.getElementById('where')?.textContent.trim(), menu: document.getElementById('menu').open, extra: history.length - b, ll: history.state?.ll || 0 }), base);
const say = async m => { const a = await at(); console.log('     ', m.padEnd(26), JSON.stringify(a)); return a; };
const steps = [];
await say('main screen');
await page.click('#enter'); await page.waitForTimeout(700); let a = await say('Step in: a list'); ok(a.ll === 1 && a.extra === 1, 'a list: 1 entry'); steps.push('levels');
const id = await page.evaluate(() => document.querySelector('[data-level]:not([disabled])').dataset.level);
await page.click(`[data-level="${id}"]`); await page.waitForTimeout(900); a = await say('a level'); ok(a.ll === 2 && a.extra === 2, 'a level: 2 entries'); steps.push('play');
// a spot that opens a close-up, on this wall or the next
let inClose = false;
for (let t = 0; t < 4 && !inClose; t++) {
  const spots = await page.evaluate(id => { const L = LevelData.find(l => l.id === id); return [...document.querySelectorAll('#scene [data-spot]')].map(e => { const sp = L.spots.find(s => s.id === e.dataset.spot); const r = e.getBoundingClientRect(); return sp && sp.go && L.views[sp.go] && L.views[sp.go].up ? [r.x + r.width / 2, r.y + r.height / 2, sp.id] : null; }).filter(Boolean); }, id);
  for (const [x, y] of spots) { await page.mouse.click(x, y); await page.waitForTimeout(900); const w = (await at()).where; if (await page.evaluate(() => document.querySelector('#turnR').disabled)) { inClose = true; break; } }
  if (!inClose) { await page.click('#turnR'); await page.waitForTimeout(700); }
}
a = await say('a close-up'); ok(inClose && a.ll === 3 && a.extra === 3, 'a close-up: 3 entries'); if (inClose) steps.push('close-up');
await page.click('#menuBtn'); await page.waitForTimeout(400); a = await say('the Menu'); ok(a.ll === steps.length + 1, 'the Menu: one more entry'); steps.push('menu');
for (let i = steps.length; i > 0; i--) {
  const before = await at();
  await page.goBack({ waitUntil: 'commit', timeout: 3000 }).catch(() => {}); await page.waitForTimeout(900);
  const left = page.url() === 'about:blank';
  if (left) { ok(false, `Back ${steps.length - i + 1} left the game (was on ${steps[i - 1]})`); break; }
  a = await say('Back'); ok(a.ll === i - 1, `Back ${steps.length - i + 1}: one step (${steps[i - 1]} closed), ${i - 1} left`);
}
await page.goBack({ waitUntil: 'commit', timeout: 3000 }).catch(() => {}); await page.waitForTimeout(500);
ok(page.url() === 'about:blank', 'on the main screen, the next Back leaves the game');
// a level carried on at start: no entries until the first touch, then its two
await page.goto(srv.url + '/'); await page.waitForTimeout(400);
await page.click('#enter'); await page.waitForTimeout(700); await page.click(`[data-level="${id}"]`); await page.waitForTimeout(900);
await page.goto('about:blank');
await page.goto(srv.url + '/'); await page.waitForTimeout(900);
const base2 = await page.evaluate(() => history.length);
a = await page.evaluate(() => ({ screen: document.body.dataset.screen, ll: history.state?.ll || 0 }));
ok(a.screen === 'play' && a.ll === 0, 'carried on into the level at start, no touch yet: no entries (' + JSON.stringify(a) + ')');
await page.mouse.click(205, 300); await page.waitForTimeout(500);
a = await page.evaluate(b => ({ screen: document.body.dataset.screen, ll: history.state?.ll || 0, extra: history.length - b }), base2);
ok(a.ll === 2 && a.extra === 2, 'the first touch adds its two (' + JSON.stringify(a) + ')');
await page.goBack({ waitUntil: 'commit', timeout: 3000 }).catch(() => {}); await page.waitForTimeout(900);
a = await page.evaluate(() => document.body.dataset.screen); ok(page.url() !== 'about:blank' && a === 'levels', 'Back: the list (' + a + ')');
await page.goBack({ waitUntil: 'commit', timeout: 3000 }).catch(() => {}); await page.waitForTimeout(900);
a = page.url() === 'about:blank' ? 'left' : await page.evaluate(() => document.body.dataset.screen); ok(a === 'home', 'Back: the main screen (' + a + ')');
await page.goBack({ waitUntil: 'commit', timeout: 3000 }).catch(() => {}); await page.waitForTimeout(500);
ok(page.url() === 'about:blank', 'then Back leaves');
console.log(fails ? fails + ' FAILED' : 'all passed'); await b.close(); srv.close(); process.exit(fails ? 1 : 0);
