/**
 * Athar TAB - Streamed reciters (mp3quran.net)
 * These reciters publish one MP3 per surah plus ayah timings, so they are played by
 * SurahStreamPlayer (js/streamPlayer.js) instead of the per-ayah gapless player.
 * Every entry was verified live: complete 114-surah recitation + ayah timing data.
 */
export const STREAM_RECITERS = [
  { id: 'mq.6', name: 'أحمد الحواشي', nameEn: 'Ahmad Al-Hawashi', stream: { read: 6, server: 'https://cdn.mp3quran.net/audio/ahmad-hawashi/r1/' } },
  { id: 'mq.8', name: 'أحمد صابر', nameEn: 'Ahmad Saber', stream: { read: 8, server: 'https://cdn.mp3quran.net/audio/ahmad-saber/r1/' } },
  { id: 'mq.12', name: 'إدريس أبكر', nameEn: 'Idrees Abkar', stream: { read: 12, server: 'https://cdn.mp3quran.net/audio/idrees-abkar/r1/' } },
  { id: 'mq.17', name: 'توفيق الصايغ', nameEn: 'Tawfeeq As-Sayegh', stream: { read: 17, server: 'https://cdn.mp3quran.net/audio/tawfeeq-sayegh/r1/' } },
  { id: 'mq.20', name: 'خالد الجليل', nameEn: 'Khalid Al-Jalil', stream: { read: 20, server: 'https://cdn.mp3quran.net/audio/khalid-jalil/r1/' } },
  { id: 'mq.22', name: 'خالد عبدالكافي', nameEn: 'Khalid Abdulkafi', stream: { read: 22, server: 'https://cdn.mp3quran.net/audio/khalid-abdulkafi/r1/' } },
  { id: 'mq.25', name: 'داود حمزة', nameEn: 'Dawood Hamza', stream: { read: 25, server: 'https://cdn.mp3quran.net/audio/dawood-hamza/r1/' } },
  { id: 'mq.33', name: 'زكي داغستاني', nameEn: 'Zaki Daghistani', stream: { read: 33, server: 'https://cdn.mp3quran.net/audio/zaki-daghistani/r1/' } },
  { id: 'mq.40', name: 'صالح الصاهود', nameEn: 'Saleh As-Sahood', stream: { read: 40, server: 'https://cdn.mp3quran.net/audio/saleh-sahood/r1/' } },
  { id: 'mq.42', name: 'صالح الهبدان', nameEn: 'Saleh Al-Habdan', stream: { read: 42, server: 'https://cdn.mp3quran.net/audio/saleh-habdan/r1/' } },
  { id: 'mq.44', name: 'صلاح الهاشم', nameEn: 'Salah Al-Hashim', stream: { read: 44, server: 'https://cdn.mp3quran.net/audio/salah-hashim/r1/' } },
  { id: 'mq.48', name: 'عادل ريان', nameEn: 'Adel Rayyan', stream: { read: 48, server: 'https://cdn.mp3quran.net/audio/adel-rayyan/r1/' } },
  { id: 'mq.49', name: 'عبدالبارئ الثبيتي', nameEn: 'Abdulbari Ath-Thubaity', stream: { read: 49, server: 'https://cdn.mp3quran.net/audio/abdulbari-thubaiti/r1/' } },
  { id: 'mq.50', name: 'عبدالبارئ محمد', nameEn: 'Abdulbari Muhammad', stream: { read: 50, server: 'https://cdn.mp3quran.net/audio/abdulbari-muhammad/r1/' } },
  { id: 'mq.55', name: 'عبدالعزيز الأحمد', nameEn: 'Abdulaziz Al-Ahmad', stream: { read: 55, server: 'https://cdn.mp3quran.net/audio/abdulaziz-ahmad/r1/' } },
  { id: 'mq.56', name: 'عبدالعزيز الزهراني', nameEn: 'Abdulaziz Az-Zahrani', stream: { read: 56, server: 'https://cdn.mp3quran.net/audio/abdulaziz-zahrani/r1/' } },
  { id: 'mq.58', name: 'عبدالله البعيجان', nameEn: 'Abdullah Al-Buaijan', stream: { read: 58, server: 'https://cdn.mp3quran.net/audio/abdullah-buaijan/r1/' } },
  { id: 'mq.61', name: 'عبدالله خياط', nameEn: 'Abdullah Khayyat', stream: { read: 61, server: 'https://cdn.mp3quran.net/audio/abdullah-khayyat/r1/' } },
  { id: 'mq.66', name: 'عبدالمحسن الحارثي', nameEn: 'Abdulmohsen Al-Harthi', stream: { read: 66, server: 'https://cdn.mp3quran.net/audio/abdulmohsen-harthi/r1/' } },
  { id: 'mq.69', name: 'عبدالمحسن العبيكان', nameEn: 'Abdulmohsen Al-Obaikan', stream: { read: 69, server: 'https://cdn.mp3quran.net/audio/abdulmohsen-obaikan/r1/' } },
  { id: 'mq.87', name: 'نبيل الرفاعي', nameEn: 'Nabil Ar-Rifai', stream: { read: 87, server: 'https://cdn.mp3quran.net/audio/nabil-rifai/r1/' } },
  { id: 'mq.88', name: 'نعمة الحسان', nameEn: 'Neama Al-Hassan', stream: { read: 88, server: 'https://cdn.mp3quran.net/audio/neama-hassan/r1/' } },
  { id: 'mq.139', name: 'ماجد الزامل', nameEn: 'Majed Al-Zamil', stream: { read: 139, server: 'https://cdn.mp3quran.net/audio/majed-zamil/r1/' } },
  { id: 'mq.181', name: 'جمعان العصيمي', nameEn: 'Jamaan Al-Osaimi', stream: { read: 181, server: 'https://cdn.mp3quran.net/audio/jamaan-osaimi/r1/' } },
  { id: 'mq.198', name: 'محمد رشاد الشريف', nameEn: 'Muhammad Rashad Ash-Sharif', stream: { read: 198, server: 'https://cdn.mp3quran.net/audio/muhammad-shareef/r1/' } },
  { id: 'mq.203', name: 'أحمد عامر', nameEn: 'Ahmad Amer', stream: { read: 203, server: 'https://cdn.mp3quran.net/audio/ahmad-amer/r1/' } },
  { id: 'mq.217', name: 'بندر بليله', nameEn: 'Bandar Baleela', stream: { read: 217, server: 'https://cdn.mp3quran.net/audio/bandar-baleela/r1/' } },
  { id: 'mq.219', name: 'وديع اليمني', nameEn: 'Wadee Al-Yamani', stream: { read: 219, server: 'https://cdn.mp3quran.net/audio/wadee-yamani/r1/' } },
  { id: 'mq.221', name: 'رعد محمد الكردي', nameEn: 'Raad Al-Kurdi', stream: { read: 221, server: 'https://cdn.mp3quran.net/audio/raad-kurdi/r1/' } },
  { id: 'mq.225', name: 'عبدالرحمن العوسي', nameEn: 'Abdulrahman Al-Oosi', stream: { read: 225, server: 'https://cdn.mp3quran.net/audio/abdulrahman-oosi/r1/' } },
  { id: 'mq.236', name: 'عبدالرحمن الماجد', nameEn: 'Abdulrahman Al-Majed', stream: { read: 236, server: 'https://cdn.mp3quran.net/audio/abdulrahman-majed/r1/' } },
  { id: 'mq.243', name: 'عبدالله الموسى', nameEn: 'Abdullah Al-Mousa', stream: { read: 243, server: 'https://cdn.mp3quran.net/audio/abdullah-mousa/r1/' } },
  { id: 'mq.245', name: 'منصور السالمي', nameEn: 'Mansour As-Salimi', stream: { read: 245, server: 'https://cdn.mp3quran.net/audio/mansour-salimi/r1/' } },
  { id: 'mq.250', name: 'محمد البخيت', nameEn: 'Muhammad Al-Bukhait', stream: { read: 250, server: 'https://cdn.mp3quran.net/audio/muhammad-bukhait/r1/' } },
  { id: 'mq.259', name: 'أحمد النفيس', nameEn: 'Ahmad An-Nufais', stream: { read: 259, server: 'https://cdn.mp3quran.net/audio/ahmad-nufais/r1/' } },
  { id: 'mq.265', name: 'أحمد ديبان', nameEn: 'Ahmad Deeban', stream: { read: 265, server: 'https://cdn.mp3quran.net/audio/ahmad-deeban/r1/' } },
  { id: 'mq.273', name: 'هيثم الدخين', nameEn: 'Haitham Al-Dokhain', stream: { read: 273, server: 'https://cdn.mp3quran.net/audio/haitham-dukhain/r1/' } },
  { id: 'mq.282', name: 'عبدالعزيز التركي', nameEn: 'Abdulaziz At-Turki', stream: { read: 282, server: 'https://cdn.mp3quran.net/audio/abdulaziz-turki/r1/' } },
  { id: 'mq.289', name: 'أحمد عيسى المعصراوي', nameEn: 'Ahmad Isa Al-Maasarawi', stream: { read: 289, server: 'https://cdn.mp3quran.net/audio/ahmad-masarawi/r1/' } },
  { id: 'mq.300', name: 'صالح الشمراني', nameEn: 'Saleh Ash-Shamrani', stream: { read: 300, server: 'https://cdn.mp3quran.net/audio/saleh-shamrani/r1/' } },
  { id: 'mq.314', name: 'أنس العمادي', nameEn: 'Anas Al-Emadi', stream: { read: 314, server: 'https://cdn.mp3quran.net/audio/anas-emadi/r1/' } }
];
