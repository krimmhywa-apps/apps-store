/* قرآني — تصميم Prayer Now: هيرو غروب، أيقونات ملونة، كروت بيضاء */
'use strict';

/* ---------- helpers ---------- */
const AR = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
const ar = (v) => String(v).replace(/[0-9]/g, (d) => AR[+d]);
const pad2 = (n) => (n < 10 ? '0' + n : '' + n);
const $ = (sel, root = document) => root.querySelector(sel);

/* ---------- أيقونات ملونة: شبكة ٤٨، رسمة واحدة لكل معنى ---------- */
const C = { teal:'#2A7F72', deep:'#1A5C54', dark:'#123F3A', gold:'#E3A93E', goldL:'#F5C766',
  orange:'#EF8B4B', blue:'#4A93B8', purple:'#6E5AA8', red:'#D9534F', cream:'#F7E8C8', mint:'#D3E8E1' };

const ICONS = {
  mushaf: `<path d="M24 15.5c-3.8-3-8.6-4.2-14.5-4.2v23.4c5.9 0 10.7 1.2 14.5 4.2 3.8-3 8.6-4.2 14.5-4.2V11.3c-5.9 0-10.7 1.2-14.5 4.2Z" fill="${C.cream}" stroke="${C.deep}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M24 15.5v23.4" stroke="${C.deep}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M15 20.5h5M15 25.5h5M28 20.5h5M28 25.5h5" stroke="${C.gold}" stroke-width="2" stroke-linecap="round"/>
    <path d="M31 11.3v11l-2.4-2.2-2.4 2.2v-11z" fill="${C.gold}"/>`,
  stack: `<rect x="9" y="11" width="26" height="8" rx="4" fill="${C.teal}"/>
    <rect x="9" y="21" width="20" height="8" rx="4" fill="${C.blue}"/>
    <rect x="9" y="31" width="30" height="8" rx="4" fill="${C.gold}"/>
    <circle cx="38" cy="25" r="3.4" fill="${C.goldL}"/>`,
  sunrise: `<circle cx="24" cy="27" r="8" fill="${C.goldL}" stroke="${C.gold}" stroke-width="2.4"/>
    <path d="M8 36h32" stroke="${C.teal}" stroke-width="3" stroke-linecap="round"/>
    <path d="M24 8.5v5.5M12.5 13l3.6 3.6M35.5 13 31.9 16.6" stroke="${C.orange}" stroke-width="3" stroke-linecap="round"/>
    <path d="M11 41h26" stroke="${C.mint}" stroke-width="3" stroke-linecap="round"/>`,
  moon: `<path d="M33.5 31.5A12.5 12.5 0 1 1 21 10.4a9.9 9.9 0 0 0 12.5 21.1Z" fill="${C.purple}" stroke="#4C3C80" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M35 11.5l1.7 4.2 4.2 1.7-4.2 1.7-1.7 4.2-1.7-4.2-4.2-1.7 4.2-1.7z" fill="${C.goldL}"/>`,
  bed: `<path d="M7 36h34" stroke="${C.deep}" stroke-width="3" stroke-linecap="round"/>
    <path d="M11 36V25.5a4.5 4.5 0 0 1 4.5-4.5h17A4.5 4.5 0 0 1 37 25.5V36" fill="${C.mint}" stroke="${C.deep}" stroke-width="2.4"/>
    <path d="M11 30.5h26" stroke="${C.deep}" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M15 21h7v5.5h-7z" fill="#fff" stroke="${C.deep}" stroke-width="2"/>
    <path d="M36 15.5A5.4 5.4 0 1 1 30.4 9a4.3 4.3 0 0 0 5.6 6.5Z" fill="${C.purple}"/>`,
  mat: `<path d="M12 39V20a12 12 0 0 1 24 0v19z" fill="${C.teal}" stroke="${C.deep}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M18 39V21.5a6 6 0 0 1 12 0V39" fill="none" stroke="${C.goldL}" stroke-width="2.6"/>
    <path d="M8 39h32" stroke="${C.deep}" stroke-width="3" stroke-linecap="round"/>`,
  mosque: `<path d="M4 15h4v25H4zM40 15h4v25h-4z" fill="${C.teal}"/>
    <path d="M6 15 4 10l-2 5zM42 15l2-5 2 5z" fill="${C.gold}"/>
    <path d="M24 8.5c-1.6 2-9 7-9 12.5h18c0-5.5-7.4-10.5-9-12.5Z" fill="${C.teal}" stroke="${C.deep}" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M24 5.5v3" stroke="${C.gold}" stroke-width="2.6" stroke-linecap="round"/>
    <rect x="9.5" y="21" width="29" height="19" rx="2.5" fill="${C.mint}" stroke="${C.deep}" stroke-width="2.2"/>
    <path d="M18.5 40V30a5.5 5.5 0 0 1 11 0v10z" fill="${C.deep}"/>
    <path d="M7 40h34" stroke="${C.deep}" stroke-width="3" stroke-linecap="round"/>`,
  clock: `<circle cx="24" cy="24" r="15.5" fill="#fff" stroke="${C.teal}" stroke-width="3"/>
    <path d="M24 14.5V24l6.5 4" stroke="${C.gold}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="24" cy="24" r="2.2" fill="${C.teal}"/>`,
  compass: `<circle cx="24" cy="24" r="15.5" fill="#fff" stroke="${C.teal}" stroke-width="3"/>
    <path d="M31 17l-5.2 9.8L17 31l5.2-9.8z" fill="${C.gold}" stroke="${C.gold}" stroke-width="1.6" stroke-linejoin="round"/>
    <circle cx="24" cy="24" r="2.4" fill="${C.deep}"/>`,
  beads: `<g fill="${C.teal}"><circle cx="24" cy="10" r="4.4"/><circle cx="36" cy="15" r="4.4"/><circle cx="40" cy="26" r="4.4"/>
    <circle cx="34" cy="36" r="4.4"/><circle cx="22" cy="39.5" r="4.4"/><circle cx="11" cy="34" r="4.4"/>
    <circle cx="8" cy="22" r="4.4"/><circle cx="13" cy="12" r="4.4"/></g>
    <circle cx="24" cy="24" r="5.4" fill="${C.goldL}" stroke="${C.gold}" stroke-width="2"/>`,
  calendar: `<rect x="8" y="12" width="32" height="28" rx="6" fill="#fff" stroke="${C.deep}" stroke-width="2.6"/>
    <path d="M8 21h32" stroke="${C.deep}" stroke-width="2.4"/>
    <path d="M8 18a6 6 0 0 1 6-6h20a6 6 0 0 1 6 6v3H8z" fill="${C.teal}"/>
    <path d="M17 8v5M31 8v5" stroke="${C.deep}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="17" cy="28" r="2" fill="${C.gold}"/><circle cx="24" cy="28" r="2" fill="${C.gold}"/>
    <circle cx="31" cy="28" r="2" fill="${C.gold}"/><circle cx="17" cy="35" r="2" fill="${C.mint}"/>
    <circle cx="24" cy="35" r="2" fill="${C.mint}"/>`,
  star: `<path d="M24 6c2 6 4 8 10 10-6 2-8 4-10 10-2-6-4-8-10-10 6-2 8-4 10-10Z" fill="${C.goldL}" stroke="${C.gold}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M34 30c1 3 2 4 5 5-3 1-4 2-5 5-1-3-2-4-5-5 3-1 4-2 5-5Z" fill="${C.teal}"/>`,
  pin: `<path d="M24 41s11-10 11-19a11 11 0 0 0-22 0c0 9 11 19 11 19Z" fill="${C.teal}" stroke="${C.deep}" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="24" cy="21.5" r="4.2" fill="${C.goldL}"/>`,
  search: `<circle cx="22" cy="22" r="11" stroke="${C.teal}" stroke-width="3"/>
    <path d="M30.5 30.5 39 39" stroke="${C.teal}" stroke-width="3.2" stroke-linecap="round"/>`,
  back: `<path d="M20 12l12 12-12 12" stroke="${C.deep}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  next: `<path d="M28 12 16 24l12 12" stroke="${C.deep}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  check: `<path d="M11 25l9 9 17-18" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`,
  plus: `<path d="M24 12v24M12 24h24" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>`,
  minus: `<path d="M12 24h24" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>`,
  refresh: `<path d="M38 24a14 14 0 1 1-4.2-10" stroke="currentColor" stroke-width="3" stroke-linecap="round" fill="none"/>
    <path d="M39 8v8h-8" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  share: `<circle cx="14" cy="24" r="4.5" fill="${C.teal}"/><circle cx="34" cy="13" r="4.5" fill="${C.gold}"/>
    <circle cx="34" cy="35" r="4.5" fill="${C.blue}"/>
    <path d="M18 22l12-7M18 26l12 7" stroke="${C.deep}" stroke-width="2.4"/>`,
  info: `<circle cx="24" cy="24" r="15.5" fill="#fff" stroke="${C.teal}" stroke-width="3"/>
    <path d="M24 21v10" stroke="${C.teal}" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="24" cy="15.5" r="2.2" fill="${C.gold}"/>`,
  gear: `<circle cx="24" cy="24" r="6.5" fill="#fff" stroke="${C.teal}" stroke-width="3"/>
    <path d="M24 7v4M24 37v4M7 24h4M37 24h4M12 12l3 3M33 33l3 3M36 12l-3 3M15 33l-3 3" stroke="${C.teal}" stroke-width="3" stroke-linecap="round"/>`,
  home: `<path d="M9 22 24 9l15 13v14a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3z" fill="${C.mint}" stroke="${C.teal}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M19 39V27h10v12" fill="${C.goldL}" stroke="${C.deep}" stroke-width="2.4"/>`,
  kaaba: `<rect x="14" y="12" width="20" height="24" rx="2.5" fill="${C.dark}" stroke="${C.deep}" stroke-width="2.2"/>
    <rect x="14" y="20" width="20" height="4" fill="${C.gold}"/>
    <rect x="21" y="29" width="6" height="7" fill="${C.goldL}"/>`,
  book: `<path d="M24 15.5c-3.8-3-8.6-4.2-14.5-4.2v23.4c5.9 0 10.7 1.2 14.5 4.2 3.8-3 8.6-4.2 14.5-4.2V11.3c-5.9 0-10.7 1.2-14.5 4.2Z" fill="${C.cream}" stroke="${C.deep}" stroke-width="2.6" stroke-linejoin="round"/><path d="M24 15.5v23.4" stroke="${C.deep}" stroke-width="2.4"/>`
};
const icon = (name, cls = '') => `<svg class="${cls}" viewBox="0 0 48 48" fill="none" aria-hidden="true">${ICONS[name] || ''}</svg>`;

/* ---------- خلفية الهيرو: شمس + سحاب + أفق المدينة ---------- */
const SKYART = `<svg class="hero__sun" viewBox="0 0 200 200" aria-hidden="true">
  <defs>
    <radialGradient id="sunG" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#FFF8E2"/><stop offset="34%" stop-color="#FFE1A0"/><stop offset="62%" stop-color="#FBC169" stop-opacity=".5"/><stop offset="100%" stop-color="#F9A94F" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="100" cy="100" r="100" fill="url(#sunG)"/>
  <circle cx="100" cy="100" r="40" fill="#FFE7AE" opacity=".9"/>
</svg>
<svg class="hero__clouds" viewBox="0 0 400 60" aria-hidden="true">
  <g fill="#FFFFFF" opacity=".10">
    <ellipse cx="292" cy="24" rx="44" ry="8"/><ellipse cx="312" cy="18" rx="24" ry="6"/>
    <ellipse cx="196" cy="12" rx="30" ry="6"/>
  </g>
</svg>
<svg class="hero__sky" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">
  <g fill="#0E3A36" opacity=".95">
    <path d="M0 60v-16h18v-8h22v8h16v-14h24v14h14v-6h22v6h12v-12h20v12h14v-9h18v9h10v-13h22v13h16v-8h20v8h12v-11h20v11h14v-7h20v7h12v-14h22v14z"/>
    <path d="M246 60v-26a34 26 0 0 1 68 0z"/>
    <path d="M280 34v-7" stroke="#0E3A36" stroke-width="3" stroke-linecap="round"/>
    <circle cx="280" cy="23" r="3.4"/>
    <path d="M232 60v-40h7v40zM322 60v-44h7v44z"/>
    <path d="M232 20l3.5-10 3.5 10zM322 16l3.5-10 3.5 10z"/>
    <path d="M120 60v-26l6-14 6 14v26zM170 60v-20l5-11 5 11v20z"/>
  </g>
</svg>`;

ICONS.sun = ICONS.sunrise;
ICONS.gear = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.56V21a2 2 0 1 1-4 0v-.11a1.7 1.7 0 0 0-1.11-1.56 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1H3a2 2 0 1 1 0-4h.11A1.7 1.7 0 0 0 4.6 8.94a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9a1.7 1.7 0 0 0 1-1.56V3a2 2 0 1 1 4 0v.11a1.7 1.7 0 0 0 1 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V9a1.7 1.7 0 0 0 1.56 1H21a2 2 0 1 1 0 4h-.11a1.7 1.7 0 0 0-1.49 1z"/></svg>`;
ICONS.moon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 15.2A8.6 8.6 0 0 1 9.1 3.8a8.7 8.7 0 1 0 11.4 11.4z"/><path d="M17.6 4.2l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z"/></svg>`;
ICONS.play = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.53.85l10-6.5a1 1 0 0 0 0-1.7l-10-6.5A1 1 0 0 0 8 5.5z"/></svg>`;
ICONS.bell = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>`;
ICONS.speaker = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>`;
/* ---------- state ---------- */
const DEFAULTS = {
  city: 'الإسكندرية',
  lat: 31.2001,
  lon: 29.9187,
  method: 'Egyptian',
  fontScale: 1,
  tasbih: { count: 0, target: 33, idx: 0 },
  adhkar: {},
  lastPage: 1,
  /* إعدادات التنبيه والأذان */
  preAlertOn: true,
  preAlert: 10,
  adhanOn: true,
  adhanSound: 'aaqib',
  adhanLen: 'full',
  duaOn: true,
  iqamaOn: true,
  iqamaOffset: 10,
  fridayOn: true,
  fridayDelay: 30
};
let S = load();
function load() {
  try { return Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem('qurani') || '{}')); }
  catch (e) { return Object.assign({}, DEFAULTS); }
}
function save() { try { localStorage.setItem('qurani', JSON.stringify(S)); } catch (e) {} }

