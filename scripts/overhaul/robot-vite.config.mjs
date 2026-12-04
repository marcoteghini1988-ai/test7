import {defineConfig} from 'vite';import react from '@vitejs/plugin-react';import {fileURLToPath} from 'node:url';import path from 'node:path';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
export default defineConfig({root,plugins:[react()],server:{fs:{allow:[path.dirname(root)]}},build:{outDir:'/tmp/robot-vite-built',emptyOutDir:true,copyPublicDir:false,rollupOptions:{input:path.join(root,'scripts/overhaul/robot-review.html')}}});
