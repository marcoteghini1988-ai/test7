// All gameplay decisions here are deterministic; visual events merely describe them.
import {counterSlotAssignments} from './counterSlotPlacement.js';
const other=who=>who==='A'?'B':'A';
const alive=u=>!!u&&u.hp>0&&!u.destroyed&&!u.dismantled;
export const counterSuppresses=(b,side,family)=>!!b&&['A','B'].some(who=>b.sides[who]!==side&&activeElementalCounters(b.sides[who],b.ply,family).length);
export function crossGuardTarget(side,ply){
 if(!activeElementalCounters(side,ply,'D03').length)return null;
 const supports=(side.escorts||[]).filter(alive).filter(e=>!waterHidden(side,e,ply));
 return supports.length===2?[...supports].sort((a,z)=>a.hp-z.hp||a.slot-z.slot)[0]:null;
}
export function counterCloneCandidate(side,ply){
 const live=(side.escorts||[]).filter(alive);
 return live.length===1&&!live[0].counterClone&&!waterHidden(side,live[0],ply)?live[0]:null;
}
const cloneSupport=(source,slot,id)=>({id,instanceId:id,slot,sourceIndices:[slot],counterClone:true,
 catalogSupportId:source.catalogSupportId,originShipId:source.originShipId,originSlot:source.originSlot,parentShipId:null,
 shipModelId:source.shipModelId,visual:source.visual,name:source.name+' · Clone',role:source.role,
 supportLevel:source.supportLevel,supportMaxLevel:source.supportMaxLevel,grade:source.grade,rarita:source.rarita,supportRarity:source.supportRarity,
 supportSkillIds:[],supportSkillId:null,supportSkillName:'No passive ability',skill:{name:'No passive ability',action:'none',requires:[]},
 hp:source.maxHp,maxHp:source.maxHp,supportObservedHp:source.maxHp,supportDeathResolved:true,
 destroyed:false,reserve:false,linked:true,fused:!!source.fused,fusionModelIds:source.fusionModelIds?[...source.fusionModelIds]:undefined,
 element:source.element,elements:[...(source.elements||[source.element])],elementInheritedFrom:null});

export const activeElementalCounters=(side,ply,family=null)=>(side?.defenses||[])
 .filter(d=>d.counterFamily&&(!family||d.counterFamily===family)&&(d.untilPly==null||d.untilPly>ply));
export const waterHidden=(side,unit,ply)=>!!unit&&activeElementalCounters(side,ply,'D08')
 .some(d=>d.targetId===unit.id);
export const enemyTrapSealed=(b,owner)=>['A','B'].some(who=>b.sides[who]!==owner&&
 activeElementalCounters(b.sides[who],b.ply,'D13').length>0);
