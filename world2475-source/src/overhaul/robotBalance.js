// Fantasy card game only. Preserve existing identities, rule-specific combos and
// per-action defence semantics. Changed cards redistribute nominal HP over active
// turns; never multiply the original total by the new duration.
import {CURRENT_WEAPON_CARDS,WEAPON_NEAR_FINAL_BY_ID} from '../fleetNext/weaponRarityEvolutions.js';
import {approvedWeaponSalvo} from '../fleetNext/approvedWeaponSalvos.js';
import {shadowBaseMachine} from '../antilightPiercerSpec.js';
const tierMap={Comune:0,Rara:1,Epica:2,Leggendaria:3};
export const ROBOT_CATALOG=Object.freeze([...CURRENT_WEAPON_CARDS]);
const safeModes=new Set(['base-shot','double-shot','sweep-shot','repeat-shot']);
const safePatterns=new Set(['single','metal-base-shot','target-dependent','multi','spread','sweep','repeat']);
const familyOf=c=>c.weaponFamilyId||c.id.replace(/-rarity-[rel]$/,'');
const specFor=c=>WEAPON_NEAR_FINAL_BY_ID[c.id]?.effectSpec||c.effectSpec;
const protectedBurstFamily=new Set(['weapon-confirmed-metallic-maglio','weapon-confirmed-metallic-slitta']);
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0;};
function makePlan(c){
 const s=specFor(c),p=s.weaponProfile||{},familyId=familyOf(c),tier=tierMap[c.rarita]??0;
 const mode=s.damageMode||s.type,pattern=p.pattern||mode;
 const current=c.effectSpec,live=current.weaponProfile||{};
 const nominal=mode==='base-shot'?shadowBaseMachine({sourceCardId:c.id,baseDamage:current.baseDamage},true).baseDamage:(live.baseDamage??current.baseDamage??null);
 const before=p.durationTurns||s.durationTurns||1;
 // Signature combos, status, variable costs, conditional stages and HP
 // sacrifices are timing-dependent. Do not extend them indirectly.
 const simple=(safeModes.has(mode)||(mode==='designed-shot'&&!p.nextBalanced&&!p.provisional&&safePatterns.has(pattern)));
 const eligible=simple&&!protectedBurstFamily.has(familyId);
 const duration=eligible&&before===1?2:before;
 const trueHits=s.shotCount||p.shots||1;
 const oldSalvo=approvedWeaponSalvo(c.id);
 // Visible packets per original real impact, not repeated damage checks.
 const visualPackets=oldSalvo?.count>1?oldSalvo.count:protectedBurstFamily.has(familyId)?oldSalvo?.count||1:pattern==='boreal-binary'?2:trueHits>1?1+Number(tier===3):[2,3,4,5][tier];
 const effectName=familyId.replace(/^weapon-(?:base-|designed-|confirmed-|new-|transferred-)?/,'').replace(/-/g,' ');
 return Object.freeze({cardId:c.id,familyId,name:c.nome||c.name,elementId:c.elementId||s.elementId||'void',rarity:c.rarita,tier,pattern,mode,
   originalTurns:before,durationTurns:duration,enabled:duration!==before,
   trueHitsPerActivation:trueHits,visualPackets:Math.max(1,visualPackets), visualOnlyPackets:true,
   effectName,hash:hash(c.id),familyHash:hash(familyId),
   originalBaseDamage:nominal,strategicPrintedDamage:p.baseDamage??s.baseDamage??null,
   reason:!eligible?'protected-mechanics':duration!==before?'redistribute-across-two-own-turns':'already-multiturn'});
}
export const ROBOT_BALANCE_PLANS=Object.freeze(Object.fromEntries(ROBOT_CATALOG.map(c=>[c.id,makePlan(c)])));
export const robotPlan=id=>ROBOT_BALANCE_PLANS[id]||null;
/** Actual own-turn calendar, inclusive of deploy turn and exclusive of expiry. */
export function robotDurationTurns(cardOrId,original){
 const id=typeof cardOrId==='string'?cardOrId:cardOrId?.id,plan=robotPlan(id);
 return plan?.enabled?plan.durationTurns:original;
}
export function robotOwnStage(machine,ply){
 if(!Number.isInteger(machine?.deployedPly)||!Number.isInteger(ply))return null;
 const stage=1+(ply-machine.deployedPly)/2;
 return Number.isInteger(stage)&&stage>=1?stage:null;
}
export function robotHasExtendedLifetime(machine,plan=robotPlan(machine?.sourceCardId)){
 if(!plan?.enabled||!Number.isFinite(machine?.untilPly)||!Number.isFinite(machine?.deployedPly))return false;
 // Bonus turns extend expiry without changing the schedule established at deployment.
 const baseTurns=machine.robotBaseDurationTurns??(machine.untilPly-machine.deployedPly)/2;
 return baseTurns>=plan.durationTurns;
}
// Added turns retain the original printed schedule, and only repeat the last ordinary shot.
export function extendRobotAttackTurns(machine,turns,ply){
 if(!machine||!Number.isInteger(turns)||turns<1||!Number.isFinite(machine.untilPly)||machine.untilPly<=ply)return false;
 if(!Number.isFinite(machine.robotBaseDurationTurns)){
  machine.robotBaseDurationTurns=Math.max(1,Math.ceil((machine.untilPly-(machine.deployedPly??ply))/2));
 }
 machine.robotExtraTurns=(machine.robotExtraTurns||0)+turns;
 machine.untilPly+=turns*2;
 return true;
}
export function robotExtraActivationReady(machine,ply){
 const stage=robotOwnStage(machine,ply),base=machine?.robotBaseDurationTurns;
 return stage!==null&&Number.isInteger(base)&&stage>base&&stage<=base+(machine.robotExtraTurns||0)&&ply<machine.untilPly;
}
export function robotRepeatReady(machine,ply,legacyReady){
 if(robotExtraActivationReady(machine,ply))return true;
 const plan=robotPlan(machine?.sourceCardId);
 if(!robotHasExtendedLifetime(machine,plan))return !!legacyReady;
 // Legacy machines lacking the new duration must not silently gain another turn.
 const stage=robotOwnStage(machine,ply);
 return stage!==null&&stage<=plan.durationTurns&&(!Number.isFinite(machine.untilPly)||ply<machine.untilPly);
}
export function robotNominalForTurn(machine,ply,raw){
 const plan=robotPlan(machine?.sourceCardId);
 if(!robotHasExtendedLifetime(machine,plan)||!Number.isFinite(raw)||raw<=0)return raw;
 const stage=robotOwnStage(machine,ply);
 if(stage===null||stage>plan.durationTurns&&!robotExtraActivationReady(machine,ply))return 0;
 // Share existing nominal integer over all turns. Normal Arsenal, Terrain,
 // affinity and Defence logic runs afterwards.
 const total=Math.max(0,Math.round(raw)),n=plan.durationTurns;
 return Math.floor(total/n)+(Math.min(stage,plan.durationTurns)<=total%n?1:0);
}
export function robotTurnDamage(raw,turns){
 if(!Number.isFinite(raw)||!Number.isInteger(turns)||turns<1)return [];
 const n=Math.max(0,Math.round(raw));return Array.from({length:turns},(_,i)=>Math.floor(n/turns)+(i<n%turns?1:0));
}
export function robotBalanceSummary(){
 const plans=Object.values(ROBOT_BALANCE_PLANS);
 return {cards:plans.length,families:new Set(plans.map(p=>p.familyId)).size,
  extended:plans.filter(p=>p.enabled).length,originalSingle:plans.filter(p=>p.originalTurns===1).length,
  proposedSingle:plans.filter(p=>p.durationTurns===1).length,byElement:Object.fromEntries([...new Set(plans.map(p=>p.elementId))].map(e=>[e,plans.filter(p=>p.elementId===e).length]))};
}
export function robotCardTiming(id,locale='en'){
 const c=ROBOT_CATALOG.find(x=>x.id===id),plan=robotPlan(id);if(!c||!plan)return null;
 const s=c.effectSpec,p=s.weaponProfile||{},it=String(locale).toLowerCase().startsWith('it'),turns=plan.durationTurns;
 const raw=plan.originalBaseDamage;
 const damage=plan.pattern==='target-dependent'&&plan.enabled?(it?'Supporto':'Support')+' '+robotTurnDamage(p.supportDamage,turns).join(' + ')+' / '+(it?'Madre':'Mother')+' '+robotTurnDamage(p.motherDamage,turns).join(' + '):
  plan.enabled&&raw!==null?robotTurnDamage(raw,turns).join(' + '):null;
 const target=plan.mode==='sweep-shot'||plan.pattern==='sweep'?(it?'per bersaglio operativo':'per operational target'):
  plan.pattern==='spread'?(it?'per colpo distribuito':'per distributed hit'):
  plan.trueHitsPerActivation>1?(it?'per colpo indipendente':'per independent hit'):'';
 const text=plan.enabled?(it?
   'Attiva per '+turns+' turni propri, incluso il turno di posa. '+(damage?damage+' HP nominali '+target+'; ':'')+(plan.trueHitsPerActivation>1?plan.trueHitsPerActivation+' colpi indipendenti per turno. ':'')+'Il danno nominale complessivo originale è distribuito nei due turni. Rarità della Madre, Difese, copertura, elemento e Terreno si applicano normalmente a ogni attivazione.':
   'Active for '+turns+' own turns, including deployment. '+(damage?damage+' nominal HP '+target+'; ':'')+(plan.trueHitsPerActivation>1?plan.trueHitsPerActivation+' independent hits each turn. ':'')+'The original total nominal damage is spread over both turns. Mother rarity, defences, cover, element and Terrain apply normally to each activation.'):null;
 return {cardId:id,durationTurns:turns,damageByTurn:damage,newDescription:text,visualPackets:plan.visualPackets,
  durationLabel:turns+' '+(it?(turns===1?'turno proprio':'turni propri'):(turns===1?'own turn':'own turns'))};
}
/** Replace only actual rules changed by this proposal; preserve protected text. */
export function robotLocalizedOverride(id,locale,original){
 const timing=robotCardTiming(id,locale);
 return timing?.newDescription?{...original,description:timing.newDescription,duration:timing.durationLabel,robotDurationTurns:timing.durationTurns,damageByTurn:timing.damageByTurn}:original;
}
