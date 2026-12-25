import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {EVENT_HORIZON as G} from './fleetNext/officialMotherIds.js';
import {SHIP_RARITIES,nativeMotherRarity,collectibleMotherMinimumRarity,motherCombatStatsForRarity} from './fleetNext/shipRarity.js';
import {createFleetNextBattle} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {generatorAttackPreview,commitGeneratorFiring,generatorCoolingOwnTurns} from './fleetNext/motherGeneratorBalance.js';
import {chargeElementalEnergy} from './fleetNext/elementalAbilities.js';
import {strategicComponentDurations} from './fleetNext/componentTimerPacing.js';
import {buildApprovedCampaignNpcDeck} from './fleetNext/npcDeck.js';
import {APPROVED_TEN_GUARDIAN_ROSTER,APPROVED_TEN_CAMPAIGN_ENCOUNTERS,approvedCampaignEncounterForBattle} from './officialBossMotherShips.js';
import {claimApprovedGuardianVictory} from './shipCampaignRewards.js';
import {readShipCollection,writeShipCollection,planMotherRarityConversion} from './shipCollection.js';
import {approvedCryptView} from './overhaul/cryptProgression.js';
import {officialMachineModelPath,RELEASE_MACHINE_FILES,guardianEchoModelPath} from './overhaul/officialMachineModels.js';
import {ordinaryArtModelPath} from './fleet3dArtModels.js';
import {motherMachineBattleArt} from './motherMachineArt.js';
import {eventHorizonFields,eventHorizonArt} from './eventHorizonFaces.js';
import {limitedMotherDamage} from './fleetNext/motherBalance.js';
const enabled=G.releaseReady;
assert.equal(enabled,true);
const sha=['ba9e93fc544ad24d2b64e422a6c7bb89e43357daf98d23a5a9890c43a50eff5a','9a5b84ac7d31df779ea6ddb33fe589ee37f1fc35b9fb415c2f2f34682ab8fd56','81d8aaf7afcfbcef4088ae49f2d165285a4acb9d3cb081fdfabd523e42e6aa90','eb20317e35da1cb24a342360ed7e5af768d09d2c31ee5edb9f4dc4560fb78bb8'];
test('Event Horizon official release, without replacing L04',()=>{
 assert.equal(nativeMotherRarity(G.id),'Leggendaria');
 assert.equal(collectibleMotherMinimumRarity(G.id),enabled?'Comune':'Leggendaria');
 assert.equal(nativeMotherRarity('L04'),'Leggendaria');
 assert.equal(guardianEchoModelPath('E02'),'/world2475/assets/mother-art-compact/E02-Leggendaria.glb');
 assert.equal(!!officialMachineModelPath('mother',G.id,'Comune'),enabled);
});
for(const [i,rarity] of SHIP_RARITIES.entries())test('All approved stats, shots and model: '+rarity,{skip:!enabled},()=>{
 const [hp,atk,def]=[[414,28,3],[550,55,5],[770,121,6],[1000,125,7]][i];
 const b=createFleetNextBattle({shipA:G.id,shipB:G.id,raritaA:rarity,raritaB:rarity,ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true});
 assert.deepEqual(strategicComponentDurations(G.id),{weapons:191,command:210,bridge:180});
 for(const s of Object.values(b.sides)){
  const m=s.ships[0];assert.deepEqual([m.maxHp,m.attackPower,m.defensePercent],[hp,atk,def]);
  for(let n=0;n<2;n++)assert.ok(chargeElementalEnergy(s,'gravity','energy-gravity'));
  let p=generatorAttackPreview(s,true);assert.equal(p.tier,'quick');assert.equal(p.nominalDamage,Math.round(hp*.17));assert.equal(p.coolingOwnTurns,1);assert.equal(commitGeneratorFiring(s,p).spent.count,2);
  assert.equal(generatorCoolingOwnTurns(s),2);s.turnCount+=2;assert.equal(generatorCoolingOwnTurns(s),0);
  for(let n=0;n<4;n++)assert.ok(chargeElementalEnergy(s,'gravity','energy-gravity'));
  p=generatorAttackPreview(s,true);assert.equal(p.tier,'heavy');assert.equal(p.nominalDamage,Math.round(hp*.34));assert.equal(p.coolingOwnTurns,2);assert.equal(commitGeneratorFiring(s,p).spent.count,4);
  assert.equal(generatorCoolingOwnTurns(s),3);
  assert.equal(limitedMotherDamage(m,100,1),100-def);
 }
 const path=officialMachineModelPath('mother',G.id,rarity);assert.equal(ordinaryArtModelPath('mother',G.id+'-'+rarity),path);assert.equal(createHash('sha256').update(readFileSync('public'+path)).digest('hex'),sha[i]);
 assert.ok(RELEASE_MACHINE_FILES.includes(path.split('/world2475/assets/').at(-1)));
 for(const side of ['player','enemy']){const svg=readFileSync('public'+motherMachineBattleArt(G.id,rarity,side));assert.equal(svg[25],6);}
 assert.ok(readFileSync('public'+eventHorizonArt('mother-L-GRAVITY-'+i)).length>0);
 for(const locale of ['it','en'])assert.equal(eventHorizonFields('mother-L-GRAVITY-'+i,locale).tier,i);
});
test('Actual boss deck, first reward, save and higher evolution preservation',{skip:!enabled},async()=>{
 const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 const g=APPROVED_TEN_GUARDIAN_ROSTER.find(g=>g.motherId===G.id);
 const stars=Object.fromEntries(APPROVED_TEN_CAMPAIGN_ENCOUNTERS.filter(x=>x.order===g.order).map(x=>[x.id,1]));
 const enc=approvedCampaignEncounterForBattle(g.bossEncounterId,stars);
 assert.equal(buildApprovedCampaignNpcDeck(enc,1,'Leggendaria').length,40);
 const result={mode:'campaign',encounterId:g.bossEncounterId,motherId:G.id,winner:'A'};
 assert.equal((await claimApprovedGuardianVictory({...result,winner:'B'},stars,storage)).granted,false);
 assert.equal((await claimApprovedGuardianVictory(result,stars,storage)).granted,true);
 let c=readShipCollection(storage),card=c.cards.find(x=>x.shipId===G.id);assert.equal(card.rarita,'Comune');
 assert.equal((await claimApprovedGuardianVictory(result,stars,storage)).granted,false);
 assert.equal(planMotherRarityConversion(c,card.instanceId,'Leggendaria').to,'Rara');
 for(const rarity of ['Rara','Epica','Leggendaria']){
  const higher={...card,instanceId:'ship:gravity:2',rarita:rarity};
  for(const a of [[card,higher],[higher,card]])assert.equal(approvedCryptView({},{...c,cards:a}).stations.find(s=>s.guardian.motherId===G.id).motherRarity,rarity);
 }
 c=writeShipCollection({...c,approvedGuardianClaims:[],cards:c.cards.map(x=>x.shipId===G.id?{...x,rarita:'Epica'}:x),loadout:[card.instanceId]},storage);
 await claimApprovedGuardianVictory(result,stars,storage);
 const after=readShipCollection(storage);assert.equal(after.cards.filter(x=>x.shipId===G.id).length,1);assert.equal(after.cards.find(x=>x.shipId===G.id).rarita,'Epica');
});
