import {STANDALONE_COMBO_BY_ID} from './standaloneComboData.js';
const alive=u=>!!u&&!u.destroyed&&u.hp>0;
const key=t=>`${t.kind}|${t.unit.id}`;
const enemyOf=who=>who==='A'?'B':'A';
const fleetLegal=(enemy,b,h)=>h.availableFleetTargets(enemy,b.ply).filter(t=>t.unit&&!t.blocked&&t.hp>0&&['part','escort'].includes(t.kind));
const ready=(side,m,b,h)=>side.machines.includes(m)&&h.unitEnabled(m,b.ply)&&!h.unitSilenced(m,b.ply)&&!h.weaponSlotLocked(side,m.slot,b.ply)&&!side.fireBlocked&&!(side.fireDisabledUntil>b.ply);
const mostInjured=(rows,hp,max)=>[...rows].sort((a,z)=>hp(a)*Math.max(1,max(z))-hp(z)*Math.max(1,max(a)))[0];
export const standalonePhysicalCharges=(side,elementId,h)=>(side.energyPile||[]).reduce((n,e)=>n+(e?.types?e.types.filter(x=>x===elementId||x==='neutral').length:h.matchingPhysicalEnergyCharges(e,elementId)),0);
// Preserve virtual balances: this explicitly physical purchase debits only real
// matching/neutral cards, still using the existing transaction and its journal.
export function spendStandalonePhysicalEnergy(side,element,cost,h,options={}){
 if(standalonePhysicalCharges(side,element,h)<cost)return false;
 side.elementalCharges??={};const value=k=>Math.max(0,Number(side.elementalCharges[k]||0));
 const neutral=(side.energyPile||[]).reduce((n,e)=>n+(e?.types?.filter(k=>k==='neutral').length||0),0);
 const matching=standalonePhysicalCharges(side,element,h)-neutral,extra={};
 for(const [k,n] of [[element,matching],['neutral',neutral]]){extra[k]=Math.max(0,value(k)-n);side.elementalCharges[k]=Math.min(value(k),n);}
 const ok=h.spendElementalEnergy(side,element,cost,options);
 for(const k of Object.keys(extra)){side.elementalCharges[k]=value(k)+extra[k];if(!side.elementalCharges[k])delete side.elementalCharges[k];}return ok;
}
export function standalonePlacementReason(def,b,who,order,h,costSide){
 const row=STANDALONE_COMBO_BY_ID[def.id],side=costSide||b.sides[who],enemy=b.sides[enemyOf(who)];
 if(!row)return 'Combo non disponibile';
 if(row.cost>0&&standalonePhysicalCharges(side,row.elementId,h)<row.cost)return 'Energia fisica insufficiente per Robot Attack Combo';
 const selected=h.selectedEnemyTarget(enemy,order||{},b.ply),allowed=fleetLegal(enemy,b,h);
 return selected&&allowed.some(t=>key(t)===key(selected))?'':'Scegli un bersaglio avversario legale';
}
// All real hits go through the ordinary hit pipeline. A contributor transfer is
// NOT an impact; only actual target contacts change HP and trigger defenses.
export function resolveStandaloneCombo(b,ctx,events,order,h,m,shot){
 const row=STANDALONE_COMBO_BY_ID[m.sourceCardId],who=ctx.who,side=b.sides[who],enemy=b.sides[enemyOf(who)];
 if(!row||!ready(side,m,b,h)||m.deployedPly!==b.ply||m.expansionState?.lastStagePly===b.ply)return;
 m.expansionState??={};m.expansionState.lastStagePly=b.ply;
 const base={cardId:m.sourceCardId,machineId:m.id,machineSlot:m.slot,pattern:'robot-standalone-combo',standaloneCombo:true,expansion:true,elementId:row.elementId,activationId:m.id+'@'+b.ply,durationMs:row.durationMs};
 const initial=fleetLegal(enemy,b,h),p=h.selectedEnemyTarget(enemy,order||{},b.ply),primary=initial.find(t=>p&&key(t)===key(p));
 if(!primary){events.push(h.emit(b,who,'weapon-combo-unavailable','Nessun bersaglio valido',{...base,actualDamage:0,impacts:[],contributions:[]}));return;}
 // Distinct-target volleys bind to launch eligibility, never replace a dead
 // target with a covered Mother or a new target after a missed contact.
 const others=initial.filter(t=>key(t)!==key(primary)),supports=initial.filter(t=>t.kind==='escort');
 const impacts=[],contributions=[],actualTargets=[],damageByBeat=new Map();let total=0,last=0,allDamage=true;
 const condition=cond=>!cond||(cond==='lastDamage'?last>0:cond==='allDamage'?allDamage:cond==='totalDamage'?total>0:(cond==='belowHalf'||cond==='lastDamageBelowHalf'&&last>0)?fleetLegal(enemy,b,h).some(t=>key(t)===key(primary)&&t.hp*2<t.maxHp):false);
 const liveMatch=t=>t&&fleetLegal(enemy,b,h).find(q=>key(q)===key(t));
 function targets(sel){switch(sel){
  case 'primary':case 'orbitPrimary':return [primary];case 'other1':return [others[0]];case 'other2':return [others[1]];
  case 'support1':return [supports[0]];case 'support2':return [supports[1]];case 'others':return others.slice(0,2);case 'all':return [primary,...others].slice(0,3);
  case 'lowest':return [mostInjured(fleetLegal(enemy,b,h),t=>t.hp,t=>t.maxHp)];
  case 'injuredHit':return [mostInjured(actualTargets.map(liveMatch).filter(Boolean),t=>t.hp,t=>t.maxHp)];
  default:return [];
 }}
 function record(beat,more={}){contributions.push({...beat,...more,contributorId:`${row.id}:${beat.contributor}`});}
 for(const beat of row.beats){
  if(!alive(side.ships[0])||!alive(enemy.ships[0])||!ready(side,m,b,h))break;
  if(!condition(beat.condition)){if(beat.target!=='prep'&&!beat.target.startsWith('shield')&&beat.target!=='heal'){last=0;allDamage=false;}continue;}
  if(beat.target==='prep'){record(beat,{role:'prepare'});continue;}
  if(beat.target==='heal'||beat.target.startsWith('shield')){
   const own=[...(beat.target==='shield-support'?[]:[side.ships[0]]),...side.escorts].filter(u=>alive(u)&&!h.waterHidden(side,u,b.ply));
   const ally=mostInjured(own.filter(u=>beat.target==='heal'?u.hp<u.maxHp:true),u=>u.hp,u=>u.maxHp);if(!ally)continue;
   const kind=ally===side.ships[0]?'part':'escort',targetId=kind==='part'?'weapons':ally.id;
   if(beat.target==='heal'){
    const n=h.healUnit(b,side,ally,Math.min(beat.amount,total));if(n<=0)continue;
    record(beat,{role:'heal',targetKind:kind,targetId,actualHealing:n});events.push(h.emit(b,who,'robot-expansion-heal','Riparazione Robot Attack: '+n+' HP',{...base,targetKind:kind,targetId:ally.id,actualHealing:n,contributor:beat.contributor}));
   }else{
    const old=ally.robotExpansionShield;ally.robotExpansionShield={amount:Math.max(old?.untilPly>b.ply?old.amount:0,beat.amount),untilPly:b.ply+2,cardId:row.id};
    const isNew=row.id==='standalone-combo-miste-07';const priorAmount=old?.untilPly>b.ply?old.amount:0;record(beat,{role:'shield',targetKind:kind,targetId,actualShield:isNew?Math.max(0,ally.robotExpansionShield.amount-priorAmount):beat.amount,...(isNew?{resultingShield:ally.robotExpansionShield.amount}:{})});events.push(h.emit(b,who,'robot-expansion-shield','Scudo Robot Attack: '+beat.amount+' HP',{...base,targetKind:kind,targetId:ally.id,amount:beat.amount,untilPly:b.ply+2,contributor:beat.contributor}));
   }
   continue;
  }
  const planned=targets(beat.target).filter(Boolean),contacts=[];let beatDamage=0;
  for(const [j,t] of planned.entries()){
   if(!alive(side.ships[0])||!alive(enemy.ships[0])||!ready(side,m,b,h))break;
   const target=liveMatch(t);if(!target)continue;
   const raw=beat.target==='orbitPrimary'&&initial.length===1?70:beat.amount,power=h.arsenalBonus(side,m,b.ply,raw);if(!(power>0))continue;
   ctx.activeWeaponMachineId=m.id;const prior=ctx.attackElement;ctx.attackElement=beat.elementId;const eventStart=events.length;
   let result;try{result=h.linceHit(b,ctx,events,{kind:target.kind,unit:target.unit},power,row.id,order,false,0);}finally{ctx.attackElement=prior;}
   const d=result.damage||0,final=result.target||target,unit=final.kind==='part'?enemy.ships[0]:final.unit;
   const blocked=!!result.blocked||d===0&&events.slice(eventStart).some(e=>e.kind==='block'||e.kind==='counter-effect'&&e.phase==='prevent');
   // Actual redirected target is authoritative, never a cosmetic hit.
   const packet={shot:impacts.length+1,contributor:beat.contributor,visual:beat.visual,elementId:beat.elementId,launchMs:beat.start+j*95,contactMs:beat.hit+j*95,projectileEmitted:true,nominalDamage:raw,appliedPower:power,actualDamage:d,targetKind:final.kind,targetId:final.unit.id,defenseBlocked:blocked,absorbed:!!result.absorbed,hologramDestroyed:!!result.hologramDestroyed,destroyed:!alive(unit)};
   impacts.push(packet);contacts.push(packet);total+=d;beatDamage+=d;if(d>0){actualTargets.push(final);shot[final.kind==='part'?'damage':final.kind==='escort'?'escortDamage':final.kind==='machine'?'machineDamage':'moduleDamage']+=d;shot.targets.push({kind:final.kind,id:final.unit.id,damage:d,destroyed:!alive(unit)});}
  }
  last=beatDamage;allDamage=allDamage&&beatDamage>0;damageByBeat.set(beat.contributor,beatDamage);
  if(contacts.length)record(beat,{role:'attack',contacts});
 }
 shot.played.push(m.sourceCardId);if(impacts.length)m.counterLastFirePly=b.ply;
 // A shot event remains the one native card-level attack result. Visual
 // contributors are separately recorded, including all actual redirections.
 events.push(h.emit(b,who,'weapon-designed-shot',m.name+' · '+total+' HP',{...base,actualDamage:total,hitCount:impacts.length,impacts,contributions,projectileEmitted:impacts.length>0}));
}
