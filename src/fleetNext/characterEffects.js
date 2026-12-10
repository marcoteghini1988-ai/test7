import {cardVisualFamily} from './cardCategory.js';
import {characters,activeNumber,balance} from './launchCharacters.js';
import {shuffleFleetCards} from './deckCycle.js';
import {ENERGY_CARD_BY_ID} from './energyCards.js';
import {FLEET_ELEMENTS} from './elementalAffinities.js';
import {card,cardRole} from './rules.js';
import {characterEffectEvent} from '../overhaul/characterPresentationEvents.js';
export {characterEffectEvent,recordCharacterGeneratorEffects,recordCharacterEnergyRecharge,recordCharacterSupportBoost} from '../overhaul/characterPresentationEvents.js';

const other=w=>w==='A'?'B':'A';
const live=u=>u?.hp>0&&!u.destroyed;
const fleet=s=>[s.ships[0],...s.escorts].filter(live).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp);
const wrecks=s=>s.escorts.filter(u=>!live(u)&&!u.reserve);
const wreckId=u=>u.slot+':'+u.id;
const pick=(xs,id)=>xs.find(x=>x.id===id)||xs[0];
const heal=(u,p)=>{if(!live(u))return 0;const before=u.hp;u.hp=Math.min(u.maxHp,u.hp+Math.max(1,Math.round(p*u.maxHp)));return Math.max(0,u.hp-before);};
const rnd=(b,n)=>{b.rng=(Math.imul(b.rng,1664525)+1013904223)>>>0;return b.rng%n;};
function activationEvent(b,w,events,id,detail='',effects=[]){
 const e={ply:b.ply,who:w,kind:'card',cardId:id,phase:detail?'blocked':'activate',effects,
  text:characters[id].it.name+(detail?' · '+detail:'')};
 events.push(e);b.log.push(e);return e;
}
function setTime(s,key,value){
 const t=s.componentTimers[key],next=Math.max(0,Math.round(value));
 t.adjustment=next+(s.componentElapsedSeconds||0)+(key==='command'?s.nextCommandExtraSeconds||0:0)-t.initialSeconds;
 t.remainingSeconds=next;t.expired=next===0;
 const p=s.ships[0].parts.find(x=>x.id===key);
 if(p&&next>0&&(p.hp<=0||p.destroyed)){p.destroyed=false;p.hp=p.maxHp;}
}
function repair(s,key,amount){
 const t=s.componentTimers?.[key];
 if(!t||t.remainingSeconds>=t.initialSeconds)return 0;const before=t.remainingSeconds;setTime(s,key,Math.min(t.initialSeconds,before+amount));return Math.max(0,t.remainingSeconds-before);
}
const parts=s=>Object.keys(s.componentTimers||{}).sort((a,z)=>s.componentTimers[a].remainingSeconds-s.componentTimers[z].remainingSeconds);
export function clearPriority(b,s){
 if(!s.priorityPending)return;
 if(s.priorityPending.some(id=>s.deck.includes(id)))s.deck=shuffleFleetCards(s.deck,b);
 delete s.priorityPending;
}
export function installCharacter(b,w,id,choice={},events=[],fixed=false){
 const s=b.sides[w],def=characters[id],n=def.n;
 if(s.commander?.fixed)return false;
 if(s.commander){clearPriority(b,s);s.discard.push(s.commander.id);}
 const keys=parts(s),target=keys.includes(choice.part)?choice.part:keys[0];
 const c={id,source:id+'@'+b.ply,fixed,untilPly:fixed?Number.MAX_SAFE_INTEGER:b.ply+2*def.turns,
  repeatsRemaining:0,kind:'launch',effectSpec:def.effectSpec,part:target,step:0,recovered:[]};
 s.commander=c;
 if(s.counterCharacterSuppressed){if(!def.turns&&!fixed){s.discard.push(id);s.commander=null;}activationEvent(b,w,events,id,'Effetto sospeso');return true;}
 const effects=[];
 if(n===2){const amount=repair(s,target,balance.restart);if(amount>0)effects.push({action:'component-repaired',component:target,secondsRestored:amount});}
 if(n===3){
  const available=keys.filter(k=>s.componentTimers[k].remainingSeconds>0);
  const donor=available.includes(choice.donor)?choice.donor:available.find(k=>k!==target)||available[0];
  const to=target===donor?keys.find(k=>k!==donor):target;
  if(to&&donor){
   const amount=s.componentTimers[donor].remainingSeconds;
   setTime(s,donor,0);setTime(s,to,s.componentTimers[to].remainingSeconds+amount);
   if(amount>0)effects.push({action:'component-transferred',fromComponent:donor,toComponent:to,secondsTransferred:amount});
  }
 }
 if(n===5&&!s.counterDiscardLocked){
  const ids=s.discard.filter(isStrategy);
  const chosen=ids.includes(choice.strategy)?choice.strategy:ids[0];
  if(chosen){s.hand.push(...s.discard.splice(s.discard.indexOf(chosen),1));effects.push({action:'discard-recovered',count:1});}
 }
 if(n===6){
  s.salvaged??=[];
  const wreck=pick(wrecks(s).filter(e=>!s.salvaged.includes(wreckId(e))),choice.wreck);
  if(wreck&&target){s.salvaged.push(wreckId(wreck));const amount=repair(s,target,balance.salvage);effects.push({action:'salvage-wreck',targetId:wreck.id,component:target,secondsRestored:amount});}
 }
 if(n===11){
  const top=[];
  for(const key of s.priority||[]){
   const i=s.deck.indexOf(key);
   if(i>=0)top.push(...s.deck.splice(i,1));
   if(top.length===5)break;
  }
  s.deck.unshift(...top);s.priorityPending=top;
 }
 if(n===37||n===41)c.step=fixed?0:1;
 if(!def.turns){s.discard.push(id);s.commander=null;}
 else if(!fixed)recover(b,w,choice,events);
 activationEvent(b,w,events,id,'',effects);
 return true;
}
export const isStrategy=id=>cardVisualFamily(card(id),cardRole(id))==='strategy';
export function recover(b,w,o,events){
 const s=b.sides[w],n=activeNumber(s),c=s.commander;
 if(s.counterDiscardLocked)return;
 if(n===10&&wrecks(s).length&&!c.broken){c.broken=true;characterEffectEvent(b,w,events,c.id,'support-coordination-ended',{active:false});}
 if(![38,41].includes(n))return;
 const ids=Array.isArray(o?.recover)?[...o.recover]:[];
 for(const u of wrecks(s)){
  if(c.recovered.includes(wreckId(u))||c.recovered.length>=2)continue;
  c.recovered.push(wreckId(u));
  let count=0;
  for(let j=0;j<(n===38?2:3)&&s.discard.length;j++){
   const ix=s.discard.indexOf(ids.shift());s.hand.push(...s.discard.splice(ix>=0?ix:0,1));count++;
  }
  if(count>0)characterEffectEvent(b,w,events,c.id,'discard-recovered',{count,targetId:u.id});
 }
}
export const hiddenMother=s=>activeNumber(s)===38&&wrecks(s).length>=2;
export const defenseFactor=s=>{
 const n=activeNumber(s);
 return n===37||n===41?1-Math.min(.2,(n===37 ? .02 : .04)*s.commander.step):1;
};
export function characterDamage(b,ctx,defender,value,events=null){
 const s=b.sides[ctx.who],c=s.commander,n=activeNumber(s);
 if(defender.hydraMiss===b.ply||(s.chaos?.element&&s.chaos.element===(ctx.attackElement||s.ships[0].element)))return 0;
 const before=value;
 if(n===37)value*=1+Math.min(.5,.05*c.step);
 if(n===32&&c.first===b.ply){value*=1+balance.firstHit;delete c.first;}
 if(n===40&&c.boost&&ctx.counterMotherShot){value*=1+balance.motherBonus;c.boost=false;}
 const bonus=Math.max(0,Math.round(value)-Math.round(before));
 if(bonus>0&&c)characterEffectEvent(b,ctx.who,events,c.id,'attack-modifier',{nominalBonus:bonus},{once:true});
 const result=Math.max(0,Math.round(value*defenseFactor(defender))),reduction=Math.max(0,Math.round(value)-result);
 if(reduction>0&&defender.commander)characterEffectEvent(b,other(ctx.who),events,defender.commander.id,'defense-modifier',{nominalReduction:reduction},{once:true});
 return result;
}
export function turnLimit(s,selected=[],o={}){
 if(s.sequentialPlayed?.includes('strategy-40'))return s.hand.length;
 let n=activeNumber(s);
 for(const id of selected)if(characters[id])n=characters[id].n;
 const available=s.hand.filter((_,i)=>!(o.cards||[]).includes(i));
 const sacrifice=o.character?.sacrifice;
 const fourth=n===42||(n===34&&available.length>0&&(s.commander?.fixed||available.includes(sacrifice)));
 return (s.chaos?.limit|| (fourth?4:3))-(s.characterPlayed?1:0)-(s.sequentialPlayed?.length||0);
}
export function resolveHydraGuess(b,w,order,events){
 const s=b.sides[w],foe=b.sides[other(w)];
 if(!hiddenMother(foe)||s.hydraGuessPly===b.ply)return;
 const guess=Number(order.hydraSlot);
 if((Number.isInteger(guess)?guess:rnd(b,3))!==rnd(b,3))foe.hydraMiss=b.ply;
 s.hydraGuessPly=b.ply;
 const hit=foe.hydraMiss!==b.ply;characterEffectEvent(b,other(w),events,foe.commander.id,'hydra-guess-resolved',{hit},{label:hit?'Madre individuata':'Slot vuoto'});
}
export function beforeAttacks(b,w,order,events){
 const s=b.sides[w],foe=b.sides[other(w)],c=s.commander,n=activeNumber(s),o=order.character||{};
 if(!order.pass)resolveHydraGuess(b,w,order,events);
 if(!n)return;
 if(n===31||n===41){
  const units=fleet(s),u=pick(units,o.heal),targets=[];
  const amount=heal(u,balance.heal);if(amount>0)targets.push({targetId:u.id,amount});
  if(n===41){const second=pick(units.filter(x=>x!==u),o.heal2),gained=heal(second,balance.heal);if(gained>0)targets.push({targetId:second.id,amount:gained});}
  if(targets.length)characterEffectEvent(b,w,events,c.id,'fleet-healed',{targets,amount:targets.reduce((sum,t)=>sum+t.amount,0)});
 }
 if(n===32&&(o.support||c.fixed)&&!order.pass){
  const u=pick(s.escorts.filter(live),o.support);
  if(u){const before=u.hp;u.hp=Math.max(0,u.hp-Math.ceil(balance.sacrifice*u.maxHp));if(!u.hp)u.destroyed=true;c.first=b.ply;const amount=before-u.hp;if(amount>0)characterEffectEvent(b,w,events,c.id,'support-sacrifice',{targetId:u.id,amount,destroyed:!u.hp});}
 }
 if(!s.counterDiscardLocked&&n===40&&(o.recycle||c.fixed)&&!c.boost&&s.discard.length>=balance.recycle){
  for(let i=0;i<balance.recycle;i++){
   const ix=s.discard.indexOf(o.recover?.[i]);s.deck.push(...s.discard.splice(ix<0?0:ix,1));
  }
  c.boost=true;characterEffectEvent(b,w,events,c.id,'discard-recycled',{count:balance.recycle});
 }
 if(n===42)c.chaosPick=o.chaos;
 if(!s.counterEnergyLocked&&(n===12||n===14)){const converted=convertEnergy(s,o);if(converted)characterEffectEvent(b,w,events,c.id,'energy-converted',converted);}
 recover(b,w,o,events);
}
export function endCharacterTurn(b,w,o,events){
 const s=b.sides[w],c=s.commander,n=activeNumber(s);
 if(n===1){const target=fleet(s)[0],amount=heal(target,balance.medic);if(amount>0)characterEffectEvent(b,w,events,c.id,'fleet-healed',{targets:[{targetId:target.id,amount}],amount});}
 if(n===7){const component=parts(s)[0],amount=repair(s,component,balance.maintenance);if(amount>0)characterEffectEvent(b,w,events,c.id,'component-repaired',{component,secondsRestored:amount});}
 if(n===13&&s.deck.length&&s.componentTimers?.[c.part]&&c.step<3){
  s.discard.push(...s.deck.splice(rnd(b,s.deck.length),1));
  const t=s.componentTimers[c.part],before=t.remainingSeconds;
  setTime(s,c.part,Math.max(t.remainingSeconds,t.initialSeconds*[.33,.66,1][c.step++]));
  characterEffectEvent(b,w,events,c.id,'component-reconstructed',{component:c.part,secondsRestored:Math.max(0,t.remainingSeconds-before),discardedCount:1,step:c.step});
 }
 recover(b,w,o,events);
 const foe=b.sides[other(w)];
 if(foe.commander?.untilPly===b.ply+1)recover(b,other(w),foe.recoveryChoices,events);
 s.recoveryChoices={recover:o?.recover};
 delete s.characterPlayed;
 delete s.chaos;
}
export function extendDefense(s,source){
 const d=s.defenses.find(x=>x.source===source);
 if(activeNumber(s)!==4||s.commander.extended||!d||d.hidden||!Number.isFinite(d.untilPly))return;
 s.commander.extended=true;
 for(const x of [d,...s.protections,...s.reactions])if(x.source===source&&Number.isFinite(x.untilPly))x.untilPly+=2;
 return {cardId:s.commander.id,defenseCardId:d.id,extraPlies:2,untilPly:d.untilPly};
}
// One physical Energy card may carry charges of different elements.
export function chargeTypes(entry){
 const def=ENERGY_CARD_BY_ID[entry?.id||entry];
 return entry?.types||Array(entry?.remaining??1).fill(def?.elementId);
}
export function convertEnergy(s,o){
 const pile=s.energyPile||[],a=Number(o.pay),z=Number(o.convert),element=o.element;
 if(!Object.hasOwn(FLEET_ELEMENTS,element)||!Number.isInteger(a)||!Number.isInteger(z)||a===z||!pile[a]||!pile[z]||o.pay===''||o.convert==='')return;
 const types=[...chargeTypes(pile[z])],ix=types.findIndex(t=>t!==element);
 if(ix<0)return;
 const fromElement=types[ix];
 for(const t of [...chargeTypes(pile[a]),types[ix]])s.elementalCharges[t]--;
 types[ix]=element;s.elementalCharges[element]=(s.elementalCharges[element]||0)+1;
 pile[z]={id:pile[z].id||pile[z],remaining:types.length,elementId:types[0],types};
 const [spent]=pile.splice(a,1);s.discard.push(spent.id||spent);
 return {fromElement,toElement:element,convertedCharges:1,discardedCount:1};
}
export const chaosNames=['Slot bloccato','Passiva sospesa','Nuova mano','Due giocate','Elemento bloccato','Componente sospeso','Carta bloccata'];
function validChaos(s,last){
 return chaosNames.map((_,i)=>i).filter(i=>i!==last&&(i!==1||s.escorts.some(live))&&
 (i!==5||s.ships[0].parts.some(p=>live(p)&&!s.componentTimers?.[p.id]?.expired))&&
 (![2,6].includes(i)||s.hand.length));
}
export function chaosOptions(b,w){
 const s=b.sides[w],foe=b.sides[other(w)];
 return shuffleFleetCards(validChaos(foe,s.commander?.lastChaos),{rng:(b.seed+b.ply*157)>>>0}).slice(0,2);
}
export function beginCharacterTurn(b,events){
 const w=b.turn,s=b.sides[w],foe=b.sides[other(w)];
 for(const side of [s,foe]){
  if(side.commander?.suspendedUntil<=b.ply)delete side.commander.suspendedUntil;
  if(side.priorityPending&&activeNumber(side)!==11)clearPriority(b,side);
 }
 const c=foe.commander,n=activeNumber(foe);
 if(n===39||n===42){
  const valid=validChaos(s,c.lastChaos);
  const choices=chaosOptions({...b,ply:b.ply-1},other(w)),choice=Number(c.chaosPick);
  const id=n===42?(choices.includes(choice)?choice:choices[0]):valid[rnd(b,valid.length)];
  if(id!=null){
   const choose=xs=>xs[rnd(b,xs.length)];
   c.lastChaos=id;const x=s.chaos={id};
   if(id===0)x.slot=choose(['weapon','attack','defense','trap','character']);
   if(id===1){const e=choose(s.escorts.filter(live));e.silencedUntilPly=Math.max(e.silencedUntilPly||0,b.ply+1);}
   if(id===2){s.deck=shuffleFleetCards([...s.deck,...s.hand],b);s.hand=s.deck.splice(0,7);}
   if(id===3)x.limit=2;
   if(id===4)x.element=choose(Object.keys(FLEET_ELEMENTS));
   if(id===5){
    const components=s.ships[0].parts.filter(p=>live(p)&&!s.componentTimers?.[p.id]?.expired).map(p=>p.id);
    if(s.componentTimers?.bridge&&!s.componentTimers.bridge.expired&&!components.includes('bridge'))components.push('bridge');
    x.component=choose(components);
   }
   if(id===6)x.index=rnd(b,s.hand.length);
   characterEffectEvent(b,other(w),events,c.id,'chaos-applied',{mode:id,targetWho:w},{label:chaosNames[id]});
  }
 }
 const ownNumber=activeNumber(s);
 if([37,41].includes(ownNumber)){
  const own=s.commander,oldStep=own.step++;const attack=step=>ownNumber===37?Math.min(50,5*step):0,defense=step=>Math.min(20,(ownNumber===37?2:4)*step);
  const attackPercent=attack(own.step),defensePercent=defense(own.step);
  if(attackPercent!==attack(oldStep)||defensePercent!==defense(oldStep))characterEffectEvent(b,w,events,own.id,'progression-boost',{attackPercent,defensePercent,step:own.step});
 }
}
export function chaosBlocks(s,id,index){
 const x=s.chaos;if(!x)return false;
 const d=card(id),spec=d?.effectSpec;
 const role=['covered','trap'].includes(d?.counterMode)||spec?.type==='trap'?'trap':spec?.type==='deployMachine'?'weapon':cardRole(id);
 return (x.index!=null&&x.index===index)||(x.slot&&x.slot===role)||
  (x.component==='bridge'&&role==='character')||
  (x.element&&[d?.elementId,d?.element,d?.weaponElementId,spec?.elementId,spec?.element,spec?.weaponElementId].includes(x.element));
}
