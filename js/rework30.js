/** ==================== rework30: NÁ 3 ĐẠN · CUNG & MƯA TÊN · LÔI PHONG THƯƠNG NÉM · KHAI (KÍNH HOA THỦY NGUYỆT · KHAI + BẢN SAO) · KỸ NĂNG PHỤ HỖN LOẠN / ÁM NHẪN ====================
 * Mảng hiệu ứng riêng W30 (bước `step30`, vẽ trong drawW2Fx, gửi sang máy khách qua snapshot `fx30`).
 * Nút phụ chung `#ex30` / phím 4 (online msg `ex30`): Hỗn Loạn · Ám Nhẫn · Khai (cầm Kiếm Khai). Khai cầm Kính Hoa thường thì nút 🌙 cũ gọi bản sao.
 * Sát thương: đòn thường viết theo mốc 600 máu; kỹ năng (Bậc Thầy / Trang Bị Phụ / KTC) viết theo mốc 200 (tự ×3 nhờ SRC19.skill / asSkill26).
 */
const W30 = [];
const ok30 = e => !!e && e.hp > 0 && isFinite(e.x) && isFinite(e.y);
const pOf30 = id => players.find(q => q.id === id);
const inPh30 = (ph, fn) => (typeof inPh28 === 'function' ? inPh28(ph || 0, fn) : fn());
const foes30 = (o, x, y, R) => enemiesOf(o).filter(e => ok30(e) && !(e.air > 0) && dist(e.x, e.y, x, y) < R + (e.radius || 18));
function aimPt30(p, maxD, minD) { const a = aimDir(p), d = Math.max(minD || 60, Math.min(maxD, p.skillDist || maxD * 0.7)); return { a, x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d, d }; }
/** đặt thời hạn kỹ năng cho đúng (dùng khi tự xử lý kỹ năng) */
function skillTxt30(p, icon, name, col) { floatText(p.x, p.y - 52, `${icon} ${name}`, col || '#fde68a', 15); }

/* ======================================================================================
 *  1) NÁ CAO SU — 3 loại đạn KEO · NỔ · NẢY
 * ====================================================================================== */
const SL30 = [
    { k: 'keo', name: 'DÍNH', ic: '🟢', col: '#a3e635', col2: '#3f6212' },
    { k: 'no', name: 'NỔ', ic: '💥', col: '#fb923c', col2: '#9a3412' }
];
Object.assign(WEAPONS.SLINGSHOT, { magSize: 10, mag: 10, reserve: 30,
    desc: 'Ná bắn đá NẢY: viên nào cũng bật tường và bật sang địch kế bên (2 lần, cường hoá 3, đòn đặc biệt 4), mỗi lần nảy +10% sát thương. 2 loại đạn chỉ khác hiệu ứng khi trúng: 🟢 DÍNH (keo: chậm, 3 lớp = dính chặt) · 💥 NỔ (nổ lan mỗi lần trúng). Giữ rồi thả: ĐỔI sang loại đạn kia và tung ĐÒN ĐẶC BIỆT của loại đó (Bom Keo / Đá Nổ Chùm). Kỹ Thuật Cao: đổi đạn + CƯỜNG HOÁ 3 phát kế. Trang Bị Phụ theo loại đạn: Dính = Bẫy Keo · Nổ = Pháo Cối.' });
const slType30 = w => SL30[((w && w.ammo30) || 0) % SL30.length];
function slNext30(p, w, why) {
    w.ammo30 = (((w.ammo30 || 0) + 1) % SL30.length); const T = slType30(w);
    W30.push({ kind: 'slSwap', owner: p.id, col: T.col, ic: T.ic, t: 0.5, T: 0.5 });
    floatText(p.x, p.y - 46, `${T.ic} ĐẠN ${T.name}${why ? ' · ' + why : ''}`, T.col, 13); AudioSys.playAt('select', p.x, p.y, 0.35);
    return T;
}
function pellet30(p, x, y, a, o) {
    const f = Object.assign({ kind: 'pellet', owner: p.id, x, y, a, sp: 1500, d: 0, max: 520, r: 4, dmg: 26, type: 'keo', bounces: 0, big: false, emp: false, hit: new Set(), t: 2, trail: [] }, o);
    W30.push(f); return f;
}
function slFire30(p, w, ang, charge) {
    if (w.reloading || w.mag <= 0) { if (!w.reloading) startReload(p, w); return; }
    const big = charge >= 0.9; let T = slType30(w);
    if (big) T = slNext30(p, w, 'ĐÒN ĐẶC BIỆT');
    const emp = (w.emp30 || 0) > 0; if (emp) w.emp30--;
    const m = attackMult(p, w) * (emp ? 1.5 : 1), m0 = muzzle(p, w, ang);
    p.cooldown = (big ? 24 : 14) * p.fireRateMult; p.lastFireT = world.time; p.angle = ang; onAttack(p); p.stats.shots++; if (inBush(p.x, p.y)) p.st.exposed = 1.2;
    const base = { keo: 26, no: 22, nay: 26 }[T.k];
    const o = { type: T.k, big, emp, dmg: (big ? { keo: 46, no: 40, nay: 34 }[T.k] : base) * m, r: big ? 8 : emp ? 5.5 : 4, sp: big ? 1250 : 1500, max: big ? 560 : 520 };
    o.bounces = big ? 4 : emp ? 3 : 2; // ná: viên nào cũng nảy (tường + sang địch kế bên)
    pellet30(p, m0.x, m0.y, ang, o);
    if (!world.infiniteAmmo) w.mag--; if (w.mag <= 0) startReload(p, w);
    W27.push({ kind: 'slSnap', owner: p.id, t: 0.18, T: 0.18 }); AudioSys.playAt(big ? 'bow' : 'whip', p.x, p.y, big ? 0.6 : 0.35);
    if (big) { floatText(p.x, p.y - 62, { keo: '🟢 BOM KEO', no: '💥 ĐÁ NỔ CHÙM' }[T.k], T.col, 15); addShake(4); }
}
function glueHit30(o, e, n, big) {
    e.glue30 = (e.glue30 && e.glue30.until > world.time ? e.glue30.n : 0) + n; e.glue30 = { n: e.glue30, until: world.time + 3 };
    e.st.slow = Math.max(e.st.slow || 0, 1.4);
    if (e.glue30.n >= 3) { e.glue30 = null; e.st.root = Math.max(e.st.root || 0, big ? 1.4 : 1); floatText(e.x, e.y - 44, '🟢 DÍNH CHẶT!', '#a3e635', 13); AudioSys.playAt('ground', e.x, e.y, 0.3); }
}
function blast30(o, x, y, R, dmg, f) {
    foes30(o, x, y, R).forEach(e => dealDamage(e, dmg, o.id, { knock: 220, angle: Math.atan2(e.y - y, e.x - x) }));
    W30.push({ kind: 'boom', owner: o.id, x, y, R, col: (f && f.col) || '#fb923c', t: 0.45, T: 0.45 });
    spark(x, y, '#fdba74', 10, 260, 0.4, 2.5); smoke(x, y, 2, 'rgba(120,80,60,0.45)', 18); addShake(R > 90 ? 7 : 3); AudioSys.playAt('explosion', x, y, R > 90 ? 0.6 : 0.3);
    hitDecoysObs(o, x, y, R, dmg * 0.6);
}
function pelletEnd30(o, f) {
    if (f.type === 'no' && (f.big || !f.endHit)) { blast30(o, f.x, f.y, f.big ? 120 : f.emp ? 80 : 55, f.big ? 60 : f.emp ? 24 : 14); if (f.big) for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.6; W30.push({ kind: 'miniBoom', owner: o.id, x: f.x + Math.cos(a) * 90, y: f.y + Math.sin(a) * 90, delay: 0.2 + k * 0.08 }); } }
    if (f.type === 'keo' && (f.big || f.emp)) W30.push({ kind: 'gluePud', owner: o.id, x: f.x, y: f.y, R: f.big ? 110 : 60, t: f.big ? 3.5 : 2, T: f.big ? 3.5 : 2, hit: new Set() });
    if (f.type === 'keo' && !f.big && !f.emp) spark(f.x, f.y, '#a3e635', 5, 90, 0.3, 2);
}
function stepPellet30(o, f, dt) {
    f.trail.push(f.x, f.y); if (f.trail.length > 16) f.trail.splice(0, 2);
    const st = f.sp * dt, nx = f.x + Math.cos(f.a) * st, ny = f.y + Math.sin(f.a) * st;
    // trúng người: hiệu ứng theo loại đạn, rồi NẢY sang địch gần nhất chưa trúng (mọi viên ná đều nảy)
    for (const e of enemiesOf(o)) {
        if (!ok30(e) || f.hit.has(e.id) || e.air > 0 || segDist(e.x, e.y, f.x, f.y, nx, ny) > (e.radius || 18) + f.r) continue;
        f.hit.add(e.id); const ang = f.a, dmg = f.dmg * (1 + 0.1 * (f.nb || 0));
        if (f.type === 'keo') { dealDamage(e, dmg, o.id, { knock: 70, angle: ang }); glueHit30(o, e, f.big ? 3 : f.emp ? 2 : 1, f.big); spark(e.x, e.y, '#a3e635', 6, 160, 0.3, 2); }
        else { dealDamage(e, dmg, o.id, { knock: 120, angle: ang }); blast30(o, e.x, e.y, f.big ? 90 : f.emp ? 65 : 45, f.big ? 30 : f.emp ? 16 : 10); }
        AudioSys.playAt('ricochet', e.x, e.y, 0.3);
        const nxt = enemiesOf(o).filter(q => ok30(q) && !f.hit.has(q.id) && dist(q.x, q.y, e.x, e.y) < 280).sort((a, b) => dist(a.x, a.y, e.x, e.y) - dist(b.x, b.y, e.x, e.y))[0];
        if (f.bounces > 0 && nxt) { f.bounces--; f.nb = (f.nb || 0) + 1; f.x = e.x; f.y = e.y; f.a = Math.atan2(nxt.y - e.y, nxt.x - e.x); f.d = Math.max(0, f.d - 200); if (f.big) f.r = Math.min(13, f.r + 1); return false; }
        if (f.bounces > 0) { f.bounces--; f.nb = (f.nb || 0) + 1; f.x = e.x; f.y = e.y; f.a += Math.PI + (Math.random() - 0.5) * 1.2; return false; }
        f.x = e.x; f.y = e.y; f.endHit = true; pelletEnd30(o, f); return true;
    }
    // tường: nảy (hết lượt nảy mới dừng)
    if (pointInObstacle(nx, ny, f.r) || nx < 4 || ny < 4 || nx > MAP_W - 4 || ny > MAP_H - 4) {
        if (f.bounces > 0) {
            const hx = pointInObstacle(nx, f.y, f.r) || nx < 4 || nx > MAP_W - 4, hy = pointInObstacle(f.x, ny, f.r) || ny < 4 || ny > MAP_H - 4;
            if (hx || !hy) f.a = Math.PI - f.a; if (hy) f.a = -f.a;
            f.bounces--; f.nb = (f.nb || 0) + 1; f.hit.clear(); spark(f.x, f.y, f.type === 'keo' ? '#a3e635' : '#fdba74', 4, 120, 0.25, 2); AudioSys.playAt('ricochet', f.x, f.y, 0.2); return false;
        }
        pelletEnd30(o, f); return true;
    }
    f.x = nx; f.y = ny; f.d += st;
    if (f.d >= f.max) { pelletEnd30(o, f); return true; }
    return false;
}
// Trang Bị Phụ theo loại đạn
function slMod30(p, w) {
    const T = slType30(w), P = aimPt30(p, 420, 100);
    if (T.k === 'keo') { // BẪY KEO: 3 bẫy dọc hướng ngắm
        [0.35, 0.65, 1].forEach((k, i) => { const x = p.x + Math.cos(P.a) * P.d * k, y = p.y + Math.sin(P.a) * P.d * k; if (!pointInObstacle(x, y, 10)) W30.push({ kind: 'glueTrap', owner: p.id, x, y, R: 46, t: 9, T: 9, arm: 0.4 + i * 0.1, sk: true }); });
        skillTxt30(p, '🟢', 'BẪY KEO', '#a3e635'); AudioSys.playAt('throw', p.x, p.y, 0.5);
    } else if (T.k === 'no') { // PHÁO CỐI ĐÁ: bắn vòng cung → nổ lớn
        W30.push({ kind: 'mortar', owner: p.id, x0: p.x, y0: p.y, x: P.x, y: P.y, t: 0.75, T: 0.75, sk: true });
        zones.push({ type: 'artyWarn', x: P.x, y: P.y, r: 150, t: 0.75, maxT: 0.75, owner: p.id, tick: 0 });
        skillTxt30(p, '💥', 'PHÁO CỐI ĐÁ', '#fb923c'); AudioSys.playAt('cannon', p.x, p.y, 0.5);
    } else { // BI LOẠN XẠ: 7 bi nảy
        const m0 = muzzle(p, w, P.a);
        for (let k = 0; k < 7; k++) pellet30(p, m0.x, m0.y, P.a + (k - 3) * 0.14, { type: 'nay', dmg: 6, r: 4.5, bounces: 6, max: 900, sp: 1300, sk: true });
        skillTxt30(p, '🔵', 'BI LOẠN XẠ', '#60a5fa'); AudioSys.playAt('bow', p.x, p.y, 0.6);
    }
}
// Kỹ Thuật Cao: đổi đạn + cường hoá 3 phát kế (nạp đầy)
function slUlt30(p) {
    const w = getCurrentWeapon(p); if (!w || w.id !== 'SLINGSHOT') return;
    const T = slNext30(p, w, 'CƯỜNG HOÁ ×3'); w.emp30 = 3; w.mag = typeof effMag === 'function' ? effMag(p, w) : w.magSize; w.reloading = false;
    W30.push({ kind: 'slEmp', owner: p.id, col: T.col, t: 0.8, T: 0.8 }); ring(p.x, p.y, 10, 90, T.col, 0.5, 5); AudioSys.playAt('shield_up', p.x, p.y, 0.5);
}

