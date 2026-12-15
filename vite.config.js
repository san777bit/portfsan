import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './', // works both at a domain root and in /portfsan/
  plugins: [react()],
  build: { chunkSizeWarningLimit: 650 }, // three.js chunk is lazy-loaded
})
