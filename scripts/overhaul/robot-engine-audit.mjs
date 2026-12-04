import {createFleetNextBattle,resolveFleetNextTurn} from '../../src/fleetNext/combat.js';
import {HP_SYNC_RULESET} from '../../src/fleetNext/hpSynchronization.js';
import {ROBOT_CATALOG,robotPlan} from '../../src/overhaul/robotBalance.js';
const cardSet=ROBOT_CATALOG.filter(c=>robotPlan(c.id).enabled);
const play=(b,who,cards)=>resolveFleetNextTurn(b,who,{cards,pass:true},b.turnStartedAtMs+1000);
function sample(c,overhaul){
 const b=createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Leggendaria',raritaB:'Leggendaria',supportRosterA:[],supportRosterB:[],mode:'pvp',ruleset:HP_SYNC_RULESET,deckA:[],deckB:[],seed:22119,nowMs:0,robotAttackOverhaul:overhaul});
 for(const side of Object.values(b.sides)){side.hand=[];side.deck=Array(25).fill('gen-216');side.discard=[];side.ships[0].hp=5000;side.ships[0].maxHp=5000;}
 b.sides.A.hand=[c.id];b.sides.A.energyPile=Array(8).fill('energy-'+c.elementId);b.sides.A.elementalCharges={[c.elementId]:8};
 const r=play(b,'A',[0]),r2=play(r.battle,'B',[]),r3=play(r2.battle,'A',[]);
 const hits=result=>result.events.filter(e=>e.cardId===c.id&&['weapon-base-shot','weapon-multi-shot','next-weapon-shot','weapon-designed-shot'].includes(e.kind));
 const nominal=result=>hits(result).reduce((sum,e)=>sum+(e.impacts?.reduce((n,i)=>n+i.nominalDamage,0)??e.nominalDamage??0),0);
 return {first:nominal(r),second:nominal(r3),kinds:r.events.filter(e=>e.cardId===c.id).map(e=>e.kind)};
}
const failed=[];
for(const c of cardSet){
 try{const a=sample(c,false),b=sample(c,true);if(a.first===0||b.second===0||a.first!==b.first+b.second)failed.push({id:c.id,plan:robotPlan(c.id).pattern,a,b})}catch(e){failed.push({id:c.id,error:String(e)})}
}
console.log(JSON.stringify({total:cardSet.length,passed:cardSet.length-failed.length,failed},null,2));
if(failed.length)process.exitCode=1;
