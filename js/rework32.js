/** ==================== rework32: LÃNH ĐỊA · TRĂNG TRONG NƯỚC (KHAI) — làm lại ====================
 * - Kiếm rơi từ trời (vệt sáng + vòng báo trên mặt nước), chạm nước GÂY SÁT THƯƠNG quanh chỗ rơi, hoa tung bay.
 * - Kiếm cắm trên mặt nước KHÔNG lộ sức mạnh. Khai chạm vào = NHẶT lên tay (chỉ cầm 1 thanh, nhặt thanh mới là ĐỔI) → lộ sức mạnh.
 * - Cầm kiếm trăng: bấm đánh = CHÉM về hướng ngắm, giữ rồi thả = ĐÂM về hướng ngắm; đòn đánh tung sức mạnh của kiếm về hướng đó, kiếm vỡ thành hoa.
 * - Hình ảnh lãnh địa làm lại: trăng tròn soi đáy nước, sóng lăn tăn, sao phản chiếu, sen nở, sương trôi, mưa cánh hoa khắp màn hình.
 */
let aimTgt32 = undefined; // khi tung sức mạnh theo hướng: mục tiêu ép cho foeNear31
const _foeNearR32 = foeNear31;
foeNear31 = function (p, R) { if (aimTgt32 !== undefined) return aimTgt32; return _foeNearR32(p, R); };
const heldOf32 = p => (p && p.dSword31 && p.phase26 && kDomPh31(p.phase26)) ? p.dSword31 : null;

/* ---------- kiếm rơi: báo trước, gây sát thương khi chạm nước ---------- */
spawnSword31 = function (D, delay) {
    const pad = 50, e = pOf30(D.eid); let x, y, k = 0;
    do {
        if (e && ok30(e) && Math.random() < 0.4) { const a = Math.random() * 6.28, r = Math.random() * 70; x = e.x + Math.cos(a) * r; y = e.y + Math.sin(a) * r; } // rơi nhắm kẻ bị nhốt
        else { x = D.x - D.h + pad + Math.random() * (2 * D.h - 2 * pad); y = D.y - D.h + pad + Math.random() * (2 * D.h - 2 * pad); }
        x = Math.max(D.x - D.h + pad, Math.min(D.x + D.h - pad, x)); y = Math.max(D.y - D.h + pad, Math.min(D.y + D.h - pad, y)); k++;
    } while (k < 8 && inPh30(D.ph, () => pointInObstacle(x, y, 20)));
    W30.push({ kind: 'kSword', owner: D.owner, ph: D.ph, x, y, pw: rollPow31(), z: 720, delay: delay || 0, t: 40, rot: (Math.random() - 0.5) * 0.35, seed: Math.random() * 99 });
};
stepSword31 = function (o, f, dt) {
    const D = kDomPh31(f.ph); if (!D) return true;
    if (f.delay > 0) { f.delay -= dt; return false; }
    if (f.z > 0) {
        f.z = Math.max(0, f.z - 1250 * dt);
        if (f.z === 0) { // chạm nước: sát thương + hoa tung
            foes30(o, f.x, f.y, 48).forEach(e => { dealDamage(e, 30, o.id, { knock: 160, angle: Math.atan2(e.y - f.y, e.x - f.x) }); e.st.slow = Math.max(e.st.slow || 0, 0.5); });
            W30.push({ kind: 'ripple31', owner: f.owner, x: f.x, y: f.y, t: 0.8, T: 0.8, big: 1 });
            W30.push({ kind: 'petals32', owner: f.owner, x: f.x, y: f.y, n: 14, sp: 160, seed: Math.random() * 99, t: 1.1, T: 1.1 });
            addShake(2); AudioSys.playAt('clang', f.x, f.y, 0.2);
        }
        return false;
    }
    // Khai chạm = nhặt lên tay (đổi thanh đang cầm)
    if (o.hp > 0 && (o.phase26 || 0) === f.ph && dist(o.x, o.y, f.x, f.y) < (o.radius || 18) + 24 && !(o.dPickT32 > world.time)) {
        const old = o.dSword31; o.dSword31 = { pw: f.pw, seed: f.seed }; o.dPickT32 = world.time + 0.35;
        const I = powInfo31(f.pw);
        floatText(o.x, o.y - 74, `🗡️ ${I[0]} ${I[1]}`, I[2], 16);
        if (old) floatText(o.x, o.y - 56, '🌸 đổi kiếm — thanh cũ tan thành hoa', '#fbcfe8', 11);
        W30.push({ kind: 'petals32', owner: o.id, x: f.x, y: f.y, n: 18, sp: 200, seed: Math.random() * 99, t: 1.2, T: 1.2, col: I[2] });
        AudioSys.playAt('select', o.x, o.y, 0.5); AudioSys.playAt('magic', o.x, o.y, 0.3);
        return true;
    }
    return f.t <= 0;
};

