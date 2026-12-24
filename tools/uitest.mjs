// Runs tests/ui.html (the browser tests) in Chromium and prints the result, like arcade-kit's test-ui.
//   node tools/uitest.mjs [--only <word in test names>] [--dir <game folder>]
import { args, launch, serve } from './lib/harness.mjs';
const o = args();
const srv = await serve(o.dir, o.port), b = await launch();
const page = await b.newPage({ viewport: { width: 1280, height: 900 } }), errors = [];
page.on('pageerror', e => errors.push(e.message));
const t0 = Date.now();
await page.goto(`${srv.url}/tests/ui.html${o.only ? '?only=' + encodeURIComponent(o.only) : ''}`);
await page.waitForFunction(() => { const s = document.getElementById('sum'); return s && !/Running/i.test(s.textContent); }, null, { timeout: 600000, polling: 250 });
const sum = (await page.textContent('#sum')).trim();
const rows = await page.$$eval('#out tr', trs => trs.map(tr => tr.innerText.replace(/\s+/g, ' ').trim()));
for (const r of rows) console.log((/^FAIL/.test(r) ? 'x ' : '  ') + r.slice(0, 600));
console.log(`${sum} in ${((Date.now() - t0) / 1000).toFixed(0)}s${errors.length ? ' | page errors: ' + errors.join(' | ') : ''}`);
const m = sum.match(/(\d+) \/ (\d+) passed/);
await b.close(); srv.close();
process.exit(m && m[1] === m[2] && +m[2] > 0 ? 0 : 1);
