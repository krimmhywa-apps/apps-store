'use strict';
// ===== الصفحة الرئيسية، القائمة، الإعدادات، الصوت (WebAudio بدون ملفات) =====
const SETK = 'hisn1_set';
const SET = Object.assign({ m: 1, mv: 0.5, s: 1, sv: 0.8, ts: 1 }, (() => { try { return JSON.parse(localStorage.getItem(SETK)) || {}; } catch (e) { return {}; } })());
const saveSet = () => { try { localStorage.setItem(SETK, JSON.stringify(SET)); } catch (e) {} };

// ---------- الصوت ----------
const AU = { ctx: null, mg: null, sg: null, started: false, timer: null, step: 0, next: 0, last: 3 };
const HIJAZ = [0, 1, 4, 5, 7, 8, 10]; // د مي♭ فا# صول لا سي♭ دو
const hz = (n) => 146.83 * Math.pow(2, n / 12); // D3 = 146.83
function auInit() {
  if (AU.ctx) return; const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = AU.ctx = new C();
  AU.mg = c.createGain(); AU.sg = c.createGain(); AU.mg.connect(c.destination); AU.sg.connect(c.destination);
  // صدى بسيط للموسيقى
  AU.fx = c.createGain(); const dl = c.createDelay(1); dl.delayTime.value = 0.36; const fb = c.createGain(); fb.gain.value = 0.38; const lp = c.createBiquadFilter(); lp.frequency.value = 1800;
  AU.fx.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(AU.mg);
  applyAudio();
}
function applyAudio() { if (AU.ctx) { AU.mg.gain.value = 0; AU.sg.gain.value = SET.s ? SET.sv : 0; } for (const k of Object.keys(MUS.el)) { const a = MUS.el[k]; a.volume = k === MUS.mode ? musVol() : 0; if (k !== MUS.mode && !a.paused) a.pause(); } }
function noiseBuf() { if (AU.nb) return AU.nb; const c = AU.ctx, b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return AU.nb = b; }
function tone(o) { // {f,t,d,type,v,out,lp,slide}
  const c = AU.ctx, t = o.t || c.currentTime; const os = c.createOscillator(), gn = c.createGain(); os.type = o.type || 'sine'; os.frequency.setValueAtTime(o.f, t); if (o.slide) os.frequency.exponentialRampToValueAtTime(o.slide, t + o.d);
  let n = os; if (o.lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(o.lp, t); f.frequency.exponentialRampToValueAtTime(Math.max(200, o.lp * 0.3), t + o.d); os.connect(f); n = f; }
  n.connect(gn); gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(o.v || 0.3, t + (o.a || 0.01)); gn.gain.exponentialRampToValueAtTime(0.0001, t + o.d); gn.connect(o.out || AU.sg); if (o.fx) gn.connect(AU.fx); os.start(t); os.stop(t + o.d + 0.05);
}
function noise(t, d, f, v, out) { const c = AU.ctx, s = c.createBufferSource(); s.buffer = noiseBuf(); const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 1.2; const g2 = c.createGain(); g2.gain.setValueAtTime(v, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b); b.connect(g2); g2.connect(out || AU.sg); s.start(t); s.stop(t + d + 0.05); }
function sfx(n) {
  if (!SET.s) return; auInit(); if (!AU.ctx || AU.ctx.state !== 'running') return; const c = AU.ctx, t = c.currentTime;
  const arp = (notes, gap, type, v, d, lp) => notes.forEach((m, i) => tone({ f: hz(m), t: t + i * gap, d: d || 0.4, type, v, lp }));
  switch (n) {
    case 'click': tone({ f: 740, d: 0.07, v: 0.18, type: 'triangle' }); break;
    case 'build': for (let i = 0; i < 3; i++) { noise(t + i * 0.13, 0.08, 900, 0.5); tone({ f: 120, slide: 60, t: t + i * 0.13, d: 0.12, v: 0.4 }); } tone({ f: 1318, t: t + 0.42, d: 0.25, v: 0.12, type: 'triangle' }); break;
    case 'coin': tone({ f: 1568, d: 0.1, v: 0.2, type: 'triangle' }); tone({ f: 2093, t: t + 0.07, d: 0.16, v: 0.2, type: 'triangle' }); break;
    case 'done': arp([14, 18, 21, 26], 0.11, 'triangle', 0.3, 0.5); break;
    case 'error': tone({ f: 190, slide: 110, d: 0.18, v: 0.25, type: 'square', lp: 900 }); break;
    case 'alarm': for (let i = 0; i < 4; i++) tone({ f: i % 2 ? 330 : 440, t: t + i * 0.22, d: 0.2, v: 0.22, type: 'sawtooth', lp: 1200 }); break;
    case 'battle': for (let i = 0; i < 4; i++) { tone({ f: 90, slide: 38, t: t + i * 0.28, d: 0.35, v: 0.7 }); noise(t + i * 0.28, 0.12, 300, 0.25); } tone({ f: 146, slide: 220, t: t + 1.1, d: 0.9, v: 0.2, type: 'sawtooth', lp: 700, a: 0.2 }); break;
    case 'clash': noise(t, 0.16, 2600, 0.5); noise(t + 0.03, 0.12, 1600, 0.4); tone({ f: 2400, slide: 900, d: 0.18, v: 0.16, type: 'triangle' }); tone({ f: 3300, slide: 1400, t: t + 0.02, d: 0.14, v: 0.1, type: 'triangle' }); tone({ f: 110, slide: 46, d: 0.18, v: 0.45 }); break;
    case 'win': [[12, 0], [19, 0.18], [24, 0.36], [28, 0.54], [31, 0.8]].forEach(([m, d]) => tone({ f: hz(m), t: t + d, d: d === 0.8 ? 1.4 : 0.5, v: 0.28, type: 'sawtooth', lp: 2200 })); tone({ f: 70, d: 1, v: 0.5, t: t + 0.8 }); break;
    case 'lose': [[7, 0], [3, 0.35], [0, 0.7], [-5, 1.1]].forEach(([m, d]) => tone({ f: hz(m + 12), t: t + d, d: 0.9, v: 0.28, type: 'sawtooth', lp: 900 })); break;
  }
}
// ---------- موسيقى حقيقية (ملفات CC0) ----------
const TRK = { calm: 'audio/desert_loop.mp3', battle: 'audio/caravan.mp3' };
const MUS = { mode: 'calm', el: {}, want: false, fade: null };
function musEl(m) { if (MUS.el[m]) return MUS.el[m]; const a = new Audio(TRK[m]); a.loop = true; a.preload = 'auto'; a.volume = 0; MUS.el[m] = a; return a; }
function musVol() { return SET.m ? 0.42 * SET.mv : 0; }
function musicMode(m) {
  MUS.want = true; m = m === 'battle' ? 'battle' : 'calm'; if (MUS.mode === m && MUS.el[m] && !MUS.el[m].paused) return; MUS.mode = m;
  const on = musEl(m); const v = musVol(); if (v > 0.001) { on.play().catch(() => { }); }
  clearInterval(MUS.fade); let n = 0; MUS.fade = setInterval(() => { n++; for (const k of Object.keys(MUS.el)) { const a = MUS.el[k]; const tgt = k === m ? v : 0; a.volume = Math.max(0, Math.min(1, a.volume + (tgt - a.volume) * 0.25)); if (k !== m && a.volume < 0.01 && !a.paused) a.pause(); } if (n > 24) { clearInterval(MUS.fade); for (const k of Object.keys(MUS.el)) if (k !== m && !MUS.el[k].paused) MUS.el[k].pause(); } }, 80);
}
window.musicMode = musicMode;
document.addEventListener('visibilitychange', () => { const a = MUS.el[MUS.mode]; if (!a) return; if (document.hidden) a.pause(); else if (SET.m && MUS.want) a.play().catch(() => { }); });
// موسيقى توليدية هادئة بمقام حجاز
function musicLoop() {
  const c = AU.ctx; if (!c || !SET.m) return; while (AU.next < c.currentTime + 1.2) {
    const t = AU.next, s = AU.step++; const beat = 0.62;
    if (s % 16 === 0) { for (const m of [-12, -5]) tone({ f: hz(m), t, d: beat * 16 * 0.98, v: 0.12, type: 'sine', a: 1.5, out: AU.mg }); tone({ f: hz(0), t, d: beat * 16, v: 0.04, type: 'triangle', a: 2, out: AU.mg, lp: 600 }); }
    // إيقاع خفيف (دم تك)
    if (s % 4 === 0) { tone({ f: 100, slide: 55, t, d: 0.22, v: 0.5, out: AU.mg }); } if (s % 8 === 3 || s % 8 === 6) { noise(t, 0.05, 3200, 0.1, AU.mg); }
    // لحن
    if (s % 2 === 0 ? Math.random() < 0.8 : Math.random() < 0.3) {
      const dir = Math.random() < 0.5 ? -1 : 1; let i = Math.max(0, Math.min(13, AU.last + dir * (Math.random() < 0.7 ? 1 : 2))); AU.last = i; if (s % 16 === 15) i = 0; const oct = Math.floor(i / 7), deg = HIJAZ[i % 7];
      tone({ f: hz(deg + 12 * oct + 12), t, d: 1.3, v: 0.26, type: 'sawtooth', lp: 2200, a: 0.006, out: AU.mg, fx: 1 }); }
    AU.next += beat / 1; }
}
function musicStart() { try { musicMode(MUS.mode || 'calm'); } catch (e) { } }
function audioUnlock() { auInit(); if (!AU.ctx) return; if (AU.ctx.state !== 'running') AU.ctx.resume(); musicStart(); }
['pointerdown', 'touchend', 'click', 'keydown'].forEach(e => addEventListener(e, audioUnlock, { passive: true }));
document.addEventListener('visibilitychange', () => { if (!AU.ctx) return; if (document.hidden) AU.ctx.suspend(); else if (AU.started || true) AU.ctx.resume(); });
window.sfx = sfx;

