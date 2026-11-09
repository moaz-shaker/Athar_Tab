/**
 * Athar TAB - Settings Module
 * Manages user preferences, persistence, and synchronization.
 */

const DEFAULT_SETTINGS = {
  language: 'ar',
  translation: 'en.sahih',
  reciter: 'ar.alafasy',
  calcMethod: 4, // 4: Umm Al-Qura
  madhab: 'shafi',
  timeFormat: '12', // '12' or '24'
  showSeconds: true,
  showBismillah: true,
  bgType: 'gradient',
  bgPreset: 'default',
  prayerNotification: true,
  azkarNotification: false,
  locationName: 'مكة المكرمة (افتراضي)',
  latitude: 21.4225,
  longitude: 39.8262
};

// Preset gradient CSS definitions
const BG_GRADIENTS = {
  default: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
  night: 'linear-gradient(135deg, #0c0c1d 0%, #1a1a3e 50%, #2d1b69 100%)',
  ocean: 'linear-gradient(135deg, #0a192f 0%, #112240 50%, #1d3461 100%)',
  forest: 'linear-gradient(135deg, #1a2a1a 0%, #0d2818 50%, #1a3c2a 100%)',
  sunset: 'linear-gradient(135deg, #2d1b2e 0%, #3d1c3e 50%, #4a1942 100%)',
  warm: 'linear-gradient(135deg, #2c1810 0%, #3d2014 50%, #4a2c1a 100%)'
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
  async function initSettings() {
    const data = await storageGet('sync', 'settings');
    if (data && data.settings) {
      settings = { ...DEFAULT_SETTINGS, ...data.settings };
    } else {
      settings = { ...DEFAULT_SETTINGS };
      await storageSet('sync', { settings });
    }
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
    settings[key] = value;
    await storageSet('sync', { settings });
    notifyListeners(key, value);
    return settings;
  }

  /**
   * Update multiple settings at once
   */
  async function updateSettings(newSettings) {
    settings = { ...settings, ...newSettings };
    await storageSet('sync', { settings });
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
    BG_GRADIENTS
  };
})();

// Attach to window and export for ES modules
if (typeof window !== 'undefined') {
  window.SettingsModule = SettingsModule;
}

export default SettingsModule;
export { SettingsModule, DEFAULT_SETTINGS, BG_GRADIENTS };
