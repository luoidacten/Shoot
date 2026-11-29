/** ==================== REWORK 27 ====================
 *  1) Sửa hạn chế: ĐỒNG BỘ ONLINE các mảng hiệu ứng riêng (W3, W6…W26, USK) + trạng thái mới của người chơi (pha Lãnh Địa…)
 *     sang máy khách; Lãnh Địa 30 GIÂY hết giờ NỔ giết tất cả, có HIỆU ỨNG CHUYỂN khi vào/ra; Bản Đồ Lập Thể gọn trên điện thoại.
 *  2) 3 thẻ độc quyền mới (như Sát Thủ 7 / Tổng Chỉ Huy): KHẢI (Kính Hoa Thủy Nguyệt) · RẤT RẤT NHIỀU HỖN LOẠN??? (Muôn Hình)
 *     · ÁM NHẪN (Katana + Phi Tiêu).
 *  3) Vũ khí mới: TRẢM MÃ ĐAO · NÁ CAO SU · LÔI PHONG THƯƠNG (ném 1 lần).
 *  4) Muôn Hình: hình vẽ tay 10 dạng, KTC GACHA 1–20 lần · Lưu Thủy: hiệu ứng nước đẹp hơn, Phi Đao bóng nước rõ ràng.
 */
const W27 = [];
const now27 = () => world.time;
const ok27 = e => !!e && isFinite(e.x) && isFinite(e.y);
const _pushW27 = W27.push.bind(W27);
W27.push = function (...a) { a.forEach(f => { if (f && typeof SRC19 !== 'undefined' && SRC19.skill > 0) f._skill = true; }); return _pushW27(...a); };

/* ======================================================================================
 *  1a) ĐỒNG BỘ ONLINE
 * ====================================================================================== */
const FX_ARR27 = () => ({ W3: typeof W3 !== 'undefined' ? W3 : null, W6, W7, W8, W9, W10, W11, W12, W13, W17, W21, W22, W23, W24, W25, W26, W27, USK: typeof USK !== 'undefined' ? USK : null });
const FX_SKIP27 = { zone: 1, wid: 1, held: 1, hit: 1, trap: 1, ripple: 1, fn: 1, land: 1 };
function fxClean27(v, d) { // bản sao nông, an toàn để gửi (bỏ Set / tham chiếu / hàm)
    if (v === null || typeof v !== 'object') return typeof v === 'function' ? undefined : (typeof v === 'number' ? Math.round(v * 100) / 100 : v);
    if (v instanceof Set || v instanceof Map) return [];
    if (Array.isArray(v)) return d > 2 ? [] : v.slice(0, 40).map(x => fxClean27(x, d + 1));
    if (d > 2) return undefined;
    if (v.inventory || v.skills || (v.durability !== undefined && v.type)) return undefined; // người chơi / vũ khí
    const o = {}; for (const k in v) { if (FX_SKIP27[k]) continue; const c = fxClean27(v[k], d + 1); if (c !== undefined) o[k] = c; } return o;
}
const SNAP_KEYS27 = ['phase26', 'poly25', 'lt25Pud', 'ltDive26', 'esFort26', 'giant26', 'dance26', 'bub23', 'cut25', 'staffKi26', 'uziHeat26', 'mhShark23', 'esOver23', 'uziDual23', 'cubePow23', 'ninHide27', 'chaosN27', 'khaiSt27', 'tcCd25', 'domainUsed25', 'moonCd24', 'khtnMode24', 'khtnCopy24', 'gacha27'];
const _snapPlayerR27 = snapPlayer;
snapPlayer = function (p) { const o = _snapPlayerR27(p); const x = {}; SNAP_KEYS27.forEach(k => { if (p[k] !== undefined) x[k] = fxClean27(p[k], 1); }); o.x27 = x; return o; };
const _buildSnapshotR27 = buildSnapshot;
buildSnapshot = function () { const s = _buildSnapshotR27(); const A = FX_ARR27(), fx = {}; for (const k in A) if (A[k] && A[k].length) fx[k] = A[k].map(f => fxClean27(f, 0)); s.fx27 = fx; return s; };
const _applySnapshotR27 = applySnapshot;
applySnapshot = function (s) {
    const r = _applySnapshotR27(s);
    try {
        players.forEach(p => { if (p.x27) { SNAP_KEYS27.forEach(k => { p[k] = p.x27[k]; }); p.x27 = null; } });
        if (s && s.fx27) { const A = FX_ARR27(); for (const k in A) { const arr = A[k]; if (!arr) continue; arr.length = 0; (s.fx27[k] || []).forEach(f => { if (f) { if (f.kind === 'timeField' && !Array.isArray(f.frozen)) f.frozen = []; arr.push(f); } }); } }
    } catch (e) { console.error(e); }
    return r;
};

/* ======================================================================================
 *  1b) LÃNH ĐỊA 30 GIÂY + HIỆU ỨNG CHUYỂN
 * ====================================================================================== */
