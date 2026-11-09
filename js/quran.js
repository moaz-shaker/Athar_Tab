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

const TOTAL_VERSES = 6236;

// fawazahmed0/quran-api CDN base
const FAWAZ_CDN_BASE = 'https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1';
const FAWAZ_RAW_BASE = 'https://raw.githubusercontent.com/fawazahmed0/quran-api/1';

// Tarteel QUL API base
const TARTEEL_QUL_BASE = 'https://qul.tarteel.ai/api/v1';

// Al-Quran Cloud API base (backup)
const ALQURAN_CLOUD_BASE = 'https://api.alquran.cloud/v1';

// 18 Renowned Quran Reciters (Supported by EveryAyah & Islamic Network)
export const RECITERS = [
  {
    id: 'ar.alafasy',
    name: 'مشاري بن راشد العفاسي',
    everyAyahFolder: 'Alafasy_128kbps',
    islamicNetworkId: 'ar.alafasy'
  },
  {
    id: 'ar.abdurrahmaansudais',
    name: 'عبدالرحمن السديس',
    everyAyahFolder: 'Abdurrahmaan_As-Sudais_192kbps',
    islamicNetworkId: 'ar.abdurrahmaansudais'
  },
  {
    id: 'ar.saoodshuraym',
    name: 'سعود الشريم',
    everyAyahFolder: 'Saood_ash-Shuraym_128kbps',
    islamicNetworkId: 'ar.saoodshuraym'
  },
  {
    id: 'ar.abdulbasitmurattal',
    name: 'عبدالباسط عبدالصمد (مرتل)',
    everyAyahFolder: 'Abdul_Basit_Murattal_192kbps',
    islamicNetworkId: 'ar.abdulbasitmurattal'
  },
  {
    id: 'ar.abdulbasitmujawwad',
    name: 'عبدالباسط عبدالصمد (مجود)',
    everyAyahFolder: 'Abdul_Basit_Mujawwad_128kbps',
    islamicNetworkId: 'ar.abdulbasitmujawwad'
  },
  {
    id: 'ar.minshawi',
    name: 'محمد صديق المنشاوي (مرتل)',
    everyAyahFolder: 'Minshawy_Murattal_128kbps',
    islamicNetworkId: 'ar.minshawi'
  },
  {
    id: 'ar.minshawimujawwad',
    name: 'محمد صديق المنشاوي (مجود)',
    everyAyahFolder: 'Minshawy_Mujawwad_192kbps',
    islamicNetworkId: 'ar.minshawimujawwad'
  },
  {
    id: 'ar.husary',
    name: 'محمود خليل الحصري (مرتل)',
    everyAyahFolder: 'Husary_128kbps',
    islamicNetworkId: 'ar.husary'
  },
  {
    id: 'ar.husarymuallim',
    name: 'محمود خليل الحصري (المعلّم)',
    everyAyahFolder: 'Husary_Muallim_128kbps',
    islamicNetworkId: 'ar.husarymuallim'
  },
  {
    id: 'ar.hudhaify',
    name: 'علي بن عبدالرحمن الحذيفي',
    everyAyahFolder: 'Hudhaify_128kbps',
    islamicNetworkId: 'ar.hudhaify'
  },
  {
    id: 'ar.mahermuaiqly',
    name: 'ماهر المعيقلي',
    everyAyahFolder: 'Maher_AlMuaiqly_64kbps',
    islamicNetworkId: 'ar.mahermuaiqly'
  },
  {
    id: 'ar.ahmedajamy',
    name: 'أحمد بن علي العجمي',
    everyAyahFolder: 'Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net',
    islamicNetworkId: 'ar.ahmedajamy'
  },
  {
    id: 'ar.yasseraddossari',
    name: 'ياسر الدوسري',
    everyAyahFolder: 'Yasser_Ad-Dussary_128kbps',
    islamicNetworkId: 'ar.yasseraddossari'
  },
  {
    id: 'ar.saadghamidi',
    name: 'سعد الغامدي',
    everyAyahFolder: 'Ghamadi_40kbps',
    islamicNetworkId: 'ar.saadghamidi'
  },
  {
    id: 'ar.shaatree',
    name: 'أبو بكر الشاطري',
    everyAyahFolder: 'Abu_Bakr_Ash-Shaatree_128kbps',
    islamicNetworkId: 'ar.shaatree'
  },
  {
    id: 'ar.muhammadayyoub',
    name: 'محمد أيوب',
    everyAyahFolder: 'Muhammad_Ayyoub_128kbps',
    islamicNetworkId: 'ar.muhammadayyoub'
  },
  {
    id: 'ar.alijaber',
    name: 'علي جابر',
    everyAyahFolder: 'Ali_Jaber_64kbps',
    islamicNetworkId: 'ar.alijaber'
  },
  {
    id: 'ar.nasserqatami',
    name: 'ناصر القطامي',
    everyAyahFolder: 'Nasser_Alqatami_128kbps',
    islamicNetworkId: 'ar.nasserqatami'
  }
];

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
      chrome.storage[area].set(items, () => resolve());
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
 * Get primary and fallback audio URLs for a verse
 */
