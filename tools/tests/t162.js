const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1100, height: 620 } }); const errs = []; pg.on('pageerror', e => errs.push('PAGEERR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1,3).join(' | ')));
await pg.goto('http://localhost:8765/index.html'); await pg.waitForTimeout(800);
await pg.evaluate(() => startSandbox()); await pg.waitForTimeout(1500);
await pg.evaluate(() => { SB.panel = false; sbPanel(true); SB.noCd = false; SB.ammo = false; obstacles.length = 0; bushes.length = 0; crates.length = 0; const me = players[0]; me.build = ['meleeTech', 'gunMod', 'hightech']; sbRebuild(me);
  window.R = (id) => { const me = players[0], es = players.slice(1); me.inventory = [makeWeapon(id, me), makeWeapon('PISTOL', me)]; me.weaponIdx = 0; me.x = 800; me.y = 900; me.angle = 0; me.skillAng = 0; me.skillDist = 200; me.travel = null; me.air = 0; me.st = freshStatus(); me.hp = me.maxHp; me.shotQueue = []; me.cooldown = 0; bullets.length = 0; me.skills.forEach(s => s.cd = 0); me.urN = 0; me.urStab = 0; me.snkN = 0; me.dartMulti = 0; me.musketReady = false; me.vx = me.vy = 0;
    es.forEach((q, i) => { q.hp = q.maxHp = 5000; q.armor = 0; q.stun = 0; q.kx = q.ky = 0; q.st = freshStatus(); q.travel = null; q.air = 0; q.x = 900; q.y = 900 + i * 500; q.dead = false; q.snakePoison = 0; q.disarmT = 0; q.angle = 0; }); return es; };
  window.D = () => Math.round(5000 - players[1].hp); });

pg.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text().slice(0, 300)); });
const r = await pg.evaluate(async () => { const S = ms => new Promise(r => setTimeout(r, ms)); const es = R('KATANA'), me = players[0]; me.build = []; sbRebuild(me);
  const w = khtnMake24('THUNDERSPEAR', me); me.inventory[0] = w; me.weaponIdx = 0; es[0].x = me.x + 250; es[0].y = me.y; es[1].x = me.x + 500; es[1].y = me.y + 20; es.forEach(q => q.hp = 5000);
  const a = `cầm ${w.id} gương ${isMirror24(w)}`; me.cooldown = 0; fireWeapon(me, w, 0, 1); await S(1500); const now = getCurrentWeapon(me);
  const r1 = `${a} → sau ném túi: ${now.id} gương ${isMirror24(now)} · -${Math.round(5000 - es[0].hp)} / -${Math.round(5000 - es[1].hp)} · thương cắm ${W30.some(f => f.kind === 'tSpear30' && f.stuck)}`;
  me.hp = me.maxHp; es.forEach(q => q.hp = 5000); let w2 = khtnMake24('THUNDERSPEAR', me); me.inventory[0] = w2; me.weaponIdx = 0; moonOpen24(me); await S(200); me.inventory[0] = w2 = khtnMake24('THUNDERSPEAR', me); me.weaponIdx = 0; me.cooldown = 0; fireWeapon(me, w2, 0, 1); await S(1500);
  return r1 + ` || trong Trăng: -${Math.round(5000 - es[0].hp)} / -${Math.round(5000 - es[1].hp)} · túi ${getCurrentWeapon(me).id} gương ${isMirror24(getCurrentWeapon(me))}`; });
console.log(r);
 console.log(errs.join('\n') || 'NO ERRORS'); await b.close(); })();