const _tcDomainR27 = tcDomain25;
tcDomain25 = function (p) {
    const r = _tcDomainR27(p);
    if (r) { const z = cubeZone23(p); if (z && z.domain) { z.domain.t = 30; z.T = z.t = 31; } }
    return r;
};
if (CARDS.grandCmd) CARDS.grandCmd.desc = CARDS.grandCmd.desc.replace('60 giây chưa phân thắng bại thì CẢ HAI cùng chết', '30 giây chưa phân thắng bại thì lãnh địa NỔ, giết tất cả bên trong');
if (ADVANTAGES.tcAdv && CARDS.grandCmd) ADVANTAGES.tcAdv.desc = CARDS.grandCmd.desc;
const _domTickR27 = tcDomainTick25;
tcDomainTick25 = function (z, o, dt, now) {
    const D = z.domain, last = D && D.t - dt <= 0;
    if (last) { W27.push({ kind: 'domBoom', owner: o.id, x: z.x, y: z.y, R: z.h * 1.4, t: 1.2, T: 1.2, ph: D.ph }); }
    return _domTickR27(z, o, dt, now);
};
// hiệu ứng chuyển cho người chơi máy này: vào / ra không gian riêng
let phaseFx27 = null, lastPhase27 = 0;
function drawPhaseFx27() {
    const me = localPlayer(), ph = me ? (me.phase26 || 0) : 0;
    if (ph !== lastPhase27) { phaseFx27 = { kind: ph ? 'in' : 'out', t0: performance.now() / 1000 }; lastPhase27 = ph; }
    if (!phaseFx27) return;
    const u = (performance.now() / 1000 - phaseFx27.t0) / 1.1; if (u >= 1) { phaseFx27 = null; return; }
    const c = ctx, W = c.canvas.width, H = c.canvas.height, cx = W / 2, cy = H / 2, M = Math.max(W, H);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    if (phaseFx27.kind === 'in') {
        const k = u < 0.45 ? u / 0.45 : 1 - (u - 0.45) / 0.55; // khối khép lại rồi mở ra
        c.fillStyle = `rgba(30,10,60,${0.85 * k})`; c.fillRect(0, 0, W, H);
        c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 6; i++) { const s = M * (1.2 - Math.min(1, u * 1.8) * 0.9) * (1 - i * 0.12); c.strokeStyle = `rgba(196,181,253,${(0.8 - i * 0.1) * k})`; c.lineWidth = 3 + i; c.save(); c.translate(cx, cy); c.rotate(u * 2 + i * 0.15); c.strokeRect(-s / 2, -s / 2, s, s); c.restore(); }
        c.globalCompositeOperation = 'source-over'; c.globalAlpha = Math.min(1, k * 1.5);
        c.font = `900 ${Math.round(M * 0.035)}px system-ui,sans-serif`; c.textAlign = 'center'; c.fillStyle = '#f5d0fe'; c.strokeStyle = 'rgba(0,0,0,0.6)'; c.lineWidth = 5;
        c.strokeText('⚔ LÃNH ĐỊA BÀNH TRƯỚNG', cx, cy); c.fillText('⚔ LÃNH ĐỊA BÀNH TRƯỚNG', cx, cy);
        c.font = `700 ${Math.round(M * 0.018)}px system-ui,sans-serif`; c.fillStyle = '#fecaca'; c.fillText('SOLO 1 vs 1 · 30 giây · hết giờ lãnh địa NỔ', cx, cy + M * 0.035);
    } else {
        c.fillStyle = `rgba(255,255,255,${0.7 * (1 - u)})`; c.fillRect(0, 0, W, H);
        c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(196,181,253,${1 - u})`; c.lineWidth = 3;
        for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r0 = M * 0.1 * u, r1 = M * (0.2 + u * 0.7); c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); c.lineTo(cx + Math.cos(a + 0.05) * r1, cy + Math.sin(a + 0.05) * r1); c.stroke(); }
    }
    c.restore();
}
const _drawR27 = draw;
draw = function () { const r = _drawR27(); try { drawPhaseFx27(); } catch (e) { console.error(e); } return r; };

/* ======================================================================================
 *  1c) BẢN ĐỒ LẬP THỂ — gọn trên điện thoại (màn ngang thấp: lưới bên trái, nút bên phải)
 * ====================================================================================== */
(function () {
    const st = document.createElement('style');
    st.textContent = `@media (max-height:540px){
#tc-hud .box{width:min(680px,96vw);max-height:96vh;padding:8px 10px;display:grid;grid-template-columns:min(78vh,300px) 1fr;column-gap:12px;row-gap:6px;align-items:start}
#tc-hud h2{grid-column:1/-1;font-size:14px;margin:0}#tc-hud .sub{grid-column:1/-1;margin:0;font-size:10px}
#tc-hud .grid{grid-column:1;grid-row:3/span 3;width:min(78vh,300px);height:min(78vh,300px);aspect-ratio:auto;padding:4px;gap:3px}
#tc-hud .tabs{grid-column:2;grid-row:3;grid-template-columns:1fr;gap:5px;margin:0}#tc-hud .tab{padding:9px 6px;font-size:13px}
#tc-hud .hint{grid-column:2;grid-row:4;text-align:left;margin:0}#tc-hud .bar{grid-column:2;grid-row:5;margin:0;flex-wrap:wrap}
#tc-hud .go,#tc-hud .x{padding:12px 16px;font-size:14px}#tc-hud .c{font-size:12px}}
@media (max-width:420px){#tc-hud .box{padding:10px}#tc-hud .tab{font-size:11px}}
#tc-hud .c{touch-action:manipulation;-webkit-tap-highlight-color:transparent}#tc-hud button{touch-action:manipulation}`;
    document.head.appendChild(st);
})();

/* ======================================================================================
 *  2) 3 THẺ ĐỘC QUYỀN MỚI
 * ====================================================================================== */
const EXCL27 = {
    khai: { adv: 'khaiAdv', icon: '🪞', name: 'Khải', weps: ['KHTN', 'KHTN'], ok: w => isMirror24(w),
        desc: 'Chỉ xuất hiện ở LẦN CHỌN ĐẦU TIÊN. Vũ khí chính: 2 túi KÍNH HOA THỦY NGUYỆT (không gãy, không ném, không nhặt vũ khí khác). Có sẵn Bậc Thầy · Trang Bị Phụ · Kỹ Thuật Cao, dùng được với MỌI bản sao. Nội tại CHÂN TRUYỀN KÍNH HOA: Trăng Trong Nước hồi nhanh gấp đôi, vùng rộng hơn và lâu hơn; mỗi lần đổi bản sao +1 ÁNH GƯƠNG (tối đa 5, mỗi tầng +6% sát thương); khi bị đánh có 25% tan thành ẢO ẢNH né đòn (tốn 1 tầng). +100 máu. ⚠ Xoá lợi thế hiện tại, không bao giờ được chọn nâng cấp.' },
    chaos: { adv: 'chaosAdv', icon: '🎲', name: 'Rất Rất Nhiều Hỗn Loạn???', weps: ['MUONHINH', 'MUONHINH'], ok: w => w.id === 'MUONHINH',
        desc: 'Chỉ xuất hiện ở LẦN CHỌN ĐẦU TIÊN. Vũ khí chính: 2 túi MUÔN HÌNH VẠN TRẠNG (không gãy, không ném). Có sẵn Bậc Thầy · Trang Bị Phụ · Kỹ Thuật Cao, dùng được ở MỌI dạng. Nội tại HỖN LOẠN VÔ BIÊN: cứ 4 giây tự biến hình; mỗi lần biến hình tung XÚC XẮC HỖN LOẠN (1 trong 6: mưa kẹo hồi máu · pháo hoa · đổi chỗ với địch · tăng tốc · khiên bong bóng · gió lốc); đòn đánh có 12% gây trạng thái ngẫu nhiên; Kỹ Thuật Cao gacha ít nhất 5 lần. +100 máu. ⚠ Xoá lợi thế hiện tại, không bao giờ được chọn nâng cấp.' },
    ninja: { adv: 'ninjaAdv', icon: '🥷', name: 'Ám Nhẫn', weps: ['KATANA', 'SHURIKEN'], ok: w => w.id === 'KATANA' || w.id === 'SHURIKEN',
        desc: 'Chỉ xuất hiện ở LẦN CHỌN ĐẦU TIÊN. Vũ khí: KATANA + PHI TIÊU (không gãy, không ném, phi tiêu không bao giờ cạn). Có sẵn Bậc Thầy · Trang Bị Phụ · Kỹ Thuật Cao. Nội tại NHẪN THUẬT: đứng ngoài giao tranh 1.5 giây → ẨN THÂN, đòn đầu tiên khi ra tay ×1.6 (ÁM SÁT); phi tiêu trúng gắn ÁM ẤN — chém Katana vào kẻ có Ám Ấn thì dịch chuyển ra SAU LƯNG nó, đòn đó +30%; cứ 3 nhát Katana trúng hồi đầy băng phi tiêu; chạy nhanh hơn 8%. +100 máu. ⚠ Xoá lợi thế hiện tại, không bao giờ được chọn nâng cấp.' }
};
const EXCL_IDS27 = Object.keys(EXCL27);
EXCL_IDS27.forEach(id => { const E = EXCL27[id]; defP(id + 'Card', E.icon, E.name, E.desc, p => { if (id === 'ninja') p.moveMult *= 1.08; }); CARDS[id + 'Card'].masterOnly = true; ADVANTAGES[E.adv] = { icon: E.icon, name: E.name, desc: E.desc, exclusive: true }; });
const exclOf27 = p => { if (!p || !p.build) return null; for (const id of EXCL_IDS27) if (p.build.includes(id + 'Card')) return id; return null; };
const isKhai27 = p => exclOf27(p) === 'khai', isChaos27 = p => exclOf27(p) === 'chaos', isNinja27 = p => exclOf27(p) === 'ninja';
const ALL_EXCL27 = ['seven', 'commander', 'grandCmd', 'khaiCard', 'chaosCard', 'ninjaCard'];
function exclArm27(p) {
    const k = exclOf27(p); if (!k) return; const E = EXCL27[k], inv = p.inventory || [];
    const ok = inv.length === 2 && inv.every(w => w && E.ok(w)) && (k !== 'ninja' || (inv.some(w => w.id === 'KATANA') && inv.some(w => w.id === 'SHURIKEN')));
    if (!ok) { p.inventory = E.weps.map(id => _makeWeaponX27(id, p)); p.weaponIdx = 0; }
}
const _makeWeaponX27 = makeWeapon;
makeWeapon = function (id, p) { const k = exclOf27(p); if (k && id && id !== 'NONE' && !EXCL27[k].weps.includes(id)) id = k === 'ninja' ? ((WEAPONS[id] && WEAPONS[id].type === 'GUN') ? 'SHURIKEN' : 'KATANA') : EXCL27[k].weps[0]; return _makeWeaponX27(id, p); };
const _wepAllowedX27 = wepAllowed;
wepAllowed = function (p, w) { const k = exclOf27(p); if (k && w && w.id !== 'NONE' && !EXCL27[k].ok(w)) return false; return _wepAllowedX27(p, w); };
const _reduceDurX27 = reduceDurability;
reduceDurability = function (p, wep, amount) { const k = exclOf27(p); if (k && wep && EXCL27[k].ok(wep)) return; return _reduceDurX27(p, wep, amount); };
const _throwWeaponX27 = throwWeapon;
throwWeapon = function (p, wep, enemy) { if (exclOf27(p)) return; return _throwWeaponX27(p, wep, enemy); };
const _applyBuildX27 = applyBuild;
applyBuild = function (p) {
    const k = exclOf27(p);
    if (k) {
        const cid = k + 'Card'; p.build = p.build.filter(id => id === cid || (CARDS[id] && CARDS[id].kind !== 'S'));
        ['meleeTech', 'gunMod', 'hightech'].forEach(c => { if (!p.build.includes(c)) p.build.push(c); });
        const want = EXCL27[k].adv; if (p.adv !== want) { const old = ADVANTAGES[p.adv]; p.advOld = p.adv; p.adv = want; p.minimap = false; if (['PLAYING', 'AUG_DONE', 'COUNTDOWN'].includes(gameState) && ok27(p)) floatText(p.x, p.y - 70, `${old ? old.icon + ' ' + old.name + ' → ' : ''}${EXCL27[k].icon} ${EXCL27[k].name}`, '#fde68a', 13); }
    }
    const r = _applyBuildX27(p); exclArm27(p);
    if (k && p.maxHp > 1) { p.maxHp += 100; p.hp = p.maxHp; p.ghostHp = p.maxHp; }
    return r;
};
const _skipsPickX27 = skipsPick;
skipsPick = function (p) { return !!exclOf27(p) || _skipsPickX27(p); };
const _cardsForPickX27 = cardsForPick;
cardsForPick = function (p, kind, n) {
    const out = _cardsForPickX27(p, kind, n);
    if (kind === 'build' && pickCount === 0 && !(p.build || []).length && !out.some(id => ALL_EXCL27.includes(id)) && !['polyMaster', 'weaponMaster', 'rangeMaster', 'meleeMaster'].includes(p.adv) && Math.random() < 0.3 && out.length) out[Math.floor(Math.random() * out.length)] = EXCL_IDS27[Math.floor(Math.random() * 3)] + 'Card';
    return out;
};
const _cardClassX27 = cardClass;
cardClass = function (id, kind, owned) { if (EXCL_IDS27.some(k => k + 'Card' === id) && kind !== 'stat') return 'skill legend'; return _cardClassX27(id, kind, owned); };
// Hỗn Loạn: Bậc Thầy & Trang Bị Phụ dùng được ở mọi dạng của Muôn Hình
const _castSkillX27 = castSkill;
castSkill = function (p, slot, aimVec) {
    const s = p && p.skills && p.skills[slot], w = p && getCurrentWeapon(p);
    if (s && w && w.id === 'MUONHINH' && isChaos27(p) && (s.id === 'meleeTech' || s.id === 'gunMod')) { const t0 = w.type; w.type = s.id === 'meleeTech' ? 'MELEE' : 'GUN'; try { return _castSkillX27(p, slot, aimVec); } finally { if (getCurrentWeapon(p) === w) w.type = t0; } }
    return _castSkillX27(p, slot, aimVec);
};

/* ---------- KHẢI ---------- */
const _moonOpenR27 = moonOpen24;
moonOpen24 = function (p) {
    const r = _moonOpenR27(p);
    if (isKhai27(p)) { p.moonCd24 = 8; const z = moonOf24(p); if (z) { z.R = 320; z.t = z.T = 12; } }
    return r;
};
const _khtnMorphR27 = khtnMorph24;
khtnMorph24 = function (p, w, id, src, why) {
    const nw = _khtnMorphR27(p, w, id, src, why);
    if (nw && isKhai27(p)) { const s0 = p.khaiSt27 || 0; p.khaiSt27 = Math.min(5, s0 + 1); if (p.khaiSt27 > s0 && !p.isBot) floatText(p.x, p.y - 70, `🪞 ÁNH GƯƠNG ×${p.khaiSt27}`, '#e0f2fe', 12); }
    return nw;
};
/* ---------- HỖN LOẠN ---------- */
const CHAOS27 = [
    ['🍬', 'MƯA KẸO', '#f472b6', p => { p.hp = Math.min(p.maxHp, p.hp + 6 * HEALK); }],
    ['🎆', 'PHÁO HOA', '#facc15', p => { enemiesOf(p).forEach(e => { if (ok27(e) && dist(e.x, e.y, p.x, p.y) < 150 + e.radius) dealDamage(e, 22, p.id, { knock: 260, angle: Math.atan2(e.y - p.y, e.x - p.x) }); }); for (let i = 0; i < 24; i++) { const t = Math.random() * 6.28, s = 120 + Math.random() * 260; particles.push({ x: p.x, y: p.y, vx: Math.cos(t) * s, vy: Math.sin(t) * s, life: 0.8, maxLife: 0.8, color: ['#facc15', '#f472b6', '#60a5fa', '#4ade80'][i % 4], size: 3, glow: true, drag: 0.92 }); } AudioSys.playAt('explosion', p.x, p.y, 0.35); }],
    ['🔀', 'ĐỔI CHỖ', '#a78bfa', p => { const e = enemiesOf(p).filter(q => ok27(q) && !(q.air > 0) && dist(q.x, q.y, p.x, p.y) < 420)[0]; if (!e) return; const x = p.x, y = p.y; p.x = e.x; p.y = e.y; e.x = x; e.y = y; e.stun = Math.max(e.stun || 0, 0.4); AudioSys.playAt('teleport', p.x, p.y, 0.5); }],
    ['💨', 'TĂNG TỐC', '#67e8f9', p => { p.st.haste = Math.max(p.st.haste || 0, 2); }],
    ['🫧', 'KHIÊN BONG BÓNG', '#a5f3fc', p => { p.st.shield = Math.max(0, p.st.shield || 0) + 30; p.st.shieldT = Math.max(p.st.shieldT || 0, 3); }],
    ['🌪️', 'GIÓ LỐC', '#e5e7eb', p => { enemiesOf(p).forEach(e => { if (ok27(e) && dist(e.x, e.y, p.x, p.y) < 170 + e.radius) { e.kx += Math.cos(Math.atan2(e.y - p.y, e.x - p.x)) * 600; e.ky += Math.sin(Math.atan2(e.y - p.y, e.x - p.x)) * 600; } }); ring(p.x, p.y, 10, 170, '#e5e7eb', 0.4, 6); }]
];
const _mhMorphR27 = mhMorph23;
mhMorph23 = function (p, w) {
    const r = _mhMorphR27(p, w);
    if (p && isChaos27(p) && p.hp > 0) { const C = CHAOS27[Math.floor(Math.random() * CHAOS27.length)]; try { C[3](p); } catch (e) { console.error(e); } p.chaosN27 = (p.chaosN27 || 0) + 1; W27.push({ kind: 'dice', owner: p.id, ic: C[0], col: C[2], t: 0.9, T: 0.9 }); floatText(p.x, p.y - 72, `🎲 ${C[0]} ${C[1]}`, C[2], 13); }
    return r;
};
/* ---------- ÁM NHẪN ---------- */
const _starHitR27 = starHit;
starHit = function (o, e, f) { const r = _starHitR27(o, e, f); if (o && e && isNinja27(o) && e.hp > 0) { e.ninMark27 = { by: o.id, until: now27() + 5 }; } return r; };
/* ---------- sát thương: Ánh Gương / ảo ảnh né · Hỗn Loạn trạng thái · Ám Sát · Ám Ấn ---------- */
let ninBusy27 = false;
const _dealDamageX27 = dealDamage;
dealDamage = function (target, dmg, attackerId, opts = {}) {
    const now = now27(), A = attackerId !== -1 && attackerId !== undefined && players.find(q => q.id === attackerId);
    if (target && A && A !== target && !opts.raw) {
        if (isKhai27(A)) dmg *= 1 + 0.06 * (A.khaiSt27 || 0);
        if (isKhai27(target) && (target.khaiSt27 || 0) > 0 && Math.random() < 0.25 && ok27(target)) { // ẢO ẢNH
            target.khaiSt27--; const a = Math.random() * 6.28, x0 = target.x, y0 = target.y, s = umbFreeSpot(target, target.x + Math.cos(a) * 70, target.y + Math.sin(a) * 70);
            target.x = s.x; target.y = s.y; afterImages(target, x0, y0, s.x, s.y, 3, '#e0f2fe'); W27.push({ kind: 'mirrorShard', owner: target.id, x: x0, y: y0, t: 0.5, T: 0.5 }); floatText(x0, y0 - 40, '🪞 ẢO ẢNH', '#e0f2fe', 13); AudioSys.playAt('glass', x0, y0, 0.4); return;
        }
        if (isNinja27(A)) {
            if (A.ninHide27 || (A.ninAmbush27 || 0) > now) { dmg *= 1.6; A.ninHide27 = false; A.ninAmbush27 = 0; A.st.invis = 0; floatText(target.x, target.y - 46, '🥷 ÁM SÁT!', '#a78bfa', 14); }
            const wk = getCurrentWeapon(A), M = target.ninMark27;
            if (opts.melee && wk && wk.id === 'KATANA' && M && M.by === A.id && M.until > now && !ninBusy27 && ok27(target)) {
                target.ninMark27 = null; dmg *= 1.3; const a = Math.atan2(A.y - target.y, A.x - target.x) + Math.PI, s = umbFreeSpot(A, target.x + Math.cos(a) * (target.radius + A.radius + 8), target.y + Math.sin(a) * (target.radius + A.radius + 8));
                const x0 = A.x, y0 = A.y; place23(A, s.x, s.y); afterImages(A, x0, y0, A.x, A.y, 4, '#a78bfa'); A.angle = Math.atan2(target.y - A.y, target.x - A.x); floatText(target.x, target.y - 52, '⭐ ÁM ẤN · SAU LƯNG', '#c4b5fd', 13); AudioSys.playAt('teleport', A.x, A.y, 0.4);
            }
        }
    }
    const h0 = target ? target.hp : 0, r = _dealDamageX27(target, dmg, attackerId, opts);
    if (target && A && A !== target && target.hp < h0) {
        if (isChaos27(A) && (opts.melee || opts.bullet) && Math.random() < 0.12) { const k = Math.floor(Math.random() * 4); if (k === 0) target.st.slow = Math.max(target.st.slow || 0, 1.5); else if (k === 1) target.st.blind = Math.max(target.st.blind || 0, 1.2); else if (k === 2) { target.st.silence = Math.max(target.st.silence || 0, 1.5); (target.skills || []).forEach(s => { if (s) s.cd = Math.max(s.cd, 1.5); }); } else if (!target.pyro) { target.st.burn = Math.max(target.st.burn || 0, 2); target.st.burnBy = A.id; } floatText(target.x, target.y - 30, ['🐌', '🙈', '🔇', '🔥'][k], '#f472b6', 12); }
        if (isNinja27(A) && opts.melee) { const wk = getCurrentWeapon(A); if (wk && wk.id === 'KATANA') { A.ninHits27 = (A.ninHits27 || 0) + 1; if (A.ninHits27 >= 3) { A.ninHits27 = 0; const st = A.inventory.find(q => q && q.id === 'SHURIKEN'); if (st) { st.mag = typeof effMag === 'function' ? effMag(A, st) : st.magSize; st.reloading = false; floatText(A.x, A.y - 40, '⭐ NẠP ĐẦY PHI TIÊU', '#cbd5e1', 11); } } } }
    }
    return r;
};

/* ======================================================================================
 *  3) VŨ KHÍ MỚI
 * ====================================================================================== */
// ---------- TRẢM MÃ ĐAO ----------
WEAPONS.ZHANMA = { id: 'ZHANMA', name: 'Trảm Mã Đao', icon: '🗡️', type: 'MELEE', mode: 'charge', chargeTime: 0.7, aim: 'arc', color: '#e5e7eb', damage: 44, fireRate: 34, range: 130, durability: 36, maxDurability: 36, moveScale: 0.94, width: 6, len: 60, tier: 3,
    desc: 'Đại đao cán dài chém NGỰA: chém quét rộng → bổ dọc (choáng). Nội tại TRẢM MÃ: đánh trúng kẻ đang lướt / nhảy / chạy nhanh ×1.5 và quật ngã (choáng 0.6s); mọi đòn xén sạch khiên. Giữ rồi thả: HOÀNH TẢO THIÊN QUÂN — xoay đao 3 vòng quét quanh người.' };
BASE_WEIGHTS.ZHANMA = 5;
const fastMove27 = e => !!e && ((e.air > 0) || e.travel || (e.dashTime > 0) || Math.hypot(e.vx || 0, e.vy || 0) > 190);
function zmHit27(p, e, dmg, o) {
    const trap = fastMove27(e); if (trap) { dmg *= 1.5; e.stun = Math.max(e.stun || 0, 0.6); floatText(e.x, e.y - 44, '🐎 TRẢM MÃ!', '#f87171', 13); }
    if (e.st && e.st.shield > 0) { e.st.shield = 0; floatText(e.x, e.y - 30, '🛡 XÉN KHIÊN', '#e5e7eb', 11); }
    dealDamage(e, dmg, p.id, Object.assign({ melee: true }, o));
}
function zmFire27(p, w, ang, charge) {
    const now = now27(), m = attackMult(p, w) * (p.meleeMult || 1);
    if (charge >= 0.9) { // HOÀNH TẢO THIÊN QUÂN
        meleeBook(p, w, ang, 46); p.st.slow = Math.max(p.st.slow || 0, 0.7);
        for (let k = 0; k < 3; k++) p.shotQueue.push({ t: k * 0.2, fn: () => { if (p.hp <= 0) return; W27.push({ kind: 'zmSpin', owner: p.id, t: 0.22, T: 0.22, k });
            foesAt23(p, p.x, p.y, 145).forEach(e => { zmHit27(p, e, 26 * m, { knock: 40, angle: Math.atan2(e.y - p.y, e.x - p.x) }); const a = Math.atan2(p.y - e.y, p.x - e.x); e.kx += Math.cos(a) * 90; e.ky += Math.sin(a) * 90; });
            AudioSys.playAt('whoosh', p.x, p.y, 0.55); } });
        floatText(p.x, p.y - 44, '🌀 HOÀNH TẢO THIÊN QUÂN', '#e5e7eb', 13); return;
    }
    const n = (p.zm27N = now - (p.zm27T || -9) < 1.4 ? ((p.zm27N || 0) % 2) + 1 : 1); p.zm27T = now;
    meleeBook(p, w, ang, n === 2 ? 40 : 32);
    if (n === 1) { slashes.push({ x: p.x, y: p.y, ownerId: p.id, angle: ang, range: 130 + p.radius, color: '#f8fafc', width: 16, life: 0.24, maxLife: 0.24, swing: 1, line: false });
        const hit = arcFoes(p, ang, 130, 1.35); hit.forEach(e => zmHit27(p, e, 44 * m, { knock: 280, angle: Math.atan2(e.y - p.y, e.x - p.x) })); if (hit.length) { hitStop(0.06); addShake(4); } AudioSys.playAt('swing', p.x, p.y, 0.6); }
    else { const free = rayFree(p.x, p.y, ang, 165).d; W27.push({ kind: 'zmChop', owner: p.id, a: ang, L: free, t: 0.35, T: 0.35 });
        const hit = lineFoes(p, ang, free + 10, 28); hit.forEach(e => { zmHit27(p, e, 54 * m, { knock: 200, angle: ang }); e.stun = Math.max(e.stun || 0, 0.35); }); addShake(hit.length ? 7 : 3); AudioSys.playAt('slam', p.x, p.y, 0.55); if (hit.length) hitStop(0.08); }
    hitDecoysObs(p, p.x + Math.cos(ang) * 70, p.y + Math.sin(ang) * 70, 50, 44);
}
function zmCharge27(p) { // Bậc Thầy: LIỆT MÃ PHÁ TRẬN
    const a = aimDir(p), ax = p.x, ay = p.y, s = slide23(p, a, 260, 0.32, 8); p.st.invuln = Math.max(p.st.invuln || 0, 0.35);
    W23.push({ kind: 'esTrail', owner: p.id, x1: ax, y1: ay, x2: s.x, y2: s.y, t: 0.4, T: 0.4 });
    enemiesOf(p).forEach(e => { if (ok27(e) && segDist(e.x, e.y, ax, ay, s.x, s.y) < e.radius + 40) { const side = Math.sign((e.x - ax) * -Math.sin(a) + (e.y - ay) * Math.cos(a)) || 1; dealDamage(e, 8, p.id, { melee: true, knock: 420, angle: a + side * Math.PI / 2 }); } });
    p.shotQueue.push({ t: 0.34, fn: () => { if (p.hp <= 0) return; W27.push({ kind: 'zmChop', owner: p.id, a, L: 150, t: 0.4, T: 0.4, big: true }); lineFoes(p, a, 160, 34).forEach(e => { dealDamage(e, 18, p.id, { melee: true, knock: 260, angle: a }); e.stun = Math.max(e.stun || 0, 1); floatText(e.x, e.y - 44, '🐎 QUẬT NGÃ', '#f87171', 13); }); addShake(8); AudioSys.playAt('slam', p.x, p.y, 0.8); } });
    floatText(p.x, p.y - 50, '🐎 LIỆT MÃ PHÁ TRẬN', '#e5e7eb', 15); AudioSys.playAt('whoosh', p.x, p.y, 0.7);
}
function zmUlt27(p) { // KTC: TRẢM MÃ TUYỆT KỸ
    const a = aimDir(p); p.st.root = Math.max(p.st.root || 0, 0.5); W27.push({ kind: 'zmGiant', owner: p.id, a, t: 0.9, T: 0.9 });
    p.shotQueue.push({ t: 0.4, fn: () => { if (p.hp <= 0) return; enemiesOf(p).forEach(e => { if (!ok27(e) || dist(e.x, e.y, p.x, p.y) > 320 + e.radius || Math.abs(angleDiff(Math.atan2(e.y - p.y, e.x - p.x), a)) > 1.2) return; dealDamage(e, 30, p.id, { knock: 420, angle: Math.atan2(e.y - p.y, e.x - p.x) }); if (e.hp > 0 && e.hp < e.maxHp * 0.15) { dealDamage(e, e.hp + 999, p.id, { raw: true }); floatText(e.x, e.y - 50, '☠ TRẢM!', '#f87171', 16); } }); addShake(12); hitStop(0.1); AudioSys.playAt('slam', p.x, p.y, 0.9); AudioSys.playAt('explosion', p.x, p.y, 0.4); } });
    floatText(p.x, p.y - 50, '🗡️ TRẢM MÃ TUYỆT KỸ', '#f8fafc', 16);
}
// ---------- NÁ CAO SU ----------
WEAPONS.SLINGSHOT = { id: 'SLINGSHOT', name: 'Ná Cao Su', icon: '🪃', type: 'GUN', mode: 'charge', chargeTime: 0.6, aim: 'line', color: '#a8a29e', damage: 30, fireRate: 14, speed: 1, spread: 0, range: 500, magSize: 10, mag: 10, reserve: 30, reloadTime: 1.4, moveScale: 1.06, width: 4, len: 10, tier: 2,
    desc: 'Ná bắn đá: chạm = viên sỏi nhanh (30). Giữ căng dây rồi thả = ĐÁ TẢNG (70, choáng, đẩy lùi mạnh, nảy 1 lần). 10 viên × 30 = 300 mỗi túi đá.' };
BASE_WEIGHTS.SLINGSHOT = 7;
function slFire27(p, w, ang, charge) {
    if (w.reloading || w.mag <= 0) { if (!w.reloading) startReload(p, w); return; }
    const big = charge >= 0.9, m = attackMult(p, w), m0 = muzzle(p, w, ang);
    p.cooldown = (big ? 22 : 14) * p.fireRateMult; p.lastFireT = now27(); p.angle = ang; onAttack(p); p.stats.shots++; if (inBush(p.x, p.y)) p.st.exposed = 1.2;
    const b = spawnBullet(p, m0.x, m0.y, ang, big ? { speed: 24, damage: 70 * m, range: 520, size: 6.5, color: '#78716c', trail: 30, knock: 380, bounces: 1 } : { speed: 26, damage: 30 * m, range: 500, size: 3.6, color: '#a8a29e', trail: 22, knock: 90 });
    if (b) { b.wid = 'SLINGSHOT'; b.stone27 = big ? 2 : 1; }
    if (!world.infiniteAmmo) w.mag--; if (w.mag <= 0) startReload(p, w);
    W27.push({ kind: 'slSnap', owner: p.id, t: 0.18, T: 0.18 }); AudioSys.playAt(big ? 'bow' : 'whip', p.x, p.y, big ? 0.6 : 0.35);
}
const _dealDamageSl27 = dealDamage;
dealDamage = function (target, dmg, attackerId, opts = {}) { const r = _dealDamageSl27(target, dmg, attackerId, opts); if (target && opts && opts.bullet && opts.bullet.stone27 === 2 && target.hp > 0) target.stun = Math.max(target.stun || 0, 0.35); return r; };
// ---------- LÔI PHONG THƯƠNG ----------
WEAPONS.THUNDERSPEAR = { id: 'THUNDERSPEAR', name: 'Lôi Phong Thương', icon: '🔱', type: 'MELEE', mode: 'charge', chargeTime: 0.8, aim: 'line', color: '#93c5fd', damage: 30, fireRate: 22, range: 170, durability: 40, maxDurability: 40, moveScale: 1.02, width: 4, len: 64, tier: 3,
    desc: 'Thương sấm gió: đâm xa (sét nhảy sang 1 địch gần), cứ đòn thứ 3 kèm GIÓ CUỐN đẩy lùi. Giữ rồi thả: PHÁ THIÊN — phóng thương xuyên mọi kẻ địch, sét giáng dọc đường bay, cột sấm nổ tại điểm rơi. ⚠ Chỉ ném được 1 LẦN: thương ném ra là mất.' };
BASE_WEIGHTS.THUNDERSPEAR = 4;
function zapChain27(p, from, dmg) { const e2 = enemiesOf(p).filter(q => ok27(q) && q !== from && dist(q.x, q.y, from.x, from.y) < 170)[0]; if (!e2) return; beams.push({ x1: from.x, y1: from.y, x2: e2.x, y2: e2.y, life: 0.25, maxLife: 0.25, color: '#93c5fd', zig: 1 }); dealDamage(e2, dmg, p.id, { knock: 60 }); }
function tsFire27(p, w, ang, charge) {
    const now = now27(), m = attackMult(p, w) * (p.meleeMult || 1);
    if (charge >= 0.9) { // PHÁ THIÊN: ném 1 lần
        meleeBook(p, w, ang, 30);
        W27.push({ kind: 'tSpear', owner: p.id, x: p.x + Math.cos(ang) * 20, y: p.y + Math.sin(ang) * 20, a: ang, d: 0, max: 900, sp: 1400, hit: new Set(), zap: 0, t: 2 });
        const i = p.inventory.indexOf(w); if (i >= 0) p.inventory[i] = { ...WEAPONS.NONE };
        addShake(6); AudioSys.playAt('throw', p.x, p.y, 0.8); AudioSys.playAt('zap', p.x, p.y, 0.6); floatText(p.x, p.y - 50, '🔱 PHÁ THIÊN! (thương đã phóng)', '#bfdbfe', 15);
        return;
    }
    const n = (p.ts27N = now - (p.ts27T || -9) < 1.3 ? ((p.ts27N || 0) % 3) + 1 : 1); p.ts27T = now;
    meleeBook(p, w, ang, n === 3 ? 28 : 20);
    const free = rayFree(p.x, p.y, ang, 170).d; slashes.push({ x: p.x, y: p.y, ownerId: p.id, angle: ang, range: free, color: '#bfdbfe', width: 9, life: 0.18, maxLife: 0.18, swing: 1, line: true });
    const hit = lineFoes(p, ang, free + 8, 18); hit.forEach((e, k) => { dealDamage(e, 30 * m, p.id, { melee: true, knock: 200, angle: ang }); if (k === 0) zapChain27(p, e, 10 * m); });
    if (n === 3) { W27.push({ kind: 'gust', owner: p.id, a: ang, t: 0.4, T: 0.4 }); enemiesOf(p).forEach(e => { if (ok27(e) && dist(e.x, e.y, p.x, p.y) < 230 && Math.abs(angleDiff(Math.atan2(e.y - p.y, e.x - p.x), ang)) < 0.5) { e.kx += Math.cos(ang) * 520; e.ky += Math.sin(ang) * 520; } }); AudioSys.playAt('whoosh', p.x, p.y, 0.6); }
    else AudioSys.playAt('swing', p.x, p.y, 0.45);
    if (hit.length) hitStop(0.04);
    hitDecoysObs(p, p.x + Math.cos(ang) * 80, p.y + Math.sin(ang) * 80, 40, 30);
}
function tsDash27(p) { // Bậc Thầy: PHONG LÔI ĐỘT
    const a = aimDir(p), ax = p.x, ay = p.y, s = slide23(p, a, 240, 0.22, 6); p.st.invuln = Math.max(p.st.invuln || 0, 0.25);
    W27.push({ kind: 'gust', owner: p.id, a, t: 0.45, T: 0.45, x: ax, y: ay });
    enemiesOf(p).forEach(e => { if (ok27(e) && segDist(e.x, e.y, ax, ay, s.x, s.y) < e.radius + 36) { dealDamage(e, 10, p.id, { melee: true, knock: 260, angle: a }); beams.push({ x1: e.x, y1: e.y - 180, x2: e.x, y2: e.y, life: 0.25, maxLife: 0.25, color: '#bfdbfe', zig: 1 }); } });
    p.shotQueue.push({ t: 0.24, fn: () => { if (p.hp <= 0) return; lineFoes(p, a, 180, 22).forEach(e => { dealDamage(e, 10, p.id, { melee: true, knock: 300, angle: a }); e.stun = Math.max(e.stun || 0, 0.5); }); AudioSys.playAt('zap', p.x, p.y, 0.6); } });
    floatText(p.x, p.y - 50, '⚡ PHONG LÔI ĐỘT', '#bfdbfe', 15);
}
function tsUlt27(p) { // KTC: LÔI PHONG PHÁ THIÊN
    const a = aimDir(p), d = Math.max(60, Math.min(320, p.skillDist || 240));
    umbJump(p, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, 0.6, 130, q => { asSkill26(() => {
        enemiesOf(q).forEach(e => { if (ok27(e) && dist(e.x, e.y, q.x, q.y) < 90 + e.radius) { dealDamage(e, 20, q.id, { knock: 360, angle: Math.atan2(e.y - q.y, e.x - q.x) }); e.stun = Math.max(e.stun || 0, 1); } });
        for (let k = 0; k < 5; k++) { const t = k / 5 * Math.PI * 2, x = q.x + Math.cos(t) * 130, y = q.y + Math.sin(t) * 130; beams.push({ x1: x + 20, y1: y - 300, x2: x, y2: y, life: 0.35, maxLife: 0.35, color: '#bfdbfe', zig: 1 }); enemiesOf(q).forEach(e => { if (ok27(e) && dist(e.x, e.y, x, y) < 60 + e.radius) dealDamage(e, 10, q.id, { knock: 120 }); }); }
    }); W27.push({ kind: 'thunder', owner: q.id, x: q.x, y: q.y, R: 170, t: 0.7, T: 0.7 }); addShake(12); AudioSys.playAt('explosion', q.x, q.y, 0.7); AudioSys.playAt('zap', q.x, q.y, 0.9); });
    floatText(p.x, p.y - 50, '🔱 LÔI PHONG PHÁ THIÊN', '#bfdbfe', 16);
}

/* ---------- móc vào hệ thống ---------- */
const _fireWeaponR27 = fireWeapon;
fireWeapon = function (p, w, ang, charge, enemy) {
    if (w && (w.id === 'ZHANMA' || w.id === 'SLINGSHOT' || w.id === 'THUNDERSPEAR')) {
        if (p.disarmT > world.time) { p.cooldown = Math.max(p.cooldown, 6); return; }
        if (!isFinite(ang)) ang = p.angle || 0;
        const t0 = p.lastFireT, r = w.id === 'ZHANMA' ? zmFire27(p, w, ang, charge || 0) : w.id === 'SLINGSHOT' ? slFire27(p, w, ang, charge || 0) : tsFire27(p, w, ang, charge || 0);
        if (w.type === 'MELEE' && p.lastFireT !== t0 && typeof spendDurR16 === 'function' && getCurrentWeapon(p) === w) spendDurR16(p, w, 1);
        return r;
    }
    const r = _fireWeaponR27(p, w, ang, charge, enemy);
    if (w && w.id === 'LUUTHUY' && p.lastFireT === world.time) ltSplash27(p, w, ang);
    return r;
};
const _meleeTechR27 = meleeTechCast;
meleeTechCast = function (p) { const w = getCurrentWeapon(p); if (w && w.id === 'ZHANMA') return zmCharge27(p); if (w && w.id === 'THUNDERSPEAR') return tsDash27(p); return _meleeTechR27(p); };
const _gunModR27 = gunModCast;
gunModCast = function (p) {
    const w = getCurrentWeapon(p);
    if (w && w.id === 'SLINGSHOT') { const a = aimDir(p), m0 = muzzle(p, w, a); for (let k = 0; k < 6; k++) { const b = spawnBullet(p, m0.x, m0.y, a + (k - 2.5) * 0.11, { speed: 24, damage: 6, range: 460, size: 3.4, color: '#a8a29e', trail: 20, knock: 220 }); if (b) b.stone27 = 1; } AudioSys.playAt('bow', p.x, p.y, 0.6); floatText(p.x, p.y - 50, '🪨 BẮN CHÙM', '#d6d3d1', 15); return; }
    return _gunModR27(p);
};
Object.assign(HT, {
    ZHANMA: ['TRẢM MÃ TUYỆT KỸ', p => zmUlt27(p)],
    THUNDERSPEAR: ['LÔI PHONG PHÁ THIÊN', p => tsUlt27(p)],
    SLINGSHOT: ['MƯA ĐÁ', p => { const a = aimDir(p), d = Math.max(80, Math.min(440, p.skillDist || 300)), cx = p.x + Math.cos(a) * d, cy = p.y + Math.sin(a) * d; zones.push({ type: 'artyWarn', x: cx, y: cy, r: 150, t: 0.5, maxT: 0.5, owner: p.id, tick: 0 }); for (let k = 0; k < 18; k++) W27.push({ kind: 'rock', owner: p.id, x: cx + (Math.random() - 0.5) * 260, y: cy + (Math.random() - 0.5) * 260, delay: 0.4 + k * 0.06, fall: 0.3, t: 0.4 + k * 0.06 + 0.8, done: false, rot: Math.random() * 6 }); floatText(p.x, p.y - 50, '🪨 MƯA ĐÁ', '#d6d3d1', 15); }]
});
Object.assign(HT_PROFILE, {
    ZHANMA: { aim: 'dir', R: 320, shape: 'cone', half: 1.2, col: '248,250,252', tag: 'CHÉM KHỔNG LỒ · KẾT LIỄU <15%' },
    THUNDERSPEAR: { aim: 'point', R: 320, shape: 'point', aoe: 170, col: '191,219,254', tag: 'NHẢY · 5 TIA SẤM' },
    SLINGSHOT: { aim: 'point', R: 440, shape: 'point', aoe: 150, col: '214,211,209', tag: '18 HÒN ĐÁ' }
});
Object.assign(MELEE_P, { ZHANMA: 'Trảm Mã ×1.7 thay vì ×1.5.', THUNDERSPEAR: 'Sét nhảy thêm 1 mục tiêu.' });
Object.assign(GUN_P, { SLINGSHOT: 'Đá tảng nảy thêm 1 lần.' });
const _skillProfileR27 = skillProfile;
skillProfile = function (p, id) {
    const w = getCurrentWeapon(p);
    if (w && w.id === 'ZHANMA' && id === 'meleeTech') return { aim: 'dir', R: 410, shape: 'line', w: 80, col: '248,250,252', tag: '🐎 XUNG PHONG · QUẬT NGÃ' };
    if (w && w.id === 'THUNDERSPEAR' && id === 'meleeTech') return { aim: 'dir', R: 420, shape: 'line', w: 70, col: '191,219,254', tag: '⚡ LƯỚT SẤM GIÓ' };
    if (w && w.id === 'SLINGSHOT' && id === 'gunMod') return { aim: 'dir', R: 460, shape: 'cone', half: 0.3, col: '214,211,209', tag: '6 VIÊN · ĐẨY LÙI' };
    return _skillProfileR27(p, id);
};

/* ======================================================================================
 *  4) MUÔN HÌNH: KTC GACHA 1–20 LẦN · LƯU THỦY: HIỆU ỨNG NƯỚC
 * ====================================================================================== */
function gachaN27(p) { const r = Math.random(); let n = 1 + Math.floor(19 * Math.pow(r, 2.3)); if (isChaos27(p)) n = Math.max(5, n); return Math.min(20, n); }
mhRoulette26 = function (p) {
    const w = getCurrentWeapon(p); if (!w || w.id !== 'MUONHINH') return;
    const n = gachaN27(p), k = n <= 3 ? 1 : Math.max(0.35, 1.8 / Math.sqrt(n)), gap = 0.42;
    p.gacha27 = { n, k, i: 0, until: now27() + 1 + n * gap + 3.5, res: null };
    W27.push({ kind: 'gacha', owner: p.id, n, t: 1 + n * gap + 0.8, T: 1 + n * gap + 0.8 });
    for (let j = 0; j < n; j++) p.shotQueue.push({ t: 0.9 + j * gap, fn: () => { if (p.hp <= 0) return; const cw = getCurrentWeapon(p), i = Math.floor(Math.random() * 10); if (p.gacha27) { p.gacha27.i = j + 1; p.gacha27.res = i; } if (cw === w) mhSet23(w, i); mhGiantVer26(p, i); } });
    AudioSys.playAt('tick', p.x, p.y, 0.7);
    floatText(p.x, p.y - 56, n >= 15 ? `🎰 JACKPOT ×${n}!!!` : n >= 8 ? `🎰 SIÊU HIẾM ×${n}!` : `🎰 GACHA ×${n}`, n >= 15 ? '#facc15' : n >= 8 ? '#f472b6' : '#a5b4fc', n >= 8 ? 18 : 15);
};
HT.MUONHINH = ['GACHA VẠN TRẠNG', p => mhRoulette26(p)];
HT_PROFILE.MUONHINH = { aim: 'point', R: 420, shape: 'point', aoe: 220, col: '244,114,182', tag: '🎰 GACHA 1–20 LẦN · BẢN KHỔNG LỒ' };
const _dealDamageG27 = dealDamage;
dealDamage = function (target, dmg, attackerId, opts = {}) {
    if (attackerId !== -1 && attackerId !== undefined && SRC19.skill > 0) { const A = players.find(q => q.id === attackerId); if (A && A.gacha27 && A.gacha27.until > now27() && !opts.raw) dmg *= A.gacha27.k; }
    return _dealDamageG27(target, dmg, attackerId, opts);
};
// Lưu Thủy: bọt nước theo từng nhát
function ltSplash27(p, w, ang) {
    const f = w.form || 'sword', n = f === 'dagger' ? 5 : 9, R = f === 'whip' ? 150 : f === 'sword' ? 80 : 30;
    for (let k = 0; k < n; k++) { const t = ang + (Math.random() - 0.5) * (f === 'sword' ? 1.8 : 0.5), d = R * (0.4 + Math.random() * 0.6), s = 60 + Math.random() * 140; particles.push({ x: p.x + Math.cos(t) * d, y: p.y + Math.sin(t) * d, vx: Math.cos(t) * s, vy: Math.sin(t) * s - 40, life: 0.45, maxLife: 0.45, color: k % 3 ? '#7dd3fc' : '#e0f2fe', size: 2.6, glow: true, drag: 0.9 }); }
}

/* ======================================================================================
 *  CẬP NHẬT
 * ====================================================================================== */
function step27(f, dt, now) {
    const o = players.find(q => q.id === f.owner); if (!o) return true;
    if (f.kind === 'tSpear') {
        const st = f.sp * dt, nx = f.x + Math.cos(f.a) * st, ny = f.y + Math.sin(f.a) * st;
        enemiesOf(o).forEach(e => { if (ok27(e) && !f.hit.has(e.id) && segDist(e.x, e.y, f.x, f.y, nx, ny) < e.radius + 18) { f.hit.add(e.id); dealDamage(e, 60, o.id, { knock: 300, angle: f.a }); e.stun = Math.max(e.stun || 0, 0.6); beams.push({ x1: e.x + 14, y1: e.y - 260, x2: e.x, y2: e.y, life: 0.3, maxLife: 0.3, color: '#bfdbfe', zig: 1 }); AudioSys.playAt('zap', e.x, e.y, 0.5); } });
        f.zap -= dt; if (f.zap <= 0) { f.zap = 0.06; beams.push({ x1: f.x, y1: f.y - 40, x2: f.x - Math.cos(f.a) * 40, y2: f.y - Math.sin(f.a) * 40, life: 0.15, maxLife: 0.15, color: '#93c5fd', zig: 1 }); }
        if (pointInObstacle(nx, ny, 4) || f.d + st >= f.max || nx < 8 || ny < 8 || nx > MAP_W - 8 || ny > MAP_H - 8 || f.t <= 0) {
            enemiesOf(o).forEach(e => { if (ok27(e) && dist(e.x, e.y, f.x, f.y) < 140 + e.radius) { dealDamage(e, 80, o.id, { knock: 420, angle: Math.atan2(e.y - f.y, e.x - f.x) }); e.stun = Math.max(e.stun || 0, 1); } });
            W27.push({ kind: 'thunder', owner: o.id, x: f.x, y: f.y, R: 140, t: 0.8, T: 0.8 }); W27.push({ kind: 'stuckSpear', owner: o.id, x: f.x, y: f.y, a: f.a, t: 3, T: 3 });
            for (let k = 0; k < 4; k++) beams.push({ x1: f.x + (Math.random() - 0.5) * 60, y1: f.y - 320, x2: f.x, y2: f.y, life: 0.4, maxLife: 0.4, color: '#e0f2fe', zig: 1 });
            addShake(13); AudioSys.playAt('explosion', f.x, f.y, 0.8); AudioSys.playAt('zap', f.x, f.y, 0.9); return true;
        }
        f.x = nx; f.y = ny; f.d += st; return false;
    }
    if (f.kind === 'rock') {
        f.delay -= dt; if (f.delay > -f.fall || f.done) return f.t <= 0;
        f.done = true; enemiesOf(o).forEach(e => { if (ok27(e) && dist(e.x, e.y, f.x, f.y) < 46 + e.radius) { dealDamage(e, 5, o.id, { knock: 120, angle: Math.atan2(e.y - f.y, e.x - f.x) }); e.stun = Math.max(e.stun || 0, 0.15); } });
        spark(f.x, f.y, '#a8a29e', 6, 160); smoke(f.x, f.y, 1, 'rgba(120,113,108,0.4)', 12); AudioSys.playAt('ground', f.x, f.y, 0.15); f.t = Math.min(f.t, 0.5); return false;
    }
    return f.t <= 0;
}
const _upeR27 = updatePartyExtras;
updatePartyExtras = function (dt) {
    _upeR27(dt);
    const now = now27();
    for (let i = W27.length - 1; i >= 0; i--) {
        const f = W27[i]; if (!f) continue; f.t -= dt;
        const sk = !!f._skill && typeof SRC19 !== 'undefined'; if (sk) SRC19.skill++; let rm = false;
        try { rm = step27(f, dt, now); } finally { if (sk) SRC19.skill--; }
        if (rm) { const j = W27.indexOf(f); if (j >= 0) W27.splice(j, 1); }
    }
    for (let i = players.length - 1; i >= 0; i--) {
        const p = players[i]; if (!p || p.hp <= 0 || !ok27(p)) continue;
        if (p.gacha27 && p.gacha27.until < now) p.gacha27 = null;
        const k = exclOf27(p); if (!k) continue;
        if (k === 'chaos') { p.chaosT27 = (p.chaosT27 || 0) + dt; if (p.chaosT27 >= 4) { p.chaosT27 = 0; const w = getCurrentWeapon(p); if (w && w.id === 'MUONHINH') mhMorph23(p, w); } }
        if (k === 'ninja') {
            const st = p.inventory.find(q => q && q.id === 'SHURIKEN'); if (st) st.reserve = 99;
            const calm = now - (p.lastFireT || -9) > 1.5 && now - (p.lastHurt || -9) > 1.5;
            if (calm) { if (!p.ninHide27) { p.ninHide27 = true; smoke(p.x, p.y, 4, 'rgba(76,29,149,0.4)', 16); } p.st.invis = Math.max(p.st.invis || 0, 0.25); }
            else if (p.ninHide27) { p.ninHide27 = false; if (now - (p.lastFireT || -9) < 0.2) p.ninAmbush27 = now + 0.4; }
        }
    }
};
const _resetR27 = resetPlayerForRound;
resetPlayerForRound = function (p) {
    const r = _resetR27(p); exclArm27(p);
    p.khaiSt27 = 0; p.chaosT27 = 0; p.ninHide27 = false; p.ninAmbush27 = 0; p.ninHits27 = 0; p.ninMark27 = null; p.gacha27 = null; p.zm27N = p.ts27N = 0;
    for (let i = W27.length - 1; i >= 0; i--) if (W27[i] && W27[i].owner === p.id) W27.splice(i, 1);
    return r;
};

/* ======================================================================================
 *  VẼ
 * ====================================================================================== */
// biểu tượng vẽ tay 10 dạng Muôn Hình (không phụ thuộc font emoji)
function drawMhIcon27(c, k, x, y, s, rot) {
    c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(s, s); c.lineWidth = 1.2; c.strokeStyle = 'rgba(15,23,42,0.85)';
    const P = (col) => { c.fillStyle = col; };
    if (k === 'shark') { P('#3b82f6'); c.beginPath(); c.moveTo(-10, 4); c.quadraticCurveTo(-2, -14, 8, 4); c.closePath(); c.fill(); c.stroke(); P('rgba(186,230,253,0.8)'); c.fillRect(-12, 4, 24, 2.5); }
    else if (k === 'sand') { P('#fcd34d'); c.beginPath(); c.moveTo(-6, -9); c.lineTo(6, -9); c.lineTo(0, 0); c.lineTo(6, 9); c.lineTo(-6, 9); c.lineTo(0, 0); c.closePath(); c.fill(); c.stroke(); P('#92400e'); c.fillRect(-7, -10, 14, 2); c.fillRect(-7, 8, 14, 2); P('#b45309'); c.beginPath(); c.moveTo(-3, 8); c.lineTo(3, 8); c.lineTo(0, 4); c.fill(); }
    else if (k === 'horn') { P('#fbbf24'); c.beginPath(); c.moveTo(-10, -2); c.lineTo(2, -3); c.lineTo(10, -9); c.lineTo(10, 9); c.lineTo(2, 3); c.lineTo(-10, 2); c.closePath(); c.fill(); c.stroke(); P('#92400e'); c.beginPath(); c.arc(-4, 5, 2, 0, Math.PI * 2); c.fill(); }
    else if (k === 'bubble') { c.fillStyle = 'rgba(165,243,252,0.35)'; c.strokeStyle = '#a5f3fc'; c.beginPath(); c.arc(0, 0, 9, 0, Math.PI * 2); c.fill(); c.stroke(); P('#fff'); c.beginPath(); c.arc(-3, -3, 2.4, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(7, 7, 2.5, 0, Math.PI * 2); c.strokeStyle = '#a5f3fc'; c.stroke(); }
    else if (k === 'mirror') { P('#94a3b8'); c.beginPath(); c.ellipse(0, -2, 7, 8.5, 0, 0, Math.PI * 2); c.fill(); c.stroke(); P('#e0f2fe'); c.beginPath(); c.ellipse(0, -2, 5, 6.5, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#64748b'; c.beginPath(); c.moveTo(-3, -6); c.lineTo(1, -1); c.lineTo(-1, 3); c.stroke(); P('#78350f'); c.fillRect(-1.5, 6, 3, 5); }
    else if (k === 'cat') { c.restore(); drawCat26(c, x, y, s, 1, false); return; }
    else if (k === 'magnet') { c.lineWidth = 5; c.strokeStyle = '#ef4444'; c.beginPath(); c.arc(0, -1, 7, Math.PI, 0); c.stroke(); c.fillStyle = '#e5e7eb'; c.fillRect(-9.5, -1, 5, 8); c.fillRect(4.5, -1, 5, 8); c.lineWidth = 1; c.strokeRect(-9.5, -1, 5, 8); c.strokeRect(4.5, -1, 5, 8); }
    else if (k === 'chick') { c.restore(); drawChick25(c, x, y, s * 0.9, 1); return; }
    else if (k === 'hole') { const g = c.createRadialGradient(0, 0, 1, 0, 0, 10); g.addColorStop(0, '#000'); g.addColorStop(0.6, '#4c1d95'); g.addColorStop(1, 'rgba(167,139,250,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 10, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#c4b5fd'; c.beginPath(); c.ellipse(0, 0, 11, 4, 0.4, 0, Math.PI * 2); c.stroke(); }
    else { P('#d97706'); c.beginPath(); c.ellipse(0, 0, 11, 4.5, -0.5, 0, Math.PI * 2); c.fill(); c.stroke(); c.strokeStyle = '#fde68a'; c.beginPath(); for (let j = -1; j <= 1; j++) { c.moveTo(j * 5 - 2, -2 + j * 2.5); c.lineTo(j * 5 + 2, 1.5 + j * 2.5); } c.stroke(); }
    c.restore();
}
ART2.MUONHINH = (c, w, r, x0, ch, now, p) => {
    const F = mhF23(w);
    c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x0 + 11, 0, 1, x0 + 11, 0, 15 + ch * 6); g.addColorStop(0, hexA(F.col, 0.55 + ch * 0.3)); g.addColorStop(1, hexA(F.col, 0)); c.fillStyle = g; c.beginPath(); c.arc(x0 + 11, 0, 15 + ch * 6, 0, Math.PI * 2); c.fill(); c.restore();
    for (let k = 0; k < 3; k++) { const t = now * 3 + k * 2.1; c.fillStyle = hexA(['#f472b6', '#facc15', '#60a5fa'][k], 0.8); c.beginPath(); c.arc(x0 + 11 + Math.cos(t) * 13, Math.sin(t) * 13, 1.6, 0, Math.PI * 2); c.fill(); }
    drawMhIcon27(c, F.k, x0 + 11, 0, 1.05 + ch * 0.2, Math.PI / 2 + (ch > 0.05 ? Math.sin(now * 30) * 0.25 : 0));
    MUZ.MUONHINH = x0 + 20;
};
ART2.ZHANMA = (c, w, r, x0, ch, now, p) => {
    wood(c, x0 - 18, -2.2, 46, 4.4, 2); metal(c, x0 + 26, -4, 4, 8, '#a16207', 1); c.fillStyle = '#7f1d1d'; c.fillRect(x0 + 22, -3, 3, 6);
    c.beginPath(); c.moveTo(x0 + 30, -3); c.lineTo(x0 + 58, -6); c.quadraticCurveTo(x0 + 70, -2, x0 + 66, 6); c.lineTo(x0 + 30, 3); c.closePath();
    const g = c.createLinearGradient(0, -6, 0, 6); g.addColorStop(0, '#f8fafc'); g.addColorStop(0.5, '#cbd5e1'); g.addColorStop(1, '#475569'); c.fillStyle = g; c.fill(); outl(c, 1);
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x0 + 32, -2.5); c.lineTo(x0 + 60, -5); c.stroke();
    if (ch > 0.3) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(248,250,252,${ch * 0.6})`; c.lineWidth = 3; c.beginPath(); c.arc(x0 + 20, 0, 40, -0.6, 0.6); c.stroke(); c.restore(); }
    MUZ.ZHANMA = x0 + 66;
};
ART2.SLINGSHOT = (c, w, r, x0, ch, now, p) => {
    wood(c, x0 - 4, -1.8, 12, 3.6, 1.5);
    c.strokeStyle = '#78350f'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0 + 7, 0); c.lineTo(x0 + 14, -7); c.moveTo(x0 + 7, 0); c.lineTo(x0 + 14, 7); c.stroke();
    const pull = 2 + ch * 12; c.strokeStyle = '#ef4444'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x0 + 14, -7); c.lineTo(x0 + 14 - pull, 0); c.lineTo(x0 + 14, 7); c.stroke();
    c.fillStyle = ch >= 0.9 ? '#78716c' : '#a8a29e'; c.beginPath(); c.arc(x0 + 14 - pull, 0, ch >= 0.9 ? 4 : 2.6, 0, Math.PI * 2); c.fill(); c.lineCap = 'butt';
    MUZ.SLINGSHOT = x0 + 15;
};
ART2.THUNDERSPEAR = (c, w, r, x0, ch, now, p) => {
    wood(c, x0 - 20, -1.8, 64, 3.6, 1.5); metal(c, x0 + 42, -3, 5, 6, '#1d4ed8', 1);
    c.beginPath(); c.moveTo(x0 + 47, -4); c.lineTo(x0 + 66, 0); c.lineTo(x0 + 47, 4); c.closePath(); c.fillStyle = '#e0f2fe'; c.fill(); outl(c, 0.9);
    c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(147,197,253,${0.6 + ch * 0.4})`; c.lineWidth = 1.4; c.beginPath(); let y = 0; c.moveTo(x0 + 46, 0); for (let x = 46; x <= 68; x += 4) { y = (Math.random() - 0.5) * (4 + ch * 6); c.lineTo(x0 + x, y); } c.stroke();
    c.strokeStyle = `rgba(224,242,254,${0.4 + ch * 0.4})`; c.lineWidth = 1; for (let k = 0; k < 2; k++) { c.beginPath(); for (let x = -16; x <= 40; x += 4) c.lineTo(x0 + x, Math.sin(x * 0.25 + now * 12 + k * 3) * (3 + ch * 4)); c.stroke(); } c.restore();
    MUZ.THUNDERSPEAR = x0 + 66;
};
const _drawW2FxR27 = drawW2Fx;
drawW2Fx = function (now) {
    _drawW2FxR27(now);
    const c = ctx; c.save();
    // Lưu Thủy: phi đao nước bay + bóng nước của Phi Đao Dẫn Lối
    bullets.forEach(b => { if (!b || !b.ltKnife23) return; c.save(); c.translate(b.x, b.y); c.rotate(b.angle); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(56,189,248,0.35)'; c.beginPath(); c.ellipse(-8, 0, 14, 5, 0, 0, Math.PI * 2); c.fill(); c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(224,242,254,0.95)'; c.beginPath(); c.moveTo(9, 0); c.lineTo(-3, -2.8); c.lineTo(-3, 2.8); c.closePath(); c.fill(); c.strokeStyle = '#0284c7'; c.lineWidth = 0.8; c.stroke(); for (let k = 1; k < 4; k++) { c.fillStyle = `rgba(186,230,253,${0.7 - k * 0.15})`; c.beginPath(); c.arc(-6 - k * 6, Math.sin(now * 20 + k) * 2, 2 - k * 0.3, 0, Math.PI * 2); c.fill(); } c.restore(); });
    W26.forEach(f => { if (!f || f.kind !== 'bigBlade') return; const o = players.find(q => q.id === f.owner); const R = f.stuck ? 30 + Math.sin(now * 5) * 2 : 20;
        c.save(); const g = c.createRadialGradient(f.x - R * 0.35, f.y - R * 0.35, 2, f.x, f.y, R); g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(0.5, 'rgba(125,211,252,0.28)'); g.addColorStop(1, 'rgba(14,116,144,0.5)'); c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y, R, 0, Math.PI * 2); c.fill(); c.strokeStyle = 'rgba(224,242,254,0.95)'; c.lineWidth = 2; c.stroke();
        c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2.5; c.beginPath(); c.arc(f.x, f.y, R * 0.75, 3.7, 4.5); c.stroke();
        if (f.stuck) { for (let k = 0; k < 3; k++) { const rr = R + ((now * 40 + k * 14) % 42); c.strokeStyle = `rgba(125,211,252,${0.5 * (1 - (rr - R) / 42)})`; c.lineWidth = 1.5; c.beginPath(); c.ellipse(f.x, f.y + R * 0.6, rr, rr * 0.35, 0, 0, Math.PI * 2); c.stroke(); } for (let k = 0; k < 5; k++) { const t = now * 2 + k * 1.26; c.fillStyle = 'rgba(224,242,254,0.85)'; c.beginPath(); c.arc(f.x + Math.cos(t) * (R + 8), f.y + Math.sin(t) * (R + 8) * 0.5, 2, 0, Math.PI * 2); c.fill(); }
            if (o && o === localPlayer()) { c.font = 'bold 11px sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(8,47,73,0.9)'; c.strokeText('💧 bấm lại: DỊCH CHUYỂN', f.x, f.y - R - 10); c.fillStyle = '#e0f2fe'; c.fillText('💧 bấm lại: DỊCH CHUYỂN', f.x, f.y - R - 10); } }
        else for (let k = 1; k < 5; k++) { c.fillStyle = `rgba(186,230,253,${0.6 - k * 0.1})`; c.beginPath(); c.arc(f.x - Math.cos(f.a) * k * 12, f.y - Math.sin(f.a) * k * 12, 4 - k * 0.6, 0, Math.PI * 2); c.fill(); }
        c.restore(); });
    W27.forEach(f => {
        if (!f) return; const o = players.find(q => q.id === f.owner); if (!o) return; const u = f.T ? 1 - Math.max(0, f.t) / f.T : 0;
        if (f.kind === 'domBoom') { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(f.x, f.y, 5, f.x, f.y, f.R * u + 10); g.addColorStop(0, `rgba(255,255,255,${0.9 * (1 - u)})`); g.addColorStop(0.4, `rgba(248,113,113,${0.7 * (1 - u)})`); g.addColorStop(1, 'rgba(127,29,29,0)'); c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y, f.R * u + 10, 0, Math.PI * 2); c.fill(); for (let k = 0; k < 4; k++) { c.strokeStyle = `rgba(254,202,202,${(1 - u) * (1 - k * 0.2)})`; c.lineWidth = 6 - k; const s = f.R * u * (1 - k * 0.15) * 1.4; c.strokeRect(f.x - s / 2, f.y - s / 2, s, s); } c.restore(); }
        else if (f.kind === 'dice') { c.save(); c.translate(o.x, o.y - o.radius - 30 - u * 20); c.rotate(u * 8); c.globalAlpha = 1 - Math.max(0, u - 0.6) / 0.4; c.fillStyle = '#fdf2f8'; c.strokeStyle = f.col; c.lineWidth = 2; c.fillRect(-9, -9, 18, 18); c.strokeRect(-9, -9, 18, 18); c.fillStyle = '#1e1b4b'; [[-4, -4], [4, 4], [0, 0]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 1.8, 0, Math.PI * 2); c.fill(); }); c.restore(); }
        else if (f.kind === 'mirrorShard') { c.save(); c.globalAlpha = 1 - u; for (let k = 0; k < 8; k++) { const t = k * 0.785 + 0.3, d = 6 + u * 40; c.save(); c.translate(f.x + Math.cos(t) * d, f.y + Math.sin(t) * d); c.rotate(t + u * 6); c.fillStyle = 'rgba(224,242,254,0.9)'; c.beginPath(); c.moveTo(0, -5); c.lineTo(4, 3); c.lineTo(-4, 3); c.closePath(); c.fill(); c.restore(); } c.restore(); }
        else if (f.kind === 'zmSpin') { c.save(); c.translate(o.x, o.y); c.rotate(u * 6.3 + f.k * 2); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(248,250,252,${0.8 * (1 - u)})`; c.lineWidth = 14; c.beginPath(); c.arc(0, 0, 130, 0, 3.4); c.stroke(); c.globalCompositeOperation = 'source-over'; c.rotate(3.4); wood(c, 0, -2, 70, 4, 2); c.fillStyle = '#e2e8f0'; c.beginPath(); c.moveTo(70, -4); c.lineTo(110, -8); c.lineTo(104, 6); c.lineTo(70, 4); c.closePath(); c.fill(); c.restore(); }
        else if (f.kind === 'zmChop') { if (o.hp <= 0) return; c.save(); c.translate(o.x, o.y); c.rotate(f.a); c.globalAlpha = 1 - u; c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(248,250,252,0.9)'; c.lineWidth = f.big ? 22 : 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(20, 0); c.lineTo(f.L, 0); c.stroke(); c.globalCompositeOperation = 'source-over'; for (let x = 40; x < f.L; x += 24) { c.fillStyle = '#57534e'; c.beginPath(); c.moveTo(x - 6, 6); c.lineTo(x, -8 * (1 - u)); c.lineTo(x + 6, 6); c.closePath(); c.fill(); } c.restore(); }
        else if (f.kind === 'zmGiant') { if (o.hp <= 0) return; const k = Math.min(1, u / 0.45), ang = f.a - 1.2 + k * 2.4; c.save(); c.globalAlpha = u > 0.7 ? (1 - u) / 0.3 : 0.9; c.translate(o.x, o.y); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(248,250,252,0.5)'; c.lineWidth = 30; c.beginPath(); c.arc(0, 0, 250, f.a - 1.2, ang); c.stroke(); c.globalCompositeOperation = 'source-over'; c.rotate(ang); wood(c, 0, -5, 160, 10, 4); c.beginPath(); c.moveTo(150, -10); c.lineTo(300, -22); c.quadraticCurveTo(340, -4, 320, 24); c.lineTo(150, 10); c.closePath(); const g = c.createLinearGradient(0, -22, 0, 24); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#64748b'); c.fillStyle = g; c.fill(); outl(c, 2); c.restore(); }
        else if (f.kind === 'slSnap') { if (o.hp <= 0) return; c.save(); c.globalAlpha = 1 - u; c.strokeStyle = '#fca5a5'; c.lineWidth = 2; const a = o.angle || 0; c.beginPath(); c.arc(o.x + Math.cos(a) * (o.radius + 16), o.y + Math.sin(a) * (o.radius + 16), 6 + u * 10, 0, Math.PI * 2); c.stroke(); c.restore(); }
        else if (f.kind === 'gust') { const x = f.x !== undefined ? f.x : o.x, y = f.y !== undefined ? f.y : o.y; c.save(); c.translate(x, y); c.rotate(f.a); c.globalAlpha = 1 - u; c.strokeStyle = 'rgba(224,242,254,0.8)'; c.lineWidth = 2; for (let k = -2; k <= 2; k++) { c.beginPath(); for (let s = 0; s <= 1; s += 0.1) c.lineTo(30 + s * 200 * (0.4 + u), k * 14 + Math.sin(s * 9 + u * 10 + k) * 8); c.stroke(); } c.restore(); }
        else if (f.kind === 'tSpear') { c.save(); c.translate(f.x, f.y); c.rotate(f.a); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(147,197,253,0.35)'; c.beginPath(); c.ellipse(-30, 0, 60, 10, 0, 0, Math.PI * 2); c.fill(); c.globalCompositeOperation = 'source-over'; wood(c, -60, -2, 60, 4, 2); c.fillStyle = '#e0f2fe'; c.beginPath(); c.moveTo(0, -5); c.lineTo(24, 0); c.lineTo(0, 5); c.closePath(); c.fill(); outl(c, 1); c.restore(); }
        else if (f.kind === 'stuckSpear') { c.save(); c.globalAlpha = Math.min(1, f.t); c.translate(f.x, f.y); c.rotate(-Math.PI / 2 + 0.25); wood(c, 0, -2, 60, 4, 2); c.fillStyle = '#e0f2fe'; c.beginPath(); c.moveTo(-14, 0); c.lineTo(2, -5); c.lineTo(2, 5); c.closePath(); c.fill(); c.restore(); if (Math.random() < 0.3) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = 'rgba(191,219,254,0.7)'; c.beginPath(); c.moveTo(f.x, f.y - 50); for (let k = 0; k < 5; k++) c.lineTo(f.x + (Math.random() - 0.5) * 30, f.y - 50 + k * 12); c.stroke(); c.restore(); } }
        else if (f.kind === 'thunder') { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(191,219,254,${1 - u})`; c.lineWidth = 8 * (1 - u) + 2; c.beginPath(); c.arc(f.x, f.y, f.R * (0.3 + 0.7 * u), 0, Math.PI * 2); c.stroke(); const g = c.createRadialGradient(f.x, f.y, 2, f.x, f.y, f.R * 0.6); g.addColorStop(0, `rgba(255,255,255,${0.8 * (1 - u)})`); g.addColorStop(1, 'rgba(147,197,253,0)'); c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y, f.R * 0.6, 0, Math.PI * 2); c.fill(); c.restore(); }
        else if (f.kind === 'rock') { if (f.done) { c.save(); c.globalAlpha = Math.max(0, f.t / 0.5); c.fillStyle = '#78716c'; c.beginPath(); c.arc(f.x, f.y, 7, 0, Math.PI * 2); c.fill(); c.restore(); return; } if (f.delay > 0) return; const k = Math.min(1, -f.delay / f.fall); c.save(); c.translate(f.x, f.y - (1 - k) * 280); c.rotate(f.rot + k * 4); c.fillStyle = '#a8a29e'; c.strokeStyle = '#44403c'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-8, -3); c.lineTo(-2, -8); c.lineTo(7, -5); c.lineTo(8, 4); c.lineTo(-3, 8); c.closePath(); c.fill(); c.stroke(); c.restore(); }
        else if (f.kind === 'gacha') { if (o.hp <= 0) return; const G = o.gacha27, n = f.n, rare = n >= 15 ? '#facc15' : n >= 8 ? '#f472b6' : '#a5b4fc'; c.save(); c.translate(o.x, o.y - o.radius - 48);
            c.fillStyle = 'rgba(30,27,75,0.92)'; c.strokeStyle = rare; c.lineWidth = 2.5; c.beginPath(); c.rect(-34, -20, 68, 34); c.fill(); c.stroke();
            if (n >= 8) { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = hexA(rare, 0.4 + Math.sin(now * 12) * 0.3); c.lineWidth = 6; c.strokeRect(-37, -23, 74, 40); c.restore(); }
            const spinning = !G || G.i === 0, idx = spinning ? Math.floor(now * 16) % 10 : G.res;
            [-1, 0, 1].forEach(j => { const id = MH23[(idx + j + 10) % 10].k; c.save(); c.globalAlpha = j ? 0.35 : 1; drawMhIcon27(c, id, j * 20, -3, j ? 0.7 : 1, 0); c.restore(); });
            c.font = 'bold 11px sans-serif'; c.textAlign = 'center'; c.fillStyle = rare; c.fillText(`${G ? G.i : 0}/${n}`, 0, 26); c.restore(); }
    });
    players.forEach(p => {
        if (p.hp <= 0 || !ok27(p)) return;
        const M = p.ninMark27; if (M && M.until > now27()) { c.save(); c.translate(p.x, p.y - p.radius - 14); c.rotate(now * 3); c.fillStyle = 'rgba(167,139,250,0.9)'; c.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? 3 : 7, t = k * Math.PI / 4; c.lineTo(Math.cos(t) * r, Math.sin(t) * r); } c.closePath(); c.fill(); c.restore(); }
        if (isKhai27(p) && (p.khaiSt27 || 0) > 0) { c.save(); for (let k = 0; k < p.khaiSt27; k++) { const t = now * 1.5 + k * Math.PI * 2 / p.khaiSt27; c.save(); c.translate(p.x + Math.cos(t) * (p.radius + 12), p.y + Math.sin(t) * (p.radius + 12)); c.rotate(t); c.fillStyle = 'rgba(224,242,254,0.85)'; c.strokeStyle = '#94a3b8'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(0, -5); c.lineTo(3, 0); c.lineTo(0, 5); c.lineTo(-3, 0); c.closePath(); c.fill(); c.stroke(); c.restore(); } c.restore(); }
        if (isNinja27(p) && p.ninHide27 && p === localPlayer()) { c.save(); c.strokeStyle = 'rgba(167,139,250,0.6)'; c.setLineDash([3, 4]); c.beginPath(); c.arc(p.x, p.y, p.radius + 6, 0, Math.PI * 2); c.stroke(); c.restore(); }
    });
    c.restore();
};

