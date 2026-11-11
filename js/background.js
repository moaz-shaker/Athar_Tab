/**
 * Athar TAB - Background Service Worker (Manifest V3)
 * Manages prayer notifications, alarms, badge updates, and background Azan audio playback.
 */

import { AZAN_AUDIO_URLS } from './config.js';

// Alarm names
const ALARM_MIDNIGHT_RESET = 'athar_midnight_reset';
const ALARM_PRAYER_PREFIX = 'athar_prayer_';
const ALARM_CHECK_PRAYERS = 'athar_check_prayers';
const ALARM_SOON_15M_PREFIX = 'athar_soon_15m_';
const ALARM_SOON_5M_PREFIX = 'athar_soon_5m_';
const ALARM_BADGE_CLEAR = 'athar_badge_clear';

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

async function playAzanInBackground(voice) {
  try {
    const voiceKey = voice || 'makkah';
    const voiceUrl = AZAN_AUDIO_URLS[voiceKey] || AZAN_AUDIO_URLS.makkah;
    if (!voiceUrl) return;

    const ready = await setupOffscreenDocument();
    if (ready) {
      chrome.runtime.sendMessage({
        action: 'playAzanAudio',
        url: voiceUrl
      }).catch((err) => console.warn('Could not send playAzanAudio message:', err));
    }
  } catch (err) {
    console.error('Athar TAB: playAzanInBackground failed:', err);
  }
}

function stopAzanInBackground() {
  try {
    chrome.runtime.sendMessage({ action: 'stopAzanAudio' }).catch(() => {});
  } catch (_) {}
}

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
        prayerSoonNotification: true,
        azanSoundNotification: true,
        azanVoice: 'makkah',
        azkarNotification: false
      };
      chrome.storage.sync.set({ settings: defaultSettings });
    }
  });

  // Create recurring alarms
  setupMidnightAlarm();
  chrome.alarms.create(ALARM_CHECK_PRAYERS, { periodInMinutes: 30 });
  schedulePrayerAlarms();
});

