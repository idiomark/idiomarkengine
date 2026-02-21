import { defineConfig } from 'vite'
import { crx } from '@crxjs/vite-plugin'
import manifest from './manifest.json'

export default defineConfig({
  plugins: [
    crx({ manifest })
  ],
  build: {
    rollupOptions: {
      input: {
        popup: 'src/popup/popup.html',
        background: 'src/background/background.ts',
        'content-chatgpt': 'src/content-scripts/chatgpt.ts',
        'content-claude': 'src/content-scripts/claude.ts',
        'content-gemini': 'src/content-scripts/gemini.ts'
      }
    }
  }
})
