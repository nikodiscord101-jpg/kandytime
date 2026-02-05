import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true
  },
  build: {
    outDir: 'dist'
  },
  resolve: {
    alias: {
      // Polyfill for buffer to avoid browser compatibility warnings
      buffer: 'buffer/'
    }
  },
  define: {
    // Polyfill for process.env in browser
    'process.env': {},
    global: 'globalThis'
  },
  optimizeDeps: {
    esbuildOptions: {
      define: {
        global: 'globalThis'
      }
    }
  }
})
