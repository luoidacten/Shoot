/** ==================== REWORK 23 — TÂM ĐIỂM VŨ KHÍ ====================
 *  1) LẬP THỂ KHÔNG GIAN (cận chiến): khối lập phương bay quanh người. Đánh thường phóng khối → mở VÙNG LẬP THỂ 5×5 ô,
 *     địch trong vùng không thoát ra được; đứng trong vùng của mình → vũ khí thành KHÔNG GIAN KIẾM. Ô lưới tự nổ / ô buff.
 *     Bậc Thầy + Kỹ Thuật Cao: 4 trường hợp (khối chưa có vùng · khối đứng ngoài vùng · kiếm có địch trong vùng · kiếm không có địch).
 *  2) MUÔN HÌNH VẠN TRẠNG (đa hình 10 dạng kỳ dị, ngẫu nhiên).
 *  3) LƯU THỦY (đa hình 3 dạng): Thủy Kiếm Vô Dạng · Thủy Roi Cuồng Cuộn · Toái Thủy Phi Đao.
 *  4) KIẾM NĂNG LƯỢNG (đa hình 3 dạng): Lưỡi Đao · Khiên · Pháo Laser.
 *  5) MINI UZI (tầm xa).
 *  Số sát thương: đòn thường theo mốc 600 máu; kỹ năng (Bậc Thầy / Trang Bị Phụ / KTC) theo mốc 200 (rework20 tự ×3).
 */
const W23 = [];
const now23 = () => world.time;
const mm23 = p => p.meleeMult || 1;
const okXY23 = e => !!e && isFinite(e.x) && isFinite(e.y);
const foesAt23 = (p, x, y, R) => enemiesOf(p).filter(e => okXY23(e) && !(e.air > 0) && dist(e.x, e.y, x, y) < R + e.radius);
const stun23 = (e, t) => { e.stun = Math.max(e.stun || 0, t); };
const angTo23 = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const POLY23 = ['MUONHINH', 'LUUTHUY', 'ESWORD'];
function place23(e, x, y) { // dịch chuyển tức thời (không vào vật cản / ra ngoài bản đồ)
    if (!okXY23(e) || !isFinite(x) || !isFinite(y)) return false;
    x = Math.max(e.radius, Math.min(MAP_W - e.radius, x)); y = Math.max(e.radius, Math.min(MAP_H - e.radius, y));
    if (pointInObstacle(x, y, e.radius)) return false;
    if (e.travel) { e.travel = null; e.air = 0; e.airH = 0; }
    e.x = x; e.y = y; e.kx = e.ky = 0; return true;
}
function slide23(p, a, D, T, h) { // lướt ngắn (không đi xuyên tường)
    const d = Math.max(0, rayFree(p.x, p.y, a, D + p.radius).d - p.radius); if (d < 8) return { x: p.x, y: p.y, d: 0 };
    const s = umbFreeSpot(p, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d); startTravel(p, s.x, s.y, T, null, null, h || 5); return { x: s.x, y: s.y, d };
}

/* ======================================================================================
 *  1) LẬP THỂ KHÔNG GIAN
 * ====================================================================================== */
WEAPONS.SPACECUBE = { id: 'SPACECUBE', name: 'Lập Thể Không Gian', icon: '🧊', type: 'MELEE', mode: 'charge', chargeTime: 0.55, aim: 'line', color: '#a78bfa', damage: 32, fireRate: 24, range: 320, durability: 60, maxDurability: 60, moveScale: 1.05, width: 4, len: 22, tier: 3,
    desc: 'Khối LẬP PHƯƠNG bay quanh bạn. 🧊 Đánh thường: phóng khối về phía trước, chạm địch / hết đà → mở VÙNG LẬP THỂ 5×5 ô (6 giây): địch trong vùng KHÔNG RA ĐƯỢC; giữ thả = vùng to hơn, ném xa hơn. Lưới tự sinh ô 💣 nổ (cảnh báo rồi nổ trong ô) và ô buff (💨 tốc · 🛡 khiên · ✚ hồi máu · ⚔ +20% sát thương) — bạn bước vào để nhận. 🗡 Đứng trong vùng của mình → KHÔNG GIAN KIẾM: chém 3 đòn, đòn 3 CHÉM KHÔNG GIAN choáng địch, dịch nó ra ngay trước mặt bạn rồi choáng lần nữa; giữ thả = DỊCH CHUYỂN 3 LẦN chém địch (chém trùng 1 người giảm 50%).' };
BASE_WEIGHTS.SPACECUBE = 4;
const CUBE_BUFF23 = { haste: ['💨', '#67e8f9'], shield: ['🛡', '#93c5fd'], heal: ['✚', '#4ade80'], power: ['⚔', '#f472b6'] };
const cubeZone23 = p => W23.find(f => f && f.kind === 'cubeZone' && f.owner === p.id);
const inBox23 = (z, x, y, pad) => !!z && Math.abs(x - z.x) < z.h - (pad || 0) && Math.abs(y - z.y) < z.h - (pad || 0);
const cubeSword23 = p => { const z = cubeZone23(p); return !!z && inBox23(z, p.x, p.y); };
function cellXY23(z, i) { const cs = 2 * z.h / z.N; return { x: z.x - z.h + cs * ((i % z.N) + 0.5), y: z.y - z.h + cs * (Math.floor(i / z.N) + 0.5), cs }; }
function openZone23(p, x, y, h, T, o) {
    for (let i = W23.length - 1; i >= 0; i--) { const f = W23[i]; if (f && f.kind === 'cubeZone' && f.owner === p.id) W23.splice(i, 1); }
    x = Math.max(h, Math.min(MAP_W - h, x)); y = Math.max(h, Math.min(MAP_H - h, y));
    const z = Object.assign({ kind: 'cubeZone', owner: p.id, x, y, h, N: 5, t: T, T, tick: 0.5, cells: new Array(25).fill(null), trap: new Set() }, o || {});
    W23.push(z);
    foesAt23(p, x, y, h * 1.42).forEach(e => { if (inBox23(z, e.x, e.y)) z.trap.add(e.id); });
    ring(x, y, 10, h * 1.3, '#a78bfa', 0.45, 6); spark(x, y, '#c4b5fd', 18, 320); AudioSys.playAt('teleport', x, y, 0.6); AudioSys.playAt('magic', x, y, 0.4); addShake(4);
    floatText(x, y - h - 10, '🧊 VÙNG LẬP THỂ', '#c4b5fd', 14);
    return z;
}
function cubeBuff23(p, type) {
    const now = now23();
    if (type === 'haste') p.st.haste = Math.max(p.st.haste || 0, 2.5);
    else if (type === 'shield') { p.st.shield = Math.max(0, p.st.shield || 0) + 40; p.st.shieldT = Math.max(p.st.shieldT || 0, 4); }
    else if (type === 'heal') p.hp = Math.min(p.maxHp, p.hp + 8 * HEALK);
    else p.cubePow23 = now + 4;
    floatText(p.x, p.y - 40, `${CUBE_BUFF23[type][0]} ${{ haste: 'TỐC ĐỘ', shield: 'KHIÊN', heal: 'HỒI MÁU', power: '+20% SÁT THƯƠNG' }[type]}`, CUBE_BUFF23[type][1], 13);
    ring(p.x, p.y, 6, 40, CUBE_BUFF23[type][1], 0.35, 4); AudioSys.playAt(type === 'heal' ? 'heal' : type === 'shield' ? 'shield_up' : 'magic', p.x, p.y, 0.4);
}
function cubeBlow23(o, z, i) { // ô nổ
    const C = cellXY23(z, i), hw = C.cs / 2;
    enemiesOf(o).forEach(e => { if (okXY23(e) && Math.abs(e.x - C.x) < hw + e.radius * 0.6 && Math.abs(e.y - C.y) < hw + e.radius * 0.6) { dealDamage(e, z._skill ? 12 : 30, o.id, { knock: 200, angle: Math.atan2(e.y - C.y, e.x - C.x) }); stun23(e, 0.2); } });
    W23.push({ kind: 'cellBoom', owner: o.id, x: C.x, y: C.y, s: C.cs, t: 0.35, T: 0.35 });
    spark(C.x, C.y, '#e879f9', 10, 260); AudioSys.playAt('explosion', C.x, C.y, 0.25);
}
function cubeShoot23(p, w, ang, big) {
    w.out23 = true;
    W23.push({ kind: 'cubeShot', owner: p.id, wid: w, x: p.x + Math.cos(ang) * 22, y: p.y + Math.sin(ang) * 22, a: ang, d: 0, max: big ? 430 : 320, sp: 900, big, spin: 0, t: 2 });
    AudioSys.playAt('throw', p.x, p.y, 0.5);
}
function cubeFire23(p, w, ang, charge) {
    const now = now23(), sword = cubeSword23(p);
    if (!sword) { // ---- dạng KHỐI ----
        if (w.out23) { p.cooldown = 6; return; }
        meleeBook(p, w, ang, charge >= 0.9 ? 30 : 24);
        cubeShoot23(p, w, ang, charge >= 0.9);
        return;
    }
    // ---- KHÔNG GIAN KIẾM ----
    if (charge >= 0.9) { // DỊCH CHUYỂN 3 LẦN
        meleeBook(p, w, ang, 44); const hits = [];
        for (let k = 0; k < 3; k++) p.shotQueue.push({ t: k * 0.2, fn: () => {
            if (p.hp <= 0) return;
            const L = enemiesOf(p).filter(e => okXY23(e) && !(e.air > 0) && dist(e.x, e.y, p.x, p.y) < 380 && targetable(p, e)).sort((u, v) => dist(p.x, p.y, u.x, u.y) - dist(p.x, p.y, v.x, v.y));
            const e = L.find(q => !hits.includes(q.id)) || L[0];
            if (!e) { const x0 = p.x, y0 = p.y, s = slide23(p, p.angle, 90, 0.08, 3); afterImages(p, x0, y0, s.x, s.y, 3, '#a78bfa'); return; }
            const rep = hits.includes(e.id), a0 = angTo23(e, p), x0 = p.x, y0 = p.y; hits.push(e.id);
            let ok = false; for (const off of [Math.PI, Math.PI * 0.6, -Math.PI * 0.6, 0]) { if (place23(p, e.x + Math.cos(a0 + off) * (e.radius + p.radius + 8), e.y + Math.sin(a0 + off) * (e.radius + p.radius + 8))) { ok = true; break; } }
            W23.push({ kind: 'rift', owner: p.id, x1: x0, y1: y0, x2: p.x, y2: p.y, t: 0.3, T: 0.3 });
            p.angle = angTo23(p, e); p.st.invuln = Math.max(p.st.invuln || 0, 0.2);
            dealDamage(e, 34 * mm23(p) * (rep ? 0.5 : 1) * attackMult(p, w), p.id, { melee: true, knock: 140, angle: p.angle }); stun23(e, 0.25);
            slashes.push({ x: p.x, y: p.y, ownerId: p.id, angle: p.angle, range: 70 + p.radius, color: '#c4b5fd', width: 12, life: 0.18, maxLife: 0.18, swing: k % 2 ? -1 : 1, line: false });
            if (rep) floatText(e.x, e.y - 40, '½ TRÙNG MỤC TIÊU', '#a5b4fc', 11);
            spark(e.x, e.y, '#c4b5fd', 10, 280); AudioSys.playAt('teleport', p.x, p.y, 0.4); hitStop(0.03);
        } });
        floatText(p.x, p.y - 44, '🌀 DỊCH CHUYỂN TAM TRẢM', '#c4b5fd', 14);
        return;
    }
    const n = (p.cs23N = now - (p.cs23T || -9) < 1.2 ? ((p.cs23N || 0) % 3) + 1 : 1); p.cs23T = now;
    meleeBook(p, w, ang, n === 3 ? 30 : 19);
    const m = attackMult(p, w) * mm23(p), R = n === 3 ? 110 : 98;
    slashes.push({ x: p.x, y: p.y, ownerId: p.id, angle: ang, range: R + p.radius, color: n === 3 ? '#f0abfc' : '#a78bfa', width: n === 3 ? 14 : 10, life: 0.2, maxLife: 0.2, swing: n === 2 ? -1 : 1, line: false });
    const hit = arcFoes(p, ang, R, n === 3 ? 0.8 : 1.05);
    hit.forEach(e => {
        dealDamage(e, (n === 3 ? 40 : 32) * m, p.id, { melee: true, knock: n === 3 ? 1 : 150, angle: Math.atan2(e.y - p.y, e.x - p.x) }); p.stats.hits++;
        if (n === 3) { // CHÉM KHÔNG GIAN
            stun23(e, 0.45); const ox = e.x, oy = e.y;
            if (place23(e, p.x + Math.cos(ang) * (p.radius + e.radius + 22), p.y + Math.sin(ang) * (p.radius + e.radius + 22))) W23.push({ kind: 'rift', owner: p.id, x1: ox, y1: oy, x2: e.x, y2: e.y, t: 0.35, T: 0.35 });
            floatText(e.x, e.y - 44, '✦ CHÉM KHÔNG GIAN', '#f0abfc', 13);
            p.shotQueue.push({ t: 0.3, fn: () => { if (e.hp <= 0 || !okXY23(e)) return; stun23(e, 0.7); dealDamage(e, 14 * mm23(p), p.id, { melee: true, knock: 1 }); ring(e.x, e.y, 4, 34, '#f0abfc', 0.3, 3); floatText(e.x, e.y - 30, '💫 CHOÁNG', '#f0abfc', 11); } });
        }
    });
    if (hit.length) { hitStop(n === 3 ? 0.06 : 0.03); addShake(n === 3 ? 5 : 2); }
    AudioSys.playAt(n === 3 ? 'teleport' : 'swing', p.x, p.y, 0.45);
    hitDecoysObs(p, p.x + Math.cos(ang) * 60, p.y + Math.sin(ang) * 60, 40, 30);
}
// tình huống chung cho Bậc Thầy & KTC
function cubeCase23(p) { const z = cubeZone23(p); if (!z) return 1; if (!inBox23(z, p.x, p.y)) return 2; return enemiesOf(p).some(e => okXY23(e) && inBox23(z, e.x, e.y)) ? 3 : 4; }
function cubeMaster23(p) {
    const z = cubeZone23(p), c = cubeCase23(p), w = getCurrentWeapon(p);
    if (c === 1) { openZone23(p, p.x, p.y, 150, 6); foesAt23(p, p.x, p.y, 260).forEach(e => { const a = angTo23(e, p); e.kx += Math.cos(a) * 420; e.ky += Math.sin(a) * 420; }); floatText(p.x, p.y - 50, '🧊 LẬP THỂ TỨC THỜI', '#c4b5fd', 15); if (w) w.out23 = false; }
    else if (c === 2) { const x0 = p.x, y0 = p.y; place23(p, z.x, z.y) || place23(p, z.x + 30, z.y); W23.push({ kind: 'rift', owner: p.id, x1: x0, y1: y0, x2: p.x, y2: p.y, t: 0.4, T: 0.4 }); enemiesOf(p).forEach(e => { if (okXY23(e) && inBox23(z, e.x, e.y)) { stun23(e, 0.7); dealDamage(e, 8, p.id, { knock: 1 }); } }); p.st.invuln = Math.max(p.st.invuln || 0, 0.3); ring(p.x, p.y, 8, z.h, '#a78bfa', 0.4, 6); floatText(p.x, p.y - 50, '🌀 XUYÊN KHÔNG', '#c4b5fd', 15); AudioSys.playAt('teleport', p.x, p.y, 0.7); }
    else if (c === 3) { const free = z.cells.map((q, i) => i); enemiesOf(p).forEach(e => { if (!okXY23(e) || !inBox23(z, e.x, e.y)) return; const i = free.splice(Math.floor(Math.random() * free.length), 1)[0], C = cellXY23(z, i), ox = e.x, oy = e.y; if (place23(e, C.x, C.y)) W23.push({ kind: 'rift', owner: p.id, x1: ox, y1: oy, x2: e.x, y2: e.y, t: 0.35, T: 0.35 }); stun23(e, 0.9); dealDamage(e, 8, p.id, { knock: 1 }); floatText(e.x, e.y - 40, '🔀 HOÁN VỊ', '#c4b5fd', 12); }); floatText(p.x, p.y - 50, '🔀 HOÁN VỊ KHÔNG GIAN', '#c4b5fd', 15); AudioSys.playAt('teleport', p.x, p.y, 0.6); addShake(5); }
    else { z.t += 4; z.T += 4; z.h = Math.min(240, z.h + 40); z.cells = z.cells.map(() => ({ s: 'buff', b: Object.keys(CUBE_BUFF23)[Math.floor(Math.random() * 4)], t: 5 })); ring(z.x, z.y, 10, z.h * 1.3, '#f0abfc', 0.5, 6); floatText(p.x, p.y - 50, '✨ MỞ RỘNG LẬP THỂ · TOÀN Ô BUFF', '#f0abfc', 15); AudioSys.playAt('magic', p.x, p.y, 0.6); }
}
function cubeUlt23(p) {
    const z = cubeZone23(p), c = cubeCase23(p), a = aimDir(p), d = Math.max(80, Math.min(400, p.skillDist || 300));
    if (c === 1) { // THIÊN LAO LẬP THỂ
        const zz = openZone23(p, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, 220, 7);
        enemiesOf(p).forEach(e => { if (okXY23(e) && inBox23(zz, e.x, e.y)) { dealDamage(e, 10, p.id, { knock: 1 }); stun23(e, 0.6); } });
        zz.cells = zz.cells.map((q, i) => i % 3 === 0 ? { s: 'bomb', t: 0.9 + Math.random() * 0.6 } : null);
        floatText(p.x, p.y - 50, '⬛ THIÊN LAO LẬP THỂ', '#c4b5fd', 16); const w = getCurrentWeapon(p); if (w) w.out23 = false;
    } else if (c === 2) { // SỤP ĐỔ KHÔNG GIAN
        z.implode = 0.6; z.t = Math.min(z.t, 0.75); floatText(p.x, p.y - 50, '💥 SỤP ĐỔ KHÔNG GIAN', '#f0abfc', 16); AudioSys.playAt('magic', z.x, z.y, 0.8);
    } else if (c === 3) { // VẠN NHẬN KHÔNG GIAN: 12 đường chém xé ngang vùng
        for (let k = 0; k < 12; k++) p.shotQueue.push({ t: k * 0.09, fn: () => {
            const zz = cubeZone23(p); if (!zz) return; const t = Math.random() * Math.PI, ex = enemiesOf(p).filter(e => okXY23(e) && inBox23(zz, e.x, e.y)), tg = ex[k % Math.max(1, ex.length)];
            const cx = tg ? tg.x : zz.x, cy = tg ? tg.y : zz.y, L = zz.h * 1.4, x1 = cx - Math.cos(t) * L, y1 = cy - Math.sin(t) * L, x2 = cx + Math.cos(t) * L, y2 = cy + Math.sin(t) * L;
            W23.push({ kind: 'cut', owner: p.id, x1, y1, x2, y2, t: 0.28, T: 0.28 });
            enemiesOf(p).forEach(e => { if (okXY23(e) && segDist(e.x, e.y, x1, y1, x2, y2) < e.radius + 16) { dealDamage(e, 6, p.id, { knock: 60, angle: t + Math.PI / 2 }); stun23(e, 0.15); } });
            AudioSys.playAt('swing', cx, cy, 0.35);
        } });
        floatText(p.x, p.y - 50, '✦ VẠN NHẬN KHÔNG GIAN', '#f0abfc', 16);
    } else { // LẬP THỂ CỘNG HƯỞNG
        z.h = Math.min(260, z.h * 1.4); z.ripple = { t: 0, x: p.x, y: p.y, done: new Set() };
        p.st.haste = Math.max(p.st.haste || 0, 3); p.st.shield = Math.max(0, p.st.shield || 0) + 20; p.st.shieldT = Math.max(p.st.shieldT || 0, 4);
        floatText(p.x, p.y - 50, '〰 LẬP THỂ CỘNG HƯỞNG', '#f0abfc', 16); AudioSys.playAt('magic', p.x, p.y, 0.7);
    }
}

