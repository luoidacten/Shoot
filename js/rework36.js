/** ==================== rework36: THẺ ĐỘC QUYỀN THỢ SĂN XẠ KÍCH — CHUẨN XÁC · KẾT LIỄU ====================
 * Túi 1 SÚNG SĂN XẠ KÍCH (HUNTRIFLE): chạm = bắn hông (lên đạn từng phát); giữ đầy = PHÁT CHUẨN XÁC (×1.5, đạn rất nhanh, xa).
 * Túi 2 DAO SĂN (HUNTKNIFE): đâm nhanh; đâm kẻ có Dấu Săn ×2 (tiêu 1 dấu); giữ thả = VỒ MỒI (lao tới đâm).
 * DẤU SĂN: mỗi phát súng trúng +1 (tối đa 3, giữ 8s, hiện trên đầu địch). KẾT LIỄU: Phát Chuẩn Xác trúng kẻ đủ 3 dấu
 * HOẶC còn dưới 25% máu → chết ngay; Vồ Mồi trúng kẻ dưới 25% máu cũng kết liễu.
 * Bậc Thầy LĂN NÉ + BẪY KẸP · Trang Bị Phụ CHIM ƯNG TRINH SÁT · KTC PHÁT BẮN ĐỊNH MỆNH · nút phụ 🎯 (phím 4) NÍN THỞ.
 */
const HM36 = { MAXM: 3, MARKT: 8, EXEC: 0.25 };
WEAPONS.HUNTRIFLE = { id: 'HUNTRIFLE', name: 'Súng Săn Xạ Kích', icon: '🎯', type: 'GUN', mode: 'charge', chargeTime: 1.0, narrow: [0.4, 0], aim: 'line', color: '#a3e635', damage: 40, fireRate: 38, speed: 36, spread: 0.12, range: 1300, magSize: 5, mag: 5, reserve: 25, reloadTime: 1.6, moveScale: 0.9, width: 5, len: 40, tier: 5, knock: 260,
    desc: 'Súng săn độc quyền của THỢ SĂN XẠ KÍCH. Chạm: bắn hông 40 (lên đạn từng phát). Giữ đầy: PHÁT CHUẨN XÁC 80 ×1.5, đạn rất nhanh. Mỗi phát trúng gắn 1 DẤU SĂN (tối đa 3). Phát Chuẩn Xác trúng kẻ đủ 3 dấu hoặc dưới 25% máu → KẾT LIỄU.' };
WEAPONS.HUNTKNIFE = { id: 'HUNTKNIFE', name: 'Dao Săn', icon: '🔪', type: 'MELEE', mode: 'charge', chargeTime: 0.6, aim: 'arc', color: '#d6d3d1', damage: 30, fireRate: 16, range: 75, durability: 999, maxDurability: 999, moveScale: 1.08, width: 4, len: 26, tier: 4,
    desc: 'Dao săn: đâm nhanh 30; đâm kẻ có Dấu Săn ×2 (tiêu 1 dấu). Giữ rồi thả: VỒ MỒI — lao 180 đâm 45, kẻ dưới 25% máu bị KẾT LIỄU.' };
const isHunter36 = p => !!(p && p.build && p.build.includes('hunterCard'));
const marks36 = (h, e) => (e && e.hm36 && e.hm36.by === h.id && e.hm36.until > world.time) ? e.hm36.n : 0;
function addMark36(h, e, n) { if (!e || e.hp <= 0) return; const k = Math.min(HM36.MAXM, marks36(h, e) + (n || 1)); e.hm36 = { by: h.id, n: k, until: world.time + HM36.MARKT }; spotFor(e, h.id, 1.5); if (k >= HM36.MAXM) floatText(e.x, e.y - 52, '🎯 ĐỦ 3 DẤU SĂN', '#a3e635', 12); }
function execute36(h, e, why) {
    if (!e || e.hp <= 0 || !h) return false;
    W30.push({ kind: 'exec36', owner: h.id, x: e.x, y: e.y, t: 0.9, T: 0.9 });
    e.hm36 = null; dealDamage(e, e.hp + 99999, h.id, { raw: true, knock: 300, angle: Math.atan2(e.y - h.y, e.x - h.x) });
    floatText(e.x, e.y - 60, `☠ KẾT LIỄU${why ? ' · ' + why : ''}`, '#f87171', 18); flash('#fee2e2', 0.18); addShake(10); hitStop(0.12); AudioSys.playAt('sniper', e.x, e.y, 0.8);
    return true;
}
const canExec36 = (h, e) => !!e && e.hp > 0 && (marks36(h, e) >= HM36.MAXM || e.hp < e.maxHp * HM36.EXEC);

