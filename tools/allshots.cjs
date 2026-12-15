// Screenshot every published situation with its date questions answered, at phone width.
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2];
  const scheme = process.argv[3] || 'light';
  const out = process.argv[4] || '/tmp/st-shots/all';
  const watchdog = setTimeout(() => { console.log('watchdog'); process.exit(2); }, 170000);
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, colorScheme: scheme });
  const page = await ctx.newPage();
  await page.goto(base, { waitUntil: 'networkidle' });
  const ids = await page.$$eval('.cat a[href^="#/s/"]', (as) => as.map((a) => a.getAttribute('href').slice(4)));
  for (const id of ids) {
    try {
      await page.goto(base + '#/s/' + id, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('h1', { timeout: 8000 });
      // Answer every date question with its first quick choice.
      const groups = await page.$$('.tq .chips');
      for (const g of groups) { const b = await g.$('button'); if (b) await b.click(); }
      await page.waitForTimeout(400);
      await page.evaluate(() => document.getElementById('clocks-h')?.scrollIntoView());
      await page.waitForTimeout(250);
      await page.screenshot({ path: `${out}/${scheme}-${id}.png` });
      const errs = await page.$$eval('.plate', (ps) => ps.length);
      console.log(id, 'plates:', errs);
    } catch (e) { console.log(id, 'ERROR', e.message.split('\n')[0]); }
  }
  await browser.close(); clearTimeout(watchdog);
})();
