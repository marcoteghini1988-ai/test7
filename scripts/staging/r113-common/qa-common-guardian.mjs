import assert from 'node:assert/strict';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const root=path.resolve(process.argv[2]||'.');const mod=p=>import(pathToFileURL(path.join(root,'src',p)).href);
const official=await mod('officialBossMotherShips.js'),ships=await mod('shipCollection.js'),rar=await mod('fleetNext/shipRarity.js'),rewards=await mod('shipCampaignRewards.js'),balance=await mod('overhaul/progressionBalance.js');
const memory=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}};
const report=[];
for(const g of official.APPROVED_TEN_GUARDIAN_ROSTER){
 const s=memory(),stars=Object.fromEntries(official.APPROVED_TEN_CAMPAIGN_ENCOUNTERS.filter(e=>e.order===g.order).map(e=>[e.id,3]));assert.equal(Object.keys(stars).length,9);
 const result={mode:'campaign',winner:'A',encounterId:g.bossEncounterId,motherId:g.motherId};
 if(g.designPending){assert.equal((await rewards.claimApprovedGuardianVictory(result,stars,s)).granted,false);report.push({id:g.motherId,pending:true});continue;}
 assert.equal(rar.collectibleMotherMinimumRarity(g.motherId),'Comune');
 assert.equal((await rewards.claimApprovedGuardianVictory({...result,winner:'B'},stars,s)).granted,false);
 assert.equal(official.approvedTerritoryVictoryStatus(g.order,{}).bossRevealed,false);
 assert.equal((await rewards.claimApprovedGuardianVictory(result,{},s)).granted,false);
 assert.equal((await rewards.claimApprovedGuardianVictory(result,stars,s)).granted,true);
 let collection=ships.readShipCollection(s);let cards=collection.cards.filter(c=>c.shipId===g.motherId);assert.equal(cards.length,1);assert.equal(cards[0].rarita,'Comune');assert(collection.approvedGuardianClaims.includes(g.bossEncounterId));
 assert.equal((await rewards.claimApprovedGuardianVictory(result,stars,s)).reason,'already_claimed');assert.equal(ships.readShipCollection(s).cards.filter(c=>c.shipId===g.motherId).length,1);
 report.push({id:g.motherId,claim:'Comune',count:1,native:rar.nativeMotherRarity(g.motherId)});
}
for(const id of ['L01','L03']){
 const g=official.APPROVED_TEN_GUARDIAN_ROSTER.find(g=>g.motherId===id),stars=Object.fromEntries(official.APPROVED_TEN_CAMPAIGN_ENCOUNTERS.filter(e=>e.order===g.order).map(e=>[e.id,3]));assert.equal(rar.nativeMotherRarity(id),'Leggendaria');
 for(const rank of ['Leggendaria','Epica']){
 const s=memory();let initial=ships.grantShipCard(ships.readShipCollection(s),id,rank);if(rank==='Epica'){const job=balance.startApprovedMachineEvolution('Epica','Leggendaria',Date.now());assert(job);initial={...initial,cards:initial.cards.map(c=>c.shipId===id?{...c,evolution:job}:c)};}
 ships.writeShipCollection(initial,s);const before=ships.readShipCollection(s).cards.find(c=>c.shipId===id);assert.equal(before.rarita,rank);if(rank==='Epica')assert(before.evolution);
 assert.equal((await rewards.claimApprovedGuardianVictory({mode:'campaign',winner:'A',encounterId:g.bossEncounterId,motherId:id},stars,s)).granted,true);const after=ships.readShipCollection(s).cards.filter(c=>c.shipId===id);assert.equal(after.length,1);assert.deepEqual(after[0],before);
 }}
for(const id of official.RESERVED_CAMPAIGN_MOTHER_IDS)assert.equal(rar.collectibleMotherMinimumRarity(id),rar.nativeMotherRarity(id));
console.log(JSON.stringify({result:'PASS_COMMON_GUARDIAN_CLAIMS',report,existingLegendaryAndInFlightEvolution:'preserved'},null,2));
