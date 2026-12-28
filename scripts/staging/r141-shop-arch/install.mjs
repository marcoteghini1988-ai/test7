// R141 only ten elemental shop architecture. Replays narrow renderer anchors, never gate/purchase logic.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(process.argv[2]||'dist-stage');
if(process.env.ECLISSI_STAGE_ONLY!=='1'||!['dist-stage','dist-staging'].includes(path.basename(root)))throw Error('R141 architecture stage-only');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const manifest=JSON.parse(fs.readFileSync(path.join(here,'art-manifest.json'),'utf8'));
const changes=JSON.parse(fs.readFileSync(path.join(here,'renderer-anchors.json'),'utf8'));
for(const [file,pairs] of Object.entries(changes)){
 const p=path.join(root,file);let s=fs.readFileSync(p,'utf8');
 for(const [a,b] of pairs){if(s.split(a).length===2)s=s.replace(a,b);else if(s.split(b).length!==2)throw Error('R141 exact renderer anchor mismatch '+file+' '+a.slice(0,100));}
 fs.writeFileSync(p,s);
}
const dest=path.join(root,'campagna/shop-livelli-r141');fs.mkdirSync(dest,{recursive:true});
for(const [name,sha] of Object.entries(manifest.assets)){const buf=fs.readFileSync(path.join(here,'assets',name));if(hash(buf)!==sha)throw Error('R141 asset hash mismatch '+name);fs.writeFileSync(path.join(dest,name),buf);}
const p=path.join(root,'asset-map.json'),map=JSON.parse(fs.readFileSync(p,'utf8'));for(const name of Object.keys(manifest.assets)){const key='campagna/shop-livelli-r141/'+name;map.paths[key]='image/webp';if(map.shared)delete map.shared[key];}fs.writeFileSync(p,JSON.stringify(map));console.log('R141 stage-only ten cumulative painted shops architecture',Object.keys(manifest.assets).length,'assets');
