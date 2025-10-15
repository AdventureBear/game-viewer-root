import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/postcss'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  css: {
    postcss: {
      plugins: [tailwindcss],
    },
  },
  server: {
    fs: {
      // Allow serving files from the gaming directory
      allow: ['..', '/Users/suzanne2022/Documents/Personal/Gaming']
    }
  },
  // Add alias for the gaming directory
  resolve: {
    alias: {
      '@gaming': '/Users/suzanne2022/Documents/Personal/Gaming'
    }
  }
})
