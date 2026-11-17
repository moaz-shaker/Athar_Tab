/**
 * Athar Tab - Prayer Times Module
 * Handles prayer time calculation via Aladhan API, countdown tracking,
 * Hijri date formatting, automatic location detection (GPS + IP + Timezone),
 * Winter/Summer daylight saving adjustments, and azan notification alarms.
 */

import { intlLocale } from './i18n_extra.js';
import { getApiConfig } from './apiConfig.js';

// ─── Constants ───────────────────────────────────────────────────────────────

const ALADHAN_API = 'https://api.aladhan.com/v1/timings';

/** Fallback coordinates */
const MECCA_LOCATION = { latitude: 21.4225, longitude: 39.8262, city: 'مكة المكرمة', country: 'السعودية', timezone: 'Asia/Riyadh', isDefault: true };
const CAIRO_LOCATION = { latitude: 30.0444, longitude: 31.2357, city: 'القاهرة', country: 'مصر', timezone: 'Africa/Cairo', isEgypt: true };
const DEFAULT_LOCATION = CAIRO_LOCATION;

/** Prayer names in order */
export const PRAYER_NAMES = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

/** Arabic prayer names */
export const PRAYER_NAMES_AR = {
  Fajr: 'الفجر',
  Sunrise: 'الشروق',
  Dhuhr: 'الظهر',
  Asr: 'العصر',
  Maghrib: 'المغرب',
  Isha: 'العشاء',
};

