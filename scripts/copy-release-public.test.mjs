import {RELEASE_MACHINE_FILES} from '../src/overhaul/officialMachineModels.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,readdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {copyReleasePublic,HELIOS_FILES,HOME_MODEL_FILES} from './copy-release-public.mjs';
test('release preserves normal public assets and only the fixed Helios subscene',async()=>{
 const env={light:process.env.ECLISSI_WEB_LIGHT,remote:process.env.VITE_ASSET_ROOT};
 delete process.env.ECLISSI_WEB_LIGHT;
 delete process.env.VITE_ASSET_ROOT;
 const root=await mkdtemp(join(tmpdir(),'eclissi-release-'));
 try{
 const src=join(root,'public'),out=join(root,'dist-release'),hel=join(src,'world2475/scripts/overhaul');
 await mkdir(hel,{recursive:true});
 await mkdir(join(src,'assets'),{recursive:true});
 await mkdir(join(src,'world2475/assets'),{recursive:true});
 await mkdir(join(src,'world2475/static-cpu2'),{recursive:true});
 await writeFile(join(src,'assets/card.png'),'actual card');
 for(const [rel,content] of Object.entries({
  ...Object.fromEntries([0,1,2,3,4].map(tier=>['assets/fleet-weapons/maglio/projectiles/perspective-'+tier+'.png','view'])),
  'assets/fleet-weapon-fronts/full-bleed/sixth/remote.webp':'six',
  'assets/fleet-weapon-fronts/full-bleed/eighth/remote.webp':'eight',
  'assets/fleet-weapon-fronts/full-bleed/ninth/remote.webp':'nine',
  'assets/fleet-weapon-fronts/full-bleed/tenth/remote.webp':'ten',
  'assets/fleet-weapon-fronts/full-bleed/eleventh/remote.webp':'eleven',
  'assets/fleet-weapon-fronts/full-bleed/local.webp':'five',
  'assets/fleet-weapons/maglio/projectiles/approved-atlas.png':'atlas',
  'campagna/territorio.html':'<head></head>',
  'campagna/citta/luce/city.json':'{"id":"luce"}',
  'campagna/citta/luce/motion.js':'export const mount=()=>{};',
  'campagna/citta/luce/art/piani/tetto.webp':'HD city art',
  'campagna/mercati/panorami/fulmine.webp':'HD market panorama',
  'campagna/mercati/ingresso.js':'market entry',
  'fulmine/art/nuvola.webp':'original Fulmine art',
  'assets/strategy-cards/strategy-01-text-base.jpg':'local SVG overlay template',
  'assets/authored-collection/book-original.png':'preserved album artwork',
  'assets/authored-collection/book-spread.webp':'runtime album texture',
  'assets/authored-npc-mothers/concepts/NPC-01-04.webp':'approved front',
  'assets/authored-npc-mothers/concepts/NPC-01-04-rear.webp':'approved rear',
  'assets/authored-npc-mothers/models/manifest.json':'legacy model catalog',
  'assets/fusion-pair-sprites/C01-N00/front.webp':'fusion front',
  'assets/fusion-pair-sprites/C01-N00/rear.webp':'fusion rear',
  'assets/strategy-cards/strategy-01.jpg':'original pinned strategy art',
 })){
  const file=join(src,rel);await mkdir(join(file,'..'),{recursive:true});await writeFile(file,content);
 }
 await writeFile(join(src,'world2475/assets/old-village.glb'),'archive');
 await writeFile(join(src,'world2475/static-cpu2/old.js'),'archive');
 await writeFile(join(hel,'region2475-assembly-preview.html'),'archive');
 for(const name of HELIOS_FILES) ['fonts','volumi'].includes(name)?await mkdir(join(hel,name)):await writeFile(join(hel,name),name);
 for(const file of [...RELEASE_MACHINE_FILES,...HOME_MODEL_FILES]){const p=join(src,'world2475/assets',file);await mkdir(join(p,'..'),{recursive:true});await writeFile(p,file);}
 await writeFile(join(hel,'helios-home.html'),'<a id="back">← Gioco</a>');
 await writeFile(join(hel,'helios-home.bundle.js'),'"./region2475-assembly-preview.html";"torna alla V8"');
 await copyReleasePublic(src,out);
 assert.equal(await readFile(join(out,'assets/card.png'),'utf8'),'actual card');
 assert.deepEqual((await readdir(join(out,'world2475'))).sort(),['assets','scripts']);
 for(const file of [...RELEASE_MACHINE_FILES,...HOME_MODEL_FILES])assert.equal(await readFile(join(out,'world2475/assets',file),'utf8'),file);
 await assert.rejects(readFile(join(out,'world2475/assets/old-village.glb')));
 await assert.rejects(readFile(join(out,'world2475/static-cpu2/old.js')));
 assert.deepEqual((await readdir(join(out,'world2475/scripts/overhaul'))).sort(),[...HELIOS_FILES].sort());
 assert.match(await readFile(join(out,'world2475/scripts/overhaul/helios-home.bundle.js'),'utf8'),/\.\.\/\.\.\/\.\.\/index\.html/);
 assert.doesNotMatch(await readFile(join(out,'world2475/scripts/overhaul/helios-home.html'),'utf8'),/V8/);
 assert.equal(await readFile(join(src,'world2475/assets/old-village.glb'),'utf8'),'archive');
 await assert.rejects(copyReleasePublic(src,out),/already contains old world/);
 assert.equal(await readFile(join(out,'campagna/citta/luce/art/piani/tetto.webp'),'utf8'),'HD city art');
 assert.equal(await readFile(join(out,'campagna/mercati/panorami/fulmine.webp'),'utf8'),'HD market panorama');
 const lightOut=join(root,'light'), counter=join(root,'counter-manifest.json');
 process.env.ECLISSI_WEB_LIGHT='1';
 process.env.VITE_ASSET_ROOT='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/main/public/assets/';
 await assert.rejects(copyReleasePublic(src,lightOut),/immutable official revision/);
 process.env.VITE_ASSET_ROOT=process.env.VITE_ASSET_ROOT.replace('/main/','/'+ 'a'.repeat(40)+'/');
 await writeFile(counter,JSON.stringify({files:[]}));
 await copyReleasePublic(src,lightOut,{counterManifest:counter});
 for(const rel of ['campagna/citta/luce/city.json','campagna/citta/luce/motion.js','campagna/mercati/ingresso.js','fulmine/art/nuvola.webp','assets/strategy-cards/strategy-01-text-base.jpg']){
  assert.deepEqual(await readFile(join(lightOut,rel)),await readFile(join(src,rel)),rel);
 }
 await assert.rejects(readFile(join(lightOut,'assets/strategy-cards/strategy-01.jpg')), {code:'ENOENT'});
 await assert.rejects(readFile(join(lightOut,'campagna/citta/luce/art/piani/tetto.webp')), {code:'ENOENT'});
 await assert.rejects(readFile(join(lightOut,'campagna/mercati/panorami/fulmine.webp')), {code:'ENOENT'});
 const albumSource='assets/authored-collection/book-original.png';
 const albumArt='assets/authored-collection/book-spread.webp';
 assert.deepEqual(await readFile(join(out,albumSource)),await readFile(join(src,albumSource)));
 await assert.rejects(readFile(join(lightOut,albumSource)),{code:'ENOENT'});
 assert.deepEqual(await readFile(join(lightOut,albumArt)),await readFile(join(src,albumArt)));
 // Concept WebPs are resolved from the immutable VITE_ASSET_ROOT on Pages; offline builds retain them.
 for(const name of ['NPC-01-04.webp','NPC-01-04-rear.webp']){
  const rel='assets/authored-npc-mothers/concepts/'+name;
  assert.deepEqual(await readFile(join(out,rel)),await readFile(join(src,rel)));
  await assert.rejects(readFile(join(lightOut,rel)),{code:'ENOENT'});
 }
 for(const side of ['front','rear']){const rel='assets/fusion-pair-sprites/C01-N00/'+side+'.webp';assert.deepEqual(await readFile(join(out,rel)),await readFile(join(src,rel)));await assert.rejects(readFile(join(lightOut,rel)),{code:'ENOENT'});}
 const npcManifest='assets/authored-npc-mothers/models/manifest.json';
 assert.deepEqual(await readFile(join(lightOut,npcManifest)),await readFile(join(src,npcManifest)));
 const fronts='assets/fleet-weapon-fronts/full-bleed';
 assert.equal(await readFile(join(out,fronts,'sixth/remote.webp'),'utf8'),'six');
 assert.equal(await readFile(join(out,fronts,'eighth/remote.webp'),'utf8'),'eight');
 assert.equal(await readFile(join(out,fronts,'ninth/remote.webp'),'utf8'),'nine');
 assert.equal(await readFile(join(out,fronts,'tenth/remote.webp'),'utf8'),'ten');
 assert.equal(await readFile(join(out,fronts,'eleventh/remote.webp'),'utf8'),'eleven');
 assert.equal(await readFile(join(lightOut,fronts,'local.webp'),'utf8'),'five');
 await assert.rejects(readFile(join(lightOut,fronts,'sixth/remote.webp')),{code:'ENOENT'});
 await assert.rejects(readFile(join(lightOut,fronts,'eighth/remote.webp')),{code:'ENOENT'});
 await assert.rejects(readFile(join(lightOut,fronts,'ninth/remote.webp')),{code:'ENOENT'});
 await assert.rejects(readFile(join(lightOut,fronts,'tenth/remote.webp')),{code:'ENOENT'});
 await assert.rejects(readFile(join(lightOut,fronts,'eleventh/remote.webp')),{code:'ENOENT'});
 const projectiles='assets/fleet-weapons/maglio/projectiles';
 assert.equal((await readdir(join(out,projectiles))).length,6);
 assert.deepEqual((await readdir(join(lightOut,projectiles))).sort(),['approved-atlas.png','perspective-4.png']);
 const html=await readFile(join(lightOut,'campagna/territorio.html'),'utf8');
 assert.ok(html.includes('name="campagna-art-root" content="'+process.env.VITE_ASSET_ROOT.replace('assets/','campagna/citta/')+'"'));
 }finally{
  for(const [key,value] of [['ECLISSI_WEB_LIGHT',env.light],['VITE_ASSET_ROOT',env.remote]])if(value===undefined)delete process.env[key];else process.env[key]=value;
  await rm(root,{recursive:true,force:true});
 }
});
