/**
 * Athar Tab - Prayer Times Module
 * Handles prayer time calculation via Aladhan API, countdown tracking,
 * Hijri date formatting, and azan notification alarms.
 */

// ─── Constants ───────────────────────────────────────────────────────────────

const ALADHAN_API = 'https://api.aladhan.com/v1/timings';

/** Default fallback coordinates (Mecca) */
const DEFAULT_LOCATION = { latitude: 21.4225, longitude: 39.8262 };

/** Prayer names in order */
const PRAYER_NAMES = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

/** Arabic prayer names */
const PRAYER_NAMES_AR = {
  Fajr: 'الفجر',
  Sunrise: 'الشروق',
  Dhuhr: 'الظهر',
  Asr: 'العصر',
  Maghrib: 'المغرب',
  Isha: 'العشاء',
};

/** Supported calculation methods */
const CALCULATION_METHODS = [
  { id: 0, name: 'Shia Ithna-Ashari', nameAr: 'الشيعة الإثنا عشرية' },
  { id: 1, name: 'University of Islamic Sciences, Karachi', nameAr: 'جامعة العلوم الإسلامية، كراتشي' },
  { id: 2, name: 'Islamic Society of North America (ISNA)', nameAr: 'الجمعية الإسلامية لأمريكا الشمالية' },
  { id: 3, name: 'Muslim World League', nameAr: 'رابطة العالم الإسلامي' },
  { id: 4, name: 'Umm Al-Qura University, Makkah', nameAr: 'جامعة أم القرى، مكة' },
  { id: 5, name: 'Egyptian General Authority of Survey', nameAr: 'الهيئة المصرية العامة للمساحة' },
  { id: 8, name: 'Gulf Region', nameAr: 'منطقة الخليج' },
  { id: 9, name: 'Kuwait', nameAr: 'الكويت' },
  { id: 10, name: 'Qatar', nameAr: 'قطر' },
  { id: 11, name: 'Majlis Ugama Islam Singapura, Singapore', nameAr: 'مجلس أوغاما الإسلامي، سنغافورة' },
  { id: 12, name: 'Union Organization Islamic de France', nameAr: 'اتحاد المنظمات الإسلامية في فرنسا' },
  { id: 13, name: 'Diyanet İşleri Başkanlığı, Turkey', nameAr: 'رئاسة الشؤون الدينية، تركيا' },
  { id: 14, name: 'Spiritual Administration of Muslims of Russia', nameAr: 'الإدارة الروحية لمسلمي روسيا' },
];

/** Eastern-Arabic numeral map */
const EASTERN_NUMERALS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

/** Hijri month names in Arabic */
const HIJRI_MONTHS_AR = [
  'محرم', 'صفر', 'ربيع الأول', 'ربيع الثاني',
  'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان',
  'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة',
];

// ─── State ───────────────────────────────────────────────────────────────────

let prayerTimes = null;
let hijriDate = null;
let userLocation = null;
let calculationMethod = 4; // Default: Umm Al-Qura
let currentSchool = 0; // 0: Shafi/default, 1: Hanafi
let countdownInterval = null;
let use24hFormat = false;

// ─── Storage Helpers ─────────────────────────────────────────────────────────

function storageLocalGet(keys) {
  return new Promise((resolve) => {
    chrome.storage.local.get(keys, (result) => resolve(result));
  });
}

function storageLocalSet(data) {
  return new Promise((resolve) => {
    chrome.storage.local.set(data, () => resolve());
  });
}

// ─── Location ────────────────────────────────────────────────────────────────

/**
 * Get user's geolocation. Falls back to Mecca coordinates.
 */
function getUserLocation() {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      console.warn('Athar Tab – Geolocation not available, using Mecca coordinates.');
      resolve(DEFAULT_LOCATION);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => {
        console.warn('Athar Tab – Geolocation denied/failed, using Mecca coordinates:', error.message);
        resolve(DEFAULT_LOCATION);
      },
      { timeout: 8000, maximumAge: 3600000 }
    );
  });
}

