import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const root=resolve(process.argv[2]||'.');
const from=path=>import(pathToFileURL(resolve(root,'src',path)));
const data=new Map();
globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
const p=await from('overhaul/villageProgression.js');
const city=await from('cityCampaignRoutes.js');
const inventory=await from('fleetNext/collection.js');
const ship=await from('shipCollection.js');
const support=await from('fleetNext/supportCollection.js');
let base=inventory.createFleetInventory();
assert.equal(p.startApprovedVillageUpgrade(base,'arena',1).ok,false);
globalThis.__eclissiStageStorage=true;
const seed=await from('overhaul/stagingCollection.js');
assert.equal(seed.seedStagingCollection(),true);
assert.equal(seed.seedStagingCollection(),false);
let instance=inventory.readFleetInventory();
for(const level of [2,3,4]){
 // An empty wallet and pilot level 1 must not block a real upgrade.
 const upgrade=p.startApprovedVillageUpgrade({...instance,minerals:0},'arena',1);
 assert.equal(upgrade.ok,true);
 assert.equal(p.approvedVillageView(upgrade.inventory).arenaLevel,level);
 instance=upgrade.inventory;
}
const history={maxPlanet:1,unlockedLevels:{1:1},stars:{}};
const ships=ship.readShipCollection(), units=support.readSupportCollection();
assert(ships.cards.length>=12,'All released main Mothers are available');
assert(units.owned.length>=13,'All released Supports are available');
assert(Object.values(instance.owned).filter(n=>n>0).length>=200,'The playable card collection is available');
for(const [id,route] of Object.entries(city.CITY_CAMPAIGN_ROUTES)){
 const current=id==='gravita'?city.gravityCityProgress(history,ships):city.cityLegacyProgress(id,history);
 assert.equal(current.available.length,9,id);
 assert.equal(current.bossAvailable,!route.guardian.designPending,id);
 assert.deepEqual(current.won,[],id);
}
console.log('Arena 1→4 dal livello giocatore 1; territori aperti; '+Object.keys(instance.owned).length+' carte, '+ships.cards.length+' Madri, '+units.owned.length+' Supporti in collaudo.');
