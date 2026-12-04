/** ==================== rework37: CHIẾN KỲ (cờ, cận chiến) + SABRE & SÚNG LỤC ====================
 * CHIẾN KỲ `KY`: nội tại KỲ — bạn + đồng đội gần cờ (đang cầm: bán kính 150 · +8% sát thương, +6% tốc chạy; cờ cắm: vùng 210/260 ·
 *   +15% sát thương, +12% tốc chạy). Combo chém – chém – đâm, đòn nào cũng làm chậm. Giữ thả = KHAI CỜ (kiểu Darius Q): vung cờ
 *   quanh người sau 0.45s (viền cảnh báo), miễn khống chế + tăng tốc nhẹ khi vung; vòng ngoài sát thương lớn hơn + hồi máu theo % máu đã mất.
 *   Bậc Thầy: lướt tới → 3 đòn kế chém rộng, đòn 3 CẮM CỜ trước mặt + kéo địch về trước mặt; còn cờ thì giữ thả = NÉM CỜ (cắm ở chỗ rơi),
 *   bấm Bậc Thầy lần nữa = NHẢY DẬM choáng + cắm cờ tại đó. KTC 3 lần bấm: xoay 2 vòng đẩy ra mép + tăng tốc → đâm thẳng đẩy ra mép + choáng →
 *   nhảy lên cắm cờ (vùng lớn).
 * Cắm cờ → vũ khí hoá SABRE & SÚNG LỤC (bản triệu hồi ×1.35) trong 10 giây, hoặc GIỮ nút KTC để thu cờ về sớm.
 * SABRE `SABRE` (cũng là vũ khí riêng rơi trên bản đồ): chém combo, giữ thả bắn 1 viên súng lục (tự nạp). KTC: lướt + bắn choáng (còn đạn)
 *   + đánh dấu 3 mục tiêu gần → pháo nã xuống. Bậc Thầy: 2 nhát chém nhanh + 2 LINH KIẾM. Trang Bị Phụ: 1 LINH XẠ + nhảy lùi.
 */
const KY37 = { carryR: 150, carryDmg: 1.08, carrySpd: 1.06, flagR: 210, bigR: 260, flagDmg: 1.15, flagSpd: 1.12, sabT: 10, sumK: 1.35 };
WEAPONS.KY = { id: 'KY', name: 'Chiến Kỳ', icon: '🚩', type: 'MELEE', mode: 'charge', chargeTime: 0.8, aim: 'arc', color: '#ef4444', damage: 34, fireRate: 22, range: 125, durability: 60, maxDurability: 60, moveScale: 1, width: 5, len: 70, tier: 4,
    desc: 'Cờ chiến cận chiến. Nội tại KỲ: bạn và đồng đội gần cờ +8% sát thương, +6% tốc chạy (cờ cắm: +15% / +12%). Chém – chém – đâm, mọi đòn làm chậm. Giữ rồi thả: KHAI CỜ — vung cờ quanh người, vòng ngoài sát thương lớn và hồi máu theo % máu đã mất, miễn khống chế khi vung. Cắm cờ (Bậc Thầy / KTC / ném cờ) → hoá SABRE & SÚNG LỤC 10 giây.' };
WEAPONS.SABRE = { id: 'SABRE', name: 'Sabre & Súng Lục', icon: '🗡️', type: 'MELEE', mode: 'charge', chargeTime: 0.5, aim: 'arc', color: '#e2e8f0', damage: 30, fireRate: 18, range: 115, durability: 70, maxDurability: 70, moveScale: 1.04, width: 4, len: 52, tier: 4,
    desc: 'Kiếm sabre tay phải, súng lục 1 viên tay trái. Chém combo 3 nhát. Giữ rồi thả: bắn 1 viên súng lục 90 (tự nạp 2.5s). KTC: lướt tới, còn đạn thì bắn choáng, đánh dấu 3 mục tiêu gần → pháo nã. Bậc Thầy: 2 nhát chém nhanh + 2 linh kiếm. Trang Bị Phụ: 1 linh xạ + nhảy lùi. Bản gọi ra từ Chiến Kỳ mạnh hơn ×1.35 nhưng chỉ tồn tại 10 giây.' };
BASE_WEIGHTS.KY = 4; BASE_WEIGHTS.SABRE = 5;
const now37 = () => world.time;
const isKy37 = w => !!w && w.id === 'KY';
const isSab37 = w => !!w && w.id === 'SABRE';
const sabK37 = w => (w && w.kySum ? KY37.sumK : 1);
const allyOf37 = (a, b) => !!a && !!b && (a === b || (typeof sameTeam === 'function' && sameTeam(a, b)));
function arc37(p, x, y, ang, R, half, dmg, o) {
    const hit = enemiesOf(p).filter(e => ok30(e) && !(e.air > 0) && dist(e.x, e.y, x, y) < R + (e.radius || 18) && Math.abs(angleDiff(Math.atan2(e.y - y, e.x - x), ang)) < half);
    hit.forEach(e => dealDamage(e, dmg, p.id, Object.assign({ melee: true, knock: 120, angle: Math.atan2(e.y - y, e.x - x) }, o || {})));
    return hit;
}
function pushTo37(e, cx, cy, R) { // đẩy địch ra mép vòng
    const a = Math.atan2(e.y - cy, e.x - cx), x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
    if (isFinite(x) && isFinite(y) && !pointInObstacle(x, y, e.radius || 18) && !e.travel) { afterImages(e, e.x, e.y, x, y, 2, '#fca5a5'); e.x = x; e.y = y; } else { e.kx += Math.cos(a) * 600; e.ky += Math.sin(a) * 600; }
}
/* ---------- nội tại KỲ: hệ số theo vị trí ---------- */
function kyAura37(q) {
    let dmg = 1, spd = 1;
    if (!q || q.hp <= 0 || !isFinite(q.x)) return { dmg, spd };
    for (const f of W30) {
        if (!f || f.kind !== 'kyFlag') continue; const o = pOf30(f.owner);
        if (allyOf37(o, q) && (q.phase26 || 0) === (f.ph || 0) && dist(q.x, q.y, f.x, f.y) < f.R) { dmg = Math.max(dmg, KY37.flagDmg); spd = Math.max(spd, KY37.flagSpd); }
    }
    if (dmg < KY37.carryDmg) for (const o of players) { if (o && o.hp > 0 && isKy37(getCurrentWeapon(o)) && allyOf37(o, q) && dist(o.x, o.y, q.x, q.y) < KY37.carryR) { dmg = Math.max(dmg, KY37.carryDmg); spd = Math.max(spd, KY37.carrySpd); break; } }
    if ((q.kyHaste37 || 0) > now37()) spd *= 1.15;
    return { dmg, spd };
}
const _dealDamageR37 = dealDamage;
dealDamage = function (target, dmg, attackerId, opts = {}) {
    if (target && attackerId !== -1 && attackerId !== undefined && !opts.raw) { const A = players.find(q => q.id === attackerId); if (A && A !== target) { const k = kyAura37(A).dmg; if (k > 1) dmg *= k; } }
    return _dealDamageR37(target, dmg, attackerId, opts);
};
const _updatePlayerR37 = updatePlayer;
updatePlayer = function (p, dt) {
    const k = p && p.hp > 0 ? kyAura37(p).spd : 1;
    if (k === 1) return _updatePlayerR37(p, dt);
    p.moveMult *= k; try { return _updatePlayerR37(p, dt); } finally { p.moveMult /= k; }
};

