/** ==================== rework35: KÍNH HOA THỦY NGUYỆT SAO CHÉP LÔI PHONG THƯƠNG — THỦY NGUYỆT PHÁ THIÊN ====================
 * Lỗi cũ: bản sao (gương) Lôi Phong Thương ném Phá Thiên → ô túi thành TRỐNG, mất luôn Kính Hoa.
 * Mới: gương ném ra THỦY NGUYỆT PHÁ THIÊN — thương chính ×1.3 + 2 ẢNH THƯƠNG phản chiếu xoè 2 bên (mỗi cái 60%);
 * đứng trong vùng Trăng Trong Nước: thương chính ×1.5 và 4 ảnh thương. Thương không cắm đất (gương vẫn ở trên tay),
 * gương lập tức hoá dạng khác (hao 15 độ bền gương như khi ném bản sao).
 */
function mirrorThrow35(p, w, ang) {
    meleeBook(p, w, ang, 34);
    const base = attackMult(p, w) * (p.meleeMult || 1), moon = typeof inMoon24 === 'function' && inMoon24(p);
    const main = base * (moon ? 1.5 : 1.3), side = base * 0.6, offs = moon ? [-0.36, -0.18, 0.18, 0.36] : [-0.18, 0.18];
    const mk = (a, m, img) => W30.push({ kind: 'tSpear30', owner: p.id, x: p.x + Math.cos(a) * 22, y: p.y + Math.sin(a) * 22, a, d: 0, max: 1000, sp: img ? 1650 : 1750, hit: new Set(), zap: 0, m, noStick: true, mir35: img ? 2 : 1 });
    mk(ang, main, false); offs.forEach(o => mk(ang + o, side, true));
    if (w.khtn23) w.khtn23.life = Math.max(1, (w.khtn23.life || 80) - 15);
    addShake(9); flash('#bae6fd', 0.2); AudioSys.playAt('throw', p.x, p.y, 0.9); AudioSys.playAt('zap', p.x, p.y, 0.7); AudioSys.playAt('glass', p.x, p.y, 0.5);
    floatText(p.x, p.y - 56, `🌙🔱 THỦY NGUYỆT PHÁ THIÊN${moon ? ' · TRĂNG ×1.5' : ''}`, '#bae6fd', 16);
    W30.push({ kind: 'petals32', owner: p.id, x: p.x + Math.cos(ang) * 40, y: p.y + Math.sin(ang) * 40, n: 18, sp: 260, seed: Math.random() * 99, t: 1, T: 1, dir: ang, col: '#bae6fd' });
    p.shotQueue.push({ t: 0.05, fn: () => { const cw = p.inventory.includes(w) ? w : null; if (cw && p.hp > 0) khtnMorph24(p, cw, null, null, '🌙 GƯƠNG HOÁ HÌNH SAU PHÁ THIÊN'); } });
}
const _fireWeaponR35 = fireWeapon;
fireWeapon = function (p, w, ang, charge, enemy) {
    if (p && w && w.id === 'THUNDERSPEAR' && isMirror24(w) && (charge || 0) >= 0.9 && !(typeof heldOf32 === 'function' && heldOf32(p))) {
        if (p.disarmT > world.time) { p.cooldown = Math.max(p.cooldown, 6); return; }
        if (!isFinite(ang)) ang = p.angle || 0;
        return mirrorThrow35(p, w, ang);
    }
    return _fireWeaponR35(p, w, ang, charge, enemy);
};
// vẽ: thương phản chiếu = ánh gương xanh trăng, thương chính của gương có quầng trăng
const _drawW2FxR35 = drawW2Fx;
drawW2Fx = function (now) {
    _drawW2FxR35(now);
    const c = ctx, me = localPlayer(), vp = me ? (me.phase26 || 0) : 0;
    W30.forEach(f => {
        if (!f || f.kind !== 'tSpear30' || !f.mir35 || f.stuck) return; const o = pOf30(f.owner); if (!o || (o.phase26 || 0) !== vp) return;
        c.save(); c.translate(f.x, f.y); c.rotate(f.a); c.globalCompositeOperation = 'lighter';
        const g = c.createRadialGradient(0, 0, 0, 0, 0, f.mir35 === 2 ? 26 : 34); g.addColorStop(0, f.mir35 === 2 ? 'rgba(186,230,253,0.55)' : 'rgba(240,249,255,0.6)'); g.addColorStop(1, 'rgba(186,230,253,0)');
        c.fillStyle = g; c.beginPath(); c.ellipse(-10, 0, f.mir35 === 2 ? 40 : 52, 14, 0, 0, Math.PI * 2); c.fill();
        if (f.mir35 === 2) { c.globalAlpha = 0.6; c.strokeStyle = '#e0f2fe'; c.lineWidth = 1; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(-60, 0); c.lineTo(26, 0); c.stroke(); c.setLineDash([]); }
        c.restore();
    });
};
