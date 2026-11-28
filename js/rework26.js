/** ==================== REWORK 26 — KỸ NĂNG THEO DẠNG ====================
 *  Quy tắc: Kỹ Thuật Cao = 1 chiêu chung, mỗi dạng 1 biến thể (hoặc nối các dạng) · Bậc Thầy = chiêu RIÊNG của từng dạng CẬN CHIẾN ·
 *  Trang Bị Phụ = chiêu RIÊNG của từng dạng TẦM XA.
 *  1) Lưu Thủy · 2) Kiếm Năng Lượng · 3) Muôn Hình Vạn Trạng · 4) Kính Hoa Thủy Nguyệt · 5) Mini Uzi (làm lại) · 6) Cây Gậy (làm lại)
 *  7) Tổng Chỉ Huy: Lãnh Địa = KHÔNG GIAN RIÊNG (cỡ ~nửa bản đồ, 2 người sang "pha" riêng: người ngoài không thấy / không đánh được),
 *     tia Lãnh Địa tự ngắm khi địch ở gần.
 *  Số sát thương kỹ năng theo mốc 200 máu (rework20 tự ×3); chiêu chạy ngoài ngữ cảnh kỹ năng ghi số theo mốc 600.
 */
const W26 = [];
const now26 = () => world.time;
const ok26 = e => !!e && isFinite(e.x) && isFinite(e.y);
const near26 = (p, R, cond) => enemiesOf(p).filter(e => ok26(e) && !(e.air > 0) && dist(e.x, e.y, p.x, p.y) < R && (!cond || cond(e))).sort((u, v) => dist(p.x, p.y, u.x, u.y) - dist(p.x, p.y, v.x, v.y));
const _pushW26 = W26.push.bind(W26);
W26.push = function (...a) { a.forEach(f => { if (f && typeof SRC19 !== 'undefined' && SRC19.skill > 0) f._skill = true; }); return _pushW26(...a); };
const asSkill26 = fn => { SRC19.skill++; try { return fn(); } finally { SRC19.skill--; } };
const asAtk26 = fn => { const sv = SRC19.skill; SRC19.skill = 0; try { return fn(); } finally { SRC19.skill = sv; } };
function aimTo26(p, R, half) { // hướng ngắm, hơi bám địch trong nón
    const a = aimDir(p), e = near26(p, R, q => Math.abs(angleDiff(Math.atan2(q.y - p.y, q.x - p.x), a)) < (half || 0.5))[0];
    return e ? Math.atan2(e.y - p.y, e.x - p.x) : a;
}

/* ======================================================================================
 *  1) LƯU THỦY
 * ====================================================================================== */
// Bậc Thầy · KIẾM: THỦY ẢNH TAM TRẢM — lướt 3 lần (mỗi lần chém, để lại vệt nước làm chậm) rồi ĐÂM xuyên
function ltTriple26(p) {
    for (let k = 0; k < 3; k++) p.shotQueue.push({ t: k * 0.17, fn: () => {
        if (p.hp <= 0) return; const a = aimTo26(p, 320, 0.7), ax = p.x, ay = p.y, s = slide23(p, a, 120, 0.13, 4);
        W26.push({ kind: 'slowTrail', owner: p.id, x1: ax, y1: ay, x2: s.x, y2: s.y, t: 3, T: 3, tick: 0 });
        slashes.push({ x: s.x, y: s.y, ownerId: p.id, angle: a, range: 100, color: '#38bdf8', width: 11, life: 0.2, maxLife: 0.2, swing: k % 2 ? -1 : 1, line: false });
        enemiesOf(p).forEach(e => { if (ok26(e) && !(e.air > 0) && (segDist(e.x, e.y, ax, ay, s.x, s.y) < e.radius + 34 || dist(e.x, e.y, s.x, s.y) < e.radius + 80)) { dealDamage(e, 10, p.id, { melee: true, knock: 120, angle: a }); e.st.slow = Math.max(e.st.slow || 0, 1); } });
        AudioSys.playAt('swing', p.x, p.y, 0.45);
    } });
    p.shotQueue.push({ t: 0.56, fn: () => {
        if (p.hp <= 0) return; const a = aimTo26(p, 320, 0.7), free = rayFree(p.x, p.y, a, 230).d;
        slashes.push({ x: p.x, y: p.y, ownerId: p.id, angle: a, range: free, color: '#e0f2fe', width: 14, life: 0.24, maxLife: 0.24, swing: 1, line: true });
        lineFoes(p, a, free + 10, 22).forEach(e => { dealDamage(e, 16, p.id, { melee: true, knock: 420, angle: a }); stun23(e, 0.3); });
        addShake(4); AudioSys.playAt('whoosh', p.x, p.y, 0.6); hitStop(0.05);
    } });
    floatText(p.x, p.y - 50, '💧 THỦY ẢNH TAM TRẢM', '#38bdf8', 15);
}
// Bậc Thầy · ROI: XOÁY NGẦM — lặn xuống điều khiển xoáy nước hút địch (5 giây), bấm lại = TRỒI LÊN hất tung + choáng mạnh
function ltDive26(p) {
    p.ltDive26 = { until: now26() + 5, tick: 0 }; p.st.invuln = Math.max(p.st.invuln || 0, 5); p.st.invis = Math.max(p.st.invis || 0, 5);
    smoke(p.x, p.y, 6, 'rgba(56,189,248,0.4)', 20); AudioSys.playAt('whoosh', p.x, p.y, 0.7);
    floatText(p.x, p.y - 50, '🌊 XOÁY NGẦM · bấm lại để TRỒI LÊN', '#0ea5e9', 14);
}
function ltSurface26(p) {
    const D = p.ltDive26; if (!D) return; p.ltDive26 = null; p.st.invuln = Math.min(p.st.invuln || 0, 0.3); p.st.invis = 0;
    asSkill26(() => enemiesOf(p).forEach(e => { if (ok26(e) && dist(e.x, e.y, p.x, p.y) < 150 + e.radius) { dealDamage(e, 20, p.id, { knock: 380, angle: Math.atan2(e.y - p.y, e.x - p.x) }); stun23(e, 1.4); floatText(e.x, e.y - 42, '🌊 HẤT TUNG', '#7dd3fc', 13); } }));
    W25.push({ kind: 'geyser', owner: p.id, x: p.x, y: p.y, R: 150, t: 0.8, T: 0.8 }); addShake(9); AudioSys.playAt('explosion', p.x, p.y, 0.5); AudioSys.playAt('whoosh', p.x, p.y, 0.8);
}
ltMaster23 = function (p) { const w = getCurrentWeapon(p); return w && w.form === 'whip' ? ltDive26(p) : ltTriple26(p); };
// Trang Bị Phụ · PHI ĐAO: PHI ĐAO DẪN LỐI — ném đao lớn ghim đất; bấm lại = dịch chuyển tới đao, đao vỡ thành vũng nước trói chân
function ltBlade26(p) {
    const a = aimTo26(p, 460, 0.35);
    W26.push({ kind: 'bigBlade', owner: p.id, x: p.x + Math.cos(a) * 20, y: p.y + Math.sin(a) * 20, a, d: 0, max: 440, sp: 1000, stuck: false, t: 4.5, hit: new Set() });
    AudioSys.playAt('throw', p.x, p.y, 0.6); floatText(p.x, p.y - 50, '🔪 PHI ĐAO DẪN LỐI · bấm lại để dịch chuyển', '#7dd3fc', 13);
}
function ltBladeBurst26(o, f) {
    enemiesOf(o).forEach(e => { if (ok26(e) && dist(e.x, e.y, f.x, f.y) < 95 + e.radius) { dealDamage(e, 10, o.id, { knock: 160, angle: Math.atan2(e.y - f.y, e.x - f.x) }); e.st.root = Math.max(e.st.root || 0, 1.3); } });
    W26.push({ kind: 'puddle', owner: o.id, x: f.x, y: f.y, R: 95, t: 1.3, T: 1.3 }); ring(f.x, f.y, 6, 95, '#7dd3fc', 0.4, 5); AudioSys.playAt('glass', f.x, f.y, 0.5);
}
function ltBladeJump26(p) {
    const f = W26.find(q => q && q.kind === 'bigBlade' && q.owner === p.id); if (!f) return false;
    const x0 = p.x, y0 = p.y, s = umbFreeSpot(p, f.x, f.y); place23(p, s.x, s.y); afterImages(p, x0, y0, p.x, p.y, 4, '#7dd3fc');
    p.st.invuln = Math.max(p.st.invuln || 0, 0.25); asSkill26(() => ltBladeBurst26(p, f)); W26.splice(W26.indexOf(f), 1);
    floatText(p.x, p.y - 46, '💦 THỦY ẢNH DỊCH CHUYỂN', '#7dd3fc', 13); return true;
}
ltNeedles23 = function (p) { return ltBlade26(p); };
// Kỹ Thuật Cao (chung): THIÊN HÀ ĐẢO LƯU — biến thể theo dạng
ltUlt23 = function (p) {
    const w = getCurrentWeapon(p), a = aimDir(p), d = Math.max(60, Math.min(380, p.skillDist || 260)), x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d, v = (w && w.form) || 'sword';
    W25.push({ kind: 'whirl', owner: p.id, x, y, R: 210, t: 4, T: 4, tick: 0, v26: v, ex: 0 });
    addShake(5); AudioSys.playAt('whoosh', x, y, 0.9);
    floatText(p.x, p.y - 50, `🌀 THIÊN HÀ ĐẢO LƯU · ${{ sword: '💧 Kiếm Trảm', whip: '🌊 Roi Cuốn', dagger: '🔪 Đao Vũ' }[v] || ''}`, '#38bdf8', 15);
};
HT.LUUTHUY = ['THIÊN HÀ ĐẢO LƯU', p => ltUlt23(p)];
const _step25R26 = step25;
step25 = function (f, dt, now) {
    if (f && f.kind === 'whirl' && f.v26) {
        const o = players.find(q => q.id === f.owner);
        if (o) { f.ex -= dt;
            if (f.v26 === 'whip') enemiesOf(o).forEach(e => { if (!ok26(e) || e.air > 0) return; const d = dist(e.x, e.y, f.x, f.y); if (d < f.R + e.radius && d > 8) { const a = Math.atan2(f.y - e.y, f.x - e.x), mv = Math.min(d, 150 * dt), nx = e.x + Math.cos(a) * mv, ny = e.y + Math.sin(a) * mv; if (!pointInObstacle(nx, ny, e.radius)) { e.x = nx; e.y = ny; } } });
            if (f.ex <= 0 && f.t > 0.2) {
                if (f.v26 === 'sword') { f.ex = 1; for (let k = 0; k < 3; k++) { const t = Math.random() * Math.PI, L = f.R, x1 = f.x - Math.cos(t) * L, y1 = f.y - Math.sin(t) * L, x2 = f.x + Math.cos(t) * L, y2 = f.y + Math.sin(t) * L; W23.push({ kind: 'cut', owner: o.id, x1, y1, x2, y2, t: 0.3, T: 0.3 }); enemiesOf(o).forEach(e => { if (ok26(e) && segDist(e.x, e.y, x1, y1, x2, y2) < e.radius + 14) dealDamage(e, 4, o.id, { knock: 60, angle: t + Math.PI / 2 }); }); } AudioSys.playAt('swing', f.x, f.y, 0.5); }
                else if (f.v26 === 'whip') { f.ex = 0.6; ring(f.x, f.y, 10, 90, '#0ea5e9', 0.3, 5); enemiesOf(o).forEach(e => { if (ok26(e) && dist(e.x, e.y, f.x, f.y) < 80 + e.radius) dealDamage(e, 3, o.id, { knock: 1 }); }); AudioSys.playAt('whip', f.x, f.y, 0.35); }
                else { f.ex = 0.25; const tg = enemiesOf(o).filter(q => ok26(q) && dist(q.x, q.y, f.x, f.y) < 460)[0], ang = tg ? Math.atan2(tg.y - f.y, tg.x - f.x) + (Math.random() - 0.5) * 0.3 : Math.random() * 6.28; spawnBullet(o, f.x, f.y, ang, { speed: 22, damage: 4, range: 460 + dist(o.x, o.y, f.x, f.y), size: 3, color: '#7dd3fc', trail: 26, knock: 60 }); }
            }
        }
    }
    return _step25R26(f, dt, now);
};

/* ======================================================================================
 *  2) KIẾM NĂNG LƯỢNG
 * ====================================================================================== */
