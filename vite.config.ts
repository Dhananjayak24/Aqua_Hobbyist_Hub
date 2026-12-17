import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const BUILD_ID = process.env.BUILD_ID || `${Date.now()}`;
const BUILT_AT = new Date().toISOString();

function versionManifestPlugin(): Plugin {
  const payload = JSON.stringify({ buildId: BUILD_ID, builtAt: BUILT_AT }, null, 2);

  return {
    name: 'aqua-version-manifest',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: payload,
      });
    },
    configureServer(server) {
      server.middlewares.use('/version.json', (_req, res) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.end(payload);
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), versionManifestPlugin()],
  define: {
    __APP_BUILD_ID__: JSON.stringify(BUILD_ID),
  },
  server: {
    port: 5173,
    host: true,
  },
});
