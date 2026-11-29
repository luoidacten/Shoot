const { chromium, devices } = require('playwright');
const SP = process.env.SP || '.';
(async () => { const b = await chromium.launch();
  for (const [name, opt] of [['pc', { viewport: { width: 1280, height: 720 } }], ['ngang', { ...devices['Pixel 7 landscape'] }], ['doc', { ...devices['Pixel 7'] }]]) {
    const ctx = await b.newContext(opt), pg = await ctx.newPage(), errs = [];
    pg.on('pageerror', e => errs.push('PAGEERR ' + e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text().slice(0, 160)); });
    await pg.goto('http://localhost:8765/index.html'); await pg.waitForTimeout(1000);
    // bỏ qua lợi thế/phép, ép bộ thẻ nâng cấp đầu có thẻ độc quyền ở vị trí 0
    await pg.evaluate(() => { const _c = cardsForPick; cardsForPick = function (p, kind, n) { const r = _c(p, kind, n); if (kind === 'build' && p.id === localId()) { r[0] = 'seven'; r[1] = r[1] === 'seven' ? 'regen' : r[1]; } return r; }; document.getElementById('start-btn').click(); });
    await pg.waitForTimeout(1200);
    await pg.evaluate(async () => { const S = ms => new Promise(r => setTimeout(r, ms)); for (let k = 0; k < 8; k++) { const g = document.querySelector('#augment-screen:not(.hidden) .pick-go'); if (!g) break; g.click(); await S(900); } });
    await pg.waitForTimeout(600);
    const info = await pg.evaluate(() => { const box = document.getElementById('p2-cards'); return [...box.querySelectorAll('.aug-card, .excl29-sep')].map(c => c.className.includes('sep') ? '|' : (c.dataset.i29 + (c.classList.contains('excl29') ? '★' : ''))).join(' '); });
    await pg.screenshot({ path: `${SP}/ex_${name}.png` });
    // chọn thẻ thường đầu tiên (idx 1) → đúng thẻ được đánh dấu?
    await pg.evaluate(() => document.querySelector('#p2-cards .aug-card[data-i29="1"]').click()); await pg.waitForTimeout(400);
    const sel = await pg.evaluate(() => { const s = document.querySelector('#p2-cards .aug-card.selected'); return s ? s.dataset.i29 + ' build=' + players[0].build.slice(-1) : 'không'; });
    await pg.screenshot({ path: `${SP}/ex_${name}_sel.png` });
    console.log(`[${name}] thứ tự ${info} · chọn → ${sel} · lỗi ${errs.length ? errs.slice(0, 2).join(' | ') : 'không'}`); await ctx.close();
  } await b.close(); })();
