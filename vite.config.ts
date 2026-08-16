import { defineConfig } from 'vite';
import monkey from 'vite-plugin-monkey';

export default defineConfig({
  plugins: [
    monkey({
      entry: 'src/main.ts',
      userscript: {
        name: 'Kleinanzeigen Plus',
        namespace: 'https://github.com/maxxxbond/kleinanzeigen-plus',
        match: ['*://*.kleinanzeigen.de/*'],
        grant: ['GM_setValue', 'GM_getValue', 'GM_addStyle', 'GM_xmlhttpRequest'],
        version: '1.1.0',
        description: 'Supercharge Kleinanzeigen with real-time keyword filtering, commercial ad-blocking, and seamless infinite scrolling.',
        author: 'OpenSource',
      },
      build: {
        fileName: 'kleinanzeigen-plus.user.js',
        externalGlobals: {},
      },
    }),
  ],
});
