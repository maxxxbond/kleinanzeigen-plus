import { getState } from './storage';
import { SELECTORS } from './config';
import { AdEvaluationResult } from './types';
import { resolveActivePreset } from './presets';
import { normalizeText, containsKeyword } from './match';

/**
 * Extracts a unique string identifier for an ad element
 */
export function getAdId(ad: HTMLElement): string {
  // 1. Direct data-adid attribute
  const adIdAttr = ad.getAttribute('data-adid') || ad.querySelector('[data-adid]')?.getAttribute('data-adid');
  if (adIdAttr) return adIdAttr;

  // 2. Article tag identifier
  const article = ad.tagName === 'ARTICLE' ? ad : ad.querySelector('article');
  if (article) {
    const aid = article.getAttribute('data-adid') || article.getAttribute('id') || article.getAttribute('data-articleid');
    if (aid) return aid;
  }

  // 3. Anchor link to the specific ad page (/s-anzeige/...)
  const link = ad.querySelector<HTMLAnchorElement>('a[href*="/s-anzeige/"]');
  if (link && link.getAttribute('href')) {
    return link.getAttribute('href')!;
  }

  // 4. Fallback fingerprint: Title + Price
  const title = ad.querySelector(SELECTORS.TITLE)?.textContent?.trim() || '';
  const price = ad.querySelector(SELECTORS.PRICE)?.textContent?.trim() || '';
  return `${title}_${price}`;
}

/**
 * Finds all ad elements in a root document/container, deduplicating to top-level LI containers when applicable
 */
export function getAdElements(root: ParentNode = document): HTMLElement[] {
  const candidates = root.querySelectorAll<HTMLElement>(SELECTORS.AD_CANDIDATES);
  const adSet = new Set<HTMLElement>();

  candidates.forEach(el => {
    // If the article is inside an li, take the li so hiding removes the entire row
    const parentLi = el.closest<HTMLElement>('li');
    if (parentLi) {
      adSet.add(parentLi);
    } else {
      adSet.add(el);
    }
  });

  return Array.from(adSet);
}

/**
 * Synchronizes body class for native instant CSS hiding of commercial items
 */
export function syncDocumentBodyClasses(): void {
  const state = getState();
  const className = 'ka-hide-commercial-active';
  if (state.hideCommercial) {
    document.documentElement.classList.add(className);
    document.body?.classList.add(className);
  } else {
    document.documentElement.classList.remove(className);
    document.body?.classList.remove(className);
  }
}

/**
 * Evaluates all existing ads in the DOM
 */
export function processExistingAds(): number {
  syncDocumentBodyClasses();
  const ads = getAdElements();
  let hiddenCount = 0;
  
  ads.forEach(ad => {
    const result = evaluateAd(ad);
    ad.classList.add('ka-processed');
    if (result.isFiltered) hiddenCount++;
  });

  return hiddenCount;
}

/**
 * Checks if an ad element is a commercial, Top, Pro, or Promoted listing
 */
export function isCommercialOrTopAd(ad: HTMLElement): boolean {
  // 1. Direct class checks on root or children
  for (const cls of SELECTORS.COMMERCIAL_CLASSES) {
    if (ad.classList.contains(cls)) return true;
  }

  // 2. Query selector matches for nested badges/indicators
  const selectorMatch = ad.querySelector(SELECTORS.COMMERCIAL_SUBSELECTORS.join(', '));
  if (selectorMatch) return true;

  // 3. Inspect text content of child badges
  const badges = ad.querySelectorAll('span, div, p, label');
  for (const b of Array.from(badges)) {
    const text = b.textContent?.trim().toUpperCase();
    if (text && (SELECTORS.COMMERCIAL_BADGE_TEXTS as readonly string[]).includes(text)) {
      return true;
    }
  }

  return false;
}

/**
 * Checks if an ad element has a reduced price
 */
