/** ==================== rework31: KHẢI — LÃNH ĐỊA · TRĂNG TRONG NƯỚC (vạn kiếm sức mạnh) ====================
 * Khải: CHẠM nút phụ 🪞 (phím 4) = gọi bản sao (theo vũ khí đang cầm: Kiếm Khải 2 / Kính Hoa 1); GIỮ ~0.45s = mở LÃNH ĐỊA.
 * Lãnh Địa: không gian riêng (pha `phase26`, dùng chung hệ thống rework26/28) nhốt Khải + 1 địch gần nhất, 25 giây, hồi 45 giây,
 * hết giờ chỉ kết thúc (không ai chết). Trong đó KIẾM rơi liên tục — mỗi kiếm mang 1 sức mạnh: MỌI phép bổ trợ (SPELLS) hoặc
 * 1 kỹ năng độc quyền (của các thẻ độc quyền / vũ khí đặc biệt). Chỉ Khải chạm kiếm → sức mạnh tự kích hoạt về phía địch.
 * Bản ghi lãnh địa `kDom`, kiếm `kSword` nằm trong W30 (đồng bộ online sẵn).
 */
const KDOM31 = { T: 25, CD: 45, HOLD: 0.45, MAXS: 10, EVERY: 1.4 };
const kDomOf31 = p => W30.find(f => f && f.kind === 'kDom' && (f.owner === p.id || f.eid === p.id));
const kDomPh31 = ph => W30.find(f => f && f.kind === 'kDom' && f.ph === ph);