/* ---------- dùng kiếm trăng: chém / đâm + tung sức mạnh theo hướng ---------- */
function firePowDir32(p, pw, ang) {
    const cone = enemiesOf(p).filter(e => ok30(e) && dist(e.x, e.y, p.x, p.y) < 700 && Math.abs(angleDiff(Math.atan2(e.y - p.y, e.x - p.x), ang)) < 0.6).sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y))[0] || null;
    const sv = p.angle; aimTgt32 = cone;
    try { p.angle = ang; p.skillAng = ang; p.skillDist = cone ? Math.min(420, dist(p.x, p.y, cone.x, cone.y)) : 260; p.skillAimed = true;
        // firePow31 tự nhắm theo foeNear31 → đã ép thành mục tiêu trong hướng (hoặc không có → theo p.angle)
        const sk = p.skillAng, sd = p.skillDist; const _aim = aimAt31; aimAt31 = (q, e) => { if (e) _aim(q, e); else { q.skillAng = sk; q.skillDist = sd; } };
        try { firePow31(p, pw); } finally { aimAt31 = _aim; }
    } finally { aimTgt32 = undefined; p.skillAimed = false; if (!(pw === 'sp:flash' || pw === 'sp:blink')) p.angle = sv; }
}
function moonStrike32(p, ang, charge) {
    const S = p.dSword31; if (!S) return false; p.dSword31 = null;
    const thrust = charge >= 0.9, I = powInfo31(S.pw), m = 1;
    p.cooldown = (thrust ? 30 : 22) * p.fireRateMult; p.lastFireT = world.time; p.angle = ang; onAttack(p);
    if (thrust) { // ĐÂM: lướt ngắn + mũi kiếm ánh trăng xuyên thẳng
        const L = 300, hit = lineFoes(p, ang, L, 30);
        hit.forEach(e => { dealDamage(e, 46 * m, p.id, { melee: true, knock: 280, angle: ang }); spark(e.x, e.y, '#f0f9ff', 8, 240, 0.35, 2.5); });
        slide23(p, ang, 90, 0.12, 4);
        W30.push({ kind: 'mThrust32', owner: p.id, x: p.x, y: p.y, a: ang, L, col: I[2], t: 0.4, T: 0.4 });
    } else { // CHÉM: vầng trăng khuyết lớn
        const R = 160, hit = arcFoes(p, ang, R, 1.25);
        hit.forEach(e => { dealDamage(e, 40 * m, p.id, { melee: true, knock: 220, angle: Math.atan2(e.y - p.y, e.x - p.x) }); spark(e.x, e.y, '#fbcfe8', 8, 220, 0.35, 2.5); });
        W30.push({ kind: 'mSlash32', owner: p.id, x: p.x, y: p.y, a: ang, R, col: I[2], t: 0.42, T: 0.42 });
    }
    W30.push({ kind: 'petals32', owner: p.id, x: p.x + Math.cos(ang) * 60, y: p.y + Math.sin(ang) * 60, n: 26, sp: 300, seed: Math.random() * 99, t: 1.3, T: 1.3, dir: ang, col: I[2] });
    addShake(thrust ? 7 : 5); hitStop(0.05); AudioSys.playAt(thrust ? 'whoosh' : 'swing', p.x, p.y, 0.7); AudioSys.playAt('glass', p.x, p.y, 0.4);
    firePowDir32(p, S.pw, ang);
    return true;
}
const _fireWeaponR32 = fireWeapon;
fireWeapon = function (p, w, ang, charge, enemy) {
    if (p && heldOf32(p)) { if (!isFinite(ang)) ang = p.angle || 0; if (p.disarmT > world.time) { p.cooldown = Math.max(p.cooldown, 6); return; } return moonStrike32(p, ang, charge || 0); }
    return _fireWeaponR32(p, w, ang, charge, enemy);
};
// rời lãnh địa / hết hiệp: kiếm trăng tan
const _endDomR32 = endDom31;
endDom31 = function (D, why) { const o = pOf30(D.owner); if (o && o.dSword31) { o.dSword31 = null; } return _endDomR32(D, why); };
const _resetR32 = resetPlayerForRound;
resetPlayerForRound = function (p) { const r = _resetR32(p); p.dSword31 = null; p.dPickT32 = 0; return r; };
// online: máy khách biết mình đang cầm kiếm gì
const _snapPlayerR32 = snapPlayer;
snapPlayer = function (p) { const o = _snapPlayerR32(p); if (o.x30) o.x30.ds = p.dSword31 ? p.dSword31.pw : null; return o; };
const _applySnapR32 = applySnapshot;
applySnapshot = function (s) { const ds = {}; try { (s && s.players || []).forEach(q => { if (q && q.x30) ds[q.id] = q.x30.ds; }); } catch (e) { /* bỏ qua */ } const r = _applySnapR32(s); players.forEach(p => { if (p && ds[p.id] !== undefined) p.dSword31 = ds[p.id] ? { pw: ds[p.id], seed: 1 } : null; }); return r; };
// bot: cầm kiếm thì áp sát để chém
const _botThinkR32 = botThink;
botThink = function (p, dt) {
    const out = _botThinkR32(p, dt);
    try { if (out && p && p.isBot && heldOf32(p)) { const e = foeNear31(p, 900); if (e) { const a = Math.atan2(e.y - p.y, e.x - p.x), d = dist(p.x, p.y, e.x, e.y); out.move = d > 120 ? { x: Math.cos(a), y: Math.sin(a) } : out.move; out.aim = { x: Math.cos(a), y: Math.sin(a) }; out.aimMouse = true; out.a = d < 170 ? !out.a : false; } } } catch (e) { console.warn(e); }
    return out;
};
EXCL27.khai.desc = EXCL27.khai.desc.replace(/vạn kiếm rơi xuống[^)]*\)/, 'vạn kiếm từ trời rơi xuống gây sát thương; Khai chạm kiếm để NHẶT lên tay — chỉ cầm 1 thanh, nhặt thanh mới là đổi, sức mạnh chỉ lộ ra khi nhặt; bấm đánh = CHÉM, giữ = ĐÂM về hướng chọn, tung sức mạnh của kiếm (1 phép bổ trợ hoặc 1 kỹ năng độc quyền); hồi 45 giây)');
CARDS.khaiCard.desc = EXCL27.khai.desc; ADVANTAGES.khaiAdv.desc = EXCL27.khai.desc;

