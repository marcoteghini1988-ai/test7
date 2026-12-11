import {APPROVED_TEN_CAMPAIGN_ENCOUNTERS,APPROVED_TEN_GUARDIAN_ROSTER,APPROVED_ESCALATION_RULES} from '../officialBossMotherShips.js';
import {approvedCryptView} from './cryptProgression.js';
import {approvedVillageView,approvedMotherRepairStatus,normalizeApprovedVillage} from './villageProgression.js';
import {saveApprovedDeckSlot} from '../fleetNext/nextDeckLoadout.js';
import {approvedEquippedSupportRoster} from '../fleetNext/supportCollection.js';
import {supportDefinition} from '../fleetNext/supportCatalog.js';
import {GUARDIAN_COMBO_CARDS} from './guardianComboCards.js';

// Candidate opponents reuse the real official catalog and actual NPC decks.
// Exactly 7 per series, increasing difficulty independently for each series.
const seriesPlans=[
 [[1,'Comune'],[2,'Rara'],[4,'Rara'],[6,'Epica'],[7,'Epica'],[9,'Epica'],[8,'Leggendaria']],
 [[3,'Comune'],[1,'Rara'],[5,'Rara'],[4,'Epica'],[8,'Epica'],[10,'Epica'],[9,'Leggendaria']],
 [[5,'Comune'],[3,'Rara'],[6,'Rara'],[2,'Epica'],[7,'Epica'],[8,'Epica'],[10,'Leggendaria']]
];
const awards=GUARDIAN_COMBO_CARDS.filter(c=>!c.mythic);
export const APPROVED_ESCALATION_REWARD_IDS=Object.freeze(awards.map(c=>c.id));
export const APPROVED_ESCALATION_SERIES=Object.freeze(seriesPlans.map((plan,i)=>Object.freeze({
 id:i+1,rewardCardId:awards[i].id,rewardName:awards[i].nome,encounters:Object.freeze(plan.map(([order,rarity],index)=>{
  let source;
  if(rarity==='Leggendaria'){
   const g=APPROVED_TEN_GUARDIAN_ROSTER[order-1];
   source={...g,kind:'boss',id:g.bossEncounterId,sectorLevel:10,rarity};
  }else{
   const e=APPROVED_TEN_CAMPAIGN_ENCOUNTERS.find(x=>x.order===order&&x.rarity===rarity);
   if(!e)throw Error('Missing escalation opponent '+order+'/'+rarity);
   source={...e,kind:'preboss',motherId:e.cardId};
  }
  return Object.freeze({id:'ESC-'+(i+1)+'-'+(index+1),index,rarity,element:source.element,source:Object.freeze(source)});
 }))
})));
export function approvedEscalationView(inventory,collection,now=Date.now()){
 const v=normalizeApprovedVillage(inventory?.village,now),crypt=approvedCryptView(inventory,collection,now);
 return {unlocked:crypt.portalRevealed,series:APPROVED_ESCALATION_SERIES.map(s=>({...s,attempt:v.escalations[s.id]||null}))};
}
export function startApprovedEscalationAttempt(inventory,collection,supportCollection,seriesId,now=Date.now()){
 const view=approvedEscalationView(inventory,collection,now),series=view.series.find(s=>s.id===seriesId);
 if(!view.unlocked||!series)return {ok:false,reason:'secret_locked',inventory};
 if(series.attempt?.status==='active')return {ok:true,inventory,attempt:series.attempt,resume:true};
 if(series.attempt?.status==='completed')return {ok:false,reason:'already_completed',inventory};
 const village=normalizeApprovedVillage(inventory.village,now),slots=approvedVillageView(inventory,now);
 if(slots.motherSlots!==3||slots.deckSlots!==3)return {ok:false,reason:'three_slots_required',inventory};
 const mothers=(collection?.loadout||[]).slice(0,3).map(id=>collection.cards?.find(c=>c.instanceId===id));
 if(mothers.length!==3||mothers.some(m=>!m||!approvedMotherRepairStatus(inventory,m.instanceId,now).available)||new Set(mothers.map(m=>m.shipId)).size!==3)
  return {ok:false,reason:'three_available_mothers_required',inventory};
 const decks=village.savedDecks;
 for(let slot=0;slot<3;slot++){
  const deck=decks[slot];
  if(!Array.isArray(deck)||deck.length!==40||deck.some(id=>APPROVED_ESCALATION_REWARD_IDS.includes(id))||!saveApprovedDeckSlot(inventory,slot,deck,now).ok)
   return {ok:false,reason:'three_legal_decks_without_reward_cards',inventory};
 }
 const supports=approvedEquippedSupportRoster(supportCollection,inventory,now).map(s=>({supportId:s.id,instanceId:s.instanceId,rarita:s.rarita,level:s.level,slot:s.slot}));
 const attempt={id:'escalation:'+seriesId+':'+now+':'+(series.attempt?.serial||0),series:seriesId,status:'active',nextIndex:0,
  mothers:mothers.map(m=>({instanceId:m.instanceId,shipId:m.shipId,rarita:m.rarita})),decks:decks.map(d=>[...d]),supports,destroyed:[],serial:0,pending:null};
 return {ok:true,attempt,inventory:{...inventory,village:{...village,escalations:{...village.escalations,[seriesId]:attempt}}}};
}
export function reserveApprovedEscalationMatch(inventory,collection,seriesId,motherId,deckIndex,seed,now=Date.now()){
 const view=approvedEscalationView(inventory,collection,now),series=view.series.find(s=>s.id===seriesId),a=series?.attempt;
 if(!view.unlocked||a?.status!=='active')return {ok:false,reason:'no_active_attempt',inventory};
 if(a.pending)return {ok:false,reason:'match_pending',inventory};
 if(!a.mothers.some(m=>m.instanceId===motherId)||a.destroyed.includes(motherId)||!Number.isInteger(deckIndex)||deckIndex<0||deckIndex>=3||!Number.isSafeInteger(seed)||seed<=0)
  return {ok:false,reason:'invalid_selection',inventory};
 const opponent=series.encounters[a.nextIndex];
 if(opponent.source.designPending)return {ok:false,reason:'opponent_pending',inventory};
 const village=normalizeApprovedVillage(inventory.village,now),serial=a.serial+1;
 const pending={id:a.id+':match:'+serial,index:a.nextIndex,motherId,deckIndex,seed,startedAt:now};
 const attempt={...a,serial,pending};
 return {ok:true,pending,inventory:{...inventory,village:{...village,escalations:{...village.escalations,[seriesId]:attempt}}}};
}
export function approvedEscalationBattleContext(inventory,collection,seriesId,matchId,now=Date.now()){
 const view=approvedEscalationView(inventory,collection,now),series=view.series.find(s=>s.id===seriesId),a=series?.attempt,p=a?.pending;
 if(!view.unlocked||a?.status!=='active'||p?.id!==matchId)return null;
 const mother=a.mothers.find(m=>m.instanceId===p.motherId),opponent=series.encounters[p.index];
 if(!mother||a.destroyed.includes(mother.instanceId)||!opponent||opponent.source.designPending)return null;
 const supports=a.supports.map(s=>{const def=supportDefinition(s.supportId);return def?{...def,instanceId:s.instanceId,level:s.level,rarita:s.rarita,slot:s.slot}:null;}).filter(Boolean);
 return {seriesId,matchId,pending:p,mother,deck:[...a.decks[p.deckIndex]],supports,opponent};
}
export function settleApprovedEscalationMatch(inventory,collection,seriesId,matchId,winner,now=Date.now()){
 const context=approvedEscalationBattleContext(inventory,collection,seriesId,matchId,now);
 if(!context||!['A','B'].includes(winner))return {ok:false,reason:'invalid_outcome',inventory};
 const village=normalizeApprovedVillage(inventory.village,now),a=village.escalations[seriesId];
 const destroyed=winner==='B'?[...a.destroyed,context.mother.instanceId]:[...a.destroyed],nextIndex=a.nextIndex+(winner==='A'?1:0);
 const completed=nextIndex===APPROVED_ESCALATION_RULES.encountersPerSeries,failed=destroyed.length===APPROVED_ESCALATION_RULES.motherCount;
 const status=completed?'completed':failed?'failed':'active',attempt={...a,destroyed,nextIndex,status,pending:null};
 const rewardCardId=completed?APPROVED_ESCALATION_SERIES[seriesId-1].rewardCardId:null;
 return {ok:true,attempt,rewardCardId,inventory:{...inventory,owned:rewardCardId?{...inventory.owned,[rewardCardId]:Math.max(1,inventory.owned?.[rewardCardId]||0)}:inventory.owned,
  village:{...village,escalations:{...village.escalations,[seriesId]:attempt}}}};
}
