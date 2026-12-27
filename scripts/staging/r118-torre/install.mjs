#!/usr/bin/env node
import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {resolve,dirname,join,basename} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('R118 Torre: solo collaudo');
const root=resolve(process.argv[2]||'.');
if(!/stag|collaud/i.test(basename(root)))throw Error('R118 percorso staging richiesto');
const dir=join(root,'fulmine/torre'),here=dirname(fileURLToPath(import.meta.url));
const file=join(dir,'scene.js');let js=await readFile(file,'utf8');
if(!js.includes('const R80=')||js.includes('function ensureDetail(m,key)'))throw Error('R118 requires unmodified R80 actor runtime');
const assets=[
  {
    "name": "r118-reader-guard-poster.webp",
    "sha256": "b9796eaba53a3cc8f4ac20197cdee3e97a64334367f555404f145cf9583ae0e1",
    "bytes": 26664
  },
  {
    "name": "r118-reader-guard.webp",
    "sha256": "bc2409c2d54f81b1ad3e744102f318cfc6c09a4257c7aa1a89c276dcaecb10c3",
    "bytes": 235274
  },
  {
    "name": "r118-reader-route-poster.webp",
    "sha256": "6116157bff02aa36cf70a8b107fcf1c767749c580ade1c99e03a5da4c00988c1",
    "bytes": 26058
  },
  {
    "name": "r118-reader-route.webp",
    "sha256": "6b02cb14879a3c98105ebd874a8f2445ef89ca8764b94cb008f2390311894d76",
    "bytes": 470182
  },
  {
    "name": "r118-reader-activity-poster.webp",
    "sha256": "1360d2d6175be5a2f1c8f6d9a5b6b7bc82f5fb8c03685f35b70b6b79a3bf5f6b",
    "bytes": 23784
  },
  {
    "name": "r118-reader-activity.webp",
    "sha256": "cdd869e399d4739bb7a136e11239553efc4b2a3530ca77a622e424ec038fa7c4",
    "bytes": 653466
  },
  {
    "name": "r118-tech-guard-poster.webp",
    "sha256": "c55a4a55f97b201d1c4b09e51a5b0b4847ed29cb5f41ffb96279ac3f1440330f",
    "bytes": 22900
  },
  {
    "name": "r118-tech-guard.webp",
    "sha256": "a934b7825b2c8581982ce3a8131f07f19cd06160b86cd116dd837576783222bf",
    "bytes": 228190
  },
  {
    "name": "r118-tech-route-poster.webp",
    "sha256": "31936067aff93c450b8cd4ae18ec61652bb71453b3afda2c11efc7a1af066d8c",
    "bytes": 21790
  },
  {
    "name": "r118-tech-route.webp",
    "sha256": "7462f5166b143335b226ebd03fd0eb0277ff13108e1686a460aa09087689cf58",
    "bytes": 488594
  },
  {
    "name": "r118-tech-activity-poster.webp",
    "sha256": "99930065cf6f3d59ce7ff4e39d4db4c824a69de04b0cc9ddce180a1a1da24a74",
    "bytes": 18450
  },
  {
    "name": "r118-tech-activity.webp",
    "sha256": "46afad158d284867768a6b9e30222f26b8cc1db6c87caa1a04240963c7fe0c7e",
    "bytes": 669408
  },
  {
    "name": "r118-window-guard-poster.webp",
    "sha256": "11ad29a52233df96ea141851c76d4df7b068d78f0eb9face9aeb247959881248",
    "bytes": 22062
  },
  {
    "name": "r118-window-guard.webp",
    "sha256": "a0a5aef4fb19a9f8ad83e49bca11b60b89b780d3bdf806bf7a67d9aca0c40b2f",
    "bytes": 205338
  },
  {
    "name": "r118-window-route-poster.webp",
    "sha256": "f2a2f199834f659d455e0618ef01158929dd94733527b8bdbf70d56ccb83e369",
    "bytes": 21760
  },
  {
    "name": "r118-window-route.webp",
    "sha256": "c3d54414ac56c3ef37d35220bf296f96e813d0a4284c5e7dba088eb3d6647729",
    "bytes": 426246
  },
  {
    "name": "r118-window-activity-poster.webp",
    "sha256": "3236d97d81b9312868bff4d5cbc485a62af8404b6d29a311b24b4cc31cc88ce7",
    "bytes": 17846
  },
  {
    "name": "r118-window-activity.webp",
    "sha256": "8a2e7eb1b920965a76f6964f7852c1011ce4f0d340adea0d68138789b3fa9bd6",
    "bytes": 438174
  },
  {
    "name": "r118-roof-activity-poster.webp",
    "sha256": "7206ac70bbae60425ae2f60c8261eb8b21c4be141c9ce168e4c088fceb3e4071",
    "bytes": 18296
  },
  {
    "name": "r118-roof-activity.webp",
    "sha256": "42fedc9fdd86c54573e0ff407aa7be975de6fe341aba86c1b158474eb9b82233",
    "bytes": 515076
  }
];
const edits=[
  [
    "const pose='r80-'+role+'-'+(i===3?'activity':'guard')+'-poster'",
    "const pose='r118-'+role+'-'+(i===3?'activity':'guard')+'-poster'"
  ],
  [
    "actorCanvas.width=reflectCanvas.width=192;actorCanvas.height=reflectCanvas.height=240;",
    "actorCanvas.width=reflectCanvas.width=384;actorCanvas.height=reflectCanvas.height=480; // R118 native 2x raster, exact same CSS footprint"
  ],
  [
    "actor.append(reflectCanvas,fallback,actorCanvas);",
    "fallback.addEventListener('error',()=>{if(fallback.src.includes('/r118-'))fallback.src=fallback.src.replace('/r118-','/r80-');});\n  actor.append(reflectCanvas,fallback,actorCanvas);"
  ],
  [
    " function ensureAtlas(i,mode){",
    " // R118: original skeletal animation remains the authoritative base. The\n // registered 2x upper-body patch adds the same model's portrait texture only\n // where its original head faces the camera; rear/profile frames are refined\n // from their own raster and never use a pasted front face. Narrow tiles\n // avoid duplicating the full-body sheets in mobile memory.\n function ensureDetail(m,key){\n   const im=new Image();im.decoding='async';\n   return new Promise(resolve=>{\n     let settled=false;const finish=v=>{if(settled)return;settled=true;clearTimeout(timer);im.onload=im.onerror=null;resolve(v)};\n     const timer=setTimeout(()=>finish(null),5500);\n     im.onload=async()=>{try{if(im.decode)await im.decode();finish(im.naturalWidth===m.cols*224&&im.naturalHeight===m.rows*180?im:null);}catch{finish(null)}};\n     im.onerror=()=>finish(null);\n     im.src=src('r118-'+key);\n   });\n }\n function ensureAtlas(i,mode){"
  ],
  [
    "value={im,done:false,promise:null};cache.set(key,value);",
    "value={im,done:false,promise:null};cache.set(key,value);\n   const detailPromise=ensureDetail(m,key);"
  ],
  [
    "im.onload=async()=>{try{if(im.decode)await im.decode();value.done=true;resolve(im);}catch(e){cache.delete(key);reject(e);}};",
    "im.onload=async()=>{try{if(im.decode)await im.decode();im.__r118Detail=await detailPromise;value.done=true;resolve(im);}catch(e){cache.delete(key);reject(e);}};"
  ],
  [
    "const p=src('r80-'+atlasKey(i,mode)+'-poster');",
    "const p=src('r118-'+atlasKey(i,mode)+'-poster');"
  ],
  [
    "g.clearRect(0,0,m.w,m.h);g.drawImage(im,sx,sy,m.w,m.h,0,0,m.w,m.h);\n   const rg=ref.getContext('2d',{alpha:true});rg.clearRect(0,0,m.w,m.h);rg.drawImage(cvs,0,0);",
    "g.clearRect(0,0,cvs.width,cvs.height);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';\n   g.drawImage(im,sx,sy,m.w,m.h,0,0,cvs.width,cvs.height);\n   const detail=im.__r118Detail;\n   if(detail){\n     // The patch occupies exactly x36..148, y16..106 of the old logical\n     // frame. Replace this region (no cumulative alpha or doubled outline).\n     g.clearRect(72,32,224,180);\n     g.drawImage(detail,(k%m.cols)*224,Math.floor(k/m.cols)*180,224,180,72,32,224,180);\n   }\n   actor.dataset.r118Detail=detail?'registered-2x':'base-fallback';\n   const rg=ref.getContext('2d',{alpha:true});rg.clearRect(0,0,ref.width,ref.height);rg.drawImage(cvs,0,0);"
  ]
];
for(const [a,b] of edits){if(js.split(a).length!==2)throw Error('R118 unique anchor '+a.slice(0,80));js=js.replace(a,b);}
for(const x of assets){const b=await readFile(join(here,'assets',x.name));if(b.length!==x.bytes||createHash('sha256').update(b).digest('hex')!==x.sha256)throw Error('R118 asset checksum '+x.name);}
for(const x of assets)await copyFile(join(here,'assets',x.name),join(dir,x.name));
await writeFile(file,js);
console.log('R118: 820 native poses retained, registered upper-body texture at 2x and 2x posters; original motion/scale/rewards unchanged.');