chrome.runtime.onStartup.addListener(() => {
  chrome.alarms.create(ALARM_CHECK_PRAYERS, { periodInMinutes: 30 });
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

function todayKey(d = new Date()) {
  return `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
}

/**
 * Make sure we have today's prayer times even if no new tab was opened today.
 */
async function ensureTodaysTimings(data) {
  if (data.cachedPrayerTimes && data.prayerCacheDate === todayKey()) return data.cachedPrayerTimes;

  try {
    const loc = data.savedLocation || { latitude: 21.4225, longitude: 39.8262 };
    const method = data.calculationMethod ?? 4;
    const school = (data.prayerMadhab === 'hanafi' || data.prayerMadhab === 1) ? 1 : 0;
    const url = `https://api.aladhan.com/v1/timings/${todayKey()}?latitude=${loc.latitude}&longitude=${loc.longitude}&method=${method}&school=${school}`;
    const res = await fetch(url);
    const json = await res.json();
    if (json.code === 200 && json.data) {
      const times = {};
      for (const name of ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha']) {
        times[name] = { name, time: json.data.timings[name] };
      }
      await chrome.storage.local.set({ cachedPrayerTimes: times, prayerCacheDate: todayKey() });
      return times;
    }
  } catch (err) {
    console.warn('Athar TAB: background prayer refresh failed:', err.message);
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
async function schedulePrayerAlarms() {
  try {
    const data = await chrome.storage.local.get(['cachedPrayerTimes', 'cachedPrayerTimings', 'prayerCacheDate', 'savedLocation', 'calculationMethod', 'prayerMadhab']);
    const timings = (await ensureTodaysTimings(data)) || data.cachedPrayerTimings;
    if (!timings) return;

    const syncData = await chrome.storage.sync.get(['settings']);
    const settings = syncData.settings || {};
    await clearPrayerAlarms();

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

      const prayerDate = new Date();
      prayerDate.setHours(hours, minutes, 0, 0);
      const prayerTime = prayerDate.getTime();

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

    // 4. Daily Morning & Evening Azkar Alarms
    if (settings.azkarNotification === true) {
      const morningTime = new Date();
      morningTime.setHours(7, 0, 0, 0); // 7:00 AM
      if (morningTime.getTime() > now) {
        chrome.alarms.create('athar_azkar_morning', { when: morningTime.getTime() });
      }

      const eveningTime = new Date();
      eveningTime.setHours(17, 0, 0, 0); // 5:00 PM
      if (eveningTime.getTime() > now) {
        chrome.alarms.create('athar_azkar_evening', { when: eveningTime.getTime() });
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
    schedulePrayerAlarms();
    return;
  }

  if (alarm.name === ALARM_BADGE_CLEAR) {
    chrome.action.setBadgeText({ text: '' });
    return;
  }

  // Morning Azkar Alarm
  if (alarm.name === 'athar_azkar_morning') {
    chrome.notifications.create(`azkar_m_${Date.now()}`, {
      type: 'basic',
      iconUrl: 'icons/icon128.png',
      title: 'أذكار الصباح المباركة 🌅',
      message: '«أصبحنا وأصبح الملك لله، والحمد لله» — ابدأ يومك بحفظ الله وذكره',
      priority: 2
    });
    return;
  }

  // Evening Azkar Alarm
  if (alarm.name === 'athar_azkar_evening') {
    chrome.notifications.create(`azkar_e_${Date.now()}`, {
      type: 'basic',
      iconUrl: 'icons/icon128.png',
      title: 'أذكار المساء المباركة 🌇',
      message: '«أمسينا وأمسى الملك لله، والحمد لله» — حصّن نفسك بأذكار المساء',
      priority: 2
    });
    return;
  }

  // "Prayer is near" notification (Exactly 15 minutes before)
  if (alarm.name.startsWith(ALARM_SOON_15M_PREFIX)) {
    const prayer = alarm.name.replace(ALARM_SOON_15M_PREFIX, '');
    const namesAr = { Fajr: 'الفجر', Dhuhr: 'الظهر', Asr: 'العصر', Maghrib: 'المغرب', Isha: 'العشاء' };
    const prayerNameAr = namesAr[prayer] || prayer;
    chrome.notifications.create(`soon_15m_${prayer}_${Date.now()}`, {
      type: 'basic',
      iconUrl: 'icons/icon128.png',
      title: 'اقترب موعد الصلاة (١٥ دقيقة)',
      message: `باقي ١٥ دقيقة على أذان ${prayerNameAr} — استعد للوضوء والصلاة 🕌`,
      priority: 1
    });
    return;
  }

  // "Prayer is near" notification (Exactly 5 minutes before)
  if (alarm.name.startsWith(ALARM_SOON_5M_PREFIX)) {
    const prayer = alarm.name.replace(ALARM_SOON_5M_PREFIX, '');
    const namesAr = { Fajr: 'الفجر', Dhuhr: 'الظهر', Asr: 'العصر', Maghrib: 'المغرب', Isha: 'العشاء' };
    const prayerNameAr = namesAr[prayer] || prayer;
    chrome.notifications.create(`soon_5m_${prayer}_${Date.now()}`, {
      type: 'basic',
      iconUrl: 'icons/icon128.png',
      title: 'اقترب موعد الصلاة (٥ دقائق)',
      message: `باقي ٥ دقائق فقط على أذان ${prayerNameAr} — حيّ على الفلاح 🕌`,
      priority: 2
    });
    return;
  }

  // Exact Prayer Time notification (0 minutes)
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

    const syncData = await chrome.storage.sync.get(['settings']);
    const settings = syncData.settings || {};

    // 1. Show Desktop Notification
    if (settings.prayerNotification !== false) {
      chrome.notifications.create(`prayer_${prayer}_${Date.now()}`, {
        type: 'basic',
        iconUrl: 'icons/icon128.png',
        title: 'حيّ على الصلاة 🕌',
        message: `حان الآن موعد ${prayerNameAr}`,
        buttons: [{ title: 'إيقاف صوت الأذان ⏹️' }],
        priority: 2,
        requireInteraction: true
      });
    }

    // 2. Update Extension Badge
    chrome.action.setBadgeText({ text: 'صلاة' });
    chrome.action.setBadgeBackgroundColor({ color: '#c9a227' });
    chrome.alarms.create(ALARM_BADGE_CLEAR, { delayInMinutes: 15 });

    // 3. Play Azan Audio in the background (even if Athar Tab is closed!)
    if (settings.azanSoundNotification !== false) {
      playAzanInBackground(settings.azanVoice || 'makkah');
    }
  }
});

/**
 * Handle notification clicks & dismissals to stop background Azan
 */
chrome.notifications.onButtonClicked?.addListener((notificationId) => {
  stopAzanInBackground();
  closeOffscreenDocument();
  chrome.notifications.clear(notificationId);
});

chrome.notifications.onClicked?.addListener((notificationId) => {
  stopAzanInBackground();
  closeOffscreenDocument();
  chrome.notifications.clear(notificationId);
});

chrome.notifications.onClosed?.addListener(() => {
  stopAzanInBackground();
  closeOffscreenDocument();
});

/**
 * Message listener for communication with newtab page and offscreen player
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'refreshPrayerAlarms') {
    schedulePrayerAlarms().then(() => sendResponse({ success: true }));
    return true; // async response
  }

  if (message.action === 'azanAudioEnded') {
    closeOffscreenDocument();
    return;
  }

  if (message.action === 'stopAzanBackground') {
    stopAzanInBackground();
    closeOffscreenDocument();
    sendResponse({ success: true });
    return;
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
