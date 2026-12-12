'use strict';
// ===== حصن الصحراء - المرحلة 1: القرية =====
const TW = 96, TH = 48, N = 28;
const RES = ['food', 'wood', 'stone', 'gold'];
const RN = { food: 'طعام', wood: 'خشب', stone: 'حجر', gold: 'ذهب' };
const _ic = (c1, c2, d) => `<svg width="15" height="15" viewBox="0 0 16 16" style="vertical-align:-3px"><circle cx="8" cy="8" r="7" fill="${c1}" stroke="${c2}" stroke-width="1.5"/>${d}</svg>`;
const RI = { food: _ic('#e2c23a', '#8a6a0c', '<path d="M8 3v10M8 6l-3-2M8 6l3-2M8 9l-3-2M8 9l3-2" stroke="#6b4a08" stroke-width="1.2" fill="none"/>'),
  wood: _ic('#a8733a', '#4a2c10', '<circle cx="8" cy="8" r="3.5" fill="#d4a368" stroke="#4a2c10"/>'),
  stone: _ic('#a6a099', '#5a554d', '<path d="M3 11l3-6 4 1 3 5z" fill="#d0cabd" stroke="#5a554d"/>'),
  gold: _ic('#ffcf3a', '#8a5a0c', '<text x="8" y="12" font-size="10" text-anchor="middle" fill="#8a5a0c" font-weight="700">$</text>') };
const MAXLV = 5;

const DEFS = {
  hall:     { n: 3, name: 'قاعة القرية', desc: 'قلب المملكة. ترقيتها تفتح مباني جديدة وتزود سعة المخازن.', cost: { wood: 120, stone: 60, gold: 20 }, time: 40, max: 5, lim: 1 },
  farm:     { n: 3, name: 'مزرعة', desc: 'تنتج الطعام لأهل القرية والجيش.', cost: { wood: 60, stone: 10 }, time: 12, prod: ['food', 0.9], lim: 4, hall: 1 },
  sawmill:  { n: 2, name: 'منشرة', desc: 'تقطع الأشجار وتنتج الخشب.', cost: { wood: 40, food: 30 }, time: 12, prod: ['wood', 0.8], lim: 3, hall: 1 },
  quarry:   { n: 2, name: 'محجر', desc: 'يستخرج الحجر للتحصينات والمباني الكبيرة.', cost: { wood: 90, food: 50 }, time: 20, prod: ['stone', 0.6], lim: 2, hall: 2 },
  goldmine: { n: 2, name: 'منجم ذهب', desc: 'ذهب للترقيات الكبيرة والجيش.', cost: { wood: 150, stone: 120, food: 80 }, time: 35, prod: ['gold', 0.35], lim: 2, hall: 3, need: [['quarry', 1]] },
  storage:  { n: 2, name: 'مخزن', desc: 'يزود السعة القصوى لكل الموارد.', cost: { wood: 100, stone: 40 }, time: 18, lim: 3, hall: 1, need: [['sawmill', 1]] },
  market:   { n: 2, name: 'سوق', desc: 'يحوّل الفائض بين الموارد (تأتي بالمرحلة التالية) ويزيد دخل الذهب.', cost: { wood: 140, stone: 80, gold: 30 }, time: 28, lim: 1, hall: 2, need: [['storage', 1]] },
  barracks: { n: 3, name: 'ثكنة', desc: 'تدريب الجنود. تفتح الجيش والمعارك في المرحلة 2.', cost: { wood: 120, stone: 90, food: 60 }, time: 45, lim: 2, hall: 2, need: [['farm', 1]] },
};
const ORDER = ['farm', 'sawmill', 'quarry', 'goldmine', 'storage', 'market', 'barracks', 'hall'];
const HALL_NEED = { 2: [['farm', 1], ['sawmill', 1]], 3: [['quarry', 1], ['storage', 1]], 4: [['goldmine', 2], ['market', 1], ['barracks', 1]], 5: [['barracks', 3], ['goldmine', 3], ['market', 2]] };

const cost = (t, to) => { const o = {}; for (const k in DEFS[t].cost) o[k] = Math.round(DEFS[t].cost[k] * Math.pow(1.75, to - 1) / 5) * 5; return o; };
const early = () => true;
const btime = (t, to) => Math.min(2, Math.round(DEFS[t].time * Math.pow(1.8, to - 1))); // فوري تقريباً
const rate = (b) => { const d = DEFS[b.type]; if (!d.prod) return 0; let r = d.prod[1] * (1 + 0.45 * (b.lvl - 1)); if (b.type === 'market') r = 0; return r; };

// ---------- الحالة ----------
const SAVE = 'hisn1';
let S;
function newState() {
  return { v: 1, t: Date.now(), born: Date.now(), res: { food: 400, wood: 400, stone: 200, gold: 100 }, nid: 5, army: { inf: 5, arc: 0, cav: 0, sie: 0 }, train: [], conq: 0, rep: [], en: { lvl: 1, army: { inf: 4, arc: 2, cav: 0, sie: 0 }, t: Date.now(), raidAt: Date.now() + 1e10, lvlAt: Date.now() + 1e10, name: 'الغزاة' },
    b: [{ id: 1, type: 'hall', x: 12, y: 12, lvl: 1 }, { id: 4, type: 'barracks', x: 6, y: 12, lvl: 1 }, { id: 2, type: 'farm', x: 16, y: 11, lvl: 1 }, { id: 3, type: 'sawmill', x: 9, y: 11, lvl: 1 }] };
}
function load() {
  try { const j = JSON.parse(localStorage.getItem(SAVE)); if (j && j.v === 1) { if (!j.born) j.born = Date.now(); return j; } } catch (e) {}
  return newState();
}
function save() { S.t = Date.now(); try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) {} }
const hallLv = () => S.b.find(b => b.type === 'hall').lvl;
const count = (t) => S.b.filter(b => b.type === t).length;
const maxLvOf = (t) => S.b.filter(b => b.type === t).reduce((m, b) => Math.max(m, b.lvl), 0);
const cap = () => 500 + 600 * hallLv() + S.b.filter(b => b.type === 'storage').reduce((s, b) => s + 900 * b.lvl, 0);
function tick(dt, now) {
  for (const b of S.b) {
    if (b.up && now >= b.up.end) { b.lvl = b.up.to; delete b.up; b.popT = now; toast(DEFS[b.type].name + ' وصلت مستوى ' + b.lvl); window.qFloat && qFloat(b, 'تمّ!', '#9cff8a'); }
    const r = rate(b), d = DEFS[b.type];
    if (r && b.lvl > 0) b.pool = Math.min(r * 600, (b.pool || 0) + r * dt);
  }
}
function offline() {
  const now = Date.now(); let dt = Math.min((now - S.t) / 1000, 8 * 3600);
  if (dt < 5) return;
  // أنهِ كل ترقية انتهت، ثم احسب الإنتاج
  for (const b of S.b) if (b.up && now >= b.up.end) { b.lvl = b.up.to; delete b.up; }
  for (const b of S.b) { const r = rate(b); if (r && b.lvl > 0) b.pool = Math.min(r * 600, (b.pool || 0) + r * dt); }
  setTimeout(() => toast('أثناء غيابك (' + Math.round(dt / 60) + ' د) أنتجت القرية موارد'), 600);
}