/* ---------- sức mạnh của kiếm ---------- */
function foeNear31(p, R) { return enemiesOf(p).filter(e => ok30(e) && dist(e.x, e.y, p.x, p.y) < (R || 900)).sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y))[0]; }
function aimAt31(p, e) { if (!e) return; const a = Math.atan2(e.y - p.y, e.x - p.x); if (!isFinite(a)) return; p.angle = a; p.skillAng = a; p.skillDist = Math.min(420, dist(p.x, p.y, e.x, e.y)); }
// kỹ năng độc quyền (sát thương viết theo mốc 200 máu, tự ×3 khi chạy trong ngữ cảnh kỹ năng)
const XPOW31 = {
    x_blades: ['⚔', 'VẠN ĐAO QUY NHẤT', '#f472b6', p => { const e = foeNear31(p); const x = e ? e.x : p.x + Math.cos(p.angle) * 200, y = e ? e.y : p.y + Math.sin(p.angle) * 200; for (let k = 0; k < 12; k++) { const a = Math.random() * 6.28, r = Math.random() * 90; W30.push({ kind: 'fBlade31', owner: p.id, x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, delay: 0.15 + k * 0.05, t: 1.5, sk: true }); } }],
    x_oc: ['🎛️', 'ÉP XUNG', '#facc15', p => { p.st.haste = Math.max(p.st.haste || 0, 4); p.st.rage = Math.max(p.st.rage || 0, 4); (p.skills || []).forEach(s => { if (s) s.cd = Math.max(0, s.cd - 3); }); ring(p.x, p.y, 10, 90, '#facc15', 0.5, 5); }],
    x_cube: ['🧊', 'NGỤC LẬP THỂ', '#c4b5fd', p => { const e = foeNear31(p); if (!e) return; e.st.root = Math.max(e.st.root || 0, 1.6); W30.push({ kind: 'cage31', owner: p.id, eid: e.id, x: e.x, y: e.y, t: 1.6, T: 1.6, sk: true }); }],
    x_dice: ['🎲', 'XÚC XẮC HỖN LOẠN', '#f0abfc', p => { for (let k = 0; k < 2; k++) { const C = CHAOS27[Math.floor(Math.random() * CHAOS27.length)]; try { C[3](p); } catch (e) { console.error(e); } W30.push({ kind: 'dice30', owner: p.id, ic: C[0], col: C[2], k, t: 1, T: 1 }); } }],
    x_nin: ['🥷', 'ẢNH SÁT', '#a78bfa', p => { const T = enemiesOf(p).filter(q => ok30(q) && dist(q.x, q.y, p.x, p.y) < 500).slice(0, 2); if (!T.length) return; W30.push({ kind: 'ninUlt', owner: p.id, ids: T.map(q => q.id), n: 0, N: 3, gap: 0, t: 1.2, struck: new Set(), sk: true }); p.st.invuln = Math.max(p.st.invuln || 0, 0.6); }],
    x_mirror: ['🪞', 'VẠN KÍNH QUY TÂM', '#f9a8d4', p => { aimAt31(p, foeNear31(p)); khaiUlt30(p); }],
    x_spear: ['🔱', 'PHÁ THIÊN', '#bfdbfe', p => { const e = foeNear31(p), a = e ? Math.atan2(e.y - p.y, e.x - p.x) : p.angle; W30.push({ kind: 'tSpear30', owner: p.id, x: p.x + Math.cos(a) * 22, y: p.y + Math.sin(a) * 22, a, d: 0, max: 900, sp: 1750, hit: new Set(), zap: 0, m: 0.45, noStick: true, sk: true }); AudioSys.playAt('throw', p.x, p.y, 0.8); }],
    x_rail: ['⚡', 'CHÙM TIA RAILGUN', '#22d3ee', p => { const e = foeNear31(p), a = e ? Math.atan2(e.y - p.y, e.x - p.x) : p.angle, L = 1100; beams.push({ x1: p.x, y1: p.y, x2: p.x + Math.cos(a) * L, y2: p.y + Math.sin(a) * L, life: 0.4, maxLife: 0.4, color: '#22d3ee' }); beams.push({ x1: p.x, y1: p.y, x2: p.x + Math.cos(a) * L, y2: p.y + Math.sin(a) * L, life: 0.2, maxLife: 0.2, color: '#ffffff' }); railLineR29(p, p.x, p.y, a, L, 22).forEach(h => dealDamage(h.e, 45, p.id, { knock: 260, angle: a })); flash('#22d3ee', 0.15); addShake(8); AudioSys.playAt('rail', p.x, p.y, 0.7); }],
    x_vt: ['🔮', 'TUYỆT DIỆT QUANG', '#fde047', p => { const e = foeNear31(p); if (!e) return; zones.push({ type: 'artyWarn', x: e.x, y: e.y, r: 110, t: 0.6, maxT: 0.6, owner: p.id, tick: 0 }); W30.push({ kind: 'orb31', owner: p.id, x: e.x, y: e.y, t: 0.6, T: 0.6, sk: true }); }]
};
const XPOW_IDS31 = Object.keys(XPOW31);
function powPool31() { return { sp: Object.keys(SPELLS).filter(id => SPELLS[id] && typeof SPELLS[id].cast === 'function'), x: XPOW_IDS31 }; }
function powInfo31(pw) {
    if (!pw) return ['?', '?', '#e5e7eb'];
    if (pw.startsWith('x_')) { const X = XPOW31[pw]; return X ? [X[0], X[1], X[2]] : ['?', pw, '#e5e7eb']; }
    const S = SPELLS[pw.slice(3)]; return S ? [S.icon, S.name, '#fde68a'] : ['?', pw, '#e5e7eb'];
}
function rollPow31() { const P = powPool31(); return Math.random() < 0.32 || !P.sp.length ? XPOW_IDS31[Math.floor(Math.random() * XPOW_IDS31.length)] : 'sp:' + P.sp[Math.floor(Math.random() * P.sp.length)]; }
/** kích hoạt sức mạnh của kiếm (cho Khải), nhắm về địch gần nhất */
function firePow31(p, pw) {
    const e = foeNear31(p), sv = { a: p.angle, sa: p.skillAng, sd: p.skillDist }; aimAt31(p, e);
    const I = powInfo31(pw);
    try {
        if (pw.startsWith('x_')) asSkill26(() => XPOW31[pw][3](p));
        else { // phép bổ trợ thật: chèn tạm 1 ô phép rồi dùng qua castSpell (đủ mọi lớp bọc: tỉ lệ ×3, hiệu ứng…)
            const id = pw.slice(3); p.spells = p.spells || []; const i = p.spells.length; p.spells.push({ id, cd: 0 });
            try { castSpell(p, i); } finally { p.spells.splice(i, 1); }
        }
    } catch (err) { console.error(err); }
    if (!(pw === 'sp:flash' || pw === 'sp:blink')) { p.skillAng = sv.sa; p.skillDist = sv.sd; }
    floatText(p.x, p.y - 70, `🗡️ ${I[0]} ${I[1]}`, I[2], 15);
    W30.push({ kind: 'powFx31', owner: p.id, col: I[2], t: 0.6, T: 0.6 });
    AudioSys.playAt('clang', p.x, p.y, 0.4); AudioSys.playAt('magic', p.x, p.y, 0.4);
}

