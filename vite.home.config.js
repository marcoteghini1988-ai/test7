import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

// Isolated visual review of the home hub while the current home remains live.
export default defineConfig({
  plugins:[react()],
  base:'./',
  build:{outDir:'dist-home',emptyOutDir:true,rollupOptions:{input:'home3d.html'}},
});
