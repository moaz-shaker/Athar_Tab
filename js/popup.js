/** Toolbar popup: today's prayer times in a teal card layout with a live "time left" line. */
import WeatherModule from './weather.js';
const $ = (id) => document.getElementById(id);
let snap = null;
let uiLang = 'ar'; // the user's UI language, used until a snapshot arrives

/** Arabic number + noun agreement: 1 / 2 / 3-10 / 11+ */
function arUnit(n, one, two, few, many, f) {
  if (n === 1) return one;
  if (n === 2) return two;
  return f.format(n) + ' ' + (n >= 3 && n <= 10 ? few : many);
}

const T = {
  ar: {
    next: 'الصلاة القادمة', open: 'فتح أثر تاب', azan: 'الأذان يُرفع الآن', stop: 'إيقاف',
    left: (h, m, name, f, key) => {
      const parts = [];
      if (h) parts.push(arUnit(h, 'ساعة', 'ساعتان', 'ساعات', 'ساعة', f));
      if (m || !h) parts.push(arUnit(m, 'دقيقة', 'دقيقتان', 'دقائق', 'دقيقة', f));
      // Sunrise is not a prayer, so it keeps "حتى"
      return 'متبقٍّ ' + parts.join(' و ') + (key === 'Sunrise' ? ' حتى ' : ' لصلاة ') + name;
    }
  },
  en: {
    next: 'Next prayer', open: 'Open Athar Tab', azan: 'Azan playing', stop: 'Stop',
    left: (h, m, name, f) => {
      const parts = [];
      if (h) parts.push(f.format(h) + (h === 1 ? ' hour' : ' hours'));
      if (m || !h) parts.push(f.format(m) + ' min');
      return parts.join(' ') + ' left until ' + name;
    }
  },
  fr: {
    next: 'Prochaine prière', open: 'Ouvrir Athar Tab', azan: 'Azan en cours', stop: 'Arrêter',
    left: (h, m, name, f) => `Encore ${h ? f.format(h) + ' h ' : ''}${f.format(m)} min avant ${name}`
  },
  tr: {
    next: 'Sıradaki namaz', open: 'Athar Tab’ı aç', azan: 'Ezan okunuyor', stop: 'Durdur',
    left: (h, m, name, f) => `${name} vaktine ${h ? f.format(h) + ' sa ' : ''}${f.format(m)} dk kaldı`
  },
  ur: {
    next: 'اگلی نماز', open: 'اثر ٹیب کھولیں', azan: 'اذان جاری ہے', stop: 'روکیں',
    left: (h, m, name, f) => `${name} میں ${h ? f.format(h) + ' گھنٹے ' : ''}${f.format(m)} منٹ باقی`
  },
  hi: {
    next: 'अगली नमाज़', open: 'Athar Tab खोलें', azan: 'अज़ान जारी है', stop: 'रोकें',
    left: (h, m, name, f) => `${name} में ${h ? f.format(h) + ' घंटे ' : ''}${f.format(m)} मिनट बाकी`
  },
  id: {
    next: 'Salat berikutnya', open: 'Buka Athar Tab', azan: 'Azan sedang diputar', stop: 'Hentikan',
    left: (h, m, name, f) => `${h ? f.format(h) + ' jam ' : ''}${f.format(m)} menit lagi menuju ${name}`
  },
  es: {
    next: 'Próxima oración', open: 'Abrir Athar Tab', azan: 'Sonando el azan', stop: 'Detener',
    left: (h, m, name, f) => `Faltan ${h ? f.format(h) + ' h ' : ''}${f.format(m)} min para ${name}`
  },
  de: {
    next: 'Nächstes Gebet', open: 'Athar Tab öffnen', azan: 'Azan läuft', stop: 'Stoppen',
    left: (h, m, name, f) => `Noch ${h ? f.format(h) + ' Std. ' : ''}${f.format(m)} Min. bis ${name}`
  },
  ru: {
    next: 'Следующий намаз', open: 'Открыть Athar Tab', azan: 'Звучит азан', stop: 'Стоп',
    left: (h, m, name, f) => `До ${name}: ${h ? f.format(h) + ' ч ' : ''}${f.format(m)} мин`
  }
};

