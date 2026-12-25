import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
globalThis.__eclissiStageStorage=true;
const {seedAllOwnedMachines62,trialMachineEditions62,MACHINE_SEED_62}=await import('../../../src/overhaul/stagingMachineOwnership62.js');
const {readShipCollection,writeShipCollection,grantShipCopy,equipApprovedCarriedMothers}=await import('../../../src/shipCollection.js');
const {readSupportCollection,writeSupportCollection,grantSupportInstance,equipApprovedSupportInstance}=await import('../../../src/fleetNext/supportCollection.js');
const {readFleetInventory,writeFleetInventory,FLEET_INVENTORY_KEY}=await import('../../../src/fleetNext/collection.js');
const {ownedHangarMachines}=await import('../../../src/overhaul/hangarOwnedCatalog.js');
const {approvedMotherRepairMinutes}=await import('../../../src/overhaul/villageProgression.js');
const {PREBOSS_CARDS}=await import('../../../src/overhaul/prebossCatalog.js');
function memoryStorage(){const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k),snapshot:()=>[...map]};}
const count=(rows,g)=>rows.filter(r=>r.family===g).length;
test('no ownership or marker outside trial storage',()=>{
 const s=memoryStorage();globalThis.__eclissiStageStorage=false;
 try{assert.equal(seedAllOwnedMachines62(s),false);assert.deepEqual(s.snapshot(),[]);}finally{globalThis.__eclissiStageStorage=true;}
});
test('fresh trial has every legal physical edition visible in native Hangar',()=>{
 const s=memoryStorage(),ed=trialMachineEditions62();
 assert.deepEqual([ed.guardian.length,ed.preboss.length,ed.support.length],[34,30,28]);
 assert.equal(seedAllOwnedMachines62(s),true);
 const mothers=readShipCollection(s),supports=readSupportCollection(s);
 const inventory=readFleetInventory(s);inventory.owned[PREBOSS_CARDS[0].id]=1;
 const rows=ownedHangarMachines(mothers,supports,inventory);
 assert.deepEqual(['guardian','preboss','support','preboss-card'].map(g=>count(rows,g)),[34,30,28,0]);
 assert.equal(new Set(mothers.cards.map(c=>c.instanceId)).size,mothers.cards.length);
 assert.equal(new Set(supports.owned.map(c=>c.instanceId)).size,supports.owned.length);
 for(const row of rows.filter(r=>r.kind==='mother'))assert.notEqual(approvedMotherRepairMinutes(row.unit.shipId,row.unit.rarita),null);
 const pre=rows.find(r=>r.family==='preboss').unit;
 assert.equal(equipApprovedCarriedMothers(mothers,inventory,[pre.instanceId],pre.instanceId).loadout[0],pre.instanceId);
 const sup=rows.find(r=>r.kind==='support').unit;
 const unlocked={...inventory,village:{...inventory.village,tracks:{...inventory.village.tracks,hangar:{level:3,job:null}}}};
 assert.equal(equipApprovedSupportInstance(supports,unlocked,0,sup.instanceId).equipped[0],sup.instanceId);
 const snapshot=s.snapshot();assert.equal(seedAllOwnedMachines62(s),false);assert.deepEqual(s.snapshot(),snapshot);
});
test('R61 saved formation, damaged physical copies, repair wallet and progress survive; never regrant after a later removal',()=>{
 const s=memoryStorage();s.setItem('eclissi-collaudo-inventario-completo:v1','done');
 let mothers=grantShipCopy(readShipCollection(s),'N00','Rara');mothers=grantShipCopy(mothers,'N00','Rara');
 const damagedMother=mothers.cards.find(c=>c.rarita==='Rara');
 mothers=writeShipCollection({...mothers,approvedAssetto:true,loadout:[damagedMother.instanceId],approvedGuardianClaims:['TEN-BOSS-IONIC'],approvedEncounterBestStars:{'TEN-IONIC-01':3}},s);
 let supports=grantSupportInstance(readSupportCollection(s),'support-model-n00','Comune');const damagedSupport=supports.owned[0];
 supports=writeSupportCollection({...supports,unlockedSlots:2,equipped:[damagedSupport.instanceId,null]},s);
 let inventory=readFleetInventory(s);
 inventory=writeFleetInventory({...inventory,village:{...inventory.village,repairs:{...inventory.village.repairs,units:2,bonus:1,damaged:{[damagedMother.instanceId]:{shipId:damagedMother.shipId,rarity:damagedMother.rarita}},supportDamaged:{[damagedSupport.instanceId]:{supportId:damagedSupport.supportId,rarity:damagedSupport.rarita,condition:'damaged'}}}}},s);
 const rawFleet=s.getItem(FLEET_INVENTORY_KEY);
 assert.equal(seedAllOwnedMachines62(s),true);assert.equal(s.getItem(FLEET_INVENTORY_KEY),rawFleet);
 const postM=readShipCollection(s),postS=readSupportCollection(s);
 assert.deepEqual(postM.loadout,mothers.loadout);assert.deepEqual(postM.approvedGuardianClaims,mothers.approvedGuardianClaims);assert.deepEqual(postM.approvedEncounterBestStars,mothers.approvedEncounterBestStars);assert.deepEqual(postS.equipped,supports.equipped);
 for(const copy of mothers.cards)assert.deepEqual(postM.cards.find(c=>c.instanceId===copy.instanceId),copy);
 for(const copy of supports.owned)assert.deepEqual(postS.owned.find(c=>c.instanceId===copy.instanceId),copy);
 const rows=ownedHangarMachines(postM,postS,readFleetInventory(s));assert.equal(rows.length,93);assert.equal(count(rows,'guardian'),35);
 const removed=postM.cards.find(c=>c.shipId==='L-GRAVITY'&&c.rarita==='Comune');assert.ok(removed);
 writeShipCollection({...postM,cards:postM.cards.filter(c=>c.instanceId!==removed.instanceId)},s);
 assert.equal(s.getItem(MACHINE_SEED_62),'done');assert.equal(seedAllOwnedMachines62(s),false);
 assert.ok(!readShipCollection(s).cards.some(c=>c.instanceId===removed.instanceId));
});

test('R62 legacy marker cannot suppress the R64 additive grant in an existing trial',()=>{
 const s=memoryStorage();s.setItem('eclissi-collaudo-machine-complete:v62','done');
 const initial=writeShipCollection(readShipCollection(s),s);
 const untouched=writeFleetInventory(readFleetInventory(s),s),rawFleet=s.getItem(FLEET_INVENTORY_KEY);
 assert.equal(seedAllOwnedMachines62(s),true);
 const mothers=readShipCollection(s),supports=readSupportCollection(s);
 const rows=ownedHangarMachines(mothers,supports,untouched);
 assert.deepEqual(['guardian','preboss','support'].map(g=>count(rows,g)),[34,30,28]);
 assert.deepEqual(mothers.loadout,initial.loadout);
 assert.equal(s.getItem(FLEET_INVENTORY_KEY),rawFleet);
 assert.equal(seedAllOwnedMachines62(s),false);
});
test('R63 visual or browsing changes no longer modify the native Hangar',()=>{
 const vp=readFileSync(new URL('../../../src/overhaul/VillagePanels.jsx',import.meta.url),'utf8');
 const h=vp.slice(vp.indexOf('export function ApprovedHangarPanel('),vp.indexOf('export function ApprovedShopVillagePanel'));
 assert.match(h,/const units=\[ships.cards.find/);
 assert.match(h,/Le mie macchine/);
 assert.doesNotMatch(h,/hangarPreviewRows63|bay-preview-nav63|Tutte le macchine/);
});
