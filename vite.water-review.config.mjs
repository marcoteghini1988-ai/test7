import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
 plugins:[react()],
 publicDir:false,
 build:{outDir:'dist-water-review',rollupOptions:{input:{water:'water-review.html'}}}
});
