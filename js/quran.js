/**
 * Athar Tab - Quran Module
 * Handles Quran verse fetching, caching, audio recitation,
 * bookmarks, and translation support.
 */

// ─── Constants ───────────────────────────────────────────────────────────────

const TOTAL_VERSES = 6236;
const API_BASE = 'https://api.alquran.cloud/v1/ayah';

const RECITERS = [
  { id: 'ar.alafasy', name: 'مشاري العفاسي', audioPrefix: 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/' },
  { id: 'ar.abdulbasit', name: 'عبد الباسط عبد الصمد', audioPrefix: 'https://cdn.islamic.network/quran/audio/128/ar.abdulbasitmurattal/' },
  { id: 'ar.abdurrahmaansudais', name: 'عبد الرحمن السديس', audioPrefix: 'https://cdn.islamic.network/quran/audio/128/ar.abdurrahmaansudais/' },
  { id: 'ar.hudhaify', name: 'علي الحذيفي', audioPrefix: 'https://cdn.islamic.network/quran/audio/128/ar.hudhaify/' },
  { id: 'ar.minshawi', name: 'محمد صديق المنشاوي', audioPrefix: 'https://cdn.islamic.network/quran/audio/128/ar.minshawi/' },
  { id: 'ar.saoodshuraym', name: 'سعود الشريم', audioPrefix: 'https://cdn.islamic.network/quran/audio/128/ar.saoodshuraym/' },
];

const TRANSLATIONS = {
  'en.sahih': 'English',
  'ur.jalandhry': 'Urdu',
  'fr.hamidullah': 'French',
  'tr.diyanet': 'Turkish',
  'id.indonesian': 'Indonesian',
  'ms.basmeih': 'Malay',
};

// ─── State ───────────────────────────────────────────────────────────────────

let currentVerse = null;
let currentReciter = RECITERS[0];
let currentTranslation = 'en.sahih';
let audioPlayer = null;
let isRepeatMode = false;

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Read a value from chrome.storage.local (Promise wrapper).
 */
function storageLocalGet(keys) {
  return new Promise((resolve) => {
    chrome.storage.local.get(keys, (result) => resolve(result));
  });
}

/**
 * Write a value to chrome.storage.local (Promise wrapper).
 */
function storageLocalSet(data) {
  return new Promise((resolve) => {
    chrome.storage.local.set(data, () => resolve());
  });
}

/**
 * Read a value from chrome.storage.sync (Promise wrapper).
 */
function storageSyncGet(keys) {
  return new Promise((resolve) => {
    chrome.storage.sync.get(keys, (result) => resolve(result));
  });
}

/**
 * Write a value to chrome.storage.sync (Promise wrapper).
 */
function storageSyncSet(data) {
  return new Promise((resolve) => {
    chrome.storage.sync.set(data, () => resolve());
  });
}

/**
 * Generate a random integer between min and max (inclusive).
 */
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// ─── Core Functions ──────────────────────────────────────────────────────────

/**
 * Fetch a random Quran verse from the API.
 * Returns a structured verse object or null on failure.
 */
async function fetchVerse(verseNumber, translationEdition) {
  const edition = translationEdition || currentTranslation;
  const url = `${API_BASE}/${verseNumber}/editions/quran-uthmani,${edition}`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`API responded with status ${response.status}`);
    }

    const data = await response.json();

    if (data.code !== 200 || !data.data || data.data.length < 2) {
      throw new Error('Unexpected API response structure');
    }

    const arabicData = data.data[0];
    const translationData = data.data[1];

    const verse = {
      number: arabicData.number,
      arabicText: arabicData.text,
      translationText: translationData.text,
      translationEdition: edition,
      surahName: arabicData.surah.name,
      surahEnglishName: arabicData.surah.englishName,
      surahNumber: arabicData.surah.number,
      ayahNumber: arabicData.numberInSurah,
      totalAyahs: arabicData.surah.numberOfAyahs,
      revelationType: arabicData.surah.revelationType,
      juz: arabicData.juz,
      page: arabicData.page,
      timestamp: Date.now(),
    };

    return verse;
  } catch (error) {
    console.error('Athar Tab – Failed to fetch verse:', error.message);
    return null;
  }
}

/**
 * Cache the current verse to chrome.storage.local.
 */
async function cacheVerse(verse) {
  if (!verse) return;
  try {
    await storageLocalSet({
      cachedVerse: verse,
      verseCachedAt: Date.now(),
    });
  } catch (error) {
    console.error('Athar Tab – Failed to cache verse:', error.message);
  }
}

