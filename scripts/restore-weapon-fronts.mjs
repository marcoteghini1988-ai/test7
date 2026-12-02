import {restoreCoreTargetingFronts} from './restore-core-targeting-fronts.mjs';
import {restoreAbyssTwinFronts} from './restore-abyss-twin-fronts.mjs';
import {restoreFanFragmentFronts} from './restore-fan-fragment-fronts.mjs';
import {restoreJudgmentFireFronts} from './restore-judgment-fire-fronts.mjs';
import {restoreFireOverloadFronts} from './restore-fire-overload-fronts.mjs';
import {readFile,access} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const localManifest=path.join(root,'asset-sources/weapon-fronts/lotto-giudizio-fuoco-2026-11-27/manifest.json');
// La copia StackBlitz salvata usa gli stessi PNG pubblicati da GitHub.
// Se non ospita l'archivio binario, non richiederne la clonazione per avviare Vite.
let remoteAssets=process.env.VITE_ASSET_ROOT||'';
try{remoteAssets||=(await readFile(path.join(root,'.env.local'),'utf8')).match(/^VITE_ASSET_ROOT\s*=\s*["']?([^\s"']+)/m)?.[1]||'';}catch(e){if(e.code!=='ENOENT')throw e;}
try{await access(localManifest);}catch(e){
 if(e.code==='ENOENT'&&/^https:\/\/raw\.githubusercontent\.com\/marcoteghini1988-ai\/test7\/(?:main|[a-f0-9]{40})\/public\/assets\/?$/.test(remoteAssets)){
  console.log('StackBlitz: PNG HD serviti dal repository Test7; archivio binario locale non necessario.');
  process.exit(0);
 }
 throw e;
}
await restoreCoreTargetingFronts({root,remoteAssets});
await restoreAbyssTwinFronts({root,remoteAssets});
await restoreFanFragmentFronts({root,remoteAssets});

await restoreJudgmentFireFronts({root});
await restoreFireOverloadFronts({root});