let QURAN = null;   // {surahs, verses, pages, pageCount}
let ADHKAR = null;

const METHODS = [
  { id: 'Egyptian', label: 'الهيئة المصرية' },
  { id: 'UmmAlQura', label: 'أم القرى' },
  { id: 'MuslimWorldLeague', label: 'رابطة العالم الإسلامي' },
  { id: 'Karachi', label: 'جامعة العلوم بكراتشي' }
];

const PRAYERS = [
  { k: 'fajr', n: 'الفجر', i: 'moon' },
  { k: 'sunrise', n: 'الشروق', i: 'sunrise' },
  { k: 'dhuhr', n: 'الظهر', i: 'sun' },
  { k: 'asr', n: 'العصر', i: 'sun' },
  { k: 'maghrib', n: 'المغرب', i: 'moon' },
  { k: 'isha', n: 'العشاء', i: 'moon' }
];
const PRAYER_KEYS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
const TABLE_KEYS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

const VERSE_OF_DAY = [
  '2:286', '3:8', '3:139', '3:159', '3:173', '13:28', '14:7', '16:97',
  '17:80', '20:114', '25:74', '29:69', '39:53', '40:60', '94:5', '94:6', '103:3'
];

/* ---------- prayer times ---------- */
function coords() { return new adhan.Coordinates(S.lat, S.lon); }
function params() {
  const p = adhan.CalculationMethod[S.method]();
  p.madhab = adhan.Madhab.Shafi;
  return p;
}
function timesFor(date) {
  return new adhan.PrayerTimes(coords(), date, params());
}
function nextPrayer(now = new Date()) {
  const t = timesFor(now);
  for (const k of PRAYER_KEYS) if (t[k] > now) return { key: k, at: t[k], today: t };
  const tmr = timesFor(new Date(now.getTime() + 864e5));
  return { key: 'fajr', at: tmr.fajr, today: t, tomorrow: true };
}
function fmtClock(d) {
  let h = d.getHours(), m = d.getMinutes();
  const suf = h < 12 ? 'ص' : 'م';
  h = h % 12 || 12;
  return `${ar(h)}:${ar(pad2(m))} ${suf}`;
}
function fmtCountdown(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return `${ar(h)}:${ar(pad2(m))}:${ar(pad2(sec))}`;
}
function hijri(date = new Date()) {
  try {
    return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
  } catch (e) { return ''; }
}
function greg(date = new Date()) {
  try { return new Intl.DateTimeFormat('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' }).format(date); }
  catch (e) { return ''; }
}

