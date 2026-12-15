// Accessibility audit: node tools/axe.cjs <url> [scheme] [actions-json]
const { chromium } = require('playwright');
const { AxeBuilder } = require('@axe-core/playwright');
(async () => {
  const [url, scheme = 'light', actions = '[]'] = process.argv.slice(2);
  const watchdog = setTimeout(() => { console.error('watchdog'); process.exit(2); }, 60000);
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 390, height: 860 }, colorScheme: scheme });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'networkidle', timeout: 20000 });
  for (const a of JSON.parse(actions)) { try { if (a.click) await page.click(a.click, { timeout: 8000 }); if (a.wait) await page.waitForTimeout(a.wait); } catch (e) { console.log('action failed', a); } }
  await page.waitForTimeout(800);
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  console.log(`${url} [${scheme}] violations: ${r.violations.length}`);
  for (const v of r.violations) console.log(`- ${v.id} (${v.impact}): ${v.help} x${v.nodes.length}\n    e.g. ${v.nodes[0].target.join(' ')} :: ${(v.nodes[0].failureSummary||'').split('\n').slice(0,2).join(' | ')}`);
  await browser.close(); clearTimeout(watchdog);
})();
