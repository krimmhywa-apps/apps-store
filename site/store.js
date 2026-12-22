/* OmarTopia store — instant search + category filter with counts (no server) */
(function () {
  function norm(s) {
    return (s || '').toString().toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')   // tashkeel + tatweel
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })
      .replace(/\s+/g, ' ').trim();
  }

  var SYN = {
    'ألعاب': 'لعبة العاب لعب جيم game play',
    'قرآن': 'قران مصحف تلاوة اذكار',
    'أطفال': 'اطفال طفل تعليم تعلم قصص',
    'أدوات': 'ادوات اداة أداة tools اذان مواقيت',
    'سوق': 'سوق اعلانات مبوبة بيع شراء'
  };

  function init() {
    var q = document.getElementById('q');
    var cards = [].slice.call(document.querySelectorAll('[data-cat]'));
    if (!cards.length) return;
    var catsBox = document.querySelector('.cats');
    var current = 'الكل';

    // build category buttons when the page has none
    if (catsBox && !catsBox.querySelector('.cat')) {
      var seen = [];
      cards.forEach(function (c) {
        var v = c.dataset.cat;
        if (v && seen.indexOf(v) < 0) seen.push(v);
      });
      ['الكل'].concat(seen).forEach(function (name, i) {
        var b = document.createElement('button');
        b.className = 'cat' + (i === 0 ? ' on' : '');
        b.type = 'button';
        b.dataset.c = name;
        b.textContent = name;
        catsBox.appendChild(b);
      });
    }

    var counter = document.getElementById('qcount');
    if (!counter) {
      counter = document.createElement('p');
      counter.id = 'qcount';
      counter.style.cssText = 'font-size:13px;color:#6b7774;margin:0 0 10px';
      if (catsBox && catsBox.parentNode) catsBox.parentNode.insertBefore(counter, catsBox.nextSibling);
    }
    var empty = document.getElementById('qempty');
    if (!empty) {
      empty = document.createElement('p');
      empty.id = 'qempty';
      empty.className = 'empty';
      empty.style.cssText = 'display:none;text-align:center;color:#6b7774;padding:26px 0';
      empty.textContent = 'مفيش حاجة بالاسم ده. جرّب كلمة تانية زي «قرآن» أو «لعبة».';
      var grid = document.querySelector('.grid');
      if (grid && grid.parentNode) grid.parentNode.insertBefore(empty, grid.nextSibling);
    }

    function apply() {
      var t = norm(q ? q.value : '');
      var hay = {};
      var shown = 0;
      cards.forEach(function (c) {
        var okC = current === 'الكل' || c.dataset.cat === current;
        if (!hay[c.dataset.cat]) hay[c.dataset.cat] = norm(SYN[c.dataset.cat] || '');
        var okQ = !t || norm((c.dataset.q || '') + ' ' + c.textContent + ' ' + (SYN[c.dataset.cat] || '')).indexOf(t) > -1;
        var show = okC && okQ;
        c.style.display = show ? '' : 'none';
        if (show) shown++;
      });
      empty.style.display = shown ? 'none' : '';
      counter.textContent = shown === cards.length
        ? cards.length + ' عنصر متاح'
        : 'ظهر ' + shown + ' من ' + cards.length;
    }

    // counts on the category buttons
    var counts = {};
    cards.forEach(function (c) { counts[c.dataset.cat] = (counts[c.dataset.cat] || 0) + 1; });
    [].forEach.call(document.querySelectorAll('.cat'), function (b) {
      if (b.querySelector('.cnt')) return;
      var n = b.dataset.c === 'الكل' ? cards.length : (counts[b.dataset.c] || 0);
      if (n === 0) { b.style.display = 'none'; return; }
      var s = document.createElement('span');
      s.className = 'cnt';
      s.textContent = n;
      s.style.cssText = 'font-size:11px;opacity:.65;margin-inline-start:5px';
      b.appendChild(s);
      b.addEventListener('click', function () {
        [].forEach.call(document.querySelectorAll('.cat'), function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        current = b.dataset.c;
        apply();
      });
    });

    if (q) {
      q.addEventListener('input', apply);
      q.addEventListener('search', apply);
    }
    apply();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