/**
 * Load the cached verse from chrome.storage.local.
 * Returns the verse object or null if not found / expired.
 */
async function loadCachedVerse() {
  try {
    const result = await storageLocalGet(['cachedVerse', 'verseCachedAt']);

    if (!result.cachedVerse) return null;

    // Check if we should show a new verse based on settings
    const settings = await storageLocalGet(['verseRotationMinutes']);
    const rotationMs = (settings.verseRotationMinutes || 0) * 60 * 1000;

    // If rotation is 0, show a new verse on every new tab (return null to force fetch)
    if (rotationMs === 0) return null;

    // If rotation is set, check if enough time has passed
    const elapsed = Date.now() - (result.verseCachedAt || 0);
    if (elapsed >= rotationMs) return null;

    return result.cachedVerse;
  } catch (error) {
    console.error('Athar Tab – Failed to load cached verse:', error.message);
    return null;
  }
}

/**
 * Load saved user preferences (reciter, translation).
 */
async function loadPreferences() {
  try {
    const result = await storageLocalGet(['selectedReciter', 'selectedTranslation']);

    if (result.selectedReciter) {
      const found = RECITERS.find((r) => r.id === result.selectedReciter);
      if (found) currentReciter = found;
    }

    if (result.selectedTranslation && TRANSLATIONS[result.selectedTranslation]) {
      currentTranslation = result.selectedTranslation;
    }
  } catch (error) {
    console.error('Athar Tab – Failed to load preferences:', error.message);
  }
}

// ─── Audio ───────────────────────────────────────────────────────────────────

/**
 * Create or reuse the global Audio player instance.
 */