/* ---------- quran helpers ---------- */
function verse(s, a) { return QURAN.verses[s - 1][a - 1]; }
/* نص تنزيل بيحط البسملة في أول الآية الأولى من كل سورة؛ بنفصلها للعرض بس،
   والنص نفسه ما اتغيرش في الملف. */
function ayahText(s, a) {
  const t = verse(s, a);
  if (a === 1 && s !== 1 && s !== 9 && t.startsWith(QURAN.basmala)) {
    return t.slice(QURAN.basmala.length).replace(/^\s+/, '');
  }
  return t;
}
function surahName(s) { return QURAN.surahs[s - 1].name; }
function ayatWord(n) { return n === 1 ? 'آية' : n === 2 ? 'آيتان' : n <= 10 ? 'آيات' : 'آية'; }
function pageOf(s, a) {
  let cur = 1;
  for (const pg of QURAN.pages) {
    if (pg.s < s || (pg.s === s && pg.a <= a)) cur = pg.p; else break;
  }
  return cur;
}
function pageInfo(p) {
  const start = QURAN.pages[p - 1];
  const end = QURAN.pages[p] || null;
  const surahs = [];
  const last = end ? (end.a === 1 ? end.s - 1 : end.s) : 114;
  for (let s = start.s; s <= last; s++) surahs.push(s);
  return { start, end, surahs };
}
function verseOfDay() {
  const d = new Date();
  const doy = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5);
  const ref = VERSE_OF_DAY[doy % VERSE_OF_DAY.length];
  const [s, a] = ref.split(':').map(Number);
  return { s, a, text: verse(s, a) };
}
function adhkarText(item) {
  if (item.text) return item.text;
  if (item.sura) return QURAN.basmala + ' ' + QURAN.verses[item.sura - 1].map((t, i) => (i === 0 ? t.slice(QURAN.basmala.length).trim() : t)).join(' ');
  if (item.ref) {
    const [from, to] = item.ref.split('-');
    const [s1, a1] = from.split(':').map(Number);
    const [s2, a2] = (to || from).split(':').map(Number);
    const out = [];
    for (let a = a1; a <= a2; a++) out.push(ayahText(s1, a));
    return out.join(' ');
  }
  return '';
}

/* ---------- nav ---------- */
/* ---------- nav ---------- */
const TABS = [
  { id: 'home', label: 'الرئيسية', icon: 'home', route: '#/' },
  { id: 'mushaf', label: 'المصحف', icon: 'mushaf', route: '#/mushaf/1' },
  { id: 'adhkar', label: 'الأذكار', icon: 'sunrise', route: '#/adhkar' },
  { id: 'qibla', label: 'القبلة', icon: 'compass', route: '#/qibla' },
  { id: 'tasbih', label: 'السبحة', icon: 'beads', route: '#/tasbih' }
];

function renderTabbar(active) {
  const bar = $('#tabbar');
  bar.innerHTML = TABS.map((t) => `
    <a class="tab ${active === t.id ? 'is-active' : ''}" href="${t.route}">
      <span class="tab__ic">${icon(t.icon)}</span><span>${t.label}</span>
    </a>`).join('');
}

function topbar(title, sub, opts = {}) {
  return `<div class="topbar">
    <button class="iconbtn" onclick="history.length>1?history.back():location.hash='#/'">${icon('back')}</button>
    <div class="topbar__mid"><div class="topbar__title">${title}</div>${sub ? `<div class="topbar__sub">${sub}</div>` : ''}</div>
    ${opts.action || '<span class="iconbtn iconbtn--ghost"></span>'}
  </div>`;
}

/* ---------- views ---------- */
function viewHome() {
  const np = nextPrayer();
  const t = np.today;
  const vod = verseOfDay();
  const pInfo = PRAYERS.find((x) => x.k === np.key);
  const clock = fmtClock(np.at).split(' ');
  const strip = PRAYERS.map((p) => {
    const k = p.k;
    return `<div class="strip__cell ${np.key === k ? 'is-next' : ''}">
      ${icon(p.i)}<i>${p.n}</i><b>${fmtClock(t[k]).split(' ')[0]}</b></div>`;
  }).join('');
  const tools = [
    ['mushaf', 'المصحف', `#/mushaf/${S.lastPage}`],
    ['stack', 'السور', '#/surahs'],
    ['sunrise', 'الأذكار', '#/adhkar'],
    ['mosque', 'المواقيت', '#/prayer'],
    ['compass', 'القبلة', '#/qibla'],
    ['beads', 'السبحة', '#/tasbih'],
    ['moon', 'رمضان', '#/ramadan']
  ].map(([ic, label, href]) => `<a class="tool" href="${href}"><span class="tool__ic">${icon(ic)}</span><span>${label}</span></a>`).join('');

  return `
  <section class="screen">
    <header class="hero">
      ${SKYART}
      <div class="hero__top">
        <span class="brand"><i class="brand__mark"><img src="brand/logo-header.png" alt="قرآني"></i><b>قرآني</b></span>
        <span style="display:flex;align-items:center;gap:8px">
          <a class="iconbtn iconbtn--glass" href="#/settings" aria-label="الإعدادات">${icon('gear')}</a>
          <span class="citypill">${icon('pin')}${S.city}</span>
        </span>
      </div>
      <div class="hero__body">
        <p class="hero__label">الصلاة القادمة</p>
        <h1 class="hero__name">${pInfo.n}${np.tomorrow ? ' بكرة' : ''}</h1>
        <div class="hero__time">${clock[0]}<span>${clock[1]}</span></div>
        <div class="hero__cd"><span>باقي</span><b id="cd">${fmtCountdown(np.at - new Date())}</b></div>
      </div>
      <p class="hero__city">${greg()} · ${hijri()}</p>
    </header>

    <div class="strip">${strip}</div>

    <div class="page">
      <div class="tools">${tools}</div>

      <div class="sec"><h2>آية اليوم</h2><a href="#/surah/${vod.s}">السورة كاملة</a></div>
      <article class="vcard">
        <div class="vcard__inner">
          <p class="vcard__text">${ayahText(vod.s, vod.a)}</p>
          <p class="vcard__ref">سورة ${surahName(vod.s)} · الآية ${ar(vod.a)}</p>
        </div>
        <div class="vcard__foot">
          <a href="#/surah/${vod.s}">${icon('book')} اقرأ</a>
          <a href="#/mushaf/${pageOf(vod.s, vod.a)}">${icon('mushaf')} صفحة المصحف</a>
        </div>
      </article>

      <a class="feat" href="#/mushaf/${S.lastPage}">
        <div class="feat__head">
          <span class="feat__art">${icon('mushaf')}</span>
          <div class="feat__body"><h3>المصحف المصور</h3>
            <p>٦٠٤ صفحة بترتيب مصحف المدينة، تقراها زي الورق المطبوع بالظبط.</p></div>
        </div>
        <div class="btn-cta">افتح المصحف</div>
      </a>

      <a class="feat" href="#/adhkar/morning">
        <div class="feat__head">
          <span class="feat__art">${icon('sunrise')}</span>
          <div class="feat__body"><h3>أذكار الصباح</h3>
            <p>عدّاد لكل ذكر بيتحفظ لوحده، ولو قفلت التطبيق تكمل من نفس المكان.</p></div>
        </div>
        <div class="btn-cta">ابدأ الأذكار</div>
      </a>

      <p class="note">كل حاجة شغالة من غير نت بعد أول تحميل.<br><a href="#/about">عن التطبيق والمصادر</a></p>
    </div>
  </section>`;
}

function viewSurahs() {
  const rows = QURAN.surahs.map((s) => `
    <a class="srow" href="#/surah/${s.i}" data-name="${s.name}">
      <span class="srow__num">${ar(s.i)}</span>
      <span class="srow__main">
        <span class="srow__name">${s.name}</span>
        <span class="srow__meta">${s.type} · ${ar(s.ayat)} ${ayatWord(s.ayat)}</span>
      </span>
      <span class="srow__page">ص ${ar(pageOf(s.i, 1))}</span>
    </a>`).join('');
  return `
  <section class="screen">
    ${topbar('فهرس السور', `${ar(114)} سورة · ${ar(6236)} آية`)}
    <div class="search">${icon('search')}<input id="q" placeholder="دوّر على سورة" autocomplete="off"></div>
    <div class="slist" id="slist">${rows}</div>
    <p class="credit">النص: مشروع تنزيل — الرسم العثماني (tanzil.net)</p>
  </section>`;
}

