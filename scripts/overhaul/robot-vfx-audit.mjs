import {createFleetNextBattle,resolveFleetNextTurn} from '../../src/fleetNext/combat.js';
import {HP_SYNC_RULESET} from '../../src/fleetNext/hpSynchronization.js';
import {fleetResolutionSequence} from '../../src/fleetNext/turnPresentation.js';
import {fleetWeaponProjectiles} from '../../src/maglioBattleVisuals.js';
import {robotJobsForFx} from '../../src/overhaul/robotVfx.js';
import {ROBOT_CATALOG,robotPlan} from '../../src/overhaul/robotBalance.js';
import {writeFileSync} from 'node:fs';
const rows=[];
for(const c of ROBOT_CATALOG){
 const b=createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Leggendaria',raritaB:'Leggendaria',supportRosterA:[],supportRosterB:[],mode:'pvp',ruleset:HP_SYNC_RULESET,deckA:[],deckB:[],seed:22119,nowMs:0,robotAttackOverhaul:true});
 for(const side of Object.values(b.sides)){side.hand=[];side.deck=Array(25).fill('gen-216');side.discard=[];side.ships[0].hp=5000;side.ships[0].maxHp=5000;}
 b.sides.A.hand=[c.id];b.sides.A.energyPile=Array(8).fill('energy-'+c.elementId);b.sides.A.elementalCharges={[c.elementId]:8};
 const r=resolveFleetNextTurn(b,'A',{cards:[0],pass:true},1000);
 const flow=fleetResolutionSequence(r.events||[],[{id:c.id,index:0}],b,r),shots=fleetWeaponProjectiles(flow.ordinaryEvents),jobs=robotJobsForFx({...flow,weaponShots:shots,shadowActions:flow.shadow});
 rows.push({id:c.id,element:c.elementId,pattern:robotPlan(c.id).pattern,valid:r.ok,reason:r.reason,events:r.events?.map(e=>e.kind),jobs:jobs.length,light:flow.lightActions.map(a=>a.phase),gravity:flow.gravityActions.map(a=>a.type),shadow:flow.shadow.map(a=>a.action)});
}
const report={directHitCovered:rows.filter(x=>x.jobs>0).length,rows};
writeFileSync('docs/overhaul-robot-vfx-audit.json',JSON.stringify(report,null,2)+'\n');
console.log({directHitCovered:report.directHitCovered,notEmittedInSimpleScenario:rows.length-report.directHitCovered});
