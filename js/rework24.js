/** ==================== REWORK 24 — KÍNH HOA THỦY NGUYỆT ====================
 *  Vũ khí đa hình SAO CHÉP. Vũ khí trên tay luôn là 1 BẢN SAO (đối tượng vũ khí thật, mang dấu w.khtn23 = trạng thái gương).
 *  · Nội tại HOA TRONG GƯƠNG: sao chép 1 vũ khí ngẫu nhiên; hết đạn, hoặc 25% sau mỗi đòn (súng tự động 4% mỗi viên) → đổi sang vũ khí khác.
 *    Bản sao không gãy/hết độ bền như vũ khí thường: mọi hao mòn trừ vào "độ bền gương" (80), cạn → gương vỡ.
 *  · TRĂNG TRONG NƯỚC (nút 🌙 / phím 4, giống nút riêng của Ma Đao): mở vùng mặt nước 8 giây, sao chép VŨ KHÍ (cả dạng) và KỸ NĂNG
 *    của kẻ địch gần nhất. Đứng trong vùng: bạn "là kẻ đó nhưng mạnh hơn" (+25% sát thương, −20% sát thương nhận, hết đạn tự nạp,
 *    không tự đổi dạng). Lúc này nút 🌙 thành nút CHUYỂN BỘ KỸ NĂNG: 🪞 bộ của địch ↔ 🌸 bộ riêng Kính Hoa Thủy Nguyệt
 *    (chỉ có khi bạn có thẻ Bậc Thầy / Trang Bị Phụ / Kỹ Thuật Cao; không có thì chỉ sao chép kỹ năng địch).
 *  · Bậc Thầy / Trang Bị Phụ / Kỹ Thuật Cao:
 *      ngoài vùng hoặc bộ 🪞: sao chép — dùng đúng kỹ thuật của vũ khí đang sao chép; trong vùng bộ 🪞 mỗi ô kỹ năng dùng kỹ năng ở ô
 *      tương ứng của địch đã sao chép.
 *      bộ 🌸 (riêng): Bậc Thầy KÍNH HOA TÁN · Trang Bị Phụ THỦY NGUYỆT PHẢN CHIẾU · Kỹ Thuật Cao (độc quyền) MỘNG ẢO KÍNH HOA.
 *  Số sát thương kỹ năng viết theo mốc 200 máu (rework20 tự ×3).
 */
const W24 = [];
const now24 = () => world.time;
WEAPONS.KHTN = { id: 'KHTN', name: 'Kính Hoa Thủy Nguyệt', icon: '🪞', type: 'MELEE', mode: 'charge', chargeTime: 0.5, aim: 'arc', color: '#bae6fd', damage: 30, fireRate: 20, range: 95, durability: 80, maxDurability: 80, moveScale: 1.05, width: 4, len: 26, tier: 3,
    desc: 'Đa hình SAO CHÉP. 🌸 HOA TRONG GƯƠNG (nội tại): trên tay luôn là bản sao 1 vũ khí ngẫu nhiên — hết đạn hoặc 25% sau mỗi đòn sẽ đổi sang vũ khí khác (gương không gãy, chỉ mòn 80 độ bền gương). 🌙 TRĂNG TRONG NƯỚC (nút 🌙 / phím 4): mở vùng mặt nước 8 giây, sao chép VŨ KHÍ & KỸ NĂNG kẻ địch gần nhất — trong vùng bạn là kẻ đó nhưng MẠNH HƠN (+25% sát thương, −20% sát thương nhận, tự nạp đạn, không đổi dạng); bấm 🌙 trong vùng để chuyển 🪞 bộ kỹ năng của địch ↔ 🌸 bộ kỹ năng riêng (cần thẻ Bậc Thầy / Trang Bị Phụ / Kỹ Thuật Cao). Bậc Thầy · Trang Bị Phụ · Kỹ Thuật Cao: sao chép kỹ thuật của vũ khí đang mang; bộ riêng = KÍNH HOA TÁN · THỦY NGUYỆT PHẢN CHIẾU · MỘNG ẢO KÍNH HOA (độc quyền).' };
