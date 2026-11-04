# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.2.0] - 2026-11-04

### Added
- **Filter Presets**: Named sets of negative and positive keywords that switch on automatically when the search URL contains one of the preset's terms (e.g. `fahrrad`, `ebike`). Presets can also be selected manually or turned off, and created, edited and deleted from the control panel.
- **Positive Keywords**: A preset can require at least one keyword (e.g. `ovp`, `garantie`); listings without any of them are hidden.

### Changed
- **Keyword Matching**: Keywords now match from a word boundary instead of anywhere in the text (`slim` matches `slimfit`, but `42` no longer matches `420` or `1942`). Size notations are normalized, so `30/34`, `30x34`, `30-34` and `W30 L34` are treated as equal.
- **Matched Text**: Filters look at the listing title and description only, so prices and town names no longer trigger keywords.

### Fixed
- **Title & Description Selectors**: Added selectors for the current Kleinanzeigen listing markup (`h3` title, `p.text-onSurfaceSubdued` description).

## [1.1.0] - 2026-08-17

### Added
- **Only Reduced Price Filter**: Added a new UI toggle to strictly filter out any ad that doesn't have a reduced price indicator, making it easier to hunt for deals. Identifies old price styling including text-strike, semantic tags, and line-through classes.

## [1.0.0] - 2026-08-16

### Added
- **Real-Time Negative Keyword Filtering**: Instant client-side filtering via interactive tag chips with persistent storage (`GM_setValue`).
- **Commercial & Top-Ad Elimination**: Strict CSS `:has()` and DOM zero-height collapse for Pro, Top, and commercial sponsored cards.
- **Infinite Scrolling & Pagination Buffering**: Automatic background retrieval of subsequent pages using `IntersectionObserver` and fallback scroll listener.
- **`Set`-Based Ad Deduplication**: Memory-efficient ID tracking (`seenAdIds`) preventing pagination loops on short search results.
- **Lazy-Load Restoration**: Automatic normalization of `data-src` and `srcset` attributes on dynamically injected ads.
- **Multi-Transport Network Engine**: Same-origin `fetch` with seamless fallback to `GM_xmlhttpRequest`.
- **Centralized Configuration**: Modular selector map (`src/config.ts`) for resilient future updates.
- **Automated CI/CD**: GitHub Actions workflows for continuous integration and automated release packaging.
