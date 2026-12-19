import {hasTerrainFront} from './terrainRobotFronts.js';
import {hasSingleShotFront} from './singleShotFronts.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import integration from './fleetNext/approvedWeaponIntegration.json' with {type:'json'};
import {card,cardFacePath,cardDisplayFacePath,cardPreviewFacePath,weaponNextEvolution} from './fleetNext/rules.js';
import {NEXT_WEAPON_COLLECTION_CARDS} from './fleetNext/nextDeckLoadout.js';
import {SUPPORT_CATALOG} from './fleetNext/supportCatalog.js';
import {createFleetNextBattle,resolveFleetNextTurn} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {fleetResolutionSequence} from './fleetNext/turnPresentation.js';
import {fleetWeaponProjectiles,weaponVisualCards} from './maglioBattleVisuals.js';
import {cardTextSvgContents,localizedCardText} from './cardTextPresentation.js';

const earth=NEXT_WEAPON_COLLECTION_CARDS.filter(c=>c.elementId==='mineral');
const entries=new Map(integration.cards.filter(c=>c.elementId==='mineral').map(c=>[c.id,c]));
const asset=path=>readFileSync(new URL('../public'+path,import.meta.url));
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const guards=SUPPORT_CATALOG.slice(0,2).map((s,slot)=>({supportId:s.id,instanceId:'earth-test-'+slot,slot,rarita:'Leggendaria'}));
function game(withGuards=false){
 const b=createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Leggendaria',raritaB:'Leggendaria',
  supportRosterA:[],supportRosterB:withGuards?guards:[],mode:'pvp',ruleset:HP_SYNC_RULESET,deckA:[],deckB:[],seed:251202,nowMs:0});
 for(const side of Object.values(b.sides)){
  side.deck=Array(35).fill('energy-mineral');side.energyPile=Array(6).fill('energy-mineral');side.elementalCharges={mineral:6};
 }
 return b;
}
function play(before,cards=[],target={}){
 before.sides[before.turn].hand=[...cards];
 const selected=cards.map((id,index)=>({id,index,grade:1}));
 const result=resolveFleetNextTurn(before,before.turn,{pass:true,cards:selected.map(c=>c.index),...target},before.turnStartedAtMs+100);
 assert.equal(result.ok,true,result.reason);
 const flow=fleetResolutionSequence(result.events,selected,before,result);
 const shots=fleetWeaponProjectiles(flow.ordinaryEvents);
 return {result,shots,reveals:weaponVisualCards(shots,flow.ordinaryCards,flow.ordinaryEvents,flow.extraRevealIds)};
}
test('all 33 Earth variants resolve by collectible ID to their two HD faces and both language layers',()=>{
 assert.equal(earth.length,33);assert.equal(entries.size,33);
 assert.equal(new Set(earth.map(c=>c.weaponFamilyId||c.id)).size,10);
 for(const c of earth){
  const row=entries.get(c.id);assert.ok(row,c.id);assert.equal(card(c.id).id,c.id);
  // The original paired preview remains available for compatibility.
  const preview=hasSingleShotFront(c.id)||hasTerrainFront(c.id)?
   '/assets/fleet-weapon-fronts/robot-attack/preview/'+c.id+'.webp':cardPreviewFacePath(c.id);
  for(const [path,sha] of [[cardFacePath(c.id),row.robotAttack.frontSha256],[cardDisplayFacePath(c.id),row.robotAttack.baseSha256],[preview,row.robotAttack.previewSha256]]){
   assert.equal(digest(asset(path)),sha,c.id);
  }
  for(const locale of ['en','it']){
   const words=localizedCardText(c,locale);assert.ok(words.name && words.description);assert.equal(words.category,'ROBOT ATTACK');
   const path=cardTextSvgContents(c.id,locale).match(/href="([^"]+)"/)[1];assert.ok(path.endsWith('/'+locale+'/'+c.id+'.svg'));
   const svg=asset(path).toString();assert.ok(svg.includes('<title>'+words.name+'</title>'));assert.doesNotMatch(svg,/\bTBD\b|DA DEFINIRE/i);
  }
  const next=weaponNextEvolution(c.id);if(c.rarita==='Leggendaria')assert.equal(next,null);else assert.equal(next.evolutionOf,c.id);
  const {reveals,shots}=play(game(true),[c.id]);assert.ok(reveals.some(x=>x.id===c.id));assert.ok(shots.some(s=>s.cardId===c.id&&s.actualDamage>0),c.name);
 }
});
test('clamps follow the first target across turns, never retarget after its destruction; quartz hits once',()=>{
 const clamps=earth.filter(c=>c.effectSpec.weaponProfile?.slug==='stratal-clamp');
 const quartz=earth.filter(c=>c.effectSpec.weaponProfile?.slug==='quartz-fault-loom');
 assert.deepEqual(clamps.map(c=>{const p=c.effectSpec.weaponProfile;return [p.baseDamage,p.secondDamage];}),[[24,16],[34,22],[44,29]]);
 assert.deepEqual(quartz.map(c=>c.effectSpec.weaponProfile.baseDamage),[28,39,51]);
 for(const clamp of clamps){
  for(const destroyed of [false,true]){
   const b=game(true),[first,other]=b.sides.B.escorts;
   if(destroyed)first.hp=1;
   const start=play(b,[clamp.id],{targetKind:'escort',targetId:first.id});
   const pass=play(start.result.battle);const again=play(pass.result.battle,[],{targetKind:'escort',targetId:other.id});
   const repeats=again.shots.filter(s=>s.cardId===clamp.id&&s.fires);
   assert.equal(repeats.length,destroyed?0:1);if(!destroyed){assert.equal(repeats[0].targetId,first.id);assert.equal(repeats[0].nominalDamage,clamp.effectSpec.weaponProfile.secondDamage);}
  }
 }
 for(const c of quartz){const first=play(game(),[c.id]);assert.equal(first.shots.filter(s=>s.fires&&s.cardId===c.id).length,1);
  const second=play(play(first.result.battle).result.battle);assert.ok(!second.shots.some(s=>s.cardId===c.id));}
});
