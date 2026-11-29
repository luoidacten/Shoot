/** ==================== rework29: RAILGUN XUYÊN · BOT THÔNG MINH · GIAO DIỆN HUẤN LUYỆN VIÊN ====================
 * 1) Railgun: mọi phát bắn XUYÊN HẾT người trên đường (hitbox rộng hơn), mỗi người sau +15% ("xâu"),
 *    trúng người sát tường → GHIM TƯỜNG (choáng). Mức 3 làm lại: chùm tia 1.3s bám theo hướng ngắm, không đẩy văng,
 *    hút nhẹ về tâm tia, chỉ tốn 2 viên, cuối chùm nổ xuyên — tổng ~1 mạng nếu giữ tia trúng.
 * 2) Bot: né đạn, đi vòng (strafe), giữ khoảng cách theo vũ khí, ngắm đón theo tốc độ đạn, nạp đầy vũ khí giữ-thả,
 *    rút lui khi máu thấp.
 * 3) Giao diện: chủ đề "Huấn Luyện Viên điều khiển Nhân Bản" (css/ui29.css + nhãn).
 */

/* ============================== 1) RAILGUN ============================== */
Object.assign(WEAPONS.RAILGUN, { desc: 'Bắn XUYÊN mọi kẻ trên đường (mỗi người sau +15%), ghim địch sát tường. Giữ thêm 1s: mức 2 (đứng yên, có giáp, ×1.6). Thêm 1s: mức 3 CHÙM TIA 1.3 giây bám theo hướng ngắm, tốn 2 viên' });

/** Ai đứng trên đoạn thẳng (theo thứ tự gần → xa) */
function railLineR29(p, x1, y1, ang, L, pad) {
    const dx = Math.cos(ang) * L, dy = Math.sin(ang) * L, out = [];
    for (const e of enemiesOf(p)) {
        if (!e || e.hp <= 0 || !isFinite(e.x) || !isFinite(e.y)) continue;
        const t = Math.max(0, Math.min(1, ((e.x - x1) * dx + (e.y - y1) * dy) / (dx * dx + dy * dy)));
        const d = dist(e.x, e.y, x1 + dx * t, y1 + dy * t);
        if (d < (e.radius || 18) + pad) out.push({ e, t, d });
    }
    return out.sort((a, b) => a.t - b.t);
}

fireRail = function (p, mX, mY, wep, ang, mult) {
    if (!isFinite(ang)) ang = p.angle || 0;
    AudioSys.playAt('rail', p.x, p.y); addShake(9); flash('#22d3ee', 0.15);
    const L = chargeRange(wep, p.charge || 1, p), ex = mX + Math.cos(ang) * L, ey = mY + Math.sin(ang) * L;
    beams.push({ x1: mX, y1: mY, x2: ex, y2: ey, life: 0.35, maxLife: 0.35, color: '#22d3ee' });
    beams.push({ x1: mX, y1: mY, x2: ex, y2: ey, life: 0.18, maxLife: 0.18, color: '#ffffff' });
    p.kx -= Math.cos(ang) * 300; p.ky -= Math.sin(ang) * 300;
    obstacles.slice().forEach(o => { if (segRect(mX, mY, ex, ey, o) >= 0) damageObstacle(o, 60, p); });
    const hits = railLineR29(p, mX, mY, ang, L, 16);
    hits.forEach((h, k) => {
        const e = h.e; p.stats.hits++;
        let d = wep.damage * mult * (1 + 0.15 * k);
        // ghim tường: phía sau địch (theo hướng bắn) có vật cản sát
        const bx = e.x + Math.cos(ang) * ((e.radius || 18) + 26), by = e.y + Math.sin(ang) * ((e.radius || 18) + 26);
        const pinned = pointInObstacle(bx, by, 0);
        if (pinned) { d *= 1.2; e.stun = Math.max(e.stun || 0, 0.6); floatText(e.x, e.y - 40, 'GHIM TƯỜNG!', '#67e8f9', 14); ring(bx, by, 6, 34, '#67e8f9'); }
        dealDamage(e, d, p.id, { angle: ang, knock: pinned ? 0 : wep.knock });
        spark(e.x, e.y, '#ffffff', 5, 280, 0.35, 2.5); spark(e.x, e.y, '#67e8f9', 7, 220, 0.4, 2.5);
        ring(e.x, e.y, 10, 30 + 6 * k, '#22d3ee');
    });
    if (hits.length >= 2) { floatText(hits[hits.length - 1].e.x, hits[hits.length - 1].e.y - 56, `XUYÊN ×${hits.length}`, '#a5f3fc', 17); hitStop(0.1); addShake(6); }
    else if (hits.length) hitStop(0.08);
    for (let i = 0; i < 20; i++) { const t = Math.random(); spark(mX + (ex - mX) * t * 0.5, mY + (ey - mY) * t * 0.5, '#67e8f9', 1, 80, 0.4, 2); }
};

