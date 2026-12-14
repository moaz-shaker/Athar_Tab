/**
 * Athar TAB - Background Service Worker (Manifest V3)
 * Manages prayer notifications, alarms, badge updates, and background Azan audio playback.
 */

import { localizedPlace } from './place.js';
import { AZAN_AUDIO_URLS } from './config.js';
import { shiftTimeString, locationInstant } from './timeutil.js';

// Alarm names
const ALARM_MIDNIGHT_RESET = 'athar_midnight_reset';
const ALARM_PRAYER_PREFIX = 'athar_prayer_';
const ALARM_CHECK_PRAYERS = 'athar_check_prayers';
const ALARM_SOON_15M_PREFIX = 'athar_soon_15m_';
const ALARM_SOON_5M_PREFIX = 'athar_soon_5m_';
const ALARM_BADGE_CLEAR = 'athar_badge_clear';
const ALARM_BADGE_TICK = 'athar_badge_tick';

const OFFSCREEN_DOCUMENT_PATH = 'offscreen.html';

/**
 * Offscreen Document Management for Background Azan Audio
 */
async function hasOffscreenDocument() {
  if (typeof chrome.offscreen === 'undefined') return false;
  if ('getContexts' in chrome.runtime) {
    const contexts = await chrome.runtime.getContexts({
      contextTypes: ['OFFSCREEN_DOCUMENT'],
      documentUrls: [chrome.runtime.getURL(OFFSCREEN_DOCUMENT_PATH)]
    });
    return Boolean(contexts.length);
  }
  return false;
}

async function setupOffscreenDocument() {
  if (typeof chrome.offscreen === 'undefined') return false;
  try {
    if (await hasOffscreenDocument()) return true;
    await chrome.offscreen.createDocument({
      url: OFFSCREEN_DOCUMENT_PATH,
      reasons: [chrome.offscreen.Reason.AUDIO_PLAYBACK],
      justification: 'Play Azan sound when prayer time arrives even when Athar Tab is not open'
    });
    return true;
  } catch (err) {
    if (!err.message?.includes('Only a single offscreen document')) {
      console.warn('Athar TAB: offscreen document creation notice:', err.message);
    }
    return true;
  }
}

async function closeOffscreenDocument() {
  if (typeof chrome.offscreen === 'undefined') return;
  try {
    if (await hasOffscreenDocument()) {
      await chrome.offscreen.closeDocument();
    }
  } catch (_) {}
}


/**
 * Robust notification helper.
 * ROOT CAUSE of "sound plays but no notification": a relative iconUrl cannot be
 * resolved inside the service worker ("Unable to download all specified images"),
 * so chrome.notifications.create failed silently. Always use an absolute
 * chrome-extension:// URL, surface errors, and retry with a minimal payload.
 */
const ICON_URL = chrome.runtime.getURL('icons/icon128.png');
const AZAN_ICON_URL = chrome.runtime.getURL('icons/azan-notif.png');
const REMINDER_ICON_URL = chrome.runtime.getURL('icons/reminder-notif.png');
const AZKAR_ICON_URL = chrome.runtime.getURL('icons/azkar-notif.png');
const UPDATE_ICON_URL = chrome.runtime.getURL('icons/update-notif.png');
const TEST_ICON_URL = chrome.runtime.getURL('icons/test-notif.png');

async function uiLang() {
  const { settings = {} } = await chrome.storage.sync.get(['settings']);
  return settings.uiLanguage || 'ar';
}

async function notify(id, options) {
  const contextMessage = (await uiLang()) === 'ar' ? 'Athar Tab • أثر تاب' : 'Athar Tab';
  const full = { type: 'basic', iconUrl: ICON_URL, contextMessage, ...options };
  return new Promise((resolve) => {
    chrome.notifications.create(id, full, (createdId) => {
      const err = chrome.runtime.lastError;
      if (!err) { resolve(createdId); return; }
      console.warn('Athar TAB: notification failed, retrying minimal:', err.message);
      const minimal = { type: 'basic', iconUrl: ICON_URL, title: full.title, message: full.message };
      delete full.contextMessage;
      chrome.notifications.create(id, minimal, (retryId) => {
        if (chrome.runtime.lastError) console.error('Athar TAB: notification failed:', chrome.runtime.lastError.message);
        resolve(retryId);
      });
    });
  });
}

const LOCALE_BY_LANG = { ar: 'ar-SA-u-nu-arab', en: 'en-US', fr: 'fr-FR', tr: 'tr-TR', ur: 'ur-PK', hi: 'hi-IN', id: 'id-ID', es: 'es-ES', de: 'de-DE', ru: 'ru-RU' };
const PRAYER_ORDER = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

// Toolbar badge / tooltip strings: [next prayer label, hour unit, minute unit, "now" badge]
const BADGE_TEXT = {
  ar: ['الصلاة القادمة', 'س', 'د', 'الآن'],
  en: ['Next prayer', 'h', 'm', 'NOW'],
  fr: ['Prochaine prière', 'h', 'min', 'MAINT'],
  tr: ['Sonraki vakit', 'sa', 'dk', 'ŞİMDİ'],
  ur: ['اگلی نماز', 'گ', 'م', 'اب'],
  hi: ['अगली नमाज़', 'घं', 'मि', 'अभी'],
  id: ['Shalat berikutnya', 'j', 'm', 'KINI'],
  es: ['Próxima oración', 'h', 'min', 'AHORA'],
  de: ['Nächstes Gebet', 'Std', 'Min', 'JETZT'],
  ru: ['Следующий намаз', 'ч', 'м', 'СЕЙЧАС']
};