// ─── Utility Functions ───────────────────────────────────────────────────────

/**
 * Convert a Western number to Eastern-Arabic numerals.
 */
function toEasternNumerals(num) {
  return String(num).replace(/\d/g, (d) => EASTERN_NUMERALS[parseInt(d, 10)]);
}

/**
 * Get today's date string in DD-MM-YYYY format (required by Aladhan API).
 */
function getTodayDateString() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

/**
 * Parse a 24h time string "HH:MM" (or "HH:MM (XXX)") into a Date object for today.
 */
function parseTimeToDate(timeStr) {
  // Strip any timezone abbreviation in parentheses
  const clean = timeStr.replace(/\s*\(.*\)/, '').trim();
  const [hours, minutes] = clean.split(':').map(Number);

  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes, 0, 0);
  return date;
}

/**
 * Format a time string to 12h or 24h based on user settings.
 */
function formatTime(timeStr) {
  if (use24hFormat) return timeStr.replace(/\s*\(.*\)/, '').trim();

  const clean = timeStr.replace(/\s*\(.*\)/, '').trim();
  const [h, m] = clean.split(':').map(Number);
  const period = h >= 12 ? 'م' : 'ص';
  const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

/**
 * Format a countdown value in seconds into a readable string.
 */
function formatCountdown(totalSeconds) {
  if (totalSeconds <= 0) return 'حان الآن';

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);

  const parts = [];
  if (hours > 0) parts.push(`${hours} ساعة`);
  if (minutes > 0) parts.push(`${minutes} دقيقة`);
  if (seconds > 0 && hours === 0) parts.push(`${seconds} ثانية`);

  return parts.join(' و ');
}

// ─── API ─────────────────────────────────────────────────────────────────────

/**
 * Fetch prayer times from the Aladhan API.
 */
