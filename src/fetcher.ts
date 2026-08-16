import { GM_xmlhttpRequest } from 'vite-plugin-monkey/dist/client';
import { SELECTORS } from './config';

/**
 * Fetches HTML content of a URL using fetch with fallback to GM_xmlhttpRequest
 */
export async function fetchNextPage(url: string): Promise<Document | null> {
  try {
    const response = await fetch(url, {
      headers: {
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
    });

    if (response.ok) {
      const html = await response.text();
      const parser = new DOMParser();
      return parser.parseFromString(html, 'text/html');
    }
  } catch (err) {
    console.warn('[Kleinanzeigen Filter] Standard fetch fallback to GM_xmlhttpRequest', err);
  }

  // GM_xmlhttpRequest fallback
  return new Promise((resolve) => {
    try {
      if (typeof GM_xmlhttpRequest === 'function') {
        GM_xmlhttpRequest({
          method: 'GET',
          url: url,
          onload: (res) => {
            if (res.status >= 200 && res.status < 300) {
              const parser = new DOMParser();
              resolve(parser.parseFromString(res.responseText, 'text/html'));
            } else {
              resolve(null);
            }
          },
          onerror: () => resolve(null),
        });
      } else {
        resolve(null);
      }
    } catch {
      resolve(null);
    }
  });
}

/**
 * Extracts current page number from URL or active pagination element
 */
export function getCurrentPageNumber(urlStr: string = window.location.href, doc: Document = document): number {
  const match = urlStr.match(/seite:(\d+)/i);
  if (match) {
    return parseInt(match[1], 10);
  }

  try {
    const parsed = new URL(urlStr);
    if (parsed.searchParams.has('seite')) {
      return parseInt(parsed.searchParams.get('seite')!, 10);
    }
    if (parsed.searchParams.has('page')) {
      return parseInt(parsed.searchParams.get('page')!, 10);
    }
  } catch {
    // Ignore URL parse errors
  }

  const activeEl = doc.querySelector(SELECTORS.PAGINATION_ACTIVE);
  if (activeEl && activeEl.textContent) {
    const num = parseInt(activeEl.textContent.trim(), 10);
    if (!isNaN(num) && num > 0) return num;
  }

  return 1;
}

/**
 * Detects maximum page number if specified in pagination
 */
export function getMaxPageNumber(doc: Document = document): number | null {
  const pageElements = doc.querySelectorAll(SELECTORS.PAGINATION_PAGES);
  let max = 0;
  pageElements.forEach(el => {
    const num = parseInt(el.textContent?.trim() || '', 10);
    if (!isNaN(num) && num > max) {
      max = num;
    }
  });
  return max > 0 ? max : null;
}

/**
 * Resolves or constructs the URL for the subsequent page
 */
export function getNextPageUrl(currentUrl: string, doc: Document): string | null {
  // 1. Check if disabled next button is present (true last page)
  const disabledNext = doc.querySelector(SELECTORS.PAGINATION_NEXT_DISABLED);
  if (disabledNext) {
    return null;
  }

  // 2. Check for explicit next anchor in DOM
  const nextAnchor = doc.querySelector<HTMLAnchorElement>(SELECTORS.PAGINATION_NEXT_ANCHOR);
  if (nextAnchor) {
    const href = nextAnchor.getAttribute('href');
    if (href && href !== '#' && !href.startsWith('javascript:')) {
      return href.startsWith('http') ? href : window.location.origin + href;
    }
  }

  // 3. Check against maximum detected page
  const curPage = getCurrentPageNumber(currentUrl, doc);
  const maxPage = getMaxPageNumber(doc);
  if (maxPage && curPage >= maxPage) {
    return null;
  }

  const nextPage = curPage + 1;
  const urlObj = new URL(currentUrl);

  // Pattern A: /seite:N/ in pathname
  if (urlObj.pathname.includes('seite:')) {
    urlObj.pathname = urlObj.pathname.replace(/seite:\d+/i, `seite:${nextPage}`);
    return urlObj.toString();
  }

  // Pattern B: /s-kategorie/c123 -> /s-kategorie/seite:2/c123
  const categoryMatch = urlObj.pathname.match(/\/s-([^/]+)\/(c\d+)/);
  if (categoryMatch) {
    urlObj.pathname = `/s-${categoryMatch[1]}/seite:${nextPage}/${categoryMatch[2]}`;
    return urlObj.toString();
  }

  // Pattern C: /s-suchbegriff/k0 -> /s-seite:2/suchbegriff/k0
  const searchMatch = urlObj.pathname.match(/\/s-([^/]+)\/(k\d+)/);
  if (searchMatch) {
    urlObj.pathname = `/s-seite:${nextPage}/${searchMatch[1]}/${searchMatch[2]}`;
    return urlObj.toString();
  }

  // Pattern D: Generic /s-path/
  const genericMatch = urlObj.pathname.match(/\/s-([^/]+)/);
  if (genericMatch) {
    urlObj.pathname = urlObj.pathname.replace(/\/s-([^/]+)/, `/s-$1/seite:${nextPage}`);
    return urlObj.toString();
  }

  // Pattern E: Query parameter
  if (urlObj.searchParams.has('seite')) {
    urlObj.searchParams.set('seite', nextPage.toString());
    return urlObj.toString();
  }

  return null;
}
