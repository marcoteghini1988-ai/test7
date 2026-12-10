import {readFile,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const registry=JSON.parse(await readFile(path.join(root,'src/fleetNext/approvedWeaponIntegration.json'),'utf8'));
let remoteAssets=process.env.VITE_ASSET_ROOT||'';
try{remoteAssets||=(await readFile(path.join(root,'.env.local'),'utf8')).match(/^VITE_ASSET_ROOT\s*=\s*["']?([^\s"']+)/m)?.[1]||'';}catch(e){if(e.code!=='ENOENT')throw e;}
if(!registry.cards.length || registry.cards.some(c=>!c.robotAttack?.frontSha256||!c.robotAttack?.baseSha256))
 throw Error('Missing active Robot Attack catalog artwork; legacy PNG restoration is no longer an automatic build step.');
const remote=/^https:\/\/raw\.githubusercontent\.com\/marcoteghini1988-ai\/test7\/(?:main|[a-f0-9]{40})\/public\/assets\/?$/.test(remoteAssets);
if(remote){
 console.log('StackBlitz: Robot Attack HD served from the official repository.');
}else{
 for(const card of registry.cards){
  if(!/^[a-z0-9-]+$/.test(card.id)) throw Error('Invalid Robot Attack ID '+card.id);
  for(const suffix of ['.webp','-text-base.webp']){
   const file=path.join(root,'public/assets/fleet-weapon-fronts/robot-attack',card.id+suffix);
   if(!(await stat(file)).isFile()) throw Error('Missing active artwork: '+card.id+suffix);
  }
 }
 console.log('Robot Attack: '+registry.cards.length+' active fronts and bases verified; no legacy PNGs recreated.');
}

// Counter HD is stored in verified parts only when a single original exceeds the upload limit.
const {restoreCounterHd}=await import('./restore-counter-hd.mjs');
await restoreCounterHd(root);
