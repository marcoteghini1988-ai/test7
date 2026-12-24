import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Box3,Vector3,MeshStandardMaterial,Group,Mesh,BoxGeometry} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {selectMotherEmissionAnchors} from './overhaul/motherEmissionSelection.js';
import {vortiluceWear,createCorvoWear} from './overhaul/corvoWear.js';
import {createFleetNextBattle} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {officialMachineModelPath,guardianEchoModelPath,streamedMachineFile,RELEASE_MACHINE_FILES,prepareMachineSurface} from './overhaul/officialMachineModels.js';
import {nativeMotherRarity,collectibleMotherMinimumRarity,SHIP_RARITIES} from './fleetNext/shipRarity.js';
import {claimApprovedGuardianVictory} from './shipCampaignRewards.js';
import {APPROVED_TEN_GUARDIAN_ROSTER,APPROVED_TEN_CAMPAIGN_ENCOUNTERS} from './officialBossMotherShips.js';
import {readShipCollection,writeShipCollection,planMotherRarityConversion} from './shipCollection.js';
import {approvedCryptView} from './overhaul/cryptProgression.js';
import {guardianCommonFields} from './guardianCommonFaces.js';
import {hasReplacementFace,machineReplacementId,replacementArt} from './replacementFaces.js';
import {motherMachineBattleArt} from './motherMachineArt.js';
const hashes=['65a5bb8b033a1cd3284411659c88d2c35993b4ef8ab6f3856f506823d21b1e06','ab99834b60570a18631f9c8a9bcb165e568d631ab9744440939fa62f273a702f','390409d02c6cadc3e1d1e7d4d8c96f7bd208865697e9b4d1c15dae7a84894826','22cdd2c961c94145b8a3741f12a346a0f8eabbb18f3d2969b322c677791b4696'];
test('Native Vortiluce guardian remains Epic; new first reward is Common, sequential conversion, higher owned copy preserved',async()=>{
 const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 const g=APPROVED_TEN_GUARDIAN_ROSTER.find(g=>g.motherId==='E02');
 const stars=Object.fromEntries(APPROVED_TEN_CAMPAIGN_ENCOUNTERS.filter(x=>x.order===g.order).map(x=>[x.id,1]));
 const result={mode:'campaign',encounterId:g.bossEncounterId,motherId:'E02',winner:'A'};
 assert.equal(nativeMotherRarity('E02'),'Epica');assert.equal(collectibleMotherMinimumRarity('E02'),'Comune');assert.equal(collectibleMotherMinimumRarity('L01'),'Leggendaria');
 assert.equal((await claimApprovedGuardianVictory({...result,winner:'B'},stars,storage)).granted,false);
 assert.equal((await claimApprovedGuardianVictory(result,stars,storage)).granted,true);
 let c=readShipCollection(storage),card=c.cards.find(x=>x.shipId==='E02');assert.equal(card.rarita,'Comune');
 assert.equal((await claimApprovedGuardianVictory(result,stars,storage)).granted,false);
 const quote=planMotherRarityConversion(c,card.instanceId,'Leggendaria');assert.equal(quote.to,'Rara');assert.equal(quote.requiresPayment,true);
 assert.equal(approvedCryptView({},c).stations.find(s=>s.guardian.motherId==='E02').motherRarity,'Comune');
 // Display the highest OWNED evolution on the pedestal independent of copy order.
 let larger={...card,instanceId:'ship:E02:2',rarita:'Leggendaria'};
 for(const a of [[card,larger],[larger,card]])assert.equal(approvedCryptView({},{...c,cards:a}).stations.find(s=>s.guardian.motherId==='E02').motherRarity,'Leggendaria');
 c=writeShipCollection({...c,approvedGuardianClaims:[],cards:c.cards.map(x=>x.shipId==='E02'?{...x,rarita:'Epica'}:x),loadout:[card.instanceId]},storage);
 await claimApprovedGuardianVictory(result,stars,storage);const after=readShipCollection(storage);
 assert.equal(after.cards.filter(x=>x.shipId==='E02').length,1);assert.equal(after.cards.find(x=>x.shipId==='E02').rarita,'Epica');assert.equal(after.loadout[0],card.instanceId);
});
test('Four official collectible models, original card faces and eight distinct transparent front/rear views; Echo preserved and streamed release paths',()=>{
 for(const [rarity,hp] of [['Comune',360],['Rara',479]]){
  const id=machineReplacementId('mother','E02',rarity);assert.ok(hasReplacementFace(id));assert.ok(replacementArt(id).endsWith('/guardian-common-faces/'+id+'.webp'));
  assert.ok(guardianCommonFields(id,'it').primary.includes('HP '+hp));assert.ok(guardianCommonFields(id,'en').primary.includes('ATK'));
 }
 const manifest=JSON.parse(readFileSync('public/world2475/assets/mother-art-compact/manifest.json','utf8')),fallbacks=new Set();
 for(const [i,rarity] of SHIP_RARITIES.entries()){
  const file='vortiluce-to3d/E02-'+rarity+'.glb',asset=officialMachineModelPath('mother','E02',rarity);assert.ok(asset.endsWith('/'+file));
  const b=readFileSync('public'+asset);assert.equal(createHash('sha256').update(b).digest('hex'),hashes[i]);assert.equal(b.subarray(0,4).toString(),'glTF');
  assert.ok(manifest.some(m=>m.id==='E02'&&m.rarity===rarity));assert.ok(RELEASE_MACHINE_FILES.includes(file));assert.ok(streamedMachineFile(file,true));assert.ok(!streamedMachineFile(file,false));
  for(const [side,v] of [['player','rear'],['enemy','front']]){const p=motherMachineBattleArt('E02',rarity,side);assert.ok(p.endsWith('-'+v+'.png'));const png=readFileSync('public'+p);assert.equal(png.readUInt32BE(16),1000);assert.equal(png.readUInt32BE(20),1000);assert.equal(png[25],6);fallbacks.add(createHash('sha256').update(png).digest('hex'));}
  const battle=createFleetNextBattle({shipA:'E02',shipB:'E02',raritaA:rarity,raritaB:rarity,ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true});
  for(const s of Object.values(battle.sides))for(const hp of [100,75,50,25,0,100])assert.equal(vortiluceWear('mother','E02',rarity,s.ships[0].maxHp*hp/100,s.ships[0].maxHp),1-hp/100);
 }
 assert.equal(fallbacks.size,8);assert.equal(guardianEchoModelPath('E02'),'/world2475/assets/mother-art-compact/E02-Leggendaria.glb');assert.ok(RELEASE_MACHINE_FILES.includes('mother-art-compact/E02-Leggendaria.glb'));
 assert.equal(vortiluceWear('support','E02','Epica',0,100),null);
});
test('True optimized 3D surfaces retain PBR emissive maps, no outdated surface-anchor overlays; emission fades when worn',async()=>{
 globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:1,height:1});globalThis.ProgressEvent??=class ProgressEvent {constructor(type,values={}){Object.assign(this,values);this.type=type;}};
 const old=JSON.parse(readFileSync('src/overhaul/motherEmissionCalibrations.json','utf8'));
 await MeshoptDecoder.ready;const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 for(const rarity of SHIP_RARITIES){
  const key='E02-'+rarity,asset=officialMachineModelPath('mother','E02',rarity),input={kind:'mother',id:'E02',rarity,authored:true,artAssetPath:asset};
  assert.equal(selectMotherEmissionAnchors(input,old,null),null);
  const bytes=readFileSync('public'+asset),f=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
  const g=f.scene;prepareMachineSurface(g,asset);g.updateMatrixWorld(true);
  const b=new Box3().setFromObject(g),s=b.getSize(new Vector3());assert.ok(s.x>.9&&s.y>.4&&s.z>.3,'volumetric geometry');
  let maps=0,meshes=0;g.traverse(n=>{if(n.isMesh){meshes++;for(const m of [].concat(n.material))if(m.emissiveMap&&m.map)maps++;}});assert.ok(meshes>=2&&maps>=2);
  assert.ok(!f.animations.length,'no fabricated embedded clip');
 }
 const group=new Group(),material=new MeshStandardMaterial({emissive:0x00ff00,emissiveIntensity:1});const mesh=new Mesh(new BoxGeometry(),material);group.add(mesh);const wear=createCorvoWear(group,{fadeEmission:true});wear.update(.5);assert.ok(mesh.material.emissiveIntensity<1);wear.update(1);assert.equal(mesh.material.emissiveIntensity,0);wear.update(0);assert.equal(mesh.material.emissiveIntensity,1);wear.dispose();
});
