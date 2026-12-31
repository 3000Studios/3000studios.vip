import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { rmSync } from 'node:fs';
import { ROUTE_CONTENT } from '../../functions/lib/route-content.generated';

const pagesAssetLimitPlugin = {
  name: 'pages-asset-limit',
  closeBundle() {
    // Keep the lossless studio master in source control, but do not copy it to
    // Pages: it exceeds Pages' per-file asset limit. The public player uses
    // the MP3 release rendition instead.
    rmSync(new URL('./dist/media/BIG_OLD_HANDS_Tore_up_the_hole_Krust.wav', import.meta.url), {
      force: true,
    });
  },
};

const adsenseHtmlGuardPlugin = {
  name: 'adsense-html-guard',
  enforce: 'post' as const,
  transformIndexHtml: {
    order: 'post' as const,
    handler(html: string) {
      // Vite leaves %VITE_ADSENSE_CLIENT_ID% when the env var is unset. Do not
      // ship that literal (or an empty publisher meta) — omit the tag instead.
      return html
        .replace(
          /\s*<meta\s+name="google-adsense-account"\s+content="%VITE_ADSENSE_CLIENT_ID%"\s*\/?>/i,
          '',
        )
        .replace(/\s*<meta\s+name="google-adsense-account"\s+content=""\s*\/?>/i, '');
    },
  },
};

const homeShellPlugin = {
  name: 'home-first-paint-shell',
  transformIndexHtml: {
    order: 'pre' as const,
    handler(html: string) {
      let out = html.replace('<!--HOME_SHELL_CSS-->', '').replace('<!--HOME_SHELL-->', '');
      // Prerender the homepage's real body content (incl. the Privacy Policy
      // / Terms footer nav) into #root, exactly as the Pages middleware does
      // per-route when Functions run (functions/lib/route-meta.ts,
      // bodyContentFor). In the direct-upload static deployment the
      // middleware does not run, so without this the served homepage is an
      // empty #root: no Privacy/Terms links in the HTML until React boots
      // (regression flagged by Website Fleet Agent 1, cycle 20261220T200406Z).
      // React replaces #root's children on boot, so JS visitors are
      // unaffected; crawlers and no-JS readers get the substance.
      const homeContent = ROUTE_CONTENT['/'];
      if (homeContent && out.includes('<div id="root"></div>')) {
        out = out.replace('<div id="root"></div>', `<div id="root">${homeContent}</div>`);
      }
      return out;
    },
  },
};

const sameOriginStylesPlugin = {
  name: 'same-origin-styles',
  enforce: 'post' as const,
  transformIndexHtml: {
    order: 'post' as const,
    handler(html: string) {
      // Vite adds crossorigin to generated stylesheet links. The production
      // stylesheet is same-origin, so remove the unnecessary CORS request mode;
      // it has caused Chrome to abort the CSS request before applying the sheet.
      return html.replace(
        /<link rel="stylesheet" crossorigin href="(\/assets\/[^"]+\.css)">/g,
        '<link rel="stylesheet" href="$1">',
      );
    },
  },
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    homeShellPlugin,
    pagesAssetLimitPlugin,
    sameOriginStylesPlugin,
    adsenseHtmlGuardPlugin,
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-router-dom')) {
            return 'react';
          }
          // Keep framer-motion in the lazy route chunks that actually import it.
          // A dedicated manual chunk was being preloaded on Home even when unused.
          if (id.includes('node_modules/three') || id.includes('node_modules/@react-three')) {
            return 'three';
          }
          if (id.includes('node_modules/dashjs') || id.includes('node_modules/hls.js')) {
            return 'video-players';
          }
          if (id.includes('node_modules/howler')) {
            return 'audio';
          }
          return undefined;
        },
      },
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8787',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
});