function viewSurah(s) {
  const su = QURAN.surahs[s - 1];
  const scale = S.fontScale;
  const ayahs = QURAN.verses[s - 1].map((txt, i) => `
    <div class="ayah">
      <span class="ayah__num">${ar(i + 1)}</span>
      <p class="ayah__text" style="font-size:${Math.round(26 * scale)}px">${ayahText(s, i + 1)}</p>
    </div>`).join('');
  const basmala = (s !== 1 && s !== 9) ? `<p class="basmala">${QURAN.basmala}</p>` : '';
  return `
  <section class="screen">
    ${topbar('القراءة', `صفحة ${ar(pageOf(s, 1))}`,
      { action: `<a class="iconbtn" href="#/mushaf/${pageOf(s, 1)}">${icon('mushaf')}</a>` })}
    <div class="surahhead">
      <h1>سورة ${su.name}</h1>
      <p>${su.type} · ${ar(su.ayat)} ${ayatWord(su.ayat)} · ترتيب النزول ${ar(su.order)}</p>
    </div>
    ${basmala}
    <div class="ayahs" id="ayahs">${ayahs}</div>
    <div class="fontbar">
      <button id="fminus" aria-label="تصغير الخط">−</button>
      <span>حجم الخط</span>
      <button id="fplus" aria-label="تكبير الخط">+</button>
    </div>
    <p class="credit">النص: مشروع تنزيل — الرسم العثماني، منسوخ زي ما هو (tanzil.net)</p>
  </section>`;
}

function juzOf(p) {
  const st = QURAN.pages[p - 1];
  let j = 1;
  for (const x of QURAN.juzs) {
    if (x.s < st.s || (x.s === st.s && x.a <= st.a)) j = x.j; else break;
  }
  return j;
}

function viewMushaf(p) {
  p = Math.min(604, Math.max(1, p));
  S.lastPage = p; save();
  const info = pageInfo(p);
  const names = info.surahs.map((s) => surahName(s)).join(' · ');
  return `
  <section class="screen mushaf">
    <div class="mushaf__bar">
      <button class="iconbtn" onclick="location.hash='#/'">${icon('back')}</button>
      <div class="mushaf__mid"><b>${names}</b><span>الجزء ${ar(juzOf(p))} · صفحة ${ar(p)}</span></div>
      <a class="iconbtn" href="#/surah/${info.start.s}">${icon('book')}</a>
    </div>
    <div class="mushaf__stage">
      <img src="${pageURL(p)}" alt="صفحة ${p} من المصحف"
           onerror="this.closest('.mushaf__stage').classList.add('is-missing')">
      <div class="miss">
        <b>صفحة ${ar(p)}</b>
        <p>صور المصحف مش متاحة في نسخة التجربة دي. في نسخة المتجر الصفحات الـ٦٠٤ موجودة وبتشتغل أوفلاين.</p>
        <a class="btn-cta" href="#/surah/${info.start.s}">اقرا السورة نص</a>
      </div>
    </div>
    <div class="mushaf__foot">
      <div class="pager">
        <button ${p <= 1 ? 'disabled' : ''} onclick="location.hash='#/mushaf/${p - 1}'">${icon('back')}</button>
        <span>صفحة ${ar(p)} من ${ar(604)}</span>
        <button ${p >= 604 ? 'disabled' : ''} onclick="location.hash='#/mushaf/${p + 1}'">${icon('next')}</button>
      </div>
    </div>
  </section>`;
}

function viewAdhkar() {
  let totalAll = 0, totalDone = 0;
  ADHKAR.categories.forEach((c) => {
    totalAll += c.items.length;
    totalDone += c.items.filter((it, i) => (S.adhkar[c.id + ':' + i] || 0) >= it.count).length;
  });
  const pct = Math.round((totalDone / totalAll) * 100);
  const tiles = ADHKAR.categories.map((c) => {
    const done = c.items.filter((it, i) => (S.adhkar[c.id + ':' + i] || 0) >= it.count).length;
    return `<a class="adhtile" href="#/adhkar/${c.id}">
      <span class="adhtile__ic">${icon(c.icon)}</span>
      <span class="adhtile__txt"><b>${c.title}</b><span>${c.sub}</span></span>
    </a>`;
  }).join('');
  return `
  <section class="screen">
    ${topbar('الأذكار', 'صباح ومساء ونوم')}
    <div class="adhsum">
      <span class="adhsum__ring" style="--p:${pct}%"><b>${ar(pct)}%</b></span>
      <div class="adhsum__txt"><b>${ar(totalDone)} من ${ar(totalAll)} ذكر</b>
        <span>كمّل أذكارك وانت مطمن، العدّاد محفوظ</span></div>
    </div>
    <div class="adhtiles">${tiles}</div>
    <div class="tasbih-card">
      <div class="tasbih-card__head">
        <span class="tool__ic">${icon('beads')}</span>
        <div><h3>السبحة الإلكترونية</h3>
          <p>عدّاد بسيط بيحفظ رقمك، وتقدر تصفّره في أي وقت.</p></div>
      </div>
      <div class="btn-cta" style="margin-top:12px" onclick="location.hash='#/tasbih'">افتح السبحة</div>
    </div>
    <div class="tip"><span class="tip__ic">${icon('check')}</span>
      <p>عدّاد كل ذكر بيتحفظ لوحده، ولو قفلت التطبيق وفتحته تاني هتلاقيه زي ما هو.</p></div>
    <p class="credit">الأذكار مكتوبة عندنا من المصادر المعروفة، والآيات منسوخة من نص تنزيل.</p>
  </section>`;
}

function viewAdhkarCat(id) {
  const c = ADHKAR.categories.find((x) => x.id === id);
  if (!c) return `<section class="screen">${topbar('الأذكار')}<p class="empty">مش موجود</p></section>`;
  const done = c.items.filter((it, i) => (S.adhkar[id + ':' + i] || 0) >= it.count).length;
  const pct = Math.round((done / c.items.length) * 100);
  const items = c.items.map((it, i) => {
    const key = id + ':' + i;
    const n = S.adhkar[key] || 0;
    const isDone = n >= it.count;
    const label = it.label || (it.sura ? `سورة ${surahName(it.sura)}` : 'ذكر');
    return `<div class="dhikr ${isDone ? 'is-done' : ''}" data-key="${key}" data-count="${it.count}">
      <div class="dhikr__head">
        <span class="dhikr__label">${label}</span>
        <span class="dhikr__count">${ar(n)} من ${ar(it.count)}</span>
      </div>
      <p class="dhikr__text">${adhkarText(it)}</p>
      ${it.note ? `<p class="dhikr__note">${it.note}</p>` : ''}
      <div class="dhikr__foot">
        <button class="dhikr__tap ${isDone ? 'is-done' : ''}" data-tap="${key}">
          ${isDone ? icon('check') + ' تم' : 'اضغط للعد'}
        </button>
      </div>
    </div>`;
  }).join('');
  return `
  <section class="screen">
    ${topbar(c.title, `خلصت ${ar(done)} من ${ar(c.items.length)}`)}
    <div class="progress"><i style="width:${pct}%"></i></div>
    <div id="dhikrList">${items}</div>
    <p class="credit">الأذكار مكتوبة عندنا من المصادر المعروفة، والآيات منسوخة من نص تنزيل.</p>
  </section>`;
}

function viewPrayer() {
  const now = new Date();
  const t = timesFor(now);
  const np = nextPrayer(now);
  const npName = (PRAYERS.find((x) => x.k === np.key) || {}).n || '';
  const rows = PRAYERS.map((p) => `
    <div class="prow ${np.key === p.k ? 'is-next' : ''}">
      ${icon(p.i)}
      <span class="prow__name">${p.n}</span>
      <span class="prow__time">${fmtClock(t[p.k])}</span>
    </div>`).join('');

  const y = now.getFullYear(), mo = now.getMonth();
  const days = new Date(y, mo + 1, 0).getDate();
  let table = '';
  for (let d = 1; d <= days; d++) {
    const tt = timesFor(new Date(y, mo, d, 12, 0, 0));
    const cells = TABLE_KEYS.map((k) => `<td>${ar(pad2(tt[k].getHours()) + ':' + pad2(tt[k].getMinutes()))}</td>`).join('');
    table += `<tr class="${d === now.getDate() ? 'today' : ''}"><td>${ar(d)}</td>${cells}</tr>`;
  }
  const chips = METHODS.map((m) => `<button class="chip ${S.method === m.id ? 'is-on' : ''}" data-method="${m.id}">${m.label}</button>`).join('');
  return `
  <section class="screen">
    ${topbar('مواقيت الصلاة', S.city)}
    <div class="phero">
      <p class="phero__date">${hijri()} · ${greg()}</p>
      <div class="phero__next">
        <div><b>${npName}${np.tomorrow ? ' بكرة' : ''}</b><i>الصلاة القادمة</i></div>
        <span>${fmtClock(np.at).split(' ')[0]}</span>
      </div>
    </div>
    ${rows}
    <div class="sec" style="padding:0 var(--pad)"><h2>طريقة الحساب</h2></div>
    <div class="chips">${chips}</div>
    <div class="sec" style="padding:0 var(--pad)"><h2>جدول الشهر</h2></div>
    <table class="mtable">
      <thead><tr><th>اليوم</th>${TABLE_KEYS.map((k) => `<th>${PRAYERS.find((x) => x.k === k).n}</th>`).join('')}</tr></thead>
      <tbody>${table}</tbody>
    </table>
    <p class="credit">الحساب على الموبايل بمكتبة adhan المفتوحة، من غير نت.</p>
  </section>`;
}