// Bậc Thầy · LƯỠI: QUANG TỐC TRẢM — lướt xuyên lần lượt tối đa 3 địch, vết cắt nổ sau 0.6 giây
function esChain26(p) {
    const hit = [];
    for (let k = 0; k < 3; k++) p.shotQueue.push({ t: k * 0.16, fn: () => {
        if (p.hp <= 0) return; const e = near26(p, 380, q => !hit.includes(q.id))[0];
        const a = e ? Math.atan2(e.y - p.y, e.x - p.x) : aimDir(p), D = e ? dist(p.x, p.y, e.x, e.y) + e.radius + 46 : 200;
        const x0 = p.x, y0 = p.y, s = umbFreeSpot(p, p.x + Math.cos(a) * D, p.y + Math.sin(a) * D); place23(p, s.x, s.y); p.angle = a;
        p.st.invuln = Math.max(p.st.invuln || 0, 0.2); W23.push({ kind: 'esTrail', owner: p.id, x1: x0, y1: y0, x2: p.x, y2: p.y, t: 0.35, T: 0.35 });
        if (e) { hit.push(e.id); dealDamage(e, 6, p.id, { melee: true, knock: 60, angle: a }); W26.push({ kind: 'eCut', owner: p.id, tid: e.id, a, t: 0.6, T: 0.6, dmg: 12 }); }
        AudioSys.playAt('laser', p.x, p.y, 0.4); if (!e && k > 0) return;
    } });
    floatText(p.x, p.y - 50, '⚡ QUANG TỐC TRẢM', '#22d3ee', 15);
}
// Bậc Thầy · KHIÊN: PHÁO ĐÀI — vòm 360° 3 giây chặn & phản mọi đạn, kết thúc sóng xung kích (mạnh theo số đạn đã phản)
function esFort26(p) { p.esFort26 = { until: now26() + 3, n: 0 }; p.st.root = Math.max(p.st.root || 0, 3); AudioSys.playAt('shield_up', p.x, p.y, 0.8); floatText(p.x, p.y - 50, '🛡️ PHÁO ĐÀI NĂNG LƯỢNG', '#60a5fa', 15); }
function esFortEnd26(p) {
    const F = p.esFort26; if (!F) return; p.esFort26 = null; p.st.root = 0; const n = Math.min(12, F.n);
    asSkill26(() => enemiesOf(p).forEach(e => { if (ok26(e) && dist(e.x, e.y, p.x, p.y) < 170 + e.radius) { dealDamage(e, 8 + 3 * n, p.id, { knock: 420 + n * 30, angle: Math.atan2(e.y - p.y, e.x - p.x) }); stun23(e, 0.4 + 0.1 * n); } }));
    W23.push({ kind: 'esWave', owner: p.id, x: p.x, y: p.y, R: 170, t: 0.5, T: 0.5 }); addShake(5 + n * 0.5); AudioSys.playAt('cannon', p.x, p.y, 0.6);
    floatText(p.x, p.y - 50, `💥 SÓNG XUNG KÍCH ×${n} đạn`, '#93c5fd', 14);
}
esMaster23 = function (p) { const w = getCurrentWeapon(p); return w && w.form === 'shield' ? esFort26(p) : esChain26(p); };
// Trang Bị Phụ · PHÁO: TIA QUÉT — nạp 0.45 giây rồi tia laser bám theo hướng ngắm 1.2 giây
esSuper23 = function (p) {
    const a = aimDir(p); p.st.slow = Math.max(p.st.slow || 0, 1.7);
    W25.push({ kind: 'esCharge', owner: p.id, a, t: 0.45, T: 0.45 });
    W26.push({ kind: 'sweep', owner: p.id, a, wait: 0.45, t: 1.65, T: 1.2, tick: 0 });
    AudioSys.playAt('zap', p.x, p.y, 0.5); floatText(p.x, p.y - 50, '🔆 TIA QUÉT', '#e879f9', 15);
};
// Quá Tải: đổi dạng giữa chừng → nổ năng lượng · khiên quá tải phản sát thương cận chiến
const _dealDamageR26 = dealDamage;
dealDamage = function (target, dmg, attackerId, opts = {}) {
    if (target && target.esFort26 && attackerId !== target.id) dmg *= 0.5;
    const r = _dealDamageR26(target, dmg, attackerId, opts);
    if (target && opts && opts.melee && attackerId !== -1 && attackerId !== target.id && !target._thorn26) { const tw = getCurrentWeapon(target); if (tw && tw.id === 'ESWORD' && tw.form === 'shield' && esOver23(target)) { const A = players.find(q => q.id === attackerId); if (A && A.hp > 0) { target._thorn26 = true; try { dealDamage(A, 15, target.id, { knock: 200, angle: Math.atan2(A.y - target.y, A.x - target.x) }); } finally { target._thorn26 = false; } spark(A.x, A.y, '#22d3ee', 6, 200); } } }
    return r;
};

/* ======================================================================================
 *  3) MUÔN HÌNH VẠN TRẠNG
 * ====================================================================================== */
const _mhMasterOld26 = mhMaster23, _mhBoxOld26 = mhBox25;
// Bậc Thầy (dạng cận chiến)
function mhSharks26(p) {
    for (let k = 0; k < 3; k++) p.shotQueue.push({ t: k * 0.28, fn: () => { if (p.hp <= 0) return; const a = aimTo26(p, 280, 1.2); slide23(p, a, 150, 0.22, 3); p.mhShark23 = now26() + 0.25; p.st.invuln = Math.max(p.st.invuln || 0, 0.25);
        p.shotQueue.push({ t: 0.22, fn: () => { foesAt23(p, p.x, p.y, 70).forEach(e => { dealDamage(e, 8, p.id, { melee: true, knock: 150, angle: Math.atan2(e.y - p.y, e.x - p.x) }); }); W23.push({ kind: 'bite', owner: p.id, x: p.x, y: p.y, a, t: 0.25, T: 0.25 }); } }); } });
    p.shotQueue.push({ t: 0.95, fn: () => { if (p.hp <= 0) return; const e = near26(p, 320)[0], tx = e ? e.x : p.x + Math.cos(p.angle) * 150, ty = e ? e.y : p.y + Math.sin(p.angle) * 150;
        umbJump(p, tx, ty, 0.4, 80, q => { asSkill26(() => foesAt23(q, q.x, q.y, 90).forEach(t => { dealDamage(t, 14, q.id, { melee: true, knock: 250, angle: Math.atan2(t.y - q.y, t.x - q.x) }); stun23(t, 0.9); floatText(t.x, t.y - 40, '🦈 CẮN ĐÈ!', '#60a5fa', 13); })); W23.push({ kind: 'bite', owner: q.id, x: q.x, y: q.y, a: 0, t: 0.4, T: 0.4 }); addShake(6); AudioSys.playAt('slam', q.x, q.y, 0.6); }); } });
    floatText(p.x, p.y - 50, '🦈 BẦY CÁ MẬP', '#60a5fa', 15);
}
function mhPolarity26(p) {
    const a = aimDir(p), cx = p.x + Math.cos(a) * 70, cy = p.y + Math.sin(a) * 70, L = near26(p, 300);
    L.forEach(e => { const s = umbFreeSpot(e, cx + (Math.random() - 0.5) * 30, cy + (Math.random() - 0.5) * 30); place23(e, s.x, s.y); stun23(e, 0.6); });
    W23.push({ kind: 'magnet', owner: p.id, t: 0.5, T: 0.5 }); AudioSys.playAt('zap', p.x, p.y, 0.6);
    p.shotQueue.push({ t: 0.6, fn: () => { const ids = L.filter(e => e.hp > 0 && ok26(e)); ids.forEach(e => { const hits = ids.filter(q => q !== e && dist(q.x, q.y, e.x, e.y) < 90).length; dealDamage(e, 6 + 6 * hits, p.id, { knock: 720, angle: Math.atan2(e.y - cy, e.x - cx) + (Math.random() - 0.5) * 0.6 }); if (hits) floatText(e.x, e.y - 40, `💥 VA CHẠM ×${hits}`, '#f87171', 12); }); ring(cx, cy, 8, 120, '#60a5fa', 0.4, 6); addShake(6); AudioSys.playAt('cannon', cx, cy, 0.5); } });
    floatText(p.x, p.y - 50, '🧲 ĐẢO CỰC', '#f87171', 15);
}
function mhGiant26(p) { p.giant26 = { until: now26() + 3, step: 0 }; p.st.haste = Math.max(p.st.haste || 0, 3); AudioSys.playAt('slam', p.x, p.y, 0.6); floatText(p.x, p.y - 60, '🐔 GÀ KHỔNG LỒ', '#fde047', 16); }
function mhParty26(p) {
    for (let k = 0; k < 5; k++) { const t = k / 5 * Math.PI * 2 + Math.random() * 0.4, r = 70 + Math.random() * 45, x = p.x + Math.cos(t) * r, y = p.y + Math.sin(t) * r; if (!pointInObstacle(x, y, 8)) W26.push({ kind: 'bread', owner: p.id, x, y, t: 8, T: 8, rot: Math.random() * 3 }); }
    AudioSys.playAt('pickup', p.x, p.y, 0.6); floatText(p.x, p.y - 50, '🥖 TIỆC BÁNH MÌ', '#d97706', 15);
}
mhMaster23 = function (p) {
    const w = getCurrentWeapon(p); if (!w || w.id !== 'MUONHINH') return;
    const k = mhF23(w).k;
    if (k === 'shark') return mhSharks26(p); if (k === 'magnet') return mhPolarity26(p); if (k === 'chick') return mhGiant26(p); if (k === 'bread') return mhParty26(p);
    return _mhMasterOld26(p); // dạng tầm xa (chỉ Bậc Thầy Đa Hình): Đột Biến
};
// Trang Bị Phụ (dạng tầm xa)
function mhTime26(p) { const a = aimDir(p), d = Math.max(60, Math.min(420, p.skillDist || 260)), x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d; W26.push({ kind: 'timeField', owner: p.id, x, y, R: 140, t: 3, T: 3, frozen: [], tick: 0 }); AudioSys.playAt('magic', x, y, 0.6); floatText(p.x, p.y - 50, '⏳ NGƯNG ĐỌNG THỜI GIAN', '#fcd34d', 15); }
function mhSymph26(p) {
    for (let k = 0; k < 3; k++) p.shotQueue.push({ t: k * 0.35, fn: () => { if (p.hp <= 0) return; const a = aimDir(p);
        W23.push({ kind: 'horn', owner: p.id, x: p.x, y: p.y, a, t: 0.45, T: 0.45 });
        enemiesOf(p).forEach(e => { if (!ok26(e) || e.air > 0 || dist(e.x, e.y, p.x, p.y) > 260 + e.radius || Math.abs(angleDiff(Math.atan2(e.y - p.y, e.x - p.x), a)) > 0.65) return; dealDamage(e, 5, p.id, { knock: k === 2 ? 360 : 90, angle: a });
            const H = e.horn26 && e.horn26.by === p.id && now26() - e.horn26.t < 2 ? e.horn26 : { by: p.id, n: 0 }; H.n++; H.t = now26(); e.horn26 = H;
            if (H.n >= 3) { e.horn26 = null; e.dance26 = now26() + 1.5; stun23(e, 1.5); floatText(e.x, e.y - 44, '💃 NHẢY THEO NHẠC!', '#fbbf24', 14); } });
        AudioSys.playAt(k === 2 ? 'cannon' : 'whoosh', p.x, p.y, 0.5); } });
    floatText(p.x, p.y - 50, '🎺 BẢN GIAO HƯỞNG', '#fbbf24', 15);
}
function mhBubbles26(p) { for (let k = 0; k < 8; k++) { const a = aimDir(p) + (k - 3.5) * 0.22; W26.push({ kind: 'hBubble', owner: p.id, x: p.x + Math.cos(a) * 20, y: p.y + Math.sin(a) * 20, a, sp: 300, t: 3, d: 0 }); } AudioSys.playAt('magic', p.x, p.y, 0.5); floatText(p.x, p.y - 50, '🫧 MƯA BONG BÓNG', '#a5f3fc', 15); }
function mhMaze26(p) {
    const e = near26(p, 460)[0], a = aimDir(p), cx = e ? e.x : p.x + Math.cos(a) * 220, cy = e ? e.y : p.y + Math.sin(a) * 220;
    for (let k = 0; k < 4; k++) { const t = k * Math.PI / 2 + Math.PI / 4; W26.push({ kind: 'mirrorWall', owner: p.id, x: cx + Math.cos(t) * 72, y: cy + Math.sin(t) * 72, a: t, L: 96, t: 4, T: 4 }); }
    AudioSys.playAt('glass', cx, cy, 0.7); floatText(p.x, p.y - 50, '🪞 MÊ CUNG GƯƠNG', '#e0f2fe', 15);
}
function mhCats26(p, n) { const L = near26(p, 520); for (let k = 0; k < (n || 3); k++) { const e = L[k % Math.max(1, L.length)]; W26.push({ kind: 'catRun', owner: p.id, x: p.x, y: p.y, tid: e ? e.id : null, sit: 0, t: 6, tick: 0, face: 1 }); } AudioSys.playAt('throw', p.x, p.y, 0.5); floatText(p.x, p.y - 50, '🐈 BẦY MÈO', '#fdba74', 15); }
function mhHole26(p, R, x, y) { const a = aimDir(p), d = Math.max(60, Math.min(420, p.skillDist || 280)); x = x === undefined ? p.x + Math.cos(a) * d : x; y = y === undefined ? p.y + Math.sin(a) * d : y; W26.push({ kind: 'bigHole', owner: p.id, x, y, R: R || 220, t: 3, T: 3 }); AudioSys.playAt('magic', x, y, 0.8); floatText(p.x, p.y - 50, '🕳️ CHÂN TRỜI SỰ KIỆN', '#a78bfa', 15); }
mhBox25 = function (p) {
    const w = getCurrentWeapon(p); if (!w || w.id !== 'MUONHINH') return;
    const k = mhF23(w).k;
    if (k === 'sand') return mhTime26(p); if (k === 'horn') return mhSymph26(p); if (k === 'bubble') return mhBubbles26(p); if (k === 'mirror') return mhMaze26(p); if (k === 'cat') return mhCats26(p, 3); if (k === 'hole') return mhHole26(p);
    return _mhBoxOld26(p); // dạng cận chiến (chỉ Bậc Thầy Đa Hình): Hộp Bất Ngờ
};
// Kỹ Thuật Cao: VÒNG QUAY VẠN TRẠNG — quay qua 10 dạng, dừng ở dạng nào thì tung bản KHỔNG LỒ của dạng đó
function mhRoulette26(p) {
    const w = getCurrentWeapon(p); if (!w || w.id !== 'MUONHINH') return;
    const i = Math.floor(Math.random() * 10);
    W26.push({ kind: 'roulette', owner: p.id, res: i, t: 1.1, T: 1.1 });
    p.shotQueue.push({ t: 1.1, fn: () => { if (p.hp <= 0) return; const cw = getCurrentWeapon(p); if (cw === w) { mhSet23(w, i); } mhGiantVer26(p, i); } });
    AudioSys.playAt('tick', p.x, p.y, 0.6); floatText(p.x, p.y - 50, '🎰 VÒNG QUAY VẠN TRẠNG', '#f472b6', 15);
}
function mhGiantVer26(p, i) {
    const F = MH23[i], a = aimDir(p), d = Math.max(80, Math.min(420, p.skillDist || 280)), cx = p.x + Math.cos(a) * d, cy = p.y + Math.sin(a) * d;
    floatText(p.x, p.y - 64, `${F.i} ${F.n.toUpperCase()} KHỔNG LỒ!`, F.col, 17); addShake(6);
    if (F.k === 'shark') W26.push({ kind: 'gShark', owner: p.id, x: p.x, y: p.y, a, d: 0, max: 460, sp: 700, hit: new Set(), t: 1 });
    else if (F.k === 'sand') near26(p, 420).forEach(e => { e.st.root = Math.max(e.st.root || 0, 2); (e.skills || []).forEach(s => { if (s) s.cd += 2; }); floatText(e.x, e.y - 40, '⏳ ĐỨNG HÌNH', '#fcd34d', 12); });
    else if (F.k === 'horn') { near26(p, 320).forEach(e => { dealDamage(e, 12, p.id, { knock: 950, angle: Math.atan2(e.y - p.y, e.x - p.x) }); e.st.silence = Math.max(e.st.silence || 0, 2); (e.skills || []).forEach(s => { if (s) s.cd = Math.max(s.cd, 2); }); }); ring(p.x, p.y, 10, 320, '#fbbf24', 0.6, 9); }
    else if (F.k === 'bubble') near26(p, 380).forEach(e => { e.bub23 = { until: now26() + 2, by: p.id, dmg: 12, sk: true }; stun23(e, 2); });
    else if (F.k === 'mirror') { for (let k = 0; k < 16; k++) spawnBullet(p, p.x, p.y, k * Math.PI / 8, { speed: 18, damage: 6, range: 520, bounces: 3, size: 3.4, color: '#e0f2fe', trail: 30, knock: 80 }); AudioSys.playAt('glass', p.x, p.y, 0.8); }
    else if (F.k === 'cat') mhCats26(p, 5);
    else if (F.k === 'magnet') { near26(p, 460).forEach(e => { const s = umbFreeSpot(e, p.x + (e.x - p.x) * 0.2, p.y + (e.y - p.y) * 0.2); place23(e, s.x, s.y); dealDamage(e, 14, p.id, { knock: 300, angle: Math.atan2(e.y - p.y, e.x - p.x) }); stun23(e, 0.6); }); W23.push({ kind: 'magnet', owner: p.id, t: 0.6, T: 0.6 }); }
    else if (F.k === 'chick') mhPoly25(p);
    else if (F.k === 'hole') mhHole26(p, 300, cx, cy);
    else { const free = rayFree(p.x, p.y, a, 320).d; W26.push({ kind: 'baguette', owner: p.id, a, L: free, t: 0.6, T: 0.6 }); lineFoes(p, a, free + 10, 40).forEach(e => { dealDamage(e, 16, p.id, { knock: 500, angle: a }); stun23(e, 0.6); }); p.hp = Math.min(p.maxHp, p.hp + 20 * HEALK); AudioSys.playAt('slam', p.x, p.y, 0.8); }
}
HT.MUONHINH = ['VÒNG QUAY VẠN TRẠNG', p => mhRoulette26(p)];