function event(b,events,emit,who,d,phase,action,detail={}){
 events.push(emit(b,who,'counter-effect',d.id+' · '+action,
  {cardId:d.id,family:d.counterFamily,element:d.counterElement,phase,action,...detail}));
}
function supportFields(unit){return {targetKind:'escort',targetId:unit?.id,targetSlot:unit?.slot,escortSlot:unit?.slot};}
export function activateElementalCounter(b,who,d,spec,order,events,emit){
 const side=b.sides[who],enemy=b.sides[other(who)];
 Object.assign(d,{counterFamily:spec.family,counterElement:spec.element,
  untilPly:spec.family==='D10'?null:['D13','D18'].includes(spec.family)?b.ply+1:b.ply+2*spec.turns,
  ownerWho:who,activatedPly:b.ply});
 if(spec.family==='D08'){
  const candidates=(side.escorts||[]).filter(alive).filter(u=>!waterHidden(side,u,b.ply));
  const target=candidates.find(u=>u.id===order?.counterSupportId)||candidates[0];
  if(target)Object.assign(d,{targetKind:'escort',targetId:target.id,targetSlot:target.slot});
 }else if(spec.family==='D10')Object.assign(d,{wallHp:spec.wallHp,wallMaxHp:spec.wallHp});
 else if(spec.family==='D14'){
  const mother=side.ships[0];
  const units=[...(side.escorts||[]).filter(alive).filter(u=>!waterHidden(side,u,b.ply)).map(u=>({kind:'escort',unit:u})),
   ...(alive(mother)?[{kind:'part',unit:mother}]:[])];
  const weakest=units.sort((a,z)=>a.unit.hp-z.unit.hp||
   String(a.unit.id).localeCompare(String(z.unit.id)))[0];
  if(weakest)Object.assign(d,{targetKind:weakest.kind,targetId:weakest.unit.id,targetSlot:weakest.unit.slot,
   reduction:spec.reduction});
 }else if(spec.family==='D06')d.burn=spec.burn;
 else if(spec.family==='D09')d.seconds=spec.seconds;
 else if(spec.family==='D11')d.threshold=spec.threshold;
 else if(['D05','D17'].includes(spec.family))Object.assign(d,{reduction:spec.reduction,decay:spec.decay});
 else if(spec.family==='D23')d.heal=spec.heal;
 event(b,events,emit,who,d,'activate','activate',{targetWho:who,targetId:d.targetId,
  targetKind:d.targetKind,targetSlot:d.targetSlot,remainingHp:d.wallHp,remaining:d.untilPly});
 if(spec.family==='D03'){
  const guarded=crossGuardTarget(side,b.ply);
  if(guarded)event(b,events,emit,who,d,'apply','cross-guard',{targetWho:who,...supportFields(guarded)});
 }
 if(spec.family==='D18'){
  const original=counterCloneCandidate(side,b.ply);
  if(original){const slot=1-original.slot,copy=cloneSupport(original,slot,'counter-clone:' + d.source);
   side.escorts=side.escorts.filter(e=>e.slot!==slot);side.escorts.push(copy);side.escorts.sort((a,z)=>a.slot-z.slot);
   event(b,events,emit,who,d,'apply','replicate',{targetWho:who,...supportFields(copy),originalId:original.id,originalSlot:original.slot,amount:copy.hp});
  }
 }
 if(spec.family==='D19')event(b,events,emit,who,d,'apply','terrain-interdict',{targetWho:other(who),targetKind:'terrain',terrainCardId:b.terrain?.cardId||null});
 if(spec.family==='D21'){
  event(b,events,emit,who,d,'apply','fusion-lock',{targetWho:other(who)});
  const index=enemy.discard.findLastIndex(id=>id.startsWith('fusion-ship-'));
  if(index>=0){const id=enemy.discard.splice(index,1)[0];side.hand.push(id);(side.strategyBorrowed??=[]).push({id,owner:other(who)});
   event(b,events,emit,who,d,'apply','steal-fusion',{targetWho:who,borrowedCardId:id,fromWho:other(who)});}
 }
 if(spec.family==='D08'&&d.targetId)event(b,events,emit,who,d,'apply','hide',
  {targetWho:who,...supportFields(side.escorts.find(u=>u.id===d.targetId))});
 if(spec.family==='D13')event(b,events,emit,who,d,'apply','seal',{targetWho:other(who)});
 if(spec.family==='D22')event(b,events,emit,who,d,'apply','restrict',{targetWho:other(who)});
 if(spec.family==='D14'&&d.targetId)event(b,events,emit,who,d,'apply','armor',
  {targetWho:who,targetId:d.targetId,targetKind:d.targetKind,targetSlot:d.targetSlot,amount:d.reduction});
 synchronizeRevealedTraps(b,events,emit);
}
export function synchronizeRevealedTraps(b,events,emit){
 for(const who of ['A','B']){
  const enemy=b.sides[other(who)],d=activeElementalCounters(b.sides[who],b.ply,'D12')[0];
  for(const {entry:trap,slot} of counterSlotAssignments(enemy.defenses||[])){
   if(!trap.hidden)continue;
   if(d){
    if(!trap.publicRevealed){
     trap.publicRevealed=true;
     event(b,events,emit,who,d,'reveal','reveal',{targetWho:other(who),targetKind:'counter',
      targetId:trap.id,targetSlot:slot-1,actualSlot:slot,discoveredCardId:trap.id,revealedCardId:trap.id});
    }
   }else if(trap.publicRevealed)delete trap.publicRevealed;
  }
 }
}
export function releaseElementalCounter(b,who,d,events,emit){
 if(!d.counterFamily||d.counterFamily==='D18')return;
 if(d.counterFamily==='D08'&&d.targetId)event(b,events,emit,who,d,'release','restore',
  {targetWho:who,targetId:d.targetId,targetKind:'escort',targetSlot:d.targetSlot});
 else event(b,events,emit,who,d,'release','release',{targetWho:who});
}
// At the beginning of an enemy turn, never reveal the selected support in the log.
export function startElementalCounterTurn(b,events,{emit,roll}){
 const who=b.turn,defenderWho=other(who),side=b.sides[who],defender=b.sides[defenderWho];
 for(const d of activeElementalCounters(defender,b.ply,'D15')){
  const candidates=(defender.escorts||[]).filter(alive).filter(u=>!waterHidden(defender,u,b.ply));
  d.secretPly=b.ply;
  d.secretReplica=candidates.length?candidates[(roll(b,0x100000000)>>>16)%candidates.length].id:null;
  d.replicaConsumed=false;
 }
 const burn=side.elementalCounterBurn;
 if(burn?.ticks>0){
  const mother=side.ships[0],amount=Math.min(mother.hp,burn.amount);
  mother.hp=Math.max(0,mother.hp-amount);
  event(b,events,emit,burn.who,burn,'tick','burn',{targetWho:who,targetKind:'part',
   targetId:mother.id,amount,remaining:--burn.ticks});
  if(!burn.ticks)delete side.elementalCounterBurn;
 }
 synchronizeRevealedTraps(b,events,emit);
}
const attackData=(b,ctx)=>{
 const side=b.sides[ctx.who],machine=(side.machines||[]).find(m=>m.id===ctx.activeWeaponMachineId);
 return {machine,attackCardId:machine?.sourceCardId||ctx.counterAttackCardId||null,
  element:ctx.attackElement||side.ships[0].element,mother:!!ctx.counterMotherShot};
};
// Earth checks the nominal volley impact before target affinity is calculated.
export function counterWallImpact(b,ctx,events,emit,discardDefense,defender,kind,unit,amount){
 const data=attackData(b,ctx),who=other(ctx.who);
 if(waterHidden(defender,unit,b.ply)&&kind==='escort')return 0;
 for(const d of activeElementalCounters(defender,b.ply,'D10')){
  if(amount<=0)break;
  const multiplier=['plasma','metallic'].includes(data.element)?4:1;
  if(!d.wallHp)continue;
  const raw=Math.min(d.wallHp,amount*multiplier);
  d.wallHp=Math.max(0,d.wallHp-raw);
  const next=Math.max(0,amount-raw/multiplier);
  event(b,events,emit,who,d,d.wallHp?'prevent':'destroy','wall-damage',{
   targetWho:who,targetKind:'wall',amount:raw,prevented:amount-next,remainingHp:d.wallHp,
   attackCardId:data.attackCardId,attackElement:data.element,multiplier});
  amount=next;
  if(!d.wallHp)discardDefense(defender,d.source);
 }
 return amount;
}
export function counterPreventImpact(b,ctx,events,emit,defender,kind,unit,amount){
 if(kind==='escort'&&waterHidden(defender,unit,b.ply))return 0;
 const who=other(ctx.who),data=attackData(b,ctx);
 const info={targetWho:who,targetKind:kind,targetId:kind==='part'?defender.ships[0].id:unit.id,
  targetSlot:unit.slot,attackCardId:data.attackCardId};
 for(const d of activeElementalCounters(defender,b.ply)){
  if(amount<=0)break;
  if(['D04','D05','D17'].includes(d.counterFamily)){
   const before=amount,enemyTurn=Math.floor((b.ply-d.activatedPly+1)/2);
   if(d.impactPly!==b.ply){d.impactPly=b.ply;d.impactCounts={};}
   const targetKey=kind+':'+info.targetId;
   const previous=d.impactCounts[targetKey]||0;
   d.impactCounts[targetKey]=previous+1;
   const reduction=d.counterFamily==='D04'?(previous>0?50:0):d.counterFamily==='D05'?Math.max(0,d.reduction-(Math.max(1,enemyTurn)-1)*d.decay):kind==='part'&&previous<enemyTurn?d.reduction:0;
   if(reduction){
    amount=Math.max(0,Math.round(amount*(100-reduction)/100));
    if(before!==amount)event(b,events,emit,who,d,'prevent',d.counterFamily==='D04'?'adapt':d.counterFamily==='D05'?'decay':'progressive-deflect',{...info,amount:before-amount,reduction,enemyTurn,hitNumber:previous+1});
   }
  }
  if(d.counterFamily==='D11'&&amount<=d.threshold){
   event(b,events,emit,who,d,'prevent','deflect',{...info,amount});return 0;
  }
  if(d.counterFamily==='D14'&&d.targetKind===kind&&d.targetId===info.targetId){
   const before=amount;amount=Math.max(0,Math.round(amount*(100-d.reduction)/100));
   if(before!==amount)event(b,events,emit,who,d,'prevent','armor',{...info,amount:before-amount});
  }
  if(d.counterFamily==='D15'&&kind==='escort'&&d.secretPly===b.ply&&
   d.secretReplica===unit.id&&!d.replicaConsumed){
   d.replicaConsumed=true;
   event(b,events,emit,who,d,'prevent','illusion-hit',{...info,amount});return 0;
  }
 }
 return amount;
}
export function counterAfterImpact(b,ctx,events,emit,advanceTimedComponents,defender,actual){
 if(!(actual>0))return;
 const side=b.sides[ctx.who],who=other(ctx.who),data=attackData(b,ctx);
 for(const d of activeElementalCounters(defender,b.ply)){
  if(d.counterFamily==='D06'&&data.mother){
   side.elementalCounterBurn={id:d.id,counterFamily:d.counterFamily,counterElement:d.counterElement,
    amount:Math.max(d.burn,side.elementalCounterBurn?.amount||0),ticks:2,who};
   event(b,events,emit,who,d,'apply','burn',{targetWho:ctx.who,targetKind:'part',
    targetId:side.ships[0].id,amount:d.burn,remaining:2});
  }else if(d.counterFamily==='D07'&&Number.isInteger(data.machine?.slot)&&data.machine.slot<2){
   const slot=data.machine.slot,untilPly=b.ply+3;
   side.weaponSlotLocks??={};
   if((side.weaponSlotLocks[slot]||0)<untilPly){
    side.weaponSlotLocks[slot]=untilPly;
    side.counterFrozenSlots??={};side.counterFrozenSlots[slot]=untilPly;
    event(b,events,emit,who,d,'apply','freeze',{targetWho:ctx.who,targetKind:'robot',
     targetId:data.machine.id,targetSlot:slot,attackCardId:data.attackCardId,remaining:untilPly});
   }
  }else if(d.counterFamily==='D09'&&side.componentTimers?.command&&!side.componentTimers.command.expired){
   const before=side.componentTimers.command.remainingSeconds;
   side.nextCommandExtraSeconds=(side.nextCommandExtraSeconds||0)+d.seconds;
   advanceTimedComponents(side,side.componentElapsedSeconds||0,{drainFraction:0});
   const after=side.componentTimers.command.remainingSeconds;
   if(before>after)event(b,events,emit,who,d,'apply','shock',{targetWho:ctx.who,targetKind:'component',
    targetId:'command',amount:before-after,remaining:after,attackCardId:data.attackCardId});
  }
 }
}

// Generic Counter D23 triggers once per successfully played Robot Attack, never per projectile.
export function counterRobotPlayed(b,who,id,events,emit){
 const owner=other(who),side=b.sides[owner];
 for(const d of activeElementalCounters(side,b.ply,'D23')){
  const units=[{kind:'part',unit:side.ships[0]},...(side.escorts||[]).map(unit=>({kind:'escort',unit}))],healedUnits=[];
  for(const {kind,unit} of units){
   if(!alive(unit)||waterHidden(side,unit,b.ply))continue;
   const amount=Math.max(0,Math.min(unit.maxHp-unit.hp,Math.round(unit.maxHp*d.heal/100)));
   if(!amount)continue;
   unit.hp+=amount;healedUnits.push({kind,id:unit.id,slot:unit.slot,amount});
  }
  if(healedUnits.length)event(b,events,emit,owner,d,'apply','regenerate',{targetWho:owner,targetKind:'fleet',healedUnits,amount:healedUnits.reduce((n,u)=>n+u.amount,0),attackCardId:id});
 }
}
