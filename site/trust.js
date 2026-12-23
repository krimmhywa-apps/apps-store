(function () {
  var me = document.currentScript;
  var appId = me && me.getAttribute('data-app');
  if (!appId) return;

  var LV = { danger: 'حساس', ads: 'تتبّع', note: 'ملحوظ', net: 'شبكة', sys: 'داخلي' };
  var NOTES = {
    qurani: 'التطبيق ده أصلاً مبيطلبش إذن إنترنت، شغال أوفلاين بالكامل، وعشان كده مفيش إعلانات جوّاه.',
    rafeeq: 'الميكروفون عشان تسجّل تلاوتك وتقارنها بالقراءة. مفيش كاميرا ولا موقع ولا رسائل ولا ملفات.',
    muslim: 'الأذونات كلها إنترنت وإعلانات واهتزاز. مفيش كاميرا ولا موقع ولا رسائل.',
    kids: 'الأذونات كلها إنترنت وإعلانات. مفيش كاميرا ولا موقع ولا رسائل ولا ملفات.',
    stories: 'الأذونات كلها إنترنت وإعلانات. مفيش كاميرا ولا موقع ولا رسائل ولا ملفات.',
    puzzles: 'الأذونات كلها إنترنت وإعلانات. مفيش كاميرا ولا موقع ولا رسائل ولا ملفات.',
    pharaoh: 'الأذونات كلها إنترنت وإعلانات. مفيش كاميرا ولا موقع ولا رسائل ولا ملفات.',
    qarya: 'الأذونات كلها إنترنت وإعلانات. مفيش كاميرا ولا موقع ولا رسائل ولا ملفات.',
    grill: 'الأذونات كلها إنترنت وإعلانات واهتزاز. مفيش كاميرا ولا موقع ولا رسائل.',
    floodwall: 'الأذونات كلها إنترنت وإعلانات. مفيش كاميرا ولا موقع ولا رسائل ولا ملفات.',
    sandsort: 'الأذونات كلها إنترنت وإعلانات. مفيش كاميرا ولا موقع ولا رسائل ولا ملفات.'
  };

  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function bytes(n) {
    var mb = n / (1024 * 1024);
    return (mb >= 1 ? mb.toFixed(2) + ' ميجا' : Math.round(n / 1024) + ' كيلو') +
      ' (' + n.toLocaleString('en-US') + ' بايت)';
  }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  fetch('/data/apps.json', { cache: 'no-cache' })
    .then(function (r) { return r.json(); })
    .then(function (data) {
      var app = (data.apps || []).filter(function (a) { return a.id === appId; })[0];
      if (!app) return;
      var card = el('div', 'trustcard');
      card.id = 'trust';

      var h = '<h2>بيانات الثقة</h2><div class="tstats">' +
        '<div><b>حجم الملف</b><span>' + esc(bytes(app.size)) + '</span></div>' +
        '<div><b>رقم النسخة</b><span>' + esc(app.version) + ' (كود ' + esc(app.version_code) + ')</span></div>' +
        '<div><b>يتطلب أندرويد</b><span>' + esc(app.min_android) + ' وأحدث</span></div>' +
        '<div><b>تاريخ النسخة</b><span>' + esc(app.updated || 'غير معروف') + '</span></div>' +
        '<div><b>اسم الحزمة</b><span class="pkg" dir="ltr">' + esc(app.package) + '</span></div>' +
        '<div><b>آخر فحص للملف</b><span>' + esc((data.generated_at || '').slice(0, 10)) + '</span></div>' +
        '</div>' +
        '<div class="fp"><b>بصمة الملف (SHA-256): لو اختلفت حرف واحد يبقى الملف اتغيّر</b>' +
        '<code id="fphash">' + esc(app.sha256) + '</code>' +
        '<button type="button" id="fpcopy">انسخ البصمة</button></div>' +
        '<p class="fphint">نزّل الملف من الزرار اللي فوق، وبعدين قارن البصمة بأي أداة بصمات. لو مطابقة، يبقى الملف اللي عندك هو نفسه اللي في المتجر بالحرف.</p>' +
        '<h2>الأذونات اللي بيطلبها التطبيق</h2>' +
        '<p class="psum">' + esc(app.permissions_summary) + '، إجمالي ' + arNum(app.permissions.length) + ' إذن.</p><ul class="perms">';

      var order = { danger: 0, ads: 1, note: 2, net: 3, sys: 4 };
      app.permissions.slice().sort(function (a, b) { return order[a.level] - order[b.level]; }).forEach(function (p) {
        h += '<li class="lvl-' + esc(p.level) + '"><div><span>' + esc(p.ar) + '</span>' +
          '<span class="pcode">' + esc(p.code) + '</span></div>' +
          '<span class="lv">' + esc(LV[p.level] || p.level) + '</span></li>';
      });
      h += '</ul>';
      if (NOTES[app.id]) h += '<p class="permnote">' + esc(NOTES[app.id]) + '</p>';

      if (app.releases && app.releases.length) {
        h += '<h2>تاريخ النسخ</h2><table class="vtable"><thead><tr><th>النسخة</th><th>التاريخ</th><th>الحجم</th><th>البصمة (أول ١٢)</th></tr></thead><tbody>';
        app.releases.forEach(function (r) {
          h += '<tr' + (r.current ? ' class="cur"' : '') + '><td>' + esc(r.version) +
            (r.current ? '<span class="vbadge">الحالية</span>' : '') + '</td>' +
            '<td>' + esc(r.date) + '</td><td>' + esc(bytes(r.size)) + '</td>' +
            '<td dir="ltr">' + esc((r.sha256 || '').slice(0, 12)) + '</td></tr>';
        });
        h += '</tbody></table>';
      }
      card.innerHTML = h;

      var slot = document.getElementById('trust-slot');
      if (slot) { slot.appendChild(card); }
      else {
      var hero = document.querySelector('.heroapp') || document.querySelector('.hero') || document.querySelector('.wrap');
      if (hero && hero.parentNode) hero.parentNode.insertBefore(card, hero.nextSibling);
      else document.body.appendChild(card);
      }

      var btn = document.getElementById('fpcopy');
      if (btn) btn.addEventListener('click', function () {
        var txt = app.sha256;
        function ok() { btn.textContent = 'اتنسخت ✓'; btn.className = 'done'; setTimeout(function () { btn.textContent = 'انسخ البصمة'; btn.className = ''; }, 2200); }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, fallback);
        else fallback();
        function fallback() {
          var t = document.createElement('textarea'); t.value = txt; document.body.appendChild(t);
          t.select(); try { document.execCommand('copy'); ok(); } catch (e) { btn.textContent = 'حدّد البصمة بصباعك'; }
          document.body.removeChild(t);
        }
      });

      var dl = document.querySelector('a.btn[href^="/d/"]') || document.querySelector('.cta');
      if (dl && !document.querySelector('a[href="#trust"]')) {
        var a = el('a', 'btn alt', '🔒 الأذونات والبصمة');
        a.href = '#trust';
        if (dl.parentNode) dl.parentNode.insertBefore(a, dl.nextSibling);
      }
    })
    .catch(function () { /* silent: page still works without the block */ });
})();
