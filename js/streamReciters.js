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
const MQ = 'https://cdn.mp3quran.net/audio/islam-sobhi/r1/';
const BM = 'https://media.way2quran.com/basl-mwns/hafs-an-asim/';
const AM = 'https://media.way2quran.com/abdul-rahman-musaad/hafs-an-asim/';
const OD = 'https://media.way2quran.com/omar-diaa-al-din/hafs-an-asim/';
const MA = 'https://media.way2quran.com/muhammad-abadh/hafs-an-asim/';
const KB = 'https://archive.org/download/ALKABBAH.COM-KAMEL-BAHTIMY/Alkabbah.com';
const W2 ='https://media.way2quran.com/islam-sobhi/hafs-an-asim/';
export const LIMITED_RECITERS = [
  {
    id: 'sq.21',
    name: 'عبدالرحمن مسعد',
    nameEn: 'Abdulrahman Mosad',
    limited: {
      surahs: {
        29: IA + '029.mp3', 32: IA + '032.mp3', 49: IA + '049.mp3', 73: IA + '073.mp3', 78: IA + '078.mp3',
        87: IA + '087.mp3', 88: IA + '088.mp3', 100: IA + '100.mp3', 107: IA + '107.mp3',
        11: AM + '011.mp3', 15: AM + '015.mp3', 17: AM + '017.mp3', 25: AM + '025.mp3', 67: AM + '067.mp3', 93: AM + '093.mp3', 94: AM + '094.mp3', 95: AM + '095.mp3', 101: AM + '101.mp3', 112: AM + '112.mp3', 113: AM + '113.mp3', 114: AM + '114.mp3'
      }
    }
  },
  {
    id: 'mq.253',
    name: 'إسلام صبحي',
    nameEn: 'Islam Sobhi',
    // mp3quran.net hosts 109 surahs, way2quran.com the remaining 5 (37, 39, 40, 45, 65); no ayah timings published
    limited: {
      surahs: {
        1: MQ + '001.mp3', 2: MQ + '002.mp3', 3: MQ + '003.mp3', 4: MQ + '004.mp3', 5: MQ + '005.mp3', 6: MQ + '006.mp3',
        7: MQ + '007.mp3', 8: MQ + '008.mp3', 9: MQ + '009.mp3', 10: MQ + '010.mp3', 11: MQ + '011.mp3', 12: MQ + '012.mp3',
        13: MQ + '013.mp3', 14: MQ + '014.mp3', 15: MQ + '015.mp3', 16: MQ + '016.mp3', 17: MQ + '017.mp3', 18: MQ + '018.mp3',
        19: MQ + '019.mp3', 20: MQ + '020.mp3', 21: MQ + '021.mp3', 22: MQ + '022.mp3', 23: MQ + '023.mp3', 24: MQ + '024.mp3',
        25: MQ + '025.mp3', 26: MQ + '026.mp3', 27: MQ + '027.mp3', 28: MQ + '028.mp3', 29: MQ + '029.mp3', 30: MQ + '030.mp3',
        31: MQ + '031.mp3', 32: MQ + '032.mp3', 33: MQ + '033.mp3', 34: MQ + '034.mp3', 35: MQ + '035.mp3', 36: MQ + '036.mp3',
        37: W2 + '037.mp3', 38: MQ + '038.mp3', 39: W2 + '039.mp3', 40: W2 + '040.mp3', 41: MQ + '041.mp3', 42: MQ + '042.mp3',
        43: MQ + '043.mp3', 44: MQ + '044.mp3', 45: W2 + '045.mp3', 46: MQ + '046.mp3', 47: MQ + '047.mp3', 48: MQ + '048.mp3',
        49: MQ + '049.mp3', 50: MQ + '050.mp3', 51: MQ + '051.mp3', 52: MQ + '052.mp3', 53: MQ + '053.mp3', 54: MQ + '054.mp3',
        55: MQ + '055.mp3', 56: MQ + '056.mp3', 57: MQ + '057.mp3', 58: MQ + '058.mp3', 59: MQ + '059.mp3', 60: MQ + '060.mp3',
        61: MQ + '061.mp3', 62: MQ + '062.mp3', 63: MQ + '063.mp3', 64: MQ + '064.mp3', 65: W2 + '065.mp3', 66: MQ + '066.mp3',
        67: MQ + '067.mp3', 68: MQ + '068.mp3', 69: MQ + '069.mp3', 70: MQ + '070.mp3', 71: MQ + '071.mp3', 72: MQ + '072.mp3',
        73: MQ + '073.mp3', 74: MQ + '074.mp3', 75: MQ + '075.mp3', 76: MQ + '076.mp3', 77: MQ + '077.mp3', 78: MQ + '078.mp3',
        79: MQ + '079.mp3', 80: MQ + '080.mp3', 81: MQ + '081.mp3', 82: MQ + '082.mp3', 83: MQ + '083.mp3', 84: MQ + '084.mp3',
        85: MQ + '085.mp3', 86: MQ + '086.mp3', 87: MQ + '087.mp3', 88: MQ + '088.mp3', 89: MQ + '089.mp3', 90: MQ + '090.mp3',
        91: MQ + '091.mp3', 92: MQ + '092.mp3', 93: MQ + '093.mp3', 94: MQ + '094.mp3', 95: MQ + '095.mp3', 96: MQ + '096.mp3',
        97: MQ + '097.mp3', 98: MQ + '098.mp3', 99: MQ + '099.mp3', 100: MQ + '100.mp3', 101: MQ + '101.mp3', 102: MQ + '102.mp3',
        103: MQ + '103.mp3', 104: MQ + '104.mp3', 105: MQ + '105.mp3', 106: MQ + '106.mp3', 107: MQ + '107.mp3', 108: MQ + '108.mp3',
        109: MQ + '109.mp3', 110: MQ + '110.mp3', 111: MQ + '111.mp3', 112: MQ + '112.mp3', 113: MQ + '113.mp3', 114: MQ + '114.mp3'
      }
    }
  },
  {
    id: 'w2.basl-mwns',
    name: 'باسل مؤنس',
    nameEn: 'Basil Mounis',
    // way2quran.com (Hafs an Asim): 66 full surahs; no ayah timings published
    limited: {
      surahs: {
        1: BM + '001.mp3', 8: BM + '008.mp3', 9: BM + '009.mp3', 11: BM + '011.mp3', 14: BM + '014.mp3', 15: BM + '015.mp3',
        18: BM + '018.mp3', 20: BM + '020.mp3', 22: BM + '022.mp3', 23: BM + '023.mp3', 25: BM + '025.mp3', 28: BM + '028.mp3',
        29: BM + '029.mp3', 30: BM + '030.mp3', 31: BM + '031.mp3', 34: BM + '034.mp3', 35: BM + '035.mp3', 36: BM + '036.mp3',
        37: BM + '037.mp3', 42: BM + '042.mp3', 43: BM + '043.mp3', 44: BM + '044.mp3', 45: BM + '045.mp3', 46: BM + '046.mp3',
        47: BM + '047.mp3', 50: BM + '050.mp3', 52: BM + '052.mp3', 53: BM + '053.mp3', 54: BM + '054.mp3', 55: BM + '055.mp3',
        56: BM + '056.mp3', 57: BM + '057.mp3', 59: BM + '059.mp3', 60: BM + '060.mp3', 61: BM + '061.mp3', 62: BM + '062.mp3',
        63: BM + '063.mp3', 64: BM + '064.mp3', 67: BM + '067.mp3', 68: BM + '068.mp3', 69: BM + '069.mp3', 73: BM + '073.mp3',
        74: BM + '074.mp3', 75: BM + '075.mp3', 77: BM + '077.mp3', 78: BM + '078.mp3', 82: BM + '082.mp3', 83: BM + '083.mp3',
        84: BM + '084.mp3', 85: BM + '085.mp3', 86: BM + '086.mp3', 87: BM + '087.mp3', 88: BM + '088.mp3', 89: BM + '089.mp3',
        90: BM + '090.mp3', 91: BM + '091.mp3', 92: BM + '092.mp3', 93: BM + '093.mp3', 99: BM + '099.mp3', 103: BM + '103.mp3',
        106: BM + '106.mp3', 107: BM + '107.mp3', 109: BM + '109.mp3', 112: BM + '112.mp3', 113: BM + '113.mp3', 114: BM + '114.mp3'
      }
    }
  },
  {
    id: 'w2.omar-diaa-al-din',
    name: 'عمر ضياء الدين',
    nameEn: 'Omar Diaa Al-Din',
    // way2quran.com (Hafs an Asim): 51 full surahs; no ayah timings published
    limited: {
      surahs: {
        2: OD + '002.mp3', 3: OD + '003.mp3', 4: OD + '004.mp3', 5: OD + '005.mp3', 6: OD + '006.mp3', 8: OD + '008.mp3',
        9: OD + '009.mp3', 10: OD + '010.mp3', 12: OD + '012.mp3', 15: OD + '015.mp3', 17: OD + '017.mp3', 18: OD + '018.mp3',
        19: OD + '019.mp3', 20: OD + '020.mp3', 23: OD + '023.mp3', 24: OD + '024.mp3', 25: OD + '025.mp3', 29: OD + '029.mp3',
        31: OD + '031.mp3', 32: OD + '032.mp3', 33: OD + '033.mp3', 34: OD + '034.mp3', 35: OD + '035.mp3', 40: OD + '040.mp3',
        44: OD + '044.mp3', 47: OD + '047.mp3', 49: OD + '049.mp3', 50: OD + '050.mp3', 53: OD + '053.mp3', 55: OD + '055.mp3',
        56: OD + '056.mp3', 57: OD + '057.mp3', 58: OD + '058.mp3', 59: OD + '059.mp3', 60: OD + '060.mp3', 62: OD + '062.mp3',
        63: OD + '063.mp3', 64: OD + '064.mp3', 66: OD + '066.mp3', 67: OD + '067.mp3', 68: OD + '068.mp3', 69: OD + '069.mp3',
        70: OD + '070.mp3', 71: OD + '071.mp3', 72: OD + '072.mp3', 73: OD + '073.mp3', 74: OD + '074.mp3', 75: OD + '075.mp3',
        76: OD + '076.mp3', 77: OD + '077.mp3', 78: OD + '078.mp3'
      }
    }
  },
  {
    id: 'w2.muhammad-abadh',
    name: 'محمد عبادة',
    nameEn: 'Muhammad Ibadah',
    // way2quran.com (Hafs an Asim): 114 full surahs; no ayah timings published
    limited: {
      surahs: {
        1: MA + '001.mp3', 2: MA + '002.mp3', 3: MA + '003.mp3', 4: MA + '004.mp3', 5: MA + '005.mp3', 6: MA + '006.mp3',
        7: MA + '007.mp3', 8: MA + '008.mp3', 9: MA + '009.mp3', 10: MA + '010.mp3', 11: MA + '011.mp3', 12: MA + '012.mp3',
        13: MA + '013.mp3', 14: MA + '014.mp3', 15: MA + '015.mp3', 16: MA + '016.mp3', 17: MA + '017.mp3', 18: MA + '018.mp3',
        19: MA + '019.mp3', 20: MA + '020.mp3', 21: MA + '021.mp3', 22: MA + '022.mp3', 23: MA + '023.mp3', 24: MA + '024.mp3',
        25: MA + '025.mp3', 26: MA + '026.mp3', 27: MA + '027.mp3', 28: MA + '028.mp3', 29: MA + '029.mp3', 30: MA + '030.mp3',
        31: MA + '031.mp3', 32: MA + '032.mp3', 33: MA + '033.mp3', 34: MA + '034.mp3', 35: MA + '035.mp3', 36: MA + '036.mp3',
        37: MA + '037.mp3', 38: MA + '038.mp3', 39: MA + '039.mp3', 40: MA + '040.mp3', 41: MA + '041.mp3', 42: MA + '042.mp3',
        43: MA + '043.mp3', 44: MA + '044.mp3', 45: MA + '045.mp3', 46: MA + '046.mp3', 47: MA + '047.mp3', 48: MA + '048.mp3',
        49: MA + '049.mp3', 50: MA + '050.mp3', 51: MA + '051.mp3', 52: MA + '052.mp3', 53: MA + '053.mp3', 54: MA + '054.mp3',
        55: MA + '055.mp3', 56: MA + '056.mp3', 57: MA + '057.mp3', 58: MA + '058.mp3', 59: MA + '059.mp3', 60: MA + '060.mp3',
        61: MA + '061.mp3', 62: MA + '062.mp3', 63: MA + '063.mp3', 64: MA + '064.mp3', 65: MA + '065.mp3', 66: MA + '066.mp3',
        67: MA + '067.mp3', 68: MA + '068.mp3', 69: MA + '069.mp3', 70: MA + '070.mp3', 71: MA + '071.mp3', 72: MA + '072.mp3',
        73: MA + '073.mp3', 74: MA + '074.mp3', 75: MA + '075.mp3', 76: MA + '076.mp3', 77: MA + '077.mp3', 78: MA + '078.mp3',
        79: MA + '079.mp3', 80: MA + '080.mp3', 81: MA + '081.mp3', 82: MA + '082.mp3', 83: MA + '083.mp3', 84: MA + '084.mp3',
        85: MA + '085.mp3', 86: MA + '086.mp3', 87: MA + '087.mp3', 88: MA + '088.mp3', 89: MA + '089.mp3', 90: MA + '090.mp3',
        91: MA + '091.mp3', 92: MA + '092.mp3', 93: MA + '093.mp3', 94: MA + '094.mp3', 95: MA + '095.mp3', 96: MA + '096.mp3',
        97: MA + '097.mp3', 98: MA + '098.mp3', 99: MA + '099.mp3', 100: MA + '100.mp3', 101: MA + '101.mp3', 102: MA + '102.mp3',
        103: MA + '103.mp3', 104: MA + '104.mp3', 105: MA + '105.mp3', 106: MA + '106.mp3', 107: MA + '107.mp3', 108: MA + '108.mp3',
        109: MA + '109.mp3', 110: MA + '110.mp3', 111: MA + '111.mp3', 112: MA + '112.mp3', 113: MA + '113.mp3', 114: MA + '114.mp3'
      }
    }
  },
  {
    id: 'ak.kamel-bahtimy',
    name: 'كامل يوسف البهتيمي',
    nameEn: 'Kamel Yousef Al-Bahtimy',
    // alkabbah.com playlist 27520 (rare/khashi'a recitations, Hafs an Asim): only the full-surah files
    limited: {
      surahs: {
        3: KB + '028-.mp3', 5: KB + '232-.mp3', 7: KB + '064-.mp3', 9: KB + '112-.mp3', 10: KB + '359-.mp3', 13: KB + '146-.mp3',
        14: KB + '012-.mp3', 16: KB + '255-.mp3', 18: KB + '222-.mp3', 19: KB + '346-.mp3', 20: KB + '310-.mp3', 21: KB + '070-.mp3',
        28: KB + '200-.mp3', 32: KB + '155-.mp3', 33: KB + '040-.mp3', 35: KB + '312-.mp3', 42: KB + '162-.mp3', 47: KB + '333-.mp3',
        55: KB + '139-.mp3', 56: KB + '287-.mp3', 86: KB + '171-.mp3', 91: KB + '158-.mp3'
      }
    }
  }
];
