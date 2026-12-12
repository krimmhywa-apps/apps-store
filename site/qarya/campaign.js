'use strict';
// ===== v5: الحكاية والحملة وخريطة العالم والأحداث =====
const HERO = 'زياد', VILLAIN = 'الأمير الأسود';
const REG = [
  { id: 1, name: 'واحة الظلال', pos: [49, 70], story: 'قطّاع طرق الأمير الأسود يحتلون الواحة التي كبرت عندها. ابدأ من هنا.', enemy: { inf: 3, arc: 0, cav: 0, sie: 0 }, def: 1.0, loot: 150, xp: 40, rec: { inf: 5 }, unlock: 'الرماة: تضرب أولاً وتتفوق على المشاة' },
  { id: 2, name: 'الوادي الأحمر', pos: [53, 58], story: 'كمين في ممر ضيق بين الصخور. الرماة هنا يغيّرون المعركة.', enemy: { inf: 4, arc: 2, cav: 0, sie: 0 }, def: 1.05, loot: 250, xp: 60, rec: { inf: 6, arc: 2 }, unlock: 'تحسين المعسكر: المخازن والترقيات أرخص' },
  { id: 3, name: 'جسر الصخور', pos: [46, 42], story: 'جسر حجري قديم يحرسه فرسان الغبار. تحتاج جيشاً متنوعاً.', enemy: { inf: 6, arc: 4, cav: 1, sie: 0 }, def: 1.08, loot: 400, xp: 80, rec: { inf: 8, arc: 4 }, unlock: 'الفرسان: سريعون ويفتكون بالرماة' },
  { id: 4, name: 'بحيرة الملح', pos: [74, 41], story: 'قافلة الأمير تنقل الذهب عبر البحيرة البيضاء. اضربها.', enemy: { inf: 8, arc: 5, cav: 3, sie: 0 }, def: 1.1, loot: 600, xp: 100, rec: { inf: 9, arc: 5, cav: 3 }, unlock: 'غنائم أكبر من الصناديق' },
  { id: 5, name: 'معبد الرمال المنسي', pos: [82, 21], story: 'في أطلال المعبد معسكر حصار. المنجنيق عندهم قاتل.', enemy: { inf: 10, arc: 7, cav: 4, sie: 1 }, def: 1.12, loot: 850, xp: 130, rec: { inf: 10, arc: 6, cav: 5 }, unlock: 'المنجنيق: ضرر هائل على الجيوش المتجمعة' },
  { id: 6, name: 'مدينة الميناء', pos: [36, 19], story: 'مدينة الذهب تحت حكم الأمير. حرّر أهلها.', enemy: { inf: 14, arc: 8, cav: 6, sie: 2 }, def: 1.15, loot: 1150, xp: 170, rec: { inf: 14, arc: 8, cav: 6, sie: 2 }, unlock: 'ثكنات أكبر وجيش أكثر' },
  { id: 7, name: 'بوابات القلعة', pos: [60, 11], story: 'الحرس الأسود عند بوابة قلعة الغبار. بعدهم الأمير نفسه.', enemy: { inf: 18, arc: 10, cav: 8, sie: 4 }, def: 1.18, loot: 1500, xp: 220, rec: { inf: 18, arc: 10, cav: 8, sie: 3 }, unlock: 'الطريق إلى العرش مفتوح' },
  { id: 8, name: 'عرش الأمير الأسود', pos: [68, 6.5], boss: true, story: 'المواجهة الأخيرة. الأمير الأسود ينتظرك على عرشه.', enemy: { inf: 22, arc: 12, cav: 10, sie: 6 }, def: 1.25, loot: 2200, xp: 300, rec: { inf: 22, arc: 12, cav: 10, sie: 5 }, unlock: '' },
];
const recN = (r) => Object.values(r.rec).reduce((s, v) => s + v, 0);
const heroBonus = () => 1.08 + 0.05 * (S.hero.lvl - 1);
const regDone = () => S.camp.done;
// ---------- ضبط الحالة ----------
function cEnsure() {
  if (!S.camp) S.camp = { done: 0 };
  if (!S.hero) S.hero = { lvl: 1, xp: 0 };
  if (S.nextEv === undefined) S.nextEv = Date.now() + 50000;
  if (!S.b.some(b => b.type === 'barracks')) S.b.push({ id: S.nid++, type: 'barracks', x: 6, y: 12, lvl: 1 });
  if (S.en) S.en.raidAt = Date.now() + 1e10; // لا غزوات على القرية في وضع الحملة
  S.q = 99;
}
// ---------- أدوات الواجهة ----------
const $c = (id) => document.getElementById(id);
function mk(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; }
function cssC() { const s = document.createElement('style'); s.textContent = `
body{font-family:'Cairo','Noto Kufi Arabic',Tahoma,sans-serif}
#qb,#qdone,#tut{display:none!important}
.ttl{font-family:'Amiri','Amiri',serif;font-weight:700}
.scr{position:absolute;inset:0;display:none;z-index:8}
#top{z-index:9}#mb{z-index:11!important}#army{z-index:10!important}#battle{z-index:12!important}
#map{background:#120d08;overflow:hidden}
#mapScroll{position:absolute;inset:0;overflow:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}
#mapScroll::-webkit-scrollbar{display:none}
#mapWrap{position:relative;width:max(780px,100vw)}
#mapWrap img{display:block;width:100%;height:auto;user-select:none;-webkit-user-drag:none}
#mapFx{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 30% 30%,#fff3b020,#0000 50%),linear-gradient(#0000,#00000030);mix-blend-mode:soft-light}
.cloud{position:absolute;width:260px;height:130px;border-radius:50%;background:radial-gradient(#0000004a,#0000 70%);filter:blur(10px);animation:cl 40s linear infinite;pointer-events:none}
@keyframes cl{from{transform:translateX(-300px)}to{transform:translateX(1100px)}}
.node{position:absolute;width:58px;height:58px;margin:-29px 0 0 -29px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:900 22px 'Amiri',serif;color:#2a1604;background:radial-gradient(circle at 35% 30%,#fff3b0,#e3a73a 55%,#8a5a12);border:3px solid #fff0b8;box-shadow:0 0 0 3px #3b1d05,0 6px 14px #000c;z-index:3}
.node.lock{background:radial-gradient(circle at 35% 30%,#8a8478,#4d4840);border-color:#9a9488;color:#d8d2c4;filter:saturate(.4)}
.node.done{background:radial-gradient(circle at 35% 30%,#b9ffb0,#4aa84a 60%,#1f5a1f);border-color:#d8ffd0;color:#103a10}
.node.cur{animation:np 1.3s infinite}
.node.boss{border-color:#ff9a8a;box-shadow:0 0 0 3px #3b0505,0 0 18px #ff3a2a,0 6px 14px #000c}
@keyframes np{0%{box-shadow:0 0 0 3px #3b1d05,0 0 0 0 #ffe27acc,0 6px 14px #000c}70%{box-shadow:0 0 0 3px #3b1d05,0 0 0 22px #ffe27a00,0 6px 14px #000c}100%{box-shadow:0 0 0 3px #3b1d05,0 0 0 0 #ffe27a00,0 6px 14px #000c}}
.nlab{position:absolute;top:34px;left:50%;transform:translateX(-50%);white-space:nowrap;background:#150d07e8;border:1px solid #d1a24a;border-radius:8px;padding:2px 8px;font:700 11px 'Cairo',sans-serif;color:#ffe9b0}
.arrow{position:absolute;top:-34px;left:50%;margin-left:-11px;width:0;height:0;border:11px solid transparent;border-top:16px solid #ffe27a;animation:bob .7s infinite alternate}
@keyframes bob{to{transform:translateY(8px)}}
#mapBar{position:absolute;left:0;right:0;bottom:0;padding:10px 10px 14px;display:flex;gap:8px;align-items:center;background:linear-gradient(#0000,#120d08f5 50%);z-index:5}
.hcard{display:flex;align-items:center;gap:8px;background:linear-gradient(#4a3624,#2c1f14);border:2px solid #d1a24a;border-radius:14px;padding:4px 10px 4px 6px;flex:1;min-width:0}
.hcard .pt{width:46px;height:46px;border-radius:50%;border:2px solid #ffe27a;background:#3b2a1b center/cover;flex:0 0 46px;font:700 24px 'Amiri';display:flex;align-items:center;justify-content:center}
.hcard b{font:700 15px 'Amiri',serif;color:#ffd77a;display:block}.hcard small{font-size:11px;color:#e8d3a0}
.hcard .xb{height:5px;background:#0008;border-radius:3px;margin-top:3px;width:100%}.hcard .xb>div{height:100%;background:linear-gradient(#ffe27a,#e3a73a);border-radius:3px}
.mb2{padding:12px 14px;border-radius:12px;border:2px solid #ffe2a0;background:linear-gradient(#f0b94a,#b4741b);color:#2a1604;font:800 14px 'Cairo';box-shadow:0 3px 0 #6b410c;position:relative}
.mb2.g{background:linear-gradient(#5b4a3a,#3b2e22);color:#f6e9c8;border-color:#b98b3e;box-shadow:0 3px 0 #1b1410}
#vic .st3{display:flex;gap:10px;justify-content:center;margin:2px 0 8px}
#vic .st3 b{font-size:34px;color:#ffffff22;animation:stpop .5s backwards}
#vic .st3 b.on{color:#ffd34a;text-shadow:0 0 14px #ffd34a99,0 2px 0 #8a5a0c}
@keyframes stpop{from{transform:scale(.35) rotate(-25deg)}to{transform:scale(1)}}
#obj.mapmode{top:auto;bottom:100px;left:10px;right:10px}
#obj{position:absolute;left:58px;right:10px;top:76px;z-index:9;background:linear-gradient(#4a3624f2,#2c1f14f2);border:2px solid #e3a73a;border-radius:12px;padding:6px 10px;font-size:13px;box-shadow:0 3px 8px #0009;display:none}
#obj small{display:block;font-size:10px;color:#e8d3a0;letter-spacing:.5px}#obj b{font:700 15px 'Amiri',serif;color:#ffe27a}
#rs{position:absolute;left:0;right:0;bottom:0;z-index:13;background:linear-gradient(#3b2a1b,#1c120b);border-top:3px solid #ffd77a;border-radius:20px 20px 0 0;padding:14px 16px 18px;display:none;box-shadow:0 -8px 30px #000c}
#rs h2{margin:0;font:700 26px 'Amiri',serif;color:#ffd77a}#rs p{margin:4px 0 8px;font:400 15px 'Amiri',serif;color:#e8d8b0;line-height:1.7}
.orn{height:10px;margin:6px 0;background:repeating-linear-gradient(90deg,#d1a24a 0 6px,#0000 6px 12px);opacity:.5;-webkit-mask:linear-gradient(90deg,#0000,#000 20%,#000 80%,#0000);mask:linear-gradient(90deg,#0000,#000 20%,#000 80%,#0000)}
.chipE{display:inline-block;background:#0006;border:1px solid #b98b3e66;border-radius:8px;padding:3px 8px;margin:2px;font-size:12px}
#vic,#dft,#ev,#story{position:absolute;inset:0;display:none;overflow:hidden;color:#fff}
#vic{z-index:14;background:#000}#dft{z-index:14;background:#10050a}#ev{z-index:13;background:#000b;align-items:center;justify-content:center}#story{z-index:25;background:#000}
.kb{position:absolute;inset:-6%;background-size:cover;background-position:center;animation:kb 14s ease-in-out infinite alternate}
@keyframes kb{from{transform:scale(1) translate(0,0)}to{transform:scale(1.14) translate(-2%,-2%)}}
.shade{position:absolute;inset:0;background:linear-gradient(#0000 30%,#000d 85%)}
.bt{position:absolute;left:0;right:0;bottom:0;padding:18px 22px 28px}
#story .txt{font:400 23px/2 'Amiri',serif;color:#fff2d0;text-shadow:0 2px 10px #000;min-height:150px}
.skip{position:absolute;top:14px;left:14px;z-index:3;background:#0008;border:1px solid #d1a24a88;color:#f6e9c8;border-radius:16px;padding:5px 14px;font:600 13px 'Cairo'}
.big{font:700 64px/1.1 'Amiri',serif;background:linear-gradient(#fff3b0,#e3a73a 60%,#9a5e12);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 4px 0 #3b1d05) drop-shadow(0 6px 16px #000);text-align:center}
#vic .col{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:20px 20px 30px;text-align:center}
.chest{width:150px;height:130px;position:relative;cursor:pointer;animation:cb 1.2s infinite}
@keyframes cb{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
.rwd{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:10px 0}
.rwd span{background:#150d07e8;border:2px solid #ffd77a;border-radius:12px;padding:6px 12px;font:800 16px 'Cairo';animation:pop .5s backwards}
@keyframes pop{from{transform:scale(0) rotate(-10deg);opacity:0}}
.evc{width:min(88%,340px);background:linear-gradient(#3b2a1b,#1c120b);border:3px solid #ffd77a;border-radius:20px;padding:18px;text-align:center;box-shadow:0 10px 40px #000;animation:pop .4s}
.evc h3{margin:6px 0;font:700 26px 'Amiri',serif;color:#ffd77a}.evc p{margin:4px 0 12px;font:400 16px/1.7 'Amiri',serif;color:#f0e2bc}
`; document.head.appendChild(s);
  const fl = document.createElement('link'); fl.rel = 'stylesheet'; fl.href = 'fonts.css'; document.head.appendChild(fl); }
