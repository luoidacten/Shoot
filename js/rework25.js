/** ==================== REWORK 25 ====================
 *  1) KÉO: sát thương 18 → 26 + cơ chế VẾT CẮT (mỗi đòn trúng gắn 1 vết, đủ 3 → CẮT ĐỨT: sát thương chuẩn, xén khiên, khoá chiêu ngắn).
 *  2) LẬP THỂ: rời khỏi vùng → vùng tan nhanh gấp 3; có vùng mà đánh khi đứng ngoài → THU KHỐI về trước rồi mới ném tiếp.
 *  3) THẺ ĐỘC QUYỀN TỔNG CHỈ HUY (như Sát Thủ 7 / Chỉ Huy Sư Đoàn): 2 túi Lập Thể cố định (đa hình: Khối/Kiếm + 5 dạng nhặt trong vùng
 *     Khiên · Súng · AR · Sniper · Thiết Bị Chỉ Thị — độ bền dạng hết rất nhanh, Q đổi túi), nội tại CHIẾN TRẬN LẬP THỂ, vùng cấp cao
 *     (rộng ×1.5, lâu ×3, chướng ngại chặn đạn & người trừ chủ), skill phụ 🧊: trong vùng = BẢN ĐỒ Ô (dời ô A→B · kích nổ · khoá chiêu),
 *     ngoài vùng = LÃNH ĐỊA (tia kéo địch vào vùng cô lập, SOLO 1v1, 60 giây hết giờ cả 2 cùng chết, mỗi hiệp 1 lần).
 *  4) Kỹ năng đặc trưng lại: Lưu Thủy (Thủy Độn · Thủy Lao · Thiên Hà Đảo Lưu), Muôn Hình (Hộp Bất Ngờ · Đại Biến Hình),
 *     Lập Thể Bậc Thầy TH1 (Hoán Đổi Không Gian), Kiếm Năng Lượng Siêu Pháo có nạp & vạch cảnh báo.
 */
const W25 = [];
const now25 = () => world.time;
const okXY25 = e => !!e && isFinite(e.x) && isFinite(e.y);
const _pushW25 = W25.push.bind(W25);
W25.push = function (...a) { a.forEach(f => { if (f && typeof SRC19 !== 'undefined' && SRC19.skill > 0) f._skill = true; }); return _pushW25(...a); };

/* ======================================================================================
 *  1) KÉO — VẾT CẮT
 * ====================================================================================== */
WEAPONS.SCISSORS.damage = 26;
WEAPONS.SCISSORS.desc = (WEAPONS.SCISSORS.desc || '') + ' VẾT CẮT: mỗi đòn trúng (cả lưỡi kéo ném) gắn 1 vết; đủ 3 vết → ✂️ CẮT ĐỨT: 40 sát thương chuẩn, xén sạch khiên, khoá kỹ năng 1.5 giây, làm chậm.';
let snipBusy25 = false;
function cutMark25(A, e) {
    const now = now25(); if (!e || e.hp <= 0 || snipBusy25) return;
    const c = e.cut25 && e.cut25.by === A.id && now - e.cut25.t < 4 ? e.cut25 : { by: A.id, n: 0, t: now, cd: 0 };
    if (c.cd > now) { e.cut25 = c; return; }
    c.n++; c.t = now; c.cd = now + 0.12; e.cut25 = c;
    if (c.n >= 3) {
        e.cut25 = null; snipBusy25 = true;
        try {
            trueDamage(e, 40, A.id); e.st.shield = 0; e.st.shieldT = 0; e.st.slow = Math.max(e.st.slow || 0, 1.2);
            (e.skills || []).forEach(s => { if (s) s.cd = Math.max(s.cd, 1.5); }); e.st.silence = Math.max(e.st.silence || 0, 1.5);
        } finally { snipBusy25 = false; }
        W25.push({ kind: 'snip', owner: A.id, x: e.x, y: e.y, t: 0.4, T: 0.4, a: Math.atan2(e.y - A.y, e.x - A.x) });
        floatText(e.x, e.y - 46, '✂️ CẮT ĐỨT!', '#f8fafc', 15); AudioSys.playAt('clang', e.x, e.y, 0.6); hitStop(0.05); addShake(4);
    }
}
const scAtk25 = A => { const w = A && getCurrentWeapon(A); return !!w && w.id === 'SCISSORS'; };
const _dealDamageR25a = dealDamage;
dealDamage = function (target, dmg, attackerId, opts = {}) {
    const h0 = target ? target.hp : 0, r = _dealDamageR25a(target, dmg, attackerId, opts);
    if (target && attackerId !== -1 && attackerId !== undefined && target.hp < h0 && !opts.zone) { const A = players.find(q => q.id === attackerId); if (A && A !== target && scAtk25(A)) cutMark25(A, target); }
    return r;
};
const _trueDamageR25 = trueDamage;
trueDamage = function (target, T, attackerId) {
    const h0 = target ? target.hp : 0, r = _trueDamageR25(target, T, attackerId);
    if (target && attackerId !== -1 && attackerId !== undefined && target.hp < h0) { const A = players.find(q => q.id === attackerId); if (A && A !== target && scAtk25(A)) cutMark25(A, target); }
    return r;
};

/* ======================================================================================
 *  2) LẬP THỂ: rời vùng tan nhanh · đánh ngoài vùng = thu khối
 * ====================================================================================== */
const _step23R25 = step23;
step23 = function (f, dt, now) {
    if (f && f.kind === 'cubeZone' && !f.domain && f.implode === undefined) { const o = players.find(q => q.id === f.owner); if (o && okXY25(o) && !inBox23(f, o.x, o.y)) f.t -= dt * 2; }
    if (f && f.kind === 'cubeZone') tcZoneTick25(f, dt, now);
    return _step23R25(f, dt, now);
};
const _cubeFireR25 = cubeFire23;
cubeFire23 = function (p, w, ang, charge) {
    if (w.tcForm) return tcFormFire25(p, w, ang, charge);
    const z = cubeZone23(p);
    if (z && !z.domain && !inBox23(z, p.x, p.y)) { // THU KHỐI về
        meleeBook(p, w, ang, 14);
        const j = W23.indexOf(z); if (j >= 0) W23.splice(j, 1);
        w.out23 = true; W25.push({ kind: 'cubeBack', owner: p.id, wid: w, x: z.x, y: z.y, t: 2, spin: 0 });
        floatText(p.x, p.y - 40, '🧊 THU KHỐI', '#c4b5fd', 13); AudioSys.playAt('teleport', z.x, z.y, 0.4);
        return;
    }
    return _cubeFireR25(p, w, ang, charge);
};
// Bậc Thầy TH1 (khối, chưa có vùng): HOÁN ĐỔI KHÔNG GIAN — đổi chỗ với kẻ địch gần nhất, choáng
const _cubeMasterR25 = cubeMaster23;
cubeMaster23 = function (p) {
    if (cubeCase23(p) !== 1) return _cubeMasterR25(p);
    const e = enemiesOf(p).filter(q => okXY25(q) && !(q.air > 0) && dist(q.x, q.y, p.x, p.y) < 340 && targetable(p, q)).sort((u, v) => dist(p.x, p.y, u.x, u.y) - dist(p.x, p.y, v.x, v.y))[0];
    if (!e) { const x0 = p.x, y0 = p.y, a = aimDir(p), s = umbFreeSpot(p, p.x + Math.cos(a) * 200, p.y + Math.sin(a) * 200); place23(p, s.x, s.y); W23.push({ kind: 'rift', owner: p.id, x1: x0, y1: y0, x2: p.x, y2: p.y, t: 0.4, T: 0.4 }); floatText(p.x, p.y - 50, '🌀 BƯỚC KHÔNG GIAN', '#c4b5fd', 14); AudioSys.playAt('teleport', p.x, p.y, 0.6); return; }
    const px = p.x, py = p.y, ex = e.x, ey = e.y;
    if (e.travel) { e.travel = null; e.air = 0; e.airH = 0; } e.x = px; e.y = py; e.kx = e.ky = 0; p.x = ex; p.y = ey; if (p.travel) { p.travel = null; p.air = 0; p.airH = 0; }
    W23.push({ kind: 'rift', owner: p.id, x1: px, y1: py, x2: ex, y2: ey, t: 0.5, T: 0.5 });
    stun23(e, 0.7); dealDamage(e, 8, p.id, { knock: 1 }); p.st.invuln = Math.max(p.st.invuln || 0, 0.3);
    ring(px, py, 6, 50, '#c4b5fd', 0.35, 4); ring(ex, ey, 6, 50, '#f0abfc', 0.35, 4);
    floatText(p.x, p.y - 50, '🔀 HOÁN ĐỔI KHÔNG GIAN', '#c4b5fd', 15); AudioSys.playAt('teleport', p.x, p.y, 0.7);
};

/* ======================================================================================
 *  3) THẺ TỔNG CHỈ HUY
 * ====================================================================================== */
defP('grandCmd', '🧊', 'Tổng Chỉ Huy', 'Chỉ xuất hiện ở LẦN CHỌN ĐẦU TIÊN. Cố định 2 túi LẬP THỂ KHÔNG GIAN (không gãy, không ném, không nhặt vũ khí khác) — với bạn Lập Thể là VŨ KHÍ ĐA HÌNH: Khối / Không Gian Kiếm + 5 dạng nhặt trong vùng (🛡 Khiên · 🔫 Súng · 🔁 AR · 🎯 Sniper · 📡 Thiết Bị Chỉ Thị) — độ bền dạng hết rất nhanh, Q đổi túi để đổi liên tục. Nội tại CHIẾN TRẬN LẬP THỂ: trong vùng của mình +15% sát thương, −15% sát thương nhận, hồi máu, kỹ năng hồi nhanh hơn. Vùng CẤP CAO: rộng ×1.5, tồn tại ×3, mọc CHƯỚNG NGẠI chặn đạn & người (trừ bạn), rơi khối vũ khí. Có sẵn BẬC THẦY · TRANG BỊ PHỤ (Tiếp Tế Lập Thể) · KỸ THUẬT CAO. Skill phụ 🧊 (phím 4): TRONG vùng = BẢN ĐỒ Ô (dời ô A→B · kích nổ + choáng · khoá chiêu); NGOÀI vùng = LÃNH ĐỊA: tia kéo 1 địch vào vùng cô lập SOLO 1v1 — 60 giây chưa phân thắng bại thì CẢ HAI cùng chết (mỗi hiệp 1 lần). +100 máu. ⚠ Xoá lợi thế hiện tại, không bao giờ được chọn nâng cấp.', p => { p.moveMult *= 1.03; });
CARDS.grandCmd.masterOnly = true;
ADVANTAGES.tcAdv = { icon: '🧊', name: 'Tổng Chỉ Huy', desc: CARDS.grandCmd.desc, exclusive: true };
const isTC = p => !!p && (p.build || []).includes('grandCmd');
function tcArm(p) {
    if (!isTC(p)) return;
    const ok = (p.inventory || []).length === 2 && p.inventory.every(w => w && w.id === 'SPACECUBE');
    if (!ok) { p.inventory = [_makeWeaponTC25('SPACECUBE', p), _makeWeaponTC25('SPACECUBE', p)]; p.weaponIdx = 0; }
    p.inventory.forEach(w => { w.tc = true; });
}
const _makeWeaponTC25 = makeWeapon;
makeWeapon = function (id, p) { if (isTC(p) && id && id !== 'NONE' && id !== 'SPACECUBE') id = 'SPACECUBE'; const w = _makeWeaponTC25(id, p); if (w && isTC(p) && w.id === 'SPACECUBE') w.tc = true; return w; };
const _wepAllowedTC25 = wepAllowed;
wepAllowed = function (p, w) { if (isTC(p) && w && w.id !== 'SPACECUBE') return false; return _wepAllowedTC25(p, w); };
const _reduceDurTC25 = reduceDurability;
reduceDurability = function (p, wep, amount) { if (isTC(p) && wep && wep.id === 'SPACECUBE') return; return _reduceDurTC25(p, wep, amount); };
const _throwWeaponTC25 = throwWeapon;
throwWeapon = function (p, wep, enemy) { if (isTC(p)) return; return _throwWeaponTC25(p, wep, enemy); };
const _applyBuildTC25 = applyBuild;
applyBuild = function (p) {
    if (isTC(p)) {
        p.build = p.build.filter(id => id === 'grandCmd' || (CARDS[id] && CARDS[id].kind !== 'S'));
        ['meleeTech', 'gunMod', 'hightech'].forEach(c => { if (!p.build.includes(c)) p.build.push(c); });
        if (p.adv !== 'tcAdv') { const old = ADVANTAGES[p.adv]; p.advOld = p.adv; p.adv = 'tcAdv'; p.minimap = false; if (['PLAYING', 'AUG_DONE', 'COUNTDOWN'].includes(gameState) && okXY25(p)) floatText(p.x, p.y - 70, `${old ? old.icon + ' ' + old.name + ' → ' : ''}🧊 Tổng Chỉ Huy`, '#c4b5fd', 13); }
    }
    const r = _applyBuildTC25(p); tcArm(p);
    if (isTC(p) && p.maxHp > 1) { p.maxHp += 100; p.hp = p.maxHp; p.ghostHp = p.maxHp; }
    return r;
};
const _skipsPickTC25 = skipsPick;
skipsPick = function (p) { return isTC(p) || _skipsPickTC25(p); };
const _cardsForPickTC25 = cardsForPick;
cardsForPick = function (p, kind, n) {
    const out = _cardsForPickTC25(p, kind, n);
    if (kind === 'build' && pickCount === 0 && !(p.build || []).length && !out.includes('seven') && !out.includes('commander') && !['polyMaster', 'weaponMaster', 'rangeMaster', 'meleeMaster'].includes(p.adv) && Math.random() < 0.25 && out.length) out[Math.floor(Math.random() * out.length)] = 'grandCmd';
    return out;
};
const _cardClassTC25 = cardClass;
cardClass = function (id, kind, owned) { if (id === 'grandCmd' && kind !== 'stat') return 'skill legend'; return _cardClassTC25(id, kind, owned); };

