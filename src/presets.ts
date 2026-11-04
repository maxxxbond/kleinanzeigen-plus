import { FilterPreset, FilterState } from './types';

/**
 * Presets seeded on first run. Empty by default: users create their own from the control panel.
 */
export const DEFAULT_PRESETS: FilterPreset[] = [];

export function clonePresets(presets: FilterPreset[]): FilterPreset[] {
  return presets.map(p => ({
    ...p,
    urlTerms: [...p.urlTerms],
    negativeKeywords: [...p.negativeKeywords],
    positiveKeywords: [...p.positiveKeywords],
  }));
}

function getSearchHaystack(url: string): string {
  try {
    const parsed = new URL(url);
    return decodeURIComponent(parsed.pathname + parsed.search).toLowerCase();
  } catch {
    return url.toLowerCase();
  }
}

/**
 * Resolves which preset applies to the given page URL
 */
export function resolveActivePreset(state: FilterState, url: string = window.location.href): FilterPreset | null {
  if (state.presetMode === 'off') return null;

  if (state.presetMode !== 'auto') {
    return state.presets.find(p => p.id === state.presetMode) ?? null;
  }

  const haystack = getSearchHaystack(url);
  return state.presets.find(p =>
    p.urlTerms.some(term => {
      const t = term.trim().toLowerCase();
      return t !== '' && haystack.includes(t);
    })
  ) ?? null;
}