/* ---------- Súng Săn ---------- */
function hrFire36(p, w, ang, charge) {
    if (w.reloading || w.mag <= 0) { if (!w.reloading) startReload(p, w); return; }
    const full = charge >= 0.9 || (p.breath36 || 0) > world.time && charge >= 0.3, m = attackMult(p, w), m0 = muzzle(p, w, ang);
    p.cooldown = (full ? 34 : 38) * p.fireRateMult; p.lastFireT = world.time; p.angle = ang; onAttack(p); p.stats.shots++; if (inBush(p.x, p.y)) p.st.exposed = 1.6;
    const a = ang + (full ? 0 : (Math.random() - 0.5) * w.spread);
    const b = spawnBullet(p, m0.x, m0.y, a, full ? { speed: 52, damage: 80 * 1.5 * m, range: 1400, size: 3.4, color: '#ecfccb', trail: 46, knock: 320 } : { speed: 36, damage: 40 * m, range: 900, size: 2.8, color: '#d9f99d', trail: 28, knock: 160 });
    if (b) { b.hm36 = full ? 2 : 1; b.wid = 'HUNTRIFLE'; }
    if (!world.infiniteAmmo) w.mag--; if (w.mag <= 0) startReload(p, w);
    W30.push({ kind: 'bolt36', owner: p.id, t: 0.5, T: 0.5 }); // lên đạn
    addShake(full ? 5 : 2); AudioSys.playAt(full ? 'sniper' : 'pistol', p.x, p.y, full ? 0.8 : 0.45);
    if (full) { beams.push({ x1: m0.x, y1: m0.y, x2: m0.x + Math.cos(a) * 120, y2: m0.y + Math.sin(a) * 120, life: 0.12, maxLife: 0.12, color: '#ecfccb' }); p.kx -= Math.cos(a) * 160; p.ky -= Math.sin(a) * 160; }
}
// đạn súng săn trúng: Dấu Săn + kết liễu
const _dealDamageR36 = dealDamage;
dealDamage = function (target, dmg, attackerId, opts = {}) {
    const b = opts && opts.bullet, h = b && b.hm36 && players.find(q => q.id === attackerId);
    if (h && target && target !== h && target.hp > 0) {
        if (b.hm36 === 2 && canExec36(h, target)) { execute36(h, target, marks36(h, target) >= HM36.MAXM ? 'CHUẨN XÁC' : 'DƯỚI 25%'); return; }
        const r = _dealDamageR36(target, dmg, attackerId, opts);
        if (target.hp > 0) addMark36(h, target, (h.breath36 || 0) > world.time ? 2 : 1);
        if (b.hm36 === 2) floatText(target.x, target.y - 40, '🎯 CHUẨN XÁC', '#ecfccb', 12);
        return r;
    }
    return _dealDamageR36(target, dmg, attackerId, opts);
};
/* ---------- Dao Săn ---------- */
function hkFire36(p, w, ang, charge) {
    const m = attackMult(p, w) * (p.meleeMult || 1);
    if (charge >= 0.9) { // VỒ MỒI
        meleeBook(p, w, ang, 30); const x0 = p.x, y0 = p.y;
        const prey = enemiesOf(p).filter(e => ok30(e) && dist(e.x, e.y, p.x, p.y) < 260 && Math.abs(angleDiff(Math.atan2(e.y - p.y, e.x - p.x), ang)) < 0.6).sort((u, v) => dist(u.x, u.y, p.x, p.y) - dist(v.x, v.y, p.x, p.y))[0];
        if (prey) ang = Math.atan2(prey.y - p.y, prey.x - p.x);
        const LD = prey ? Math.max(0, dist(prey.x, prey.y, p.x, p.y) - (prey.radius || 18) - (p.radius || 18) - 6) : 180;
        slide23(p, ang, LD, 0.16, 6); afterImages(p, x0, y0, x0 + Math.cos(ang) * LD, y0 + Math.sin(ang) * LD, 3, '#a3e635');
        p.shotQueue.push({ t: 0.16, fn: () => {
            if (p.hp <= 0) return;
            const hit = arcFoes(p, ang, 95, 0.8);
            hit.forEach(e => { if (e.hp < e.maxHp * HM36.EXEC) { execute36(p, e, 'VỒ MỒI'); return; } dealDamage(e, 45 * m * (marks36(p, e) ? 2 : 1), p.id, { melee: true, knock: 220, angle: ang }); if (marks36(p, e)) { e.hm36.n--; floatText(e.x, e.y - 40, '🔪 ĐÂM DẤU SĂN ×2', '#d9f99d', 12); } });
            W30.push({ kind: 'stab36', owner: p.id, x: p.x, y: p.y, a: ang, L: 110, t: 0.22, T: 0.22, big: 1 }); AudioSys.playAt('swing', p.x, p.y, 0.6); if (hit.length) hitStop(0.06);
        } });
        floatText(p.x, p.y - 46, '🐆 VỒ MỒI', '#d9f99d', 13); return;
    }
    meleeBook(p, w, ang, 16);
    const hit = arcFoes(p, ang, 80, 0.6);
    hit.forEach(e => { const mk = marks36(p, e); dealDamage(e, 30 * m * (mk ? 2 : 1), p.id, { melee: true, knock: 90, angle: ang }); if (mk) { e.hm36.n--; spark(e.x, e.y, '#a3e635', 6, 200, 0.3, 2); } });
    W30.push({ kind: 'stab36', owner: p.id, x: p.x, y: p.y, a: ang, L: 80, t: 0.16, T: 0.16 });
    AudioSys.playAt('swing', p.x, p.y, 0.35); if (hit.length) hitStop(0.03);
}