/** Supported calculation methods */
export const CALCULATION_METHODS = [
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

/** Predefined major cities & all Egyptian governorates */
export const CITY_PRESETS = {
  cairo: { name: 'القاهرة', nameEn: 'Cairo', country: 'مصر', latitude: 30.0444, longitude: 31.2357, timezone: 'Africa/Cairo', method: 5 },
  giza: { name: 'الجيزة والدقي', nameEn: 'Giza & Dokki', country: 'مصر', latitude: 30.0131, longitude: 31.2089, timezone: 'Africa/Cairo', method: 5 },
  alexandria: { name: 'الإسكندرية', nameEn: 'Alexandria', country: 'مصر', latitude: 31.2001, longitude: 29.9187, timezone: 'Africa/Cairo', method: 5 },
  mansoura: { name: 'المنصورة (الدقهلية)', nameEn: 'Mansoura', country: 'مصر', latitude: 31.0409, longitude: 31.3785, timezone: 'Africa/Cairo', method: 5 },
  tanta: { name: 'طنطا (الغربية)', nameEn: 'Tanta', country: 'مصر', latitude: 30.7865, longitude: 31.0004, timezone: 'Africa/Cairo', method: 5 },
  port_said: { name: 'بورسعيد', nameEn: 'Port Said', country: 'مصر', latitude: 31.2653, longitude: 32.3019, timezone: 'Africa/Cairo', method: 5 },
  suez: { name: 'السويس', nameEn: 'Suez', country: 'مصر', latitude: 29.9668, longitude: 32.5498, timezone: 'Africa/Cairo', method: 5 },
  ismailia: { name: 'الإسماعيلية', nameEn: 'Ismailia', country: 'مصر', latitude: 30.5965, longitude: 32.2715, timezone: 'Africa/Cairo', method: 5 },
  faiyum: { name: 'الفيوم', nameEn: 'Faiyum', country: 'مصر', latitude: 29.3084, longitude: 30.8428, timezone: 'Africa/Cairo', method: 5 },
  zagazig: { name: 'الزقازيق (الشرقية)', nameEn: 'Zagazig', country: 'مصر', latitude: 30.5765, longitude: 31.5041, timezone: 'Africa/Cairo', method: 5 },
  damanhour: { name: 'دمنهور (البحيرة)', nameEn: 'Damanhour', country: 'مصر', latitude: 31.0340, longitude: 30.4680, timezone: 'Africa/Cairo', method: 5 },
  shebin: { name: 'شبين الكوم (المنوفية)', nameEn: 'Shebin El Koum', country: 'مصر', latitude: 30.5526, longitude: 31.0090, timezone: 'Africa/Cairo', method: 5 },
  beni_suef: { name: 'بني سويف', nameEn: 'Beni Suef', country: 'مصر', latitude: 29.0661, longitude: 31.0994, timezone: 'Africa/Cairo', method: 5 },
  minya: { name: 'المنيا', nameEn: 'Minya', country: 'مصر', latitude: 28.0871, longitude: 30.7618, timezone: 'Africa/Cairo', method: 5 },
  asyut: { name: 'أسيوط', nameEn: 'Asyut', country: 'مصر', latitude: 27.1783, longitude: 31.1859, timezone: 'Africa/Cairo', method: 5 },
  sohag: { name: 'سوهاج', nameEn: 'Sohag', country: 'مصر', latitude: 26.5590, longitude: 31.6957, timezone: 'Africa/Cairo', method: 5 },
  qena: { name: 'قنا', nameEn: 'Qena', country: 'مصر', latitude: 26.1551, longitude: 32.7160, timezone: 'Africa/Cairo', method: 5 },
  luxor: { name: 'الأقصر', nameEn: 'Luxor', country: 'مصر', latitude: 25.6872, longitude: 32.6396, timezone: 'Africa/Cairo', method: 5 },
  aswan: { name: 'أسوان', nameEn: 'Aswan', country: 'مصر', latitude: 24.0889, longitude: 32.8998, timezone: 'Africa/Cairo', method: 5 },
  hurghada: { name: 'الغردقة (البحر الأحمر)', nameEn: 'Hurghada', country: 'مصر', latitude: 27.2579, longitude: 33.8116, timezone: 'Africa/Cairo', method: 5 },
  sharm: { name: 'شرم الشيخ (جنوب سيناء)', nameEn: 'Sharm El-Sheikh', country: 'مصر', latitude: 27.9158, longitude: 34.3299, timezone: 'Africa/Cairo', method: 5 },
  arish: { name: 'العريش (شمال سيناء)', nameEn: 'Arish', country: 'مصر', latitude: 31.1316, longitude: 33.7984, timezone: 'Africa/Cairo', method: 5 },
  marsa_matruh: { name: 'مرسى مطروح', nameEn: 'Marsa Matruh', country: 'مصر', latitude: 31.3543, longitude: 27.2373, timezone: 'Africa/Cairo', method: 5 },
  makkah: { name: 'مكة المكرمة', nameEn: 'Makkah', country: 'السعودية', latitude: 21.4225, longitude: 39.8262, timezone: 'Asia/Riyadh', method: 4 },
  madinah: { name: 'المدينة المنورة', nameEn: 'Madinah', country: 'السعودية', latitude: 24.4672, longitude: 39.6111, timezone: 'Asia/Riyadh', method: 4 },
  riyadh: { name: 'الرياض', nameEn: 'Riyadh', country: 'السعودية', latitude: 24.7136, longitude: 46.6753, timezone: 'Asia/Riyadh', method: 4 },
  jerusalem: { name: 'القدس الشريف', nameEn: 'Jerusalem', country: 'فلسطين', latitude: 31.7683, longitude: 35.2137, timezone: 'Asia/Jerusalem', method: 3 },
  dubai: { name: 'دبي', nameEn: 'Dubai', country: 'الإمارات', latitude: 25.2048, longitude: 55.2708, timezone: 'Asia/Dubai', method: 8 },
  kuwait: { name: 'الكويت', nameEn: 'Kuwait City', country: 'الكويت', latitude: 29.3759, longitude: 47.9774, timezone: 'Asia/Kuwait', method: 9 },
  doha: { name: 'الدوحة', nameEn: 'Doha', country: 'قطر', latitude: 25.2854, longitude: 51.5310, timezone: 'Asia/Qatar', method: 10 },
  amman: { name: 'عمّان', nameEn: 'Amman', country: 'الأردن', latitude: 31.9454, longitude: 35.9284, timezone: 'Asia/Amman', method: 3 },
  baghdad: { name: 'بغداد', nameEn: 'Baghdad', country: 'العراق', latitude: 33.3152, longitude: 44.3661, timezone: 'Asia/Baghdad', method: 3 },
  casablanca: { name: 'الدار البيضاء', nameEn: 'Casablanca', country: 'المغرب', latitude: 33.5731, longitude: -7.5898, timezone: 'Africa/Casablanca', method: 3 },
  algiers: { name: 'الجزائر العاصمة', nameEn: 'Algiers', country: 'الجزائر', latitude: 36.7538, longitude: 3.0588, timezone: 'Africa/Algiers', method: 3 },
  tunis: { name: 'تونس العاصمة', nameEn: 'Tunis', country: 'تونس', latitude: 36.8065, longitude: 10.1815, timezone: 'Africa/Tunis', method: 3 },
  istanbul: { name: 'إسطنبول', nameEn: 'Istanbul', country: 'تركيا', latitude: 41.0082, longitude: 28.9784, timezone: 'Europe/Istanbul', method: 13 }
};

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
let calculationMethod = 5; // Default: Egyptian Survey (Method 5) or Umm Al-Qura (Method 4)
let currentSchool = 0; // 0: Shafi/default, 1: Hanafi
let use24hFormat = false;
let dstMode = 'auto'; // 'auto' | 'winter' | 'summer' | 'plus1' | 'minus1'
let dstShiftMinutes = 0;
let userExplicitlyChoseMethod = false;

// ─── Storage Helpers ─────────────────────────────────────────────────────────

function storageLocalGet(keys) {
  return new Promise((resolve) => {
    chrome.storage.local.get(keys, (result) => resolve(result || {}));
  });
}

function storageLocalSet(data) {
  return new Promise((resolve) => {
    chrome.storage.local.set(data, () => resolve());
  });
}

// ─── Utility & Timezone Functions ───────────────────────────────────────────

/**
 * Check if a location is within Egypt (by coordinates, country name, or timezone).
 */
export function isEgyptLocation(loc) {
  if (!loc) return false;
  if (loc.isEgypt) return true;
  if (loc.country && /Egypt|مصر/i.test(loc.country)) return true;
  if (loc.timezone === 'Africa/Cairo') return true;
  if (loc.city && /Cairo|Giza|Alexandria|Dokki|Mansoura|Tanta|القاهرة|الجيزة|الدقي|الإسكندرية/i.test(loc.city)) return true;
  const lat = Number(loc.latitude);
  const lon = Number(loc.longitude);
  if (!isNaN(lat) && !isNaN(lon) && lat >= 21.5 && lat <= 32.2 && lon >= 24.5 && lon <= 37.0) {
    return true;
  }
  return false;
}

/**
 * Check if stored location is the default unconfigured Mecca fallback.
 */
function isDefaultMakkah(loc) {
  if (!loc) return true;
  if (loc.isDefault) return true;
  const lat = Number(loc.latitude);
  const lon = Number(loc.longitude);
  return Math.abs(lat - 21.4225) < 0.01 && Math.abs(lon - 39.8262) < 0.01;
}

/**
 * Get timezone offset in minutes for a specific IANA timezone at a given date.
 */
export function getTimezoneOffsetMinutes(tzName, date = new Date()) {
  try {
    const d = new Date(date);
    const invDate = new Date(d.toLocaleString('en-US', { timeZone: tzName }));
    const utcDate = new Date(d.toLocaleString('en-US', { timeZone: 'UTC' }));
    return Math.round((invDate.getTime() - utcDate.getTime()) / 60000);
  } catch (_) {
    return -date.getTimezoneOffset();
  }
}

/**
 * Shift a "HH:MM" 24h time string by a given number of minutes.
 */
export function shiftTimeString(timeStr, shiftMinutes) {
  if (!shiftMinutes || !timeStr) return timeStr;
  const clean = String(timeStr).replace(/\s*\(.*\)/, '').trim();
  const [h, m] = clean.split(':').map(Number);
  if (isNaN(h) || isNaN(m)) return timeStr;
  let totalMin = h * 60 + m + shiftMinutes;
  totalMin = ((totalMin % 1440) + 1440) % 1440;
  const newH = Math.floor(totalMin / 60);
  const newM = totalMin % 60;
  return `${String(newH).padStart(2, '0')}:${String(newM).padStart(2, '0')}`;
}

/**
 * Compute the DST shift in minutes needed for the user's prayer display.
 * Handles Egypt's Summer (UTC+3) vs Winter (UTC+2) changes seamlessly.
 */
export function getDstShiftMinutes(location, mode = dstMode) {
  if (mode === 'winter') return 0;
  if (mode === 'summer' || mode === 'plus1') return 60;
  if (mode === 'minus1') return -60;

  // 'auto' mode:
  // If the user's device clock is offset from the target location's official DST time
  // (e.g. Windows hasn't toggled Egypt's winter time and stays on UTC+3, or vice versa),
  // shift prayer times so they align 100% with the clock on the user's screen!
  try {
    const locTz = location?.timezone || (isEgyptLocation(location) ? 'Africa/Cairo' : null);
    if (!locTz) return 0;

    const now = new Date();
    const deviceOffset = -now.getTimezoneOffset(); // in minutes (e.g. +180 for UTC+3)
    const locOffset = getTimezoneOffsetMinutes(locTz, now); // in minutes (e.g. +120 for Egypt Winter UTC+2)

    const diffMinutes = deviceOffset - locOffset;
    // If difference is roughly ±60 minutes (1 hour DST mismatch)
    if (Math.abs(diffMinutes) >= 45 && Math.abs(diffMinutes) <= 75) {
      return diffMinutes > 0 ? 60 : -60;
    }
    return 0;
  } catch (_) {
    return 0;
  }
}

/**
 * Convert Western numbers to Eastern-Arabic numerals.
 */
function toEasternNumerals(num) {
  return String(num).replace(/\d/g, (d) => EASTERN_NUMERALS[parseInt(d, 10)]);
}

/**
 * Today's date string in DD-MM-YYYY format for Aladhan API.
 */
function getTodayDateString(date = new Date()) {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

/**
 * Parse a 24h time string "HH:MM" into a Date object for today.
 */

/**
 * Turn a location-local "HH:MM" into a real instant. When the chosen location is in a clearly
 * different timezone than the device (> 75 min apart; a 1h gap is the DST mismatch handled
 * elsewhere), interpret the time in the location's timezone instead of the device's.
 * Returns null when no conversion is needed.
 */
function locationInstant(hours, minutes, tz) {
  try {
    if (!tz) return null;
    const now = new Date();
    const locOff = getTimezoneOffsetMinutes(tz, now);
    const devOff = -now.getTimezoneOffset();
    if (Math.abs(locOff - devOff) <= 75) return null;
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now).split('-').map(Number);
    return Date.UTC(parts[0], parts[1] - 1, parts[2], hours, minutes, 0, 0) - locOff * 60000;
  } catch (_) {
    return null;
  }
}

function parseTimeToDate(timeStr) {
  const clean = String(timeStr || '').replace(/\s*\(.*\)/, '').trim();
  const [hours, minutes] = clean.split(':').map(Number);
  const inst = locationInstant(hours || 0, minutes || 0, userLocation && userLocation.timezone);
  if (inst !== null) return new Date(inst);
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours || 0, minutes || 0, 0, 0);
}

