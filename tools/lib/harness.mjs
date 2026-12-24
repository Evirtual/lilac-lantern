// Shared parts of the play tools: a browser, a little static server for any copy of the game, a phone, the game
// opened in it through its ?test hook, and the arithmetic to find a thing of the 360 x 640 picture on the screen.
// Nothing here knows a level: the tools read the levels from the page, so they work on any version of the code.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, extname, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const KIT = process.env.ARCADE_KIT || 'C:/Users/3dgar/arcade-kit/package.json';
export const { chromium } = createRequire(KIT)('playwright-core');

// the Chromium to drive: EXE if set, else the one playwright downloaded
export function chromePath() {
  if (process.env.EXE) return process.env.EXE;
  const base = join(process.env.LOCALAPPDATA || '', 'ms-playwright');
  for (const v of ['chromium-1255', 'chromium-1200', 'chromium-1181']) { const p = join(base, v, 'chrome-win64', 'chrome.exe'); if (existsSync(p)) return p; }
  throw new Error('No Chromium found: set EXE to a chrome.exe');
}
export const launch = () => chromium.launch({ executablePath: chromePath() });

// command line: --dir <game folder> --port <n> --out <folder> --levels a,b --sizes 412x915,360x780, plus flags
export function args(defaults = {}) {
  const o = { dir: ROOT, port: 0, levels: null, sizes: '412x915,360x780', ...defaults };
  const a = process.argv.slice(2);
  for (let i = 0; i < a.length; i++) {
    if (!a[i].startsWith('--')) continue;
    const k = a[i].slice(2), v = a[i + 1] && !a[i + 1].startsWith('--') ? a[++i] : true;
    o[k] = v;
  }
  o.dir = resolve(String(o.dir)); o.port = +o.port || 0;
  o.levels = o.levels && o.levels !== true ? String(o.levels).split(',') : null;
  o.sizes = String(o.sizes).split(',').map(s => s.split('x').map(Number));
  return o;
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
export async function serve(dir, port = 0) {
  const srv = createServer(async (q, r) => {
    let path = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    if (path.endsWith('/')) path += 'index.html';
    try { const f = await readFile(join(dir, path)); r.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(f); }
    catch { r.writeHead(404).end(); }
  }).listen(port, '127.0.0.1');
  await new Promise((ok, no) => { srv.once('listening', ok); srv.once('error', no); });
  return { url: `http://127.0.0.1:${srv.address().port}`, close: () => srv.close() };
}

// a touch phone: what an Android phone tells a page (touch, mobile, no mouse hover)
export async function phone(browser, [w, h], { scale = 1.5 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, hasTouch: true, isMobile: true,
    userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36' });
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', e => page.errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) page.errors.push('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400 && !/version\.json$/.test(r.url())) page.errors.push(`${r.status()} ${r.url()}`); });
  return { ctx, page };
}

// the game, fresh (no save), through its test hook. fast: no animations (the taps are still real)
// (a new browser context starts with no save; use one per run that must start fresh)
export async function openGame(page, url, { fast = true } = {}) {
  await page.goto(url + '/?test');
  await page.waitForFunction(() => window.__ll && document.fonts.status === 'loaded', null, { timeout: 15000 });
  await page.evaluate(f => { __ll.fast = f; }, fast);
  await page.waitForTimeout(60);
}

// a point of the picture (360 x 640 units) on the screen, in css px
export const toScreen = (page, x, y) => page.evaluate(([x, y]) => { const p = new DOMPoint(x, y).matrixTransform(document.getElementById('scene').getScreenCTM()); return [p.x, p.y]; }, [x, y]);

export const ensureDir = d => mkdir(d, { recursive: true });
export const slug = s => String(s).replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '');
