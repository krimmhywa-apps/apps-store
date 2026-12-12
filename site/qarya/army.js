'use strict';
// ===== المرحلة 2: الجيش والمعارك وعدو بالذكاء الاصطناعي =====
const UN = {
  inf: { reg: 0, name: 'مشاة', hp: 100, atk: 14, cost: { food: 60, wood: 20 }, t: 10, br: 1, desc: 'قوية ضد الفرسان' },
  arc: { reg: 1, name: 'رماة', hp: 70, atk: 18, cost: { wood: 50, food: 30 }, t: 12, br: 1, desc: 'تضرب أولاً. قوية ضد المشاة', ranged: true },
  cav: { reg: 3, name: 'فرسان', hp: 140, atk: 22, cost: { food: 90, gold: 30 }, t: 18, br: 2, desc: 'قوية ضد الرماة والمنجنيق' },
  sie: { reg: 5, name: 'منجنيق', hp: 120, atk: 40, cost: { wood: 100, stone: 60, gold: 40 }, t: 30, br: 3, desc: 'ضرر عالي، ضعيف أمام الفرسان' },
};
const UK = ['inf', 'arc', 'cav', 'sie'];
const MUL = { inf: { cav: 1.6, sie: 1.0 }, arc: { inf: 1.4 }, cav: { arc: 1.6, sie: 1.8 }, sie: { inf: 1.2, arc: 1.2 } };
const COUNTER = { inf: 'arc', arc: 'cav', cav: 'inf', sie: 'cav' }; // ما يتغلب على النوع
const mul = (a, d) => (MUL[a] && MUL[a][d]) || 1;
const barr = () => S.b.filter(b => b.type === 'barracks' && b.lvl > 0);
const brLv = () => barr().reduce((m, b) => Math.max(m, b.lvl), 0);
const armyCap = () => barr().reduce((s, b) => s + 12 + 10 * b.lvl, 0);
const armyN = (a) => UK.reduce((s, k) => s + (a[k] || 0), 0);
const power = (a) => UK.reduce((s, k) => s + (a[k] || 0) * (UN[k].hp * UN[k].atk) / 100, 0);