// ---------- ربط أصوات اللعبة بدون تعديل المنطق ----------
(function hooks() {
  const t0 = window.toast; window.toast = function (m) { t0(m); if (/وصلت مستوى|أنتجت/.test(m)) sfx('done'); else if (/تحذير|أقوى/.test(m)) sfx('alarm'); else if (/لا يمكن|ما تكفي|مقفول|مشغول|ممتلئ|الحد|تحتاج|ما عندكش/.test(m)) sfx('error'); };
  const sp = window.spend; window.spend = function (c) { sp(c); sfx('build'); };
  const sv = window.save; window.save = function () { if (window.__noSave) return; sv(); };
  const op = window.openPanel; window.openPanel = function (b) { sfx('click'); op(b); };
})();

// ---------- واجهة ----------
const uiCss = document.createElement('style'); uiCss.textContent = `
.ov{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;z-index:20;text-align:center}
#home{justify-content:flex-end;padding:0 0 6vh;background:#0d0906;overflow:hidden;z-index:30}
#home .art{position:absolute;inset:-4%;background:#0d0906 center/cover no-repeat;animation:kba 18s ease-in-out infinite alternate}
@keyframes kba{from{transform:scale(1.02) translate(0,0)}to{transform:scale(1.12) translate(-1.5%,-2%)}}
#home .vg{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 38%,#0000 30%,#0d0906dd 88%),linear-gradient(#0d090655 0%,#0000 28%,#0d0906ee 78%)}
#home .dust{position:absolute;inset:0;overflow:hidden;pointer-events:none}
#home .dust i{position:absolute;width:3px;height:3px;border-radius:50%;background:#ffe7b0;opacity:.5;animation:du 9s linear infinite}
@keyframes du{from{transform:translate(0,0)}to{transform:translate(-40px,-110px)}}
#home .head{position:absolute;top:9vh;left:0;right:0;text-align:center}
#home h1{margin:0;font:700 52px/1.3 'Amiri','Amiri',serif;background:linear-gradient(#fff6c8,#ecc15c 55%,#a5670f);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 #2a1604) drop-shadow(0 8px 22px #000);position:relative}
#home .orn2{margin:2px auto 0;width:200px;height:14px;opacity:.9}
#home .sub{color:#ffe8b8;font:400 17px 'Amiri',serif;margin:4px 0 0;text-shadow:0 2px 8px #000;position:relative;letter-spacing:.5px}
#home svg.bg{position:absolute;left:0;right:0;bottom:0;width:100%;height:44%;pointer-events:none}
#home .st{position:absolute;width:3px;height:3px;border-radius:50%;background:#fff;animation:tw 3s infinite ease-in-out}
@keyframes tw{0%,100%{opacity:.2}50%{opacity:1}}
#home h1{margin:0;font-size:56px;font-weight:900;background:linear-gradient(#fff3b0,#e3a73a 60%,#9a5e12);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 4px 0 #3b1d05) drop-shadow(0 6px 14px #000a);line-height:1.2;position:relative}
#home .sub{color:#ffe8b8;font-size:14px;margin:6px 0 34px;text-shadow:0 2px 6px #000a;position:relative;letter-spacing:1px}
.mbtn{display:block;width:230px;margin:10px auto;padding:14px;border-radius:14px;border:2px solid #ffe2a0;background:linear-gradient(#f0b94a,#b4741b);color:#2a1604;font:800 18px 'Noto Kufi Arabic',Tahoma;box-shadow:0 4px 0 #6b410c,0 8px 18px #0008;position:relative}
.mbtn.g{background:linear-gradient(#5b4a3a,#3b2e22);color:#f6e9c8;border-color:#b98b3e;box-shadow:0 4px 0 #1b1410,0 8px 18px #0008}
.mbtn:active{transform:translateY(3px);box-shadow:0 1px 0 #6b410c}
#home .ver{position:absolute;bottom:10px;font-size:11px;color:#ffe8b8aa}
#mnu,#set{background:#000b}
.dlg{background:linear-gradient(#3b2a1b,#21160e);border:3px solid #d1a24a;border-radius:18px;padding:18px;width:min(88%,340px);box-shadow:0 10px 40px #000}
.dlg h2{margin:0 0 12px;color:#ffd77a;font-size:20px}
.row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:12px 0;font-size:14px;text-align:right}
.row input[type=range]{width:110px;accent-color:#e3a73a}
.sw{width:50px;height:28px;border-radius:14px;background:#5b4a3a;position:relative;border:2px solid #b98b3e;flex:0 0 50px}
.sw::after{content:'';position:absolute;top:2px;right:2px;width:20px;height:20px;border-radius:50%;background:#f6e9c8;transition:.2s}
.sw.on{background:#6fb24a}.sw.on::after{right:24px}
.seg{display:flex;gap:4px}.seg b{padding:6px 10px;border-radius:8px;background:#3b2e22;border:1px solid #b98b3e;font-weight:600}.seg b.on{background:#e3a73a;color:#2a1604}
#mb{position:absolute;left:10px;top:80px;width:44px;height:44px;border-radius:12px;background:linear-gradient(#4a3624,#2c1f14);border:2px solid #b98b3e;z-index:4;padding:0;box-shadow:0 2px 6px #0008}
#mb i{display:block;width:20px;height:3px;background:#f6e9c8;margin:4px auto;border-radius:2px}
#cf{background:#000c}`;
document.head.appendChild(uiCss);
const stars = Array.from({ length: 26 }, () => `<span class="st" style="left:${Math.random() * 100}%;top:${Math.random() * 38}%;animation-delay:${Math.random() * 3}s"></span>`).join('');
const dunes = `<svg class="bg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">
<defs><linearGradient id="d1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9894a"/><stop offset="1" stop-color="#7a4a22"/></linearGradient><linearGradient id="d2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5326"/><stop offset="1" stop-color="#3b2010"/></linearGradient></defs>
<path d="M0 150 Q80 110 170 140 T400 120 V300 H0Z" fill="url(#d1)" opacity=".85"/>
<g fill="#2a1a2e"><rect x="150" y="104" width="100" height="40"/><path d="M160 104 q40 -52 80 0z"/><rect x="198" y="38" width="4" height="16"/><rect x="128" y="70" width="14" height="74"/><path d="M126 70 l9 -26 l9 26z"/><rect x="258" y="78" width="14" height="66"/><path d="M256 78 l9 -26 l9 26z"/><rect x="100" y="120" width="30" height="24"/><path d="M100 120 q15 -22 30 0z"/><rect x="270" y="122" width="34" height="22"/><path d="M270 122 q17 -22 34 0z"/></g>
<g fill="#ffd36b"><rect x="185" y="120" width="5" height="9"/><rect x="210" y="120" width="5" height="9"/><rect x="132" y="96" width="5" height="9"/><rect x="262" y="96" width="5" height="9"/></g>

<path d="M0 190 Q100 150 210 185 T400 170 V300 H0Z" fill="url(#d2)"/>
<g fill="#1a0f0a"><rect x="40" y="170" width="3" height="40"/><path d="M41 172 q-18 -8 -24 4 M41 172 q16 -10 26 2 M41 170 q-6 -14 -18 -10 M41 170 q6 -14 18 -8" stroke="#1a0f0a" stroke-width="3" fill="none"/></g></svg>`;
const root = document.createElement('div');
const dusts = Array.from({ length: 14 }, () => `<i style="left:${Math.random() * 100}%;top:${40 + Math.random() * 60}%;animation-delay:${-Math.random() * 9}s;animation-duration:${7 + Math.random() * 6}s"></i>`).join('');
root.innerHTML = `
<div id="home" class="ov"><div class="art" id="homeArt"></div><div class="vg"></div><div class="dust">${dusts}</div>
<div class="head"><h1>حصن الصحراء</h1><svg class="orn2" viewBox="0 0 200 14"><path d="M4 7h60M136 7h60" stroke="#e3a73a" stroke-width="1.6"/><path d="M100 1l6 6-6 6-6-6z" fill="#e3a73a"/><circle cx="80" cy="7" r="2.5" fill="#e3a73a"/><circle cx="120" cy="7" r="2.5" fill="#e3a73a"/></svg><div class="sub">حكاية زياد من الواحة إلى عرش الأمير الأسود</div></div>
<div style="position:relative;z-index:2"><button class="mbtn" id="bCont" style="display:none">استمرار</button><button class="mbtn" id="bPlay">العب</button><button class="mbtn g" id="bSet">إعدادات</button></div><div class="ver">الفصل الأول</div></div>
<div id="mnu" class="ov"><div class="dlg"><h2>القائمة</h2><button class="mbtn" style="width:100%" id="mR">متابعة اللعب</button><button class="mbtn g" style="width:100%" id="mS">إعدادات</button><button class="mbtn g" style="width:100%" id="mH">الصفحة الرئيسية</button><button class="mbtn g" style="width:100%" id="mX">خروج</button></div></div>
<div id="set" class="ov" style="z-index:40"><div class="dlg"><h2>الإعدادات</h2>
<div class="row"><span>الموسيقى</span><div class="sw" id="swM"></div></div><div class="row"><span>مستوى الموسيقى</span><input type="range" id="rM" min="0" max="100"></div>
<div class="row"><span>المؤثرات</span><div class="sw" id="swS"></div></div><div class="row"><span>مستوى المؤثرات</span><input type="range" id="rS" min="0" max="100"></div>
<div class="row"><span>حجم النص</span><div class="seg" id="sgT"><b data-v="0.9">ص</b><b data-v="1">عادي</b><b data-v="1.15">كبير</b><b data-v="1.3">أكبر</b></div></div>
<div style="font-size:10px;line-height:1.6;color:#cdb98b;margin:4px 0 10px;text-align:center">الموسيقى: Desert Loop لـ iamoneabe و Desert Theme لـ yd (CC0 من OpenGameArt)<br>الخطوط: Amiri و Amiri و Cairo (SIL OFL)</div><button class="mbtn" style="width:100%" id="sB">تم</button></div></div>
<div id="cf" class="ov" style="z-index:45"><div class="dlg"><h2 id="cft"></h2><button class="mbtn" style="width:100%" id="cfY">نعم</button><button class="mbtn g" style="width:100%" id="cfN">لا</button></div></div>
<button id="mb" aria-label="القائمة"><i></i><i></i><i></i></button>`;
document.body.append(...root.children);
const $ = (id) => document.getElementById(id), show = (id, v = true) => $(id).style.display = v ? 'flex' : 'none';
function applyTS() { for (const s of ['#top', '#menu', '#panel', '#army', '#fab']) { const e = document.querySelector(s); if (e) e.style.zoom = SET.ts; } }
function paintSet() { $('swM').className = 'sw' + (SET.m ? ' on' : ''); $('swS').className = 'sw' + (SET.s ? ' on' : ''); $('rM').value = SET.mv * 100; $('rS').value = SET.sv * 100; document.querySelectorAll('#sgT b').forEach(b => b.className = (+b.dataset.v === SET.ts) ? 'on' : ''); }
let setFrom = 'mnu';
function openSet(from) { setFrom = from; paintSet(); show('set'); }
function confirmBox(t, yes) { $('cft').textContent = t; show('cf'); $('cfY').onclick = () => { show('cf', false); yes(); }; $('cfN').onclick = () => show('cf', false); }
const HA = new Image(); HA.onload = () => { const e = $('homeArt'); if (e) e.style.backgroundImage = 'url(art/title.jpg)'; }; HA.src = 'art/title.jpg';
const hasSave = () => { try { return !!JSON.parse(localStorage.getItem(SAVE)); } catch (e) { return false; } };
function goHome() { save(); window.__paused = true; show('mnu', false); show('set', false); $('mb').style.display = 'none'; $('bCont').style.display = hasSave() ? 'block' : 'none'; show('home'); }
function resume() { show('home', false); show('mnu', false); $('mb').style.display = ''; window.__paused = false; if (S.en && S.en.raidAt < Date.now() + 45000) S.en.raidAt = Date.now() + 45000; dirty = true; musicMode('calm'); window.__wantResume = true; setTimeout(() => { if (window.__campReady && window.onResume) { window.__wantResume = false; window.onResume(); } }, 60); }
$('bCont').onclick = () => { sfx('click'); resume(); };
$('bPlay').onclick = () => { sfx('click'); if (!hasSave()) return resume(); confirmBox('تبدأ لعبة جديدة؟ سيُحذف التقدم الحالي.', () => { try { localStorage.removeItem(SAVE); sessionStorage.setItem('hisn_skip', '1'); } catch (e) {} window.__noSave = true; window.removeEventListener('pagehide', save); location.reload(); }); };
$('bSet').onclick = () => { sfx('click'); openSet('home'); };
$('mb').onclick = () => { sfx('click'); show('mnu'); };
$('mR').onclick = () => { sfx('click'); show('mnu', false); };
$('mS').onclick = () => { sfx('click'); openSet('mnu'); };
$('mH').onclick = () => { sfx('click'); goHome(); };
$('mX').onclick = () => { save(); goHome(); try { if (window.Capacitor && Capacitor.Plugins.App) Capacitor.Plugins.App.exitApp(); else window.close(); } catch (e) {} };
$('sB').onclick = () => { sfx('click'); show('set', false); };
$('swM').onclick = () => { SET.m = SET.m ? 0 : 1; saveSet(); applyAudio(); paintSet(); if (SET.m) musicStart(); };
$('swS').onclick = () => { SET.s = SET.s ? 0 : 1; saveSet(); paintSet(); sfx('click'); };
$('rM').oninput = (e) => { SET.mv = e.target.value / 100; saveSet(); applyAudio(); };
$('rS').oninput = (e) => { SET.sv = e.target.value / 100; saveSet(); applyAudio(); }; $('rS').onchange = () => sfx('build');
document.querySelectorAll('#sgT b').forEach(b => b.onclick = () => { SET.ts = +b.dataset.v; saveSet(); applyTS(); paintSet(); sfx('click'); });
addEventListener('keydown', e => { if (e.key === 'Escape' && $('home').style.display !== 'flex') { show('mnu', $('mnu').style.display !== 'flex'); } });
addEventListener('load', () => { applyTS(); const skip = sessionStorage.getItem('hisn_skip') || new URLSearchParams(location.search).get('skip'); sessionStorage.removeItem('hisn_skip'); if (skip) { window.__paused = false; $('mb').style.display = ''; window.__wantResume = true; setTimeout(() => { if (window.__campReady && window.onResume) { window.__wantResume = false; window.onResume(); } }, 80); } else { goHome(); }
  const p = new URLSearchParams(location.search).get('ui'); if (p === 'audio') { window.__err = []; try { audioUnlock(); ['click','build','done','error','alarm','battle','clash','win','lose'].forEach(n => { try { sfx(n); } catch (e) { __err.push(n + ':' + e.message); } }); musicLoop(); document.title = 'AUDIO ' + (AU.ctx ? AU.ctx.state : 'none') + ' errs=' + JSON.stringify(__err); } catch (e) { document.title = 'AUDIO FAIL ' + e.message; } } if (p === 'menu') { resume(); show('mnu'); } if (p === 'set') { openSet('home'); } });
