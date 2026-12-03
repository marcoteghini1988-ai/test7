import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {createFleetNextBattle,resolveFleetNextTurn} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {binariaArt,binariaLines} from './fleetNext/binaria.js';
import {supportDefinition} from './fleetNext/supportCatalog.js';
import {supportWeaponCardBoost,supportSpecialBoost,supportNormalBoost} from './fleetNext/supportAbilities.js';
import {describeEscortEffect} from './fleetNext/simpleEffects.js';
import {escortArtwork,fusedEscortArtwork} from './fleetBattleModels.js';

const id='support-model-r01';
const team=rarita=>[{supportId:id,rarita,slot:0,instanceId:'bison'},
 {supportId:'support-model-c01',rarita:'Leggendaria',slot:1,instanceId:'guard'}];
const setup=rarita=>createFleetNextBattle({
 shipA:'L04',shipB:'L04',raritaA:'Leggendaria',raritaB:'Leggendaria',
 deckA:Array(18).fill('energy-ionic'),deckB:Array(18).fill('energy-ionic'),
 supportRosterA:team(rarita),supportRosterB:team('Leggendaria'),
 newGeneratorCombat:true,strategicNoDeterioration:true,mode:'pvp',ruleset:HP_SYNC_RULESET,seed:8,nowMs:0
});
test('Binary Armory: approved HP, text, both views and live Robot Attack damage',()=>{
 assert.equal(supportDefinition(id).visualPlaceholder,false);
 for(const [rarity,hp,percent,damage] of [
  ['Rara',96,50,56],['Epica',125,75,65],['Leggendaria',174,100,74]
 ])for(const silent of [false,true]){
  const b=setup(rarity),s=b.sides.A,e=s.escorts[0];
  assert.equal(e.maxHp,hp);
  assert.equal(e.element,'metallic');
  assert.equal(escortArtwork(e,'player'),binariaArt(rarity,'rear'));
  assert.equal(escortArtwork(e,'enemy'),binariaArt(rarity,'front'));
  for(const v of ['base','front','rear'])assert.ok(existsSync('public'+binariaArt(rarity,v)));
  for(const it of [false,true])assert.ok(binariaLines(rarity,it).join(' ').includes(percent+'%'));
  assert.ok(describeEscortEffect(e).includes(percent+'%'));
  if(silent)e.silencedUntilPly=b.ply+2;
  assert.equal(supportNormalBoost(s,100,b.ply),100);
  assert.equal(supportSpecialBoost(s,100,b.ply),100);
  s.hand[0]='weapon-designed-metallic-artiglieria-schegge';
  const r=resolveFleetNextTurn(b,'A',{cards:[0],targetKind:'escort',targetId:b.sides.B.escorts[0].id},100);
  assert.ok(r.ok,r.reason);
  assert.equal(174-r.battle.sides.B.escorts[0].hp,silent?37:damage);
 }
});
test('Twin Charge: disabled supports, mixed rarities, order and legendary fusion cap',()=>{
 const s=setup('Rara').sides.A,e=s.escorts[0];
 const boost=(...escorts)=>supportWeaponCardBoost({...s,escorts},100,1);
 for(const state of [{hp:0},{destroyed:true},{linked:false},{disabledUntilPly:2},{jammedUntilPly:2}])
  assert.equal(boost({...e,...state}),100);
 const epic={...e,supportRarity:'Epica'};
 assert.equal(boost(e,epic),200);
 assert.equal(boost(epic,e),200);
 const fusion={...s.escorts[1],fused:true,fusionModelIds:['C01','R01'],
  supportSkillIds:['last-shield','weapon-double']};
 assert.equal(fusedEscortArtwork(fusion,'enemy'),binariaArt('Leggendaria','front'));
 assert.equal(boost(fusion),200);
 assert.equal(boost(fusion,{...e,supportRarity:'Leggendaria'}),250);
});