function parsePrayerTime(entry, base, tz) {
  const timeStr = typeof entry === 'string' ? entry : (entry && (entry.time || entry.formatted));
  if (!timeStr) return null;
  const [h, m] = String(timeStr).replace(/\s*\(.*\)/, '').trim().split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  const inst = locationInstant(h, m, tz);
  if (inst !== null) return inst;
  const d = new Date(base);
  d.setHours(h, m, 0, 0);
  return d.getTime();
}

/**
 * Compute what the toolbar icon should show: a live countdown to the next prayer,
 * turning amber / red as the time approaches, and "NOW" for 15 minutes after the adhan.
 */
async function updateActionBadge() {
  try {
    const data = await chrome.storage.local.get(['cachedPrayerTimes', 'cachedPrayerTimings', 'prayerCacheDate', 'savedLocation', 'calculationMethod', 'prayerMadhab', 'dstShiftMinutes', 'dstMode', 'userExplicitlyChoseMethod', 'athar_timings_retry_at']);
    const timings = (await ensureTodaysTimings(data)) || data.cachedPrayerTimings;
    if (!timings) return;
    const { settings = {} } = await chrome.storage.sync.get(['settings']);
    const lang = BADGE_TEXT[settings.uiLanguage] ? settings.uiLanguage : 'ar';
    const [nextLabel, hUnit, mUnit, nowText] = BADGE_TEXT[lang];

    const now = Date.now();
    const today = new Date();
    const list = PRAYER_ORDER
      .map((name) => ({ name, at: parsePrayerTime(timings[name], today, data.savedLocation && data.savedLocation.timezone) }))
      .filter((p) => p.at !== null);
    if (!list.length) return;

    const names = (PRAYER_NOTIF_TEXT[lang] || PRAYER_NOTIF_TEXT.ar).names;
    const locale = (lang === 'ar' && settings.numeralStyle === 'latin') ? 'ar-SA-u-nu-latn' : (LOCALE_BY_LANG[lang] || 'en-US');
    const fmt = (ts) => new Date(ts).toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit', hour12: settings.timeFormat !== '24' });

    // Within 15 minutes after the adhan: show NOW
    const justStarted = [...list].reverse().find((p) => p.at <= now && now - p.at < 15 * 60 * 1000);
    if (justStarted) {
      await chrome.action.setBadgeText({ text: nowText });
      await chrome.action.setBadgeBackgroundColor({ color: '#0a7d4f' });
      await chrome.action.setTitle({ title: 'Athar Tab\n' + names[justStarted.name] + ' • ' + fmt(justStarted.at) });
      return;
    }

    let next = list.find((p) => p.at > now);
    if (!next) {
      // After Isha: tomorrow's Fajr (today's time + 24h is accurate to a minute or two)
      const fajr = list.find((p) => p.name === 'Fajr') || list[0];
      next = { name: fajr.name, at: fajr.at + 24 * 3600 * 1000 };
    }

    const mins = Math.max(1, Math.ceil((next.at - now) / 60000));
    const hh = Math.floor(mins / 60);
    const mm = mins % 60;
    const badge = mins >= 60 ? hh + ':' + String(mm).padStart(2, '0') : mins + (lang === 'ar' || lang === 'ur' ? '' : 'm');
    const color = mins <= 5 ? '#c92a2a' : mins <= 15 ? '#d9480f' : mins <= 60 ? '#b8860b' : '#0b5d4b';

    await chrome.action.setBadgeText({ text: badge });
    await chrome.action.setBadgeBackgroundColor({ color });
    if (chrome.action.setBadgeTextColor) await chrome.action.setBadgeTextColor({ color: '#ffffff' });
    const left = (hh ? hh + ' ' + hUnit + ' ' : '') + mm + ' ' + mUnit;
    await chrome.action.setTitle({ title: 'Athar Tab\n' + nextLabel + ': ' + names[next.name] + ' • ' + fmt(next.at) + '\n(' + left + ')' });
  } catch (err) {
    console.warn('Athar TAB: badge update failed:', err.message);
  }
}

const SUNRISE_NAME = { ar: 'الشروق', en: 'Sunrise', fr: 'Lever du soleil', tr: 'Güneş', ur: 'طلوع آفتاب', hi: 'सूर्योदय', id: 'Terbit', es: 'Amanecer', de: 'Sonnenaufgang', ru: 'Восход' };

