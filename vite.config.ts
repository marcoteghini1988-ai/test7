import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  build: { copyPublicDir: mode !== 'release' },
  server: {
    allowedHosts: ['terminal.local'],
  },
}))
