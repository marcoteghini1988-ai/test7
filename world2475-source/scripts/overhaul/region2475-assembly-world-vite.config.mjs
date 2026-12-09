import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {resolve} from 'node:path';
export default defineConfig({plugins:[react()],publicDir:false,build:{outDir:'/tmp/region2475-assembly-world-dist',emptyOutDir:true,assetsDir:"static",rollupOptions:{input:resolve('scripts/overhaul/region2475-assembly-preview.html')}}});
