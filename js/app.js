/**
 * Athar TAB (أثر تاب) - Main Application Controller
 * Comprehensive Islamic New Tab Extension
 * 
 * Orchestrates:
 * - High-Precision Clock & Dual Hijri/Gregorian Calendars (Native Offline Fallback)
 * - Pixabay HD Wallpapers (Nature & Islamic Architecture) with Instant Refresh
 * - Dark & Light Mode Toggle
 * - Quran Engine with Uthmani Script, 40+ Translations, Clean Tafseer Drawer
 * - Memorization Audio Repetition (1x, 3x, 5x, 10x, Infinite)
 * - Prayer Times Countdown & 8 Azan Voices Preview (Aladhan CDN + Web Audio Fallback)
 * - Quick Links customizable shortcuts
 * - Azkar Engine (Morning, Evening, Quranic Duas, Custom User Prayers, Interactive Tasbeeh Beads)
 * - 4 UI Languages (Arabic, English, French, Turkish) with Instant Localization
 * - 6 Luxury Geometric Themes & Ambient Glow Customization
 */

import SettingsModule, { BG_GRADIENTS, THEMES } from './settings.js';
import PrayerModule, { PRAYER_NAMES_AR, CALCULATION_METHODS } from './prayer.js';
import QuranModule from './quran.js';
import AzkarModule from './azkar.js';
import PixabayModule from './pixabay.js';

// Eastern Arabic numerals mapping
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

function toArabicNumerals(num) {
  if (num === null || num === undefined) return '';
  return String(num).replace(/[0-9]/g, (d) => ARABIC_DIGITS[d]);
}

/**
 * 8 Azan Audio Endpoints (Aladhan / Islamic Network CDN)
 */
const AZAN_AUDIO_URLS = {
  makkah: 'https://raw.githubusercontent.com/Kiwifu/adhan-mp3/master/' + encodeURIComponent('Ali_Ibn_Ahmad_Mala_1_-_Al_Haram_Al_Maki_(علي_بن_أحمد_ملا_-_الحرم_المكي).mp3'),
  madinah: 'https://raw.githubusercontent.com/Kiwifu/adhan-mp3/master/' + encodeURIComponent('Adhan_Al_Haram_Al_Madani_-_Al_Madinah_1_(أذان_الحرم_المدني_-_المدينة_المنورة).mp3'),
  aqsa: 'https://raw.githubusercontent.com/Kiwifu/adhan-mp3/master/' + encodeURIComponent('Adhan_Al_Aqsa_-_Jerusalem_(أذان_المسجد_الأقصى_-_القدس).mp3'),
  egypt: 'https://raw.githubusercontent.com/Kiwifu/adhan-mp3/master/' + encodeURIComponent('Muhammad_Refaat_-_Cairo_(محمد_رفعت_-_القاهرة).mp3'),
  alafasy: 'https://raw.githubusercontent.com/Kiwifu/adhan-mp3/master/' + encodeURIComponent('Mishary_Rashid_Alafasy_1_-_Kuwait_(مشاري_راشد_العفاسي_-_الكويت).mp3'),
  abdulbasit: 'https://raw.githubusercontent.com/Kiwifu/adhan-mp3/master/' + encodeURIComponent('Abdulbasit_Abdusamad_1_-_Egypt_(عبد_الباسط_عبد_الصمد_-_مصر).mp3'),
  turkey: 'https://raw.githubusercontent.com/Kiwifu/adhan-mp3/master/' + encodeURIComponent('Adhan_Turkey_1_(أذان_تركيا).mp3'),
  zahrani: 'https://raw.githubusercontent.com/Kiwifu/adhan-mp3/master/' + encodeURIComponent('Mohamed_Siddiq_El-Minshawi_-_Egypt_1_(محمد_صديق_المنشاوي_-_مصر).mp3')
};

/**
 * Default Quick Links
 */
const DEFAULT_QUICK_LINKS = [
  { id: '1', title: 'Google', url: 'https://www.google.com' },
  { id: '2', title: 'القرآن الكريم', url: 'https://quran.com' },
  { id: '3', title: 'موسوعة السنة', url: 'https://sunnah.com' },
  { id: '4', title: 'YouTube', url: 'https://www.youtube.com' },
  { id: '5', title: 'Gmail', url: 'https://mail.google.com' }
];

/**
 * UI Localization Dictionary (Arabic, English, French, Turkish)
 */
const UI_TRANSLATIONS = {
  ar: {
    dir: 'rtl',
    appName: 'أثر تاب',
    nextPrayer: 'الصلاة القادمة',
    hour: 'ساعة',
    min: 'دقيقة',
    sec: 'ثانية',
    fajr: 'الفجر',
    dhuhr: 'الظهر',
    asr: 'العصر',
    maghrib: 'المغرب',
    isha: 'العشاء',
    azkarBtn: 'الأذكار',
    bookmarksBtn: 'المحفوظات',
    settingsBtn: 'الإعدادات',
    audioBtn: 'استمع',
    tafseerBtn: 'التفسير',
    bookmarkBtn: 'حفظ',
    shareBtn: 'مشاركة',
    nextVerseBtn: 'آية أخرى',
    morningTab: 'أذكار الصباح',
    eveningTab: 'أذكار المساء',
    quranicTab: 'أدعية قرآنية',
    customTab: 'أدعيتي الخاصة',
    bookmarksTitle: 'الآيات المحفوظة',
    emptyBookmarks: 'لم تقم بحفظ أي آيات بعد.',
    settingsTitle: 'إعدادات أثر تاب',
    makkahDefault: 'مكة المكرمة (افتراضي)'
  },
  en: {
    dir: 'ltr',
    appName: 'Athar TAB',
    nextPrayer: 'Next Prayer',
    hour: 'Hour',
    min: 'Min',
    sec: 'Sec',
    fajr: 'Fajr',
    dhuhr: 'Dhuhr',
    asr: 'Asr',
    maghrib: 'Maghrib',
    isha: 'Isha',
    azkarBtn: 'Supplications',
    bookmarksBtn: 'Bookmarks',
    settingsBtn: 'Settings',
    audioBtn: 'Listen',
    tafseerBtn: 'Tafseer',
    bookmarkBtn: 'Save',
    shareBtn: 'Share',
    nextVerseBtn: 'New Verse',
    morningTab: 'Morning Prayers',
    eveningTab: 'Evening Prayers',
    quranicTab: 'Quranic Duas',
    customTab: 'My Prayers',
    bookmarksTitle: 'Saved Verses',
    emptyBookmarks: 'No verses bookmarked yet.',
    settingsTitle: 'Athar TAB Settings',
    makkahDefault: 'Makkah Al-Mukarramah (Default)'
  },
  fr: {
    dir: 'ltr',
    appName: 'Athar TAB',
    nextPrayer: 'Prochaine Prière',
    hour: 'Heure',
    min: 'Min',
    sec: 'Sec',
    fajr: 'Fajr',
    dhuhr: 'Dhuhr',
    asr: 'Asr',
    maghrib: 'Maghrib',
    isha: 'Isha',
    azkarBtn: 'Invocations',
    bookmarksBtn: 'Signets',
    settingsBtn: 'Paramètres',
    audioBtn: 'Écouter',
    tafseerBtn: 'Tafsir',
    bookmarkBtn: 'Sauvegarder',
    shareBtn: 'Partager',
    nextVerseBtn: 'Nouveau Verset',
    morningTab: 'Prières du matin',
    eveningTab: 'Prières du soir',
    quranicTab: 'Duas Coraniques',
    customTab: 'Mes Prières',
    bookmarksTitle: 'Versets Enregistrés',
    emptyBookmarks: 'Aucun verset enregistré pour le moment.',
    settingsTitle: 'Paramètres d\'Athar TAB',
    makkahDefault: 'La Mecque (Par défaut)'
  },
  tr: {
    dir: 'ltr',
    appName: 'Athar TAB',
    nextPrayer: 'Sonraki Namaz',
    hour: 'Saat',
    min: 'Dakika',
    sec: 'Saniye',
    fajr: 'İmsak',
    dhuhr: 'Öğle',
    asr: 'İkindi',
    maghrib: 'Akşam',
    isha: 'Yatsı',
    azkarBtn: 'Dualar & Zikirler',
    bookmarksBtn: 'Kaydedilenler',
    settingsBtn: 'Ayarlar',
    audioBtn: 'Dinle',
    tafseerBtn: 'Tefsir',
    bookmarkBtn: 'Kaydet',
    shareBtn: 'Paylaş',
    nextVerseBtn: 'Yeni Ayet',
    morningTab: 'Sabah Duaları',
    eveningTab: 'Akşam Duaları',
    quranicTab: 'Kuran Duaları',
    customTab: 'Özel Dualarım',
    bookmarksTitle: 'Kaydedilen Ayetler',
    emptyBookmarks: 'Henüz kaydedilmiş bir ayet yok.',
    settingsTitle: 'Athar TAB Ayarları',
    makkahDefault: 'Mekke-i Mükerreme (Varsayılan)'
  }
};