// ---------- خريطة العالم ----------
let mapOn = false;
function buildMap() {
  const m = mk(`<div id="map" class="scr"><div id="mapScroll"><div id="mapWrap"><img src="art/worldmap.jpg" alt=""><svg id="mapSvg" style="position:absolute;inset:0;width:100%;height:100%" viewBox="0 0 100 150" preserveAspectRatio="none"></svg><div id="mapFx"></div><div class="cloud" style="top:12%;animation-delay:-10s"></div><div class="cloud" style="top:48%;animation-delay:-25s;animation-duration:55s"></div><div id="nodes"></div></div></div><div id="mapBar"><div class="hcard"><div class="pt" id="hpt">ز</div><div style="flex:1;min-width:0"><b id="hnm"></b><small id="hlv"></small><div class="xb"><div id="hxp"></div></div></div></div><button class="mb2 g" id="bArmy">الجيش</button><button class="mb2" id="bCamp">المعسكر</button></div></div>`);
  document.body.appendChild(m);
  const rs = mk('<div id="rs"></div>'); document.body.appendChild(rs);
  $c('bArmy').onclick = () => { sfx('click'); army(); }; $c('bCamp').onclick = () => { sfx('click'); showVillage(); };
  const img = new Image(); img.src = 'art/hero.jpg'; img.onload = () => { $c('hpt').style.backgroundImage = 'url(art/hero.jpg)'; $c('hpt').textContent = ''; };
  paintNodes();
}
function paintNodes() {
  const W = 100, H = 150; const ns = $c('nodes'); ns.innerHTML = ''; const svg = $c('mapSvg'); const pts = REG.map(r => [r.pos[0], r.pos[1] * 1.5 / 1.0]);
  // مسار منحني بين النقاط
  let d = 'M 46 140'; let prev = [46, 140]; for (const p of pts) { const cx = (prev[0] + p[0]) / 2 + (p[1] % 2 ? 4 : -4), cy = (prev[1] + p[1]) / 2; d += ` Q ${cx} ${cy} ${p[0]} ${p[1]}`; prev = p; }
  svg.innerHTML = `<path d="${d}" fill="none" stroke="#000a" stroke-width="1.15" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#ffe27a" stroke-width="0.62" stroke-dasharray="1.6 1.6" stroke-linecap="round" style="animation:dash 2s linear infinite"/><style>@keyframes dash{to{stroke-dashoffset:-6.4}}</style>`;
  REG.forEach((r, i) => { const st = r.id <= S.camp.done ? 'done' : r.id === S.camp.done + 1 ? 'cur' : 'lock'; const n = document.createElement('div'); n.className = 'node ' + st + (r.boss ? ' boss' : ''); n.style.left = r.pos[0] + '%'; n.style.top = r.pos[1] + '%';
    n.innerHTML = (st === 'done' ? '<svg width="26" height="26" viewBox="0 0 24 24"><path d="M5 13l4 4 10-10" stroke="#103a10" stroke-width="4" fill="none" stroke-linecap="round"/></svg>' : st === 'lock' ? '<svg width="24" height="24" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2" fill="#d8d2c4"/><path d="M8 11V8a4 4 0 018 0v3" stroke="#d8d2c4" stroke-width="2.5" fill="none"/></svg>' : (r.boss ? '<svg width="28" height="28" viewBox="0 0 24 24"><path d="M4 4l16 16M20 4L4 20" stroke="#2a1604" stroke-width="3" stroke-linecap="round"/></svg>' : r.id)) + (st === 'cur' ? '<div class="arrow"></div>' : '') + `<div class="nlab">${r.name}</div>`;
    n.onclick = () => { sfx('click'); openRegion(r); }; ns.appendChild(n); });
}
function paintHero() { const h = S.hero; $c('hnm').textContent = HERO + ' · الحملة ' + S.camp.done + '/' + REG.length; $c('hlv').textContent = 'المستوى ' + h.lvl + ' · هجوم +' + Math.round((heroBonus() - 1) * 100) + '%'; $c('hxp').style.width = Math.min(100, h.xp / (60 * h.lvl) * 100) + '%'; }
function showMap(focus) {
  closeArmy && closeArmy(); closePanel(); mapOn = true; window.__mapOn = true; $c('map').style.display = 'block'; $c('obj').style.display = 'block'; $c('obj').classList.add('mapmode'); for (const id of ['fab', 'jobs', 'colAll']) { const e = $c(id); if (e) e.style.visibility = 'hidden'; } document.getElementById('menu').style.display = 'none';
  paintNodes(); paintHero(); musicMode('calm'); setTimeout(() => centerNode(focus), 60); requestAnimationFrame(() => centerNode(focus)); objUpdate(); }
