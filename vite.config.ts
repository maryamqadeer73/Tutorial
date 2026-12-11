import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Default to '/' for Vercel SPA & nested /admin/* routes.
  // GitHub Pages workflow can override with VITE_BASE_PATH='./' if needed.
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 1500,
  },
})
