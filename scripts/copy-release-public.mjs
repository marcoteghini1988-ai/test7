import {RELEASE_MACHINE_FILES} from '../src/overhaul/officialMachineModels.js';
import {cp, mkdir, readFile, readdir, writeFile} from 'node:fs/promises';
import {resolve, join} from 'node:path';
import {pathToFileURL} from 'node:url';

// Only the current fixed Home and its explicit dependencies are released.
// The complete walkable V8 remains in GitHub and in ordinary development builds.
export const HELIOS_FILES = Object.freeze([
  'helios-home.html','helios-home.bundle.js','helios-map-original.png',
  'helios-map.js','helios-scroll.js','helios-surfaces.webp',
  'helios-valley.webp','helios-wind-mask.png','helios-console.webp','biblioteca-helios.webp','mappe-helios.svg','assetto-helios.svg','volumi','fonts'
]);
export const HOME_MODEL_FILES = Object.freeze([
  'cripta-approvata/ambulacro.glb',
  'cripta-approvata/dieci.glb',
  'city-2475/materials/limestone.jpg',
  'cripta-approvata/esterno.glb',
  'cripta-approvata/fregi-madri.glb',
  'cripta-approvata/hangar.glb',
  'cripta-approvata/shop.glb',
  'cripta-approvata/arena.glb',
]);
const relativeHelios = 'world2475/scripts/overhaul';
export async function copyReleasePublic(source, output) {
  const light=process.env.ECLISSI_WEB_LIGHT==='1';
  const remote=process.env.VITE_ASSET_ROOT||'';
  if(light&&!/^https:\/\/raw\.githubusercontent\.com\/marcoteghini1988-ai\/test7\/[a-f0-9]{40}\/public\/assets\/?$/.test(remote))throw Error('Robot Attack asset root must identify an immutable official revision');
  const src = resolve(source), dest = resolve(output);
  if (src === dest || dest.startsWith(src + '/')) throw new Error('Unsafe output path');
  await mkdir(dest, {recursive:true});
  const existing = await readdir(dest);
  if(existing.includes('world2475')) throw new Error('Release output already contains old world; build into a clean output.');
  const streamed=new Set(['biblioteca-v12/faces','fleet-weapon-fronts/robot-attack','mother-cards','mother-machines','support-machines','fusion-pair-cards','guardian-combo','launch-characters'].map(p=>join(src,'assets',p)));
  const counterDir=join(src,'assets/counter-cards');
  const restored=light?new Set(JSON.parse(await readFile(new URL('../asset-sources/counter-hd/manifest.json',import.meta.url),'utf8')).files.map(e=>resolve(src,e.path.slice('public/'.length)))):new Set();
  function include(path){
   if(!light)return true;
   if(streamed.has(path))return false;
   if(path.startsWith(counterDir+'/') && /\.(webp|svg|png|jpg)$/.test(path))return restored.has(path);
   return true;
  }
  for(const e of await readdir(src,{withFileTypes:true})) {
    if(e.name === 'world2475') continue;
    await cp(join(src,e.name),join(dest,e.name),{recursive:true,filter:include});
  }
  const out = join(dest,relativeHelios);
  await mkdir(out,{recursive:true});
  for(const file of HELIOS_FILES) await cp(join(src,relativeHelios,file),join(out,file),{recursive:true,filter:path=>!light||!path.split('/').pop().startsWith('sez-')});
  for(const file of [...RELEASE_MACHINE_FILES,...HOME_MODEL_FILES]){const target=join(dest,'world2475/assets',file);await mkdir(resolve(target,'..'),{recursive:true});await cp(join(src,'world2475/assets',file),target);}
  const htmlPath=join(out,'helios-home.html'), bundlePath=join(out,'helios-home.bundle.js');
  const html=await readFile(htmlPath,'utf8'), bundle=await readFile(bundlePath,'utf8');
  if (!html.includes('<a id="back">← Gioco</a>') || !bundle.includes('./region2475-assembly-preview.html')) throw new Error('Helios return link changed; update release navigation explicitly.');
  await writeFile(htmlPath,html.replace('V8 ↗','← Gioco').replace("const sectionRoot='./volumi/';",light ? "const sectionRoot='"+remote.replace(/assets\/?$/,'world2475/scripts/overhaul/volumi/')+"';" : "const sectionRoot='./volumi/';"));
  await writeFile(bundlePath,bundle.replaceAll('./region2475-assembly-preview.html','../../../index.html').replaceAll('torna alla V8','torna al gioco'));
  const actual=(await readdir(out)).sort();
  if (actual.length!==HELIOS_FILES.length || actual.some((p,i)=>p!==[...HELIOS_FILES].sort()[i])) throw new Error('Unexpected release world assets');
  console.log('Release: fixed Helios Home, map and explicit battle-model dependencies retained; walkable V8 excluded.');
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await copyReleasePublic('public','dist-release');
}
