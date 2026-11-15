/**
 * Athar TAB - Developer / support links.
 * Fill in your own URLs here. Empty values stay clickable but show a
 * "not configured yet" toast, so nothing points to a wrong page.
 */
export const SUPPORT_CONFIG = {
  // e.g. 'https://buymeacoffee.com/yourname'
  buyMeACoffee: 'https://buymeacoffee.com/moazshaker',
  // e.g. 'https://paypal.me/yourname'
  paypal: '',
  // Contact email shown in the support popover
  email: 'moazshaker121@gmail.com',
  github: 'https://github.com/moaz-shaker',
  linkedin: 'https://www.linkedin.com/in/moazshaker',
  // Optional website
  website: '',
  // Link people receive when they press "Share Thawab"
  // (put your Chrome Web Store URL here once published)
  shareUrl: 'https://chromewebstore.google.com/detail/odjmepdgmofkhlehcmempjaiipoaknkh?utm_source=item-share-cb',
  shareText: 'أثر تاب — إضافة تحوّل تبويبك الجديد إلى آية ومواقيت صلاة وأذكار. شارك الثواب وانشرها ✨'
};

const ADHAN_CDN_BASE = 'https://raw.githubusercontent.com/Kiwifu/adhan-mp3/master/';

/**
 * 46 Verified Azan Voices (Aladhan / GitHub CDN - All MP3s live-checked)
 */
