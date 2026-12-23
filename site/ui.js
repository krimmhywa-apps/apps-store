/* OmarTopia store UI behaviour: search, category chips, install tracking */
(function () {
  function norm(s) {
    return (s || '').toString().toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })
      .replace(/\s+/g, ' ').trim();
  }
  var SYN = {
    'ألعاب': 'لعبة العاب لعب جيم game', 'قرآن': 'قران مصحف تلاوة اذكار',
    'أطفال': 'اطفال طفل تعليم قصص', 'أدوات': 'ادوات اداة tools اذان مواقيت',
    'سوق': 'سوق اعلانات مبوبة'
  };

  function store() {
    try { return JSON.parse(localStorage.getItem('ot_installs') || '[]'); } catch (e) { return []; }
  }
  function save(list) {
    try { localStorage.setItem('ot_installs', JSON.stringify(list.slice(0, 60))); } catch (e) { }
  }

  function wireInstall() {
    document.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-install]');
      if (!b) return;
      var card = b.closest('[data-name]') || b.closest('.card');
      var name = b.getAttribute('data-name') ||
        (card && card.querySelector('h3') ? card.querySelector('h3').textContent : b.getAttribute('data-install'));
      var icon = b.getAttribute('data-icon') || (card && card.querySelector('img') ? card.querySelector('img').getAttribute('src') : '');
      var list = store().filter(function (x) { return x.id !== b.getAttribute('data-install'); });
      list.unshift({ id: b.getAttribute('data-install'), name: name, icon: icon, ts: Date.now() });
      save(list);
      b.textContent = 'بيتجهّز…';
      b.classList.add('ghost');
      setTimeout(function () { window.location.href = b.getAttribute('data-href'); }, 150);
    });
  }

  function wireList() {
    var list = document.getElementById('list');
    if (!list) return;
    var cards = [].slice.call(list.querySelectorAll('[data-cat]'));
    var q = document.getElementById('q');
    var counter = document.getElementById('qcount');
    var empty = document.getElementById('empty');
    var current = 'الكل';
    function apply() {
      var t = norm(q ? q.value : '');
      var shown = 0;
      cards.forEach(function (c) {
        var okC = current === 'الكل' || c.getAttribute('data-cat') === current;
        var text = (c.getAttribute('data-q') || '') + ' ' + c.textContent + ' ' + (SYN[c.getAttribute('data-cat')] || '');
        var okQ = !t || norm(text).indexOf(t) > -1;
        var show = okC && okQ;
        c.style.display = show ? '' : 'none';
        if (show) shown++;
      });
      if (empty) empty.style.display = shown ? 'none' : '';
      if (counter) counter.textContent = shown === cards.length ? cards.length + ' تطبيق متاح' : 'ظهر ' + shown + ' من ' + cards.length;
    }
    [].forEach.call(document.querySelectorAll('.chip'), function (ch) {
      ch.addEventListener('click', function () {
        [].forEach.call(document.querySelectorAll('.chip'), function (x) { x.classList.remove('on'); });
        ch.classList.add('on');
        current = ch.getAttribute('data-cat');
        apply();
      });
    });
    if (q) { q.addEventListener('input', apply); q.addEventListener('search', apply); }
    apply();
  }

  function renderMine() {
    var box = document.getElementById('mine');
    if (!box) return;
    var list = store();
    if (!list.length) return;
    var rows = list.map(function (x) {
      return '<a class="card" href="/app/' + x.id + '/">' +
        (x.icon ? '<img class="ic" src="' + x.icon + '" alt="" loading="lazy">' : '') +
        '<div class="body"><h3>' + (x.name || x.id) + '</h3><p>نزّلته ' + new Date(x.ts).toLocaleDateString('ar-EG') + '</p>' +
        '<div class="meta"><span class="tag">نزّلته</span></div></div>' +
        '<span class="install ghost">فتح</span></a>';
    }).join('');
    box.innerHTML = '<div class="sec"><h2>على جهازك</h2></div><div class="list">' + rows + '</div>';
  }


  function wireTopNav() {
    var bar = document.querySelector('.appbar .row');
    if (!bar || document.querySelector('.topnav')) return;
    var items = [['/', 'الرئيسية'], ['/sections/', 'الأقسام'], ['/downloads/', 'التحميلات'], ['/updates/', 'التحديثات']];
    var p = window.location.pathname.replace(/\/index\.html$/, '/');
    var nav = document.createElement('nav');
    nav.className = 'topnav';
    items.forEach(function (it) {
      var a = document.createElement('a');
      a.href = it[0]; a.textContent = it[1];
      if (it[0] === '/' ? p === '/' : p.indexOf(it[0]) === 0) a.className = 'on';
      nav.appendChild(a);
    });
    bar.appendChild(nav);
  }

  function init() { wireInstall(); wireList(); renderMine(); wireTopNav(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