function qiblaBearing() {
  const kLat = 21.4225 * Math.PI / 180, kLon = 39.8262 * Math.PI / 180;
  const lat = S.lat * Math.PI / 180, lon = S.lon * Math.PI / 180;
  const dLon = kLon - lon;
  const y = Math.sin(dLon);
  const x = Math.cos(lat) * Math.tan(kLat) - Math.sin(lat) * Math.cos(dLon);
  return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
}

function viewQibla() {
  const b = qiblaBearing();
  const heading = S.demoHeading != null ? S.demoHeading : null;
  const rot = heading == null ? 0 : -heading;
  let ticks = '';
  for (let i = 0; i < 72; i++) {
    const a = i * 5;
    const major = a % 30 === 0;
    const r1 = major ? 104 : 111, r2 = 119;
    const rad = (a - 90) * Math.PI / 180;
    ticks += `<line x1="${150 + r1 * Math.cos(rad)}" y1="${150 + r1 * Math.sin(rad)}" x2="${150 + r2 * Math.cos(rad)}" y2="${150 + r2 * Math.sin(rad)}" stroke="${major ? '#F5C766' : 'rgba(245,199,102,.42)'}" stroke-width="${major ? 2 : 1.1}" stroke-linecap="round"/>`;
  }
  const cardinal = [['شمال', 0], ['شرق', 90], ['جنوب', 180], ['غرب', 270]].map(([txt, a]) => {
    const rad = (a - 90) * Math.PI / 180;
    return `<text x="${150 + 86 * Math.cos(rad)}" y="${150 + 86 * Math.sin(rad) + 5.5}" text-anchor="middle" font-family="Cairo,sans-serif" font-size="11.5" font-weight="800" fill="#F7E8C8">${txt}</text>`;
  }).join('');

  return `
  <section class="screen">
    ${topbar('اتجاه القبلة', S.city)}
    <div class="qibla">
      <div class="dial">
        <svg viewBox="0 0 300 300">
          <defs>
            <radialGradient id="dg" cx="50%" cy="-8%" r="115%">
              <stop offset="0%" stop-color="#35907F"/><stop offset="52%" stop-color="#1B5F57"/><stop offset="100%" stop-color="#123F3A"/>
            </radialGradient>
            <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#F5C766"/><stop offset="50%" stop-color="#D9942E"/><stop offset="100%" stop-color="#F5C766"/>
            </linearGradient>
          </defs>
          <circle cx="150" cy="150" r="147" fill="#fff"/>
          <circle cx="150" cy="150" r="142" fill="url(#dg)" stroke="url(#rim)" stroke-width="2.4"/>
          <circle cx="150" cy="150" r="130" fill="none" stroke="rgba(245,199,102,.26)" stroke-width="1"/>
          <g class="rose" transform="rotate(${rot} 150 150)">
            ${ticks}
            ${cardinal}
            <g transform="rotate(${b.toFixed(1)} 150 150)">
              <line x1="150" y1="150" x2="150" y2="58" stroke="#F5C766" stroke-width="3" stroke-linecap="round"/>
              <g transform="translate(150 42)">
                <circle r="19" fill="rgba(18,63,58,.6)" stroke="rgba(245,199,102,.6)" stroke-width="1.2"/>
                <rect x="-9" y="-9" width="18" height="18" rx="2.6" fill="#123F3A" stroke="#F5C766" stroke-width="1.8"/>
                <rect x="-9" y="-2.6" width="18" height="3.6" fill="#E3A93E"/>
              </g>
            </g>
          </g>
          <circle cx="150" cy="150" r="8" fill="#F5C766"/>
          <circle cx="150" cy="150" r="3" fill="#123F3A"/>
          <path d="M150 6 l-8 15 h16 z" fill="#D9942E"/>
        </svg>
      </div>
      <p class="qibla__deg"><b>${ar(Math.round(b))}°</b> من الشمال</p>
      <p class="qibla__hint" id="qhint">${heading == null ? 'لف الموبايل ببطء لحد ما علامة الكعبة تيجي قصاد السهم اللي فوق.' : 'البوصلة بتتحرك مع الموبايل. خلّي علامة الكعبة قصاد السهم.'}</p>
      <div class="qibla__card">${icon('pin')} ${S.city} · ${ar(S.lat.toFixed(2))}° شمال، ${ar(S.lon.toFixed(2))}° شرق</div>
      <p class="credit">الحساب من إحداثياتك للكعبة، من غير نت.</p>
    </div>
  </section>`;
}

const DHIKR_OPTIONS = [
  { t: 'سُبْحَانَ اللَّهِ', n: 33 },
  { t: 'الْحَمْدُ لِلَّهِ', n: 33 },
  { t: 'اللَّهُ أَكْبَرُ', n: 34 },
  { t: 'لَا إِلَهَ إِلَّا اللَّهُ', n: 100 }
];

function viewTasbih() {
  const cur = DHIKR_OPTIONS[S.tasbih.idx] || DHIKR_OPTIONS[0];
  const target = S.tasbih.target;
  const pct = Math.min(1, S.tasbih.count / target);
  const CC = 2 * Math.PI * 112;
  const picks = DHIKR_OPTIONS.map((d, i) => `<button class="${i === S.tasbih.idx ? 'is-on' : ''}" data-dhikr="${i}">${d.t}</button>`).join('');
  return `
  <section class="screen">
    ${topbar('السبحة', 'عدّاد الذكر')}
    <div class="tasbih">
      <div class="dhikr-pick">${picks}</div>
      <p class="tasbih__text">${cur.t}</p>
      <div class="bead__wrap">
        <button class="bead" id="bead">
          <svg viewBox="0 0 260 260" style="position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)">
            <circle cx="130" cy="130" r="112" fill="none" stroke="rgba(245,199,102,.18)" stroke-width="4"/>
            <circle cx="130" cy="130" r="112" fill="none" stroke="#F5C766" stroke-width="4"
              stroke-linecap="round" stroke-dasharray="${CC}" stroke-dashoffset="${CC * (1 - pct)}"/>
          </svg>
          <span class="bead__count${S.tasbih.count ? '' : ' bead__count--word'}">${S.tasbih.count ? ar(S.tasbih.count) : 'صفر'}</span>
          <span class="bead__target">من ${ar(target)}</span>
        </button>
      </div>
      <div class="tasbih__actions">
        <button id="breset">${icon('refresh')} صفّر</button>
        <button id="bminus">${icon('minus')} واحد</button>
      </div>
      <p class="credit">العدّاد بيتحفظ لوحده، وتقدر تقفل التطبيق وتكمل بعدين.</p>
    </div>
  </section>`;
}


