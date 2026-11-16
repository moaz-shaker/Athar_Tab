/**
 * Athar TAB - Complete locale data.
 *
 * 1) EXTRA_FULL  : the settings/modal strings that the five extra UI languages
 *                  (ur, id, es, de, ru) were previously missing. Order of every
 *                  array is [ur, id, es, de, ru].
 * 2) RUNTIME     : toasts, labels and dynamic phrases that used to be hard-coded
 *                  in app.js. Order of every array is
 *                  [ar, en, fr, tr, ur, id, es, de, ru].
 *
 * Placeholders: {n} {name} {theme} {c}
 */

const EXTRA_ORDER = ['ur', 'id', 'es', 'de', 'ru'];
const RUNTIME_ORDER = ['ar', 'en', 'fr', 'tr', 'ur', 'id', 'es', 'de', 'ru'];

const EXTRA_FULL = {
  weatherTooltipFeels: ['محسوس:', 'Terasa:', 'Sensación:', 'Gefühlt:', 'Ощущается:'],
  weatherTooltipHum: ['نمی', 'Kelembapan', 'Humedad', 'Luftfeuchtigkeit', 'Влажность'],
  weatherTooltipWind: ['ہوا', 'Angin', 'Viento', 'Wind', 'Ветер'],
  weatherTooltipUv: ['UV انڈیکس', 'Indeks UV', 'Índice UV', 'UV-Index', 'УФ-индекс'],
  weatherTooltipVis: ['مرئیت', 'Jarak pandang', 'Visibilidad', 'Sichtweite', 'Видимость'],
  weatherTooltipPressure: ['دباؤ', 'Tekanan', 'Presión', 'Luftdruck', 'Давление'],
  weatherTooltipPeriod: ['وقت', 'Periode', 'Periodo', 'Zeitraum', 'Период'],
  weatherLiveSource: ['براہِ راست موسم • WeatherAPI', 'Cuaca langsung • WeatherAPI', 'Clima en vivo • WeatherAPI', 'Live-Wetter • WeatherAPI', 'Погода онлайн • WeatherAPI'],
  weatherAutoRefresh: ['خودکار تازہ کاری', 'Perbarui otomatis', 'Actualización automática', 'Automatisch aktualisieren', 'Автообновление'],
  shareThawab: ['ثواب شیئر کریں', 'Bagikan Pahala', 'Compartir recompensa', 'Belohnung teilen', 'Поделиться наградой'],
  support: ['تعاون کریں', 'Dukung', 'Apoyar', 'Unterstützen', 'Поддержать'],
  addDuaBtn: ['شامل کریں', 'Tambah', 'Añadir', 'Hinzufügen', 'Добавить'],
  addFirstDua: ['+ اپنی پہلی دعا شامل کریں', '+ Tambahkan doa pertama Anda', '+ Añade tu primera dua', '+ Erstes Dua hinzufügen', '+ Добавьте первую дуа'],
  bookmarksTitle: ['محفوظ آیات', 'Markah', 'Marcadores', 'Lesezeichen', 'Закладки'],
  bookmarksEmptyTitle: ['ابھی کوئی آیت محفوظ نہیں', 'Belum ada ayat yang ditandai', 'Aún no hay aleyas guardadas', 'Noch keine Verse gespeichert', 'Пока нет сохранённых аятов'],
  bookmarksEmptyDesc: ['کسی بھی آیت پر محفوظ کرنے کا بٹن دبائیں تاکہ وہ یہاں نظر آئے۔', 'Klik ikon markah pada ayat mana pun untuk menyimpannya di sini.', 'Pulsa el icono de marcador en cualquier aleya para guardarla aquí.', 'Tippe bei einem Vers auf das Lesezeichen, um ihn hier zu speichern.', 'Нажмите на значок закладки у любого аята, чтобы сохранить его здесь.'],
  labelBgSource: ['پس منظر کی قسم اور ماخذ', 'Jenis & sumber latar', 'Tipo y fuente del fondo', 'Hintergrundtyp & Quelle', 'Тип и источник фона'],
  labelBgBlur: ['پس منظر دھندلا کریں', 'Buramkan latar', 'Desenfoque del fondo', 'Hintergrund-Unschärfe', 'Размытие фона'],
  labelBgPreset: ['شاہی تھیمز (گریڈینٹ)', 'Tema Kerajaan (Gradasi)', 'Temas reales (degradados)', 'Königliche Designs (Verläufe)', 'Королевские темы (градиенты)'],
  btnRefreshBgSettings: ['پس منظر ابھی بدلیں', 'Ganti latar sekarang', 'Cambiar fondo ahora', 'Hintergrund jetzt ändern', 'Сменить фон сейчас'],
  labelAudioRepeat: ['تلاوت کی تکرار (حفظ کے لیے)', 'Ulangi bacaan (untuk menghafal)', 'Repetición de recitación (memorización)', 'Rezitation wiederholen (Auswendiglernen)', 'Повтор чтения (для заучивания)'],
  labelSoonAlert: ['نماز سے پہلے اطلاع (15 اور 5 منٹ قبل)', 'Pengingat sebelum salat (15 & 5 menit)', 'Avisos antes de la oración (15 y 5 min)', 'Erinnerung vor dem Gebet (15 & 5 Min.)', 'Напоминание перед намазом (за 15 и 5 мин)'],
  labelPrayerAlert: ['نماز کے وقت کی اطلاع', 'Notifikasi waktu salat', 'Notificación de la hora de oración', 'Benachrichtigung zur Gebetszeit', 'Уведомление о времени намаза'],
  labelAzanSound: ['وقت ہوتے ہی براؤزر میں اذان خود بخود چلائیں', 'Putar suara azan otomatis di browser', 'Reproducir el azan automáticamente en el navegador', 'Adhan automatisch im Browser abspielen', 'Автоматически воспроизводить азан в браузере'],
  labelTimeFormat: ['وقت کا انداز', 'Format waktu', 'Formato de hora', 'Zeitformat', 'Формат времени'],
  labelShowCountdown: ['اگلی نماز کا الٹی گنتی دکھائیں', 'Tampilkan hitung mundur salat berikutnya', 'Mostrar cuenta atrás de la próxima oración', 'Countdown zum nächsten Gebet anzeigen', 'Показывать обратный отсчёт до следующего намаза'],
  labelShowPrayerBar: ['اوقاتِ نماز کی پٹی دکھائیں', 'Tampilkan bilah waktu salat', 'Mostrar barra de horarios de oración', 'Gebetszeiten-Leiste anzeigen', 'Показывать панель времени намазов'],
  labelShowBismillah: ['آیات میں بسم اللہ دکھائیں', 'Tampilkan Basmalah pada ayat', 'Mostrar la Basmala en las aleyas', 'Basmala bei Versen anzeigen', 'Показывать басмалу в аятах'],
  labelWeatherUnit: ['درجہ حرارت کی اکائی', 'Satuan suhu', 'Unidad de temperatura', 'Temperatureinheit', 'Единицы температуры'],
  labelQuickLinksSource: ['فوری روابط کا ماخذ', 'Sumber tautan cepat', 'Origen de accesos rápidos', 'Quelle der Schnellzugriffe', 'Источник быстрых ссылок'],
  labelAutoVerse: ['ہر نئے ٹیب پر نئی آیت', 'Ayat baru di setiap tab baru', 'Nueva aleya en cada pestaña', 'Neuer Vers bei jedem neuen Tab', 'Новый аят на каждой новой вкладке'],
  aboutBrand: ['اثر ٹیب', 'Athar TAB', 'Athar TAB', 'Athar TAB', 'Athar TAB'],
  aboutVersion: ['ورژن 1.1.5', 'Versi 1.1.5', 'Versión 1.1.5', 'Version 1.1.5', 'Версия 1.1.5'],
  aboutDesc: [
    'ایک منفرد اسلامی نیا ٹیب جو ہر ٹیب پر قرآنی آیت، درست اوقاتِ نماز، روزانہ اذکار اور دلنشین تلاوت پیش کرتا ہے۔',
    'Dasbor tab baru Islami yang menghadirkan ayat Al-Qur’an di setiap tab, lengkap dengan waktu salat akurat, zikir harian, dan lantunan merdu.',
    'Una pestaña nueva islámica que te inspira con una aleya del Corán en cada pestaña, con horarios de oración precisos, adhkar diarios y recitaciones serenas.',
    'Ein besonderes islamisches Neuer-Tab-Dashboard mit einem Koranvers auf jedem Tab, genauen Gebetszeiten, täglichen Adhkar und wohltuenden Rezitationen.',
    'Особая исламская новая вкладка: аят Корана на каждой вкладке, точное время намазов, ежедневные азкары и умиротворяющее чтение.'
  ],
  shareVerseModalTitle: ['آیتِ کریمہ شیئر کریں', 'Bagikan Ayat Suci', 'Compartir la aleya sagrada', 'Heiligen Vers teilen', 'Поделиться священным аятом'],
  btnCopyVerse: ['آیت کاپی کریں', 'Salin ayat', 'Copiar aleya', 'Vers kopieren', 'Скопировать аят'],
  btnShareVerseSystem: ['سسٹم کے ذریعے شیئر', 'Bagikan lewat sistem', 'Compartir con el sistema', 'Über System teilen', 'Поделиться через систему'],
  shareModalTitle: ['ثواب پھیلائیں', 'Sebarkan kebaikan — bagikan pahala', 'Comparte la recompensa — difunde el bien', 'Belohnung teilen — Gutes verbreiten', 'Поделитесь наградой — распространяйте добро'],
  shareModalHadith: [
    '«جس نے کسی کو بھلائی کی راہ دکھائی اسے کرنے والے کے برابر اجر ملے گا۔» [صحیح مسلم]',
    '“Barang siapa menunjukkan kepada kebaikan, ia mendapat pahala seperti pelakunya.” [HR. Muslim]',
    '«Quien guía hacia el bien tendrá una recompensa como la de quien lo hace.» [Sahih Muslim]',
    '„Wer zum Guten anleitet, erhält die gleiche Belohnung wie der, der es tut.“ [Sahih Muslim]',
    '«Кто указал на благое, тому награда, как тому, кто это совершил». [Сахих Муслим]'
  ],
  shareModalIntro: [
    'قرآن اور روزانہ اذکار پھیلانے میں حصہ لیں تاکہ ہر پڑھنے اور ذکر کرنے والے کے بدلے آپ کو صدقۂ جاریہ ملے۔',
    'Ikut menyebarkan Al-Qur’an dan zikir harian agar mendapat pahala jariyah dari setiap orang yang membaca atau berzikir.',
    'Ayuda a difundir el Sagrado Corán y las súplicas diarias para ganar una recompensa continua (sadaqa yariya).',
    'Hilf mit, den Heiligen Koran und tägliche Bittgebete zu verbreiten, und erhalte fortlaufende Belohnung (Sadaqa Dschariya).',
    'Помогайте распространять Священный Коран и ежедневные азкары — это непрерывная милостыня (садака джария).'
  ],
  shareLinkLabel: ['ایکسٹینشن کا لنک:', 'Tautan ekstensi:', 'Enlace de la extensión:', 'Link der Erweiterung:', 'Ссылка на расширение:'],
  btnCopyLink: ['لنک کاپی کریں', 'Salin tautan', 'Copiar enlace', 'Link kopieren', 'Скопировать ссылку'],
  supportModalTitle: ['اثر ٹیب منصوبے کی معاونت کریں', 'Dukung proyek Athar TAB', 'Apoya el proyecto Athar TAB', 'Athar-TAB-Projekt unterstützen', 'Поддержите проект Athar TAB'],
  supportModalDesc: [
    'اثر ٹیب مکمل مفت اور اشتہارات سے پاک اسلامی منصوبہ ہے جو صدقۂ جاریہ کے طور پر پیش کیا گیا ہے۔ آپ کا تعاون سرورز اور نئی خصوصیات میں مدد دیتا ہے۔',
    'Athar TAB adalah proyek Islami yang sepenuhnya gratis dan bebas iklan sebagai sedekah jariyah. Dukungan Anda membantu biaya server dan pengembangan fitur.',
    'Athar TAB es un proyecto islámico totalmente gratuito y sin anuncios, dedicado como sadaqa yariya. Tu apoyo ayuda con los servidores y nuevas funciones.',
    'Athar TAB ist ein völlig kostenloses, werbefreies islamisches Projekt als fortlaufende Sadaqa. Deine Unterstützung hilft bei Servern und neuen Funktionen.',
    'Athar TAB — полностью бесплатный проект без рекламы, созданный как садака джария. Ваша поддержка помогает с серверами и развитием.'
  ],
  surahPickerSearch: ['سورت کا نام تلاش کریں (مثلاً: البقرہ، الکہف، یٰس)...', 'Cari surah (mis. Al-Baqarah, Al-Kahf, Yasin)...', 'Busca una sura (p. ej., Al-Baqara, Al-Kahf, Yasin)...', 'Sure suchen (z. B. Al-Baqara, Al-Kahf, Yasin)...', 'Поиск суры (напр., Аль-Бакара, Аль-Кахф, Ясин)...'],
  pickerAutoplay: ['مسلسل تلاوت', 'Bacaan berkelanjutan', 'Recitación continua', 'Fortlaufende Rezitation', 'Непрерывное чтение'],
  customZikrTitle: ['اپنا ذکر یا دعا شامل کریں', 'Tambah zikir / doa pribadi', 'Añadir dua / dhikr personal', 'Eigenes Dua / Dhikr hinzufügen', 'Добавить своё дуа / зикр'],
  customZikrTextPlaceholder: ['وہ ذکر یا دعا لکھیں جس پر آپ مداومت چاہتے ہیں...', 'Tulis zikir atau doa yang ingin Anda rutinkan...', 'Escribe la dua o el dhikr que quieres mantener...', 'Schreibe das Dua oder Dhikr, das du pflegen möchtest...', 'Введите текст дуа или зикра, который хотите повторять...'],
  customZikrCountPlaceholder: ['تعداد', 'Jumlah', 'Cantidad', 'Anzahl', 'Количество'],
  customZikrRefPlaceholder: ['مثال: رزق / آسانی کی دعا', 'mis. Doa rezeki / kemudahan', 'p. ej., Dua por sustento / facilidad', 'z. B. Dua für Versorgung / Erleichterung', 'напр., Дуа о достатке / облегчении'],
  whatsNewTitle: ['اثر ٹیب میں نیا کیا ہے', 'Yang baru di Athar TAB', 'Novedades de Athar TAB', 'Neues in Athar TAB', 'Что нового в Athar TAB'],
  locationDetected: ['مقام درست طور پر معلوم ہو گیا', 'Lokasi terdeteksi dengan akurat', 'Ubicación detectada con precisión', 'Standort genau ermittelt', 'Местоположение определено точно'],
  locationUnsupported: ['اس براؤزر میں مقام کی سہولت دستیاب نہیں', 'Geolokasi tidak didukung di browser ini', 'La geolocalización no es compatible con este navegador', 'Standortbestimmung wird in diesem Browser nicht unterstützt', 'Геолокация не поддерживается в этом браузере'],
  langOptgroups: [
    ['انگریزی تراجم', 'یورپی زبانیں', 'ایشیائی اور افریقی زبانیں'],
    ['Terjemahan Inggris', 'Bahasa Eropa', 'Bahasa Asia & Afrika'],
    ['Traducciones al inglés', 'Idiomas europeos', 'Idiomas asiáticos y africanos'],
    ['Englische Übersetzungen', 'Europäische Sprachen', 'Asiatische & afrikanische Sprachen'],
    ['Английские переводы', 'Европейские языки', 'Азиатские и африканские языки']
  ],
  repeatOptions: [
    { 1: 'ایک بار (تکرار نہیں)', 3: '3 بار', 5: '5 بار', 10: '10 بار', infinite: 'لامحدود تکرار (حفظ موڈ)' },
    { 1: 'Sekali (tanpa ulang)', 3: '3 kali', 5: '5 kali', 10: '10 kali', infinite: 'Ulang tanpa batas (mode hafalan)' },
    { 1: 'Una vez (sin repetir)', 3: '3 veces', 5: '5 veces', 10: '10 veces', infinite: 'Repetición infinita (modo memorización)' },
    { 1: 'Einmal (keine Wiederholung)', 3: '3-mal', 5: '5-mal', 10: '10-mal', infinite: 'Endlos wiederholen (Lernmodus)' },
    { 1: 'Один раз (без повтора)', 3: '3 раза', 5: '5 раз', 10: '10 раз', infinite: 'Бесконечный повтор (режим заучивания)' }
  ],
  calcMethodOptions: [
    { 1: 'اسلامی علوم یونیورسٹی، کراچی', 2: 'اسلامک سوسائٹی آف نارتھ امریکہ (ISNA)', 3: 'مسلم ورلڈ لیگ', 4: 'جامعہ ام القریٰ، مکہ', 5: 'مصری ادارۂ سروے', 8: 'خلیجی خطہ', 9: 'کویت (وزارتِ اوقاف)', 10: 'قطر (وزارتِ اوقاف)', 11: 'مجلس اگاما اسلام سنگاپورا', 12: 'یونین آرگنائزیشن اسلامک ڈی فرانس', 13: 'دیانت، ترکی', 14: 'روسی مسلمانوں کی روحانی انتظامیہ' },
    { 1: 'Universitas Ilmu Islam, Karachi', 2: 'Islamic Society of North America (ISNA)', 3: 'Liga Muslim Dunia', 4: 'Universitas Ummul Qura, Makkah', 5: 'Otoritas Survei Umum Mesir', 8: 'Kawasan Teluk', 9: 'Kuwait (Kementerian Wakaf)', 10: 'Qatar (Kementerian Wakaf)', 11: 'Majlis Ugama Islam Singapura', 12: 'Union des Organisations Islamiques de France', 13: 'Diyanet İşleri Başkanlığı, Turki', 14: 'Administrasi Spiritual Muslim Rusia' },
    { 1: 'Universidad de Ciencias Islámicas, Karachi', 2: 'Sociedad Islámica de Norteamérica (ISNA)', 3: 'Liga Musulmana Mundial', 4: 'Universidad Umm Al-Qura, La Meca', 5: 'Autoridad General Egipcia de Topografía', 8: 'Región del Golfo', 9: 'Kuwait (Ministerio de Awqaf)', 10: 'Catar (Ministerio de Awqaf)', 11: 'Majlis Ugama Islam Singapura', 12: 'Unión de Organizaciones Islámicas de Francia', 13: 'Diyanet İşleri Başkanlığı, Turquía', 14: 'Administración Espiritual de los Musulmanes de Rusia' },
    { 1: 'Universität der Islamischen Wissenschaften, Karatschi', 2: 'Islamic Society of North America (ISNA)', 3: 'Islamische Weltliga', 4: 'Umm-al-Qura-Universität, Mekka', 5: 'Ägyptische Landesvermessungsbehörde', 8: 'Golfregion', 9: 'Kuwait (Awqaf-Ministerium)', 10: 'Katar (Awqaf-Ministerium)', 11: 'Majlis Ugama Islam Singapura', 12: 'Union des Organisations Islamiques de France', 13: 'Diyanet İşleri Başkanlığı, Türkei', 14: 'Geistliche Verwaltung der Muslime Russlands' },
    { 1: 'Университет исламских наук, Карачи', 2: 'Исламское общество Северной Америки (ISNA)', 3: 'Всемирная мусульманская лига', 4: 'Университет Умм аль-Кура, Мекка', 5: 'Египетское управление геодезии', 8: 'Регион Персидского залива', 9: 'Кувейт (Министерство вакфов)', 10: 'Катар (Министерство вакфов)', 11: 'Меджлис Угама Ислам Сингапура', 12: 'Союз исламских организаций Франции', 13: 'Диянет, Турция', 14: 'Духовное управление мусульман России' }
  ],
  weatherUnitOptions: [
    { c: 'سیلسیس (°C)', f: 'فارن ہائیٹ (°F)' },
    { c: 'Celsius (°C)', f: 'Fahrenheit (°F)' },
    { c: 'Celsius (°C)', f: 'Fahrenheit (°F)' },
    { c: 'Celsius (°C)', f: 'Fahrenheit (°F)' },
    { c: 'Цельсий (°C)', f: 'Фаренгейт (°F)' }
  ],
  quickLinksSourceOptions: [
    { custom: 'میرے اپنے روابط', recent: 'حال ہی میں کھلے ٹیبز', top: 'سب سے زیادہ دیکھی گئی سائٹس' },
    { custom: 'Tautan saya', recent: 'Tab terbuka terbaru', top: 'Situs paling sering dikunjungi' },
    { custom: 'Mis enlaces', recent: 'Pestañas abiertas recientes', top: 'Sitios más visitados' },
    { custom: 'Meine Links', recent: 'Zuletzt geöffnete Tabs', top: 'Meistbesuchte Seiten' },
    { custom: 'Мои ссылки', recent: 'Недавно открытые вкладки', top: 'Часто посещаемые сайты' }
  ],
  bgSourceOptions: [
    { gradient: 'شاہی پرتعیش گریڈینٹ', pixabay_nature: 'اعلیٰ معیار قدرتی مناظر', pixabay_islamic: 'اسلامی مقامات اور مساجد', pixabay_all: 'قدرت اور اسلامی مناظر کا امتزاج' },
    { gradient: 'Gradasi mewah kerajaan', pixabay_nature: 'Foto alam resolusi tinggi', pixabay_islamic: 'Landmark Islam & masjid', pixabay_all: 'Campuran alam & Islami' },
    { gradient: 'Degradados reales de lujo', pixabay_nature: 'Fotos de naturaleza en alta resolución', pixabay_islamic: 'Lugares islámicos y mezquitas', pixabay_all: 'Mezcla de naturaleza e islámico' },
    { gradient: 'Königliche Luxus-Verläufe', pixabay_nature: 'Hochauflösende Naturfotos', pixabay_islamic: 'Islamische Wahrzeichen & Moscheen', pixabay_all: 'Natur & Islamisch gemischt' },
    { gradient: 'Королевские градиенты', pixabay_nature: 'Фото природы высокого разрешения', pixabay_islamic: 'Исламские достопримечательности и мечети', pixabay_all: 'Природа и исламские места' }
  ],
  themeListAria: ['شاہی تھیمز', 'Tema kerajaan', 'Temas reales', 'Königliche Designs', 'Королевские темы'],
  themeNames: [
    { royal_gold: 'سنہری', emerald_mosque: 'زمردی', fajr_sky: 'بنفشی', sapphire_mihrab: 'نیلا', andalusian_sunset: 'نارنجی', madinah_slate: 'خاکستری' },
    { royal_gold: 'Emas', emerald_mosque: 'Zamrud', fajr_sky: 'Ungu', sapphire_mihrab: 'Safir', andalusian_sunset: 'Jingga', madinah_slate: 'Abu-abu' },
    { royal_gold: 'Dorado', emerald_mosque: 'Esmeralda', fajr_sky: 'Violeta', sapphire_mihrab: 'Zafiro', andalusian_sunset: 'Naranja', madinah_slate: 'Gris pizarra' },
    { royal_gold: 'Gold', emerald_mosque: 'Smaragd', fajr_sky: 'Violett', sapphire_mihrab: 'Saphir', andalusian_sunset: 'Orange', madinah_slate: 'Schiefergrau' },
    { royal_gold: 'Золото', emerald_mosque: 'Изумруд', fajr_sky: 'Фиолетовый', sapphire_mihrab: 'Сапфир', andalusian_sunset: 'Оранжевый', madinah_slate: 'Сланец' }
  ]
};