/** Data for the toolbar popup: today's prayers, which is next, and display strings. */
async function buildPrayerSnapshot() {
  const data = await chrome.storage.local.get(['cachedPrayerTimes', 'cachedPrayerTimings', 'prayerCacheDate', 'savedLocation', 'calculationMethod', 'prayerMadhab', 'dstShiftMinutes', 'dstMode', 'userExplicitlyChoseMethod', 'athar_timings_retry_at']);
  const timings = (await ensureTodaysTimings(data)) || data.cachedPrayerTimings;
  if (!timings) return null;
  const { settings = {} } = await chrome.storage.sync.get(['settings']);
  const lang = BADGE_TEXT[settings.uiLanguage] ? settings.uiLanguage : 'ar';
  const names = (PRAYER_NOTIF_TEXT[lang] || PRAYER_NOTIF_TEXT.ar).names;
  const locale = (lang === 'ar' && settings.numeralStyle === 'latin') ? 'ar-SA-u-nu-latn' : (LOCALE_BY_LANG[lang] || 'en-US');
  const fmt = (ts) => new Date(ts).toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit', hour12: settings.timeFormat !== '24' });
  const today = new Date();
  const tz = data.savedLocation && data.savedLocation.timezone;
  const order = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  const list = order
    .map((name) => ({ name, at: parsePrayerTime(timings[name], today, tz) }))
    .filter((p) => p.at !== null)
    .map((p) => ({ name: p.name, at: p.at, time: fmt(p.at), label: p.name === 'Sunrise' ? SUNRISE_NAME[lang] : names[p.name] }));
  if (!list.length) return null;
  const now = Date.now();
  let next = list.find((p) => p.name !== 'Sunrise' && p.at > now);
  let nextAt = next && next.at;
  if (!next) {
    const fajr = list.find((p) => p.name === 'Fajr') || list[0];
    next = fajr; nextAt = fajr.at + 24 * 3600 * 1000;
  }
  return {
    lang, rtl: lang === 'ar' || lang === 'ur', title: BADGE_TEXT[lang][0], nowText: BADGE_TEXT[lang][3],
    units: [BADGE_TEXT[lang][1], BADGE_TEXT[lang][2]], city: data.savedLocation ? localizedPlace(data.savedLocation, lang).city : '',
    list, nextName: next.name, nextAt, nextLabel: next.label, nextTime: fmt(nextAt), locale
  };
}

const PRAYER_NOTIF_TEXT = {
  ar: { title: 'حيّ على الصلاة', body: (p) => 'حان الآن موعد ' + p, stop: 'إيقاف الأذان', names: { Fajr: 'صلاة الفجر', Dhuhr: 'صلاة الظهر', Asr: 'صلاة العصر', Maghrib: 'صلاة المغرب', Isha: 'صلاة العشاء' } },
  en: { title: 'Time for Prayer', body: (p) => 'It is now time for ' + p, stop: 'Stop Azan', names: { Fajr: 'Fajr', Dhuhr: 'Dhuhr', Asr: 'Asr', Maghrib: 'Maghrib', Isha: 'Isha' } },
  fr: { title: 'Heure de la prière', body: (p) => 'Il est l’heure de ' + p, stop: 'Arrêter l’Adhan', names: { Fajr: 'Fajr', Dhuhr: 'Dhuhr', Asr: 'Asr', Maghrib: 'Maghrib', Isha: 'Isha' } },
  tr: { title: 'Namaz Vakti', body: (p) => p + ' vakti girdi', stop: 'Ezanı Durdur', names: { Fajr: 'Sabah', Dhuhr: 'Öğle', Asr: 'İkindi', Maghrib: 'Akşam', Isha: 'Yatsı' } },
  ur: { title: 'نماز کا وقت', body: (p) => p + ' کا وقت ہو گیا', stop: 'اذان بند کریں', names: { Fajr: 'فجر', Dhuhr: 'ظہر', Asr: 'عصر', Maghrib: 'مغرب', Isha: 'عشاء' } },
  hi: { title: 'नमाज़ का समय', body: (p) => p + ' का समय हो गया', stop: 'अज़ान बंद करें', names: { Fajr: 'फ़ज्र', Dhuhr: 'ज़ुहर', Asr: 'अस्र', Maghrib: 'मग़रिब', Isha: 'इशा' } },
  id: { title: 'Waktu Shalat', body: (p) => 'Sekarang waktu ' + p, stop: 'Hentikan Adzan', names: { Fajr: 'Subuh', Dhuhr: 'Zuhur', Asr: 'Asar', Maghrib: 'Magrib', Isha: 'Isya' } },
  es: { title: 'Hora de la oración', body: (p) => 'Es hora de ' + p, stop: 'Detener el Azan', names: { Fajr: 'Fayr', Dhuhr: 'Dhuhr', Asr: 'Asr', Maghrib: 'Magrib', Isha: 'Isha' } },
  de: { title: 'Gebetszeit', body: (p) => 'Es ist Zeit für ' + p, stop: 'Adhan stoppen', names: { Fajr: 'Fadschr', Dhuhr: 'Dhuhr', Asr: 'Asr', Maghrib: 'Maghrib', Isha: 'Ischa' } },
  ru: { title: 'Время намаза', body: (p) => 'Наступило время: ' + p, stop: 'Остановить азан', names: { Fajr: 'Фаджр', Dhuhr: 'Зухр', Asr: 'Аср', Maghrib: 'Магриб', Isha: 'Иша' } }
};


const SOON_TEXT = {
  ar: (m, p) => ['اقترب موعد الصلاة (' + m + ' دقيقة)', 'باقي ' + m + ' دقيقة على أذان ' + p + ' — استعد للوضوء والصلاة 🕌'],
  en: (m, p) => ['Prayer is near (' + m + ' min)', m + ' minutes until ' + p + ' — get ready for wudu and prayer 🕌'],
  fr: (m, p) => ['La prière approche (' + m + ' min)', m + ' minutes avant ' + p + ' — préparez-vous aux ablutions 🕌'],
  tr: (m, p) => ['Namaz vakti yaklaşıyor (' + m + ' dk)', p + ' vaktine ' + m + ' dakika kaldı — abdest için hazırlanın 🕌'],
  ur: (m, p) => ['نماز کا وقت قریب (' + m + ' منٹ)', p + ' میں ' + m + ' منٹ باقی ہیں — وضو کی تیاری کریں 🕌'],
  hi: (m, p) => ['नमाज़ का समय क़रीब (' + m + ' मिनट)', p + ' में ' + m + ' मिनट बाक़ी हैं — वुज़ू की तैयारी करें 🕌'],
  id: (m, p) => ['Waktu shalat hampir tiba (' + m + ' mnt)', m + ' menit lagi ' + p + ' — bersiaplah berwudhu 🕌'],
  es: (m, p) => ['La oración se acerca (' + m + ' min)', 'Faltan ' + m + ' minutos para ' + p + ' — prepárate para el wudu 🕌'],
  de: (m, p) => ['Gebetszeit naht (' + m + ' Min.)', 'Noch ' + m + ' Minuten bis ' + p + ' — bereite dich auf Wudu vor 🕌'],
  ru: (m, p) => ['Скоро намаз (' + m + ' мин)', 'До ' + p + ' осталось ' + m + ' мин — подготовьтесь к омовению 🕌']
};

