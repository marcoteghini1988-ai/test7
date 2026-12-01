import {configureWaterWeaponReview} from './waterWeaponReviewBattle.js';
import {configureCoreTargetingReview} from './coreTargetingReviewBattle.js';
import {configureFanFragmentReview} from './fanFragmentReviewBattle.js';
import {configureBatchWeaponReview} from './batchWeaponReviewBattle.js';
import {configureFireOverloadReview} from './fireOverloadReviewBattle.js';
// Fixture di collaudo: usa il motore e la plancia ufficiali, senza inventario o ricompense.
import {createFleetNextBattle,resolvePreparedFleetTurn} from '../src/fleetNext/combat.js';
import {HP_SYNC_RULESET} from '../src/fleetNext/hpSynchronization.js';
import {MAGLIO_CARD_ID,maglioVariant} from '../src/maglioBattleVisuals.js';
import {WEAPON_NEAR_FINAL_BY_ID} from '../src/fleetNext/weaponRarityEvolutions.js';
import {chainWeaponVariant,GRAPPLE_ID,COLLISION_ID} from '../src/chainWeaponBattleVisuals.js';
import {precisionWeaponVariant} from '../src/precisionWeaponBattleVisuals.js';
import {configureProbeHammerReview} from './probeHammerReviewBattle.js';
import {configureCommandLanceReview} from './commandLanceReviewBattle.js';
import {configureStormCapacitorReview} from './stormCapacitorReviewBattle.js';
import {stormCapacitorVariant} from '../src/stormCapacitorSpec.js';
import {CORE_FAMILY} from '../src/coreThunderSpec.js';
import {chargeElementalEnergy} from '../src/fleetNext/elementalAbilities.js';

