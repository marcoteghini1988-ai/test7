import {RELEASE_MACHINE_FILES,streamedMachineFile} from '../src/overhaul/officialMachineModels.js';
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
export async function copyReleasePublic(source, output, {counterManifest=new URL('../asset-sources/counter-hd/manifest.json',import.meta.url)}={}) {
  const light=process.env.ECLISSI_WEB_LIGHT==='1';
  const remote=process.env.VITE_ASSET_ROOT||'';
  if(light&&!/^https:\/\/raw\.githubusercontent\.com\/marcoteghini1988-ai\/test7\/[a-f0-9]{40}\/public\/assets\/?$/.test(remote))throw Error('Robot Attack asset root must identify an immutable official revision');
  const src = resolve(source), dest = resolve(output);
  if (src === dest || dest.startsWith(src + '/')) throw new Error('Unsafe output path');
  await mkdir(dest, {recursive:true});
  const existing = await readdir(dest);
  if(existing.includes('world2475')) throw new Error('Release output already contains old world; build into a clean output.');
  const streamed=new Set(['energy40','biblioteca-v12/faces','fleet-weapon-fronts/robot-attack','fleet-weapon-fronts/full-bleed/sixth','fleet-weapon-fronts/full-bleed/seventh','fleet-weapon-fronts/full-bleed/eighth','fleet-weapon-fronts/full-bleed/ninth','fleet-weapon-fronts/full-bleed/tenth','fleet-weapon-fronts/full-bleed/eleventh','fleet-weapon-fronts/full-bleed/strategy01','fleet-weapon-fronts/full-bleed/strategy03','mother-cards','mother-machines','support-machines','authored-npc-mothers/concepts','fusion-pair-sprites','fusion-pair-cards','guardian-combo','launch-characters'].map(p=>join(src,'assets',p)));
  // maglioPerspectiveRenderer loads these four images only from the pinned
  // VITE_ASSET_ROOT on Pages. Keep the atlas and all local/offline builds.
  const streamedViews=new Set([0,1,2,3].map(tier=>
    join(src,'assets/fleet-weapons/maglio/projectiles','perspective-'+tier+'.png')));
  const counterDir=join(src,'assets/counter-cards');
  const strategiesDir=join(src,'assets/strategy-cards');
  // Inline SVG runtime overlays use these four local templates. Other strategy
  // fronts and text already use the immutable asset root in the official app.
  const strategyTemplates=new Set(['01','02','06','07'].map(id=>join(strategiesDir,'strategy-'+id+'-text-base.jpg')));
  const cityDir=join(src,'campagna/citta');
  const cities=/^(fuoco|acqua|ombra|metallo|ghiaccio|vento|luce|terra|gravita)\/art\/[a-zA-Z0-9_/-]+\.webp$/;
  const streamedCityArt=path=>path.startsWith(cityDir+'/')&&cities.test(path.slice(cityDir.length+1));
  // Release streams the approved market panoramas from the pinned revision.
  const marketPanoramas=join(src,'campagna/mercati/panorami');
  // Preserve the authoring PNG in Git and offline builds; the album renders the WebP.
  const albumSource=join(src,'assets/authored-collection/book-original.png');
  const workshopPreviewData=join(src,'assets/officine-collaudo');
  const restored=light?new Set(JSON.parse(await readFile(counterManifest,'utf8')).files.map(e=>resolve(src,e.path.slice('public/'.length)))):new Set();
  function include(path){
   if(!light)return true;
   if(path===albumSource||streamed.has(path)||streamedViews.has(path))return false;
   if(path.startsWith(strategiesDir+'/')&&/\.(?:jpg|svg)$/.test(path)&&!strategyTemplates.has(path))return false;
   if(streamedCityArt(path)||path===marketPanoramas||path===workshopPreviewData)return false;
   if(path.startsWith(counterDir+'/') && /\.(webp|svg|png|jpg)$/.test(path))return restored.has(path);
   return true;
  }
  for(const e of await readdir(src,{withFileTypes:true})) {
    if(e.name === 'world2475') continue;
    await cp(join(src,e.name),join(dest,e.name),{recursive:true,filter:include});
  }
  if(light&&(await readdir(src)).includes('campagna')){
   // Only the nine-city WebP art is streamed; HTML, JS, manifests, and motion
   // modules remain on the same origin as Home, as does all of Fulmine.
   const page=join(dest,'campagna/territorio.html'), html=await readFile(page,'utf8');
   if(!html.includes('</head>')||html.includes('campagna-art-root'))throw Error('Missing or duplicate territory asset root');
   const cityRoot=remote.replace(/assets\/?$/,'campagna/citta/');
   await writeFile(page,html.replace('</head>','<meta name="campagna-art-root" content="'+cityRoot+'">\n</head>'));
  }
  if(light){
    const preview=join(dest,'collaudo/officine/index.html');
    const page=await readFile(preview,'utf8').catch(error=>{if(error.code!=='ENOENT')throw error;});
    if(page!==undefined){
      const marker='<meta name="officina-collaudo-assets" content="../../assets/officine-collaudo/">';
      if(page.split(marker).length!==2)throw Error('Manca il riferimento univoco agli asset delle Officine');
      const pinned=remote.replace(/\/?$/,'/')+'officine-collaudo/';
      await writeFile(preview,page.replace(marker,'<meta name="officina-collaudo-assets" content="'+pinned+'">'));
    }
  }
  const out = join(dest,relativeHelios);
  await mkdir(out,{recursive:true});
  for(const file of HELIOS_FILES) await cp(join(src,relativeHelios,file),join(out,file),{recursive:true,filter:path=>!light||!path.split('/').pop().startsWith('sez-')});
  for(const file of [...RELEASE_MACHINE_FILES,...HOME_MODEL_FILES]){if(streamedMachineFile(file,light))continue;const target=join(dest,'world2475/assets',file);await mkdir(resolve(target,'..'),{recursive:true});await cp(join(src,'world2475/assets',file),target);}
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