/* ======================================================================================
 *  2) MUÔN HÌNH VẠN TRẠNG — 10 dạng kỳ dị
 * ====================================================================================== */
const MH23 = [
    { k: 'shark',  n: 'Vây Cá Mập',  i: '🦈', type: 'MELEE', aim: 'line', R: 220, col: '#60a5fa', cd: 34, t: 'lặn xuống đất lao tới rồi NGOẠM (choáng)' },
    { k: 'sand',   n: 'Đồng Hồ Cát', i: '⏳', type: 'GUN',   aim: 'line', R: 420, col: '#fcd34d', cd: 30, t: 'hạt cát TUA NGƯỢC địch về chỗ 1.5 giây trước + chậm' },
    { k: 'horn',   n: 'Kèn Đồng',    i: '🎺', type: 'GUN',   aim: 'arc',  R: 210, col: '#fbbf24', cd: 36, t: 'sóng âm thổi bay cực mạnh, câm lặng, xoá đạn' },
    { k: 'bubble', n: 'Bong Bóng',   i: '🫧', type: 'GUN',   aim: 'line', R: 400, col: '#a5f3fc', cd: 30, t: 'nhốt địch lơ lửng trong bóng rồi NỔ BỐP' },
    { k: 'mirror', n: 'Gương Vỡ',    i: '🪞', type: 'GUN',   aim: 'line', R: 520, col: '#e0f2fe', cd: 26, t: '5 mảnh gương nảy tường 4 lần' },
    { k: 'cat',    n: 'Mèo Lười',    i: '🐈', type: 'GUN',   aim: 'line', R: 280, col: '#fdba74', cd: 40, t: 'ném mèo cào địch 6 giây (thỉnh thoảng ngủ gật), tối đa 2 con' },
    { k: 'magnet', n: 'Nam Châm',    i: '🧲', type: 'MELEE', aim: 'arc',  R: 260, col: '#f87171', cd: 32, t: 'hút địch về phía bạn, hút & nuốt đạn địch thành khiên' },
    { k: 'chick',  n: 'Gà Cao Su',   i: '🐔', type: 'MELEE', aim: 'arc',  R: 95,  col: '#fde047', cd: 24, t: 'CHÍP! đập văng cực xa, choáng váng' },
    { k: 'hole',   n: 'Hố Đen Mini', i: '🕳️', type: 'GUN',   aim: 'line', R: 380, col: '#a78bfa', cd: 50, t: 'quả cầu chậm hút mọi thứ rồi phát nổ' },
    { k: 'bread',  n: 'Bánh Mì Thần', i: '🥖', type: 'MELEE', aim: 'arc', R: 90,  col: '#d97706', cd: 22, t: 'đập BỐP, mỗi đòn hồi máu cho bạn' }
];
WEAPONS.MUONHINH = { id: 'MUONHINH', name: 'Muôn Hình Vạn Trạng', icon: '🎲', type: 'MELEE', mode: 'charge', chargeTime: 0.5, aim: 'line', color: '#f472b6', damage: 30, fireRate: 30, range: 220, durability: 70, maxDurability: 70, moveScale: 1.05, width: 5, len: 16, tier: 3,
    desc: 'Đa hình 10 DẠNG kỳ dị, biến ngẫu nhiên: ' + MH23.map(F => `${F.i} ${F.n} (${F.t})`).join(' · ') + '. Cứ 5 đòn tự biến hình; giữ rồi thả = BIẾN HÌNH ngay sang dạng khác.' };
BASE_WEIGHTS.MUONHINH = 4;
const mhF23 = w => MH23[(w && w.form >= 0 && w.form < 10) ? w.form : 0];
function mhSet23(w, i) { w.form = i; const F = MH23[i]; w.type = F.type; w.aim = F.aim; w.range = F.R; w.color = F.col; w.name = `Muôn Hình · ${F.n}`; w.uses23 = 0; }
function mhMorph23(p, w) {
    let i; do { i = Math.floor(Math.random() * 10); } while (i === w.form);
    mhSet23(w, i); const F = MH23[i];
    for (let k = 0; k < 14; k++) { const t = Math.random() * 6.28, s = 80 + Math.random() * 160; particles.push({ x: p.x, y: p.y, vx: Math.cos(t) * s, vy: Math.sin(t) * s, life: 0.6, maxLife: 0.6, color: ['#f472b6', '#facc15', '#60a5fa', '#4ade80', '#a78bfa'][k % 5], size: 3, glow: true, drag: 0.9 }); }
    smoke(p.x, p.y, 3, 'rgba(244,114,182,0.35)', 16); AudioSys.playAt('magic', p.x, p.y, 0.45);
    floatText(p.x, p.y - 48, `🎲 BIẾN HÌNH → ${F.i} ${F.n}`, F.col, 14);
}
function mhProj23(p, ang, sub, o) { W23.push(Object.assign({ kind: 'mhProj', sub, owner: p.id, x: p.x + Math.cos(ang) * 20, y: p.y + Math.sin(ang) * 20, a: ang, d: 0, t: 3, spin: 0 }, o)); }
function mhAttack23(p, w, ang, k) { // k: hệ số sát thương (kỹ năng truyền 0.5 vì rework20 đã ×3)
    const F = mhF23(w), now = now23(), m = attackMult(p, w) * k;
    if (F.k === 'shark') {
        const s = slide23(p, ang, 200, 0.28, 3); p.mhShark23 = now + 0.3; p.st.invuln = Math.max(p.st.invuln || 0, 0.25);
        p.shotQueue.push({ t: 0.29, fn: () => { if (p.hp <= 0) return; W23.push({ kind: 'bite', owner: p.id, x: p.x, y: p.y, a: ang, t: 0.3, T: 0.3 });
            foesAt23(p, p.x, p.y, 80).forEach(e => { dealDamage(e, 40 * m * mm23(p), p.id, { melee: true, knock: 220, angle: angTo23(p, e) }); stun23(e, 0.4); floatText(e.x, e.y - 40, '🦈 NGOẠM!', '#60a5fa', 13); });
            spark(p.x, p.y, '#bfdbfe', 12, 260); AudioSys.playAt('slam', p.x, p.y, 0.5); addShake(4); } });
        AudioSys.playAt('whoosh', p.x, p.y, 0.5);
    } else if (F.k === 'sand') { mhProj23(p, ang, 'sand', { sp: 760, max: 420, r: 9, dmg: 26 * m }); AudioSys.playAt('magic', p.x, p.y, 0.4); }
    else if (F.k === 'horn') {
        W23.push({ kind: 'horn', owner: p.id, x: p.x, y: p.y, a: ang, t: 0.45, T: 0.45 });
        enemiesOf(p).forEach(e => { if (!okXY23(e) || e.air > 0) return; const d = dist(e.x, e.y, p.x, p.y); if (d < 210 + e.radius && Math.abs(angleDiff(angTo23(p, e), ang)) < 0.6) { dealDamage(e, 22 * m, p.id, { knock: 950, angle: angTo23(p, e) }); e.st.silence = Math.max(e.st.silence || 0, 1); floatText(e.x, e.y - 40, '🎺 BƯỜNG!', '#fbbf24', 13); } });
        for (let i = bullets.length - 1; i >= 0; i--) { const b = bullets[i]; if (!b || b.owner === p.id) continue; if (dist(b.x, b.y, p.x, p.y) < 220 && Math.abs(angleDiff(Math.atan2(b.y - p.y, b.x - p.x), ang)) < 0.65) bullets.splice(i, 1); }
        AudioSys.playAt('cannon', p.x, p.y, 0.5); addShake(6);
    } else if (F.k === 'bubble') { mhProj23(p, ang, 'bubble', { sp: 400, max: 400, r: 14, dmg: 32 * m }); AudioSys.playAt('magic', p.x, p.y, 0.3); }
    else if (F.k === 'mirror') {
        const m0 = muzzle(p, w, ang);
        for (let i = 0; i < 5; i++) { const b = spawnBullet(p, m0.x, m0.y, ang + (i - 2) * 0.16, { speed: 19, damage: 12 * m, range: 560, bounces: 4, size: 3, color: '#e0f2fe', trail: 30, knock: 80 }); if (b) b.mirror23 = true; }
        AudioSys.playAt('glass', p.x, p.y, 0.6);
    } else if (F.k === 'cat') {
        const cats = W23.filter(f => f && f.kind === 'cat' && f.owner === p.id); if (cats.length >= 2) { const j = W23.indexOf(cats[0]); if (j >= 0) W23.splice(j, 1); }
        const d = Math.min(280, rayFree(p.x, p.y, ang, 280).d), s = umbFreeSpot(p, p.x + Math.cos(ang) * d, p.y + Math.sin(ang) * d);
        W23.push({ kind: 'cat', owner: p.id, x: p.x, y: p.y, tx: s.x, ty: s.y, fly: 0.35, t: 6.35, tick: 0.5, nap: 0, dmg: 9 * m, face: 1 });
        AudioSys.playAt('throw', p.x, p.y, 0.4); floatText(p.x, p.y - 36, '🐈 MEO~', '#fdba74', 12);
    } else if (F.k === 'magnet') {
        W23.push({ kind: 'magnet', owner: p.id, t: 0.5, T: 0.5 });
        foesAt23(p, p.x, p.y, 260).forEach(e => { const a = angTo23(e, p), d = dist(e.x, e.y, p.x, p.y); e.kx += Math.cos(a) * Math.min(700, d * 3.2); e.ky += Math.sin(a) * Math.min(700, d * 3.2); dealDamage(e, 14 * m, p.id, { knock: 1 }); stun23(e, 0.25); });
        let n = 0; for (let i = bullets.length - 1; i >= 0; i--) { const b = bullets[i]; if (!b || b.owner === p.id) continue; if (dist(b.x, b.y, p.x, p.y) < 230) { bullets.splice(i, 1); n++; spark(b.x, b.y, '#fca5a5', 3, 120); } }
        if (n) { p.st.shield = Math.min(60, Math.max(0, p.st.shield || 0) + n * 5); p.st.shieldT = Math.max(p.st.shieldT || 0, 3); floatText(p.x, p.y - 40, `🧲 NUỐT ${n} ĐẠN → KHIÊN`, '#fca5a5', 12); }
        AudioSys.playAt('zap', p.x, p.y, 0.5);
    } else if (F.k === 'chick' || F.k === 'bread') {
        const chick = F.k === 'chick';
        slashes.push({ x: p.x, y: p.y, ownerId: p.id, angle: ang, range: F.R + p.radius, color: F.col, width: 12, life: 0.18, maxLife: 0.18, swing: 1, line: false });
        const hit = arcFoes(p, ang, F.R, 0.95);
        hit.forEach(e => { dealDamage(e, (chick ? 32 : 26) * m * mm23(p), p.id, { melee: true, knock: chick ? 780 : 200, angle: angTo23(p, e) }); if (chick) { stun23(e, 0.3); e.st.slow = Math.max(e.st.slow || 0, 1.2); floatText(e.x, e.y - 40, '🐔 CHÍP!!', '#fde047', 14); } p.stats.hits++; });
        if (!chick && hit.length) { const h = 8 * HEALK; p.hp = Math.min(p.maxHp, p.hp + h); floatText(p.x, p.y - 36, `🥖 BỐP! +${h}`, '#fbbf24', 12); for (let i = 0; i < 6; i++) particles.push({ x: p.x + Math.cos(ang) * 40, y: p.y + Math.sin(ang) * 40, vx: (Math.random() - 0.5) * 200, vy: (Math.random() - 0.5) * 200, life: 0.5, maxLife: 0.5, color: '#fcd34d', size: 2.5, drag: 0.9 }); }
        if (hit.length) hitStop(0.04);
        AudioSys.playAt(chick ? 'tick' : 'swing', p.x, p.y, 0.6); if (chick) AudioSys.playAt('tick', p.x, p.y, 0.5);
        hitDecoysObs(p, p.x + Math.cos(ang) * 55, p.y + Math.sin(ang) * 55, 40, 26);
    } else if (F.k === 'hole') { mhProj23(p, ang, 'hole', { sp: 250, max: 380, r: 16, dmg: 38 * m }); AudioSys.playAt('magic', p.x, p.y, 0.5); }
}
function mhFire23(p, w, ang, charge) {
    if (!(w.form >= 0 && w.form < 10)) mhSet23(w, Math.floor(Math.random() * 10));
    if (charge >= 0.9) { meleeBook(p, w, ang, 16); mhMorph23(p, w); return; }
    meleeBook(p, w, ang, mhF23(w).cd); mhAttack23(p, w, ang, 1);
    w.uses23 = (w.uses23 || 0) + 1; if (w.uses23 >= 5) mhMorph23(p, w);
}
function mhMaster23(p) { // Bậc Thầy / Trang Bị Phụ: ĐỘT BIẾN — dùng dạng hiện tại 2 lần (mạnh hơn) rồi biến hình
    const w = getCurrentWeapon(p); if (!w || w.id !== 'MUONHINH') return; const a = aimDir(p);
    mhAttack23(p, w, a, 0.5 * 1.4);
    p.shotQueue.push({ t: 0.32, fn: () => { if (p.hp <= 0 || getCurrentWeapon(p) !== w) return; mhAttack23(p, w, p.angle, 0.5 * 1.4); mhMorph23(p, w); } });
    floatText(p.x, p.y - 50, `🧬 ĐỘT BIẾN · ${mhF23(w).i}×2`, '#f472b6', 15);
}
function mhUlt23(p) { // KTC: VẠN HÌNH LOẠN VŨ — 5 dạng ngẫu nhiên liên tiếp
    const w = getCurrentWeapon(p); if (!w || w.id !== 'MUONHINH') return;
    for (let k = 0; k < 5; k++) p.shotQueue.push({ t: k * 0.24, fn: () => {
        if (p.hp <= 0 || getCurrentWeapon(p) !== w) return; mhMorph23(p, w);
        const e = enemiesOf(p).filter(q => okXY23(q) && dist(q.x, q.y, p.x, p.y) < 420 && targetable(p, q)).sort((u, v) => dist(p.x, p.y, u.x, u.y) - dist(p.x, p.y, v.x, v.y))[0];
        const a = e ? angTo23(p, e) : p.angle; p.angle = a; mhAttack23(p, w, a, 0.5 * 1.2);
    } });
    floatText(p.x, p.y - 50, '🎲 VẠN HÌNH LOẠN VŨ', '#f472b6', 16);
}