export function getVerseAudioUrls(reciterId, surahNumber, ayahInSurah, globalVerseNumber) {
  const targetId = reciterId || 'ar.alafasy';
  const reciter = RECITERS.find((r) => r.id === targetId || r.id.includes(targetId)) || RECITERS[0];

  const s = String(surahNumber).padStart(3, '0');
  const a = String(ayahInSurah).padStart(3, '0');

  // Primary: EveryAyah CDN (Fast, ultra-reliable, supports all 18 reciters)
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
    reciterName: reciter.name,
    reciterId: reciter.id
  };
}

// ─── Fetching Verse & Tafseer ────────────────────────────────────────────────

/**
 * Whole-chapter downloads are cached per edition+surah, so reading ayah after
 * ayah (continuous recitation) never re-downloads the same file.
 */
const chapterCache = new Map();
function fetchChapter(edition, surahNumber, timeoutMs = 4000) {
  const key = `${edition}/${surahNumber}`;
  if (!chapterCache.has(key)) {
    const p = fetch(`${FAWAZ_CDN_BASE}/editions/${edition}/${surahNumber}.json`, { signal: AbortSignal.timeout(timeoutMs) })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .then((data) => {
        if (!data) chapterCache.delete(key); // allow a retry later
        return data;
      });
    chapterCache.set(key, p);
  }
  return chapterCache.get(key);
}

/**
 * Warm the cache for a surah (text + translation) without blocking anything.
 */
export function prefetchSurah(surahNumber, translationKey = currentTranslationKey) {
  fetchChapter('ara-quranuthmanihaf', surahNumber);
  fetchChapter(translationKey, surahNumber);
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
    const [araRes, transRes] = await Promise.all([
      fetchChapter('ara-quranuthmanihaf', surah.number),
      fetchChapter(translationKey, surah.number)
    ]);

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
  fetchChapter('ara-sirajtafseer', surah.number, 8000); // warm cache in the background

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
      tafseer: 'تفسير الآية الكريمة',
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
 * Fetch on-demand Tafseer for a specific chapter and verse
 */
export async function getTafseer(chapterNumber, verseInChapter) {
  const data = await fetchChapter('ara-sirajtafseer', chapterNumber, 8000);
  return data?.chapter?.[verseInChapter - 1]?.text || null;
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

export async function getBookmarks() {
  const data = await storageGet('sync', ['quranBookmarks']);
  return data.quranBookmarks || [];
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
    await storageSet('sync', { quranBookmarks: bookmarks });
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
    await storageSet('sync', { quranBookmarks: bookmarks });
    return true;
  }
}

// ─── Public API ─────────────────────────────────────────────────────────────

export function setReciter(reciterId) {
  const found = RECITERS.find((r) => r.id === reciterId || r.id.includes(reciterId));
  if (found) currentReciter = found;
  return currentReciter;
}

export function setTranslation(transKey) {
  if (TRANSLATIONS[transKey]) {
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

export async function initQuran() {
  // Try cached verse first
  const cached = await loadCachedVerse();
  if (cached) {
    currentVerse = cached;
    return cached;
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
  getSurah,
  getAllSurahs,
  getTafseer,
  getChaptersMetadata,
  getVerseAudioUrls,
  playAudio,
  pauseAudio,
  toggleRepeat,
  toggleBookmark,
  getBookmarks,
  isBookmarked,
  setReciter,
  setTranslation,
  getReciters,
  getTranslations,
  RECITERS,
  TRANSLATIONS
};

if (typeof window !== 'undefined') {
  window.QuranModule = QuranModule;
}

export default QuranModule;