/**
 * Format a time string to 12h or 24h based on user settings.
 */
function formatTime(timeStr) {
  const clean = String(timeStr || '').replace(/\s*\(.*\)/, '').trim();
  if (use24hFormat) return clean;

  const [h, m] = clean.split(':').map(Number);
  if (isNaN(h) || isNaN(m)) return clean;
  const period = h >= 12 ? 'م' : 'ص';
  const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

/**
 * Format countdown remaining seconds into a readable string.
 */
export function formatCountdown(totalSeconds) {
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

// ─── Multi-Tier Smart Location Detection ────────────────────────────────────

/**
 * Try high-accuracy device GPS via navigator.geolocation.
 */
function tryGpsLocation(timeoutMs = 3500) {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      resolve(null);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          source: 'gps',
        });
      },
      () => resolve(null),
      { timeout: timeoutMs, enableHighAccuracy: true, maximumAge: 300000 }
    );
  });
}

/**
 * Try IP-based location via WeatherAPI (q=auto:ip).
 */
async function tryWeatherApiIpLocation() {
  try {
    const cfg = await getApiConfig();
    const base = cfg.proxyBase ? cfg.proxyBase + '/weather' : 'https://api.weatherapi.com/v1/forecast.json';
    const keyParam = cfg.proxyBase ? '' : `key=${cfg.weatherKey}&`;
    if (!cfg.weatherKey && !cfg.proxyBase) return null;

    const res = await fetch(`${base}?${keyParam}q=auto:ip&days=1`, { signal: AbortSignal.timeout(4500) });
    if (!res.ok) return null;
    const json = await res.json();
    if (json && json.location && json.location.lat && json.location.lon) {
      return {
        latitude: json.location.lat,
        longitude: json.location.lon,
        city: json.location.name,
        region: json.location.region,
        country: json.location.country,
        timezone: json.location.tz_id || 'Africa/Cairo',
        source: 'ip',
      };
    }
  } catch (err) {
    console.warn('Athar Tab - WeatherAPI IP lookup fallback:', err.message);
  }
  return null;
}

