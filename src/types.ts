/**
 * Core types and interfaces for Kleinanzeigen Filter UserScript
 */

export interface FilterPreset {
  id: string;
  name: string;
  /** Terms looked up in the search URL; any hit activates the preset in auto mode */
  urlTerms: string[];
  negativeKeywords: string[];
  /** If non-empty, an ad must contain at least one of these to stay visible */
  positiveKeywords: string[];
}

/** 'auto' picks a preset by search URL, 'off' disables presets, otherwise a preset id */
export type PresetMode = 'auto' | 'off' | string;

export interface FilterState {
  negativeKeywords: string[];
  hideCommercial: boolean;
  onlyReducedPrice: boolean;
  presets: FilterPreset[];
  presetMode: PresetMode;
}

export type PresetKeywordList = 'negativeKeywords' | 'positiveKeywords' | 'urlTerms';

export interface AdEvaluationResult {
  isFiltered: boolean;
  reason?: 'commercial' | 'keyword' | 'duplicate' | 'not_reduced' | 'no_positive';
  matchedKeyword?: string;
}
