import {APPROVED_STARTER_MOTHER,isTrailforge} from '../overhaul/starterMotherData.js';
import {EVENT_HORIZON,isEventHorizon} from './officialMotherIds.js';
import {campaignEncounterMotherById} from '../overhaul/campaignEncounterMothers.js';
import {STARTER_MOTHER_GENERATOR_PROFILES} from '../overhaul/starterMotherData.js';
import {energyDivisor,activeNumber} from './launchCharacters.js';
// Eclissi Stellare — modello di bilanciamento del Generatore, versione candidata.
// Nuova idea approvata: niente colpo base gratuito della madre.
// La barra si tocca una sola volta per PRENOTARE. A fine turno legge le
// Carte Energia fisiche ancora disponibili: >=4 potenzia automaticamente
// il colpo prenotato, >=2 esegue quello rapido, meno di 2 non spara.
// Le cariche energetiche delle rarita' superiori servono alle Carte Arma,
// ma una carta fisica conta SEMPRE una sola volta per la soglia del Generatore.
// L'arma puo' spendere Energia PRIMA che il Generatore scelga la soglia.
// Nessuna Carte Personaggio e' coinvolta nel bilanciamento qui.
import {ENERGY_CARD_BY_ID} from './energyCards.js';
import {livingSkillSupports} from './supportAbilities.js';
import {bestRelay,relayRank} from './ionRelay.js';
import {escortRarity} from './risanestro.js';

// V0: potenze e raffreddamenti DA COLLAUDARE contro madri, supporti e Armi.
// Non inserire negli asset grafici fino alla conclusione dei test.
const profile=(quick,heavy,heavyCooldown=2)=>Object.freeze({
 quick:Object.freeze({physicalCards:2,maxHpPercent:quick,coolingOwnTurns:1}),
 heavy:Object.freeze({physicalCards:4,maxHpPercent:heavy,coolingOwnTurns:heavyCooldown})
});
export const MOTHER_GENERATOR_PROFILES=Object.freeze({
 N00:profile(14,28), // versatile: media offensiva
 C01:profile(22,42,3), // assalto leggero: colpi forti, HP inferiori
 C02:profile(19,35), // precisione: danno medio-alto
 C03:profile(14,29), // disturbo
 R01:profile(22,41,3), // pressione offensiva: colpi forti
 R02:profile(10,23), // resistenza: colpi piu leggeri
 R04:profile(10,23), // contrattacco: tank
 E01:profile(10,22), // controllo: sopravvivenza
 E02:profile(23,43,3), // assalto veloce: massimo potere, tempi maggiori
 L01:profile(16,33), // tattica
 L03:profile(9,20), // corazza: maggiore HP, meno danni
 L04:profile(15,30) // equilibrio
});
export const generatorProfileForMother=id=>isTrailforge(id)?APPROVED_STARTER_MOTHER.generatorCandidate:isEventHorizon(id)?EVENT_HORIZON.generatorCandidate:MOTHER_GENERATOR_PROFILES[id]||STARTER_MOTHER_GENERATOR_PROFILES[id]||null;
export const GENERATOR_ATTACK_THRESHOLDS=Object.freeze({quick:2,heavy:4});
export const GENERATOR_BALANCE_STATUS='ACTIVE_NEW_COMBAT_MODE_PENDING_FINAL_BALANCE';