/* ---------- 5 dạng nhặt trong vùng ---------- */
const TCF25 = {
    shield: { i: '🛡', n: 'Khiên Lập Thể', type: 'MELEE', mode: 'charge', aim: 'arc', R: 80, dur: 10, col: '#93c5fd', t: 'tự chặn đạn phía trước · chạm: húc khiên choáng · giữ thả: dựng TƯỜNG LẬP THỂ' },
    pistol: { i: '🔫', n: 'Súng Lập Thể', type: 'GUN', mode: 'charge', aim: 'line', R: 480, dur: 12, col: '#c4b5fd', t: 'đạn nảy 2 lần · giữ thả: TAM LIÊN PHÁT' },
    ar: { i: '🔁', n: 'AR Lập Thể', type: 'GUN', mode: 'auto', aim: 'line', R: 520, dur: 36, col: '#a78bfa', t: 'liên thanh · cứ 8 viên có 1 viên KHỐI NỔ' },
    sniper: { i: '🎯', n: 'Sniper Lập Thể', type: 'GUN', mode: 'charge', aim: 'line', R: 900, dur: 4, col: '#f0abfc', t: 'xuyên người · giữ thả: đạn NGỤC LẬP THỂ trói' },
    marker: { i: '📡', n: 'Thiết Bị Chỉ Thị', type: 'GUN', mode: 'charge', aim: 'line', R: 520, dur: 3, col: '#f472b6', t: 'chỉ điểm → 3 khối pháo rơi · giữ thả: chỉ điểm MỌI địch trong vùng' }
};
const TCF_IDS25 = Object.keys(TCF25);
function tcSetForm25(p, w, k, mul) {
    const F = TCF25[k]; if (!F || !w) return;
    w.tcForm = { k, dur: Math.round(F.dur * (mul || 1)), max: Math.round(F.dur * (mul || 1)), until: now25() + 14, n: 0 };
    ring(p.x, p.y, 6, 46, F.col, 0.35, 4); spark(p.x, p.y, F.col, 10, 200); AudioSys.playAt('teleport', p.x, p.y, 0.35);
    floatText(p.x, p.y - 46, `🧊 → ${F.i} ${F.n}`, F.col, 13);
}
function tcEndForm25(p, w, why) { if (!w || !w.tcForm) return; w.tcForm = null; p.charge = 0; spark(p.x, p.y, '#c4b5fd', 12, 220); AudioSys.playAt('glass', p.x, p.y, 0.3); if (!p.isBot) floatText(p.x, p.y - 40, why || '🧊 Dạng tan rã → KHỐI', '#c4b5fd', 12); }
function tcSpend25(p, w, n) { if (!w.tcForm) return; w.tcForm.dur -= n; if (w.tcForm.dur <= 0) tcEndForm25(p, w); }
function tcShell25(p, x, y, delay, dmg) { W25.push({ kind: 'tcShell', owner: p.id, x, y, delay, fall: 0.35, dmg, t: delay + 1.2, done: false }); }
function tcFormFire25(p, w, ang, charge) {
    const F = TCF25[w.tcForm.k], k = w.tcForm.k, m = attackMult(p, w), held = charge >= 0.9;
    if (k === 'shield') {
        if (held) { // TƯỜNG LẬP THỂ
            meleeBook(p, w, ang, 26); const x = p.x + Math.cos(ang) * 60, y = p.y + Math.sin(ang) * 60;
            W25.push({ kind: 'tcWall', owner: p.id, x, y, a: ang, L: 110, t: 3.5, T: 3.5 }); AudioSys.playAt('shield_up', x, y, 0.5); floatText(p.x, p.y - 40, '🧱 TƯỜNG LẬP THỂ', F.col, 13); tcSpend25(p, w, 2); return;
        }
        meleeBook(p, w, ang, 24); slide23(p, ang, 70, 0.12, 4);
        W23.push({ kind: 'esBash', owner: p.id, a: ang, t: 0.25, T: 0.25 });
        arcFoes(p, ang, 85, 1.0).forEach(e => { dealDamage(e, 28 * m * mm23(p), p.id, { melee: true, knock: 340, angle: ang }); stun23(e, 0.5); p.stats.hits++; });
        AudioSys.playAt('clang', p.x, p.y, 0.5); tcSpend25(p, w, 1); return;
    }
    if (k === 'pistol') {
        const shot = a => { const m0 = muzzle(p, w, a); spawnBullet(p, m0.x, m0.y, a, { speed: 26, damage: 30 * m, range: 520, bounces: 2, size: 3.4, color: '#c4b5fd', trail: 30, knock: 90 }); AudioSys.playAt('shoot', p.x, p.y, 0.4); p.muzzle = 0.06; };
        if (held) { meleeBook(p, w, ang, 30); [0, 0.09, 0.18].forEach(t => p.shotQueue.push({ t, fn: () => { if (p.hp > 0) shot(p.angle); } })); floatText(p.x, p.y - 40, '🔫 TAM LIÊN PHÁT', F.col, 12); tcSpend25(p, w, 2); return; }
        meleeBook(p, w, ang, 16); shot(ang); tcSpend25(p, w, 1); return;
    }
    if (k === 'ar') {
        meleeBook(p, w, ang, 5); w.tcForm.n++; const m0 = muzzle(p, w, ang), big = w.tcForm.n % 8 === 0;
        spawnBullet(p, m0.x, m0.y, ang + (Math.random() - 0.5) * 0.12, big ? { speed: 20, damage: 22 * m, range: 520, size: 5, color: '#f0abfc', explosive: true, blastSmall: true, trail: 40 } : { speed: 24, damage: 13 * m, range: 520, size: 2.6, color: '#a78bfa', trail: 22, knock: 50 });
        AudioSys.playAt(big ? 'cannon' : 'smg', p.x, p.y, big ? 0.4 : 0.3); p.muzzle = 0.05; tcSpend25(p, w, 1); return;
    }
    if (k === 'sniper') {
        meleeBook(p, w, ang, held ? 46 : 38); const m0 = muzzle(p, w, ang);
        const b = spawnBullet(p, m0.x, m0.y, ang, { speed: 40, damage: (held ? 95 : 70) * m, range: 900, pierce: true, size: held ? 5 : 3.6, color: held ? '#f0abfc' : '#e9d5ff', trail: 80, knock: 200 });
        if (b && held) b.tcJail25 = true;
        p.kx -= Math.cos(ang) * 160; p.ky -= Math.sin(ang) * 160; addShake(held ? 5 : 3); AudioSys.playAt('sniper', p.x, p.y, 0.6); tcSpend25(p, w, 1); return;
    }
    // THIẾT BỊ CHỈ THỊ
    meleeBook(p, w, ang, 30);
    if (held) {
        const z = cubeZone23(p); const L = enemiesOf(p).filter(e => okXY25(e) && (z ? inBox23(z, e.x, e.y) : dist(e.x, e.y, p.x, p.y) < 450));
        L.forEach((e, i) => { W25.push({ kind: 'tcLaser', owner: p.id, tid: e.id, t: 0.9, T: 0.9 }); tcShell25(p, e.x, e.y, 0.9 + i * 0.12, 40 * m); });
        floatText(p.x, p.y - 40, `📡 CHỈ THỊ HÀNG LOẠT ×${L.length}`, F.col, 13); AudioSys.playAt('alarm', p.x, p.y, 0.4); tcSpend25(p, w, 2); return;
    }
    const d = Math.max(80, Math.min(520, (p.manualEngaged && p.aimDist) || (() => { const e = enemiesOf(p).filter(q => okXY25(q)).sort((u, v) => dist(p.x, p.y, u.x, u.y) - dist(p.x, p.y, v.x, v.y))[0]; return e ? dist(p.x, p.y, e.x, e.y) : 320; })()));
    const x = p.x + Math.cos(ang) * d, y = p.y + Math.sin(ang) * d;
    W25.push({ kind: 'tcDot', owner: p.id, x, y, t: 0.9, T: 0.9 });
    [0, 1, 2].forEach(i => { const t = Math.random() * 6.28, r = i ? 40 : 0; tcShell25(p, x + Math.cos(t) * r, y + Math.sin(t) * r, 0.8 + i * 0.15, 40 * m); });
    AudioSys.playAt('laser', p.x, p.y, 0.35); tcSpend25(p, w, 1);
}
// Trang Bị Phụ (Lập Thể): TIẾP TẾ LẬP THỂ — khoác ngay 1 dạng (độ bền ×1.5) + rơi 2 khối vũ khí quanh người
function tcSupply25(p) {
    const w = getCurrentWeapon(p); if (!w || w.id !== 'SPACECUBE') return;
    tcSetForm25(p, w, TCF_IDS25[Math.floor(Math.random() * 5)], 1.5);
    const z = cubeZone23(p);
    for (let i = 0; i < 2; i++) { const t = Math.random() * 6.28, x = p.x + Math.cos(t) * 70, y = p.y + Math.sin(t) * 70; if (!pointInObstacle(x, y, 10)) W25.push({ kind: 'tcDrop', owner: p.id, x, y, k: TCF_IDS25[Math.floor(Math.random() * 5)], t: 12, bob: Math.random() * 6 }); }
    floatText(p.x, p.y - 56, '📦 TIẾP TẾ LẬP THỂ', '#c4b5fd', 15); AudioSys.playAt('pickup', p.x, p.y, 0.6);
}
const _gunModR25 = gunModCast;
gunModCast = function (p) { const w = getCurrentWeapon(p); if (w && w.id === 'SPACECUBE') return tcSupply25(p); return _gunModR25(p); };

