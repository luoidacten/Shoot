/** ==================== rework34: KIẾM KHAI ĐẶC SẮC · CHÉM LƯỚT TRONG LÃNH ĐỊA · SANDBOX ĐA DỤNG ====================
 * 1) Kiếm Khai (KHAI): mỗi nhát chém có ẢNH GƯƠNG chém lặp lại sau 0.22s (40% sát thương, từ chỗ vung kiếm);
 *    nhát 3 = HOA KÍNH TOẢ (vòng cánh hoa quanh người, kéo địch vào giữa); đủ 12 Kính Lực → MÃN NGUYỆT: 3 nhát kế
 *    thành trăng khuyết lớn (tầm +45, ×1.35, lướt tới). Kính Hoa Trảm để lại 3 TẤM GƯƠNG dọc đường bay, vỡ nổ lần hai.
 * 2) Trong Lãnh Địa Trăng Trong Nước: chém / đâm bằng kiếm trăng đều LƯỚT tới; chém Kiếm Khai trong lãnh địa cũng lướt ngắn.
 * 3) Sandbox: tab 🔎 TÌM (mọi thứ: vũ khí, thẻ, phép, lợi thế, thẻ độc quyền), ô tìm ở tab Vũ khí, tab 👑 ĐỘC QUYỀN,
 *    ghim ⭐ (lưu trên máy), nút test nhanh (hồi chiêu ngay, xếp hình nộm hàng / vòng), phím "/" để tìm.
 */

