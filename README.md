<div align="center">

# 🛒 Kleinanzeigen Plus

**High-performance client-side keyword filtering, commercial ad-blocking, and seamless infinite scrolling with pagination buffering for [Kleinanzeigen.de](https://www.kleinanzeigen.de).**

[![Release](https://img.shields.io/github/v/release/maxxxbond/kleinanzeigen-plus?color=83b81a&label=Latest%20Release)](https://github.com/maxxxbond/kleinanzeigen-plus/releases/latest)
[![CI](https://github.com/maxxxbond/kleinanzeigen-plus/actions/workflows/ci.yml/badge.svg)](https://github.com/maxxxbond/kleinanzeigen-plus/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-Bundled-646CFF?logo=vite)](https://vitejs.dev/)
[![Tampermonkey](https://img.shields.io/badge/Tampermonkey-Compatible-green.svg)](https://www.tampermonkey.net/)
[![Violentmonkey](https://img.shields.io/badge/Violentmonkey-Compatible-orange.svg)](https://violentmonkey.github.io/)

<br />

[**⚡ 1-Click Direct Install**](https://github.com/maxxxbond/kleinanzeigen-plus/releases/latest/download/kleinanzeigen-plus.user.js) • [Features](#-key-features) • [Comparison](#-why-this-solution) • [Installation](#-installation) • [How to Use](#-how-to-use)

</div>

---

## 💡 Why This Solution?

Most existing Kleinanzeigen extensions only apply `display: none` to elements on the *current* page. If 20 out of 25 listings match negative keywords, the user is left with an empty page of 5 items and must manually click through dozens of pagination pages.

**Kleinanzeigen Plus** solves this by coupling **client-side AST-like filtering** with an **asynchronous pagination buffer controller**:

| Feature | Standard Extensions | **Kleinanzeigen Plus** |
| :--- | :---: | :---: |
| **Negative Keyword Filtering** | ⚠️ Current page only | ✅ **Real-time across all buffered pages** |
| **Pagination Handling** | ❌ Manual page clicking | ✅ **Automatic background fetching & buffering** |
| **Ad Deduplication** | ❌ None | ✅ **`Set`-based ID tracking (`data-adid`)** |
| **Pro / Top Ads Elimination** | ⚠️ Leaves empty shells | ✅ **Strict zero-height CSS collapse & cleanup** |
| **Lazy Loading Images** | ❌ Often broken on injected DOM | ✅ **Automatic `data-src` / `srcset` normalization** |
| **Anti-Bot Rate-Limiting** | ❌ None / Brute force | ✅ **Adaptive throttling (350–650ms)** |
| **Installation Footprint** | 📦 Heavy extension | 🪶 **Lightweight single-file UserScript (~7 KB gzip)** |

---

## 🌟 Key Features

1. **🚫 Real-Time Keyword Filtering:** Filter out unwanted words (`defekt`, `suche`, `tausch`, `hülle`, `icloud`) using interactive tag chips. Items disappear immediately.
2. **🛑 Commercial Ad Eraser:** Completely collapses Top-Ads (`.is-topad`), Pro seller listings (`.aditem-pro`), and sponsored banners without leaving residual borders or empty white gaps.
3. **🔄 Infinite Scroll with Pagination Buffering:** Pages 2, 3, 4... are fetched in the background as you scroll. If an entire page is filtered out, the engine automatically fetches subsequent pages until valid listings are found.
4. **🛡️ Duplicate & Loop Protection:** Built-in `Set`-based ad tracking prevents infinite pagination loops on short search result sets.
5. **💾 Persistent State:** Filter configuration is saved locally via `GM_setValue` / `GM_getValue`.
6. **🗂 Filter Presets:** Keyword sets that switch on automatically for matching searches — e.g. a bike preset for any search containing `fahrrad` or `ebike`, without affecting your other searches.
7. **✅ Positive Keywords:** A preset can require at least one keyword (`ovp`, `garantie`), so only matching listings stay visible.
8. **🔤 Smart Matching:** Keywords match from a word boundary (`slim` → `slimfit`, but `42` ≠ `1942`), size notations like `30x34` / `W30 L34` are normalized to `30/34`, and only the title and description are checked — not prices or town names.

---

## 📥 Installation

### Prerequisites
Install a UserScript manager in your browser:
- [Tampermonkey](https://www.tampermonkey.net/) (Recommended for Chrome, Firefox, Edge, Safari, Brave)
- [Violentmonkey](https://violentmonkey.github.io/)

### 1-Click Install
Click the link below to install or update the script:

👉 [**Install Kleinanzeigen Plus UserScript**](https://github.com/maxxxbond/kleinanzeigen-plus/releases/latest/download/kleinanzeigen-plus.user.js)

*(Tampermonkey will open an installation tab. Click **Install**).*

---

## 🎯 How to Use

1. Navigate to any search or category on [Kleinanzeigen.de](https://www.kleinanzeigen.de).
2. The **Kleinanzeigen Plus** control bar will appear above the search results:
   - **Hide Pro/Top Ads**: Toggle to hide commercial listings.
   - **Add Negative Keyword**: Type a word and press `Enter` or click `Add`.
   - **Remove Keyword**: Click `×` on any active chip.
3. **Presets** (below the global keywords):
   - **Preset selector**: `Auto (by search)` picks the preset whose terms appear in the search URL; `Off` disables presets; or pick one manually.
   - **Hide if contains**: negative keywords for this preset only.
   - **Show only if contains one of**: positive keywords — if any are set, listings without them are hidden.
   - **Auto-activate on searches containing**: terms that switch the preset on in auto mode.
   - **+ New** / **Delete**: create or remove presets.
4. Scroll down freely — listings will load infinitely and clean of unwanted results!

> Only the title and the description preview shown in the results list are checked. If a seller mentions the size only in the full ad text, a positive keyword will not find it.

---

## 🛠 Local Development

```bash
# 1. Clone repository
git clone https://github.com/maxxxbond/kleinanzeigen-plus.git
cd kleinanzeigen-plus

# 2. Install dependencies
pnpm install

# 3. Start live development server
pnpm run dev

# 4. Build for production (outputs to dist/kleinanzeigen-plus.user.js)
pnpm run build
```

---

## 📄 License

Distributed under the MIT License. See [LICENSE](LICENSE) for details.