// ---------- الخريطة ----------
const hash = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
const vnoise = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const terr = []; // 0 ماء 1 رمل 2 عشب
const deco = []; // {k:'tree'|'palm'|'rock'|'bush', x,y}
const blocked = new Set();
function genMap() {
  const c = N / 2 - 0.5;
  for (let y = 0; y < N; y++) { terr[y] = []; for (let x = 0; x < N; x++) {
    const d = Math.hypot(x - c, y - c) / (N / 2); const n = vnoise(x / 4, y / 4, 7) * 0.35 + vnoise(x / 2, y / 2, 3) * 0.1;
    const v = 1.02 - d + n - 0.22; terr[y][x] = v < 0.08 ? 0 : v < 0.2 ? 1 : 2; } }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const t = terr[y][x], r = hash(x, y, 11), cd = Math.hypot(x - 13, y - 13);
    if (t === 0) continue;
    if (cd < 7 && t === 2) continue;
    if (t === 2 && vnoise(x / 3, y / 3, 5) > 0.55 && r < 0.55) { deco.push({ k: 'tree', x, y, s: 0.8 + hash(x, y, 2) * 0.5 }); blocked.add(x + ',' + y); }
    else if (t === 2 && r > 0.965) { deco.push({ k: 'rock', x, y, s: 0.8 + hash(x, y, 4) * 0.6 }); blocked.add(x + ',' + y); }
    else if (t === 2 && r > 0.93) deco.push({ k: 'bush', x, y, s: 1 });
    else if (t === 1 && r < 0.13) { deco.push({ k: 'palm', x, y, s: 0.9 + hash(x, y, 9) * 0.4 }); blocked.add(x + ',' + y); }
  }
}
const sx = (x, y) => (x - y) * TW / 2, sy = (x, y) => (x + y) * TH / 2;

// ---------- أدوات الرسم ----------
function shade(hex, f) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  if (f < 1) { r *= f; g *= f; b *= f; } else { r += (255 - r) * (f - 1); g += (255 - g) * (f - 1); b += (255 - b) * (f - 1); }
  return `rgb(${r | 0},${g | 0},${b | 0})`; }
let g; // ctx الحالي
function poly(p, fill, stroke) { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1; g.stroke(); } }
// صندوق إيزومتري: x,y بإحداثيات المربعات، z ارتفاع القاعدة بالبكسل
function box(x, y, w, d, z, H, col, o = {}) {
  const T = [sx(x, y), sy(x, y) - z], R = [sx(x + w, y), sy(x + w, y) - z], B = [sx(x + w, y + d), sy(x + w, y + d) - z], L = [sx(x, y + d), sy(x, y + d) - z];
  poly([L[0], L[1], B[0], B[1], B[0], B[1] - H, L[0], L[1] - H], shade(col, 0.72), 'rgba(0,0,0,.25)');
  poly([B[0], B[1], R[0], R[1], R[0], R[1] - H, B[0], B[1] - H], shade(col, 0.9), 'rgba(0,0,0,.25)');
  poly([T[0], T[1] - H, R[0], R[1] - H, B[0], B[1] - H, L[0], L[1] - H], o.top || shade(col, 1.12), 'rgba(0,0,0,.2)');
  return { T, R, B, L, H };
}
function pyramid(x, y, w, d, z, h, col, over = 0) {
  const T = [sx(x - over, y - over), sy(x - over, y - over) - z], R = [sx(x + w + over, y - over), sy(x + w + over, y - over) - z], B = [sx(x + w + over, y + d + over), sy(x + w + over, y + d + over) - z], L = [sx(x - over, y + d + over), sy(x - over, y + d + over) - z];
  const ax = sx(x + w / 2, y + d / 2), ay = sy(x + w / 2, y + d / 2) - z - h;
  poly([L[0], L[1], B[0], B[1], ax, ay], shade(col, 0.78), 'rgba(0,0,0,.3)');
  poly([B[0], B[1], R[0], R[1], ax, ay], shade(col, 1.0), 'rgba(0,0,0,.3)');
}
function dome(x, y, w, d, z, h, col) {
  const cx = sx(x + w / 2, y + d / 2), cy = sy(x + w / 2, y + d / 2) - z, rx = (w + d) * TW / 4 * 0.5 * 1.0, ry = h;
  const gr = g.createRadialGradient(cx - rx * 0.35, cy - ry * 0.6, 2, cx, cy - ry * 0.3, rx * 1.2);
  gr.addColorStop(0, shade(col, 1.45)); gr.addColorStop(0.55, col); gr.addColorStop(1, shade(col, 0.6));
  g.beginPath(); g.moveTo(cx - rx, cy); g.bezierCurveTo(cx - rx, cy - ry * 1.5, cx + rx, cy - ry * 1.5, cx + rx, cy); g.ellipse(cx, cy, rx, rx * 0.5, 0, 0, Math.PI); g.closePath();
  g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(0,0,0,.3)'; g.stroke();
}
function wallPt(bx, u, v) { // على الجدار الأيمن: u 0..1 من الزاوية السفلية للأيمن، v ارتفاع بكسل
  return [bx.B[0] + (bx.R[0] - bx.B[0]) * u, bx.B[1] + (bx.R[1] - bx.B[1]) * u - v]; }
function wallPtL(bx, u, v) { return [bx.L[0] + (bx.B[0] - bx.L[0]) * u, bx.L[1] + (bx.B[1] - bx.L[1]) * u - v]; }
function door(bx, u, w, h, col = '#2a1608', left = false) {
  const f = left ? wallPtL : wallPt, a = f(bx, u, 0), b = f(bx, u + w, 0), c = f(bx, u + w, h), d = f(bx, u, h);
  poly([a[0], a[1], b[0], b[1], c[0], c[1] - 5, (c[0] + d[0]) / 2, c[1] - 11, d[0], d[1] - 5], col, 'rgba(0,0,0,.5)');
}
function win(bx, u, v, left = false) { const f = left ? wallPtL : wallPt, a = f(bx, u, v), b = f(bx, u + 0.07, v), c = f(bx, u + 0.07, v + 9), d = f(bx, u, v + 9); poly([a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1]], '#ffd36b', 'rgba(60,30,0,.7)'); }
function ellip(x, y, rx, ry, col, st) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = col; g.fill(); if (st) { g.strokeStyle = st; g.stroke(); } }
function log(x, y, len, z) { // جذع أفقي
  const px = sx(x, y), py = sy(x, y) - z; ellip(px, py, 11, 5.5, '#8a5a2b', '#3b2410'); g.fillStyle = '#6b4220'; g.fillRect(px - 11, py - 0.5, 0, 0); }