/* ======================================================================================
 *  4) KÍNH HOA THỦY NGUYỆT
 * ====================================================================================== */
// Bậc Thầy (bản sao cận chiến): KÍNH ẢNH TRẢM — bạn ra đòn thật, 2 ảnh gương 2 bên địch đánh theo (mỗi ảnh 50% sát thương vừa gây)
function khtnImages26(p) {
    const w = getCurrentWeapon(p); if (!isMirror24(w)) return;
    const e = near26(p, 300)[0], a = e ? Math.atan2(e.y - p.y, e.x - p.x) : aimDir(p), tx = e ? e.x : p.x + Math.cos(a) * 110, ty = e ? e.y : p.y + Math.sin(a) * 110;
    const h0 = e ? e.hp : 0; p.cooldown = 0;
    asAtk26(() => fireWeapon(p, w, a, 0, e || null));
    const D = e ? Math.max(0, h0 - e.hp) : 0;
    [-1, 1].forEach((sd, k) => { const t = a + sd * Math.PI / 2, ix = tx + Math.cos(t) * 62, iy = ty + Math.sin(t) * 62;
        W26.push({ kind: 'mirrorImg', owner: p.id, x: ix, y: iy, a: Math.atan2(ty - iy, tx - ix), wid: w.id, t: 0.6, T: 0.6 });
        p.shotQueue.push({ t: 0.12 + k * 0.12, fn: () => { slashes.push({ x: ix, y: iy, ownerId: p.id, angle: Math.atan2(ty - iy, tx - ix), range: 80, color: '#e0f2fe', width: 10, life: 0.2, maxLife: 0.2, swing: sd, line: false });
            enemiesOf(p).forEach(q => { if (ok26(q) && dist(q.x, q.y, tx, ty) < 60 + q.radius) dealDamage(q, Math.max(12, D * 0.5), p.id, { raw: true, knock: 120, angle: Math.atan2(q.y - iy, q.x - ix) }); });
            AudioSys.playAt('glass', ix, iy, 0.35); } }); });
    floatText(p.x, p.y - 50, '🪞 KÍNH ẢNH TRẢM', '#e0f2fe', 15);
}
// Trang Bị Phụ (bản sao tầm xa): THỦY NGUYỆT XẠ — bắn 3 loạt, đạn hết tầm / chạm tường thì phản chiếu về phía địch gần nhất
function khtnShots26(p) {
    const w = getCurrentWeapon(p); if (!isMirror24(w)) return;
    for (let k = 0; k < 3; k++) p.shotQueue.push({ t: k * 0.12, fn: () => { const cw = getCurrentWeapon(p); if (p.hp <= 0 || cw !== w) return; const n0 = bullets.length; p.cooldown = 0; if (w.magSize && w.mag <= 0) w.mag = 1;
        asAtk26(() => fireWeapon(p, w, aimTo26(p, 520, 0.4), 0, null)); for (let i = n0; i < bullets.length; i++) if (bullets[i] && bullets[i].owner === p.id) bullets[i].moonRef26 = 1; } });
    floatText(p.x, p.y - 50, '🌙 THỦY NGUYỆT XẠ', '#bae6fd', 15);
}
const _meleeTechR26 = meleeTechCast;
meleeTechCast = function (p) { const w = getCurrentWeapon(p); if (isMirror24(w) && !p._khtnOwn24) return khtnImages26(p); return _meleeTechR26(p); };
const _gunModR26 = gunModCast;
gunModCast = function (p) { const w = getCurrentWeapon(p); if (isMirror24(w) && !p._khtnOwn24) return khtnShots26(p); return _gunModR26(p); };
// Kỹ Thuật Cao: dùng KTC của vũ khí đang sao chép; trong vùng Trăng → ẢNH TRĂNG ở tâm vùng dùng lại lần 2
const _weaponSkillR26 = weaponSkill;
weaponSkill = function (p) {
    const w = p && getCurrentWeapon(p), r = _weaponSkillR26(p);
    if (isMirror24(w) && !p._khtnOwn24 && HT[w.id] && inMoon24(p)) { const z = moonOf24(p); p.shotQueue.push({ t: 0.5, fn: () => { const cw = getCurrentWeapon(p); if (p.hp <= 0 || !z || cw !== w) return; const x = p.x, y = p.y; p.x = z.x; p.y = z.y; try { HT[w.id][1](p); } finally { p.x = x; p.y = y; } W24.push({ kind: 'moonFlash', owner: p.id, x: z.x, y: z.y, R: 80, t: 0.5, T: 0.5 }); floatText(z.x, z.y - 30, '🌙 ẢNH TRĂNG', '#f0f9ff', 13); } }); }
    return r;
};

/* ======================================================================================
 *  5) MINI UZI — làm lại
 * ====================================================================================== */
Object.assign(WEAPONS.UZI, { fireRate: 5, spread: 0.1, reloadTime: 1.1, moveScale: 1.12,
    desc: 'Tiểu liên mini CHẠY & BẮN: đang bắn chạy nhanh hơn 15%; giữ cò càng lâu càng NÓNG — bắn nhanh hơn nhưng tản hơn. NẠP ĐÚNG NHỊP: khi đang nạp bấm nạp lần nữa đúng vạch xanh → nạp tức thì, băng kế +25% sát thương (đạn cam); bấm trượt → kẹt đạn. Mỗi lần nạp được lướt ngắn. 25 viên × 12 = 300 mỗi băng.' });
