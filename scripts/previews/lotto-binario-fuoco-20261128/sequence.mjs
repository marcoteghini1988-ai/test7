// La risoluzione è quella del gioco. Nessun bersaglio o prelievo è simulato dal renderer.
import {createMaglioReviewBattle} from '../../maglioReviewBattle.js';
import {resolvePreparedFleetTurn} from '../../../src/fleetNext/combat.js';
import {previewCards} from './catalog.mjs';
const BINARY='weapon-designed-plasma-sistema-binario',other=w=>w==='A'?'B':'A';
export function fireOverloadSequence({cardId,who='A',supportCount=0,mode='normal',slot=0,withCoupler=false}={}){
 const c=previewCards().find(c=>c.id===cardId);if(!c)throw Error('Unknown review variant');
 let b=createMaglioReviewBattle({cardId,nowMs:0,slot:c.kind==='coupler'?0:slot,supports:supportCount>0,supportCount,shipA:'N00',shipB:'N00'});
 for(const side of Object.values(b.sides)){
  side.hand=[];side.deck=Array(100).fill('energy-plasma');side.energyPile=[];side.elementalCharges={};
  for(const e of side.escorts){e.skill={requires:[],action:'none'};e.supportSkillIds=[];e.supportSkillId=null;}
 }
 const play=(actor,ids=[])=>{
  b.sides[actor].hand=ids;
  const enemy=b.sides[other(actor)],living=enemy.escorts.find(e=>e.hp>0&&!e.destroyed);
  const target=living?{targetKind:'escort',targetId:living.id}:{targetKind:'part',targetId:'weapons',partId:'weapons'};
  const r=resolvePreparedFleetTurn(b,actor,{cards:ids.map((_,i)=>i),pass:true,...target},b.turnStartedAtMs+1000);
  if(!r.ok)throw Error(r.reason);b=r.battle;return r;
 };
 if(who==='B')play('A');
 // Accoppiatore: il Binario viene prima posato e fatto avanzare realmente
 // fino al quarto turno, così la carica può servire al finale seguente.
 if(c.kind==='coupler'){
  play(who,[BINARY]);play(other(who));
  for(let stage=2;stage<=3;stage++){play(who);play(other(who));}
  if(slot===0){const machine=b.sides[who].machines.find(m=>m.sourceCardId===BINARY);machine.slot=1;}
 }
 const initial=structuredClone(b),frames=[];
 for(let stage=1;stage<=c.duration;stage++){
  let betweenEvents=[];if(stage>1)betweenEvents=play(other(who)).events;
  const own=b.sides[who],enemy=b.sides[other(who)];
  if(mode==='disabled')own.fireDisabledUntil=99;
  if(mode==='defense'){
   const source='overload-shield-'+stage;
   enemy.defenses.push({id:'gen-227',source,hidden:false,untilPly:b.ply+2});
   enemy.protections.push({id:'gen-227',source,kind:'protect',target:supportCount?'escort':'part',partId:'weapons',escortSlot:0,remaining:9,untilPly:b.ply+2});
  }
  const before=structuredClone(b),disabledBefore=!!own.fireBlocked||own.fireDisabledUntil>b.ply;
  const ids=stage===1?[cardId]:withCoupler&&stage===4?['weapon-designed-plasma-accoppiatore-termofagico-rarity-l']:[];
  const r=play(who,ids);
  frames.push({stage,initial:before,battle:structuredClone(b),disabledBefore,events:r.events,betweenEvents,
   event:r.events.find(e=>e.cardId===cardId&&['weapon-provisional-shot','weapon-designed-shot'].includes(e.kind))||null});
 }
 const expiration=play(other(who));
 return {cardId,kind:c.kind,rarity:c.rarity,who,mode,slot,supportCount,withCoupler,initial,frames,
  expiration:{discarded:b.sides[who].discard.includes(cardId),events:expiration.events}};
}
export function fireOverloadCases(){
 const cards=previewCards(),rows=cards.flatMap(c=>[
  fireOverloadSequence({cardId:c.id}),
  fireOverloadSequence({cardId:c.id,who:'B',supportCount:2,slot:1}),
  fireOverloadSequence({cardId:c.id,mode:'defense'}),
  fireOverloadSequence({cardId:c.id,mode:'disabled'})]);
 rows.push(fireOverloadSequence({cardId:BINARY,supportCount:2,withCoupler:true}));
 return rows;
}