/* ======================================================================================
 *  3) LƯU THỦY — 3 dạng
 * ====================================================================================== */
const LT23 = {
    sword:  { n: 'Thủy Kiếm Vô Dạng', i: '💧', type: 'MELEE', aim: 'arc',  R: 95,  col: '#38bdf8', next: 'whip' },
    whip:   { n: 'Thủy Roi Cuồng Cuộn', i: '🌊', type: 'MELEE', aim: 'line', R: 175, col: '#0ea5e9', next: 'dagger' },
    dagger: { n: 'Toái Thủy Phi Đao', i: '🔪', type: 'GUN',   aim: 'line', R: 460, col: '#7dd3fc', next: 'sword' }
};
WEAPONS.LUUTHUY = { id: 'LUUTHUY', name: 'Lưu Thủy', icon: '💧', type: 'MELEE', mode: 'charge', chargeTime: 0.5, aim: 'arc', color: '#38bdf8', damage: 28, fireRate: 18, range: 95, durability: 70, maxDurability: 70, moveScale: 1.1, width: 4, len: 30, tier: 3,
    desc: 'Đa hình NƯỚC 3 dạng. 💧 THỦY KIẾM VÔ DẠNG (cơ động lả lướt): mỗi nhát chém lướt tới, đòn 3 xuyên lướt chém dài, làm chậm. 🌊 THỦY ROI CUỒNG CUỘN (nhanh nhẹn huỷ diệt): quất roi nước rất nhanh tầm 175, đòn 3 XOÁY NƯỚC 360° hút địch vào. 🔪 TOÁI THỦY PHI ĐAO (vô ảnh, đánh xa): phóng 3 phi đao nước, mỗi lần phóng ẩn thân chốc lát & né ngang. Giữ rồi thả: CHUYỂN DẠNG kèm chiêu — → Roi: THỦY TRIỀU nổ nước · → Phi Đao: SƯƠNG MÙ lùi lại tàng hình · → Kiếm: THỦY ẢNH TRẢM lướt chém.' };
BASE_WEIGHTS.LUUTHUY = 4;
function ltSet23(w, f) { const F = LT23[f] || LT23.sword; w.form = LT23[f] ? f : 'sword'; w.type = F.type; w.aim = F.aim; w.range = F.R; w.color = F.col; w.name = `Lưu Thủy · ${F.n}`; }
function ltFire23(p, w, ang, charge) {
    const now = now23(); if (!LT23[w.form]) ltSet23(w, 'sword'); const m = attackMult(p, w) * mm23(p);
    if (charge >= 0.9) { // CHUYỂN DẠNG
        const nf = LT23[w.form].next; meleeBook(p, w, ang, 18); ltSet23(w, nf); p.lt23N = 0;
        if (nf === 'whip') { W23.push({ kind: 'ltBurst', owner: p.id, x: p.x, y: p.y, R: 130, t: 0.45, T: 0.45 }); foesAt23(p, p.x, p.y, 130).forEach(e => { dealDamage(e, 22 * m, p.id, { melee: true, knock: 420, angle: angTo23(p, e) }); e.st.slow = Math.max(e.st.slow || 0, 1.2); }); AudioSys.playAt('whoosh', p.x, p.y, 0.6); floatText(p.x, p.y - 46, '🌊 THỦY TRIỀU → THỦY ROI', '#0ea5e9', 14); }
        else if (nf === 'dagger') { slide23(p, ang + Math.PI, 160, 0.22, 10); p.st.invis = Math.max(p.st.invis || 0, 1.3); smoke(p.x, p.y, 6, 'rgba(186,230,253,0.45)', 22); AudioSys.playAt('whoosh', p.x, p.y, 0.5); floatText(p.x, p.y - 46, '🌫 SƯƠNG MÙ → PHI ĐAO', '#7dd3fc', 14); }
        else { const ax = p.x, ay = p.y, s = slide23(p, ang, 190, 0.2, 6); p.st.invuln = Math.max(p.st.invuln || 0, 0.2); W23.push({ kind: 'ltTrail', owner: p.id, x1: ax, y1: ay, x2: s.x, y2: s.y, t: 0.35, T: 0.35 }); enemiesOf(p).forEach(e => { if (okXY23(e) && !(e.air > 0) && segDist(e.x, e.y, ax, ay, s.x, s.y) < e.radius + 30) { dealDamage(e, 34 * m, p.id, { melee: true, knock: 200, angle: ang }); e.st.slow = Math.max(e.st.slow || 0, 1); } }); AudioSys.playAt('swing', p.x, p.y, 0.6); floatText(p.x, p.y - 46, '💧 THỦY ẢNH TRẢM → THỦY KIẾM', '#38bdf8', 14); }
        return;
    }
    if (w.form === 'sword') {
        const n = (p.lt23N = now - (p.lt23T || -9) < 1.1 ? ((p.lt23N || 0) % 3) + 1 : 1); p.lt23T = now;
        meleeBook(p, w, ang, n === 3 ? 26 : 17);
        if (n === 3) { const ax = p.x, ay = p.y, s = slide23(p, ang, 160, 0.17, 5); W23.push({ kind: 'ltTrail', owner: p.id, x1: ax, y1: ay, x2: s.x, y2: s.y, t: 0.3, T: 0.3 }); enemiesOf(p).forEach(e => { if (okXY23(e) && !(e.air > 0) && segDist(e.x, e.y, ax, ay, s.x, s.y) < e.radius + 34) { dealDamage(e, 36 * m, p.id, { melee: true, knock: 180, angle: ang }); e.st.slow = Math.max(e.st.slow || 0, 1); p.stats.hits++; } }); AudioSys.playAt('whoosh', p.x, p.y, 0.5); return; }
        slashes.push({ x: p.x, y: p.y, ownerId: p.id, angle: ang, range: 95 + p.radius, color: '#38bdf8', width: 10, life: 0.2, maxLife: 0.2, swing: n === 2 ? -1 : 1, line: false });
        const hit = arcFoes(p, ang, 95, 1.05);
        hit.forEach(e => { dealDamage(e, 28 * m, p.id, { melee: true, knock: 140, angle: angTo23(p, e) }); e.st.slow = Math.max(e.st.slow || 0, 0.6); p.stats.hits++; });
        slide23(p, ang, 45, 0.1, 3);
        if (hit.length) hitStop(0.03); AudioSys.playAt('swing', p.x, p.y, 0.4);
        hitDecoysObs(p, p.x + Math.cos(ang) * 60, p.y + Math.sin(ang) * 60, 40, 28);
        return;
    }
    if (w.form === 'whip') {
        const n = (p.lt23N = now - (p.lt23T || -9) < 0.9 ? ((p.lt23N || 0) % 3) + 1 : 1); p.lt23T = now;
        meleeBook(p, w, ang, n === 3 ? 22 : 12);
        if (n === 3) { // XOÁY NƯỚC
            W23.push({ kind: 'vortex', owner: p.id, x: p.x, y: p.y, R: 150, t: 0.5, T: 0.5 });
            foesAt23(p, p.x, p.y, 150).forEach(e => { const a = angTo23(e, p); dealDamage(e, 24 * m, p.id, { melee: true, knock: 1 }); e.kx += Math.cos(a) * 380; e.ky += Math.sin(a) * 380; e.st.slow = Math.max(e.st.slow || 0, 0.8); p.stats.hits++; });
            AudioSys.playAt('whip', p.x, p.y, 0.6); addShake(3); return;
        }
        W23.push({ kind: 'lash', owner: p.id, a: ang, L: 175, side: n === 2 ? -1 : 1, t: 0.2, T: 0.2 });
        lineFoes(p, ang, 175, 20).forEach(e => { dealDamage(e, 20 * m, p.id, { melee: true, knock: 120, angle: ang }); e.st.slow = Math.max(e.st.slow || 0, 0.4); p.stats.hits++; });
        AudioSys.playAt('whip', p.x, p.y, 0.4);
        return;
    }
    // ---- PHI ĐAO ----
    meleeBook(p, w, ang, 20);
    const m0 = muzzle(p, w, ang);
    [-0.12, 0, 0.12].forEach(o => { const b = spawnBullet(p, m0.x, m0.y, ang + o, { speed: 24, damage: 15 * attackMult(p, w), range: 470, size: 3, color: '#7dd3fc', trail: 34, knock: 70, slow: 0.5 }); if (b) b.ltKnife23 = true; });
    p.lt23Side = -(p.lt23Side || 1); const sa = ang + Math.PI / 2 * p.lt23Side, s = umbFreeSpot(p, p.x + Math.cos(sa) * 46, p.y + Math.sin(sa) * 46);
    afterImages(p, p.x, p.y, s.x, s.y, 3, '#7dd3fc');
    place23(p, s.x, s.y); p.st.invis = Math.max(p.st.invis || 0, 0.55);
    AudioSys.playAt('throw', p.x, p.y, 0.45);
}
function ltMaster23(p) { // Bậc Thầy: THỦY LONG NGÂM
    const a = aimDir(p); W23.push({ kind: 'wdragon', owner: p.id, x: p.x, y: p.y, a, d: 0, max: 440, sp: 560, hit: new Set(), dmg: 14, t: 1.2, ph: 0 });
    AudioSys.playAt('whoosh', p.x, p.y, 0.7); floatText(p.x, p.y - 50, '🐉 THỦY LONG NGÂM', '#38bdf8', 15);
}
function ltNeedles23(p) { // Trang Bị Phụ: THIÊN THỦY CHÂM
    const a = aimDir(p), w = getCurrentWeapon(p), m0 = muzzle(p, w || WEAPONS.LUUTHUY, a);
    for (let i = 0; i < 12; i++) spawnBullet(p, m0.x, m0.y, a + (i - 5.5) * 0.06, { speed: 26, damage: 4, range: 520, size: 2.4, color: '#e0f2fe', trail: 30, knock: 40, slow: 0.6 });
    p.st.invis = Math.max(p.st.invis || 0, 1.5); AudioSys.playAt('throw', p.x, p.y, 0.6); floatText(p.x, p.y - 50, '💦 THIÊN THỦY CHÂM', '#7dd3fc', 15);
}
function ltUlt23(p) { // KTC: ĐẠI HẢI VÔ LƯỢNG
    W23.push({ kind: 'flood', owner: p.id, x: p.x, y: p.y, R: 250, t: 4, T: 4, tick: 0 });
    [0, 1, 2, 3, 4, 5].forEach(k => W23.push({ kind: 'wdragon', owner: p.id, x: p.x, y: p.y, a: k * Math.PI / 3, d: 0, max: 300, sp: 520, hit: new Set(), dmg: 8, t: 0.8, ph: k, small: true }));
    addShake(6); AudioSys.playAt('whoosh', p.x, p.y, 0.9); floatText(p.x, p.y - 50, '🌊 ĐẠI HẢI VÔ LƯỢNG', '#38bdf8', 16);
}

