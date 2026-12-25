import {build} from 'vite';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
assert.equal(process.env.ECLISSI_STAGE_ONLY,'1','solo collaudo');
const outDir=resolve(process.argv[2]||'dist-staging','collaudo/officine');
await build({configFile:false,publicDir:false,build:{outDir,emptyOutDir:false,target:'es2022',
 lib:{entry:resolve('src/workshopModels55.js'),formats:['es'],fileName:()=> 'official-workshop-r55.js'},
 rollupOptions:{output:{inlineDynamicImports:true}}}});
