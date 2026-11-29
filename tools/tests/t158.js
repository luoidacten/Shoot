const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1100, height: 620 } }); const errs = []; pg.on('pageerror', e => errs.push('PAGEERR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1,3).join(' | ')));
await pg.goto('http://localhost:8765/index.html'); await pg.waitForTimeout(800);
await pg.evaluate(() => startSandbox()); await pg.waitForTimeout(1500);
await pg.evaluate(() => { SB.panel = false; sbPanel(true); SB.noCd = false; SB.ammo = false; obstacles.length = 0; bushes.length = 0; crates.length = 0; const me = players[0]; me.build = ['meleeTech', 'gunMod', 'hightech']; sbRebuild(me);
  window.R = (id) => { const me = players[0], es = players.slice(1); me.inventory = [makeWeapon(id, me), makeWeapon('PISTOL', me)]; me.weaponIdx = 0; me.x = 800; me.y = 900; me.angle = 0; me.skillAng = 0; me.skillDist = 200; me.travel = null; me.air = 0; me.st = freshStatus(); me.hp = me.maxHp; me.shotQueue = []; me.cooldown = 0; bullets.length = 0; me.skills.forEach(s => s.cd = 0); me.urN = 0; me.urStab = 0; me.snkN = 0; me.dartMulti = 0; me.musketReady = false; me.vx = me.vy = 0;
    es.forEach((q, i) => { q.hp = q.maxHp = 5000; q.armor = 0; q.stun = 0; q.kx = q.ky = 0; q.st = freshStatus(); q.travel = null; q.air = 0; q.x = 900; q.y = 900 + i * 500; q.dead = false; q.snakePoison = 0; q.disarmT = 0; q.angle = 0; }); return es; };
  window.D = () => Math.round(5000 - players[1].hp); });

pg.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text().slice(0, 300)); });
const SP = process.env.SP || '.';
const T = async (name, fn) => console.log(name + ': ' + await pg.evaluate(fn));
await pg.evaluate(() => { window.S = ms => new Promise(r => setTimeout(r, ms)); window.HP = q => Math.round(5000 - q.hp);
  window.K = () => { const es = R('KATANA'), me = players[0]; me.build = ['khaiCard']; applyBuild(me); W30.length = 0; me.weaponIdx = 0; me.ex30Cd = 0; me.kdomCd31 = 0; me.phase26 = 0; es.forEach((q, i) => { q.phase26 = 0; q.hp = q.maxHp = 5000; q.st = freshStatus(); q.x = me.x + 220; q.y = me.y + i * 300; }); return es; }; });
await T('Phím 4: chạm = bản sao, giữ = lãnh địa', async () => { const es = K(), me = players[0]; return 'ok'; });
await pg.keyboard.down('Digit4'); await pg.waitForTimeout(80); await pg.keyboard.up('Digit4'); await pg.waitForTimeout(150);
await T('  sau chạm', async () => { const me = players[0]; return `bản sao ${clones30(me).length} · lãnh địa ${!!kDomOf31(me)}`; });
await pg.keyboard.down('Digit4'); await pg.waitForTimeout(650); await pg.keyboard.up('Digit4'); await pg.waitForTimeout(150);
await T('  sau giữ', async () => { const me = players[0], D = kDomOf31(me), e = D && pOf30(D.eid); return `lãnh địa ${!!D} · pha mình ${me.phase26} / địch ${e && e.phase26} / người ngoài ${players[2].phase26} · bản sao ${clones30(me).length} · kiếm ${W30.filter(f => f.kind === 'kSword').length} · hồi ${me.kdomCd31}`; });
await pg.waitForTimeout(1300); await pg.screenshot({ path: SP + '/kdom.png' });
await T('Chạm kiếm → sức mạnh (thử mọi phép + kỹ năng độc quyền)', async () => { const me = players[0], D = kDomOf31(me), e = pOf30(D.eid); const ids = Object.keys(SPELLS).map(i => 'sp:' + i).concat(XPOW_IDS31); const bad = []; let fired = 0, dmg = 0;
  for (const pw of ids) { me.hp = me.maxHp; e.hp = 5000; e.stun = 0; e.x = D.x + 150; e.y = D.y; me.x = D.x - 100; me.y = D.y; W30.push({ kind: 'kSword', owner: me.id, ph: D.ph, x: me.x, y: me.y, pw, z: 0, delay: 0, t: 40, rot: 0 }); const n0 = W30.filter(f => f.kind === 'kSword').length; await S(60); const n1 = W30.filter(f => f.kind === 'kSword').length; if (n1 < n0) fired++; else bad.push(pw); await S(500); dmg += 5000 - e.hp; if (me.phase26 !== D.ph) { bad.push('ROI_PHA:' + pw); me.phase26 = D.ph; } }
  return `${fired}/${ids.length} kích hoạt · tổng sát thương lên địch ${Math.round(dmg)} · lỗi: ${bad.join(',') || 'không'}`; });
await T('Địch không nhặt được kiếm', async () => { const me = players[0], D = kDomOf31(me), e = pOf30(D.eid); W30.push({ kind: 'kSword', owner: me.id, ph: D.ph, x: e.x, y: e.y, pw: 'x_oc', z: 0, delay: 0, t: 40, rot: 0 }); const n0 = W30.filter(f => f.kind === 'kSword').length; await S(200); return W30.filter(f => f.kind === 'kSword').length === n0 ? 'đúng (kiếm còn nguyên)' : 'SAI'; });
await T('Hết giờ: chỉ kết thúc, không ai chết · hồi chiêu', async () => { const me = players[0], D = kDomOf31(me), e = pOf30(D.eid); D.t = 0.05; await S(300); const r = `lãnh địa còn ${!!kDomOf31(me)} · pha ${me.phase26}/${e.phase26} · máu mình ${Math.round(me.hp)} địch ${Math.round(e.hp)} · kiếm còn ${W30.filter(f => f.kind === 'kSword').length}`; const again = khaiDomain31(me); return r + ` · mở lại ngay: ${again} (hồi ${Math.ceil(me.kdomCd31)}s)`; });
await T('Bot Khải tự mở + nhặt kiếm', async () => { const es = K(), me = players[0]; me.build = []; sbRebuild(me); W30.length = 0; const b = es[0]; b.isBot = true; b.brain = b.brain || createBrain(); b.build = ['khaiCard']; applyBuild(b); b.kdomCd31 = 0; b.x = me.x + 200; b.y = me.y; me.hp = me.maxHp = 99999;
  const t0 = performance.now(); let opened = false, picked = 0; const n = () => W30.filter(f => f.kind === 'kSword').length; for (let i = 0; i < 60; i++) { await S(100); if (kDomOf31(b)) opened = true; } return `bot mở lãnh địa ${opened} · kiếm trên sân ${n()}`; });
 console.log(errs.join('\n') || 'NO ERRORS'); await b.close(); })();
