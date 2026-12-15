// Offline check: load once, wait for the service worker, go offline, reload, use the app.
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2] || 'http://127.0.0.1:4317/still-time/';
  const watchdog = setTimeout(() => { console.log('watchdog: gave up'); process.exit(2); }, 90000);
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto(base, { waitUntil: 'networkidle', timeout: 30000 });
  const ready = await page.evaluate(async () => {
    if (!('serviceWorker' in navigator)) return 'no-sw-support';
    const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((r) => setTimeout(() => r(null), 20000))]);
    return reg ? 'active' : 'timeout';
  });
  console.log('service worker:', ready);
  await page.waitForTimeout(1500);
  await context.setOffline(true);
  let ok = false;
  try {
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.waitForSelector('h1', { timeout: 10000 });
    await page.goto(base + '#/s/irs-deficiency', { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(500);
    await page.getByRole('button', { name: 'Today' }).first().click({ timeout: 8000 });
    await page.waitForSelector('#plate-tax-court', { timeout: 8000 });
    const t = await page.locator('#plate-tax-court .when').first().innerText();
    console.log('offline deadline:', t);
    ok = /Closes/.test(t);
  } catch (e) {
    console.log('offline failure:', e.message.split('\n')[0]);
  }
  await page.screenshot({ path: '/tmp/st-shots/offline.png' });
  console.log(ok ? 'PASS works offline' : 'FAIL offline');
  await browser.close();
  clearTimeout(watchdog);
  process.exit(ok ? 0 : 1);
})();
