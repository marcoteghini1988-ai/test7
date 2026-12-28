import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('R143 stage-only');
const [base='dist-stage',assetDir=path.join(path.dirname(fileURLToPath(import.meta.url)),'output')]=process.argv.slice(2);
if(!['dist-stage','dist-staging'].includes(path.basename(path.resolve(base))))throw Error('stage target only');
const meta=JSON.parse(fs.readFileSync(path.join(assetDir,'metrics.json'),'utf8'));
if(!meta.nativeAlphaIdentical||Object.keys(meta.files).length!==8||meta.motion.crediti.frames!==696||meta.motion.energia.frames!==682||!meta.motion.crediti.nativeAlphaVerified||!meta.motion.energia.nativeAlphaVerified)throw Error('invalid native sprite provenance');
const rel='campagna/centrali/r134-crew.mjs';let s=fs.readFileSync(path.join(base,rel),'utf8');
for(const [a,b] of [["const local=slug+'-'+id;","const local=slug+'-'+id;\n // R143 Luce-only whole-body native material frames, no transferred neutral limb textures.\n const artBase=slug==='luce'?new URL('../r143-luce/',base):base;if(slug==='luce')layer.dataset.r143Art='native-whole-pose';"],["img.src=new URL('art/'+key+'.webp',base).href;","img.src=new URL('art/'+key+'.webp',artBase).href;"]]){if(s.split(a).length!==2)throw Error('ambiguous Luce crew anchor '+a);s=s.replace(a,()=>b);}
const map=JSON.parse(fs.readFileSync(path.join(base,'asset-map.json'),'utf8')),prior=[Object.keys(map.paths).length,Object.keys(map.shared).length],writes=[[path.join(base,rel),s]];
for(const [name,sha] of Object.entries(meta.files)){if(!/^luce-(crediti|energia)-[0-3]\.webp$/.test(name))throw Error('not Luce '+name);const r='campagna/centrali/r143-luce/art/'+name;const data=fs.readFileSync(path.join(assetDir,name));if(crypto.createHash('sha256').update(data).digest('hex')!==sha||map.paths[r]||map.shared[r])throw Error('R143 asset checksum/init '+name);map.paths[r]='image/webp';writes.push([path.join(base,r),data]);}
if(Object.keys(map.paths).length!==prior[0]+8||Object.keys(map.shared).length!==prior[1])throw Error('map not cumulative');
writes.push([path.join(base,'asset-map.json'),JSON.stringify(map,null,2)+'\n']);
for(const [f,v] of writes){fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,v)}
console.log('R143 Luce-only files',writes.length,'original map',prior);