/**
 * Heuristic location based on browser/system timezone.
 */
function tryTimezoneHeuristicLocation() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz === 'Africa/Cairo' || /Cairo|Egypt/i.test(tz)) {
      return { ...CAIRO_LOCATION, source: 'timezone' };
    }
    if (tz === 'Asia/Riyadh') return { ...MECCA_LOCATION, source: 'timezone' };
    if (tz === 'Asia/Dubai') return { ...CITY_PRESETS.dubai, source: 'timezone' };
    if (tz === 'Asia/Kuwait') return { ...CITY_PRESETS.kuwait, source: 'timezone' };
    if (tz === 'Asia/Jerusalem' || tz === 'Asia/Gaza') return { ...CITY_PRESETS.jerusalem, source: 'timezone' };
    if (tz === 'Africa/Casablanca') return { ...CITY_PRESETS.casablanca, source: 'timezone' };
    if (tz === 'Europe/Istanbul') return { ...CITY_PRESETS.istanbul, source: 'timezone' };
  } catch (_) {}
  return null;
}

/**
 * Enrich detected location with Arabic city/country labels and timezone.
 */
function enrichLocation(loc) {
  if (!loc) return DEFAULT_LOCATION;
  const inEgypt = isEgyptLocation(loc);

  let city = loc.city;
  let country = loc.country;
  let timezone = loc.timezone;

  if (inEgypt) {
    country = 'مصر';
    timezone = timezone || 'Africa/Cairo';
    if (!city || city === 'detected') {
      const lat = Number(loc.latitude);
      const lon = Number(loc.longitude);
      // Nearest city approximation
      if (Math.abs(lat - 31.2) < 0.3 && Math.abs(lon - 29.9) < 0.4) city = 'الإسكندرية';
      else if (Math.abs(lat - 30.0) < 0.2 && Math.abs(lon - 31.2) < 0.2) city = 'الجيزة والدقي';
      else city = 'القاهرة';
    }
  }

  return {
    latitude: Number(loc.latitude),
    longitude: Number(loc.longitude),
    city: city || (inEgypt ? 'القاهرة' : 'مكة المكرمة'),
    country: country || (inEgypt ? 'مصر' : 'السعودية'),
    timezone: timezone || (inEgypt ? 'Africa/Cairo' : 'Asia/Riyadh'),
    isEgypt: inEgypt,
    source: loc.source || 'auto',
  };
}