async function showSoonNotification(prayer, minutes) {
  const key = 'soon_' + minutes + 'm_' + prayer + '_' + todayKey();
  if (!(await claimNotification(key))) return;
  const { settings = {} } = await chrome.storage.sync.get(['settings']);
  const lang = SOON_TEXT[settings.uiLanguage] ? settings.uiLanguage : 'ar';
  const names = (PRAYER_NOTIF_TEXT[lang] || PRAYER_NOTIF_TEXT.ar).names;
  const [title, message] = SOON_TEXT[lang](minutes, names[prayer] || prayer);
  notify(key, { title, message, iconUrl: REMINDER_ICON_URL, priority: minutes <= 5 ? 2 : 1 });
}


const AZKAR_TEXT = {
  ar: { m: ['أذكار الصباح 🌅', '«أصبحنا وأصبح الملك لله» — ابدأ يومك بذكر الله وحفظه'], e: ['أذكار المساء 🌇', '«أمسينا وأمسى الملك لله» — حصّن نفسك بأذكار المساء'], open: 'افتح الأذكار' },
  en: { m: ['Morning Adhkar 🌅', 'Start your day under Allah’s protection with the morning remembrance'], e: ['Evening Adhkar 🌇', 'Protect your evening with the evening remembrance'], open: 'Open Adhkar' },
  fr: { m: ['Adhkar du matin 🌅', 'Commencez la journée sous la protection d’Allah'], e: ['Adhkar du soir 🌇', 'Protégez votre soirée par les adhkar du soir'], open: 'Ouvrir les adhkar' },
  tr: { m: ['Sabah Zikirleri 🌅', 'Güne Allah’ın korumasında, sabah zikirleriyle başlayın'], e: ['Akşam Zikirleri 🌇', 'Akşamınızı akşam zikirleriyle koruyun'], open: 'Zikirleri aç' },
  ur: { m: ['صبح کے اذکار 🌅', 'دن کا آغاز اللہ کی حفاظت اور ذکر سے کریں'], e: ['شام کے اذکار 🌇', 'شام کے اذکار سے اپنی حفاظت کریں'], open: 'اذکار کھولیں' },
  hi: { m: ['सुबह के अज़कार 🌅', 'दिन की शुरुआत अल्लाह की हिफ़ाज़त और ज़िक्र से करें'], e: ['शाम के अज़कार 🌇', 'शाम के अज़कार से अपनी हिफ़ाज़त करें'], open: 'अज़कार खोलें' },
  id: { m: ['Zikir Pagi 🌅', 'Mulai hari dengan zikir pagi dalam lindungan Allah'], e: ['Zikir Petang 🌇', 'Lindungi sore Anda dengan zikir petang'], open: 'Buka zikir' },
  es: { m: ['Adhkar de la mañana 🌅', 'Empieza el día bajo la protección de Alá'], e: ['Adhkar de la tarde 🌇', 'Protege tu tarde con los adhkar vespertinos'], open: 'Abrir adhkar' },
  de: { m: ['Morgen-Adhkar 🌅', 'Beginne den Tag unter Allahs Schutz'], e: ['Abend-Adhkar 🌇', 'Schütze deinen Abend mit den Abend-Adhkar'], open: 'Adhkar öffnen' },
  ru: { m: ['Утренние азкары 🌅', 'Начните день под защитой Аллаха'], e: ['Вечерние азкары 🌇', 'Защитите вечер вечерними азкарами'], open: 'Открыть азкары' }
};
const AZKAR_WINDOWS = { m: [7, 12], e: [17, 23] }; // hour windows in which a missed reminder is still delivered

function nextOccurrence(hour) {
  const d = new Date();
  d.setHours(hour, 0, 0, 0);
  if (d.getTime() <= Date.now() + 1000) d.setDate(d.getDate() + 1);
  return d.getTime();
}

async function showAzkarNotification(kind) {
  const key = 'azkar_' + kind + '_' + todayKey();
  if (!(await claimNotification(key))) return;
  const { settings = {} } = await chrome.storage.sync.get(['settings']);
  if (settings.azkarNotification !== true) return;
  const T = AZKAR_TEXT[settings.uiLanguage] || AZKAR_TEXT.ar;
  const [title, message] = T[kind];
  notify(key, { title, message, iconUrl: AZKAR_ICON_URL, priority: 1, buttons: [{ title: T.open }] });
}

/** Deliver a reminder that was missed (browser was closed at 7:00 / 17:00) as soon as the browser is back, within its window. */
async function azkarCatchUp(settings) {
  if (settings.azkarNotification !== true) return;
  const h = new Date().getHours();
  if (h >= AZKAR_WINDOWS.m[0] && h < AZKAR_WINDOWS.m[1]) await showAzkarNotification('m');
  if (h >= AZKAR_WINDOWS.e[0] && h < AZKAR_WINDOWS.e[1]) await showAzkarNotification('e');
}