/* ---------- الإعدادات ---------- */
const ARD = '٠١٢٣٤٥٦٧٨٩';
function arNum(n) { return String(n).replace(/[0-9]/g, (d) => ARD[+d]); }
function setPref(k, v) { S[k] = v; save(); route(); }
function togglePref(k) { S[k] = !S[k]; save(); scheduleAlerts(); route(); }
function bumpPref(k, d, lo, hi) {
  const v = Math.max(lo, Math.min(hi, (S[k] || 0) + d));
  S[k] = v; save(); scheduleAlerts(); route();
}
const ADHAN_FILES = [
  { id: 'aaqib', name: 'أذان عقيب عزيز', file: 'audio/adhan-aaqib.mp3', by: 'Atcovi', lic: 'CC0 1.0', src: 'Wikimedia Commons', dur: 87 },
  { id: 'doha-dhuhr', name: 'أذان الظهر من الدوحة', file: 'audio/adhan-doha-dhuhr.mp3', by: 'Adhan Recordings from Doha, Qatar', lic: 'Public Domain Mark 1.0', src: 'archive.org', dur: 179 },
  { id: 'doha-maghrib', name: 'أذان المغرب من الدوحة', file: 'audio/adhan-doha-maghrib.mp3', by: 'Adhan Recordings from Doha, Qatar', lic: 'Public Domain Mark 1.0', src: 'archive.org', dur: 199 },
  { id: 'chime1', name: 'نغمة هادية', file: 'audio/chime1.mp3', by: '', lic: '', src: '', dur: 2 },
  { id: 'chime2', name: 'نغمة أوضح', file: 'audio/chime2.mp3', by: '', lic: '', src: '', dur: 1 },
  { id: 'silent', name: 'صامت', file: '', by: '', lic: '', src: '', dur: 0 }
];
const DUA_ADHAN = 'اللهم رب هذه الدعوة التامة، والصلاة القائمة، آت محمدًا الوسيلة والفضيلة، وابعثه مقامًا محمودًا الذي وعدته.';
function adhanById(id) { return ADHAN_FILES.find((x) => x.id === id) || ADHAN_FILES[0]; }
function adhanLabel(id) { return adhanById(id).name; }
function stopAdhan() {
  if (window.__curAudio) { try { window.__curAudio.pause(); } catch (e) {} window.__curAudio = null; }
}
function playAdhanTest(id) {
  stopAdhan();
  const snd = adhanById(id);
  if (!snd.file) return;
  try {
    const a = new Audio(snd.file);
    a.volume = 0.95;
    window.__curAudio = a;
    a.play();
    if (S.adhanLen === 'short' && snd.dur > 45) {
      setTimeout(() => { try { a.pause(); } catch (e) {} }, 45000);
    }
  } catch (e) {}
}
function notifState() {
  if (!('Notification' in window)) return 'unsupported';
  return Notification.permission;
}
async function askNotif() {
  if (!('Notification' in window)) return;
  try { await Notification.requestPermission(); } catch (e) {}
  route();
}
function showNotif(title, body) {
  try {
    if (notifState() === 'granted') new Notification(title, { body, icon: 'icons/icon-192.png', tag: 'qurani' });
  } catch (e) {}
}
function prayerName(np) { const p = PRAYERS.find((x) => x.k === np.key); return p ? p.n : ''; }
function nextPrayerTimes() {
  try { return nextPrayer(); } catch (e) { return null; }
}
function scheduleAlerts() {
  clearTimeout(window.__preTimer);
  clearTimeout(window.__iqTimer);
  const np = nextPrayerTimes();
  if (!np) return;
  const now = Date.now();
  if (S.preAlertOn && S.preAlert > 0) {
    const at = np.at.getTime() - S.preAlert * 60000;
    if (at > now) {
      window.__preTimer = setTimeout(() => {
        showNotif('قرب وقت ' + prayerName(np), 'فاضل ' + arNum(S.preAlert) + ' دقايق على ' + prayerName(np));
      }, at - now);
    }
  }
  if (S.iqamaOn) {
    const at = np.at.getTime() + (S.iqamaOffset || 0) * 60000;
    if (at > now) {
      window.__iqTimer = setTimeout(() => {
        showNotif('الإقامة', 'حان وقت إقامة ' + prayerName(np));
      }, at - now);
    }
  }
}

function rowSwitch(on, k, label, sub) {
  return `<div class="row">
    <div class="row__t"><b>${label}</b>${sub ? `<i>${sub}</i>` : ''}</div>
    <button class="sw ${on ? 'is-on' : ''}" onclick="togglePref('${k}')" aria-pressed="${on}" aria-label="${label}"><span></span></button>
  </div>`;
}