function uziFire26(p, w, ang, enemy) {
    if (w.reloading || w.mag <= 0) { if (!w.reloading) startReload(p, w); return; }
    const now = now26(); p.uziHeat26 = Math.min(1, (p.uziHeat26 || 0) + 0.06); p.uziShotT26 = now;
    const heat = p.uziHeat26, hot = !!w.hot26, dual = uziDual23(p), m = attackMult(p, w);
    p.cooldown = Math.max(2.6, 5 - 2.2 * heat) * p.fireRateMult; p.lastFireT = now; p.angle = ang; onAttack(p); p.stats.shots++; if (inBush(p.x, p.y)) p.st.exposed = 1.2;
    const shoot = (a, side) => { const m0 = muzzle(p, w, a, side); const b = spawnBullet(p, m0.x, m0.y, a + (Math.random() - 0.5) * (0.06 + 0.14 * heat) * 2, { speed: 21, damage: 12 * m * (hot ? 1.25 : 1), range: 330, size: hot ? 3 : 2.4, color: hot ? '#fb923c' : '#fde047', trail: 20, knock: 40 }); if (b) b.wid = 'UZI'; };
    shoot(ang, dual ? -5 : 0);
    if (dual) { const L = near26(p, 420), e2 = L[1] || L[0]; shoot(e2 ? Math.atan2(e2.y - p.y, e2.x - p.x) : ang, 5); }
    if (!dual && !world.infiniteAmmo) w.mag--;
    if (w.mag <= 0) { w.hot26 = false; startReload(p, w); }
    AudioSys.playAt('smg', p.x, p.y, 0.32); p.muzzle = 0.05;
}
const _startReloadR26 = startReload;
startReload = function (p, w, manual) {
    const r = _startReloadR26(p, w, manual);
    if (r && w && w.id === 'UZI' && p) { const mv = Math.hypot(p.vx || 0, p.vy || 0) > 20 ? Math.atan2(p.vy, p.vx) : (p.angle || 0) + Math.PI; p.dashTime = 0.12; p.dashAngle = mv; p.uziBotTry26 = p.isBot ? 0.4 + Math.random() * 0.4 : 0; }
    return r;
};
function uziActive26(p, w) { // bấm nạp lần nữa trong lúc nạp
    const k = (w.reloadT || 0) / (w.reloadTime || 1);
    const wide = has(p, 'gunMod') ? 0.05 : 0;
    if (k >= 0.42 - wide && k <= 0.62 + wide) { w.mag = typeof effMag === 'function' ? effMag(p, w) : w.magSize; w.reloading = false; w.reloadT = 0; w.hot26 = true; floatText(p.x, p.y - 36, '🔥 NẠP ĐÚNG NHỊP! +25%', '#fb923c', 13); AudioSys.playAt('reload', p.x, p.y, 0.6); spark(p.x, p.y, '#fb923c', 8, 160); }
    else if (k > 0.05) { w.reloadT = Math.max(0, w.reloadT - 0.45 * w.reloadTime); floatText(p.x, p.y - 36, '⚠ KẸT ĐẠN', '#f87171', 12); AudioSys.playAt('tick', p.x, p.y, 0.5); }
}
const _handleThrowR26 = handleThrowButton;
handleThrowButton = function (p, w, input, dt, allowAct, enemy) {
    if (w && w.id === 'UZI' && w.reloading && allowAct && input && input.b && !p._uziB26) uziActive26(p, w);
    if (p) p._uziB26 = !!(input && input.b);
    return _handleThrowR26(p, w, input, dt, allowAct, enemy);
};
// Trang Bị Phụ: SONG UZI CUỒNG PHONG — 2 khẩu bắn 2 mục tiêu 3.5 giây, không tốn đạn
// Kỹ Thuật Cao: NHẢY XOAY BÃO ĐẠN — bật nhảy xoay 360° bắn tứ phía, đáp xuống rải 4 lựu đạn mini
HT.UZI = ['NHẢY XOAY BÃO ĐẠN', p => {
    startTravel(p, p.x, p.y, 0.9, null, null, 70);
    for (let k = 0; k < 30; k++) p.shotQueue.push({ t: k * 0.03, fn: () => { if (p.hp <= 0) return; const a = k * Math.PI * 2 / 10; spawnBullet(p, p.x + Math.cos(a) * 16, p.y + Math.sin(a) * 16, a, { speed: 20, damage: 4, range: 360, size: 2.6, color: '#fde047', trail: 20, knock: 50 }); if (k % 3 === 0) AudioSys.playAt('smg', p.x, p.y, 0.3); } });
    p.shotQueue.push({ t: 0.92, fn: () => { if (p.hp <= 0) return; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; dropBomb(p, p.x + Math.cos(a) * 90, p.y + Math.sin(a) * 90, 10, 70, 0.4 + k * 0.08); } } });
    floatText(p.x, p.y - 50, '🌀 NHẢY XOAY BÃO ĐẠN', '#fde047', 15);
}];
HT_PROFILE.UZI = { aim: null, shape: 'selfaoe', aoe: 360, col: '253,224,71', tag: 'NHẢY XOAY · 4 LỰU ĐẠN' };

/* ======================================================================================
 *  6) CÂY GẬY — làm lại
 * ====================================================================================== */
Object.assign(WEAPONS.STAFF, { mode: 'charge', chargeTime: 0.45, damage: 24, fireRate: 15, range: 110, tier: 2, moveScale: 1.06,
    desc: 'Côn pháp 4 đòn: QUÉT TRÁI · QUÉT PHẢI · THỌC XA · XOAY TRÒN. Mỗi đòn trúng tích 1 KHÍ (tối đa 3, hiện trên gậy); đòn xoay & chiêu tiêu Khí để mạnh hơn. GIỮ: xoay gậy chặn đạn phía trước · THẢ: CHỐNG GẬY BẬT NHẢY vượt địch/vật cản, đáp xuống nện đất (Khí càng nhiều càng choáng lâu).' });