/* ======================================================================================
 *  4) KIẾM NĂNG LƯỢNG — 3 dạng
 * ====================================================================================== */
const ES23 = {
    blade:  { n: 'Lưỡi Đao', i: '⚔️', type: 'MELEE', aim: 'arc',  R: 100, col: '#22d3ee', next: 'shield' },
    shield: { n: 'Khiên',    i: '🛡️', type: 'MELEE', aim: 'arc',  R: 75,  col: '#60a5fa', next: 'cannon' },
    cannon: { n: 'Pháo Laser', i: '🔫', type: 'GUN',  aim: 'line', R: 600, col: '#a78bfa', next: 'blade' }
};
WEAPONS.ESWORD = { id: 'ESWORD', name: 'Kiếm Năng Lượng', icon: '⚡', type: 'MELEE', mode: 'charge', chargeTime: 0.5, aim: 'arc', color: '#22d3ee', damage: 32, fireRate: 17, range: 100, durability: 70, maxDurability: 70, moveScale: 1.02, width: 4, len: 34, tier: 3,
    desc: 'Đa hình NĂNG LƯỢNG 3 dạng. ⚔️ LƯỠI ĐAO (cơ động huỷ diệt): chém 3 đòn cắt cả đạn, đòn 3 lướt chém. 🛡️ KHIÊN (đỡ & thủ): không đánh thì tự chặn đạn phía trước, đòn đánh phía trước −40%; chạm = ĐẬP KHIÊN choáng, ngay sau đó là ĐỠ CHUẨN phản đạn. 🔫 PHÁO LASER (bắn xuyên): tia laser tức thời xuyên mọi kẻ địch trên đường, tốn 1/5 năng lượng (tự hồi). Giữ rồi thả: CHUYỂN DẠNG kèm chiêu — → Khiên: SÓNG CHẮN đẩy lùi + khiên · → Pháo: LÙI PHÁO bắn tia nạp · → Lưỡi: LAO TRẢM.' };
BASE_WEIGHTS.ESWORD = 4;
function esSet23(w, f) { const F = ES23[f] || ES23.blade; w.form = ES23[f] ? f : 'blade'; w.type = F.type; w.aim = F.aim; w.range = F.R; w.color = F.col; w.name = `Kiếm Năng Lượng · ${F.n}`; if (w.en23 === undefined) w.en23 = 5; }
const esOver23 = p => (p.esOver23 || 0) > now23();
function esBeam23(p, a, dmg, wd, col) {
    const free = rayFree(p.x, p.y, a, 620).d, x2 = p.x + Math.cos(a) * free, y2 = p.y + Math.sin(a) * free;
    beams.push({ x1: p.x + Math.cos(a) * 20, y1: p.y + Math.sin(a) * 20, x2, y2, life: 0.2, maxLife: 0.2, color: col || '#a78bfa' });
    lineFoes(p, a, free + 6, wd || 12).forEach(e => { dealDamage(e, dmg, p.id, { knock: 160, angle: a }); spark(e.x, e.y, '#ddd6fe', 6, 220); });
    hitDecoysObs(p, x2, y2, 20, dmg);
}
function esFire23(p, w, ang, charge) {
    const now = now23(); if (!ES23[w.form]) esSet23(w, 'blade'); const m = attackMult(p, w) * mm23(p);
    if (charge >= 0.9) { // CHUYỂN DẠNG
        const nf = ES23[w.form].next; meleeBook(p, w, ang, 18); esSet23(w, nf); p.es23N = 0;
        if (nf === 'shield') { W23.push({ kind: 'esWave', owner: p.id, x: p.x, y: p.y, R: 120, t: 0.4, T: 0.4 }); foesAt23(p, p.x, p.y, 120).forEach(e => { dealDamage(e, 18 * m, p.id, { melee: true, knock: 460, angle: angTo23(p, e) }); stun23(e, 0.3); }); p.st.shield = Math.max(0, p.st.shield || 0) + 40; p.st.shieldT = Math.max(p.st.shieldT || 0, 3); AudioSys.playAt('shield_up', p.x, p.y, 0.6); floatText(p.x, p.y - 46, '🛡️ SÓNG CHẮN → KHIÊN', '#60a5fa', 14); }
        else if (nf === 'cannon') { slide23(p, ang + Math.PI, 140, 0.18, 6); p.shotQueue.push({ t: 0.18, fn: () => { if (p.hp > 0) { esBeam23(p, ang, 44 * m, 18, '#c4b5fd'); AudioSys.playAt('laser', p.x, p.y, 0.7); addShake(4); } } }); floatText(p.x, p.y - 46, '🔫 LÙI PHÁO → PHÁO LASER', '#a78bfa', 14); }
        else { const ax = p.x, ay = p.y, s = slide23(p, ang, 180, 0.18, 6); p.st.invuln = Math.max(p.st.invuln || 0, 0.18); W23.push({ kind: 'esTrail', owner: p.id, x1: ax, y1: ay, x2: s.x, y2: s.y, t: 0.3, T: 0.3 }); enemiesOf(p).forEach(e => { if (okXY23(e) && !(e.air > 0) && segDist(e.x, e.y, ax, ay, s.x, s.y) < e.radius + 30) dealDamage(e, 36 * m, p.id, { melee: true, knock: 220, angle: ang }); }); AudioSys.playAt('laser', p.x, p.y, 0.4); floatText(p.x, p.y - 46, '⚔️ LAO TRẢM → LƯỠI ĐAO', '#22d3ee', 14); }
        return;
    }
    if (w.form === 'blade') {
        const n = (p.es23N = now - (p.es23T || -9) < 1.1 ? ((p.es23N || 0) % 3) + 1 : 1); p.es23T = now;
        meleeBook(p, w, ang, n === 3 ? 28 : 17);
        blockBulletsArc(p, ang, 1.1, p.radius + 70, false);
        if (n === 3) { const ax = p.x, ay = p.y, s = slide23(p, ang, 150, 0.16, 5); W23.push({ kind: 'esTrail', owner: p.id, x1: ax, y1: ay, x2: s.x, y2: s.y, t: 0.3, T: 0.3 }); enemiesOf(p).forEach(e => { if (okXY23(e) && !(e.air > 0) && segDist(e.x, e.y, ax, ay, s.x, s.y) < e.radius + 34) { dealDamage(e, 42 * m, p.id, { melee: true, knock: 240, angle: ang }); p.stats.hits++; } }); AudioSys.playAt('laser', p.x, p.y, 0.45); hitStop(0.04); }
        else {
            slashes.push({ x: p.x, y: p.y, ownerId: p.id, angle: ang, range: 100 + p.radius, color: '#22d3ee', width: 10, life: 0.18, maxLife: 0.18, swing: n === 2 ? -1 : 1, line: false });
            const hit = arcFoes(p, ang, 100, 1.05); hit.forEach(e => { dealDamage(e, 32 * m, p.id, { melee: true, knock: 150, angle: angTo23(p, e) }); p.stats.hits++; });
            if (hit.length) hitStop(0.03); AudioSys.playAt('swing', p.x, p.y, 0.4);
            hitDecoysObs(p, p.x + Math.cos(ang) * 60, p.y + Math.sin(ang) * 60, 40, 32);
        }
        if (esOver23(p)) W23.push({ kind: 'esProj', owner: p.id, x: p.x, y: p.y, a: ang, d: 0, max: 380, sp: 900, hit: new Set(), dmg: 22 * m, t: 1 });
        return;
    }
    if (w.form === 'shield') { // ĐẬP KHIÊN
        meleeBook(p, w, ang, 26); p.esPerf23 = now + 0.4;
        W23.push({ kind: 'esBash', owner: p.id, a: ang, t: 0.25, T: 0.25 });
        arcFoes(p, ang, 75, 1.0).forEach(e => { dealDamage(e, 22 * m, p.id, { melee: true, knock: 340, angle: angTo23(p, e) }); stun23(e, 0.5); p.stats.hits++; });
        AudioSys.playAt('clang', p.x, p.y, 0.5);
        return;
    }
    // ---- PHÁO LASER ----
    if (!esOver23(p) && (w.en23 || 0) < 1) { p.cooldown = 10; if (!p.isBot) floatText(p.x, p.y - 30, '🔋 Hết năng lượng', '#a78bfa', 11); AudioSys.playAt('tick', p.x, p.y, 0.3); return; }
    meleeBook(p, w, ang, 24);
    if (esOver23(p)) { [-0.12, 0, 0.12].forEach(o => esBeam23(p, ang + o, 30 * attackMult(p, w), 12, '#f0abfc')); }
    else { w.en23 -= 1; esBeam23(p, ang, 30 * attackMult(p, w), 12); }
    p.kx -= Math.cos(ang) * 90; p.ky -= Math.sin(ang) * 90; AudioSys.playAt('laser', p.x, p.y, 0.55); p.muzzle = 0.08;
}
function esMaster23(p) { // Bậc Thầy: NĂNG LƯỢNG CUỒNG TRẢM — 6 nhát chém quanh người
    for (let k = 0; k < 6; k++) p.shotQueue.push({ t: k * 0.08, fn: () => { if (p.hp <= 0) return; const a = p.angle + k * Math.PI / 3;
        slashes.push({ x: p.x, y: p.y, ownerId: p.id, angle: a, range: 130, color: '#22d3ee', width: 12, life: 0.2, maxLife: 0.2, swing: k % 2 ? 1 : -1, line: false });
        arcFoes(p, a, 125, 0.6).forEach(e => { dealDamage(e, 7 * mm23(p), p.id, { melee: true, knock: 120, angle: a }); });
        AudioSys.playAt('swing', p.x, p.y, 0.35); } });
    blockBulletsArc(p, 0, Math.PI, p.radius + 90, true);
    floatText(p.x, p.y - 50, '⚡ NĂNG LƯỢNG CUỒNG TRẢM', '#22d3ee', 15);
}
function esSuper23(p) { // Trang Bị Phụ: SIÊU PHÁO
    const a = aimDir(p); esBeam23(p, a, 25, 34, '#e879f9'); p.kx -= Math.cos(a) * 320; p.ky -= Math.sin(a) * 320;
    addShake(8); AudioSys.playAt('laser', p.x, p.y, 0.9); AudioSys.playAt('cannon', p.x, p.y, 0.5); floatText(p.x, p.y - 50, '💥 SIÊU PHÁO', '#e879f9', 15);
}
function esUlt23(p) { // KTC: QUÁ TẢI NĂNG LƯỢNG
    p.esOver23 = now23() + 6; const w = getCurrentWeapon(p); if (w && w.id === 'ESWORD') w.en23 = 5;
    W23.push({ kind: 'esWave', owner: p.id, x: p.x, y: p.y, R: 170, t: 0.5, T: 0.5 });
    foesAt23(p, p.x, p.y, 170).forEach(e => dealDamage(e, 15, p.id, { knock: 380, angle: angTo23(p, e) }));
    p.st.haste = Math.max(p.st.haste || 0, 2); addShake(7); AudioSys.playAt('zap', p.x, p.y, 0.8); floatText(p.x, p.y - 50, '⚡ QUÁ TẢI NĂNG LƯỢNG · 6 GIÂY', '#f0abfc', 16);
}

/* ======================================================================================
 *  5) MINI UZI
 * ====================================================================================== */
WEAPONS.UZI = { id: 'UZI', name: 'Mini Uzi', icon: '🔫', type: 'GUN', mode: 'auto', aim: 'line', color: '#fde047', damage: 12, fireRate: 4, speed: 20, spread: 0.2, range: 320, magSize: 25, mag: 25, reserve: 75, reloadTime: 1.1, moveScale: 1.12, width: 3, len: 9, tier: 3,
    desc: 'Tiểu liên mini: bắn CỰC NHANH, tản rộng, tầm ngắn, cầm nhẹ chạy nhanh. 25 viên × 12 = 300 mỗi băng.' };
BASE_WEIGHTS.UZI = 12;
const uziDual23 = p => (p.uziDual23 || 0) > now23();

/* ======================================================================================
 *  MÓC VÀO HỆ THỐNG
 * ====================================================================================== */
