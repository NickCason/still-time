// Renders public/og.png (1200x630) for link previews.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const font = 'data:font/woff2;base64,' + fs.readFileSync(path.resolve('node_modules/@fontsource-variable/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2')).toString('base64');
const bars = [
  ['Knocked-out tooth: get it back in', 0.16, '60 min'],
  ['Possible HIV exposure: start PEP', 0.58, '72 hours'],
  ['Debit card stolen: report it', 0.66, '2 business days'],
  ['Laid off: choose COBRA', 0.86, '60 days'],
  ['IRS deficiency notice: Tax Court', 0.93, '90 days'],
];
const html = `<!doctype html><html><head><style>
@font-face { font-family: AHN; src: url('${font}') format('woff2'); font-weight: 200 800; }
* { box-sizing: border-box; margin: 0; }
body { width: 1200px; height: 630px; background: #fff; color: #13293d; font-family: AHN; padding: 64px 72px; position: relative; }
.brand { display: flex; align-items: center; gap: 16px; font-size: 34px; font-weight: 780; }
h1 { margin-top: 30px; font-size: 54px; line-height: 1.06; font-weight: 790; letter-spacing: -0.02em; max-width: 1060px; }
.rows { margin-top: 34px; }
.row { margin-top: 10px; }
.lab { font-size: 19px; font-weight: 650; display: flex; justify-content: space-between; }
.lab span { color: #3d5163; font-weight: 500; }
.bar { height: 13px; margin-top: 4px; background: #ffc629; border: 1.5px solid #13293d; border-radius: 2px; }
.axis { height: 2px; background: #13293d; margin-top: 10px; }
</style></head><body>
<div class="brand"><svg viewBox="0 0 32 32" width="46" height="46"><circle cx="16" cy="16" r="13.5" fill="#fff" stroke="#13293d" stroke-width="2.5"/><path d="M16 16 L16 4.5 A11.5 11.5 0 0 1 26.6 20.4 Z" fill="#ffc629" stroke="#13293d" stroke-width="1.2" stroke-linejoin="round"/><circle cx="16" cy="16" r="1.8" fill="#13293d"/></svg>Still Time</div>
<h1>When something goes wrong, a clock starts. Usually nobody tells you.</h1>
<div class="rows">${bars.map(([t, w, d]) => `<div class="row"><div class="lab">${t}<span>${d}</span></div><div class="bar" style="width:${w * 100}%"></div></div>`).join('')}<div class="axis"></div></div>
</body></html>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await p.setContent(html, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  await p.screenshot({ path: 'public/og.png' });
  await b.close();
  console.log('wrote public/og.png');
})();