BASE_WEIGHTS.KHTN = 3;
const KHTN_CARDS24 = ['meleeTech', 'gunMod', 'hightech'];
const isMirror24 = w => !!(w && w.khtn23);
const moonOf24 = p => W24.find(f => f && f.kind === 'moon' && f.owner === p.id);
const inMoon24 = p => { const z = p && moonOf24(p); return !!z && isFinite(p.x) && dist(p.x, p.y, z.x, z.y) < z.R; };
const ownSet24 = p => inMoon24(p) && p.khtnMode24 === 'own';
function khtnPool24() {
    return Object.keys(BASE_WEIGHTS).filter(id => { const W = WEAPONS[id]; return W && id !== 'KHTN' && id !== 'NONE' && !W.robo && (W.type === 'MELEE' || W.type === 'GUN' || W.type === 'SHIELD') && !(typeof PICKER_WEAPONS !== 'undefined' && PICKER_WEAPONS[id]) && !(typeof TAC_WEAPONS !== 'undefined' && TAC_WEAPONS.includes(id)); });
}
function khtnCopyState24(w, src) { // chép cả dạng của vũ khí đa hình
    if (!src) return;
    ['form', 'elem', 'mods', 'ch', 'en23'].forEach(k => { if (src[k] !== undefined) w[k] = Array.isArray(src[k]) ? src[k].slice() : src[k]; });
    try {
        if (w.id === 'LONGSWORD' && typeof lsSet21 === 'function' && src.elem) lsSet21(w, src.elem);
        if (w.id === 'AXEGUN' && typeof agSetForm22 === 'function' && src.form) agSetForm22(w, src.form);
        if (w.id === 'MUONHINH' && typeof mhSet23 === 'function' && src.form >= 0) mhSet23(w, src.form);
        if (w.id === 'LUUTHUY' && typeof ltSet23 === 'function') ltSet23(w, src.form);
        if (w.id === 'ESWORD' && typeof esSet23 === 'function') esSet23(w, src.form);
    } catch (e) { /* bỏ qua dạng lạ */ }
}
let khtnMaking24 = 0;
function khtnMake24(id, p, st, src) {
    const L = khtnPool24(); if (!id || !WEAPONS[id] || id === 'KHTN') id = L[Math.floor(Math.random() * L.length)] || 'KATANA';
    khtnMaking24++; let w; try { w = _makeWeaponR24(id, p); } finally { khtnMaking24--; }
    if (!w) return w;
    w.khtn23 = st || { life: 80 }; khtnCopyState24(w, src);
    if (w.magSize && p && typeof effMag === 'function') w.mag = effMag(p, w);
    return w;
}
const _makeWeaponR24 = makeWeapon;
makeWeapon = function (id, p) { if (id === 'KHTN' && !khtnMaking24) return khtnMake24(null, p); return _makeWeaponR24(id, p); };
function khtnMorph24(p, w, id, src, why) {
    if (!p || !isMirror24(w)) return null;
    const i = p.inventory.indexOf(w); if (i < 0) return null;
    let nid = id; if (!nid) { const L = khtnPool24().filter(q => q !== w.id); nid = L[Math.floor(Math.random() * L.length)]; }
    const nw = khtnMake24(nid, p, w.khtn23, src); if (!nw) return null;
    p.inventory[i] = nw; p.charge = 0; p.cooldown = Math.max(p.cooldown || 0, 8); if (nw.reloading) nw.reloading = false;
    for (let k = 0; k < 12; k++) { const t = Math.random() * 6.28, s = 60 + Math.random() * 160; particles.push({ x: p.x, y: p.y, vx: Math.cos(t) * s, vy: Math.sin(t) * s, life: 0.6, maxLife: 0.6, color: k % 3 ? '#e0f2fe' : '#f9a8d4', size: 2.5, glow: true, drag: 0.9 }); }
    AudioSys.playAt('glass', p.x, p.y, 0.35);
    if (!p.isBot || why) floatText(p.x, p.y - 50, `${why || '🌸 HOA TRONG GƯƠNG'} → ${WEAPONS[nid] ? WEAPONS[nid].icon + ' ' + WEAPONS[nid].name : nid}`, '#f9a8d4', 13);
    if (typeof isPoly === 'function' && isPoly(p)) { p.pmBuffT = world.time + 3; p.st.haste = Math.max(p.st.haste || 0, 1); (p.skills || []).forEach(s => { if (s.cd > 0) s.cd = Math.max(0, s.cd - 1.5); }); }
    return nw;
}

/* ---------- gương không gãy: hao mòn trừ vào độ bền gương ---------- */
const _reduceDurR24 = reduceDurability;
reduceDurability = function (p, wep, amount) {
    if (isMirror24(wep)) {
        const S = wep.khtn23; S.life = (S.life === undefined ? 80 : S.life) - (amount || 0);
        if (S.life <= 0 && p) { const i = p.inventory.indexOf(wep); if (i >= 0) p.inventory[i] = { ...WEAPONS.NONE }; floatText(p.x, p.y - 30, '🪞 GƯƠNG VỠ!', '#f9a8d4', 15); spark(p.x, p.y, '#e0f2fe', 18, 260); AudioSys.playAt('glass', p.x, p.y, 0.7); }
        return;
    }
    return _reduceDurR24(p, wep, amount);
};

/* ---------- đòn đánh: tự đổi dạng ---------- */
const _fireWeaponR24 = fireWeapon;
fireWeapon = function (p, w, ang, charge, enemy) {
    const t0 = p && p.lastFireT, r = _fireWeaponR24(p, w, ang, charge, enemy);
    if (isMirror24(w) && p && p.lastFireT !== t0 && getCurrentWeapon(p) === w && !inMoon24(p)) {
        const ch = w.mode === 'auto' ? 0.04 : 0.25;
        if (Math.random() < ch) p.shotQueue.push({ t: 0.12, fn: () => { const cw = getCurrentWeapon(p); if (p.hp > 0 && cw === w && !inMoon24(p)) khtnMorph24(p, w); } });
    }
    return r;
};
// ném bản sao: vật ném vẫn là vũ khí đã sao chép (không nhặt lại được) — giữ nguyên
// cho phép cầm (Bậc Thầy Đa Hình coi bản sao là vũ khí đa hình; Bậc Thầy Cận Chiến/Tầm Xa không dùng được)
window.addEventListener('load', () => {
    if (typeof POLY_WEPS !== 'undefined' && !POLY_WEPS.includes('KHTN')) POLY_WEPS.push('KHTN');
    if (ADVANTAGES.polyMaster) ADVANTAGES.polyMaster.desc = ADVANTAGES.polyMaster.desc.replace('Kiếm Năng Lượng)', 'Kiếm Năng Lượng · Kính Hoa Thủy Nguyệt)');
    const _wepAllowedR24 = wepAllowed;
    wepAllowed = function (p, w) { if (isMirror24(w)) { if (!w || p.mech || p.air > 0) return false; return p.adv !== 'meleeMaster' && p.adv !== 'rangeMaster'; } return _wepAllowedR24(p, w); };
});

