import {RELEASE_MACHINE_FILES} from '../src/overhaul/officialMachineModels.js';
import {cp, mkdir, readFile, readdir, writeFile} from 'node:fs/promises';
import {resolve, join} from 'node:path';
import {pathToFileURL} from 'node:url';

// Only the current fixed Home and its explicit dependencies are released.
// The complete walkable V8 remains in GitHub and in ordinary development builds.
export const HELIOS_FILES = Object.freeze([
  'helios-home.html','helios-home.bundle.js','helios-map-original.png',
  'helios-map.js','helios-scroll.js','helios-surfaces.webp',
  'helios-valley.webp','helios-wind-mask.png'
]);
const relativeHelios = 'world2475/scripts/overhaul';
export async function copyReleasePublic(source, output) {
  const src = resolve(source), dest = resolve(output);
  if (src === dest || dest.startsWith(src + '/')) throw new Error('Unsafe output path');
  await mkdir(dest, {recursive:true});
  const existing = await readdir(dest);
  if(existing.includes('world2475')) throw new Error('Release output already contains old world; build into a clean output.');
  for(const e of await readdir(src,{withFileTypes:true})) {
    if(e.name === 'world2475') continue;
    await cp(join(src,e.name),join(dest,e.name),{recursive:true});
  }
  const out = join(dest,relativeHelios);
  await mkdir(out,{recursive:true});
  for(const file of HELIOS_FILES) await cp(join(src,relativeHelios,file),join(out,file));
  for(const file of RELEASE_MACHINE_FILES){const target=join(dest,'world2475/assets',file);await mkdir(resolve(target,'..'),{recursive:true});await cp(join(src,'world2475/assets',file),target);}
  const htmlPath=join(out,'helios-home.html'), bundlePath=join(out,'helios-home.bundle.js');
  const html=await readFile(htmlPath,'utf8'), bundle=await readFile(bundlePath,'utf8');
  if (!html.includes('V8 ↗') || !bundle.includes('./region2475-assembly-preview.html')) throw new Error('Helios return link changed; update release navigation explicitly.');
  await writeFile(htmlPath,html.replace('V8 ↗','← Gioco'));
  await writeFile(bundlePath,bundle.replaceAll('./region2475-assembly-preview.html','../../../index.html').replaceAll('torna alla V8','torna al gioco'));
  const actual=(await readdir(out)).sort();
  if (actual.length!==HELIOS_FILES.length || actual.some((p,i)=>p!==[...HELIOS_FILES].sort()[i])) throw new Error('Unexpected release world assets');
  console.log('Release: fixed Helios Home, map and explicit battle-model dependencies retained; walkable V8 excluded.');
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await copyReleasePublic('public','dist-release');
}
