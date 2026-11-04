/**
 * Central configuration and DOM selectors for Kleinanzeigen.de
 * Easily maintainable if Kleinanzeigen updates its markup.
 */

export const SELECTORS = {
  // Main ad card wrappers
  AD_CANDIDATES: 'article.aditem, article[data-adid], li.ad-listitem, .ad-listitem',
  
  // Results list container
  AD_CONTAINERS: [
    '#srchrslt-adtable',
    '.browse-main-content ul',
    '.itemlist',
    '#site-content ul',
    '.browse-main-content'
  ],

  // Commercial, Pro, and Promoted identifiers
  COMMERCIAL_CLASSES: [
    'is-topad',
    'is-top',
    'is-pro',
    'aditem-pro'
  ],

  COMMERCIAL_SUBSELECTORS: [
    '.is-topad',
    '.is-top',
    '.is-pro',
    '.aditem-pro',
    '[class*="topad"]',
    '[class*="badge-top"]',
    '[class*="badge--top"]',
    '[class*="pro-badge"]',
    '[class*="badge-pro"]',
    '[class*="badge--pro"]'
  ],

  COMMERCIAL_BADGE_TEXTS: [
    'TOP',
    'PRO',
    'GEWERBLICH',
    'TOP-ANZEIGE'
  ],

  // Title and description elements
  TITLE: '.aditem-main--middle--title, h2, a.ellipsis, h3',
  DESCRIPTION: '.aditem-main--middle--description, p.aditem-main--middle--description, p.text-onSurfaceSubdued',
  PRICE: '.aditem-main--middle--price-shipping--price, [class*="price"]',

  // Pagination elements
  PAGINATION_CONTAINERS: '.pagination-pages, .pagination, .pagination-nav, nav.pagination',
  PAGINATION_ACTIVE: '.pagination-page.is-active, .pagination-item.is-active, [aria-current="page"]',
  PAGINATION_PAGES: '.pagination-page, .pagination-item, a[class*="pagination-page"]',
  PAGINATION_NEXT_DISABLED: '.pagination-next.is-disabled, .pagination-arrow.is-disabled, [aria-label*="Nächste"][aria-disabled="true"]',
  PAGINATION_NEXT_ANCHOR: 'a[rel="next"], a.pagination-next:not(.is-disabled), a[class*="pagination-next"]:not(.is-disabled), a[aria-label*="Nächste"]:not([aria-disabled="true"]), a[aria-label*="Next"]',

  // Indicators for reduced prices (crossed out old price)
  REDUCED_PRICE_INDICATORS: [
    'del',
    's',
    'strike',
    '.text-strike',
    '.line-through',
    '[class*="line-through"]',
    '[style*="line-through"]',
    '[class*="price-old"]',
    '[class*="old-price"]',
    '[class*="price--old"]',
    '[class*="price_old"]',
    '[class*="price-discount"]',
    '[class*="discount-price"]',
    '[class*="reduced-price"]',
    '.aditem-main--middle--price-shipping--price-old'
  ]
} as const;

export const CONFIG = {
  THROTTLE_MS_MIN: 350,
  THROTTLE_MS_MAX: 650,
  ROOT_MARGIN_PX: '1200px',
  SCROLL_FALLBACK_THRESHOLD_PX: 1400,
} as const;
