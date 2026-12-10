import {activeTerrain} from '../fleetNext/terrains.js';
// Pure, deterministic presentation/mechanics adapters. Callers must commit the
// plans atomically inside the combat transaction. No hidden state is emitted
// before an authorized reveal; no live registry is modified by imports.
import {REMAINING_COUNTER_BY_ID,counterRarityRank} from './counterRemainderCatalog.js';
const other=w=>w==='A'?'B':'A',living=u=>!!u&&u.hp>0&&!u.destroyed&&!u.dismantled;
const spec=d=>REMAINING_COUNTER_BY_ID[d?.id]?.effectSpec||null;
const eligible=(d,ply)=>!!spec(d)&&(d.untilPly==null||d.untilPly>ply);
export function stageRemainderEntry(cardId,source,who,ply){
 const def=REMAINING_COUNTER_BY_ID[cardId];if(!def||!source||!['A','B'].includes(who)||!Number.isInteger(ply))throw new Error('Invalid Counter staging');
 const s=def.effectSpec,covered=s.mode==='covered';
 return {id:cardId,source,rarita:def.rarita,ownerWho:who,hidden:covered,armedAtPly:covered?ply:null,activatedPly:ply,untilPly:covered||s.turns==null?null:ply+2*s.turns,counterRemainderFamily:s.family,counterElement:'neutral'};
}
export const activeRemainders=(b,w,family,mode='open')=>(b?.sides?.[w]?.defenses||[]).filter(d=>eligible(d,b.ply)&&spec(d).family===family&&spec(d).mode===mode);
export const enemyRemainderBlocks=(b,actor,family)=>activeRemainders(b,other(actor),family).length>0;
export const energyLocked=(b,actor)=>enemyRemainderBlocks(b,actor,'D16');
export const characterSuppressed=(b,actor)=>enemyRemainderBlocks(b,actor,'D20');
export const fusionLocked=(b,actor)=>enemyRemainderBlocks(b,actor,'D21');
export const discardAbilityLocked=(b,actor)=>enemyRemainderBlocks(b,actor,'D24');
export const comboSuppressed=(b,actor)=>enemyRemainderBlocks(b,actor,'D25');
// Presentation only: emit only when an actual explicit combination condition
// was met and D25 prevented its paired benefit. Never invent a blocked shot.
export function recordComboSuppression(b,ctx,events,emit,m,partner=null,key='pair'){
 const actor=ctx?.who,owner=other(actor),d=activeRemainders(b,owner,'D25')[0];
 if(!d||!m?.sourceCardId)return false;
 const partnerId=partner?.sourceCardId||partner?.cardId||null;
 const dedup=[key,m.id||m.sourceCardId,partner?.id||partnerId||'token'].join('|');
 const used=ctx.counterComboVisualKeys??=new Set();if(used.has(dedup))return false;used.add(dedup);
 events.push(emit(b,owner,'counter-effect','Interferenza combinata · combo interrotta',{
  family:'D25',element:'neutral',phase:'prevent',action:'combo-suppressed',cardId:d.id,
  targetWho:actor,targetKind:'robot',targetId:m.id||null,targetSlot:m.slot??null,attackCardId:m.sourceCardId,
  comboPartnerId:partnerId,comboPartnerSlot:partner?.slot??null,comboKey:key
 }));
 return true;
}