/* ======================================================================================
 *  TRĂNG TRONG NƯỚC
 * ====================================================================================== */
const pName24 = q => (q && (q.name || q.nick)) || ('P' + (q && q.id));
function moonOpen24(p) {
    const w = getCurrentWeapon(p); if (!isMirror24(w)) return;
    const e = enemiesOf(p).filter(q => q.hp > 0 && isFinite(q.x) && isFinite(q.y)).sort((u, v) => dist(p.x, p.y, u.x, u.y) - dist(p.x, p.y, v.x, v.y))[0];
    for (let i = W24.length - 1; i >= 0; i--) { const f = W24[i]; if (f && f.kind === 'moon' && f.owner === p.id) W24.splice(i, 1); }
    const z = { kind: 'moon', owner: p.id, x: p.x, y: p.y, R: 240, t: 8, T: 8, eid: e ? e.id : null, ename: e ? pName24(e) : '', petals: [] };
    for (let k = 0; k < 9; k++) z.petals.push({ a: Math.random() * 6.28, r: 40 + Math.random() * 180, s: 0.2 + Math.random() * 0.4, rot: Math.random() * 6 });
    W24.push(z); p.moonCd24 = 16; p.khtnMode24 = 'enemy';
    if (e) {
        const ew = getCurrentWeapon(e), okW = ew && ew.id !== 'NONE' && WEAPONS[ew.id] && khtnPool24().concat(['VANTUONG', 'MADAO', 'SCISSORS']).includes(ew.id);
        p.khtnCopy24 = { eid: e.id, name: pName24(e), skills: (e.skills || []).map(s => s && s.id), col: e.color };
        if (okW) khtnMorph24(p, w, ew.id, ew, `🌙 TRĂNG TRONG NƯỚC: SAO CHÉP ${pName24(e)}`);
        else floatText(p.x, p.y - 50, `🌙 SAO CHÉP ${pName24(e)} (không có vũ khí — giữ bản sao)`, '#bae6fd', 13);
    } else { p.khtnCopy24 = null; floatText(p.x, p.y - 50, '🌙 TRĂNG TRONG NƯỚC', '#bae6fd', 14); }
    ring(p.x, p.y, 10, 240, '#bae6fd', 0.6, 5); AudioSys.playAt('magic', p.x, p.y, 0.6); AudioSys.playAt('freeze', p.x, p.y, 0.25);
}
function khtnBtn24(p) {
    if (!p || p.hp <= 0) return; const w = getCurrentWeapon(p); if (!isMirror24(w)) return;
    if (inMoon24(p)) {
        if (!KHTN_CARDS24.some(id => has(p, id))) { if (!p.isBot) floatText(p.x, p.y - 34, '🪞 Không có Bậc Thầy / Trang Bị Phụ / Kỹ Thuật Cao — chỉ sao chép kỹ năng địch', '#bae6fd', 11); return; }
        p.khtnMode24 = p.khtnMode24 === 'own' ? 'enemy' : 'own';
        floatText(p.x, p.y - 46, p.khtnMode24 === 'own' ? '🌸 BỘ KỸ NĂNG RIÊNG · KÍNH HOA THỦY NGUYỆT' : `🪞 BỘ KỸ NĂNG CỦA ${p.khtnCopy24 ? p.khtnCopy24.name : 'ĐỊCH'}`, p.khtnMode24 === 'own' ? '#f9a8d4' : '#bae6fd', 13);
        ring(p.x, p.y, 6, 50, p.khtnMode24 === 'own' ? '#f9a8d4' : '#bae6fd', 0.35, 4); AudioSys.playAt('glass', p.x, p.y, 0.3);
        return;
    }
    if (p.moonCd24 > 0) { if (!p.isBot) floatText(p.x, p.y - 30, `🌙 ${Math.ceil(p.moonCd24)}s`, '#94a3b8', 12); return; }
    moonOpen24(p);
}
// Ma Đao bị sao chép không dùng được nút ⚔ riêng (tránh trùng phím 4)
const _mdExR24 = mdExclusive;
mdExclusive = function (p) { if (p && isMirror24(getCurrentWeapon(p))) return; return _mdExR24(p); };
const khtnLocal24 = () => { const me = localPlayer(); if (!me || !['PLAYING', 'KO'].includes(gameState)) return; if (net.role === 'guest') netSend({ t: 'khtnBtn' }); else khtnBtn24(me); };
(function () {
    const b = document.createElement('button'); b.id = 'khtn-moon'; b.textContent = '🌙'; b.title = 'Trăng Trong Nước / đổi bộ kỹ năng (phím 4)';
    b.style.cssText = 'position:fixed;right:18px;bottom:220px;z-index:58;width:54px;height:54px;border-radius:50%;border:2px solid #7dd3fc;background:radial-gradient(circle at 40% 35%,rgba(186,230,253,.35),rgba(12,74,110,.9));color:#f0f9ff;font:800 20px system-ui;display:none;touch-action:manipulation;box-shadow:0 0 14px #7dd3fc66';
    document.body.appendChild(b);
    ['touchstart', 'mousedown'].forEach(ev => b.addEventListener(ev, e => { e.stopPropagation(); e.preventDefault(); khtnLocal24(); }, { passive: false }));
    window.addEventListener('keydown', e => { if (e.repeat || e.code !== 'Digit4') return; const me = localPlayer(); if (me && isMirror24(getCurrentWeapon(me))) khtnLocal24(); });
})();
const _onHostDataR24 = onHostData;
onHostData = function (g, m) { if (m && m.t === 'khtnBtn') { khtnBtn24(players.find(q => q.id === g.id)); return; } return _onHostDataR24(g, m); };

