import test from 'node:test';import assert from 'node:assert/strict';
import * as T from 'three';
import {createFleetNextBattle,resolveFleetNextTurn} from '../../src/fleetNext/combat.js';
import {HP_SYNC_RULESET} from '../../src/fleetNext/hpSynchronization.js';
import {supportModelIdFor} from '../../src/fleetNext/supportCatalog.js';
import {strategyPresentationEvents,strategyPresentationPlan} from '../../src/overhaul/strategyVfx.js';
import {createStrategyMeshCue} from '../../src/overhaul/strategyMeshes.js';
const opposite=x=>x==='A'?'B':'A';
const anchors={mother:s=>[225,s==='A'?550:250],escort:(s,i)=>[i?350:100,s==='A'?550:250],slot:(s,i)=>[200+i*20,s==='A'?620:180]};
function battle(){const b=createFleetNextBattle({shipA:'N00',shipB:'N00',raritaA:'Leggendaria',raritaB:'Leggendaria',supportRosterA:[{id:supportModelIdFor('N00'),instanceId:'legacy-test',slot:0,rarita:'Leggendaria'}],supportRosterB:[{id:supportModelIdFor('N00'),instanceId:'legacy-test',slot:0,rarita:'Leggendaria'}],deckA:[],deckB:[],ruleset:HP_SYNC_RULESET,mode:'pvp',seed:721,nowMs:0});for(const s of Object.values(b.sides)){s.hand=[];s.deck=Array(12).fill('gen-216');s.discard=[];s.escorts[0].hp=160;s.escorts[0].maxHp=160;s.escorts[0].supportObservedHp=160;}return b;}
function run(b,who,id,extra={}){b.turn=who;b.sides[who].hand=[id];const r=resolveFleetNextTurn(b,who,{cards:[0],pass:true,...extra},b.turnStartedAtMs);assert(r.ok,r.reason);return r;}
for(const who of ['A','B']){
 for(const id of ['atk-siphon-e','atk-siphon-l'])test(who+' actual '+id+' maps all donor/impact IDs into genuine 3D cue',()=>{const r=run(battle(),who,id);const [e]=strategyPresentationEvents(r.events).filter(e=>e.cardId===id);assert.equal(e.kind,'siphon-strike');assert(e.totalSacrificed>0);const p=strategyPresentationPlan(e,opposite(who));assert.deepEqual(p.donors,e.sacrifices);assert.deepEqual(p.impacts,e.targets);assert(p.profile.utilityAudio);const cue=createStrategyMeshCue(T,p,anchors);assert(cue.group.children.length>3);for(const t of [.3,.65,.8]){cue.update(t);assert(cue.group.visible);}cue.dispose();});
 test(who+' true Fusion Denial reveal only once and animated cancelled real escort',()=>{const first=run(battle(),who,'trap-fusion-denial');const r=run(first.battle,opposite(who),'fusion-ship-c01',{fusionSlot:0});const [e]=strategyPresentationEvents(r.events).filter(e=>e.cardId==='trap-fusion-denial');assert(e);assert.equal(e.escortSlot,0);assert.equal(e.blockedCardId,'fusion-ship-c01');const p=strategyPresentationPlan(e,opposite(who));assert(p.profile.utilityAudio&&p.profile.suppressCardReveal);assert.equal(p.escortSlot,0);assert.equal(p.blockedFusion,'fusion-ship-c01');const cue=createStrategyMeshCue(T,p,anchors);assert(cue.group.children.length>=3);cue.update(.6);cue.dispose();assert(!r.events.some(e=>e.kind==='fusion'));});
}
test('No visual for unsuccessful or unconfirmed utility events',()=>{assert.equal(strategyPresentationEvents([{kind:'card',cardId:'atk-siphon-l'},{kind:'siphon-strike',cardId:'atk-siphon-l',totalSacrificed:0},{kind:'trap-reveal',cardId:'trap-fusion-denial'}]).length,0);});