function m2ensure() {
  if (S.army) return;
  S.army = { inf: 0, arc: 0, cav: 0, sie: 0 }; S.train = []; S.conq = 0; S.rep = [];
  S.en = { lvl: 1, army: { inf: 4, arc: 2, cav: 0, sie: 0 }, t: Date.now(), raidAt: Date.now() + 5 * 60000, lvlAt: Date.now() + 15 * 60000, name: 'جيش الغزاة السود' };
}
// ---------- تدريب ----------
const trainN = () => S.train.reduce((s, t) => s + (t.n || 1), 0);
const unitTime = (k, n) => { return n > 3 ? 2 : 1; };
function trainFree() { return barr().length - S.train.length; }
function queueUnit(k, n = 1) {
  const u = UN[k]; if (S.camp && S.camp.done < (u.reg || 0)) return toast('تُفتح بعد إكمال المنطقة ' + u.reg); if (brLv() < u.br) return toast('تحتاج ثكنة م' + u.br);
  if (trainFree() <= 0) return toast('كل الثكنات مشغولة');
  if (armyN(S.army) + trainN() + n > armyCap()) return toast('المعسكر ممتلئ، ارقّ الثكنة');
  const c = {}; for (const r in u.cost) c[r] = u.cost[r] * n; if (!canAfford(c)) return toast('الموارد ما تكفي');
  spend(c); const dur = unitTime(k, n); S.train.push({ k, n, dur, end: Date.now() + dur * 1000 }); window.qStat && qStat('trained', n); save(); army(); renderTop();
}
function m2tick(now) {
  m2ensure(); if (window.__paused) return;
  for (let i = S.train.length - 1; i >= 0; i--) if (now >= S.train[i].end) { S.army[S.train[i].k] += S.train[i].n || 1; S.train.splice(i, 1); if (armyOpen) army(); }
  enemyTick(now);
}
// ---------- العدو بالذكاء الاصطناعي ----------
const enCap = (e) => 24 + e.lvl * 18;
function enemyStep() { // خطوة نمو دقيقة واحدة
  const e = S.en; let pts = 3 + e.lvl * 1.5;
  while (pts > 0 && armyN(e.army) < enCap(e)) {
    // يقرأ جيش اللاعب ويختار ما يتغلب على الأكثر عدداً
    const pa = S.army; let big = null, bn = 0; for (const k of UK) if (pa[k] > bn) { bn = pa[k]; big = k; }
    let pick; const r = Math.random();
    if (big && r < 0.6) pick = Object.keys(COUNTER).find(x => COUNTER[x] === big) || 'inf'; else pick = UK[Math.floor(Math.random() * (e.lvl >= 3 ? 4 : e.lvl >= 2 ? 3 : 2))];
    // لو اللاعب مالوش جيش، ركّز على المشاة والرماة
    if (pick === 'cav' && e.lvl < 2) pick = 'inf'; if (pick === 'sie' && e.lvl < 3) pick = 'arc';
    const c = { inf: 1, arc: 1, cav: 1.6, sie: 2.2 }[pick]; e.army[pick]++; pts -= c;
  }
}
function enemyTick(now) {
  const e = S.en; let n = 0;
  while (now - e.t >= 60000 && n < 600) { e.t += 60000; enemyStep(); n++; if (now - e.t >= 60000 && n >= 30) { e.t = now; break; } }
  if (now >= e.lvlAt) { e.lvl++; e.lvlAt = now + 15 * 60000; toast('العدو أصبح أقوى (م' + e.lvl + ')'); }
  if (now >= e.raidAt - 30000 && !e.warned && now < e.raidAt) { e.warned = true; toast('تحذير: العدو يتحرك نحو قريتك!'); }
  if (now >= e.raidAt && !battleOn) enemyRaid();
}
function raidForce() { const e = S.en; const f = {}; for (const k of UK) f[k] = Math.floor((e.army[k] || 0) * 0.7); return f; }
function enemyRaid() {
  const e = S.en; e.warned = false; const f = raidForce();
  if (!e.grace && armyN(S.army) < 3) { e.grace = true; e.raidAt = Date.now() + 100000; toast('العدو يتجمع قرب قريتك! جهّز جنودك بسرعة'); return; }
  if (armyN(f) < 3) { e.raidAt = Date.now() + 4 * 60000; return; }
  const hl = hallLv(); const def = { ...S.army };
  const res = simulate(f, def, { defBonus: 1.12 + 0.03 * hl });
  // تطبيق الخسائر
  for (const k of UK) { e.army[k] -= (f[k] - res.a[k]); S.army[k] = res.d[k]; }
  let loot = null;
  if (res.winner === 'a') { loot = {}; for (const k of RES) { const t = Math.floor(S.res[k] * 0.25); S.res[k] -= t; loot[k] = t; } e.raidAt = Date.now() + 8 * 60000; e.lvlAt -= 120000; }
  else { e.raidAt = Date.now() + 14 * 60000; }
  save(); showBattle({ title: res.winner === 'a' ? 'العدو اقتحم قريتك!' : 'صدّيت الغزو!', res, left: 'العدو', right: 'جيشك', a: f, d: def, loot, lootText: loot ? 'سُرق منك' : '', side: 'raid' });
}
function attackEnemy() {
  const e = S.en; if (armyN(S.army) === 0) return toast('ما عندكش جيش للهجوم');
  const atk = { ...S.army }, def = { ...e.army };
  const res = simulate(atk, def, { defBonus: 1.1 });
  for (const k of UK) { S.army[k] = res.a[k]; e.army[k] = res.d[k]; }
  let loot = null;
  if (res.winner === 'a') { loot = {}; for (const k of RES) { const t = 120 * e.lvl + Math.floor(Math.random() * 60 * e.lvl); S.res[k] = Math.min(cap(), S.res[k] + t); loot[k] = t; } S.conq++; e.raidAt += 4 * 60000; }
  save(); closeArmy(); showBattle({ title: res.winner === 'a' ? 'انتصار! فتحت معسكر العدو' : 'هُزمت في الهجوم', res, left: 'جيشك', right: 'العدو', a: atk, d: def, loot, lootText: loot ? 'غنائم' : '', side: 'attack' });
}
// ---------- محاكاة المعركة ----------
function simulate(A, D, o) {
  const a = { ...A }, d = { ...D }, rounds = []; const dm = o.defBonus || 1; const rem = { a: {}, d: {} };
  rounds.push({ a: { ...a }, d: { ...d }, hit: null });
  for (let r = 1; r <= 14; r++) {
    if (armyN(a) === 0 || armyN(d) === 0) break;
    const dmgA = {}, dmgD = {}; // الضرر الموزع على كل نوع
    const strike = (att, def, bonus, out, rn) => { const tot = armyN(def); for (const k of UK) { const n = att[k]; if (!n) continue; let base = n * UN[k].atk * bonus * (0.9 + Math.random() * 0.2); if (UN[k].ranged && r === 1) base *= 1.8; if (k === 'sie') base *= (r % 2 ? 1 : 0.6);
      for (const t of UK) { if (!def[t]) continue; out[t] = (out[t] || 0) + base * (def[t] / tot) * mul(k, t); } } };
    strike(a, d, o.atkBonus || 1, dmgD); strike(d, a, dm, dmgA);
    const apply = (grp, dmg, who) => { for (const t of UK) { if (!grp[t]) continue; const pool = (rem[who][t] || 0) + (dmg[t] || 0); const kill = Math.min(grp[t], Math.floor(pool / UN[t].hp)); rem[who][t] = pool - kill * UN[t].hp; grp[t] -= kill; } };
    const sa = { ...a }, sd = { ...d }; apply(d, dmgD, 'd'); apply(a, dmgA, 'a');
    rounds.push({ a: { ...a }, d: { ...d }, hit: { dA: sumv(dmgA), dD: sumv(dmgD) } });
  }
  const winner = armyN(a) > 0 && (armyN(d) === 0 || power(a) >= power(d)) ? 'a' : 'd';
  const W = winner === 'a' ? a : d, W0 = winner === 'a' ? A : D; for (const k of UK) W[k] += Math.floor(((W0[k] || 0) - W[k]) * 0.35); // الجرحى يتعافون
  return { a, d, rounds, winner };
}
const sumv = (o) => Math.round(Object.values(o).reduce((s, v) => s + v, 0));