/* ---------- vùng cấp cao: rộng ×1.5, lâu ×3, chướng ngại, khối vũ khí ---------- */
let tcRaw25 = 0;
const _openZoneR25 = openZone23;
openZone23 = function (p, x, y, h, T, o) {
    const tc = isTC(p) && !tcRaw25;
    if (tc) { h = Math.min(480, h * 2.6); T *= 3; }
    const z = _openZoneR25(p, x, y, h, T, o);
    if (z && isTC(p)) { z.tc = true; z.dropT = 0.8; if (!tcRaw25) tcBlocks25(p, z); }
    return z;
};
function tcBlocks25(p, z) {
    const cs = 2 * z.h / z.N, used = new Set();
    const nB = Math.max(4, Math.min(10, 4 + Math.round((z.h - 150) / 50)));
    for (let k = 0; k < nB; k++) {
        let i, tries = 0; do { i = Math.floor(Math.random() * 25); tries++; } while (tries < 20 && (used.has(i) || i === 12));
        used.add(i); const C = cellXY23(z, i);
        if (dist(C.x, C.y, p.x, p.y) < cs || enemiesOf(p).some(e => okXY25(e) && dist(C.x, C.y, e.x, e.y) < cs * 0.7)) continue;
        W25.push({ kind: 'tcBlock', owner: p.id, zone: z, x: C.x + (Math.random() - 0.5) * cs * 0.3, y: C.y + (Math.random() - 0.5) * cs * 0.3, s: Math.min(34, cs * 0.42), t: 999, rot: Math.random() * 0.6 });
    }
}
function tcZoneTick25(z, dt, now) {
    const o = players.find(q => q.id === z.owner); if (!o) return;
    // ô bị khoá chiêu
    if (z.locks) z.locks.forEach((until, i) => { if (!until || until < now) return; const C = cellXY23(z, i); enemiesOf(o).forEach(e => { if (okXY25(e) && Math.abs(e.x - C.x) < C.cs / 2 && Math.abs(e.y - C.y) < C.cs / 2) { (e.skills || []).forEach(s => { if (s) s.cd = Math.max(s.cd, 0.6); }); e.st.silence = Math.max(e.st.silence || 0, 0.6); } }); });
    if (z.domain) tcDomainTick25(z, o, dt, now);
    if (!z.tc) return;
    z.dropT -= dt;
    if (z.dropT <= 0) { z.dropT = 2.6; const n = W25.filter(f => f && f.kind === 'tcDrop' && f.owner === o.id).length; if (n < 3) { const i = Math.floor(Math.random() * 25), C = cellXY23(z, i); if (!pointInObstacle(C.x, C.y, 12)) W25.push({ kind: 'tcDrop', owner: o.id, x: C.x, y: C.y, k: TCF_IDS25[Math.floor(Math.random() * 5)], t: 10, bob: Math.random() * 6 }); } }
}
// LÃNH ĐỊA: cô lập 1v1
function tcDomainTick25(z, o, dt, now) {
    const D = z.domain, e = players.find(q => q.id === D.eid);
    if (z.trap.size !== 1 || !z.trap.has(D.eid)) z.trap = new Set([D.eid]); // chỉ nhốt đúng kẻ thách đấu
    D.t -= dt; z.t = Math.max(z.t, 1);
    const ins = [o, e].filter(q => q && q.hp > 0 && okXY25(q));
    if (!e || e.hp <= 0 || o.hp <= 0) { // phân thắng bại
        const win = o.hp > 0 ? o : e; if (win && okXY25(win)) floatText(win.x, win.y - 60, `👑 ${win === o ? 'CHỦ LÃNH ĐỊA' : 'KẺ THÁCH ĐẤU'} THẮNG`, '#fde68a', 16);
        z.t = 0; z.domain = null; return;
    }
    // giữ 2 người bên trong
    ins.forEach(q => { if (q.travel) return; const pad = q.radius + 2, x = Math.max(z.x - z.h + pad, Math.min(z.x + z.h - pad, q.x)), y = Math.max(z.y - z.h + pad, Math.min(z.y + z.h - pad, q.y)); if ((x !== q.x || y !== q.y) && !pointInObstacle(x, y, q.radius)) { q.x = x; q.y = y; } });
    // người ngoài không vào được
    players.forEach(q => { if (!q || q === o || q === e || q.hp <= 0 || !okXY25(q)) return; if (Math.abs(q.x - z.x) < z.h + q.radius && Math.abs(q.y - z.y) < z.h + q.radius) { const dx = q.x - z.x, dy = q.y - z.y; if (Math.abs(dx) > Math.abs(dy)) q.x = z.x + Math.sign(dx || 1) * (z.h + q.radius + 2); else q.y = z.y + Math.sign(dy || 1) * (z.h + q.radius + 2); } });
    // đạn: người ngoài không bắn vào, người trong không bắn ra
    for (let i = bullets.length - 1; i >= 0; i--) { const b = bullets[i]; if (!b) continue; const inside = Math.abs(b.x - z.x) < z.h && Math.abs(b.y - z.y) < z.h, mine = b.owner === o.id || b.owner === e.id; if ((inside && !mine) || (!inside && mine && Math.abs(b.x - z.x) < z.h + 30 && Math.abs(b.y - z.y) < z.h + 30)) { spark(b.x, b.y, '#f87171', 3, 100); bullets.splice(i, 1); } }
    if (D.t <= 10 && Math.floor(D.t) !== D.last) { D.last = Math.floor(D.t); floatText(z.x, z.y - z.h - 20, `⏳ ${Math.max(0, Math.ceil(D.t))}`, '#f87171', 16); AudioSys.playAt('tick', z.x, z.y, 0.5); }
    if (D.t <= 0) { // HẾT GIỜ: cả hai cùng chết
        z.domain = null; z.t = 0;
        [o, e].forEach(q => { if (q && q.hp > 0) { dealDamage(q, q.hp + 99999, -1, { raw: true, knock: 1 }); spark(q.x, q.y, '#f87171', 24, 300); } });
        ring(z.x, z.y, 10, z.h * 1.5, '#f87171', 0.7, 10); addShake(14); AudioSys.playAt('explosion', z.x, z.y, 0.9);
        floatText(z.x, z.y - 40, '☠ LÃNH ĐỊA SỤP ĐỔ — CẢ HAI BỊ KẾT LIỄU', '#f87171', 16);
    }
}
function tcDomain25(p) {
    if (p.domainUsed25) { if (!p.isBot) floatText(p.x, p.y - 34, '⚔ Lãnh Địa đã dùng ở hiệp này', '#94a3b8', 12); return false; }
    const a = p.isBot ? (() => { const e = enemiesOf(p).filter(okXY25).sort((u, v) => dist(p.x, p.y, u.x, u.y) - dist(p.x, p.y, v.x, v.y))[0]; return e ? Math.atan2(e.y - p.y, e.x - p.x) : p.angle; })() : (p.aimAngle !== undefined ? p.aimAngle : p.angle);
    const free = rayFree(p.x, p.y, a, 620).d, e = lineFoes(p, a, free, 18)[0];
    beams.push({ x1: p.x, y1: p.y, x2: e ? e.x : p.x + Math.cos(a) * free, y2: e ? e.y : p.y + Math.sin(a) * free, life: 0.35, maxLife: 0.35, color: '#c084fc' });
    AudioSys.playAt('laser', p.x, p.y, 0.6);
    if (!e) { p.tcCd25 = 5; floatText(p.x, p.y - 34, '⚔ Tia Lãnh Địa trượt', '#94a3b8', 12); return false; }
    p.domainUsed25 = true; p.tcCd25 = 3;
    const ox = e.x, oy = e.y; place23(e, p.x + Math.cos(a) * (p.radius + e.radius + 70), p.y + Math.sin(a) * (p.radius + e.radius + 70)) || place23(e, p.x + Math.cos(a) * 40, p.y + Math.sin(a) * 40);
    W23.push({ kind: 'rift', owner: p.id, x1: ox, y1: oy, x2: e.x, y2: e.y, t: 0.5, T: 0.5 });
    tcRaw25++; let z; try { z = openZone23(p, (p.x + e.x) / 2, (p.y + e.y) / 2, 200, 61); } finally { tcRaw25--; }
    if (z) { z.domain = { eid: e.id, t: 60, last: 99 }; z.trap = new Set([e.id]); tcBlocks25(p, z); }
    stun23(e, 0.6); addShake(8); AudioSys.playAt('magic', p.x, p.y, 0.9);
    floatText(p.x, p.y - 64, `⚔ LÃNH ĐỊA BÀNH TRƯỚNG · SOLO với ${(e.name || 'P' + e.id)}`, '#f0abfc', 16);
    return true;
}

