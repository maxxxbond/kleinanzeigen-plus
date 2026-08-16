import { GM_getValue, GM_setValue } from 'vite-plugin-monkey/dist/client';
import { FilterState } from './types';

const DEFAULT_STATE: FilterState = {
  negativeKeywords: [],
  positiveKeywords: [],
  hideCommercial: true,
  onlyReducedPrice: false,
};

const STORAGE_KEYS = {
  NEGATIVE_KEYWORDS: 'ka_filter_negative_keywords',
  POSITIVE_KEYWORDS: 'ka_filter_positive_keywords',
  HIDE_COMMERCIAL: 'ka_filter_hide_commercial',
  ONLY_REDUCED_PRICE: 'ka_filter_only_reduced_price',
} as const;

/**
 * Retrieve filter configuration from Tampermonkey/Violentmonkey persistent storage
 */
export function getState(): FilterState {
  return {
    negativeKeywords: GM_getValue(STORAGE_KEYS.NEGATIVE_KEYWORDS, DEFAULT_STATE.negativeKeywords),
    positiveKeywords: GM_getValue(STORAGE_KEYS.POSITIVE_KEYWORDS, DEFAULT_STATE.positiveKeywords),
    hideCommercial: GM_getValue(STORAGE_KEYS.HIDE_COMMERCIAL, DEFAULT_STATE.hideCommercial),
    onlyReducedPrice: GM_getValue(STORAGE_KEYS.ONLY_REDUCED_PRICE, DEFAULT_STATE.onlyReducedPrice),
  };
}

/**
 * Persist filter configuration and notify the application via custom event
 */
export function saveState(state: FilterState): void {
  GM_setValue(STORAGE_KEYS.NEGATIVE_KEYWORDS, state.negativeKeywords);
  GM_setValue(STORAGE_KEYS.POSITIVE_KEYWORDS, state.positiveKeywords);
  GM_setValue(STORAGE_KEYS.HIDE_COMMERCIAL, state.hideCommercial);
  GM_setValue(STORAGE_KEYS.ONLY_REDUCED_PRICE, state.onlyReducedPrice);
  
  window.dispatchEvent(new CustomEvent('filter-state-changed', { detail: state }));
}

/**
 * Add a negative keyword to the blocklist
 */
export function addNegativeKeyword(keyword: string): void {
  const state = getState();
  const normalized = keyword.trim().toLowerCase();
  if (normalized && !state.negativeKeywords.includes(normalized)) {
    state.negativeKeywords.push(normalized);
    saveState(state);
  }
}

/**
 * Remove a negative keyword from the blocklist
 */
export function removeNegativeKeyword(keyword: string): void {
  const state = getState();
  state.negativeKeywords = state.negativeKeywords.filter(k => k !== keyword.toLowerCase());
  saveState(state);
}

/**
 * Toggle hiding of commercial / Top / Pro listings
 */
export function setHideCommercial(hide: boolean): void {
  const state = getState();
  state.hideCommercial = hide;
  saveState(state);
}

/**
 * Toggle showing only ads with reduced prices
 */
export function setOnlyReducedPrice(onlyReduced: boolean): void {
  const state = getState();
  state.onlyReducedPrice = onlyReduced;
  saveState(state);
}
