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
import WeatherModule from './weather.js';
import { SUPPORT_CONFIG } from './config.js';

const SOON_THRESHOLD_SEC = 15 * 60;
const URGENT_THRESHOLD_SEC = 5 * 60;
const QUICK_LINKS_LIMIT = 8;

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
    hijriSuffix: 'هـ',
    fajr: 'الفجر',
    sunrise: 'الشروق',
    dhuhr: 'الظهر',
    asr: 'العصر',
    maghrib: 'المغرب',
    isha: 'العشاء',
    hour: 'ساعة',
    min: 'دقيقة',
    sec: 'ثانية',
    toggleTheme: 'الوضع الليلي / النهاري',
    refreshBg: 'تغيير صورة الخلفية',
    whatsNew: 'ما الجديد',
    settings: 'الإعدادات',
    weatherTooltipFeels: 'المحسوسة:',
    weatherTooltipHum: 'الرطوبة:',
    weatherTooltipWind: 'الرياح:',
    listen: 'استماع',
    surahs: 'السور',
    autoplay: 'تلقائي',
    repeat: 'تكرار',
    tafseer: 'التفسير',
    bookmark: 'حفظ',
    share: 'مشاركة',
    tafseerTitle: 'التفسير الميسر',
    shareThawab: 'شارك الثواب',
    support: 'ادعمني',
    azkar: 'الأذكار',
    bookmarks: 'المحفوظات',
    azkarTitle: 'الأذكار والأدعية',
    morningTab: 'أذكار الصباح',
    eveningTab: 'أذكار المساء',
    quranicTab: 'أدعية قرآنية',
    customTab: 'أدعيتي الخاصة',
    addDuaBtn: 'إضافة',
    addFirstDua: '+ أضف دعاءك الأول',
    bookmarksTitle: 'المحفوظات',
    bookmarksEmptyTitle: 'لا توجد آيات محفوظة',
    bookmarksEmptyDesc: 'اضغط على زر الحفظ في أي آية لإضافتها هنا',
    settingsTitle: 'الإعدادات',
    groupLang: 'اللغات والترجمة',
    groupGeneral: 'عام (General)',
    groupThemes: 'المظهر والخلفيات (Themes)',
    groupAudio: 'الصوت والتلاوة',
    groupPrayer: 'مواقيت الصلاة والأذان',
    groupAbout: 'عن أثر تاب',
    labelUiLang: 'لغة الواجهة (UI Language)',
    labelTranslation: 'ترجمة معاني القرآن (+40 لغة)',
    labelThemeMode: 'نمط الإضاءة (Theme Mode)',
    labelBgSource: 'نوع ومصدر الخلفية',
    labelBgBlur: 'تغبيش الخلفية (Background Blur)',
    labelBgPreset: 'الثيمات الملكية (عند اختيار التدرجات)',
    btnRefreshBgSettings: 'تغيير الخلفية الآن',
    labelReciter: 'القارئ الصوتي (تلاوات عالية الجودة)',
    labelAzanVoice: 'صوت الأذان للتنبيهات',
    labelCalcMethod: 'طريقة حساب مواقيت الصلاة',
    labelMadhab: 'المذهب الفقهي (حساب صلاة العصر)',
    labelSoonAlert: 'تنبيه قبل الأذان بـ ١٥ دقيقة',
    labelPrayerAlert: 'تنبيه وقت الأذان (إشعار)',
    labelAzanSound: 'تشغيل صوت الأذان عند دخول الوقت',
    labelTimeFormat: 'تنسيق عرض الوقت',
    labelShowClock: 'إظهار الساعة',
    labelShowSeconds: 'إظهار الثواني',
    labelShowCountdown: 'إظهار عداد الصلاة القادمة',
    labelShowPrayerBar: 'إظهار شريط مواقيت الصلاة',
    labelShowBismillah: 'إظهار البسملة في الآيات',
    labelShowWeather: 'إظهار حالة الطقس (Weather)',
    labelWeatherUnit: 'وحدة درجة الحرارة',
    labelShowQuickLinks: 'إظهار الروابط السريعة (Quick Links)',
    labelQuickLinksSource: 'مصدر الروابط السريعة',
    labelAutoVerse: 'آية جديدة تلقائياً مع كل تبويب',
    labelLocation: 'موقعي الجغرافي',
    btnDetectLocation: 'تحديد موقعي التلقائي',
    darkMode: 'الوضع الليلي 🌙',
    lightMode: 'الوضع النهاري ☀️',
    aboutBrand: 'Athar TAB',
    aboutVersion: 'الإصدار ١.٢.٠ (مُحدَّث)',
    aboutDesc: 'لوحة تبويب إسلامية متميزة تُلهمك بآيات من الذكر الحكيم مع كل تبويب جديد، مع مواقيت دقيقة للصلاة وأذكار يومية وتلاوات عذبة.',
    shareModalTitle: 'انشر تؤجر — شارك الثواب',
    shareModalHadith: '«مَنْ دَلَّ عَلَى خَيْرٍ فَلَهُ مِثْلُ أَجْرِ فَاعِلِهِ»',
    shareModalIntro: 'ساهم في نشر كتاب الله والأذكار اليومية ليكون لك أجر كل من قرأ آية أو سبّح بحمد ربه صدقةً جارية.',
    shareLinkLabel: 'رابط الإضافة:',
    btnCopyLink: 'نسخ الرابط',
    supportModalTitle: 'ادعم مشروع أثر تاب (Athar TAB)',
    supportModalDesc: 'مشروع أثر تاب هو عمل إسلامي خالص صدقة جارية، مجاني وبدون أي إعلانات. مساهمتك تساعدنا على توفير خوادم سريعة لتلاوات القرآن، وتطوير ميزات جديدة مستمرة.',
    surahPickerTitle: 'اختر سورة وآية',
    surahPickerSearch: 'ابحث باسم السورة (مثلاً: البقرة، الكهف، يس، الملك)...',
    btnCancel: 'إلغاء',
    btnListenDirect: 'استماع مباشر',
    btnShowVerse: 'عرض الآية',
    customZikrTitle: 'إضافة ذكر أو دعاء مخصص',
    customZikrTextPlaceholder: 'أدخل نص الذكر أو الدعاء الذي تود المداومة عليه...',
    customZikrCountPlaceholder: 'العدد',
    customZikrRefPlaceholder: 'مثال: دعاء الرزق / التيسير',
    btnSaveDua: 'حفظ الذكر',
    whatsNewTitle: 'ما الجديد في أثر تاب',
    btnClose: 'إغلاق'
  },
  en: {
    dir: 'ltr',
    appName: 'Athar TAB',
    hijriSuffix: 'AH',
    fajr: 'Fajr',
    sunrise: 'Sunrise',
    dhuhr: 'Dhuhr',
    asr: 'Asr',
    maghrib: 'Maghrib',
    isha: 'Isha',
    hour: 'Hours',
    min: 'Minutes',
    sec: 'Seconds',
    toggleTheme: 'Toggle Theme (Dark / Light)',
    refreshBg: 'Change Background Photo',
    whatsNew: "What's New",
    settings: 'Settings',
    weatherTooltipFeels: 'Feels Like:',
    weatherTooltipHum: 'Humidity:',
    weatherTooltipWind: 'Wind:',
    listen: 'Listen',
    surahs: 'Surahs',
    autoplay: 'Autoplay',
    repeat: 'Repeat',
    tafseer: 'Tafseer',
    bookmark: 'Bookmark',
    share: 'Share',
    tafseerTitle: 'Tafseer (Exegesis)',
    shareThawab: 'Share Thawab',
    support: 'Support',
    azkar: 'Azkar',
    bookmarks: 'Bookmarks',
    azkarTitle: 'Azkar & Supplications',
    morningTab: 'Morning Prayers',
    eveningTab: 'Evening Prayers',
    quranicTab: 'Quranic Duas',
    customTab: 'My Prayers',
    addDuaBtn: 'Add Dua',
    addFirstDua: '+ Add Your First Dua',
    bookmarksTitle: 'Bookmarks',
    bookmarksEmptyTitle: 'No Verses Bookmarked Yet',
    bookmarksEmptyDesc: 'Click the bookmark icon on any verse to save it here for quick access.',
    settingsTitle: 'Settings',
    groupLang: 'Languages & Translation',
    groupGeneral: 'General Settings',
    groupThemes: 'Appearance & Themes',
    groupAudio: 'Audio & Recitation',
    groupPrayer: 'Prayer Times & Azan',
    groupAbout: 'About Athar TAB',
    labelUiLang: 'Interface Language (UI Language)',
    labelTranslation: 'Quran Translation (+40 Languages)',
    labelThemeMode: 'Theme Mode',
    labelBgSource: 'Background Type & Source',
    labelBgBlur: 'Background Blur',
    labelBgPreset: 'Royal Themes (Gradients)',
    btnRefreshBgSettings: 'Change Background Now',
    labelReciter: 'Quran Reciter (High-Quality Audio)',
    labelAzanVoice: 'Azan Voice for Notifications',
    labelCalcMethod: 'Prayer Calculation Method',
    labelMadhab: 'Juristic School (Asr Calculation)',
    labelSoonAlert: '15-Minute Pre-Azan Reminder',
    labelPrayerAlert: 'Prayer Time Notification',
    labelAzanSound: 'Play Azan Audio at Prayer Time',
    labelTimeFormat: 'Time Display Format',
    labelShowClock: 'Show Clock',
    labelShowSeconds: 'Show Seconds',
    labelShowCountdown: 'Show Next Prayer Countdown',
    labelShowPrayerBar: 'Show Prayer Times Bar',
    labelShowBismillah: 'Show Bismillah in Verses',
    labelShowWeather: 'Show Weather Widget',
    labelWeatherUnit: 'Temperature Unit',
    labelShowQuickLinks: 'Show Quick Links',
    labelQuickLinksSource: 'Quick Links Source',
    labelAutoVerse: 'New Verse on Every New Tab',
    labelLocation: 'My Geographical Location',
    btnDetectLocation: 'Auto-Detect Location',
    darkMode: 'Dark Mode 🌙',
    lightMode: 'Light Mode ☀️',
    aboutBrand: 'Athar TAB',
    aboutVersion: 'Version 1.2.0 (Updated)',
    aboutDesc: 'A distinguished Islamic new tab dashboard inspiring you with Quranic verses on every tab, alongside accurate prayer times, daily azkar, and serene recitations.',
    shareModalTitle: 'Share Thawab — Spread Goodness',
    shareModalHadith: '“Whoever guides someone to goodness will have a reward like one who did it.” [Sahih Muslim]',
    shareModalIntro: 'Help spread the Holy Quran and daily supplications to earn ongoing reward (Sadaqah Jariyah) for everyone who reads or remembers Allah.',
    shareLinkLabel: 'Extension Link:',
    btnCopyLink: 'Copy Link',
    supportModalTitle: 'Support Athar TAB Project',
    supportModalDesc: 'Athar TAB is a completely free, ad-free Islamic project dedicated as continuous charity (Sadaqah Jariyah). Your support helps fund recitation servers and ongoing feature development.',
    surahPickerTitle: 'Select Surah & Ayah',
    surahPickerSearch: 'Search surah by name (e.g. Al-Baqarah, Al-Kahf, Yasin)...',
    btnCancel: 'Cancel',
    btnListenDirect: 'Listen Now',
    btnShowVerse: 'Display Verse',
    customZikrTitle: 'Add Custom Dua / Zikr',
    customZikrTextPlaceholder: 'Enter the dua or supplication text you wish to maintain...',
    customZikrCountPlaceholder: 'Count',
    customZikrRefPlaceholder: 'e.g. Dua for Sustenance / Ease',
    btnSaveDua: 'Save Dua',
    whatsNewTitle: "What's New in Athar TAB",
    btnClose: 'Close'
  }
};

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

  cacheDomElements() {
    this.dom = {
      clockH: document.getElementById('clock-hours'),
      clockM: document.getElementById('clock-minutes'),
      clockS: document.getElementById('clock-seconds'),
      clockAmpm: document.getElementById('clock-ampm'),
      gregorianDate: document.getElementById('gregorian-date'),
      nextPrayerName: document.getElementById('next-prayer-name'),
      cdH: document.getElementById('countdown-hours'),
      cdM: document.getElementById('countdown-minutes'),
      cdS: document.getElementById('countdown-seconds'),
      cdSection: document.querySelector('.prayer-countdown'),
      bgContainer: document.getElementById('background-image-container')
    };
  }

  async init() {
    // 1. Immediately cache key DOM elements
    this.cacheDomElements();

    // 2. Start clock & dates IMMEDIATELY (0ms instant local paint)
    this.startMasterTimer();
    this.updateHijriDate(PrayerModule.getHijriDate());

    // 3. Bind UI listeners with zero delay
    try {
      this.bindEvents();
      this.bindModalEvents();
      this.initSupportFooter();
      this.initSurahPicker();
    } catch (err) {
      console.error('Athar TAB: Event binding error:', err);
    }

    // 4. Load Settings & apply UI language & theme
    try {
      await SettingsModule.initSettings();
      this.bindSettingsEvents();
      this.themeMode = SettingsModule.getSetting('themeMode') || 'dark';
      this.applyThemeMode(this.themeMode);
      this.applyUILanguage(SettingsModule.getSetting('uiLanguage') || 'ar');
      this.applyFeatureVisibilities();

      this.autoPlaySurah = SettingsModule.getSetting('autoPlaySurah') !== false;
      this.updateAutoplayUI(this.autoPlaySurah);

      const savedRepeat = SettingsModule.getSetting('audioRepeat') || '1';
      this.setRepeatTarget(savedRepeat, false);
    } catch (err) {
      console.error('Athar TAB: Settings init error:', err);
    }

    // 5. Parallel non-blocking hydration of heavy modules
    Promise.allSettled([
      this.applyBackground(),
      this.loadQuranVerse(),
      this.loadQuickLinks(),
      this.initAzkarSection().then(() => this.renderCustomAzkar()),
      this.loadBookmarks(),
      this.initPrayerData(),
      this.initWeather()
    ]).catch((err) => console.error('Athar TAB: Parallel init error:', err));
  }

  async initPrayerData() {
    try {
      this.refreshHijriDate();
      const prayerData = await PrayerModule.initPrayer();
      if (prayerData) {
        this.prayerTimings = prayerData.prayerTimes;
        this.updatePrayerTimesDisplay();
      }
    } catch (err) {
      console.error('Athar TAB: Prayer init error:', err);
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

    this.applyThemePalette();
    SettingsModule.setSetting('themeMode', mode);
  }

  /**
   * Applies the selected royal theme (accent + background) for the active
   * light/dark mode. Light mode must never receive the dark glass/gradient
   * values, otherwise dark text lands on dark cards.
   */
  applyThemePalette() {
    const root = document.documentElement;
    const bgLayer = document.getElementById('background-layer');
    const isLight = this.themeMode === 'light';
    const bgSource = SettingsModule.getSetting('bgSource') || 'pixabay_nature';
    const isGradient = !bgSource.startsWith('pixabay_');
    const theme = THEMES[SettingsModule.getSetting('bgPreset')] || THEMES.royal_gold;

    if (bgLayer) {
      bgLayer.style.background = isGradient ? (isLight ? theme.lightGradient : theme.gradient) : '';
    }

    const accent = isLight ? theme.accentLight : theme.accent;
    const accentHover = isLight ? theme.accentLightHover : theme.accentHover;
    root.style.setProperty('--color-accent', accent);
    root.style.setProperty('--color-accent-hover', accentHover);
    root.style.setProperty('--theme-glow', isLight ? `${accent}2e` : theme.glow);

    if (isGradient && !isLight) {
      root.style.setProperty('--glass-bg', theme.bgCard);
    } else {
      root.style.removeProperty('--glass-bg');
    }
  }

  toggleThemeMode() {
    const nextMode = this.themeMode === 'dark' ? 'light' : 'dark';
    this.applyThemeMode(nextMode);
    showToast(nextMode === 'dark' ? 'تم تفعيل الوضع الليلي 🌙' : 'تم تفعيل الوضع النهاري ☀️', 'info', 2000);
  }

  // ─── BACKGROUND SYSTEM (PIXABAY NATURE & ISLAMIC) ────────────────────────────

  async applyBackground(forceRefresh = false) {
    const bgSource = SettingsModule.getSetting('bgSource') || 'pixabay_nature';
    const container = this.dom?.bgContainer || document.getElementById('background-image-container');
    this.applyThemePalette();

    if (bgSource.startsWith('pixabay_')) {
      const categoryMap = {
        pixabay_nature: 'nature',
        pixabay_islamic: 'islamic',
        pixabay_all: 'all'
      };
      const category = categoryMap[bgSource] || 'nature';

      // 0ms instant display from cached URL
      if (!forceRefresh) {
        try {
          const cachedUrl = localStorage.getItem(`athar_last_bg_${category}`);
          if (cachedUrl && container && !container.classList.contains('loaded')) {
            container.style.backgroundImage = `url('${cachedUrl}')`;
            container.classList.add('loaded');
            document.body.classList.add('has-bg-image');
            document.documentElement.classList.add('has-bg-image');
          }
        } catch {}
      }

      const photo = await PixabayModule.getRandomPixabayImage(category);
      if (photo && photo.url) {
        try { localStorage.setItem(`athar_last_bg_${category}`, photo.url); } catch {}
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

  startMasterTimer() {
    clearInterval(this._masterTimer);
    const tick = () => {
      this.tickClock();
      this.tickCountdown();
    };
    tick();
    this._masterTimer = setInterval(tick, 1000);
  }

  startClock() {
    this.startMasterTimer();
  }

  tickClock() {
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

    const dom = this.dom || {};
    const elH = dom.clockH || document.getElementById('clock-hours');
    const elM = dom.clockM || document.getElementById('clock-minutes');
    const elS = dom.clockS || document.getElementById('clock-seconds');
    const elAmpm = dom.clockAmpm || document.getElementById('clock-ampm');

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
    this.checkDayRollover(now);
  }

  /** Re-sync Hijri date + prayer times when the (local) day changes while the tab stays open. */
  checkDayRollover(now) {
    const key = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
    if (this._dayKey === undefined) {
      this._dayKey = key;
      return;
    }
    if (key === this._dayKey) return;
    this._dayKey = key;
    this.refreshHijriDate();
    PrayerModule.initPrayer().then((data) => {
      this.prayerTimings = data.prayerTimes;
      this.updatePrayerTimesDisplay();
    }).catch(() => {});
  }

  async refreshHijriDate() {
    try {
      const text = await PrayerModule.fetchFreshHijriDate();
      if (text) this.updateHijriDate(text);
    } catch {
      this.updateHijriDate(PrayerModule.getHijriDate());
    }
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
        el.textContent = '';
      }
    }
  }

  // ─── PRAYER TIMES & COUNTDOWN (NO NaN GUARANTEED) ───────────────────────────

  startPrayerCountdown() {
    this.startMasterTimer();
  }

  tickCountdown() {
    const next = PrayerModule.getNextPrayer();
    if (!next) return;

    const dom = this.dom || {};
    const nameEl = dom.nextPrayerName || document.getElementById('next-prayer-name');
    const hEl = dom.cdH || document.getElementById('countdown-hours');
    const mEl = dom.cdM || document.getElementById('countdown-minutes');
    const sEl = dom.cdS || document.getElementById('countdown-seconds');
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

    const cdSection = dom.cdSection || document.querySelector('.prayer-countdown');
    if (cdSection) {
      const isSoon = totalSec > 0 && totalSec <= SOON_THRESHOLD_SEC;
      cdSection.classList.toggle('soon', isSoon);
      cdSection.classList.toggle('urgent', isSoon && totalSec <= URGENT_THRESHOLD_SEC);
      if (hours === 0) {
        cdSection.classList.add('zero-hours');
      } else {
        cdSection.classList.remove('zero-hours');
      }
    }

    if (totalSec > 0 && totalSec <= SOON_THRESHOLD_SEC && SettingsModule.getSetting('prayerSoonNotification') !== false) {
      this.checkSoonPrayerNotification(next, totalSec);
    }

    this.highlightCurrentPrayer(next.name);
  }

  updatePrayerTimesDisplay() {
    const list = PrayerModule.getPrayerTimes();
    if (!list) return;
    const times = {};
    list.forEach((p) => { if (p.raw) times[p.name] = String(p.raw).replace(/\s*\(.*\)/, '').trim(); });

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

    if (arabicEl) {
      arabicEl.textContent = verse.text || '';
      arabicEl.classList.toggle('long-verse', (verse.text || '').length > 250);
    }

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

    const surahBtnLabel = document.getElementById('btn-select-surah-label');
    if (surahBtnLabel && verse.surah?.name) surahBtnLabel.textContent = `سورة ${verse.surah.name}`;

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
    const audioEl = document.getElementById('quran-audio');

    // Playing -> pause (keep the position so the button can continue)
    if (this.isPlaying) {
      audioEl?.pause();
      this.isPlaying = false;
      this.isPaused = true;
      this.setAudioButtonState('paused');
      return;
    }

    // Paused -> continue from the same spot
    if (this.isPaused && audioEl?.src && !audioEl.ended) {
      try {
        await audioEl.play();
        this.isPlaying = true;
        this.isPaused = false;
        this.setAudioButtonState('playing');
        return;
      } catch (e) {
        console.warn('Resume failed, restarting ayah:', e);
      }
    }

    this.isPaused = false;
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
    if (!this.isPlaying) this.setAudioButtonState('loading');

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

      if (playIcon) playIcon.style.display = 'none';
      if (pauseIcon) pauseIcon.style.display = 'block';
      this.isPaused = false; this.setAudioButtonState('playing');

      this.setupAudioProgress(audioEl);
      this.preloadNextAyah();
    } catch (e) {
      console.error('Audio play error:', e);
      if (audioInfo.fallback) {
        try {
          audioEl.src = audioInfo.fallback;
          audioEl.load();
          await audioEl.play();
          this.isPlaying = true;
          this.repeatCurrent = 0;
          if (playIcon) playIcon.style.display = 'none';
          if (pauseIcon) pauseIcon.style.display = 'block';
          this.isPaused = false; this.setAudioButtonState('playing');
          this.setupAudioProgress(audioEl);
          this.preloadNextAyah();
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
    this.isPaused = false;
    this.setAudioButtonState('idle');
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
        document.getElementById('btn-audio')?.style.setProperty('--audio-progress', `${pct}%`);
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
          await this.advanceToAyah(surah.number, nextAyah);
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

  /**
   * Resolve the links for the selected source:
   *  - custom: user-managed list (chrome.storage)
   *  - recent: currently open tabs, most recently used first
   *  - top:    browser "most visited" sites
   */
  async getQuickLinksForSource(source) {
    if (source === 'recent' && chrome?.tabs?.query) {
      const tabs = await chrome.tabs.query({});
      const ownPrefix = chrome.runtime.getURL('');
      const seen = new Set();
      return tabs
        .filter((t) => t.url && /^https?:\/\//i.test(t.url) && !t.url.startsWith(ownPrefix))
        .sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0))
        .filter((t) => {
          if (seen.has(t.url)) return false;
          seen.add(t.url);
          return true;
        })
        .slice(0, QUICK_LINKS_LIMIT)
        .map((t) => ({
          id: `tab-${t.id}`,
          tabId: t.id,
          windowId: t.windowId,
          title: t.title || t.url,
          url: t.url,
          favIconUrl: t.favIconUrl || ''
        }));
    }

    if (source === 'top' && chrome?.topSites?.get) {
      const sites = await chrome.topSites.get();
      return sites.slice(0, QUICK_LINKS_LIMIT).map((s, i) => ({
        id: `top-${i}`,
        title: s.title || s.url,
        url: s.url
      }));
    }

    const data = await chrome.storage.local.get(['athar_quick_links']);
    return data.athar_quick_links || DEFAULT_QUICK_LINKS;
  }

  async loadQuickLinks() {
    const container = document.getElementById('quick-links-container');
    if (!container) return;

    const source = SettingsModule.getSetting('quickLinksSource') || 'custom';
    let links = [];
    try {
      links = await this.getQuickLinksForSource(source);
    } catch (err) {
      console.warn('Quick links unavailable, using defaults:', err);
      links = source === 'custom' ? DEFAULT_QUICK_LINKS : [];
    }

    container.replaceChildren();

    if (!links.length) {
      const empty = document.createElement('span');
      empty.className = 'quick-links-empty';
      empty.textContent = source === 'recent' ? 'لا توجد تبويبات مفتوحة حالياً' : 'لا توجد روابط لعرضها';
      container.appendChild(empty);
    }

    links.forEach((link) => container.appendChild(this.createQuickLinkTile(link, source)));

    if (source === 'custom') {
      const addBtn = document.createElement('button');
      addBtn.className = 'btn-add-quick-link';
      addBtn.id = 'btn-open-add-quick-link';
      addBtn.title = 'إضافة رابط سريع جديد';
      addBtn.textContent = '+';
      addBtn.onclick = () => {
        document.getElementById('quick-link-modal').style.display = 'flex';
        document.getElementById('quick-link-title')?.focus();
      };
      container.appendChild(addBtn);
    }
  }

  createQuickLinkTile(link, source) {
    const tile = document.createElement('a');
    tile.className = 'quick-link-tile';
    tile.href = link.url;
    tile.rel = 'noreferrer';
    tile.title = link.url;

    let domain = '';
    try {
      domain = new URL(link.url).hostname;
    } catch {
      domain = link.url;
    }

    const firstLetter = (link.title || domain).charAt(0).toUpperCase();
    const fallback = document.createElement('span');
    fallback.className = 'quick-link-icon-fallback';
    fallback.textContent = firstLetter;
    fallback.style.display = 'none';

    const img = document.createElement('img');
    img.className = 'quick-link-icon-img';
    img.alt = '';
    img.src = link.favIconUrl || `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=32`;
    // Inline onerror handlers are blocked by the extension CSP, so bind the listener here.
    img.addEventListener('error', () => {
      img.style.display = 'none';
      fallback.style.display = 'inline-flex';
    });

    const title = document.createElement('span');
    title.className = 'quick-link-title';
    title.textContent = link.title;

    tile.append(img, fallback, title);

    if (source === 'recent' && link.tabId !== undefined) {
      // Jump to the already-open tab instead of opening a duplicate
      tile.addEventListener('click', (e) => {
        e.preventDefault();
        chrome.tabs.update(link.tabId, { active: true }).catch(() => window.open(link.url, '_blank'));
        if (link.windowId !== undefined) chrome.windows.update(link.windowId, { focused: true }).catch(() => {});
      });
    } else {
      tile.target = '_blank';
    }

    if (source === 'custom') {
      const delBtn = document.createElement('button');
      delBtn.className = 'quick-link-delete';
      delBtn.title = 'حذف الرابط';
      delBtn.textContent = '×';
      delBtn.onclick = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        await this.removeQuickLink(link.id || link.url);
      };
      tile.appendChild(delBtn);
    }

    return tile;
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

    const showWeather = SettingsModule.getSetting('showWeather') !== false;
    const weatherWidget = document.getElementById('weather-widget');
    if (weatherWidget) weatherWidget.style.display = showWeather ? 'inline-flex' : 'none';
  }

    applyUILanguage(lang = 'ar') {
    const trans = UI_TRANSLATIONS[lang] || UI_TRANSLATIONS.ar;
    const html = document.documentElement;

    html.setAttribute('lang', lang);
    html.setAttribute('dir', trans.dir);

    // Top Bar
    const brandTitle = document.querySelector('.brand-title');
    if (brandTitle) brandTitle.textContent = trans.appName;

    const btnThemeMode = document.getElementById('btn-theme-mode');
    if (btnThemeMode) btnThemeMode.title = trans.toggleTheme;
    const btnRefreshBg = document.getElementById('btn-refresh-bg');
    if (btnRefreshBg) btnRefreshBg.title = trans.refreshBg;
    const btnWhatsNewTop = document.getElementById('btn-whats-new-top');
    if (btnWhatsNewTop) btnWhatsNewTop.title = trans.whatsNew;
    const btnSettings = document.getElementById('btn-settings');
    if (btnSettings) btnSettings.title = trans.settings;

    // Countdown Units
    const unitLabels = document.querySelectorAll('.countdown-unit-label');
    if (unitLabels.length >= 3) {
      unitLabels[0].textContent = trans.hour;
      unitLabels[1].textContent = trans.min;
      unitLabels[2].textContent = trans.sec;
    }

    // Quran Actions
    this.setAudioButtonState(this.currentAudioState || 'idle');
    const surahLabel = document.getElementById('btn-select-surah-label');
    if (surahLabel) surahLabel.textContent = trans.surahs;

    const setBtnText = (id, text) => {
      const el = document.getElementById(id);
      if (!el) return;
      const span = el.querySelector('span:not([class*="icon"]):not([class*="progress"]):not([class*="badge"])') || el.querySelector('span');
      if (span && !span.classList.contains('audio-btn-icon') && !span.classList.contains('audio-btn-progress')) {
        span.textContent = text;
      } else if (!el.querySelector('svg')) {
        el.textContent = text;
      }
    };
    setBtnText('btn-tafseer', trans.tafseer);
    setBtnText('btn-bookmark', trans.bookmark);
    setBtnText('btn-share', trans.share);
    const tafseerTitle = document.getElementById('tafseer-title');
    if (tafseerTitle) tafseerTitle.textContent = trans.tafseerTitle;

    // Footer Left & Right
    setBtnText('btn-share-thawab', trans.shareThawab);
    setBtnText('btn-support-toggle', trans.support);
    setBtnText('btn-azkar', trans.azkar);
    setBtnText('btn-bookmarks', trans.bookmarks);
    setBtnText('btn-settings-bottom', trans.settings);

    // Prayer Cards Names
    document.querySelectorAll('.prayer-time-card').forEach((card) => {
      const prayer = card.getAttribute('data-prayer');
      const nameEl = card.querySelector('.prayer-name');
      if (prayer && nameEl && trans[prayer]) {
        nameEl.textContent = trans[prayer];
      }
    });

    // Azkar Panel
    const azkarHeader = document.querySelector('#azkar-panel .panel-title');
    if (azkarHeader) {
      const svg = azkarHeader.querySelector('svg')?.outerHTML || '';
      azkarHeader.innerHTML = `${svg} ${trans.azkarTitle}`;
    }
    const tabMorning = document.querySelector('.azkar-tab[data-tab="morning"]');
    if (tabMorning) tabMorning.textContent = trans.morningTab;
    const tabEvening = document.querySelector('.azkar-tab[data-tab="evening"]');
    if (tabEvening) tabEvening.textContent = trans.eveningTab;
    const tabGeneral = document.querySelector('.azkar-tab[data-tab="general"]');
    if (tabGeneral) tabGeneral.textContent = trans.quranicTab;
    const tabCustom = document.querySelector('.azkar-tab[data-tab="custom"]');
    if (tabCustom) tabCustom.textContent = trans.customTab;
    setBtnText('btn-add-custom-zikr', trans.addDuaBtn);
    const btnOpenCustomEmpty = document.getElementById('btn-open-custom-modal-empty');
    if (btnOpenCustomEmpty) btnOpenCustomEmpty.textContent = trans.addFirstDua;

    // Bookmarks Panel
    const bookmarksHeader = document.querySelector('#bookmarks-panel .panel-title');
    if (bookmarksHeader) {
      const svg = bookmarksHeader.querySelector('svg')?.outerHTML || '';
      bookmarksHeader.innerHTML = `${svg} ${trans.bookmarksTitle}`;
    }
    const emptyTitle = document.querySelector('.bookmarks-empty .empty-title');
    if (emptyTitle) emptyTitle.textContent = trans.bookmarksEmptyTitle;
    const emptyDesc = document.querySelector('.bookmarks-empty .empty-desc');
    if (emptyDesc) emptyDesc.textContent = trans.bookmarksEmptyDesc;

    // Settings Panel
    const settingsHeader = document.querySelector('#settings-panel .panel-title');
    if (settingsHeader) {
      const svg = settingsHeader.querySelector('svg')?.outerHTML || '';
      settingsHeader.innerHTML = `${svg} ${trans.settingsTitle}`;
    }

    const groupTitles = document.querySelectorAll('.settings-group-title');
    if (groupTitles[0]) groupTitles[0].textContent = trans.groupLang;
    if (groupTitles[1]) groupTitles[1].textContent = trans.groupGeneral;
    if (groupTitles[2]) groupTitles[2].textContent = trans.groupThemes;
    if (groupTitles[3]) groupTitles[3].textContent = trans.groupAudio;
    if (groupTitles[4]) groupTitles[4].textContent = trans.groupPrayer;
    if (groupTitles[5]) groupTitles[5].textContent = trans.groupAbout;

    // Settings Labels
    const labelMap = {
      'setting-ui-lang': trans.labelUiLang,
      'setting-language': trans.labelTranslation,
      'setting-bg-source': trans.labelBgSource,
      'setting-bg-blur': trans.labelBgBlur,
      'setting-reciter': trans.labelReciter,
      'setting-azan-voice': trans.labelAzanVoice,
      'setting-calc-method': trans.labelCalcMethod,
      'setting-madhab': trans.labelMadhab,
      'setting-time-format': trans.labelTimeFormat,
      'setting-weather-unit': trans.labelWeatherUnit,
      'setting-quick-links-source': trans.labelQuickLinksSource
    };
    for (const [forId, labelText] of Object.entries(labelMap)) {
      const labelEl = document.querySelector(`label[for="${forId}"]`);
      if (labelEl) labelEl.textContent = labelText;
    }

    // Toggle Labels
    const toggleMap = [
      { id: 'setting-show-clock', text: trans.labelShowClock },
      { id: 'setting-show-seconds', text: trans.labelShowSeconds },
      { id: 'setting-show-countdown', text: trans.labelShowCountdown },
      { id: 'setting-show-prayer-bar', text: trans.labelShowPrayerBar },
      { id: 'setting-show-bismillah', text: trans.labelShowBismillah },
      { id: 'setting-show-weather', text: trans.labelShowWeather },
      { id: 'setting-show-quick-links', text: trans.labelShowQuickLinks },
      { id: 'setting-auto-verse', text: trans.labelAutoVerse },
      { id: 'setting-prayer-soon-notification', text: trans.labelSoonAlert },
      { id: 'setting-prayer-notification', text: trans.labelPrayerAlert },
      { id: 'setting-azan-sound', text: trans.labelAzanSound }
    ];
    toggleMap.forEach(({ id, text }) => {
      const input = document.getElementById(id);
      const label = input?.closest('.settings-item')?.querySelector('.settings-label');
      if (label) label.textContent = text;
    });

    // Dark/Light Toggle Buttons
    const darkBtn = document.getElementById('toggle-dark-mode');
    if (darkBtn) darkBtn.textContent = trans.darkMode;
    const lightBtn = document.getElementById('toggle-light-mode');
    if (lightBtn) lightBtn.textContent = trans.lightMode;

    // Refresh Background Button in Settings
    setBtnText('btn-refresh-bg-settings', trans.btnRefreshBgSettings);

    // Detect Location Button
    setBtnText('btn-detect-location', trans.btnDetectLocation);

    // About Section
    const aboutDesc = document.querySelector('.about-desc');
    if (aboutDesc) aboutDesc.textContent = trans.aboutDesc;
    const aboutVersion = document.querySelector('.about-version');
    if (aboutVersion) aboutVersion.textContent = trans.aboutVersion;

    // Modals
    const shareModalTitle = document.querySelector('#share-thawab-modal .custom-modal-title span');
    if (shareModalTitle) shareModalTitle.textContent = trans.shareModalTitle;
    const shareHadith = document.querySelector('.thawab-hadith-box .thawab-hadith-text');
    if (shareHadith) shareHadith.textContent = trans.shareModalHadith;
    const shareIntro = document.querySelector('.share-modal-intro');
    if (shareIntro) shareIntro.textContent = trans.shareModalIntro;
    const shareLabel = document.querySelector('.share-label');
    if (shareLabel) shareLabel.textContent = trans.shareLinkLabel;
    setBtnText('btn-copy-share-link', trans.btnCopyLink);
    const btnCloseShareFooter = document.getElementById('btn-close-share-thawab-footer');
    if (btnCloseShareFooter) btnCloseShareFooter.textContent = trans.btnClose;

    const supportModalTitle = document.querySelector('#support-modal .custom-modal-title span');
    if (supportModalTitle) supportModalTitle.textContent = trans.supportModalTitle;
    const supportDesc = document.querySelector('.support-modal-desc');
    if (supportDesc) supportDesc.textContent = trans.supportModalDesc;
    const btnCloseSupportFooter = document.getElementById('btn-close-support-footer');
    if (btnCloseSupportFooter) btnCloseSupportFooter.textContent = trans.btnClose;

    const surahPickerTitle = document.querySelector('#surah-picker-modal .custom-modal-title span');
    if (surahPickerTitle) surahPickerTitle.textContent = trans.surahPickerTitle;
    const pickerSearch = document.getElementById('picker-search-input');
    if (pickerSearch) pickerSearch.placeholder = trans.surahPickerSearch;
    const btnCancelSurah = document.getElementById('btn-cancel-surah-picker');
    if (btnCancelSurah) btnCancelSurah.textContent = trans.btnCancel;
    setBtnText('btn-play-selected-verse', trans.btnListenDirect);
    setBtnText('btn-apply-surah-picker', trans.btnShowVerse);

    // Weather popover labels
    const statLabels = document.querySelectorAll('.weather-popover .stat-label');
    if (statLabels.length >= 3) {
      statLabels[0].textContent = trans.weatherTooltipFeels;
      statLabels[1].textContent = trans.weatherTooltipHum;
      statLabels[2].textContent = trans.weatherTooltipWind;
    }

    // Refresh dynamic data
    this.updateHijriDate(PrayerModule.getHijriDate(lang));
    this.updatePrayerTimesDisplay();
    this.renderWhatsNew(lang);

    const uiLangSelect = document.getElementById('setting-ui-lang');
    if (uiLangSelect && uiLangSelect.value !== lang) {
      uiLangSelect.value = lang;
    }
  }

  // ─── WEATHER SYSTEM (WEATHERAPI) ──────────────────────────────────────────

  async initWeather() {
    const showWeather = SettingsModule.getSetting('showWeather') !== false;
    const widget = document.getElementById('weather-widget');
    if (widget) {
      widget.style.display = showWeather ? 'inline-flex' : 'none';
    }
    if (!showWeather) return;

    try {
      const lang = SettingsModule.getSetting('uiLanguage') || 'ar';
      const data = await WeatherModule.init(lang);
      if (data) {
        this.renderWeather(data);
      }
    } catch (err) {
      console.warn('Athar TAB: Weather init error:', err);
    }
  }

  renderWeather(data) {
    if (!data) return;
    const widget = document.getElementById('weather-widget');
    const tempEl = document.getElementById('weather-temp');
    const cityEl = document.getElementById('weather-city');
    const iconEl = document.getElementById('weather-icon');

    const unit = SettingsModule.getSetting('weatherUnit') || 'c';
    const tempVal = unit === 'f' ? data.tempF : data.tempC;
    const tempSymbol = unit === 'f' ? '°F' : '°C';

    if (tempEl) tempEl.textContent = `${tempVal}${tempSymbol}`;
    if (cityEl) cityEl.textContent = `${data.cityName} • ${data.conditionText}`;

    if (iconEl && data.conditionIcon) {
      iconEl.src = data.conditionIcon;
      iconEl.style.display = 'block';
    }

    // Detailed Popover Stats
    const popCity = document.getElementById('weather-popover-city');
    const popCond = document.getElementById('weather-popover-cond');
    const popFeels = document.getElementById('weather-popover-feels');
    const popHum = document.getElementById('weather-popover-humidity');
    const popWind = document.getElementById('weather-popover-wind');

    const feelsVal = unit === 'f' ? data.feelsLikeF : data.feelsLikeC;
    if (popCity) popCity.textContent = `${data.cityName}, ${data.country}`;
    if (popCond) popCond.textContent = data.conditionText;
    if (popFeels) popFeels.textContent = `${feelsVal}${tempSymbol}`;
    if (popHum) popHum.textContent = `${data.humidity}%`;
    if (popWind) popWind.textContent = `${data.windKph} كم/س`;

    if (widget && SettingsModule.getSetting('showWeather') !== false) {
      widget.style.display = 'inline-flex';
    }
  }

  async refreshWeather(force = true) {
    try {
      const iconEl = document.getElementById('weather-icon');
      if (iconEl) iconEl.classList.add('weather-spinning');
      const lang = SettingsModule.getSetting('uiLanguage') || 'ar';
      const data = await WeatherModule.getWeather(force, lang);
      if (data) {
        this.renderWeather(data);
        showToast(
          lang === 'ar'
            ? `الطقس: ${data.cityName} (${data.tempC}°C - ${data.conditionText})`
            : `Weather: ${data.cityName} (${data.tempC}°C - ${data.conditionText})`,
          'success'
        );
      }
      if (iconEl) iconEl.classList.remove('weather-spinning');
    } catch (err) {
      showToast('تعذر تحديث بيانات الطقس', 'error');
    }
  }

  // ─── SHARE THAWAB & SUPPORT MODAL CONTROLS ─────────────────────────────────

  openShareThawabModal() {
    const modal = document.getElementById('share-thawab-modal');
    if (modal) modal.style.display = 'flex';
  }

  closeShareThawabModal() {
    const modal = document.getElementById('share-thawab-modal');
    if (modal) modal.style.display = 'none';
  }

  openSupportModal() {
    const modal = document.getElementById('support-modal');
    if (modal) modal.style.display = 'flex';
  }

  closeSupportModal() {
    const modal = document.getElementById('support-modal');
    if (modal) modal.style.display = 'none';
  }

  async setQuickLinksMode(mode) {
    await SettingsModule.setSetting('quickLinksSource', mode);
    const sel = document.getElementById('setting-quick-links-source');
    if (sel && sel.value !== mode) sel.value = mode;
    await this.loadQuickLinks();
  }

  checkSoonPrayerNotification(next, totalSec) {
    if (!next || !SettingsModule.getSetting('prayerNotification')) return;
    const todayKey = `${next.name}_${new Date().toDateString()}`;
    if (this.lastNotifiedPrayer === todayKey) return;
    this.lastNotifiedPrayer = todayKey;

    const mins = Math.max(1, Math.ceil(totalSec / 60));
    const msg = `اقترب موعد صلاة ${next.name} (${mins} دقيقة متبقية). استعد للوضوء والصلاة 🕌`;

    try {
      if (typeof chrome !== 'undefined' && chrome.notifications?.create) {
        chrome.notifications.create({
          type: 'basic',
          iconUrl: 'icon.png',
          title: `اقترب موعد صلاة ${next.name}`,
          message: msg,
          priority: 2
        });
      } else if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        new Notification(`اقترب موعد صلاة ${next.name}`, {
          body: msg,
          icon: 'icon.png'
        });
      }
    } catch (err) {
      console.warn('Could not trigger soon prayer notification:', err);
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
      this.renderWhatsNew();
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

  renderWhatsNew(lang = (SettingsModule.getSetting('uiLanguage') || 'ar')) {
    const titleEl = document.getElementById('whats-new-modal-title');
    const bodyEl = document.getElementById('whats-new-body');
    if (!bodyEl) return;

    const isEn = lang === 'en';
    const svgIcon = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>';
    if (titleEl) {
      titleEl.innerHTML = `${svgIcon} ${isEn ? "What's New in Athar TAB • Version 1.2.0" : "ما الجديد في أثر تاب • الإصدار ١.٢.٠"}`;
    }

    const items = isEn ? [
      {
        icon: '🌤️',
        title: 'Live Weather Widget (WeatherAPI)',
        desc: 'Advanced real-time widget in the top bar displaying temperature, conditions, wind speed, and humidity, with °C/°F toggling and an elegant stats popover.'
      },
      {
        icon: '🖼️',
        title: 'Ultra HD 4K Pixabay Backgrounds & Blur Slider',
        desc: 'Curated 4K nature and Islamic landmarks via Pixabay, complete with a custom background blur slider and frosted glass side panels.'
      },
      {
        icon: '🔁',
        title: 'Continuous Recitation & Surah Picker',
        desc: 'Continuous verse-by-verse autoplay of complete surahs, accompanied by a comprehensive index to browse, search, and jump to any surah or ayah.'
      },
      {
        icon: '🔗',
        title: 'Smart Quick Links',
        desc: 'Seamlessly switch between your open browser tabs, most visited websites, or custom shortcuts with total isolation and modern tile design.'
      },
      {
        icon: '⏰',
        title: '15-Minute Prayer Reminder & Live Hijri Date',
        desc: 'Pre-prayer reminders to get ready for wudu, pulsing golden countdown alerts when prayer time nears, and live Hijri date synced with Aladhan API.'
      },
      {
        icon: '🌐',
        title: 'Complete English Localization & Polished Light Mode',
        desc: 'End-to-end English translation for every single header, tab, card, and setting, alongside enhanced high-contrast daylight styling.'
      },
      {
        icon: '🤲',
        title: 'Share Thawab & Support Developer',
        desc: 'One-click modal to share the extension across WhatsApp, Telegram, and X, with direct support options via Buy Me a Coffee and PayPal.'
      }
    ] : [
      {
        icon: '🌤️',
        title: 'تكامل حالة الطقس المباشرة (WeatherAPI)',
        desc: 'ويدجت حي متطور في الشريط العلوي يعرض درجة الحرارة وحالة الطقس وسرعة الرياح والرطوبة، مع دعم التبديل بين المئوية والفهرنهايت وبطاقة تفصيلية أنيقة.'
      },
      {
        icon: '🖼️',
        title: 'خلفيات فائقة الدقة 4K من Pixabay وشريط تغبيش متطور',
        desc: 'مئات الخلفيات الطبيعية والمعالم والمساجد الإسلامية المتجددة، مع شريط تحكم كامل بدرجة تغبيش الخلفية (Background Blur) وتصميم زجاجي مصنفر فخم للوحات.'
      },
      {
        icon: '🔁',
        title: 'التلاوة المستمرة واختيار السور والآيات (Surah Picker)',
        desc: 'خاصية إكمال السورة تلقائياً آية تلو آية، مع نافذة متكاملة للبحث في فهرس سور القرآن واختيار أي سورة وآية مباشرة للتشغيل أو العرض.'
      },
      {
        icon: '🔗',
        title: 'الروابط السريعة الذكية (Quick Links)',
        desc: 'إمكانية الاختيار بين عرض آخر التبويبات المفتوحة في المتصفح، المواقع الأكثر زيارة، أو قائمة روابطك الشخصية المخصصة مع عزل تام وتصميم عصري.'
      },
      {
        icon: '⏰',
        title: 'تنبيهات استباقية للصلاة وتنسيق العد التنازلي',
        desc: 'تنبيه تلقائي قبل دخول وقت الصلاة بـ ١٥ دقيقة للاستعداد للوضوء، مع تمييز العد التنازلي بلون ذهبي نابض، وتاريخ هجري حي متصل بـ Aladhan API.'
      },
      {
        icon: '🌐',
        title: 'تعريب وترجمة كاملة للغة الإنجليزية والوضع النهاري',
        desc: 'دعم كامل وثنائي الاتجاه للغة الإنجليزية في جميع اللوحات والإعدادات والتنبيهات، مع تحسينات شاملة لتباين وأناقة الوضع النهاري (Light Mode).'
      },
      {
        icon: '🤲',
        title: 'مشاركة الثواب ودعم المطور',
        desc: 'نافذة سريعة لمشاركة أجر التبويب عبر واتساب، تيليجرام، وتويتر، مع خيارات لدعم استمرار وتطوير المشروع عبر PayPal و Buy Me a Coffee.'
      }
    ];

    bodyEl.innerHTML = items.map(it => `
      <div class="whats-new-item">
        <div class="whats-new-icon">${it.icon}</div>
        <div class="whats-new-info">
          <h4>${it.title}</h4>
          <p>${it.desc}</p>
        </div>
      </div>
    `).join('');
  }

  // ─── SURAH & AYAH PICKER / AUTOPLAY ─────────────────────────────────────────

  updateAutoplayUI(enabled) {
    const btn = document.getElementById('audio-autoplay-btn');
    const badge = document.getElementById('autoplay-badge');
    if (btn) btn.classList.toggle('active', !!enabled);
    if (badge) badge.textContent = enabled ? 'إكمال' : 'آية';
  }

  async toggleAutoPlaySurah() {
    this.autoPlaySurah = !this.autoPlaySurah;
    this.updateAutoplayUI(this.autoPlaySurah);
    await SettingsModule.setSetting('autoPlaySurah', this.autoPlaySurah);
    showToast(this.autoPlaySurah ? 'سيتم إكمال السورة تلقائياً' : 'سيتم تشغيل الآية الحالية فقط', 'info', 2000);
  }

  /**
   * Load and display a specific ayah, optionally starting its recitation.
   */
  async loadSpecificAyah(surahNumber, ayahNumber, { autoPlay = false, keepPlaying = false } = {}) {
    try {
      const verse = await QuranModule.fetchAyahBySurah(surahNumber, ayahNumber);
      if (!verse) throw new Error('empty verse');

      if (!keepPlaying) this.stopAudio();
      this.currentVerse = verse;
      this.renderVerse(verse);

      if (autoPlay) await this.playAudioInternal();
    } catch (err) {
      console.error('loadSpecificAyah failed:', err);
      showToast('تعذر تحميل الآية المطلوبة', 'error');
      if (keepPlaying) this.stopAudio();
    }
  }

  /**
   * Gapless-feeling move to the next ayah during continuous recitation:
   * start the audio first (it was preloaded), and fill in the text as soon as it is ready.
   */
  async advanceToAyah(surahNumber, ayahNumber) {
    const meta = QuranModule.getSurah(surahNumber);
    this.currentVerse = {
      number: meta.startVerse + ayahNumber - 1,
      numberInSurah: ayahNumber,
      text: '',
      surah: { number: meta.number, name: meta.nameArabic, englishName: meta.nameEnglish, numberOfAyahs: meta.totalVerses },
      revelationPlace: meta.revelationPlace
    };

    const playing = this.playAudioInternal();

    QuranModule.fetchAyahBySurah(surahNumber, ayahNumber).then((verse) => {
      if (verse && this.currentVerse && this.currentVerse.number === verse.number) {
        this.currentVerse = verse;
        this.renderVerse(verse);
      }
    }).catch(() => {});

    await playing;
  }

  /** Download the next ayah's audio in the background so it starts instantly. */
  preloadNextAyah() {
    if (!this.autoPlaySurah || !this.currentVerse?.surah) return;
    const { surah, numberInSurah, number } = this.currentVerse;
    if (numberInSurah >= surah.numberOfAyahs) return;

    QuranModule.prefetchSurah?.(surah.number);
    const reciterId = SettingsModule.getSetting('reciter') || 'ar.alafasy';
    const info = QuranModule.getVerseAudioUrls(reciterId, surah.number, numberInSurah + 1, number + 1);
    this._preloadAudio = new Audio();
    this._preloadAudio.preload = 'auto';
    this._preloadAudio.src = info.primary;
  }

  openSurahPicker() {
    const modal = document.getElementById('surah-picker-modal');
    if (!modal) return;

    const search = document.getElementById('picker-search-input');
    if (search) search.value = '';
    this.pickerFilter = 'all';
    document.querySelectorAll('.sp-chip').forEach((c) => c.classList.toggle('active', c.dataset.filter === 'all'));
    this.filterSurahGrid();

    this.setPickerSelection(this.currentVerse?.surah?.number || 1, this.currentVerse?.numberInSurah || 1, true);

    modal.style.display = 'flex';
    search?.focus();
  }

  closeSurahPicker() {
    const modal = document.getElementById('surah-picker-modal');
    if (modal) modal.style.display = 'none';
  }

  /**
   * Select a surah/ayah in the picker. Rebuilds the ayah grid only when the surah changes.
   */
  setPickerSelection(surahNumber, ayahNumber = 1, scroll = false) {
    const surah = QuranModule.getSurah(surahNumber);
    const ayah = Math.min(Math.max(1, Number(ayahNumber) || 1), surah.totalVerses);
    const surahChanged = this.pickerSurah !== surah.number;
    this.pickerSurah = surah.number;
    this.pickerAyah = ayah;

    if (surahChanged || scroll) {
      document.querySelectorAll('.sp-row').forEach((row) => {
        const on = Number(row.dataset.surah) === surah.number;
        row.classList.toggle('selected', on);
        row.setAttribute('aria-selected', String(on));
        if (on) row.scrollIntoView({ block: 'nearest' });
      });

      const nameEl = document.getElementById('sp-selected-name');
      const metaEl = document.getElementById('sp-selected-meta');
      if (nameEl) nameEl.textContent = `سورة ${surah.nameArabic}`;
      if (metaEl) metaEl.textContent = `${surah.revelationPlace} • ${toArabicNumerals(surah.totalVerses)} آية • ${surah.nameEnglish}`;

      const grid = document.getElementById('picker-ayah-grid');
      if (grid) {
        const frag = document.createDocumentFragment();
        for (let i = 1; i <= surah.totalVerses; i++) {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'sp-ayah';
          b.dataset.ayah = String(i);
          b.textContent = toArabicNumerals(i);
          frag.appendChild(b);
        }
        grid.replaceChildren(frag);
      }
      const input = document.getElementById('picker-ayah-input');
      if (input) input.max = String(surah.totalVerses);
    }

    const input = document.getElementById('picker-ayah-input');
    if (input && Number(input.value) !== ayah) input.value = String(ayah);
    document.querySelectorAll('.sp-ayah').forEach((b) => {
      const on = Number(b.dataset.ayah) === ayah;
      b.classList.toggle('selected', on);
      if (on && scroll) b.scrollIntoView({ block: 'center' });
    });
  }

  filterSurahGrid() {
    const q = (document.getElementById('picker-search-input')?.value || '').trim().toLowerCase();
    const type = this.pickerFilter || 'all';
    let visible = 0;
    document.querySelectorAll('.sp-row').forEach((row) => {
      const match = (!q || row.dataset.search.includes(q)) && (type === 'all' || row.dataset.type === type);
      row.style.display = match ? '' : 'none';
      if (match) visible++;
    });
    const count = document.getElementById('surah-grid-count');
    if (count) count.textContent = `${toArabicNumerals(visible)} سورة`;
    const clear = document.getElementById('picker-search-clear');
    if (clear) clear.style.display = q ? 'flex' : 'none';
  }

  initSurahPicker() {
    const list = document.getElementById('surahs-grid-container');
    if (!list) return;

    const frag = document.createDocumentFragment();
    QuranModule.getAllSurahs().forEach((s) => {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'sp-row';
      row.setAttribute('role', 'option');
      row.dataset.surah = String(s.number);
      row.dataset.type = s.revelationPlace;
      row.dataset.search = `${s.nameArabic} ${s.nameEnglish} ${s.number}`.toLowerCase();

      const num = document.createElement('span');
      num.className = 'sp-num';
      num.textContent = toArabicNumerals(s.number);

      const names = document.createElement('span');
      names.className = 'sp-names';
      const ar = document.createElement('span');
      ar.className = 'sp-name-ar';
      ar.textContent = s.nameArabic;
      const en = document.createElement('span');
      en.className = 'sp-name-en';
      en.textContent = s.nameEnglish;
      names.append(ar, en);

      const meta = document.createElement('span');
      meta.className = 'sp-meta';
      const type = document.createElement('span');
      type.className = `sp-type ${s.revelationPlace === 'مكية' ? 'makki' : 'madani'}`;
      type.textContent = s.revelationPlace;
      const verses = document.createElement('span');
      verses.className = 'sp-verses';
      verses.textContent = `${toArabicNumerals(s.totalVerses)} آية`;
      meta.append(type, verses);

      row.append(num, names, meta);
      frag.appendChild(row);
    });
    list.replaceChildren(frag);

    list.addEventListener('click', (e) => {
      const row = e.target.closest('.sp-row');
      if (row) this.setPickerSelection(Number(row.dataset.surah), 1);
    });
    list.addEventListener('dblclick', (e) => {
      if (e.target.closest('.sp-row')) document.getElementById('btn-apply-surah-picker')?.click();
    });

    document.getElementById('picker-ayah-grid')?.addEventListener('click', (e) => {
      const b = e.target.closest('.sp-ayah');
      if (b) this.setPickerSelection(this.pickerSurah, Number(b.dataset.ayah));
    });
    document.getElementById('picker-ayah-grid')?.addEventListener('dblclick', (e) => {
      if (e.target.closest('.sp-ayah')) document.getElementById('btn-apply-surah-picker')?.click();
    });

    const ayahInput = document.getElementById('picker-ayah-input');
    ayahInput?.addEventListener('input', () => {
      if (ayahInput.value !== '') this.setPickerSelection(this.pickerSurah, Number(ayahInput.value), true);
    });
    ayahInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') document.getElementById('btn-apply-surah-picker')?.click();
    });
    document.getElementById('sp-ayah-prev')?.addEventListener('click', () => this.setPickerSelection(this.pickerSurah, this.pickerAyah - 1, true));
    document.getElementById('sp-ayah-next')?.addEventListener('click', () => this.setPickerSelection(this.pickerSurah, this.pickerAyah + 1, true));

    const search = document.getElementById('picker-search-input');
    search?.addEventListener('input', () => this.filterSurahGrid());
    search?.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      const first = [...document.querySelectorAll('.sp-row')].find((r) => r.style.display !== 'none');
      if (first) this.setPickerSelection(Number(first.dataset.surah), 1, true);
    });
    document.getElementById('picker-search-clear')?.addEventListener('click', () => {
      if (search) search.value = '';
      this.filterSurahGrid();
      search?.focus();
    });

    document.getElementById('sp-filters')?.addEventListener('click', (e) => {
      const chip = e.target.closest('.sp-chip');
      if (!chip) return;
      this.pickerFilter = chip.dataset.filter;
      document.querySelectorAll('.sp-chip').forEach((c) => c.classList.toggle('active', c === chip));
      this.filterSurahGrid();
    });

    const modal = document.getElementById('surah-picker-modal');
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) this.closeSurahPicker();
    });
    document.getElementById('btn-close-surah-picker')?.addEventListener('click', () => this.closeSurahPicker());
    document.getElementById('btn-cancel-surah-picker')?.addEventListener('click', () => this.closeSurahPicker());

    document.getElementById('btn-apply-surah-picker')?.addEventListener('click', async () => {
      const { pickerSurah, pickerAyah } = this;
      this.closeSurahPicker();
      await this.loadSpecificAyah(pickerSurah, pickerAyah);
    });
    document.getElementById('btn-play-selected-verse')?.addEventListener('click', async () => {
      const { pickerSurah, pickerAyah } = this;
      this.closeSurahPicker();
      await this.loadSpecificAyah(pickerSurah, pickerAyah, { autoPlay: true });
    });

    this.pickerFilter = 'all';
    this.setPickerSelection(1, 1);
  }

  // ─── LISTEN BUTTON: LISTEN → PAUSE → CONTINUE ───────────────────────────────

  setAudioButtonState(state) {
    this.currentAudioState = state;
    const btn = document.getElementById('btn-audio');
    const label = document.getElementById('btn-audio-label');
    const icon = document.getElementById('btn-audio-icon');
    if (!btn) return;

    const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
    const PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>';
    const SPIN = '<svg class="spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M21 12a9 9 0 1 1-6.2-8.55"/></svg>';
    const isEn = (SettingsModule.getSetting('uiLanguage') || 'ar') === 'en';
    const statesAr = {
      idle: ['استماع', PLAY, 'تشغيل التلاوة'],
      loading: ['جارٍ التحميل', SPIN, 'جارٍ تحميل التلاوة'],
      playing: ['إيقاف مؤقت', PAUSE, 'إيقاف التلاوة مؤقتاً'],
      paused: ['متابعة', PLAY, 'متابعة التلاوة']
    };
    const statesEn = {
      idle: ['Listen', PLAY, 'Play Recitation'],
      loading: ['Loading...', SPIN, 'Loading Recitation'],
      playing: ['Pause', PAUSE, 'Pause Recitation'],
      paused: ['Resume', PLAY, 'Resume Recitation']
    };
    const states = isEn ? statesEn : statesAr;
    const [text, svg, aria] = states[state] || states.idle;

    if (label) label.textContent = text;
    if (icon) icon.innerHTML = svg;
    btn.setAttribute('aria-label', aria);
    btn.title = aria;
    btn.classList.toggle('audio-playing', state === 'playing');
    btn.classList.toggle('audio-paused', state === 'paused');
    btn.classList.toggle('audio-loading', state === 'loading');
    btn.classList.toggle('active', state !== 'idle');
    if (state === 'idle') btn.style.setProperty('--audio-progress', '0%');
  }

  // ─── SHARE THAWAB & SUPPORT FOOTER ──────────────────────────────────────────

  initSupportFooter() {
    const toggle = document.getElementById('btn-support-toggle');
    const popover = document.getElementById('support-popover');
    const shareBtn = document.getElementById('btn-share-thawab');

    const bindLink = (id, url) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (url) {
        el.href = url;
      } else {
        el.addEventListener('click', (e) => {
          e.preventDefault();
          showToast('هذا الرابط لم يُضبط بعد (js/config.js)', 'info');
        });
      }
    };

    bindLink('link-bmc', SUPPORT_CONFIG.buyMeACoffee);
    bindLink('link-paypal', SUPPORT_CONFIG.paypal);
    bindLink('link-github', SUPPORT_CONFIG.github);
    bindLink('link-linkedin', SUPPORT_CONFIG.linkedin);

    const emailEl = document.getElementById('link-email');
    if (emailEl && SUPPORT_CONFIG.email) {
      emailEl.href = `mailto:${SUPPORT_CONFIG.email}`;
      const t = document.getElementById('link-email-text');
      if (t) t.textContent = SUPPORT_CONFIG.email;
    }

    [['link-github', SUPPORT_CONFIG.github], ['link-linkedin', SUPPORT_CONFIG.linkedin]].forEach(([id, url]) => {
      const el = document.getElementById(id);
      if (el && url) {
        el.href = url;
        el.hidden = false;
      }
    });

    const siteEl = document.getElementById('link-website');
    if (siteEl && SUPPORT_CONFIG.website) {
      siteEl.href = SUPPORT_CONFIG.website;
      siteEl.hidden = false;
    }

    const closePopover = () => {
      if (!popover) return;
      popover.hidden = true;
      toggle?.setAttribute('aria-expanded', 'false');
    };

    toggle?.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = popover.hidden;
      popover.hidden = !willOpen;
      toggle.setAttribute('aria-expanded', String(willOpen));
    });
    document.addEventListener('click', (e) => {
      if (popover && !popover.hidden && !popover.contains(e.target)) closePopover();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closePopover();
    });

    shareBtn?.addEventListener('click', (e) => {
      e.preventDefault();
      const shareModal = document.getElementById('share-thawab-modal');
      if (shareModal) {
        this.openShareThawabModal();
      } else {
        const text = SUPPORT_CONFIG.shareUrl
          ? `${SUPPORT_CONFIG.shareText}\n${SUPPORT_CONFIG.shareUrl}`
          : SUPPORT_CONFIG.shareText;
        navigator.clipboard.writeText(text)
          .then(() => showToast('تم نسخ رسالة المشاركة — انشرها لتنال الثواب 🤲', 'success'))
          .catch(() => showToast('تعذر نسخ الرسالة', 'error'));
      }
    });

    const supportBtn = document.getElementById('btn-support-toggle');
    supportBtn?.addEventListener('click', (e) => {
      const supportModal = document.getElementById('support-modal');
      if (supportModal) {
        e.preventDefault();
        e.stopPropagation();
        this.openSupportModal();
      }
    });
  }

  // ─── THEME LIST & QUICK-LINKS SOURCE (SETTINGS) ─────────────────────────────

  updateThemeListVisibility() {
    const source = SettingsModule.getSetting('bgSource') || 'pixabay_nature';
    const box = document.getElementById('bg-presets-container');
    if (box) box.style.display = source.startsWith('pixabay_') ? 'none' : '';
  }

  bindThemeAndQuickLinkSettings() {
    // Royal themes (list)
    const options = document.querySelectorAll('.theme-option');
    const saved = SettingsModule.getSetting('bgPreset') || 'royal_gold';
    const mark = (key) => options.forEach((o) => {
      const on = o.getAttribute('data-bg') === key;
      o.classList.toggle('active', on);
      o.setAttribute('aria-checked', String(on));
    });
    mark(saved);

    options.forEach((opt) => {
      opt.addEventListener('click', async () => {
        const key = opt.getAttribute('data-bg');
        mark(key);
        await SettingsModule.setSetting('bgPreset', key);
        await SettingsModule.setSetting('bgSource', 'gradient');
        const sel = document.getElementById('setting-bg-source');
        if (sel) sel.value = 'gradient';
        this.updateThemeListVisibility();
        await this.applyBackground();
      });
    });
    this.updateThemeListVisibility();

    // Background Blur slider
    const blurSlider = document.getElementById('setting-bg-blur');
    const blurVal = document.getElementById('setting-bg-blur-val');
    if (blurSlider) {
      const savedBlur = SettingsModule.getSetting('bgBlur') || 0;
      blurSlider.value = savedBlur;
      if (blurVal) blurVal.textContent = `${savedBlur}px`;
      document.documentElement.style.setProperty('--bg-blur', `${savedBlur}px`);
      blurSlider.addEventListener('input', async (e) => {
        const val = parseInt(e.target.value, 10) || 0;
        if (blurVal) blurVal.textContent = `${val}px`;
        document.documentElement.style.setProperty('--bg-blur', `${val}px`);
        await SettingsModule.setSetting('bgBlur', val);
      });
    }

    // Quick links source
    const srcSelect = document.getElementById('setting-quick-links-source');
    if (srcSelect) {
      srcSelect.value = SettingsModule.getSetting('quickLinksSource') || 'custom';
      srcSelect.addEventListener('change', async (e) => {
        await SettingsModule.setSetting('quickLinksSource', e.target.value);
        await this.loadQuickLinks();
      });
    }

    // Refresh "recent tabs" when the user returns to this tab
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && SettingsModule.getSetting('quickLinksSource') !== 'custom') this.loadQuickLinks();
    });

    // 15-minute prayer reminder
    const soonToggle = document.getElementById('setting-prayer-soon-notification');
    if (soonToggle) {
      soonToggle.checked = SettingsModule.getSetting('prayerSoonNotification') !== false;
      soonToggle.addEventListener('change', async (e) => {
        await SettingsModule.setSetting('prayerSoonNotification', e.target.checked);
        chrome.runtime?.sendMessage?.({ action: 'refreshPrayerAlarms' });
        showToast(e.target.checked ? 'تم تفعيل التنبيه قبل الأذان بـ ١٥ دقيقة' : 'تم تعطيل التنبيه قبل الأذان', 'info');
      });
    }
  }

  // ─── GENERAL UI EVENT BINDINGS ──────────────────────────────────────────────

  bindEvents() {
    // Weather widget interactions
    const weatherWidget = document.getElementById('weather-widget');
    const weatherPopover = document.getElementById('weather-popover');
    if (weatherWidget) {
      weatherWidget.addEventListener('click', (e) => {
        e.stopPropagation();
        if (weatherPopover) {
          weatherPopover.hidden = !weatherPopover.hidden;
        }
      });
      weatherWidget.addEventListener('contextmenu', async (e) => {
        e.preventDefault();
        await this.refreshWeather(true);
      });
    }
    document.addEventListener('click', (e) => {
      if (weatherWidget && weatherPopover && !weatherPopover.hidden) {
        if (!weatherWidget.contains(e.target)) {
          weatherPopover.hidden = true;
        }
      }
    });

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
        this.updateThemeListVisibility();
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
        this.refreshWeather(true);
        showToast(lang === 'ar' ? 'تم تغيير لغة الواجهة' : 'Interface language updated', 'success');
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

    // Continue-surah toggle
    const autoPlayToggle = document.getElementById('setting-auto-play-surah');
    if (autoPlayToggle) {
      autoPlayToggle.checked = SettingsModule.getSetting('autoPlaySurah') !== false;
      autoPlayToggle.addEventListener('change', async (e) => {
        this.autoPlaySurah = e.target.checked;
        await SettingsModule.setSetting('autoPlaySurah', e.target.checked);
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
        // Show Weather toggle
    const toggleWeather = document.getElementById('setting-show-weather');
    if (toggleWeather) {
      toggleWeather.checked = SettingsModule.getSetting('showWeather') !== false;
      toggleWeather.addEventListener('change', async (e) => {
        await SettingsModule.setSetting('showWeather', e.target.checked);
        const widget = document.getElementById('weather-widget');
        if (widget) widget.style.display = e.target.checked ? 'inline-flex' : 'none';
        if (e.target.checked) this.initWeather();
      });
    }

    // Weather Unit select
    const selectWeatherUnit = document.getElementById('setting-weather-unit');
    if (selectWeatherUnit) {
      selectWeatherUnit.value = SettingsModule.getSetting('weatherUnit') || 'c';
      selectWeatherUnit.addEventListener('change', async (e) => {
        await SettingsModule.setSetting('weatherUnit', e.target.value);
        if (WeatherModule.currentData) {
          this.renderWeather(WeatherModule.currentData);
        }
      });
    }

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

    this.bindThemeAndQuickLinkSettings();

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