/* ---------- BẢN ĐỒ Ô (skill phụ trong vùng) ---------- */
let tcHud25 = null; // { z:{x,y,h,N}, mode, sel:[] }
function tcExec25(p, mode, cells) {
    const z = cubeZone23(p); if (!z || !p || p.hp <= 0) return;
    cells = (Array.isArray(cells) ? cells : []).map(Number).filter(i => i >= 0 && i < 25).slice(0, 3);
    if (!cells.length) return;
    p.tcCd25 = 9;
    const inCell = (q, C) => Math.abs(q.x - C.x) < C.cs / 2 + 2 && Math.abs(q.y - C.y) < C.cs / 2 + 2;
    if (mode === 'move' && cells.length >= 2) {
        const A = cellXY23(z, cells[0]), B = cellXY23(z, cells[1]), dx = B.x - A.x, dy = B.y - A.y;
        players.forEach(q => { if (!q || q.hp <= 0 || !okXY25(q) || !inCell(q, A)) return; const ox = q.x, oy = q.y; if (place23(q, q.x + dx, q.y + dy)) { W23.push({ kind: 'rift', owner: p.id, x1: ox, y1: oy, x2: q.x, y2: q.y, t: 0.45, T: 0.45 }); if (q !== p && !sameTeam(p, q)) stun23(q, 0.4); } });
        W25.forEach(f => { if (f && (f.kind === 'tcDrop' || f.kind === 'tcBlock') && Math.abs(f.x - A.x) < A.cs / 2 && Math.abs(f.y - A.y) < A.cs / 2) { f.x += dx; f.y += dy; } });
        W25.push({ kind: 'cellFx', owner: p.id, x: A.x, y: A.y, s: A.cs, col: '125,211,252', t: 0.5, T: 0.5 }, { kind: 'cellFx', owner: p.id, x: B.x, y: B.y, s: B.cs, col: '125,211,252', t: 0.5, T: 0.5 });
        floatText(p.x, p.y - 50, '🔀 DỜI Ô', '#7dd3fc', 14); AudioSys.playAt('teleport', p.x, p.y, 0.6);
    } else if (mode === 'blast') {
        cells.forEach((i, k) => p.shotQueue.push({ t: 0.15 + k * 0.12, fn: () => { const zz = cubeZone23(p); if (!zz) return; const C = cellXY23(zz, i);
            enemiesOf(p).forEach(e => { if (okXY25(e) && inCell(e, C)) { dealDamage(e, 45, p.id, { knock: 220, angle: Math.atan2(e.y - C.y, e.x - C.x) }); stun23(e, 1); } });
            W25.push({ kind: 'cellFx', owner: p.id, x: C.x, y: C.y, s: C.cs, col: '240,171,252', boom: true, t: 0.45, T: 0.45 }); spark(C.x, C.y, '#f0abfc', 16, 300); addShake(4); AudioSys.playAt('explosion', C.x, C.y, 0.45); } }));
        floatText(p.x, p.y - 50, `💥 KÍCH NỔ ${cells.length} Ô`, '#f0abfc', 14);
    } else if (mode === 'lock') {
        z.locks = z.locks || new Array(25).fill(0);
        cells.forEach(i => { z.locks[i] = now25() + 6; const C = cellXY23(z, i); enemiesOf(p).forEach(e => { if (okXY25(e) && inCell(e, C)) { (e.skills || []).forEach(s => { if (s) s.cd = Math.max(s.cd, 4); }); e.st.silence = Math.max(e.st.silence || 0, 4); floatText(e.x, e.y - 40, '🔇 KHOÁ CHIÊU', '#fca5a5', 12); } }); });
        floatText(p.x, p.y - 50, `🔒 KHOÁ ${cells.length} Ô · 6 GIÂY`, '#fca5a5', 14); AudioSys.playAt('zap', p.x, p.y, 0.5);
    }
}
(function () {
    const st = document.createElement('style');
    st.textContent = `#tc-hud{position:fixed;inset:0;z-index:90;display:none;align-items:center;justify-content:center;background:rgba(10,6,30,.55);backdrop-filter:blur(2px);touch-action:manipulation;font-family:system-ui,sans-serif}
#tc-hud .box{width:min(440px,94vw);max-height:94vh;overflow:auto;padding:14px 16px 16px;border-radius:20px;background:linear-gradient(160deg,rgba(46,16,101,.96),rgba(15,23,42,.97));border:1px solid rgba(196,181,253,.55);box-shadow:0 0 40px rgba(167,139,250,.35);color:#ede9fe}
#tc-hud h2{margin:0 0 4px;text-align:center;font-size:17px;letter-spacing:.12em;color:#e9d5ff}#tc-hud .sub{text-align:center;font-size:11px;color:#a5b4fc;margin-bottom:10px}
#tc-hud .tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px}#tc-hud .tab{padding:8px 4px;border-radius:12px;border:1px solid rgba(196,181,253,.35);background:rgba(15,23,42,.6);color:#ddd6fe;font-weight:800;font-size:12px;cursor:pointer}
#tc-hud .tab.on{background:linear-gradient(90deg,rgba(167,139,250,.55),rgba(240,171,252,.45));border-color:#f0abfc;color:#fff;box-shadow:0 0 12px rgba(240,171,252,.5)}
#tc-hud .grid{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;aspect-ratio:1;padding:6px;border-radius:14px;background:repeating-linear-gradient(45deg,rgba(76,29,149,.35) 0 6px,rgba(76,29,149,.25) 6px 12px);border:2px solid rgba(196,181,253,.6)}
#tc-hud .c{border-radius:8px;border:1px solid rgba(196,181,253,.3);background:rgba(30,27,75,.65);color:#fff;font-size:15px;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:1px;cursor:pointer;min-height:0;padding:0}
#tc-hud .c.a{border:2px solid #38bdf8;background:rgba(56,189,248,.35)}#tc-hud .c.b{border:2px solid #fb923c;background:rgba(251,146,60,.35)}#tc-hud .c.s{border:2px solid #f0abfc;background:rgba(240,171,252,.35)}#tc-hud .c.lk{box-shadow:inset 0 0 0 2px rgba(252,165,165,.6)}
#tc-hud .bar{display:flex;gap:10px;justify-content:center;margin-top:12px}#tc-hud .go{padding:10px 22px;border-radius:12px;border:0;font-weight:900;color:#1e1b4b;background:linear-gradient(90deg,#c4b5fd,#f0abfc);cursor:pointer}#tc-hud .go:disabled{opacity:.4}
#tc-hud .x{padding:10px 16px;border-radius:12px;border:1px solid rgba(148,163,184,.4);background:transparent;color:#cbd5e1;cursor:pointer}#tc-hud .hint{font-size:11px;color:#c4b5fd;text-align:center;margin-top:8px;min-height:14px}`;
    document.head.appendChild(st);
    const d = document.createElement('div'); d.id = 'tc-hud'; document.body.appendChild(d);
    ['pointerdown', 'mousedown', 'touchstart', 'click', 'wheel'].forEach(ev => d.addEventListener(ev, e => e.stopPropagation(), { passive: true }));
    window.addEventListener('keydown', e => { if (tcHud25 && e.code === 'Escape') { tcHudClose25(); e.stopPropagation(); } }, { capture: true });
    setInterval(() => { if (tcHud25) tcHudRender25(); }, 350);
})();
const TC_MODES25 = { move: ['🔀 DỜI Ô', 'Chọn ô A rồi ô B: mọi người trong ô A dịch sang ô B'], blast: ['💥 KÍCH NỔ', 'Chọn tối đa 3 ô: nổ + choáng 1 giây'], lock: ['🔒 KHOÁ CHIÊU', 'Chọn tối đa 3 ô: địch trong ô không dùng được kỹ năng (6 giây)'] };
function tcHudOpen25(z) { tcHud25 = { z: { x: z.x, y: z.y, h: z.h, N: z.N || 5 }, mode: tcHud25 ? tcHud25.mode : 'blast', sel: [] }; document.getElementById('tc-hud').style.display = 'flex'; tcHudRender25(); AudioSys.play('select', 0.4); }
function tcHudClose25() { tcHud25 = null; const d = document.getElementById('tc-hud'); if (d) d.style.display = 'none'; }
function tcHudRender25() {
    const d = document.getElementById('tc-hud'); if (!d || !tcHud25) return;
    const me = localPlayer(), H = tcHud25, z = H.z, cs = 2 * z.h / z.N, zl = me && cubeZone23(me), locks = zl && zl.locks;
    if (net.role !== 'guest' && (!zl || !me || me.hp <= 0)) { tcHudClose25(); return; }
    if (zl) { z.x = zl.x; z.y = zl.y; z.h = zl.h; }
    let cells = '';
    for (let i = 0; i < 25; i++) {
        const cx = z.x - z.h + cs * ((i % 5) + 0.5), cy = z.y - z.h + cs * (Math.floor(i / 5) + 0.5); let ic = '';
        players.forEach(q => { if (q && q.hp > 0 && okXY25(q) && Math.abs(q.x - cx) < cs / 2 && Math.abs(q.y - cy) < cs / 2) ic += q === me ? '🟢' : (me && sameTeam(me, q)) ? '🔵' : '🔴'; });
        W25.forEach(f => { if (f && f.kind === 'tcDrop' && Math.abs(f.x - cx) < cs / 2 && Math.abs(f.y - cy) < cs / 2) ic += TCF25[f.k].i; else if (f && f.kind === 'tcBlock' && Math.abs(f.x - cx) < cs / 2 && Math.abs(f.y - cy) < cs / 2) ic += '⬛'; });
        const cl = H.mode === 'move' ? (H.sel[0] === i ? 'a' : H.sel[1] === i ? 'b' : '') : (H.sel.includes(i) ? 's' : '');
        cells += `<button class="c ${cl} ${locks && locks[i] > now25() ? 'lk' : ''}" data-i="${i}">${ic}</button>`;
    }
    const need = H.mode === 'move' ? 2 : 1, ready = H.sel.length >= need;
    d.innerHTML = `<div class="box"><h2>🧊 BẢN ĐỒ LẬP THỂ</h2><div class="sub">Trận đấu vẫn tiếp diễn · 🟢 bạn 🔴 địch ⬛ chướng ngại</div><div class="tabs">${Object.keys(TC_MODES25).map(k => `<button class="tab ${H.mode === k ? 'on' : ''}" data-m="${k}">${TC_MODES25[k][0]}</button>`).join('')}</div><div class="grid">${cells}</div><div class="hint">${TC_MODES25[H.mode][1]}</div><div class="bar"><button class="go" ${ready ? '' : 'disabled'}>THỰC HIỆN</button><button class="x">ĐÓNG</button></div></div>`;
    d.querySelectorAll('.tab').forEach(b => b.onclick = () => { H.mode = b.dataset.m; H.sel = []; AudioSys.play('tick', 0.3); tcHudRender25(); });
    d.querySelectorAll('.c').forEach(b => b.onclick = () => { const i = +b.dataset.i, s = H.sel; if (H.mode === 'move') { if (s.length >= 2) s.length = 0; if (s[0] !== i) s.push(i); } else { const j = s.indexOf(i); if (j >= 0) s.splice(j, 1); else { if (s.length >= 3) s.shift(); s.push(i); } } AudioSys.play('tick', 0.3); tcHudRender25(); });
    d.querySelector('.go').onclick = () => { if (!ready) return; const mode = H.mode, sel = H.sel.slice(); tcHudClose25(); if (net.role === 'guest') netSend({ t: 'tcAct', mode, cells: sel }); else tcExec25(me, mode, sel); };
    d.querySelector('.x').onclick = tcHudClose25;
}
function tcBotMap25(p, z) { // bot: nổ các ô có địch, không có thì khoá ô quanh
    const occ = []; for (let i = 0; i < 25; i++) { const C = cellXY23(z, i); if (enemiesOf(p).some(e => okXY25(e) && Math.abs(e.x - C.x) < C.cs / 2 && Math.abs(e.y - C.y) < C.cs / 2)) occ.push(i); }
    if (occ.length) tcExec25(p, Math.random() < 0.7 ? 'blast' : 'lock', occ.slice(0, 3));
}
function tcBtn25(p) {
    if (!p || p.hp <= 0 || !isTC(p)) return;
    if (p.tcCd25 > 0) { if (!p.isBot) floatText(p.x, p.y - 30, `🧊 ${Math.ceil(p.tcCd25)}s`, '#94a3b8', 12); return; }
    const z = cubeZone23(p);
    if (z && inBox23(z, p.x, p.y)) {
        if (p.isBot) return tcBotMap25(p, z);
        if (p.remote && net.role === 'host') { netSendTo(p.id, { t: 'tcHud', z: { x: z.x, y: z.y, h: z.h, N: 5 } }); return; }
        if (p === localPlayer()) return tcHudOpen25(z);
        return;
    }
    tcDomain25(p);
}
const tcLocal25 = () => { const me = localPlayer(); if (!me || !['PLAYING', 'KO'].includes(gameState)) return; if (net.role === 'guest') netSend({ t: 'tcBtn' }); else tcBtn25(me); };
(function () {
    const b = document.createElement('button'); b.id = 'tc-btn'; b.textContent = '🧊'; b.title = 'Bản Đồ Lập Thể (trong vùng) / Lãnh Địa (ngoài vùng) — phím 4';
    b.style.cssText = 'position:fixed;right:18px;bottom:220px;z-index:58;width:54px;height:54px;border-radius:14px;border:2px solid #c4b5fd;background:linear-gradient(135deg,rgba(124,58,237,.9),rgba(30,27,75,.92));color:#f5f3ff;font:800 20px system-ui;display:none;touch-action:manipulation;box-shadow:0 0 14px #a78bfa77;transform:rotate(45deg)';
    const s = document.createElement('span'); s.style.cssText = 'display:inline-block;transform:rotate(-45deg)'; b.textContent = ''; b.appendChild(s); s.textContent = '🧊';
    document.body.appendChild(b);
    ['touchstart', 'mousedown'].forEach(ev => b.addEventListener(ev, e => { e.stopPropagation(); e.preventDefault(); tcLocal25(); }, { passive: false }));
    window.addEventListener('keydown', e => { if (e.repeat || e.code !== 'Digit4' || tcHud25) return; const me = localPlayer(); if (me && isTC(me)) tcLocal25(); });
})();
const _onHostDataR25 = onHostData;
onHostData = function (g, m) {
    if (m && m.t === 'tcBtn') { tcBtn25(players.find(q => q.id === g.id)); return; }
    if (m && m.t === 'tcAct') { const p = players.find(q => q.id === g.id); if (p && isTC(p) && !(p.tcCd25 > 0) && ['move', 'blast', 'lock'].includes(m.mode)) tcExec25(p, m.mode, m.cells); return; }
    return _onHostDataR25(g, m);
};
const _onNetDataR25 = onNetData;
onNetData = function (m) { if (m && m.t === 'tcHud' && m.z && isFinite(m.z.x)) { tcHudOpen25(m.z); return; } return _onNetDataR25(m); };

/* ======================================================================================
 *  4) KỸ NĂNG ĐẶC TRƯNG LẠI
 * ====================================================================================== */