/* ---------- thẻ độc quyền ---------- */
EXCL27.hunter = { adv: 'hunterAdv', icon: '🎯', name: 'Thợ Săn Xạ Kích', weps: ['HUNTRIFLE', 'HUNTKNIFE'], ok: w => !!w && (w.id === 'HUNTRIFLE' || w.id === 'HUNTKNIFE'),
    desc: 'Chỉ xuất hiện ở LẦN CHỌN ĐẦU TIÊN. Túi 1: SÚNG SĂN XẠ KÍCH (chạm bắn hông, giữ đầy = PHÁT CHUẨN XÁC ×1.5). Túi 2: DAO SĂN (đâm kẻ có dấu ×2, giữ thả VỒ MỒI). Không gãy, không ném. Nội tại CHUẨN XÁC · KẾT LIỄU: mỗi phát súng trúng gắn DẤU SĂN (tối đa 3, lộ vị trí); Phát Chuẩn Xác trúng kẻ đủ 3 dấu hoặc dưới 25% máu → KẾT LIỄU. Bậc Thầy LĂN NÉ + BẪY KẸP · Trang Bị Phụ CHIM ƯNG TRINH SÁT (soi + gắn dấu) · Kỹ Thuật Cao PHÁT BẮN ĐỊNH MỆNH (khoá mục tiêu, xuyên tường, kết liễu dưới 35%) · Nút 🎯 (phím 4) NÍN THỞ: 4 giây ngắm gần như tức thì, mỗi phát gắn 2 dấu. +100 máu.' };