/* ======================================================================================
 *  KỸ NĂNG: sao chép / bộ của địch / bộ riêng
 * ====================================================================================== */
const _castSkillR24 = castSkill;
castSkill = function (p, slot, aimVec) {
    const s = p && p.skills && p.skills[slot], w = p && getCurrentWeapon(p);
    if (s && isMirror24(w) && (s.id === 'meleeTech' || s.id === 'gunMod') && ((typeof isPoly === 'function' && isPoly(p)) || (typeof isKhai27 === 'function' && isKhai27(p)))) { // Bậc Thầy Đa Hình: dùng được ở mọi dạng (người thường: Bậc Thầy chỉ khi bản sao cận chiến, Trang Bị Phụ chỉ khi tầm xa)
        const t0 = w.type; w.type = s.id === 'meleeTech' ? 'MELEE' : 'GUN';
        try { return khtnCast24(p, s, w, slot, aimVec); } finally { if (getCurrentWeapon(p) === w) w.type = t0; }
    }
    return khtnCast24(p, s, w, slot, aimVec);
};
function khtnCast24(p, s, w, slot, aimVec) {
    if (!s || !isMirror24(w) || !inMoon24(p) || s.cd > 0) return _castSkillR24(p, slot, aimVec);
    if (p.khtnMode24 === 'own') { // bộ riêng: chỉ ô Bậc Thầy / Trang Bị Phụ / Kỹ Thuật Cao đổi
        if (!KHTN_CARDS24.includes(s.id)) return _castSkillR24(p, slot, aimVec);
        p._khtnOwn24 = true; try { return _castSkillR24(p, slot, aimVec); } finally { p._khtnOwn24 = false; }
    }
    // bộ của địch: ô kỹ năng thứ i dùng kỹ năng ô thứ i của kẻ bị sao chép
    const C = p.khtnCopy24, eid = C && C.skills && C.skills[slot];
    if (!eid || !CARDS[eid] || typeof CARDS[eid].cast !== 'function' || eid === s.id) return _castSkillR24(p, slot, aimVec);
    const own = s.id; s.id = eid;
    try { return _castSkillR24(p, slot, aimVec); } finally { s.id = own; }
}
const _meleeTechR24 = meleeTechCast;
meleeTechCast = function (p) { if (p && p._khtnOwn24) return khtnPetals24(p); return _meleeTechR24(p); };
const _gunModR24 = gunModCast;
gunModCast = function (p) { if (p && p._khtnOwn24) return khtnReflect24(p); return _gunModR24(p); };
const _weaponSkillR24 = weaponSkill;
weaponSkill = function (p) {
    if (p && p._khtnOwn24) return khtnDream24(p);
    const w = p && getCurrentWeapon(p);
    if (isMirror24(w) && !HT[w.id]) return khtnPetals24(p); // vũ khí sao chép không có Kỹ Thuật Cao riêng → Kính Hoa Tán
    return _weaponSkillR24(p);
};
// Bậc Thầy riêng: KÍNH HOA TÁN — 10 cánh hoa gương xoáy quanh rồi lao vào kẻ địch
function khtnPetals24(p) {
    for (let k = 0; k < 10; k++) W24.push({ kind: 'petal', owner: p.id, x: p.x, y: p.y, a: k * Math.PI / 5, orb: 0.35 + k * 0.03, t: 2.4, sp: 620, dmg: 5, tid: null, rot: Math.random() * 6 });
    AudioSys.playAt('glass', p.x, p.y, 0.6); floatText(p.x, p.y - 50, '🌸 KÍNH HOA TÁN', '#f9a8d4', 15);
}
// Trang Bị Phụ riêng: THỦY NGUYỆT PHẢN CHIẾU — phản đạn 2.5 giây + khiên nước, đẩy nhẹ địch quanh mình
function khtnReflect24(p) {
    p.st.reflect = Math.max(p.st.reflect || 0, 2.5); p.st.shield = Math.max(0, p.st.shield || 0) + 20; p.st.shieldT = Math.max(p.st.shieldT || 0, 3);
    enemiesOf(p).forEach(e => { if (isFinite(e.x) && dist(e.x, e.y, p.x, p.y) < 130 + e.radius) { const a = Math.atan2(e.y - p.y, e.x - p.x); dealDamage(e, 5, p.id, { knock: 380, angle: a }); e.st.slow = Math.max(e.st.slow || 0, 1); } });
    W24.push({ kind: 'mirrorWall', owner: p.id, t: 2.5, T: 2.5 });
    AudioSys.playAt('shield_up', p.x, p.y, 0.6); floatText(p.x, p.y - 50, '🌊 THỦY NGUYỆT PHẢN CHIẾU', '#7dd3fc', 15);
}
// Kỹ Thuật Cao riêng (độc quyền): MỘNG ẢO KÍNH HOA — địch trong vùng trăng bị lật sang ảnh phản chiếu qua tâm vùng, choáng
function khtnDream24(p) {
    const z = moonOf24(p) || { x: p.x, y: p.y, R: 240 };
    enemiesOf(p).forEach(e => {
        if (!isFinite(e.x) || dist(e.x, e.y, z.x, z.y) > z.R + e.radius) return;
        const ox = e.x, oy = e.y, nx = 2 * z.x - e.x, ny = 2 * z.y - e.y;
        if (!pointInObstacle(nx, ny, e.radius) && nx > e.radius && ny > e.radius && nx < MAP_W - e.radius && ny < MAP_H - e.radius) { if (e.travel) { e.travel = null; e.air = 0; e.airH = 0; } e.x = nx; e.y = ny; e.kx = e.ky = 0; }
        W24.push({ kind: 'flip', owner: p.id, x1: ox, y1: oy, x2: e.x, y2: e.y, t: 0.6, T: 0.6 });
        e.stun = Math.max(e.stun || 0, 1.2); dealDamage(e, 20, p.id, { knock: 1 });
        floatText(e.x, e.y - 44, '🌙 MỘNG ẢO', '#bae6fd', 13);
    });
    p.st.invis = Math.max(p.st.invis || 0, 1.5);
    (p.skills || []).forEach(s => { if (s && s.id !== 'hightech' && s.cd > 0) s.cd *= 0.5; });
    W24.push({ kind: 'moonFlash', owner: p.id, x: z.x, y: z.y, R: z.R, t: 0.8, T: 0.8 });
    addShake(7); AudioSys.playAt('magic', z.x, z.y, 0.9); AudioSys.playAt('glass', z.x, z.y, 0.5);
    floatText(p.x, p.y - 56, '🌙 MỘNG ẢO KÍNH HOA', '#f0f9ff', 17);
}
Object.assign(MELEE_P, { KHTN: 'Độ bền gương 120.' });
Object.assign(GUN_P, { KHTN: 'Trăng Trong Nước hồi nhanh hơn 4 giây.' });
const _skillProfileR24 = skillProfile;
skillProfile = function (p, id) {
    const w = getCurrentWeapon(p);
    if (isMirror24(w) && inMoon24(p)) {
        if (p.khtnMode24 === 'own') {
            if (id === 'meleeTech') return { aim: null, shape: 'selfaoe', aoe: 300, col: '249,168,212', tag: '🌸 10 CÁNH HOA GƯƠNG' };
            if (id === 'gunMod') return { aim: null, shape: 'selfaoe', aoe: 130, col: '125,211,252', tag: '🌊 PHẢN ĐẠN 2.5s' };
            if (id === 'hightech') { const z = moonOf24(p); return { aim: null, shape: 'selfaoe', aoe: z ? z.R : 240, col: '240,249,255', tag: '🌙 LẬT ẢNH · CHOÁNG' }; }
        } else if (p.khtnCopy24) { const i = (p.skills || []).findIndex(s => s && s.id === id), eid = i >= 0 && p.khtnCopy24.skills[i]; if (eid && CARDS[eid] && eid !== id) { const r = _skillProfileR24(p, eid); return r ? Object.assign({}, r, { tag: '🪞 ' + (CARDS[eid].name || eid) }) : r; } }
    }
    return _skillProfileR24(p, id);
};
const _ammoTextR24 = ammoText;
ammoText = function (w) { const t = _ammoTextR24(w); return isMirror24(w) ? '🪞' + (t || '') : t; };