/**
 * Toast Notification System
 */
function showToast(message, type = 'info', duration = 3000) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;

  const iconSvg = type === 'success'
    ? '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>'
    : type === 'error'
    ? '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>'
    : '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>';

  toast.innerHTML = `${iconSvg}<span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('toast-out');
    toast.addEventListener('animationend', () => toast.remove());
  }, duration);
}

/**
 * Main Athar App Class
 */
class AtharApp {
  constructor() {
    this.currentVerse = null;
    this.prayerTimings = null;
    this.isPlaying = false;
    this.isAzanPlaying = false;
    this.activePanel = null;
    this.audioCtx = null;

    // Theme Mode
    this.themeMode = 'dark'; // 'dark' or 'light'

    // Memorization Audio Repetition State
    this.repeatTarget = 1; // 1 (off), 3, 5, 10, or 'infinite'
    this.repeatCurrent = 0;

    // Continuous Surah Recitation (Auto-play Surah)
    this.autoPlaySurah = true;
  }

  async init() {
    try {
      // 1. Initialize settings & UI language
      await SettingsModule.initSettings();
      
      // Theme Mode (Dark / Light)
      this.themeMode = SettingsModule.getSetting('themeMode') || 'dark';
      this.applyThemeMode(this.themeMode);

      // Background System (Pixabay Nature/Islamic or Luxury Gradients)
      await this.applyBackground();

      // UI Localization & Feature Visibilities
      this.applyUILanguage(SettingsModule.getSetting('uiLanguage') || 'ar');
      this.applyFeatureVisibilities();

      // Read audio repeat setting
      const savedRepeat = SettingsModule.getSetting('audioRepeat') || '1';
      this.setRepeatTarget(savedRepeat, false);

      // Read autoPlaySurah setting
      this.autoPlaySurah = SettingsModule.getSetting('autoPlaySurah') !== false;
      this.updateAutoplayUI(this.autoPlaySurah);

      // Initialize Surah & Ayah Picker
      this.initSurahPicker();

      // 2. Initialize Prayer Module
      const prayerData = await PrayerModule.initPrayer();
      this.prayerTimings = prayerData.prayerTimes;
      this.updateHijriDate(prayerData.hijriDate);
      this.updatePrayerTimesDisplay();

      // 3. Initialize Quran Module
      await this.loadQuranVerse();

      // 4. Initialize Azkar Module & Custom Prayers
      this.initAzkarSection();
      await this.renderCustomAzkar();

      // 5. Initialize Quick Links
      await this.loadQuickLinks();

      // 6. Setup Clock & Countdown timers
      this.startClock();
      this.startPrayerCountdown();

      // 7. Bind UI event listeners
      this.bindEvents();
      this.bindSettingsEvents();
      this.bindModalEvents();
      this.loadBookmarks();

    } catch (err) {
      console.error('Athar TAB initialization error:', err);
    }
  }

  // ─── THEME MODE (DARK / LIGHT) ──────────────────────────────────────────────

  applyThemeMode(mode = 'dark') {
    this.themeMode = mode;
    document.documentElement.setAttribute('data-theme-mode', mode);

    const sunIcon = document.getElementById('theme-icon-sun');
    const moonIcon = document.getElementById('theme-icon-moon');
    const toggleDark = document.getElementById('toggle-dark-mode');
    const toggleLight = document.getElementById('toggle-light-mode');

    if (mode === 'light') {
      if (sunIcon) sunIcon.style.display = 'block';
      if (moonIcon) moonIcon.style.display = 'none';
      toggleLight?.classList.add('active');
      toggleDark?.classList.remove('active');
    } else {
      if (sunIcon) sunIcon.style.display = 'none';
      if (moonIcon) moonIcon.style.display = 'block';
      toggleDark?.classList.add('active');
      toggleLight?.classList.remove('active');
    }

    SettingsModule.setSetting('themeMode', mode);
  }

  toggleThemeMode() {
    const nextMode = this.themeMode === 'dark' ? 'light' : 'dark';
    this.applyThemeMode(nextMode);
    showToast(nextMode === 'dark' ? 'تم تفعيل الوضع الليلي 🌙' : 'تم تفعيل الوضع النهاري ☀️', 'info', 2000);
  }

  // ─── BACKGROUND SYSTEM (PIXABAY NATURE & ISLAMIC) ────────────────────────────

  async applyBackground(forceRefresh = false) {
    const bgSource = SettingsModule.getSetting('bgSource') || 'pixabay_nature';
    const container = document.getElementById('background-image-container');
    const bgLayer = document.getElementById('background-layer');

    if (bgSource.startsWith('pixabay_')) {
      const categoryMap = {
        pixabay_nature: 'nature',
        pixabay_islamic: 'islamic',
        pixabay_all: 'all'
      };
      const category = categoryMap[bgSource] || 'nature';

      const photo = await PixabayModule.getRandomPixabayImage(category);
      if (photo && photo.url) {
        const img = new Image();
        img.onload = () => {
          if (container) {
            container.style.backgroundImage = `url('${photo.url}')`;
            container.classList.add('loaded');
            document.body.classList.add('has-bg-image');
            document.documentElement.classList.add('has-bg-image');
          }
        };
        img.src = photo.url;
        return;
      }
    }

    // Fallback to luxury royal theme gradient
    if (container) {
      container.classList.remove('loaded');
      container.style.backgroundImage = 'none';
    }
    document.body.classList.remove('has-bg-image');
    document.documentElement.classList.remove('has-bg-image');

    const bgPreset = SettingsModule.getSetting('bgPreset') || 'royal_gold';
    const theme = THEMES[bgPreset] || THEMES.royal_gold;

    if (bgLayer) {
      bgLayer.style.background = theme.gradient;
    }

    const root = document.documentElement;
    if (theme.accent) {
      root.style.setProperty('--color-accent', theme.accent);
      root.style.setProperty('--color-accent-hover', theme.accentHover);
      root.style.setProperty('--theme-glow', theme.glow);
      root.style.setProperty('--glass-bg', theme.bgCard);
    }
  }

  async refreshPixabayBackground() {
    const refreshBtn = document.getElementById('btn-refresh-bg');
    if (refreshBtn) refreshBtn.classList.add('spinning');

    try {
      await this.applyBackground(true);
      showToast('تم تحديث صورة الخلفية ✨', 'success', 2000);
    } catch {
      showToast('تعذر تحديث الخلفية حالياً', 'error');
    } finally {
      if (refreshBtn) refreshBtn.classList.remove('spinning');
    }
  }

  // ─── CLOCK & DATES (100% OFFLINE SAFE) ───────────────────────────────────────

  startClock() {
    const update = () => {
      const now = new Date();
      const timeFormat = SettingsModule.getSetting('timeFormat') || '12';
      const showSeconds = SettingsModule.getSetting('showSeconds') !== false;
      const lang = SettingsModule.getSetting('uiLanguage') || 'ar';

      let hours = now.getHours();
      let ampm = '';

      if (timeFormat === '12') {
        ampm = lang === 'ar' ? (hours >= 12 ? 'م' : 'ص') : (hours >= 12 ? 'PM' : 'AM');
        hours = hours % 12 || 12;
      }

      const hStr = String(hours).padStart(2, '0');
      const mStr = String(now.getMinutes()).padStart(2, '0');
      const sStr = String(now.getSeconds()).padStart(2, '0');

      const elH = document.getElementById('clock-hours');
      const elM = document.getElementById('clock-minutes');
      const elS = document.getElementById('clock-seconds');
      const elAmpm = document.getElementById('clock-ampm');

      if (elH) elH.textContent = lang === 'ar' ? toArabicNumerals(hStr) : hStr;
      if (elM) elM.textContent = lang === 'ar' ? toArabicNumerals(mStr) : mStr;
      if (elAmpm) {
        elAmpm.textContent = ampm;
        elAmpm.style.display = timeFormat === '12' ? 'inline-block' : 'none';
      }
      if (elS) {
        elS.textContent = lang === 'ar' ? toArabicNumerals(sStr) : sStr;
        elS.style.display = showSeconds ? 'block' : 'none';
      }

      this.updateGregorianDate(now, lang);
    };

    update();
    setInterval(update, 1000);
  }

  updateGregorianDate(date, lang = 'ar') {
    const el = document.getElementById('gregorian-date-text');
    if (!el) return;

    if (lang === 'ar') {
      const daysAr = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
      const monthsAr = [
        'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
        'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
      ];
      const dayName = daysAr[date.getDay()];
      const day = toArabicNumerals(date.getDate());
      const month = monthsAr[date.getMonth()];
      const year = toArabicNumerals(date.getFullYear());
      el.textContent = `${dayName}، ${day} ${month} ${year}`;
    } else {
      const locale = lang === 'fr' ? 'fr-FR' : lang === 'tr' ? 'tr-TR' : 'en-US';
      const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
      el.textContent = date.toLocaleDateString(locale, options);
    }
  }

  updateHijriDate(hijriData) {
    const el = document.getElementById('hijri-date-text');
    if (!el) return;

    // Never render [object Object]
    if (typeof hijriData === 'string') {
      el.textContent = hijriData;
    } else if (hijriData && typeof hijriData === 'object') {
      el.textContent = hijriData.formatted || `${hijriData.day || ''} ${hijriData.monthAr || ''} ${hijriData.year || ''}`.trim();
    } else {
      try {
        const formatted = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        }).format(new Date());
        el.textContent = formatted;
      } catch {
        el.textContent = '١٥ جمادى الأولى ١٤٤٦ هـ';
      }
    }
  }

  // ─── PRAYER TIMES & COUNTDOWN (NO NaN GUARANTEED) ───────────────────────────

  startPrayerCountdown() {
    const updateCountdown = () => {
      const next = PrayerModule.getNextPrayer();
      if (!next) return;

      const nameEl = document.getElementById('next-prayer-name');
      const hEl = document.getElementById('countdown-hours');
      const mEl = document.getElementById('countdown-minutes');
      const sEl = document.getElementById('countdown-seconds');
      const lang = SettingsModule.getSetting('uiLanguage') || 'ar';

      if (nameEl) {
        const trans = UI_TRANSLATIONS[lang] || UI_TRANSLATIONS.ar;
        const prayerKey = next.name.toLowerCase();
        nameEl.textContent = trans[prayerKey] || next.nameAr || next.name;
      }

      // Safe number extraction: never NaN
      const totalSec = Math.max(0, Number(next.secondsRemaining ?? next.remainingSeconds) || 0);
      const hours = Math.floor(totalSec / 3600);
      const minutes = Math.floor((totalSec % 3600) / 60);
      const seconds = totalSec % 60;

      const hStr = String(hours).padStart(2, '0');
      const mStr = String(minutes).padStart(2, '0');
      const sStr = String(seconds).padStart(2, '0');

      if (hEl) hEl.textContent = lang === 'ar' ? toArabicNumerals(hStr) : hStr;
      if (mEl) mEl.textContent = lang === 'ar' ? toArabicNumerals(mStr) : mStr;
      if (sEl) sEl.textContent = lang === 'ar' ? toArabicNumerals(sStr) : sStr;

      this.highlightCurrentPrayer(next.name);
    };

    updateCountdown();
    setInterval(updateCountdown, 1000);
  }

  updatePrayerTimesDisplay() {
    const times = PrayerModule.getPrayerTimes();
    if (!times) return;

    const mapping = {
      fajr: 'fajr-time',
      dhuhr: 'dhuhr-time',
      asr: 'asr-time',
      maghrib: 'maghrib-time',
      isha: 'isha-time'
    };

    const timeFormat = SettingsModule.getSetting('timeFormat') || '12';
    const lang = SettingsModule.getSetting('uiLanguage') || 'ar';

    for (const [prayer, elemId] of Object.entries(mapping)) {
      const el = document.getElementById(elemId);
      const prayerCap = prayer.charAt(0).toUpperCase() + prayer.slice(1);
      const timeStr = times[prayerCap];

      if (el && timeStr) {
        const [h, m] = timeStr.split(':').map(Number);
        if (timeFormat === '12') {
          const ampm = lang === 'ar' ? (h >= 12 ? 'م' : 'ص') : (h >= 12 ? 'PM' : 'AM');
          const h12 = h % 12 || 12;
          const hFormatted = lang === 'ar' ? toArabicNumerals(String(h12).padStart(2, '0')) : String(h12).padStart(2, '0');
          const mFormatted = lang === 'ar' ? toArabicNumerals(String(m).padStart(2, '0')) : String(m).padStart(2, '0');
          el.innerHTML = `<span dir="ltr">${hFormatted}:${mFormatted}</span> <span class="prayer-ampm">${ampm}</span>`;
        } else {
          const hFormatted = lang === 'ar' ? toArabicNumerals(String(h).padStart(2, '0')) : String(h).padStart(2, '0');
          const mFormatted = lang === 'ar' ? toArabicNumerals(String(m).padStart(2, '0')) : String(m).padStart(2, '0');
          el.innerHTML = `<span dir="ltr">${hFormatted}:${mFormatted}</span>`;
        }
      }
    }
  }

  highlightCurrentPrayer(nextPrayerName) {
    const cards = document.querySelectorAll('.prayer-time-card');
    cards.forEach((card) => {
      const prayer = card.getAttribute('data-prayer');
      if (prayer && prayer.toLowerCase() === nextPrayerName.toLowerCase()) {
        card.classList.add('active');
      } else {
        card.classList.remove('active');
      }
    });
  }

  // ─── QURAN VERSE & CLEAN TAFSEER DRAWER ─────────────────────────────────────

  async loadQuranVerse() {
    try {
      const verse = await QuranModule.initQuran();
      if (verse) {
        this.currentVerse = verse;
        this.renderVerse(verse);
      }
    } catch (e) {
      console.error('Error loading Quran verse:', e);
    }
  }

  renderVerse(verse) {
    if (!verse) return;

    const arabicEl = document.getElementById('quran-arabic-text');
    const translationEl = document.getElementById('quran-translation-text');
    const surahNameEl = document.getElementById('surah-name-display');
    const verseNumEl = document.getElementById('verse-number-display');
    const revelationEl = document.getElementById('surah-revelation');
    const bismillahEl = document.getElementById('quran-bismillah');
    const drawer = document.getElementById('quran-tafseer-card');
    const btnTafseer = document.getElementById('btn-tafseer');

    if (drawer) drawer.style.display = 'none';
    if (btnTafseer) btnTafseer.classList.remove('active');

    if (arabicEl) arabicEl.textContent = verse.text || '';

    // Translation
    const lang = SettingsModule.getSetting('language');
    if (translationEl) {
      if (lang === 'ar' || !verse.translation) {
        translationEl.style.display = 'none';
      } else {
        translationEl.style.display = 'block';
        translationEl.textContent = verse.translation;
      }
    }

    // Reference & Metadata
    if (surahNameEl) {
      surahNameEl.textContent = verse.surah ? (verse.surah.name || verse.surah.englishName) : '';
    }
    if (verseNumEl) {
      const ayahNum = verse.numberInSurah || verse.number;
      verseNumEl.textContent = `الآية ${toArabicNumerals(ayahNum)}`;
    }
    if (revelationEl) {
      revelationEl.textContent = verse.revelationPlace || 'مكية';
    }

    // Bismillah display
    const showBismillah = SettingsModule.getSetting('showBismillah') !== false;
    if (bismillahEl) {
      const isTawbah = verse.surah && verse.surah.number === 9;
      bismillahEl.style.display = (showBismillah && !isTawbah) ? 'block' : 'none';
    }

    this.updateBookmarkButtonState(verse);
  }

  async toggleTafseer() {
    const drawer = document.getElementById('quran-tafseer-card');
    const bodyText = document.getElementById('tafseer-body-text');
    const btnTafseer = document.getElementById('btn-tafseer');
    if (!drawer) return;

    if (drawer.style.display !== 'none') {
      drawer.style.display = 'none';
      if (btnTafseer) btnTafseer.classList.remove('active');
      return;
    }

    drawer.style.display = 'block';
    if (btnTafseer) btnTafseer.classList.add('active');

    if (this.currentVerse && this.currentVerse.tafseer) {
      bodyText.textContent = this.currentVerse.tafseer;
    } else if (this.currentVerse) {
      bodyText.textContent = 'جارٍ تحميل التفسير وبيان معاني الكلمات...';
      const surahNum = this.currentVerse.surah?.number || 1;
      const ayahNum = this.currentVerse.numberInSurah || 1;
      const taf = await QuranModule.getTafseer(surahNum, ayahNum);
      if (taf) {
        this.currentVerse.tafseer = taf;
        bodyText.textContent = taf;
      } else {
        bodyText.textContent = 'التفسير غير متوفر لهذه الآية حالياً.';
      }
    }
  }

  async updateBookmarkButtonState(verse) {
    const btnBookmark = document.getElementById('btn-bookmark');
    if (!btnBookmark || !verse) return;

    try {
      const isBookmarked = await QuranModule.isBookmarked(verse.number);
      if (isBookmarked) {
        btnBookmark.classList.add('bookmarked', 'active');
      } else {
        btnBookmark.classList.remove('bookmarked', 'active');
      }
    } catch {}
  }

  async fetchNextVerse() {
    const nextBtn = document.getElementById('btn-next-verse');
    if (nextBtn) nextBtn.classList.add('spinning');

    try {
      this.stopAudio();
      const verse = await QuranModule.getRandomVerse();
      if (verse) {
        this.currentVerse = verse;
        this.renderVerse(verse);
      }
    } catch (err) {
      showToast('تعذر جلب آية جديدة حالياً', 'error');
    } finally {
      if (nextBtn) nextBtn.classList.remove('spinning');
    }
  }

  // ─── AUDIO RECITATION & MEMORIZATION REPETITION ─────────────────────────────

  setRepeatTarget(target, showNotification = true) {
    this.repeatTarget = target === 'infinite' ? 'infinite' : (parseInt(target, 10) || 1);
    this.repeatCurrent = 0;

    const repeatBtn = document.getElementById('audio-repeat-btn');
    const badge = document.getElementById('repeat-badge');
    const select = document.getElementById('setting-audio-repeat');

    if (select && select.value !== String(target)) {
      select.value = String(target);
    }

    if (this.repeatTarget === 'infinite') {
      if (repeatBtn) repeatBtn.classList.add('active');
      if (badge) {
        badge.style.display = 'block';
        badge.textContent = '∞';
      }
      if (showNotification) showToast('وضع حفظ القرآن: تكرار دائم للآية', 'info');
    } else if (this.repeatTarget > 1) {
      if (repeatBtn) repeatBtn.classList.add('active');
      if (badge) {
        badge.style.display = 'block';
        badge.textContent = `${this.repeatTarget}x`;
      }
      if (showNotification) showToast(`وضع حفظ القرآن: تكرار ${this.repeatTarget} مرات`, 'info');
    } else {
      if (repeatBtn) repeatBtn.classList.remove('active');
      if (badge) badge.style.display = 'none';
      if (showNotification) showToast('إيقاف تكرار التلاوة', 'info');
    }

    SettingsModule.setSetting('audioRepeat', String(target));
  }

  cycleRepeatMode() {
    const modes = ['1', '3', '5', '10', 'infinite'];
    const current = String(this.repeatTarget);
    const idx = modes.indexOf(current);
    const next = modes[(idx + 1) % modes.length];
    this.setRepeatTarget(next, true);
  }

  async toggleAudio() {
    if (this.isPlaying) {
      this.stopAudio();
      return;
    }
    await this.playAudioInternal();
  }

  async playAudioInternal() {
    if (!this.currentVerse) return;

    const audioEl = document.getElementById('quran-audio');
    const playerPanel = document.getElementById('audio-player');
    const playIcon = document.getElementById('audio-icon-play');
    const pauseIcon = document.getElementById('audio-icon-pause');
    const btnAudio = document.getElementById('btn-audio');
    const reciterNameEl = document.getElementById('audio-reciter-name');

    const reciterId = SettingsModule.getSetting('reciter') || 'ar.alafasy';
    const surahNum = this.currentVerse.surah?.number || 1;
    const ayahNum = this.currentVerse.numberInSurah || 1;
    const verseGlobalNum = this.currentVerse.number || 1;

    const audioInfo = QuranModule.getVerseAudioUrls(reciterId, surahNum, ayahNum, verseGlobalNum);

    if (reciterNameEl) {
      reciterNameEl.textContent = audioInfo.reciterName;
    }

    if (!audioEl) return;

    // Retry fallback on error
    audioEl.onerror = () => {
      if (audioInfo.fallback && audioEl.src !== audioInfo.fallback) {
        console.warn('Athar TAB: Primary audio source failed, switching to fallback:', audioInfo.fallback);
        audioEl.src = audioInfo.fallback;
        audioEl.load();
        audioEl.play().catch((err) => {
          console.error('Athar TAB: Fallback recitation audio also failed:', err);
          showToast('تعذر تشغيل التلاوة الصوتية للقارئ', 'error');
          this.stopAudio();
        });
      } else {
        showToast('تعذر تشغيل التلاوة الصوتية للقارئ', 'error');
        this.stopAudio();
      }
    };

    audioEl.src = audioInfo.primary;
    audioEl.load();

    try {
      await audioEl.play();
      this.isPlaying = true;
      this.repeatCurrent = 0;

      if (playerPanel) playerPanel.style.display = 'block';
      if (playIcon) playIcon.style.display = 'none';
      if (pauseIcon) pauseIcon.style.display = 'block';
      if (btnAudio) btnAudio.classList.add('active');

      this.setupAudioProgress(audioEl);
    } catch (e) {
      console.error('Audio play error:', e);
      if (audioInfo.fallback) {
        try {
          audioEl.src = audioInfo.fallback;
          audioEl.load();
          await audioEl.play();
          this.isPlaying = true;
          this.repeatCurrent = 0;
          if (playerPanel) playerPanel.style.display = 'block';
          if (playIcon) playIcon.style.display = 'none';
          if (pauseIcon) pauseIcon.style.display = 'block';
          if (btnAudio) btnAudio.classList.add('active');
          this.setupAudioProgress(audioEl);
          return;
        } catch (err2) {
          console.error('Fallback play error:', err2);
        }
      }
      showToast('تعذر تشغيل التلاوة الصوتية للقارئ', 'error');
      this.stopAudio();
    }
  }

  stopAudio() {
    const audioEl = document.getElementById('quran-audio');
    const playerPanel = document.getElementById('audio-player');
    const playIcon = document.getElementById('audio-icon-play');
    const pauseIcon = document.getElementById('audio-icon-pause');
    const btnAudio = document.getElementById('btn-audio');

    if (audioEl) {
      audioEl.pause();
      audioEl.currentTime = 0;
    }

    this.isPlaying = false;
    this.repeatCurrent = 0;

    if (playerPanel) playerPanel.style.display = 'none';
    if (playIcon) playIcon.style.display = 'block';
    if (pauseIcon) pauseIcon.style.display = 'none';
    if (btnAudio) btnAudio.classList.remove('active');
  }

  setupAudioProgress(audioEl) {
    const fill = document.getElementById('audio-progress-fill');
    const curTimeEl = document.getElementById('audio-current-time');
    const totalTimeEl = document.getElementById('audio-total-time');

    const formatSec = (sec) => {
      if (isNaN(sec)) return '0:00';
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${m}:${String(s).padStart(2, '0')}`;
    };

    audioEl.ontimeupdate = () => {
      if (audioEl.duration) {
        const pct = (audioEl.currentTime / audioEl.duration) * 100;
        if (fill) fill.style.width = `${pct}%`;
        if (curTimeEl) curTimeEl.textContent = formatSec(audioEl.currentTime);
        if (totalTimeEl) totalTimeEl.textContent = formatSec(audioEl.duration);
      }
    };

    audioEl.onended = async () => {
      if (this.repeatTarget === 'infinite') {
        audioEl.currentTime = 0;
        audioEl.play().catch(() => {});
        return;
      }

      const count = parseInt(this.repeatTarget, 10) || 1;
      this.repeatCurrent++;

      if (this.repeatCurrent < count) {
        audioEl.currentTime = 0;
        audioEl.play().catch(() => {});
        showToast(`تكرار التلاوة (${this.repeatCurrent + 1} من ${count})`, 'info', 1500);
        return;
      }

      // Check auto-play Surah (التلاوة المستمرة وإكمال السورة تلقائياً)
      if (this.autoPlaySurah && this.currentVerse) {
        const surah = this.currentVerse.surah;
        const currentAyah = this.currentVerse.numberInSurah;
        const maxAyahs = surah ? surah.numberOfAyahs : 1;

        if (surah && currentAyah < maxAyahs) {
          const nextAyah = currentAyah + 1;
          showToast(`التلاوة المستمرة: الآية ${toArabicNumerals(nextAyah)} من سورة ${surah.name}`, 'info', 2000);
          await this.loadSpecificAyah(surah.number, nextAyah, { autoPlay: true, keepPlaying: true });
          return;
        } else if (surah && currentAyah >= maxAyahs) {
          showToast(`تمت بحمد الله تلاوة سورة ${surah.name} كاملة 🌸`, 'success', 3500);
        }
      }

      this.stopAudio();
    };
  }

  // ─── 8 AZAN VOICES AUDIO PREVIEW ────────────────────────────────────────────

  toggleAzanPreview() {
    const azanAudio = document.getElementById('azan-audio');
    const testBtn = document.getElementById('btn-test-azan');
    const voiceSelect = document.getElementById('setting-azan-voice');

    if (this.isAzanPlaying) {
      if (azanAudio) {
        azanAudio.pause();
        azanAudio.currentTime = 0;
      }
      this.isAzanPlaying = false;
      if (testBtn) {
        testBtn.classList.remove('btn-test-playing');
        testBtn.innerHTML = `
          <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M8 5v14l11-7z"/></svg>
          تجربة صوت الأذان
        `;
      }
      showToast('تم إيقاف الأذان', 'info');
      return;
    }

    const voice = voiceSelect ? voiceSelect.value : 'makkah';
    const voiceUrl = AZAN_AUDIO_URLS[voice] || AZAN_AUDIO_URLS.makkah;

    if (!azanAudio) return;

    this.isAzanPlaying = true;
    if (testBtn) {
      testBtn.classList.add('btn-test-playing');
      testBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
        إيقاف صوت الأذان
      `;
    }

    showToast('جارٍ تشغيل صوت الأذان...', 'info');

    azanAudio.onerror = () => {
      console.warn('Athar TAB: Azan audio URL failed, playing backup harmonic chimes');
      this.playSpiritualChimeSequence();
    };

    azanAudio.src = voiceUrl;
    azanAudio.load();

    azanAudio.play().catch(() => {
      this.playSpiritualChimeSequence();
    });

    azanAudio.onended = () => {
      this.isAzanPlaying = false;
      if (testBtn) {
        testBtn.classList.remove('btn-test-playing');
        testBtn.innerHTML = `
          <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M8 5v14l11-7z"/></svg>
          تجربة صوت الأذان
        `;
      }
    };
  }

  playSpiritualChimeSequence() {
    try {
      if (!this.audioCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }

      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((freq, idx) => {
        setTimeout(() => {
          if (!this.audioCtx) return;
          const osc = this.audioCtx.createOscillator();
          const gain = this.audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);
          gain.gain.setValueAtTime(0.08, this.audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 1.2);
          osc.connect(gain);
          gain.connect(this.audioCtx.destination);
          osc.start();
          osc.stop(this.audioCtx.currentTime + 1.2);
        }, idx * 450);
      });
    } catch {}
  }

  // ─── QUICK LINKS SHORTCUTS SYSTEM ───────────────────────────────────────────

  async loadQuickLinks() {
    const container = document.getElementById('quick-links-container');
    if (!container) return;

    let links = [];
    try {
      const data = await chrome.storage.local.get(['athar_quick_links']);
      links = data.athar_quick_links || DEFAULT_QUICK_LINKS;
    } catch {
      links = DEFAULT_QUICK_LINKS;
    }

    container.innerHTML = '';

    links.forEach((link) => {
      const tile = document.createElement('a');
      tile.className = 'quick-link-tile';
      tile.href = link.url;
      tile.target = '_blank';
      tile.rel = 'noreferrer';

      let domain = '';
      try {
        domain = new URL(link.url).hostname;
      } catch {
        domain = link.url;
      }

      const faviconUrl = `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
      const firstLetter = (link.title || domain).charAt(0).toUpperCase();

      tile.innerHTML = `
        <img class="quick-link-icon-img" src="${faviconUrl}" alt="${link.title}" onerror="this.style.display='none'; this.nextElementSibling.style.display='inline-flex';">
        <span class="quick-link-icon-fallback" style="display:none;">${firstLetter}</span>
        <span class="quick-link-title">${link.title}</span>
        <button class="quick-link-delete" title="حذف الرابط">&times;</button>
      `;

      // Delete shortcut
      const delBtn = tile.querySelector('.quick-link-delete');
      delBtn.onclick = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        await this.removeQuickLink(link.id || link.url);
      };

      container.appendChild(tile);
    });

    // Add "+" button
    const addBtn = document.createElement('button');
    addBtn.className = 'btn-add-quick-link';
    addBtn.id = 'btn-open-add-quick-link';
    addBtn.title = 'إضافة رابط سريع جديد';
    addBtn.innerHTML = '+';
    addBtn.onclick = () => {
      document.getElementById('quick-link-modal').style.display = 'flex';
      document.getElementById('quick-link-title')?.focus();
    };
    container.appendChild(addBtn);
  }

  async addQuickLink(title, url) {
    let cleanUrl = url.trim();
    if (!/^https?:\/\//i.test(cleanUrl)) {
      cleanUrl = 'https://' + cleanUrl;
    }

    try {
      const data = await chrome.storage.local.get(['athar_quick_links']);
      const links = data.athar_quick_links || [...DEFAULT_QUICK_LINKS];
      links.push({
        id: String(Date.now()),
        title: title.trim() || 'رابط جديد',
        url: cleanUrl
      });
      await chrome.storage.local.set({ athar_quick_links: links });
      await this.loadQuickLinks();
      showToast('تمت إضافة الرابط السريع بنجاح', 'success');
    } catch (err) {
      console.error('Error saving quick link:', err);
    }
  }

  async removeQuickLink(id) {
    try {
      const data = await chrome.storage.local.get(['athar_quick_links']);
      let links = data.athar_quick_links || [...DEFAULT_QUICK_LINKS];
      links = links.filter((l) => l.id !== id && l.url !== id);
      await chrome.storage.local.set({ athar_quick_links: links });
      await this.loadQuickLinks();
      showToast('تم حذف الرابط السريع', 'info');
    } catch (err) {
      console.error('Error removing quick link:', err);
    }
  }

  // ─── BOOKMARKS ──────────────────────────────────────────────────────────────

  async toggleCurrentBookmark() {
    if (!this.currentVerse) return;

    try {
      const added = await QuranModule.toggleBookmark(this.currentVerse);
      const btnBookmark = document.getElementById('btn-bookmark');

      if (added) {
        if (btnBookmark) btnBookmark.classList.add('bookmarked', 'active');
        showToast('تمت إضافة الآية إلى المحفوظات', 'success');
      } else {
        if (btnBookmark) btnBookmark.classList.remove('bookmarked', 'active');
        showToast('تمت إزالة الآية من المحفوظات', 'info');
      }

      this.loadBookmarks();
    } catch (e) {
      console.error('Error toggling bookmark:', e);
    }
  }

  async loadBookmarks() {
    const listEl = document.getElementById('bookmarks-list');
    const emptyEl = document.getElementById('bookmarks-empty');
    if (!listEl) return;

    const bookmarks = await QuranModule.getBookmarks();

    if (!bookmarks || bookmarks.length === 0) {
      if (emptyEl) emptyEl.style.display = 'flex';
      listEl.innerHTML = '';
      return;
    }

    if (emptyEl) emptyEl.style.display = 'none';
    listEl.innerHTML = '';

    bookmarks.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'bookmark-item';

      const surahName = item.surah ? (item.surah.name || item.surah.englishName) : '';
      const ayahNum = item.numberInSurah || item.number;

      card.innerHTML = `
        <div class="bookmark-verse">${item.text}</div>
        <div class="bookmark-meta">
          <span class="bookmark-reference">${surahName} • الآية ${toArabicNumerals(ayahNum)}</span>
          <div class="bookmark-actions">
            <button class="btn-bookmark-action btn-copy-bkmk" title="نسخ">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
            </button>
            <button class="btn-bookmark-action btn-delete-bkmk" title="حذف">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        </div>
      `;

      card.querySelector('.btn-copy-bkmk').onclick = () => {
        navigator.clipboard.writeText(`${item.text}\n[${surahName}: ${ayahNum}]`);
        showToast('تم نسخ الآية', 'success');
      };

      card.querySelector('.btn-delete-bkmk').onclick = async () => {
        await QuranModule.toggleBookmark(item);
        this.loadBookmarks();
        if (this.currentVerse && this.currentVerse.number === item.number) {
          this.updateBookmarkButtonState(this.currentVerse);
        }
        showToast('تم حذف الآية من المحفوظات', 'info');
      };

      listEl.appendChild(card);
    });
  }

  shareVerse() {
    if (!this.currentVerse) return;

    const surahName = this.currentVerse.surah ? (this.currentVerse.surah.name || '') : '';
    const num = this.currentVerse.numberInSurah || this.currentVerse.number;
    const text = `﴿ ${this.currentVerse.text} ﴾\n[${surahName}: ${num}]\n\n- أثر تاب | Athar TAB`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        showToast('تم نسخ الآية لمشاركتها', 'success');
      }).catch(() => {
        showToast('تعذر النسخ إلى الحافظة', 'error');
      });
    }
  }

  // ─── AZKAR MODULE, CUSTOM PRAYERS & TASBEEH BEADS ───────────────────────────

  async initAzkarSection() {
    const tabs = document.querySelectorAll('.azkar-tab');
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        tabs.forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');

        const cat = tab.getAttribute('data-tab');
        const lists = document.querySelectorAll('.azkar-list');
        lists.forEach((list) => {
          if (list.getAttribute('data-content') === cat) {
            list.classList.add('active');
          } else {
            list.classList.remove('active');
          }
        });
      });
    });

    this.setupAzkarCounters();
    this.updateAzkarProgress();
  }

  playClickSound() {
    try {
      if (!this.audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) this.audioCtx = new AudioContextClass();
      }
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
      if (this.audioCtx) {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(640, this.audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(320, this.audioCtx.currentTime + 0.04);
        gain.gain.setValueAtTime(0.06, this.audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 0.04);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start();
        osc.stop(this.audioCtx.currentTime + 0.04);
      }
    } catch {}
  }

  setupAzkarCounters() {
    const btns = document.querySelectorAll('.azkar-counter-btn:not(.bound)');
    btns.forEach((btn) => {
      btn.classList.add('bound');
      const initialCount = parseInt(btn.getAttribute('data-count'), 10) || 1;
      let remaining = initialCount;
      const numSpan = btn.querySelector('.azkar-counter-num') || btn;

      btn.addEventListener('click', () => {
        if (remaining > 0) {
          remaining--;
          numSpan.textContent = remaining;
          this.playClickSound();

          if (remaining === 0) {
            btn.classList.add('done');
            btn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>';
            const item = btn.closest('.azkar-item') || btn.closest('.custom-zikr-card');
            if (item) item.classList.add('completed');
          }

          this.updateAzkarProgress();
        }
      });
    });
  }

  async renderCustomAzkar() {
    const emptyEl = document.getElementById('custom-azkar-empty');
    const itemsContainer = document.getElementById('custom-azkar-items');
    if (!itemsContainer) return;

    const customAzkar = await AzkarModule.getCustomAzkar();

    if (!customAzkar || customAzkar.length === 0) {
      if (emptyEl) emptyEl.style.display = 'flex';
      itemsContainer.innerHTML = '';
      this.updateAzkarProgress();
      return;
    }

    if (emptyEl) emptyEl.style.display = 'none';
    itemsContainer.innerHTML = '';

    customAzkar.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'custom-zikr-card';
      card.innerHTML = `
        <div class="custom-zikr-text">${item.text}</div>
        <div class="custom-zikr-meta">
          <button class="azkar-counter-btn" data-count="${item.count || 1}">
            <span class="azkar-counter-num">${item.count || 1}</span>
          </button>
          <div class="custom-zikr-actions">
            <span class="azkar-repeat">${toArabicNumerals(item.count || 1)} مرات</span>
            <button class="custom-zikr-delete" title="حذف هذا الدعاء">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        </div>
      `;

      card.querySelector('.custom-zikr-delete').onclick = async () => {
        await AzkarModule.removeCustomZikr(item.id);
        await this.renderCustomAzkar();
        showToast('تم حذف الدعاء المخصص', 'info');
      };

      itemsContainer.appendChild(card);
    });

    this.setupAzkarCounters();
    this.updateAzkarProgress();
  }

  updateAzkarProgress() {
    const totalItems = document.querySelectorAll('.azkar-counter-btn').length;
    const completedItems = document.querySelectorAll('.azkar-counter-btn.done').length;

    const countEl = document.getElementById('azkar-progress-count');
    const fillEl = document.getElementById('azkar-progress-fill');

    if (countEl) {
      countEl.textContent = `${toArabicNumerals(completedItems)} / ${toArabicNumerals(totalItems)}`;
    }

    if (fillEl && totalItems > 0) {
      const pct = Math.round((completedItems / totalItems) * 100);
      fillEl.style.width = `${pct}%`;
    }
  }

  // ─── PANELS & OVERLAY ───────────────────────────────────────────────────────

  openPanel(panelId) {
    this.closeAllPanels();

    const panel = document.getElementById(panelId);
    const overlay = document.getElementById('panel-overlay');

    if (panel) {
      panel.classList.add('active');
      this.activePanel = panel;
    }
    if (overlay) {
      overlay.classList.add('active');
    }
  }

  closeAllPanels() {
    const panels = document.querySelectorAll('.side-panel');
    panels.forEach((p) => p.classList.remove('active'));

    const overlay = document.getElementById('panel-overlay');
    if (overlay) overlay.classList.remove('active');

    this.activePanel = null;
  }

  // ─── FEATURE VISIBILITY & LOCALIZATION ──────────────────────────────────────

  applyFeatureVisibilities() {
    const showClock = SettingsModule.getSetting('showClock') !== false;
    const clockSection = document.querySelector('.clock-section');
    if (clockSection) clockSection.style.display = showClock ? 'flex' : 'none';

    const showCountdown = SettingsModule.getSetting('showCountdown') !== false;
    const countdownSec = document.querySelector('.prayer-countdown');
    if (countdownSec) countdownSec.style.display = showCountdown ? 'flex' : 'none';

    const showPrayerBar = SettingsModule.getSetting('showPrayerBar') !== false;
    const prayerBar = document.querySelector('.prayer-times-bar');
    if (prayerBar) prayerBar.style.display = showPrayerBar ? 'flex' : 'none';

    const showBismillah = SettingsModule.getSetting('showBismillah') !== false;
    const bismillahEl = document.getElementById('quran-bismillah');
    if (bismillahEl) bismillahEl.style.display = showBismillah ? 'block' : 'none';

    const showQuickLinks = SettingsModule.getSetting('showQuickLinks') !== false;
    const quickSection = document.getElementById('quick-links-section');
    if (quickSection) quickSection.style.display = showQuickLinks ? 'flex' : 'none';
  }

  applyUILanguage(lang = 'ar') {
    const trans = UI_TRANSLATIONS[lang] || UI_TRANSLATIONS.ar;
    const html = document.documentElement;

    html.setAttribute('lang', lang);
    html.setAttribute('dir', trans.dir);

    const brandName = document.querySelector('.brand-name');
    if (brandName) brandName.textContent = trans.appName;

    const unitLabels = document.querySelectorAll('.countdown-unit-label');
    if (unitLabels.length >= 3) {
      unitLabels[0].textContent = trans.hour;
      unitLabels[1].textContent = trans.min;
      unitLabels[2].textContent = trans.sec;
    }

    const bookmarksEmpty = document.querySelector('.bookmarks-empty-text');
    if (bookmarksEmpty) bookmarksEmpty.textContent = trans.emptyBookmarks;

    const uiLangSelect = document.getElementById('setting-ui-lang');
    if (uiLangSelect && uiLangSelect.value !== lang) {
      uiLangSelect.value = lang;
    }
  }

  // ─── MODALS & INPUT EVENT BINDINGS ──────────────────────────────────────────

  bindModalEvents() {
    // Custom Zikr Modal open/close
    const customModal = document.getElementById('custom-zikr-modal');
    const openCustomBtn = document.getElementById('btn-add-custom-zikr');
    const openCustomEmptyBtn = document.getElementById('btn-open-custom-modal-empty');
    const closeCustomBtn = document.getElementById('btn-close-custom-modal');
    const saveCustomBtn = document.getElementById('btn-save-custom-zikr');

    const openCustomModal = () => {
      if (customModal) {
        customModal.style.display = 'flex';
        document.getElementById('custom-zikr-input-text')?.focus();
      }
    };

    const closeCustomModal = () => {
      if (customModal) customModal.style.display = 'none';
    };

    openCustomBtn?.addEventListener('click', openCustomModal);
    openCustomEmptyBtn?.addEventListener('click', openCustomModal);
    closeCustomBtn?.addEventListener('click', closeCustomModal);
    customModal?.addEventListener('click', (e) => {
      if (e.target === customModal) closeCustomModal();
    });

    saveCustomBtn?.addEventListener('click', async () => {
      const textInput = document.getElementById('custom-zikr-input-text');
      const countInput = document.getElementById('custom-zikr-input-count');

      const text = textInput ? textInput.value.trim() : '';
      const count = countInput ? (parseInt(countInput.value, 10) || 1) : 1;

      if (!text) {
        showToast('يرجى كتابة نص الدعاء أو الذكر أولاً', 'error');
        return;
      }

      await AzkarModule.addCustomZikr(text, count);
      if (textInput) textInput.value = '';
      closeCustomModal();
      await this.renderCustomAzkar();
      showToast('تمت إضافة الدعاء إلى قائمتك بنجاح', 'success');
    });

    // Quick Link Modal open/close
    const quickModal = document.getElementById('quick-link-modal');
    const closeQuickBtn = document.getElementById('btn-close-quick-link');
    const saveQuickBtn = document.getElementById('btn-save-quick-link');

    const closeQuickModal = () => {
      if (quickModal) quickModal.style.display = 'none';
    };

    closeQuickBtn?.addEventListener('click', closeQuickModal);
    quickModal?.addEventListener('click', (e) => {
      if (e.target === quickModal) closeQuickModal();
    });

    saveQuickBtn?.addEventListener('click', async () => {
      const titleInput = document.getElementById('quick-link-title');
      const urlInput = document.getElementById('quick-link-url');

      const title = titleInput ? titleInput.value.trim() : '';
      const url = urlInput ? urlInput.value.trim() : '';

      if (!url) {
        showToast('يرجى إدخال عنوان الرابط (URL)', 'error');
        return;
      }

      await this.addQuickLink(title || url, url);
      if (titleInput) titleInput.value = '';
      if (urlInput) urlInput.value = '';
      closeQuickModal();
    });

    // What's New Modal open/close
    const whatsNewModal = document.getElementById('whats-new-modal');
    const openWhatsNewSettings = document.getElementById('btn-whats-new');
    const openWhatsNewTop = document.getElementById('btn-whats-new-top');
    const openWhatsNewBrand = document.getElementById('top-brand');
    const closeWhatsNewBtn = document.getElementById('btn-close-whats-new');

    const openWhatsNew = () => {
      if (whatsNewModal) whatsNewModal.style.display = 'flex';
    };

    const closeWhatsNew = () => {
      if (whatsNewModal) whatsNewModal.style.display = 'none';
    };

    openWhatsNewSettings?.addEventListener('click', openWhatsNew);
    openWhatsNewTop?.addEventListener('click', openWhatsNew);
    openWhatsNewBrand?.addEventListener('click', openWhatsNew);
    closeWhatsNewBtn?.addEventListener('click', closeWhatsNew);
    whatsNewModal?.addEventListener('click', (e) => {
      if (e.target === whatsNewModal) closeWhatsNew();
    });
  }

  // ─── GENERAL UI EVENT BINDINGS ──────────────────────────────────────────────

  bindEvents() {
    // Theme Mode Toggle (Sun/Moon button)
    document.getElementById('btn-theme-mode')?.addEventListener('click', () => this.toggleThemeMode());

    // Refresh Pixabay Background
    document.getElementById('btn-refresh-bg')?.addEventListener('click', () => this.refreshPixabayBackground());
    document.getElementById('btn-refresh-bg-settings')?.addEventListener('click', () => this.refreshPixabayBackground());

    // Panel triggers
    document.getElementById('btn-azkar')?.addEventListener('click', () => this.openPanel('azkar-panel'));
    document.getElementById('btn-bookmarks')?.addEventListener('click', () => this.openPanel('bookmarks-panel'));
    document.getElementById('btn-settings')?.addEventListener('click', () => this.openPanel('settings-panel'));
    document.getElementById('btn-settings-bottom')?.addEventListener('click', () => this.openPanel('settings-panel'));

    // Panel close buttons
    document.getElementById('azkar-close')?.addEventListener('click', () => this.closeAllPanels());
    document.getElementById('bookmarks-close')?.addEventListener('click', () => this.closeAllPanels());
    document.getElementById('settings-close')?.addEventListener('click', () => this.closeAllPanels());
    document.getElementById('panel-overlay')?.addEventListener('click', () => this.closeAllPanels());

    // Quran Action buttons
    document.getElementById('btn-audio')?.addEventListener('click', () => this.toggleAudio());
    document.getElementById('btn-select-surah')?.addEventListener('click', () => this.openSurahPicker());
    document.getElementById('quran-reference')?.addEventListener('click', () => this.openSurahPicker());
    document.getElementById('audio-autoplay-btn')?.addEventListener('click', () => this.toggleAutoPlaySurah());
    document.getElementById('audio-repeat-btn')?.addEventListener('click', () => this.cycleRepeatMode());
    document.getElementById('btn-tafseer')?.addEventListener('click', () => this.toggleTafseer());
    document.getElementById('btn-tafseer-close')?.addEventListener('click', () => {
      const drawer = document.getElementById('quran-tafseer-card');
      if (drawer) drawer.style.display = 'none';
      document.getElementById('btn-tafseer')?.classList.remove('active');
    });
    document.getElementById('btn-bookmark')?.addEventListener('click', () => this.toggleCurrentBookmark());
    document.getElementById('btn-share')?.addEventListener('click', () => this.shareVerse());
    document.getElementById('btn-next-verse')?.addEventListener('click', () => this.fetchNextVerse());

    // Audio Player buttons
    document.getElementById('audio-play-pause')?.addEventListener('click', () => {
      const audioEl = document.getElementById('quran-audio');
      if (audioEl.paused) {
        audioEl.play();
        this.isPlaying = true;
        document.getElementById('audio-icon-play').style.display = 'none';
        document.getElementById('audio-icon-pause').style.display = 'block';
      } else {
        audioEl.pause();
        this.isPlaying = false;
        document.getElementById('audio-icon-play').style.display = 'block';
        document.getElementById('audio-icon-pause').style.display = 'none';
      }
    });

    document.getElementById('audio-close')?.addEventListener('click', () => this.stopAudio());

    // Progress bar seeking
    document.getElementById('audio-progress-bar')?.addEventListener('click', (e) => {
      const bar = e.currentTarget;
      const audioEl = document.getElementById('quran-audio');
      if (audioEl && audioEl.duration) {
        const rect = bar.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const pct = clickX / rect.width;
        audioEl.currentTime = pct * audioEl.duration;
      }
    });

    // Azan Voice Test button
    document.getElementById('btn-test-azan')?.addEventListener('click', () => this.toggleAzanPreview());

    // Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;

      if (e.key === 'Escape') {
        this.closeAllPanels();
        const customModal = document.getElementById('custom-zikr-modal');
        const whatsNew = document.getElementById('whats-new-modal');
        const quickModal = document.getElementById('quick-link-modal');
        const surahModal = document.getElementById('surah-picker-modal');
        if (surahModal) surahModal.style.display = 'none';
        if (customModal) customModal.style.display = 'none';
        if (whatsNew) whatsNew.style.display = 'none';
        if (quickModal) quickModal.style.display = 'none';
        this.stopAudio();
      } else if (e.code === 'Space') {
        e.preventDefault();
        this.toggleAudio();
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        this.fetchNextVerse();
      }
    });
  }

  // ─── SETTINGS UI BINDINGS ───────────────────────────────────────────────────

  bindSettingsEvents() {
    // Theme Mode Toggle in Settings
    const toggleDarkBtn = document.getElementById('toggle-dark-mode');
    const toggleLightBtn = document.getElementById('toggle-light-mode');

    toggleDarkBtn?.addEventListener('click', () => this.applyThemeMode('dark'));
    toggleLightBtn?.addEventListener('click', () => this.applyThemeMode('light'));

    // Background Source Selector (Pixabay Nature / Islamic / Luxury Gradients)
    const bgSourceSelect = document.getElementById('setting-bg-source');
    if (bgSourceSelect) {
      bgSourceSelect.value = SettingsModule.getSetting('bgSource') || 'pixabay_nature';
      bgSourceSelect.addEventListener('change', async (e) => {
        const val = e.target.value;
        await SettingsModule.setSetting('bgSource', val);
        await this.applyBackground();
        showToast('تم حفظ مصدر الخلفية', 'success');
      });
    }

    // UI Language Selector (4 Languages: Arabic, English, French, Turkish)
    const uiLangSelect = document.getElementById('setting-ui-lang');
    if (uiLangSelect) {
      uiLangSelect.value = SettingsModule.getSetting('uiLanguage') || 'ar';
      uiLangSelect.addEventListener('change', async (e) => {
        const lang = e.target.value;
        await SettingsModule.setSetting('uiLanguage', lang);
        this.applyUILanguage(lang);
        this.startClock();
        this.updatePrayerTimesDisplay();
        showToast('تم تغيير لغة الواجهة', 'success');
      });
    }

    // Quran Translation Edition (+40 Languages)
    const langSelect = document.getElementById('setting-language');
    if (langSelect) {
      langSelect.value = SettingsModule.getSetting('translation') || 'eng-abdelhaleem';
      langSelect.addEventListener('change', async (e) => {
        const edition = e.target.value;
        await SettingsModule.setSetting('translation', edition);
        if (edition === 'ar') {
          await SettingsModule.setSetting('language', 'ar');
          QuranModule.setTranslation(null);
        } else {
          await SettingsModule.setSetting('language', 'translated');
          QuranModule.setTranslation(edition);
        }
        await this.loadQuranVerse();
        showToast('تم حفظ ترجمة القرآن المختارة', 'success');
      });
    }

    // Reciter Selector (18 Famous Reciters)
    const reciterSelect = document.getElementById('setting-reciter');
    if (reciterSelect) {
      const reciterId = SettingsModule.getSetting('reciter') || 'ar.alafasy';
      reciterSelect.value = reciterId;
      reciterSelect.addEventListener('change', async (e) => {
        const mappedId = e.target.value;
        await SettingsModule.setSetting('reciter', mappedId);
        QuranModule.setReciter(mappedId);
        showToast('تم تغيير القارئ بنجاح', 'success');
      });
    }

    // Memorization Audio Repeat Selector
    const repeatSelect = document.getElementById('setting-audio-repeat');
    if (repeatSelect) {
      repeatSelect.value = SettingsModule.getSetting('audioRepeat') || '1';
      repeatSelect.addEventListener('change', (e) => {
        this.setRepeatTarget(e.target.value, true);
      });
    }

    // Azan Voice Selector
    const azanVoiceSelect = document.getElementById('setting-azan-voice');
    if (azanVoiceSelect) {
      azanVoiceSelect.value = SettingsModule.getSetting('azanVoice') || 'makkah';
      azanVoiceSelect.addEventListener('change', async (e) => {
        await SettingsModule.setSetting('azanVoice', e.target.value);
        showToast('تم اختيار صوت الأذان', 'success');
      });
    }

    // Calculation Method (12 Methods)
    const calcSelect = document.getElementById('setting-calc-method');
    if (calcSelect) {
      calcSelect.value = SettingsModule.getSetting('calcMethod') || 4;
      calcSelect.addEventListener('change', async (e) => {
        const methodId = parseInt(e.target.value, 10) || 4;
        await SettingsModule.setSetting('calcMethod', methodId);
        PrayerModule.setCalculationMethod(methodId);
        const data = await PrayerModule.initPrayer();
        this.prayerTimings = data.prayerTimes;
        this.updatePrayerTimesDisplay();
        showToast('تم تحديث طريقة حساب المواقيت', 'success');
      });
    }

    // Asr Madhab (Shafi/Hanbali/Maliki vs Hanafi)
    const madhabSelect = document.getElementById('setting-madhab');
    if (madhabSelect) {
      madhabSelect.value = SettingsModule.getSetting('madhab') || 'shafi';
      madhabSelect.addEventListener('change', async (e) => {
        const madhab = e.target.value;
        await SettingsModule.setSetting('madhab', madhab);
        PrayerModule.setMadhab(madhab);
        const data = await PrayerModule.initPrayer();
        this.prayerTimings = data.prayerTimes;
        this.updatePrayerTimesDisplay();
        showToast('تم تحديث مذهب صلاة العصر', 'success');
      });
    }

    // Time Format 12h / 24h
    const btn12 = document.getElementById('toggle-12h');
    const btn24 = document.getElementById('toggle-24h');
    const curFormat = SettingsModule.getSetting('timeFormat') || '12';

    if (curFormat === '24') {
      btn24?.classList.add('active');
      btn12?.classList.remove('active');
    } else {
      btn12?.classList.add('active');
      btn24?.classList.remove('active');
    }

    btn12?.addEventListener('click', async () => {
      btn12.classList.add('active');
      btn24.classList.remove('active');
      await SettingsModule.setSetting('timeFormat', '12');
      this.updatePrayerTimesDisplay();
    });

    btn24?.addEventListener('click', async () => {
      btn24.classList.add('active');
      btn12.classList.remove('active');
      await SettingsModule.setSetting('timeFormat', '24');
      this.updatePrayerTimesDisplay();
    });

    // Show Clock toggle
    const toggleClock = document.getElementById('setting-show-clock');
    if (toggleClock) {
      toggleClock.checked = SettingsModule.getSetting('showClock') !== false;
      toggleClock.addEventListener('change', async (e) => {
        await SettingsModule.setSetting('showClock', e.target.checked);
        const clock = document.querySelector('.clock-section');
        if (clock) clock.style.display = e.target.checked ? 'flex' : 'none';
      });
    }

    // Show Seconds toggle
    const toggleSeconds = document.getElementById('setting-show-seconds');
    if (toggleSeconds) {
      toggleSeconds.checked = SettingsModule.getSetting('showSeconds') !== false;
      toggleSeconds.addEventListener('change', async (e) => {
        await SettingsModule.setSetting('showSeconds', e.target.checked);
        const sec = document.getElementById('clock-seconds');
        if (sec) sec.style.display = e.target.checked ? 'block' : 'none';
      });
    }

    // Show Countdown toggle
    const toggleCountdown = document.getElementById('setting-show-countdown');
    if (toggleCountdown) {
      toggleCountdown.checked = SettingsModule.getSetting('showCountdown') !== false;
      toggleCountdown.addEventListener('change', async (e) => {
        await SettingsModule.setSetting('showCountdown', e.target.checked);
        const cd = document.querySelector('.prayer-countdown');
        if (cd) cd.style.display = e.target.checked ? 'flex' : 'none';
      });
    }

    // Show Prayer Bar toggle
    const togglePrayerBar = document.getElementById('setting-show-prayer-bar');
    if (togglePrayerBar) {
      togglePrayerBar.checked = SettingsModule.getSetting('showPrayerBar') !== false;
      togglePrayerBar.addEventListener('change', async (e) => {
        await SettingsModule.setSetting('showPrayerBar', e.target.checked);
        const bar = document.querySelector('.prayer-times-bar');
        if (bar) bar.style.display = e.target.checked ? 'flex' : 'none';
      });
    }

    // Show Bismillah toggle
    const toggleBismillah = document.getElementById('setting-show-bismillah');
    if (toggleBismillah) {
      toggleBismillah.checked = SettingsModule.getSetting('showBismillah') !== false;
      toggleBismillah.addEventListener('change', async (e) => {
        await SettingsModule.setSetting('showBismillah', e.target.checked);
        const bismEl = document.getElementById('quran-bismillah');
        if (bismEl) bismEl.style.display = e.target.checked ? 'block' : 'none';
      });
    }

    // Show Quick Links toggle
    const toggleQuickLinks = document.getElementById('setting-show-quick-links');
    if (toggleQuickLinks) {
      toggleQuickLinks.checked = SettingsModule.getSetting('showQuickLinks') !== false;
      toggleQuickLinks.addEventListener('change', async (e) => {
        await SettingsModule.setSetting('showQuickLinks', e.target.checked);
        const quick = document.getElementById('quick-links-section');
        if (quick) quick.style.display = e.target.checked ? 'flex' : 'none';
      });
    }

    // Auto Verse per new tab toggle
    const toggleAutoVerse = document.getElementById('setting-auto-verse');
    if (toggleAutoVerse) {
      toggleAutoVerse.checked = SettingsModule.getSetting('autoVerse') !== false;
      toggleAutoVerse.addEventListener('change', async (e) => {
        await SettingsModule.setSetting('autoVerse', e.target.checked);
      });
    }

    // Background Luxury Themes selector
    const presets = document.querySelectorAll('.bg-preset');
    const savedPreset = SettingsModule.getSetting('bgPreset') || 'royal_gold';
    presets.forEach((preset) => {
      const bgKey = preset.getAttribute('data-bg');
      if (bgKey === savedPreset) {
        preset.classList.add('active');
      } else {
        preset.classList.remove('active');
      }

      preset.addEventListener('click', async () => {
        presets.forEach((p) => p.classList.remove('active'));
        preset.classList.add('active');

        const key = preset.getAttribute('data-bg');
        await SettingsModule.setSetting('bgPreset', key);
        await SettingsModule.setSetting('bgSource', 'gradient');
        if (bgSourceSelect) bgSourceSelect.value = 'gradient';
        await this.applyBackground();
      });
    });

    // Geolocation detection button
    const detectBtn = document.getElementById('btn-detect-location');
    const locText = document.getElementById('current-location');
    if (detectBtn) {
      detectBtn.addEventListener('click', () => {
        if (!navigator.geolocation) {
          showToast('تحديد الموقع الجغرافي غير مدعوم في هذا المتصفح', 'error');
          return;
        }

        locText.textContent = 'جارٍ التحديد...';

        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            const { latitude, longitude } = pos.coords;
            await SettingsModule.updateSettings({
              latitude,
              longitude,
              locationName: 'تم التحديد بنجاح'
            });

            locText.textContent = 'تم تحديد موقعك بدقة';
            const data = await PrayerModule.initPrayer();
            this.prayerTimings = data.prayerTimes;
            this.updatePrayerTimesDisplay();
            showToast('تم تحديث مواقيت الصلاة لموقعك', 'success');
          },
          (err) => {
            console.error('Geo error:', err);
            locText.textContent = 'مكة المكرمة (افتراضي)';
            showToast('تعذر الوصول للموقع، تم استخدام موقع مكة المكرمة', 'info');
          },
          { timeout: 10000, enableHighAccuracy: true }
        );
      });
    }

    // Notifications toggle
    const toggleNotif = document.getElementById('setting-prayer-notification');
    if (toggleNotif) {
      toggleNotif.checked = SettingsModule.getSetting('prayerNotification') !== false;
      toggleNotif.addEventListener('change', async (e) => {
        await SettingsModule.setSetting('prayerNotification', e.target.checked);
        if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
          chrome.runtime.sendMessage({ action: 'refreshPrayerAlarms' });
        }
        showToast(e.target.checked ? 'تم تفعيل إشعارات الصلاة' : 'تم تعطيل إشعارات الصلاة', 'info');
      });
    }
  }
}

// Instantiate and start app on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  const app = new AtharApp();
  app.init();
});