const _railSuperR29 = railSuper;
railSuper = function (p, w, ang) {
    if (p.railLv >= 3) {
        p.cooldown = w.fireRate; p.ghostT = 0; p.angle = ang; p.lastFireT = world.time; p.stats.shots++;
        onAttack(p);
        p.railBurst = { t: 1.3, T: 1.3, ang, tick: 0, mult: attackMult(p, w), v29: true, hit: new Set() };
        if (!world.infiniteAmmo) { w.mag = 0; w.reserve = Math.max(0, (w.reserve || 0) - 1); }
        floatText(p.x, p.y - 34, 'CHÙM TIA RAILGUN!!', '#22d3ee', 20); flash('#22d3ee', 0.25); addShake(12);
        AudioSys.playAt('rail', p.x, p.y, 0.7);
        return;
    }
    return _railSuperR29(p, w, ang);
};

const _updateRailR29 = updateRail;
updateRail = function (p, dt) {
    const B = p.railBurst;
    if (!B || !B.v29) return _updateRailR29(p, dt);
    const w = getCurrentWeapon(p);
    // bám theo hướng ngắm (p.angle đã được updatePlayer xoay theo cần/chuột) — tốc độ xoay giới hạn
    const want = isFinite(p.angle) ? p.angle : B.ang;
    B.ang += Math.max(-1.5 * dt, Math.min(1.5 * dt, angleDiff(want, B.ang)));
    p.angle = B.ang; p.railLv = 3; p.st.root = Math.max(p.st.root || 0, 0.1);
    B.t -= dt; B.tick -= dt;
    const m = muzzle(p, w.id === 'RAILGUN' ? w : WEAPONS.RAILGUN, B.ang), L = chargeRange(WEAPONS.RAILGUN, 1) * 1.1;
    const k01 = Math.max(0, B.t / B.T), half = 22 + 22 * k01;
    const ex = m.x + Math.cos(B.ang) * L, ey = m.y + Math.sin(B.ang) * L, nx = -Math.sin(B.ang), ny = Math.cos(B.ang);
    if (B.tick <= 0) {
        B.tick = 0.08;
        [-1, -0.5, 0, 0.5, 1].forEach(k => beams.push({ x1: m.x + nx * half * k * 0.6, y1: m.y + ny * half * k * 0.6, x2: ex + nx * half * k * 0.6, y2: ey + ny * half * k * 0.6, life: 0.12, maxLife: 0.12, color: k ? '#22d3ee' : '#ffffff' }));
        for (const h of railLineR29(p, m.x, m.y, B.ang, L, half)) {
            const e = h.e; B.hit.add(e.id);
            dealDamage(e, 48 * B.mult, p.id, { angle: B.ang, knock: 0, noCharge: true });
            if (e.st) e.st.slow = Math.max(e.st.slow || 0, 0.3);
            spark(e.x, e.y, '#a5f3fc', 3, 200, 0.3, 2);
        }
        obstacles.slice().forEach(o => { if (segRect(m.x, m.y, ex, ey, o) >= 0) damageObstacle(o, 30, p); });
        addShake(3);
    }
    // hút nhẹ về tâm tia (xâu lại thành một hàng)
    for (const h of railLineR29(p, m.x, m.y, B.ang, L, half + 30)) {
        const e = h.e, px = m.x + Math.cos(B.ang) * L * h.t, py = m.y + Math.sin(B.ang) * L * h.t;
        const sx = px - e.x, sy = py - e.y, sd = Math.hypot(sx, sy);
        if (sd > 2 && !e.travel) { const s = Math.min(sd, 90 * dt); const nx2 = e.x + sx / sd * s, ny2 = e.y + sy / sd * s; if (isFinite(nx2) && isFinite(ny2) && !pointInObstacle(nx2, ny2, (e.radius || 18) * 0.6)) { e.x = nx2; e.y = ny2; } }
    }
    if (B.t <= 0) {
        // nổ xuyên cuối chùm: mọi người từng trúng mà còn trên đường tia
        for (const h of railLineR29(p, m.x, m.y, B.ang, L, half + 20)) {
            if (!B.hit.has(h.e.id)) continue;
            dealDamage(h.e, 90 * B.mult, p.id, { angle: B.ang, knock: 260 });
            ring(h.e.x, h.e.y, 8, 44, '#ffffff'); ring(h.e.x, h.e.y, 14, 76, '#22d3ee', 0.5);
        }
        beams.push({ x1: m.x, y1: m.y, x2: ex, y2: ey, life: 0.4, maxLife: 0.4, color: '#ffffff' });
        flash('#a5f3fc', 0.2); addShake(10); AudioSys.playAt('rail', p.x, p.y, 0.5);
        p.railBurst = null; p.railT = 0; p.railLv = 1;
        if (!world.infiniteAmmo && (w.mag || 0) <= 0 && (w.reserve || 0) <= 0) p.autoThrowT = 0.6;
    }
};

