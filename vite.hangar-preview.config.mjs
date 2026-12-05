import {defineConfig} from 'vite';import react from '@vitejs/plugin-react';
export default defineConfig({base:'./',plugins:[react()],publicDir:false,build:{outDir:'hangar-preview-dist',emptyOutDir:true,rollupOptions:{input:'hangar-preview.html'}}});