const _makeWeaponR23 = makeWeapon;
makeWeapon = function (id, p) {
    const w = _makeWeaponR23(id, p);
    if (w && w.id === 'MUONHINH' && !(w.form >= 0 && w.form < 10)) mhSet23(w, Math.floor(Math.random() * 10));
    if (w && w.id === 'LUUTHUY') ltSet23(w, 'sword');
    if (w && w.id === 'ESWORD') { w.en23 = 5; esSet23(w, 'blade'); }
    if (w && w.id === 'SPACECUBE') { w.out23 = false; w.form = 'cube'; }
    return w;
};
const _fireWeaponR23 = fireWeapon;
// rework21 / rework23 chặn fireWeapon TRƯỚC lớp độ bền của rework16 → tự trừ 1 độ bền mỗi lần ra đòn
const DUR_IDS23 = ['SPACECUBE', 'MUONHINH', 'LUUTHUY', 'ESWORD', 'AXEGUN', 'LONGSWORD'];
const _fireWeaponDurR23 = (p, w, ang, charge, enemy) => _fireWeaponR23b(p, w, ang, charge, enemy);
fireWeapon = function (p, w, ang, charge, enemy) {
    const t0 = p && p.lastFireT, r = _fireWeaponDurR23(p, w, ang, charge, enemy);
    if (w && DUR_IDS23.includes(w.id) && w.durability !== undefined && p.lastFireT !== t0 && p.lastFireT === world.time && getCurrentWeapon(p) === w && typeof spendDurR16 === 'function') spendDurR16(p, w, 1);
    return r;
};
function _fireWeaponR23b(p, w, ang, charge, enemy) {
    if (w && (w.id === 'SPACECUBE' || POLY23.includes(w.id))) {
        if (p.disarmT > world.time) { p.cooldown = Math.max(p.cooldown, 6); return; }
        if (!isFinite(ang)) ang = p.angle || 0;
        if (w.id === 'SPACECUBE') return cubeFire23(p, w, ang, charge || 0);
        if (w.id === 'MUONHINH') return mhFire23(p, w, ang, charge || 0);
        if (w.id === 'LUUTHUY') return ltFire23(p, w, ang, charge || 0);
        return esFire23(p, w, ang, charge || 0);
    }
    const r = _fireWeaponR23(p, w, ang, charge, enemy);
    if (w && w.id === 'UZI' && uziDual23(p)) { p.cooldown = Math.min(p.cooldown, 2); if (w.mag < w.magSize) w.mag = Math.min(w.magSize, w.mag + 1); } // SONG UZI: gấp đôi tốc bắn, không tốn đạn
    return r;
};
const _meleeTechR23 = meleeTechCast;
meleeTechCast = function (p) {
    const w = getCurrentWeapon(p);
    if (w && w.id === 'SPACECUBE') return cubeMaster23(p);
    if (w && w.id === 'MUONHINH') return mhMaster23(p);
    if (w && w.id === 'LUUTHUY') return ltMaster23(p);
    if (w && w.id === 'ESWORD') return esMaster23(p);
    return _meleeTechR23(p);
};
const _gunModR23 = gunModCast;
gunModCast = function (p) {
    const w = getCurrentWeapon(p);
    if (w && w.id === 'MUONHINH') return mhMaster23(p);
    if (w && w.id === 'LUUTHUY') return ltNeedles23(p);
    if (w && w.id === 'ESWORD') return esSuper23(p);
    if (w && w.id === 'UZI') { p.uziDual23 = now23() + 3.5; w.mag = w.magSize; w.reloading = false; floatText(p.x, p.y - 46, '🔫🔫 SONG UZI', '#fde047', 15); AudioSys.playAt('reload', p.x, p.y, 0.5); return; }
    return _gunModR23(p);
};
Object.assign(HT, {
    SPACECUBE: ['LẬP THỂ TUYỆT KỸ', p => cubeUlt23(p)],
    MUONHINH: ['VẠN HÌNH LOẠN VŨ', p => mhUlt23(p)],
    LUUTHUY: ['ĐẠI HẢI VÔ LƯỢNG', p => ltUlt23(p)],
    ESWORD: ['QUÁ TẢI NĂNG LƯỢNG', p => esUlt23(p)],
    UZI: ['XOAY NÒNG BÃO ĐẠN', p => { const w = getCurrentWeapon(p); for (let k = 0; k < 36; k++) p.shotQueue.push({ t: k * 0.028, fn: () => { if (p.hp <= 0) return; const a = p.angle + k * Math.PI * 2 / 18; spawnBullet(p, p.x + Math.cos(a) * 18, p.y + Math.sin(a) * 18, a, { speed: 20, damage: 4, range: 340, size: 2.4, color: '#fde047', trail: 20, knock: 50 }); if (k % 3 === 0) AudioSys.playAt('smg', p.x, p.y, 0.25); } }); if (w && w.magSize) w.mag = w.magSize; floatText(p.x, p.y - 50, '🌀 XOAY NÒNG BÃO ĐẠN', '#fde047', 15); }]
});
Object.assign(HT_PROFILE, {
    SPACECUBE: { aim: 'point', R: 400, shape: 'point', aoe: 220, col: '196,181,253', tag: '4 TÌNH HUỐNG THEO VÙNG' },
    MUONHINH: { aim: null, shape: 'selfaoe', aoe: 420, col: '244,114,182', tag: '5 DẠNG LIÊN TIẾP' },
    LUUTHUY: { aim: null, shape: 'selfaoe', aoe: 250, col: '56,189,248', tag: 'BIỂN NƯỚC · 6 RỒNG' },
    ESWORD: { aim: null, shape: 'selfaoe', aoe: 170, col: '240,171,252', tag: 'QUÁ TẢI 6 GIÂY' },
    UZI: { aim: null, shape: 'selfaoe', aoe: 340, col: '253,224,71', tag: 'XOAY 360°' }
});
Object.assign(MELEE_P, { SPACECUBE: 'Vùng lập thể kéo dài thêm 2 giây.', MUONHINH: 'Mỗi lần biến hình được +15% sát thương 3 giây.', LUUTHUY: 'Làm chậm lâu hơn.', ESWORD: 'Khiên chặn đạn rộng hơn.' });
Object.assign(GUN_P, { UZI: 'Băng đạn +5 viên.', MUONHINH: 'Mỗi lần biến hình được +15% sát thương 3 giây.', LUUTHUY: 'Phi đao thêm 1 lưỡi.', ESWORD: 'Năng lượng hồi nhanh gấp đôi.' });
const _skillProfileR23 = skillProfile;
skillProfile = function (p, id) {
    const w = getCurrentWeapon(p);
    if (w && w.id === 'SPACECUBE' && id === 'meleeTech') { const c = cubeCase23(p); return { aim: null, shape: 'selfaoe', aoe: c === 1 ? 150 : 200, col: '196,181,253', tag: ['', 'LẬP THỂ TỨC THỜI', 'XUYÊN KHÔNG VÀO VÙNG', 'HOÁN VỊ ĐỊCH', 'MỞ RỘNG · TOÀN Ô BUFF'][c] }; }
    if (w && w.id === 'MUONHINH' && (id === 'meleeTech' || id === 'gunMod')) return { aim: 'dir', R: mhF23(w).R, shape: 'line', w: 30, col: '244,114,182', tag: `ĐỘT BIẾN ${mhF23(w).i}×2` };
    if (w && w.id === 'LUUTHUY' && id === 'meleeTech') return { aim: 'dir', R: 440, shape: 'line', w: 50, col: '56,189,248', tag: 'RỒNG NƯỚC XUYÊN' };
    if (w && w.id === 'LUUTHUY' && id === 'gunMod') return { aim: 'dir', R: 520, shape: 'cone', half: 0.35, col: '125,211,252', tag: '12 KIM · TÀNG HÌNH' };
    if (w && w.id === 'ESWORD' && id === 'meleeTech') return { aim: null, shape: 'selfaoe', aoe: 130, col: '34,211,238', tag: '6 NHÁT · PHẢN ĐẠN' };
    if (w && w.id === 'ESWORD' && id === 'gunMod') return { aim: 'dir', R: 620, shape: 'line', w: 34, col: '232,121,249', tag: 'TIA SIÊU PHÁO XUYÊN' };
    if (w && w.id === 'UZI' && id === 'gunMod') return { aim: null, shape: 'selfaoe', aoe: 40, col: '253,224,71', tag: '3.5 GIÂY · GẤP ĐÔI TỐC BẮN' };
    return _skillProfileR23(p, id);
};
const _ammoTextR23 = ammoText;
ammoText = function (w) {
    if (w && w.id === 'SPACECUBE') return w.form === 'sword' ? '🗡 KIẾM' : w.out23 ? '🧊…' : '🧊 KHỐI';
    if (w && w.id === 'MUONHINH') return `${mhF23(w).i} ${5 - (w.uses23 || 0)}`;
    if (w && w.id === 'LUUTHUY') return (LT23[w.form] || LT23.sword).i;
    if (w && w.id === 'ESWORD') return (ES23[w.form] || ES23.blade).i + '▮'.repeat(Math.floor(w.en23 || 0)) + '▯'.repeat(5 - Math.floor(w.en23 || 0));
    return _ammoTextR23(w);
};
// Lập Thể: +20% sát thương khi nhận ô buff ⚔ · Khiên năng lượng: đòn phía trước −40%
const _dealDamageR23 = dealDamage;
dealDamage = function (target, dmg, attackerId, opts = {}) {
    if (target && attackerId !== -1 && attackerId !== undefined && attackerId !== target.id) {
        const A = players.find(q => q.id === attackerId);
        if (A && (A.cubePow23 || 0) > now23()) dmg *= 1.2;
        if (A && (A.mhPow23 || 0) > now23()) dmg *= 1.15;
        const tw = getCurrentWeapon(target);
        if (A && tw && tw.id === 'ESWORD' && tw.form === 'shield' && okXY23(A) && okXY23(target) && !opts.raw && Math.abs(angleDiff(angTo23(target, A), target.angle || 0)) < 1.1) dmg *= 0.6;
    }
    return _dealDamageR23(target, dmg, attackerId, opts);
};

/* ======================================================================================
 *  CẬP NHẬT
 * ====================================================================================== */