function flag(px, py, col) { g.strokeStyle = '#3b2410'; g.lineWidth = 2; g.beginPath(); g.moveTo(px, py); g.lineTo(px, py - 26); g.stroke(); poly([px, py - 26, px + 15, py - 21, px, py - 15], col, 'rgba(0,0,0,.4)'); }
function finial(px, py) { g.strokeStyle = '#8a6a1e'; g.lineWidth = 2; g.beginPath(); g.moveTo(px, py); g.lineTo(px, py - 14); g.stroke(); ellip(px, py - 15, 2.5, 3, '#ffd34a'); poly([px - 5, py - 9, px + 5, py - 9, px, py - 13], '#ffd34a'); }

// ---------- رسم المباني ----------
function drawBuilding(type, x, y, lvl, build) { // x,y رأس البصمة
  const d = DEFS[type], n = d.n; const k = Math.min(1, Math.max(0.0, build === undefined ? 1 : build)); const L = Math.max(1, lvl);
  const sand = '#d9bd86', stone = '#c9a874', white = '#eadcb8';
  // ظل
  g.save(); g.globalAlpha = 0.25; poly([sx(x, y + n), sy(x, y + n), sx(x + n, y + n), sy(x + n, y + n), sx(x + n + 0.6, y + n - 0.6), sy(x + n + 0.6, y + n - 0.6), sx(x + n, y), sy(x + n, y)], '#000'); g.restore();
  // أرضية
  box(x + 0.02, y + 0.02, n - 0.04, n - 0.04, 0, 3, '#9a8564', { top: type === 'farm' ? '#7a5a34' : '#b9a67c' });
  const m = 0.25;
  if (k < 1) { drawScaffold(type, x, y, n, k); return; }
  if (type === 'hall') {
    const b = box(x + 0.4, y + 0.4, 2.2, 2.2, 3, 26 + L * 2, stone);
    // أبراج الأركان
    for (const [tx, ty] of [[0.15, 0.15], [2.25, 0.15], [0.15, 2.25], [2.25, 2.25]]) { const tb = box(x + tx, y + ty, 0.6, 0.6, 3, 40 + L * 2, white); pyramid(x + tx, y + ty, 0.6, 0.6, 3 + 40 + L * 2, 18, '#2f7f8a', 0.1); }
    box(x + 0.4, y + 0.4, 2.2, 2.2, 3 + 26 + L * 2, 4, '#b99a5e');
    // قبة ذهبية رئيسية
    const zt = 3 + 30 + L * 2; box(x + 0.9, y + 0.9, 1.2, 1.2, zt, 10, white);
    dome(x + 0.8, y + 0.8, 1.4, 1.4, zt + 10, 34, '#2fa3a8');
    finial(sx(x + 1.5, y + 1.5), sy(x + 1.5, y + 1.5) - zt - 10 - 48);
    const bb = { T: b.T, R: b.R, B: b.B, L: b.L };
    door(bb, 0.4, 0.2, 22, '#3a1d0a'); win(bb, 0.15, 14); win(bb, 0.75, 14); win(bb, 0.15, 14, true); win(bb, 0.45, 14, true); win(bb, 0.75, 14, true);
    flag(sx(x + 2.55, y + 2.55), sy(x + 2.55, y + 2.55) - 50, '#c8362c');
  } else if (type === 'farm') {
    for (let i = 0; i < 6; i++) { const yy = y + 0.25 + i * 0.4; const c = i % 2 ? '#8ccf4a' : '#c9b13a';
      poly([sx(x + 0.2, yy), sy(x + 0.2, yy) - 3, sx(x + 1.9, yy), sy(x + 1.9, yy) - 3, sx(x + 1.9, yy + 0.25), sy(x + 1.9, yy + 0.25) - 3, sx(x + 0.2, yy + 0.25), sy(x + 0.2, yy + 0.25) - 3], c, 'rgba(0,0,0,.25)'); }
    for (let i = 0; i < 4 + L; i++) { const xx = x + 0.3 + i * 0.35, yy = y + 0.38 + (i % 3) * 0.8; g.fillStyle = '#e8d048'; g.fillRect(sx(xx, yy) - 1, sy(xx, yy) - 9, 2, 6); }
    const b = box(x + 2.0, y + 1.7, 0.9, 1.1, 3, 16 + L, '#e2c58f'); pyramid(x + 2.0, y + 1.7, 0.9, 1.1, 3 + 16 + L, 14, '#b9843a', 0.12); door(b, 0.3, 0.25, 12);
    // بئر / طاحونة
    const w = box(x + 1.0, y + 2.3, 0.5, 0.5, 3, 8, '#9a9a9a');
  } else if (type === 'sawmill') {
    const b = box(x + 0.9, y + 0.5, 1.0, 1.2, 3, 14 + L, '#b78a55'); pyramid(x + 0.9, y + 0.5, 1.0, 1.2, 3 + 14 + L, 12, '#7a4b24', 0.15); door(b, 0.3, 0.3, 11, '#2a1608');
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3 - r; c++) { const px = sx(x + 0.2, y + 1.4) + c * 13 - r * 6, py = sy(x + 0.2, y + 1.4) - 2 - r * 8 + c * 3; ellip(px, py, 6, 5, '#a8733a', '#3b2410'); ellip(px, py, 2.5, 2, '#d4a368'); }
    box(x + 1.3, y + 1.55, 0.6, 0.3, 3, 4, '#d9b27a');
  } else if (type === 'quarry') {
    poly([sx(x + 0.2, y + 0.2), sy(x + 0.2, y + 0.2) - 2, sx(x + 1.8, y + 0.2), sy(x + 1.8, y + 0.2) - 2, sx(x + 1.8, y + 1.8), sy(x + 1.8, y + 1.8) - 2, sx(x + 0.2, y + 1.8), sy(x + 0.2, y + 1.8) - 2], '#7d7468', 'rgba(0,0,0,.4)');
    box(x + 0.35, y + 0.35, 0.8, 0.8, 3, 12, '#a6a099'); box(x + 1.2, y + 0.5, 0.55, 0.6, 3, 7 + L * 2, '#bcb6ac'); box(x + 0.5, y + 1.25, 0.6, 0.5, 3, 9, '#8e8981'); box(x + 1.25, y + 1.2, 0.45, 0.45, 3, 4, '#cfc8bb');
    flag(sx(x + 1.55, y + 0.35), sy(x + 1.55, y + 0.35) - 3, '#d9a43a');
  } else if (type === 'goldmine') {
    const b = box(x + 0.25, y + 0.25, 1.5, 1.5, 3, 24, '#7b6b5c'); pyramid(x + 0.25, y + 0.25, 1.5, 1.5, 27, 16, '#8a7968', 0.0);
    door(b, 0.25, 0.5, 20, '#120a05'); // مدخل
    const a = wallPt(b, 0.2, 0), c = wallPt(b, 0.8, 0); g.strokeStyle = '#6b4220'; g.lineWidth = 3; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0], a[1] - 24); g.moveTo(c[0] - 12, c[1] + 6 - 24); g.stroke();
    for (let i = 0; i < 5; i++) ellip(sx(x + 1.4 + (i % 2) * 0.2, y + 1.5 + i * 0.05) + i * 5 - 6, sy(x + 1.4, y + 1.7) - 3 - (i % 2) * 4, 4, 3, '#ffcf3a', '#8a5a0c');
  } else if (type === 'storage') {
    const b = box(x + 0.25, y + 0.35, 1.5, 1.3, 3, 20 + L, '#d9c291'); pyramid(x + 0.25, y + 0.35, 1.5, 1.3, 23 + L, 16, '#9a3b2e', 0.12); door(b, 0.35, 0.3, 15); 
    for (let i = 0; i < 3; i++) ellip(sx(x + 1.7, y + 1.7) + i * 7 - 5, sy(x + 1.7, y + 1.7) - 5 - (i === 1 ? 6 : 0), 5, 6, '#e8d9b0', '#6b5a38');
  } else if (type === 'market') {
    for (const [ox, oy, c1] of [[0.2, 0.25, '#c8362c'], [1.05, 0.25, '#2f7f8a'], [0.6, 1.05, '#d9a43a']]) {
      const bx = box(x + ox, y + oy, 0.7, 0.7, 3, 8, '#9a6a3a');
      const t0 = [sx(x + ox - 0.1, y + oy - 0.1), sy(x + ox - 0.1, y + oy - 0.1) - 3 - 24], t1 = [sx(x + ox + 0.8, y + oy - 0.1), sy(x + ox + 0.8, y + oy - 0.1) - 3 - 24], t2 = [sx(x + ox + 0.8, y + oy + 0.8), sy(x + ox + 0.8, y + oy + 0.8) - 3 - 24], t3 = [sx(x + ox - 0.1, y + oy + 0.8), sy(x + ox - 0.1, y + oy + 0.8) - 3 - 24];
      poly([t3[0], t3[1], t2[0], t2[1], t2[0], t2[1] + 8, t3[0], t3[1] + 8], shade(c1, 0.75)); poly([t2[0], t2[1], t1[0], t1[1], t1[0], t1[1] + 8, t2[0], t2[1] + 8], shade(c1, 0.95)); poly([t0[0], t0[1], t1[0], t1[1], t2[0], t2[1], t3[0], t3[1]], shade(c1, 1.15), 'rgba(0,0,0,.3)');
      ellip(sx(x + ox + 0.35, y + oy + 0.9), sy(x + ox + 0.35, y + oy + 0.9) - 6, 4, 3, '#e8803a'); }
  } else if (type === 'barracks') {
    const b = box(x + 0.3, y + 0.3, 2.4, 2.4, 3, 22 + L, '#b9a07a');
    box(x + 0.3, y + 0.3, 2.4, 2.4, 25 + L, 5, '#8a7656');
    for (const [tx, ty] of [[0.1, 0.1], [2.3, 0.1], [0.1, 2.3], [2.3, 2.3]]) { box(x + tx, y + ty, 0.6, 0.6, 3, 36 + L, '#a89068'); box(x + tx - 0.05, y + ty - 0.05, 0.7, 0.7, 39 + L, 5, '#7d6a4c'); }
    box(x + 1.0, y + 1.0, 1.0, 1.0, 28 + L, 22, '#c4ab82'); pyramid(x + 1.0, y + 1.0, 1.0, 1.0, 50 + L, 14, '#a8342a', 0.1);
    door(b, 0.38, 0.24, 18, '#2a1608'); flag(sx(x + 1.5, y + 1.5), sy(x + 1.5, y + 1.5) - 64 - L, '#c8362c'); flag(sx(x + 2.7, y + 2.7), sy(x + 2.7, y + 2.7) - 39 - L, '#c8362c');
  }
  // نجوم المستوى
  if (L > 1) { g.font = '700 11px Tahoma'; const px = sx(x + n / 2, y + n), py = sy(x + n / 2, y + n) + 4; const w = 18; poly([px - w, py - 7, px + w, py - 7, px + w - 3, py + 7, px - w + 3, py + 7], '#241810', '#d1a24a'); g.fillStyle = '#ffd77a'; g.textAlign = 'center'; g.fillText('م ' + L, px, py + 4); }
}
function drawScaffold(type, x, y, n, k) {
  const full = { hall: 60, farm: 24, sawmill: 24, quarry: 22, goldmine: 34, storage: 36, market: 30, barracks: 56 }[type] || 30;
  const H = Math.max(4, full * k);
  box(x + 0.3, y + 0.3, n - 0.6, n - 0.6, 3, H, '#c9a874');
  g.strokeStyle = '#6b4220'; g.lineWidth = 2;
  for (const [px, py] of [[0.2, 0.2], [n - 0.2, 0.2], [0.2, n - 0.2], [n - 0.2, n - 0.2]]) { g.beginPath(); g.moveTo(sx(x + px, y + py), sy(x + px, y + py) - 3); g.lineTo(sx(x + px, y + py), sy(x + px, y + py) - 3 - full - 10); g.stroke(); }
  g.beginPath(); g.moveTo(sx(x + 0.2, y + n - 0.2), sy(x + 0.2, y + n - 0.2) - full - 13); g.lineTo(sx(x + n - 0.2, y + n - 0.2), sy(x + n - 0.2, y + n - 0.2) - full - 13); g.lineTo(sx(x + n - 0.2, y + 0.2), sy(x + n - 0.2, y + 0.2) - full - 13); g.stroke();
  for (let i = 0; i < 3; i++) { const px = sx(x + n - 0.2, y + n - 0.2) - 10 - i * 9, py = sy(x + n - 0.2, y + n - 0.2) - 2 - i; ellip(px, py, 4, 3, '#a8733a', '#3b2410'); }
}
function drawTree(o) { const px = sx(o.x + 0.5, o.y + 0.5), py = sy(o.x + 0.5, o.y + 0.5), s = o.s;
  g.save(); g.translate(px, py + 4); g.scale(s, s); ellip(2, 0, 16, 7, 'rgba(0,0,0,.22)');
  g.fillStyle = '#5a3a1c'; g.fillRect(-3, -18, 6, 18);
  for (const [dx, dy, r, c] of [[-9, -22, 11, '#2f7a3a'], [9, -22, 11, '#2f7a3a'], [0, -31, 14, '#3f9446'], [-4, -40, 10, '#52ab55'], [5, -42, 8, '#5fb85e']]) { ellip(dx, dy, r, r * 0.9, c); }
  g.restore(); }
