import react from '@vitejs/plugin-react';import {defineConfig} from 'vite';
export default defineConfig({plugins:[react()],publicDir:false,build:{outDir:'immersive-qa-dist',emptyOutDir:true,rollupOptions:{input:'scripts/overhaul/immersive-preview.html'}}});
