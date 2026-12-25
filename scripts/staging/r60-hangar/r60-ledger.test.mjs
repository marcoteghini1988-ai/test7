import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.__eclissiStageStorage=true;
const {createFleetInventory,writeFleetInventory,readFleetInventory}=await import(process.cwd()+'/src/fleetNext/collection.js');
const {writeShipCollection}=await import(process.cwd()+'/src/shipCollection.js');
const {createSupportCollection,grantSupportInstance,writeSupportCollection,readSupportCollection}=await import(process.cwd()+'/src/fleetNext/supportCollection.js');
const {ownedHangarMachines}=await import(process.cwd()+'/src/overhaul/hangarOwnedCatalog.js');
const {approvedMotherRepairStatus,approvedSupportRepairStatus}=await import(process.cwd()+'/src/overhaul/villageProgression.js');
const {migrateR40Repairs,simulateDamage,performRepair,repairJobs,machineRepairStatus}=await import(process.cwd()+'/src/overhaul/Kit40Repair.js');
const key='eclissi.collaudo.r40.repairDraft.v1';
function fixture(){
 const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
 const inv=createFleetInventory();inv.credits=1234;inv.village.repairs.bonus=2;
 const mother={instanceId:'ship:C01',shipId:'C01',level:1,rarita:'Comune'},active={instanceId:'ship:N00',shipId:'N00',level:1,rarita:'Comune'};
 writeShipCollection({schemaVersion:1,cards:[active,mother],approvedAssetto:true,loadout:[active.instanceId]},storage);
 let supports=createSupportCollection();supports=grantSupportInstance(supports,'support-model-n00','Comune');supports=grantSupportInstance(supports,'support-model-n00','Comune');supports=grantSupportInstance(supports,'support-model-r02','Rara');writeSupportCollection(supports,storage);
 writeFleetInventory(inv,storage);return{storage,mother,s:supports.owned[0],copy:supports.owned[1],reserved:supports.owned[2],now:Date.now()};
}
test('legacy jobs preserve earlier deadline and units, unresolved data unchanged, repeat safe',()=>{
 const {storage,mother,s,copy,reserved,now}=fixture();
 let inv=readFleetInventory(storage);inv.village.repairs.jobs[mother.instanceId]={shipId:'C01',rarity:'Comune',readyAt:now+150000};writeFleetInventory(inv,storage);
 const raw=JSON.stringify({'mother:ship:C01':{kind:'mother',instanceId:mother.instanceId,state:'running',readyAt:now+240000},['support:'+s.instanceId]:{kind:'support',instanceId:s.instanceId,state:'running',readyAt:now+190000,bay:1},['support:'+copy.instanceId]:{kind:'support',instanceId:copy.instanceId,state:'repaired'},['support:'+reserved.instanceId]:{kind:'support',instanceId:reserved.instanceId,state:'damaged'}});
 storage.setItem(key,raw);const done=migrateR40Repairs(storage,now);assert.equal(done.ok,true);assert.equal(done.unresolved.length,1);assert.equal(storage.getItem(key),raw);
 inv=readFleetInventory(storage);assert.equal(inv.credits,1234);assert.equal(inv.village.repairs.units,4);assert.equal(inv.village.repairs.bonus,2);assert.equal(inv.village.repairs.jobs[mother.instanceId].readyAt,now+150000);assert.equal(repairJobs('support',inv,now)[0].bay,1);assert.equal(machineRepairStatus('support',copy,inv,now).available,true);assert.equal(migrateR40Repairs(storage,now).already,true);assert.equal(readSupportCollection(storage).owned.length,3);
});
test('free repair preserves units; second distinct copy can use instant unit; prism method remains simulated',()=>{
 const {storage,mother,s,copy,reserved,now}=fixture();assert.ok(migrateR40Repairs(storage,now).ok);
 assert.ok(simulateDamage('support',s,now,storage));assert.ok(simulateDamage('support',copy,now,storage));assert.ok(simulateDamage('mother',mother,now,storage));assert.equal(simulateDamage('support',reserved,now,storage),false);
 assert.ok(performRepair('support',s,'free',now,storage).ok);
 let inv=readFleetInventory(storage);assert.equal(inv.village.repairs.units,4);assert.equal(inv.village.repairs.supportJobs[s.instanceId].readyAt,now+8*60000);assert.equal(approvedSupportRepairStatus(inv,copy.instanceId,now).damaged,true);assert.equal(approvedSupportRepairStatus(inv,s.instanceId,now).available,false);
 assert.ok(performRepair('support',copy,'unit',now,storage).ok);inv=readFleetInventory(storage);assert.equal(inv.village.repairs.units,3);assert.equal(approvedSupportRepairStatus(inv,copy.instanceId,now).available,true);
 assert.ok(performRepair('mother',mother,'prisms',now,storage).ok);inv=readFleetInventory(storage);assert.equal(inv.credits,1234);assert.equal(inv.village.repairs.units,3);assert.equal(approvedMotherRepairStatus(inv,mother.instanceId,now).available,true);assert.equal(approvedSupportRepairStatus(inv,s.instanceId,now+8*60000).available,true);
});

test('card-only pre-boss shown only in Hangar, existing physical copy preferred, no grant',async()=>{
 const {storage}=fixture();
 const {PREBOSS_CARDS}=await import(process.cwd()+'/src/overhaul/prebossCatalog.js');
 const {readShipCollection}=await import(process.cwd()+'/src/shipCollection.js');
 const a=PREBOSS_CARDS[0],b=PREBOSS_CARDS[1],inv=readFleetInventory(storage),ships=readShipCollection(storage);
 ships.cards.push({instanceId:'ship:'+a.id,shipId:a.id,rarita:a.rarity,level:1});writeShipCollection(ships,storage);
 inv.owned={...inv.owned,[a.id]:1,[b.id]:1};writeFleetInventory(inv,storage);
 const current=readShipCollection(storage),support=readSupportCollection(storage),inventory=readFleetInventory(storage);
 const physical=ownedHangarMachines(current,support),visible=ownedHangarMachines(current,support,inventory);
 assert.equal(visible.length,physical.length+1);assert.equal(visible.filter(r=>r.cardOnly).length,1);assert.equal(visible.find(r=>r.cardOnly).unit.shipId,b.id);
 assert.equal(performRepair('mother',visible.find(r=>r.cardOnly).unit,'free',Date.now(),storage).ok,false);
 assert.equal(readShipCollection(storage).cards.length,current.cards.length);assert.equal(readFleetInventory(storage).owned[b.id],1);
});