function drawPalm(o) { const px = sx(o.x + 0.5, o.y + 0.5), py = sy(o.x + 0.5, o.y + 0.5), s = o.s; const sw = Math.sin(performance.now() / 800 + o.x * 1.7 + o.y) * 3;
  g.save(); g.translate(px, py + 3); g.scale(s, s); ellip(3, 0, 14, 6, 'rgba(0,0,0,.2)');
  g.strokeStyle = '#8a6a3a'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(7 + sw * 0.4, -22, 3 + sw, -46); g.stroke();
  g.strokeStyle = '#4a8a3a'; g.lineWidth = 4; for (let a = 0; a < 7; a++) { const an = a / 7 * Math.PI * 2; const w2 = Math.sin(performance.now() / 600 + a) * 2; g.beginPath(); g.moveTo(3 + sw, -46); g.quadraticCurveTo(3 + sw + Math.cos(an) * 16, -56 + Math.sin(an) * 6 + w2, 3 + sw + Math.cos(an) * 28, -42 + Math.sin(an) * 11 + w2 * 2); g.stroke(); }
  ellip(3 + sw, -45, 3, 3, '#6b4220'); g.restore(); g.lineCap = 'butt'; }
function drawRock(o) { const px = sx(o.x + 0.5, o.y + 0.5), py = sy(o.x + 0.5, o.y + 0.5), s = o.s; g.save(); g.translate(px, py + 4); g.scale(s, s); ellip(2, 0, 18, 7, 'rgba(0,0,0,.22)');
  poly([-16, 0, -12, -14, -2, -22, 10, -16, 17, 0], '#9b968d', 'rgba(0,0,0,.4)'); poly([-2, -22, 10, -16, 17, 0, 4, 0], '#b9b4a8'); poly([-12, -14, -2, -22, 0, -4, -16, 0], '#807b73'); g.restore(); }
