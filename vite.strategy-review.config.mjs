import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

// Collaudo locale: compila la vera plancia senza copiare il catalogo HD.
export default defineConfig({plugins:[react()],publicDir:false,
 build:{outDir:'strategy-review-dist',rollupOptions:{input:'strategy-review.html'}}});
