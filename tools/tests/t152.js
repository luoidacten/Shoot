// Chụp sảnh Online, Tạm dừng, Kết thúc (máy tính + điện thoại ngang) — kiểm tra phong cách mới và tràn khung
const { chromium, devices } = require('playwright');
const SP = process.env.SP || '.';
(async () => {
    const b = await chromium.launch();
    for (const [name, opt] of [['pc', { viewport: { width: 1280, height: 720 } }], ['ngang', { ...devices['Pixel 7 landscape'] }]]) {
        const ctx = await b.newContext(opt), pg = await ctx.newPage(), errs = [];
        pg.on('pageerror', e => errs.push('PAGEERR ' + e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text().slice(0, 160)); });
        await pg.goto('http://localhost:8765/index.html'); await pg.waitForTimeout(1200);
        const fit = async sel => pg.evaluate(s => { const e = document.querySelector(s); if (!e) return 'không có'; const r = e.getBoundingClientRect(); return (r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight) ? 'vừa' : `TRÀN ${Math.round(r.left)},${Math.round(r.top)}→${Math.round(r.right)},${Math.round(r.bottom)} (màn ${innerWidth}×${innerHeight})`; }, sel);
        await pg.evaluate(() => showScreen('online-screen')); await pg.waitForTimeout(400); await pg.screenshot({ path: `${SP}/s_${name}_online.png` });
        const a = await fit('#online-screen .menu-card');
        await pg.evaluate(() => showScreen('pause-screen')); await pg.waitForTimeout(400); await pg.screenshot({ path: `${SP}/s_${name}_pause.png` });
        const p2 = await fit('#pause-screen .menu-card');
        await pg.evaluate(() => { showScreen('gameover-screen'); }); await pg.waitForTimeout(400); await pg.screenshot({ path: `${SP}/s_${name}_over.png` });
        const g = await fit('#gameover-screen .menu-card');
        console.log(`[${name}] online ${a} · tạm dừng ${p2} · kết thúc ${g} · lỗi ${errs.length ? errs.join(' | ') : 'không'}`);
        await ctx.close();
    }
    await b.close();
})();