const ICON = {
  Fajr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17a8 8 0 0 1 16 0z"/><path d="M12 4v3M4.9 8.9l2 2M19.1 8.9l-2 2M2 17h2M20 17h2"/><path d="M7 20h10"/></svg>',
  Sunrise: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  Dhuhr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5" fill="currentColor"/><path d="M12 1.5v2.5M12 20v2.5M1.5 12H4M20 12h2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8"/></svg>',
  Asr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19a7 7 0 0 1 14 0"/><path d="M12 6v2.5M5.2 9.2L7 11M18.8 9.2L17 11M2.5 15H5M19 15h2.5"/></svg>',
  Maghrib: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17a8 8 0 0 1 16 0z"/><path d="M12 5v3M4.9 9.9l2 2M19.1 9.9l-2 2M2 17h2M20 17h2"/><path d="M8 21h8"/></svg>',
  Isha: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/><path d="M17 4v3M15.5 5.5h3"/></svg>'
};

const nf = () => new Intl.NumberFormat(snap.locale);

function renderWeek() {
  const loc = snap.locale;
  const startDay = (snap.lang === 'ar' || snap.lang === 'ur') ? 6 : 1; // Saturday or Monday
  const now = new Date();
  const back = (now.getDay() - startDay + 7) % 7;
  const first = new Date(now.getFullYear(), now.getMonth(), now.getDate() - back);
  $('pp-month').textContent = new Intl.DateTimeFormat(loc, { month: 'long', year: 'numeric' }).format(now);
  $('pp-week').replaceChildren(...Array.from({ length: 7 }, (_, i) => {
    const d = new Date(first.getFullYear(), first.getMonth(), first.getDate() + i);
    const li = document.createElement('li');
    li.className = 'pp-day' + (d.toDateString() === now.toDateString() ? ' is-today' : '');
    const num = document.createElement('b'); num.textContent = nf().format(d.getDate());
    const wd = document.createElement('span'); wd.textContent = new Intl.DateTimeFormat(loc, { weekday: 'short' }).format(d);
    li.append(num, wd);
    return li;
  }));
}

function tick() {
  if (!snap) return;
  const now = Date.now();
  if (now >= snap.nextAt) { load(); return; }
  const mins = Math.max(1, Math.ceil((snap.nextAt - now) / 60000));
  const t = T[snap.lang] || T.en;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  const n = nf();
  $('pp-next-left').textContent = t.left(h, m, snap.nextLabel.replace(/^صلاة\s*/, ''), n, snap.nextName);
  snap.list.forEach((p) => {
    const row = document.querySelector(`[data-name="${p.name}"]`);
    if (row) row.classList.toggle('is-past', p.at <= now && p.name !== snap.nextName);
  });
}

function render() {
  const t = T[snap.lang] || T.en;
  document.documentElement.dir = snap.rtl ? 'rtl' : 'ltr';
  document.documentElement.lang = snap.lang;
  // Hero photo mood follows the current prayer period (next prayer -> period we are in)
  const SKY = { Fajr: 'night', Sunrise: 'fajr', Dhuhr: 'morning', Asr: 'day', Maghrib: 'asr', Isha: 'sunset' };
  document.querySelector('.pp-hero').dataset.sky = SKY[snap.nextName] || 'night';
  $('pp-next-label').textContent = snap.title;
  $('pp-next-time').textContent = snap.nextTime;
  $('pp-open').textContent = t.open;
  $('pp-city').hidden = !snap.city;
  $('pp-city-text').textContent = snap.city;
  renderWeek();
  $('pp-list').replaceChildren(...snap.list.map((p) => {
    const li = document.createElement('li');
    li.className = 'pp-row' + (p.name === snap.nextName ? ' is-next' : '');
    li.dataset.name = p.name;
    li.innerHTML = ICON[p.name] || '';
    const n = document.createElement('span'); n.className = 'n'; n.textContent = p.label;
    const tm = document.createElement('span'); tm.className = 't'; tm.textContent = p.time;
    li.append(n, tm);
    return li;
  }));
  tick();
}