async function fetchPrayerTimes(location, method) {
  const dateStr = getTodayDateString();
  const lat = location.latitude;
  const lng = location.longitude;
  const m = method !== undefined ? method : calculationMethod;

  const url = `${ALADHAN_API}/${dateStr}?latitude=${lat}&longitude=${lng}&method=${m}&school=${currentSchool}`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Aladhan API responded with status ${response.status}`);
    }

    const data = await response.json();

    if (data.code !== 200 || !data.data) {
      throw new Error('Unexpected Aladhan API response');
    }

    const timings = data.data.timings;
    const hijri = data.data.date.hijri;

    // Build structured prayer times
    const times = {};
    for (const name of PRAYER_NAMES) {
      times[name] = {
        name,
        nameAr: PRAYER_NAMES_AR[name],
        time: timings[name],
        formatted: formatTime(timings[name]),
        date: parseTimeToDate(timings[name]),
      };
    }

    // Build Hijri date object
    const monthName = HIJRI_MONTHS_AR[parseInt(hijri.month.number, 10) - 1] || hijri.month.ar;
    const weekdayName = hijri.weekday?.ar || '';
    const formattedDate = `${weekdayName ? weekdayName + '، ' : ''}${toEasternNumerals(hijri.day)} ${monthName} ${toEasternNumerals(hijri.year)} هـ`;

    const hijriObj = {
      day: hijri.day,
      month: hijri.month.en,
      monthAr: monthName,
      monthNumber: parseInt(hijri.month.number, 10),
      year: hijri.year,
      weekdayAr: weekdayName,
      dayAr: toEasternNumerals(hijri.day),
      yearAr: toEasternNumerals(hijri.year),
      formatted: formattedDate,
      designation: hijri.designation?.abbreviated || 'AH',
    };

    return { times, hijri: hijriObj, rawTimings: timings };
  } catch (error) {
    console.error('Athar Tab – Failed to fetch prayer times:', error.message);
    return null;
  }
}

// ─── Caching ─────────────────────────────────────────────────────────────────

/**
 * Cache prayer times for the day.
 */
async function cachePrayerData(data) {
  if (!data) return;
  try {
    await storageLocalSet({
      cachedPrayerTimes: data.times,
      cachedHijriDate: data.hijri,
      prayerCacheDate: getTodayDateString(),
    });
  } catch (error) {
    console.error('Athar Tab – Failed to cache prayer data:', error.message);
  }
}

/**
 * Load cached prayer data if it is from today.
 */
async function loadCachedPrayerData() {
  try {
    const result = await storageLocalGet(['cachedPrayerTimes', 'cachedHijriDate', 'prayerCacheDate']);

    if (!result.cachedPrayerTimes || result.prayerCacheDate !== getTodayDateString()) {
      return null;
    }

    // Rebuild Date objects from cached times
    const times = result.cachedPrayerTimes;
    for (const name of PRAYER_NAMES) {
      if (times[name]) {
        times[name].date = parseTimeToDate(times[name].time);
      }
    }

    return {
      times,
      hijri: result.cachedHijriDate,
    };
  } catch (error) {
    console.error('Athar Tab – Failed to load cached prayer data:', error.message);
    return null;
  }
}

// ─── Prayer Time Queries ─────────────────────────────────────────────────────

/**
 * Get today's prayer times.
 */
function getPrayerTimes() {
  if (!prayerTimes) return null;

  return PRAYER_NAMES.map((name) => ({
    name,
    nameAr: PRAYER_NAMES_AR[name],
    time: prayerTimes[name] ? prayerTimes[name].formatted : '--:--',
    raw: prayerTimes[name] ? prayerTimes[name].time : null,
  }));
}

/**
 * Get the next upcoming prayer with countdown.
 */
function getNextPrayer() {
  if (!prayerTimes) return null;

  const now = new Date();

  // Only check actual prayer times (exclude Sunrise for notification purposes,
  // but include it in the next-prayer calculation for display)
  for (const name of PRAYER_NAMES) {
    const prayer = prayerTimes[name];
    if (!prayer || !prayer.date) continue;

    if (prayer.date.getTime() > now.getTime()) {
      const diffMs = prayer.date.getTime() - now.getTime();
      const diffSeconds = Math.max(0, Math.floor(diffMs / 1000));

      return {
        name,
        nameAr: PRAYER_NAMES_AR[name],
        time: prayer.formatted,
        remainingSeconds: diffSeconds,
        secondsRemaining: diffSeconds,
        remainingFormatted: formatCountdown(diffSeconds),
      };
    }
  }

  // All prayers have passed today – next is Fajr tomorrow
  const fajr = prayerTimes.Fajr;
  if (fajr && fajr.date) {
    const tomorrowFajr = new Date(fajr.date);
    tomorrowFajr.setDate(tomorrowFajr.getDate() + 1);
    const diffMs = tomorrowFajr.getTime() - now.getTime();
    const diffSeconds = Math.max(0, Math.floor(diffMs / 1000));

    return {
      name: 'Fajr',
      nameAr: PRAYER_NAMES_AR.Fajr,
      time: fajr.formatted,
      remainingSeconds: diffSeconds,
      secondsRemaining: diffSeconds,
      remainingFormatted: formatCountdown(diffSeconds),
      isTomorrow: true,
    };
  }

  return null;
}

/**
 * Get the current prayer period (which prayer we are currently in).
 */
function getCurrentPrayer() {
  if (!prayerTimes) return null;

  const now = new Date();
  let current = null;

  for (const name of PRAYER_NAMES) {
    const prayer = prayerTimes[name];
    if (!prayer || !prayer.date) continue;

    if (prayer.date <= now) {
      current = {
        name,
        nameAr: PRAYER_NAMES_AR[name],
        time: prayer.formatted,
      };
    }
  }

  // If no prayer has started yet today, current period is Isha (from yesterday)
  if (!current) {
    return {
      name: 'Isha',
      nameAr: PRAYER_NAMES_AR.Isha,
      time: prayerTimes.Isha ? prayerTimes.Isha.formatted : '--:--',
    };
  }

  return current;
}

/**
 * Local date key (YYYY-MM-DD) used to decide when the cached Hijri date expires.
 */
function localDateKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function formatHijri(h) {
  const monthNum = parseInt(h.month.number, 10);
  const monthName = HIJRI_MONTHS_AR[monthNum - 1] || h.month.ar;
  const weekdayName = h.weekday?.ar || '';
  return {
    day: h.day,
    monthAr: monthName,
    monthNumber: monthNum,
    year: h.year,
    weekdayAr: weekdayName,
    formatted: `${weekdayName ? weekdayName + '، ' : ''}${toEasternNumerals(h.day)} ${monthName} ${toEasternNumerals(h.year)} هـ`,
  };
}

/**
 * Fetch the live Hijri date from the Aladhan Islamic Calendar API
 * (https://api.aladhan.com/v1/gToH/{DD-MM-YYYY}). Cached once per local day.
 * Falls back to the cache, then to the offline Umm Al-Qura algorithm.
 */
async function fetchFreshHijriDate(force = false) {
  const now = new Date();
  const key = localDateKey(now);

  try {
    if (!force) {
      const c = await storageLocalGet(['hijriSnapshot', 'hijriCacheDate']);
      if (c.hijriSnapshot && c.hijriCacheDate === key) {
        hijriDate = c.hijriSnapshot;
        return hijriDate.formatted;
      }
    }

    const d = String(now.getDate()).padStart(2, '0');
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const res = await fetch(`https://api.aladhan.com/v1/gToH/${d}-${m}-${now.getFullYear()}`, { signal: AbortSignal.timeout(5000) });
    if (res.ok) {
      const data = await res.json();
      if (data && data.code === 200 && data.data && data.data.hijri) {
        hijriDate = formatHijri(data.data.hijri);
        await storageLocalSet({ hijriSnapshot: hijriDate, hijriCacheDate: key });
        return hijriDate.formatted;
      }
    }
  } catch (e) {
    console.warn('Athar TAB: live Hijri date unavailable, using fallback:', e.message);
  }

  // Never trust a stale in-memory value from a previous day
  hijriDate = null;
  return getHijriDate();
}