// ---- LƯU THỦY ----
// Bậc Thầy: THỦY ĐỘN — hoá vũng nước 1.3 giây (bất tử, chạy nhanh), rồi trồi lên thành cột nước hất tung địch xung quanh
ltMaster23 = function (p) {
    p.lt25Pud = now25() + 1.3; p.st.haste = Math.max(p.st.haste || 0, 1.3); p.st.invuln = Math.max(p.st.invuln || 0, 1.3);
    smoke(p.x, p.y, 5, 'rgba(125,211,252,0.4)', 18); AudioSys.playAt('whoosh', p.x, p.y, 0.6); floatText(p.x, p.y - 50, '💧 THỦY ĐỘN', '#38bdf8', 15);
};
// Trang Bị Phụ: THỦY LAO — quả cầu nước nhốt địch tại điểm chọn (trói + khoá chiêu), nuốt đạn bay qua, vỡ ra gây sát thương
ltNeedles23 = function (p) {
    const a = aimDir(p), d = Math.max(80, Math.min(420, p.skillDist || 300)), free = rayFree(p.x, p.y, a, d).d, x = p.x + Math.cos(a) * free, y = p.y + Math.sin(a) * free;
    W25.push({ kind: 'orbFly', owner: p.id, x0: p.x, y0: p.y, x, y, t: 0.3, T: 0.3 });
    p.shotQueue.push({ t: 0.3, fn: () => { W25.push({ kind: 'prison', owner: p.id, x, y, R: 85, t: 2.2, T: 2.2, held: new Set(), dmg: 12 });
        enemiesOf(p).forEach(e => { if (okXY25(e) && !(e.air > 0) && dist(e.x, e.y, x, y) < 85 + e.radius * 0.5) { e.st.root = Math.max(e.st.root || 0, 2.2); (e.skills || []).forEach(s => { if (s) s.cd = Math.max(s.cd, 2.2); }); floatText(e.x, e.y - 40, '🫧 THỦY LAO', '#7dd3fc', 13); } });
        AudioSys.playAt('freeze', x, y, 0.5); } });
    floatText(p.x, p.y - 50, '🌐 THỦY LAO', '#7dd3fc', 15); AudioSys.playAt('throw', p.x, p.y, 0.5);
};
// Kỹ Thuật Cao: THIÊN HÀ ĐẢO LƯU — xoáy nước khổng lồ hút & quay địch 4 giây rồi phun cột nước hất tung
ltUlt23 = function (p) {
    const a = aimDir(p), d = Math.max(60, Math.min(380, p.skillDist || 260)), x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d;
    W25.push({ kind: 'whirl', owner: p.id, x, y, R: 210, t: 4, T: 4, tick: 0 });
    addShake(5); AudioSys.playAt('whoosh', x, y, 0.9); floatText(p.x, p.y - 50, '🌀 THIÊN HÀ ĐẢO LƯU', '#38bdf8', 16);
};
// ---- MUÔN HÌNH ----
// Trang Bị Phụ: HỘP BẤT NGỜ (4 kết quả) · Kỹ Thuật Cao: ĐẠI BIẾN HÌNH (biến địch thành gà)
const GIFT25 = ['confetti', 'chicks', 'cake', 'glove'];
function mhBox25(p) {
    const a = aimDir(p), d = Math.max(60, Math.min(300, p.skillDist || 220)), free = rayFree(p.x, p.y, a, d).d;
    W25.push({ kind: 'gift', owner: p.id, x0: p.x, y0: p.y, x: p.x + Math.cos(a) * free, y: p.y + Math.sin(a) * free, t: 0.5, T: 0.5, out: GIFT25[Math.floor(Math.random() * 4)] });
    AudioSys.playAt('throw', p.x, p.y, 0.5); floatText(p.x, p.y - 50, '🎁 HỘP BẤT NGỜ', '#f472b6', 15);
}
function giftOpen25(o, f) {
    const x = f.x, y = f.y; ring(x, y, 6, 60, '#f472b6', 0.35, 4);
    if (f.out === 'confetti') {
        enemiesOf(o).forEach(e => { if (okXY25(e) && dist(e.x, e.y, x, y) < 110 + e.radius) dealDamage(e, 14, o.id, { knock: 420, angle: Math.atan2(e.y - y, e.x - x) }); });
        for (let i = 0; i < 30; i++) { const t = Math.random() * 6.28, s = 100 + Math.random() * 300; particles.push({ x, y, vx: Math.cos(t) * s, vy: Math.sin(t) * s - 60, life: 0.9, maxLife: 0.9, color: ['#f472b6', '#facc15', '#60a5fa', '#4ade80', '#a78bfa'][i % 5], size: 3, drag: 0.92 }); }
        addShake(5); AudioSys.playAt('explosion', x, y, 0.5); floatText(x, y - 30, '🎉 PHÁO GIẤY!', '#facc15', 14);
    } else if (f.out === 'chicks') {
        for (let k = 0; k < 3; k++) W25.push({ kind: 'chick', owner: o.id, x: x + (k - 1) * 14, y, t: 4, sp: 260, face: 1 });
        floatText(x, y - 30, '🐔🐔🐔 BẦY GÀ!', '#fde047', 14); AudioSys.playAt('tick', x, y, 0.6);
    } else if (f.out === 'cake') {
        players.forEach(q => { if (!q || q.hp <= 0 || !okXY25(q) || dist(q.x, q.y, x, y) > 130 + q.radius) return; if (q === o || sameTeam(o, q)) { q.hp = Math.min(q.maxHp, q.hp + 12 * HEALK); floatText(q.x, q.y - 34, `🎂 +${12 * HEALK}`, '#4ade80', 13); } else { q.st.slow = Math.max(q.st.slow || 0, 2); q.st.blind = Math.max(q.st.blind || 0, 1.2); } });
        W25.push({ kind: 'cream', owner: o.id, x, y, t: 2, T: 2 }); AudioSys.playAt('heal', x, y, 0.6); floatText(x, y - 30, '🎂 BÁNH KEM!', '#fbcfe8', 14);
    } else {
        enemiesOf(o).forEach(e => { if (okXY25(e) && dist(e.x, e.y, x, y) < 130 + e.radius) { dealDamage(e, 12, o.id, { knock: 950, angle: Math.atan2(e.y - y, e.x - x) }); stun23(e, 0.4); } });
        W25.push({ kind: 'glove', owner: o.id, x, y, t: 0.45, T: 0.45 }); addShake(7); AudioSys.playAt('slam', x, y, 0.7); floatText(x, y - 30, '🥊 BỤP!', '#f87171', 15);
    }
}
function mhPoly25(p) {
    let n = 0;
    enemiesOf(p).forEach(e => { if (okXY25(e) && dist(e.x, e.y, p.x, p.y) < 380 + e.radius && targetable(p, e)) { e.poly25 = now25() + 2.5; dealDamage(e, 8, p.id, { knock: 1 }); smoke(e.x, e.y, 4, 'rgba(244,114,182,0.4)', 16); n++; } });
    ring(p.x, p.y, 10, 380, '#f472b6', 0.5, 6); AudioSys.playAt('magic', p.x, p.y, 0.8);
    floatText(p.x, p.y - 50, `🐔 ĐẠI BIẾN HÌNH ×${n}`, '#f472b6', 16);
}
const _gunModMH25 = gunModCast;
gunModCast = function (p) { const w = getCurrentWeapon(p); if (w && w.id === 'MUONHINH') return mhBox25(p); return _gunModMH25(p); };
HT.MUONHINH = ['ĐẠI BIẾN HÌNH', p => mhPoly25(p)];
// ---- KIẾM NĂNG LƯỢNG: Siêu Pháo nạp 0.45 giây, có vạch cảnh báo ----
const _esSuperR25 = esSuper23;
esSuper23 = function (p) {
    const a = aimDir(p); p.st.root = Math.max(p.st.root || 0, 0.45);
    W25.push({ kind: 'esCharge', owner: p.id, a, t: 0.45, T: 0.45 });
    p.shotQueue.push({ t: 0.45, fn: () => { if (p.hp <= 0) return; p.skillAng = a; _esSuperR25(p); } });
    AudioSys.playAt('zap', p.x, p.y, 0.5);
};
Object.assign(HT_PROFILE, {
    MUONHINH: { aim: null, shape: 'selfaoe', aoe: 380, col: '244,114,182', tag: '🐔 BIẾN ĐỊCH THÀNH GÀ 2.5s' },
    LUUTHUY: { aim: 'point', R: 380, shape: 'point', aoe: 210, col: '56,189,248', tag: '🌀 XOÁY HÚT 4s · CỘT NƯỚC' }
});
const _skillProfileR25 = skillProfile;
skillProfile = function (p, id) {
    const w = getCurrentWeapon(p);
    if (w && w.id === 'LUUTHUY' && id === 'meleeTech') return { aim: null, shape: 'selfaoe', aoe: 110, col: '56,189,248', tag: '💧 HOÁ NƯỚC · TRỒI LÊN HẤT TUNG' };
    if (w && w.id === 'LUUTHUY' && id === 'gunMod') return { aim: 'point', R: 420, shape: 'point', aoe: 85, col: '125,211,252', tag: '🫧 NHỐT · KHOÁ CHIÊU' };
    if (w && w.id === 'MUONHINH' && id === 'gunMod') return { aim: 'point', R: 300, shape: 'point', aoe: 120, col: '244,114,182', tag: '🎁 4 KẾT QUẢ NGẪU NHIÊN' };
    if (w && w.id === 'SPACECUBE' && id === 'gunMod') return { aim: null, shape: 'selfaoe', aoe: 70, col: '196,181,253', tag: '📦 KHOÁC DẠNG + RƠI 2 KHỐI' };
    if (w && w.id === 'SPACECUBE' && id === 'meleeTech' && cubeCase23(p) === 1) return { aim: null, shape: 'selfaoe', aoe: 340, col: '196,181,253', tag: '🔀 ĐỔI CHỖ VỚI ĐỊCH GẦN NHẤT' };
    return _skillProfileR25(p, id);
};
const _ammoTextR25 = ammoText;
ammoText = function (w) {
    if (w && w.id === 'SPACECUBE' && w.tcForm && TCF25[w.tcForm.k]) { const F = TCF25[w.tcForm.k], k = Math.max(0, Math.ceil(5 * w.tcForm.dur / w.tcForm.max)); return `${F.i} ${'▮'.repeat(k)}${'▯'.repeat(5 - k)}`; }
    return _ammoTextR25(w);
};

/* ---------- sát thương: Chiến Trận Lập Thể · Ngục Lập Thể · gà bị biến hình ---------- */
const _dealDamageR25b = dealDamage;
dealDamage = function (target, dmg, attackerId, opts = {}) {
    if (target && attackerId !== -1 && attackerId !== undefined && attackerId !== target.id && !opts.raw) {
        const A = players.find(q => q.id === attackerId);
        if (A && isTC(A) && cubeSword23(A)) dmg *= 1.15;
        if (isTC(target) && cubeSword23(target)) dmg *= 0.85;
        if ((target.poly25 || 0) > now25()) dmg *= 1.2;
    }
    const r = _dealDamageR25b(target, dmg, attackerId, opts);
    if (target && opts && opts.bullet && opts.bullet.tcJail25 && target.hp > 0) { target.st.root = Math.max(target.st.root || 0, 1.2); W25.push({ kind: 'jail', owner: attackerId, tid: target.id, t: 1.2, T: 1.2 }); floatText(target.x, target.y - 40, '⬛ NGỤC LẬP THỂ', '#f0abfc', 12); }
    return r;
};

/* ======================================================================================
 *  CẬP NHẬT
 * ====================================================================================== */
