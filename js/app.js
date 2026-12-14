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

import { localizedPlace } from './place.js';
import SettingsModule, { BG_GRADIENTS, THEMES } from './settings.js';
import PrayerModule, { PRAYER_NAMES_AR, CALCULATION_METHODS } from './prayer.js';
import QuranModule from './quran.js';
import { JUZ_STARTS, juzOf } from '../data/surahs.js';
import { ABRepeat } from './abRepeat.js';
import { checkForUpdate, getUpdateStatus, applyUpdate } from './updateChecker.js';
import { shouldShowWelcome, showWelcomeGuide } from './welcome.js';
import AzkarModule from './azkar.js';
import PixabayModule from './pixabay.js';
import WeatherModule from './weather.js';
import { SUPPORT_CONFIG, AZAN_AUDIO_URLS, AZAN_VOICES } from './config.js';
import { azanLabel } from './azan_names.js';
import { surahLabel } from './surah_names.js';
import { GaplessQuranPlayer } from './gaplessPlayer.js';
import { SurahStreamPlayer } from './streamPlayer.js';
import { buildExtraLocales, intlLocale, defaultTranslationFor } from './i18n_extra.js';
import { RUNTIME_LOCALES } from './i18n_full.js';
import { HI_LOCALE } from './i18n_hi.js';

const SOON_THRESHOLD_SEC = 15 * 60;
const URGENT_THRESHOLD_SEC = 5 * 60;
const QUICK_LINKS_LIMIT = 8;
/** Five named text sizes; the slider value is the index into these steps. */
const UI_FONT_STEPS = [0.85, 0.9, 1, 1.15, 1.3];
const VERSE_FONT_STEPS = [0.8, 0.9, 1, 1.3, 1.6];
const FONT_SIZE_NAMES = {
  ar: ["صغير جداً","صغير","متوسط","كبير","كبير جداً"],
  en: ["Very small","Small","Medium","Large","Very large"],
  fr: ["Très petit","Petit","Moyen","Grand","Très grand"],
  tr: ["Çok küçük","Küçük","Orta","Büyük","Çok büyük"],
  ur: ["بہت چھوٹا","چھوٹا","درمیانہ","بڑا","بہت بڑا"],
  id: ["Sangat kecil","Kecil","Sedang","Besar","Sangat besar"],
  es: ["Muy pequeño","Pequeño","Mediano","Grande","Muy grande"],
  de: ["Sehr klein","Klein","Mittel","Groß","Sehr groß"],
  ru: ["Очень мелкий","Мелкий","Средний","Крупный","Очень крупный"],
  hi: ["बहुत छोटा","छोटा","मध्यम","बड़ा","बहुत बड़ा"]
};
const fontSizeName = (idx) => (FONT_SIZE_NAMES[(SettingsModule.getSetting('uiLanguage') || 'ar')] || FONT_SIZE_NAMES.en)[idx];
const nearestStep = (steps, v) => steps.reduce((best, s, i) => (Math.abs(s - v) < Math.abs(steps[best] - v) ? i : best), 0);

/** Header / footer items the user can switch on individually (no need to show the whole bar). */
const BAR_ITEMS = {
  header: [
    { key: 'hdrDates', ids: ['hijri-date', 'gregorian-date'], label: 'barItemDates' },
    { key: 'hdrTheme', ids: ['btn-theme-mode'], label: 'barItemTheme' },
    { key: 'hdrRefresh', ids: ['btn-refresh-bg'], label: 'barItemRefresh' },
    { key: 'hdrLove', ids: ['btn-love-bg'], label: 'barItemLove' }
  ],
  footer: [
    { key: 'ftrWhatsNew', ids: ['btn-whats-new-top'], label: 'barItemWhatsNew' },
    { key: 'ftrSupport', ids: ['btn-support-toggle'], label: 'barItemSupport' },
    { key: 'ftrShare', ids: ['btn-share-thawab'], label: 'barItemShare' },
    { key: 'ftrQuick', ids: ['btn-azkar', 'btn-bookmarks'], label: 'barItemQuick' },
    { key: 'ftrWeather', ids: ['footer-weather'], label: 'barItemWeather' }
  ]
};

// Eastern Arabic numerals mapping
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

/** Escape untrusted text before it is placed into innerHTML. */
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

/** Digits for clock / prayer times / countdown: Arabic UI honours the 'numeralStyle' setting (arabic | latin). */
function clockDigits(str, lang) {
  if (lang !== 'ar') return str;
  const style = SettingsModule.getSetting('numeralStyle') || 'arabic';
  return style === 'latin' ? String(str) : toArabicNumerals(str);
}

function toArabicNumerals(num) {
  if (num === null || num === undefined) return '';
  return String(num).replace(/[0-9]/g, (d) => ARABIC_DIGITS[d]);
}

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
    surahPickerTitle: 'اختيار السورة والآية',
    labelAutoPlaySurah: 'إكمال السورة تلقائياً (التلاوة المستمرة)',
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
    weatherToday: 'اليوم',
    weatherMore: 'مزيد من التفاصيل',
    weatherFeels: 'المحسوسة',
    weatherTooltipHum: 'الرطوبة',
    weatherTooltipWind: 'الرياح',
    weatherTooltipUv: 'مؤشر UV',
    weatherTooltipVis: 'الرؤية',
    weatherTooltipPressure: 'الضغط',
    weatherTooltipPeriod: 'الفترة',
    weatherLiveSource: 'طقس حي • WeatherAPI',
    weatherAutoRefresh: 'تحديث تلقائي',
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
    groupAudio: 'القارئ والتلاوة (١٢٨ قارئاً)',
    groupPrayer: 'مواقيت الصلاة والأذان (١٢ طريقة)',
    groupLocation: 'الموقع الجغرافي',
    groupDisplay: 'تخصيص الواجهة والعرض',
    groupThemes: 'المظهر والخلفيات',
    groupNotifications: 'الإشعارات والتنبيهات',
    groupAbout: 'التحديثات والمصادر',
    labelUiLang: 'لغة الواجهة',
    labelTranslation: 'ترجمة معاني القرآن (+40 لغة)',
    labelThemeMode: 'نمط الإضاءة',
    labelBgSource: 'نوع ومصدر الخلفية',
    labelBgBlur: 'تغبيش الخلفية',
    labelBgPreset: 'الثيمات الملكية (عند اختيار التدرجات)',
    btnRefreshBgSettings: 'تغيير الخلفية الآن',
    labelReciter: 'القارئ الصوتي (تلاوات عالية الجودة - ١٢٨ قارئاً)',
    labelAudioRepeat: 'تكرار التلاوة (لحفظ القرآن)',
    labelAzanVoice: 'صوت الأذان للتنبيهات (٤٦ صوتاً)',
    labelCalcMethod: 'طريقة حساب مواقيت الصلاة',
    labelMadhab: 'المذهب الفقهي (حساب صلاة العصر)',
    labelSoonAlert: 'تنبيهات اقتراب الصلاة (قبل الأذان بـ ١٥ و ٥ دقائق)',
    labelPrayerAlert: 'تنبيه وقت الأذان (إشعار عند دخول الوقت)',
    labelAzanSound: 'تشغيل صوت الأذان في المتصفح تلقائياً عند دخول الوقت',
    labelTimeFormat: 'تنسيق عرض الوقت',
    labelShowClock: 'إظهار الساعة',
    labelShowSeconds: 'إظهار الثواني',
    labelShowCountdown: 'إظهار عداد الصلاة القادمة',
    labelShowPrayerBar: 'إظهار شريط مواقيت الصلاة',
    labelShowPrayerTimes: 'إظهار الساعة تحت أسماء الصلوات',
    labelShowPrayerNames: 'إظهار أسماء الصلوات',
    labelShowHeader: 'إظهار الشريط العلوي (التاريخ والمظهر)',
    labelUiFont: 'حجم خط الواجهة',
    labelVerseFont: 'حجم خط الآية',
    labelShowFooter: 'إظهار الشريط السفلي (الأزرار)',
    labelShowBismillah: 'إظهار البسملة في الآيات',
    labelShowWeather: 'إظهار حالة الطقس (Weather)',
    labelWeatherUnit: 'وحدة درجة الحرارة',
    labelShowQuickLinks: 'إظهار الروابط السريعة',
    labelQuickLinksSource: 'مصدر الروابط السريعة',
    labelAutoVerse: 'آية جديدة تلقائياً مع كل تبويب',
    labelAzkarNotification: 'تنبيه أذكار الصباح والمساء',
    labelLocation: 'موقعي الجغرافي',
    btnDetectLocation: 'تحديد موقعي التلقائي',
    darkMode: 'الوضع الليلي 🌙',
    lightMode: 'الوضع النهاري ☀️',
    aboutBrand: 'Athar TAB',
    aboutVersion: 'الإصدار ١.١.٥',
    aboutDesc: 'لوحة تبويب إسلامية متميزة تُلهمك بآيات من الذكر الحكيم مع كل تبويب جديد، مع مواقيت دقيقة للصلاة وأذكار يومية وتلاوات عذبة.',
    shareVerseModalTitle: 'مشاركة الآية الكريمة',
    btnCopyVerse: 'نسخ الآية الكريمة',
    btnShareVerseSystem: 'مشاركة سريعة عبر النظام',
    shareModalTitle: 'انشر تؤجر — شارك الثواب',
    shareModalHadith: '«مَنْ دَلَّ عَلَى خَيْرٍ فَلَهُ مِثْلُ أَجْرِ فَاعِلِهِ»',
    shareModalIntro: 'ساهم في نشر كتاب الله والأذكار اليومية ليكون لك أجر كل من قرأ آية أو سبّح بحمد ربه صدقةً جارية.',
    shareLinkLabel: 'رابط الإضافة:',
    btnCopyLink: 'نسخ الرابط',
    supportModalTitle: 'ادعم مشروع أثر تاب (Athar TAB)',
    supportModalDesc: 'مشروع أثر تاب هو عمل إسلامي خالص صدقة جارية، مجاني وبدون أي إعلانات. مساهمتك تساعدنا على توفير خوادم سريعة لتلاوات القرآن، وتطوير ميزات جديدة مستمرة.',
    surahPickerSearch: 'ابحث باسم السورة، أو بآية (٢:٢٥٥ أو البقرة ٢٥٥)، أو بجزء (جزء ٥)...',
    surahPickerSearch: 'ابحث باسم السورة (مثلاً: البقرة، الكهف، يس، الملك)...',
    btnCancel: 'إلغاء',
    btnListenDirect: 'استماع مباشر',
    btnShowVerse: 'عرض الآية',
    pickerAutoplay: 'تلاوة مستمرة',
    customZikrTitle: 'إضافة ذكر أو دعاء مخصص',
    customZikrTextPlaceholder: 'أدخل نص الذكر أو الدعاء الذي تود المداومة عليه...',
    customZikrCountPlaceholder: 'العدد',
    customZikrRefPlaceholder: 'مثال: دعاء الرزق / التيسير',
    btnSaveDua: 'حفظ الذكر',
    whatsNewTitle: 'ما الجديد في أثر تاب',
    btnClose: 'إغلاق',
    testAzanTitle: 'استمع لنموذج الأذان',
    locationDefault: 'مكة المكرمة (افتراضي)',
    locationDetected: 'تم تحديد موقعك بدقة',
    locationDetecting: 'جارٍ التحديد...',
    locationUnsupported: 'تحديد الموقع الجغرافي غير مدعوم في هذا المتصفح',
    noTranslationOption: 'بدون ترجمة (عربي فقط)',
    langOptgroups: ['الإنجليزية (English)', 'اللغات الأوروبية', 'اللغات الآسيوية والإفريقية'],
    repeatOptions: {
      '1': 'مرة واحدة (بدون تكرار)',
      '3': '٣ مرات',
      '5': '٥ مرات',
      '10': '١٠ مرات',
      infinite: 'تكرار لا نهائي (وضع التحفيظ)'
    },
    calcMethodOptions: {
      '4': 'جامعة أم القرى - مكة المكرمة',
      '3': 'رابطة العالم الإسلامي',
      '5': 'الهيئة المصرية العامة للمساحة',
      '2': 'الجمعية الإسلامية لأمريكا الشمالية (ISNA)',
      '1': 'جامعة العلوم الإسلامية - كراتشي',
      '8': 'منطقة الخليج العربي',
      '9': 'وزارة الأوقاف والشؤون الإسلامية - الكويت',
      '10': 'وزارة الأوقاف والشؤون الإسلامية - قطر',
      '11': 'مجلس أوغاما الإسلامي - سنغافورة',
      '12': 'اتحاد المنظمات الإسلامية - فرنسا',
      '13': 'رئاسة الشؤون الدينية (ديانت) - تركيا',
      '14': 'الإدارة الروحية لمسلمي روسيا'
    },
    weatherUnitOptions: {
      c: 'درجة مئوية (°C)',
      f: 'فهرنهايت (°F)'
    },
    quickLinksSourceOptions: {
      custom: 'روابطي المخصصة',
      recent: 'آخر التبويبات المفتوحة',
      top: 'الأكثر زيارة'
    },
    bgSourceOptions: {
      gradient: 'التدرجات الملكية الفاخرة',
      pixabay_nature: 'صور طبيعة فائقة الدقة',
      pixabay_islamic: 'معالم ومساجد إسلامية',
      pixabay_all: 'خليط طبيعة وإسلامي'
    },
    themeListAria: 'الثيمات الملكية',
    themeNames: {
      royal_gold: 'ذهبي',
      emerald_mosque: 'أخضر',
      fajr_sky: 'بنفسجي',
      sapphire_mihrab: 'أزرق',
      andalusian_sunset: 'برتقالي',
      madinah_slate: 'رمادي'
    }
  },
  en: {
    surahPickerTitle: 'Select Surah & Ayah',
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
    weatherTooltipFeels: 'Feels like:',
    weatherToday: 'Today',
    weatherMore: 'More details',
    weatherFeels: 'Feels like',
    weatherTooltipHum: 'Humidity',
    weatherTooltipWind: 'Wind',
    weatherTooltipUv: 'UV Index',
    weatherTooltipVis: 'Visibility',
    weatherTooltipPressure: 'Pressure',
    weatherTooltipPeriod: 'Period',
    weatherLiveSource: 'Live Weather • WeatherAPI',
    weatherAutoRefresh: 'Auto Refresh',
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
    groupAudio: 'Reciter & Audio (128 Reciters)',
    groupPrayer: 'Prayer Times & Azan (12 Methods)',
    groupLocation: 'Geographic Location',
    groupDisplay: 'Display & Interface Customization',
    groupThemes: 'Appearance & Themes',
    groupNotifications: 'Notifications & Alerts',
    groupAbout: 'Updates & Resources',
    labelUiLang: 'Interface Language',
    labelTranslation: 'Quran Translation (+40 Languages)',
    labelThemeMode: 'Theme Mode',
    labelBgSource: 'Background Type & Source',
    labelBgBlur: 'Background Blur',
    labelBgPreset: 'Royal Themes (Gradients)',
    btnRefreshBgSettings: 'Change Background Now',
    labelReciter: 'Quran Reciter (128 High-Quality Reciters)',
    labelAudioRepeat: 'Audio Recitation Repeat (Memorization)',
    labelAzanVoice: 'Azan Voice for Notifications (46 Voices)',
    labelCalcMethod: 'Prayer Calculation Method',
    labelMadhab: 'Juristic School (Asr Calculation)',
    labelSoonAlert: 'Pre-Prayer Alerts (15 & 5 mins before)',
    labelPrayerAlert: 'Prayer Time Notification',
    labelAzanSound: 'Play Azan Sound in Browser Automatically',
    labelTimeFormat: 'Time Display Format',
    labelShowClock: 'Show Clock',
    labelShowSeconds: 'Show Seconds',
    labelShowCountdown: 'Show Next Prayer Countdown',
    labelShowPrayerBar: 'Show Prayer Times Bar',
    labelShowPrayerTimes: 'Show times under prayer names',
    labelShowPrayerNames: 'Show prayer names',
    labelShowHeader: 'Show top bar (dates and theme)',
    labelUiFont: 'Interface text size',
    labelVerseFont: 'Verse text size',
    labelShowFooter: 'Show bottom bar (buttons)',
    labelShowBismillah: 'Show Bismillah in Verses',
    labelShowWeather: 'Show Weather Widget',
    labelWeatherUnit: 'Temperature Unit',
    labelShowQuickLinks: 'Show Quick Links',
    labelQuickLinksSource: 'Quick Links Source',
    labelAutoVerse: 'New Verse on Every New Tab',
    labelAzkarNotification: 'Morning & Evening Azkar Alerts',
    labelAutoPlaySurah: 'Continuous Recitation',
    labelLocation: 'My Geographical Location',
    btnDetectLocation: 'Auto-Detect Location',
    darkMode: 'Dark Mode 🌙',
    lightMode: 'Light Mode ☀️',
    aboutBrand: 'Athar TAB',
    aboutVersion: 'Version 1.1.5',
    aboutDesc: 'A distinguished Islamic new tab dashboard inspiring you with Quranic verses on every tab, alongside accurate prayer times, daily azkar, and serene recitations.',
    shareVerseModalTitle: 'Share Holy Verse',
    btnCopyVerse: 'Copy Holy Verse',
    btnShareVerseSystem: 'System Share',
    shareModalTitle: 'Share Thawab — Spread Goodness',
    shareModalHadith: '“Whoever guides someone to goodness will have a reward like one who did it.” [Sahih Muslim]',
    shareModalIntro: 'Help spread the Holy Quran and daily supplications to earn ongoing reward (Sadaqah Jariyah) for everyone who reads or remembers Allah.',
    shareLinkLabel: 'Extension Link:',
    btnCopyLink: 'Copy Link',
    supportModalTitle: 'Support Athar TAB Project',
    supportModalDesc: 'Athar TAB is a completely free, ad-free Islamic project dedicated as continuous charity (Sadaqah Jariyah). Your support helps fund recitation servers and ongoing feature development.',
    surahPickerSearch: 'Search a surah, an ayah (2:255 or Al-Baqarah 255), or a juz (juz 5)...',
    surahPickerSearch: 'Search surah by name (e.g. Al-Baqarah, Al-Kahf, Yasin)...',
    btnCancel: 'Cancel',
    btnListenDirect: 'Listen Now',
    btnShowVerse: 'Display Verse',
    pickerAutoplay: 'Continuous Recitation',
    customZikrTitle: 'Add Custom Dua / Zikr',
    customZikrTextPlaceholder: 'Enter the dua or supplication text you wish to maintain...',
    customZikrCountPlaceholder: 'Count',
    customZikrRefPlaceholder: 'e.g. Dua for Sustenance / Ease',
    btnSaveDua: 'Save Dua',
    whatsNewTitle: "What's New in Athar TAB",
    btnClose: 'Close',
    testAzanTitle: 'Preview Azan Voice',
    locationDefault: 'Makkah (Default)',
    locationDetected: 'Location Detected Accurately',
    locationDetecting: 'Detecting location...',
    locationUnsupported: 'Geolocation is not supported in this browser',
    noTranslationOption: 'No Translation (Arabic Only)',
    langOptgroups: ['English Translations', 'European Languages', 'Asian & African Languages'],
    repeatOptions: {
      '1': 'Once (No Repeat)',
      '3': '3 Times',
      '5': '5 Times',
      '10': '10 Times',
      infinite: 'Infinite Repeat (Memorization Mode)'
    },
    calcMethodOptions: {
      '4': 'Umm Al-Qura University, Makkah',
      '3': 'Muslim World League',
      '5': 'Egyptian General Authority of Survey',
      '2': 'Islamic Society of North America (ISNA)',
      '1': 'University of Islamic Sciences, Karachi',
      '8': 'Gulf Region',
      '9': 'Kuwait (Awqaf Ministry)',
      '10': 'Qatar (Awqaf Ministry)',
      '11': 'Majlis Ugama Islam Singapura, Singapore',
      '12': 'Union Organization Islamic de France (UOIF)',
      '13': 'Diyanet İşleri Başkanlığı, Turkey',
      '14': 'Spiritual Administration of Muslims of Russia'
    },
    weatherUnitOptions: {
      c: 'Celsius (°C)',
      f: 'Fahrenheit (°F)'
    },
    quickLinksSourceOptions: {
      custom: 'My Custom Links',
      recent: 'Recent Open Tabs',
      top: 'Most Visited Sites'
    },
    bgSourceOptions: {
      gradient: 'Royal Luxury Gradients',
      pixabay_nature: 'High-Res Nature Photos',
      pixabay_islamic: 'Islamic Landmarks & Mosques',
      pixabay_all: 'Nature & Islamic Mix'
    },
    themeListAria: 'Royal Themes',
    themeNames: {
      royal_gold: 'Royal Gold',
      emerald_mosque: 'Emerald',
      fajr_sky: 'Violet',
      sapphire_mihrab: 'Sapphire',
      andalusian_sunset: 'Sunset Orange',
      madinah_slate: 'Slate Gray'
    }
  },
  fr: {
    dir: 'ltr',
    appName: 'Athar TAB',
    hijriSuffix: 'H',
    fajr: 'Fajr',
    sunrise: 'Chourouk',
    dhuhr: 'Dhuhr',
    asr: 'Asr',
    maghrib: 'Maghrib',
    isha: 'Isha',
    hour: 'Heures',
    min: 'Minutes',
    sec: 'Secondes',
    toggleTheme: 'Changer le thème',
    refreshBg: 'Changer l’arrière-plan',
    whatsNew: 'Nouveautés',
    settings: 'Paramètres',
    weatherTooltipFeels: 'Ressentie :',
    weatherToday: 'Aujourd’hui',
    weatherMore: 'Plus de détails',
    weatherFeels: 'Ressentie',
    weatherTooltipHum: 'Humidité',
    weatherTooltipWind: 'Vent',
    weatherTooltipUv: 'Indice UV',
    weatherTooltipVis: 'Visibilité',
    weatherTooltipPressure: 'Pression',
    weatherTooltipPeriod: 'Période',
    weatherLiveSource: 'Météo en direct',
    weatherAutoRefresh: 'Actualisation auto',
    listen: 'Écouter',
    surahs: 'Sourates',
    autoplay: 'Lecture continue',
    repeat: 'Répéter',
    tafseer: 'Tafsir',
    bookmark: 'Favoris',
    share: 'Partager',
    tafseerTitle: 'Tafsir du verset',
    shareThawab: 'Partager le bien',
    support: 'Soutenir',
    azkar: 'Invocations',
    bookmarks: 'Favoris',
    azkarTitle: 'Invocations & Adhkar',
    morningTab: 'Matin',
    eveningTab: 'Soir',
    quranicTab: 'Coraniques',
    customTab: 'Mes invocations',
    addDuaBtn: 'Ajouter',
    addFirstDua: '+ Ajouter une invocation',
    bookmarksTitle: 'Versets enregistrés',
    bookmarksEmptyTitle: 'Aucun verset enregistré',
    bookmarksEmptyDesc: 'Cliquez sur l’icône de favori pour enregistrer un verset.',
    settingsTitle: 'Paramètres',
    groupLang: 'Langues & Traduction',
    groupAudio: 'Récitateurs & Audio (128 Récitateurs)',
    groupPrayer: 'Horaires de Prière & Adhan (12 Méthodes)',
    groupLocation: 'Emplacement Géographique',
    groupDisplay: 'Personnalisation de l’Affichage',
    groupThemes: 'Apparence & Thèmes',
    groupNotifications: 'Notifications & Alertes',
    groupAbout: 'Mises à jour & Ressources',
    labelUiLang: 'Langue de l’interface',
    labelTranslation: 'Traduction du Coran',
    labelThemeMode: 'Mode d’affichage',
    labelBgSource: 'Type et source d’arrière-plan',
    labelBgBlur: 'Flou d’arrière-plan',
    labelBgPreset: 'Thèmes royaux (Dégradés)',
    labelReciter: 'Récitateur du Coran (128 Récitateurs)',
    labelAudioRepeat: 'Répétition audio',
    labelAutoPlaySurah: 'Lecture continue de la sourate',
    labelCalcMethod: 'Méthode de calcul',
    labelMadhab: 'Madhab pour Asr',
    labelAzanVoice: 'Voix de l’Adhan (46 Voix)',
    labelTimeFormat: 'Format de l’heure',
    labelShowClock: 'Afficher l’horloge',
    labelShowSeconds: 'Afficher les secondes',
    labelShowCountdown: 'Afficher le compte à rebours',
    labelShowPrayerBar: 'Afficher la barre des prières',
    labelShowPrayerTimes: 'Afficher les heures sous les noms',
    labelShowPrayerNames: 'Afficher les noms des prières',
    labelShowHeader: 'Afficher la barre du haut',
    labelUiFont: 'Taille du texte de l’interface',
    labelVerseFont: 'Taille du texte du verset',
    labelShowFooter: 'Afficher la barre du bas',
    labelShowBismillah: 'Afficher la Basmala',
    labelShowWeather: 'Afficher la météo',
    labelWeatherUnit: 'Unité de température',
    labelShowQuickLinks: 'Raccourcis rapides',
    labelQuickLinksSource: 'Source des raccourcis',
    labelAutoVerse: 'Nouveau verset à chaque onglet',
    labelAzkarNotification: 'Alertes des Azkar du matin et du soir',
    labelSoonAlert: 'Alertes avant la prière (15 & 5 min)',
    labelPrayerAlert: 'Alerte à l’heure de la prière',
    labelAzanSound: 'Adhan automatique dans le navigateur',
    labelLocation: 'Position géographique',
    btnDetectLocation: 'Détection automatique',
    btnRefreshBgSettings: 'Changer l’arrière-plan maintenant',
    darkMode: 'Mode sombre 🌙',
    lightMode: 'Mode clair ☀️',
    aboutBrand: 'Athar TAB',
    aboutVersion: 'Version 1.1.5',
    aboutDesc: 'Tableau de bord islamique avec versets du Coran, horaires de prière et Adhkar.',
    shareVerseModalTitle: 'Partager le verset',
    btnCopyVerse: 'Copier le verset',
    btnShareVerseSystem: 'Partage système',
    shareModalTitle: 'Partager le bien',
    shareModalHadith: '« Quiconque guide vers un bien a la même récompense que celui qui l’a fait. »',
    shareModalIntro: 'Partagez cette extension pour diffuser le Coran et les Adhkar.',
    shareLinkLabel: 'Lien de l’extension :',
    btnCopyLink: 'Copier le lien',
    supportModalTitle: 'Soutenir Athar TAB',
    supportModalDesc: 'Athar TAB est un projet gratuit et sans publicité, en aumône continue.',
    surahPickerTitle: 'Choisir une sourate & un verset',
    surahPickerSearch: 'Rechercher une sourate...',
    btnCancel: 'Annuler',
    btnListenDirect: 'Écouter',
    btnShowVerse: 'Afficher',
    pickerAutoplay: 'Lecture continue',
    customZikrTitle: 'Ajouter une invocation',
    customZikrTextPlaceholder: 'Texte de l’invocation...',
    customZikrCountPlaceholder: 'Répétition',
    customZikrRefPlaceholder: 'Source ou occasion...',
    btnSaveDua: 'Enregistrer',
    whatsNewTitle: 'Nouveautés dans Athar TAB',
    btnClose: 'Fermer',
    testAzanTitle: 'Écouter un aperçu de l’Adhan',
    locationDefault: 'La Mecque (Par défaut)',
    locationDetected: 'Position détectée avec précision',
    locationDetecting: 'Détection en cours...',
    locationUnsupported: 'La géolocalisation n’est pas prise en charge par ce navigateur',
    noTranslationOption: 'Sans traduction (Arabe uniquement)',
    langOptgroups: ['Traductions anglaises', 'Langues européennes', 'Langues asiatiques et africaines'],
    repeatOptions: {
      '1': 'Une fois (Sans répétition)',
      '3': '3 fois',
      '5': '5 fois',
      '10': '10 fois',
      infinite: 'Répétition infinie (Mémorisation)'
    },
    calcMethodOptions: {
      '4': 'Université Umm Al-Qura, La Mecque',
      '3': 'Ligue Islamique Mondiale',
      '5': 'Autorité Générale Égyptienne d’Arpentage',
      '2': 'Société Islamique d’Amérique du Nord (ISNA)',
      '1': 'Université des Sciences Islamiques, Karachi',
      '8': 'Région du Golfe',
      '9': 'Koweït (Ministère des Awqaf)',
      '10': 'Qatar (Ministère des Awqaf)',
      '11': 'Majlis Ugama Islam Singapura, Singapour',
      '12': 'Union des Organisations Islamiques de France (UOIF)',
      '13': 'Diyanet İşleri Başkanlığı, Turquie',
      '14': 'Administration Spirituelle des Musulmans de Russie'
    },
    weatherUnitOptions: {
      c: 'Celsius (°C)',
      f: 'Fahrenheit (°F)'
    },
    quickLinksSourceOptions: {
      custom: 'Mes liens personnalisés',
      recent: 'Onglets récemment ouverts',
      top: 'Sites les plus visités'
    },
    bgSourceOptions: {
      gradient: 'Dégradés Royaux de Luxe',
      pixabay_nature: 'Photos de Nature HD',
      pixabay_islamic: 'Monuments & Mosquées Islamiques',
      pixabay_all: 'Mélange Nature & Islamique'
    },
    themeListAria: 'Thèmes royaux',
    themeNames: {
      royal_gold: 'Or Royal',
      emerald_mosque: 'Émeraude',
      fajr_sky: 'Violet',
      sapphire_mihrab: 'Saphir',
      andalusian_sunset: 'Orange',
      madinah_slate: 'Gris Ardoise'
    }
  },
  tr: {
    dir: 'ltr',
    appName: 'Athar TAB',
    hijriSuffix: 'H',
    fajr: 'İmsak',
    sunrise: 'Güneş',
    dhuhr: 'Öğle',
    asr: 'İkindi',
    maghrib: 'Akşam',
    isha: 'Yatsı',
    hour: 'Saat',
    min: 'Dakika',
    sec: 'Saniye',
    toggleTheme: 'Temayı Değiştir',
    refreshBg: 'Arka Planı Değiştir',
    whatsNew: 'Yenilikler',
    settings: 'Ayarlar',
    weatherTooltipFeels: 'Hissedilen:',
    weatherToday: 'Bugün',
    weatherMore: 'Daha fazla ayrıntı',
    weatherFeels: 'Hissedilen',
    weatherTooltipHum: 'Nem',
    weatherTooltipWind: 'Rüzgar',
    weatherTooltipUv: 'UV İndeksi',
    weatherTooltipVis: 'Görüş',
    weatherTooltipPressure: 'Basınç',
    weatherTooltipPeriod: 'Dönem',
    weatherLiveSource: 'Canlı Hava Durumu',
    weatherAutoRefresh: 'Otomatik Yenileme',
    listen: 'Dinle',
    surahs: 'Sureler',
    autoplay: 'Kesintisiz Okuma',
    repeat: 'Tekrar',
    tafseer: 'Tefsir',
    bookmark: 'Kaydet',
    share: 'Paylaş',
    tafseerTitle: 'Ayet Tefsiri',
    shareThawab: 'Sevabı Paylaş',
    support: 'Destek Ol',
    azkar: 'Zikirler',
    bookmarks: 'Kaydedilenler',
    azkarTitle: 'Zikirler ve Dualar',
    morningTab: 'Sabah Zikirleri',
    eveningTab: 'Akşam Zikirleri',
    quranicTab: 'Kuran Duaları',
    customTab: 'Özel Dualarım',
    addDuaBtn: 'Ekle',
    addFirstDua: '+ İlk Duanı Ekle',
    bookmarksTitle: 'Kaydedilen Ayetler',
    bookmarksEmptyTitle: 'Henüz kaydedilmiş ayet yok',
    bookmarksEmptyDesc: 'Ayet kartındaki kaydet butonuna basarak ayetleri buraya ekleyebilirsiniz.',
    settingsTitle: 'Ayarlar',
    groupLang: 'Diller ve Çeviri',
    groupAudio: 'Kari ve Ses (128 Kari)',
    groupPrayer: 'Namaz Vakitleri & Ezan (12 Yöntem)',
    groupLocation: 'Coğrafi Konum',
    groupDisplay: 'Arayüz ve Görünüm Özelleştirme',
    groupThemes: 'Görünüm ve Temalar',
    groupNotifications: 'Bildirimler ve Uyarılar',
    groupAbout: 'Güncellemeler ve Kaynaklar',
    labelUiLang: 'Arayüz Dili',
    labelTranslation: 'Kuran Meali',
    labelThemeMode: 'Tema Modu',
    labelBgSource: 'Arka Plan Türü ve Kaynağı',
    labelBgBlur: 'Arka Plan Bulanıklığı',
    labelBgPreset: 'Kraliyet Temaları (Gradyanlar)',
    labelReciter: 'Kuran Karisi (128 Kari)',
    labelAudioRepeat: 'Ses Tekrarı',
    labelAutoPlaySurah: 'Sureyi Kesintisiz Tamamla',
    labelCalcMethod: 'Hesaplama Yöntemi',
    labelMadhab: 'İkindi Mezhebi',
    labelAzanVoice: 'Ezan Sesi (46 Ses)',
    labelTimeFormat: 'Saat Formatı',
    labelShowClock: 'Saati Göster',
    labelShowSeconds: 'Saniyeyi Göster',
    labelShowCountdown: 'Geri Sayımı Göster',
    labelShowPrayerBar: 'Vakit Çubuğunu Göster',
    labelShowPrayerTimes: 'Vakit saatlerini isimlerin altında göster',
    labelShowPrayerNames: 'Vakit isimlerini göster',
    labelShowHeader: 'Üst çubuğu göster',
    labelUiFont: 'Arayüz yazı boyutu',
    labelVerseFont: 'Ayet yazı boyutu',
    labelShowFooter: 'Alt çubuğu göster',
    labelShowBismillah: 'Besmeleyi Göster',
    labelShowWeather: 'Hava Durumunu Göster',
    labelWeatherUnit: 'Sıcaklık Birimi',
    labelShowQuickLinks: 'Hızlı Bağlantılar',
    labelQuickLinksSource: 'Bağlantı Kaynağı',
    labelAutoVerse: 'Her Yeni Sekmede Yeni Ayet',
    labelAzkarNotification: 'Sabah ve Akşam Zikir Bildirimleri',
    labelSoonAlert: 'Yaklaşan Vakit Uyarısı (15 & 5 dk)',
    labelPrayerAlert: 'Ezan Vakti Bildirimi',
    labelAzanSound: 'Tarayıcıda Otomatik Ezan Oynatma',
    labelLocation: 'Coğrafi Konum',
    btnDetectLocation: 'Otomatik Konum Belirle',
    btnRefreshBgSettings: 'Arka Planı Şimdi Yenile',
    darkMode: 'Karanlık Mod 🌙',
    lightMode: 'Aydınlık Mod ☀️',
    aboutBrand: 'Athar TAB',
    aboutVersion: 'Sürüm 1.1.5',
    aboutDesc: 'Yeni sekmenizi Kuran ayetleri, namaz vakitleri ve zikirlerle aydınlatan İslami başlangıç sayfası.',
    shareVerseModalTitle: 'Ayeti Paylaş',
    btnCopyVerse: 'Ayeti Kopyala',
    btnShareVerseSystem: 'Sistem Paylaşımı',
    shareModalTitle: 'Sevabı Paylaş',
    shareModalHadith: '«Kim bir hayra vesile olursa, onu yapan gibi ecir alır.»',
    shareModalIntro: 'Kuran-ı Kerim ve zikirlerin yayılmasına vesile olun.',
    shareLinkLabel: 'Eklenti Bağlantısı:',
    btnCopyLink: 'Bağlantıyı Kopyala',
    supportModalTitle: 'Athar TAB’ı Destekleyin',
    supportModalDesc: 'Athar TAB tamamen ücretsiz ve reklamsız bir sadaka-i cariye projesidir.',
    surahPickerTitle: 'Sure ve Ayet Seçin',
    surahPickerSearch: 'Sure ara...',
    btnCancel: 'İptal',
    btnListenDirect: 'Dinle',
    btnShowVerse: 'Göster',
    pickerAutoplay: 'Kesintisiz Okuma',
    customZikrTitle: 'Özel Zikir Ekle',
    customZikrTextPlaceholder: 'Dua veya zikir metni...',
    customZikrCountPlaceholder: 'Tekrar',
    customZikrRefPlaceholder: 'Kaynak veya vesile...',
    btnSaveDua: 'Kaydet',
    whatsNewTitle: 'Athar TAB Yenilikleri',
    btnClose: 'Kapat',
    testAzanTitle: 'Ezan Sesini Dinle',
    locationDefault: 'Mekke (Varsayılan)',
    locationDetected: 'Konum Hassas Şekilde Algılandı',
    locationDetecting: 'Konum belirleniyor...',
    locationUnsupported: 'Bu tarayıcıda coğrafi konum desteklenmiyor',
    noTranslationOption: 'Çeviri Yok (Sadece Arapça)',
    langOptgroups: ['İngilizce Mealler', 'Avrupa Dilleri', 'Asya ve Afrika Dilleri'],
    repeatOptions: {
      '1': 'Bir kez (Tekrarsız)',
      '3': '3 Kez',
      '5': '5 Kez',
      '10': '10 Kez',
      infinite: 'Sonsuz Tekrar (Ezber Modu)'
    },
    calcMethodOptions: {
      '4': 'Ümmü’l-Kura Üniversitesi, Mekke',
      '3': 'Dünya İslam Birliği (MWL)',
      '5': 'Mısır Genel Kadastro Kurumu',
      '2': 'Kuzey Amerika İslam Toplumu (ISNA)',
      '1': 'İslam Bilimleri Üniversitesi, Karaçi',
      '8': 'Körfez Bölgesi',
      '9': 'Kuveyt Vakıflar Bakanlığı',
      '10': 'Katar Vakıflar Bakanlığı',
      '11': 'Singapur İslam Konseyi (MUIS)',
      '12': 'Fransa İslam Örgütleri Birliği (UOIF)',
      '13': 'Diyanet İşleri Başkanlığı, Türkiye',
      '14': 'Rusya Müslümanları Ruhani İdaresi'
    },
    weatherUnitOptions: {
      c: 'Santigrat (°C)',
      f: 'Fahrenhayt (°F)'
    },
    quickLinksSourceOptions: {
      custom: 'Özel Bağlantılarım',
      recent: 'Son Açılan Sekmeler',
      top: 'En Çok Ziyaret Edilenler'
    },
    bgSourceOptions: {
      gradient: 'Kraliyet Lüks Gradyanlar',
      pixabay_nature: 'Yüksek Çözünürlüklü Doğa',
      pixabay_islamic: 'İslami Mekanlar ve Camiler',
      pixabay_all: 'Doğa ve İslami Karışım'
    },
    themeListAria: 'Kraliyet Temaları',
    themeNames: {
      royal_gold: 'Kraliyet Altını',
      emerald_mosque: 'Zümrüt',
      fajr_sky: 'Mor',
      sapphire_mihrab: 'Safir',
      andalusian_sunset: 'Turuncu',
      madinah_slate: 'Koyu Gri'
    }
  }
};

// Extra UI languages (Urdu, Indonesian, Spanish, German, Russian) fall back to English for untranslated keys
for (const l of ['ar', 'en', 'fr', 'tr']) Object.assign(UI_TRANSLATIONS[l], RUNTIME_LOCALES[l]);
Object.assign(UI_TRANSLATIONS, buildExtraLocales(UI_TRANSLATIONS.en));
Object.assign(UI_TRANSLATIONS.hi, HI_LOCALE);

/** Translate a runtime phrase for the current UI language. {vars} are substituted. */
function T(key, vars = {}, langOverride) {
  const lang = langOverride || (SettingsModule.getSetting('uiLanguage') || 'ar');
  const dict = UI_TRANSLATIONS[lang] || UI_TRANSLATIONS.en;
  let s = dict[key];
  if (typeof s !== 'string') s = UI_TRANSLATIONS.en[key];
  if (typeof s !== 'string') s = UI_TRANSLATIONS.ar[key] || key;
  return s.replace(/\{(\w+)\}/g, (m, k) => {
    if (!(k in vars)) return m;
    const v = vars[k];
    return (lang === 'ar' && typeof v === 'number') ? toArabicNumerals(v) : String(v);
  });
}

/**
 * Toast notifications: identical messages are merged (with a counter), at most
 * MAX_TOASTS are visible at once, and every toast can be dismissed.
 */
const MAX_TOASTS = 3;
const activeToasts = new Map();
const TOAST_ICONS = {
  success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="13"/><line x1="12" y1="16.5" x2="12.01" y2="16.5"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="11"/><line x1="12" y1="7.5" x2="12.01" y2="7.5"/></svg>',
  wallpaper: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3.5" fill="currentColor" fill-opacity=".18"/><circle cx="15.5" cy="9" r="1.8" fill="currentColor" stroke="none"/><path d="M3.5 17.5l5.2-5.4a1.6 1.6 0 0 1 2.3 0l3.4 3.6"/><path d="M12.6 13.9l1.6-1.6a1.6 1.6 0 0 1 2.3 0l4 4"/></svg>',
  light: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4.2" fill="currentColor" fill-opacity=".18"/><path d="M12 2.8v1.9M12 19.3v1.9M2.8 12h1.9M19.3 12h1.9M5.5 5.5l1.35 1.35M17.15 17.15l1.35 1.35M5.5 18.5l1.35-1.35M17.15 6.85l1.35-1.35"/></svg>',
  dark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.2 14.6A8.4 8.4 0 0 1 9.4 3.8a8.4 8.4 0 1 0 10.8 10.8z" fill="currentColor" fill-opacity=".18"/><path d="M16.6 4.2v2.6M15.3 5.5h2.6"/></svg>',
  saved: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.3s-7.6-4.6-7.6-10.1A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.6 2.6c0 5.5-7.6 10.1-7.6 10.1z" fill="currentColor" fill-opacity=".18"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3.5h6l-.9 5.2 3.4 3.3v1.6h-11V12l3.4-3.3z" fill="currentColor" fill-opacity=".18"/><path d="M12 13.6v6.9"/></svg>'
};

function dismissToast(entry) {
  if (!entry || entry.closing) return;
  entry.closing = true;
  clearTimeout(entry.timer);
  activeToasts.delete(entry.key);
  entry.el.classList.add('toast-out');
  entry.el.addEventListener('animationend', () => entry.el.remove(), { once: true });
  setTimeout(() => entry.el.remove(), 450);
}

function showToast(message, type = 'info', duration = 2600) {
  try {
    const container = document.getElementById('toast-container');
    if (!container || !message) return;
    if (!TOAST_ICONS[type]) type = 'info';
    const key = type + '|' + message;

    // One toast at a time: a new message replaces the current one in place (no stacking, no counters)
    const current = Array.from(activeToasts.values()).find((t) => !t.closing);
    if (current) {
      const same = current.key === key;
      current.el.style.setProperty('--toast-dur', duration + 'ms');
      if (!same) {
        activeToasts.delete(current.key);
        current.key = key;
        activeToasts.set(key, current);
        current.el.className = 'toast ' + type;
        current.el.setAttribute('role', type === 'error' ? 'alert' : 'status');
        current.el.querySelector('.toast-icon-wrap').innerHTML = TOAST_ICONS[type];
        current.el.querySelector('.toast-msg').textContent = message;
      }
      // restart the progress line and give a soft pulse so the user sees it was acknowledged
      const bar = current.el.querySelector('.toast-progress');
      bar.style.animation = 'none';
      void bar.offsetWidth;
      bar.style.animation = '';
      current.el.classList.remove('toast-bump');
      void current.el.offsetWidth;
      current.el.classList.add('toast-bump');
      clearTimeout(current.timer);
      current.timer = setTimeout(() => dismissToast(current), duration);
      return;
    }

    const el = document.createElement('div');
    el.className = 'toast ' + type;
    el.setAttribute('role', type === 'error' ? 'alert' : 'status');
    el.style.setProperty('--toast-dur', duration + 'ms');
    el.innerHTML =
      '<span class="toast-icon-wrap">' + TOAST_ICONS[type] + '</span>' +
      '<span class="toast-msg"></span>' +
      '<button type="button" class="toast-close" aria-label="' + T('btnClose') + '">&times;</button>' +
      '<span class="toast-progress"></span>';
    el.querySelector('.toast-msg').textContent = message;
    container.appendChild(el);

    const entry = { key, el, closing: false, timer: null };
    entry.timer = setTimeout(() => dismissToast(entry), duration);
    el.querySelector('.toast-close').addEventListener('click', () => dismissToast(entry));
    el.addEventListener('mouseenter', () => clearTimeout(entry.timer));
    el.addEventListener('mouseleave', () => { entry.timer = setTimeout(() => dismissToast(entry), 1200); });
    activeToasts.set(key, entry);
  } catch (err) {
    console.warn('showToast error:', err);
  }
}

/**
 * Floating dialog (errors / connectivity). One instance at a time (replaced by id).
 * actions: [{ label, primary, onClick }]. Returns { close, update }.
 */
let activeDialog = null;
// Duotone icon set: soft accent fill (DUO) under a crisp 1.8 stroke, all currentColor.
const DUO = ' fill="currentColor" fill-opacity=".22"';
const svgDuo = inner => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + inner + '</svg>';
const GLYPHS = {
  book: svgDuo('<path' + DUO + ' d="M12 6.5C9 4.6 5.5 4.5 3 5.5v13c2.5-1 6-.9 9 1z"/><path d="M12 6.5c3-1.9 6.5-2 9-1v13c-2.5-1-6-.9-9 1M12 6.5C9 4.6 5.5 4.5 3 5.5v13c2.5-1 6-.9 9 1M12 6.5v13"/>'),
  mic: svgDuo('<rect' + DUO + ' x="8.5" y="2.5" width="7" height="12" rx="3.5"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5M8.5 21.5h7"/>'),
  globe: svgDuo('<circle' + DUO + ' cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c2.6 2.6 4 6 4 9.5s-1.4 6.9-4 9.5c-2.6-2.6-4-6-4-9.5s1.4-6.9 4-9.5z"/>'),
  weather: svgDuo('<path d="M9 1.8v1.6M1.8 9h1.6M3.9 3.9 5 5M14.1 3.9 13 5"/><path d="M5.4 12A4.5 4.5 0 1 1 13.3 7.4"/><path' + DUO + ' d="M17.5 20.5h-9a3.75 3.75 0 1 1 1-7.37A5 5 0 0 1 19 13a3.75 3.75 0 0 1-1.5 7.5z"/>'),
  bell: svgDuo('<path' + DUO + ' d="M6 16v-5a6 6 0 0 1 12 0v5l1.8 2.2H4.2z"/><path d="M10 21a2.2 2.2 0 0 0 4 0M12 3v2"/>'),
  image: svgDuo('<rect' + DUO + ' x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.8"/><path d="m3.5 17 5-5 4 4 2.5-2.5 5.5 5"/>'),
  sound: svgDuo('<path' + DUO + ' d="M3 9.5h3.5L11 5.5v13l-4.5-4H3z"/><path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12"/>'),
  mute: svgDuo('<path' + DUO + ' d="M3 9.5h3.5L11 5.5v13l-4.5-4H3z"/><path d="m15.5 9.5 5 5M20.5 9.5l-5 5"/>'),
  repeat: svgDuo('<circle' + DUO + ' stroke="none" cx="12" cy="12" r="4"/><path d="M17 2.5 20.5 6 17 9.5M3.5 11.5V10a4 4 0 0 1 4-4h13M7 21.5 3.5 18 7 14.5M20.5 12.5V14a4 4 0 0 1-4 4h-13"/>'),
  crescent: svgDuo('<path' + DUO + ' d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5z"/><path d="m17 3 .7 1.6 1.8.2-1.3 1.2.4 1.8-1.6-.9-1.6.9.4-1.8-1.3-1.2 1.8-.2z"/>'),
  kaaba: svgDuo('<path' + DUO + ' d="M12 2.5 21 7v10l-9 4.5L3 17V7z"/><path d="m3 7 9 4.5L21 7M12 11.5v10M3 10.5 12 15l9-4.5"/>'),
  pin: svgDuo('<path' + DUO + ' d="M12 21.5s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  compass: svgDuo('<circle' + DUO + ' cx="12" cy="12" r="9.5"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>'),
  gear: svgDuo('<circle' + DUO + ' cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>'),
  user: svgDuo('<circle' + DUO + ' cx="9.5" cy="7.5" r="4"/><path' + DUO + ' d="M2.5 20.5a7 7 0 0 1 11.5-5.4"/><circle cx="18" cy="17" r="2.2"/><path d="M18 13v1.3M18 19.7V21M14 17h1.3M20.7 17H22"/>'),
  search: svgDuo('<circle' + DUO + ' cx="10.5" cy="10.5" r="7"/><path d="m21 21-5.5-5.5"/>'),
  eye: svgDuo('<path' + DUO + ' d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  sparkle: svgDuo('<path' + DUO + ' d="M11 3 13 9l6 2-6 2-2 6-2-6-6-2 6-2z"/><path d="M19 2.5v4M17 4.5h4M19 17v4M17 19h4"/>'),
  bolt: svgDuo('<path' + DUO + ' d="M13 2.5 4.5 13.5H12l-1 8 8.5-11H12z"/>'),
  target: svgDuo('<circle' + DUO + ' cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.5"/>'),
  record: svgDuo('<circle' + DUO + ' cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="4.5" fill="currentColor"/>'),
  pointer: svgDuo('<path' + DUO + ' d="M9 11V4.5a1.5 1.5 0 0 1 3 0V10l5.2 1a2.5 2.5 0 0 1 2 2.9L18.5 18a4 4 0 0 1-4 3.5h-2.7a4 4 0 0 1-3.2-1.6L5 15.5a1.6 1.6 0 0 1 2.4-2.1L9 15z"/>'),
  hash: svgDuo('<rect' + DUO + ' x="3" y="3" width="18" height="18" rx="4"/><path d="M10 7 8.5 17M15.5 7 14 17M7 10h11M6 14h11"/>'),
  heart: svgDuo('<path' + DUO + ' d="M12 20.5s-8.5-5-8.5-11A4.75 4.75 0 0 1 12 6.6a4.75 4.75 0 0 1 8.5 2.9c0 6-8.5 11-8.5 11z"/>'),
  chat: svgDuo('<path' + DUO + ' d="M4 4.5h16A1.5 1.5 0 0 1 21.5 6v10a1.5 1.5 0 0 1-1.5 1.5H9l-5 4v-4A1.5 1.5 0 0 1 2.5 16V6A1.5 1.5 0 0 1 4 4.5z"/><path d="M7.5 9.5h9M7.5 13h6"/>'),
  sliders: svgDuo('<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle' + DUO + ' cx="16" cy="6" r="2"/><circle' + DUO + ' cx="10" cy="12" r="2"/><circle' + DUO + ' cx="18" cy="18" r="2"/>'),
  headphones: svgDuo('<path d="M3.5 17v-4a8.5 8.5 0 0 1 17 0v4"/><rect' + DUO + ' x="3" y="14" width="5" height="7" rx="2"/><rect' + DUO + ' x="16" y="14" width="5" height="7" rx="2"/>'),
  skip: svgDuo('<path' + DUO + ' d="M4 5.5v13l8.5-6.5zM11.5 5.5v13l8.5-6.5z"/><path d="M20.5 5.5v13"/>')
};
// What's New data keeps its emoji; each one renders as the matching duotone glyph.
const WN_ICON_MAP = {
  book: '📖📚', mic: '🎙', globe: '🌍🌐🇮🇳🔠', weather: '🌤☀', bell: '🔔📢', image: '🖼🪟🔲',
  sound: '🔊', mute: '🔕', repeat: '🔁', crescent: '🕌🤲', kaaba: '🕋', pin: '📍', compass: '🧭',
  gear: '⚙🛠🧰', user: '👥👋', search: '🔎', eye: '👁', sparkle: '✨', bolt: '⚡', target: '🎯',
  record: '🔴', pointer: '👆', hash: '🔢', heart: '☕', chat: '💬', sliders: '🎛', headphones: '🎧', skip: '⏭'
};
const wnIcon = (emoji = '') => {
  const e = String(emoji).replace(/\uFE0F/g, '');
  const key = Object.keys(WN_ICON_MAP).find(k => e && WN_ICON_MAP[k].includes(e));
  return GLYPHS[key] || GLYPHS.sparkle;
};
const DIALOG_ICONS = {
  offline: svgDuo('<path' + DUO + ' stroke="none" d="M2 8.8a15 15 0 0 1 20 0L12 20z"/><path d="M8.5 16.5a5 5 0 0 1 7 0M5 12.9a10 10 0 0 1 5.2-2.7M16.9 11.3a10 10 0 0 1 2.2 1.6M2 8.8a15 15 0 0 1 4.2-2.6M10.7 5c4-.4 8.1.9 11.3 3.8M2 2l20 20M12 20h.01"/>'),
  error: svgDuo('<path' + DUO + ' d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>'),
  success: svgDuo('<circle' + DUO + ' cx="12" cy="12" r="9.5"/><path d="m7.5 12.5 3 3 6-6.5"/>')
};

function showFloatingDialog({ tone = 'error', icon = 'error', title = '', message = '', status = '', actions = [], onClose } = {}) {
  if (activeDialog) activeDialog.close(true);
  const root = document.createElement('div');
  root.className = 'fd-root';
  root.setAttribute('role', 'alertdialog');
  root.setAttribute('aria-live', 'assertive');
  root.innerHTML =
    '<div class="fd-card fd-' + tone + '">' +
      '<div class="fd-icon fd-icon-' + icon + '">' + (DIALOG_ICONS[icon] || DIALOG_ICONS.error) + '</div>' +
      '<div class="fd-body"><h4 class="fd-title"></h4><p class="fd-msg"></p>' +
      '<div class="fd-status" hidden><span class="fd-dot"></span><span class="fd-status-text"></span></div></div>' +
      '<button type="button" class="fd-x" aria-label="' + T('btnClose') + '">&times;</button>' +
      '<div class="fd-actions"></div>' +
    '</div>';
  const q = (s) => root.querySelector(s);
  q('.fd-title').textContent = title;
  q('.fd-msg').textContent = message;
  const setStatus = (t) => { const box = q('.fd-status'); box.hidden = !t; q('.fd-status-text').textContent = t || ''; };
  setStatus(status);

  const dlg = {
    el: root,
    closed: false,
    close(silent) {
      if (dlg.closed) return;
      dlg.closed = true;
      if (activeDialog === dlg) activeDialog = null;
      document.removeEventListener('keydown', onKey);
      root.classList.add('fd-out');
      setTimeout(() => root.remove(), 320);
      if (!silent && onClose) onClose();
    },
    update(next) {
      if (next.tone) q('.fd-card').className = 'fd-card fd-' + next.tone;
      if (next.icon) { const ic = q('.fd-icon'); ic.className = 'fd-icon fd-icon-' + next.icon; ic.innerHTML = DIALOG_ICONS[next.icon] || DIALOG_ICONS.error; }
      if (next.title !== undefined) q('.fd-title').textContent = next.title;
      if (next.message !== undefined) q('.fd-msg').textContent = next.message;
      if (next.status !== undefined) setStatus(next.status);
    }
  };
  const onKey = (e) => { if (e.key === 'Escape') dlg.close(); };
  document.addEventListener('keydown', onKey);
  q('.fd-x').addEventListener('click', () => dlg.close());
  const actionsEl = q('.fd-actions');
  actions.forEach((act) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'fd-btn' + (act.primary ? ' fd-btn-primary' : '');
    b.textContent = act.label;
    b.addEventListener('click', () => { if (act.onClick) act.onClick(dlg); if (!act.keepOpen) dlg.close(); });
    actionsEl.appendChild(b);
  });
  document.body.appendChild(root);
  activeDialog = dlg;
  const first = actionsEl.querySelector('.fd-btn-primary') || actionsEl.querySelector('.fd-btn');
  if (first) setTimeout(() => first.focus({ preventScroll: true }), 60);
  return dlg;
}

if (typeof window !== 'undefined') {
  window.showToast = showToast;
}

/** Picker row names: one language only (Arabic keeps its original two-name layout). */
function paintSurahRowNames(row, surah, lang) {
  const ar = row.querySelector('.sp-name-ar');
  const en = row.querySelector('.sp-name-en');
  const arabicScript = lang === 'ar' || lang === 'ur';
  if (ar) ar.style.display = arabicScript ? '' : 'none';
  if (en) {
    en.style.display = lang === 'ur' ? 'none' : '';
    en.textContent = lang === 'ar' ? surah.nameEnglish : surahLabel(surah.number, lang);
  }
}

class AtharApp {
  constructor() {
    this.currentVerse = null;
    this.prayerTimings = null;
    this.isPlaying = false;
    this.isPaused = false;
    this.isAzanPlaying = false;
    this.activePanel = null;
    this.audioCtx = null;
    this.quranPlayer = null;

    // Theme Mode
    this.themeMode = 'dark'; // 'dark' or 'light'

    // Memorization Audio Repetition State
    this.repeatTarget = 1; // 1 (off), 3, 5, 10, or 'infinite'
    this.abRepeat = new ABRepeat({
      getPlayer: () => this.quranPlayer,
      getKey: () => `${this.currentVerse?.surah?.number || 0}:${this.currentVerse?.numberInSurah || 0}`,
      onChange: () => this.renderABPanel()
    });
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
      cdH: document.getElementById('cd-hours') || document.getElementById('countdown-hours'),
      cdM: document.getElementById('cd-minutes') || document.getElementById('countdown-minutes'),
      cdS: document.getElementById('cd-seconds') || document.getElementById('countdown-seconds'),
      cdSection: document.querySelector('.prayer-countdown'),
      bgContainer: document.getElementById('background-image-container')
    };
  }

  /** Copies the reciter list of Settings into the picker shown on the Quran card while playing. */
  syncQuranReciterSelect() {
    const src = document.getElementById('setting-reciter');
    const trigger = document.getElementById('reciter-trigger');
    if (!src || !trigger) return;
    const lang = SettingsModule.getSetting('uiLanguage') || 'ar';
    const rtl = lang === 'ar' || lang === 'ur';

    // Build the floating panel once (lives on <body>: the card clips overflow and has backdrop-filter)
    let pop = document.getElementById('reciter-pop');
    if (!pop) {
      pop = document.createElement('div');
      pop.id = 'reciter-pop';
      pop.className = 'reciter-pop';
      pop.hidden = true;
      pop.innerHTML = '<div class="reciter-search-wrap"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.5" y2="16.5"/></svg><input type="search" class="reciter-search" id="reciter-search" autocomplete="off" spellcheck="false"></div><div class="reciter-list" id="reciter-list" role="listbox"></div><div class="reciter-empty" id="reciter-empty" hidden></div>';
      document.body.appendChild(pop);
    }
    const list = pop.querySelector('#reciter-list');
    const search = pop.querySelector('#reciter-search');
    const empty = pop.querySelector('#reciter-empty');
    pop.setAttribute('dir', rtl ? 'rtl' : 'ltr');
    search.placeholder = { ar: 'ابحث عن قارئ…', fr: 'Rechercher un récitateur…', tr: 'Kari ara…', ur: 'قاری تلاش کریں…', id: 'Cari qari…', es: 'Buscar recitador…', de: 'Rezitator suchen…', ru: 'Поиск чтеца…', hi: 'क़ारी खोजें…' }[lang] || 'Search reciter…';
    empty.textContent = { ar: 'لا توجد نتائج', fr: 'Aucun résultat', tr: 'Sonuç yok', ur: 'کوئی نتیجہ نہیں', id: 'Tidak ada hasil', es: 'Sin resultados', de: 'Keine Ergebnisse', ru: 'Ничего не найдено', hi: 'कोई परिणाम नहीं' }[lang] || 'No results';
    list.setAttribute('aria-label', T('labelReciter'));

    // Rebuild the rows from the Settings select (same groups and order)
    list.textContent = '';
    Array.from(src.children).forEach((og) => {
      if (og.tagName !== 'OPTGROUP') return;
      const g = document.createElement('div');
      g.className = 'reciter-group';
      g.setAttribute('role', 'group');
      const h = document.createElement('div');
      h.className = 'reciter-group-title';
      h.textContent = og.label;
      g.appendChild(h);
      Array.from(og.children).forEach((o) => {
        const row = document.createElement('div');
        row.className = 'reciter-opt';
        row.setAttribute('role', 'option');
        row.dataset.value = o.value;
        row.dataset.q = o.textContent.toLowerCase();
        const nm = document.createElement('span');
        nm.textContent = o.textContent;
        row.appendChild(nm);
        row.insertAdjacentHTML('beforeend', '<svg class="reciter-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>');
        g.appendChild(row);
      });
      list.appendChild(g);
    });
    this._refreshReciterPicker();

    if (this._quranReciterBound) return;
    this._quranReciterBound = true;

    const visibleOpts = () => Array.from(list.querySelectorAll('.reciter-opt')).filter((r) => !r.hidden);
    const setActiveRow = (row, scroll = true) => {
      list.querySelectorAll('.reciter-opt.is-active').forEach((r) => r.classList.remove('is-active'));
      if (!row) return;
      row.classList.add('is-active');
      search.setAttribute('aria-activedescendant', row.id || '');
      if (scroll) row.scrollIntoView({ block: 'nearest' });
    };
    const position = () => {
      const r = trigger.getBoundingClientRect();
      const w = Math.min(340, window.innerWidth - 24);
      const left = Math.max(12, Math.min(window.innerWidth - w - 12, r.left + r.width / 2 - w / 2));
      const below = window.innerHeight - r.bottom;
      const h = Math.min(380, Math.max(220, Math.max(below, r.top) - 20));
      pop.style.width = w + 'px';
      pop.style.left = left + 'px';
      pop.style.maxHeight = h + 'px';
      if (below >= 260 || below >= r.top) { pop.style.top = (r.bottom + 8) + 'px'; pop.style.bottom = 'auto'; }
      else { pop.style.bottom = (window.innerHeight - r.top + 8) + 'px'; pop.style.top = 'auto'; }
    };
    const close = (refocus = true) => {
      if (pop.hidden) return;
      pop.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      window.removeEventListener('resize', close);
      if (refocus) trigger.focus();
    };
    const open = () => {
      search.value = '';
      list.querySelectorAll('.reciter-opt, .reciter-group').forEach((n) => { n.hidden = false; });
      empty.hidden = true;
      position();
      pop.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      window.addEventListener('resize', close);
      const cur = list.querySelector(`.reciter-opt[data-value="${CSS.escape(src.value)}"]`);
      setActiveRow(cur);
      search.focus({ preventScroll: true });
    };
    const choose = async (row) => {
      if (!row) return;
      const changed = row.dataset.value !== src.value;
      close();
      // 1) keep the tafseer drawer exactly as the user left it
      const drawer = document.getElementById('quran-tafseer-card');
      const tafWasOpen = Boolean(drawer && drawer.style.display === 'block');
      if (changed) {
        // Reuse the Settings handler: it saves the reciter, updates the badge and restarts the recitation
        src.value = row.dataset.value;
        src.dispatchEvent(new Event('change'));
      }
      // 2) bring the ayah sound back: re-picking the same reciter also replays the verse
      if (!changed && this.isPlaying) await this.playAudioInternal();
      // 3) bring the tafseer back to the current verse
      if (tafWasOpen && drawer) {
        drawer.style.display = 'block';
        document.getElementById('btn-tafseer')?.classList.add('active');
        this.loadTafseer(this.currentVerse);
      }
    };

    trigger.addEventListener('click', (e) => { e.stopPropagation(); pop.hidden ? open() : close(false); });
    trigger.addEventListener('keydown', (e) => {
      if (['ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); if (pop.hidden) open(); }
    });
    pop.addEventListener('click', (e) => {
      e.stopPropagation();
      const row = e.target.closest('.reciter-opt');
      if (row) choose(row);
    });
    pop.addEventListener('mousemove', (e) => {
      const row = e.target.closest('.reciter-opt');
      if (row && !row.classList.contains('is-active')) setActiveRow(row, false);
    });
    search.addEventListener('input', () => {
      const q = search.value.trim().toLowerCase();
      list.querySelectorAll('.reciter-opt').forEach((r) => { r.hidden = Boolean(q) && !r.dataset.q.includes(q); });
      list.querySelectorAll('.reciter-group').forEach((g) => { g.hidden = !g.querySelector('.reciter-opt:not([hidden])'); });
      const vis = visibleOpts();
      empty.hidden = vis.length > 0;
      setActiveRow(vis[0]);
    });
    search.addEventListener('keydown', (e) => {
      const vis = visibleOpts();
      const idx = vis.findIndex((r) => r.classList.contains('is-active'));
      if (e.key === 'ArrowDown') { e.preventDefault(); setActiveRow(vis[Math.min(vis.length - 1, idx + 1)]); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActiveRow(vis[Math.max(0, idx - 1)]); }
      else if (e.key === 'Enter') { e.preventDefault(); choose(vis[idx] || vis[0]); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
      else if (e.key === 'Tab') close(false);
    });
    document.addEventListener('mousedown', (e) => {
      if (!pop.hidden && !pop.contains(e.target) && !trigger.contains(e.target)) close(false);
    });
    // keep the label in sync when the reciter changes from Settings
    src.addEventListener('change', () => this._refreshReciterPicker());
  }

  /** Updates the picker's current-reciter name and the check mark in the floating list. */
  _refreshReciterPicker() {
    const src = document.getElementById('setting-reciter');
    const nameEl = document.getElementById('reciter-trigger-name');
    const list = document.getElementById('reciter-list');
    if (!src || !nameEl) return;
    const opt = src.selectedOptions?.[0];
    nameEl.textContent = opt ? opt.textContent : '';
    list?.querySelectorAll('.reciter-opt').forEach((r) => {
      const on = r.dataset.value === src.value;
      r.classList.toggle('is-selected', on);
      r.setAttribute('aria-selected', String(on));
    });
  }

  /** Settings panel: search box + sticky section chips with scroll-spy. Settings ids are untouched. */
  initSettingsToolbar() {
    const content = document.getElementById('settings-content');
    const nav = document.getElementById('settings-nav');
    const search = document.getElementById('settings-search');
    const emptyEl = document.getElementById('settings-empty');
    if (!content || !nav || !search) return;

    const SHORT = {
      ar: ['اللغة', 'القارئ', 'المواقيت', 'الموقع', 'العرض', 'المظهر', 'التنبيهات'],
      en: ['Language', 'Reciter', 'Prayer', 'Location', 'Display', 'Theme', 'Alerts'],
      fr: ['Langue', 'Récitateur', 'Prière', 'Lieu', 'Affichage', 'Thème', 'Alertes'],
      tr: ['Dil', 'Kari', 'Namaz', 'Konum', 'Görünüm', 'Tema', 'Bildirim'],
      ur: ['زبان', 'قاری', 'اوقات', 'مقام', 'ڈسپلے', 'تھیم', 'اطلاعات'],
      id: ['Bahasa', 'Qari', 'Salat', 'Lokasi', 'Tampilan', 'Tema', 'Notifikasi'],
      es: ['Idioma', 'Recitador', 'Oración', 'Ubicación', 'Pantalla', 'Tema', 'Avisos'],
      de: ['Sprache', 'Rezitator', 'Gebet', 'Standort', 'Anzeige', 'Design', 'Hinweise'],
      ru: ['Язык', 'Чтец', 'Намаз', 'Место', 'Экран', 'Тема', 'Уведомления'],
      hi: ['भाषा', 'क़ारी', 'नमाज़', 'स्थान', 'डिस्प्ले', 'थीम', 'अलर्ट']
    };
    const PH = {
      ar: ['ابحث في الإعدادات…', 'لا توجد إعدادات مطابقة'],
      en: ['Search settings…', 'No matching settings'],
      fr: ['Rechercher…', 'Aucun réglage trouvé'],
      tr: ['Ayarlarda ara…', 'Eşleşen ayar yok'],
      ur: ['ترتیبات تلاش کریں…', 'کوئی ترتیب نہیں ملی'],
      id: ['Cari pengaturan…', 'Tidak ada pengaturan'],
      es: ['Buscar ajustes…', 'Sin resultados'],
      de: ['Einstellungen suchen…', 'Keine Treffer'],
      ru: ['Поиск настроек…', 'Ничего не найдено'],
      hi: ['सेटिंग्स खोजें…', 'कोई सेटिंग नहीं मिली']
    };
    const groups = () => Array.from(content.querySelectorAll('.settings-group'));
    let spy = null;

    const build = () => {
      const lang = SettingsModule.getSetting('uiLanguage') || 'ar';
      const names = SHORT[lang] || SHORT.en;
      const ph = PH[lang] || PH.en;
      search.placeholder = ph[0];
      search.setAttribute('aria-label', ph[0]);
      if (emptyEl) emptyEl.textContent = ph[1];
      nav.textContent = '';
      const gs = groups().filter((g) => g.querySelector('.settings-group-title'));
      gs.forEach((g, i) => {
        if (!g.id) g.id = 'settings-group-' + i;
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = names[i] || (g.querySelector('.settings-group-title')?.textContent || '').replace(/\(.*?\)/g, '').trim();
        b.dataset.target = g.id;
        b.addEventListener('click', () => g.scrollIntoView({ block: 'start' }));
        nav.appendChild(b);
      });
      if (spy) spy.disconnect();
      if ('IntersectionObserver' in window) {
        spy = new IntersectionObserver((entries) => {
          entries.forEach((en) => {
            if (!en.isIntersecting) return;
            nav.querySelectorAll('button').forEach((b) => {
              if (b.dataset.target === en.target.id) {
                b.setAttribute('aria-current', 'true');
                // scroll only the chip row (scrollIntoView would cancel the smooth page scroll)
                const nr = nav.getBoundingClientRect(); const br = b.getBoundingClientRect();
                nav.scrollBy({ left: (br.left + br.width / 2) - (nr.left + nr.width / 2) });
              }
              else b.removeAttribute('aria-current');
            });
          });
        }, { root: content, rootMargin: '-15% 0px -70% 0px', threshold: 0 });
        gs.forEach((g) => spy.observe(g));
      }
    };

    const applyFilter = () => {
      const q = search.value.trim().toLowerCase();
      let any = false;
      groups().forEach((g) => {
        let visible = 0;
        g.querySelectorAll('.settings-item').forEach((it) => {
          const hit = !q || (it.textContent || '').toLowerCase().includes(q);
          it.classList.toggle('is-filtered', !hit);
          it.classList.toggle('is-match', !!q && hit);
          if (hit) visible++;
        });
        const title = (g.querySelector('.settings-group-title')?.textContent || '').toLowerCase();
        const showAll = q && title.includes(q);
        if (showAll) g.querySelectorAll('.settings-item').forEach((it) => it.classList.remove('is-filtered'));
        g.querySelectorAll('.settings-sub').forEach((sub) => {
          sub.classList.toggle('is-filtered', !!q && !sub.querySelector('.settings-item:not(.is-filtered)'));
        });
        const show = !q || visible > 0 || showAll;
        g.classList.toggle('is-filtered', !show);
        if (show) any = true;
      });
      if (emptyEl) emptyEl.hidden = any;
    };
    search.addEventListener('input', applyFilter);
    search.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      if (search.value) { search.value = ''; applyFilter(); } else { search.blur(); this.closeAllPanels(); }
    });

    build();
    this._refreshSettingsToolbar = () => { build(); applyFilter(); };
  }

  /** Banner when a new version is waiting + auto-open What's New after an update */
  async initUpdateBanner() {
    const L = {
      ar: ['تحديث جديد متاح', 'حدّث الآن', 'لاحقاً'],
      en: ['A new version is available', 'Update now', 'Later'],
      fr: ['Nouvelle version disponible', 'Mettre à jour', 'Plus tard'],
      tr: ['Yeni sürüm mevcut', 'Şimdi güncelle', 'Sonra'],
      ur: ['نیا ورژن دستیاب ہے', 'ابھی اپ ڈیٹ کریں', 'بعد میں'],
      id: ['Versi baru tersedia', 'Perbarui sekarang', 'Nanti'],
      es: ['Nueva versión disponible', 'Actualizar ahora', 'Después'],
      de: ['Neue Version verfügbar', 'Jetzt aktualisieren', 'Später'],
      ru: ['Доступна новая версия', 'Обновить', 'Позже'],
      hi: ['नया संस्करण उपलब्ध है', 'अभी अपडेट करें', 'बाद में']
    };
    const { pendingUpdate, showWhatsNew } = await chrome.storage.local.get(['pendingUpdate', 'showWhatsNew']);
    const current = chrome.runtime.getManifest().version;

    if (await shouldShowWelcome()) {
      await chrome.storage.local.remove('showWhatsNew');
      setTimeout(() => showWelcomeGuide({
        lang: SettingsModule.getSetting('uiLanguage') || 'ar',
        onOpenSettings: () => this.openPanel('settings-panel'), onCloseSettings: () => this.closeAllPanels()
      }), 700);
    } else if (showWhatsNew) {
      await chrome.storage.local.remove('showWhatsNew');
      setTimeout(() => document.getElementById('btn-whats-new-top')?.click(), 800);
    }
    if (!pendingUpdate || pendingUpdate === current) {
      if (pendingUpdate) chrome.storage.local.remove('pendingUpdate');
      return;
    }
    const lang = (document.documentElement.lang || 'en').slice(0, 2);
    const [msg, btn, later] = L[lang] || L.en;
    const bar = document.createElement('div');
    bar.setAttribute('role', 'status');
    bar.style.cssText = 'position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:99999;display:flex;gap:12px;align-items:center;padding:10px 16px;border-radius:12px;background:rgba(20,20,20,.92);color:#fff;border:1px solid #d4af37;box-shadow:0 6px 24px rgba(0,0,0,.4);font:14px system-ui,sans-serif';
    const text = document.createElement('span');
    text.textContent = `${msg} (v${pendingUpdate})`;
    const ok = document.createElement('button');
    ok.textContent = btn;
    ok.style.cssText = 'background:#d4af37;color:#111;border:0;border-radius:8px;padding:6px 12px;font-weight:600;cursor:pointer';
    ok.onclick = () => chrome.runtime.reload();
    const no = document.createElement('button');
    no.textContent = later;
    no.style.cssText = 'background:transparent;color:#ccc;border:0;cursor:pointer';
    no.onclick = () => bar.remove();
    bar.append(text, ok, no);
    document.body.appendChild(bar);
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
    try { this.initUpdateBanner(); } catch (e) { console.warn('Athar TAB: update banner', e); }
    this.refreshUpdateDot().catch(() => {});
    setTimeout(() => checkForUpdate({ lang: SettingsModule.getSetting('uiLanguage') || 'ar' }), 5000);
    try { this.initSettingsToolbar(); } catch (e) { console.warn('Athar TAB: settings toolbar', e); }

    // 4. Load Settings & apply UI language & theme
    try {
      await SettingsModule.initSettings();
      this.bindSettingsEvents();
      this.themeMode = SettingsModule.getSetting('themeMode') || 'dark';
      this.applyThemeMode(this.themeMode);
      this.applyUILanguage(SettingsModule.getSetting('uiLanguage') || 'ar');
      this.applyFeatureVisibilities();

      const savedBlur = SettingsModule.getSetting('bgBlur') || 0;
      document.documentElement.style.setProperty('--bg-blur', `${savedBlur}px`);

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
      (this.verseReady = this.loadQuranVerse()),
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
  applyThemePalette(forceGradient = false) {
    const root = document.documentElement;
    const bgLayer = document.getElementById('background-layer');
    const isLight = this.themeMode === 'light';
    const bgSource = SettingsModule.getSetting('bgSource') || 'pixabay_all';
    const isGradient = forceGradient || (!bgSource.startsWith('pixabay_') && bgSource !== 'custom');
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
    showToast(nextMode === 'dark' ? T('toastDarkOn') : T('toastLightOn'), nextMode, 2000);
  }

  // ─── BACKGROUND SYSTEM (PIXABAY NATURE & ISLAMIC) ────────────────────────────

  async applyBackground(forceRefresh = false) {
    const bgSource = SettingsModule.getSetting('bgSource') || 'pixabay_all';
    const container = this.dom?.bgContainer || document.getElementById('background-image-container');
    this.applyThemePalette();

    if (bgSource === 'custom') {
      this.currentBgPhoto = null;
      this.updateLoveButton();
      if (await this.showCustomBackground(container)) return;
      this.applyThemePalette(true);
      // nothing saved / failed to load: fall through to the gradient fallback below
    } else if (bgSource.startsWith('pixabay_')) {
      // A loved + fixed photo replaces the random rotation
      const pinned = SettingsModule.getSetting('bgPinned');
      if (pinned && pinned.url) {
        await this.showBackgroundPhoto(pinned, container);
        return;
      }
      const categoryMap = {
        pixabay_nature: 'nature',
        pixabay_islamic: 'islamic',
        pixabay_all: 'all'
      };
      const category = categoryMap[bgSource] || 'nature';

      // 0ms instant display from cached URL
      if (!forceRefresh) {
        try {
          localStorage.removeItem(`athar_last_bg_${category}`);
          const cachedUrl = localStorage.getItem(`athar_last_bg_v2_${category}`);
          if (cachedUrl && container && !container.classList.contains('loaded')) {
            container.style.backgroundImage = /^https:\/\//i.test(cachedUrl) ? `url(${JSON.stringify(cachedUrl)})` : 'none';
            container.classList.add('loaded');
            document.body.classList.add('has-bg-image');
            document.documentElement.classList.add('has-bg-image');
          }
        } catch {}
      }

      const photo = await PixabayModule.getRandomPixabayImage(category);
      if (photo && photo.url) {
        try { localStorage.setItem(`athar_last_bg_v2_${category}`, photo.url); } catch {}
        await this.showBackgroundPhoto(photo, container);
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

  // ─── LOVED / FIXED BACKGROUND PHOTOS ────────────────────────────────────────

  async showBackgroundPhoto(photo, container = document.getElementById('background-image-container')) {
    this.currentBgPhoto = { id: photo.id, url: photo.url, thumb: photo.thumb || photo.url };
    this.updateLoveButton();
    await new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        if (container) {
          container.style.backgroundImage = /^https:\/\//i.test(photo.url) ? `url(${JSON.stringify(photo.url)})` : 'none';
          container.classList.add('loaded');
          document.body.classList.add('has-bg-image');
          document.documentElement.classList.add('has-bg-image');
        }
        resolve();
      };
      img.onerror = async () => {
        // A fixed photo that vanished must not break the background: drop it and rotate again
        const pinned = SettingsModule.getSetting('bgPinned');
        if (pinned && pinned.url === photo.url) {
          await this.removeBgFavorite(photo.url);
          await SettingsModule.setSetting('bgPinned', null);
          showToast(T('bgFixLoadFail'), 'error');
          this.currentBgPhoto = null;
          this.updateLoveButton();
          this.applyBackground(true);
        }
        resolve();
      };
      img.src = photo.url;
    });
  }

  // ─── CUSTOM WALLPAPER (URL or uploaded image) ────────────────────────────────

  async getCustomBg() {
    try {
      const d = await chrome.storage.local.get(['athar_custom_bg']);
      const v = d.athar_custom_bg;
      return v && typeof v.value === 'string' ? v : null;
    } catch { return null; }
  }

  isSafeBgValue(v) {
    return /^https:\/\//i.test(v) || /^data:image\/(png|jpe?g|webp|avif);base64,/i.test(v);
  }

  async showCustomBackground(container = document.getElementById('background-image-container')) {
    const cb = await this.getCustomBg();
    if (!cb || !this.isSafeBgValue(cb.value)) return false;
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        if (container) {
          container.style.backgroundImage = `url(${JSON.stringify(cb.value)})`;
          container.classList.add('loaded');
          document.body.classList.add('has-bg-image');
          document.documentElement.classList.add('has-bg-image');
        }
        resolve(true);
      };
      img.onerror = () => resolve(false);
      img.src = cb.value;
    });
  }

  /** Settings UI for the custom wallpaper: paste an https link or upload an image from the device. */
  bindCustomBackground() {
    const box = document.getElementById('custom-bg-container');
    const urlInput = document.getElementById('custom-bg-url');
    const applyBtn = document.getElementById('btn-custom-bg-apply');
    const uploadBtn = document.getElementById('btn-custom-bg-upload');
    const removeBtn = document.getElementById('btn-custom-bg-remove');
    const fileInput = document.getElementById('custom-bg-file');
    const preview = document.getElementById('custom-bg-preview');
    const msg = document.getElementById('custom-bg-msg');
    if (!box || !urlInput || !applyBtn || !uploadBtn || !fileInput) return;

    const TXT = {
      ar: { opt: 'خلفيتي الخاصة (رفع صورة أو رابط)', title: 'خلفيتك الخاصة', apply: 'تطبيق الرابط', upload: 'رفع صورة من جهازك', remove: 'إزالة الصورة', hint: 'الصق رابط صورة (https) أو ارفع صورة من جهازك. تُحفظ على جهازك فقط.', https: 'الرابط يجب أن يبدأ بـ https://', load: 'تعذّر تحميل الصورة من هذا الرابط', file: 'اختر ملف صورة صالحاً (PNG أو JPG أو WebP)', big: 'الصورة كبيرة جداً (الحد ٢٠ ميجابايت)', ok: 'تم تطبيق الخلفية', removed: 'تمت إزالة الصورة', refresh: 'الخلفية الخاصة ثابتة. غيّرها بالرابط أو الرفع.' },
      en: { opt: 'My own wallpaper (upload or link)', title: 'Your wallpaper', apply: 'Use link', upload: 'Upload from device', remove: 'Remove image', hint: 'Paste an https image link or upload from your device. Stored on this device only.', https: 'The link must start with https://', load: 'Could not load an image from that link', file: 'Choose a valid image file (PNG, JPG or WebP)', big: 'Image is too large (20 MB max)', ok: 'Wallpaper applied', removed: 'Image removed', refresh: 'Your wallpaper is fixed. Change it with a link or upload.' },
      fr: { opt: 'Mon fond d’écran (import ou lien)', title: 'Votre fond d’écran', apply: 'Utiliser le lien', upload: 'Importer depuis l’appareil', remove: 'Supprimer l’image', hint: 'Collez un lien https ou importez une image. Stockée uniquement sur cet appareil.', https: 'Le lien doit commencer par https://', load: 'Impossible de charger l’image', file: 'Choisissez une image valide (PNG, JPG, WebP)', big: 'Image trop volumineuse (20 Mo max)', ok: 'Fond d’écran appliqué', removed: 'Image supprimée', refresh: 'Votre fond est fixe.' },
      tr: { opt: 'Kendi duvar kağıdım (yükle veya bağlantı)', title: 'Duvar kağıdınız', apply: 'Bağlantıyı kullan', upload: 'Cihazdan yükle', remove: 'Görseli kaldır', hint: 'https görsel bağlantısı yapıştırın veya cihazdan yükleyin. Yalnızca bu cihazda saklanır.', https: 'Bağlantı https:// ile başlamalı', load: 'Görsel yüklenemedi', file: 'Geçerli bir görsel seçin (PNG, JPG, WebP)', big: 'Görsel çok büyük (en çok 20 MB)', ok: 'Duvar kağıdı uygulandı', removed: 'Görsel kaldırıldı', refresh: 'Duvar kağıdınız sabit.' },
      ur: { opt: 'میری اپنی وال پیپر (اپ لوڈ یا لنک)', title: 'آپ کا وال پیپر', apply: 'لنک استعمال کریں', upload: 'ڈیوائس سے اپ لوڈ', remove: 'تصویر ہٹائیں', hint: 'https تصویر کا لنک پیسٹ کریں یا ڈیوائس سے اپ لوڈ کریں۔ صرف اسی ڈیوائس پر محفوظ۔', https: 'لنک https:// سے شروع ہونا چاہیے', load: 'تصویر لوڈ نہیں ہو سکی', file: 'درست تصویر منتخب کریں (PNG, JPG, WebP)', big: 'تصویر بہت بڑی ہے (زیادہ سے زیادہ 20 MB)', ok: 'وال پیپر لگا دیا گیا', removed: 'تصویر ہٹا دی گئی', refresh: 'آپ کا وال پیپر مقرر ہے۔' },
      id: { opt: 'Wallpaper saya (unggah atau tautan)', title: 'Wallpaper Anda', apply: 'Pakai tautan', upload: 'Unggah dari perangkat', remove: 'Hapus gambar', hint: 'Tempel tautan gambar https atau unggah dari perangkat. Disimpan hanya di perangkat ini.', https: 'Tautan harus diawali https://', load: 'Gambar tidak dapat dimuat', file: 'Pilih file gambar yang valid (PNG, JPG, WebP)', big: 'Gambar terlalu besar (maks 20 MB)', ok: 'Wallpaper diterapkan', removed: 'Gambar dihapus', refresh: 'Wallpaper Anda tetap.' },
      es: { opt: 'Mi fondo (subir o enlace)', title: 'Tu fondo de pantalla', apply: 'Usar enlace', upload: 'Subir desde el dispositivo', remove: 'Quitar imagen', hint: 'Pega un enlace https o sube una imagen. Se guarda solo en este dispositivo.', https: 'El enlace debe empezar por https://', load: 'No se pudo cargar la imagen', file: 'Elige una imagen válida (PNG, JPG, WebP)', big: 'Imagen demasiado grande (máx. 20 MB)', ok: 'Fondo aplicado', removed: 'Imagen eliminada', refresh: 'Tu fondo es fijo.' },
      de: { opt: 'Mein Hintergrund (Upload oder Link)', title: 'Dein Hintergrundbild', apply: 'Link verwenden', upload: 'Vom Gerät hochladen', remove: 'Bild entfernen', hint: 'https-Bildlink einfügen oder vom Gerät hochladen. Nur auf diesem Gerät gespeichert.', https: 'Der Link muss mit https:// beginnen', load: 'Bild konnte nicht geladen werden', file: 'Gültige Bilddatei wählen (PNG, JPG, WebP)', big: 'Bild zu groß (max. 20 MB)', ok: 'Hintergrund angewendet', removed: 'Bild entfernt', refresh: 'Dein Hintergrund ist festgelegt.' },
      ru: { opt: 'Мои обои (загрузка или ссылка)', title: 'Ваши обои', apply: 'Использовать ссылку', upload: 'Загрузить с устройства', remove: 'Удалить изображение', hint: 'Вставьте https-ссылку или загрузите изображение. Хранится только на этом устройстве.', https: 'Ссылка должна начинаться с https://', load: 'Не удалось загрузить изображение', file: 'Выберите корректный файл (PNG, JPG, WebP)', big: 'Файл слишком большой (макс. 20 МБ)', ok: 'Обои применены', removed: 'Изображение удалено', refresh: 'Ваши обои закреплены.' },
      hi: { opt: 'मेरा अपना वॉलपेपर (अपलोड या लिंक)', title: 'आपका वॉलपेपर', apply: 'लिंक लगाएँ', upload: 'डिवाइस से अपलोड करें', remove: 'चित्र हटाएँ', hint: 'https चित्र लिंक चिपकाएँ या डिवाइस से अपलोड करें। केवल इसी डिवाइस पर सहेजा जाता है।', https: 'लिंक https:// से शुरू होना चाहिए', load: 'इस लिंक से चित्र लोड नहीं हो सका', file: 'मान्य चित्र फ़ाइल चुनें (PNG, JPG या WebP)', big: 'चित्र बहुत बड़ा है (अधिकतम 20 MB)', ok: 'वॉलपेपर लगा दिया गया', removed: 'चित्र हटा दिया गया', refresh: 'आपका वॉलपेपर स्थिर है। लिंक या अपलोड से बदलें।' }
    };
    const lang = () => SettingsModule.getSetting('uiLanguage') || 'ar';
    const tx = (k) => (TXT[lang()] || TXT.en)[k];
    this._customBgText = tx;

    const say = (text, kind) => {
      if (!msg) return;
      msg.textContent = text || '';
      msg.classList.toggle('custom-bg-msg-error', kind === 'error');
      msg.classList.toggle('custom-bg-msg-ok', kind === 'ok');
    };

    const renderPreview = async () => {
      const cb = await this.getCustomBg();
      const has = !!(cb && this.isSafeBgValue(cb.value));
      if (preview) {
        preview.hidden = !has;
        preview.style.backgroundImage = has ? `url(${JSON.stringify(cb.value)})` : '';
      }
      if (removeBtn) removeBtn.hidden = !has;
    };

    const refreshText = () => {
      const opt = document.querySelector('#setting-bg-source option[value="custom"]');
      if (opt) opt.textContent = tx('opt');
      const l = document.getElementById('lbl-custom-bg'); if (l) l.textContent = tx('title');
      applyBtn.textContent = tx('apply');
      uploadBtn.textContent = tx('upload');
      if (removeBtn) removeBtn.textContent = tx('remove');
      if (!msg.classList.contains('custom-bg-msg-error') && !msg.classList.contains('custom-bg-msg-ok')) msg.textContent = tx('hint');
    };
    refreshText();
    renderPreview();
    this._refreshCustomBg = () => { refreshText(); };

    const activate = async (record) => {
      await chrome.storage.local.set({ athar_custom_bg: record });
      await SettingsModule.setSetting('bgSource', 'custom');
      const sel = document.getElementById('setting-bg-source'); if (sel) sel.value = 'custom';
      this.updateThemeListVisibility();
      await this.applyBackground();
      await renderPreview();
      say(tx('ok'), 'ok');
      showToast(tx('ok'), 'success', 2200);
    };

    const preload = (src) => new Promise((resolve, reject) => {
      const img = new Image();
      const t = setTimeout(() => reject(new Error('timeout')), 12000);
      img.onload = () => { clearTimeout(t); resolve(img); };
      img.onerror = () => { clearTimeout(t); reject(new Error('load')); };
      img.src = src;
    });

    applyBtn.addEventListener('click', async () => {
      const v = urlInput.value.trim();
      if (!/^https:\/\//i.test(v)) { say(tx('https'), 'error'); return; }
      applyBtn.disabled = true;
      try {
        await preload(v);
        await activate({ kind: 'url', value: v, savedAt: Date.now() });
        urlInput.value = '';
      } catch { say(tx('load'), 'error'); } finally { applyBtn.disabled = false; }
    });
    urlInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); applyBtn.click(); } });

    uploadBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', async () => {
      const f = fileInput.files && fileInput.files[0];
      fileInput.value = '';
      if (!f) return;
      if (!/^image\/(png|jpe?g|webp|avif)$/i.test(f.type)) { say(tx('file'), 'error'); return; }
      if (f.size > 20 * 1024 * 1024) { say(tx('big'), 'error'); return; }
      uploadBtn.disabled = true;
      try {
        const objUrl = URL.createObjectURL(f);
        let img;
        try { img = await preload(objUrl); } finally { URL.revokeObjectURL(objUrl); }
        // Downscale to a screen-sized JPEG so it fits comfortably in extension storage
        let maxSide = 1920; let quality = 0.85; let data = '';
        for (let i = 0; i < 4; i++) {
          const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
          const c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(img.naturalWidth * scale));
          c.height = Math.max(1, Math.round(img.naturalHeight * scale));
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          data = c.toDataURL('image/jpeg', quality);
          if (data.length < 3.5 * 1024 * 1024) break;
          maxSide = Math.round(maxSide * 0.75); quality = Math.max(0.6, quality - 0.1);
        }
        await activate({ kind: 'upload', value: data, name: f.name.slice(0, 80), savedAt: Date.now() });
      } catch { say(tx('file'), 'error'); } finally { uploadBtn.disabled = false; }
    });

    removeBtn?.addEventListener('click', async () => {
      await chrome.storage.local.remove('athar_custom_bg');
      if ((SettingsModule.getSetting('bgSource') || '') === 'custom') {
        await SettingsModule.setSetting('bgSource', 'pixabay_all');
        const sel = document.getElementById('setting-bg-source'); if (sel) sel.value = 'pixabay_all';
        this.updateThemeListVisibility();
        await this.applyBackground(true);
      }
      await renderPreview();
      say(tx('removed'), 'ok');
    });
  }

  async getBgFavorites() {
    try {
      const d = await chrome.storage.local.get(['athar_bg_favs']);
      return Array.isArray(d.athar_bg_favs) ? d.athar_bg_favs : [];
    } catch { return []; }
  }

  async saveBgFavorites(list) {
    try { await chrome.storage.local.set({ athar_bg_favs: list.slice(0, 40) }); } catch {}
  }

  async removeBgFavorite(url) {
    const list = (await this.getBgFavorites()).filter((p) => p.url !== url);
    await this.saveBgFavorites(list);
  }

  isBgPinned(photo) {
    const pinned = SettingsModule.getSetting('bgPinned');
    return Boolean(pinned && photo && pinned.url === photo.url);
  }

  async updateLoveButton() {
    const btns = ['btn-love-bg', 'btn-love-float'].map((id) => document.getElementById(id)).filter(Boolean);
    if (!btns.length) return;
    const source = SettingsModule.getSetting('bgSource') || 'pixabay_all';
    const isPhoto = source.startsWith('pixabay_');
    const usable = Boolean(isPhoto && this.currentBgPhoto);
    let loved = false;
    if (usable) {
      const favs = await this.getBgFavorites();
      loved = favs.some((p) => p.url === this.currentBgPhoto.url);
    }
    const pinned = usable && this.isBgPinned(this.currentBgPhoto);
    const tip = T(loved ? 'bgUnloveTip' : 'bgLoveTip');
    btns.forEach((btn) => {
      btn.hidden = false; // always visible (header, or floating when the header is hidden)
      btn.classList.toggle('is-idle', !usable);
      btn.classList.toggle('loved', loved);
      btn.classList.toggle('pinned', pinned);
      btn.setAttribute('aria-pressed', String(loved));
      btn.title = tip;
      btn.setAttribute('aria-label', tip);
    });
    this.renderBgFavorites();
  }

  async toggleLoveBackground() {
    const photo = this.currentBgPhoto;
    if (!photo || !photo.url) return;
    const favs = await this.getBgFavorites();
    const loved = favs.some((p) => p.url === photo.url);
    const btns = ['btn-love-bg', 'btn-love-float'].map((id) => document.getElementById(id)).filter(Boolean);
    if (!loved) {
      await this.saveBgFavorites([{ id: photo.id, url: photo.url, thumb: photo.thumb || photo.url }].concat(favs));
      await SettingsModule.setSetting('bgPinned', { id: photo.id, url: photo.url, thumb: photo.thumb || photo.url });
      showToast(T('bgLovedFixed'), 'saved', 3200);
      btns.forEach((btn) => { btn.classList.remove('love-pop'); void btn.offsetWidth; btn.classList.add('love-pop'); });
    } else {
      await this.saveBgFavorites(favs.filter((p) => p.url !== photo.url));
      if (this.isBgPinned(photo)) await SettingsModule.setSetting('bgPinned', null);
      showToast(T('bgUnloved'), 'info');
    }
    this.updateLoveButton();
  }

  async pinFavorite(photo) {
    await SettingsModule.setSetting('bgPinned', { id: photo.id, url: photo.url, thumb: photo.thumb || photo.url });
    await this.applyBackground();
    showToast(T('bgFixedNow'), 'pin', 2000);
  }

  async unpinBackground() {
    await SettingsModule.setSetting('bgPinned', null);
    this.updateLoveButton();
    await this.applyBackground(true);
  }

  async renderBgFavorites() {
    const grid = document.getElementById('bg-favs-grid');
    if (!grid) return;
    const favs = await this.getBgFavorites();
    const pinned = SettingsModule.getSetting('bgPinned');
    const emptyEl = document.getElementById('bg-favs-empty');
    if (emptyEl) { emptyEl.textContent = T('bgFavsEmpty'); emptyEl.style.display = favs.length ? 'none' : 'block'; }
    const lbl = document.getElementById('lbl-bg-favs');
    if (lbl) lbl.textContent = T('bgFavsTitle') + (favs.length ? ' (' + this.azkarNum(favs.length) + ')' : '');
    const unfix = document.getElementById('btn-bg-unfix');
    if (unfix) { unfix.hidden = !(pinned && pinned.url); unfix.textContent = T('bgUnfix'); }
    grid.replaceChildren();
    favs.forEach((p) => {
      const isPinned = Boolean(pinned && pinned.url === p.url);
      const tile = document.createElement('div');
      tile.className = 'fav-tile' + (isPinned ? ' is-pinned' : '');
      const pick = document.createElement('button');
      pick.type = 'button';
      pick.className = 'fav-pick';
      pick.style.backgroundImage = "url('" + (p.thumb || p.url) + "')";
      pick.title = T('bgFixedNow');
      pick.setAttribute('aria-label', T('bgFixedNow'));
      pick.addEventListener('click', () => this.pinFavorite(p));
      if (isPinned) {
        const badge = document.createElement('span');
        badge.className = 'fav-badge';
        badge.textContent = '📌 ' + T('bgPinnedBadge');
        tile.appendChild(badge);
      }
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'fav-del';
      del.textContent = '×';
      del.title = T('bgRemoveFav');
      del.setAttribute('aria-label', T('bgRemoveFav'));
      del.addEventListener('click', async (e) => {
        e.stopPropagation();
        await this.removeBgFavorite(p.url);
        if (isPinned) { await SettingsModule.setSetting('bgPinned', null); this.applyBackground(true); }
        this.updateLoveButton();
      });
      tile.prepend(pick);
      tile.appendChild(del);
      grid.appendChild(tile);
    });
  }

  /** Dropdown version of the royal themes list: shows the active theme, opens a compact list. */
  initThemeDropdown() {
    const wrap = document.getElementById('theme-select-wrap');
    const btn = document.getElementById('theme-select-btn');
    const list = document.getElementById('theme-list');
    if (!wrap || !btn || !list || wrap.dataset.bound) return;
    wrap.dataset.bound = '1';
    const sync = () => {
      const active = list.querySelector('.theme-option.active') || list.querySelector('.theme-option');
      if (!active) return;
      const sw = active.querySelector('.theme-swatch');
      const target = document.getElementById('theme-select-swatch');
      if (sw && target) { target.setAttribute('style', sw.getAttribute('style') || ''); }
      const nm = document.getElementById('theme-select-name');
      if (nm) nm.textContent = active.querySelector('.theme-name')?.textContent.trim() || '';
    };
    const setOpen = (open) => {
      wrap.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
    };
    btn.addEventListener('click', (e) => { e.stopPropagation(); setOpen(!wrap.classList.contains('open')); });
    list.addEventListener('click', (e) => { if (e.target.closest('.theme-option')) setTimeout(() => { sync(); setOpen(false); }, 0); });
    document.addEventListener('click', (e) => { if (!wrap.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
    new MutationObserver(sync).observe(list, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true, characterData: true });
    sync();
  }

  async refreshPixabayBackground() {
    const refreshBtn = document.getElementById('btn-refresh-bg');
    if (refreshBtn) refreshBtn.classList.add('spinning');
    const isAr = (SettingsModule.getSetting('uiLanguage') || 'ar') === 'ar';

    try {
      const bgSource = SettingsModule.getSetting('bgSource') || 'pixabay_all';
      if (bgSource.startsWith('pixabay_') && SettingsModule.getSetting('bgPinned')) {
        showToast(T('bgFixedNotice'), 'info', 4200);
        return;
      }
      if (bgSource === 'custom') {
        showToast(this._customBgText ? this._customBgText('refresh') : 'Custom wallpaper is fixed', 'info', 3000);
        return;
      }
      if (!bgSource.startsWith('pixabay_')) {
        const presets = ['royal_gold', 'emerald_mosque', 'fajr_sky', 'sapphire_mihrab', 'andalusian_sunset', 'madinah_slate'];
        const current = SettingsModule.getSetting('bgPreset') || 'royal_gold';
        const nextIdx = (presets.indexOf(current) + 1) % presets.length;
        const nextPreset = presets[nextIdx];
        await SettingsModule.setSetting('bgPreset', nextPreset);
        this.applyThemePalette();
        const options = document.querySelectorAll('.theme-option');
        options.forEach((o) => {
          const on = o.getAttribute('data-bg') === nextPreset;
          o.classList.toggle('active', on);
          o.setAttribute('aria-checked', String(on));
        });
        const lang = SettingsModule.getSetting('uiLanguage') || 'ar';
        const themeLabel = UI_TRANSLATIONS[lang]?.themeNames?.[nextPreset] || THEMES[nextPreset]?.name || nextPreset;
        showToast(T('toastThemeOn', { name: themeLabel }), 'wallpaper', 2000);
      } else {
        await this.applyBackground(true);
        showToast(T('toastBgRefreshed'), 'wallpaper', 2000);
      }
    } catch {
      showToast(T('toastBgRefreshFail'), 'error');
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
    if (!this._visBound) {
      this._visBound = true;
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) { clearInterval(this._masterTimer); this._masterTimer = null; }
        else if (!this._masterTimer) this.startMasterTimer();
      });
    }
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

    if (elH) elH.textContent = clockDigits(hStr, lang);
    if (elM) elM.textContent = clockDigits(mStr, lang);
    if (elAmpm) {
      elAmpm.textContent = ampm;
      elAmpm.style.display = timeFormat === '12' ? 'inline-block' : 'none';
    }
    if (elS) {
      elS.textContent = clockDigits(sStr, lang);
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
      if (data && data.prayerTimes) this.prayerTimings = data.prayerTimes;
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
    const dateKey = date.getFullYear() + '-' + date.getMonth() + '-' + date.getDate() + '|' + lang + '|' + SettingsModule.getSetting('numeralStyle');
    if (this._gregKey === dateKey) return;
    this._gregKey = dateKey;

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
      const locale = intlLocale(lang);
      const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
      el.textContent = date.toLocaleDateString(locale, options);
    }
  }

  /**
   * Labels that exist only in Arabic in newtab.html: the original for Arabic,
   * a translation for every other UI language.
   */
  localizeLocationSelects(lang) {
    // Value order: en, fr, tr, ur, id, es, de, ru, hi
    const TXT = {
      dstAuto: ["Automatic (follows your device clock)","Automatique (suit l’heure de l’appareil)","Otomatik (cihaz saatine göre)","خودکار (آپ کے آلے کی گھڑی کے مطابق)","Otomatis (mengikuti jam perangkat)","Automático (según el reloj del dispositivo)","Automatisch (nach der Geräteuhr)","Автоматически (по часам устройства)","स्वचालित (आपके डिवाइस की घड़ी के अनुसार)"],
      dstWinter: ["Standard winter time (no shift)","Heure d’hiver standard (sans décalage)","Standart kış saati (kaydırma yok)","معیاری سرمائی وقت (بغیر تبدیلی)","Waktu standar musim dingin (tanpa geser)","Horario de invierno (sin cambio)","Normale Winterzeit (keine Verschiebung)","Зимнее время (без сдвига)","मानक शीतकालीन समय (कोई बदलाव नहीं)"],
      dstSummer: ["Summer time (+1 hour)","Heure d’été (+1 heure)","Yaz saati (+1 saat)","گرمائی وقت (+1 گھنٹہ)","Waktu musim panas (+1 jam)","Horario de verano (+1 hora)","Sommerzeit (+1 Stunde)","Летнее время (+1 час)","ग्रीष्मकालीन समय (+1 घंटा)"],
      dstPlus: ["Manual +1 hour","Manuel +1 heure","Elle +1 saat","دستی +1 گھنٹہ","Manual +1 jam","Manual +1 hora","Manuell +1 Stunde","Вручную +1 час","मैन्युअल +1 घंटा"],
      dstMinus: ["Manual -1 hour","Manuel -1 heure","Elle -1 saat","دستی -1 گھنٹہ","Manual -1 jam","Manual -1 hora","Manuell -1 Stunde","Вручную -1 час","मैन्युअल -1 घंटा"],
      cityAuto: ["Automatic (GPS and network)","Automatique (GPS et réseau)","Otomatik (GPS ve ağ)","خودکار (GPS اور نیٹ ورک)","Otomatis (GPS dan jaringan)","Automático (GPS y red)","Automatisch (GPS und Netzwerk)","Автоматически (GPS и сеть)","स्वचालित (GPS और नेटवर्क)"],
      cityCustom: ["Custom location","Emplacement personnalisé","Özel konum","حسبِ ضرورت مقام","Lokasi khusus","Ubicación personalizada","Eigener Standort","Своё местоположение","कस्टम स्थान"],
      groupEgypt: ["Egypt","Égypte","Mısır","مصر","Mesir","Egipto","Ägypten","Египет","मिस्र"],
      groupOther: ["Other major cities","Autres grandes villes","Diğer büyük şehirler","دیگر بڑے شہر","Kota besar lainnya","Otras ciudades importantes","Weitere große Städte","Другие крупные города","अन्य प्रमुख शहर"],
      feedback: ["Send feedback","Envoyer un avis","Geri bildirim gönder","رائے بھیجیں","Kirim masukan","Enviar comentarios","Feedback senden","Отправить отзыв","प्रतिक्रिया भेजें"],
      rate: ["Rate the extension","Noter l’extension","Eklentiyi değerlendir","ایکسٹینشن کی درجہ بندی کریں","Beri nilai ekstensi","Valorar la extensión","Erweiterung bewerten","Оценить расширение","एक्सटेंशन को रेट करें"],
      whatsNew: ["What's new","Nouveautés","Yenilikler","نیا کیا ہے","Yang baru","Novedades","Neuigkeiten","Что нового","नया क्या है"],
      sections: ["Settings sections","Sections des paramètres","Ayar bölümleri","ترتیبات کے حصے","Bagian pengaturan","Secciones de ajustes","Einstellungsbereiche","Разделы настроек","सेटिंग्स के अनुभाग"],
      prayers: ["Prayer times","Horaires de prière","Namaz vakitleri","اوقاتِ نماز","Jadwal salat","Horarios de oración","Gebetszeiten","Время намазов","नमाज़ के समय"],
      verse: ["Verse","Verset","Ayet","آیت","Ayat","Aleya","Vers","Аят","आयत"],
      repeatVerse: ["Repeat verse","Répéter le verset","Ayeti tekrarla","آیت دہرائیں","Ulangi ayat","Repetir aleya","Vers wiederholen","Повторять аят","आयत दोहराएँ"],
      repeatSection: ["Repeat a section","Répéter un passage","Bölüm tekrarla","حصہ دہرائیں","Ulangi bagian","Repetir un fragmento","Abschnitt wiederholen","Повторять отрывок","हिस्सा दोहराएँ"],
      abRepeat: ["Repeat section A-B (memorization)","Répéter le passage A-B (mémorisation)","A-B bölümünü tekrarla (ezber)","حصہ A-B دہرائیں (حفظ)","Ulangi bagian A-B (hafalan)","Repetir fragmento A-B (memorización)","Abschnitt A-B wiederholen (Auswendiglernen)","Повтор отрывка A-B (заучивание)","A-B हिस्सा दोहराएँ (हिफ़्ज़)"]
    };
    const i = Math.max(0, ['en', 'fr', 'tr', 'ur', 'id', 'es', 'de', 'ru', 'hi'].indexOf(lang));
    const isAr = lang === 'ar';
    const swap = (el, attr, text) => {
      if (!el) return;
      const key = 'ar' + attr.replace('-', '');
      const current = attr === 'text' ? el.textContent : el.getAttribute(attr);
      if (el.dataset[key] === undefined) el.dataset[key] = current || '';
      const value = isAr || !text ? el.dataset[key] : text;
      if (attr === 'text') el.textContent = value; else el.setAttribute(attr, value);
    };
    const t = (k) => TXT[k][i];

    const DST = { auto: 'dstAuto', winter: 'dstWinter', summer: 'dstSummer', plus1: 'dstPlus', minus1: 'dstMinus' };
    document.querySelectorAll('#setting-dst-mode option').forEach((o) => {
      if (DST[o.value]) swap(o, 'text', t(DST[o.value]));
    });

    // City names have no Intl source; Latin-script languages share the English spelling.
    const CITIES = {
      fr: { kuwait: 'Koweït' },
      tr: { kuwait: 'Kuveyt' },
      id: { kuwait: 'Kota Kuwait' },
      es: { kuwait: 'Ciudad de Kuwait' },
      de: { kuwait: 'Kuwait-Stadt' },
      ru: {"cairo":"Каир","giza":"Гиза и Докки","alexandria":"Александрия","mansoura":"Мансура","tanta":"Танта","port_said":"Порт-Саид","suez":"Суэц","ismailia":"Исмаилия","faiyum":"Эль-Файюм","zagazig":"Эз-Заказик","damanhour":"Даманхур","shebin":"Шибин-эль-Ком","beni_suef":"Бени-Суэйф","minya":"Эль-Минья","asyut":"Асьют","sohag":"Сохаг","qena":"Кена","luxor":"Луксор","aswan":"Асуан","hurghada":"Хургада","sharm":"Шарм-эш-Шейх","arish":"Эль-Ариш","marsa_matruh":"Марса-Матрух","makkah":"Мекка","madinah":"Медина","riyadh":"Эр-Рияд","jerusalem":"Иерусалим","dubai":"Дубай","kuwait":"Эль-Кувейт","doha":"Доха","amman":"Амман","baghdad":"Багдад","casablanca":"Касабланка","algiers":"Алжир","tunis":"Тунис","istanbul":"Стамбул"},
      hi: {"cairo":"काहिरा","giza":"गीज़ा और दोक्की","alexandria":"अलेक्ज़ेंड्रिया","mansoura":"मंसूरा","tanta":"तांता","port_said":"पोर्ट सईद","suez":"स्वेज़","ismailia":"इस्माइलिया","faiyum":"फ़य्यूम","zagazig":"ज़गाज़िग","damanhour":"दमनहूर","shebin":"शिबीन अल-कौम","beni_suef":"बनी सुएफ़","minya":"मिन्या","asyut":"अस्यूत","sohag":"सोहाग","qena":"क़ेना","luxor":"लक्सर","aswan":"असवान","hurghada":"हुरघादा","sharm":"शर्म अल-शेख़","arish":"अरीश","marsa_matruh":"मर्सा मतरूह","makkah":"मक्का","madinah":"मदीना","riyadh":"रियाद","jerusalem":"यरूशलम","dubai":"दुबई","kuwait":"कुवैत सिटी","doha":"दोहा","amman":"अम्मान","baghdad":"बग़दाद","casablanca":"कासाब्लांका","algiers":"अल्जीयर्स","tunis":"ट्यूनिस","istanbul":"इस्तांबुल"}
    };
    const REGIONS = { 'السعودية': 'SA', 'فلسطين': 'PS', 'الإمارات': 'AE', 'الكويت': 'KW', 'قطر': 'QA', 'الأردن': 'JO', 'العراق': 'IQ', 'المغرب': 'MA', 'الجزائر': 'DZ', 'تونس': 'TN', 'تركيا': 'TR' };
    const regionNames = new Intl.DisplayNames([isAr ? 'ar' : lang || 'en'], { type: 'region' });
    document.querySelectorAll('#setting-city-preset option').forEach((o) => {
      const preset = PrayerModule.CITY_PRESETS[o.value];
      let text = o.value === 'auto' ? t('cityAuto') : o.value === 'custom' ? t('cityCustom') : '';
      // Urdu reads the Arabic originals natively.
      if (preset && lang !== 'ur') {
        const name = CITIES[lang]?.[o.value] || preset.nameEn;
        const region = o.value === 'kuwait' ? null : REGIONS[preset.country];
        text = region ? `${name} (${regionNames.of(region)})` : name;
      }
      swap(o, 'text', text);
    });
    document.querySelectorAll('#setting-city-preset optgroup').forEach((g, n) => swap(g, 'label', t(['groupEgypt', 'groupOther'][n])));

    const ARIA = {
      'link-feedback': ['title', 'feedback'],
      'link-rate': ['title', 'rate'],
      'btn-whats-new-top': ['title', 'whatsNew', 'aria-label'],
      'btn-whats-new-float': ['title', 'whatsNew', 'aria-label'],
      'settings-nav': ['aria-label', 'sections'],
      'prayer-strip': ['aria-label', 'prayers'],
      'quran-footer': ['aria-label', 'verse'],
      'repeat-panel': ['aria-label', 'repeatVerse'],
      'ab-panel': ['aria-label', 'repeatSection'],
      'audio-ab-btn': ['title', 'abRepeat', 'aria-label']
    };
    for (const [id, [attr, k, also]] of Object.entries(ARIA)) {
      const el = document.getElementById(id);
      if (el?.hasAttribute(attr)) swap(el, attr, t(k));
      if (also && el?.hasAttribute(also)) swap(el, also, t(k));
    }
    document.getElementById('btn-close-whats-new')?.setAttribute('aria-label', T('btnClose', {}, lang));
    // Dialogs and toasts built before a language switch keep their close label otherwise.
    document.querySelectorAll('.fd-x, .toast-close').forEach((b) => b.setAttribute('aria-label', T('btnClose', {}, lang)));
  }

  updateHijriDate(hijriData) {
    const el = document.getElementById('hijri-date-text');
    if (!el) return;

    const lang = SettingsModule.getSetting('uiLanguage') || 'ar';
    if (lang !== 'ar') {
      el.textContent = PrayerModule.getHijriDate(lang);
      return;
    }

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

  tickCountdown() {
    const next = PrayerModule.getNextPrayer();
    if (!next) return;

    const dom = this.dom || {};
    const nameEl = dom.nextPrayerName || document.getElementById('next-prayer-name');
    const hEl = dom.cdH || document.getElementById('cd-hours') || document.getElementById('countdown-hours');
    const mEl = dom.cdM || document.getElementById('cd-minutes') || document.getElementById('countdown-minutes');
    const sEl = dom.cdS || document.getElementById('cd-seconds') || document.getElementById('countdown-seconds');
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

    if (hEl) hEl.textContent = clockDigits(hStr, lang);
    if (mEl) mEl.textContent = clockDigits(mStr, lang);
    if (sEl) sEl.textContent = clockDigits(sStr, lang);

    // Hide leading zero units: no "00 hours" and no "00 minutes" (e.g. only seconds in the last minute)
    const showH = hours > 0;
    const showM = hours > 0 || minutes > 0;
    const toggle = (id, show) => { const el = document.getElementById(id); if (el) el.style.display = show ? '' : 'none'; };
    toggle('countdown-hours-unit', showH);
    toggle('countdown-hours-sep', showH);
    toggle('countdown-minutes-unit', showM);
    toggle('countdown-minutes-sep', showM);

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
          const hFormatted = clockDigits(String(h12).padStart(2, '0'), lang);
          const mFormatted = clockDigits(String(m).padStart(2, '0'), lang);
          el.innerHTML = `<span dir="ltr">${hFormatted}:${mFormatted}</span> <span class="prayer-ampm">${ampm}</span>`;
        } else {
          const hFormatted = clockDigits(String(h).padStart(2, '0'), lang);
          const mFormatted = clockDigits(String(m).padStart(2, '0'), lang);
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
      const uiLang = SettingsModule.getSetting('uiLanguage') || 'ar';
      let translationKey = SettingsModule.getSetting('translation');
      if (uiLang === 'en' && (!translationKey || translationKey === 'ar')) {
        translationKey = 'eng-abdelhaleem';
        await SettingsModule.setSetting('translation', translationKey);
        await SettingsModule.setSetting('language', 'translated');
      }
      if (translationKey && translationKey !== 'ar') {
        QuranModule.setTranslation(translationKey);
      } else {
        QuranModule.setTranslation(null);
      }

      const autoVerse = SettingsModule.getSetting('autoVerse') !== false;
      const verse = await QuranModule.initQuran(autoVerse);
      if (verse) {
        if (translationKey && translationKey !== 'ar' && (!verse.translation || verse.translation === '')) {
          try {
            const transResult = await QuranModule.fetchAyahBySurah(
              verse.surah.number,
              verse.numberInSurah,
              translationKey
            );
            if (transResult && transResult.translation) {
              verse.translation = transResult.translation;
            }
          } catch (err) {
            console.warn('Athar TAB: Could not fetch initial verse translation:', err);
          }
        }
        this.currentVerse = verse;
        this.renderVerse(verse);
      }
    } catch (e) {
      console.error('Error loading Quran verse:', e);
    }
  }

  /**
   * Generates the authentic Medina Mushaf Ayah Rosette Marker HTML
   * enclosing the Ayah number in Arabic-Indic numerals.
   */
  buildAyahMarkerHtml(ayahNum) {
    const num = parseInt(ayahNum, 10) || 1;
    const arabicNum = toArabicNumerals(num);
    const digitsClass = num >= 100 ? ' digits-3' : '';
    return `<span class="quran-ayah-marker${digitsClass}" aria-label="${T('verseWord', { n: ayahNum })}" title="${T('verseWord', { n: ayahNum })}">` +
      `<svg class="ayah-rosette-svg" viewBox="0 0 38 38" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">` +
        `<circle cx="19" cy="19" r="11" class="ayah-rosette-disc"/>` +
        `<circle cx="19" cy="19" r="13.5" stroke="currentColor" stroke-width="1" stroke-dasharray="2 1.5" opacity="0.75"/>` +
        `<circle cx="19" cy="19" r="11.5" stroke="currentColor" stroke-width="1.3"/>` +
        `<circle cx="19" cy="19" r="9.5" stroke="currentColor" stroke-width="0.8" opacity="0.85"/>` +
        `<path d="M12 11.5 C12 6, 15.5 3, 19 1.5 C22.5 3, 26 6, 26 11.5 C24 8.5, 21.5 7, 19 7 C16.5 7, 14 8.5, 12 11.5 Z" fill="currentColor"/>` +
        `<circle cx="19" cy="2" r="1" fill="currentColor"/>` +
        `<path d="M12 26.5 C12 32, 15.5 35, 19 36.5 C22.5 35, 26 32, 26 26.5 C24 29.5, 21.5 31, 19 31 C16.5 31, 14 29.5, 12 26.5 Z" fill="currentColor"/>` +
        `<circle cx="19" cy="36" r="1" fill="currentColor"/>` +
        `<path d="M7.5 19 C6 17, 4.5 17.5, 3.5 19 C4.5 20.5, 6 21, 7.5 19 Z" fill="currentColor"/>` +
        `<path d="M30.5 19 C32 17, 33.5 17.5, 34.5 19 C33.5 20.5, 32 21, 30.5 19 Z" fill="currentColor"/>` +
      `</svg>` +
      `<span class="ayah-marker-number">${arabicNum}</span>` +
    `</span>`;
  }

  /**
   * Formats Arabic verse text to authentic Quran book (Mushaf) style,
   * cleanly attaching the Medina Ayah Rosette beside the Ayah number.
   */
  formatQuranArabicWithRosettes(text, ayahNum) {
    if (!text) return '';
    let formatted = escapeHtml(String(text).trim());

    // If text contains internal markers (e.g. ﴿١﴾, ﴿2﴾, ۝١, etc.), replace each with the rosette
    const hasInternalMarkers = /[﴿(][٠-٩0-9]+[﴾)]|[۝\u06DD][\s\u200B]*[٠-٩0-9]*/.test(formatted);
    if (hasInternalMarkers) {
      formatted = formatted.replace(/(?:[۝\u06DD][\s\u200B]*([٠-٩0-9]+)|[﴿(]([٠-٩0-9]+)[﴾)])/g, (match, p1, p2) => {
        const raw = p1 || p2;
        const western = raw.replace(/[٠-٩]/g, (d) => ({ '٠':'0','١':'1','٢':'2','٣':'3','٤':'4','٥':'5','٦':'6','٧':'7','٨':'8','٩':'9' })[d] || d);
        const parsed = parseInt(western, 10) || raw;
        return this.buildAyahMarkerHtml(parsed);
      });
      return `<span class="quran-verse-text">${formatted}</span>`;
    }

    // Standard single ayah: clean any accidental trailing markers and append the rosette
    formatted = formatted.replace(/[\s\u200B]*[۝\u06DD][\s\u200B]*[٠-٩0-9]*/g, '');
    formatted = formatted.replace(/[\s\u200B]*[﴿(][٠-٩0-9]+[﴾)][\s\u200B]*$/g, '').trim();

    const markerHtml = this.buildAyahMarkerHtml(ayahNum);
    return `<span class="quran-verse-text">${this.wrapQuranWords(formatted)}</span> ${markerHtml}`;
  }

  /** Wraps each Arabic word in a span so it can be highlighted while the ayah is recited. */
  wrapQuranWords(escapedText) {
    const hasLetter = (s) => /[\u0621-\u064A\u0671-\u06D3]/.test(s);
    const words = [];
    String(escapedText).split(/\s+/).filter(Boolean).forEach((tok) => {
      // stop/pause signs and other mark-only tokens belong to the previous word
      if (!hasLetter(tok) && words.length) words[words.length - 1] += ' ' + tok;
      else words.push(tok);
    });
    return words.map((w, i) => `<span class="qw" data-w="${i}">${w}</span>`).join(' ');
  }

  /** Measures word weights (base letters) used to estimate when each word is recited. */
  indexQuranWords(container) {
    this.quranWordEls = container ? Array.from(container.querySelectorAll('.qw')) : [];
    const diacritics = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF\u200B-\u200F\u0640\s]/g;
    const weights = this.quranWordEls.map((el) => Math.max(1, el.textContent.replace(diacritics, '').length) + 0.8);
    if (weights.length) weights[weights.length - 1] += 1.5; // the last word is usually held longer
    const total = weights.reduce((s, w) => s + w, 0) || 1;
    let acc = 0;
    this.quranWordBounds = weights.map((w) => { acc += w; return acc / total; }); // cumulative 0..1
    this.quranActiveWord = -1;
  }

  /** True for reciters whose ayah positions are only estimated (no published timings): no word highlight for them. */
  isEstimatedReciter() {
    const id = SettingsModule.getSetting('reciter') || 'ar.alafasy';
    if (this._estId !== id) {
      this._estId = id;
      this._estVal = Boolean(QuranModule.getStreamConfig?.(id)?.limited);
    }
    return this._estVal;
  }

  /** Moves the highlight to the word being recited at progress cur/total (seconds). */
  highlightQuranWord(curSec, totalSec) {
    // An estimated position would often land on the wrong word, so these reciters get no highlight at all
    if (this.isEstimatedReciter()) {
      if (this.quranActiveWord !== -1) this.clearQuranWordHighlight();
      return;
    }
    const els = this.quranWordEls;
    if (!els || !els.length || !(totalSec > 0)) return;
    const f = Math.max(0, Math.min(0.9999, curSec / totalSec));
    let idx = this.quranWordBounds.findIndex((b) => f < b);
    if (idx < 0) idx = els.length - 1;
    if (idx === this.quranActiveWord) return;
    this.quranActiveWord = idx;
    els.forEach((el, i) => {
      el.classList.toggle('is-active', i === idx);
      el.classList.toggle('is-read', i < idx);
    });
  }

  /** Click a word: recitation continues from that word and the tafseer follows the verse and word. */
  async jumpToQuranWord(wordEl) {
    const idx = (this.quranWordEls || []).indexOf(wordEl);
    if (idx < 0 || !this.currentVerse) return;
    const verse = this.currentVerse;
    const fraction = idx === 0 ? 0 : this.quranWordBounds[idx - 1];
    const token = (this._wordJumpToken = (this._wordJumpToken || 0) + 1);

    // visual feedback right away
    this.quranActiveWord = -1;
    this.highlightQuranWord(fraction + 0.0001, 1);

    // tafseer: keep it open on this ayah and show which word was picked
    this._tafseerWord = wordEl.textContent.replace(/[ۖ-ۜ۟-ۨs]+$/g, '').trim();
    const drawer = document.getElementById('quran-tafseer-card');
    if (drawer && drawer.style.display === 'block') this.loadTafseer(verse);

    // sound: start the ayah if idle, then seek; resume if paused
    const state = this.currentAudioState;
    if (state !== 'playing' && state !== 'paused') {
      await this.playAudioInternal();
      for (let i = 0; i < 40 && this.currentAudioState !== 'playing'; i++) {
        await new Promise((r) => setTimeout(r, 100));
        if (token !== this._wordJumpToken) return;
      }
    }
    if (token !== this._wordJumpToken || !this.quranPlayer) return;
    await this.quranPlayer.seekToFraction(fraction);
    if (this.isPaused) await this.quranPlayer.resume();
    this.highlightQuranWord(fraction + 0.0001, 1);
  }

  clearQuranWordHighlight() {
    this.quranActiveWord = -1;
    (this.quranWordEls || []).forEach((el) => el.classList.remove('is-active', 'is-read'));
  }

  renderVerse(verse) {
    if (!verse) return;

    if (verse.surah) {
      const meta = QuranModule.getSurah(verse.surah.number);
      if (meta) {
        verse.surah.numberOfAyahs = meta.totalVerses;
        verse.surah.totalVerses = meta.totalVerses;
        if (!verse.surah.name) verse.surah.name = meta.nameArabic;
        if (!verse.surah.englishName) verse.surah.englishName = meta.nameEnglish;
      }
    }

    const uiLang = SettingsModule.getSetting('uiLanguage') || 'ar';
    const arabicEl = document.getElementById('quran-arabic-text');
    const translationEl = document.getElementById('quran-translation-text');
    const surahNameEl = document.getElementById('surah-name-display');
    const verseNumEl = document.getElementById('verse-number-display');
    const revelationEl = document.getElementById('surah-revelation');
    const bismillahEl = document.getElementById('quran-bismillah');
    const drawer = document.getElementById('quran-tafseer-card');
    const btnTafseer = document.getElementById('btn-tafseer');

    // Keep the tafseer drawer open when the verse changes (e.g. recitation moves to the next ayah)
    const drawerWasOpen = Boolean(drawer && drawer.style.display === 'block');
    if (drawer && !drawerWasOpen) drawer.style.display = 'none';
    if (btnTafseer && !drawerWasOpen) btnTafseer.classList.remove('active');

    const ayahNum = verse.numberInSurah || verse.number || 1;
    if (this._tafseerVerseKey !== verse.number) { this._tafseerVerseKey = verse.number; this._tafseerWord = ''; }

    if (arabicEl) {
      arabicEl.innerHTML = this.formatQuranArabicWithRosettes(verse.text || '', ayahNum);
      this.indexQuranWords(arabicEl);
      arabicEl.classList.toggle('long-verse', (verse.text || '').length > 250);
    }

    // Translation Display
    const settingLang = SettingsModule.getSetting('language');
    if (translationEl) {
      // Show whatever translation the user picked, whatever the interface language is
      const wantsTranslation = settingLang !== 'ar' && SettingsModule.getSetting('translation') !== 'ar';
      if (wantsTranslation && verse.translation) {
        translationEl.style.display = 'block';
        translationEl.textContent = verse.translation;
      } else {
        translationEl.style.display = 'none';
      }
    }

    // Reference & Metadata
    if (surahNameEl) {
      if (uiLang === 'ar') {
        surahNameEl.textContent = verse.surah ? (verse.surah.name || verse.surah.englishName) : '';
      } else {
        surahNameEl.textContent = surahLabel(verse.surah?.number, uiLang) || verse.surah?.englishName || verse.surah?.name || '';
      }
    }
    if (verseNumEl) {
      const aNum = verse.numberInSurah || verse.number || 1;
      verseNumEl.textContent = T('verseWord', { n: aNum }, uiLang);
    }
    if (revelationEl) {
      const isMeccan = (verse.revelationPlace === 'مكية' || String(verse.revelationPlace).toLowerCase().includes('mecc') || String(verse.revelationPlace).toLowerCase().includes('makk'));
      revelationEl.textContent = T(isMeccan ? 'meccan' : 'medinan', {}, uiLang);
    }

    // Bismillah display
    this.updateBismillahVisibility(verse);

    const surahBtnLabel = document.getElementById('btn-select-surah-label');
    if (surahBtnLabel) {
      const nm = uiLang === 'ar' ? verse.surah?.name : (surahLabel(verse.surah?.number, uiLang) || verse.surah?.englishName);
      surahBtnLabel.textContent = nm ? T('surahWord', { name: nm }, uiLang) : T('surahsFallback', {}, uiLang);
    }

    this.updateBookmarkButtonState(verse);
    if (drawerWasOpen) this.loadTafseer(verse);

    // Pre-fetch & decode current + upcoming Ayahs in background when idle so Play & transitions start instantly
    if (!this.isPlaying && !this.isPaused) {
      this.preloadNextAyah();
    }
    this.renderNextAyah(verse);
  }

  // Mushaf-style pair: ayah N and N+1 flow inline in one paragraph. While N+1 recites, the
  // pair stays (N shown before it, dimmed) so the second ayah never jumps away mid-pair.
  async renderNextAyah(verse = this.currentVerse) {
    const arabicEl = document.getElementById('quran-arabic-text');
    if (!arabicEl || !verse) return;
    arabicEl.querySelector('.quran-companion')?.remove();
    if (!this._nextAyahMq) {
      this._nextAyahMq = window.matchMedia('(min-width: 900px) and (min-height: 720px)');
      this._nextAyahMq.addEventListener('change', () => this.renderNextAyah());
    }

    const surahNum = parseInt(verse.surah?.number, 10);
    const ayahNum = parseInt(verse.numberInSurah, 10);
    const total = QuranModule.getSurah(surahNum)?.totalVerses || 0;
    const pair = this._ayahPair;
    const isSecond = !!pair && pair.surah === surahNum && ayahNum === pair.first + 1;
    if (!isSecond) this._ayahPair = null;
    const otherNum = isSecond ? ayahNum - 1 : ayahNum + 1;
    const section = document.getElementById('quran-section');
    const roomy = this._nextAyahMq.matches && (!section || section.clientHeight === 0 || section.clientHeight >= 260);
    if (!roomy || !surahNum || !ayahNum || otherNum < 1 || otherNum > total) return;

    // Cached text renders the pair synchronously, so the companion never blinks out and back in.
    this._ayahTextCache = this._ayahTextCache || new Map();
    if (verse.text) this._ayahTextCache.set(`${surahNum}:${ayahNum}`, String(verse.text)); // ready when N+1 shows N before it
    const key = `${surahNum}:${otherNum}`;
    let otherText = this._ayahTextCache.get(key);
    if (!otherText) {
      try {
        const other = await QuranModule.fetchAyahBySurah(surahNum, otherNum);
        if (this.currentVerse !== verse || !other?.text) return;
        otherText = String(other.text);
        if (this._ayahTextCache.size > 40) this._ayahTextCache.clear();
        this._ayahTextCache.set(key, otherText);
      } catch (_) { return; /* offline or not cached: stay single-ayah */ }
    }
    // Room check only when opening a pair; once open, the second ayah always completes it.
    if (!isSecond && String(verse.text || '').length + otherText.length > 420) { this._ayahPair = null; return; }
    arabicEl.querySelector('.quran-companion')?.remove();
    const span = document.createElement('span');
    span.className = 'quran-companion' + (isSecond ? ' is-done' : '');
    span.setAttribute('role', 'button');
    span.tabIndex = 0;
    span.setAttribute('aria-label', T('verseWord', { n: otherNum }));
    // No .qw word spans here: word highlighting must only index the active ayah.
    const text = `<span class="quran-companion-text">${escapeHtml(otherText.replace(/[\s\u200b]*[\u06DD\u06DE][\s\u200b]*[\u0660-\u06690-9]*/g, '').trim())}</span>`;
    const marker = this.buildAyahMarkerHtml(otherNum);
    span.innerHTML = isSecond ? `${text} ${marker} ` : ` ${text} ${marker}`;
    const jump = (e) => {
      e.stopPropagation(); // the verse box itself toggles playback on click
      this.loadSpecificAyah(surahNum, otherNum, { keepPlaying: this.isPlaying });
    };
    span.addEventListener('click', jump);
    span.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); jump(e); } });
    if (isSecond) arabicEl.prepend(span); else arabicEl.append(span);
    if (!isSecond) this._ayahPair = { surah: surahNum, first: ayahNum };
  }

  tafseerText(key) {
    const lang = SettingsModule.getSetting('uiLanguage') || 'ar';
    const tt = UI_TRANSLATIONS[lang] || UI_TRANSLATIONS.ar;
    return tt[key] || UI_TRANSLATIONS.en[key] || UI_TRANSLATIONS.ar[key] || '';
  }

  // The English UI keeps its own choice (default: an English tafsir), so the Arabic one stays untouched.
  tafseerChoice() {
    const lang = SettingsModule.getSetting('uiLanguage') || 'ar';
    const key = lang === 'en' ? 'tafseerSourceEn' : 'tafseerSource';
    const list = QuranModule.TAFSEER_SOURCES.filter((t) => !t.lang || t.lang === lang);
    const fallback = lang === 'en' ? 'mukhtasar-en' : QuranModule.DEFAULT_TAFSEER_SOURCE;
    const src = list.find((t) => t.id === SettingsModule.getSetting(key)) || list.find((t) => t.id === fallback) || list[0];
    return { lang, key, list, src };
  }

  populateTafseerSources() {
    const sel = document.getElementById('tafseer-source-select');
    if (!sel) return;
    const { lang, list, src } = this.tafseerChoice();
    sel.innerHTML = '';
    list.forEach((t) => {
      const opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = lang === 'ar' ? t.ar : t.en;
      sel.appendChild(opt);
    });
    sel.value = src.id;
    sel.setAttribute('aria-label', this.tafseerText('tafseerSourceLabel'));
    this.updateTafseerBadge();
  }

  updateTafseerBadge() {
    const badge = document.querySelector('.tafseer-badge');
    if (!badge) return;
    const { lang, src } = this.tafseerChoice();
    badge.textContent = lang === 'ar' ? src.ar : src.en;
  }

  async loadTafseer(verse = this.currentVerse) {
    const bodyText = document.getElementById('tafseer-body-text');
    if (!bodyText || !verse) return;
    const surahNum = verse.surah?.number || 1;
    const ayahNum = verse.numberInSurah || 1;
    const { lang, src } = this.tafseerChoice();
    const token = (this._tafseerToken = (this._tafseerToken || 0) + 1);

    // Reference chip: which verse this tafseer belongs to
    const refEl = document.getElementById('tafseer-ref');
    if (refEl) {
      const uiL = SettingsModule.getSetting('uiLanguage') || 'ar';
      const nm = uiL === 'ar' ? (verse.surah?.name || '') : (surahLabel(verse.surah?.number, uiL) || verse.surah?.englishName || verse.surah?.name || '');
      refEl.textContent = nm + ' • ' + this.azkarNum(ayahNum) + (this._tafseerWord ? ' • «' + this._tafseerWord + '»' : '');
    }
    this.updateTafseerBadge();

    // Keep the previous text visible (dimmed) while the next one loads, so the drawer never flashes empty
    const hadContent = bodyText.dataset.loaded === '1';
    bodyText.classList.add('is-loading');
    if (!hadContent) bodyText.textContent = this.tafseerText('tafseerLoading');

    let taf = null;
    if (navigator.onLine !== false) taf = await QuranModule.getTafseer(surahNum, ayahNum, src.id);
    if (token !== this._tafseerToken) return; // a newer request superseded this one
    bodyText.classList.remove('is-loading');
    bodyText.setAttribute('dir', src.lang ? 'ltr' : 'rtl');
    bodyText.setAttribute('lang', src.lang || 'ar');

    if (taf) {
      // Escape first, then mark Quran quotes so they render in the Mushaf font. Each source marks them differently:
      // «…» jalalayn, ﴿…﴾ / {…} baghawi, "( … )" with inner spaces waseet/qurtubi, leading Uthmani-script ayah in siraj.
      // shortcut: unmarked Quran text (muyassar, parts of qurtubi) stays plain; tight "(…)" asides are left alone.
      const q = '<span class="tafseer-quote">$&</span>';
      bodyText.innerHTML = src.lang ? escapeHtml(String(taf)) : escapeHtml(String(taf))
        .replace(/^[^(]*[ۖ-ۭ][^(]*/, q)
        .replace(/«[^»]+»|﴿[^﴾]+﴾|\{[^}]+\}|\(\s[^()]+?\s\)/g, q);
      bodyText.dataset.loaded = '1';
      bodyText.classList.remove('is-error');
      bodyText.classList.remove('tafseer-swap');
      void bodyText.offsetWidth;
      bodyText.classList.add('tafseer-swap');
      bodyText.scrollTop = 0;
    } else {
      bodyText.dataset.loaded = '0';
      bodyText.classList.add('is-error');
      bodyText.setAttribute('dir', lang === 'ar' || lang === 'ur' ? 'rtl' : 'ltr');
      bodyText.setAttribute('lang', lang);
      bodyText.textContent = '';
      const msg = document.createElement('div');
      msg.className = 'tafseer-error-msg';
      msg.textContent = navigator.onLine === false ? this.tafseerText('tafseerOffline') : this.tafseerText('tafseerUnavailable');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tafseer-retry';
      btn.textContent = T('netRetry');
      btn.addEventListener('click', () => this.loadTafseer());
      bodyText.append(msg, btn);
      if (navigator.onLine === false && !this._tafOnlineBound) {
        this._tafOnlineBound = true;
        const once = () => { this._tafOnlineBound = false; window.removeEventListener('online', once); const d = document.getElementById('quran-tafseer-card'); if (d && d.style.display === 'block') this.loadTafseer(); };
        window.addEventListener('online', once);
      }
    }
  }

  async toggleTafseer() {
    const drawer = document.getElementById('quran-tafseer-card');
    const btnTafseer = document.getElementById('btn-tafseer');
    if (!drawer) return;

    if (drawer.style.display !== 'none') {
      drawer.style.display = 'none';
      if (btnTafseer) btnTafseer.classList.remove('active');
      return;
    }

    drawer.style.display = 'block';
    if (btnTafseer) btnTafseer.classList.add('active');
    this.populateTafseerSources();
    await this.loadTafseer();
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
      showToast(T('toastVerseFail'), 'error');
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
    
    if (select) {
      const val = String(this.repeatTarget);
      if (!Array.from(select.options).some((o) => o.value === val)) {
        select.querySelectorAll('option[data-custom]').forEach((o) => o.remove());
        const o = document.createElement('option');
        o.value = val;
        o.dataset.custom = '1';
        o.textContent = val + T('repeatCustomSuffix');
        select.appendChild(o);
      }
      if (select.value !== val) select.value = val;
    }

    if (this.repeatTarget === 'infinite') {
      if (repeatBtn) repeatBtn.classList.add('active');
      if (badge) {
        badge.style.display = 'block';
        badge.textContent = '∞';
      }
      if (showNotification) showToast(T('toastMemInfinite'), 'info');
    } else if (this.repeatTarget > 1) {
      if (repeatBtn) repeatBtn.classList.add('active');
      if (badge) {
        badge.style.display = 'block';
        badge.textContent = `${this.repeatTarget}x`;
      }
      if (showNotification) showToast(T('toastMemRepeat', { n: Number(this.repeatTarget) }), 'info');
    } else {
      if (repeatBtn) repeatBtn.classList.remove('active');
      if (badge) badge.style.display = 'none';
      if (showNotification) showToast(T('toastRepeatOff'), 'info');
    }

    SettingsModule.setSetting('audioRepeat', String(this.repeatTarget));
    this.quranPlayer?.rescheduleNext();
    this.renderRepeatPanel();
  }

  // ─── VERSE REPEAT PANEL (presets + any custom number) ───────────────────────

  initRepeatPanel() {
    const btn = document.getElementById('audio-repeat-btn');
    const panel = document.getElementById('repeat-panel');
    if (!btn || !panel) return;
    const setOpen = (open) => {
      panel.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      if (open) this.renderRepeatPanel(true);
    };
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', (e) => { e.stopPropagation(); setOpen(panel.hidden); });
    document.addEventListener('mousedown', (e) => {
      if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) setOpen(false); });
    const apply = (v) => this.setRepeatTarget(v, false);
    const current = () => (this.repeatTarget === 'infinite' ? 1 : (parseInt(this.repeatTarget, 10) || 1));
    panel.addEventListener('click', (e) => {
      const el = e.target.closest('[data-rp]');
      if (!el) return;
      const k = el.dataset.rp;
      if (k === 'minus') apply(Math.max(1, current() - 1));
      else if (k === 'plus') apply(Math.min(999, current() + 1));
      else if (k === 'inf') apply('infinite');
      else apply(k);
    });
    panel.addEventListener('change', (e) => {
      if (!e.target.matches('[data-rp-input]')) return;
      const n = Math.max(1, Math.min(999, parseInt(e.target.value, 10) || 1));
      apply(n);
    });
    panel.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.matches('[data-rp-input]')) { e.preventDefault(); e.target.blur(); }
    });
    this.renderRepeatPanel(true);
  }

  renderRepeatPanel(force = false) {
    const panel = document.getElementById('repeat-panel');
    if (!panel || (panel.hidden && !force)) return;
    if (panel.contains(document.activeElement) && document.activeElement.matches('[data-rp-input]')) return;
    const REPEAT_TXT = {
      ar: { title: "تكرار الآية", off: "إيقاف", times: "مرات", custom: "عدد مخصص", hint: "اختر عدداً جاهزاً أو اكتب أي رقم من ١ إلى ٩٩٩" },
      en: { title: "Repeat verse", off: "Off", times: "times", custom: "Custom number", hint: "Pick a preset or type any number from 1 to 999" },
      fr: { title: "Répéter le verset", off: "Désactivé", times: "fois", custom: "Nombre personnalisé", hint: "Choisissez un préréglage ou saisissez un nombre de 1 à 999" },
      tr: { title: "Ayeti tekrarla", off: "Kapalı", times: "kez", custom: "Özel sayı", hint: "Hazır bir değer seçin veya 1 ile 999 arasında bir sayı yazın" },
      ur: { title: "آیت دہرائیں", off: "بند", times: "بار", custom: "اپنی تعداد", hint: "کوئی تعداد چنیں یا 1 سے 999 تک کوئی عدد لکھیں" },
      id: { title: "Ulangi ayat", off: "Mati", times: "kali", custom: "Jumlah khusus", hint: "Pilih angka yang tersedia atau ketik angka 1 sampai 999" },
      es: { title: "Repetir aleya", off: "No", times: "veces", custom: "Número personalizado", hint: "Elige un valor o escribe un número del 1 al 999" },
      de: { title: "Vers wiederholen", off: "Aus", times: "Mal", custom: "Eigene Anzahl", hint: "Vorgabe wählen oder eine Zahl von 1 bis 999 eingeben" },
      ru: { title: "Повтор аята", off: "Выкл.", times: "раз", custom: "Своё число", hint: "Выберите вариант или введите число от 1 до 999" },
      hi: { title: "आयत दोहराएँ", off: "बंद", times: "बार", custom: "अपनी संख्या", hint: "कोई संख्या चुनें या 1 से 999 तक कोई भी अंक लिखें" }
    };
    const L = REPEAT_TXT[(SettingsModule.getSetting('uiLanguage') || 'ar')] || REPEAT_TXT.en;
    const inf = this.repeatTarget === 'infinite';
    const n = inf ? 1 : (parseInt(this.repeatTarget, 10) || 1);
    const chip = (key, label, on) => '<button type="button" class="rp-chip' + (on ? ' on' : '') + '" data-rp="' + key + '" aria-pressed="' + on + '">' + label + '</button>';
    panel.innerHTML =
      '<div class="rp-title">' + L.title + '</div>'
      + '<div class="rp-chips">' + chip('1', L.off, !inf && n === 1) + chip('3', '3', !inf && n === 3) + chip('5', '5', !inf && n === 5)
      + chip('10', '10', !inf && n === 10) + chip('inf', '∞', inf) + '</div>'
      + '<div class="rp-custom"><span class="rp-custom-lbl">' + L.custom + '</span>'
      + '<button type="button" class="ab-mini" data-rp="minus" aria-label="-1">−</button>'
      + '<input type="number" class="rp-input" data-rp-input min="1" max="999" inputmode="numeric" value="' + (inf ? '' : n) + '" placeholder="∞" aria-label="' + L.custom + '">'
      + '<button type="button" class="ab-mini" data-rp="plus" aria-label="+1">+</button>'
      + '<span class="rp-unit">' + L.times + '</span></div>'
      + '<div class="ab-status">' + L.hint + '</div>';
  }

  // ─── A-B REPEAT PANEL ───────────────────────────────────────────────────────

  initABPanel() {
    const btn = document.getElementById('audio-ab-btn');
    const panel = document.getElementById('ab-panel');
    if (!btn || !panel) return;
    const setOpen = (open) => {
      panel.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      if (open) this.renderABPanel(true);
    };
    btn.addEventListener('click', (e) => { e.stopPropagation(); setOpen(panel.hidden); });
    document.addEventListener('mousedown', (e) => {
      if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) setOpen(false); });
    panel.addEventListener('click', (e) => {
      const el = e.target.closest('[data-ab]');
      if (!el) return;
      const ab = this.abRepeat;
      switch (el.dataset.ab) {
        case 'set-a': ab.setA(); break;
        case 'set-b': ab.setB(); break;
        case 'a-minus': ab.nudge('a', -1); break;
        case 'a-plus': ab.nudge('a', 1); break;
        case 'b-minus': ab.nudge('b', -1); break;
        case 'b-plus': ab.nudge('b', 1); break;
        case 'go': if (ab.enabled) ab.stop(); else ab.start(); break;
        case 'clear': ab.clear(); break;
        case 'count-minus': ab.setCount(Math.max(1, (ab.count === Infinity ? 1 : ab.count) - 1)); this.renderABPanel(true); break;
        case 'count-plus': ab.setCount(Math.min(999, (ab.count === Infinity ? 1 : ab.count) + 1)); this.renderABPanel(true); break;
        case 'count-inf': ab.setCount(ab.count === Infinity ? 3 : 'infinite'); this.renderABPanel(true); break;
        default: break;
      }
    });
    panel.addEventListener('change', (e) => {
      if (e.target.matches('[data-ab-count]')) {
        this.abRepeat.setCount(Math.max(1, Math.min(999, parseInt(e.target.value, 10) || 1)));
        this.renderABPanel(true);
      }
    });
    this.renderABPanel(true);
  }

  renderABPanel(force = false) {
    const ab = this.abRepeat;
    const btn = document.getElementById('audio-ab-btn');
    const panel = document.getElementById('ab-panel');
    if (btn) btn.classList.toggle('active', ab.enabled);
    if (!panel || (panel.hidden && !force)) return;
    if (panel.contains(document.activeElement) && document.activeElement.matches('[data-ab-count]')) return;
    const AB_TXT = {
      ar: { set: "تعيين", go: "تشغيل التكرار", stop: "إيقاف التكرار", clear: "مسح", times: "مرات", inf: "بلا نهاية", hint: "حدّد A ثم B أثناء التلاوة (ضمن الآية الحالية)", on: "يتكرر الآن", left: "متبقٍ", sec: "ث" },
      en: { set: "Set", go: "Start loop", stop: "Stop loop", clear: "Clear", times: "times", inf: "Endless", hint: "Mark A then B while playing (within the current ayah)", on: "Looping", left: "left", sec: "s" },
      fr: { set: "Définir", go: "Lancer la boucle", stop: "Arrêter la boucle", clear: "Effacer", times: "fois", inf: "Sans fin", hint: "Marquez A puis B pendant la lecture (dans le verset en cours)", on: "En boucle", left: "restantes", sec: "s" },
      tr: { set: "Ayarla", go: "Döngüyü başlat", stop: "Döngüyü durdur", clear: "Temizle", times: "kez", inf: "Sonsuz", hint: "Çalarken önce A, sonra B noktasını işaretleyin (geçerli ayet içinde)", on: "Tekrarlanıyor", left: "kaldı", sec: "sn" },
      ur: { set: "مقرر کریں", go: "تکرار شروع کریں", stop: "تکرار روکیں", clear: "صاف کریں", times: "بار", inf: "لامتناہی", hint: "تلاوت کے دوران پہلے A پھر B مقرر کریں (موجودہ آیت میں)", on: "تکرار جاری ہے", left: "باقی", sec: "سیکنڈ" },
      id: { set: "Atur", go: "Mulai ulang", stop: "Hentikan ulang", clear: "Hapus", times: "kali", inf: "Tanpa henti", hint: "Tandai A lalu B saat memutar (dalam ayat ini)", on: "Mengulang", left: "tersisa", sec: "dtk" },
      es: { set: "Marcar", go: "Iniciar bucle", stop: "Detener bucle", clear: "Borrar", times: "veces", inf: "Sin fin", hint: "Marca A y luego B durante la reproducción (en la aleya actual)", on: "Repitiendo", left: "restantes", sec: "s" },
      de: { set: "Setzen", go: "Schleife starten", stop: "Schleife stoppen", clear: "Löschen", times: "Mal", inf: "Endlos", hint: "Während der Wiedergabe erst A, dann B setzen (im aktuellen Vers)", on: "Wiederholt", left: "übrig", sec: "s" },
      ru: { set: "Задать", go: "Запустить повтор", stop: "Остановить повтор", clear: "Очистить", times: "раз", inf: "Бесконечно", hint: "Во время воспроизведения отметьте A, затем B (в текущем аяте)", on: "Повторяется", left: "осталось", sec: "с" },
      hi: { set: "तय करें", go: "दोहराव शुरू करें", stop: "दोहराव रोकें", clear: "साफ़ करें", times: "बार", inf: "अनंत", hint: "चलते समय पहले A फिर B तय करें (वर्तमान आयत के भीतर)", on: "दोहराया जा रहा है", left: "शेष", sec: "से" }
    };
    const L = AB_TXT[(SettingsModule.getSetting('uiLanguage') || 'ar')] || AB_TXT.en;
    const fmt = (v) => (v === null ? '—' : v.toFixed(1) + L.sec);
    const row = (k, val) => {
      const K = k.toUpperCase();
      const dis = val === null ? 'disabled' : '';
      return '<div class="ab-row"><span class="ab-lbl">' + K + '</span>'
        + '<button type="button" class="ab-mini" data-ab="' + k + '-minus" ' + dis + ' aria-label="-1">−1</button>'
        + '<span class="ab-time">' + fmt(val) + '</span>'
        + '<button type="button" class="ab-mini" data-ab="' + k + '-plus" ' + dis + ' aria-label="+1">+1</button>'
        + '<button type="button" class="ab-mini ab-set" data-ab="set-' + k + '">' + L.set + ' ' + K + '</button></div>';
    };
    const status = ab.enabled
      ? L.on + (ab.remaining === Infinity ? '' : ' • ' + L.left + ' ' + ab.remaining)
      : (ab.ready ? '' : L.hint);
    panel.innerHTML = row('a', ab.a) + row('b', ab.b)
      + '<div class="ab-foot ab-count-row"><button type="button" class="ab-mini" data-ab="count-minus" aria-label="-1">−</button>'
      + '<input type="number" class="rp-input ab-count-input" data-ab-count min="1" max="999" inputmode="numeric" value="' + (ab.count === Infinity ? '' : ab.count) + '" placeholder="∞" aria-label="' + L.times + '">'
      + '<button type="button" class="ab-mini" data-ab="count-plus" aria-label="+1">+</button>'
      + '<button type="button" class="ab-mini' + (ab.count === Infinity ? ' on' : '') + '" data-ab="count-inf" aria-label="' + L.inf + '" title="' + L.inf + '">∞</button></div>'
      + '<div class="ab-foot"><button type="button" class="ab-go" data-ab="go" ' + (ab.ready ? '' : 'disabled') + '>' + (ab.enabled ? L.stop : L.go) + '</button>'
      + '<button type="button" class="ab-mini" data-ab="clear">' + L.clear + '</button></div>'
      + (status ? '<div class="ab-status">' + status + '</div>' : '');
  }

  /** Contributors card strings (Arabic / English). */
  refreshContributorText() {
    const TXT = {
      ar: { head: "المساهمون", role: "المطوّر", fb: "ملاحظات", rate: "تقييم" },
      en: { head: "Contributors", role: "Developer", fb: "Feedback", rate: "Rate" },
      fr: { head: "Contributeurs", role: "Développeur", fb: "Commentaires", rate: "Noter" },
      tr: { head: "Katkıda bulunanlar", role: "Geliştirici", fb: "Geri bildirim", rate: "Puanla" },
      ur: { head: "معاونین", role: "ڈویلپر", fb: "رائے", rate: "درجہ دیں" },
      id: { head: "Kontributor", role: "Pengembang", fb: "Masukan", rate: "Beri nilai" },
      es: { head: "Colaboradores", role: "Desarrollador", fb: "Comentarios", rate: "Valorar" },
      de: { head: "Mitwirkende", role: "Entwickler", fb: "Feedback", rate: "Bewerten" },
      ru: { head: "Участники", role: "Разработчик", fb: "Отзыв", rate: "Оценить" },
      hi: { head: "योगदानकर्ता", role: "डेवलपर", fb: "सुझाव", rate: "रेटिंग दें" }
    };
    const c = TXT[(SettingsModule.getSetting('uiLanguage') || 'ar')] || TXT.en;
    const head = document.getElementById('contrib-head');
    const role = document.getElementById('contrib-role');
    if (head) head.textContent = c.head;
    if (role) role.textContent = c.role;
    const fb = document.getElementById('support-feedback-name');
    const rate = document.getElementById('support-rate-name');
    if (fb) fb.textContent = c.fb;
    if (rate) rate.textContent = c.rate;
  }

  cycleRepeatMode() {
    const modes = ['1', '3', '5', '10', 'infinite'];
    const current = String(this.repeatTarget);
    const idx = modes.indexOf(current);
    const next = modes[(idx + 1) % modes.length];
    this.setRepeatTarget(next, true);
  }

  /**
   * Build the shared helper for computing localized Surah & Ayah header strings.
   */
  syncVerseHeaderLabels(surahNumber, ayahNumber) {
    const sNum = parseInt(surahNumber, 10) || 1;
    const aNum = parseInt(ayahNumber, 10) || 1;
    const meta = QuranModule.getSurah(sNum);
    const surahName = meta?.nameArabic || this.currentVerse?.surah?.name || '';
    const engName = surahLabel(meta?.number || this.currentVerse?.surah?.number, SettingsModule.getSetting('uiLanguage') || 'ar') || meta?.nameEnglish || this.currentVerse?.surah?.englishName || surahName;
    const uiLang = SettingsModule.getSetting('uiLanguage') || 'ar';

    const verseNumEl = document.getElementById('verse-number-display');
    if (verseNumEl) {
      verseNumEl.textContent = T('verseWord', { n: aNum }, uiLang);
    }

    const surahNameEl = document.getElementById('surah-name-display');
    if (surahNameEl && surahName) {
      if (uiLang === 'ar') {
        surahNameEl.textContent = surahName;
      } else {
        surahNameEl.textContent = engName;
      }
    }

    const surahBtnLabel = document.getElementById('btn-select-surah-label');
    if (surahBtnLabel && surahName) {
      surahBtnLabel.textContent = T('surahWord', { name: uiLang === 'ar' ? surahName : engName }, uiLang);
    }
  }

  /**
   * Initialize (or return) the zero-gap Web Audio Quran player.
   */
  buildPlayerOptions() {
    const getUrls = (surahNum, ayahNum) => {
      const reciterId = SettingsModule.getSetting('reciter') || 'ar.alafasy';
      const uiLang = SettingsModule.getSetting('uiLanguage') || 'ar';
      const meta = QuranModule.getSurah(surahNum);
      const globalVerse = meta ? (meta.startVerse + ayahNum - 1) : 1;
      return {
        globalVerse,
        ...QuranModule.getVerseAudioUrls(reciterId, surahNum, ayahNum, globalVerse, uiLang)
      };
    };

    const isStreamed = () => Boolean(QuranModule.getStreamConfig?.(SettingsModule.getSetting('reciter') || 'ar.alafasy'));
    const needsBasmalah = (s) => s !== 1 && s !== 9;
    // First track of a surah: the reciter's own Bismillah (1:1) when the surah needs one, then ayah 1
    const surahStartTrack = (s) => {
      QuranModule.prefetchSurah?.(s);
      const first = getUrls(s, 1);
      if (needsBasmalah(s)) {
        const b = getUrls(1, 1);
        return { surah: s, ayah: 1, globalVerse: first.globalVerse, primaryUrl: b.primary, fallbackUrl: b.fallback, repeated: false, repeatIndex: -1 };
      }
      return { surah: s, ayah: 1, globalVerse: first.globalVerse, primaryUrl: first.primary, fallbackUrl: first.fallback, repeated: false, repeatIndex: 0 };
    };

    return {
      primaryAudioEl: document.getElementById('quran-audio'),

      getNextTrackMeta: (surahNum, ayahNum, repeatIndex) => {
        // The Bismillah track (repeatIndex -1) hands over to ayah 1 of the same surah
        if (repeatIndex === -1) {
          const info = getUrls(surahNum, 1);
          return { surah: surahNum, ayah: 1, globalVerse: info.globalVerse, primaryUrl: info.primary, fallbackUrl: info.fallback, repeated: false, repeatIndex: 0 };
        }
        if (this.repeatTarget === 'infinite') {
          const info = getUrls(surahNum, ayahNum);
          return {
            surah: surahNum,
            ayah: ayahNum,
            globalVerse: info.globalVerse,
            primaryUrl: info.primary,
            fallbackUrl: info.fallback,
            repeated: true,
            repeatIndex: repeatIndex + 1
          };
        }

        const repeatCount = parseInt(this.repeatTarget, 10) || 1;
        if (repeatIndex + 1 < repeatCount) {
          const info = getUrls(surahNum, ayahNum);
          return {
            surah: surahNum,
            ayah: ayahNum,
            globalVerse: info.globalVerse,
            primaryUrl: info.primary,
            fallbackUrl: info.fallback,
            repeated: true,
            repeatIndex: repeatIndex + 1
          };
        }

        if (!this.autoPlaySurah) return null;

        const meta = QuranModule.getSurah(surahNum);
        const maxAyahs = meta
          ? meta.totalVerses
          : (parseInt(this.currentVerse?.surah?.numberOfAyahs || this.currentVerse?.surah?.totalVerses, 10) || 1);

        if (ayahNum >= maxAyahs) {
          // Gapless per-ayah reciters flow straight into the next surah. Streamed reciters
          // finish the file, then onSurahComplete starts the next surah.
          if (isStreamed() || surahNum >= 114) return null;
          return surahStartTrack(surahNum + 1);
        }

        const nextAyah = ayahNum + 1;
        const info = getUrls(surahNum, nextAyah);
        return {
          surah: surahNum,
          ayah: nextAyah,
          globalVerse: info.globalVerse,
          primaryUrl: info.primary,
          fallbackUrl: info.fallback,
          repeated: false,
          repeatIndex: 0
        };
      },

      getPrefetchList: (surahNum, ayahNum, count) => {
        const meta = QuranModule.getSurah(surahNum);
        const maxAyahs = meta ? meta.totalVerses : 1;
        QuranModule.prefetchSurah?.(surahNum);

        const urls = [];
        for (let offset = 1; offset <= count; offset++) {
          const targetAyah = ayahNum + offset;
          if (targetAyah > maxAyahs) {
            // warm the start of the next surah (Bismillah + ayah 1) so the hand-over stays gapless
            if (this.autoPlaySurah && !isStreamed() && surahNum < 114) {
              const st = surahStartTrack(surahNum + 1);
              urls.push({ primary: st.primaryUrl, fallback: st.fallbackUrl });
              if (st.repeatIndex === -1) { const f = getUrls(surahNum + 1, 1); urls.push({ primary: f.primary, fallback: f.fallback }); }
            }
            break;
          }
          const info = getUrls(surahNum, targetAyah);
          urls.push({ primary: info.primary, fallback: info.fallback });
        }
        return urls;
      },

      onTrackStart: ({ surah, ayah, globalVerse, repeated, repeatIndex }) => {
        this.setBasmalahPlaying(repeatIndex === -1);
        if (repeated) {
          this.repeatCurrent = repeatIndex;
          const count = parseInt(this.repeatTarget, 10) || 1;
          if (this.repeatTarget !== 'infinite' && count > 1) {
            showToast(
              T('repeatProgress', { a: repeatIndex + 1, b: count }),
              'info',
              1500
            );
          }
          return;
        }

        this.repeatCurrent = 0;
        const meta = QuranModule.getSurah(surah);
        const syncVerse = QuranModule.getLoadedAyahSync ? QuranModule.getLoadedAyahSync(surah, ayah) : null;

        if (syncVerse) {
          this.currentVerse = syncVerse;
          this.renderVerse(syncVerse);
        } else {
          this.currentVerse = {
            number: globalVerse,
            numberInSurah: ayah,
            text: this.currentVerse?.text || '',
            translation: this.currentVerse?.translation || '',
            tafseer: '',
            surah: {
              number: surah,
              name: meta?.nameArabic || '',
              englishName: meta?.nameEnglish || '',
              numberOfAyahs: meta ? meta.totalVerses : 1,
              totalVerses: meta ? meta.totalVerses : 1
            },
            revelationPlace: meta ? meta.revelationPlace : 'مكية'
          };
          this.syncVerseHeaderLabels(surah, ayah);

          QuranModule.fetchAyahBySurah(surah, ayah)
            .then((verse) => {
              if (verse && this.currentVerse?.surah?.number === surah && this.currentVerse?.numberInSurah === ayah) {
                this.currentVerse = verse;
                this.renderVerse(verse);
              }
            })
            .catch((err) => console.warn('Text fetch error during continuous playback:', err));
        }

        const reciterId = SettingsModule.getSetting('reciter') || 'ar.alafasy';
        const uiLang = SettingsModule.getSetting('uiLanguage') || 'ar';
        const reciterNameEl = document.getElementById('audio-reciter-name');
        if (reciterNameEl && QuranModule.getReciterDisplayName) {
          reciterNameEl.textContent = QuranModule.getReciterDisplayName(reciterId, uiLang);
        }
      },

      onProgress: (curSec, totalSec) => {
        this.abRepeat?.feed(curSec, totalSec);
        const pd = this._pd || (this._pd = {});
        const fill = pd.fill || (pd.fill = document.getElementById('audio-progress-fill'));
        const curTimeEl = pd.cur || (pd.cur = document.getElementById('audio-current-time'));
        const totalTimeEl = pd.tot || (pd.tot = document.getElementById('audio-total-time'));
        const btnAudio = pd.btn || (pd.btn = document.getElementById('btn-audio'));
        const quranCard = pd.card || (pd.card = document.querySelector('.quran-card'));

        const formatSec = (sec) => {
          if (!sec || isNaN(sec)) return '0:00';
          const m = Math.floor(sec / 60);
          const s = Math.floor(sec % 60);
          return `${m}:${String(s).padStart(2, '0')}`;
        };

        const pct = totalSec > 0 ? Math.min(100, Math.max(0, (curSec / totalSec) * 100)) : 0;
        const pctStr = pct.toFixed(1);
        if (pctStr !== pd.lastPct) {
          pd.lastPct = pctStr;
          if (fill) fill.style.width = `${pct}%`;
          btnAudio?.style.setProperty('--audio-progress', `${pct}%`);
          quranCard?.style.setProperty('--audio-progress', `${pct}%`);
        }
        if (totalSec > 0 && this.currentAudioState !== 'idle' && !this._basmalahPlaying) this.highlightQuranWord(curSec, totalSec);
        const curKey = Math.floor(curSec || 0);
        if (curKey !== pd.lastCur) { pd.lastCur = curKey; if (curTimeEl) curTimeEl.textContent = formatSec(curSec); }
        const totKey = Math.floor(totalSec || 0);
        if (totKey !== pd.lastTot) { pd.lastTot = totKey; if (totalTimeEl) totalTimeEl.textContent = formatSec(totalSec); }
      },

      onStateChange: (state) => {
        const playIcon = document.getElementById('audio-icon-play');
        const pauseIcon = document.getElementById('audio-icon-pause');
        this.isPlaying = state === 'playing';
        this.isPaused = state === 'paused';
        this.setAudioButtonState(state);

        if (playIcon) playIcon.style.display = state === 'playing' ? 'none' : 'block';
        if (pauseIcon) pauseIcon.style.display = state === 'playing' ? 'block' : 'none';
      },

      onSurahComplete: (surahNum) => {
        // Continue with the next surah (streamed reciters, whose file just ended). Deferred so the
        // player finishes its own cleanup first.
        if (this.autoPlaySurah !== false && surahNum < 114) {
          setTimeout(() => this.playNextSurah(surahNum + 1), 80);
        }
        const meta = QuranModule.getSurah(surahNum);
        const surahName = meta?.nameArabic || this.currentVerse?.surah?.name || '';
        const surahEn = surahLabel(surahNum, SettingsModule.getSetting('uiLanguage') || 'ar') || meta?.nameEnglish || '';
        const uiL = SettingsModule.getSetting('uiLanguage') || 'ar';
        showToast(
          T('toastSurahDone', { name: uiL === 'ar' ? surahName : (surahEn || surahName) }),
          'success',
          3500
        );
      },

      onError: () => {
        // Never leave the button stuck in paused/loading after a failure
        try { this.quranPlayer?.stop?.(); } catch {}
        this.isPlaying = false;
        this.isPaused = false;
        this.setAudioButtonState('idle');
        this.showNetworkDialog(navigator.onLine ? 'server' : 'offline', () => this.playAudioInternal());
      }
    };
  }

  /** Loads ayah 1 of a surah and starts its recitation (used when the previous surah finishes). */
  async playNextSurah(surahNum) {
    try {
      const verse = await QuranModule.fetchAyahBySurah(surahNum, 1);
      if (!verse) return;
      this.currentVerse = verse;
      this.renderVerse(verse);
      await this.playAudioInternal();
    } catch (err) {
      console.warn('Athar TAB: could not continue to the next surah:', err);
    }
  }

  /** Picks the per-ayah gapless player or the surah stream player depending on the reciter. */
  getQuranPlayer() {
    const reciterId = SettingsModule.getSetting('reciter') || 'ar.alafasy';
    const streamed = Boolean(QuranModule.getStreamConfig?.(reciterId));
    if (!this.playerOptions) this.playerOptions = this.buildPlayerOptions();

    // Switching engine: stop whichever player is not going to be used
    const other = streamed ? this.gaplessPlayer : this.streamPlayer;
    if (other && this.quranPlayer === other) {
      other.stop();
      this.quranPlayer = null;
    }

    if (streamed) {
      if (!this.streamPlayer) {
        this.streamPlayer = new SurahStreamPlayer({
          ...this.playerOptions,
          getStreamConfig: () => QuranModule.getStreamConfig(SettingsModule.getSetting('reciter') || 'ar.alafasy'),
          onBasmalahPhase: (on) => this.setBasmalahPlaying(on),
          getAyahWeights: async (surahNum) => {
            const meta = QuranModule.getSurah(surahNum);
            const total = meta ? meta.totalVerses : 0;
            const strip = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF\u200B-\u200F\u0640\s]/g;
            const verses = await Promise.all(Array.from({ length: total }, (_, i) => QuranModule.fetchAyahBySurah(surahNum, i + 1).catch(() => null)));
            return verses.map((v) => Math.max(3, String(v?.text || '').replace(strip, '').length) + 2);
          }
        });
      }
      this.quranPlayer = this.streamPlayer;
    } else {
      if (!this.gaplessPlayer) this.gaplessPlayer = new GaplessQuranPlayer(this.playerOptions);
      this.quranPlayer = this.gaplessPlayer;
    }
    return this.quranPlayer;
  }

  /**
   * Friendly connectivity / playback error dialog. When offline it waits for the
   * connection and retries by itself; otherwise it offers a manual retry.
   */
  showNetworkDialog(kind, retry) {
    const offline = kind === 'offline';
    const dlg = showFloatingDialog({
      tone: 'error',
      icon: offline ? 'offline' : 'error',
      title: offline ? T('netTitle') : T('errAudioTitle'),
      message: offline ? T('netMsgAudio') : T('errAudioMsg'),
      status: offline ? T('netWaiting') : '',
      actions: [
        { label: T('netRetry'), primary: true, keepOpen: true, onClick: (d) => {
          if (!navigator.onLine) { d.update({ status: T('netWaiting'), icon: 'offline', title: T('netTitle'), message: T('netMsgAudio') }); return; }
          d.close(); if (retry) retry();
        } },
        { label: T('netDismiss') }
      ],
      onClose: () => window.removeEventListener('online', onOnline)
    });
    const onOnline = () => {
      window.removeEventListener('online', onOnline);
      if (dlg.closed) return;
      dlg.update({ tone: 'success', icon: 'success', title: T('netRestored'), message: '', status: '' });
      setTimeout(() => { if (!dlg.closed) { dlg.close(true); if (retry) retry(); } }, 900);
    };
    if (offline) window.addEventListener('online', onOnline);
    return dlg;
  }

  async toggleAudio() {
    const player = this.getQuranPlayer();

    // Playing -> pause at exact timestamp
    if (this.isPlaying) {
      await player.pause();
      return;
    }

    // Paused -> continue from exact timestamp
    if (this.isPaused) {
      const resumed = await player.resume();
      if (resumed) return;
    }

    this.isPaused = false;
    await this.playAudioInternal();
  }

  async playAudioInternal() {
    // The verse may still be loading right after the tab opens (slow network): wait for it
    // instead of silently ignoring the click.
    if (!this.currentVerse && this.verseReady) {
      this.setAudioButtonState('loading');
      await Promise.race([this.verseReady, new Promise((r) => setTimeout(r, 12000))]);
    }
    if (!this.currentVerse) {
      this.setAudioButtonState('idle');
      showToast(T('toastVerseLoading'), 'info');
      return;
    }

    if (!navigator.onLine) {
      this.isPlaying = false;
      this.isPaused = false;
      this.setAudioButtonState('idle');
      this.showNetworkDialog('offline', () => this.playAudioInternal());
      return;
    }

    const reciterId = SettingsModule.getSetting('reciter') || 'ar.alafasy';
    const uiLang = SettingsModule.getSetting('uiLanguage') || 'ar';
    const surahNum = parseInt(this.currentVerse.surah?.number, 10) || 1;
    const ayahNum = parseInt(this.currentVerse.numberInSurah || this.currentVerse.number, 10) || 1;
    const meta = QuranModule.getSurah(surahNum);
    const verseGlobalNum = this.currentVerse.number || (meta ? meta.startVerse + ayahNum - 1 : 1);

    const audioInfo = QuranModule.getVerseAudioUrls(reciterId, surahNum, ayahNum, verseGlobalNum, uiLang);
    const reciterNameEl = document.getElementById('audio-reciter-name');
    if (reciterNameEl) reciterNameEl.textContent = audioInfo.reciterName;

    const limitedCfg = QuranModule.getStreamConfig?.(reciterId);
    if (limitedCfg?.limited && !limitedCfg.surahs[surahNum]) {
      const n = Object.keys(limitedCfg.surahs).length;
      const MSG = {
        ar: `هذا القارئ متاح في ${n} سور فقط. اختر سورة أخرى أو قارئاً آخر.`,
        en: `This reciter is available for ${n} surahs only. Pick another surah or reciter.`,
        fr: `Ce récitateur n'est disponible que pour ${n} sourates. Choisissez une autre sourate ou un autre récitateur.`,
        tr: `Bu kari yalnızca ${n} sure için mevcut. Başka bir sure veya kari seçin.`
      };
      this.setAudioButtonState('idle');
      showToast(MSG[uiLang] || MSG.en, 'info', 4500);
      return;
    }

    this.repeatCurrent = 0;
    // Load the whole surah's text up front so ayah text is ready the instant playback advances
    // (the per-surah stream player does not trigger this prefetch on its own).
    QuranModule.prefetchSurah?.(surahNum);
    const player = this.getQuranPlayer();
    const streamedReciter = Boolean(QuranModule.getStreamConfig?.(reciterId));
    const withBasmalah = !streamedReciter && ayahNum === 1 && surahNum !== 1 && surahNum !== 9;
    let startUrls = audioInfo;
    if (withBasmalah) startUrls = QuranModule.getVerseAudioUrls(reciterId, 1, 1, 1, uiLang);
    this.setBasmalahPlaying(withBasmalah);
    await player.play({
      surah: surahNum,
      ayah: ayahNum,
      globalVerse: verseGlobalNum,
      primaryUrl: startUrls.primary,
      fallbackUrl: startUrls.fallback,
      repeatIndex: withBasmalah ? -1 : 0
    });
  }

  stopAudio() {
    const playerPanel = document.getElementById('audio-player');
    if (this.quranPlayer) {
      this.quranPlayer.stop();
    } else {
      const audioEl = document.getElementById('quran-audio');
      if (audioEl) {
        audioEl.pause();
        audioEl.currentTime = 0;
      }
      this.isPlaying = false;
      this.isPaused = false;
      this.setAudioButtonState('idle');
    }

    this.repeatCurrent = 0;
    if (playerPanel) playerPanel.style.display = 'none';
  }

  // ─── AZAN VOICES AUDIO PREVIEW ──────────────────────────────────────────────

  getAzanButtonText(playing, lang = (SettingsModule.getSetting('uiLanguage') || 'ar')) {
    return T(playing ? 'azanStop' : 'azanTest', {}, lang);
  }

  toggleAzanPreview() {
    const azanAudio = document.getElementById('azan-audio');
    const testBtn = document.getElementById('btn-test-azan');
    const voiceSelect = document.getElementById('setting-azan-voice');
    const lang = SettingsModule.getSetting('uiLanguage') || 'ar';
    const isAr = lang === 'ar';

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
          <span class="btn-label">${this.getAzanButtonText(false, lang)}</span>
        `;
      }
      showToast(T('toastAzanStopped'), 'info');
      return;
    }

    const voice = voiceSelect ? voiceSelect.value : 'qatami';
    const voiceUrl = AZAN_AUDIO_URLS[voice] || AZAN_AUDIO_URLS.makkah;

    if (!azanAudio) return;

    this.isAzanPlaying = true;
    if (testBtn) {
      testBtn.classList.add('btn-test-playing');
      testBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
        <span class="btn-label">${this.getAzanButtonText(true, lang)}</span>
      `;
    }

    showToast(T('toastAzanPlaying'), 'info');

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
      const curLang = SettingsModule.getSetting('uiLanguage') || 'ar';
      if (testBtn) {
        testBtn.classList.remove('btn-test-playing');
        testBtn.innerHTML = `
          <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M8 5v14l11-7z"/></svg>
          <span class="btn-label">${this.getAzanButtonText(false, curLang)}</span>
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
      empty.textContent = source === 'recent' ? T('noOpenTabs') : T('noLinks');
      container.appendChild(empty);
    }

    links.forEach((link) => container.appendChild(this.createQuickLinkTile(link, source)));

    if (source === 'custom') {
      const addBtn = document.createElement('button');
      addBtn.className = 'btn-add-quick-link';
      addBtn.id = 'btn-open-add-quick-link';
      addBtn.title = T('addQuickLink');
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
    tile.href = /^(https?|chrome):\/\//i.test(String(link.url || '')) ? link.url : '#';
    tile.rel = 'noreferrer';
    // the full address shows as a small bubble on hover (CSS reads data-tip); no native tooltip
    tile.dataset.tip = String(link.url || '').replace(/^https?:\/\//i, '').replace(/\/$/, '').slice(0, 70);

    let domain = '';
    try {
      domain = new URL(link.url).hostname;
    } catch {
      domain = link.url;
    }

    const firstLetter = (this.localizedQuickLinkTitle(link) || domain).charAt(0).toUpperCase();
    const fallback = document.createElement('span');
    fallback.className = 'quick-link-icon-fallback';
    fallback.textContent = firstLetter;
    fallback.style.display = 'none';

    const img = document.createElement('img');
    img.className = 'quick-link-icon-img';
    img.alt = '';
    // Privacy: only user-added links use Google's favicon service. Recent-tab / most-visited
    // sites (browsing history) never have their hostnames sent to a third party.
    const iconSrc = link.favIconUrl || (source === 'custom' ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=32` : '');
    if (iconSrc && /^(https:|data:image\/)/i.test(iconSrc)) {
      img.src = iconSrc;
    } else {
      img.style.display = 'none';
      fallback.style.display = 'inline-flex';
    }
    // Inline onerror handlers are blocked by the extension CSP, so bind the listener here.
    img.addEventListener('error', () => {
      img.style.display = 'none';
      fallback.style.display = 'inline-flex';
    });

    const title = document.createElement('span');
    title.className = 'quick-link-title';
    title.textContent = this.localizedQuickLinkTitle(link);

    tile.setAttribute('aria-label', title.textContent || link.url);
    tile.append(img, fallback, title);

    if (source === 'recent' && link.tabId !== undefined) {
      // Jump to the already-open tab instead of opening a duplicate
      tile.addEventListener('click', (e) => {
        e.preventDefault();
        chrome.tabs.update(link.tabId, { active: true }).catch(() => window.open(link.url, '_blank', 'noopener'));
        if (link.windowId !== undefined) chrome.windows.update(link.windowId, { focused: true }).catch(() => {});
      });
    } else {
      tile.target = '_blank';
    }

    if (source === 'custom') {
      const delBtn = document.createElement('button');
      delBtn.className = 'quick-link-delete';
      delBtn.title = T('delLink');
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
        title: title.trim() || T('newLinkDefault'),
        url: cleanUrl
      });
      await chrome.storage.local.set({ athar_quick_links: links });
      await this.loadQuickLinks();
      showToast(T('toastLinkAdded'), 'success');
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
      showToast(T('toastLinkDeleted'), 'info');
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
        showToast(T('toastBkAdded'), 'success');
      } else {
        if (btnBookmark) btnBookmark.classList.remove('bookmarked', 'active');
        showToast(T('toastBkRemoved'), 'info');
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

      const surahName = !item.surah ? ''
        : (SettingsModule.getSetting('uiLanguage') || 'ar') === 'ar'
          ? (item.surah.name || item.surah.englishName)
          : (surahLabel(item.surah.number, SettingsModule.getSetting('uiLanguage') || 'ar') || item.surah.englishName);
      const ayahNum = item.numberInSurah || item.number;

      card.innerHTML = `
        <div class="bookmark-verse">${this.formatQuranArabicWithRosettes(item.text, ayahNum)}</div>
        <div class="bookmark-meta">
          <span class="bookmark-reference">${escapeHtml(surahName)} • ${T('verseWord', { n: ayahNum })}</span>
          <div class="bookmark-actions">
            <button class="btn-bookmark-action btn-copy-bkmk" title="${T('bkCopy')}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
            </button>
            <button class="btn-bookmark-action btn-delete-bkmk" title="${T('bkDelete')}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        </div>
      `;

      card.querySelector('.btn-copy-bkmk').onclick = () => {
        navigator.clipboard.writeText(`${item.text}\n[${surahName}: ${ayahNum}]`);
        showToast(T('toastVerseCopied'), 'success');
      };

      card.querySelector('.btn-delete-bkmk').onclick = async () => {
        await QuranModule.toggleBookmark(item);
        this.loadBookmarks();
        if (this.currentVerse && this.currentVerse.number === item.number) {
          this.updateBookmarkButtonState(this.currentVerse);
        }
        showToast(T('toastBkDeleted'), 'info');
      };

      listEl.appendChild(card);
    });
  }

  getFormattedVerseShareText() {
    const verseText = this.currentVerse?.text || document.getElementById('quran-text')?.textContent?.trim() || '';
    const surahName = this.currentVerse?.surah?.name || '';
    const ayahNum = this.currentVerse?.numberInSurah || this.currentVerse?.number || '';
    const refText = document.getElementById('quran-reference')?.textContent?.trim() || '';

    let citation = '';
    if (surahName && ayahNum) {
      citation = T('citation', { name: (SettingsModule.getSetting('uiLanguage') || 'ar') === 'ar' ? surahName : (surahLabel(this.currentVerse?.surah?.number, SettingsModule.getSetting('uiLanguage')) || this.currentVerse?.surah?.englishName || surahName), n: ayahNum });
    } else if (refText) {
      citation = `[${refText}]`;
    }

    return `﴿ ${verseText} ﴾\n${citation}\n\n- أثر تاب | Athar TAB`;
  }

  async copyTextToClipboard(text) {
    if (!text) return false;
    let copied = false;

    // 1. Modern Clipboard API
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch (err) {
        console.warn('navigator.clipboard.writeText failed, using fallback:', err);
      }
    }

    // 2. Fallback using temporary textarea + execCommand
    if (!copied) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        textarea.style.top = '-9999px';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        textarea.setSelectionRange(0, text.length);
        copied = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch (err) {
        console.error('execCommand copy fallback failed:', err);
      }
    }

    return copied;
  }

  async shareVerse() {
    const text = this.getFormattedVerseShareText();
    if (!text) return;

    // 1. Copy to clipboard immediately with failproof fallback
    const copyOk = await this.copyTextToClipboard(text);

    // 2. Instant visual feedback on the button
    const shareBtn = document.getElementById('btn-share');
    if (shareBtn) {
      shareBtn.classList.add('copied');
      const span = shareBtn.querySelector('span');
      const origText = span ? span.textContent : '';
      if (span) span.textContent = T('copiedShort');
      setTimeout(() => {
        shareBtn.classList.remove('copied');
        if (span) span.textContent = origText;
      }, 2000);
    }

    // 3. Open the Share Verse Modal with direct options (WhatsApp, Telegram, X, System)
    this.openShareVerseModal(text);

    // 4. Toast notification
    if (copyOk) {
      showToast(T('toastVerseCopiedShare'), 'success');
    } else {
      showToast(T('toastVerseShareOptions'), 'info');
    }
  }

  openShareVerseModal(text) {
    const modal = document.getElementById('share-verse-modal');
    if (!modal) return;

    const verseText = this.currentVerse?.text || document.getElementById('quran-text')?.textContent?.trim() || '';
    const surahName = this.currentVerse?.surah?.name || '';
    const ayahNum = this.currentVerse?.numberInSurah || this.currentVerse?.number || '';
    const refText = document.getElementById('quran-reference')?.textContent?.trim() || '';

    const quoteEl = document.getElementById('share-verse-preview-text');
    if (quoteEl) quoteEl.textContent = `﴿ ${verseText} ﴾`;

    const citeEl = document.getElementById('share-verse-preview-cite');
    if (citeEl) {
      if (surahName && ayahNum) {
        citeEl.textContent = T('citation', { name: (SettingsModule.getSetting('uiLanguage') || 'ar') === 'ar' ? surahName : (surahLabel(this.currentVerse?.surah?.number, SettingsModule.getSetting('uiLanguage')) || this.currentVerse?.surah?.englishName || surahName), n: ayahNum });
      } else if (refText) {
        citeEl.textContent = `[${refText}]`;
      }
    }

    const sharePayload = encodeURIComponent(text || this.getFormattedVerseShareText());

    const waBtn = document.getElementById('share-verse-wa');
    if (waBtn) waBtn.href = `https://api.whatsapp.com/send?text=${sharePayload}`;

    const tgBtn = document.getElementById('share-verse-tg');
    if (tgBtn) tgBtn.href = `https://t.me/share/url?url=&text=${sharePayload}`;

    const xBtn = document.getElementById('share-verse-x');
    if (xBtn) xBtn.href = `https://twitter.com/intent/tweet?text=${sharePayload}`;

    const sysBtn = document.getElementById('btn-share-verse-system');
    if (sysBtn) {
      sysBtn.style.display = (navigator.share) ? 'flex' : 'none';
    }

    modal.style.display = 'flex';
  }

  closeShareVerseModal() {
    const modal = document.getElementById('share-verse-modal');
    if (modal) modal.style.display = 'none';
  }

  // ─── AZKAR MODULE, CUSTOM PRAYERS & TASBEEH BEADS ───────────────────────────

  azkarDayKey(d = new Date()) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  azkarNum(n) {
    return (SettingsModule.getSetting('uiLanguage') || 'ar') === 'ar' ? toArabicNumerals(n) : String(n);
  }

  async initAzkarSection() {
    // Restore today's progress (it resets automatically on a new day)
    try {
      const d = await chrome.storage.local.get(['azkar_progress_today', 'azkar_progress_date', 'azkar_done_days']);
      this.azkarProgress = (d.azkar_progress_date === this.azkarDayKey() && d.azkar_progress_today) ? d.azkar_progress_today : {};
      this.azkarDoneDays = Array.isArray(d.azkar_done_days) ? d.azkar_done_days : [];
    } catch {
      this.azkarProgress = {};
      this.azkarDoneDays = [];
    }

    document.querySelectorAll('.azkar-tab').forEach((tab) => {
      tab.addEventListener('click', () => this.selectAzkarTab(tab.getAttribute('data-tab')));
    });
    // Smart default: morning adhkar until mid-afternoon, evening adhkar afterwards
    this.selectAzkarTab(this.defaultAzkarTab());

    // Reading size
    const scale = Number(SettingsModule.getSetting('azkarFontScale')) || 1;
    this.applyAzkarFontScale(scale);
    const step = (delta) => {
      const cur = Number(SettingsModule.getSetting('azkarFontScale')) || 1;
      const next = Math.min(1.5, Math.max(0.85, Math.round((cur + delta) * 100) / 100));
      SettingsModule.setSetting('azkarFontScale', next);
      this.applyAzkarFontScale(next);
    };
    document.getElementById('azkar-font-dec')?.addEventListener('click', () => step(-0.1));
    document.getElementById('azkar-font-inc')?.addEventListener('click', () => step(0.1));
    document.getElementById('azkar-reset-all')?.addEventListener('click', () => this.resetAllAzkar());

    this.enhanceAzkarItems();
    this.setupAzkarCounters();
    this.updateAzkarProgress();
  }

  /** Interface and verse text size (Settings). The interface scale rides on rem units; the verse scales on its own. */
  applyFontScales() {
    const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Number(v) || 1));
    const ui = clamp(SettingsModule.getSetting('uiFontScale'), 0.85, 1.3);
    const verse = clamp(SettingsModule.getSetting('verseFontScale'), 0.8, 1.6);
    const root = document.documentElement.style;
    root.setProperty('--ui-scale', String(ui));
    root.setProperty('--verse-scale', String(verse));
    [['setting-ui-font', ui, UI_FONT_STEPS], ['setting-verse-font', verse, VERSE_FONT_STEPS]].forEach(([id, v, steps]) => {
      const el = document.getElementById(id);
      const out = document.getElementById(id + '-val');
      const idx = nearestStep(steps, v);
      if (el) { el.value = idx; el.setAttribute('aria-valuetext', fontSizeName(idx)); }
      if (out) out.textContent = fontSizeName(idx);
      const reset = document.getElementById(id + '-reset');
      if (reset) { reset.title = fontSizeName(2); reset.setAttribute('aria-label', fontSizeName(2)); }
    });
  }

  /** The Bismillah shows only at the start of a surah (ayah 1), never for Al-Fatihah (its ayah 1 is the Bismillah) or At-Tawbah. */
  updateBismillahVisibility(verse = this.currentVerse) {
    const el = document.getElementById('quran-bismillah');
    if (!el) return;
    const enabled = SettingsModule.getSetting('showBismillah') !== false;
    const s = verse?.surah?.number;
    const a = verse?.numberInSurah || verse?.number;
    el.style.display = (enabled && a === 1 && s !== 1 && s !== 9) ? 'block' : 'none';
    if (el.style.display === 'none') el.classList.remove('is-reciting');
  }

  /** Glow on the Bismillah while its recitation (the selected reciter's voice) is playing. */
  setBasmalahPlaying(on) {
    this._basmalahPlaying = Boolean(on);
    document.getElementById('quran-bismillah')?.classList.toggle('is-reciting', this._basmalahPlaying);
    if (this._basmalahPlaying) this.clearQuranWordHighlight();
  }

  /** Is one header/footer item on? Falls back to the old whole-bar setting until the user touches it. */
  isBarItemOn(group, key) {
    const map = SettingsModule.getSetting('barItems') || {};
    if (typeof map[key] === 'boolean') return map[key];
    // Weather is on by default, even though the bars are off (it then shows on its own, frameless).
    if (key === 'ftrWeather') return SettingsModule.getSetting('showWeather') !== false;
    return SettingsModule.getSetting(group === 'header' ? 'showHeader' : 'showFooter') === true;
  }

  async setBarItems(group, patch) {
    const map = { ...(SettingsModule.getSetting('barItems') || {}) };
    BAR_ITEMS[group].forEach((it) => { map[it.key] = this.isBarItemOn(group, it.key); });
    Object.assign(map, patch);
    const any = BAR_ITEMS[group].some((it) => map[it.key]);
    await SettingsModule.setSetting('barItems', map);
    await SettingsModule.setSetting(group === 'header' ? 'showHeader' : 'showFooter', any);
    this.applyBarsVisibility();
  }

  /** Per-item switches under the header / footer switches; built once. */
  buildBarItemToggles() {
    [['header', 'setting-show-header'], ['footer', 'setting-show-footer']].forEach(([group, masterId]) => {
      const masterRow = document.getElementById(masterId)?.closest('.settings-item');
      if (!masterRow || document.getElementById('bar-items-' + group)) return;
      const wrap = document.createElement('div');
      wrap.id = 'bar-items-' + group;
      wrap.className = 'bar-items';
      BAR_ITEMS[group].forEach((it) => {
        const row = document.createElement('div');
        row.className = 'settings-item bar-subitem';
        const label = document.createElement('label');
        label.className = 'settings-label';
        const sw = document.createElement('div');
        sw.className = 'switch-container';
        const lab = document.createElement('label');
        lab.className = 'switch';
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.id = 'setting-bar-' + it.key;
        input.addEventListener('change', async () => {
          await this.setBarItems(group, { [it.key]: input.checked });
          if (it.key === 'ftrWeather' && input.checked) this.initWeather();
        });
        const slider = document.createElement('span');
        slider.className = 'switch-slider';
        lab.append(input, slider);
        sw.appendChild(lab);
        row.append(label, sw);
        wrap.appendChild(row);
      });
      masterRow.after(wrap);
    });
  }

  /** Header / footer: each item shows on its own; the bar frame only appears when every item is on. */
  applyBarsVisibility() {
    this.buildBarItemToggles();
    document.querySelectorAll('[data-sub-key]').forEach((el) => { el.textContent = T(el.dataset.subKey); });
    const guideLbl = document.getElementById('lbl-welcome-guide');
    if (guideLbl) guideLbl.textContent = T('welcomeGuideBtn');
    ['header', 'footer'].forEach((group) => {
      const items = BAR_ITEMS[group];
      const states = items.map((it) => this.isBarItemOn(group, it.key));
      const any = states.some(Boolean);
      const all = states.every(Boolean);
      items.forEach((it, i) => {
        it.ids.forEach((id) => document.getElementById(id)?.classList.toggle('bar-item-off', !states[i]));
        const box = document.getElementById('setting-bar-' + it.key);
        if (box) box.checked = states[i];
        const lbl = box?.closest('.settings-item')?.querySelector('.settings-label');
        if (lbl) lbl.textContent = T(it.label);
      });
      // A footer holding only the weather counts as hidden (floating settings button stays); the weather floats.
      const weatherOnly = any && items.every((it, i) => !states[i] || it.key === 'ftrWeather');
      if (group === 'footer') document.body.classList.toggle('footer-weather-only', weatherOnly);
      document.body.classList.toggle('hide-' + group, !any || weatherOnly);
      document.body.classList.toggle(group + '-frameless', any && !all);
      const master = document.getElementById('setting-show-' + group);
      if (master) master.checked = any;
    });
  }

  /** Names-only (compact) vs names + clock for the prayer row; the time stays available as a tooltip. */
  applyPrayerTimesVisibility() {
    const row = document.getElementById('prayer-times-row');
    if (!row) return;
    const showTimes = SettingsModule.getSetting('showPrayerTimes') !== false;
    const showNames = SettingsModule.getSetting('showPrayerNames') !== false;
    row.classList.toggle('names-only', !showTimes);
    row.classList.toggle('times-only', !showNames);
    const stT = document.getElementById('setting-show-prayer-times'); if (stT) stT.checked = showTimes;
    const stN = document.getElementById('setting-show-prayer-names'); if (stN) stN.checked = showNames;
    // hovering / focusing a card reveals the full details (name + time) when something is hidden.
    // Built lazily on hover so it always uses the currently selected language and digits.
    const refreshTips = () => {
      const sT = SettingsModule.getSetting('showPrayerTimes') !== false;
      const sN = SettingsModule.getSetting('showPrayerNames') !== false;
      row.querySelectorAll('.prayer-time-card').forEach((card) => {
        const t = card.querySelector('.prayer-time')?.textContent.trim();
        const n = card.querySelector('.prayer-name')?.textContent.trim();
        const tip = (!sT || !sN) ? [n, t].filter(Boolean).join(' • ') : '';
        if (tip) card.dataset.tip = tip; else delete card.dataset.tip;
      });
    };
    refreshTips();
    if (!row.dataset.tipBound) {
      row.dataset.tipBound = '1';
      row.addEventListener('mouseover', refreshTips);
      row.addEventListener('focusin', refreshTips);
    }
  }

  /** Opens the "after prayer" adhkar within 40 minutes after an adhan; otherwise morning/evening by time of day. */
  defaultAzkarTab() {
    try {
      const now = Date.now();
      const list = PrayerModule.getPrayerTimes() || [];
      for (const p of list) {
        if (p.name === 'Sunrise' || !(p.date instanceof Date)) continue;
        const diffMin = (now - p.date.getTime()) / 60000;
        if (diffMin >= 0 && diffMin <= 40) return 'salah';
      }
    } catch {}
    return new Date().getHours() < 15 ? 'morning' : 'evening';
  }

  applyAzkarFontScale(scale) {
    document.getElementById('azkar-panel')?.style.setProperty('--azkar-font-scale', String(scale));
  }

  selectAzkarTab(cat) {
    document.querySelectorAll('.azkar-tab').forEach((t) => {
      const on = t.getAttribute('data-tab') === cat;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', String(on));
    });
    document.querySelectorAll('.azkar-list').forEach((list) => {
      list.classList.toggle('active', list.getAttribute('data-content') === cat);
    });
    const content = document.getElementById('azkar-content');
    if (content) content.scrollTop = 0;
  }

  /** Decorate the static adhkar cards with an index badge and copy / reset tools. */
  enhanceAzkarItems() {
    document.querySelectorAll('.azkar-item:not(.enhanced)').forEach((item, i, all) => {
      item.classList.add('enhanced');
      const list = item.closest('.azkar-list');
      const n = list ? Array.from(list.querySelectorAll('.azkar-item')).indexOf(item) + 1 : i + 1;
      const idx = document.createElement('span');
      idx.className = 'azkar-index';
      idx.textContent = this.azkarNum(n);
      item.prepend(idx);

      const tools = document.createElement('div');
      tools.className = 'azkar-tools';
      tools.innerHTML =
        '<button type="button" class="azkar-tool azkar-tool-copy"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></button>' +
        '<button type="button" class="azkar-tool azkar-tool-reset"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg></button>';
      const meta = item.querySelector('.azkar-meta');
      const counter = item.querySelector('.azkar-counter-container');
      if (meta) meta.insertBefore(tools, counter);

      tools.querySelector('.azkar-tool-copy').addEventListener('click', async () => {
        const text = item.querySelector('.azkar-text')?.textContent.trim() || '';
        const src = item.querySelector('.azkar-source')?.dataset.orig || item.querySelector('.azkar-source')?.textContent.trim() || '';
        const ok = await this.copyTextToClipboard(text + (src ? '\n— ' + src : '') + '\n\n- أثر تاب | Athar TAB');
        showToast(ok ? T('azkarCopied') : T('toastCopyFail'), ok ? 'success' : 'error', 1800);
      });
      tools.querySelector('.azkar-tool-reset').addEventListener('click', () => {
        const btn = item.querySelector('.azkar-counter-btn');
        if (btn && btn._reset) btn._reset();
      });
    });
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

  saveAzkarProgress() {
    try {
      chrome.storage.local.set({
        azkar_progress_today: this.azkarProgress,
        azkar_progress_date: this.azkarDayKey()
      });
    } catch {}
  }

  buildAzkarCounter(btn) {
    if (btn.querySelector('.zk-ring')) return;
    const C = 2 * Math.PI * 22;
    btn.innerHTML =
      '<svg class="zk-ring" viewBox="0 0 52 52" aria-hidden="true"><circle class="zk-ring-bg" cx="26" cy="26" r="22"/>' +
      '<circle class="zk-ring-fg" cx="26" cy="26" r="22" stroke-dasharray="' + C.toFixed(2) + '" stroke-dashoffset="' + C.toFixed(2) + '"/></svg>' +
      '<span class="azkar-counter-num"></span>' +
      '<svg class="zk-check" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
  }

  paintAzkarCounter(btn, total, remaining) {
    this.buildAzkarCounter(btn);
    const C = 2 * Math.PI * 22;
    const frac = total > 0 ? (total - remaining) / total : 0;
    btn.querySelector('.zk-ring-fg').style.strokeDashoffset = (C * (1 - frac)).toFixed(2);
    btn.querySelector('.azkar-counter-num').textContent = this.azkarNum(remaining);
    const done = remaining === 0;
    btn.classList.toggle('done', done);
    const item = btn.closest('.azkar-item, .custom-zikr-card');
    if (item) item.classList.toggle('completed', done);
    btn.setAttribute('aria-label', done ? T('azkarDoneLabel') : T('azkarTapHint') + ' (' + this.azkarNum(remaining) + ')');
  }

  setupAzkarCounters() {
    if (!this.azkarProgress) this.azkarProgress = {};
    document.querySelectorAll('.azkar-counter-btn:not(.bound)').forEach((btn) => {
      btn.classList.add('bound');
      const list = btn.closest('.azkar-list');
      const listKey = list ? list.getAttribute('data-content') : 'x';
      const idx = list ? Array.from(list.querySelectorAll('.azkar-counter-btn')).indexOf(btn) : 0;
      const key = btn.dataset.zid || (listKey + '-' + idx);
      const total = parseInt(btn.getAttribute('data-count'), 10) || 1;
      let remaining = Number.isFinite(this.azkarProgress[key]) ? Math.min(total, Math.max(0, this.azkarProgress[key])) : total;
      this.paintAzkarCounter(btn, total, remaining);

      btn._repaint = () => this.paintAzkarCounter(btn, total, remaining);

      btn._reset = () => {
        remaining = total;
        delete this.azkarProgress[key];
        this.saveAzkarProgress();
        this.paintAzkarCounter(btn, total, remaining);
        this.updateAzkarProgress();
      };

      btn.addEventListener('click', () => {
        if (remaining <= 0) return;
        remaining--;
        this.azkarProgress[key] = remaining;
        this.saveAzkarProgress();
        this.paintAzkarCounter(btn, total, remaining);
        this.playClickSound();
        try { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(remaining === 0 ? [12, 40, 12] : 8); } catch {}
        btn.classList.remove('zk-pulse');
        void btn.offsetWidth;
        btn.classList.add('zk-pulse');
        this.updateAzkarProgress();
        if (remaining === 0) this.onAzkarItemDone(list);
      });
    });
  }

  onAzkarItemDone(list) {
    if (!list) return;
    const btns = Array.from(list.querySelectorAll('.azkar-counter-btn'));
    if (!btns.length || !btns.every((b) => b.classList.contains('done'))) return;
    const cat = list.getAttribute('data-content');
    if (cat === 'morning' || cat === 'evening') {
      const today = this.azkarDayKey();
      if (!this.azkarDoneDays.includes(today)) {
        this.azkarDoneDays = this.azkarDoneDays.concat(today).slice(-90);
        try { chrome.storage.local.set({ azkar_done_days: this.azkarDoneDays }); } catch {}
      }
    }
    showToast(T('azkarListDone'), 'success', 3200);
    this.azkarConfetti();
    this.updateAzkarProgress();
  }

  azkarConfetti() {
    const panel = document.getElementById('azkar-panel');
    if (!panel) return;
    const box = document.createElement('div');
    box.className = 'zk-confetti';
    const colors = ['#d4af37', '#f3e8c8', '#34d399', '#60a5fa', '#f472b6'];
    for (let i = 0; i < 26; i++) {
      const p = document.createElement('span');
      p.style.setProperty('--x', (Math.random() * 100).toFixed(1) + '%');
      p.style.setProperty('--dx', (Math.random() * 160 - 80).toFixed(0) + 'px');
      p.style.setProperty('--r', (Math.random() * 720 - 360).toFixed(0) + 'deg');
      p.style.setProperty('--d', (900 + Math.random() * 900).toFixed(0) + 'ms');
      p.style.setProperty('--dl', (Math.random() * 180).toFixed(0) + 'ms');
      p.style.background = colors[i % colors.length];
      box.appendChild(p);
    }
    panel.appendChild(box);
    setTimeout(() => box.remove(), 2200);
  }

  resetAllAzkar() {
    this.azkarProgress = {};
    this.saveAzkarProgress();
    document.querySelectorAll('.azkar-counter-btn.bound').forEach((btn) => btn._reset && btn._reset());
    this.updateAzkarProgress();
  }

  azkarStreakCount() {
    const done = new Set(this.azkarDoneDays || []);
    const d = new Date();
    if (!done.has(this.azkarDayKey(d))) d.setDate(d.getDate() - 1);
    let n = 0;
    while (done.has(this.azkarDayKey(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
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
        <div class="custom-zikr-text">${escapeHtml(item.text)}</div>
        <div class="custom-zikr-meta">
          <div class="custom-zikr-actions">
            <span class="azkar-repeat">${T('zikrTimes', { n: Number(item.count || 1) })}</span>
            <button class="custom-zikr-delete" title="${T('delDua')}">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
          <button class="azkar-counter-btn" data-zid="c-${escapeHtml(String(item.id))}" data-count="${Number(item.count) || 1}"></button>
        </div>
      `;

      card.querySelector('.custom-zikr-delete').onclick = async () => {
        await AzkarModule.removeCustomZikr(item.id);
        if (this.azkarProgress) { delete this.azkarProgress['c-' + item.id]; this.saveAzkarProgress(); }
        await this.renderCustomAzkar();
        showToast(T('toastDuaDeleted'), 'info');
      };

      itemsContainer.appendChild(card);
    });

    this.setupAzkarCounters();
    this.updateAzkarProgress();
  }

  updateAzkarProgress() {
    const btns = Array.from(document.querySelectorAll('.azkar-counter-btn'));
    btns.forEach((b) => b._repaint?.()); // digits and aria-label follow the UI language
    const totalItems = btns.length;
    const completedItems = btns.filter((b) => b.classList.contains('done')).length;
    const pct = totalItems ? Math.round((completedItems / totalItems) * 100) : 0;

    // Legacy footer bar (kept in sync for compatibility)
    const countEl = document.getElementById('azkar-progress-count');
    const fillEl = document.getElementById('azkar-progress-fill');
    if (countEl) countEl.textContent = this.azkarNum(completedItems) + ' / ' + this.azkarNum(totalItems);
    if (fillEl && totalItems > 0) fillEl.style.width = pct + '%';

    // Hero ring
    const C = 2 * Math.PI * 28;
    const ring = document.getElementById('azkar-hero-ring-fg');
    if (ring) {
      ring.style.strokeDasharray = C.toFixed(2);
      ring.style.strokeDashoffset = (C * (1 - pct / 100)).toFixed(2);
    }
    const pctEl = document.getElementById('azkar-hero-pct');
    if (pctEl) pctEl.textContent = this.azkarNum(pct) + ((SettingsModule.getSetting('uiLanguage') || 'ar') === 'ar' ? '٪' : '%');
    const hero = document.getElementById('azkar-hero');
    if (hero) hero.classList.toggle('all-done', totalItems > 0 && completedItems === totalItems);

    const hour = new Date().getHours();
    const greet = (totalItems > 0 && completedItems === totalItems) ? 'azkarAllDone' : (hour < 11 ? 'azkarGreetMorning' : hour < 16 ? 'azkarGreetDay' : 'azkarGreetEvening');
    const titleEl = document.getElementById('azkar-hero-title');
    if (titleEl) titleEl.textContent = T('azkarToday') + ' • ' + this.azkarNum(completedItems) + '/' + this.azkarNum(totalItems);
    const subEl = document.getElementById('azkar-hero-sub');
    if (subEl) subEl.textContent = T(greet);

    const streak = this.azkarStreakCount();
    const streakEl = document.getElementById('azkar-streak');
    if (streakEl) {
      streakEl.textContent = streak > 0 ? '🔥 ' + T('azkarStreak', { n: streak }) : T('azkarStreakStart');
      streakEl.classList.toggle('active', streak > 0);
    }

    // Per-tab counters
    document.querySelectorAll('.azkar-tab').forEach((tab) => {
      const list = document.querySelector('.azkar-list[data-content="' + tab.getAttribute('data-tab') + '"]');
      const lb = list ? Array.from(list.querySelectorAll('.azkar-counter-btn')) : [];
      const done = lb.filter((b) => b.classList.contains('done')).length;
      const countSpan = tab.querySelector('.azkar-tab-count');
      if (countSpan) countSpan.textContent = lb.length ? this.azkarNum(done) + '/' + this.azkarNum(lb.length) : '';
      tab.classList.toggle('complete', lb.length > 0 && done === lb.length);
    });

    // Localized tooltips on dynamic controls
    document.querySelectorAll('.azkar-tool-copy').forEach((b) => { b.title = T('azkarCopy'); b.setAttribute('aria-label', T('azkarCopy')); });
    document.querySelectorAll('.azkar-tool-reset').forEach((b) => { b.title = T('azkarReset'); b.setAttribute('aria-label', T('azkarReset')); });
    const setAria = (id, key) => { const el = document.getElementById(id); if (el) { el.title = T(key); el.setAttribute('aria-label', T(key)); } };
    setAria('azkar-font-dec', 'azkarFontDec');
    setAria('azkar-font-inc', 'azkarFontInc');
    setAria('azkar-reset-all', 'azkarResetAll');
    document.querySelectorAll('.azkar-index').forEach((el, i) => {
      const list = el.closest('.azkar-list');
      const n = list ? Array.from(list.querySelectorAll('.azkar-item')).indexOf(el.parentElement) + 1 : i + 1;
      el.textContent = this.azkarNum(n);
    });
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
    const prayerBar = document.getElementById('prayer-strip');
    if (prayerBar) prayerBar.style.display = showPrayerBar ? '' : 'none';
    this.applyPrayerTimesVisibility();
    this.applyBarsVisibility();
    this.applyFontScales();

    this.updateBismillahVisibility();

    const showQuickLinks = SettingsModule.getSetting('showQuickLinks') !== false;
    const quickSection = document.getElementById('quick-links-section');
    if (quickSection) quickSection.style.display = showQuickLinks ? 'flex' : 'none';

    const weatherWidget = document.getElementById('weather-widget');
    if (weatherWidget) weatherWidget.style.display = this.isBarItemOn('footer', 'ftrWeather') ? 'inline-flex' : 'none';
  }

  /** Manual location: pick a country, then a city from that country's list (bundled offline dataset). */
  bindManualLocation(citySelect) {
    const countrySel = document.getElementById('manual-country');
    const cityList = document.getElementById('manual-city-select');
    const filter = document.getElementById('manual-city-filter');
    const hint = document.getElementById('manual-loc-hint');
    if (!countrySel || !cityList || !filter || !hint) return;

    const lang = () => SettingsModule.getSetting('uiLanguage') || 'ar';
    const TXT = {
      ar: ['اختر الدولة', 'اختر المدينة', 'تصفية المدن…', 'لا توجد مدن مسجلة لهذه الدولة', 'إضافة موقع يدوياً (اختر الدولة ثم المدينة)', 'تعذّر تحميل قائمة المدن'],
      en: ['Select country', 'Select city', 'Filter cities…', 'No cities listed for this country', 'Add location manually (country, then city)', 'Could not load the city list'],
      fr: ['Choisir le pays', 'Choisir la ville', 'Filtrer les villes…', 'Aucune ville pour ce pays', 'Ajouter un lieu manuellement', 'Liste des villes indisponible'],
      tr: ['Ülke seçin', 'Şehir seçin', 'Şehirleri filtrele…', 'Bu ülke için şehir yok', 'Konumu elle ekle', 'Şehir listesi yüklenemedi'],
      ur: ['ملک منتخب کریں', 'شہر منتخب کریں', 'شہر فلٹر کریں…', 'اس ملک کے لیے کوئی شہر نہیں', 'دستی طور پر مقام شامل کریں', 'شہروں کی فہرست لوڈ نہیں ہوئی'],
      id: ['Pilih negara', 'Pilih kota', 'Saring kota…', 'Tidak ada kota untuk negara ini', 'Tambah lokasi manual', 'Gagal memuat daftar kota'],
      es: ['Elegir país', 'Elegir ciudad', 'Filtrar ciudades…', 'Sin ciudades para este país', 'Añadir ubicación manualmente', 'No se pudo cargar la lista'],
      de: ['Land wählen', 'Stadt wählen', 'Städte filtern…', 'Keine Städte für dieses Land', 'Standort manuell hinzufügen', 'Städteliste nicht ladbar'],
      ru: ['Выберите страну', 'Выберите город', 'Фильтр городов…', 'Нет городов для этой страны', 'Добавить местоположение вручную', 'Не удалось загрузить список'],
      hi: ['देश चुनें', 'शहर चुनें', 'शहर छाँटें…', 'इस देश के लिए कोई शहर सूचीबद्ध नहीं', 'स्थान मैन्युअल रूप से जोड़ें (पहले देश, फिर शहर)', 'शहरों की सूची लोड नहीं हो सकी']
    };
    const PALESTINE = { ar: 'فلسطين', en: 'Palestine', fr: 'Palestine', tr: 'Filistin', ur: 'فلسطین', id: 'Palestina', es: 'Palestina', de: 'Palästina', ru: 'Палестина', hi: 'फ़िलिस्तीन' };
    const CODES = 'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'.split(' ');
    const tx = (i) => (TXT[lang()] || TXT.en)[i];
    const regionName = (c) => {
      if (c === 'PS') return PALESTINE[lang()] || PALESTINE.en;
      try { return new Intl.DisplayNames([lang()], { type: 'region' }).of(c) || c; } catch (_) { return c; }
    };

    let dataset = null;
    let currentCc = '';
    let currentCities = [];
    const loadData = async () => {
      if (dataset) return dataset;
      const res = await fetch(chrome.runtime.getURL('data/cities.json'));
      dataset = await res.json();
      return dataset;
    };
    const showHint = (msg) => { hint.textContent = msg || ''; hint.hidden = !msg; };
    const cityLabel = (c) => (lang() === 'ar' && c[1]) ? c[1] : c[0];

    const fillCountries = () => {
      const l = lang();
      const prev = countrySel.value;
      const opts = CODES.filter((c) => c !== 'AQ' && c !== 'BV' && c !== 'HM' && c !== 'TF' && c !== 'UM')
        .map((c) => ({ c, n: regionName(c) })).sort((a, b) => a.n.localeCompare(b.n, l));
      countrySel.textContent = '';
      const ph = document.createElement('option');
      ph.value = ''; ph.textContent = tx(0);
      countrySel.appendChild(ph);
      opts.forEach(({ c, n }) => { const o = document.createElement('option'); o.value = c; o.textContent = n; countrySel.appendChild(o); });
      countrySel.value = prev;
      filter.placeholder = tx(2);
      countrySel.setAttribute('aria-label', tx(0));
      cityList.setAttribute('aria-label', tx(1));
      const lbl = document.getElementById('lbl-manual-location');
      if (lbl) lbl.textContent = tx(4);
      const rtl = (l === 'ar' || l === 'ur') ? 'rtl' : 'ltr';
      countrySel.style.direction = rtl; cityList.style.direction = rtl;
      renderCities();
    };

    const renderCities = () => {
      const q = filter.value.trim().toLowerCase();
      cityList.textContent = '';
      const ph = document.createElement('option');
      ph.value = ''; ph.textContent = tx(1);
      cityList.appendChild(ph);
      const frag = document.createDocumentFragment();
      let shown = 0;
      for (let i = 0; i < currentCities.length && shown < 400; i++) {
        const c = currentCities[i];
        if (q && !(c[0].toLowerCase().includes(q) || (c[1] && c[1].includes(q)))) continue;
        const o = document.createElement('option');
        o.value = String(i); o.textContent = cityLabel(c);
        frag.appendChild(o);
        shown++;
      }
      cityList.appendChild(frag);
      cityList.value = '';
    };

    fillCountries();
    this._refreshManualLocation = fillCountries; // re-run on UI language change

    countrySel.addEventListener('change', async () => {
      currentCc = countrySel.value;
      filter.value = '';
      currentCities = [];
      cityList.disabled = true;
      filter.hidden = true;
      showHint('');
      renderCities();
      if (!currentCc) return;
      try {
        const d = await loadData();
        currentCities = d.c[currentCc] || [];
        if (!currentCities.length) { showHint(tx(3)); return; }
        renderCities();
        cityList.disabled = false;
        filter.hidden = currentCities.length < 15;
        cityList.focus();
      } catch (e) {
        console.error('Athar TAB: city list load failed', e);
        showHint(tx(5));
      }
    });
    let filterTimer = null;
    filter.addEventListener('input', () => { clearTimeout(filterTimer); filterTimer = setTimeout(renderCities, 120); });

    cityList.addEventListener('change', async () => {
      if (cityList.value === '') return;
      const idx = cityList.value;
      const c = currentCities[Number(idx)];
      if (!c) return;
      // Selection made: clear and hide the filter, keep the chosen city shown
      filter.value = '';
      filter.hidden = true;
      renderCities();
      cityList.value = idx;
      const curLang = lang();
      const isAr = curLang === 'ar';
      const tz = dataset.tz[c[4]];
      const country = regionName(currentCc);
      const name = cityLabel(c);
      await PrayerModule.setCustomLocation({
        latitude: c[2], longitude: c[3], city: name, cityEn: c[0], country, countryCode: currentCc, timezone: tz
      });
      await SettingsModule.updateSettings({
        latitude: c[2], longitude: c[3], locationName: name + ' (' + country + ')', cityPreset: 'custom'
      });
      if (citySelect) citySelect.value = 'custom';
      await this.updateLocationDisplay(curLang);
      const data = await PrayerModule.initPrayer();
      if (data && data.prayerTimes) this.prayerTimings = data.prayerTimes;
      this.updatePrayerTimesDisplay();
      this.tickCountdown();
      this.refreshWeather(true);
      try { chrome.runtime.sendMessage({ action: 'refreshPrayerAlarms' }); } catch (_) {}
      showToast(T('toastLocSet', { name }, curLang), 'success');
    });
  }

  async updateLocationDisplay(lang = (SettingsModule.getSetting('uiLanguage') || 'ar')) {
    const locEl = document.getElementById('current-location');
    if (!locEl) return;

    const isAr = lang === 'ar';
    let storedLoc = null;
    try {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        const res = await new Promise((r) => chrome.storage.local.get(['savedLocation'], r));
        storedLoc = res?.savedLocation;
      }
    } catch (_) {}

    const savedLoc = SettingsModule.getSetting('locationName');

    if (storedLoc && storedLoc.city && !storedLoc.isDefault) {
      const place = localizedPlace(storedLoc, lang);
      locEl.textContent = `${place.city} (${place.country || (storedLoc.isEgypt ? T('countryEgypt', {}, lang) : '')})`;
    } else if (savedLoc && savedLoc !== 'default' && !/مكة|makkah/i.test(savedLoc) && (isAr || !/[\u0600-\u06FF]/.test(savedLoc))) {
      locEl.textContent = savedLoc;
    } else if (storedLoc && storedLoc.isEgypt) {
      locEl.textContent = T('locCairo', {}, lang);
    } else {
      const trans = UI_TRANSLATIONS[lang] || UI_TRANSLATIONS.ar;
      locEl.textContent = trans.locationDefault || (isAr ? 'مكة المكرمة (افتراضي)' : 'Makkah (Default)');
    }
  }

  localizedQuickLinkTitle(link) {
    if (link && link.id === '2' && link.title === 'القرآن الكريم') return T('quickQuran');
    if (link && link.id === '3' && link.title === 'موسوعة السنة') return T('quickSunnah');
    return link.title;
  }

  updatePickerSelectedLabels(surah) {
    if (!surah) return;
    const lang = SettingsModule.getSetting('uiLanguage') || 'ar';
    const nameEl = document.getElementById('sp-selected-name');
    const metaEl = document.getElementById('sp-selected-meta');
    const place = T(surah.revelationPlace === 'مكية' ? 'meccan' : 'medinan');
    if (nameEl) nameEl.textContent = T('surahWord', { name: surahLabel(surah.number, lang) });
    if (metaEl) {
      metaEl.textContent = lang === 'ar'
        ? `${place} • ${T('ayahsCount', { n: surah.totalVerses })} • ${surahLabel(surah.number, 'en')}`
        : `${place} • ${T('ayahsCount', { n: surah.totalVerses })}`;
    }
  }

  /** Fills the juz dropdown once (30 entries, each labelled with its first surah). */
  buildJuzSelect() {
    const sel = document.getElementById('picker-juz-select');
    if (!sel) return;
    const lang = SettingsModule.getSetting('uiLanguage') || 'ar';
    const label = document.getElementById('picker-juz-label');
    if (label) label.textContent = T('juzWord', {}, lang);
    const cur = sel.value;
    sel.replaceChildren(...JUZ_STARTS.map(([s, a], i) => {
      const meta = QuranModule.getSurah(s);
      const o = document.createElement('option');
      o.value = String(i + 1);
      const nm = surahLabel(meta.number, lang);
      o.textContent = T('juzOption', { n: i + 1, name: nm, a }, lang);
      return o;
    }));
    if (cur) sel.value = cur;
  }

  /** Parses 2:255, ٢:٢٥٥, 'البقرة 255', '255 البقرة', 'جزء 5', 'juz 5'. Returns {surah, ayah} or null. */
  parseAyahQuery(raw) {
    const q = this.normalizeSurahQuery(raw).replace(/[:/.]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!q) return null;
    // numeric pair: "2 255" (also from 2:255, ٢:٢٥٥, 2-255)
    let m = q.match(/^(\d{1,3}) (\d{1,3})$/);
    if (m && Number(m[1]) >= 1 && Number(m[1]) <= 114) return { surah: Number(m[1]), ayah: Number(m[2]) };
    // juz: "جزء 5" / "الجزء 5" / "juz 5"
    m = q.match(/^(?:جزء|الجزء|juz) ?(\d{1,2})$/);
    if (m && Number(m[1]) >= 1 && Number(m[1]) <= 30) {
      const [s, a] = JUZ_STARTS[Number(m[1]) - 1];
      return { surah: s, ayah: a, juz: Number(m[1]) };
    }
    // "<surah name> <ayah>" or "<ayah> <surah name>"
    let name = ''; let ayah = 0;
    m = q.match(/^(.+) (\d{1,3})$/);
    if (m) { name = m[1]; ayah = Number(m[2]); } else {
      m = q.match(/^(\d{1,3}) (.+)$/);
      if (m) { name = m[2]; ayah = Number(m[1]); }
    }
    if (name) {
      const bare = name.replace(/^ال/, '');
      const hit = [...document.querySelectorAll('.sp-row')].find((r) => {
        const s = r.dataset.search || '';
        return s.includes(name) || (bare && s.includes(bare));
      });
      if (hit) return { surah: Number(hit.dataset.surah), ayah };
    }
    return null;
  }

  translateAzkarSource(text, lang) {
    if (lang === 'ar') return text;
    // Sources with extra notes that the book-name rules below cannot express
    const NOTES = {
      'متفق عليه': 'Agreed upon (Bukhari & Muslim)',
      'مسلم - تمام المئة': 'Muslim - completing the hundred',
      'آية الكرسي - النسائي': "Ayat al-Kursi - An-Nasa'i",
      'آية الكرسي - البخاري': 'Ayat al-Kursi - Al-Bukhari',
      'سورة البقرة - ٢٠١': 'Al-Baqarah 201',
      'سورة طه - ٢٥-٢٨': 'Ta-Ha 25-28',
      'سورة الإخلاص - مرة بعد كل صلاة، و٣ مرات بعد الفجر والمغرب': 'Al-Ikhlas - once after each prayer, 3 times after Fajr and Maghrib',
      'سورة الفلق - مرة بعد كل صلاة، و٣ مرات بعد الفجر والمغرب': 'Al-Falaq - once after each prayer, 3 times after Fajr and Maghrib',
      'سورة الناس - مرة بعد كل صلاة، و٣ مرات بعد الفجر والمغرب': 'An-Nas - once after each prayer, 3 times after Fajr and Maghrib',
      'ابن ماجه - بعد سلام الفجر': 'Ibn Majah - after the Fajr prayer',
      'آخر آيتين من سورة البقرة - متفق عليه': 'Last two verses of Al-Baqarah - agreed upon',
      'الإخلاص والمعوذتان، تُقرأ ثم يُنفث في الكفين ويُمسح بهما الجسد - البخاري': 'Al-Ikhlas, Al-Falaq and An-Nas: recite, blow into the palms and wipe over the body - Al-Bukhari',
      'البخاري - عند الاستيقاظ': 'Al-Bukhari - on waking',
      'الترمذي - عند الاستيقاظ': 'At-Tirmidhi - on waking'
    };
    const note = NOTES[text.trim()];
    if (note) return note;
    const BOOKS = [
      ['أبو داود', 'bookAbuDawud'], ['ابن ماجه', 'bookIbnMajah'], ['حصن المسلم', 'bookHisn'],
      ['الترمذي', 'bookTirmidhi'], ['البخاري', 'bookBukhari'], ['مسلم', 'bookMuslim']
    ];
    const sura = text.match(/^سورة\s+(.+?)\s*-\s*(.+)$/);
    if (sura) {
      const meta = QuranModule.getAllSurahs().find((s) => this.normalizeSurahQuery(s.nameArabic).replace(/^ال/, '') === this.normalizeSurahQuery(sura[1]).replace(/^ال/, ''));
      const ayat = sura[2].replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
      return T('surahWord', { name: meta ? surahLabel(meta.number, lang) : sura[1] }, lang) + ' - ' + ayat;
    }
    if (text.includes('الصلاة على النبي')) return T('salawat', {}, lang);
    const parts = [];
    let rest = text;
    while (rest.trim()) {
      rest = rest.replace(/^\s*و?/, '').trim();
      const hit = BOOKS.find(([ar]) => rest.startsWith(ar));
      if (!hit) { parts.push(rest); break; }
      parts.push(T(hit[1], {}, lang));
      rest = rest.slice(hit[0].length);
    }
    return parts.join(' ' + T('and', {}, lang) + ' ');
  }

  /** Translate static markup (labels, modal text, aria/placeholder attrs) for the active UI language. */
  applyStaticI18n(lang = (SettingsModule.getSetting('uiLanguage') || 'ar')) {
    const setText = (sel, key) => {
      document.querySelectorAll(sel).forEach((el) => {
        const text = T(key, {}, lang);
        // keep inline SVG icons; replace only the last non-empty text node
        const nodes = Array.from(el.childNodes).filter((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
        if (el.children.length && nodes.length) nodes[nodes.length - 1].textContent = '\n          ' + text + '\n        ';
        else if (el.children.length && !nodes.length) el.appendChild(document.createTextNode(text));
        else el.textContent = text;
      });
    };
    const TEXT = {
      '#support-popover .support-popover-title span': 'supportProject',
      '#custom-azkar-empty p:nth-of-type(1)': 'customEmptyTitle',
      '#custom-azkar-empty p:nth-of-type(2)': 'customEmptyDesc',
      '#btn-open-custom-modal-empty': 'addFirstDua',
      '#custom-zikr-modal .custom-modal-title': 'customZikrTitle',
      'label[for="custom-zikr-input-text"]': 'labelZikrText',
      'label[for="custom-zikr-input-count"]': 'labelZikrCount',
      'label[for="custom-zikr-input-ref"]': 'labelZikrRef',
      '#btn-save-custom-zikr': 'btnSaveZikr',
      '#quick-link-modal .custom-modal-title': 'quickLinkTitle',
      'label[for="quick-link-title"]': 'labelSiteName',
      'label[for="quick-link-url"]': 'labelSiteUrl',
      '#btn-save-quick-link': 'btnSaveLink',
      '.sp-chip[data-filter="all"]': 'filterAll',
      '.sp-chip[data-filter="مكية"]': 'meccan',
      '.sp-chip[data-filter="مدنية"]': 'medinan',
      'label[for="picker-ayah-input"]': 'labelAyahNumber',
      '.thawab-hadith-ref': 'hadithRef',
      '#share-verse-modal .share-label': 'shareDirectly'
    };
    Object.entries(TEXT).forEach(([sel, key]) => setText(sel, key));

    const ATTR = {
      'btn-theme-mode': { 'aria-label': 'toggleTheme' },
      'btn-refresh-bg': { 'aria-label': 'refreshBg' },
      'btn-select-surah': { 'aria-label': 'quranIndexTitle' },
      'btn-tafseer': { title: 'tafseer', 'aria-label': 'tafseer' },
      'btn-bookmark': { title: 'bookmark', 'aria-label': 'bookmark' },
      'btn-share': { title: 'share', 'aria-label': 'share' },
      'btn-tafseer-close': { 'aria-label': 'btnClose' },
      'audio-play-pause': { title: 'ariaPlayPause', 'aria-label': 'ariaPlayPause' },
      'audio-autoplay-btn': { title: 'pickerAutoplay', 'aria-label': 'pickerAutoplay' },
      'audio-repeat-btn': { title: 'labelAudioRepeat', 'aria-label': 'labelAudioRepeat' },
      'btn-share-thawab': { title: 'shareThawab', 'aria-label': 'shareThawab' },
      'btn-azkar': { 'aria-label': 'azkar' },
      'btn-bookmarks': { 'aria-label': 'bookmarks' },
      'weather-widget': { title: 'weatherTapDetails' },
      'btn-close-weather-popover': { title: 'btnClose', 'aria-label': 'btnClose' },
      'azkar-close': { 'aria-label': 'btnClose' },
      'settings-close': { 'aria-label': 'btnClose' },
      'bookmarks-close': { 'aria-label': 'btnClose' },
      'btn-close-surah-picker': { 'aria-label': 'btnClose' },
      'btn-close-share-verse': { 'aria-label': 'btnClose' },
      'btn-close-share-thawab': { 'aria-label': 'btnClose' },
      'btn-add-custom-zikr': { title: 'customZikrTitle' },
      'custom-zikr-input-text': { placeholder: 'customZikrTextPlaceholder' },
      'custom-zikr-input-ref': { placeholder: 'customZikrRefPlaceholder' },
      'quick-link-title': { placeholder: 'quickLinkNamePlaceholder' },
      'picker-search-clear': { 'aria-label': 'ariaClear' },
      'sp-filters': { 'aria-label': 'ariaFilterSurahs' },
      'surahs-grid-container': { 'aria-label': 'surahs' },
      'picker-ayah-grid': { 'aria-label': 'ayahsWord' },
      'sp-ayah-prev': { 'aria-label': 'prevAyah' },
      'sp-ayah-next': { 'aria-label': 'nextAyah' },
      'btn-support-toggle': { title: 'support', 'aria-label': 'support' },
      'btn-settings-bottom': { title: 'settings', 'aria-label': 'settings' },
      'btn-settings-float': { title: 'settings', 'aria-label': 'settings' },
      'btn-close-custom-modal': { 'aria-label': 'btnClose' },
      'btn-close-quick-link': { 'aria-label': 'btnClose' }
    };
    Object.entries(ATTR).forEach(([id, attrs]) => {
      const el = document.getElementById(id);
      if (!el) return;
      Object.entries(attrs).forEach(([attr, key]) => el.setAttribute(attr, T(key, {}, lang)));
    });
    const autoLbl = document.querySelector('.picker-autoplay-toggle');
    if (autoLbl) autoLbl.title = T('pickerAutoplay', {}, lang);

    // Surah picker rows (type + verse count) and selected-surah header
    document.querySelectorAll('.sp-row').forEach((row) => {
      const meta = QuranModule.getSurah(Number(row.dataset.surah));
      if (!meta) return;
      const t = row.querySelector('.sp-type');
      const v = row.querySelector('.sp-verses');
      if (t) t.textContent = T(meta.revelationPlace === 'مكية' ? 'meccan' : 'medinan', {}, lang);
      if (v) v.textContent = T('ayahsCount', { n: meta.totalVerses }, lang);
      paintSurahRowNames(row, meta, lang);
    });
    const sel = document.querySelector('.sp-row.selected');
    if (sel) this.updatePickerSelectedLabels(QuranModule.getSurah(Number(sel.dataset.surah)));
    if (document.getElementById('surah-grid-count')) this.filterSurahGrid();
    this.buildJuzSelect?.();
    this.refreshContributorText?.();

    // Azkar: repeat counts + source names (the dua text itself stays Arabic)
    document.querySelectorAll('.azkar-repeat').forEach((el) => {
      if (el.dataset.orig === undefined) el.dataset.orig = el.textContent.trim();
      const orig = el.dataset.orig;
      if (/^مرة واحدة$/.test(orig)) { el.textContent = T('zikrOnce', {}, lang); return; }
      const m = orig.match(/^([٠-٩0-9]+)\s/);
      if (m) {
        const n = parseInt(m[1].replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)), 10);
        el.textContent = T('zikrTimes', { n }, lang);
      }
    });
    document.querySelectorAll('.azkar-source').forEach((el) => {
      if (el.dataset.orig === undefined) el.dataset.orig = el.textContent.trim();
      el.textContent = this.translateAzkarSource(el.dataset.orig, lang);
    });
    this.updateAzkarProgress?.();
    this.renderBgFavorites?.();
    this.updateLoveButton?.();
    const dd = document.getElementById('theme-select-btn'); if (dd) dd.setAttribute('aria-label', T('bgThemePick', {}, lang));
    // Re-render pieces that are generated (not static markup) so they pick up the new language
    try { this.loadQuickLinks?.(); } catch {}
    try { this.updateAutoplayUI?.(this.autoPlaySurah !== false); } catch {}
    try { this.renderRepeatPanel?.(true); } catch {}
    try { if (this.abRepeat) this.renderABPanel?.(true); } catch {}
    this.localizeLocationSelects(lang);
    document.querySelectorAll('.sp-ayah.juz-start').forEach(x => { x.title = T('juzStartTitle', {}, lang); });
    const tafseerLoading = document.getElementById('tafseer-body-text');
    if (tafseerLoading && Object.values(UI_TRANSLATIONS).some((d) => d.tafseerLoading === tafseerLoading.textContent.trim())) {
      tafseerLoading.textContent = T('tafseerLoading', {}, lang);
    }
    const cite = document.getElementById('share-verse-preview-cite');
    if (cite && !this.currentVerse) cite.textContent = T('citation', { name: lang === 'ar' ? 'الفاتحة' : 'Al-Fatihah', n: 1 }, lang);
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
    if (btnWhatsNewTop) {
      btnWhatsNewTop.title = trans.whatsNew;
      btnWhatsNewTop.setAttribute('aria-label', trans.whatsNew);
    }
    const btnSettings = document.getElementById('btn-settings');
    if (btnSettings) btnSettings.title = trans.settings;
    const btnSettingsBottom = document.getElementById('btn-settings-bottom');
    if (btnSettingsBottom) {
      btnSettingsBottom.title = trans.settings;
      btnSettingsBottom.setAttribute('aria-label', trans.settings);
    }

    // Countdown Units
    const unitLabels = document.querySelectorAll('.countdown-unit-label');
    if (unitLabels.length >= 3) {
      unitLabels[0].textContent = trans.hour;
      unitLabels[1].textContent = trans.min;
      unitLabels[2].textContent = trans.sec;
    }

    // Quran Actions
    this.setAudioButtonState(this.currentAudioState || 'idle');
    const surahBtn = document.getElementById('btn-select-surah-label');
    if (surahBtn) surahBtn.textContent = trans.surahs;

    const setBtnText = (id, text) => {
      const el = document.getElementById(id);
      if (!el || text === undefined) return;
      const span = el.querySelector('span:not([class*="icon"]):not([class*="progress"]):not([class*="badge"])') || el.querySelector('span');
      if (span && !span.classList.contains('audio-btn-icon') && !span.classList.contains('audio-btn-progress')) {
        span.textContent = text;
        return;
      }
      if (!el.querySelector('svg')) {
        el.textContent = text;
        return;
      }
      Array.from(el.childNodes).forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) node.remove();
      });
      const labelSpan = document.createElement('span');
      labelSpan.className = 'btn-label';
      labelSpan.textContent = text;
      el.appendChild(labelSpan);
    };
    setBtnText('btn-tafseer', trans.tafseer);
    setBtnText('btn-bookmark', trans.bookmark);
    setBtnText('btn-share', trans.share);
    const tafseerTitle = document.getElementById('tafseer-title');
    if (tafseerTitle) tafseerTitle.textContent = trans.tafseerTitle;

    // Footer Left & Right
    const supportBtn = document.getElementById('btn-support-toggle');
    if (supportBtn && trans.support) {
      supportBtn.title = trans.support;
      supportBtn.setAttribute('aria-label', trans.support);
    }
    setBtnText('btn-share-thawab', trans.shareThawab);
    setBtnText('btn-azkar', trans.azkar);
    setBtnText('btn-bookmarks', trans.bookmarks);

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
    const tabMorning = document.querySelector('.azkar-tab[data-tab="morning"] .azkar-tab-label');
    if (tabMorning) tabMorning.textContent = trans.morningTab;
    const tabEvening = document.querySelector('.azkar-tab[data-tab="evening"] .azkar-tab-label');
    if (tabEvening) tabEvening.textContent = trans.eveningTab;
    const tabGeneral = document.querySelector('.azkar-tab[data-tab="general"] .azkar-tab-label');
    if (tabGeneral) tabGeneral.textContent = trans.quranicTab;
    const tabCustom = document.querySelector('.azkar-tab[data-tab="custom"] .azkar-tab-label');
    if (tabCustom) tabCustom.textContent = trans.customTab;
    const TAB_EXTRA = {
      ar: ['أذكار بعد الصلاة', 'النوم والاستيقاظ'],
      en: ['After Prayer', 'Sleep & Waking'],
      fr: ['Après la prière', 'Sommeil et réveil'],
      tr: ['Namaz sonrası', 'Uyku ve uyanış'],
      ur: ['نماز کے بعد', 'نیند اور بیداری'],
      id: ['Setelah Shalat', 'Tidur & Bangun'],
      es: ['Después de la oración', 'Dormir y despertar'],
      de: ['Nach dem Gebet', 'Schlaf & Erwachen'],
      ru: ['После молитвы', 'Сон и пробуждение'],
      hi: ['नमाज़ के बाद', 'नींद और जागना']
    };
    const tabExtra = TAB_EXTRA[SettingsModule.getSetting('uiLanguage') || 'ar'] || TAB_EXTRA.en;
    const tabSalah = document.querySelector('.azkar-tab[data-tab="salah"] .azkar-tab-label');
    if (tabSalah) tabSalah.textContent = tabExtra[0];
    const tabSleep = document.querySelector('.azkar-tab[data-tab="sleep"] .azkar-tab-label');
    if (tabSleep) tabSleep.textContent = tabExtra[1];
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

    const setTitle = (id, text) => {
      const el = document.getElementById(id);
      if (el && text) el.textContent = text;
    };
    setTitle('title-group-lang', trans.groupLang);
    setTitle('title-group-audio', trans.groupAudio);
    setTitle('title-group-prayer', trans.groupPrayer);
    setTitle('title-group-location', trans.groupLocation);
    setTitle('title-group-display', trans.groupDisplay);
    setTitle('title-group-themes', trans.groupThemes);
    setTitle('title-group-notifications', trans.groupNotifications);
    setTitle('title-group-about', trans.groupAbout);

    // Settings Labels
    const labelMap = {
      'setting-ui-lang': trans.labelUiLang,
      'setting-language': trans.labelTranslation,
      'setting-bg-source': trans.labelBgSource,
      'setting-bg-blur': trans.labelBgBlur,
      'setting-ui-font': trans.labelUiFont,
      'setting-verse-font': trans.labelVerseFont,
      'setting-reciter': trans.labelReciter,
      'setting-audio-repeat': trans.labelAudioRepeat,
      'setting-azan-voice': trans.labelAzanVoice,
      'setting-calc-method': trans.labelCalcMethod,
      'setting-dst-mode': trans.labelDstMode || (lang === 'ar' ? 'التوقيت الصيفي والشتوي' : 'Daylight Saving Time (DST)'),
      'setting-city-preset': trans.labelCityPreset || (lang === 'ar' ? 'اختيار المدينة أو المحافظة' : 'Choose City / Governorate'),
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
      { id: 'setting-show-prayer-times', text: trans.labelShowPrayerTimes },
      { id: 'setting-show-prayer-names', text: trans.labelShowPrayerNames },
      { id: 'setting-show-header', text: trans.labelShowHeader },
      { id: 'setting-show-footer', text: trans.labelShowFooter },
      { id: 'setting-show-bismillah', text: trans.labelShowBismillah },
      { id: 'setting-show-weather', text: trans.labelShowWeather },
      { id: 'setting-show-quick-links', text: trans.labelShowQuickLinks },
      { id: 'setting-auto-verse', text: trans.labelAutoVerse },
      { id: 'setting-prayer-soon-notification', text: trans.labelSoonAlert },
      { id: 'setting-prayer-notification', text: trans.labelPrayerAlert },
      { id: 'setting-azan-sound-notification', text: trans.labelAzanSound },
      { id: 'setting-azkar-notification', text: trans.labelAzkarNotification || (lang === 'ar' ? 'تنبيه أذكار الصباح والمساء' : 'Morning & Evening Azkar Alerts') },
      { id: 'setting-auto-play-surah', text: trans.labelAutoPlaySurah || (lang === 'ar' ? 'إكمال السورة تلقائياً (التلاوة المستمرة)' : 'Continuous Recitation') }
    ];
    toggleMap.forEach(({ id, text }) => {
      const input = document.getElementById(id);
      const label = input?.closest('.settings-item')?.querySelector('.settings-label');
      if (label) label.textContent = text;
    });

    const lblThemeMode = document.getElementById('lbl-setting-theme-mode');
    if (lblThemeMode) lblThemeMode.textContent = trans.labelThemeMode;

    const lblLoc = document.getElementById('lbl-setting-location');
    if (lblLoc) lblLoc.textContent = trans.labelLocation || (lang === 'ar' ? 'موقعك الحالي' : 'Current Location');

    const lblTf = document.getElementById('lbl-setting-time-format');
    if (lblTf) lblTf.textContent = trans.labelTimeFormat || (lang === 'ar' ? 'تنسيق الوقت' : 'Time Display Format');

    const numItem = document.getElementById('setting-numerals-item');
    if (numItem) numItem.style.display = lang === 'ar' ? '' : 'none';

    const t12 = document.getElementById('toggle-12h');
    if (t12) t12.textContent = T('time12', {}, lang);
    const t24 = document.getElementById('toggle-24h');
    if (t24) t24.textContent = T('time24', {}, lang);

    const lblBp = document.getElementById('lbl-setting-bg-preset');
    if (lblBp) lblBp.textContent = trans.labelBgPreset || (lang === 'ar' ? 'الثيمات الملكية الفاخرة (Royal Themes)' : 'Royal Themes (Gradients)');

    // Localize Royal Theme option names & radiogroup label
    const themeListEl = document.getElementById('theme-list');
    if (themeListEl) {
      if (trans.themeListAria) themeListEl.setAttribute('aria-label', trans.themeListAria);
      if (trans.themeNames) {
        themeListEl.querySelectorAll('.theme-option[data-bg]').forEach((btn) => {
          const key = btn.getAttribute('data-bg');
          const nameEl = btn.querySelector('.theme-name');
          if (nameEl && trans.themeNames[key]) {
            nameEl.textContent = trans.themeNames[key];
          }
        });
      }
    }

    // Localize static Settings <select> dropdowns & optgroups
    const translateSelectOptions = (selectId, optionMap) => {
      const sel = document.getElementById(selectId);
      if (!sel || !optionMap) return;
      Array.from(sel.options).forEach((opt) => {
        if (optionMap[opt.value] !== undefined) {
          opt.textContent = optionMap[opt.value];
        }
      });
    };

    const transSelectEl = document.getElementById('setting-language');
    if (transSelectEl) {
      const noTransOpt = transSelectEl.querySelector('option[value="ar"]');
      if (noTransOpt && trans.noTranslationOption) {
        noTransOpt.textContent = trans.noTranslationOption;
      }
      if (Array.isArray(trans.langOptgroups)) {
        const groups = transSelectEl.querySelectorAll('optgroup');
        trans.langOptgroups.forEach((groupLabel, idx) => {
          if (groups[idx]) groups[idx].label = groupLabel;
        });
      }
    }

    translateSelectOptions('setting-audio-repeat', trans.repeatOptions);
    translateSelectOptions('setting-calc-method', trans.calcMethodOptions);
    translateSelectOptions('setting-weather-unit', trans.weatherUnitOptions);
    translateSelectOptions('setting-quick-links-source', trans.quickLinksSourceOptions);
    translateSelectOptions('setting-bg-source', trans.bgSourceOptions);

    // Test Azan Button
    const testAzanBtn = document.getElementById('btn-test-azan');
    if (testAzanBtn && trans.testAzanTitle) testAzanBtn.title = trans.testAzanTitle;
    setBtnText('btn-test-azan', this.getAzanButtonText(this.isAzanPlaying, lang));

    // Synchronize Reciter & Azan dropdown labels and reciter badge with active UI language
    const reciterSelectEl = document.getElementById('setting-reciter');
    if (reciterSelectEl && QuranModule.getReciters) {
      const activeReciter = SettingsModule.getSetting('reciter') || reciterSelectEl.value || 'ar.alafasy';
      const reciters = QuranModule.getReciters();
      const GROUP_TXT = {
        ar: ['الأشهر', 'القرّاء (برواية حفص)', 'قرّاء إضافيون', 'رواية ورش'],
        en: ['Most popular', 'Reciters (Hafs)', 'More reciters', 'Warsh recitation'],
        fr: ['Les plus populaires', 'Récitateurs (Hafs)', 'Autres récitateurs', 'Récitation Warsh'],
        tr: ['En popüler', 'Kariler (Hafs)', 'Diğer kariler', 'Verş okuyuşu'],
        ur: ['مقبول ترین', 'قاری (حفص)', 'مزید قاری', 'روایت ورش'],
        id: ['Terpopuler', 'Qari (Hafs)', 'Qari lainnya', 'Riwayat Warsh'],
        es: ['Más populares', 'Recitadores (Hafs)', 'Más recitadores', 'Recitación Warsh'],
        de: ['Beliebteste', 'Rezitatoren (Hafs)', 'Weitere Rezitatoren', 'Warsh-Rezitation'],
        ru: ['Популярные', 'Чтецы (Хафс)', 'Другие чтецы', 'Чтение Варш'],
        hi: ['लोकप्रिय', 'क़ारी (हफ़्स)', 'अन्य क़ारी', 'वर्श पाठ']
      };
      const gt = GROUP_TXT[lang] || GROUP_TXT.en;
      const POPULAR = ['ar.alafasy', 'ar.abdurrahmaansudais', 'ar.mahermuaiqly', 'ar.saoodshuraym', 'ar.abdulbasitmurattal', 'ar.minshawi', 'ar.husary', 'ar.yasseraddossari', 'ar.saadghamidi', 'ar.hudhaify', 'ar.nasserqatami', 'ar.salahbudair', 'mq.273'];
      const label = (r) => (lang === 'ar' ? r.name : (r.nameEn || r.name));
      const sortFn = (x, y) => label(x).localeCompare(label(y), lang === 'ar' ? 'ar' : 'en');
      const popular = POPULAR.map((id) => reciters.find((r) => r.id === id)).filter(Boolean);
      const rest = reciters.filter((r) => !POPULAR.includes(r.id));
      const groups = [
        [gt[0], popular],
        [gt[1], rest.filter((r) => !r.id.startsWith('mq.') && !r.id.startsWith('sq.') && !r.id.includes('warsh')).sort(sortFn)],
        [gt[2], rest.filter((r) => (r.id.startsWith('mq.') || r.id.startsWith('sq.')) && r.rewaya !== 'warsh').sort(sortFn)],
        [gt[3], rest.filter((r) => r.id.includes('warsh') || r.rewaya === 'warsh').sort(sortFn)]
      ];
      reciterSelectEl.textContent = '';
      groups.forEach(([title, list]) => {
        if (!list.length) return;
        const og = document.createElement('optgroup');
        og.label = title;
        list.forEach((r) => {
          const opt = document.createElement('option');
          opt.value = r.id;
          opt.textContent = label(r);
          og.appendChild(opt);
        });
        reciterSelectEl.appendChild(og);
      });
      reciterSelectEl.value = activeReciter;
      this.syncQuranReciterSelect();
    }

    const azanSelectEl = document.getElementById('setting-azan-voice');
    if (azanSelectEl && Array.isArray(AZAN_VOICES)) {
      const activeVoice = SettingsModule.getSetting('azanVoice') || azanSelectEl.value || 'qatami';
      if (azanSelectEl.options.length !== AZAN_VOICES.length) {
        azanSelectEl.innerHTML = '';
        AZAN_VOICES.forEach((v) => {
          const opt = document.createElement('option');
          opt.value = v.id;
          opt.textContent = azanLabel(v, lang);
          azanSelectEl.appendChild(opt);
        });
      } else {
        AZAN_VOICES.forEach((v, idx) => {
          const opt = azanSelectEl.options[idx];
          if (opt && opt.value === v.id) {
            opt.textContent = azanLabel(v, lang);
          }
        });
      }
      azanSelectEl.value = activeVoice;
    }

    const reciterBadge = document.getElementById('audio-reciter-name');
    if (reciterBadge && QuranModule.getReciterDisplayName) {
      reciterBadge.textContent = QuranModule.getReciterDisplayName(
        SettingsModule.getSetting('reciter') || 'ar.alafasy',
        lang
      );
    }

    // What's New Button in Settings
    setBtnText('btn-whats-new', trans.whatsNewTitle || (lang === 'ar' ? 'ما الجديد في أثر تاب؟ (What\'s New)' : "What's New in Athar TAB"));

    // Tafseer drawer
    this.populateTafseerSources();
    this.applyStaticI18n(lang);

    // Azkar Progress Label
    const azkarProgLabel = document.querySelector('.azkar-progress-text span:first-child');
    if (azkarProgLabel) azkarProgLabel.textContent = T('azkarProgress', {}, lang);

    // Quran Reference Tooltip
    const quranRef = document.getElementById('quran-reference');
    if (quranRef) quranRef.title = T('quranRefTitle', {}, lang);

    const btnSelectSurah = document.getElementById('btn-select-surah');
    if (btnSelectSurah) btnSelectSurah.title = T('quranIndexTitle', {}, lang);

    // Dark/Light Toggle Buttons
    const darkBtn = document.getElementById('toggle-dark-mode');
    if (darkBtn) darkBtn.textContent = trans.darkMode;
    const lightBtn = document.getElementById('toggle-light-mode');
    if (lightBtn) lightBtn.textContent = trans.lightMode;

    // Refresh Background Button in Settings
    setBtnText('btn-refresh-bg-settings', trans.btnRefreshBgSettings);

    // Detect Location Button & Current Location label
    setBtnText('btn-detect-location', trans.btnDetectLocation);
    this.updateLocationDisplay(lang);
    if (typeof this._refreshManualLocation === 'function') this._refreshManualLocation();
    if (typeof this._refreshSettingsToolbar === 'function') this._refreshSettingsToolbar();
    if (typeof this._refreshCustomBg === 'function') this._refreshCustomBg();

    // About Section
    const aboutDesc = document.querySelector('.about-desc');
    if (aboutDesc) aboutDesc.textContent = trans.aboutDesc;
    const aboutVersion = document.querySelector('.about-version');
    if (aboutVersion) {
      const v = this.getAppVersion();
      aboutVersion.textContent = String(trans.aboutVersion || '').replace(/[\d٠-٩]+(?:[.٫][\d٠-٩]+)*\s*$/, '') + (lang === 'ar' ? toArabicNumerals(v) : v);
    }

    // About Section Rate & Feedback
    const lblRate = document.getElementById('lbl-rate-extension');
    if (lblRate) lblRate.textContent = trans.lblRateExtension || 'تقييم الإضافة في متجر كروم';
    const btnRate = document.getElementById('btn-rate-extension');
    if (btnRate) btnRate.title = trans.lblRateExtension || 'تقييم الإضافة في متجر كروم';

    const lblFeedback = document.getElementById('lbl-feedback-extension');
    if (lblFeedback) lblFeedback.textContent = trans.lblFeedbackExtension || 'إرسال ملاحظات وآراء';
    const btnFeedback = document.getElementById('btn-feedback-extension');
    if (btnFeedback) btnFeedback.title = trans.lblFeedbackExtension || 'إرسال ملاحظات وآراء';

    // Modals
    const shareVerseTitle = document.getElementById('share-verse-modal-title');
    if (shareVerseTitle) shareVerseTitle.textContent = trans.shareVerseModalTitle;
    const btnCopyVerseLabel = document.getElementById('btn-copy-verse-action-label');
    if (btnCopyVerseLabel) btnCopyVerseLabel.textContent = trans.btnCopyVerse;
    const btnShareVerseSystemLabel = document.getElementById('btn-share-verse-system-label');
    if (btnShareVerseSystemLabel) btnShareVerseSystemLabel.textContent = trans.btnShareVerseSystem;
    const btnCloseShareVerseFooter = document.getElementById('btn-close-share-verse-footer');
    if (btnCloseShareVerseFooter) btnCloseShareVerseFooter.textContent = trans.btnClose;

    const shareModalTitle = document.querySelector('#share-thawab-modal .custom-modal-title span');
    if (shareModalTitle) shareModalTitle.textContent = trans.shareModalTitle;
    const shareHadith = document.querySelector('.thawab-hadith-box .thawab-hadith-text');
    if (shareHadith) shareHadith.textContent = trans.shareModalHadith;
    const shareIntro = document.querySelector('.share-modal-intro');
    if (shareIntro) shareIntro.textContent = trans.shareModalIntro;
    const shareLabel = document.querySelector('label.share-label[for="share-extension-link"]');
    if (shareLabel) shareLabel.textContent = trans.shareLinkLabel;
    setBtnText('btn-copy-share-link', trans.btnCopyLink);

    const surahPickerTitle = document.querySelector('#surah-picker-modal .custom-modal-title span');
    if (surahPickerTitle) surahPickerTitle.textContent = trans.surahPickerTitle;
    const pickerSearch = document.getElementById('picker-search-input');
    if (pickerSearch) pickerSearch.placeholder = trans.surahPickerSearch;
    setBtnText('btn-play-selected-verse', trans.btnListenDirect);
    setBtnText('btn-apply-surah-picker', trans.btnShowVerse);
    const pickerAutoplayLabel = document.getElementById('picker-autoplay-label');
    if (pickerAutoplayLabel && trans.pickerAutoplay) pickerAutoplayLabel.textContent = trans.pickerAutoplay;

    // Weather popover labels
    const feelsLabel = document.querySelector('.weather-hero-feels-lbl');
    if (feelsLabel) feelsLabel.textContent = trans.weatherFeels || String(trans.weatherTooltipFeels || '').replace(/\s*:\s*$/, '');
    const todayLabel = document.getElementById('weather-today-label');
    if (todayLabel) todayLabel.textContent = trans.weatherToday || 'Today';
    const moreLabel = document.getElementById('weather-more-label');
    if (moreLabel) moreLabel.textContent = trans.weatherMore || 'More details';

    const statHum = document.querySelector('.stat-label-hum');
    if (statHum) statHum.textContent = trans.weatherTooltipHum;
    const statWind = document.querySelector('.stat-label-wind');
    if (statWind) statWind.textContent = trans.weatherTooltipWind;
    const statUv = document.querySelector('.stat-label-uv');
    if (statUv) statUv.textContent = trans.weatherTooltipUv;
    const statVis = document.querySelector('.stat-label-vis');
    if (statVis) statVis.textContent = trans.weatherTooltipVis;
    const statPressure = document.querySelector('.stat-label-pressure');
    if (statPressure) statPressure.textContent = trans.weatherTooltipPressure;
    const statTime = document.querySelector('.stat-label-time');
    if (statTime) statTime.textContent = trans.weatherTooltipPeriod;

    const sourceText = document.querySelector('.weather-source-text');
    if (sourceText) sourceText.textContent = trans.weatherLiveSource;
    const refreshHint = document.querySelector('.weather-refresh-hint');
    if (refreshHint) refreshHint.textContent = trans.weatherAutoRefresh;

    // Refresh dynamic data
    this.updateHijriDate(PrayerModule.getHijriDate(lang));
    this.updatePrayerTimesDisplay();
    this.tickCountdown();
    this.renderWhatsNew(lang);

    // Re-render current verse so that its name, ayah number, revelation place and translation update
    if (this.currentVerse) {
      this.renderVerse(this.currentVerse);
    }

    const uiLangSelect = document.getElementById('setting-ui-lang');
    if (uiLangSelect && uiLangSelect.value !== lang) {
      uiLangSelect.value = lang;
    }
  }

  // ─── WEATHER SYSTEM (WEATHERAPI) ──────────────────────────────────────────

  async initWeather() {
    const showWeather = this.isBarItemOn('footer', 'ftrWeather');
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
    this.weatherData = data;
    const widget = document.getElementById('weather-widget');
    const tempEl = document.getElementById('weather-temp');
    const cityEl = document.getElementById('weather-city');
    const iconEl = document.getElementById('weather-icon');

    const unit = SettingsModule.getSetting('weatherUnit') || 'c';
    const isAr = (SettingsModule.getSetting('uiLanguage') || 'ar') === 'ar';
    const tempVal = unit === 'f'
      ? (data.tempF !== undefined && data.tempF !== null ? data.tempF : '--')
      : (data.tempC !== undefined && data.tempC !== null ? data.tempC : '--');
    const feelsVal = unit === 'f'
      ? (data.feelsLikeF !== undefined && data.feelsLikeF !== null ? data.feelsLikeF : tempVal)
      : (data.feelsLikeC !== undefined && data.feelsLikeC !== null ? data.feelsLikeC : tempVal);
    const tempSymbol = unit === 'f' ? '°F' : '°C';

    if (tempEl) tempEl.textContent = `${tempVal}${tempSymbol}`;
    if (cityEl) cityEl.textContent = [data.cityName, data.conditionText].filter(Boolean).join(' • ');

    if (iconEl) {
      // Open-Meteo sends no icon URL, so draw our own SVG; an <img> needs xmlns and a concrete colour.
      iconEl.src = /^(https:|\/\/)/i.test(data.conditionIcon || '')
        ? data.conditionIcon
        : 'data:image/svg+xml,' + encodeURIComponent(WeatherModule.iconSvg(data.conditionCode, data.isDay)
          .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" ')
          .replaceAll('currentColor', getComputedStyle(iconEl).color));
      iconEl.style.display = 'block';
    }

    // Detailed Popover Stats & Hero Card
    const popCity = document.getElementById('weather-popover-city');
    const popHeroIcon = document.getElementById('weather-popover-hero-icon');
    const popHeroTemp = document.getElementById('weather-popover-temp');
    const popCond = document.getElementById('weather-popover-cond');
    const popFeels = document.getElementById('weather-popover-feels');
    const popHum = document.getElementById('weather-popover-humidity');
    const popWind = document.getElementById('weather-popover-wind');
    const popUv = document.getElementById('weather-popover-uv');
    const popVis = document.getElementById('weather-popover-vis');
    const popPressure = document.getElementById('weather-popover-pressure');
    const popTime = document.getElementById('weather-popover-time');

    if (popCity) {
      popCity.textContent = data.cityName || T('weatherCurrent');
    }
    if (popHeroIcon) popHeroIcon.innerHTML = WeatherModule.iconSvg(data.conditionCode, data.isDay);
    if (popHeroTemp) popHeroTemp.textContent = `${tempVal}°`;

    // Condition-aware gradient card
    const popover = document.getElementById('weather-popover');
    if (popover) {
      popover.classList.remove('wx-day', 'wx-night', 'wx-rain', 'wx-clear', 'wx-storm');
      popover.classList.add(WeatherModule.themeClass(data.conditionCode, data.isDay));
    }

    const credit = document.getElementById('weather-credit');
    if (credit) credit.hidden = data.source !== 'open-meteo';

    // City date/time and today's range
    const uiLang = SettingsModule.getSetting('uiLanguage') || 'ar';
    const timeFmt = SettingsModule.getSetting('timeFormat') || '12';
    const wxLocale = uiLang === 'ar' ? 'ar-SA-u-ca-gregory-nu-latn' : intlLocale(uiLang);
    const parseLocal = (s) => {
      const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(s || '');
      return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) : null;
    };
    const popDate = document.getElementById('weather-popover-date');
    const nowLocal = parseLocal(data.localtime);
    if (popDate) {
      if (nowLocal) {
        const d = nowLocal.toLocaleDateString(wxLocale, { weekday: 'short', day: 'numeric', month: 'long' });
        const tm = nowLocal.toLocaleTimeString(wxLocale, { hour: 'numeric', minute: '2-digit', hour12: timeFmt === '12' });
        popDate.textContent = `${d} ${tm}`;
      } else {
        popDate.textContent = '';
      }
    }
    const popRange = document.getElementById('weather-popover-range');
    if (popRange) {
      const hi = unit === 'f' ? data.maxF : data.maxC;
      const lo = unit === 'f' ? data.minF : data.minC;
      popRange.textContent = (hi !== undefined && lo !== undefined) ? `${hi}°/${lo}°` : '';
    }

    // Today forecast strip
    const fcEl = document.getElementById('weather-forecast');
    if (fcEl) {
      fcEl.textContent = '';
      (data.forecast || []).forEach((slot) => {
        const when = parseLocal(slot.time);
        const item = document.createElement('div');
        item.className = 'wx-slot';
        item.setAttribute('role', 'listitem');
        const tEl = document.createElement('span');
        tEl.className = 'wx-slot-time';
        tEl.textContent = when ? when.toLocaleTimeString(wxLocale, { hour: 'numeric', minute: '2-digit', hour12: timeFmt === '12' }) : '';
        const iEl = document.createElement('span');
        iEl.className = 'wx-slot-icon';
        iEl.innerHTML = WeatherModule.iconSvg(slot.code, slot.isDay);
        const vEl = document.createElement('span');
        vEl.className = 'wx-slot-temp';
        vEl.textContent = `${unit === 'f' ? slot.tempF : slot.tempC}°`;
        item.append(tEl, iEl, vEl);
        fcEl.appendChild(item);
      });
      fcEl.closest('.wx-card')?.classList.toggle('wx-no-forecast', !(data.forecast || []).length);
    }
    if (popCond) popCond.textContent = data.conditionText || T('weatherClear');
    if (popFeels) popFeels.textContent = `${feelsVal}°`;
    if (popHum) popHum.textContent = `${data.humidity !== undefined && data.humidity !== null ? data.humidity : '--'}%`;
    if (popWind) {
      popWind.textContent = data.windKph !== undefined && data.windKph !== null
        ? `${data.windKph} ${T('weatherWindUnit')}`
        : '--';
    }

    if (popUv) {
      const uv = Number(data.uv) || 0;
      let uvLabel = `${uv}`;
      uvLabel += ` (${T(uv <= 2 ? 'uvLow' : uv <= 5 ? 'uvMod' : uv <= 7 ? 'uvHigh' : 'uvVeryHigh')})`;
      popUv.textContent = uvLabel;
    }

    if (popVis) {
      popVis.textContent = data.visibilityKm !== undefined && data.visibilityKm !== null
        ? `${data.visibilityKm} ${T('weatherKm')}`
        : '--';
    }
    if (popPressure) {
      popPressure.textContent = data.pressureMb !== undefined && data.pressureMb !== null
        ? `${data.pressureMb} hPa`
        : '--';
    }
    if (popTime) {
      popTime.textContent = data.isDay
        ? T('weatherDay')
        : T('weatherNight');
    }

    if (widget && this.isBarItemOn('footer', 'ftrWeather')) {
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
          T('weatherLabel', { name: data.cityName, c: `${data.tempC}°C - ${data.conditionText}` }),
          'success'
        );
      }
    } catch (err) {
      showToast(T('toastWeatherFail'), 'error');
    } finally {
      document.getElementById('weather-icon')?.classList.remove('weather-spinning');
    }
  }

  openShareThawabModal() {
    const modal = document.getElementById('share-thawab-modal');
    if (!modal) return;

    const shareUrl = SUPPORT_CONFIG.shareUrl || 'https://chromewebstore.google.com/detail/odjmepdgmofkhlehcmempjaiipoaknkh?utm_source=item-share-cb';
    const linkInput = document.getElementById('share-extension-link');
    if (linkInput) linkInput.value = shareUrl;

    const shareMsg = `${T('shareMsg')}\n${shareUrl}`;
    const enc = encodeURIComponent(shareMsg);

    const waBtn = document.getElementById('share-thawab-wa');
    if (waBtn) waBtn.href = `https://api.whatsapp.com/send?text=${enc}`;

    const tgBtn = document.getElementById('share-thawab-tg');
    if (tgBtn) tgBtn.href = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(T('shareMsg'))}`;

    const xBtn = document.getElementById('share-thawab-x');
    if (xBtn) xBtn.href = `https://twitter.com/intent/tweet?text=${enc}`;

    modal.style.display = 'flex';
  }

  closeShareThawabModal() {
    const modal = document.getElementById('share-thawab-modal');
    if (modal) modal.style.display = 'none';
  }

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
          showToast(T('toastLinkNotSet'), 'info');
        });
      }
    };

    bindLink('link-contributor', SUPPORT_CONFIG.linkedin);
    this.refreshContributorText();
    bindLink('link-paypal', SUPPORT_CONFIG.paypal);
    bindLink('link-github', SUPPORT_CONFIG.github);

    const fbEl = document.getElementById('link-feedback');
    if (fbEl && SUPPORT_CONFIG.email) {
      fbEl.href = `mailto:${SUPPORT_CONFIG.email}?subject=Athar%20Tab%20-%20Feedback%20%26%20Suggestions`;
    }

    const ghEl = document.getElementById('link-github');
    if (ghEl && SUPPORT_CONFIG.github) {
      ghEl.href = SUPPORT_CONFIG.github;
      ghEl.hidden = false;
    }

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
          ? `${T('shareMsg')}\n${SUPPORT_CONFIG.shareUrl}`
          : T('shareMsg');
        this.copyTextToClipboard(text).then((ok) => {
          if (ok) showToast(T('toastShareMsgCopied'), 'success');
          else showToast(T('toastCopyFail'), 'error');
        });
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


  async setQuickLinksMode(mode) {
    await SettingsModule.setSetting('quickLinksSource', mode);
    const sel = document.getElementById('setting-quick-links-source');
    if (sel && sel.value !== mode) sel.value = mode;
    await this.loadQuickLinks();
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
        showToast(T('toastNeedDua'), 'error');
        return;
      }

      await AzkarModule.addCustomZikr(text, count);
      if (textInput) textInput.value = '';
      closeCustomModal();
      await this.renderCustomAzkar();
      showToast(T('toastDuaAdded'), 'success');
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
        showToast(T('toastNeedUrl'), 'error');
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
    document.getElementById('btn-welcome-guide')?.addEventListener('click', () => {
      this.closeAllPanels();
      showWelcomeGuide({
        lang: SettingsModule.getSetting('uiLanguage') || 'ar',
        onOpenSettings: () => this.openPanel('settings-panel'), onCloseSettings: () => this.closeAllPanels()
      });
    });
    document.getElementById('btn-whats-new-float')?.addEventListener('click', openWhatsNew);
    openWhatsNewBrand?.addEventListener('click', openWhatsNew);
    closeWhatsNewBtn?.addEventListener('click', closeWhatsNew);
    whatsNewModal?.addEventListener('click', (e) => {
      if (e.target === whatsNewModal) closeWhatsNew();
    });

    // Share Verse Modal open/close & actions
    const shareVerseModal = document.getElementById('share-verse-modal');
    const closeShareVerseBtn = document.getElementById('btn-close-share-verse');
    const closeShareVerseFooterBtn = document.getElementById('btn-close-share-verse-footer');
    const copyVerseActionBtn = document.getElementById('btn-copy-verse-action');
    const systemShareBtn = document.getElementById('btn-share-verse-system');

    const closeShareVerse = () => {
      if (shareVerseModal) shareVerseModal.style.display = 'none';
    };

    closeShareVerseBtn?.addEventListener('click', closeShareVerse);
    closeShareVerseFooterBtn?.addEventListener('click', closeShareVerse);
    shareVerseModal?.addEventListener('click', (e) => {
      if (e.target === shareVerseModal) closeShareVerse();
    });

    copyVerseActionBtn?.addEventListener('click', async () => {
      const text = this.getFormattedVerseShareText();
      const success = await this.copyTextToClipboard(text);
      if (success) {
        copyVerseActionBtn.classList.add('copied');
        const label = document.getElementById('btn-copy-verse-action-label');
        const orig = label ? label.textContent : '';
        if (label) label.textContent = T('copiedOkLabel');
        showToast(T('toastCopiedOk'), 'success');
        setTimeout(() => {
          copyVerseActionBtn.classList.remove('copied');
          if (label) label.textContent = orig;
        }, 2000);
      } else {
        showToast(T('toastCopyFail'), 'error');
      }
    });

    systemShareBtn?.addEventListener('click', async () => {
      const text = this.getFormattedVerseShareText();
      const surahName = this.currentVerse?.surah?.name || '';
      if (navigator.share) {
        try {
          await navigator.share({
            title: (() => {
              const lang = SettingsModule.getSetting('uiLanguage') || 'ar';
              if (lang === 'ar') return surahName ? `سورة ${surahName} - أثر تاب` : 'أثر تاب - القرآن الكريم';
              const name = surahLabel(this.currentVerse?.surah?.number, lang);
              return name ? `${T('surahWord', { name }, lang)} - Athar TAB` : 'Athar TAB';
            })(),
            text
          });
          showToast(T('toastShared'), 'success');
        } catch (err) {
          if (err.name !== 'AbortError') {
            console.warn('navigator.share failed:', err);
          }
        }
      }
    });


    // Share Thawab Modal open/close & copy link
    const shareThawabModal = document.getElementById('share-thawab-modal');
    const closeShareThawabBtn = document.getElementById('btn-close-share-thawab');
    const closeShareThawabFooterBtn = document.getElementById('btn-close-share-thawab-footer');
    const copyShareLinkBtn = document.getElementById('btn-copy-share-link');

    const closeShareThawab = () => {
      if (shareThawabModal) shareThawabModal.style.display = 'none';
    };

    closeShareThawabBtn?.addEventListener('click', closeShareThawab);
    closeShareThawabFooterBtn?.addEventListener('click', closeShareThawab);
    shareThawabModal?.addEventListener('click', (e) => {
      if (e.target === shareThawabModal) closeShareThawab();
    });

    copyShareLinkBtn?.addEventListener('click', async () => {
      const linkInput = document.getElementById('share-extension-link');
      const shareUrl = linkInput ? linkInput.value : (SUPPORT_CONFIG.shareUrl || 'https://chromewebstore.google.com/detail/odjmepdgmofkhlehcmempjaiipoaknkh?utm_source=item-share-cb');
      const text = `${T('shareMsg')}\n${shareUrl}`;
      const success = await this.copyTextToClipboard(text);
      if (success) {
        copyShareLinkBtn.classList.add('copied');
        const origSpan = copyShareLinkBtn.querySelector('span');
        const orig = origSpan ? origSpan.textContent : '';
        if (origSpan) origSpan.textContent = T('copiedShort');
        showToast(T('toastShareMsgCopied'), 'success');
        setTimeout(() => {
          copyShareLinkBtn.classList.remove('copied');
          if (origSpan) origSpan.textContent = orig;
        }, 2000);
      } else {
        showToast(T('toastCopyFailShort'), 'error');
      }
    });
  }

  /** Version straight from the manifest so UI text can never go stale. */
  getAppVersion() {
    try { return chrome.runtime.getManifest().version; } catch (_) { return '1.1.51'; }
  }

  /** Red dot on the What's New button when an update exists. */
  async refreshUpdateDot() {
    const st = await getUpdateStatus();
    ['btn-whats-new-top', 'btn-whats-new-float'].forEach((id) => document.getElementById(id)?.classList.toggle('has-update', st.state === 'available'));
    return st;
  }

  /** Footer of the What's New dialog: Update button, or "You're up to date". */
  async renderWhatsNewUpdateState(lang) {
    const L = {
      ar: ['أنت على أحدث إصدار', 'تحديث', 'جارٍ التحقق من التحديثات…', 'إصدار جديد'],
      en: ["You're up to date", 'Update', 'Checking for updates…', 'New version'],
      fr: ['Vous êtes à jour', 'Mettre à jour', 'Recherche de mises à jour…', 'Nouvelle version'],
      tr: ['Güncelsiniz', 'Güncelle', 'Güncellemeler denetleniyor…', 'Yeni sürüm'],
      ur: ['آپ تازہ ترین ورژن پر ہیں', 'اپ ڈیٹ', 'اپ ڈیٹ چیک ہو رہی ہے…', 'نیا ورژن'],
      id: ['Anda sudah terbaru', 'Perbarui', 'Memeriksa pembaruan…', 'Versi baru'],
      es: ['Estás al día', 'Actualizar', 'Buscando actualizaciones…', 'Nueva versión'],
      de: ['Sie sind auf dem neuesten Stand', 'Aktualisieren', 'Suche nach Updates…', 'Neue Version'],
      ru: ['У вас последняя версия', 'Обновить', 'Проверка обновлений…', 'Новая версия'],
      hi: ['आप नवीनतम संस्करण पर हैं', 'अपडेट करें', 'अपडेट जाँचे जा रहे हैं…', 'नया संस्करण']
    };
    const [upToDate, updateTxt, checking, newVer] = L[lang] || L.en;
    const footer = document.getElementById('wn-footer');
    if (!footer) return;
    const token = (this._wnToken = (this._wnToken || 0) + 1);
    footer.replaceChildren();
    const status = document.createElement('span');
    status.className = 'wn-status';
    status.textContent = checking;
    footer.appendChild(status);

    const st = await this.refreshUpdateDot();
    if (token !== this._wnToken) return; // dialog re-rendered meanwhile
    footer.replaceChildren();
    if (st.state === 'available') {
      const info = document.createElement('span');
      info.className = 'wn-status wn-status-new';
      info.textContent = `${newVer}: v${st.version}`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'wn-ok';
      btn.id = 'btn-wn-ok';
      btn.textContent = updateTxt;
      btn.addEventListener('click', () => applyUpdate(st));
      footer.append(info, btn);
    } else if (st.state === 'uptodate') {
      const ok = document.createElement('span');
      ok.className = 'wn-status wn-status-ok';
      ok.textContent = `✓ ${upToDate} (v${st.version})`;
      footer.appendChild(ok);
    }
  }

  renderWhatsNew(lang = (SettingsModule.getSetting('uiLanguage') || 'ar')) {
    const titleEl = document.getElementById('whats-new-modal-title');
    const bodyEl = document.getElementById('whats-new-body');
    if (!bodyEl) return;

    const isEn = lang !== 'ar';
    const appVer = this.getAppVersion();
    if (titleEl) titleEl.textContent = T('whatsNewTitle', {}, lang);
    const verEl = document.getElementById('wn-version');
    if (verEl) verEl.textContent = 'v' + appVer;
    const subEl = document.getElementById('wn-sub');
    if (subEl) subEl.textContent = T('wnSub', {}, lang);
    this.renderWhatsNewUpdateState(lang);

    const olderItems = isEn ? [
      {
        icon: '📖',
        title: 'Word-by-word recitation highlight',
        desc: 'While a verse is recited, the current word glows in gold and words already recited keep a soft tint, so you can follow along. It stays in sync through pause, seek and repeat.'
      },
      {
        icon: '🎙️',
        title: '88 reciters, including Haitham Al-Dokhain',
        desc: '41 new reciters (streamed per surah) join the original 47. Pick any of them in Settings and the verses advance automatically with the recitation.'
      },
      {
        icon: '🌍',
        title: '9 interface languages',
        desc: 'Arabic, English, French, Turkish, plus new Urdu, Indonesian, Spanish, German and Russian, each with its matching Quran translation.'
      },
      {
        icon: '🌤️',
        title: 'Redesigned weather card',
        desc: 'A clear gradient card with city, local time, high/low, feels-like and a four-slot forecast for the day, with crisp icons that follow the weather.'
      },
      {
        icon: '🔔',
        title: 'Reliable Azan notification',
        desc: 'Every prayer shows one notification with a Stop Azan button, in your language. Duplicate and stale notifications after updates are gone.'
      },
      {
        icon: '🖼️',
        title: 'Nature & Islamic backgrounds by default',
        desc: 'New installs start with a mix of nature and Islamic landmark photos. Change it any time from Settings.'
      },
      {
        icon: '🔊',
        title: '46 azan voices',
        desc: 'Ten new voices were added; preview any of them from Settings.'
      },
      {
        icon: '☕',
        title: 'Share Thawab & Support',
        desc: 'Share the extension link on WhatsApp, Telegram or X, or contact the developer via LinkedIn, GitHub and email.'
      },
      {
        icon: '🛠️',
        title: 'Fixes & polish',
        desc: 'Smooth earlier-updates navigation, play button reliability, live verse sync, and crisp extension icons.'
      }
    ] : [
      {
        icon: '📖',
        title: 'تظليل الكلمة أثناء التلاوة',
        desc: 'أثناء تلاوة الآية تتوهّج الكلمة الحالية بالذهبي وتحتفظ الكلمات التي تمّت تلاوتها بلون خفيف لتتابع بسهولة، مع بقاء التزامن عند الإيقاف والتقديم والتكرار.'
      },
      {
        icon: '🎙️',
        title: '٨٨ قارئاً منهم هيثم الدخين',
        desc: 'انضم ٤١ قارئاً جديداً (بنظام التلاوة الكاملة للسورة) إلى القرّاء الـ ٤٧ الأصليين. اخترهم من الإعدادات وتتنقّل الآيات تلقائياً مع التلاوة.'
      },
      {
        icon: '🌍',
        title: '٩ لغات للواجهة',
        desc: 'العربية والإنجليزية والفرنسية والتركية، وانضمت الأردية والإندونيسية والإسبانية والألمانية والروسية، مع ترجمة معاني القرآن المناسبة لكل لغة.'
      },
      {
        icon: '🌤️',
        title: 'بطاقة طقس بتصميم جديد',
        desc: 'بطاقة متدرجة اللون تعرض المدينة والوقت المحلي والعظمى/الصغرى والمحسوسة وتوقعات اليوم في أربع فترات، بأيقونات واضحة تتغير مع حالة الطقس.'
      },
      {
        icon: '🔔',
        title: 'إشعار أذان موثوق',
        desc: 'إشعار واحد لكل صلاة مع زر إيقاف الأذان وبلغتك. اختفت الإشعارات المكررة والقديمة التي كانت تظهر بعد التحديث.'
      },
      {
        icon: '🖼️',
        title: 'خلفيات الطبيعة والمعالم الإسلامية افتراضياً',
        desc: 'تبدأ التثبيتات الجديدة بمزيج من صور الطبيعة والمعالم الإسلامية، ويمكنك تغييرها في أي وقت من الإعدادات.'
      },
      {
        icon: '🔊',
        title: '٤٦ صوت أذان',
        desc: 'أُضيفت عشرة أصوات جديدة، ويمكنك سماع أي منها من الإعدادات.'
      },
      {
        icon: '☕',
        title: 'مشاركة الثواب ودعم المطوّر',
        desc: 'شارك رابط الإضافة عبر واتساب أو تيليجرام أو إكس، أو تواصل مع المطوّر عبر LinkedIn وGitHub والبريد.'
      },
      {
        icon: '🛠️',
        title: 'إصلاحات وتحسينات',
        desc: 'تنقل سلس ومفتوح للتحديثات السابقة، وثبات تشغيل التلاوة بدون تأخير، ومزامنة فورية للآية، وأيقونات أوضح للإضافة.'
      }
    ];

    const pick = (n) => ({ icon: n.i, title: T('wn' + n.n + 'Title', {}, lang), desc: T('wn' + n.n + 'Desc', {}, lang) });
    const oldNew = [{ n: 13, i: '⭐' }, { n: 12, i: '🕌' }, { n: 9, i: '❤️' }, { n: 10, i: '🎨' }, { n: 5, i: '✨' }, { n: 6, i: '📖' }, { n: 7, i: '📡' }, { n: 8, i: '🔔' }].map(pick);
    // Previous release notes: localized highlights for every language, plus the full legacy list in Arabic / English
    const prevItems = [{ n: 11, i: '☕' }, { n: 4, i: '⏰' }, { n: 1, i: '📚' }, { n: 2, i: '🌍' }, { n: 3, i: '🔒' }].map(pick);
    // Current release entry for the languages other than Arabic and English
    const CURRENT_LOCAL = {
      fr: [
        ['Réglages des barres supérieure et inférieure plus clairs', 'Les interrupteurs de chaque bouton sont désormais regroupés dans une liste nette, et la ligne latérale qui masquait leurs libellés a disparu.'],
        ['Une visite guidée sur les vrais boutons', 'Au premier lancement, l’extension met en évidence les boutons et réglages réels et les explique étape par étape.'],
        ['Des tailles de texte nommées', 'Réglez séparément la taille du texte de l’interface et celle du verset : très petit, petit, moyen, grand ou très grand, avec réinitialisation.'],
        ['Une seule langue partout', 'Changer de langue met à jour les réglages, les fenêtres, les noms des sourates et les voix de l’adhan. Le Coran et les adhkar restent en arabe.'],
        ['Tafsir en anglais', 'L’interface en anglais affiche désormais le tafsir du verset (Al-Mukhtasar) en anglais.'],
      ],
      tr: [
        ['Daha net üst ve alt çubuk ayarları', 'Her düğmenin anahtarı artık düzenli, gruplu bir listede; etiketlerin üzerini kapatan yan çizgi de kaldırıldı.'],
        ['Gerçek düğmeler üzerinde rehberli tur', 'İlk açılışta eklenti gerçek düğmeleri ve ayarları vurgulayıp adım adım anlatır.'],
        ['Adlandırılmış yazı boyutları', 'Arayüz ve ayet yazı boyutunu ayrı ayrı seçin: çok küçük, küçük, orta, büyük veya çok büyük; sıfırlama düğmesiyle.'],
        ['Her yerde tek dil', 'Dil değiştirince ayarlar, pencereler, sure adları ve ezan sesleri de o dile geçer. Kur’an ve zikirler Arapça kalır.'],
        ['İngilizce tefsir', 'İngilizce arayüzde ayetin tefsiri artık Al-Mukhtasar’dan İngilizce gösterilir.'],
      ],
      ur: [
        ['اوپری اور نچلی پٹی کی ترتیبات زیادہ واضح', 'ہر بٹن کے سوئچ اب ایک صاف ستھری فہرست میں ہیں، اور ان کے نام ڈھانپنے والی کنارے کی لکیر ہٹا دی گئی ہے۔'],
        ['اصل بٹنوں پر رہنمائی کا دورہ', 'پہلی بار کھولنے پر ایکسٹینشن اصل بٹنوں اور ترتیبات کو نمایاں کر کے مرحلہ وار سمجھاتی ہے۔'],
        ['واضح ناموں والے فونٹ سائز', 'انٹرفیس اور آیت کے فونٹ کا سائز الگ الگ چنیں: بہت چھوٹا، چھوٹا، درمیانہ، بڑا یا بہت بڑا، ری سیٹ بٹن کے ساتھ۔'],
        ['ہر جگہ ایک ہی زبان', 'زبان بدلنے پر ترتیبات، ونڈوز، سورتوں کے نام اور اذان کی آوازوں کے نام بھی بدل جاتے ہیں۔ قرآن اور اذکار عربی ہی میں رہتے ہیں۔'],
        ['انگریزی تفسیر', 'انگریزی انٹرفیس میں اب آیت کی تفسیر المختصر سے انگریزی میں دکھائی جاتی ہے۔'],
      ],
      id: [
        ['Pengaturan bilah atas dan bawah lebih jelas', 'Sakelar tiap tombol kini berada dalam daftar berkelompok yang rapi, dan garis samping yang menutupi labelnya sudah dihapus.'],
        ['Tur terpandu pada tombol asli', 'Saat pertama dijalankan, ekstensi menyorot tombol dan pengaturan yang sebenarnya lalu menjelaskannya langkah demi langkah.'],
        ['Ukuran teks dengan nama yang jelas', 'Pilih ukuran teks antarmuka dan ayat secara terpisah: sangat kecil, kecil, sedang, besar, atau sangat besar, dengan tombol atur ulang.'],
        ['Satu bahasa di mana saja', 'Mengganti bahasa kini juga mengubah pengaturan, jendela, nama surah, dan nama suara azan. Al-Qur’an dan zikir tetap dalam bahasa Arab.'],
        ['Tafsir dalam bahasa Inggris', 'Antarmuka bahasa Inggris kini menampilkan tafsir ayat dari Al-Mukhtasar dalam bahasa Inggris.'],
      ],
      es: [
        ['Ajustes de las barras superior e inferior más claros', 'Los interruptores de cada botón están ahora en una lista agrupada y ordenada, y se quitó la línea lateral que tapaba sus nombres.'],
        ['Visita guiada sobre los botones reales', 'En el primer inicio, la extensión resalta los botones y ajustes reales y los explica paso a paso.'],
        ['Tamaños de texto con nombre', 'Elige por separado el tamaño del texto de la interfaz y el del versículo: muy pequeño, pequeño, mediano, grande o muy grande, con botón de restablecer.'],
        ['Un solo idioma en todo', 'Al cambiar de idioma también cambian los ajustes, las ventanas, los nombres de las suras y las voces del adhan. El Corán y los adhkar siguen en árabe.'],
        ['Tafsir en inglés', 'La interfaz en inglés muestra ahora el tafsir del versículo (Al-Mukhtasar) en inglés.'],
      ],
      de: [
        ['Übersichtlichere Einstellungen für obere und untere Leiste', 'Die Schalter der einzelnen Schaltflächen stehen jetzt in einer ordentlich gruppierten Liste, und die Seitenlinie über den Beschriftungen ist weg.'],
        ['Geführte Tour an den echten Schaltflächen', 'Beim ersten Start hebt die Erweiterung die echten Schaltflächen und Einstellungen hervor und erklärt sie Schritt für Schritt.'],
        ['Schriftgrößen mit klaren Namen', 'Wähle Oberflächen- und Versschrift getrennt: sehr klein, klein, mittel, groß oder sehr groß, mit Zurücksetzen.'],
        ['Überall eine Sprache', 'Beim Sprachwechsel folgen Einstellungen, Fenster, Surennamen und die Namen der Gebetsrufstimmen. Koran und Adhkar bleiben arabisch.'],
        ['Tafsir auf Englisch', 'Die englische Oberfläche zeigt die Vers-Erklärung aus Al-Mukhtasar jetzt auf Englisch.'],
      ],
      ru: [
        ['Настройки верхней и нижней панели стали понятнее', 'Переключатели кнопок теперь собраны в аккуратный список, а боковая линия, закрывавшая подписи, убрана.'],
        ['Обучающий тур по настоящим кнопкам', 'При первом запуске расширение подсвечивает настоящие кнопки и настройки и объясняет их шаг за шагом.'],
        ['Размеры шрифта с понятными названиями', 'Отдельно выбирайте размер шрифта интерфейса и аята: очень мелкий, мелкий, средний, крупный или очень крупный, с кнопкой сброса.'],
        ['Один язык везде', 'При смене языка меняются настройки, окна, названия сур и голосов азана. Коран и азкары остаются на арабском.'],
        ['Тафсир на английском', 'В английском интерфейсе тафсир аята из «Аль-Мухтасар» теперь показывается на английском.'],
      ],
      hi: [
        ['ऊपरी और निचली पट्टी की सेटिंग्स अब अधिक स्पष्ट', 'हर बटन के स्विच अब एक साफ़ समूहबद्ध सूची में हैं, और उनके नाम ढकने वाली किनारे की रेखा हटा दी गई है।'],
        ['असली बटनों पर मार्गदर्शित टूर', 'पहली बार खोलने पर एक्सटेंशन असली बटनों और सेटिंग्स को उभारकर चरण-दर-चरण समझाता है।'],
        ['साफ़ नामों वाले फ़ॉन्ट आकार', 'इंटरफ़ेस और आयत का फ़ॉन्ट आकार अलग-अलग चुनें: बहुत छोटा, छोटा, मध्यम, बड़ा या बहुत बड़ा, रीसेट बटन के साथ।'],
        ['हर जगह एक ही भाषा', 'भाषा बदलने पर सेटिंग्स, विंडो, सूरह के नाम और अज़ान की आवाज़ों के नाम भी बदलते हैं। क़ुरआन और अज़कार अरबी में ही रहते हैं।'],
        ['अंग्रेज़ी तफ़सीर', 'अंग्रेज़ी इंटरफ़ेस में आयत की तफ़सीर अब अल-मुख़्तसर से अंग्रेज़ी में दिखती है।'],
      ],
    };
    const LOCAL_ICONS = ['🎛️', '🧭', '👁', '🌐', '📖'];
    const latestItems = CURRENT_LOCAL[lang]
      ? CURRENT_LOCAL[lang].map(([title, desc], i) => ({ icon: LOCAL_ICONS[i], title, desc }))
      : (lang === 'ar') ? [
      { icon: '🎛️', title: 'إعدادات الشريط العلوي والسفلي أوضح', desc: 'مفاتيح أزرار الشريط العلوي والسفلي صارت في قائمة مجمّعة أنيقة، وأُزيل الخط الجانبي الذي كان يغطي أسماءها.' },
      { icon: '🧭', title: 'جولة إرشادية على الأزرار الحقيقية', desc: 'عند أول تشغيل تضيء الإضافة على الأزرار والإعدادات نفسها وتشرحها خطوة بخطوة، مع فتح الإعدادات عند الحاجة.' },
      { icon: '👁', title: 'حجم الخط بأسماء واضحة', desc: 'اختر حجم خط الواجهة وحجم خط الآية كلاً على حدة: صغير جداً، صغير، متوسط، كبير، كبير جداً، مع زر للعودة إلى الافتراضي.' },
      { icon: '🌐', title: 'لغة واحدة في كل مكان', desc: 'عند تغيير اللغة تتبعها الإعدادات والنوافذ وأسماء السور وأصوات الأذان، ويبقى نص القرآن والأذكار بالعربية.' },
      { icon: '📖', title: 'تفسير بالإنجليزية', desc: 'في الواجهة الإنجليزية يظهر تفسير الآية من «المختصر في التفسير» بالإنجليزية.' },
      { icon: '✨', title: 'أيقونات مصوّرة بنمط موحّد', desc: 'أيقونات «ما الجديد» ونوافذ التأكيد وشريط الأذان صارت رسومات احترافية بنمط واحد متناسق بدل الرموز التعبيرية.' },
      { icon: '🎛️', title: 'زر التأكيد واضح في الوضع الفاتح', desc: 'أُصلح زر التأكيد الرئيسي في النوافذ ليظهر بلون واضح ونص مقروء في الوضع الفاتح.' },
      { icon: '🔕', title: 'زر إيقاف الأذان بأيقونة', desc: 'زر «إيقاف» في نافذة الإضافة أثناء الأذان صار بأيقونة واضحة وحجم أنسب للضغط.' },
      { icon: '⚙️', title: 'إعدادات بتصميم احترافي جديد', desc: 'أُعيد تصميم لوحة الإعدادات: أقسام أوضح، مفاتيح وأشرطة تمرير حديثة، وتباين أفضل في الوضعين الفاتح والداكن.' },
      { icon: '🪟', title: 'نوافذ تأكيد أوضح وأسهل', desc: 'نوافذ التأكيد والحوار أصبحت مصوّرة بأيقونات، بأزرار أكبر، ودعم كامل للوحة المفاتيح وقارئ الشاشة.' },
      { icon: '🔁', title: 'إصلاح تكرار مقطع A-B', desc: 'المقطع يعود الآن إلى A بدقة عند الوصول إلى B دون تجاوزه إلى الآية التالية.' },
      { icon: '🔕', title: 'إغلاق إشعار الأذان يوقف الأذان', desc: 'أُصلح خطأ كان يُبقي الأذان يعمل بعد إغلاق إشعاره بزر X؛ الآن أي إغلاق للإشعار يوقف الأذان فوراً.' },
      { icon: '📢', title: 'الأذان يظهر في نافذة الإضافة', desc: 'أثناء رفع الأذان تعرض نافذة أيقونة الإضافة شريطاً «الأذان يُرفع الآن» مع زر «إيقاف» لإيقافه بضغطة.' },
      { icon: '🔁', title: 'ظهور زرّي التكرار وA-B وتحديد أي عدد', desc: 'عاد زرّا «تكرار الآية» و«A-B» إلى بطاقة الآية بجوار زر الاستماع ثم التفسير. والآن يمكنك اختيار أي عدد تكرار من ١ إلى ٩٩٩ (أو بلا نهاية) للآية ولمقطع A-B، مع ألوان واضحة في الوضعين الليلي والنهاري.' },
      { icon: '💬', title: 'إشعارات أوضح', desc: 'تظهر الإشعارات الآن أعلى الصفحة، واحداً في كل مرة، ويحلّ الجديد محلّ القديم بدل التكدّس أو عدّاد التكرار.' },
      { icon: '🇮🇳', title: 'اللغة الهندية', desc: 'أُضيفت واجهة بالهندية (हिन्दी) مع ترجمة معاني القرآن، وتنبيهات الصلاة والأذكار بها. (الأردية متوفرة سابقاً.)' },
      { icon: '🧭', title: 'إعدادات الواجهة بترتيب أوضح', desc: '«تخصيص الواجهة والعرض» صار مقسّماً إلى بطاقات: الوقت والأرقام، شريط الصلاة، الآيات والخطوط، الشريط العلوي، الشريط السفلي، الروابط السريعة، والطقس.' },
      { icon: '🎛️', title: 'فعّل أي زر دون إظهار الشريط كاملاً', desc: 'لكل زر في الشريط العلوي والسفلي (التاريخ، المظهر، تغيير الخلفية، القلب، ما الجديد، الدعم، المشاركة، الأذكار، الطقس) مفتاح مستقل. وعند إخفاء الشريطين يبقى زر القلب وزر «ما الجديد» عائمين. وزال خطأ ظهور الطقس مفعّلاً في الإعدادات وهو مخفي.' },
      { icon: '🔴', title: 'تحديث الإضافة من «ما الجديد»', desc: 'نافذة «ما الجديد» تعرض الآن زر «تحديث» عند وجود إصدار أحدث، أو «أنت على أحدث إصدار» إن كنت محدّثاً، وتظهر نقطة حمراء على زر «ما الجديد» كإشعار بوجود تحديث.' },
      { icon: '🌐', title: 'ترجمة الآيات تعمل مع الواجهة العربية', desc: 'أُصلح خطأ كان يُخفي ترجمة الآية عندما تكون لغة الواجهة عربية؛ فاختر الترجمة من الإعدادات وستظهر تحت الآية.' },
      { icon: '🕌', title: 'صورة مسجد حقيقية تتغيّر مع وقت الصلاة', desc: 'بطاقة أيقونة الإضافة تعرض الآن صورة مسجد بدل الرسم، وتتبدّل أجواؤها (فجر، صباح، نهار، عصر، غروب، ليل) حسب وقت الصلاة. كما يختفي عدّاد الساعات أو الدقائق من العدّ التنازلي عندما يكون ٠٠. وصار نص البطاقة «متبقٍّ … لصلاة العصر».' },
      { icon: '🎙️', title: 'قرّاء جدد', desc: 'أُضيف القرّاء باسل مؤنس وعمر ضياء الدين ومحمد عبادة وكامل يوسف البهتيمي (٢٢ سورة كاملة من التلاوات النادرة)، وسور إضافية للقارئ عبدالرحمن مسعد.' },
      { icon: '👥', title: 'قسم المساهمين وبطاقة الصلاة بتصميم جديد', desc: 'أُضيف قسم «المساهمين» في نافذة الدعم مع صورة المطوّر، بصورة المطوّر، وأزرار «تقييم الإضافة» و«إرسال ملاحظات» بدل البريد وLinkedIn، وصارت بطاقة أيقونة الإضافة بتصميم أخضر عصري: رأس بمسجد ووقت الصلاة القادمة والوقت المتبقي، وشريط الأسبوع، وقائمة الصلوات بأيقوناتها.' },
      { icon: '🔁', title: 'تكرار مقطع A-B للحفظ', desc: 'زر A-B بجانب زر التكرار: حدّد نقطة البداية A والنهاية B بالثواني أثناء التلاوة، واضبطهما بدقة بـ ±١ ثانية، ثم كرّر المقطع عدداً محدداً من المرات أو بلا نهاية لتثبيت الحفظ.' },
      { icon: '🔔', title: 'فحص التحديثات داخل الإضافة', desc: 'عند بدء التشغيل (مرة كل ١٢ ساعة كحد أقصى) تتحقق الإضافة من وجود إصدار أحدث وتعرض نافذة فيها رقم الإصدار وملاحظاته وزر التحميل، وتتجاهل الأمر بصمت إن لم يتوفر اتصال.' },
      { icon: '🕌', title: 'بطاقة الصلاة القادمة عند النقر على الأيقونة', desc: 'النقر على أيقونة الإضافة في شريط المتصفح يفتح الآن بطاقة عائمة أنيقة تعرض الصلاة القادمة بعدّاد حي ومواقيت اليوم كاملة، بدل النص العادي.' },
      { icon: '🔎', title: 'التصفح بالجزء والبحث بآية محددة', desc: 'في «اختر سورة وآية» صار بإمكانك اختيار الجزء (١–٣٠) للانتقال إلى بدايته، وتظهر علامة على الآية التي يبدأ بها كل جزء. ويمكنك أيضاً كتابة آية معينة في خانة البحث مثل ٢:٢٥٥ أو «البقرة ٢٥٥» أو «جزء ٥» ثم Enter للانتقال مباشرة.' },
      { icon: '✨', title: 'حالة التلاوة فوق السورة والآية', desc: 'شارة «يُتلى الآن» صارت فوق اسم السورة ورقم الآية في أعلى البطاقة، وانتقل قسم القارئ واختيار السورة تحت الزخرفة السفلية.' },
      { icon: '🔊', title: 'البسملة بصوت القارئ في بداية السورة', desc: 'عند عبدالرحمن مسعد وإسلام صبحي صار النص لا يسبق الصوت: تُحسب البسملة المسموعة في أول السورة وتتوهج في الأعلى أثناء نطقها، ثم تنتقل التلاوة إلى الآية الأولى.' },
      { icon: '🎯', title: 'تمييز الكلمات يطابق الصوت فقط', desc: 'القرّاء الذين لا ينشر موقعهم توقيت الآيات (عبدالرحمن مسعد وإسلام صبحي) لا يُميَّز لهم النص كلمةً كلمة حتى لا يختلف التمييز عن الصوت، وتبقى الآية تتبع التلاوة تقريباً.' },
      { icon: '🕌', title: 'مواقيت الصلاة مستقلة عن الشريط السفلي', desc: 'صارت مواقيت الصلاة بطاقة عائمة منفصلة تماماً عن الشريط السفلي، فإذا أخفيت الشريط السفلي تبقى المواقيت ظاهرة (ويمكن إخفاؤها من خيار «إظهار شريط مواقيت الصلاة»).' },
      { icon: '📚', title: 'قائمة السور حسب القارئ', desc: 'عند اختيار قارئ لا تتوفر له كل السور (مثل عبدالرحمن مسعد) تعرض قائمة السور المتاحة له فقط، وأُزيل عدد السور من اسمه.' },
      { icon: '🎙️', title: 'القارئ إسلام صبحي', desc: 'أُضيف الشيخ إسلام صبحي بكل السور (١١٤ سورة). ومواضع الآيات أثناء التلاوة تقديرية لأن المصدر لا ينشر توقيت الآيات.' },
      { icon: '📍', title: 'اسم السورة والآية أعلى البطاقة', desc: 'نُقل سطر السورة ورقم الآية (انقر لاختيار سورة أخرى) إلى أعلى بطاقة الآية فوق الزخرفة العلوية.' },
      { icon: '🎙️', title: 'القارئ عبدالرحمن مسعد', desc: 'أُضيف الشيخ عبدالرحمن مسعد (من مصر) بالسور المتاحة له كاملة: العنكبوت والسجدة والحجرات والمزمل والنبأ والأعلى والغاشية والعاديات والماعون. ومواضع الآيات أثناء التلاوة تقديرية لأن الموقع لا ينشر توقيت الآيات.' },
      { icon: '🎧', title: '٣٨ قارئاً جديداً', desc: 'أُضيف كل قارئ متاح بتلاوة كاملة وتوقيت للآيات، فصار العدد ١٢٦ قارئاً، منهم روايات ورش وقالون والدوري والسوسي والبزي وشعبة والمصحف المجوّد. وتظهر الآيات مع التلاوة كالمعتاد.' },
      { icon: '⏭️', title: 'السورة التالية تلقائياً', desc: 'عند انتهاء السورة تبدأ السورة التي تليها تلقائياً بصوت القارئ نفسه (تعمل مع «إكمال السورة تلقائياً»)، وتظهر البسملة في بداية كل سورة فقط مع تلاوتها بصوت القارئ المختار.' },
      { icon: '☀️', title: 'وضع نهاري أوضح وأعمق', desc: 'تحسين شامل للوضع الفاتح: تباين أعلى للنصوص، وبطاقات بحواف وظلال واضحة، وأسهم قوائم ومفاتيح تبديل أوضح، وخلفية أكثر حيوية بدل الغشاوة البيضاء، وعدّادات الأذكار وبطاقة الصلاة الحالية أوضح.' },
      { icon: '🧰', title: 'تذييل جديد لبطاقة الآية', desc: 'صار القارئ واختيار السورة في شريط واحد أنيق أسفل البطاقة (وبقي «حفظ» و«مشاركة» مع أزرار الاستماع والتفسير)، وقائمة القرّاء متاحة دائماً (وليس أثناء التلاوة فقط). وشارة حالة التلاوة صارت أوضح مع شريط تقدّم وحالة «جارٍ التحميل».' },
      { icon: '👁️', title: 'تحكّم في أسماء الصلوات والساعة', desc: 'من الإعدادات يمكنك إخفاء الساعة أو أسماء الصلوات ، ويمكنك إخفاء الاثنين لتبقى الأيقونات فقط. وعند تمرير الماوس على أي بطاقة صلاة تظهر التفاصيل كاملة. كما أُصلح خيار «إظهار شريط مواقيت الصلاة» ليعمل.' },
      { icon: '🪟', title: 'أخفِ الشريط العلوي أو السفلي', desc: 'من الإعدادات يمكنك إخفاء الشريط العلوي (التاريخ) أو السفلي (الأزرار) للحصول على صفحة أنظف. عند إخفاء السفلي يظهر زر إعدادات صغير في الزاوية حتى لا تفقد الوصول للإعدادات. وأُزيلت زخرفة الدوائر من الخلفية لمظهر أنقى.' },
      { icon: '🔲', title: 'روابط سريعة أنيقة وصغيرة', desc: 'صارت الروابط السريعة أيقونات مربعة صغيرة بحواف مستديرة، وعند تمرير الماوس على أي أيقونة يظهر عنوان الموقع (الرابط).' },
      { icon: '👆', title: 'اضغط على أي كلمة في الآية', desc: 'اضغط على أي كلمة من الآية فتنتقل التلاوة بصوت القارئ إلى تلك الكلمة مباشرة، ويتبعها التفسير فيبقى مفتوحاً على نفس الآية ويُظهر الكلمة التي اخترتها. (توقيت الكلمات تقريبي).' },
      { icon: '🎙️', title: 'قائمة قرّاء عائمة بتصميم جديد', desc: 'قائمة القرّاء على بطاقة الآية صارت أنيقة ومنظمة: بحث فوري، مجموعات واضحة، علامة على القارئ الحالي وتنقّل بلوحة المفاتيح. عند اختيار قارئ يعود صوت الآية بصوته ويبقى التفسير على الآية.' },
      { icon: '🤲', title: 'أذكار بعد الصلاة والنوم', desc: 'تبويب جديد لأذكار ما بعد كل صلاة (التسبيح والتحميد والتكبير وآية الكرسي والمعوذات وغيرها) وتبويب لأذكار النوم والاستيقاظ. يفتح الذكر تلقائياً بعد الأذان بـ ٤٠ دقيقة.' },
      { icon: '🌤️', title: 'اسم المدينة فقط في الطقس', desc: 'بطاقة الطقس تعرض الآن اسم المدينة دون اسم الدولة.' },
      { icon: '🖼️', title: 'خلفيتك الخاصة', desc: 'اختر «خلفيتي الخاصة» من الإعدادات، ثم الصق رابط صورة (https) أو ارفع صورة من جهازك. تُحفظ على جهازك فقط ويمكنك إزالتها في أي وقت.' },
      { icon: '🔎', title: 'إعدادات أسهل', desc: 'بحث فوري داخل الإعدادات وشرائط أقسام ثابتة للانتقال السريع، مع بطاقات أوضح وأزرار أكبر وتصميم يناسب الشاشات الصغيرة.' },
      { icon: '📍', title: 'موقع يدوي لأي مدينة في العالم', desc: 'إن لم يتوفر الـ GPS اختر الدولة ثم المدينة من قائمة تضم أكثر من ٣٤ ألف مدينة تعمل بدون إنترنت، وتُضبط المواقيت والطقس تلقائياً.' },
      { icon: '🔢', title: 'أرقام عربية أو إنجليزية', desc: 'اختر شكل الأرقام للساعة ومواقيت الأذان وعدّاد الصلاة القادمة من الإعدادات (للواجهة العربية).' },
      { icon: '🎙️', title: 'قائمة القرّاء مرتبة', desc: 'القرّاء الآن في مجموعات: الأشهر، ثم باقي القرّاء مرتبين أبجدياً، ثم رواية ورش. وأذان ناصر القطامي هو الصوت الافتراضي الجديد. وأثناء التلاوة تظهر قائمة القرّاء داخل بطاقة الآية لتغيير القارئ فوراً، وتختفي عند الإيقاف.' },
      { icon: '🔔', title: 'تنبيه التحديث داخل الإضافة', desc: 'عند صدور نسخة جديدة يصلك إشعار وشريط داخل التبويب لتحديث الإضافة بضغطة واحدة، ثم تُعرض لك الميزات الجديدة تلقائياً.' },
      { icon: '🕋', title: 'مواقيت صحيحة لأي منطقة زمنية', desc: 'العدّاد والتنبيهات وأيقونة المتصفح تحسب الآن بتوقيت المدينة التي اخترتها حتى لو كانت خارج منطقتك الزمنية.' },
      { icon: '⚡', title: 'أداء وأمان أفضل', desc: 'توقف المؤقّت في التبويبات الخلفية، وتقليل الكتابة في التخزين، وإصلاح سباقات التحميل، وحماية الروابط والصور، وخصوصية أفضل لأيقونات الروابط السريعة.' }
    ] : [
      { icon: '🎛️', title: 'Clearer Top bar and Bottom bar settings', desc: 'The per-button switches of the Top bar and Bottom bar now sit in a neat grouped list, and the side line that covered their labels is gone.' },
      { icon: '🧭', title: 'A guided tour on the real buttons', desc: 'On first run the extension highlights the actual buttons and settings and explains them step by step, opening Settings when needed.' },
      { icon: '👁', title: 'Text sizes with clear names', desc: 'Choose the interface text size and the verse text size separately: very small, small, medium, large or very large, with a reset button.' },
      { icon: '🌐', title: 'One language everywhere', desc: 'Switching language now updates settings, dialogs, surah names and azan voice names. The Quran and adhkar stay in Arabic.' },
      { icon: '📖', title: 'Tafsir in English', desc: 'The English interface now shows the verse tafsir from Al-Mukhtasar in English.' },
      { icon: '✨', title: 'Illustrated icons in one style', desc: 'What’s New, dialogs and the Azan banner now use professional illustrated icons in one consistent style instead of emoji.' },
      { icon: '🎛️', title: 'Readable dialog button in light theme', desc: 'Fixed the main dialog button so it shows a clear color and readable text in the light theme.' },
      { icon: '🔕', title: 'Azan Stop button with an icon', desc: 'The popup’s Stop button during the Azan now has a clear icon and a larger tap area.' },
      { icon: '⚙️', title: 'Redesigned, more professional Settings', desc: 'The Settings panel was redesigned: clearer sections, modern switches and sliders, and better contrast in light and dark themes.' },
      { icon: '🪟', title: 'Clearer, illustrated dialogs', desc: 'Confirmation and modal dialogs now have icons, larger buttons, and full keyboard and screen-reader support.' },
      { icon: '🔁', title: 'A-B repeat fix', desc: 'The A-B loop now jumps back to A exactly at B, without spilling into the next ayah.' },
      { icon: '🔕', title: 'Closing the Azan notification stops the Azan', desc: 'Fixed a bug where the Azan kept playing after closing its notification with X; any close of the notification now stops it right away.' },
      { icon: '📢', title: 'Azan shown in the popup', desc: 'While the Azan plays, the toolbar popup shows an “Azan playing” banner with a Stop button.' },
      { icon: '🔁', title: 'Repeat and A-B buttons are back, with any count', desc: 'The “Repeat verse” and “A-B” buttons are back on the verse card beside Listen and Tafseer. You can now pick any repeat count from 1 to 999 (or endless) for the verse and for the A-B part, with readable colors in both dark and light modes.' },
      { icon: '💬', title: 'Clearer notifications', desc: 'Notifications now appear at the top of the page, one at a time; a new one replaces the old instead of stacking or showing a counter.' },
      { icon: '🇮🇳', title: 'Hindi language', desc: 'Added a Hindi (हिन्दी) interface with the Hindi Quran translation, plus prayer and azkar alerts in Hindi. (Urdu was already available.)' },
      { icon: '🧭', title: 'Clearer interface settings', desc: '“Display & Interface” is now split into cards: Time & numerals, Prayer bar, Verses & fonts, Top bar, Bottom bar, Quick links and Weather.' },
      { icon: '🎛️', title: 'Turn on any button without showing the whole bar', desc: 'Every button in the top and bottom bars (dates, theme, change background, heart, What’s New, support, share, azkar, weather) has its own switch. With both bars hidden, the heart and What’s New buttons stay floating. The bug where Weather looked on in Settings while hidden is fixed.' },
      { icon: '🔴', title: 'Update from What’s New', desc: 'The What’s New dialog now shows an Update button when a newer version exists, or “You’re up to date” when you are current, and a red dot on the What’s New button signals an available update.' },
      { icon: '🌐', title: 'Verse translation works with the Arabic interface', desc: 'Fixed a bug that hid the verse translation when the interface language was Arabic: choose a translation in Settings and it shows under the verse.' },
    
      { icon: '🕌', title: 'A real mosque photo that follows prayer time', desc: 'The toolbar-icon card now shows a real mosque photo instead of the drawing, and its mood changes with the prayer period (dawn, morning, day, afternoon, sunset, night). The countdown also hides hours or minutes when they are 00.' },
      { icon: '🎙️', title: 'New reciters', desc: 'Added reciters Basil Mounis, Omar Diaa Al-Din and Muhammad Ibadah and Kamel Yousef Al-Bahtimy (22 full surahs from rare recitations), plus more surahs for Abdulrahman Mosad.' },
      { icon: '👥', title: 'Contributors section and a redesigned prayer card', desc: 'The support popover now has a Contributors section with the developer’s photo, Rate and Send-feedback buttons in place of Email and LinkedIn, and the toolbar-icon card has a fresh green design: a mosque header with the next prayer and time left, a week strip and a prayer list with icons.' },
      { icon: '🔁', title: 'A-B repeat for memorization', desc: 'A new A-B button beside the repeat button: mark a start point A and an end point B in seconds while playing, fine-tune each with ±1 s, then loop that part a set number of times or endlessly.' },
      { icon: '🔔', title: 'In-app update check', desc: 'On startup (at most once every 12 hours) the extension checks for a newer version and shows a dialog with the version number, its notes and a download button. It stays silent when you are offline.' },
      { icon: '🕌', title: 'Next-prayer card on the toolbar icon', desc: 'Clicking the extension icon now opens a polished floating card with the next prayer, a live countdown and all of today’s times, instead of plain text.' },
      { icon: '🔎', title: 'Browse by juz and jump to a specific ayah', desc: 'In “Select Surah & Ayah” you can now pick a juz (1–30) to jump to its start, and the ayah that opens each juz is marked. You can also type an exact ayah in the search box, such as 2:255, “Al-Baqarah 255” or “juz 5”, then press Enter to go straight there.' },
      { icon: '✨', title: 'Recitation status above the surah and ayah', desc: 'The “Now reciting” badge now sits above the surah name and ayah number at the top of the card, and the reciter / surah picker moved below the bottom ornament.' },
      { icon: '🔊', title: 'Bismillah in the reciter’s voice at the start of a surah', desc: 'For Abdulrahman Mosad and Islam Sobhi the text no longer runs ahead of the voice: the recited Bismillah at the start of a surah is accounted for and glows on top while it is spoken, then the recitation moves on to ayah 1.' },
      { icon: '🎯', title: 'Word highlight only when it matches the sound', desc: 'Reciters whose source publishes no ayah timings (Abdulrahman Mosad and Islam Sobhi) no longer get the word-by-word highlight, so it never disagrees with the audio; the verse still follows the recitation approximately.' },
      { icon: '🕌', title: 'Prayer times independent of the bottom bar', desc: 'The prayer times are now a separate floating card, fully apart from the bottom bar: hide the bar and the times stay visible (hide them with “Show prayer times bar”).' },
      { icon: '📚', title: 'Surah list follows the reciter', desc: 'When you pick a reciter who doesn’t have every surah (like Abdulrahman Mosad), the surah list shows only the ones available for him, and the surah count is gone from his name.' },
      { icon: '🎙️', title: 'Reciter Islam Sobhi', desc: 'Sheikh Islam Sobhi is added with all 114 surahs. Ayah positions while reciting are estimated, because the source publishes no ayah timings.' },
      { icon: '📍', title: 'Surah and ayah on top of the card', desc: 'The surah and ayah line (click it to pick another surah) moved to the top of the verse card, above the top ornament.' },
      { icon: '🎙️', title: 'Reciter Abdulrahman Mosad', desc: 'Sheikh Abdulrahman Mosad (Egypt) is added for the surahs available in full: Al-Ankabut, As-Sajdah, Al-Hujurat, Al-Muzzammil, An-Naba, Al-A\'la, Al-Ghashiyah, Al-Adiyat and Al-Ma\'un. Ayah positions while reciting are estimated, because the source publishes no ayah timings.' },
      { icon: '🎧', title: '38 new reciters', desc: 'Every available reciter with a complete recitation and ayah timings is now included, bringing the total to 126, with Warsh, Qalun, Ad-Duri, As-Susi, Al-Bazzi, Shu\'bah and Mujawwad recitations. Verses follow the recitation as usual.' },
      { icon: '⏭️', title: 'Next surah plays automatically', desc: 'When a surah ends, the next one starts on its own in the same reciter’s voice (with “continue the surah” on), and the Bismillah appears only at the start of a surah, recited in the selected reciter’s voice.' },
      { icon: '☀️', title: 'Clearer, richer light mode', desc: 'A full polish of light mode: higher text contrast, cards with defined edges and shadows, visible dropdown arrows and switches, a livelier background instead of the white haze, and clearer azkar counters and current-prayer card.' },
      { icon: '🧰', title: 'New verse-card footer', desc: 'The reciter and the surah picker now sit in one tidy bar at the bottom of the card (Save and Share stay beside Listen and Tafseer), and the reciter list is always available (not only while playing). The recitation status chip is clearer too, with a progress line and a “Loading” state.' },
      { icon: '👁️', title: 'Control prayer names and times', desc: 'In Settings you can hide the times and/or the prayer names (hide both to keep just the icons), and hovering any prayer card shows the full details. The “Show prayer times bar” option now works too.' },
      { icon: '🪟', title: 'Hide the top or bottom bar', desc: 'In Settings you can hide the top bar (dates) or the bottom bar (buttons) for a cleaner page. When the bottom bar is hidden a small settings button appears in the corner so Settings is never out of reach. The circle pattern on the background is gone for a cleaner look.' },
      { icon: '🔲', title: 'Small, tidy quick links', desc: 'Quick links are now small squared icons with rounded corners; hover any icon to see the site address (URL).' },
      { icon: '👆', title: 'Tap any word in the ayah', desc: 'Tap any word of the verse and the recitation jumps to it in the reciter’s voice. The tafseer follows: it stays open on the same ayah and shows the word you picked. (Word timing is approximate.)' },
      { icon: '🎙️', title: 'New floating reciter list', desc: 'The reciter list on the verse card is now clean and organized: instant search, clear groups, a check on the current reciter and keyboard navigation. Picking a reciter brings the ayah back in their voice and keeps the tafseer on it.' },
      { icon: '🤲', title: 'After-prayer and sleep azkar', desc: 'A new tab for the azkar after every prayer (tasbih, tahmid, takbir, Ayat al-Kursi, the protection surahs and more) and one for sleep and waking. It opens automatically for 40 minutes after each adhan.' },
      { icon: '🌤️', title: 'City name only in weather', desc: 'The weather card now shows just the city, without the country.' },
      { icon: '🖼️', title: 'Your own wallpaper', desc: 'Pick “My own wallpaper” in Settings, then paste an https image link or upload a picture from your device. It stays on your device and you can remove it any time.' },
      { icon: '🔎', title: 'Easier settings', desc: 'Instant search inside Settings and sticky section chips for quick jumps, with clearer cards, bigger touch targets and a layout that fits small screens.' },
      { icon: '📍', title: 'Manual location for any city', desc: 'No GPS? Choose a country, then a city from a list of 34,000+ cities that works offline. Prayer times and weather update automatically.' },
      { icon: '🔢', title: 'Arabic or Latin digits', desc: 'Choose the digit style for the clock, prayer times and the next-prayer countdown from Settings (Arabic interface).' },
      { icon: '🎙️', title: 'Organized reciter list', desc: 'Reciters are now grouped: most popular, the rest sorted alphabetically, then Warsh. Al-Qatami is the new default Azan voice. While a recitation plays, a reciter picker appears on the verse card to switch reciters instantly, and it hides when you pause or stop.' },
      { icon: '🔔', title: 'In-extension update alert', desc: 'When a new version is out you get a notification and an in-tab banner to update in one click, then the new features open automatically.' },
      { icon: '🕋', title: 'Correct times in any timezone', desc: 'The countdown, alerts and toolbar icon now use the chosen city’s own clock, even outside your timezone.' },
      { icon: '⚡', title: 'Faster and safer', desc: 'The timer pauses in background tabs, fewer storage writes, loading race fixes, safer links and images, and better privacy for quick-link icons.' }
    ];
    // Only this release's entries (the first CURRENT_RELEASE_ITEMS of latestItems) carry the "New" badge;
    // everything from older releases goes into the collapsed "Earlier updates" list.
    const CURRENT_RELEASE_ITEMS = 5;
    const newItems = latestItems.slice(0, CURRENT_RELEASE_ITEMS);
    const earlier = latestItems.slice(CURRENT_RELEASE_ITEMS).concat(oldNew, prevItems, (lang === 'ar' || lang === 'en') ? olderItems : []);

    const card = (it, idx, isNew) => `
      <div class="wn-card${isNew ? ' is-new' : ''}" style="--i:${idx}">
        <div class="wn-icon">${wnIcon(it.icon)}</div>
        <div class="wn-info">
          <h4>${escapeHtml(it.title)}${isNew ? '<span class="wn-new">' + escapeHtml(T('wnNew', {}, lang)) + '</span>' : ''}</h4>
          <p>${escapeHtml(it.desc)}</p>
        </div>
      </div>`;

    bodyEl.innerHTML =
      newItems.map((it, i) => card(it, i, true)).join('') +
      '<details class="wn-earlier"><summary><span>' + escapeHtml(T('wnEarlier', {}, lang)) + '</span><span class="wn-count">' + earlier.length + '</span></summary>' +
      '<div class="wn-earlier-list">' + earlier.map((it, i) => card(it, i, false)).join('') + '</div></details>';
    bodyEl.scrollTop = 0;

    // Opening "earlier updates" must reveal the list: scroll it into view inside the dialog
    const earlierEl = bodyEl.querySelector('.wn-earlier');
    if (earlierEl) {
      earlierEl.addEventListener('toggle', () => {
        if (!earlierEl.open) return;
        setTimeout(() => {
          const top = earlierEl.getBoundingClientRect().top - bodyEl.getBoundingClientRect().top + bodyEl.scrollTop - 8;
          bodyEl.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        }, 60);
      });
    }
  }

  // ─── SURAH & AYAH PICKER / AUTOPLAY ─────────────────────────────────────────

  updateAutoplayUI(enabled) {
    const btn = document.getElementById('audio-autoplay-btn');
    const badge = document.getElementById('autoplay-badge');
    const settingToggle = document.getElementById('setting-auto-play-surah');
    const pickerToggle = document.getElementById('picker-auto-play-surah');
    if (btn) {
      btn.classList.toggle('active', !!enabled);
      btn.setAttribute('aria-pressed', !!enabled);
    }
    if (badge) badge.textContent = T(enabled ? 'badgeContinuous' : 'badgeSingle');
    if (settingToggle && settingToggle.checked !== !!enabled) {
      settingToggle.checked = !!enabled;
    }
    if (pickerToggle && pickerToggle.checked !== !!enabled) {
      pickerToggle.checked = !!enabled;
    }
  }

  async toggleAutoPlaySurah() {
    this.autoPlaySurah = !this.autoPlaySurah;
    this.updateAutoplayUI(this.autoPlaySurah);
    await SettingsModule.setSetting('autoPlaySurah', this.autoPlaySurah);
    this.quranPlayer?.rescheduleNext();
    const isAr = (SettingsModule.getSetting('uiLanguage') || 'ar') === 'ar';
    showToast(T(this.autoPlaySurah ? 'toastContinuousOn' : 'toastContinuousOff'), 'info', 2000);
  }

  /**
   * Load and display a specific ayah, optionally starting its recitation.
   * If autoPlay is true, playback starts immediately within the user gesture loop.
   */
  async loadSpecificAyah(surahNumber, ayahNumber, { autoPlay = false, keepPlaying = false } = {}) {
    try {
      const sNum = parseInt(surahNumber, 10) || 1;
      const aNum = parseInt(ayahNumber, 10) || 1;
      const meta = QuranModule.getSurah(sNum);
      const globalVerse = meta ? (meta.startVerse + aNum - 1) : 1;
      const surahName = meta ? meta.nameArabic : '';

      if (!keepPlaying && !autoPlay) {
        this.stopAudio();
      }

      // 1. Check if verse text is available synchronously in memory (0ms immediate render)
      const syncVerse = QuranModule.getLoadedAyahSync ? QuranModule.getLoadedAyahSync(sNum, aNum) : null;
      if (syncVerse) {
        this.currentVerse = syncVerse;
        this.renderVerse(syncVerse);
      } else {
        // Optimistically set metadata so UI labels update right away
        this.currentVerse = {
          number: globalVerse,
          numberInSurah: aNum,
          text: this.currentVerse?.text || '',
          translation: this.currentVerse?.translation || '',
          tafseer: '',
          surah: {
            number: sNum,
            name: surahName,
            englishName: meta ? meta.nameEnglish : '',
            numberOfAyahs: meta ? meta.totalVerses : 1,
            totalVerses: meta ? meta.totalVerses : 1
          },
          revelationPlace: meta ? meta.revelationPlace : 'مكية'
        };
        this.syncVerseHeaderLabels(sNum, aNum);
      }

      // 2. Prepare audio endpoints & reciter display
      const reciterId = SettingsModule.getSetting('reciter') || 'ar.alafasy';
      const activeLang = SettingsModule.getSetting('uiLanguage') || 'ar';
      const audioInfo = QuranModule.getVerseAudioUrls(reciterId, sNum, aNum, globalVerse, activeLang);
      const reciterNameEl = document.getElementById('audio-reciter-name');
      if (reciterNameEl) reciterNameEl.textContent = audioInfo.reciterName;

      // 3. Handle playback if requested
      if (autoPlay || keepPlaying) {
        this.playAudioInternal().catch((e) => console.warn('playAudioInternal error:', e));
      }

      // 4. If not available synchronously, fetch text & translation asynchronously
      if (!syncVerse) {
        const verse = await QuranModule.fetchAyahBySurah(sNum, aNum);
        if (verse && this.currentVerse && this.currentVerse.numberInSurah === aNum && (!this.currentVerse.surah || this.currentVerse.surah.number === sNum)) {
          this.currentVerse = verse;
          this.renderVerse(verse);
        }
      }

      // 5. Safely cache the verse
      if (this.currentVerse && QuranModule.cacheVerse) {
        QuranModule.cacheVerse(this.currentVerse).catch(() => {});
      }

      // 6. Pre-fetch & pre-decode current and upcoming ayahs
      this.preloadNextAyah();
    } catch (err) {
      console.error('loadSpecificAyah failed:', err);
      showToast(T('toastVerseReqFail'), 'error');
      if (keepPlaying) this.stopAudio();
    }
  }

  /**
   * Pre-fetch and decode the current and upcoming Ayahs into Web Audio buffers
   * so starting playback or advancing to subsequent Ayahs happens with 0ms gap.
   */
  preloadNextAyah() {
    if (!this.currentVerse?.surah) return;
    const surahNum = parseInt(this.currentVerse.surah.number, 10) || 1;
    const ayahNum = parseInt(this.currentVerse.numberInSurah || this.currentVerse.number, 10) || 1;
    const meta = QuranModule.getSurah(surahNum);
    const total = meta ? meta.totalVerses : (this.currentVerse.surah.numberOfAyahs || this.currentVerse.surah.totalVerses || 1);

    QuranModule.prefetchSurah?.(surahNum);

    const reciterId = SettingsModule.getSetting('reciter') || 'ar.alafasy';
    const player = this.getQuranPlayer();
    const lookaheadCount = this.autoPlaySurah ? 3 : 0;
    const urls = [];

    for (let offset = 0; offset <= lookaheadCount; offset++) {
      const targetAyah = ayahNum + offset;
      if (targetAyah > total) break;
      const targetGlobal = meta ? (meta.startVerse + targetAyah - 1) : (this.currentVerse.number + offset);
      const info = QuranModule.getVerseAudioUrls(reciterId, surahNum, targetAyah, targetGlobal);
      urls.push({ primary: info.primary, fallback: info.fallback });
    }

    player.prefetchUrls(urls);
  }

  openSurahPicker() {
    const modal = document.getElementById('surah-picker-modal');
    if (!modal) return;

    const search = document.getElementById('picker-search-input');
    if (search) search.value = '';
    this.pickerFilter = 'all';
    document.querySelectorAll('.sp-chip').forEach((c) => c.classList.toggle('active', c.dataset.filter === 'all'));
    this.filterSurahGrid();

    const allowed = this.limitedSurahSet();
    const curSurah = this.currentVerse?.surah?.number || 1;
    if (allowed && !allowed.has(curSurah)) {
      // the current surah is not available for this reciter: start the picker on his first one
      this.setPickerSelection(Math.min(...allowed), 1, true);
    } else {
      this.setPickerSelection(curSurah, this.currentVerse?.numberInSurah || 1, true);
    }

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
      this.updatePickerSelectedLabels(surah);

      const grid = document.getElementById('picker-ayah-grid');
      if (grid) {
        const frag = document.createDocumentFragment();
        for (let i = 1; i <= surah.totalVerses; i++) {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'sp-ayah';
          b.dataset.ayah = String(i);
          b.textContent = toArabicNumerals(i);
          if (JUZ_STARTS.some(([s, a]) => s === surah.number && a === i)) {
            b.classList.add('juz-start');
            b.title = T('juzStartTitle');
          }
          frag.appendChild(b);
        }
        grid.replaceChildren(frag);
      }
      const input = document.getElementById('picker-ayah-input');
      if (input) input.max = String(surah.totalVerses);
    }

    const juzSel = document.getElementById('picker-juz-select');
    if (juzSel) juzSel.value = String(juzOf(surah.number, ayah));
    const input = document.getElementById('picker-ayah-input');
    if (input && Number(input.value) !== ayah) input.value = String(ayah);
    document.querySelectorAll('.sp-ayah').forEach((b) => {
      const on = Number(b.dataset.ayah) === ayah;
      b.classList.toggle('selected', on);
      if (on && scroll) b.scrollIntoView({ block: 'center' });
    });
  }

  normalizeSurahQuery(str) {
    if (!str) return '';
    return String(str)
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670]/g, '') // remove harakat/tashkeel
      .replace(/[أإآءﺀ]/g, 'ا') // unify hamzas on alef
      .replace(/ة/g, 'ه') // unify ta marbouta
      .replace(/ى/g, 'ي') // unify alef maqsoura
      .replace(/[\u0660-\u0669]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)) // Arabic numerals to Latin
      .replace(/[\s\-_'"`]+/g, ' ')
      .trim();
  }

  /** Set of surah numbers the selected reciter has, or null when the reciter has them all. */
  limitedSurahSet() {
    const cfg = QuranModule.getStreamConfig?.(SettingsModule.getSetting('reciter') || 'ar.alafasy');
    if (!cfg || !cfg.limited) return null;
    const nums = Object.keys(cfg.surahs).map(Number);
    return nums.length >= 114 ? null : new Set(nums);
  }

  filterSurahGrid() {
    const rawQ = document.getElementById('picker-search-input')?.value || '';
    const ref = this.parseAyahQuery(rawQ);
    const q = ref ? '' : this.normalizeSurahQuery(rawQ);
    const qWithoutAl = q.replace(/^ال/, '');
    const type = this.pickerFilter || 'all';
    const allowed = this.limitedSurahSet();
    let visible = 0;
    document.querySelectorAll('.sp-row').forEach((row) => {
      const s = row.dataset.search || '';
      const match = (!q || s.includes(q) || (qWithoutAl && s.includes(qWithoutAl))) && (type === 'all' || row.dataset.type === type)
        && (!allowed || allowed.has(Number(row.dataset.surah)));
      row.style.display = match ? '' : 'none';
      if (match) visible++;
    });
    const count = document.getElementById('surah-grid-count');
    if (count) count.textContent = T('surahsCount', { n: visible });
    const clear = document.getElementById('picker-search-clear');
    if (clear) clear.style.display = rawQ.trim() ? 'flex' : 'none';
    this.updateGotoHint(ref);
  }

  /** Shows a "go to surah:ayah" hint for reference searches and previews the selection. */
  updateGotoHint(ref) {
    const box = document.getElementById('sp-goto');
    if (!box) return;
    this.pickerGoto = null;
    if (!ref) { box.hidden = true; return; }
    const surah = QuranModule.getSurah(ref.surah);
    if (!surah || ref.ayah < 1 || ref.ayah > surah.totalVerses) { box.hidden = true; return; }
    const allowed = this.limitedSurahSet();
    if (allowed && !allowed.has(surah.number)) { box.hidden = true; return; }
    const lang = SettingsModule.getSetting('uiLanguage') || 'ar';
    this.pickerGoto = { surah: surah.number, ayah: ref.ayah };
    this.setPickerSelection(surah.number, ref.ayah, true);
    const name = surahLabel(surah.number, lang);
    const GOTO_TXT = {
        ar: "الانتقال إلى سورة {name} • الآية {ayah}",
        en: "Go to {name} • Ayah {ayah}",
        fr: "Aller à {name} • Verset {ayah}",
        tr: "{name} • {ayah}. ayete git",
        ur: "{name} • آیت {ayah} پر جائیں",
        id: "Buka {name} • Ayat {ayah}",
        es: "Ir a {name} • Aleya {ayah}",
        de: "Zu {name} • Vers {ayah}",
        ru: "Перейти: {name} • Аят {ayah}",
        hi: "{name} • आयत {ayah} पर जाएँ"
      };
      box.textContent = (GOTO_TXT[lang] || GOTO_TXT.en)
        .replace('{name}', name)
        .replace('{ayah}', lang === 'ar' ? toArabicNumerals(ref.ayah) : ref.ayah) + '  ↵';
    box.hidden = false;
  }

  initSurahPicker() {
    const list = document.getElementById('surahs-grid-container');
    if (!list) return;

    const SURAH_ALIASES = {
      1: ['الحمد', 'السبع المثاني', 'ام الكتاب', 'فاتحه', 'fatihah', 'fatiha'],
      2: ['بقرة', 'baqara', 'baqarah'],
      3: ['ال عمران', 'عمران', 'imran'],
      4: ['نساء', 'nisa'],
      5: ['مائدة', 'maida'],
      6: ['الانعام', 'انعام', 'anam'],
      7: ['الاعراف', 'اعراف', 'araf'],
      8: ['الانفال', 'انفال', 'anfal'],
      9: ['توبة', 'براءة', 'tawba', 'tawbah', 'baraa'],
      12: ['يوسف', 'yusuf', 'joseph'],
      14: ['ابراهيم', 'ibrahim', 'abraham'],
      17: ['الاسراء', 'اسراء', 'بني اسرائيل', 'isra'],
      18: ['كهف', 'kahf'],
      19: ['مريم', 'maryam', 'mary'],
      20: ['طه', 'طاه', 'taha'],
      21: ['الانبياء', 'انبياء', 'anbiya'],
      32: ['الم تنزيل', 'سجدة', 'sajda', 'sajdah'],
      33: ['الاحزاب', 'احزاب', 'ahzab'],
      36: ['يس', 'ياسين', 'yaseen', 'yasin'],
      40: ['غافر', 'المؤمن', 'ghafir', 'mumin'],
      41: ['فصلت', 'حم السجدة', 'fussilat'],
      46: ['الاحقاف', 'احقاف', 'ahqaf'],
      55: ['الرحمن', 'عروس القران', 'rahman'],
      56: ['الواقعة', 'واقعه', 'waqiah', 'waqia'],
      67: ['الملك', 'تبارك', 'المنجية', 'mulk', 'tabarak'],
      76: ['الانسان', 'الدهر', 'insan', 'dahr'],
      94: ['الشرح', 'الانشراح', 'الم نشرح', 'inshirah', 'sharh'],
      97: ['القدر', 'انا انزلناه', 'qadr'],
      103: ['العصر', 'والعصر', 'asr'],
      105: ['الفيل', 'الم تر', 'fil'],
      106: ['قريش', 'لايلاف قريش', 'quraysh'],
      107: ['الماعون', 'ارايت الذي', 'maun'],
      108: ['الكوثر', 'انا اعطيناك', 'kawthar'],
      109: ['الكافرون', 'قل يا ايها الكافرون', 'kafirun'],
      110: ['النصر', 'اذا جاء نصر الله', 'nasr'],
      111: ['المسد', 'تبت', 'masad', 'tabbat'],
      112: ['الاخلاص', 'اخلاص', 'قل هو الله احد', 'التوحيد', 'ikhlas'],
      113: ['الفلق', 'فلق', 'قل اعوذ برب الفلق', 'المعوذتين', 'falaq'],
      114: ['الناس', 'ناس', 'قل اعوذ برب الناس', 'المعوذتين', 'nas']
    };

    const frag = document.createDocumentFragment();
    QuranModule.getAllSurahs().forEach((s) => {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'sp-row';
      row.setAttribute('role', 'option');
      row.dataset.surah = String(s.number);
      row.dataset.type = s.revelationPlace;

      const normAr = this.normalizeSurahQuery(s.nameArabic);
      const withoutAl = normAr.replace(/^ال/, '');
      const aliasStr = (SURAH_ALIASES[s.number] || []).map(a => this.normalizeSurahQuery(a)).join(' ');
      row.dataset.search = `${normAr} ${withoutAl} ${s.nameArabic.toLowerCase()} ${s.nameEnglish.toLowerCase()} ${surahLabel(s.number, 'ru')} ${surahLabel(s.number, 'hi')} ${s.number} ${toArabicNumerals(s.number)} ${aliasStr}`.toLowerCase();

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
      row.append(names);
      paintSurahRowNames(row, s, SettingsModule.getSetting('uiLanguage') || 'ar');

      const meta = document.createElement('span');
      meta.className = 'sp-meta';
      const type = document.createElement('span');
      type.className = `sp-type ${s.revelationPlace === 'مكية' ? 'makki' : 'madani'}`;
      type.textContent = T(s.revelationPlace === 'مكية' ? 'meccan' : 'medinan');
      const verses = document.createElement('span');
      verses.className = 'sp-verses';
      verses.textContent = T('ayahsCount', { n: s.totalVerses });
      meta.append(type, verses);

      row.append(num, names, meta);
      frag.appendChild(row);
    });
    list.replaceChildren(frag);

    list.addEventListener('click', (e) => {
      const row = e.target.closest('.sp-row');
      if (row) this.setPickerSelection(Number(row.dataset.surah), 1);
    });
    list.addEventListener('dblclick', async (e) => {
      const row = e.target.closest('.sp-row');
      if (row) {
        const surahNum = Number(row.dataset.surah);
        this.setPickerSelection(surahNum, 1);
        const shouldPlay = this.isPlaying;
        this.closeSurahPicker();
        await this.loadSpecificAyah(surahNum, 1, { autoPlay: shouldPlay });
      }
    });

    document.getElementById('picker-ayah-grid')?.addEventListener('click', async (e) => {
      const b = e.target.closest('.sp-ayah');
      if (b) {
        const ayahNum = Number(b.dataset.ayah);
        this.setPickerSelection(this.pickerSurah, ayahNum);
        const shouldPlay = this.isPlaying;
        this.closeSurahPicker();
        await this.loadSpecificAyah(this.pickerSurah, ayahNum, { autoPlay: shouldPlay });
      }
    });
    document.getElementById('picker-ayah-grid')?.addEventListener('dblclick', async (e) => {
      const b = e.target.closest('.sp-ayah');
      if (b) {
        const ayahNum = Number(b.dataset.ayah);
        this.setPickerSelection(this.pickerSurah, ayahNum);
        const shouldPlay = this.isPlaying;
        this.closeSurahPicker();
        await this.loadSpecificAyah(this.pickerSurah, ayahNum, { autoPlay: shouldPlay });
      }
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

    document.getElementById('sp-goto')?.addEventListener('click', () => document.getElementById('btn-apply-surah-picker')?.click());
    this.buildJuzSelect();
    document.getElementById('picker-juz-select')?.addEventListener('change', (e) => {
      const [s, a] = JUZ_STARTS[Number(e.target.value) - 1] || [1, 1];
      this.setPickerSelection(s, a, true);
    });

    const search = document.getElementById('picker-search-input');
    search?.addEventListener('input', () => this.filterSurahGrid());
    search?.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      if (this.pickerGoto) { document.getElementById('btn-apply-surah-picker')?.click(); return; }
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

    document.getElementById('btn-apply-surah-picker')?.addEventListener('click', async () => {
      const { pickerSurah, pickerAyah } = this;
      const shouldPlay = this.isPlaying;
      this.closeSurahPicker();
      await this.loadSpecificAyah(pickerSurah, pickerAyah, { autoPlay: shouldPlay });
    });
    document.getElementById('btn-play-selected-verse')?.addEventListener('click', async () => {
      const { pickerSurah, pickerAyah } = this;
      this.closeSurahPicker();
      await this.loadSpecificAyah(pickerSurah, pickerAyah, { autoPlay: true });
    });

    const pickerAutoPlay = document.getElementById('picker-auto-play-surah');
    if (pickerAutoPlay) {
      pickerAutoPlay.checked = this.autoPlaySurah;
      pickerAutoPlay.addEventListener('change', async (e) => {
        this.autoPlaySurah = e.target.checked;
        await SettingsModule.setSetting('autoPlaySurah', e.target.checked);
        this.updateAutoplayUI(this.autoPlaySurah);
        this.quranPlayer?.rescheduleNext();
        const isAr = (SettingsModule.getSetting('uiLanguage') || 'ar') === 'ar';
        showToast(T(this.autoPlaySurah ? 'toastContinuousOn' : 'toastContinuousOff'), 'info', 2000);
      });
    }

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
    const states = {
      idle: [T('listen'), PLAY, T('ariaPlayRecitation')],
      loading: [T('audioLoading'), SPIN, T('ariaLoadingRecitation')],
      playing: [T('audioPause'), PAUSE, T('ariaPauseRecitation')],
      paused: [T('audioResume'), PLAY, T('ariaResumeRecitation')]
    };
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

    // Ayah highlight: the verse card mirrors the playback state
    const card = document.querySelector('.quran-card');
    if (card) {
      card.classList.toggle('is-playing', state === 'playing');
      card.classList.toggle('is-paused', state === 'paused');
      card.classList.toggle('is-loading', state === 'loading');
      if (state === 'idle') {
        card.style.setProperty('--audio-progress', '0%');
        this.setBasmalahPlaying(false);
        this.clearQuranWordHighlight();
      }
    }
    const toggle = document.getElementById('verse-play-toggle');
    if (toggle) {
      toggle.innerHTML = state === 'playing' ? PAUSE : (state === 'loading' ? SPIN : PLAY);
      toggle.setAttribute('aria-label', aria);
      toggle.title = aria;
    }
    const chipText = document.getElementById('verse-state-text');
    if (chipText) {
      const lang = SettingsModule.getSetting('uiLanguage') || 'ar';
      const chipLabels = {
        ar: { playing: 'يُتلى الآن', paused: 'متوقف مؤقتاً', loading: 'جارٍ تحميل التلاوة…' },
        en: { playing: 'Now reciting', paused: 'Paused', loading: 'Loading recitation…' },
        fr: { playing: 'Récitation en cours', paused: 'En pause', loading: 'Chargement…' },
        tr: { playing: 'Şimdi okunuyor', paused: 'Duraklatıldı', loading: 'Yükleniyor…' },
        ur: { playing: 'تلاوت جاری ہے', paused: 'وقفہ', loading: 'لوڈ ہو رہا ہے…' },
        id: { playing: 'Sedang dibacakan', paused: 'Dijeda', loading: 'Memuat…' },
        es: { playing: 'Recitando ahora', paused: 'En pausa', loading: 'Cargando…' },
        de: { playing: 'Wird rezitiert', paused: 'Pausiert', loading: 'Lädt…' },
        ru: { playing: 'Сейчас читается', paused: 'Пауза', loading: 'Загрузка…' }
      };
      chipText.textContent = (chipLabels[lang] || chipLabels.en)[state] || '';
      document.getElementById('verse-state-chip')?.setAttribute('data-state', state);
    }
  }

  // ─── THEME LIST & QUICK-LINKS SOURCE (SETTINGS) ─────────────────────────────

  updateThemeListVisibility() {
    const source = SettingsModule.getSetting('bgSource') || 'pixabay_all';
    const box = document.getElementById('bg-presets-container');
    const refreshBtnSettings = document.getElementById('btn-refresh-bg-settings')?.closest('.settings-item');
    const blurSetting = document.getElementById('setting-bg-blur')?.closest('.settings-item');

    // Royal themes list is always visible so the user can easily select Royal Gold or other themes
    if (box) box.style.display = 'flex';

    // Show photo refresh button & blur slider only when using Pixabay photo sources
    const isPhoto = source.startsWith('pixabay_');
    const isCustom = source === 'custom';
    const customBox = document.getElementById('custom-bg-container');
    if (customBox) customBox.style.display = isCustom ? 'flex' : 'none';
    if (refreshBtnSettings) refreshBtnSettings.style.display = isPhoto ? 'flex' : 'none';
    this.updateLoveButton?.();
    const favsBox = document.getElementById('bg-favs-container');
    if (favsBox) favsBox.style.display = isPhoto ? 'flex' : 'none';
    if (blurSetting) blurSetting.style.display = (isPhoto || isCustom) ? 'flex' : 'none';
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
      blurSlider.addEventListener('input', (e) => {
        const val = parseInt(e.target.value, 10) || 0;
        if (blurVal) blurVal.textContent = `${val}px`;
        document.documentElement.style.setProperty('--bg-blur', `${val}px`);
      });
      blurSlider.addEventListener('change', async (e) => {
        await SettingsModule.setSetting('bgBlur', parseInt(e.target.value, 10) || 0);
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

    // 15 & 5-minute pre-prayer reminders
    const soonToggle = document.getElementById('setting-prayer-soon-notification');
    if (soonToggle) {
      soonToggle.checked = SettingsModule.getSetting('prayerSoonNotification') !== false;
      soonToggle.addEventListener('change', async (e) => {
        await SettingsModule.setSetting('prayerSoonNotification', e.target.checked);
        chrome.runtime?.sendMessage?.({ action: 'refreshPrayerAlarms' });
        const isAr = (SettingsModule.getSetting('uiLanguage') || 'ar') === 'ar';
        showToast(T(e.target.checked ? 'toastPrePrayerOn' : 'toastPrePrayerOff'), 'info');
      });
    }
  }

  // ─── GENERAL UI EVENT BINDINGS ──────────────────────────────────────────────

  bindEvents() {
    // Weather widget interactions
    const weatherWidget = document.getElementById('weather-widget');
    const weatherPopover = document.getElementById('weather-popover');
    if (weatherWidget) {
      weatherWidget.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (weatherPopover) {
          const willOpen = weatherPopover.hidden;
          weatherPopover.hidden = !willOpen;
          weatherWidget.setAttribute('aria-expanded', String(willOpen));
          if (willOpen) {
            if (this.weatherData || WeatherModule.currentData) {
              this.renderWeather(this.weatherData || WeatherModule.currentData);
            } else {
              await this.initWeather();
            }
          }
        }
      });
      weatherWidget.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          weatherWidget.click();
        }
      });
      weatherWidget.addEventListener('contextmenu', async (e) => {
        e.preventDefault();
        await this.refreshWeather(true);
      });
    }

    if (weatherPopover) {
      weatherPopover.addEventListener('click', (e) => {
        e.stopPropagation();
      });

      const btnCloseWeather = document.getElementById('btn-close-weather-popover');
      if (btnCloseWeather) {
        btnCloseWeather.addEventListener('click', (e) => {
          e.stopPropagation();
          weatherPopover.hidden = true;
          if (weatherWidget) weatherWidget.setAttribute('aria-expanded', 'false');
        });
      }

      const btnRefreshWeather = document.getElementById('btn-refresh-weather');
      if (btnRefreshWeather) {
        btnRefreshWeather.addEventListener('click', async (e) => {
          e.stopPropagation();
          btnRefreshWeather.classList.add('weather-spinning');
          await this.refreshWeather(true);
          btnRefreshWeather.classList.remove('weather-spinning');
        });
      }
    }

    document.addEventListener('click', (e) => {
      if (weatherPopover && !weatherPopover.hidden) {
        if (weatherWidget && !weatherWidget.contains(e.target) && !weatherPopover.contains(e.target)) {
          weatherPopover.hidden = true;
          weatherWidget.setAttribute('aria-expanded', 'false');
        }
      }
    });

    // Theme Mode Toggle (Sun/Moon button)
    document.getElementById('btn-theme-mode')?.addEventListener('click', () => this.toggleThemeMode());

    // Refresh Pixabay Background
    document.getElementById('btn-refresh-bg')?.addEventListener('click', () => this.refreshPixabayBackground());
    ['btn-love-bg', 'btn-love-float'].forEach((id) => document.getElementById(id)?.addEventListener('click', () => this.toggleLoveBackground()));
    document.getElementById('btn-bg-unfix')?.addEventListener('click', () => this.unpinBackground());
    this.initThemeDropdown();
    this.renderBgFavorites();
    document.getElementById('btn-refresh-bg-settings')?.addEventListener('click', () => this.refreshPixabayBackground());

    // Panel triggers
    document.getElementById('btn-azkar')?.addEventListener('click', () => this.openPanel('azkar-panel'));
    document.getElementById('btn-bookmarks')?.addEventListener('click', () => this.openPanel('bookmarks-panel'));
    document.getElementById('btn-settings')?.addEventListener('click', () => this.openPanel('settings-panel'));
    document.getElementById('btn-settings-bottom')?.addEventListener('click', () => this.openPanel('settings-panel'));
    document.getElementById('btn-share-thawab')?.addEventListener('click', () => this.openShareThawabModal());
    document.getElementById('btn-feedback-extension')?.addEventListener('click', () => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText('moazshaker121@gmail.com').catch(() => {});
      }
      showToast(T('toastFeedbackCopied'), 'info', 3000);
    });

    // Panel close buttons
    document.getElementById('azkar-close')?.addEventListener('click', () => this.closeAllPanels());
    document.getElementById('bookmarks-close')?.addEventListener('click', () => this.closeAllPanels());
    document.getElementById('settings-close')?.addEventListener('click', () => this.closeAllPanels());
    document.getElementById('panel-overlay')?.addEventListener('click', () => this.closeAllPanels());

    // Quran Action buttons
    document.getElementById('btn-audio')?.addEventListener('click', () => this.toggleAudio());
    document.getElementById('verse-play-toggle')?.addEventListener('click', () => this.toggleAudio());
    document.getElementById('quran-arabic-text')?.addEventListener('click', (e) => {
      // Clicking a word jumps the recitation to it (and syncs the tafseer); elsewhere it toggles play/pause
      const w = e.target.closest?.('.qw');
      if (w && !this.isEstimatedReciter()) { this.jumpToQuranWord(w); return; }
      const s = this.currentAudioState;
      if (s === 'playing' || s === 'paused') this.toggleAudio();
    });
    document.getElementById('btn-select-surah')?.addEventListener('click', () => this.openSurahPicker());
    document.getElementById('quran-reference')?.addEventListener('click', () => this.openSurahPicker());
    document.getElementById('audio-autoplay-btn')?.addEventListener('click', () => this.toggleAutoPlaySurah());
    this.initRepeatPanel();
    this.initABPanel();
    document.getElementById('btn-tafseer')?.addEventListener('click', () => this.toggleTafseer());
    document.getElementById('tafseer-source-select')?.addEventListener('change', async (e) => {
      await SettingsModule.setSetting(this.tafseerChoice().key, e.target.value);
      this.loadTafseer();
    });
    document.getElementById('btn-tafseer-close')?.addEventListener('click', () => {
      const drawer = document.getElementById('quran-tafseer-card');
      if (drawer) drawer.style.display = 'none';
      document.getElementById('btn-tafseer')?.classList.remove('active');
    });
    document.getElementById('btn-bookmark')?.addEventListener('click', () => this.toggleCurrentBookmark());
    document.getElementById('btn-share')?.addEventListener('click', () => this.shareVerse());
    document.getElementById('btn-next-verse')?.addEventListener('click', () => this.fetchNextVerse());

    // Audio Player buttons
    document.getElementById('audio-play-pause')?.addEventListener('click', () => this.toggleAudio());

    document.getElementById('audio-close')?.addEventListener('click', () => this.stopAudio());

    // Progress bar seeking
    document.getElementById('audio-progress-bar')?.addEventListener('click', (e) => {
      const bar = e.currentTarget;
      const rect = bar.getBoundingClientRect();
      if (rect.width > 0) {
        const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        this.quranPlayer?.seekToFraction(pct);
      }
    });

    // Azan Voice Test button
    document.getElementById('btn-test-azan')?.addEventListener('click', () => this.toggleAzanPreview());

    // Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
      if (e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || e.repeat) return;
      if (e.key !== 'Escape' && e.target.closest && e.target.closest('button,a,[role="button"],[contenteditable="true"]')) return;

      if (e.key === 'Escape') {
        this.closeAllPanels();
        const customModal = document.getElementById('custom-zikr-modal');
        const whatsNew = document.getElementById('whats-new-modal');
        const quickModal = document.getElementById('quick-link-modal');
        const surahModal = document.getElementById('surah-picker-modal');
        const shareVerseModal = document.getElementById('share-verse-modal');
        if (surahModal) surahModal.style.display = 'none';
        if (shareVerseModal) shareVerseModal.style.display = 'none';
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

  async handleUILanguageChange(lang) {
    await SettingsModule.setSetting('uiLanguage', lang);

    // Synchronize default verse translation with selected UI language
    let targetTranslation = 'ar';
    if (lang === 'en') {
      targetTranslation = 'eng-abdelhaleem';
    } else if (lang === 'fr') {
      targetTranslation = 'fra-hamidullah';
    } else if (lang === 'tr') {
      targetTranslation = 'tur-diyanetisleri';
    } else if (defaultTranslationFor(lang)) {
      targetTranslation = defaultTranslationFor(lang);
    } else {
      // Arabic: pure Arabic with no foreign translation
      targetTranslation = 'ar';
    }

    if (targetTranslation === 'ar') {
      await SettingsModule.setSetting('language', 'ar');
      await SettingsModule.setSetting('translation', 'ar');
      QuranModule.setTranslation(null);
    } else {
      await SettingsModule.setSetting('language', 'translated');
      await SettingsModule.setSetting('translation', targetTranslation);
      QuranModule.setTranslation(targetTranslation);
    }

    // Update the translation selector dropdown in Settings panel
    const langSelect = document.getElementById('setting-language');
    if (langSelect) {
      langSelect.value = targetTranslation;
    }

    // Apply UI translations to all DOM elements
    this.applyUILanguage(lang);
    this.applyBarsVisibility();
    this.startClock();
    this.updatePrayerTimesDisplay();
    this.tickCountdown();
    this.refreshWeather(true);

    // Fetch and re-render current verse translation immediately
    if (this.currentVerse && this.currentVerse.surah) {
      if (targetTranslation === 'ar') {
        this.currentVerse.translation = '';
        this.renderVerse(this.currentVerse);
      } else {
        try {
          const sNum = this.currentVerse.surah.number;
          const aNum = this.currentVerse.numberInSurah;
          const updatedVerse = await QuranModule.fetchAyahBySurah(sNum, aNum, targetTranslation);
          if (updatedVerse) {
            this.currentVerse = updatedVerse;
          }
          this.renderVerse(this.currentVerse);
        } catch (err) {
          console.warn('Could not fetch new verse translation:', err);
          this.renderVerse(this.currentVerse);
        }
      }
    }

    this.applyFontScales();
    showToast(T('toastLangChanged', {}, lang), 'success');
  }

  bindSettingsEvents() {
    // Theme Mode Toggle in Settings
    const toggleDarkBtn = document.getElementById('toggle-dark-mode');
    const toggleLightBtn = document.getElementById('toggle-light-mode');

    toggleDarkBtn?.addEventListener('click', () => this.applyThemeMode('dark'));
    toggleLightBtn?.addEventListener('click', () => this.applyThemeMode('light'));

    this.bindCustomBackground();

    // Background Source Selector (Luxury Royal Gradients / Pixabay Nature / Islamic)
    const bgSourceSelect = document.getElementById('setting-bg-source');
    if (bgSourceSelect) {
      bgSourceSelect.value = SettingsModule.getSetting('bgSource') || 'pixabay_all';
      bgSourceSelect.addEventListener('change', async (e) => {
        const val = e.target.value;
        await SettingsModule.setSetting('bgSource', val);
        this.updateThemeListVisibility();
        await this.applyBackground();
        const isAr = (SettingsModule.getSetting('uiLanguage') || 'ar') === 'ar';
        showToast(T('toastBgSaved'), 'success');
      });
    }

    // UI Language Selector (4 Languages: Arabic, English, French, Turkish)
    const uiLangSelect = document.getElementById('setting-ui-lang');
    if (uiLangSelect) {
      uiLangSelect.value = SettingsModule.getSetting('uiLanguage') || 'ar';
      uiLangSelect.addEventListener('change', async (e) => {
        const lang = e.target.value;
        await this.handleUILanguageChange(lang);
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
          if (this.currentVerse) {
            this.currentVerse.translation = '';
            this.renderVerse(this.currentVerse);
          }
        } else {
          await SettingsModule.setSetting('language', 'translated');
          QuranModule.setTranslation(edition);
          if (this.currentVerse && this.currentVerse.surah) {
            try {
              const updated = await QuranModule.fetchAyahBySurah(
                this.currentVerse.surah.number,
                this.currentVerse.numberInSurah,
                edition
              );
              if (updated && updated.translation) {
                this.currentVerse.translation = updated.translation;
              }
              this.renderVerse(this.currentVerse);
            } catch (err) {
              console.warn('Could not fetch updated translation:', err);
              this.renderVerse(this.currentVerse);
            }
          }
        }
        showToast(T('toastTranslationSaved'), 'success');
      });
    }

    // Reciter Selector (45 Verified Arabic Reciters)
    const reciterSelect = document.getElementById('setting-reciter');
    if (reciterSelect) {
      const reciterId = SettingsModule.getSetting('reciter') || 'ar.alafasy';
      reciterSelect.value = reciterId;
      reciterSelect.addEventListener('change', async (e) => {
        const mappedId = e.target.value;
        const activeLang = SettingsModule.getSetting('uiLanguage') || 'ar';
        await SettingsModule.setSetting('reciter', mappedId);
        QuranModule.setReciter(mappedId);

        // Update reciter display name in the player
        const surahNum = this.currentVerse?.surah?.number || 1;
        const ayahNum = this.currentVerse?.numberInSurah || 1;
        const verseGlobalNum = this.currentVerse?.number || 1;
        const audioInfo = QuranModule.getVerseAudioUrls(mappedId, surahNum, ayahNum, verseGlobalNum, activeLang);
        const reciterNameEl = document.getElementById('audio-reciter-name');
        if (reciterNameEl) reciterNameEl.textContent = audioInfo.reciterName;

        // If audio is actively playing, immediately restart playback with the new reciter's voice
        if (this.isPlaying) {
          await this.playAudioInternal();
        } else {
          if (this.isPaused) this.stopAudio();
          this.preloadNextAyah();
        }
        showToast(T('toastReciterSaved'), 'success');
      });
    }

    // Continue-surah toggle (إكمال السورة تلقائياً)
    const autoPlayToggle = document.getElementById('setting-auto-play-surah');
    if (autoPlayToggle) {
      autoPlayToggle.checked = SettingsModule.getSetting('autoPlaySurah') !== false;
      autoPlayToggle.addEventListener('change', async (e) => {
        this.autoPlaySurah = e.target.checked;
        await SettingsModule.setSetting('autoPlaySurah', e.target.checked);
        this.updateAutoplayUI(this.autoPlaySurah);
        this.quranPlayer?.rescheduleNext();
        const isAr = (SettingsModule.getSetting('uiLanguage') || 'ar') === 'ar';
        showToast(T(this.autoPlaySurah ? 'toastContinuousOn' : 'toastContinuousOff'), 'info', 2000);
      });
    }

    // Memorization Audio Repeat Selector
    const repeatSelect = document.getElementById('setting-audio-repeat');
    if (repeatSelect) {
      this.setRepeatTarget(SettingsModule.getSetting('audioRepeat') || '1', false);
      repeatSelect.addEventListener('change', (e) => {
        this.setRepeatTarget(e.target.value, true);
      });
    }

    // Azan Voice Selector (36 Verified Voices)
    const azanVoiceSelect = document.getElementById('setting-azan-voice');
    if (azanVoiceSelect) {
      azanVoiceSelect.value = SettingsModule.getSetting('azanVoice') || 'qatami';
      azanVoiceSelect.addEventListener('change', async (e) => {
        const activeLang = SettingsModule.getSetting('uiLanguage') || 'ar';
        await SettingsModule.setSetting('azanVoice', e.target.value);
        showToast(T('toastAzanVoiceSaved'), 'success');
      });
    }

    // Calculation Method (12 Methods)
    const calcSelect = document.getElementById('setting-calc-method');
    if (calcSelect) {
      calcSelect.value = SettingsModule.getSetting('calcMethod') || (PrayerModule.isEgyptLocation?.(PrayerModule.userLocation) ? 5 : 4);
      calcSelect.addEventListener('change', async (e) => {
        const methodId = parseInt(e.target.value, 10) || 4;
        await SettingsModule.setSetting('calcMethod', methodId);
        await PrayerModule.setCalculationMethod(methodId);
        const data = await PrayerModule.initPrayer();
        if (data && data.prayerTimes) this.prayerTimings = data.prayerTimes;
        this.updatePrayerTimesDisplay();
        this.tickCountdown();
        if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
          chrome.runtime.sendMessage({ action: 'refreshPrayerAlarms' });
        }
        const isAr = (SettingsModule.getSetting('uiLanguage') || 'ar') === 'ar';
        showToast(T('toastCalcSaved'), 'success');
      });
    }

    // Daylight Saving / Winter-Summer Time Adjustment
    const dstSelect = document.getElementById('setting-dst-mode');
    if (dstSelect) {
      dstSelect.value = SettingsModule.getSetting('dstMode') || PrayerModule.getDstMode() || 'auto';
      dstSelect.addEventListener('change', async (e) => {
        const mode = e.target.value;
        await SettingsModule.setSetting('dstMode', mode);
        await PrayerModule.setDstMode(mode);
        const data = await PrayerModule.initPrayer();
        if (data && data.prayerTimes) this.prayerTimings = data.prayerTimes;
        this.updatePrayerTimesDisplay();
        this.tickCountdown();
        if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
          chrome.runtime.sendMessage({ action: 'refreshPrayerAlarms' });
        }
        const isAr = (SettingsModule.getSetting('uiLanguage') || 'ar') === 'ar';
        showToast(T(mode === 'winter' ? 'toastDstWinter' : mode === 'summer' ? 'toastDstSummer' : 'toastDstAuto'), 'success');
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
      this.tickClock();
      this.updatePrayerTimesDisplay();
    });

    btn24?.addEventListener('click', async () => {
      btn24.classList.add('active');
      btn12.classList.remove('active');
      await SettingsModule.setSetting('timeFormat', '24');
      this.tickClock();
      this.updatePrayerTimesDisplay();
    });

    // Numerals style (Arabic UI only): Arabic-Indic vs Latin digits for clock & prayer times
    const btnNumAr = document.getElementById('toggle-num-ar');
    const btnNumEn = document.getElementById('toggle-num-en');
    const syncNum = () => {
      const latin = SettingsModule.getSetting('numeralStyle') === 'latin';
      btnNumEn?.classList.toggle('active', latin);
      btnNumAr?.classList.toggle('active', !latin);
    };
    syncNum();
    const setNum = async (v) => {
      await SettingsModule.setSetting('numeralStyle', v);
      syncNum();
      this.tickClock();
      this.updatePrayerTimesDisplay();
    };
    btnNumAr?.addEventListener('click', () => setNum('arabic'));
    btnNumEn?.addEventListener('click', () => setNum('latin'));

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
        const bar = document.getElementById('prayer-strip');
        if (bar) bar.style.display = e.target.checked ? '' : 'none';
      });
    }

    // Prayer row: show or hide the times and the names independently (hide both = icons only). Settings only.
    const togglePrayerTimes = document.getElementById('setting-show-prayer-times');
    const togglePrayerNames = document.getElementById('setting-show-prayer-names');
    let prayerPartsChain = Promise.resolve(); // saves run in order so rapid changes can't interleave
    const setPrayerParts = (patch) => {
      prayerPartsChain = prayerPartsChain.then(async () => {
        if ('times' in patch) await SettingsModule.setSetting('showPrayerTimes', patch.times);
        if ('names' in patch) await SettingsModule.setSetting('showPrayerNames', patch.names);
        this.applyPrayerTimesVisibility();
      }).catch(() => {});
      return prayerPartsChain;
    };
    [['setting-show-header', 'showHeader'], ['setting-show-footer', 'showFooter']].forEach(([id, key]) => {
      const el = document.getElementById(id);
      if (!el) return;
      const group = key === 'showHeader' ? 'header' : 'footer';
      el.checked = BAR_ITEMS[group].some((it) => this.isBarItemOn(group, it.key));
      el.addEventListener('change', async (e) => {
        const patch = {};
        BAR_ITEMS[group].forEach((it) => { patch[it.key] = e.target.checked; });
        await this.setBarItems(group, patch);
        if (group === 'footer' && e.target.checked) this.initWeather();
      });
    });
    [['setting-ui-font', 'uiFontScale'], ['setting-verse-font', 'verseFontScale']].forEach(([id, key]) => {
      const el = document.getElementById(id);
      if (!el) return;
      const steps = key === 'uiFontScale' ? UI_FONT_STEPS : VERSE_FONT_STEPS;
      const stepValue = () => steps[parseInt(el.value, 10)] ?? 1;
      const live = () => {
        document.documentElement.style.setProperty(key === 'uiFontScale' ? '--ui-scale' : '--verse-scale', String(stepValue()));
        const out = document.getElementById(id + '-val');
        if (out) out.textContent = fontSizeName(parseInt(el.value, 10));
      };
      el.addEventListener('input', live);
      el.addEventListener('change', async () => {
        await SettingsModule.setSetting(key, stepValue());
        this.applyFontScales();
      });
      document.getElementById(id + '-reset')?.addEventListener('click', async () => {
        await SettingsModule.setSetting(key, 1);
        this.applyFontScales();
      });
    });
    this.applyFontScales();
    document.getElementById('btn-settings-float')?.addEventListener('click', () => this.openPanel('settings-panel'));
    this.applyBarsVisibility();
    togglePrayerTimes?.addEventListener('change', (e) => setPrayerParts({ times: e.target.checked }));
    togglePrayerNames?.addEventListener('change', (e) => setPrayerParts({ names: e.target.checked }));
    this.applyPrayerTimesVisibility();

    // Show Bismillah toggle
    const toggleBismillah = document.getElementById('setting-show-bismillah');
    if (toggleBismillah) {
      toggleBismillah.checked = SettingsModule.getSetting('showBismillah') !== false;
      toggleBismillah.addEventListener('change', async (e) => {
        await SettingsModule.setSetting('showBismillah', e.target.checked);
        this.updateBismillahVisibility();
      });
    }

    // Show Quick Links toggle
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

    // Geolocation detection button (Smart GPS + IP + Timezone fallback)
    const detectBtn = document.getElementById('btn-detect-location');
    const locText = document.getElementById('current-location');
    const citySelect = document.getElementById('setting-city-preset');

    if (citySelect) {
      citySelect.value = SettingsModule.getSetting('cityPreset') || 'auto';
      citySelect.addEventListener('change', async (e) => {
        const val = e.target.value;
        await SettingsModule.setSetting('cityPreset', val);
        const curLang = SettingsModule.getSetting('uiLanguage') || 'ar';
        const isAr = curLang === 'ar';

        if (val === 'auto') {
          if (locText) locText.textContent = T('toastLocDetecting', {}, curLang);
          const loc = await PrayerModule.detectUserLocation(true);
          await SettingsModule.updateSettings({
            latitude: loc.latitude,
            longitude: loc.longitude,
            locationName: `${loc.city} (${loc.country})`
          });
          await this.updateLocationDisplay(curLang);
          const data = await PrayerModule.initPrayer();
          if (data && data.prayerTimes) this.prayerTimings = data.prayerTimes;
          this.updatePrayerTimesDisplay();
          this.tickCountdown();
          this.refreshWeather(true);
          showToast(T('toastLocDetected', { city: localizedPlace(loc, curLang).city }, curLang), 'success');
        } else if (PrayerModule.CITY_PRESETS && PrayerModule.CITY_PRESETS[val]) {
          const preset = PrayerModule.CITY_PRESETS[val];
          await PrayerModule.setLocationPreset(val);
          await SettingsModule.updateSettings({
            latitude: preset.latitude,
            longitude: preset.longitude,
            locationName: `${preset.name} (${preset.country})`,
            calcMethod: preset.method || 5
          });
          const calcSel = document.getElementById('setting-calc-method');
          if (calcSel && preset.method) calcSel.value = preset.method;
          await this.updateLocationDisplay(curLang);
          const data = await PrayerModule.initPrayer();
          if (data && data.prayerTimes) this.prayerTimings = data.prayerTimes;
          this.updatePrayerTimesDisplay();
          this.tickCountdown();
          this.refreshWeather(true);
          showToast(T('toastLocSet', { name: isAr ? preset.name : (preset.nameEn || preset.name) }, curLang), 'success');
        }
      });
    }

    this.bindManualLocation(citySelect);

    if (detectBtn) {
      detectBtn.addEventListener('click', async () => {
        const curLang = SettingsModule.getSetting('uiLanguage') || 'ar';
        const isAr = curLang === 'ar';

        if (locText) locText.textContent = T('toastLocDetecting', {}, curLang);

        try {
          const loc = await PrayerModule.detectUserLocation(true);
          await SettingsModule.updateSettings({
            latitude: loc.latitude,
            longitude: loc.longitude,
            locationName: `${loc.city} (${loc.country})`,
            cityPreset: 'auto'
          });
          if (citySelect) citySelect.value = 'auto';

          const calcSel = document.getElementById('setting-calc-method');
          if (calcSel && loc.isEgypt) {
            calcSel.value = 5;
            await SettingsModule.setSetting('calcMethod', 5);
          }

          await this.updateLocationDisplay(curLang);
          const data = await PrayerModule.initPrayer();
          if (data && data.prayerTimes) this.prayerTimings = data.prayerTimes;
          this.updatePrayerTimesDisplay();
          this.tickCountdown();
          this.refreshWeather(true);

          if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
            chrome.runtime.sendMessage({ action: 'refreshPrayerAlarms' });
          }

          const place = localizedPlace(loc, curLang);
          showToast(T('toastLocDetectedFull', { city: place.city, country: place.country }, curLang), 'success');
        } catch (err) {
          console.error('Location error:', err);
          showToast(T('toastLocFail', {}, curLang), 'error');
        }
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
        const isAr = (SettingsModule.getSetting('uiLanguage') || 'ar') === 'ar';
        showToast(T(e.target.checked ? 'toastNotifOn' : 'toastNotifOff'), 'info');
      });
    }

    // Automatic Azan Sound playback toggle
    const toggleAzanSound = document.getElementById('setting-azan-sound-notification');
    if (toggleAzanSound) {
      toggleAzanSound.checked = SettingsModule.getSetting('azanSoundNotification') !== false;
      toggleAzanSound.addEventListener('change', async (e) => {
        await SettingsModule.setSetting('azanSoundNotification', e.target.checked);
        if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
          chrome.runtime.sendMessage({ action: 'refreshPrayerAlarms' });
        }
        const isAr = (SettingsModule.getSetting('uiLanguage') || 'ar') === 'ar';
        showToast(T(e.target.checked ? 'toastAutoAzanOn' : 'toastAutoAzanOff'), 'info');
      });
    }

    // Azkar Morning & Evening Notification toggle
    const toggleAzkarNotif = document.getElementById('setting-azkar-notification');
    if (toggleAzkarNotif) {
      toggleAzkarNotif.checked = SettingsModule.getSetting('azkarNotification') === true;
      toggleAzkarNotif.addEventListener('change', async (e) => {
        await SettingsModule.setSetting('azkarNotification', e.target.checked);
        // Mirror to local storage and wait for the background worker to reschedule, so the setting survives and takes effect immediately
        try { await chrome.storage.local.set({ azkarNotification: e.target.checked }); } catch {}
        try { await chrome.runtime.sendMessage({ action: 'refreshPrayerAlarms' }); } catch {}
        showToast(T(e.target.checked ? 'toastAzkarOn' : 'toastAzkarOff'), 'info');
      });
    }
  }
}

// Instantiate and start app on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  const app = new AtharApp();
  app.init();
});