/**
 * Get the formatted Hijri date (always returns a clean display string).
 */
function getHijriDate(lang = 'ar') {
  if (lang !== 'ar') {
    try {
      const now = new Date();
      const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(now);
      const dateStr = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(now);
      return `${weekday}, ${dateStr}`;
    } catch {
      // fallback to Arabic
    }
  }

  if (hijriDate) {
    if (typeof hijriDate === 'string') return hijriDate;
    if (hijriDate.formatted) return hijriDate.formatted;
    return `${hijriDate.weekdayAr ? hijriDate.weekdayAr + '، ' : ''}${hijriDate.day || ''} ${hijriDate.monthAr || ''} ${hijriDate.year || ''} هـ`.trim();
  }

  // Native algorithmic offline fallback (Dynamic Umm Al-Qura)
  try {
    const now = new Date();
    const weekday = new Intl.DateTimeFormat('ar-SA', { weekday: 'long' }).format(now);
    const dateStr = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(now);
    return `${weekday}، ${dateStr}`;
  } catch {
    return '';
  }
}

// ─── Azan Alarms ─────────────────────────────────────────────────────────────

/**
 * Set up chrome.alarms for each prayer time today.
 * Prayers that have already passed are skipped.
 */
async function setupAzanAlarms() {
  if (!prayerTimes) return;

  // Clear existing prayer alarms
  try {
    const existingAlarms = await chrome.alarms.getAll();
    for (const alarm of existingAlarms) {
      if (alarm.name.startsWith('prayer_')) {
        await chrome.alarms.clear(alarm.name);
      }
    }
  } catch (error) {
    console.error('Athar Tab – Failed to clear existing alarms:', error.message);
  }

  const now = Date.now();
  // Exclude Sunrise from azan notifications
  const azanPrayers = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

  for (const name of azanPrayers) {
    const prayer = prayerTimes[name];
    if (!prayer || !prayer.date) continue;

    const prayerTime = prayer.date.getTime();
    if (prayerTime <= now) continue; // Skip past prayers

    try {
      chrome.alarms.create(`prayer_${name}`, { when: prayerTime });
    } catch (error) {
      console.error(`Athar Tab – Failed to create alarm for ${name}:`, error.message);
    }
  }

  // Set a midnight alarm to refresh prayer times
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 1, 0, 0); // 00:01 AM

  try {
    chrome.alarms.create('prayer_midnight_refresh', { when: tomorrow.getTime() });
  } catch (error) {
    console.error('Athar Tab – Failed to create midnight refresh alarm:', error.message);
  }
}

