import { fileURLToPath, URL } from 'node:url'
import { copyFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// GitHub Pages serves 404.html for unknown paths. Making it a copy of
// index.html lets the SPA boot (and route correctly) when a deep link such as
// /screenReaderChallenge/code-book is refreshed or opened directly.
function spaFallback404() {
  let outDir
  return {
    name: 'spa-fallback-404',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    writeBundle() {
      copyFileSync(resolve(outDir, 'index.html'), resolve(outDir, '404.html'))
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue(), spaFallback404()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  // Must match the GitHub Pages path (the repo name). The router uses it as
  // its base too, via import.meta.env.BASE_URL.
  base: '/screenReaderChallenge/',
})
