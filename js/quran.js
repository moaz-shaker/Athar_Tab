/**
 * Athar TAB - Quran Module
 * Powered by fawazahmed0/quran-api, Tarteel QUL API (qul.tarteel.ai),
 * and Al-Quran Cloud, with curated offline fallback.
 */

import { OFFLINE_VERSES } from '../data/offline_verses.js';

// ─── Constants & API Endpoints ───────────────────────────────────────────────

const TOTAL_VERSES = 6236;

// fawazahmed0/quran-api CDN base
const FAWAZ_CDN_BASE = 'https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1';
const FAWAZ_RAW_BASE = 'https://raw.githubusercontent.com/fawazahmed0/quran-api/1';

// Tarteel QUL API base
const TARTEEL_QUL_BASE = 'https://qul.tarteel.ai/api/v1';

// Al-Quran Cloud API base (backup)
const ALQURAN_CLOUD_BASE = 'https://api.alquran.cloud/v1';

// Reciters list (using Islamic Network & Quranicaudio high-quality CDN)
export const RECITERS = [
  { id: 'ar.alafasy', name: 'مشاري بن راشد العفاسي', audioPrefix: 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/' },
  { id: 'ar.abdurrahmaansudais', name: 'عبد الرحمن السديس', audioPrefix: 'https://cdn.islamic.network/quran/audio/128/ar.abdurrahmaansudais/' },
  { id: 'ar.saoodshuraym', name: 'سعود الشريم', audioPrefix: 'https://cdn.islamic.network/quran/audio/128/ar.saoodshuraym/' },
  { id: 'ar.abdulbasit', name: 'عبد الباسط عبد الصمد (مرتل)', audioPrefix: 'https://cdn.islamic.network/quran/audio/128/ar.abdulbasitmurattal/' },
  { id: 'ar.minshawi', name: 'محمد صديق المنشاوي', audioPrefix: 'https://cdn.islamic.network/quran/audio/128/ar.minshawi/' },
  { id: 'ar.hudhaify', name: 'علي بن عبد الرحمن الحذيفي', audioPrefix: 'https://cdn.islamic.network/quran/audio/128/ar.hudhaify/' },
  { id: 'ar.husary', name: 'محمود خليل الحصري', audioPrefix: 'https://cdn.islamic.network/quran/audio/128/ar.husary/' },
  { id: 'ar.mahermuaiqly', name: 'ماهر المعيقلي', audioPrefix: 'https://cdn.islamic.network/quran/audio/128/ar.mahermuaiqly/' },
  { id: 'ar.ahmedajamy', name: 'أحمد بن علي العجمي', audioPrefix: 'https://cdn.islamic.network/quran/audio/128/ar.ahmedajamy/' }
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

// 114 Surahs metadata cache (loaded from Tarteel QUL or fawazahmed0/info.json)
let chaptersCache = null;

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

// ─── Chapters & Surah Metadata (Tarteel QUL + Fawaz API) ────────────────────

/**
 * Load Chapters metadata from Tarteel QUL API or fallback to fawazahmed0 info.json
 */
export async function getChaptersMetadata() {
  if (chaptersCache && chaptersCache.length === 114) {
    return chaptersCache;
  }

  // 1. Try Tarteel QUL API
  try {
    const res = await fetch(`${TARTEEL_QUL_BASE}/chapters`, { signal: AbortSignal.timeout(3500) });
    if (res.ok) {
      const data = await res.json();
      if (data && data.chapters && data.chapters.length === 114) {
        chaptersCache = data.chapters.map((ch) => ({
          number: ch.id,
          nameArabic: ch.name_arabic,
          nameEnglish: ch.name_simple || ch.name_complex,
          nameTranslated: ch.translated_name?.name || ch.name_simple,
          revelationPlace: ch.revelation_place === 'makkah' ? 'مكية' : 'مدنية',
          totalVerses: ch.verses_count
        }));
        await storageSet('local', { chaptersMetadata: chaptersCache });
        return chaptersCache;
      }
    }
  } catch (e) {
    console.warn('Athar TAB: Tarteel QUL chapters fetch error, trying Fawaz CDN:', e.message);
  }

  // 2. Try fawazahmed0 info.json
  try {
    const res = await fetch(`${FAWAZ_CDN_BASE}/info.json`, { signal: AbortSignal.timeout(3500) });
    if (res.ok) {
      const data = await res.json();
      if (data && data.chapters && data.chapters.length === 114) {
        chaptersCache = data.chapters.map((ch) => ({
          number: ch.chapter,
          nameArabic: ch.arabicname,
          nameEnglish: ch.name,
          nameTranslated: ch.englishname,
          revelationPlace: ch.revelation === 'Mecca' ? 'مكية' : 'مدنية',
          totalVerses: ch.verses.length
        }));
        await storageSet('local', { chaptersMetadata: chaptersCache });
        return chaptersCache;
      }
    }
  } catch (e) {
    console.warn('Athar TAB: Fawaz chapters fetch error:', e.message);
  }

  // 3. Try cached in chrome.storage.local
  const cached = await storageGet('local', ['chaptersMetadata']);
  if (cached.chaptersMetadata && cached.chaptersMetadata.length === 114) {
    chaptersCache = cached.chaptersMetadata;
    return chaptersCache;
  }

  // 4. Fallback minimal map of common surahs
  return Array.from({ length: 114 }, (_, i) => ({
    number: i + 1,
    nameArabic: `سورة ${i + 1}`,
    nameEnglish: `Surah ${i + 1}`,
    revelationPlace: 'مكية',
    totalVerses: 7
  }));
}

// Convert global verse number (1..6236) to { chapterNumber, verseInChapter }
function verseNumberToChapterAndVerse(verseNum, chapters) {
  let count = 0;
  for (const ch of chapters) {
    if (verseNum <= count + ch.totalVerses) {
      return {
        chapterNumber: ch.number,
        verseInChapter: verseNum - count,
        surah: ch
      };
    }
    count += ch.totalVerses;
  }
  return { chapterNumber: 1, verseInChapter: 1, surah: chapters[0] };
}

// ─── Fetching Verse & Tafseer ────────────────────────────────────────────────

/**
 * Fetch a verse using fawazahmed0/quran-api + Tarteel QUL with fallbacks
 */
export async function fetchVerse(verseNumber, translationKey = currentTranslationKey) {
  const chapters = await getChaptersMetadata();
  const { chapterNumber, verseInChapter, surah } = verseNumberToChapterAndVerse(verseNumber, chapters);

  let arabicText = '';
  let translationText = '';
  let tafseerText = '';

  // 1. Fetch Uthmani text & translation from fawazahmed0/quran-api
  try {
    const arabicUrl = `${FAWAZ_CDN_BASE}/editions/ara-quranuthmanihaf/${chapterNumber}.json`;
    const transUrl = `${FAWAZ_CDN_BASE}/editions/${translationKey}/${chapterNumber}.json`;

    const [araRes, transRes] = await Promise.all([
      fetch(arabicUrl, { signal: AbortSignal.timeout(4000) }).then((r) => r.json()).catch(() => null),
      fetch(transUrl, { signal: AbortSignal.timeout(4000) }).then((r) => r.json()).catch(() => null)
    ]);

    if (araRes && araRes.chapter && araRes.chapter[verseInChapter - 1]) {
      arabicText = araRes.chapter[verseInChapter - 1].text;
    }

    if (transRes && transRes.chapter && transRes.chapter[verseInChapter - 1]) {
      translationText = transRes.chapter[verseInChapter - 1].text;
    }
  } catch (err) {
    console.warn('Athar TAB: Fawaz CDN fetch failed, trying Al-Quran Cloud:', err.message);
  }

  // 2. Fetch Tafseer (تفسير السراج أو الميسر)
  try {
    const tafseerUrl = `${FAWAZ_CDN_BASE}/editions/ara-sirajtafseer/${chapterNumber}.json`;
    const tafRes = await fetch(tafseerUrl, { signal: AbortSignal.timeout(3000) }).then((r) => r.json()).catch(() => null);
    if (tafRes && tafRes.chapter && tafRes.chapter[verseInChapter - 1]) {
      tafseerText = tafRes.chapter[verseInChapter - 1].text;
    }
  } catch (e) {
    // Ignore tafseer error
  }

  // 3. Fallback to AlQuran Cloud if Fawaz CDN did not return Arabic text
  if (!arabicText) {
    try {
      const cloudEdition = TRANSLATIONS[translationKey]?.fallbackCloud || 'en.sahih';
      const cloudUrl = `${ALQURAN_CLOUD_BASE}/ayah/${verseNumber}/editions/quran-uthmani,${cloudEdition}`;
      const cloudRes = await fetch(cloudUrl, { signal: AbortSignal.timeout(4000) }).then((r) => r.json());

      if (cloudRes && cloudRes.data && cloudRes.data.length >= 1) {
        arabicText = cloudRes.data[0].text;
        if (cloudRes.data[1]) translationText = cloudRes.data[1].text;
      }
    } catch (e) {
      console.warn('Athar TAB: Al-Quran Cloud fallback failed:', e.message);
    }
  }

  // 4. If all network calls fail, use offline verses database
  if (!arabicText) {
    const offlineMatch = OFFLINE_VERSES.find((v) => v.number === verseNumber) || OFFLINE_VERSES[0];
    return {
      number: offlineMatch.number,
      numberInSurah: offlineMatch.numberInSurah,
      text: offlineMatch.text,
      translation: offlineMatch.translation,
      tafseer: offlineMatch.tafseer,
      surah: offlineMatch.surah,
      revelationPlace: 'مكية',
      timestamp: Date.now()
    };
  }

  const verseObj = {
    number: verseNumber,
    numberInSurah: verseInChapter,
    text: arabicText,
    translation: translationText,
    tafseer: tafseerText,
    surah: {
      number: chapterNumber,
      name: surah.nameArabic,
      englishName: surah.nameEnglish,
      numberOfAyahs: surah.totalVerses
    },
    revelationPlace: surah.revelationPlace,
    timestamp: Date.now()
  };

  return verseObj;
}

/**
 * Fetch on-demand Tafseer for a specific chapter and verse
 */
export async function getTafseer(chapterNumber, verseInChapter) {
  try {
    const url = `${FAWAZ_CDN_BASE}/editions/ara-sirajtafseer/${chapterNumber}.json`;
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    if (res.ok) {
      const data = await res.json();
      if (data && data.chapter && data.chapter[verseInChapter - 1]) {
        return data.chapter[verseInChapter - 1].text;
      }
    }
  } catch (e) {
    console.warn('Athar TAB: getTafseer error:', e.message);
  }
  return null;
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
  const num = verseNumber || (currentVerse ? currentVerse.number : 1);
  const player = getAudioPlayer();
  player.src = `${currentReciter.audioPrefix}${num}.mp3`;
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
  // Pre-warm chapters metadata in background
  getChaptersMetadata().catch(() => {});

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
  getTafseer,
  getChaptersMetadata,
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
