/**
 * Athar TAB - Pixabay Background Module
 * Fetches and manages high-definition Nature and Islamic wallpapers via Pixabay API.
 * API Key: 20331259-bccba219f50bfa7995b18549a
 */

const PIXABAY_API_KEY = '20331259-bccba219f50bfa7995b18549a';
const PIXABAY_BASE_URL = 'https://pixabay.com/api/';

// Curated search query sets
const QUERY_SETS = {
  nature: [
    'nature+landscape',
    'mountains+clouds',
    'green+forest+sunlight',
    'peaceful+lake+sunset',
    'desert+dunes+sunset',
    'serene+ocean+horizon'
  ],
  islamic: [
    'islamic+architecture+mosque',
    'grand+mosque+dome',
    'sheikh+zayed+mosque',
    'sultan+ahmed+mosque',
    'islamic+pattern+geometric',
    'minaret+sunset+sky'
  ],
  all: [
    'nature+landscape',
    'grand+mosque+sunset',
    'peaceful+nature+mountains',
    'islamic+architecture'
  ]
};

// Curated high quality fallback image URLs in case of offline or network limits
const CURATED_FALLBACK_IMAGES = {
  nature: [
    'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1920&q=80'
  ],
  islamic: [
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1564769625905-50e93615e769?auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1590076215667-874d47f9f09e?auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&w=1920&q=80'
  ]
};

/**
 * Storage helpers
 */
function storageLocalGet(keys) {
  return new Promise((resolve) => {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get(keys, (res) => resolve(res || {}));
    } else {
      resolve({});
    }
  });
}

function storageLocalSet(data) {
  return new Promise((resolve) => {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.set(data, () => resolve());
    } else {
      resolve();
    }
  });
}

/**
 * Fetch image pool from Pixabay with local caching (24 hours)
 */
export async function fetchPixabayPool(category = 'nature') {
  const cacheKey = `athar_pixabay_pool_${category}`;
  const timeKey = `athar_pixabay_time_${category}`;

  const cached = await storageLocalGet([cacheKey, timeKey]);
  const now = Date.now();
  const ONE_DAY_MS = 24 * 60 * 60 * 1000;

  if (cached[cacheKey] && cached[cacheKey].length > 0 && cached[timeKey] && (now - cached[timeKey] < ONE_DAY_MS)) {
    return cached[cacheKey];
  }

  // Pick random query from set
  const querySet = QUERY_SETS[category] || QUERY_SETS.nature;
  const randomQuery = querySet[Math.floor(Math.random() * querySet.length)];

  const url = `${PIXABAY_BASE_URL}?key=${PIXABAY_API_KEY}&q=${randomQuery}&image_type=photo&orientation=horizontal&safesearch=true&per_page=35&min_width=1920&min_height=1080`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Pixabay API status: ${res.status}`);

    const data = await res.json();
    if (!data.hits || data.hits.length === 0) {
      throw new Error('No photos returned from Pixabay');
    }

    const pool = data.hits.map((hit) => ({
      id: hit.id,
      url: hit.largeImageURL || hit.webformatURL,
      thumb: hit.previewURL,
      tags: hit.tags,
      photographer: hit.user
    }));

    await storageLocalSet({
      [cacheKey]: pool,
      [timeKey]: now
    });

    return pool;
  } catch (err) {
    console.warn('Athar TAB: Pixabay API fetch failed, using curated fallbacks:', err.message);
    const fallbacks = CURATED_FALLBACK_IMAGES[category] || CURATED_FALLBACK_IMAGES.nature;
    return fallbacks.map((u, i) => ({ id: `fallback_${i}`, url: u, photographer: 'Unsplash' }));
  }
}

/**
 * Get a random background image URL
 */
export async function getRandomPixabayImage(category = 'nature') {
  try {
    const pool = await fetchPixabayPool(category);
    if (!pool || pool.length === 0) return null;

    const lastIdData = await storageLocalGet(['athar_last_pixabay_id']);
    const lastId = lastIdData.athar_last_pixabay_id;

    // Filter out previous photo to prevent immediate repetition
    let candidates = pool.filter((p) => p.id !== lastId);
    if (candidates.length === 0) candidates = pool;

    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    if (chosen) {
      await storageLocalSet({
        athar_last_pixabay_id: chosen.id,
        athar_current_background_url: chosen.url,
        athar_current_photographer: chosen.photographer
      });
      return chosen;
    }
  } catch (e) {
    console.error('Error selecting Pixabay image:', e);
  }
  return null;
}

const PixabayModule = {
  fetchPixabayPool,
  getRandomPixabayImage
};

export default PixabayModule;