/* ---------- mở / đóng lãnh địa ---------- */
function khaiDomain31(p) {
    if (!p || p.hp <= 0 || !isKhai27(p)) return false;
    if (kDomOf31(p)) return false;
    if ((p.kdomCd31 || 0) > 0) { if (!p.isBot) floatText(p.x, p.y - 34, `🌕 Lãnh Địa hồi ${Math.ceil(p.kdomCd31)}s`, '#94a3b8', 12); return false; }
    if (p.phase26) { if (!p.isBot) floatText(p.x, p.y - 34, '🌕 Đang ở trong một lãnh địa khác', '#94a3b8', 12); return false; }
    const a0 = p.aimAngle !== undefined ? p.aimAngle : p.angle;
    const cand = enemiesOf(p).filter(e => ok30(e) && !e.phase26 && dist(e.x, e.y, p.x, p.y) < 560);
    const e = cand.filter(q => Math.abs(angleDiff(Math.atan2(q.y - p.y, q.x - p.x), a0)) < 0.6).sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y))[0]
        || cand.sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y))[0];
    if (!e) { p.kdomCd31 = 3; if (!p.isBot) floatText(p.x, p.y - 34, '🌕 Không có kẻ địch trong tầm (560)', '#94a3b8', 12); return false; }
    p.kdomCd31 = KDOM31.CD;
    const ph = ++domSeq26, h = Math.max(280, Math.min(MAP_W, MAP_H) * 0.24);
    const cx = Math.max(h, Math.min(MAP_W - h, p.x)), cy = Math.max(h, Math.min(MAP_H - h, p.y));
    for (let i = bullets.length - 1; i >= 0; i--) { const b = bullets[i]; if (b && (b.owner === p.id || b.owner === e.id)) bullets.splice(i, 1); }
    const ox = e.x, oy = e.y;
    p.phase26 = ph; e.phase26 = ph; [p, e].forEach(q => { if (q.travel) { q.travel = null; q.air = 0; q.airH = 0; } });
    place23(p, cx - h * 0.35, cy) || place23(p, cx, cy);
    place23(e, cx + h * 0.35, cy) || place23(e, cx + 60, cy);
    clones30(p).forEach((c, i) => { c.x = cx - h * 0.35 + Math.cos(i * 2.1) * 70; c.y = cy + Math.sin(i * 2.1) * 70; });
    const D = { kind: 'kDom', owner: p.id, eid: e.id, ph, x: cx, y: cy, h, t: KDOM31.T, T: KDOM31.T, spawn: 0.3, last: 99, ename: pName24(e) };
    W30.push(D);
    for (let k = 0; k < 6; k++) spawnSword31(D, 0.2 + k * 0.12);
    W23.push({ kind: 'rift', owner: p.id, x1: ox, y1: oy, x2: e.x, y2: e.y, t: 0.5, T: 0.5 });
    e.stun = Math.max(e.stun || 0, 0.6); addShake(8); flash('#bae6fd', 0.3);
    AudioSys.playAt('magic', p.x, p.y, 0.9); AudioSys.playAt('freeze', p.x, p.y, 0.5);
    floatText(p.x, p.y - 70, `🌕 LÃNH ĐỊA · TRĂNG TRONG NƯỚC · nhốt ${D.ename}`, '#e0f2fe', 16);
    return true;
}
function endDom31(D, why) {
    const o = pOf30(D.owner), e = pOf30(D.eid);
    [o, e].forEach(q => { if (q && q.phase26 === D.ph) q.phase26 = 0; });
    for (let i = bullets.length - 1; i >= 0; i--) { const b = bullets[i]; if (b && b.phase26 === D.ph) bullets.splice(i, 1); }
    for (let i = W30.length - 1; i >= 0; i--) { const f = W30[i]; if (f && f.kind === 'kSword' && f.ph === D.ph) W30.splice(i, 1); }
    if (o && ok30(o) && why) floatText(o.x, o.y - 64, why, '#bae6fd', 14);
    if (o) AudioSys.playAt('glass', o.x, o.y, 0.6);
}
function spawnSword31(D, delay) {
    const pad = 50; let x, y, k = 0;
    do { x = D.x - D.h + pad + Math.random() * (2 * D.h - 2 * pad); y = D.y - D.h + pad + Math.random() * (2 * D.h - 2 * pad); k++; } while (k < 8 && inPh30(D.ph, () => pointInObstacle(x, y, 20)));
    W30.push({ kind: 'kSword', owner: D.owner, ph: D.ph, x, y, pw: rollPow31(), z: 520, delay: delay || 0, t: 40, rot: (Math.random() - 0.5) * 0.5 });
}
function stepDom31(o, D, dt) {
    const e = pOf30(D.eid);
    if (!e || e.hp <= 0 || o.hp <= 0 || (o.phase26 || 0) !== D.ph || (e.phase26 || 0) !== D.ph) {
        const why = o.hp > 0 && (!e || e.hp <= 0) ? '🌕 LÃNH ĐỊA TAN · KHẢI THẮNG' : '🌕 LÃNH ĐỊA TAN'; endDom31(D, why); return true;
    }
    if (D.t <= 0) { endDom31(D, '🌕 TRĂNG LẶN · LÃNH ĐỊA KẾT THÚC'); return true; }
    if (D.t <= 5 && Math.floor(D.t) !== D.last) { D.last = Math.floor(D.t); floatText(D.x, D.y - D.h + 30, `🌕 ${Math.max(0, Math.ceil(D.t))}`, '#bae6fd', 16); }
    // giữ 2 người trong đấu trường, xoá đạn bay ra ngoài
    [o, e].forEach(q => { if (q.travel || !ok30(q)) return; const pad = q.radius + 2, x = Math.max(D.x - D.h + pad, Math.min(D.x + D.h - pad, q.x)), y = Math.max(D.y - D.h + pad, Math.min(D.y + D.h - pad, q.y)); if ((x !== q.x || y !== q.y) && !pointInObstacle(x, y, q.radius)) { q.x = x; q.y = y; } });
    for (let i = bullets.length - 1; i >= 0; i--) { const b = bullets[i]; if (b && b.phase26 === D.ph && (Math.abs(b.x - D.x) > D.h || Math.abs(b.y - D.y) > D.h)) bullets.splice(i, 1); }
    // kiếm rơi
    D.spawn -= dt;
    if (D.spawn <= 0) { D.spawn = KDOM31.EVERY; const n = W30.filter(f => f && f.kind === 'kSword' && f.ph === D.ph).length; if (n < KDOM31.MAXS) { spawnSword31(D, 0); if (n < 4) spawnSword31(D, 0.2); } }
    return false;
}
function stepSword31(o, f, dt) {
    const D = kDomPh31(f.ph); if (!D) return true;
    if (f.delay > 0) { f.delay -= dt; return false; }
    if (f.z > 0) { f.z = Math.max(0, f.z - 1100 * dt); if (f.z === 0) { spark(f.x, f.y, '#e0f2fe', 8, 180, 0.3, 2); W30.push({ kind: 'ripple31', owner: f.owner, x: f.x, y: f.y, t: 0.6, T: 0.6 }); AudioSys.playAt('clang', f.x, f.y, 0.15); } return false; }
    if (o.hp > 0 && (o.phase26 || 0) === f.ph && dist(o.x, o.y, f.x, f.y) < (o.radius || 18) + 24) { firePow31(o, f.pw); W30.push({ kind: 'ripple31', owner: f.owner, x: f.x, y: f.y, t: 0.6, T: 0.6, big: 1 }); return true; }
    return f.t <= 0;
}