const physicalEntry=entry=>{
 const id=typeof entry==='string'?entry:entry?.id;
 const def=ENERGY_CARD_BY_ID[id];
 const remaining=typeof entry==='string'?1:Math.max(0,Math.floor(Number(entry?.remaining)||0));
 return def&&remaining>0?{id,elementId:entry?.types?.[0]||def.elementId,remaining,charges:def.charges,...(entry?.types?{types:entry.types}: {})}:null;
};
export function physicalGeneratorEnergy(side){
 return (side?.energyPile||[]).map(physicalEntry).filter(Boolean);
}
export function generatorCardCount(side){
 return physicalGeneratorEnergy(side).length;
}
export function generatorCoolingOwnTurns(side){
 const current=Math.max(0,Math.floor(Number(side?.turnCount)||0));
 const readyAt=Math.max(0,Math.floor(Number(side?.generatorReadyAtTurn)||0));
 return Math.max(0,readyAt-current);
}
export function generatorAttackPreview(side,reserved=false,{forceQuick=false}={}){
 const mother=side?.ships?.[0],encounter=campaignEncounterMotherById(mother?.id),profile=encounter?{quick:{physicalCards:2,maxHpPercent:encounter.order===1?12:15,coolingOwnTurns:1}}:generatorProfileForMother(mother?.id);
 if(encounter||isTrailforge(mother?.id))forceQuick=true;
 if(!mother||!profile)return Object.freeze({ready:false,reason:'unknown-mother'});
 const cooling=generatorCoolingOwnTurns(side);
 const physicalCards=generatorCardCount(side);
 const factor=energyDivisor(side);
 const tier=!forceQuick&&physicalCards*factor>=4?'heavy':physicalCards*factor>=2?'quick':null;
 if(side.counterEnergyLocked)return {ready:false,reason:'counter-energy-lock',physicalCards};
 if(side.chaos?.component==='generator'||(side.chaos?.element&&side.chaos.element===side.ships[0].element))return {ready:false,reason:'chaos',physicalCards};
 if(cooling>0)return Object.freeze({ready:false,reason:'cooling',cooling,physicalCards,tier:null});
 if(!tier)return Object.freeze({ready:false,reason:'charging',cooling:0,physicalCards,tier:null});
 if(!reserved)return Object.freeze({ready:false,reason:'not-reserved',cooling:0,physicalCards,tier});
 const chosen=profile[tier];
 return Object.freeze({ready:true,reason:'reserved',cooling:0,physicalCards,tier,...(forceQuick?{forceQuick:true}:{}),
  physicalCardsCost:chosen.physicalCards/factor,
  coolingOwnTurns:chosen.coolingOwnTurns,
  // La potenza e' un numero di HP nominali proprio della nave, da stampare
  // SOLO dopo il bilanciamento. Il ruolo e' dato dal profilo della madre.
  // Il coefficiente diagnostico/di bilanciamento puo' correggere la
  // potenza della madre senza cambiare soglie, carte fisiche o cooldown.
  nominalDamage:Math.max(1,Math.round(mother.maxHp*chosen.maxHpPercent/100*
   (Number.isFinite(side.motherGeneratorDamageFactor)&&side.motherGeneratorDamageFactor>0?
    side.motherGeneratorDamageFactor:1)))});
}
// Il Generatore sceglie il minor consumo di cariche disponibili per non
// sacrificare carte di rarita' alta quando le Comuni bastano. Il risultato
// e' deterministico: nessun menu e nessun ulteriore clic.
export function spendGeneratorPhysicalCards(side,count){
 if(!side||side.counterEnergyLocked||!Number.isInteger(count)||count<2/energyDivisor(side)||
  generatorCardCount(side)<count)return null;
 const source=side.energyPile||[];
 const sorted=source.map((entry,index)=>({index,parsed:physicalEntry(entry)}))
  .filter(e=>e.parsed).sort((a,b)=>
   a.parsed.remaining-b.parsed.remaining||a.index-b.index);
 const selected=sorted.slice(0,count);
 const removed=selected.map(e=>e.parsed.id);
 side.elementalCharges??={};side.discard??=[];
 for(const e of [...selected].sort((a,b)=>b.index-a.index)){
  const {parsed,index}=e;
  if(parsed.types){
   for(const t of parsed.types){side.elementalCharges[t]=Math.max(0,(side.elementalCharges[t]||0)-1);if(!side.elementalCharges[t])delete side.elementalCharges[t];}
   source.splice(index,1);continue;
  }
  const before=Math.max(0,Number(side.elementalCharges[parsed.elementId])||0);
  const after=Math.max(0,before-parsed.remaining);
  if(after)side.elementalCharges[parsed.elementId]=after;
  else delete side.elementalCharges[parsed.elementId];
  source.splice(index,1);
 }
 side.discard.push(...removed);
 return Object.freeze({count:removed.length,spentIds:Object.freeze(removed),
  lastSpent:Object.freeze(selected[selected.length-1].parsed)});
}
export function commitGeneratorFiring(side,preview,ply=0){
 if(!side||preview?.ready!==true||!['quick','heavy'].includes(preview.tier))
  return null;
 // Ricontrolla la soglia al rilascio dopo le Carte Arma: niente attacco
 // gratuito con Carte Energia gia' consumate.
 const actual=generatorAttackPreview(side,true,{forceQuick:preview.forceQuick===true});
 if(!actual.ready)return null;
 const spent=spendGeneratorPhysicalCards(side,actual.physicalCardsCost);
 if(!spent)return null;
 // Pay all four cards first. Of the four spent, the last has the most
 // remaining charges. Its exact discard entry is the one just appended.
 const relay=side.newGeneratorCombat&&actual.tier==='heavy'?
  bestRelay(livingSkillSupports(side,'energy-discount',ply)):null;
 const discounted=!!relay,rank=relayRank(escortRarity(relay));
 let recovery=null;
 if(rank){
  const {id,elementId,remaining}=spent.lastSpent;
  side.discard.pop();
  if(rank===1)(side.hand??=[]).push(id);
  else if(spent.lastSpent.types){
   side.energyPile.push({...spent.lastSpent});
   for(const t of spent.lastSpent.types)side.elementalCharges[t]=(side.elementalCharges[t]||0)+1;
  }else {
   side.energyPile.push(remaining===1?id:{id,elementId,remaining});
   side.elementalCharges[elementId]=(side.elementalCharges[elementId]||0)+remaining;
  }
  recovery=Object.freeze({id,destination:rank===1?'hand':'slot'});
 }
 if(!recovery&&[9,14].includes(activeNumber(side))&&side.rechargedTurn!==side.turnCount){
  const {id,elementId}=spent.lastSpent;
  side.discard.pop();side.energyPile.push({id,remaining:1,elementId,types:[elementId]});
  side.elementalCharges[elementId]=(side.elementalCharges[elementId]||0)+1;
  side.rechargedTurn=side.turnCount;
 }
 const coolingOwnTurns=Math.max(activeNumber(side)===36?0:1,actual.coolingOwnTurns-(discounted?1:0)-(activeNumber(side)===36?1:0));
 side.generatorReadyAtTurn=(side.turnCount||0)+coolingOwnTurns+1;
 return Object.freeze({...actual,coolingOwnTurns,discounted,spent,recovery,relaySlot:relay?.slot});
}
