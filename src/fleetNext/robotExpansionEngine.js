import {resolveStandaloneCombo,standalonePlacementReason} from './standaloneComboEngine.js';
// Reviewed expansion only. Explicit recipes, no interpretation of card prose.
// Engine hooks are the same native legality/defence/energy/HP pipeline as legacy.
export const isExpansionSpec=s=>s?.weaponProfile?.expansion===true&&s.weaponProfile.pattern==='robot-expansion-v1';
export const expansionRecipe=def=>def?.effectSpec?.weaponProfile?.expansionRecipe??def?.expansionRecipe??def?.effectSpec?.expansionRecipe??null;
export const expansionReady=(m,ply)=>m?.weaponProfile?.expansion===true&&Number.isInteger(m.deployedPly)&&(ply-m.deployedPly)>=0&&(ply-m.deployedPly)%2===0&&ply<m.untilPly&&m.expansionState?.lastStagePly!==ply;
const alive=u=>!!u&&!u.destroyed&&u.hp>0;
const key=t=>t?.kind+'|'+t?.unit?.id;
const saved=t=>t?{kind:t.kind,id:t.unit.id}:null;
const match=(t,p)=>!!p&&t?.kind===p.kind&&t.unit.id===p.id;
const listSet=x=>Array.isArray(x)?x:[];
const nint=(n,min=0)=>Number.isInteger(n)&&n>=min;
const opposite=w=>w==='A'?'B':'A';
const recipeFor=m=>m.weaponProfile.expansionRecipe;
const getChoice=(order,id,m)=>order.expansionChoices?.[m?.id]??order.expansionChoices?.[id]??{};
const optionalSelected=(order,id,m)=>order.expansionEnergy?.[m?.id]===true||order.expansionEnergy?.[id]===true||getChoice(order,id,m).optionalEnergy===true;
function legal(state,pool='legal',fallback=null){
 const {enemy,b,h}=state;
 // Display legality includes hologram and hidden-support rules; actual damage
 // still resolves native redirects/interceptions. No Robot Attack/module targets.
 const rows=h.availableFleetTargets(enemy,b.ply).filter(t=>t.unit&&!t.blocked&&t.hp>0&&(t.kind==='escort'||t.kind==='part')).map(t=>({kind:t.kind,unit:t.unit,hp:t.hp,maxHp:t.maxHp,slot:t.slot}));
 const supports=rows.filter(t=>t.kind==='escort'),mother=rows.filter(t=>t.kind==='part');
 return pool==='support'?(supports.length||fallback!=='mother'?supports:mother):pool==='mother'?mother:rows;
}
function targetState(b,who,order,h,st={},ctx={},m=null){
 return {b,who,order,h,st,ctx,m,side:b.sides[who],enemy:b.sides[opposite(who)],selected:[],seen:new Set(),stageStart:null};
}
function targets(state,spec={},options={}){
 const {st,order,enemy,b,h,m,ctx}=state, pool=spec.pool||'legal',all=legal(state,pool,spec.fallback);
 let rows=all;
 if(options.snapshot){const initial=state.stageStart||[];rows=rows.filter(t=>initial.some(x=>key(x)===key(t)));}
 if(spec.exclude==='stage')rows=rows.filter(t=>!state.seen.has(key(t)));
 if(spec.exclude==='first'||spec.pick==='different-first')rows=rows.filter(t=>!match(t,st.firstTarget)&&!match(t,st.firstHitTarget));
 if(spec.exclude==='previous'||spec.pick==='different-prev')rows=rows.filter(t=>!match(t,st.previousTarget));
 if(spec.pick==='fixed')rows=st.fixedLost?[]:rows.filter(t=>match(t,st.firstTarget));
 if(spec.pick==='last-hit')rows=rows.filter(t=>match(t,st.lastHitTarget));
 if(spec.pick==='lowest'||spec.pick==='highest')rows=[...rows].sort((a,z)=>(spec.pick==='highest'?z.hp-a.hp:a.hp-z.hp));
 if(spec.pick==='lowest-ratio')rows=[...rows].sort((a,z)=>a.hp*Math.max(1,z.maxHp)-z.hp*Math.max(1,a.maxHp));
 if(spec.pick==='support-first')rows=[...rows].sort((a,z)=>Number(z.kind==='escort')-Number(a.kind==='escort'));
 if(spec.pick==='selected'){
  const selection=order.expansionTargets?.[m?.id]??order.expansionTargets?.[m?.sourceCardId]??order;
  const provided=selection.targetKind!=null||selection.targetId!=null||selection.escortSlot!=null;
  const t=h.selectedEnemyTarget(enemy,selection,b.ply);
  const primary=rows.find(x=>t&&key(x)===key(t));
  if(primary)rows=[primary,...rows.filter(x=>x!==primary)];
  else if(provided&&options.placement)return [];
  // A later automated/ordinary turn with no valid chosen target can retarget
  // only the explicit selected (retargetable) recipe, never fixed/last-hit.
 }
 return rows;
}
function countDiscard(state,c){
 const side=c.pool==='enemy'?state.enemy:state.side;
 const count=(side.discard||[]).filter(id=>{const d=state.h.card(id);return d&&(!c.category||(d.category===c.category||d.categoria===c.category))&&(!c.elementId&&(true)||d.effectSpec?.elementId===c.elementId||d.elementId===c.elementId);}).length;
 return Math.min(c.max??Infinity,count);
}
function isCharacterActive(state){const {side,b,h}=state;return h.activeCharacter(side,b.ply);}
function condition(state,c,target=null){
 const {st,side,enemy,b,h}=state, u=target?.kind==='part'?enemy.ships[0]:target?.unit, hp=u?.hp??0,max=u?.maxHp??0;
 switch(c.kind){
  case 'last-damage-positive':return st.lastDamage>0;
  case 'first-damage-positive':return st.firstDamage>0;
  case 'last-killed':return st.lastKilled===true;
  case 'last-target-survives':return !!st.lastHitTarget&&legal(state).some(t=>match(t,st.lastHitTarget));
  case 'target-hp-below-half':return max>0&&hp*2<max;
  case 'target-hp-at-most-half':return max>0&&hp*2<=max;
  case 'target-hp-at-least-three-quarters':return max>0&&hp*4>=max*3;
  case 'target-hp-at-least-ratio':return max>0&&hp*c.denominator>=max*c.numerator;
  case 'target-support-hp-below-ratio':return target?.kind==='escort'&&max>0&&hp*c.denominator<max*c.numerator;
  case 'target-damaged-support':return target?.kind==='escort'&&hp<max;
  case 'target-mother-uncovered':return target?.kind==='part'&&!h.protectingFleetUnits(enemy,b.ply).length;
  case 'mother-no-living-supports':return !(enemy.escorts||[]).some(alive);
  case 'target-mother-all-supports-destroyed':return target?.kind==='part'&&!(enemy.escorts||[]).some(alive);
  case 'ally-character-active':return isCharacterActive(state);
  case 'ally-mother-damaged':return side.ships[0].hp<side.ships[0].maxHp;
  case 'ally-element-energy-at-least':return h.chargedElementalEnergy(side,c.elementId)>=c.count;
  case 'terrain-element':return h.terrainElement(b)===c.elementId;
  case 'terrain-not-element':return h.terrainElement(b)!==c.elementId;
  case 'enemy-active-robot':return (enemy.machines||[]).some(m=>h.unitEnabled(m,b.ply)&&!h.unitSilenced(m,b.ply)&&!h.weaponSlotLocked(enemy,m.slot,b.ply));
  case 'enemy-previous-plays-at-least':return enemy.expansionPreviousPlayedPly===b.ply-1&&(enemy.expansionPreviousPlayedCount||0)>=c.count;
  case 'ally-hp-loss-at-least':return Math.max(0,(side.weaponObservedHpLoss||0)-(side.expansionHpLossAtOwnEnd||0))>=c.amount;
  case 'discard-count':return countDiscard(state,c)>0;
  case 'placement-choice':return st.distribution===c.value;
  default:throw Error('Unknown expansion condition '+c.kind);
 }
}
const conditions=(state,cs,target)=>listSet(cs).every(c=>condition(state,c,target));
const targetGuard=c=>String(c.kind).startsWith('target-')||c.kind==='mother-no-living-supports';
function freshCount(state){
 const id=state.m?.sourceCardId,element=state.m?.weaponElementId??state.ctx.elementId;
 return listSet(state.ctx.freshEnergyCards).filter(x=>state.h.card(x)?.effectSpec?.type==='energy'&&state.h.card(x).effectSpec.elementId===element).length-(state.side.expansionFreshEnergyUsed?.ply===state.b.ply?(state.side.expansionFreshEnergyUsed[element]||0):0);
}
function canPay(state,cost){
 if(!cost)return true;
 const {side,h,b,m}=state,element=m?.weaponElementId??state.ctx.elementId;
 if(cost.mode==='optional'&&!optionalSelected(state.order,m?.sourceCardId,m))return false;
 if(side.counterEnergyLocked||h.energyLocked?.(b,state.who)||h.chargedElementalEnergy(side,element)<cost.amount)return false;
 return !cost.newCard||freshCount(state)>0;
}
function pay(state,cost,contrib){
 if(!cost)return true;if(!canPay(state,cost))return false;
 const {side,h,b,m}=state,element=m?.weaponElementId??state.ctx.elementId;
 if(!h.spendElementalEnergy(side,element,cost.amount,{contributions:contrib}))return false;
 if(cost.newCard){if(side.expansionFreshEnergyUsed?.ply!==b.ply)side.expansionFreshEnergyUsed={ply:b.ply};side.expansionFreshEnergyUsed[element]=(side.expansionFreshEnergyUsed[element]||0)+1;}
 return true;
}
function placementSelection(recipe,state){
 const first=recipe.stages[0],actions=listSet(first?.actions),spec=recipe.placementTarget;
 if(spec){const ts=targets(state,spec,{placement:true});if(!ts.length)return {error:'Scegli un bersaglio avversario legale'};}
 for(const a of actions){
  if(a.op!=='damage'||a.cost?.mode==='optional'||(a.conditions||[]).some(c=>!targetGuard(c)))continue;
  const ts=targets(state,a.target,{placement:true}).filter(t=>conditions(state,a.conditions,t));
  if(ts.length<(a.target?.min??1))return {error:'Bersaglio Robot Attack non disponibile'};
  if(a.distribution==='player-choice'&&!a.choices?.includes(getChoice(state.order,state.ctx.cardId).distribution))return {error:'Scegli la distribuzione prima della posa'};
 }
 const placementGuard=recipe.placementConditions??[];
 if(!conditions(state,placementGuard,null))return {error:'Condizioni Robot Attack non soddisfatte'};
 return {ok:true};
}
export function expansionPlacementReason(def,b,who,order,h,{checkCost=true,costSide=null}={}){
 if(!isExpansionSpec(def?.effectSpec))return '';
 if(!b?.robotExpansionReview)return 'Carta Robot Attack in collaudo privato';
 const recipe=expansionRecipe(def);if(def.effectSpec.weaponProfile.standaloneCombo){
  const side=costSide||b.sides[who];
  if(checkCost&&recipe.placementEnergy>0&&(h.energyLocked?.(b,who)||h.chargedElementalEnergy(side,def.effectSpec.elementId)<recipe.placementEnergy))return 'Energia insufficiente per Robot Attack Combo';
  return standalonePlacementReason(def,b,who,order,h,side);
 }
 if(!recipe||!Array.isArray(recipe.stages))return 'Ricetta Robot Attack non disponibile';
 const state=targetState(b,who,order||{},h,{}, {cardId:def.id,elementId:def.effectSpec.elementId});
 if(checkCost&&recipe.placementEnergy>0&&(h.energyLocked?.(b,who)||h.chargedElementalEnergy(costSide||state.side,def.effectSpec.elementId)<recipe.placementEnergy))return 'Energia insufficiente per Robot Attack';
 // A required ally-support choice is never silently invented if more than one exists.
 const shield=recipe.stages.flatMap(s=>s.actions).find(a=>a.op==='shield'&&a.target==='selected-support');
 if(shield){const options=state.side.escorts.filter(alive);const choice=getChoice(order||{},def.id).supportId??order?.expansionSupportId;if(options.length>1&&!options.some(u=>u.id===choice))return 'Scegli un Supporto alleato per lo scudo';}
 if(recipe.placementConditions&&!conditions(state,recipe.placementConditions,null))return 'Condizioni Robot Attack non soddisfatte';
 const pre=placementSelection(recipe,state);
 return pre.error||'';
}
export function initExpansionMachine(m,b,who,order,h){
 if(!m.weaponProfile?.expansion)return;
 const recipe=recipeFor(m),choice=getChoice(order,m.sourceCardId,m);
 m.expansionState={lastStagePly:null,firstTarget:null,firstHitTarget:null,previousTarget:null,lastHitTarget:null,firstDamage:null,lastDamage:0,lastKilled:false,progress:0,nominalTotal:0,distribution:choice.distribution,shieldSupportId:choice.supportId??order.expansionSupportId??null};
 if(recipe.placementTarget){const s=targetState(b,who,order,h,m.expansionState,{},m),t=targets(s,recipe.placementTarget,{placement:true})[0];if(t)m.expansionState.firstTarget=saved(t);}
}
function contacts(a,rows,dist){
 const packets=a.packets;
 if(dist==='split-total'){
  const count=Math.min(rows.length,a.target?.max??3);if(!count)return [];
  const total=packets[0],floor=Math.floor(total/count),rem=total%count;
  return rows.slice(0,count).map((t,i)=>({t,raw:floor+(i<rem?1:0)})).filter(c=>c.raw>0);
 }
 const limit=a.target?.max??Infinity;
 if(dist==='same')return rows.length?packets.map(raw=>({t:rows[0],raw})):[];
 if(dist==='primary-double-secondary')return packets.map((raw,i)=>({t:rows[i<2?0:1],raw})).filter(c=>c.t);
 return packets.map((raw,i)=>({t:i<limit?rows[i]:null,raw})).filter(c=>c.t);
}
function statusPost(state,a,events,cid){
 const {b,side,enemy,st,h,who,m}=state;
 if(!conditions(state,a.conditions,null))return;
 const event=(type,msg,data)=>events.push(h.emit(b,who,type,msg,{cardId:cid,machineId:m.id,...data}));
 if(a.op==='heal'){
  const all=[side.ships[0],...side.escorts].filter(u=>alive(u)&&u.hp<u.maxHp);
  const target=a.target==='mother'?all.find(u=>u===side.ships[0]):[...all].sort((x,y)=>x.hp-y.hp)[0];
  const base=Math.min(a.maxHp,a.fractionOfDamage!=null?Math.floor(st.lastDamage*a.fractionOfDamage):Infinity,a.capByDamage?st.lastDamage:Infinity);
  if(!target||base<=0)return;
  const actual=h.healUnit(b,side,target,base);
  if(actual>0)event('robot-expansion-heal','Riparazione Robot Attack: '+actual+' HP',{actualHealing:actual,targetId:target.id,targetKind:target===side.ships[0]?'part':'escort'});
 }else if(a.op==='shield'){
  const options=side.escorts.filter(alive);
  const target=a.target==='mother'?side.ships[0]:a.target==='selected-support'?options.find(u=>u.id===st.shieldSupportId)||(options.length===1?options[0]:null):[...options].sort((x,y)=>x.hp-y.hp)[0];
  if(!alive(target)||!(a.amount>0))return;
  const prior=target.robotExpansionShield;
  target.robotExpansionShield={amount:Math.max(prior?.untilPly>b.ply?prior.amount:0,a.amount),untilPly:b.ply+2,cardId:cid};
  event('robot-expansion-shield','Scudo Robot Attack: '+a.amount+' HP',{amount:a.amount,targetId:target.id,untilPly:b.ply+2});
 }else if(a.op==='weaken'){
  const p=st.lastHitTarget,target=p?.kind==='part'?enemy.ships[0]:enemy.escorts.find(u=>u.id===p?.id);
  if(!alive(target)||!(a.amount>0))return;
  const prior=target.robotExpansionWeakening;
  target.robotExpansionWeakening={amount:Math.max(prior&&(!prior.untilPly||prior.untilPly>b.ply)?prior.amount:0,a.amount),scope:a.scope,untilPly:a.expires==='next-own-turn'?b.ply+2:null,cardId:cid};
  event('robot-expansion-weaken','Prossimo attacco indebolito: '+a.amount+' HP',{amount:a.amount,targetId:target.id,scope:a.scope,untilPly:target.robotExpansionWeakening.untilPly});
 }else if(a.op==='virtual-energy'){
  const t=a.recipient==='enemy'?enemy:side;
  t.elementalCharges??={};let remaining=Math.abs(a.delta),changed=0;
  if(a.delta>0){t.elementalCharges[a.elementId]=(t.elementalCharges[a.elementId]||0)+remaining;changed=remaining;}
  else for(const element of a.elementId?[a.elementId]:Object.keys(t.elementalCharges).sort()){
   const physical=(t.energyPile||[]).reduce((n,e)=>n+(e?.types?e.types.filter(x=>x===element).length:h.matchingPhysicalEnergyCharges(e,element)),0);
   const debit=Math.min(remaining,Math.max(0,(t.elementalCharges[element]||0)-physical));if(!debit)continue;
   t.elementalCharges[element]-=debit;if(!t.elementalCharges[element])delete t.elementalCharges[element];remaining-=debit;changed+=debit;if(!remaining)break;
  }
  if(changed)event('robot-expansion-virtual-energy','Carica virtuale '+(a.delta>0?'+':'−')+changed,{delta:a.delta>0?changed:-changed,targetWho:a.recipient==='enemy'?opposite(who):who,elementId:a.elementId??null});
 }
}
export function resolveExpansionWeapons(b,ctx,events,order,h){
 if(!b.robotExpansionReview||ctx.onlyComboPair)return null;
 const side=b.sides[ctx.who],enemy=b.sides[opposite(ctx.who)];
 const ready=(side.machines||[]).filter(m=>m.weaponProfile?.expansion&&expansionReady(m,b.ply)&&m.immediateShotPly!==b.ply&&(!ctx.onlyWeaponMachineId||ctx.onlyWeaponMachineId===m.id)&&(!ctx.onlyImmediateMachine||ctx.onlyImmediateMachine===m.id)&&(!ctx.onlyVirtualWeapons||m.strategyVirtual)&&h.unitEnabled(m,b.ply)&&!h.unitSilenced(m,b.ply)&&!h.weaponSlotLocked(side,m.slot,b.ply));
 if(!ready.length)return null;
 h.startNebulaVolley(ctx);
 const shot={damage:0,escortDamage:0,machineDamage:0,moduleDamage:0,targets:[],played:[]};
 for(const m of ready){
  if(!alive(side.ships[0])||!alive(enemy.ships[0]))break;
  if(m.weaponProfile.standaloneCombo){resolveStandaloneCombo(b,ctx,events,order,h,m,shot);continue;}
  const recipe=recipeFor(m),turn=1+(b.ply-m.deployedPly)/2,stage=recipe?.stages.find(s=>s.turn===turn);if(!stage)continue;
  if(!m.expansionState)initExpansionMachine(m,b,ctx.who,order,h);
  const st=m.expansionState;st.lastStagePly=b.ply;st.lastDamage=0;st.lastKilled=false;
  const state=targetState(b,ctx.who,order,h,st,ctx,m);if(ctx.onlyImmediateMachine&&stage.actions.some(a=>a.cost?.mode==='required'&&!canPay(state,a.cost))){delete st.lastStagePly;m.expansionPendingPly=b.ply;continue;}delete m.expansionPendingPly;state.stageStart=legal(state);const impacts=[],energyContributions=[];
  const baseEvent={cardId:m.sourceCardId,machineId:m.id,machineSlot:m.slot,pattern:'robot-expansion-v1',signatureId:m.weaponProfile.signatureId,expansion:true,expansionTurn:turn};
  if(side.fireBlocked||side.fireDisabledUntil>b.ply||h.arsenalBonus(side,m,b.ply,Math.max(1,...stage.actions.flatMap(a=>a.packets||[])))<=0){events.push(h.emit(b,ctx.who,'robot-expansion-stage','Robot Attack non operativo',{...baseEvent,phase:'blocked',actualDamage:0,projectileEmitted:false}));continue;}
  if(!conditions(state,stage.conditions,null)||!pay(state,stage.cost,energyContributions)){events.push(h.emit(b,ctx.who,'robot-expansion-stage','Robot Attack in attesa',{...baseEvent,phase:'skipped',actualDamage:0,projectileEmitted:false}));continue;}
  ctx.activeWeaponMachineId=m.id;
  for(const [ai,a] of stage.actions.entries()){
   if(!alive(side.ships[0])||!alive(enemy.ships[0]))break;
   if(a.op==='charge'||a.op==='idle'){events.push(h.emit(b,ctx.who,'robot-expansion-stage',a.op==='charge'?'Accumulo Robot Attack':'Attesa Robot Attack',{...baseEvent,phase:a.op,actualDamage:0,projectileEmitted:false}));continue;}
   if(a.op!=='damage'){statusPost(state,a,events,m.sourceCardId);continue;}
   const ts=targets(state,a.target,{snapshot:a.timing==='simultaneous'}).filter(t=>conditions(state,a.conditions,t));
   if(ts.length<(a.target?.min??1)){if(a.target?.pick==='fixed')st.fixedLost=true;continue;}
   const dist=a.distribution==='player-choice'?st.distribution:a.distribution;if(!['same','distinct','primary-double-secondary','split-total'].includes(dist))continue;
   const planned=contacts(a,ts,dist);if(!planned.length||!pay(state,a.cost,energyContributions))continue;
   const remember=a.store??a.target?.remember;
   if(remember==='first'){st.firstTarget=saved(planned[0].t);st.firstHitTarget=null;st.firstDamage=null;st.fixedLost=false;}
   if(remember==='previous')st.previousTarget=saved(planned[0].t);
   if(!st.firstTarget)st.firstTarget=saved(planned[0].t);
   const simultaneousGroup=a.timing==='simultaneous'?m.id+'@'+b.ply+':sim':null;
   for(const [ci,c] of planned.entries()){
    if(!alive(side.ships[0])||!alive(enemy.ships[0])||!side.machines.includes(m)||!h.unitEnabled(m,b.ply)||h.unitSilenced(m,b.ply)||h.weaponSlotLocked(side,m.slot,b.ply))break;
    const target=legal(state).find(t=>key(t)===key(c.t));if(!target||(a.timing!=='simultaneous'&&!conditions(state,a.conditions,target)))continue;
    if(dist==='distinct'&&state.seen.has(key(target)))continue;
    let raw=a.progressPackets?a.progressPackets[Math.min(st.progress||0,a.progressPackets.length-1)]:c.raw;
    if(a.bonus&&conditions(state,a.bonus.when,target)&&pay(state,a.bonus.cost,energyContributions))raw+=a.bonus.amount*(a.bonus.scale?.kind==='discard-count'?countDiscard(state,a.bonus.scale):1);
    // Never exceed the user-approved lifetime nominal, even for an erroneous recipe.
    const left=recipe.maxNominalDamageLifetime-st.nominalTotal;
    if(raw>left)throw Error('Expansion nominal cap exceeded: '+m.sourceCardId);
    if(!(raw>0))continue;
    const power=h.arsenalBonus(side,m,b.ply,raw);if(!(power>0)||side.fireBlocked||side.fireDisabledUntil>b.ply)continue;
    st.nominalTotal+=raw;
    const prior=ctx.attackElement;ctx.attackElement=m.weaponElementId;
    const eventStart=events.length;let hit;try{hit=h.linceHit(b,ctx,events,target,power,m.sourceCardId,order,false,0);}finally{ctx.attackElement=prior;}
    const actual=hit.damage||0,final=hit.target??target,unit=final.kind==='part'?enemy.ships[0]:final.unit;
    const killed=!alive(unit);st.lastDamage=actual;st.lastHitTarget=saved(final);st.lastKilled=killed&&actual>0;
    if(st.firstDamage==null){st.firstDamage=actual;st.firstHitTarget=saved(final);}
    if(remember==='first-hit'&&ci===0){st.firstTarget=saved(final);st.firstHitTarget=saved(final);st.firstDamage=actual;}
    state.seen.add(key(target));state.seen.add(key(final));
    if(a.progressAdvance==='last-damage-positive'&&actual>0)st.progress=(st.progress||0)+1;
    const field=final.kind==='part'?'damage':final.kind==='escort'?'escortDamage':final.kind==='machine'?'machineDamage':'moduleDamage';
    if(actual){shot[field]+=actual;shot.targets.push({kind:final.kind,id:final.unit.id,damage:actual,destroyed:killed});}
    impacts.push({shot:impacts.length+1,nominalDamage:raw,appliedPower:power,actualDamage:actual,projectileEmitted:true,defenseBlocked:!!hit.blocked||actual===0&&events.slice(eventStart).some(e=>e.kind==='block'||e.kind==='counter-effect'&&e.phase==='prevent'),absorbed:!!hit.absorbed,hologramDestroyed:!!hit.hologramDestroyed,destroyed:killed,targetKind:final.kind,targetId:final.unit.id,groupId:simultaneousGroup,timing:a.timing,actionIndex:ai});
   }
  }
  if(m.deployedPly===b.ply)shot.played.push(m.sourceCardId);
  if(impacts.length)m.counterLastFirePly=b.ply;
  events.push(h.emit(b,ctx.who,'weapon-designed-shot',m.name+' · '+impacts.reduce((n,x)=>n+x.actualDamage,0)+' HP',{...baseEvent,hitCount:impacts.length,impacts,actualDamage:impacts.reduce((n,x)=>n+x.actualDamage,0),energyContributions,projectileEmitted:impacts.some(x=>x.projectileEmitted)}));
 }
 return shot;
}
export function applyExpansionWeakening(unit,amount,ply,{autonomous=false}={}){
 const debuff=unit?.robotExpansionWeakening;
 if(!debuff||!(amount>0)||debuff.untilPly!=null&&debuff.untilPly<=ply||debuff.scope==='next-autonomous'&&!autonomous)return {amount,reduced:0};
 const reduced=Math.min(amount,debuff.amount);delete unit.robotExpansionWeakening;return {amount:amount-reduced,reduced,cardId:debuff.cardId};
}
