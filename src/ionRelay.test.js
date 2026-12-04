import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {createFleetNextBattle,resolveFleetNextTurn} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {generatorAttackPreview,commitGeneratorFiring,generatorCardCount} from './fleetNext/motherGeneratorBalance.js';
import {relayArt} from './fleetNext/ionRelay.js';
import {supportDefinition} from './fleetNext/supportCatalog.js';
import {escortArtwork,fusedEscortArtwork} from './fleetBattleModels.js';

const id='support-model-r02',energy='energy-ionic',last=energy+'-l';
const team=(...rarities)=>rarities.map((rarita,slot)=>({supportId:id,rarita,slot,instanceId:'wolf'+slot}));
function battle(...rarities){
 const b=createFleetNextBattle({shipA:'L04',shipB:'L04',raritaA:'Leggendaria',raritaB:'Leggendaria',
  deckA:Array(16).fill(energy),deckB:Array(16).fill(energy),
  supportRosterA:team(...rarities),supportRosterB:team('Leggendaria'),
  newGeneratorCombat:true,strategicNoDeterioration:true,mode:'pvp',ruleset:HP_SYNC_RULESET,seed:8,nowMs:0});
 const s=b.sides.A;
 s.energyPile=[energy,{id:last,remaining:2,elementId:'ionic'},energy,energy];
 s.elementalCharges={ionic:5};s.discard=[last];
 return b;
}
const fire=s=>commitGeneratorFiring(s,generatorAttackPreview(s,true),0);
test('Ion Relay: full turn, approved art, HP and recovery without duplicating a spent card',()=>{
 assert.equal(supportDefinition(id).visualPlaceholder,false);
 for(const [r,hp,to] of [['Rara',96,null],['Epica',125,'hand'],['Leggendaria',174,'slot']]){
  const b=battle(r),e=b.sides.A.escorts[0];
  assert.equal(e.maxHp,hp);assert.equal(e.element,'ionic');
  for(const view of ['base','front','rear'])assert.ok(existsSync('public'+relayArt(r,view)));
  assert.equal(escortArtwork(e,'player'),relayArt(r,'rear'));
  assert.equal(escortArtwork(e,'enemy'),relayArt(r,'front'));
  const res=resolveFleetNextTurn(b,'A',{cards:[],activateElemental:true,
   targetKind:'escort',targetId:b.sides.B.escorts[0].id},100);
  assert.ok(res.ok,res.reason);
  const shot=res.events.find(v=>v.kind==='generator-shot'),s=res.battle.sides.A;
  assert.equal(shot.spentPhysicalCards,4);
  assert.equal(shot.coolingOwnTurns,1);
  assert.equal(shot.relayRecovery?.destination??null,to);
  assert.equal(s.hand.filter(v=>v===last).length,to==='hand'?1:0);
  assert.equal(s.discard.filter(v=>v===last).length,to?1:2);
  assert.equal(generatorCardCount(s),to==='slot'?1:0);
  assert.equal(s.elementalCharges.ionic||0,to==='slot'?2:0);
 }
});
test('Only the best active relay applies, including a fused partner',()=>{
 for(const pair of [['Epica','Leggendaria'],['Leggendaria','Epica'],['Leggendaria','Leggendaria']]){
  const s=battle(...pair).sides.A;
  assert.equal(fire(s).recovery.destination,'slot');
  assert.equal(s.energyPile.length,1);assert.ok(!s.hand.includes(last));
  assert.equal(fire(s),null);
 }
 for(const status of [{hp:0},{destroyed:true},{linked:false},{disabledUntilPly:1},{jammedUntilPly:1},{silencedUntilPly:1}]){
  const s=battle('Leggendaria','Epica').sides.A;
  Object.assign(s.escorts[0],status);
  assert.equal(fire(s).recovery.destination,'hand');
 }
 const s=battle('Rara').sides.A;
 const fusion=Object.assign(s.escorts[0],{fused:true,shipModelId:'C01',
  fusionModelIds:['C01','R02'],supportSkillIds:['last-shield','energy-discount']});
 assert.equal(fusedEscortArtwork(fusion,'player'),relayArt('Leggendaria','rear'));
 assert.equal(fire(s).recovery.destination,'slot');
});
test('No recovery on a quick shot, stale reservation, inactive support or legacy rules',()=>{
 const s=battle('Leggendaria').sides.A,preview=generatorAttackPreview(s,true);
 s.energyPile.pop();s.elementalCharges.ionic--;
 const quick=commitGeneratorFiring(s,preview);
 assert.equal(quick.tier,'quick');assert.equal(quick.recovery,null);
 for(const legacy of [true,false]){
  const s=battle('Leggendaria').sides.A;
  if(legacy)s.newGeneratorCombat=false;else s.escorts[0].hp=0;
  const shot=fire(s);
  assert.equal(shot.coolingOwnTurns,2);assert.equal(shot.recovery,null);
 }
});