function scheduleAzkarAlarms(settings) {
  if (settings.azkarNotification !== true) return;
  chrome.alarms.create('athar_azkar_morning', { when: nextOccurrence(7) });
  chrome.alarms.create('athar_azkar_evening', { when: nextOccurrence(17) });
}

// Bumped by every stop, so a play still retrying can see it was cancelled.
let azanRun = 0;

async function playAzanInBackground(voice, prayer) {
  const run = ++azanRun;
  try {
    const voiceKey = voice || 'qatami';
    const voiceUrl = AZAN_AUDIO_URLS[voiceKey] || AZAN_AUDIO_URLS.makkah;
    if (!voiceUrl) return;

    chrome.storage.session.set({ azanPlaying: { prayer: prayer || '', at: Date.now() } }).catch(() => {});
    const ready = await setupOffscreenDocument();
    if (run !== azanRun) { await closeOffscreenDocument(); return; } // stopped while booting
    if (ready) {
      // The offscreen page may still be booting; retry until its listener answers.
      for (let i = 0; i < 6 && run === azanRun; i++) {
        try {
          const res = await chrome.runtime.sendMessage({ action: 'playAzanAudio', url: voiceUrl });
          if (run !== azanRun) { stopAzanInBackground(); return; } // stopped while starting
          if (res?.success) { startAzanWatchdog(run); return; }
        } catch (_) { /* listener not ready yet */ }
        await new Promise((r) => setTimeout(r, 400));
      }
    }
  } catch (err) {
    console.error('Athar TAB: playAzanInBackground failed:', err);
  }
  // Only reached when playback never started
  if (run === azanRun) chrome.storage.session.remove('azanPlaying').catch(() => {});
}

async function stopAzanInBackground() {
  azanRun++;
  clearInterval(azanWatchdog);
  chrome.storage.session.remove('azanPlaying').catch(() => {});
  // Stop first, then tear the offscreen page down, so the audio dies even if closing fails.
  try { await chrome.runtime.sendMessage({ action: 'stopAzanAudio' }); } catch (_) {}
  await closeOffscreenDocument();
}

// Windows/macOS can dismiss a toast (X button, swipe, Action Center "clear") without
// firing onClosed. While the azan plays, poll: once no prayer notification is left, stop.
let azanWatchdog = 0;
function startAzanWatchdog(run) {
  clearInterval(azanWatchdog);
  azanWatchdog = setInterval(async () => {
    if (run !== azanRun) { clearInterval(azanWatchdog); return; }
    try {
      const all = await chrome.notifications.getAll();
      if (!Object.keys(all || {}).some((id) => id.startsWith('prayer_'))) stopAzanInBackground();
    } catch (_) {}
  }, 2000);
}

/**
 * De-duplication helpers: every notification type fires at most once per day per prayer,
 * even if alarms are recreated, fire late (browser restart / extension update) or run twice.
 */
const NOTIF_LOG_KEY = 'athar_notif_log';
const STALE_ALARM_MS = 2 * 60 * 1000;
const inflightNotifKeys = new Set();

function isStaleAlarm(alarm) {
  return Boolean(alarm.scheduledTime) && Date.now() - alarm.scheduledTime > STALE_ALARM_MS;
}

async function claimNotification(key) {
  if (inflightNotifKeys.has(key)) return false;
  inflightNotifKeys.add(key);
  try {
    const res = await chrome.storage.local.get([NOTIF_LOG_KEY]);
    const log = res[NOTIF_LOG_KEY] || {};
    if (log[key]) return false;
    const now = Date.now();
    const pruned = Object.fromEntries(Object.entries(log).filter(([, ts]) => now - ts < 36 * 3600 * 1000));
    pruned[key] = now;
    await chrome.storage.local.set({ [NOTIF_LOG_KEY]: pruned });
    return true;
  } finally {
    setTimeout(() => inflightNotifKeys.delete(key), 5000);
  }
}

async function clearAllNotifications() {
  try {
    const all = await new Promise((resolve) => chrome.notifications.getAll((n) => resolve(n || {})));
    await Promise.all(Object.keys(all).map((id) => new Promise((r) => chrome.notifications.clear(id, () => r()))));
  } catch (_) { /* ignore */ }
}

/** Coalesce concurrent schedule requests (install + startup + every new tab) into one run. */
let scheduleRunning = false;
let schedulePending = false;
async function scheduleOnce() {
  if (scheduleRunning) { schedulePending = true; return; }
  scheduleRunning = true;
  try {
    do {
      schedulePending = false;
      await schedulePrayerAlarmsImpl();
      await updateActionBadge();
    } while (schedulePending);
  } finally {
    scheduleRunning = false;
  }
}

/**
 * Extension installation / update handler
 */
