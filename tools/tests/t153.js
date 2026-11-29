const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1100, height: 620 } }); const errs = []; pg.on('pageerror', e => errs.push('PAGEERR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1,3).join(' | ')));
await pg.goto('http://localhost:8765/index.html'); await pg.waitForTimeout(800);
await pg.evaluate(() => startSandbox()); await pg.waitForTimeout(1500);
await pg.evaluate(() => { SB.panel = false; sbPanel(true); SB.noCd = false; SB.ammo = false; obstacles.length = 0; bushes.length = 0; crates.length = 0; const me = players[0]; me.build = ['meleeTech', 'gunMod', 'hightech']; sbRebuild(me);
  window.R = (id) => { const me = players[0], es = players.slice(1); me.inventory = [makeWeapon(id, me), makeWeapon('PISTOL', me)]; me.weaponIdx = 0; me.x = 800; me.y = 900; me.angle = 0; me.skillAng = 0; me.skillDist = 200; me.travel = null; me.air = 0; me.st = freshStatus(); me.hp = me.maxHp; me.shotQueue = []; me.cooldown = 0; bullets.length = 0; me.skills.forEach(s => s.cd = 0); me.urN = 0; me.urStab = 0; me.snkN = 0; me.dartMulti = 0; me.musketReady = false; me.vx = me.vy = 0;
    es.forEach((q, i) => { q.hp = q.maxHp = 5000; q.armor = 0; q.stun = 0; q.kx = q.ky = 0; q.st = freshStatus(); q.travel = null; q.air = 0; q.x = 900; q.y = 900 + i * 500; q.dead = false; q.snakePoison = 0; q.disarmT = 0; q.angle = 0; }); return es; };
  window.D = () => Math.round(5000 - players[1].hp); });

const r = await pg.evaluate(() => { const out = {};
  const setup = () => { const es = R('RAILGUN'); es.forEach((q,i)=>{ q.x = 1000 + i*160; q.y = 900; }); const me = players[0]; return [me, getCurrentWeapon(me), es]; };
  const hp = es => es.map(q => Math.round(5000 - q.hp)).join('/');
  let [me, w, es] = setup(); me.railLv = 1; me.railT = 0; fireWeapon(me, w, 0, 1); out.lv1 = hp(es);
  [me, w, es] = setup(); me.railLv = 2; me.railT = 1.2; fireWeapon(me, w, 0, 1); out.lv2 = hp(es);
  [me, w, es] = setup(); me.railLv = 3; me.railT = 2.2; fireWeapon(me, w, 0, 1); for (let i = 0; i < 80; i++) update(1/60); out.lv3 = hp(es) + ' mag ' + w.mag + '/' + w.reserve;
  out.n = es.length; return out; });
console.log(JSON.stringify(r));
 console.log(errs.join('\n') || 'NO ERRORS'); await b.close(); })();
