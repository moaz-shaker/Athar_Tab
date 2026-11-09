/**
 * Athar TAB - Background Service Worker (Manifest V3)
 * Manages prayer notifications, alarms, and badge updates.
 */

// Alarm names
const ALARM_MIDNIGHT_RESET = 'athar_midnight_reset';
const ALARM_PRAYER_PREFIX = 'athar_prayer_';
const ALARM_CHECK_PRAYERS = 'athar_check_prayers';

/**
 * Extension installation / update handler
 */
chrome.runtime.onInstalled.addListener((details) => {
  console.log('Athar TAB installed/updated:', details.reason);

  // Set default settings if not yet present
  chrome.storage.sync.get(['settings'], (res) => {
    if (!res.settings) {
      const defaultSettings = {
        language: 'ar',
        translation: 'en.sahih',
        reciter: 'ar.alafasy',
        calcMethod: 4, // Umm Al-Qura
        madhab: 'shafi',
        timeFormat: '12',
        showSeconds: true,
        showBismillah: true,
        bgType: 'gradient',
        bgPreset: 'default',
        prayerNotification: true,
        azkarNotification: false
      };
      chrome.storage.sync.set({ settings: defaultSettings });
    }
  });

  // Create recurring alarms
  // 1. Midnight reset alarm
  setupMidnightAlarm();

  // 2. Periodic prayer check (every 30 mins to refresh alarms)
  chrome.alarms.create(ALARM_CHECK_PRAYERS, {
    periodInMinutes: 30
  });

  // Initial check
  schedulePrayerAlarms();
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

/**
 * Schedule upcoming prayer alarms based on cached timings
 */
async function schedulePrayerAlarms() {
  try {
    const data = await chrome.storage.local.get(['cachedPrayerTimes', 'cachedPrayerTimings', 'prayerCacheDate', 'cachedTimingsDate']);
    const timings = data.cachedPrayerTimes || data.cachedPrayerTimings;
    if (!timings) return;

    const syncData = await chrome.storage.sync.get(['settings']);
    const settings = syncData.settings || {};
    if (settings.prayerNotification === false) {
      clearPrayerAlarms();
      return;
    }

    const now = new Date();
    const prayers = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

    for (const prayer of prayers) {
      const prayerObj = timings[prayer];
      if (!prayerObj) continue;

      const timeStr = typeof prayerObj === 'string' ? prayerObj : (prayerObj.time || prayerObj.formatted);
      if (!timeStr) continue;

      const clean = timeStr.replace(/\s*\(.*\)/, '').trim();
      const [hours, minutes] = clean.split(':').map(Number);
      if (isNaN(hours) || isNaN(minutes)) continue;

      const prayerDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes, 0);

      if (prayerDate.getTime() > now.getTime()) {
        const alarmName = `${ALARM_PRAYER_PREFIX}${prayer}`;
        chrome.alarms.create(alarmName, {
          when: prayerDate.getTime()
        });
      }
    }
  } catch (err) {
    console.error('Error scheduling prayer alarms:', err);
  }
}

/**
 * Clear existing prayer alarms
 */
async function clearPrayerAlarms() {
  const alarms = await chrome.alarms.getAll();
  for (const alarm of alarms) {
    if (alarm.name.startsWith(ALARM_PRAYER_PREFIX)) {
      chrome.alarms.clear(alarm.name);
    }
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

  // Periodic check
  if (alarm.name === ALARM_CHECK_PRAYERS) {
    schedulePrayerAlarms();
    return;
  }

  // Prayer notification
  if (alarm.name.startsWith(ALARM_PRAYER_PREFIX)) {
    const prayer = alarm.name.replace(ALARM_PRAYER_PREFIX, '');
    const prayerNamesAr = {
      Fajr: 'صلاة الفجر',
      Dhuhr: 'صلاة الظهر',
      Asr: 'صلاة العصر',
      Maghrib: 'صلاة المغرب',
      Isha: 'صلاة العشاء'
    };

    const prayerNameAr = prayerNamesAr[prayer] || prayer;

    // Show desktop notification
    chrome.notifications.create(`prayer_${prayer}_${Date.now()}`, {
      type: 'basic',
      iconUrl: 'icons/icon128.png',
      title: 'حيّ على الصلاة',
      message: `حان الآن موعد ${prayerNameAr}`,
      priority: 2,
      requireInteraction: false
    });

    // Update extension badge
    chrome.action.setBadgeText({ text: 'صلاة' });
    chrome.action.setBadgeBackgroundColor({ color: '#c9a227' });

    // Clear badge after 15 minutes
    setTimeout(() => {
      chrome.action.setBadgeText({ text: '' });
    }, 15 * 60 * 1000);
  }
});

/**
 * Message listener for communication with newtab page
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'refreshPrayerAlarms') {
    schedulePrayerAlarms().then(() => sendResponse({ success: true }));
    return true; // async response
  }

  if (message.action === 'testNotification') {
    chrome.notifications.create('test_notification', {
      type: 'basic',
      iconUrl: 'icons/icon128.png',
      title: 'أثر تاب - تجربة الإشعار',
      message: 'إشعارات مواقيت الصلاة تعمل بنجاح',
      priority: 1
    });
    sendResponse({ success: true });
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