/* ---------- CHIẾN KỲ: đòn đánh ---------- */
function kyFire37(p, w, ang, charge) {
    if (p.kyCast37) return;
    const now = now37(), m = attackMult(p, w) * (p.meleeMult || 1), E = p.kyEmp37 && p.kyEmp37.until > now && p.kyEmp37.n > 0 ? p.kyEmp37 : null;
    if (charge >= 0.9) { if (E) return kyThrow37(p, w, ang); return kyKhai37(p, w, ang); }
    const n = (p.ky37N = now - (p.ky37T || -9) < 1.2 ? ((p.ky37N || 0) % 3) + 1 : 1); p.ky37T = now;
    meleeBook(p, w, ang, n === 3 ? 28 : 20);
    if (n < 3 || E) {
        const R = 125 + (E ? 45 : 0), half = 1.1 * (E ? 1.5 : 1), d = (n === 3 ? 46 : 34) * m * (E ? 1.15 : 1);
        arc37(p, p.x, p.y, ang, R, half, d, { knock: 110 }).forEach(e => { e.st.slow = Math.max(e.st.slow || 0, 0.6); spark(e.x, e.y, '#fca5a5', 5, 180, 0.3, 2); });
        W30.push({ kind: 'kySlash', owner: p.id, x: p.x, y: p.y, a: ang, R, half, sw: n === 2 ? -1 : 1, emp: !!E, t: 0.24, T: 0.24 });
        AudioSys.playAt('swing', p.x, p.y, 0.45);
    } else { // đòn 3: ĐÂM
        const L = rayFree(p.x, p.y, ang, 165).d, hit = lineFoes(p, ang, L + 10, 26);
        hit.forEach(e => { dealDamage(e, 46 * m, p.id, { melee: true, knock: 200, angle: ang }); e.st.slow = Math.max(e.st.slow || 0, 0.8); });
        W30.push({ kind: 'kyThrust', owner: p.id, x: p.x, y: p.y, a: ang, L, t: 0.22, T: 0.22 });
        AudioSys.playAt('whoosh', p.x, p.y, 0.5); if (hit.length) hitStop(0.05);
    }
    if (E) { // 3 đòn cường hoá; đòn cuối cắm cờ trước mặt + kéo địch về
        E.n--;
        if (E.n <= 0) {
            const fx = p.x + Math.cos(ang) * 110, fy = p.y + Math.sin(ang) * 110, px = p.x + Math.cos(ang) * 70, py = p.y + Math.sin(ang) * 70;
            enemiesOf(p).filter(e => ok30(e) && dist(e.x, e.y, p.x, p.y) < 280 && Math.abs(angleDiff(Math.atan2(e.y - p.y, e.x - p.x), ang)) < 1.2).forEach(e => { const s = umbFreeSpot(e, px + (Math.random() - 0.5) * 30, py + (Math.random() - 0.5) * 30); afterImages(e, e.x, e.y, s.x, s.y, 2, '#fca5a5'); e.x = s.x; e.y = s.y; e.st.slow = Math.max(e.st.slow || 0, 1); });
            floatText(p.x, p.y - 56, '⚑ CẮM CỜ · KÉO VỀ', '#fecaca', 14);
            p.kyEmp37 = null; kyPlant37(p, fx, fy, false);
        }
    }
    hitDecoysObs(p, p.x + Math.cos(ang) * 70, p.y + Math.sin(ang) * 70, 50, 30);
}
function kyKhai37(p, w, ang) { // KHAI CỜ (Darius Q)
    meleeBook(p, w, ang, 40);
    p.kyCast37 = { t: 0.45, m: attackMult(p, w) * (p.meleeMult || 1) }; p.kyCc37 = now37() + 0.9; p.kyHaste37 = now37() + 1.2;
    W30.push({ kind: 'kyWarn', owner: p.id, R: 175, t: 0.45, T: 0.45 });
    floatText(p.x, p.y - 50, '🚩 KHAI CỜ', '#fecaca', 15); AudioSys.playAt('whoosh', p.x, p.y, 0.4);
}
function kySpin37(p) {
    const C = p.kyCast37; p.kyCast37 = null; if (!C || p.hp <= 0) return;
    const R = 175, inner = 105; let outerN = 0;
    foes30(p, p.x, p.y, R).forEach(e => {
        const d = dist(e.x, e.y, p.x, p.y) - (e.radius || 18) * 0.5, outer = d > inner;
        dealDamage(e, (outer ? 70 : 40) * C.m, p.id, { melee: true, knock: outer ? 140 : 80, angle: Math.atan2(e.y - p.y, e.x - p.x) }); e.st.slow = Math.max(e.st.slow || 0, 0.6);
        if (outer) { outerN++; spark(e.x, e.y, '#fecaca', 8, 220, 0.35, 2.5); }
    });
    if (outerN) { const heal = (p.maxHp - p.hp) * 0.08 * Math.min(3, outerN); p.hp = Math.min(p.maxHp, p.hp + heal); if (heal >= 1) floatText(p.x, p.y - 64, `+${Math.round(heal)} ❤ VÒNG NGOÀI ×${outerN}`, '#86efac', 13); hitStop(0.06); }
    W30.push({ kind: 'kySpin', owner: p.id, R, inner, t: 0.35, T: 0.35 });
    addShake(outerN ? 7 : 4); AudioSys.playAt('swing', p.x, p.y, 0.7);
}
function kyThrow37(p, w, ang) { // NÉM CỜ (còn cờ, trước đòn 3)
    meleeBook(p, w, ang, 24); p.kyEmp37 = null;
    W30.push({ kind: 'kyThrow', owner: p.id, x: p.x, y: p.y, a: ang, sp: 950, d: 0, max: 330, m: attackMult(p, w), hit: new Set() });
    floatText(p.x, p.y - 50, '🚩 NÉM CỜ', '#fecaca', 14); AudioSys.playAt('throw', p.x, p.y, 0.7);
}
/* ---------- cắm cờ → SABRE ---------- */
function kyPlant37(p, x, y, big) {
    if (!p) return;
    for (let i = W30.length - 1; i >= 0; i--) { const f = W30[i]; if (f && f.kind === 'kyFlag' && f.owner === p.id) W30.splice(i, 1); }
    const s = umbFreeSpot(p, x, y);
    W30.push({ kind: 'kyFlag', owner: p.id, x: s.x, y: s.y, R: big ? KY37.bigR : KY37.flagR, t: KY37.sabT, T: KY37.sabT, ph: p.phase26 || 0, big: !!big });
    W30.push({ kind: 'ripple31', owner: p.id, x: s.x, y: s.y, t: 0.6, T: 0.6, big: 1 }); addShake(5); AudioSys.playAt('clang', s.x, s.y, 0.7);
    const i = p.inventory.findIndex(isKy37);
    if (i >= 0 && !p.inventory.some(q => q && q.kySum)) {
        p.kyStore37 = { i, w: p.inventory[i] }; const sw = makeWeapon('SABRE', p); sw.kySum = true; sw.gun37 = 1; sw.durability = sw.maxDurability = 999;
        p.inventory[i] = sw; p.weaponIdx = i; p.kySabT37 = now37() + KY37.sabT; p.charge = 0; p.cooldown = Math.max(p.cooldown, 6);
        floatText(p.x, p.y - 70, '⚑ CỜ ĐÃ CẮM → 🗡️ SABRE & SÚNG LỤC (10s)', '#fde68a', 14);
    }
}
function kyRecall37(p, why) {
    const i = p.inventory.findIndex(q => q && q.kySum);
    if (i >= 0) p.inventory[i] = (p.kyStore37 && p.kyStore37.w && isKy37(p.kyStore37.w)) ? p.kyStore37.w : makeWeapon('KY', p);
    p.kyStore37 = null; p.kySabT37 = 0; p.charge = 0;
    for (let k = W30.length - 1; k >= 0; k--) { const f = W30[k]; if (f && f.kind === 'kyFlag' && f.owner === p.id) { W30.push({ kind: 'kyBack', owner: p.id, x: f.x, y: f.y, t: 0.35, T: 0.35 }); W30.splice(k, 1); } }
    if (i >= 0 && why) floatText(p.x, p.y - 56, why, '#fecaca', 13);
}
/* ---------- Bậc Thầy (Chiến Kỳ) ---------- */
function kyDash37(p) {
    const a = aimDir(p), ax = p.x, ay = p.y, s = slide23(p, a, 220, 0.2, 5);
    enemiesOf(p).forEach(e => { if (ok30(e) && segDist(e.x, e.y, ax, ay, s.x, s.y) < (e.radius || 18) + 30) dealDamage(e, 8, p.id, { melee: true, knock: 160, angle: a }); });
    p.kyEmp37 = { n: 3, until: now37() + 7, re: false };
    skillTxt30(p, '🚩', 'XUNG PHONG · 3 ĐÒN CỜ RỘNG', '#fecaca'); AudioSys.playAt('whoosh', p.x, p.y, 0.6);
}
function kySlam37(p) { // tái kích hoạt khi còn cờ: nhảy dậm choáng + cắm cờ
    const P = aimPt30(p, 260, 40); p.kyEmp37 = null;
    umbJump(p, P.x, P.y, 0.45, 120, q => asSkill26(() => {
        foes30(q, q.x, q.y, 120).forEach(e => { dealDamage(e, 15, q.id, { knock: 200, angle: Math.atan2(e.y - q.y, e.x - q.x) }); e.stun = Math.max(e.stun || 0, 1); });
        addShake(9); AudioSys.playAt('slam', q.x, q.y, 0.8); kyPlant37(q, q.x, q.y, false);
    }));
    skillTxt30(p, '🚩', 'NHẢY DẬM · CẮM CỜ', '#fecaca');
}
/* ---------- KTC (Chiến Kỳ): 3 lần bấm ---------- */
function kyUlt37(p) {
    const K = p.kyK37 && p.kyK37.until > now37() ? p.kyK37 : null, st = K ? K.stage + 1 : 1;
    p.kyK37 = { stage: st, until: now37() + 5 };
    if (st === 1) { // xoay 2 vòng, đẩy ra mép, tăng tốc
        p.kyHaste37 = now37() + 3;
        for (let k = 0; k < 2; k++) W30.push({ kind: 'kyUltSpin', owner: p.id, delay: k * 0.25, t: 0.6, sk: true });
        skillTxt30(p, '🚩', 'KỲ VŨ · XOAY CỜ (1/3)', '#fecaca');
    } else if (st === 2) { // đâm thẳng đẩy ra mép + choáng
        const a = aimDir(p), L = 260;
        lineFoes(p, a, L, 40).forEach(e => { dealDamage(e, 18, p.id, { knock: 0, angle: a }); const x = p.x + Math.cos(a) * (L + 15), y = p.y + Math.sin(a) * (L + 15), s = umbFreeSpot(e, x + (Math.random() - 0.5) * 20, y + (Math.random() - 0.5) * 20); afterImages(e, e.x, e.y, s.x, s.y, 2, '#fca5a5'); e.x = s.x; e.y = s.y; e.stun = Math.max(e.stun || 0, 0.8); });
        W30.push({ kind: 'kyThrust', owner: p.id, x: p.x, y: p.y, a, L, t: 0.3, T: 0.3, big: 1 }); addShake(6); AudioSys.playAt('whoosh', p.x, p.y, 0.7);
        skillTxt30(p, '🚩', 'KỲ THƯƠNG · ĐÂM (2/3)', '#fecaca');
    } else { // nhảy lên cắm cờ
        p.kyK37 = null; const P = aimPt30(p, 180, 0);
        umbJump(p, P.x, P.y, 0.5, 140, q => asSkill26(() => {
            foes30(q, q.x, q.y, 150).forEach(e => { dealDamage(e, 20, q.id, { knock: 260, angle: Math.atan2(e.y - q.y, e.x - q.x) }); e.st.slow = Math.max(e.st.slow || 0, 1); });
            flash('#fecaca', 0.15); addShake(10); AudioSys.playAt('slam', q.x, q.y, 0.9); kyPlant37(q, q.x, q.y, true);
        }));
        skillTxt30(p, '🚩', 'KỲ LẬP · CẮM CỜ (3/3)', '#fde68a');
    }
}
/* ---------- SABRE & SÚNG LỤC ---------- */
function sabFire37(p, w, ang, charge) {
    const k = sabK37(w), m = attackMult(p, w) * (p.meleeMult || 1) * k, now = now37();
    if (charge >= 0.9) { // súng lục 1 viên
        if (!(w.gun37 > 0)) { meleeBook(p, w, ang, 10); if (!p.isBot) floatText(p.x, p.y - 34, `🔫 nạp ${Math.max(0, (w.gunT || 0) - now).toFixed(1)}s`, '#94a3b8', 12); return; }
        meleeBook(p, w, ang, 26); w.gun37 = 0; w.gunT = now + 2.5;
        const m0 = { x: p.x + Math.cos(ang) * (p.radius + 26), y: p.y + Math.sin(ang) * (p.radius + 26) };
        const b = spawnBullet(p, m0.x, m0.y, ang, { speed: 40, damage: 90 * m, range: 900, size: 3.6, color: '#fde68a', trail: 34, knock: 300 });
        if (b) { b.sab37 = w.kySum ? 2 : 1; }
        addShake(6); p.kx -= Math.cos(ang) * 180; p.ky -= Math.sin(ang) * 180; AudioSys.playAt('sniper', p.x, p.y, 0.6); AudioSys.playAt('pistol', p.x, p.y, 0.5);
        W30.push({ kind: 'sabFlash', owner: p.id, a: ang, t: 0.12, T: 0.12 }); return;
    }
    const n = (p.sab37N = now - (p.sab37T || -9) < 1.1 ? ((p.sab37N || 0) % 3) + 1 : 1); p.sab37T = now;
    meleeBook(p, w, ang, n === 3 ? 24 : 16);
    const R = n === 3 ? 130 : 115, half = n === 3 ? 1.3 : 1.0;
    arc37(p, p.x, p.y, ang, R, half, (n === 3 ? 42 : 30) * m, { knock: n === 3 ? 200 : 100 }).forEach(e => spark(e.x, e.y, '#f8fafc', 5, 200, 0.3, 2));
    W30.push({ kind: 'kySlash', owner: p.id, x: p.x, y: p.y, a: ang, R, half, sw: n === 2 ? -1 : 1, sab: 1, sum: !!w.kySum, t: 0.2, T: 0.2 });
    AudioSys.playAt('swing', p.x, p.y, 0.45);
    hitDecoysObs(p, p.x + Math.cos(ang) * 60, p.y + Math.sin(ang) * 60, 45, 26);
}
const _dealDamageSabR37 = dealDamage;
dealDamage = function (target, dmg, attackerId, opts = {}) { const r = _dealDamageSabR37(target, dmg, attackerId, opts); if (target && opts && opts.bullet && opts.bullet.sab37 === 2 && target.hp > 0) target.stun = Math.max(target.stun || 0, 0.4); return r; };
function sabUlt37(p) { // KTC Sabre
    const w = getCurrentWeapon(p), k = sabK37(w), a = aimDir(p); slide23(p, a, 200, 0.18, 4);
    p.shotQueue.push({ t: 0.2, fn: () => {
        if (p.hp <= 0) return;
        if (w && w.gun37 > 0) { const e = enemiesOf(p).filter(q => ok30(q) && dist(q.x, q.y, p.x, p.y) < 700 && Math.abs(angleDiff(Math.atan2(q.y - p.y, q.x - p.x), a)) < 0.7).sort((u, v) => dist(u.x, u.y, p.x, p.y) - dist(v.x, v.y, p.x, p.y))[0];
            const ang = e ? Math.atan2(e.y - p.y, e.x - p.x) : a; w.gun37 = 0; w.gunT = now37() + 2.5;
            asSkill26(() => { if (e) { dealDamage(e, 30 * k, p.id, { knock: 260, angle: ang }); e.stun = Math.max(e.stun || 0, 1); } });
            beams.push({ x1: p.x, y1: p.y, x2: e ? e.x : p.x + Math.cos(ang) * 600, y2: e ? e.y : p.y + Math.sin(ang) * 600, life: 0.2, maxLife: 0.2, color: '#fde68a' }); AudioSys.playAt('sniper', p.x, p.y, 0.6); }
        enemiesOf(p).filter(q => ok30(q) && dist(q.x, q.y, p.x, p.y) < 650).sort((u, v) => dist(u.x, u.y, p.x, p.y) - dist(v.x, v.y, p.x, p.y)).slice(0, 3)
            .forEach((e, i) => W30.push({ kind: 'kyShell', owner: p.id, eid: e.id, x: e.x, y: e.y, delay: 0.9 + i * 0.15, k, t: 2, sk: true }));
    } });
    skillTxt30(p, '🗡️', 'XUNG KÍCH · PHÁO NÃ', '#fde68a'); AudioSys.playAt('whoosh', p.x, p.y, 0.6);
}
function sabMaster37(p) { // Bậc Thầy Sabre: 2 nhát nhanh + 2 linh kiếm
    const w = getCurrentWeapon(p), k = sabK37(w), a = aimDir(p);
    [0, 0.12].forEach((t, i) => p.shotQueue.push({ t, fn: () => { if (p.hp <= 0) return; asSkill26(() => arc37(p, p.x, p.y, a, 145, 0.9, 12 * k, { knock: 120 })); W30.push({ kind: 'kySlash', owner: p.id, x: p.x, y: p.y, a, R: 145, half: 0.9, sw: i ? -1 : 1, sab: 1, sum: !!(w && w.kySum), t: 0.18, T: 0.18 }); AudioSys.playAt('swing', p.x, p.y, 0.5); } }));
    for (let i = 0; i < 2; i++) W30.push({ kind: 'kySpirit', owner: p.id, x: p.x, y: p.y, seed: i * Math.PI, cd: 0.4, k, t: 8, T: 8, sk: true });
    skillTxt30(p, '⚔️', 'SONG LINH KIẾM', '#e2e8f0');
}
function sabMod37(p) { // Trang Bị Phụ Sabre: linh xạ + nhảy lùi
    const w = getCurrentWeapon(p), k = sabK37(w), a = aimDir(p);
    W30.push({ kind: 'kySpiritR', owner: p.id, x: p.x, y: p.y, seed: 0, cd: 0.3, k, t: 8, T: 8, sk: true });
    slide23(p, a + Math.PI, 180, 0.2, 30); afterImages(p, p.x, p.y, p.x - Math.cos(a) * 180, p.y - Math.sin(a) * 180, 3, '#fde68a');
    skillTxt30(p, '🔫', 'LINH XẠ · NHẢY LÙI', '#fde68a'); AudioSys.playAt('magic', p.x, p.y, 0.5);
}