EXCL_IDS27.push('hunter'); ALL_EXCL27.push('hunterCard'); EXCL_IDS29.add('hunterCard');
defP('hunterCard', '🎯', 'Thợ Săn Xạ Kích', EXCL27.hunter.desc, () => {}); CARDS.hunterCard.masterOnly = true;
ADVANTAGES.hunterAdv = { icon: '🎯', name: 'Thợ Săn Xạ Kích', desc: EXCL27.hunter.desc, exclusive: true };
const _exclArmR36 = exclArm27;
exclArm27 = function (p) {
    const r = _exclArmR36(p);
    if (isHunter36(p)) { const inv = p.inventory || []; if (!(inv.length === 2 && inv[0] && inv[0].id === 'HUNTRIFLE' && inv[1] && inv[1].id === 'HUNTKNIFE')) { p.inventory = [_makeWeaponX27('HUNTRIFLE', p), _makeWeaponX27('HUNTKNIFE', p)]; p.weaponIdx = 0; } }
    return r;
};
// lần chọn đầu: đôi khi thay thẻ độc quyền được bốc bằng Thợ Săn (để 7 thẻ độc quyền có cơ hội như nhau)
const _cardsForPickR36 = cardsForPick;
cardsForPick = function (p, kind, n) {
    const out = _cardsForPickR36(p, kind, n);
    if (kind === 'build' && Array.isArray(out)) { const i = out.findIndex(id => ['khaiCard', 'chaosCard', 'ninjaCard'].includes(id)); if (i >= 0 && Math.random() < 0.25) out[i] = 'hunterCard'; }
    return out;
};