/* ======================================================================================
 *  VẼ — Kính Hoa Thủy Nguyệt: hoa trong gương, trăng dưới nước
 * ====================================================================================== */
const LOTUS32 = []; for (let i = 0; i < 9; i++) LOTUS32.push({ u: Math.sin(i * 12.9898) * 0.5 + 0.5, v: Math.cos(i * 78.233) * 0.5 + 0.5, s: 0.7 + ((i * 37) % 10) / 20, r: i * 1.7 });
function drawLotus32(c, x, y, s, now, rot) {
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(rot + Math.sin(now * 0.5 + rot) * 0.08);
    c.fillStyle = 'rgba(21,94,79,0.75)'; c.beginPath(); c.arc(0, 0, 26, 0.35, Math.PI * 2 - 0.15); c.lineTo(0, 0); c.closePath(); c.fill(); // lá sen
    c.strokeStyle = 'rgba(52,211,153,0.35)'; c.lineWidth = 1; for (let k = 0; k < 6; k++) { const a = 0.5 + k * 0.95; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 24, Math.sin(a) * 24); c.stroke(); }
    for (let layer = 0; layer < 2; layer++) for (let k = 0; k < 7; k++) { // cánh sen
        const a = k / 7 * Math.PI * 2 + layer * 0.45, L = layer ? 11 : 15;
        c.save(); c.rotate(a); const g = c.createLinearGradient(0, 0, L, 0); g.addColorStop(0, '#fdf2f8'); g.addColorStop(1, layer ? '#f9a8d4' : '#f472b6');
        c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L * 0.5, -5, L, 0); c.quadraticCurveTo(L * 0.5, 5, 0, 0); c.fill(); c.restore();
    }
    c.fillStyle = '#fde68a'; c.beginPath(); c.arc(0, 0, 3, 0, Math.PI * 2); c.fill();
    c.restore();
}
drawMoonArena31 = function (c, D, now) {
    const h = D.h, x0 = D.x - h, y0 = D.y - h, S = 2 * h, B = 6000;
    c.save();
    // bầu trời đêm ngoài lãnh địa
    c.fillStyle = '#01030c'; c.fillRect(D.x - B, D.y - B, 2 * B, B - h); c.fillRect(D.x - B, D.y + h, 2 * B, B - h); c.fillRect(D.x - B, y0, B - h, S); c.fillRect(D.x + h, y0, B - h, S);
    for (let k = 0; k < 110; k++) { const sx = D.x + Math.sin(k * 12.9898) * 1500, sy = D.y + Math.cos(k * 78.233) * 1200; if (Math.abs(sx - D.x) < h + 10 && Math.abs(sy - D.y) < h + 10) continue; const tw = 0.2 + 0.6 * Math.abs(Math.sin(now * (0.6 + (k % 5) * 0.3) + k)); c.fillStyle = `rgba(224,242,254,${tw})`; c.fillRect(sx, sy, k % 9 ? 1.5 : 2.5, k % 9 ? 1.5 : 2.5); }
    c.beginPath(); c.rect(x0, y0, S, S); c.clip();
    // mặt hồ đêm
    const g = c.createRadialGradient(D.x, D.y, 10, D.x, D.y, h * 1.5); g.addColorStop(0, '#173b5e'); g.addColorStop(0.45, '#0c2440'); g.addColorStop(1, '#040c1a'); c.fillStyle = g; c.fillRect(x0, y0, S, S);
    // sao phản chiếu dưới nước (rung nhẹ)
    for (let k = 0; k < 70; k++) { const sx = x0 + (Math.sin(k * 3.17) * 0.5 + 0.5) * S + Math.sin(now * 2 + k) * 1.5, sy = y0 + (Math.cos(k * 7.31) * 0.5 + 0.5) * S; c.fillStyle = `rgba(191,219,254,${0.15 + 0.35 * Math.abs(Math.sin(now * 1.3 + k * 0.7))})`; c.fillRect(sx - 1.5, sy, 3, 1); }
    // sóng lăn tăn (caustic)
    c.strokeStyle = 'rgba(147,197,253,0.07)'; c.lineWidth = 2;
    for (let j = 0; j < 14; j++) { const yy = y0 + (j + 0.5) * S / 14; c.beginPath(); for (let x = x0; x <= x0 + S; x += 24) { const yv = yy + Math.sin(x * 0.02 + now * 1.4 + j) * 5 + Math.sin(x * 0.047 - now * 0.9) * 3; if (x === x0) c.moveTo(x, yv); else c.lineTo(x, yv); } c.stroke(); }
    // TRĂNG TRÒN DƯỚI NƯỚC
    c.save(); c.globalCompositeOperation = 'lighter';
    const MR = Math.min(140, h * 0.32), wob = Math.sin(now * 1.2) * 0.04;
    const halo = c.createRadialGradient(D.x, D.y, MR * 0.6, D.x, D.y, MR * 3); halo.addColorStop(0, 'rgba(224,242,254,0.2)'); halo.addColorStop(1, 'rgba(224,242,254,0)'); c.fillStyle = halo; c.beginPath(); c.arc(D.x, D.y, MR * 3, 0, Math.PI * 2); c.fill();
    c.save(); c.translate(D.x, D.y); c.scale(1 + wob, 1 - wob);
    const mg = c.createRadialGradient(-MR * 0.25, -MR * 0.25, MR * 0.1, 0, 0, MR); mg.addColorStop(0, 'rgba(255,255,255,0.5)'); mg.addColorStop(0.7, 'rgba(219,234,254,0.34)'); mg.addColorStop(1, 'rgba(191,219,254,0.16)'); c.fillStyle = mg; c.beginPath(); c.arc(0, 0, MR, 0, Math.PI * 2); c.fill();
    c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(148,163,184,0.18)'; [[0.3, -0.2, 0.22], [-0.35, 0.25, 0.16], [0.1, 0.4, 0.12], [-0.1, -0.45, 0.09]].forEach(([u, v, r]) => { c.beginPath(); c.arc(u * MR, v * MR, r * MR, 0, Math.PI * 2); c.fill(); });
    c.restore();
    // vệt phản chiếu vỡ theo sóng
    for (let i = -6; i <= 6; i++) { const yy = D.y + MR + 16 + (i + 6) * 11, w = MR * (1.1 - Math.abs(i) * 0.12) * (0.8 + 0.2 * Math.sin(now * 3 + i)); if (w <= 0) continue; c.fillStyle = `rgba(240,249,255,${0.22 - Math.abs(i) * 0.025})`; c.fillRect(D.x - w / 2 + Math.sin(now * 2 + i * 1.3) * 10, yy, w, 3); }
    c.restore();
    // gợn tròn từ tâm trăng
    for (let i = 0; i < 4; i++) { const r = MR + ((now * 30 + i * 60) % 240); c.strokeStyle = `rgba(224,242,254,${0.18 * (1 - (r - MR) / 240)})`; c.lineWidth = 1.5; c.beginPath(); c.ellipse(D.x, D.y, r, r * 0.95, 0, 0, Math.PI * 2); c.stroke(); }
    // sen nở trên mặt nước (Kính Hoa)
    LOTUS32.forEach(L => { const lx = x0 + 60 + L.u * (S - 120), ly = y0 + 60 + L.v * (S - 120); if (dist(lx, ly, D.x, D.y) < MR * 1.6) return; c.save(); c.globalAlpha = 0.35; c.scale(1, 1); drawLotus32(c, lx + 3, ly + 10, L.s * 0.95, now, L.r + 0.2); c.restore(); drawLotus32(c, lx, ly, L.s, now, L.r); });
    // sương trôi
    for (let k = 0; k < 5; k++) { const mx = x0 + ((k * 0.23 + now * 0.012) % 1) * S, my = y0 + (0.15 + k * 0.17) * S; const mf = c.createRadialGradient(mx, my, 0, mx, my, 180); mf.addColorStop(0, 'rgba(203,213,225,0.08)'); mf.addColorStop(1, 'rgba(203,213,225,0)'); c.fillStyle = mf; c.beginPath(); c.arc(mx, my, 180, 0, Math.PI * 2); c.fill(); }
    c.restore();
    // khung gương bạc + hoa ở 4 góc
    c.save(); c.globalCompositeOperation = 'lighter';
    c.strokeStyle = `rgba(224,242,254,${0.55 + Math.sin(now * 2.5) * 0.15})`; c.lineWidth = 4; c.strokeRect(x0, y0, S, S);
    c.strokeStyle = 'rgba(186,230,253,0.18)'; c.lineWidth = 18; c.strokeRect(x0 - 9, y0 - 9, S + 18, S + 18);
    c.strokeStyle = 'rgba(249,168,212,0.35)'; c.lineWidth = 1.5; c.strokeRect(x0 + 10, y0 + 10, S - 20, S - 20);
    c.restore();
    [[x0, y0], [x0 + S, y0], [x0, y0 + S], [x0 + S, y0 + S]].forEach(([cx, cy], i) => drawLotus32(c, cx, cy, 1.2, now, i * 1.6));
};
function drawPetal32(c, x, y, s, rot, col) { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = col; c.beginPath(); c.moveTo(0, -s); c.quadraticCurveTo(s * 0.9, 0, 0, s); c.quadraticCurveTo(-s * 0.9, 0, 0, -s); c.fill(); c.fillStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.ellipse(-s * 0.15, -s * 0.2, s * 0.18, s * 0.45, 0, 0, Math.PI * 2); c.fill(); c.restore(); }
const PETCOL32 = ['#fbcfe8', '#f9a8d4', '#fdf2f8', '#f472b6', '#e0f2fe'];
// kiếm trên mặt nước: không lộ sức mạnh; đang rơi: vệt sáng + vòng báo
drawSword31 = function (c, f, now) {
    if (f.delay > 0) return;
    const z = f.z || 0, k = 1 - Math.min(1, z / 720);
    if (z > 0) { // vòng báo trên mặt nước
        c.strokeStyle = `rgba(224,242,254,${0.25 + 0.5 * k})`; c.lineWidth = 2; c.beginPath(); c.ellipse(f.x, f.y, 48 * (1.3 - 0.3 * k), 48 * 0.6 * (1.3 - 0.3 * k), 0, 0, Math.PI * 2); c.stroke();
        c.fillStyle = `rgba(224,242,254,${0.08 * k})`; c.fill();
        c.save(); c.globalCompositeOperation = 'lighter'; const lg = c.createLinearGradient(f.x, f.y - z - 260, f.x, f.y - z); lg.addColorStop(0, 'rgba(224,242,254,0)'); lg.addColorStop(1, 'rgba(240,249,255,0.7)'); c.strokeStyle = lg; c.lineWidth = 5; c.beginPath(); c.moveTo(f.x, f.y - z - 260); c.lineTo(f.x, f.y - z - 40); c.stroke(); c.restore();
    }
    c.fillStyle = `rgba(0,0,0,${0.15 + 0.25 * k})`; c.beginPath(); c.ellipse(f.x, f.y + 2, 7 + (1 - k) * 8, 3, 0, 0, Math.PI * 2); c.fill();
    if (z <= 0) { // phản chiếu dưới nước + quầng trăng
        c.save(); c.globalAlpha = 0.25; c.translate(f.x, f.y + 4); c.scale(1, -0.6); c.rotate(f.rot); c.fillStyle = '#e0f2fe'; c.fillRect(-2.5, -34, 5, 34); c.restore();
        c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(f.x, f.y - 18, 0, f.x, f.y - 18, 34); g.addColorStop(0, `rgba(224,242,254,${0.35 + 0.15 * Math.sin(now * 3 + f.seed)})`); g.addColorStop(1, 'rgba(224,242,254,0)'); c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y - 18, 34, 0, Math.PI * 2); c.fill(); c.restore();
        c.strokeStyle = `rgba(224,242,254,${0.35 + 0.2 * Math.sin(now * 2 + f.seed)})`; c.lineWidth = 1; c.beginPath(); c.ellipse(f.x, f.y + 1, 14 + 4 * Math.sin(now * 2 + f.seed), 5, 0, 0, Math.PI * 2); c.stroke();
    }
    c.save(); c.translate(f.x, f.y - z); c.rotate(f.rot);
    const bl = c.createLinearGradient(-3, 0, 3, 0); bl.addColorStop(0, '#cbd5e1'); bl.addColorStop(0.5, '#ffffff'); bl.addColorStop(1, '#93c5fd');
    c.fillStyle = bl; c.beginPath(); c.moveTo(-3, -36); c.lineTo(3, -36); c.lineTo(3, -5); c.lineTo(0, 4); c.lineTo(-3, -5); c.closePath(); c.fill();
    c.fillStyle = '#e2e8f0'; c.beginPath(); c.moveTo(-10, -38); c.quadraticCurveTo(0, -43, 10, -38); c.lineTo(10, -36); c.lineTo(-10, -36); c.closePath(); c.fill();
    c.fillStyle = '#1e293b'; c.fillRect(-2, -51, 4, 13); c.fillStyle = '#bae6fd'; c.beginPath(); c.arc(0, -53, 3.2, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#f9a8d4'; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28 + now; c.beginPath(); c.ellipse(Math.cos(a) * 2.4, -38 + Math.sin(a) * 1.2, 1.6, 0.9, a, 0, Math.PI * 2); c.fill(); }
    c.restore();
    if (z <= 0) { const me = localPlayer(); if (me && me.id === f.owner && dist(me.x, me.y, f.x, f.y) < 160) { c.font = '700 10px ' + FONT; c.textAlign = 'center'; c.fillStyle = '#e0f2fe'; c.fillText('？ chạm để nhặt', f.x, f.y - 64); } }
};
const _drawW2FxR32 = drawW2Fx;
drawW2Fx = function (now) {
    _drawW2FxR32(now);
    const c = ctx, me = localPlayer(), vp = me ? (me.phase26 || 0) : 0;
    for (const f of W30) {
        if (!f) continue; const k = f.kind; if (k !== 'petals32' && k !== 'mSlash32' && k !== 'mThrust32') continue;
        const o = pOf30(f.owner); if (!o || (o.phase26 || 0) !== vp) continue;
        c.save();
        try {
            const u = 1 - f.t / f.T;
            if (k === 'petals32') { for (let i = 0; i < f.n; i++) { const a = f.dir !== undefined ? f.dir + (Math.sin(i * 7.3 + f.seed) * 1.1) : i / f.n * 6.28 + f.seed, sp = f.sp * (0.5 + ((i * 37 + Math.floor(f.seed)) % 10) / 15), d = sp * (1 - Math.pow(1 - u, 2)) * 0.6; c.globalAlpha = Math.max(0, 1 - u * u); drawPetal32(c, f.x + Math.cos(a) * d + Math.sin(u * 6 + i) * 8, f.y + Math.sin(a) * d - u * 30, 4.5, u * 8 + i, i % 4 === 0 && f.col ? f.col : PETCOL32[i % PETCOL32.length]); } }
            else if (k === 'mSlash32') {
                c.translate(f.x, f.y); c.rotate(f.a); c.globalCompositeOperation = 'lighter';
                const sw = -1.25 + 2.5 * Math.min(1, u * 2.2), R = f.R;
                const g = c.createRadialGradient(0, 0, R * 0.55, 0, 0, R); g.addColorStop(0, 'rgba(224,242,254,0)'); g.addColorStop(0.85, `rgba(240,249,255,${0.85 * (1 - u)})`); g.addColorStop(1, `rgba(249,168,212,${0.5 * (1 - u)})`);
                c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, -1.25, sw); c.arc(R * 0.18, 0, R * 0.78, sw, -1.25, true); c.closePath(); c.fill();
                c.strokeStyle = `rgba(255,255,255,${1 - u})`; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, R, -1.25, sw); c.stroke();
            } else if (k === 'mThrust32') {
                c.translate(f.x, f.y); c.rotate(f.a); c.globalCompositeOperation = 'lighter'; const L = f.L * Math.min(1, u * 3);
                const g = c.createLinearGradient(0, 0, L, 0); g.addColorStop(0, 'rgba(224,242,254,0)'); g.addColorStop(0.8, `rgba(240,249,255,${0.9 * (1 - u)})`); g.addColorStop(1, `rgba(249,168,212,${0.8 * (1 - u)})`);
                c.fillStyle = g; c.beginPath(); c.moveTo(0, -16 * (1 - u)); c.lineTo(L, 0); c.lineTo(0, 16 * (1 - u)); c.closePath(); c.fill();
                c.strokeStyle = `rgba(255,255,255,${1 - u})`; c.lineWidth = 2; c.beginPath(); c.moveTo(10, 0); c.lineTo(L, 0); c.stroke();
            }
        } catch (e) { /* bỏ qua */ }
        c.restore();
    }
    // kiếm trăng đang cầm (vẽ trên tay)
    players.forEach(p => {
        if (!p || p.hp <= 0 || !p.dSword31 || (p.phase26 || 0) !== vp || !isFinite(p.x)) return;
        const S = p.dSword31, I = p.id === (me && me.id) ? powInfo31(S.pw) : ['?', '', '#e0f2fe'];
        c.save(); c.translate(p.x, p.y); c.rotate(p.angle || 0); c.globalCompositeOperation = 'lighter';
        const g = c.createLinearGradient(p.radius, 0, p.radius + 70, 0); g.addColorStop(0, hexA(I[2], 0.1)); g.addColorStop(1, hexA(I[2], 0.6)); c.fillStyle = g; c.fillRect(p.radius, -7, 72, 14);
        c.globalCompositeOperation = 'source-over';
        c.fillStyle = '#f8fafc'; c.beginPath(); c.moveTo(p.radius + 14, -3); c.lineTo(p.radius + 66, -2); c.lineTo(p.radius + 74, 0); c.lineTo(p.radius + 66, 2); c.lineTo(p.radius + 14, 3); c.closePath(); c.fill();
        c.fillStyle = '#e2e8f0'; c.fillRect(p.radius + 10, -8, 4, 16); c.fillStyle = '#1e293b'; c.fillRect(p.radius, -2.5, 10, 5);
        c.restore();
        if (me && p.id === me.id) { c.save(); c.font = '700 11px ' + FONT; c.textAlign = 'center'; c.fillStyle = 'rgba(2,6,23,0.7)'; const txt = `🗡️ ${I[0]} ${I[1]} · đánh = CHÉM · giữ = ĐÂM`; const tw = c.measureText(txt).width + 16; c.fillRect(p.x - tw / 2, p.y + p.radius + 22, tw, 18); c.fillStyle = I[2]; c.fillText(txt, p.x, p.y + p.radius + 35); c.restore(); }
    });
};
// mưa cánh hoa khắp màn hình khi đang ở trong Lãnh Địa Trăng Trong Nước (chỉ vẽ, mỗi máy tự sinh)
const PSTORM32 = []; let pstormT32 = 0;
const _drawR32 = draw;
draw = function () {
    const r = _drawR32();
    try {
        const me = localPlayer(), D = me && me.phase26 ? kDomPh31(me.phase26) : null, c = ctx, W = c.canvas.width, H = c.canvas.height, now = performance.now() / 1000;
        const dt = Math.min(0.05, now - (pstormT32 || now)); pstormT32 = now;
        if (D) while (PSTORM32.length < 70) PSTORM32.push({ x: Math.random() * W, y: -20 - Math.random() * H, s: 3 + Math.random() * 5, vx: 30 + Math.random() * 50, vy: 40 + Math.random() * 60, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 4, c: PETCOL32[Math.floor(Math.random() * PETCOL32.length)], ph: Math.random() * 6 });
        if (PSTORM32.length) {
            c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
            for (let i = PSTORM32.length - 1; i >= 0; i--) {
                const q = PSTORM32[i]; q.x += (q.vx + Math.sin(now * 1.5 + q.ph) * 40) * dt; q.y += q.vy * dt; q.rot += q.vr * dt;
                if (q.y > H + 20 || q.x > W + 30) { if (D) { q.x = Math.random() * W * 0.8 - W * 0.2; q.y = -20; } else { PSTORM32.splice(i, 1); continue; } }
                c.globalAlpha = D ? 0.75 : 0.4; drawPetal32(c, q.x, q.y, q.s * (W / 1100), q.rot, q.c);
            }
            c.restore();
        }
    } catch (e) { console.error(e); }
    return r;
};
