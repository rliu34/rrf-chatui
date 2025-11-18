import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vitejs.dev/config/
export default defineConfig({
  base: '/rrf-chatui/',
  server: {
    host: true
  },
  plugins: [vue()],
  define: {
    // This ensures environment variables are properly exposed to client-side code
    'process.env': {}
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  // Add build configuration for better GitHub Pages compatibility
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    // Improve sourcemaps for debugging
    sourcemap: true,
    // Ensure paths are properly handled
    rollupOptions: {
      output: {
        manualChunks: undefined
      }
    }
  }
})
