import react from '@vitejs/plugin-react';import {defineConfig} from 'vite';
export default defineConfig(({command})=>({plugins:[react()],publicDir:command==='serve'?'public':false,build:{outDir:'fleet3d-review-dist',rollupOptions:{input:'fleet3d-review.html'}}}));
