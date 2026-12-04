import react from '@vitejs/plugin-react';import {defineConfig} from 'vite';import path from 'node:path';
export default defineConfig(({command})=>({plugins:[react()],publicDir:command==='serve'?'public':false,server:{fs:{allow:[path.resolve('..')]},allowedHosts:['terminal.local']},build:{outDir:'overhaul-review-dist'}}));