chrome.runtime.onInstalled.addListener((details) => {
  console.log('Athar TAB installed/updated:', details.reason);
  if (details.reason === 'install') {
    // First install: show the welcome guide on the first new tab and open one for the user
    chrome.storage.local.set({ showWelcome: true });
    try { chrome.tabs.create({}); } catch (e) { /* ignore */ }
  }
  if (details.reason === 'update') {
    // Updated: clear pending-update state and flag What's New for the next new tab
    chrome.storage.local.remove('pendingUpdate');
    chrome.storage.local.set({ showWhatsNew: chrome.runtime.getManifest().version });
    // Drop anything left over from the previous version so users never see stacked dialogs
    clearAllNotifications();
    stopAzanInBackground();
  }

  // Set default settings if not yet present
  chrome.storage.sync.get(['settings'], (res) => {
    if (!res.settings) {
      const defaultSettings = {
        language: 'ar',
        translation: 'eng-abdelhaleem',
        reciter: 'ar.alafasy',
        calcMethod: 4, // Umm Al-Qura
        madhab: 'shafi',
        timeFormat: '12',
        showSeconds: false,
        showBismillah: true,
        bgType: 'image',
        bgSource: 'pixabay_all',
        bgPreset: 'royal_gold',
        prayerNotification: true,
        prayerSoonNotification: true,
        azanSoundNotification: true,
        azanVoice: 'qatami',
        azkarNotification: false
      };
      chrome.storage.sync.set({ settings: defaultSettings });
    }
  });

  // Create recurring alarms
  setupMidnightAlarm();
  chrome.alarms.create(ALARM_CHECK_PRAYERS, { periodInMinutes: 30 });
  chrome.alarms.create(ALARM_BADGE_TICK, { periodInMinutes: 1 });
  scheduleOnce();
  updateActionBadge();
});

/* ---------- Extension update notification ---------- */
const ALARM_UPDATE_CHECK = 'athar_update_check';

async function announceUpdate(version) {
  const { pendingUpdate } = await chrome.storage.local.get('pendingUpdate');
  if (pendingUpdate === version) return; // already announced, don't nag
  await chrome.storage.local.set({ pendingUpdate: version });
  chrome.action.setBadgeText({ text: 'NEW' });
  chrome.action.setBadgeBackgroundColor({ color: '#d4af37' });
  const isAr = (await uiLang()) === 'ar';
  notify('update_available', {
    iconUrl: UPDATE_ICON_URL,
    title: isAr ? 'أثر تاب – تحديث جديد' : 'Athar Tab – Update available',
    message: isAr ? `v${version} — انقر للتحديث الآن` : `v${version} — Click to update now`,
    requireInteraction: true
  });
}

function checkForUpdate() {
  try {
    chrome.runtime.requestUpdateCheck((status, details) => {
      if (chrome.runtime.lastError) return;
      if (status === 'update_available' && details?.version) announceUpdate(details.version);
    });
  } catch (e) { console.warn('Athar TAB: update check failed', e); }
}

// Chrome downloaded a new version and is waiting to apply it
chrome.runtime.onUpdateAvailable.addListener((details) => announceUpdate(details.version));

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_UPDATE_CHECK) checkForUpdate();
});

function setupUpdateChecks() {
  chrome.alarms.create(ALARM_UPDATE_CHECK, { delayInMinutes: 1, periodInMinutes: 360 });
}
setupUpdateChecks();

chrome.runtime.onStartup.addListener(() => {
  checkForUpdate();
  chrome.alarms.create(ALARM_CHECK_PRAYERS, { periodInMinutes: 30 });
  chrome.alarms.create(ALARM_BADGE_TICK, { periodInMinutes: 1 });
  scheduleOnce();
  updateActionBadge();
});

/**
 * Setup midnight alarm for daily azkar progress reset
 */
function setupMidnightAlarm() {
  const now = new Date();
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 5);
  const msUntilMidnight = tomorrow.getTime() - now.getTime();

  chrome.alarms.create(ALARM_MIDNIGHT_RESET, {
    when: Date.now() + msUntilMidnight,
    periodInMinutes: 24 * 60
  });
}

function todayKey(d = new Date()) {
  return `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
}

/**
 * Make sure we have today's prayer times even if no new tab was opened today.
 */
async function ensureTodaysTimings(data) {
  if (data.cachedPrayerTimes && data.prayerCacheDate === todayKey()) return data.cachedPrayerTimes;
  // Don't hammer the API every minute while offline / API down
  if (Date.now() < (data.athar_timings_retry_at || 0)) return data.cachedPrayerTimes || null;

  try {
    const loc = data.savedLocation || { latitude: 30.0444, longitude: 31.2357, timezone: 'Africa/Cairo' };
    const lat = Number(loc.latitude);
    const lon = Number(loc.longitude);
    const inEgypt = loc.isEgypt || loc.timezone === 'Africa/Cairo' || (lat >= 21.5 && lat <= 32.2 && lon >= 24.5 && lon <= 37.0);

    let method = data.calculationMethod ?? (inEgypt ? 5 : 4);
    if (inEgypt && method === 4 && !data.userExplicitlyChoseMethod) {
      method = 5;
    }
    const school = (data.prayerMadhab === 'hanafi' || data.prayerMadhab === 1) ? 1 : 0;
    const tz = loc.timezone || (inEgypt ? 'Africa/Cairo' : 'Asia/Riyadh');
    const url = `https://api.aladhan.com/v1/timings/${todayKey()}?latitude=${loc.latitude}&longitude=${loc.longitude}&method=${method}&school=${school}&timezonestring=${encodeURIComponent(tz)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const json = await res.json();
    if (json.code === 200 && json.data) {
      const shiftMin = data.dstShiftMinutes || 0;
      const times = {};
      for (const name of ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha']) {
        const rawTime = json.data.timings[name];
        const adjustedTime = shiftTimeString(rawTime, shiftMin);
        times[name] = { name, time: adjustedTime, rawApiTime: rawTime };
      }
      await chrome.storage.local.set({ cachedPrayerTimes: times, prayerCacheDate: todayKey(), athar_timings_retry_at: 0 });
      return times;
    }
  } catch (err) {
    console.warn('Athar TAB: background prayer refresh failed:', err.message);
    try { await chrome.storage.local.set({ athar_timings_retry_at: Date.now() + 10 * 60000 }); } catch (_) {}
  }
  return data.cachedPrayerTimes || null;
}

