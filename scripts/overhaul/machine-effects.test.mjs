import test from 'node:test';import assert from 'node:assert/strict';
import {fleet3DCues,MOTHER_ABILITY_IDS,SUPPORT_SKILL_BY_MODEL,machineTailMs} from '../../src/fleet3dAbilityCues.js';
import {createFleetNextBattle,resolvePreparedFleetTurn} from '../../src/fleetNext/combat.js';
import {HP_SYNC_RULESET} from '../../src/fleetNext/hpSynchronization.js';
import {machineSoundPlan,synthesizeMachineCue,requestMachineHaptic} from '../../src/overhaul/machineAudio.js';
import {MACHINE_MOTIFS} from '../../src/overhaul/machineVfx.js';
test('All fifteen generator attacks from both sides carry committed actual impact targets',()=>{
 for(const w of ['A','B'])for(const id of MOTHER_ABILITY_IDS){
  const b=createFleetNextBattle({shipA:w==='A'?id:'N00',shipB:w==='B'?id:'C01',raritaA:w==='A'&&id.startsWith('S')?'Comune':'Leggendaria',raritaB:w==='B'&&id.startsWith('S')?'Comune':'Leggendaria',supportRosterA:[],supportRosterB:[],deckA:[],deckB:[],ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,seed:1717,nowMs:0});
  b.turn=w;const s=b.sides[w],el=s.ships[0].element;s.hand=['energy-'+el,'energy-'+el];const r=resolvePreparedFleetTurn(b,w,{cards:[0,1],pass:false,activateElemental:true,targetKind:'part',targetId:'weapons',partId:'weapons'},1000);
  assert.equal(r.ok,true,r.reason);const q=fleet3DCues(r.events,b).find(x=>x.kind==='generator'),impact=r.events.find(x=>x.kind==='impact'&&!x.independentWeaponShot);
  assert.equal(q.model,id);assert.equal(q.who,w);assert.equal(q.targetWho,w==='A'?'B':'A');assert.deepEqual(q.targets,impact.targets);assert.ok(q.targets[0].damage>0);assert.equal(machineTailMs(r.events),1900);
 }
 assert.equal(new Set(Object.values(MACHINE_MOTIFS)).size,15);
});
test('No secret event leaks or false damage inferred from a blocked attack',()=>{
 const b={sides:{A:{ships:[{id:'N00'}]}}};const es=[{who:'A',kind:'generator-shot',nominalDamage:60,generatorTier:'quick'},{who:'A',kind:'impact',targetId:'weapons',targetKind:'part',targets:[]},{who:'A',privateTo:'A',kind:'support-poison'}];
 const q=fleet3DCues(es,b);assert.equal(q.length,1);assert.equal(q[0].blocked,true);assert.deepEqual(q[0].targets,[]);
 assert.equal(fleet3DCues([{who:'A',kind:'support-poison',supportId:'support-model-l02'}],b)[0].kind,'poison-cast');
 assert.equal(fleet3DCues([{who:'A',kind:'support-sacrifice',damage:0}],b)[0].amount,0);
});
test('Twenty-eight model-specific PCM signatures and haptic controls; never claim physical vibration',()=>{
 const ids=[...MOTHER_ABILITY_IDS.map(id=>'mother-'+id),...Object.keys(SUPPORT_SKILL_BY_MODEL).map(id=>'support-'+id)];const signatures=new Set();for(const id of ids){
  const type='machine-'+id+'-ability',p=machineSoundPlan(type);assert.ok(p);const pcm=synthesizeMachineCue(p,12000);assert.ok(pcm.channels.every(a=>a.every(Number.isFinite)));let sum=0;for(let x of pcm.channels[0])sum+=x*x;assert.ok(sum>.0001);signatures.add(sum.toFixed(5));
  const pattern=[];const h=requestMachineHaptic(type,{nav:{userActivation:{hasBeenActive:true},vibrate:x=>{pattern.push(...x);return true;}},doc:{visibilityState:'visible'},storage:{getItem:()=>null}});
  assert.equal(h.status,'requested');assert.equal(h.physicalVerified,false);assert.deepEqual(pattern,p.pattern);
  assert.equal(requestMachineHaptic(type,{nav:{vibrate:()=>{throw Error('no')}},doc:{visibilityState:'visible'},storage:{getItem:()=> 'false'}}).status,'muted');
 }assert.equal(signatures.size,28);
});
