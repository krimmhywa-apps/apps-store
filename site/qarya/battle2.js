
// ---------- ستايل المعركة ----------
(function () {
  const s = document.createElement('style');
  s.textContent = `
#bt2{position:fixed;inset:0;z-index:60;background:#120a06;overflow:hidden;touch-action:none}
#bc2{position:absolute;inset:0;width:100%;height:100%}
#b2top{position:absolute;top:0;left:0;right:0;padding:8px 12px 6px;background:linear-gradient(#120a06ee,#120a0600);pointer-events:none}
#b2nm{font:700 17px 'Amiri','Amiri',serif;color:#ffe27a;text-align:center;text-shadow:0 2px 6px #000}
#b2bs{display:flex;gap:8px;margin-top:6px}
#b2bs .pb{position:relative;flex:1;height:12px;border-radius:6px;background:#000a;border:1px solid #ffffff33;overflow:hidden}
#b2bs .pb b{position:absolute;top:-16px;font:700 10px Cairo,Tahoma;color:#ffe9b0;opacity:.85}
#b2bs .pb b{inset-inline-start:0}
#b2bs .pb i{display:block;height:100%;width:100%;background:linear-gradient(#6fe08a,#2f9e4a);transition:width .2s}
#b2bs .pb.e i{background:linear-gradient(#ff8a6a,#c8362c)}
#b2hint{position:absolute;left:50%;top:74px;transform:translateX(-50%);background:#000c;color:#ffe9b0;font:700 13px Cairo,Tahoma;padding:7px 14px;border-radius:14px;border:1px solid #b98b3e;opacity:0;transition:opacity .25s;pointer-events:none;max-width:86%;text-align:center}
#b2sel{display:none;position:absolute;left:12px;top:76px;background:#1b1008dd;border:1px solid #b98b3e;border-radius:12px;padding:6px 10px;font:700 12px Cairo,Tahoma;color:#ffe9b0}
#b2sel b{display:block;color:#ffe27a;font-size:14px}
#b2btns{position:absolute;left:0;right:0;bottom:0;display:flex;gap:7px;padding:10px 8px 16px;background:linear-gradient(#120a0600,#120a06f0 40%)}
.ab{flex:1;position:relative;background:linear-gradient(#5a3f22,#2c1c0e);border:2px solid #d1a24a;border-radius:14px;color:#ffe9b0;padding:8px 2px 6px;font:700 12px Cairo,Tahoma;display:flex;flex-direction:column;align-items:center;gap:2px;box-shadow:0 3px 0 #120a06}
.ab b{font-size:20px;line-height:1}
.ab span{font-size:11px}
.ab.off{filter:grayscale(.7) brightness(.65)}
.ab i{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:22px;color:#fff;background:#0009;border-radius:12px}
.ab.arm{border-color:#ffe27a;box-shadow:0 0 0 3px #ffe27a55,0 3px 0 #120a06}
.ab.g{background:linear-gradient(#3b2e22,#221a12)}
#b2x{position:absolute;right:10px;top:8px;width:34px;height:34px;border-radius:50%;background:#0009;color:#ffe9b0;border:1px solid #b98b3e;font-size:16px}
#b2end{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#000b;z-index:5}
#b2end .in{text-align:center;background:linear-gradient(#3b2a1b,#1b1008);border:3px solid #d1a24a;border-radius:20px;padding:22px 26px;box-shadow:0 12px 40px #000}
#b2end .t{font:700 40px 'Amiri',serif;color:#ffe27a;text-shadow:0 3px 0 #2a1604}
#b2end .s{font:400 17px Amiri,serif;color:#f0e0c0;margin:6px 0 14px}
`;
  document.head.appendChild(s);
})();
'use strict';
// ===== v5: معركة تفاعلية بالوقت الحقيقي (اللاعب هو اللي بيحارب) =====
const B2U = {
  inf: { name: 'مشاة', hp: 144, dps: 7.0, spd: 5.2, rng: 5, hit: 1.05 },
  arc: { name: 'رماة', hp: 88, dps: 5.8, spd: 4.0, rng: 27, hit: 1.35, proj: 1 },
  cav: { name: 'فرسان', hp: 128, dps: 8.0, spd: 9.5, rng: 5, hit: 0.95 },
  sie: { name: 'منجنيق', hp: 96, dps: 7.0, spd: 2.6, rng: 33, hit: 2.6, proj: 1, splash: 7 },
  hero: { name: 'زياد', hp: 560, dps: 9.0, spd: 6.2, rng: 5.5, hit: 1.0 }
};
const B2A = [
  { id: 'fire', name: 'سهم نار', icon: '➤', cd: 11, tip: 'اضغط مكان العدو' },
  { id: 'rally', name: 'صيحة', icon: '◎', cd: 14, tip: 'تقوّي جيشك 8 ثواني' },
  { id: 'heal', name: 'شفاء', icon: '✚', cd: 13, tip: 'اضغط جندي من جيشك' },
  { id: 'smash', name: 'ضربة زياد', icon: '⚔', cd: 16, tip: 'اضغط عدو قريب' }
];
let B2 = null;
// صور الجنود المرسومة
const B2SPR = {}; const B2SPRH = { inf: 146, arc: 146, cav: 156, sie: 104, hero: 168 };
(function () { for (const n of ['p_inf', 'p_arc', 'p_cav', 'p_sie', 'e_inf', 'e_arc', 'e_cav', 'e_sie']) { const im = new Image(); im.src = 'art/units/' + n + '.webp'; B2SPR[n] = im; } const hz = new Image(); hz.src = 'art/ziyad.webp'; B2SPR.hero = hz; })();
function b2spr(k, side) { const im = (k === 'hero') ? B2SPR.hero : B2SPR[(side === 0 ? 'p_' : 'e_') + k]; return (im && im.complete && im.naturalWidth) ? im : null; }

