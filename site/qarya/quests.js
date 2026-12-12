'use strict';
// ===== المهمات، التغذية الراجعة، التسريع، المعسكرات، الشرح الأول =====
const spCost = (ms) => Math.max(1, Math.ceil(Math.max(0, ms) / 1000 / 8));
const nb = (t) => S.b.filter(b => b.type === t && b.lvl > 0).length;
function qStat(k, n) { S.stat[k] = (S.stat[k] || 0) + n; }
// ---------- تسريع ----------
function speedUp(b) { if (!b.up) return; const c = spCost(b.up.end - Date.now()); if (S.res.gold < c) return toast('الذهب ما يكفي (' + c + ')'); S.res.gold -= c; b.up.end = Date.now(); sfx('done'); closePanel(); renderTop(); save(); }
function speedTrain(i) { const t = S.train[i]; if (!t) return; const c = spCost(t.end - Date.now()); if (S.res.gold < c) return toast('الذهب ما يكفي (' + c + ')'); S.res.gold -= c; t.end = Date.now(); sfx('done'); renderTop(); }
// ---------- مؤثرات عائمة ----------
const FL = [];
function qFloat(b, text, col) { const n = DEFS[b.type].n; FL.push({ x: sx(b.x + n / 2, b.y + n / 2), y: sy(b.x + n / 2, b.y + n / 2) - 50, text, col, t: performance.now() }); }
function floatAt(x, y, text, col) { FL.push({ x, y, text, col, t: performance.now() }); }
// ---------- فقاعات الجمع ----------
const RCOL = { food: '#e2c23a', wood: '#a8733a', stone: '#9a968d', gold: '#ffcf3a' };
function bubbles() { const out = []; for (const b of S.b) { const d = DEFS[b.type]; if (!d.prod || b.lvl < 1) continue; const r = rate(b); const p = b.pool || 0; if (p >= Math.max(4, r * 12)) { const n = d.n; out.push({ b, k: d.prod[0], p, x: sx(b.x + n / 2, b.y + n / 2), y: sy(b.x + n / 2, b.y + n / 2) - 54 - n * 12 }); } } return out; }
function collect(b, silent) { const d = DEFS[b.type]; const k = d.prod[0]; const room = Math.floor(cap() - S.res[k]); if (room <= 0) { toast('المخزن ممتلئ، ارقّ المخزن أو أنفق'); return 0; } const amt = Math.min(Math.floor(b.pool || 0), room); if (amt < 1) return 0; S.res[k] += amt; b.pool -= amt; qStat('col', 1); qFloat(b, '+' + amt + ' ' + RN[k], RCOL[k] === '#9a968d' ? '#d6d2c8' : RCOL[k]); if (!silent) sfx('coin'); renderTop(); return amt; }
function collectAll() { let n = 0; for (const o of bubbles()) if (collect(o.b, true)) n++; if (n) sfx('coin'); hudUpdate(true); }
// ---------- المعسكرات ----------
const CAMPS = [
  { name: 'قرية أبو الحصى', army: { inf: 2, arc: 1, cav: 0, sie: 0 }, loot: 200 },
  { name: 'قلعة اللصوص', army: { inf: 6, arc: 3, cav: 1, sie: 0 }, loot: 450 },
  { name: 'حصن الأمير الأسود', army: { inf: 14, arc: 8, cav: 6, sie: 2 }, loot: 900 },
  { name: 'عاصمة الغزاة', army: { inf: 24, arc: 14, cav: 10, sie: 5 }, loot: 1800 },
];
function findSpot(ang) { const c = 13; for (let r = 9; r <= 12; r += 0.5) for (let da = 0; da < 60; da += 6) for (const s of [1, -1]) { const a = (ang + da * s) * Math.PI / 180; const x = Math.round(c + Math.cos(a) * r), y = Math.round(c + Math.sin(a) * r); if (campOk(x, y)) return [x, y]; } return [20, 20]; }
function campOk(x, y) { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const a = x + i, b = y + j; if (a < 0 || b < 0 || a >= N || b >= N || terr[b][a] !== 2 || blocked.has(a + ',' + b)) return false; if (S.camps && S.camps.some(c => Math.abs(c.x - x) < 4 && Math.abs(c.y - y) < 4)) return false; if (bAt(a, b)) return false; } return true; }
function spawnCamp() { const i = S.camps.length; if (i >= CAMPS.length) return; const d = CAMPS[i]; const [x, y] = findSpot([-30, 40, 150, 230][i]); S.camps.push({ i, name: d.name, x, y, army: { ...d.army }, loot: d.loot, taken: false }); }
function drawCamp(c, now) {
  const x = c.x, y = c.y; const col = c.taken ? '#2f7fd0' : '#c8362c';
  g.save(); g.globalAlpha = 0.3; poly([sx(x, y + 3), sy(x, y + 3), sx(x + 3, y + 3), sy(x + 3, y + 3), sx(x + 3, y), sy(x + 3, y), sx(x, y), sy(x, y)], '#2a1a0a'); g.restore();
  poly([sx(x + 0.1, y + 0.1), sy(x + 0.1, y + 0.1), sx(x + 2.9, y + 0.1), sy(x + 2.9, y + 0.1), sx(x + 2.9, y + 2.9), sy(x + 2.9, y + 2.9), sx(x + 0.1, y + 2.9), sy(x + 0.1, y + 2.9)], '#a67c4a', 'rgba(60,35,10,.5)');
  for (let i = 0; i < 12; i++) { const t = i / 12 * 2.8 + 0.15; for (const [px, py] of [[x + t, y + 0.12], [x + 0.12, y + t], [x + t, y + 2.88]]) { g.fillStyle = '#5a3a1c'; g.beginPath(); g.moveTo(sx(px, py) - 2, sy(px, py)); g.lineTo(sx(px, py), sy(px, py) - 13); g.lineTo(sx(px, py) + 2, sy(px, py)); g.fill(); } }
  for (const [tx, ty, h] of [[x + 0.5, y + 0.5, 22], [x + 1.6, y + 0.4, 18], [x + 0.6, y + 1.7, 18]]) { pyramid(tx, ty, 0.9, 0.9, 2, h, c.taken ? '#3d6fa8' : '#7a2a22', 0.15); }
  const fx = sx(x + 2.1, y + 2.0), fy = sy(x + 2.1, y + 2.0); ellip(fx, fy, 10, 5, '#3a2a1a'); const fl = 8 + Math.sin(now / 90) * 3; g.fillStyle = '#ff9a2a'; g.beginPath(); g.moveTo(fx - 6, fy); g.quadraticCurveTo(fx, fy - fl * 2, fx + 6, fy); g.fill(); g.fillStyle = '#ffe27a'; g.beginPath(); g.moveTo(fx - 3, fy); g.quadraticCurveTo(fx, fy - fl, fx + 3, fy); g.fill();
  flag(sx(x + 1.4, y + 1.4), sy(x + 1.4, y + 1.4) - 8, col);
  if (!c.taken) { let k = 0; for (const u of UK) for (let j = 0; j < Math.min(2, c.army[u]); j++) { drawUnit(g, u, sx(x + 1.2 + k * 0.35, y + 2.4 - (k % 2) * 0.3), sy(x + 1.2 + k * 0.35, y + 2.4 - (k % 2) * 0.3) + 4, 0.45, 1, 1, false); k++; } }
}
function campLabel(c, now) { const px = sx(c.x + 1.5, c.y + 1.5), py = sy(c.x + 1.5, c.y + 1.5) - 66 + Math.sin(now / 400) * 2; const t = c.name, w = 120; g.fillStyle = '#000c'; g.beginPath(); g.roundRect(px - w / 2, py - 14, w, 34, 10); g.fill(); g.strokeStyle = c.taken ? '#6fb2ff' : '#ff6a5a'; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#fff'; g.font = '700 12px "Noto Kufi Arabic",Tahoma'; g.textAlign = 'center'; g.fillText(t, px, py + 1); g.font = '600 11px "Noto Kufi Arabic",Tahoma'; g.fillStyle = c.taken ? '#8ee08e' : '#ffb0a0'; g.fillText(c.taken ? 'مفتوحة' : 'عدو · قوة ' + Math.round(power(c.army)), px, py + 15); }
function campAt(tx, ty) { return (S.camps || []).find(c => tx >= c.x && tx < c.x + 3 && ty >= c.y && ty < c.y + 3); }
function openCamp(c) {
  const p = document.getElementById('panel'); const pa = power(S.army), pe = power(c.army) * 1.1; const r = pa / Math.max(1, pe);
  const v = c.taken ? 'فتحتها بالفعل' : armyN(S.army) === 0 ? 'ما عندك جيش، درّب جنوداً من الثكنة' : r > 1.5 ? 'نصر مضمون تقريباً' : r > 1 ? 'أفضلية لك' : r > 0.7 ? 'معركة متكافئة، المخاطرة عالية' : 'ستخسر على الأرجح، درّب أكثر';
  p.innerHTML = `<h2>${c.name}</h2><p>${c.taken ? 'أرض مفتوحة.' : 'معسكر عدو. اهزمه لتفتح الأرض وتأخذ الغنائم.'}</p>` + (c.taken ? '' : `<div style="font-size:13px;margin-bottom:6px">العدو: ${UK.map(k => c.army[k] ? UN[k].name + ' ' + c.army[k] : '').filter(Boolean).join(' · ')}<br>جيشك: ${armyN(S.army) ? UK.map(k => S.army[k] ? UN[k].name + ' ' + S.army[k] : '').filter(Boolean).join(' · ') : 'لا أحد'}<br>التقدير: <b>${v}</b><br>الغنائم: ${RES.map(k => RI[k]).join(' ')} ~${c.loot} لكل مورد</div>`) + `<div style="margin-top:8px">${c.taken ? '' : `<button class="btn" id="catk" ${armyN(S.army) ? '' : 'disabled'}>هجوم</button>`}<button class="btn g" id="ccl">إغلاق</button></div>`;
  p.style.display = 'block'; document.getElementById('menu').style.display = 'none'; sel = null; document.getElementById('ccl').onclick = closePanel; const a = document.getElementById('catk'); if (a) a.onclick = () => campAttack(c);
}
function campAttack(c) {
  if (armyN(S.army) === 0) return toast('ما عندكش جيش للهجوم');
  const atk = { ...S.army }, def = { ...c.army }; const res = simulate(atk, def, { defBonus: 1.1 });
  for (const k of UK) { S.army[k] = res.a[k]; c.army[k] = res.d[k]; }
  let loot = null; if (res.winner === 'a') { loot = {}; for (const k of RES) { const t = Math.round(c.loot * (0.85 + Math.random() * 0.3)); S.res[k] = Math.min(cap(), S.res[k] + t); loot[k] = t; } c.taken = true; S.conq++; spawnCamp(); }
  save(); closePanel(); showBattle({ title: res.winner === 'a' ? 'انتصار! فتحت ' + c.name : 'هُزمت أمام ' + c.name, res, left: 'جيشك', right: c.name, a: atk, d: def, loot, lootText: 'غنائم', side: 'attack' });
}
// ---------- المهمات ----------
const Q = [
  { t: 'ابنِ مزرعة جديدة', how: 'اضغط بطاقة "مزرعة" بالأسفل ثم اضغط أرضاً عشبية', cur: () => nb('farm'), tg: 2, rw: { wood: 60, stone: 60 }, hint: { t: 'card', key: 'مزرعة' } },
  { t: 'ارقِّ قاعة القرية للمستوى 2', how: 'اضغط القاعة (المبنى بالقبة) ثم "ترقية"', cur: () => hallLv(), tg: 2, rw: { stone: 80, food: 60, gold: 30 }, hint: { t: 'bld', type: 'hall' } },
  { t: 'ابنِ ثكنة', how: 'اضغط بطاقة "ثكنة" بالأسفل ثم اختر مكاناً', cur: () => nb('barracks'), tg: 1, rw: { wood: 100, food: 120 }, hint: { t: 'card', key: 'ثكنة' } },
  { t: 'درّب 5 جنود', how: 'اضغط زر "الجيش" ثم "×5" تحت المشاة', cur: () => armyN(S.army), tg: 5, rw: { gold: 40, food: 100 }, hint: { t: 'fab' } },
  { t: 'اهجم على قرية أبو الحصى', how: 'اضغط معسكر العدو الأحمر على الخريطة ثم "هجوم"', cur: () => S.conq, tg: 1, rw: { wood: 200, stone: 150, gold: 60 }, hint: { t: 'camp' } },
  { t: 'ابنِ محجراً', how: 'اضغط بطاقة "محجر" بالأسفل', cur: () => nb('quarry'), tg: 1, rw: { gold: 30, wood: 80 }, hint: { t: 'card', key: 'محجر' } },
  { t: 'اجمع الموارد 10 مرات', how: 'اضغط فقاعات الموارد فوق المباني', cur: () => S.stat.col || 0, tg: 10, rw: { gold: 40 }, hint: { t: 'bubble' } },
  { t: 'ارقِّ الثكنة للمستوى 2', how: 'اضغط الثكنة ثم "ترقية". المستوى 2 يفتح الفرسان', cur: () => maxLvOf('barracks'), tg: 2, rw: { gold: 60, food: 100 }, hint: { t: 'bld', type: 'barracks' } },
  { t: 'درّب 3 فرسان', how: 'من شاشة الجيش اضغط "×5" أو "درّب" تحت الفرسان', cur: () => S.army.cav, tg: 3, rw: { wood: 150, gold: 50 }, hint: { t: 'fab' } },
  { t: 'اهزم قلعة اللصوص', how: 'درّب جيشاً أكبر ثم اضغط القلعة الحمراء', cur: () => S.conq, tg: 2, rw: { stone: 250, gold: 100 }, hint: { t: 'camp' } },
  { t: 'صُدّ غزو العدو', how: 'العدو يهاجم كل فترة. حافظ على جيش قوي', cur: () => S.stat.def || 0, tg: 1, rw: { gold: 120, wood: 200 }, hint: { t: 'fab' } },
  { t: 'ارقِّ القاعة للمستوى 3', how: 'يحتاج محجراً ومخزناً', cur: () => hallLv(), tg: 3, rw: { gold: 100, stone: 200 }, hint: { t: 'bld', type: 'hall' } },
  { t: 'اجمع جيشاً من 20 جندياً', how: 'درّب أكثر ووسّع الثكنات', cur: () => armyN(S.army), tg: 20, rw: { gold: 120, food: 300 }, hint: { t: 'fab' } },
  { t: 'اهزم حصن الأمير الأسود', how: 'أقوى معسكر قريب. استعد بالفرسان والمنجنيق', cur: () => S.conq, tg: 3, rw: { gold: 250, stone: 400, wood: 400 }, hint: { t: 'camp' } },
];
function qCur() { return Q[Math.min(S.q, Q.length - 1)]; }
let qUIlast = '';
function qCheck() {
  if (S.q >= Q.length || battleOn) return; const q = Q[S.q]; if (q.cur() >= q.tg) {
    S.q++; for (const k in q.rw) S.res[k] = Math.min(cap() + 1000, S.res[k] + q.rw[k]); sfx('done'); renderTop(); save();
    const hall = S.b.find(b => b.type === 'hall'); let i = 0; for (const k in q.rw) { floatAt(sx(hall.x + 1.5, hall.y + 1.5) + (i - 1) * 60, sy(hall.x + 1.5, hall.y + 1.5) - 90 - i * 18, '+' + q.rw[k] + ' ' + RN[k], RCOL[k]); i++; }
    const bn = document.getElementById('qdone'); bn.innerHTML = 'مهمة مكتملة!<br><small>' + q.t + '</small>'; bn.style.display = 'block'; bn.style.animation = 'none'; void bn.offsetWidth; bn.style.animation = 'qpop 2.2s forwards'; qUIlast = ''; hudUpdate(true);
  }
}
// ---------- HUD ----------
function hudCSS() { const s = document.createElement('style'); s.textContent = `
#qb{position:absolute;left:58px;right:92px;top:76px;background:linear-gradient(#4a3624f2,#2c1f14f2);border:2px solid #e3a73a;border-radius:12px;padding:6px 10px;z-index:3;font-size:12px;box-shadow:0 3px 8px #0009}
#qb b{color:#ffd77a;font-size:13px;display:block}#qb .h{color:#e8d3a0;font-size:11px;line-height:1.5;margin:1px 0 3px}
#qb .bar{height:6px;background:#0007;border-radius:3px;margin:2px 0}#qb .bar>div{height:100%;background:linear-gradient(#8ee08e,#4aa84a);border-radius:3px;transition:width .3s}
#qb .rw{font-size:11px;color:#f6e9c8}
#jobs{position:absolute;left:10px;top:150px;display:flex;flex-direction:column;gap:5px;z-index:3;width:178px}
.job{background:#21160ee8;border:1px solid #b98b3e;border-radius:10px;padding:4px 7px;font-size:11px;display:flex;align-items:center;gap:6px}
.job .m{flex:1;min-width:0}.job .bar{height:5px;background:#0008;border-radius:3px;margin-top:3px}.job .bar>div{height:100%;background:#6fd26f;border-radius:3px}
.job button{background:linear-gradient(#e3a73a,#b4741b);border:0;border-radius:8px;padding:5px 8px;font:700 11px 'Noto Kufi Arabic',Tahoma;color:#2a1604}
#colAll{position:absolute;left:10px;bottom:150px;z-index:3;display:none}
#qdone{position:absolute;left:50%;top:34%;transform:translateX(-50%);background:linear-gradient(#e3a73a,#b4741b);color:#2a1604;font-weight:800;font-size:20px;padding:14px 28px;border-radius:18px;border:3px solid #fff3b0;text-align:center;z-index:12;display:none;box-shadow:0 8px 30px #000a;pointer-events:none}
#qdone small{font-size:13px;font-weight:600}
@keyframes qpop{0%{transform:translateX(-50%) scale(.3);opacity:0}15%{transform:translateX(-50%) scale(1.15);opacity:1}25%{transform:translateX(-50%) scale(1)}85%{opacity:1}100%{transform:translateX(-50%) scale(1) translateY(-30px);opacity:0}}
.pulse{animation:pls 1s infinite;box-shadow:0 0 0 0 #ffe27a}
@keyframes pls{0%{box-shadow:0 0 0 0 #ffe27acc;transform:scale(1)}70%{box-shadow:0 0 0 14px #ffe27a00;transform:scale(1.06)}100%{box-shadow:0 0 0 0 #ffe27a00;transform:scale(1)}}
#tut{position:absolute;left:12px;right:12px;bottom:160px;background:linear-gradient(#3b2a1b,#21160e);border:3px solid #ffd77a;border-radius:16px;padding:14px;z-index:14;display:none;font-size:15px;line-height:1.7;box-shadow:0 8px 30px #000c}
#tut .n{color:#ffd77a;font-size:12px;margin-bottom:2px}#tut .btn{margin:8px 0 0}`; document.head.appendChild(s);
  const d = document.createElement('div'); d.innerHTML = '<div id="qb"></div><div id="jobs"></div><button class="btn" id="colAll">اجمع الكل</button><div id="qdone"></div><div id="tut"></div>'; document.body.append(...d.children); document.getElementById('colAll').onclick = collectAll; }
const jobEls = {};
function hudUpdate(force) {
  const now = Date.now();
  // المهمة
  const q = S.q >= Q.length ? { t: 'افتح أرضاً جديدة', how: 'استمر في الغزو والتوسع', cur: () => 0, tg: 1, rw: {} } : Q[S.q];
  const cur = Math.min(q.cur(), q.tg); const key = S.q + ':' + cur; const qb = document.getElementById('qb');
  if (force || key !== qUIlast) { qUIlast = key; qb.innerHTML = `<b>المهمة ${Math.min(S.q + 1, Q.length)}/${Q.length}: ${q.t}</b><div class="h">${q.how}</div><div class="bar"><div style="width:${cur / q.tg * 100}%"></div></div><div class="rw">${cur}/${q.tg} · المكافأة: ${Object.keys(q.rw).map(k => RI[k] + ' ' + q.rw[k]).join(' ') || '—'}</div>`; }
  // الوظائف الجارية
  const jobs = []; for (const b of S.b) if (b.up) jobs.push({ id: 'b' + b.id, name: DEFS[b.type].name + (b.lvl ? ' ← م' + b.up.to : ''), end: b.up.end, dur: b.up.dur, sp: () => speedUp(b) });
  S.train.forEach((t, i) => jobs.push({ id: 't' + t.k + t.end, name: (t.n > 1 ? t.n + ' ' : '') + UN[t.k].name, end: t.end, dur: t.dur, sp: () => speedTrain(S.train.indexOf(t)) }));
  const host = document.getElementById('jobs'); const ids = jobs.map(j => j.id).join(','); if (host.dataset.ids !== ids) { host.dataset.ids = ids; host.innerHTML = ''; for (const k in jobEls) delete jobEls[k]; for (const j of jobs) { const e = document.createElement('div'); e.className = 'job'; e.innerHTML = '<div class="m"><span class="nm"></span> <span class="tm" style="color:#ffd77a"></span><div class="bar"><div></div></div></div><button></button>'; e.querySelector('button').onclick = j.sp; host.appendChild(e); jobEls[j.id] = e; } }
  for (const j of jobs) { const e = jobEls[j.id]; if (!e) continue; const left = Math.max(0, j.end - now); e.querySelector('.nm').textContent = j.name; e.querySelector('.tm').textContent = fmt(left / 1000); e.querySelector('.bar>div').style.width = Math.min(100, (1 - left / (j.dur * 1000)) * 100) + '%'; e.querySelector('button').textContent = 'سرّع ' + spCost(left); }
  // اجمع الكل
  document.getElementById('colAll').style.display = bubbles().length >= 2 && !window.__paused && !armyOpen && !battleOn && document.getElementById('panel').style.display !== 'block' ? 'block' : 'none';
  // نبض الإرشاد
  const h = q.hint || {}; document.querySelectorAll('.card').forEach(c => c.classList.toggle('pulse', h.t === 'card' && c.textContent.includes(h.key) && !c.classList.contains('lock')));
  const fa = document.getElementById('fa'); if (fa) fa.classList.toggle('pulse', h.t === 'fab' && !armyOpen);
}
// ---------- رسم فوق الخريطة ----------
function qItems(items, now) { for (const c of (S.camps || [])) items.push({ d: c.x + c.y + 3, f: () => drawCamp(c, now) }); }
function qOver(now) {
  const t = performance.now(); const q = S.q >= Q.length ? null : Q[S.q];
  for (const c of (S.camps || [])) campLabel(c, now);
  for (const o of bubbles()) { const by = o.y + Math.sin(now / 300 + o.b.id) * 3; g.save(); g.fillStyle = '#000a'; g.beginPath(); g.arc(o.x, by + 2, 21, 0, 7); g.fill(); g.fillStyle = RCOL[o.k]; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.arc(o.x, by, 19, 0, 7); g.fill(); g.stroke(); g.fillStyle = o.k === 'stone' ? '#2a2a2a' : '#2a1604'; g.font = '800 14px Tahoma'; g.textAlign = 'center'; g.fillText(Math.floor(o.p), o.x, by + 5); g.restore(); }
  if (q && q.hint) { const h = q.hint; let tg = null;
    if (h.t === 'camp') { const c = (S.camps || []).find(c => !c.taken); if (c) tg = [sx(c.x + 1.5, c.y + 1.5), sy(c.x + 1.5, c.y + 1.5) - 100]; }
    else if (h.t === 'bld') { const b = S.b.find(b => b.type === h.type && b.lvl > 0); if (b) { const n = DEFS[b.type].n; tg = [sx(b.x + n / 2, b.y + n / 2), sy(b.x + n / 2, b.y + n / 2) - 100]; } }
    else if (h.t === 'bubble') { const o = bubbles()[0]; if (o) tg = [o.x, o.y - 30]; }
    if (tg) { const bob = Math.sin(t / 180) * 8; g.fillStyle = '#ffe27a'; g.strokeStyle = '#6b410c'; g.lineWidth = 3; g.beginPath(); g.moveTo(tg[0], tg[1] + bob + 14); g.lineTo(tg[0] - 14, tg[1] + bob - 8); g.lineTo(tg[0] + 14, tg[1] + bob - 8); g.closePath(); g.stroke(); g.fill(); } }
  for (let i = FL.length - 1; i >= 0; i--) { const f = FL[i], a = (t - f.t) / 1400; if (a >= 1) { FL.splice(i, 1); continue; } g.save(); g.globalAlpha = a < 0.7 ? 1 : 1 - (a - 0.7) / 0.3; g.font = '800 17px "Noto Kufi Arabic",Tahoma'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#000c'; const y = f.y - a * 46; g.strokeText(f.text, f.x, y); g.fillStyle = f.col; g.fillText(f.text, f.x, y); g.restore(); }
}
function qTap(px, py) {
  if (window.__paused) return false;
  const wx = (px * dpr - cam.x) / cam.z, wy = (py * dpr - cam.y) / cam.z; const rad = Math.max(26, 34 / cam.z);
  for (const o of bubbles()) if (Math.hypot(wx - o.x, wy - o.y) < rad) { collect(o.b); return true; }
  const [tx, ty] = toTile(px, py); const c = campAt(tx, ty); if (c && !bAt(tx, ty)) { sfx('click'); openCamp(c); return true; }
  return false;
}
// ---------- الشرح الأول ----------
const TUT = ['مرحباً أيها القائد! هدفك: ابنِ قرية قوية، درّب جيشاً، واهزم الغزاة.', 'اتبع المهمة في الأعلى. كل مهمة تعطيك مكافأة وتفتح التالية. الزر المتوهج يدلك أين تضغط.', 'المباني المنتجة تظهر فوقها فقاعة موارد. اضغطها لتجمعها. الأرقام تكبر مع الوقت.', 'الانتظار؟ اضغط "سرّع" بجانب أي عملية بناء لتختصرها بالذهب. وأول 10 دقائق كل شيء سريع.'];
function runTut() { if (S.tut) return; let i = 0; const el = document.getElementById('tut');
  const step = () => { if (i >= TUT.length) { el.style.display = 'none'; S.tut = 1; save(); return; } el.innerHTML = `<div class="n">${i + 1} / ${TUT.length}</div>${TUT[i]}<br><button class="btn" id="tn">${i === TUT.length - 1 ? 'ابدأ اللعب' : 'التالي'}</button>`; el.style.display = 'block'; document.getElementById('tn').onclick = () => { sfx('click'); i++; step(); }; };
  step(); }
// ---------- تشغيل ----------
function qEnsure() { S.tut = 1; if (S.camps) S.camps.length = 0;
  if (S.q === undefined) { S.q = 0; S.stat = {}; S.camps = []; for (const b of S.b) { const r = rate(b); if (r && b.lvl > 0) b.pool = r * 40; } }
  if (!S.stat) S.stat = {}; if (!S.camps) S.camps = [];
}
(function () { const iv = setInterval(() => { if (typeof S === 'undefined' || !S || typeof terr === 'undefined' || !terr.length || window.__paused === undefined || window.__paused) return; clearInterval(iv); hudCSS(); qEnsure(); qUIlast = ''; hudUpdate(true); const qt = new URLSearchParams(location.search).get('qt'); if (qt) { S.tut = 1; S.b.push({ id: 90, type: 'barracks', x: 8, y: 16, lvl: 1 }); S.b.push({ id: 91, type: 'farm', x: 16, y: 15, lvl: 1 }); S.army = { inf: 6, arc: 0, cav: 0, sie: 0 }; S.q = 4; if (qt === 'camp') setTimeout(() => { const c = S.camps[0]; centerOn(c.x + 1.5, c.y + 1.5); openCamp(c); }, 300); if (qt === 'battle') setTimeout(() => campAttack(S.camps[0]), 300); if (qt === 'done') { S.conq = 1; } if (qt === 'sim') { const r = (A, D, b) => { let w = 0, lost = 0; for (let i = 0; i < 300; i++) { const x = simulate(A, D, { defBonus: b || 1.1 }); if (x.winner === 'a') w++; lost += armyN(A) - armyN(x.a); } return (w / 3).toFixed(0) + '%/-' + (lost / 300).toFixed(1); }; const I = n => ({ inf: n, arc: 0, cav: 0, sie: 0 }); const M = (a, b, c, d) => ({ inf: a, arc: b, cav: c, sie: d }); document.title = 'SIM ' + ['5i>2i+0a ' + r(I(5), M(2, 0, 0, 0)), '5i>2i1a ' + r(I(5), M(2, 1, 0, 0)), '5i>3i1a ' + r(I(5), M(3, 1, 0, 0)), '10m>5/3/1 ' + r(M(5, 3, 2, 0), M(5, 3, 1, 0)), '12m>5/3/1 ' + r(M(6, 4, 2, 0), M(5, 3, 1, 0)), '16m>8/5/2 ' + r(M(8, 5, 3, 0), M(8, 5, 2, 0)), 'raid 2/1 vs 5i ' + r(M(2, 1, 0, 0), I(5), 1.15), 'raid 2/1 vs 0 ' + r(M(2, 1, 0, 0), I(1), 1.15)].join(' | '); } }
  setTimeout(runTut, 600);
  setInterval(() => { if (window.__paused) return; qEnsure(); qCheck(); hudUpdate(); }, 250); }, 200); })();