/**
 * Handle alarm events – called from the background/service worker.
 */
function handleAlarm(alarm) {
  if (!alarm.name.startsWith('prayer_')) return;

  if (alarm.name === 'prayer_midnight_refresh') {
    // Re-initialize prayer times for the new day
    initPrayer();
    return;
  }

  const prayerName = alarm.name.replace('prayer_', '');
  const arabicName = PRAYER_NAMES_AR[prayerName] || prayerName;

  // Show notification
  try {
    chrome.notifications.create(`azan_${prayerName}`, {
      type: 'basic',
      iconUrl: '/images/icon128.png',
      title: 'أثر - حان وقت الصلاة',
      message: `حان الآن وقت صلاة ${arabicName}`,
      priority: 2,
      requireInteraction: true,
    });
  } catch (error) {
    console.error('Athar Tab – Failed to show azan notification:', error.message);
  }
}

// ─── Settings ────────────────────────────────────────────────────────────────

/**
 * Change the calculation method and re-fetch prayer times.
 */
async function setCalculationMethod(methodId) {
  const found = CALCULATION_METHODS.find((m) => m.id === methodId);
  if (!found) {
    console.warn('Athar Tab – Unknown calculation method ID:', methodId);
    return null;
  }

  calculationMethod = methodId;
  try {
    await storageLocalSet({ calculationMethod: methodId });
  } catch (error) {
    console.error('Athar Tab – Failed to save calculation method:', error.message);
  }

  // Re-fetch with new method
  const location = userLocation || DEFAULT_LOCATION;
  const result = await fetchPrayerTimes(location, methodId);
  if (result) {
    prayerTimes = result.times;
    hijriDate = result.hijri;
    await cachePrayerData(result);
    await setupAzanAlarms();
    return getPrayerTimes();
  }

  return null;
}

/**
 * Change the Asr calculation school (0: Shafi/Hanbali/Maliki, 1: Hanafi).
 */
async function setMadhab(madhab) {
  currentSchool = (madhab === 'hanafi' || madhab === 1) ? 1 : 0;
  try {
    await storageLocalSet({ prayerMadhab: madhab });
  } catch (error) {
    console.error('Athar Tab – Failed to save prayer madhab:', error.message);
  }

  const location = userLocation || DEFAULT_LOCATION;
  const result = await fetchPrayerTimes(location, calculationMethod);
  if (result) {
    prayerTimes = result.times;
    hijriDate = result.hijri;
    await cachePrayerData(result);
    await setupAzanAlarms();
    return getPrayerTimes();
  }

  return null;
}

/**
 * Get calculation methods list.
 */
function getCalculationMethods() {
  return CALCULATION_METHODS.map((m) => ({
    ...m,
    active: m.id === calculationMethod,
  }));
}

/**
 * Set time format preference.
 */
async function setTimeFormat(is24h) {
  use24hFormat = is24h;
  try {
    await storageLocalSet({ use24hFormat: is24h });
  } catch (error) {
    console.error('Athar Tab – Failed to save time format:', error.message);
  }

  // Re-format existing prayer times
  if (prayerTimes) {
    for (const name of PRAYER_NAMES) {
      if (prayerTimes[name]) {
        prayerTimes[name].formatted = formatTime(prayerTimes[name].time);
      }
    }
  }
}

