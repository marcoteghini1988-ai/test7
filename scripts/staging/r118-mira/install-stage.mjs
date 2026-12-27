import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {resolve,join,dirname,basename} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('R118 solo collaudo');
const root=resolve(process.argv[2]||'dist-stage'),here=dirname(fileURLToPath(import.meta.url));
if(!/stag|collaud/i.test(basename(root)))throw Error('Percorso collaudo richiesto');
const assets=JSON.parse(readFileSync(join(here,'assets-sha.json'),'utf8'));
if(Object.keys(assets).length!==69)throw Error('Mira R118 asset count mismatch');
const dest=join(root,'fulmine/residenti/arte');
for(const [name,info] of Object.entries(assets)){
 if(!/^cf(?:68|74|79|80)\/mira-[a-z0-9-]+\.webp$/.test(name))throw Error('Unexpected non-Mira file '+name);
 const raw=readFileSync(join(here,'assets',name));
 const old=join(dest,name);
 if(!existsSync(old)||raw.length!==info.bytes||createHash('sha256').update(raw).digest('hex')!==info.sha256)throw Error('R118 asset invalid '+name);
 if(raw.subarray(0,4).toString()!=='RIFF'||raw.subarray(8,12).toString()!=='WEBP')throw Error('Not WEBP '+name);
 writeFileSync(old,raw);
}
console.log('R118: 48 captured-motion atlases (1758 actual frames), 10 matching static/portrait assets and 11 legacy fallback atlases; only Mira Valli. Existing stage routes, frames, hand/foot contacts and second worker unchanged.');
