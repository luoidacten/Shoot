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
    W30.push({ kind: 'kyThrow', owner: p.id, x: p.x + Math.cos(ang) * 20, y: p.y + Math.sin(ang) * 20, a: ang, sp: 1250, d: 0, max: 380, m: attackMult(p, w), hit: new Set() });
    floatText(p.x, p.y - 50, '🚩 NÉM CỜ', '#fecaca', 14); AudioSys.playAt('throw', p.x, p.y, 0.7);
}
/* ---------- cắm cờ → SABRE ---------- */
function kyPlant37(p, x, y, big) {
    if (!p) return;
    for (let i = W30.length - 1; i >= 0; i--) { const f = W30[i]; if (f && f.kind === 'kyFlag' && f.owner === p.id) W30.splice(i, 1); }
    const s = umbFreeSpot(p, x, y);
    W30.push({ kind: 'kyFlag', owner: p.id, x: s.x, y: s.y, R: big ? KY37.bigR : KY37.flagR, t: KY37.sabT, T: KY37.sabT, ph: p.phase26 || 0, big: !!big });
    W30.push({ kind: 'ripple31', owner: p.id, x: s.x, y: s.y, t: 0.6, T: 0.6, big: 1 }); W30.push({ kind: 'kyBurst', owner: p.id, x: s.x, y: s.y, t: 0.6, T: 0.6 }); addShake(5); AudioSys.playAt('clang', s.x, s.y, 0.7);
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
        W30.push({ kind: 'sabFlash', owner: p.id, a: ang, t: 0.22, T: 0.22 }); return;
    }
    const n = (p.sab37N = now - (p.sab37T || -9) < 1.1 ? ((p.sab37N || 0) % 3) + 1 : 1); p.sab37T = now;
    meleeBook(p, w, ang, n === 3 ? 24 : 16);
    const R = n === 3 ? 130 : 115, half = n === 3 ? 1.3 : 1.0;
    arc37(p, p.x, p.y, ang, R, half, (n === 3 ? 42 : 30) * m, { knock: n === 3 ? 200 : 100 }).forEach(e => spark(e.x, e.y, '#f8fafc', 5, 200, 0.3, 2));
    W30.push({ kind: 'kySlash', owner: p.id, x: p.x, y: p.y, a: ang, R, half, sw: n === 2 ? -1 : 1, sab: 1, sum: !!w.kySum, t: 0.32, T: 0.32 });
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
    [0, 0.12].forEach((t, i) => p.shotQueue.push({ t, fn: () => { if (p.hp <= 0) return; asSkill26(() => arc37(p, p.x, p.y, a, 145, 0.9, 12 * k, { knock: 120 })); W30.push({ kind: 'kySlash', owner: p.id, x: p.x, y: p.y, a, R: 145, half: 0.9, sw: i ? -1 : 1, sab: 1, sum: !!(w && w.kySum), t: 0.3, T: 0.3 }); AudioSys.playAt('swing', p.x, p.y, 0.5); } }));
    for (let i = 0; i < 2; i++) W30.push({ kind: 'kySpirit', owner: p.id, x: p.x + Math.cos(aimDir(p) + (i ? 1.3 : -1.3)) * 40, y: p.y + Math.sin(aimDir(p) + (i ? 1.3 : -1.3)) * 40, seed: i, cd: 0.4, k, t: 8, T: 8, sk: true });
    skillTxt30(p, '⚔️', 'SONG LINH KIẾM', '#e2e8f0');
}
function sabMod37(p) { // Trang Bị Phụ Sabre: linh xạ + nhảy lùi
    const w = getCurrentWeapon(p), k = sabK37(w), a = aimDir(p);
    W30.push({ kind: 'kySpiritR', owner: p.id, x: p.x, y: p.y, seed: 0, cd: 0.3, k, t: 8, T: 8, sk: true });
    slide23(p, a + Math.PI, 180, 0.2, 30); afterImages(p, p.x, p.y, p.x - Math.cos(a) * 180, p.y - Math.sin(a) * 180, 3, '#fde68a');
    skillTxt30(p, '🔫', 'LINH XẠ · NHẢY LÙI', '#fde68a'); AudioSys.playAt('magic', p.x, p.y, 0.5);
}