/* ======================================================================================
 *  2) CUNG — vẽ lại cung + mũi tên, MƯA TÊN làm lại (tên rơi thật, cắm xuống đất)
 * ====================================================================================== */
ART2.BOW = (c, w, r, x0, ch, now, p) => {
    const pull = (ch || 0) * 11, full = (ch || 0) >= 0.98, R = 17, L = 1.32;
    // thân cung cong kép (recurve): gỗ sẫm + viền sáng
    c.lineCap = 'round';
    c.strokeStyle = '#2b1a0c'; c.lineWidth = 6.5; c.beginPath(); c.arc(r + 1, 0, R, -L, L); c.stroke();
    const g = c.createLinearGradient(r, -R, r, R); g.addColorStop(0, '#d6a25b'); g.addColorStop(0.5, '#8a5a2b'); g.addColorStop(1, '#d6a25b');
    c.strokeStyle = g; c.lineWidth = 3.8; c.beginPath(); c.arc(r + 1, 0, R, -L, L); c.stroke();
    // đầu cung uốn ngược
    [-1, 1].forEach(s => { const tx = r + 1 + Math.cos(L) * R, ty = s * Math.sin(L) * R; c.strokeStyle = '#d6a25b'; c.lineWidth = 3; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx - 1, ty + s * 5, tx - 5, ty + s * 6); c.stroke(); });
    c.fillStyle = '#1f2937'; c.fillRect(r + R - 2, -3.5, 4, 7); c.fillStyle = '#b91c1c'; c.fillRect(r + R - 1.5, -2.5, 3, 5); // tay cầm bọc da
    const tx = r + 1 + Math.cos(L) * R - 5, ty = Math.sin(L) * R + 6;
    c.strokeStyle = full ? '#ecfccb' : '#f8fafc'; c.lineWidth = full ? 1.6 : 1; c.beginPath(); c.moveTo(tx, -ty); c.lineTo(r + 4 - pull, 0); c.lineTo(tx, ty); c.stroke();
    if (full) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(190,242,100,${0.35 + 0.25 * Math.sin(now * 18)})`; c.lineWidth = 5; c.beginPath(); c.moveTo(tx, -ty); c.lineTo(r + 4 - pull, 0); c.lineTo(tx, ty); c.stroke(); c.restore(); }
    if (p && (p.aiming || ch > 0)) { // mũi tên đặt trên dây
        const ax = r + 4 - pull;
        c.fillStyle = '#7c5a32'; c.fillRect(ax, -1, 30, 2);
        c.fillStyle = '#e5e7eb'; c.beginPath(); c.moveTo(ax + 29, -3.6); c.lineTo(ax + 37, 0); c.lineTo(ax + 29, 3.6); c.closePath(); c.fill();
        c.fillStyle = '#dc2626'; c.beginPath(); c.moveTo(ax + 1, -1); c.lineTo(ax + 7, -1); c.lineTo(ax + 3, -5); c.closePath(); c.fill(); c.beginPath(); c.moveTo(ax + 1, 1); c.lineTo(ax + 7, 1); c.lineTo(ax + 3, 5); c.closePath(); c.fill();
        if (full) { c.save(); c.globalCompositeOperation = 'lighter'; const gg = c.createRadialGradient(ax + 33, 0, 0, ax + 33, 0, 12); gg.addColorStop(0, 'rgba(236,252,203,0.9)'); gg.addColorStop(1, 'rgba(163,230,53,0)'); c.fillStyle = gg; c.beginPath(); c.arc(ax + 33, 0, 12, 0, Math.PI * 2); c.fill(); c.restore(); }
    }
};
// mũi tên đang bay: thân gỗ, mũi thép, lông vũ đỏ; tên nạp đầy phát sáng xanh lá
const _drawSpecialBulletR30 = drawSpecialBullet;
drawSpecialBullet = function (b, now) {
    if (!b || !b.arrow) return _drawSpecialBulletR30(b, now);
    const c = ctx, big = (b.size || 2.5) >= 3.8 || b.pierce;
    c.save(); c.translate(b.x, b.y); c.rotate(b.angle);
    if (big) { c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(-46, 0, 6, 0); g.addColorStop(0, 'rgba(163,230,53,0)'); g.addColorStop(1, 'rgba(217,249,157,0.55)'); c.fillStyle = g; c.fillRect(-46, -4, 52, 8); c.globalCompositeOperation = 'source-over'; }
    else { c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-34, 0); c.lineTo(-20, 0); c.stroke(); }
    c.fillStyle = '#8b6a3e'; c.fillRect(-20, -1, 22, 2);
    c.fillStyle = big ? '#ecfccb' : '#e5e7eb'; c.beginPath(); c.moveTo(2, -3.2); c.lineTo(9, 0); c.lineTo(2, 3.2); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 0.6; c.stroke();
    c.fillStyle = big ? '#84cc16' : '#dc2626';
    c.beginPath(); c.moveTo(-20, -1); c.lineTo(-13, -1); c.lineTo(-17, -5); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-20, 1); c.lineTo(-13, 1); c.lineTo(-17, 5); c.closePath(); c.fill();
    c.restore(); return true;
};
/** MƯA TÊN: khoá vùng 0.45s, rồi ~40 mũi tên rơi xiên từ trời, cắm xuống đất; sát thương theo nhịp như cũ */
function arrowRain30(p, x, y, o) {
    o = Object.assign({ R: 125, T: 1.25, lock: 0.45, dmg: 9, tick: 0.12, n: 42, slow: 0 }, o || {});
    const f = { kind: 'volley', owner: p.id, x, y, R: o.R, lock: o.lock, t: o.lock + o.T + 0.9, T: o.lock + o.T + 0.9, dur: o.T, dmg: o.dmg, tick: 0, tk: o.tick, slow: o.slow, arrows: [], sk: true, wind: (Math.random() - 0.5) * 0.5 };
    for (let i = 0; i < o.n; i++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * o.R; f.arrows.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, at: o.lock + Math.random() * o.T, fall: 0.32, rot: (Math.random() - 0.5) * 0.4 }); }
    W30.push(f); AudioSys.playAt('bow', p.x, p.y, 0.6);
    skillTxt30(p, '🏹', 'MƯA TÊN', '#bef264');
    return f;
}
function stepVolley30(o, f, dt) {
    const el = f.T - f.t;
    if (el >= f.lock && el <= f.lock + f.dur) {
        f.tick -= dt;
        if (f.tick <= 0) { f.tick = f.tk; foes30(o, f.x, f.y, f.R).forEach(e => { dealDamage(e, f.dmg, o.id, { angle: Math.PI / 2, knock: 20, noCharge: true }); if (f.slow) e.st.slow = Math.max(e.st.slow || 0, 0.4); }); }
    }
    f.arrows.forEach(A => { if (!A.done && el >= A.at + A.fall) { A.done = true; if (Math.random() < 0.35) spark(A.x, A.y, '#d6d3d1', 2, 60, 0.2, 1.5); if (Math.random() < 0.12) AudioSys.playAt('ground', A.x, A.y, 0.08); } });
    return f.t <= 0;
}
const _gunModR30 = gunModCast;
gunModCast = function (p) {
    const w = getCurrentWeapon(p);
    if (w && w.id === 'BOW' && !isMirror24(w)) { const P = aimPt30(p, 600, 120); return arrowRain30(p, P.x, P.y); }
    if (w && w.id === 'SLINGSHOT') return slMod30(p, w);
    return _gunModR30(p);
};

/* ======================================================================================
 *  3) LÔI PHONG THƯƠNG — PHÁ THIÊN làm lại: xuyên mạnh, sét xích, nổ lớn, BÃO SẤM tại chỗ rơi, nhặt lại được
 * ====================================================================================== */
WEAPONS.THUNDERSPEAR.desc = 'Thương sấm gió: đâm xa (sét nhảy sang 1 địch gần), đòn thứ 3 kèm GIÓ CUỐN. Giữ rồi thả: PHÁ THIÊN — phóng thương XUYÊN (140 + sét xích 2 địch), cắm xuống nổ SẤM (tới 220, choáng), để lại BÃO SẤM 3 giây. Thương cắm đất 8 giây: chạy tới NHẶT LẠI được (không nhặt kịp là mất).';
function tsThrow30(p, w, ang) {
    meleeBook(p, w, ang, 34); const m = attackMult(p, w) * (p.meleeMult || 1);
    W30.push({ kind: 'tSpear30', owner: p.id, x: p.x + Math.cos(ang) * 22, y: p.y + Math.sin(ang) * 22, a: ang, d: 0, max: 1000, sp: 1750, hit: new Set(), zap: 0, m, wep: w });
    const i = p.inventory.indexOf(w); if (i >= 0) p.inventory[i] = { ...WEAPONS.NONE };
    addShake(8); flash('#bfdbfe', 0.15); AudioSys.playAt('throw', p.x, p.y, 0.9); AudioSys.playAt('zap', p.x, p.y, 0.7);
    floatText(p.x, p.y - 52, '🔱 PHÁ THIÊN!', '#bfdbfe', 17);
}
function stepTSpear30(o, f, dt) {
    if (f.stuck) { // cắm đất: chờ nhặt lại
        if (o.hp > 0 && dist(o.x, o.y, f.x, f.y) < 46 + o.radius) {
            const i = o.inventory.findIndex(q => !q || q.id === 'NONE');
            if (i >= 0) { o.inventory[i] = f.wep && f.wep.id === 'THUNDERSPEAR' ? f.wep : makeWeapon('THUNDERSPEAR', o); floatText(o.x, o.y - 46, '🔱 NHẶT LẠI THƯƠNG', '#bfdbfe', 14); AudioSys.playAt('clang', o.x, o.y, 0.5); return true; }
        }
        return f.t <= 0;
    }
    const st = f.sp * dt, nx = f.x + Math.cos(f.a) * st, ny = f.y + Math.sin(f.a) * st;
    enemiesOf(o).forEach(e => {
        if (!ok30(e) || f.hit.has(e.id) || segDist(e.x, e.y, f.x, f.y, nx, ny) > (e.radius || 18) + 20) return;
        f.hit.add(e.id); dealDamage(e, 140 * f.m, o.id, { knock: 340, angle: f.a }); e.stun = Math.max(e.stun || 0, 0.6);
        beams.push({ x1: e.x + 14, y1: e.y - 280, x2: e.x, y2: e.y, life: 0.35, maxLife: 0.35, color: '#e0f2fe', zig: 1 }); hitStop(0.06);
        enemiesOf(o).filter(q => ok30(q) && q !== e && dist(q.x, q.y, e.x, e.y) < 220).slice(0, 2).forEach(q => { beams.push({ x1: e.x, y1: e.y, x2: q.x, y2: q.y, life: 0.3, maxLife: 0.3, color: '#93c5fd', zig: 1 }); dealDamage(q, 40 * f.m, o.id, { knock: 80 }); });
        AudioSys.playAt('zap', e.x, e.y, 0.6);
    });
    f.zap -= dt; if (f.zap <= 0) { f.zap = 0.05; beams.push({ x1: f.x, y1: f.y - 50, x2: f.x - Math.cos(f.a) * 50, y2: f.y - Math.sin(f.a) * 50, life: 0.15, maxLife: 0.15, color: '#93c5fd', zig: 1 }); }
    if (pointInObstacle(nx, ny, 4) || f.d + st >= f.max || nx < 8 || ny < 8 || nx > MAP_W - 8 || ny > MAP_H - 8) {
        foes30(o, f.x, f.y, 175).forEach(e => { const k = 1 - Math.min(1, dist(e.x, e.y, f.x, f.y) / 175) * 0.45; dealDamage(e, 220 * k * f.m, o.id, { knock: 480, angle: Math.atan2(e.y - f.y, e.x - f.x) }); e.stun = Math.max(e.stun || 0, 1.2); });
        W27.push({ kind: 'thunder', owner: o.id, x: f.x, y: f.y, R: 175, t: 0.9, T: 0.9 });
        W30.push({ kind: 'storm30', owner: o.id, x: f.x, y: f.y, R: 150, t: 3, T: 3, tick: 0, m: f.m });
        for (let k = 0; k < 6; k++) beams.push({ x1: f.x + (Math.random() - 0.5) * 80, y1: f.y - 340, x2: f.x + (Math.random() - 0.5) * 30, y2: f.y, life: 0.45, maxLife: 0.45, color: '#e0f2fe', zig: 1 });
        flash('#e0f2fe', 0.25); addShake(16); hitStop(0.08); AudioSys.playAt('explosion', f.x, f.y, 0.9); AudioSys.playAt('zap', f.x, f.y, 1);
        if (f.noStick) return true;
        f.stuck = true; f.t = 8; f.T = 8; return false;
    }
    f.x = nx; f.y = ny; f.d += st; return false;
}
function stepStorm30(o, f, dt) {
    f.tick -= dt;
    if (f.tick <= 0) { f.tick = 0.25; foes30(o, f.x, f.y, f.R).forEach(e => { dealDamage(e, 12 * f.m, o.id, { knock: 0, noCharge: true }); e.st.slow = Math.max(e.st.slow || 0, 0.4); }); const a = Math.random() * 6.28, r = Math.random() * f.R; beams.push({ x1: f.x + Math.cos(a) * r + 10, y1: f.y + Math.sin(a) * r - 200, x2: f.x + Math.cos(a) * r, y2: f.y + Math.sin(a) * r, life: 0.2, maxLife: 0.2, color: '#bfdbfe', zig: 1 }); }
    return f.t <= 0;
}

/* ======================================================================================
 *  4) KHAI — KÍNH HOA THỦY NGUYỆT · KHAI (kiếm gương) + BẢN SAO tự chiến đấu
 * ====================================================================================== */
WEAPONS.KHAI = { id: 'KHAI', name: 'Kính Hoa Thủy Nguyệt · Khai', icon: '🪞', type: 'MELEE', mode: 'charge', chargeTime: 0.7, aim: 'arc', color: '#e0f2fe', damage: 34, fireRate: 20, range: 125, durability: 999, maxDurability: 999, moveScale: 1.02, width: 5, len: 58, tier: 5,
    desc: 'Kiếm gương độc quyền của KHAI. Chém 3 nhát, mỗi nhát trúng +1 KÍNH LỰC (tối đa 12). Giữ rồi thả: KÍNH HOA TRẢM — sóng gương xuyên, mạnh theo Kính Lực (≥8: mọi bản sao lao chém theo). Nút 🪞 (phím 4): TRIỆU BẢN SAO — kiếm gọi tối đa 2, Kính Hoa thường gọi 1 (tổng 3). Bản sao cầm vũ khí sao chép của địch gần nhất và tự chiến đấu.' };
const KHAI_MAX30 = { khai: 2, khtn: 1 };
const clones30 = (p, src) => W30.filter(f => f && f.kind === 'kclone' && f.owner === p.id && (!src || f.src === src));
// thẻ Khai: túi 1 = Kiếm Khai, túi 2 = Kính Hoa thường
Object.assign(EXCL27.khai, { weps: ['KHAI', 'KHTN'], ok: w => !!w && (w.id === 'KHAI' || isMirror24(w)),
    desc: 'Chỉ xuất hiện ở LẦN CHỌN ĐẦU TIÊN. Túi 1: KÍNH HOA THỦY NGUYỆT · KHAI (kiếm gương độc quyền, tích KÍNH LỰC, giữ thả Kính Hoa Trảm). Túi 2: KÍNH HOA THỦY NGUYỆT thường. Nút 🪞 (phím 4): TRIỆU BẢN SAO tự chiến đấu như một người chơi (Kiếm Khai gọi 2, Kính Hoa gọi 1 — tối đa 3). Bộ kỹ năng riêng: Bậc Thầy KÍNH ẢNH HOÁN VỊ (đổi chỗ với bản sao) · Trang Bị Phụ THỦY NGUYỆT ẤN (ấn trăng: địch chậm, bản sao dồn đánh ×1.4) · Kỹ Thuật Cao VẠN KÍNH QUY TÂM (8 tấm gương khép lại rồi vỡ). Nội tại: mỗi lần đổi bản sao / triệu bản sao +1 ÁNH GƯƠNG (tối đa 5, +6% sát thương mỗi tầng); bị đánh 25% hoá ẢO ẢNH né đòn. +100 máu.' });
CARDS.khaiCard.desc = EXCL27.khai.desc; ADVANTAGES.khaiAdv.desc = EXCL27.khai.desc;
const _exclArmR30 = exclArm27;
exclArm27 = function (p) {
    const r = _exclArmR30(p);
    if (isKhai27(p)) { const inv = p.inventory || []; if (!(inv.length === 2 && inv[0] && inv[0].id === 'KHAI' && isMirror24(inv[1]))) { p.inventory = [_makeWeaponX27('KHAI', p), _makeWeaponX27('KHTN', p)]; p.weaponIdx = 0; } }
    return r;
};
function khaiGain30(p, n) { const k0 = p.kl30 || 0; p.kl30 = Math.min(12, k0 + n); if (p.kl30 >= 12 && k0 < 12 && !p.isBot) floatText(p.x, p.y - 60, '🪞 KÍNH LỰC ĐẦY', '#e0f2fe', 13); }
function khaiFire30(p, w, ang, charge) {
    const m = attackMult(p, w) * (p.meleeMult || 1);
    if (charge >= 0.9) { // KÍNH HOA TRẢM
        const k = p.kl30 || 0; meleeBook(p, w, ang, 34); p.kl30 = 0;
        W30.push({ kind: 'kWave', owner: p.id, x: p.x + Math.cos(ang) * 20, y: p.y + Math.sin(ang) * 20, a: ang, sp: 950, d: 0, max: 520, W: 60 + k * 5, dmg: (48 + 14 * k) * m, hit: new Set(), k });
        if (k >= 8) clones30(p).forEach(c => { c.dashA = ang; c.dashT = 0.3; c.cd = 0; });
        floatText(p.x, p.y - 52, `🪞 KÍNH HOA TRẢM${k ? ' ×' + k : ''}`, '#e0f2fe', 15); addShake(5 + k * 0.5); AudioSys.playAt('glass', p.x, p.y, 0.6); AudioSys.playAt('whoosh', p.x, p.y, 0.6);
        return;
    }
    const now = world.time, n = (p.kh30N = now - (p.kh30T || -9) < 1.2 ? ((p.kh30N || 0) % 3) + 1 : 1); p.kh30T = now;
    meleeBook(p, w, ang, n === 3 ? 30 : 20);
    const R = n === 3 ? 140 : 125, half = n === 3 ? 1.4 : 1.1;
    slashes.push({ x: p.x, y: p.y, ownerId: p.id, angle: ang, range: R + p.radius, color: n === 3 ? '#f9a8d4' : '#e0f2fe', width: n === 3 ? 18 : 13, life: 0.22, maxLife: 0.22, swing: n === 2 ? -1 : 1, line: false });
    const hit = arcFoes(p, ang, R, half);
    hit.forEach(e => { dealDamage(e, (n === 3 ? 48 : 34) * m, p.id, { melee: true, knock: n === 3 ? 260 : 120, angle: Math.atan2(e.y - p.y, e.x - p.x) }); spark(e.x, e.y, '#e0f2fe', 5, 200, 0.3, 2); });
    if (hit.length) { khaiGain30(p, hit.length); hitStop(0.04); }
    if (n === 3) W30.push({ kind: 'shards', owner: p.id, x: p.x + Math.cos(ang) * 70, y: p.y + Math.sin(ang) * 70, t: 0.5, T: 0.5, seed: Math.random() * 99 });
    AudioSys.playAt(n === 3 ? 'glass' : 'swing', p.x, p.y, 0.45);
    hitDecoysObs(p, p.x + Math.cos(ang) * 70, p.y + Math.sin(ang) * 70, 50, 30);
}
function stepKWave30(o, f, dt) {
    const st = f.sp * dt, nx = f.x + Math.cos(f.a) * st, ny = f.y + Math.sin(f.a) * st;
    enemiesOf(o).forEach(e => { if (!ok30(e) || f.hit.has(e.id) || segDist(e.x, e.y, f.x, f.y, nx, ny) > (e.radius || 18) + f.W / 2) return; f.hit.add(e.id); dealDamage(e, f.dmg, o.id, { knock: 260, angle: f.a }); e.st.slow = Math.max(e.st.slow || 0, 0.8); spark(e.x, e.y, '#f9a8d4', 8, 240, 0.35, 2.5); hitStop(0.05); });
    f.x = nx; f.y = ny; f.d += st;
    return f.d >= f.max || pointInObstacle(nx, ny, 6);
}
/** chọn vũ khí cho bản sao: chép của địch gần nhất, không có thì ngẫu nhiên */
function cloneWep30(o, x, y) {
    const pool = khtnPool24();
    const e = enemiesOf(o).filter(ok30).sort((a, b) => dist(a.x, a.y, x, y) - dist(b.x, b.y, x, y))[0], ew = e && getCurrentWeapon(e);
    let id = ew && pool.includes(ew.id) ? ew.id : pool[Math.floor(Math.random() * pool.length)] || 'KATANA';
    if (!WEAPONS[id]) id = 'KATANA';
    return { id, from: ew && ew.id === id ? pName24(e) : '' };
}
function khaiSummon30(p, src, o) {
    if (!p || p.hp <= 0) return false;
    o = o || {};
    if (!o.tmp) {
        if (clones30(p).filter(c => !c.tmp).length >= 3) { if (!p.isBot) floatText(p.x, p.y - 34, '🪞 Đủ 3 bản sao', '#94a3b8', 12); return false; }
        if (clones30(p, src).length >= KHAI_MAX30[src]) { if (!p.isBot) floatText(p.x, p.y - 34, src === 'khai' ? '🪞 Kiếm Khai đã gọi đủ 2 bản sao' : '🪞 Kính Hoa đã gọi 1 bản sao', '#94a3b8', 12); return false; }
        if ((p.ex30Cd || 0) > 0) { if (!p.isBot) floatText(p.x, p.y - 34, `🪞 ${Math.ceil(p.ex30Cd)}s`, '#94a3b8', 12); return false; }
        p.ex30Cd = 4;
    }
    const a = (o.a !== undefined ? o.a : Math.random() * 6.28), sp = umbFreeSpot(p, o.x !== undefined ? o.x : p.x + Math.cos(a) * 60, o.y !== undefined ? o.y : p.y + Math.sin(a) * 60);
    const W = cloneWep30(p, sp.x, sp.y), WW = WEAPONS[W.id];
    const melee = !WW || WW.type === 'MELEE' || WW.type === 'SHIELD';
    W30.push({ kind: 'kclone', owner: p.id, src, tmp: !!o.tmp, x: sp.x, y: sp.y, wid: W.id, melee, t: o.tmp ? 5 : 12, T: o.tmp ? 5 : 12, cd: 0.5, ang: p.angle || 0, str: Math.random() < 0.5 ? -1 : 1, strT: 0, seed: Math.random() * 9, col: p.color });
    if (!o.tmp) { const s0 = p.khaiSt27 || 0; p.khaiSt27 = Math.min(5, s0 + 1); }
    W30.push({ kind: 'shards', owner: p.id, x: sp.x, y: sp.y, t: 0.45, T: 0.45, seed: Math.random() * 99 });
    if (!o.tmp) floatText(sp.x, sp.y - 40, `🪞 BẢN SAO · ${(WW && WW.name) || W.id}${W.from ? ' (của ' + W.from + ')' : ''}`, '#e0f2fe', 12);
    AudioSys.playAt('glass', sp.x, sp.y, 0.5); AudioSys.playAt('magic', sp.x, sp.y, 0.3);
    return true;
}
function cloneMove30(f, vx, vy, dt) {
    const nx = f.x + vx * dt, ny = f.y + vy * dt;
    if (!pointInObstacle(nx, ny, 15)) { f.x = nx; f.y = ny; return; }
    if (!pointInObstacle(nx, f.y, 15)) f.x = nx; else if (!pointInObstacle(f.x, ny, 15)) f.y = ny; else f.str *= -1;
    f.x = Math.max(16, Math.min(MAP_W - 16, f.x)); f.y = Math.max(16, Math.min(MAP_H - 16, f.y));
}
function stepClone30(o, f, dt) {
    if (o.hp <= 0) { W30.push({ kind: 'shards', owner: o.id, x: f.x, y: f.y, t: 0.5, T: 0.5, seed: 1 }); return true; }
    f.cd -= dt; f.strT -= dt; if (f.strT <= 0) { f.strT = 0.5 + Math.random() * 0.9; f.str = Math.random() < 0.5 ? -1 : 1; }
    const seal = W30.find(z => z && z.kind === 'kSeal' && z.owner === o.id);
    const cand = enemiesOf(o).filter(e => ok30(e) && dist(e.x, e.y, f.x, f.y) < 680);
    let e = null;
    if (seal) e = cand.filter(q => dist(q.x, q.y, seal.x, seal.y) < seal.R + 20).sort((a, b) => dist(a.x, a.y, f.x, f.y) - dist(b.x, b.y, f.x, f.y))[0];
    if (!e) e = cand.sort((a, b) => dist(a.x, a.y, f.x, f.y) - dist(b.x, b.y, f.x, f.y))[0];
    const SP = 255;
    // lao chém theo Kính Hoa Trảm
    if (f.dashT > 0) { f.dashT -= dt; cloneMove30(f, Math.cos(f.dashA) * 900, Math.sin(f.dashA) * 900, dt); foes30(o, f.x, f.y, 40).forEach(q => { if (!f.dhit) f.dhit = new Set(); if (f.dhit.has(q.id)) return; f.dhit.add(q.id); dealDamage(q, 40, o.id, { melee: true, clone30: true, knock: 200, angle: f.dashA }); }); if (f.dashT <= 0) f.dhit = null; return f.t <= 0; }
    if (!e) { // về cạnh chủ
        const a = world.time * 0.8 + f.seed, tx = o.x + Math.cos(a) * 70, ty = o.y + Math.sin(a) * 70, d = dist(f.x, f.y, tx, ty);
        if (d > 8) cloneMove30(f, (tx - f.x) / d * Math.min(SP, d * 4), (ty - f.y) / d * Math.min(SP, d * 4), dt);
        f.ang = o.angle; return f.t <= 0;
    }
    const d = dist(f.x, f.y, e.x, e.y), a = Math.atan2(e.y - f.y, e.x - f.x); f.ang = a;
    // né đạn như bot
    const th = typeof botThreat29 === 'function' ? botThreat29({ x: f.x, y: f.y, id: o.id, radius: 16, phase26: o.phase26 }, 2) : null;
    let vx = 0, vy = 0;
    if (th) { vx = th.nx * SP * 1.3; vy = th.ny * SP * 1.3; }
    else if (f.melee) { const k = d > 50 ? 1 : -0.3; vx = Math.cos(a) * SP * k + -Math.sin(a) * f.str * SP * 0.35; vy = Math.sin(a) * SP * k + Math.cos(a) * f.str * SP * 0.35; }
    else { const want = 270, rad = d > want + 60 ? 1 : d < want - 60 ? -1 : 0; vx = (Math.cos(a) * rad * 0.8 - Math.sin(a) * f.str) * SP * 0.85; vy = (Math.sin(a) * rad * 0.8 + Math.cos(a) * f.str) * SP * 0.85; }
    cloneMove30(f, vx, vy, dt);
    if (f.cd <= 0) {
        const inSeal = seal && dist(e.x, e.y, seal.x, seal.y) < seal.R + 20, mk = inSeal ? 1.4 : 1;
        if (f.melee && d < 80 + (e.radius || 18)) {
            f.cd = 0.7; foes30(o, f.x, f.y, 85).filter(q => Math.abs(angleDiff(Math.atan2(q.y - f.y, q.x - f.x), a)) < 1.15).forEach(q => dealDamage(q, 18 * mk, o.id, { melee: true, clone30: true, knock: 140, angle: Math.atan2(q.y - f.y, q.x - f.x) }));
            W30.push({ kind: 'kSlash', owner: o.id, x: f.x, y: f.y, a, t: 0.2, T: 0.2 }); AudioSys.playAt('swing', f.x, f.y, 0.25);
        } else if (!f.melee && d < 470 && lineOfSight(f.x, f.y, e.x, e.y)) {
            f.cd = 0.55; const T = Math.min(0.6, d / 1320), la = Math.atan2(e.y + (e.vy || 0) * T - f.y, e.x + (e.vx || 0) * T - f.x);
            const b = spawnBullet(o, f.x + Math.cos(la) * 18, f.y + Math.sin(la) * 18, la, { speed: 22, damage: 11 * mk, range: 520, color: '#bae6fd', size: 3, trail: 16, knock: 60 }); if (b) b.kc30 = true;
            AudioSys.playAt('pistol', f.x, f.y, 0.15);
        }
    }
    return f.t <= 0;
}
// Bậc Thầy: KÍNH ẢNH HOÁN VỊ
function khaiSwap30(p) {
    const P = aimPt30(p, 300, 60), cs = clones30(p);
    const burst = (x, y) => { foes30(p, x, y, 90).forEach(e => { dealDamage(e, 20, p.id, { knock: 160, angle: Math.atan2(e.y - y, e.x - x) }); e.st.slow = Math.max(e.st.slow || 0, 1); }); W30.push({ kind: 'shards', owner: p.id, x, y, t: 0.55, T: 0.55, seed: Math.random() * 99, big: 1 }); };
    p.st.invuln = Math.max(p.st.invuln || 0, 0.25);
    if (cs.length) {
        const c = cs.sort((a, b) => dist(a.x, a.y, P.x, P.y) - dist(b.x, b.y, P.x, P.y))[0], x0 = p.x, y0 = p.y;
        if (place23(p, c.x, c.y)) { c.x = x0; c.y = y0; afterImages(p, x0, y0, p.x, p.y, 4, '#e0f2fe'); burst(x0, y0); burst(p.x, p.y); }
        skillTxt30(p, '🪞', 'KÍNH ẢNH HOÁN VỊ', '#e0f2fe');
    } else {
        const x0 = p.x, y0 = p.y, s = umbFreeSpot(p, P.x, P.y);
        if (place23(p, s.x, s.y)) { afterImages(p, x0, y0, p.x, p.y, 4, '#e0f2fe'); khaiSummon30(p, 'tmp', { tmp: true, x: x0, y: y0 }); burst(x0, y0); }
        skillTxt30(p, '🪞', 'KÍNH ẢNH · ĐỂ LẠI ẢO ẢNH', '#e0f2fe');
    }
    AudioSys.playAt('teleport', p.x, p.y, 0.5); AudioSys.playAt('glass', p.x, p.y, 0.4);
}
// Trang Bị Phụ: THỦY NGUYỆT ẤN
function khaiSeal30(p) {
    const P = aimPt30(p, 420, 80);
    for (let i = W30.length - 1; i >= 0; i--) { const f = W30[i]; if (f && f.kind === 'kSeal' && f.owner === p.id) W30.splice(i, 1); }
    W30.push({ kind: 'kSeal', owner: p.id, x: P.x, y: P.y, R: 150, t: 5, T: 5, tick: 0, sk: true });
    skillTxt30(p, '🌙', 'THỦY NGUYỆT ẤN', '#bae6fd'); AudioSys.playAt('magic', P.x, P.y, 0.6); AudioSys.playAt('freeze', P.x, P.y, 0.3);
}
// Kỹ Thuật Cao: VẠN KÍNH QUY TÂM
function khaiUlt30(p) {
    const P = aimPt30(p, 420, 80);
    W30.push({ kind: 'kRing', owner: p.id, x: P.x, y: P.y, R: 210, t: 1.15, T: 1.15, fired: false, sk: true, rot: Math.random() * 6 });
    clones30(p).forEach((c, i, A) => { const a = i / Math.max(1, A.length) * Math.PI * 2; const s = umbFreeSpot(p, P.x + Math.cos(a) * 150, P.y + Math.sin(a) * 150); c.x = s.x; c.y = s.y; c.cd = 0.8; });
    skillTxt30(p, '🪞', 'VẠN KÍNH QUY TÂM', '#f9a8d4'); AudioSys.playAt('magic', P.x, P.y, 0.8);
}
function stepKRing30(o, f, dt) {
    const el = f.T - f.t;
    if (!f.fired && el < 0.8) foes30(o, f.x, f.y, f.R).forEach(e => { e.st.slow = Math.max(e.st.slow || 0, 0.3); const a = Math.atan2(f.y - e.y, f.x - e.x); e.kx += Math.cos(a) * 260 * dt * 8; e.ky += Math.sin(a) * 260 * dt * 8; });
    if (!f.fired && el >= 0.8) {
        f.fired = true; const n = clones30(o).length;
        foes30(o, f.x, f.y, f.R).forEach(e => { dealDamage(e, 45 + 12 * n, o.id, { knock: 300, angle: Math.atan2(e.y - f.y, e.x - f.x) }); e.stun = Math.max(e.stun || 0, 0.6); });
        o.kl30 = 12; flash('#fce7f3', 0.25); addShake(14); hitStop(0.08); AudioSys.playAt('glass', f.x, f.y, 1); AudioSys.playAt('explosion', f.x, f.y, 0.5);
        for (let k = 0; k < 30; k++) { const a = Math.random() * 6.28, s = 200 + Math.random() * 400; particles.push({ x: f.x, y: f.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.7, maxLife: 0.7, color: k % 2 ? '#e0f2fe' : '#f9a8d4', size: 3, glow: true, drag: 0.9 }); }
    }
    return f.t <= 0;
}
function stepKSeal30(o, f, dt) {
    f.tick -= dt;
    if (f.tick <= 0) { f.tick = 0.5; foes30(o, f.x, f.y, f.R).forEach(e => { dealDamage(e, 4, o.id, { knock: 0, noCharge: true }); e.st.slow = Math.max(e.st.slow || 0, 0.6); spotFor(e, o.id, 0.6); }); }
    return f.t <= 0;
}

/* ======================================================================================
 *  5) ÁM NHẪN — bộ chiêu riêng (khác Katana / Phi Tiêu thường) + phi tiêu vô hạn thật
 * ====================================================================================== */
EXCL27.ninja.desc = 'Chỉ xuất hiện ở LẦN CHỌN ĐẦU TIÊN. Vũ khí: KATANA + PHI TIÊU (không gãy, không ném, phi tiêu VÔ HẠN). Bộ chiêu riêng của Ám Nhẫn: Bậc Thầy THẾ THÂN · ẢNH BỘ (để lại khúc gỗ nổ khói, dịch chuyển ra sau kẻ có Ám Ấn, ẩn thân) · Trang Bị Phụ PHONG MA THỦ LÝ KIẾM (phi tiêu khổng lồ bay đi rồi quay về, gắn Ám Ấn) · Kỹ Thuật Cao ẢNH SÁT · THIÊN NHẪN TRẢM (5 nhát dịch chuyển chém liên hoàn) · Nút 🥷 (phím 4) BOM KHÓI + CHÔNG SẮT (ẩn thân ngay, rải chông làm chậm). Nội tại: ẩn thân → ÁM SÁT ×1.6; phi tiêu gắn ÁM ẤN — Katana chém kẻ có Ám Ấn thì ra sau lưng +30%. Chạy +8%, +100 máu.';
CARDS.ninjaCard.desc = EXCL27.ninja.desc; ADVANTAGES.ninjaAdv.desc = EXCL27.ninja.desc;
const ninMarked30 = (p, e) => !!(e && e.ninMark27 && e.ninMark27.by === p.id && e.ninMark27.until > world.time);
function ninHide30(p, T) { p.ninHide27 = true; p.st.invis = Math.max(p.st.invis || 0, T); p.ninAmbush27 = world.time + T; }
// Bậc Thầy: THẾ THÂN · ẢNH BỘ
function ninSub30(p) {
    const x0 = p.x, y0 = p.y, P = aimPt30(p, 300, 80);
    W30.push({ kind: 'log', owner: p.id, x: x0, y: y0, t: 0.35, T: 0.35, a: Math.random() * 6 });
    const e = enemiesOf(p).filter(q => ok30(q) && ninMarked30(p, q) && dist(q.x, q.y, p.x, p.y) < 440).sort((a, b) => dist(a.x, a.y, P.x, P.y) - dist(b.x, b.y, P.x, P.y))[0];
    let ok = false;
    if (e) { const a = Math.atan2(e.y - p.y, e.x - p.x), s = umbFreeSpot(p, e.x + Math.cos(a) * (e.radius + p.radius + 10), e.y + Math.sin(a) * (e.radius + p.radius + 10)); ok = place23(p, s.x, s.y); if (ok) { p.angle = Math.atan2(e.y - p.y, e.x - p.x); floatText(e.x, e.y - 50, '⭐ SAU LƯNG', '#c4b5fd', 13); } }
    if (!ok) { const s = umbFreeSpot(p, P.x, P.y); place23(p, s.x, s.y); }
    afterImages(p, x0, y0, p.x, p.y, 5, '#a78bfa'); ninHide30(p, 1.4); p.st.invuln = Math.max(p.st.invuln || 0, 0.3);
    skillTxt30(p, '🪵', 'THẾ THÂN · ẢNH BỘ', '#c4b5fd'); AudioSys.playAt('teleport', p.x, p.y, 0.5);
}
// Trang Bị Phụ: PHONG MA THỦ LÝ KIẾM (phi tiêu khổng lồ đi rồi về)
function ninFuma30(p) {
    const a = aimDir(p);
    W30.push({ kind: 'fuma', owner: p.id, x: p.x + Math.cos(a) * 24, y: p.y + Math.sin(a) * 24, a, sp: 950, d: 0, max: 460, back: false, hit: new Set(), rot: 0, sk: true });
    skillTxt30(p, '✴️', 'PHONG MA THỦ LÝ KIẾM', '#cbd5e1'); AudioSys.playAt('throw', p.x, p.y, 0.8); AudioSys.playAt('whoosh', p.x, p.y, 0.5);
}
function stepFuma30(o, f, dt) {
    f.rot += dt * 22; const st = f.sp * dt;
    let nx, ny;
    if (!f.back) { nx = f.x + Math.cos(f.a) * st; ny = f.y + Math.sin(f.a) * st; f.d += st; if (f.d >= f.max || pointInObstacle(nx, ny, 10)) { f.back = true; f.hit.clear(); nx = f.x; ny = f.y; } }
    else { const a = Math.atan2(o.y - f.y, o.x - f.x); nx = f.x + Math.cos(a) * st * 1.15; ny = f.y + Math.sin(a) * st * 1.15; if (dist(nx, ny, o.x, o.y) < 30 || o.hp <= 0) { if (o.hp > 0) { (o.skills || []).forEach(s => { if (s && s.id === 'gunMod') s.cd = Math.max(0, s.cd - 2); }); floatText(o.x, o.y - 40, '✴️ BẮT LẠI · −2s', '#cbd5e1', 11); AudioSys.playAt('clang', o.x, o.y, 0.4); } return true; } }
    enemiesOf(o).forEach(e => { if (!ok30(e) || f.hit.has(e.id) || segDist(e.x, e.y, f.x, f.y, nx, ny) > (e.radius || 18) + 26) return; f.hit.add(e.id); dealDamage(e, 16, o.id, { knock: 120, angle: Math.atan2(e.y - f.y, e.x - f.x) }); e.ninMark27 = { by: o.id, until: world.time + 6 }; spark(e.x, e.y, '#e2e8f0', 8, 240, 0.3, 2); AudioSys.playAt('chainsaw', e.x, e.y, 0.2); });
    f.x = nx; f.y = ny; return false;
}
// Kỹ Thuật Cao: ẢNH SÁT · THIÊN NHẪN TRẢM
function ninUlt30(p) {
    const T = enemiesOf(p).filter(q => ok30(q) && dist(q.x, q.y, p.x, p.y) < 440).sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y)).slice(0, 3);
    if (!T.length) { ninHide30(p, 2); skillTxt30(p, '🥷', 'ẨN THÂN (không có mục tiêu)', '#a78bfa'); return; }
    W30.push({ kind: 'ninUlt', owner: p.id, ids: T.map(q => q.id), n: 0, N: 5, gap: 0, t: 1.6, struck: new Set(), sk: true });
    p.st.invuln = Math.max(p.st.invuln || 0, 0.9); ninHide30(p, 0.9);
    skillTxt30(p, '🥷', 'ẢNH SÁT · THIÊN NHẪN TRẢM', '#a78bfa'); flash('#4c1d95', 0.2);
}
function stepNinUlt30(o, f, dt) {
    if (o.hp <= 0) return true;
    f.gap -= dt;
    if (f.n < f.N && f.gap <= 0) {
        f.gap = 0.13;
        const alive = f.ids.map(pOf30).filter(ok30); if (!alive.length) { f.n = f.N; return false; }
        const e = alive[f.n % alive.length], a = Math.random() * 6.28, x0 = o.x, y0 = o.y;
        const s = umbFreeSpot(o, e.x + Math.cos(a) * (e.radius + o.radius + 8), e.y + Math.sin(a) * (e.radius + o.radius + 8));
        if (place23(o, s.x, s.y)) afterImages(o, x0, y0, o.x, o.y, 3, '#7c3aed');
        o.angle = Math.atan2(e.y - o.y, e.x - o.x); o.st.invuln = Math.max(o.st.invuln || 0, 0.2);
        const mk = ninMarked30(o, e); if (mk) e.ninMark27 = null;
        dealDamage(e, 10 * (mk ? 1.5 : 1), o.id, { melee: true, knock: 60, angle: o.angle }); f.struck.add(e.id);
        W30.push({ kind: 'nCut', owner: o.id, x: e.x, y: e.y, a: o.angle + Math.PI / 2 + (Math.random() - 0.5), t: 0.3, T: 0.3 });
        hitStop(0.03); AudioSys.playAt('swing', e.x, e.y, 0.5); f.n++;
        if (f.n >= f.N) { f.burst = 0.4; }
    }
    if (f.burst !== undefined) { f.burst -= dt; if (f.burst <= 0) { [...f.struck].map(pOf30).filter(ok30).forEach(e => { dealDamage(e, 10, o.id, { knock: 220, angle: Math.atan2(e.y - o.y, e.x - o.x) }); W30.push({ kind: 'nCross', owner: o.id, x: e.x, y: e.y, t: 0.45, T: 0.45 }); }); addShake(8); AudioSys.playAt('slam', o.x, o.y, 0.6); return true; } }
    return false;
}
// Nút phụ: BOM KHÓI + CHÔNG SẮT
function ninSmoke30(p) {
    if ((p.ex30Cd || 0) > 0) { if (!p.isBot) floatText(p.x, p.y - 34, `🥷 ${Math.ceil(p.ex30Cd)}s`, '#94a3b8', 12); return; }
    p.ex30Cd = 11;
    zones.push({ type: 'smoke', x: p.x, y: p.y, r: 140, t: 4, maxT: 4, owner: p.id, tick: 0 }); smoke(p.x, p.y, 16, 'rgba(150,140,170,0.5)', 32);
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + Math.random() * 0.3, r = 70 + Math.random() * 60; const x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; if (!pointInObstacle(x, y, 6)) W30.push({ kind: 'caltrop', owner: p.id, x, y, t: 7, T: 7, rot: Math.random() * 6, sk: true }); }
    ninHide30(p, 3); floatText(p.x, p.y - 50, '🥷 BOM KHÓI · CHÔNG SẮT', '#c4b5fd', 14); AudioSys.playAt('throw', p.x, p.y, 0.4); AudioSys.playAt('ground', p.x, p.y, 0.4);
}

/* ======================================================================================
 *  6) HỖN LOẠN — nút phụ: XÚC XẮC ĐỊNH MỆNH
 * ====================================================================================== */
EXCL27.chaos.desc = EXCL27.chaos.desc + ' Nút 🎲 (phím 4): XÚC XẮC ĐỊNH MỆNH — biến hình ngay, tung 2 xúc xắc hỗn loạn cùng lúc; ra 2 mặt giống nhau = JACKPOT (cuồng nộ 4 giây + giảm nửa hồi chiêu mọi kỹ năng).';
CARDS.chaosCard.desc = EXCL27.chaos.desc; ADVANTAGES.chaosAdv.desc = EXCL27.chaos.desc;
function chaosDice30(p) {
    if ((p.ex30Cd || 0) > 0) { if (!p.isBot) floatText(p.x, p.y - 34, `🎲 ${Math.ceil(p.ex30Cd)}s`, '#94a3b8', 12); return; }
    p.ex30Cd = 9;
    const w = getCurrentWeapon(p); if (w && w.id === 'MUONHINH') { try { mhMorph23(p, w); } catch (e) { console.error(e); } }
    const i1 = Math.floor(Math.random() * CHAOS27.length), i2 = Math.random() < 0.22 ? i1 : Math.floor(Math.random() * CHAOS27.length);
    [i1, i2].forEach((i, k) => { const C = CHAOS27[i]; try { C[3](p); } catch (e) { console.error(e); } W30.push({ kind: 'dice30', owner: p.id, ic: C[0], col: C[2], k, t: 1, T: 1 }); });
    if (i1 === i2) { p.st.rage = Math.max(p.st.rage || 0, 4); (p.skills || []).forEach(s => { if (s) s.cd = s.cd * 0.5; }); floatText(p.x, p.y - 80, '🎰 JACKPOT!!', '#facc15', 18); flash('#facc15', 0.2); AudioSys.playAt('select', p.x, p.y, 0.8); }
    else floatText(p.x, p.y - 80, `🎲 ${CHAOS27[i1][1]} + ${CHAOS27[i2][1]}`, '#f0abfc', 13);
    AudioSys.playAt('magic', p.x, p.y, 0.5);
}

/* ======================================================================================
 *  7) NÚT PHỤ CHUNG #ex30 / phím 4
 * ====================================================================================== */
function exKind30(p) {
    if (!p || p.hp <= 0) return null; const w = getCurrentWeapon(p);
    if (isChaos27(p)) return 'chaos';
    if (isNinja27(p)) return 'ninja';
    if (isKhai27(p) && w && w.id === 'KHAI') return 'khai';
    return null;
}
function exBtn30(p) {
    const k = exKind30(p); if (!k) return;
    if (k === 'chaos') return chaosDice30(p);
    if (k === 'ninja') return ninSmoke30(p);
    if (k === 'khai') return khaiSummon30(p, 'khai');
}
// Khai cầm Kính Hoa thường: nút 🌙 cũ = gọi bản sao (1)
const _khtnBtnR30 = khtnBtn24;
khtnBtn24 = function (p) { if (p && isKhai27(p)) return khaiSummon30(p, 'khtn'); return _khtnBtnR30(p); };
/** nhấn / thả nút phụ (rework31 ghi đè để phân biệt chạm & giữ) */
function exDown30() { exLocal30(); }
function exUp30() { /* chỉ dùng khi giữ */ }
const exLocal30 = () => { const me = localPlayer(); if (!me || !['PLAYING', 'KO'].includes(gameState) || !exKind30(me)) return; if (net.role === 'guest') netSend({ t: 'ex30' }); else exBtn30(me); };
(function () {
    const b = document.createElement('button'); b.id = 'ex30'; b.title = 'Kỹ năng phụ (phím 4)';
    b.style.cssText = 'position:fixed;right:18px;bottom:220px;z-index:58;width:54px;height:54px;border:1.5px solid rgba(239,231,214,.55);background:rgba(11,12,15,.72);color:#efe7d6;font:700 20px system-ui;display:none;touch-action:manipulation;clip-path:polygon(30% 0,70% 0,100% 30%,100% 70%,70% 100%,30% 100%,0 70%,0 30%);padding:0';
    document.body.appendChild(b);
    ['touchstart', 'mousedown'].forEach(ev => b.addEventListener(ev, e => { e.stopPropagation(); e.preventDefault(); exDown30(); }, { passive: false }));
    ['touchend', 'touchcancel', 'mouseup', 'mouseleave'].forEach(ev => b.addEventListener(ev, e => { e.stopPropagation(); exUp30(); }, { passive: false }));
    window.addEventListener('keydown', e => { if (e.repeat || e.code !== 'Digit4') return; const me = localPlayer(); if (me && exKind30(me)) exDown30(); });
    window.addEventListener('keyup', e => { if (e.code === 'Digit4') exUp30(); });
})();
const _onHostDataR30 = onHostData;
onHostData = function (g, m) { if (m && m.t === 'ex30') { exBtn30(players.find(q => q.id === g.id)); return; } return _onHostDataR30(g, m); };
function exUi30() {
    const me = localPlayer(), btn = document.getElementById('ex30'); if (!btn) return;
    const k = me && exKind30(me); btn.style.display = k ? 'block' : 'none';
    if (k) {
        const cd = me.ex30Cd || 0, ic = { chaos: '🎲', ninja: '🥷', khai: '🪞' }[k];
        const lbl = k === 'khai' ? `${ic}${clones30(me, 'khai').length}/2` : ic;
        btn.textContent = cd > 0 ? Math.ceil(cd) : lbl; btn.style.fontSize = k === 'khai' && cd <= 0 ? '15px' : '20px';
        btn.style.borderColor = cd > 0 ? 'rgba(239,231,214,.25)' : '#ff5a2e';
        if (typeof isTouch !== 'undefined' && isTouch && typeof touchLayout === 'function') { const L = touchLayout(), it = (L.row || []).filter(q => q.k === 'it1' || q.k === 'it2'); if (it.length) { const r = Math.round(Math.max(20, Math.min(27, it[0].r))); btn.style.right = 'auto'; btn.style.bottom = 'auto'; btn.style.left = Math.round(it[0].x - it[0].r - 10 - 2 * r) + 'px'; btn.style.top = Math.round(it[0].y - r) + 'px'; btn.style.width = btn.style.height = 2 * r + 'px'; } }
    }
    // Khai cầm Kính Hoa: nút 🌙 hiện số bản sao
    const mb = document.getElementById('khtn-moon');
    if (mb && me && isKhai27(me) && mb.style.display !== 'none') { const cd = me.ex30Cd || 0; mb.textContent = cd > 0 ? Math.ceil(cd) : `🪞${clones30(me, 'khtn').length}`; }
}

/* ======================================================================================
 *  8) MÓC VÀO HỆ THỐNG
 * ====================================================================================== */
const _fireWeaponR30 = fireWeapon;
fireWeapon = function (p, w, ang, charge, enemy) {
    if (w && (w.id === 'SLINGSHOT' || w.id === 'KHAI' || (w.id === 'THUNDERSPEAR' && (charge || 0) >= 0.9))) {
        if (p.disarmT > world.time) { p.cooldown = Math.max(p.cooldown, 6); return; }
        if (!isFinite(ang)) ang = p.angle || 0;
        if (w.id === 'SLINGSHOT') return slFire30(p, w, ang, charge || 0);
        if (w.id === 'KHAI') return khaiFire30(p, w, ang, charge || 0);
        return tsThrow30(p, w, ang);
    }
    const r = _fireWeaponR30(p, w, ang, charge, enemy);
    if (w && w.id === 'SHURIKEN' && isNinja27(p)) { w.mag = typeof effMag === 'function' ? effMag(p, w) : w.magSize; w.reloading = false; } // phi tiêu vô hạn thật
    return r;
};
// cổng kỹ năng: thẻ độc quyền dùng được ở mọi vũ khí (vượt kiểm tra "cần cận chiến / cần súng")
const _castSkillR30 = castSkill;
castSkill = function (p, slot, aimVec) {
    const s = p && p.skills && p.skills[slot], w = p && getCurrentWeapon(p);
    if (s && w && (isKhai27(p) || isNinja27(p)) && (s.id === 'meleeTech' || s.id === 'gunMod')) { const t0 = w.type; w.type = s.id === 'meleeTech' ? 'MELEE' : 'GUN'; try { return _castSkillR30(p, slot, aimVec); } finally { w.type = t0; } }
    return _castSkillR30(p, slot, aimVec);
};
const _meleeTechR30 = meleeTechCast;
meleeTechCast = function (p) { if (isKhai27(p)) return khaiSwap30(p); if (isNinja27(p)) return ninSub30(p); return _meleeTechR30(p); };
const _gunModR30b = gunModCast;
gunModCast = function (p) { if (isKhai27(p)) return khaiSeal30(p); if (isNinja27(p)) return ninFuma30(p); return _gunModR30b(p); };
const _weaponSkillR30 = weaponSkill;
weaponSkill = function (p) {
    if (isKhai27(p)) return khaiUlt30(p);
    if (isNinja27(p)) return ninUlt30(p);
    const w = getCurrentWeapon(p); if (w && w.id === 'SLINGSHOT') return slUlt30(p);
    return _weaponSkillR30(p);
};
HT.SLINGSHOT = ['ĐỔI ĐẠN · CƯỜNG HOÁ', p => slUlt30(p)];
HT.KHAI = ['VẠN KÍNH QUY TÂM', p => khaiUlt30(p)];
HT_PROFILE.SLINGSHOT = { aim: null, shape: 'selfaoe', aoe: 90, col: '214,211,209', tag: 'ĐỔI ĐẠN · 3 PHÁT CƯỜNG HOÁ' };
HT_PROFILE.KHAI = { aim: 'point', R: 420, shape: 'point', aoe: 210, col: '249,168,212', tag: '8 TẤM GƯƠNG · KHÉP RỒI VỠ' };
const _skillProfileR30 = skillProfile;
skillProfile = function (p, id) {
    const w = getCurrentWeapon(p);
    if (isKhai27(p)) {
        if (id === 'meleeTech') return { aim: 'point', R: 300, shape: 'point', aoe: 90, col: '224,242,254', tag: '🪞 ĐỔI CHỖ VỚI BẢN SAO' };
        if (id === 'gunMod') return { aim: 'point', R: 420, shape: 'point', aoe: 150, col: '186,230,253', tag: '🌙 ẤN TRĂNG · BẢN SAO DỒN ĐÁNH' };
        if (id === 'hightech') return HT_PROFILE.KHAI;
    }
    if (isNinja27(p)) {
        if (id === 'meleeTech') return { aim: 'point', R: 300, shape: 'point', aoe: 40, col: '196,181,253', tag: '🪵 THẾ THÂN · RA SAU LƯNG KẺ CÓ ÁM ẤN' };
        if (id === 'gunMod') return { aim: 'dir', R: 460, shape: 'line', w: 52, col: '203,213,225', tag: '✴️ ĐI RỒI VỀ · GẮN ÁM ẤN' };
        if (id === 'hightech') return { aim: null, shape: 'selfaoe', aoe: 440, col: '167,139,250', tag: '🥷 5 NHÁT DỊCH CHUYỂN' };
    }
    if (w && w.id === 'SLINGSHOT' && id === 'gunMod') { const T = slType30(w); return T.k === 'keo' ? { aim: 'dir', R: 420, shape: 'line', w: 46, col: '163,230,53', tag: '🟢 3 BẪY KEO' } : T.k === 'no' ? { aim: 'point', R: 420, shape: 'point', aoe: 150, col: '251,146,60', tag: '💥 PHÁO CỐI · NỔ LỚN' } : { aim: 'dir', R: 420, shape: 'cone', half: 0.45, col: '96,165,250', tag: '🔵 7 BI NẢY' }; }
    if (w && w.id === 'BOW' && id === 'gunMod' && !isMirror24(w)) return { aim: 'point', R: 600, shape: 'point', aoe: 125, col: '190,242,100', tag: '🏹 MƯA TÊN' };
    return _skillProfileR30(p, id);
};
Object.assign(GUN_P, { SLINGSHOT: 'Trang Bị Phụ đổi theo loại đạn: Dính = Bẫy Keo · Nổ = Pháo Cối.' });
Object.assign(MELEE_P, { KHAI: 'Kính Lực tối đa 12.' });

/* ======================================================================================
 *  9) VÒNG LẶP W30
 * ====================================================================================== */
function step30(f, dt) {
    const o = pOf30(f.owner); if (!o) return true;
    if (f.t !== undefined) f.t -= dt;
    switch (f.kind) {
        case 'pellet': return stepPellet30(o, f, dt) || f.t <= 0;
        case 'volley': return stepVolley30(o, f, dt);
        case 'tSpear30': return stepTSpear30(o, f, dt);
        case 'storm30': return stepStorm30(o, f, dt);
        case 'kWave': return stepKWave30(o, f, dt);
        case 'kclone': return stepClone30(o, f, dt);
        case 'kRing': return stepKRing30(o, f, dt);
        case 'kSeal': return stepKSeal30(o, f, dt);
        case 'fuma': return stepFuma30(o, f, dt);
        case 'ninUlt': return stepNinUlt30(o, f, dt);
        case 'log': if (f.t <= 0) { zones.push({ type: 'smoke', x: f.x, y: f.y, r: 110, t: 3, maxT: 3, owner: o.id, tick: 0 }); smoke(f.x, f.y, 12, 'rgba(180,170,200,0.5)', 26); foes30(o, f.x, f.y, 110).forEach(e => { e.st.blind = Math.max(e.st.blind || 0, 1.2); }); AudioSys.playAt('explosion', f.x, f.y, 0.25); return true; } return false;
        case 'miniBoom': f.delay -= dt; if (f.delay <= 0) { blast30(o, f.x, f.y, 55, 22); return true; } return false;
        case 'mortar': if (f.t <= 0) { asSkill26(() => blast30(o, f.x, f.y, 150, 30, { col: '#f97316' })); return true; } return false;
        case 'gluePud': foes30(o, f.x, f.y, f.R).forEach(e => { e.st.slow = Math.max(e.st.slow || 0, 0.5); if (!f.hit.has(e.id)) { f.hit.add(e.id); e.st.root = Math.max(e.st.root || 0, 0.8); floatText(e.x, e.y - 40, '🟢 DÍNH!', '#a3e635', 12); } }); return f.t <= 0;
        case 'glueTrap': f.arm -= dt; if (f.arm <= 0) { const e = foes30(o, f.x, f.y, f.R)[0]; if (e) { dealDamage(e, 6, o.id, { knock: 0 }); e.st.root = Math.max(e.st.root || 0, 1.2); glueHit30(o, e, 1, false); W30.push({ kind: 'gluePud', owner: o.id, x: f.x, y: f.y, R: 70, t: 2, T: 2, hit: new Set([e.id]) }); floatText(e.x, e.y - 44, '🟢 SẬP BẪY KEO', '#a3e635', 13); AudioSys.playAt('ground', f.x, f.y, 0.4); return true; } } return f.t <= 0;
        case 'caltrop': { const e = foes30(o, f.x, f.y, 18)[0]; if (e && !(e.calT30 > world.time)) { e.calT30 = world.time + 0.6; dealDamage(e, 5, o.id, { knock: 0 }); e.st.slow = Math.max(e.st.slow || 0, 1.2); spark(f.x, f.y, '#94a3b8', 3, 80, 0.2, 1.5); return true; } return f.t <= 0; }
        default: return f.t !== undefined ? f.t <= 0 : true;
    }
}
const _upeR30 = updatePartyExtras;
updatePartyExtras = function (dt) {
    const r = _upeR30(dt);
    for (let i = W30.length - 1; i >= 0; i--) {
        const f = W30[i]; if (!f) continue;
        let done = true;
        try { const o = pOf30(f.owner), run = () => step30(f, dt); done = inPh30(o && o.phase26, () => (f.sk ? asSkill26(run) : run())); } catch (e) { console.error(e); done = true; }
        if (done) { const k = W30.indexOf(f); if (k >= 0) W30.splice(k, 1); }
    }
    players.forEach(p => {
        if (!p) return;
        if (p.ex30Cd > 0) p.ex30Cd = Math.max(0, p.ex30Cd - dt);
        if (p.hp <= 0 || !p.isBot || !isFinite(p.x)) return;
        // bot dùng nút phụ
        const k = exKind30(p); if (!k || (p.ex30Cd || 0) > 0) return;
        const e = enemiesOf(p).filter(ok30).sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y))[0], d = e ? dist(e.x, e.y, p.x, p.y) : 1e9;
        if (k === 'khai' && d < 700 && Math.random() < dt * 1.5) exBtn30(p);
        if (k === 'chaos' && d < 300 && Math.random() < dt * 0.8) exBtn30(p);
        if (k === 'ninja' && (d < 260 || p.hp < p.maxHp * 0.5) && Math.random() < dt * 0.9) exBtn30(p);
    });
    // Khai cầm Kính Hoa: bot gọi bản sao bằng nút 🌙
    players.forEach(p => { if (p && p.isBot && p.hp > 0 && isKhai27(p) && isMirror24(getCurrentWeapon(p)) && !(p.ex30Cd > 0) && clones30(p, 'khtn').length < 1 && Math.random() < dt) khaiSummon30(p, 'khtn'); });
    try { exUi30(); } catch (e) { console.error(e); }
    return r;
};
const _resetR30 = resetPlayerForRound;
resetPlayerForRound = function (p) {
    const r = _resetR30(p);
    p.kl30 = 0; p.ex30Cd = 0; p.glue30 = null; p.calT30 = 0;
    for (let i = W30.length - 1; i >= 0; i--) if (W30[i] && W30[i].owner === p.id) W30.splice(i, 1);
    (p.inventory || []).forEach(w => { if (w && w.id === 'SLINGSHOT') { w.emp30 = 0; } });
    return r;
};
// đồng bộ online: gửi W30 (bản sao sạch) + trạng thái người chơi
const _buildSnapR30 = buildSnapshot;
buildSnapshot = function () { const s = _buildSnapR30(); try { if (W30.length) s.fx30 = W30.map(f => { const c = fxClean27(f, 0); if (f.kind === 'pellet') c.trail = []; return c; }); } catch (e) { console.error(e); } return s; };
const _applySnapR30 = applySnapshot;
applySnapshot = function (s) { const r = _applySnapR30(s); try { W30.length = 0; if (s && s.fx30) s.fx30.forEach(f => { if (f && f.kind === 'volley' && f.arrows) f.arrows.forEach(A => { A.done = false; }); W30.push(f); }); players.forEach(p => { if (p && p.x30) { p.kl30 = p.x30.kl; p.ex30Cd = p.x30.cd; p.x30 = null; } }); } catch (e) { console.error(e); } return r; };
const _snapPlayerR30 = snapPlayer;
snapPlayer = function (p) { const o = _snapPlayerR30(p); o.x30 = { kl: p.kl30 || 0, cd: Math.round((p.ex30Cd || 0) * 10) / 10 }; return o; };

/* ======================================================================================
 *  10) VẼ
 * ====================================================================================== */
// Kiếm Khai: lưỡi pha lê gương, chuôi bạc, hoa anh đào ở chắn tay; sáng dần theo Kính Lực
ART2.KHAI = (c, w, r, x0, ch, now, p) => {
    const k = Math.min(1, ((p && p.kl30) || 0) / 12), L = 52 + (ch || 0) * 6;
    c.fillStyle = '#334155'; c.fillRect(r - 4, -2.5, 12, 5); c.fillStyle = '#94a3b8'; for (let i = 0; i < 3; i++) c.fillRect(r - 3 + i * 4, -2.5, 1.2, 5);
    c.fillStyle = '#e2e8f0'; c.beginPath(); c.ellipse(r + 9, 0, 3, 8, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#f9a8d4'; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + now * 0.6; c.beginPath(); c.ellipse(r + 9 + Math.cos(a) * 3, Math.sin(a) * 3, 2.2, 1.2, a, 0, Math.PI * 2); c.fill(); }
    const g = c.createLinearGradient(r + 11, -4, r + 11, 4); g.addColorStop(0, '#f0f9ff'); g.addColorStop(0.5, '#93c5fd'); g.addColorStop(1, '#e0f2fe');
    c.fillStyle = g; c.beginPath(); c.moveTo(r + 11, -3.6); c.lineTo(r + 11 + L - 8, -3); c.lineTo(r + 11 + L, 0); c.lineTo(r + 11 + L - 8, 3); c.lineTo(r + 11, 3.6); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(r + 13, 0); c.lineTo(r + 11 + L - 4, 0); c.stroke();
    c.save(); c.globalCompositeOperation = 'lighter';
    const sh = (now * 1.3) % 1; c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.moveTo(r + 11 + L * sh, -3.4); c.lineTo(r + 15 + L * sh, -3.4); c.lineTo(r + 11 + L * sh, 3.4); c.lineTo(r + 7 + L * sh, 3.4); c.closePath(); c.fill();
    if (k > 0) { c.shadowColor = '#f9a8d4'; c.shadowBlur = 6 + 12 * k; c.strokeStyle = `rgba(249,168,212,${0.25 + 0.5 * k})`; c.lineWidth = 2 + 3 * k; c.beginPath(); c.moveTo(r + 12, 0); c.lineTo(r + 11 + L, 0); c.stroke(); }
    c.restore(); MUZ.KHAI = r + 11 + L;
};
const vp30 = () => { const me = localPlayer(); return (me && me.phase26) || 0; };
function drawClone30(c, f, now) {
    const a = Math.min(1, f.t / 0.4, (f.T - f.t) / 0.25 + 0.2), r = 17;
    c.save(); c.globalAlpha = Math.max(0, a) * (f.tmp ? 0.5 : 0.82); c.translate(f.x, f.y);
    // bóng + thân gương
    c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(0, r * 0.8, r, r * 0.35, 0, 0, Math.PI * 2); c.fill();
    const g = c.createRadialGradient(-5, -6, 2, 0, 0, r); g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, '#bae6fd'); g.addColorStop(1, hexA(f.col || '#93c5fd', 0.85));
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#f0f9ff'; c.lineWidth = 1.6; c.stroke();
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.clip(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,255,255,0.45)'; const s = ((now * 0.8 + f.seed) % 1.6) * 2 * r - r * 1.3; c.beginPath(); c.moveTo(s, -r); c.lineTo(s + 7, -r); c.lineTo(s - 5, r); c.lineTo(s - 12, r); c.closePath(); c.fill(); c.restore();
    // vũ khí sao chép
    c.rotate(f.ang || 0);
    const A = ART2[f.wid]; let drawn = false;
    if (A) { try { c.save(); A(c, Object.assign({}, WEAPONS[f.wid] || {}), r, r, 0, now, null); c.restore(); drawn = true; } catch (e) { c.restore(); } }
    if (!drawn) { c.fillStyle = '#e0f2fe'; c.fillRect(r, -2, 26, 4); }
    c.restore();
    // vạch thời gian
    c.save(); c.globalAlpha = 0.85; c.fillStyle = 'rgba(11,12,15,0.6)'; c.fillRect(f.x - 16, f.y - r - 10, 32, 3); c.fillStyle = f.tmp ? '#94a3b8' : '#e0f2fe'; c.fillRect(f.x - 16, f.y - r - 10, 32 * Math.max(0, f.t / f.T), 3); c.restore();
}
const _drawW2FxR30 = drawW2Fx;
drawW2Fx = function (now) {
    _drawW2FxR30(now);
    const c = ctx, vp = vp30();
    for (const f of W30) {
        if (!f) continue; const o = pOf30(f.owner); if (o && (o.phase26 || 0) !== vp) continue;
        c.save();
        try {
            switch (f.kind) {
                case 'pellet': {
                    const T = SL30.find(q => q.k === f.type) || SL30[0];
                    if (f.trail && f.trail.length > 3) { c.strokeStyle = hexA(T.col, 0.35); c.lineWidth = f.r; c.lineCap = 'round'; c.beginPath(); c.moveTo(f.trail[0], f.trail[1]); for (let i = 2; i < f.trail.length; i += 2) c.lineTo(f.trail[i], f.trail[i + 1]); c.lineTo(f.x, f.y); c.stroke(); }
                    if (f.emp || f.big) { c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 3); g.addColorStop(0, hexA(T.col, 0.7)); g.addColorStop(1, hexA(T.col, 0)); c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y, f.r * 3, 0, Math.PI * 2); c.fill(); c.globalCompositeOperation = 'source-over'; }
                    c.fillStyle = T.col2; c.beginPath(); c.arc(f.x + 1, f.y + 1, f.r, 0, Math.PI * 2); c.fill();
                    c.fillStyle = T.col; c.beginPath(); c.arc(f.x, f.y, f.r, 0, Math.PI * 2); c.fill();
                    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.arc(f.x - f.r * 0.35, f.y - f.r * 0.35, f.r * 0.35, 0, Math.PI * 2); c.fill();
                    if (f.type === 'keo') { c.fillStyle = hexA(T.col, 0.6); c.beginPath(); c.ellipse(f.x - Math.cos(f.a) * f.r, f.y - Math.sin(f.a) * f.r, f.r * 0.6, f.r * 0.4, f.a, 0, Math.PI * 2); c.fill(); }
                    break;
                }
                case 'boom': { const k = 1 - f.t / f.T; c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.R * (0.5 + k * 0.6)); g.addColorStop(0, `rgba(255,237,213,${0.8 * (1 - k)})`); g.addColorStop(0.5, `rgba(251,146,60,${0.55 * (1 - k)})`); g.addColorStop(1, 'rgba(251,146,60,0)'); c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y, f.R * (0.5 + k * 0.6), 0, Math.PI * 2); c.fill(); c.globalCompositeOperation = 'source-over'; c.strokeStyle = `rgba(251,146,60,${0.7 * (1 - k)})`; c.lineWidth = 3; c.beginPath(); c.arc(f.x, f.y, f.R * (0.3 + 0.8 * k), 0, Math.PI * 2); c.stroke(); break; }
                case 'gluePud': case 'glueTrap': {
                    const k = f.kind === 'gluePud' ? Math.min(1, f.t / 0.5) : 1, R = f.R;
                    c.globalAlpha = 0.75 * k; c.fillStyle = 'rgba(101,163,13,0.45)'; c.beginPath(); for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI * 2, rr = R * (0.82 + 0.18 * Math.sin(a * 3 + (f.x % 7))); c[i ? 'lineTo' : 'moveTo'](f.x + Math.cos(a) * rr, f.y + Math.sin(a) * rr * 0.7); } c.closePath(); c.fill();
                    c.strokeStyle = '#a3e635'; c.lineWidth = 1.5; c.stroke();
                    c.fillStyle = 'rgba(236,252,203,0.6)'; for (let i = 0; i < 4; i++) { const a = i * 1.7 + (f.x % 3), rr = R * 0.45; c.beginPath(); c.arc(f.x + Math.cos(a) * rr, f.y + Math.sin(a) * rr * 0.6, 3 + (i % 2) * 2, 0, Math.PI * 2); c.fill(); }
                    if (f.kind === 'glueTrap') { c.globalAlpha = f.arm > 0 ? 0.4 : 0.9; c.strokeStyle = '#ecfccb'; c.setLineDash([4, 4]); c.beginPath(); c.arc(f.x, f.y, R, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); }
                    break;
                }
                case 'mortar': { const k = 1 - f.t / f.T, x = f.x0 + (f.x - f.x0) * k, y = f.y0 + (f.y - f.y0) * k - Math.sin(k * Math.PI) * 160; c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(f.x0 + (f.x - f.x0) * k, f.y0 + (f.y - f.y0) * k, 8, 4, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#57534e'; c.beginPath(); c.arc(x, y, 9, 0, Math.PI * 2); c.fill(); c.fillStyle = '#fb923c'; c.beginPath(); c.arc(x + 3, y - 3, 3, 0, Math.PI * 2); c.fill(); break; }
                case 'slSwap': case 'slEmp': { if (!o) break; const k = 1 - f.t / f.T; c.strokeStyle = hexA(f.col, 1 - k); c.lineWidth = f.kind === 'slEmp' ? 4 : 2.5; c.beginPath(); c.arc(o.x, o.y, o.radius + 6 + k * 30, 0, Math.PI * 2); c.stroke(); break; }
                case 'volley': {
                    const el = f.T - f.t, warn = Math.min(1, el / f.lock), fade = Math.min(1, f.t / 0.6);
                    c.globalAlpha = 0.85 * fade; c.strokeStyle = 'rgba(190,242,100,0.7)'; c.lineWidth = 2; c.setLineDash([8, 6]); c.beginPath(); c.arc(f.x, f.y, f.R * (0.6 + 0.4 * warn), 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
                    c.fillStyle = `rgba(190,242,100,${0.08 * fade})`; c.beginPath(); c.arc(f.x, f.y, f.R, 0, Math.PI * 2); c.fill();
                    c.globalAlpha = 1;
                    const sl = 0.55 + f.wind; // độ xiên khi rơi
                    f.arrows.forEach(A => {
                        const k = (el - A.at) / A.fall;
                        if (k < 0) return;
                        if (k < 1) { // đang rơi: bóng dưới đất + mũi tên trên không
                            const h = (1 - k) * 260, ax = A.x - sl * h, ay = A.y - h;
                            c.fillStyle = `rgba(0,0,0,${0.15 + 0.25 * k})`; c.beginPath(); c.ellipse(A.x, A.y, 4 + 3 * k, 2, 0, 0, Math.PI * 2); c.fill();
                            c.save(); c.translate(ax, ay); c.rotate(Math.atan2(1, sl)); c.strokeStyle = 'rgba(217,249,157,0.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-40, 0); c.lineTo(-18, 0); c.stroke();
                            c.fillStyle = '#8b6a3e'; c.fillRect(-18, -1, 20, 2); c.fillStyle = '#e5e7eb'; c.beginPath(); c.moveTo(2, -3); c.lineTo(8, 0); c.lineTo(2, 3); c.closePath(); c.fill(); c.fillStyle = '#dc2626'; c.fillRect(-18, -3, 5, 6); c.restore();
                        } else { // cắm xuống đất: chỉ thấy đuôi tên nghiêng
                            const fa = Math.min(1, f.t / 0.6); c.globalAlpha = fa; c.save(); c.translate(A.x, A.y); c.rotate(Math.atan2(1, sl) + Math.PI + A.rot);
                            c.fillStyle = '#6b4f2c'; c.fillRect(0, -1, 12, 2); c.fillStyle = '#dc2626'; c.beginPath(); c.moveTo(8, -1); c.lineTo(13, -1); c.lineTo(11, -4.5); c.closePath(); c.fill(); c.beginPath(); c.moveTo(8, 1); c.lineTo(13, 1); c.lineTo(11, 4.5); c.closePath(); c.fill(); c.restore();
                            if (k < 1.6) { c.strokeStyle = `rgba(214,211,209,${0.6 * (1.6 - k)})`; c.lineWidth = 1; c.beginPath(); c.ellipse(A.x, A.y, 6 * k, 3 * k, 0, 0, Math.PI * 2); c.stroke(); }
                            c.globalAlpha = 1;
                        }
                    });
                    break;
                }
                case 'tSpear30': {
                    c.translate(f.x, f.y);
                    if (f.stuck) { const k = Math.min(1, f.t / 1.5), bob = Math.sin(now * 6) * 1.5; c.globalAlpha = 0.5 + 0.5 * k; c.strokeStyle = `rgba(147,197,253,${0.35 + 0.25 * Math.sin(now * 8)})`; c.lineWidth = 2; c.setLineDash([4, 4]); c.beginPath(); c.arc(0, 0, 46, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); c.rotate(f.a - 0.5); c.fillStyle = '#7c5a32'; c.fillRect(-46, -2 + bob, 40, 4); c.fillStyle = '#e0f2fe'; c.beginPath(); c.moveTo(-6, -5 + bob); c.lineTo(10, bob); c.lineTo(-6, 5 + bob); c.closePath(); c.fill(); c.rotate(-(f.a - 0.5)); c.font = '700 10px ' + FONT; c.textAlign = 'center'; c.fillStyle = '#bfdbfe'; c.fillText(`🔱 NHẶT ${Math.ceil(f.t)}s`, 0, -54); break; }
                    c.rotate(f.a); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(-120, 0, 20, 0); g.addColorStop(0, 'rgba(147,197,253,0)'); g.addColorStop(1, 'rgba(224,242,254,0.75)'); c.fillStyle = g; c.beginPath(); c.ellipse(-50, 0, 80, 12, 0, 0, Math.PI * 2); c.fill(); c.globalCompositeOperation = 'source-over';
                    c.fillStyle = '#7c5a32'; c.fillRect(-64, -2.5, 64, 5); c.fillStyle = '#facc15'; c.fillRect(-10, -3.5, 4, 7);
                    c.fillStyle = '#f0f9ff'; c.beginPath(); c.moveTo(0, -6); c.lineTo(28, 0); c.lineTo(0, 6); c.closePath(); c.fill();
                    for (let i = 0; i < 2; i++) { c.strokeStyle = '#bfdbfe'; c.lineWidth = 1.2; c.beginPath(); let x = 26, y = 0; c.moveTo(x, y); for (let k = 0; k < 4; k++) { x -= 14; y = (Math.random() - 0.5) * 18; c.lineTo(x, y); } c.stroke(); }
                    break;
                }
                case 'storm30': { const k = Math.min(1, f.t / 0.5, (f.T - f.t) / 0.3); c.globalAlpha = k; const g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.R); g.addColorStop(0, 'rgba(30,58,138,0.25)'); g.addColorStop(1, 'rgba(30,58,138,0)'); c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y, f.R, 0, Math.PI * 2); c.fill(); c.strokeStyle = 'rgba(191,219,254,0.5)'; c.lineWidth = 2; c.beginPath(); c.arc(f.x, f.y, f.R * (0.85 + 0.15 * Math.sin(now * 10)), 0, Math.PI * 2); c.stroke(); break; }
                case 'kWave': { c.translate(f.x, f.y); c.rotate(f.a); const W = f.W; c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(-30, 0, 14, 0); g.addColorStop(0, 'rgba(249,168,212,0)'); g.addColorStop(1, 'rgba(240,249,255,0.85)'); c.fillStyle = g; c.beginPath(); c.moveTo(-30, -W / 2); c.quadraticCurveTo(22, 0, -30, W / 2); c.quadraticCurveTo(0, 0, -30, -W / 2); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-28, -W / 2); c.quadraticCurveTo(20, 0, -28, W / 2); c.stroke(); break; }
                case 'shards': { const k = 1 - f.t / f.T, n = f.big ? 14 : 9; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + f.seed, d = (10 + k * (f.big ? 80 : 50)) * (0.6 + ((i * 7) % 5) / 10); c.save(); c.translate(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d); c.rotate(a + k * 4); c.globalAlpha = 1 - k; c.fillStyle = i % 3 ? '#e0f2fe' : '#f9a8d4'; c.beginPath(); c.moveTo(0, -6); c.lineTo(4, 3); c.lineTo(-3, 5); c.closePath(); c.fill(); c.restore(); } break; }
                case 'kclone': drawClone30(c, f, now); break;
                case 'kSlash': { const k = 1 - f.t / f.T; c.globalAlpha = 1 - k; c.strokeStyle = '#e0f2fe'; c.lineWidth = 6 * (1 - k) + 1; c.lineCap = 'round'; c.beginPath(); c.arc(f.x, f.y, 62, f.a - 1.1 + k * 0.3, f.a + 1.1 * (k * 2 - 1)); c.stroke(); break; }
                case 'kSeal': {
                    const k = Math.min(1, f.t / 0.6, (f.T - f.t) / 0.3); c.globalAlpha = k;
                    const g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.R); g.addColorStop(0, 'rgba(186,230,253,0.28)'); g.addColorStop(0.8, 'rgba(14,116,144,0.15)'); g.addColorStop(1, 'rgba(14,116,144,0)'); c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y, f.R, 0, Math.PI * 2); c.fill();
                    c.strokeStyle = 'rgba(224,242,254,0.8)'; c.lineWidth = 2; c.beginPath(); c.arc(f.x, f.y, f.R, 0, Math.PI * 2); c.stroke();
                    c.save(); c.translate(f.x, f.y); c.rotate(now * 0.4); c.strokeStyle = 'rgba(224,242,254,0.45)'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; c.moveTo(Math.cos(a) * f.R * 0.55, Math.sin(a) * f.R * 0.55); c.lineTo(Math.cos(a + 2.094) * f.R * 0.55, Math.sin(a + 2.094) * f.R * 0.55); } c.stroke(); c.restore();
                    c.fillStyle = 'rgba(240,249,255,0.85)'; c.beginPath(); c.arc(f.x, f.y, 18, 0.7, 5.6); c.arc(f.x + 7, f.y - 2, 15, 5.3, 1, true); c.closePath(); c.fill();
                    break;
                }
                case 'kRing': {
                    const el = f.T - f.t, k = Math.min(1, el / 0.8), R = f.R * (1 - 0.8 * k);
                    if (!f.fired) { c.strokeStyle = `rgba(249,168,212,${0.3 + 0.4 * k})`; c.lineWidth = 2; c.beginPath(); c.arc(f.x, f.y, f.R, 0, Math.PI * 2); c.stroke();
                        for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + f.rot + k * 1.2, x = f.x + Math.cos(a) * R, y = f.y + Math.sin(a) * R; c.save(); c.translate(x, y); c.rotate(a + Math.PI / 2); const g = c.createLinearGradient(-12, -24, 12, 24); g.addColorStop(0, 'rgba(240,249,255,0.9)'); g.addColorStop(0.5, 'rgba(147,197,253,0.6)'); g.addColorStop(1, 'rgba(249,168,212,0.8)'); c.fillStyle = g; c.fillRect(-11, -24, 22, 48); c.strokeStyle = '#f8fafc'; c.lineWidth = 2; c.strokeRect(-11, -24, 22, 48); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(-9, -22 + ((now * 60 + i * 9) % 44), 18, 3); c.restore(); } }
                    else { const q = Math.min(1, (el - 0.8) / 0.35); c.globalAlpha = 1 - q; c.strokeStyle = '#fce7f3'; c.lineWidth = 6; c.beginPath(); c.arc(f.x, f.y, 30 + q * f.R, 0, Math.PI * 2); c.stroke(); }
                    break;
                }
                case 'fuma': { c.translate(f.x, f.y); c.rotate(f.rot); c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.arc(4, 6, 24, 0, Math.PI * 2); c.fill(); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.fillStyle = '#94a3b8'; c.beginPath(); c.moveTo(0, -5); c.quadraticCurveTo(18, -10, 30, 0); c.quadraticCurveTo(14, 2, 0, 5); c.closePath(); c.fill(); c.strokeStyle = '#e2e8f0'; c.lineWidth = 1; c.stroke(); } c.fillStyle = '#1e293b'; c.beginPath(); c.arc(0, 0, 7, 0, Math.PI * 2); c.fill(); c.fillStyle = '#a78bfa'; c.beginPath(); c.arc(0, 0, 3, 0, Math.PI * 2); c.fill(); break; }
                case 'log': { c.translate(f.x, f.y); c.rotate(f.a); c.fillStyle = '#7c5a32'; c.fillRect(-16, -9, 32, 18); c.fillStyle = '#a16207'; c.beginPath(); c.ellipse(16, 0, 4, 9, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#3f2a14'; c.lineWidth = 1; c.beginPath(); c.ellipse(16, 0, 2, 5, 0, 0, Math.PI * 2); c.stroke(); break; }
                case 'caltrop': { c.globalAlpha = Math.min(1, f.t / 0.5); c.translate(f.x, f.y); c.rotate(f.rot); c.strokeStyle = '#64748b'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; c.moveTo(0, 0); c.lineTo(Math.cos(a) * 6, Math.sin(a) * 6); } c.stroke(); c.fillStyle = '#cbd5e1'; c.beginPath(); c.arc(0, 0, 1.6, 0, Math.PI * 2); c.fill(); break; }
                case 'nCut': { const k = 1 - f.t / f.T; c.translate(f.x, f.y); c.rotate(f.a); c.globalAlpha = 1 - k; c.strokeStyle = '#ede9fe'; c.lineWidth = 3 * (1 - k) + 1; c.beginPath(); c.moveTo(-40 * (0.4 + k), 0); c.lineTo(40 * (0.4 + k), 0); c.stroke(); c.strokeStyle = 'rgba(124,58,237,0.6)'; c.lineWidth = 8 * (1 - k); c.stroke(); break; }
                case 'nCross': { const k = 1 - f.t / f.T; c.translate(f.x, f.y); c.globalAlpha = 1 - k; c.strokeStyle = '#c4b5fd'; c.lineWidth = 4; [0.8, -0.8].forEach(r => { c.save(); c.rotate(r); c.beginPath(); c.moveTo(-34 - k * 20, 0); c.lineTo(34 + k * 20, 0); c.stroke(); c.restore(); }); break; }
                case 'dice30': { if (!o) break; const k = 1 - f.t / f.T, x = o.x + (f.k ? 18 : -18), y = o.y - 60 - Math.sin(k * Math.PI) * 30; c.translate(x, y); c.rotate((1 - k) * 8); c.fillStyle = '#fafafa'; c.fillRect(-10, -10, 20, 20); c.strokeStyle = f.col; c.lineWidth = 2; c.strokeRect(-10, -10, 20, 20); c.rotate(-(1 - k) * 8); c.font = '13px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(f.ic, 0, 1); break; }
            }
        } catch (e) { /* bỏ qua lỗi vẽ */ }
        c.restore();
    }
    // nhãn trên người: loại đạn Ná / Kính Lực Khai
    players.forEach(p => {
        if (!p || p.hp <= 0 || !isFinite(p.x) || (p.phase26 || 0) !== vp) return; const w = getCurrentWeapon(p); if (!w) return;
        if (w.id === 'SLINGSHOT') { const T = slType30(w); c.save(); c.translate(p.x, p.y + p.radius + 12); c.fillStyle = 'rgba(11,12,15,0.7)'; c.fillRect(-22, -6, 44, 12); SL30.forEach((q, i) => { c.fillStyle = q === T ? q.col : 'rgba(239,231,214,0.18)'; c.fillRect(-19 + i * 13, -3, 11, 6); }); if (w.emp30 > 0) { c.fillStyle = '#facc15'; c.font = '700 9px ' + FONT; c.textAlign = 'left'; c.fillText('×' + w.emp30, 24, 3); } c.restore(); }
        if (isKhai27(p) && (p.kl30 || 0) > 0) { c.save(); c.translate(p.x, p.y + p.radius + 12); for (let i = 0; i < 12; i++) { c.fillStyle = i < p.kl30 ? (p.kl30 >= 12 ? '#f9a8d4' : '#e0f2fe') : 'rgba(239,231,214,0.15)'; c.fillRect(-24 + i * 4, -2, 3, 4); } c.restore(); }
    });
};