function drawBush(o) { const px = sx(o.x + 0.5, o.y + 0.5), py = sy(o.x + 0.5, o.y + 0.5); ellip(px - 5, py - 3, 7, 6, '#3e8c3e'); ellip(px + 4, py - 4, 8, 7, '#4fa04a'); ellip(px, py - 8, 6, 5, '#5db35a'); }

// ---------- تيرين ----------
function drawTile(x, y) {
  const t = terr[y][x]; const px = sx(x, y), py = sy(x, y);
  const r = hash(x, y, 1);
  let col;
  const pn = vnoise(x * 0.17, y * 0.17, 5);
  if (t === 2) col = pn > 0.74 ? ['#82b959', '#7cb253'][(r * 2) | 0] : pn < 0.26 ? ['#67a349', '#619c43'][(r * 2) | 0] : ['#74b052', '#6ca94b', '#7bb75a', '#68a348'][(r * 4) | 0];
  else if (t === 1) col = pn > 0.55 ? ['#ecd39a', '#e5cb92'][(r * 2) | 0] : ['#e0c78d', '#d9bf84', '#e6cf98'][(r * 3) | 0]; else return;
  // جوانب الجزيرة
  const wr = (xx, yy) => xx < 0 || yy < 0 || xx >= N || yy >= N || terr[yy][xx] === 0;
  const sd = t === 2 ? '#6b4a2b' : '#b8995e';
  if (wr(x, y + 1)) poly([px - TW / 2, py + TH / 2, px, py + TH, px, py + TH + 16, px - TW / 2, py + TH / 2 + 16], t === 2 ? '#5a3d22' : '#a88a52');
  if (wr(x + 1, y)) poly([px, py + TH, px + TW / 2, py + TH / 2, px + TW / 2, py + TH / 2 + 16, px, py + TH + 16], sd);
  poly([px, py, px + TW / 2, py + TH / 2, px, py + TH, px - TW / 2, py + TH / 2], col);
  // حافة رملية ناعمة
  if (t === 2) { const e = (xx, yy) => xx >= 0 && yy >= 0 && xx < N && yy < N && terr[yy][xx] === 1; }
  // حشائش صغيرة
  if (t === 2) { g.strokeStyle = 'rgba(40,100,40,.45)'; g.lineWidth = 1.2; for (let i = 0; i < 2; i++) { const a = hash(x, y, 20 + i), b = hash(x, y, 30 + i); const gx = px + (a - 0.5) * 50, gy = py + 14 + (b - 0.5) * 22; g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx - 2, gy - 5); g.moveTo(gx, gy); g.lineTo(gx + 2, gy - 5); g.stroke(); } }
  else { g.fillStyle = 'rgba(160,120,60,.25)'; const a = hash(x, y, 40), b = hash(x, y, 41); g.fillRect(px + (a - 0.5) * 40, py + 14 + (b - 0.5) * 16, 2, 1.5); }
}
function drawDesert(t) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  const tt = performance.now() / 1000;
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#f6d7a2'); gr.addColorStop(0.35, '#e8c088'); gr.addColorStop(0.7, '#d7a86a'); gr.addColorStop(1, '#c1904f');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // كثبان رملية بعيدة
  const bands = [[0.18, '#e3b87c', 0.55], [0.5, '#d9a968', 0.42], [0.82, '#c9974f', 0.34]];
  for (const [yy, col, al] of bands) {
    g.globalAlpha = al; g.fillStyle = col; g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W; x += Math.max(60, W / 12)) { const y = H * yy + Math.sin(x / W * 6.2 + yy * 9) * H * 0.035 + Math.sin(x / W * 13 + 2) * H * 0.012; g.lineTo(x, y); }
    g.lineTo(W, H); g.closePath(); g.fill();
  }
  g.globalAlpha = 1;
  // لمعان الحرارة
  g.strokeStyle = 'rgba(255,255,255,.10)'; g.lineWidth = 2;
  for (let i = 0; i < 22; i++) { const yy = (i * 79 + Math.sin(tt * 0.6 + i) * 8) % H, xx = (i * 151 + tt * 10) % W; g.beginPath(); g.moveTo(xx, yy); g.quadraticCurveTo(xx + 26, yy - 5, xx + 54, yy); g.stroke(); }
  // طيور بعيدة
  for (let i = 0; i < 3; i++) {
    const bx = ((tt * (18 + i * 6) + i * 220) % (W + 160)) - 80, by = H * 0.1 + i * 26 + Math.sin(tt * 0.8 + i) * 6;
    const fl = Math.sin(tt * 6 + i * 2) * 3;
    g.strokeStyle = 'rgba(60,40,20,.45)'; g.lineWidth = 2; g.beginPath();
    g.moveTo(bx - 7, by + fl); g.lineTo(bx, by - 2); g.lineTo(bx + 7, by + fl); g.stroke();
  }
  // ظل ناعم تحت الهضبة
  const vg = g.createRadialGradient(W / 2, H * 0.52, Math.min(W, H) * 0.18, W / 2, H * 0.52, Math.max(W, H) * 0.72);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(60,32,8,.42)');
  g.fillStyle = vg; g.fillRect(0, 0, W, H);
}
function drawSmoke(b, now) {
  const n = DEFS[b.type].n, cx = sx(b.x + n / 2, b.y + n / 2), cy = sy(b.x + n / 2, b.y + n / 2) - 48;
  for (let i = 0; i < 5; i++) {
    const t = ((now / 2400) + i * 0.21 + b.id * 0.11) % 1;
    const y = cy - t * 76, x = cx + Math.sin(t * 6.2 + i * 1.3) * 10 * t;
    g.globalAlpha = (1 - t) * 0.2; g.fillStyle = '#f6ecda';
    g.beginPath(); g.arc(x, y, 4 + t * 15, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
}
function drawFootShadow(b) {
  const n = DEFS[b.type].n, ox = 20, oy = 11;
  const p = (i, j) => [sx(b.x + i, b.y + j) + ox, sy(b.x + i, b.y + j) + oy];
  g.save(); g.fillStyle = 'rgba(40,22,6,.17)'; g.beginPath(); const a = p(0, 0), bb = p(n, 0), c2 = p(n, n), d2 = p(0, n);
  g.moveTo(a[0], a[1]); g.lineTo(bb[0], bb[1]); g.lineTo(c2[0], c2[1]); g.lineTo(d2[0], d2[1]); g.closePath(); g.fill(); g.restore();
}
// ---------- التحكم والعرض ----------
let cv, W, H, dpr = 1, cam = { x: 0, y: 0, z: 1 }, sel = null, place = null, hoverT = null, dirty = true;
function resize() { dpr = Math.min(window.devicePixelRatio || 1, 1.5); W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; dirty = true; }
function clampCam() { const z = cam.z; const wMin = sx(0, N), wMax = sx(N, 0), hMax = sy(N, N);
  cam.x = Math.min(W * 0.5 - (wMin) * z * 0 - wMin * z + 0, Math.max(W * 0.5 - wMax * z, cam.x)); cam.y = Math.min(H * 0.5 + 0 - 0, Math.max(H * 0.5 - hMax * z, cam.y)); }
function centerOn(tx, ty) { cam.x = W / 2 - sx(tx, ty) * cam.z; cam.y = H / 2 - sy(tx, ty) * cam.z; }
function toTile(px, py) { const wx = (px * dpr - cam.x) / cam.z, wy = (py * dpr - cam.y) / cam.z; return [Math.floor(wy / TH + wx / TW), Math.floor(wy / TH - wx / TW)]; }
function occ(skipId) { const m = {}; for (const b of S.b) { if (b.id === skipId) continue; const n = DEFS[b.type].n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) m[(b.x + i) + ',' + (b.y + j)] = b.id; } return m; }
function canPlace(type, x, y) { const n = DEFS[type].n, o = occ(); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = x + i, b = y + j; if (a < 0 || b < 0 || a >= N || b >= N) return false; if (terr[b][a] !== 2 || o[a + ',' + b] || blocked.has(a + ',' + b)) return false; } return true; }
function bAt(tx, ty) { for (const b of S.b) { const n = DEFS[b.type].n; if (tx >= b.x && tx < b.x + n && ty >= b.y && ty < b.y + n) return b; } return null; }
let gcv = null, gkey = '';
function render(now) {
  g = cv.getContext('2d');
  const key = cam.x + '|' + cam.y + '|' + cam.z + '|' + W + '|' + H;
  if (!gcv || gcv.width !== W || gcv.height !== H) { gcv = document.createElement('canvas'); gcv.width = W; gcv.height = H; gkey = ''; }
  if (key !== gkey) { const g0 = g; g = gcv.getContext('2d'); drawDesert(); g.setTransform(cam.z, 0, 0, cam.z, cam.x, cam.y);
    for (let s = 0; s < 2 * N; s++) for (let x = 0; x < N; x++) { const y = s - x; if (y < 0 || y >= N) continue; drawTile(x, y); }
    g = g0; gkey = key; }
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(gcv, 0, 0); g.setTransform(cam.z, 0, 0, cam.z, cam.x, cam.y);
  // شواطئ/موج
  g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2;
  const items = []; for (const o of deco) { const dx = sx(o.x + 0.5, o.y + 0.5) * cam.z + cam.x, dy = sy(o.x + 0.5, o.y + 0.5) * cam.z + cam.y; if (dx < -120 || dx > W + 120 || dy < -160 || dy > H + 120) continue; items.push({ d: o.x + o.y + 0.5, f: () => ({ tree: drawTree, palm: drawPalm, rock: drawRock, bush: drawBush })[o.k](o) }); }
  for (const b of S.b) { const n = DEFS[b.type].n; let prog; if (b.up) { prog = 1 - (b.up.end - now) / (b.up.dur * 1000); if (b.lvl > 0) prog = 1; } if (b.lvl === 0 && b.up) prog = 1 - (b.up.end - now) / (b.up.dur * 1000);
    items.push({ d: b.x + b.y + n - 0.2, f: () => { const pt = b.popT ? Math.min(1, (Date.now() - b.popT) / 550) : 1; const pp = pt < 1; if (pp) { const k = 1 + 0.28 * Math.sin(pt * Math.PI) * (1 - pt); g.save(); const cx = sx(b.x + n / 2, b.y + n / 2), cy = sy(b.x + n / 2, b.y + n / 2); g.translate(cx, cy); g.scale(k, k); g.translate(-cx, -cy); } drawFootShadow(b); drawBuilding(b.type, b.x, b.y, b.lvl, b.lvl === 0 ? prog : undefined); if (b.lvl > 0 && (b.type === 'hall' || b.type === 'barracks')) drawSmoke(b, now); if (pp) g.restore(); if (b.up) drawProg(b, now); if (sel === b.id) drawSel(b); } }); }
  if (place && hoverT) { const ok = canPlace(place, hoverT[0], hoverT[1]); items.push({ d: hoverT[0] + hoverT[1] + DEFS[place].n, f: () => { g.save(); g.globalAlpha = 0.75; const n = DEFS[place].n; poly([sx(hoverT[0], hoverT[1]), sy(hoverT[0], hoverT[1]), sx(hoverT[0] + n, hoverT[1]), sy(hoverT[0] + n, hoverT[1]), sx(hoverT[0] + n, hoverT[1] + n), sy(hoverT[0] + n, hoverT[1] + n), sx(hoverT[0], hoverT[1] + n), sy(hoverT[0], hoverT[1] + n)], ok ? 'rgba(80,220,80,.55)' : 'rgba(230,60,50,.55)', ok ? '#6f6' : '#f66'); drawBuilding(place, hoverT[0], hoverT[1], 1); g.restore(); } }); }
  if (window.qItems) qItems(items, now);
  items.sort((a, b) => a.d - b.d); for (const it of items) it.f();
  if (window.qOver) qOver(now);
  g.setTransform(1, 0, 0, 1, 0, 0);
}
function drawSel(b) { const n = DEFS[b.type].n; g.save(); g.lineWidth = 3; g.strokeStyle = '#ffe27a'; g.setLineDash([8, 5]); g.beginPath(); g.moveTo(sx(b.x, b.y), sy(b.x, b.y)); g.lineTo(sx(b.x + n, b.y), sy(b.x + n, b.y)); g.lineTo(sx(b.x + n, b.y + n), sy(b.x + n, b.y + n)); g.lineTo(sx(b.x, b.y + n), sy(b.x, b.y + n)); g.closePath(); g.stroke(); g.restore(); }
function drawProg(b, now) { const n = DEFS[b.type].n; const px = sx(b.x + n / 2, b.y + n / 2), py = sy(b.x + n / 2, b.y + n / 2) - 70; const p = Math.min(1, 1 - (b.up.end - now) / (b.up.dur * 1000)); const w = 70;
  g.fillStyle = '#000b'; rr(px - w / 2 - 3, py - 3, w + 6, 24, 8); g.fillStyle = '#2b1d10'; rr(px - w / 2, py, w, 8, 4); g.fillStyle = '#6fd26f'; rr(px - w / 2, py, Math.max(6, w * p), 8, 4);
  g.fillStyle = '#fff'; g.font = '700 10px Tahoma'; g.textAlign = 'center'; g.fillText(fmt(Math.max(0, (b.up.end - now) / 1000)), px, py + 19); }
