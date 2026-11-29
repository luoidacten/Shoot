// Bản Đồ Lập Thể (Tổng Chỉ Huy) trên điện thoại ngang: vừa màn hình, chạm được ô / nút
const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['Pixel 7 landscape'] }); const pg = await ctx.newPage(); const errs = [];
pg.on('pageerror', e => errs.push('PAGEERR ' + e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
const SP = process.env.SP || '.';
await pg.goto('http://localhost:8765/index.html'); await pg.waitForTimeout(800);
await pg.evaluate(() => startSandbox()); await pg.waitForTimeout(1500);
const r = await pg.evaluate(async () => { const S = ms => new Promise(r => setTimeout(r, ms)); SB.panel = false; sbPanel(true); obstacles.length = 0; const me = players[0]; me.build = ['grandCmd']; sbRebuild(me); me.x = 800; me.y = 900; const e = players[1]; e.x = 900; e.y = 900; W23.length = 0; openZone23(me, me.x, me.y, 130, 6); await S(200); me.tcCd25 = 0; tcBtn25(me); await S(400);
  const d = document.getElementById('tc-hud'), box = d.querySelector('.box').getBoundingClientRect(), grid = d.querySelector('.grid').getBoundingClientRect(), go = d.querySelector('.go').getBoundingClientRect(), tab = d.querySelector('.tab').getBoundingClientRect(), cell = d.querySelector('.c').getBoundingClientRect();
  return { vw: innerWidth, vh: innerHeight, box: [Math.round(box.left), Math.round(box.top), Math.round(box.right), Math.round(box.bottom)], grid: [Math.round(grid.width), Math.round(grid.height)], cell: Math.round(cell.width) + 'x' + Math.round(cell.height), go: [Math.round(go.left), Math.round(go.top), Math.round(go.width), Math.round(go.height)], tab: Math.round(tab.height) }; });
console.log('HUD điện thoại: ' + JSON.stringify(r) + ' · vừa màn hình ' + (r.box[0] >= 0 && r.box[1] >= 0 && r.box[2] <= r.vw && r.box[3] <= r.vh));
await pg.screenshot({ path: SP + '/hud_phone.png' });
// chạm thật: chọn chế độ Khoá + 1 ô rồi THỰC HIỆN
const tabs = await pg.$$('#tc-hud .tab'); await tabs[2].tap(); await pg.waitForTimeout(450);
const cells = await pg.$$('#tc-hud .c'); await cells[13].tap(); await pg.waitForTimeout(450);
await (await pg.$('#tc-hud .go')).tap(); await pg.waitForTimeout(300);
console.log('Sau khi chạm: ' + await pg.evaluate(() => `bảng ${document.getElementById('tc-hud').style.display} · hồi chiêu ${Math.round(players[0].tcCd25)} · ô khoá ${(cubeZone23(players[0]).locks || []).filter(t => t > world.time).length}`));
console.log(errs.join('\n') || 'NO ERRORS'); await b.close(); })();
