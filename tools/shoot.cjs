// Screenshot harness: node tools/shoot.cjs <url> <out.png> [width] [scheme] [scale] [actions-json]
// Every wait is capped; on any failure it still takes the screenshot.
const pw = require('playwright');
const chromium = pw[process.env.BROWSER || 'chromium'];
(async () => {
  const [url, out, width = '390', scheme = 'light', scale = '1', actions = '[]'] = process.argv.slice(2);
  const watchdog = setTimeout(() => { console.error('watchdog: giving up'); process.exit(2); }, 60000);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: +width, height: 860 }, deviceScaleFactor: +scale, colorScheme: scheme });
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 20000 });
    for (const a of JSON.parse(actions)) {
      try {
        if (a.click) await page.click(a.click, { timeout: 8000 });
        if (a.fill) await page.fill(a.fill[0], a.fill[1], { timeout: 8000 });
        if (a.wait) await page.waitForTimeout(a.wait);
        if (a.eval) await page.evaluate(a.eval);
        if (a.scroll) await page.locator(a.scroll).first().scrollIntoViewIfNeeded({ timeout: 8000 });
      } catch (e) { errors.push('action failed: ' + JSON.stringify(a) + ' ' + e.message.split('\n')[0]); }
    }
    await page.waitForTimeout(1200);
  } catch (e) { errors.push('nav: ' + e.message.split('\n')[0]); }
  const full = process.env.VIEWPORT_ONLY !== '1';
  if (full) await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(150);
  await page.screenshot({ path: out, fullPage: full });
  const h = await page.evaluate(() => document.documentElement.scrollHeight).catch(() => -1);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth).catch(() => null);
  console.log(JSON.stringify({ out, height: h, horizontalOverflow: overflow, errors }));
  await browser.close();
  clearTimeout(watchdog);
})();