/* ---------- bước W30 ---------- */
const KY_KINDS37 = { kyFlag: 1, kyWarn: 1, kySpin: 1, kySlash: 1, kyThrust: 1, kyThrow: 1, kyUltSpin: 1, kyShell: 1, kySpirit: 1, kySpiritR: 1, kyBack: 1, sabFlash: 1 };
function stepKy37(o, f, dt) {
    switch (f.kind) {
        case 'kyFlag': return f.t <= 0;
        case 'kyThrow': {
            const st = f.sp * dt, nx = f.x + Math.cos(f.a) * st, ny = f.y + Math.sin(f.a) * st;
            enemiesOf(o).forEach(e => { if (ok30(e) && !f.hit.has(e.id) && segDist(e.x, e.y, f.x, f.y, nx, ny) < (e.radius || 18) + 14) { f.hit.add(e.id); dealDamage(e, 30 * f.m, o.id, { knock: 220, angle: f.a }); } });
            if (pointInObstacle(nx, ny, 6) || f.d + st >= f.max) { kyPlant37(o, f.x, f.y, false); return true; }
            f.x = nx; f.y = ny; f.d += st; return false;
        }
        case 'kyUltSpin': {
            if (f.delay > 0) { f.delay -= dt; if (f.delay <= 0) { foes30(o, o.x, o.y, 170).forEach(e => { dealDamage(e, 12, o.id, { knock: 0 }); pushTo37(e, o.x, o.y, 190); }); W30.push({ kind: 'kySpin', owner: o.id, R: 170, inner: 0, t: 0.3, T: 0.3 }); AudioSys.playAt('swing', o.x, o.y, 0.6); } }
            return f.t <= 0;
        }
        case 'kyShell': {
            const e = f.eid != null ? pOf30(f.eid) : null; if (e && ok30(e) && f.delay > 0.35) { f.x = e.x; f.y = e.y; }
            if (f.delay > 0) { f.delay -= dt; if (f.delay <= 0) { foes30(o, f.x, f.y, 85).forEach(q => { dealDamage(q, 25 * f.k, o.id, { knock: 220, angle: Math.atan2(q.y - f.y, q.x - f.x) }); }); blast30(o, f.x, f.y, 85, 0, { col: '#fde68a' }); } return false; }
            return f.t <= 0;
        }
        case 'kySpirit': case 'kySpiritR': {
            const ranged = f.kind === 'kySpiritR', a = now37() * 2.2 + f.seed, tx = o.x + Math.cos(a) * 46, ty = o.y + Math.sin(a) * 46;
            f.x += (tx - f.x) * Math.min(1, dt * 8); f.y += (ty - f.y) * Math.min(1, dt * 8); f.cd -= dt;
            if (f.cd <= 0) {
                const e = enemiesOf(o).filter(q => ok30(q) && dist(q.x, q.y, f.x, f.y) < (ranged ? 520 : 130)).sort((u, v) => dist(u.x, u.y, f.x, f.y) - dist(v.x, v.y, f.x, f.y))[0];
                if (e) {
                    const ang = Math.atan2(e.y - f.y, e.x - f.x);
                    if (ranged) { f.cd = 0.75; const b = spawnBullet(o, f.x, f.y, ang, { speed: 26, damage: 6 * f.k, range: 560, size: 3, color: '#fde68a', trail: 18, knock: 60 }); if (b) b.kySpirit37 = 1; AudioSys.playAt('pistol', f.x, f.y, 0.15); }
                    else { f.cd = 0.6; dealDamage(e, 5 * f.k, o.id, { knock: 90, angle: ang }); W30.push({ kind: 'kySlash', owner: o.id, x: e.x - Math.cos(ang) * 30, y: e.y - Math.sin(ang) * 30, a: ang, R: 50, half: 0.8, sw: 1, sab: 1, t: 0.14, T: 0.14 }); }
                    f.fa = ang;
                }
            }
            return f.t <= 0 || o.hp <= 0;
        }
        default: return f.t <= 0;
    }
}
const _step30R37 = step30;
step30 = function (f, dt) { if (f && KY_KINDS37[f.kind]) { const o = pOf30(f.owner); if (!o) return true; if (f.t !== undefined) f.t -= dt; return stepKy37(o, f, dt); } return _step30R37(f, dt); };