export function createMaglioReviewBattle({nowMs=Date.now(),slot=0,blocked=false,
 cardId=MAGLIO_CARD_ID,supports=false,wounded=false,focus=0,boost=false,
 shipA='N00',shipB='C01',supportModels=['C02','C03'],fused=false,secondTurn=false,
 supportCount=2,energyCards=0,withDefense=false,expiredCombo=false,lanceReviewMode='active',
 cascadeMode='none',ownStage=1,jawCombo=false,coreMode='charged',probeHammerMode='single',stormMode='fed',batchMode='normal',discardedStrategies=0,discardFireEnergy='none',enemyDiscardedStrategies=null,fireMode='normal',fireReview=false,capacitorFuel='rare',waterEnergyRarity='common',waterCharacter='none'}={}){
 const capacitor=cardId==='weapon-designed-plasma-condensatore-pirobalistico'||cardId.startsWith('weapon-designed-plasma-condensatore-pirobalistico-rarity-');
 const chain=chainWeaponVariant(cardId),collision=chain?.kind==='alloy-collision'&&jawCombo;
 const precision=precisionWeaponVariant(cardId);
 const core=cardId===CORE_FAMILY||cardId.startsWith(CORE_FAMILY+'-rarity-'),energyId=core?'energy-ionic':capacitor?'energy-plasma':'energy-metallic';
 const grappleId=rarityGrapple(cardId),comboId=cardId.endsWith('-rarity-l')?COLLISION_ID+'-rarity-l':COLLISION_ID;
 const rarity=maglioVariant(cardId)?.rarity||WEAPON_NEAR_FINAL_BY_ID[cardId]?.rarita||'Comune';
 const roster=who=>supports?supportModels.slice(0,supportCount).map((model,index)=>({
  id:'support-model-'+model.toLowerCase(),instanceId:'maglio-review-'+who+'-'+index,
  slot:index,rarita:rarity})):[];
 const b=createFleetNextBattle({shipA:capacitor?'C01':shipA,shipB:capacitor?'C01':stormCapacitorVariant(cardId)?'N00':shipB,raritaA:rarity,raritaB:rarity,
  supportRosterA:boost?[{id:'support-model-r01',instanceId:'review-booster',slot:0,rarita:rarity}]:roster('A'),
  supportRosterB:roster('B'),deckA:[],deckB:[],mode:'pvp',
  ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true,
  seed:20261122,nowMs});
 for(const side of Object.values(b.sides)){
  side.hand=collision?[grappleId,cardId,...Array(5).fill('energy-metallic')]:
   chain?.kind==='magnetic-grapple'?[cardId,comboId,...Array(5).fill('energy-metallic')]:
   [cardId,...Array(6).fill(energyId)];
  // Il Maglio base è autonomo: senza Energie evitiamo anche il colpo
  // del Generatore IA, così la prova visiva isola soltanto questa Arma.
  side.energyPile=Array(core&&coreMode==='old-only'?2:energyCards).fill(energyId);
  if(precision||core)side.elementalCharges=side.energyPile.length?{[core?'ionic':'metallic']:side.energyPile.length}:{};
  side.deck=Array(25).fill(energyId);
  side.discard=[];
  if(capacitor){
   const fuel={none:[],common:['energy-plasma'],two:['energy-plasma','energy-plasma'],
    rare:['energy-plasma-r'],epic:['energy-plasma-e'],legendary:['energy-plasma-l'],
    'two-rare':['energy-plasma-r','energy-plasma-r']}[capacitorFuel];
   if(!fuel)throw Error('Scenario Energia Condensatore sconosciuto');
   side.hand=[cardId];side.energyPile=[];side.elementalCharges={};
   for(const id of fuel)if(!chargeElementalEnergy(side,'plasma',id))throw Error('Energia Fuoco non disponibile nella flotta di collaudo');
   // La fixture isola l'Arma: il Generatore IA non usa la riserva residua.
   side.generatorReadyAtTurn=999;
   for(const e of side.escorts){e.skill={requires:[],action:'none'};e.supportSkillIds=[];e.supportSkillId=null;}
  }
  // La configurazione slot 2 serve a verificare anche il secondo alloggiamento.
  if(collision?slot===0:slot===1)side.machines=[{id:'review-existing',sourceCardId:'weapon-confirmed-metallic-slitta',
   name:'Cannone a Slitta d’Acciaio',slot:0,hp:1,maxHp:1,power:0,untilPly:99,deployedPly:-2}];
 }
 if(supports&&wounded)for(const side of Object.values(b.sides)){
  if(side.escorts[focus])side.escorts[focus].hp=1;
 }
 if(supports&&precision?.kind==='cascade-piercer'&&cascadeMode!=='none'){
  for(const side of Object.values(b.sides))
   side.escorts.slice(0,cascadeMode==='two'?2:1).forEach(e=>{e.hp=1;});
 }
 if(supports&&fused)for(const side of Object.values(b.sides)){
  if(side.escorts[0]){side.escorts[0].fused=true;
   side.escorts[0].fusionModelIds=[side.escorts[0].shipModelId,'C01'];}
 }
 let state=b;
 if(core&&ownStage>1){
  for(let stage=1;stage<Math.min(ownStage,4);stage++)for(const who of ['A','B']){
   const fresh=stage>1&&coreMode==='charged';
   const index=stage===1?0:fresh?state.sides[who].hand.indexOf(energyId):-1;
   const result=resolvePreparedFleetTurn(state,who,{cards:index>=0?[index]:[],pass:true,
    targetKind:'part',targetId:'weapons',partId:'weapons'},nowMs);
   if(!result.ok)throw new Error('Preparazione Nucleo '+stage+': '+result.reason);
   state=result.battle;
  }
  if(coreMode==='old-only'||coreMode==='broken'&&ownStage===2)
   for(const side of Object.values(state.sides))side.hand=[];
 }
 if(collision){
  for(const who of ['A','B']){
   const result=resolvePreparedFleetTurn(state,who,{cards:[0],targetKind:'part',targetId:'weapons',partId:'weapons'},nowMs);
   if(!result.ok)throw new Error('Preparazione Ganasce: '+result.reason);
   state=result.battle;
  }
  for(const side of Object.values(state.sides))side.machines=side.machines.filter(m=>m.id!=='review-existing');
  if(expiredCombo){
   // Il passaggio recupera la prima carta: la seconda copia viene realmente
   // pescata, così possiamo tentare la combo fuori tempo senza crearne lo stato.
   for(let turn=0;turn<2;turn++)for(const who of ['A','B'])state=resolvePreparedFleetTurn(state,who,{cards:[],pass:true},nowMs).battle;
   for(const side of Object.values(state.sides)){
    const i=side.hand.indexOf(cardId);if(i>=0)side.hand.unshift(...side.hand.splice(i,1));
   }
  }
 }
 if(withDefense)for(const [who,side] of Object.entries(state.sides)){
  // Una vera Difesa pubblica del catalogo, con protezione e fonte coerenti.
  side.defenses.push({id:'gen-227',source:'review-shield-'+who,hidden:false,untilPly:99});
  side.protections.push({id:'gen-227',source:'review-shield-'+who,kind:'protect',target:supports?'escort':'part',partId:'weapons',escortSlot:side.escorts[0]?.slot??0,remaining:1,untilPly:99});
 }
 if(blocked)state.sides.A.fireDisabledUntil=20;
 // Prova della conversione: due veri turni precedenti, non HP o carica
 // aggiunti dal pannello. Il terzo turno usa la stessa macchina già posata.
 if(secondTurn&&cardId.startsWith('weapon-designed-metallic-recuperatore-termobalistico')){
  for(const who of ['A','B']){
   const result=resolvePreparedFleetTurn(state,who,{cards:[0],
    targetKind:'part',targetId:'weapons',partId:'weapons'},nowMs);
   if(!result.ok)throw new Error('Preparazione secondo turno: '+result.reason);
   state=result.battle;
  }
  return state;
 }
 const jaw=chain&&chain.kind!=='induction';
 if((precision||jaw&&!collision)&&ownStage>1){
  for(let stage=1;stage<Math.min(ownStage,jaw||precision?.kind==='cascade-piercer'?3:2);stage++){
   for(const who of ['A','B']){
    const r=resolvePreparedFleetTurn(state,who,{cards:stage===1?[0]:[],pass:stage!==1,
     targetKind:'part',targetId:'weapons',partId:'weapons'},nowMs);
    if(!r.ok)throw new Error('Preparazione turno proprio '+stage+': '+r.reason);
    state=r.battle;
   }
  }
 }
 state=configureProbeHammerReview(state,{cardId,probeHammerMode,blocked,withDefense,nowMs});
 state=configureCommandLanceReview(state,{cardId,lanceReviewMode,blocked,withDefense,nowMs});
 state=configureStormCapacitorReview(state,{cardId,stormMode,ownStage,blocked,withDefense,nowMs});
 state=configureCoreTargetingReview(state,{cardId,blocked});
 state=configureWaterWeaponReview(state,{cardId,blocked,energyCards,waterEnergyRarity,waterCharacter,ownStage,nowMs});
 state=configureFanFragmentReview(state,{cardId,discardedStrategies,discardFireEnergy,enemyDiscardedStrategies,blocked});
 state=configureBatchWeaponReview(state,{cardId,ownStage,batchMode,energyCards,discardedStrategies,blocked,withDefense,nowMs});
 return fireReview?configureFireOverloadReview(state,{cardId,slot,ownStage,fireMode,blocked,withDefense}):state;
}
function rarityGrapple(id){
 return id.endsWith('-rarity-l')?GRAPPLE_ID+'-rarity-l':id===COLLISION_ID?GRAPPLE_ID+'-rarity-e':GRAPPLE_ID;
}