// ---------- رسم الجنود ----------
function drawUnit(c, k, x, y, s, team, f, atk) { // f=1 يمين، -1 يسار
  const P = team === 0
    ? { a: '#3b8ee0', b: '#1d4f86', trim: '#cfe6ff', metal: '#c9d3dc', shield: '#2f6fb0', emblem: '#ffe27a' }
    : { a: '#d2453a', b: '#7d1d17', trim: '#ffd9cf', metal: '#b9a08e', shield: '#8e2a20', emblem: '#2a1604' };
  const ph = performance.now() / 340 + (x % 17);
  const bob = Math.sin(ph) * 1.2;
  const g = (x0, y0, x1, y1, c1, c2) => { const gr = c.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, c1); gr.addColorStop(1, c2); return gr; };
  c.save(); c.translate(x + (atk ? 10 * f : 0), y); c.scale(s * f, s);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 0, 18, 5.5, 0, 0, 7); c.fill();
  c.translate(0, bob);

  if (k === 'cav') {
    // الحصان
    c.fillStyle = '#6b3f22'; c.fillRect(-17, -13, 4, 13); c.fillRect(12, -13, 4, 13); c.fillRect(-9, -13, 4, 13); c.fillRect(4, -13, 4, 13);
    c.fillStyle = g(0, -28, 0, -6, '#8a5430', '#4a2a14'); c.beginPath(); c.ellipse(0, -17, 21, 11, 0, 0, 7); c.fill();
    c.fillStyle = '#3b2410'; c.beginPath(); c.moveTo(-20, -20); c.quadraticCurveTo(-30, -10, -24, -2); c.quadraticCurveTo(-22, -12, -16, -16); c.fill();
    c.fillStyle = g(14, -40, 26, -22, '#8a5430', '#5a3418'); c.beginPath(); c.moveTo(14, -24); c.quadraticCurveTo(24, -38, 30, -34); c.quadraticCurveTo(28, -24, 18, -18); c.fill();
    c.fillStyle = '#2a1a0c'; c.beginPath(); c.arc(27, -33, 1.8, 0, 7); c.fill();
    // الفارس
    c.fillStyle = P.b; c.beginPath(); c.roundRect(-8, -40, 16, 14, 3); c.fill();
    c.fillStyle = g(0, -52, 0, -40, P.a, P.b); c.beginPath(); c.roundRect(-7, -52, 14, 14, 4); c.fill();
    c.fillStyle = P.trim; c.fillRect(-7, -41, 14, 2);
    c.fillStyle = '#e8c9a0'; c.beginPath(); c.arc(0, -57, 6, 0, 7); c.fill();
    c.fillStyle = P.metal; c.beginPath(); c.arc(0, -58, 6.6, Math.PI, 0); c.fill(); c.fillRect(-1, -59, 2, 6);
    c.fillStyle = P.a; c.beginPath(); c.moveTo(-1, -64); c.quadraticCurveTo(-8, -70, -14, -62); c.quadraticCurveTo(-8, -62, -3, -60); c.fill();
    // الرمح
    c.strokeStyle = '#7a4a28'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(2, -44); c.lineTo(44, -62); c.stroke();
    c.fillStyle = '#e9eef2'; c.beginPath(); c.moveTo(44, -62); c.lineTo(52, -66); c.lineTo(45, -57); c.fill();
    c.fillStyle = P.trim; c.beginPath(); c.arc(16, -49, 3, 0, 7); c.fill();
  } else if (k === 'sie') {
    c.fillStyle = g(-22, -14, 22, -4, '#8a5a2b', '#4a2c12'); c.fillRect(-22, -14, 44, 9);
    c.fillStyle = '#3b2410'; for (const wx of [-14, 14]) { c.beginPath(); c.arc(wx, -5, 8.5, 0, 7); c.fill(); }
    c.strokeStyle = '#9a6a34'; c.lineWidth = 1.6; for (const wx of [-14, 14]) { c.beginPath(); c.moveTo(wx - 6, -5); c.lineTo(wx + 6, -5); c.moveTo(wx, -11); c.lineTo(wx, 1); c.stroke(); }
    c.strokeStyle = '#8a5a2b'; c.lineWidth = 5; c.beginPath(); c.moveTo(-8, -14); c.lineTo(atk ? 22 : -12, atk ? -50 : -44); c.stroke();
    c.fillStyle = '#6b4220'; c.beginPath(); c.moveTo(-16, -14); c.lineTo(-4, -14); c.lineTo(-10, -22); c.fill();
    c.fillStyle = g(-14, -54, 8, -38, '#a9a49a', '#6b675f'); c.beginPath(); c.arc(atk ? 22 : -12, atk ? -52 : -46, 6.5, 0, 7); c.fill();
    // الطاقم
    c.fillStyle = P.b; c.fillRect(11, -22, 5, 10); c.fillRect(17, -22, 5, 10);
    c.fillStyle = P.a; c.beginPath(); c.roundRect(10, -36, 13, 15, 3); c.fill();
    c.fillStyle = '#e8c9a0'; c.beginPath(); c.arc(16, -41, 5, 0, 7); c.fill();
    c.fillStyle = P.metal; c.beginPath(); c.arc(16, -42, 5.4, Math.PI, 0); c.fill();
  } else {
    // الأرجل
    c.fillStyle = P.b; c.fillRect(-7, -15, 5.5, 15); c.fillRect(2, -15, 5.5, 15);
    c.fillStyle = '#2a1a0c'; c.fillRect(-8, -3, 7, 3); c.fillRect(1.5, -3, 7, 3);
    // القميص
    c.fillStyle = g(0, -40, 0, -14, P.a, P.b); c.beginPath(); c.roundRect(-10, -39, 20, 26, 5); c.fill();
    c.fillStyle = P.trim; c.fillRect(-10, -27, 20, 2.4);
    c.fillStyle = '#5a3a1c'; c.fillRect(-10, -22, 20, 4);
    c.fillStyle = P.metal; c.fillRect(-2, -22, 4, 4);
    // كتف
    c.fillStyle = P.metal; c.beginPath(); c.ellipse(-8, -37, 5, 3.4, 0.3, 0, 7); c.fill(); c.beginPath(); c.ellipse(8, -37, 5, 3.4, -0.3, 0, 7); c.fill();
    // الرأس والخوذة
    c.fillStyle = '#e8c9a0'; c.beginPath(); c.arc(0, -46, 7, 0, 7); c.fill();
    c.fillStyle = '#3a2a1a'; c.beginPath(); c.arc(0, -44, 7, 0.2, Math.PI - 0.2); c.fill();
    c.fillStyle = g(0, -56, 0, -46, P.metal, '#7d848c'); c.beginPath(); c.arc(0, -47, 7.6, Math.PI, 0); c.fill();
    c.fillRect(-7.6, -47.5, 15.2, 2.6);
    c.fillStyle = P.metal; c.fillRect(-1.3, -47, 2.6, 6);
    c.fillStyle = P.a; c.beginPath(); c.moveTo(0, -55); c.quadraticCurveTo(-3, -62, -11, -58); c.quadraticCurveTo(-4, -58, 0, -53); c.fill();
    if (k === 'inf') {
      // درع
      c.fillStyle = P.shield; c.beginPath(); c.ellipse(-11, -30, 7.5, 11, 0, 0, 7); c.fill();
      c.strokeStyle = P.emblem; c.lineWidth = 1.6; c.stroke();
      c.fillStyle = P.emblem; c.beginPath(); c.arc(-11, -30, 2.2, 0, 7); c.fill();
      // رمح
      const tx = atk ? 30 : 12, ty = atk ? -44 : -66;
      c.strokeStyle = '#7a4a28'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(9, -20); c.lineTo(tx, ty); c.stroke();
      c.fillStyle = '#e9eef2'; c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx + 6, ty - 8); c.lineTo(tx - 4, ty - 6); c.fill();
    } else {
      // قوس وسهم
      c.strokeStyle = '#7a4a28'; c.lineWidth = 2.6; c.beginPath(); c.arc(12, -30, 15, -1.25, 1.25); c.stroke();
      c.strokeStyle = '#f0e6d0'; c.lineWidth = 1; c.beginPath(); c.moveTo(12 + 15 * Math.cos(-1.25), -30 + 15 * Math.sin(-1.25)); c.lineTo(12 + 15 * Math.cos(1.25), -30 + 15 * Math.sin(1.25)); c.stroke();
      c.strokeStyle = '#5a3a1c'; c.lineWidth = 2; c.beginPath(); c.moveTo(6, -30); c.lineTo(atk ? 34 : 16, -30); c.stroke();
      c.fillStyle = '#e9eef2'; c.beginPath(); c.moveTo(atk ? 34 : 16, -30); c.lineTo(atk ? 28 : 10, -32); c.lineTo(atk ? 28 : 10, -28); c.fill();
      // جعبة
      c.fillStyle = '#6b4220'; c.beginPath(); c.roundRect(-16, -44, 6, 16, 2); c.fill();
      c.strokeStyle = '#d9c08a'; c.lineWidth = 1.4; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-14 + i * 2, -44); c.lineTo(-14 + i * 2, -50); c.stroke(); }
    }
    // خطوط خارجية دافئة (إحساس مرسوم)
    c.globalAlpha = 0.35; c.strokeStyle = '#2a1604'; c.lineWidth = 1.1;
    c.beginPath(); c.arc(0, -46, 7, 0, 7); c.stroke();
    c.beginPath(); c.roundRect(-10, -39, 20, 26, 5); c.stroke();
    c.globalAlpha = 1;
    c.globalAlpha = 0.22; c.fillStyle = '#ffe6b0';
    c.beginPath(); c.roundRect(-10, -39, 5, 26, 3); c.fill(); c.globalAlpha = 1;
  }
  c.restore();
}