/* ---------- kỹ năng riêng ---------- */
function hunterRoll36(p) { // Bậc Thầy: LĂN NÉ + BẪY KẸP
    const P = aimPt30(p, 220, 120), x0 = p.x, y0 = p.y;
    if (!pointInObstacle(x0, y0, 8)) W30.push({ kind: 'trap36', owner: p.id, x: x0, y: y0, t: 12, T: 12, arm: 0.35, sk: true });
    slide23(p, P.a, 220, 0.22, 4); p.st.invuln = Math.max(p.st.invuln || 0, 0.25);
    const w = p.inventory.find(q => q && q.id === 'HUNTRIFLE'); if (w && w.magSize && w.mag < w.magSize) { w.mag = Math.min(w.magSize, w.mag + 1); w.reloading = false; }
    skillTxt30(p, '🪤', 'LĂN NÉ · BẪY KẸP', '#d9f99d'); AudioSys.playAt('whoosh', p.x, p.y, 0.5);
}
function hunterHawk36(p) { // Trang Bị Phụ: CHIM ƯNG TRINH SÁT
    const P = aimPt30(p, 520, 120);
    for (let i = W30.length - 1; i >= 0; i--) { const f = W30[i]; if (f && f.kind === 'hawk36' && f.owner === p.id) W30.splice(i, 1); }
    W30.push({ kind: 'hawk36', owner: p.id, x: p.x, y: p.y, cx: P.x, cy: P.y, R: 340, t: 7, T: 7, tick: 0.3, ang: 0, sk: true });
    skillTxt30(p, '🦅', 'CHIM ƯNG TRINH SÁT', '#fde68a'); AudioSys.playAt('whoosh', p.x, p.y, 0.4);
}
function hunterUlt36(p) { // KTC: PHÁT BẮN ĐỊNH MỆNH
    const a0 = aimDir(p);
    const e = enemiesOf(p).filter(q => ok30(q) && dist(q.x, q.y, p.x, p.y) < 1800 && Math.abs(angleDiff(Math.atan2(q.y - p.y, q.x - p.x), a0)) < 0.35).sort((u, v) => Math.abs(angleDiff(Math.atan2(u.y - p.y, u.x - p.x), a0)) - Math.abs(angleDiff(Math.atan2(v.y - p.y, v.x - p.x), a0)))[0]
        || enemiesOf(p).filter(q => ok30(q) && dist(q.x, q.y, p.x, p.y) < 900).sort((u, v) => dist(u.x, u.y, p.x, p.y) - dist(v.x, v.y, p.x, p.y))[0];
    W30.push({ kind: 'fate36', owner: p.id, eid: e ? e.id : null, a: a0, t: 1.2, T: 1.2, fired: false, sk: true });
    p.st.root = Math.max(p.st.root || 0, 1.2); if (e) spotFor(e, p.id, 2);
    skillTxt30(p, '🎯', e ? `PHÁT BẮN ĐỊNH MỆNH → ${pName24(e)}` : 'PHÁT BẮN ĐỊNH MỆNH', '#fecaca'); AudioSys.playAt('select', p.x, p.y, 0.6);
}
function hunterBreath36(p) { // nút phụ: NÍN THỞ
    if ((p.ex30Cd || 0) > 0) { if (!p.isBot) floatText(p.x, p.y - 34, `🎯 ${Math.ceil(p.ex30Cd)}s`, '#94a3b8', 12); return; }
    p.ex30Cd = 14; p.breath36 = world.time + 4;
    floatText(p.x, p.y - 50, '🫁 NÍN THỞ · 4 giây', '#ecfccb', 14); W30.push({ kind: 'ripple31', owner: p.id, x: p.x, y: p.y, t: 0.6, T: 0.6 }); AudioSys.playAt('shield_up', p.x, p.y, 0.4);
}
function stepHunter36(o, f, dt) {
    if (f.kind === 'trap36') {
        if (f.arm > 0) { f.arm -= dt; return f.t <= 0; }
        const e = foes30(o, f.x, f.y, 26)[0];
        if (e) { e.st.root = Math.max(e.st.root || 0, 1.5); dealDamage(e, 10, o.id, { knock: 0 }); addMark36(o, e, 1); floatText(e.x, e.y - 44, '🪤 SẬP BẪY KẸP', '#fde68a', 13); AudioSys.playAt('clang', f.x, f.y, 0.6); W30.push({ kind: 'trapSnap36', owner: o.id, x: f.x, y: f.y, t: 0.5, T: 0.5 }); return true; }
        return f.t <= 0;
    }
    if (f.kind === 'hawk36') {
        f.ang += dt * 1.6; const tx = f.cx + Math.cos(f.ang) * 90, ty = f.cy + Math.sin(f.ang) * 90, d = dist(f.x, f.y, tx, ty);
        if (d > 2) { const s = Math.min(d, 520 * dt); f.x += (tx - f.x) / d * s; f.y += (ty - f.y) / d * s; }
        f.tick -= dt; const near = enemiesOf(o).filter(e => ok30(e) && dist(e.x, e.y, f.cx, f.cy) < f.R);
        near.forEach(e => spotFor(e, o.id, 0.5));
        if (f.tick <= 0) { f.tick = 2; near.forEach(e => { addMark36(o, e, 1); beams.push({ x1: f.x, y1: f.y, x2: e.x, y2: e.y, life: 0.25, maxLife: 0.25, color: '#fde68a' }); }); if (near.length) AudioSys.playAt('select', f.x, f.y, 0.25); }
        return f.t <= 0;
    }
    if (f.kind === 'fate36') {
        const e = f.eid != null ? pOf30(f.eid) : null; if (e && ok30(e)) f.a = Math.atan2(e.y - o.y, e.x - o.x);
        o.angle = f.a;
        if (!f.fired && f.t <= 0.05) {
            f.fired = true; const L = 1900, ex = o.x + Math.cos(f.a) * L, ey = o.y + Math.sin(f.a) * L;
            beams.push({ x1: o.x, y1: o.y, x2: ex, y2: ey, life: 0.45, maxLife: 0.45, color: '#fecaca' }); beams.push({ x1: o.x, y1: o.y, x2: ex, y2: ey, life: 0.2, maxLife: 0.2, color: '#ffffff' });
            railLineR29(o, o.x, o.y, f.a, L, 18).forEach(h => { const q = h.e; if (q.hp < q.maxHp * 0.35 || marks36(o, q) >= HM36.MAXM) execute36(o, q, 'ĐỊNH MỆNH'); else { dealDamage(q, 60, o.id, { knock: 380, angle: f.a }); addMark36(o, q, 2); } });
            flash('#fecaca', 0.25); addShake(14); hitStop(0.1); AudioSys.playAt('sniper', o.x, o.y, 1); AudioSys.playAt('rail', o.x, o.y, 0.5);
            return true;
        }
        return false;
    }
    return f.t <= 0;
}
const HUNT_KINDS36 = { trap36: 1, hawk36: 1, fate36: 1, bolt36: 1, stab36: 1, exec36: 1, trapSnap36: 1 };
const _step30R36 = step30;
step30 = function (f, dt) { if (f && HUNT_KINDS36[f.kind]) { const o = pOf30(f.owner); if (!o) return true; f.t -= dt; return stepHunter36(o, f, dt); } return _step30R36(f, dt); };