/* ---------- جدول رمضان ---------- */
function hijriParts(d) {
  try {
    const p = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(d);
    const g = (t) => { const f = p.find((x) => x.type === t); return f ? +f.value : 0; };
    return { d: g('day'), m: g('month'), y: g('year') };
  } catch (e) { return { d: 0, m: 0, y: 0 }; }
}
function ramadanStart(from = new Date()) {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  for (let i = 0; i < 400; i++) {
    const hp = hijriParts(d);
    if (hp.m === 9 && hp.d === 1) return { start: new Date(d), year: hp.y };
    d.setDate(d.getDate() + 1);
  }
  return null;
}
function ramadanDays() {
  const r = ramadanStart();
  if (!r) return null;
  const out = [];
  for (let i = 0; i < 30; i++) {
    const d = new Date(r.start.getTime() + i * 864e5);
    const hp = hijriParts(d);
    if (hp.m !== 9) break;
    const t = timesFor(d);
    out.push({ n: hp.d, d, imsak: t.fajr, iftar: t.maghrib });
  }
  return { year: r.year, start: r.start, days: out };
}
function gregShort(d) {
  try { return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long' }).format(d); } catch (e) { return ''; }
}
function viewRamadan() {
  const r = ramadanDays();
  if (!r) return `<section class="screen">${topbar('رمضان', '')}<div class="page"><div class="card"><p class="muted">مش قادر أحسب رمضان دلوقتي.</p></div></div></section>`;
  const todayKey = new Date().toDateString();
  const isNow = r.days.some((x) => x.d.toDateString() === todayKey);
  const rows = r.days.map((x) => {
    const isToday = x.d.toDateString() === todayKey;
    return `<div class="rrow ${isToday ? 'is-today' : ''}">
      <span class="rrow__d">${arNum(x.n)}</span>
      <span class="rrow__g">${gregShort(x.d)}</span>
      <span class="rrow__t">${fmtClock(x.imsak)}</span>
      <span class="rrow__t">${fmtClock(x.iftar)}</span>
    </div>`;
  }).join('');
  const today = r.days.find((x) => x.d.toDateString() === todayKey);
  return `
  <section class="screen">
    ${topbar('رمضان', 'رمضان ' + arNum(r.year) + ' هـ')}
    <div class="page">
      <div class="card card--ram">
        <h3>${icon('moon')}${isNow ? 'النهاردة' : 'رمضان بيبدأ'}</h3>
        ${isNow && today
          ? `<div class="ram2"><div><i>الإمساك</i><b>${fmtClock(today.imsak)}</b></div><div><i>الإفطار</i><b>${fmtClock(today.iftar)}</b></div></div>
             <p class="muted">${arNum(today.n)} رمضان · ${gregShort(today.d)}</p>`
          : `<p class="muted">${gregShort(r.start)} — ${arNum(r.days.length)} يوم</p>`}
      </div>
      <div class="card">
        <h3>${icon('sun')}الجدول كامل</h3>
        <div class="rhead"><span>اليوم</span><span>التاريخ</span><span>الإمساك</span><span>الإفطار</span></div>
        ${rows}
        <p class="hint">الإمساك = الفجر، الإفطار = المغرب، محسوبين على الموبايل بطريقة الهيئة المصرية للمساحة وموقعك الحالي. الفروق دقايق عن المسجد ممكنة.</p>
      </div>
    </div>
  </section>`;
}

function viewSettings() {
  const seg = [0, 5, 10, 15, 20].map((m) => `<button class="seg__b ${S.preAlert === m ? 'is-on' : ''}" onclick="setPref('preAlert',${m})">${m === 0 ? 'مقفول' : arNum(m)}</button>`).join('');
  const sounds = ADHAN_FILES.map((x) => `<div class="srow ${S.adhanSound === x.id ? 'is-on' : ''}">
      <button class="srow__pick" onclick="setPref('adhanSound','${x.id}')">
        <span class="srow__ic">${icon(x.id === 'silent' ? 'bell' : 'speaker')}</span>
        <b>${x.name}</b>
        ${S.adhanSound === x.id ? '<i>مختار</i>' : ''}
      </button>
      ${x.file ? `<button class="srow__play" onclick="playAdhanTest('${x.id}')" aria-label="اسمع ${x.name}">${icon('play')}</button>` : ''}
    </div>`).join('');
  const ns = notifState();
  const nsTxt = ns === 'granted' ? 'الإشعارات مسموحة على الموبايل' : ns === 'denied' ? 'الإشعارات مرفوضة من إعدادات المتصفح' : ns === 'unsupported' ? 'المتصفح ده مش بيدعم الإشعارات' : 'لسه مأخدناش إذن الإشعارات';
  const np = nextPrayerTimes();
  return `
  <section class="screen">
    ${topbar('الإعدادات', 'التنبيهات والأذان')}
    <div class="page">
      <div class="card">
        <h3>${icon('bell')}تنبيه قبل الصلاة</h3>
        ${rowSwitch(S.preAlertOn, 'preAlertOn', 'نبّهني قبل الأذان', 'بيوصلك إشعار على الموبايل')}
        <div class="seg">${seg}</div>
      </div>

      <div class="card">
        <h3>${icon('speaker')}صوت الأذان</h3>
        ${rowSwitch(S.adhanOn, 'adhanOn', 'الأذان يشتغل في وقته', 'لو التطبيق مفتوح')}
        <div class="snds">${sounds}</div>
        <div class="seg seg--2">
          <button class="seg__b ${S.adhanLen === 'full' ? 'is-on' : ''}" onclick="setPref('adhanLen','full')">أذان كامل</button>
          <button class="seg__b ${S.adhanLen === 'short' ? 'is-on' : ''}" onclick="setPref('adhanLen','short')">أذان مختصر</button>
        </div>
        <p class="hint">كل الأصوات ملفات جوه التطبيق وبتشتغل من غير نت. المصدر والترخيص مكتوبين في «عن التطبيق».</p>
      </div>

      <div class="card">
        <h3>${icon('book')}دعاء بعد الأذان</h3>
        ${rowSwitch(S.duaOn, 'duaOn', 'يظهر الدعاء بعد الأذان', 'الدعاء المعروف بعد الأذان')}
        <p class="dua">${DUA_ADHAN}</p>
      </div>

      <div class="card">
        <h3>${icon('mosque')}الإقامة</h3>
        ${rowSwitch(S.iqamaOn, 'iqamaOn', 'نبّهني للإقامة', 'إشعار بعد الأذان بوقت الإقامة')}
        <div class="stepper">
          <span>بعد الأذان بـ</span>
          <button class="stp" onclick="bumpPref('iqamaOffset',-1,0,45)">−</button>
          <b>${arNum(S.iqamaOffset)} دقيقة</b>
          <button class="stp" onclick="bumpPref('iqamaOffset',1,0,45)">+</button>
        </div>
      </div>

      <div class="card">
        <h3>${icon('sun')}الجمعة</h3>
        ${rowSwitch(S.fridayOn, 'fridayOn', 'تنبيه الجمعة', 'بدل تنبيه الظهر يوم الجمعة')}
        <div class="stepper">
          <span>الخطبة بعد الظهر بـ</span>
          <button class="stp" onclick="bumpPref('fridayDelay',-5,0,120)">−</button>
          <b>${arNum(S.fridayDelay)} دقيقة</b>
          <button class="stp" onclick="bumpPref('fridayDelay',5,0,120)">+</button>
        </div>
      </div>

      <div class="card">
        <h3>${icon('bell')}إشعارات الموبايل</h3>
        <p class="muted">${nsTxt}</p>
        ${ns === 'default' ? `<button class="btn-ghost" onclick="askNotif()">اسمح بالإشعارات</button>` : ''}
        ${np ? `<p class="muted" style="margin-top:8px">أقرب صلاة: ${prayerName(np)} — ${fmtClock(np.at)}</p>` : ''}
      </div>

      <div class="card card--note">
        <h3>${icon('mushaf')}الأذان والتطبيق مقفول</h3>
        <p>الإشعارات والأذان هنا بيشتغلوا والتطبيق مفتوح بس. عشان الأذان يشتغل والتطبيق مقفول، محتاج <b>نسخة الأندرويد</b> من التطبيق.</p>
      </div>
    </div>
  </section>`;
}

function viewAbout() {
  return `
  <section class="screen">
    ${topbar('عن التطبيق', 'الإصدار ١.١')}
    <div class="about">
      <div class="about__logo"><img class="about__mark" src="brand/logo-header.png" alt="قرآني"><b>قرآني</b><span>من OmarTopia</span></div>
      <div class="card">
        <h3>نص القرآن</h3>
        <p>الرسم العثماني من <a href="https://tanzil.net" target="_blank" rel="noopener">مشروع تنزيل</a>، منسوخ زي ما هو من غير أي تعديل، برخصة المشاع الإبداعي (CC BY 3.0).</p>
        <p dir="ltr" style="text-align:left;font-size:10.5px;color:#8AA5A0;margin-top:8px">
        Tanzil Quran Text (Uthmani, Version 1.1)<br>Copyright (C) 2007-2026 Tanzil Project<br>
        License: Creative Commons Attribution 3.0<br>
        Permission is granted to copy and distribute verbatim copies of this text, but changing it is not allowed.</p>
      </div>
      <div class="card">
        <h3>صفحات المصحف</h3>
        <p>مصحف المدينة النبوية، النسخة الرقمية اللي بينشرها <a href="https://qurancomplex.gov.sa" target="_blank" rel="noopener">مجمع الملك فهد لطباعة المصحف الشريف</a>، ومتاحة مجاناً للاستخدام في البرامج والمواقع. ٦٠٤ صفحة بترتيب المصحف.</p>
      </div>
      <div class="card">
        <h3>مواقيت الصلاة</h3>
        <p>بتتحسب على الموبايل من غير نت بمكتبة <b>adhan</b> المفتوحة المصدر، بطريقة الهيئة المصرية العامة للمساحة (١٩.٥ و١٧.٥). ولو سافرت بتقدر تغير الطريقة من شاشة المواقيت.</p>
      </div>
      <div class="card">
        <h3>الخطوط</h3>
        <p>خط المصحف: خط مجمع الملك فهد العثماني (حفص). خطوط الواجهة: <span dir="ltr">Cairo, Amiri</span> — برخصة SIL Open Font.</p>
      </div>
      <div class="card">
        <h3>الأذكار</h3>
        <p>مكتوبة عندنا من المصادر المعروفة، والآيات اللي جوّاها منسوخة من نص تنزيل.</p>
      </div>
      <div class="card">
        <h3>التحميل أوفلاين</h3>
        <p>التطبيق بيفتح من غير نت بعد أول زيارة، وصفحات المصحف بتتخزن أول ما تفتحها. ولو عايز المصحف كله أوفلاين من الأول، نزّله مرة واحدة (حوالي ٦٠ ميجا).</p>
        <div class="offline">
          <button class="btn-cta" id="dlMushaf" onclick="dlMushaf()">نزّل المصحف كله</button>
          <p class="offline__st" id="dlSt">بنتحقق من المحفوظ…</p>
        </div>
      </div>
      <div class="card">
        <h3>أصوات الأذان</h3>
        <p>الأصوات من <a href="https://commons.wikimedia.org" target="_blank" rel="noopener">Wikimedia Commons</a>، وكل صوت مرخّص صراحة:</p>
        ${ADHAN_FILES.filter((x) => x.by).map((x) => `<p dir="ltr" style="text-align:left;font-size:11px;color:#6E8B86;margin-top:6px">${x.name} — ${x.by} — ${x.lic} — ${x.src}</p>`).join('')}
        <p class="hint">الملفات مضغوطة مونو ٦٤ كيلو، وكل ملف أقل من ٢ ميجا. الملفات المرخّصة CC BY-SA 4.0 بتفضل تحت نفس الترخيص.</p>
      </div>
      <div class="card">
        <h3>مبدأ التطبيق</h3>
        <p>مفيش إعلانات جوّه القراءة، ومفيش حسابات، ومفيش اشتراك، والقرآن مفتوح للكل.</p>
      </div>
      <p class="credit">كل حاجة بتشتغل على الموبايل من غير إنترنت بعد التحميل.</p>
    </div>
  </section>`;
}

/* ---------- router ---------- */
function route() {
  const hash = location.hash || '#/';
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const app = $('#app');
  let active = '';
  let html = '';

  if (parts.length === 0 || parts[0] === 'home') { html = viewHome(); active = 'home'; }
  else if (parts[0] === 'surahs') { html = viewSurahs(); active = 'mushaf'; }
  else if (parts[0] === 'surah') { html = viewSurah(parseInt(parts[1], 10) || 1); active = 'mushaf'; }
  else if (parts[0] === 'mushaf') { html = viewMushaf(parseInt(parts[1], 10) || 1); active = 'mushaf'; }
  else if (parts[0] === 'adhkar') {
    active = 'adhkar';
    html = parts[1] ? viewAdhkarCat(parts[1]) : viewAdhkar();
  }
  else if (parts[0] === 'prayer') { html = viewPrayer(); active = 'home'; }
  else if (parts[0] === 'qibla') { html = viewQibla(); active = 'qibla'; }
  else if (parts[0] === 'tasbih') { html = viewTasbih(); active = 'tasbih'; }
  else if (parts[0] === 'ramadan') { html = viewRamadan(); active = 'home'; }
  else if (parts[0] === 'settings') { html = viewSettings(); active = 'home'; }
  else if (parts[0] === 'about') { html = viewAbout(); active = 'home'; }
  else { html = viewHome(); active = 'home'; }

  /* المصحف شاشة قراءة كاملة: شريط التنقل بيختفي */
  const bare = parts[0] === 'mushaf';
  app.classList.toggle('no-tab', bare);
  $('#tabbar').hidden = bare;

  app.innerHTML = html;
  renderTabbar(active);
  wire(parts);
  scheduleAlerts();
  if (parts[0] === 'about') refreshOfflineState();
  app.scrollTop = 0;
}

function wire(parts) {
  const app = $('#app');
  // countdown ticker
  const cd = $('#cd');
  if (cd) {
    const np = nextPrayer();
    const tick = () => {
      const d = np.at - new Date();
      if (d <= 0) { if (S.adhanOn && S.adhanSound !== 'silent') playAdhanTest(S.adhanSound); showNotif(prayerName(np), 'حان وقت ' + prayerName(np)); route(); return; }
      cd.textContent = fmtCountdown(d);
    };
    tick();
    clearInterval(window.__cdTimer);
    window.__cdTimer = setInterval(tick, 1000);
  } else {
    clearInterval(window.__cdTimer);
  }

  // surah search
  const q = $('#q');
  if (q) {
    q.addEventListener('input', () => {
      const v = q.value.trim();
      document.querySelectorAll('#slist .srow').forEach((row) => {
        row.style.display = row.dataset.name.includes(v) || !v ? '' : 'none';
      });
    });
  }

  // font size
  const fp = $('#fplus'), fm = $('#fminus');
  if (fp) {
    fp.onclick = () => { S.fontScale = Math.min(1.5, S.fontScale + 0.1); save(); route(); };
    fm.onclick = () => { S.fontScale = Math.max(0.8, S.fontScale - 0.1); save(); route(); };
  }

  // adhkar counters
  app.querySelectorAll('[data-tap]').forEach((btn) => {
    btn.onclick = () => {
      const key = btn.dataset.tap;
      const card = btn.closest('.dhikr');
      const total = +card.dataset.count;
      const n = Math.min(total, (S.adhkar[key] || 0) + 1);
      S.adhkar[key] = n; save();
      card.querySelector('.dhikr__count').textContent = `${ar(n)} من ${ar(total)}`;
      if (n >= total) {
        card.classList.add('is-done');
        btn.classList.add('is-done');
        btn.innerHTML = `${icon('check')} تم`;
      }
      if (navigator.vibrate) navigator.vibrate(8);
    };
  });

  // method chips
  app.querySelectorAll('[data-method]').forEach((chip) => {
    chip.onclick = () => { S.method = chip.dataset.method; save(); route(); };
  });

  // tasbih
  const bead = $('#bead');
  if (bead) {
    bead.onclick = () => {
      S.tasbih.count += 1;
      save();
      const pct = Math.min(1, S.tasbih.count / S.tasbih.target);
      const C = 2 * Math.PI * 118;
      bead.querySelector('circle:last-of-type').setAttribute('stroke-dashoffset', C * (1 - pct));
      const cc = bead.querySelector('.bead__count');
      cc.textContent = S.tasbih.count ? ar(S.tasbih.count) : 'صفر';
      cc.classList.toggle('bead__count--word', S.tasbih.count === 0);
      if (navigator.vibrate) navigator.vibrate(10);
    };
  }
  const br = $('#breset');
  if (br) br.onclick = () => { S.tasbih.count = 0; save(); route(); };
  const bm = $('#bminus');
  if (bm) bm.onclick = () => { S.tasbih.count = Math.max(0, S.tasbih.count - 1); save(); route(); };
  app.querySelectorAll('[data-dhikr]').forEach((b) => {
    b.onclick = () => {
      const i = +b.dataset.dhikr;
      S.tasbih.idx = i; S.tasbih.target = DHIKR_OPTIONS[i].n; S.tasbih.count = 0; save(); route();
    };
  });

  // qibla sensor
  if (parts[0] === 'qibla') startCompass();
}

function startCompass() {
  if (S.demoHeading != null) return;
  const hint = $('#qhint');
  const handler = (e) => {
    let h = null;
    if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading;
    else if (e.alpha != null) h = 360 - e.alpha;
    if (h == null) return;
    S.heading = h;
    const rose = document.querySelector('.dial .rose');
    if (rose) rose.setAttribute('transform', `rotate(${-h} 150 150)`);
    if (hint) hint.textContent = 'البوصلة بتتحرك مع الموبايل. خلّي علامة الكعبة قصاد السهم.';
  };
  window.addEventListener('deviceorientationabsolute', handler, true);
  window.addEventListener('deviceorientation', handler, true);
}

/* ---------- boot ---------- */
async function boot() {
  const params = new URLSearchParams(location.search);
  if (params.has('h')) S.demoHeading = +params.get('h');
  if (params.has('city')) S.city = params.get('city');
  const [q, a] = await Promise.all([
    fetch('data/quran.json').then((r) => r.json()),
    fetch('data/adhkar.json').then((r) => r.json())
  ]);
  QURAN = q; ADHKAR = a;
  if (!location.hash) location.hash = '#/';
  route();
}
window.addEventListener('hashchange', route);
boot();


/* ---------- صفحات المصحف: مقسومة على أكتر من استضافة (نسخة التجربة) ---------- */
const PAGE_HOSTS = { 201: 'https://a4614d69.qurani-trial.pages.dev', 421: 'https://2588992d.qurani-trial.pages.dev' };
function pageURL(n) {
  const k = n >= 421 ? 421 : (n >= 201 ? 201 : 0);
  const base = PAGE_HOSTS[k] || '';
  return base + '/pages/' + String(n).padStart(3, '0') + '.png';
}

/* ---------- تحميل المصحف أوفلاين ---------- */
async function mushafCached() {
  if (!('caches' in window)) return -1;
  try {
    const c = await caches.open('qurani-v1');
    const keys = await c.keys();
    return keys.filter((r) => /\/pages\/\d{3}\.png$/.test(new URL(r.url).pathname)).length;
  } catch (e) { return -1; }
}
async function dlMushaf() {
  const btn = document.getElementById('dlMushaf');
  const st = document.getElementById('dlSt');
  if (!btn || !st) return;
  if (!('caches' in window)) { st.textContent = 'المتصفح ده مش بيدعم الحفظ أوفلاين.'; return; }
  if (btn.dataset.busy === '1') { btn.dataset.cancel = '1'; return; }
  btn.dataset.busy = '1';
  btn.dataset.cancel = '0';
  st.textContent = 'بنجرّب السيرفر…';
  try {
    const probe = await fetch(pageURL(1), { method: 'HEAD' });
    if (!probe.ok) { st.textContent = 'صور المصحف مش موجودة على السيرفر في النسخة دي.'; return; }
  } catch (e) { st.textContent = 'صور المصحف مش موجودة على السيرفر في النسخة دي.'; return; }
  const total = 604;
  let done = 0, failed = 0;
  const pad = (n) => String(n).padStart(3, '0');
  const one = async (n) => {
    try {
      const res = await fetch(pageURL(n), { cache: 'force-cache' });
      if (!res.ok) failed++;
    } catch (e) { failed++; }
    done++;
    if (done % 8 === 0 || done === total) {
      const pct = Math.round((done / total) * 100);
      st.textContent = 'بنزّل… ' + pct + '% (' + done + ' من ' + total + ')';
    }
  };
  btn.textContent = 'وقف';
  for (let i = 1; i <= total; i += 4) {
    if (btn.dataset.cancel === '1') break;
    await Promise.all([one(i), one(i + 1), one(i + 2), one(i + 3)]);
  }
  const n = await mushafCached();
  btn.dataset.busy = '0';
  btn.textContent = 'نزّل المصحف كله';
  st.textContent = failed
    ? 'خلص ' + (total - failed) + ' صفحة، و' + failed + ' فشلت. جرّب تاني على نت أحسن.'
    : 'تمام — المصحف كله محفوظ على الموبايل (' + n + ' صفحة).';
}
async function refreshOfflineState() {
  const st = document.getElementById('dlSt');
  if (!st) return;
  const n = await mushafCached();
  if (n < 0) { st.textContent = 'المتصفح ده مش بيدعم الحفظ أوفلاين.'; return; }
  st.textContent = n >= 604 ? 'المصحف كله محفوظ (' + n + ' صفحة).' : 'محفوظ عندك ' + n + ' صفحة من ٦٠٤.';
}
window.dlMushaf = dlMushaf;
