/**
 * Athar TAB - Settings Module
 * Manages user preferences, persistence, and synchronization.
 */

const DEFAULT_SETTINGS = {
  themeMode: 'dark', // 'dark' or 'light'
  language: 'ar',
  uiLanguage: 'ar',
  translation: 'eng-abdelhaleem',
  reciter: 'ar.alafasy',
  tafseerSource: 'muyassar',
  tafseerSourceEn: 'mukhtasar-en',
  audioRepeat: '1',
  autoPlaySurah: true,
  azanVoice: 'qatami',
  calcMethod: 4, // 4: Umm Al-Qura
  madhab: 'shafi',
  timeFormat: '12', // '12' or '24'
  numeralStyle: 'arabic', // Arabic UI: 'arabic' or 'latin'
  dstMode: 'auto', // 'auto', 'winter', 'summer', 'plus1', 'minus1'
  cityPreset: 'auto',
  showClock: true,
  showSeconds: false,
  showCountdown: true,
  showPrayerBar: true,
  showPrayerTimes: true,
  showPrayerNames: true,
  showHeader: false,
  uiFontScale: 1,
  verseFontScale: 1,
  showFooter: false,
  showBismillah: true,
  showWeather: true,
  weatherUnit: 'c', // 'c' or 'f'
  showQuickLinks: true,
  quickLinksSource: "custom", // "custom" | "recent" (open tabs) | "top" (most visited)
  prayerSoonNotification: true,
  autoVerse: true,
  bgSource: 'pixabay_all', // default: Nature & Islamic mix
  bgBlur: 3, // 0 to 25 px blur
  bgType: 'image',
  bgPreset: 'royal_gold',
  prayerNotification: true,
  azanSoundNotification: true,
  azkarNotification: false,
  locationName: 'مكة المكرمة (افتراضي)',
  latitude: 21.4225,
  longitude: 39.8262
};

// Enhanced theme palettes with rich styling and custom highlights
const THEMES = {
  royal_gold: {
    name: 'الذهب الملكي',
    gradient: 'linear-gradient(135deg, #080c14 0%, #0f172a 45%, #1e293b 100%)',
    accent: '#d4af37',
    accentRgb: '212, 175, 55',
    accentLight: '#9a7412',
    accentLightHover: '#7a5c0d',
    lightGradient: 'linear-gradient(135deg, #fbf7ea 0%, #efe3bd 100%)',
    accentHover: '#e5c058',
    glow: 'rgba(212, 175, 55, 0.25)',
    bgCard: 'rgba(15, 23, 42, 0.72)'
  },
  emerald_mosque: {
    name: 'الزمرد النبوي',
    gradient: 'linear-gradient(135deg, #04140f 0%, #08281d 45%, #0d3829 100%)',
    accent: '#34d399',
    accentRgb: '52, 211, 153',
    accentLight: '#047857',
    accentLightHover: '#065f46',
    lightGradient: 'linear-gradient(135deg, #ecfdf5 0%, #bfe8d4 100%)',
    accentHover: '#10b981',
    glow: 'rgba(52, 211, 153, 0.25)',
    bgCard: 'rgba(8, 40, 29, 0.72)'
  },
  fajr_sky: {
    name: 'سماء الفجر',
    gradient: 'linear-gradient(135deg, #090817 0%, #171330 45%, #2a1b42 100%)',
    accent: '#c084fc',
    accentRgb: '192, 132, 252',
    accentLight: '#7e22ce',
    accentLightHover: '#6b21a8',
    lightGradient: 'linear-gradient(135deg, #f5f0fc 0%, #d9c8f2 100%)',
    accentHover: '#a855f7',
    glow: 'rgba(192, 132, 252, 0.25)',
    bgCard: 'rgba(23, 19, 48, 0.72)'
  },
  sapphire_mihrab: {
    name: 'المحراب الأزرق',
    gradient: 'linear-gradient(135deg, #030d1c 0%, #081a38 45%, #0c2b5c 100%)',
    accent: '#38bdf8',
    accentRgb: '56, 189, 248',
    accentLight: '#0369a1',
    accentLightHover: '#075985',
    lightGradient: 'linear-gradient(135deg, #eef7fd 0%, #c0dff3 100%)',
    accentHover: '#0284c7',
    glow: 'rgba(56, 189, 248, 0.25)',
    bgCard: 'rgba(8, 26, 56, 0.72)'
  },
  andalusian_sunset: {
    name: 'الغروب الأندلسي',
    gradient: 'linear-gradient(135deg, #14070e 0%, #240d1c 45%, #381329 100%)',
    accent: '#fb923c',
    accentRgb: '251, 146, 60',
    accentLight: '#c2410c',
    accentLightHover: '#9a3412',
    lightGradient: 'linear-gradient(135deg, #fff5ec 0%, #f6d3b8 100%)',
    accentHover: '#ea580c',
    glow: 'rgba(251, 146, 60, 0.25)',
    bgCard: 'rgba(36, 13, 28, 0.72)'
  },
  madinah_slate: {
    name: 'الحجر المدني',
    gradient: 'linear-gradient(135deg, #0d0e11 0%, #16181e 45%, #21252d 100%)',
    accent: '#f1f5f9',
    accentRgb: '241, 245, 249',
    accentLight: '#334155',
    accentLightHover: '#1e293b',
    lightGradient: 'linear-gradient(135deg, #f4f5f7 0%, #d3d8df 100%)',
    accentHover: '#ffffff',
    glow: 'rgba(241, 245, 249, 0.2)',
    bgCard: 'rgba(22, 24, 30, 0.72)'
  }
};