function step25(f, dt, now) {
    const o = players.find(q => q.id === f.owner); if (!o) return true;
    if (f.kind === 'cubeBack') { f.spin += dt; const sp = 1100 * dt, d = dist(f.x, f.y, o.x, o.y); if (d < sp + o.radius || f.t <= 0 || o.hp <= 0) { if (f.wid) f.wid.out23 = false; return true; } const a = Math.atan2(o.y - f.y, o.x - f.x); f.x += Math.cos(a) * sp; f.y += Math.sin(a) * sp; return false; }
    if (f.kind === 'tcShell') {
        f.delay -= dt; if (f.delay > -f.fall || f.done) return f.t <= 0;
        f.done = true; enemiesOf(o).forEach(e => { if (okXY25(e) && dist(e.x, e.y, f.x, f.y) < 70 + e.radius) dealDamage(e, f.dmg, o.id, { knock: 220, angle: Math.atan2(e.y - f.y, e.x - f.x) }); });
        ring(f.x, f.y, 6, 70, '#f0abfc', 0.35, 5); spark(f.x, f.y, '#e9d5ff', 12, 260); addShake(3); AudioSys.playAt('explosion', f.x, f.y, 0.35); f.t = Math.min(f.t, 0.4); return false;
    }
    if (f.kind === 'tcWall' || f.kind === 'tcBlock') {
        if (f.kind === 'tcBlock' && !(f.zone && W23.includes(f.zone))) return true;
        const pts = f.kind === 'tcWall' ? { cx: f.x, cy: f.y, hw: f.L / 2, hh: 9, a: f.a + Math.PI / 2 } : { cx: f.x, cy: f.y, hw: f.s / 2, hh: f.s / 2, a: f.rot };
        const loc = (x, y) => { const dx = x - pts.cx, dy = y - pts.cy, c = Math.cos(-pts.a), s = Math.sin(-pts.a); return { u: dx * c - dy * s, v: dx * s + dy * c }; };
        players.forEach(q => { if (!q || q === o || q.hp <= 0 || !okXY25(q) || (q.air > 0) || sameTeam(o, q)) return; const L = loc(q.x, q.y), ex = pts.hw + q.radius, ey = pts.hh + q.radius; if (Math.abs(L.u) < ex && Math.abs(L.v) < ey) { const pu = ex - Math.abs(L.u), pv = ey - Math.abs(L.v); let nu = L.u, nv = L.v; if (pu < pv) nu = Math.sign(L.u || 1) * ex; else nv = Math.sign(L.v || 1) * ey; const c = Math.cos(pts.a), s = Math.sin(pts.a), nx = pts.cx + nu * c - nv * s, ny = pts.cy + nu * s + nv * c; if (!pointInObstacle(nx, ny, q.radius)) { q.x = nx; q.y = ny; } } });
        for (let i = bullets.length - 1; i >= 0; i--) { const b = bullets[i]; if (!b || b.owner === o.id) continue; const L = loc(b.x, b.y); if (Math.abs(L.u) < pts.hw + 3 && Math.abs(L.v) < pts.hh + 3) { spark(b.x, b.y, '#c4b5fd', 3, 120); bullets.splice(i, 1); } }
        return f.t <= 0;
    }
    if (f.kind === 'tcDrop') {
        f.bob += dt * 3;
        if (o.hp > 0 && okXY25(o) && !(o.air > 0) && isTC(o) && dist(o.x, o.y, f.x, f.y) < o.radius + 30) {
            const cur = getCurrentWeapon(o), oth = o.inventory[otherSlot(o)];
            const tgt = cur && cur.id === 'SPACECUBE' && !cur.tcForm ? cur : oth && oth.id === 'SPACECUBE' && !oth.tcForm ? oth : cur;
            if (tgt && tgt.id === 'SPACECUBE') { tcSetForm25(o, tgt, f.k); if (tgt !== cur) floatText(o.x, o.y - 62, `→ túi ${o.inventory.indexOf(tgt) + 1} (bấm Q để dùng)`, '#c4b5fd', 12); return true; }
        }
        return f.t <= 0;
    }
    if (f.kind === 'gift') { if (f.t <= 0) { giftOpen25(o, f); return true; } return false; }
    if (f.kind === 'chick') {
        const e = enemiesOf(o).filter(q => okXY25(q) && !(q.air > 0)).sort((u, v) => dist(f.x, f.y, u.x, u.y) - dist(f.x, f.y, v.x, v.y))[0];
        if (e) { const a = Math.atan2(e.y - f.y, e.x - f.x), nx = f.x + Math.cos(a) * f.sp * dt, ny = f.y + Math.sin(a) * f.sp * dt; f.face = Math.cos(a) < 0 ? -1 : 1; if (!pointInObstacle(nx, ny, 5)) { f.x = nx; f.y = ny; }
            if (dist(e.x, e.y, f.x, f.y) < e.radius + 10) { dealDamage(e, 8, o.id, { knock: 650, angle: a }); stun23(e, 0.3); spark(f.x, f.y, '#fde047', 12, 240); floatText(e.x, e.y - 40, '🐔 CHÍP!', '#fde047', 12); AudioSys.playAt('tick', f.x, f.y, 0.6); return true; } }
        return f.t <= 0;
    }
    if (f.kind === 'prison') {
        enemiesOf(o).forEach(e => { if (okXY25(e) && (e.st.root || 0) > 0 && dist(e.x, e.y, f.x, f.y) < f.R + e.radius) { f.held.add(e.id); const a = Math.atan2(f.y - e.y, f.x - e.x), d = dist(e.x, e.y, f.x, f.y); if (d > 6) { e.x += Math.cos(a) * Math.min(d, 90 * dt); e.y += Math.sin(a) * Math.min(d, 90 * dt); } } });
        for (let i = bullets.length - 1; i >= 0; i--) { const b = bullets[i]; if (b && b.owner !== o.id && dist(b.x, b.y, f.x, f.y) < f.R) { spark(b.x, b.y, '#bae6fd', 3, 100); bullets.splice(i, 1); } }
        if (f.t <= 0) { enemiesOf(o).forEach(e => { if (okXY25(e) && dist(e.x, e.y, f.x, f.y) < f.R + 20 + e.radius) dealDamage(e, f.dmg, o.id, { knock: 300, angle: Math.atan2(e.y - f.y, e.x - f.x) }); }); ring(f.x, f.y, 10, f.R + 30, '#7dd3fc', 0.4, 6); for (let k = 0; k < 18; k++) { const t = k / 18 * 6.28; particles.push({ x: f.x, y: f.y, vx: Math.cos(t) * 260, vy: Math.sin(t) * 260, life: 0.5, maxLife: 0.5, color: '#bae6fd', size: 3, glow: true, drag: 0.9 }); } AudioSys.playAt('glass', f.x, f.y, 0.5); return true; }
        return false;
    }
    if (f.kind === 'whirl') {
        f.tick -= dt;
        enemiesOf(o).forEach(e => { if (!okXY25(e) || e.air > 0) return; const d = dist(e.x, e.y, f.x, f.y); if (d > f.R + e.radius) return; const a = Math.atan2(e.y - f.y, e.x - f.x), ta = a + Math.PI / 2, pull = Math.min(d, 150 * dt), sw = 140 * dt * (1 - d / (f.R + 40)); const nx = e.x - Math.cos(a) * pull + Math.cos(ta) * sw, ny = e.y - Math.sin(a) * pull + Math.sin(ta) * sw; if (!pointInObstacle(nx, ny, e.radius)) { e.x = nx; e.y = ny; } e.st.slow = Math.max(e.st.slow || 0, 0.5); });
        for (let i = bullets.length - 1; i >= 0; i--) { const b = bullets[i]; if (b && b.owner !== o.id && dist(b.x, b.y, f.x, f.y) < f.R * 0.6) bullets.splice(i, 1); }
        if (f.tick <= 0) { f.tick = 0.4; enemiesOf(o).forEach(e => { if (okXY25(e) && dist(e.x, e.y, f.x, f.y) < f.R + e.radius) dealDamage(e, 3, o.id, { knock: 1 }); }); }
        if (f.t <= 0) { enemiesOf(o).forEach(e => { if (okXY25(e) && dist(e.x, e.y, f.x, f.y) < 120 + e.radius) { dealDamage(e, 18, o.id, { knock: 520, angle: Math.atan2(e.y - f.y, e.x - f.x) }); stun23(e, 1); } }); W25.push({ kind: 'geyser', owner: o.id, x: f.x, y: f.y, R: 120, t: 0.8, T: 0.8 }); addShake(9); AudioSys.playAt('explosion', f.x, f.y, 0.6); AudioSys.playAt('whoosh', f.x, f.y, 0.8); return true; }
        return false;
    }
    return f.t <= 0;
}
const _upeR25 = updatePartyExtras;
updatePartyExtras = function (dt) {
    _upeR25(dt);
    const now = now25();
    for (let i = W25.length - 1; i >= 0; i--) {
        const f = W25[i]; if (!f) continue; f.t -= dt;
        const sk = !!f._skill && typeof SRC19 !== 'undefined'; if (sk) SRC19.skill++; let rm = false;
        try { rm = step25(f, dt, now); } finally { if (sk) SRC19.skill--; }
        if (rm) { const j = W25.indexOf(f); if (j >= 0) W25.splice(j, 1); }
    }
    for (let i = players.length - 1; i >= 0; i--) {
        const p = players[i]; if (!p) continue;
        if (p.tcCd25 > 0) p.tcCd25 -= dt;
        if (p.hp <= 0 || !okXY25(p)) continue;
        // gà bị biến hình: không đánh, không dùng kỹ năng, chậm
        if ((p.poly25 || 0) > now) { p.cooldown = Math.max(p.cooldown || 0, 6); (p.skills || []).forEach(s => { if (s) s.cd = Math.max(s.cd, 0.3); }); p.st.slow = Math.max(p.st.slow || 0, 0.3); p.charge = 0; }
        // Thủy Độn: hết giờ → cột nước
        if (p.lt25Pud && p.lt25Pud <= now) { p.lt25Pud = 0; enemiesOf(p).forEach(e => { if (okXY25(e) && dist(e.x, e.y, p.x, p.y) < 110 + e.radius) { dealDamage(e, 42, p.id, { knock: 300, angle: Math.atan2(e.y - p.y, e.x - p.x) }); stun23(e, 0.8); } }); W25.push({ kind: 'geyser', owner: p.id, x: p.x, y: p.y, R: 110, t: 0.7, T: 0.7 }); addShake(6); AudioSys.playAt('whoosh', p.x, p.y, 0.7); }
        const w = getCurrentWeapon(p);
        if (isTC(p)) {
            // Chiến Trận Lập Thể: hồi máu + kỹ năng hồi nhanh trong vùng
            if (cubeSword23(p)) { p.hp = Math.min(p.maxHp, p.hp + 2 * HEALK * dt); (p.skills || []).forEach(s => { if (s && s.cd > 0) s.cd -= dt * 0.25; }); }
            if (w && w.id === 'SPACECUBE') {
                if (w.tcForm && (w.tcForm.until < now || !TCF25[w.tcForm.k])) tcEndForm25(p, w, '🧊 Hết giờ dạng → KHỐI');
                if (!cubeSword23(p)) (p.inventory || []).forEach(q => { if (q && q.tcForm) tcEndForm25(p, q, '🧊 Rời vùng → vũ khí tan biến'); });
                const F = w.tcForm && TCF25[w.tcForm.k];
                if (F) { w.type = F.type; w.mode = F.mode; w.aim = F.aim; w.range = F.R; w.name = F.n; if (w.tcForm.k === 'shield' && now - (p.lastFireT || -9) > 0.3) blockBulletsArc(p, p.angle || 0, 1.1, p.radius + 40, false); }
                else { w.type = 'MELEE'; w.mode = 'charge'; }
            }
            if (p.isBot && !(p.tcCd25 > 0) && Math.random() < dt * 0.8) { const z = cubeZone23(p); const near = enemiesOf(p).find(e => okXY25(e) && dist(e.x, e.y, p.x, p.y) < 420); if ((z && inBox23(z, p.x, p.y) && near) || (!z && near && !p.domainUsed25 && p.hp > p.maxHp * 0.6)) tcBtn25(p); }
        }
        if (p.isBot && w && w.id === 'SPACECUBE' && isTC(p)) { const other = p.inventory[otherSlot(p)]; if (other && other.tcForm && !w.tcForm && Math.random() < dt) p.weaponIdx = otherSlot(p); }
    }
    // nút 🧊
    const me = localPlayer(), btn = document.getElementById('tc-btn');
    if (btn) {
        const show = !!me && me.hp > 0 && isTC(me); btn.style.display = show ? 'block' : 'none';
        if (show) { const z = cubeZone23(me), inZ = z && inBox23(z, me.x, me.y), s = btn.firstChild; if (s) s.textContent = me.tcCd25 > 0 ? Math.ceil(me.tcCd25) : inZ ? '🗺️' : (me.domainUsed25 ? '✖' : '⚔'); btn.title = inZ ? 'Bản Đồ Lập Thể (phím 4)' : 'Lãnh Địa SOLO (phím 4)';
            if (typeof isTouch !== 'undefined' && isTouch && typeof touchLayout === 'function') { const L = touchLayout(), it = (L.row || []).filter(q => q.k === 'it1' || q.k === 'it2'); if (it.length) { const r = Math.round(Math.max(20, Math.min(26, it[0].r))); btn.style.right = 'auto'; btn.style.bottom = 'auto'; btn.style.left = Math.round(it[0].x - it[0].r - 14 - 2 * r) + 'px'; btn.style.top = Math.round(it[0].y - r) + 'px'; btn.style.width = btn.style.height = 2 * r + 'px'; btn.style.fontSize = Math.round(r * 0.75) + 'px'; } } }
    }
};
const _resetR25 = resetPlayerForRound;
resetPlayerForRound = function (p) {
    const r = _resetR25(p); tcArm(p);
    p.tcCd25 = 0; p.domainUsed25 = false; p.poly25 = 0; p.lt25Pud = 0; p.cut25 = null;
    (p.inventory || []).forEach(w => { if (w) w.tcForm = null; });
    for (let i = W25.length - 1; i >= 0; i--) if (W25[i] && W25[i].owner === p.id) W25.splice(i, 1);
    if (p === localPlayer()) tcHudClose25();
    return r;
};

/* ======================================================================================
 *  VẼ
 * ====================================================================================== */