function centerNode(r) { r = r || REG[Math.min(S.camp.done, REG.length - 1)]; const sc = $c('mapScroll'), w = $c('mapWrap'); const x = w.clientWidth * r.pos[0] / 100, y = w.clientHeight * r.pos[1] / 100; sc.scrollLeft = Math.max(0, x - sc.clientWidth / 2); sc.scrollTop = Math.max(0, y - sc.clientHeight * 0.42); }
function showVillage() { mapOn = false; window.__mapOn = false; $c('map').style.display = 'none'; closeRegion(); for (const id of ['fab', 'jobs', 'colAll']) { const e = $c(id); if (e) e.style.visibility = ''; } document.getElementById('menu').style.display = 'flex'; $c('obj').style.display = 'block'; $c('obj').classList.remove('mapmode'); dirty = true; musicMode('calm'); objUpdate(); }
function closeRegion() { $c('rs').style.display = 'none'; }
const rcomp = (a) => UK.map(k => a[k] ? `<span class="chipE">${UN[k].name} × ${a[k]}</span>` : '').join('');
function openRegion(r) {
  const rs = $c('rs'); const locked = r.id > S.camp.done + 1, done = r.id <= S.camp.done; const pa = power(S.army), pe = power(r.enemy) * r.def / heroBonus(); const ratio = pa / Math.max(1, pe);
  const v = locked ? 'مقفولة: افتح التي قبلها أولاً' : armyN(S.army) === 0 ? 'لا جيش. درّب جنوداً أولاً' : ratio > 1.6 ? 'نصر شبه مضمون' : ratio > 1.05 ? 'أفضلية لك' : ratio > 0.75 ? 'معركة متكافئة' : 'خطر كبير: درّب أكثر';
  rs.innerHTML = `<div style="display:flex;gap:12px">${r.boss ? '<div id="vpt" style="width:84px;height:112px;border-radius:12px;border:2px solid #ff6a5a;background:#2a0a0a center/cover;flex:0 0 84px"></div>' : ''}<div style="flex:1"><h2>${r.name}</h2>${(S.camp.stars && S.camp.stars[r.id]) ? '<div style="color:#ffd34a;font-size:18px;letter-spacing:2px">' + '★'.repeat(S.camp.stars[r.id]) + '<span style="color:#ffffff33">' + '★'.repeat(3 - S.camp.stars[r.id]) + '</span></div>' : ''}<p>${r.story}</p></div></div><div class="orn"></div>` + (done ? '<div style="font-size:14px;color:#8ee08e;margin:6px 0">فتحتها بالفعل. يمكنك الإعادة للغنائم الأقل.</div>' : `<div style="font-size:13px"><b style="color:#ff9a80">العدو:</b> ${rcomp(r.enemy)}</div><div style="font-size:13px;margin-top:4px"><b style="color:#9ccfff">جيشك:</b> ${armyN(S.army) ? rcomp(S.army) : '<span class="chipE">لا أحد</span>'}</div><div style="font-size:13px;margin-top:6px">التقدير: <b style="color:#ffe27a">${v}</b></div><div style="font-size:12px;margin-top:4px;color:#e8d3a0">الغنائم: ${RES.map(k => RI[k]).join(' ')} ~${r.loot} · خبرة +${r.xp}${r.unlock ? '<br>تفتح: ' + r.unlock : ''}</div>`) + `<div style="margin-top:10px;display:flex;gap:8px"><button class="mb2" id="rGo" style="flex:1" ${locked || done || armyN(S.army) === 0 ? 'disabled' : ''}>هجوم!</button>${armyN(S.army) < recN(r) && !locked && !done ? '<button class="mb2 g" id="rTr">درّب جنوداً</button>' : ''}<button class="mb2 g" id="rX">إغلاق</button></div>`;
  rs.style.display = 'block'; if (r.boss) { const im = new Image(); im.src = 'art/villain.jpg'; im.onload = () => { const e = $c('vpt'); if (e) e.style.backgroundImage = 'url(art/villain.jpg)'; }; }
  $c('rX').onclick = closeRegion; const go = $c('rGo'); if (go) go.onclick = () => { closeRegion(); regionBattle(r); }; const tr = $c('rTr'); if (tr) tr.onclick = () => { closeRegion(); army(); };
}
// ---------- المعركة ----------
function regionBattle(r) {
  const atk = { ...S.army }, def = { ...r.enemy };
  const go = () => startBattle2({ r, playerArmy: atk, enemyArmy: def, heroLvl: S.hero.lvl, onEnd: (win, out, info) => {
    const before = armyN(atk); for (const k of UK) S.army[k] = out[k] || 0; save();
    if (win) { window.__b2last = { loss: before ? 1 - armyN(S.army) / before : 0, t: info && info.t || 60, def: r }; victory(r); }
    else defeat(r);
  } });
  const noWalk = new URLSearchParams(location.search).get('nowalk') === '1';
  if (window.startWalk && !noWalk) startWalk({ r, onDone: go }); else go();
}
function grantLoot(mulv, base) { const out = {}; for (const k of RES) { const t = Math.round(base * mulv * (0.9 + Math.random() * 0.2)); S.res[k] = Math.min(cap() + 2000, S.res[k] + t); out[k] = t; } renderTop(); return out; }
function addXP(n) { const h = S.hero; h.xp += n; let up = 0; while (h.xp >= 60 * h.lvl) { h.xp -= 60 * h.lvl; h.lvl++; up++; } if (up) { setTimeout(() => { toast('ترقّى ' + HERO + ' للمستوى ' + h.lvl + '! هجوم +' + Math.round((heroBonus() - 1) * 100) + '%'); sfx('done'); }, 400); } return up; }
function victory(r) {
  const first = r.id === S.camp.done + 1; const loot = grantLoot(first ? 1 : 0.4, r.loot); if (first) { S.camp.done = r.id; } const xp = first ? r.xp : Math.round(r.xp / 3); addXP(xp);
  const lb = window.__b2last || { loss: 0.5, t: 70 }; const stars = 1 + (lb.loss <= 0.45 ? 1 : 0) + (lb.loss <= 0.2 && lb.t <= 50 ? 1 : 0);
  S.camp.stars = S.camp.stars || {}; S.camp.stars[r.id] = Math.max(S.camp.stars[r.id] || 0, stars); save();
  const v = $c('vic'); v.style.display = 'block'; v.innerHTML = `<div class="kb" style="background-image:url(art/victory.jpg)"></div><div class="shade" style="background:linear-gradient(#0000 10%,#000c 70%)"></div><canvas id="vfx" width="430" height="860" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none"></canvas><div class="col"><div class="big">نصر!</div><div class="st3">${[1,2,3].map(i => '<b class="' + (i <= stars ? 'on' : '') + '" style="animation-delay:' + (0.25 + i * 0.18) + 's">★</b>').join('')}</div><div style="font:400 20px 'Amiri';color:#fff2d0;margin:6px 0 14px">${first ? 'فتحت ' + r.name : 'انتصرت مجدداً في ' + r.name}</div><div id="chestBox"><svg class="chest" id="chest" viewBox="0 0 150 130"><defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9772e"/><stop offset="1" stop-color="#5b3412"/></linearGradient></defs><ellipse cx="75" cy="122" rx="62" ry="8" fill="#0007"/><rect x="18" y="52" width="114" height="66" rx="8" fill="url(#cg)" stroke="#2a1604" stroke-width="3"/><path d="M18 56a57 36 0 01114 0z" fill="#c98a3a" stroke="#2a1604" stroke-width="3"/><rect x="66" y="62" width="18" height="24" rx="4" fill="#ffd34a" stroke="#6b410c" stroke-width="2"/><rect x="18" y="74" width="114" height="8" fill="#e3a73a" opacity=".8"/></svg><div style="font-size:14px;margin-top:6px">اضغط الصندوق لتفتحه</div></div><div class="rwd" id="rwd"></div><button class="mb2" id="vNext" style="display:none;width:220px;font-size:17px">متابعة</button></div>`;
  sfx('win'); let opened = false; const open = () => { if (opened) return; opened = true; sfx('coin'); setTimeout(() => sfx('coin'), 160); $c('chestBox').style.display = 'none'; coinBurst(); const rw = $c('rwd'); let i = 0; for (const k of RES) { const s = document.createElement('span'); s.style.animationDelay = (i++ * 0.12) + 's'; s.innerHTML = RI[k] + ' +' + loot[k]; rw.appendChild(s); } const sx2 = document.createElement('span'); sx2.style.animationDelay = '0.5s'; sx2.style.borderColor = '#9ccfff'; sx2.textContent = 'خبرة +' + xp; rw.appendChild(sx2); if (first && r.unlock) { const u = document.createElement('div'); u.style.cssText = 'font:700 17px Amiri;color:#ffe27a;margin-top:6px;animation:pop .6s .7s backwards'; u.textContent = 'جديد: ' + r.unlock; rw.after(u); } const nx = REG[r.id]; if (first && nx) { const n = document.createElement('div'); n.style.cssText = 'font-size:14px;color:#fff;margin-top:6px'; n.textContent = 'التالي: ' + nx.name; $c('vNext').before(n); } $c('vNext').style.display = 'inline-block'; };
  $c('chest').onclick = open; setTimeout(open, 6000);
  $c('vNext').onclick = () => { sfx('click'); v.style.display = 'none'; if (r.boss && first) return ending(); showMap(REG[Math.min(S.camp.done, REG.length - 1)]); };
}
function coinBurst() { const c = $c('vfx'); if (!c) return; const x = c.getContext('2d'); const P = Array.from({ length: 70 }, () => ({ x: 215, y: 560, vx: (Math.random() - 0.5) * 9, vy: -6 - Math.random() * 9, r: 3 + Math.random() * 4, c: Math.random() < 0.6 ? '#ffd34a' : '#fff3b0' })); let t = 0; (function f() { x.clearRect(0, 0, 430, 860); t++; for (const p of P) { p.x += p.vx; p.y += p.vy; p.vy += 0.5; x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); } if (t < 120 && $c('vfx')) requestAnimationFrame(f); })(); }
function defeat(r) {
  const d = $c('dft'); d.style.display = 'block'; const gift = armyN(S.army) < 3; if (gift) { S.army.inf += 3; save(); }
  d.innerHTML = `<div class="kb" style="background-image:url(art/story1.jpg);filter:grayscale(.6) brightness(.55)"></div><div class="shade" style="background:linear-gradient(#0000 20%,#10050aee 80%)"></div><div class="bt" style="text-align:center"><div class="big" style="background:linear-gradient(#ffb0a0,#c8362c);-webkit-background-clip:text;background-clip:text">هُزمت</div><div style="font:400 19px/1.8 Amiri;color:#f0d8d0;margin:8px 0 6px">${HERO} لم يستسلم. جيشك خسر، لكن العدو أيضاً أُنهك. درّب جنوداً أكثر ورقّ معسكرك ثم عُد.</div>${gift ? '<div style="color:#ffe27a;font-size:14px;margin-bottom:6px">متطوعون من الناجين انضموا إليك: +3 مشاة</div>' : ''}<button class="mb2" id="dBack" style="width:220px;font-size:17px">حاول مجدداً</button></div>`; sfx('lose');
  $c('dBack').onclick = () => { sfx('click'); d.style.display = 'none'; showMap(r); };
}
// ---------- الحكاية ----------
const SLIDES = [
  { img: 'story1', t: 'قبل ثلاث ليالٍ كانت الواحة تنام آمنة. ثم جاءت خيول ' + VILLAIN + ' بين الظلال. نار في السماء، وصراخ لا ينتهي.' },
  { img: 'story2', t: 'عند الفجر وقف ' + HERO + ' بن نصر وسط الرماد. لم يبقَ له غير سيف أبيه وعهد في صدره: سأستردّ كل شبر، وأُسقط ' + VILLAIN + '.' },
  { img: 'story3', t: 'التفّ حوله الناجون: خمسة رجال، وسيف، وطريق طويل نحو قلعة الغبار. هنا تبدأ الحكاية.' },
];
const ENDING = [
  { img: 'victory', t: 'سقط عرش ' + VILLAIN + '، وتحطمت أعلامه السوداء على أسوار قلعة الغبار.' },
  { img: 'title', t: 'عاد الماء إلى الواحة، وعاد الناس إلى بيوتهم. والصحراء تحفظ اسم ' + HERO + ' بن نصر. لكن الصحراء واسعة، وللحكاية فصول أخرى.' },
];
function playStory(slides, done) {
  const st = $c('story'); st.style.display = 'block'; let i = 0, timer = null;
  const show = () => { if (i >= slides.length) { st.style.display = 'none'; clearInterval(timer); return done(); } const s = slides[i]; st.innerHTML = `<div class="kb" style="background-image:url(art/${s.img}.jpg);animation-direction:${i % 2 ? 'alternate-reverse' : 'alternate'}"></div><div class="shade"></div><button class="skip" id="sk">تخطي</button><div class="bt"><div class="orn"></div><div class="txt" id="stx"></div><div style="text-align:center;font-size:12px;color:#d8c898;margin-top:6px">اضغط للمتابعة · ${i + 1}/${slides.length}</div></div>`; let n = 0; clearInterval(timer); const full = s.t; const tx = $c('stx'); timer = setInterval(() => { n += 2; tx.textContent = full.slice(0, n); if (n >= full.length) clearInterval(timer); }, 38);
    st.onclick = (e) => { if (e.target.id === 'sk') { i = slides.length; return show(); } sfx('click'); if (tx.textContent.length < full.length) { clearInterval(timer); tx.textContent = full; } else { i++; show(); } }; };
  show();
}
function ending() { S.camp.won = 1; save(); playStory(ENDING, () => { const d = $c('dft'); d.style.display = 'block'; d.innerHTML = `<div class="kb" style="background-image:url(art/victory.jpg)"></div><div class="shade"></div><div class="bt" style="text-align:center"><div class="big">انتهى الفصل الأول</div><div style="font:400 19px/1.8 Amiri;color:#fff2d0;margin:8px 0 12px">أنهيت حملة ${HERO}. شكراً لك على اللعب. يمكنك إعادة المعارك لجمع الغنائم وتقوية جيشك.</div><button class="mb2" id="eB" style="width:220px;font-size:17px">العودة للخريطة</button></div>`; $c('eB').onclick = () => { d.style.display = 'none'; showMap(REG[REG.length - 1]); }; }); }
// ---------- الأحداث ----------
const ICO = {
  chest: '<svg width="90" height="80" viewBox="0 0 150 130"><rect x="18" y="52" width="114" height="66" rx="8" fill="#8a5a22" stroke="#2a1604" stroke-width="3"/><path d="M18 56a57 36 0 01114 0z" fill="#c98a3a" stroke="#2a1604" stroke-width="3"/><rect x="66" y="62" width="18" height="24" rx="4" fill="#ffd34a" stroke="#6b410c" stroke-width="2"/></svg>',
  swords: '<svg width="90" height="80" viewBox="0 0 24 24"><path d="M5 3l9 9M19 3l-9 9M4 20l5-5M20 20l-5-5" stroke="#e8e0d0" stroke-width="2.4" stroke-linecap="round"/><path d="M3 21l3-3M21 21l-3-3" stroke="#c9a23a" stroke-width="3.5" stroke-linecap="round"/></svg>',
  flag: '<svg width="90" height="80" viewBox="0 0 24 24"><path d="M6 21V3" stroke="#8a5a22" stroke-width="2"/><path d="M6 4h12l-3 4 3 4H6z" fill="#2f7fd0" stroke="#fff" stroke-width=".8"/></svg>',
  scroll: '<svg width="90" height="80" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3" fill="#f0e0b0" stroke="#8a5a22" stroke-width="1.5"/><path d="M8 9h8M8 12h8M8 15h5" stroke="#8a5a22" stroke-width="1.3"/></svg>',
};
function modalOpen() { return mapOn === false ? true : ['vic', 'dft', 'story', 'ev', 'battle', 'army', 'rs'].some(id => { const e = $c(id); return e && e.style.display !== 'none' && e.style.display !== ''; }); }
function fireEvent() {
  const d = S.camp.done; const opts = ['chest', 'chest', 'recruits', 'relic']; if (armyN(S.army) > 0) opts.push('bandits', 'bandits'); const k = opts[Math.floor(Math.random() * opts.length)]; const ev = $c('ev');
  const card = (ico, t, p, btns) => { ev.innerHTML = `<div class="evc">${ico}<h3>${t}</h3><p>${p}</p><div style="display:flex;gap:8px;justify-content:center">${btns}</div></div>`; ev.style.display = 'flex'; sfx('alarm'); };
  const close = () => { ev.style.display = 'none'; S.nextEv = Date.now() + 60000 + Math.random() * 30000; save(); };
  if (k === 'chest') { card(ICO.chest, 'صندوق كنز!', 'اكتشف كشّافتك صندوقاً مدفوناً في الرمال.', '<button class="mb2" id="e1">افتحه</button>'); $c('e1').onclick = () => { const ks = RES.slice().sort(() => Math.random() - 0.5).slice(0, 2); const amt = 80 + 40 * d; const parts = ks.map(x => { S.res[x] = Math.min(cap() + 2000, S.res[x] + amt); return RI[x] + ' +' + amt; }); sfx('coin'); renderTop(); toast(parts.join('  ')); close(); }; }
  else if (k === 'recruits') { card(ICO.flag, 'متطوعون!', 'مجموعة من أهل الواحة تطلب الانضمام إلى جيشك.', '<button class="mb2" id="e1">رحّب بهم</button>'); $c('e1').onclick = () => { const room = armyCap() - armyN(S.army) - trainN(); const n = Math.max(0, Math.min(3, room)); if (n) { S.army[d >= 2 && Math.random() < 0.5 ? 'arc' : 'inf'] += n; toast('انضم ' + n + ' جنود'); sfx('done'); } else toast('المعسكر ممتلئ. ارقّ الثكنة'); close(); }; }
  else if (k === 'relic') { card(ICO.scroll, 'سيف قديم', 'وجدت نقشاً على سيف قديم يعلّمك فنّاً جديداً في القتال.', '<button class="mb2" id="e1">تعلّم</button>'); $c('e1').onclick = () => { addXP(40 + 10 * d); sfx('done'); toast('خبرة ' + HERO + ' +' + (40 + 10 * d)); close(); }; }
  else { const en = { inf: 2 + d, arc: Math.floor(d / 2), cav: 0, sie: 0 }; card(ICO.swords, 'لصوص الطريق!', 'عصابة تعترض قافلتك. قاتلهم لتحمي الغنائم.', '<button class="mb2" id="e1">قاتل</button><button class="mb2 g" id="e2">تجاهل</button>'); $c('e2').onclick = close; $c('e1').onclick = () => { ev.style.display = 'none'; const atk = { ...S.army }; const res = simulate(atk, en, { defBonus: 1, atkBonus: heroBonus() }); for (const u of UK) S.army[u] = res.a[u]; save(); showBattle({ title: res.winner === 'a' ? 'هزمت اللصوص!' : 'اللصوص هربوا بالغنيمة', res, left: 'جيشك', right: 'اللصوص', a: atk, d: en, loot: null, side: 'attack', onDone: () => { if (res.winner === 'a') { const l = grantLoot(0.5, 80 + 40 * d); addXP(20); toast('غنائم: ' + RES.map(x => RI[x] + ' ' + l[x]).join(' ')); sfx('coin'); } close(); } }); }; }
}
// ---------- الهدف الدائم ----------
function objUpdate() {
  const o = $c('obj'); if (!o) return; const nx = REG[S.camp.done]; let t, s = 'اللي بعدها';
  if (!nx) t = 'أعد المعارك لجمع الغنائم'; else if (S.camp.done === 0 && !(S.stat && S.stat.col) && armyN(S.army) >= 3) t = 'اضغط «' + nx.name + '» وهاجم'; else if (armyN(S.army) < recN(nx) && !(mapOn && S.camp.done === 0)) t = 'درّب ' + (recN(nx) - armyN(S.army)) + ' جنود ثم هاجم «' + nx.name + '»'; else t = 'هاجم «' + nx.name + '»';
  o.innerHTML = `<small>${s}</small><b>${t}</b>`;
}
// ---------- تشغيل ----------
const QP = new URLSearchParams(location.search);
function onResume() {
  cEnsure(); if (!$c('map')) return;
  const c = QP.get('cmp');
  if (c) { S.nextEv = Date.now() + 9e6; S.camp.intro = 1; showMap(REG[0]); setTimeout(() => { if (c === 'region') openRegion(REG[0]); else if (c === 'battle') regionBattle(REG[0]); else if (c === 'battle3') regionBattle(REG[Math.min(2, REG.length - 1)]); else if (c === 'vic') victory(REG[0]); else if (c === 'village') showVillage(); else if (c === 'story') { S.camp.intro = 0; playStory(SLIDES, () => showMap(REG[0])); } else if (c === 'story3') { S.camp.intro = 0; playStory(SLIDES, () => showMap(REG[0])); setTimeout(() => { const sk = $c('sk'); }, 2600); } }, 400); return; }
  if (!S.camp.intro) { S.camp.intro = 1; save(); playStory(SLIDES, () => showMap(REG[0])); } else showMap();
}

