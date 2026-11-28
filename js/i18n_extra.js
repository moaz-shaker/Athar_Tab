/**
 * Athar TAB - Additional UI languages.
 * Each locale only overrides the most visible strings; every missing key
 * transparently falls back to English (see buildExtraLocales).
 */

import { EXTRA_FULL_LOCALES, RUNTIME_LOCALES } from './i18n_full.js';

export const EXTRA_LOCALE_META = {
  ur: { dir: 'rtl', intl: 'ur-PK', translation: 'urd-jalandhry' },
  hi: { dir: 'ltr', intl: 'hi-IN', translation: 'hin-farooq' },
  id: { dir: 'ltr', intl: 'id-ID', translation: 'ind-indonesianminis' },
  es: { dir: 'ltr', intl: 'es-ES', translation: 'spa-cortes' },
  de: { dir: 'ltr', intl: 'de-DE', translation: 'deu-bubenheim' },
  ru: { dir: 'ltr', intl: 'ru-RU', translation: 'rus-kuliev' }
};

const OVERRIDES = {
  ur: {
    weatherToday: 'آج', weatherMore: 'مزید تفصیلات', weatherFeels: 'محسوس',
    labelAzkarNotification: 'اذکار کی اطلاعات (صبح و شام)', labelAutoPlaySurah: 'سورت خودکار مکمل کریں',
    appName: 'اثر ٹیب', hijriSuffix: 'ھ',
    fajr: 'فجر', sunrise: 'طلوعِ آفتاب', dhuhr: 'ظہر', asr: 'عصر', maghrib: 'مغرب', isha: 'عشاء',
    hour: 'گھنٹے', min: 'منٹ', sec: 'سیکنڈ',
    toggleTheme: 'تھیم تبدیل کریں (رات / دن)', refreshBg: 'پس منظر تبدیل کریں',
    whatsNew: 'نیا کیا ہے', settings: 'ترتیبات',
    listen: 'سنیں', surahs: 'سورتیں', autoplay: 'خودکار تلاوت', repeat: 'تکرار',
    tafseer: 'تفسیر', bookmark: 'محفوظ کریں', share: 'شیئر', tafseerTitle: 'تفسیر',
    azkar: 'اذکار', bookmarks: 'محفوظ آیات', azkarTitle: 'اذکار و دعائیں',
    morningTab: 'صبح کے اذکار', eveningTab: 'شام کے اذکار', quranicTab: 'قرآنی دعائیں', customTab: 'میری دعائیں',
    settingsTitle: 'ترتیبات',
    groupLang: 'زبانیں اور ترجمہ', groupAudio: 'قاری اور آڈیو', groupPrayer: 'اوقاتِ نماز اور اذان',
    groupLocation: 'جغرافیائی مقام', groupDisplay: 'ڈسپلے اور انٹرفیس', groupThemes: 'ظاہری شکل اور تھیمز',
    groupNotifications: 'اطلاعات و انتباہات', groupAbout: 'اپڈیٹس اور وسائل',
    labelUiLang: 'انٹرفیس کی زبان', labelTranslation: 'قرآن کا ترجمہ',
    labelThemeMode: 'تھیم موڈ', labelReciter: 'قرآن کے قاری', labelAzanVoice: 'اذان کی آواز',
    labelCalcMethod: 'اوقات نماز کا طریقہ حساب', labelMadhab: 'فقہی مسلک (عصر)',
    labelShowClock: 'گھڑی دکھائیں', labelShowSeconds: 'سیکنڈ دکھائیں', labelShowWeather: 'موسم دکھائیں',
    labelShowQuickLinks: 'فوری لنکس دکھائیں', labelLocation: 'میرا مقام',
    btnDetectLocation: 'مقام خودکار طور پر معلوم کریں',
    darkMode: 'ڈارک موڈ 🌙', lightMode: 'لائٹ موڈ ☀️',
    btnClose: 'بند کریں', btnCancel: 'منسوخ', btnSaveDua: 'دعا محفوظ کریں',
    btnListenDirect: 'ابھی سنیں', btnShowVerse: 'آیت دکھائیں',
    surahPickerTitle: 'سورت اور آیت منتخب کریں',
    noTranslationOption: 'بغیر ترجمہ (صرف عربی)',
    locationDefault: 'مکہ مکرمہ (ڈیفالٹ)', locationDetecting: 'مقام معلوم کیا جا رہا ہے…',
    testAzanTitle: 'اذان کی آواز سنیں'
  },
  hi: {
    weatherToday: 'आज', weatherMore: 'और विवरण', weatherFeels: 'महसूस',
    labelAzkarNotification: 'अज़कार की सूचना (सुबह और शाम)', labelAutoPlaySurah: 'सूरह स्वतः पूरी करें',
    appName: 'असर टैब', hijriSuffix: 'हि.',
    fajr: 'फ़ज्र', sunrise: 'सूर्योदय', dhuhr: 'ज़ुहर', asr: 'अस्र', maghrib: 'मग़रिब', isha: 'इशा',
    hour: 'घंटे', min: 'मिनट', sec: 'सेकंड',
    toggleTheme: 'थीम बदलें (रात / दिन)', refreshBg: 'पृष्ठभूमि बदलें',
    whatsNew: 'नया क्या है', settings: 'सेटिंग्स',
    listen: 'सुनें', surahs: 'सूरतें', autoplay: 'स्वतः तिलावत', repeat: 'दोहराएँ',
    tafseer: 'तफ़्सीर', bookmark: 'सहेजें', share: 'शेयर', tafseerTitle: 'तफ़्सीर',
    azkar: 'अज़कार', bookmarks: 'सहेजी आयतें', azkarTitle: 'अज़कार और दुआएँ',
    morningTab: 'सुबह के अज़कार', eveningTab: 'शाम के अज़कार', quranicTab: 'क़ुरआनी दुआएँ', customTab: 'मेरी दुआएँ',
    settingsTitle: 'सेटिंग्स',
    groupLang: 'भाषाएँ और अनुवाद', groupAudio: 'क़ारी और ऑडियो', groupPrayer: 'नमाज़ के समय और अज़ान',
    groupLocation: 'भौगोलिक स्थान', groupDisplay: 'डिस्प्ले और इंटरफ़ेस', groupThemes: 'रूप और थीम',
    groupNotifications: 'सूचनाएँ और अलर्ट', groupAbout: 'अपडेट और संसाधन',
    labelUiLang: 'इंटरफ़ेस की भाषा', labelTranslation: 'क़ुरआन का अनुवाद',
    labelThemeMode: 'थीम मोड', labelReciter: 'क़ुरआन के क़ारी', labelAzanVoice: 'अज़ान की आवाज़',
    labelCalcMethod: 'नमाज़ के समय की गणना विधि', labelMadhab: 'फ़िक़्ह (अस्र की गणना)',
    labelShowClock: 'घड़ी दिखाएँ', labelShowSeconds: 'सेकंड दिखाएँ', labelShowWeather: 'मौसम दिखाएँ',
    labelShowQuickLinks: 'त्वरित लिंक दिखाएँ', labelLocation: 'मेरा स्थान',
    btnDetectLocation: 'स्थान अपने-आप पहचानें',
    darkMode: 'डार्क मोड 🌙', lightMode: 'लाइट मोड ☀️',
    btnClose: 'बंद करें', btnCancel: 'रद्द करें', btnSaveDua: 'दुआ सहेजें',
    btnListenDirect: 'अभी सुनें', btnShowVerse: 'आयत दिखाएँ',
    surahPickerTitle: 'सूरह और आयत चुनें',
    noTranslationOption: 'बिना अनुवाद (केवल अरबी)',
    locationDefault: 'मक्का (डिफ़ॉल्ट)', locationDetecting: 'स्थान पहचाना जा रहा है…',
    testAzanTitle: 'अज़ान की आवाज़ सुनें',
    subTime: 'समय और अंक', subPrayer: 'नमाज़ पट्टी', subVerse: 'आयतें और फ़ॉन्ट', subHeader: 'ऊपरी पट्टी', subFooter: 'निचली पट्टी',
    subLinks: 'त्वरित लिंक', subWeather: 'मौसम',
    subHeaderHint: 'चुनें कि ऊपर क्या दिखे — पूरी पट्टी दिखाए बिना सिर्फ़ एक बटन भी चालू कर सकते हैं।',
    subFooterHint: 'चुनें कि नीचे क्या दिखे — जैसे मौसम या नया क्या है — पूरी पट्टी दिखाए बिना।',
    barItemDates: 'हिजरी और ग्रेगोरियन तारीख़', barItemTheme: 'डार्क / लाइट मोड बटन', barItemRefresh: 'पृष्ठभूमि बदलने का बटन',
    barItemLove: 'दिल का बटन (पृष्ठभूमि पक्की करें)', barItemWhatsNew: 'नया क्या है बटन', barItemSupport: 'सहयोग और योगदानकर्ता बटन',
    barItemShare: 'सवाब शेयर बटन', barItemQuick: 'अज़कार और सहेजी आयतों के बटन', barItemWeather: 'मौसम',
    welcomeGuideBtn: 'शुरुआती गाइड',
    wnGotIt: 'समझ गया', wnSub: 'इस संस्करण की सभी नई बातें'
  },
  id: {
    weatherToday: 'Hari ini', weatherMore: 'Detail lainnya', weatherFeels: 'Terasa',
    labelAzkarNotification: 'Pengingat Dzikir Pagi & Petang', labelAutoPlaySurah: 'Tilawah Berkelanjutan',
    appName: 'Athar TAB', hijriSuffix: 'H',
    fajr: 'Subuh', sunrise: 'Terbit', dhuhr: 'Zuhur', asr: 'Asar', maghrib: 'Magrib', isha: 'Isya',
    hour: 'Jam', min: 'Menit', sec: 'Detik',
    toggleTheme: 'Ganti Tema (Gelap / Terang)', refreshBg: 'Ganti Foto Latar',
    whatsNew: 'Yang Baru', settings: 'Pengaturan',
    listen: 'Dengarkan', surahs: 'Surah', autoplay: 'Putar Otomatis', repeat: 'Ulangi',
    tafseer: 'Tafsir', bookmark: 'Tandai', share: 'Bagikan', tafseerTitle: 'Tafsir',
    azkar: 'Dzikir', bookmarks: 'Penanda', azkarTitle: 'Dzikir & Doa',
    morningTab: 'Dzikir Pagi', eveningTab: 'Dzikir Petang', quranicTab: 'Doa Al-Qur’an', customTab: 'Doa Saya',
    settingsTitle: 'Pengaturan',
    groupLang: 'Bahasa & Terjemahan', groupAudio: 'Qari & Audio', groupPrayer: 'Waktu Shalat & Adzan',
    groupLocation: 'Lokasi Geografis', groupDisplay: 'Tampilan & Antarmuka', groupThemes: 'Tampilan & Tema',
    groupNotifications: 'Notifikasi & Peringatan', groupAbout: 'Pembaruan & Sumber Daya',
    labelUiLang: 'Bahasa Antarmuka', labelTranslation: 'Terjemahan Al-Qur’an',
    labelThemeMode: 'Mode Tema', labelReciter: 'Qari Al-Qur’an', labelAzanVoice: 'Suara Adzan',
    labelCalcMethod: 'Metode Perhitungan Waktu Shalat', labelMadhab: 'Mazhab (Perhitungan Asar)',
    labelShowClock: 'Tampilkan Jam', labelShowSeconds: 'Tampilkan Detik', labelShowWeather: 'Tampilkan Cuaca',
    labelShowQuickLinks: 'Tampilkan Tautan Cepat', labelLocation: 'Lokasi Saya',
    btnDetectLocation: 'Deteksi Lokasi Otomatis',
    darkMode: 'Mode Gelap 🌙', lightMode: 'Mode Terang ☀️',
    btnClose: 'Tutup', btnCancel: 'Batal', btnSaveDua: 'Simpan Doa',
    btnListenDirect: 'Dengarkan Sekarang', btnShowVerse: 'Tampilkan Ayat',
    surahPickerTitle: 'Pilih Surah & Ayat',
    noTranslationOption: 'Tanpa Terjemahan (Arab Saja)',
    locationDefault: 'Makkah (Bawaan)', locationDetecting: 'Mendeteksi lokasi…',
    testAzanTitle: 'Dengarkan Suara Adzan'
  },
  es: {
    weatherToday: 'Hoy', weatherMore: 'Más detalles', weatherFeels: 'Sensación',
    labelAzkarNotification: 'Alertas de Azkar de mañana y tarde', labelAutoPlaySurah: 'Recitación continua',
    appName: 'Athar TAB', hijriSuffix: 'H',
    fajr: 'Fayr', sunrise: 'Amanecer', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Magrib', isha: 'Isha',
    hour: 'Horas', min: 'Minutos', sec: 'Segundos',
    toggleTheme: 'Cambiar tema (Oscuro / Claro)', refreshBg: 'Cambiar fondo',
    whatsNew: 'Novedades', settings: 'Ajustes',
    listen: 'Escuchar', surahs: 'Suras', autoplay: 'Reproducción automática', repeat: 'Repetir',
    tafseer: 'Tafsir', bookmark: 'Guardar', share: 'Compartir', tafseerTitle: 'Tafsir (Exégesis)',
    azkar: 'Azkar', bookmarks: 'Marcadores', azkarTitle: 'Azkar y súplicas',
    morningTab: 'Azkar de la mañana', eveningTab: 'Azkar de la tarde', quranicTab: 'Duas coránicas', customTab: 'Mis duas',
    settingsTitle: 'Ajustes',
    groupLang: 'Idiomas y traducción', groupAudio: 'Recitador y audio', groupPrayer: 'Horarios de oración y Azan',
    groupLocation: 'Ubicación geográfica', groupDisplay: 'Pantalla e interfaz', groupThemes: 'Apariencia y temas',
    groupNotifications: 'Notificaciones y alertas', groupAbout: 'Actualizaciones y recursos',
    labelUiLang: 'Idioma de la interfaz', labelTranslation: 'Traducción del Corán',
    labelThemeMode: 'Modo del tema', labelReciter: 'Recitador del Corán', labelAzanVoice: 'Voz del Azan',
    labelCalcMethod: 'Método de cálculo de oración', labelMadhab: 'Escuela jurídica (Asr)',
    labelShowClock: 'Mostrar reloj', labelShowSeconds: 'Mostrar segundos', labelShowWeather: 'Mostrar el tiempo',
    labelShowQuickLinks: 'Mostrar accesos rápidos', labelLocation: 'Mi ubicación',
    btnDetectLocation: 'Detectar ubicación automáticamente',
    darkMode: 'Modo oscuro 🌙', lightMode: 'Modo claro ☀️',
    btnClose: 'Cerrar', btnCancel: 'Cancelar', btnSaveDua: 'Guardar dua',
    btnListenDirect: 'Escuchar ahora', btnShowVerse: 'Mostrar aleya',
    surahPickerTitle: 'Seleccionar sura y aleya',
    noTranslationOption: 'Sin traducción (solo árabe)',
    locationDefault: 'La Meca (predeterminado)', locationDetecting: 'Detectando ubicación…',
    testAzanTitle: 'Probar voz del Azan'
  },
  de: {
    weatherToday: 'Heute', weatherMore: 'Mehr Details', weatherFeels: 'Gefühlt',
    labelAzkarNotification: 'Erinnerungen an Morgen- & Abend-Adhkar', labelAutoPlaySurah: 'Fortlaufende Rezitation',
    appName: 'Athar TAB', hijriSuffix: 'n. d. H.',
    fajr: 'Fadschr', sunrise: 'Sonnenaufgang', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Ischa',
    hour: 'Stunden', min: 'Minuten', sec: 'Sekunden',
    toggleTheme: 'Design wechseln (Dunkel / Hell)', refreshBg: 'Hintergrund ändern',
    whatsNew: 'Neuigkeiten', settings: 'Einstellungen',
    listen: 'Anhören', surahs: 'Suren', autoplay: 'Automatisch abspielen', repeat: 'Wiederholen',
    tafseer: 'Tafsir', bookmark: 'Merken', share: 'Teilen', tafseerTitle: 'Tafsir (Exegese)',
    azkar: 'Adhkar', bookmarks: 'Lesezeichen', azkarTitle: 'Adhkar & Bittgebete',
    morningTab: 'Morgen-Adhkar', eveningTab: 'Abend-Adhkar', quranicTab: 'Koranische Duas', customTab: 'Meine Duas',
    settingsTitle: 'Einstellungen',
    groupLang: 'Sprachen & Übersetzung', groupAudio: 'Rezitator & Audio', groupPrayer: 'Gebetszeiten & Adhan',
    groupLocation: 'Geografischer Standort', groupDisplay: 'Anzeige & Oberfläche', groupThemes: 'Erscheinungsbild & Designs',
    groupNotifications: 'Benachrichtigungen & Hinweise', groupAbout: 'Updates & Ressourcen',
    labelUiLang: 'Oberflächensprache', labelTranslation: 'Koranübersetzung',
    labelThemeMode: 'Designmodus', labelReciter: 'Koranrezitator', labelAzanVoice: 'Adhan-Stimme',
    labelCalcMethod: 'Berechnungsmethode der Gebetszeiten', labelMadhab: 'Rechtsschule (Asr)',
    labelShowClock: 'Uhr anzeigen', labelShowSeconds: 'Sekunden anzeigen', labelShowWeather: 'Wetter anzeigen',
    labelShowQuickLinks: 'Schnellzugriffe anzeigen', labelLocation: 'Mein Standort',
    btnDetectLocation: 'Standort automatisch erkennen',
    darkMode: 'Dunkelmodus 🌙', lightMode: 'Hellmodus ☀️',
    btnClose: 'Schließen', btnCancel: 'Abbrechen', btnSaveDua: 'Dua speichern',
    btnListenDirect: 'Jetzt anhören', btnShowVerse: 'Vers anzeigen',
    surahPickerTitle: 'Sure & Vers auswählen',
    noTranslationOption: 'Keine Übersetzung (nur Arabisch)',
    locationDefault: 'Mekka (Standard)', locationDetecting: 'Standort wird ermittelt…',
    testAzanTitle: 'Adhan-Stimme testen'
  },
  ru: {
    weatherToday: 'Сегодня', weatherMore: 'Подробнее', weatherFeels: 'Ощущается',
    labelAzkarNotification: 'Напоминания об утренних и вечерних азкарах', labelAutoPlaySurah: 'Непрерывное чтение',
    appName: 'Athar TAB', hijriSuffix: 'г. х.',
    fajr: 'Фаджр', sunrise: 'Восход', dhuhr: 'Зухр', asr: 'Аср', maghrib: 'Магриб', isha: 'Иша',
    hour: 'Часы', min: 'Минуты', sec: 'Секунды',
    toggleTheme: 'Сменить тему (тёмная / светлая)', refreshBg: 'Сменить фон',
    whatsNew: 'Что нового', settings: 'Настройки',
    listen: 'Слушать', surahs: 'Суры', autoplay: 'Автовоспроизведение', repeat: 'Повтор',
    tafseer: 'Тафсир', bookmark: 'В закладки', share: 'Поделиться', tafseerTitle: 'Тафсир (толкование)',
    azkar: 'Азкары', bookmarks: 'Закладки', azkarTitle: 'Азкары и мольбы',
    morningTab: 'Утренние азкары', eveningTab: 'Вечерние азкары', quranicTab: 'Коранические дуа', customTab: 'Мои дуа',
    settingsTitle: 'Настройки',
    groupLang: 'Языки и перевод', groupAudio: 'Чтец и аудио', groupPrayer: 'Время намаза и азан',
    groupLocation: 'Географическое положение', groupDisplay: 'Экран и интерфейс', groupThemes: 'Оформление и темы',
    groupNotifications: 'Уведомления и оповещения', groupAbout: 'Обновления и ресурсы',
    labelUiLang: 'Язык интерфейса', labelTranslation: 'Перевод Корана',
    labelThemeMode: 'Режим темы', labelReciter: 'Чтец Корана', labelAzanVoice: 'Голос азана',
    labelCalcMethod: 'Метод расчёта времени намаза', labelMadhab: 'Мазхаб (расчёт Аср)',
    labelShowClock: 'Показывать часы', labelShowSeconds: 'Показывать секунды', labelShowWeather: 'Показывать погоду',
    labelShowQuickLinks: 'Показывать быстрые ссылки', labelLocation: 'Моё местоположение',
    btnDetectLocation: 'Определить местоположение автоматически',
    darkMode: 'Тёмная тема 🌙', lightMode: 'Светлая тема ☀️',
    btnClose: 'Закрыть', btnCancel: 'Отмена', btnSaveDua: 'Сохранить дуа',
    btnListenDirect: 'Слушать сейчас', btnShowVerse: 'Показать аят',
    surahPickerTitle: 'Выбор суры и аята',
    noTranslationOption: 'Без перевода (только арабский)',
    locationDefault: 'Мекка (по умолчанию)', locationDetecting: 'Определение местоположения…',
    testAzanTitle: 'Прослушать голос азана'
  }
};

/**
 * Build full dictionaries by layering overrides on the English base.
 * Nested option maps (themeNames, etc.) are inherited from English.
 */
export function buildExtraLocales(baseEn) {
  const out = {};
  for (const [code, meta] of Object.entries(EXTRA_LOCALE_META)) {
    out[code] = { ...baseEn, ...OVERRIDES[code], ...(EXTRA_FULL_LOCALES[code] || {}), ...(RUNTIME_LOCALES[code] || {}), dir: meta.dir };
  }
  return out;
}

export function intlLocale(lang) {
  if (EXTRA_LOCALE_META[lang]) return EXTRA_LOCALE_META[lang].intl;
  return lang === 'fr' ? 'fr-FR' : lang === 'tr' ? 'tr-TR' : 'en-US';
}

export function defaultTranslationFor(lang) {
  if (EXTRA_LOCALE_META[lang]) return EXTRA_LOCALE_META[lang].translation;
  return null;
}