function getAudioPlayer() {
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

/**
 * Play the audio recitation for a given verse number.
 */
function playAudio(verseNumber) {
  const num = verseNumber || (currentVerse ? currentVerse.number : null);
  if (!num) return;

  const player = getAudioPlayer();
  const url = `${currentReciter.audioPrefix}${num}.mp3`;

  player.src = url;
  player.play().catch((error) => {
    console.error('Athar Tab – Audio playback failed:', error.message);
  });
}

/**
 * Pause the audio player.
 */
function pauseAudio() {
  if (audioPlayer && !audioPlayer.paused) {
    audioPlayer.pause();
  }
}

/**
 * Toggle repeat mode for memorization.
 */
function toggleRepeat() {
  isRepeatMode = !isRepeatMode;
  return isRepeatMode;
}

/**
 * Get the current audio player state.
 */
function getAudioState() {
  if (!audioPlayer) {
    return { playing: false, paused: true, repeat: isRepeatMode, currentTime: 0, duration: 0 };
  }
  return {
    playing: !audioPlayer.paused,
    paused: audioPlayer.paused,
    repeat: isRepeatMode,
    currentTime: audioPlayer.currentTime,
    duration: audioPlayer.duration || 0,
  };
}

// ─── Bookmarks ───────────────────────────────────────────────────────────────

/**
 * Get all bookmarked verses from chrome.storage.sync.
 */
async function getBookmarks() {
  try {
    const result = await storageSyncGet(['quranBookmarks']);
    return result.quranBookmarks || [];
  } catch (error) {
    console.error('Athar Tab – Failed to get bookmarks:', error.message);
    return [];
  }
}

/**
 * Toggle a verse bookmark (add if not present, remove if present).
 * Returns { bookmarked: boolean } indicating the new state.
 */
async function toggleBookmark(verse) {
  if (!verse || !verse.number) return { bookmarked: false };

  try {
    const bookmarks = await getBookmarks();
    const index = bookmarks.findIndex((b) => b.number === verse.number);

    if (index !== -1) {
      // Remove bookmark
      bookmarks.splice(index, 1);
      await storageSyncSet({ quranBookmarks: bookmarks });
      return { bookmarked: false };
    } else {
      // Add bookmark
      const bookmark = {
        number: verse.number,
        arabicText: verse.arabicText,
        translationText: verse.translationText,
        translationEdition: verse.translationEdition,
        surahName: verse.surahName,
        surahEnglishName: verse.surahEnglishName,
        surahNumber: verse.surahNumber,
        ayahNumber: verse.ayahNumber,
        savedAt: Date.now(),
      };
      bookmarks.push(bookmark);
      await storageSyncSet({ quranBookmarks: bookmarks });
      return { bookmarked: true };
    }
  } catch (error) {
    console.error('Athar Tab – Failed to toggle bookmark:', error.message);
    return { bookmarked: false };
  }
}

/**
 * Check if a verse is bookmarked.
 */
async function isBookmarked(verseNumber) {
  const bookmarks = await getBookmarks();
  return bookmarks.some((b) => b.number === verseNumber);
}

// ─── Reciter & Translation ───────────────────────────────────────────────────

/**
 * Change the active reciter.
 */
async function setReciter(reciterId) {
  const found = RECITERS.find((r) => r.id === reciterId);
  if (!found) {
    console.warn('Athar Tab – Unknown reciter ID:', reciterId);
    return false;
  }

  currentReciter = found;
  try {
    await storageLocalSet({ selectedReciter: reciterId });
  } catch (error) {
    console.error('Athar Tab – Failed to save reciter preference:', error.message);
  }
  return true;
}

/**
 * Change the active translation edition.
 * Re-fetches the current verse with the new translation.
 */
async function setTranslation(edition) {
  if (!TRANSLATIONS[edition]) {
    console.warn('Athar Tab – Unknown translation edition:', edition);
    return null;
  }

  currentTranslation = edition;
  try {
    await storageLocalSet({ selectedTranslation: edition });
  } catch (error) {
    console.error('Athar Tab – Failed to save translation preference:', error.message);
  }

  // Re-fetch the current verse with the new translation
  if (currentVerse) {
    const updated = await fetchVerse(currentVerse.number, edition);
    if (updated) {
      currentVerse = updated;
      await cacheVerse(updated);
      return updated;
    }
  }

  return currentVerse;
}

/**
 * Get available reciters list.
 */
function getReciters() {
  return RECITERS.map((r) => ({
    id: r.id,
    name: r.name,
    active: r.id === currentReciter.id,
  }));
}

/**
 * Get available translations list.
 */
function getTranslations() {
  return Object.entries(TRANSLATIONS).map(([edition, label]) => ({
    edition,
    label,
    active: edition === currentTranslation,
  }));
}

// ─── Initialization & Public API ─────────────────────────────────────────────

/**
 * Fetch a new random verse.
 */
async function getRandomVerse() {
  const verseNumber = randomInt(1, TOTAL_VERSES);
  const verse = await fetchVerse(verseNumber);

  if (verse) {
    currentVerse = verse;
    await cacheVerse(verse);
    return verse;
  }

  // If fetch failed, try to return cached verse
  const cached = await loadCachedVerse();
  if (cached) {
    currentVerse = cached;
    return cached;
  }

  // Absolute fallback – a well-known verse (Al-Fatiha:1) stored locally
  const fallback = {
    number: 1,
    arabicText: 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ',
    translationText: 'In the name of Allah, the Entirely Merciful, the Especially Merciful.',
    translationEdition: 'en.sahih',
    surahName: 'سُورَةُ ٱلْفَاتِحَةِ',
    surahEnglishName: 'Al-Faatiha',
    surahNumber: 1,
    ayahNumber: 1,
    totalAyahs: 7,
    revelationType: 'Meccan',
    juz: 1,
    page: 1,
    timestamp: Date.now(),
  };

  currentVerse = fallback;
  return fallback;
}

/**
 * Get the currently displayed verse.
 */
function getCurrentVerse() {
  return currentVerse;
}

/**
 * Initialize the Quran module.
 * Loads preferences, then loads a cached verse or fetches a new one.
 */
async function initQuran() {
  await loadPreferences();

  // Try to load a cached verse first
  const cached = await loadCachedVerse();
  if (cached) {
    currentVerse = cached;
    return cached;
  }

  // No valid cache – fetch a new verse
  return await getRandomVerse();
}

// ─── Exports ─────────────────────────────────────────────────────────────────

const QuranModule = {
  initQuran,
  getRandomVerse,
  getCurrentVerse,
  playAudio,
  pauseAudio,
  toggleRepeat,
  getAudioState,
  toggleBookmark,
  getBookmarks,
  isBookmarked,
  setReciter,
  setTranslation,
  getReciters,
  getTranslations,
  RECITERS,
  TRANSLATIONS,
};

if (typeof window !== 'undefined') {
  window.QuranModule = QuranModule;
}

export {
  initQuran,
  getRandomVerse,
  getCurrentVerse,
  playAudio,
  pauseAudio,
  toggleRepeat,
  getAudioState,
  toggleBookmark,
  getBookmarks,
  isBookmarked,
  setReciter,
  setTranslation,
  getReciters,
  getTranslations,
  RECITERS,
  TRANSLATIONS,
};

export default QuranModule;