/* ============================== 2) BOT THÔNG MINH HƠN ============================== */
// hệ số theo độ khó (0 dễ · 1 thường · 2 khó)
const BOT29 = { dodge: [0.2, 0.55, 0.85], dash: [0, 0.25, 0.5], lead: [0.25, 0.7, 1], strafe: [0.35, 0.7, 1] };
const botDiff29 = () => Math.max(0, Math.min(2, settings.diff === undefined ? 1 : settings.diff));
const seenBul29 = new WeakMap(); // đạn → bot đã quyết định né hay không (mỗi bot 1 lần)
/** Đạn địch sắp trúng: trả về {nx, ny} hướng né (vuông góc đường đạn, về phía xa đường) hoặc null */
function botThreat29(p, L) {
    let best = null, bestT = 9;
    for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i]; if (!b || b.owner === p.id || b.dead) continue;
        if (typeof sameTeamId === 'function' && sameTeamId(b.owner, p.id)) continue;
        if ((b.phase26 || 0) !== (p.phase26 || 0)) continue;
        const v = (b.speed || 20) * 60, vx = Math.cos(b.angle) * v, vy = Math.sin(b.angle) * v;
        const rx = p.x - b.x, ry = p.y - b.y, t = (rx * vx + ry * vy) / (v * v);
        if (t <= 0 || t > 0.55) continue;
        const cx = b.x + vx * t - p.x, cy = b.y + vy * t - p.y, miss = Math.hypot(cx, cy);
        if (miss > (p.radius || 18) + 16) continue;
        let m = seenBul29.get(b); if (!m) seenBul29.set(b, m = {});
        if (m[p.id] === undefined) m[p.id] = Math.random() < BOT29.dodge[L];
        if (!m[p.id] || t >= bestT) continue;
        // né về phía đạn sẽ trượt (cùng phía với điểm lệch), nếu trúng thẳng thì chọn ngẫu nhiên theo id
        let nx = -Math.sin(b.angle), ny = Math.cos(b.angle);
        const side = miss > 1 ? -(cx * nx + cy * ny) : ((p.id % 2) ? 1 : -1);
        if (side < 0) { nx = -nx; ny = -ny; }
        bestT = t; best = { nx, ny, t };
    }
    return best;
}
const _botThinkR29 = botThink;
botThink = function (p, dt) {
    const out = _botThinkR29(p, dt);
    try {
        if (!out || window.BOT29_OFF || p.noBot29 || gameState !== 'PLAYING' || p.hp <= 0 || !p.brain) return out;
        const B = p.brain, L = botDiff29(), now = world.time, w = getCurrentWeapon(p);
        const e = players.find(q => q.id === B.targetId && q.hp > 0 && isFinite(q.x) && isFinite(q.y));
        const vis = !!(e && typeof targetable === 'function' && targetable(p, e)), d = e ? dist(p.x, p.y, e.x, e.y) : 1e9;
        const busy = p.travel || p.air > 0 || p.railBurst;
        // a) NÉ ĐẠN: chạy vuông góc, bot khó còn lướt
        const th = !busy && botThreat29(p, L);
        if (th) {
            B.dodge29 = { nx: th.nx, ny: th.ny, until: now + 0.28 };
            if (th.t < 0.3 && (B.dashCd29 || 0) < now && Math.random() < BOT29.dash[L]) { out.c = true; B.dashCd29 = now + 2.2; }
        }
        if (B.dodge29 && B.dodge29.until > now) { out.move = { x: B.dodge29.nx, y: B.dodge29.ny }; return out; }
        // b) ĐI VÒNG khi đấu súng (khó bị ngắm), đổi chiều theo nhịp ngẫu nhiên
        if (vis && !busy && w.type === 'GUN' && d < (w.range || 600) * 0.95 && B.intent !== 'evade' && B.intent !== 'heal') {
            if (!B.str29 || B.str29.until < now) B.str29 = { dir: Math.random() < 0.5 ? -1 : 1, until: now + rr(0.5, 1.3) };
            const a = Math.atan2(e.y - p.y, e.x - p.x), px = -Math.sin(a) * B.str29.dir, py = Math.cos(a) * B.str29.dir;
            // giữ khoảng cách hợp vũ khí
            const want = w.id === 'SHOTGUN' || w.id === 'UZI' ? 190 : (w.id === 'SNIPER' || w.id === 'RAILGUN' || w.id === 'BOW') ? 620 : Math.min(420, (w.range || 600) * 0.55);
            const rad = d > want * 1.25 ? 1 : d < want * 0.7 ? -1 : 0;
            const k = BOT29.strafe[L];
            let mx = out.move.x * (1 - k) + (px * 0.85 + Math.cos(a) * rad * 0.6) * k, my = out.move.y * (1 - k) + (py * 0.85 + Math.sin(a) * rad * 0.6) * k;
            if (pointInObstacle(p.x + mx * 40, p.y + my * 40, p.radius || 18)) { B.str29.dir *= -1; mx = out.move.x; my = out.move.y; }
            const n = Math.hypot(mx, my); if (n > 0.05) out.move = { x: mx / n, y: my / n };
        }
        // c) NGẮM ĐÓN theo tốc độ đạn (đạn thật, không phải hitscan)
        if (vis && out.aim && w.type === 'GUN' && !w.hitscan && (w.speed || 0) > 0 && (e.vx || e.vy)) {
            const v = w.speed * 60, T = Math.min(0.9, d / v);
            const g0 = Math.atan2(e.y - p.y, e.x - p.x), g1 = Math.atan2(e.y + (e.vy || 0) * T - p.y, e.x + (e.vx || 0) * T - p.x);
            const A = Math.atan2(out.aim.y, out.aim.x) + angleDiff(g1, g0) * BOT29.lead[L] * 0.85;
            out.aim = { x: Math.cos(A), y: Math.sin(A) };
        }
        // d) VŨ KHÍ GIỮ-THẢ: giữ đủ lực rồi mới thả (Railgun xa → lên mức 2)
        if (vis && w.mode === 'charge' && w.type === 'GUN' && w.mag > 0 && !w.reloading) {
            const hurtRecent = now - (B.hurtT || -9) < 1.2;
            const goal = w.id === 'RAILGUN' ? (d > 420 && !hurtRecent && L >= 1 ? 2.05 : 1) : w.id === 'SNIPER' ? (d > 500 ? 1 : 0.6) : 0.9;
            const ch = w.id === 'RAILGUN' && goal > 1 ? 1 + (p.railT || 0) : (p.charge || 0);
            const aimOk = out.aim && Math.abs(angleDiff(Math.atan2(out.aim.y, out.aim.x), Math.atan2(e.y - p.y, e.x - p.x))) < 0.3;
            out.a = ch < goal || !aimOk ? true : false;
            if (hurtRecent && d < 220 && ch >= 0.6) out.a = false; // bị áp sát: thả sớm
        }
        // e) MÁU THẤP: rút xa khỏi địch nếu không phải cận chiến đang thắng thế
        if (vis && p.hp < p.maxHp * 0.25 && e.hp > p.hp * 1.4 && !busy && d < 420) {
            const a = Math.atan2(p.y - e.y, p.x - e.x) + Math.sin(now * 2 + p.id) * 0.6;
            out.move = { x: Math.cos(a), y: Math.sin(a) };
        }
    } catch (err) { console.warn('bot29', err); }
    return out;
};

