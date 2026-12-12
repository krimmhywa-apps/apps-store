'use strict';
// ===== v5: مشهد الاستكشاف (زياد بيمشي ويقابل أحداث) =====
// زياد: شخصية مرسومة بطبقات مع دورة مشي
function drawZiyad(c, x, y, s, face, ph) {
  ph = ph || 0;
  const f = face < 0 ? -1 : 1;
  c.save(); c.translate(x, y); c.scale(f, 1);
  const H = 46 * s, W = 11 * s;
  const hemY = -H * 0.22, hipY = -H * 0.50, shY = -H * 0.76, headY = -H * 0.865;
  const sw = Math.sin(ph), sw2 = Math.sin(ph + Math.PI);
  const rim = '#ffcf8a';

  // ظل
  c.save(); c.fillStyle = 'rgba(24,12,0,.36)';
  c.beginPath(); c.ellipse(0, 1.4 * s, W * 0.95, 3.6 * s, 0, 0, 7); c.fill(); c.restore();

  // أرجل (خلفية)
  function leg(dx, swing, col, boot) {
    const x0 = dx, x1 = dx + swing * W * 0.55, y1 = -H * 0.015;
    c.strokeStyle = col; c.lineWidth = 4.6 * s; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x0, hipY + 2 * s);
    c.quadraticCurveTo(x0 + swing * W * 0.35, (hipY + y1) / 2, x1, y1); c.stroke();
    c.fillStyle = boot; c.beginPath(); c.ellipse(x1 + 2.2 * s, y1 + 1 * s, 3.8 * s, 1.9 * s, 0, 0, 7); c.fill();
  }
  leg(-W * 0.16, sw2, '#332842', '#241a1c');

  // عباية
  let g = c.createLinearGradient(-W * 0.9, -H, W * 1.0, 0);
  g.addColorStop(0, '#544465'); g.addColorStop(.40, '#3c3049'); g.addColorStop(1, '#221b2c');
  c.beginPath();
  c.moveTo(-W * 0.30, shY + 3 * s);
  c.quadraticCurveTo(-W * 0.62, hipY, -W * 0.70 + sw * 1.4 * s, hemY);
  for (let i = 0; i <= 6; i++) {
    const t = i / 6, px = (-W * 0.70 + sw * 1.4 * s) + t * (W * 1.36), py = hemY + Math.sin(t * 5.4 + ph * 1.1) * 2.2 * s;
    c.lineTo(px, py);
  }
  c.quadraticCurveTo(W * 0.66, hipY, W * 0.30, shY + 3 * s);
  c.closePath(); c.fillStyle = g; c.fill();
  // ثنيات
  c.save(); c.globalAlpha = .26; c.strokeStyle = '#15101f'; c.lineWidth = 1.3 * s;
  for (const dx of [-0.30, 0.0, 0.28]) {
    c.beginPath(); c.moveTo(W * dx * 0.9, shY + 8 * s);
    c.quadraticCurveTo(W * dx + sw * 1.1 * s, hipY + 6 * s, W * dx * 1.5 + sw * 1.2 * s, hemY - 1 * s); c.stroke();
  }
  c.restore();

  // حزام
  c.fillStyle = '#6b4523';
  c.beginPath(); c.moveTo(-W * 0.36, hipY - 1 * s); c.lineTo(W * 0.38, hipY - 2.2 * s); c.lineTo(W * 0.40, hipY + 2.2 * s); c.lineTo(-W * 0.34, hipY + 3.4 * s); c.closePath(); c.fill();
  c.fillStyle = '#d8ae52'; c.beginPath(); c.ellipse(W * 0.05, hipY + 0.6 * s, 2.4 * s, 2 * s, 0, 0, 7); c.fill();

  // رجل أمامية
  leg(W * 0.10, sw, '#3d3050', '#2a1e20');

  // صدر
  c.fillStyle = '#6d4a26';
  c.beginPath(); c.moveTo(-W * 0.26, shY + 2 * s); c.lineTo(W * 0.26, shY + 1 * s); c.lineTo(W * 0.20, hipY - 2 * s); c.lineTo(-W * 0.22, hipY - 1 * s); c.closePath(); c.fill();
  c.fillStyle = '#4d321a';
  c.beginPath(); c.moveTo(-W * 0.10, shY + 3 * s); c.lineTo(W * 0.10, shY + 2 * s); c.lineTo(W * 0.07, hipY - 2 * s); c.lineTo(-W * 0.08, hipY - 1.5 * s); c.closePath(); c.fill();
  c.fillStyle = '#e0b552';
  for (const t of [0.3, 0.55, 0.8]) { c.beginPath(); c.arc(0, shY + (hipY - shY) * t, 1.1 * s, 0, 7); c.fill(); }

  // درع كتف
  for (let i = 0; i < 3; i++) {
    c.beginPath(); c.ellipse(W * 0.22 - i * 0.5 * s, shY + 2 * s + i * 2.4 * s, W * 0.30 - i * 1.1 * s, 3.2 * s, -0.1, Math.PI * 0.9, Math.PI * 2.1);
    c.fillStyle = i === 0 ? '#7a5330' : i === 1 ? '#63421f' : '#4a3016'; c.fill();
    c.strokeStyle = 'rgba(255,214,150,.4)'; c.lineWidth = 1.1 * s; c.stroke();
  }

  // الذراع الخلفية + السيف
  const handX = W * 0.78, handY = hipY - 9 * s;
  c.strokeStyle = '#3f3352'; c.lineWidth = 4 * s; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-W * 0.16, shY + 5 * s); c.quadraticCurveTo(-W * 0.05, hipY - 8 * s, handX, handY); c.stroke();
  c.fillStyle = '#c8996a'; c.beginPath(); c.arc(handX, handY, 2 * s, 0, 7); c.fill();

  c.save();
  c.translate(handX, handY); c.rotate(-0.42 + Math.sin(ph) * 0.05);
  c.fillStyle = '#5a3a1c'; c.fillRect(-1.5 * s, -1.5 * s, 3 * s, 5.2 * s);
  c.fillStyle = '#d8ae52'; c.fillRect(-4 * s, -2.6 * s, 8 * s, 1.8 * s);
  const bl = c.createLinearGradient(0, -2 * s, 0, -26 * s);
  bl.addColorStop(0, '#8f9ba6'); bl.addColorStop(.45, '#eaf2f8'); bl.addColorStop(1, '#c2ced8');
  c.fillStyle = bl; c.beginPath(); c.moveTo(-1.9 * s, -2 * s); c.lineTo(1.9 * s, -2 * s); c.lineTo(0.8 * s, -26 * s); c.lineTo(-0.8 * s, -26 * s); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = .9 * s; c.beginPath(); c.moveTo(1 * s, -3 * s); c.lineTo(0.5 * s, -25 * s); c.stroke();
  c.restore();

  // رقبة ورأس
  c.fillStyle = '#b3865a'; c.fillRect(-W * 0.09, shY - 6 * s, W * 0.19, 7 * s);
  c.fillStyle = '#c8996a'; c.beginPath(); c.ellipse(W * 0.03, headY, W * 0.30, H * 0.095, -0.05, 0, 7); c.fill();
  c.fillStyle = 'rgba(150,104,64,.35)'; c.beginPath(); c.ellipse(-W * 0.10, headY + H * 0.01, W * 0.14, H * 0.085, -0.05, 0, 7); c.fill();
  // لحية
  c.fillStyle = '#a87a50'; c.beginPath(); c.ellipse(W * 0.10, headY + H * 0.052, W * 0.19, H * 0.055, 0, 0, 7); c.fill();
  // عين وحاجب وأنف
  c.fillStyle = '#2a1a12'; c.beginPath(); c.ellipse(W * 0.13, headY - H * 0.010, 1.3 * s, 1.5 * s, 0, 0, 7); c.fill();
  c.strokeStyle = '#3a2418'; c.lineWidth = 1.3 * s; c.beginPath(); c.moveTo(W * 0.03, headY - H * 0.040); c.lineTo(W * 0.19, headY - H * 0.036); c.stroke();
  c.fillStyle = '#b98a5e'; c.beginPath(); c.moveTo(W * 0.24, headY - H * 0.028); c.lineTo(W * 0.33, headY + H * 0.010); c.lineTo(W * 0.23, headY + H * 0.020); c.closePath(); c.fill();
  // خوذة قماش
  c.fillStyle = '#5a4a63'; c.beginPath(); c.ellipse(W * 0.02, headY - H * 0.030, W * 0.31, H * 0.070, -0.05, Math.PI, Math.PI * 2); c.fill();
  c.fillStyle = '#6d5b78'; c.beginPath(); c.ellipse(0, headY - H * 0.045, W * 0.24, H * 0.050, -0.05, Math.PI, Math.PI * 2); c.fill();
  c.fillStyle = '#8a7a96'; c.beginPath(); c.ellipse(W * 0.06, headY - H * 0.062, W * 0.15, H * 0.026, -0.05, Math.PI, Math.PI * 2); c.fill();
  // طرف الخوذة بيموج ورا
  c.strokeStyle = '#5a4a63'; c.lineWidth = 3 * s; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-W * 0.22, headY - H * 0.03);
  c.quadraticCurveTo(-W * 0.55, headY + H * 0.03 + sw * 2 * s, -W * 0.72 - Math.abs(sw) * 1.5 * s, headY + H * 0.13 + sw * 2.5 * s); c.stroke();

  // الذراع الأمامية بتتحرك
  c.strokeStyle = '#4a3d5c'; c.lineWidth = 4.2 * s;
  c.beginPath(); c.moveTo(W * 0.20, shY + 5 * s);
  c.quadraticCurveTo(W * 0.40 + sw * 2 * s, hipY - 6 * s, W * 0.28 + sw * 3 * s, hipY + 7 * s); c.stroke();
  c.fillStyle = '#c8996a'; c.beginPath(); c.arc(W * 0.28 + sw * 3 * s, hipY + 7 * s, 1.9 * s, 0, 7); c.fill();

  // إضاءة الشمس
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .32;
  c.strokeStyle = rim; c.lineWidth = 1.7 * s;
  c.beginPath(); c.moveTo(W * 0.28, shY + 4 * s); c.quadraticCurveTo(W * 0.62, hipY, W * 0.60, hemY - 2 * s); c.stroke();
  c.beginPath(); c.moveTo(W * 0.16, headY - H * 0.055); c.quadraticCurveTo(W * 0.30, headY - H * 0.015, W * 0.26, headY + H * 0.03); c.stroke();
  c.restore();
  // خط خارجي
  c.strokeStyle = 'rgba(28,16,8,.42)'; c.lineWidth = 1.1 * s;
  c.beginPath(); c.moveTo(-W * 0.30, shY + 3 * s); c.quadraticCurveTo(-W * 0.62, hipY, -W * 0.70 + sw * 1.4 * s, hemY); c.stroke();
  c.restore();
}
function startWalk(o) {
  // o: {r, onDone}
  const root = document.createElement('div');
  root.id = 'walk';
  root.innerHTML = `<canvas id="wcv"></canvas>
    <div id="wt"><div id="wnm"></div><div id="wbar"><i id="wfill"></i></div></div>
    <div id="whint">دوس في أي مكان على الأرض وزياد هيمشي ناحيته</div>
    <button id="wskip">تخطي الرحلة</button>`;
  document.body.appendChild(root);
  const cv = root.querySelector('#wcv'), c = cv.getContext('2d');
  const hint = root.querySelector('#whint'), fill = root.querySelector('#wfill');
  root.querySelector('#wnm').textContent = o.r.name;
  let W = 0, H = 0, dpr = 1;
  const LEN = 100; // طول الطريق بوحدات
  const HX = { x: 6, y: 52, tx: 6, spd: 9, face: 1, bob: 0 };
  const stops = [{ at: 34, k: 'ambush' }, { at: 62, k: 'chest' }, { at: 86, k: 'well' }];
  let done = 0, modal = null, t = 0, result = null, ended = false;
  const bg = new Image(); bg.src = 'art/battle.jpg'; let bgOk = false; bg.onload = () => bgOk = true;
  const heroImg = new Image(); heroImg.src = 'art/ziyad_walk.webp'; let heroOk = false; heroImg.onload = () => heroOk = true;

  function resize() { dpr = Math.min(window.devicePixelRatio || 1, 1.5); W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; }
  resize(); addEventListener('resize', resize);

  const camX = () => Math.max(0, Math.min(LEN, HX.x) - 18);
  function toWorld(px) { return (px / W) * 46 + camX(); }

  function modalCard(k) {
    modal = k;
    const box = document.createElement('div');
    box.id = 'wcard';
    const cards = {
      ambush: { t: 'كمين!', s: 'لصوص طالعين من ورا الصخور وحوالين زياد.', b: [['اهجم', 'fight'], ['تفادى وانسل', 'sneak']] },
      chest: { t: 'صندوق مدفون', s: 'الصندوق باين نصه في الرمل تحت نخلة.', b: [['افتحه', 'open'], ['سيبه', 'leave']] },
      well: { t: 'بئر قديم', s: 'ميّة صافية. ممكن تسقي الجنود وتريّحهم.', b: [['اشرب وارتح', 'drink'], ['كمل', 'leave']] }
    };
    const d = cards[k];
    box.innerHTML = `<div class="in"><div class="t">${d.t}</div><div class="s">${d.s}</div><div class="b">${d.b.map((x, i) => `<button class="mb2${i ? ' g' : ''}" data-a="${x[1]}">${x[0]}</button>`).join('')}</div></div>`;
    root.appendChild(box);
    box.querySelectorAll('button').forEach(b => b.onclick = () => { resolve(k, b.dataset.a); box.remove(); modal = null; });
    window.sfx && sfx('alarm');
  }

  function resolve(k, a) {
    const out = [];
    if (k === 'ambush') {
      if (a === 'fight') {
        const n = 1 + Math.floor(Math.random() * 2);
        for (const u of UK) { const lost = Math.min(S.army[u] || 0, u === 'inf' ? n : 0); if (lost) { S.army[u] -= lost; out.push('خسرت ' + lost + ' مشاة'); } }
        const g = 40 + Math.round(Math.random() * 40); S.res.gold += g; out.push('+' + g + ' ذهب من اللصوص');
        window.sfx && sfx('win');
      } else {
        const g = 15; S.res.gold += g; out.push('انسحبت بهدوء، +' + g + ' ذهب من الأرض');
        window.sfx && sfx('click');
      }
    } else if (k === 'chest') {
      if (a === 'open') { const g = 60 + Math.round(Math.random() * 90); S.res.gold += g; S.res.wood += 40; out.push('+' + g + ' ذهب و +40 خشب'); window.sfx && sfx('coin'); }
      else out.push('سيبت الصندوق');
    } else if (k === 'well') {
      if (a === 'drink') { S.army.inf = (S.army.inf || 0) + 1; out.push('+1 مشاة (متطوع من أهل الواحة)'); window.sfx && sfx('done'); }
      else out.push('كملت الطريق');
    }
    try { save(); } catch (e) { }
    result = { t: 0, lines: out };
    done++;
    hint.textContent = 'كمل الطريق';
    hint.style.opacity = 1;
  }

  cv.addEventListener('pointerdown', e => {
    if (modal || ended) return;
    const wx = toWorld(e.clientX * dpr);
    HX.tx = Math.max(2, Math.min(LEN - 2, wx)); HX.face = HX.tx > HX.x ? 1 : -1;
    hint.style.opacity = 0;
  });

  function finish() {
    if (ended) return; ended = true;
    const b = document.createElement('div'); b.id = 'wgo';
    b.innerHTML = `<button class="mb2" id="wstart">ابدأ المعركة</button>`;
    root.appendChild(b);
    b.querySelector('#wstart').onclick = () => {
      window.sfx && sfx('click'); root.remove();
      try { window.removeEventListener('resize', resize); } catch (e) { }
      o.onDone && o.onDone();
    };
  }

  function step(dt) {
    t += dt;
    if (modal || ended) return;
    const d = HX.tx - HX.x;
    if (Math.abs(d) > 0.15) { const s = Math.sign(d) * Math.min(Math.abs(d), HX.spd * dt); HX.x += s; HX.face = Math.sign(d); HX.bob += dt * 9; }
    fill.style.width = Math.min(100, HX.x / LEN * 100) + '%';
    for (const st of stops) if (!st.hit && HX.x >= st.at) { st.hit = 1; modalCard(st.k); return; }
    if (HX.x >= LEN - 4 && done >= stops.length) finish();
    if (done >= stops.length && HX.x < LEN - 4 && !root.querySelector('#wgo')) hint.style.opacity = 1;
  }

  function draw() {
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (bgOk) { const iw = bg.width, ih = bg.height, sc = Math.max(W / iw, H / ih) * 1.15; c.drawImage(bg, 0, 0, iw, ih, (W - iw * sc) * (camX() / LEN) * 0.35, (H - ih * sc) * 0.4, iw * sc, ih * sc); }
    else { c.fillStyle = '#d9a267'; c.fillRect(0, 0, W, H); }
    // أرض برمل متموّج
    const gy = H * 0.58;
    let gg = c.createLinearGradient(0, gy - 90 * dpr, 0, gy + 150 * dpr);
    gg.addColorStop(0, 'rgba(210,162,104,0)'); gg.addColorStop(.45, 'rgba(206,158,100,.85)'); gg.addColorStop(1, 'rgba(196,148,92,1)');
    c.fillStyle = gg; c.fillRect(0, gy - 90 * dpr, W, 240 * dpr);
    let g2 = c.createLinearGradient(0, gy + 150 * dpr, 0, H);
    g2.addColorStop(0, 'rgba(196,148,92,1)'); g2.addColorStop(1, 'rgba(120,80,42,1)');
    c.fillStyle = g2; c.fillRect(0, gy + 150 * dpr, W, H - gy - 150 * dpr);
    // حافة كثيب تخفي الحد بين الصورة والأرض
    c.beginPath(); c.moveTo(0, gy - 26 * dpr);
    for (let x = 0; x <= W; x += 16) c.lineTo(x, gy - 40 * dpr - Math.sin((x / W) * 4.2 + 1.2) * 30 * dpr - Math.sin((x / W) * 11) * 9 * dpr);
    c.lineTo(W, gy + 120 * dpr); c.lineTo(0, gy + 120 * dpr); c.closePath();
    c.fillStyle = 'rgba(206,158,100,.96)'; c.fill();
    // كثبان
    for (let i = 0; i < 3; i++) {
      const dy = gy + (H - gy) * (0.12 + i * 0.3), amp = (10 + i * 7) * dpr;
      c.beginPath(); c.moveTo(0, dy);
      for (let x = 0; x <= W; x += 24) c.lineTo(x, dy - Math.sin((x / W) * 6.2 + i * 1.7 + camX() * 0.04) * amp);
      c.lineTo(W, H); c.lineTo(0, H); c.closePath();
      c.fillStyle = i === 0 ? 'rgba(222,178,120,.55)' : i === 1 ? 'rgba(186,136,82,.5)' : 'rgba(150,102,56,.45)';
      c.fill();
    }
    // حجارة وعشب جاف
    const rnd = (n) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
    for (let i = 0; i < 46; i++) {
      const wx = (i * 2.6 + rnd(i) * 2) % 100;
      const px = (wx - camX()) / 46 * W;
      if (px < -40 || px > W + 40) continue;
      const dep = 0.18 + rnd(i + 9) * 0.78;
      const py = gy + (H - gy) * dep;
      const sc = (0.5 + dep) * dpr;
      if (rnd(i + 3) > 0.55) {
        c.save(); c.fillStyle = 'rgba(96,84,52,.75)';
        for (let b = 0; b < 3; b++) { c.beginPath(); c.moveTo(px + (b - 1) * 3 * sc, py); c.quadraticCurveTo(px + (b - 1) * 5 * sc, py - 9 * sc, px + (b - 1) * 9 * sc, py - 13 * sc); c.lineWidth = 1.6 * sc; c.strokeStyle = 'rgba(96,84,52,.75)'; c.stroke(); }
        c.restore();
      } else {
        c.save(); c.fillStyle = 'rgba(92,64,38,.6)'; c.beginPath(); c.ellipse(px, py, 6 * sc, 3.6 * sc, 0, 0, 7); c.fill();
        c.fillStyle = 'rgba(240,214,168,.35)'; c.beginPath(); c.ellipse(px - 1.5 * sc, py - 1.2 * sc, 3.4 * sc, 1.6 * sc, 0, 0, 7); c.fill(); c.restore();
      }
    }
    // آثار أقدام على الطريق
    for (let i = 0; i < 60; i++) {
      const wx = i * 3.4 + 1.2, px = (wx - camX()) / 46 * W;
      if (px < -20 || px > W + 20) continue;
      const side = i % 2 ? 1 : -1;
      c.save(); c.fillStyle = 'rgba(112,74,38,.32)';
      c.beginPath(); c.ellipse(px, gy + (H - gy) * 0.42 + side * 4 * dpr, 3.4 * dpr, 2.1 * dpr, 0.25 * side, 0, 7); c.fill();
      c.restore();
    }
    // ظل قدامي تحت
    const fg = c.createLinearGradient(0, H * 0.72, 0, H);
    fg.addColorStop(0, 'rgba(70,44,20,0)'); fg.addColorStop(1, 'rgba(60,36,14,.55)');
    c.fillStyle = fg; c.fillRect(0, H * 0.72, W, H * 0.28);
    // الطريق
    const ry = gy + (H - gy) * 0.42;
    c.save(); c.strokeStyle = 'rgba(255,238,196,.22)'; c.lineWidth = 22 * dpr; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-10, ry + 2 * dpr); c.lineTo(W + 10, ry + 2 * dpr); c.stroke(); c.restore();
    c.strokeStyle = 'rgba(255,240,200,.45)'; c.lineWidth = 5 * dpr; c.setLineDash([20 * dpr, 16 * dpr]);
    c.beginPath(); c.moveTo(0, ry); c.lineTo(W, ry); c.stroke(); c.setLineDash([]);
    // معالم على الطريق
    for (const st of stops) {
      const px = (st.at - camX()) / 46 * W;
      if (px < -60 || px > W + 60) continue;
      c.save(); c.globalAlpha = st.hit ? 0.3 : 1;
      const bs = 1.6 * dpr;
      c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(px, ry + 6 * bs, 15 * bs, 5 * bs, 0, 0, 7); c.fill();
      if (st.k === 'chest') {
        c.fillStyle = '#8a5a2a'; c.fillRect(px - 11 * bs, ry - 10 * bs, 22 * bs, 12 * bs);
        c.fillStyle = '#c9a24a'; c.fillRect(px - 11 * bs, ry - 10 * bs, 22 * bs, 4 * bs);
        c.fillStyle = '#f0d489'; c.fillRect(px - 2 * bs, ry - 6 * bs, 4 * bs, 6 * bs);
      } else if (st.k === 'well') {
        c.fillStyle = '#7d7a72'; c.beginPath(); c.ellipse(px, ry - 2 * bs, 13 * bs, 7 * bs, 0, 0, 7); c.fill();
        c.fillStyle = '#2a3a44'; c.beginPath(); c.ellipse(px, ry - 2 * bs, 8 * bs, 4 * bs, 0, 0, 7); c.fill();
        c.fillStyle = '#6b5a3a'; c.fillRect(px - 12 * bs, ry - 16 * bs, 3 * bs, 14 * bs); c.fillRect(px + 9 * bs, ry - 16 * bs, 3 * bs, 14 * bs);
      } else {
        c.fillStyle = '#6d4526'; c.beginPath(); c.moveTo(px - 13 * bs, ry + 4 * bs); c.lineTo(px - 4 * bs, ry - 16 * bs); c.lineTo(px + 6 * bs, ry + 4 * bs); c.closePath(); c.fill();
        c.fillStyle = '#4a2d17'; c.beginPath(); c.moveTo(px + 2 * bs, ry + 4 * bs); c.lineTo(px + 11 * bs, ry - 9 * bs); c.lineTo(px + 17 * bs, ry + 4 * bs); c.closePath(); c.fill();
      }
      c.fillStyle = 'rgba(255,226,122,.95)'; c.font = '700 ' + (12 * dpr) + 'px Cairo,Tahoma'; c.textAlign = 'center';
      c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 6 * dpr;
      c.fillText(st.k === 'chest' ? 'صندوق' : st.k === 'well' ? 'بئر' : 'خطر', px, ry - 26 * bs);
      c.restore();
    }
    // زياد
    const hx = (HX.x - camX()) / 46 * W, hy = ry + Math.sin(HX.bob) * 2 * dpr;
    c.save(); c.fillStyle = 'rgba(20,10,0,.35)'; c.beginPath(); c.ellipse(hx, hy + 3 * dpr, 26 * dpr, 8 * dpr, 0, 0, 7); c.fill(); c.restore();
    if (heroOk) {
      const cellW = heroImg.width / 6, cellH = heroImg.height;
      const fr = Math.floor(HX.x * 1.15) % 6;
      const bh = 176 * dpr, bw = bh * cellW / cellH;
      c.save(); c.translate(hx, hy);
      if (HX.face > 0) c.scale(-1, 1);
      c.drawImage(heroImg, fr * cellW, 0, cellW, cellH, -bw / 2, -bh, bw, bh);
      c.restore();
    } else drawZiyad(c, hx, hy, 3.1 * dpr, HX.face, HX.x * 2.3);
    c.save(); c.fillStyle = '#ffd34a'; c.font = '700 ' + (12 * dpr) + 'px Cairo,Tahoma'; c.textAlign = 'center';
    c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 8 * dpr; c.fillText('زياد', hx, hy - 178 * dpr); c.restore();
    // نتيجة
    if (result) {
      result.t += 1 / 60;
      c.save(); c.globalAlpha = Math.max(0, Math.min(1, 2.5 - result.t)); c.fillStyle = '#ffe27a'; c.font = '800 ' + (14 * dpr) + 'px Cairo,Tahoma'; c.textAlign = 'center';
      result.lines.forEach((l, i) => c.fillText(l, W / 2, H * 0.24 + i * 22 * dpr)); c.restore();
      if (result.t > 2.5) result = null;
    }
  }

  let last = 0;
  function loop(ts) {
    if (ended && !root.isConnected) return;
    let dt = Math.min(0.05, (ts - (last || ts)) / 1000); if (!(dt > 0)) dt = 1 / 60; last = ts;
    if (!window.__paused) { step(dt); draw(); }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  root.querySelector('#wskip').onclick = () => { window.sfx && sfx('click'); finish(); };
  // لقطة اختبار
  const adv = +(new URLSearchParams(location.search).get('wadv') || 0);
  if (adv) { HX.tx = LEN; for (let i = 0; i < adv * 60; i++) { step(1 / 60); if (modal) break; } draw(); }
  return root;
}