// ---------- واجهة ----------
const BG = { ok: false, im: new Image() }; BG.im.onload = () => BG.ok = true; BG.im.src = 'art/battle.jpg';
let armyOpen = false, battleOn = false, bTimer = null;
function css() { const s = document.createElement('style'); s.textContent = `
#fab{position:absolute;right:10px;top:86px;display:flex;flex-direction:column;gap:8px}
#fab .btn{padding:10px 14px;font-size:13px;position:relative;margin:0}
#fab .dot{position:absolute;top:-6px;left:-6px;background:#d93a2c;border-radius:10px;padding:1px 6px;font-size:11px;color:#fff;border:1px solid #fff;font-family:Tahoma}
#army{position:absolute;inset:0;background:linear-gradient(#2b1f15f8,#140d08fc);display:none;overflow-y:auto;padding:14px 14px 40px;z-index:5}
#army h2{margin:0 0 6px;color:#ffd77a;font-size:19px}
.sec{background:#00000040;border:1px solid #b98b3e66;border-radius:12px;padding:10px;margin:8px 0;font-size:13px}
.urow{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #ffffff14}.urow:last-child{border:0}
.urow canvas{position:static;width:64px;height:64px;flex:0 0 64px;background:#ffffff12;border-radius:10px}
.urow .i{flex:1;font-size:12px;color:#d9c8a0;line-height:1.7}.urow b{color:#fff3cf;font-size:14px}
#battle{position:absolute;inset:0;background:#000d;display:none;flex-direction:column;justify-content:center;padding:12px;z-index:9}
#battle .box{background:#21160e;border:3px solid #d1a24a;border-radius:16px;padding:10px;overflow:hidden}
#battle canvas{position:static;width:100%;height:auto;aspect-ratio:3/2;border-radius:10px;display:block}
#blog{font-size:12px;color:#d9c8a0;min-height:48px;margin:8px 0;line-height:1.7;text-align:center}`; document.head.appendChild(s);
  const d = document.createElement('div'); d.innerHTML = '<div id="fab"></div><div id="army"></div><div id="battle"><div class="box"><div id="btitle" style="font-size:17px;color:#ffd77a;margin-bottom:6px;text-align:center"></div><canvas id="bc" width="720" height="480"></canvas><div id="blog"></div><div style="text-align:center"><button class="btn" id="bclose" style="display:none">تمام</button><button class="btn g" id="bskip">تخطي</button></div></div></div>'; document.body.append(...d.children); }