/* ---------- móc vào hệ thống ---------- */
const _fireWeaponR37 = fireWeapon;
fireWeapon = function (p, w, ang, charge, enemy) {
    if (w && (isKy37(w) || isSab37(w)) && !(typeof heldOf32 === 'function' && heldOf32(p))) {
        if (p.disarmT > world.time) { p.cooldown = Math.max(p.cooldown, 6); return; }
        if (!isFinite(ang)) ang = p.angle || 0;
        const t0 = p.lastFireT, r = isKy37(w) ? kyFire37(p, w, ang, charge || 0) : sabFire37(p, w, ang, charge || 0);
        if (!w.kySum && p.lastFireT !== t0 && typeof spendDurR16 === 'function' && getCurrentWeapon(p) === w) spendDurR16(p, w, 1);
        return r;
    }
    return _fireWeaponR37(p, w, ang, charge, enemy);
};
const _castSkillR37 = castSkill;
castSkill = function (p, slot, aimVec) {
    const s = p && p.skills && p.skills[slot], w = p && getCurrentWeapon(p);
    if (s && w) {
        // tái kích hoạt không tốn hồi chiêu: KTC Chiến Kỳ lần 2/3, Bậc Thầy Chiến Kỳ khi còn cờ (nhảy dậm)
        const aim = () => { if (aimVec && Math.hypot(aimVec.x, aimVec.y) > 0.25) { p.skillAng = Math.atan2(aimVec.y, aimVec.x); p.skillDist = Math.min(1, Math.hypot(aimVec.x, aimVec.y)) * 300; } };
        if (s.id === 'hightech' && isKy37(w) && p.kyK37 && p.kyK37.stage < 3 && p.kyK37.until > now37()) { aim(); return kyUlt37(p); }
        if (s.id === 'meleeTech' && isKy37(w) && p.kyEmp37 && p.kyEmp37.until > now37() && p.kyEmp37.n > 0 && s.cd > 0) { aim(); return kySlam37(p); }
        if (s.id === 'gunMod' && isSab37(w)) { const t0 = w.type; w.type = 'GUN'; try { return _castSkillR37(p, slot, aimVec); } finally { w.type = t0; } }
    }
    return _castSkillR37(p, slot, aimVec);
};
const _meleeTechR37 = meleeTechCast;
meleeTechCast = function (p) { const w = getCurrentWeapon(p); if (isKy37(w)) return (p.kyEmp37 && p.kyEmp37.until > now37() && p.kyEmp37.n > 0) ? kySlam37(p) : kyDash37(p); if (isSab37(w)) return sabMaster37(p); return _meleeTechR37(p); };
const _gunModR37 = gunModCast;
gunModCast = function (p) { const w = getCurrentWeapon(p); if (isSab37(w)) return sabMod37(p); return _gunModR37(p); };
HT.KY = ['KỲ VŨ TAM THỨC', p => kyUlt37(p)];
HT.SABRE = ['XUNG KÍCH · PHÁO NÃ', p => sabUlt37(p)];
HT_PROFILE.KY = { aim: 'dir', R: 260, shape: 'line', w: 80, col: '252,165,165', tag: '🚩 3 LẦN BẤM: XOAY → ĐÂM → CẮM CỜ' };
HT_PROFILE.SABRE = { aim: 'dir', R: 650, shape: 'cone', half: 0.7, col: '253,230,138', tag: '🗡️ LƯỚT · BẮN CHOÁNG · PHÁO 3 MỤC TIÊU' };
const _skillProfileR37 = skillProfile;
skillProfile = function (p, id) {
    const w = getCurrentWeapon(p);
    if (isKy37(w) && id === 'meleeTech') return (p.kyEmp37 && p.kyEmp37.until > now37() && p.kyEmp37.n > 0) ? { aim: 'point', R: 260, shape: 'point', aoe: 120, col: '252,165,165', tag: '🚩 NHẢY DẬM · CẮM CỜ' } : { aim: 'dir', R: 220, shape: 'line', w: 60, col: '252,165,165', tag: '🚩 XUNG PHONG' };
    if (isSab37(w) && id === 'meleeTech') return { aim: 'dir', R: 145, shape: 'cone', half: 0.9, col: '226,232,240', tag: '⚔️ 2 NHÁT + 2 LINH KIẾM' };
    if (isSab37(w) && id === 'gunMod') return { aim: 'dir', R: 180, shape: 'line', w: 40, col: '253,230,138', tag: '🔫 LINH XẠ · NHẢY LÙI' };
    return _skillProfileR37(p, id);
};
Object.assign(MELEE_P, { KY: 'Cờ cắm lâu hơn 2 giây.', SABRE: 'Súng lục nạp nhanh hơn 0.5s.' });
// Sabre triệu hồi: không ném, không gãy
const _throwWeaponR37 = throwWeapon;
throwWeapon = function (p, wep, enemy) { if (wep && wep.kySum) { kyRecall37(p, '🚩 THU CỜ VỀ'); return; } return _throwWeaponR37(p, wep, enemy); };
const _reduceDurR37 = reduceDurability;
reduceDurability = function (p, wep, amount) { if (wep && wep.kySum) return; return _reduceDurR37(p, wep, amount); };
// GIỮ nút KTC khi cầm Sabre triệu hồi = thu cờ về sớm
const _hsbR37 = handleSkillButtons;
handleSkillButtons = function (p, input, allowAct) {
    try {
        const i = (p.skills || []).findIndex(s => s && s.id === 'hightech'), w = getCurrentWeapon(p);
        if (i >= 0 && input) {
            const held = !!input['s' + (i + 1)] && allowAct;
            if (held && w && w.kySum) { if (!p.kyHold37) p.kyHold37 = now37(); else if (now37() - p.kyHold37 > 0.6 && !p.kyHoldUsed37) { p.kyHoldUsed37 = true; kyRecall37(p, '🚩 THU CỜ VỀ'); p.skills[i].cd = Math.max(p.skills[i].cd || 0, 1); } }
            if (!held) { p.kyHold37 = 0; p.kyHoldUsed37 = false; }
        }
    } catch (e) { console.warn(e); }
    return _hsbR37(p, input, allowAct);
};
const _upeR37 = updatePartyExtras;
updatePartyExtras = function (dt) {
    const r = _upeR37(dt);
    const now = now37();
    players.forEach(p => {
        if (!p) return;
        if (p.kyCast37) { p.kyCast37.t -= dt; if (p.kyCast37.t <= 0) kySpin37(p); }
        if ((p.kyCc37 || 0) > now && p.hp > 0) { p.stun = 0; if (p.st) { p.st.root = 0; p.st.slow = 0; } }
        if (p.kySabT37 && now > p.kySabT37) kyRecall37(p, '🚩 HẾT 10 GIÂY · CỜ VỀ TAY');
        if (p.kySabT37 && !p.inventory.some(q => q && q.kySum)) { p.kySabT37 = 0; p.kyStore37 = null; for (let k = W30.length - 1; k >= 0; k--) { const f = W30[k]; if (f && f.kind === 'kyFlag' && f.owner === p.id) W30.splice(k, 1); } }
        (p.inventory || []).forEach(w => { if (isSab37(w) && !(w.gun37 > 0) && (w.gunT || 0) <= now) { w.gun37 = 1; if (w === getCurrentWeapon(p) && !p.isBot) floatText(p.x, p.y - 30, '🔫 Súng lục đã nạp', '#fde68a', 11); } });
        if (p.kyEmp37 && p.kyEmp37.until <= now) p.kyEmp37 = null;
    });
    return r;
};
const _resetR37 = resetPlayerForRound;
resetPlayerForRound = function (p) {
    const r = _resetR37(p);
    p.kyCast37 = null; p.kyEmp37 = null; p.kyK37 = null; p.kyCc37 = 0; p.kyHaste37 = 0; p.kySabT37 = 0; p.kyStore37 = null;
    (p.inventory || []).forEach((w, i) => { if (w && w.kySum) p.inventory[i] = makeWeapon('KY', p); });
    return r;
};

