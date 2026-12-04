import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';
// The official public assets are served during the collaudo; the isolated
// preview build does not copy the complete asset catalogue a second time.
export default defineConfig(({command})=>({plugins:[react()],publicDir:command==='serve'?'public':false,
 build:{outDir:'counter-review-dist',rollupOptions:{input:'counter-review.html'}}}));