/* ---------- móc vào hệ thống ---------- */
const _fireWeaponR36 = fireWeapon;
fireWeapon = function (p, w, ang, charge, enemy) {
    if (w && (w.id === 'HUNTRIFLE' || w.id === 'HUNTKNIFE') && !(typeof heldOf32 === 'function' && heldOf32(p))) {
        if (p.disarmT > world.time) { p.cooldown = Math.max(p.cooldown, 6); return; }
        if (!isFinite(ang)) ang = p.angle || 0;
        return w.id === 'HUNTRIFLE' ? hrFire36(p, w, ang, charge || 0) : hkFire36(p, w, ang, charge || 0);
    }
    return _fireWeaponR36(p, w, ang, charge, enemy);
};
const _castSkillR36 = castSkill;
castSkill = function (p, slot, aimVec) {
    const s = p && p.skills && p.skills[slot], w = p && getCurrentWeapon(p);
    if (s && w && isHunter36(p) && (s.id === 'meleeTech' || s.id === 'gunMod')) { const t0 = w.type; w.type = s.id === 'meleeTech' ? 'MELEE' : 'GUN'; try { return _castSkillR36(p, slot, aimVec); } finally { w.type = t0; } }
    return _castSkillR36(p, slot, aimVec);
};
const _meleeTechR36 = meleeTechCast;
meleeTechCast = function (p) { if (isHunter36(p)) return hunterRoll36(p); return _meleeTechR36(p); };
const _gunModR36 = gunModCast;
gunModCast = function (p) { if (isHunter36(p)) return hunterHawk36(p); return _gunModR36(p); };
const _weaponSkillR36 = weaponSkill;
weaponSkill = function (p) { if (isHunter36(p)) return hunterUlt36(p); return _weaponSkillR36(p); };
HT.HUNTRIFLE = ['PHÁT BẮN ĐỊNH MỆNH', p => hunterUlt36(p)]; HT.HUNTKNIFE = HT.HUNTRIFLE;
HT_PROFILE.HUNTRIFLE = HT_PROFILE.HUNTKNIFE = { aim: 'dir', R: 1800, shape: 'line', w: 30, col: '254,202,202', tag: '🎯 KHOÁ MỤC TIÊU · XUYÊN TƯỜNG · KẾT LIỄU <35%' };
const _skillProfileR36 = skillProfile;
skillProfile = function (p, id) {
    if (isHunter36(p)) {
        if (id === 'meleeTech') return { aim: 'dir', R: 220, shape: 'line', w: 40, col: '217,249,157', tag: '🪤 LĂN NÉ · ĐẶT BẪY CHỖ CŨ' };
        if (id === 'gunMod') return { aim: 'point', R: 520, shape: 'point', aoe: 340, col: '253,230,138', tag: '🦅 SOI + GẮN DẤU SĂN' };
        if (id === 'hightech') return HT_PROFILE.HUNTRIFLE;
    }
    return _skillProfileR36(p, id);
};
const _exKindR36 = exKind30;
exKind30 = function (p) { if (p && p.hp > 0 && isHunter36(p)) return 'hunter'; return _exKindR36(p); };
const _exBtnR36 = exBtn30;
exBtn30 = function (p, hold) { if (p && isHunter36(p) && p.hp > 0) return hunterBreath36(p); return _exBtnR36(p, hold); };
const _exUiR36 = exUi30;
exUi30 = function () { _exUiR36(); const me = localPlayer(), btn = document.getElementById('ex30'); if (btn && me && isHunter36(me) && btn.style.display !== 'none') { const cd = me.ex30Cd || 0; btn.textContent = cd > 0 ? Math.ceil(cd) : ((me.breath36 || 0) > world.time ? '🫁' : '🎯'); btn.style.fontSize = '20px'; } };
// Nín Thở: ngắm gần như tức thì
const _updRailR36 = updatePartyExtras;
updatePartyExtras = function (dt) {
    const r = _updRailR36(dt);
    players.forEach(p => {
        if (!p || p.hp <= 0) return; const w = getCurrentWeapon(p);
        if (w && w.id === 'HUNTRIFLE' && p.aiming && (p.breath36 || 0) > world.time) p.charge = Math.min(1, (p.charge || 0) + dt * 3);
        if (p.isBot && isHunter36(p) && !(p.ex30Cd > 0)) { const e = enemiesOf(p).find(q => ok30(q) && dist(q.x, q.y, p.x, p.y) < 700); if (e && Math.random() < dt * 0.6) hunterBreath36(p); }
    });
    return r;
};
const _resetR36 = resetPlayerForRound;
resetPlayerForRound = function (p) { const r = _resetR36(p); p.breath36 = 0; p.hm36 = null; return r; };
const _snapR36 = snapPlayer;
snapPlayer = function (p) { const o = _snapR36(p); if (p.hm36 && p.hm36.until > world.time) o.hm36 = { by: p.hm36.by, n: p.hm36.n, until: Math.round(p.hm36.until * 10) / 10 }; return o; };

