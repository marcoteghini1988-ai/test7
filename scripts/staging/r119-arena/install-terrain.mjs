import {readFileSync,writeFileSync,copyFileSync} from 'node:fs';
import {resolve,join,basename,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(process.argv[2]||'dist-staging'),assetDir=dirname(fileURLToPath(import.meta.url));
if(!/stag|collaud/i.test(basename(root)))throw Error('Solo collaudo');
const home=join(root,'world2475/scripts/overhaul'),js=join(home,'helios-home.bundle.js'),html=join(home,'helios-home.html');
let s=readFileSync(js,'utf8'), h=readFileSync(html,'utf8');
const anchor=' Ll.image=terrainR42;Ll.needsUpdate=true;patchR42.dispose();';
if(s.split(anchor).length!==2||s.includes('helios-arena-r119.webp'))throw Error('Anchor mancante/R119 già presente');
s=s.replace(anchor,` // R119: continuous sandstone stadium entrance landing, fixed on the original valley UV, not on the lifted building.
 try {
  const arenaR119=await new Gi().loadAsync(new URL("./helios-arena-r119.webp",location.href).href);
  groundR42.drawImage(arenaR119.image,525/941*terrainR42.width,470/1672*terrainR42.height,400/941*terrainR42.width,280/1672*terrainR42.height);
  arenaR119.dispose();
  document.querySelector('main').dataset.arenaGround='r119';
 } catch(errorR119) { console.warn("Home R119: conservato terreno precedente",errorR119); }
`+anchor);
const route="key.startsWith('museum-')&&part==='tetto'?'./volumi/r57-roof-clean.webp':sectionRoot+'sez-'+key+'-'+part+'.webp'";
if(h.split(route).length!==2)throw Error('Missing arena layer route');
h=h.replace(route,"key.startsWith('museum-')&&part==='tetto'?'./volumi/r57-roof-clean.webp':key.startsWith('arena-')&&part==='facciata'?'./volumi/sez-'+key+'-'+part+'.webp':sectionRoot+'sez-'+key+'-'+part+'.webp'");
h+=`\n<style id="eclissi-r119-arena-ground">\n/* Keep the entrance landing fixed; obsolete foreground grass from the former arena footprint must not cover the doorway. */\nmain[data-arena-ground="r119"]:not(.interior) button[data-edificio-home="arena"]::before,\nmain[data-arena-ground="r119"]:not(.interior) button[data-edificio-home="arena"]::after{display:none!important}\n</style>\n`;
writeFileSync(js,s);writeFileSync(html,h);copyFileSync(join(assetDir,'helios-arena-r119.webp'),join(home,'helios-arena-r119.webp'));
const glassFiles=["arena-1.webp", "arena-2.webp", "arena-3.webp", "arena-4.webp", "arena-base-facciata.webp", "sez-arena-2-facciata.webp", "sez-arena-3-facciata.webp", "sez-arena-4-facciata.webp"];
for(const f of glassFiles)copyFileSync(join(assetDir,f),join(home,'volumi',f));
console.log('R119: authored paved landing and visible arena behind all four glass entrances; selection and levels unchanged.');