/* ---------- mạnh hơn trong vùng Trăng ---------- */
const _dealDamageR24 = dealDamage;
dealDamage = function (target, dmg, attackerId, opts = {}) {
    if (target && attackerId !== -1 && attackerId !== undefined && attackerId !== target.id) {
        const A = players.find(q => q.id === attackerId);
        if (A && isMirror24(getCurrentWeapon(A)) && inMoon24(A)) dmg *= 1.25;
        if (isMirror24(getCurrentWeapon(target)) && inMoon24(target) && !opts.raw) dmg *= 0.8;
    }
    return _dealDamageR24(target, dmg, attackerId, opts);
};

/* ======================================================================================
 *  CẬP NHẬT
 * ====================================================================================== */
const _pushW24 = W24.push.bind(W24);
W24.push = function (...a) { a.forEach(f => { if (f && typeof SRC19 !== 'undefined' && SRC19.skill > 0) f._skill = true; }); return _pushW24(...a); };
function step24(f, dt, now) {
    const o = players.find(q => q.id === f.owner); if (!o) return true;
    if (f.kind === 'moon') {
        f.petals.forEach(q => { q.a += q.s * dt; q.rot += dt; });
        enemiesOf(o).forEach(e => { if (isFinite(e.x) && !(e.air > 0) && dist(e.x, e.y, f.x, f.y) < f.R + e.radius) e.st.slow = Math.max(e.st.slow || 0, 0.15); });
        return f.t <= 0 || o.hp <= 0;
    }
    if (f.kind === 'petal') {
        f.rot += dt * 8;
        if (f.orb > 0) { f.orb -= dt; f.a += dt * 7; f.x = o.x + Math.cos(f.a) * 46; f.y = o.y + Math.sin(f.a) * 46; return false; }
        if (f.tid === null) { const e = enemiesOf(o).filter(q => isFinite(q.x) && q.hp > 0 && dist(q.x, q.y, f.x, f.y) < 420).sort((u, v) => dist(f.x, f.y, u.x, u.y) - dist(f.x, f.y, v.x, v.y))[0]; f.tid = e ? e.id : -1; }
        const e = f.tid >= 0 && players.find(q => q.id === f.tid && q.hp > 0 && isFinite(q.x));
        const tgA = e ? Math.atan2(e.y - f.y, e.x - f.x) : f.a; f.a += Math.max(-7 * dt, Math.min(7 * dt, angleDiff(tgA, f.a)));
        const nx = f.x + Math.cos(f.a) * f.sp * dt, ny = f.y + Math.sin(f.a) * f.sp * dt;
        if (pointInObstacle(nx, ny, 2) || f.t <= 0) return true;
        f.x = nx; f.y = ny;
        const hit = enemiesOf(o).find(q => isFinite(q.x) && !(q.air > 0) && dist(q.x, q.y, f.x, f.y) < q.radius + 8);
        if (hit) { dealDamage(hit, f.dmg, o.id, { knock: 60, angle: f.a }); hit.st.slow = Math.max(hit.st.slow || 0, 0.8); spark(f.x, f.y, '#fbcfe8', 5, 160); return true; }
        return false;
    }
    return f.t <= 0;
}
const _upeR24 = updatePartyExtras;
updatePartyExtras = function (dt) {
    _upeR24(dt);
    const now = now24();
    for (let i = W24.length - 1; i >= 0; i--) {
        const f = W24[i]; if (!f) continue; f.t -= dt;
        const sk = !!f._skill && typeof SRC19 !== 'undefined'; if (sk) SRC19.skill++; let rm = false;
        try { rm = step24(f, dt, now); } finally { if (sk) SRC19.skill--; }
        if (rm) { const j = W24.indexOf(f); if (j >= 0) W24.splice(j, 1); }
    }
    for (let i = players.length - 1; i >= 0; i--) {
        const p = players[i]; if (!p) continue;
        if (p.moonCd24 > 0) p.moonCd24 -= dt * (has(p, 'gunMod') && isMirror24(getCurrentWeapon(p)) ? 1.33 : 1);
        if (p.hp <= 0 || !isFinite(p.x)) continue;
        const w = getCurrentWeapon(p); if (!isMirror24(w)) continue;
        if (has(p, 'meleeTech') && !w.khtn23._mt) { w.khtn23._mt = true; w.khtn23.life = (w.khtn23.life || 80) + 40; }
        // hết đạn: trong vùng Trăng tự nạp, ngoài vùng đổi dạng
        if (w.magSize && w.mag <= 0 && !world.infiniteAmmo) { if (inMoon24(p)) { w.mag = typeof effMag === 'function' ? effMag(p, w) : w.magSize; w.reloading = false; } else if (!p._khtnEmpty24) { p._khtnEmpty24 = true; p.shotQueue.push({ t: 0.15, fn: () => { p._khtnEmpty24 = false; const cw = getCurrentWeapon(p); if (cw === w && p.hp > 0 && cw.mag <= 0) khtnMorph24(p, w, null, null, '🌸 HẾT ĐẠN'); } }); } }
        // bot: dùng Trăng Trong Nước, đổi bộ kỹ năng
        if (p.isBot) {
            const e = enemiesOf(p).find(q => isFinite(q.x) && dist(q.x, q.y, p.x, p.y) < 320);
            if (e && !(p.moonCd24 > 0) && !moonOf24(p) && Math.random() < dt * 2) khtnBtn24(p);
            else if (inMoon24(p) && KHTN_CARDS24.some(id => has(p, id)) && Math.random() < dt * 0.3) khtnBtn24(p);
        }
    }
    // nút 🌙 của người chơi máy này
    const me = localPlayer(), btn = document.getElementById('khtn-moon');
    if (btn) {
        const w = me && me.hp > 0 && getCurrentWeapon(me), show = !!w && isMirror24(w);
        btn.style.display = show ? 'block' : 'none';
        if (show) { const inM = inMoon24(me); btn.textContent = inM ? (me.khtnMode24 === 'own' ? '🌸' : '🪞') : (me.moonCd24 > 0 ? Math.ceil(me.moonCd24) : '🌙'); btn.style.borderColor = inM && me.khtnMode24 === 'own' ? '#f9a8d4' : '#7dd3fc'; }
        const md = document.getElementById('md-ex'); if (md && show) md.style.display = 'none';
        if (show && typeof isTouch !== 'undefined' && isTouch && typeof touchLayout === 'function') { const L = touchLayout(), it = (L.row || []).filter(q => q.k === 'it1' || q.k === 'it2'); if (it.length) { const r = Math.round(Math.max(20, Math.min(27, it[0].r))); btn.style.right = 'auto'; btn.style.bottom = 'auto'; btn.style.left = Math.round(it[0].x - it[0].r - 10 - 2 * r) + 'px'; btn.style.top = Math.round(it[0].y - r) + 'px'; btn.style.width = btn.style.height = 2 * r + 'px'; btn.style.fontSize = Math.round(r * 0.8) + 'px'; } }
    }
};
const _resetR24 = resetPlayerForRound;
resetPlayerForRound = function (p) {
    const r = _resetR24(p);
    p.moonCd24 = 0; p.khtnMode24 = 'enemy'; p.khtnCopy24 = null; p._khtnOwn24 = false; p._khtnEmpty24 = false;
    for (let i = W24.length - 1; i >= 0; i--) if (W24[i] && W24[i].owner === p.id) W24.splice(i, 1);
    return r;
};