/* ---------- các hiệu ứng của sức mạnh độc quyền ---------- */
function stepPowFx31(o, f, dt) {
    if (f.kind === 'fBlade31') { if (f.delay > 0) { f.delay -= dt; return false; } if (!f.done) { f.done = true; foes30(o, f.x, f.y, 42).forEach(e => dealDamage(e, 6, o.id, { knock: 80, angle: Math.atan2(e.y - f.y, e.x - f.x) })); spark(f.x, f.y, '#f9a8d4', 6, 200, 0.3, 2); AudioSys.playAt('swing', f.x, f.y, 0.15); } return f.t <= 0; }
    if (f.kind === 'cage31') { const e = pOf30(f.eid); if (e && ok30(e)) { f.x = e.x; f.y = e.y; } if (f.t <= 0) { if (e && ok30(e)) { dealDamage(e, 30, o.id, { knock: 300, angle: Math.atan2(e.y - o.y, e.x - o.x) }); blast30(o, e.x, e.y, 90, 0, { col: '#c4b5fd' }); } return true; } return false; }
    if (f.kind === 'orb31') { if (f.t <= 0) { foes30(o, f.x, f.y, 110).forEach(e => { dealDamage(e, 40, o.id, { knock: 260, angle: Math.atan2(e.y - f.y, e.x - f.x) }); e.stun = Math.max(e.stun || 0, 0.5); }); beams.push({ x1: f.x, y1: f.y - 900, x2: f.x, y2: f.y, life: 0.5, maxLife: 0.5, color: '#fde047' }); flash('#fef9c3', 0.2); addShake(10); AudioSys.playAt('laser', f.x, f.y, 0.8); return true; } return false; }
    return f.t <= 0;
}
const _step30R31 = step30;
step30 = function (f, dt) {
    if (!f) return true;
    const k = f.kind;
    if (k === 'kDom' || k === 'kSword' || k === 'fBlade31' || k === 'cage31' || k === 'orb31' || k === 'ripple31' || k === 'powFx31') {
        const o = pOf30(f.owner); if (!o) return true;
        if (f.t !== undefined) f.t -= dt;
        if (k === 'kDom') return stepDom31(o, f, dt);
        if (k === 'kSword') return stepSword31(o, f, dt);
        if (k === 'ripple31' || k === 'powFx31') return f.t <= 0;
        return stepPowFx31(o, f, dt);
    }
    return _step30R31(f, dt);
};

