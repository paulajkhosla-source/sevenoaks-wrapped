// Captures desktop + mobile screenshots against a running local server (http://localhost:3100). Demo data only.
import { chromium } from 'playwright-core';
const BASE = process.env.BASE || 'http://localhost:3100'; const OUT = new URL('../screenshots/', import.meta.url).pathname;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const VPS = { desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }, mobile: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function login(page, s, n) { await page.goto(BASE + '/'); await page.fill('#surname', s); await page.fill('#number', n); await page.click('button[type=submit]'); await page.waitForURL('**/wrapped', { timeout: 10000 }); }
async function scrollAll(page) { const h = await page.evaluate(() => document.body.scrollHeight); for (let y = 0; y < h; y += 500) { await page.evaluate((y) => window.scrollTo(0, y), y); await sleep(250); } await sleep(1400); await page.evaluate(() => window.scrollTo(0, 0)); await sleep(300); }
let ip = 20;
for (const [name, opts] of Object.entries(VPS)) {
  const ctx = async () => { const c = await browser.newContext({ ...opts, extraHTTPHeaders: { 'x-forwarded-for': `10.20.0.${ip++}` } }); return c; };
  // login + demo panel
  let c = await ctx(); let p = await c.newPage(); await p.goto(BASE + '/'); await sleep(2000);
  await p.screenshot({ path: `${OUT}${name}-01-login.png`, fullPage: true });
  // error state: wrong details
  await p.fill('#surname', 'Smith'); await p.fill('#number', 'FAKE-0000'); await p.click('button[type=submit]'); await p.waitForSelector('[data-testid=login-error]'); await sleep(600);
  await p.screenshot({ path: `${OUT}${name}-02-login-error.png`, fullPage: true });
  // rate limit: more failures until 429
  for (let i = 0; i < 6; i++) { if (await p.locator('[data-kind=limit]').count()) break; await p.waitForFunction(() => !document.querySelector('button[type=submit]').disabled); await p.fill('#number', `FAKE-000${i + 1}`); await p.click('button[type=submit]'); await sleep(900); }
  await p.waitForSelector('[data-kind=limit]'); await sleep(600);
  await p.screenshot({ path: `${OUT}${name}-03-login-rate-limited.png`, fullPage: true }); await c.close();
  // results pages
  for (const [tag, s, n] of [['04-results-rich', 'Example', 'FAKE-1001'], ['05-results-heavy', "O'Test-Brown", 'FAKE-1006'], ['06-results-sparse', 'Testcase', 'FAKE-1005'], ['07-results-zero-matches', 'Nomatches', 'FAKE-1007']]) {
    c = await ctx(); p = await c.newPage(); await login(p, s, n); await sleep(1500);
    await p.screenshot({ path: `${OUT}${name}-${tag}-top.png` });
    await scrollAll(p); await p.screenshot({ path: `${OUT}${name}-${tag}-full.png`, fullPage: true }); await c.close();
  }
}
await browser.close(); console.log('done');