/* ======================================================================================
 *  VẼ
 * ====================================================================================== */
function drawMoon24(c, z, now) {
    const fade = Math.min(1, z.t * 1.5, (z.T - z.t) * 3), R = z.R * (0.7 + 0.3 * Math.min(1, (z.T - z.t) * 3));
    c.save(); c.globalAlpha = fade;
    // mặt nước
    let g = c.createRadialGradient(z.x, z.y, 10, z.x, z.y, R);
    g.addColorStop(0, 'rgba(186,230,253,0.32)'); g.addColorStop(0.55, 'rgba(14,116,144,0.22)'); g.addColorStop(1, 'rgba(8,47,73,0.10)');
    c.fillStyle = g; c.beginPath(); c.arc(z.x, z.y, R, 0, Math.PI * 2); c.fill();
    // gợn sóng lan
    c.strokeStyle = 'rgba(224,242,254,0.35)'; c.lineWidth = 1.5;
    for (let k = 0; k < 4; k++) { const r = (now * 40 + k * R / 4) % R; c.globalAlpha = fade * (1 - r / R) * 0.9; c.beginPath(); c.ellipse(z.x, z.y, r, r * 0.92, 0, 0, Math.PI * 2); c.stroke(); }
    c.globalAlpha = fade;
    // bóng trăng tròn dưới nước (lung linh)
    c.save(); c.globalCompositeOperation = 'lighter';
    g = c.createRadialGradient(z.x, z.y, 2, z.x, z.y, 46); g.addColorStop(0, 'rgba(255,255,255,0.75)'); g.addColorStop(0.5, 'rgba(224,242,254,0.35)'); g.addColorStop(1, 'rgba(186,230,253,0)'); c.fillStyle = g; c.beginPath(); c.arc(z.x, z.y, 46, 0, Math.PI * 2); c.fill();
    for (let k = -3; k <= 3; k++) { const y = z.y + k * 7, wv = Math.sin(now * 3 + k) * 6, L = 26 - Math.abs(k) * 4; c.strokeStyle = `rgba(255,255,255,${0.55 - Math.abs(k) * 0.12})`; c.lineWidth = 2; c.beginPath(); c.moveTo(z.x - L + wv, y); c.lineTo(z.x + L + wv, y); c.stroke(); }
    c.restore();
    // cánh hoa trôi trên mặt nước
    z.petals.forEach(q => { const x = z.x + Math.cos(q.a) * q.r, y = z.y + Math.sin(q.a) * q.r * 0.9; c.save(); c.translate(x, y); c.rotate(q.rot); c.fillStyle = 'rgba(249,168,212,0.85)'; for (let j = 0; j < 5; j++) { c.rotate(Math.PI * 2 / 5); c.beginPath(); c.ellipse(0, -4, 2.4, 4.5, 0, 0, Math.PI * 2); c.fill(); } c.fillStyle = '#fde68a'; c.beginPath(); c.arc(0, 0, 1.6, 0, Math.PI * 2); c.fill(); c.restore(); });
    // viền
    c.strokeStyle = `rgba(186,230,253,${0.6 + Math.sin(now * 4) * 0.2})`; c.lineWidth = 2.5; c.setLineDash([10, 8]); c.lineDashOffset = -now * 20; c.beginPath(); c.arc(z.x, z.y, R, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
    if (z.ename) { c.font = 'bold 12px sans-serif'; c.textAlign = 'center'; c.fillStyle = 'rgba(240,249,255,0.85)'; c.fillText(`🌙 ${z.ename}`, z.x, z.y - R - 8); }
    c.restore();
}
function drawPetal24(c, x, y, rot, s, a) { c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha *= a; c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(249,168,212,0.45)'; c.beginPath(); c.arc(0, 0, 9 * s, 0, Math.PI * 2); c.fill(); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#fbcfe8'; c.strokeStyle = '#e0f2fe'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(0, -7 * s); c.quadraticCurveTo(5 * s, 0, 0, 7 * s); c.quadraticCurveTo(-5 * s, 0, 0, -7 * s); c.fill(); c.stroke(); c.restore(); }
const _drawW2FxR24 = drawW2Fx;
drawW2Fx = function (now) {
    _drawW2FxR24(now);
    const c = ctx; c.save();
    W24.forEach(f => { if (f && f.kind === 'moon') drawMoon24(c, f, now); });
    W24.forEach(f => {
        if (!f || f.kind === 'moon') return; const o = players.find(q => q.id === f.owner); if (!o) return; const u = f.T ? 1 - Math.max(0, f.t) / f.T : 0;
        if (f.kind === 'petal') drawPetal24(c, f.x, f.y, f.rot, 1, 1);
        else if (f.kind === 'flip') { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(224,242,254,${0.8 * (1 - u)})`; c.lineWidth = 2; c.setLineDash([4, 6]); c.beginPath(); c.moveTo(f.x1, f.y1); c.lineTo(f.x2, f.y2); c.stroke(); c.setLineDash([]); c.fillStyle = `rgba(186,230,253,${0.5 * (1 - u)})`; c.beginPath(); c.arc(f.x1, f.y1, 14, 0, Math.PI * 2); c.fill(); c.restore(); }
        else if (f.kind === 'moonFlash') { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(f.x, f.y, 4, f.x, f.y, f.R); g.addColorStop(0, `rgba(255,255,255,${0.9 * (1 - u)})`); g.addColorStop(0.4, `rgba(186,230,253,${0.5 * (1 - u)})`); g.addColorStop(1, 'rgba(186,230,253,0)'); c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y, f.R * (0.5 + u * 0.6), 0, Math.PI * 2); c.fill(); c.strokeStyle = `rgba(255,255,255,${1 - u})`; c.lineWidth = 3; c.beginPath(); c.arc(f.x, f.y - 6, 26, 0.6, Math.PI * 2 - 0.6); c.stroke(); c.restore(); }
        else if (f.kind === 'mirrorWall') { if (o.hp <= 0) return; c.save(); c.translate(o.x, o.y); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(125,211,252,${0.5 + Math.sin(now * 12) * 0.2})`; c.lineWidth = 3; c.beginPath(); for (let k = 0; k <= 6; k++) { const t = k * Math.PI / 3 + now; c.lineTo(Math.cos(t) * (o.radius + 12), Math.sin(t) * (o.radius + 12)); } c.stroke(); c.restore(); }
    });
    // người cầm Kính Hoa: lấp lánh gương + trong vùng trăng hiện "là kẻ đó"
    players.forEach(p => {
        if (p.hp <= 0 || !isFinite(p.x) || (p.st && p.st.invis > 0 && p !== localPlayer())) return; const w = getCurrentWeapon(p); if (!isMirror24(w)) return;
        c.save(); c.globalCompositeOperation = 'lighter';
        for (let k = 0; k < 3; k++) { const t = now * 1.6 + k * 2.09; drawPetal24(c, p.x + Math.cos(t) * (p.radius + 9), p.y + Math.sin(t) * (p.radius + 6) - 4, t * 2, 0.6, 0.8); }
        const sx = p.x + Math.sin(now * 2) * p.radius; c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(sx - 4, p.y - p.radius); c.lineTo(sx + 4, p.y + p.radius); c.stroke();
        c.restore();
        if (inMoon24(p) && p.khtnCopy24) { c.save(); c.strokeStyle = `rgba(186,230,253,${0.5 + Math.sin(now * 6) * 0.2})`; c.lineWidth = 2; c.setLineDash([3, 3]); c.beginPath(); c.arc(p.x, p.y, p.radius + 5, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); c.font = 'bold 10px sans-serif'; c.textAlign = 'center'; c.fillStyle = p.khtnMode24 === 'own' ? '#f9a8d4' : '#bae6fd'; c.fillText(`${p.khtnMode24 === 'own' ? '🌸' : '🪞'} ${p.khtnCopy24.name}+`, p.x, p.y + p.radius + 16); c.restore(); }
    });
    c.restore();
};
// hình KHTN (vật phẩm trên đất / hòm): gương cầm tay có hoa
ART2.KHTN = (c, w, r, x0, ch, now, p) => {
    metal(c, x0 - 4, -1.6, 12, 3.2, '#a16207', 1);
    c.save(); c.translate(x0 + 16, 0);
    const g = c.createRadialGradient(-2, -2, 1, 0, 0, 9); g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, '#bae6fd'); g.addColorStop(1, '#0369a1'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 9, 8, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#ca8a04'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#f9a8d4'; for (let k = 0; k < 5; k++) { const t = k * Math.PI * 2 / 5 + now; c.beginPath(); c.arc(Math.cos(t) * 3, Math.sin(t) * 3, 1.8, 0, Math.PI * 2); c.fill(); }
    c.restore(); MUZ.KHTN = x0 + 24;
};

/* ---------- lưới an toàn: ánh ống ngắm Sniper (edge.js) với người chưa có toạ độ / góc hỏng ---------- */
const _drawScopeGlintsR24 = drawScopeGlints;
drawScopeGlints = function (zoom) {
    const off = [];
    players.forEach(p => { const a = p.aimAngle !== undefined ? p.aimAngle : p.angle; if (p.aiming && (!isFinite(p.x) || !isFinite(p.y) || !isFinite(a) || !isFinite(p.charge || 0))) { off.push(p); p.aiming = false; } });
    try { return _drawScopeGlintsR24(zoom); } finally { off.forEach(p => { p.aiming = true; }); }
};

/* ---------- ném bản sao: mảnh gương bay đi, Kính Hoa vẫn ở lại và đổi sang vũ khí khác (−15 độ bền gương) ---------- */
const _throwWeaponR24 = throwWeapon;
throwWeapon = function (p, wep, enemy) {
    if (p && isMirror24(wep)) {
        const i = p.inventory.indexOf(wep); if (i < 0) return _throwWeaponR24(p, wep, enemy);
        if (wep.magSize && wep.mag <= 0 && !p.bThrown) { khtnMorph24(p, wep, null, null, '🌸 HẾT ĐẠN'); return; } // tự ném khi hết đạn → chỉ đổi dạng
        const r = _throwWeaponR24(p, wep, enemy); // vật ném bay đi như thường, ô vũ khí thành NONE
        const S = wep.khtn23; S.life = (S.life || 80) - 15;
        if (S.life > 0 && p.inventory[i] && p.inventory[i].id === 'NONE') { p.inventory[i] = wep; khtnMorph24(p, wep, null, null, '🪞 NÉM BẢN SAO'); }
        return r;
    }
    return _throwWeaponR24(p, wep, enemy);
};
