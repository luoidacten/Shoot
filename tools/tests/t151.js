// Chụp giao diện: menu, sảnh online, chọn thẻ, HUD trong trận, tạm dừng, kết thúc — máy tính + điện thoại ngang/dọc
const { chromium, devices } = require('playwright');
const SP = process.env.SP || '.';
const PRE = process.env.PRE || 'ui';
(async () => {
    const b = await chromium.launch();
    const cfgs = [['pc', { viewport: { width: 1280, height: 720 } }], ['ngang', { ...devices['Pixel 7 landscape'] }], ['doc', { ...devices['Pixel 7'] }]];
    for (const [name, opt] of cfgs) {
        const ctx = await b.newContext(opt), pg = await ctx.newPage(), errs = [];
        pg.on('pageerror', e => errs.push('PAGEERR ' + e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text().slice(0, 160)); });
        await pg.goto('http://localhost:8765/index.html'); await pg.waitForTimeout(1500);
        await pg.screenshot({ path: `${SP}/${PRE}_${name}_menu.png` });
        // tràn: phần tử con vượt khỏi khung nhìn
        const over = await pg.evaluate(() => { const out = []; document.querySelectorAll('#menu-screen *').forEach(el => { const r = el.getBoundingClientRect(); if (!r.width || getComputedStyle(el).display === 'none') return; if (r.right > innerWidth + 1 || r.left < -1) out.push(el.tagName + '.' + el.className + ' ' + Math.round(r.left) + '→' + Math.round(r.right)); }); return out.slice(0, 6); });
        const scroll = await pg.evaluate(() => { const m = document.querySelector('#menu-screen .menu-card') || document.querySelector('#menu-screen'); return m ? `${m.scrollHeight}/${m.clientHeight}` : '-'; });
        console.log(`[${name}] menu tràn ngang: ${over.length ? over.join(' | ') : 'không'} · cuộn ${scroll}`);
        // vào trận đấu bot
        await pg.evaluate(() => { const b2 = document.getElementById('start-btn'); b2 && b2.click(); }); await pg.waitForTimeout(2500);
        await pg.screenshot({ path: `${SP}/${PRE}_${name}_after_start.png` });
        await pg.evaluate(async () => { const S = ms => new Promise(r => setTimeout(r, ms)); for (let k = 0; k < 8 && gameState !== 'PLAYING'; k++) { const c = document.querySelector('#augment-screen:not(.hidden) .aug-card, #augment-screen:not(.hidden) button, #destiny-screen:not(.hidden) button'); if (c) c.click(); await S(700); } });
        await pg.evaluate(async () => { const S = ms => new Promise(r => setTimeout(r, ms)); for (let k = 0; k < 20 && gameState !== 'PLAYING'; k++) { const c = document.querySelector('#augment-screen:not(.hidden) .aug-card, #augment-screen:not(.hidden) button'); if (c) c.click(); await S(500); } });
        await pg.waitForTimeout(4500);
        await pg.screenshot({ path: `${SP}/${PRE}_${name}_hud.png` });
        const hudOver = await pg.evaluate(() => { const out = []; const els = [...document.querySelectorAll('body > *:not(script):not(canvas)')].filter(e => { const st = getComputedStyle(e); return st.display !== 'none' && st.visibility !== 'hidden' && e.getBoundingClientRect().width > 0; }); els.forEach(e => { const r = e.getBoundingClientRect(); if (r.right > innerWidth + 2 || r.bottom > innerHeight + 2 || r.left < -2 || r.top < -2) out.push((e.id || e.className) + ' ' + Math.round(r.left) + ',' + Math.round(r.top) + '→' + Math.round(r.right) + ',' + Math.round(r.bottom)); }); return out.slice(0, 8); });
        console.log(`[${name}] HUD DOM tràn: ${hudOver.length ? hudOver.join(' | ') : 'không'}`);
        console.log(`[${name}] trạng thái ${await pg.evaluate(() => gameState)} · lỗi: ${errs.length ? errs.slice(0, 3).join(' | ') : 'không'}`);
        await ctx.close();
    }
    await b.close();
})();