function b2mk(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; }

function b2build(r, pArmy, eArmy, heroLvl) {
  const P = [], E = [];
  const mk = (side, k, n, arr) => {
    if (!n || n <= 0) return;
    const d = B2U[k]; const maxhp = n * d.hp * (side === 0 ? 1 : 1);
    arr.push({ id: arr.length + 100 * side, side, k, n, n0: n, hp: maxhp, maxhp, x: 0, y: 0, tx: null, ty: null, tgt: null, cd: Math.random() * 0.5, sel: false, atkAnim: 0, flash: 0, buff: 0, ang: (arr.length * 2.399 + side * 1.7) % 6.283 });
  };
  const order = ['inf', 'arc', 'cav', 'sie'];
  order.forEach((k, i) => mk(0, k, pArmy[k] || 0, P));
  if (heroLvl) P.push({ id: 0, side: 0, k: 'hero', n: 1, n0: 1, hp: 560 * (1 + 0.12 * (heroLvl - 1)), maxhp: 560 * (1 + 0.12 * (heroLvl - 1)), x: 0, y: 0, tx: null, ty: null, tgt: null, cd: 0, sel: false, atkAnim: 0, flash: 0, buff: 0, hero: 1, ang: 2.1 });
  order.forEach((k, i) => mk(1, k, eArmy[k] || 0, E));
  // مواقع البداية: اللاعب شمال، العدو يمين
  const place = (arr, baseX, dir) => {
    arr.forEach((u, i) => {
      const col = u.k === 'arc' || u.k === 'sie' ? 1 : 0;
      u.x = baseX + dir * (col * 9 + (i % 2) * 4);
      u.y = 18 + i * (64 / Math.max(1, arr.length)) + (col ? 5 : 0);
    });
  };
  place(P, 42, -1); place(E, 58, 1);
  return { P, E };
}

