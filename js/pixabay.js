/**
 * Athar TAB - Pixabay Background Module
 * Fetches and manages high-definition Nature and Islamic architecture wallpapers via Pixabay API.
 * Strictly excludes images tagged with women, people, portraits, crowds, swimwear, alcohol, or violence.
 */

import { getApiConfig } from './apiConfig.js';

const PIXABAY_BASE_URL = 'https://pixabay.com/api/';
const POOL_CACHE_VERSION = 'v2';

// Clean scenic & architectural query sets paired with optional Pixabay API category filters
const QUERY_SETS = {
  nature: [
    { q: 'forest+sunlight+trees+landscape', apiCategory: 'nature' },
    { q: 'mountains+clouds+mist+scenery', apiCategory: 'nature' },
    { q: 'waterfall+green+forest+rocks', apiCategory: 'nature' },
    { q: 'desert+sand+dunes+sahara', apiCategory: 'nature' },
    { q: 'alpine+lake+mountains+reflection', apiCategory: 'nature' },
    { q: 'milky+way+night+sky+mountains', apiCategory: 'nature' }
  ],
  islamic: [
    { q: 'mosque+architecture+dome' },
    { q: 'sheikh+zayed+mosque' },
    { q: 'sultan+ahmed+mosque+istanbul' },
    { q: 'islamic+architecture+arch+courtyard' },
    { q: 'moroccan+tile+geometric+architecture' },
    { q: 'masjid+nabawi+medina' }
  ],
  all: [
    { q: 'forest+sunlight+trees+landscape', apiCategory: 'nature' },
    { q: 'mosque+architecture+dome' },
    { q: 'mountains+clouds+mist+scenery', apiCategory: 'nature' },
    { q: 'islamic+architecture+arch+courtyard' },
    { q: 'desert+sand+dunes+sahara', apiCategory: 'nature' },
    { q: 'sultan+ahmed+mosque+istanbul' }
  ]
};

// Blocklist rejecting any photo tagged with women, human subjects, crowds, fashion, alcohol, or non-scenic content
const BLOCKED_TAG_PATTERN = /\b(woman|women|girl|girls|lady|ladies|female|females|wife|wives|bride|brides|bridesmaid|princess|queen|goddess|mother|mom|daughter|sister|actress|waitress|ballerina|mermaid|fairy|angel|bikini|swimsuit|swimwear|bathing|beachwear|lingerie|underwear|bra|panties|nude|naked|topless|sexy|sensual|erotic|glamour|boudoir|model|models|modeling|fashion|makeup|lipstick|dress|dresses|skirt|gown|heels|hair|hairstyle|blonde|brunette|portrait|portraits|face|faces|selfie|smile|smiling|pose|posing|silhouette|silhouettes|body|skin|lips|eye|eyes|leg|legs|foot|feet|hand|hands|finger|tattoo|person|people|human|humans|man|men|boy|boys|male|males|gentleman|couple|couples|lover|lovers|romance|romantic|wedding|groom|kiss|kissing|hug|hugging|family|child|children|kid|kids|baby|toddler|teen|teenager|youth|friend|friends|friendship|crowd|crowds|tourist|tourists|visitor|visitors|traveler|travelers|traveller|pedestrian|pedestrians|hiker|hiking|climber|walker|walking|runner|running|swimmer|swimming|surfer|surfing|diver|diving|dancer|dancing|singer|musician|yoga|meditation|fitness|workout|athlete|cyclist|rider|skier|camper|paddling|rowing|pilgrim|pilgrims|worshipper|worshippers|praying|monk|priest|nun|sheikh|imam|wine|winery|vineyard|vineyards|beer|alcohol|champagne|cocktail|whiskey|vodka|bar|pub|nightclub|party|christmas|santa|easter|halloween|church|cathedral|chapel|synagogue|temple|buddha|hindu|statue|sculpture|idol|isis|military|army|soldier|soldiers|war|weapon|weapons|gun|guns|rifle|barbed|criminal|crime|crisis|doom|skull|skeleton)\b/i;

// Visually verified, horizontal, people-free fallback image URLs
const CURATED_FALLBACK_IMAGES = {
  nature: [
    'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1920&h=1080&q=80',
    'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1920&h=1080&q=80',
    'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1920&h=1080&q=80',
    'https://upload.wikimedia.org/wikipedia/commons/c/c5/Moraine_Lake_17092005.jpg'
  ],
  islamic: [
    'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=1920&h=1080&q=80',
    'https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&w=1920&h=1080&q=80',
    'https://upload.wikimedia.org/wikipedia/commons/5/56/Sultan_Ahmed_Mosque_Istanbul_Turkey_retouched.jpg'
  ]
};
CURATED_FALLBACK_IMAGES.all = [
  ...CURATED_FALLBACK_IMAGES.nature,
  ...CURATED_FALLBACK_IMAGES.islamic
];

