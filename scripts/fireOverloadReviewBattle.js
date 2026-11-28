import {resolvePreparedFleetTurn} from '../src/fleetNext/combat.js';
import {fireOverloadVariant} from '../src/fireOverloadSpec.js';
const BINARY='weapon-designed-plasma-sistema-binario';
// Only the review fixture: prior turns are resolved by the production engine.
export function configureFireOverloadReview(state,{cardId,slot=0,ownStage=1,fireMode='normal',blocked=false,withDefense=false}={}){
 const c=fireOverloadVariant(cardId);if(!c)return state;
 let b=state;
 for(const side of Object.values(b.sides)){
  side.hand=[];side.deck=Array(100).fill('energy-plasma');side.energyPile=[];side.elementalCharges={};side.fireDisabledUntil=0;side.defenses=[];side.protections=[];
  if(c.kind==='coupler')side.machines=[];
  for(const e of side.escorts){e.skill={requires:[],action:'none'};e.supportSkillIds=[];e.supportSkillId=null;}
 }
 const play=(who,ids=[])=>{
  b.sides[who].hand=ids;const result=resolvePreparedFleetTurn(b,who,{cards:ids.map((_,i)=>i),pass:true,targetKind:'part',targetId:'weapons',partId:'weapons'},b.turnStartedAtMs+1000);
  if(!result.ok)throw Error('Preparazione Fuoco: '+result.reason);b=result.battle;
 };
 if(c.kind==='coupler'&&fireMode!=='without-binary'){
  for(let turn=1;turn<=3;turn++)for(const who of ['A','B'])play(who,turn===1?[BINARY]:[]);
  for(const side of Object.values(b.sides))side.machines.find(m=>m.sourceCardId===BINARY).slot=slot===0?1:0;
 }
 for(let turn=1;turn<Math.min(ownStage,c.duration+1);turn++)for(const who of ['A','B'])play(who,turn===1?[cardId]:[]);
 for(const [who,side]of Object.entries(b.sides)){
  side.hand=ownStage===1?[cardId]:[];
  if(fireMode==='full-hp')side.ships[0].hp=side.ships[0].maxHp;
  if(fireMode==='defense'||withDefense){const source='fire-review-shield-'+who;
   side.defenses.push({id:'gen-227',source,hidden:false,untilPly:b.ply+8});
   side.protections.push({id:'gen-227',source,kind:'protect',target:side.escorts.length?'escort':'part',escortSlot:0,partId:'weapons',remaining:9,untilPly:b.ply+8});
  }
  if((blocked||fireMode==='disabled')&&who==='A')side.fireDisabledUntil=b.ply+6;
 }
 return b;
}