/* ============================== 3) GIAO DIỆN: HUẤN LUYỆN VIÊN & NHÂN BẢN ============================== */
const UI29 = { ink: '#0b0c0f', ink2: '#121419', bone: '#efe7d6', bone2: '#b9b2a3', sig: '#ff5a2e', sig2: '#ffb347', cold: '#7fd1c7', mono: 'ui-monospace, Menlo, Consolas, monospace' };
const CLONE_TAG29 = 'NB-01'; // mã nhân bản của người chơi (bạn là Huấn Luyện Viên điều khiển nó)
/** đa giác cắt góc */
function cutPath29(c, x, y, w, h, k) { c.beginPath(); c.moveTo(x + k, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h - k); c.lineTo(x + w - k, y + h); c.lineTo(x, y + h); c.lineTo(x, y + k); c.closePath(); }
function octPath29(c, r) { c.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); }

/* ---- khung người chơi (góc trên trái) ---- */
drawMyPanel = function (p, x, y, now) {
    const w = Math.min(300, Math.max(220, SCREEN_W * 0.3)), h = 58, c = ctx;
    c.save(); c.translate(x, y);
    cutPath29(c, 0, 0, w, h, 12); c.fillStyle = 'rgba(11,12,15,0.86)'; c.fill(); c.strokeStyle = 'rgba(239,231,214,0.16)'; c.lineWidth = 1; c.stroke();
    // dải màu người chơi + mã nhân bản
    c.fillStyle = p.color; c.fillRect(0, 12, 4, h - 12);
    const tag = p.id === localId() && settings.mode !== 'pvp' ? CLONE_TAG29 : (p.label || 'P' + p.id).slice(0, 6);
    c.fillStyle = UI29.bone; c.font = `700 10px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText(tag, 12, 13);
    c.fillStyle = UI29.bone2; c.font = `600 8px ${FONT}`; c.fillText(p.id === localId() ? 'NHÂN BẢN · HLV ĐIỀU KHIỂN' : 'NHÂN BẢN', 12 + c.measureText(tag).width * 1.25 + 8, 13);
    // điểm thắng: ô vuông
    for (let i = 0; i < settings.maxWins; i++) { c.fillStyle = i < p.score ? UI29.sig2 : 'rgba(239,231,214,0.14)'; c.fillRect(w - 14 - (settings.maxWins - 1 - i) * 10, 9, 7, 7); }
    // máu: thanh phẳng chia đoạn
    const bx = 12, by = 22, bw = w - 24, bh = 13, hpk = Math.max(0, p.hp) / p.maxHp;
    c.fillStyle = 'rgba(239,231,214,0.07)'; c.fillRect(bx, by, bw, bh);
    c.fillStyle = 'rgba(239,231,214,0.35)'; c.fillRect(bx, by, Math.max(0, bw * Math.min(1, (p.ghostHp || 0) / p.maxHp)), bh);
    const low = hpk <= 0.3, col = low ? (Math.sin(now * 8) > 0 ? UI29.sig : '#c2410c') : UI29.bone;
    if (hpk > 0) { c.fillStyle = col; c.fillRect(bx, by, Math.max(3, bw * hpk), bh); }
    c.fillStyle = 'rgba(11,12,15,0.55)'; for (let v = 100; v < p.maxHp; v += 100) c.fillRect(bx + bw * v / p.maxHp - 1, by, 2, bh);
    c.font = `700 10px ${UI29.mono}`; c.textAlign = 'right'; c.fillStyle = hpk > 0.55 ? UI29.ink : UI29.bone;
    c.fillText(`${Math.ceil(Math.max(0, p.hp))}/${p.maxHp}`, bx + bw - 4, by + bh / 2 + 1);
    // giáp + siêu đòn
    if (p.armor > 0) { c.fillStyle = UI29.cold; c.fillRect(bx, by + bh + 2, bw * Math.min(1, p.armor / Math.max(150, p.maxArmor || 0)), 3); }
    if (p.aimshot) { c.fillStyle = 'rgba(239,231,214,0.1)'; c.fillRect(bx, by + bh + 6, bw, 2); c.fillStyle = UI29.sig2; c.fillRect(bx, by + bh + 6, bw * Math.min(1, (p.superCharge || 0) / (p.superNeed || 5)), 2); }
    // kỹ năng (máy tính) + vũ khí + nội tại
    let tx = bx; const iy = 48;
    c.textAlign = 'left'; c.font = `12px ${FONT}`; c.fillStyle = '#fff';
    const pasIds = (p.build || []).filter(id => CARDS[id] && CARDS[id].kind === 'P');
    if (!isTouch) {
        (p.skills || []).forEach(s => {
            const cd = CARDS[s.id]; if (!cd) return;
            if (hasIcon(s.id)) drawGIcon(c, s.id, tx + 8, iy, 17, s.cd > 0 ? 0.4 : 1); else { c.globalAlpha = s.cd > 0 ? 0.4 : 1; c.fillText(cd.icon, tx, iy + 4); c.globalAlpha = 1; }
            if (s.cd > 0) { c.font = `700 9px ${UI29.mono}`; c.fillStyle = UI29.sig2; c.fillText(Math.ceil(s.cd), tx + 12, iy + 6); c.font = `12px ${FONT}`; c.fillStyle = '#fff'; }
            tx += 22;
        });
        const cw = getCurrentWeapon(p);
        c.font = `700 10px ${UI29.mono}`; c.fillStyle = UI29.bone; c.textAlign = 'right'; c.fillText(`${cw.icon || '✊'} ${ammoText(cw)}`, w - 10, iy + 1); c.textAlign = 'left'; c.font = `12px ${FONT}`;
    }
    pasIds.filter(id => hasIcon(id)).slice(0, 7).forEach(id => { drawGIcon(c, id, tx + 8, iy, 16, 0.9); tx += 18; });
    const pas = pasIds.filter(id => !hasIcon(id)).map(id => CARDS[id].icon).join('');
    c.fillText(pas + ((p.combos || []).length ? '  ⚡' + p.combos.length : ''), tx, iy + 4);
    c.restore();
};

/* ---- nút cảm ứng: khối bát giác phẳng, viền ngà, vạch nhấn màu ---- */
function lqButton29(b, pressed, icon, sub, cd, accent) {
    const c = ctx; c.save(); c.translate(b.x, b.y);
    const r = b.r * (pressed ? 0.93 : 1);
    octPath29(c, r); c.fillStyle = pressed ? 'rgba(255,90,46,0.34)' : 'rgba(11,12,15,0.62)'; c.fill();
    c.lineWidth = pressed ? 2.5 : 1.5; c.strokeStyle = pressed ? UI29.sig : 'rgba(239,231,214,0.42)'; c.stroke();
    // vạch nhấn màu ở cạnh trên
    c.strokeStyle = accent || UI29.sig; c.lineWidth = 3; c.beginPath(); c.moveTo(-r * 0.36, -r * 0.92); c.lineTo(r * 0.36, -r * 0.92); c.stroke();
    if (cd > 0) { c.save(); octPath29(c, r); c.clip(); c.fillStyle = 'rgba(0,0,0,0.6)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * 1.2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, cd)); c.fill(); c.restore(); }
    const isIc = typeof icon === 'string' && icon.startsWith('#ic:');
    const iy = sub !== '' && !(cd > 0) ? -r * 0.12 : 0;
    if (isIc && typeof drawGIcon === 'function') drawGIcon(c, icon.slice(4), 0, iy, r * 1.45, cd > 0 ? 0.5 : 1);
    else if (icon) { c.globalAlpha = cd > 0 ? 0.5 : 1; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${Math.round(r * 0.74)}px ${FONT}`; c.fillText(icon, 0, iy + 2); c.globalAlpha = 1; }
    if (sub !== '') {
        c.textAlign = 'center'; c.textBaseline = 'middle';
        if (cd > 0) { c.font = `700 ${Math.round(r * 0.5)}px ${UI29.mono}`; c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,0.85)'; c.strokeText(sub, 0, 2); c.fillStyle = UI29.sig2; c.fillText(sub, 0, 2); }
        else { c.font = `700 ${Math.round(r * 0.26)}px ${FONT}`; c.fillStyle = UI29.bone; c.fillText(sub, 0, r * 0.58); }
    }
    c.restore();
}