const _pushW23 = W23.push.bind(W23);
W23.push = function (...a) { a.forEach(f => { if (f && typeof SRC19 !== 'undefined' && SRC19.skill > 0) f._skill = true; }); return _pushW23(...a); };
function step23(f, dt, now) { // true = xoá
    const o = players.find(q => q.id === f.owner); if (!o) return true;
    if (f.kind === 'cubeShot') {
        f.spin += dt; const st = f.sp * dt, nx = f.x + Math.cos(f.a) * st, ny = f.y + Math.sin(f.a) * st;
        const hit = enemiesOf(o).find(e => okXY23(e) && !(e.air > 0) && dist(e.x, e.y, nx, ny) < e.radius + 14);
        if (hit || pointInObstacle(nx, ny, 6) || nx < 10 || ny < 10 || nx > MAP_W - 10 || ny > MAP_H - 10 || f.d >= f.max || f.t <= 0) {
            const x = hit ? hit.x : f.x, y = hit ? hit.y : f.y;
            if (hit) dealDamage(hit, 22 * mm23(o), o.id, { melee: true, knock: 120, angle: f.a });
            openZone23(o, x, y, f.big ? 170 : 130, (f.big ? 7 : 6) + (has(o, 'meleeTech') ? 2 : 0));
            if (f.wid) f.wid.out23 = false; return true;
        }
        f.x = nx; f.y = ny; f.d += st; return false;
    }
    if (f.kind === 'cubeZone') {
        const foes = enemiesOf(o);
        if (f.implode !== undefined) { // SỤP ĐỔ: hút vào tâm rồi nổ
            f.implode -= dt;
            foes.forEach(e => { if (okXY23(e) && inBox23(f, e.x, e.y, -10)) { const a = Math.atan2(f.y - e.y, f.x - e.x), d = dist(e.x, e.y, f.x, f.y), mv = Math.min(d, 420 * dt); const nx = e.x + Math.cos(a) * mv, ny = e.y + Math.sin(a) * mv; if (!pointInObstacle(nx, ny, e.radius)) { e.x = nx; e.y = ny; } } });
            if (f.implode <= 0) { foes.forEach(e => { if (okXY23(e) && dist(e.x, e.y, f.x, f.y) < 120 + e.radius) { dealDamage(e, 15, o.id, { knock: 300, angle: Math.atan2(e.y - f.y, e.x - f.x) }); stun23(e, 1); } }); ring(f.x, f.y, 10, 160, '#f0abfc', 0.5, 9); spark(f.x, f.y, '#f0abfc', 30, 400); addShake(10); AudioSys.playAt('explosion', f.x, f.y, 0.7); return true; }
            return false;
        }
        // nhốt địch
        foes.forEach(e => {
            if (!okXY23(e)) return;
            if (inBox23(f, e.x, e.y)) f.trap.add(e.id);
            if (f.trap.has(e.id) && !e.travel) { const pad = e.radius + 2, x = Math.max(f.x - f.h + pad, Math.min(f.x + f.h - pad, e.x)), y = Math.max(f.y - f.h + pad, Math.min(f.y + f.h - pad, e.y)); if ((x !== e.x || y !== e.y) && !pointInObstacle(x, y, e.radius)) { e.x = x; e.y = y; e.kx *= -0.3; e.ky *= -0.3; if ((e.cubeBump23 || 0) < now) { e.cubeBump23 = now + 0.5; spark(x, y, '#c4b5fd', 4, 120); } } }
        });
        // lưới ô
        f.tick -= dt;
        if (f.tick <= 0) { f.tick = 0.85; const free = []; f.cells.forEach((c, i) => { if (!c) free.push(i); }); const act = f.cells.filter(c => c).length;
            if (free.length && act < 4) { const i = free[Math.floor(Math.random() * free.length)]; f.cells[i] = Math.random() < 0.6 ? { s: 'bomb', t: 0.8 } : { s: 'buff', b: Object.keys(CUBE_BUFF23)[Math.floor(Math.random() * 4)], t: 4 }; } }
        f.cells.forEach((c, i) => {
            if (!c) return; c.t -= dt;
            if (c.s === 'bomb' && c.t <= 0) { f.cells[i] = null; cubeBlow23(o, f, i); return; }
            if (c.s === 'buff') { const C = cellXY23(f, i); if (o.hp > 0 && Math.abs(o.x - C.x) < C.cs / 2 && Math.abs(o.y - C.y) < C.cs / 2) { cubeBuff23(o, c.b); f.cells[i] = null; return; } if (c.t <= 0) f.cells[i] = null; }
        });
        // cộng hưởng: nổ lan dần từ người chơi
        if (f.ripple) { f.ripple.t += dt; const R = f.ripple.t * 520; for (let i = 0; i < 25; i++) { if (f.ripple.done.has(i)) continue; const C = cellXY23(f, i); if (dist(C.x, C.y, f.ripple.x, f.ripple.y) < R) { f.ripple.done.add(i); f.cells[i] = null; cubeBlow23(o, f, i); } } if (f.ripple.done.size >= 25) f.ripple = null; }
        return f.t <= 0;
    }
    if (f.kind === 'mhProj') {
        f.spin += dt; const st = f.sp * dt, nx = f.x + Math.cos(f.a) * st, ny = f.y + Math.sin(f.a) * st;
        if (f.sub === 'hole') foesAt23(o, f.x, f.y, 150).forEach(e => { const a = Math.atan2(f.y - e.y, f.x - e.x), mv = 170 * dt, ex = e.x + Math.cos(a) * mv, ey = e.y + Math.sin(a) * mv; if (!pointInObstacle(ex, ey, e.radius)) { e.x = ex; e.y = ey; } });
        if (f.sub === 'hole') for (let i = bullets.length - 1; i >= 0; i--) { const b = bullets[i]; if (b && b.owner !== o.id && dist(b.x, b.y, f.x, f.y) < 60) bullets.splice(i, 1); }
        const hit = f.sub !== 'hole' && enemiesOf(o).find(e => okXY23(e) && !(e.air > 0) && dist(e.x, e.y, nx, ny) < e.radius + f.r);
        const end = pointInObstacle(nx, ny, 4) || f.d >= f.max || f.t <= 0 || nx < 0 || ny < 0 || nx > MAP_W || ny > MAP_H;
        if (hit) {
            if (f.sub === 'sand') { dealDamage(hit, f.dmg, o.id, { knock: 1 }); const H = hit._hist23 || [], old = H.length >= 15 ? H[H.length - 15] : H[0]; hit.st.slow = Math.max(hit.st.slow || 0, 1.2); if (old) { const ox = hit.x, oy = hit.y; if (place23(hit, old.x, old.y)) W23.push({ kind: 'rewind', owner: o.id, x1: ox, y1: oy, x2: hit.x, y2: hit.y, t: 0.5, T: 0.5 }); } floatText(hit.x, hit.y - 42, '⏳ TUA NGƯỢC', '#fcd34d', 13); AudioSys.playAt('teleport', hit.x, hit.y, 0.4); }
            else { hit.bub23 = { until: now + 1.3, by: o.id, dmg: f.dmg, sk: !!f._skill }; stun23(hit, 1.3); floatText(hit.x, hit.y - 42, '🫧 NHỐT BÓNG', '#a5f3fc', 13); AudioSys.playAt('magic', hit.x, hit.y, 0.3); }
            return true;
        }
        if (end) {
            if (f.sub === 'hole') { foesAt23(o, f.x, f.y, 110).forEach(e => dealDamage(e, f.dmg, o.id, { knock: 320, angle: Math.atan2(e.y - f.y, e.x - f.x) })); ring(f.x, f.y, 8, 110, '#a78bfa', 0.45, 7); spark(f.x, f.y, '#c4b5fd', 20, 320); addShake(5); AudioSys.playAt('explosion', f.x, f.y, 0.5); }
            return true;
        }
        f.x = nx; f.y = ny; f.d += st; return false;
    }
    if (f.kind === 'cat') {
        if (f.fly > 0) { f.fly -= dt; const k = 1 - Math.max(0, f.fly) / 0.35; f.cx = f.x + (f.tx - f.x) * k; f.cy = f.y + (f.ty - f.y) * k; if (f.fly <= 0) { f.x = f.tx; f.y = f.ty; f.cx = undefined; } return false; }
        if (f.nap > 0) { f.nap -= dt; return f.t <= 0; }
        const e = enemiesOf(o).filter(q => okXY23(q) && !(q.air > 0) && dist(q.x, q.y, f.x, f.y) < 220).sort((u, v) => dist(f.x, f.y, u.x, u.y) - dist(f.x, f.y, v.x, v.y))[0];
        if (e) { const a = Math.atan2(e.y - f.y, e.x - f.x), d = dist(e.x, e.y, f.x, f.y); f.face = Math.cos(a) < 0 ? -1 : 1; if (d > e.radius + 12) { const nx = f.x + Math.cos(a) * 170 * dt, ny = f.y + Math.sin(a) * 170 * dt; if (!pointInObstacle(nx, ny, 6)) { f.x = nx; f.y = ny; } } }
        f.tick -= dt;
        if (f.tick <= 0) { f.tick = 0.55;
            if (Math.random() < 0.18) { f.nap = 1.2; floatText(f.x, f.y - 20, '💤', '#e5e7eb', 12); return false; }
            if (e && dist(e.x, e.y, f.x, f.y) < e.radius + 30) { dealDamage(e, f.dmg, o.id, { knock: 40, angle: Math.atan2(e.y - f.y, e.x - f.x) }); e.st.slow = Math.max(e.st.slow || 0, 0.5); f.scratch = 0.2; spark(e.x, e.y, '#fdba74', 5, 160); AudioSys.playAt('swing', f.x, f.y, 0.25); }
        }
        if (f.scratch > 0) f.scratch -= dt;
        return f.t <= 0;
    }
    if (f.kind === 'wdragon') {
        f.ph += dt; const st = f.sp * dt; f.d += st; const wob = Math.sin(f.ph * 9) * 0.5;
        const nx = f.x + Math.cos(f.a + wob * 0.3) * st, ny = f.y + Math.sin(f.a + wob * 0.3) * st;
        if (pointInObstacle(nx, ny, 4) || f.d >= f.max || f.t <= 0) return true;
        f.x = nx; f.y = ny;
        enemiesOf(o).forEach(e => { if (!f.hit.has(e.id) && okXY23(e) && !(e.air > 0) && dist(e.x, e.y, f.x, f.y) < e.radius + (f.small ? 26 : 40)) { f.hit.add(e.id); dealDamage(e, f.dmg, o.id, { knock: 260, angle: f.a }); e.st.slow = Math.max(e.st.slow || 0, 1.5); spark(e.x, e.y, '#bae6fd', 8, 220); } });
        for (let i = bullets.length - 1; i >= 0; i--) { const b = bullets[i]; if (b && b.owner !== o.id && dist(b.x, b.y, f.x, f.y) < 36) bullets.splice(i, 1); }
        return false;
    }
    if (f.kind === 'flood') {
        f.tick -= dt; if (f.tick <= 0) { f.tick = 0.4;
            enemiesOf(o).forEach(e => { if (okXY23(e) && !(e.air > 0) && dist(e.x, e.y, f.x, f.y) < f.R + e.radius) { dealDamage(e, 4, o.id, { knock: 1 }); e.st.slow = Math.max(e.st.slow || 0, 0.6); } });
            if (o.hp > 0 && dist(o.x, o.y, f.x, f.y) < f.R) { o.hp = Math.min(o.maxHp, o.hp + 2 * HEALK); o.st.haste = Math.max(o.st.haste || 0, 0.5); } }
        return f.t <= 0;
    }
    if (f.kind === 'esProj') {
        const st = f.sp * dt, nx = f.x + Math.cos(f.a) * st, ny = f.y + Math.sin(f.a) * st;
        if (pointInObstacle(nx, ny, 4) || f.d >= f.max || f.t <= 0) return true;
        f.x = nx; f.y = ny; f.d += st;
        enemiesOf(o).forEach(e => { if (!f.hit.has(e.id) && okXY23(e) && !(e.air > 0) && dist(e.x, e.y, f.x, f.y) < e.radius + 28) { f.hit.add(e.id); dealDamage(e, f.dmg, o.id, { melee: true, knock: 160, angle: f.a }); } });
        return false;
    }
    return f.t <= 0;
}
const _upeR23 = updatePartyExtras;
updatePartyExtras = function (dt) {
    _upeR23(dt);
    const now = now23();
    for (let i = W23.length - 1; i >= 0; i--) {
        const f = W23[i]; if (!f) continue; f.t -= dt;
        const sk = !!f._skill && typeof SRC19 !== 'undefined'; if (sk) SRC19.skill++; let rm = false;
        try { rm = step23(f, dt, now); } finally { if (sk) SRC19.skill--; }
        if (rm) { const j = W23.indexOf(f); if (j >= 0) W23.splice(j, 1); }
    }
    for (let i = players.length - 1; i >= 0; i--) {
        const p = players[i]; if (!p || !okXY23(p)) continue;
        // lịch sử vị trí (Đồng Hồ Cát)
        p._h23t = (p._h23t || 0) - dt; if (p._h23t <= 0) { p._h23t = 0.1; (p._hist23 = p._hist23 || []).push({ x: p.x, y: p.y }); if (p._hist23.length > 20) p._hist23.shift(); }
        // bong bóng nổ
        if (p.bub23 && (p.hp <= 0 || p.bub23.until <= now)) { const B = p.bub23; p.bub23 = null; if (p.hp > 0) { const sk = B.sk && typeof SRC19 !== 'undefined'; if (sk) SRC19.skill++; try { dealDamage(p, B.dmg, B.by, { knock: 160 }); } finally { if (sk) SRC19.skill--; } ring(p.x, p.y, 6, 46, '#a5f3fc', 0.35, 4); spark(p.x, p.y, '#e0f2fe', 12, 220); floatText(p.x, p.y - 40, '💥 BỐP!', '#a5f3fc', 13); AudioSys.playAt('glass', p.x, p.y, 0.4); } }
        if (p.hp <= 0) continue;
        const w = getCurrentWeapon(p); if (!w) continue;
        // đồng bộ dạng (fixes.js đặt lại w.type sau kỹ năng)
        if (w.id === 'MUONHINH') { const F = mhF23(w); w.type = F.type; w.aim = F.aim; w.range = F.R; }
        else if (w.id === 'LUUTHUY') { const F = LT23[w.form] || LT23.sword; w.type = F.type; w.aim = F.aim; w.range = F.R; }
        else if (w.id === 'ESWORD') { const F = ES23[w.form] || ES23.blade; w.type = F.type; w.aim = F.aim; w.range = F.R;
            w.en23 = Math.min(5, (w.en23 || 0) + dt / (has(p, 'gunMod') ? 0.4 : 0.8));
            if (w.form === 'shield') { const perf = (p.esPerf23 || 0) > now || esOver23(p); if (perf || now - (p.lastFireT || -9) > 0.3) blockBulletsArc(p, p.angle || 0, has(p, 'meleeTech') ? 1.4 : 1.1, p.radius + 42, perf); } }
        else if (w.id === 'SPACECUBE') { const sw = cubeSword23(p); w.form = sw ? 'sword' : 'cube'; w.name = sw ? 'Không Gian Kiếm' : 'Lập Thể Không Gian'; w.aim = sw ? 'arc' : 'line'; w.range = sw ? 100 : 320; }
        // bot: thỉnh thoảng chuyển dạng
        if (p.isBot && (w.id === 'LUUTHUY' || w.id === 'ESWORD' || w.id === 'MUONHINH') && p.cooldown <= 0) { p._bsw23 = (p._bsw23 || 4 + Math.random() * 4) - dt; if (p._bsw23 <= 0) { p._bsw23 = 5 + Math.random() * 5; fireWeapon(p, w, p.angle || 0, 1, null); } }
    }
};
const _resetR23 = resetPlayerForRound;
resetPlayerForRound = function (p) {
    const r = _resetR23(p);
    p.bub23 = null; p._hist23 = []; p.cubePow23 = 0; p.esOver23 = 0; p.uziDual23 = 0; p.mhPow23 = 0; p.cs23N = p.lt23N = p.es23N = 0;
    for (let i = W23.length - 1; i >= 0; i--) if (W23[i] && W23[i].owner === p.id) W23.splice(i, 1);
    (p.inventory || []).forEach(w => { if (w) w.out23 = false; });
    return r;
};
// Bậc Thầy (thẻ) Muôn Hình: biến hình +15% sát thương 3 giây
const _mhMorphR23 = mhMorph23;
mhMorph23 = function (p, w) { const r = _mhMorphR23(p, w); if (p && (has(p, 'meleeTech') || has(p, 'gunMod'))) p.mhPow23 = now23() + 3; return r; };
// Bậc Thầy Tầm Xa: Uzi băng +5 · Lưu Thủy phi đao thêm 1 lưỡi
const _effMagR23 = typeof effMag === 'function' ? effMag : null;
if (_effMagR23) effMag = function (p, w) { const n = _effMagR23(p, w); return w && w.id === 'UZI' && has(p, 'gunMod') ? n + 5 : n; };

/* ======================================================================================
 *  VẼ
 * ====================================================================================== */
