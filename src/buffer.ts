import { fetchNextPage, getNextPageUrl, getCurrentPageNumber } from './fetcher';
import { evaluateAd, getAdElements, getAdId, processExistingAds } from './filter';
import { CONFIG, SELECTORS } from './config';

let isFetching = false;
let currentDoc = document;
let currentUrl = window.location.href;
let reachedEnd = false;
const seenAdIds = new Set<string>();

/**
 * Initializes the infinite scroll buffer controller and event listeners
 */
export function initBufferController(): void {
  const container = findAdContainer();
  if (!container) {
    console.warn('[Kleinanzeigen Plus] Ad list container not found.');
    return;
  }

  // Populate initial ad IDs to prevent duplicate loops
  const initialAds = getAdElements();
  initialAds.forEach(ad => {
    const id = getAdId(ad);
    if (id) seenAdIds.add(id);
  });

  // MutationObserver for dynamic hydration
  const mutationObserver = new MutationObserver(() => {
    processExistingAds();
  });
  mutationObserver.observe(container, { childList: true, subtree: true });

  // Status & Sentinel elements
  const statusEl = document.createElement('div');
  statusEl.id = 'ka-scroll-status';
  statusEl.className = 'ka-scroll-status';
  statusEl.textContent = '⚡ Kleinanzeigen Plus: Infinite scroll active';
  container.appendChild(statusEl);

  const sentinel = document.createElement('div');
  sentinel.id = 'ka-sentinel';
  sentinel.className = 'ka-sentinel';
  container.appendChild(sentinel);

  // IntersectionObserver
  const observer = new IntersectionObserver(async (entries) => {
    const entry = entries[0];
    if (entry.isIntersecting && !isFetching && !reachedEnd) {
      await triggerLoadMore();
    }
  }, {
    rootMargin: CONFIG.ROOT_MARGIN_PX,
  });

  observer.observe(sentinel);

  // Passive window scroll fallback
  let scrollTimeout: number | null = null;
  window.addEventListener('scroll', () => {
    if (scrollTimeout) return;
    scrollTimeout = window.setTimeout(async () => {
      scrollTimeout = null;
      if (isFetching || reachedEnd) return;
      const scrollPos = window.innerHeight + window.scrollY;
      const threshold = document.documentElement.scrollHeight - CONFIG.SCROLL_FALLBACK_THRESHOLD_PX;
      if (scrollPos >= threshold) {
        await triggerLoadMore();
      }
    }, 150);
  }, { passive: true });
}

function findAdContainer(): HTMLElement | null {
  for (const sel of SELECTORS.AD_CONTAINERS) {
    const el = document.querySelector<HTMLElement>(sel);
    if (el) return el;
  }
  return null;
}

/**
 * Triggers loading of subsequent pages with deduplication and lazy image normalization
 */
export async function triggerLoadMore(): Promise<void> {
  if (isFetching || reachedEnd) return;

  const nextUrl = getNextPageUrl(currentUrl, currentDoc);
  if (!nextUrl) {
    reachedEnd = true;
    updateStatusText('✅ No more pages.');
    return;
  }

  isFetching = true;
  const nextPageNum = getCurrentPageNumber(nextUrl, currentDoc);
  updateStatusText(`⏳ Loading page ${nextPageNum}...`);

  // Randomized throttle to prevent anti-bot rate limiting
  const delay = Math.random() * (CONFIG.THROTTLE_MS_MAX - CONFIG.THROTTLE_MS_MIN) + CONFIG.THROTTLE_MS_MIN;
  await new Promise(r => setTimeout(r, delay));

  const newDoc = await fetchNextPage(nextUrl);
  if (!newDoc) {
    isFetching = false;
    updateStatusText('⚠️ Failed to load next page.');
    return;
  }

  currentDoc = newDoc;
  currentUrl = nextUrl;

  const rawAds = getAdElements(newDoc);
  const container = findAdContainer();

  // If server returned 0 ads, we reached end of listings
  if (rawAds.length === 0) {
    reachedEnd = true;
    updateStatusText('✅ All listings loaded.');
    isFetching = false;
    return;
  }

  // Deduplication check
  const uniqueNewAds: HTMLElement[] = [];
  rawAds.forEach(ad => {
    const id = getAdId(ad);
    if (id && !seenAdIds.has(id)) {
      seenAdIds.add(id);
      uniqueNewAds.push(ad);
    }
  });

  // If 0 unique ads, server looped back to last page
  if (uniqueNewAds.length === 0) {
    reachedEnd = true;
    updateStatusText('✅ All listings loaded.');
    isFetching = false;
    return;
  }

  if (container) {
    const listParent = container.tagName === 'UL' ? container : (container.querySelector('ul') || container);
    const sentinel = document.getElementById('ka-sentinel');
    const statusEl = document.getElementById('ka-scroll-status');

    let visibleCount = 0;
    uniqueNewAds.forEach(ad => {
      const importedAd = document.importNode(ad, true) as HTMLElement;

      // Fix Lazy-loading images
      importedAd.querySelectorAll('img').forEach(img => {
        const dataSrc = img.getAttribute('data-src') || img.getAttribute('data-imgsrc');
        if (dataSrc) {
          img.setAttribute('src', dataSrc);
          img.removeAttribute('data-src');
        }
        const dataSrcSet = img.getAttribute('data-srcset');
        if (dataSrcSet) {
          img.setAttribute('srcset', dataSrcSet);
          img.removeAttribute('data-srcset');
        }
        img.classList.remove('lazyload');
      });

      // Filter ad
      const evalResult = evaluateAd(importedAd);
      importedAd.classList.add('ka-processed');

      if (!evalResult.isFiltered) {
        visibleCount++;
      }

      if (statusEl && statusEl.parentNode === listParent) {
        listParent.insertBefore(importedAd, statusEl);
      } else if (sentinel && sentinel.parentNode === listParent) {
        listParent.insertBefore(importedAd, sentinel);
      } else {
        listParent.appendChild(importedAd);
      }
    });

    updateStatusText(`⚡ Page ${nextPageNum}: loaded ${visibleCount} listings`);

    // If all ads on this page were filtered out, automatically load the next page
    if (visibleCount === 0) {
      isFetching = false;
      await triggerLoadMore();
      return;
    }
  }

  // Hide old pagination controls
  document.querySelectorAll(SELECTORS.PAGINATION_CONTAINERS).forEach(p => {
    (p as HTMLElement).style.display = 'none';
  });

  isFetching = false;
}

function updateStatusText(text: string): void {
  const status = document.getElementById('ka-scroll-status');
  if (status) status.textContent = text;
}