/* ---- chữ theo chủ đề + giao diện chọn thẻ ---- */
const PICK_LABEL29 = [[/CHỌN 1 LỢI THẾ/g, 'CÀI LỢI THẾ GỐC'], [/CHỌN PHÉP BỔ TRỢ/g, 'NẠP PHÉP BỔ TRỢ'], [/CHỌN NÂNG CẤP/g, 'NÂNG CẤP NHÂN BẢN'], [/CHỌN LỢI THẾ ĐẦU TRẬN/g, 'CÀI LỢI THẾ GỐC']];
function themeTitle29(el) {
    if (!el || el.dataset.t29 === el.innerHTML) return;
    let h = el.innerHTML;
    h = h.replace(/>BẠN</, `>${CLONE_TAG29}<`);
    PICK_LABEL29.forEach(([a, b]) => { h = h.replace(a, b); });
    el.innerHTML = h; el.dataset.t29 = h;
}
function themePick29() {
    document.querySelectorAll('#augment-screen .aug-title').forEach(themeTitle29);
    document.querySelectorAll('#augment-screen .pick-go').forEach(b => { if (b.dataset.t29) return; b.dataset.t29 = 1; b.innerHTML = `<span>NẠP VÀO ${CLONE_TAG29}</span><b>${b.textContent.replace(/^✔\s*CHỌN\s*/, '')}</b>`; });
    document.querySelectorAll('#augment-screen .waiting-text').forEach(t => { if (!t.dataset.t29) { t.dataset.t29 = 1; t.textContent = '■ ĐÃ NẠP · CHỜ CÁC HUẤN LUYỆN VIÊN KHÁC…'; } });
    // đánh số + xuất hiện lần lượt
    document.querySelectorAll('#augment-screen .aug-key').forEach(k => { const t = k.textContent.trim(); if (/^\d$/.test(t)) k.textContent = t === '0' ? '10' : '0' + t; });
    document.querySelectorAll('#augment-screen .aug-cards').forEach(box => box.querySelectorAll(':scope > .aug-card, .pick-tile').forEach((c, i) => c.style.setProperty('--i', i)));
}
const _renderPickR29 = renderPickCards;
const EXCL_IDS29 = new Set(['seven', 'commander', 'grandCmd', 'khaiCard', 'chaosCard', 'ninjaCard']);
/** Thẻ độc quyền: khung riêng + tách sang cuối, có vạch ngăn "THẺ ĐỘC QUYỀN" */
function markExcl29(side, ids) {
    const box = document.getElementById(`p${side}-cards`); if (!box) return;
    const host = box.querySelector('.pick-tiles') || box;
    const cards = [...host.querySelectorAll(':scope > .aug-card')];
    let any = false;
    cards.forEach((c, i) => { c.dataset.i29 = i; if (EXCL_IDS29.has(ids[i])) { c.classList.add('excl29'); any = true; } });
    host.querySelectorAll(':scope > .excl29-sep').forEach(x => x.remove());
    if (!any) return;
    const sep = document.createElement('div'); sep.className = 'excl29-sep'; sep.innerHTML = '<span>THẺ ĐỘC QUYỀN</span><i>xoá lợi thế cũ · chỉ chọn 1 lần</i>';
    host.appendChild(sep);
    cards.filter(c => c.classList.contains('excl29')).forEach(c => { if (!c.querySelector('.excl29-tag')) { const t = document.createElement('span'); t.className = 'excl29-tag'; t.textContent = '★ ĐỘC QUYỀN'; c.appendChild(t); } host.appendChild(c); });
}
renderPickCards = function (side, pid, ids, kind, ...rest) {
    const r = _renderPickR29(side, pid, ids, kind, ...rest);
    try { if (kind === 'build' && side) markExcl29(side, ids || []); themePick29(); } catch (e) { console.warn(e); }
    return r;
};