/**
 * Schedule upcoming prayer alarms:
 * - Exactly 15 minutes before prayer (soon_15m)
 * - Exactly 5 minutes before prayer (soon_5m)
 * - Exactly at prayer time (0 minutes)
 * NEVER every minute, and only when the user has enabled notifications.
 */
async function schedulePrayerAlarmsImpl() {
  try {
    const syncData = await chrome.storage.sync.get(['settings']);
    const settings = syncData.settings || {};

    const data = await chrome.storage.local.get(['cachedPrayerTimes', 'cachedPrayerTimings', 'prayerCacheDate', 'savedLocation', 'calculationMethod', 'prayerMadhab', 'dstShiftMinutes', 'dstMode', 'userExplicitlyChoseMethod', 'athar_timings_retry_at']);
    const timings = (await ensureTodaysTimings(data)) || data.cachedPrayerTimings;
    // Clear only after timings are in hand (a hung fetch must not leave zero alarms)
    await clearPrayerAlarms();

    // Azkar reminders are independent of prayer timings and of the prayer toggles
    scheduleAzkarAlarms(settings);
    await azkarCatchUp(settings);

    if (!timings) return;

    if (settings.prayerNotification === false && settings.prayerSoonNotification === false && settings.azanSoundNotification === false) {
      return;
    }

    const now = Date.now();
    const prayers = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

    for (const prayer of prayers) {
      const prayerObj = timings[prayer];
      if (!prayerObj) continue;

      const timeStr = typeof prayerObj === 'string' ? prayerObj : (prayerObj.time || prayerObj.formatted);
      if (!timeStr) continue;

      const clean = timeStr.replace(/\s*\(.*\)/, '').trim();
      const [hours, minutes] = clean.split(':').map(Number);
      if (isNaN(hours) || isNaN(minutes)) continue;

      const inst = locationInstant(hours, minutes, data.savedLocation && data.savedLocation.timezone);
      let prayerTime;
      if (inst !== null) {
        prayerTime = inst;
      } else {
        const prayerDate = new Date();
        prayerDate.setHours(hours, minutes, 0, 0);
        prayerTime = prayerDate.getTime();
      }

      // 1. Exact Prayer Time Alarm (0 minutes)
      if (prayerTime > now && (settings.prayerNotification !== false || settings.azanSoundNotification !== false)) {
        chrome.alarms.create(`${ALARM_PRAYER_PREFIX}${prayer}`, { when: prayerTime });
      }

      // 2. 15 Minutes Pre-Prayer Alarm
      const time15m = prayerTime - 15 * 60 * 1000;
      if (time15m > now && settings.prayerSoonNotification !== false) {
        chrome.alarms.create(`${ALARM_SOON_15M_PREFIX}${prayer}`, { when: time15m });
      }

      // 3. 5 Minutes Pre-Prayer Alarm
      const time5m = prayerTime - 5 * 60 * 1000;
      if (time5m > now && settings.prayerSoonNotification !== false) {
        chrome.alarms.create(`${ALARM_SOON_5M_PREFIX}${prayer}`, { when: time5m });
      }
    }

  } catch (err) {
    console.error('Athar TAB: Error scheduling prayer alarms:', err);
  }
}

/**
 * Clear existing prayer alarms safely (including legacy alarm names)
 */
async function clearPrayerAlarms() {
  try {
    const alarms = await chrome.alarms.getAll();
    for (const alarm of alarms) {
      if (
        alarm.name.startsWith(ALARM_PRAYER_PREFIX) ||
        alarm.name.startsWith(ALARM_SOON_15M_PREFIX) ||
        alarm.name.startsWith(ALARM_SOON_5M_PREFIX) ||
        alarm.name.startsWith('athar_soon_') ||
        alarm.name.startsWith('prayer_') ||
        alarm.name.startsWith('athar_azkar_')
      ) {
        await chrome.alarms.clear(alarm.name);
      }
    }
  } catch (err) {
    console.warn('Athar TAB: Error clearing prayer alarms:', err);
  }
}

/**
 * Alarm listener
 */
