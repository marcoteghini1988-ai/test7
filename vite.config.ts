import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  base: process.env.VITE_PUBLIC_BASE || "/",
  plugins: [react()],
  build: { copyPublicDir: mode !== 'release' },
  server: {
    allowedHosts: ['terminal.local'],
  },
}))
