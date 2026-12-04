// Genuine engine scenarios exercising each condition instead of inventing a hit.
// The fixture changes only review battle state; never a user's collection.
import {createFleetNextBattle,resolveFleetNextTurn} from '../fleetNext/combat.js';
import {HP_SYNC_RULESET} from '../fleetNext/hpSynchronization.js';
import {SUPPORT_CATALOG} from '../fleetNext/supportCatalog.js';
import {fleetResolutionSequence} from '../fleetNext/turnPresentation.js';
import {fleetWeaponProjectiles} from '../maglioBattleVisuals.js';
import {ROBOT_CATALOG,robotPlan} from './robotBalance.js';
import {robotJobsForFx} from './robotVfx.js';
const roster=who=>SUPPORT_CATALOG.slice(0,2).map((s,i)=>({supportId:s.id,instanceId:'robot-condition-'+who+'-'+i,slot:i,rarita:'Leggendaria'}));
const pick=(part,rarity=null)=>ROBOT_CATALOG.find(c=>c.id.includes(part)&&(!rarity||c.rarita===rarity))?.id;
export function robotConditionalScenario(id){
 const p=robotPlan(id),c=ROBOT_CATALOG.find(x=>x.id===id);if(!c)return null;
 const pattern=p.pattern,steps=[];
 const guards=['ice-needle','next-spinta-eolica','next-proiettore-olografico'].includes(pattern);
 let b=createFleetNextBattle({shipA:'N00',shipB:'C01',raritaA:'Leggendaria',raritaB:'Leggendaria',
 supportRosterA:pattern==='next-proiettore-olografico'?roster('A'):[],supportRosterB:guards?roster('B'):[],mode:'pvp',ruleset:HP_SYNC_RULESET,
 newGeneratorCombat:true,strategicNoDeterioration:true,robotAttackOverhaul:true,deckA:[],deckB:[],seed:22119,nowMs:0});
 for(const side of Object.values(b.sides)){
  side.hand=[];side.deck=Array(30).fill('gen-216');side.discard=[];side.ships[0].hp=5000;side.ships[0].maxHp=5000;
  side.generatorReadyAtTurn=999;
  side.energyPile=Array(8).fill('energy-'+c.elementId);side.elementalCharges={[c.elementId]:8};
  for(const e of side.escorts){e.hp=300;e.maxHp=300;e.skill={requires:[],action:'none'};e.supportSkillIds=[];e.supportSkillId=null;}
 }
 function play(ids=[],opts={}){
  const who=b.turn;b.sides[who].hand=[...ids];
  const before=structuredClone(b),r=resolveFleetNextTurn(b,who,{pass:true,cards:ids.map((_,i)=>i),...opts},b.turnStartedAtMs+1000);
  const flow=r.ok?fleetResolutionSequence(r.events,ids.map((id,index)=>({id,index})),before,r):null;
  const fx=flow&&{...flow,shadowActions:flow.shadow,nonce:steps.length+1,weaponShots:fleetWeaponProjectiles(flow.ordinaryEvents)};
  steps.push({before,result:r,fx,who,ids});if(!r.ok)throw Error(r.reason);b=r.battle;return r;
 }
 const pass=()=>play();
 try{
 switch(pattern){
 case 'thermal-coupler':play([pick('plasma-sistema-binario')]);pass();play([id]);break;
 case 'ice-needle':play([id]);break;
 case 'high-tide':b.sides.A.discard=['gen-216','gen-216','gen-216'];play([pick('refrigerant-bassa-marea',c.rarita)||pick('refrigerant-bassa-marea')]);pass();play([id]);break;
 case 'command-lance':play(['gen-216',id]);break;
 case 'storm-capacitor':play(['energy-ionic',id]);break;
 case 'discard-attacks':b.sides.A.discard=['gen-001','gen-002','gen-003'];play([id],{pass:false,targetKind:'part',targetId:'weapons'});break;
 case 'sequence':play([id],{pass:false,targetKind:'part',targetId:'weapons'});break;
 case 'next-vortici-ciclonici':b.sides.B.discard=['gen-216','gen-216','gen-216'];play([id]);break;
 case 'next-spinta-eolica':play([id]);break;
 case 'next-convertitore-cinetico':play([id,pick('aerial-boato-cosmico',c.rarita)]);break;
 case 'next-replicatore-olografico':play(['weapon-base-ionic-01']);play([id]);break;
 case 'next-proiettore-olografico':pass();play([id]);{const decoy=b.sides.B.nextHologram?.decoy;if(!decoy)throw Error('no projection');play(['weapon-base-ionic-01'],{targetKind:'escort',targetId:decoy.id});}break;
 case 'next-eclissi-quantistica':play([id],{nextEclipseTurn:2});play([],{nextEclipseGuess:1});pass();pass();pass();break;
 case 'next-massa-inerziale':play([id]);play(['weapon-base-ionic-01']);break;
 case 'next-implosore-singolarita':play([id,pick('radiant-concentrazione-solare','Epica')]);pass();pass();break;
 case 'next-tenebre-infinite':play([pick('gravity-oscurita-gravitazionale','Epica')]);pass();pass();pass();b.sides.A.discard=['gen-216','gen-216'];b.sides.B.discard=['gen-216'];play([id]);break;
 default:play([id]);break;
 }
 return {id,pattern,steps,ok:true};
 }catch(error){return {id,pattern,steps,ok:false,error:String(error)}}
}
export function robotConditionalSummary(s){
 const events=s.steps.flatMap(t=>t.result.events||[]),jobs=s.steps.flatMap(t=>robotJobsForFx(t.fx));
 const relevant=events.filter(e=>e.cardId===s.id||e.partnerCardId===s.id||e.originalCardId===s.id);
 return {id:s.id,pattern:s.pattern,ok:s.ok,error:s.error,events:relevant.map(e=>e.kind),jobs:jobs.filter(j=>j.cardId===s.id||j.associatedCardId===s.id).length,
  associatedJobs:jobs.length,hitEvents:relevant.filter(e=>e.actualDamage>0||e.damage>0||e.impacts?.some(i=>i.actualDamage>0)).map(e=>e.kind),
  allSteps:s.steps.map(t=>({who:t.who,ids:t.ids,ok:t.result.ok,cardActions:(t.result.events||[]).map(e=>[e.kind,e.cardId]),jobs:robotJobsForFx(t.fx).map(j=>j.cardId)}))};
}