function fab() { const f = document.getElementById('fab'); const n = armyN(S.army); f.innerHTML = `<button class="btn" id="fa">الجيش<span class="dot">${n}</span></button><button class="btn g" id="fm">الخريطة</button>`; document.getElementById('fa').onclick = () => { closePanel(); place = null; army(); }; document.getElementById('fm').onclick = () => { sfx('click'); closePanel(); place = null; window.showMap && showMap(); }; }
function closeArmy() { armyOpen = false; document.getElementById('army').style.display = 'none'; }
function fmtT(ms) { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
const mulc = (c, n) => { const o = {}; for (const k in c) o[k] = c[k] * n; return o; };
function army() {
  armyOpen = true; const el = document.getElementById('army'); const e = S.en; const now = Date.now(); const bl = brLv();
  const pa = power(S.army), pe = power(e.army); const ratio = pa / Math.max(1, pe);
  const verdict = armyN(S.army) === 0 ? 'ما عندكش جيش' : ratio > 1.4 ? 'أقوى منهم' : ratio > 0.8 ? 'متكافئان' : 'أضعف منهم';
  let h = `<div style="display:flex;justify-content:space-between;align-items:center"><h2>الجيش</h2><button class="btn g" id="xa" style="margin:0">رجوع</button></div>`;
  if (!bl) h += `<div class="sec bad" style="color:#ff8a70">ابنِ ثكنة أولاً لتدريب الجنود.</div>`;
  h += `<div class="sec">المعسكر: <b>${armyN(S.army)}</b> / ${armyCap()} · ثكنات: ${barr().length} (فاضي ${Math.max(0, trainFree())}) · أراضٍ مفتوحة: ${S.conq}</div><div class="sec">`;
  for (const k of UK) { const u = UN[k]; const lock = bl < u.br || (S.camp && S.camp.done < (u.reg || 0)); const ok = !lock && canAfford(u.cost) && trainFree() > 0 && armyN(S.army) + trainN() < armyCap();
    h += `<div class="urow"><canvas id="u_${k}" width="128" height="128"></canvas><div class="i"><b>${u.name}</b> × ${S.army[k]}<br>${u.desc}<br>هجوم ${u.atk} · صحة ${u.hp}<br>${lock ? (S.camp && S.camp.done < (u.reg || 0) ? '<span style="color:#ff8a70">تُفتح بعد المنطقة ' + u.reg + '</span>' : '<span style="color:#ff8a70">تحتاج ثكنة م' + u.br + '</span>') : costHTML(u.cost) + ' · ⏱ ' + fmt(unitTime(k, 1))}</div><div style="display:flex;flex-direction:column;gap:6px"><button class="btn" data-t="${k}" ${ok ? '' : 'disabled'} style="margin:0;padding:8px 12px">درّب</button><button class="btn g" data-t="${k}" data-n="5" ${ok && canAfford(mulc(u.cost, 5)) && armyN(S.army) + trainN() + 5 <= armyCap() ? '' : 'disabled'} style="margin:0;padding:8px 12px">×5</button></div></div>`; }
  h += `</div>`;
  if (S.train.length) h += `<div class="sec">قيد التدريب: ` + S.train.map((t, i) => (t.n > 1 ? t.n + ' ' : '') + UN[t.k].name + ' (' + fmtT(t.end - now) + ') <button class="btn" data-sp="' + i + '" style="padding:4px 10px;font-size:12px;margin:2px">سرّع ' + spCost(t.end - now) + '</button>').join('<br>') + `</div>`;
  h += `<div class="sec"><b style="color:#ff9a80">${e.name} · م${e.lvl}</b><br>جيشهم: ${UK.map(k => UN[k].name + ' ' + e.army[k]).join(' · ')}<br>التقييم: <b>${verdict}</b><br>غزوهم القادم بعد: <b>${fmtT(e.raidAt - now)}</b><div style="font-size:11px;color:#cdb98b;margin-top:4px">العدو يراقب جيشك ويدرّب ما يتغلب على أكثر نوع عندك.</div><div style="margin-top:8px"><button class="btn" id="atk" ${armyN(S.army) ? '' : 'disabled'}>هجوم بكل الجيش</button></div></div>`;
  if (S.rep.length) h += `<div class="sec"><b>آخر المعارك</b><br>` + S.rep.slice(0, 4).map(r => r).join('<br>') + `</div>`;
  const sc = el.scrollTop; el.innerHTML = h; el.style.display = 'block'; el.scrollTop = sc;
  for (const k of UK) { const c = document.getElementById('u_' + k).getContext('2d'); drawUnit(c, k, 64, 104, 1.5, 0, 1, false); }
  document.getElementById('xa').onclick = closeArmy; document.getElementById('atk').onclick = () => { if (confirm('تهاجم معسكر العدو بكل جيشك؟')) attackEnemy(); };
  el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => queueUnit(b.dataset.t, +(b.dataset.n || 1)));
  el.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => speedTrain(+b.dataset.sp));
}
// ---------- عرض المعركة ----------
function showBattle(o) {
  battleOn = true; window.sfx && sfx('battle'); window.musicMode && musicMode('battle'); closeArmy(); const bx = document.getElementById('battle'); bx.style.display = 'flex'; const cvb = document.getElementById('bc'), c = cvb.getContext('2d');
  document.getElementById('btitle').textContent = 'المعركة بدأت...'; document.getElementById('bclose').style.display = 'none'; document.getElementById('bskip').style.display = '';
  const lbl = o.res.winner; let i = 0; const R = o.res.rounds; const leftTeam = o.side === 'raid' ? 1 : 0; // لون الأزرق = جيش اللاعب
  // على اليسار المهاجم (a) وعلى اليمين المدافع (d)
  const teamA = o.side === 'raid' ? 1 : 0, teamD = o.side === 'raid' ? 0 : 1; let anim = 0, fx = [];
  function frame(r, t) {
    c.clearRect(0, 0, 720, 480); if (BG.ok) { const iw = BG.im.width, ih = BG.im.height; const cw = iw * 0.8, ch = ih * 0.8; c.drawImage(BG.im, (iw - cw) / 2, (ih - ch) * 0.42, cw, ch, 0, 0, 720, 480); const vg = c.createRadialGradient(360, 260, 120, 360, 260, 460); vg.addColorStop(0, '#0000'); vg.addColorStop(1, '#000a'); c.fillStyle = vg; c.fillRect(0, 0, 720, 480); if (t > 0.38 && t < 0.5 && r > 0) { c.fillStyle = 'rgba(255,240,200,' + (0.28 - Math.abs(t - 0.44) * 3) + ')'; c.fillRect(0, 0, 720, 480); } } else { const gr = c.createLinearGradient(0, 0, 0, 480); gr.addColorStop(0, '#f2c98a'); gr.addColorStop(0.42, '#fbe3b0'); gr.addColorStop(0.43, '#d8b36b'); gr.addColorStop(1, '#b98e48'); c.fillStyle = gr; c.fillRect(0, 0, 720, 480);
    c.fillStyle = '#c99d5e'; c.beginPath(); c.moveTo(0, 200); for (let x = 0; x <= 720; x += 60) c.lineTo(x, 190 - (x % 120 ? 18 : 0) - 10 * Math.sin(x)); c.lineTo(720, 205); c.fill(); }
    const sides = [[R[r].a, 215, 1, teamA, o.a], [R[r].d, 505, -1, teamD, o.d]];
    for (const [grp, bxp, f, team, init] of sides) UK.forEach((k, idx) => { if (!init[k]) return; const n = grp[k]; const row = idx; const y = 238 + row * 70; const cnt = Math.min(5, Math.max(n > 0 ? 1 : 0, Math.ceil(n / Math.max(1, init[k]) * 5))); const nn = n === 0 ? 0 : cnt;
      for (let j = 0; j < nn; j++) { const xx = bxp - f * (j % 3) * 46 - f * (k === 'arc' || k === 'sie' ? 55 : 0) + (k === 'cav' ? f * 40 : 0); const yy = y + (j % 2) * 16 - j * 3; const at = t > 0.35 && t < 0.75 && (r > 0); drawUnit(c, k, xx, yy, 1.28, team, f, at && ((j + idx) % 2 === 0)); }
      c.fillStyle = '#000a'; c.fillRect(bxp - 50, y + 22, 100, 14); c.fillStyle = team === 0 ? '#5aa9ff' : '#ff7a6a'; c.fillRect(bxp - 49, y + 24, 98 * n / Math.max(1, init[k]), 4); c.fillStyle = '#fff'; c.font = '700 11px Tahoma'; c.textAlign = 'center'; c.fillText(UN[k].name + ' ' + n + '/' + init[k], bxp, y + 33); });
    if (r > 0) for (const [gk, bxp, f, team] of [['a', 215, 1, teamA], ['d', 505, -1, teamD]]) UK.forEach((k, idx) => { const dd = R[r - 1][gk][k] - R[r][gk][k]; if (dd > 0) { c.font = '800 24px Cairo,Tahoma'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = '#000'; c.fillStyle = '#ff5a4a'; const yy = 208 + idx * 70 - t * 40; c.globalAlpha = 1 - t * 0.7; c.strokeText('-' + dd, bxp, yy); c.fillText('-' + dd, bxp, yy); c.globalAlpha = 1; } });
    c.font = '700 20px Noto Kufi Arabic,Tahoma'; c.textAlign = 'center'; c.fillStyle = BG.ok ? '#ffe9b0' : '#3b2410'; c.shadowColor = '#000'; c.shadowBlur = BG.ok ? 6 : 0; c.fillText('الجولة ' + r + ' / ' + (R.length - 1), 360, 36); c.shadowBlur = 0;
    c.font = '700 16px Noto Kufi Arabic,Tahoma'; c.fillStyle = teamA === 0 ? '#1d4f86' : '#7d1d17'; c.fillText(o.side === 'raid' ? 'العدو' : 'جيشك', 215, 72); c.fillStyle = teamD === 0 ? '#1d4f86' : '#7d1d17'; c.fillText(o.side === 'raid' ? 'جيشك' : 'العدو', 550, 72);
  }
  function finish() { clearInterval(bTimer); document.getElementById('btitle').textContent = o.title; const r = R.length - 1; frame(r, 0); const lt = o.loot ? '<br>' + o.lootText + ': ' + RES.map(k => RI[k] + ' ' + o.loot[k]).join(' ') : '';
    const lostA = UK.map(k => o.a[k] - o.res.a[k] ? UN[k].name + ' -' + (o.a[k] - o.res.a[k]) : '').filter(Boolean).join('، '), lostD = UK.map(k => o.d[k] - o.res.d[k] ? UN[k].name + ' -' + (o.d[k] - o.res.d[k]) : '').filter(Boolean).join('، ');
    const youWin = (o.side === 'raid') ? o.res.winner === 'd' : o.res.winner === 'a';
    document.getElementById('blog').innerHTML = `<b style="color:${youWin ? '#8ee08e' : '#ff8a70'}">${youWin ? 'نصر' : 'هزيمة'}</b> · خسائر ${o.side === 'raid' ? 'العدو' : 'جيشك'}: ${lostA || 'لا شيء'}<br>خسائر ${o.side === 'raid' ? 'جيشك' : 'العدو'}: ${lostD || 'لا شيء'}${lt}`;
    window.sfx && sfx(youWin ? 'win' : 'lose'); if (o.side === 'raid' && youWin && window.qStat) qStat('def', 1); S.rep.unshift((youWin ? 'نصر' : 'هزيمة') + ' — ' + (o.side === 'raid' ? 'دفاع' : 'هجوم') + ' (' + new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) + ')'); S.rep.length = Math.min(S.rep.length, 6); save();
    document.getElementById('bclose').style.display = ''; document.getElementById('bskip').style.display = 'none'; renderTop(); fab(); }
  let r = 0, t = 0; frame(0, 0); clearInterval(bTimer);
  bTimer = setInterval(() => { t += 0.09; if (t >= 1) { t = 0; r++; if (r >= R.length) return finish(); window.sfx && sfx('clash'); const h = R[r].hit; document.getElementById('blog').textContent = h ? 'ضرر المهاجم ' + h.dD + ' · ضرر المدافع ' + h.dA : ''; } frame(Math.min(r, R.length - 1), t); }, 70);
  document.getElementById('bskip').onclick = finish; document.getElementById('bclose').onclick = () => { bx.style.display = 'none'; battleOn = false; musicMode && musicMode('calm'); if (o.onDone) o.onDone(); };
}
// ---------- ربط ----------
(function () { const iv = setInterval(() => { if (typeof S === 'undefined' || !S) return; clearInterval(iv); css(); m2ensure(); fab();
    const q = new URLSearchParams(location.search).get('m2'); if (q) { S.army = { inf: 14, arc: 9, cav: 6, sie: 2 }; S.en.army = { inf: 10, arc: 8, cav: 4, sie: 1 }; S.b.forEach(b => { if (b.type === 'barracks') b.lvl = 3; }); S.train = [{ k: 'cav', dur: 18, end: Date.now() + 11000 }]; if (q === 'army') army(); else setTimeout(attackEnemy, 200); } let l = 0; setInterval(() => { m2tick(Date.now()); if (++l % 4 === 0) { fab(); if (armyOpen) army(); } }, 1000); }, 100); })();
