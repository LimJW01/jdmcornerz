import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// A folder of this project, as a full path.
const projectFolder = (folder) => fileURLToPath(new URL(folder, import.meta.url))

// The website lives in frontend/ and talks to the server through backend/ (see README.md).
// The settings (.env.local) stay at the top of the project, and the built site goes to dist/,
// so hosting settings are the same as before: build with "npm run build", publish "dist".
// https://vite.dev/config/
export default defineConfig({
  root: projectFolder('./frontend'),
  envDir: projectFolder('.'),
  cacheDir: projectFolder('./node_modules/.vite'),
  plugins: [vue(), vueDevTools()],
  resolve: {
    alias: {
      '@': projectFolder('./frontend/src'),
      '@backend': projectFolder('./backend'),
    },
  },
  server: {
    // backend/ is outside frontend/, so the local site is allowed to read the whole project.
    fs: { allow: [projectFolder('.')] },
  },
  build: {
    outDir: projectFolder('./dist'),
    emptyOutDir: true,
    rollupOptions: {
      output: {
        // The database library gets its own clearly named file in the built site.
        manualChunks: (id) => (id.includes('node_modules/@supabase/') ? 'supabase' : undefined),
      },
    },
  },
})
