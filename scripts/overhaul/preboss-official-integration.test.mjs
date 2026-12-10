import test from 'node:test';
import assert from 'node:assert/strict';
import {PREBOSS_CARDS} from '../../src/overhaul/prebossCatalog.js';
import {CAMPAIGN_ENCOUNTER_MOTHERS,PREBOSS_BATTLE_PROFILES,campaignEncounterForSession,campaignEncounterMotherById} from '../../src/overhaul/campaignEncounterMothers.js';
import {createFleetNextBattle,resolveFleetNextTurn} from '../../src/fleetNext/combat.js';
import {HP_SYNC_RULESET} from '../../src/fleetNext/hpSynchronization.js';
import {buildCampaignNpcDeck} from '../../src/fleetNext/npcDeck.js';
import {npcSupportRoster} from '../../src/fleetNext/supportCampaign.js';
import {campaignFleetShipId} from '../../src/fleetNext/battlePresentation.js';
import {motherCombatStatsForRarity,nativeMotherRarity} from '../../src/fleetNext/shipRarity.js';
import {createFleetInventory,normalizeFleetInventory} from '../../src/fleetNext/collection.js';
import {card,cardCopyLimit} from '../../src/fleetNext/rules.js';
import {canSelectNewGeneric} from '../../src/fleetNext/nextDeckLoadout.js';
import {chargeElementalEnergy} from '../../src/fleetNext/elementalAbilities.js';
import {generatorAttackPreview} from '../../src/fleetNext/motherGeneratorBalance.js';
import {fleet3DCues} from '../../src/fleet3dAbilityCues.js';
import {motherMachineBattleArt} from '../../src/motherMachineArt.js';
const options={ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true,nowMs:0,seed:20261210};
test('30 fixed, collectible pre-boss model cards, exactly one per element and rarity; never generic pack/deck cards',()=>{
 assert.equal(PREBOSS_CARDS.length,30);
 assert.equal(new Set(PREBOSS_CARDS.map(c=>c.modelId)).size,30);
 assert.equal(new Set(PREBOSS_CARDS.map(c=>c.element+'|'+c.rarity)).size,30);
 assert.equal(new Set(PREBOSS_CARDS.map(c=>c.element)).size,10);
 for(const c of PREBOSS_CARDS){
  assert.ok(['Comune','Rara','Epica'].includes(c.rarity));
  assert.equal(c.collectible,true);assert.equal(c.canEvolve,false);assert.equal(c.ordinaryPack,false);assert.equal(c.acquisition,null);
  assert.equal(createFleetInventory().owned[c.id],undefined);assert.equal(canSelectNewGeneric(c.id),false);
  assert.equal(card(c.id),null);
  assert.ok(c.fronts.it.endsWith(c.modelId+'-it.webp'));assert.ok(c.fronts.en.endsWith(c.modelId+'-en.webp'));
  const inventory=normalizeFleetInventory({...createFleetInventory(),owned:{[c.id]:2}});
  assert.equal(inventory.owned[c.id],2);
  const migrated=normalizeFleetInventory({...createFleetInventory(),retiredOwned:{[c.id]:1}});
  assert.equal(migrated.owned[c.id],1);assert.equal(migrated.retiredOwned[c.id],undefined);
 }
});
test('campaign route retains 108 independent encounters, all 30 approved models represented; bosses and territory identities unchanged',()=>{
 assert.equal(CAMPAIGN_ENCOUNTER_MOTHERS.length,108);
 assert.equal(new Set(CAMPAIGN_ENCOUNTER_MOTHERS.map(e=>e.id)).size,108);
 assert.equal(new Set(CAMPAIGN_ENCOUNTER_MOTHERS.map(e=>e.cardId)).size,30);
 assert.equal(CAMPAIGN_ENCOUNTER_MOTHERS.filter(e=>e.element===e.regionElement).length,88);
 for(let s=1;s<=120;s++){
  const local=(s-1)%10+1,profile=campaignEncounterForSession({mode:'campaign',sectorNumber:s});
  if(local===10){assert.equal(profile,null);continue;}
  assert.ok(profile);assert.equal(profile.sectorLevel,local);
  assert.equal(campaignEncounterForSession({mode:'campaign',sectorNumber:s,planetId:profile.planetId,sectorLevel:local}),profile);
  assert.equal(campaignEncounterForSession({mode:'campaign',sectorNumber:s,planetId:999,sectorLevel:local}),null);
  assert.equal(campaignEncounterForSession({mode:'pvp',sectorNumber:s}),null);
  assert.equal(campaignEncounterMotherById(profile.id),profile);
  const c=PREBOSS_CARDS.find(c=>c.id===profile.cardId);
  assert.equal(profile.modelId,c.modelId);assert.equal(profile.rarity,c.rarity);assert.equal(profile.element,c.element);
  assert.equal(profile.collectible,false);assert.equal(profile.canEvolve,false);assert.equal(profile.hasExplorationPower,false);
  assert.equal(nativeMotherRarity(profile.id),profile.rarity);
  assert.equal(motherMachineBattleArt(profile.id,profile.rarity,'enemy'),'/assets/authored-npc-mothers/concepts/'+c.modelId+'.webp');
  assert.equal(motherMachineBattleArt(profile.id,profile.rarity,'player'),'/assets/authored-npc-mothers/concepts/'+c.modelId+'-rear.webp');
 }
});
test('all 108 official sessions can initialize a full deck with the existing profile, support slots and a real non-boss character',()=>{
 for(const e of CAMPAIGN_ENCOUNTER_MOTHERS){
  const sector=(e.order-1)*10+e.sectorLevel,deck=buildCampaignNpcDeck(e.id,1,e.rarity,42);
  assert.equal(deck.length,40);assert.ok(deck.includes(e.characterId));assert.equal(card(e.characterId).kind,'character');
  const counts=Object.fromEntries([...new Set(deck)].map(id=>[id,deck.filter(x=>x===id).length]));
  for(const [id,count] of Object.entries(counts))assert.ok(count<=cardCopyLimit(id),id);
  const roster=npcSupportRoster(campaignFleetShipId({planetId:e.planetId,sectorNumber:sector}),'campaign',sector,0);
  const b=createFleetNextBattle({...options,mode:'campaign',sectorNumber:sector,planetId:e.planetId,shipA:'N00',shipB:e.id,raritaA:'Comune',raritaB:e.rarity,deckA:[],deckB:deck,supportRosterA:[],supportRosterB:roster});
  assert.equal(b.sides.B.ships[0].id,e.id);assert.equal(b.sides.B.ships[0].maxHp,e.maxHp);
  assert.equal(b.sides.B.ships[0].element,e.element);
  assert.equal(b.sides.B.escorts.length,roster.length);
  assert.equal(b.sides.B.ships[0].name,e.nameIt);
 }
});
test('each of 30 models fires its single quick generator action in the real engine on both sides, without changing numeric profiles',()=>{
 for(const e of PREBOSS_BATTLE_PROFILES)for(const who of ['A','B']){
  const b=createFleetNextBattle({...options,shipA:who==='A'?e.id:'N00',shipB:who==='B'?e.id:'N00',raritaA:who==='A'?e.rarity:'Comune',raritaB:who==='B'?e.rarity:'Comune',deckA:[],deckB:[],supportRosterA:[],supportRosterB:[]});
  b.turn=who;const s=b.sides[who];assert.deepEqual(motherCombatStatsForRarity(e.rarity,e.id).maxHp,e.maxHp);
  for(let i=0;i<4;i++)assert.ok(chargeElementalEnergy(s,e.element,'energy-'+e.element,{allowAnyElement:true}));
  assert.equal(generatorAttackPreview(s,true).tier,'quick');
  const r=resolveFleetNextTurn(b,who,{cards:[],activateElemental:true,elementalElement:e.element,targetKind:'part',targetId:'weapons'},1000);
  assert.ok(r.ok,r.reason);const shot=r.events.find(x=>x.kind==='generator-shot'&&x.who===who);
  assert.ok(shot,e.id);assert.equal(shot.generatorTier,'quick');assert.equal(shot.spentPhysicalCards,2);
  assert.equal(r.events.filter(x=>x.kind==='generator-shot'&&x.who===who).length,1);
  const cue=fleet3DCues(r.events,b).find(c=>c.kind==='generator'&&c.who===who);
  assert.equal(cue.model,e.id);assert.equal(cue.element,e.element);
  assert.ok(cue.targets.length||cue.attempted,JSON.stringify(cue));
 }
});
