/** ==================== rework33: HIỆU ỨNG MỞ / ĐÓNG LÃNH ĐỊA (Khai · Tổng Chỉ Huy) ====================
 * Vẽ toàn màn hình cho người đang vào / ra Lãnh Địa (ghi đè drawPhaseFx27):
 *  - KHAI mở: trời tối, trăng tròn hiện, một GIỌT NƯỚC rơi → gợn sóng lan ra mở lộ mặt hồ (kiếm rơi xuống trong thế giới).
 *  - KHAI đóng (chết / hết giờ): màn hình hoá MẶT KÍNH có một bông hoa, rạn nứt rồi VỠ TUNG thành mảnh gương bay đi.
 *  - TỔNG CHỈ HUY mở: khối lập phương xoay giữa màn hình, bung cạnh ra thành lưới, cửa vuông mở rộng.
 *  - TỔNG CHỈ HUY đóng: lưới ô lập phương phủ màn hình rồi lật & rơi từ tâm ra ngoài.
 * Người đứng ngoài thấy dấu hiệu ở chỗ lãnh địa (vòng trăng / khối lập phương) — `domMark33` trong W30.
 */
let dfx33 = null, lastPh33 = 0, lastKind33 = null;
const DFX_T33 = { kin: 2.1, kout: 1.8, tin: 1.9, tout: 1.6 };
function dfxStart33(kind, W, H) {
    const f = { kind, t0: performance.now() / 1000 };
    if (kind === 'kout') { // mảnh gương: chia màn hình theo tia + vòng (đều nhau để lần nào cũng đẹp)
        const cx = W / 2, cy = H / 2, R = Math.hypot(W, H) * 0.6, N = 14, rings = [0, 0.16, 0.38, 0.65, 1.05], sh = [];
        const ang = []; for (let i = 0; i < N; i++) ang.push(i / N * Math.PI * 2 + Math.sin(i * 7.3) * 0.12);
        const P = (ri, ai) => { const r = rings[ri] * R * (ri ? 1 + Math.sin(ri * 3.1 + ai * 1.7) * 0.07 : 0), a = ang[ai % N]; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
        for (let ri = 0; ri < rings.length - 1; ri++) for (let ai = 0; ai < N; ai++) {
            const pts = ri === 0 ? [P(0, 0), P(1, ai), P(1, ai + 1)] : [P(ri, ai), P(ri + 1, ai), P(ri + 1, ai + 1), P(ri, ai + 1)];
            const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length, my = pts.reduce((s, p) => s + p[1], 0) / pts.length, a = Math.atan2(my - cy, mx - cx);
            sh.push({ pts, mx, my, vx: Math.cos(a) * (180 + Math.random() * 420) * (0.6 + ri * 0.3), vy: Math.sin(a) * (180 + Math.random() * 420) - 120, vr: (Math.random() - 0.5) * 6, d: ri * 0.04 + Math.random() * 0.05 });
        }
        f.sh = sh;
        f.cracks = []; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + Math.random() * 0.4, pts = [[cx, cy]]; let r = 0; while (r < R) { r += 40 + Math.random() * 90; const aa = a + (Math.random() - 0.5) * 0.35; pts.push([cx + Math.cos(aa) * r, cy + Math.sin(aa) * r]); } f.cracks.push(pts); }
    }
    if (kind === 'tout') { const n = 9, tiles = []; const cw = W / n, chh = cw, rows = Math.ceil(H / chh) + 1; for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) { const x = i * cw, y = j * chh, d = Math.hypot(x + cw / 2 - W / 2, y + chh / 2 - H / 2) / Math.hypot(W / 2, H / 2); tiles.push({ x, y, w: cw, h: chh, d, s: Math.random() }); } f.tiles = tiles; }
    if (kind === 'kin') { f.splash = []; for (let i = 0; i < 26; i++) { const a = -Math.PI * (0.1 + 0.8 * Math.random()), s = 0.25 + Math.random() * 0.55; f.splash.push({ vx: Math.cos(a) * s, vy: Math.sin(a) * s }); } }
    return f;
}
const ease33 = u => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3);
const seg33 = (u, a, b) => Math.max(0, Math.min(1, (u - a) / (b - a)));
function petal33(c, x, y, s, rot, col) { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = col; c.beginPath(); c.moveTo(0, -s); c.quadraticCurveTo(s * 0.9, 0, 0, s); c.quadraticCurveTo(-s * 0.9, 0, 0, -s); c.fill(); c.restore(); }
function flower33(c, x, y, s, open, rot) { // hoa anh đào 5 cánh + nhụy
    c.save(); c.translate(x, y); c.rotate(rot);
    for (let i = 0; i < 5; i++) { c.save(); c.rotate(i / 5 * Math.PI * 2); const L = s * (0.4 + 0.6 * open); const g = c.createLinearGradient(0, 0, 0, -L); g.addColorStop(0, '#fdf2f8'); g.addColorStop(1, '#f472b6'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(L * 0.55, -L * 0.3, L * 0.45, -L * 0.95, 0, -L * 0.82); c.bezierCurveTo(-L * 0.45, -L * 0.95, -L * 0.55, -L * 0.3, 0, 0); c.fill(); c.strokeStyle = 'rgba(190,24,93,0.35)'; c.lineWidth = Math.max(1, s * 0.012); c.stroke(); c.restore(); }
    c.fillStyle = '#fde68a'; c.beginPath(); c.arc(0, 0, s * 0.12, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#facc15'; c.lineWidth = Math.max(1, s * 0.01); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; c.beginPath(); c.moveTo(Math.cos(a) * s * 0.1, Math.sin(a) * s * 0.1); c.lineTo(Math.cos(a) * s * 0.24, Math.sin(a) * s * 0.24); c.stroke(); }
    c.restore();
}
/* ---------- KHAI: mở ---------- */
function drawKin33(c, f, u, W, H) {
    const M = Math.max(W, H), cx = W / 2, mx = cx, my = H * 0.3, hy = H * 0.62, MR = M * 0.06;
    const dark = u < 0.62 ? ease33(seg33(u, 0, 0.18)) : 1, open = ease33(seg33(u, 0.6, 1));
    // màn đêm có lỗ bầu dục mở rộng từ điểm giọt nước rơi (gợn sóng lộ lãnh địa)
    const hx = cx, hR = open * M * 1.25;
    c.save(); c.beginPath(); c.rect(0, 0, W, H); if (hR > 1) c.ellipse(hx, hy, hR, hR * 0.62, 0, 0, Math.PI * 2);
    const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, `rgba(2,6,23,${0.97 * dark})`); bg.addColorStop(0.6, `rgba(7,22,48,${0.97 * dark})`); bg.addColorStop(1, `rgba(12,36,64,${0.97 * dark})`);
    c.fillStyle = bg; c.fill('evenodd'); c.restore();
    const vis = dark * Math.max(0, 1 - open * 1.6);
    // sao
    for (let k = 0; k < 60; k++) { const sx = (Math.sin(k * 12.99) * 0.5 + 0.5) * W, sy = (Math.cos(k * 78.23) * 0.5 + 0.5) * H * 0.55; c.fillStyle = `rgba(224,242,254,${vis * (0.3 + 0.6 * Math.abs(Math.sin(u * 9 + k)))})`; c.fillRect(sx, sy, 2, 2); }
    // trăng tròn hiện lên
    const ma = ease33(seg33(u, 0.08, 0.36)) * vis, rise = (1 - ease33(seg33(u, 0.08, 0.4))) * H * 0.06;
    if (ma > 0) {
        c.save(); c.globalCompositeOperation = 'lighter';
        const g = c.createRadialGradient(mx, my + rise, MR * 0.5, mx, my + rise, MR * 4); g.addColorStop(0, `rgba(224,242,254,${0.45 * ma})`); g.addColorStop(1, 'rgba(224,242,254,0)'); c.fillStyle = g; c.beginPath(); c.arc(mx, my + rise, MR * 4, 0, Math.PI * 2); c.fill(); c.restore();
        const mg = c.createRadialGradient(mx - MR * 0.3, my + rise - MR * 0.3, MR * 0.1, mx, my + rise, MR); mg.addColorStop(0, `rgba(255,255,255,${ma})`); mg.addColorStop(1, `rgba(203,213,225,${ma})`); c.fillStyle = mg; c.beginPath(); c.arc(mx, my + rise, MR, 0, Math.PI * 2); c.fill();
        c.fillStyle = `rgba(148,163,184,${0.35 * ma})`; [[0.3, -0.2, 0.22], [-0.35, 0.25, 0.16], [0.1, 0.4, 0.12]].forEach(([a, b, r]) => { c.beginPath(); c.arc(mx + a * MR, my + rise + b * MR, r * MR, 0, Math.PI * 2); c.fill(); });
        // mặt nước tĩnh + bóng trăng
        c.strokeStyle = `rgba(186,230,253,${0.35 * ma})`; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, hy); c.lineTo(W, hy); c.stroke();
        for (let i = 0; i < 6; i++) { const w = MR * (1.6 - i * 0.22); c.fillStyle = `rgba(240,249,255,${(0.32 - i * 0.045) * ma})`; c.fillRect(mx - w / 2, hy + 8 + i * 9, w, 2.5); }
    }
    // giọt nước hình thành dưới trăng rồi rơi xuống mặt nước
    const dForm = seg33(u, 0.3, 0.4), dFall = seg33(u, 0.4, 0.58);
    if (dForm > 0 && dFall < 1) {
        const dy = my + MR * 1.2 + (hy - my - MR * 1.2) * dFall * dFall, ds = M * 0.012 * (0.4 + 0.6 * dForm);
        c.save(); c.globalAlpha = vis; c.globalCompositeOperation = 'lighter';
        if (dFall > 0) { const tg = c.createLinearGradient(cx, dy - M * 0.1, cx, dy); tg.addColorStop(0, 'rgba(186,230,253,0)'); tg.addColorStop(1, 'rgba(224,242,254,0.6)'); c.strokeStyle = tg; c.lineWidth = ds * 0.6; c.beginPath(); c.moveTo(cx, dy - M * 0.1 * dFall); c.lineTo(cx, dy); c.stroke(); }
        const g = c.createRadialGradient(cx - ds * 0.3, dy - ds * 0.2, 0, cx, dy, ds * 1.6); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, 'rgba(186,230,253,0.9)'); g.addColorStop(1, 'rgba(56,189,248,0.2)');
        c.fillStyle = g; c.beginPath(); c.moveTo(cx, dy - ds * 2.2); c.bezierCurveTo(cx + ds * 1.2, dy - ds * 0.6, cx + ds, dy + ds, cx, dy + ds); c.bezierCurveTo(cx - ds, dy + ds, cx - ds * 1.2, dy - ds * 0.6, cx, dy - ds * 2.2); c.fill();
        c.restore();
    }
    // chạm nước: tóe nước + các vòng sóng lan
    const sp = seg33(u, 0.57, 1);
    if (sp > 0) {
        c.save(); c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 5; i++) { const k = Math.max(0, sp - i * 0.08); if (k <= 0) continue; const r = ease33(k) * M * (0.35 + i * 0.22); c.strokeStyle = `rgba(224,242,254,${0.7 * (1 - k)})`; c.lineWidth = 3 - i * 0.4; c.beginPath(); c.ellipse(cx, hy, r, r * 0.3, 0, 0, Math.PI * 2); c.stroke(); }
        f.splash.forEach(q => { const t = seg33(u, 0.57, 0.85), x = cx + q.vx * M * 0.25 * t, y = hy + q.vy * M * 0.3 * t + M * 0.35 * t * t; if (t <= 0 || t >= 1) return; c.fillStyle = `rgba(224,242,254,${1 - t})`; c.beginPath(); c.arc(x, y, M * 0.004, 0, Math.PI * 2); c.fill(); });
        c.restore();
    }
    // chữ
    const ta = seg33(u, 0.45, 0.6) * (1 - seg33(u, 0.88, 1));
    if (ta > 0) { c.save(); c.globalAlpha = ta; c.textAlign = 'center'; c.font = `900 ${Math.round(M * 0.032)}px system-ui,sans-serif`; c.fillStyle = '#f0f9ff'; c.strokeStyle = 'rgba(2,6,23,0.7)'; c.lineWidth = 5; const ty = H * 0.82; c.strokeText('LÃNH ĐỊA · TRĂNG TRONG NƯỚC', cx, ty); c.fillText('LÃNH ĐỊA · TRĂNG TRONG NƯỚC', cx, ty); c.font = `600 ${Math.round(M * 0.014)}px system-ui,sans-serif`; c.fillStyle = '#bae6fd'; c.fillText('鏡花水月 · hoa trong gương · trăng dưới nước', cx, ty + M * 0.028); c.restore(); }
}
/* ---------- KHAI: đóng — mặt kính có hoa, nứt, vỡ ---------- */
function drawMirrorFace33(c, W, H, M, bloom, rot) {
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(224,242,254,0.92)'); g.addColorStop(0.5, 'rgba(186,230,253,0.88)'); g.addColorStop(1, 'rgba(147,197,253,0.92)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.moveTo(W * 0.1, 0); c.lineTo(W * 0.28, 0); c.lineTo(W * 0.08, H); c.lineTo(-W * 0.1, H); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.2)'; c.beginPath(); c.moveTo(W * 0.34, 0); c.lineTo(W * 0.4, 0); c.lineTo(W * 0.2, H); c.lineTo(W * 0.14, H); c.closePath(); c.fill();
    flower33(c, W / 2, H / 2, M * 0.13, bloom, rot);
}
function drawKout33(c, f, u, W, H) {
    const M = Math.max(W, H), appear = ease33(seg33(u, 0, 0.2)), bloom = ease33(seg33(u, 0.08, 0.38)), crack = seg33(u, 0.36, 0.5), brk = seg33(u, 0.5, 1);
    if (brk <= 0) {
        c.save(); c.globalAlpha = appear; drawMirrorFace33(c, W, H, M, bloom, 0); c.restore();
        if (crack > 0) { c.save(); c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 2; c.shadowColor = '#e0f2fe'; c.shadowBlur = 8; f.cracks.forEach(pts => { const n = Math.max(2, Math.floor(pts.length * crack)); c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < n; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke(); }); c.restore(); }
        return;
    }
    if (brk < 0.06) { c.save(); c.fillStyle = `rgba(255,255,255,${0.8 * (1 - brk / 0.06)})`; c.fillRect(0, 0, W, H); c.restore(); }
    const tt = brk * DFX_T33.kout * 0.5;
    f.sh.forEach(s => {
        const t = Math.max(0, tt - s.d); const dx = s.vx * t, dy = s.vy * t + 900 * t * t, rot = s.vr * t, al = 1 - Math.min(1, t / 0.75);
        if (al <= 0) return;
        c.save(); c.globalAlpha = al; c.translate(s.mx + dx, s.my + dy); c.rotate(rot); c.translate(-s.mx, -s.my);
        c.beginPath(); s.pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.closePath(); c.save(); c.clip(); drawMirrorFace33(c, W, H, M, 1, 0); c.restore();
        c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 1.5; c.stroke(); c.restore();
    });
    // cánh hoa tung ra
    for (let i = 0; i < 34; i++) { const a = i / 34 * Math.PI * 2 + i, d = ease33(brk) * M * (0.15 + (i % 7) * 0.07), x = W / 2 + Math.cos(a) * d, y = H / 2 + Math.sin(a) * d + brk * brk * M * 0.2; c.globalAlpha = 1 - brk; petal33(c, x, y, M * 0.008, a + brk * 8, ['#fbcfe8', '#f9a8d4', '#fdf2f8'][i % 3]); }
    c.globalAlpha = 1;
}
/* ---------- TỔNG CHỈ HUY: mở — khối lập phương xoay rồi bung ---------- */
function drawTin33(c, f, u, W, H) {
    const M = Math.max(W, H), cx = W / 2, cy = H / 2, dark = u < 0.55 ? ease33(seg33(u, 0, 0.15)) : 1, open = ease33(seg33(u, 0.55, 1));
    const hw = open * W * 0.75, hh = open * H * 0.75;
    c.save(); c.beginPath(); c.rect(0, 0, W, H); if (hw > 1) c.rect(cx - hw, cy - hh, 2 * hw, 2 * hh);
    c.fillStyle = `rgba(20,8,40,${0.95 * dark})`; c.fill('evenodd'); c.restore();
    const vis = dark * (1 - open);
    // lưới sàn lập thể
    c.save(); c.globalAlpha = vis * 0.6; c.strokeStyle = 'rgba(167,139,250,0.35)'; c.lineWidth = 1; const cell = M * 0.05, off = (u * 200) % cell; c.beginPath(); for (let x = -off; x < W; x += cell) { c.moveTo(x, 0); c.lineTo(x, H); } for (let y = -off; y < H; y += cell) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke(); c.restore();
    // khối lập phương 3D xoay, phình to
    const grow = ease33(seg33(u, 0.05, 0.5)), S = M * (0.06 + 0.12 * grow + 0.9 * open), ay = u * 5, ax = 0.6 + u * 2;
    const P = []; for (let i = 0; i < 8; i++) { let x = (i & 1 ? 1 : -1), y = (i & 2 ? 1 : -1), z = (i & 4 ? 1 : -1); let t = x * Math.cos(ay) - z * Math.sin(ay); z = x * Math.sin(ay) + z * Math.cos(ay); x = t; t = y * Math.cos(ax) - z * Math.sin(ax); z = y * Math.sin(ax) + z * Math.cos(ax); y = t; const k = 3 / (3 + z * 0.6); P.push([cx + x * S * k, cy + y * S * k]); }
    const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    c.save(); c.globalAlpha = Math.max(0, grow * (1 - open * 0.7)); c.globalCompositeOperation = 'lighter'; c.strokeStyle = '#c4b5fd'; c.lineWidth = 3; c.shadowColor = '#a78bfa'; c.shadowBlur = 14;
    c.beginPath(); E.forEach(([a, b]) => { c.moveTo(P[a][0], P[a][1]); c.lineTo(P[b][0], P[b][1]); }); c.stroke();
    c.fillStyle = 'rgba(167,139,250,0.12)'; c.beginPath(); [0, 1, 3, 2].forEach((i, k) => c[k ? 'lineTo' : 'moveTo'](P[i][0], P[i][1])); c.closePath(); c.fill(); c.restore();
    // khung cửa mở (viền đỏ năng lượng)
    if (open > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(248,113,113,${0.8 * (1 - open)})`; c.lineWidth = 6; c.strokeRect(cx - hw, cy - hh, 2 * hw, 2 * hh); c.restore(); }
    const ta = seg33(u, 0.25, 0.45) * (1 - seg33(u, 0.85, 1));
    if (ta > 0) { c.save(); c.globalAlpha = ta; c.textAlign = 'center'; c.font = `900 ${Math.round(M * 0.034)}px system-ui,sans-serif`; c.fillStyle = '#f5d0fe'; c.strokeStyle = 'rgba(0,0,0,0.7)'; c.lineWidth = 5; const ty = H * 0.84; c.strokeText('⚔ LÃNH ĐỊA BÀNH TRƯỚNG', cx, ty); c.fillText('⚔ LÃNH ĐỊA BÀNH TRƯỚNG', cx, ty); c.font = `700 ${Math.round(M * 0.016)}px system-ui,sans-serif`; c.fillStyle = '#fecaca'; c.fillText('SOLO 1 vs 1 · 30 giây · hết giờ lãnh địa NỔ', cx, ty + M * 0.03); c.restore(); }
}
/* ---------- TỔNG CHỈ HUY: đóng — ô lập phương lật & rơi từ tâm ra ---------- */
function drawTout33(c, f, u, W, H) {
    const M = Math.max(W, H);
    if (u < 0.08) { c.save(); c.fillStyle = `rgba(245,208,254,${0.6 * (1 - u / 0.08)})`; c.fillRect(0, 0, W, H); c.restore(); }
    f.tiles.forEach(T => {
        const k = seg33(u, 0.05 + T.d * 0.45, 0.45 + T.d * 0.5); if (k >= 1) return;
        const sc = Math.cos(k * Math.PI / 2), drop = k * k * M * 0.25, al = 1 - k;
        c.save(); c.translate(T.x + T.w / 2, T.y + T.h / 2 + drop); c.rotate(k * (T.s - 0.5) * 2); c.scale(1, Math.max(0.02, sc));
        c.globalAlpha = al; c.fillStyle = T.s > 0.5 ? 'rgba(46,16,101,0.92)' : 'rgba(30,12,70,0.92)'; c.fillRect(-T.w / 2 + 1, -T.h / 2 + 1, T.w - 2, T.h - 2);
        c.strokeStyle = 'rgba(196,181,253,0.7)'; c.lineWidth = 2; c.strokeRect(-T.w / 2 + 3, -T.h / 2 + 3, T.w - 6, T.h - 6);
        c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(167,139,250,${0.25 * (1 - k)})`; c.fillRect(-T.w / 2 + 3, -T.h / 2 + 3, T.w - 6, (T.h - 6) * 0.3);
        c.restore();
    });
    const ta = seg33(u, 0, 0.1) * (1 - seg33(u, 0.4, 0.6));
    if (ta > 0) { c.save(); c.globalAlpha = ta; c.textAlign = 'center'; c.font = `900 ${Math.round(M * 0.03)}px system-ui,sans-serif`; c.fillStyle = '#f5d0fe'; c.strokeStyle = 'rgba(0,0,0,0.7)'; c.lineWidth = 5; c.strokeText('LÃNH ĐỊA TAN RÃ', W / 2, H / 2); c.fillText('LÃNH ĐỊA TAN RÃ', W / 2, H / 2); c.restore(); }
}
drawPhaseFx27 = function () {
    const me = localPlayer(), ph = me ? (me.phase26 || 0) : 0, c = ctx, W = c.canvas.width, H = c.canvas.height;
    const kindNow = ph ? (kDomPh31(ph) ? 'k' : 't') : null;
    if (ph !== lastPh33) { const kk = ph ? kindNow + 'in' : (lastKind33 ? lastKind33 + 'out' : null); dfx33 = kk ? dfxStart33(kk, W, H) : null; lastPh33 = ph; }
    if (kindNow) lastKind33 = kindNow;
    lastPhase27 = ph; phaseFx27 = null; // tắt hiệu ứng cũ
    if (!dfx33) return;
    const u = (performance.now() / 1000 - dfx33.t0) / DFX_T33[dfx33.kind]; if (u >= 1) { dfx33 = null; return; }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    try { ({ kin: drawKin33, kout: drawKout33, tin: drawTin33, tout: drawTout33 })[dfx33.kind](c, dfx33, u, W, H); } catch (e) { console.error(e); }
    c.restore();
};