function drawChick25(c, x, y, s, face) { // gà vẽ tay (không phụ thuộc font emoji)
    c.save(); c.translate(x, y); c.scale(s * (face || 1), s);
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(0, 9, 8, 2.5, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fefce8'; c.strokeStyle = '#a16207'; c.lineWidth = 0.8; c.beginPath(); c.ellipse(-1, 2, 8, 6.5, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.beginPath(); c.arc(5, -4, 4.2, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#ef4444'; c.beginPath(); c.arc(4, -8.6, 1.6, 0, Math.PI * 2); c.arc(6.2, -8.4, 1.4, 0, Math.PI * 2); c.fill(); c.beginPath(); c.ellipse(8, -1.6, 1, 1.6, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#f59e0b'; c.beginPath(); c.moveTo(8.8, -4.6); c.lineTo(12, -3.6); c.lineTo(8.8, -2.6); c.closePath(); c.fill();
    c.fillStyle = '#111'; c.beginPath(); c.arc(6, -4.8, 0.9, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fde68a'; c.beginPath(); c.ellipse(-3, 1.5, 4, 2.5, -0.4, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#f59e0b'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-2, 8); c.lineTo(-2, 10.5); c.moveTo(1, 8); c.lineTo(1, 10.5); c.stroke();
    c.restore();
}
function drawTcZone25(c, z, now) { // vùng cấp cao / lãnh địa: lớp vẽ thêm
    const dom = !!z.domain, col = dom ? '248,113,113' : '196,181,253', h = z.h;
    c.save();
    const g = c.createRadialGradient(z.x, z.y, 10, z.x, z.y, h * 1.4); g.addColorStop(0, `rgba(${dom ? '127,29,29' : '76,29,149'},0.22)`); g.addColorStop(1, 'rgba(15,23,42,0)'); c.fillStyle = g; c.fillRect(z.x - h, z.y - h, 2 * h, 2 * h);
    c.globalCompositeOperation = 'lighter';
    c.save(); c.beginPath(); c.rect(z.x - h, z.y - h, 2 * h, 2 * h); c.clip(); c.strokeStyle = `rgba(${col},0.13)`; c.lineWidth = 1; const o0 = (now * 18) % 24; for (let k = o0; k < 4 * h; k += 24) { c.beginPath(); c.moveTo(z.x - h + k, z.y - h); c.lineTo(z.x - h + k - 2 * h, z.y + h); c.stroke(); } c.restore();
    c.strokeStyle = `rgba(${col},${0.45 + Math.sin(now * 3) * 0.2})`; c.lineWidth = 2; c.strokeRect(z.x - h - 8, z.y - h - 8, 2 * h + 16, 2 * h + 16);
    for (let k = 0; k < 10; k++) { const t = (now * 0.4 + k * 0.1) % 1, x = z.x - h + ((k * 73) % 100) / 100 * 2 * h, y = z.y + h - t * 2 * h; cubeGlyph23(c, x, y, 5, now + k, (1 - t) * 0.6, dom ? '#f87171' : '#a78bfa'); }
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy], k) => cubeGlyph23(c, z.x + sx * (h + 8), z.y + sy * (h + 8), 11, now * 1.2 + k, 1, dom ? '#f87171' : '#c4b5fd'));
    c.restore();
    if (dom) { c.save(); c.font = 'bold 14px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fecaca'; c.fillText(`⚔ LÃNH ĐỊA · SOLO · ${Math.max(0, Math.ceil(z.domain.t))}s`, z.x, z.y - h - 16); c.restore(); }
    if (z.locks) z.locks.forEach((u, i) => { if (u > now) { const C = cellXY23(z, i); c.save(); c.fillStyle = 'rgba(248,113,113,0.18)'; c.fillRect(C.x - C.cs / 2 + 2, C.y - C.cs / 2 + 2, C.cs - 4, C.cs - 4); c.font = '14px sans-serif'; c.textAlign = 'center'; c.fillText('🔒', C.x, C.y + 5); c.restore(); } });
}
function drawFormIcon25(c, k, x, y, s, col) { // biểu tượng vẽ tay cho 5 dạng (không phụ thuộc font emoji)
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col || '#f5f3ff'; c.strokeStyle = 'rgba(15,23,42,0.9)'; c.lineWidth = 1.2;
    if (k === 'shield') { c.beginPath(); c.moveTo(0, -9); c.lineTo(8, -5); c.quadraticCurveTo(7, 6, 0, 10); c.quadraticCurveTo(-7, 6, -8, -5); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = 'rgba(15,23,42,0.6)'; c.beginPath(); c.moveTo(0, -6); c.lineTo(0, 7); c.stroke(); }
    else if (k === 'pistol') { c.fillRect(-8, -4, 14, 5); c.strokeRect(-8, -4, 14, 5); c.fillRect(-6, 1, 5, 7); c.strokeRect(-6, 1, 5, 7); }
    else if (k === 'ar') { c.fillRect(-10, -3, 20, 4); c.strokeRect(-10, -3, 20, 4); c.fillRect(-2, 1, 4, 7); c.strokeRect(-2, 1, 4, 7); c.fillRect(-12, -2, 3, 6); c.fillRect(10, -2, 3, 2); }
    else if (k === 'sniper') { c.fillRect(-11, -1.5, 23, 3); c.strokeRect(-11, -1.5, 23, 3); c.fillRect(-4, -6, 8, 3); c.strokeRect(-4, -6, 8, 3); c.beginPath(); c.arc(0, 4, 3, 0, Math.PI); c.stroke(); }
    else { c.fillRect(-6, -2, 12, 9); c.strokeRect(-6, -2, 12, 9); c.beginPath(); c.moveTo(-2, -2); c.lineTo(-6, -10); c.stroke(); c.beginPath(); c.arc(-6, -10, 2, 0, Math.PI * 2); c.fill(); c.strokeStyle = col || '#f5f3ff'; c.beginPath(); c.arc(-6, -10, 5, -1.2, 0.2); c.stroke(); }
    c.restore();
}
function drawDrop25(c, f, now) { // hộp vũ khí: cột sáng + hộp xoay + biểu tượng + tên
    const F = TCF25[f.k], y = f.y - 10 + Math.sin(f.bob) * 3, blink = f.t < 3 && Math.sin(now * 14) < 0;
    c.save(); c.globalCompositeOperation = 'lighter';
    const g = c.createLinearGradient(f.x, f.y, f.x, f.y - 90); g.addColorStop(0, hexA(F.col, 0.45)); g.addColorStop(1, hexA(F.col, 0)); c.fillStyle = g; c.fillRect(f.x - 9, f.y - 90, 18, 90);
    c.strokeStyle = hexA(F.col, 0.7); c.lineWidth = 2; c.beginPath(); c.ellipse(f.x, f.y + 4, 22 + Math.sin(now * 4) * 2, 8, 0, 0, Math.PI * 2); c.stroke(); c.restore();
    if (blink) return;
    c.save(); c.translate(f.x, y); c.rotate(Math.sin(now * 1.5 + f.x) * 0.15);
    c.fillStyle = 'rgba(30,27,75,0.95)'; c.strokeStyle = F.col; c.lineWidth = 2.5; c.beginPath(); c.rect(-15, -15, 30, 30); c.fill(); c.stroke();
    c.strokeStyle = hexA(F.col, 0.5); c.lineWidth = 1; c.strokeRect(-11, -11, 22, 22); c.restore();
    drawFormIcon25(c, f.k, f.x, y, 1.05, F.col);
    c.save(); c.font = 'bold 11px sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(15,23,42,0.85)'; c.strokeText(F.n, f.x, y - 22); c.fillStyle = F.col; c.fillText(F.n, f.x, y - 22); c.restore();
}
const _drawW2FxR25 = drawW2Fx;
drawW2Fx = function (now) {
    _drawW2FxR25(now);
    const c = ctx; c.save();
    W23.forEach(z => { if (z && z.kind === 'cubeZone' && (z.tc || z.domain)) drawTcZone25(c, z, now); });
    W25.forEach(f => {
        if (!f) return; const o = players.find(q => q.id === f.owner); if (!o) return; const u = f.T ? 1 - Math.max(0, f.t) / f.T : 0;
        if (f.kind === 'cubeBack') cubeGlyph23(c, f.x, f.y, 13, f.spin * 14, 1);
        else if (f.kind === 'tcBlock') { c.save(); c.translate(f.x, f.y); c.rotate(f.rot); const s = f.s; c.fillStyle = 'rgba(76,29,149,0.85)'; c.fillRect(-s / 2, -s / 2, s, s); c.strokeStyle = '#c4b5fd'; c.lineWidth = 2; c.strokeRect(-s / 2, -s / 2, s, s); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(240,171,252,${0.4 + Math.sin(now * 4 + f.x) * 0.2})`; c.lineWidth = 1; c.strokeRect(-s / 2 + 4, -s / 2 + 4, s - 8, s - 8); c.beginPath(); c.moveTo(-s / 2, -s / 2); c.lineTo(s / 2, s / 2); c.moveTo(s / 2, -s / 2); c.lineTo(-s / 2, s / 2); c.stroke(); c.restore(); }
        else if (f.kind === 'tcWall') { c.save(); c.translate(f.x, f.y); c.rotate(f.a + Math.PI / 2); const k = Math.min(1, f.t * 2, u * 8); c.globalAlpha = k; c.fillStyle = 'rgba(59,130,246,0.45)'; c.fillRect(-f.L / 2, -9, f.L, 18); c.strokeStyle = '#bfdbfe'; c.lineWidth = 2; c.strokeRect(-f.L / 2, -9, f.L, 18); for (let x = -f.L / 2 + 11; x < f.L / 2; x += 22) { c.strokeRect(x - 7, -6, 14, 12); } c.restore(); }
        else if (f.kind === 'tcDrop') drawDrop25(c, f, now);
        else if (f.kind === 'tcShell') { if (f.done) { c.save(); c.globalAlpha = Math.max(0, f.t / 0.4); c.fillStyle = 'rgba(76,29,149,0.4)'; c.beginPath(); c.arc(f.x, f.y, 30, 0, Math.PI * 2); c.fill(); c.restore(); return; } c.save(); c.strokeStyle = 'rgba(240,171,252,0.6)'; c.setLineDash([4, 4]); c.beginPath(); c.arc(f.x, f.y, 70, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); c.restore(); if (f.delay <= 0) { const k = Math.min(1, -f.delay / f.fall); cubeGlyph23(c, f.x, f.y - (1 - k) * 300, 12, now * 6, 1, '#f0abfc'); } }
        else if (f.kind === 'tcDot') { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(244,114,182,${0.8 * (1 - u)})`; c.lineWidth = 2; c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(f.x, f.y); c.stroke(); c.beginPath(); c.arc(f.x, f.y, 10 + Math.sin(now * 20) * 3, 0, Math.PI * 2); c.stroke(); c.restore(); }
        else if (f.kind === 'tcLaser') { const e = players.find(q => q.id === f.tid); if (!e || !okXY25(e)) return; c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(244,114,182,${0.7 * (1 - u)})`; c.lineWidth = 1.5; c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(e.x, e.y); c.stroke(); c.restore(); }
        else if (f.kind === 'jail') { const e = players.find(q => q.id === f.tid); if (!e || !okXY25(e)) return; c.save(); c.strokeStyle = `rgba(240,171,252,${1 - u})`; c.lineWidth = 2; const s = e.radius * 2 + 10; c.strokeRect(e.x - s / 2, e.y - s / 2, s, s); for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(e.x - s / 2 + k * s / 4, e.y - s / 2); c.lineTo(e.x - s / 2 + k * s / 4, e.y + s / 2); c.stroke(); } c.restore(); }
        else if (f.kind === 'snip') { c.save(); c.translate(f.x, f.y); c.rotate(f.a); const k = Math.min(1, u * 3), op = 0.9 * (1 - u); c.strokeStyle = `rgba(248,250,252,${op})`; c.lineWidth = 3; c.lineCap = 'round'; [1, -1].forEach(sd => { c.save(); c.rotate(sd * (0.7 * (1 - k))); c.beginPath(); c.moveTo(-26, 0); c.lineTo(26, 0); c.stroke(); c.restore(); }); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(226,232,240,${op})`; c.lineWidth = 8 * (1 - u); c.beginPath(); c.moveTo(-34, -4); c.lineTo(34, 4); c.stroke(); c.restore(); }
        else if (f.kind === 'cellFx') { c.save(); c.globalCompositeOperation = 'lighter'; const s = f.s * (f.boom ? 0.7 + u * 0.5 : 1); c.fillStyle = `rgba(${f.col},${0.6 * (1 - u)})`; c.fillRect(f.x - s / 2, f.y - s / 2, s, s); c.restore(); }
        else if (f.kind === 'orbFly') { const k = Math.min(1, u), x = f.x0 + (f.x - f.x0) * k, y = f.y0 + (f.y - f.y0) * k - Math.sin(k * Math.PI) * 50; c.save(); c.fillStyle = 'rgba(125,211,252,0.6)'; c.strokeStyle = '#e0f2fe'; c.beginPath(); c.arc(x, y, 9, 0, Math.PI * 2); c.fill(); c.stroke(); c.restore(); }
        else if (f.kind === 'prison') { const pop = Math.min(1, (f.T - f.t) * 5); c.save(); const R = f.R * pop; const g = c.createRadialGradient(f.x - R * 0.3, f.y - R * 0.3, 4, f.x, f.y, R); g.addColorStop(0, 'rgba(224,242,254,0.55)'); g.addColorStop(0.7, 'rgba(56,189,248,0.25)'); g.addColorStop(1, 'rgba(14,116,144,0.45)'); c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y, R, 0, Math.PI * 2); c.fill(); c.strokeStyle = 'rgba(186,230,253,0.9)'; c.lineWidth = 2.5; c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 3; c.beginPath(); c.arc(f.x, f.y, R * 0.8, 3.6, 4.4); c.stroke(); for (let k = 0; k < 5; k++) { const t = now * 1.5 + k * 1.3, rr = R * 0.6 * ((k * 37 % 10) / 10); c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.arc(f.x + Math.cos(t) * rr, f.y + Math.sin(t * 1.3) * rr - ((now * 30 + k * 20) % R) * 0.5, 2 + (k % 2), 0, Math.PI * 2); c.fill(); } c.restore(); }
        else if (f.kind === 'whirl') { const fade = Math.min(1, f.t * 2, (f.T - f.t) * 3); c.save(); c.globalAlpha = fade; const g = c.createRadialGradient(f.x, f.y, 5, f.x, f.y, f.R); g.addColorStop(0, 'rgba(8,47,73,0.55)'); g.addColorStop(0.5, 'rgba(14,116,144,0.3)'); g.addColorStop(1, 'rgba(56,189,248,0.05)'); c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y, f.R, 0, Math.PI * 2); c.fill();
            c.globalCompositeOperation = 'lighter'; for (let arm = 0; arm < 4; arm++) { c.strokeStyle = arm % 2 ? 'rgba(224,242,254,0.55)' : 'rgba(56,189,248,0.6)'; c.lineWidth = 4 - arm * 0.5; c.beginPath(); for (let s = 0; s <= 1; s += 0.04) { const r = f.R * (1 - s), t = arm * Math.PI / 2 + s * 5 + now * 4; c.lineTo(f.x + Math.cos(t) * r, f.y + Math.sin(t) * r); } c.stroke(); }
            c.fillStyle = 'rgba(255,255,255,0.7)'; for (let k = 0; k < 16; k++) { const t = k * 0.39 + now * 2, r = f.R * (0.85 + Math.sin(now * 3 + k) * 0.08); c.beginPath(); c.arc(f.x + Math.cos(t) * r, f.y + Math.sin(t) * r, 2.5, 0, Math.PI * 2); c.fill(); } c.restore(); }
        else if (f.kind === 'geyser') { c.save(); c.globalCompositeOperation = 'lighter'; const H = 140 * Math.sin(Math.min(1, u * 1.4) * Math.PI), w = 30 * (1 - u * 0.5); const g = c.createLinearGradient(f.x, f.y, f.x, f.y - H); g.addColorStop(0, 'rgba(56,189,248,0.8)'); g.addColorStop(1, 'rgba(224,242,254,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(f.x - w, f.y); c.quadraticCurveTo(f.x - w * 0.4, f.y - H * 0.6, f.x, f.y - H); c.quadraticCurveTo(f.x + w * 0.4, f.y - H * 0.6, f.x + w, f.y); c.fill(); c.strokeStyle = `rgba(186,230,253,${1 - u})`; c.lineWidth = 3; c.beginPath(); c.ellipse(f.x, f.y, f.R * u, f.R * u * 0.4, 0, 0, Math.PI * 2); c.stroke(); c.restore(); }
        else if (f.kind === 'gift') { const k = Math.min(1, u), x = f.x0 + (f.x - f.x0) * k, y = f.y0 + (f.y - f.y0) * k - Math.sin(k * Math.PI) * 60; c.save(); c.translate(x, y); c.rotate(k * 6); c.fillStyle = '#f472b6'; c.fillRect(-9, -9, 18, 18); c.fillStyle = '#facc15'; c.fillRect(-2, -9, 4, 18); c.fillRect(-9, -2, 18, 4); c.strokeStyle = '#831843'; c.lineWidth = 1; c.strokeRect(-9, -9, 18, 18); c.restore(); }
        else if (f.kind === 'chick') { drawChick25(c, f.x, f.y - Math.abs(Math.sin(now * 18)) * 4, 1, f.face); }
        else if (f.kind === 'cream') { c.save(); c.globalAlpha = Math.min(1, f.t); c.fillStyle = 'rgba(251,207,232,0.5)'; for (let k = 0; k < 7; k++) { const t = k * 0.9, r = 30 + (k % 3) * 25; c.beginPath(); c.ellipse(f.x + Math.cos(t) * r, f.y + Math.sin(t) * r * 0.7, 18, 10, t, 0, Math.PI * 2); c.fill(); } c.restore(); }
        else if (f.kind === 'glove') { c.save(); c.globalAlpha = 1 - u; c.font = `${30 + u * 40}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🥊', f.x, f.y); c.strokeStyle = '#f87171'; c.lineWidth = 4; c.beginPath(); c.arc(f.x, f.y, 130 * u, 0, Math.PI * 2); c.stroke(); c.restore(); }
        else if (f.kind === 'esCharge') { if (o.hp <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(232,121,249,${0.3 + u * 0.6})`; c.lineWidth = 2 + u * 6; c.setLineDash([12, 8]); c.lineDashOffset = -now * 80; c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(o.x + Math.cos(f.a) * 620, o.y + Math.sin(f.a) * 620); c.stroke(); c.setLineDash([]); const R = 30 * (1 - u) + 6; c.fillStyle = `rgba(240,171,252,${0.3 + u * 0.5})`; c.beginPath(); c.arc(o.x + Math.cos(f.a) * 26, o.y + Math.sin(f.a) * 26, R * 0.5, 0, Math.PI * 2); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 1.5; c.beginPath(); c.arc(o.x + Math.cos(f.a) * 26, o.y + Math.sin(f.a) * 26, R, 0, Math.PI * 2); c.stroke(); c.restore(); }
    });
    players.forEach(p => {
        if (p.hp <= 0 || !okXY25(p)) return;
        if ((p.poly25 || 0) > now25()) { c.save(); c.globalAlpha = 0.85; c.fillStyle = 'rgba(244,114,182,0.25)'; c.beginPath(); c.arc(p.x, p.y, p.radius + 6, 0, Math.PI * 2); c.fill(); c.restore(); drawChick25(c, p.x, p.y - 4 - Math.abs(Math.sin(now * 12)) * 3, 1.8, Math.cos(p.angle || 0) < 0 ? -1 : 1); }
        if ((p.lt25Pud || 0) > now25()) { c.save(); c.fillStyle = 'rgba(56,189,248,0.45)'; c.beginPath(); c.ellipse(p.x, p.y + 6, p.radius + 10, (p.radius + 10) * 0.45, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = 'rgba(224,242,254,0.8)'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(p.x, p.y + 6, (p.radius + 4) * (1 + Math.sin(now * 8) * 0.1), (p.radius + 4) * 0.4, 0, 0, Math.PI * 2); c.stroke(); c.restore(); }
        if (p.cut25 && p.cut25.n > 0 && now25() - p.cut25.t < 4) { c.save(); c.strokeStyle = '#f8fafc'; c.lineWidth = 2; for (let k = 0; k < p.cut25.n; k++) { const x = p.x - 10 + k * 10; c.beginPath(); c.moveTo(x - 3, p.y - p.radius - 14); c.lineTo(x + 3, p.y - p.radius - 6); c.stroke(); } c.restore(); }
        if (isTC(p) && cubeSword23(p)) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(196,181,253,${0.4 + Math.sin(now * 6) * 0.2})`; c.lineWidth = 2; const s = p.radius + 9; c.save(); c.translate(p.x, p.y); c.rotate(now); c.strokeRect(-s, -s, 2 * s, 2 * s); c.restore(); c.restore(); }
    });
    c.restore();
};
// hình 5 dạng của Lập Thể (Tổng Chỉ Huy): vũ khí ghép từ khối năng lượng tím
const _artCubeR25 = ART2.SPACECUBE;
ART2.SPACECUBE = (c, w, r, x0, ch, now, p) => {
    const T = w.tcForm && w.tcForm.k; if (!T) return _artCubeR25(c, w, r, x0, ch, now, p);
    const glow = (x, y, rr, a) => { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(196,181,253,${a})`; c.beginPath(); c.arc(x, y, rr, 0, Math.PI * 2); c.fill(); c.restore(); };
    const blk = (x, y, w2, h2, col) => { c.fillStyle = col || '#5b21b6'; c.fillRect(x, y, w2, h2); c.strokeStyle = '#ddd6fe'; c.lineWidth = 0.7; c.strokeRect(x, y, w2, h2); };
    if (T === 'shield') { c.save(); c.translate(x0 + 12, 0); for (let k = -2; k <= 2; k++) blk(-3, k * 5 - 2.5, 7, 5, k % 2 ? '#4c1d95' : '#6d28d9'); c.restore(); glow(x0 + 14, 0, 14, 0.18 + ch * 0.3); MUZ.SPACECUBE = x0 + 18; return; }
    if (T === 'pistol') { blk(x0 - 1, 0, 5, 7, '#4c1d95'); blk(x0 - 2, -3.5, 16, 5); c.fillStyle = '#f0abfc'; c.fillRect(x0 + 13, -2.5, 2, 3); glow(x0 + 14, -1, 4, 0.4); MUZ.SPACECUBE = x0 + 16; return; }
    if (T === 'ar') { blk(x0 - 6, -2.5, 8, 5, '#4c1d95'); blk(x0 + 2, -3.5, 18, 6); blk(x0 + 6, 2.5, 4, 7, '#4c1d95'); blk(x0 + 20, -2, 8, 3, '#7c3aed'); for (let k = 0; k < 3; k++) glow(x0 + 6 + k * 5, -0.5, 1.5, 0.7); MUZ.SPACECUBE = x0 + 28; return; }
    if (T === 'sniper') { blk(x0 - 8, -2, 10, 4.5, '#4c1d95'); blk(x0 + 2, -3, 14, 5); blk(x0 + 16, -1.5, 22, 2.6, '#7c3aed'); blk(x0 + 5, -7, 9, 3.5, '#312e81'); c.fillStyle = '#f0abfc'; c.fillRect(x0 + 13, -6.5, 1.5, 2.5); glow(x0 + 38, 0, 3 + ch * 3, 0.5); MUZ.SPACECUBE = x0 + 38; return; }
    blk(x0 - 2, -4, 12, 8, '#312e81'); c.fillStyle = '#f472b6'; c.fillRect(x0 + 1, -2, 6, 4); blk(x0 + 10, -1.5, 8, 3, '#7c3aed'); c.strokeStyle = '#f472b6'; c.lineWidth = 1; c.beginPath(); c.moveTo(x0 + 2, -4); c.lineTo(x0 - 2, -11); c.stroke(); glow(x0 - 2, -11, 2.5 + Math.sin(now * 10), 0.8); glow(x0 + 18, 0, 3, 0.6); MUZ.SPACECUBE = x0 + 18;
};
HT.LUUTHUY = ['THIÊN HÀ ĐẢO LƯU', p => ltUlt23(p)];