/**
 * Detect user location with multi-tier fallback (GPS -> IP -> Timezone -> Default).
 */
export async function detectUserLocation(force = false) {
  if (!force) {
    const stored = await storageLocalGet(['savedLocation', 'userLocationSetManually']);
    if (stored.savedLocation && (stored.userLocationSetManually || !isDefaultMakkah(stored.savedLocation))) {
      userLocation = stored.savedLocation;
      return userLocation;
    }
  }

  // 1. Device GPS
  let loc = await tryGpsLocation(3500);

  // 2. IP-based location via WeatherAPI
  if (!loc) {
    loc = await tryWeatherApiIpLocation();
  }

  // 3. Timezone heuristic
  if (!loc) {
    loc = tryTimezoneHeuristicLocation();
  }

  // 4. Default fallback: Cairo for Egypt context, or Makkah
  if (!loc) {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    loc = (/Cairo|Egypt/i.test(tz) || -new Date().getTimezoneOffset() === 120) ? CAIRO_LOCATION : MECCA_LOCATION;
  }

  const enriched = enrichLocation(loc);
  userLocation = enriched;

  // Auto-switch to Egyptian Survey (Method 5) when Egypt is detected
  if (enriched.isEgypt && (!userExplicitlyChoseMethod || calculationMethod === 4)) {
    calculationMethod = 5;
    await storageLocalSet({ calculationMethod: 5 });
  }

  await storageLocalSet({
    savedLocation: enriched,
    userLocationSetManually: false,
  });

  return enriched;
}

// ─── API & Prayer Calculation ───────────────────────────────────────────────

/**
 * Fetch prayer times from the Aladhan API with proper timezone and DST parameters.
 */
async function fetchPrayerTimes(location, method, dst = dstMode) {
  const loc = location || userLocation || DEFAULT_LOCATION;
  const inEgypt = isEgyptLocation(loc);

  let m = method !== undefined ? method : calculationMethod;
  if (inEgypt && m === 4 && !userExplicitlyChoseMethod) {
    m = 5;
    calculationMethod = 5;
  }

  const dateStr = getTodayDateString();
  const lat = loc.latitude;
  const lng = loc.longitude;
  const tz = loc.timezone || (inEgypt ? 'Africa/Cairo' : 'Asia/Riyadh');
  const school = currentSchool;

  const url = `${ALADHAN_API}/${dateStr}?latitude=${lat}&longitude=${lng}&method=${m}&school=${school}&timezonestring=${encodeURIComponent(tz)}`;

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

    // Calculate DST / winter-summer shift
    dstShiftMinutes = getDstShiftMinutes(loc, dst);

    // Build structured prayer times
    const times = {};
    for (const name of PRAYER_NAMES) {
      const rawApiTime = timings[name];
      const adjustedTime = shiftTimeString(rawApiTime, dstShiftMinutes);

      times[name] = {
        name,
        nameAr: PRAYER_NAMES_AR[name],
        time: adjustedTime,
        raw: adjustedTime,
        rawApiTime,
        formatted: formatTime(adjustedTime),
        date: parseTimeToDate(adjustedTime),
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

    return {
      times,
      hijri: hijriObj,
      rawTimings: timings,
      dstShiftMinutes,
      dstMode: dst,
      location: loc,
    };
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
      dstShiftMinutes,
      dstMode,
      prayerTimezone: data.location?.timezone || 'Africa/Cairo',
    });
  } catch (error) {
    console.error('Athar Tab – Failed to cache prayer data:', error.message);
  }
}