// ---------- اختبار توازن (للتطوير فقط) ----------
function simTest() {
  const out = [];
  for (const r of REG) {
    let w = 0, lost = 0, N = 200;
    for (let i = 0; i < N; i++) { const res = simulate({ ...r.rec }, { ...r.enemy }, { defBonus: r.def, atkBonus: 1.08 }); if (res.winner === 'a') w++; lost += armyN(r.rec) - armyN(res.a); }
    out.push(r.id + ':' + Math.round(w / N * 100) + '%/-' + (lost / N).toFixed(1) + '/' + recN(r));
  }
  document.title = 'SIM ' + out.join(' | ');
}
if (new URLSearchParams(location.search).get('sim') === '1') setTimeout(simTest, 600);
window.onResume = onResume;
(function () { const iv = setInterval(() => { if (typeof S === 'undefined' || !S || typeof terr === 'undefined' || !terr.length || typeof showBattle === 'undefined' || typeof sfx === 'undefined') return; clearInterval(iv); cssC(); document.body.append(...[mk('<div id="vic"></div>'), mk('<div id="dft"></div>'), mk('<div id="ev"></div>'), mk('<div id="story"></div>'), mk('<div id="obj"></div>')]); cEnsure(); buildMap();
  document.fonts && document.fonts.load("700 20px 'Amiri'") && document.fonts.load("400 20px 'Amiri'");
  setInterval(() => { if (window.__paused) return; cEnsure(); objUpdate(); if (mapOn && Date.now() > S.nextEv && !modalOpen()) fireEvent(); }, 1500); window.__campReady = true; if (window.__wantResume) { window.__wantResume = false; onResume(); } }, 150); })();
