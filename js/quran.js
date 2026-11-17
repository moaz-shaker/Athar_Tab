/**
 * Athar TAB - Quran Module
 * Powered by fawazahmed0/quran-api, Tarteel QUL API (qul.tarteel.ai),
 * EveryAyah audio network, and Al-Quran Cloud with curated offline fallback.
 */

import { OFFLINE_VERSES } from '../data/offline_verses.js';
import {
  SURAHS,
  SURAHS_INDEXED,
  getSurahByNumber,
  globalVerseToSurahAyah,
  surahAyahToGlobalVerse
} from '../data/surahs.js';

// ─── Constants & API Endpoints ───────────────────────────────────────────────

import { STREAM_RECITERS } from './streamReciters.js';

const TOTAL_VERSES = 6236;

// fawazahmed0/quran-api CDN base
const FAWAZ_CDN_BASE = 'https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1';
const FAWAZ_RAW_BASE = 'https://raw.githubusercontent.com/fawazahmed0/quran-api/1';

// Tarteel QUL API base
const TARTEEL_QUL_BASE = 'https://qul.tarteel.ai/api/v1';

// Al-Quran Cloud API base (backup)
const ALQURAN_CLOUD_BASE = 'https://api.alquran.cloud/v1';

// 88 reciters in total: 47 per-ayah (EveryAyah) + streamed reciters below. 47 Renowned Arabic Quran Reciters (Verified across EveryAyah CDN)
export const RECITERS = [
  {
    id: 'ar.alafasy',
    name: 'مشاري بن راشد العفاسي',
    nameEn: 'Mishary Rashid Alafasy',
    everyAyahFolder: 'Alafasy_128kbps',
    islamicNetworkId: 'ar.alafasy'
  },
  {
    id: 'ar.abdurrahmaansudais',
    name: 'عبدالرحمن السديس',
    nameEn: 'Abdul Rahman Al-Sudais',
    everyAyahFolder: 'Abdurrahmaan_As-Sudais_192kbps',
    islamicNetworkId: 'ar.abdurrahmaansudais'
  },
  {
    id: 'ar.saoodshuraym',
    name: 'سعود الشريم',
    nameEn: 'Saud Al-Shuraim',
    everyAyahFolder: 'Saood_ash-Shuraym_128kbps',
    islamicNetworkId: 'ar.saoodshuraym'
  },
  {
    id: 'ar.abdulbasitmurattal',
    name: 'عبدالباسط عبدالصمد (مرتل)',
    nameEn: 'Abdul Basit (Murattal)',
    everyAyahFolder: 'Abdul_Basit_Murattal_192kbps',
    islamicNetworkId: 'ar.abdulbasitmurattal'
  },
  {
    id: 'ar.abdulbasitmujawwad',
    name: 'عبدالباسط عبدالصمد (مجود)',
    nameEn: 'Abdul Basit (Mujawwad)',
    everyAyahFolder: 'Abdul_Basit_Mujawwad_128kbps',
    islamicNetworkId: 'ar.abdulbasitmujawwad'
  },
  {
    id: 'ar.minshawi',
    name: 'محمد صديق المنشاوي (مرتل)',
    nameEn: 'Muhammad Siddiq Al-Minshawi (Murattal)',
    everyAyahFolder: 'Minshawy_Murattal_128kbps',
    islamicNetworkId: 'ar.minshawi'
  },
  {
    id: 'ar.minshawimujawwad',
    name: 'محمد صديق المنشاوي (مجود)',
    nameEn: 'Muhammad Siddiq Al-Minshawi (Mujawwad)',
    everyAyahFolder: 'Minshawy_Mujawwad_192kbps',
    islamicNetworkId: 'ar.minshawimujawwad'
  },
  {
    id: 'ar.husary',
    name: 'محمود خليل الحصري (مرتل)',
    nameEn: 'Mahmoud Khalil Al-Husary (Murattal)',
    everyAyahFolder: 'Husary_128kbps',
    islamicNetworkId: 'ar.husary'
  },
  {
    id: 'ar.husarymujawwad',
    name: 'محمود خليل الحصري (مجود)',
    nameEn: 'Mahmoud Khalil Al-Husary (Mujawwad)',
    everyAyahFolder: 'Husary_128kbps_Mujawwad',
    islamicNetworkId: 'ar.husarymujawwad'
  },
  {
    id: 'ar.husarymuallim',
    name: 'محمود خليل الحصري (المعلّم)',
    nameEn: 'Mahmoud Khalil Al-Husary (Teacher)',
    everyAyahFolder: 'Husary_Muallim_128kbps',
    islamicNetworkId: 'ar.husarymuallim'
  },
  {
    id: 'ar.hudhaify',
    name: 'علي بن عبدالرحمن الحذيفي',
    nameEn: 'Ali Al-Hudhaify',
    everyAyahFolder: 'Hudhaify_128kbps',
    islamicNetworkId: 'ar.hudhaify'
  },
  {
    id: 'ar.mahermuaiqly',
    name: 'ماهر المعيقلي',
    nameEn: 'Maher Al-Muaiqly',
    everyAyahFolder: 'MaherAlMuaiqly128kbps',
    islamicNetworkId: 'ar.mahermuaiqly'
  },
  {
    id: 'ar.ahmedajamy',
    name: 'أحمد بن علي العجمي',
    nameEn: 'Ahmed Al-Ajmy',
    everyAyahFolder: 'Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net',
    islamicNetworkId: 'ar.ahmedajamy'
  },
  {
    id: 'ar.yasseraddossari',
    name: 'ياسر الدوسري',
    nameEn: 'Yasser Al-Dosari',
    everyAyahFolder: 'Yasser_Ad-Dussary_128kbps',
    islamicNetworkId: 'ar.yasseraddossari'
  },
  {
    id: 'ar.saadghamidi',
    name: 'سعد الغامدي',
    nameEn: 'Saad Al-Ghamidi',
    everyAyahFolder: 'Ghamadi_40kbps',
    islamicNetworkId: 'ar.saadghamidi'
  },
  {
    id: 'ar.shaatree',
    name: 'أبو بكر الشاطري',
    nameEn: 'Abu Bakr Al-Shatri',
    everyAyahFolder: 'Abu_Bakr_Ash-Shaatree_128kbps',
    islamicNetworkId: 'ar.shaatree'
  },
  {
    id: 'ar.muhammadayyoub',
    name: 'محمد أيوب',
    nameEn: 'Muhammad Ayyub',
    everyAyahFolder: 'Muhammad_Ayyoub_128kbps',
    islamicNetworkId: 'ar.muhammadayyoub'
  },
  {
    id: 'ar.alijaber',
    name: 'علي جابر',
    nameEn: 'Ali Jaber',
    everyAyahFolder: 'Ali_Jaber_64kbps',
    islamicNetworkId: 'ar.alijaber'
  },
  {
    id: 'ar.nasserqatami',
    name: 'ناصر القطامي',
    nameEn: 'Nasser Al-Qatami',
    everyAyahFolder: 'Nasser_Alqatami_128kbps',
    islamicNetworkId: 'ar.nasserqatami'
  },
  {
    id: 'ar.faresabbad',
    name: 'فارس عباد',
    nameEn: 'Fares Abbad',
    everyAyahFolder: 'Fares_Abbad_64kbps',
    islamicNetworkId: 'ar.faresabbad'
  },
  {
    id: 'ar.abdullahjuhany',
    name: 'عبدالله عواد الجهني',
    nameEn: 'Abdullah Awad Al-Juhany',
    everyAyahFolder: 'Abdullaah_3awwaad_Al-Juhaynee_128kbps',
    islamicNetworkId: 'ar.abdullahawadaljuhani'
  },
  {
    id: 'ar.salahbudair',
    name: 'صلاح البدير',
    nameEn: 'Salah Al-Budair',
    everyAyahFolder: 'Salah_Al_Budair_128kbps',
    islamicNetworkId: 'ar.salahalbudair'
  },
  {
    id: 'ar.muhsinalqasim',
    name: 'عبدالمحسن القاسم',
    nameEn: 'Abdul Mohsen Al-Qasim',
    everyAyahFolder: 'Muhsin_Al_Qasim_192kbps',
    islamicNetworkId: 'ar.muhsinalqasim'
  },
  {
    id: 'ar.khalidqahtani',
    name: 'خالد القحطاني',
    nameEn: 'Khalid Al-Qahtani',
    everyAyahFolder: 'Khaalid_Abdullaah_al-Qahtaanee_192kbps',
    islamicNetworkId: 'ar.khaledalqahtani'
  },
  {
    id: 'ar.abdullahbasfar',
    name: 'عبدالله بصفر',
    nameEn: 'Abdullah Basfar',
    everyAyahFolder: 'Abdullah_Basfar_192kbps',
    islamicNetworkId: 'ar.abdullahbasfar'
  },
  {
    id: 'ar.hanirifai',
    name: 'هاني الرفاعي',
    nameEn: 'Hani Ar-Rifai',
    everyAyahFolder: 'Hani_Rifai_192kbps',
    islamicNetworkId: 'ar.hanirifai'
  },
  {
    id: 'ar.tablawi',
    name: 'محمد محمود الطبلاوي',
    nameEn: 'Muhammad Mahmoud Al-Tablawi',
    everyAyahFolder: 'Mohammad_al_Tablaway_128kbps',
    islamicNetworkId: 'ar.mohamedtablawi'
  },
  {
    id: 'ar.muhammadjibreel',
    name: 'محمد جبريل',
    nameEn: 'Muhammad Jibreel',
    everyAyahFolder: 'Muhammad_Jibreel_128kbps',
    islamicNetworkId: 'ar.muhammadjibreel'
  },
  {
    id: 'ar.ibrahimakhdar',
    name: 'إبراهيم الأخضر',
    nameEn: 'Ibrahim Al-Akhdar',
    everyAyahFolder: 'Ibrahim_Akhdar_32kbps',
    islamicNetworkId: 'ar.ibrahimakhbar'
  },
  {
    id: 'ar.bukhatir',
    name: 'صلاح بو خاطر',
    nameEn: 'Salah Bukhatir',
    everyAyahFolder: 'Salaah_AbdulRahman_Bukhatir_128kbps',
    islamicNetworkId: 'ar.bukhatir'
  },
  {
    id: 'ar.abdullahmatroud',
    name: 'عبدالله المطرود',
    nameEn: 'Abdullah Al-Matroud',
    everyAyahFolder: 'Abdullah_Matroud_128kbps',
    islamicNetworkId: 'ar.abdullahalmatrood'
  },
  {
    id: 'ar.ahmedneana',
    name: 'أحمد نعينع',
    nameEn: 'Ahmed Nuinaa',
    everyAyahFolder: 'Ahmed_Neana_128kbps',
    islamicNetworkId: 'ar.ahmedneana'
  },
  {
    id: 'ar.muhammadabdulkareem',
    name: 'محمد عبدالكريم',
    nameEn: 'Muhammad Abdul-Kareem',
    everyAyahFolder: 'Muhammad_AbdulKareem_128kbps',
    islamicNetworkId: 'ar.muhammadabdulkareem'
  },
  {
    id: 'ar.khalifaaltunaiji',
    name: 'خليفة الطنيجي',
    nameEn: 'Khalifa Al-Tunaiji',
    everyAyahFolder: 'khalefa_al_tunaiji_64kbps',
    islamicNetworkId: 'ar.khalifaaltunaiji'
  },
  {
    id: 'ar.mahmoudalialbanna',
    name: 'محمود علي البنا',
    nameEn: 'Mahmoud Ali Al-Banna',
    everyAyahFolder: 'mahmoud_ali_al_banna_32kbps',
    islamicNetworkId: 'ar.mahmoudalialbanna'
  },
  {
    id: 'ar.alihajjaj',
    name: 'علي حجاج السويسي',
    nameEn: 'Ali Hajjaj Al-Suwaisi',
    everyAyahFolder: 'Ali_Hajjaj_AlSuesy_128kbps',
    islamicNetworkId: 'ar.alihajjajsouissi'
  },
  {
    id: 'ar.sahlyassin',
    name: 'سهل ياسين',
    nameEn: 'Sahl Yassin',
    everyAyahFolder: 'Sahl_Yassin_128kbps',
    islamicNetworkId: 'ar.sahlyasin'
  },
  {
    id: 'ar.yasersalamah',
    name: 'ياسر سلامة',
    nameEn: 'Yasser Salama',
    everyAyahFolder: 'Yaser_Salamah_128kbps',
    islamicNetworkId: 'ar.yassersalama'
  },
  {
    id: 'ar.akramalalaqimy',
    name: 'أكرم العلاقمي',
    nameEn: 'Akram Al-Alaqimy',
    everyAyahFolder: 'Akram_AlAlaqimy_128kbps',
    islamicNetworkId: 'ar.akramalalaqimy'
  },
  {
    id: 'ar.aymansowaid',
    name: 'أيمن رشدي سويد',
    nameEn: 'Ayman Rushdi Sowaid',
    everyAyahFolder: 'Ayman_Sowaid_64kbps',
    islamicNetworkId: 'ar.aymanswoaid'
  },
  {
    id: 'ar.azizalili',
    name: 'عزيز عليلي',
    nameEn: 'Aziz Alili',
    everyAyahFolder: 'aziz_alili_128kbps',
    islamicNetworkId: 'ar.azizalili'
  },
  {
    id: 'ar.parhizgar',
    name: 'شهريار برهيزكار',
    nameEn: 'Shahriyar Parhizgar',
    everyAyahFolder: 'Parhizgar_48kbps',
    islamicNetworkId: 'ar.parhizgar'
  },
  {
    id: 'ar.warsh.ibrahimaldosary',
    name: 'إبراهيم الدوسري (رواية ورش)',
    nameEn: 'Ibrahim Al-Dosary (Warsh)',
    everyAyahFolder: 'warsh/warsh_ibrahim_aldosary_128kbps',
    islamicNetworkId: 'ar.ibrahimaldossari'
  },
  {
    id: 'ar.warsh.yassinaljazaery',
    name: 'ياسين الجزائري (رواية ورش)',
    nameEn: 'Yassin Al-Jazaery (Warsh)',
    everyAyahFolder: 'warsh/warsh_yassin_al_jazaery_64kbps',
    islamicNetworkId: 'ar.yassenaljazairi'
  },
  {
    id: 'ar.warsh.abdulbasit',
    name: 'عبدالباسط عبدالصمد (رواية ورش)',
    nameEn: 'Abdul Basit (Warsh)',
    everyAyahFolder: 'warsh/warsh_Abdul_Basit_128kbps',
    islamicNetworkId: 'ar.warsh.abdulbasit'
  },
  {
    id: 'ar.mustafaismail',
    name: 'مصطفى إسماعيل',
    nameEn: 'Mustafa Ismail',
    everyAyahFolder: 'Mustafa_Ismail_48kbps',
    islamicNetworkId: 'ar.mustafaismail'
  },
  {
    id: 'ar.karimmansoori',
    name: 'كريم منصوري',
    nameEn: 'Karim Mansoori',
    everyAyahFolder: 'Karim_Mansoori_40kbps',
    islamicNetworkId: 'ar.karimmansoori'
  }
];