/* ---------- bước W30 ---------- */
const KY_KINDS37 = { kyBurst: 1, kyFlag: 1, kyWarn: 1, kySpin: 1, kySlash: 1, kyThrust: 1, kyThrow: 1, kyUltSpin: 1, kyShell: 1, kySpirit: 1, kySpiritR: 1, kyBack: 1, sabFlash: 1 };
function stepKy37(o, f, dt) {
    switch (f.kind) {
        case 'kyFlag': return f.t <= 0;
        case 'kyThrow': {
            const st = f.sp * dt, nx = f.x + Math.cos(f.a) * st, ny = f.y + Math.sin(f.a) * st;
            enemiesOf(o).forEach(e => { if (ok30(e) && !f.hit.has(e.id) && segDist(e.x, e.y, f.x, f.y, nx, ny) < (e.radius || 18) + 14) { f.hit.add(e.id); dealDamage(e, 42 * f.m, o.id, { knock: 260, angle: f.a }); e.st.slow = Math.max(e.st.slow || 0, 0.8); spark(e.x, e.y, '#fecaca', 8, 240, 0.3, 2.5); hitStop(0.04); AudioSys.playAt('swing', e.x, e.y, 0.35); } });
            f.trail = f.trail || []; f.trail.push(f.x, f.y); if (f.trail.length > 20) f.trail.splice(0, 2);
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
        case 'kySpirit': case 'kySpiritR': return stepSoldier37(o, f, dt);
        default: return f.t <= 0;
    }
}
/* ---------- LÍNH BÓNG MA: AI riêng (săn mục tiêu, đi vòng, né đạn, giữ cự ly, đội hình khi rảnh) ---------- */
function stepSoldier37(o, f, dt) {
    if (o.hp <= 0) return true;
    const ranged = f.kind === 'kySpiritR', now = now37();
    if (f.vx === undefined) { f.vx = 0; f.vy = 0; f.str = Math.random() < 0.5 ? -1 : 1; f.strT = 0; f.walk = 0; }
    f.cd -= dt; f.strT -= dt; if (f.strT <= 0) { f.strT = 0.6 + Math.random() * 0.8; f.str = Math.random() < 0.5 ? -1 : 1; }
    if (f.slashT > 0) f.slashT -= dt; if (f.recoil > 0) f.recoil -= dt;
    // chọn mục tiêu: giữ mục tiêu cũ nếu còn gần, ưu tiên kẻ đang đánh chủ
    let e = f.tid != null ? pOf30(f.tid) : null;
    if (!ok30(e) || (e.phase26 || 0) !== (o.phase26 || 0) || dist(e.x, e.y, f.x, f.y) > 700) e = null;
    if (!e) { const L = enemiesOf(o).filter(q => ok30(q) && dist(q.x, q.y, f.x, f.y) < 620); const hitter = L.find(q => o.lastHitBy === q.id); e = hitter || L.sort((u, v) => dist(u.x, u.y, f.x, f.y) - dist(v.x, v.y, f.x, f.y))[0] || null; f.tid = e ? e.id : null; }
    const SP = ranged ? 230 : 290;
    let wx = 0, wy = 0;
    const th = typeof botThreat29 === 'function' ? botThreat29({ x: f.x, y: f.y, id: o.id, radius: 14, phase26: o.phase26 }, 2) : null;
    if (th) { wx = th.nx * 1.4; wy = th.ny * 1.4; }
    else if (e) {
        const d = dist(f.x, f.y, e.x, e.y), a = Math.atan2(e.y - f.y, e.x - f.x); f.ang = a;
        if (ranged) { const want = 260, rad = d > want + 50 ? 1 : d < want - 60 ? -1 : 0; wx = Math.cos(a) * rad * 0.8 - Math.sin(a) * f.str; wy = Math.sin(a) * rad * 0.8 + Math.cos(a) * f.str; }
        else { // áp sát từ một bên (2 lính kẹp 2 phía)
            const side = a + (f.seed ? 0.8 : -0.8), tx = e.x - Math.cos(side) * 46, ty = e.y - Math.sin(side) * 46, dd = dist(f.x, f.y, tx, ty);
            if (dd > 8) { wx = (tx - f.x) / dd; wy = (ty - f.y) / dd; } else { wx = -Math.sin(a) * f.str * 0.4; wy = Math.cos(a) * f.str * 0.4; }
        }
        // tấn công
        if (f.cd <= 0) {
            if (ranged && d < 520 && lineOfSight(f.x, f.y, e.x, e.y)) {
                f.cd = 0.8; const T = Math.min(0.6, d / 1500), la = Math.atan2(e.y + (e.vy || 0) * T - f.y, e.x + (e.vx || 0) * T - f.x); f.ang = la; f.recoil = 0.15;
                const b = spawnBullet(o, f.x + Math.cos(la) * 20, f.y + Math.sin(la) * 20, la, { speed: 30, damage: 6 * f.k, range: 600, size: 3, color: '#fde68a', trail: 24, knock: 60 }); if (b) b.kySpirit37 = 1;
                W30.push({ kind: 'sabFlash', owner: o.id, x: f.x, y: f.y, a: la, t: 0.2, T: 0.2, at: 1 }); AudioSys.playAt('pistol', f.x, f.y, 0.15);
            } else if (!ranged && d < 62 + (e.radius || 18)) {
                f.cd = 0.55; f.slashT = 0.16; dealDamage(e, 5 * f.k, o.id, { knock: 90, angle: a }); spark(e.x, e.y, '#f8fafc', 4, 160, 0.25, 2);
                W30.push({ kind: 'kySlash', owner: o.id, x: f.x, y: f.y, a, R: 56, half: 0.9, sw: f.seed ? -1 : 1, sab: 1, sum: true, t: 0.26, T: 0.26 }); AudioSys.playAt('swing', f.x, f.y, 0.15);
            }
        }
    } else { // đội hình: đứng sau lưng chủ, hai bên
        const back = (o.angle || 0) + Math.PI, off = ranged ? 0 : (f.seed ? 0.7 : -0.7), tx = o.x + Math.cos(back + off) * (ranged ? 70 : 55), ty = o.y + Math.sin(back + off) * (ranged ? 70 : 55), dd = dist(f.x, f.y, tx, ty);
        if (dd > 10) { wx = (tx - f.x) / dd * Math.min(1, dd / 60); wy = (ty - f.y) / dd * Math.min(1, dd / 60); } f.ang = o.angle || 0;
    }
    // gia tốc mượt + không xuyên tường
    f.vx += (wx * SP - f.vx) * Math.min(1, dt * 7); f.vy += (wy * SP - f.vy) * Math.min(1, dt * 7);
    const nx = f.x + f.vx * dt, ny = f.y + f.vy * dt;
    if (!pointInObstacle(nx, ny, 12)) { f.x = nx; f.y = ny; } else if (!pointInObstacle(nx, f.y, 12)) f.x = nx; else if (!pointInObstacle(f.x, ny, 12)) f.y = ny; else f.str *= -1;
    f.walk += Math.hypot(f.vx, f.vy) * dt;
    if (dist(f.x, f.y, o.x, o.y) > 900) { f.x = o.x; f.y = o.y; }
    if (f.t <= 0) { W30.push({ kind: 'ripple31', owner: o.id, x: f.x, y: f.y, t: 0.4, T: 0.4 }); return true; }
    return false;
}
function drawSoldier37(c, f, now) {
    const ranged = f.kind === 'kySpiritR', al = Math.min(1, f.t / 0.5, (f.T - f.t) / 0.3) * 0.88, a = f.ang || 0, bob = Math.sin(f.walk * 0.12) * 1.5;
    c.save(); c.translate(f.x, f.y); c.scale(1.35, 1.35);
    c.globalAlpha = al * 0.5; c.fillStyle = 'rgba(0,0,0,0.5)'; c.beginPath(); c.ellipse(0, 12, 12, 4, 0, 0, Math.PI * 2); c.fill();
    c.globalAlpha = al;
    // hào quang ma
    c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, 0, 0, 0, 0, 26); g.addColorStop(0, ranged ? 'rgba(253,230,138,0.35)' : 'rgba(186,230,253,0.32)'); g.addColorStop(1, 'rgba(186,230,253,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 26, 0, Math.PI * 2); c.fill(); c.restore();
    c.translate(0, bob); c.rotate(a);
    // thân (áo lính) + đai chéo
    const bg = c.createRadialGradient(-3, -3, 1, 0, 0, 13); bg.addColorStop(0, 'rgba(255,255,255,0.95)'); bg.addColorStop(0.5, ranged ? 'rgba(253,230,138,0.75)' : 'rgba(191,219,254,0.75)'); bg.addColorStop(1, ranged ? 'rgba(161,98,7,0.55)' : 'rgba(30,64,175,0.5)');
    c.fillStyle = bg; c.beginPath(); c.arc(0, 0, 12, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-8, -8); c.lineTo(8, 8); c.stroke();
    // mũ lính (shako) nhìn từ trên + chóp
    c.fillStyle = 'rgba(30,41,59,0.85)'; c.beginPath(); c.ellipse(-1, 0, 7, 6.5, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = KYC37.gold; c.beginPath(); c.arc(-1, 0, 2, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#dc2626'; c.beginPath(); c.ellipse(4, 0, 2.6, 1.6, 0, 0, Math.PI * 2); c.fill();
    // vũ khí
    if (ranged) {
        const rc = f.recoil > 0 ? -4 : 0; c.translate(rc, 5);
        c.fillStyle = 'rgba(91,58,30,0.95)'; c.fillRect(4, -2, 12, 4); c.fillStyle = 'rgba(203,213,225,0.95)'; c.fillRect(14, -1.6, 22, 3.2); c.fillStyle = KYC37.gold; c.fillRect(14, -2, 2, 4); c.fillRect(30, -2, 1.5, 4);
        c.strokeStyle = 'rgba(248,250,252,0.9)'; c.lineWidth = 1; c.beginPath(); c.moveTo(36, 0); c.lineTo(40, 0); c.stroke(); // lưỡi lê
    } else {
        const sw = f.slashT > 0 ? (1 - f.slashT / 0.16) * 2.2 - 1.1 : -0.5; c.rotate(sw * (f.seed ? -1 : 1));
        c.fillStyle = KYC37.gold; c.beginPath(); c.ellipse(13, 0, 1.6, 4.5, 0, 0, Math.PI * 2); c.fill();
        const sg = c.createLinearGradient(14, -3, 14, 3); sg.addColorStop(0, 'rgba(255,255,255,0.98)'); sg.addColorStop(1, 'rgba(148,163,184,0.85)'); c.fillStyle = sg;
        c.beginPath(); c.moveTo(14, -1.8); c.quadraticCurveTo(28, -3, 38, -8); c.lineTo(39, -7); c.quadraticCurveTo(29, 0, 14, 1.8); c.closePath(); c.fill();
        c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(186,230,253,0.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(16, 0); c.quadraticCurveTo(28, -2, 38, -7.5); c.stroke(); c.restore();
    }
    c.restore();
    // vạch thời gian tồn tại
    c.save(); c.globalAlpha = 0.85; c.fillStyle = 'rgba(11,12,15,0.6)'; c.fillRect(f.x - 14, f.y - 28, 28, 3); c.fillStyle = ranged ? '#fde68a' : '#bfdbfe'; c.fillRect(f.x - 14, f.y - 28, 28 * Math.max(0, f.t / f.T), 3); c.restore();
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
const KYC37 = { cloth: '#b91c1c', cloth2: '#7f1d1d', clothHi: '#ef4444', gold: '#facc15', gold2: '#a16207', wood: '#5b3a1e', wood2: '#3b2410' };
/** lá cờ đuôi én bay theo gió: gốc (x0,y0) ở cán, kéo dài theo hướng +x cục bộ */
function kyCloth37(c, x0, y0, W, H, now, spd, glow) {
    const N = 14, pts = [];
    for (let i = 0; i <= N; i++) { const u = i / N, wv = Math.sin(now * spd - u * 5.2) * 5 * u + Math.sin(now * spd * 0.6 - u * 3) * 2 * u; pts.push([x0 + W * u - Math.abs(wv) * 0.15, y0 + wv]); }
    const top = pts, bot = pts.map(([x, y], i) => { const u = i / N; return [x, y + H * (1 - 0.08 * u)]; });
    // thân cờ + đuôi én
    c.beginPath(); c.moveTo(top[0][0], top[0][1]);
    top.forEach(q => c.lineTo(q[0], q[1]));
    const tl = top[N], bl = bot[N], mid = [ (tl[0] + bl[0]) / 2 - W * 0.16, (tl[1] + bl[1]) / 2 ];
    c.lineTo(mid[0], mid[1]); c.lineTo(bl[0], bl[1]);
    for (let i = N; i >= 0; i--) c.lineTo(bot[i][0], bot[i][1]);
    c.closePath();
    const g = c.createLinearGradient(x0, y0, x0, y0 + H); g.addColorStop(0, KYC37.clothHi); g.addColorStop(0.45, KYC37.cloth); g.addColorStop(1, KYC37.cloth2);
    c.fillStyle = g; c.fill();
    // nếp gấp: dải sáng/tối theo độ dốc sóng
    c.save(); c.clip();
    for (let i = 1; i < N; i++) { const u = i / N, sl = Math.cos(now * spd - u * 5.2); c.fillStyle = sl > 0 ? `rgba(255,255,255,${0.10 * sl * u})` : `rgba(0,0,0,${-0.18 * sl * u})`; c.fillRect(top[i][0], top[i][1] - 2, W / N + 1, H + 4); }
    // viền kim tuyến + huy hiệu
    c.strokeStyle = KYC37.gold; c.lineWidth = Math.max(1.2, H * 0.07); c.beginPath(); c.moveTo(top[0][0], top[0][1] + H * 0.12); top.forEach((q, i) => i && c.lineTo(q[0], q[1] + H * 0.12)); c.stroke();
    c.beginPath(); c.moveTo(bot[0][0], bot[0][1] - H * 0.12); bot.forEach((q, i) => i && c.lineTo(q[0], q[1] - H * 0.12)); c.stroke();
    c.restore();
    const ei = Math.round(N * 0.38), ex = (top[ei][0] + bot[ei][0]) / 2, ey = (top[ei][1] + bot[ei][1]) / 2, er = H * 0.28;
    c.save(); c.translate(ex, ey);
    if (glow) { c.globalCompositeOperation = 'lighter'; const gg = c.createRadialGradient(0, 0, 0, 0, 0, er * 3); gg.addColorStop(0, 'rgba(250,204,21,0.5)'); gg.addColorStop(1, 'rgba(250,204,21,0)'); c.fillStyle = gg; c.beginPath(); c.arc(0, 0, er * 3, 0, Math.PI * 2); c.fill(); c.globalCompositeOperation = 'source-over'; }
    // huy hiệu chiến kỳ: mặt trời 8 tia + 2 kiếm chéo
    c.fillStyle = '#1c0a0a'; c.beginPath(); c.arc(0, 0, er * 1.05, 0, Math.PI * 2); c.fill();
    c.strokeStyle = KYC37.gold; c.lineWidth = Math.max(0.8, er * 0.16); c.beginPath(); c.arc(0, 0, er * 1.05, 0, Math.PI * 2); c.stroke();
    c.lineWidth = Math.max(0.6, er * 0.12); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; c.beginPath(); c.moveTo(Math.cos(a) * er * 0.45, Math.sin(a) * er * 0.45); c.lineTo(Math.cos(a) * er * 0.85, Math.sin(a) * er * 0.85); c.stroke(); }
    c.strokeStyle = '#f8fafc'; c.lineWidth = Math.max(0.7, er * 0.14); [-1, 1].forEach(sg => { c.beginPath(); c.moveTo(-er * 0.7 * sg, er * 0.7); c.lineTo(er * 0.7 * sg, -er * 0.7); c.stroke(); });
    c.fillStyle = KYC37.gold; c.beginPath(); c.arc(0, 0, er * 0.28, 0, Math.PI * 2); c.fill(); c.restore();
    c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(top[0][0], top[0][1]); top.forEach(q => c.lineTo(q[0], q[1])); c.lineTo(mid[0], mid[1]); c.lineTo(bl[0], bl[1]); for (let i = N; i >= 0; i--) c.lineTo(bot[i][0], bot[i][1]); c.stroke();
}
function kyPole37(c, x1, y1, x2, y2, w) { // cán gỗ có đai đồng
    const g = c.createLinearGradient(x1, y1 - w, x1, y1 + w); g.addColorStop(0, '#8b5a2b'); g.addColorStop(0.5, KYC37.wood); g.addColorStop(1, KYC37.wood2);
    c.strokeStyle = g; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    c.strokeStyle = KYC37.gold; c.lineWidth = w + 1.5; c.lineCap = 'butt'; [0.25, 0.6].forEach(k => { const x = x1 + (x2 - x1) * k, y = y1 + (y2 - y1) * k, dx = (x2 - x1), dy = (y2 - y1), L = Math.hypot(dx, dy) || 1; c.beginPath(); c.moveTo(x - dx / L * 1.5, y - dy / L * 1.5); c.lineTo(x + dx / L * 1.5, y + dy / L * 1.5); c.stroke(); });
}
function kySpearhead37(c, x, y, a, s) { c.save(); c.translate(x, y); c.rotate(a); const g = c.createLinearGradient(0, -s * 0.4, 0, s * 0.4); g.addColorStop(0, '#f8fafc'); g.addColorStop(1, '#94a3b8'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -s * 0.35); c.lineTo(s * 1.4, 0); c.lineTo(0, s * 0.35); c.lineTo(s * 0.2, 0); c.closePath(); c.fill(); c.fillStyle = KYC37.gold; c.fillRect(-s * 0.3, -s * 0.45, s * 0.3, s * 0.9); c.restore(); }
/** cờ cắm đất (nhìn nghiêng): đế đá, cán, đầu thương vàng, lá cờ lớn bay */
function drawBanner37(c, x, y, h, now, big) {
    const W = big ? 54 : 44, H = big ? 32 : 26;
    c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(x + 10, y + 4, 22, 7, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#44403c'; c.beginPath(); c.ellipse(x, y, 12, 5, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#78716c'; c.beginPath(); c.ellipse(x, y - 2, 9, 3.5, 0, 0, Math.PI * 2); c.fill();
    kyPole37(c, x, y - 2, x, y - h, 4);
    kySpearhead37(c, x, y - h, -Math.PI / 2, 7);
    kyCloth37(c, x + 2, y - h + 8, W, H, now, 5, big);
}
ART2.KY = (c, w, r, x0, ch, now, p) => {
    const L = 76, emp = p && p.kyEmp37 && p.kyEmp37.n > 0;
    kyPole37(c, r - 10, 0, r + L, 0, 3.6);
    kySpearhead37(c, r + L, 0, 0, 6);
    c.save(); c.translate(r + L - 8, 2); c.scale(-1, 1); // lá cờ phấp phới ngược chiều cán
    kyCloth37(c, 0, 0, 40 + (ch || 0) * 6, 22, now, 7 + (ch || 0) * 10, emp);
    c.restore();
    if (emp || (ch || 0) > 0.85) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(r + L - 28, 12, 0, r + L - 28, 12, 34); g.addColorStop(0, 'rgba(250,204,21,0.35)'); g.addColorStop(1, 'rgba(250,204,21,0)'); c.fillStyle = g; c.beginPath(); c.arc(r + L - 28, 12, 34, 0, Math.PI * 2); c.fill(); c.restore(); }
    MUZ.KY = r + L + 8;
};
ART2.SABRE = (c, w, r, x0, ch, now, p) => {
    const sum = !!(w && w.kySum);
    // tua đỏ + chuôi da + chắn tay đồng (vòng khuỷu)
    c.strokeStyle = '#dc2626'; c.lineWidth = 2; c.beginPath(); c.moveTo(r - 2, 2); c.quadraticCurveTo(r - 8, 8 + Math.sin(now * 6) * 2, r - 12, 12); c.stroke();
    c.fillStyle = '#3f2a14'; c.fillRect(r - 3, -2.4, 11, 4.8); c.strokeStyle = '#a16207'; c.lineWidth = 0.8; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(r - 2 + i * 2.6, -2.4); c.lineTo(r + i * 2.6, 2.4); c.stroke(); }
    c.strokeStyle = KYC37.gold; c.lineWidth = 2.2; c.beginPath(); c.moveTo(r + 8, -6); c.quadraticCurveTo(r + 2, 0, r + 8, 7); c.quadraticCurveTo(r - 3, 9, r - 4, 3); c.stroke();
    c.fillStyle = KYC37.gold; c.beginPath(); c.ellipse(r + 8.5, 0, 2.2, 6.5, 0, 0, Math.PI * 2); c.fill();
    // lưỡi cong một lưỡi, rãnh máu
    const g = c.createLinearGradient(r + 10, -4, r + 10, 4); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#cbd5e1'); g.addColorStop(1, '#64748b'); c.fillStyle = g;
    c.beginPath(); c.moveTo(r + 10, -2.8); c.quadraticCurveTo(r + 40, -5, r + 62, -12); c.lineTo(r + 64, -11); c.quadraticCurveTo(r + 42, -1, r + 10, 2.8); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(30,41,59,0.45)'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(r + 12, -0.6); c.quadraticCurveTo(r + 38, -2.6, r + 56, -8.4); c.stroke();
    if (sum) { c.save(); c.globalCompositeOperation = 'lighter'; c.shadowColor = '#fde68a'; c.shadowBlur = 12; c.strokeStyle = `rgba(253,230,138,${0.5 + 0.25 * Math.sin(now * 8)})`; c.lineWidth = 2.4; c.beginPath(); c.moveTo(r + 12, -1); c.quadraticCurveTo(r + 40, -4, r + 63, -11.5); c.stroke(); c.restore(); }
    // súng lục kíp lửa ở tay kia
    c.save(); c.translate(-2, 15);
    c.fillStyle = '#5b3a1e'; c.beginPath(); c.moveTo(r - 6, 0); c.quadraticCurveTo(r - 10, 6, r - 6, 9); c.lineTo(r - 1, 9); c.lineTo(r + 2, 2); c.closePath(); c.fill();
    c.fillStyle = '#374151'; c.fillRect(r + 1, -2.2, 20, 4.4); c.fillStyle = '#1f2937'; c.fillRect(r + 19, -2.6, 3, 5.2);
    c.fillStyle = KYC37.gold; c.fillRect(r + 1, -2.6, 3, 5.2); c.fillRect(r + 10, -2.6, 1.6, 5.2);
    c.fillStyle = '#9ca3af'; c.beginPath(); c.moveTo(r + 2, -2.2); c.lineTo(r - 1, -6); c.lineTo(r + 1, -6.5); c.lineTo(r + 4, -2.2); c.fill(); // búa kíp
    if (w && w.gun37 > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(253,230,138,0.9)'; c.beginPath(); c.arc(r + 22, 0, 2, 0, Math.PI * 2); c.fill(); c.restore(); }
    c.restore();
    MUZ.SABRE = r + 64;
};
const _drawW2FxR37 = drawW2Fx;
drawW2Fx = function (now) {
    _drawW2FxR37(now);
    const c = ctx, me = localPlayer(), vp = me ? (me.phase26 || 0) : 0;
    // cờ cắm vẽ sau cùng để nổi trên sàn
    const flags = [];
    W30.forEach(f => {
        if (!f || !KY_KINDS37[f.kind]) return; const o = pOf30(f.owner); if (!o || (o.phase26 || 0) !== vp) return;
        if (f.kind === 'kyFlag') { flags.push(f); return; }
        c.save();
        try {
            const u = f.T ? 1 - f.t / f.T : 0;
            switch (f.kind) {
                case 'kyWarn': {
                    const R = f.R, k = Math.min(1, u * 1.15), x = o.x, y = o.y;
                    const g = c.createRadialGradient(x, y, 105, x, y, R); g.addColorStop(0, 'rgba(220,38,38,0.05)'); g.addColorStop(1, `rgba(220,38,38,${0.18 + 0.2 * k})`);
                    c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, Math.PI * 2); c.arc(x, y, 105, 0, Math.PI * 2, true); c.fill();
                    c.strokeStyle = 'rgba(254,202,202,0.45)'; c.lineWidth = 1.5; c.setLineDash([4, 6]); c.beginPath(); c.arc(x, y, 105, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
                    c.strokeStyle = 'rgba(127,29,29,0.9)'; c.lineWidth = 6; c.beginPath(); c.arc(x, y, R, 0, Math.PI * 2); c.stroke();
                    c.strokeStyle = KYC37.gold; c.lineWidth = 3; c.shadowColor = '#facc15'; c.shadowBlur = 10; c.beginPath(); c.arc(x, y, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); c.stroke(); c.shadowBlur = 0;
                    c.translate(x, y); c.rotate(now * 2); c.fillStyle = `rgba(254,226,226,${0.35 + 0.4 * k})`;
                    for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(R - 13, -4); c.lineTo(R - 5, 0); c.lineTo(R - 13, 4); c.closePath(); c.fill(); }
                    break;
                }
                case 'kySpin': {
                    const R = f.R, inner = f.inner || R * 0.55, sweep = Math.PI * 2 * Math.min(1, u * 1.6), a0 = -Math.PI / 2 + u * 2, fade = 1 - Math.max(0, (u - 0.55) / 0.45);
                    c.translate(o.x, o.y); c.globalCompositeOperation = 'lighter';
                    for (let k = 0; k < 4; k++) { // vệt cờ quét nhiều lớp
                        const s0 = a0 + sweep - k * 0.35, s1 = Math.max(a0, s0 - 1.1);
                        const g = c.createRadialGradient(0, 0, inner, 0, 0, R); g.addColorStop(0, 'rgba(127,29,29,0)'); g.addColorStop(0.7, `rgba(220,38,38,${0.35 * fade / (k + 1)})`); g.addColorStop(1, `rgba(250,204,21,${0.55 * fade / (k + 1)})`);
                        c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, s1, s0); c.arc(0, 0, inner, s0, s1, true); c.closePath(); c.fill();
                    }
                    c.strokeStyle = `rgba(253,230,138,${0.9 * fade})`; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, R, a0 + sweep - 1.4, a0 + sweep); c.stroke();
                    c.globalCompositeOperation = 'source-over';
                    c.rotate(a0 + sweep); c.globalAlpha = fade; kyPole37(c, 0, 0, R, 0, 3.5); c.save(); c.translate(R - 8, 3); c.rotate(Math.PI / 2); kyCloth37(c, 0, 0, 34, 20, now, 14, true); c.restore();
                    break;
                }
                case 'kySlash': {
                    if (f.sab) { // SABRE: vệt trăng khuyết mảnh, lõi trắng, viền thép/vàng, tia lấp lánh ở mũi
                        c.translate(f.x, f.y); c.globalCompositeOperation = 'lighter';
                        const s = f.sw || 1, prog = Math.min(1, u * 4.5), a0 = f.a - f.half * s, a1 = a0 + 2 * f.half * s * prog, lo = Math.min(a0, a1), hi = Math.max(a0, a1), R = f.R, fade = 1 - u, col = f.sum ? '253,230,138' : '186,230,253';
                        const fadeE = Math.pow(fade, 0.6); c.shadowColor = `rgb(${col})`; c.shadowBlur = 14; for (let k = 0; k < 3; k++) { const rr = R * (1 - k * 0.08); c.strokeStyle = `rgba(${col},${(0.9 - k * 0.25) * fadeE})`; c.lineWidth = (9 - k * 2.5) * fadeE + 1.5; c.beginPath(); c.arc(0, 0, rr, lo, hi); c.stroke(); } c.shadowBlur = 0;
                        c.strokeStyle = `rgba(255,255,255,${Math.pow(fade, 0.5)})`; c.lineWidth = 2.4; c.beginPath(); c.arc(0, 0, R, lo, hi); c.stroke();
                        const g2 = c.createRadialGradient(0, 0, R * 0.72, 0, 0, R); g2.addColorStop(0, `rgba(${col},0)`); g2.addColorStop(1, `rgba(${col},${0.55 * fade})`); c.fillStyle = g2; c.beginPath(); c.arc(0, 0, R, lo, hi); c.arc(0, 0, R * 0.72, hi, lo, true); c.closePath(); c.fill();
                        const tip = s > 0 ? hi : lo, tx = Math.cos(tip) * R, ty = Math.sin(tip) * R, gl = 7 * fade + 2; c.fillStyle = `rgba(255,255,255,${fade})`; c.beginPath(); c.moveTo(tx - gl, ty); c.lineTo(tx, ty - 1.5); c.lineTo(tx + gl, ty); c.lineTo(tx, ty + 1.5); c.closePath(); c.fill(); c.beginPath(); c.moveTo(tx, ty - gl); c.lineTo(tx + 1.5, ty); c.lineTo(tx, ty + gl); c.lineTo(tx - 1.5, ty); c.closePath(); c.fill();
                        for (let k = 0; k < 5; k++) { const aa = lo + (hi - lo) * ((k * 0.37 + u) % 1), rr = R * (0.85 + 0.1 * Math.sin(k * 3)); c.fillStyle = `rgba(${col},${0.8 * fade})`; c.beginPath(); c.arc(Math.cos(aa) * rr, Math.sin(aa) * rr, 1.4, 0, Math.PI * 2); c.fill(); }
                        break;
                    }
                    c.translate(f.x, f.y); c.globalCompositeOperation = 'lighter'; const s = f.sw || 1, a0 = f.a - f.half * s, a1 = a0 + 2 * f.half * s * Math.min(1, u * 2.5), R = f.R, lo = Math.min(a0, a1), hi = Math.max(a0, a1), fade = 1 - u;
                    const sab = !!f.sab, rim = sab ? (f.sum ? '253,230,138' : '241,245,249') : '250,204,21', body = sab ? (f.sum ? '250,204,21' : '148,163,184') : '220,38,38';
                    const g = c.createRadialGradient(0, 0, R * 0.5, 0, 0, R); g.addColorStop(0, `rgba(${body},0)`); g.addColorStop(0.8, `rgba(${body},${0.55 * fade})`); g.addColorStop(1, `rgba(${rim},${0.85 * fade})`);
                    c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, lo, hi); c.arc(0, 0, R * 0.58, hi, lo, true); c.closePath(); c.fill();
                    c.strokeStyle = `rgba(255,255,255,${0.9 * fade})`; c.lineWidth = sab ? 1.6 : 2.4; c.beginPath(); c.arc(0, 0, R, lo, hi); c.stroke();
                    if (!sab) { const ae = s > 0 ? hi : lo; c.globalCompositeOperation = 'source-over'; c.globalAlpha = fade; c.rotate(ae); c.fillStyle = KYC37.cloth; c.beginPath(); c.moveTo(R * 0.7, 0); c.lineTo(R * 0.95, -s * 12); c.lineTo(R, 0); c.closePath(); c.fill(); }
                    break;
                }
                case 'kyThrust': {
                    c.translate(f.x, f.y); c.rotate(f.a); const L = f.L * Math.min(1, u * 3.5), fade = 1 - u, Wd = f.big ? 16 : 9;
                    c.globalCompositeOperation = 'lighter';
                    const g = c.createLinearGradient(20, 0, L, 0); g.addColorStop(0, 'rgba(220,38,38,0)'); g.addColorStop(0.7, `rgba(220,38,38,${0.6 * fade})`); g.addColorStop(1, `rgba(253,230,138,${0.95 * fade})`);
                    c.fillStyle = g; c.beginPath(); c.moveTo(20, -Wd); c.lineTo(L, 0); c.lineTo(20, Wd); c.closePath(); c.fill();
                    c.strokeStyle = `rgba(255,255,255,${fade})`; c.lineWidth = 1.5; c.beginPath(); c.moveTo(24, 0); c.lineTo(L, 0); c.stroke();
                    c.globalCompositeOperation = 'source-over'; c.globalAlpha = fade; kySpearhead37(c, L - 6, 0, 0, f.big ? 9 : 6);
                    break;
                }
                case 'kyThrow': { // cờ bay như phóng giáo: mũi thương trước, lá cờ phấp phới phía sau
                    if (f.trail && f.trail.length > 3) { c.save(); c.globalCompositeOperation = 'lighter'; for (let q = 2; q < f.trail.length; q += 2) { const k = q / f.trail.length; c.strokeStyle = `rgba(252,165,165,${0.45 * k})`; c.lineWidth = 6 * k; c.beginPath(); c.moveTo(f.trail[q - 2], f.trail[q - 1]); c.lineTo(f.trail[q], f.trail[q + 1]); c.stroke(); } c.restore(); }
                    c.translate(f.x, f.y); c.rotate(f.a);
                    c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(-70, 0, 30, 0); g.addColorStop(0, 'rgba(250,204,21,0)'); g.addColorStop(1, 'rgba(254,240,138,0.55)'); c.fillStyle = g; c.beginPath(); c.ellipse(-20, 0, 54, 8, 0, 0, Math.PI * 2); c.fill(); c.restore();
                    kyPole37(c, -54, 0, 22, 0, 3.6); kySpearhead37(c, 22, 0, 0, 7);
                    c.save(); c.translate(14, 2); c.scale(-1, 1); kyCloth37(c, 0, 0, 38, 20, now, 22, true); c.restore();
                    break;
                }
                case 'kyBack': { c.globalAlpha = 1 - u * 0.6; const x = f.x + (o.x - f.x) * u, y = f.y + (o.y - f.y) * u - Math.sin(u * Math.PI) * 60; c.translate(x, y); c.rotate(u * 10); kyPole37(c, -24, 0, 24, 0, 3); kySpearhead37(c, 24, 0, 0, 5); c.save(); c.translate(-8, 2); kyCloth37(c, 0, 0, 26, 15, now, 16, false); c.restore(); break; }
                case 'kyBurst': { // bùng sáng lúc cắm cờ
                    c.translate(f.x, f.y); c.globalCompositeOperation = 'lighter'; const fade = 1 - u;
                    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + 0.2, L = 40 + u * 170 * (0.7 + 0.3 * ((i * 7) % 3)); c.strokeStyle = `rgba(250,204,21,${0.7 * fade})`; c.lineWidth = 3 * fade + 0.5; c.beginPath(); c.moveTo(Math.cos(a) * 20, Math.sin(a) * 20 * 0.6); c.lineTo(Math.cos(a) * L, Math.sin(a) * L * 0.6); c.stroke(); }
                    c.strokeStyle = `rgba(254,202,202,${fade})`; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 0, 30 + u * 200, (30 + u * 200) * 0.6, 0, 0, Math.PI * 2); c.stroke();
                    break;
                }
                case 'kyShell': {
                    if (f.delay > 0) {
                        const k = 1 - Math.min(1, f.delay / 0.9), R = 85;
                        c.strokeStyle = `rgba(253,230,138,${0.45 + 0.4 * Math.sin(now * 20)})`; c.lineWidth = 2; c.beginPath(); c.arc(f.x, f.y, R, 0, Math.PI * 2); c.stroke();
                        c.fillStyle = `rgba(220,38,38,${0.08 + 0.12 * k})`; c.beginPath(); c.arc(f.x, f.y, R * k, 0, Math.PI * 2); c.fill();
                        c.strokeStyle = '#fde68a'; c.lineWidth = 1.5; [0, 1, 2, 3].forEach(i => { const a = i * Math.PI / 2 + now; c.beginPath(); c.moveTo(f.x + Math.cos(a) * (R - 12), f.y + Math.sin(a) * (R - 12)); c.lineTo(f.x + Math.cos(a) * (R + 8), f.y + Math.sin(a) * (R + 8)); c.stroke(); });
                        const hy = f.y - 380 * (1 - k); c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(f.x, f.y, 6 + 6 * k, 3 + 3 * k, 0, 0, Math.PI * 2); c.fill();
                        c.save(); c.globalCompositeOperation = 'lighter'; const tg = c.createLinearGradient(f.x, hy - 90, f.x, hy); tg.addColorStop(0, 'rgba(203,213,225,0)'); tg.addColorStop(1, 'rgba(253,186,116,0.6)'); c.strokeStyle = tg; c.lineWidth = 5; c.beginPath(); c.moveTo(f.x, hy - 90); c.lineTo(f.x, hy - 6); c.stroke(); c.restore();
                        c.fillStyle = '#1f2937'; c.beginPath(); c.ellipse(f.x, hy, 5.5, 9, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = KYC37.gold; c.fillRect(f.x - 5, hy - 3, 10, 2.5);
                    }
                    break;
                }
                case 'kySpirit': case 'kySpiritR': c.restore(); c.save(); drawSoldier37(c, f, now); break;
                case 'sabFlash': { // chớp nòng súng lục: sao lửa + khói
                    const ox = f.at ? f.x : o.x, oy = f.at ? f.y : o.y, d0 = f.at ? 22 : o.radius + 30, fade = 1 - u;
                    c.translate(ox, oy); c.rotate(f.a); c.globalCompositeOperation = 'lighter';
                    const g = c.createRadialGradient(d0, 0, 0, d0, 0, 30); g.addColorStop(0, `rgba(255,251,235,${fade})`); g.addColorStop(0.35, `rgba(253,186,116,${0.85 * fade})`); g.addColorStop(1, 'rgba(234,88,12,0)'); c.fillStyle = g; c.beginPath(); c.arc(d0, 0, 30, 0, Math.PI * 2); c.fill();
                    c.fillStyle = `rgba(255,247,237,${fade})`; c.beginPath(); for (let k = 0; k < 8; k++) { const aa = k * Math.PI / 4, r = k % 2 ? 4 : (k === 0 ? 26 : 12) * (1 - u * 0.5); c.lineTo(d0 + Math.cos(aa) * r, Math.sin(aa) * r); } c.closePath(); c.fill();
                    c.globalCompositeOperation = 'source-over'; for (let k = 0; k < 3; k++) { c.fillStyle = `rgba(203,213,225,${0.35 * fade})`; c.beginPath(); c.arc(d0 + 8 + u * (30 + k * 14), (k - 1) * 6 * u, 5 + u * 10, 0, Math.PI * 2); c.fill(); }
                    break; }
            }
        } catch (e) { /* bỏ qua */ }
        c.restore();
    });
    // vùng cờ cắm: ấn trận dưới đất + tia lửa vàng bay lên + cờ lớn
    flags.forEach(f => {
        c.save();
        try {
            const a = Math.min(1, f.t / 0.5, (f.T - f.t) / 0.25), R = f.R;
            c.globalAlpha = a;
            const g = c.createRadialGradient(f.x, f.y, R * 0.2, f.x, f.y, R); g.addColorStop(0, 'rgba(250,204,21,0.10)'); g.addColorStop(0.75, 'rgba(220,38,38,0.07)'); g.addColorStop(1, 'rgba(220,38,38,0.18)');
            c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y, R, 0, Math.PI * 2); c.fill();
            c.strokeStyle = 'rgba(250,204,21,0.55)'; c.lineWidth = 2; c.beginPath(); c.arc(f.x, f.y, R, 0, Math.PI * 2); c.stroke();
            c.strokeStyle = 'rgba(220,38,38,0.45)'; c.lineWidth = 1; c.beginPath(); c.arc(f.x, f.y, R - 8, 0, Math.PI * 2); c.stroke();
            c.save(); c.translate(f.x, f.y); c.rotate(now * 0.25); c.strokeStyle = 'rgba(250,204,21,0.35)'; c.lineWidth = 2;
            for (let i = 0; i < 24; i++) { c.rotate(Math.PI / 12); c.beginPath(); c.moveTo(R - 20, 0); c.lineTo(R - (i % 2 ? 12 : 26), 0); c.stroke(); }
            c.rotate(-now * 0.5); c.strokeStyle = 'rgba(250,204,21,0.25)'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, R * 0.42, 0, Math.PI * 2); c.stroke(); c.fillStyle = 'rgba(250,204,21,0.35)'; for (let i = 0; i < 8; i++) { const ang = i / 8 * Math.PI * 2, x = Math.cos(ang) * R * 0.42, y = Math.sin(ang) * R * 0.42; c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x + 4, y); c.lineTo(x, y + 6); c.lineTo(x - 4, y); c.closePath(); c.fill(); }
            c.restore();
            c.globalCompositeOperation = 'lighter';
            for (let i = 0; i < 18; i++) { const sd = i * 12.9898, ph = (now * (0.35 + (i % 5) * 0.08) + (sd % 1)) % 1, rr = R * (0.15 + ((i * 37) % 80) / 100), aa = sd; c.fillStyle = `rgba(250,204,21,${0.7 * (1 - ph) * a})`; c.beginPath(); c.arc(f.x + Math.cos(aa) * rr, f.y + Math.sin(aa) * rr - ph * 60, 1.8, 0, Math.PI * 2); c.fill(); }
            c.globalCompositeOperation = 'source-over';
            drawBanner37(c, f.x, f.y, f.big ? 84 : 70, now, f.big);
            c.font = '700 10px ' + FONT; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,0.6)'; const txt = `⚑ ${Math.ceil(f.t)}s · +${Math.round((KY37.flagDmg - 1) * 100)}% ST · +${Math.round((KY37.flagSpd - 1) * 100)}% TỐC`; c.strokeText(txt, f.x, f.y + 20); c.fillStyle = '#fde68a'; c.fillText(txt, f.x, f.y + 20);
        } catch (e) { /* bỏ qua */ }
        c.restore();
    });
    // hào quang cờ đang cầm (mảnh, không rối)
    players.forEach(p => { if (!p || p.hp <= 0 || !isFinite(p.x) || (p.phase26 || 0) !== vp || !isKy37(getCurrentWeapon(p))) return; c.save(); c.strokeStyle = 'rgba(250,204,21,0.18)'; c.lineWidth = 1.5; c.beginPath(); c.arc(p.x, p.y, KY37.carryR, 0, Math.PI * 2); c.stroke(); c.restore(); });
};
// Sabre mới tạo: súng lục nạp sẵn 1 viên
const _makeWeaponR37 = makeWeapon;
makeWeapon = function (id, p) { const w = _makeWeaponR37(id, p); if (w && w.id === 'SABRE' && w.gun37 === undefined) w.gun37 = 1; return w; };
// đạn súng lục / lính xạ: vệt lửa vàng thuôn + quầng sáng; trúng thì tóe tia lửa
const _drawSpecialBulletR37 = drawSpecialBullet;
drawSpecialBullet = function (b, now) {
    if (!b || !(b.sab37 || b.kySpirit37)) return _drawSpecialBulletR37(b, now);
    const c = ctx, big = b.sab37 === 2, L = b.sab37 ? (big ? 46 : 36) : 22, Wd = b.sab37 ? (big ? 3.4 : 2.8) : 2;
    c.save(); c.translate(b.x, b.y); c.rotate(b.angle); c.globalCompositeOperation = 'lighter';
    const g = c.createLinearGradient(-L, 0, 4, 0); g.addColorStop(0, 'rgba(234,88,12,0)'); g.addColorStop(0.7, 'rgba(253,186,116,0.7)'); g.addColorStop(1, 'rgba(255,251,235,1)');
    c.fillStyle = g; c.beginPath(); c.moveTo(-L, 0); c.lineTo(0, -Wd); c.lineTo(5, 0); c.lineTo(0, Wd); c.closePath(); c.fill();
    const h = c.createRadialGradient(2, 0, 0, 2, 0, big ? 14 : 9); h.addColorStop(0, 'rgba(255,251,235,0.9)'); h.addColorStop(1, 'rgba(253,186,116,0)'); c.fillStyle = h; c.beginPath(); c.arc(2, 0, big ? 14 : 9, 0, Math.PI * 2); c.fill();
    c.restore(); return true;
};
const _dealDamageFxR37 = dealDamage;
dealDamage = function (target, dmg, attackerId, opts = {}) {
    const b = opts && opts.bullet; if (b && (b.sab37 || b.kySpirit37) && target && isFinite(target.x)) { spark(target.x, target.y, '#fde68a', b.sab37 ? 10 : 5, 260, 0.3, 2.2); if (b.sab37) ring(target.x, target.y, 6, b.sab37 === 2 ? 40 : 28, '#fdba74', 0.25, 3); }
    return _dealDamageFxR37(target, dmg, attackerId, opts);
};