const staffKi26 = p => Math.min(3, p.staffKi26 || 0);
function staffGain26(p, hit) { if (hit) { const k0 = staffKi26(p); p.staffKi26 = Math.min(3, k0 + 1); if (p.staffKi26 > k0) spark(p.x, p.y - 10, '#fde68a', 3, 80); } }
function staffFire26(p, w, ang, charge) {
    const now = now26(), m = attackMult(p, w) * (p.meleeMult || 1);
    if (charge >= 0.9) { // CHỐNG GẬY BẬT NHẢY
        meleeBook(p, w, ang, 26); const ki = staffKi26(p); p.staffKi26 = 0;
        const tx = p.x + Math.cos(ang) * 210, ty = p.y + Math.sin(ang) * 210;
        umbJump(p, tx, ty, 0.42, 75, q => { foesAt23(q, q.x, q.y, 105).forEach(e => { dealDamage(e, (26 + 8 * ki) * m, q.id, { melee: true, knock: 300, angle: Math.atan2(e.y - q.y, e.x - q.x) }); stun23(e, 0.3 + 0.2 * ki); }); ring(q.x, q.y, 8, 105, '#fde68a', 0.4, 6); smoke(q.x, q.y, 4, 'rgba(161,98,7,0.35)', 16); addShake(5 + ki); AudioSys.playAt('ground', q.x, q.y, 0.6); });
        W26.push({ kind: 'vault', owner: p.id, a: ang, t: 0.42, T: 0.42 }); floatText(p.x, p.y - 44, ki ? `🦯 CHỐNG GẬY BẬT NHẢY · KHÍ ${ki}` : '🦯 CHỐNG GẬY BẬT NHẢY', '#fde68a', 13); AudioSys.playAt('whoosh', p.x, p.y, 0.6);
        return;
    }
    const n = (p.staffN = now - (p.staffT26 || -9) < 1.2 ? ((p.staffN || 0) % 4) + 1 : 1); p.staffT26 = now;
    meleeBook(p, w, ang, n === 4 ? 28 : n === 3 ? 20 : 15);
    let hit = [];
    if (n <= 2) { slashes.push({ x: p.x, y: p.y, ownerId: p.id, angle: ang, range: 110 + p.radius, color: '#d6a15a', width: 9, life: 0.18, maxLife: 0.18, swing: n === 1 ? -1 : 1, line: false }); hit = arcFoes(p, ang, 110, 1.1); hit.forEach(e => dealDamage(e, 24 * m, p.id, { melee: true, knock: 180, angle: Math.atan2(e.y - p.y, e.x - p.x) })); AudioSys.playAt('swing', p.x, p.y, 0.4); }
    else if (n === 3) { const free = rayFree(p.x, p.y, ang, 175).d; slashes.push({ x: p.x, y: p.y, ownerId: p.id, angle: ang, range: free, color: '#fde68a', width: 10, life: 0.18, maxLife: 0.18, swing: 1, line: true }); hit = lineFoes(p, ang, free + 8, 18); hit.forEach(e => dealDamage(e, 30 * m, p.id, { melee: true, knock: 320, angle: ang })); AudioSys.playAt('whoosh', p.x, p.y, 0.45); }
    else { const ki = staffKi26(p), R = 120 + ki * 22; p.staffKi26 = 0; W26.push({ kind: 'staffSpin', owner: p.id, R, ki, t: 0.32, T: 0.32 }); hit = foesAt23(p, p.x, p.y, R); hit.forEach(e => dealDamage(e, (30 + 10 * ki) * m, p.id, { melee: true, knock: 260 + ki * 60, angle: Math.atan2(e.y - p.y, e.x - p.x) })); blockBulletsArc(p, 0, Math.PI, R, true); if (ki) floatText(p.x, p.y - 40, `🌀 XOAY TRÒN · KHÍ ${ki}`, '#fde68a', 12); AudioSys.playAt('whoosh', p.x, p.y, 0.6); addShake(2 + ki); }
    if (n !== 4) staffGain26(p, hit.length > 0);
    if (hit.length) { p.stats.hits += hit.length; hitStop(n >= 3 ? 0.05 : 0.03); }
    hitDecoysObs(p, p.x + Math.cos(ang) * 60, p.y + Math.sin(ang) * 60, 40, 24);
}
// Bậc Thầy: CÔN ẢNH THIÊN TRÙNG — 12 nhát thọc liên hoàn (phản đạn phía trước), nhát cuối hất văng; mỗi Khí +1 nhát cuối
function staffFlurry26(p) {
    const ki = staffKi26(p); p.staffKi26 = 0; p.st.slow = Math.max(p.st.slow || 0, 1.4);
    for (let k = 0; k < 12; k++) p.shotQueue.push({ t: k * 0.1, fn: () => { if (p.hp <= 0) return; const a = aimTo26(p, 220, 0.6) + (Math.random() - 0.5) * 0.4; p.angle = a;
        slashes.push({ x: p.x, y: p.y, ownerId: p.id, angle: a, range: 190, color: '#fde68a', width: 6, life: 0.1, maxLife: 0.1, swing: 1, line: true });
        lineFoes(p, a, 190, 16).forEach(e => dealDamage(e, 3, p.id, { melee: true, knock: 40, angle: a })); blockBulletsArc(p, a, 0.7, p.radius + 60, true);
        if (k % 2 === 0) AudioSys.playAt('swing', p.x, p.y, 0.3); } });
    for (let j = 0; j <= ki; j++) p.shotQueue.push({ t: 1.25 + j * 0.15, fn: () => { if (p.hp <= 0) return; const a = aimTo26(p, 220, 0.6), free = rayFree(p.x, p.y, a, 230).d;
        slashes.push({ x: p.x, y: p.y, ownerId: p.id, angle: a, range: free, color: '#fef3c7', width: 16, life: 0.22, maxLife: 0.22, swing: 1, line: true });
        lineFoes(p, a, free + 10, 24).forEach(e => { dealDamage(e, 12, p.id, { melee: true, knock: 650, angle: a }); stun23(e, 0.5); }); addShake(5); AudioSys.playAt('slam', p.x, p.y, 0.5); } });
    floatText(p.x, p.y - 50, `🦯 CÔN ẢNH THIÊN TRÙNG${ki ? ' · KHÍ ' + ki : ''}`, '#fde68a', 15);
}
// Kỹ Thuật Cao: THẦN CÔN PHÁ SƠN — gậy hoá khổng lồ nện dọc đường thẳng, khe nứt hất tung; dư chấn = 1 + số Khí
function staffSmash26(p) {
    const ki = staffKi26(p); p.staffKi26 = 0; const a = aimDir(p), L = Math.max(80, rayFree(p.x, p.y, a, 330).d);
    p.st.root = Math.max(p.st.root || 0, 0.4); W26.push({ kind: 'giantStaff', owner: p.id, a, L, t: 0.75, T: 0.75 });
    warnLine(p, p.x, p.y, p.x + Math.cos(a) * L, p.y + Math.sin(a) * L, 0.35, 40);
    p.shotQueue.push({ t: 0.35, fn: () => { const x2 = p.x + Math.cos(a) * L, y2 = p.y + Math.sin(a) * L; W26.push({ kind: 'fissure', owner: p.id, x1: p.x, y1: p.y, x2, y2, t: 1.6, T: 1.6 });
        enemiesOf(p).forEach(e => { if (ok26(e) && segDist(e.x, e.y, p.x, p.y, x2, y2) < e.radius + 34) { dealDamage(e, 18, p.id, { knock: 260, angle: a }); stun23(e, 0.9); floatText(e.x, e.y - 40, '⛰️ HẤT TUNG', '#fde68a', 12); } });
        addShake(10); AudioSys.playAt('ground', p.x, p.y, 0.9); AudioSys.playAt('slam', x2, y2, 0.6);
        for (let j = 0; j < 1 + ki; j++) p.shotQueue.push({ t: 0.35 * (j + 1), fn: () => { ring(x2, y2, 6, 90, '#d6a15a', 0.35, 5); enemiesOf(p).forEach(e => { if (ok26(e) && segDist(e.x, e.y, p.x, p.y, x2, y2) < e.radius + 44) { dealDamage(e, 6, p.id, { knock: 120 }); stun23(e, 0.3); } }); addShake(4); AudioSys.playAt('ground', x2, y2, 0.5); } }); } });
    floatText(p.x, p.y - 50, `⛰️ THẦN CÔN PHÁ SƠN${ki ? ' · DƯ CHẤN ' + (1 + ki) : ''}`, '#fde68a', 15);
}
const _meleeTechStaff26 = meleeTechCast;
meleeTechCast = function (p) { const w = getCurrentWeapon(p); if (w && w.id === 'STAFF') return staffFlurry26(p); return _meleeTechStaff26(p); };
HT.STAFF = ['THẦN CÔN PHÁ SƠN', p => staffSmash26(p)];
HT_PROFILE.STAFF = { aim: 'dir', R: 330, shape: 'line', w: 60, col: '253,230,138', tag: 'NỆN KHE NỨT · DƯ CHẤN = 1 + KHÍ' };
const _artStaffR26 = ART2.STAFF;
ART2.STAFF = (c, w, r, x0, ch, now, p) => {
    _artStaffR26(c, w, r, x0, ch, now, p); const ki = p ? staffKi26(p) : 0;
    if (ch > 0.1) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(253,230,138,${0.3 + ch * 0.4})`; c.lineWidth = 3; c.beginPath(); c.arc(x0 + 12, 0, 26, now * 14, now * 14 + 4); c.stroke(); c.restore(); }
    for (let k = 0; k < ki; k++) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(253,230,138,0.85)'; c.beginPath(); c.arc(x0 + 40 - k * 7, 0, 2.6 + Math.sin(now * 8 + k) * 0.6, 0, Math.PI * 2); c.fill(); c.restore(); }
};

/* ---------- móc fireWeapon: Uzi + Cây Gậy ---------- */
const _fireWeaponR26 = fireWeapon;
fireWeapon = function (p, w, ang, charge, enemy) {
    if (w && (w.id === 'UZI' || w.id === 'STAFF')) {
        if (p.disarmT > world.time) { p.cooldown = Math.max(p.cooldown, 6); return; }
        if (!isFinite(ang)) ang = p.angle || 0;
        const t0 = p.lastFireT;
        const r = w.id === 'UZI' ? uziFire26(p, w, ang, enemy) : staffFire26(p, w, ang, charge || 0);
        if (w.id === 'STAFF' && p.lastFireT !== t0 && typeof spendDurR16 === 'function' && getCurrentWeapon(p) === w) spendDurR16(p, w, 1);
        return r;
    }
    return _fireWeaponR26(p, w, ang, charge, enemy);
};

/* ======================================================================================
 *  7) TỔNG CHỈ HUY — LÃNH ĐỊA = KHÔNG GIAN RIÊNG ("pha")
 * ====================================================================================== */
const phase26 = q => (q && q.phase26) || 0;
const anyPhase26 = () => players.some(q => q && q.phase26);
const _enemiesOfR26 = enemiesOf;
enemiesOf = function (p) { const L = _enemiesOfR26(p); return anyPhase26() ? L.filter(e => phase26(e) === phase26(p)) : L; };
const _dealDamagePh26 = dealDamage;
dealDamage = function (target, dmg, attackerId, opts = {}) {
    if (target && attackerId !== -1 && attackerId !== undefined && anyPhase26()) { const A = players.find(q => q.id === attackerId); if (A && phase26(A) !== phase26(target)) return; }
    return _dealDamagePh26(target, dmg, attackerId, opts);
};
const _trueDamagePh26 = trueDamage;
trueDamage = function (target, T, attackerId) {
    if (target && attackerId !== -1 && attackerId !== undefined && anyPhase26()) { const A = players.find(q => q.id === attackerId); if (A && phase26(A) !== phase26(target)) return; }
    return _trueDamagePh26(target, T, attackerId);
};
const _spawnBulletPh26 = spawnBullet;
spawnBullet = function (p) { const b = _spawnBulletPh26.apply(this, arguments); if (b && p && p.phase26) b.phase26 = p.phase26; return b; };
// đạn chỉ va chạm người cùng pha: cập nhật từng pha riêng
const _updateBulletsPh26 = updateBullets;
updateBullets = function (dt) {
    if (!anyPhase26()) return _updateBulletsPh26(dt);
    const allP = players.slice(), allB = bullets.slice(), groups = new Set(allB.map(b => (b && b.phase26) || 0)), out = [];
    try {
        groups.forEach(g => {
            players.length = 0; allP.forEach(q => { if (phase26(q) === g) players.push(q); });
            bullets.length = 0; allB.forEach(b => { if (b && ((b.phase26 || 0) === g)) bullets.push(b); });
            _updateBulletsPh26(dt); bullets.forEach(b => out.push(b));
        });
    } finally { players.length = 0; allP.forEach(q => players.push(q)); bullets.length = 0; out.forEach(b => bullets.push(b)); }
};
// vẽ: chỉ thấy người / đạn / vùng cùng pha với mình
const _drawPh26 = draw;
draw = function () {
    if (!anyPhase26()) return _drawPh26();
    const me = localPlayer(), vp = me ? phase26(me) : 0, allP = players.slice(), allB = bullets.slice(), allZ = W23.slice();
    players.length = 0; allP.forEach(q => { if (phase26(q) === vp) players.push(q); });
    bullets.length = 0; allB.forEach(b => { if (b && (b.phase26 || 0) === vp) bullets.push(b); });
    W23.length = 0; allZ.forEach(z => { if (!(z && z.kind === 'cubeZone' && z.domain && z.domain.ph !== vp)) W23.push(z); });
    try { return _drawPh26(); } finally { players.length = 0; allP.forEach(q => players.push(q)); bullets.length = 0; allB.forEach(b => bullets.push(b)); W23.length = 0; allZ.forEach(z => W23.push(z)); }
};
const _botTargetPh26 = botTarget;
botTarget = function (p) { const e = _botTargetPh26(p); if (e && anyPhase26() && phase26(e) !== phase26(p)) return enemiesOf(p).sort((u, v) => dist(p.x, p.y, u.x, u.y) - dist(p.x, p.y, v.x, v.y))[0] || null; return e; };
let domSeq26 = 0;
tcDomain25 = function (p) {
    if (p.domainUsed25) { if (!p.isBot) floatText(p.x, p.y - 34, '⚔ Lãnh Địa đã dùng ở hiệp này', '#94a3b8', 12); return false; }
    let a = p.isBot ? null : (p.aimAngle !== undefined ? p.aimAngle : p.angle);
    // tự ngắm: địch rất gần → nhắm thẳng; địch trong nón 0.5 rad → bám theo
    const close = near26(p, 230)[0], cone = a === null ? null : near26(p, 620, q => Math.abs(angleDiff(Math.atan2(q.y - p.y, q.x - p.x), a)) < 0.5)[0], pick = close || cone || (a === null ? near26(p, 620)[0] : null);
    if (pick) a = Math.atan2(pick.y - p.y, pick.x - p.x); if (a === null || !isFinite(a)) a = p.angle || 0;
    const free = rayFree(p.x, p.y, a, 620).d, e = lineFoes(p, a, free, 22)[0];
    beams.push({ x1: p.x, y1: p.y, x2: e ? e.x : p.x + Math.cos(a) * free, y2: e ? e.y : p.y + Math.sin(a) * free, life: 0.35, maxLife: 0.35, color: '#c084fc' });
    AudioSys.playAt('laser', p.x, p.y, 0.6);
    if (!e) { p.tcCd25 = 5; floatText(p.x, p.y - 34, '⚔ Tia Lãnh Địa trượt', '#94a3b8', 12); return false; }
    p.domainUsed25 = true; p.tcCd25 = 3;
    const ph = ++domSeq26, H = Math.max(260, Math.min(MAP_W, MAP_H) * 0.24);
    p.phase26 = ph; e.phase26 = ph; if (e.travel) { e.travel = null; e.air = 0; e.airH = 0; }
    for (let i = bullets.length - 1; i >= 0; i--) { const b = bullets[i]; if (b && (b.owner === p.id || b.owner === e.id)) bullets.splice(i, 1); }
    const ox = e.x, oy = e.y; place23(e, p.x + Math.cos(a) * (p.radius + e.radius + 90), p.y + Math.sin(a) * (p.radius + e.radius + 90)) || place23(e, p.x + Math.cos(a) * 50, p.y + Math.sin(a) * 50);
    W23.push({ kind: 'rift', owner: p.id, x1: ox, y1: oy, x2: e.x, y2: e.y, t: 0.5, T: 0.5 });
    tcRaw25++; let z; try { z = openZone23(p, p.x, p.y, H, 61); } finally { tcRaw25--; }
    if (z) { z.domain = { eid: e.id, t: 60, last: 99, ph }; z.trap = new Set([e.id]); z.tc = true; tcBlocks25(p, z); }
    stun23(e, 0.6); addShake(8); AudioSys.playAt('magic', p.x, p.y, 0.9);
    floatText(p.x, p.y - 64, `⚔ LÃNH ĐỊA BÀNH TRƯỚNG · SOLO với ${(e.name || 'P' + e.id)}`, '#f0abfc', 16);
    return true;
};
tcDomainTick25 = function (z, o, dt, now) {
    const D = z.domain, e = players.find(q => q.id === D.eid);
    if (z.trap.size !== 1 || !z.trap.has(D.eid)) z.trap = new Set([D.eid]);
    D.t -= dt; z.t = Math.max(z.t, 1);
    const end = () => { z.t = 0; z.domain = null; [o, e].forEach(q => { if (q && q.phase26 === D.ph) q.phase26 = 0; }); for (let i = bullets.length - 1; i >= 0; i--) { const b = bullets[i]; if (b && b.phase26 === D.ph) bullets.splice(i, 1); } };
    if (!e || e.hp <= 0 || o.hp <= 0 || phase26(o) !== D.ph || phase26(e) !== D.ph) { const win = o.hp > 0 ? o : (e && e.hp > 0 ? e : null); if (win && ok26(win)) floatText(win.x, win.y - 60, `👑 ${win === o ? 'CHỦ LÃNH ĐỊA' : 'KẺ THÁCH ĐẤU'} THẮNG`, '#fde68a', 16); end(); return; }
    [o, e].forEach(q => { if (q.travel || !ok26(q)) return; const pad = q.radius + 2, x = Math.max(z.x - z.h + pad, Math.min(z.x + z.h - pad, q.x)), y = Math.max(z.y - z.h + pad, Math.min(z.y + z.h - pad, q.y)); if ((x !== q.x || y !== q.y) && !pointInObstacle(x, y, q.radius)) { q.x = x; q.y = y; } });
    for (let i = bullets.length - 1; i >= 0; i--) { const b = bullets[i]; if (b && b.phase26 === D.ph && (Math.abs(b.x - z.x) > z.h || Math.abs(b.y - z.y) > z.h)) bullets.splice(i, 1); }
    if (D.t <= 10 && Math.floor(D.t) !== D.last) { D.last = Math.floor(D.t); floatText(z.x, z.y - 40, `⏳ ${Math.max(0, Math.ceil(D.t))}`, '#f87171', 18); AudioSys.playAt('tick', o.x, o.y, 0.5); }
    if (D.t <= 0) {
        [o, e].forEach(q => { if (q && q.hp > 0) { dealDamage(q, q.hp + 99999, -1, { raw: true, knock: 1 }); spark(q.x, q.y, '#f87171', 24, 300); } });
        addShake(14); AudioSys.playAt('explosion', o.x, o.y, 0.9); floatText(z.x, z.y - 40, '☠ LÃNH ĐỊA SỤP ĐỔ — CẢ HAI BỊ KẾT LIỄU', '#f87171', 16); end();
    }
};

/* ======================================================================================
 *  CẬP NHẬT
 * ====================================================================================== */
// tái kích hoạt khi chiêu đang chạy (không tốn hồi chiêu): Xoáy Ngầm → trồi lên · Phi Đao Dẫn Lối → dịch chuyển
const _castSkillR26 = castSkill;
castSkill = function (p, slot, aimVec) {
    const s = p && p.skills && p.skills[slot], w = p && getCurrentWeapon(p);
    if (s && s.id === 'meleeTech' && p.ltDive26) return ltSurface26(p);
    if (s && s.id === 'gunMod' && w && w.id === 'LUUTHUY' && W26.some(f => f && f.kind === 'bigBlade' && f.owner === p.id && f.stuck)) return ltBladeJump26(p);
    return _castSkillR26(p, slot, aimVec);
};
function step26(f, dt, now) {
    const o = players.find(q => q.id === f.owner); if (!o) return true;
    if (f.kind === 'slowTrail') { f.tick -= dt; if (f.tick <= 0) { f.tick = 0.2; enemiesOf(o).forEach(e => { if (ok26(e) && segDist(e.x, e.y, f.x1, f.y1, f.x2, f.y2) < e.radius + 24) e.st.slow = Math.max(e.st.slow || 0, 0.5); }); } return f.t <= 0; }
    if (f.kind === 'bigBlade') {
        if (!f.stuck) { const st = f.sp * dt, nx = f.x + Math.cos(f.a) * st, ny = f.y + Math.sin(f.a) * st, hit = enemiesOf(o).find(e => ok26(e) && !(e.air > 0) && !f.hit.has(e.id) && dist(e.x, e.y, nx, ny) < e.radius + 14);
            if (hit) { f.hit.add(hit.id); dealDamage(hit, 10, o.id, { knock: 160, angle: f.a }); }
            if (pointInObstacle(nx, ny, 4) || f.d + st >= f.max || nx < 10 || ny < 10 || nx > MAP_W - 10 || ny > MAP_H - 10) { f.stuck = true; f.t = 4; spark(f.x, f.y, '#7dd3fc', 6, 160); AudioSys.playAt('clang', f.x, f.y, 0.4); }
            else { f.x = nx; f.y = ny; f.d += st; } return false; }
        if (f.t <= 0) { ltBladeBurst26(o, f); return true; } return false;
    }
    if (f.kind === 'eCut') { const e = players.find(q => q.id === f.tid); if (f.t <= 0) { if (e && e.hp > 0 && ok26(e)) { dealDamage(e, f.dmg, o.id, { knock: 200, angle: f.a }); spark(e.x, e.y, '#22d3ee', 12, 260); ring(e.x, e.y, 4, 40, '#67e8f9', 0.3, 4); AudioSys.playAt('zap', e.x, e.y, 0.4); } return true; } return false; }
    if (f.kind === 'sweep') {
        if (f.wait > 0) { f.wait -= dt; return false; } if (o.hp <= 0) return true;
        const tgt = o.isBot ? (near26(o, 640)[0]) : null, want = tgt ? Math.atan2(tgt.y - o.y, tgt.x - o.x) : (o.aimAngle !== undefined ? o.aimAngle : o.angle);
        if (isFinite(want)) f.a += Math.max(-2.2 * dt, Math.min(2.2 * dt, angleDiff(want, f.a))); o.angle = f.a;
        f.L = rayFree(o.x, o.y, f.a, 640).d; f.tick -= dt;
        if (f.tick <= 0) { f.tick = 0.1; lineFoes(o, f.a, f.L + 6, 16).forEach(e => dealDamage(e, 3, o.id, { knock: 40, angle: f.a })); }
        if (Math.random() < 0.3) AudioSys.playAt('laser', o.x, o.y, 0.15);
        return f.t <= 0;
    }
    if (f.kind === 'timeField') {
        f.tick -= dt; const inR = (x, y) => dist(x, y, f.x, f.y) < f.R;
        enemiesOf(o).forEach(e => { if (ok26(e) && inR(e.x, e.y)) { e.st.slow = Math.max(e.st.slow || 0, 0.3); if (f.tick <= 0) e.st.root = Math.max(e.st.root || 0, 0.25); } });
        if (f.tick <= 0) f.tick = 0.5;
        bullets.forEach(b => { if (b && b.owner !== o.id && !b.frz26 && inR(b.x, b.y)) { b.frz26 = b.speed; b.speed = 0.0001; b.life = Math.max(b.life, f.t + 0.2); f.frozen.push(b); } });
        if (f.t <= 0) { f.frozen.forEach(b => { const j = bullets.indexOf(b); if (j >= 0) bullets.splice(j, 1); }); ring(f.x, f.y, 6, f.R, '#fcd34d', 0.4, 4); return true; }
        return false;
    }
    if (f.kind === 'hBubble') {
        const e = near26({ x: f.x, y: f.y, id: o.id, phase26: o.phase26 }, 300)[0] || null; void e;
        const tg = enemiesOf(o).filter(q => ok26(q) && !(q.air > 0) && !q.bub23).sort((u, v) => dist(f.x, f.y, u.x, u.y) - dist(f.x, f.y, v.x, v.y))[0];
        if (tg) f.a += Math.max(-3 * dt, Math.min(3 * dt, angleDiff(Math.atan2(tg.y - f.y, tg.x - f.x), f.a)));
        const nx = f.x + Math.cos(f.a) * f.sp * dt, ny = f.y + Math.sin(f.a) * f.sp * dt; if (pointInObstacle(nx, ny, 6) || f.t <= 0) return true; f.x = nx; f.y = ny;
        const hit = enemiesOf(o).find(q => ok26(q) && !(q.air > 0) && dist(q.x, q.y, f.x, f.y) < q.radius + 12);
        if (hit) { if (!hit.bub23) { hit.bub23 = { until: now + 1, by: o.id, dmg: 10, sk: !!f._skill }; stun23(hit, 1); } else dealDamage(hit, 3, o.id, { knock: 40 }); AudioSys.playAt('magic', f.x, f.y, 0.25); return true; }
        return false;
    }
    if (f.kind === 'mirrorWall') {
        const c = Math.cos(f.a), s = Math.sin(f.a), loc = (x, y) => { const dx = x - f.x, dy = y - f.y; return { u: dx * -s + dy * c, v: dx * c + dy * s }; };
        enemiesOf(o).forEach(e => { if (!ok26(e) || e.air > 0) return; const L = loc(e.x, e.y); if (Math.abs(L.u) < f.L / 2 + e.radius * 0.5 && Math.abs(L.v) < e.radius + 6) { const sg = Math.sign(L.v || 1); const nx = e.x + c * sg * (e.radius + 6 - Math.abs(L.v)), ny = e.y + s * sg * (e.radius + 6 - Math.abs(L.v)); if (!pointInObstacle(nx, ny, e.radius)) { e.x = nx; e.y = ny; } } });
        bullets.forEach(b => { if (!b || b.owner === o.id) return; const L = loc(b.x, b.y); if (Math.abs(L.u) < f.L / 2 && Math.abs(L.v) < 6) { b.owner = o.id; b.angle = 2 * f.a - b.angle + Math.PI; b.color = '#e0f2fe'; b.life = Math.max(b.life, 0.6); spark(b.x, b.y, '#e0f2fe', 4, 140); } });
        return f.t <= 0;
    }
    if (f.kind === 'catRun') {
        const e = f.tid !== null && players.find(q => q.id === f.tid && q.hp > 0 && ok26(q));
        if (!e) { if (f.t < 5.5) return true; return false; }
        if (f.sit <= 0) { const a = Math.atan2(e.y - f.y, e.x - f.x); f.face = Math.cos(a) < 0 ? -1 : 1; f.x += Math.cos(a) * 320 * dt; f.y += Math.sin(a) * 320 * dt; if (dist(f.x, f.y, e.x, e.y) < e.radius + 8) { f.sit = 2.5; floatText(e.x, e.y - 44, '🐈 MÈO CHE MẮT!', '#fdba74', 13); } return f.t <= 0; }
        f.sit -= dt; f.x = e.x; f.y = e.y - e.radius - 4; e.st.blind = Math.max(e.st.blind || 0, 0.3); f.tick -= dt; if (f.tick <= 0) { f.tick = 0.5; dealDamage(e, 2, o.id, { knock: 1 }); }
        return f.sit <= 0;
    }
    if (f.kind === 'bigHole') {
        enemiesOf(o).forEach(e => { if (!ok26(e) || e.air > 0) return; const d = dist(e.x, e.y, f.x, f.y); if (d < f.R + e.radius && d > 6) { const a = Math.atan2(f.y - e.y, f.x - e.x), mv = Math.min(d, 190 * dt), nx = e.x + Math.cos(a) * mv, ny = e.y + Math.sin(a) * mv; if (!pointInObstacle(nx, ny, e.radius)) { e.x = nx; e.y = ny; } } });
        for (let i = bullets.length - 1; i >= 0; i--) { const b = bullets[i]; if (b && b.owner !== o.id && dist(b.x, b.y, f.x, f.y) < f.R) { b.angle += angleDiff(Math.atan2(f.y - b.y, f.x - b.x), b.angle) * 0.2; if (dist(b.x, b.y, f.x, f.y) < 24) bullets.splice(i, 1); } }
        if (f.t <= 0) { enemiesOf(o).forEach(e => { if (ok26(e) && dist(e.x, e.y, f.x, f.y) < f.R * 0.75 + e.radius) dealDamage(e, 18, o.id, { knock: 420, angle: Math.atan2(e.y - f.y, e.x - f.x) }); }); ring(f.x, f.y, 10, f.R, '#a78bfa', 0.5, 8); spark(f.x, f.y, '#c4b5fd', 30, 380); addShake(9); AudioSys.playAt('explosion', f.x, f.y, 0.7); return true; }
        return false;
    }
    if (f.kind === 'gShark') {
        const st = f.sp * dt; f.x += Math.cos(f.a) * st; f.y += Math.sin(f.a) * st; f.d += st;
        enemiesOf(o).forEach(e => { if (ok26(e) && !f.hit.has(e.id) && dist(e.x, e.y, f.x, f.y) < e.radius + 46) { f.hit.add(e.id); dealDamage(e, 18, o.id, { knock: 380, angle: f.a }); stun23(e, 0.8); floatText(e.x, e.y - 40, '🦈 NGOẠM!', '#60a5fa', 13); } });
        return f.d >= f.max || pointInObstacle(f.x, f.y, 0) || f.t <= 0;
    }
    if (f.kind === 'bread') {
        const q = players.find(r => r && r.hp > 0 && ok26(r) && !(r.air > 0) && dist(r.x, r.y, f.x, f.y) < r.radius + 12 && phase26(r) === phase26(o));
        if (q) { if (q === o || sameTeam(o, q)) { const h = 6 * HEALK; q.hp = Math.min(q.maxHp, q.hp + h); floatText(q.x, q.y - 34, `🥖 +${h}`, '#4ade80', 12); AudioSys.playAt('heal', q.x, q.y, 0.4); } else { q.st.slow = Math.max(q.st.slow || 0, 2.5); floatText(q.x, q.y - 34, '🥖 NO BỤNG', '#d97706', 12); } return true; }
        return f.t <= 0;
    }
    return f.t <= 0;
}
const _upeR26 = updatePartyExtras;
updatePartyExtras = function (dt) {
    _upeR26(dt);
    const now = now26();
    for (let i = W26.length - 1; i >= 0; i--) {
        const f = W26[i]; if (!f) continue; f.t -= dt;
        const sk = !!f._skill && typeof SRC19 !== 'undefined'; if (sk) SRC19.skill++; let rm = false;
        try { rm = step26(f, dt, now); } finally { if (sk) SRC19.skill--; }
        if (rm) { const j = W26.indexOf(f); if (j >= 0) W26.splice(j, 1); }
    }
    // đạn Thủy Nguyệt Xạ: hết tầm / sắp chạm tường → phản chiếu về địch gần nhất (1 lần)
    for (let i = bullets.length - 1; i >= 0; i--) { const b = bullets[i]; if (!b || b.moonRef26 !== 1) continue; const nx = b.x + Math.cos(b.angle) * (b.speed || 20) * 1.5, ny = b.y + Math.sin(b.angle) * (b.speed || 20) * 1.5; if (b.life <= dt * 2 || pointInObstacle(nx, ny, 2)) { b.moonRef26 = 2; const o = players.find(q => q.id === b.owner); if (!o) continue; const e = enemiesOf(o).filter(ok26).sort((u, v) => dist(b.x, b.y, u.x, u.y) - dist(b.x, b.y, v.x, v.y))[0]; if (e && dist(b.x, b.y, e.x, e.y) < 520) { b.angle = Math.atan2(e.y - b.y, e.x - b.x); b.life = Math.max(b.life, 0.7); b.color = '#bae6fd'; spark(b.x, b.y, '#e0f2fe', 4, 120); } } }
    for (let i = players.length - 1; i >= 0; i--) {
        const p = players[i]; if (!p) continue;
        if (p.hp <= 0) { if (p.phase26 && !W23.some(z => z && z.domain && z.domain.ph === p.phase26)) p.phase26 = 0; continue; }
        if (!ok26(p)) continue;
        const w = getCurrentWeapon(p);
        // Xoáy Ngầm: xoáy đi theo người, hút địch; hết 5 giây tự trồi lên
        if (p.ltDive26) { const D = p.ltDive26; p.cooldown = Math.max(p.cooldown || 0, 4); D.tick -= dt;
            enemiesOf(p).forEach(e => { if (!ok26(e) || e.air > 0) return; const d = dist(e.x, e.y, p.x, p.y); if (d < 170 + e.radius && d > 10) { const a = Math.atan2(p.y - e.y, p.x - e.x), ta = a + Math.PI / 2, mv = Math.min(d, 130 * dt), nx = e.x + Math.cos(a) * mv + Math.cos(ta) * 60 * dt, ny = e.y + Math.sin(a) * mv + Math.sin(ta) * 60 * dt; if (!pointInObstacle(nx, ny, e.radius)) { e.x = nx; e.y = ny; } e.st.slow = Math.max(e.st.slow || 0, 0.3); } });
            if (D.tick <= 0) { D.tick = 0.4; asSkill26(() => enemiesOf(p).forEach(e => { if (ok26(e) && dist(e.x, e.y, p.x, p.y) < 170 + e.radius) dealDamage(e, 2, p.id, { knock: 1 }); })); }
            if (D.until <= now || !w || w.id !== 'LUUTHUY') ltSurface26(p); }
        // Pháo Đài: chặn & phản mọi đạn quanh người
        if (p.esFort26) { p.esFort26.n += blockBulletsArc(p, 0, Math.PI, p.radius + 64, true); if (p.esFort26.until <= now || !w || w.id !== 'ESWORD') esFortEnd26(p); }
        // Gà Khổng Lồ: dậm đất mỗi 0.35 giây
        if (p.giant26) { if (p.giant26.until <= now) p.giant26 = null; else { p.giant26.step -= dt; if (p.giant26.step <= 0) { p.giant26.step = 0.35; asSkill26(() => enemiesOf(p).forEach(e => { if (ok26(e) && !(e.air > 0) && dist(e.x, e.y, p.x, p.y) < 110 + e.radius) { dealDamage(e, 4, p.id, { knock: 220, angle: Math.atan2(e.y - p.y, e.x - p.x) }); e.st.slow = Math.max(e.st.slow || 0, 0.6); } })); ring(p.x, p.y + 6, 6, 70, '#fde047', 0.3, 3); AudioSys.playAt('ground', p.x, p.y, 0.25); } } }
        // Quá Tải: đổi dạng → nổ năng lượng
        if (w && w.id === 'ESWORD') { if (esOver23(p) && p._esF26 && p._esF26 !== w.form) { enemiesOf(p).forEach(e => { if (ok26(e) && dist(e.x, e.y, p.x, p.y) < 140 + e.radius) dealDamage(e, 30, p.id, { knock: 380, angle: Math.atan2(e.y - p.y, e.x - p.x) }); }); W23.push({ kind: 'esWave', owner: p.id, x: p.x, y: p.y, R: 140, t: 0.4, T: 0.4 }); floatText(p.x, p.y - 46, '⚡ NỔ CHUYỂN DẠNG', '#f0abfc', 13); AudioSys.playAt('zap', p.x, p.y, 0.6); } p._esF26 = w.form; }
        // Mini Uzi: nhiệt nòng nguội dần, chạy & bắn
        if (w && w.id === 'UZI') { if (now - (p.uziShotT26 || -9) > 0.3) p.uziHeat26 = Math.max(0, (p.uziHeat26 || 0) - dt * 1.5); w.moveScale = now - (p.uziShotT26 || -9) < 0.25 ? 1.29 : 1.12;
            if (p.isBot && w.reloading && p.uziBotTry26 && (w.reloadT || 0) / (w.reloadTime || 1) >= p.uziBotTry26) { p.uziBotTry26 = 0; uziActive26(p, w); } }
        // Cây Gậy: giữ = xoay gậy chặn đạn phía trước
        if (w && w.id === 'STAFF' && (p.charge || 0) > 0.15) blockBulletsArc(p, p.aimAngle !== undefined ? p.aimAngle : p.angle, 1.2, p.radius + 52, false);
        if ((p.dance26 || 0) > now) p.angle = (p.angle || 0) + dt * 12;
    }
};
const _resetR26 = resetPlayerForRound;
resetPlayerForRound = function (p) {
    const r = _resetR26(p);
    p.phase26 = 0; p.ltDive26 = null; p.esFort26 = null; p.giant26 = null; p.dance26 = 0; p.horn26 = null; p.staffKi26 = has(p, 'meleeTech') ? 3 : 0; p.uziHeat26 = 0; p._esF26 = null;
    (p.inventory || []).forEach(w => { if (w) w.hot26 = false; });
    for (let i = W26.length - 1; i >= 0; i--) if (W26[i] && W26[i].owner === p.id) W26.splice(i, 1);
    return r;
};
const _skillProfileR26 = skillProfile;
skillProfile = function (p, id) {
    const w = getCurrentWeapon(p);
    if (w && w.id === 'LUUTHUY' && id === 'meleeTech') return w.form === 'whip' ? { aim: null, shape: 'selfaoe', aoe: 170, col: '14,165,233', tag: p.ltDive26 ? '🌊 TRỒI LÊN · HẤT TUNG' : '🌊 LẶN · XOÁY HÚT 5s' } : { aim: 'dir', R: 360, shape: 'line', w: 60, col: '56,189,248', tag: '💧 3 LƯỚT CHÉM + ĐÂM' };
    if (w && w.id === 'LUUTHUY' && id === 'gunMod') return W26.some(f => f && f.kind === 'bigBlade' && f.owner === p.id && f.stuck) ? { aim: null, shape: 'selfaoe', aoe: 95, col: '125,211,252', tag: '💦 DỊCH CHUYỂN TỚI ĐAO' } : { aim: 'dir', R: 440, shape: 'line', w: 20, col: '125,211,252', tag: '🔪 GHIM ĐAO · BẤM LẠI ĐỂ DỊCH CHUYỂN' };
    if (w && w.id === 'ESWORD' && id === 'meleeTech') return w.form === 'shield' ? { aim: null, shape: 'selfaoe', aoe: 170, col: '96,165,250', tag: '🛡️ VÒM PHẢN ĐẠN 3s' } : { aim: null, shape: 'selfaoe', aoe: 380, col: '34,211,238', tag: '⚡ LƯỚT XUYÊN 3 ĐỊCH' };
    if (w && w.id === 'ESWORD' && id === 'gunMod') return { aim: 'dir', R: 640, shape: 'line', w: 30, col: '232,121,249', tag: '🔆 TIA QUÉT THEO HƯỚNG NGẮM' };
    if (w && w.id === 'MUONHINH' && (id === 'meleeTech' || id === 'gunMod')) { const F = mhF23(w), T = { shark: 'BẦY CÁ MẬP', magnet: 'ĐẢO CỰC', chick: 'GÀ KHỔNG LỒ', bread: 'TIỆC BÁNH MÌ', sand: 'NGƯNG ĐỌNG', horn: 'GIAO HƯỞNG', bubble: 'MƯA BONG BÓNG', mirror: 'MÊ CUNG GƯƠNG', cat: 'BẦY MÈO', hole: 'CHÂN TRỜI SỰ KIỆN' }[F.k]; const pt = ['sand', 'hole'].includes(F.k); return pt ? { aim: 'point', R: 420, shape: 'point', aoe: F.k === 'hole' ? 220 : 140, col: '244,114,182', tag: `${F.i} ${T}` } : { aim: 'dir', R: 300, shape: 'cone', half: 0.6, col: '244,114,182', tag: `${F.i} ${T}` }; }
    if (isMirror24(w) && !ownSet24(p) && id === 'meleeTech') return { aim: null, shape: 'selfaoe', aoe: 300, col: '224,242,254', tag: '🪞 2 ẢNH GƯƠNG CÙNG ĐÁNH' };
    if (isMirror24(w) && !ownSet24(p) && id === 'gunMod') return { aim: 'dir', R: 520, shape: 'cone', half: 0.3, col: '186,230,253', tag: '🌙 3 LOẠT · ĐẠN PHẢN CHIẾU' };
    if (w && w.id === 'STAFF' && id === 'meleeTech') return { aim: 'dir', R: 230, shape: 'cone', half: 0.35, col: '253,230,138', tag: `🦯 12 NHÁT THỌC${staffKi26(p) ? ' · KHÍ ' + staffKi26(p) : ''}` };
    if (w && w.id === 'UZI' && id === 'gunMod') return { aim: null, shape: 'selfaoe', aoe: 420, col: '253,224,71', tag: '🔫🔫 2 KHẨU · 2 MỤC TIÊU' };
    return _skillProfileR26(p, id);
};
HT_PROFILE.MUONHINH = { aim: 'point', R: 420, shape: 'point', aoe: 220, col: '244,114,182', tag: '🎰 QUAY 10 DẠNG → BẢN KHỔNG LỒ' };
const _ammoTextR26 = ammoText;
ammoText = function (w) { if (w && w.id === 'UZI' && w.hot26 && !w.reloading) return '🔥' + _ammoTextR26(w); return _ammoTextR26(w); };
Object.assign(GUN_P, { UZI: 'Nạp đúng nhịp: vạch xanh rộng hơn.' });
Object.assign(MELEE_P, { STAFF: 'Khởi đầu mỗi hiệp với 3 Khí.' });

/* ======================================================================================
 *  VẼ
 * ====================================================================================== */
function drawCat26(c, x, y, s, face, sleep) { c.save(); c.translate(x, y); c.scale(s * (face || 1), s); c.fillStyle = '#fdba74'; c.strokeStyle = '#7c2d12'; c.lineWidth = 0.8;
    c.beginPath(); c.ellipse(-2, 4, 8, 5, 0, 0, Math.PI * 2); c.fill(); c.stroke(); c.beginPath(); c.arc(5, -2, 5, 0, Math.PI * 2); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(1.5, -5.5); c.lineTo(2.5, -10); c.lineTo(5, -6.5); c.closePath(); c.moveTo(6, -6.5); c.lineTo(8.5, -10); c.lineTo(9.5, -5); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#7c2d12'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-9, 3); c.quadraticCurveTo(-14, -4, -10, -8); c.stroke();
    c.fillStyle = '#111'; if (sleep) { c.fillRect(3, -2.5, 2, 0.8); c.fillRect(6.5, -2.5, 2, 0.8); } else { c.beginPath(); c.arc(4, -2.5, 0.9, 0, Math.PI * 2); c.arc(7.5, -2.5, 0.9, 0, Math.PI * 2); c.fill(); } c.restore(); }
const _drawW2FxR26 = drawW2Fx;
drawW2Fx = function (now) {
    _drawW2FxR26(now);
    const c = ctx; c.save();
    W26.forEach(f => {
        if (!f) return; const o = players.find(q => q.id === f.owner); if (!o) return; const u = f.T ? 1 - Math.max(0, f.t) / f.T : 0;
        if (f.kind === 'slowTrail') { c.save(); c.globalAlpha = Math.min(1, f.t); c.lineCap = 'round'; c.strokeStyle = 'rgba(56,189,248,0.25)'; c.lineWidth = 40; c.beginPath(); c.moveTo(f.x1, f.y1); c.lineTo(f.x2, f.y2); c.stroke(); c.strokeStyle = 'rgba(224,242,254,0.5)'; c.lineWidth = 2; c.setLineDash([6, 8]); c.lineDashOffset = -now * 30; c.stroke(); c.setLineDash([]); c.restore(); }
        else if (f.kind === 'bigBlade') { c.save(); c.translate(f.x, f.y); c.rotate(f.a); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(125,211,252,0.35)'; c.beginPath(); c.arc(0, 0, f.stuck ? 22 + Math.sin(now * 8) * 3 : 16, 0, Math.PI * 2); c.fill(); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#e0f2fe'; c.beginPath(); c.moveTo(22, 0); c.lineTo(-4, -6); c.lineTo(-4, 6); c.closePath(); c.fill(); c.strokeStyle = '#0369a1'; c.lineWidth = 1.2; c.stroke(); c.fillStyle = '#0c4a6e'; c.fillRect(-14, -2.5, 10, 5); c.restore(); if (f.stuck) { c.save(); c.strokeStyle = 'rgba(125,211,252,0.6)'; c.setLineDash([4, 5]); c.beginPath(); c.arc(f.x, f.y, 95, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); c.restore(); } }
        else if (f.kind === 'puddle') { c.save(); c.globalAlpha = 1 - u; c.fillStyle = 'rgba(56,189,248,0.3)'; c.beginPath(); c.ellipse(f.x, f.y, f.R, f.R * 0.6, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = 'rgba(224,242,254,0.8)'; c.lineWidth = 2; c.stroke(); c.restore(); }
        else if (f.kind === 'eCut') { const e = players.find(q => q.id === f.tid); if (!e || !ok26(e)) return; c.save(); c.translate(e.x, e.y); c.rotate(f.a + Math.PI / 4); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(103,232,249,${0.5 + u * 0.5})`; c.lineWidth = 3 + u * 3; c.beginPath(); c.moveTo(-e.radius - 8, 0); c.lineTo(e.radius + 8, 0); c.stroke(); c.restore(); }
        else if (f.kind === 'sweep') { if (f.wait > 0 || o.hp <= 0 || !f.L) return; const x2 = o.x + Math.cos(f.a) * f.L, y2 = o.y + Math.sin(f.a) * f.L; c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; [[22, 0.25, '#e879f9'], [10, 0.6, '#f0abfc'], [3, 1, '#ffffff']].forEach(([wd, al, col]) => { c.strokeStyle = hexA(col, al); c.lineWidth = wd + Math.sin(now * 40) * 2; c.beginPath(); c.moveTo(o.x + Math.cos(f.a) * 18, o.y + Math.sin(f.a) * 18); c.lineTo(x2, y2); c.stroke(); }); c.fillStyle = 'rgba(240,171,252,0.6)'; c.beginPath(); c.arc(x2, y2, 10 + Math.sin(now * 30) * 3, 0, Math.PI * 2); c.fill(); c.restore(); }
        else if (f.kind === 'timeField') { const fade = Math.min(1, f.t * 2, (f.T - f.t) * 4); c.save(); c.globalAlpha = fade; c.fillStyle = 'rgba(252,211,77,0.12)'; c.beginPath(); c.arc(f.x, f.y, f.R, 0, Math.PI * 2); c.fill(); c.strokeStyle = 'rgba(252,211,77,0.7)'; c.lineWidth = 2; c.stroke(); for (let k = 0; k < 12; k++) { const t = k * Math.PI / 6; c.beginPath(); c.moveTo(f.x + Math.cos(t) * (f.R - 10), f.y + Math.sin(t) * (f.R - 10)); c.lineTo(f.x + Math.cos(t) * f.R, f.y + Math.sin(t) * f.R); c.stroke(); } c.lineWidth = 3; c.beginPath(); c.moveTo(f.x, f.y); c.lineTo(f.x + Math.cos(now * 0.6 - Math.PI / 2) * f.R * 0.5, f.y + Math.sin(now * 0.6 - Math.PI / 2) * f.R * 0.5); c.moveTo(f.x, f.y); c.lineTo(f.x + Math.cos(now * 3 - Math.PI / 2) * f.R * 0.75, f.y + Math.sin(now * 3 - Math.PI / 2) * f.R * 0.75); c.stroke(); f.frozen.forEach(b => { if (bullets.includes(b)) { c.strokeStyle = 'rgba(252,211,77,0.8)'; c.lineWidth = 1; c.beginPath(); c.arc(b.x, b.y, 6, 0, Math.PI * 2); c.stroke(); } }); c.restore(); }
        else if (f.kind === 'hBubble') { c.save(); c.strokeStyle = 'rgba(165,243,252,0.9)'; c.fillStyle = 'rgba(165,243,252,0.18)'; c.lineWidth = 1.8; c.beginPath(); c.arc(f.x, f.y, 10 + Math.sin(now * 10 + f.a) * 1.5, 0, Math.PI * 2); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.arc(f.x - 3, f.y - 3, 2.2, 0, Math.PI * 2); c.fill(); c.restore(); }
        else if (f.kind === 'mirrorWall') { const k = Math.min(1, f.t * 2, u * 8); c.save(); c.translate(f.x, f.y); c.rotate(f.a + Math.PI / 2); c.globalAlpha = k; const g = c.createLinearGradient(-f.L / 2, 0, f.L / 2, 0); g.addColorStop(0, 'rgba(186,230,253,0.5)'); g.addColorStop(0.5, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(186,230,253,0.5)'); c.fillStyle = g; c.fillRect(-f.L / 2, -4, f.L, 8); c.strokeStyle = '#94a3b8'; c.lineWidth = 1.5; c.strokeRect(-f.L / 2, -4, f.L, 8); const sx = ((now * 80) % (f.L + 20)) - f.L / 2 - 10; c.fillStyle = 'rgba(255,255,255,0.9)'; c.fillRect(sx, -4, 4, 8); c.restore(); }
        else if (f.kind === 'catRun') { drawCat26(c, f.x, f.y, f.sit > 0 ? 1.3 : 1.1, f.face, false); }
        else if (f.kind === 'bigHole') { const fade = Math.min(1, f.t * 2, (f.T - f.t) * 3); c.save(); c.globalAlpha = fade; const g = c.createRadialGradient(f.x, f.y, 10, f.x, f.y, f.R); g.addColorStop(0, 'rgba(0,0,0,0.9)'); g.addColorStop(0.25, 'rgba(46,16,101,0.6)'); g.addColorStop(1, 'rgba(76,29,149,0)'); c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y, f.R, 0, Math.PI * 2); c.fill(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 5; k++) { c.strokeStyle = `rgba(196,181,253,${0.5 - k * 0.08})`; c.lineWidth = 2.5; c.beginPath(); c.arc(f.x, f.y, 30 + k * 26, now * (3 + k) + k, now * (3 + k) + k + 2.2); c.stroke(); } c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000'; c.beginPath(); c.arc(f.x, f.y, 24, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#f0abfc'; c.lineWidth = 2; c.stroke(); c.restore(); }
        else if (f.kind === 'gShark') { c.save(); c.translate(f.x, f.y); c.rotate(f.a); c.fillStyle = 'rgba(30,64,175,0.35)'; c.beginPath(); c.ellipse(-30, 0, 60, 26, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#3b82f6'; c.strokeStyle = '#1e3a8a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-30, 10); c.quadraticCurveTo(-10, -60, 18, 10); c.closePath(); c.fill(); c.stroke(); c.fillStyle = 'rgba(224,242,254,0.7)'; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(20 + Math.random() * 10, (Math.random() - 0.5) * 40, 3, 0, Math.PI * 2); c.fill(); } c.restore(); }
        else if (f.kind === 'bread') { c.save(); c.translate(f.x, f.y + Math.sin(now * 3 + f.rot) * 2); c.rotate(f.rot); c.fillStyle = '#d97706'; c.strokeStyle = '#78350f'; c.lineWidth = 1; c.beginPath(); c.ellipse(0, 0, 12, 5, 0, 0, Math.PI * 2); c.fill(); c.stroke(); c.strokeStyle = '#fde68a'; c.beginPath(); for (let k = -1; k <= 1; k++) { c.moveTo(k * 6 - 2, -3); c.lineTo(k * 6 + 2, 3); } c.stroke(); c.restore(); }
        else if (f.kind === 'roulette') { if (o.hp <= 0) return; const spin = u < 0.85, i = spin ? Math.floor(now * 18) % 10 : f.res, F = MH23[i]; c.save(); c.translate(o.x, o.y - o.radius - 34); c.fillStyle = 'rgba(30,27,75,0.9)'; c.strokeStyle = '#f472b6'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 18, 0, Math.PI * 2); c.fill(); c.stroke(); c.font = '18px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(F.i, 0, 1); c.font = 'bold 10px sans-serif'; c.fillStyle = F.col; c.fillText(F.n, 0, 28); c.restore(); }
        else if (f.kind === 'baguette') { c.save(); c.translate(o.x, o.y); c.rotate(f.a); c.globalAlpha = 1 - u; c.fillStyle = '#d97706'; c.strokeStyle = '#78350f'; c.lineWidth = 2; c.beginPath(); c.ellipse(f.L / 2, 0, f.L / 2, 22, 0, 0, Math.PI * 2); c.fill(); c.stroke(); c.restore(); }
        else if (f.kind === 'mirrorImg') { c.save(); c.globalAlpha = (1 - u) * 0.75; c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(186,230,253,0.4)'; c.beginPath(); c.arc(f.x, f.y, o.radius, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#e0f2fe'; c.lineWidth = 2; c.stroke(); c.restore(); }
        else if (f.kind === 'vault') { if (o.hp <= 0) return; c.save(); c.translate(o.x, o.y + (o.airH || 0)); c.rotate(f.a + Math.PI / 2 - u * Math.PI * 0.8); wood(c, -2, -4, 4, 70, 2); c.restore(); }
        else if (f.kind === 'staffSpin') { c.save(); c.translate(o.x, o.y); c.globalCompositeOperation = 'lighter'; c.rotate(u * 9); const R = f.R * (0.6 + 0.4 * u); c.strokeStyle = `rgba(253,230,138,${0.75 * (1 - u)})`; c.lineWidth = 8 + f.ki * 3; c.beginPath(); c.arc(0, 0, R, 0, 4.4); c.stroke(); c.restore(); c.save(); c.translate(o.x, o.y); c.rotate(u * 18); wood(c, -R * 0.9, -2, R * 1.8, 4, 2); c.restore(); }
        else if (f.kind === 'giantStaff') { if (o.hp <= 0) return; const k = Math.min(1, u / 0.45), ang = f.a - (1 - k) * 1.4; c.save(); c.translate(o.x, o.y); c.rotate(ang); c.globalAlpha = u > 0.8 ? (1 - u) * 5 : 1; wood(c, 0, -7, f.L, 14, 6); metal(c, f.L - 18, -9, 16, 18, '#ca8a04', 3, 0.5); c.restore(); }
        else if (f.kind === 'fissure') { c.save(); c.globalAlpha = Math.min(1, f.t); const a = Math.atan2(f.y2 - f.y1, f.x2 - f.x1), L = dist(f.x1, f.y1, f.x2, f.y2); c.translate(f.x1, f.y1); c.rotate(a); c.strokeStyle = '#451a03'; c.lineWidth = 5; c.beginPath(); c.moveTo(20, 0); for (let x = 20; x <= L; x += 14) c.lineTo(x, Math.sin(x * 0.7) * 6); c.stroke(); c.strokeStyle = 'rgba(253,186,116,0.7)'; c.lineWidth = 2; c.stroke(); for (let x = 40; x < L; x += 40) { c.fillStyle = '#92400e'; c.beginPath(); c.moveTo(x - 8, 6); c.lineTo(x, -14 * Math.min(1, (f.T - f.t) * 6)); c.lineTo(x + 8, 6); c.closePath(); c.fill(); } c.restore(); }
    });
    players.forEach(p => {
        if (p.hp <= 0 || !ok26(p)) return;
        if (p.ltDive26) { const r = 170; c.save(); c.globalCompositeOperation = 'lighter'; for (let arm = 0; arm < 3; arm++) { c.strokeStyle = arm % 2 ? 'rgba(224,242,254,0.5)' : 'rgba(14,165,233,0.55)'; c.lineWidth = 3; c.beginPath(); for (let s = 0; s <= 1; s += 0.05) { const rr = r * (1 - s), t = arm * 2.09 + s * 5 + now * 5; c.lineTo(p.x + Math.cos(t) * rr, p.y + Math.sin(t) * rr); } c.stroke(); } c.restore(); c.save(); c.fillStyle = 'rgba(56,189,248,0.4)'; c.beginPath(); c.ellipse(p.x, p.y + 4, p.radius + 8, (p.radius + 8) * 0.45, 0, 0, Math.PI * 2); c.fill(); c.restore(); }
        if (p.esFort26) { c.save(); c.globalCompositeOperation = 'lighter'; const R = p.radius + 60; c.fillStyle = `rgba(96,165,250,${0.12 + Math.sin(now * 8) * 0.04})`; c.beginPath(); c.arc(p.x, p.y, R, 0, Math.PI * 2); c.fill(); c.strokeStyle = 'rgba(191,219,254,0.85)'; c.lineWidth = 2.5; c.stroke(); for (let k = 0; k < 6; k++) { const t = k * Math.PI / 3 + now * 0.5; c.beginPath(); c.moveTo(p.x + Math.cos(t) * R, p.y + Math.sin(t) * R); c.lineTo(p.x + Math.cos(t + Math.PI / 3) * R, p.y + Math.sin(t + Math.PI / 3) * R); c.stroke(); } c.font = 'bold 11px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#bfdbfe'; c.fillText(`🛡 ${p.esFort26.n}`, p.x, p.y - R - 4); c.restore(); }
        if (p.giant26) { c.save(); c.globalAlpha = 0.95; drawChick25(c, p.x, p.y - 18, 3.4, Math.cos(p.angle || 0) < 0 ? -1 : 1); c.restore(); }
        if ((p.dance26 || 0) > now26()) { c.save(); c.font = '13px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fbbf24'; c.fillText('♪ ♫', p.x + Math.sin(now * 10) * 8, p.y - p.radius - 18); c.restore(); }
        const w = getCurrentWeapon(p);
        if (w && w.id === 'UZI' && w.reloading && (p === localPlayer() || !p.isBot)) { const k = Math.min(1, (w.reloadT || 0) / (w.reloadTime || 1)), x = p.x - 26, y = p.y + p.radius + 12; c.save(); c.fillStyle = 'rgba(15,23,42,0.85)'; c.fillRect(x, y, 52, 6); const wd = has(p, 'gunMod') ? 0.05 : 0; c.fillStyle = 'rgba(74,222,128,0.85)'; c.fillRect(x + 52 * (0.42 - wd), y, 52 * (0.2 + 2 * wd), 6); c.fillStyle = '#fde047'; c.fillRect(x + 52 * k - 1, y - 2, 3, 10); c.strokeStyle = '#94a3b8'; c.lineWidth = 1; c.strokeRect(x, y, 52, 6); c.restore(); }
        if (w && w.id === 'UZI' && (p.uziHeat26 || 0) > 0.3) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(251,146,60,${(p.uziHeat26 - 0.3) * 0.5})`; const a = p.angle || 0; c.beginPath(); c.arc(p.x + Math.cos(a) * (p.radius + 14), p.y + Math.sin(a) * (p.radius + 14), 6, 0, Math.PI * 2); c.fill(); c.restore(); }
    });
    c.restore();
};