// Streamed reciters (one mp3 per surah + ayah timings, played by SurahStreamPlayer)
RECITERS.push(...STREAM_RECITERS);

/** Returns { read, server } when the reciter is streamed per-surah, otherwise null. */
export function getStreamConfig(reciterId) {
  const r = RECITERS.find((x) => x.id === reciterId);
  return r && r.stream ? r.stream : null;
}

// Translations mapping (fawazahmed0/quran-api edition keys)
export const TRANSLATIONS = {
  'eng-abdelhaleem': { name: 'English (Abdel Haleem)', lang: 'en', fallbackCloud: 'en.sahih' },
  'eng-sahih': { name: 'English (Saheeh International)', lang: 'en', fallbackCloud: 'en.sahih' },
  'fra-hamidullah': { name: 'Français (Hamidullah)', lang: 'fr', fallbackCloud: 'fr.hamidullah' },
  'urd-jalandhry': { name: 'اردو (جالندھری)', lang: 'ur', fallbackCloud: 'ur.jalandhry' },
  'tur-diyanetisleri': { name: 'Türkçe (Diyanet İşleri)', lang: 'tr', fallbackCloud: 'tr.diyanet' },
  'ind-indonesianminis': { name: 'Bahasa Indonesia (Kemenag)', lang: 'id', fallbackCloud: 'id.indonesian' }
};