/* ---------- VẼ ---------- */
function drawBanner37(c, x, y, h, now, big) { // cột cờ + lá cờ bay
    c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(x + 4, y + 3, 10, 4, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#78350f'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke();
    c.fillStyle = '#facc15'; c.beginPath(); c.arc(x, y - h - 3, 3.5, 0, Math.PI * 2); c.fill();
    const W = big ? 40 : 32, H = big ? 24 : 19, N = 8; c.fillStyle = '#dc2626'; c.beginPath(); c.moveTo(x, y - h + 2);
    for (let i = 1; i <= N; i++) { const u = i / N; c.lineTo(x + W * u, y - h + 2 + Math.sin(now * 6 - u * 4) * 4 * u); }
    for (let i = N; i >= 0; i--) { const u = i / N; c.lineTo(x + W * u, y - h + 2 + H + Math.sin(now * 6 - u * 4) * 4 * u); }
    c.closePath(); c.fill(); c.strokeStyle = '#fde68a'; c.lineWidth = 1.2; c.stroke();
    c.fillStyle = '#fde68a'; c.font = `900 ${big ? 13 : 11}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('⚑', x + W * 0.45, y - h + 2 + H / 2 + Math.sin(now * 6 - 2) * 2);
}
ART2.KY = (c, w, r, x0, ch, now, p) => {
    c.strokeStyle = '#78350f'; c.lineWidth = 3; c.beginPath(); c.moveTo(r - 6, 0); c.lineTo(r + 62, 0); c.stroke();
    c.fillStyle = '#e5e7eb'; c.beginPath(); c.moveTo(r + 62, -4); c.lineTo(r + 74, 0); c.lineTo(r + 62, 4); c.closePath(); c.fill();
    const N = 6; c.fillStyle = '#dc2626'; c.beginPath(); c.moveTo(r + 54, 0);
    for (let i = 1; i <= N; i++) { const u = i / N; c.lineTo(r + 54 - 26 * u + Math.sin(now * 8 - u * 3) * 2, 2 + 16 * u * 0 + Math.sin(now * 8 - u * 3) * 3 * u + 0); }
    for (let i = N; i >= 0; i--) { const u = i / N; c.lineTo(r + 54 - 26 * u + Math.sin(now * 8 - u * 3) * 2, 18 + Math.sin(now * 8 - u * 3) * 3 * u); }
    c.closePath(); c.fill(); c.strokeStyle = '#fde68a'; c.lineWidth = 1; c.stroke();
    if (p && p.kyEmp37 && p.kyEmp37.n > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(252,165,165,0.35)'; c.beginPath(); c.ellipse(r + 40, 9, 26, 14, 0, 0, Math.PI * 2); c.fill(); c.restore(); }
    MUZ.KY = r + 74;
};
ART2.SABRE = (c, w, r, x0, ch, now, p) => {
    c.fillStyle = '#facc15'; c.beginPath(); c.arc(r + 6, 0, 5, -1.6, 1.6); c.lineWidth = 2; c.strokeStyle = '#facc15'; c.stroke(); // chắn tay
    c.fillStyle = '#3f2a14'; c.fillRect(r - 2, -2, 9, 4);
    const g = c.createLinearGradient(r + 8, -3, r + 8, 3); g.addColorStop(0, '#f8fafc'); g.addColorStop(1, '#94a3b8'); c.fillStyle = g;
    c.beginPath(); c.moveTo(r + 8, -2.5); c.quadraticCurveTo(r + 34, -5, r + 54, -10); c.quadraticCurveTo(r + 36, 0, r + 8, 2.5); c.closePath(); c.fill();
    if (w && w.kySum) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(253,230,138,0.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(r + 10, 0); c.quadraticCurveTo(r + 34, -4, r + 54, -10); c.stroke(); c.restore(); }
    // súng lục tay kia
    c.save(); c.translate(-r * 0.2, r * 0.9); c.fillStyle = '#1f2937'; c.fillRect(r - 4, -3, 18, 6); c.fillStyle = '#78350f'; c.fillRect(r - 6, -1, 5, 8);
    if (w && w.gun37 > 0) { c.fillStyle = '#fde68a'; c.beginPath(); c.arc(r + 15, 0, 1.6, 0, Math.PI * 2); c.fill(); }
    c.restore(); MUZ.SABRE = r + 54;
};
const _drawW2FxR37 = drawW2Fx;
drawW2Fx = function (now) {
    _drawW2FxR37(now);
    const c = ctx, me = localPlayer(), vp = me ? (me.phase26 || 0) : 0;
    W30.forEach(f => {
        if (!f || !KY_KINDS37[f.kind]) return; const o = pOf30(f.owner); if (!o || (o.phase26 || 0) !== vp) return;
        c.save();
        try {
            const u = f.T ? 1 - f.t / f.T : 0;
            switch (f.kind) {
                case 'kyFlag': {
                    const a = Math.min(1, f.t / 0.5, (f.T - f.t) / 0.25), R = f.R;
                    c.globalAlpha = a; const g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, R); g.addColorStop(0, 'rgba(250,204,21,0.10)'); g.addColorStop(0.85, 'rgba(220,38,38,0.08)'); g.addColorStop(1, 'rgba(220,38,38,0)');
                    c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y, R, 0, Math.PI * 2); c.fill();
                    c.strokeStyle = `rgba(252,165,165,${0.45 + 0.2 * Math.sin(now * 4)})`; c.lineWidth = 2; c.setLineDash([10, 8]); c.lineDashOffset = -now * 30; c.beginPath(); c.arc(f.x, f.y, R, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
                    drawBanner37(c, f.x, f.y, f.big ? 70 : 58, now, f.big);
                    c.font = '700 10px ' + FONT; c.textAlign = 'center'; c.fillStyle = '#fde68a'; c.fillText(`⚑ ${Math.ceil(f.t)}s · +${Math.round((KY37.flagDmg - 1) * 100)}% ST · +${Math.round((KY37.flagSpd - 1) * 100)}% TỐC`, f.x, f.y + 18);
                    break;
                }
                case 'kyWarn': { const R = f.R, k = Math.min(1, u * 1.2); c.strokeStyle = `rgba(248,113,113,${0.5 + 0.4 * Math.sin(now * 30)})`; c.lineWidth = 3; c.beginPath(); c.arc(o.x, o.y, R, 0, Math.PI * 2); c.stroke(); c.fillStyle = `rgba(248,113,113,${0.10 + 0.12 * k})`; c.beginPath(); c.arc(o.x, o.y, R, 0, Math.PI * 2); c.arc(o.x, o.y, 105, 0, Math.PI * 2, true); c.fill(); c.strokeStyle = 'rgba(254,202,202,0.6)'; c.lineWidth = 1.5; c.setLineDash([5, 5]); c.beginPath(); c.arc(o.x, o.y, 105, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); c.strokeStyle = '#fecaca'; c.lineWidth = 4; c.beginPath(); c.arc(o.x, o.y, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); c.stroke(); break; }
                case 'kySpin': { c.translate(o.x, o.y); c.globalCompositeOperation = 'lighter'; const R = f.R; c.rotate(u * 9); const g = c.createRadialGradient(0, 0, (f.inner || R * 0.6), 0, 0, R); g.addColorStop(0, 'rgba(220,38,38,0)'); g.addColorStop(1, `rgba(252,165,165,${0.7 * (1 - u)})`); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 1.6); c.arc(0, 0, (f.inner || R * 0.6), Math.PI * 1.6, 0, true); c.closePath(); c.fill(); c.strokeStyle = `rgba(254,226,226,${1 - u})`; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 1.6); c.stroke(); break; }
                case 'kySlash': { c.translate(f.x, f.y); c.globalCompositeOperation = 'lighter'; const s = f.sw || 1, a0 = f.a - f.half * s, a1 = a0 + 2 * f.half * s * Math.min(1, u * 2.5), R = f.R; const col = f.sab ? (f.sum ? '253,230,138' : '241,245,249') : (f.emp ? '254,202,202' : '248,113,113'); const g = c.createRadialGradient(0, 0, R * 0.55, 0, 0, R); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${0.75 * (1 - u)})`); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, Math.min(a0, a1), Math.max(a0, a1)); c.arc(0, 0, R * 0.6, Math.max(a0, a1), Math.min(a0, a1), true); c.closePath(); c.fill(); break; }
                case 'kyThrust': { c.translate(f.x, f.y); c.rotate(f.a); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - u; const L = f.L * Math.min(1, u * 3.5); c.fillStyle = f.big ? 'rgba(254,202,202,0.85)' : 'rgba(248,113,113,0.8)'; c.beginPath(); c.moveTo(18, -(f.big ? 14 : 7)); c.lineTo(L, 0); c.lineTo(18, f.big ? 14 : 7); c.closePath(); c.fill(); break; }
                case 'kyThrow': { c.translate(f.x, f.y); c.rotate(f.a + Math.PI / 2 + Math.sin(now * 20) * 0.2); drawBanner37(c, 0, 30, 54, now, false); break; }
                case 'kyBack': { c.globalAlpha = 1 - u; const x = f.x + (o.x - f.x) * u, y = f.y + (o.y - f.y) * u; drawBanner37(c, x, y, 50, now, false); break; }
                case 'kyShell': { if (f.delay > 0) { const k = 1 - Math.min(1, f.delay / 0.9); c.strokeStyle = `rgba(253,230,138,${0.5 + 0.4 * Math.sin(now * 20)})`; c.lineWidth = 2; c.beginPath(); c.arc(f.x, f.y, 85, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.arc(f.x, f.y, 85 * (1 - k), 0, Math.PI * 2); c.stroke(); c.fillStyle = '#1f2937'; c.beginPath(); c.arc(f.x, f.y - 320 * (1 - k), 7, 0, Math.PI * 2); c.fill(); } break; }
                case 'kySpirit': case 'kySpiritR': { const r = f.kind === 'kySpiritR'; c.translate(f.x, f.y); c.globalAlpha = Math.min(1, f.t / 0.5) * 0.85; c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, 0, 0, 0, 0, 16); g.addColorStop(0, r ? 'rgba(253,230,138,0.8)' : 'rgba(226,232,240,0.8)'); g.addColorStop(1, 'rgba(226,232,240,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 16, 0, Math.PI * 2); c.fill(); c.rotate(f.fa || 0); c.fillStyle = r ? '#fde68a' : '#f1f5f9'; if (r) { c.fillRect(-4, -3, 14, 6); } else { c.beginPath(); c.moveTo(-6, -2); c.quadraticCurveTo(10, -4, 20, -7); c.quadraticCurveTo(10, 1, -6, 2); c.fill(); } break; }
                case 'sabFlash': { c.translate(o.x, o.y); c.rotate(f.a); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - u; c.fillStyle = '#fde68a'; c.beginPath(); c.arc(o.radius + 30, 0, 10 * (1 - u) + 4, 0, Math.PI * 2); c.fill(); break; }
            }
        } catch (e) { /* bỏ qua */ }
        c.restore();
    });
    // hào quang cờ đang cầm
    players.forEach(p => { if (!p || p.hp <= 0 || !isFinite(p.x) || (p.phase26 || 0) !== vp || !isKy37(getCurrentWeapon(p))) return; c.save(); c.strokeStyle = 'rgba(252,165,165,0.25)'; c.lineWidth = 1.5; c.setLineDash([4, 8]); c.beginPath(); c.arc(p.x, p.y, KY37.carryR, 0, Math.PI * 2); c.stroke(); c.restore(); });
};
// Sabre mới tạo: súng lục nạp sẵn 1 viên
const _makeWeaponR37 = makeWeapon;
makeWeapon = function (id, p) { const w = _makeWeaponR37(id, p); if (w && w.id === 'SABRE' && w.gun37 === undefined) w.gun37 = 1; return w; };