/**
 * Load cached prayer data if from today and matches current DST/location.
 */
async function loadCachedPrayerData() {
  try {
    const result = await storageLocalGet([
      'cachedPrayerTimes',
      'cachedHijriDate',
      'prayerCacheDate',
      'dstShiftMinutes',
      'dstMode',
      'savedLocation',
    ]);

    if (!result.cachedPrayerTimes || result.prayerCacheDate !== getTodayDateString()) {
      return null;
    }

    // Verify location: do not use cached Mecca if user is in Egypt
    if (isEgyptLocation(userLocation) && isDefaultMakkah(result.savedLocation)) {
      return null;
    }

    // Check if DST mode changed
    if (result.dstMode !== undefined && result.dstMode !== dstMode) {
      return null;
    }

    const times = result.cachedPrayerTimes;
    for (const name of PRAYER_NAMES) {
      if (times[name]) {
        times[name].date = parseTimeToDate(times[name].time);
      }
    }

    dstShiftMinutes = result.dstShiftMinutes || 0;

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
 * Get today's prayer times. Returns array with named keys (times.Fajr = '04:51').
 */
export function getPrayerTimes() {
  if (!prayerTimes) return null;

  const arr = PRAYER_NAMES.map((name) => ({
    name,
    nameAr: PRAYER_NAMES_AR[name],
    time: prayerTimes[name] ? prayerTimes[name].formatted : '--:--',
    raw: prayerTimes[name] ? prayerTimes[name].time : null,
  }));

  // Attach named properties so both array and object indexing work (times.Fajr / times.fajr)
  for (const name of PRAYER_NAMES) {
    if (prayerTimes[name]) {
      arr[name] = prayerTimes[name].time;
      arr[name.toLowerCase()] = prayerTimes[name].time;
    }
  }

  return arr;
}

/**
 * Get the next upcoming prayer with countdown.
 */
export function getNextPrayer() {
  if (!prayerTimes) return null;

  const now = new Date();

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
        rawTime: prayer.time,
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
      rawTime: fajr.time,
      remainingSeconds: diffSeconds,
      secondsRemaining: diffSeconds,
      remainingFormatted: formatCountdown(diffSeconds),
      isTomorrow: true,
    };
  }

  return null;
}

/**
 * Get current prayer period.
 */
export function getCurrentPrayer() {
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
        rawTime: prayer.time,
      };
    }
  }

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
 * Local date key (YYYY-MM-DD).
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
 * Fetch fresh Hijri date.
 */
export async function fetchFreshHijriDate(force = false) {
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

  hijriDate = null;
  return getHijriDate();
}

/**
 * Get formatted Hijri date.
 */