/* ============================== 1) KIẾM KHAI ============================== */
WEAPONS.KHAI.desc = 'Kiếm gương độc quyền của KHAI. Mỗi nhát chém kèm ẢNH GƯƠNG chém lặp lại (40%). Nhát 3: HOA KÍNH TOẢ — vòng cánh hoa quanh người kéo địch vào. Mỗi nhát trúng +1 KÍNH LỰC (tối đa 12); đầy 12 → MÃN NGUYỆT: 3 nhát kế là trăng khuyết lớn, lướt tới, ×1.35. Giữ rồi thả: KÍNH HOA TRẢM — sóng gương xuyên theo Kính Lực, để lại 3 tấm gương vỡ nổ lần hai. Nút 🪞: chạm = bản sao, giữ = Lãnh Địa.';
const inMoonDom34 = p => !!(p && p.phase26 && typeof kDomPh31 === 'function' && kDomPh31(p.phase26));
function khaiArc34(p, x, y, ang, R, half, dmg, o) {
    const hit = enemiesOf(p).filter(e => ok30(e) && !(e.air > 0) && dist(e.x, e.y, x, y) < R + (e.radius || 18) && Math.abs(angleDiff(Math.atan2(e.y - y, e.x - x), ang)) < half);
    hit.forEach(e => dealDamage(e, dmg, p.id, Object.assign({ melee: true, knock: 140, angle: Math.atan2(e.y - y, e.x - x) }, o || {})));
    return hit;
}
khaiFire30 = function (p, w, ang, charge) {
    const m = attackMult(p, w) * (p.meleeMult || 1);
    if (charge >= 0.9) { // KÍNH HOA TRẢM + 3 tấm gương
        const k = p.kl30 || 0; meleeBook(p, w, ang, 34); p.kl30 = 0; p.mangu34 = 0;
        W30.push({ kind: 'kWave', owner: p.id, x: p.x + Math.cos(ang) * 20, y: p.y + Math.sin(ang) * 20, a: ang, sp: 950, d: 0, max: 520, W: 60 + k * 5, dmg: (48 + 14 * k) * m, hit: new Set(), k });
        [150, 300, 450].forEach((d, i) => { const x = p.x + Math.cos(ang) * d, y = p.y + Math.sin(ang) * d; if (!pointInObstacle(x, y, 8)) W30.push({ kind: 'pane34', owner: p.id, x, y, a: ang + Math.PI / 2, t: 0.9 + i * 0.12, T: 0.9 + i * 0.12, dmg: (14 + 4 * k) * m }); });
        if (k >= 8) clones30(p).forEach(c => { c.dashA = ang; c.dashT = 0.3; c.cd = 0; });
        floatText(p.x, p.y - 52, `🪞 KÍNH HOA TRẢM${k ? ' ×' + k : ''}`, '#e0f2fe', 15); addShake(5 + k * 0.5); AudioSys.playAt('glass', p.x, p.y, 0.6); AudioSys.playAt('whoosh', p.x, p.y, 0.6);
        return;
    }
    const now = world.time, n = (p.kh30N = now - (p.kh30T || -9) < 1.2 ? ((p.kh30N || 0) % 3) + 1 : 1); p.kh30T = now;
    const full = (p.mangu34 || 0) > 0, dom = inMoonDom34(p);
    meleeBook(p, w, ang, n === 3 ? 30 : 20);
    if (full || dom) slide23(p, ang, full ? 120 : 70, 0.12, 3); // lướt khi chém (Mãn Nguyệt / trong lãnh địa)
    const R = (n === 3 ? 140 : 125) + (full ? 45 : 0), half = n === 3 ? 1.4 : 1.1, dmg = (n === 3 ? 48 : 34) * m * (full ? 1.35 : 1), x0 = p.x, y0 = p.y;
    const doHit = () => {
        const hit = khaiArc34(p, p.x, p.y, ang, R, half, dmg, { knock: n === 3 ? 200 : 120 });
        hit.forEach(e => spark(e.x, e.y, '#e0f2fe', 5, 200, 0.3, 2));
        if (hit.length) { khaiGain30(p, hit.length); hitStop(0.04); }
        W30.push({ kind: 'kSlash34', owner: p.id, x: p.x, y: p.y, a: ang, R, sw: n === 2 ? -1 : 1, big: full, t: 0.26, T: 0.26 });
        W30.push({ kind: 'echo34', owner: p.id, x: p.x, y: p.y, a: ang, R, half, sw: n === 2 ? 1 : -1, dmg: dmg * 0.4, delay: 0.22, t: 0.5, T: 0.5 });
        if (n === 3) { // HOA KÍNH TOẢ: kéo địch quanh người vào giữa
            foes30(p, p.x, p.y, 190).forEach(e => { const a = Math.atan2(p.y - e.y, p.x - e.x); e.kx += Math.cos(a) * 380; e.ky += Math.sin(a) * 380; e.st.slow = Math.max(e.st.slow || 0, 0.6); });
            W30.push({ kind: 'petals32', owner: p.id, x: p.x, y: p.y, n: 22, sp: 260, seed: Math.random() * 99, t: 1, T: 1 });
            W30.push({ kind: 'ripple31', owner: p.id, x: p.x, y: p.y, t: 0.6, T: 0.6, big: 1 });
        }
        if (full) { p.mangu34--; if (p.mangu34 <= 0) floatText(p.x, p.y - 50, '🌙 Mãn Nguyệt tan', '#bae6fd', 11); }
        AudioSys.playAt(n === 3 ? 'glass' : 'swing', p.x, p.y, 0.45);
        hitDecoysObs(p, p.x + Math.cos(ang) * 70, p.y + Math.sin(ang) * 70, 50, 30);
    };
    if (full || dom) p.shotQueue.push({ t: 0.1, fn: () => { if (p.hp > 0) doHit(); } }); else doHit();
    if (full) afterImages(p, x0, y0, x0 + Math.cos(ang) * 110, y0 + Math.sin(ang) * 110, 3, '#bae6fd');
};
// đầy Kính Lực → Mãn Nguyệt
const _khaiGainR34 = khaiGain30;
khaiGain30 = function (p, n) {
    const k0 = p.kl30 || 0; const r = _khaiGainR34(p, n);
    if (k0 < 12 && p.kl30 >= 12 && !(p.mangu34 > 0)) { p.mangu34 = 3; floatText(p.x, p.y - 64, '🌕 MÃN NGUYỆT — 3 nhát trăng khuyết', '#f0f9ff', 15); W30.push({ kind: 'ripple31', owner: p.id, x: p.x, y: p.y, t: 0.7, T: 0.7, big: 1 }); AudioSys.playAt('shield_up', p.x, p.y, 0.5); }
    return r;
};
function stepKhai34(o, f, dt) {
    if (f.kind === 'echo34') { if (f.delay > 0) { f.delay -= dt; if (f.delay <= 0) { f.fired = true; khaiArc34(o, f.x, f.y, f.a, f.R, f.half, f.dmg, { knock: 60, echo34: true }).forEach(e => spark(e.x, e.y, '#bae6fd', 4, 160, 0.3, 2)); AudioSys.playAt('glass', f.x, f.y, 0.2); } } return f.t <= 0; }
    if (f.kind === 'pane34') { if (f.t <= 0) { foes30(o, f.x, f.y, 70).forEach(e => { dealDamage(e, f.dmg, o.id, { knock: 180, angle: Math.atan2(e.y - f.y, e.x - f.x) }); e.st.slow = Math.max(e.st.slow || 0, 0.6); }); W30.push({ kind: 'shards', owner: o.id, x: f.x, y: f.y, t: 0.5, T: 0.5, seed: Math.random() * 99, big: 1 }); AudioSys.playAt('glass', f.x, f.y, 0.4); return true; } return false; }
    return f.t <= 0;
}
const _step30R34 = step30;
step30 = function (f, dt) { if (f && (f.kind === 'echo34' || f.kind === 'pane34' || f.kind === 'kSlash34')) { const o = pOf30(f.owner); if (!o) return true; f.t -= dt; return stepKhai34(o, f, dt); } return _step30R34(f, dt); };
const _resetR34 = resetPlayerForRound;
resetPlayerForRound = function (p) { const r = _resetR34(p); p.mangu34 = 0; return r; };
// kiếm Khai: thêm vầng sáng trăng khi Mãn Nguyệt + cánh hoa bay theo lưỡi
const _artKhaiR34 = ART2.KHAI;
ART2.KHAI = (c, w, r, x0, ch, now, p) => {
    _artKhaiR34(c, w, r, x0, ch, now, p);
    if (p && p.mangu34 > 0) { c.save(); c.globalCompositeOperation = 'lighter'; const L = 62; const g = c.createRadialGradient(r + 11 + L * 0.6, 0, 0, r + 11 + L * 0.6, 0, 34); g.addColorStop(0, 'rgba(240,249,255,0.55)'); g.addColorStop(1, 'rgba(186,230,253,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(r + 11 + L * 0.6, 0, 44, 16, 0, 0, Math.PI * 2); c.fill(); c.restore(); }
    c.fillStyle = 'rgba(249,168,212,0.8)'; for (let i = 0; i < 3; i++) { const k = ((now * 0.9 + i / 3) % 1), x = r + 14 + k * 48, y = Math.sin(now * 5 + i * 2) * 6 * k; c.save(); c.globalAlpha = 1 - k; c.translate(x, y); c.rotate(now * 3 + i); c.beginPath(); c.ellipse(0, 0, 2.6, 1.4, 0, 0, Math.PI * 2); c.fill(); c.restore(); }
};

/* ============================== 2) LÃNH ĐỊA: KIẾM TRĂNG LƯỚT KHI ĐÁNH ============================== */
const _moonStrikeR34 = moonStrike32;
moonStrike32 = function (p, ang, charge) {
    if (!p.dSword31) return false;
    const thrust = charge >= 0.9, x0 = p.x, y0 = p.y;
    slide23(p, ang, thrust ? 200 : 140, thrust ? 0.16 : 0.13, 4);
    afterImages(p, x0, y0, x0 + Math.cos(ang) * (thrust ? 200 : 140), y0 + Math.sin(ang) * (thrust ? 200 : 140), 4, '#e0f2fe');
    // vệt nước dưới chân khi lướt
    W30.push({ kind: 'ripple31', owner: p.id, x: x0, y: y0, t: 0.6, T: 0.6 });
    const S = p.dSword31; p.dSword31 = null;
    p.shotQueue.push({ t: thrust ? 0.15 : 0.12, fn: () => { if (p.hp <= 0) return; p.dSword31 = S; _moonStrikeR34(p, ang, charge); } });
    p.cooldown = Math.max(p.cooldown, 10); p.lastFireT = world.time;
    return true;
};

/* ============================== 3) SANDBOX ĐA DỤNG ============================== */
const SBX34 = { q: '', pins: [] };
try { SBX34.pins = JSON.parse(localStorage.getItem('sbPins34') || '[]') || []; } catch (e) { SBX34.pins = []; }
const savePins34 = () => { try { localStorage.setItem('sbPins34', JSON.stringify(SBX34.pins)); } catch (e) { /* bỏ qua */ } };
const norm34 = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
const EXCL_LIST34 = () => [['seven', 'Sát Thủ Số 7'], ['commander', 'Chỉ Huy Sư Đoàn'], ['grandCmd', 'Tổng Chỉ Huy'], ['khaiCard', 'Khai'], ['chaosCard', 'Rất Rất Nhiều Hỗn Loạn???'], ['ninjaCard', 'Ám Nhẫn'], ['hunterCard', 'Thợ Săn Xạ Kích']].filter(([id]) => CARDS[id]);
function sbAll34() {
    const out = [];
    Object.values(WEAPONS).forEach(w => { if (w && w.id && w.name && w.id !== 'NONE' && !w.robo) out.push({ t: 'wep', id: w.id, icon: w.icon || '❔', name: w.name, sub: (POLY_WEPS && POLY_WEPS.includes(w.id) ? 'Đa hình' : w.type === 'MELEE' ? 'Cận chiến' : w.type === 'GUN' ? 'Súng' : w.type === 'SHIELD' ? 'Khiên' : 'Vật ném') + ' · bậc ' + (w.tier || 1), desc: stripTags(w.desc || '') }); });
    const excl = new Set(EXCL_LIST34().map(e => e[0]));
    Object.values(CARDS).forEach(c => { if (c && c.id && c.name && (c.kind === 'S' || c.kind === 'P')) out.push({ t: excl.has(c.id) ? 'excl' : 'card', id: c.id, icon: c.icon || '🃏', name: c.name, sub: excl.has(c.id) ? '👑 Thẻ độc quyền' : c.kind === 'S' ? '⚡ Kỹ năng' : '🛡 Nội tại', desc: stripTags(c.desc || '') }); });
    Object.keys(SPELLS).forEach(id => { const s = SPELLS[id]; out.push({ t: 'spell', id, icon: s.icon, name: s.name, sub: '✨ Phép · hồi ' + (s.cd || '?') + 's', desc: stripTags(s.desc || '') }); });
    ADV_IDS.forEach(id => { const a = ADVANTAGES[id]; if (a) out.push({ t: 'adv', id, icon: a.icon, name: a.name, sub: '⭐ Lợi thế', desc: stripTags(a.desc || '') }); });
    return out;
}
function sbOn34(me, it) {
    if (it.t === 'wep') return me.inventory.some(w => w && w.id === it.id);
    if (it.t === 'card' || it.t === 'excl') return (me.build || []).includes(it.id);
    if (it.t === 'spell') return (me.spells || []).some(s => s.id === it.id);
    if (it.t === 'adv') return me.adv === it.id;
    return false;
}
function sbItem34(me, it) {
    const pin = SBX34.pins.includes(it.t + ':' + it.id);
    return `<div class="sb34-row"><button class="sb-it ${sbOn34(me, it) ? 'on' : ''}" data-x34="use" data-t="${it.t}" data-v="${esc(it.id)}"><i>${it.icon}</i><span><b>${esc(it.name)}</b> <small>${esc(it.sub)}${it.desc ? ' · ' + esc(it.desc).slice(0, 110) : ''}</small></span></button><button class="sb34-pin ${pin ? 'on' : ''}" data-x34="pin" data-t="${it.t}" data-v="${esc(it.id)}" title="Ghim">${pin ? '★' : '☆'}</button></div>`;
}
function sbFindList34() {
    const L = document.getElementById('sb34-list'), me = players[0]; if (!L || !me) return;
    const q = norm34(SBX34.q.trim()), all = sbAll34();
    const pins = all.filter(it => SBX34.pins.includes(it.t + ':' + it.id));
    let html = '';
    if (!q) {
        html += pins.length ? `<div class="sb-lbl">⭐ ĐÃ GHIM (${pins.length})</div>` + pins.map(it => sbItem34(me, it)).join('') : '<div class="sb-note">Bấm ☆ cạnh một món để ghim lên đây (lưu trên máy này).</div>';
        html += '<div class="sb-note">Gõ tên hoặc mô tả để tìm trong <b>tất cả</b> vũ khí, thẻ, phép, lợi thế. Gõ không dấu cũng được (vd: "kinh hoa", "lanh dia", "no lan").</div>';
    } else {
        const res = all.filter(it => norm34(it.name + ' ' + it.id + ' ' + it.sub + ' ' + it.desc).includes(q))
            .sort((a, b) => (norm34(b.name).includes(q) - norm34(a.name).includes(q)) || a.name.localeCompare(b.name, 'vi'));
        const groups = [['wep', '🔫 VŨ KHÍ'], ['excl', '👑 THẺ ĐỘC QUYỀN'], ['card', '🃏 THẺ'], ['spell', '✨ PHÉP'], ['adv', '⭐ LỢI THẾ']];
        html += groups.map(([t, n]) => { const g = res.filter(it => it.t === t); return g.length ? `<div class="sb-lbl">${n} (${g.length})</div>` + g.slice(0, 40).map(it => sbItem34(me, it)).join('') : ''; }).join('') || '<div class="sb-note">Không tìm thấy.</div>';
    }
    L.innerHTML = html;
}
function sbUse34(t, v) {
    const me = players[0]; if (!me) return;
    if (t === 'wep') { while (me.inventory.length < 2) me.inventory.push({ ...WEAPONS.NONE }); me.inventory[SB.slot] = makeWeapon(v, me); me.weaponIdx = SB.slot; me.cooldown = 0; me.charge = 0; floatText(me.x, me.y - 30, `${WEAPONS[v].icon} ${WEAPONS[v].name}`, '#fff', 14); }
    else if (t === 'excl') { // thẻ độc quyền: thay cả bộ, nhận vũ khí riêng
        const x = me.x, y = me.y, a = me.angle; me.build = [v]; me.adv = null; resetPlayerForRound(me); me.x = x; me.y = y; me.angle = a; (me.spells || []).forEach(s => s.cd = 0);
        floatText(me.x, me.y - 40, `👑 ${CARDS[v].name}`, '#fde68a', 15);
    }
    else if (t === 'card') { const i = me.build.indexOf(v); if (i >= 0) me.build.splice(i, 1); else { if (CARDS[v].kind === 'S' && me.build.filter(id => CARDS[id] && CARDS[id].kind === 'S').length >= 3) { floatText(me.x, me.y - 30, 'Tối đa 3 kỹ năng — bỏ bớt trước', '#fca5a5', 13); return; } me.build.push(v); } sbRebuild(me); }
    else if (t === 'spell') { me.spells = me.spells || []; const i = me.spells.findIndex(s => s.id === v); if (i >= 0) me.spells.splice(i, 1); else { if (me.spells.length >= 3) me.spells.shift(); me.spells.push({ id: v, cd: 0 }); } }
    else if (t === 'adv') { me.adv = me.adv === v ? null : v; sbRebuild(me); }
}
function sbDummies34(shape) {
    const me = players[0], ds = players.slice(1); if (!ds.length) { for (let i = 0; i < 3; i++) sbAddDummy(false); }
    const L = players.slice(1);
    L.forEach((q, i) => {
        let x, y;
        if (shape === 'line') { x = me.x + 160 + i * 70; y = me.y; }
        else if (shape === 'ring') { const a = i / L.length * Math.PI * 2; x = me.x + Math.cos(a) * 200; y = me.y + Math.sin(a) * 200; }
        else { const a = (i - (L.length - 1) / 2) * 0.35; x = me.x + Math.cos(a) * 260; y = me.y + Math.sin(a) * 260; }
        const s = umbFreeSpot(q, x, y); q.x = s.x; q.y = s.y; q.vx = q.vy = q.kx = q.ky = 0; q.dead = false; if (q.hp <= 0) q.hp = q.maxHp;
    });
}
window.addEventListener('load', () => {
    if (typeof SB === 'undefined' || typeof sbRender !== 'function') return;
    const css = document.createElement('style');
    css.textContent = `#sb-panel .sb34-row{display:flex;gap:4px;align-items:stretch;margin-bottom:4px}#sb-panel .sb34-row .sb-it{flex:1;margin:0}
#sb-panel .sb34-pin{flex:none;width:30px;border:1px solid rgba(148,163,184,.25);background:rgba(30,41,59,.55);color:#94a3b8;border-radius:8px;cursor:pointer;font-size:15px}
#sb-panel .sb34-pin.on{color:#facc15;border-color:#facc15}
#sb-panel .sb34-q{position:sticky;top:-8px;z-index:2;background:rgba(10,15,28,.98);padding:6px 0}
#sb-panel input.sb34-in{width:100%;box-sizing:border-box;background:#0f172a;border:1px solid #38bdf8;border-radius:8px;color:#e2e8f0;padding:8px 10px;font:13px system-ui,sans-serif;touch-action:manipulation;user-select:text}`;
    document.head.appendChild(css);
    SB.tab = 'find';
    const _sbRenderBodyR34 = sbRenderBody;
    sbRender = function () {
        const el = $('sb-panel'), me = players[0]; if (!el || !me) return;
        const tabs = [['find', '🔎 Tìm'], ['wep', '🔫 Vũ khí'], ['excl', '👑 Độc quyền'], ['card', '🃏 Thẻ'], ['spell', '✨ Phép'], ['adv', '⭐ Lợi thế'], ['world', '🌍 Thế giới']];
        el.innerHTML = `<div class="sb-head"><div class="sb-title"><span>🧪 SANDBOX</span><span><button class="sb-chip" data-act="reset-dps">↺ Đo lại</button> <button class="sb-chip" data-act="close">✕</button></span></div>
          <div class="sb-dps"><div><b id="sb-d1">0</b><span>DPS (5s)</span></div><div><b id="sb-d2">0</b><span>ĐÒN CUỐI</span></div><div><b id="sb-d3">0</b><span>TỔNG</span></div></div></div>
          <div class="sb-tabs">${tabs.map(([k, n]) => `<button data-tab="${k}" class="${SB.tab === k ? 'on' : ''}">${n}</button>`).join('')}</div>
          <div class="sb-body" id="sb-body"></div>`;
        sbRenderBody();
    };
    sbRenderBody = function () {
        const b = $('sb-body'), me = players[0]; if (!b || !me) return;
        const quick = `<div class="sb-lbl">⚡ TEST NHANH</div><div class="sb-row"><button class="sb-chip" data-x34="cd">⏱ Hồi chiêu ngay</button><button class="sb-chip" data-x34="full">💚 Đầy máu + đạn</button><button class="sb-chip" data-x34="line">🎯 Hình nộm thành hàng</button><button class="sb-chip" data-x34="ring">⭕ Vây quanh</button><button class="sb-chip" data-x34="arc">🌙 Hình quạt</button></div>`;
        if (SB.tab === 'find') {
            b.innerHTML = `<div class="sb34-q"><input class="sb34-in" placeholder="🔎 Tìm vũ khí, thẻ, phép, lợi thế… (phím /)" value="${esc(SBX34.q)}"></div>
              <div class="sb-row">Gắn vũ khí vào: <button class="sb-chip ${SB.slot === 0 ? 'on' : ''}" data-act="slot" data-val="0">① ${esc(me.inventory[0] ? me.inventory[0].name : '-')}</button><button class="sb-chip ${SB.slot === 1 ? 'on' : ''}" data-act="slot" data-val="1">② ${esc(me.inventory[1] ? me.inventory[1].name : '-')}</button></div>
              ${quick}<div id="sb34-list"></div>`;
            sbFindList34(); return;
        }
        if (SB.tab === 'excl') {
            b.innerHTML = `<div class="sb-note">Bấm để nhận thẻ độc quyền ngay (thay cả bộ thẻ, nhận vũ khí riêng của thẻ).</div><div class="sb-list">${EXCL_LIST34().map(([id]) => { const c = CARDS[id]; return `<button class="sb-it ${(me.build || []).includes(id) ? 'on' : ''}" data-x34="use" data-t="excl" data-v="${id}"><i>${c.icon}</i><span><b>${esc(c.name)}</b> <small>${esc(stripTags(c.desc)).slice(0, 260)}</small></span></button>`; }).join('')}</div>${quick}`;
            return;
        }
        _sbRenderBodyR34();
        if (SB.tab === 'wep') { // ô tìm vũ khí
            const box = document.createElement('div'); box.className = 'sb34-q'; box.innerHTML = '<input class="sb34-in" data-wq="1" placeholder="🔎 Lọc vũ khí theo tên…">'; b.insertBefore(box, b.firstChild);
            const inp = box.querySelector('input'); inp.value = SBX34.wq || '';
            const apply = () => { const q = norm34(inp.value); SBX34.wq = inp.value; b.querySelectorAll('.sb-grid .sb-it').forEach(it => { it.style.display = !q || norm34(it.textContent).includes(q) ? '' : 'none'; }); };
            inp.addEventListener('input', apply); apply();
        }
        if (SB.tab === 'world') b.insertAdjacentHTML('afterbegin', quick);
    };
    const panel = document.getElementById('sb-panel');
    panel.addEventListener('input', e => { if (e.target.classList.contains('sb34-in') && !e.target.dataset.wq) { SBX34.q = e.target.value; sbFindList34(); } });
    panel.addEventListener('keydown', e => { if (e.target.classList.contains('sb34-in')) e.stopPropagation(); });
    panel.addEventListener('click', e => {
        const t = e.target.closest('[data-x34]'); if (!t) return; e.stopPropagation();
        const me = players[0]; if (!me) return; const a = t.dataset.x34; AudioSys.play('ui', 0.3);
        if (a === 'pin') { const k = t.dataset.t + ':' + t.dataset.v, i = SBX34.pins.indexOf(k); if (i >= 0) SBX34.pins.splice(i, 1); else SBX34.pins.push(k); savePins34(); sbFindList34(); return; }
        if (a === 'use') { sbUse34(t.dataset.t, t.dataset.v); if (SB.tab === 'find') sbFindList34(); else sbRender(); return; }
        if (a === 'cd') { (me.skills || []).forEach(s => s.cd = 0); (me.spells || []).forEach(s => s.cd = 0); me.ex30Cd = 0; me.kdomCd31 = 0; me.domainUsed25 = false; me.tcCd25 = 0; me.moonCd24 = 0; floatText(me.x, me.y - 30, '⏱ Hồi chiêu xong', '#7dd3fc', 13); return; }
        if (a === 'full') { me.hp = me.maxHp; me.inventory.forEach(w => { if (w && w.magSize) { w.mag = typeof effMag === 'function' ? effMag(me, w) : w.magSize; w.reloading = false; } }); return; }
        if (a === 'line' || a === 'ring' || a === 'arc') { sbDummies34(a); return; }
    }, true);
    window.addEventListener('keydown', e => { if (!SB.on || e.key !== '/' || (e.target && e.target.tagName === 'INPUT')) return; e.preventDefault(); SB.panel = true; SB.tab = 'find'; sbPanel(true); setTimeout(() => { const i = document.querySelector('#sb-panel .sb34-in'); if (i) i.focus(); }, 30); });
});

/* ============================== VẼ ============================== */
const _drawW2FxR34 = drawW2Fx;
drawW2Fx = function (now) {
    _drawW2FxR34(now);
    const c = ctx, me = localPlayer(), vp = me ? (me.phase26 || 0) : 0;
    for (const f of W30) {
        if (!f || (f.kind !== 'kSlash34' && f.kind !== 'echo34' && f.kind !== 'pane34')) continue;
        const o = pOf30(f.owner); if (!o || (o.phase26 || 0) !== vp) continue;
        c.save();
        try {
            if (f.kind === 'kSlash34' || (f.kind === 'echo34' && f.fired)) {
                const T = f.kind === 'echo34' ? 0.28 : f.T, el = f.kind === 'echo34' ? (f.T - f.t) - 0.22 : f.T - f.t, u = Math.min(1, el / T); if (u < 0 || u >= 1) { c.restore(); continue; }
                const echo = f.kind === 'echo34', R = f.R + (echo ? 6 : 0), half = 1.2, s = f.sw || 1, a0 = f.a - half * s, a1 = a0 + 2 * half * s * Math.min(1, u * 2.4);
                c.translate(f.x, f.y); c.globalCompositeOperation = 'lighter';
                const g = c.createRadialGradient(0, 0, R * 0.5, 0, 0, R);
                if (echo) { g.addColorStop(0, 'rgba(186,230,253,0)'); g.addColorStop(0.85, `rgba(186,230,253,${0.5 * (1 - u)})`); g.addColorStop(1, `rgba(125,211,252,${0.35 * (1 - u)})`); }
                else { g.addColorStop(0, 'rgba(224,242,254,0)'); g.addColorStop(0.8, `rgba(240,249,255,${0.85 * (1 - u)})`); g.addColorStop(1, `rgba(249,168,212,${(f.big ? 0.8 : 0.5) * (1 - u)})`); }
                c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, Math.min(a0, a1), Math.max(a0, a1)); c.arc(0, 0, R * 0.62, Math.max(a0, a1), Math.min(a0, a1), true); c.closePath(); c.fill();
                c.strokeStyle = echo ? `rgba(186,230,253,${0.6 * (1 - u)})` : `rgba(255,255,255,${1 - u})`; c.lineWidth = echo ? 1.5 : 2.5; if (echo) c.setLineDash([6, 5]);
                c.beginPath(); c.arc(0, 0, R, Math.min(a0, a1), Math.max(a0, a1)); c.stroke(); c.setLineDash([]);
                if (!echo) for (let i = 0; i < 6; i++) { const a = a0 + (a1 - a0) * (i / 5), rr = R * (0.8 + 0.25 * Math.sin(i * 3)); c.globalAlpha = 1 - u; c.fillStyle = i % 2 ? '#fbcfe8' : '#f0f9ff'; c.beginPath(); c.ellipse(Math.cos(a) * rr, Math.sin(a) * rr, 3, 1.6, a + u * 6, 0, Math.PI * 2); c.fill(); }
            } else if (f.kind === 'pane34') {
                const u = 1 - f.t / f.T, k = Math.min(1, (f.T - f.t) / 0.2); c.translate(f.x, f.y); c.rotate(f.a); c.globalAlpha = k;
                const g = c.createLinearGradient(-14, -30, 14, 30); g.addColorStop(0, 'rgba(240,249,255,0.85)'); g.addColorStop(0.5, 'rgba(147,197,253,0.55)'); g.addColorStop(1, 'rgba(249,168,212,0.75)');
                c.fillStyle = g; c.fillRect(-12, -30, 24, 60); c.strokeStyle = '#f8fafc'; c.lineWidth = 2; c.strokeRect(-12, -30, 24, 60);
                c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(-10, -28 + ((now * 70) % 56), 20, 3);
                if (u > 0.7) { c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-12, -10); c.lineTo(4, 2); c.lineTo(-6, 20); c.moveTo(12, -20); c.lineTo(2, 2); c.stroke(); }
            }
        } catch (e) { /* bỏ qua */ }
        c.restore();
    }
};
