/**
 * Text normalization and keyword matching for listing filters
 */

const regexCache = new Map<string, RegExp>();

/**
 * Normalizes listing text and keywords so equivalent notations compare equal:
 * - lowercases and collapses whitespace
 * - "e-bike" / "slim-fit" -> "e bike" / "slim fit"
 * - size pairs "30/34", "30-34", "30 x 34", "W30 L34", "w 30 / l 34" -> "30/34"
 */
export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/(\p{L})-(?=\p{L})/gu, '$1 ')
    .replace(/\bw\s*(\d{2})\s*[/,-]?\s*l\s*(\d{2})(?!\d)/g, '$1/$2')
    .replace(/(?<!\d)(\d{2})\s*[/x×-]\s*(\d{2})(?!\d)/g, '$1/$2')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Builds (and caches) the matcher for a keyword.
 * The keyword must start at a word boundary, so "slim" matches "slimfit" but not "unslim",
 * and "ersatz" matches "ersatzteile". Keywords ending in a digit must also end at a number
 * boundary, so "42" does not match "420" or "1942".
 */
function getMatcher(keyword: string): RegExp | null {
  const normalized = normalizeText(keyword);
  if (!normalized) return null;

  let re = regexCache.get(normalized);
  if (!re) {
    const tail = /\d$/.test(normalized) ? '(?!\\p{N})' : '';
    re = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(normalized)}${tail}`, 'u');
    regexCache.set(normalized, re);
  }
  return re;
}

/**
 * Checks whether already-normalized text contains the keyword
 */
export function containsKeyword(normalizedText: string, keyword: string): boolean {
  const re = getMatcher(keyword);
  return re ? re.test(normalizedText) : false;
}