// State
let currentVerse = null;
let currentReciter = RECITERS[0];
let currentTranslationKey = 'eng-abdelhaleem';
let audioPlayer = null;
let isRepeatMode = false;

// ─── Storage Helpers ─────────────────────────────────────────────────────────

function storageGet(area, keys) {
  return new Promise((resolve) => {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage[area]) {
      chrome.storage[area].get(keys, (res) => resolve(res || {}));
    } else {
      resolve({});
    }
  });
}

function storageSet(area, items) {
  return new Promise((resolve) => {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage[area]) {
      chrome.storage[area].set(items, () => { if (chrome.runtime.lastError) console.warn('Athar TAB: storage set failed:', chrome.runtime.lastError.message); resolve(); });
    } else {
      resolve();
    }
  });
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// ─── Chapters & Surah Metadata ──────────────────────────────────────────────

/**
 * Returns all 114 Surahs with Arabic & English names, revelation place, verse count.
 */
export async function getChaptersMetadata() {
  return SURAHS_INDEXED;
}

/**
 * Get Surah object by Surah number (1..114)
 */
export function getSurah(surahNumber) {
  return getSurahByNumber(surahNumber);
}

/**
 * Get all 114 Surahs
 */
export function getAllSurahs() {
  return SURAHS_INDEXED;
}