const amount=(n)=>Math.max(0,Number.isFinite(n)?Math.round(n):0);
const reduce=(n,p)=>Math.max(0,Math.round(n*(1-p/100)));
// Explicit owner and policy callback required for covered cards. In production
// caller must feed the existing D13/Prisma/expiry legal trigger check; no
// default "allow" prevents accidentally bypassing an established trap seal.
function trapCandidates(b,owner,actor,canTrigger){if(typeof canTrigger!=='function'||owner===actor)return [];
 return (b?.sides?.[owner]?.defenses||[]).filter(d=>d.hidden===true&&eligible(d,b.ply)&&spec(d)?.mode==='covered'&&canTrigger(b,owner,d,actor)===true);
}
const publicEvent=(d,w,phase,action,detail={})=>({kind:'counter-effect',who:w,family:spec(d)?.family,element:'neutral',phase,action,cardId:d.id,...detail});
const consume=(d,w,action,detail={})=>({source:d.source,owner:w,cardId:d.id,event:publicEvent(d,w,'reveal',action,detail)});
// Returns strongest elemental mitigation only; stack order against existing
// Counter mitigations must be decided at the existing contact hook.
export function elementalProtectionPlan(b,defender,element,rawDamage){
 const raw=amount(rawDamage),entries=activeRemainders(b,defender,'D02').filter(d=>spec(d).elementId===element).sort((a,z)=>spec(z).reduction-spec(a).reduction);
 const d=entries[0];if(!d||!raw)return {damage:raw,prevented:0,events:[]};
 const damage=reduce(raw,spec(d).reduction),prevented=raw-damage;
 return {damage,prevented,events:prevented?[publicEvent(d,defender,'prevent','elemental-aegis',{targetWho:defender,amount:prevented,damageElement:element})]:[]};
}
// D01 requires the finalized real-contact list from a deterministic resolution
// plan; never use nominal damage or apply this retroactively after a KO.
// If caller cannot supply a transactional plan before HP writes, gate D01.
export function peakAbsorptionPlan(entry,contacts=[],units=[]){
 const s=spec(entry);if(s?.family!=='D01')return null;
 const strongest=contacts.map((c,index)=>({...c,index})).filter(c=>Number.isFinite(c.damage)&&c.damage>0&&!c.blocked).sort((a,z)=>z.damage-a.damage||a.index-z.index)[0];
 if(!strongest)return null;const reduction=amount(strongest.damage)-reduce(amount(strongest.damage),s.reduction);
 const target=units.filter(living).slice().sort((a,z)=>a.hp-z.hp||String(a.id).localeCompare(String(z.id)))[0];
 const healing=target?Math.min(Math.max(0,target.maxHp-target.hp),reduction):0;
 return {contactIndex:strongest.index,contactId:strongest.id,reduction,damage:amount(strongest.damage)-reduction,healTargetId:target?.id||null,healing,transactionalOnly:true};
}
// T02/T12 one-use damaging contact. Pass hit after legal target redirection,
// before modifying HP. The returned consumption must be committed immediately.
export function coveredContactPlan(b,{actor,defender=other(actor),damage,kind,unitId,sourceCardId,sourceCategory,bypass=false},canTrigger){
 let raw=amount(damage);if(!raw)return {damage:raw,consumed:null};
 for(const d of trapCandidates(b,defender,actor,canTrigger)){const s=spec(d);
  if(s.family==='T02'){const left=reduce(raw,s.reduction);return {damage:left,consumed:consume(d,defender,'first-absorption',{targetWho:defender,targetKind:kind,targetId:unitId,amount:raw-left,attackCardId:sourceCardId})};}
  if(s.family==='T12'&&sourceCategory==='weapon'&&bypass&&kind==='part')return {damage:0,consumed:consume(d,defender,'false-target',{targetWho:defender,targetKind:kind,targetId:unitId,amount:raw,attackCardId:sourceCardId})};
 }return {damage:raw,consumed:null};
}
// T03 is checked AFTER commitGeneratorFiring; do not refund spent cards or
// reset cooldown. A generator that cannot actually fire never triggers it.
export function coveredGeneratorPlan(b,actor,fired,canTrigger){
 if(fired?.tier!=='heavy')return null;const owner=other(actor),d=trapCandidates(b,owner,actor,canTrigger).find(e=>spec(e).family==='T03');
 return d?consume(d,owner,'heavy-intercept',{targetWho:owner,targetKind:'mother',amount:0}):null;
}
// Activation trap matching; called before card execution, after normal
// validation. Traps are a separate mode, not editorial Counter category.
export function remainderCategory(def,legacyRole){if(!def)return null;if(def.counterMode==='covered'||def.kind==='trap'||legacyRole==='trap')return 'trap';if(def.counterMode==='open'||def.kind==='defense'||legacyRole==='defense')return 'defense';if(def.kind==='character'||legacyRole==='character')return 'character';if(def.kind==='terrain'||legacyRole==='terrain')return 'terrain';if(def.effectSpec?.type==='deployMachine'||legacyRole==='weapon'||def.id?.startsWith('weapon-'))return 'weapon';if(def.effectSpec?.type==='shipFusion'||legacyRole==='strategy'||def.kind==='attack')return 'strategy';return legacyRole||null;}
export function coveredActivationPlan(b,{actor,def,legacyRole,isRealActivation=true,searchKind,protectsOwnerHand=false},canTrigger){
 if(!isRealActivation||!def)return null;const owner=other(actor),cat=remainderCategory(def,legacyRole),rr=counterRarityRank(def.rarita||def.rarity);
 for(const d of trapCandidates(b,owner,actor,canTrigger)){const s=spec(d);
  if(s.family==='T05'&&def.effectSpec?.type==='shipFusion'||s.family==='T06'&&cat==='terrain'&&activeTerrain(b.terrain,b.ply).id||s.family==='T07'&&searchKind==='targeted-deck'||s.family==='T08'&&cat==='strategy'&&protectsOwnerHand||s.family==='T21'&&cat===s.cancelCategory&&rr>0&&rr<=counterRarityRank(s.grade)){
   return consume(d,owner,'activation-cancel',{targetWho:actor,targetKind:'card',targetId:def.id,triggerCardId:def.id,cancelCategory:cat});
  }
 }return null;
}
// T13/T14 hook at precise Robot Attack activation/pre-fire boundary.
// Current first blocked turn is the firing owner's turn (ply, ply+2,...).
export function coveredRobotPlan(b,{actor,cardId,unitId,slot,newlyPlayed,persistentReactivation=false},canTrigger){
 const owner=other(actor);
 for(const d of trapCandidates(b,owner,actor,canTrigger)){const s=spec(d);
  if(s.family==='T13'&&persistentReactivation&&!newlyPlayed)return {...consume(d,owner,'early-termination',{targetWho:actor,targetKind:'machine',targetId:unitId,targetSlot:slot,triggerCardId:cardId}),remove:true};
  if(s.family==='T14'&&newlyPlayed)return {...consume(d,owner,'robot-lock',{targetWho:actor,targetKind:'machine',targetId:unitId,targetSlot:slot,triggerCardId:cardId}),remove:s.remove===true,blockedUntilPly:s.remove?null:b.ply+2*s.turns};
 }return null;
}
export function coveredRevivalPlan(b,{owner,support,attacker},canTrigger){
 if(!support||support.hp>0||support.counterClone||support.counterRemainderRevived)return null;
 const d=trapCandidates(b,owner,attacker,canTrigger).find(e=>spec(e).family==='T20');if(!d)return null;
 const hp=Math.min(support.maxHp,Math.max(1,Math.round(support.maxHp*.10)));
 return {hp,patch:{hp,destroyed:false,linked:true,supportObservedHp:hp,supportDeathResolved:true,counterRemainderRevived:true},consumed:consume(d,owner,'emergency-revival',{targetWho:owner,targetKind:'escort',targetId:support.id,targetSlot:support.slot,amount:hp})};
}
// T24 triggers only after three successfully completed card plays, not merely
// three selection indices. Consume at end of opponent turn.
export function coveredTacticalPlan(b,actor,actualPlays,canTrigger){
 if(actualPlays!==3)return null;const owner=other(actor),d=trapCandidates(b,owner,actor,canTrigger).find(e=>spec(e).family==='T24');
 return d?{...consume(d,owner,'tactical-advantage',{targetWho:owner,amount:1}),nextOwnPly:b.ply+1,maxCards:4}:null;
}
export const tacticalPlayCap=(b,owner,normalCap)=>b?.sides?.[owner]?.counterRemainderTacticalPly===b.ply?Math.max(4-(b.sides[owner].sequentialPlayed?.length||0)-(b.sides[owner].characterPlayed?1:0),normalCap):normalCap;
// D21 borrow plan chooses most recent actual compatible Fusion. Caller must
// use canonical compatibility + card-instance ownership ledger; never grant
// collection ownership. If no candidate passes, the restriction still applies.
export function fusionBorrowPlan(b,owner,entry,cardFor,isCompatible){
 if(spec(entry)?.family!=='D21'||entry.fusionBorrowed||typeof isCompatible!=='function'||typeof cardFor!=='function')return null;
 const enemy=other(owner),discard=b?.sides?.[enemy]?.discard||[];
 for(let i=discard.length-1;i>=0;i--){const id=discard[i],def=cardFor(id);
  if(def?.effectSpec?.type==='shipFusion'&&isCompatible(b,owner,def)===true)return {from:enemy,to:owner,discardIndex:i,id,source:entry.source,battleOnly:true,entryPatch:{fusionBorrowed:true}};
 }return null;
}
// T22 conversion keeps rarity and same bonus profile through the authoritative
// terrain catalog (not a recolored ID). A missing equivalent never triggers.
export function terrainMutationPlan(b,actor,terrainDef,terrainCatalog,canTrigger){
 const owner=other(actor),d=trapCandidates(b,owner,actor,canTrigger).find(e=>spec(e).family==='T22');
 if(!d||!terrainDef)return null;const element=b.sides[owner]?.ships?.[0]?.element,old=terrainDef.effectSpec;
 if(!element||!old)return null;const next=terrainCatalog.find(c=>c.rarita===terrainDef.rarita&&c.effectSpec?.elementId===element&&c.effectSpec?.attackPercent===old.attackPercent&&c.effectSpec?.defensePercent===old.defensePercent&&c.effectSpec?.mode===old.mode);
 if(!next||next.id===terrainDef.id)return null;
 return {id:next.id,consumed:consume(d,owner,'terrain-mutation',{targetWho:actor,targetKind:'terrain',targetId:next.id,triggerCardId:terrainDef.id})};
}
export const HOOK_READY_FAMILIES=Object.freeze(['D01','D02','D16','D24','D25','T02','T03','T05','T06','T07','T08','T12','T13','T14','T17','T20','T21','T24']);
export const TRANSACTION_GATED_FAMILIES=Object.freeze(['D20','D21','T01','T04','T09','T10','T11','T15','T16','T18','T19','T22','T23','T25','T26']);

