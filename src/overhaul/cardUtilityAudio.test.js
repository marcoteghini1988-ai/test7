import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
 CARD_UTILITY_IDS,cardUtilityCueSpec,utilitySoundType,utilitySoundPlan,synthesizeUtilityCue,
 utilityCuesForEvents,utilityCuesForFx,playUtilityCueOnBus,requestUtilityHaptic,playUtilityJob,scheduleUtilityJobs
} from './cardUtilityAudio.js';
import {ENERGY_CARDS} from '../fleetNext/energyCards.js';
import {characterList} from '../fleetNext/launchCharacters.js';
import {FLEET_ELEMENT_IDENTITIES} from '../fleetNext/elementalAffinities.js';
import {createFleetNextBattle,resolveFleetNextTurn,playFleetCharacter} from '../fleetNext/combat.js';
import {HP_SYNC_RULESET} from '../fleetNext/hpSynchronization.js';
import {OVERHAUL_STRATEGY_CARDS} from './strategyCatalog.js';
import {strategySoundPlan} from './strategyAudio.js';
import {ALL_COUNTER_CARDS} from '../fleetNext/counterElementalCards.js';
import {unifiedCounterSoundType,unifiedCounterPitch,requestUnifiedCounterHaptic} from './counterUnifiedPresentation.js';
import {ELEMENTAL_TERRAIN_CARDS} from '../fleetNext/elementalTerrainCards.js';
import {terrainCueSpec} from './terrainCues.js';
import {ROBOT_CATALOG} from './robotBalance.js';
import {robotSoundPlan,robotHapticPlan} from './robotVfx.js';
const uniq=a=>new Set(a.map(JSON.stringify)).size;
const without=(x,...keys)=>Object.fromEntries(Object.entries(x).filter(([k])=>!keys.includes(k)));
test('66 utility cards have distinct actual sonic parameters and haptic signatures, not IDs',()=>{
 assert.equal(CARD_UTILITY_IDS.length,66);
 const p=CARD_UTILITY_IDS.map(id=>cardUtilityCueSpec(id));assert.equal(uniq(p.map(x=>without(x,'id','seed','vibration'))),66);assert.equal(uniq(p.map(x=>x.vibration)),66);
 for(const id of CARD_UTILITY_IDS){
  const phase=ENERGY_CARDS.some(c=>c.id===id)?'charge':'activate',spec=cardUtilityCueSpec(id,phase),type=utilitySoundType(id,phase);
  assert.equal(utilitySoundPlan(type).id,id);const data=synthesizeUtilityCue(spec,8000);
  assert.ok(data.length>600);assert.ok(data.some(v=>Math.abs(v)>.01));assert.ok(data.every(v=>Number.isFinite(v)&&Math.abs(v)<=.70));
  assert.equal(Math.abs(data[0]),0);
 }
 assert.equal(utilitySoundType('unknown-card','charge'),null);
 assert.equal(playUtilityCueOnBus(null,null,'unknown'),false);
 assert.equal(playUtilityCueOnBus(null,null,utilitySoundType('energy-plasma','charge')),true);
});
test('all existing categories now have one distinct actual cue parameter plan per active card',()=>{
 const strategies=OVERHAUL_STRATEGY_CARDS.map(c=>strategySoundPlan(c.id));
 assert.equal(strategies.length,95);assert.equal(uniq(strategies.map(p=>without(p,'haptic'))),95);assert.equal(uniq(strategies.map(p=>p.haptic)),95);
 const counters=ALL_COUNTER_CARDS.map(c=>{const e={family:c.counterFamily,phase:c.counterMode==='covered'?'reveal':'activate',cardId:c.id};return {type:unifiedCounterSoundType(e,{allowStaged:true}),pitch:unifiedCounterPitch(e),haptic:requestUnifiedCounterHaptic(e,{allowStaged:true,doc:{visibilityState:'hidden'},nav:{}}).pattern};});
 assert.ok(counters.length>=137);assert.ok(counters.every(p=>p.type&&p.haptic.length));assert.equal(uniq(counters.map(p=>[p.type,p.pitch])),counters.length);assert.equal(uniq(counters.map(p=>p.haptic)),counters.length);
 for(const phase of ['enter','exit']){
  const terrains=ELEMENTAL_TERRAIN_CARDS.map(c=>terrainCueSpec(c.id,phase));
  assert.equal(terrains.length,120);assert.equal(uniq(terrains.map(p=>without(p,'vibration'))),120);assert.equal(uniq(terrains.map(p=>p.vibration)),120);
 }
 assert.equal(ROBOT_CATALOG.length,310);
 assert.equal(uniq(ROBOT_CATALOG.map(c=>without(robotSoundPlan(c.id,'impact'),'key'))),310);
 assert.equal(uniq(ROBOT_CATALOG.map(c=>[robotHapticPlan(c.id,'launch'),robotHapticPlan(c.id,'impact')])),310);
 assert.deepEqual(robotHapticPlan('weapon-base-ionic-01','state').length,3);
 assert.notDeepEqual(without(robotSoundPlan('weapon-base-ionic-01','state'),'key'),without(robotSoundPlan('weapon-base-ionic-01','impact'),'key'));
});
function battle(ship='N00'){
 const b=createFleetNextBattle({shipA:ship,shipB:'C01',raritaA:'Leggendaria',raritaB:'Leggendaria',ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true,supportRosterA:[],supportRosterB:[],deckA:[],deckB:[],mode:'pvp',seed:32});
 for(const s of Object.values(b.sides)){s.hand=[];s.deck=Array(20).fill('gen-216');s.discard=[];}
 return b;
}
test('actual engine charge events activate all 40 Energy cues including legal Gravity Strategy 32',()=>{
 const gravity=ENERGY_CARDS.filter(c=>c.elementId==='gravity'),direct=ENERGY_CARDS.filter(c=>c.elementId!=='gravity');
 for(const c of direct){
  const ship=Object.keys(FLEET_ELEMENT_IDENTITIES).find(id=>FLEET_ELEMENT_IDENTITIES[id][0]===c.elementId)||Object.keys(FLEET_ELEMENT_IDENTITIES).find(id=>FLEET_ELEMENT_IDENTITIES[id].includes(c.elementId));
  const b=battle(ship);b.sides.A.hand=[c.id];const r=resolveFleetNextTurn(b,'A',{cards:[0],pass:true},1000);assert.equal(r.ok,true,c.id+': '+r.reason);
  assert.deepEqual(utilityCuesForEvents(r.events).map(j=>[j.id,j.phase]),[[c.id,'charge']]);
 }
 const b=battle();b.sides.A.hand=['strategy-32'];b.sides.A.deck=[...gravity.map(c=>c.id),'gen-216',...b.sides.A.deck];
 const r=resolveFleetNextTurn(b,'A',{cards:[0],pass:true},1000);assert.equal(r.ok,true,r.reason);
 assert.deepEqual(utilityCuesForEvents(r.events).map(j=>j.id),gravity.map(c=>c.id));
});
test('all 26 Character actual committed direct activations route their own cue',()=>{
 for(const c of characterList){const b=battle();b.sides.A.hand=[c.id];const r=playFleetCharacter(b,'A',0,{},1000);
  assert.equal(r.ok,true,c.id);const jobs=utilityCuesForEvents(r.events,{directCharacter:true});assert.ok(jobs.some(j=>j.id===c.id&&j.phase==='activate'),c.id);
 }
});
test('real Generator event spends physical IDs once and cues actual cards not fictional charges',()=>{
 const b=battle('C01'),ids=['energy-plasma','energy-plasma-r'];
 b.sides.A.energyPile=[ids[0],{id:ids[1],elementId:'plasma',remaining:2}];b.sides.A.elementalCharges={plasma:3};
 const r=resolveFleetNextTurn(b,'A',{cards:[],pass:false,activateElemental:true,targetKind:'part',targetId:'weapons'},1000);assert.equal(r.ok,true,r.reason);
 const jobs=utilityCuesForEvents(r.events).filter(j=>j.phase==='spend');assert.deepEqual(jobs.map(j=>j.id),ids);
});
test('event routing does not leak private cards, trigger from hover or duplicate spent/nonspent contributions',()=>{
 const events=[
  {kind:'energy-charge',who:'B',cardId:'energy-ionic-l',privateTo:'B'},
  {kind:'energy-charge',who:'A',cardId:'energy-ionic-l'},
  {kind:'generator-shot',who:'A',spentEnergyIds:['energy-plasma','energy-plasma'],energyContributions:[{cardId:'energy-plasma',consumed:1}]},
  {kind:'weapon-shot',who:'A',cardId:'weapon-base-ionic-01',energyContributions:[{cardId:'energy-ionic-r',consumed:1},{cardId:'energy-ionic-e',consumed:0}]},
  {kind:'counter-effect',who:'B',cardId:'counter-t09-l',family:'T09',phase:'apply',action:'energy-transfer',triggerCardId:'energy-gravity-l'},
  {kind:'strategy',who:'A',cardId:'strategy-38-l',ids:['energy-ionic-e']}
 ];
 const jobs=utilityCuesForEvents(events,{selectedCards:['character-general-01']});assert.deepEqual(jobs.map(j=>j.id),['energy-ionic-l','energy-plasma','energy-plasma','energy-ionic-r','energy-gravity-l','energy-ionic-e']);
 assert.deepEqual(jobs.map(j=>j.phase),['charge','spend','spend','spend','transfer','discard']);
 assert.equal(utilityCuesForEvents([],{selectedCards:['energy-plasma','character-general-01']}).length,0);
 const timed=utilityCuesForFx({events:[events[1]],ordinaryCards:[{id:'energy-ionic-l'}]});assert.equal(timed[0].atMs,900);
});
test('preferences, visibility, gesture and lifecycle prevent stale or unwanted sound/vibration',()=>{
 let called=0,sound=0;const nav={vibrate:p=>{called++;return true;},userActivation:{hasBeenActive:true}},doc={visibilityState:'visible'},storage={getItem:()=>null},type=utilitySoundType('energy-plasma-l','charge');
 assert.equal(requestUtilityHaptic(type,{nav,doc,storage}).status,'requested');assert.equal(called,1);
 assert.equal(requestUtilityHaptic(type,{nav,doc:{visibilityState:'hidden'},storage}).status,'hidden');
 assert.equal(requestUtilityHaptic(type,{nav:{...nav,userActivation:{hasBeenActive:false}},doc,storage}).status,'needs-activation');
 assert.equal(requestUtilityHaptic(type,{nav,doc,storage:{getItem:k=>k==='eclissi_haptics_enabled'?'false':null}}).status,'muted');
 const playSound=()=>sound++,job={type,who:'A',phase:'charge'};
 const muted=playUtilityJob(job,{playSound,nav,doc,storage:{getItem:k=>k==='eclissi_muted_sfx'?'true':null}});assert.equal(muted.audio,false);assert.equal(muted.haptic.status,'requested');
 assert.equal(sound,0);assert.equal(called,2);
 const callbacks=new Map(),setTimer=(fn,ms)=>{callbacks.set(ms,fn);return ms;},clearTimer=ms=>callbacks.delete(ms);
 const cleanup=scheduleUtilityJobs([{...job,atMs:120}],{playSound,nav,doc,storage,setTimer,clearTimer});assert.equal(callbacks.size,1);cleanup();assert.equal(callbacks.size,0);assert.equal(sound,0);
 scheduleUtilityJobs([{...job,atMs:0}],{playSound,nav,doc,storage,setTimer,clearTimer});assert.equal(sound,1);assert.equal(called,3);
});
