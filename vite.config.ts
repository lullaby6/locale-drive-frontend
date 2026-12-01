import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react-swc'
import tsconfigPaths from "vite-tsconfig-paths"
import tailwindcss from '@tailwindcss/vite'
import offlineIcons from './iconsPlugin'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  // The app always calls the API with relative URLs (/api, /storage), so the built
  // version works from any device on the LAN. In dev, Vite forwards them to the Express server.
  const apiTarget = env.VITE_API_URL || 'http://localhost:24680';

  return {
    plugins: [react(), tsconfigPaths(), tailwindcss(), offlineIcons(fileURLToPath(new URL('./src', import.meta.url)))],
    // Explicit alias: vite-tsconfig-paths can miss "@/..." on Windows when the drive letter case differs (d: vs D:).
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: {
      port: parseInt(env.PORT || '3000'),
      // "?connect" opens the QR code dialog on start (see App.tsx).
      open: '/?connect',
      proxy: {
        // xfwd sends X-Forwarded-For, so the server can tell the computer running it from other
        // devices (host-only tools) even though every request reaches it through this proxy.
        '/api': { target: apiTarget, changeOrigin: true, xfwd: true },
        '/storage': { target: apiTarget, changeOrigin: true, xfwd: true },
      },
    },
    // Builds to dist/. The locale-drive server repo includes this repo as a submodule and runs
    // `npm run build -- --outDir ../src/public` to place the build where Express serves it.
    build: {
      outDir: 'dist',
      emptyOutDir: true,
    },
  };
});
