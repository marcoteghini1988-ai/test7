import base from '../../vite.overhaul-review.config.mjs';
import {defineConfig} from 'vite';
export default defineConfig(ctx=>{
 const cfg=typeof base==='function'?base(ctx):base;
 return {...cfg,server:{...cfg.server,hmr:false,watch:{ignored:['**/*']}}};
});
