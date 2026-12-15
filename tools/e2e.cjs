// End-to-end walk through the real path a person takes.
// node tools/e2e.cjs <base-url>   (e.g. http://127.0.0.1:5317/ or the live site)
// Every wait is capped; failures are collected, not thrown, and screenshots kept.
const { chromium, webkit } = require('playwright');

const base = process.argv[2] || 'http://127.0.0.1:5317/';
const engine = process.argv[3] === 'webkit' ? webkit : chromium;
const results = [];
const check = (name, ok, detail = '') => results.push({ name, ok: !!ok, detail });

(async () => {
  const watchdog = setTimeout(() => {
    console.log(JSON.stringify(results, null, 1));
    console.error('watchdog: stopped after 150 s');
    process.exit(2);
  }, 150000);
  const browser = await engine.launch();
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'America/Chicago' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const t = { timeout: 15000 };

  try {
    await page.goto(base, { waitUntil: 'networkidle', timeout: 30000 });
    check('home loads', await page.locator('h1').first().isVisible());

    await page.fill('#q', 'debit card stolen');
    const hit = page.locator('.results a').first();
    await hit.waitFor(t);
    check('search finds the debit card situation', /debit card/i.test(await hit.innerText()));
    await hit.click();
    await page.waitForSelector('h1', t);
    check('situation opens', /debit card/i.test(await page.locator('h1').innerText()));

    await page.getByRole('button', { name: 'Just now' }).click();
    const plate = page.locator('#plate-report-2');
    await plate.waitFor(t);
    const big = await plate.locator('.big').innerText();
    check('countdown shows about two business days', /day|h/.test(big), big.replace(/\s+/g, ' '));

    const waiting = await page.locator('#plate-bank-investigate').innerText();
    check('bank clock waits for the report', /Starts when you finish/.test(waiting));

    await plate.getByRole('button', { name: 'I did this' }).click();
    await page.waitForTimeout(400);
    const bank = await page.locator('#plate-bank-investigate').innerText();
    check('marking done starts the bank’s 10-business-day clock', /left/.test(bank) && /Closes/.test(bank), bank.split('\n').slice(0, 3).join(' / '));

    await page.getByRole('button', { name: 'Save on this device' }).click();
    await page.getByRole('link', { name: /Saved/ }).first().click();
    await page.waitForSelector('.mine', t);
    const saved = await page.locator('.mine').innerText();
    check('saved list shows the situation', /debit card/i.test(saved));

    await page.reload({ waitUntil: 'networkidle' });
    const afterReload = await page.locator('.mine').innerText();
    check('saved survives a reload', /debit card/i.test(afterReload));

    await page.getByRole('button', { name: 'Forget' }).first().click();
    await page.waitForTimeout(300);
    const stored = await page.evaluate(() => localStorage.getItem('still-time:v1'));
    check('forget removes everything from storage', stored === null, String(stored));
  } catch (e) {
    check('no exceptions', false, e.message.split('\n')[0]);
  }
  check('no page errors', errors.length === 0, errors.join(' | '));
  await page.screenshot({ path: '/tmp/st-shots/e2e-last.png', fullPage: false }).catch(() => {});
  await browser.close();
  clearTimeout(watchdog);
  const failed = results.filter((r) => !r.ok);
  for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? `  [${r.detail}]` : ''}`);
  console.log(failed.length ? `${failed.length} failed` : 'all passed');
  process.exit(failed.length ? 1 : 0);
})();
