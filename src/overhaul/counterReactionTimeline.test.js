import test from 'node:test';
import assert from 'node:assert/strict';
import {createFleetNextBattle,resolveFleetNextTurn} from '../fleetNext/combat.js';
import {HP_SYNC_RULESET} from '../fleetNext/hpSynchronization.js';
import {stageRemainderEntry} from './counterRemainderRules.js';
import {splitImmediateCounterVisualPhases} from './counterReactionTimeline.js';
import {fleetWeaponProjectiles} from '../maglioBattleVisuals.js';
import {fleetResolutionSequence} from '../fleetNext/turnPresentation.js';
for(const who of ['A','B'])test(who+' actual T17 reveal separates incoming shot and real legal reaction',()=>{
 const owner=who==='A'?'B':'A',id='weapon-base-mineral-01';
 const b=createFleetNextBattle({shipA:'N00',shipB:'N00',raritaA:'Leggendaria',raritaB:'Leggendaria',supportRosterA:[],supportRosterB:[],ruleset:HP_SYNC_RULESET,mode:'pvp',deckA:[],deckB:[],seed:1717,nowMs:0,newGeneratorCombat:true,strategicNoDeterioration:true});
 b.turn=who;b.ply=1;for(const s of Object.values(b.sides)){s.hand=[];s.deck=Array(35).fill('strategy-01');s.ships[0].hp=5000;s.ships[0].maxHp=5000;}
 b.sides[who].hand=[id];b.sides[owner].hand=[id];const d=stageRemainderEntry('counter-t17-e','test',owner,0);b.sides[owner].defenses=[d];b.sides[owner].defenseSlots=[d.id];
 const r=resolveFleetNextTurn(b,who,{cards:[0],pass:false,targetKind:'part',targetId:'weapons',partId:'weapons'},1000);assert.ok(r.ok,r.reason);
 const split=splitImmediateCounterVisualPhases(r.events);assert.equal(split.reactions.length,1);
 const a=split.reactions[0];assert.equal(a.reveal.triggerCardId,undefined);assert.equal(a.confirmed.triggerCardId,id);
 assert.ok(fleetWeaponProjectiles(split.ordinary).some(s=>s.who===who));
 assert.ok(!fleetWeaponProjectiles(split.ordinary).some(s=>s.who===owner));
 assert.ok(fleetWeaponProjectiles(a.events).some(s=>s.who===owner));
 assert.ok(fleetResolutionSequence([a.reveal],[],b,r).counterActions.length);
});
test('unconfirmed public reveal and private events cannot leak a reaction hand card',()=>{
 const reveal={kind:'counter-effect',family:'T17',phase:'reveal',afterHit:true,who:'B',cardId:'counter-t17-e'};
 const result=splitImmediateCounterVisualPhases([reveal,{kind:'notice',privateTo:'B',triggerCardId:'secret'}]);
 assert.equal(result.reactions.length,0);assert.equal(result.ordinary[0],reveal);
});
