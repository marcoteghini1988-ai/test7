import fs from 'node:fs';
import assert from 'node:assert/strict';
import {WEAPON_NEAR_FINAL_BY_ID} from '../../../src/fleetNext/weaponRarityEvolutions.js';
import {createMaglioReviewBattle} from '../../../scripts/maglioReviewBattle.js';
import {resolvePreparedFleetTurn} from '../../../src/fleetNext/combat.js';
import {chargeElementalEnergy} from '../../../src/fleetNext/elementalAbilities.js';
const root=new URL('./',import.meta.url),sourceCommit='0418ecb804d62dc4ea5d0e5264b520e50e8a86a9';
const definitions=[['e','epic','Epica','epica','EPIC'],['l','legendary','Leggendaria','leggendaria','LEGENDARY']];
const cards=definitions.map(([suffix,key,rarity,raritySlug,label])=>{
 const id='weapon-designed-refrigerant-ariete-fosse-rarity-'+suffix,c=WEAPON_NEAR_FINAL_BY_ID[id];
 assert.equal(c.elementId,'refrigerant');assert.equal(c.rarita,rarity);
 const p=c.effectSpec.weaponProfile;assert.equal(p.pattern,'energy-tier');
 return {id,key:'ram-'+key,kind:'ram',nameEnProposed:'Abyssal Hydraulic Ram',nameCatalogIt:c.name,
  elementId:c.elementId,rarity,raritySlug,label,baseDamage:p.damages[0],damageTiers:p.damages,
  energyPhysicalCardCounts:[0,1,2],energyConsumed:false,durationTurns:c.effectSpec.durationTurns,
  shotCount:1,artPath:'art/ram-'+key+'.png',frontApproved:false,effectUserApproved:false};
});
assert.deepEqual(cards.map(c=>c.damageTiers),[[53,85,114],[74,120,161]]);
const checks=[];
for(const c of cards)for(const who of ['A','B'])for(const [count,energyId]of [[0,'energy-refrigerant'],[1,'energy-refrigerant'],[2,'energy-refrigerant'],[1,'energy-refrigerant-r']]){
 let b=createMaglioReviewBattle({cardId:c.id,supports:true});
 for(const s of Object.values(b.sides)){
  s.hand=[c.id];s.deck=[];s.discard=[];s.energyPile=[];s.elementalCharges={};s.generatorReadyAtTurn=999;s.commander=null;
  for(const e of s.escorts){e.skill={requires:[],action:'none'};e.supportSkillIds=[];e.supportSkillId=null;}
  for(let i=0;i<count;i++)assert.ok(chargeElementalEnergy(s,'refrigerant',energyId,{allowAnyElement:true}));
 }
 const act=(who,cards)=>{const other=b.sides[who==='A'?'B':'A'];const r=resolvePreparedFleetTurn(b,who,{cards,pass:true,targetKind:'escort',targetId:other.escorts[0].id,partId:'weapons'},b.turnStartedAtMs+1000);assert.ok(r.ok,r.reason);b=r.battle;return r;};
 if(who==='B')act('A',[]);
 const before=structuredClone(b.sides[who].energyPile),r=act(who,[0]);
 const event=r.events.find(e=>e.cardId===c.id&&Array.isArray(e.impacts));assert.ok(event);
 assert.equal(event.impacts.length,1);assert.equal(event.impacts[0].actualDamage,c.damageTiers[count]);
 assert.deepEqual(b.sides[who].energyPile,before);
 checks.push({id:c.id,who,physicalEnergyCards:count,energyCardId:energyId,printedNominal:c.damageTiers[count],actualDamage:event.impacts[0].actualDamage,hitCount:1,energyRemainsUnchanged:true});
}
fs.writeFileSync(new URL('cards.json',root),JSON.stringify({date:'2026-12-01',sourceCommit,defaultLocale:'en',frontsApproved:false,directionsApproved:false,reviewOnly:true,activeFrontCount:135,cards},null,2)+'\n');
fs.writeFileSync(new URL('engine-checks.json',root),JSON.stringify({sourceCatalogCommit:sourceCommit,runtimeBaseline:'Water mechanics from the existing ed3eb56 integration checkout; no new runtime effects or playable fronts installed.',note:'Offline value and condition checks, not a live battle video. Both actors; zero/one/two physical cards; one Rare card with two charges remains one physical card.',checks},null,2)+'\n');
console.log(JSON.stringify({cards:cards.length,engineScenarios:checks.length,activeFrontsUnchanged:135}));