/**
 * Determine whether a Pixabay API hit or cached wallpaper item is safe scenery/architecture.
 */
export function isCleanWallpaperHit(hit) {
  if (!hit) return false;
  const imgUrl = hit.largeImageURL || hit.webformatURL || hit.url;
  if (!imgUrl) return false;
  if (hit.type && hit.type !== 'photo') return false;
  if (hit.imageWidth && hit.imageHeight && hit.imageWidth < hit.imageHeight) return false;
  const tags = String(hit.tags || '').trim();
  if (tags && BLOCKED_TAG_PATTERN.test(tags)) return false;
  return true;
}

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

function pickRandomDistinctQueries(queryList, count = 3) {
  const copy = [...queryList];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

/**
 * Fetch image pool from Pixabay with local caching (24 hours) and strict safety filtering.
 */
export async function fetchPixabayPool(category = 'nature', forceFresh = false) {
  const cacheKey = `athar_pixabay_pool_${POOL_CACHE_VERSION}_${category}`;
  const timeKey = `athar_pixabay_time_${POOL_CACHE_VERSION}_${category}`;

  if (!forceFresh) {
    const cached = await storageLocalGet([cacheKey, timeKey]);
    const now = Date.now();
    const ONE_DAY_MS = 24 * 60 * 60 * 1000;

    if (Array.isArray(cached[cacheKey]) && cached[cacheKey].length > 0 && cached[timeKey] && (now - cached[timeKey] < ONE_DAY_MS)) {
      const cleanCached = cached[cacheKey].filter(isCleanWallpaperHit);
      if (cleanCached.length > 0) {
        return cleanCached;
      }
    }
  }

  const querySet = QUERY_SETS[category] || QUERY_SETS.nature;
  const candidatesToTry = pickRandomDistinctQueries(querySet, 3);

  try {
    const collected = new Map();

    for (const entry of candidatesToTry) {
      const catParam = entry.apiCategory ? `&category=${encodeURIComponent(entry.apiCategory)}` : '';
      const cfg = await getApiConfig();
      if (!cfg.proxyBase && !cfg.pixabayKey) break; // no key configured: gradient fallback
      const base = cfg.proxyBase ? cfg.proxyBase + '/pixabay' : PIXABAY_BASE_URL;
      const keyParam = cfg.proxyBase ? '' : 'key=' + cfg.pixabayKey + '&';
      const url = `${base}?${keyParam}q=${entry.q}${catParam}&image_type=photo&orientation=horizontal&safesearch=true&per_page=35&min_width=1920&min_height=1080`;

      const res = await fetch(url);
      if (!res.ok) continue;

      const data = await res.json();
      const cleanHits = (data.hits || []).filter(isCleanWallpaperHit);
      for (const hit of cleanHits) {
        if (!collected.has(hit.id)) {
          collected.set(hit.id, {
            id: hit.id,
            url: hit.largeImageURL || hit.webformatURL,
            thumb: hit.previewURL,
            tags: hit.tags,
            photographer: hit.user
          });
        }
      }
      if (collected.size >= 15) break;
    }

    const pool = Array.from(collected.values());
    if (pool.length === 0) {
      throw new Error('No clean scenic/architectural photos returned from Pixabay');
    }

    await storageLocalSet({
      [cacheKey]: pool,
      [timeKey]: Date.now()
    });

    return pool;
  } catch (err) {
    console.warn('Athar TAB: Pixabay API fetch failed, using curated fallbacks:', err.message);
    const fallbacks = CURATED_FALLBACK_IMAGES[category] || CURATED_FALLBACK_IMAGES.nature;
    return fallbacks.map((u, i) => ({ id: `fallback_${category}_${i}`, url: u, photographer: 'Curated' }));
  }
}

/**
 * Get a random clean background image URL
 */
export async function getRandomPixabayImage(category = 'nature') {
  try {
    let pool = await fetchPixabayPool(category, false);
    pool = (pool || []).filter(isCleanWallpaperHit);

    if (pool.length === 0) {
      pool = (await fetchPixabayPool(category, true)).filter(isCleanWallpaperHit);
    }
    if (pool.length === 0) return null;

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
  getRandomPixabayImage,
  isCleanWallpaperHit
};

export default PixabayModule;