export const AZAN_VOICES = [
  {
    id: 'makkah',
    name: 'أذان الحرم المكي الشريف (علي بن أحمد ملا)',
    nameEn: 'Masjid al-Haram, Makkah (Ali Ahmad Mulla)',
    url: ADHAN_CDN_BASE + encodeURIComponent('Ali_Ibn_Ahmad_Mala_1_-_Al_Haram_Al_Maki_(علي_بن_أحمد_ملا_-_الحرم_المكي).mp3')
  },
  {
    id: 'madinah',
    name: 'أذان الحرم النبوي الشريف',
    nameEn: 'Al-Masjid an-Nabawi, Madinah',
    url: ADHAN_CDN_BASE + encodeURIComponent('Adhan_Al_Haram_Al_Madani_-_Al_Madinah_1_(أذان_الحرم_المدني_-_المدينة_المنورة).mp3')
  },
  {
    id: 'aqsa',
    name: 'أذان المسجد الأقصى المبارك',
    nameEn: 'Al-Aqsa Mosque, Jerusalem',
    url: ADHAN_CDN_BASE + encodeURIComponent('Adhan_Al_Aqsa_-_Jerusalem_(أذان_المسجد_الأقصى_-_القدس).mp3')
  },
  {
    id: 'makkah_fajr',
    name: 'أذان الفجر - الحرم المكي الشريف',
    nameEn: 'Fajr Azan — Makkah Al-Haram',
    url: ADHAN_CDN_BASE + encodeURIComponent('Adhan_Fajr_Al_Haram_Al_Maki_(أذان_الفجر_الحرم_المكي).mp3')
  },
  {
    id: 'madinah_fajr',
    name: 'أذان الفجر - الحرم النبوي الشريف',
    nameEn: 'Fajr Azan — Madinah Al-Haram',
    url: ADHAN_CDN_BASE + encodeURIComponent('Adhan_Fajr_Al_Haram_Al_Madani_(أذان_الفجر_الحرم_المدني).mp3')
  },
  {
    id: 'hadrawe',
    name: 'أذان الحرم المكي (الشيخ فاروق حضراوي)',
    nameEn: 'Makkah — Sheikh Faruq Hadrawe',
    url: ADHAN_CDN_BASE + encodeURIComponent('Faruq_Abdul_Rahman_Hadrawe_-_Al_Haram_Al_Maki_(فاروق_عبدالرحمن_حضراوي_-_الحرم_المكي).mp3')
  },
  {
    id: 'raml',
    name: 'أذان الحرم المكي (الشيخ محمد خليل رمل)',
    nameEn: 'Makkah — Sheikh Muhammad Khalil Raml',
    url: ADHAN_CDN_BASE + encodeURIComponent('Muhammad_Khaleel_Raml_-_Al_Haram_Al_Maki_(محمد_خليل_رمل_-_الحرم_المكي).mp3')
  },
  {
    id: 'fedah',
    name: 'أذان الحرم المكي (الشيخ نايف فيدة)',
    nameEn: 'Makkah — Sheikh Nayf Fedah',
    url: ADHAN_CDN_BASE + encodeURIComponent('Nayf_Fedah_-_Al_Haram_Al_Maki_(نايف_فداح_-_الحرم_المكي).mp3')
  },
  {
    id: 'alafasy',
    name: 'أذان مشاري بن راشد العفاسي',
    nameEn: 'Sheikh Mishary Rashid Alafasy (Kuwait)',
    url: ADHAN_CDN_BASE + encodeURIComponent('Mishary_Rashid_Alafasy_1_-_Kuwait_(مشاري_راشد_العفاسي_-_الكويت).mp3')
  },
  {
    id: 'dosari',
    name: 'أذان الشيخ ياسر الدوسري',
    nameEn: 'Sheikh Yasser Al-Dosari (Saudi Arabia)',
    url: ADHAN_CDN_BASE + encodeURIComponent('Yasser_Al-Dosari_-_Saudi_Arabia_(ياسر_الدوسري_-_المملكة_العربية_السعودية).mp3')
  },
  {
    id: 'qatami',
    name: 'أذان الشيخ ناصر القطامي',
    nameEn: 'Sheikh Nasser Al-Qatami',
    url: ADHAN_CDN_BASE + encodeURIComponent('Nasser_Al_Qatami_-_HQ_(ناصر_القطامي).mp3')
  },
  {
    id: 'zahrani',
    name: 'أذان الشيخ منصور الزهراني',
    nameEn: 'Sheikh Mansour Al-Zahrani',
    url: ADHAN_CDN_BASE + encodeURIComponent('Mansur_Al_Zahrane_-_HQ_(منصور_الزهراني).mp3')
  },
  {
    id: 'daghriri',
    name: 'أذان الشيخ حمد الدغريري',
    nameEn: 'Sheikh Hamad Al-Daghriri',
    url: ADHAN_CDN_BASE + encodeURIComponent('Hamad_Al_Daghriri_-_HQ_(حمد_الدغريري).mp3')
  },
  {
    id: 'abdulbasit',
    name: 'أذان الشيخ عبدالباسط عبدالصمد',
    nameEn: 'Sheikh Abdul Basit Abdus Samad (Egypt)',
    url: ADHAN_CDN_BASE + encodeURIComponent('Abdulbasit_Abdusamad_1_-_Egypt_(عبد_الباسط_عبد_الصمد_-_مصر).mp3')
  },
  {
    id: 'minshawi',
    name: 'أذان الشيخ محمد صديق المنشاوي',
    nameEn: 'Sheikh Muhammad Siddiq Al-Minshawi (Egypt)',
    url: ADHAN_CDN_BASE + encodeURIComponent('Mohamed_Siddiq_El-Minshawi_-_Egypt_1_(محمد_صديق_المنشاوي_-_مصر).mp3')
  },
  {
    id: 'husary',
    name: 'أذان الشيخ محمود خليل الحصري',
    nameEn: 'Sheikh Mahmoud Khalil Al-Husary (Egypt)',
    url: ADHAN_CDN_BASE + encodeURIComponent('Mahmoud_Khalil_Al_Hussary_-_Cairo_(محمود_خليل_الحصري_-_القاهرة).mp3')
  },
  {
    id: 'egypt',
    name: 'أذان مصر (الشيخ محمد رفعت)',
    nameEn: 'Cairo — Sheikh Muhammad Refaat',
    url: ADHAN_CDN_BASE + encodeURIComponent('Muhammad_Refaat_-_Cairo_(محمد_رفعت_-_القاهرة).mp3')
  },
  {
    id: 'ismail',
    name: 'أذان الشيخ مصطفى إسماعيل',
    nameEn: 'Sheikh Mustafa Ismail (Egypt)',
    url: ADHAN_CDN_BASE + encodeURIComponent('Mustafa_Ismail_-_Egypt_(مصطفى_إسماعيل_-_مصر).mp3')
  },
  {
    id: 'banna',
    name: 'أذان الشيخ محمود علي البنا',
    nameEn: 'Sheikh Mahmoud Ali Al-Banna (Egypt)',
    url: ADHAN_CDN_BASE + encodeURIComponent('Mahmoud_Ali_Al_Banna_-_Cairo_(محمود_علي_البنا_-_القاهرة).mp3')
  },
  {
    id: 'nainaa',
    name: 'أذان الشيخ أحمد نعينع',
    nameEn: 'Sheikh Ahmed Nuinaa (Egypt)',
    url: ADHAN_CDN_BASE + encodeURIComponent('Ahmed_Nuinaa_1_-_Egypt_(أحمد_نعينع_-_مصر).mp3')
  },
  {
    id: 'shuaisha',
    name: 'أذان الشيخ أبو العينين شعيشع',
    nameEn: 'Sheikh Abul-Ainain Shuaisha (Cairo)',
    url: ADHAN_CDN_BASE + encodeURIComponent('Abul_Ainain_Shuaisha_-_Cairo_(أبو_العينين_شعيشع_-_القاهرة).mp3')
  },
  {
    id: 'naqshbandi',
    name: 'أذان الشيخ سيد النقشبندي',
    nameEn: 'Sheikh Sayed Al-Naqshbandi',
    url: ADHAN_CDN_BASE + encodeURIComponent('Sheikh_Al_Naqshbandi_(الشيخ_النقشبندى).mp3')
  },
  {
    id: 'toubar',
    name: 'أذان الشيخ نصر الدين طوبار',
    nameEn: 'Sheikh Nasreddine Toubar',
    url: ADHAN_CDN_BASE + encodeURIComponent('Nasreddine_Toubar_(نصر_الدين_طوبار).mp3')
  },
  {
    id: 'kazabri',
    name: 'أذان الشيخ عمر القزابري (المغرب)',
    nameEn: 'Sheikh Omar Al-Kazabri (Morocco)',
    url: ADHAN_CDN_BASE + encodeURIComponent('Omar_Al_Kazabri_(عمر_القزابري).mp3')
  },
  {
    id: 'arkani',
    name: 'أذان الشيخ عبدالولي الأركاني',
    nameEn: 'Sheikh Abdul-Wali Al-Arkani',
    url: ADHAN_CDN_BASE + encodeURIComponent('Abdul_Wali_Al_Arkani_(عبدالولي_الأركاني).mp3')
  },
  {
    id: 'junayd',
    name: 'أذان القارئ طه الجنيد',
    nameEn: 'Qari Taha Al-Junayd',
    url: ADHAN_CDN_BASE + encodeURIComponent('Taha_Al_Junayd_(طه_الجنيد).mp3')
  },
  {
    id: 'yamani',
    name: 'أذان الشيخ وديع اليمني',
    nameEn: 'Sheikh Wadi Al-Yamani',
    url: ADHAN_CDN_BASE + encodeURIComponent('Wadi_Al_Yamani_(وديع_اليمني).mp3')
  },
  {
    id: 'nafees',
    name: 'أذان الشيخ أحمد النفيس',
    nameEn: 'Sheikh Ahmad Al-Nafees',
    url: ADHAN_CDN_BASE + encodeURIComponent('Ahmad_Al_Nafees_(أحمد_النفيس).mp3')
  },
  {
    id: 'trablsy',
    name: 'أذان الشيخ أحمد الطرابلسي',
    nameEn: 'Sheikh Ahmad Al-Tarabulsi',
    url: ADHAN_CDN_BASE + encodeURIComponent('Ahmd_At-Trablsy_5_(أحمد_الطرابلسي).mp3')
  },
  {
    id: 'riyadh',
    name: 'أذان الرياض (السعودية)',
    nameEn: 'Riyadh, Saudi Arabia Azan',
    url: ADHAN_CDN_BASE + encodeURIComponent('Adhan_Riyadh_Saudi_Arabia_(أذان_الرياض_السعودية).mp3')
  },
  {
    id: 'dubai',
    name: 'أذان دبي (الإمارات)',
    nameEn: 'Dubai, UAE Azan',
    url: ADHAN_CDN_BASE + encodeURIComponent('Adhan_Dubai_UAE_(أذان_دبي_الإمارات).mp3')
  },
  {
    id: 'kuwait',
    name: 'أذان دولة الكويت',
    nameEn: 'Kuwait Azan',
    url: ADHAN_CDN_BASE + encodeURIComponent('Adhan_Kuwait_(أذان_الكويت).mp3')
  },
  {
    id: 'syria',
    name: 'أذان بلاد الشام (سوريا)',
    nameEn: 'Syria / Damascus Azan',
    url: ADHAN_CDN_BASE + encodeURIComponent('Adhan_Syria_(أذان_سوريا).mp3')
  },
  {
    id: 'muscat',
    name: 'أذان مسقط (سلطنة عُمان)',
    nameEn: 'Muscat, Oman Azan',
    url: ADHAN_CDN_BASE + encodeURIComponent('Adhan_Muscat_Oman_(أذان_مسقط_عُمان).mp3')
  },
  {
    id: 'tunisia',
    name: 'أذان تونس',
    nameEn: 'Tunisia Azan',
    url: ADHAN_CDN_BASE + encodeURIComponent('Adhan_Tunisia_(أذان_تونس).mp3')
  },
  {
    id: 'turkey',
    name: 'أذان إسطنبول (تركيا)',
    nameEn: 'Istanbul, Turkey Azan',
    url: ADHAN_CDN_BASE + encodeURIComponent('Adhan_Turkey_1_(أذان_تركيا).mp3')
  },
  {
    id: 'aladhan_1',
    name: 'مكتبة الأذان - الصوت رقم 1',
    nameEn: 'Aladhan Library — Voice #1',
    url: 'https://cdn.aladhan.com/audio/adhans/a1.mp3'
  },
  {
    id: 'aladhan_2',
    name: 'مكتبة الأذان - الصوت رقم 2',
    nameEn: 'Aladhan Library — Voice #2',
    url: 'https://cdn.aladhan.com/audio/adhans/a2.mp3'
  },
  {
    id: 'aladhan_3',
    name: 'مكتبة الأذان - الصوت رقم 3',
    nameEn: 'Aladhan Library — Voice #3',
    url: 'https://cdn.aladhan.com/audio/adhans/a3.mp3'
  },
  {
    id: 'aladhan_4',
    name: 'مكتبة الأذان - الصوت رقم 4',
    nameEn: 'Aladhan Library — Voice #4',
    url: 'https://cdn.aladhan.com/audio/adhans/a4.mp3'
  },
  {
    id: 'aladhan_5',
    name: 'مكتبة الأذان - الصوت رقم 5',
    nameEn: 'Aladhan Library — Voice #5',
    url: 'https://cdn.aladhan.com/audio/adhans/a5.mp3'
  },
  {
    id: 'aladhan_6',
    name: 'مكتبة الأذان - الصوت رقم 6',
    nameEn: 'Aladhan Library — Voice #6',
    url: 'https://cdn.aladhan.com/audio/adhans/a6.mp3'
  },
  {
    id: 'aladhan_7',
    name: 'مكتبة الأذان - الصوت رقم 7',
    nameEn: 'Aladhan Library — Voice #7',
    url: 'https://cdn.aladhan.com/audio/adhans/a7.mp3'
  },
  {
    id: 'aladhan_8',
    name: 'مكتبة الأذان - الصوت رقم 8',
    nameEn: 'Aladhan Library — Voice #8',
    url: 'https://cdn.aladhan.com/audio/adhans/a8.mp3'
  },
  {
    id: 'aladhan_9',
    name: 'مكتبة الأذان - الصوت رقم 9',
    nameEn: 'Aladhan Library — Voice #9',
    url: 'https://cdn.aladhan.com/audio/adhans/a9.mp3'
  },
  {
    id: 'aladhan_10',
    name: 'مكتبة الأذان - الصوت رقم 10',
    nameEn: 'Aladhan Library — Voice #10',
    url: 'https://cdn.aladhan.com/audio/adhans/a10.mp3'
  }
];

export const AZAN_AUDIO_URLS = Object.fromEntries(AZAN_VOICES.map((v) => [v.id, v.url]));
