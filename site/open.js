/* OmarTopia — render the open-source catalogue inside the store shell */
(function () {
  var APPS = window.OPEN_APPS || [];
  function norm(s) {
    return (s || '').toString().toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[ؤ]/g, 'و').replace(/[ئ]/g, 'ي').replace(/\s+/g, ' ').trim();
  }
  function mb(n) { var m = n / 1048576; return m >= 1 ? m.toFixed(1) + ' ميجا' : Math.round(n / 1024) + ' كيلو'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function card(a) {
    var chips = '';
    if (a.danger) chips += '<span class="tag" style="background:#fdf0ee;color:#b03a2b">' + a.danger + ' إذن حساس</span>';
    else chips += '<span class="tag">مفيش أذونات حساسة</span>';
    if (a.ads) chips += '<span class="tag" style="background:#fdf9ee;color:#8a6410">' + a.ads + ' تتبّع</span>';
    return '<div class="card" data-cat="' + esc(a.category) + '" data-q="' + esc(a.name + ' ' + a.summary + ' ' + a.category) + '">' +
      '<div class="body"><h3>' + esc(a.name) + '</h3><p>' + esc(a.summary) + '</p>' +
      '<div class="meta"><span class="tag">' + esc(a.category) + '</span><span>' + mb(a.size) + '</span>' +
      '<span>v' + esc(a.version) + '</span>' + chips + '</div></div>' +
      '<a class="install" href="' + esc(a.page) + '" rel="nofollow noopener" target="_blank">تحميل</a></div>';
  }

  function init() {
    var list = document.getElementById('list');
    if (!list) return;
    list.innerHTML = APPS.map(card).join('');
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
        var okQ = !t || norm(c.getAttribute('data-q')).indexOf(t) > -1;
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
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
