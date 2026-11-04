import { GM_getValue, GM_setValue } from 'vite-plugin-monkey/dist/client';
import { FilterPreset, FilterState, PresetKeywordList, PresetMode } from './types';
import { DEFAULT_PRESETS, clonePresets } from './presets';

const DEFAULT_STATE: FilterState = {
  negativeKeywords: [],
  hideCommercial: true,
  onlyReducedPrice: false,
  presets: DEFAULT_PRESETS,
  presetMode: 'auto',
};

const STORAGE_KEYS = {
  NEGATIVE_KEYWORDS: 'ka_filter_negative_keywords',
  HIDE_COMMERCIAL: 'ka_filter_hide_commercial',
  ONLY_REDUCED_PRICE: 'ka_filter_only_reduced_price',
  PRESETS: 'ka_filter_presets',
  PRESET_MODE: 'ka_filter_preset_mode',
} as const;

/**
 * Retrieve filter configuration from Tampermonkey/Violentmonkey persistent storage
 */
export function getState(): FilterState {
  return {
    negativeKeywords: GM_getValue(STORAGE_KEYS.NEGATIVE_KEYWORDS, DEFAULT_STATE.negativeKeywords),
    hideCommercial: GM_getValue(STORAGE_KEYS.HIDE_COMMERCIAL, DEFAULT_STATE.hideCommercial),
    onlyReducedPrice: GM_getValue(STORAGE_KEYS.ONLY_REDUCED_PRICE, DEFAULT_STATE.onlyReducedPrice),
    presets: GM_getValue(STORAGE_KEYS.PRESETS, clonePresets(DEFAULT_STATE.presets)),
    presetMode: GM_getValue(STORAGE_KEYS.PRESET_MODE, DEFAULT_STATE.presetMode),
  };
}

/**
 * Persist filter configuration and notify the application via custom event
 */
export function saveState(state: FilterState): void {
  GM_setValue(STORAGE_KEYS.NEGATIVE_KEYWORDS, state.negativeKeywords);
  GM_setValue(STORAGE_KEYS.HIDE_COMMERCIAL, state.hideCommercial);
  GM_setValue(STORAGE_KEYS.ONLY_REDUCED_PRICE, state.onlyReducedPrice);
  GM_setValue(STORAGE_KEYS.PRESETS, state.presets);
  GM_setValue(STORAGE_KEYS.PRESET_MODE, state.presetMode);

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

/**
 * Select preset mode: 'auto', 'off' or a preset id
 */
export function setPresetMode(mode: PresetMode): void {
  const state = getState();
  state.presetMode = mode;
  saveState(state);
}

/**
 * Add a keyword to one of a preset's lists
 */
export function addPresetKeyword(presetId: string, list: PresetKeywordList, keyword: string): void {
  const state = getState();
  const preset = state.presets.find(p => p.id === presetId);
  const normalized = keyword.trim().toLowerCase();
  if (preset && normalized && !preset[list].includes(normalized)) {
    preset[list].push(normalized);
    saveState(state);
  }
}

/**
 * Remove a keyword from one of a preset's lists
 */
export function removePresetKeyword(presetId: string, list: PresetKeywordList, keyword: string): void {
  const state = getState();
  const preset = state.presets.find(p => p.id === presetId);
  if (preset) {
    preset[list] = preset[list].filter(k => k !== keyword.toLowerCase());
    saveState(state);
  }
}

/**
 * Create a new empty preset and select it
 */
export function createPreset(name: string, urlTerms: string[]): void {
  const state = getState();
  const preset: FilterPreset = {
    id: `preset-${Date.now()}`,
    name: name.trim(),
    urlTerms: urlTerms.map(t => t.trim().toLowerCase()).filter(Boolean),
    negativeKeywords: [],
    positiveKeywords: [],
  };
  state.presets.push(preset);
  state.presetMode = preset.id;
  saveState(state);
}

/**
 * Delete a preset; falls back to auto mode if it was selected
 */
export function deletePreset(presetId: string): void {
  const state = getState();
  state.presets = state.presets.filter(p => p.id !== presetId);
  if (state.presetMode === presetId) state.presetMode = 'auto';
  saveState(state);
}