/* ---------- nút phụ: chạm = bản sao, giữ = lãnh địa ---------- */
const _exKindR31 = exKind30;
exKind30 = function (p) { if (p && p.hp > 0 && isKhai27(p)) return 'khai'; return _exKindR31(p); };
const _exBtnR31 = exBtn30;
exBtn30 = function (p, hold) {
    if (p && isKhai27(p) && p.hp > 0) { if (hold) return khaiDomain31(p); const w = getCurrentWeapon(p); return khaiSummon30(p, w && w.id === 'KHAI' ? 'khai' : 'khtn'); }
    return _exBtnR31(p);
};
// nút 🌙 cũ không còn dùng cho Khải (đã gộp vào nút 🪞)
const _khtnBtnR31 = khtnBtn24;
khtnBtn24 = function (p) { if (p && isKhai27(p)) return; return _khtnBtnR31(p); };
let exHold31 = null;
const exSend31 = hold => { const me = localPlayer(); if (!me || !['PLAYING', 'KO'].includes(gameState)) return; if (net.role === 'guest') netSend({ t: 'ex30', hold: !!hold }); else exBtn30(me, !!hold); };
exDown30 = function () {
    const me = localPlayer(); if (!me || !exKind30(me)) return;
    if (!isKhai27(me)) return exSend31(false);
    if (exHold31) return;
    exHold31 = { t0: performance.now(), fired: false, tm: setTimeout(() => { if (exHold31 && !exHold31.fired) { exHold31.fired = true; exSend31(true); } }, KDOM31.HOLD * 1000) };
};
exUp30 = function () {
    if (!exHold31) return; clearTimeout(exHold31.tm);
    if (!exHold31.fired) exSend31(false);
    exHold31 = null;
};
const _onHostDataR31 = onHostData;
onHostData = function (g, m) { if (m && m.t === 'ex30') { exBtn30(players.find(q => q.id === g.id), !!m.hold); return; } return _onHostDataR31(g, m); };
const _exUiR31 = exUi30;
exUi30 = function () {
    _exUiR31();
    const me = localPlayer(), btn = document.getElementById('ex30'), mb = document.getElementById('khtn-moon');
    if (!me || !isKhai27(me)) return;
    if (mb) mb.style.display = 'none';
    if (btn && btn.style.display !== 'none') {
        const w = getCurrentWeapon(me), src = w && w.id === 'KHAI' ? 'khai' : 'khtn', cd = me.ex30Cd || 0;
        const held = exHold31 && !exHold31.fired ? Math.min(1, (performance.now() - exHold31.t0) / (KDOM31.HOLD * 1000)) : 0;
        btn.textContent = held > 0.25 ? '🌕' : cd > 0 ? Math.ceil(cd) : `🪞${clones30(me, src).length}/${KHAI_MAX30[src]}`;
        btn.style.fontSize = '14px';
        const dcd = me.kdomCd31 || 0;
        btn.style.boxShadow = held > 0 ? `inset 0 ${-54 * held}px 0 rgba(186,230,253,0.45)` : 'none';
        btn.title = `Chạm: gọi bản sao · Giữ: Lãnh Địa Trăng Trong Nước${dcd > 0 ? ' (hồi ' + Math.ceil(dcd) + 's)' : ''}`;
        btn.style.borderColor = dcd > 0 ? 'rgba(239,231,214,.35)' : '#bae6fd';
    }
};

/* ---------- vòng lặp phụ: hồi chiêu, bot ---------- */
const _upeR31 = updatePartyExtras;
updatePartyExtras = function (dt) {
    const r = _upeR31(dt);
    players.forEach(p => {
        if (!p) return; if (p.kdomCd31 > 0) p.kdomCd31 = Math.max(0, p.kdomCd31 - dt);
        if (!p.isBot || p.hp <= 0 || !isKhai27(p) || !isFinite(p.x)) return;
        if (!p.phase26 && !(p.kdomCd31 > 0)) { const e = foeNear31(p, 420); if (e && Math.random() < dt * 0.5) khaiDomain31(p); }
    });
    return r;
};
// bot Khải trong lãnh địa: chạy nhặt kiếm gần nhất
const _botThinkR31 = botThink;
botThink = function (p, dt) {
    const out = _botThinkR31(p, dt);
    try {
        if (out && p && p.isBot && p.hp > 0 && isKhai27(p) && p.phase26) {
            const s = W30.filter(f => f && f.kind === 'kSword' && f.ph === p.phase26 && f.z <= 0 && !(f.delay > 0)).sort((a, b) => dist(a.x, a.y, p.x, p.y) - dist(b.x, b.y, p.x, p.y))[0];
            if (s && (dist(s.x, s.y, p.x, p.y) < 320 || Math.random() < 0.6)) { const a = Math.atan2(s.y - p.y, s.x - p.x); out.move = { x: Math.cos(a), y: Math.sin(a) }; }
        }
    } catch (e) { console.warn(e); }
    return out;
};
const _resetR31 = resetPlayerForRound;
resetPlayerForRound = function (p) {
    for (let i = W30.length - 1; i >= 0; i--) { const f = W30[i]; if (f && f.kind === 'kDom' && (f.owner === p.id || f.eid === p.id)) W30.splice(i, 1); }
    const r = _resetR31(p); p.kdomCd31 = 0; return r;
};
const _snapPlayerR31 = snapPlayer;
snapPlayer = function (p) { const o = _snapPlayerR31(p); if (o.x30) o.x30.dc = Math.round((p.kdomCd31 || 0) * 10) / 10; return o; };
const _applySnapR31 = applySnapshot;
applySnapshot = function (s) { const dcs = {}; try { (s && s.players || []).forEach(q => { if (q && q.x30) dcs[q.id] = q.x30.dc; }); } catch (e) { /* bỏ qua */ } const r = _applySnapR31(s); players.forEach(p => { if (p && dcs[p.id] !== undefined) p.kdomCd31 = dcs[p.id]; }); return r; };

