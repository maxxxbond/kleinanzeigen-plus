<div align="center">

# 🛒 Kleinanzeigen Plus

**High-performance client-side keyword filtering, commercial ad-blocking, and seamless infinite scrolling with pagination buffering for [Kleinanzeigen.de](https://www.kleinanzeigen.de).**

[![Release](https://img.shields.io/github/v/release/USERNAME/kleinanzeigen-plus?color=83b81a&label=Latest%20Release)](https://github.com/USERNAME/kleinanzeigen-plus/releases/latest)
[![CI](https://github.com/USERNAME/kleinanzeigen-plus/actions/workflows/ci.yml/badge.svg)](https://github.com/USERNAME/kleinanzeigen-plus/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-Bundled-646CFF?logo=vite)](https://vitejs.dev/)
[![Tampermonkey](https://img.shields.io/badge/Tampermonkey-Compatible-green.svg)](https://www.tampermonkey.net/)
[![Violentmonkey](https://img.shields.io/badge/Violentmonkey-Compatible-orange.svg)](https://violentmonkey.github.io/)

<br />

[**⚡ 1-Click Direct Install**](https://github.com/USERNAME/kleinanzeigen-plus/releases/latest/download/kleinanzeigen-plus.user.js) • [Architecture](#-architecture--how-it-works) • [Comparison](#-why-this-solution) • [Installation](#-installation) • [Development](#-development)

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

## 🏗 Architecture & How It Works

```mermaid
flowchart TD
    A[User scrolls near bottom] --> B[IntersectionObserver / Scroll Trigger]
    B --> C{Fetching next page?}
    C -- Yes --> D[Wait / Throttle]
    C -- No --> E[Fetcher Engine: Fetch next URL]
    E --> F[DOMParser: Extract Ad Nodes]
    F --> G[Deduplication: Check seenAdIds Set]
    G --> H[Filter Pipeline]
    H -->|Match Negative Keywords| I[Collapse & Hide Node]
    H -->|Match Top/Pro Ads| I
    H -->|Valid Listing| J[Normalize Lazy Images & Append to DOM]
    J --> K[Update Live Metrics Badge]
```

---

## 🌟 Key Features

1. **🚫 Real-Time Keyword Filtering:** Filter out unwanted words (`defekt`, `suche`, `tausch`, `hülle`, `icloud`) using interactive tag chips. Items disappear immediately.
2. **🛑 Commercial Ad Eraser:** Completely collapses Top-Ads (`.is-topad`), Pro seller listings (`.aditem-pro`), and sponsored banners without leaving residual borders or empty white gaps.
3. **🔄 Infinite Scroll with Pagination Buffering:** Pages 2, 3, 4... are fetched in the background as you scroll. If an entire page is filtered out, the engine automatically fetches subsequent pages until valid listings are found.
4. **🛡️ Duplicate & Loop Protection:** Built-in `Set`-based ad tracking prevents infinite pagination loops on short search result sets.
5. **💾 Persistent State:** Filter configuration is saved locally via `GM_setValue` / `GM_getValue`.

---

## 📥 Installation

### Prerequisites
Install a UserScript manager in your browser:
- [Tampermonkey](https://www.tampermonkey.net/) (Recommended for Chrome, Firefox, Edge, Safari, Brave)
- [Violentmonkey](https://violentmonkey.github.io/)

### 1-Click Install
Click the link below to install or update the script:

👉 [**Install Kleinanzeigen Plus UserScript**](https://github.com/USERNAME/kleinanzeigen-plus/releases/latest/download/kleinanzeigen-plus.user.js)

*(Tampermonkey will open an installation tab. Click **Install**).*

---

## 🎯 How to Use

1. Navigate to any search or category on [Kleinanzeigen.de](https://www.kleinanzeigen.de).
2. The **Kleinanzeigen Plus** control bar will appear above the search results:
   - **Hide Pro/Top Ads**: Toggle to hide commercial listings.
   - **Add Negative Keyword**: Type a word and press `Enter` or click `Add`.
   - **Remove Keyword**: Click `×` on any active chip.
3. Scroll down freely — listings will load infinitely and clean of unwanted results!

---

## 🛠 Development

Built with [Vite](https://vitejs.dev/), [TypeScript](https://www.typescriptlang.org/), and [`vite-plugin-monkey`](https://github.com/lisonge/vite-plugin-monkey).

```bash
# 1. Clone repository
git clone https://github.com/USERNAME/kleinanzeigen-plus.git
cd kleinanzeigen-plus

# 2. Install dependencies
pnpm install

# 3. Start live development server
pnpm run dev

# 4. Build for production (outputs to dist/kleinanzeigen-plus.user.js)
pnpm run build
```

---

## 🚀 Release Workflow

This repository uses automated **GitHub Actions CI/CD** to build and publish releases:

1. Update version in `package.json` and `vite.config.ts`.
2. Commit and tag:
   ```bash
   git commit -am "chore: release v1.0.1"
   git tag v1.0.1
   git push origin main --tags
   ```
3. GitHub Actions builds the project and attaches `kleinanzeigen-plus.user.js` directly to the GitHub Release.

---

## 📜 Publishing to GreasyFork / OpenUserJS

To publish this script to GreasyFork or OpenUserJS:
1. Create an account on [GreasyFork.org](https://greasyfork.org/).
2. Click **Submit a script** $\rightarrow$ choose **Sync script with a repository**.
3. Point to this GitHub repository: `https://github.com/USERNAME/kleinanzeigen-plus`.
4. Set the script path to `dist/kleinanzeigen-plus.user.js`.
5. Every time you push a new release tag on GitHub, GreasyFork will update automatically!

---

## 📄 License

Distributed under the MIT License. See [LICENSE](LICENSE) for details.