window.addEventListener('load', () => {
    lqButton = lqButton29; // thay cả lớp icons.js (đã xử lý '#ic:')
    try {
        // menu: bạn là Huấn Luyện Viên
        const k = document.querySelector('.m28-kicker'); if (k) k.innerHTML = '<b>HUẤN LUYỆN VIÊN</b>PROJECT CLONE · TOP-DOWN ARENA';
        const hero = document.querySelector('.m28-hero .m28-stats');
        if (hero && !document.querySelector('.m29-brief')) { const d = document.createElement('p'); d.className = 'm29-brief'; d.innerHTML = `Bạn là <b>Huấn Luyện Viên</b>. Mỗi trận bạn điều khiển <b>một Nhân Bản (${CLONE_TAG29})</b> — cài lợi thế, nạp phép, nâng cấp nó qua từng hiệp và đưa nó sống sót tới cuối.`; hero.parentNode.insertBefore(d, hero.nextSibling); }
        const sb = document.getElementById('sandbox-btn'); if (sb) { const sm = sb.querySelector('small'); sb.firstChild.textContent = 'PHÒNG HUẤN LUYỆN'; if (sm) sm.textContent = 'SANDBOX'; }
        const st = document.getElementById('start-btn'); if (st && !st.dataset.t29) { st.dataset.t29 = 1; st.textContent = 'XUẤT KÍCH'; }
        const aug = document.getElementById('augment-screen');
        if (aug && !aug.querySelector('.ui29-head')) { const hd = document.createElement('div'); hd.className = 'ui29-head'; hd.innerHTML = `<span class="ui29-dot"></span><b>TRẠM HUẤN LUYỆN</b><i>NHÂN BẢN ${CLONE_TAG29} · ĐANG CÀI ĐẶT</i>`; aug.insertBefore(hd, aug.firstChild); }
        new window.MutationObserver(() => { try { themePick29(); } catch (e) { /* bỏ qua */ } }).observe(document.getElementById('augment-screen'), { childList: true, subtree: true });
    } catch (e) { console.warn('ui29', e); }
});
// tên trên đầu / bảng hạ gục: Nhân Bản của bạn
const _createPlayerR29 = createPlayer;
createPlayer = function (id, kind) { const p = _createPlayerR29(id, kind); if (p && p.label === 'BẠN') p.label = CLONE_TAG29; return p; };
// sau khi dời thẻ độc quyền, đánh dấu "đã chọn" theo chỉ số gốc (data-i29) chứ không theo thứ tự DOM
const _pickAugR29 = pickAugmentByIndex;
pickAugmentByIndex = function (pid, idx, fromRemote) {
    const before = augState.picked && augState.picked[pid];
    const r = _pickAugR29(pid, idx, fromRemote);
    try {
        const side = pickSide(pid), box = side && document.getElementById(`p${side}-cards`);
        if (!before && augState.picked && augState.picked[pid] && box) box.querySelectorAll('.aug-card[data-i29]').forEach(c => { const me = +c.dataset.i29 === idx; c.classList.toggle('selected', me); c.classList.toggle('disabled', !me); });
    } catch (e) { console.warn(e); }
    return r;
};
