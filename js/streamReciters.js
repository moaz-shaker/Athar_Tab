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
  { id: 'mq.314', name: 'أنس العمادي', nameEn: 'Anas Al-Emadi', stream: { read: 314, server: 'https://cdn.mp3quran.net/audio/anas-emadi/r1/' } },
  // Added from the mp3quran.net catalogue (complete 114-surah recitation + ayah timings, verified live)
  { id: 'mq.3', name: 'إبراهيم العسيري', nameEn: 'Ibrahim Asiri', stream: { read: 3, server: 'https://cdn.mp3quran.net/audio/ibrahim-asiri/r1/' } },
  { id: 'mq.13', name: 'الزين محمد أحمد', nameEn: 'Zain Ahmad', stream: { read: 13, server: 'https://cdn.mp3quran.net/audio/zain-ahmad/r1/' } },
  { id: 'mq.16', name: 'العيون الكوشي (رواية ورش)', nameEn: 'Laayoun Kouchi (Warsh)', rewaya: 'warsh', stream: { read: 16, server: 'https://cdn.mp3quran.net/audio/laayoun-kouchi/r1/' } },
  { id: 'mq.38', name: 'شيرزاد عبدالرحمن طاهر', nameEn: 'Shirzad Taher', stream: { read: 38, server: 'https://cdn.mp3quran.net/audio/shirzad-taher/r1/' } },
  { id: 'mq.39', name: 'صابر عبدالحكم', nameEn: 'Saber Abdulhakam', stream: { read: 39, server: 'https://cdn.mp3quran.net/audio/saber-abdulhakam/r1/' } },
  { id: 'mq.65', name: 'عبدالرشيد صوفي (رواية السوسي)', nameEn: 'Abdulrasheed Sufi (As-Susi)', rewaya: 'susi', stream: { read: 65, server: 'https://cdn.mp3quran.net/audio/abdulrasheed-sufi/r2/' } },
  { id: 'mq.70', name: 'عبدالهادي أحمد كناكري', nameEn: 'Abdulhadi Kanakeri', stream: { read: 70, server: 'https://cdn.mp3quran.net/audio/abdulhadi-kanakeri/r1/' } },
  { id: 'mq.71', name: 'عبدالودود حنيف', nameEn: 'Abdulwadood Haneef', stream: { read: 71, server: 'https://cdn.mp3quran.net/audio/abdulwadood-haneef/r1/' } },
  { id: 'mq.72', name: 'عبدالولي الأركاني', nameEn: 'Abdulwali Arkani', stream: { read: 72, server: 'https://cdn.mp3quran.net/audio/abdulwali-arkani/r1/' } },
  { id: 'mq.75', name: 'علي بن عبدالرحمن الحذيفي (رواية قالون)', nameEn: 'Ali Hudhaifi (Qalun)', rewaya: 'qalun', stream: { read: 75, server: 'https://cdn.mp3quran.net/audio/ali-hudhaifi/r2/' } },
  { id: 'mq.78', name: 'عماد زهير حافظ', nameEn: 'Imad Hafez', stream: { read: 78, server: 'https://cdn.mp3quran.net/audio/imad-hafez/r1/' } },
  { id: 'mq.80', name: 'عمر القزابري (رواية ورش)', nameEn: 'Omar Kazabri (Warsh)', rewaya: 'warsh', stream: { read: 80, server: 'https://cdn.mp3quran.net/audio/omar-kazabri/r1/' } },
  { id: 'mq.110', name: 'محمد صالح عالم شاه', nameEn: 'Muhammad Shah', stream: { read: 110, server: 'https://cdn.mp3quran.net/audio/muhammad-shah/r1/' } },
  { id: 'mq.120', name: 'محمود خليل الحصري (رواية ورش)', nameEn: 'Mahmoud Husary (Warsh)', rewaya: 'warsh', stream: { read: 120, server: 'https://cdn.mp3quran.net/audio/mahmoud-husary/r3/' } },
  { id: 'mq.122', name: 'محمود علي البنا (مجود)', nameEn: 'Mahmoud Banna (Mujawwad)', rewaya: 'mujawwad', stream: { read: 122, server: 'https://cdn.mp3quran.net/audio/mahmoud-banna/r2/' } },
  { id: 'mq.133', name: 'ماهر المعيقلي (مجود)', nameEn: 'Maher Muaiqly (Mujawwad)', rewaya: 'mujawwad', stream: { read: 133, server: 'https://cdn.mp3quran.net/audio/maher-muaiqly/r3/' } },
  { id: 'mq.134', name: 'محمد سايد (رواية ورش)', nameEn: 'Muhammad Saayed (Warsh)', rewaya: 'warsh', stream: { read: 134, server: 'https://cdn.mp3quran.net/audio/muhammad-saayed/r1/' } },
  { id: 'mq.159', name: 'خالد المهنا', nameEn: 'Khalid Mohanna', stream: { read: 159, server: 'https://cdn.mp3quran.net/audio/khalid-mohanna/r1/' } },
  { id: 'mq.193', name: 'يوسف بن نوح أحمد', nameEn: 'Yousef Ahmad', stream: { read: 193, server: 'https://cdn.mp3quran.net/audio/yousef-ahmad/r1/' } },
  { id: 'mq.201', name: 'أحمد الطرابلسي', nameEn: 'Ahmad Tarabulsi', stream: { read: 201, server: 'https://cdn.mp3quran.net/audio/ahmad-tarabulsi/r2/' } },
  { id: 'mq.208', name: 'الدوكالي محمد العالم (رواية قالون)', nameEn: 'Dokali Alim (Qalun)', rewaya: 'qalun', stream: { read: 208, server: 'https://cdn.mp3quran.net/audio/dokali-alim/r1/' } },
  { id: 'mq.229', name: 'محمد خليل القارئ', nameEn: 'Muhammad Khalil', stream: { read: 229, server: 'https://cdn.mp3quran.net/audio/muhammad-khalil/r1/' } },
  { id: 'mq.232', name: 'إبراهيم الدوسري', nameEn: 'Ibrahim Dosari', stream: { read: 232, server: 'https://cdn.mp3quran.net/audio/ibrahim-dosari/r2/' } },
  { id: 'mq.244', name: 'عبدالله الخلف', nameEn: 'Abdullah Khalaf', stream: { read: 244, server: 'https://cdn.mp3quran.net/audio/abdullah-khalaf/r1/' } },
  { id: 'mq.256', name: 'أحمد خليل شاهين', nameEn: 'Ahmad Shaheen', stream: { read: 256, server: 'https://cdn.mp3quran.net/audio/ahmad-shaheen/r1/' } },
  { id: 'mq.258', name: 'عبدالرشيد صوفي', nameEn: 'Abdulrasheed Sufi', stream: { read: 258, server: 'https://cdn.mp3quran.net/audio/abdulrasheed-sufi/r3/' } },
  { id: 'mq.268', name: 'بيشه وا قادر الكردي', nameEn: 'Peshawa Kurdi', stream: { read: 268, server: 'https://cdn.mp3quran.net/audio/peshawa-kurdi/r1/' } },
  { id: 'mq.269', name: 'محمود خليل الحصري (رواية الدوري)', nameEn: 'Mahmoud Husary (Ad-Duri)', rewaya: 'duri', stream: { read: 269, server: 'https://cdn.mp3quran.net/audio/mahmoud-husary/r4/' } },
  { id: 'mq.270', name: 'محمود خليل الحصري (رواية قالون)', nameEn: 'Mahmoud Husary (Qalun)', rewaya: 'qalun', stream: { read: 270, server: 'https://cdn.mp3quran.net/audio/mahmoud-husary/r5/' } },
  { id: 'mq.288', name: 'مصطفى إسماعيل (مجود)', nameEn: 'Mustafa Ismail (Mujawwad)', rewaya: 'mujawwad', stream: { read: 288, server: 'https://cdn.mp3quran.net/audio/mustafa-ismail/r2/' } },
  { id: 'mq.294', name: 'سيد أحمد هاشمي', nameEn: 'Sayed Hashemi', stream: { read: 294, server: 'https://cdn.mp3quran.net/audio/sayed-hashemi/r1/' } },
  { id: 'mq.295', name: 'خالد كريم محمدي', nameEn: 'Khalid Mohammadi', stream: { read: 295, server: 'https://cdn.mp3quran.net/audio/khalid-mohammadi/r1/' } },
  { id: 'mq.296', name: 'عكاشة كميني (رواية البزي)', nameEn: 'Okasha Kameny (Al-Bazzi)', rewaya: 'bazzi', stream: { read: 296, server: 'https://cdn.mp3quran.net/audio/okasha-kameny/r2/' } },
  { id: 'mq.299', name: 'حسن صالح', nameEn: 'Hassan Saleh', stream: { read: 299, server: 'https://cdn.mp3quran.net/audio/hassan-saleh/r1/' } },
  { id: 'mq.303', name: 'عيسى عمر سناكو', nameEn: 'Issa Sanankoua', stream: { read: 303, server: 'https://cdn.mp3quran.net/audio/issa-sanankoua/r1/' } },
  { id: 'mq.305', name: 'علي بن عبدالرحمن الحذيفي (رواية شعبة)', nameEn: 'Ali Hudhaifi (Shubah)', rewaya: 'shubah', stream: { read: 305, server: 'https://cdn.mp3quran.net/audio/ali-hudhaifi/r3/' } },
  { id: 'mq.340', name: 'محمد برهجي', nameEn: 'Muhammad Burhaji', stream: { read: 340, server: 'https://cdn.mp3quran.net/audio/muhammad-burhaji/r1/' } },
  { id: 'mq.10905', name: 'حسن الدغريري', nameEn: 'Hassan Daghriri', stream: { read: 10905, server: 'https://cdn.mp3quran.net/audio/hassan-daghriri/r1/' } }
];

/**
 * Limited reciters: only some surahs are published (one mp3 per surah, no ayah timings).
 * The player estimates where each ayah is from its text length, so the verse follows approximately.
 * Source: surahquran.com (files hosted on archive.org). Excerpt-only recordings (Yunus, Maryam,
 * Al-Mu'minun) are left out on purpose: the verse range inside them is unknown.
 */
const IA = 'https://archive.org/download/010_20221110/';
export const LIMITED_RECITERS = [
  {
    id: 'sq.21',
    name: 'عبدالرحمن مسعد (٩ سور)',
    nameEn: 'Abdulrahman Mosad (9 surahs)',
    limited: {
      surahs: {
        29: IA + '029.mp3', 32: IA + '032.mp3', 49: IA + '049.mp3', 73: IA + '073.mp3', 78: IA + '078.mp3',
        87: IA + '087.mp3', 88: IA + '088.mp3', 100: IA + '100.mp3', 107: IA + '107.mp3'
      }
    }
  }
];
