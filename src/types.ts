/**
 * Core types and interfaces for Kleinanzeigen Filter UserScript
 */

export interface FilterState {
  negativeKeywords: string[];
  positiveKeywords: string[];
  hideCommercial: boolean;
  onlyReducedPrice: boolean;
}

export interface AdEvaluationResult {
  isFiltered: boolean;
  reason?: 'commercial' | 'keyword' | 'duplicate' | 'not_reduced';
  matchedKeyword?: string;
}
