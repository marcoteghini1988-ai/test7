import {createFleetNextBattle,resolveFleetNextTurn} from '../../src/fleetNext/combat.js';
import {HP_SYNC_RULESET} from '../../src/fleetNext/hpSynchronization.js';
import {ROBOT_CATALOG,robotPlan,robotCardTiming,robotTurnDamage} from '../../src/overhaul/robotBalance.js';
import {writeFileSync} from 'node:fs';
const rows=[];
for(const c of ROBOT_CATALOG.filter(c=>robotPlan(c.id).enabled)){
 const b=createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Leggendaria',raritaB:'Leggendaria',supportRosterA:[],supportRosterB:[],mode:'pvp',ruleset:HP_SYNC_RULESET,deckA:[],deckB:[],seed:22119,nowMs:0,robotAttackOverhaul:true,newGeneratorCombat:true,strategicNoDeterioration:true});
 for(const side of Object.values(b.sides)){side.hand=[];side.deck=Array(25).fill('gen-216');side.discard=[];side.ships[0].hp=5000;side.ships[0].maxHp=5000;}
 b.sides.A.hand=[c.id];const r=resolveFleetNextTurn(b,'A',{cards:[0],pass:true},1000);const e=r.events?.find(e=>e.cardId===c.id&&['weapon-base-shot','weapon-multi-shot','weapon-designed-shot'].includes(e.kind));
 const actual=e?.nominalDamage??e?.impacts?.[0]?.nominalDamage;
 const p=robotPlan(c.id),raw=p.pattern==='target-dependent'?c.effectSpec.weaponProfile.motherDamage:p.originalBaseDamage;
 const expected=robotTurnDamage(raw,2)[0],text=robotCardTiming(c.id).damageByTurn;
 rows.push({id:c.id,printedText:text,expectedNominal:expected,engineNominal:actual,matched:expected===actual});
}
const report={total:rows.length,matched:rows.filter(r=>r.matched).length,rows};
writeFileSync('docs/overhaul-robot-text-engine-audit.json',JSON.stringify(report,null,2)+'\n');
console.log({total:report.total,matched:report.matched});
if(report.total!==report.matched)process.exitCode=1;
