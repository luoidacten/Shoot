// Bắn thẳng (không đón) vào 1 bot từ xa: tỉ lệ trúng khi AI mới tắt / bật
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const res = {};
const one = async (off) => { const pg = await b.newPage({ viewport: { width: 900, height: 560 } }); const errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('http://localhost:8765/index.html'); await pg.waitForTimeout(800);
  await pg.evaluate(off => { window.BOT29_OFF = off; settings.diff = 2; settings.players = 2; document.getElementById('start-btn').click(); }, off);
  await pg.evaluate(async () => { const S = ms => new Promise(r => setTimeout(r, ms)); for (let k = 0; k < 40 && gameState !== 'PLAYING'; k++) { const g = document.querySelector('#augment-screen:not(.hidden) .pick-go, #augment-screen:not(.hidden) .aug-card'); if (g) g.click(); await S(400); } });
  await pg.waitForTimeout(3500);
  const r = await pg.evaluate(async () => { const S = ms => new Promise(r => setTimeout(r, ms)); const me = players[0]; let shots = 0, hits = 0;
    for (let k = 0; k < 70; k++) { const e = players.find(q => q.isBot && q.hp > 0); if (!e || gameState !== 'PLAYING') break; me.hp = me.maxHp = 99999; e.hp = e.maxHp = 99999;
      const d = dist(me.x, me.y, e.x, e.y); if (d > 700 || d < 200) { const a = Math.random() * 6.28; me.x = e.x + Math.cos(a) * 420; me.y = e.y + Math.sin(a) * 420; if (pointInObstacle(me.x, me.y, 20)) { await S(50); continue; } }
      const a = Math.atan2(e.y - me.y, e.x - me.x), h0 = e.hp; spawnBullet(me, me.x, me.y, a, { speed: 13, damage: 10, range: 900 }); shots++;
      await S(450); if (e.hp < h0) hits++; }
    return { shots, hits }; });
  await pg.close(); return r; };
const [a, c] = await Promise.all([one(true), one(false)]);
console.log(`AI CŨ: trúng ${a.hits}/${a.shots} · AI MỚI: trúng ${c.hits}/${c.shots}`); await b.close(); })();
