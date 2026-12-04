import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {createFleetNextBattle,resolveFleetNextTurn} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {nebulaArt} from './fleetNext/nebulaShield.js';
import {supportDefinition} from './fleetNext/supportCatalog.js';
import {protectedTerrainModifier,terrainImmunity} from './fleetNext/supportAbilities.js';
import {escortArtwork,fusedEscortArtwork} from './fleetBattleModels.js';

const id='support-model-e01',energy='energy-ionic';
function battle(r,terrain='T05'){
 const b=createFleetNextBattle({shipA:'L04',shipB:'L04',raritaA:'Leggendaria',raritaB:'Leggendaria',
  deckA:Array(16).fill(energy),deckB:Array(16).fill(energy),
  supportRosterA:[{supportId:id,rarita:r,slot:0,instanceId:'shield'}],
  supportRosterB:[{supportId:'support-model-r01',rarita:'Leggendaria',slot:0,instanceId:'bison'}],
  newGeneratorCombat:true,strategicNoDeterioration:true,mode:'pvp',ruleset:HP_SYNC_RULESET,seed:8,nowMs:0});
 b.sides.A.energyPile=[energy,energy];b.sides.A.elementalCharges={ionic:2};
 b.terrain={id:terrain,source:'boss_override',expiresPly:null};
 return b;
}
test('Nebula Shield: both approved grades, collection and battle views',()=>{
 assert.equal(supportDefinition(id).visualPlaceholder,false);
 for(const [r,hp] of [['Epica',147],['Leggendaria',204]]){
  const e=battle(r).sides.A.escorts[0];
  assert.equal(e.maxHp,hp);assert.equal(e.element,'cryogenic');
  for(const view of ['base','front','rear'])assert.ok(existsSync('public'+nebulaArt(r,view)));
  assert.equal(escortArtwork(e,'player'),nebulaArt(r,'rear'));
  assert.equal(escortArtwork(e,'enemy'),nebulaArt(r,'front'));
 }
});
test('Mother quick shot in a full turn: debris penalty, immunity, reversal and normal bonus',()=>{
 const power=[];
 for(const [r,t,n] of [[null,'T05',-1],['Epica','T05',0],['Leggendaria','T05',1],
   ['Epica','T02',1],['Leggendaria','T02',1]]){
  const b=battle(r||'Epica',t);
  if(!r)b.sides.A.escorts[0].disabledUntilPly=99;
  const result=resolveFleetNextTurn(b,'A',{cards:[],activateElemental:true,
   targetKind:'escort',targetId:b.sides.B.escorts[0].id},100);
  assert.ok(result.ok,result.reason);
  const shot=result.events.find(e=>e.kind==='impact'&&e.who==='A');
  assert.equal(shot.terrainBonus,n);
  power.push(shot.power);
 }
 assert.deepEqual(power.map(p=>p-power[1]),[-1,0,1,1,1]);
});
test('Only one active Legendary reversal, also as fusion partner, never for Robot Attacks',()=>{
 const b=battle('Leggendaria'),s=b.sides.A,e=s.escorts[0];
 const raw=Object.freeze({value:-20});
 const value=(mother=true)=>protectedTerrainModifier(raw,s,b.ply,mother).value;
 assert.equal(protectedTerrainModifier(raw,b.sides.B,b.ply).value,-20);
 assert.equal(value(false),0);
 s.escorts.push({...e});assert.equal(value(),20);
 s.escorts.pop();
 for(const status of [{destroyed:true},{linked:false},{hp:0},{jammedUntilPly:99},{silencedUntilPly:99}]){
  s.escorts=[{...e,...status}];assert.equal(value(),-20);
  assert.equal(terrainImmunity(s,b.ply),false);
 }
 const fusion={...b.sides.B.escorts[0],fused:true,fusionModelIds:['R01','E01'],
  supportSkillIds:['weapon-double','terrain-immunity']};
 s.escorts=[fusion];
 assert.equal(value(),20);
 assert.equal(fusedEscortArtwork(fusion,'player'),nebulaArt('Leggendaria','rear'));
 assert.equal(terrainImmunity(s,b.ply),true);
});
