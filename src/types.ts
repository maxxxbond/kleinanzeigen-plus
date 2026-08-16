/**
 * Core types and interfaces for Kleinanzeigen Filter UserScript
 */

export interface FilterState {
  negativeKeywords: string[];
  positiveKeywords: string[];
  hideCommercial: boolean;
}

export interface AdEvaluationResult {
  isFiltered: boolean;
  reason?: 'commercial' | 'keyword' | 'duplicate';
  matchedKeyword?: string;
}