/* ---------- VẼ ---------- */
ART2.HUNTRIFLE = (c, w, r, x0, ch, now, p) => {
    c.fillStyle = '#5b3a1e'; c.beginPath(); c.moveTo(r - 6, -4); c.lineTo(r + 14, -3); c.lineTo(r + 16, 3); c.lineTo(r - 8, 6); c.closePath(); c.fill(); // báng gỗ
    c.fillStyle = '#334155'; c.fillRect(r + 12, -2.6, 36, 5.2); c.fillStyle = '#1e293b'; c.fillRect(r + 46, -1.8, 10, 3.6); // nòng
    c.fillStyle = '#111827'; c.fillRect(r + 18, -7, 18, 4); c.fillStyle = '#a3e635'; c.beginPath(); c.arc(r + 36, -5, 2, 0, Math.PI * 2); c.fill(); // ống ngắm
    c.fillStyle = '#94a3b8'; c.fillRect(r + 22, 2.4, 2, 4); // chốt lên đạn
    if (p && p.aiming && ch > 0.2) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(163,230,53,${0.15 + 0.35 * ch})`; c.lineWidth = 1; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(r + 56, 0); c.lineTo(r + 56 + 520 * ch, 0); c.stroke(); c.restore(); }
    MUZ.HUNTRIFLE = r + 56;
};
ART2.HUNTKNIFE = (c, w, r, x0, ch, now, p) => {
    c.fillStyle = '#3f2a14'; c.fillRect(r - 2, -2.5, 11, 5); c.fillStyle = '#94a3b8'; c.fillRect(r + 8, -4, 2, 8);
    const g = c.createLinearGradient(r + 10, -3, r + 10, 3); g.addColorStop(0, '#f1f5f9'); g.addColorStop(1, '#94a3b8');
    c.fillStyle = g; c.beginPath(); c.moveTo(r + 10, -3); c.lineTo(r + 30, -2); c.quadraticCurveTo(r + 36, 0, r + 30, 3); c.lineTo(r + 10, 3); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(30,41,59,0.5)'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(r + 12, 0); c.lineTo(r + 28, 0); c.stroke();
};
const _drawW2FxR36 = drawW2Fx;
drawW2Fx = function (now) {
    _drawW2FxR36(now);
    const c = ctx, me = localPlayer(), vp = me ? (me.phase26 || 0) : 0;
    W30.forEach(f => {
        if (!f || !HUNT_KINDS36[f.kind]) return; const o = pOf30(f.owner); if (!o || (o.phase26 || 0) !== vp) return;
        c.save();
        try {
            const u = f.T ? 1 - f.t / f.T : 0;
            if (f.kind === 'trap36' && (!me || me.id === o.id || f.arm > 0)) { c.globalAlpha = me && me.id === o.id ? 0.9 : 0.35; c.translate(f.x, f.y); c.strokeStyle = '#78716c'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 14, 0, Math.PI * 2); c.stroke(); c.fillStyle = '#a8a29e'; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; c.beginPath(); c.moveTo(Math.cos(a) * 12, Math.sin(a) * 12); c.lineTo(Math.cos(a + 0.15) * 19, Math.sin(a + 0.15) * 19); c.lineTo(Math.cos(a + 0.3) * 12, Math.sin(a + 0.3) * 12); c.fill(); } c.fillStyle = '#57534e'; c.fillRect(-4, -4, 8, 8); }
            else if (f.kind === 'trapSnap36') { c.globalAlpha = 1 - u; c.strokeStyle = '#fde68a'; c.lineWidth = 3; c.beginPath(); c.arc(f.x, f.y, 10 + u * 30, 0, Math.PI * 2); c.stroke(); }
            else if (f.kind === 'hawk36') {
                c.strokeStyle = 'rgba(253,230,138,0.35)'; c.setLineDash([6, 8]); c.lineWidth = 1.5; c.beginPath(); c.arc(f.cx, f.cy, f.R, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
                c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(f.x + 18, f.y + 26, 12, 5, 0, 0, Math.PI * 2); c.fill();
                c.translate(f.x, f.y); c.rotate(f.ang + Math.PI / 2); const flap = Math.sin(now * 12) * 0.35;
                c.fillStyle = '#78350f'; [-1, 1].forEach(s => { c.save(); c.scale(s, 1); c.rotate(flap); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(14, -6, 26, 2); c.quadraticCurveTo(14, 2, 0, 5); c.fill(); c.restore(); });
                c.fillStyle = '#92400e'; c.beginPath(); c.ellipse(0, 2, 4, 9, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#f5f5f4'; c.beginPath(); c.arc(0, -7, 3.5, 0, Math.PI * 2); c.fill(); c.fillStyle = '#facc15'; c.beginPath(); c.moveTo(-1.5, -10); c.lineTo(1.5, -10); c.lineTo(0, -13); c.fill();
            }
            else if (f.kind === 'fate36' && !f.fired) {
                const k = 1 - f.t / f.T, e = f.eid != null ? pOf30(f.eid) : null, L = 1900;
                c.strokeStyle = `rgba(248,113,113,${0.25 + 0.6 * k})`; c.lineWidth = 1 + 2 * k; c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(o.x + Math.cos(f.a) * L, o.y + Math.sin(f.a) * L); c.stroke();
                if (e && ok30(e)) { const R = 50 - 30 * k; c.translate(e.x, e.y); c.rotate(now * 2); c.strokeStyle = `rgba(254,202,202,${0.6 + 0.4 * k})`; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 2); c.stroke(); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(R - 8, 0); c.lineTo(R + 10, 0); c.stroke(); } }
            }
            else if (f.kind === 'stab36') { c.translate(f.x, f.y); c.rotate(f.a); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - u; const L = (o.radius || 18) + f.L * Math.min(1, u * 3); c.strokeStyle = f.big ? '#d9f99d' : '#f1f5f9'; c.lineWidth = f.big ? 5 : 3; c.beginPath(); c.moveTo(o.radius || 18, 0); c.lineTo(L, 0); c.stroke(); }
            else if (f.kind === 'exec36') { c.translate(f.x, f.y); c.globalAlpha = 1 - u; c.strokeStyle = '#f87171'; c.lineWidth = 3; const R = 20 + u * 60; c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(-R - 12, 0); c.lineTo(R + 12, 0); c.moveTo(0, -R - 12); c.lineTo(0, R + 12); c.stroke(); c.font = '900 22px ' + FONT; c.textAlign = 'center'; c.fillStyle = '#fecaca'; c.fillText('☠', 0, 8); }
        } catch (e) { /* bỏ qua */ }
        c.restore();
    });
    // Dấu Săn trên đầu địch (người săn nhìn thấy) + vạch kết liễu 25% trên thanh máu
    if (me && isHunter36(me)) players.forEach(e => {
        if (!e || e === me || e.hp <= 0 || !isFinite(e.x) || (e.phase26 || 0) !== vp) return;
        const n = marks36(me, e); const y = e.y - (e.radius || 18) - 30;
        if (n > 0) for (let i = 0; i < HM36.MAXM; i++) { const x = e.x - 12 + i * 12; c.save(); c.strokeStyle = i < n ? (n >= HM36.MAXM ? '#f87171' : '#a3e635') : 'rgba(239,231,214,0.25)'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 4, 0, Math.PI * 2); c.moveTo(x - 6, y); c.lineTo(x + 6, y); c.moveTo(x, y - 6); c.lineTo(x, y + 6); c.stroke(); c.restore(); }
        if (canExec36(me, e)) { c.save(); c.globalAlpha = 0.6 + 0.4 * Math.sin(now * 8); c.font = '700 10px ' + FONT; c.textAlign = 'center'; c.fillStyle = '#f87171'; c.fillText('☠ KẾT LIỄU ĐƯỢC', e.x, y - 10); c.restore(); }
    });
};
