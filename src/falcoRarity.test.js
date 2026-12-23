import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Group,Box3,Vector3,OrthographicCamera} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {selectMotherEmissionAnchors} from './overhaul/motherEmissionSelection.js';
import {worldEmissionPoint,projectedEmissionPoint,emissionPointOccluded} from './overhaul/motherEmissionAnchors.js';
import {falcoWear} from './overhaul/corvoWear.js';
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
const hashes=['3a490a7dab649f1e0d9891029ee1e7a91f616caec0408e0d8b319626501f74e3','48783aa09ce40a1952fbfb35a6370a2f211ba038dd824325d6f094a5699f332e','21459037c07c710ae26e69a223dfe76bfdcf6b331ad2b8550487a63a2ef72411','56bcac5ebf5b0767cf68e678dcabfee29adc1a44ac246ae09c63cdee4654d603'];
test('Falco: victory grants only Common once, native boss remains Rare, existing evolved copies survive',async()=>{
 const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 const g=APPROVED_TEN_GUARDIAN_ROSTER.find(g=>g.motherId==='R01');
 const stars=Object.fromEntries(APPROVED_TEN_CAMPAIGN_ENCOUNTERS.filter(x=>x.order===g.order).map(x=>[x.id,1]));
 const result={mode:'campaign',encounterId:g.bossEncounterId,motherId:'R01',winner:'A'};
 assert.equal(nativeMotherRarity('R01'),'Rara');assert.equal(collectibleMotherMinimumRarity('R01'),'Comune');
 assert.equal(collectibleMotherMinimumRarity('R02'),'Rara');assert.equal(nativeMotherRarity('E01'),'Epica');assert.equal(collectibleMotherMinimumRarity('E01'),'Comune');
 assert.equal((await claimApprovedGuardianVictory({...result,winner:'B'},stars,storage)).granted,false);
 assert.equal((await claimApprovedGuardianVictory(result,stars,storage)).granted,true);
 let collection=readShipCollection(storage); const card=collection.cards.find(x=>x.shipId==='R01');
 assert.equal(card.rarita,'Comune');assert.equal(collection.cards.filter(x=>x.shipId==='R01').length,1);
 assert.equal((await claimApprovedGuardianVictory(result,stars,storage)).granted,false);
 assert.equal(approvedCryptView({},collection).stations.find(s=>s.guardian.motherId==='R01').motherRarity,'Comune');
 const quote=planMotherRarityConversion(collection,card.instanceId,'Leggendaria');assert.equal(quote.to,'Rara');assert.equal(quote.requiresPayment,true);
 collection=writeShipCollection({...collection,cards:collection.cards.map(x=>x.shipId==='R01'?{...x,rarita:'Epica'}:x)},storage);
 assert.equal(readShipCollection(storage).cards.find(x=>x.shipId==='R01').rarita,'Epica');
 assert.equal(approvedCryptView({},collection).stations.find(s=>s.guardian.motherId==='R01').motherRarity,'Epica');
});
test('Common card uses approved art and battle HP, all rarities use actual model hashes; echo and support unaffected',()=>{
 const id=machineReplacementId('mother','R01','Comune');assert.equal(id,'mother-R01-0');assert.ok(hasReplacementFace(id));assert.ok(replacementArt(id).endsWith('/guardian-common-faces/mother-R01-0.webp'));
 assert.ok(guardianCommonFields(id,'it').primary.includes('HP 352'));assert.ok(guardianCommonFields(id,'en').primary.includes('ATK 33'));
 for(const [i,rarity] of SHIP_RARITIES.entries()){
  const file='falco-to3d/R01-'+rarity+'.glb',asset=officialMachineModelPath('mother','R01',rarity);assert.ok(asset.endsWith('/'+file));
  assert.equal(createHash('sha256').update(readFileSync('public'+asset)).digest('hex'),hashes[i]);
  assert.ok(RELEASE_MACHINE_FILES.includes(file));assert.ok(streamedMachineFile(file,true));assert.ok(!streamedMachineFile(file,false));
  const b=createFleetNextBattle({shipA:'R01',shipB:'R01',raritaA:rarity,raritaB:rarity,ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true});
  for(const s of Object.values(b.sides))for(const hp of [100,75,50,25,0,100])assert.equal(falcoWear('mother','R01',rarity,s.ships[0].maxHp*hp/100,s.ships[0].maxHp),1-hp/100);
 }
 assert.equal(falcoWear('support','R01','Rara',0,100),null);assert.equal(guardianEchoModelPath('R01'),'/world2475/assets/mother-art-compact/R01-Leggendaria.glb');assert.ok(officialMachineModelPath('support','R01','Rara').includes('support-art-compact'));
});
test('Each surface point is on the approved model front, never reused from older geometry',async()=>{
 globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:1,height:1});globalThis.ProgressEvent??=class ProgressEvent {constructor(type,values={}){Object.assign(this,values);this.type=type;}};
 const old=JSON.parse(readFileSync('src/overhaul/motherEmissionCalibrations.json','utf8')),fresh=JSON.parse(readFileSync('src/overhaul/falcoEmissionCalibrations.json','utf8'));
 for(const rarity of SHIP_RARITIES){
  const key='R01-'+rarity,asset=officialMachineModelPath('mother','R01',rarity),input={kind:'mother',id:'R01',rarity,authored:true,artAssetPath:asset};
  const anchors=selectMotherEmissionAnchors(input,old,null,null,fresh);assert.equal(anchors.length,2);
  assert.equal(selectMotherEmissionAnchors({...input,artAssetPath:'/unknown/'+key+'.glb'},old,null,null,fresh),null);
  const bytes=readFileSync('public'+asset),f=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
  const g=f.scene;prepareMachineSurface(g,asset);g.updateMatrixWorld(true);
  const b=new Box3().setFromObject(g),s=b.getSize(new Vector3()),c=b.getCenter(new Vector3()),scale=Math.max(s.x,s.y,s.z),w=scale*1.3,h=w*480/560;
  const camera=new OrthographicCamera(-w/2,w/2,h/2,-h/2,.001,scale*20);camera.position.copy(c).add(new Vector3(0,1.3,2.7).multiplyScalar(scale));camera.lookAt(c);camera.updateMatrixWorld(true);
  const pts=anchors.map(a=>{assert.ok(worldEmissionPoint(g,a));assert.ok(!emissionPointOccluded(g,camera,a));return projectedEmissionPoint(g,camera,a);});
  assert.ok(pts[0][0]<.5&&pts[1][0]>.5);
 }
});