// ─── Audio URL Generation ───────────────────────────────────────────────────

/**
 * Resolve reciter object preferring exact ID match before substring fallback.
 */
function resolveReciter(reciterId) {
  const targetId = reciterId || 'ar.alafasy';
  return RECITERS.find((r) => r.id === targetId)
    || RECITERS.find((r) => r.id.includes(targetId))
    || RECITERS[0];
}

/**
 * Get localized reciter display name
 */
export function getReciterDisplayName(reciterId, lang = 'ar') {
  const reciter = resolveReciter(reciterId);
  return lang === 'ar' ? reciter.name : (reciter.nameEn || reciter.name);
}

/**
 * Get primary and fallback audio URLs for a verse
 */
export function getVerseAudioUrls(reciterId, surahNumber, ayahInSurah, globalVerseNumber, lang = 'ar') {
  const reciter = resolveReciter(reciterId);

  const s = String(surahNumber).padStart(3, '0');
  const a = String(ayahInSurah).padStart(3, '0');

  // Streamed reciters: the "primary" is the whole-surah file (played by SurahStreamPlayer)
  if (reciter.stream) {
    return {
      primary: `${reciter.stream.server}${s}.mp3`,
      fallback: null,
      reciterName: lang === 'ar' ? reciter.name : (reciter.nameEn || reciter.name),
      reciterNameAr: reciter.name,
      reciterNameEn: reciter.nameEn || reciter.name,
      reciterId: reciter.id
    };
  }

  // Primary: EveryAyah CDN (Fast, ultra-reliable, supports the 47 per-ayah reciters)
  const primaryUrl = `https://everyayah.com/data/${reciter.everyAyahFolder}/${s}${a}.mp3`;

  // Fallback: Islamic Network for Alafasy, or Alafasy EveryAyah for others
  let fallbackUrl = null;
  if (reciter.id === 'ar.alafasy' && globalVerseNumber) {
    fallbackUrl = `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${globalVerseNumber}.mp3`;
  } else {
    fallbackUrl = `https://everyayah.com/data/Alafasy_128kbps/${s}${a}.mp3`;
  }

  return {
    primary: primaryUrl,
    fallback: fallbackUrl,
    reciterName: lang === 'ar' ? reciter.name : (reciter.nameEn || reciter.name),
    reciterNameAr: reciter.name,
    reciterNameEn: reciter.nameEn || reciter.name,
    reciterId: reciter.id
  };
}