/* ---------- Bản Đồ Lập Thể: dựng khung 1 lần, chỉ cập nhật ô (chạm trên điện thoại không bị trượt do vẽ lại) ---------- */
tcHudRender25 = function () {
    const d = document.getElementById('tc-hud'); if (!d || !tcHud25) return;
    const me = localPlayer(), H = tcHud25, z = H.z, zl = me && cubeZone23(me), locks = zl && zl.locks;
    if (net.role !== 'guest' && (!zl || !me || me.hp <= 0)) { tcHudClose25(); return; }
    if (zl) { z.x = zl.x; z.y = zl.y; z.h = zl.h; }
    if (d._mode27 !== H.mode || !d.querySelector('.grid')) { // dựng khung
        d._mode27 = H.mode;
        let cells = ''; for (let i = 0; i < 25; i++) cells += `<button class="c" data-i="${i}"></button>`;
        d.innerHTML = `<div class="box"><h2>🧊 BẢN ĐỒ LẬP THỂ</h2><div class="sub">Trận đấu vẫn tiếp diễn · 🟢 bạn 🔴 địch ⬛ chướng ngại</div><div class="tabs">${Object.keys(TC_MODES25).map(k => `<button class="tab ${H.mode === k ? 'on' : ''}" data-m="${k}">${TC_MODES25[k][0]}</button>`).join('')}</div><div class="grid">${cells}</div><div class="hint">${TC_MODES25[H.mode][1]}</div><div class="bar"><button class="go">THỰC HIỆN</button><button class="x">ĐÓNG</button></div></div>`;
        d.querySelectorAll('.tab').forEach(b => b.onclick = () => { H.mode = b.dataset.m; H.sel = []; AudioSys.play('tick', 0.3); tcHudRender25(); });
        d.querySelectorAll('.c').forEach(b => b.onclick = () => { const i = +b.dataset.i, s = H.sel; if (H.mode === 'move') { if (s.length >= 2) s.length = 0; if (s[0] !== i) s.push(i); } else { const j = s.indexOf(i); if (j >= 0) s.splice(j, 1); else { if (s.length >= 3) s.shift(); s.push(i); } } AudioSys.play('tick', 0.3); tcHudRender25(); });
        d.querySelector('.go').onclick = () => { const need = H.mode === 'move' ? 2 : 1; if (H.sel.length < need) return; const mode = H.mode, sel = H.sel.slice(); tcHudClose25(); if (net.role === 'guest') netSend({ t: 'tcAct', mode, cells: sel }); else tcExec25(localPlayer(), mode, sel); };
        d.querySelector('.x').onclick = tcHudClose25;
    }
    const cs = 2 * z.h / 5;
    d.querySelectorAll('.c').forEach(b => {
        const i = +b.dataset.i, cx = z.x - z.h + cs * ((i % 5) + 0.5), cy = z.y - z.h + cs * (Math.floor(i / 5) + 0.5); let ic = '';
        players.forEach(q => { if (q && q.hp > 0 && ok27(q) && Math.abs(q.x - cx) < cs / 2 && Math.abs(q.y - cy) < cs / 2 && (!me || (q.phase26 || 0) === (me.phase26 || 0))) ic += q === me ? '🟢' : (me && sameTeam(me, q)) ? '🔵' : '🔴'; });
        W25.forEach(f => { if (f && f.kind === 'tcDrop' && Math.abs(f.x - cx) < cs / 2 && Math.abs(f.y - cy) < cs / 2) ic += TCF25[f.k].i; else if (f && f.kind === 'tcBlock' && Math.abs(f.x - cx) < cs / 2 && Math.abs(f.y - cy) < cs / 2) ic += '⬛'; });
        if (b.textContent !== ic) b.textContent = ic;
        const cl = H.mode === 'move' ? (H.sel[0] === i ? 'a' : H.sel[1] === i ? 'b' : '') : (H.sel.includes(i) ? 's' : '');
        b.className = `c ${cl} ${locks && locks[i] > now27() ? 'lk' : ''}`;
    });
    const go = d.querySelector('.go'); if (go) go.disabled = H.sel.length < (H.mode === 'move' ? 2 : 1);
};
const _tcHudCloseR27 = tcHudClose25;
tcHudClose25 = function () { const d = document.getElementById('tc-hud'); if (d) d._mode27 = null; return _tcHudCloseR27(); };