chrome.alarms.onAlarm.addListener(async (alarm) => {
  // Midnight reset
  if (alarm.name === ALARM_MIDNIGHT_RESET) {
    console.log('Athar TAB: Midnight reset triggered');
    await chrome.storage.local.remove(['azkar_progress_today', 'azkar_progress_date']);
    return;
  }

  // Periodic check (every 30 mins)
  if (alarm.name === ALARM_CHECK_PRAYERS) {
    scheduleOnce();
    return;
  }

  if (alarm.name === ALARM_BADGE_CLEAR) {
    updateActionBadge();
    return;
  }

  if (alarm.name === ALARM_BADGE_TICK) {
    updateActionBadge();
    return;
  }

  // Everything below shows UI: ignore alarms that fired late (e.g. right after an update or browser start)
  if (isStaleAlarm(alarm)) return;

  // Morning / Evening Azkar reminders (then schedule the next day's)
  if (alarm.name === 'athar_azkar_morning' || alarm.name === 'athar_azkar_evening') {
    await showAzkarNotification(alarm.name === 'athar_azkar_morning' ? 'm' : 'e');
    scheduleOnce();
    return;
  }

  // "Prayer is near" notifications (15 and 5 minutes before)
  if (alarm.name.startsWith(ALARM_SOON_15M_PREFIX)) {
    await showSoonNotification(alarm.name.replace(ALARM_SOON_15M_PREFIX, ''), 15);
    return;
  }
  if (alarm.name.startsWith(ALARM_SOON_5M_PREFIX)) {
    await showSoonNotification(alarm.name.replace(ALARM_SOON_5M_PREFIX, ''), 5);
    return;
  }

  // Exact Prayer Time notification (0 minutes)
  if (alarm.name.startsWith(ALARM_PRAYER_PREFIX)) {
    const prayer = alarm.name.replace(ALARM_PRAYER_PREFIX, '');
    // One notification + one azan per prayer per day, no matter how many times the alarm re-fires
    if (!(await claimNotification(`prayer_${prayer}_${todayKey()}`))) return;
    const syncData = await chrome.storage.sync.get(['settings']);
    const settings = syncData.settings || {};
    const T = PRAYER_NOTIF_TEXT[settings.uiLanguage] || PRAYER_NOTIF_TEXT.ar;
    const prayerName = T.names[prayer] || prayer;
    const azanOn = settings.azanSoundNotification !== false;

    // 1. Show Desktop Notification (also whenever Azan audio plays, so it can always be stopped)
    if (settings.prayerNotification !== false || azanOn) {
      notify(`prayer_${prayer}_${todayKey()}`, {
        title: T.title,
        iconUrl: AZAN_ICON_URL,
        message: T.body(prayerName),
        buttons: azanOn ? [{ title: T.stop }] : [],
        priority: 2
        // No requireInteraction: on Windows a "sticky" toast closed with X goes to Action
        // Center without onClosed, so the azan kept playing. A normal toast reports the close.
      });
    }

    // 2. Update Extension Badge (shows NOW for 15 minutes, then the next countdown)
    updateActionBadge();
    chrome.alarms.create(ALARM_BADGE_CLEAR, { delayInMinutes: 15.1 });

    // 3. Play Azan Audio in the background (even if Athar Tab is closed!)
    if (settings.azanSoundNotification !== false) {
      playAzanInBackground(settings.azanVoice || 'qatami', prayerName);
    }
  }
});

/**
 * Handle notification clicks & dismissals to stop background Azan
 */
chrome.notifications.onButtonClicked?.addListener((notificationId) => {
  if (notificationId === 'update_available') { chrome.notifications.clear(notificationId); chrome.runtime.reload(); return; }
  if (notificationId.startsWith('azkar_')) { chrome.tabs.create({}); chrome.notifications.clear(notificationId); return; }
  if (!notificationId.startsWith('prayer_')) { chrome.notifications.clear(notificationId); return; }
  stopAzanInBackground();
  chrome.notifications.clear(notificationId);
});

chrome.notifications.onClicked?.addListener((notificationId) => {
  if (notificationId === 'update_available') { chrome.notifications.clear(notificationId); chrome.runtime.reload(); return; }
  if (notificationId.startsWith('azkar_')) { chrome.tabs.create({}); chrome.notifications.clear(notificationId); return; }
  if (!notificationId.startsWith('prayer_')) { chrome.notifications.clear(notificationId); return; }
  stopAzanInBackground();
  chrome.notifications.clear(notificationId);
});

chrome.notifications.onClosed?.addListener((notificationId) => {
  // Any close stops the Azan: Windows/macOS native toasts do not always report byUser for the X button.
  if (!notificationId?.startsWith('prayer_')) return;
  stopAzanInBackground();
});

/**
 * Message listener for communication with newtab page and offscreen player
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || sender.id !== chrome.runtime.id) return;
  if (message.action === 'refreshPrayerAlarms') {
    scheduleOnce().then(() => sendResponse({ success: true }));
    return true; // async response
  }

  if (message.action === 'azanAudioEnded') {
    azanRun++;
    clearInterval(azanWatchdog);
    chrome.storage.session.remove('azanPlaying').catch(() => {});
    closeOffscreenDocument();
    return;
  }

  if (message.action === 'stopAzanBackground') {
    stopAzanInBackground().then(() => sendResponse({ success: true }));
    return true;
  }

  if (message.action === 'testNotification') {
    // Spam protection: one test notification per 4 seconds, always replacing the previous one
    if (Date.now() - (globalThis.__lastTestNotif || 0) < 4000) { sendResponse({ success: true, throttled: true }); return true; }
    globalThis.__lastTestNotif = Date.now();
    uiLang().then((lang) => notify('test_notification', {
      iconUrl: TEST_ICON_URL,
      title: lang === 'ar' ? 'أثر تاب - تجربة الإشعار' : 'Athar Tab - Test notification',
      message: lang === 'ar' ? 'إشعارات مواقيت الصلاة تعمل بنجاح' : 'Prayer time notifications are working',
      priority: 1
    }));
    sendResponse({ success: true });
    return true;
  }

  if (message.action === 'getPrayerSnapshot') {
    buildPrayerSnapshot().then((snap) => sendResponse({ success: Boolean(snap), snap })).catch(() => sendResponse({ success: false }));
    return true;
  }

  if (message.action === 'updateBadge') {
    if (message.text !== undefined) {
      chrome.action.setBadgeText({ text: message.text });
      if (message.color) {
        chrome.action.setBadgeBackgroundColor({ color: message.color });
      }
    }
    sendResponse({ success: true });
    return true;
  }
});

// Refresh the toolbar badge/tooltip immediately when the UI language or time/digit format changes
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'sync' || !changes.settings) return;
  const o = changes.settings.oldValue || {}, n = changes.settings.newValue || {};
  if (o.uiLanguage !== n.uiLanguage || o.timeFormat !== n.timeFormat || o.numeralStyle !== n.numeralStyle) updateActionBadge();
});