// Aliases for backwards compatibility
const BG_GRADIENTS = {
  royal_gold: THEMES.royal_gold.gradient,
  emerald_mosque: THEMES.emerald_mosque.gradient,
  fajr_sky: THEMES.fajr_sky.gradient,
  sapphire_mihrab: THEMES.sapphire_mihrab.gradient,
  andalusian_sunset: THEMES.andalusian_sunset.gradient,
  madinah_slate: THEMES.madinah_slate.gradient,
  default: THEMES.royal_gold.gradient,
  night: THEMES.fajr_sky.gradient,
  ocean: THEMES.sapphire_mihrab.gradient,
  forest: THEMES.emerald_mosque.gradient,
  sunset: THEMES.andalusian_sunset.gradient,
  warm: THEMES.royal_gold.gradient
};

const SettingsModule = (() => {
  let settings = { ...DEFAULT_SETTINGS };
  const listeners = [];

  /**
   * Helper for storage get with Promise
   */
  function storageGet(area, keys) {
    return new Promise((resolve) => {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage[area]) {
        chrome.storage[area].get(keys, (res) => resolve(res || {}));
      } else {
        // Fallback to localStorage
        try {
          const item = localStorage.getItem('athar_' + keys);
          resolve(item ? JSON.parse(item) : {});
        } catch {
          resolve({});
        }
      }
    });
  }

  /**
   * Helper for storage set with Promise
   */
  function storageSet(area, items) {
    return new Promise((resolve) => {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage[area]) {
        chrome.storage[area].set(items, () => resolve());
      } else {
        // Fallback to localStorage
        try {
          for (const key of Object.keys(items)) {
            localStorage.setItem('athar_' + key, JSON.stringify(items[key]));
          }
        } catch {}
        resolve();
      }
    });
  }

  /**
   * Initialize settings from storage
   */
  let pendingWrites = 0;
  async function initSettings() {
    const data = await storageGet('sync', 'settings');
    if (data && data.settings) {
      settings = { ...DEFAULT_SETTINGS, ...data.settings };
    } else {
      settings = { ...DEFAULT_SETTINGS };
      await storageSet('sync', { settings });
    }
    // Keep this tab's snapshot in sync when another tab / the background worker changes settings,
    // so a later save here never overwrites those changes with stale values.
    try {
      if (!initSettings._bound && typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
        initSettings._bound = true;
        chrome.storage.onChanged.addListener((changes, area) => {
          if (pendingWrites > 0) return; // our own in-flight writes echo back; ignore them
          if (area === 'sync' && changes.settings && changes.settings.newValue) {
            settings = { ...DEFAULT_SETTINGS, ...changes.settings.newValue };
          }
        });
      }
    } catch (_) {}
    return settings;
  }

  /**
   * Get single setting value
   */
  function getSetting(key) {
    return settings[key] !== undefined ? settings[key] : DEFAULT_SETTINGS[key];
  }

  /**
   * Get all settings
   */
  function getAllSettings() {
    return { ...settings };
  }

  /**
   * Save a single setting
   */
  async function setSetting(key, value) {
    const unchanged = settings[key] === value && typeof value !== 'object';
    settings[key] = value;
    if (!unchanged) {
      pendingWrites++;
      try { await storageSet('sync', { settings }); } finally { setTimeout(() => { pendingWrites--; }, 300); }
    } // skip redundant sync writes (quota)
    notifyListeners(key, value);
    return settings;
  }

  /**
   * Update multiple settings at once
   */
  async function updateSettings(newSettings) {
    settings = { ...settings, ...newSettings };
    pendingWrites++;
    try { await storageSet('sync', { settings }); } finally { setTimeout(() => { pendingWrites--; }, 300); }
    for (const [key, value] of Object.entries(newSettings)) {
      notifyListeners(key, value);
    }
    return settings;
  }

  /**
   * Reset settings to defaults
   */
  async function resetSettings() {
    settings = { ...DEFAULT_SETTINGS };
    await storageSet('sync', { settings });
    notifyListeners('*', settings);
    return settings;
  }

  /**
   * Subscribe to setting changes
   */
  function onChange(callback) {
    if (typeof callback === 'function') {
      listeners.push(callback);
    }
  }

  function notifyListeners(key, value) {
    listeners.forEach((fn) => {
      try {
        fn(key, value, settings);
      } catch (e) {
        console.error('Error in settings listener:', e);
      }
    });
  }

  return {
    initSettings,
    getSetting,
    getAllSettings,
    setSetting,
    updateSettings,
    resetSettings,
    onChange,
    DEFAULT_SETTINGS,
    BG_GRADIENTS,
    THEMES
  };
})();

// Attach to window and export for ES modules
if (typeof window !== 'undefined') {
  window.SettingsModule = SettingsModule;
}

export default SettingsModule;
export { SettingsModule, DEFAULT_SETTINGS, BG_GRADIENTS, THEMES };
