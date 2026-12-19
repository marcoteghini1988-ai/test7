import {hasTerrainFront} from './terrainRobotFronts.js';
import {hasSingleShotFront} from './singleShotFronts.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import registry from './fleetNext/approvedWeaponIntegration.json' with {type:'json'};
import {NEXT_WEAPON_COLLECTION_CARDS,buildNextBaseDeck,buyNextCommonCard} from './fleetNext/nextDeckLoadout.js';
import {card,cardFacePath,cardDisplayFacePath,cardPreviewFacePath,weaponNextEvolution} from './fleetNext/rules.js';
import {WEAPON_NEAR_FINAL_BY_ID} from './fleetNext/weaponRarityEvolutions.js';
import {cardTextFields,cardTextSvgContents,localizedCardText} from './cardTextPresentation.js';
import {weaponEffectProfile} from './maglioBattleVisuals.js';
import {lightSequence} from './lightBattleSequence.js';
import {lightContactMs} from './lightTimings.js';
import {createFleetNextBattle,resolveFleetNextTurn} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {SUPPORT_CATALOG} from './fleetNext/supportCatalog.js';
import {fleetResolutionSequence} from './fleetNext/turnPresentation.js';

const light=NEXT_WEAPON_COLLECTION_CARDS.filter(c=>c.elementId==='radiant');
const asset=path=>readFileSync(new URL('../'+path,import.meta.url));
test('Light provides all 30 approved editions in decks, collection and both languages',()=>{
 assert.equal(light.length,30);
 assert.equal(new Set(light.map(c=>c.weaponFamilyId||c.id)).size,10);
 for(const definition of light){
  const {id}=definition,entry=registry.cards.find(c=>c.id===id);
  assert.equal(card(id).category,'Robot Attack');assert.equal(entry.rarity,definition.rarita);
  assert.equal(weaponEffectProfile(id).kind,entry.kind);
  assert.equal(buyNextCommonCard({owned:{},credits:1000},id).ok,true,id);
  assert.deepEqual(buildNextBaseDeck({owned:{[id]:1}},'N00',1,[id]).baseDeck,[id]);
  const next=weaponNextEvolution(id);if(definition.rarita==='Leggendaria')assert.equal(next,null);
  else assert.equal(next.evolutionOf,id);
  // The original paired preview remains available for compatibility.
  const preview=hasSingleShotFront(id)||hasTerrainFront(id)?
   '/assets/fleet-weapon-fronts/robot-attack/preview/'+id+'.webp':cardPreviewFacePath(id);
  for(const [path,hash] of [[cardFacePath(id),entry.robotAttack.frontSha256],[cardDisplayFacePath(id),entry.robotAttack.baseSha256],[preview,entry.robotAttack.previewSha256]]){
   const data=asset('public'+path);assert.equal(data.toString('ascii',8,12),'WEBP');assert.equal(createHash('sha256').update(data).digest('hex'),hash,id);
  }
  assert.equal(createHash('sha256').update(asset(entry.robotAttack.sourcePath)).digest('hex'),entry.robotAttack.sourceSha256);
  for(const language of ['en','it']){
   const words=localizedCardText(definition,language),fields=cardTextFields(id,language),url=cardTextSvgContents(id,language).match(/href="([^"]+)"/)[1];
   assert.ok(words.name&&words.description);assert.equal(fields[2].text,'ROBOT ATTACK');
   assert.ok(asset('public'+url).toString().includes('<title>'+words.name+'</title>'));
  }
  const spec=WEAPON_NEAR_FINAL_BY_ID[id].effectSpec;
  if(id.startsWith('weapon-base-radiant'))assert.equal(parseInt(cardTextFields(id,'en')[5].text),spec.baseDamage);
 }
});
function battle(){
 const roster=(prefix,offset)=>SUPPORT_CATALOG.slice(offset,offset+2).map((s,slot)=>({supportId:s.id,instanceId:prefix+slot,slot,rarita:'Leggendaria'}));
 return createFleetNextBattle({shipA:'N00',shipB:'R02',raritaA:'Leggendaria',raritaB:'Leggendaria',supportRosterA:roster('a',2),supportRosterB:roster('b',4),mode:'pvp',ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true,deckA:[],deckB:[],seed:251202,nowMs:1000});
}
function turn(b,ids,target){
 const who=b.turn;b.sides[who].hand=[...ids];
 const result=resolveFleetNextTurn(b,who,{pass:true,cards:ids.map((_,i)=>i),targetKind:'escort',targetId:target},b.turnStartedAtMs+20);assert.ok(result.ok,result.reason);
 return {result,flow:fleetResolutionSequence(result.events,ids,b,result)};
}
function shield(b,who){
 const s=b.sides[who],source='shield',id='nx-r02-03';
 s.defenses.push({source,id,hidden:false,untilPly:b.ply+2});
 s.protections.push({source,id,kind:'protect',remaining:1,target:'escort',escortSlot:0,untilPly:b.ply+2,placedPly:b.ply-1});
}
test('A defended prism strike redirects once with a Character. Reflected photons return the actual charges',()=>{
 for(const id of ['light-prism-deflector-rarity-l','weapon-design-20261126-radiant-fotoni-riflessi-rarity-l']){
  const b=battle();shield(b,'B');b.sides.A.commander={id:'gen-216',source:'gen-216',untilPly:b.ply+3};
  const {flow,result}=turn(b,[id],b.sides.B.escorts[0].id),a=flow.lightActions[0];
  assert.ok(flow.extraRevealIds.includes(id));assert.equal(a.phase,'attack');assert.equal(a.hits[0].defenseBlocked,true);
  if(a.kind==='deflector'){assert.equal(a.hits.length,2);assert.notEqual(a.hits[0].targetId,a.hits[1].targetId);assert.equal(a.hits[1].nominalDamage,72);}
  else {assert.equal(a.hits.length,1);assert.equal(a.energy,2);assert.equal(result.battle.sides.A.elementalCharges.radiant,2);}
 }
});
test('The weave protects the weakest living support; the incoming hit touches the veil before it breaks',()=>{
 const b=battle();b.sides.A.commander={id:'gen-216',source:'gen-216',untilPly:b.ply+3};
 b.sides.A.escorts[1].hp=86;
 const first=turn(b,['light-photon-weave-rarity-l'],b.sides.B.escorts[0].id),g=first.flow.lightActions[0];
 assert.equal(g.veil.amount,35);assert.equal(g.veil.targetId,b.sides.A.escorts[1].id);
 const second=turn(first.result.battle,['weapon-base-radiant-03-rarity-e'],g.veil.targetId),[hit,absorb]=lightSequence(second.result.events).actions;
 assert.equal(hit.who,'B');assert.equal(absorb.phase,'absorb');assert.equal(absorb.who,'A');assert.equal(absorb.amount,35);
 assert.equal(absorb.at,hit.at+lightContactMs[hit.kind]+70);
});
