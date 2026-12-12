// مكافأة يومية بسلسلة أيام (٧ أيام)، بتتفتح مرة في اليوم لما اللعبة تشتغل
(function () {
  const DAYK = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
  const prevDay = (k) => { const y = Math.floor(k / 10000), m = Math.floor(k / 100) % 100 - 1, d = k % 100; const p = new Date(y, m, d - 1); return p.getFullYear() * 10000 + (p.getMonth() + 1) * 100 + p.getDate(); };
  const BASE = { food: 120, wood: 120, stone: 60, gold: 25 };
  const MUL = [1, 1.3, 1.6, 2, 2.4, 2.8, 4];
  function css() { if (document.getElementById('dlyCss')) return; const s = document.createElement('style'); s.id = 'dlyCss'; s.textContent = `
#dly{position:absolute;inset:0;z-index:30;display:none;align-items:center;justify-content:center;background:#000b;padding:18px}
#dly .bx{width:100%;max-width:360px;background:linear-gradient(#3a2a1c,#1f150c);border:2px solid #b98b3e;border-radius:18px;padding:16px 14px 14px;text-align:center;box-shadow:0 10px 40px #000a;color:#f6e9c8;animation:dlyp .35s ease-out}
@keyframes dlyp{from{transform:scale(.88);opacity:0}to{transform:none;opacity:1}}
#dly h2{margin:0 0 2px;font:900 22px Cairo,Tahoma;color:#ffd34a;text-shadow:0 2px 0 #6a4408}
#dly p{margin:2px 0 10px;font:600 13px Cairo,Tahoma;color:#e6d3a6}
#dly .days{display:flex;gap:5px;justify-content:center;margin:6px 0 12px;direction:rtl}
#dly .days i{flex:1;max-width:42px;border-radius:9px;padding:5px 0;font:800 11px Cairo,Tahoma;font-style:normal;background:#2a1d12;border:1px solid #5a4226;color:#a89268}
#dly .days i.on{background:linear-gradient(#ffd34a,#e0a21c);color:#3a2306;border-color:#fff3c0}
#dly .days i.now{outline:2px solid #fff3c0}
#dly .rw{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:6px 0 14px}
#dly .rw span{background:#00000055;border:1px solid #b98b3e66;border-radius:12px;padding:6px 10px;font:800 15px Cairo,Tahoma;display:flex;gap:5px;align-items:center;direction:rtl}
#dly button{width:100%;border:0;border-radius:14px;padding:12px;font:900 17px Cairo,Tahoma;color:#3a2306;background:linear-gradient(#ffd34a,#e0a21c);box-shadow:0 3px 0 #8a5a0c}`; document.head.appendChild(s); }
  function show(streak, rw) {
    css(); let d = document.getElementById('dly'); if (!d) { d = document.createElement('div'); d.id = 'dly'; document.body.appendChild(d); }
    const idx = (streak - 1) % 7;
    d.innerHTML = `<div class="bx"><h2>${idx === 6 ? 'صندوق اليوم السابع' : 'مكافأة اليوم'}</h2><p>${streak > 1 ? 'أنت داخل ' + streak + ' يوم ورا بعض، كمّل وكل يوم المكافأة بتكبر' : 'ادخل كل يوم وخد مكافأة بتكبر يوم بعد يوم'}</p>
<div class="days">${[1, 2, 3, 4, 5, 6, 7].map(n => `<i class="${n <= idx + 1 ? 'on' : ''} ${n === idx + 1 ? 'now' : ''}">${n}</i>`).join('')}</div>
<div class="rw">${RES.map(k => `<span>${RI[k]} +${rw[k]}</span>`).join('')}</div><button id="dlyGo">خد المكافأة</button></div>`;
    d.style.display = 'flex'; window.sfx && sfx('coin');
    document.getElementById('dlyGo').onclick = () => { d.style.display = 'none'; window.sfx && sfx('click'); if (typeof renderTop === 'function') renderTop(); };
  }
  function check() {
    if (typeof S === 'undefined' || !S || !S.res || window.__paused !== false) return;
    if (document.getElementById('walk') || document.getElementById('bt2')) return;
    for (const id of ['story', 'vic', 'dft', 'ev', 'rs']) { const e = document.getElementById(id); if (e && e.style.display && e.style.display !== 'none') return; }
    const today = DAYK(); S.daily = S.daily || { d: 0, s: 0 };
    if (S.daily.d === today) return;
    const streak = S.daily.d && prevDay(today) === S.daily.d ? S.daily.s + 1 : 1;
    const m = MUL[(streak - 1) % 7], rw = {};
    for (const k of RES) { rw[k] = Math.round(BASE[k] * m); S.res[k] = (S.res[k] || 0) + rw[k]; }
    S.daily = { d: today, s: streak }; save(); show(streak, rw);
  }
  setInterval(check, 2000);
})();
