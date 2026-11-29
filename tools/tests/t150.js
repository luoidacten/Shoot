const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1100, height: 620 } }); const errs = []; pg.on('pageerror', e => errs.push('PAGEERR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1,3).join(' | ')));
await pg.goto('http://localhost:8765/index.html'); await pg.waitForTimeout(800);
await pg.evaluate(() => startSandbox()); await pg.waitForTimeout(1500);
await pg.evaluate(() => { SB.panel = false; sbPanel(true); SB.noCd = false; SB.ammo = false; obstacles.length = 0; bushes.length = 0; crates.length = 0; const me = players[0]; me.build = ['meleeTech', 'gunMod', 'hightech']; sbRebuild(me);
  window.R = (id) => { const me = players[0], es = players.slice(1); me.inventory = [makeWeapon(id, me), makeWeapon('PISTOL', me)]; me.weaponIdx = 0; me.x = 800; me.y = 900; me.angle = 0; me.skillAng = 0; me.skillDist = 200; me.travel = null; me.air = 0; me.st = freshStatus(); me.hp = me.maxHp; me.shotQueue = []; me.cooldown = 0; bullets.length = 0; me.skills.forEach(s => s.cd = 0); me.urN = 0; me.urStab = 0; me.snkN = 0; me.dartMulti = 0; me.musketReady = false; me.vx = me.vy = 0;
    es.forEach((q, i) => { q.hp = q.maxHp = 5000; q.armor = 0; q.stun = 0; q.kx = q.ky = 0; q.st = freshStatus(); q.travel = null; q.air = 0; q.x = 900; q.y = 900 + i * 500; q.dead = false; q.snakePoison = 0; q.disarmT = 0; q.angle = 0; }); return es; };
  window.D = () => Math.round(5000 - players[1].hp); });
pg.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
const SP = process.env.SP || '.';
const T = async (name, fn, arg) => console.log(name + ': ' + await pg.evaluate(fn, arg));
await pg.evaluate(() => { window.S = ms => new Promise(r => setTimeout(r, ms)); const me = players[0]; me.build = ['grandCmd']; sbRebuild(me); });
await T('Lãnh Địa = đấu trường riêng', async () => { const es = R('SPACECUBE'), me = players[0]; W23.length = 0; W25.length = 0; me.domainUsed25 = false; me.tcCd25 = 0;
  obstacles.length = 0; obstacles.push({ x: me.x + 40, y: me.y - 200, w: 60, h: 400 }); bushes.length = 0; bushes.push({ x: me.x - 120, y: me.y, r: 60, seed: 1 });
  es[0].x = me.x + 200; es[0].y = me.y; es[1].x = me.x - 40; es[1].y = me.y + 60; tcBtn25(me); await S(200);
  const z = cubeZone23(me); if (!z || !z.domain) return 'không mở'; const opp = players.find(q => q.id === z.domain.eid), out = players.slice(1).find(q => q !== opp);
  const r = [];
  r.push(`PHON ${PHON28} · trong lãnh địa: tường thật ${inPh28(me.phase26, () => pointInObstacle(me.x + 70, me.y)) ? 'CÒN' : 'không còn'}`);
  // đi xuyên chỗ có tường thật
  me.x = obstacles[0].x - 30; me.y = obstacles[0].y + 200; inPh28(me.phase26, () => resolveCircle(me, me.radius)); me.x = obstacles[0].x + 30; inPh28(me.phase26, () => resolveCircle(me, me.radius)); r.push(`mình đi vào chỗ tường: ${Math.round(me.x - (obstacles[0].x + 30)) === 0 ? 'qua được' : 'bị chặn'}`);
  // người ngoài vẫn va tường
  out.x = obstacles[0].x + 30; out.y = obstacles[0].y + 100; await S(50); r.push(`người ngoài đứng trong tường bị đẩy ra: ${!(out.x > obstacles[0].x && out.x < obstacles[0].x + obstacles[0].w)}`);
  // đạn của mình bay xuyên chỗ tường thật
  opp.x = obstacles[0].x + 200; opp.y = obstacles[0].y + 200; opp.hp = 5000; me.x = obstacles[0].x - 80; me.y = obstacles[0].y + 200; spawnBullet(me, me.x + 20, me.y, 0, { speed: 14, damage: 40, range: 400 }); await S(600); r.push(`đạn mình xuyên chỗ tường → trúng đối thủ: -${5000 - Math.round(opp.hp)}`);
  // vật ném (Phi Tiêu W13, Bom W13, Kéo SC) xuyên chỗ tường thật
  for (const id of ['SHURIKEN', 'BOMB', 'SCISSORS']) { opp.x = obstacles[0].x + 160; opp.y = obstacles[0].y + 200; opp.hp = 5000; opp.st = freshStatus(); me.x = obstacles[0].x - 80; me.y = obstacles[0].y + 200; me.angle = 0; me.skillAng = 0; me.skillDist = 240;
    const bd = me.build; me.build = []; const w2 = makeWeapon(id, me); me.build = bd; me.inventory[1] = w2; me.weaponIdx = 1; me.cooldown = 0; fireWeapon(me, w2, 0, id === 'BOMB' ? 0.6 : 0); const n13 = W13.length + (typeof SC !== 'undefined' && SC.length || 0); await S(200); const fx = (W13[0] || SC[0] || {}); const pos = Math.round(fx.x) + ',' + Math.round(fx.y) + ' ph' + me.phase26; await S(1400); me.weaponIdx = 0; r.push(`${id}[${w2.id}] xuyên chỗ tường: -${5000 - Math.round(opp.hp)} (vật ${n13} @${pos} tường x${obstacles[0].x})`); }
  // vật cản tạo trong lãnh địa thuộc lãnh địa
  inPh28(me.phase26, () => obstacles.push({ x: me.x, y: me.y + 300, w: 30, h: 30 })); r.push(`vật cản tạo trong lãnh địa: pha ${obstacles[obstacles.length - 1].phase26}`);
  r.push(`bụi cỏ trong lãnh địa: ${inPh28(me.phase26, () => !!inBush(me.x - 120, me.y))}`);
  z.domain.t = 0.1; await S(400); r.push(`đóng lãnh địa: vật cản lãnh địa còn ${obstacles.filter(o => o.phase26).length} · tường thật còn ${obstacles.filter(o => !o.phase26).length}`);
  return r.join(' · '); });
await pg.evaluate(() => { const es = R('SPACECUBE'), me = players[0]; W23.length = 0; W25.length = 0; me.hp = me.maxHp; me.domainUsed25 = false; me.tcCd25 = 0; obstacles.length = 0; for (let k = 0; k < 6; k++) obstacles.push({ x: me.x - 300 + k * 110, y: me.y - 160 + (k % 2) * 200, w: 50, h: 120 }); es[0].hp = 5000; es[0].x = me.x + 150; es[0].y = me.y; tcBtn25(me); }); await pg.waitForTimeout(1500); await pg.screenshot({ path: SP + '/arena.png' });
console.log(errs.join('\n') || 'NO ERRORS'); await b.close(); })();
