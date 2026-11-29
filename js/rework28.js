/** ==================== REWORK 28 ====================
 *  1) LÃNH ĐỊA = ĐẤU TRƯỜNG RIÊNG: người trong Lãnh Địa (pha ≠ 0) không va chạm / không thấy tường, nhà, bụi cỏ của bản đồ thật;
 *     chỉ còn các khối chướng ngại LẬP THỂ (và khối vũ khí) của Tổng Chỉ Huy đi theo; nền đấu trường riêng, ngoài viền là hư không.
 *     Cách làm: ngữ cảnh pha PH28 (đặt khi cập nhật từng người chơi / từng pha đạn / vật thể của chủ đang ở pha khác),
 *     bọc pointInObstacle · resolveCircle · lineOfSight · inBush; vật cản / bụi cỏ mang pha 0 (bản đồ thật).
 *  2) Giao diện: menu mới, HUD đồng bộ, sửa lỗi UI (xem phần dưới).
 *  3) Đồ hoạ trong trận: ánh sáng, bóng, hậu kỳ nhẹ.
 */
let PH28 = 0, PHON28 = false;
const ph28 = q => (q && q.phase26) || 0;
const inPh28 = (ph, fn) => { const sv = PH28; PH28 = ph; try { return fn(); } finally { PH28 = sv; } };
const obsOk28 = o => ((o && o.phase26) || 0) === PH28;

/* ======================================================================================
 *  1) LÃNH ĐỊA = ĐẤU TRƯỜNG RIÊNG
 * ====================================================================================== */
const _pointInObstacleR28 = pointInObstacle;
pointInObstacle = function (x, y, pad = 0) {
    if (!PHON28) return _pointInObstacleR28(x, y, pad);
    for (const o of obstacles) if (obsOk28(o) && x > o.x - pad && x < o.x + o.w + pad && y > o.y - pad && y < o.y + o.h + pad) return o;
    return null;
};
const _obsPush28 = obstacles.push.bind(obstacles);
obstacles.push = function (...a) { if (PHON28 && PH28) a.forEach(o => { if (o && o.phase26 === undefined) o.phase26 = PH28; }); return _obsPush28(...a); }; // vật cản tạo trong Lãnh Địa thuộc Lãnh Địa
function withObs28(fn) { // tạm chỉ để lại vật cản đúng pha
    if (!PHON28) return fn();
    const all = obstacles.slice(); obstacles.length = 0; all.forEach(o => { if (obsOk28(o)) _obsPush28(o); });
    try { return fn(); } finally { obstacles.length = 0; all.forEach(o => _obsPush28(o)); }
}
const _resolveCircleR28 = resolveCircle;
resolveCircle = function (ent, r) { return withObs28(() => _resolveCircleR28(ent, r)); };
const _lineOfSightR28 = lineOfSight;
lineOfSight = function (x1, y1, x2, y2) { if (!PHON28) return _lineOfSightR28(x1, y1, x2, y2); return withObs28(() => _lineOfSightR28(x1, y1, x2, y2)); };
window.addEventListener('load', () => { // battleground.js (nạp sau) ghi đè inBush → bọc lúc load
    const _inBushR28 = inBush;
    inBush = function (x, y) { if (PHON28 && PH28 !== 0) return null; return _inBushR28(x, y); };
});
// ngữ cảnh pha: từng người chơi, từng pha đạn, vật thể theo pha của chủ
const _updatePlayerR28 = updatePlayer;
updatePlayer = function (p, dt) { if (!PHON28) return _updatePlayerR28(p, dt); return inPh28(ph28(p), () => _updatePlayerR28(p, dt)); };
const _updateBulletsR28 = updateBullets;
updateBullets = function (dt) { // giống rework26 (mỗi pha cập nhật riêng) nhưng đặt ngữ cảnh pha cho va chạm tường
    if (!PHON28 || typeof _updateBulletsPh26 !== 'function') return _updateBulletsR28(dt);
    const allP = players.slice(), allB = bullets.slice(), groups = new Set(allB.map(b => (b && b.phase26) || 0)), out = [];
    try {
        groups.forEach(g => {
            players.length = 0; allP.forEach(q => { if (ph28(q) === g) players.push(q); });
            bullets.length = 0; allB.forEach(b => { if (b && ((b.phase26 || 0) === g)) bullets.push(b); });
            inPh28(g, () => withObs28(() => _updateBulletsPh26(dt))); bullets.forEach(b => out.push(b));
        });
    } finally { players.length = 0; allP.forEach(q => players.push(q)); bullets.length = 0; out.forEach(b => bullets.push(b)); }
};
const _updateR28 = update;
update = function (dt) {
    PHON28 = players.some(q => q && q.phase26);
    if (!PHON28) for (let i = obstacles.length - 1; i >= 0; i--) { const o = obstacles[i]; if (o && o.phase26) obstacles.splice(i, 1); } // Lãnh Địa đã đóng → dọn vật cản của nó
    return _updateR28(dt);
};
['step21', 'step22', 'step23', 'step24', 'step25', 'step26', 'step27'].forEach(n => {
    const f = window[n]; if (typeof f !== 'function') return;
    window[n] = function (o, dt, now) { if (!PHON28 || !o) return f(o, dt, now); const ow = players.find(q => q.id === o.owner); return inPh28(ph28(ow), () => f(o, dt, now)); };
});