/* ---------- mô tả ---------- */
EXCL27.khai.desc = EXCL27.khai.desc.replace('Nút 🪞 (phím 4): TRIỆU BẢN SAO', 'Nút 🪞 (phím 4): CHẠM = TRIỆU BẢN SAO; GIỮ = LÃNH ĐỊA · TRĂNG TRONG NƯỚC (nhốt 1 kẻ địch 25 giây trong không gian riêng — vạn kiếm rơi xuống, mỗi kiếm mang 1 phép bổ trợ hoặc 1 kỹ năng độc quyền, Khải chạm là tự kích hoạt; hồi 45 giây). CHẠM:');
CARDS.khaiCard.desc = EXCL27.khai.desc; ADVANTAGES.khaiAdv.desc = EXCL27.khai.desc;

/* ---------- VẼ ---------- */
function drawMoonArena31(c, D, now) {
    const h = D.h, x0 = D.x - h, y0 = D.y - h, S = 2 * h, B = 6000;
    c.save();
    c.fillStyle = '#020617'; c.fillRect(D.x - B, D.y - B, 2 * B, B - h); c.fillRect(D.x - B, D.y + h, 2 * B, B - h); c.fillRect(D.x - B, y0, B - h, S); c.fillRect(D.x + h, y0, B - h, S);
    for (let k = 0; k < 80; k++) { const sx = D.x + Math.sin(k * 12.9898) * 1400, sy = D.y + Math.cos(k * 78.233) * 1100; if (Math.abs(sx - D.x) < h + 6 && Math.abs(sy - D.y) < h + 6) continue; c.fillStyle = `rgba(224,242,254,${0.2 + 0.4 * Math.abs(Math.sin(now * 1.1 + k))})`; c.fillRect(sx, sy, 2, 2); }
    // mặt nước tĩnh
    const g = c.createRadialGradient(D.x, D.y, 20, D.x, D.y, h * 1.45); g.addColorStop(0, '#12324a'); g.addColorStop(0.6, '#0a1f33'); g.addColorStop(1, '#050f1d'); c.fillStyle = g; c.fillRect(x0, y0, S, S);
    // vầng trăng phản chiếu ở giữa
    c.save(); c.globalCompositeOperation = 'lighter';
    const mg = c.createRadialGradient(D.x, D.y, 0, D.x, D.y, h * 0.5); mg.addColorStop(0, 'rgba(240,249,255,0.32)'); mg.addColorStop(0.35, 'rgba(186,230,253,0.14)'); mg.addColorStop(1, 'rgba(186,230,253,0)'); c.fillStyle = mg; c.beginPath(); c.arc(D.x, D.y, h * 0.5, 0, Math.PI * 2); c.fill();
    for (let i = 0; i < 7; i++) { const yy = D.y - 40 + i * 13, w = (70 - Math.abs(i - 3) * 14) * (1 + 0.08 * Math.sin(now * 2 + i)); c.fillStyle = `rgba(240,249,255,${0.28 - Math.abs(i - 3) * 0.05})`; c.fillRect(D.x - w / 2 + Math.sin(now * 1.5 + i) * 6, yy, w, 3); }
    c.restore();
    // gợn nước
    c.strokeStyle = 'rgba(186,230,253,0.10)'; c.lineWidth = 1.5;
    for (let i = 0; i < 5; i++) { const r = ((now * 40 + i * (h / 5)) % h); c.beginPath(); c.ellipse(D.x, D.y, r, r * 0.92, 0, 0, Math.PI * 2); c.stroke(); }
    // cánh hoa trôi
    for (let k = 0; k < 18; k++) { const px = x0 + ((Math.sin(k * 7.1) * 0.5 + 0.5) * S + now * (8 + k % 5)) % S, py = y0 + (Math.cos(k * 3.7) * 0.5 + 0.5) * S; c.fillStyle = 'rgba(249,168,212,0.45)'; c.beginPath(); c.ellipse(px, py, 4, 2, k + now, 0, Math.PI * 2); c.fill(); }
    // viền: khung gương bạc
    c.globalCompositeOperation = 'lighter'; c.strokeStyle = `rgba(186,230,253,${0.5 + Math.sin(now * 3) * 0.15})`; c.lineWidth = 5; c.strokeRect(x0, y0, S, S); c.strokeStyle = 'rgba(224,242,254,0.25)'; c.lineWidth = 16; c.strokeRect(x0 - 8, y0 - 8, S + 16, S + 16);
    c.restore();
}
const _drawFootR31 = drawFootprints;
drawFootprints = function (vx0, vx1, vy0, vy1) {
    const r = _drawFootR31(vx0, vx1, vy0, vy1);
    const me = localPlayer(), vp = me ? (me.phase26 || 0) : 0;
    if (vp) { const D = kDomPh31(vp); if (D) { try { drawMoonArena31(ctx, D, performance.now() / 1000); } catch (e) { console.error(e); } } }
    return r;
};
function drawSword31(c, f, now) {
    const I = powInfo31(f.pw), xs = f.pw && f.pw.startsWith('x_'), col = I[2];
    const z = f.delay > 0 ? 520 : f.z || 0;
    if (f.delay > 0) return;
    // bóng dưới đất
    c.fillStyle = `rgba(0,0,0,${0.35 - Math.min(0.3, z / 2000)})`; c.beginPath(); c.ellipse(f.x, f.y + 2, 9 + z * 0.01, 4, 0, 0, Math.PI * 2); c.fill();
    c.save(); c.translate(f.x, f.y - z); c.rotate(f.rot);
    if (z <= 0) { // cắm đất: quầng sáng + nhãn
        c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, -14, 0, 0, -14, 34); g.addColorStop(0, hexA(col, 0.45 + 0.15 * Math.sin(now * 4 + f.x))); g.addColorStop(1, hexA(col, 0)); c.fillStyle = g; c.beginPath(); c.arc(0, -14, 34, 0, Math.PI * 2); c.fill(); c.restore();
    }
    // thân kiếm (mũi chúc xuống đất)
    const bl = c.createLinearGradient(-3, 0, 3, 0); bl.addColorStop(0, '#e2e8f0'); bl.addColorStop(0.5, xs ? '#fbcfe8' : '#ffffff'); bl.addColorStop(1, '#94a3b8');
    c.fillStyle = bl; c.beginPath(); c.moveTo(-3, -34); c.lineTo(3, -34); c.lineTo(3, -4); c.lineTo(0, 4); c.lineTo(-3, -4); c.closePath(); c.fill();
    c.fillStyle = xs ? '#db2777' : '#a16207'; c.fillRect(-9, -38, 18, 4); c.fillStyle = '#1f2937'; c.fillRect(-2, -50, 4, 12); c.fillStyle = col; c.beginPath(); c.arc(0, -52, 3.4, 0, Math.PI * 2); c.fill();
    c.restore();
    if (z <= 0) { // biểu tượng sức mạnh nổi trên chuôi
        const by = f.y - 70 + Math.sin(now * 2.4 + f.x) * 3;
        c.fillStyle = 'rgba(11,12,15,0.72)'; c.beginPath(); c.arc(f.x, by, 13, 0, Math.PI * 2); c.fill(); c.strokeStyle = col; c.lineWidth = 1.5; c.stroke();
        c.font = '14px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(I[0], f.x, by + 1);
        const me = localPlayer(); if (me && dist(me.x, me.y, f.x, f.y) < 170 && me.id === f.owner) { c.font = '700 9px ' + FONT; c.fillStyle = col; c.fillText(I[1], f.x, by - 21); }
    } else { c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = hexA(col, 0.4); c.lineWidth = 2; c.beginPath(); c.moveTo(f.x, f.y - z - 54); c.lineTo(f.x, f.y - z - 54 - 60); c.stroke(); c.restore(); }
}
const _drawW2FxR31 = drawW2Fx;
drawW2Fx = function (now) {
    _drawW2FxR31(now);
    const c = ctx, me = localPlayer(), vp = me ? (me.phase26 || 0) : 0;
    for (const f of W30) {
        if (!f) continue; const k = f.kind;
        if (k === 'kSword') { if (f.ph === vp) { c.save(); try { drawSword31(c, f, now); } catch (e) { /* bỏ qua */ } c.restore(); } continue; }
        const o = pOf30(f.owner); if (!o || (o.phase26 || 0) !== vp) continue;
        c.save();
        try {
            if (k === 'ripple31') { const u = 1 - f.t / f.T; c.strokeStyle = `rgba(224,242,254,${0.7 * (1 - u)})`; c.lineWidth = f.big ? 3 : 2; c.beginPath(); c.ellipse(f.x, f.y, (f.big ? 70 : 40) * u + 6, ((f.big ? 70 : 40) * u + 6) * 0.6, 0, 0, Math.PI * 2); c.stroke(); }
            else if (k === 'powFx31') { const u = 1 - f.t / f.T; c.globalCompositeOperation = 'lighter'; c.strokeStyle = hexA(f.col, 1 - u); c.lineWidth = 4; c.beginPath(); c.arc(o.x, o.y, o.radius + 4 + u * 50, 0, Math.PI * 2); c.stroke(); }
            else if (k === 'fBlade31') { if (f.delay > 0) { const z = f.delay * 900; c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(f.x, f.y, 6, 3, 0, 0, Math.PI * 2); c.fill(); c.translate(f.x, f.y - z); c.fillStyle = '#fbcfe8'; c.fillRect(-2, -26, 4, 26); c.fillStyle = '#831843'; c.fillRect(-6, -30, 12, 3); } else { c.globalAlpha = Math.max(0, f.t / 1.3); c.translate(f.x, f.y); c.fillStyle = '#f9a8d4'; c.fillRect(-1.5, -18, 3, 18); } }
            else if (k === 'cage31') { const s = 40, u = Math.min(1, (f.T - f.t) / 0.25); c.translate(f.x, f.y); c.rotate(now * 0.8); c.strokeStyle = `rgba(196,181,253,${0.9 * u})`; c.lineWidth = 3; c.strokeRect(-s * u, -s * u, 2 * s * u, 2 * s * u); c.rotate(0.785); c.strokeStyle = `rgba(167,139,250,${0.5 * u})`; c.strokeRect(-s * 0.8 * u, -s * 0.8 * u, 1.6 * s * u, 1.6 * s * u); }
            else if (k === 'orb31') { const u = 1 - f.t / f.T; c.strokeStyle = `rgba(253,224,71,${0.4 + 0.5 * u})`; c.lineWidth = 2; c.beginPath(); c.arc(f.x, f.y, 110 * (1 - u * 0.7), 0, Math.PI * 2); c.stroke(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(254,249,195,${0.15 + 0.3 * u})`; c.fillRect(f.x - 6 * u, f.y - 900, 12 * u, 900); }
        } catch (e) { /* bỏ qua */ }
        c.restore();
    }
    // HUD trong lãnh địa: thời gian còn lại
    if (vp) { const D = kDomPh31(vp); if (D) { c.save(); c.font = '700 13px ' + FONT; c.textAlign = 'center'; c.fillStyle = '#e0f2fe'; c.fillText(`🌕 LÃNH ĐỊA · TRĂNG TRONG NƯỚC · ${Math.max(0, Math.ceil(D.t))}s`, D.x, D.y - D.h - 14); c.restore(); } }
};
// hiệu ứng chuyển riêng khi vào Lãnh Địa của Khải (trăng tròn + gợn nước)
const _phaseFxR31 = drawPhaseFx27;
drawPhaseFx27 = function () {
    const me = localPlayer(), ph = me ? (me.phase26 || 0) : 0, D = ph ? kDomPh31(ph) : null;
    if (!D || ph === lastPhase27 && !(phaseFx27 && phaseFx27.k31)) return _phaseFxR31();
    if (ph !== lastPhase27) { phaseFx27 = { kind: 'in', k31: true, t0: performance.now() / 1000 }; lastPhase27 = ph; }
    const u = (performance.now() / 1000 - phaseFx27.t0) / 1.3; if (u >= 1) { phaseFx27 = null; return; }
    const c = ctx, W = c.canvas.width, H = c.canvas.height, cx = W / 2, cy = H / 2, M = Math.max(W, H), k = u < 0.4 ? u / 0.4 : 1 - (u - 0.4) / 0.6;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = `rgba(2,6,23,${0.9 * k})`; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'lighter';
    const R = M * 0.12 * (0.6 + 0.4 * Math.min(1, u * 2)), g = c.createRadialGradient(cx, cy - M * 0.04, 0, cx, cy - M * 0.04, R * 2.2); g.addColorStop(0, `rgba(240,249,255,${0.9 * k})`); g.addColorStop(0.45, `rgba(186,230,253,${0.4 * k})`); g.addColorStop(1, 'rgba(186,230,253,0)'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy - M * 0.04, R * 2.2, 0, Math.PI * 2); c.fill();
    for (let i = 0; i < 5; i++) { const rr = M * (0.1 + u * 0.6 + i * 0.07); c.strokeStyle = `rgba(186,230,253,${0.5 * k * (1 - i * 0.15)})`; c.lineWidth = 2; c.beginPath(); c.ellipse(cx, cy + M * 0.08, rr, rr * 0.25, 0, 0, Math.PI * 2); c.stroke(); }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = Math.min(1, k * 1.6);
    c.font = `900 ${Math.round(M * 0.034)}px system-ui,sans-serif`; c.textAlign = 'center'; c.fillStyle = '#f0f9ff'; c.strokeStyle = 'rgba(0,0,0,0.6)'; c.lineWidth = 5;
    c.strokeText('🌕 LÃNH ĐỊA · TRĂNG TRONG NƯỚC', cx, cy + M * 0.15); c.fillText('🌕 LÃNH ĐỊA · TRĂNG TRONG NƯỚC', cx, cy + M * 0.15);
    c.font = `700 ${Math.round(M * 0.016)}px system-ui,sans-serif`; c.fillStyle = '#bae6fd'; c.fillText('Vạn kiếm rơi xuống · chạm kiếm để mượn sức mạnh', cx, cy + M * 0.185);
    c.restore();
};