function startBattle2(o) {
  // o: {r, playerArmy, enemyArmy, heroLvl, onEnd(win, armyOut)}
  if (B2) return;
  const st = b2build(o.r, o.playerArmy, o.enemyArmy, o.heroLvl);
  const root = b2mk(`<div id="bt2">
    <canvas id="bc2"></canvas>
    <div id="b2top"><div id="b2nm"></div><div id="b2bs"><div class="pb"><b>جيشك</b><i id="b2pp"></i></div><div class="pb e"><b>العدو</b><i id="b2pe"></i></div></div></div>
    <div id="b2hint"></div>
    <div id="b2sel"></div>
    <div id="b2btns"></div>
    <button id="b2x">✕</button>
  </div>`);
  document.body.appendChild(root);
  const cv = root.querySelector('#bc2'), c = cv.getContext('2d');
  const barP = root.querySelector('#b2pp'), barE = root.querySelector('#b2pe'), hint = root.querySelector('#b2hint'), selc = root.querySelector('#b2sel'), btns = root.querySelector('#b2btns');
  root.querySelector('#b2nm').textContent = o.r.name;
  btns.innerHTML = B2A.map(a => `<button class="ab" data-a="${a.id}"><b>${a.icon}</b><span>${a.name}</span><i></i></button>`).join('') + `<button class="ab g" id="b2ret"><b>↩</b><span>سحب</span><i></i></button>`;
  const abilityEls = {}; btns.querySelectorAll('.ab').forEach(b => abilityEls[b.dataset.a || 'ret'] = b);

  B2 = { st, r: o.r, onEnd: o.onEnd, t: 0, over: false, sel: null, pend: null, cd: { fire: 0, rally: 0, heal: 0, smash: 0 }, fx: [], proj: [], hintT: 0, dmgBoost: 0, W: 0, H: 0, dpr: 1, last: 0, raf: 0, auto: o.auto || 0, smart: o.smart || 0 };
  window.musicMode && musicMode('battle'); window.sfx && sfx('battle');

  function resize() { const dpr = Math.min(window.devicePixelRatio || 1, 1.5); B2.dpr = dpr; B2.W = cv.width = innerWidth * dpr; B2.H = cv.height = innerHeight * dpr; }
  resize(); addEventListener('resize', resize);

  // ---------- الإحداثيات ----------
  const PADX = 0.10, TOPY = 0.36, BOTY = 0.94;
  const f2x = (x) => (PADX + x / 100 * (1 - 2 * PADX)) * B2.W;
  const f2y = (y) => (TOPY + y / 100 * (BOTY - TOPY)) * B2.H;
  const x2f = (px) => ((px / B2.W - PADX) / (1 - 2 * PADX)) * 100;
  const y2f = (py) => ((py / B2.H - TOPY) / (BOTY - TOPY)) * 100;
  B2.f2x = f2x; B2.f2y = f2y;

  const all = () => st.P.concat(st.E);
  const alive = (arr) => arr.filter(u => u.hp > 0);
  const totalHp = (arr) => alive(arr).reduce((s, u) => s + u.hp, 0);
  const maxHp = (arr) => arr.reduce((s, u) => s + u.maxhp, 0);
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const ratio = (u) => Math.max(0.15, u.hp / u.maxhp);

  function nearestEnemy(u) {
    const pool = (u.side === 0 ? st.E : st.P).filter(e => e.hp > 0);
    if (!pool.length) return null;
    let best = null, bd = 1e9;
    for (const e of pool) {
      let d = dist(u, e);
      if (u.k === 'cav' && (e.k === 'arc' || e.k === 'sie')) d *= 0.55; // الفرسان يفضلوا الرماة
      if (u.k === 'arc' && e.k === 'sie') d *= 0.8;
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  }

  function orderMove(u, x, y) { u.tgt = null; u.tx = Math.max(4, Math.min(96, x)); u.ty = Math.max(22, Math.min(88, y)); }
  function orderAttack(u, e) { u.tgt = e; u.tx = null; u.ty = null; }

  function hurt(target, dmg, src) {
    if (target.hp <= 0) return;
    target.hp -= dmg; target.flash = 0.18;
    B2.fx.push({ t: 0, life: 0.85, x: target.x, y: target.y, text: '-' + Math.round(dmg), col: '#ff6a52', vy: -18 });
    if (target.hp <= 0) {
      target.hp = 0;
      B2.fx.push({ t: 0, life: 1.1, x: target.x, y: target.y, text: 'سقط!', col: '#ffd27a', vy: -22, big: 1 });
      window.sfx && sfx('lose');
      if (target.side === 1 && st.E.every(u => u.hp <= 0)) end(true);
      if (target.side === 0 && st.P.every(u => u.hp <= 0)) end(false);
    }
  }

  function attack(u, target) {
    const d = B2U[u.k];
    let dmg = d.dps * u.n * ratio(u) * d.hit;
    if (u.side === 1) dmg *= 1.25 * (1 + Math.min(1.0, B2.t * 0.022)); // غضب العدو مع الوقت
    if (u.side === 0 && B2.dmgBoost > 0) dmg *= 1.3;
    if (u.side === 0 && B2.smart) dmg *= 1.0;
    if (d.splash) { // المنجنيق يضرب منطقة
      for (const e of (u.side === 0 ? st.E : st.P)) if (e.hp > 0 && dist(e, target) < d.splash) hurt(e, dmg * 0.55, u);
      B2.fx.push({ t: 0, life: 0.5, x: target.x, y: target.y, ring: d.splash, col: '#ffb35a' });
    } else if (d.proj) {
      B2.proj.push({ x: u.x, y: u.y - 6, tx: target.x, ty: target.y, t: 0, dur: 0.32, dmg, target, side: u.side, arc: 1 });
    } else {
      hurt(target, dmg, u);
    }
    u.atkAnim = 0.28; u.cd = d.hit;
    window.sfx && sfx('clash');
  }

  function step(dt) {
    B2.t += dt;
    if (B2.aim) { B2.aim.t += dt; const p = (B2.aim.t % 1.6) / 1.6; B2.aim.r = (70 - 62 * (p < 0.5 ? p * 2 : (1 - p) * 2)) * B2.dpr; }
    if (B2.dmgBoost > 0) B2.dmgBoost -= dt;
    for (const k in B2.cd) if (B2.cd[k] > 0) B2.cd[k] = Math.max(0, B2.cd[k] - dt);
    // المشروع
    for (const p of B2.proj) { p.t += dt; if (p.t >= p.dur) { if (p.target && p.target.hp > 0) hurt(p.target, p.dmg, null); p.dead = 1; } }
    B2.proj = B2.proj.filter(p => !p.dead);
    for (const f of B2.fx) { f.t += dt; if (f.vy) f.y += f.vy * dt; }
    B2.fx = B2.fx.filter(f => f.t < f.life);

    for (const u of all()) {
      if (u.hp <= 0) continue;
      if (u.atkAnim > 0) u.atkAnim -= dt;
      if (u.flash > 0) u.flash -= dt;
      if (u.cd > 0) u.cd -= dt;
      const d = B2U[u.k];
      // اختيار هدف
      if (u.tgt && u.tgt.hp <= 0) u.tgt = null;
      if (!u.tgt && !u.tx) {
        // العدو بيبادر. جيشك بيضرب اللي في مرماه بس، والباقي واقف لحد ما تأمره
        const e = nearestEnemy(u);
        if (e && (u.side === 1 || dist(u, e) <= B2U[u.k].rng + 1)) u.tgt = e;
      }
      if (u.tgt) {
        const dd = dist(u, u.tgt);
        if (dd > d.rng) { // اقترب من مكانه حوالين الهدف (مش فوق بعضهم)
          const rad = d.rng * 0.8;
          const px = u.tgt.x + Math.cos(u.ang || 0) * rad, py = u.tgt.y + Math.sin(u.ang || 0) * rad;
          const ax = px - u.x, ay = py - u.y, ad = Math.hypot(ax, ay);
          if (ad > 0.6) { const s2 = Math.min(ad, d.spd * dt); u.x += ax / ad * s2; u.y += ay / ad * s2; }
        } else if (u.cd <= 0) attack(u, u.tgt);
      } else if (u.tx != null) {
        const dx = u.tx - u.x, dy = u.ty - u.y, dd = Math.hypot(dx, dy);
        if (dd > 1.2) { const s = Math.min(dd, d.spd * dt); u.x += dx / dd * s; u.y += dy / dd * s; }
        else { u.tx = null; u.ty = null; }
      }
      u.x = Math.max(3, Math.min(97, u.x)); u.y = Math.max(20, Math.min(90, u.y));
    }
    // تباعد: الوحدات متقفش فوق بعضها
    const pxX = (1 - 2 * PADX) * B2.W / 100 / B2.dpr, pxY = (BOTY - TOPY) * B2.H / 100 / B2.dpr, MIN = 46;
    for (const side of [st.P, st.E]) {
      for (let i = 0; i < side.length; i++) {
        const a = side[i]; if (a.hp <= 0) continue;
        for (let j = i + 1; j < side.length; j++) {
          const b = side[j]; if (b.hp <= 0) continue;
          const dx = (b.x - a.x) * pxX, dy = (b.y - a.y) * pxY, dd2 = Math.hypot(dx, dy);
          if (dd2 < MIN && dd2 > 0.01) {
            const push = (MIN - dd2) / 2, ux = dx / dd2, uy = dy / dd2;
            a.x -= ux * push / pxX; a.y -= uy * push / pxY;
            b.x += ux * push / pxX; b.y += uy * push / pxY;
          }
        }
      }
    }
    // تنبيه قبل ما الجيش يقع
    const pr2 = totalHp(st.P) / Math.max(1, maxHp(st.P));
    if (!B2.warned1 && pr2 <= 0.45) { B2.warned1 = 1; toast2('جيشك بدأ يقع! استخدم «صيحة» أو «شفاء»'); window.sfx && sfx('alarm'); }
    if (!B2.warned2 && pr2 <= 0.25) { B2.warned2 = 1; toast2('آخر فرصة! اضغط «ضربة زياد» على عدو'); window.sfx && sfx('alarm'); }
    // شريط القوة
    barP.style.width = Math.max(0, totalHp(st.P) / Math.max(1, maxHp(st.P)) * 100) + '%';
    barE.style.width = Math.max(0, totalHp(st.E) / Math.max(1, maxHp(st.E)) * 100) + '%';
    for (const a of B2A) { const el = abilityEls[a.id]; if (!el) continue; const cd = B2.cd[a.id]; el.classList.toggle('off', cd > 0); el.querySelector('i').textContent = cd > 0 ? Math.ceil(cd) : ''; }
  }

  // ---------- القدرات ----------
  function fireAt(x, y, acc) {
    acc = acc || 1; const R = 13; let hitAny = 0;
    for (const e of alive(st.E)) { if (dist(e, { x, y }) < R) { hurt(e, 95 * (0.6 + acc * 1.1), null); hitAny++; } }
    B2.fx.push({ t: 0, life: 0.9, x, y, ring: R, col: '#ff8a3a' });
    for (let i = 0; i < 14; i++) B2.fx.push({ t: 0, life: 0.5 + Math.random() * 0.4, x: x + (Math.random() - 0.5) * R, y: y + (Math.random() - 0.5) * R, text: '', col: '#ffb35a', spark: 1, vy: -30 * Math.random() });
    window.sfx && sfx('battle'); B2.cd.fire = B2A[0].cd;
    toast2(hitAny ? 'سهم النار أصاب ' + hitAny : 'سهم النار طاح في الرمل');
  }
  function rally() { B2.dmgBoost = 8; for (const u of alive(st.P)) B2.fx.push({ t: 0, life: 0.8, x: u.x, y: u.y, text: '+هجوم', col: '#8ee08e', vy: -16 }); window.sfx && sfx('done'); B2.cd.rally = B2A[1].cd; toast2('صيحة! جيشك أقوى 8 ثواني'); }
  function healUnit(u, acc) { acc = acc || 1; if (!u || u.side !== 0) return toast2('اضغط على جندي من جيشك'); u.hp = Math.min(u.maxhp, u.hp + u.maxhp * (0.24 + 0.3 * acc)); B2.fx.push({ t: 0, life: 0.9, x: u.x, y: u.y, text: '+شفاء', col: '#7de07d', vy: -20 }); window.sfx && sfx('done'); B2.cd.heal = B2A[2].cd; }
  function smash(u, acc) { acc = acc || 1; if (!u || u.side !== 1) return toast2('اضغط على عدو'); hurt(u, 165 * (0.6 + acc * 1.1), null); B2.fx.push({ t: 0, life: 0.6, x: u.x, y: u.y, ring: 9, col: '#ffe27a' }); window.sfx && sfx('clash'); B2.cd.smash = B2A[3].cd; }
  function retreat(u) { if (!u || u.side !== 0) return toast2('اختار جندي الأول'); orderMove(u, 8, u.y); u.cd = Math.max(u.cd, 1.6); toast2(B2U[u.k].name + ' انسحب للخلف'); }
  function toast2(m) { hint.textContent = m; hint.style.opacity = 1; B2.hintT = 2.6; }

  // ---------- الرسم ----------
  const BG = new Image(); BG.src = 'art/battle.jpg'; let bgOk = false; BG.onload = () => bgOk = true;
  function paintStatic(c, W, H) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (bgOk) {
      const iw = BG.width, ih = BG.height; const sc = Math.max(W / iw, H / ih) * 1.05;
      c.drawImage(BG, 0, 0, iw, ih, (W - iw * sc) / 2, (H - ih * sc) * 0.35, iw * sc, ih * sc);
    } else { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#e9b978'); gr.addColorStop(0.4, '#d9a267'); gr.addColorStop(1, '#a8703c'); c.fillStyle = gr; c.fillRect(0, 0, W, H); }
    const vg = c.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.2, W / 2, H * 0.45, Math.max(W, H) * 0.75);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(20,8,0,.62)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
    // خط الأرض
    c.strokeStyle = 'rgba(60,30,10,.18)'; c.lineWidth = 2 * B2.dpr;
    // تفاصيل الأرض: حجارة وعشب جاف وآثار أقدام
    for (let i = 0; i < 70; i++) {
      const rx = ((i * 7919) % 1000) / 1000, ry = ((i * 104729) % 1000) / 1000;
      const px = f2x(rx * 100), py = f2y(18 + ry * 74);
      const s2 = (0.6 + ry * 0.9) * B2.dpr;
      if (i % 3 === 0) { c.fillStyle = 'rgba(70,45,22,.28)'; c.beginPath(); c.ellipse(px, py, 4 * s2, 2.2 * s2, 0, 0, 7); c.fill(); }
      else if (i % 3 === 1) { c.strokeStyle = 'rgba(150,120,60,.35)'; c.lineWidth = 1.2 * B2.dpr; c.beginPath(); c.moveTo(px, py); c.lineTo(px - 3 * s2, py - 6 * s2); c.moveTo(px, py); c.lineTo(px + 2 * s2, py - 7 * s2); c.stroke(); }
      else { c.fillStyle = 'rgba(255,225,170,.10)'; c.beginPath(); c.ellipse(px, py, 7 * s2, 3 * s2, 0, 0, 7); c.fill(); }
    }
    // آثار أقدام على خط الوسط
    for (let i = 0; i < 18; i++) { const px = f2x(10 + i * 4.4), py = f2y(50 + Math.sin(i * 0.9) * 6); c.fillStyle = 'rgba(60,35,15,.18)'; c.beginPath(); c.ellipse(px, py, 3 * B2.dpr, 1.6 * B2.dpr, 0, 0, 7); c.fill(); }
    for (let i = 0; i < 26; i++) {
      const rx = ((i * 3301) % 1000) / 1000, ry = ((i * 7717) % 1000) / 1000;
      const px = rx * B2.W, py = B2.H * (0.90 + ry * 0.10);
      const s3 = (1.1 + ry * 1.4) * B2.dpr;
      c.fillStyle = 'rgba(58,34,14,.42)';
      c.beginPath(); c.ellipse(px, py, 9 * s3, 4 * s3, 0, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,220,160,.10)';
      c.beginPath(); c.ellipse(px - 2 * s3, py - 1.4 * s3, 5 * s3, 2 * s3, 0, 0, 7); c.fill();
    }
    for (let i = 0; i < 14; i++) {
      const rx = ((i * 5471) % 1000) / 1000;
      const px = rx * B2.W, py = B2.H * (0.90 + ((i * 31) % 100) / 1000);
      c.strokeStyle = 'rgba(96,78,42,.5)'; c.lineWidth = 1.6 * B2.dpr;
      for (let b = 0; b < 4; b++) { c.beginPath(); c.moveTo(px + b * 3 * B2.dpr, py); c.quadraticCurveTo(px + (b - 1.5) * 5 * B2.dpr, py - 12 * B2.dpr, px + (b - 1.5) * 10 * B2.dpr, py - 20 * B2.dpr); c.stroke(); }
    }
  }
  function draw() {
    if (location.search.indexOf('b2u=1') >= 0) { try { document.title = 'U ' + all().filter(u => u.hp > 0).map(u => u.k + '/' + u.side + '/' + (b2spr(u.k, u.side) ? 'S' : 'V')).join(','); } catch (e) { } }
    const W = B2.W, H = B2.H;
    c.setTransform(1, 0, 0, 1, 0, 0);
    const lk = W + 'x' + H + '|' + bgOk + '|' + B2.dpr;
    if (!B2.lay || B2.layKey !== lk) { const lc = document.createElement('canvas'); lc.width = W; lc.height = H; paintStatic(lc.getContext('2d'), W, H); B2.lay = lc; B2.layKey = lk; }
    c.drawImage(B2.lay, 0, 0);
    const hpR = totalHp(st.P) / Math.max(1, maxHp(st.P));
    if (hpR < 0.45 && !B2.over) {
      const pulse = 0.5 + 0.5 * Math.sin(B2.t * 6);
      const wg = c.createRadialGradient(W / 2, H * 0.5, Math.min(W, H) * 0.3, W / 2, H * 0.5, Math.max(W, H) * 0.62);
      wg.addColorStop(0, 'rgba(200,40,20,0)');
      wg.addColorStop(1, 'rgba(200,40,20,' + ((hpR < 0.25 ? 0.3 : 0.16) + pulse * 0.22).toFixed(3) + ')');
      c.fillStyle = wg; c.fillRect(0, 0, W, H);
    }
    const units = all().filter(u => u.hp > 0).sort((a, b) => a.y - b.y);
    const S = B2.dpr * 2.15; // حجم الجندي
    for (const u of units) {
      const jx = (((u.id * 37) % 11) - 5) * 1.5, jy = (((u.id * 53) % 11) - 5) * 1.1;
      const px = f2x(u.x + jx), py = f2y(u.y + jy);
      const dep = 0.82 + (u.y / 100) * 0.34;
      c.save();
      // حلقة الاختيار
      if (u === B2.sel) {
        c.strokeStyle = '#ffe27a'; c.lineWidth = 3 * B2.dpr; c.setLineDash([7 * B2.dpr, 5 * B2.dpr]);
        c.beginPath(); c.ellipse(px, py, 30 * B2.dpr, 13 * B2.dpr, 0, 0, 7); c.stroke(); c.setLineDash([]);
      }
      if (u.flash > 0) { c.globalAlpha = 0.85; }
      const spr = b2spr(u.k, u.side);
      if (spr) {
        const hh = (B2SPRH[u.k] || 84) * B2.dpr * dep, ww = hh * spr.width / spr.height;
        const lunge = u.atkAnim > 0 ? 4 * B2.dpr * (u.side === 0 ? 1 : -1) : 0;
        c.save();
        c.fillStyle = 'rgba(30,14,0,.28)'; c.beginPath(); c.ellipse(px, py + 2 * B2.dpr, ww * 0.34, 7 * B2.dpr, 0, 0, 7); c.fill();
        c.translate(px + lunge, py);
        if (u.side !== 0) c.scale(-1, 1);
        c.drawImage(spr, -ww / 2, -hh, ww, hh);
        c.restore();
      } else drawUnit(c, u.k === 'hero' ? 'inf' : u.k, px, py, S * dep * (u.k === 'hero' ? 1.12 : 1), u.side, u.side === 0 ? 1 : -1, u.atkAnim > 0);
      c.restore();
      if (u.flash > 0) { c.save(); c.globalAlpha = 0.5; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(px, py - 22 * B2.dpr, 14 * B2.dpr, 20 * B2.dpr, 0, 0, 7); c.fill(); c.restore(); }
      if (u.k === 'hero') { c.save(); c.fillStyle = '#ffd34a'; c.font = '700 ' + (10 * B2.dpr) + 'px Cairo,Tahoma'; c.textAlign = 'center'; c.fillText('زياد', px, py - 108 * B2.dpr); c.restore(); }
      // شريط الصحة
      const bw = 44 * B2.dpr, bh = 6 * B2.dpr, bx = px - bw / 2, by = py + 8 * B2.dpr;
      c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      c.fillStyle = u.side === 0 ? '#4fd06a' : '#e0503c'; c.fillRect(bx, by, bw * (u.hp / u.maxhp), bh);
      c.fillStyle = '#fff'; c.font = '700 ' + (9 * B2.dpr) + 'px Cairo,Tahoma'; c.textAlign = 'center';
      c.fillText(u.n > 1 ? B2U[u.k].name + ' ' + Math.ceil(u.n * (u.hp / u.maxhp)) : B2U[u.k].name, px, by - 4 * B2.dpr);
    }
    // مشاريع
    for (const p of B2.proj) {
      const t = p.t / p.dur; const x = f2x(p.x + (p.tx - p.x) * t), y = f2y(p.y + (p.ty - p.y) * t) - Math.sin(t * Math.PI) * 40 * B2.dpr;
      c.fillStyle = p.side === 0 ? '#ffe27a' : '#ff8a6a'; c.beginPath(); c.arc(x, y, 3 * B2.dpr, 0, 7); c.fill();
    }
    // مؤثرات
    for (const f of B2.fx) {
      const a = 1 - f.t / f.life; const px = f2x(f.x), py = f2y(f.y);
      if (f.ring) { c.strokeStyle = f.col; c.globalAlpha = a * 0.8; c.lineWidth = 4 * B2.dpr; c.beginPath(); c.ellipse(px, py, f.ring / 100 * W * (0.4 + f.t), f.ring / 100 * H * 0.3 * (0.4 + f.t), 0, 0, 7); c.stroke(); c.globalAlpha = 1; continue; }
      if (f.spark) { c.fillStyle = f.col; c.globalAlpha = a; c.beginPath(); c.arc(px + (Math.random() - 0.5) * 30, py, 2.5 * B2.dpr, 0, 7); c.fill(); c.globalAlpha = 1; continue; }
      c.globalAlpha = a; c.fillStyle = f.col; c.font = '800 ' + ((f.big ? 22 : 15) * B2.dpr) + 'px Cairo,Tahoma'; c.textAlign = 'center';
      c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = 3 * B2.dpr; c.strokeText(f.text, px, py); c.fillText(f.text, px, py);
      c.globalAlpha = 1;
    }
    if (B2.aim) {
      const a = B2.aim, px = a.px, py = a.py;
      c.save(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2 * B2.dpr;
      c.beginPath(); c.arc(px, py, 62 * B2.dpr, 0, 7); c.stroke();
      const near = Math.max(0, Math.min(1, 1 - (a.r - 8 * B2.dpr) / (62 * B2.dpr)));
      c.strokeStyle = near > 0.9 ? '#ffe27a' : near > 0.65 ? '#8ee08e' : '#ff9a80'; c.lineWidth = 4 * B2.dpr;
      c.beginPath(); c.arc(px, py, Math.max(8 * B2.dpr, a.r), 0, 7); c.stroke();
      c.fillStyle = c.strokeStyle; c.beginPath(); c.arc(px, py, 5 * B2.dpr, 0, 7); c.fill();
      c.restore();
    }
    if (B2.hintT > 0) { B2.hintT -= 1 / 60; hint.style.opacity = Math.max(0, Math.min(1, B2.hintT)); }
    // بطاقة الجندي المختار
    if (B2.sel) { const u = B2.sel; selc.style.display = 'block'; selc.innerHTML = `<b>${B2U[u.k].name}</b><span>${Math.ceil(u.n * (u.hp / u.maxhp))} جندي · ${Math.round(u.hp / u.maxhp * 100)}%</span>`; } else selc.style.display = 'none';
  }

  // ---------- الحلقة ----------
  function loop(ts) {
    if (!B2 || B2.over) return;
    let dt = Math.min(0.05, (ts - (B2.last || ts)) / 1000); if (!(dt > 0)) dt = 1 / 60; B2.last = ts;
    if (!window.__paused) { step(dt); draw(); }
    B2.raf = requestAnimationFrame(loop);
  }
  B2.raf = requestAnimationFrame(loop);

  // ---------- اللمس ----------
  function pick(px, py) {
    let best = null, bd = 1e9;
    for (const u of all()) { if (u.hp <= 0) continue; const d = Math.hypot(f2x(u.x) - px, f2y(u.y) - py); if (d < 46 * B2.dpr && d < bd) { bd = d; best = u; } }
    return best;
  }
  // ---------- التصويب: اضغط ومسك، الدائرة بتضيق، سيب في اللحظة الصح ----------
  function aimStart(px, py, k) { B2.aim = { px, py, k, r: 70 * B2.dpr, t: 0, hold: true }; }
  cv.addEventListener('pointerdown', e => {
    if (B2.over) return;
    const px = e.clientX * B2.dpr, py = e.clientY * B2.dpr;
    if (B2.pend) { aimStart(px, py, B2.pend); return; }
    const u = pick(px, py); const fx = x2f(px), fy = y2f(py);
    if (u && u.side === 0) { B2.sel = u; window.sfx && sfx('click'); }
    else if (u && u.side === 1) { if (B2.sel) { orderAttack(B2.sel, u); B2.fx.push({ t: 0, life: 0.6, x: u.x, y: u.y, ring: 5, col: '#ff6a52' }); window.sfx && sfx('click'); } else toast2('اختار جندي من جيشك الأول'); }
    else if (B2.sel) { orderMove(B2.sel, fx, fy); B2.fx.push({ t: 0, life: 0.5, x: fx, y: fy, ring: 4, col: '#9ccfff' }); }
  });
  cv.addEventListener('pointermove', e => { if (B2.aim) { B2.aim.px = e.clientX * B2.dpr; B2.aim.py = e.clientY * B2.dpr; } });
  const aimEnd = (e) => {
    if (!B2.aim) return; const a = B2.aim; B2.aim = null;
    const acc = Math.max(0.35, Math.min(1, 1 - (a.r - 8 * B2.dpr) / (62 * B2.dpr)));
    const fx = x2f(a.px), fy = y2f(a.py); const u = pick(a.px, a.py);
    btns.querySelectorAll('.ab').forEach(b => b.classList.remove('arm')); B2.pend = null;
    if (a.k === 'fire') { if (B2.cd.fire > 0) return; fireAt(fx, fy, acc); }
    else if (a.k === 'heal') { if (B2.cd.heal > 0) return; if (u && u.side === 0) healUnit(u, acc); else { toast2('اضغط على جندي من جيشك'); return; } }
    else if (a.k === 'smash') { if (B2.cd.smash > 0) return; if (u && u.side === 1) smash(u, acc); else { toast2('اضغط على عدو'); return; } }
    const label = acc > 0.92 ? 'إصابة مثالية!' : acc > 0.7 ? 'إصابة قوية' : acc > 0.5 ? 'إصابة عادية' : 'ضعيفة';
    B2.fx.push({ t: 0, life: 1.0, x: fx, y: fy, text: label + ' ×' + acc.toFixed(1), col: acc > 0.9 ? '#ffe27a' : acc > 0.6 ? '#8ee08e' : '#ff9a80', vy: -26, big: 1 });
    window.sfx && sfx(acc > 0.9 ? 'win' : 'clash');
  };
  cv.addEventListener('pointerup', aimEnd);
  cv.addEventListener('pointercancel', aimEnd);
  btns.addEventListener('click', e => {
    const b = e.target.closest('.ab'); if (!b) return;
    const id = b.dataset.a || 'ret';
    if (id === 'ret') { retreat(B2.sel); return; }
    if (B2.cd[id] > 0) return toast2('لسه مش جاهزة');
    if (id === 'rally') { rally(); return; }
    B2.pend = id; btns.querySelectorAll('.ab').forEach(x => x.classList.remove('arm')); b.classList.add('arm');
    toast2(B2A.find(a => a.id === id).tip);
  });
  root.querySelector('#b2x').onclick = () => { toast2('المعركة شغالة، كملها للنهاية'); };

  function end(win) {
    if (B2.over) return; B2.over = true; cancelAnimationFrame(B2.raf); try { draw(); } catch (e) { }
    const out = {}; for (const u of st.P) { const d = B2U[u.k]; if (u.k === 'hero') continue; out[u.k] = (out[u.k] || 0) + (u.hp > 0 ? Math.max(1, Math.round(u.n * (u.hp / u.maxhp))) : 0); }
    window.sfx && sfx(win ? 'win' : 'lose'); window.musicMode && musicMode('calm');
    const banner = b2mk(`<div id="b2end"><div class="in"><div class="t">${win ? 'نصر!' : 'انهزام'}</div><div class="s">${win ? 'كسرت خط العدو' : 'جيشك انكسر، جرّب تاني'}</div><button class="mb2" id="b2go">تمام</button></div></div>`);
    root.appendChild(banner);
    if (new URLSearchParams(location.search).get('b2auto') === '1') setTimeout(() => { const g = banner.querySelector('#b2go'); if (g) g.click(); }, 250);
    banner.querySelector('#b2go').onclick = () => {
      root.remove(); const cb = B2.onEnd; const inf = { t: Math.round(B2.t) }; B2 = null; cb(win, out, inf);
    };
  }
  B2.end = end;
  const adv = +(new URLSearchParams(location.search).get('b2adv') || 0);
  if (adv) { for (let i = 0; i < adv * 60 && B2 && !B2.over; i++) { step(1 / 60); } draw(); }
  return B2;
}

// ---------- اختبار توازن بدون رسم ----------
function b2test(pArmy, eArmy, heroLvl, mode) {
  const o = { r: { name: 'test' }, playerArmy: pArmy, enemyArmy: eArmy, heroLvl: heroLvl, auto: 1, onEnd: null };
  const st = b2build(o.r, pArmy, eArmy, heroLvl);
  // نسخة مصغرة من المحاكاة بدون DOM
  let t = 0, boost = 0, cd = { fire: 0, heal: 0, smash: 0, rally: 0 }; const fx = [];
  const all = () => st.P.concat(st.E), alive = (a) => a.filter(u => u.hp > 0);
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const ratio = (u) => Math.max(0.15, u.hp / u.maxhp);
  const hurt = (tg, dmg) => { tg.hp -= dmg; };
  const near = (u) => { const pool = (u.side === 0 ? st.E : st.P).filter(e => e.hp > 0); let b = null, bd = 1e9; for (const e of pool) { let d = dist(u, e); if (u.k === 'cav' && (e.k === 'arc' || e.k === 'sie')) d *= 0.55; if (d < bd) { bd = d; b = e; } } return b; };
  const atk = (u, tg) => { const d = B2U[u.k]; let dmg = d.dps * u.n * ratio(u) * d.hit; if (u.side === 1) dmg *= 1 + Math.min(0.9, t * 0.022); if (u.side === 0 && boost > 0) dmg *= 1.3; if (d.splash) { for (const e of (u.side === 0 ? st.E : st.P)) if (e.hp > 0 && dist(e, tg) < d.splash) hurt(e, dmg * 0.55); } else hurt(tg, dmg); u.cd = d.hit; };
  let win = null;
  for (let i = 0; i < 60 * 120; i++) {
    const dt = 1 / 60; t += dt; if (boost > 0) boost -= dt;
    if (mode === 'smart') {
      for (const k in cd) if (cd[k] > 0) cd[k] -= dt;
      if (cd.fire <= 0) { const es = alive(st.E); if (es.length >= 2) { let best = es[0], bc = -1; for (const e of es) { let cnt = 0; for (const o2 of es) if (dist(o2, e) < 13) cnt++; if (cnt > bc) { bc = cnt; best = e; } } for (const e of es) if (dist(e, best) < 13) hurt(e, 95); cd.fire = 11; } }
      if (cd.heal <= 0) { const ps = alive(st.P); if (ps.length) { const w = ps.sort((a, b) => (a.hp / a.maxhp) - (b.hp / b.maxhp))[0]; w.hp = Math.min(w.maxhp, w.hp + w.maxhp * 0.42); cd.heal = 13; } }
      if (cd.smash <= 0) { const es = alive(st.E); if (es.length) { hurt(es.sort((a, b) => a.hp - b.hp)[0], 165); cd.smash = 16; } }
      if (cd.rally <= 0) { boost = 8; cd.rally = 14; }
      // تركيز النار على أضعف عدو
      const es = alive(st.E); if (es.length) { const tgt = es.sort((a, b) => a.hp - b.hp)[0]; for (const u of alive(st.P)) u.tgt = tgt; }
    }
    for (const u of all()) {
      if (u.hp <= 0) continue; if (u.cd > 0) u.cd -= dt; const d = B2U[u.k];
      if (u.tgt && u.tgt.hp <= 0) u.tgt = null;
      if (!u.tgt) { const e = near(u); if (e && (u.side === 1 || dist(u, e) <= B2U[u.k].rng + 1)) u.tgt = e; }
      if (u.tgt) { const dd = dist(u, u.tgt); if (dd > d.rng) { const k2 = d.spd * dt / Math.max(0.001, dd); u.x += (u.tgt.x - u.x) * k2; u.y += (u.tgt.y - u.y) * k2; } else if (u.cd <= 0) atk(u, u.tgt); }
    }
    if (st.E.every(u => u.hp <= 0)) { win = true; break; }
    if (st.P.every(u => u.hp <= 0)) { win = false; break; }
  }
  const ph = alive(st.P).reduce((s, u) => s + u.hp / u.maxhp, 0), eh = alive(st.E).reduce((s, u) => s + u.hp / u.maxhp, 0);
  return { win: win === true, done: win !== null, t: Math.round(t), ph: ph.toFixed(1), eh: eh.toFixed(1) };
}

// اختبار سريع (تطوير فقط)
if (new URLSearchParams(location.search).get('b2') === '1') setTimeout(() => {
  const I = (n) => ({ inf: n, arc: 0, cav: 0, sie: 0 });
  const M = (a, b, c, d) => ({ inf: a, arc: b, cav: c, sie: d });
  const r1 = b2test(M(5, 0, 0, 0), M(3, 0, 0, 0), 1, 'none');
  const r2 = b2test(M(5, 0, 0, 0), M(3, 0, 0, 0), 1, 'smart');
  const r3 = b2test(M(9, 4, 0, 0), M(6, 4, 1, 0), 2, 'none');
  const r4 = b2test(M(9, 4, 0, 0), M(6, 4, 1, 0), 2, 'smart');
  document.title = 'B2 1none ' + JSON.stringify(r1) + ' 1smart ' + JSON.stringify(r2) + ' 3none ' + JSON.stringify(r3) + ' 3smart ' + JSON.stringify(r4);
}, 700);

// لقطة تصويب (تطوير فقط)
if (new URLSearchParams(location.search).get('b2aim') === '1') setTimeout(() => {
  if (window.B2 || typeof B2 !== 'undefined') { try { B2.pend = 'fire'; B2.aim = { px: B2.W * 0.63, py: B2.H * 0.40, r: 26, t: 0, k: 'fire' }; B2.cd.fire = 6; } catch (e) { } }
}, 1500);
if (new URLSearchParams(location.search).get('b2dbg') === '1') setInterval(() => { try { if (typeof B2 !== 'undefined' && B2) document.title = 'T ' + B2.t.toFixed(1) + ' e0x ' + (B2.st.E[0] ? B2.st.E[0].x.toFixed(1) + ' tgt ' + (B2.st.E[0].tgt ? 'y' : 'n') : '-') + ' raf ' + B2.raf; } catch (e) { } }, 400);