async function load() {
  try {
    const res = await chrome.runtime.sendMessage({ action: 'getPrayerSnapshot' });
    if (res && res.success) { snap = res.snap; render(); return; }
  } catch (_) { /* background asleep or no data yet */ }
  $('pp-next-time').textContent = '—';
}

$('pp-open').addEventListener('click', async () => {
  try { await chrome.tabs.create({}); } catch (_) { /* ignore */ }
  window.close();
});

/** Azan banner: background.js sets session.azanPlaying while the offscreen audio runs. */
function showAzan(a) {
  const t = T[snap?.lang || uiLang] || T.en;
  $('pp-azan').hidden = !a;
  if (!a) return;
  $('pp-azan-text').textContent = t.azan + (a.prayer ? ' · ' + a.prayer : '');
  $('pp-azan-stop-text').textContent = t.stop;
}
$('pp-azan-stop').addEventListener('click', () => {
  $('pp-azan').hidden = true;
  chrome.runtime.sendMessage({ action: 'stopAzanBackground' }).catch(() => {});
});
chrome.storage.onChanged.addListener((ch, area) => {
  if (area === 'session' && ch.azanPlaying) showAzan(ch.azanPlaying.newValue);
});
const azanState = () => chrome.storage.session.get('azanPlaying').then((r) => showAzan(r.azanPlaying)).catch(() => {});

/** Weather chip in the hero: cached value first, then a fresh fetch. Silent when unavailable or turned off. */
function renderWeather(d, unit) {
  const chip = $('pp-wx');
  if (!d || d.tempC == null) return;
  const f = unit === 'f';
  const n = new Intl.NumberFormat(snap?.locale);
  const deg = (c, fv) => n.format(Math.round(f ? fv : c)) + '°';
  // explicit size + namespace so the glyph renders even before CSS applies
  $('pp-wx-icon').innerHTML = WeatherModule.iconSvg(d.conditionCode, d.isDay)
    .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" ');
  $('pp-wx-temp').textContent = deg(d.tempC, d.tempF);
  const hasRange = d.maxC != null && d.minC != null;
  const range = hasRange ? deg(d.maxC, d.maxF) + ' / ' + deg(d.minC, d.minF) : '';
  $('pp-wx-cond').textContent = range || d.conditionText || '';
  const label = [d.cityName, deg(d.tempC, d.tempF) + (f ? 'F' : 'C'), d.conditionText, range].filter(Boolean).join(' · ');
  chip.title = label;
  chip.setAttribute('aria-label', label);
  chip.className = 'pp-wx ' + WeatherModule.themeClass(d.conditionCode, d.isDay);
  chip.hidden = false;
}
async function loadWeather() {
  try {
    const { settings: s = {} } = await chrome.storage.sync.get('settings');
    if (s.showWeather === false) return;
    const unit = s.weatherUnit || 'c';
    renderWeather(await WeatherModule.getCachedWeather(true), unit);
    renderWeather(await WeatherModule.getWeather(false, snap?.lang || uiLang), unit);
  } catch (_) { /* no key, offline or no location: keep the chip hidden */ }
}

/** popup.html ships in Arabic: switch the static text before the snapshot (which may never come). */
async function applyStaticLang() {
  try {
    const { settings: s = {} } = await chrome.storage.sync.get('settings');
    uiLang = s.uiLanguage || 'ar';
  } catch (_) { /* keep Arabic */ }
  const t = T[uiLang] || T.en;
  document.documentElement.lang = uiLang;
  document.documentElement.dir = uiLang === 'ar' || uiLang === 'ur' ? 'rtl' : 'ltr';
  $('pp-next-label').textContent = t.next;
  $('pp-open').textContent = t.open;
}

applyStaticLang().then(load).then(() => { azanState(); loadWeather(); });
setInterval(tick, 1000);