function rr(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
const fmt = (s) => { s = Math.ceil(s); const m = Math.floor(s / 60); return m ? m + ':' + String(s % 60).padStart(2, '0') : s + 'ث'; };
const num = (v) => v >= 10000 ? (v / 1000).toFixed(1) + 'k' : Math.floor(v).toString();

// ---------- واجهة ----------
function reqs(type, to) { const d = DEFS[type], out = []; const hl = hallLv();
  if (type === 'hall') { if (to > d.max) out.push({ t: 'الحد الأقصى في هذه النسخة', ok: false }); for (const [t, l] of (HALL_NEED[to] || [])) out.push({ t: DEFS[t].name + ' م' + l, ok: maxLvOf(t) >= l }); }
  else { if (to === 1) out.push({ t: 'قاعة القرية م' + d.hall, ok: hl >= d.hall }); else out.push({ t: 'قاعة القرية م' + Math.max(d.hall, to - 1), ok: hl >= Math.max(d.hall, to - 1) }); if (to === 1) for (const [t, l] of (d.need || [])) out.push({ t: DEFS[t].name + ' م' + l, ok: maxLvOf(t) >= l }); if (to > MAXLV) out.push({ t: 'الحد الأقصى', ok: false }); }
  return out; }
const busy = () => S.b.filter(b => b.up).length;
function canAfford(c) { return RES.every(k => !c[k] || S.res[k] >= c[k]); }
function costHTML(c) { return RES.filter(k => c[k]).map(k => `<span class="${S.res[k] >= c[k] ? '' : 'bad'}">${RI[k]}${c[k]}</span>`).join(' '); }
function buildMenu() {
  const el = document.getElementById('menu'); el.innerHTML = '';
  for (const t of ORDER) { if (t === 'hall') continue; const d = DEFS[t]; const rq = reqs(t, 1); const lock = rq.some(r => !r.ok) || count(t) >= d.lim;
    const c = document.createElement('div'); c.className = 'card' + (lock ? ' lock' : ''); const cc = document.createElement('canvas'); cc.width = 128; cc.height = 96; c.appendChild(cc);
    c.insertAdjacentHTML('beforeend', `<b>${d.name}</b><div class="c">${costHTML(cost(t, 1))}</div><div class="c">${count(t) >= d.lim ? 'وصلت الحد' : rq.filter(r => !r.ok).map(r => '🔒 ' + r.t).join('<br>') || ('⏱ ' + fmt(btime(t, 1)))}</div>`);
    el.appendChild(c); thumb(cc, t);
    c.onclick = () => { closePanel(); if (count(t) >= d.lim) return toast('وصلت الحد الأقصى من ' + d.name); if (lock) return toast('مقفول: ' + rq.filter(r => !r.ok).map(r => r.t).join('، ')); if (busy() >= 2) return toast('البنّاؤون مشغولون (2 كحد أقصى)'); if (!canAfford(cost(t, 1))) return toast('الموارد ما تكفي'); place = t; sel = null; document.getElementById('hint').style.display = 'block'; hoverT = null; const [a, b] = [Math.round(sx(0, 0)), 0]; dirty = true; }; }
}
function thumb(cc, t) { const gg = cc.getContext('2d'); const sv = g; g = gg; gg.clearRect(0, 0, 128, 96); const n = DEFS[t].n; const s = 1.15 / (n / 2 + 0.4) * 0.9; gg.save(); gg.translate(64, 56 - n * 11); gg.scale(s * 0.95, s * 0.95); const oy = -sy(0, 0); drawBuilding(t, -n / 2 + 0.0, -n / 2 + 0.0, 1); gg.restore(); g = sv; }
function renderTop() {
  const el = document.getElementById('top'); const c = cap();
  const pm = {}; for (const b of S.b) { const d = DEFS[b.type]; if (d.prod) pm[d.prod[0]] = (pm[d.prod[0]] || 0) + rate(b) * 60; }
  el.innerHTML = RES.map(k => `<div class="res"><i>${RI[k].replace('15','22')}</i><div style="flex:1;min-width:0"><b>${num(S.res[k])}</b><small>+${Math.round(pm[k] || 0)}/د · ${RN[k]}</small><div class="bar"><div style="width:${Math.min(100, S.res[k] / c * 100)}%"></div></div></div></div>`).join('');
}
function openPanel(b) {
  sel = b.id; const d = DEFS[b.type]; const p = document.getElementById('panel'); const to = b.lvl + 1; const rq = reqs(b.type, to); const c = cost(b.type, to);
  const maxed = b.type === 'hall' ? b.lvl >= d.max : b.lvl >= MAXLV; const ok = !maxed && rq.every(r => r.ok) && canAfford(c) && !b.up && busy() < 2;
  let prod = ''; if (d.prod) prod = `<div style="font-size:13px;margin-bottom:6px">${RI[d.prod[0]]} الإنتاج: <b>${(rate(b) * 60).toFixed(0)}</b>/د` + (maxed ? '' : ` ← ${(d.prod[1] * (1 + 0.45 * b.lvl) * 60).toFixed(0)}/د`) + '</div>';
  if (b.type === 'storage') prod = `<div style="font-size:13px;margin-bottom:6px">📦 السعة: +${900 * b.lvl}` + (maxed ? '' : ` ← +${900 * to}`) + '</div>';
  if (b.type === 'hall') prod = `<div style="font-size:13px;margin-bottom:6px">📦 سعة المخازن الأساسية: ${500 + 600 * b.lvl}</div>`;
  p.innerHTML = `<h2>${d.name} — مستوى ${b.lvl}</h2><p>${d.desc}</p>${prod}` + (b.up ? `<div>قيد الترقية... ${fmt(Math.max(0, (b.up.end - Date.now()) / 1000))}</div><button class="btn" id="sp" style="margin-top:8px">تسريع بالذهب (${spCost(b.up.end - Date.now())})</button>` : maxed ? '<div>أقصى مستوى</div>' : `<div style="font-size:13px;margin-bottom:6px">الترقية لمستوى ${to}: ${costHTML(c)} · ⏱ ${fmt(btime(b.type, to))}</div>${rq.filter(r => !r.ok).map(r => `<div class="bad" style="font-size:12px;color:#ff8a70">🔒 يحتاج ${r.t}</div>`).join('')}`) + `<div style="margin-top:8px"><button class="btn" id="up" ${ok ? '' : 'disabled'}>ترقية</button><button class="btn g" id="cl">إغلاق</button></div>`;
  p.style.display = 'block'; document.getElementById('cl').onclick = closePanel; const spb = document.getElementById('sp'); if (spb) spb.onclick = () => { speedUp(b); }; document.getElementById('up').onclick = () => { if (!ok) return; spend(c); b.up = { to, dur: btime(b.type, to), end: Date.now() + btime(b.type, to) * 1000 }; save(); closePanel(); buildMenu(); };
  document.getElementById('menu').style.display = 'none'; dirty = true;
}
function closePanel() { document.getElementById('panel').style.display = 'none'; document.getElementById('menu').style.display = 'flex'; sel = null; dirty = true; }
function spend(c) { for (const k in c) S.res[k] -= c[k]; }
let tt; function toast(m) { const e = document.getElementById('toast'); e.textContent = m; e.style.display = 'block'; clearTimeout(tt); tt = setTimeout(() => e.style.display = 'none', 2600); }

// ---------- إدخال ----------
function bindInput() {
  const ptrs = new Map(); let drag = null, pinch = null, moved = 0;
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; if (ptrs.size === 1) drag = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y }; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: cam.z }; drag = null; } });
  cv.addEventListener('pointermove', e => { if (!ptrs.has(e.pointerId)) { if (place) { hoverT = toTile(e.clientX, e.clientY); dirty = true; } return; } ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const nz = Math.min(2.2, Math.max(0.45, pinch.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d)); zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, nz); moved = 99; }
    else if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved = Math.max(moved, Math.hypot(dx, dy)); if (moved > 6) { cam.x = drag.cx + dx * dpr; cam.y = drag.cy + dy * dpr; clampCam(); dirty = true; } if (place) hoverT = toTile(e.clientX, e.clientY); } });
  cv.addEventListener('pointerup', e => { const was = ptrs.has(e.pointerId); ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; if (ptrs.size === 0) drag = null;
    if (was && moved <= 6) tap(e.clientX, e.clientY); });
  cv.addEventListener('wheel', e => { e.preventDefault(); zoomAt(e.clientX, e.clientY, Math.min(2.2, Math.max(0.45, cam.z * (e.deltaY < 0 ? 1.1 : 0.91)))); }, { passive: false });
}
function zoomAt(px, py, nz) { px *= dpr; py *= dpr; const wx = (px - cam.x) / cam.z, wy = (py - cam.y) / cam.z; cam.z = nz; cam.x = px - wx * nz; cam.y = py - wy * nz; clampCam(); dirty = true; }
function tap(px, py) { if (!place && window.qTap && qTap(px, py)) return; const [tx, ty] = toTile(px, py);
  if (place) { hoverT = [tx, ty]; if (!canPlace(place, tx, ty)) return toast('لا يمكن البناء هنا'); const c = cost(place, 1); if (!canAfford(c)) return; spend(c); const dur = btime(place, 1); S.b.push({ id: S.nid++, type: place, x: tx, y: ty, lvl: 0, popT: Date.now(), up: { to: 1, dur, end: Date.now() + dur * 1000 } }); window.sfx && sfx('click'); place = null; document.getElementById('hint').style.display = 'none'; save(); buildMenu(); dirty = true; return; }
  const b = bAt(tx, ty); if (b) openPanel(b); else closePanel(); }
