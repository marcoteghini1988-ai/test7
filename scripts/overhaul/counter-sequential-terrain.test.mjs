import assert from 'node:assert/strict';
import {createFleetNextBattle,playImmediateFleetCard} from '../../src/fleetNext/combat.js';
import {HP_SYNC_RULESET} from '../../src/fleetNext/hpSynchronization.js';
import {stageRemainderEntry} from '../../src/overhaul/counterRemainderRules.js';
const grades='crel',rows=[];
for(const previous of [null,'ET-IONIC-ATT-C'])for(const who of ['A','B'])for(const id of ['counter-t06-l',...Array.from(grades,g=>'counter-t21-terrain-'+g)])for(const g of grades){
 const foe=who==='A'?'B':'A',target='ET-PLASMA-ATT-'+g.toUpperCase();
 const b=createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Leggendaria',raritaB:'Leggendaria',deckA:[],deckB:[],supportRosterA:[],supportRosterB:[],ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,seed:1717,nowMs:0});
 if(previous)b.terrain={id:previous,cardId:previous,source:'player',owner:who,expiresPly:null};
 b.turn=who;b.ply=1;b.sides[who].hand=[target];
 for(const s of Object.values(b.sides))s.deck=Array(16).fill('strategy-01');
 const d=stageRemainderEntry(id,'audit',foe,0);
 b.sides[foe].defenses=[d];b.sides[foe].defenseSlots=[id];
 const r=playImmediateFleetCard(b,who,0,{},1000);
 assert.ok(r.ok,r.reason);
 const fired=r.events.some(e=>e.cardId===id&&e.action==='activation-cancel'),expected=(id!=='counter-t06-l'||!!previous)&&grades.indexOf(g)<=grades.indexOf(id.at(-1));
 assert.equal(fired,expected,JSON.stringify({previous,who,id,target,fired,expected}));
 if(fired){assert.ok(r.battle.sides[who].discard.includes(target));assert.equal(r.battle.terrain?.cardId,b.terrain?.cardId);}
 else{assert.equal(r.battle.terrain?.cardId,target);assert.ok(r.battle.sides[foe].defenses.some(x=>x.id===id));}
 rows.push({previous,who,id,target,fired});
}
assert.equal(rows.length,80);
