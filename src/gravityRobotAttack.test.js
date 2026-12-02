import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import registry from './fleetNext/approvedWeaponIntegration.json' with {type:'json'};
import {CURRENT_WEAPON_CARDS} from './fleetNext/weaponRarityEvolutions.js';
import {card,cardFacePath,cardDisplayFacePath} from './fleetNext/rules.js';
import {cardTextSvgContents,localizedCardText,hasCardTextLayer} from './cardTextPresentation.js';
import {gravityEffectKinds,gravityFamily} from './gravityBattleSequence.js';
import {fleetResolutionSequence} from './fleetNext/turnPresentation.js';
import {weaponEffectProfile,weaponVisualCards,fleetWeaponProjectiles,weaponShotStartMs} from './maglioBattleVisuals.js';
import {createFleetNextBattle,resolveFleetNextTurn} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
const mortar='weapon-designed-plasma-mortaio-magmatico';
const imploder='weapon-design-20261126-gravity-implosore-singolarita';
const gravity=CURRENT_WEAPON_CARDS.filter(c=>c.elementId==='gravity');
const bytes=path=>readFileSync(new URL('../public'+path,import.meta.url));
function play(before,ids){
 before.sides[before.turn].hand=[...ids];
 const selected=ids.map((id,index)=>({id,index,grade:1}));
 const result=resolveFleetNextTurn(before,before.turn,{pass:true,cards:selected.map(c=>c.index)},before.turnStartedAtMs+100);
 assert.equal(result.ok,true,result.reason);
 const flow=fleetResolutionSequence(result.events,selected,before,result);
 return {result,flow};
}
test('all 22 Gravity cards resolve the approved faces, both text engravings and eight battle effects',()=>{
 assert.equal(gravity.length,22);assert.equal(new Set(gravity.map(c=>c.weaponFamilyId||c.id)).size,8);
 for(const c of gravity){const entry=registry.cards.find(row=>row.id===c.id),paths=[cardFacePath(c.id),cardDisplayFacePath(c.id)];
  assert.ok(hasCardTextLayer(c.id));assert.equal(weaponEffectProfile(c.id).approved,true);
  assert.equal(weaponEffectProfile(c.id).kind,gravityEffectKinds[gravityFamily(c.id)-1]);
  for(const [i,digest] of [entry.robotAttack.frontSha256,entry.robotAttack.baseSha256].entries())assert.equal(createHash('sha256').update(bytes(paths[i])).digest('hex'),digest);
  for(const lang of ['en','it']){const text=localizedCardText(card(c.id),lang);assert.equal(text.category,'ROBOT ATTACK');assert.ok(text.name&&text.description);
   const src=cardTextSvgContents(c.id,lang).match(/href="([^"]+)"/)[1];assert.ok(src.endsWith('/'+lang+'/'+c.id+'.svg'));assert.match(bytes(src).toString(),/viewBox="0 0 3072 4608"/);
  }
 }
});
test('the same placements and rotation used by Fire precede Gravity, including stored attacks and both rarities',()=>{
 for(const [suffix,bonus] of [['',1.2],['-rarity-l',1.3]]){
  const id=imploder+suffix,b=createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Leggendaria',raritaB:'Leggendaria',mode:'pvp',ruleset:HP_SYNC_RULESET,supportRosterA:[],supportRosterB:[],deckA:[],deckB:[],seed:251202,nowMs:0});
  const hp=b.sides.B.ships[0].hp;let {result,flow}=play(b,[id,mortar]);
  let shots=fleetWeaponProjectiles(flow.ordinaryEvents),entrances=weaponVisualCards(shots,flow.ordinaryCards,flow.ordinaryEvents,flow.extraRevealIds);
  assert.deepEqual(entrances.map(c=>c.id),[id,mortar]);assert.deepEqual(flow.ordinaryCards.map(c=>c.index),[0,1]);assert.equal(flow.gravityOffset,weaponShotStartMs(2));
  assert.equal(shots.length,0);assert.equal(flow.gravityActions[0].absorbedElement,'plasma');assert.equal(result.battle.sides.B.ships[0].hp,hp);
  const next=play(result.battle,[]);({result,flow}=play(next.result.battle,[]));
  assert.deepEqual(flow.gravityActions.map(a=>a.type),['absorb','release']);const release=flow.gravityActions.at(-1);
  assert.equal(release.nominalDamage,Math.round(release.storedDamage*bonus));assert.equal(result.battle.sides.B.ships[0].hp,hp-release.actualDamage);
  assert.equal(flow.durationMs,flow.gravityOffset+flow.gravityActions.reduce((ms,a)=>ms+a.duration,0));
 }
});