// ── Runtime phrases: [ar, en, fr, tr, ur, id, es, de, ru] ───────────────────
const RUNTIME = {
  tafseerLoading: ['جارٍ تحميل التفسير…', 'Loading tafseer…', 'Chargement du tafsir…', 'Tefsir yükleniyor…', 'تفسیر لوڈ ہو رہی ہے…', 'Memuat tafsir…', 'Cargando el tafsir…', 'Tafsir wird geladen…', 'Загрузка тафсира…'],
  tafseerUnavailable: ['التفسير غير متوفر حالياً. تحقق من الاتصال بالإنترنت وحاول مجدداً.', 'Tafseer is unavailable right now. Check your connection and try again.', 'Tafsir indisponible. Vérifiez votre connexion et réessayez.', 'Tefsir şu an kullanılamıyor. Bağlantınızı kontrol edip tekrar deneyin.', 'تفسیر ابھی دستیاب نہیں۔ انٹرنیٹ چیک کر کے دوبارہ کوشش کریں۔', 'Tafsir tidak tersedia saat ini. Periksa koneksi lalu coba lagi.', 'El tafsir no está disponible ahora. Revisa tu conexión e inténtalo de nuevo.', 'Tafsir derzeit nicht verfügbar. Prüfe deine Verbindung und versuche es erneut.', 'Тафсир сейчас недоступен. Проверьте соединение и повторите попытку.'],
  tafseerSourceLabel: ['مصدر التفسير', 'Tafseer source', 'Source du tafsir', 'Tefsir kaynağı', 'تفسیر کا ماخذ', 'Sumber tafsir', 'Fuente del tafsir', 'Tafsir-Quelle', 'Источник тафсира'],
  toastDarkOn: ['تم تفعيل الوضع الليلي 🌙', 'Dark mode enabled 🌙', 'Mode sombre activé 🌙', 'Karanlık mod açıldı 🌙', 'رات کا موڈ فعال 🌙', 'Mode gelap aktif 🌙', 'Modo oscuro activado 🌙', 'Dunkelmodus aktiviert 🌙', 'Тёмная тема включена 🌙'],
  toastLightOn: ['تم تفعيل الوضع النهاري ☀️', 'Light mode enabled ☀️', 'Mode clair activé ☀️', 'Aydınlık mod açıldı ☀️', 'دن کا موڈ فعال ☀️', 'Mode terang aktif ☀️', 'Modo claro activado ☀️', 'Hellmodus aktiviert ☀️', 'Светлая тема включена ☀️'],
  toastThemeOn: ['تم تفعيل ثيم: {name} ✨', 'Theme enabled: {name} ✨', 'Thème activé : {name} ✨', 'Tema etkinleştirildi: {name} ✨', 'تھیم فعال: {name} ✨', 'Tema aktif: {name} ✨', 'Tema activado: {name} ✨', 'Design aktiviert: {name} ✨', 'Тема включена: {name} ✨'],
  toastBgRefreshed: ['تم تحديث صورة الخلفية ✨', 'Background photo refreshed ✨', 'Arrière-plan actualisé ✨', 'Arka plan yenilendi ✨', 'پس منظر تبدیل ہو گیا ✨', 'Latar belakang diperbarui ✨', 'Fondo actualizado ✨', 'Hintergrund aktualisiert ✨', 'Фон обновлён ✨'],
  toastBgRefreshFail: ['تعذر تحديث الخلفية حالياً', 'Could not refresh background right now', 'Impossible d’actualiser l’arrière-plan', 'Arka plan şu an yenilenemedi', 'پس منظر ابھی تبدیل نہیں ہو سکا', 'Tidak dapat memperbarui latar belakang', 'No se pudo actualizar el fondo', 'Hintergrund konnte nicht aktualisiert werden', 'Не удалось обновить фон'],
  toastVerseFail: ['تعذر جلب آية جديدة حالياً', 'Could not load a new verse right now', 'Impossible de charger un nouveau verset', 'Yeni ayet şu an getirilemedi', 'نئی آیت ابھی لوڈ نہیں ہو سکی', 'Tidak dapat memuat ayat baru', 'No se pudo cargar una nueva aleya', 'Neuer Vers konnte nicht geladen werden', 'Не удалось загрузить новый аят'],
  toastMemInfinite: ['وضع حفظ القرآن: تكرار دائم للآية', 'Memorization mode: endless verse repeat', 'Mode mémorisation : répétition infinie', 'Ezber modu: sonsuz ayet tekrarı', 'حفظ موڈ: آیت کی لامحدود تکرار', 'Mode hafalan: ayat diulang terus', 'Modo memorización: repetición infinita', 'Lernmodus: Vers endlos wiederholen', 'Режим заучивания: бесконечный повтор аята'],
  toastMemRepeat: ['وضع حفظ القرآن: تكرار {n} مرات', 'Memorization mode: repeat {n} times', 'Mode mémorisation : répéter {n} fois', 'Ezber modu: {n} kez tekrar', 'حفظ موڈ: {n} بار تکرار', 'Mode hafalan: ulangi {n} kali', 'Modo memorización: repetir {n} veces', 'Lernmodus: {n}-mal wiederholen', 'Режим заучивания: повтор {n} раз'],
  toastRepeatOff: ['إيقاف تكرار التلاوة', 'Audio repeat disabled', 'Répétition désactivée', 'Tekrar kapatıldı', 'تکرار بند کر دی گئی', 'Pengulangan dimatikan', 'Repetición desactivada', 'Wiederholung deaktiviert', 'Повтор отключён'],
  toastPlayFail: ['تعذر تشغيل التلاوة الصوتية للقارئ', 'Unable to play recitation audio', 'Impossible de lire la récitation', 'Tilavet oynatılamadı', 'تلاوت چلانا ممکن نہیں ہوا', 'Tidak dapat memutar bacaan', 'No se pudo reproducir la recitación', 'Rezitation konnte nicht abgespielt werden', 'Не удалось воспроизвести чтение'],
  toastVerseLoading: ['الآية قيد التحميل، حاول مرة أخرى بعد لحظات', 'The verse is still loading, please try again in a moment', 'Le verset se charge, réessayez dans un instant', 'Ayet yükleniyor, lütfen biraz sonra tekrar deneyin', 'آیت لوڈ ہو رہی ہے، کچھ دیر بعد کوشش کریں', 'Ayat sedang dimuat, coba lagi sebentar', 'La aleya se está cargando, inténtalo en un momento', 'Vers wird geladen, bitte gleich nochmal versuchen', 'Аят загружается, повторите через мгновение'],
  azanStop: ['إيقاف صوت الأذان', 'Stop Azan sound', 'Arrêter l’azan', 'Ezanı durdur', 'اذان بند کریں', 'Hentikan azan', 'Detener el azan', 'Adhan stoppen', 'Остановить азан'],
  azanTest: ['تجربة صوت الأذان', 'Test Azan sound', 'Tester la voix de l’azan', 'Ezan sesini dene', 'اذان کی آواز آزمائیں', 'Coba suara azan', 'Probar sonido del azan', 'Adhan-Stimme testen', 'Прослушать азан'],
  toastAzanStopped: ['تم إيقاف الأذان', 'Azan preview stopped', 'Azan arrêté', 'Ezan durduruldu', 'اذان روک دی گئی', 'Azan dihentikan', 'Azan detenido', 'Adhan gestoppt', 'Азан остановлен'],
  toastAzanPlaying: ['جارٍ تشغيل صوت الأذان...', 'Playing Azan preview...', 'Lecture de l’azan…', 'Ezan çalınıyor…', 'اذان چل رہی ہے…', 'Memutar azan…', 'Reproduciendo el azan…', 'Adhan wird abgespielt…', 'Воспроизведение азана…'],
  noOpenTabs: ['لا توجد تبويبات مفتوحة حالياً', 'No open tabs right now', 'Aucun onglet ouvert', 'Açık sekme yok', 'اس وقت کوئی ٹیب کھلا نہیں', 'Tidak ada tab terbuka', 'No hay pestañas abiertas', 'Keine offenen Tabs', 'Нет открытых вкладок'],
  noLinks: ['لا توجد روابط لعرضها', 'No links to show', 'Aucun lien à afficher', 'Gösterilecek bağlantı yok', 'دکھانے کے لیے کوئی لنک نہیں', 'Tidak ada tautan', 'No hay enlaces que mostrar', 'Keine Links vorhanden', 'Нет ссылок для показа'],
  addQuickLink: ['إضافة رابط سريع جديد', 'Add a new quick link', 'Ajouter un lien rapide', 'Yeni hızlı bağlantı ekle', 'نیا فوری لنک شامل کریں', 'Tambah tautan cepat', 'Añadir un acceso rápido', 'Neuen Schnellzugriff hinzufügen', 'Добавить быструю ссылку'],
  delLink: ['حذف الرابط', 'Delete link', 'Supprimer le lien', 'Bağlantıyı sil', 'لنک حذف کریں', 'Hapus tautan', 'Eliminar enlace', 'Link löschen', 'Удалить ссылку'],
  newLinkDefault: ['رابط جديد', 'New link', 'Nouveau lien', 'Yeni bağlantı', 'نیا لنک', 'Tautan baru', 'Nuevo enlace', 'Neuer Link', 'Новая ссылка'],
  toastLinkAdded: ['تمت إضافة الرابط السريع بنجاح', 'Quick link added', 'Lien rapide ajouté', 'Hızlı bağlantı eklendi', 'فوری لنک شامل ہو گیا', 'Tautan cepat ditambahkan', 'Acceso rápido añadido', 'Schnellzugriff hinzugefügt', 'Быстрая ссылка добавлена'],
  toastLinkDeleted: ['تم حذف الرابط السريع', 'Quick link deleted', 'Lien rapide supprimé', 'Hızlı bağlantı silindi', 'فوری لنک حذف ہو گیا', 'Tautan cepat dihapus', 'Acceso rápido eliminado', 'Schnellzugriff gelöscht', 'Быстрая ссылка удалена'],
  toastBkAdded: ['تمت إضافة الآية إلى المحفوظات', 'Verse added to bookmarks', 'Verset ajouté aux favoris', 'Ayet yer imlerine eklendi', 'آیت محفوظات میں شامل', 'Ayat ditambahkan ke markah', 'Aleya añadida a marcadores', 'Vers zu Lesezeichen hinzugefügt', 'Аят добавлен в закладки'],
  toastBkRemoved: ['تمت إزالة الآية من المحفوظات', 'Verse removed from bookmarks', 'Verset retiré des favoris', 'Ayet yer imlerinden çıkarıldı', 'آیت محفوظات سے ہٹا دی گئی', 'Ayat dihapus dari markah', 'Aleya quitada de marcadores', 'Vers aus Lesezeichen entfernt', 'Аят удалён из закладок'],
  bkCopy: ['نسخ', 'Copy', 'Copier', 'Kopyala', 'کاپی', 'Salin', 'Copiar', 'Kopieren', 'Копировать'],
  bkDelete: ['حذف', 'Delete', 'Supprimer', 'Sil', 'حذف', 'Hapus', 'Eliminar', 'Löschen', 'Удалить'],
  toastVerseCopied: ['تم نسخ الآية', 'Verse copied', 'Verset copié', 'Ayet kopyalandı', 'آیت کاپی ہو گئی', 'Ayat disalin', 'Aleya copiada', 'Vers kopiert', 'Аят скопирован'],
  toastBkDeleted: ['تم حذف الآية من المحفوظات', 'Verse deleted from bookmarks', 'Verset supprimé des favoris', 'Ayet yer imlerinden silindi', 'آیت محفوظات سے حذف', 'Ayat dihapus dari markah', 'Aleya eliminada de marcadores', 'Vers aus Lesezeichen gelöscht', 'Аят удалён из закладок'],
  copiedShort: ['تم النسخ ✓', 'Copied ✓', 'Copié ✓', 'Kopyalandı ✓', 'کاپی ہو گیا ✓', 'Tersalin ✓', 'Copiado ✓', 'Kopiert ✓', 'Скопировано ✓'],
  toastVerseCopiedShare: ['تم نسخ الآية الكريمة، ويمكنك مشاركتها مباشرة 🤲', 'Verse copied — you can share it now 🤲', 'Verset copié, vous pouvez le partager 🤲', 'Ayet kopyalandı, paylaşabilirsiniz 🤲', 'آیت کاپی ہو گئی، اب شیئر کر سکتے ہیں 🤲', 'Ayat disalin, siap dibagikan 🤲', 'Aleya copiada, ya puedes compartirla 🤲', 'Vers kopiert – du kannst ihn teilen 🤲', 'Аят скопирован, можно делиться 🤲'],
  toastVerseShareOptions: ['يمكنك مشاركة الآية الكريمة عبر الخيارات التالية ✨', 'You can share the verse with the options below ✨', 'Partagez le verset avec les options ci-dessous ✨', 'Ayeti aşağıdaki seçeneklerle paylaşabilirsiniz ✨', 'آیت کو نیچے دیے گئے طریقوں سے شیئر کریں ✨', 'Bagikan ayat dengan opsi di bawah ✨', 'Comparte la aleya con las opciones de abajo ✨', 'Teile den Vers mit den Optionen unten ✨', 'Поделитесь аятом с помощью опций ниже ✨'],
  verseWord: ['الآية {n}', 'Verse {n}', 'Verset {n}', 'Ayet {n}', 'آیت {n}', 'Ayat {n}', 'Aleya {n}', 'Vers {n}', 'Аят {n}'],
  surahWord: ['سورة {name}', 'Surah {name}', 'Sourate {name}', '{name} Suresi', 'سورۃ {name}', 'Surah {name}', 'Sura {name}', 'Sure {name}', 'Сура {name}'],
  surahsFallback: ['السور', 'Surahs', 'Sourates', 'Sureler', 'سورتیں', 'Surah', 'Suras', 'Suren', 'Суры'],
  meccan: ['مكية', 'Meccan', 'Mecquoise', 'Mekkî', 'مکی', 'Makkiyah', 'Mequí', 'Mekkanisch', 'Мекканская'],
  medinan: ['مدنية', 'Medinan', 'Médinoise', 'Medenî', 'مدنی', 'Madaniyah', 'Medinense', 'Medinensisch', 'Мединская'],
  ayahsCount: ['{n} آية', '{n} verses', '{n} versets', '{n} ayet', '{n} آیات', '{n} ayat', '{n} aleyas', '{n} Verse', '{n} аятов'],
  surahsCount: ['{n} سورة', '{n} surahs', '{n} sourates', '{n} sure', '{n} سورتیں', '{n} surah', '{n} suras', '{n} Suren', '{n} сур'],
  toastSurahDone: ['تمت بحمد الله تلاوة سورة {name} كاملة 🌸', 'By the grace of Allah, Surah {name} has been fully recited 🌸', 'Par la grâce d’Allah, la sourate {name} est terminée 🌸', 'Allah’ın izniyle {name} Suresi tamamlandı 🌸', 'اللہ کے فضل سے سورۃ {name} مکمل ہوئی 🌸', 'Alhamdulillah, Surah {name} selesai dibaca 🌸', 'Con la gracia de Alá, la sura {name} se completó 🌸', 'Mit Allahs Gnade wurde Sure {name} vollständig rezitiert 🌸', 'Милостью Аллаха сура {name} прочитана полностью 🌸'],
  repeatProgress: ['تكرار التلاوة ({a} من {b})', 'Repeat ({a} of {b})', 'Répétition ({a} sur {b})', 'Tekrar ({a}/{b})', 'تکرار ({a} از {b})', 'Ulangan ({a} dari {b})', 'Repetición ({a} de {b})', 'Wiederholung ({a} von {b})', 'Повтор ({a} из {b})'],
  zikrTimes: ['{n} مرات', '{n}×', '{n} fois', '{n} kez', '{n} بار', '{n} kali', '{n} veces', '{n}-mal', '{n} раз'],
  delDua: ['حذف هذا الدعاء', 'Delete this dua', 'Supprimer cette invocation', 'Bu duayı sil', 'یہ دعا حذف کریں', 'Hapus doa ini', 'Eliminar esta dua', 'Dieses Dua löschen', 'Удалить это дуа'],
  toastDuaDeleted: ['تم حذف الدعاء المخصص', 'Custom dua deleted', 'Invocation supprimée', 'Özel dua silindi', 'اپنی دعا حذف ہو گئی', 'Doa pribadi dihapus', 'Dua personal eliminada', 'Eigenes Dua gelöscht', 'Своё дуа удалено'],
  toastWeatherFail: ['تعذر تحديث بيانات الطقس', 'Could not refresh weather data', 'Impossible d’actualiser la météo', 'Hava durumu yenilenemedi', 'موسم کا ڈیٹا تازہ نہیں ہو سکا', 'Tidak dapat memperbarui cuaca', 'No se pudo actualizar el clima', 'Wetterdaten konnten nicht aktualisiert werden', 'Не удалось обновить погоду'],
  toastLinkNotSet: ['هذا الرابط لم يُضبط بعد', 'This link has not been set up yet', 'Ce lien n’est pas encore configuré', 'Bu bağlantı henüz ayarlanmadı', 'یہ لنک ابھی ترتیب نہیں دیا گیا', 'Tautan ini belum diatur', 'Este enlace aún no está configurado', 'Dieser Link ist noch nicht eingerichtet', 'Эта ссылка ещё не настроена'],
  toastShareMsgCopied: ['تم نسخ رسالة المشاركة — انشرها لتنال الثواب 🤲', 'Share message copied — spread it for reward 🤲', 'Message copié — partagez-le pour la récompense 🤲', 'Paylaşım metni kopyalandı — yayarak sevap kazanın 🤲', 'پیغام کاپی ہو گیا — پھیلائیں اور ثواب پائیں 🤲', 'Pesan disalin — sebarkan untuk pahala 🤲', 'Mensaje copiado: compártelo y gana recompensa 🤲', 'Nachricht kopiert – teile sie für Belohnung 🤲', 'Сообщение скопировано — поделитесь ради награды 🤲'],
  toastCopyFail: ['تعذر النسخ إلى الحافظة', 'Could not copy to clipboard', 'Copie impossible', 'Panoya kopyalanamadı', 'کاپی نہیں ہو سکا', 'Gagal menyalin', 'No se pudo copiar', 'Kopieren fehlgeschlagen', 'Не удалось скопировать'],
  toastNeedDua: ['يرجى كتابة نص الدعاء أو الذكر أولاً', 'Please type the dua or zikr text first', 'Veuillez saisir le texte de l’invocation', 'Lütfen önce dua veya zikir metnini yazın', 'پہلے دعا یا ذکر کا متن لکھیں', 'Tulis dulu teks doa atau zikir', 'Escribe primero el texto de la dua', 'Bitte zuerst den Dua-Text eingeben', 'Сначала введите текст дуа или зикра'],
  toastDuaAdded: ['تمت إضافة الدعاء إلى قائمتك بنجاح', 'Dua added to your list', 'Invocation ajoutée à votre liste', 'Dua listenize eklendi', 'دعا آپ کی فہرست میں شامل ہو گئی', 'Doa ditambahkan ke daftar Anda', 'Dua añadida a tu lista', 'Dua zu deiner Liste hinzugefügt', 'Дуа добавлено в ваш список'],
  toastNeedUrl: ['يرجى إدخال عنوان الرابط (URL)', 'Please enter the link URL', 'Veuillez saisir l’URL du lien', 'Lütfen bağlantı adresini girin', 'براہِ کرم لنک کا URL درج کریں', 'Masukkan URL tautan', 'Introduce la URL del enlace', 'Bitte die Link-URL eingeben', 'Введите адрес ссылки (URL)'],
  toastCopiedOk: ['تم نسخ الآية الكريمة بنجاح 🤲', 'Verse copied successfully 🤲', 'Verset copié avec succès 🤲', 'Ayet başarıyla kopyalandı 🤲', 'آیت کامیابی سے کاپی ہو گئی 🤲', 'Ayat berhasil disalin 🤲', 'Aleya copiada con éxito 🤲', 'Vers erfolgreich kopiert 🤲', 'Аят успешно скопирован 🤲'],
  copiedOkLabel: ['تم النسخ بنجاح ✓', 'Copied successfully ✓', 'Copié avec succès ✓', 'Başarıyla kopyalandı ✓', 'کامیابی سے کاپی ✓', 'Berhasil disalin ✓', 'Copiado con éxito ✓', 'Erfolgreich kopiert ✓', 'Успешно скопировано ✓'],
  toastShared: ['تمت المشاركة بنجاح ✨', 'Shared successfully ✨', 'Partagé avec succès ✨', 'Başarıyla paylaşıldı ✨', 'کامیابی سے شیئر ہوا ✨', 'Berhasil dibagikan ✨', 'Compartido con éxito ✨', 'Erfolgreich geteilt ✨', 'Успешно отправлено ✨'],
  toastCopyFailShort: ['تعذر النسخ', 'Copy failed', 'Échec de la copie', 'Kopyalanamadı', 'کاپی ناکام', 'Gagal menyalin', 'Error al copiar', 'Kopieren fehlgeschlagen', 'Не удалось скопировать'],
  toastVerseReqFail: ['تعذر تحميل الآية المطلوبة', 'Could not load the requested verse', 'Impossible de charger le verset', 'İstenen ayet yüklenemedi', 'مطلوبہ آیت لوڈ نہیں ہو سکی', 'Tidak dapat memuat ayat', 'No se pudo cargar la aleya', 'Vers konnte nicht geladen werden', 'Не удалось загрузить аят'],
  toastContinuousOn: ['سيتم إكمال السورة تلقائياً (التلاوة المستمرة)', 'Continuous recitation enabled', 'Récitation continue activée', 'Sürekli tilavet açıldı', 'مسلسل تلاوت فعال', 'Bacaan berkelanjutan aktif', 'Recitación continua activada', 'Fortlaufende Rezitation aktiviert', 'Непрерывное чтение включено'],
  toastContinuousOff: ['سيتم تشغيل الآية الحالية فقط', 'Single verse recitation only', 'Récitation du verset actuel seulement', 'Yalnızca mevcut ayet okunacak', 'صرف موجودہ آیت چلے گی', 'Hanya ayat saat ini', 'Solo se recitará la aleya actual', 'Nur der aktuelle Vers wird rezitiert', 'Будет читаться только текущий аят'],
  badgeContinuous: ['إكمال', 'Full', 'Suite', 'Devam', 'مسلسل', 'Lanjut', 'Seguir', 'Weiter', 'Далее'],
  badgeSingle: ['آية', 'Verse', 'Verset', 'Ayet', 'آیت', 'Ayat', 'Aleya', 'Vers', 'Аят'],
  time12: ['١٢ ساعة', '12 Hours', '12 heures', '12 Saat', '12 گھنٹے', '12 Jam', '12 horas', '12 Std.', '12 ч'],
  time24: ['٢٤ ساعة', '24 Hours', '24 heures', '24 Saat', '24 گھنٹے', '24 Jam', '24 horas', '24 Std.', '24 ч'],
  azkarProgress: ['التقدم', 'Progress', 'Progression', 'İlerleme', 'پیش رفت', 'Kemajuan', 'Progreso', 'Fortschritt', 'Прогресс'],
  quranRefTitle: ['انقر لاختيار سورة وآية أخرى', 'Click to select Surah & Ayah', 'Cliquez pour choisir sourate et verset', 'Sure ve ayet seçmek için tıklayın', 'سورت اور آیت چننے کے لیے کلک کریں', 'Klik untuk memilih surah & ayat', 'Haz clic para elegir sura y aleya', 'Klicken, um Sure und Vers zu wählen', 'Нажмите, чтобы выбрать суру и аят'],
  quranIndexTitle: ['فهرس القرآن واختيار سورة وآية', 'Quran Index — select Surah & Ayah', 'Index du Coran — sourate et verset', 'Kur’an dizini — sure ve ayet seç', 'قرآن کی فہرست — سورت اور آیت', 'Indeks Al-Qur’an — pilih surah & ayat', 'Índice del Corán: sura y aleya', 'Koranindex – Sure & Vers wählen', 'Оглавление Корана — сура и аят'],
  weatherCurrent: ['الطقس الحالي', 'Current Weather', 'Météo actuelle', 'Güncel hava durumu', 'موجودہ موسم', 'Cuaca saat ini', 'Clima actual', 'Aktuelles Wetter', 'Текущая погода'],
  weatherClear: ['صافٍ', 'Clear', 'Dégagé', 'Açık', 'صاف', 'Cerah', 'Despejado', 'Klar', 'Ясно'],
  weatherWindUnit: ['كم/س', 'km/h', 'km/h', 'km/sa', 'کلومیٹر/گھنٹہ', 'km/j', 'km/h', 'km/h', 'км/ч'],
  weatherKm: ['كم', 'km', 'km', 'km', 'کلومیٹر', 'km', 'km', 'km', 'км'],
  uvLow: ['منخفض', 'Low', 'Faible', 'Düşük', 'کم', 'Rendah', 'Bajo', 'Niedrig', 'Низкий'],
  uvMod: ['معتدل', 'Moderate', 'Modéré', 'Orta', 'درمیانہ', 'Sedang', 'Moderado', 'Mäßig', 'Умеренный'],
  uvHigh: ['مرتفع', 'High', 'Élevé', 'Yüksek', 'زیادہ', 'Tinggi', 'Alto', 'Hoch', 'Высокий'],
  uvVeryHigh: ['شديد', 'Very High', 'Très élevé', 'Çok yüksek', 'بہت زیادہ', 'Sangat tinggi', 'Muy alto', 'Sehr hoch', 'Очень высокий'],
  weatherDay: ['نهاراً ☀️', 'Day ☀️', 'Jour ☀️', 'Gündüz ☀️', 'دن ☀️', 'Siang ☀️', 'Día ☀️', 'Tag ☀️', 'День ☀️'],
  weatherNight: ['ليلاً 🌙', 'Night 🌙', 'Nuit 🌙', 'Gece 🌙', 'رات 🌙', 'Malam 🌙', 'Noche 🌙', 'Nacht 🌙', 'Ночь 🌙'],
  weatherLabel: ['الطقس: {name} ({c})', 'Weather: {name} ({c})', 'Météo : {name} ({c})', 'Hava: {name} ({c})', 'موسم: {name} ({c})', 'Cuaca: {name} ({c})', 'Clima: {name} ({c})', 'Wetter: {name} ({c})', 'Погода: {name} ({c})'],
  shareTitle: ['سورة {name} - أثر تاب', 'Surah {name} - Athar TAB', 'Sourate {name} - Athar TAB', '{name} Suresi - Athar TAB', 'سورۃ {name} - اثر ٹیب', 'Surah {name} - Athar TAB', 'Sura {name} - Athar TAB', 'Sure {name} - Athar TAB', 'Сура {name} - Athar TAB'],
  shareTitleDefault: ['أثر تاب - القرآن الكريم', 'Athar TAB - The Holy Quran', 'Athar TAB - Le Saint Coran', 'Athar TAB - Kur’an-ı Kerim', 'اثر ٹیب - قرآنِ کریم', 'Athar TAB - Al-Qur’an', 'Athar TAB - El Sagrado Corán', 'Athar TAB - Der Heilige Koran', 'Athar TAB - Священный Коран'],
  citation: ['[سورة {name}: آية {n}]', '[Surah {name}: Ayah {n}]', '[Sourate {name} : verset {n}]', '[{name} Suresi: ayet {n}]', '[سورۃ {name}: آیت {n}]', '[Surah {name}: ayat {n}]', '[Sura {name}: aleya {n}]', '[Sure {name}: Vers {n}]', '[Сура {name}: аят {n}]'],
  supportProject: ['ادعم المشروع', 'Support the project', 'Soutenir le projet', 'Projeyi destekle', 'منصوبے کی معاونت کریں', 'Dukung proyek', 'Apoya el proyecto', 'Projekt unterstützen', 'Поддержать проект'],
  customEmptyTitle: ['لا توجد أدعية مخصصة بعد', 'No custom duas yet', 'Aucune invocation personnelle', 'Henüz özel dua yok', 'ابھی کوئی اپنی دعا نہیں', 'Belum ada doa pribadi', 'Aún no hay duas personales', 'Noch keine eigenen Duas', 'Пока нет своих дуа'],
  customEmptyDesc: ['أضف أدعيتك وأذكارك الشخصية لمتابعتها يومياً', 'Add your own duas and adhkar to follow them daily', 'Ajoutez vos invocations et adhkar pour les suivre chaque jour', 'Kendi dua ve zikirlerinizi ekleyip her gün takip edin', 'اپنی دعائیں اور اذکار شامل کر کے روزانہ پڑھیں', 'Tambahkan doa dan zikir pribadi untuk rutin setiap hari', 'Añade tus duas y adhkar para seguirlos a diario', 'Füge eigene Duas und Adhkar hinzu und verfolge sie täglich', 'Добавьте свои дуа и азкары, чтобы читать их каждый день'],
  labelZikrText: ['نص الذكر أو الدعاء:', 'Dua or zikr text:', 'Texte de l’invocation :', 'Zikir veya dua metni:', 'ذکر یا دعا کا متن:', 'Teks zikir atau doa:', 'Texto de la dua o dhikr:', 'Text des Dua oder Dhikr:', 'Текст дуа или зикра:'],
  labelZikrCount: ['عدد التكرار المستهدف:', 'Target repeat count:', 'Nombre de répétitions :', 'Hedef tekrar sayısı:', 'مطلوبہ تکرار:', 'Jumlah pengulangan:', 'Repeticiones objetivo:', 'Ziel-Wiederholungen:', 'Число повторений:'],
  labelZikrRef: ['المصدر أو المناسبة (اختياري):', 'Source or occasion (optional):', 'Source ou occasion (facultatif) :', 'Kaynak veya vesile (isteğe bağlı):', 'ماخذ یا موقع (اختیاری):', 'Sumber atau kesempatan (opsional):', 'Fuente u ocasión (opcional):', 'Quelle oder Anlass (optional):', 'Источник или повод (необязательно):'],
  btnSaveZikr: ['حفظ الذكر إلى قائمتي', 'Save to my list', 'Enregistrer dans ma liste', 'Listeme kaydet', 'میری فہرست میں محفوظ کریں', 'Simpan ke daftar saya', 'Guardar en mi lista', 'In meiner Liste speichern', 'Сохранить в мой список'],
  quickLinkTitle: ['إضافة رابط سريع جديد', 'Add a new quick link', 'Ajouter un lien rapide', 'Yeni hızlı bağlantı ekle', 'نیا فوری لنک شامل کریں', 'Tambah tautan cepat baru', 'Añadir un acceso rápido', 'Neuen Schnellzugriff hinzufügen', 'Добавить быструю ссылку'],
  labelSiteName: ['اسم الموقع', 'Site name', 'Nom du site', 'Site adı', 'سائٹ کا نام', 'Nama situs', 'Nombre del sitio', 'Name der Seite', 'Название сайта'],
  labelSiteUrl: ['عنوان الرابط (URL)', 'Link address (URL)', 'Adresse du lien (URL)', 'Bağlantı adresi (URL)', 'لنک کا پتہ (URL)', 'Alamat tautan (URL)', 'Dirección del enlace (URL)', 'Link-Adresse (URL)', 'Адрес ссылки (URL)'],
  quickLinkNamePlaceholder: ['مثال: Google أو قرآن.كوم', 'e.g. Google or Quran.com', 'ex. Google ou Quran.com', 'örn. Google veya Quran.com', 'مثلاً: Google یا Quran.com', 'mis. Google atau Quran.com', 'p. ej., Google o Quran.com', 'z. B. Google oder Quran.com', 'напр., Google или Quran.com'],
  btnSaveLink: ['حفظ الرابط', 'Save link', 'Enregistrer le lien', 'Bağlantıyı kaydet', 'لنک محفوظ کریں', 'Simpan tautan', 'Guardar enlace', 'Link speichern', 'Сохранить ссылку'],
  filterAll: ['الكل', 'All', 'Tout', 'Tümü', 'سب', 'Semua', 'Todas', 'Alle', 'Все'],
  labelAyahNumber: ['رقم الآية', 'Verse number', 'Numéro du verset', 'Ayet numarası', 'آیت نمبر', 'Nomor ayat', 'Número de aleya', 'Versnummer', 'Номер аята'],
  hadithRef: ['رواه مسلم (١٨٩٣)', 'Narrated by Muslim (1893)', 'Rapporté par Muslim (1893)', 'Müslim rivayeti (1893)', 'روایت: مسلم (1893)', 'HR. Muslim (1893)', 'Narrado por Muslim (1893)', 'Überliefert von Muslim (1893)', 'Передал Муслим (1893)'],
  shareDirectly: ['أو شاركها مباشرة عبر وسائل التواصل:', 'Or share it directly on social media:', 'Ou partagez-le directement sur les réseaux :', 'Veya sosyal medyada doğrudan paylaşın:', 'یا سوشل میڈیا پر براہِ راست شیئر کریں:', 'Atau bagikan langsung ke media sosial:', 'O compártelo directamente en redes sociales:', 'Oder direkt in sozialen Medien teilen:', 'Или поделитесь в соцсетях:'],
  zikrOnce: ['مرة واحدة', 'Once', 'Une fois', 'Bir kez', 'ایک بار', 'Sekali', 'Una vez', 'Einmal', 'Один раз'],
  ariaPlayPause: ['تشغيل / إيقاف', 'Play / Pause', 'Lecture / Pause', 'Oynat / Duraklat', 'چلائیں / روکیں', 'Putar / Jeda', 'Reproducir / Pausar', 'Wiedergabe / Pause', 'Играть / Пауза'],
  weatherTapDetails: ['اضغط لتفاصيل الطقس', 'Click for weather details', 'Cliquez pour les détails météo', 'Hava detayları için tıklayın', 'موسم کی تفصیل کے لیے کلک کریں', 'Klik untuk detail cuaca', 'Pulsa para ver el clima', 'Klicken für Wetterdetails', 'Нажмите для деталей погоды'],
  ariaClear: ['مسح', 'Clear', 'Effacer', 'Temizle', 'صاف کریں', 'Hapus', 'Borrar', 'Löschen', 'Очистить'],
  ariaFilterSurahs: ['تصفية السور', 'Filter surahs', 'Filtrer les sourates', 'Sureleri filtrele', 'سورتیں فلٹر کریں', 'Saring surah', 'Filtrar suras', 'Suren filtern', 'Фильтр сур'],
  ayahsWord: ['الآيات', 'Verses', 'Versets', 'Ayetler', 'آیات', 'Ayat', 'Aleyas', 'Verse', 'Аяты'],
  prevAyah: ['الآية السابقة', 'Previous verse', 'Verset précédent', 'Önceki ayet', 'پچھلی آیت', 'Ayat sebelumnya', 'Aleya anterior', 'Voriger Vers', 'Предыдущий аят'],
  nextAyah: ['الآية التالية', 'Next verse', 'Verset suivant', 'Sonraki ayet', 'اگلی آیت', 'Ayat berikutnya', 'Aleya siguiente', 'Nächster Vers', 'Следующий аят'],
  quickQuran: ['القرآن الكريم', 'The Holy Quran', 'Le Saint Coran', 'Kur’an-ı Kerim', 'قرآنِ کریم', 'Al-Qur’an', 'El Sagrado Corán', 'Der Heilige Koran', 'Священный Коран'],
  quickSunnah: ['موسوعة السنة', 'Sunnah Encyclopedia', 'Encyclopédie de la Sunna', 'Sünnet Ansiklopedisi', 'موسوعۂ سنت', 'Ensiklopedia Sunnah', 'Enciclopedia de la Sunna', 'Sunna-Enzyklopädie', 'Энциклопедия Сунны'],
  and: ['و', 'and', 'et', 've', 'اور', 'dan', 'y', 'und', 'и'],
  bookHisn: ['حصن المسلم', 'Hisn al-Muslim', 'Hisn al-Muslim', 'Hısnü’l-Müslim', 'حصن المسلم', 'Hisnul Muslim', 'Hisn al-Muslim', 'Hisn al-Muslim', 'Хисн аль-Муслим'],
  bookTirmidhi: ['الترمذي', 'Tirmidhi', 'Tirmidhi', 'Tirmizî', 'ترمذی', 'Tirmidzi', 'At-Tirmidhi', 'Tirmidhi', 'Тирмизи'],
  bookMuslim: ['مسلم', 'Muslim', 'Muslim', 'Müslim', 'مسلم', 'Muslim', 'Muslim', 'Muslim', 'Муслим'],
  bookBukhari: ['البخاري', 'Bukhari', 'Boukhari', 'Buhârî', 'بخاری', 'Bukhari', 'Al-Bujari', 'Bukhari', 'Бухари'],
  bookAbuDawud: ['أبو داود', 'Abu Dawud', 'Abu Dawud', 'Ebû Dâvûd', 'ابوداؤد', 'Abu Dawud', 'Abu Dawud', 'Abu Dawud', 'Абу Давуд'],
  bookIbnMajah: ['ابن ماجه', 'Ibn Majah', 'Ibn Majah', 'İbn Mâce', 'ابن ماجہ', 'Ibnu Majah', 'Ibn Maja', 'Ibn Madscha', 'Ибн Маджа'],
  salawat: ['الصلاة على النبي ﷺ', 'Salawat on the Prophet ﷺ', 'Prières sur le Prophète ﷺ', 'Peygamber’e salavat ﷺ', 'نبی ﷺ پر درود', 'Selawat kepada Nabi ﷺ', 'Salawat por el Profeta ﷺ', 'Segenswünsche auf den Propheten ﷺ', 'Салават Пророку ﷺ'],
  openSettings: ['فتح الإعدادات', 'Open settings', 'Ouvrir les paramètres', 'Ayarları aç', 'ترتیبات کھولیں', 'Buka pengaturan', 'Abrir ajustes', 'Einstellungen öffnen', 'Открыть настройки'],
  audioLoading: ['جارٍ التحميل', 'Loading...', 'Chargement…', 'Yükleniyor…', 'لوڈ ہو رہا ہے…', 'Memuat…', 'Cargando…', 'Lädt…', 'Загрузка…'],
  audioPause: ['إيقاف', 'Pause', 'Pause', 'Duraklat', 'روکیں', 'Jeda', 'Pausar', 'Pause', 'Пауза'],
  audioResume: ['متابعة', 'Resume', 'Reprendre', 'Devam', 'جاری رکھیں', 'Lanjutkan', 'Reanudar', 'Fortsetzen', 'Продолжить'],
  ariaPlayRecitation: ['تشغيل التلاوة', 'Play Recitation', 'Lire la récitation', 'Tilaveti oynat', 'تلاوت چلائیں', 'Putar bacaan', 'Reproducir recitación', 'Rezitation abspielen', 'Воспроизвести чтение'],
  ariaLoadingRecitation: ['جارٍ تحميل التلاوة', 'Loading Recitation', 'Chargement de la récitation', 'Tilavet yükleniyor', 'تلاوت لوڈ ہو رہی ہے', 'Memuat bacaan', 'Cargando recitación', 'Rezitation wird geladen', 'Загрузка чтения'],
  ariaPauseRecitation: ['إيقاف التلاوة مؤقتاً', 'Pause Recitation', 'Mettre en pause', 'Tilaveti duraklat', 'تلاوت روکیں', 'Jeda bacaan', 'Pausar recitación', 'Rezitation pausieren', 'Приостановить чтение'],
  ariaResumeRecitation: ['متابعة التلاوة', 'Resume Recitation', 'Reprendre la récitation', 'Tilavete devam et', 'تلاوت جاری رکھیں', 'Lanjutkan bacaan', 'Reanudar recitación', 'Rezitation fortsetzen', 'Продолжить чтение'],
  wn1Title: ['٦ تفاسير في مكان واحد', '6 tafseers in one place', '6 tafsirs au même endroit', 'Tek yerde 6 tefsir', 'ایک ہی جگہ 6 تفاسیر', '6 tafsir dalam satu tempat', '6 tafsires en un solo lugar', '6 Tafsire an einem Ort', '6 тафсиров в одном месте'],
  wn1Desc: ['صار زر «التفسير» يعمل دائماً: اختر التفسير الميسر أو الجلالين أو الوسيط أو القرطبي أو البغوي أو تفسير معاني الكلمات، ويُحفظ اختيارك.', 'The Tafseer button now works reliably: choose Al-Muyassar, Al-Jalalayn, Al-Waseet, Al-Qurtubi, Al-Baghawi or the word-meanings tafseer. Your choice is remembered.', 'Le bouton Tafsir fonctionne désormais : choisissez Al-Muyassar, Al-Jalalayn, Al-Waseet, Al-Qurtubi, Al-Baghawi ou le tafsir des mots. Votre choix est mémorisé.', 'Tefsir düğmesi artık sorunsuz çalışıyor: Müyesser, Celâleyn, Vasît, Kurtubî, Begavî veya kelime anlamları tefsirini seçin. Seçiminiz hatırlanır.', 'تفسیر کا بٹن اب درست کام کرتا ہے: المیسر، الجلالین، الوسیط، القرطبی، البغوی یا الفاظ کے معانی والی تفسیر چنیں۔ آپ کا انتخاب محفوظ رہتا ہے۔', 'Tombol Tafsir kini berfungsi: pilih Al-Muyassar, Al-Jalalayn, Al-Waseet, Al-Qurthubi, Al-Baghawi atau tafsir makna kata. Pilihan Anda tersimpan.', 'El botón Tafsir ya funciona: elige Al-Muyassar, Al-Jalalayn, Al-Waseet, Al-Qurtubi, Al-Baghawi o el tafsir de significados. Tu elección se recuerda.', 'Die Tafsir-Taste funktioniert jetzt zuverlässig: Al-Muyassar, Al-Jalalayn, Al-Waseet, Al-Qurtubi, Al-Baghawi oder Wortbedeutungs-Tafsir. Deine Wahl wird gespeichert.', 'Кнопка «Тафсир» теперь работает: выберите аль-Муяссар, аль-Джалалайн, аль-Васит, аль-Куртуби, аль-Багави или тафсир значений слов. Выбор запоминается.'],
  wn2Title: ['واجهة كاملة بلغتك', 'Fully translated interface', 'Interface entièrement traduite', 'Tamamen çevrilmiş arayüz', 'مکمل ترجمہ شدہ انٹرفیس', 'Antarmuka sepenuhnya diterjemahkan', 'Interfaz totalmente traducida', 'Vollständig übersetzte Oberfläche', 'Полностью переведённый интерфейс'],
  wn2Desc: ['عند تغيير اللغة تتغير كل النصوص: الإعدادات والنوافذ والإشعارات والأزرار والأذكار وأسماء المصادر، في اللغات التسع.', 'Switching language now changes every text: settings, dialogs, notifications, buttons, azkar and source names, in all nine languages.', 'Le changement de langue traduit désormais tous les textes : réglages, fenêtres, notifications, boutons, adhkar et sources, dans les neuf langues.', 'Dil değiştirince tüm metinler değişir: ayarlar, pencereler, bildirimler, düğmeler, zikirler ve kaynak adları, dokuz dilde.', 'زبان بدلنے پر تمام متن بدل جاتا ہے: ترتیبات، ونڈوز، اطلاعات، بٹن، اذکار اور ماخذ، نو زبانوں میں۔', 'Ganti bahasa kini mengubah semua teks: pengaturan, dialog, notifikasi, tombol, zikir dan nama sumber, dalam sembilan bahasa.', 'Al cambiar de idioma cambian todos los textos: ajustes, ventanas, notificaciones, botones, adhkar y fuentes, en los nueve idiomas.', 'Beim Sprachwechsel ändern sich jetzt alle Texte: Einstellungen, Dialoge, Hinweise, Tasten, Adhkar und Quellen – in allen neun Sprachen.', 'При смене языка меняются все тексты: настройки, окна, уведомления, кнопки, азкары и названия источников — на всех девяти языках.'],
  wn3Title: ['خصوصية أقوى', 'Stronger privacy', 'Confidentialité renforcée', 'Daha güçlü gizlilik', 'مضبوط رازداری', 'Privasi lebih kuat', 'Mayor privacidad', 'Mehr Datenschutz', 'Больше приватности'],
  wn3Desc: ['لا تطلب الإضافة بعد الآن صلاحية الوصول إلى مواقع محددة عند التثبيت، ومفاتيح الخدمات لم تعد جزءاً من الشيفرة المنشورة.', 'The extension no longer asks for access to specific websites at install time, and service keys are no longer part of the published source code.', 'L’extension ne demande plus l’accès à des sites précis à l’installation, et les clés de service ne font plus partie du code publié.', 'Eklenti artık kurulumda belirli sitelere erişim istemiyor ve servis anahtarları yayımlanan kodda yer almıyor.', 'اب انسٹال کے وقت مخصوص ویب سائٹس تک رسائی نہیں مانگی جاتی، اور سروس کیز شائع شدہ کوڈ میں شامل نہیں رہیں۔', 'Ekstensi tidak lagi meminta akses ke situs tertentu saat instalasi, dan kunci layanan tidak lagi ada di kode yang dipublikasikan.', 'La extensión ya no pide acceso a sitios concretos al instalar, y las claves de servicio ya no forman parte del código publicado.', 'Die Erweiterung fragt bei der Installation keinen Zugriff auf bestimmte Websites mehr an, und Dienstschlüssel sind nicht mehr im veröffentlichten Quellcode.', 'Расширение больше не запрашивает доступ к конкретным сайтам при установке, а ключи сервисов больше не входят в опубликованный код.'],
  shareMsg: ['أثر تاب — إضافة تحوّل تبويبك الجديد إلى آية ومواقيت صلاة وأذكار. شارك الثواب وانشرها ✨', 'Athar TAB — an extension that turns your new tab into a Quran verse, prayer times and azkar. Share the reward and spread it ✨', 'Athar TAB — une extension qui transforme votre nouvel onglet en verset, horaires de prière et adhkar. Partagez-la ✨', 'Athar TAB — yeni sekmenizi ayet, namaz vakitleri ve zikirlere dönüştüren bir eklenti. Paylaşın, sevabına ortak olun ✨', 'اثر ٹیب — نیا ٹیب آیت، اوقاتِ نماز اور اذکار میں بدل دینے والی ایکسٹینشن۔ شیئر کریں اور ثواب پائیں ✨', 'Athar TAB — ekstensi yang mengubah tab baru menjadi ayat, waktu salat, dan zikir. Bagikan dan raih pahalanya ✨', 'Athar TAB — una extensión que convierte tu nueva pestaña en una aleya, horarios de oración y adhkar. Compártela ✨', 'Athar TAB — eine Erweiterung, die den neuen Tab in Koranvers, Gebetszeiten und Adhkar verwandelt. Teile sie ✨', 'Athar TAB — расширение, превращающее новую вкладку в аят, время намазов и азкары. Поделитесь ✨'],
  wn4Title: ['إشعار الأذان وعدّاد على الأيقونة', 'Azan notifications & icon countdown', 'Notification d’Adhan et compte à rebours', 'Ezan bildirimi ve simge geri sayımı', 'اذان کی اطلاع اور آئیکن پر الٹی گنتی', 'Notifikasi adzan & hitung mundur ikon', 'Notificación del azan y cuenta atrás', 'Adhan-Hinweis & Countdown am Symbol', 'Уведомление об азане и отсчёт на иконке'],
  wn4Desc: ['أُصلح عدم ظهور إشعار الأذان مع تشغيل الصوت، وصار على أيقونة الإضافة عدّاد حيّ للصلاة القادمة (يتحول للأحمر عند الاقتراب) وعند الأذان تظهر كلمة «الآن».', 'Fixed the Azan notification not appearing while the sound played. The toolbar icon now shows a live countdown to the next prayer (turning red as it nears) and “NOW” at the adhan.', 'Correction : la notification d’Adhan ne s’affichait pas quand le son jouait. L’icône affiche maintenant le compte à rebours de la prochaine prière (rouge à l’approche) et « MAINT » à l’Adhan.', 'Ezan çalarken bildirimin görünmemesi düzeltildi. Araç çubuğu simgesi artık sonraki vakte canlı geri sayım gösteriyor (yaklaşınca kırmızı) ve ezanda “ŞİMDİ” yazıyor.', 'اذان کی آواز کے ساتھ اطلاع نہ آنے کا مسئلہ حل ہوا۔ آئیکن پر اگلی نماز کی الٹی گنتی نظر آتی ہے (قریب آنے پر سرخ) اور اذان پر «اب» لکھا آتا ہے۔', 'Memperbaiki notifikasi adzan yang tidak muncul saat suara diputar. Ikon kini menampilkan hitung mundur shalat berikutnya (merah saat dekat) dan “KINI” saat adzan.', 'Corregido: el aviso del azan no aparecía mientras sonaba. El icono muestra ahora la cuenta atrás de la próxima oración (rojo al acercarse) y “AHORA” en el azan.', 'Behoben: Der Adhan-Hinweis erschien nicht, während der Ton lief. Das Symbol zeigt jetzt einen Live-Countdown zum nächsten Gebet (rot kurz davor) und „JETZT“ beim Adhan.', 'Исправлено: уведомление об азане не появлялось при звуке. Иконка теперь показывает отсчёт до следующего намаза (краснеет при приближении) и «СЕЙЧАС» во время азана.']
};

function buildRuntime() {
  const out = {};
  RUNTIME_ORDER.forEach((l) => { out[l] = {}; });
  for (const [key, arr] of Object.entries(RUNTIME)) {
    RUNTIME_ORDER.forEach((l, i) => { out[l][key] = arr[i]; });
  }
  return out;
}

function buildExtraFull() {
  const out = {};
  EXTRA_ORDER.forEach((l) => { out[l] = {}; });
  for (const [key, arr] of Object.entries(EXTRA_FULL)) {
    EXTRA_ORDER.forEach((l, i) => { out[l][key] = arr[i]; });
  }
  return out;
}

export const RUNTIME_LOCALES = buildRuntime();
export const EXTRA_FULL_LOCALES = buildExtraFull();