export function getHijriDate(lang = 'ar') {
  if (lang !== 'ar') {
    try {
      const now = new Date();
      const locale = intlLocale(lang);
      const weekday = new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(now);
      const dateStr = new Intl.DateTimeFormat(`${locale}-u-ca-islamic-umalqura`, {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(now);
      return `${weekday}, ${dateStr}`;
    } catch {
      // fallback
    }
  }

  if (hijriDate) {
    if (typeof hijriDate === 'string') return hijriDate;
    if (hijriDate.formatted) return hijriDate.formatted;
    return `${hijriDate.weekdayAr ? hijriDate.weekdayAr + '، ' : ''}${hijriDate.day || ''} ${hijriDate.monthAr || ''} ${hijriDate.year || ''} هـ`.trim();
  }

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

// ─── Background Alarms Coordination ──────────────────────────────────────────

export function notifyBackgroundAlarms() {
  try {
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
      chrome.runtime.sendMessage({ action: 'refreshPrayerAlarms' }).catch(() => {});
    }
  } catch (_) {}
}

export function handleAlarm() {
  // handled in background.js
}

// ─── Settings Controls ───────────────────────────────────────────────────────

/**
 * Change calculation method and refresh prayer times.
 */
export async function setCalculationMethod(methodId) {
  const found = CALCULATION_METHODS.find((m) => m.id === methodId);
  if (!found) return null;

  calculationMethod = methodId;
  userExplicitlyChoseMethod = true;
  try {
    await storageLocalSet({ calculationMethod: methodId, userExplicitlyChoseMethod: true });
  } catch (error) {
    console.error('Athar Tab – Failed to save calculation method:', error.message);
  }

  const result = await fetchPrayerTimes(userLocation, methodId, dstMode);
  if (result) {
    prayerTimes = result.times;
    hijriDate = result.hijri;
    await cachePrayerData(result);
    notifyBackgroundAlarms();
    return getPrayerTimes();
  }
  return null;
}

/**
 * Change Asr calculation school (0: Shafi/Hanbali/Maliki, 1: Hanafi).
 */
export async function setMadhab(madhab) {
  currentSchool = (madhab === 'hanafi' || madhab === 1) ? 1 : 0;
  try {
    await storageLocalSet({ prayerMadhab: madhab });
  } catch (error) {
    console.error('Athar Tab – Failed to save prayer madhab:', error.message);
  }

  const result = await fetchPrayerTimes(userLocation, calculationMethod, dstMode);
  if (result) {
    prayerTimes = result.times;
    hijriDate = result.hijri;
    await cachePrayerData(result);
    notifyBackgroundAlarms();
    return getPrayerTimes();
  }
  return null;
}

/**
 * Change daylight saving / winter-summer adjustment mode ('auto' | 'winter' | 'summer' | 'plus1' | 'minus1').
 */
export async function setDstMode(mode) {
  dstMode = mode || 'auto';
  try {
    await storageLocalSet({ dstMode });
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
      chrome.storage.sync.get(['settings'], (res) => {
        const s = res?.settings || {};
        s.dstMode = mode;
        chrome.storage.sync.set({ settings: s });
      });
    }
  } catch (err) {
    console.warn('Athar Tab – Failed to save dstMode:', err.message);
  }

  const result = await fetchPrayerTimes(userLocation, calculationMethod, dstMode);
  if (result) {
    prayerTimes = result.times;
    hijriDate = result.hijri;
    await cachePrayerData(result);
    notifyBackgroundAlarms();
    return getPrayerTimes();
  }
  return null;
}

export function getDstMode() {
  return dstMode;
}

export function getDstShift() {
  return dstShiftMinutes;
}

/** Default calculation method per ISO country code (falls back to MWL = 3). */
const METHOD_BY_COUNTRY = { EG: 5, SA: 4, AE: 8, KW: 9, QA: 10, SG: 11, FR: 12, TR: 13, RU: 14, US: 2, CA: 2, PK: 1, IN: 1, BD: 1, AF: 1 };

/**
 * Set a manually searched location (any city in the world).
 * input: { latitude, longitude, city, country, countryCode, timezone }
 */
export async function setCustomLocation(input) {
  const loc = {
    latitude: Number(input.latitude),
    longitude: Number(input.longitude),
    city: input.city,
    country: input.country,
    timezone: input.timezone,
    presetKey: 'custom',
    isEgypt: input.countryCode === 'EG',
  };
  if (!Number.isFinite(loc.latitude) || !Number.isFinite(loc.longitude)) return null;

  userLocation = loc;
  const method = METHOD_BY_COUNTRY[input.countryCode] || 3;
  if (!userExplicitlyChoseMethod) {
    calculationMethod = method;
    await storageLocalSet({ calculationMethod: method });
  }
  await storageLocalSet({ savedLocation: loc, userLocationSetManually: true });

  const result = await fetchPrayerTimes(loc, calculationMethod, dstMode);
  if (result) {
    prayerTimes = result.times;
    hijriDate = result.hijri;
    await cachePrayerData(result);
    notifyBackgroundAlarms();
    return getPrayerTimes();
  }
  return null;
}

/**
 * Select a preset city (e.g. 'cairo', 'giza', 'alexandria', 'makkah', etc.).
 */
export async function setLocationPreset(presetKey) {
  const preset = CITY_PRESETS[presetKey];
  if (!preset) return null;

  const loc = {
    latitude: preset.latitude,
    longitude: preset.longitude,
    city: preset.name,
    country: preset.country,
    timezone: preset.timezone,
    presetKey,
    isEgypt: preset.country === 'مصر',
  };

  userLocation = loc;
  if (preset.method && !userExplicitlyChoseMethod) {
    calculationMethod = preset.method;
    await storageLocalSet({ calculationMethod: preset.method });
  }

  await storageLocalSet({
    savedLocation: loc,
    userLocationSetManually: true,
  });

  const result = await fetchPrayerTimes(loc, calculationMethod, dstMode);
  if (result) {
    prayerTimes = result.times;
    hijriDate = result.hijri;
    await cachePrayerData(result);
    notifyBackgroundAlarms();
    return getPrayerTimes();
  }
  return null;
}

export function getCalculationMethods() {
  return CALCULATION_METHODS.map((m) => ({
    ...m,
    active: m.id === calculationMethod,
  }));
}

export async function setTimeFormat(is24h) {
  use24hFormat = is24h;
  try {
    await storageLocalSet({ use24hFormat: is24h });
  } catch (error) {
    console.error('Athar Tab – Failed to save time format:', error.message);
  }

  if (prayerTimes) {
    for (const name of PRAYER_NAMES) {
      if (prayerTimes[name]) {
        prayerTimes[name].formatted = formatTime(prayerTimes[name].time);
      }
    }
  }
}

/**
 * Load user preferences from storage.
 */
let manualLocationFlag = false;

async function loadPreferences() {
  try {
    const result = await storageLocalGet([
      'calculationMethod',
      'userExplicitlyChoseMethod',
      'use24hFormat',
      'savedLocation',
      'prayerMadhab',
      'dstMode',
      'userLocationSetManually',
    ]);
    manualLocationFlag = !!result.userLocationSetManually;

    if (result.userExplicitlyChoseMethod) {
      userExplicitlyChoseMethod = true;
    }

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

    if (result.dstMode !== undefined) {
      dstMode = result.dstMode;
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
 * Initialize Prayer Times module.
 * Automatically resolves user location (GPS + IP), handles Winter/Summer time,
 * fetches timings, and coordinates alarms.
 */
export async function initPrayer() {
  await loadPreferences();

  // If savedLocation is the old default Makkah, automatically re-detect so Egyptian users get their real location
  if (!userLocation || (!manualLocationFlag && isDefaultMakkah(userLocation))) {
    userLocation = await detectUserLocation(true);
  }

  // Auto-detect method for Egypt if user hasn't explicitly customized
  if (isEgyptLocation(userLocation) && (!userExplicitlyChoseMethod || calculationMethod === 4)) {
    calculationMethod = 5; // Egyptian Survey
  }

  // Try cached data first for 0ms render
  const cached = await loadCachedPrayerData();
  if (cached) {
    prayerTimes = cached.times;
    hijriDate = cached.hijri;

    // Background verify in case location/DST shifted
    (async () => {
      try {
        notifyBackgroundAlarms();
      } catch (_) {}
    })();

    return {
      prayerTimes: getPrayerTimes(),
      hijriDate: getHijriDate(),
      nextPrayer: getNextPrayer(),
      currentPrayer: getCurrentPrayer(),
      location: userLocation,
      dstShiftMinutes,
      dstMode,
    };
  }

  // Fetch fresh data from Aladhan API
  const result = await fetchPrayerTimes(userLocation, calculationMethod, dstMode);
  if (result) {
    prayerTimes = result.times;
    hijriDate = result.hijri;
    await cachePrayerData(result);
    notifyBackgroundAlarms();
  }

  return {
    prayerTimes: getPrayerTimes(),
    hijriDate: getHijriDate(),
    nextPrayer: getNextPrayer(),
    currentPrayer: getCurrentPrayer(),
    location: userLocation,
    dstShiftMinutes,
    dstMode,
  };
}

// ─── Export Object ───────────────────────────────────────────────────────────

const PrayerModule = {
  initPrayer,
  getPrayerTimes,
  getNextPrayer,
  getCurrentPrayer,
  getHijriDate,
  fetchFreshHijriDate,
  setCalculationMethod,
  setMadhab,
  setDstMode,
  getDstMode,
  getDstShift,
  setLocationPreset,
  setCustomLocation,
  detectUserLocation,
  isEgyptLocation,
  getCalculationMethods,
  setTimeFormat,
  formatCountdown,
  handleAlarm,
  CITY_PRESETS,
  PRAYER_NAMES,
  PRAYER_NAMES_AR,
  CALCULATION_METHODS,
};

if (typeof window !== 'undefined') {
  window.PrayerModule = PrayerModule;
}

export default PrayerModule;