// vẽ: người trong Lãnh Địa chỉ thấy vật cản / bụi cỏ của Lãnh Địa; nền đấu trường riêng, ngoài viền là hư không
const _drawR28 = draw;
draw = function () {
    const me = localPlayer(), vp = me ? ph28(me) : 0, anyPh = players.some(q => q && q.phase26) || obstacles.some(o => o && o.phase26);
    if (!anyPh) return _drawR28();
    const allO = obstacles.slice(), allBu = bushes.slice();
    obstacles.length = 0; allO.forEach(o => { if (((o && o.phase26) || 0) === vp) _obsPush28(o); });
    bushes.length = 0; if (!vp) allBu.forEach(b => bushes.push(b));
    try { return _drawR28(); } finally { obstacles.length = 0; allO.forEach(o => _obsPush28(o)); bushes.length = 0; allBu.forEach(b => bushes.push(b)); }
};
function drawArena28(c, z, now) {
    const h = z.h, x0 = z.x - h, y0 = z.y - h, S = 2 * h, B = 6000;
    c.save();
    // hư không quanh đấu trường
    c.fillStyle = '#07040f'; c.fillRect(z.x - B, z.y - B, 2 * B, B - h); c.fillRect(z.x - B, z.y + h, 2 * B, B - h); c.fillRect(z.x - B, y0, B - h, S); c.fillRect(z.x + h, y0, B - h, S);
    for (let k = 0; k < 90; k++) { const sx = z.x + Math.sin(k * 12.9898) * 1400, sy = z.y + Math.cos(k * 78.233) * 1100; if (Math.abs(sx - z.x) < h + 6 && Math.abs(sy - z.y) < h + 6) continue; c.fillStyle = `rgba(221,214,254,${0.25 + 0.4 * Math.abs(Math.sin(now * 1.3 + k))})`; c.fillRect(sx, sy, 2, 2); }
    // sàn đấu trường: đá tối lát ô lập thể
    const g = c.createRadialGradient(z.x, z.y, 20, z.x, z.y, h * 1.45); g.addColorStop(0, '#2a1a4a'); g.addColorStop(0.7, '#170f2e'); g.addColorStop(1, '#0d0820'); c.fillStyle = g; c.fillRect(x0, y0, S, S);
    const cell = 64; c.strokeStyle = 'rgba(167,139,250,0.10)'; c.lineWidth = 1.5;
    c.beginPath(); for (let x = x0; x <= x0 + S + 0.5; x += cell) { c.moveTo(x, y0); c.lineTo(x, y0 + S); } for (let y = y0; y <= y0 + S + 0.5; y += cell) { c.moveTo(x0, y); c.lineTo(x0 + S, y); } c.stroke();
    for (let ix = 0; ix * cell < S; ix++) for (let iy = 0; iy * cell < S; iy++) { const r = Math.sin(ix * 91.7 + iy * 37.3) * 0.5 + 0.5; if (r > 0.82) { c.fillStyle = `rgba(124,58,237,${0.05 + 0.06 * Math.sin(now * 2 + ix + iy) ** 2})`; c.fillRect(x0 + ix * cell + 2, y0 + iy * cell + 2, cell - 4, cell - 4); } }
    // vòng trung tâm & chữ khắc
    c.strokeStyle = 'rgba(240,171,252,0.25)'; c.lineWidth = 3; c.beginPath(); c.arc(z.x, z.y, Math.min(160, h * 0.4), 0, Math.PI * 2); c.stroke(); c.beginPath(); c.arc(z.x, z.y, 40, 0, Math.PI * 2); c.stroke();
    // tường năng lượng
    c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(248,113,113,${0.55 + Math.sin(now * 4) * 0.2})`; c.lineWidth = 6; c.strokeRect(x0, y0, S, S); c.strokeStyle = 'rgba(254,202,202,0.35)'; c.lineWidth = 16; c.strokeRect(x0 - 8, y0 - 8, S + 16, S + 16);
    c.restore();
}
const _drawFootprintsR28 = drawFootprints;
drawFootprints = function (vx0, vx1, vy0, vy1) {
    const r = _drawFootprintsR28(vx0, vx1, vy0, vy1);
    const me = localPlayer(), vp = me ? ph28(me) : 0;
    if (vp) { const z = W23.find(q => q && q.kind === 'cubeZone' && q.domain && q.domain.ph === vp); if (z) { try { drawArena28(ctx, z, performance.now() / 1000); } catch (e) { console.error(e); } } }
    return r;
};
// online: gửi pha của vật cản (máy khách lọc vật cản khi đang ở Lãnh Địa)
const _buildSnapshotR28 = buildSnapshot;
buildSnapshot = function () { const s = _buildSnapshotR28(); if (obstacles.some(o => o && o.phase26)) s.obph28 = obstacles.map(o => (o && o.phase26) || 0); return s; };
const _applySnapshotR28 = applySnapshot;
applySnapshot = function (s) { const r = _applySnapshotR28(s); try { obstacles.forEach((o, i) => { if (o) o.phase26 = s && s.obph28 ? (s.obph28[i] || 0) : 0; }); } catch (e) { console.error(e); } return r; };

/* ======================================================================================
 *  2) MENU MỚI — dựng lại bố cục bằng CHÍNH các nút cũ (giữ nguyên sự kiện), nền sàn đấu chạy ngầm
 * ====================================================================================== */
const stripEmoji28 = s => s.replace(/^[^A-Za-zÀ-ỹ0-9]+/u, '').trim();
function buildMenu28() {
    const scr = document.getElementById('menu-screen'), card = scr && scr.querySelector('.menu-card'); if (!scr || !card || scr.querySelector('.m28')) return;
    const logo = card.querySelector('.logo'), tag = card.querySelector('.logo-tag'), help = card.querySelector('.help');
    const groups = [...card.querySelectorAll('.opt-group')], start = document.getElementById('start-btn'), sandbox = document.getElementById('sandbox-btn'), bgb = document.getElementById('bg-btn');
    const wrap = document.createElement('div'); wrap.className = 'm28';
    // chỉ số trên tên game: lấy từ dòng cũ "8 NGƯỜI · 66 VŨ KHÍ · ..."
    const stats = (tag ? tag.textContent : '').split('·').map(s => s.trim()).filter(Boolean).map(s => { const m = s.match(/^(\d+)\s+(.*)$/); return m ? `<span><i>${m[1]}</i>${m[2]}</span>` : `<span>${s}</span>`; }).join('');
    wrap.innerHTML = `<section class="m28-hero"><div class="m28-kicker"><b>DỰ ÁN</b>PROJECT CLONE · TOP-DOWN ARENA</div><h1 class="m28-title">NHÂN BẢN</h1><div class="m28-stats">${stats}</div><div class="m28-actions"></div></section>
        <section class="m28-setup"><h3>THIẾT LẬP TRẬN <span>// SETUP</span></h3></section>
        <details class="m28-help"><summary>PHÍM ĐIỀU KHIỂN &amp; CẢM ỨNG</summary></details>`;
    const act = wrap.querySelector('.m28-actions'), setup = wrap.querySelector('.m28-setup'), det = wrap.querySelector('.m28-help');
    if (start) act.appendChild(start);
    const sub = (b, t, s) => { if (!b) return; b.textContent = t; const sm = document.createElement('small'); sm.textContent = s; b.appendChild(sm); b.style.marginTop = ''; b.style.borderColor = ''; act.appendChild(b); };
    sub(sandbox, 'SANDBOX', 'LUYỆN TẬP'); sub(bgb, 'BATTLEGROUND', '20 NGƯỜI');
    groups.forEach(g => { g.querySelectorAll('.seg button').forEach(b => { b.textContent = stripEmoji28(b.textContent); }); setup.appendChild(g); });
    if (help) det.appendChild(help);
    card.style.display = 'none'; if (logo) logo.style.display = 'none';
    const cv = document.createElement('canvas'); cv.id = 'm28-bg'; scr.insertBefore(cv, scr.firstChild);
    scr.appendChild(wrap);
    menuBg28(cv, scr);
}
// nền: sàn đấu nhìn từ trên, vật cản khối, vệt đạn & vòng nổ chạy ngầm (30 khung/giây, dừng khi menu ẩn)
function menuBg28(cv, scr) {
    const c = cv.getContext('2d'); let W = 0, H = 0, last = 0; const tr = [], rings = [], blocks = [];
    const size = () => { const r = window.devicePixelRatio > 1.5 ? 1.5 : 1; W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.max(1, W * r); cv.height = Math.max(1, H * r); c.setTransform(r, 0, 0, r, 0, 0);
        blocks.length = 0; let s = 7; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < 14; i++) blocks.push({ x: rnd() * W, y: rnd() * H, w: 40 + rnd() * 110, h: 30 + rnd() * 90 }); };
    size(); window.addEventListener('resize', size);
    function frame(t) {
        requestAnimationFrame(frame);
        if (scr.classList.contains('hidden') || t - last < 33) return; last = t; const now = t / 1000;
        if (cv.clientWidth !== W || cv.clientHeight !== H) size();
        c.fillStyle = '#0d0e11'; c.fillRect(0, 0, W, H);
        const off = (now * 6) % 64; c.strokeStyle = 'rgba(239,231,214,0.05)'; c.lineWidth = 1; c.beginPath();
        for (let x = -off; x < W; x += 64) { c.moveTo(x, 0); c.lineTo(x, H); } for (let y = -off; y < H; y += 64) { c.moveTo(0, y); c.lineTo(W, y); } c.stroke();
        blocks.forEach(b => { const x = b.x - off, y = b.y - off; c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillRect(x + 8, y + 10, b.w, b.h); c.fillStyle = '#1a1c23'; c.fillRect(x, y, b.w, b.h); c.fillStyle = 'rgba(239,231,214,0.09)'; c.fillRect(x, y, b.w, 3); });
        if (Math.random() < 0.18) { const a = Math.random() * 6.28, x = Math.random() * W, y = Math.random() * H; tr.push({ x, y, a, t: 0, warm: Math.random() < 0.7 }); }
        if (Math.random() < 0.02) rings.push({ x: Math.random() * W, y: Math.random() * H, t: 0 });
        c.globalCompositeOperation = 'lighter';
        for (let i = tr.length - 1; i >= 0; i--) { const q = tr[i]; q.t += 0.033; const d = q.t * 900, x = q.x + Math.cos(q.a) * d, y = q.y + Math.sin(q.a) * d; const L = 60; c.strokeStyle = q.warm ? `rgba(255,140,60,${0.55 * (1 - q.t)})` : `rgba(127,209,199,${0.45 * (1 - q.t)})`; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.cos(q.a) * L, y - Math.sin(q.a) * L); c.stroke(); if (q.t > 0.9) tr.splice(i, 1); }
        for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.t += 0.033; c.strokeStyle = `rgba(255,90,46,${0.5 * (1 - r.t)})`; c.lineWidth = 3; c.beginPath(); c.arc(r.x, r.y, 10 + r.t * 90, 0, Math.PI * 2); c.stroke(); c.fillStyle = `rgba(255,179,71,${0.25 * (1 - r.t) ** 3})`; c.beginPath(); c.arc(r.x, r.y, 30 * (1 - r.t) + 4, 0, Math.PI * 2); c.fill(); if (r.t >= 1) rings.splice(i, 1); }
        c.globalCompositeOperation = 'source-over';
    }
    requestAnimationFrame(frame);
}
if (document.readyState === 'complete') buildMenu28(); else window.addEventListener('load', buildMenu28);

/* ======================================================================================
 *  HUD: màn hẹp (điện thoại dọc) — dải điểm xuống dưới khung máu để không đè nhau
 * ====================================================================================== */
const _drawScoreStripR28 = drawScoreStrip;
drawScoreStrip = function (W, now) { if (W < 600) { ctx.save(); ctx.translate(0, 66); try { return _drawScoreStripR28(W, now); } finally { ctx.restore(); } } return _drawScoreStripR28(W, now); };

/* ======================================================================================
 *  3) ĐỒ HOẠ TRONG TRẬN: ánh sáng quanh người chơi, phân cấp màu, viền tối (vẽ trước HUD)
 * ====================================================================================== */
const _drawHUDR28 = drawHUD;
drawHUD = function (W, H, now) {
    try { if (settings.gfx28 !== 0) postFx28(W, H, now); } catch (e) { console.error(e); }
    return _drawHUDR28(W, H, now);
};
function postFx28(W, H, now) {
    const c = ctx, zoom = camera.zoom || 1, toS = (x, y) => ({ x: W / 2 + (x - camera.x) * zoom, y: H / 2 + (y - camera.y) * zoom });
    c.save();
    // đèn: đạn / vụ nổ / người chơi phát sáng nhẹ (cộng sáng, bán kính theo zoom)
    c.globalCompositeOperation = 'lighter';
    let n = 0;
    for (const b of bullets) { if (!b || n > 60) break; const s = toS(b.x, b.y); if (s.x < -40 || s.y < -40 || s.x > W + 40 || s.y > H + 40) continue; n++; const r = (14 + (b.size || 3) * 3) * zoom, g = c.createRadialGradient(s.x, s.y, 0, s.x, s.y, r); g.addColorStop(0, hexA(typeof b.color === 'string' && b.color[0] === '#' && b.color.length === 7 ? b.color : '#ffd27f', 0.22)); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(s.x - r, s.y - r, 2 * r, 2 * r); }
    players.forEach(p => { if (!p || p.hp <= 0 || !isFinite(p.x) || (p.st && p.st.invis > 0 && p !== localPlayer())) return; const s = toS(p.x, p.y), r = 90 * zoom, g = c.createRadialGradient(s.x, s.y, 0, s.x, s.y, r); g.addColorStop(0, hexA(p.color && p.color.length === 7 ? p.color : '#ffffff', 0.10)); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(s.x - r, s.y - r, 2 * r, 2 * r); });
    // phân cấp màu: vùng sáng ấm, vùng tối lạnh
    c.globalCompositeOperation = 'soft-light'; const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,190,120,0.10)'); gr.addColorStop(1, 'rgba(60,110,160,0.12)'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    // viền tối
    c.globalCompositeOperation = 'source-over'; const v = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.42)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
    c.restore();
}

/* ---------- lưới an toàn: Đa Khí Cụ mang dạng không hợp lệ (gặp ngẫu nhiên khi Kính Hoa sao chép) ---------- */
function cubeFix28(w) { if (w && w.id === 'MULTICUBE' && !CUBE_FORMS[w.form || 0]) { console.warn('MULTICUBE form không hợp lệ', w.form, w.khtn23 ? '(bản sao Kính Hoa)' : ''); w.form = 0; } }
const _skillProfileR28 = skillProfile;
skillProfile = function (p, id) { cubeFix28(p && getCurrentWeapon(p)); return _skillProfileR28(p, id); };
const _upeR28 = updatePartyExtras;
updatePartyExtras = function (dt) { players.forEach(p => { if (p && p.inventory) p.inventory.forEach(cubeFix28); }); return _upeR28(dt); };