// ─── Fetching Verse & Tafseer ────────────────────────────────────────────────

/**
 * Whole-chapter downloads are cached per edition+surah, so reading ayah after
 * ayah (continuous recitation) never re-downloads the same file.
 */
const chapterCache = new Map();
const chapterDataCache = new Map();

function fetchChapter(edition, surahNumber, timeoutMs = 4000) {
  const key = `${edition}/${surahNumber}`;
  if (chapterDataCache.has(key)) {
    return Promise.resolve(chapterDataCache.get(key));
  }
  if (!chapterCache.has(key)) {
    const p = fetch(`${FAWAZ_CDN_BASE}/editions/${edition}/${surahNumber}.json`, { signal: AbortSignal.timeout(timeoutMs) })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .then((data) => {
        if (!data) {
          chapterCache.delete(key);
        } else {
          chapterDataCache.set(key, data);
        }
        return data;
      });
    chapterCache.set(key, p);
  }
  return chapterCache.get(key);
}

/**
 * Returns a loaded Ayah synchronously if the chapter was already cached in memory,
 * otherwise returns null. This is useful for quickly displaying the last verse
 * read by the user.
 **/
export function getLoadedAyahSync(surahNumber, ayahInSurah, translationKey = currentTranslationKey) {
  const sNum = parseInt(surahNumber, 10) || 1;
  const aNum = parseInt(ayahInSurah, 10) || 1;
  const araData = chapterDataCache.get(`ara-quranuthmanihaf/${sNum}`);
  if (!araData || !araData.chapter || !araData.chapter[aNum - 1]) return null;

  const transKey = (!translationKey || translationKey === 'ar') ? null : translationKey;
  const transData = transKey ? chapterDataCache.get(`${transKey}/${sNum}`) : null;
  const surah = getSurahByNumber(sNum);
  if (!surah) return null;

  const globalVerseNumber = surahAyahToGlobalVerse(surah.number, aNum);
  return {
    number: globalVerseNumber,
    numberInSurah: aNum,
    text: araData.chapter[aNum - 1].text,
    translation: transData?.chapter?.[aNum - 1]?.text || '',
    tafseer: '',
    surah: {
      number: surah.number,
      name: surah.nameArabic,
      englishName: surah.nameEnglish,
      numberOfAyahs: surah.totalVerses,
      totalVerses: surah.totalVerses
    },
    revelationPlace: surah.revelationPlace,
    timestamp: Date.now()
  };
}