// The complex families deliberately return intents, never mutate card zones.
// Each caller must use the existing legal play/fusion/target resolver and
// commit unique instance ownership. A missing authoritative callback => no cue.
const findTrap=(b,actor,family,canTrigger)=>trapCandidates(b,other(actor),actor,canTrigger).find(d=>spec(d).family===family);
const weakest=(entries,power)=>entries.filter(x=>Number.isFinite(power(x))).slice().sort((a,z)=>power(a)-power(z)||String(a.id??a.cardId).localeCompare(String(z.id??z.cardId)))[0];
const strongest=(entries,power)=>weakest(entries,x=>-power(x));
export function swapRobotIntent(b,actor,enemyMachine,ownActive,power,canTrigger){
 const d=findTrap(b,actor,'T01',canTrigger);if(!d||!enemyMachine||typeof power!=='function'||!Number.isFinite(power(enemyMachine)))return null;
 const eligible=(ownActive||[]).filter(x=>x.id&&!x.counterBorrowed&&!x.counterClone&&x.hp>0&&!x.destroyed);
 const low=weakest(eligible,power);if(!low||power(enemyMachine)<=power(low)||enemyMachine.counterBorrowed||enemyMachine.counterClone)return null;
 return {transactionalOnly:true,swap:[{who:actor,unitId:enemyMachine.id,slot:enemyMachine.slot},{who:other(actor),unitId:low.id,slot:low.slot}],restoreAtPly:b.ply+2,consumed:consume(d,other(actor),'reverse-exchange',{targetWho:actor,targetId:enemyMachine.id,targetSlot:enemyMachine.slot,ownMachineId:low.id,ownSlot:low.slot})};
}
export function redirectSupportIntent(b,actor,hit,legalTargets,canTrigger){
 const d=findTrap(b,actor,'T04',canTrigger);if(!d||hit.kind!=='escort'||hit.damage<=0||typeof legalTargets!=='function')return null;
 const list=legalTargets(b,actor,hit).filter(living);if(!list.length)return null;
 // Selection is unresolved; report the legal options, not a fictitious target.
 const target=[...list].sort((a,z)=>a.hp-z.hp||(a.slot??0)-(z.slot??0)||String(a.id).localeCompare(String(z.id)))[0];
 return {owner:other(actor),redirectTargetId:target.id,redirectTargetSlot:target.slot,damage:hit.damage,originalTargetId:hit.id,
  consumed:consume(d,other(actor),'ricochet',{targetWho:actor,targetKind:'escort',targetId:target.id,targetSlot:target.slot,originalTargetId:hit.id,amount:hit.damage})};
}
export function energyTheftIntent(b,actor,energyCard,canTrigger){
 const d=findTrap(b,actor,'T09',canTrigger);if(!d||!energyCard||energyCard.effectSpec?.type!=='energy')return null;
 return {transactionalOnly:true,cardId:energyCard.id,from:actor,to:other(actor),neutralize:true,originalOwner:actor,source:d.source,consumed:consume(d,other(actor),'energy-theft',{targetWho:actor,triggerCardId:energyCard.id})};
}
export function retaliatoryDiscardIntent(b,actor,{kind,actualCount,chosenCard,ownZone},canTrigger){
 const family=kind==='retrieve'?'T10':kind==='forced-discard'?'T11':null,d=family&&findTrap(b,actor,family,canTrigger);if(!d||actualCount<=0||!chosenCard||!Array.isArray(ownZone)||!ownZone.includes(chosenCard))return null;
 return {transactionalOnly:true,from:family==='T10'?other(actor):actor,to:family==='T10'?'hand':'discard',cardId:chosenCard,consumed:consume(d,other(actor),family==='T10'?'twin-salvage':'counter-discard',{targetWho:family==='T10'?other(actor):actor,targetId:chosenCard})};
}
export function reverseSabotageIntent(b,actor,removal,legalEquivalent,canTrigger){
 const d=findTrap(b,actor,'T15',canTrigger);if(!d||!['temporary-component','robot-attack'].includes(removal?.kind)||typeof legalEquivalent!=='function')return null;
 const partner=legalEquivalent(b,actor,removal);if(!partner?.id)return null;
 return {transactionalOnly:true,negateOriginal:true,applyTo:{who:actor,id:partner.id,kind:partner.kind||removal.kind},consumed:consume(d,other(actor),'reverse-sabotage',{targetWho:actor,targetId:partner.id})};
}
export function strategicImprintIntent(b,actor,def,completed,canTrigger){
 const d=findTrap(b,actor,'T16',canTrigger);if(!d||!completed||remainderCategory(def)!=='strategy'||def.effectSpec?.type==='shipFusion')return null;
 return {transactionalOnly:true,cardId:def.id,to:other(actor),ephemeral:true,expiresAfterPly:b.ply+1,consumed:consume(d,other(actor),'strategic-imprint',{targetWho:other(actor),triggerCardId:def.id})};
}
export function immediateRobotIntent(b,actor,hit,ownHand,freeSlots,power,isLegalPlay,canTrigger){
 const d=findTrap(b,actor,'T17',canTrigger);if(!d||hit?.damage<=0||!freeSlots?.length||typeof power!=='function'||typeof isLegalPlay!=='function')return null;
 const legal=(ownHand||[]).filter(x=>remainderCategory(x.def||x)==='weapon'&&isLegalPlay(b,other(actor),x,freeSlots[0])===true);
 const picked=legal.filter(x=>Number.isFinite(power(x))).slice().sort((a,z)=>power(a)-power(z)||(a.handIndex??0)-(z.handIndex??0))[0];if(!picked)return null;
 return {transactionalOnly:true,afterHit:true,cardId:picked.cardId||picked.id,instance:picked.instanceId||null,slot:freeSlots[0],useNormalCostAndDuration:true,preventRecursion:true,consumed:consume(d,other(actor),'immediate-robot',{targetWho:other(actor),targetSlot:freeSlots[0],triggerCardId:picked.cardId||picked.id})};
}
export function boostTheftIntent(b,actor,bonus,ownActive,power,canTrigger){
 const d=findTrap(b,actor,'T18',canTrigger);if(!d||bonus?.kind!=='strategy-robot-boost'||!Number.isFinite(bonus.amount)||bonus.amount<=0||typeof power!=='function')return null;
 const low=weakest((ownActive||[]).filter(living),power);if(!low)return null;
 return {transactionalOnly:true,removeOnlyBonus:true,bonusAmount:bonus.amount,applyTo:low.id,expiresOnNextAttack:true,consumed:consume(d,other(actor),'boost-theft',{targetWho:other(actor),targetId:low.id,amount:bonus.amount})};
}
export function temporalCloneIntent(b,actor,enemyDuration,ownHand,power,canTrigger){
 const d=findTrap(b,actor,'T19',canTrigger);if(!d||!Number.isInteger(enemyDuration)||enemyDuration<1||typeof power!=='function')return null;
 const pick=strongest((ownHand||[]).filter(x=>remainderCategory(x.def||x)==='weapon'&&!x.counterClone),power);if(!pick)return null;
 return {transactionalOnly:true,cardId:pick.cardId||pick.id,instanceId:pick.instanceId||null,extraOriginalTurns:enemyDuration,enemyDurationUnchanged:true,consumed:consume(d,other(actor),'temporal-clone',{targetWho:other(actor),targetId:pick.cardId||pick.id,amount:enemyDuration})};
}
export function motherResponseIntent(b,actor,fired,legalRapidPreview,canTrigger){
 const d=findTrap(b,actor,'T23',canTrigger);if(!d||fired?.tier!=='heavy'||typeof legalRapidPreview!=='function')return null;
 const rapid=legalRapidPreview(b,other(actor));if(rapid?.ready!==true||rapid?.tier!=='quick'||rapid?.physicalCards<2||!(rapid?.physicalCardsCost>0))return null;
 return {transactionalOnly:true,actor:other(actor),rapid,normalEnergySpend:true,normalCooldown:true,preventRecursion:true,afterIncomingHit:true,consumed:consume(d,other(actor),'mother-response',{targetWho:actor})};
}
export function counterCloneIntent(b,actor,played,{isRecursive=false,isEligibleCopy},canTrigger){
 if(!played?.def||isRecursive||typeof isEligibleCopy!=='function')return null;
 const category=remainderCategory(played.def,played.legacyRole),rank=counterRarityRank(played.def.rarita);
 for(const d of trapCandidates(b,other(actor),actor,canTrigger)){const s=spec(d);if(!['T25','T26'].includes(s.family)||rank===0||rank>counterRarityRank(s.grade))continue;
  if(s.family==='T26'&&category!=='weapon'||s.family==='T25'&&!['weapon','character','strategy','defense'].includes(category))continue;
  const destination=isEligibleCopy(b,other(actor),played);if(!destination?.legal)continue;
  return {transactionalOnly:true,copyCardId:played.def.id,originalStays:true,battleOnly:true,recursive:false,destination,damageBoost:s.boost||0,consumed:consume(d,other(actor),'counter-clone',{targetWho:other(actor),triggerCardId:played.def.id,amount:s.boost||0})};
 }return null;
}

export function synchronizeRemainderSuppressions(b){
 if(!b?.sides)return;
 for(const w of ['A','B']){const s=b.sides[w];if(!s)continue;
  for(const [field,locked] of [['counterEnergyLocked',energyLocked(b,w)],['counterDiscardLocked',discardAbilityLocked(b,w)],['counterCharacterSuppressed',characterSuppressed(b,w)],['counterComboSuppressed',comboSuppressed(b,w)]]){
   if(locked)s[field]=true;else delete s[field];
  }
 }
}