document.addEventListener('keydown', e => { if (e.key === 'Escape') { place = null; document.getElementById('hint').style.display = 'none'; closePanel(); } });

// ---------- تشغيل ----------
function init() {
  cv = document.getElementById('c'); genMap(); S = load(); offline(); resize(); addEventListener('resize', () => { resize(); });
  cam.z = innerWidth < 600 ? 0.62 : 0.9; { const hb = S.b.find(b => b.type === 'hall'); centerOn(hb ? hb.x + 1.5 : 13.5, hb ? hb.y + 1.5 : 13.5); } clampCam(); bindInput();
  const q = new URLSearchParams(location.search);
  if (q.get('demo')) { S = newState(); const add = (type, x, y, lvl, up) => S.b.push({ id: S.nid++, type, x, y, lvl, up }); const nw = Date.now();
    S.b[0].lvl = 3; S.b[1].lvl = 2; S.b[2].lvl = 2; add('farm', 16, 14, 1); add('quarry', 9, 15, 1); add('storage', 9, 8, 1); add('goldmine', 15, 8, 2, { to: 3, dur: 120, end: nw + 78000 }); add('market', 12, 16, 1); add('barracks', 6, 12, 1); add('sawmill', 7, 17, 1, null); add('farm', 12, 8, 0, { to: 1, dur: 40, end: nw + 21000 });
    S.res = { food: 640, wood: 820, stone: 410, gold: 135 }; S.b.forEach(b => { if (!b.up) delete b.up; }); if (q.get('demo') === '2') { cam.z = 1.0; } }
  buildMenu(); renderTop(); let last = performance.now(), lastSave = last, ui = 0, lastR = 0;
  if (q.get('panel')) setTimeout(() => openPanel(S.b[0]), 100);
  function loop(t) { const dt = Math.min(0.25, (t - last) / 1000); last = t; const now = Date.now(); if (!window.__paused) tick(dt, now); ui += dt; if (ui > 0.25) { ui = 0; renderTop(); }
    const cover = window.__mapOn || document.getElementById('walk') || document.getElementById('bt2'); cv.style.visibility = cover ? 'hidden' : ''; if (!cover && t - lastR >= 30) { lastR = t; render(now); } if (t - lastSave > 5000) { lastSave = t; save(); } requestAnimationFrame(loop); }
  requestAnimationFrame(loop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); }); addEventListener('pagehide', save);
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
}
window.addEventListener('load', init);
