const { chromium, devices } = require('playwright');
const SP = process.env.SP || '.', PRE = process.env.PRE || 'pk';
(async () => { const b = await chromium.launch();
  for (const [name, opt] of [['pc', { viewport: { width: 1280, height: 720 } }], ['ngang', { ...devices['Pixel 7 landscape'] }], ['doc', { ...devices['Pixel 7'] }]]) {
    if (process.env.ONLY && process.env.ONLY !== name) continue;
    const ctx = await b.newContext(opt), pg = await ctx.newPage(), errs = [];
    pg.on('pageerror', e => errs.push('PAGEERR ' + e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text().slice(0, 160)); });
    await pg.goto('http://localhost:8765/index.html'); await pg.waitForTimeout(1200);
    await pg.evaluate(() => document.getElementById('start-btn').click()); await pg.waitForTimeout(1400);
    for (let k = 0; k < 7; k++) {
      const st = await pg.evaluate(() => { const s = [...document.querySelectorAll('#augment-screen:not(.hidden), #destiny-screen:not(.hidden)')][0]; return s ? (s.id + ' ' + (s.querySelector('.aug-title') || {}).textContent) : gameState; });
      await pg.screenshot({ path: `${SP}/${PRE}_${name}_${k}.png` });
      console.log(`[${name}] ${k}: ${st}`);
      if (!/screen/.test(st)) break;
      // chọn ô đầu, rồi nút CHỌN nếu có
      await pg.evaluate(() => { const s = [...document.querySelectorAll('#augment-screen:not(.hidden), #destiny-screen:not(.hidden)')][0]; const t = s.querySelector('.pick-tile, .aug-card, button'); t && t.click(); });
      await pg.waitForTimeout(350);
      await pg.screenshot({ path: `${SP}/${PRE}_${name}_${k}b.png` });
      await pg.evaluate(() => { const g = document.querySelector('.pick-go'); if (g) g.click(); });
      await pg.waitForTimeout(900);
    }
    console.log(`[${name}] lỗi: ${errs.length ? errs.slice(0, 3).join(' | ') : 'không'}`); await ctx.close();
  } await b.close(); })();
