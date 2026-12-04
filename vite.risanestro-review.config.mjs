import react from '@vitejs/plugin-react';import {defineConfig} from 'vite';
export default defineConfig(({command})=>({plugins:[react()],publicDir:command==='serve'?'public':false,build:{outDir:'risanestro-review-dist',rollupOptions:{input:'risanestro-review.html'}}}));