/**
 * Load user preferences.
 */
async function loadPreferences() {
  try {
    const result = await storageLocalGet([
      'calculationMethod',
      'use24hFormat',
      'savedLocation',
      'prayerMadhab',
    ]);

    if (result.prayerMadhab !== undefined) {
      currentSchool = (result.prayerMadhab === 'hanafi' || result.prayerMadhab === 1) ? 1 : 0;
    }

    if (result.calculationMethod !== undefined) {
      const found = CALCULATION_METHODS.find((m) => m.id === result.calculationMethod);
      if (found) calculationMethod = result.calculationMethod;
    }

    if (result.use24hFormat !== undefined) {
      use24hFormat = result.use24hFormat;
    }

    if (result.savedLocation) {
      userLocation = result.savedLocation;
    }
  } catch (error) {
    console.error('Athar Tab – Failed to load prayer preferences:', error.message);
  }
}

// ─── Initialization ──────────────────────────────────────────────────────────

/**
 * Initialize the Prayer Times module.
 * Loads preferences, gets location, fetches or loads cached times.
 */
async function initPrayer() {
  await loadPreferences();

  // Try cached data first for instant 0ms display
  const cached = await loadCachedPrayerData();
  if (cached) {
    prayerTimes = cached.times;
    hijriDate = cached.hijri;

    // Refresh in background if location or alarms need updating, without blocking UI
    (async () => {
      try {
        if (!userLocation) {
          userLocation = await getUserLocation();
          await storageLocalSet({ savedLocation: userLocation });
        }
        await setupAzanAlarms();
      } catch (err) {
        // silent background failure
      }
    })();

    return {
      prayerTimes: getPrayerTimes(),
      hijriDate: getHijriDate(),
      nextPrayer: getNextPrayer(),
      currentPrayer: getCurrentPrayer(),
    };
  }

  // Get user location (use saved if available)
  if (!userLocation) {
    userLocation = await getUserLocation();
    try {
      await storageLocalSet({ savedLocation: userLocation });
    } catch (error) {
      console.error('Athar Tab – Failed to save location:', error.message);
    }
  }

  // Fetch fresh data from API
  const result = await fetchPrayerTimes(userLocation, calculationMethod);
  if (result) {
    prayerTimes = result.times;
    hijriDate = result.hijri;
    await cachePrayerData(result);
    await setupAzanAlarms();
  } else if (!cached) {
    // No API data and no cache – we have no prayer times
    console.warn('Athar Tab – Unable to load prayer times (offline and no cache).');
  }

  return {
    prayerTimes: getPrayerTimes(),
    hijriDate: getHijriDate(),
    nextPrayer: getNextPrayer(),
    currentPrayer: getCurrentPrayer(),
  };
}

// ─── Exports ─────────────────────────────────────────────────────────────────

const PrayerModule = {
  initPrayer,
  getPrayerTimes,
  getNextPrayer,
  getCurrentPrayer,
  getHijriDate,
  fetchFreshHijriDate,
  setCalculationMethod,
  setMadhab,
  getCalculationMethods,
  setTimeFormat,
  formatCountdown,
  handleAlarm,
  PRAYER_NAMES,
  PRAYER_NAMES_AR,
  CALCULATION_METHODS,
};

if (typeof window !== 'undefined') {
  window.PrayerModule = PrayerModule;
}

export {
  initPrayer,
  getPrayerTimes,
  getNextPrayer,
  getCurrentPrayer,
  getHijriDate,
  fetchFreshHijriDate,
  setCalculationMethod,
  setMadhab,
  getCalculationMethods,
  setTimeFormat,
  formatCountdown,
  handleAlarm,
  PRAYER_NAMES,
  PRAYER_NAMES_AR,
  CALCULATION_METHODS,
};

export default PrayerModule;