/**
 * Warm the cache for a surah (text + translation) without blocking anything.
 */
export function prefetchSurah(surahNumber, translationKey = currentTranslationKey) {
  fetchChapter('ara-quranuthmanihaf', surahNumber);
  if (translationKey && translationKey !== 'ar') {
    fetchChapter(translationKey, surahNumber);
  }
}

/**
 * Fetch a specific Ayah by Surah number and Ayah number
 */
export async function fetchAyahBySurah(surahNumber, ayahInSurah, translationKey = currentTranslationKey) {
  const surah = getSurahByNumber(surahNumber);
  const ayah = Math.max(1, Math.min(surah.totalVerses, parseInt(ayahInSurah, 10) || 1));
  const globalVerseNumber = surahAyahToGlobalVerse(surah.number, ayah);

  let arabicText = '';
  let translationText = '';
  let tafseerText = '';

  // 1. Fetch Uthmani text & translation from fawazahmed0/quran-api
  try {
    const fetchPromises = [fetchChapter('ara-quranuthmanihaf', surah.number)];
    if (translationKey && translationKey !== 'ar') {
      fetchPromises.push(fetchChapter(translationKey, surah.number));
    }
    const [araRes, transRes] = await Promise.all(fetchPromises);

    if (araRes && araRes.chapter && araRes.chapter[ayah - 1]) {
      arabicText = araRes.chapter[ayah - 1].text;
    }

    if (transRes && transRes.chapter && transRes.chapter[ayah - 1]) {
      translationText = transRes.chapter[ayah - 1].text;
    }
  } catch (err) {
    console.warn('Athar TAB: Fawaz CDN fetch failed, trying Al-Quran Cloud:', err.message);
  }

  // 2. Tafseer is loaded lazily (getTafseer) when the user opens it; never block the verse on it.

  // 3. Fallback to AlQuran Cloud if Fawaz CDN did not return Arabic text
  if (!arabicText) {
    try {
      const cloudEdition = TRANSLATIONS[translationKey]?.fallbackCloud || 'en.sahih';
      const cloudUrl = `${ALQURAN_CLOUD_BASE}/ayah/${globalVerseNumber}/editions/quran-uthmani,${cloudEdition}`;
      const cloudRes = await fetch(cloudUrl, { signal: AbortSignal.timeout(4000) }).then((r) => r.json());

      if (cloudRes && cloudRes.data && cloudRes.data.length >= 1) {
        arabicText = cloudRes.data[0].text;
        if (cloudRes.data[1]) translationText = cloudRes.data[1].text;
      }
    } catch (e) {
      console.warn('Athar TAB: Al-Quran Cloud fallback failed:', e.message);
    }
  }

  // 4. Offline fallback if necessary
  if (!arabicText) {
    const offlineMatch = OFFLINE_VERSES.find((v) => v.number === globalVerseNumber) || {
      number: globalVerseNumber,
      numberInSurah: ayah,
      text: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
      translation: 'In the name of Allah, the Entirely Merciful, the Especially Merciful.',
      tafseer: '',
      surah: {
        number: surah.number,
        name: surah.nameArabic,
        englishName: surah.nameEnglish,
        numberOfAyahs: surah.totalVerses
      },
      revelationPlace: surah.revelationPlace,
      timestamp: Date.now()
    };
    return offlineMatch;
  }

  const verseObj = {
    number: globalVerseNumber,
    numberInSurah: ayah,
    text: arabicText,
    translation: translationText,
    tafseer: tafseerText,
    surah: {
      number: surah.number,
      name: surah.nameArabic,
      englishName: surah.nameEnglish,
      numberOfAyahs: surah.totalVerses
    },
    revelationPlace: surah.revelationPlace,
    timestamp: Date.now()
  };

  currentVerse = verseObj;
  await cacheVerse(verseObj);
  return verseObj;
}

