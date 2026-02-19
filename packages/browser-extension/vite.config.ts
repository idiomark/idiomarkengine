import { defineConfig } from 'vite'
import { resolve } from 'path'

export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        popup: resolve(__dirname, 'src/popup.html'),
        background: resolve(__dirname, 'src/background.ts'),
        injected: resolve(__dirname, 'src/injected.ts'),
        'content-scripts/chatgpt': resolve(__dirname, 'src/content-scripts/chatgpt.ts'),
        'content-scripts/claude': resolve(__dirname, 'src/content-scripts/claude.ts'),
        'content-scripts/perplexity': resolve(__dirname, 'src/content-scripts/perplexity.ts'),
        'content-scripts/pcp-web': resolve(__dirname, 'src/content-scripts/pcp-web.ts'),
      },
      output: {
        entryFileNames: (chunkInfo) => {
          // Map entry names to their output paths
          const nameMap: Record<string, string> = {
            'popup': 'popup.js',
            'background': 'background.js',
            'injected': 'injected.js',
            'content-scripts/chatgpt': 'content-scripts/chatgpt.js',
            'content-scripts/claude': 'content-scripts/claude.js',
            'content-scripts/perplexity': 'content-scripts/perplexity.js',
            'content-scripts/pcp-web': 'content-scripts/pcp-web.js',
          }
          return nameMap[chunkInfo.name] || '[name].js'
        },
        chunkFileNames: '[name].js',
        assetFileNames: (assetInfo) => {
          // Handle HTML files - output to root
          if (assetInfo.name?.endsWith('.html')) {
            const name = assetInfo.name.replace(/^src\//, '')
            return name
          }
          // CSS files
          if (assetInfo.name?.endsWith('.css')) {
            return 'assets/[name].[ext]'
          }
          return 'assets/[name].[ext]'
        }
      }
    }
  }
})
