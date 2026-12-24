import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Box3,Vector3,OrthographicCamera} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {selectMotherEmissionAnchors} from './overhaul/motherEmissionSelection.js';
import {worldEmissionPoint,projectedEmissionPoint,emissionPointOccluded} from './overhaul/motherEmissionAnchors.js';
import {nefelarcaWear} from './overhaul/corvoWear.js';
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
const hashes=['3751908e3a25cdec3c2dc0a74f27e2b018f7ba68e7dd325060632ae8dac505ca','1adc72424697b1f24d118b03adc5fc708028d2e9b7d7ad78074317475395b4dc','e9277c1bbd6bff9b07f69a2a1c8fcd60f8abf5ba475498c79157909801a7560e','c362cd71b3a3adb242510908eb12a6e26e7d7675ad6388ce70a356e61db91779'];
test('Nefelarca: native guardian remains Epic; one Common reward and sequential conversion; preserve existing higher rarity',async()=>{
 const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 const g=APPROVED_TEN_GUARDIAN_ROSTER.find(g=>g.motherId==='E01');
 const stars=Object.fromEntries(APPROVED_TEN_CAMPAIGN_ENCOUNTERS.filter(x=>x.order===g.order).map(x=>[x.id,1]));
 const result={mode:'campaign',encounterId:g.bossEncounterId,motherId:'E01',winner:'A'};
 assert.equal(nativeMotherRarity('E01'),'Epica');assert.equal(collectibleMotherMinimumRarity('E01'),'Comune');assert.equal(collectibleMotherMinimumRarity('E02'),'Comune');
 assert.equal((await claimApprovedGuardianVictory({...result,winner:'B'},stars,storage)).granted,false);
 assert.equal((await claimApprovedGuardianVictory(result,stars,storage)).granted,true);
 let collection=readShipCollection(storage);const card=collection.cards.find(x=>x.shipId==='E01');
 assert.equal(card.rarita,'Comune');assert.equal(collection.cards.filter(x=>x.shipId==='E01').length,1);
 assert.equal((await claimApprovedGuardianVictory(result,stars,storage)).granted,false);
 assert.equal(approvedCryptView({},collection).stations.find(s=>s.guardian.motherId==='E01').motherRarity,'Comune');
 const quote=planMotherRarityConversion(collection,card.instanceId,'Leggendaria');assert.equal(quote.to,'Rara');assert.equal(quote.requiresPayment,true);
 collection=writeShipCollection({...collection,cards:collection.cards.map(x=>x.shipId==='E01'?{...x,rarita:'Leggendaria'}:x)},storage);
 assert.equal(readShipCollection(storage).cards.find(x=>x.shipId==='E01').rarita,'Leggendaria');
 assert.equal(approvedCryptView({},collection).stations.find(s=>s.guardian.motherId==='E01').motherRarity,'Leggendaria');
 // Historical saves and already-claimed guardians must retain the earned higher rarity.
 assert.equal((await claimApprovedGuardianVictory(result,stars,storage)).granted,false);
 assert.equal(readShipCollection(storage).cards.find(x=>x.shipId==='E01').rarita,'Leggendaria');
 const old=writeShipCollection({...collection,approvedGuardianClaims:[],cards:collection.cards.map(x=>x.shipId==='E01'?{...x,rarita:'Epica'}:x),loadout:[card.instanceId]},storage);
 assert.equal(old.loadout[0],card.instanceId);
 await claimApprovedGuardianVictory(result,stars,storage);
 const after=readShipCollection(storage);assert.equal(after.cards.filter(x=>x.shipId==='E01').length,1);assert.equal(after.cards.find(x=>x.shipId==='E01').rarita,'Epica');assert.equal(after.loadout[0],card.instanceId);

});
test('Common and Rare have authored bilingual card fields and separate front and rear art; four genuine streaming model hashes; support and guardian echo retain their assets',()=>{
 for(const [rarity,hp] of [['Comune',447],['Rara',594]]){
  const id=machineReplacementId('mother','E01',rarity);assert.ok(hasReplacementFace(id));assert.ok(replacementArt(id).endsWith('/guardian-common-faces/'+id+'.webp'));
  assert.ok(guardianCommonFields(id,'it').primary.includes('HP '+hp));assert.ok(guardianCommonFields(id,'en').primary.includes('ATK'));
  assert.ok(motherMachineBattleArt('E01',rarity,'player').endsWith('-rear.png'));assert.ok(motherMachineBattleArt('E01',rarity,'enemy').endsWith('-front.png'));
  assert.ok(readFileSync('public'+motherMachineBattleArt('E01',rarity,'player')).length>1000);
  assert.notDeepEqual(readFileSync('public'+motherMachineBattleArt('E01',rarity,'player')),readFileSync('public'+motherMachineBattleArt('E01',rarity,'enemy')));
 }
 const manifest=JSON.parse(readFileSync('public/world2475/assets/mother-art-compact/manifest.json','utf8'));
 for(const [i,rarity] of SHIP_RARITIES.entries()){
  const file='nefelarca-to3d/E01-'+rarity+'.glb',asset=officialMachineModelPath('mother','E01',rarity);assert.ok(asset.endsWith('/'+file));
  assert.equal(createHash('sha256').update(readFileSync('public'+asset)).digest('hex'),hashes[i]);
  assert.ok(manifest.some(m=>m.id==='E01'&&m.rarity===rarity));
  assert.ok(RELEASE_MACHINE_FILES.includes(file));assert.ok(streamedMachineFile(file,true));assert.ok(!streamedMachineFile(file,false));
  const b=createFleetNextBattle({shipA:'E01',shipB:'E01',raritaA:rarity,raritaB:rarity,ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true});
  for(const s of Object.values(b.sides))for(const hp of [100,75,50,25,0,100])assert.equal(nefelarcaWear('mother','E01',rarity,s.ships[0].maxHp*hp/100,s.ships[0].maxHp),1-hp/100);
 }
 assert.equal(nefelarcaWear('support','E01','Epica',0,100),null);assert.equal(guardianEchoModelPath('E01'),'/world2475/assets/mother-art-compact/E01-Leggendaria.glb');assert.ok(officialMachineModelPath('support','E01','Epica').includes('support-art-compact'));
});
test('Optimized models have revision-specific visual anchors and coherently aligned fronts',async()=>{
 globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:1,height:1});globalThis.ProgressEvent??=class ProgressEvent {constructor(type,values={}){Object.assign(this,values);this.type=type;}};
 const old=JSON.parse(readFileSync('src/overhaul/motherEmissionCalibrations.json','utf8')),fresh=JSON.parse(readFileSync('src/overhaul/nefelarcaEmissionCalibrations.json','utf8'));
 await MeshoptDecoder.ready;const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 for(const rarity of SHIP_RARITIES){
  const key='E01-'+rarity,asset=officialMachineModelPath('mother','E01',rarity),input={kind:'mother',id:'E01',rarity,authored:true,artAssetPath:asset};
  const anchors=selectMotherEmissionAnchors(input,old,null,null,null,fresh);assert.equal(anchors.length,1);
  assert.equal(selectMotherEmissionAnchors({...input,artAssetPath:'/unknown/'+key+'.glb'},old,null,null,null,fresh),null);
  const bytes=readFileSync('public'+asset),f=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
  const g=f.scene;prepareMachineSurface(g,asset);g.updateMatrixWorld(true);
  const b=new Box3().setFromObject(g),s=b.getSize(new Vector3()),c=b.getCenter(new Vector3()),ar=1.53,span=Math.max(s.x/ar*1.55,s.y*1.15,s.z*Math.sin(.43)*1.15)+Math.max(s.y*.24,Math.max(s.x,s.z)*.14)*.32;
  const camera=new OrthographicCamera(-span*ar/2,span*ar/2,span/2,-span/2,.001,100);
  camera.position.copy(c).add(new Vector3(0,Math.tan(.43)*5,5));camera.lookAt(c);camera.updateMatrixWorld(true);
  assert.ok(worldEmissionPoint(g,anchors[0]));assert.ok(!emissionPointOccluded(g,camera,anchors[0]));assert.ok(projectedEmissionPoint(g,camera,anchors[0]));
 }
});