/* ---------- người đứng ngoài: dấu hiệu tại chỗ lãnh địa mở / đóng ---------- */
function domMark33(o, x, y, type, open) { W30.push({ kind: 'domMark33', owner: o.id, x, y, type, open, t: 1.4, T: 1.4 }); }
const _khaiDomR33 = khaiDomain31;
khaiDomain31 = function (p) { const x = p && p.x, y = p && p.y, r = _khaiDomR33(p); if (r) domMark33(p, x, y, 'k', true); return r; };
const _endDomR33 = endDom31;
endDom31 = function (D, why) { const o = pOf30(D.owner); const r = _endDomR33(D, why); if (o) domMark33(o, o.x, o.y, 'k', false); return r; };
const _tcDomR33 = tcDomain25;
tcDomain25 = function (p) { const x = p && p.x, y = p && p.y, r = _tcDomR33(p); if (r) domMark33(p, x, y, 't', true); return r; };
const _step30R33 = step30;
step30 = function (f, dt) { if (f && f.kind === 'domMark33') { f.t -= dt; return f.t <= 0; } return _step30R33(f, dt); };
const _drawW2FxR33 = drawW2Fx;
drawW2Fx = function (now) {
    _drawW2FxR33(now);
    const me = localPlayer(), vp = me ? (me.phase26 || 0) : 0; if (vp) return; // chỉ người ngoài thấy
    const c = ctx;
    W30.forEach(f => {
        if (!f || f.kind !== 'domMark33') return; const u = 1 - f.t / f.T;
        c.save(); c.globalCompositeOperation = 'lighter';
        if (f.type === 'k') {
            const R = 40 + ease33(u) * 160; c.strokeStyle = `rgba(224,242,254,${0.8 * (1 - u)})`; c.lineWidth = 3; c.beginPath(); c.ellipse(f.x, f.y, R, R * 0.6, 0, 0, Math.PI * 2); c.stroke();
            const g = c.createLinearGradient(f.x, f.y - 500, f.x, f.y); g.addColorStop(0, 'rgba(224,242,254,0)'); g.addColorStop(1, `rgba(240,249,255,${0.6 * (1 - u)})`); c.fillStyle = g; c.fillRect(f.x - 18 * (1 - u), f.y - 500, 36 * (1 - u), 500);
            for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28, d = ease33(u) * 120; c.globalAlpha = 1 - u; petal33(c, f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * 0.6 - u * 40, 5, a + u * 6, i % 2 ? '#fbcfe8' : '#e0f2fe'); }
        } else {
            const S = 30 + ease33(u) * 140; c.translate(f.x, f.y); c.rotate(u * 2); c.strokeStyle = `rgba(196,181,253,${0.9 * (1 - u)})`; c.lineWidth = 4; c.strokeRect(-S, -S, 2 * S, 2 * S); c.rotate(0.785); c.strokeStyle = `rgba(248,113,113,${0.6 * (1 - u)})`; c.strokeRect(-S * 0.7, -S * 0.7, 1.4 * S, 1.4 * S);
        }
        c.restore();
    });
};