/**
 * Fetch a verse using global verse number (1..6236)
 */
export async function fetchVerse(verseNumber, translationKey = currentTranslationKey) {
  const { surahNumber, ayahInSurah } = globalVerseToSurahAyah(verseNumber);
  return await fetchAyahBySurah(surahNumber, ayahInSurah, translationKey);
}

/**
 * Available tafseer sources. "cloud" sources come from Al-Quran Cloud (one
 * small request per ayah); "fawaz" sources come from the static CDN dataset.
 */
export const TAFSEER_SOURCES = [
  { id: 'muyassar', cloud: 'ar.muyassar', ar: 'التفسير الميسر', en: 'Al-Tafsir Al-Muyassar' },
  { id: 'jalalayn', cloud: 'ar.jalalayn', ar: 'تفسير الجلالين', en: 'Tafsir Al-Jalalayn' },
  { id: 'siraj', fawaz: 'ara-sirajtafseer', ar: 'التفسير (معاني الكلمات)', en: 'Tafsir with word meanings' },
  { id: 'waseet', cloud: 'ar.waseet', ar: 'التفسير الوسيط', en: 'Al-Tafsir Al-Waseet' },
  { id: 'qurtubi', cloud: 'ar.qurtubi', ar: 'تفسير القرطبي', en: 'Tafsir Al-Qurtubi' },
  { id: 'baghawi', cloud: 'ar.baghawi', ar: 'تفسير البغوي', en: 'Tafsir Al-Baghawi' }
];
export const DEFAULT_TAFSEER_SOURCE = 'muyassar';

const tafseerCache = new Map();

async function fetchJsonRetry(url, timeoutMs = 9000, attempts = 2) {
  let lastErr;
  for (let i = 0; i < attempts; i++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
      if (r.ok) return await r.json();
      lastErr = new Error('HTTP ' + r.status);
    } catch (e) {
      lastErr = e;
    }
    await new Promise((res) => setTimeout(res, 600));
  }
  throw lastErr;
}

/**
 * Fetch on-demand Tafseer for a specific chapter and verse.
 * Returns the tafseer text, or null when every source failed.
 */
export async function getTafseer(chapterNumber, verseInChapter, sourceId = DEFAULT_TAFSEER_SOURCE) {
  const src = TAFSEER_SOURCES.find((t) => t.id === sourceId) || TAFSEER_SOURCES[0];
  const cacheKey = src.id + '/' + chapterNumber + ':' + verseInChapter;
  if (tafseerCache.has(cacheKey)) return tafseerCache.get(cacheKey);

  let text = null;
  try {
    if (src.fawaz) {
      const data = await fetchChapter(src.fawaz, chapterNumber, 12000);
      text = data?.chapter?.[verseInChapter - 1]?.text || null;
    } else {
      const global = surahAyahToGlobalVerse(chapterNumber, verseInChapter);
      const json = await fetchJsonRetry(ALQURAN_CLOUD_BASE + '/ayah/' + global + '/' + src.cloud);
      text = json?.data?.text || null;
    }
  } catch (e) {
    console.warn('Athar TAB: tafseer fetch failed:', e.message);
  }

  // Cross-source fallback so the drawer is never empty while online.
  if (!text && src.id !== 'siraj') {
    try {
      const data = await fetchChapter('ara-sirajtafseer', chapterNumber, 12000);
      text = data?.chapter?.[verseInChapter - 1]?.text || null;
    } catch {}
  }
  if (text) {
    text = String(text).trim();
    tafseerCache.set(cacheKey, text);
  }
  return text;
}

// ─── Verse Caching & Preferences ─────────────────────────────────────────────

export async function cacheVerse(verse) {
  if (!verse) return;
  await storageSet('local', {
    cachedVerse: verse,
    verseCachedAt: Date.now()
  });
}

export async function loadCachedVerse() {
  const data = await storageGet('local', ['cachedVerse', 'verseCachedAt']);
  if (!data.cachedVerse) return null;
  return data.cachedVerse;
}

// ─── Audio Recitation ────────────────────────────────────────────────────────

export function getAudioPlayer() {
  if (!audioPlayer) {
    audioPlayer = new Audio();
    audioPlayer.addEventListener('ended', () => {
      if (isRepeatMode) {
        audioPlayer.currentTime = 0;
        audioPlayer.play().catch(() => {});
      }
    });
  }
  return audioPlayer;
}