function cubeGlyph23(c, x, y, s, rot, a, col) { // khối lập phương phát sáng (vẽ dạng phối cảnh)
    c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha *= a;
    const g = c.createRadialGradient(0, 0, 1, 0, 0, s * 2); g.addColorStop(0, hexA(col || '#a78bfa', 0.55)); g.addColorStop(1, hexA(col || '#a78bfa', 0));
    c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.beginPath(); c.arc(0, 0, s * 2, 0, Math.PI * 2); c.fill(); c.globalCompositeOperation = 'source-over';
    const d = s * 0.45;
    c.fillStyle = '#4c1d95'; c.fillRect(-s / 2 + d, -s / 2 - d, s, s);
    c.fillStyle = '#7c3aed'; c.beginPath(); c.moveTo(-s / 2, -s / 2); c.lineTo(-s / 2 + d, -s / 2 - d); c.lineTo(s / 2 + d, -s / 2 - d); c.lineTo(s / 2, -s / 2); c.closePath(); c.fill();
    c.fillStyle = '#5b21b6'; c.beginPath(); c.moveTo(s / 2, -s / 2); c.lineTo(s / 2 + d, -s / 2 - d); c.lineTo(s / 2 + d, s / 2 - d); c.lineTo(s / 2, s / 2); c.closePath(); c.fill();
    c.fillStyle = '#a78bfa'; c.fillRect(-s / 2, -s / 2, s, s);
    c.strokeStyle = '#ede9fe'; c.lineWidth = 1; c.strokeRect(-s / 2, -s / 2, s, s);
    c.strokeStyle = 'rgba(237,233,254,0.6)'; c.beginPath(); c.moveTo(-s / 6, -s / 2); c.lineTo(-s / 6, s / 2); c.moveTo(s / 6, -s / 2); c.lineTo(s / 6, s / 2); c.moveTo(-s / 2, -s / 6); c.lineTo(s / 2, -s / 6); c.moveTo(-s / 2, s / 6); c.lineTo(s / 2, s / 6); c.stroke();
    c.restore();
}
function drawZone23(c, z, now) {
    const u = Math.min(1, (z.T - z.t) * 4), fade = Math.min(1, z.t * 2), h = z.h * (0.6 + 0.4 * u), cs = 2 * h / z.N;
    c.save(); c.globalAlpha = fade;
    c.fillStyle = 'rgba(76,29,149,0.13)'; c.fillRect(z.x - h, z.y - h, 2 * h, 2 * h);
    c.strokeStyle = 'rgba(196,181,253,0.35)'; c.lineWidth = 1;
    for (let k = 1; k < z.N; k++) { c.beginPath(); c.moveTo(z.x - h + k * cs, z.y - h); c.lineTo(z.x - h + k * cs, z.y + h); c.moveTo(z.x - h, z.y - h + k * cs); c.lineTo(z.x + h, z.y - h + k * cs); c.stroke(); }
    c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(196,181,253,${0.7 + Math.sin(now * 6) * 0.2})`; c.lineWidth = 3; c.strokeRect(z.x - h, z.y - h, 2 * h, 2 * h);
    // góc phát sáng
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => { c.fillStyle = '#f0abfc'; c.fillRect(z.x + sx * h - 4, z.y + sy * h - 4, 8, 8); });
    // dòng năng lượng chạy viền
    const per = 8 * h, s = (now * 260) % per; for (let k = 0; k < 2; k++) { let q = (s + k * per / 2) % per, x, y; if (q < 2 * h) { x = z.x - h + q; y = z.y - h; } else if (q < 4 * h) { x = z.x + h; y = z.y - h + q - 2 * h; } else if (q < 6 * h) { x = z.x + h - (q - 4 * h); y = z.y + h; } else { x = z.x - h; y = z.y + h - (q - 6 * h); } c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, 3, 0, Math.PI * 2); c.fill(); }
    c.globalCompositeOperation = 'source-over';
    z.cells.forEach((q, i) => {
        if (!q) return; const C = cellXY23(z, i);
        if (q.s === 'bomb') { const k = Math.max(0, q.t) / 0.8, bl = Math.sin(now * (30 - k * 20)) > 0; c.fillStyle = `rgba(232,121,249,${0.15 + (1 - k) * 0.35 + (bl ? 0.1 : 0)})`; c.fillRect(C.x - C.cs / 2 + 2, C.y - C.cs / 2 + 2, C.cs - 4, C.cs - 4); c.strokeStyle = '#e879f9'; c.lineWidth = 2; c.strokeRect(C.x - C.cs / 2 + 2, C.y - C.cs / 2 + 2, C.cs - 4, C.cs - 4); c.font = '14px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('💣', C.x, C.y); }
        else { const B = CUBE_BUFF23[q.b]; c.fillStyle = hexA(B[1], 0.22 + Math.sin(now * 5 + i) * 0.08); c.fillRect(C.x - C.cs / 2 + 3, C.y - C.cs / 2 + 3, C.cs - 6, C.cs - 6); c.strokeStyle = B[1]; c.lineWidth = 1.5; c.setLineDash([4, 3]); c.strokeRect(C.x - C.cs / 2 + 3, C.y - C.cs / 2 + 3, C.cs - 6, C.cs - 6); c.setLineDash([]); c.font = '15px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(B[0], C.x, C.y + Math.sin(now * 4 + i) * 2); }
    });
    if (z.implode !== undefined) { c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(240,171,252,0.8)'; c.lineWidth = 4; const k = Math.max(0, z.implode) / 0.6; c.strokeRect(z.x - h * k, z.y - h * k, 2 * h * k, 2 * h * k); }
    c.restore();
}
const _drawW2FxR23 = drawW2Fx;
drawW2Fx = function (now) {
    _drawW2FxR23(now);
    const c = ctx; c.save();
    W23.forEach(f => { if (f && f.kind === 'cubeZone') drawZone23(c, f, now); });
    W23.forEach(f => {
        if (!f || f.kind === 'cubeZone') return; const o = players.find(q => q.id === f.owner); if (!o) return; const u = f.T ? 1 - Math.max(0, f.t) / f.T : 0;
        if (f.kind === 'cubeShot') { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(167,139,250,0.4)'; c.lineWidth = 6; c.beginPath(); c.moveTo(f.x - Math.cos(f.a) * 40, f.y - Math.sin(f.a) * 40); c.lineTo(f.x, f.y); c.stroke(); c.restore(); cubeGlyph23(c, f.x, f.y, f.big ? 18 : 14, f.spin * 12, 1); }
        else if (f.kind === 'cellBoom') { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(240,171,252,${0.8 * (1 - u)})`; const s = f.s * (0.6 + u * 0.5); c.fillRect(f.x - s / 2, f.y - s / 2, s, s); c.restore(); }
        else if (f.kind === 'rift' || f.kind === 'rewind') { const col = f.kind === 'rift' ? '196,181,253' : '252,211,77'; c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(${col},${0.8 * (1 - u)})`; c.lineWidth = 3; c.setLineDash([8, 6]); c.beginPath(); c.moveTo(f.x1, f.y1); c.lineTo(f.x2, f.y2); c.stroke(); c.setLineDash([]); [[f.x1, f.y1], [f.x2, f.y2]].forEach(([x, y], k) => { c.strokeStyle = `rgba(${col},${(1 - u)})`; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, 16 + u * 10 * (k ? 1 : -0.5), 6, now * 3, 0, Math.PI * 2); c.stroke(); }); c.restore(); }
        else if (f.kind === 'cut') { c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; [[16, 0.25], [6, 0.6], [2, 1]].forEach(([wd, al]) => { c.strokeStyle = `rgba(240,171,252,${al * (1 - u)})`; c.lineWidth = wd; c.beginPath(); c.moveTo(f.x1, f.y1); c.lineTo(f.x2, f.y2); c.stroke(); }); c.restore(); }
        else if (f.kind === 'mhProj') {
            if (f.sub === 'sand') { c.save(); c.translate(f.x, f.y); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(252,211,77,0.35)'; c.beginPath(); c.arc(0, 0, 12, 0, Math.PI * 2); c.fill(); c.restore(); if (typeof drawMhIcon27 === 'function') drawMhIcon27(c, 'sand', f.x, f.y, 0.9, f.spin * 6); else { c.font = '16px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.translate(f.x, f.y); c.rotate(f.spin * 6); c.fillText('⏳', 0, 0); c.restore(); } for (let k = 0; k < 3; k++) { c.fillStyle = 'rgba(253,230,138,0.7)'; c.beginPath(); c.arc(f.x - Math.cos(f.a) * (10 + k * 9) + Math.sin(now * 20 + k) * 3, f.y - Math.sin(f.a) * (10 + k * 9), 2, 0, Math.PI * 2); c.fill(); } }
            else if (f.sub === 'bubble') { c.save(); c.strokeStyle = 'rgba(165,243,252,0.9)'; c.lineWidth = 2; c.fillStyle = 'rgba(165,243,252,0.18)'; c.beginPath(); c.arc(f.x, f.y, 14 + Math.sin(now * 12) * 1.5, 0, Math.PI * 2); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.arc(f.x - 5, f.y - 5, 3, 0, Math.PI * 2); c.fill(); c.restore(); }
            else if (f.sub === 'hole') { c.save(); c.translate(f.x, f.y); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) { c.strokeStyle = `rgba(167,139,250,${0.5 - k * 0.12})`; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 22 + k * 10, now * (5 + k) , now * (5 + k) + 3.5); c.stroke(); } c.globalCompositeOperation = 'source-over'; c.fillStyle = '#0b0614'; c.beginPath(); c.arc(0, 0, 13, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#c4b5fd'; c.lineWidth = 1.5; c.stroke(); c.restore(); c.save(); c.strokeStyle = 'rgba(167,139,250,0.18)'; c.setLineDash([3, 6]); c.beginPath(); c.arc(f.x, f.y, 150, 0, Math.PI * 2); c.stroke(); c.restore(); }
        }
        else if (f.kind === 'cat') { const x = f.cx !== undefined ? f.cx : f.x, y = f.cy !== undefined ? f.cy : f.y, hop = f.fly > 0 ? Math.sin((1 - f.fly / 0.35) * Math.PI) * 40 : (f.nap > 0 ? 0 : Math.abs(Math.sin(now * 10)) * 3); c.save(); c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(x, y + 8, 10, 4, 0, 0, Math.PI * 2); c.fill(); c.restore(); if (typeof drawCat26 === 'function') drawCat26(c, x, y - hop, 1.3, -f.face, f.nap > 0); else { c.save(); c.translate(x, y - hop); c.font = '20px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🐈', 0, 0); c.restore(); } if (f.nap > 0) { c.font = '11px sans-serif'; c.fillText('💤', x + 12, y - 16 - Math.sin(now * 3) * 3); } if (f.scratch > 0) { c.save(); c.strokeStyle = 'rgba(253,186,116,0.9)'; c.lineWidth = 2; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x + 8 + k * 4, y - 10); c.lineTo(x + 14 + k * 4, y + 4); c.stroke(); } c.restore(); } c.save(); c.globalAlpha = 0.5; c.fillStyle = '#fdba74'; c.fillRect(x - 10, y + 12, 20 * Math.max(0, f.t) / 6.35, 2); c.restore(); }
        else if (f.kind === 'bite') { c.save(); c.translate(f.x, f.y); c.rotate(f.a); c.globalAlpha = 1 - u; const g = 18 * (1 - u) + 4; c.fillStyle = '#e0f2fe'; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(k * 9 - 4, -g); c.lineTo(k * 9, -g + 10); c.lineTo(k * 9 + 4, -g); c.fill(); c.beginPath(); c.moveTo(k * 9 - 4, g); c.lineTo(k * 9, g - 10); c.lineTo(k * 9 + 4, g); c.fill(); } c.restore(); }
        else if (f.kind === 'horn') { c.save(); c.translate(f.x, f.y); c.rotate(f.a); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 4; k++) { const r = 30 + ((u * 210 + k * 50) % 210); c.strokeStyle = `rgba(251,191,36,${0.7 * (1 - r / 240)})`; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, r, -0.6, 0.6); c.stroke(); } c.font = '12px sans-serif'; c.fillStyle = `rgba(254,243,199,${1 - u})`; c.fillText('♪', 60 + u * 90, -14); c.fillText('♫', 80 + u * 90, 16); c.restore(); }
        else if (f.kind === 'magnet') { c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 10; k++) { const t = k * Math.PI / 5 + now * 2, r = 230 * (1 - u); c.strokeStyle = `rgba(${k % 2 ? '248,113,113' : '96,165,250'},${0.6 * (1 - u)})`; c.lineWidth = 2; c.beginPath(); c.moveTo(o.x + Math.cos(t) * r, o.y + Math.sin(t) * r); c.lineTo(o.x + Math.cos(t + 0.3) * (r * 0.6), o.y + Math.sin(t + 0.3) * (r * 0.6)); c.stroke(); } c.restore(); }
        else if (f.kind === 'ltBurst' || f.kind === 'esWave') { const col = f.kind === 'ltBurst' ? '56,189,248' : '34,211,238'; c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(${col},${0.8 * (1 - u)})`; c.lineWidth = 12 * (1 - u) + 2; c.beginPath(); c.arc(f.x, f.y, f.R * (0.3 + u * 0.7), 0, Math.PI * 2); c.stroke(); if (f.kind === 'ltBurst') for (let k = 0; k < 14; k++) { const t = k * Math.PI / 7; c.fillStyle = `rgba(224,242,254,${1 - u})`; c.beginPath(); c.arc(f.x + Math.cos(t) * f.R * u, f.y + Math.sin(t) * f.R * u - Math.sin(u * Math.PI) * 14, 3, 0, Math.PI * 2); c.fill(); } else { c.strokeStyle = `rgba(165,243,252,${0.6 * (1 - u)})`; c.lineWidth = 2; for (let k = 0; k < 6; k++) { const t = k * Math.PI / 3, r = f.R * (0.3 + u * 0.7); c.beginPath(); c.moveTo(f.x + Math.cos(t) * r, f.y + Math.sin(t) * r); c.lineTo(f.x + Math.cos(t + Math.PI / 3) * r, f.y + Math.sin(t + Math.PI / 3) * r); c.stroke(); } } c.restore(); }
        else if (f.kind === 'ltTrail' || f.kind === 'esTrail') { const col = f.kind === 'ltTrail' ? '125,211,252' : '34,211,238'; c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; [[26, 0.2], [10, 0.5], [3, 1]].forEach(([wd, al]) => { c.strokeStyle = `rgba(${col},${al * (1 - u)})`; c.lineWidth = wd; c.beginPath(); c.moveTo(f.x1, f.y1); c.lineTo(f.x2, f.y2); c.stroke(); }); c.restore(); }
        else if (f.kind === 'lash') { c.save(); c.translate(o.x, o.y); c.rotate(f.a); c.globalCompositeOperation = 'lighter'; const L = f.L * Math.min(1, u * 3); for (let k = 0; k < 2; k++) { c.strokeStyle = k ? `rgba(224,242,254,${0.9 * (1 - u)})` : `rgba(14,165,233,${0.6 * (1 - u)})`; c.lineWidth = k ? 2.5 : 9; c.beginPath(); c.moveTo(14, 0); for (let x = 14; x <= L; x += 6) c.lineTo(x, f.side * Math.sin(x * 0.06 + u * 8) * 14 * (1 - x / f.L * 0.5)); c.stroke(); } c.fillStyle = `rgba(224,242,254,${1 - u})`; c.beginPath(); c.arc(L, f.side * Math.sin(L * 0.06 + u * 8) * 7, 4, 0, Math.PI * 2); c.fill(); c.restore(); }
        else if (f.kind === 'vortex') { c.save(); c.translate(f.x, f.y); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) { c.rotate(now * 6 + k * 2); c.strokeStyle = `rgba(56,189,248,${0.7 * (1 - u)})`; c.lineWidth = 6 - k * 1.5; c.beginPath(); c.arc(0, 0, f.R * (0.4 + k * 0.25) * (1 - u * 0.4), 0, 4); c.stroke(); } c.restore(); }
        else if (f.kind === 'wdragon') { c.save(); c.translate(f.x, f.y); c.rotate(f.a + Math.sin(f.ph * 9) * 0.15); c.globalCompositeOperation = 'lighter'; const s = f.small ? 0.6 : 1; c.scale(s, s);
            for (let k = 0; k < 8; k++) { const x = -k * 12, y = Math.sin(f.ph * 12 - k * 0.8) * 8; c.fillStyle = `rgba(56,189,248,${0.7 - k * 0.07})`; c.beginPath(); c.arc(x, y, 12 - k, 0, Math.PI * 2); c.fill(); }
            c.fillStyle = '#e0f2fe'; c.beginPath(); c.moveTo(22, 0); c.lineTo(4, -12); c.lineTo(-4, 0); c.lineTo(4, 12); c.closePath(); c.fill(); c.fillStyle = '#0369a1'; c.beginPath(); c.arc(8, -4, 2, 0, Math.PI * 2); c.fill();
            c.strokeStyle = 'rgba(224,242,254,0.8)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(4, -10); c.quadraticCurveTo(-8, -22, -16, -18); c.moveTo(4, 10); c.quadraticCurveTo(-8, 22, -16, 18); c.stroke(); c.restore(); }
        else if (f.kind === 'flood') { const fade = Math.min(1, f.t * 2, (f.T - f.t) * 4); c.save(); c.globalAlpha = fade; const g = c.createRadialGradient(f.x, f.y, 10, f.x, f.y, f.R); g.addColorStop(0, 'rgba(56,189,248,0.25)'); g.addColorStop(1, 'rgba(14,116,144,0.08)'); c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y, f.R, 0, Math.PI * 2); c.fill(); c.strokeStyle = 'rgba(186,230,253,0.5)'; c.lineWidth = 2; for (let k = 0; k < 3; k++) { const r = (now * 60 + k * f.R / 3) % f.R; c.beginPath(); c.arc(f.x, f.y, r, 0, Math.PI * 2); c.stroke(); } c.restore(); }
        else if (f.kind === 'esBash') { c.save(); c.translate(o.x, o.y); c.rotate(f.a); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(96,165,250,${1 - u})`; c.lineWidth = 8 * (1 - u) + 2; c.beginPath(); c.arc(0, 0, o.radius + 20 + u * 50, -1, 1); c.stroke(); c.restore(); }
        else if (f.kind === 'esProj') { c.save(); c.translate(f.x, f.y); c.rotate(f.a); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(34,211,238,0.8)'; c.lineWidth = 5; c.beginPath(); c.arc(-12, 0, 26, -1, 1); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke(); c.restore(); }
    });
    // theo người chơi: khối bay quanh, cá mập, bong bóng, khiên năng lượng, quá tải, Song Uzi
    players.forEach(p => {
        if (!okXY23(p) || p.hp <= 0 || (p.st && p.st.invis > 0 && p !== localPlayer())) return; const w = getCurrentWeapon(p);
        if (w && w.id === 'SPACECUBE' && w.form !== 'sword' && !w.out23) { const t = now * 2.4 + p.id; cubeGlyph23(c, p.x + Math.cos(t) * (p.radius + 14), p.y + Math.sin(t) * (p.radius + 10) - 6, 10, now * 1.5, 1); }
        if ((p.mhShark23 || 0) > now) { c.save(); c.fillStyle = 'rgba(30,64,175,0.35)'; c.beginPath(); c.ellipse(p.x, p.y + 4, 22, 9, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#3b82f6'; c.beginPath(); c.moveTo(p.x - 8, p.y + 2); c.quadraticCurveTo(p.x + 2, p.y - 22, p.x + 10, p.y + 2); c.closePath(); c.fill(); c.restore(); }
        if (w && w.id === 'ESWORD' && w.form === 'shield') { const perf = (p.esPerf23 || 0) > now || esOver23(p); c.save(); c.translate(p.x, p.y); c.rotate(p.angle || 0); c.globalCompositeOperation = 'lighter'; const R = p.radius + 18, H = has(p, 'meleeTech') ? 1.4 : 1.1; c.fillStyle = perf ? 'rgba(244,114,182,0.25)' : 'rgba(96,165,250,0.18)'; c.beginPath(); c.arc(0, 0, R + 6, -H, H); c.arc(0, 0, R - 4, H, -H, true); c.closePath(); c.fill(); c.strokeStyle = perf ? 'rgba(249,168,212,0.9)' : `rgba(147,197,253,${0.6 + Math.sin(now * 8) * 0.2})`; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, R + 6, -H, H); c.stroke(); for (let k = -3; k <= 3; k++) { const t = k * H / 3.5; c.beginPath(); c.moveTo(Math.cos(t) * (R - 4), Math.sin(t) * (R - 4)); c.lineTo(Math.cos(t) * (R + 6), Math.sin(t) * (R + 6)); c.stroke(); } c.restore(); }
        if (esOver23(p)) { c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) { const t = now * 8 + k * 2.1; c.strokeStyle = 'rgba(240,171,252,0.7)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(p.x + Math.cos(t) * (p.radius + 4), p.y + Math.sin(t) * (p.radius + 4)); c.lineTo(p.x + Math.cos(t + 0.4) * (p.radius + 14), p.y + Math.sin(t + 0.4) * (p.radius + 14)); c.lineTo(p.x + Math.cos(t + 0.7) * (p.radius + 6), p.y + Math.sin(t + 0.7) * (p.radius + 6)); c.stroke(); } c.restore(); }
        if (p.bub23) { c.save(); c.strokeStyle = 'rgba(165,243,252,0.9)'; c.lineWidth = 2.5; c.fillStyle = 'rgba(165,243,252,0.18)'; const r = p.radius + 10 + Math.sin(now * 10) * 2; c.beginPath(); c.arc(p.x, p.y - 8, r, 0, Math.PI * 2); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(p.x - r * 0.45, p.y - 8 - r * 0.45, 4, 0, Math.PI * 2); c.fill(); c.restore(); }
        if (uziDual23(p)) { c.font = '11px sans-serif'; c.textAlign = 'center'; c.fillText('🔫🔫', p.x, p.y - p.radius - 26); }
    });
    c.restore();
};

/* ---------- hình cầm tay ---------- */
ART2.SPACECUBE = (c, w, r, x0, ch, now, p) => {
    if (w.form === 'sword') { // KHÔNG GIAN KIẾM: lưỡi tím đen lấp lánh sao, có lưới
        metal(c, x0 - 7, -1.8, 9, 3.6, '#1e1b4b', 1.2); c.fillStyle = '#a78bfa'; c.fillRect(x0 + 1, -6, 3, 12);
        const L = 40, bx = x0 + 4; c.beginPath(); c.moveTo(bx, -3); c.lineTo(bx + L - 8, -3); c.lineTo(bx + L, 0); c.lineTo(bx + L - 8, 3); c.lineTo(bx, 3); c.closePath();
        const g = c.createLinearGradient(0, -3, 0, 3); g.addColorStop(0, '#c4b5fd'); g.addColorStop(0.5, '#1e1b4b'); g.addColorStop(1, '#6d28d9'); c.fillStyle = g; c.fill(); c.strokeStyle = '#ede9fe'; c.lineWidth = 0.8; c.stroke();
        c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(196,181,253,0.5)'; c.lineWidth = 0.6; for (let k = 1; k < 5; k++) { c.beginPath(); c.moveTo(bx + k * 8, -3); c.lineTo(bx + k * 8, 3); c.stroke(); }
        for (let k = 0; k < 4; k++) { const x = bx + ((now * 30 + k * 11) % (L - 4)); c.fillStyle = '#fff'; c.fillRect(x, Math.sin(now * 5 + k) * 1.8, 1.4, 1.4); }
        c.fillStyle = `rgba(167,139,250,${0.15 + ch * 0.4})`; c.beginPath(); c.ellipse(bx + L / 2, 0, L / 2 + 4, 6 + ch * 3, 0, 0, Math.PI * 2); c.fill(); c.restore();
        MUZ.SPACECUBE = bx + L; return;
    }
    // dạng KHỐI: găng tay không gian, khối lơ lửng quanh người (vẽ ở drawW2Fx); khi nạp khối tụ vào tay
    metal(c, x0 - 2, -3, 9, 6, '#312e81', 1.5); c.fillStyle = '#a78bfa'; c.fillRect(x0 + 5, -2, 2, 4);
    if (ch > 0.05 && !w.out23) cubeGlyph23(c, x0 + 14, 0, 8 + ch * 4, now * 4, 1);
    MUZ.SPACECUBE = x0 + 14;
};
ART2.MUONHINH = (c, w, r, x0, ch, now, p) => {
    const F = mhF23(w);
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = hexA(F.col, 0.3 + Math.sin(now * 6) * 0.1 + ch * 0.4); c.beginPath(); c.arc(x0 + 10, 0, 12 + ch * 5, 0, Math.PI * 2); c.fill(); c.restore();
    c.save(); c.translate(x0 + 10, 0); c.rotate(Math.PI / 2); if (ch > 0.05) c.rotate(Math.sin(now * 30) * 0.3); c.font = '17px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(F.i, 0, 0); c.restore();
    MUZ.MUONHINH = x0 + 18;
};
ART2.LUUTHUY = (c, w, r, x0, ch, now, p) => {
    if (w.form === 'whip') {
        metal(c, x0 - 4, -2, 10, 4, '#0c4a6e', 1.2);
        c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 2; k++) { c.strokeStyle = k ? 'rgba(224,242,254,0.9)' : 'rgba(14,165,233,0.7)'; c.lineWidth = k ? 1.4 : 4.5; c.beginPath(); c.moveTo(x0 + 6, 0); for (let x = 0; x <= 34; x += 3) c.lineTo(x0 + 6 + x, Math.sin(x * 0.25 - now * 10) * (2 + x * 0.12)); c.stroke(); } c.restore();
        MUZ.LUUTHUY = x0 + 40; return;
    }
    if (w.form === 'dagger') {
        c.save(); c.globalCompositeOperation = 'lighter';
        [-0.35, 0, 0.35].forEach((o, k) => { c.save(); c.translate(x0 + 2, 0); c.rotate(o); c.fillStyle = 'rgba(125,211,252,0.85)'; c.beginPath(); c.moveTo(18, 0); c.lineTo(4, -2.4); c.lineTo(4, 2.4); c.closePath(); c.fill(); c.fillStyle = 'rgba(224,242,254,0.9)'; c.fillRect(0, -1, 4, 2); c.restore(); });
        c.fillStyle = `rgba(186,230,253,${0.2 + ch * 0.4})`; c.beginPath(); c.arc(x0 + 10, 0, 10, 0, Math.PI * 2); c.fill(); c.restore();
        MUZ.LUUTHUY = x0 + 20; return;
    }
    metal(c, x0 - 6, -1.8, 8, 3.6, '#0c4a6e', 1.2); c.fillStyle = '#38bdf8'; c.fillRect(x0 + 1, -5, 2.5, 10);
    const L = 36, bx = x0 + 4; c.save(); c.globalCompositeOperation = 'lighter';
    c.beginPath(); c.moveTo(bx, -2.6); for (let x = 0; x <= L; x += 3) c.lineTo(bx + x, -2.6 + Math.sin(x * 0.4 - now * 9) * 0.9 + (x > L - 6 ? (x - (L - 6)) * 0.43 : 0)); for (let x = L; x >= 0; x -= 3) c.lineTo(bx + x, 2.6 + Math.sin(x * 0.4 - now * 9 + 1) * 0.9 - (x > L - 6 ? (x - (L - 6)) * 0.43 : 0)); c.closePath();
    const g = c.createLinearGradient(0, -3, 0, 3); g.addColorStop(0, 'rgba(224,242,254,0.95)'); g.addColorStop(0.5, 'rgba(56,189,248,0.7)'); g.addColorStop(1, 'rgba(3,105,161,0.85)'); c.fillStyle = g; c.fill();
    for (let k = 0; k < 3; k++) { c.fillStyle = 'rgba(224,242,254,0.8)'; c.beginPath(); c.arc(bx + ((now * 25 + k * 13) % L), Math.sin(now * 7 + k) * 1.5, 1, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = `rgba(56,189,248,${0.12 + ch * 0.4})`; c.beginPath(); c.ellipse(bx + L / 2, 0, L / 2 + 4, 6 + ch * 3, 0, 0, Math.PI * 2); c.fill(); c.restore();
    MUZ.LUUTHUY = bx + L;
};
ART2.ESWORD = (c, w, r, x0, ch, now, p) => {
    const over = p && esOver23(p), core = over ? '#f0abfc' : '#22d3ee';
    if (w.form === 'cannon') {
        metal(c, x0 - 6, -4, 14, 8, '#1e293b', 2); metal(c, x0 + 6, -3, 22, 6, '#334155', 1.5, 0.5); metal(c, x0 + 26, -4, 4, 8, '#0f172a', 1);
        c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = hexA(core, 0.8); c.fillRect(x0 + 8, -1, 18, 2); c.fillStyle = hexA(core, 0.35 + Math.sin(now * 12) * 0.15); c.beginPath(); c.arc(x0 + 30, 0, 4 + ch * 3, 0, Math.PI * 2); c.fill();
        const n = Math.floor(w.en23 || 0); for (let k = 0; k < 5; k++) { c.fillStyle = k < n ? hexA(core, 0.9) : 'rgba(51,65,85,0.8)'; c.fillRect(x0 - 4 + k * 3, -6.5, 2, 2); } c.restore();
        MUZ.ESWORD = x0 + 30; return;
    }
    if (w.form === 'shield') {
        metal(c, x0 - 4, -2, 10, 4, '#1e293b', 1.2);
        c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(96,165,250,0.35)'; c.strokeStyle = 'rgba(191,219,254,0.9)'; c.lineWidth = 1.2;
        c.beginPath(); for (let k = 0; k < 6; k++) { const t = k * Math.PI / 3; c.lineTo(x0 + 12 + Math.cos(t) * 11, Math.sin(t) * 11); } c.closePath(); c.fill(); c.stroke();
        c.beginPath(); for (let k = 0; k < 6; k++) { const t = k * Math.PI / 3; c.lineTo(x0 + 12 + Math.cos(t) * 5, Math.sin(t) * 5); } c.closePath(); c.stroke(); c.restore();
        MUZ.ESWORD = x0 + 22; return;
    }
    metal(c, x0 - 8, -2, 11, 4, '#1e293b', 1.5); c.fillStyle = '#64748b'; c.fillRect(x0 + 2, -4.5, 3, 9); c.fillStyle = core; c.fillRect(x0 - 5, -0.6, 5, 1.2);
    const L = 40, bx = x0 + 5; c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    [[9 + ch * 4, 0.25], [5, 0.6], [2, 1]].forEach(([wd, al], k) => { c.strokeStyle = k === 2 ? `rgba(255,255,255,${al})` : hexA(core, al); c.lineWidth = wd; c.beginPath(); c.moveTo(bx, 0); c.lineTo(bx + L + Math.sin(now * 40) * 0.8, 0); c.stroke(); });
    c.restore(); MUZ.ESWORD = bx + L;
};
ART2.UZI = (c, w, r, x0, ch, now, p) => {
    metal(c, x0 - 1, 1, 5, 9, '#1f2937', 1.2); // tay cầm
    metal(c, x0 + 5, 2, 4, 11, '#374151', 1); // băng đạn
    metal(c, x0 - 4, -3.5, 19, 6.5, '#4b5563', 1.5, 0.5); // thân
    metal(c, x0 + 15, -2, 6, 3, '#111827', 0.8); // nòng
    c.fillStyle = '#9ca3af'; c.fillRect(x0 - 1, -4.6, 8, 1.2); c.fillStyle = '#0f172a'; for (let k = 0; k < 3; k++) c.fillRect(x0 + 8 + k * 2, -2.6, 1, 4);
    if (p && uziDual23(p)) { c.save(); c.globalAlpha = 0.85; c.translate(0, 8); metal(c, x0 - 4, -3.5, 19, 6.5, '#4b5563', 1.5, 0.5); metal(c, x0 + 15, -2, 6, 3, '#111827', 0.8); c.restore(); }
    MUZ.UZI = x0 + 21;
};

/* ---------- vũ khí đa hình: thêm vào danh sách (fixes.js nạp sau) ---------- */
window.addEventListener('load', () => {
    if (typeof POLY_WEPS === 'undefined') return;
    POLY23.forEach(id => { if (!POLY_WEPS.includes(id)) POLY_WEPS.push(id); });
    if (ADVANTAGES.polyMaster) ADVANTAGES.polyMaster.desc = ADVANTAGES.polyMaster.desc.replace('Rìu Săn · Tam Khúc Côn · Đa Khí Cụ', 'Rìu Săn · Tam Khúc Côn · Đa Khí Cụ · Muôn Hình Vạn Trạng · Lưu Thủy · Kiếm Năng Lượng');
});