export function isReducedPrice(ad: HTMLElement): boolean {
  const selector = SELECTORS.REDUCED_PRICE_INDICATORS.join(', ');
  // Search the entire ad card for the old price indicator, rather than a specific sub-container
  // to avoid missing it if the DOM structure varies.
  return ad.querySelector(selector) !== null;
}

/**
 * Collapses and completely hides an ad from the DOM layout
 */
export function hideElement(el: HTMLElement): void {
  el.classList.add('ka-filtered-out');
  el.style.setProperty('display', 'none', 'important');
  el.style.setProperty('height', '0px', 'important');
  el.style.setProperty('min-height', '0px', 'important');
  el.style.setProperty('margin', '0px', 'important');
  el.style.setProperty('padding', '0px', 'important');
  el.style.setProperty('border', 'none', 'important');
  el.style.setProperty('visibility', 'hidden', 'important');

  // Also collapse inner articles to avoid residual overflow
  el.querySelectorAll<HTMLElement>('article, .aditem').forEach(child => {
    child.classList.add('ka-filtered-out');
    child.style.setProperty('display', 'none', 'important');
    child.style.setProperty('height', '0px', 'important');
    child.style.setProperty('min-height', '0px', 'important');
    child.style.setProperty('margin', '0px', 'important');
    child.style.setProperty('padding', '0px', 'important');
    child.style.setProperty('border', 'none', 'important');
  });
}

/**
 * Restores an ad element to visible layout
 */
export function showElement(el: HTMLElement): void {
  el.classList.remove('ka-filtered-out');
  el.style.removeProperty('display');
  el.style.removeProperty('height');
  el.style.removeProperty('min-height');
  el.style.removeProperty('margin');
  el.style.removeProperty('padding');
  el.style.removeProperty('border');
  el.style.removeProperty('visibility');

  el.querySelectorAll<HTMLElement>('article, .aditem').forEach(child => {
    child.classList.remove('ka-filtered-out');
    child.style.removeProperty('display');
    child.style.removeProperty('height');
    child.style.removeProperty('min-height');
    child.style.removeProperty('margin');
    child.style.removeProperty('padding');
    child.style.removeProperty('border');
  });
}

/**
 * Evaluates an ad element against active filter rules
 */
export function evaluateAd(ad: HTMLElement): AdEvaluationResult {
  const state = getState();

  // Reset filter state
  showElement(ad);

  // 1. Commercial / Top Ads Filter
  if (state.hideCommercial && isCommercialOrTopAd(ad)) {
    hideElement(ad);
    return { isFiltered: true, reason: 'commercial' };
  }

  // 2. Only Reduced Price Filter
  if (state.onlyReducedPrice && !isReducedPrice(ad)) {
    hideElement(ad);
    return { isFiltered: true, reason: 'not_reduced' };
  }

  const preset = resolveActivePreset(state);
  const text = normalizeText(getAdText(ad));

  // 3. Negative Keyword Filter (global + active preset)
  const negatives = preset ? [...state.negativeKeywords, ...preset.negativeKeywords] : state.negativeKeywords;
  for (const kw of negatives) {
    if (containsKeyword(text, kw)) {
      hideElement(ad);
      return { isFiltered: true, reason: 'keyword', matchedKeyword: kw };
    }
  }

  // 4. Positive Keyword Filter (active preset: must contain at least one)
  if (preset && preset.positiveKeywords.length > 0) {
    const hasPositive = preset.positiveKeywords.some(kw => containsKeyword(text, kw));
    if (!hasPositive) {
      hideElement(ad);
      return { isFiltered: true, reason: 'no_positive' };
    }
  }

  return { isFiltered: false };
}

/**
 * Returns the listing's title and description text.
 * Price and location are left out so "42" does not match "42 €" and keywords do not match town names.
 */
export function getAdText(ad: HTMLElement): string {
  const title = ad.querySelector(SELECTORS.TITLE)?.textContent || '';
  const description = ad.querySelector(SELECTORS.DESCRIPTION)?.textContent || '';
  const text = `${title} ${description}`.trim();
  return text || ad.innerText || ad.textContent || '';
}