export function playAudio(verseNumber) {
  const verse = currentVerse || { number: 1, numberInSurah: 1, surah: { number: 1 } };
  const surahNum = verse.surah?.number || 1;
  const ayahNum = verse.numberInSurah || 1;
  const urls = getVerseAudioUrls(currentReciter.id, surahNum, ayahNum, verse.number);

  const player = getAudioPlayer();
  player.src = urls.primary;
  player.onerror = () => {
    if (urls.fallback && player.src !== urls.fallback) {
      player.src = urls.fallback;
      player.load();
      player.play().catch(() => {});
    }
  };
  return player.play();
}

export function pauseAudio() {
  if (audioPlayer) audioPlayer.pause();
}

export function toggleRepeat() {
  isRepeatMode = !isRepeatMode;
  return isRepeatMode;
}

// ─── Bookmarks ───────────────────────────────────────────────────────────────

// Bookmarks live in storage.local (10 MB). storage.sync allows only 8 KB per item, which silently
// broke saving after ~10-20 bookmarks. Existing sync bookmarks are migrated once.
export async function getBookmarks() {
  const local = await storageGet('local', ['quranBookmarks']);
  if (Array.isArray(local.quranBookmarks)) return local.quranBookmarks;
  const legacy = await storageGet('sync', ['quranBookmarks']);
  const list = Array.isArray(legacy.quranBookmarks) ? legacy.quranBookmarks : [];
  if (list.length) await storageSet('local', { quranBookmarks: list });
  return list;
}

export async function isBookmarked(verseNumber) {
  const bookmarks = await getBookmarks();
  return bookmarks.some((b) => b.number === verseNumber);
}

export async function toggleBookmark(verse) {
  if (!verse || !verse.number) return false;
  const bookmarks = await getBookmarks();
  const idx = bookmarks.findIndex((b) => b.number === verse.number);

  if (idx !== -1) {
    bookmarks.splice(idx, 1);
    await storageSet('local', { quranBookmarks: bookmarks });
    return false;
  } else {
    bookmarks.unshift({
      number: verse.number,
      numberInSurah: verse.numberInSurah,
      text: verse.text,
      translation: verse.translation,
      tafseer: verse.tafseer,
      surah: verse.surah,
      savedAt: Date.now()
    });
    await storageSet('local', { quranBookmarks: bookmarks });
    return true;
  }
}

// ─── Public API ─────────────────────────────────────────────────────────────

export function setReciter(reciterId) {
  const found = resolveReciter(reciterId);
  if (found) currentReciter = found;
  return currentReciter;
}

export function setTranslation(transKey) {
  if (!transKey || transKey === 'ar') {
    currentTranslationKey = null;
  } else {
    currentTranslationKey = transKey;
  }
}

export function getReciters() {
  return RECITERS;
}

export function getTranslations() {
  return Object.entries(TRANSLATIONS).map(([key, item]) => ({
    key,
    name: item.name,
    lang: item.lang
  }));
}

export function getCurrentVerse() {
  return currentVerse;
}

export async function getRandomVerse() {
  const num = randomInt(1, TOTAL_VERSES);
  const verse = await fetchVerse(num);
  if (verse) {
    currentVerse = verse;
    await cacheVerse(verse);
    return verse;
  }
  return OFFLINE_VERSES[0];
}

export async function initQuran(autoVerse = true) {
  // If autoVerse is false, try cached verse first
  if (!autoVerse) {
    const cached = await loadCachedVerse();
    if (cached) {
      currentVerse = cached;
      return cached;
    }
  }

  return await getRandomVerse();
}

const QuranModule = {
  initQuran,
  getRandomVerse,
  getCurrentVerse,
  fetchVerse,
  fetchAyahBySurah,
  prefetchSurah,
  getLoadedAyahSync,
  cacheVerse,
  getSurah,
  getAllSurahs,
  surahAyahToGlobalVerse,
  globalVerseToSurahAyah,
  getTafseer,
  TAFSEER_SOURCES,
  DEFAULT_TAFSEER_SOURCE,
  getChaptersMetadata,
  getVerseAudioUrls,
  getReciterDisplayName,
  playAudio,
  pauseAudio,
  toggleRepeat,
  toggleBookmark,
  getBookmarks,
  isBookmarked,
  setReciter,
  setTranslation,
  getReciters,
  getStreamConfig,
  getTranslations,
  RECITERS,
  TRANSLATIONS
};

if (typeof window !== 'undefined') {
  window.QuranModule = QuranModule;
}

export default QuranModule;
