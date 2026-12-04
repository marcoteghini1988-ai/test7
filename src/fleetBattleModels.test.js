import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readdirSync} from 'node:fs';
import {createFleetMother} from './fleetNext/combat.js';
import {createIndependentFleetEscorts} from './fleetNext/supportDeployment.js';
import {SUPPORT_CATALOG} from './fleetNext/supportCatalog.js';
import {OFFICIAL_MOTHER_IDS} from './fleetNext/officialMotherIds.js';
import {nativeMotherRarity} from './fleetNext/shipRarity.js';
import {motherPresentationRarity,motherMachineBattleArt} from './motherMachineArt.js';
import {escortArtwork,fusedEscortArtwork} from './fleetBattleModels.js';

test('each support and fusion partner uses independent support art',()=>{
 const mother=createFleetMother('N00',1);
 for(const side of ['player','enemy']){
  const distinct=new Set();
  for(const model of SUPPORT_CATALOG){
   const [escort]=createIndependentFleetEscorts(mother,[{supportId:model.id,
    instanceId:'test:'+model.id,slot:0,rarita:model.rarita}]);
   const art=escortArtwork(escort,side);
   distinct.add(art);
   assert.ok(existsSync('public'+art),art);
   if(model.shipModelId==='N00')assert.match(art,/risanestro\/common-/);
   else if(model.shipModelId==='C01')assert.match(art,/eliovetro\/common-/);
   else if(model.shipModelId==='C02')assert.match(art,/prisma-silente\/common-/);
   else if(model.shipModelId==='C03')assert.match(art,/cartasonda\/common-/);
   else if(model.shipModelId==='C04')assert.match(art,/terrainbreaker-scythe\/common-/);
   else if(model.shipModelId==='R01')assert.match(art,/binaria\/rare-/);
   else if(model.shipModelId==='R02')assert.match(art,/ion-relay\/rare-/);
   else if(model.shipModelId==='E01')assert.match(art,/nebula-shield\/epic-/);
   else if(model.shipModelId==='E03')assert.match(art,/energy-phoenix\/epic-/);
   else if(model.shipModelId==='L01')assert.match(art,/sacrificial-eclipse\/legendary-/);
   else if(model.shipModelId==='L02')assert.match(art,/gravity-thorn\/legendary-/);
   else if(model.shipModelId==='L03')assert.match(art,/storm-titan\/legendary-/);
   else if(model.shipModelId==='L04')assert.match(art,/capacitor-ark\/legendary-/);
   else if(OFFICIAL_MOTHER_IDS.includes(model.shipModelId))assert.equal(art,model.visual);
   else assert.ok(art.includes('/'+(side==='enemy'?'enemy_to_player':'player_to_enemy')+'/'+model.shipModelId+'_complete.'));
   const primary=model.shipModelId==='N00'?'C01':'N00';
   const fusion={shipModelId:primary,fused:true,fusionModelIds:[primary,model.shipModelId]};
   assert.equal(fusedEscortArtwork(fusion,side),art.replace(/\/(common|rare|epic)-/,'/legendary-'));
   assert.equal(escortArtwork(escort,side,'/custom'),art.replace('/assets','/custom'));
  }
  assert.equal(distinct.size,13);
 }
});

test('old inventory entries resolve to current models and no retired hull is distributed',()=>{
 for(const id of OFFICIAL_MOTHER_IDS){
  for(const missing of [undefined,'invalid']){
   const rarity=motherPresentationRarity(id,missing);
   assert.equal(rarity,nativeMotherRarity(id));
   assert.ok(motherMachineBattleArt(id,rarity,'player').includes('/mother-machines/'));
  }
 }
 for(const path of readdirSync('public/assets/mathfleet',{recursive:true})){
  const id=path.split(/[\\/]/).at(-1).split(/[._]/)[0];
  assert.ok(!OFFICIAL_MOTHER_IDS.includes(id),path);
 }
});
