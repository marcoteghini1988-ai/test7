import {readFileSync,writeFileSync,copyFileSync} from 'node:fs';
import {resolve,join,basename,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(process.argv[2]||'dist-staging'),assetDir=dirname(fileURLToPath(import.meta.url));
if(!/stag|collaud/i.test(basename(root)))throw Error('Solo collaudo');
const home=join(root,'world2475/scripts/overhaul'),js=join(home,'helios-home.bundle.js');let s=readFileSync(js,'utf8');
const anchor=' Ll.image=terrainR42;Ll.needsUpdate=true;patchR42.dispose();';if(s.split(anchor).length!==2||s.includes('helios-arena-r120.webp'))throw Error('R120 missing/duplicate anchor');
s=s.replace(anchor,` // R120: tighten only the right edge of the arena forecourt; original door threshold unchanged.
 try {
  const arenaEdgeR120=await new Gi().loadAsync(new URL("./helios-arena-r120.webp",location.href).href);
  groundR42.drawImage(arenaEdgeR120.image,525/941*terrainR42.width,470/1672*terrainR42.height,400/941*terrainR42.width,280/1672*terrainR42.height);
  arenaEdgeR120.dispose();
  document.querySelector('main').dataset.arenaEdge='r120';
 } catch(errorR120) { console.warn("Home R120: conservata piazzola R119",errorR120); }
`+anchor);
writeFileSync(js,s);copyFileSync(join(assetDir,'helios-arena-r120.webp'),join(home,'helios-arena-r120.webp'));copyFileSync(join(assetDir,'biblioteca-helios.webp'),join(home,'biblioteca-helios.webp'));console.log('R120: right arena garden edge and detached library architecture only.');
