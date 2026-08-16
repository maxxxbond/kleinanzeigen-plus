# Contributing to Kleinanzeigen Plus

Thank you for your interest in contributing! This project is an open-source, client-side UserScript designed to improve search efficiency on Kleinanzeigen.de.

## 🛠️ Development Setup

1. **Prerequisites**:
   - [Node.js](https://nodejs.org/) (v20 or higher)
   - [pnpm](https://pnpm.io/) (`corepack enable` or `npm i -g pnpm`)

2. **Clone and Install**:
   ```bash
   git clone https://github.com/YOUR_USERNAME/kleinanzeigen-plus.git
   cd kleinanzeigen-plus
   pnpm install
   ```

3. **Live Development**:
   ```bash
   pnpm run dev
   ```
   - Vite and `vite-plugin-monkey` will start a local dev server and provide a link to install the live-reloading userscript in Tampermonkey.

4. **Production Build**:
   ```bash
   pnpm run build
   ```
   - Produces the compiled single-file UserScript at `dist/kleinanzeigen-plus.user.js`.

---

## 📐 Architecture Overview

- **`src/config.ts`**: Centralized selector map and operational constants.
- **`src/storage.ts`**: Type-safe storage wrapper over `GM_getValue`/`GM_setValue`.
- **`src/filter.ts`**: Pure evaluation pipeline for ad nodes (Commercial blocking & negative keyword matching).
- **`src/fetcher.ts`**: Resilient pagination fetcher with `GM_xmlhttpRequest` fallback and algorithmic URL generator.
- **`src/buffer.ts`**: Infinite scroll orchestrator with `Set`-based ad deduplication and lazy-load asset restoration.
- **`src/ui.ts` & `src/style.css`**: Lightweight vanilla DOM UI injected above search results.

---

## 🤝 Pull Request Guidelines

- Ensure TypeScript compiles with zero errors (`pnpm run build`).
- Keep modules single-responsibility and avoid heavy third-party runtime dependencies to maintain a lightweight UserScript footprint.
- Adhere to conventional commits (e.g. `feat: ...`, `fix: ...`, `docs: ...`, `refactor: ...`).
