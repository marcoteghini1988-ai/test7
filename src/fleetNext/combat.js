import {spendStandalonePhysicalEnergy,standalonePhysicalCharges} from './standaloneComboEngine.js';
import {reviewedLegacyPlacement} from './robotLegacyEnergy.js';
import {isExpansionSpec,expansionRecipe,expansionPlacementReason,initExpansionMachine,resolveExpansionWeapons,expansionReady,applyExpansionWeakening} from './robotExpansionEngine.js';
import {APPROVED_STARTER_MOTHER,isTrailforge} from '../overhaul/starterMotherData.js';
import {EVENT_HORIZON,isEventHorizon} from './officialMotherIds.js';
import {ROBOT_COMBO_BY_ID,robotComboPairFor,planRobotComboVolley} from './robotComboCards.js';
import {withCounterBlockNotice} from '../overhaul/counterBlockAudio.js';
import {PREBOSS_BATTLE_PROFILES,CAMPAIGN_ENCOUNTER_MOTHERS,campaignEncounterMotherById} from '../overhaul/campaignEncounterMothers.js';
import {immediateNominal,redactImmediatePreviewTraps,retimeImmediateRobot} from '../overhaul/counterImmediateRobot.js';
import {peakEntry,makePeakTrace,choosePeakTrace,openPeakContact,peakLoss,closePeakContact} from '../overhaul/counterPeakAbsorption.js';
import {strategyInheritanceTargets} from '../overhaul/strategyInheritance.js';
import {ELEMENTAL_TERRAIN_CARDS} from './elementalTerrainCards.js';
import {STARTER_MOTHERS,STARTER_MOTHER_BY_ID} from '../overhaul/starterMotherData.js';
import {stageRemainderEntry,elementalProtectionPlan,coveredContactPlan,coveredGeneratorPlan,coveredActivationPlan,coveredRobotPlan,coveredTacticalPlan,tacticalPlayCap,energyLocked,characterSuppressed,fusionLocked,discardAbilityLocked,comboSuppressed,recordComboSuppression,fusionBorrowPlan,terrainMutationPlan,coveredRevivalPlan,remainderCategory,synchronizeRemainderSuppressions,redirectSupportIntent,retaliatoryDiscardIntent,boostTheftIntent,temporalCloneIntent,strategicImprintIntent,reverseSabotageIntent,swapRobotIntent,motherResponseIntent,counterCloneIntent,immediateRobotIntent,energyTheftIntent} from '../overhaul/counterRemainderRules.js';
import {robotDurationTurns,robotRepeatReady,robotNominalForTurn,extendRobotAttackTurns} from '../overhaul/robotBalance.js';
import {robotIndependentHitProposal,robotIndependentHitParts} from '../overhaul/robotHitPlan.js';
import {bossAiScoreAdjustment} from '../overhaul/bossDecks.js';
import {characters,activeNumber,energyDivisor,supportFactor} from './launchCharacters.js';
import {elementalRelation as characterRelation} from './elementalAffinities.js';
import {installCharacter,beginCharacterTurn,endCharacterTurn,beforeAttacks,extendDefense,turnLimit,chaosBlocks,characterDamage,clearPriority,characterEffectEvent,recordCharacterGeneratorEffects,recordCharacterEnergyRecharge,recordCharacterSupportBoost,hiddenMother,resolveHydraGuess} from './characterEffects.js';
import {cardVisualFamily,counterRestrictionCategory} from './cardCategory.js';
import {phoenixCopies} from './energyPhoenix.js';
import {activeElementalCounters,waterHidden,enemyTrapSealed,activateElementalCounter,synchronizeRevealedTraps,releaseElementalCounter,startElementalCounterTurn,counterWallImpact,counterPreventImpact,counterAfterImpact,counterRobotPlayed,crossGuardTarget,counterCloneCandidate,counterSuppresses} from './counterElementalEffects.js';
import {scoutingDepth} from './cartasonda.js';
import {escortRarity} from './risanestro.js';
import {exclusiveRarityAtLevel} from './exclusiveEvolution.js';
import {shadowBaseMachine} from '../antilightPiercerSpec.js';
import {rememberLastWeapon,prepareHolographicReplica,restoreHolographicReplica,prepareHolographicProjection,
 hologramDisplayEscorts,hologramSelectedEscort,hologramGuardUnits,hologramCombatEscorts,interceptHologramHit} from './nextHolographicWeapons.js';
import {weaponEnergyContributions} from './weaponEnergyFeedback.js';
import {shuffleFleetCards as shuffled,recycleFleetDiscard} from './deckCycle.js';
import {withWeaponSalvoEvent} from './approvedWeaponSalvos.js';
import {strategyUnavailable,applyApprovedStrategy,restoreStrategyStates,strategyChoicePrompts} from './strategyEffects.js';
// Eclissi Stellare — progressione strutturale e combattimento delle flotte.
// Nessuna animazione o audio qui: gli eventi sono emessi per il renderer ufficiale.
import {PHASE1_CATALOG} from '../phase1FleetCatalog.js';
import {buildFleetEscorts,FLEET_ESCORT_TRAITS} from '../fleetEscortSupports.js';
import {createIndependentFleetEscorts,compatibleLegacyFusionCount} from './supportDeployment.js';
import {livingSkillSupports,trapsSuppressed,terrainImmunity,protectedTerrainModifier,terrainHalf,applyWindShear,
 supportSkillFor,nativeSupportSlotFor,SUPPORT_SKILL_LABELS,
 effectiveSupportEnergyCost,supportNormalBoost,supportSpecialBoost,
 supportWeaponCardBoost,advanceIndependentSupportTime,
 settleIndependentSupportDamage,resolveIndependentSupportOwnTurn} from './supportAbilities.js';
import {ESCORT_ARMORY} from '../escortArmory.js';
import {getShipProgression,shipMaxLevel} from './progression.js';
import {isShipRarity,combatLevelForRarity,motherCombatStatsForRarity} from './shipRarity.js';
import {limitedMotherDamage} from './motherBalance.js';
import {PACING_BALANCE_CANDIDATE} from './pacingBalanceCandidate.js';
import {STRATEGIC_NO_DRAIN_BALANCE} from './strategicNoDrainBalance.js';
import {initializeComponentTimers,initializeStrategicComponentTimers,
 advanceTimedComponents,advanceBattleComponentClock,
 advanceBattleActivePlayerComponentClock} from './componentTimerPacing.js';
import {generatorCardCount,generatorAttackPreview,commitGeneratorFiring,generatorCoolingOwnTurns} from './motherGeneratorBalance.js';
import {exclusiveAttackCardDamage} from './confirmedCardBalance.js';
import {bossExtraDamageResistance,bossAttackMultiplier} from './battlePacing.js';
import {matchPacingTarget} from './battlePacing.js';
import {SUPPORT_MAX_LEVEL,isMaxSupportLevel} from './supportProgression.js';
import {FUSION_CARD_ID,FUSION_DONOR_BY_ID,FUSION_PAIR_BY_ID,fusionPairId} from './fusionShipCards.js';
import {weaponNextEvolution} from './weaponRarityEvolutions.js';
import {supportDefinition} from './supportCatalog.js';
import {fleetElements,activeFleetElements,FLEET_ELEMENTS} from './elementalAffinities.js';
import {applyElementalDamage,elementalDamageDescription,terrainWeaponAttackBonus} from './elementalDamage.js';
import {weaponFiresOnOwnTurn,planIceNeedle,planMagmaMortar,consumeMortarEnergy} from './confirmedAdvancedWeaponMechanics.js';
import {nextWeaponUnavailableReason,prepareNextSingularity,absorbNextWeaponShot,finishNextSingularity,
 resolveNextBalancedWeaponShots,resolveNextOpponentReactions,advanceNextCommandAcceleration,lockNextEclipseGuess,releaseNextEclipse} from './nextBalancedWeaponEngine.js';
import {reserveProvisionalMortarFuel,resolveProvisionalWeaponShots,tickProvisionalBurns} from './provisionalWeaponEngine.js';
// La pila Energia non ha limite; i costi delle abilità restano indipendenti.
import {elementalAbility,totalElementalEnergy,chargedElementalEnergy,
 canChargeElementalEnergy,chargeElementalEnergy,chargeNeutralCounterEnergy,matchingPhysicalEnergyCharges,spendElementalEnergy,
 elementalSpecialStrength} from './elementalAbilities.js';
import {AURORA_ACTIONS,isAuroraModule,installedModule,liveModules,moduleSlotForCard,mountModule,removeModule,reconfigurationOptions,auroraPrecondition} from './auroraEngine.js';
import {LINCE_ATTACK_ACTIONS,LINCE_BYPASS_ACTIONS,isLinceModule,
 ensureLinceState,linceMarkedRouteReady,lincePrecondition,recallLinceModule,
 recallLinceMachine,recoveredMachineForDeploy} from './linceEngine.js';
import {PRISMA_ACTIONS,PRISMA_ATTACK_ACTIONS,isPrismaModule,ensurePrismaState,
 livePrismaUnits,prismaPrecondition} from './prismaEngine.js';
import {CORVO_ATTACK_ACTIONS,isCorvoModule,ensureCorvoState,corvoPrecondition,
 corvoModuleActive,canApplyCorvoStatus,unitSilenced} from './corvoEngine.js';
import {FALCO_ACTIONS,FALCO_ATTACK_ACTIONS,FALCO_PREP_ACTIONS,isFalcoModule,isFalcoPreparation,
 ensureFalcoState,falcoPrecondition,falcoUnits,falcoEscortReady,
 falcoCapacitorActive} from './falcoEngine.js';
import {MANTA_ATTACK_ACTIONS,isMantaModule,ensureMantaState,mantaPrecondition,
 mantaActiveSupports,mantaEnemyUnits,mantaVisibleProtections,mantaCapacitorActive,
 mantaForkActive,mantaEnergy,gainMantaEnergy,spendMantaEnergy} from './mantaEngine.js';
import {SHARK_ATTACK_ACTIONS,isSharkModule,ensureSharkState,sharkPrecondition,
 sharkChoiceReason,sharkUnits,sharkOperationalUnits,sharkActiveSupports,
 sharkWoundedSupports,sharkWoundedMachines,sharkModuleActive} from './sharkEngine.js';
import {NEBULA_ATTACK_ACTIONS,isNebulaModule,ensureNebulaState,nebulaPrecondition,
 nebulaChoiceReason,nebulaSupports,nebulaVisibleSupports,nebulaTargets,
 nebulaHidden,nebulaHiddenSupport,nebulaProtectionForbidden,
 nebulaModuleActive,nebulaHideReason} from './nebulaEngine.js';
import {STORM_ATTACK_ACTIONS,isStormModule,ensureStormState,stormPrecondition,
 stormChoiceReason,stormModuleActive,stormUnits,stormSupports} from './stormEngine.js';
import {ROYAL_ATTACK_ACTIONS,isRoyalModule,ensureRoyalState,royalPrecondition,
 royalChoiceReason,royalSupports,royalUnits,royalVisibleProtections,
 royalCapableModule,royalPart} from './royalEngine.js';
import {OBSIDIAN_ATTACK_ACTIONS,OBSIDIAN_PREP_ACTIONS,isObsidianModule,
 isObsidianPreparation,ensureObsidianState,obsidianPrecondition,
 obsidianChoiceReason,obsidianEnemyUnits,obsidianReadyEscorts,
 obsidianFusedEscort,obsidianModuleActive,obsidianPending,obsidianSealed,
 obsidianReadyEscort,obsidianBulkheadTryHit} from './obsidianEngine.js';
import {ARK_ACTIONS,ARK_ATTACK_ACTIONS,isArkModule,ensureArkState,
 arkModuleActive,arkPrecondition,arkChoiceReason,arkEscorts,
 arkFusedEscorts,arkUnfusedEscorts,arkEnemyUnits,arkDamagedEscorts,
 arkModulesInDiscard} from './arkEngine.js';
import {
 card,cardRole,shipConfig,
 effectiveDeck,exclusiveOperational,
 FLEET_HAND_SIZE,
 FLEET_MAX_PLAYED,FLEET_TURN_SECONDS,VITAL_KEYS,VITAL_LABELS
} from './rules.js';
import {effectiveEffectSpec,validateEffectSpec,effectNeedsOwnTarget,isCharacterCard,isTrapCard} from './simpleEffects.js';
import {
 activateTerrain,activeTerrain,terrainSalvoModifier,
 neutralTerrain,bossTerrain,campaignTerrain,TERRAIN_CATALOG
} from './terrains.js';
import {attackCardCapacity,characterSlotEnabled,planciaRestrictedTargetOrder} from './componentFailureBalance.js';
import {HP_SYNC_RULESET,motherIntegrityFromSystems,splitSynchronizedDamage} from './hpSynchronization.js';
import {applySystemCard,expireSystemCards,expireTemporaryWeapons,
 commandPenalty,consumeCommandGuard,arsenalBonus,generatorAdjustment,commandPassiveSuspensions,systemCardStrength,
 consumePlanciaRestriction,consumePlanciaSplit,planciaSplitCount,
 resetFieldWithBlackHole,TEMP_WEAPON_DURATION,sequenceUpgradeTarget,supportWeaponCharge} from './newCardEffects.js';
import {siphonSacrificePlan,siphonTargetPlan} from './siphonAttacks.js';
import {dismantleCandidates,applyDismantleCard,expireDismantleEffects,
 syncDismantleSide} from './dismantleEffects.js';

const clone=x=>JSON.parse(JSON.stringify(x));
const peakJournals=new WeakMap();
function beginPeakContact(b,actor,kind,unit,ctx={}){
 const j=peakJournals.get(b);
 if(!j||j.actor!==actor||b.turn!==actor)return null;
 const entry=peakEntry(b,actor);
 const c=openPeakContact(j,entry,other(actor),[ctx.activeWeaponMachineId||ctx.counterAttackCardId||ctx.attackElement||'mother',kind,unit?.id].join(':'));
 if(c){const source=b.sides[actor].machines.find(m=>m.id===ctx.activeWeaponMachineId);
  Object.assign(c,{struckKind:kind,struckId:unit?.id||null,struckSlot:unit?.slot??null,attackCardId:source?.sourceCardId||ctx.counterAttackCardId||ctx.visualWeaponCardId||null});}
 return c;
}
function finishPeakContact(b,contact,events){
 if(!contact)return;
 const prevented=closePeakContact(contact);
 if(!(prevented>0))return;
 const defender=b.sides[contact.owner],mother=defender.ships[0];
 const target=[mother,...(defender.escorts||[])].filter(u=>u.hp>0&&!u.destroyed&&!u.nextHoloDecoy)
  .sort((a,z)=>a.hp-z.hp||String(a.id).localeCompare(String(z.id)))[0];
 const before=target?.hp??0,healAmount=target?Math.max(0,Math.min(target.maxHp-target.hp,prevented)):0;
 if(healAmount>0)target.hp=Math.min(target.maxHp,Math.round((target.hp+healAmount)*10)/10);
 const actualHealing=target?Math.round((target.hp-before)*10)/10:0;
 contact.journal.healing+=actualHealing;
 events.push(emit(b,contact.owner,'counter-effect','Assorbimento del picco · '+prevented+' HP protetti',{
  cardId:contact.entry.id,family:'D01',element:'neutral',phase:'prevent',action:'peak-absorption',
  targetWho:contact.owner,targetKind:target===mother?'part':target?'escort':null,targetId:target?.id||null,
  targetSlot:target?.slot??null,struckTargetKind:contact.struckKind,struckTargetId:contact.struckId,struckTargetSlot:contact.struckSlot,
  attackCardId:contact.attackCardId,amount:prevented,actualHealing,originalDamage:contact.total,
  remainingDamage:Math.round((contact.total-prevented)*10)/10,contactOrdinal:contact.ordinal
 }));
}
function limitedPeakMotherLoss(mother,amount,ply,contact,limits=null){
 const original=limitedMotherDamage(mother,amount,ply,limits);
 // A shared contact can debit the Mother twice. Preserve the committed
 // pre-Counter slice amounts even if the first prevented slice frees cap/HP
 // for the second. Only subsequent independent contacts see the freed cap.
 const repeated=contact?.selected&&contact.slices.some(slice=>slice.id===mother.id);
 const expected=repeated?contact.journal.choice.slices[contact.slices.length]:null;
 const planned=expected?.id===mother.id?Math.min(original,expected.loss):original;
 const actual=peakLoss(contact,mother.id,planned);
 if(actual<original&&mother.damageReceivedPly===ply)
  mother.damageReceivedOnPly=Math.max(0,(mother.damageReceivedOnPly||0)-(original-actual));
 return actual;
}

const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const SHIPS=new Map([...PHASE1_CATALOG.ships,EVENT_HORIZON.identity,APPROVED_STARTER_MOTHER.identity,...STARTER_MOTHERS.map(s=>({id:s.id,nome:s.name,rarita:'Comune',hp_motore_L1:55,hp_motore_L5:55})),...[...CAMPAIGN_ENCOUNTER_MOTHERS,...PREBOSS_BATTLE_PROFILES].map(e=>({id:e.id,nome:e.nameIt,rarita:e.rarity,hp_motore_L1:55,hp_motore_L5:55}))].map(s=>[s.id,s]));
const roll=(state,n)=>{
 state.rng=(1664525*(state.rng>>>0)+1013904223)>>>0;
 return n?(state.rng>>>0)%n:0;
};

export function createFleetMother(id,level=1){
 const config=shipConfig(id),model=SHIPS.get(id);
 if(!config||!model)throw new Error('Madre inesistente '+id);
 const n=clamp(Math.floor(Number(level)||1),1,shipMaxLevel(id)),progression=getShipProgression(id,n);
 const parts=progression.vitalIds.map(id=>({id,hp:progression.integrityByPart[id],
  maxHp:progression.integrityByPart[id],damage:0,destroyed:false}));
 const maxHp=motherIntegrityFromSystems(parts);
 return {id:model.id,name:model.nome,level:n,rarity:model.rarita,hp:maxHp,maxHp,
  role:progression.role,parts,element:fleetElements(model.id)[0],
  elements:activeFleetElements(model.id,n),
  attackPower:progression.attackPower,defensePower:progression.defensePower,
  weaponRating:Math.max(0,progression.attackPower-1)};
}
export const shipAlive=ship=>ship.parts.some(p=>!p.destroyed&&p.hp>0);
export const allVitalsDestroyed=ship=>ship.parts.every(p=>p.destroyed||p.hp<=0);
// Compatibilità delle carte già possedute: i vecchi Motori sono alimentati
// dal Generatore. Non si inventa un terzo vitale su Voltillery.
const resolvedPartId=(mother,id)=>id==='engine'&&!mother.parts.some(p=>p.id==='engine')?'generator':id;
const motherPart=(mother,id)=>mother.parts.find(x=>x.id===resolvedPartId(mother,id));
const operational=(mother,id)=>{const p=motherPart(mother,id);return !!p&&!p.destroyed&&!p.dismantled&&p.hp>0;};
const unitAlive=unit=>!!unit&&unit.hp>0&&!unit.destroyed&&
 (!unit.dismantled||VITAL_KEYS.includes(unit.id));
const unitEnabled=(unit,ply)=>unitAlive(unit)&&(unit.disabledUntilPly||0)<=ply&&(unit.jammedUntilPly||0)<=ply;
const escortEnabled=(side,escort,ply)=>unitEnabled(escort,ply)&&!nebulaHidden(escort,ply)&&!waterHidden(side,escort,ply)&&
 (escort.skill?.requires||['command']).every(id=>operational(side.ships[0],id));
const characterSystem=side=>side.ships[0].parts.some(p=>p.id==='bridge')?'bridge':'generator';
export function createFleetSide(shipId,level,baseDeck,seed,upgrades={},supportRoster=null){
 const mother=createFleetMother(shipId,level),n=mother.level;
 const config=shipConfig(shipId),progression=getShipProgression(shipId,n);
 // I modelli ufficiali restano gli stessi; quantità, gradi e riserve sono
 // specifici della madre. La terza e quarta unità non partono in campo.
 const starter=isTrailforge(shipId)||isEventHorizon(shipId)||!!STARTER_MOTHER_BY_ID[shipId]||!!campaignEncounterMotherById(shipId);
 const prototypes=starter?[]:buildFleetEscorts({...mother,level:5});
 const model=SHIPS.get(shipId);
 const base=model.hp_motore_L1+(model.hp_motore_L5-model.hp_motore_L1)*(Math.min(n,5)-1)/4;
 const build=(index,grade,reserve=false)=>{
  const original=prototypes[index%2],arm=ESCORT_ARMORY[shipId][index%2];
  const tough=['cover','bulwark','partCover','phase'].includes(original.skill.action);
  const hp=Math.max(2,Math.min(12,Math.round(2+base/65+
   (original.skill.action==='bulwark'?4:tough?2:0)+arm.shield*3)))+2*(grade-1);
  const requires=[...new Set(['command',...original.skill.requires.map(id=>resolvedPartId(mother,id))])];
  const skill={...original.skill,requires,targetPart:resolvedPartId(mother,original.skill.targetPart)};
  return {...original,id:shipId+':escort:'+(index+1),name:original.name+(reserve?' · Riserva '+(index+1):''),
   // Scudiere, riserve e fusioni ereditano la firma elementale della madre.
   element:mother.element,elements:[...mother.elements],elementInheritedFrom:mother.id,
   slot:index,sourceIndices:[index],grade,skill,hp,maxHp:hp,reserve,
   unlockLevel:progression.escortUnlockLevels?.[index]??(index===0?config.escort1UnlockLevel:config.escort2UnlockLevel),
   linked:true,fused:false};
 };
 const independent=starter||Array.isArray(supportRoster);
 const escorts=independent?createIndependentFleetEscorts(mother,Array.isArray(supportRoster)?supportRoster:[]):
  Array.from({length:progression.escortCount},(_,i)=>build(i,progression.escortGrades[i]||1));
 const reserveEscorts=independent?[]:
  Array.from({length:progression.reserveCount},(_,i)=>build(i+2,progression.reserveGrades[i]||1,true));
 const rng={rng:seed>>>0},shuffledDeck=shuffled(effectiveDeck(baseDeck,shipId,n,
  {independentSupports:independent}),rng);
 const side={ships:[mother],escorts,reserveEscorts,machines:[],modules:{weapon:null,utility:null},
  moduleSerial:0,lastModuleMountPly:-1,auroraVeil:null,lince:null,prisma:null,corvo:null,falco:null,manta:null,shark:null,nebula:null,storm:null,royal:null,obsidian:null,ark:null,recalledModules:[],recalledMachines:[],
  fusionsUsed:0,fusionLimit:independent?Math.min(2,escorts.length):progression.fusionLimit,
  independentSupportRoster:independent,
  elementalCharges:{},energyPile:[],elementalLastActivationPly:-999,
  elementalDamageRemainders:{},
  deck:shuffledDeck.slice(FLEET_HAND_SIZE),hand:shuffledDeck.slice(0,FLEET_HAND_SIZE),discard:[],commander:null,
  buffs:[],defenses:[],stagedComboCards:[],exclusiveUpgrades:{...upgrades},
  lastPlayed:[],attackSlots:[null,null,null],defenseSlots:[null,null],
  turnCount:0,fireDisabledUntil:0,fireBlocked:false,lastDisarmedPly:null,
  protections:[],reactions:[],charges:[],systemCardEffects:[],systemCardCounters:null,
  dismantleEffects:[],heldModules:{},
  pendingRepair:0,drawBlockedUntil:0,usedCardEvents:[]};
 refreshEscortLinks(side);return side;
}
// Le carte-navicella schierate come supporto mantengono il proprio elemento;
// se fuse, conservano entrambi gli elementi dei modelli originali.
// Il comportamento ereditato dalla madre resta solo per partite storiche.
export function inheritFleetEscortElements(side){
 const mother=side?.ships?.[0];
 if(!mother)return side;
 const elements=activeFleetElements(mother.id,mother.level);
 for(const escort of [...(side.escorts||[]),...(side.reserveEscorts||[])]){
  if(side.independentSupportRoster){
   const own=supportDefinition(escort.catalogSupportId)?.elementId||escort.element;
   const fusion=FUSION_DONOR_BY_ID[escort.fusionShipId]?.fusionElementId;
   escort.element=own;
   escort.elements=[...new Set([own,...(escort.fused?[fusion]:[])].filter(Boolean))].slice(0,2);
   escort.elementInheritedFrom=null;
  }else{
   escort.element=mother.element;
   escort.elements=[...elements];
   escort.elementInheritedFrom=mother.id;
  }
 }
 return side;
}
// La Carta Fusione è Leggendaria e richiede un supporto Leggendario.
// Per le sole partite storiche senza rarità si usa ancora il valore L5.
const supportReadyToFuse=e=>e?.supportRarity?
 e.supportRarity==='Leggendaria':isMaxSupportLevel(e.supportLevel)&&
 e.supportLevel>=SUPPORT_MAX_LEVEL;
export function fusionShipUnavailableReason(side,shipId,slot=null,ply=0){
 if(!side?.independentSupportRoster)return 'Serve una flotta di carte-navicella indipendenti';
 if(!Object.hasOwn(FUSION_DONOR_BY_ID,shipId))
  return 'Modello della Carta Fusione Macchina sconosciuto';
 if((side.fusionsUsed||0)>=(side.fusionLimit||0))
  return 'Le due fusioni disponibili sono già state utilizzate';
 if(slot!==null&&(!Number.isInteger(slot)||slot<0||slot>1))
  return 'Seleziona uno dei due slot supporto';
 const candidates=(side.escorts||[]).filter(e=>!e.fused&&!e.counterClone&&escortEnabled(side,e,ply)&&
  (slot===null||e.slot===slot));
 if(!candidates.length)return 'Non esiste un supporto operativo non ancora fuso nello slot selezionato';
 if(!candidates.some(supportReadyToFuse)){
  const first=candidates[0];
  return first.supportRarity?
   'Il supporto '+first.name+' deve diventare Leggendario per fondersi':
   'Il supporto '+first.name+' deve essere al livello MAX (L5) per fondersi';
 }
 return '';
}
export function preparedFusionForActivation(side,ply=0,requireHand=true){
 for(const p of side?.preparedFusionPlans||[]){
  const base=side.escorts.find(e=>e.slot===p.slot&&e.instanceId===p.instanceId&&(e.shipModelId||e.originShipId)===p.primary);
  if(!base||p.pairId!==fusionPairId(p.primary,p.donor)||!FUSION_PAIR_BY_ID[p.pairId]||!side.fusionUnlocked?.includes(p.donor)||!side.fusionUnlocked?.includes(p.primary)||fusionShipUnavailableReason(side,p.donor,p.slot,ply))continue;
  if(requireHand?!side.hand.includes(p.pairId):![...side.hand,...side.deck,...side.discard].includes(p.pairId))continue;
  return p;
 }
 return null;
}
export function fuseIndependentSupportWithShip(side,shipId,slot=null,ply=0){
 const reason=fusionShipUnavailableReason(side,shipId,slot,ply);
 if(reason)return {ok:false,reason};
 const index=side.escorts.findIndex(e=>!e.fused&&!e.counterClone&&escortEnabled(side,e,ply)&&
  supportReadyToFuse(e)&&
  (slot===null||e.slot===slot));
 const original=side.escorts[index];
 // La Custodia dell'Arca protegge il materiale non fuso, mai la nuova unità.
 // Nessuna protezione gratuita può trasferirsi tramite il cambio ID.
 if(side.ships[0].id==='L04'){
  for(const d of [...(side.defenses||[])])
   if(d.id==='nx-l04-03'&&d.arkCustodyEscortId===original.id)
    discardDefense(side,d.source);
 }
 const fusionCard=FUSION_DONOR_BY_ID[shipId];
 const skillId=fusionCard.fusionSkillId,newElement=fusionCard.fusionElementId;
 // Due copie della stessa passiva restano due fonti effettive dopo la fusione.
 // skillCount conta entrambe; la seconda copia non va cancellata con Set.
 const skillIds=[...(original.supportSkillIds||[original.supportSkillId]),skillId].filter(Boolean);
 const fused={...original,
  id:'escort:fusion:'+original.instanceId+':'+shipId,
  name:original.name+' + '+fusionCard.fusionShipName,
  fused:true,fusionShipId:shipId,fusionCardId:'fusion-ship-'+shipId.toLowerCase(),
  fusionShipLevel:SUPPORT_MAX_LEVEL,
  fusionModelIds:[original.shipModelId||original.originShipId,shipId],
  // Barra identica: la carta non ripara, non somma ne' crea punti HP.
  hp:original.hp,maxHp:original.maxHp,supportObservedHp:original.hp,
  element:original.element,
  elements:[...new Set([original.element,newElement].filter(Boolean))],
  elementInheritedFrom:null,shipModelId:original.shipModelId||original.originShipId,
  supportSkillIds:skillIds,
  supportSkillName:skillIds.map(id=>SUPPORT_SKILL_LABELS[id]).join(' + '),
  fusionSkills:[...(original.fusionSkills||[original.skill]),
   {...FLEET_ESCORT_TRAITS[fusionCard.fusionTemplateShipId][fusionCard.fusionTemplateSlot]}],
  // Il Titano può comandare il proprio Bastione dopo una fusione libera:
  // non vincola il modello del supporto né consuma una fusione supplementare.
  ...(side.ships[0].id==='L03'?{
   obsidianBastion:true,obsidianGuardUntilPly:0,obsidianGuardUsedPly:-999
  }:{}),
  linked:true
 };
 side.escorts[index]=fused;
 side.fusionsUsed=(side.fusionsUsed||0)+1;
 refreshEscortLinks(side,ply);
 return {ok:true,fused,stage:side.fusionsUsed};
}
export function refreshEscortLinks(side,ply=0){
 inheritFleetEscortElements(side);
 for(const e of side.escorts||[])e.linked=escortEnabled(side,e,ply);
}
export function protectingFleetUnits(side,ply=0){
 if(side.nextCoverSuppressedPly===ply)return [];
 const escortRows=hologramGuardUnits(side,ply,(side.escorts||[]).filter(e=>escortEnabled(side,e,ply))).filter(u=>!waterHidden(side,u,ply)).map(unit=>({kind:'escort',unit}));
 const machineRows=side.ruleset===HP_SYNC_RULESET?[]:
  (side.machines||[]).filter(e=>unitEnabled(e,ply)).map(unit=>({kind:'machine',unit}));
 return [...escortRows,...machineRows].map(({kind,unit})=>({kind,id:unit.id,slot:unit.slot,
  name:unit.name,hp:unit.hp,maxHp:unit.maxHp,unit}));
}
export function availableFleetTargets(side,ply=0,masked=true){
 const guards=protectingFleetUnits(side,ply);
 const escorts=(masked?hologramDisplayEscorts(side,ply):null)||side.escorts||[];
 const units=[...escorts.filter(u=>unitAlive(u)&&!waterHidden(side,u,ply)&&crossGuardTarget(side,ply)?.id!==u.id).map(unit=>({kind:'escort',unit})),
  ...(side.ruleset===HP_SYNC_RULESET?[]:(side.machines||[]).filter(unitAlive))
   .map(unit=>({kind:'machine',unit}))];
 return [...units.map(({kind,unit})=>({kind,id:unit.id,slot:unit.slot,name:unit.name,
  hp:unit.hp,maxHp:unit.maxHp,unit,blocked:false})),
  ...(!obsidianSealed(side,ply)?liveModules(side):[]).map(unit=>({kind:'module',id:unit.id,slot:unit.slot,name:unit.name,
   hp:unit.hp,maxHp:unit.maxHp,unit,blocked:guards.length>0})),
  ...(side.ruleset===HP_SYNC_RULESET?
   [{kind:'part',id:'weapons',name:'Nave madre',hp:side.ships[0].hp,
    maxHp:side.ships[0].maxHp,unit:motherPart(side.ships[0],'weapons'),blocked:guards.length>0}]:
   side.ships[0].parts.filter(unitAlive).map(unit=>({kind:'part',id:unit.id,name:VITAL_LABELS[unit.id],
    hp:unit.hp,maxHp:unit.maxHp,unit,blocked:guards.length>0})))];
}
export function fusionUnavailableReason(side,ply=0){
 if(side?.independentSupportRoster)return 'La vecchia Fusione non è disponibile: usa una Carta Fusione Macchina';
 const used=side.fusionsUsed||0;
 if(!side.fusionLimit||used>=side.fusionLimit)return 'Le fusioni disponibili sono già state usate';
 if(!operational(side.ships[0],'command'))return 'La Fusione richiede la Centralina attiva';
 if(used===0){
  const first=side.escorts.find(e=>!e.fused&&e.sourceIndices?.includes(0));
  const second=side.escorts.find(e=>!e.fused&&e.sourceIndices?.includes(1));
  if(!first||!second||!escortEnabled(side,first,ply)||!escortEnabled(side,second,ply))
   return 'Servono i primi due supporti ancora operativi';
 }else{
  const third=side.escorts.find(e=>!e.fused&&e.sourceIndices?.includes(2));
  const fourth=(side.reserveEscorts||[]).find(e=>e.sourceIndices?.includes(3));
  if(!third||!fourth||!escortEnabled(side,third,ply)||!escortEnabled(side,fourth,ply))
   return 'Servono il terzo supporto operativo e il quarto sbloccato in riserva';
 }
 return '';
}
export function fuseFleetSupports(side,ply=0){
 const reason=fusionUnavailableReason(side,ply);
 if(reason)return {ok:false,reason};
 const stage=side.fusionsUsed||0;
 const first=side.escorts.find(e=>!e.fused&&e.sourceIndices.includes(stage===0?0:2));
 const second=stage===0?side.escorts.find(e=>!e.fused&&e.sourceIndices.includes(1)):
  side.reserveEscorts.find(e=>e.sourceIndices.includes(3));
 if(side.ships[0].id==='L04'){
  // Una Custodia dei materiali non deve diventare una Difesa gratuita della fusione.
  for(const d of [...side.defenses])if(d.id==='nx-l04-03'&&
   (d.arkCustodyEscortId===first.id||d.arkCustodyEscortId===second.id))
   discardDefense(side,d.source);
 }
 const maxHp=first.maxHp+second.maxHp+2;
 const hp=Math.max(1,Math.floor(maxHp*(first.hp+second.hp)/(first.maxHp+second.maxHp)));
 const requires=[...new Set([...first.skill.requires,...second.skill.requires])];
 const fused={...first,id:side.ships[0].id+':fusion:'+(stage+1),slot:stage,
  name:'Fusione '+(stage===0?'I':'II')+' · '+side.ships[0].name,hp,maxHp,fused:true,reserve:false,
  element:side.ships[0].element,
  elements:[...activeFleetElements(side.ships[0].id,side.ships[0].level)],
  elementInheritedFrom:side.ships[0].id,
  grade:Math.max(first.grade||1,second.grade||1)+1,
  permanentGrade:Math.max(first.permanentGrade||first.grade||1,
   second.permanentGrade||second.grade||1)+1,
  sourceIndices:[...first.sourceIndices,...second.sourceIndices],
  supportSkillIds:[...(first.supportSkillIds||[first.supportSkillId]),
   ...(second.supportSkillIds||[second.supportSkillId])].filter(Boolean),
  supportSkillName:[first.supportSkillName,second.supportSkillName].filter(Boolean).join(' + '),
  supportObservedHp:hp,supportDeathResolved:false,
  skill:{...first.skill,requires},fusionSkills:[{...first.skill},{...second.skill}],linked:true};
 side.escorts=side.escorts.filter(e=>e!==first&&e!==second);
 side.reserveEscorts=(side.reserveEscorts||[]).filter(e=>e!==second);
 side.escorts.push(fused);
 let deployed=null;
 if(stage===0){
  const third=side.reserveEscorts.find(e=>e.sourceIndices.includes(2));
  if(third){side.reserveEscorts=side.reserveEscorts.filter(e=>e!==third);third.slot=1;third.reserve=false;side.escorts.push(third);deployed=third;
   if(side.ships[0].id==='L04'){
    third.deployedAtPly=ply;
    for(const d of side.defenses)if(d.id==='nx-l04-08'&&d.hidden&&!d.arkReserveId){
     d.arkReserveId=third.id;d.untilPly=ply+2;
    }
   }
  }
 }
 if(side.ships[0].id==='L04'){
  fused.name='Fusione dell’Arca '+(stage+1)+' · Arca Astrale';
  fused.arkFusionStage=stage+1;
 }
 side.escorts.sort((a,z)=>a.slot-z.slot);side.fusionsUsed=stage+1;
 refreshEscortLinks(side,ply);
 return {ok:true,fused,deployed,stage:stage+1};
}
function emit(b,who,kind,text,rest={}){
 const event={round:b.round,ply:b.ply,who,kind,text,...withWeaponSalvoEvent(kind,rest)};
 b.log=[...b.log,event].slice(-80);
 return event;
}
function refill(b,side){
 while(side.hand.length<FLEET_HAND_SIZE){
  recycleFleetDiscard(b,side);
  if(!side.deck.length)break;
  side.hand.push(side.deck.shift());
 }
}
export function createFleetNextBattle({
 shipA='N00',levelA=1,shipB='C01',levelB=1,deckA,deckB,
 priorityA=[],priorityB=[],upgradesA={},upgradesB={},mode='campaign',bossId=null,planetId=null,sectorNumber=1,
 seed=1988,nowMs=0,bossName=null,ruleset='legacy',
 supportRosterA=null,supportRosterB=null,raritaA=null,raritaB=null,
 preparedFusionsA=[],preparedFusionsB=[],fusionUnlockedA=[],fusionUnlockedB=[],
 newGeneratorCombat=false,strategicNoDeterioration=false,scoutingPlayer=null,robotAttackOverhaul=false,robotIndependentHits=false,robotExpansionReview=false,robotEnergyReview=false
}={}){
 const terrain=bossId?bossTerrain(bossId):mode==='pvp'?neutralTerrain():campaignTerrain(sectorNumber,planetId);
 const b={version:4,...(robotExpansionReview===true?{robotExpansionReview:true}:{}),...(robotEnergyReview===true?{robotEnergyReview:true}:{}),ruleset,robotAttackOverhaul:!!robotAttackOverhaul,robotIndependentHits:!!(robotIndependentHits&&robotAttackOverhaul&&ruleset===HP_SYNC_RULESET),newGeneratorCombat:!!(newGeneratorCombat&&ruleset===HP_SYNC_RULESET),
  strategicNoDeterioration:!!(strategicNoDeterioration&&newGeneratorCombat&&ruleset===HP_SYNC_RULESET),
  phase:'playing',winner:null,round:1,ply:0,turn:'A',scoutingPlayer,
  deadlineMs:nowMs+FLEET_TURN_SECONDS*1000,turnStartedAtMs:nowMs,
  supportSecondsProcessed:0,mode,
  pacingTarget:matchPacingTarget(mode,bossId,FLEET_TURN_SECONDS),
  bossName,bossId:bossId||null,planetId:terrain.planetId??planetId??null,
  bossLockedTerrain:false,seed,rng:seed>>>0,startedAtMs:nowMs,finishedAtMs:null,
  terrain,
  log:[],sides:{
   A:createFleetSide(shipA,ruleset===HP_SYNC_RULESET&&isShipRarity(raritaA)?
    combatLevelForRarity(shipA,raritaA):levelA,deckA,seed+11,upgradesA,supportRosterA),
   B:createFleetSide(shipB,ruleset===HP_SYNC_RULESET&&isShipRarity(raritaB)?
    combatLevelForRarity(shipB,raritaB):levelB,deckB,seed+29,upgradesB,supportRosterB)
  },lastEvents:[]};
 for(const [who,side] of Object.entries(b.sides)){
  side.ruleset=ruleset;
  side.synchronizationEffects=[];
  side.fusionUnlocked=[...(who==='A'?fusionUnlockedA:fusionUnlockedB)];
  side.preparedFusionPlans=(who==='A'?preparedFusionsA:preparedFusionsB).filter(p=>p&&[0,1].includes(p.slot)&&FUSION_PAIR_BY_ID[p.pairId]&&p.pairId===fusionPairId(p.primary,p.donor)&&side.fusionUnlocked.includes(p.primary)&&side.fusionUnlocked.includes(p.donor)).map(p=>({...p}));
  // La rarita' scala i 12 modelli, ognuno con difesa, HP e attacco propri.
  // Nessun modello ha un vantaggio di potenziale assoluto.
  const rarity=who==='A'?raritaA:raritaB;
  if(ruleset===HP_SYNC_RULESET&&isShipRarity(rarity)){
   const mother=side.ships[0],stats=motherCombatStatsForRarity(rarity,mother.id);
   mother.rarita=rarity;mother.rarity=rarity;
   mother.hp=stats.maxHp;mother.maxHp=stats.maxHp;
   mother.attackPower=stats.attackPower;
   mother.defensePower=stats.defensePower;
   mother.defensePercent=stats.defensePercent;
   mother.weaponRating=Math.max(0,stats.attackPower-1);
   side.motherCardRarity=rarity;
   if(b.newGeneratorCombat){
    side.newGeneratorCombat=true;
    const candidate=b.strategicNoDeterioration?
     STRATEGIC_NO_DRAIN_BALANCE:PACING_BALANCE_CANDIDATE;
    const starterPrintedHp=b.strategicNoDeterioration&&(isTrailforge(mother.id)||isEventHorizon(mother.id)&&EVENT_HORIZON.releaseReady||STARTER_MOTHER_BY_ID[mother.id]||campaignEncounterMotherById(mother.id));
    const hp=Math.max(1,Math.round(stats.maxHp*(starterPrintedHp?1:candidate.motherHpMultiplier[rarity])));
    mother.hp=hp;mother.maxHp=hp;
    side.weaponBalanceFactor=candidate.weaponNominalMultiplier[rarity];
    side.componentDeteriorationFraction=b.strategicNoDeterioration?0:
     candidate.deteriorationFractionPerSecond[rarity];
    if(b.strategicNoDeterioration){
     side.motherGeneratorDamageFactor=isEventHorizon(mother.id)&&EVENT_HORIZON.releaseReady?1:candidate.generatorDamageMultiplier[rarity];
     initializeStrategicComponentTimers(side);
    }else initializeComponentTimers(side,rarity);
   }
   if(who==='B'&&bossId!=null)
    mother.bossGuardPercent=bossExtraDamageResistance(bossId);
  }
 }
 if(b.strategicNoDeterioration){
  b.componentClockMode='strategy-per-turn';
  b.strategicSecondsPerTurn=STRATEGIC_NO_DRAIN_BALANCE.strategicSecondsPerOwnTurn;
 }
 emit(b,'system','start','Le flotte sono schierate. Ogni turno dura 30 secondi.');
 if(bossId!=null&&b.sides.B.ships[0].bossGuardPercent)
  emit(b,'system','boss-guard','Boss: resistenza aggiuntiva '+
   b.sides.B.ships[0].bossGuardPercent+'% contro i danni diretti.');
 b.sides.A.priority=[...priorityA];b.sides.B.priority=[...priorityB];
 if(b.newGeneratorCombat&&characters['boss-character-'+bossId]){
  b.bossName=characters['boss-character-'+bossId].nome;
  installCharacter(b,'B','boss-character-'+bossId,{},[],true);
 }
 startTurnSupports(b,[]);
 return b;
}
export const MAX_FLEET_ROUNDS=50;
export const FLEET_MAX_ROUNDS=MAX_FLEET_ROUNDS;
const other=who=>who==='A'?'B':'A';
const activePart=(side,id)=>{const p=motherPart(side.ships[0],id);return p&&!p.destroyed&&p.hp>0?p:null;};
const livingEscorts=side=>(side.escorts||[]).filter(unitAlive);
const weakest=items=>[...items].sort((a,z)=>a.hp/a.maxHp-z.hp/z.maxHp)[0]||null;
const weakestPart=side=>weakest(side.ships[0].parts.filter(p=>!p.destroyed));
const visiblePlayed=ids=>ids.filter(id=>!isTrapCard(card(id)));
const activeDefenses=(side,ply)=>(side?.defenses||[]).filter(d=>d.untilPly==null||d.untilPly>ply);
// Counter occupies two interchangeable slots; covered/open is a card mode,
// not a capacity partition. Historical callers may still pass a mode.
export function defenseSlotsAvailable(side,ply=0,_kind=null){
 if(!operational(side.ships[0],'generator'))return 0;
 return Math.max(0,2-activeDefenses(side,ply).length);
}
export function defenseCapacityReason(side,newDefenseCount=1,ply=0,_kind=null){
 if(Array.isArray(newDefenseCount))newDefenseCount=newDefenseCount.length;
 if(newDefenseCount<=0)return '';
 if(!operational(side.ships[0],'generator'))return 'Il Generatore distrutto disattiva gli slot Counter';
 const available=defenseSlotsAvailable(side,ply);
 if(newDefenseCount<=available)return '';
 return available===0?'Entrambi gli slot Counter sono occupati':'Hai spazio per una sola nuova carta Counter';
}
function normalizeSide(side){
 for(const key of ['protections','reactions','charges','buffs','defenses','discard','machines','reserveEscorts'])side[key]??=[];
 side.fireBlocked??=false;side.lastDisarmedPly??=null;side.fusionsUsed??=0;
 side.elementalCharges??={};side.energyPile??=[];side.elementalLastActivationPly??=-999;
 inheritFleetEscortElements(side);
 side.fusionLimit??=getShipProgression(side.ships[0].id,side.ships[0].level).fusionLimit;
 side.modules??={weapon:null,utility:null};side.moduleSerial??=0;side.lastModuleMountPly??=-1;
 side.synchronizationEffects??=[];side.systemCardEffects??=[];
 side.dismantleEffects??=[];side.heldModules??={};
 side.strategySuspensions??=[];side.strategyBorrowed??=[];
 side.auroraVeil??=null;ensureLinceState(side);ensurePrismaState(side);ensureCorvoState(side);ensureFalcoState(side);ensureMantaState(side);ensureSharkState(side);ensureNebulaState(side);ensureStormState(side);ensureRoyalState(side);ensureObsidianState(side);ensureArkState(side);
}
function enforceDestroyedSystems(side,ply=0){
 // Plancia a zero: anche il Personaggio gia' attivo perde lo slot.
 if(!characterSlotEnabled(side)&&side.chaos?.component!=='bridge'&&side.commander&&!side.commander.fixed){
  side.discard.push(side.commander.id);
  removeSource(side,side.commander.source);
  side.commander=null;
 }
 // Un componente SMONTATO sospende i suoi effetti, ma non distrugge le carte
 // installate: quelle tornano operative dopo il montaggio automatico.
 if(!unitAlive(motherPart(side.ships[0],'generator'))&&
  !motherPart(side.ships[0],'generator')?.dismantled){
  for(const entry of [...side.defenses])discardDefense(side,entry.source);
 }
 if(!unitAlive(motherPart(side.ships[0],characterSystem(side)))&&
  !motherPart(side.ships[0],characterSystem(side))?.dismantled&&side.commander&&!side.commander.fixed){
  if(!side.commander.fixed)side.discard.push(side.commander.id);removeSource(side,side.commander.source);side.commander=null;
 }
 refreshEscortLinks(side,ply);
}
function uniqueIndexList(list,hand,unlimited=false){
 return Array.isArray(list)&&list.length<=(unlimited?hand.length:FLEET_MAX_PLAYED)&&
  list.every(x=>Number.isInteger(x)&&x>=0&&x<hand.length)&&new Set(list).size===list.length;
}
function selectedOwnPart(side,target,ownPartId){
 if(target==='selected')return ownPartId?activePart(side,ownPartId):weakestPart(side);
 if(target==='weakest')return weakestPart(side);
 return activePart(side,target);
}
// Sputacristalli blocca un alloggiamento Arma per il prossimo turno avversario.
function weaponSlotLocked(side,slot,ply=0){
 return Number(side?.weaponSlotLocks?.[slot]||0)>ply;
}
function availableWeaponSlots(side,ply=0){
 return [0,1].filter(slot=>!weaponSlotLocked(side,slot,ply)&&
  !(side.machines||[]).some(m=>unitAlive(m)&&m.slot===slot));
}
export function effectUnavailableReason(def,side,battle=null,{ownPartId,terrainCode,selectedCardIds=[],immediateRobotReaction=false,skipPlacementEnergyCheck=false}={}){
 if(!def||!side)return 'Carta non disponibile';
 if(isExpansionSpec(def.effectSpec)&&(battle?.robotExpansionReview!==true||side.ruleset!==HP_SYNC_RULESET))return 'Carta Robot Attack in collaudo privato';
 if(chaosBlocks(side,def.id))return 'Blocco del Caos';
 if(def.archiveOnly)return def.archiveReason||'Vecchia esclusiva archiviata: non utilizzabile in battaglia';
 if(def.comboMode==='symbiosis'&&immediateRobotReaction)return 'La carta simbiotica richiede una coppia completa';
 if(def.playable===false&&!(ROBOT_COMBO_BY_ID[def.id]&&battle?.mode==='robot-combo-review'))return def.designOnly?
  'Carta Robot Attack progettata: danni, costo o sequenza non ancora determinati':
  'Esclusiva registrata: effetto di battaglia ancora da implementare';
 if(def.effectSpec?.type==='shipFusion'&&battle&&fusionLocked(battle,battle.sides.A===side?'A':'B'))return 'Fusione bloccata dalla Counter avversaria';
 if(def.effectSpec?.type==='counterRemainder')return side.ruleset!==HP_SYNC_RULESET?'Le Counter richiedono la modalità HP':'';
 if(def.effectSpec?.type==='elementalCounter'){
  if(side.ruleset!==HP_SYNC_RULESET)return 'Le Counter elementali richiedono la modalità HP';
  if(def.effectSpec.family==='D18'&&!counterCloneCandidate(side,battle?.ply||0))return 'Serve esattamente un Supporto originale vivo e uno slot libero';
  if(def.effectSpec.family==='D03'&&(side.escorts||[]).filter(e=>unitAlive(e)&&!waterHidden(side,e,battle?.ply||0)).length!==2)return 'Servono due Supporti vivi';
  if(def.effectSpec.family==='D08'&&!(side.escorts||[]).some(e=>unitAlive(e)&&!waterHidden(side,e,battle?.ply||0)))return 'Nessun Supporto vivo da immergere';
 }
 if(def.effectSpec?.type==='guardianCombo'){if(def.balancePending&&battle?.mode!=='guardian-review')return 'Carta Mitica: bilanciamento Gravità ancora da definire';return side.ruleset!==HP_SYNC_RULESET?'Le Strategie dei Guardiani richiedono la modalità HP':'';}
 if(def.effectSpec?.type==='approvedStrategy'){
  if(side.ruleset!==HP_SYNC_RULESET)return 'Le Strategie numerate richiedono la modalità HP';
  return strategyUnavailable(def,side,battle);
 }
 if(['base-shot','polarity-shot','double-shot','repeat-shot','sweep-shot','energy-burst-shot','designed-shot'].includes(def.effectSpec?.damageMode)&&side.ruleset!==HP_SYNC_RULESET)
  return 'La carta Robot Attack richiede la modalità HP';
 if(def.effectSpec?.type==='energy'){
  if(side.counterEnergyLocked||battle&&energyLocked(battle,battle.sides.A===side?'A':'B'))return 'Energia bloccata dalla Counter avversaria';
  if(side.ruleset!==HP_SYNC_RULESET)return 'Le Carte Energia richiedono la modalità HP';
  if(!canChargeElementalEnergy(side,def.effectSpec.elementId))
   return activeFleetElements(side.ships[0].id,side.ships[0].level).includes(def.effectSpec.elementId)?
    'Energia non disponibile':'Elemento non ancora disponibile sulla navicella';
  return '';
 }
 if(['systemModifier','fieldReset','dismantle'].includes(def.effectSpec?.type)){
  if(side.ruleset!==HP_SYNC_RULESET)return 'Questa carta richiede la nuova modalità HP';
  if(def.effectSpec.type==='systemModifier'){
   const foe=battle?.sides?.A===side?battle.sides.B:battle?.sides?.B===side?battle.sides.A:null;
   const target=def.effectSpec.operation==='disable'?foe:side;
   if(!target?.ships?.[0]?.parts.some(p=>p.id===def.effectSpec.system&&!p.destroyed&&!p.dismantled))
    return 'Il sistema '+(VITAL_LABELS[def.effectSpec.system]||'richiesto')+' non è presente sulla nave';
   if(def.effectSpec.system==='bridge'&&def.effectSpec.operation==='amplify'&&
      (foe?.escorts||[]).filter(unitAlive).length<2)
    return 'Plancia: servono due navicelle di supporto nemiche operative';
  }
 }
 if(def.effectSpec?.type==='dismantle'){
  const foe=battle?.sides?.A===side?battle.sides.B:
   battle?.sides?.B===side?battle.sides.A:null;
  if(!foe)return 'Nessuna navicella avversaria da smontare';
  if(!dismantleCandidates(foe,battle?.ply||0,
   {includeBlocked:def.effectSpec.mode==='base'}).length)
   return 'L’avversario non ha componenti aggiunti o potenziati disponibili';
 }
 const heldSlot=moduleSlotForCard(def.id);
 if(heldSlot&&(side.heldModules?.[heldSlot]||
  motherPart(side.ships[0],heldSlot==='weapon'?'weapons':'generator')?.dismantled))
  return 'Alloggiamento '+heldSlot+' temporaneamente smontato';
 if(def.effectSpec.type==='aurora'){
  const reason=auroraPrecondition(def,side,card,side.ships[0].level);
  if(reason)return reason;
 }
 if(def.effectSpec.type==='lince'){
  const reason=lincePrecondition(def,side,battle);
  if(reason)return reason;
 }
 if(def.effectSpec.type==='prisma'){
  const reason=prismaPrecondition(def,side,battle);
  if(reason)return reason;
 }
 if(def.effectSpec.type==='corvo'){
  const reason=corvoPrecondition(def,side,battle);
  if(reason)return reason;
 }
 if(def.effectSpec.type==='falco'){
  const reason=falcoPrecondition(def,side,battle);
  if(reason)return reason;
 }
 if(def.effectSpec.type==='manta'){
  const reason=mantaPrecondition(def,side,battle);
  if(reason)return reason;
 }
 if(def.effectSpec.type==='shark'){
  const reason=sharkPrecondition(def,side,battle);
  if(reason)return reason;
 }
 if(def.effectSpec.type==='nebula'){
  const reason=nebulaPrecondition(def,side,battle);
  if(reason)return reason;
 }
 if(def.effectSpec.type==='storm'){
  const reason=stormPrecondition(def,side,battle);
  if(reason)return reason;
 }
 if(def.effectSpec.type==='royal'){
  const reason=royalPrecondition(def,side,battle);
  if(reason)return reason;
 }
 if(def.effectSpec.type==='obsidian'){
  const reason=obsidianPrecondition(def,side,battle);
  if(reason)return reason;
 }
 if(def.effectSpec.type==='ark'){
  const reason=arkPrecondition(def,side,battle);
  if(reason)return reason;
 }
 const invalid=validateEffectSpec(def.effectSpec);
 if(invalid)return invalid;
 const s=effectiveEffectSpec(def,side.exclusiveUpgrades?.[def.id]||1);
 const character=isCharacterCard(def);
 const terrain=terrainCode===undefined?battle?.terrain?.id:terrainCode;
 if(cardRole(def.id)==='defense'){
  const capacity=defenseCapacityReason(side,1,battle?.ply??0);
  if(capacity)return capacity;
 }
 if(character&&!characterSlotEnabled(side))return 'Plancia esaurita: slot Personaggio disattivato';
 if(character&&!operational(side.ships[0],characterSystem(side)))return 'Il sistema del Personaggio è distrutto';
 if(character&&(side.characterPlayed||side.commander?.fixed))return 'Personaggio già giocato o Boss fisso';
 if(def.shipId&&s.type!=='fusion'&&!exclusiveOperational(def.id,side.ships[0],side.escorts))return 'Nave o componenti richiesti non disponibili';
 if(VITAL_KEYS.includes(s.target)&&!activePart(side,s.target))return VITAL_LABELS[s.target]+' non disponibili';
 if(s.target==='escort'&&!livingEscorts(side).length)return 'Nessuna scudiera disponibile';
 if(['protect','dodge'].includes(s.type)&&s.target==='escort'&&
  !livingEscorts(side).some(e=>!nebulaProtectionForbidden(e,battle?.ply??0)))
  return 'Nebbia polare: nessun supporto puo ricevere nuove protezioni';
 if(s.type==='dodge'&&!activePart(side,'generator'))return 'La schivata richiede il Generatore attivo';
 if(s.type==='dodge'&&terrain==='T01'&&!terrainImmunity(side,battle?.ply||0))return 'La Banchisa Brinavolta blocca le schivate';
 if(s.type==='repair'&&terrain==='T08'&&!terrainImmunity(side,battle?.ply||0))return 'La Palude di Silicio blocca le riparazioni';
 if(['power','pierce','multishot','charge','bypass'].includes(s.type)&&!activePart(side,'weapons'))return 'L’Arsenale è distrutto: resta il tiro di emergenza';
 if(s.type==='fusion'){
  if(def.shipId&&def.shipId!==side.ships[0].id)return 'La Fusione appartiene a un’altra nave';
  const reason=fusionUnavailableReason(side,battle?.ply??0);if(reason)return reason;
 }
 if(s.type==='fusionMaterial')return 'La carta coppia si usa soltanto con la Strategia Fusione';
 if(s.type==='shipFusion'&&!preparedFusionForActivation(side,battle?.ply??0))return 'Serve la coppia preparata in mano e il Supporto Leggendario disponibile';
 if(s.type==='siphonStrike'){
  if(side.ruleset!==HP_SYNC_RULESET)return 'Scarica Sifone richiede la modalità HP';
  const plan=siphonSacrificePlan(side,s.sacrificePercent);
  if(!plan.ok)return plan.reason;
 }
 if(s.type==='deployMachine'){
  const ply=battle?.ply??0,pattern=s.weaponProfile?.pattern;
  const newWeaponReason=nextWeaponUnavailableReason(def,side,battle,selectedCardIds,card,{immediateRobotReaction});
  if(newWeaponReason)return newWeaponReason;
  const payment=reviewedLegacyPlacement(def,battle)||(isExpansionSpec(def.effectSpec)&&expansionRecipe(def)?.placementEnergy>0?{elementId:def.effectSpec.elementId,amount:expansionRecipe(def).placementEnergy}:null);
  if(payment&&!skipPlacementEnergyCheck){
   const who=battle?.sides?.A===side?'A':battle?.sides?.B===side?'B':null;
   if(side.counterEnergyLocked||who&&energyLocked(battle,who))return 'Energia bloccata dalla Counter avversaria';
   if(chargedElementalEnergy(side,payment.elementId)<payment.amount||s.weaponProfile?.standaloneCombo&&(side.energyPile||[]).reduce((n,e)=>n+(e?.types?e.types.filter(x=>x===payment.elementId||x==='neutral').length:matchingPhysicalEnergyCharges(e,payment.elementId)),0)<payment.amount)return (payment.amount===1?'Serve ':'Servono ')+payment.amount+' '+(payment.amount===1?'carica':'cariche')+' Energia '+FLEET_ELEMENTS[payment.elementId].name;
  }
  if(pattern==='command-lance'&&!(side.commander?.untilPly>ply&&
    operational(side.ships[0],characterSystem(side)))&&
    !selectedCardIds.some(id=>isCharacterCard(card(id))))
   return 'Lancia del Comando Ionico richiede un Personaggio attivo';
  if(pattern==='thermal-coupler'&&!(side.machines||[]).some(m=>
   m.weaponProfile?.pattern==='binary-overload'&&unitAlive(m)&&unitEnabled(m,ply)))
   return 'Serve Cannone Binario a Sovraccarico già installato';
  const blockedCombo=battle?comboSuppressed(battle,battle.sides.A===side?'A':'B'):side.counterComboSuppressed===true;
  if(pattern==='high-tide'&&blockedCombo)return 'Combo Robot Attack bloccate dalla Counter avversaria';
  if(pattern==='high-tide'&&side.provisionalWeaponStatus?.lowTide?.ply!==ply-(immediateRobotReaction?1:2))
   return 'Cannone di Alta Marea richiede Cannone di Bassa Marea nel turno proprio precedente';
  // Le due Ganasce sono autonome; gli agganci limitano soltanto la combo.
  const upgrade=sequenceUpgradeTarget(side,def,ply,blockedCombo);
  if(upgrade&&weaponSlotLocked(side,upgrade.slot,ply))
   return 'Alloggiamenti Robot Attack temporaneamente congelati';
  if(!upgrade&&!availableWeaponSlots(side,ply).length)
   return (side.machines||[]).filter(unitAlive).length>=2?
    'I due alloggiamenti Robot Attack sono occupati':
    'Alloggiamenti Robot Attack temporaneamente congelati';
 }
 if(s.type==='repair'&&!character){
  const unit=s.target==='escort'?weakest(livingEscorts(side)):
   side.ruleset===HP_SYNC_RULESET?side.ships[0]:selectedOwnPart(side,s.target,ownPartId);
  if(!unit||unit.hp>=unit.maxHp)return s.target==='escort'?'Nessuna scudiera da riparare':'Nessun danno da riparare sul componente';
 }
 if(s.type==='disarm'&&battle){
  const who=battle.sides.A===side?'A':battle.sides.B===side?'B':battle.turn;
  const enemy=battle.sides[other(who)];
  if(!activePart(enemy,'weapons'))return 'Le Armi avversarie sono già distrutte';
  if(enemy.fireBlocked)return 'Il prossimo attacco avversario è già bloccato';
  if(enemy.lastDisarmedPly===battle.ply-1)return 'Non puoi bloccare due turni avversari consecutivi';
 }
 return '';
}
export function validateFleetTurn(b,who,order){
 if(!b||b.phase!=='playing')return 'Partita non in corso';
 if(!['A','B'].includes(who)||b.turn!==who)return 'Non è il tuo turno';
 if(b.scouting)return 'Scegli prima la carta del Corvo Cartasonda';
 const side=b.sides[who],indices=order?.cards||[];
 if(order?.sacrificeEscortId!=null)
  return 'Il sacrificio si attiva solo durante i tuoi 30 secondi';
 const strategyUnlimited=side.sequentialPlayed?.includes('strategy-40')||indices.some(i=>side.hand[i]==='strategy-40');
 if(!Array.isArray(indices)||indices.some(i=>chaosBlocks(side,side.hand[i],i)))return 'Selezione non valida o bloccata dal Caos';
 if(!uniqueIndexList(indices,side.hand,true)||(!strategyUnlimited&&indices.length>tacticalPlayCap(b,who,turnLimit(side,indices.map(i=>side.hand[i]),order))))return strategyUnlimited?
  'Puoi giocare solo carte presenti nella tua mano':'Puoi usare fino a tre carte presenti nella mano';
 if(!strategyUnlimited&&obsidianPending(side)?.releasePly<=b.ply&&indices.length>=FLEET_MAX_PLAYED)
  return 'Colpo Titano prenotato: resta spazio per due altre carte in questo turno';
 const chosen=indices.map(i=>card(side.hand[i]));
 if(chosen.some(c=>!c))return 'Carta non riconosciuta';
 for(const c of chosen.filter(c=>c.comboMode==='symbiosis')){
  if(!chosen.some(m=>m.id===c.comboMateId))return 'Robot Combo simbiotica: seleziona entrambe le carte';
  if(order.pass)return 'Robot Combo simbiotica: conferma un bersaglio prima di passare';
  const pair=robotComboPairFor(c.id),foe=b.sides[other(who)],target=selectedEnemyTarget(foe,order,b.ply);
  if(pair.effect==='disableSupport'&&target?.kind!=='escort')return 'La coppia richiede un Supporto avversario operativo';
  if(pair.effect==='mother'&&(target?.kind!=='part'||protectingFleetUnits(foe,b.ply).length))return 'La coppia richiede la Madre non protetta';
  if(pair.cost>0){
   // An actually paid pair still uses two plays. Only physical cards already
   // charged, or selected before the second half, may supply the cost.
   const preview=clone(side),last=Math.max(chosen.findIndex(x=>x.id===pair.cards[0].id),chosen.findIndex(x=>x.id===pair.cards[1].id));
   for(const selected of chosen.slice(0,last))if(selected.effectSpec?.type==='energy')chargeElementalEnergy(preview,selected.effectSpec.elementId,selected.id);
   if(energyLocked(b,who)||preview.counterEnergyLocked||standalonePhysicalCharges(preview,pair.costElement,expansionHooks())<pair.cost)
    return 'La coppia richiede '+pair.cost+' Energia '+FLEET_ELEMENTS[pair.costElement].name;
  }
 }
 const inheritChoice=order?.strategyChoices?.['strategy-inherit-robot-turns']?.machine;
 if(chosen.some(c=>c.id==='strategy-inherit-robot-turns')&&inheritChoice&&!strategyInheritanceTargets(b,who).some(m=>m.id===inheritChoice))return 'Scegli un Robot Attack proprio attivo nello slot';
 if(chosen.filter(c=>c.effectSpec?.family==='D08').length>1)return 'Scegli un solo Rifugio di marea per turno';
 if(chosen.some(c=>c.effectSpec?.family==='D08')&&order.counterSupportId&&!side.escorts.some(e=>e.id===order.counterSupportId&&unitAlive(e)&&!waterHidden(side,e,b.ply)))return 'Scegli un Supporto vivo da immergere';
 const remainingHand=side.hand.filter((_,i)=>!indices.includes(i));
 if(chosen.some(c=>c.effectSpec?.type==='approvedStrategy'&&[2,6,12].includes(c.effectSpec.number))&&
  remainingHand.length===0)return 'Questa Strategia richiede una carta della mano da sacrificare o scambiare';
 if(chosen.some(c=>c.effectSpec?.type==='approvedStrategy'&&c.effectSpec.number===9)&&
  !remainingHand.some(id=>remainingHand.filter(x=>x===id).length>=2&&weaponNextEvolution(id)))
  return 'Per evolvere servono due Armi identiche che restino nella mano';
 if(chosen.some(c=>cardRole(c.id)==='terrain')&&side.sequentialPlayed?.some(id=>cardRole(id)==='terrain'))return 'Massimo una Carta Terreno per turno';
 if(chosen.some(c=>isExpansionSpec(c.effectSpec)||reviewedLegacyPlacement(c,b))){
  const preview=clone(side);
  for(const c of chosen){
   if(c.effectSpec?.type==='energy')chargeElementalEnergy(preview,c.effectSpec.elementId,c.id);
   else if(isExpansionSpec(c.effectSpec)){
    const why=expansionPlacementReason(c,b,who,order,expansionHooks(),{costSide:preview});if(why)return why;
    if(expansionRecipe(c).placementEnergy>0&&!(c.effectSpec.weaponProfile.standaloneCombo?spendStandalonePhysicalEnergy(preview,c.effectSpec.elementId,expansionRecipe(c).placementEnergy,expansionHooks()):spendElementalEnergy(preview,c.effectSpec.elementId,expansionRecipe(c).placementEnergy)))return 'Energia insufficiente per Robot Attack';
   }else{
    const cost=reviewedLegacyPlacement(c,b);
    if(cost&&(energyLocked(b,who)||!spendElementalEnergy(preview,cost.elementId,cost.amount)))return 'Energia insufficiente per Robot Attack: '+(c.nome||c.name);
   }
  }
 }
 const selectedEnergy=chosen.filter(c=>c.effectSpec?.type==='energy');
 if(energyLocked(b,who)&&(selectedEnergy.length||order?.activateElemental))return 'Energia bloccata dalla Counter avversaria';
 if(selectedEnergy.length){
  if(b.ruleset!==HP_SYNC_RULESET)return 'Le Carte Energia richiedono la modalità HP';
  const available=activeFleetElements(side.ships[0].id,side.ships[0].level);
  if(!b.newGeneratorCombat&&selectedEnergy.some(c=>!available.includes(c.effectSpec.elementId)))
   return 'La navicella non possiede questo elemento o non lo ha ancora sbloccato';
 }
 if(order?.activateElemental&&!b.newGeneratorCombat){
  if(b.ruleset!==HP_SYNC_RULESET)return 'Il colpo elementale richiede la modalità HP';
  const ability=elementalAbility(side.ships[0].id);
  if(!ability)return 'La navicella non ha abilità elementale';
  const element=order.elementalElement||side.ships[0].element;
  if(!activeFleetElements(side.ships[0].id,side.ships[0].level).includes(element))
   return 'L’elemento della speciale non è disponibile';
  const extra=selectedEnergy.filter(c=>c.effectSpec.elementId===element)
   .reduce((sum,c)=>sum+c.effectSpec.charges,0);
  const cost=effectiveSupportEnergyCost(side,ability,b.ply);
  if(chargedElementalEnergy(side,element)+extra<cost)
   return 'Per '+ability.name+' servono '+cost+' Carte Energia '+FLEET_ELEMENTS[element].name;
  if(ability.mode==='heal'&&b.terrain?.id==='T08'&&!terrainImmunity(side,b.ply))
   return 'Il Terreno attuale impedisce la riparazione elementale';
  if(ability.mode==='heal'&&side.ships[0].hp>=side.ships[0].maxHp)
   return 'La nave madre è già al massimo degli HP';
  if(order.pass!==(ability.kind==='effect'))
   return ability.kind==='effect'?'L’Effetto Speciale sostituisce lo sparo normale':
    'L’Attacco Speciale deve avere un bersaglio';
  if(chosen.some(c=>cardRole(c.id)==='attack'))
   return 'Non puoi combinare un Attacco Speciale con altre carte Strategia nello stesso turno';
  if(side.elementalLastActivationPly===b.ply)return 'Abilità elementale già usata nel turno';
 }
 const linceCommands=chosen.filter(c=>c.effectSpec?.type==='lince'&&
  LINCE_ATTACK_ACTIONS.includes(c.effectSpec.action));
 if(linceCommands.length>1)return 'Scegli un solo comando offensivo Lince per turno';
 const prismaCommands=chosen.filter(c=>c.effectSpec?.type==='prisma'&&
  PRISMA_ATTACK_ACTIONS.includes(c.effectSpec.action));
 if(prismaCommands.length>1)return 'Scegli un solo comando offensivo Vespa per turno';
 const corvoCommands=chosen.filter(c=>c.effectSpec?.type==='corvo'&&
  CORVO_ATTACK_ACTIONS.includes(c.effectSpec.action));
 if(corvoCommands.length>1)return 'Scegli un solo comando offensivo Corvo per turno';
 const mantaCommands=chosen.filter(c=>c.effectSpec?.type==='manta'&&
  MANTA_ATTACK_ACTIONS.includes(c.effectSpec.action));
 if(mantaCommands.length>1)return 'Scegli un solo comando offensivo Manta per turno';
 const sharkCommands=chosen.filter(c=>c.effectSpec?.type==='shark'&&
  SHARK_ATTACK_ACTIONS.includes(c.effectSpec.action));
 if(sharkCommands.length>1)return 'Scegli un solo attacco dello Squalo per turno';
 const sharkChoice=sharkChoiceReason(side,b.sides[other(who)],chosen,order,b.ply);
 if(sharkChoice)return sharkChoice;
 const nebulaCommands=chosen.filter(c=>c.effectSpec?.type==='nebula'&&
  NEBULA_ATTACK_ACTIONS.includes(c.effectSpec.action));
 if(nebulaCommands.length>1)return 'Scegli un solo attacco Nefelarca per turno';
 const nebulaChoice=nebulaChoiceReason(side,b.sides[other(who)],chosen,order,b.ply);
 if(nebulaChoice)return nebulaChoice;
 const stormCommands=chosen.filter(c=>c.effectSpec?.type==='storm'&&
  STORM_ATTACK_ACTIONS.includes(c.effectSpec.action));
 if(stormCommands.length>1)return 'Vortiluce: un solo comando offensivo per turno';
 const stormReason=stormChoiceReason(side,b.sides[other(who)],chosen,order,b.ply);
 if(stormReason)return stormReason;
 const royalCommands=chosen.filter(c=>c.effectSpec?.type==='royal'&&
  ROYAL_ATTACK_ACTIONS.includes(c.effectSpec.action));
 if(royalCommands.length>1)return 'Eclisse Reale: un solo comando offensivo per turno';
 const royalReason=royalChoiceReason(side,b.sides[other(who)],chosen,order,b.ply);
 if(royalReason)return royalReason;
 const obsidianCommands=chosen.filter(c=>c.effectSpec?.type==='obsidian'&&
  OBSIDIAN_ATTACK_ACTIONS.includes(c.effectSpec.action));
 if(obsidianCommands.length>1)return 'Titano Ossidiana: un solo attacco per turno';
 const obsidianReason=obsidianChoiceReason(side,b.sides[other(who)],chosen,order,b.ply);
 if(obsidianReason)return obsidianReason;
 const arkAttacks=chosen.filter(c=>c.effectSpec?.type==='ark'&&
  ARK_ATTACK_ACTIONS.includes(c.effectSpec.action));
 if(arkAttacks.length>1)return 'Arca: un solo attacco esclusivo per turno';
 const arkReason=arkChoiceReason(side,b.sides[other(who)],chosen,order,b.ply);
 if(arkReason)return arkReason;
 if(chosen.some(c=>c.effectSpec?.type==='royal'&&c.effectSpec.action==='crown-fusion')&&
  (chosen.some(c=>c.effectSpec?.type==='fusion')||
   chosen.some(c=>c.effectSpec?.type==='royal'&&
    c.effectSpec.action!=='crown-fusion'&&
    ['royal-rain','coordinated-judgment','cross-order','royal-bastion',
     'protective-crown','eclipse-sovereign'].includes(c.effectSpec.action))))
  return 'Fusione della Corona non si combina con altri comandi che richiedono i materiali';
 if(chosen.some(c=>c.id==='nx-r02-03')){
  const eligible=mantaActiveSupports(side,b.ply);
  const target=eligible.find(e=>e.id===order.mantaScreenEscortId)||eligible[0];
  if(target&&nebulaProtectionForbidden(target,b.ply))
   return 'Nebbia polare impedisce lo Schermo sul supporto scelto';
 }
 if(chosen.some(c=>c.id==='nx-c02-08')){
  const first=side.escorts.find(e=>e.slot===0&&escortEnabled(side,e,b.ply));
  if(first&&nebulaProtectionForbidden(first,b.ply))
   return 'Nebbia polare impedisce la Custodia sul primo supporto';
 }
 if(mantaCommands.some(c=>c.effectSpec.action==='arc-discharge')&&order?.mantaSilence&&
  (!mantaCapacitorActive(side,b.ply)||mantaEnergy(side)<1))
  return 'Arco di scarica: serve una energia per il Silenzio';
 if(order?.mantaFork){
  const enemy=b.sides[other(who)];
  if(!mantaForkActive(side,b.ply)||!mantaCapacitorActive(side,b.ply)||mantaEnergy(side)<1||
   ensureMantaState(side).lastForkPly===b.ply)
   return 'Forcella ionica richiede i due moduli operativi, una energia e un uso disponibile';
  if(order.pass||mantaCommands.length||chosen.some(c=>c.effectSpec?.type==='multishot')||
   b.terrain?.id==='T10'&&!counterSuppresses(b,side,'D19'))return 'Forcella converte soltanto un attacco normale singolo';
  const primary=selectedEnemyTarget(enemy,order,b.ply),units=mantaEnemyUnits(enemy);
  if(!primary||!['escort','machine'].includes(primary.kind)||
   !units.some(t=>t.unit.id===primary.unit.id&&t.kind===primary.kind)||
   !units.some(t=>t.unit.id!==primary.unit.id))
   return 'Forcella: scegli due unità nemiche diverse';
  if(order.mantaSecondTargetId&&!units.some(t=>t.kind===order.mantaSecondTargetKind&&
   t.unit.id===order.mantaSecondTargetId&&t.unit.id!==primary.unit.id))
   return 'Forcella: secondo bersaglio non valido';
 }
 const enemyFalco=b.sides[other(who)];
 const falcoCards=chosen.filter(c=>c.effectSpec?.type==='falco');
 const preparing=falcoCards.filter(c=>FALCO_PREP_ACTIONS.includes(c.effectSpec.action));
 if(preparing.length>1)return 'Falco: puoi preparare un solo attacco per turno';
 const pendingFalco=side.falco?.pending;
 const falcoDue=pendingFalco&&pendingFalco.releasePly<=b.ply;
 const loader=falcoCards.some(c=>c.effectSpec.action==='emergency-loader');
 const holding=!!(falcoDue&&order?.falcoHold&&!loader);
 if(holding&&(!falcoCapacitorActive(side,b.ply)||pendingFalco.held))
  return 'Il rinvio Falco richiede Capacitore operativo e non può ripetersi';
 if(!strategyUnlimited&&falcoDue&&!holding&&!loader&&indices.length>FLEET_MAX_PLAYED-1)
  return 'Il rilascio Falco occupa una delle tre giocate: scegli al massimo due carte';
 if(preparing.length&&pendingFalco&&(!falcoDue||holding)&&!loader)
  return 'Devi rilasciare o annullare il colpo precedente prima di prepararne un altro';
 for(const action of ['ballistic-correction','emergency-loader']){
  if(falcoCards.some(c=>c.effectSpec.action===action)&&!pendingFalco&&!preparing.length)
   return 'Falco: nessun colpo preparato da modificare';
 }
 if(falcoCards.some(c=>c.effectSpec.action==='ballistic-correction')&&falcoDue&&!holding&&!loader&&
  !preparing.length)return 'Correzione balistica richiede un colpo rinviato o appena preparato';
 if(falcoCards.some(c=>c.effectSpec.action==='armored-chamber')&&
  ((!pendingFalco&&!preparing.length)||falcoDue&&!holding&&!preparing.length&&!loader))
  return 'Camera blindata richiede un colpo conservato o appena preparato';
 if(loader&&!pendingFalco)return 'Caricatore richiede un colpo già preparato';
 if(falcoCards.some(c=>c.effectSpec.action==='ballistic-correction')){
  const primaryId=pendingFalco?.shots?.[0]?.id||order?.falcoTargetId||
   falcoUnits(enemyFalco)[0]?.unit.id;
  if(falcoUnits(enemyFalco).filter(t=>t.unit.id!==primaryId).length===0)
   return 'Correzione balistica richiede un’altra unità ancora viva';
 }
 if((preparing.length||falcoCards.some(c=>c.effectSpec.action==='calibration-shot'))&&order?.pass)
  return 'Un attacco Falco non può essere passato';
 if(preparing.length){
  const units=falcoUnits(enemyFalco),primary=units.find(t=>
   t.kind===order.falcoTargetKind&&t.unit.id===order.falcoTargetId)||
   units.find(t=>t.kind===order.targetKind&&t.unit.id===order.targetId)||units[0];
  if(!primary)return 'Falco: nessuna unità nemica da mirare';
  if(preparing[0].effectSpec.action==='falcon-triangulation'&&
   !units.some(t=>t.unit.id!==primary.unit.id))
   return 'Triangolazione richiede due bersagli distinti';
  if(order.falcoTargetId&&primary.unit.id!==order.falcoTargetId)
   return 'Falco: bersaglio primario non valido';
  if(order.falcoSecondTargetId&&!units.some(t=>t.unit.id===order.falcoSecondTargetId&&
   t.kind===order.falcoSecondTargetKind&&t.unit.id!==primary.unit.id))
   return 'Falco: secondo bersaglio non valido';
 }
 if(falcoCards.some(c=>c.effectSpec.action==='ballistic-correction')&&
  order.falcoCorrectionTargetId&&
  !falcoUnits(enemyFalco).some(t=>t.kind===order.falcoCorrectionKind&&
   t.unit.id===order.falcoCorrectionTargetId))
  return 'Correzione balistica: nuova unità non valida';
 const roles=chosen.map(c=>cardRole(c.id)),count=x=>roles.filter(r=>r===x).length;
 if(count('character')>1)return 'Massimo un Personaggio per turno';
 if((!strategyUnlimited||attackCardCapacity(side)<3)&&count('attack')>attackCardCapacity(side))
  return 'Arsenale esaurito: massimo 2 carte Strategia per turno';
 if(count('defense')>2)return 'Massimo due carte Difesa per turno';
 if(count('terrain')>1)return 'Massimo una Carta Terreno per turno';
 if(chosen.filter(c=>c.effectSpec?.type==='dismantle').length>1)
  return 'Massimo una carta Smontaggio Forzato per turno';
 const dismantle=chosen.find(c=>c.effectSpec?.type==='dismantle');
 if(dismantle&&Array.isArray(order?.dismantleTargets)&&order.dismantleTargets.length){
  const valid=dismantleCandidates(b.sides[other(who)],b.ply,
   {includeBlocked:dismantle.effectSpec.mode==='base'}).map(x=>x.key);
  if(dismantle.effectSpec.mode==='components'&&
   (order.dismantleTargets.length>dismantle.effectSpec.count||
    new Set(order.dismantleTargets).size!==order.dismantleTargets.length||
    order.dismantleTargets.some(key=>!valid.includes(key))))
   return 'Selezione dei componenti di Smontaggio Forzato non valida';
 }
 if(activeElementalCounters(b.sides[other(who)],b.ply,'D22').length){
  const roles=chosen.map(c=>counterRestrictionCategory(c,cardRole(c.id)));
  if(new Set(roles).size!==roles.length)return 'Restrizione tattica: massimo una nuova carta per categoria';
 }
 if(chosen.filter(c=>c.effectSpec?.family==='D18').length>1)return 'Una sola clonazione del supporto per turno';
 const defenseCapacity=defenseCapacityReason(side,chosen.filter(c=>cardRole(c.id)==='defense'),b.ply);
 if(defenseCapacity)return defenseCapacity;
 const selectedTerrain=chosen.find(c=>['terrain','elementalTerrain'].includes(c.effectSpec?.type));
 const terrainCode=selectedTerrain?
  (selectedTerrain.effectSpec.type==='terrain'?selectedTerrain.effectSpec.code:null):b.terrain?.id;
 // Le esclusiva scelta per Adattamento deve restare in mano dopo le giocate.
 if(chosen.some(c=>c.effectSpec.type==='aurora'&&c.effectSpec.action==='adapt')&&
  !side.hand.some((id,i)=>!indices.includes(i)&&card(id)?.shipId==='N00'))
  return 'Adattamento richiede un’altra esclusiva non giocata nello stesso turno';
 for(const c of chosen){
  const reason=effectUnavailableReason(c,side,b,{ownPartId:order?.ownPartId,terrainCode,
   selectedCardIds:chosen.map(c=>c.id),skipPlacementEnergyCheck:true});
  if(reason)return (c.nome||c.name)+': '+reason;
 }
 // Le Scariche multiple calcolano il 20% in successione sugli HP aggiornati.
 const siphonCards=chosen.filter(c=>c.effectSpec?.type==='siphonStrike');
 if(siphonCards.length){
  const preview={escorts:(side.escorts||[]).map(e=>({...e}))};
  for(const c of siphonCards){
   const plan=siphonSacrificePlan(preview,c.effectSpec.sacrificePercent);
   if(!plan.ok)return (c.nome||c.name)+': '+plan.reason;
   for(const donor of plan.sacrifices){
    const unit=preview.escorts.find(e=>e.id===donor.id);
    unit.hp-=donor.cost;
   }
  }
 }
 if(chosen.some(effectNeedsOwnTarget)&&order?.ownPartId&&!activePart(side,order.ownPartId))
  return 'Scegli un tuo componente ancora operativo';
 if(chosen.some(c=>c.effectSpec?.type==='corvo'&&c.effectSpec.action==='frequency-analysis')&&
  side.hand.length<=indices.length)return 'Analisi di frequenza richiede una carta non giocata da scartare';
 // Una Frattura d'assedio mira a un supporto o a una macchina REALMENTE viva.
 // L'IA usa la stessa validazione del giocatore: nessun lancio che poi esplode.
 if(chosen.some(c=>c.effectSpec?.type==='obsidian'&&c.effectSpec.action==='siege-fracture')&&
  !obsidianEnemyUnits(b.sides[other(who)]).some(t=>
   t.kind===order?.targetKind&&t.unit.id===order?.targetId))
  return 'Frattura richiede una unità nemica viva';
 const machineCards=chosen.filter(c=>c.effectSpec.type==='deployMachine');
 for(const slug of ['replicatore-olografico','proiettore-olografico'])if(machineCards.filter(c=>c.effectSpec.weaponProfile?.slug===slug).length>1)return 'Una sola arma olografica per famiglia';
 if(machineCards.filter(c=>c.effectSpec.weaponProfile?.slug==='eclissi-quantistica').length>1)
  return 'Un solo proiettile a Eclissi Quantistica per volta';
 for(const n of [order.nextEclipseTurn,order.nextEclipseGuess])if(n!=null&&(!Number.isInteger(n)||n<1||n>3))return 'Scegli un turno da 1 a 3';
 if(machineCards.filter(c=>c.effectSpec.damageMode==='sequence').length>1)
  return 'Puoi giocare una sola carta Robot Attack della Sequenza per turno';
 const upgrades=machineCards.filter(c=>sequenceUpgradeTarget(side,c,b.ply,comboSuppressed(b,who)));
 if(upgrades.some(c=>weaponSlotLocked(side,sequenceUpgradeTarget(side,c,b.ply,comboSuppressed(b,who)).slot,b.ply))||
  machineCards.length-upgrades.length>availableWeaponSlots(side,b.ply).length)
  return 'Servono alloggiamenti Robot Attack liberi e non congelati';
 const fusions=chosen.filter(c=>c.effectSpec.type==='fusion').length;
 const fusionShips=chosen.filter(c=>c.effectSpec.type==='shipFusion');
 if(fusionShips.length>1)return 'Puoi giocare una Carta Fusione Macchina per turno';
 if(fusionShips.length){
  if(fusionLocked(b,who))return 'Fusione bloccata dalla Counter avversaria';
  if(!preparedFusionForActivation(side,b.ply))return 'Serve la coppia preparata in mano e il Supporto Leggendario disponibile';
 }
 const linceTrap=chosen.find(c=>c.effectSpec.type==='lince'&&c.effectSpec.action==='false-trail');
 if(linceTrap&&order.ownPartId&&!activePart(side,order.ownPartId))
  return 'Falsa scia: scegli un tuo vitale operativo';
 const routeCard=chosen.find(c=>c.effectSpec.type==='lince'&&c.effectSpec.action==='marked-route');
 if(routeCard){
  const dest=order.routePartId||order.partId||order.targetId;
  if(!activePart(b.sides[other(who)],dest))
   return 'Rotta marcata richiede un vitale avversario vivo';
 }
 if(fusions){
  const preview=clone(side);normalizeSide(preview);
  for(let i=0;i<fusions;i++){const result=fuseFleetSupports(preview,b.ply);if(!result.ok)return result.reason;}
 }
 if(!order?.pass){
  const enemy=b.sides[other(who)];
  if(order?.targetKind==='module'&&obsidianSealed(enemy,b.ply))
   return 'Portelli sigillati: i moduli non sono bersagliabili in questo turno';
  const selected=selectedEnemyTarget(enemy,order,b.ply);
  if(!selected)return 'Seleziona un bersaglio avversario ancora operativo';
  const bypass=side.sequentialBypass===true||chosen.some(c=>c.effectSpec.type==='bypass'||c.effectSpec.type==='lince'&&
   LINCE_BYPASS_ACTIONS.includes(c.effectSpec.action)||
   c.effectSpec.type==='shark'&&c.effectSpec.action==='ruthless-response')||
   selected.kind==='part'&&linceMarkedRouteReady(side,b.ply,selected.unit.id)||
    chosen.some(c=>c.effectSpec?.damageMode==='polarity-shot');
  if(['part','module'].includes(selected.kind)&&protectingFleetUnits(enemy,b.ply).length&&!bypass&&
   !preparing.length&&(order.targetKind!=null||order.targetId!=null))
   return 'Prima colpisci i supporti o le macchine operative, oppure gioca Aggiramento';
  if(falcoCards.some(c=>c.effectSpec.action==='calibration-shot')&&
   !['escort','machine'].includes(selected.kind))return 'Taratura richiede una unità avversaria';
  if(chosen.some(c=>c.effectSpec.type==='aurora'&&c.effectSpec.action==='burst')&&!['escort','machine'].includes(selected.kind))
   return 'Raffica di prova richiede una macchina o un supporto';
  const prismaAttack=prismaCommands[0]?.effectSpec.action;
  if(prismaAttack&&!['escort','machine'].includes(selected.kind))
   return 'Attacco Vespa: scegli una macchina o una navicella di supporto';
  if(prismaAttack==='broken-geometry'){
   const possible=livePrismaUnits(enemy,b.ply,false).filter(e=>e.unit.id!==selected.unit.id);
   if(!possible.length)return 'Geometria spezzata richiede una seconda unità viva';
   if(order.prismaSecondTargetId&&
    !possible.some(e=>e.unit.id===order.prismaSecondTargetId&&e.kind===order.prismaSecondTargetKind))
    return 'Secondo bersaglio di Geometria non valido';
  }
  const corvoAction=corvoCommands[0]?.effectSpec.action;
  if(corvoAction&&!['escort','machine'].includes(selected.kind))
   return 'Comando Corvo: scegli una unità avversaria';
  if(corvoAction==='targeted-short'&&selected.kind!=='machine')
   return 'Cortocircuito mirato colpisce soltanto una macchina';
  const mantaAction=mantaCommands[0]?.effectSpec.action;
  if(mantaAction&&!['escort','machine'].includes(selected.kind))
   return 'Attacco Manta: scegli una unità avversaria';
  if(mantaAction==='total-discharge'&&selected.kind!=='machine')
   return 'Scarica totale colpisce soltanto una macchina';
  const sharkAction=sharkCommands[0]?.effectSpec.action;
  if(sharkAction==='ruthless-response'&&selected.kind!=='part')
   return 'Risposta spietata colpisce esclusivamente un vitale nemico';
  if(sharkAction&&sharkAction!=='ruthless-response'&&
   !['escort','machine'].includes(selected.kind))
   return 'Attacco Squalo: scegli un supporto o una macchina nemici';
  if(nebulaCommands.length&&!['escort','machine'].includes(selected.kind))
   return 'Attacco Nefelarca: scegli un supporto o una macchina nemici';
  if(stormCommands.length&&!['escort','machine'].includes(selected.kind))
   return 'Attacco Vortiluce: scegli una macchina o un supporto nemico';
  if(royalCommands.length&&!['escort','machine'].includes(selected.kind))
   return 'Comando Eclisse Reale: scegli una unità avversaria';
  if(obsidianCommands.length&&!['escort','machine'].includes(selected.kind))
   return 'Comando Titano: scegli una macchina o un supporto nemico';
  if(obsidianCommands.some(c=>c.effectSpec.action==='black-howitzer')&&selected.kind!=='machine')
   return 'Tiro d’Assedio Ossidiano: bersaglio esclusivamente una macchina';
  if(arkAttacks.length&&!['escort','machine'].includes(selected.kind))
   return 'Attacco Arca: scegli una macchina o un supporto nemico';
  const linceAction=linceCommands[0]?.effectSpec.action;
  if(['solar-bypass','crimson-raid'].includes(linceAction)&&selected.kind!=='part')
   return 'Lince: questo Attacco richiede un vitale avversario';
  if(['tail-claw','armed-disengage'].includes(linceAction)&&!['escort','machine'].includes(selected.kind))
   return 'Lince: questo Attacco richiede un supporto o una macchina';
  if(order.secondaryTargetId){
   const secondary=selectedEnemyTarget(enemy,{targetKind:order.secondaryTargetKind,targetId:order.secondaryTargetId},b.ply);
   if(!secondary||secondary.unit.id===selected.unit.id)return 'Secondo bersaglio assente o identico al primo';
   if(['part','module'].includes(secondary.kind)&&protectingFleetUnits(enemy,b.ply).length&&!bypass)
    return 'Il secondo bersaglio è protetto dalle unità';
   if(installedModule(side,'weapon')?.cardId!=='nx-n00-09')return 'Cannone biforcato non montato';
  }
 }
 if(order?.pass&&chosen.some(c=>c.effectSpec.type==='aurora'&&['burst','dismantle'].includes(c.effectSpec.action)||
  c.effectSpec.type==='lince'&&LINCE_ATTACK_ACTIONS.includes(c.effectSpec.action)||
  c.effectSpec.type==='prisma'&&PRISMA_ATTACK_ACTIONS.includes(c.effectSpec.action)||
  c.effectSpec.type==='corvo'&&CORVO_ATTACK_ACTIONS.includes(c.effectSpec.action)||
  c.effectSpec.type==='manta'&&MANTA_ATTACK_ACTIONS.includes(c.effectSpec.action)||
  c.effectSpec.type==='shark'&&SHARK_ATTACK_ACTIONS.includes(c.effectSpec.action)||
  c.effectSpec.type==='nebula'&&NEBULA_ATTACK_ACTIONS.includes(c.effectSpec.action)||
  c.effectSpec.type==='storm'&&STORM_ATTACK_ACTIONS.includes(c.effectSpec.action)||
  c.effectSpec.type==='royal'&&ROYAL_ATTACK_ACTIONS.includes(c.effectSpec.action)||
  c.effectSpec.type==='obsidian'&&OBSIDIAN_ATTACK_ACTIONS.includes(c.effectSpec.action)||
  c.effectSpec.type==='ark'&&ARK_ATTACK_ACTIONS.includes(c.effectSpec.action)))
  return 'Un comando offensivo non può essere passato';
 return null;
}
function selectedEnemyTarget(side,order={},ply=0){
 if(side.nextForceMotherPly===ply){const unit=motherPart(side.ships[0],'weapons');return unitAlive(unit)&&side.ships[0].hp>0?{kind:'part',unit}:null;}
 const kind=order.targetKind||(order.escortSlot!=null?'escort':order.machineSlot!=null?'machine':'part');
 if(kind==='escort'||kind==='machine'||kind==='module'){
  if(kind==='machine'&&side.ruleset===HP_SYNC_RULESET)return null;
  if(kind==='module'&&obsidianSealed(side,ply))return null;
  if(kind==='escort'){const projected=hologramSelectedEscort(side,ply,order);if(projected&&!waterHidden(side,projected,ply)&&crossGuardTarget(side,ply)?.id!==projected.id)return {kind,unit:projected};}
  const list=kind==='escort'?side.escorts:kind==='machine'?side.machines||[]:liveModules(side);
  const slot=kind==='escort'?order.escortSlot:kind==='machine'?order.machineSlot:order.moduleSlot;
  const unit=list.find(e=>order.targetId?e.id===order.targetId:e.slot===slot);
  return unitAlive(unit)&&!(kind==='escort'&&(waterHidden(side,unit,ply)||crossGuardTarget(side,ply)?.id===unit.id))?{kind,unit}:null;
 }
 if(kind!=='part')return null;
 const unit=motherPart(side.ships[0],order.targetId||order.partId);
 return unitAlive(unit)?{kind:'part',unit}:null;
}
function takeCards(side,indices){
 const selected=indices.map(i=>side.hand[i]);
 for(const i of [...indices].sort((a,z)=>z-a))side.hand.splice(i,1);
 return selected;
}
function removeSource(side,token){
 side.protections=side.protections.filter(s=>s.source!==token);
 side.reactions=side.reactions.filter(s=>s.source!==token);
}
function discardDefense(side,token){
 const entry=side.defenses.find(d=>d.source===token);
 if(entry){side.discard.push(entry.id);side.defenses=side.defenses.filter(d=>d!==entry);}
 removeSource(side,token);
 side.defenseSlots=side.defenses.map(d=>d.id).slice(-2);
}
function expireSide(side,ply,battle=null,events=null,who=null){
 normalizeSide(side);
 side.synchronizationEffects=side.synchronizationEffects.filter(e=>e.untilPly>ply);
 const dismounted=expireDismantleEffects(side,ply);
 for(const e of dismounted){
  const owner=battle?.sides?.[e.owner];
  if(owner)owner.discard.push(e.id);
 }
 const expired=expireSystemCards(side,ply);
 for(const e of expired){
  const owner=battle?.sides?.[e.owner];
  if(owner)owner.discard.push(e.id);
 }
 if(battle?.robotExpansionReview)for(const u of [side.ships[0],...side.escorts]){if(u.robotExpansionShield?.untilPly<=ply)delete u.robotExpansionShield;if(u.robotExpansionWeakening?.untilPly!=null&&u.robotExpansionWeakening.untilPly<=ply)delete u.robotExpansionWeakening;}
 const expiredWeapons=expireTemporaryWeapons(side,ply);
 if(events&&battle&&who)for(const m of expiredWeapons)
  if(m.weaponProfile?.pattern==='growing-thunder-core')events.push(emit(battle,who,
   'weapon-core-expired',m.name+' · fine dei tre turni',{cardId:m.sourceCardId,
    machineId:m.id,machineSlot:m.slot,elementId:'ionic',reason:'expired'}));
 for(const escort of side.escorts||[])if(escort.photonVeils)
  escort.photonVeils=escort.photonVeils.filter(v=>v.amount>0&&v.untilPly>ply);
 if(side.cryoCrystal?.expiresPly<=ply)side.cryoCrystal=null;
 for(const entry of [...side.defenses])if(entry.untilPly!=null&&entry.untilPly<=ply){
  if(battle&&events&&who)releaseElementalCounter(battle,who,entry,events,emit);
  discardDefense(side,entry.source);
 }
 if(side.auroraVeil&&side.auroraVeil.untilPly<=ply)side.auroraVeil=null;
 if(side.lince?.route&&side.lince.route.usePly<ply)side.lince.route=null;
 if(side.prisma?.shard&&side.prisma.shard.ply<ply)side.prisma.shard=null;
 side.protections=side.protections.filter(s=>s.untilPly>ply&&s.remaining>0);
 side.reactions=side.reactions.filter(s=>s.untilPly>ply);
 side.buffs=side.buffs.filter(s=>s.untilPly==null||s.untilPly>ply);
 side.charges=side.charges.filter(s=>s.atPly>=ply);
 if(side.commander?.untilPly<=ply){
  side.discard.push(side.commander.id);removeSource(side,side.commander.source);side.commander=null;
 }
 enforceDestroyedSystems(side,ply);
}
function heal(b,side,amount,target='weakest',ownPartId=null){
 if(b.terrain?.id==='T08'&&!terrainImmunity(side,b.ply))return null;
 if(side.ruleset===HP_SYNC_RULESET&&operational(side.ships[0],'generator'))
  amount=Math.max(0,amount+generatorAdjustment(side,b.ply));
 if(!amount)return null;
 if(side.ruleset===HP_SYNC_RULESET&&target!=='escort'){
  const mother=side.ships[0],prev=mother.hp;
  mother.hp=Math.min(mother.maxHp,mother.hp+amount);
  return mother.hp>prev?{kind:'mother',id:'mother',name:mother.name,amount:mother.hp-prev}:null;
 }
 const escort=target==='escort';
 const unit=escort?weakest(livingEscorts(side)):selectedOwnPart(side,target,ownPartId);
 if(!unit||unit.hp>=unit.maxHp)return null;
 const extra=escort&&b.terrain?.id==='T09'&&!counterSuppresses(b,side,'D19')?1:0;
 const previous=unit.hp;unit.hp=Math.min(unit.maxHp,unit.hp+amount+extra);
 if(!escort)unit.damage=unit.hp<unit.maxHp?1:0;
 arkMarkRepair(b,side,escort?'escort':'mother',unit.hp-previous);
 return {kind:escort?'escort':'mother',id:unit.id,name:escort?unit.name:VITAL_LABELS[unit.id],amount:unit.hp-previous};
}
function applyDamage(part,amount,actualOverride=null){
 if(!part||part.destroyed)return 0;
 const actual=actualOverride??Math.min(part.hp,Math.max(0,Math.floor(amount)));
 part.hp-=actual;part.destroyed=part.hp<=0;part.damage=part.destroyed?2:part.hp<part.maxHp?1:0;
 return actual;
}
function exchangeCards(b,side,amount){
 const count=Math.min(amount,side.hand.length);
 for(let i=0;i<count;i++)side.discard.push(side.hand.splice(roll(b,side.hand.length),1)[0]);
 const targetSize=side.hand.length+count;
 while(side.hand.length<targetSize){
  recycleFleetDiscard(b,side);
  if(!side.deck.length)break;
  side.hand.push(side.deck.shift());
 }
 return count;
}

// Check each matching trap privately. Skipping a trap leaves it armed and face down.
function findActiveTrap(b,owner,matches){
 if(enemyTrapSealed(b,owner))return null;
 return owner.defenses.find(entry=>{
  if(!entry.hidden||!matches(entry))return false;
  const rarity=entry.rarita||entry.rarity||
   exclusiveRarityAtLevel(card(entry.id),owner.ships[0].level);
  return !trapsSuppressed(b,owner,rarity);
 });
}

function remainderTrapCanTrigger(b,owner,d,actor){const side=b.sides[owner];return owner!==actor&&d.armedAtPly<b.ply&&!!findActiveTrap(b,side,x=>x===d);}
function commitRemainderTrap(b,plan,events){
 if(!plan?.source||!plan.owner)return false;const side=b.sides[plan.owner];
 if(!side?.defenses?.some(d=>d.source===plan.source))return false;
 discardDefense(side,plan.source);
 const ev=plan.event;
 // The activating trap is removed before resolving its opponent's reaction:
 // a finite chain (two Counter slots per side), never a reaction to placement.
 const anti=coveredActivationPlan(b,{actor:plan.owner,def:card(ev.cardId),legacyRole:'trap',isRealActivation:true},remainderTrapCanTrigger);
 if(anti&&commitRemainderTrap(b,anti,events)){
  events.push(emit(b,plan.owner,'counter-effect',ev.cardId+' · activation negated',{...ev,phase:'reveal',action:'trap-negated',cancelledAction:ev.action,amount:0,negated:true}));return false;
 }
 events.push(emit(b,ev.who,ev.kind,ev.cardId+' · '+ev.action,ev));return true;
}
function legacyTrapNegated(b,actor,trap,events){
 const owner=other(actor),anti=coveredActivationPlan(b,{actor:owner,def:card(trap.id),legacyRole:'trap',isRealActivation:true},remainderTrapCanTrigger);
 if(!anti)return false;
 discardDefense(b.sides[owner],trap.source);
 if(!commitRemainderTrap(b,anti,events))return false;
 events.push(emit(b,owner,'trap-reveal',trap.id+' · activation negated',{cardId:trap.id,negated:true}));return true;
}
function reviveRemainderSupport(b,owner,attacker,support,events,{settle=true}={}){
 if(b.sides[owner]?.ships?.[0]?.hp<=0)return false;
 const plan=coveredRevivalPlan(b,{owner,support,attacker},remainderTrapCanTrigger);
 if(!plan)return false;
 if(settle)events.push(...settleIndependentSupportDamage(b,attacker));
 if(!commitRemainderTrap(b,plan.consumed,events))return false;
 Object.assign(support,plan.patch);refreshEscortLinks(b.sides[owner],b.ply);return true;
}
function applyRemainderContact(b,ctx,events,defender,kind,unit,amount){
 const owner=ctx.who==='A'?'B':'A',machine=(b.sides[ctx.who].machines||[]).find(m=>m.id===ctx.activeWeaponMachineId);
 const p=elementalProtectionPlan(b,owner,ctx.attackElement||b.sides[ctx.who].ships[0].element,amount);
 for(const ev of p.events)events.push(emit(b,ev.who,ev.kind,ev.cardId+' · '+ev.action,{...ev,targetKind:kind,targetId:kind==='part'?defender.ships[0].id:unit.id,targetSlot:unit.slot,attackCardId:machine?.sourceCardId||ctx.counterAttackCardId||null}));
 const contact=coveredContactPlan(b,{actor:ctx.who,defender:owner,damage:p.damage,kind,unitId:kind==='part'?defender.ships[0].id:unit.id,sourceCardId:machine?.sourceCardId||ctx.counterAttackCardId||null,sourceCategory:ctx.counterContactWeaponId||ctx.activeWeaponMachineId?'weapon':'mother',bypass:!!ctx.counterBypassShot},remainderTrapCanTrigger);
 if(contact.consumed&&!commitRemainderTrap(b,contact.consumed,events))return p.damage;
 return contact.damage;
}
function cancelCorvoDisturbance(b,who,defender,events,sourceCardId=null){
 const trap=findActiveTrap(b,defender,d=>d.hidden&&d.trigger==='disturbance'&&
  d.armedAtPly<b.ply);
 if(!trap||legacyTrapNegated(b,who,trap,events||[]))return false;
 discardDefense(defender,trap.source);
 if(events)events.push(emit(b,other(who),'trap-reveal',
  'Eco di ritorno annulla il disturbo, senza rifletterlo',
  {cardId:trap.id,blockedCardId:sourceCardId}));
 return true;
}
function corvoSafetySwitch(b,who,events){
 const side=b.sides[who],module=installedModule(side,'utility');
 const generator=motherPart(side.ships[0],'generator');
 if(module?.cardId!=='nx-c03-09'||!unitAlive(module)||!unitAlive(generator)||
  !(generator.disabledUntilPly>b.ply))return false;
 const name=module.name;removeModule(side,'utility');
 generator.disabledUntilPly=0;
 events.push(emit(b,who,'card','Interruttore di sicurezza: '+name+
  ' sacrificato, Generatore riattivato senza riparazioni',{cardId:'nx-c03-09'}));
 return true;
}
function applyCorvoSilence(b,who,kind,unit,events,cardId,order={}){
 if(!['escort','machine'].includes(kind)||!canApplyCorvoStatus(unit,b.ply))return false;
 ({kind,unit}=arkRedirectControl(b,who,kind,unit,events,cardId));
 if(!canApplyCorvoStatus(unit,b.ply))return false;
 const defender=b.sides[other(who)];
 if(kind==='escort'){
  const channel=defender.defenses.find(d=>d.id==='nx-c03-03'&&!d.hidden&&
   (d.untilPly==null||d.untilPly>b.ply));
  if(channel&&operational(defender.ships[0],'command')){
   discardDefense(defender,channel.source);
   events.push(emit(b,other(who),'block',
    'Canale di riserva annulla un blocco temporaneo della passiva',
    {cardId:'nx-c03-03',blockedCardId:cardId,targetKind:'escort',targetId:unit.id}));
   return false;
  }
 }
 if(cancelCorvoDisturbance(b,who,defender,events,cardId))return false;
 unit.silencedUntilPly=b.ply+2;unit.lastSilencedPly=b.ply;
 events.push(emit(b,who,'card','Passiva silenziata: '+unit.name+
  ' (la protezione fisica resta attiva)',{cardId,targetKind:kind,targetId:unit.id}));
 const side=b.sides[who],state=ensureCorvoState(side);
 if(!side.counterCharacterSuppressed&&side.commander?.id==='ex-c03-01'&&side.commander.untilPly>b.ply&&
  operational(side.ships[0],characterSystem(side))&&state.commanderPeekPly!==b.ply){
  state.commanderPeekPly=b.ply;
  const top=side.deck[0];
  if(top&&order.corvoBottomTop===true)side.deck.push(side.deck.shift());
  events.push(emit(b,who,'private-scan','Comandante Risonante: prima carta '+
   (top?(card(top)?.nome||card(top)?.name||top):'assente')+
   (top&&order.corvoBottomTop?' spostata sotto il mazzo':' lasciata in cima'),{
   cardId:'ex-c03-01',privateTo:who,peekCardId:top||null}));
 }
 return true;
}
function applyCorvoUnitBlock(b,who,kind,unit,events,cardId){
 if(!canApplyCorvoStatus(unit,b.ply,'disabled'))return false;
 ({kind,unit}=arkRedirectControl(b,who,kind,unit,events,cardId));
 if(!canApplyCorvoStatus(unit,b.ply,'disabled'))return false;
 const defender=b.sides[other(who)];
 if(kind==='escort'){
  const channel=defender.defenses.find(d=>d.id==='nx-c03-03'&&!d.hidden&&
   (d.untilPly==null||d.untilPly>b.ply));
  if(channel&&operational(defender.ships[0],'command')){
   discardDefense(defender,channel.source);
   events.push(emit(b,other(who),'block',
    'Canale di riserva annulla un blocco temporaneo del supporto',
    {cardId:'nx-c03-03',blockedCardId:cardId}));
   return false;
  }
 }
 if(cancelCorvoDisturbance(b,who,defender,events,cardId))return false;
 unit.disabledUntilPly=b.ply+2;unit.lastDisabledPly=b.ply;
 refreshEscortLinks(defender,b.ply);
 events.push(emit(b,who,'card',(kind==='module'?'Modulo d’arma':kind==='machine'?'Macchina':'Supporto')+
  ' disattivato fino alla fine del prossimo turno avversario',
  {cardId,targetKind:kind,targetId:unit.id}));
 return true;
}
function onCorvoDamage(b,ctx,events,hit,sourceCardId){
 if(!hit||hit.damage<=0||!['escort','machine'].includes(hit.kind))return;
 const side=b.sides[ctx.who];
 if(side.ships[0].id!=='C03')return;
 const state=ensureCorvoState(side);
 if(sourceCardId==='nx-c03-02')
  applyCorvoSilence(b,ctx.who,hit.kind,hit.unit,events,sourceCardId,ctx.order);
 if(sourceCardId==='nx-c03-07'&&hit.kind==='machine')
  applyCorvoUnitBlock(b,ctx.who,'machine',hit.unit,events,sourceCardId);
 const antenna=installedModule(side,'weapon');
 if(antenna?.cardId==='nx-c03-01'&&corvoModuleActive(antenna,b.ply)&&
  operational(side.ships[0],'weapons')&&state.firstSilencePly!==b.ply){
  state.firstSilencePly=b.ply;
  applyCorvoSilence(b,ctx.who,hit.kind,hit.unit,events,'nx-c03-01',ctx.order);
 }
}

function addWeaken(b,enemy,amount,source,attackerWho=null,events=null){
 if(attackerWho&&cancelCorvoDisturbance(b,attackerWho,enemy,events,source))return false;
 enemy.buffs.push({kind:'jam',power:amount+(b.terrain?.id==='T03'&&!terrainImmunity(enemy,b.ply)&&!(attackerWho&&counterSuppresses(b,b.sides[attackerWho],'D19'))?1:0),source});
 return true;
}
function cancelTerrainWithTrap(b,who,terrainCard,ctx,events){
 const defenderWho=other(who),defender=b.sides[defenderWho];
 if(!operational(defender.ships[0],'generator'))return false;
 const trap=findActiveTrap(b,defender,d=>d.hidden&&d.trigger==='terrain'&&d.action==='cancel'&&
  (d.armedAtPly??-1)<b.ply);
 if(!trap||legacyTrapNegated(b,who,trap,events))return false;
 const name=card(trap.id)?.nome||card(trap.id)?.name||'Trappola';
 const terrainName=card(terrainCard)?.nome||card(terrainCard)?.name||'Terreno';
 discardDefense(defender,trap.source);
 events.push(emit(b,defenderWho,'trap-reveal',name+' si rivela e annulla '+terrainName+'.',
  {cardId:trap.id,blockedCardId:terrainCard}));
 events.push(emit(b,who,'terrain-cancelled',terrainName+' non si attiva. Il Terreno attuale resta invariato.',
  {cardId:terrainCard,terrainCardId:terrainCard}));
 ctx.terrainCancelled=true;
 return true;
}

// Annullamento automatico prima che il supporto venga sostituito dalla Fusione.
// Nessuna informazione sulla Trappola viene letta dal giocatore in validazione:
// il controllo avviene solo quando la carta è realmente giocata.
function cancelShipFusionWithTrap(b,who,fusionCardId,events,escortSlot=null){
 const defenderWho=other(who),defender=b.sides[defenderWho];
 if(!operational(defender.ships[0],'generator'))return false;
 const trap=findActiveTrap(b,defender,d=>d.hidden&&d.trigger==='shipFusion'&&
  d.action==='cancel'&&(d.armedAtPly??-1)<b.ply);
 if(!trap||legacyTrapNegated(b,who,trap,events))return false;
 const trapName=card(trap.id)?.nome||card(trap.id)?.name||'Trappola';
 const fusionName=card(fusionCardId)?.nome||card(fusionCardId)?.name||'Carta Fusione';
 discardDefense(defender,trap.source);
 events.push(emit(b,defenderWho,'trap-reveal',trapName+' si rivela e annulla '+fusionName+'.',
  {cardId:trap.id,blockedCardId:fusionCardId,escortSlot,sourceSlot:trap.slot??null}));
 events.push(emit(b,who,'fusion-cancelled',fusionName+
  ' annullata: la Carta Fusione va negli scarti, il supporto resta invariato.',
  {cardId:fusionCardId,blockedBy:trap.id}));
 return true;
}

// Ogni azione Voltillery è eseguita sulla battaglia reale. Gli effetti che richiedono
// una scelta accettano il valore selezionato nella plancia, senza alterare i testi.
function activateAuroraCard(b,who,def,ctx,events,order={},ownPartId=null,source=null){
 const side=b.sides[who],action=def.effectSpec.action;
 const note=(message,extra={})=>events.push(emit(b,who,'card',(def.name||def.nome)+' · '+message,{cardId:def.id,...extra}));
 if(isAuroraModule(def.id)){
  const first=side.lastModuleMountPly!==b.ply;
  const result=mountModule(side,def,ownPartId);
  if(!result.ok)throw Error(result.reason);
  side.lastModuleMountPly=b.ply;
  note((result.replaced?'Sostituito':'Montato')+' modulo '+result.entry.name+' (2/2)',
   {moduleId:result.entry.id,moduleSlot:result.entry.slot});
  if(first&&installedModule(side,'utility')?.cardId==='nx-n00-01'&&side.deck.length>1){
   if(order.deckTopFlip)[side.deck[0],side.deck[1]]=[side.deck[1],side.deck[0]];
   note('Ottica: osservate e ordinate due carte in cima al mazzo');
  }
  return;
 }
 if(action==='burst'||action==='dismantle'){
  ctx.auroraAttacks.push({id:def.id,action});
  note(action==='burst'?'Due colpi leggeri':'Tiro di smontaggio');
  return;
 }
 if(action==='sacrificial-veil'){
  const module=installedModule(side,order.sacrificeSlot)||liveModules(side)[0];
  const part=motherPart(side.ships[0],ownPartId);
  if(!module||!unitAlive(part))throw Error('Il Velo richiede un modulo e un vitale operativo');
  side.auroraVeil={id:def.id,source,moduleId:module.id,partId:part.id,untilPly:b.ply+2};
  note('Velo pronto su '+(VITAL_LABELS[part.id]||part.id)+' con '+module.name);
  return;
 }
 if(action==='adapt'){
  const possible=side.hand.filter(id=>card(id)?.shipId==='N00');
  const sacrificed=possible.includes(order.exchangeCardId)?order.exchangeCardId:possible[0];
  if(!sacrificed)throw Error('Adattamento: nessuna esclusiva in mano');
  side.hand.splice(side.hand.indexOf(sacrificed),1);
  side.deck.push(sacrificed);
  const top=side.deck.splice(0,3);
  const picked=top.includes(order.peekPickId)?order.peekPickId:top[0];
  if(picked){side.hand.push(picked);top.splice(top.indexOf(picked),1);}
  side.deck.push(...top);
  note('Una esclusiva scambiata: scelta una carta fra le prime tre');
  return;
 }
 if(action==='cartographer'){
  const top=side.deck.splice(0,4),options=top.filter(id=>isAuroraModule(id));
  const picked=options.includes(order.cartographerPickId)?order.cartographerPickId:options[0];
  if(picked){side.hand.push(picked);top.splice(top.indexOf(picked),1);}
  side.deck.push(...top);
  note(picked?'Un modulo scelto fra quattro carte':'Nessun modulo fra le quattro carte');
  return;
 }
 if(action==='reconfigure'){
  const options=reconfigurationOptions(side,card,side.ships[0].level);
  const choice=options.find(c=>c.slot===order.reconfigureSlot&&c.cardId===order.reconfigureCardId)||options[0];
  if(!choice)throw Error('Nessun modulo alternativo da montare');
  const index=side.deck.indexOf(choice.cardId);
  if(index<0)throw Error('Il modulo scelto non è nel mazzo');
  side.deck.splice(index,1);
  const old=installedModule(side,choice.slot),partId=old?.attachedPartId;
  const result=mountModule(side,card(choice.cardId),partId||ownPartId);
  if(!result.ok)throw Error(result.reason);
  side.deck=shuffled(side.deck,b);
  note('Riconfigurazione: '+old.name+' sostituito con '+result.entry.name);
  return;
 }
 throw Error('Effetto Voltillery mancante: '+action);
}


function cancelLinceBypass(b,who,events,sourceCardId){
 const defender=b.sides[other(who)];
 const defense=defender.defenses.find(d=>d.counterBypass&&!d.hidden&&(d.untilPly??0)>b.ply);
 if(!defense)return false;
 discardDefense(defender,defense.source);
 events.push(emit(b,other(who),'block','Passaggio scoperto: Aggiramento avversario annullato',
  {cardId:defense.id,blockedCardId:sourceCardId}));
 return true;
}
// La trappola redirige il medesimo pacchetto di danno; niente secondo impatto
// gratuito, niente deviazione di catene, nessun bersaglio inventato.
function redirectLinceHit(b,ctx,events,target,alreadyRedirected=false){
 if(alreadyRedirected||target?.kind!=='part')return target;
 const defender=b.sides[other(ctx.who)];
 const trap=findActiveTrap(b,defender,d=>d.hidden&&d.trigger==='mother-part-hit'&&
  d.armedAtPly<b.ply);
 if(!trap)return target;
 const part=activePart(defender,trap.redirectPartId);
 if(!part||part.id===target.unit.id||legacyTrapNegated(b,ctx.who,trap,events))return target;
 discardDefense(defender,trap.source);
 events.push(emit(b,other(ctx.who),'trap-reveal',
  'Falsa scia devia il colpo verso '+VITAL_LABELS[part.id],
  {cardId:trap.id,redirected:true,fromPartId:target.unit.id,toPartId:part.id}));
 return {kind:'part',unit:part,redirected:true};
}
function activateLinceCard(b,who,def,ctx,events,order={},ownPartId=null){
 const side=b.sides[who],enemy=b.sides[other(who)],action=def.effectSpec.action;
 const note=message=>events.push(emit(b,who,'card',(def.name||def.nome)+' · '+message,{cardId:def.id}));
 const state=ensureLinceState(side);
 if(isLinceModule(def.id)){
  const mounted=mountModule(side,def,ownPartId);
  if(!mounted.ok)throw Error(mounted.reason);
  note('Modulo '+(mounted.replaced?'sostituito':'montato')+' con '+mounted.entry.hp+'/'+mounted.entry.maxHp+' integrità');
  return;
 }
 if(LINCE_ATTACK_ACTIONS.includes(action)){
  ctx.linceAttacks.push({id:def.id,action});
  if(LINCE_BYPASS_ACTIONS.includes(action))ctx.bypassPlayed=true;
  if(action==='crimson-raid'){
   const module=installedModule(side,order.sacrificeSlot)||liveModules(side)[0];
   if(!module)throw Error('Incursione cremisi richiede un modulo operativo');
   removeModule(side,module.slot); // costo definitivo anche se la Difesa annulla il colpo
   note('Sacrificato '+module.name+' per un colpo con Aggiramento');
  }else note('Comando offensivo preparato: '+action);
  return;
 }
 if(action==='false-trail'){
  events.push(emit(b,who,'trap-set','Una trappola è stata preparata coperta.'));
  return;
 }
 if(action==='exposed-passage'){note('Il prossimo Aggiramento avversario sarà annullato');return;}
 if(action==='helios'){note('Un ricambio facoltativo dopo Aggiramento, per due tuoi turni');return;}
 if(action==='marked-route'){
  const partId=order.routePartId||order.partId||order.targetId;
  const part=activePart(enemy,partId);
  if(!part)throw Error('Rotta marcata richiede un vitale nemico esistente');
  state.route={partId:part.id,usePly:b.ply+2,cardId:def.id};
  note('Marcato '+VITAL_LABELS[part.id]+' per il prossimo tuo turno');
  return;
 }
 throw Error('Lince: effetto non gestito '+action);
}
function processHelios(b,who,ctx,events,order){
 const side=b.sides[who],state=ensureLinceState(side);
 if(side.counterCharacterSuppressed||side.commander?.id!=='ex-c01-01'||!ctx.bypassPlayed||!order.heliosTrade||
  state.heliosUsedPly===b.ply||!operational(side.ships[0],characterSystem(side))||
  !side.hand.length)return;
 const index=side.hand.indexOf(order.heliosDiscardId);
 const discarded=side.hand.splice(index>=0?index:0,1)[0];
 side.discard.push(discarded);
 recycleFleetDiscard(b,side);
 const drawn=side.deck.shift();
 if(drawn)side.hand.push(drawn);
 state.heliosUsedPly=b.ply;
 events.push(emit(b,who,'card','Pilota Helios: scartata 1 carta e pescata 1',
  {cardId:'ex-c01-01',discardedCardId:discarded,drawnCardId:drawn||null}));
}


// Regole Vespa: il catalogo non conferisce effetti senza esecuzione.
// Tutte le scelte sono fissate nel turno del proprietario, senza interrompere
// i trenta secondi del turno avversario.
function activatePrismaCard(b,who,def,ctx,events,order={},source=null){
 const side=b.sides[who],enemy=b.sides[other(who)],action=def.effectSpec.action;
 const state=ensurePrismaState(side);
 const note=(message,other={})=>events.push(emit(b,who,'card',(def.name||def.nome)+' · '+message,
  {cardId:def.id,...other}));
 if(isPrismaModule(def.id)){
  const result=mountModule(side,def);
  if(!result.ok)throw Error(result.reason);
  note('Modulo '+(result.replaced?'sostituito':'montato')+' · '+result.entry.hp+'/'+result.entry.maxHp,
   {moduleId:result.entry.id,moduleSlot:result.entry.slot});
  return;
 }
 if(PRISMA_ATTACK_ACTIONS.includes(action)){
  ctx.prismaAttacks.push({id:def.id,action});
  note('Comando pronto: '+action);
  return;
 }
 if(action==='machine-deflection'){
  const machines=(side.machines||[]).filter(m=>unitEnabled(m,b.ply));
  const selected=machines.find(m=>m.id===order.prismaRedirectMachineId)||machines[0];
  const defense=side.defenses.find(d=>d.source===source);
  if(!selected||!defense)throw Error('Prisma: scegli una macchina operativa da usare come esca');
  defense.redirectMachineId=selected.id;
  note('Il prossimo colpo su un’altra macchina sarà deviato su '+selected.name);
  return;
 }
 if(action==='false-reflection'){
  const defense=side.defenses.find(d=>d.source===source);
  if(!defense)throw Error('Trappola Riflesso falso non posata');
  const candidates=availableFleetTargets(side,b.ply,false);
  const selected=candidates.find(t=>t.kind===order.prismaTrapKind&&t.id===order.prismaTrapTargetId)||
   candidates[0];
  if(!selected)throw Error('Nessun bersaglio da proteggere con Riflesso falso');
  defense.protectedKind=selected.kind;defense.protectedId=selected.id;
  events.push(emit(b,who,'trap-set','Una trappola è stata preparata coperta.'));
  return;
 }
 if(action==='prisma-artisan'){
  state.artisanPreference=order.prismaArtisanTargetId?
   {kind:order.prismaArtisanTargetKind,id:order.prismaArtisanTargetId}:null;
  note('Una carica residua può essere spostata dopo un blocco, una volta per turno');
  return;
 }
 if(action==='lens-cut'){
  const choices=livePrismaUnits(enemy,b.ply,false);
  const target=choices.find(t=>t.kind===order.prismaEnemyKind&&t.unit.id===order.prismaEnemyId)||
   choices.find(({kind,unit})=>(enemy.protections||[]).some(p=>p.remaining>0&&p.untilPly>b.ply&&
    (kind==='escort'&&p.target==='escort'&&p.escortSlot===unit.slot||
     kind==='machine'&&p.target==='machine'&&p.machineSlot===unit.slot)&&
    enemy.defenses.some(d=>d.source===p.source&&!d.hidden)));
  if(!target)throw Error('Taglio della lente: nessuna unità protetta');
  const p=enemy.protections.find(p=>p.remaining>0&&p.untilPly>b.ply&&
   (target.kind==='escort'&&p.target==='escort'&&p.escortSlot===target.unit.slot||
    target.kind==='machine'&&p.target==='machine'&&p.machineSlot===target.unit.slot)&&
   enemy.defenses.some(d=>d.source===p.source&&!d.hidden));
  if(!p)throw Error('Taglio della lente: il bersaglio non ha protezioni scoperte');
  p.remaining--;
  note('Rimossa una carica di protezione da '+target.unit.name,{
   targetKind:target.kind,targetId:target.unit.id});
  if(p.remaining<=0)discardDefense(enemy,p.source);
  return;
 }
 if(action==='prisma-custody'){
  const support=(side.escorts||[]).find(e=>e.slot===0&&escortEnabled(side,e,b.ply));
  const p=side.protections.find(p=>p.target==='part'&&p.partId==='generator'&&
   p.remaining>0&&p.untilPly>b.ply&&
   side.defenses.some(d=>d.source===p.source&&!d.hidden));
  if(!support||!p||!operational(side.ships[0],'command'))
   throw Error('Custodia richiede Centralina, primo supporto e Difesa sul Generatore');
  p.target='escort';p.escortSlot=support.slot;p.partId=null;
  note('Trasferita sul primo supporto la protezione del Generatore, cariche '+p.remaining);
  return;
 }
 throw Error('Azione Vespa non gestita: '+action);
}


function activateCorvoCard(b,who,def,ctx,events,order={},source=null){
 const side=b.sides[who],enemy=b.sides[other(who)],action=def.effectSpec.action;
 const note=(message,extra={})=>events.push(emit(b,who,'card',
  (def.nome||def.name)+' · '+message,{cardId:def.id,...extra}));
 if(isCorvoModule(def.id)){
  const result=mountModule(side,def);
  if(!result.ok)throw Error(result.reason);
  note('Modulo '+(result.replaced?'sostituito':'montato')+' · '+result.entry.hp+'/'+result.entry.maxHp,
   {moduleId:result.entry.id,moduleSlot:result.entry.slot});
  corvoSafetySwitch(b,who,events);
  return;
 }
 if(CORVO_ATTACK_ACTIONS.includes(action)){
  ctx.corvoAttacks.push({id:def.id,action});
  note('Comando offensivo pronto');
  return;
 }
 if(action==='reserve-channel'){
  const defense=side.defenses.find(d=>d.source===source);
  if(!defense)throw Error('Canale di riserva non posato');
  defense.interceptTemporaryEscort=true;
  note('Pronto ad annullare un blocco temporaneo sul supporto');
  return;
 }
 if(action==='return-echo'){
  events.push(emit(b,who,'trap-set','Una trappola è stata preparata coperta.'));
  return;
 }
 if(action==='resonant-commander'){
  note('Osserva la cima del mazzo dopo il primo silenzio riuscito per turno');
  return;
 }
 if(action==='frequency-analysis'){
  const trap=enemy.defenses.find(d=>d.hidden); // Anche soppressa resta ispezionabile.
  const state=ensureCorvoState(side);
  state.scannedTrapId=trap?.id||null;state.scanPly=b.ply;
  events.push(emit(b,who,'private-scan','Analisi di frequenza: '+
   (trap?(card(trap.id)?.nome||card(trap.id)?.name||trap.id):'nessuna trappola avversaria'),
   {cardId:def.id,privateTo:who,peekCardId:trap?.id||null}));
  const selected=side.hand.includes(order.corvoExchangeCardId)?order.corvoExchangeCardId:side.hand[0];
  if(!selected)throw Error('Analisi richiede una carta non giocata da scartare');
  side.hand.splice(side.hand.indexOf(selected),1);side.discard.push(selected);
  recycleFleetDiscard(b,side);
  const drawn=side.deck.shift();
  if(drawn)side.hand.push(drawn);
  note('Ricambio effettuato: scarta una carta e pescane una');
  return;
 }
 if(action==='reverse-recall'){
  const first=side.escorts.find(e=>e.sourceIndices?.includes(0)&&!e.fused);
  if(!first||!escortEnabled(side,first,b.ply)||(first.grade||1)<2||
   unitSilenced(first,b.ply)||first.skill?.action!=='jam')
   throw Error('Il primo supporto non ha una passiva anticipabile');
  const amount=Math.max(1,first.grade||1);
  const applied=addWeaken(b,enemy,amount,first.id,who,events);
  ensureCorvoState(side).skippedPassives[first.id]=true;
  note(applied?'Anticipato il disturbo del primo supporto; salterà la prossima attivazione ordinaria':
   'La trappola nemica annulla il disturbo anticipato; prossima attivazione consumata');
  return;
 }
 if(action==='selective-blackout'){
  const module=installedModule(enemy,'weapon');
  if(!module||!corvoModuleActive(module,b.ply))
   throw Error('Blackout selettivo richiede un modulo d’arma raggiungibile');
  if(!applyCorvoUnitBlock(b,who,'module',module,events,def.id))
   note('Il blocco del modulo è stato annullato da una contromisura');
  return;
 }
 throw Error('Azione Corvo mancante: '+action);
}

// Il Falco conserva UNA carta-attacco in zona di preparazione: mai nel mazzo,
// scarti o mano fino al rilascio/cancellazione. I colpi si risolvono separatamente.
function falcoChooseUnit(enemy,kind,id,exclude=null){
 const units=falcoUnits(enemy).filter(t=>t.unit.id!==exclude);
 return units.find(t=>t.kind===kind&&t.unit.id===id)||units[0]||null;
}
function falcoGunnerSearch(b,who,events,order){
 const side=b.sides[who],state=ensureFalcoState(side);
 if(side.counterCharacterSuppressed||side.commander?.id!=='ex-r01-01'||side.commander.untilPly<=b.ply||
  !operational(side.ships[0],characterSystem(side))||state.gunnerUsedPly===b.ply)
  return;
 state.gunnerUsedPly=b.ply;
 const top=side.deck.splice(0,3),available=top.filter(id=>cardRole(id)==='defense'&&
  !isTrapCard(card(id))&&card(id)?.playable!==false);
 const selected=available.includes(order.falcoGunnerPickId)?order.falcoGunnerPickId:available[0]||null;
 if(selected){
  top.splice(top.indexOf(selected),1);
  side.hand.push(selected);
 }
 side.deck.push(...top);
 events.push(emit(b,who,'private-scan','Artigliere Binario: '+
  (selected?'presa '+(card(selected)?.nome||card(selected)?.name||selected):'nessuna Difesa scoperta trovata'),
  {cardId:'ex-r01-01',privateTo:who,pickedCardId:selected,seenCount:Math.min(3,top.length+(selected?1:0))}));
}
function activateFalcoCard(b,who,def,ctx,events,order={},source=null){
 const side=b.sides[who],enemy=b.sides[other(who)],state=ensureFalcoState(side);
 const action=def.effectSpec.action;
 const note=(message,rest={})=>events.push(emit(b,who,'card',
  (def.nome||def.name)+' · '+message,{cardId:def.id,...rest}));
 if(isFalcoModule(def.id)){
  const result=mountModule(side,def);
  if(!result.ok)throw Error(result.reason);
  note('Capacitore montato, integrità '+result.entry.hp+'/'+result.entry.maxHp,
   {moduleId:result.entry.id,moduleSlot:result.entry.slot});
  return;
 }
 if(FALCO_PREP_ACTIONS.includes(action)){
  if(state.pending)throw Error('È già presente un colpo preparato');
  const primary=falcoChooseUnit(enemy,order.falcoTargetKind||order.targetKind,
   order.falcoTargetId||order.targetId);
  if(!primary)throw Error('Nessuna unità su cui preparare un colpo');
  const attack={cardId:def.id,action,createdPly:b.ply,releasePly:b.ply+2,
   held:false,capacitorModuleId:null,calibrationBonus:0,calibrationTargetId:null,
   shots:action==='double-chamber'?
    [{kind:primary.kind,id:primary.unit.id,damage:1},
     {kind:primary.kind,id:primary.unit.id,damage:1}]:
    [{kind:primary.kind,id:primary.unit.id,damage:3}]};
  if(action==='falcon-triangulation'){
   const second=falcoChooseUnit(enemy,order.falcoSecondTargetKind,
    order.falcoSecondTargetId,primary.unit.id);
   if(!second)throw Error('Triangolazione: seconda unità non disponibile');
   attack.shots.push({kind:second.kind,id:second.unit.id,damage:1,
    requiresEscorts:true});
  }
  state.pending=attack;
  ctx.falcoPrepared=true;
  obsidianOnPreparation(b,who,attack.releasePly,events,def.id);
  events.push(emit(b,who,'falco-prepared',(def.nome||def.name)+
   ': carica visibile pronta per il prossimo turno',
   {cardId:def.id,targetKind:primary.kind,targetId:primary.unit.id,
    releasePly:attack.releasePly,targets:attack.shots.map(x=>({kind:x.kind,id:x.id}))}));
  falcoGunnerSearch(b,who,events,order);
  return;
 }
 if(action==='calibration-shot'){
  ctx.falcoCalibration={cardId:def.id};
  note('Colpo leggero di taratura pronto');
  return;
 }
 if(action==='armored-chamber'){
  const module=installedModule(side,'weapon');
  const defense=side.defenses.find(d=>d.source===source);
  if(!module||!defense||!state.pending)
   throw Error('Camera blindata richiede il Capacitore carico');
  defense.falcoProtectedModuleId=module.id;
  note('La prossima hit sul Capacitore sarà annullata');
  return;
 }
 if(action==='binary-gunner'){
  note('Alla preparazione: guarda tre carte e prendi al massimo una Difesa scoperta');
  return;
 }
 if(action==='ballistic-correction'){
  const pending=state.pending;
  if(!pending)throw Error('Nessun colpo preparato da correggere');
  const first=pending.shots[0];
  const next=falcoChooseUnit(enemy,order.falcoCorrectionKind,
   order.falcoCorrectionTargetId,first.id);
  if(!next||next.unit.id===first.id||
   pending.shots.some(s=>s.id===next.unit.id&&s.id!==first.id))
   throw Error('Correzione richiede un’altra unità viva distinta');
  for(const shot of pending.shots)if(shot.id===first.id){
   shot.id=next.unit.id;shot.kind=next.kind;
  }
  // La taratura è sul bersaglio precedente: correggere la rotta la perde.
  if(pending.calibrationTargetId===first.id){
   pending.calibrationTargetId=null;pending.calibrationBonus=0;
  }
  note('Bersaglio preparato cambiato in '+next.unit.name,
   {targetKind:next.kind,targetId:next.unit.id});
  return;
 }
 if(action==='guardian-falcon'){
  const defense=side.defenses.find(d=>d.source===source);
  if(!defense)throw Error('Difesa Falco guardiano non posata');
  defense.falcoGuardian=true;
  note('Il primo supporto copre il Generatore anche contro Aggiramento');
  return;
 }
 if(action==='emergency-loader'){
  const pending=state.pending;
  if(!pending)throw Error('Non esiste una carica da recuperare');
  side.deck.push(pending.cardId);
  state.pending=null;
  // La carta del vecchio attacco resta sotto al mazzo anche con pesca vuota.
  recycleFleetDiscard(b,side);
  const drawn=side.deck.shift();
  if(drawn)side.hand.push(drawn);
  events.push(emit(b,who,'falco-cancel','Caricatore: colpo annullato, carta sotto al mazzo e una pescata',
   {cardId:def.id,cancelledCardId:pending.cardId,drawnCardId:drawn||null}));
  return;
 }
 throw Error('Azione Falco non implementata: '+action);
}


// Manta R02: effetti dedicati, energia limitata a due e protezioni concrete.
function activateMantaCard(b,who,def,ctx,events,order={},source=null){
 const side=b.sides[who],state=ensureMantaState(side),action=def.effectSpec.action;
 const note=(message,extra={})=>events.push(emit(b,who,'card',
  (def.nome||def.name)+' · '+message,{cardId:def.id,...extra}));
 if(isMantaModule(def.id)){
  const result=mountModule(side,def);
  if(!result.ok)throw Error(result.reason);
  if(action==='ion-capacitor')state.energy=0;
  note('Modulo '+(result.replaced?'sostituito':'montato')+' con '+result.entry.hp+' integrità',
   {moduleId:result.entry.id,moduleSlot:result.entry.slot});
  return;
 }
 if(MANTA_ATTACK_ACTIONS.includes(action)){
  if(action==='total-discharge'&&!spendMantaEnergy(side,b.ply,2))
   throw Error('Scarica totale: servono due energie');
  if(action==='arc-discharge'&&order.mantaSilence){
   if(!spendMantaEnergy(side,b.ply,1))throw Error('Arco ionico senza energia');
   ctx.mantaSilence=true;
  }
  ctx.mantaAttacks.push({id:def.id,action});
  note(action==='arc-discharge'?'Arco ionico pronto'+(ctx.mantaSilence?' · Silenzio alimentato':''):
   'Scarica totale alimentata con due energie');
  return;
 }
 if(action==='absorption-screen'){
  const supports=mantaActiveSupports(side,b.ply);
  const target=supports.find(e=>e.id===order.mantaScreenEscortId)||supports[0];
  if(!target)throw Error('Schermo: supporto non operativo');
  side.protections.push({source,id:def.id,kind:'protect',remaining:1,
   target:'escort',escortSlot:target.slot,untilPly:b.ply+2,placedPly:b.ply});
  note('Il prossimo colpo su '+target.name+' sarà bloccato');
  return;
 }
 if(action==='ion-ground'){
  events.push(emit(b,who,'trap-set','Messa a terra preparata coperta'));
  return;
 }
 if(action==='manta-navigator'){
  state.navigatorUses=0;state.lastNavigatorPly=-999;
  note('Può spendere fino a due energie per riparare i supporti, una per turno');
  return;
 }
 if(action==='reverse-polarity'){
  const supports=mantaActiveSupports(side,b.ply);
  const visible=mantaVisibleProtections(side,b.ply);
  const sourceEscort=supports.find(e=>e.id===order.mantaFromEscortId);
  const chosen=visible.find(p=>p.target==='escort'&&p.escortSlot===sourceEscort?.slot)||
   visible.find(p=>p.target==='escort'&&supports.some(e=>e.slot===p.escortSlot));
  if(!chosen)throw Error('Polarità: nessuna protezione trasferibile');
  const destination=supports.find(e=>e.id===order.mantaToEscortId&&e.slot!==chosen.escortSlot)||
   supports.find(e=>e.slot!==chosen.escortSlot);
  if(!destination)throw Error('Polarità: manca il supporto ricevente');
  if(nebulaProtectionForbidden(destination,b.ply))
   throw Error('Nebbia polare: impossibile trasferire lo scudo al supporto');
  chosen.escortSlot=destination.slot;
  if(destination.hp<destination.maxHp){
   if((destination.disabledUntilPly||0)>b.ply)destination.disabledUntilPly=0;
   else if((destination.jammedUntilPly||0)>b.ply)destination.jammedUntilPly=0;
   else if((destination.silencedUntilPly||0)>b.ply)destination.silencedUntilPly=0;
  }
  refreshEscortLinks(side,b.ply);
  note('Protezione spostata su '+destination.name+' · cariche residue '+chosen.remaining);
  return;
 }
 if(action==='manta-field'){
  const first=mantaActiveSupports(side,b.ply).find(e=>
   e.sourceIndices?.includes(0)&&!e.fused&&(e.grade||1)>=2);
  const defense=side.defenses.find(d=>d.source===source);
  if(!first||!defense||!spendMantaEnergy(side,b.ply,1))
   throw Error('Campo Manta non attivabile');
  defense.mantaFieldEscortId=first.id;
  note('Il primo colpo non bloccato contro '+first.name+' sarà limitato a 1 danno');
  return;
 }
 if(action==='dielectric-reserve'){
  const options=mantaVisibleProtections(side,b.ply);
  const selected=options.find(p=>p.source===order.mantaRecycleSource)||options[0];
  if(!selected)throw Error('Riserva dielettrica senza protezione');
  const transfer=Math.min(2-mantaEnergy(side),selected.remaining);
  if(!transfer)throw Error('Riserva dielettrica piena');
  discardDefense(side,selected.source);
  const gained=gainMantaEnergy(side,b.ply,transfer);
  note('Convertite '+gained+' cariche della protezione in energia');
  return;
 }
 throw Error('Azione Manta non implementata: '+action);
}
function chargeMantaOnDamage(b,attackerWho,damage,events){
 const defender=b.sides[other(attackerWho)];
 if(damage<=0||defender.ships[0].id!=='R02'||!mantaCapacitorActive(defender,b.ply))return;
 const state=ensureMantaState(defender);
 if(state.lastEnemyDamagePly===b.ply)return;
 state.lastEnemyDamagePly=b.ply;
 const gained=gainMantaEnergy(defender,b.ply);
 if(gained)events.push(emit(b,other(attackerWho),'manta-energy',
  'Capacitore Manta: +1 energia per il primo danno nemico del turno',
  {cardId:'nx-r02-01',energy:state.energy}));
}
function mantaCapDamage(b,defender,kind,unit,amount,events){
 if(kind!=='escort'||defender.ships[0].id!=='R02')return amount;
 const field=defender.defenses.find(d=>d.mantaFieldEscortId===unit.id&&
  !d.hidden&&d.untilPly>b.ply);
 if(!field)return amount;
 discardDefense(defender,field.source);
 events.push(emit(b,other(b.turn),'block','Campo Manta limita il primo colpo a 1 danno',
  {cardId:field.id,targetKind:'escort',targetId:unit.id}));
 return Math.min(1,amount);
}
function mantaNavigatorTurn(b,ctx,events){
 const side=b.sides[ctx.who],state=ensureMantaState(side),commander=side.commander;
 if(side.counterCharacterSuppressed||side.ships[0].id!=='R02'||commander?.id!=='ex-r02-01'||
  commander.untilPly<=b.ply||!operational(side.ships[0],characterSystem(side))||
  state.navigatorUses>=2||state.lastNavigatorPly===b.ply||
  ctx.order?.mantaRepair===false||b.terrain?.id==='T08')return;
 const damaged=mantaActiveSupports(side,b.ply).filter(e=>e.hp<e.maxHp);
 const target=damaged.find(e=>e.id===ctx.order?.mantaRepairTargetId)||
  damaged.sort((a,z)=>a.hp/a.maxHp-z.hp/z.maxHp)[0];
 if(!target||!spendMantaEnergy(side,b.ply,1))return;
 target.hp=Math.min(target.maxHp,target.hp+1);
 state.navigatorUses++;state.lastNavigatorPly=b.ply;
 events.push(emit(b,ctx.who,'repair','Navigatrice Manta ripara '+target.name+' +1',
  {cardId:'ex-r02-01',targetKind:'escort',targetId:target.id,
   escortSlot:target.slot,energy:state.energy}));
}


// Le esclusive dello Squalo usano bersagli fissati, risorse consumate e stati reali.
function activateSharkCard(b,who,def,ctx,events,order={},source=null){
 const side=b.sides[who],enemy=b.sides[other(who)],action=def.effectSpec.action;
 const note=(message,extra={})=>events.push(emit(b,who,'card',
  (def.nome||def.name)+' · '+message,{cardId:def.id,...extra}));
 const pick=(rows,kind,id)=>rows.find(t=>t.kind===kind&&t.unit.id===id)||rows[0];
 if(isSharkModule(def.id)){
  const result=mountModule(side,def);
  if(!result.ok)throw Error(result.reason);
  if(action==='toothed-armor'){
   const target=pick(sharkUnits(enemy),order.sharkArmorKind,order.sharkArmorId);
   if(!target)throw Error('Corazza dentata: nessuna unità nemica da designare');
   result.entry.sharkTargetKind=target.kind;
   result.entry.sharkTargetId=target.unit.id;
   note('Controcolpo fissato su '+target.unit.name,{
    targetKind:target.kind,targetId:target.unit.id,moduleId:result.entry.id});
  }else note('Arpione predatorio montato');
  return;
 }
 if(SHARK_ATTACK_ACTIONS.includes(action)){
  if(action==='retaliation-torpedo'){
   const machine=sharkWoundedMachines(side,b.ply).find(m=>m.id===order.sharkTorpedoMachineId)||
    sharkWoundedMachines(side,b.ply)[0];
   if(!machine)throw Error('Siluro richiede una macchina ferita');
   machine.hp=0;machine.destroyed=true;
   if(!machine.cardDiscarded){
    if(machine.sourceCardId)side.discard.push(machine.sourceCardId);
    machine.cardDiscarded=true;
   }
   note('Sacrificata '+machine.name+' per lanciare un colpo pesante',{
    machineId:machine.id,sacrificed:true});
  }
  if(action==='void-bite'){
   ctx.sharkPierceLeft=sharkWoundedSupports(side,b.ply).length?1:0;
   note(ctx.sharkPierceLeft?'Morso con perforazione di una Difesa scoperta':'Morso ordinario');
  }
  if(action==='ruthless-response'){
   ctx.sharkBypass=true;ctx.bypass=true;
   note('Ritorsione attiva: un vitale avversario raggiungibile');
  }
  ctx.sharkAttacks.push({id:def.id,action});
  return;
 }
 if(action==='abyssal-decoy'){
  const units=sharkOperationalUnits(side,b.ply);
  const target=pick(units,order.sharkDecoyKind,order.sharkDecoyId);
  const defense=side.defenses.find(d=>d.source===source);
  if(!target||!defense)throw Error('Esca Deviaonda: bersaglio non valido');
  defense.sharkDecoyKind=target.kind;defense.sharkDecoyId=target.unit.id;
  note('Attira il prossimo attacco ordinario su '+target.unit.name,{
   targetKind:target.kind,targetId:target.unit.id});
  return;
 }
 if(action==='returning-teeth'){
  const units=sharkUnits(enemy);
  const first=pick(units,order.sharkTeethFirstKind,order.sharkTeethFirstId);
  const others=units.filter(t=>t.unit.id!==first?.unit?.id);
  const second=pick(others,order.sharkTeethSecondKind,order.sharkTeethSecondId);
  const defense=side.defenses.find(d=>d.source===source);
  if(!first||!second||!defense)throw Error('Denti di ritorno: servono due bersagli diversi');
  defense.sharkTeethTargets=[
   {kind:first.kind,id:first.unit.id},{kind:second.kind,id:second.unit.id}
  ];
  events.push(emit(b,who,'trap-set','Una Trappola è stata posata coperta'));
  return;
 }
 if(action==='abyssal-admiral'){
  const state=ensureSharkState(side);
  state.admiralDiscardId=order.sharkAdmiralDiscardId||null;
  state.admiralEnabled=order.sharkAdmiralEnabled!==false;
  state.admiralSeenPly=-999;
  note('Prima unità ferita nel turno nemico: scarta una vera carta per ripararla');
  return;
 }
 if(action==='predator-shield'){
  const escort=sharkWoundedSupports(side,b.ply).find(e=>e.id===order.sharkShieldEscortId)||
   sharkWoundedSupports(side,b.ply)[0];
  const defense=side.defenses.find(d=>d.source===source);
  if(!escort||!defense)throw Error('Scudo del predatore: supporto ferito assente');
  defense.sharkShieldEscortId=escort.id;
  note('Il primo colpo su '+escort.name+' sarà limitato a 1 danno');
  return;
 }
 if(action==='last-bite'){
  const supports=sharkActiveSupports(side,b.ply);
  const donor=supports.find(e=>e.id===order.sharkSacrificeEscortId)||
   supports.find(e=>e.hp<e.maxHp);
  const receiver=supports.find(e=>e.id===order.sharkRecipientEscortId&&e.id!==donor?.id)||
   supports.find(e=>e.id!==donor?.id&&e.hp<e.maxHp);
  if(!donor||!receiver||donor.hp>=donor.maxHp||receiver.hp>=receiver.maxHp)
   throw Error('Ultimo morso: servono due supporti feriti distinti');
  donor.hp=0;donor.destroyed=true;donor.linked=false;
  const healed=Math.min(2,receiver.maxHp-receiver.hp);
  receiver.hp+=healed;refreshEscortLinks(side,b.ply);
  recycleFleetDiscard(b,side);
  const drawn=side.deck.shift();
  if(drawn)side.hand.push(drawn);
  events.push(emit(b,who,'shark-sacrifice','Ultimo morso: '+donor.name+
   ' sacrificato, '+receiver.name+' riparato di '+healed+' punti'+
   (drawn?', pescata una carta':', nessuna carta da pescare'),{
    cardId:def.id,sacrificedId:donor.id,targetId:receiver.id,
    healed,drawnCardId:drawn||null}));
  return;
 }
 throw Error('Azione Squalo mancante: '+action);
}
// Le risposte non generano ulteriori risposte e non colpiscono parti vitali.
function sharkCounterShot(b,who,events,kind,id,sourceCard){
 const defender=b.sides[other(who)];
 const target=sharkUnits(defender).find(t=>t.kind===kind&&t.unit.id===id);
 if(!target)return 0;
 const ctx={who,pierceLeft:0,sharkPierceLeft:0,sharkBypass:false,
  sharkPrimary:null,sharkLureUsed:true,order:{},bypass:false};
 const redirected=redirectFleetHit(b,ctx,events,{kind,unit:target.unit});
 if(blockHit(b,defender,redirected.kind,redirected.unit,ctx,events))return 0;
 const amount=sharkCapDamage(b,defender,redirected.kind,redirected.unit,1,events);
 const adjusted=adjustedElementalHit(b,ctx,events,defender,redirected.kind,redirected.unit,amount);
 const actual=adjusted>0?damageFleetUnit(defender,redirected.kind,redirected.unit,adjusted,b.ply,null,{b,events,who:other(who)}):0;
 if(actual)events.push(emit(b,who,'shark-counter',
  'Ritorsione Squalo: '+redirected.unit.name+' −'+actual,{
   cardId:sourceCard,targetKind:redirected.kind,targetId:redirected.unit.id,
   damage:actual,destroyed:redirected.unit.destroyed,noRecursion:true}));
 return actual;
}
// Richiamato SOLO dopo un vero colpo da attacco. Mai da costi, riflessi o reazioni.
function onSharkAttackHit(b,ctx,events,hit){
 if(!hit||hit.damage<=0||!['escort','machine'].includes(hit.kind))return;
 const attacker=b.sides[ctx.who],defender=b.sides[other(ctx.who)];
 if(attacker.ships[0].id==='R04'&&sharkModuleActive(attacker,'weapon','nx-r04-07',b.ply)&&
  unitAlive(hit.unit)){
  hit.unit.sharkAnchorUntilPly=b.ply+2;
  events.push(emit(b,ctx.who,'shark-anchor',
   'Arpione predatorio: '+hit.unit.name+' non può essere ritirato',{
    cardId:'nx-r04-07',targetKind:hit.kind,targetId:hit.unit.id,
    untilPly:hit.unit.sharkAnchorUntilPly}));
 }
 if(defender.ships[0].id!=='R04')return;
 const state=ensureSharkState(defender),defenderWho=other(ctx.who);
 if(hit.unit.destroyed)state.lastEnemyLossPly=b.ply;
 const armor=installedModule(defender,'utility');
 if(sharkModuleActive(defender,'utility','nx-r04-01',b.ply)&&state.armorFiredPly!==b.ply){
  state.armorFiredPly=b.ply;
  if(sharkCounterShot(b,defenderWho,events,armor.sharkTargetKind,armor.sharkTargetId,armor.cardId)){
   events.push(emit(b,defenderWho,'card','Corazza dentata: controcolpo eseguito',
    {cardId:armor.cardId}));
  }else events.push(emit(b,defenderWho,'card',
   'Corazza dentata: bersaglio assente o colpo bloccato',{cardId:armor.cardId}));
 }
 const admiral=defender.commander;
 if(admiral?.id==='ex-r04-01'&&admiral.untilPly>b.ply&&
  operational(defender.ships[0],characterSystem(defender))&&
  state.admiralSeenPly!==b.ply){
  state.admiralSeenPly=b.ply;
  if(unitAlive(hit.unit)&&state.admiralEnabled!==false&&
   hit.unit.hp<hit.unit.maxHp&&defender.hand.length){
   const index=defender.hand.indexOf(state.admiralDiscardId);
   const discarded=defender.hand.splice(index>=0?index:0,1)[0];
   defender.discard.push(discarded);hit.unit.hp=Math.min(hit.unit.maxHp,hit.unit.hp+1);
   state.admiralUsedPly=b.ply;
   events.push(emit(b,defenderWho,'repair','Ammiraglio Abissale: '+hit.unit.name+
    ' +1, scartata '+(card(discarded)?.nome||card(discarded)?.name||discarded),{
     cardId:'ex-r04-01',discardedCardId:discarded,
     targetKind:hit.kind,targetId:hit.unit.id}));
  }
 }
 if(hit.kind==='machine'&&hit.unit.destroyed){
  const trap=findActiveTrap(b,defender,d=>d.id==='nx-r04-04'&&d.hidden&&
   d.trigger==='shark-machine-destroyed'&&d.armedAtPly<b.ply);
  if(trap&&!legacyTrapNegated(b,other(defenderWho),trap,events)){
   const targets=[...(trap.sharkTeethTargets||[])];
   discardDefense(defender,trap.source);
   events.push(emit(b,defenderWho,'trap-reveal',
    'Denti di ritorno: due arpioni verso le unità fissate alla posa',{
     cardId:trap.id,targetCount:targets.length}));
   for(const t of targets)sharkCounterShot(b,defenderWho,events,t.kind,t.id,trap.id);
  }
 }
}
// Scudo del predatore: un solo pacchetto di danno, non una salva intera.
function sharkCapDamage(b,defender,kind,unit,amount,events){
 if(kind!=='escort'||defender.ships[0].id!=='R04'||amount<=0)return amount;
 const defense=defender.defenses.find(d=>d.id==='nx-r04-08'&&!d.hidden&&
  d.sharkShieldEscortId===unit.id&&d.untilPly>b.ply);
 if(!defense)return amount;
 discardDefense(defender,defense.source);
 events.push(emit(b,other(b.turn),'block',
  'Scudo del predatore limita il colpo a un danno',{
   cardId:defense.id,targetKind:'escort',targetId:unit.id}));
 return Math.min(1,amount);
}


// Nefelarca: tutti i cambi di stato sono applicati al campo, senza carte gratuite.
function activateNebulaCard(b,who,def,ctx,events,order={},source=null){
 const side=b.sides[who],action=def.effectSpec.action;
 const note=(message,extra={})=>events.push(emit(b,who,'card',
  (def.nome||def.name)+' · '+message,{cardId:def.id,...extra}));
 if(isNebulaModule(def.id)){
  const mounted=mountModule(side,def);
  if(!mounted.ok)throw Error(mounted.reason);
  note('Modulo '+(mounted.replaced?'sostituito':'montato')+' · '+mounted.entry.name,
   {moduleId:mounted.entry.id,moduleSlot:mounted.entry.slot});
  return;
 }
 if(NEBULA_ATTACK_ACTIONS.includes(action)){
  if(action==='mist-needle'&&nebulaHiddenSupport(side,b.ply)&&
   b.terrain?.id!=='T06')
   ctx.nebulaPierceLeft=1;
  ctx.nebulaAttacks.push({id:def.id,action});
  note(action==='mist-needle'?'Ago pronto'+
   (ctx.nebulaPierceLeft?' · supera una protezione scoperta':''):
   'Nebbia polare pronta · blocca nuove protezioni solo dopo impatto');
  return;
 }
 if(action==='cryogenic-veil'){
  const choices=nebulaTargets(side);
  const chosen=choices.find(t=>t.kind===order.nebulaVeilTargetKind&&
   t.unit.id===order.nebulaVeilTargetId)||choices[0];
  const defense=side.defenses.find(d=>d.source===source);
  if(!chosen||!defense)throw Error('Velo criogenico: seleziona una tua unita viva');
  defense.nebulaVeilTargetKind=chosen.kind;defense.nebulaVeilTargetId=chosen.unit.id;
  note('Solo il primo colpo della stessa raffica potra ferire '+chosen.unit.name,
   {targetKind:chosen.kind,targetId:chosen.unit.id});
  return;
 }
 if(action==='false-target'){
  events.push(emit(b,who,'trap-set','Un Falso bersaglio e stato preparato coperto'));
  return;
 }
 if(action==='mist-archon'){
  note('Con un futuro Terreno giocato puo ricambiare una carta reale');
  return;
 }
 if(action==='dissipation'){
  let permanent=b.terrain;
  while(permanent&&['player','boss_override'].includes(permanent.source))
   permanent=permanent.underlying;
  if(!permanent?.id&&b.bossId){
   const locked=bossTerrain(b.planetId||b.bossId);
   if(locked.id)permanent=locked;
  }
  b.terrain=permanent?activeTerrain(permanent,b.ply):neutralTerrain();
  events.push(emit(b,who,'terrain-dissipate',
   b.terrain?.id?'Dissipazione: ritorna '+(TERRAIN_CATALOG[b.terrain.id]?.name||b.terrain.id):
   'Dissipazione: campo neutro ripristinato',{
    cardId:def.id,terrainId:b.terrain?.id||null}));
  return;
 }
 if(action==='wandering-mist'){
  const hidden=nebulaHiddenSupport(side,b.ply);
  const candidates=nebulaVisibleSupports(side,b.ply).filter(e=>e.id!==hidden?.id);
  const selected=candidates.find(e=>e.id===order.nebulaSwapTargetId)||candidates[0];
  if(!hidden||!selected)throw Error('Bruma itinerante richiede due supporti validi');
  hidden.nebulaHiddenUntilPly=0;
  selected.nebulaHiddenUntilPly=b.ply+3;
  refreshEscortLinks(side,b.ply);
  note(hidden.name+' riappare; '+selected.name+' si occulta fino al prossimo tuo turno',
   {revealedId:hidden.id,hiddenId:selected.id});
  return;
 }
 if(action==='cryogenic-night'){
  const defense=side.defenses.find(d=>d.source===source);
  if(!defense)throw Error('Notte criogenica non posata');
  defense.nebulaNight=true;
  note('Per il prossimo turno nemico: un solo bersaglio per attacco');
  return;
 }
 throw Error('Azione Nefelarca non eseguita: '+action);
}
function nebulaHideForTurn(b,ctx,events,order={}){
 if(!order.nebulaHide)return;
 const side=b.sides[ctx.who],reason=nebulaHideReason(side,b.ply,order.nebulaHideEscortId);
 if(reason)throw Error(reason);
 const visible=nebulaVisibleSupports(side,b.ply);
 const selected=visible.find(e=>e.id===order.nebulaHideEscortId)||visible[0];
 if(!selected)throw Error('Nessun supporto occultabile');
 selected.nebulaHiddenUntilPly=b.ply+3;
 ensureNebulaState(side).lastHidePly=b.ply;
 refreshEscortLinks(side,b.ply);
 events.push(emit(b,ctx.who,'nebula-hide',
  'Proiettore di bruma occulta '+selected.name+' (non agisce e non protegge)',{
   cardId:'nx-e01-01',targetKind:'escort',targetId:selected.id,
   untilPly:selected.nebulaHiddenUntilPly}));
}
function nebulaArchonTerrainTrade(b,ctx,events,order={}){
 const side=b.sides[ctx.who],state=ensureNebulaState(side);
 const active=!side.counterCharacterSuppressed&&side.commander?.id==='ex-e01-01'&&
  side.commander.untilPly>b.ply&&operational(side.ships[0],characterSystem(side));
 if(!order.nebulaTerrainTrade||!active||state.lastTerrainTradePly===b.ply||
  !ctx.cards.some(id=>cardRole(id)==='terrain'))return;
 const index=side.hand.indexOf(order.nebulaTradeCardId);
 const removed=side.hand.splice(index>=0?index:0,1)[0];
 if(!removed)return;
 side.deck.push(removed);
 const picked=side.deck.shift();
 if(picked)side.hand.push(picked);
 state.lastTerrainTradePly=b.ply;
 events.push(emit(b,ctx.who,'card',
  'Arconte della Bruma: '+(card(removed)?.nome||removed)+
  ' sotto al mazzo e pescata una carta',{
   cardId:'ex-e01-01',discardedCardId:null,putBottomCardId:removed,
   drawnCardId:picked||null,terrainTrade:true}));
}
// Una raffica corrisponde a una singola risoluzione di attacco, non a un intero turno.
function startNebulaVolley(ctx){
 ctx.stormEscortVictims=new Set();
 ctx.nebulaVolleySerial=(ctx.nebulaVolleySerial||0)+1;
 ctx.nebulaSeen=new Map();
 ctx.nebulaBlockedTargets=new Set();
}
function blockNebulaRepeat(b,ctx,events,target){
 const key=target.kind+':'+target.unit.id;
 if(ctx.nebulaBlockedTargets?.has(key))return true;
 const defender=b.sides[other(ctx.who)];
 const defense=defender.defenses.find(d=>d.id==='nx-e01-03'&&!d.hidden&&
  d.untilPly>b.ply&&d.nebulaVeilTargetKind===target.kind&&
  d.nebulaVeilTargetId===target.unit.id);
 if(!defense)return false;
 if(!ctx.nebulaSeen)ctx.nebulaSeen=new Map();
 if(!ctx.nebulaSeen.has(key)){
  ctx.nebulaSeen.set(key,true);
  return false; // Il primo colpo puo ferire; le difese normali restano valide.
 }
 discardDefense(defender,defense.source);
 ctx.nebulaBlockedTargets??=new Set();ctx.nebulaBlockedTargets.add(key);
 events.push(emit(b,other(ctx.who),'block',
  'Velo criogenico annulla i colpi successivi della stessa raffica',{
   cardId:defense.id,targetKind:target.kind,targetId:target.unit.id}));
 return true;
}


function nebulaRevealOnOwnTurn(b,ctx,events){
 const side=b.sides[ctx.who];
 if(side.ships[0].id!=='E01')return;
 for(const escort of side.escorts){
  // Il turno che segue l'occultamento puo giocare Bruma itinerante.
  // Dopo la scelta, l'occultamento precedente termina e tornano le passive.
  if(escort.nebulaHiddenUntilPly===b.ply+1){
   escort.nebulaHiddenUntilPly=0;
   events.push(emit(b,ctx.who,'nebula-reveal',escort.name+' esce dalla bruma',
    {targetKind:'escort',targetId:escort.id}));
  }
 }
 refreshEscortLinks(side,b.ply);
}


// Vortiluce E02: ogni carta produce un effetto reale; nessuna catena ricorsiva.
function activateStormCard(b,who,def,ctx,events,order={},source=null){
 const side=b.sides[who],action=def.effectSpec.action;
 const note=(message,extra={})=>events.push(emit(b,who,'card',
  (def.name||def.nome)+' · '+message,{cardId:def.id,...extra}));
 if(isStormModule(def.id)){
  const mounted=mountModule(side,def);
  if(!mounted.ok)throw Error(mounted.reason);
  if(action==='storm-capacitor'){
   const state=ensureStormState(side);
   state.charge=false;state.chargeStoredPly=-999;
  }
  note('Modulo montato: '+mounted.entry.name,{
   moduleId:mounted.entry.id,moduleSlot:mounted.entry.slot});
  return;
 }
 if(STORM_ATTACK_ACTIONS.includes(action)){
  ctx.stormAttacks.push({action,id:def.id});
  note('Comando di fuoco '+(ctx.stormAttacks.length));
  return;
 }
 if(action==='storm-front'){
  const escort=stormSupports(side,b.ply).find(e=>e.id===order.stormFrontEscortId)||
   stormSupports(side,b.ply)[0];
  const defense=side.defenses.find(d=>d.source===source);
  if(!escort||!defense)throw Error('Fronte di Vortiluce: supporto non operativo');
  defense.stormFrontEscortId=escort.id;
  note(escort.name+' intercetterà il prossimo colpo su una macchina alleata',{
   escortId:escort.id});
  return;
 }
 if(action==='storm-captain'){
  note('Ricambia una carta solo dopo aver ferito due unità distinte nello stesso turno');
  return;
 }
 if(action==='lightning-net'){
  events.push(emit(b,who,'trap-set','Rete parafulmine preparata coperta',
   {cardId:def.id}));
  return;
 }
 throw Error('Azione Vortiluce non riconosciuta: '+action);
}
function stormRedirectFront(b,ctx,events,target){
 if(!target||target.kind!=='machine')return target;
 const defender=b.sides[other(ctx.who)];
 if(defender.ships[0].id!=='E02')return target;
 const defense=defender.defenses.find(d=>d.id==='nx-e02-04'&&!d.hidden&&
  d.untilPly>b.ply&&d.stormFrontEscortId);
 if(!defense)return target;
 const guard=stormSupports(defender,b.ply).find(e=>e.id===defense.stormFrontEscortId);
 if(!guard||!stormUnits(defender,b.ply).some(t=>t.kind==='machine'&&
  t.unit.id===target.unit.id))return target;
 discardDefense(defender,defense.source);
 events.push(emit(b,other(ctx.who),'storm-front',
  'Fronte di Vortiluce: '+guard.name+' intercetta il colpo sulla macchina',{
   cardId:defense.id,fromTargetId:target.unit.id,targetId:guard.id,redirected:true}));
 return {kind:'escort',unit:guard,redirected:true,stormOriginKind:'machine'};
}
function stormNetStops(b,ctx,events,target){
 if(!target||target.kind!=='escort'||!ctx.stormEscortVictims?.size||ctx.stormEscortVictims.has(target.unit.id))
  return false;
 const defender=b.sides[other(ctx.who)];
 const defense=findActiveTrap(b,defender,d=>d.id==='nx-e02-08'&&d.hidden&&
  d.armedAtPly<b.ply&&d.trigger==='storm-second-support');
 if(!defense||defender.ships[0].id!=='E02'||legacyTrapNegated(b,ctx.who,defense,events))return false;
 discardDefense(defender,defense.source);
 events.push(emit(b,other(ctx.who),'trap-reveal',
  'Rete parafulmine annulla il secondo danno a un supporto',{
   cardId:defense.id,targetKind:'escort',targetId:target.unit.id}));
 return true;
}
function stormConsumeHeavy(b,ctx,events,target,amount){
 if(!target||!['escort','machine'].includes(target.kind))return amount;
 const side=b.sides[ctx.who];
 if(side.ships[0].id!=='E02'||!stormModuleActive(side,'nx-e02-09',b.ply))return amount;
 const state=ensureStormState(side);
 if(!state.charge||state.chargeStoredPly>=b.ply)return amount;
 state.charge=false;state.chargeStoredPly=-999;
 events.push(emit(b,ctx.who,'storm-heavy',
  'Condensatore Vortiluce scarica il prossimo colpo pesante',{
   cardId:'nx-e02-09',targetKind:target.kind,targetId:target.unit.id}));
 return 3; // Il colpo pesante sostituisce la potenza, non la somma.
}
function stormOnHit(b,ctx,events,hit){
 if(!hit?.damage||!['escort','machine'].includes(hit.kind))return;
 if(hit.kind==='escort')ctx.stormEscortVictims?.add(hit.unit.id);
 const side=b.sides[ctx.who];
 if(side.ships[0].id!=='E02')return;
 ctx.stormHitIds??=new Set();
 ctx.stormHitIds.add(hit.kind+':'+hit.unit.id);
 const state=ensureStormState(side);
 if(ctx.stormSuppressChain||!stormModuleActive(side,'nx-e02-01',b.ply)||
  state.chainFiredPly===b.ply)return;
 const plan=ctx.stormChainPlan;
 if(!plan||plan.id===hit.unit.id)return;
 state.chainFiredPly=b.ply; // L'uso si consuma anche se la destinazione sparisce.
 const enemy=b.sides[other(ctx.who)];
 const otherUnit=stormUnits(enemy,b.ply).find(t=>t.kind===plan.kind&&t.unit.id===plan.id);
 if(!otherUnit){
  events.push(emit(b,ctx.who,'storm-chain','Bobina: bersaglio fissato non disponibile',
   {cardId:'nx-e02-01'}));
  return;
 }
 ctx.stormSuppressChain=true;
 const secondary={kind:otherUnit.kind,unit:otherUnit.unit};
 const hit2=linceHit(b,ctx,events,secondary,1,'nx-e02-01',ctx.order||{},false,0);
 ctx.stormSuppressChain=false;
 events.push(emit(b,ctx.who,'storm-chain',
  'Bobina a catena: '+(hit2.damage?'colpo leggero riuscito':'colpo bloccato'),{
   cardId:'nx-e02-01',targetKind:otherUnit.kind,targetId:otherUnit.unit.id,
   damage:hit2.damage||0}));
}
function stormEndOwnTurn(b,ctx,events){
 const side=b.sides[ctx.who];
 if(side.ships[0].id!=='E02')return;
 const state=ensureStormState(side),ids=[...(ctx.stormHitIds||[])];
 // Il Condensatore riceve la carica solo dopo la risoluzione completa.
 if(ids.length>=3&&stormModuleActive(side,'nx-e02-09',b.ply)&&
  !state.charge&&state.lastChargePly!==b.ply){
  state.charge=true;state.chargeStoredPly=b.ply;state.lastChargePly=b.ply;
  events.push(emit(b,ctx.who,'storm-charge',
   'Condensatore: tre unità diverse danneggiate, una carica per il prossimo attacco',{
    cardId:'nx-e02-09',chargeStoredPly:b.ply,hitCount:ids.length}));
 }
 if(ids.length>=2&&ctx.order?.stormCaptainSwap&&
  !side.counterCharacterSuppressed&&side.commander?.id==='ex-e02-01'&&side.commander.untilPly>b.ply&&
  operational(side.ships[0],characterSystem(side))&&
  state.captainUsedPly!==b.ply&&side.hand.length){
  const preferred=side.hand.indexOf(ctx.order.stormCaptainTradeId);
  const index=preferred>=0?preferred:0;
  const discarded=side.hand.splice(index,1)[0];
  if(discarded){
   side.discard.push(discarded);
   recycleFleetDiscard(b,side);
   const drawn=side.deck.shift();
   if(drawn)side.hand.push(drawn);
   state.captainUsedPly=b.ply;
   events.push(emit(b,ctx.who,'storm-captain',
    'Capitano di Vortiluce: carta scartata e una pescata reale',{
     cardId:'ex-e02-01',discardedCardId:discarded,drawnCardId:drawn||null,
     damagedUnits:ids.length}));
  }
 }
 state.lastHits=ids;state.lastHitsPly=b.ply;
}


// Eclisse Reale: ordini autentici, scudi trasferiti e unica Fusione della Corona.
function activateRoyalCard(b,who,def,ctx,events,order={},source=null){
 const side=b.sides[who],action=def.effectSpec.action;
 const supports=royalSupports(side,b.ply);
 const note=(message,extra={})=>events.push(emit(b,who,'card',
  (def.nome||def.name)+' · '+message,{cardId:def.id,...extra}));
 if(isRoyalModule(def.id)){
  const result=mountModule(side,def);
  if(!result.ok)throw Error(result.reason);
  note('Modulo installato: '+result.entry.name,
   {moduleId:result.entry.id,moduleSlot:result.entry.slot});
  return;
 }
 if(ROYAL_ATTACK_ACTIONS.includes(action)){
  if(order.royalRelay){
   const relay=supports.find(e=>e.id===order.royalRelayEscortId)||supports[0];
   if(!relay||!royalCapableModule(side,'nx-l01-01',b.ply))
    throw Error('Relè della Corona richiede un supporto e alimentazione');
   ensureRoyalState(side).lastRelayPly=b.ply;
   ctx.royalRelay=true;ctx.royalRelayEscortId=relay.id;
   ctx.royalSupportCommand=true;
   note('Relè: '+relay.name+' esegue il comando al posto dell’Arsenale',{
    relayEscortId:relay.id,fromSupport:true});
  }
  if(action==='coordinated-judgment'){
   const p=royalVisibleProtections(side,b.ply).find(p=>p.source===order.royalSourceToken)||
    royalVisibleProtections(side,b.ply)[0];
   const performer=supports.find(e=>e.slot===p?.escortSlot);
   if(!p||!performer)throw Error('Giudizio richiede protezione reale su supporto operativo');
   discardDefense(side,p.source); // Costo prima dell'impatto, mai rimborsato.
   ctx.royalSupportCommand=true;ctx.royalJudgmentEscortId=performer.id;
   note('Sacrificata una Difesa scoperta di '+performer.name+' per il colpo pesante',
    {sacrificedDefenseId:p.id,performerId:performer.id});
  }
  ctx.royalAttacks.push({id:def.id,action});
  return;
 }
 if(action==='protective-crown'){
  const defender=supports.find(e=>e.id===order.royalGuardEscortId)||supports[0];
  const d=side.defenses.find(e=>e.source===source);
  if(!defender||!d)throw Error('Corona protettiva: supporto non operativo');
  d.royalGuardEscortId=defender.id;
  note('Il primo colpo sulla Centralina sarà intercettato da '+defender.name,
   {escortId:defender.id});
  return;
 }
 if(action==='interdiction-decree'){
  events.push(emit(b,who,'trap-set','Decreto di interdizione preparato coperto',
   {cardId:def.id}));
  return;
 }
 if(action==='eclipse-sovereign'){
  note('Con due supporti operativi, scegli una fra tre carte cambiandola con una carta in mano');
  return;
 }
 if(action==='cross-order'){
  const p=royalVisibleProtections(side,b.ply).find(p=>p.source===order.royalSourceToken)||
   royalVisibleProtections(side,b.ply)[0];
  const sourceEscort=supports.find(e=>e.slot===p?.escortSlot);
  const destination=supports.find(e=>e.id===order.royalDestinationEscortId&&e.id!==sourceEscort?.id)||
   supports.find(e=>e.id!==sourceEscort?.id);
  if(!p||!sourceEscort||!destination)throw Error('Ordine incrociato: protezione o supporti assenti');
  p.escortSlot=destination.slot;
  let switched=false;
  const a=sourceEscort.skill.targetPart,bid=destination.skill.targetPart;
  if(a&&bid&&royalPart(side,a)&&royalPart(side,bid)){
   sourceEscort.skill={...sourceEscort.skill,targetPart:bid};
   destination.skill={...destination.skill,targetPart:a};
   switched=true;
  }
  ctx.royalSupportCommand=true;
  note('Protezione su '+destination.name+
   (switched?' · bersagli compatibili delle abilità scambiati':' · abilità inalterate'),{
    sourceEscortId:sourceEscort.id,destinationEscortId:destination.id,
    sourceDefenseId:p.id,abilityTargetsSwapped:switched});
  return;
 }
 if(action==='royal-bastion'){
  const defender=supports.find(e=>e.id===order.royalBastionEscortId)||supports[0];
  const d=side.defenses.find(e=>e.source===source);
  if(!defender||!d||supports.length<2)
   throw Error('Bastione reale richiede due supporti e una Difesa scoperta');
  d.royalBastionEscortId=defender.id;
  note('Un colpo contro '+defender.name+' verrà diviso con l’altro supporto',
   {escortId:defender.id});
  return;
 }
 if(action==='crown-fusion'){
  const result=fuseFleetSupports(side,b.ply);
  if(!result.ok)throw Error(result.reason);
  result.fused.name='Corona Unita · Eclisse Reale';
  result.fused.royalCrown=true;
  result.fused.royalCrownUsedPly=-999;
  events.push(emit(b,who,'fusion','Fusione della Corona: due guardiani in Corona Unita',{
   cardId:def.id,fusedId:result.fused.id,stage:result.stage,
   escortCount:side.escorts.length,passives:result.fused.fusionSkills.length,
   royalCrown:true}));
  return;
 }
 throw Error('Azione regale non implementata: '+action);
}
// Il Relè e la Lancia non producono colpi aggiuntivi: agiscono sugli attacchi reali.
function royalOwnShotPierce(b,ctx,events,sourceCard){
 const side=b.sides[ctx.who];
 if(side.ships[0].id!=='L01'||!ctx.royalMotherShot||!ctx.royalSupportCommand||
  !royalCapableModule(side,'nx-l01-07',b.ply)||ctx.royalLanceUsed||
  ensureRoyalState(side).lastLancePly===b.ply||!royalPart(side,'weapons')||
  b.terrain?.id==='T06'||!ctx.royalFirstShot){ctx.royalLanceAvailable=false;return;}
 ctx.royalLanceAvailable=true;
}
function royalGuardCommand(b,ctx,events,target){
 if(target?.kind!=='part'||target.unit.id!=='command')return target;
 const defender=b.sides[other(ctx.who)];
 if(defender.ships[0].id!=='L01')return target;
 const d=defender.defenses.find(d=>d.id==='nx-l01-03'&&!d.hidden&&
  d.untilPly>b.ply&&d.royalGuardEscortId);
 const protector=d&&royalSupports(defender,b.ply).find(e=>e.id===d.royalGuardEscortId);
 if(protector){
  discardDefense(defender,d.source);
  events.push(emit(b,other(ctx.who),'royal-intercept',
   'Corona protettiva: '+protector.name+' intercetta la Centralina',{
    cardId:d.id,fromPartId:'command',targetKind:'escort',targetId:protector.id}));
  return {kind:'escort',unit:protector,redirected:true,royalSameDamage:true};
 }
 const state=ensureRoyalState(defender);
 const crowned=royalSupports(defender,b.ply).find(e=>e.royalCrown&&e.fused);
 if(!crowned||state.lastCrownGuardPly===b.ply)return target;
 state.lastCrownGuardPly=b.ply;
 events.push(emit(b,other(ctx.who),'royal-intercept',
  'Corona Unita devia su di sé il primo colpo alla Centralina',{
   cardId:'nx-l01-10',fromPartId:'command',targetKind:'escort',targetId:crowned.id,
   fusion:true}));
 return {kind:'escort',unit:crowned,redirected:true,royalSameDamage:true};
}
// Il Decreto agisce sul ritiro, mai sulla Fusione o su sacrifici volontari.
function royalCancelWithdrawal(b,actor,events,unit,targetKind){
 const defender=b.sides[other(actor)];
 const decree=findActiveTrap(b,defender,d=>d.id==='nx-l01-04'&&d.hidden&&
  d.trigger==='unit-withdrawal'&&d.armedAtPly<b.ply);
 if(!decree||legacyTrapNegated(b,actor,decree,events))return false;
 discardDefense(defender,decree.source);
 events.push(emit(b,other(actor),'trap-reveal',
  'Decreto di interdizione blocca il ritiro di '+unit.name,{
   cardId:decree.id,targetKind,targetId:unit.id,withdrawalCancelled:true}));
 return true;
}
// Il vantaggio/svantaggio agisce sui colpi reali prima di distribuire danni
// tra scudiera e madre. Non si applica ai costi, alle cure o ai Terreni.
function adjustedElementalHit(b,ctx,events,defender,kind,unit,amount){
 if(b.ruleset!==HP_SYNC_RULESET||amount<=0)return amount;
 const mother=b.sides[ctx.who]?.ships?.[0],enemy=defender?.ships?.[0];
 if(!mother||!enemy)return amount;
 const attackingElement=ctx.attackElement||
  (ctx.elementalShot&&ctx.order?.elementalElement)||mother.element;
 // La debolezza elementale del bersaglio resta quella del suo elemento.
 // Il Terreno difensivo agisce soltanto su unità con una vera affinità.
 const defendingElement=kind==='escort'?(unit?.element||enemy.element):enemy.element;
 const defenseAffinity=kind==='escort'?(unit?.element||enemy.element):
  kind==='part'?enemy.element:unit?.element||null;
 const terrain=b.terrain?.id&&TERRAIN_CATALOG[b.terrain.id];
 const attackBonus=terrain?.elementId===attackingElement&&!counterSuppresses(b,b.sides[ctx.who],'D19')?terrain.attackPercent||0:0;
 const defenseBonus=terrain?.elementId===defenseAffinity&&!counterSuppresses(b,defender,'D19')?terrain.defensePercent||0:0;
 const terrainKey=attackBonus||defenseBonus?
  b.terrain.id+':'+(b.terrain.startedPly??'start'):'none';
 const terrainAttackBase=attackBonus&&ctx.terrainNormalSalvo?
  Math.max(0,amount-(ctx.terrainOtherElementPower||0)):null;
 const characterNeutral=activeNumber(defender)===33&&characterRelation(attackingElement,defendingElement)>0;
 const strategyNeutral=kind==='part'&&ctx.royalMotherShot&&!ctx.independentWeaponShot&&
  (b.sides[ctx.who]?.strategyNeutralMatchupUntilPly>b.ply||
   defender.strategyNeutralMatchupUntilPly>b.ply);
 const neutralMatchup=characterNeutral||strategyNeutral;
 const result=applyElementalDamage(defender,attackingElement,defendingElement,amount,{
  terrainAttackPercent:attackBonus,terrainDefensePercent:defenseBonus,terrainKey,
  terrainAttackBase,neutralMatchup
 });
 if(result.relation||attackBonus||defenseBonus)events.push(emit(b,ctx.who,
  result.relation?'elemental-matchup':'terrain-elemental',
  elementalDamageDescription(result)+
   (attackBonus?' · Terreno attacco +'+attackBonus+'%':'')+
   (defenseBonus?' · Terreno difesa +'+defenseBonus+'%':'')+
   ' ('+result.original+' → '+result.damage+' HP)',{
   attackerElement:result.attackerElement,defenderElement:result.defenderElement,
   relation:result.relation,percent:result.percent,baseDamage:result.original,
   modifiedDamage:result.damage,targetKind:kind,targetId:unit?.id??null,
   inheritedFromMother:kind==='escort'?unit?.elementInheritedFrom||enemy.id:null,
   terrainId:attackBonus||defenseBonus?b.terrain.id:null,
   terrainAttackPercent:attackBonus,terrainDefensePercent:defenseBonus
  }));
 if(characterNeutral&&!strategyNeutral&&amount>0)characterEffectEvent(b,other(ctx.who),events,defender.commander.id,'elemental-vulnerability-prevented',{targetId:unit?.id||null,fromElement:attackingElement,toElement:defendingElement},{once:true});
 return characterDamage(b,ctx,defender,result.damage,events);
}
// L'impatto iniziale ha già superato le Difese; il Bastione non ricontrolla né devia.
function royalDistributeDamage(b,ctx,events,defender,kind,unit,amount){
 ctx.counterT17Contact=null;
 if(defender.hydraMiss===b.ply)return 0;
 if(interceptHologramHit(b,ctx,events,{kind,unit},amount,{protectingFleetUnits,motherPart,linceHit,startNebulaVolley,emit}))return 0;
 const balanced=Number.isFinite(defender?.ships?.[0]?.defensePercent)&&
  b.ruleset===HP_SYNC_RULESET;
 // La durata dello scontro non altera il danno: decide la strategia del mazzo.
 // Gli ultimi boss non accorciano la sfida solo grazie a danni sproporzionati.
 if(b.bossId!=null&&ctx.who==='B'&&balanced)
  amount=Math.max(1,Math.round(amount*bossAttackMultiplier(b.bossId)));
 amount=counterWallImpact(b,ctx,events,emit,discardDefense,defender,kind,unit,amount);
 amount=adjustedElementalHit(b,ctx,events,defender,kind,unit,amount);
 amount=counterPreventImpact(b,ctx,events,emit,defender,kind,unit,amount);
 amount=applyRemainderContact(b,ctx,events,defender,kind,unit,amount);
 if(amount<=0)return 0;
 // A reflected hit has one destination. Do not rerun the original defender's
 // Counter/affinity pipeline, and never damage the original Support twice.
 if(kind==='escort'&&!ctx.counterRicochet){
  const redirect=redirectSupportIntent(b,ctx.who,{kind,id:unit.id,damage:amount},(bb,actor)=>bb.sides[actor].escorts.filter(e=>unitAlive(e)&&!waterHidden(bb.sides[actor],e,b.ply)),remainderTrapCanTrigger);
  if(redirect&&commitRemainderTrap(b,redirect.consumed,events)){
   const sourceSide=b.sides[ctx.who],target=sourceSide.escorts.find(e=>e.id===redirect.redirectTargetId);
   if(target){const actual=damageFleetUnit(sourceSide,'escort',target,amount,b.ply,null,{b,events,who:ctx.who});
    events.push(emit(b,other(ctx.who),'counter-effect','Colpo deviato al Supporto avversario',{cardId:redirect.consumed.cardId,family:'T04',element:'neutral',phase:'apply',action:'ricochet-impact',targetWho:ctx.who,targetKind:'escort',targetId:target.id,targetSlot:target.slot,amount:actual}));}
   return 0;
  }
 }
 const hpTotal=()=>defender.ships[0].hp+(defender.escorts||[]).reduce((n,e)=>n+e.hp,0);
 const hpBefore=hpTotal();
 const peakContact=beginPeakContact(b,ctx.who,kind,unit,ctx),lossRecord={total:0};
 const motherDamageCaps=ctx.guardianComboMythic?{mythicGuardian:true}:null;
 let contactFlushed=false;
 const recordImmediateContact=()=>{if(lossRecord.total>0&&!contactFlushed)ctx.counterT17Contact={kind,id:unit.id,damage:Math.round(lossRecord.total*10)/10};};
 try{
 const applyCounterDamage=(kind,unit,amount,overflow)=>{
  const result=damageFleetUnit(defender,kind,unit,amount,b.ply,overflow,{b,events,who:other(ctx.who),peakContact,lossRecord,motherDamageCaps});
  counterAfterImpact(b,ctx,events,emit,advanceTimedComponents,defender,Math.max(result,hpBefore-hpTotal()));
  return result;
 };
 if(kind!=='escort'||amount<=0||defender.ships[0].id!=='L01')
  return applyCounterDamage(kind,unit,amount,ctx.trackWeaponOverflow?ctx:null);
 const d=defender.defenses.find(d=>d.id==='nx-l01-08'&&!d.hidden&&
  d.untilPly>b.ply&&d.royalBastionEscortId===unit.id);
 const supports=royalSupports(defender,b.ply);
 const second=d&&supports.find(e=>e.id!==unit.id);
 if(!second||!supports.some(e=>e.id===unit.id))
  return applyCounterDamage(kind,unit,amount,ctx.trackWeaponOverflow?ctx:null);
 discardDefense(defender,d.source);
 const firstAmount=Math.ceil(amount/2),secondAmount=Math.floor(amount/2);
 const first=damageFleetUnit(defender,kind,unit,firstAmount,b.ply,null,{b,events,who:other(ctx.who),peakContact,lossRecord,motherDamageCaps});
 const extra=secondAmount?damageFleetUnit(defender,'escort',second,secondAmount,b.ply,null,{b,events,who:other(ctx.who),peakContact,lossRecord,motherDamageCaps}):0;
 counterAfterImpact(b,ctx,events,emit,advanceTimedComponents,defender,Math.max(first+extra,hpBefore-hpTotal()));
 ctx.royalSplitExtra=(ctx.royalSplitExtra||0)+extra;
 events.push(emit(b,other(ctx.who),'royal-split',
  'Bastione reale: '+unit.name+' −'+first+', '+second.name+' −'+extra,{
   cardId:d.id,originalId:unit.id,secondId:second.id,
   originalDamage:first,secondDamage:extra,damage:first+extra}));
 // Royal's two physical slices are one incoming contact. Resolve the
 // response before any extra per-target callback can start another hit.
 finishPeakContact(b,peakContact,events);recordImmediateContact();
 flushImmediateContact(b,ctx,events);contactFlushed=true;
 if(extra){
  // Questo è danno del medesimo attacco, non un nuovo colpo o un contrattacco.
  onSharkAttackHit(b,ctx,events,{kind:'escort',unit:second,damage:extra});
  stormOnHit(b,ctx,events,{kind:'escort',unit:second,damage:extra});
  chargeMantaOnDamage(b,ctx.who,extra,events);
  triggerReactions(b,ctx.who,extra,events);
 }
 return first;
 }finally{finishPeakContact(b,peakContact,events);recordImmediateContact();}
}
function royalSovereignTurn(b,ctx,events){
 const side=b.sides[ctx.who],state=ensureRoyalState(side);
 if(!ctx.order?.royalSovereignTrade||side.ships[0].id!=='L01'||
  side.counterCharacterSuppressed||side.commander?.id!=='ex-l01-01'||side.commander.untilPly<=b.ply||
  !royalPart(side,'command')||royalSupports(side,b.ply).length<2||
  state.lastSovereignPly===b.ply||!side.hand.length)return;
 const index=side.hand.indexOf(ctx.order.royalDiscardId);
 const discarded=side.hand.splice(index>=0?index:0,1)[0];
 if(!discarded)return;
 side.discard.push(discarded);
 recycleFleetDiscard(b,side);
 const top=side.deck.splice(0,3);
 if(!top.length){
  side.deck.push(discarded);side.discard.pop();side.hand.push(discarded);
  return;
 }
 const chosenIndex=top.indexOf(ctx.order.royalPickId),pick=top.splice(chosenIndex>=0?chosenIndex:0,1)[0];
 side.hand.push(pick);side.deck.push(...top);
 state.lastSovereignPly=b.ply;
 events.push(emit(b,ctx.who,'royal-sovereign',
  'Sovrano dell’Eclisse: carta scartata; una scelta tra tre, altre sotto il mazzo',{
   cardId:'ex-l01-01',discardedCardId:discarded,drawnCardId:pick,
   viewedCount:top.length+1,bottomCount:top.length,netCards:0}));
}


// Titano Ossidiana: attacchi differiti, difese a consumo e fusione senza riserve.
function obsidianChosenTarget(enemy,kind,id){
 const units=obsidianEnemyUnits(enemy);
 return units.find(t=>t.kind===kind&&t.unit.id===id)||null;
}
function obsidianOnPreparation(b,who,releasePly,events,cardId){
 const defender=b.sides[other(who)],attacker=b.sides[who];
 const d=findActiveTrap(b,defender,d=>d.id==='nx-l03-07'&&d.hidden&&
  d.trigger==='obsidian-preparing'&&d.armedAtPly<b.ply);
 if(!d)return;
 const machine=attacker.machines?.find(m=>unitAlive(m)&&m.id===d.obsidianMachineId);
 if(!machine||legacyTrapNegated(b,who,d,events))return;
 machine.obsidianChainUntilPly=releasePly;
 discardDefense(defender,d.source);
 events.push(emit(b,other(who),'trap-reveal',
  'Catene di posizione: '+machine.name+' bloccata fino al rilascio della preparazione',{
   cardId:d.id,machineId:machine.id,releasePly,preparedCardId:cardId}));
}
function activateObsidianCard(b,who,def,ctx,events,order={},source=null){
 const side=b.sides[who],enemy=b.sides[other(who)],action=def.effectSpec.action;
 const state=ensureObsidianState(side);
 const note=(text,extra={})=>events.push(emit(b,who,'card',
  (def.nome||def.name)+' · '+text,{cardId:def.id,...extra}));
 if(isObsidianModule(def.id)){
  const result=mountModule(side,def);
  if(!result.ok)throw Error(result.reason);
  note('Montato '+result.entry.name,{
   moduleId:result.entry.id,moduleSlot:result.entry.slot});
  return;
 }
 if(OBSIDIAN_ATTACK_ACTIONS.includes(action)){
  if(action==='siege-fracture'){
   const target=obsidianChosenTarget(enemy,order.targetKind,order.targetId);
   if(!target){
    // Un altro effetto dello stesso turno puo aver distrutto il bersaglio.
    // La carta spesa si esaurisce senza inventare una nuova unita da colpire.
    note('Frattura non eseguita: il bersaglio non è più operativo');
    return;
   }
   const visible=enemy.protections.some(p=>p.remaining>0&&p.untilPly>b.ply&&
    enemy.defenses.some(d=>d.source===p.source&&!d.hidden&&d.untilPly>b.ply)&&
    (target.kind==='escort'&&p.target==='escort'&&p.escortSlot===target.unit.slot||
     target.kind==='machine'&&p.target==='machine'&&p.machineSlot===target.unit.slot||
     p.target==='all'));
   ctx.obsidianFractureDeclared=visible?
    {kind:target.kind,id:target.unit.id}:null;
   ctx.obsidianAttacks.push({id:def.id,action});
   note(visible?'Corazza esterna marcata, difese ancora valide':'Frattura ordinaria');
   return;
  }
  if(state.pending)throw Error('Hai già un colpo preparato');
  const target=obsidianChosenTarget(enemy,order.targetKind,order.targetId);
  if(!target||action==='black-howitzer'&&target.kind!=='machine')
   throw Error('Bersaglio di preparazione Ossidiana non disponibile');
  const fused=action==='titan-verdict'?obsidianFusedEscort(side,b.ply):null;
  if(action==='titan-verdict'&&!fused)
   throw Error('Sentenza richiede Bastione d’Assedio fuso e operativo');
  const q={cardId:def.id,action,kind:target.kind,id:target.unit.id,
   createdPly:b.ply,releasePly:b.ply+2,
   shots:action==='titan-verdict'?2:1,fusedId:fused?.id||null,
   serial:++state.serial};
  state.pending=q;
  ctx.obsidianPrepared=true;
  events.push(emit(b,who,'obsidian-prepare','Titano Ossidiana prepara '+
   (def.nome||def.name)+' verso '+target.unit.name,{
    cardId:def.id,targetKind:target.kind,targetId:target.unit.id,
    releasePly:q.releasePly,shotCount:q.shots}));
  obsidianOnPreparation(b,who,q.releasePly,events,def.id);
  return;
 }
 if(action==='obsidian-bulkhead'){
  const part=side.ships[0].parts.find(p=>p.id===(order.obsidianPartId||order.ownPartId)&&unitAlive(p))||
   side.ships[0].parts.find(unitAlive);
  const d=side.defenses.find(d=>d.source===source);
  if(!part||!d)throw Error('Paratia richiede un vitale valido');
  d.obsidianPartId=part.id;d.obsidianSeenPly=-999;d.obsidianBlockedPly=-999;
  note('Secondo colpo contro '+VITAL_LABELS[part.id]+' annullato nel prossimo turno nemico',{
   partId:part.id});
  return;
 }
 if(action==='obsidian-magister'){
  state.magisterSwap=order.obsidianMagisterSwap===true;
  note('Dopo una Difesa che blocca: osserva e'+
   (state.magisterSwap?' scambia':' conserva')+' le prime due carte, senza pescare');
  return;
 }
 if(action==='position-chains'){
  const machine=enemy.machines?.find(m=>m.id===order.obsidianChainMachineId&&unitAlive(m))||
   enemy.machines?.find(unitAlive);
  const d=side.defenses.find(d=>d.source===source);
  if(!machine||!d)throw Error('Catene richiede una macchina avversaria viva');
  d.obsidianMachineId=machine.id;
  events.push(emit(b,who,'trap-set','Catene di posizione posate su una macchina avversaria',
   {cardId:def.id,targetKind:'machine',targetId:machine.id,privateTo:who}));
  return;
 }
 if(action==='obsidian-fusion'){
  const result=fuseFleetSupports(side,b.ply);
  if(!result.ok)throw Error(result.reason);
  const fused=result.fused;
  fused.name='Bastione d’Assedio · Titano Ossidiana';
  fused.obsidianBastion=true;
  fused.obsidianGuardUntilPly=0;
  fused.obsidianGuardUsedPly=-999;
  events.push(emit(b,who,'fusion','Fusione Ossidiana: Bastione d’Assedio formato',{
   cardId:def.id,fusedId:fused.id,stage:result.stage,
   escortCount:side.escorts.length,reserveCount:side.reserveEscorts.length,
   passives:fused.fusionSkills.length}));
  return;
 }
 if(action==='sealed-hatches'){
  const d=side.defenses.find(d=>d.source===source);
  if(!d)throw Error('Portelli sigillati non schierati');
  d.obsidianSealed=true;
  note('Nel prossimo turno nemico i moduli non sono bersagliabili direttamente');
  return;
 }
 throw Error('Azione Titano Ossidiana non riconosciuta: '+action);
}
function obsidianUseBastionGuard(b,ctx,events,order={}){
 if(!order.obsidianGuard)return;
 const side=b.sides[ctx.who],fused=obsidianFusedEscort(side,b.ply);
 if(!fused)throw Error('Bastione fuso assente o disabilitato');
 const state=ensureObsidianState(side);
 if(state.lastBastionGuardPly===b.ply)throw Error('Bastione già pronto');
 state.lastBastionGuardPly=b.ply;
 fused.obsidianGuardUntilPly=b.ply+2;
 fused.obsidianGuardUsedPly=-999;
 ctx.obsidianGuardArmed=true;
 events.push(emit(b,ctx.who,'obsidian-guard',
  'Bastione d’Assedio rinuncia alle passive offensive; primo danno nemico limitato a 1',{
   cardId:'nx-l03-08',fusedId:fused.id,
   untilPly:fused.obsidianGuardUntilPly}));
}
function obsidianMagisterOnBlock(b,defender,events,defenseId){
 if(defender.counterCharacterSuppressed||defender.ships[0].id!=='L03'||defender.commander?.id!=='ex-l03-01'||
  defender.commander.untilPly<=b.ply||
  !operational(defender.ships[0],characterSystem(defender)))return;
 const state=ensureObsidianState(defender);
 if(state.magisterUsedPly===b.ply)return;
 state.magisterUsedPly=b.ply;
 const seen=defender.deck.slice(0,2),swapped=state.magisterSwap&&seen.length===2;
 if(swapped)[defender.deck[0],defender.deck[1]]=
  [defender.deck[1],defender.deck[0]];
 const who=b.sides.A===defender?'A':'B';
 events.push(emit(b,who,'obsidian-magister',
  'Magistro Ossidiana osserva '+seen.length+
  ' carte e '+(swapped?'ne inverte l’ordine':'conserva l’ordine'),{
   cardId:'ex-l03-01',triggerDefenseId:defenseId,seenCount:seen.length,
   flipped:swapped,privateTo:who,drawn:0}));
}
function obsidianBulkheadBlock(b,ctx,events,defender,kind,unit){
 if(kind!=='part'||defender.ships[0].id!=='L03')return false;
 const d=defender.defenses.find(d=>d.id==='nx-l03-04'&&!d.hidden&&
  d.untilPly>b.ply&&d.obsidianPartId===unit.id);
 if(!d)return false;
 if(!obsidianBulkheadTryHit(d,b.ply,unit.id))return false;
 discardDefense(defender,d.source);
 const who=other(ctx.who);
 events.push(emit(b,who,'block','Paratia d’ossidiana ferma il secondo colpo su '+
  (VITAL_LABELS[unit.id]||unit.id),{
   cardId:d.id,partId:unit.id,secondHitBlocked:true}));
 obsidianMagisterOnBlock(b,defender,events,d.id);
 return true;
}
function obsidianTransformDamage(b,ctx,events,target,amount){
 if(!target||amount<=0||!unitAlive(target.unit))return amount;
 const attacker=b.sides[ctx.who],defender=b.sides[other(ctx.who)];
 if(attacker.ships[0].id==='L03'&&target.kind==='machine'){
  const state=ensureObsidianState(attacker);
  const fracture=ctx.obsidianFractureDeclared;
  const hitFracture=!!fracture&&fracture.id===target.unit.id&&fracture.kind===target.kind;
  const ramp=obsidianModuleActive(attacker,'nx-l03-06',b.ply)&&state.rampUsedPly!==b.ply;
  if(hitFracture||ramp){
   const armor=Math.max(0,defender.ships[0].defensePower||0);
   if(ramp)state.rampUsedPly=b.ply;
   if(armor)events.push(emit(b,ctx.who,'obsidian-armor',
    'Titano ignora '+armor+' punti di riduzione della corazza di una macchina',{
     cardId:hitFracture?'nx-l03-03':'nx-l03-06',targetId:target.unit.id,
     armorIgnored:armor}));
   amount+=armor;
  }
 }
 if(defender.ships[0].id==='L03'&&target.kind==='escort'&&
  target.unit.fused&&target.unit.obsidianBastion&&
  obsidianReadyEscort(defender,target.unit,b.ply)&&
  (target.unit.obsidianGuardUntilPly||0)>b.ply&&
  target.unit.obsidianGuardUsedPly!==b.ply){
  target.unit.obsidianGuardUsedPly=b.ply;
  amount=Math.min(1,amount);
  events.push(emit(b,other(ctx.who),'obsidian-guard',
   'Bastione d’Assedio limita il primo danno nemico a 1',{
    cardId:'nx-l03-08',targetId:target.unit.id,limit:1}));
 }
 return amount;
}


// Arca Astrale (L04). Recuperi, riparazioni e fusioni agiscono su carte e HP reali.
function arkMarkRepair(b,side,kind,actual){
 if(actual<=0||side.ships[0].id!=='L04'||b.sides[b.turn]!==side)return;
 const state=ensureArkState(side);
 if(kind==='escort')state.repairedPly=b.ply;
 if(actual>=2)state.qualifiedRepairPly=b.ply;
}
function arkHealEscort(b,side,unit,amount){
 if(!unitAlive(unit)||!unit||amount<=0||b.terrain?.id==='T08')return 0;
 const healed=Math.min(unit.maxHp-unit.hp,amount);
 if(healed>0){unit.hp+=healed;arkMarkRepair(b,side,'escort',healed);}
 return Math.max(0,healed);
}
function arkArchiveAction(b,ctx,events){
 const order=ctx.order||{};
 if(!order.arkArchive||discardAbilityLocked(b,ctx.who))return;
 const side=b.sides[ctx.who],state=ensureArkState(side);
 if(!arkModuleActive(side,'nx-l04-01',b.ply)||
  state.archiveUsedPly===b.ply||!side.hand.length)return;
 const existing=arkModulesInDiscard(side);
 const recovered=existing.includes(order.arkRecoverModuleId)?
  order.arkRecoverModuleId:existing[0];
 if(!recovered)return;
 const index=side.hand.indexOf(order.arkArchiveDiscardId);
 const discarded=side.hand.splice(index>=0?index:0,1)[0];
 if(!discarded)return;
 const discardIndex=side.discard.indexOf(recovered);
 if(discardIndex<0){side.hand.push(discarded);return;}
 side.discard.push(discarded);
 side.discard.splice(discardIndex,1);
 side.hand.push(recovered);
 state.recoveredModules.push(recovered);
 state.archiveUsedPly=b.ply;
 events.push(emit(b,ctx.who,'ark-archive',
  'Archivio stellare: scartata una carta e recuperato '+(card(recovered)?.name||recovered)+
  ' con una integrità al rimontaggio',{
   cardId:'nx-l04-01',discardedCardId:discarded,recoveredCardId:recovered,
   integrityOnMount:1,freeMount:false}));
}
function arkCustodianTurn(b,ctx,events){
 const side=b.sides[ctx.who],state=ensureArkState(side),order=ctx.order||{};
 if(!order.arkCustodianSwap||side.ships[0].id!=='L04'||
  side.counterCharacterSuppressed||side.commander?.id!=='ex-l04-01'||
  side.commander.untilPly<=b.ply||
  !operational(side.ships[0],characterSystem(side))||
  state.custodianUsedPly===b.ply||
  state.qualifiedRepairPly!==b.ply||!side.hand.length)return;
 const index=side.hand.indexOf(order.arkCustodianBottomId);
 const recycled=side.hand.splice(index>=0?index:0,1)[0];
 if(!recycled)return;
 // La carta restituita va sotto il mazzo; la pescata proviene dalla vecchia cima.
 side.deck.push(recycled);
 const drawn=side.deck.shift();
 if(drawn)side.hand.push(drawn);
 state.custodianUsedPly=b.ply;
 events.push(emit(b,ctx.who,'ark-custodian',
  'Vegliatore delle Rotte Celesti: una carta sotto il mazzo, una pescata solo dopo vera riparazione ≥2',{
   cardId:'ex-l04-01',putBottomCardId:recycled,
   drawnCardId:drawn||null,qualifiedRepairPly:b.ply,netCards:drawn?0:-1}));
}
function arkRedirectControl(b,who,kind,unit,events,cardId){
 if(kind!=='escort')return {kind,unit};
 const defender=b.sides[other(who)];
 if(defender.ships[0].id!=='L04'||!unit.fused)return {kind,unit};
 const d=defender.defenses.find(d=>d.id==='nx-l04-09'&&!d.hidden&&
  d.untilPly>b.ply&&d.arkFusedId===unit.id&&d.arkOtherId);
 if(!d)return {kind,unit};
 const fused=arkFusedEscorts(defender,b.ply).find(e=>e.id===d.arkFusedId);
 const otherUnit=arkUnfusedEscorts(defender,b.ply).find(e=>e.id===d.arkOtherId);
 if(!fused||!otherUnit||!canApplyCorvoStatus(otherUnit,b.ply))return {kind,unit};
 discardDefense(defender,d.source);
 events.push(emit(b,other(who),'ark-resonance',
  'Risonanza della flotta trasferisce il blocco a '+otherUnit.name,{
   cardId:d.id,fromTargetId:fused.id,targetId:otherUnit.id,
   targetKind:'escort',blockedCardId:cardId}));
 return {kind:'escort',unit:otherUnit};
}
function activateArkCard(b,who,def,ctx,events,order={},source=null){
 const side=b.sides[who],enemy=b.sides[other(who)],action=def.effectSpec.action;
 const state=ensureArkState(side);
 const note=(message,extra={})=>events.push(emit(b,who,'card',
  (def.nome||def.name)+' · '+message,{cardId:def.id,...extra}));
 if(isArkModule(def.id)){
  const mounted=mountModule(side,def);
  if(!mounted.ok)throw Error(mounted.reason);
  note('Modulo montato con '+mounted.entry.hp+'/'+mounted.entry.maxHp+' integrità',{
   moduleId:mounted.entry.id,moduleSlot:mounted.entry.slot});
  return;
 }
 if(ARK_ATTACK_ACTIONS.includes(action)){
  ctx.arkAttacks.push({action,id:def.id,
   repairEscortId:order.arkRayEscortId||null});
  note(action==='conserving-ray'?'Raggio leggero pronto; riparazione solo dopo un danno reale':
   'Convergenza pronta: due colpi pesanti su due bersagli diversi');
  return;
 }
 if(action==='reserve-custody'){
  const candidates=arkUnfusedEscorts(side,b.ply);
  const escort=candidates.find(e=>e.id===order.arkCustodyEscortId)||candidates[0];
  const d=side.defenses.find(d=>d.source===source);
  if(!escort||!d)throw Error('Custodia richiede supporto non fuso e Difesa reale');
  d.arkCustodyEscortId=escort.id;
  side.protections.push({id:def.id,source,kind:'protect',
   remaining:1,target:'escort',escortSlot:escort.slot,
   untilPly:d.untilPly,placedPly:b.ply});
  note('Primo colpo su '+escort.name+' annullato, la Custodia cessa con la fusione',{
   targetKind:'escort',targetId:escort.id});
  return;
 }
 if(action==='astral-keeper'){
  note('Una vera riparazione da almeno due punti abilita uno scambio facoltativo');
  return;
 }
 if(action==='ark-fusion'){
  const result=fuseFleetSupports(side,b.ply);
  if(!result.ok)throw Error(result.reason);
  events.push(emit(b,who,'fusion',
   'Fusione dell’Arca '+result.stage+
   (result.deployed?': la terza scudiera entra dalla riserva':
    ': nessuna riserva aggiuntiva schierata'),{
    cardId:def.id,stage:result.stage,fusedId:result.fused.id,
    deployedId:result.deployed?.id||null,
    reserveCount:side.reserveEscorts.length,activeEscorts:side.escorts.length,
    fusionsUsed:side.fusionsUsed,passives:result.fused.fusionSkills.length}));
  return;
 }
 if(action==='repair-chorus'){
  const wounded=arkDamagedEscorts(side,b.ply);
  const first=wounded.find(e=>e.id===order.arkChorusFirstId)||wounded[0];
  if(!first)throw Error('Coro: nessun supporto ferito');
  const split=order.arkChorusMode==='split';
  const otherChoice=wounded.find(e=>e.id===order.arkChorusSecondId&&e.id!==first.id)||
   wounded.find(e=>e.id!==first.id);
  const firstHealed=arkHealEscort(b,side,first,split?1:2);
  const secondHealed=split&&otherChoice?arkHealEscort(b,side,otherChoice,1):0;
  const total=firstHealed+secondHealed;
  events.push(emit(b,who,'ark-repair',
   'Coro di riparazione recupera '+total+' HP reali'+
   (secondHealed?' fra due supporti':' su un supporto'),{
    cardId:def.id,firstId:first.id,firstHealed,
    secondId:secondHealed?otherChoice.id:null,secondHealed,healed:total}));
  return;
 }
 if(action==='protected-entry'){
  const d=side.defenses.find(d=>d.source===source);
  if(!d)throw Error('Ingresso protetto non posato');
  if(side.independentSupportRoster){
   events.push(emit(b,who,'trap-set','Ingresso protetto pronto per una fusione nello slot',{
    cardId:def.id,preparedFor:'support-fusion'}));
   return;
  }
  const arrived=side.escorts.find(e=>!e.fused&&e.sourceIndices?.includes(2)&&
   e.deployedAtPly===b.ply);
  if(arrived){d.arkReserveId=arrived.id;d.untilPly=b.ply+2;}
  events.push(emit(b,who,'trap-set','Ingresso protetto preparato per la terza scudiera',{
   cardId:def.id,preparedFor:'reserve-3'}));
  return;
 }
 if(action==='fleet-resonance'){
  const fused=arkFusedEscorts(side,b.ply).find(e=>e.id===order.arkFusedId)||
   arkFusedEscorts(side,b.ply)[0];
  const unmerged=arkUnfusedEscorts(side,b.ply).find(e=>e.id===order.arkResonanceEscortId)||
   arkUnfusedEscorts(side,b.ply)[0];
  const d=side.defenses.find(d=>d.source===source);
  if(!fused||!unmerged||!d)throw Error('Risonanza richiede fusione e supporto distinti');
  d.arkFusedId=fused.id;d.arkOtherId=unmerged.id;
  note('Il prossimo blocco temporaneo su '+fused.name+' passa a '+unmerged.name,{
   fusedId:fused.id,otherId:unmerged.id});
  return;
 }
 throw Error('Azione Arca mancante: '+action);
}

function processCounterRobotSwap(b,actor,events){
 const owner=other(actor),a=b.sides[actor],z=b.sides[owner];
 if(b.counterSwapRecord||a.strategySwappedWeapons||z.strategySwappedWeapons)return;
 const legal=m=>unitEnabled(m,b.ply)&&!unitSilenced(m,b.ply)&&!m.counterCreated&&!m.strategyVirtual&&!m.strategyOriginalOwner&&Number.isFinite(m.untilPly);
 const ready=m=>legal(m)&&!weaponSlotLocked(a,m.slot,b.ply)&&(m.deployedPly===b.ply||robotRepeatReady(m,b.ply,false));
 for(const enemy of a.machines.filter(ready).sort((x,y)=>x.slot-y.slot)){
  const plan=swapRobotIntent(b,actor,enemy,z.machines.filter(legal),robotCounterPower,remainderTrapCanTrigger);
  if(!plan)continue;const mine=z.machines.find(m=>m.id===plan.swap[1].unitId);
  if(!mine||!commitRemainderTrap(b,plan.consumed,events))return;
  const snapshot=(m,who)=>({id:m.id,cardId:m.sourceCardId,owner:who,other:other(who),slot:m.slot,
   deployedPly:m.deployedPly,untilPly:m.untilPly,robotBaseDurationTurns:m.robotBaseDurationTurns,robotExtraTurns:m.robotExtraTurns});
  const first=snapshot(enemy,actor),second=snapshot(mine,owner);
  b.counterSwapRecord={returnAtPly:plan.restoreAtPly,cards:[first,second]};
  a.machines=a.machines.filter(m=>m!==enemy);z.machines=z.machines.filter(m=>m!==mine);
  // Each borrowed machine has exactly one real firing on the borrower's own
  // turn; the original absolute expiry is restored, not permanently extended.
  mine.slot=first.slot;mine.deployedPly=b.ply;mine.untilPly=Math.max(mine.untilPly,b.ply+2);mine.counterSwapOwner=owner;
  enemy.slot=second.slot;enemy.deployedPly=b.ply+1;enemy.untilPly=Math.max(enemy.untilPly,b.ply+3);enemy.counterSwapOwner=actor;
  a.machines.push(mine);z.machines.push(enemy);return;
 }
}
function settleCounterRobotSwap(b,ply,events){
 const record=b.counterSwapRecord;if(!record)return;
 const returning=ply>=record.returnAtPly;
 const entries=record.cards.map(item=>{const carrier=Object.values(b.sides).find(side=>side.machines.some(m=>m.id===item.id&&unitAlive(m)));return {item,carrier,live:carrier?.machines.find(m=>m.id===item.id)};});
 if(returning)for(const {carrier,live} of entries)if(live)carrier.machines=carrier.machines.filter(m=>m.id!==live.id);
 for(const {item,carrier,live} of entries){
  if(item.discarded)continue;
  const original=b.sides[item.owner],borrower=b.sides[item.other];
  if(!live){
   // A spent/destroyed exchanged card returns to its original owner's
   // discard immediately; never let it enter the borrower's refill.
   const ix=borrower.discard.lastIndexOf(item.cardId);if(ix>=0){borrower.discard.splice(ix,1);original.discard.push(item.cardId);item.discarded=true;}
   continue;
  }
  if(!returning)continue;
  if(live.cardDiscarded||item.untilPly<=ply){if(live.cardDiscarded){const i=carrier.discard.lastIndexOf(item.cardId);if(i>=0)carrier.discard.splice(i,1);}original.discard.push(item.cardId);item.discarded=true;continue;}
  const occupied=original.machines.find(m=>m.slot===item.slot);
  if(occupied){original.machines=original.machines.filter(m=>m!==occupied);if(!occupied.cardDiscarded)original.discard.push(occupied.sourceCardId);}
  live.slot=item.slot;live.deployedPly=item.deployedPly;live.untilPly=item.untilPly;
  if(item.robotBaseDurationTurns==null)delete live.robotBaseDurationTurns;else live.robotBaseDurationTurns=item.robotBaseDurationTurns;
  if(item.robotExtraTurns==null)delete live.robotExtraTurns;else live.robotExtraTurns=item.robotExtraTurns;
  delete live.counterSwapOwner;original.machines.push(live);
 }
 if(returning){
  events.push(emit(b,record.cards[1].owner,'counter-effect','Robot Attack restituiti ai proprietari',{cardId:'counter-t01-l',family:'T01',element:'neutral',phase:'release',action:'reverse-exchange-return',targetWho:record.cards[1].owner}));
  delete b.counterSwapRecord;
 }
}
function robotCounterPower(value){
 const d=typeof value==='string'?card(value):value?.def||card(value?.sourceCardId||value?.cardId||value?.id);
 const s=d?.effectSpec||{},p=s.weaponProfile||value?.weaponProfile||{};
 return Math.max(0,Number(s.baseDamage??p.baseDamage??s.soloDamage??s.power??value?.baseDamage??value?.power??0)||0);
}
function remainderDiscardReaction(b,actor,kind,actualCount,events){
 const owner=other(actor),defender=b.sides[owner],attacker=b.sides[actor];
 if(actualCount<=0||kind==='retrieve'&&discardAbilityLocked(b,owner))return;
 const zone=kind==='retrieve'?defender.discard:attacker.hand;
 const chosen=kind==='retrieve'?[...zone].reverse().find(id=>card(id)?.playable!==false):zone[0];
 const plan=retaliatoryDiscardIntent(b,actor,{kind,actualCount,chosenCard:chosen,ownZone:zone},remainderTrapCanTrigger);
 if(!plan||!commitRemainderTrap(b,plan.consumed,events))return;
 const i=zone.lastIndexOf(chosen);if(i>=0){zone.splice(i,1);(kind==='retrieve'?defender.hand:attacker.discard).push(chosen);}
}
function remainderStrategyResolved(b,who,def,result,events){
 if(!result||result.kind!=='strategy')return;
 const n=def.effectSpec?.number,side=b.sides[who],owner=other(who),foe=b.sides[owner];
 const recovered=Array.isArray(result.recovered)?result.recovered.length:[4,26,27].includes(n)&&result.selectedId?1:0;
 if(recovered)remainderDiscardReaction(b,who,'retrieve',recovered,events);
 const forced=[34,35,36,37].includes(n)&&def.effectSpec?.tier===4?result.count||0:n===38?result.count||0:0;
 if(forced)remainderDiscardReaction(b,who,'forced-discard',forced,events);
 if(n===8||n===31){
  const boost=n===8?side.strategySupportBoost:side.strategyWeaponBoost;
  const plan=boostTheftIntent(b,who,{kind:'strategy-robot-boost',amount:boost?.amount},foe.machines,robotCounterPower,remainderTrapCanTrigger);
  if(plan&&commitRemainderTrap(b,plan.consumed,events)){
   if(n===8)delete side.strategySupportBoost;else delete side.strategyWeaponBoost;
   const target=foe.machines.find(m=>m.id===plan.applyTo);if(target)target.counterRemainderBoost=(target.counterRemainderBoost||0)+plan.bonusAmount;
  }
 }
}
function applyEffect(b,who,def,spec,ctx,events,{source,ownPartId,order}={}){
 const side=b.sides[who],enemy=b.sides[other(who)];
 const s=spec,token=source||def.id+'@'+b.ply+'-'+ctx.effectSerial++;
 const at=text=>events.push(emit(b,who,'card',(def.nome||def.name||'Effetto')+' · '+text,{cardId:def.id}));
 const expiry=b.ply+2*(s.turns||1);
 switch(s.type){
  case 'elementalCounter':{
   const d=side.defenses.find(d=>d.source===token);
   activateElementalCounter(b,who,d,s,order,events,emit);
   refreshEscortLinks(side,b.ply);
   break;
  }
  case 'guardianCombo':{
   // Summons are only an autonomous Strategy effect, never installed as
   // player's vessels, weapons, supports, or inventory. One contact.
   const requested=selectedEnemyTarget(enemy,order,b.ply),guards=protectingFleetUnits(enemy,b.ply);
   const guard=guards[0];
   // Honor the ordinary support protection and legal selected target rules.
   const target=requested&&(!guards.length||!['part','module'].includes(requested.kind))?requested:
    guard?{kind:guard.kind,unit:guard.unit}:enemy.ships[0].hp>0?{kind:'part',unit:motherPart(enemy.ships[0],'weapons')}:null;
   const nominalDamage=s.nominalDamage, before=enemy.ships[0].hp+(enemy.escorts||[]).reduce((n,u)=>n+Math.max(0,u.hp),0);
   // The combined elemental identity is autonomous; the active Mother's
   // affinity, attack power, generators and exclusive offensive boosts do not
   // contribute. The opponent's normal Counter and damage limits still apply.
   const summonCtx={...ctx,attackElement:'guardian-combined',elementalShot:false,royalMotherShot:false,
     independentWeaponShot:false,pierceLeft:0,nebulaUnredirectableCardId:null,visualWeaponCardId:def.id,
     guardianComboMythic:!!s.mythic};
   const final=target?redirectFleetHit(b,summonCtx,events,target):null;
   const blocked=!final||!unitAlive(final.unit)||blockHit(b,enemy,final.kind,final.unit,summonCtx,events);
   if(!blocked){
    royalDistributeDamage(b,summonCtx,events,enemy,final.kind,final.unit,nominalDamage);
    flushImmediateContact(b,summonCtx,events,def.id);
   }
   const after=enemy.ships[0].hp+(enemy.escorts||[]).reduce((n,u)=>n+Math.max(0,u.hp),0);
   const loss=Math.max(0,before-after);
   triggerReactions(b,who,loss,events);
   ctx.guardianComboDamage=(ctx.guardianComboDamage||0)+loss;
   events.push(emit(b,who,'guardian-combo',def.nome+' · '+loss+' HP',{
    cardId:def.id,targetSide:other(who),target:final?{kind:final.kind,id:final.unit?.id,slot:final.unit?.slot??null}:null,
    summons:s.summons.map(m=>({...m})),nominalDamage,damage:loss,blocked:blocked||loss===0,energyCost:0
   }));
   break;
  }
  case 'approvedStrategy':{
   const hadWater=activeElementalCounters(enemy,b.ply,'D08').length>0;
   // Reflect only the canonical Robot Attack removal strategy if the
   // opponent actually has an equivalent legal target. No fabricated
   // removal, permanent component destruction, or partial mutation.
   const sabotage=s.number===34?reverseSabotageIntent(b,who,{kind:'robot-attack'},
    (bb,actor)=>bb.sides[actor].machines.find(m=>unitAlive(m)),remainderTrapCanTrigger):null;
   if(sabotage&&commitRemainderTrap(b,sabotage.consumed,events)){
    const reflected=applyApprovedStrategy(b,other(who),def,order,{emit,advanceTimedComponents});
    events.push({...reflected,reflectedBy:sabotage.consumed.event.cardId,originalActor:who});break;
   }
   const result=applyApprovedStrategy(b,who,def,order,{emit,advanceTimedComponents});events.push(result);
   remainderStrategyResolved(b,who,def,result,events);
   if(hadWater&&!activeElementalCounters(enemy,b.ply,'D08').length)refreshEscortLinks(enemy,b.ply);
   break;
  }
  case 'aurora':activateAuroraCard(b,who,def,ctx,events,order,ownPartId,token);break;
  case 'lince':activateLinceCard(b,who,def,ctx,events,order,ownPartId);break;
  case 'prisma':activatePrismaCard(b,who,def,ctx,events,order,token);break;
  case 'corvo':activateCorvoCard(b,who,def,ctx,events,order,token);break;
  case 'falco':activateFalcoCard(b,who,def,ctx,events,order,token);break;
  case 'manta':activateMantaCard(b,who,def,ctx,events,order,token);break;
  case 'shark':activateSharkCard(b,who,def,ctx,events,order,token);break;
  case 'nebula':activateNebulaCard(b,who,def,ctx,events,order,token);break;
  case 'storm':activateStormCard(b,who,def,ctx,events,order,token);break;
  case 'royal':activateRoyalCard(b,who,def,ctx,events,order,token);break;
  case 'obsidian':activateObsidianCard(b,who,def,ctx,events,order,token);break;
  case 'ark':activateArkCard(b,who,def,ctx,events,order,token);break;
  case 'bypass':{
   ctx.bypassPlayed=true;
   if(cancelLinceBypass(b,who,events,def.id)){at('Aggiramento annullato dalla Difesa avversaria');break;}
   ctx.bypass=true;at('Questo attacco può raggiungere direttamente la madre');break;
  }
  case 'shipFusion':{
   const plan=preparedFusionForActivation(side,b.ply);if(!plan)throw Error('Coppia Fusione preparata non disponibile');
   if(cancelShipFusionWithTrap(b,who,def.id,events,plan.slot))break;
   const result=fuseIndependentSupportWithShip(side,plan.donor,plan.slot,b.ply);
   if(!result.ok)throw Error(result.reason);
   side.hand.splice(side.hand.indexOf(plan.pairId),1);
   result.fused.fusionPairCardId=plan.pairId;result.fused.fusionCardId=plan.pairId;result.fused.fusionStrategyCardId=FUSION_CARD_ID;
   // Ingresso protetto ora segue la fusione nel relativo slot, senza
   // creare il vecchio terzo supporto o ripristinare HP.
   if(side.ships[0].id==='L04'){
    const armed=(side.defenses||[]).find(d=>d.id==='nx-l04-08'&&
     d.hidden&&!d.arkReserveId);
    if(armed){armed.arkReserveId=result.fused.id;armed.untilPly=b.ply+2;}
   }
   events.push(emit(b,who,'fusion',result.fused.name+' · elementi e abilità combinate',
    {cardId:def.id,pairCardId:plan.pairId,escortSlot:result.fused.slot,stage:result.stage,
     elements:result.fused.elements,skills:result.fused.supportSkillIds,
     hp:result.fused.hp,maxHp:result.fused.maxHp}));
   break;
  }
  case 'fusion':{
   const result=fuseFleetSupports(side,b.ply);
   if(!result.ok)throw new Error(result.reason);
   if(side.ships[0].id==='L03'){
    result.fused.name='Bastione d’Assedio · Titano Ossidiana';
    result.fused.obsidianBastion=true;
    result.fused.obsidianGuardUntilPly=0;
    result.fused.obsidianGuardUsedPly=-999;
   }
   events.push(emit(b,who,'fusion',result.fused.name+' formata'+(result.deployed?'; entra '+result.deployed.name:''),
    {cardId:def.id,escortSlot:result.fused.slot,stage:result.stage,deployed:result.deployed?.id||null}));
   break;
  }
  case 'systemModifier':{
   const target=s.operation==='disable'?enemy:side;
   const before=s.system==='command'?100-commandPenalty(target,b.ply):systemCardStrength(target,s.system,b.ply);
   const result=applySystemCard(target,def,b.ply,who);
   if(result.replaced&&s.system==='command'){
    const after=100-commandPenalty(target,b.ply);
    if(s.operation==='amplify'&&target.commandSuspended?.ply===b.ply)
     target.commandSuspended.slots=target.commandSuspended.slots.slice(0,commandPassiveSuspensions(target,b.ply));
    events.push(emit(b,who,'strategy',def.nome+' · '+before+'% → '+after+'%',
     {cardId:def.id,targetSide:target===side?who:other(who),before,after,
      supportSlots:target.escorts.filter(e=>e.hp>0&&!e.destroyed).map(e=>e.slot),
      turns:s.turns,tier:s.tier,operation:s.operation}));
   }
   if(result.replaced&&s.system!=='command'){
    const after=systemCardStrength(target,s.system,b.ply);
    events.push(emit(b,who,'strategy',def.nome+' · effetto sul sistema attivato',
     {cardId:def.id,system:s.system,targetSide:target===side?who:other(who),before,after,amount:result.effect.amount,turns:s.turns,tier:s.tier,operation:s.operation,untilPly:result.effect.untilPly}));
   }
   if(result.replacedEffect){
    const owner=b.sides[result.replacedEffect.owner]||target;
    owner.discard.push(result.replacedEffect.id);
   }
   if(result.discardedPlayedCard)side.discard.push(def.id);
   if(result.replaced&&s.system==='generator'&&s.tier===4){
    if(s.operation==='disable'){
     // Il sabotaggio maggiore spegne un bonus energetico attivo, senza HP persi.
     const old=target.buffs.findIndex(v=>v.kind==='guard');
     if(old>=0){target.buffs.splice(old,1);at('Un bonus energetico difensivo è stato disattivato');}
     else if(target.charges.length){target.charges.shift();at('Una carica energetica è stata annullata');}
    }else{
     target.buffs.push({kind:'guard',power:1,untilPly:b.ply+2,source:def.id});
     at('Difesa energetica immediata: il prossimo attacco perde 1 potenza');
    }
   }
   at(result.replaced?'Effetto sui sistemi attivato per '+s.turns+' turni':'Effetto più forte già attivo');
   break;
  }
  case 'dismantle':{
   // A mounted module is actually moved from its slot to heldModules.
   // Reflect the same selected module keys only, not permanent components,
   // upgrades or mixed packages for which no exact counterpart exists.
   const keys=dismantleCandidates(enemy,b.ply).map(x=>x.key);
   const selected=order?.dismantleTargets?.length?order.dismantleTargets:keys.slice(0,s.count);
   const ownKeys=new Set(dismantleCandidates(side,b.ply).map(x=>x.key));
   const equivalent=s.mode==='components'&&selected.length&&selected.every(key=>key.startsWith('module:')&&ownKeys.has(key));
   const sabotage=equivalent?reverseSabotageIntent(b,who,{kind:'temporary-component'},
    ()=>({id:selected.join(','),kind:'temporary-component'}),remainderTrapCanTrigger):null;
   if(sabotage&&commitRemainderTrap(b,sabotage.consumed,events)){
    const result=applyDismantleCard(side,def,b.ply,who,selected);
    if(!result.ok)throw Error(result.reason);
    refreshEscortLinks(side,b.ply);
    events.push(emit(b,other(who),'dismantle',def.name+' · reflected dismantling',
     {cardId:def.id,targetKeys:result.targets,untilPly:result.effect.untilPly,reflected:true,originalActor:who}));
    break;
   }
   const result=applyDismantleCard(enemy,def,b.ply,who,order?.dismantleTargets);
   if(!result.ok)throw Error(result.reason);
   refreshEscortLinks(enemy,b.ply);
   events.push(emit(b,who,'dismantle',
    (def.nome||def.name)+' · '+result.targets.join(', ')+
    ' temporaneamente smontati per '+s.turns+' turni avversari',
    {cardId:def.id,targetKeys:result.targets,untilPly:result.effect.untilPly}));
   break;
  }
  case 'fieldReset':{
   const cleared=resetFieldWithBlackHole(b);
   // Gli attacchi e i bonus preparati nello stesso turno non possono
   // riapparire dopo l'azzeramento del tavolo.
   for(const key of ['auroraAttacks','linceAttacks','prismaAttacks','corvoAttacks',
    'falcoAttacks','mantaAttacks','sharkAttacks','nebulaAttacks','stormAttacks',
    'royalAttacks','obsidianAttacks','arkAttacks'])if(Array.isArray(ctx[key]))ctx[key]=[];
   ctx.power=0;ctx.pierce=0;ctx.bypass=false;ctx.multiTargets=1;
   ctx.falcoPrepared=false;ctx.obsidianPrepared=false;
   ctx.fieldReset=true;
   at('Collasso dei Due Campi: tutte le carte attive dei due campi sono state scartate');
   events.push(emit(b,who,'field-reset','Collasso dei Due Campi ha ripulito entrambi i campi',
    {cardId:def.id,removed:cleared}));
   break;
  }
  case 'siphonStrike':{
   // Carta Attacco immediata: nessuna occupazione degli slot Arma.
   const plan=siphonSacrificePlan(side,s.sacrificePercent);
   if(!plan.ok)throw Error(plan.reason);
   for(const donor of plan.sacrifices){
    const unit=side.escorts.find(e=>e.id===donor.id);
    unit.hp-=donor.cost;
    unit.supportObservedHp=unit.hp;
   }
   const targets=siphonTargetPlan(enemy,plan.total,s.distribution);
   const motherBefore=enemy.ships[0].hp;
   const supportBefore=new Map(enemy.escorts.map(unit=>[unit.id,unit.hp]));
   const peakEventsStart=events.length;
   const impacts=[];
   for(const target of targets){
    if(side.ships[0].hp<=0||enemy.ships[0].hp<=0)break;
    const kind=target.kind==='mother'?'part':'escort';
    const unit=kind==='part'?motherPart(enemy.ships[0],'weapons'):
     enemy.escorts.find(e=>e.id===target.id);
    // Bersagli automatici, ma Difese e resistenze esistenti restano valide.
    const blocked=!unit||blockHit(b,enemy,kind,unit,ctx,events);
    const damage=blocked?0:royalDistributeDamage(
     b,ctx,events,enemy,kind,unit,target.nominalDamage);
    impacts.push({...target,damage,blocked});
    if(!blocked)flushImmediateContact(b,ctx,events,def.id);
   }
   refreshEscortLinks(side,b.ply);refreshEscortLinks(enemy,b.ply);
   const peakHealing=new Map();
   for(const event of events.slice(peakEventsStart))if(event.family==='D01'&&event.actualHealing>0)
    peakHealing.set(event.targetId,(peakHealing.get(event.targetId)||0)+event.actualHealing);
   const actualDamage=(motherBefore-enemy.ships[0].hp+(peakHealing.get(enemy.ships[0].id)||0))+
    enemy.escorts.reduce((sum,unit)=>sum+
     Math.max(0,(supportBefore.get(unit.id)??unit.hp)-unit.hp+(peakHealing.get(unit.id)||0)),0);
   ctx.siphonDamage=(ctx.siphonDamage||0)+actualDamage;
   events.push(emit(b,who,'siphon-strike',
    (def.nome||def.name)+' · '+plan.total+' HP sacrificati, '+actualDamage+' danni inflitti',
    {cardId:def.id,distribution:s.distribution,sacrificePercent:s.sacrificePercent,
     totalSacrificed:plan.total,sacrifices:plan.sacrifices,
     nominalDamage:impacts.reduce((sum,hit)=>sum+hit.nominalDamage,0),
     actualDamage,targets:impacts}));
   triggerReactions(b,who,actualDamage,events);
   break;
  }
  case 'deployMachine':{
   const modern=side.ruleset===HP_SYNC_RULESET;
   const potentialPrevious=modern&&!ctx.counterImmediateRobot?sequenceUpgradeTarget(side,def,b.ply,false):null;
   const comboBlocked=comboSuppressed(b,who);
   const previous=comboBlocked?null:potentialPrevious;
   const slot=previous?previous.slot:availableWeaponSlots(side,b.ply)[0];
   if(slot==null)throw new Error('Alloggiamenti macchine occupati');
   const saved=recoveredMachineForDeploy(side,def.id);
   if(previous?.sourceCardId&&!previous.cardDiscarded)side.discard.push(previous.sourceCardId);
   side.machines=side.machines.filter(m=>m.slot!==slot);
   const sequence=s.damageMode==='sequence';
   const legacyDuration=sequence&&s.sequenceStage===2&&!previous?1:
    (TEMP_WEAPON_DURATION[def.id]||s.durationTurns||1);
   const duration=isExpansionSpec(s)?s.durationTurns:b.robotAttackOverhaul?robotDurationTurns(def,legacyDuration):legacyDuration;
   const machine={id:saved?.id||'machine:'+who+':'+token,slot,
    name:modern?'Robot Attack · '+(def.nome||def.name):def.nome||def.name,
    sourceCardId:def.id,source:token,hp:saved?.hp??s.hp,
    maxHp:saved?.maxHp??s.hp,power:modern?Math.max(1,s.power||0):s.power||0,
    damageMode:s.damageMode||null,weaponElementId:s.elementId||null,
    baseDamage:s.baseDamage??null,perDiscardAttack:s.perDiscardAttack??null,
    maxNominalDamage:s.maxNominalDamage??null,
    energyMultiplier:s.energyMultiplier??null,perEscort:s.perEscort??null,
    sequenceStage:sequence?s.sequenceStage:null,sequenceEnteredPly:sequence?b.ply:null,
    sequenceEligible:sequence&&(s.sequenceStage===1||!!previous),
    soloDamage:sequence?s.soloDamage:null,chainDamage:sequence?s.chainDamage:null,
    deployedPly:b.ply,crystalPolarity:s.crystalPolarity||null,
    comboBonus:s.comboBonus||null,shotCount:s.shotCount||1,
    extraDamage:s.extraDamage||0,maxExtraShots:s.maxExtraShots||0,
    weaponProfile:s.weaponProfile||null,
    observedHpLoss:side.weaponObservedHpLoss||0,
    untilPly:modern?b.ply+2*duration:null,destroyed:false,
    disabledUntilPly:saved?.disabledUntilPly||0,jammedUntilPly:saved?.jammedUntilPly||0};
   const pending=side.counterRemainderHandDurations?.[def.id];
   if(Number.isInteger(pending)&&pending>0){extendRobotAttackTurns(machine,pending,b.ply);delete side.counterRemainderHandDurations[def.id];}
   initExpansionMachine(machine,b,who,order||{},expansionHooks());
   side.machines.push(machine);
   if(comboBlocked&&potentialPrevious)recordComboSuppression(b,ctx,events,emit,machine,potentialPrevious,'sequence-upgrade');
    rememberLastWeapon(side,machine,b.ply);
   if(previous)events.push(emit(b,who,'weapon-sequence-upgrade',
    'Sequenza: carta precedente scartata e sostituita nello stesso slot',
    {previousCardId:previous.sourceCardId,cardId:def.id,machineSlot:slot}));
   events.push(emit(b,who,'machine-deploy',machine.name+(modern?' schierata: potenzia l’attacco, non protegge la madre':' schierata: protegge la madre'),
    {cardId:def.id,machineSlot:slot,machineId:machine.id}));
   break;
  }
  case 'power':{
   const amount=cardRole(def.id)==='attack'?supportWeaponCardBoost(side,s.amount,b.ply):s.amount;
   if(cardRole(def.id)==='attack')recordCoordinationBoost(b,who,events,side,s.amount,amount,supportWeaponCardBoost);
   ctx.power+=amount;at('+'+amount+' potenza');break;
  }
  case 'pierce':ctx.pierce+=s.amount;at('Ignora '+s.amount+' protezioni sui componenti');break;
  case 'multishot':ctx.multiTargets=Math.max(ctx.multiTargets,s.targets);at('Fino a '+s.targets+' componenti');break;
  case 'protect':case 'dodge':{
   const escort=s.target==='escort'?weakest(livingEscorts(side).filter(e=>
   !nebulaProtectionForbidden(e,b.ply))):null;
   const part=s.target==='all'||escort?null:selectedOwnPart(side,s.target,ownPartId);
   if(s.target!=='all'&&!escort&&!part){at('Bersaglio non disponibile');break;}
   if(s.type==='dodge'&&!operational(side.ships[0],'generator')){at('Generatore non disponibile');break;}
   side.protections=side.protections.filter(p=>p.source!==token);
   const energy=side.ruleset===HP_SYNC_RULESET?generatorAdjustment(side,b.ply):0;
   const available=Math.max(0,s.amount+energy);
   if(!available){at('Effetto energetico annullato dal Generatore');break;}
   side.protections.push({source:token,id:def.id,kind:s.type,remaining:available,
    target:s.target==='all'?'all':escort?'escort':'part',partId:part?.id||null,
    escortSlot:escort?.slot??null,untilPly:expiry,placedPly:b.ply});
   at((s.type==='dodge'?'Schivata':'Protezione')+' pronta: '+available+' colpi');break;
  }
  case 'repair':{
   const result=heal(b,side,s.amount,s.target,ownPartId);
   at(result?'Ripara '+result.name+' +'+result.amount:b.terrain?.id==='T08'?'Riparazione bloccata dal terreno':'Nessun punto da riparare');break;
  }
  case 'regenerate':case 'counter':
   side.reactions=side.reactions.filter(r=>r.source!==token);
   side.reactions.push({source:token,id:def.id,type:s.type,trigger:s.trigger||'hurt',amount:s.amount,
    untilPly:expiry,lastTriggeredPly:null});at('Reazione pronta');break;
  case 'weaken':{
   const applied=addWeaken(b,enemy,s.amount,token,who,events);
   at(applied?'Prossimo attacco avversario indebolito':'Disturbo annullato da Eco di ritorno');break;
  }
  case 'disarm':
   if(enemy.lastDisarmedPly===b.ply-1){at('Armi avversarie protette da un secondo blocco consecutivo');break;}
   if(cancelCorvoDisturbance(b,who,enemy,events,def.id)){
    at('Disarmo annullato da Eco di ritorno');break;
   }
   enemy.fireBlocked=true;at('Prossimo attacco avversario bloccato');break;
  case 'cleanse':
   side.buffs=side.buffs.filter(x=>x.kind!=='jam');side.fireBlocked=false;side.fireDisabledUntil=0;
   for(const e of [...side.escorts,...side.machines]){e.jammedUntilPly=0;e.disabledUntilPly=0;}
   refreshEscortLinks(side,b.ply);at('Disturbi e blocchi rimossi');break;
  case 'exchange':at('Ricambiate '+exchangeCards(b,side,s.amount)+' carte');break;
  case 'recover':{
   if(side.counterDiscardLocked){at('Scarti sigillati');break;}
   let index=-1;
   for(let i=side.discard.length-1;i>=0;i--)if(s.role==='any'||cardRole(side.discard[i])===s.role){index=i;break;}
   if(index>=0){const recovered=side.discard.splice(index,1)[0];side.deck.unshift(recovered);at('Recuperata '+(card(recovered)?.nome||card(recovered)?.name));remainderDiscardReaction(b,who,'retrieve',1,events);}
   else at('Nessuna carta adatta negli scarti');break;
  }
  case 'charge':side.charges.push({amount:s.amount,atPly:b.ply+2,source:token});at('+'+s.amount+' potenza al prossimo turno');break;
  case 'energy':{
   const theft=energyTheftIntent(b,who,def,remainderTrapCanTrigger);
   if(theft&&!enemy.counterEnergyLocked&&commitRemainderTrap(b,theft.consumed,events)&&chargeNeutralCounterEnergy(enemy,def.id)){
    (enemy.strategyBorrowed??=[]).push({id:def.id,owner:who});
    events.push(emit(b,other(who),'counter-effect','Energia rubata e neutralizzata',{cardId:theft.consumed.cardId,family:'T09',element:'neutral',phase:'apply',action:'energy-transfer',targetWho:other(who),triggerCardId:def.id,amount:s.charges}));
    break;
   }
   if(!chargeElementalEnergy(side,s.elementId,def.id))throw Error('Non puoi caricare questa Energia');
   events.push(emit(b,who,'energy-charge','Carta Energia '+FLEET_ELEMENTS[s.elementId].name+' posata nella pila (fino al consumo)',
    {cardId:def.id,element:s.elementId,cardCharges:s.charges,charges:chargedElementalEnergy(side,s.elementId),
     totalEnergy:totalElementalEnergy(side)}));
   break;
  }
  case 'trap':
   events.push(emit(b,who,'trap-set','Una trappola è stata preparata coperta.'));
   break;
  case 'elementalTerrain':
  case 'terrain':{
   const terrainCard=s.type==='elementalTerrain'?def.id:TERRAIN_CATALOG[s.code]?.cardId;
   const result=activateTerrain(b.terrain,terrainCard,b.ply,who,{boss:!!b.bossId,bossOverride:true});
   if(!result.ok){side.discard.push(def.id);at(result.reason);break;}
   if(cancelTerrainWithTrap(b,who,terrainCard,ctx,events)){
    side.discard.push(def.id);break;
   }
   const replaced=b.terrain;
   let nextTerrain=result.terrain;
   if(s.type==='elementalTerrain'){
    const mutation=terrainMutationPlan(b,who,def,ELEMENTAL_TERRAIN_CARDS,remainderTrapCanTrigger);
    if(mutation){const converted=activateTerrain(b.terrain,mutation.id,b.ply,who,{boss:!!b.bossId,bossOverride:true});
     if(converted.ok&&commitRemainderTrap(b,mutation.consumed,events)){
      // Keep the physical card identity for discard conservation; use the
      // canonical converted terrain code and distinct visual card identity.
      nextTerrain={...converted.terrain,cardId:terrainCard,displayCardId:mutation.id,mutatedFrom:terrainCard};
     }
    }
   }
   b.terrain=nextTerrain;
   // La carta sul campo non va subito negli scarti: viene scartata solo
   // alla sostituzione o al reset. Conservare eventuale terreno boss sottostante.
   if(replaced?.cardId&&['A','B'].includes(replaced.owner)&&
    replaced.cardId!==b.terrain.underlying?.cardId)
    b.sides[replaced.owner].discard.push(replaced.cardId);
   if(b.terrain.expiresPly!=null&&terrainHalf(enemy,b.ply)){
    b.terrain.expiresPly=b.ply+3;
    events.push(emit(b,other(who),'support-terrain','Dimezzata la durata del Terreno'));
   }
   const definition=TERRAIN_CATALOG[b.terrain.id];
   const permanent=b.terrain.expiresPly==null;
   at(definition.description+(permanent?' Effetto continuo finché viene sostituito o annullato.':' Durata limitata.'));
   events.push(emit(b,who,'terrain-activate',definition.name+' entra in campo',{
    cardId:terrainCard,terrainId:b.terrain.id,elementId:definition.elementId||null,
    attackPercent:definition.attackPercent||0,defensePercent:definition.defensePercent||0,
    permanent
   }));
   break;
  }
  default:throw new Error('Effetto non implementato: '+s.type);
 }
}
// Si attiva dopo aver giocato fino a tre carte, incluse eventuali Energie
// caricate nello stesso turno; un solo effetto/attacco, mai un colpo bonus.
function resolveElementalActivation(b,who,order,ctx,events){
 if(!order?.activateElemental)return;
 const side=b.sides[who],enemy=b.sides[other(who)],mother=side.ships[0];
 const ability=elementalAbility(mother.id),element=order.elementalElement||mother.element;
 const effectiveCost=effectiveSupportEnergyCost(side,ability,b.ply);
 if(!ability||!spendElementalEnergy(side,element,effectiveCost)){
  // Priorità confermata: il Mortaio consuma prima le cariche Fuoco reali.
  // Se le esaurisce, la Speciale non parte e non può spendere due volte la stessa carica.
  if(ability&&element==='plasma'&&(side.machines||[]).some(m=>
    m.weaponProfile?.pattern==='magma-mortar'&&unitAlive(m)&&
    (ctx.provisionalMortarShots?.[m.id]||0)>0)){
   events.push(emit(b,who,'weapon-energy-priority',
    'Mortaio Magmatico: carica di Fuoco già assorbita, Speciale non attivata',
    {elementId:'plasma',cost:effectiveCost,remainingEnergy:chargedElementalEnergy(side,'plasma')}));
   return;
  }
  throw Error('Energia speciale insufficiente');
 }
 side.elementalLastActivationPly=b.ply;
 const strength=elementalSpecialStrength(ability,element,enemy.ships[0].element,mother);
 const amount=ability.kind==='attack'?supportSpecialBoost(side,strength.power,b.ply):strength.power;
 if(ability.kind==='attack'){
  recordCoordinationBoost(b,who,events,side,strength.power,amount,supportSpecialBoost);
  ctx.power+=amount;ctx.elementalShot=true;
 }else if(ability.mode==='guard'){
  side.buffs.push({kind:'guard',power:amount,untilPly:b.ply+2,source:'elemental:'+mother.id});
 }else if(ability.mode==='jam'){
  enemy.buffs.push({kind:'jam',power:amount,untilPly:b.ply+2,source:'elemental:'+mother.id});
 }else if(ability.mode==='heal'){
  const result=heal(b,side,amount,'weakest');
  ctx.elementalHeal=result?.amount||0;
 }else if(ability.mode==='disable'){
  const selected=enemy.escorts.find(e=>e.id===order.elementalTargetId&&escortEnabled(enemy,e,b.ply));
  const escort=selected||enemy.escorts.find(e=>escortEnabled(enemy,e,b.ply));
  if(escort){escort.disabledUntilPly=Math.max(escort.disabledUntilPly||0,b.ply+2);
   refreshEscortLinks(enemy,b.ply);}
  else enemy.buffs.push({kind:'jam',power:Number.isFinite(mother.defensePercent)?
    Math.max(1,Math.round(mother.attackPower*.25)):1,
    untilPly:b.ply+2,source:'elemental:'+mother.id});
 }
 events.push(emit(b,who,'elemental-special',ability.name+' · '+FLEET_ELEMENTS[element].name+
  (strength.relation>0?' · efficace':strength.relation<0?' · contrastata':' · neutrale'),{
  abilityId:mother.id,abilityName:ability.name,abilityKind:ability.kind,
  element,visualKey:FLEET_ELEMENTS[element].vfx,cost:effectiveCost,
  relation:strength.relation,power:amount,
  targetId:order.elementalTargetId||null,
  remainingEnergy:totalElementalEnergy(side)
 }));
}
// La barra del Generatore e' l'unico comando necessario: un tocco
// prenota il colpo. Le Carte Arma consumano prima la loro Energia, poi
// si valuta il numero di Carte Energia FISICHE rimaste (non le cariche).
// T17: private legal preview and canonical isolated single-machine response.
// Current attack keeps its HP contact; the forced card cannot advance a turn.
const immediateRobotGuard=new WeakSet();
function immediateReactionOrder(b,who){
 const foe=b.sides[other(who)],target=protectingFleetUnits(foe,b.ply)[0];
 if(target)return {cards:[],pass:false,targetKind:target.kind,targetId:target.unit.id,
  escortSlot:target.kind==='escort'?target.unit.slot:null,machineSlot:target.kind==='machine'?target.unit.slot:null,partId:'weapons'};
 const mother=selectedEnemyTarget(foe,{targetKind:'part',targetId:'weapons'},b.ply);
 return mother?{cards:[],pass:false,targetKind:'part',targetId:mother.unit.id,partId:mother.unit.id}:null;
}
function executeImmediateRobot(b,who,handIndex,id,events,nowMs,expectedSlot){
 const side=b.sides[who],foe=b.sides[other(who)],order=immediateReactionOrder(b,who),def=card(id);
 if(!order||side.hand[handIndex]!==id||!def||def.effectSpec?.type!=='deployMachine'||
  side.ships[0].hp<=0||foe.ships[0].hp<=0||side.fireBlocked||side.fireDisabledUntil>b.ply||
  availableWeaponSlots(side,b.ply)[0]!==expectedSlot||
  chaosBlocks(side,id,handIndex)||effectUnavailableReason(def,side,b,{selectedCardIds:[id],immediateRobotReaction:true}))return null;
 const before=new Set(side.machines.map(m=>m.id)),started=events.length;
 const ctx={who,nowMs:Number.isFinite(nowMs)?nowMs:b.turnStartedAtMs,order,cards:[],effectSerial:300000+b.ply*1000+events.length,
  counterImmediateRobot:true,power:0,pierce:0,pierceLeft:0,bypass:false,multiTargets:1,
  independentWeaponPower:0,royalSplitExtra:0,sharkPierceLeft:0,sharkBypass:false,sharkPrimary:null,sharkLureUsed:false,
  nebulaPierceLeft:0,nebulaVolleySerial:0,nebulaSeen:new Map(),stormHitIds:new Set(),stormEscortVictims:new Set(),
  stormSuppressChain:true,stormFrontUsed:false,stormChainPlan:null,obsidianPierceLeft:0,royalMotherShot:false,counterMotherShot:false};
 side.hand.splice(handIndex,1);
 // This really plays the physical card, including ordinary anti-activation
 // and newly deployed Robot Attack traps. Only secondary T17 is suppressed.
 if(!applyCard(b,who,id,ctx,events,order))return {played:true,machineId:null,amount:0,projectiles:0};
 ctx.cards.push(id);counterRobotPlayed(b,who,id,events,emit);
 const m=side.machines.find(m=>!before.has(m.id)&&m.sourceCardId===id);
 if(!m)return {played:true,machineId:null,amount:0,projectiles:0};
 ctx.onlyWeaponMachineId=m.id;
 const hooks={activeLightCharacter:(s,p)=>!s.counterCharacterSuppressed&&!!s.commander?.id&&s.commander.untilPly>p&&operational(s.ships[0],characterSystem(s)),
  ply:b.ply,unitEnabled,unitSilenced,weaponSlotLocked,startNebulaVolley,protectingFleetUnits,selectedEnemyTarget,motherPart,
  arsenalBonus,linceHit,spendElementalEnergy,card,emit};
 const provisionalHooks={...hooks,other,unitAlive,discardDefense,terrainCatalog:TERRAIN_CATALOG};
 if(unitEnabled(m,b.ply)&&!unitSilenced(m,b.ply)&&!weaponSlotLocked(side,m.slot,b.ply)&&arsenalBonus(side,m,b.ply,10)>0){
  prepareHolographicReplica(b,ctx,events,hooks);
  prepareHolographicProjection(b,ctx,events,hooks);
  reserveProvisionalMortarFuel(b,ctx,{unitEnabled,unitSilenced,weaponSlotLocked,card});
  prepareNextSingularity(b,ctx,hooks);
  // The old charge/sequence families use their actual independent shot path,
  // never the free Mother attack or a second pre-existing Robot Attack.
  escortPassive(b,side,ctx,events,order);
  resolveNextBalancedWeaponShots(b,ctx,events,order,hooks);
  resolveProvisionalWeaponShots(b,ctx,events,order,provisionalHooks);
  resolveDesignedWeaponShots(b,ctx,events,order);
  resolveApprovedBaseWeaponShots(b,ctx,events,order);
  resolveMultiWeaponShots(b,ctx,events,order);
  finishNextSingularity(b,ctx,events,order,hooks);
  const power=b.newGeneratorCombat?ctx.independentWeaponPower:ctx.power;
  if(power>0&&side.ships[0].hp>0&&foe.ships[0].hp>0)
   resolveSalvo(b,{...ctx,power:0,generatorShotDamage:null,independentWeaponPowerShot:power,independentWeaponShot:true,elementalShot:true},events,order);
  restoreHolographicReplica(b,ctx);
 }
 const delta=events.slice(started),nominal=immediateNominal(delta,m.id);
 const damage=delta.filter(e=>e.kind==='impact'&&e.who===who).reduce((n,e)=>n+(e.damage||0)+(e.escortDamage||0)+(e.machineDamage||0)+(e.moduleDamage||0),0);
 const retained=retimeImmediateRobot(b,who,m.id,nominal.projectiles>0);
 return {played:true,machineId:m.id,retained:!!retained,amount:nominal.amount,projectiles:nominal.projectiles,damage};
}
function tryImmediateRobot(b,actor,hit,events,nowMs){
 if(!hit||!(hit.damage>0)||b.ruleset!==HP_SYNC_RULESET||b.turn!==actor||immediateRobotGuard.has(b))return false;
 const owner=other(actor),side=b.sides[owner];
 if(side.ships[0].hp<=0||b.sides[actor].ships[0].hp<=0||side.fireBlocked||side.fireDisabledUntil>b.ply)return false;
 const trap=side.defenses.find(d=>d.id==='counter-t17-e'&&remainderTrapCanTrigger(b,owner,d,actor));
 const slots=availableWeaponSlots(side,b.ply);
 if(!trap||!slots.length)return false;
 // Each candidate is simulated independently with only the public covered-card
 // count, not identities or private trap effects. Open cards/HP/costs remain.
 const hand=side.hand.map((cardId,handIndex)=>({cardId,handIndex,instanceId:'hand:'+handIndex,def:card(cardId)}));
 const scores=new Map();
 for(const item of hand){
  if(item.def?.effectSpec?.type!=='deployMachine')continue;
  const preview=clone(b),fake=[],visibleFoe=preview.sides[actor];
  redactImmediatePreviewTraps(visibleFoe);
  // Don't rank around a private decoy identity: retain displayed targets,
  // not the secret real/illusion mapping, for the disposable preview only.
  const projected=hologramDisplayEscorts(visibleFoe,b.ply);
  if(projected){visibleFoe.escorts=projected;delete visibleFoe.nextHologram;}
  for(const defense of visibleFoe.defenses||[])if(defense.counterFamily==='D15')delete defense.secretReplica;
  discardDefense(preview.sides[owner],trap.source);
  immediateRobotGuard.add(preview);
  try{
   const r=executeImmediateRobot(preview,owner,item.handIndex,item.cardId,fake,nowMs,slots[0]);
   if(r?.projectiles>0&&r.amount>0)scores.set(item.instanceId,r.amount);
  }finally{immediateRobotGuard.delete(preview);}
 }
 const plan=immediateRobotIntent(b,actor,hit,hand,slots,item=>scores.get(item.instanceId)??NaN,
  (_b,_owner,item)=>scores.has(item.instanceId),remainderTrapCanTrigger);
 if(!plan)return false;
 const index=Number(plan.instance?.slice(5));
 // A negated trap must not reveal which still-private card would have played.
 const {triggerCardId,...visible}=plan.consumed.event;
 const sourceSlot=side.defenses.findIndex(d=>d.source===plan.consumed.source)+1;
 const reveal={...plan.consumed,event:{...visible,sourceSlot,targetKind:'robot',incomingDamage:hit.damage,incomingTargetKind:hit.kind,incomingTargetId:hit.id,incomingCardId:hit.sourceCardId||null,afterHit:true}};
 immediateRobotGuard.add(b);
 try{
  if(!commitRemainderTrap(b,reveal,events))return false;
  const r=executeImmediateRobot(b,owner,index,plan.cardId,events,nowMs,plan.slot);
  if(!r?.played)throw Error('T17 committed legal candidate no longer available');
  events.push(emit(b,owner,'counter-effect','Contrattacco immediato · '+(r.damage||0)+' HP',{
   cardId:plan.consumed.cardId,family:'T17',element:'neutral',phase:'apply',action:'immediate-robot',
   targetWho:owner,targetKind:'robot',targetSlot:plan.slot,targetId:r.machineId,sourceSlot,triggerCardId:plan.cardId,
   amount:r.damage||0,nominalDamage:r.amount||0,projectileCount:r.projectiles||0,retained:!!r.retained,
   incomingDamage:hit.damage,incomingTargetId:hit.id,incomingCardId:hit.sourceCardId||null,afterHit:true
  }));
  return true;
 }finally{immediateRobotGuard.delete(b);}
}
function flushImmediateContact(b,ctx,events,sourceCardId=null){
 const hit=ctx.counterT17Contact;ctx.counterT17Contact=null;
 if(hit)tryImmediateRobot(b,ctx.who,{...hit,sourceCardId},events,ctx.nowMs);
}
function resolveCounterMotherResponse(b,actor,ctx,events){
 if(ctx.counterGeneratorCancelled||ctx.counterGeneratorFired?.tier!=='heavy')return;
 const owner=other(actor),side=b.sides[owner];if(side.ships[0].hp<=0||b.sides[actor].ships[0].hp<=0)return;
 const plan=motherResponseIntent(b,actor,ctx.counterGeneratorFired,(bb,w)=>generatorAttackPreview(bb.sides[w],true,{forceQuick:true}),remainderTrapCanTrigger);
 if(!plan)return;
 // Verify the normal real cost/cooldown in a private snapshot before reveal.
 const pre=clone(side);if(!commitGeneratorFiring(pre,plan.rapid,b.ply))return;
 if(!commitRemainderTrap(b,plan.consumed,events))return;
 const priorRechargeTurn=side.rechargedTurn;
 const fired=commitGeneratorFiring(side,plan.rapid,b.ply);if(!fired)return;
 recordCharacterGeneratorEffects(b,owner,events,fired,plan.rapid,priorRechargeTurn);
 const damage=supportSpecialBoost(side,fired.nominalDamage,b.ply),element=side.ships[0].element,
  order={cards:[],targetKind:'part',targetId:'weapons',partId:'weapons',pass:false,activateElemental:true};
 recordCoordinationBoost(b,owner,events,side,fired.nominalDamage,damage,supportSpecialBoost);
 const reaction={...ctx,who:owner,order,cards:[],power:0,pierce:0,pierceLeft:0,bypass:false,multiTargets:1,
  elementalShot:true,counterMotherShot:true,generatorShotDamage:damage,counterGeneratorCancelled:false,counterGeneratorFired:null,
  attackElement:element,activeWeaponMachineId:null,counterAttackCardId:null,independentWeaponPower:0,
  nebulaVolleySerial:0,nebulaSeen:new Map(),stormHitIds:new Set(),stormEscortVictims:new Set(),stormFrontUsed:false,
  sharkPrimary:null,royalSplitExtra:0};
 events.push(emit(b,owner,'generator-shot','Generatore · risposta rapida',{generatorTier:'quick',visualKey:FLEET_ELEMENTS[element]?.vfx,elementId:element,nominalDamage:damage,spentPhysicalCards:fired.physicalCardsCost,coolingOwnTurns:fired.coolingOwnTurns,spentEnergyIds:fired.spent.spentIds,counterResponse:true}));
 resolveSalvo(b,reaction,events,order);
}
function resolveModernGeneratorActivation(b,who,order,ctx,events){
 if(!b.newGeneratorCombat||!order?.activateElemental)return;
 synchronizeRemainderSuppressions(b);
 if(energyLocked(b,who)){events.push(emit(b,who,'generator-skip','Energia bloccata dalla Counter avversaria',{reason:'counter-energy-lock'}));return;}
 const side=b.sides[who],mother=side.ships[0];
 const ready=generatorAttackPreview(side,true);
 if(!ready.ready){
  events.push(emit(b,who,'generator-skip',
   ready.reason==='cooling'?'Generatore in raffreddamento':
   'Energia insufficiente dopo la risoluzione delle carte Robot Attack',
   {remainingPhysicalCards:generatorCardCount(side),reason:ready.reason}));
  return;
 }
 const priorRechargeTurn=side.rechargedTurn;
 const fired=commitGeneratorFiring(side,ready,b.ply);
 if(!fired)return;
 recordCharacterGeneratorEffects(b,who,events,fired,ready,priorRechargeTurn);
 ctx.counterGeneratorFired=fired;
 const intercepted=coveredGeneratorPlan(b,who,fired,remainderTrapCanTrigger);
 if(intercepted&&commitRemainderTrap(b,intercepted,events))ctx.counterGeneratorCancelled=true;
 ctx.generatorShotDamage=supportSpecialBoost(side,fired.nominalDamage,b.ply);
 if(!ctx.counterGeneratorCancelled)recordCoordinationBoost(b,who,events,side,fired.nominalDamage,ctx.generatorShotDamage,supportSpecialBoost);
 ctx.elementalShot=true;
 const element=mother.element;
 const kind=fired.tier==='heavy'?'potente':'rapido';
 events.push(emit(b,who,'generator-shot','Generatore · attacco '+kind+
  ' · '+ctx.generatorShotDamage+' HP nominali'+
  (fired.discounted?' · Relè Ionico −1 turno':'')+
  (fired.recovery?(fired.recovery.destination==='hand'?' · Energia in mano':' · Energia nello slot'):''),{
  ...(fired.discounted?{relaySlot:fired.relaySlot,relayRecovery:fired.recovery}:{}),
  generatorTier:fired.tier,visualKey:FLEET_ELEMENTS[element]?.vfx,
  elementId:element,nominalDamage:ctx.generatorShotDamage,
  spentPhysicalCards:fired.physicalCardsCost,
  coolingOwnTurns:fired.coolingOwnTurns,spentEnergyIds:fired.spent.spentIds
 }));
}
function copyRemainderActivation(b,actor,def,events){
 const owner=other(actor),side=b.sides[owner];if(!def||def.playable===false||def.archiveOnly)return false;
 // The reaction itself must be a genuine legal physical activation. A
 // consumed trap frees its own Counter slot. Copies never recurse or award
 // upgrades/collection ownership.
 const plan=counterCloneIntent(b,actor,{def,legacyRole:cardVisualFamily(def,cardRole(def.id))},{
  isRecursive:false,isEligibleCopy:(bb,w,played)=>{
   const c=played.def,cat=remainderCategory(c,played.legacyRole),s=c.effectSpec;
   if(effectUnavailableReason(c,bb.sides[w],bb))return {legal:false};
   if(cat==='weapon')return {legal:s.type==='deployMachine'&&availableWeaponSlots(side,b.ply).length>0&&!sequenceUpgradeTarget(side,c,b.ply,comboSuppressed(b,owner))};
   if(cat==='character')return {legal:!side.commander&&!!characters[c.id]};
   if(cat==='defense')return {legal:c.counterMode==='open'&&(s.type==='elementalCounter'||s.type==='counterRemainder')&&side.defenses.length<=2};
   // Auto-selection uses only existing deterministic legal defaults. Never
   // copy collection evolution, Fusion, swap, limit lifts, or an effect
   // needing a choice from an unexposed opponent zone.
   if(cat==='strategy')return {legal:s.type==='approvedStrategy'&&[1,2,3,4,5,6,7,8,11,14,21,22,23,24,27,28,29,30,31,33,38,39].includes(s.number)};
   return {legal:false};
  }
 },remainderTrapCanTrigger);
 if(!plan)return false;
 const cat=remainderCategory(def,cardVisualFamily(def,cardRole(def.id))),s=def.effectSpec;
 // Preflight all mutations on a private copy of the exact current state.
 // The real action is committed only if its original resolver succeeds.
 const run=(bb,ev)=>{
  const dst=bb.sides[owner];
  if(!commitRemainderTrap(bb,plan.consumed,ev))return 'cancelled';
  const beforeM=new Set(dst.machines.map(m=>m.id)),beforeD=new Set(dst.defenses.map(d=>d.source));
  const copiedCtx={who:owner,cards:[],order:{},effectSerial:2000+b.ply*8,counterCopy:true,power:0,charges:[],multiTargets:1,nebulaSeen:new Map()};
  const ok=applyCardCore(bb,owner,def.id,copiedCtx,ev,{cards:[],counterCopy:true});if(!ok)return false;
  if(cat==='weapon'){
   const m=dst.machines.find(v=>!beforeM.has(v.id)&&v.sourceCardId===def.id);if(!m)return false;
   m.deployedPly=bb.ply+1;if(Number.isFinite(m.untilPly))m.untilPly++;m.counterCreated=true;m.counterCloneBoostPercent=plan.damageBoost;
   (dst.counterCreatedCards??=[]).push({id:def.id,kind:'weapon',source:m.id});
  }else if(cat==='defense'){
   const d=dst.defenses.find(x=>!beforeD.has(x.source)&&x.id===def.id);if(!d)return false;d.counterCreated=true;
   (dst.counterCreatedCards??=[]).push({id:def.id,kind:'defense',source:d.source});
  }else if(cat==='character'&&dst.commander?.id===def.id){
   dst.commander.counterCreated=true;(dst.counterCreatedCards??=[]).push({id:def.id,kind:'character',source:dst.commander.source});
  }else if(cat==='character'){
   // Instant Character resolves itself and enters discard; remove its one
   // synthetic copy before any deck refill.
   const ix=dst.discard.lastIndexOf(def.id);if(ix>=0)dst.discard.splice(ix,1);
  }
  return true;
 };
 try{const preview=clone(b),fake=[];if(!run(preview,fake))return false;}catch{return false;}
 return run(b,events)===true;
}
function remainderAfterActivation(b,who,id,ctx,events,order){
 if(ctx.counterCopy)return;
 const def=card(id),spec=def?.effectSpec,actor=b.sides[who],owner=other(who),opponent=b.sides[owner];
 if(!def||def.counterMode==='covered')return;
 // A synthetic card can be played, but it is never a source for another
 // clone or imprint (otherwise duplicate ownership can grow recursively).
 if(!actor.counterEphemeralCards?.some(x=>x.id===id)&&!actor.counterCreatedCards?.some(x=>x.id===id))copyRemainderActivation(b,who,def,events);
 if(spec?.type==='deployMachine'){
  const machine=actor.machines.find(m=>m.sourceCardId===id&&m.deployedPly===b.ply);
  if(machine){
   const duration=Number.isFinite(machine.untilPly)?Math.floor((machine.untilPly-machine.deployedPly)/2):0;
   const hand=opponent.hand.map(cardId=>({cardId,def:card(cardId)}));
   const plan=temporalCloneIntent(b,who,duration,hand,robotCounterPower,remainderTrapCanTrigger);
   if(plan&&commitRemainderTrap(b,plan.consumed,events)){const map=opponent.counterRemainderHandDurations??={};map[plan.cardId]=(map[plan.cardId]||0)+plan.extraOriginalTurns;}
  }
 }
 if(remainderCategory(def,cardVisualFamily(def,cardRole(id)))==='strategy'){
  const mark=strategicImprintIntent(b,who,def,true,remainderTrapCanTrigger);
  if(mark&&commitRemainderTrap(b,mark.consumed,events)){
   opponent.hand.push(mark.cardId);(opponent.counterEphemeralCards??=[]).push({id:mark.cardId,expiresAfterPly:mark.expiresAfterPly,kind:'strategy-imprint'});
  }
 }
}
function cleanupRemainderTempCards(b,ply){
 for(const side of Object.values(b.sides)){
  for(const [id] of Object.entries(side.counterRemainderHandDurations||{}))if(!side.hand.includes(id))delete side.counterRemainderHandDurations[id];
  const retained=[];
  for(const record of side.counterCreatedCards||[]){
   const active=record.kind==='weapon'?side.machines.some(m=>m.id===record.source&&!m.cardDiscarded):record.kind==='defense'?side.defenses.some(d=>d.source===record.source):side.commander?.source===record.source;
   if(active){retained.push(record);continue;}
   let removed=false;for(const zone of [side.discard,side.hand,side.deck]){const i=zone.lastIndexOf(record.id);if(i>=0){zone.splice(i,1);removed=true;break;}}
   if(!removed)retained.push(record);
  }
  if(retained.length)side.counterCreatedCards=retained;else delete side.counterCreatedCards;
  const keep=[];
  for(const record of side.counterEphemeralCards||[]){
   if(record.expiresAfterPly>=ply){keep.push(record);continue;}
   // Each copied ID represents exactly one extra battle-only physical card.
   // Erase ONE instance, never every copy of an owned card.
   for(const zone of [side.hand,side.discard,side.deck]){
    const i=zone.lastIndexOf(record.id);if(i>=0){zone.splice(i,1);break;}
   }
  }
  if(keep.length)side.counterEphemeralCards=keep;else delete side.counterEphemeralCards;
 }
}
function applyCard(b,who,id,ctx,events,order){
 const ok=applyCardCore(b,who,id,ctx,events,order);
 if(ok)remainderAfterActivation(b,who,id,ctx,events,order);
 return ok;
}
function applyCardCore(b,who,id,ctx,events,order){
 const side=b.sides[who],def=card(id),role=cardRole(id);
 if(ROBOT_COMBO_BY_ID[id]&&def.playable===false&&b.mode!=='robot-combo-review')return false;
 if(ROBOT_COMBO_BY_ID[id]?.comboMode==='symbiosis'&&(ctx.counterCopy||!ctx.comboPairedIds?.includes(ROBOT_COMBO_BY_ID[id].comboMateId)))return false;
 synchronizeRemainderSuppressions(b);
 if(role==='attack'&&!['systemModifier','fieldReset'].includes(def.effectSpec?.type)&&
  ctx.nebulaUnredirectableCardId==null&&nebulaModuleActive(side,'nx-e01-09',b.ply)){
  ctx.nebulaUnredirectableCardId=id;
  events.push(emit(b,who,'card','Cannone velato: primo Attacco non deviabile',
   {cardId:'nx-e01-09',attackCardId:id}));
 }
 const spec=def.effectSpec?.type==='counterRemainder'?def.effectSpec:effectiveEffectSpec(def,side.exclusiveUpgrades?.[id]||1);
 const source=id+'@'+b.ply+'-'+ctx.effectSerial++;
 const category=remainderCategory(def,role==='attack'?cardVisualFamily(def,role):role);
 const strategyNumber=spec.type==='approvedStrategy'?spec.number:null;
 const intercepted=!ctx.counterCopy&&coveredActivationPlan(b,{actor:who,def,legacyRole:category,isRealActivation:category!=='trap',
  searchKind:[6,11,21,29].includes(strategyNumber)?'targeted-deck':null,protectsOwnerHand:[10,12].includes(strategyNumber)},remainderTrapCanTrigger);
 if(intercepted&&commitRemainderTrap(b,intercepted,events)){
  ctx.activationIntercepted=true;side.discard.push(id);if(category==='terrain'){ctx.terrainCancelled=true;events.push(emit(b,who,'terrain-cancelled',def.name+' non si attiva',{cardId:id,terrainCardId:id}));}
  if(spec.type==='shipFusion')events.push(emit(b,who,'fusion-cancelled',def.name+' non si attiva',{cardId:id}));
  return false;
 }
 if(spec.type==='counterRemainder'){
  if(!def.playable)throw Error('Counter non ancora integrata');
  const d=stageRemainderEntry(id,source,who,b.ply);side.defenses.push(d);side.defenseSlots=side.defenses.map(x=>x.id);synchronizeRemainderSuppressions(b);
  if(!d.hidden){const extended=extendDefense(side,source);if(extended)characterEffectEvent(b,who,events,extended.cardId,'defense-extended',extended);}
  if(spec.family==='D21'&&!discardAbilityLocked(b,who)){
   const borrow=fusionBorrowPlan(b,who,d,card,(bb,w,f)=>!!preparedFusionForActivation(bb.sides[w],bb.ply,false));
   if(borrow){const foe=b.sides[borrow.from],id=foe.discard[borrow.discardIndex];if(id===borrow.id){
    foe.discard.splice(borrow.discardIndex,1);side.hand.push(id);(side.strategyBorrowed??=[]).push({id,owner:borrow.from});Object.assign(d,borrow.entryPatch);
    events.push(emit(b,who,'counter-effect',d.id+' · fusion borrow',{cardId:d.id,family:'D21',element:'neutral',phase:'apply',action:'fusion-borrow',targetWho:who,triggerCardId:id,borrowedCardId:id}));}}
  }
  events.push(emit(b,who,d.hidden?'trap-set':'counter-effect',d.hidden?'Una trappola è stata preparata coperta.':def.name,d.hidden?{}:{cardId:id,family:spec.family,element:'neutral',phase:'activate',action:'activate',targetWho:who}));
  synchronizeRevealedTraps(b,events,emit);return true;
 }
 const ownPartId=order.ownPartId||weakestPart(side)?.id;
 // La selezione non consulta le trappole nascoste. Se il Terreno viene
 // annullato, le carte che il Terreno rimasto impedisce tornano in mano.
 if(ctx.terrainCancelled&&(spec.type==='dodge'&&b.terrain?.id==='T01'||
  spec.type==='repair'&&b.terrain?.id==='T08')){
  side.hand.push(id);
  events.push(emit(b,who,'card-returned',(def.nome||def.name)+' resta in mano: il Terreno attuale ne impedisce l’effetto.',
   {cardId:id}));
  return false;
 }
 if(characters[id]){
  if(side.commander)removeSource(side,side.commander.source);
  return installCharacter(b,who,id,order.character,events);
 }
 if(role==='character'){
  side.commander={id,untilPly:b.ply+4,repeatAtPly:b.ply+2,repeatsRemaining:['aurora','lince','prisma','corvo','falco','manta','shark','nebula','storm','royal','obsidian','ark'].includes(spec.type)?0:1,
   effectSpec:spec,source,ownPartId,kind:'simple',power:spec.amount||0};
 }
 if(role==='character'&&side.counterCharacterSuppressed)return true;
 if(role==='defense'){
  const falseTrail=spec.type==='lince'&&spec.action==='false-trail';
  const falseReflection=spec.type==='prisma'&&spec.action==='false-reflection';
  const returnEcho=spec.type==='corvo'&&spec.action==='return-echo';
  const mantaGround=spec.type==='manta'&&spec.action==='ion-ground';
  const sharkTeeth=spec.type==='shark'&&spec.action==='returning-teeth';
  const nebulaFalse=spec.type==='nebula'&&spec.action==='false-target';
  const stormNet=spec.type==='storm'&&spec.action==='lightning-net';
  const royalDecree=spec.type==='royal'&&spec.action==='interdiction-decree';
  const obsidianChains=spec.type==='obsidian'&&spec.action==='position-chains';
  const arkEntry=spec.type==='ark'&&spec.action==='protected-entry';
  side.defenses.push(arkEntry?
   {id,source,hidden:true,armedAtPly:b.ply,untilPly:null,trigger:'ark-third-entry'}:
   obsidianChains?
   {id,source,hidden:true,armedAtPly:b.ply,untilPly:null,trigger:'obsidian-preparing'}:
   royalDecree?
   {id,source,hidden:true,armedAtPly:b.ply,untilPly:null,trigger:'unit-withdrawal'}:
   stormNet?
   {id,source,hidden:true,armedAtPly:b.ply,untilPly:null,trigger:'storm-second-support'}:
   nebulaFalse?
   {id,source,hidden:true,armedAtPly:b.ply,untilPly:null,trigger:'prepared-release'}:
   sharkTeeth?
   {id,source,hidden:true,armedAtPly:b.ply,untilPly:null,trigger:'shark-machine-destroyed'}:
   mantaGround?
   {id,source,hidden:true,untilPly:null,armedAtPly:b.ply,trigger:'manta-secondary'}:
   returnEcho?
   {id,source,hidden:true,untilPly:null,armedAtPly:b.ply,trigger:'disturbance'}:
   falseReflection?
   {id,source,hidden:true,untilPly:null,armedAtPly:b.ply,
    trigger:'multi-secondary',protectedKind:null,protectedId:null}:
   falseTrail?
   {id,source,hidden:true,untilPly:null,armedAtPly:b.ply,trigger:'mother-part-hit',
    redirectPartId:ownPartId}:
   spec.type==='trap'?
   {id,source,hidden:true,untilPly:null,armedAtPly:b.ply,trigger:spec.trigger,action:spec.action}:
   {id,source,untilPly:spec.type==='corvo'&&spec.action==='reserve-channel'?b.ply+4:b.ply+2*(spec.turns||1),
     counterBypass:spec.type==='lince'&&spec.action==='exposed-passage'});
  side.defenseSlots=side.defenses.map(d=>d.id);
 }
 if(isExpansionSpec(spec)){
  const why=expansionPlacementReason(def,b,who,order,expansionHooks());
  const cost=expansionRecipe(def).placementEnergy,contributions=[];
  if(why||cost>0&&!(spec.weaponProfile.standaloneCombo?spendStandalonePhysicalEnergy(side,spec.elementId,cost,expansionHooks(),{contributions}):spendElementalEnergy(side,spec.elementId,cost,{contributions}))){
   side.hand.push(id);events.push(emit(b,who,'card-returned',why||'Energia insufficiente',{cardId:id}));return false;
  }
  if(cost>0)events.push(emit(b,who,'robot-expansion-cost','Energia Robot Attack: '+cost,{cardId:id,amount:cost,energyContributions:contributions}));
 }
 const reviewedCost=reviewedLegacyPlacement(def,b);
 if(reviewedCost){
  const contributions=[],before=chargedElementalEnergy(side,reviewedCost.elementId);
  if(!availableWeaponSlots(side,b.ply).length||energyLocked(b,who)||!spendElementalEnergy(side,reviewedCost.elementId,reviewedCost.amount,{contributions})){if(!ctx.counterCopy)side.hand.push(id);events.push(emit(b,who,'card-returned','Energia o slot Robot Attack non disponibile',{cardId:id}));return false;}
  events.push(emit(b,who,'robot-placement-energy','Energia Robot Attack: '+reviewedCost.amount,{cardId:id,amount:reviewedCost.amount,elementId:reviewedCost.elementId,energySpent:before-chargedElementalEnergy(side,reviewedCost.elementId),energyContributions:contributions}));
 }
 const preMachines=spec.type==='deployMachine'?new Set((side.machines||[]).map(m=>m.id)):null;
 applyEffect(b,who,def,spec,ctx,events,{source,ownPartId,order});
 if(preMachines&&!ctx.counterCopy){
  for(const m of (side.machines||[]).filter(m=>!preMachines.has(m.id)&&m.sourceCardId===id)){
   const plan=coveredRobotPlan(b,{actor:who,cardId:id,slot:m.slot,unitId:m.id,newlyPlayed:true},remainderTrapCanTrigger);
   if(plan&&commitRemainderTrap(b,plan,events)){
    if(plan.remove){side.machines=side.machines.filter(x=>x.id!==m.id);if(!m.cardDiscarded)side.discard.push(id);}
    else{side.weaponSlotLocks??={};side.weaponSlotLocks[m.slot]=Math.max(side.weaponSlotLocks[m.slot]||0,plan.blockedUntilPly);}
   }
  }
 }
 if(role==='defense'){const extended=extendDefense(side,source);if(extended)characterEffectEvent(b,who,events,extended.cardId,'defense-extended',extended);}
 synchronizeRemainderSuppressions(b);
 synchronizeRevealedTraps(b,events,emit);
 return true;
}
function applyCharacterRepeat(b,who,ctx,events){
 const side=b.sides[who],c=side.commander;
 if(c&&!side.counterCharacterSuppressed&&operational(side.ships[0],characterSystem(side))&&c.repeatsRemaining>0&&c.repeatAtPly<=b.ply){
  c.repeatsRemaining--;
  applyEffect(b,who,card(c.id),c.effectSpec,ctx,events,{source:c.source,ownPartId:c.ownPartId});
 }
}
function addTemporaryGuard(side,ply,power=1){side.buffs.push({kind:'guard',power,untilPly:ply+2});}
function applyBossPassive(b,ctx,events){
 if(b.sides.B.commander?.fixed||!b.bossId||ctx.who!=='B')return;
 const side=b.sides.B,enemy=b.sides.A,n=Number(b.bossId),mother=side.ships[0];
 const note=t=>events.push(emit(b,'B','boss',t));
 if(n===1&&side.turnCount===0){addTemporaryGuard(side,b.ply);note('Gaia: prossimo attacco avversario −1 potenza');}
 if(n===2&&side.turnCount>0&&side.lastDamage>0){ctx.power++;note('Tharsis: +1 potenza');}
 if(n===3&&side.lastDamage>0){if(addWeaken(b,enemy,1,'boss-3',ctx.who,events))note('Venere: prossimo attacco avversario −1 potenza');}
 if(n===6&&ctx.cards.length>=2){addTemporaryGuard(side,b.ply);note('Tavren Qordelis, Stratega della Quarta Carta: prossimo attacco avversario −1 potenza');}
 if(n===7&&enemy.buffs.some(x=>x.kind==='jam')){ctx.power++;note('Sentinella: +1 potenza contro una flotta disturbata');}
 if(n===8&&enemy.ships[0].parts.some(p=>!p.destroyed&&p.hp<p.maxHp)){ctx.power++;note('Narevo Taqrenis, Domatore del Generatore: +1 potenza');}
 if(n===9&&side.escorts.some(e=>e.hp>1)){const e=side.escorts.find(e=>e.hp>1);e.hp--;ctx.power++;note('Ombre: scudiera −1 punto, attacco +1 potenza');}
 if(n===11&&operational(mother,'generator')){const h=heal(b,side,1);if(h)note('Idra: ripara 1 punto a '+h.name);}
 if(n===14&&side.turnCount%3===2){ctx.power+=2;note('Caos: +2 potenza');}
 if(n===17&&enemy.discard.length>=4){ctx.power++;note('Vamor Vemarquil, Sacrificatore degli Scarti: +1 potenza');}
 if(n===19){const phase=side.turnCount%3;if(phase===1){ctx.power+=2;note('Io: +2 potenza');}else if(phase===2){ctx.power--;note('Io: −1 potenza');}}
 if(n===20&&side.turnCount%2===1){addTemporaryGuard(side,b.ply);note('Vuoto: prossimo turno avversario −1 potenza');}
}
// Macchine con elemento diverso dalla madre: il Terreno potenzia
// soltanto la loro quota di potenza e non raddoppia il bonus della salva.
function terrainWeaponExtraPower(b,side,ctx,machine,power){
 const terrain=b.terrain?.id&&TERRAIN_CATALOG[b.terrain.id];
 const attackerElement=(ctx.elementalShot&&ctx.order?.elementalElement)||side.ships[0]?.element;
 if(b.ruleset!==HP_SYNC_RULESET||ctx.order?.pass||power<=0||!terrain?.attackPercent||counterSuppresses(b,side,'D19')||
  !machine.weaponElementId||machine.weaponElementId!==terrain.elementId||
  machine.weaponElementId===attackerElement)return 0;
 const key=String(terrain.code)+':'+(b.terrain.startedPly??'init')+':'+machine.id;
 side.terrainWeaponRemainders??={};
 const {bonus,remainder}=terrainWeaponAttackBonus(terrain,machine.weaponElementId,
  power,side.terrainWeaponRemainders[key]||0);
 if(remainder)side.terrainWeaponRemainders[key]=remainder;
 else delete side.terrainWeaponRemainders[key];
 return bonus;
}
function recordTerrainWeaponShare(side,ctx,machine,power,extra){
 const activeElement=(ctx.elementalShot&&ctx.order?.elementalElement)||side.ships[0]?.element;
 if(!machine.weaponElementId||machine.weaponElementId!==activeElement)
  ctx.terrainOtherElementPower=(ctx.terrainOtherElementPower||0)+power+extra;
}
// Presentation-only observation of an actually resolved numerical passive.
function recordCoordinationArsenal(b,who,events,side,machine,raw,effective){
 if(activeNumber(side)!==10||supportFactor(side)<=1||!(effective>0))return;
 const baseline=arsenalBonus({...side,counterCharacterSuppressed:true},machine,b.ply,raw);
 recordCharacterSupportBoost(b,who,events,effective,baseline,{nominalBonus:Math.max(0,Math.round(effective-baseline))});
}
function recordCoordinationBoost(b,who,events,side,raw,effective,boost){
 if(activeNumber(side)!==10||supportFactor(side)<=1||!(effective>0))return;
 const baseline=boost({...side,counterCharacterSuppressed:true},raw,b.ply);
 recordCharacterSupportBoost(b,who,events,effective,baseline,{nominalBonus:Math.max(0,Math.round(effective-baseline))});
}
// Sparo reale e indipendente, una sola volta alla risoluzione della carta.
// Nessuna aggiunta di Attacchi, slot Arma o abilità delle navicelle di supporto.
function resolveApprovedBaseWeaponShots(b,ctx,events,order){
 const side=b.sides[ctx.who],enemy=b.sides[other(ctx.who)];
 const ready=(side.machines||[]).filter(m=>(!ctx.onlyWeaponMachineId||m.id===ctx.onlyWeaponMachineId)&&m.immediateShotPly!==b.ply&&(!ctx.onlyImmediateMachine||m.id===ctx.onlyImmediateMachine)&&(!ctx.onlyVirtualWeapons||m.strategyVirtual)&&['base-shot','polarity-shot'].includes(m.damageMode)&&
  (b.robotAttackOverhaul?robotRepeatReady(m,b.ply,m.deployedPly===b.ply):m.deployedPly===b.ply)&&unitEnabled(m,b.ply)&&!unitSilenced(m,b.ply)&&
  !weaponSlotLocked(side,m.slot,b.ply));
 if(!ready.length)return null;
 const shot={damage:0,escortDamage:0,machineDamage:0,moduleDamage:0,targets:[],played:[]};
 startNebulaVolley(ctx);
 const record=hit=>{
  const kind=hit.target?.kind,unit=hit.target?.unit;
  if(!hit.damage||!kind)return;
  const field={part:'damage',escort:'escortDamage',machine:'machineDamage',module:'moduleDamage'}[kind];
  if(field)shot[field]+=hit.damage;
  shot.targets.push({kind,id:unit.id,damage:hit.damage,destroyed:unit.destroyed});
 };
 for(const machine of ready){
  if(enemy.ships[0].hp<=0||side.ships[0].hp<=0)break;
  ctx.activeWeaponMachineId=machine.id;
  const polar=machine.damageMode==='polarity-shot';
  const chooseTarget=()=>{
   const guards=protectingFleetUnits(enemy,b.ply);
   const selected=selectedEnemyTarget(enemy,order,b.ply);
   return polar?selectedEnemyTarget(enemy,{targetKind:'part',targetId:'weapons'},b.ply):
    selected&&(!guards.length||!['part','module'].includes(selected.kind))?selected:
    guards.length?{kind:guards[0].kind,unit:guards[0].unit}:
    selectedEnemyTarget(enemy,{targetKind:'part',targetId:'weapons'},b.ply);
  };
  const target=chooseTarget();
  const printed=shadowBaseMachine(machine,b.strategicNoDeterioration);
  const nominal=b.robotAttackOverhaul?robotNominalForTurn(machine,b.ply,Number(printed.baseDamage)||0):Number(printed.baseDamage)||0;
  const effective=arsenalBonus(side,printed,b.ply,nominal);
  const blocked=side.fireBlocked||side.fireDisabledUntil>b.ply;
  if(target&&effective>0&&!blocked)recordCoordinationArsenal(b,ctx.who,events,side,printed,nominal,effective);
  const old=ctx.attackElement;ctx.attackElement=machine.weaponElementId;
  const previousVisualSource=ctx.visualWeaponCardId;
  if (printed!==machine) ctx.visualWeaponCardId=machine.sourceCardId;
  // Optional pilot: these simple cards have truly independent hits, with a
  // fresh legal target and one ordinary defence/reaction decision per hit.
  // Pre-defence nominal and modified power are distributed once, never re-scaled.
  if(b.robotIndependentHits&&!polar&&robotIndependentHitProposal(machine.sourceCardId)){
   const parts=robotIndependentHitParts(machine.sourceCardId,nominal,effective),impacts=[];
   for(const part of parts){
    if(enemy.ships[0].hp<=0||side.ships[0].hp<=0)break;
    const selected=chooseTarget();
    const canFire=!!selected&&part.appliedPower>0&&!side.fireBlocked&&!(side.fireDisabledUntil>b.ply)&&
     unitEnabled(machine,b.ply)&&!unitSilenced(machine,b.ply)&&!weaponSlotLocked(side,machine.slot,b.ply);
    const eventStart=events.length;
    const hit=canFire?linceHit(b,ctx,events,selected,part.appliedPower,machine.sourceCardId,order,false,0):{damage:0,target:selected};
    record(hit);
    const kind=hit.target?.kind,unit=hit.target?.unit,actual=hit.damage||0;
    const counterStopped=actual===0&&events.slice(eventStart).some(e=>e.kind==='counter-effect'&&
     e.phase==='reveal'&&e.family==='T02'&&e.action==='first-absorption'&&e.amount>0);
    impacts.push({index:part.index,nominalDamage:part.nominalDamage,appliedPower:part.appliedPower,
     actualDamage:actual,targetKind:kind||null,targetId:unit?.id||null,projectileEmitted:canFire,
     defenseBlocked:canFire&&(!!hit.blocked||counterStopped),destroyed:kind==='part'?enemy.ships[0].hp<=0:!!unit?.destroyed});
   }
   if(printed!==machine)ctx.visualWeaponCardId=previousVisualSource;
   ctx.attackElement=old;
   if(machine.deployedPly===b.ply)shot.played.push(machine.sourceCardId);
   const actual=impacts.reduce((n,h)=>n+h.actualDamage,0);
   events.push(emit(b,ctx.who,'weapon-multi-shot',machine.name+' · '+actual+' HP',{
    cardId:machine.sourceCardId,machineId:machine.id,machineSlot:machine.slot,elementId:machine.weaponElementId,
    independentOverhaul:true,plannedHitCount:parts.length,hitCount:impacts.length,impacts,actualDamage:actual,
    nominalDamage:impacts.reduce((n,h)=>n+h.nominalDamage,0),appliedPower:impacts.reduce((n,h)=>n+h.appliedPower,0),
    repeatTurn:machine.deployedPly!==b.ply
   }));
   continue;
  }
  const hit=!target||!effective||blocked?{damage:0,target,blocked:true}:
   linceHit(b,ctx,events,target,effective,machine.sourceCardId,order,polar,0);
  if(printed!==machine)ctx.visualWeaponCardId=previousVisualSource;
  record(hit);
  const prior=enemy.cryoCrystal;
  const matched=polar&&prior&&prior.owner===ctx.who&&
   prior.polarity!==machine.crystalPolarity&&prior.expiresPly>b.ply;
  const blockedCombo=matched&&comboSuppressed(b,ctx.who);
  if(blockedCombo&&hit.damage&&hit.target?.kind==='part')recordComboSuppression(b,ctx,events,emit,machine,side.machines.find(x=>x.sourceCardId===prior.cardId)||{cardId:prior.cardId},'cryo-crystal');
  const opposed=matched&&!blockedCombo;
  let combo=0;
  if(polar){
   if(opposed){
    enemy.cryoCrystal=null;
    if(hit.damage&&hit.target?.kind==='part'){
     const fx=linceHit(b,ctx,events,hit.target,Math.round(machine.comboBonus*(machine.holoMultiplier??1)),
      machine.sourceCardId,order,true,0);
     record(fx);combo=fx.damage||0;
    }
   }else if(!blockedCombo&&hit.damage&&hit.target?.kind==='part'){
    enemy.cryoCrystal={owner:ctx.who,polarity:machine.crystalPolarity,
     cardId:machine.sourceCardId,appliedPly:b.ply,expiresPly:b.ply+3};
   }
  }
  ctx.attackElement=old;
  if(machine.deployedPly===b.ply)shot.played.push(machine.sourceCardId);
  const kind=hit.target?.kind,unit=hit.target?.unit;
  events.push(emit(b,ctx.who,polar?'weapon-cryo-shot':'weapon-base-shot',
   machine.name+' · '+((hit.damage||0)+combo)+' HP',{
    cardId:machine.sourceCardId,machineId:machine.id,machineSlot:machine.slot,
    nominalDamage:nominal,appliedPower:effective,actualDamage:(hit.damage||0)+combo,
    projectileEmitted:!!target&&effective>0&&!blocked,
    comboTriggered:!!opposed&&!!hit.damage,comboNominalDamage:opposed?machine.comboBonus:0,
    comboActualDamage:combo,crystalPolarity:polar?machine.crystalPolarity:null,
    elementId:machine.weaponElementId,targetKind:kind||null,targetId:unit?.id||null,
    destroyed:kind==='part'?enemy.ships[0].hp<=0:!!unit?.destroyed,defenseBlocked:!!target&&effective>0&&!blocked&&!!hit.blocked,blocked:!hit.damage&&!combo
   }));
  if(polar){
   // I due dardi sono scartati subito; il cristallo è uno stato distinto.
   if(!machine.cardDiscarded)side.discard.push(machine.sourceCardId);
   machine.cardDiscarded=true;
   side.machines=side.machines.filter(m=>m.id!==machine.id);
  }
 }
 return shot;
}

// Le Armi pluricolpo usano gli HP reali; ogni proiettile attraversa la normale
// pipeline Difese/Trappole/affinità. Le Energie sono CONTATE, non consumate.
function resolveMultiWeaponShots(b,ctx,events,order){
 const side=b.sides[ctx.who],enemy=b.sides[other(ctx.who)];
 const modes=['double-shot','repeat-shot','sweep-shot','energy-burst-shot'];
 const ready=(side.machines||[]).filter(m=>(!ctx.onlyWeaponMachineId||m.id===ctx.onlyWeaponMachineId)&&m.immediateShotPly!==b.ply&&(!ctx.onlyImmediateMachine||m.id===ctx.onlyImmediateMachine)&&(!ctx.onlyVirtualWeapons||m.strategyVirtual)&&modes.includes(m.damageMode)&&
  unitEnabled(m,b.ply)&&!unitSilenced(m,b.ply)&&!weaponSlotLocked(side,m.slot,b.ply)&&
  (b.robotAttackOverhaul?robotRepeatReady(m,b.ply,m.deployedPly===b.ply||m.damageMode==='repeat-shot'&&m.deployedPly===b.ply-2):(m.deployedPly===b.ply||m.damageMode==='repeat-shot'&&m.deployedPly===b.ply-2)));
 if(!ready.length)return null;
 const shot={damage:0,escortDamage:0,machineDamage:0,moduleDamage:0,targets:[],played:[]};
 const motherTarget=()=>selectedEnemyTarget(enemy,{targetKind:'part',targetId:'weapons'},b.ply);
 const chosenTarget=()=>{
  const guards=protectingFleetUnits(enemy,b.ply);
  const selected=selectedEnemyTarget(enemy,order,b.ply);
  return selected&&(!guards.length||!['part','module'].includes(selected.kind))?selected:
   guards.length?{kind:guards[0].kind,unit:guards[0].unit}:motherTarget();
 };
 for(const m of ready){
  if(enemy.ships[0].hp<=0||side.ships[0].hp<=0)break;
  ctx.activeWeaponMachineId=m.id;
  const energ=(side.energyPile||[]).filter(entry=>matchingPhysicalEnergyCharges(entry,m.weaponElementId)>0).length;
  const extras=m.damageMode==='energy-burst-shot'?Math.min(m.maxExtraShots,energ):0;
  const targets=m.damageMode==='sweep-shot'?
   [...hologramCombatEscorts(enemy,b.ply).filter(unitAlive).map(unit=>({kind:'escort',unit})),
    ...(motherTarget()?[motherTarget()]:[])]:
   Array(m.damageMode==='double-shot'?m.shotCount:1+extras).fill(null);
  const impacts=[];
  for(let n=0;n<targets.length;n++){
   if(enemy.ships[0].hp<=0||side.ships[0].hp<=0)break;
   const target=targets[n]||chosenTarget();
   if(!target)continue;
   const rawOriginal=n>0&&m.damageMode==='energy-burst-shot'?m.extraDamage:m.baseDamage;
   const raw=b.robotAttackOverhaul?robotNominalForTurn(m,b.ply,rawOriginal):rawOriginal;
   const power=arsenalBonus(side,m,b.ply,raw);
   if(power>0&&!side.fireBlocked&&!(side.fireDisabledUntil>b.ply))recordCoordinationArsenal(b,ctx.who,events,side,m,raw,power);
   const bypass=m.damageMode==='sweep-shot'&&target.kind==='part';
   const prior=ctx.attackElement;ctx.attackElement=m.weaponElementId;
   const hit=side.fireBlocked||side.fireDisabledUntil>b.ply||!power?
    {damage:0,target}:linceHit(b,ctx,events,target,power,m.sourceCardId,order,bypass,0);
   ctx.attackElement=prior;
   const kind=hit.target?.kind,unit=hit.target?.unit;
   if(hit.damage&&kind){
    const field={part:'damage',escort:'escortDamage',machine:'machineDamage',module:'moduleDamage'}[kind];
    if(field)shot[field]+=hit.damage;
    shot.targets.push({kind,id:unit.id,damage:hit.damage,destroyed:unit.destroyed});
   }
   impacts.push({index:n+1,nominalDamage:raw,appliedPower:power,
    projectileEmitted:!side.fireBlocked&&!(side.fireDisabledUntil>b.ply)&&power>0,
    defenseBlocked:!!hit.blocked,destroyed:kind==='part'?enemy.ships[0].hp<=0:!!unit?.destroyed,
    actualDamage:hit.damage||0,targetKind:kind||null,targetId:unit?.id||null});
  }
  if(m.deployedPly===b.ply)shot.played.push(m.sourceCardId);
  const actual=impacts.reduce((s,i)=>s+i.actualDamage,0);
  events.push(emit(b,ctx.who,'weapon-multi-shot',m.name+' · '+actual+' HP',{
   cardId:m.sourceCardId,machineId:m.id,machineSlot:m.slot,
   hitCount:impacts.length,impacts,actualDamage:actual,
   elementId:m.weaponElementId,energyCardsSeen:energ,
   energyCardsConsumed:0,repeatTurn:m.damageMode==='repeat-shot'&&m.deployedPly!==b.ply
  }));
 }
 return shot;
}

// Motore degli effetti con valori esplicitamente decisi. Un colpo significa
// un evento HP, con Difese/Trappole e affinità per ogni bersaglio distinto.
// Dove il consumo Energia non è stabilito, la carta legge le cariche senza
// sottrarle: l'inventario non deve cambiare per un costo non approvato.
// Combo Robot Attack: same-ply matching, one payout per pair, normal impact pipeline.
function comboSuspendOne(b,who,cardId,events,temporary=false){
 const foe=b.sides[other(who)],entry=foe.defenses.find(d=>!d.hidden&&(d.untilPly==null||d.untilPly>b.ply));
 if(!entry)return null;
 const protections=foe.protections.filter(x=>x.source===entry.source),reactions=foe.reactions.filter(x=>x.source===entry.source);
 const original=temporary?{defenses:[...foe.defenses],protections:[...foe.protections],reactions:[...foe.reactions]}:null;
 foe.defenses=foe.defenses.filter(x=>x!==entry);foe.protections=foe.protections.filter(x=>x.source!==entry.source);
 foe.reactions=foe.reactions.filter(x=>x.source!==entry.source);foe.defenseSlots=foe.defenses.map(d=>d.id);
 synchronizeRemainderSuppressions(b);
 const data={zone:'defenses',cards:[entry],protections,reactions,sourceCardId:cardId,originActor:who,returnAtPly:b.ply+2,suspendedAtPly:b.ply};
 if(!temporary)(foe.strategySuspensions??=[]).push(data);else data.original=original;
 events.push(emit(b,who,'robot-combo-status','Counter sospesa',{cardId,defenseCardId:entry.id}));
 return data;
}
function comboRestoreTemporary(b,who,data){
 if(!data)return;
 const foe=b.sides[other(who)];
 const restore=(current,removed,original)=>{for(const entry of removed){
   if(current.includes(entry)||(entry.untilPly!=null&&entry.untilPly<=b.ply))continue;
   const pos=original.indexOf(entry),next=original.slice(pos+1).find(x=>current.includes(x));
   if(next)current.splice(current.indexOf(next),0,entry);else current.push(entry);
  }};
 restore(foe.defenses,data.cards,data.original.defenses);restore(foe.protections,data.protections,data.original.protections);restore(foe.reactions,data.reactions,data.original.reactions);
 foe.defenseSlots=foe.defenses.map(d=>d.id);synchronizeRemainderSuppressions(b);
}
function resolveElementalComboMachine(b,ctx,events,order,machine,shot){
 const side=b.sides[ctx.who],foe=b.sides[other(ctx.who)],p=robotComboPairFor(machine.sourceCardId);
 if(!p||machine.comboActionPly===b.ply)return;
 const c=ROBOT_COMBO_BY_ID[machine.sourceCardId];
 const mate=side.machines.find(m=>m.sourceCardId===c.comboMateId&&m.id!==machine.id&&m.deployedPly===b.ply&&unitAlive(m)&&unitEnabled(m,b.ply)&&!unitSilenced(m,b.ply)&&!weaponSlotLocked(side,m.slot,b.ply));
 const matched=!!mate&&(p.mode==='symbiosis'||mate.comboSoloPly===b.ply)&&mate.comboPairPly!==b.ply&&machine.comboPairPly!==b.ply&&!ctx.onlyVirtualWeapons;
 const blocked=matched&&comboSuppressed(b,ctx.who);
 if(blocked)recordComboSuppression(b,ctx,events,emit,machine,mate,'elemental-combo');
 const guards=protectingFleetUnits(foe,b.ply),selected=selectedEnemyTarget(foe,order,b.ply);
 const primary=selected&&(!guards.length||!['part','module'].includes(selected.kind))?selected:guards.length?{kind:guards[0].kind,unit:guards[0].unit}:selected;
 const mother=motherPart(foe.ships[0],'weapons');
 const all=[...hologramCombatEscorts(foe,b.ply).filter(unitAlive).map(unit=>({kind:'escort',unit})),...(mother&&foe.ships[0].hp>0?[{kind:'part',unit:mother}]:[])];
 if(primary&&!all.some(t=>t.kind===primary.kind&&t.unit.id===primary.unit.id))all.push(primary);
 const planArgs={target:primary?{kind:primary.kind,id:primary.unit.id}:null,targets:all.map(t=>({kind:t.kind,id:t.unit.id,hp:t.kind==='part'?foe.ships[0].hp:t.unit.hp})),matched,suppressed:blocked};
 let plan=planRobotComboVolley(machine.sourceCardId,planArgs);
 if(plan.ok&&plan.combo&&p.cost>0){
  const contributions=[];
  const charged=!side.fireBlocked&&!(side.fireDisabledUntil>b.ply)&&!energyLocked(b,ctx.who)&&standalonePhysicalCharges(side,p.costElement,expansionHooks())>=p.cost&&spendStandalonePhysicalEnergy(side,p.costElement,p.cost,expansionHooks(),{contributions});
  if(charged)events.push(emit(b,ctx.who,'robot-combo-cost','Energia per '+p.name,{cardId:c.id,pairId:p.id,energyElement:p.costElement,energyCost:p.cost,energyContributions:contributions}));
  else{
   events.push(emit(b,ctx.who,'robot-combo-unavailable','Bonus non attivato: Energia fisica insufficiente o bloccata',{cardId:c.id,pairId:p.id,reason:'energy'}));
   plan=planRobotComboVolley(machine.sourceCardId,{...planArgs,suppressed:true});
  }
 }
 machine.comboActionPly=b.ply;
 if(matched){machine.comboPairPly=b.ply;mate.comboPairPly=b.ply;if(p.mode==='symbiosis')mate.comboActionPly=b.ply;}
 if(!plan.ok){events.push(emit(b,ctx.who,'robot-combo-unavailable','Robot Combo non attivata',{cardId:c.id,reason:plan.reason}));return;}
 const impacts=[],affected=[];
 let temporarily=null;
 try{
  if(plan.combo&&p.effect==='cancelDefense'&&!side.fireBlocked&&!(side.fireDisabledUntil>b.ply))temporarily=comboSuspendOne(b,ctx.who,c.id,events,true);
  for(const h of plan.hits){
   if(foe.ships[0].hp<=0||side.ships[0].hp<=0)break;
   const t=all.find(t=>t.kind===h.targetKind&&t.unit.id===h.targetId);
   if(!t||!unitAlive(t.unit))continue;
   const raw=h.damage,power=arsenalBonus(side,machine,b.ply,raw),prior=ctx.attackElement;
   ctx.activeWeaponMachineId=machine.id;ctx.attackElement=h.elementId;
   let hit;try{hit=side.fireBlocked||side.fireDisabledUntil>b.ply||!power?{damage:0,target:t}:linceHit(b,ctx,events,t,power,c.id,order,h.bypass);}
   finally{ctx.attackElement=prior;}
   if(h.phase==='solo'&&power>0&&!side.fireBlocked&&!(side.fireDisabledUntil>b.ply))machine.comboSoloPly=b.ply;
   const kind=hit.target?.kind,unit=hit.target?.unit,damage=hit.damage||0;
   if(damage&&kind){
    const field={part:'damage',escort:'escortDamage',machine:'machineDamage',module:'moduleDamage'}[kind];
    if(field)shot[field]+=damage;
    shot.targets.push({kind,id:unit.id,damage,destroyed:unit.destroyed});
    if(h.phase==='combo')affected.push({kind,unit});
   }
   impacts.push({shot:impacts.length+1,actualDamage:damage,nominalDamage:raw,appliedPower:power,targetKind:kind,targetId:unit?.id,destroyed:kind==='part'?foe.ships[0].hp<=0:!!unit?.destroyed,projectileEmitted:power>0&&!side.fireBlocked&&!(side.fireDisabledUntil>b.ply),defenseBlocked:!!hit.blocked,phase:h.phase,elementId:h.elementId});
  }
 }finally{comboRestoreTemporary(b,ctx.who,temporarily);}
 if(plan.combo&&affected.length){
  const effect=p.effect;
  if(effect==='burn'||effect==='areaBurn'){
   for(const t of affected.filter((t,i,a)=>a.findIndex(x=>x.kind===t.kind&&x.unit.id===t.unit.id)===i)){
    (foe.robotComboBurns??=[]).push({kind:t.kind,id:t.unit.id,damage:p.burnDamage,remaining:p.burnTurns,cardId:c.id,actor:ctx.who,nextPly:b.ply+1});
   }
  }else if(effect==='freezeSlot'){
   const slot=availableWeaponSlots(foe,b.ply)[0];
   if(slot!==undefined){foe.weaponSlotLocks??={};foe.weaponSlotLocks[slot]=b.ply+2;foe.comboFrozenSlots??={};foe.comboFrozenSlots[slot]=b.ply+2;events.push(emit(b,ctx.who,'robot-combo-slot-frozen','Gabbia di Brina: slot congelato',{cardId:c.id,pairId:p.id,machineSlot:slot,targetWho:other(ctx.who),untilPly:b.ply+2}));}
  }else if(effect==='shield'){
   const target=[side.ships[0],...side.escorts.filter(unitAlive)].sort((a,z)=>a.hp/a.maxHp-z.hp/z.maxHp)[0];
   target.robotComboShield={amount:p.shieldHp,untilPly:b.ply+2,cardId:c.id};
   events.push(emit(b,ctx.who,'robot-combo-shield','Scudo '+p.shieldHp+' HP',{cardId:c.id,pairId:p.id,targetKind:target===side.ships[0]?'part':'escort',targetId:target===side.ships[0]?'weapons':target.id,amount:p.shieldHp,untilPly:b.ply+2}));
  }else if(effect==='suppressDefense'||effect==='weakenDefense')comboSuspendOne(b,ctx.who,c.id,events);
  else if(effect==='disableSupport'){
   const unit=affected.find(t=>t.kind==='escort'&&unitAlive(t.unit))?.unit;
   if(unit)unit.silencedUntilPly=Math.max(unit.silencedUntilPly||0,b.ply+2);
  }else if(effect==='energyDrain'){
   // Only actual physical cards, not a manufactured energy resource.
   const removed=(foe.energyPile||[]).splice(0,p.energyDrain);
   for(const item of removed){const id=typeof item==='string'?item:item.id,remaining=typeof item==='string'?1:item.remaining;
    const byElement={};if(item?.types){for(const e of item.types)byElement[e]=(byElement[e]||0)+1;}
    else{const e=item.elementId||card(id)?.effectSpec?.elementId;if(e)byElement[e]=remaining;}
    for(const [e,n] of Object.entries(byElement)){foe.elementalCharges[e]=Math.max(0,(foe.elementalCharges[e]||0)-n);if(!foe.elementalCharges[e])delete foe.elementalCharges[e];}
    foe.discard.push(id);}
  }
  events.push(emit(b,ctx.who,'robot-combo-status',p.name+' · '+effect,{cardId:c.id,pairId:p.id,effect}));
 }
 if(machine.deployedPly===b.ply)shot.played.push(c.id);
 events.push(emit(b,ctx.who,'weapon-designed-shot',machine.name+' · '+p.name,{cardId:c.id,machineId:machine.id,machineSlot:machine.slot,pattern:'elemental-combo',pairId:p.id,comboElementId:p.comboElementId,combo:plan.combo,actualDamage:impacts.reduce((n,h)=>n+h.actualDamage,0),hitCount:impacts.length,impacts}));
}
function tickElementalComboBurns(b,events){
 const who=b.turn,side=b.sides[who];
 if(!side.robotComboBurns?.length)return;
 side.robotComboBurns=(side.robotComboBurns||[]).filter(burn=>{
  if(burn.remaining<=0)return false;if(b.ply<burn.nextPly)return true;
  // A part-target hit burns the Mother HP pool, not the virtual aim component.
  const unit=burn.kind==='part'?side.ships[0]:burn.kind==='escort'?side.escorts.find(e=>e.id===burn.id):burn.kind==='machine'?side.machines.find(e=>e.id===burn.id):null;
  if(!unit||side.ships[0].hp<=0||burn.kind!=='part'&&!unitAlive(unit))return false;
  const damage=damageFleetUnit(side,burn.kind,unit,burn.damage,b.ply,null,{b,events,who});
  burn.remaining--;burn.nextPly=b.ply+2;
  events.push(emit(b,burn.actor,'robot-combo-burn','Bruciatura combo: '+damage+' HP',{cardId:burn.cardId,targetKind:burn.kind,targetId:burn.id,actualDamage:damage}));
  return burn.remaining>0;
 });
}
function expansionHooks(){return {waterHidden,availableFleetTargets,protectingFleetUnits,selectedEnemyTarget,unitEnabled,unitSilenced,weaponSlotLocked,startNebulaVolley,arsenalBonus,linceHit,spendElementalEnergy,chargedElementalEnergy,matchingPhysicalEnergyCharges,card,emit,energyLocked,
 terrainElement:b=>TERRAIN_CATALOG[b.terrain?.id]?.elementId??b.terrain?.elementId,
 activeCharacter:(side,ply)=>!side.counterCharacterSuppressed&&!!side.commander?.id&&side.commander.untilPly>ply&&operational(side.ships[0],characterSystem(side)),
 healUnit:(b,side,unit,amount)=>{if(b.terrain?.id==='T08'&&!terrainImmunity(side,b.ply))return 0;const actual=Math.min(amount,unit.maxHp-unit.hp);unit.hp+=actual;if(actual>0)arkMarkRepair(b,side,unit===side.ships[0]?'mother':'escort',actual);return actual;}
};}
function resolveDesignedWeaponShots(b,ctx,events,order){
 const expansion=ctx.onlyComboPair?null:resolveExpansionWeapons(b,ctx,events,order,expansionHooks());
 const legacy=resolveLegacyDesignedWeaponShots(b,ctx,events,order);
 return expansion?mergeFalcoShots(expansion,legacy):legacy;
}
function resolveLegacyDesignedWeaponShots(b,ctx,events,order){
 const side=b.sides[ctx.who],enemy=b.sides[other(ctx.who)];
 const ready=(side.machines||[]).filter(m=>(!ctx.onlyWeaponMachineId||m.id===ctx.onlyWeaponMachineId)&&m.immediateShotPly!==b.ply&&(!ctx.onlyImmediateMachine||m.id===ctx.onlyImmediateMachine)&&(!ctx.onlyVirtualWeapons||m.strategyVirtual)&&(!ctx.onlyComboPair||m.weaponProfile?.comboPairId===ctx.onlyComboPair)&&m.damageMode==='designed-shot'&&
  !m.weaponProfile?.expansion&&!m.weaponProfile?.provisional&&!m.weaponProfile?.nextBalanced&&unitEnabled(m,b.ply)&&
  !unitSilenced(m,b.ply)&&!weaponSlotLocked(side,m.slot,b.ply)&&
  (b.robotAttackOverhaul?robotRepeatReady(m,b.ply,(m.deployedPly===b.ply||m.weaponProfile?.pattern==='repeat'&&m.deployedPly===b.ply-2||m.weaponProfile?.pattern==='magma-mortar'&&weaponFiresOnOwnTurn(m.deployedPly,b.ply,3))):(m.deployedPly===b.ply||m.weaponProfile?.pattern==='repeat'&&m.deployedPly===b.ply-2||m.weaponProfile?.pattern==='magma-mortar'&&weaponFiresOnOwnTurn(m.deployedPly,b.ply,3))));
 if(!ready.length)return null;
 startNebulaVolley(ctx);
 const shot={damage:0,escortDamage:0,machineDamage:0,moduleDamage:0,
  targets:[],played:[]};
 const energyUnits=(element,physical=true)=>{
  const matching=(side.energyPile||[]).filter(entry=>matchingPhysicalEnergyCharges(entry,element)>0);
  return physical?matching.length:matching.reduce((n,e)=>n+matchingPhysicalEnergyCharges(e,element),0);
 };
 const allTargets=()=>[...hologramCombatEscorts(enemy,b.ply).filter(unitAlive)
  .map(unit=>({kind:'escort',unit})),
  ...((enemy.ships[0]?.hp||0)>0&&motherPart(enemy.ships[0],'weapons')?
   [{kind:'part',unit:motherPart(enemy.ships[0],'weapons')}]:[])];
 const ordinaryTarget=()=>{
  const guards=protectingFleetUnits(enemy,b.ply);
  const selected=selectedEnemyTarget(enemy,order,b.ply);
  if(selected&&(!guards.length||!['part','module'].includes(selected.kind)))return selected;
  if(guards.length)return {kind:guards[0].kind,unit:guards[0].unit};
  return selectedEnemyTarget(enemy,{targetKind:'part',targetId:'weapons'},b.ply);
 };
 for(const machine of ready){
  if(enemy.ships[0].hp<=0||side.ships[0].hp<=0)break;
  ctx.activeWeaponMachineId=machine.id;
  if(machine.weaponProfile?.pattern==='elemental-combo'){resolveElementalComboMachine(b,ctx,events,order,machine,shot);continue;}
  const p=machine.weaponProfile,pattern=p?.pattern,energy=energyUnits(machine.weaponElementId),
   charges=energyUnits(machine.weaponElementId,false),
   energyCostPerTier=p?.energyCostPerTier??card(machine.sourceCardId)?.effectSpec?.weaponProfile?.energyCostPerTier??0,
   paidTier=pattern==='energy-tier'&&energyCostPerTier>0,
   tier=Math.min(2,paidTier?Math.floor(Math.min(charges,chargedElementalEnergy(side,machine.weaponElementId))/energyCostPerTier):energy),
   impacts=[];
  let energyConsumed=0,paidEnergyContributions=[];
  if(!p)continue;
  // Fissare la modalità prima dell'eventuale rimozione: non sommare il
  // bonus senza Difese al bypass/rimozione nello stesso attacco.
  const inductionDefenses=pattern==='induction'?enemy.defenses.filter(d=>!d.hidden&&d.id&&d.source&&(d.remaining==null||d.remaining>0)&&(d.untilPly==null||d.untilPly>b.ply)):[];
  const inductionMode=pattern!=='induction'?null:inductionDefenses.length?'defense':energy?'boost':'base';
  const inductionBonusPercent=inductionMode==='boost'?(energy>=2?p.noDefenseBonusTwoPercent:p.noDefenseBonusOnePercent)||0:0;
  const motherHp=side.ships[0].hp,motherMax=Math.max(1,side.ships[0].maxHp);
  const commander=side.commander?.id&&card(side.commander.id);
  const charActive=!side.counterCharacterSuppressed&&commander&&side.commander.untilPly>b.ply&&
   (commander.name||commander.nome||'').toLowerCase().includes((p.characterName||'').toLowerCase());
  const extra=pattern==='energy-charge-burst'?Math.min(p.maxBonus,charges):0;
  let planned=[];
  if(pattern==='magma-mortar')planned=planMagmaMortar(side,p);
  else if(pattern==='ice-needle')planned=planIceNeedle(enemy.escorts,
   motherPart(enemy.ships[0],'weapons'),
   TERRAIN_CATALOG[b.terrain?.id]?.elementId==='cryogenic',
   p.supportDamage,p.terrainSupportDamage);
  else if(pattern==='sweep')planned=allTargets().map(target=>({target,base:p.baseDamage,ignoreCover:target.kind==='part'}));
  else if(pattern==='multi'||pattern==='spread'){
   const targets=pattern==='spread'?allTargets():[];
   planned=Array.from({length:p.shots},(_,i)=>({
    target:pattern==='spread'&&targets.length?targets[i%targets.length]:null,base:p.baseDamage,
    ignoreCover:pattern==='spread'&&targets[i%targets.length]?.kind==='part'
   }));
  }else if(pattern==='energy-fan'){
   const count=Math.min(3,1+tier),targets=allTargets();
   planned=targets.slice(0,count).map(target=>({target,base:p.damages[tier],
    ignoreCover:target.kind==='part'}));
   if(!planned.length)planned=[{base:p.damages[tier]}];
  }else if(pattern==='energy-charge-burst'){
   // Il Compressore somma le cariche disponibili prima della risoluzione:
   // un solo impatto, una sola verifica Difesa e nessun consumo di Energia.
   planned=[{base:p.baseDamage+extra*p.bonusDamage}];
  }else{
   let base=p.baseDamage||0;
   if(pattern==='energy-tier')base=p.damages[tier];
   if(pattern==='character'&&charActive)base=Math.round(base*(1+p.bonusPercent/100));
   if(pattern==='character-health'&&charActive){
    const lost=100*(1-motherHp/motherMax);
    base=p.damages[lost>=50?2:lost>=25?1:0];
   }
   if(pattern==='character-health'&&!charActive)base=p.damages[0];
   if(pattern==='percent')base=0;
   if(pattern==='induction'&&inductionBonusPercent)base=Math.round(base*(1+inductionBonusPercent/100));
   planned=[{base}];
  }
  for(let n=0;n<planned.length;n++){
   if(enemy.ships[0].hp<=0||side.ships[0].hp<=0)break;
   const target=planned[n].target||ordinaryTarget();
   if(!target||!unitAlive(target.unit))continue;
   if(planned[n].usesMagmaEnergy&&!consumeMortarEnergy(side,p.ammoMode))continue;
   let raw=planned[n].base;
   if(pattern==='percent'){
    // In modalità HP il vitale weapons è il punto di mira, non la barra madre.
    const hpMax=target.kind==='part'?enemy.ships[0].maxHp:target.unit.maxHp;
    raw=Math.max(1,Math.round(hpMax*p.damagePercent/100));
   }
   if(pattern==='target-dependent')raw=target.kind==='part'?p.motherDamage:p.supportDamage;
   if(b.robotAttackOverhaul)raw=robotNominalForTurn(machine,b.ply,raw);
   const power=arsenalBonus(side,machine,b.ply,raw);
   const ignoreCover=!!planned[n].ignoreCover;
   // Il Condensatore paga una volta per il colpo realmente lanciato, anche
   // se una Difesa lo ferma. Nessuna spesa se il fuoco o il bersaglio manca.
   if(paidTier&&tier>0&&!energyConsumed&&!side.fireBlocked&&!(side.fireDisabledUntil>b.ply)&&power>0){
    const cost=tier*energyCostPerTier;
    const contributions=weaponEnergyContributions(side,machine.weaponElementId,{cost},card);
    if(!spendElementalEnergy(side,machine.weaponElementId,cost))continue;
    energyConsumed=cost;paidEnergyContributions=contributions;
   }
   // Frantumatore: una Energia supera una Difesa, due ne smontano una.
   // Non si attraversa la copertura di un supporto e non si spendono Energie
   // finché il loro costo preciso non viene deliberato.
   if(inductionMode==='defense'&&energy>=2&&!side.fireBlocked&&!(side.fireDisabledUntil>b.ply)&&power>0){
    const defense=inductionDefenses.find(d=>enemy.defenses.includes(d));
    if(defense){const defenseSource=defense.source;discardDefense(enemy,defense.source);
     events.push(emit(b,ctx.who,'weapon-break-defense',
      machine.name+' distrugge una Difesa attiva',{cardId:machine.sourceCardId,
      defenseCardId:defense.id,defenseSource,targetKind:target.kind}));}
   }
   const piercing=inductionMode==='defense'&&energy>=1;
   const previousPreserve=ctx.preserveBypassedDefense;ctx.preserveBypassedDefense=pattern==='induction'&&piercing;
   const previousNebulaPierce=ctx.nebulaPierceLeft||0;
   const previousIcePierce=ctx.iceNeedlePiercing||false;
   if(planned[n].ignoreOrdinaryDefenses)ctx.iceNeedlePiercing=true;
   if(piercing&&['escort','machine'].includes(target.kind))ctx.nebulaPierceLeft=1;
   const priorElement=ctx.attackElement;ctx.attackElement=machine.weaponElementId;
   if(power>0&&!side.fireBlocked&&!(side.fireDisabledUntil>b.ply))recordCoordinationArsenal(b,ctx.who,events,side,machine,raw,power);
   const hit=side.fireBlocked||side.fireDisabledUntil>b.ply||!power?{damage:0,target}:
    linceHit(b,ctx,events,target,power,machine.sourceCardId,order,ignoreCover,
     planned[n].ignoreOrdinaryDefenses?99:piercing&&target.kind==='part'?1:0);
   ctx.preserveBypassedDefense=previousPreserve;
   ctx.nebulaPierceLeft=previousNebulaPierce;
   ctx.iceNeedlePiercing=previousIcePierce;
   ctx.attackElement=priorElement;
   const kind=hit.target?.kind,unit=hit.target?.unit;
   if(hit.damage&&kind){
    const field={part:'damage',escort:'escortDamage',machine:'machineDamage',
     module:'moduleDamage'}[kind];
    if(field)shot[field]+=hit.damage;
    shot.targets.push({kind,id:unit.id,damage:hit.damage,destroyed:unit.destroyed});
   }
   impacts.push({shot:n+1,nominalDamage:raw,appliedPower:power,actualDamage:hit.damage||0,projectileEmitted:!side.fireBlocked&&!(side.fireDisabledUntil>b.ply)&&power>0,defenseBlocked:!!hit.blocked,destroyed:kind==='part'?enemy.ships[0].hp<=0:!!unit?.destroyed,
    targetKind:kind||null,targetId:unit?.id||null});
   if(pattern==='weapon-slot-freeze'&&hit.damage>0){
    const requested=ctx.order?.weaponFreezeSlot;
    const preferred=Number.isInteger(requested)&&requested>=0&&requested<=1?requested:null;
    const occupied=(enemy.machines||[]).find(m=>unitAlive(m)&&!weaponSlotLocked(enemy,m.slot,b.ply));
    const freezeSlot=preferred??occupied?.slot??[0,1].find(i=>!weaponSlotLocked(enemy,i,b.ply))??0;
    enemy.weaponSlotLocks??={};
    enemy.weaponSlotLocks[freezeSlot]=Math.max(enemy.weaponSlotLocks[freezeSlot]||0,
     b.ply+2*p.freezeTurns);
    events.push(emit(b,ctx.who,'weapon-slot-frozen',
     machine.name+' · slot Robot Attack '+(freezeSlot+1)+' congelato per un turno',
     {cardId:machine.sourceCardId,machineSlot:freezeSlot,
      untilPly:enemy.weaponSlotLocks[freezeSlot],actualDamage:hit.damage}));
   }
  }
  if(machine.deployedPly===b.ply)shot.played.push(machine.sourceCardId);
  const actual=impacts.reduce((n,h)=>n+h.actualDamage,0);
  events.push(emit(b,ctx.who,'weapon-designed-shot',machine.name+' · '+actual+' HP',{
   cardId:machine.sourceCardId,machineId:machine.id,machineSlot:machine.slot,
   pattern,hitCount:impacts.length,impacts,actualDamage:actual,
   ...(pattern==='character'?{characterBonusActive:!!charActive,characterBonusPercent:p.bonusPercent||0,characterCardId:charActive?commander.id:null}:{}),
   ...(pattern==='character-health'&&charActive?{characterCardId:commander.id}:{}),
   energyCardsSeen:energy,energyChargesSeen:charges,energyConsumed,
   ...(paidTier?{energyTier:tier,energySpent:energyConsumed}:{}),
   ...(pattern==='induction'?{inductionMode,inductionBonusPercent}:{}),
   energyContributions:energyConsumed?paidEnergyContributions:
    (pattern==='energy-fan'||pattern==='energy-tier'&&machine.sourceCardId==='weapon-designed-refrigerant-ariete-fosse')&&!side.fireBlocked&&!(side.fireDisabledUntil>b.ply)?weaponEnergyContributions(side,machine.weaponElementId,{physicalCount:Math.min(energy,2)},card):
    pattern==='induction'&&!side.fireBlocked&&!(side.fireDisabledUntil>b.ply)?weaponEnergyContributions(side,'metallic',{physicalCount:Math.min(energy,2)},card):[],
   repeatTurn:pattern==='repeat'&&machine.deployedPly!==b.ply
  }));
 }
 return shot;
}

function escortPassive(b,side,ctx,events,order){
 refreshEscortLinks(side,b.ply);
 if(side.independentSupportRoster){
  for(const machine of (side.machines||[]).filter(e=>(!ctx.onlyWeaponMachineId||e.id===ctx.onlyWeaponMachineId)&&e.immediateShotPly!==b.ply&&(!ctx.onlyImmediateMachine||e.id===ctx.onlyImmediateMachine)&&unitEnabled(e,b.ply)&&!unitSilenced(e,b.ply)&&
  !weaponSlotLocked(side,e.slot,b.ply))){
   // Un'Arma base spara da sola, non aggiunge +1 potenza alla madre.
   if(['base-shot','polarity-shot','double-shot','repeat-shot','sweep-shot','energy-burst-shot','designed-shot'].includes(machine.damageMode))continue;
   const blockedSequence=comboSuppressed(b,ctx.who),charge=supportWeaponCharge(side,machine,cardRole,blockedSequence);
   let power=arsenalBonus(side,machine,b.ply,charge?.damage);
   if(power>0&&blockedSequence&&machine.damageMode==='sequence'&&machine.sequenceStage>=2&&machine.sequenceEligible)
    recordComboSuppression(b,ctx,events,emit,machine,null,'sequence');const originalPower=power;
   const strategy=side.strategyWeaponBoost;
   if(power&&strategy?.untilPly>b.ply&&strategy.used?.[machine.id]!==b.ply){
    power+=strategy.amount;(strategy.used??={})[machine.id]=b.ply;
   }
   if(power&&absorbNextWeaponShot(b,ctx,events,machine.sourceCardId,power,{card,emit}))continue;
   if(power){
    if(!ctx.order?.pass)recordCoordinationArsenal(b,ctx.who,events,side,machine,charge?.damage,originalPower);
    const extra=terrainWeaponExtraPower(b,side,ctx,machine,power);
    if(b.newGeneratorCombat){
     ctx.independentWeaponPower+=power+extra;
     (ctx.independentWeaponContributors??=[]).push(machine.sourceCardId);
     (ctx.independentWeaponDetails??=[]).push({cardId:machine.sourceCardId,machineId:machine.id,machineSlot:machine.slot,charge,nominalDamage:power});
    }
    else ctx.power+=power+extra;
    recordTerrainWeaponShare(side,ctx,machine,power,extra);
   }
   if(charge&&!ctx.order?.pass){
    const kind=charge.mode==='discard-attacks'?'weapon-discard':
     charge.mode==='sequence'?'weapon-sequence':'weapon-escort';
    const info=charge.mode==='discard-attacks'?
     ' ('+charge.attackCards+' Attacchi negli scarti'+
     (charge.energyMatched?', Energia '+FLEET_ELEMENTS[charge.elementId].name+' ×2':'')+')':
     charge.mode==='sequence'?' (stadio '+charge.stage+(charge.chained?', concatenato':' singolo')+')':
     ' ('+charge.supportCount+' supporti attivi)';
    events.push(emit(b,ctx.who,kind,machine.name+' · '+charge.damage+' HP nominali'+info,
     {cardId:machine.sourceCardId,machineId:machine.id,machineSlot:machine.slot,
      attackCards:charge.attackCards,energyMatched:charge.energyMatched,
      elementId:charge.elementId,multiplier:charge.multiplier,
      supportCount:charge.supportCount,sequenceStage:charge.stage,chained:charge.chained,
      nominalDamage:charge.damage,appliedPower:power}));
   }
  }
  return; // Non esegue le vecchie passive delle 17 madri.
 }
 // Le passive si sospendono soltanto durante il primo turno colpito;
 // la Centralina Leggendaria alleata può salvare una delle attivazioni.
 let suspended=side.ruleset===HP_SYNC_RULESET?commandPassiveSuspensions(side,b.ply):0;
 for(const e of side.escorts.filter(x=>x.linked)){
  if(unitSilenced(e,b.ply))continue;
  const due=(e.fusionSkills||[e.skill]).some(skill=>
   skill&&['ion','strike','corrode','focus','siege','revenge','surge','precision',
    'pierce','repair','mend','draw','jam','guard'].includes(skill.action)&&
   (side.turnCount+1)%Math.max(1,skill.interval)===0);
  if(suspended>0&&due&&(e.skill?.requires||[]).includes('command')){
   suspended--;
   events.push(emit(b,ctx.who,'escort',
    e.name+' · passiva sincronizzata sospesa dal sabotaggio Centralina'));
   continue;
  }
  const amount=Math.max(1,e.grade||1);
  for(const s of e.fusionSkills||[e.skill]){
   if(e.obsidianBastion&&ctx.obsidianGuardArmed&&
    ['ion','strike','corrode','focus','siege','revenge','surge','precision','pierce'].includes(s.action)){
    events.push(emit(b,ctx.who,'obsidian-guard',
     e.name+' rinuncia alla passiva offensiva '+s.name));
    continue;
   }
   if((side.turnCount+1)%Math.max(1,s.interval)!==0)continue;
   if(side.corvo?.skippedPassives?.[e.id]){
    delete side.corvo.skippedPassives[e.id];
    events.push(emit(b,ctx.who,'escort',e.name+' · attivazione già anticipata con Richiamo inverso'));
    continue;
   }
   const note=text=>events.push(emit(b,ctx.who,'escort',e.name+' · '+text));
   const part=resolvedPartId(b.sides[other(ctx.who)].ships[0],order.partId||order.targetId);
   if(['ion','strike','corrode'].includes(s.action)){ctx.power+=amount;note('+'+amount+' potenza');}
   else if(['focus','siege'].includes(s.action)&&s.targetPart===part){ctx.power+=amount;note('+'+amount+' potenza sul componente scelto');}
   else if(s.action==='revenge'&&livingEscorts(side).some(x=>x.hp<x.maxHp)){ctx.power+=amount;note('+'+amount+' potenza');}
   else if(s.action==='surge'&&side.ships[0].parts.some(p=>!p.destroyed&&p.hp<p.maxHp)){ctx.power+=amount;note('+'+amount+' potenza');}
   else if(s.action==='precision'||s.action==='pierce'&&s.targetPart===part){ctx.pierce+=amount;note('Ignora '+amount+' protezioni');}
   else if(['repair','mend'].includes(s.action)){const h=heal(b,side,amount,s.action==='mend'?'escort':'weakest');if(h)note('Ripara '+h.name+' +'+h.amount);}
   else if(s.action==='draw')note('Ricambia '+exchangeCards(b,side,amount)+' carte');
   else if(s.action==='jam'){
    const applied=addWeaken(b,b.sides[other(ctx.who)],amount,e.id,ctx.who,events);
    note(applied?'Prossimo attacco avversario −'+amount+' potenza':'Disturbo annullato');
   }
   else if(s.action==='guard'){addTemporaryGuard(side,b.ply,amount);note('Prossimo turno avversario −'+amount+' potenza');}
  }
 }
 for(const machine of (side.machines||[]).filter(e=>!e.strategyVirtual&&unitEnabled(e,b.ply)&&!unitSilenced(e,b.ply)&&
  !weaponSlotLocked(side,e.slot,b.ply))){
  const power=side.ruleset===HP_SYNC_RULESET?arsenalBonus(side,machine,b.ply):machine.power;
  if(power){const extra=terrainWeaponExtraPower(b,side,ctx,machine,power);
   ctx.power+=power+extra;recordTerrainWeaponShare(side,ctx,machine,power,extra);
   events.push(emit(b,ctx.who,'machine',machine.name+' · +'+(power+extra)+' potenza',
   {machineId:machine.id,machineSlot:machine.slot}));}
 }
}

function redirectPrismaMachineHit(b,ctx,events,target){
 if(target?.kind!=='machine')return target;
 const defender=b.sides[other(ctx.who)];
 const defense=defender.defenses.find(d=>d.id==='nx-c02-03'&&!d.hidden&&
  d.untilPly>b.ply&&d.redirectMachineId);
 if(!defense)return target;
 const module=defender.modules?.utility;
 const machine=(defender.machines||[]).find(m=>m.id===defense.redirectMachineId&&
  unitEnabled(m,b.ply));
 if(!machine||machine.id===target.unit.id)return target;
 discardDefense(defender,defense.source);
 events.push(emit(b,other(ctx.who),'card','Prisma di deviazione intercetta il colpo diretto a una macchina',
  {cardId:'nx-c02-03',originalTargetId:target.unit.id,targetId:machine.id,
   targetKind:'machine'}));
 return {kind:'machine',unit:machine,redirected:true};
}
// Falco guardiano si applica anche a colpi che hanno Aggiramento: devia lo
// stesso pacchetto sul primo supporto, senza aggiungere danni alla madre.
function redirectFalcoGenerator(b,ctx,events,target){
 if(target?.kind!=='part'||target.unit.id!=='generator')return target;
 const defender=b.sides[other(ctx.who)];
 const protection=defender.defenses.find(d=>d.falcoGuardian&&!d.hidden&&
  d.untilPly>b.ply);
 if(!protection)return target;
 const first=defender.escorts.find(e=>e.sourceIndices?.includes(0)&&
  !e.fused&&falcoEscortReady(defender,e,b.ply));
 if(!first)return target;
 discardDefense(defender,protection.source);
 events.push(emit(b,other(ctx.who),'falco-intercept','Falco guardiano intercetta il colpo sul Generatore',
  {cardId:protection.id,fromPartId:'generator',targetKind:'escort',targetId:first.id,
   escortSlot:first.slot,redirected:true}));
 return {kind:'escort',unit:first,redirected:true};
}
// L'Esca devia solo il primo bersaglio ordinario, mai la madre o un colpo secondario.
function redirectSharkDecoy(b,ctx,events,target){
 if(!target||!['escort','machine'].includes(target.kind)||!ctx.sharkPrimary||
  ctx.sharkLureUsed||ctx.bypass||ctx.sharkBypass||
  ctx.sharkPrimary.kind!==target.kind||ctx.sharkPrimary.id!==target.unit.id)return target;
 const defender=b.sides[other(ctx.who)];
 if(defender.ships[0].id!=='R04')return target;
 const d=defender.defenses.find(d=>d.id==='nx-r04-03'&&!d.hidden&&
  d.untilPly>b.ply&&d.sharkDecoyId);
 if(!d)return target;
 const lure=sharkOperationalUnits(defender,b.ply).find(t=>
  t.kind===d.sharkDecoyKind&&t.unit.id===d.sharkDecoyId);
 if(!lure||lure.unit.id===target.unit.id)return target;
 ctx.sharkLureUsed=true;discardDefense(defender,d.source);
 events.push(emit(b,other(ctx.who),'shark-lure',
  'Esca Deviaonda sposta il colpo principale su '+lure.unit.name,{
   cardId:d.id,fromTargetId:target.unit.id,targetKind:lure.kind,targetId:lure.unit.id}));
 return {kind:lure.kind,unit:lure.unit,redirected:true};
}
function redirectFleetHit(b,ctx,events,target){
 // Gli Ancoraggi stabilizzano solo il rilascio, non i colpi ordinari.
 if(ctx.obsidianNoRedirect||ctx.nebulaUnredirectableCardId)return target;
 const crown=royalGuardCommand(b,ctx,events,target);
 if(crown!==target)return crown;
 return redirectPrismaMachineHit(b,ctx,events,redirectLinceHit(b,ctx,events,
  redirectFalcoGenerator(b,ctx,events,redirectSharkDecoy(b,ctx,events,
   stormRedirectFront(b,ctx,events,target)))));
}
function cancelPrismaSecondaryHit(b,ctx,events,target,primary){
 if(!target||!primary||!target.unit||target.unit.id===primary.unit?.id)return false;
 const defender=b.sides[other(ctx.who)];
 // Vale anche per i comandi esclusivi che producono colpi secondari,
 // non soltanto per la salva ordinaria. Il limite si consuma una volta
 // per attacco multibersaglio, non una volta per singolo colpo aggiuntivo.
 if(b.ruleset===HP_SYNC_RULESET){
  const volley=ctx.nebulaVolleySerial??0;
  if(ctx.planciaCheckedVolley!==volley){
   ctx.planciaCheckedVolley=volley;
   ctx.planciaBlocksVolley=consumePlanciaRestriction(defender,b.ply);
  }
  if(ctx.planciaBlocksVolley){
   events.push(emit(b,other(ctx.who),'block',
    'Sabotaggio Plancia: colpo su bersaglio secondario annullato',
    {targetKind:target.kind,targetId:target.unit.id}));
   return true;
  }
 }
 const night=defender.defenses.find(d=>d.nebulaNight&&!d.hidden&&d.untilPly>b.ply);
 if(night){
  events.push(emit(b,other(ctx.who),'block',
   'Notte criogenica vieta un secondo bersaglio nello stesso attacco',
   {cardId:night.id,targetKind:target.kind,targetId:target.unit.id}));
  return true;
 }
 if(ctx.mantaGrounded)return true;
 const grounding=findActiveTrap(b,defender,d=>d.hidden&&d.trigger==='manta-secondary'&&
  d.armedAtPly<b.ply);
 if(grounding&&mantaCapacitorActive(defender,b.ply)&&spendMantaEnergy(defender,b.ply,1)&&!legacyTrapNegated(b,ctx.who,grounding,events)){
  ctx.mantaGrounded=true;discardDefense(defender,grounding.source);
  events.push(emit(b,other(ctx.who),'trap-reveal',
   'Messa a terra annulla tutti i colpi su bersagli secondari',
   {cardId:grounding.id,secondaryCancelled:true}));
  return true;
 }
 const trap=findActiveTrap(b,defender,d=>d.hidden&&d.trigger==='multi-secondary'&&
  d.armedAtPly<b.ply&&d.protectedKind===target.kind&&
  d.protectedId===target.unit.id);
 if(!trap||legacyTrapNegated(b,ctx.who,trap,events))return false;
 discardDefense(defender,trap.source);
 events.push(emit(b,other(ctx.who),'trap-reveal',
  'Riflesso falso annulla un colpo secondario, il colpo principale resta valido',
  {cardId:trap.id,blockedCardId:null,secondaryCancelled:true,
   targetKind:target.kind,targetId:target.unit.id}));
 return true;
}
function transferPrismaProtection(b,defender,p,ctx,events){
 if(p.remaining<=0||defender.counterCharacterSuppressed||defender.commander?.id!=='ex-c02-01'||
  defender.commander.untilPly<=b.ply||!operational(defender.ships[0],characterSystem(defender)))
  return;
 const state=ensurePrismaState(defender);
 if(state.artisanShiftPly===b.ply)return;
 const category=p.target;
 const candidates=category==='part'?
  defender.ships[0].parts.filter(unitAlive).map(unit=>({kind:'part',unit})):
  category==='escort'?(defender.escorts||[]).filter(e=>escortEnabled(defender,e,b.ply))
   .map(unit=>({kind:'escort',unit})):
  category==='machine'?(defender.machines||[]).filter(e=>unitEnabled(e,b.ply))
   .map(unit=>({kind:'machine',unit})):[];
 const from=candidates.find(c=>category==='part'?c.unit.id===p.partId:c.unit.slot===
  (category==='escort'?p.escortSlot:p.machineSlot));
 const alternatives=candidates.filter(c=>c.unit.id!==from?.unit.id);
 const pref=state.artisanPreference;
 const allowed=alternatives.filter(c=>!nebulaProtectionForbidden(c.unit,b.ply));
 const chosen=allowed.find(c=>c.kind===pref?.kind&&c.unit.id===pref?.id)||allowed[0];
 if(!chosen)return;
 if(category==='part')p.partId=chosen.unit.id;
 else if(category==='escort')p.escortSlot=chosen.unit.slot;
 else if(category==='machine')p.machineSlot=chosen.unit.slot;
 state.artisanShiftPly=b.ply;
 events.push(emit(b,other(ctx.who),'card',
  'Artigiana Prisma trasferisce la protezione residua su '+(chosen.unit.name||VITAL_LABELS[chosen.unit.id]),
  {cardId:'ex-c02-01',remaining:p.remaining,targetKind:chosen.kind,targetId:chosen.unit.id}));
}

function blockHit(b,defender,targetKind,target,ctx,events){
 const generatorReady=operational(defender.ships[0],'generator');
 if(generatorReady&&obsidianBulkheadBlock(b,ctx,events,defender,targetKind,target))return true;
 royalOwnShotPierce(b,ctx,events);
 const chamber=generatorReady&&targetKind==='module'&&defender.defenses.find(d=>
  d.id==='nx-r01-04'&&!d.hidden&&d.untilPly>b.ply&&
  d.falcoProtectedModuleId===target.id);
 if(chamber){
  discardDefense(defender,chamber.source);
  events.push(emit(b,other(ctx.who),'block',
   'Camera blindata annulla un colpo sul Capacitore carico',
   {cardId:chamber.id,moduleId:target.id,targetKind:'module'}));
  obsidianMagisterOnBlock(b,defender,events,chamber.id);
  return true;
 }
 for(const p of [...defender.protections]){
  if(p.untilPly<=b.ply||p.remaining<=0)continue;
  // Una Difesa resta installata ma non può intercettare colpi
  // mentre il Generatore è temporaneamente smontato.
  if(!generatorReady&&defender.defenses.some(d=>d.source===p.source))continue;
  const matches=targetKind==='escort'?p.target==='escort'&&p.escortSlot===target.slot:
   targetKind==='machine'?p.target==='machine'&&p.machineSlot===target.slot:
   targetKind==='module'?p.target==='module'&&p.moduleSlot===target.slot:
   p.target==='all'||p.target==='part'&&p.partId===target.id;
  if(!matches)continue;
  if(nebulaProtectionForbidden(target,b.ply)&&p.placedPly!=null&&
   p.placedPly>=(target.nebulaNoProtectionAppliedPly??Infinity))continue;
  if(p.kind==='dodge'&&(!activePart(defender,'generator')||
   b.terrain?.id==='T01'&&!terrainImmunity(defender,b.ply)))continue;
  const attacker=b.sides[ctx.who];
  const visible=defender.defenses.some(d=>d.source===p.source&&!d.hidden);
  const barrel=installedModule(attacker,'weapon');
  const canBarrel=targetKind==='part'&&barrel?.cardId==='nx-n00-07'&&corvoModuleActive(barrel,b.ply)&&
   barrel.activatedPly!==b.ply&&operational(attacker.ships[0],'weapons');
  const shard=attacker.prisma?.shard;
  const canShard=visible&&shard?.ply===b.ply&&
   shard.kind===targetKind&&shard.targetId===target.id;
  const sharkPierce=visible&&['escort','machine'].includes(targetKind)&&
   ctx.sharkPierceLeft>0&&ctx.sharkPrimary?.id===target.id&&
   ctx.sharkPrimary?.kind===targetKind;
  const royalPierce=visible&&ctx.royalLanceAvailable&&!ctx.royalLanceUsed&&
   ['escort','machine'].includes(targetKind);
  const stormPierce=visible&&b.terrain?.id!=='T06'&&ctx.stormSinglePierceLeft>0&&
   ctx.stormSingleTargetKind===targetKind&&ctx.stormSingleTargetId===target.id;
  const obsidianPierce=visible&&b.terrain?.id!=='T06'&&
   targetKind==='machine'&&ctx.obsidianPierceLeft>0&&
   ctx.obsidianPierceTargetId===target.id;
  const nebulaPierce=visible&&['escort','machine'].includes(targetKind)&&
   ctx.nebulaPierceLeft>0;
  const bypass=targetKind==='part'&&(ctx.pierceLeft>0||canBarrel)||canShard||sharkPierce||nebulaPierce||stormPierce||royalPierce||obsidianPierce;
  if(!(bypass&&ctx.preserveBypassedDefense))p.remaining--;
  if(!bypass&&p.id==='nx-r02-03'){
   const energy=gainMantaEnergy(defender,b.ply,1);
   if(energy)events.push(emit(b,other(ctx.who),'manta-energy',
    'Schermo di assorbimento converte il colpo bloccato in energia',
    {cardId:p.id,energy:mantaEnergy(defender)}));
  }
  if(bypass){
   if(obsidianPierce){
    ctx.obsidianPierceLeft--;
    events.push(emit(b,ctx.who,'obsidian-pierce',
     'Tiro d’Assedio Ossidiano attraversa una Difesa scoperta sulla macchina',{
      cardId:'nx-l03-02',targetKind,targetId:target.id}));
   }
   else if(royalPierce){
    ctx.royalLanceUsed=true;ctx.royalLanceAvailable=false;
    ensureRoyalState(attacker).lastLancePly=b.ply;
    events.push(emit(b,ctx.who,'royal-lance',
     'Lancia regale: una Difesa scoperta ignorata dal primo colpo della madre',{
      cardId:'nx-l01-07',targetKind,targetId:target.id}));
   }else if(stormPierce)ctx.stormSinglePierceLeft--;
   else if(sharkPierce)ctx.sharkPierceLeft--;
   else if(nebulaPierce)ctx.nebulaPierceLeft--;
   else if(canShard)attacker.prisma.shard=null;
   else if(targetKind==='part'&&ctx.pierceLeft>0)ctx.pierceLeft--;
   else if(canBarrel)barrel.activatedPly=b.ply;
  }else{
   const lens=installedModule(attacker,'weapon');
   if(visible&&lens?.cardId==='nx-c02-01'&&corvoModuleActive(lens,b.ply)&&
    operational(attacker.ships[0],'weapons')){
    const state=ensurePrismaState(attacker);
    if(state.shardGeneratedPly!==b.ply){
     state.shardGeneratedPly=b.ply;
     state.shard={kind:targetKind,targetId:target.id,ply:b.ply};
     events.push(emit(b,ctx.who,'card',
      'Lente prismatica: scheggia sul bersaglio, la prossima protezione scoperta sarà ignorata',
      {cardId:'nx-c02-01',targetKind,targetId:target.id}));
    }
   }
   if(visible)transferPrismaProtection(b,defender,p,ctx,events);
  }
  events.push(emit(b,ctx.who,bypass?'pierce':'block',bypass?
   'Il colpo ignora una protezione scoperta':'La protezione blocca il colpo',
   {cardId:p.id,sourceWeaponCardId:ctx.visualWeaponCardId||null,defenseSource:p.source,targetKind,targetId:target.id,partId:targetKind==='part'?target.id:null,
    escortSlot:targetKind==='escort'?target.slot:null}));
  if(p.remaining<=0)discardDefense(defender,p.source);
  if(!bypass){
   if(visible)obsidianMagisterOnBlock(b,defender,events,p.id);
   return true;
  }
 }
 if(targetKind==='escort'){
  const trap=findActiveTrap(b,defender,d=>d.id==='nx-l04-08'&&d.hidden&&
   d.trigger==='ark-third-entry'&&d.armedAtPly<b.ply&&
   d.arkReserveId===target.id&&d.untilPly>b.ply);
  if(trap&&!legacyTrapNegated(b,ctx.who,trap,events)){
   discardDefense(defender,trap.source);
   events.push(emit(b,other(ctx.who),'trap-reveal',
    'Ingresso protetto annulla il primo colpo sulla scudiera appena schierata',{
     cardId:trap.id,targetKind:'escort',targetId:target.id}));
   return true;
  }
 }
 if(targetKind==='part'){
  const veil=defender.auroraVeil;
  const sacrificed=liveModules(defender).find(m=>m.id===veil?.moduleId);
  if(veil&&sacrificed&&veil.partId===target.id&&veil.untilPly>b.ply){
   removeModule(defender,sacrificed.slot);
   discardDefense(defender,veil.source);
   defender.auroraVeil=null;
   events.push(emit(b,ctx.who,'block','Velo di Salvataggio: '+sacrificed.name+' si sacrifica',
    {cardId:veil.id,partId:target.id}));
   return true;
  }
  const armor=installedModule(defender,'utility');
  if(armor?.cardId==='nx-n00-08'&&armor.attachedPartId===target.id){
   removeModule(defender,'utility');
   events.push(emit(b,ctx.who,'block','Corazza modulare distrutta al posto del vitale',
    {cardId:'nx-n00-08',partId:target.id}));
   return true;
  }
 }
 return false;
}
function damageFleetUnit(side,kind,unit,amount,ply,overflow=null,feedback=null){
 if(kind==='escort'&&waterHidden(side,unit,ply))return 0;
 const shieldTarget=kind==='part'?side.ships[0]:unit,shield=shieldTarget.robotComboShield;
 if(shield?.untilPly>ply&&shield.amount>0&&amount>0){const absorbed=Math.min(amount,shield.amount);shield.amount-=absorbed;amount-=absorbed;if(feedback&&absorbed)feedback.events.push(emit(feedback.b,feedback.who,'robot-combo-shield-absorb','Scudo combinata: '+absorbed+' HP',{actualAbsorbed:absorbed,targetKind:kind,targetId:shieldTarget.id,cardId:shield.cardId}));}
 const expansionShield=shieldTarget.robotExpansionShield;
 if(expansionShield?.untilPly>ply&&expansionShield.amount>0&&amount>0){const absorbed=Math.min(amount,expansionShield.amount);amount-=absorbed;expansionShield.amount-=absorbed;if(expansionShield.amount<=0)delete shieldTarget.robotExpansionShield;if(feedback&&absorbed)feedback.events.push(emit(feedback.b,feedback.who,'robot-expansion-shield-absorb','Scudo Robot Attack: '+absorbed+' HP',{actualAbsorbed:absorbed,targetId:shieldTarget.id,cardId:expansionShield.cardId}));}
 const ownPeak=feedback&&!Object.hasOwn(feedback,'peakContact')?
  beginPeakContact(feedback.b,other(feedback.who),kind,unit):null;
 const contact=feedback?.peakContact||ownPeak;
 const noteLoss=loss=>{if(feedback?.lossRecord)feedback.lossRecord.total+=loss;return loss;};
 try{
 const fleetHp=()=>Math.max(0,side.ships[0].hp)+(side.escorts||[])
  .reduce((n,e)=>n+Math.max(0,e.hp||0),0);
 const before=fleetHp();
 const observed=result=>{side.weaponObservedHpLoss=(side.weaponObservedHpLoss||0)+
  Math.max(0,before-fleetHp());return result;};
 if(side.ruleset===HP_SYNC_RULESET){
  const mother=side.ships[0];
  if(kind==='part'){
   const loss=noteLoss(limitedPeakMotherLoss(mother,amount,ply,contact,feedback?.motherDamageCaps));
   mother.hp-=loss;return observed(loss);
  }
  if(kind==='escort'){
   const split=splitSynchronizedDamage(amount,commandPenalty(side,ply));
   mother.hp=Math.max(0,mother.hp-noteLoss(limitedPeakMotherLoss(mother,split.mother,ply,contact,feedback?.motherDamageCaps)));
   amount=split.support>0?Math.max(0,split.support-consumeCommandGuard(side,ply)):0;
  }
 }
 // Specchio segmentato limita soltanto il primo danno subito dal modulo nel turno.
 if(kind==='module'&&unit.cardId==='nx-c02-09'&&amount>0&&
  unit.hp>0&&!unit.destroyed&&unit.lastCappedPly!==ply){
  unit.lastCappedPly=ply;amount=Math.min(1,amount);
 }
 if(kind==='escort'&&amount>0&&unit.photonVeils?.length){
  for(const v of unit.photonVeils){
   if(v.untilPly<=ply||v.amount<=0||amount<=0)continue;
   const absorbed=Math.min(v.amount,amount);amount-=absorbed;v.amount-=absorbed;
   if(feedback)feedback.events.push(emit(feedback.b,feedback.who,'light-weave-absorb','Velo fotonico: assorbiti '+absorbed+' HP',
    {cardId:v.cardId,amount:absorbed,remaining:v.amount,targetKind:'escort',targetId:unit.id}));
  }
  unit.photonVeils=unit.photonVeils.filter(v=>v.amount>0&&v.untilPly>ply);
 }
 if(overflow&&kind==='escort')overflow.weaponExcess=Math.max(0,amount-unit.hp);
 const rawLoss=unit&&!unit.destroyed?Math.min(unit.hp,Math.max(0,Math.floor(amount))):0;
 const actualLoss=peakLoss(contact,unit?.id,rawLoss);
 if(overflow&&kind==='escort'&&actualLoss<rawLoss&&actualLoss<unit.hp)overflow.weaponExcess=0;
 const damage=noteLoss(applyDamage(unit,amount,contact?.selected?actualLoss:null));
 if(kind==='escort'&&damage>0&&unit.hp<=0&&feedback&&side.ruleset===HP_SYNC_RULESET)
  reviveRemainderSupport(feedback.b,feedback.who,other(feedback.who),unit,feedback.events);
 if(kind==='module'&&unit.destroyed&&installedModule(side,unit.slot)?.id===unit.id)
  removeModule(side,unit.slot);
 if(kind==='machine'&&unit.destroyed&&!unit.cardDiscarded){
  if(unit.sourceCardId)side.discard.push(unit.sourceCardId);
  unit.cardDiscarded=true;
 }
 enforceDestroyedSystems(side,ply);return observed(damage);
 }finally{if(ownPeak)finishPeakContact(feedback.b,ownPeak,feedback.events);}
}
function triggerReactions(b,attackerWho,damage,events){
 if(damage<=0)return;
 const attacker=b.sides[attackerWho],defender=b.sides[other(attackerWho)];
 for(const [side,who,trigger] of [[attacker,attackerWho,'hit'],[defender,other(attackerWho),'hurt']]){
  for(const reaction of [...side.reactions]){
   // Un effetto precedente può aver distrutto il sistema o consumato la
   // carta che alimentava questa reazione: una copia dell'elenco non la riattiva.
   if(!side.reactions.includes(reaction)||reaction.untilPly<=b.ply||reaction.trigger!==trigger||reaction.lastTriggeredPly===b.ply)continue;
   reaction.lastTriggeredPly=b.ply;
   if(reaction.type==='regenerate'){
    const h=heal(b,side,reaction.amount);
    if(h)events.push(emit(b,who,'repair','Rigenerazione: '+h.name+' +'+h.amount,{cardId:reaction.id}));
   }else if(reaction.type==='counter'){
    const guard=protectingFleetUnits(attacker,b.ply)[0];
    const target=guard?.unit||activePart(attacker,'weapons'),kind=guard?.kind||'part';
    if(interceptHologramHit(b,{who},events,{kind,unit:target},reaction.amount,{protectingFleetUnits,motherPart,linceHit,startNebulaVolley,emit}))continue;
    const blocked=target&&blockHit(b,attacker,kind,target,{who,pierceLeft:0},events);
    const counterCtx={who,order:{},elementalShot:false};
    const adjusted=!target||blocked?0:adjustedElementalHit(b,counterCtx,events,attacker,kind,target,reaction.amount);
    const actual=adjusted>0?damageFleetUnit(attacker,kind,target,adjusted,b.ply,null,{b,events,who:other(who)}):0;
    if(actual)events.push(emit(b,who,'counter','Contrattacco: '+(guard?.name||'Arsenale avversario')+' −'+actual,
     {cardId:reaction.id,partId:kind==='part'?target.id:null,escortSlot:kind==='escort'?target.slot:null,
      machineSlot:kind==='machine'?target.slot:null,targetKind:kind,damage:actual,destroyed:target.destroyed,noRecursion:true}));
   }
  }
 }
 if(b.terrain?.id==='T07'&&attacker.terrainHitPly!==b.ply&&!counterSuppresses(b,attacker,'D19')){
  attacker.terrainHitPly=b.ply;
  const h=heal(b,attacker,1);
  if(h)events.push(emit(b,attackerWho,'repair','Foresta Ionizzata: '+h.name+' +'+h.amount));
 }
}

// I nuovi attacchi sono comandi autonomi, non potenziamenti della salva gratuita.
function auroraHit(b,ctx,events,target,amount,sourceCard){
 if(b.sides[ctx.who].ships[0].hp<=0||b.sides[other(ctx.who)].ships[0].hp<=0)return 0;
 if(interceptHologramHit(b,ctx,events,target,amount,{protectingFleetUnits,motherPart,linceHit,startNebulaVolley,emit}))return 0;
 const defender=b.sides[other(ctx.who)];
 if(!target||!unitAlive(target.unit))return 0;
 if(['part','module'].includes(target.kind)&&protectingFleetUnits(defender,b.ply).length&&!ctx.bypass)return 0;
 ctx.pierceLeft=b.terrain?.id==='T06'&&!terrainImmunity(b.sides[ctx.who],b.ply)?0:ctx.pierce;
 target=redirectFleetHit(b,ctx,events,target);
 amount=exclusiveAttackCardDamage(amount,b.sides[ctx.who].ships[0],
  card(sourceCard)?.shipId!=null&&cardRole(sourceCard)==='attack');
 amount=stormConsumeHeavy(b,ctx,events,target,amount);
 if(blockNebulaRepeat(b,ctx,events,target))return 0;
 if(blockHit(b,defender,target.kind,target.unit,ctx,events))return 0;
 if(stormNetStops(b,ctx,events,target))return 0;
 amount=obsidianTransformDamage(b,ctx,events,target,amount);
 const actual=royalDistributeDamage(b,ctx,events,defender,target.kind,target.unit,
  sharkCapDamage(b,defender,target.kind,target.unit,
   mantaCapDamage(b,defender,target.kind,target.unit,amount,events),events));
 if(actual){
  const name=target.unit.name||VITAL_LABELS[target.unit.id]||'Bersaglio';
  events.push(emit(b,ctx.who,'impact',name+' −'+actual,{
   cardId:sourceCard,targetKind:target.kind,targetId:target.unit.id,damage:target.kind==='part'?actual:0,
   escortDamage:target.kind==='escort'?actual:0,machineDamage:target.kind==='machine'?actual:0,
   moduleDamage:target.kind==='module'?actual:0,partId:target.kind==='part'?target.unit.id:null,
   escortSlot:target.kind==='escort'?target.unit.slot:null,
   machineSlot:target.kind==='machine'?target.unit.slot:null,
   destroyed:target.unit.destroyed,
   targets:[{kind:target.kind,id:target.unit.id,damage:actual,destroyed:target.unit.destroyed}]
  }));
  flushImmediateContact(b,ctx,events,sourceCard);
  onCorvoDamage(b,ctx,events,{kind:target.kind,unit:target.unit,damage:actual},sourceCard);
  onSharkAttackHit(b,ctx,events,{kind:target.kind,unit:target.unit,damage:actual});
  stormOnHit(b,ctx,events,{kind:target.kind,unit:target.unit,damage:actual});
  chargeMantaOnDamage(b,ctx.who,actual,events);
  triggerReactions(b,ctx.who,actual,events);
 }else flushImmediateContact(b,ctx,events,sourceCard);
 return actual;
}
function resolveAuroraShots(b,ctx,events,order,commands=null){
 startNebulaVolley(ctx);
 const enemy=b.sides[other(ctx.who)],mother=b.sides[ctx.who].ships[0];
 const first=selectedEnemyTarget(enemy,order,b.ply);
 const shot={damage:0,escortDamage:0,machineDamage:0,moduleDamage:0,
  targetKind:first?.kind,targetId:first?.unit?.id,played:visiblePlayed(ctx.cards),targets:[]};
 const record=(target,amount,cardId,isSecondary=false)=>{
  if(!target||!unitAlive(target.unit))return;
  if(isSecondary&&cancelPrismaSecondaryHit(b,ctx,events,target,first))return;
  const dealt=auroraHit(b,ctx,events,target,amount,cardId);
  const field={part:'damage',escort:'escortDamage',machine:'machineDamage',module:'moduleDamage'}[target.kind];
  if(field)shot[field]+=dealt;
  if(dealt)shot.targets.push({kind:target.kind,id:target.unit.id,damage:dealt,destroyed:target.unit.destroyed});
 };
 const power=Math.max(1,(mother.attackPower||1)-(enemy.ships[0].defensePower||0)+ctx.power);
 if(commands){
  for(const command of commands){
   if(command.action==='burst'){
    if(first&&['escort','machine'].includes(first.kind)){
     record(first,1,command.id);
     record(first,1,command.id); // il secondo colpo si perde se il primo ha distrutto l'unità
    }
   }else if(command.action==='dismantle'){
    if(first)record(first,first.kind==='module'?2:first.kind==='part'?1:power,command.id);
   }
  }
  return shot;
 }
 const module=installedModule(b.sides[ctx.who],'weapon');
 const second=order.secondaryTargetId?
  selectedEnemyTarget(enemy,{targetKind:order.secondaryTargetKind,targetId:order.secondaryTargetId},b.ply):null;
 if(module?.cardId!=='nx-n00-09'||!corvoModuleActive(module,b.ply)||module.activatedPly===b.ply||
  !first||!second||first.unit.id===second.unit.id)return null;
 module.activatedPly=b.ply;
 record(first,1,'nx-n00-09');
 record(second,1,'nx-n00-09',true);
 return shot;
}


function onLinceDamage(b,ctx,events,hit,order={},didBypass=false){
 if(!hit||hit.damage<=0)return;
 const side=b.sides[ctx.who],defender=b.sides[other(ctx.who)];
 if(side.ships[0].id!=='C01')return;
 const state=ensureLinceState(side);
 if(hit.kind==='part'&&didBypass){
  state.lastSuccessfulBypassPly=b.ply;
  const module=installedModule(side,'utility');
  if(module?.cardId==='nx-c01-01'&&state.radentUsedPly!==b.ply&&
   order.radentRecall===true){
   const machines=(side.machines||[]).filter(e=>unitAlive(e)&&e.sourceCardId);
   const selected=machines.find(e=>e.id===order.radentMachineId)||machines[0];
   if(selected){
    const recovered=royalCancelWithdrawal(b,ctx.who,events,selected,'machine')?
     null:recallLinceMachine(side,selected,b.ply);
    if(recovered){
     state.radentUsedPly=b.ply;
     events.push(emit(b,ctx.who,'card','Propulsori radenti: '+recovered.name+' torna in mano senza riparazioni',
      {cardId:'nx-c01-01',machineId:recovered.id}));
    }
   }
  }
 }
 if(['escort','machine'].includes(hit.kind)&&state.bladeUsedPly!==b.ply&&
  installedModule(side,'weapon')?.cardId==='nx-c01-07'&&
  corvoModuleActive(installedModule(side,'weapon'),b.ply)&&operational(side.ships[0],'weapons')){
  const defense=defender.protections.find(p=>p.remaining>0&&p.untilPly>b.ply&&
   (hit.kind==='escort'&&p.target==='escort'&&p.escortSlot===hit.unit.slot||
    hit.kind==='machine'&&p.target==='machine'&&p.machineSlot===hit.unit.slot)&&
   defender.defenses.some(d=>d.source===p.source&&!d.hidden));
  if(defense){
   defense.remaining--;
   state.bladeUsedPly=b.ply;
   events.push(emit(b,ctx.who,'card','Lama di prua: rimossa una protezione residua da '+hit.unit.name,
    {cardId:'nx-c01-07',targetId:hit.unit.id,targetKind:hit.kind}));
   if(defense.remaining<=0)discardDefense(defender,defense.source);
  }
 }
}
function linceHit(b,ctx,events,target,amount,cardId,order={},bypass=false,pierce=0){
 const enemy=b.sides[other(ctx.who)];
 if(b.sides[ctx.who].ships[0].hp<=0||enemy.ships[0].hp<=0)return {damage:0,target};
 if(ctx.trackWeaponOverflow)ctx.weaponExcess=0;
 if(!target||!unitAlive(target.unit))return {damage:0,target};
 if(absorbNextWeaponShot(b,ctx,events,cardId,amount,{card,emit}))return {damage:0,target,absorbed:true};
 if(interceptHologramHit(b,ctx,events,target,amount,{protectingFleetUnits,motherPart,linceHit,startNebulaVolley,emit}))return {damage:0,target,hologramDestroyed:true};
 if(['part','module'].includes(target.kind)&&protectingFleetUnits(enemy,b.ply).length&&!bypass)
  return {damage:0,target};
 const supportBoost=b.sides[ctx.who].strategySupportBoost;
 if(target.kind==='escort'&&supportBoost?.untilPly>b.ply&&!supportBoost.used&&
  b.sides[ctx.who].machines.some(m=>m.id===supportBoost.machineId&&m.sourceCardId===cardId)){
  amount+=supportBoost.amount;supportBoost.used=true;
 }
 const finalTarget=redirectFleetHit(b,ctx,events,target);
 const attacker=b.sides[ctx.who],machine=attacker.machines.find(m=>
  m.id===ctx.activeWeaponMachineId&&m.sourceCardId===cardId)||attacker.machines.find(m=>m.sourceCardId===cardId&&
  m.hp>0&&!m.destroyed);
 if(machine?.counterRemainderBoost){amount+=machine.counterRemainderBoost;delete machine.counterRemainderBoost;}
 if(machine?.counterCloneBoostPercent)amount=Math.round(amount*(1+machine.counterCloneBoostPercent/100));
 if(machine&&attacker.strategyWeaponBoost?.untilPly>b.ply){
  const used=attacker.strategyWeaponBoost.used??={};
  if(used[machine.id]!==b.ply){amount+=attacker.strategyWeaponBoost.amount;used[machine.id]=b.ply;}
 }
 amount=exclusiveAttackCardDamage(amount,b.sides[ctx.who].ships[0],
  card(cardId)?.shipId!=null&&cardRole(cardId)==='attack');
 amount=stormConsumeHeavy(b,ctx,events,finalTarget,amount);
 if(blockNebulaRepeat(b,ctx,events,finalTarget))return {damage:0,target:finalTarget,blocked:true};
 ctx.pierceLeft=pierce;
 const previousVisualSource=ctx.visualWeaponCardId;ctx.visualWeaponCardId=cardId;
 let stopped=false;try{stopped=!(ctx.iceNeedlePiercing&&finalTarget.kind==='part')&&blockHit(b,enemy,finalTarget.kind,finalTarget.unit,ctx,events);}finally{ctx.visualWeaponCardId=previousVisualSource;}
 if(stopped)
  return {damage:0,target:finalTarget,blocked:true};
 if(stormNetStops(b,ctx,events,finalTarget))return {damage:0,target:finalTarget,blocked:true};
 amount=obsidianTransformDamage(b,ctx,events,finalTarget,amount);
 const previousBypass=ctx.counterBypassShot,previousContactWeapon=ctx.counterContactWeaponId;
 ctx.counterBypassShot=!!machine&&bypass&&finalTarget.kind==='part'&&protectingFleetUnits(enemy,b.ply).some(x=>x.kind==='escort');
 ctx.counterContactWeaponId=machine?.id||null;
 let actual;
 try{actual=royalDistributeDamage(b,ctx,events,enemy,finalTarget.kind,finalTarget.unit,
  sharkCapDamage(b,enemy,finalTarget.kind,finalTarget.unit,
   mantaCapDamage(b,enemy,finalTarget.kind,finalTarget.unit,amount,events),events));}
 finally{ctx.counterBypassShot=previousBypass;ctx.counterContactWeaponId=previousContactWeapon;}
 const excessDamage=ctx.trackWeaponOverflow?ctx.weaponExcess||0:0;
 if(actual){
  events.push(emit(b,ctx.who,'impact',(finalTarget.unit.name||VITAL_LABELS[finalTarget.unit.id]||'Bersaglio')+' −'+actual,{
   cardId,targetKind:finalTarget.kind,targetId:finalTarget.unit.id,
   damage:finalTarget.kind==='part'?actual:0,
   escortDamage:finalTarget.kind==='escort'?actual:0,
   machineDamage:finalTarget.kind==='machine'?actual:0,
   moduleDamage:finalTarget.kind==='module'?actual:0,
   partId:finalTarget.kind==='part'?finalTarget.unit.id:null,
   escortSlot:finalTarget.kind==='escort'?finalTarget.unit.slot:null,
   machineSlot:finalTarget.kind==='machine'?finalTarget.unit.slot:null,
   destroyed:finalTarget.unit.destroyed,
   targets:[{kind:finalTarget.kind,id:finalTarget.unit.id,damage:actual,
    destroyed:finalTarget.unit.destroyed}]
  }));
  flushImmediateContact(b,ctx,events,cardId);
  onLinceDamage(b,ctx,events,{kind:finalTarget.kind,unit:finalTarget.unit,damage:actual},order,bypass);
  onCorvoDamage(b,ctx,events,{kind:finalTarget.kind,unit:finalTarget.unit,damage:actual},cardId);
  onSharkAttackHit(b,ctx,events,{kind:finalTarget.kind,unit:finalTarget.unit,damage:actual});
  stormOnHit(b,ctx,events,{kind:finalTarget.kind,unit:finalTarget.unit,damage:actual});
  chargeMantaOnDamage(b,ctx.who,actual,events);
  triggerReactions(b,ctx.who,actual,events);
 }else flushImmediateContact(b,ctx,events,cardId);
 return {damage:actual,target:finalTarget,excessDamage};
}
function resolveLinceShots(b,ctx,events,order){
 startNebulaVolley(ctx);
 const side=b.sides[ctx.who],enemy=b.sides[other(ctx.who)],first=selectedEnemyTarget(enemy,order,b.ply);
 const shot={damage:0,escortDamage:0,machineDamage:0,moduleDamage:0,
  targetKind:first?.kind,targetId:first?.unit?.id,
  played:visiblePlayed(ctx.cards),targets:[]};
 if(!first)return shot;
 const blocked=side.fireBlocked||side.fireDisabledUntil>b.ply;
 if(blocked){
  side.fireBlocked=false;side.fireDisabledUntil=0;
  if(side.lastDisarmedPly!==b.ply-2){
   side.lastDisarmedPly=b.ply;
   events.push(emit(b,ctx.who,'no-shot','Comando Lince bloccato'));
   return shot;
  }
 }
 const jam=side.buffs.filter(x=>x.kind==='jam').reduce((n,x)=>n+(x.power||0),0);
 side.buffs=side.buffs.filter(x=>x.kind!=='jam');
 const guard=enemy.buffs.filter(x=>x.kind==='guard'&&(x.untilPly==null||x.untilPly>b.ply))
  .reduce((n,x)=>n+(x.power||0),0);
 const terrain=motherTerrainModifier(b,side);
 const power=Math.max(0,Math.max(1,side.ships[0].attackPower-enemy.ships[0].defensePower)+
  ctx.power+terrain.value-jam-guard);
 if(power===0){events.push(emit(b,ctx.who,'block','Potenza zero: comando Lince fallito'));return shot;}
 for(const command of ctx.linceAttacks){
  const action=command.action,bypass=LINCE_BYPASS_ACTIONS.includes(action);
  if(bypass&&cancelLinceBypass(b,ctx.who,events,command.id))continue;
  if(!unitAlive(first.unit))break;
  const amount=action==='tail-claw'?(first.unit.hp<first.unit.maxHp?3:1):
   action==='solar-bypass'||action==='crimson-raid'?1:
   Math.max(1,power);
  const hit=linceHit(b,ctx,events,first,amount,command.id,order,bypass,
   action==='crimson-raid'?1:0);
  if(hit.damage){
   const kind=hit.target.kind,field={part:'damage',escort:'escortDamage',
    machine:'machineDamage',module:'moduleDamage'}[kind];
   if(field)shot[field]+=hit.damage;
   shot.targets.push({kind,id:hit.target.unit.id,damage:hit.damage,
    destroyed:hit.target.unit.destroyed});
  }
  if(action==='armed-disengage'&&order.linceRecallWeapon===true){
   const candidate=installedModule(side,'weapon');
   const module=candidate&&royalCancelWithdrawal(b,ctx.who,events,candidate,'module')?
    null:recallLinceModule(side,'weapon');
   if(module)events.push(emit(b,ctx.who,'card',
    'Disimpegno armato: '+module.name+' torna in mano con '+module.hp+' integrità',
    {cardId:command.id,moduleId:module.id}));
  }
 }
 return shot;
}



function resolveCorvoShots(b,ctx,events,order){
 startNebulaVolley(ctx);
 const side=b.sides[ctx.who],enemy=b.sides[other(ctx.who)];
 const first=selectedEnemyTarget(enemy,order,b.ply);
 const shot={damage:0,escortDamage:0,machineDamage:0,moduleDamage:0,
  targetKind:first?.kind,targetId:first?.unit?.id,played:visiblePlayed(ctx.cards),targets:[]};
 if(!first)return shot;
 if(side.fireBlocked||side.fireDisabledUntil>b.ply){
  side.fireBlocked=false;side.fireDisabledUntil=0;
  if(side.lastDisarmedPly!==b.ply-2){
   side.lastDisarmedPly=b.ply;
   events.push(emit(b,ctx.who,'no-shot','Comando Corvo bloccato'));
   return shot;
  }
 }
 const jam=side.buffs.filter(x=>x.kind==='jam').reduce((sum,x)=>sum+(x.power||0),0);
 side.buffs=side.buffs.filter(x=>x.kind!=='jam');
 const guard=enemy.buffs.filter(x=>x.kind==='guard'&&(x.untilPly==null||x.untilPly>b.ply))
  .reduce((sum,x)=>sum+(x.power||0),0);
 const terrain=motherTerrainModifier(b,side);
 const power=Math.max(0,Math.max(1,side.ships[0].attackPower-enemy.ships[0].defensePower)+
  ctx.power+terrain.value-jam-guard);
 if(!power){
  events.push(emit(b,ctx.who,'block','Potenza zero: comando Corvo fallito'));
  return shot;
 }
 for(const command of ctx.corvoAttacks){
  const hit=linceHit(b,ctx,events,first,1,command.id,order,false,0);
  if(hit.damage){
   const field=hit.target.kind==='machine'?'machineDamage':'escortDamage';
   shot[field]+=hit.damage;
   shot.targets.push({kind:hit.target.kind,id:hit.target.unit.id,damage:hit.damage,
    destroyed:hit.target.unit.destroyed});
  }
 }
 return shot;
}

// Vespa: le quantità e il numero dei colpi sono fissati dalla carta.
// I colpi bloccati non procurano danni e non possono rimbalzare in catena.
function resolvePrismaShots(b,ctx,events,order){
 startNebulaVolley(ctx);
 const side=b.sides[ctx.who],defender=b.sides[other(ctx.who)];
 const primary=selectedEnemyTarget(defender,order,b.ply);
 const shot={damage:0,escortDamage:0,machineDamage:0,moduleDamage:0,
  targetKind:primary?.kind,targetId:primary?.unit?.id,
  played:visiblePlayed(ctx.cards),targets:[]};
 if(!primary)return shot;
 const live=livePrismaUnits(defender,b.ply,false);
 const secondaryOptions=live.filter(t=>t.unit.id!==primary.unit.id);
 const selectedSecond=secondaryOptions.find(t=>
  t.kind===order.prismaSecondTargetKind&&t.unit.id===order.prismaSecondTargetId)||
  secondaryOptions[0];
 const thirdOptions=secondaryOptions.filter(t=>t.unit.id!==selectedSecond?.unit.id);
 const selectedThird=thirdOptions.find(t=>
  t.kind===order.prismaThirdTargetKind&&t.unit.id===order.prismaThirdTargetId)||
  thirdOptions[0];
 const first={kind:primary.kind,unit:primary.unit};
 const second=selectedSecond?{kind:selectedSecond.kind,unit:selectedSecond.unit}:null;
 const third=selectedThird?{kind:selectedThird.kind,unit:selectedThird.unit}:null;
 const blocked=side.fireBlocked||side.fireDisabledUntil>b.ply;
 if(blocked){
  side.fireBlocked=false;side.fireDisabledUntil=0;
  if(side.lastDisarmedPly!==b.ply-2){
   side.lastDisarmedPly=b.ply;
   events.push(emit(b,ctx.who,'no-shot','Comando Vespa bloccato'));
   return shot;
  }
 }
 const jam=side.buffs.filter(x=>x.kind==='jam').reduce((sum,x)=>sum+(x.power||0),0);
 side.buffs=side.buffs.filter(x=>x.kind!=='jam');
 const guard=defender.buffs.filter(x=>x.kind==='guard'&&(x.untilPly==null||x.untilPly>b.ply))
  .reduce((sum,x)=>sum+(x.power||0),0);
 const terrain=motherTerrainModifier(b,side);
 const power=Math.max(0,Math.max(1,side.ships[0].attackPower-
  defender.ships[0].defensePower)+ctx.power+terrain.value-jam-guard);
 if(power===0){
  events.push(emit(b,ctx.who,'block','Potenza zero: attacco Vespa fallito'));
  return shot;
 }
 const record=(target,amount,id,isSecondary=false)=>{
  if(!target||!unitAlive(target.unit))return {damage:0,target};
  if(isSecondary&&cancelPrismaSecondaryHit(b,ctx,events,target,first))
   return {damage:0,target,blocked:true,secondaryCancelled:true};
  const hit=linceHit(b,ctx,events,target,amount,id,order,false,0);
  if(hit.damage){
   const kind=hit.target.kind,field={
    part:'damage',escort:'escortDamage',machine:'machineDamage',module:'moduleDamage'
   }[kind];
   if(field)shot[field]+=hit.damage;
   shot.targets.push({kind,id:hit.target.unit.id,damage:hit.damage,
    destroyed:hit.target.unit.destroyed});
  }
  return hit;
 };
 for(const command of ctx.prismaAttacks){
  if(command.action==='reflected-shard'){
   const firstHit=record(first,power,command.id);
   if(firstHit.blocked&&second)record(second,1,command.id,true);
  }else if(command.action==='broken-geometry'){
   record(first,1,command.id);
   record(first,1,command.id); // secondo colpo perso se il primo ha distrutto il bersaglio
   if(second)record(second,1,command.id,true);
  }else if(command.action==='crystal-rose'){
   record(first,1,command.id);
   if(second)record(second,1,command.id,true);
   if(third)record(third,1,command.id,true);
  }else throw Error('Comando Vespa non riconosciuto: '+command.action);
 }
 return shot;
}

// Salva eseguibile del Falco. Le carte preparate sono una zona fisica separata
// e non possono mai essere eseguite due volte, neppure se il bersaglio scompare.
// Il colpo differito Titano occupa una zona vera fino al rilascio; se perso,
// la carta va negli scarti. Il bersaglio non viene mai rimpiazzato.
function obsidianReleaseAtTurnStart(b,who,ctx,events,order={}){
 const side=b.sides[who],q=obsidianPending(side);
 if(!q||q.releasePly>b.ply)return null;
 side.obsidian.pending=null;
 side.discard.push(q.cardId);
 ctx.obsidianReleased=true;
 const empty={damage:0,escortDamage:0,machineDamage:0,moduleDamage:0,
  played:[q.cardId],targets:[],preparedCardId:q.cardId};
 const lose=message=>{
  events.push(emit(b,who,'obsidian-lost',message,{cardId:q.cardId,
   targetKind:q.kind,targetId:q.id}));
  return empty;
 };
 const enemy=b.sides[other(who)];
 const fake=findActiveTrap(b,enemy,d=>d.id==='nx-e01-04'&&d.hidden&&
  d.trigger==='prepared-release'&&d.armedAtPly<b.ply);
 if(fake&&!legacyTrapNegated(b,who,fake,events)){
  discardDefense(enemy,fake.source);
  events.push(emit(b,other(who),'trap-reveal',
   'Falso bersaglio annulla la preparazione Titano',{
    cardId:fake.id,blockedCardId:q.cardId}));
  return lose('Colpo Titano annullato da Falso bersaglio');
 }
 if(!operational(side.ships[0],'weapons'))
  return lose('Colpo preparato perso: Arsenale distrutto');
 if(q.action==='titan-verdict'){
  if(!operational(side.ships[0],'command')||
   !obsidianFusedEscort(side,b.ply)||
   obsidianFusedEscort(side,b.ply).id!==q.fusedId)
   return lose('Sentenza del Titano annullata: Bastione fuso non più operativo');
 }
 if(side.fireBlocked||side.fireDisabledUntil>b.ply){
  side.fireBlocked=false;side.fireDisabledUntil=0;side.lastDisarmedPly=b.ply;
  return lose('Preparazione Titano bloccata dal Disarmo');
 }
 const declared=obsidianChosenTarget(enemy,q.kind,q.id);
 if(!declared)return lose('Bersaglio della preparazione distrutto o rimosso');
 ctx.obsidianNoRedirect=obsidianModuleActive(side,'nx-l03-01',b.ply);
 ctx.obsidianPierceLeft=q.action==='black-howitzer'&&b.terrain?.id!=='T06'?1:0;
 ctx.obsidianPierceTargetId=q.id;
 startNebulaVolley(ctx);
 const result={...empty,targets:[]};
 events.push(emit(b,who,'obsidian-release',
  (card(q.cardId)?.name||q.cardId)+': '+q.shots+
  (q.shots===1?' colpo pesante':' colpi pesanti')+' sul bersaglio dichiarato',{
   cardId:q.cardId,targetKind:q.kind,targetId:q.id,shots:q.shots,
   anchored:ctx.obsidianNoRedirect}));
 for(let i=0;i<q.shots;i++){
  const target=obsidianChosenTarget(enemy,q.kind,q.id);
  if(!target){
   events.push(emit(b,who,'obsidian-lost','Colpo successivo perso: bersaglio eliminato',
    {cardId:q.cardId,shotIndex:i}));
   break;
  }
  const hit=linceHit(b,ctx,events,target,3,q.cardId,order,false,0);
  if(hit.damage){
   const field=hit.target.kind==='machine'?'machineDamage':'escortDamage';
   result[field]+=hit.damage;
   result.targets.push({kind:hit.target.kind,id:hit.target.unit.id,
    damage:hit.damage,destroyed:hit.target.unit.destroyed});
  }
 }
 ctx.obsidianPierceLeft=0;ctx.obsidianNoRedirect=false;
 return result;
}

function falcoReleaseAtTurnStart(b,who,ctx,events,order){
 const side=b.sides[who],q=ensureFalcoState(side).pending;
 if(!q||q.releasePly>b.ply)return null;
 if(order.falcoHold){
  const module=installedModule(side,'weapon');
  if(!falcoCapacitorActive(side,b.ply)||q.held)
   throw Error('Non puoi rinviare il colpo senza un Capacitore operativo');
  q.held=true;q.capacitorModuleId=module.id;q.releasePly+=2;
  events.push(emit(b,who,'falco-hold','Capacitore: colpo trattenuto per un unico turno aggiuntivo',
   {cardId:'nx-r01-01',pendingCardId:q.cardId,releasePly:q.releasePly}));
  return null;
 }
 side.falco.pending=null;
 side.discard.push(q.cardId);
 ctx.falcoReleased=true; // niente sparo ordinario nello stesso turno
 const result={damage:0,escortDamage:0,machineDamage:0,moduleDamage:0,
  played:visiblePlayed(ctx.cards),targets:[]};
 const lose=message=>{
  events.push(emit(b,who,'falco-lost',message,{cardId:q.cardId}));
  return result;
 };
 const defender=b.sides[other(who)];
 const falseTarget=findActiveTrap(b,defender,d=>d.id==='nx-e01-04'&&d.hidden&&
  d.armedAtPly<b.ply&&d.trigger==='prepared-release');
 if(falseTarget&&!legacyTrapNegated(b,who,falseTarget,events)){
  discardDefense(defender,falseTarget.source);
  events.push(emit(b,other(who),'trap-reveal',
   'Falso bersaglio annulla tutta la preparazione nemica',
   {cardId:falseTarget.id,blockedCardId:q.cardId}));
  return lose('Colpo preparato annullato da Falso bersaglio');
 }
 startNebulaVolley(ctx);
 if(!operational(side.ships[0],'weapons'))
  return lose('Colpo preparato perso: Arsenale distrutto');
 if(q.held&&!falcoCapacitorActive(side,b.ply))
  return lose('Colpo conservato perso: Capacitore non operativo');
 if(side.fireBlocked||side.fireDisabledUntil>b.ply){
  side.fireBlocked=false;side.fireDisabledUntil=0;side.lastDisarmedPly=b.ply;
  return lose('Colpo preparato annullato dal blocco delle Armi');
 }
 const enemy=b.sides[other(who)];
 const power=motherTerrainModifier(b,side).value+
  Math.max(1,side.ships[0].attackPower-enemy.ships[0].defensePower)-
  side.buffs.filter(x=>x.kind==='jam').reduce((n,x)=>n+x.power,0)-
  enemy.buffs.filter(x=>x.kind==='guard'&&x.untilPly>b.ply)
   .reduce((n,x)=>n+x.power,0);
 side.buffs=side.buffs.filter(x=>x.kind!=='jam');
 if(power<=0)return lose('Colpo preparato fallito: potenza annullata');
 events.push(emit(b,who,'falco-release',
  'Falco Binario rilascia '+(card(q.cardId)?.nome||card(q.cardId)?.name||q.cardId),
  {cardId:q.cardId,shotCount:q.shots.length,held:q.held}));
 const supports=(side.escorts||[]).filter(e=>falcoEscortReady(side,e,b.ply));
 for(const [index,shot] of q.shots.entries()){
  if(index>0&&shot.id!==q.shots[0]?.id){
   const second=falcoUnits(enemy).find(t=>t.kind===shot.kind&&t.unit.id===shot.id);
   const first=falcoUnits(enemy).find(t=>t.kind===q.shots[0].kind&&t.unit.id===q.shots[0].id);
   if(second&&first&&cancelPrismaSecondaryHit(b,ctx,events,second,first))continue;
  }
  if(shot.requiresEscorts&&(supports.length<2||
   supports.some(e=>(e.grade||1)<2)||!operational(side.ships[0],'command'))){
   events.push(emit(b,who,'falco-lost','Triangolazione: colpo leggero perso, manca un supporto operativo',
    {cardId:q.cardId,shotIndex:index}));
   continue;
  }
  const target=falcoUnits(enemy).find(t=>t.kind===shot.kind&&t.unit.id===shot.id);
  if(!target){
   events.push(emit(b,who,'falco-lost','Falco: bersaglio preparato distrutto, colpo perso',
    {cardId:q.cardId,shotIndex:index,targetId:shot.id}));
   continue;
  }
  const bonus=q.calibrationBonus&&q.calibrationTargetId===shot.id&&
   !result.calibrationUsed?q.calibrationBonus:0;
  const hit=linceHit(b,ctx,events,target,shot.damage+bonus,q.cardId,order,false,0);
  if(bonus){result.calibrationUsed=true;}
  if(hit.damage){
   const key=hit.target.kind==='escort'?'escortDamage':'machineDamage';
   result[key]+=hit.damage;
   result.targets.push({kind:hit.target.kind,id:hit.target.unit.id,
    damage:hit.damage,destroyed:hit.target.unit.destroyed});
  }
 }
 return result;
}
function falcoCalibrationShot(b,ctx,events,order){
 startNebulaVolley(ctx);
 const enemy=b.sides[other(ctx.who)],target=selectedEnemyTarget(enemy,order,b.ply);
 const shot={damage:0,escortDamage:0,machineDamage:0,moduleDamage:0,
  played:visiblePlayed(ctx.cards),targets:[]};
 if(!target||!['escort','machine'].includes(target.kind))return shot;
 const side=b.sides[ctx.who];
 if(!operational(side.ships[0],'weapons')||side.fireBlocked||side.fireDisabledUntil>b.ply){
  side.fireBlocked=false;side.fireDisabledUntil=0;
  events.push(emit(b,ctx.who,'no-shot','Taratura Falco: sparo bloccato'));
  return shot;
 }
 const hit=linceHit(b,ctx,events,target,1,ctx.falcoCalibration.cardId,order,false,0);
 if(!hit.damage)return shot;
 const key=hit.target.kind==='escort'?'escortDamage':'machineDamage';
 shot[key]=hit.damage;
 shot.targets.push({kind:hit.target.kind,id:hit.target.unit.id,damage:hit.damage,
  destroyed:hit.target.unit.destroyed});
 const q=side.falco?.pending;
 if(q&&q.shots.some(s=>s.id===hit.target.unit.id&&s.kind===hit.target.kind)&&
  !q.calibrationBonus){
  q.calibrationBonus=2;q.calibrationTargetId=hit.target.unit.id;
  events.push(emit(b,ctx.who,'falco-calibration',
   'Taratura riuscita: +2 danni a un solo colpo preparato sulla stessa unità',
   {cardId:ctx.falcoCalibration.cardId,pendingCardId:q.cardId,
    targetId:hit.target.unit.id}));
 }
 return shot;
}
function mergeFalcoShots(a,b){
 const empty={damage:0,escortDamage:0,machineDamage:0,moduleDamage:0,
  targets:[],played:[]};
 // Quando Falco non ha rilasciato una carica, conserva INTATTI bersaglio,
 // blocchi, tiro di emergenza e tutti gli altri metadati del tiro classico.
 if(!a)return {...empty,...b};
 if(!b)return {...empty,...a};
 return {...empty,...b,...a,
  damage:(a.damage||0)+(b.damage||0),
  escortDamage:(a.escortDamage||0)+(b.escortDamage||0),
  machineDamage:(a.machineDamage||0)+(b.machineDamage||0),
  moduleDamage:(a.moduleDamage||0)+(b.moduleDamage||0),
  targets:[...(a.targets||[]),...(b.targets||[])],
  played:[...new Set([...(a.played||[]),...(b.played||[])])]};
}


// Gli attacchi ionici hanno un colpo proprio, senza duplicare la salva ordinaria.
// Ogni comando Squalo sostituisce la salva ordinaria: mai due attacchi gratis.
// Vortiluce sostituisce la salva ordinaria con colpi esattamente dichiarati.
function resolveStormShots(b,ctx,events,order){
 startNebulaVolley(ctx);
 const side=b.sides[ctx.who],enemy=b.sides[other(ctx.who)];
 const command=ctx.stormAttacks[0];
 const units=stormUnits(enemy,b.ply);
 const primary=units.find(t=>t.kind===order.targetKind&&t.unit.id===order.targetId)||units[0];
 const second=units.find(t=>t.kind===order.stormSecondKind&&t.unit.id===order.stormSecondId&&
  t.unit.id!==primary?.unit.id)||units.find(t=>t.unit.id!==primary?.unit.id);
 const result={damage:0,escortDamage:0,machineDamage:0,moduleDamage:0,
  played:visiblePlayed(ctx.cards),targetKind:primary?.kind,targetId:primary?.unit?.id,targets:[]};
 if(!command||!primary)return result;
 if(side.fireBlocked||side.fireDisabledUntil>b.ply){
  side.fireBlocked=false;side.fireDisabledUntil=0;side.lastDisarmedPly=b.ply;
  events.push(emit(b,ctx.who,'no-shot','Vortiluce: Attacco bloccato'));return result;
 }
 const jam=side.buffs.filter(x=>x.kind==='jam').reduce((v,x)=>v+(x.power||0),0);
 side.buffs=side.buffs.filter(x=>x.kind!=='jam');
 const guard=enemy.buffs.filter(x=>x.kind==='guard'&&
  (x.untilPly==null||x.untilPly>b.ply)).reduce((v,x)=>v+(x.power||0),0);
 const power=Math.max(0,Math.max(1,side.ships[0].attackPower-
  enemy.ships[0].defensePower)+ctx.power+
  motherTerrainModifier(b,side).value-jam-guard);
 if(!power){
  events.push(emit(b,ctx.who,'block','Vortiluce: potenza zero, nessun colpo'));return result;
 }
 const record=(planned,amount,index=0)=>{
  if(!planned||!unitAlive(planned.unit))return {damage:0,target:planned};
  if(index>0&&planned.unit.id!==primary.unit.id&&
   cancelPrismaSecondaryHit(b,ctx,events,planned,primary))return {damage:0,target:planned};
  const hit=linceHit(b,ctx,events,planned,amount,command.id,order,false,0);
  if(hit.damage){
   const field=hit.target.kind==='escort'?'escortDamage':'machineDamage';
   result[field]+=hit.damage;
   result.targets.push({kind:hit.target.kind,id:hit.target.unit.id,
    damage:hit.damage,destroyed:hit.target.unit.destroyed});
  }
  return hit;
 };
 switch(command.action){
  case 'comb-wave':{
   // Copia indipendente dal campo: un KO non apre un nuovo bersaglio.
   const declared=[primary,...units.filter(t=>t.unit.id!==primary.unit.id)].slice(0,4);
   for(const [index,t] of declared.entries())record(t,1,index);
   break;
  }
  case 'rebound-lightning':{
   const first=record(primary,1);
   if(first.damage&&first.target.unit.destroyed&&second)record(second,power,1);
   break;
  }
  case 'thunder-reprise':{
   const state=ensureStormState(side);
   const repeated=state.lastHitsPly===b.ply-2&&state.lastHits.includes(
    primary.kind+':'+primary.unit.id);
   record(primary,repeated?3:1);
   events.push(emit(b,ctx.who,'storm-reprise',
    repeated?'Ripresa del tuono: bersaglio segnato, colpo da 3':
     'Ripresa del tuono: nessun segno precedente, colpo leggero',{
      cardId:command.id,repeat:repeated,targetId:primary.unit.id}));
   break;
  }
  case 'selective-discharge':{
   record(primary,1);
   record(primary,1);
   if(second){
    ctx.stormSinglePierceLeft=b.terrain?.id==='T06'?0:1;
    ctx.stormSingleTargetKind=second.kind;
    ctx.stormSingleTargetId=second.unit.id;
    record(second,1,2);
    ctx.stormSinglePierceLeft=0;
   }
   break;
  }
  case 'storm-quadrant':{
   record(primary,1);
   record(primary,1);
   if(second){record(second,1,2);record(second,1,3);}
   break;
  }
  default:throw Error('Comando Vortiluce sconosciuto: '+command.action);
 }
 return result;
}

// Un comando regale è una sola attivazione, anche se effettua due colpi.
// Frattura d'assedio è un unico colpo reale; non raddoppia la salva ordinaria.
function resolveObsidianShots(b,ctx,events,order={}){
 startNebulaVolley(ctx);
 const side=b.sides[ctx.who],enemy=b.sides[other(ctx.who)];
 const command=ctx.obsidianAttacks[0];
 const target=selectedEnemyTarget(enemy,order,b.ply);
 const result={damage:0,escortDamage:0,machineDamage:0,moduleDamage:0,
  played:visiblePlayed(ctx.cards),targetKind:target?.kind,
  targetId:target?.unit?.id,targets:[]};
 if(!command||!target||!['escort','machine'].includes(target.kind))return result;
 if(side.fireBlocked||side.fireDisabledUntil>b.ply){
  side.fireBlocked=false;side.fireDisabledUntil=0;side.lastDisarmedPly=b.ply;
  events.push(emit(b,ctx.who,'no-shot','Frattura Ossidiana bloccata dal Disarmo'));
  return result;
 }
 const jam=side.buffs.filter(x=>x.kind==='jam').reduce((n,x)=>n+(x.power||0),0);
 side.buffs=side.buffs.filter(x=>x.kind!=='jam');
 const guard=enemy.buffs.filter(x=>x.kind==='guard'&&
  (x.untilPly==null||x.untilPly>b.ply)).reduce((n,x)=>n+(x.power||0),0);
 const power=Math.max(0,Math.max(1,side.ships[0].attackPower-
  enemy.ships[0].defensePower)+ctx.power+
  motherTerrainModifier(b,side).value-jam-guard);
 if(!power){
  events.push(emit(b,ctx.who,'block','Frattura Ossidiana senza potenza sufficiente'));
  return result;
 }
 const hit=linceHit(b,ctx,events,target,power,command.id,order,false,0);
 if(hit.damage){
  const kind=hit.target.kind,key=kind==='machine'?'machineDamage':'escortDamage';
  result[key]=hit.damage;
  result.targets.push({kind,id:hit.target.unit.id,
   damage:hit.damage,destroyed:hit.target.unit.destroyed});
 }
 return result;
}

// Le due carte Attacco dell'Arca sostituiscono la salva ordinaria.
function resolveArkShots(b,ctx,events,order={}){
 startNebulaVolley(ctx);
 const side=b.sides[ctx.who],enemy=b.sides[other(ctx.who)];
 const attack=ctx.arkAttacks[0],first=selectedEnemyTarget(enemy,order,b.ply);
 const candidates=arkEnemyUnits(enemy);
 const second=candidates.find(t=>t.kind===order.arkSecondKind&&t.unit.id===order.arkSecondId&&
  t.unit.id!==first?.unit?.id)||candidates.find(t=>t.unit.id!==first?.unit?.id);
 const result={damage:0,escortDamage:0,machineDamage:0,moduleDamage:0,
  played:visiblePlayed(ctx.cards),targetKind:first?.kind,targetId:first?.unit?.id,targets:[]};
 if(!attack||!first||!['escort','machine'].includes(first.kind))return result;
 if(side.fireBlocked||side.fireDisabledUntil>b.ply){
  side.fireBlocked=false;side.fireDisabledUntil=0;side.lastDisarmedPly=b.ply;
  events.push(emit(b,ctx.who,'no-shot','Attacco Arca bloccato dal Disarmo'));
  return result;
 }
 const targets=attack.action==='astral-convergence'?[
  {target:first,damage:3},{target:second,damage:3}]:
  [{target:first,damage:1}];
 const repairTarget=side.escorts.find(e=>e.id===attack.repairEscortId&&unitAlive(e))||
  side.escorts.find(e=>unitAlive(e)&&e.hp<e.maxHp);
 for(const [i,entry] of targets.entries()){
  if(!entry.target||!unitAlive(entry.target.unit))continue;
  if(i>0&&cancelPrismaSecondaryHit(b,ctx,events,entry.target,first))continue;
  const hit=linceHit(b,ctx,events,entry.target,entry.damage,attack.id,order,false,0);
  if(!hit.damage)continue;
  const field=hit.target.kind==='machine'?'machineDamage':'escortDamage';
  result[field]+=hit.damage;
  result.targets.push({kind:hit.target.kind,id:hit.target.unit.id,
   damage:hit.damage,destroyed:hit.target.unit.destroyed});
  if(attack.action==='conserving-ray'&&repairTarget){
   const healed=arkHealEscort(b,side,repairTarget,1);
   if(healed)events.push(emit(b,ctx.who,'ark-repair',
    'Raggio conservativo salda '+repairTarget.name+' +'+healed,{
     cardId:attack.id,targetId:repairTarget.id,healed,triggerDamage:hit.damage}));
  }
 }
 return result;
}

function resolveRoyalShots(b,ctx,events,order={}){
 startNebulaVolley(ctx);
 const side=b.sides[ctx.who],enemy=b.sides[other(ctx.who)];
 const command=ctx.royalAttacks[0],units=royalUnits(enemy,b.ply);
 const first=units.find(t=>t.kind===order.targetKind&&t.unit.id===order.targetId)||
  units[0];
 const second=units.find(t=>t.kind===order.royalSecondKind&&
  t.unit.id===order.royalSecondId&&t.unit.id!==first?.unit.id)||
  units.find(t=>t.unit.id!==first?.unit.id);
 const result={damage:0,escortDamage:0,machineDamage:0,moduleDamage:0,
  played:visiblePlayed(ctx.cards),targetKind:first?.kind,
  targetId:first?.unit?.id,targets:[]};
 if(!command||!first)return result;
 if(ctx.royalRelay){
  const relay=royalSupports(side,b.ply).find(e=>e.id===ctx.royalRelayEscortId);
  if(!relay){
   events.push(emit(b,ctx.who,'no-shot','Relè della Corona: supporto non operativo',
    {cardId:command.id}));
   return result;
  }
 }
 if(!ctx.royalRelay&&!royalPart(side,'weapons')){
  events.push(emit(b,ctx.who,'no-shot','Comando regale perso: Arsenale distrutto',
   {cardId:command.id}));
  return result;
 }
 if(side.fireBlocked||side.fireDisabledUntil>b.ply){
  side.fireBlocked=false;side.fireDisabledUntil=0;side.lastDisarmedPly=b.ply;
  events.push(emit(b,ctx.who,'no-shot','Comando regale fermato dal Disarmo: costo non rimborsato',
   {cardId:command.id}));
  return result;
 }
 const jam=side.buffs.filter(x=>x.kind==='jam').reduce((n,x)=>n+(x.power||0),0);
 side.buffs=side.buffs.filter(x=>x.kind!=='jam');
 const guard=enemy.buffs.filter(x=>x.kind==='guard'&&
  (x.untilPly==null||x.untilPly>b.ply)).reduce((n,x)=>n+(x.power||0),0);
 const power=Math.max(0,Math.max(1,side.ships[0].attackPower-
  enemy.ships[0].defensePower)+ctx.power+
  motherTerrainModifier(b,side,command.action==='royal-rain'&&!ctx.royalRelay).value-jam-guard);
 if(power<=0){
  events.push(emit(b,ctx.who,'block','Comando regale senza potenza sufficiente',
   {cardId:command.id}));
  return result;
 }
 ctx.royalMotherShot=command.action==='royal-rain'&&!ctx.royalRelay;
 const attack=(target,amount,secondary=false)=>{
  if(!target||!unitAlive(target.unit))return;
  ctx.royalFirstShot=!secondary;
  if(secondary&&cancelPrismaSecondaryHit(b,ctx,events,target,first))return;
  const hit=linceHit(b,ctx,events,target,amount,command.id,order,false,0);
  if(!hit.damage)return;
  const field=hit.target.kind==='escort'?'escortDamage':'machineDamage';
  result[field]+=hit.damage;
  result.targets.push({kind:hit.target.kind,id:hit.target.unit.id,damage:hit.damage,
   destroyed:hit.target.unit.destroyed});
 };
 if(command.action==='royal-rain'){
  if(order.royalRainMode==='split'){
   attack(first,1);
   if(second)attack(second,1,true);
  }else attack(first,3);
  events.push(emit(b,ctx.who,'royal-rain',
   order.royalRainMode==='split'?'Pioggia reale: due colpi leggeri distinti':
    'Pioggia reale: un colpo pesante',{
     cardId:command.id,mode:order.royalRainMode==='split'?'split':'heavy',
     targetCount:result.targets.length}));
 }else if(command.action==='coordinated-judgment'){
  ctx.royalMotherShot=false; // Il colpo parte dal supporto che ha pagato la Difesa.
  attack(first,3);
 }else throw Error('Comando regale sconosciuto: '+command.action);
 return result;
}

function resolveSharkShots(b,ctx,events,order){
 startNebulaVolley(ctx);
 const side=b.sides[ctx.who],enemy=b.sides[other(ctx.who)];
 const command=ctx.sharkAttacks[0],selected=selectedEnemyTarget(enemy,order,b.ply);
 const result={damage:0,escortDamage:0,machineDamage:0,moduleDamage:0,
  played:visiblePlayed(ctx.cards),targetKind:selected?.kind,
  targetId:selected?.unit?.id,targets:[]};
 if(!selected||!command)return result;
 if(side.fireBlocked||side.fireDisabledUntil>b.ply){
  side.fireBlocked=false;side.fireDisabledUntil=0;side.lastDisarmedPly=b.ply;
  events.push(emit(b,ctx.who,'no-shot','Attacco Squalo bloccato: eventuali costi restano pagati'));
  return result;
 }
 const jam=side.buffs.filter(x=>x.kind==='jam').reduce((n,x)=>n+(x.power||0),0);
 side.buffs=side.buffs.filter(x=>x.kind!=='jam');
 const guard=enemy.buffs.filter(x=>x.kind==='guard'&&x.untilPly>b.ply)
  .reduce((n,x)=>n+(x.power||0),0);
 const power=Math.max(0,Math.max(1,side.ships[0].attackPower-
  enemy.ships[0].defensePower)+ctx.power+
  motherTerrainModifier(b,side).value-jam-guard);
 if(power<=0){
  events.push(emit(b,ctx.who,'block','Attacco Squalo fermato dai disturbi'));
  return result;
 }
 const action=command.action,bypass=action==='ruthless-response';
 if(bypass&&selected.kind!=='part')return result;
 if(!bypass&&!['escort','machine'].includes(selected.kind))return result;
 const amount=bypass?1:action==='retaliation-torpedo'?3:power;
 const hit=linceHit(b,ctx,events,selected,amount,command.id,order,bypass,0);
 if(hit.damage){
  const field={part:'damage',escort:'escortDamage',machine:'machineDamage'}[hit.target.kind];
  if(field)result[field]=hit.damage;
  result.targets.push({kind:hit.target.kind,id:hit.target.unit.id,
   damage:hit.damage,destroyed:hit.target.unit.destroyed});
 }
 return result;
}


// Attacchi Nefelarca: nessuna salva normale aggiuntiva o danni automatici.
function resolveNebulaShots(b,ctx,events,order){
 startNebulaVolley(ctx);
 const side=b.sides[ctx.who],enemy=b.sides[other(ctx.who)];
 const target=selectedEnemyTarget(enemy,order,b.ply),command=ctx.nebulaAttacks[0];
 const shot={damage:0,escortDamage:0,machineDamage:0,moduleDamage:0,
  targetKind:target?.kind,targetId:target?.unit?.id,played:visiblePlayed(ctx.cards),targets:[]};
 if(!target||!command||!['escort','machine'].includes(target.kind))return shot;
 if(side.fireBlocked||side.fireDisabledUntil>b.ply){
  side.fireBlocked=false;side.fireDisabledUntil=0;side.lastDisarmedPly=b.ply;
  events.push(emit(b,ctx.who,'no-shot','Attacco Nefelarca annullato dal blocco Armi'));
  return shot;
 }
 const jam=side.buffs.filter(x=>x.kind==='jam').reduce((n,x)=>n+(x.power||0),0);
 side.buffs=side.buffs.filter(x=>x.kind!=='jam');
 const guard=enemy.buffs.filter(x=>x.kind==='guard'&&(x.untilPly==null||x.untilPly>b.ply))
  .reduce((n,x)=>n+(x.power||0),0);
 const power=Math.max(0,Math.max(1,side.ships[0].attackPower-
  enemy.ships[0].defensePower)+ctx.power+
  motherTerrainModifier(b,side).value-jam-guard);
 if(!power){
  events.push(emit(b,ctx.who,'block','Attacco Nefelarca annullato dai disturbi'));
  return shot;
 }
 const damage=command.action==='polar-mist'?1:power;
 const hit=linceHit(b,ctx,events,target,damage,command.id,order,false,0);
 if(!hit.damage)return shot;
 const field=hit.target.kind==='escort'?'escortDamage':'machineDamage';
 shot[field]=hit.damage;
 shot.targets.push({kind:hit.target.kind,id:hit.target.unit.id,
  damage:hit.damage,destroyed:hit.target.unit.destroyed});
 if(command.action==='polar-mist'&&!hit.target.unit.destroyed){
  hit.target.unit.nebulaNoProtectionAppliedPly=b.ply+1;
  hit.target.unit.nebulaNoProtectionUntilPly=b.ply+2;
  events.push(emit(b,ctx.who,'nebula-frost',
   'Nebbia polare: nuove protezioni vietate a '+hit.target.unit.name+
   ' nel prossimo turno avversario',{
    cardId:command.id,targetKind:hit.target.kind,targetId:hit.target.unit.id,
    untilPly:hit.target.unit.nebulaNoProtectionUntilPly}));
 }
 return shot;
}

function resolveMantaShots(b,ctx,events,order){
 startNebulaVolley(ctx);
 const side=b.sides[ctx.who],enemy=b.sides[other(ctx.who)];
 const target=selectedEnemyTarget(enemy,order,b.ply),command=ctx.mantaAttacks[0];
 const shot={damage:0,escortDamage:0,machineDamage:0,moduleDamage:0,
  targetKind:target?.kind,targetId:target?.unit?.id,played:visiblePlayed(ctx.cards),targets:[]};
 if(!target||!['escort','machine'].includes(target.kind)||!command)return shot;
 if(side.fireBlocked||side.fireDisabledUntil>b.ply){
  side.fireBlocked=false;side.fireDisabledUntil=0;side.lastDisarmedPly=b.ply;
  events.push(emit(b,ctx.who,'no-shot','Attacco ionico bloccato'));return shot;
 }
 const jam=side.buffs.filter(x=>x.kind==='jam').reduce((n,x)=>n+(x.power||0),0);
 side.buffs=side.buffs.filter(x=>x.kind!=='jam');
 const guard=enemy.buffs.filter(x=>x.kind==='guard'&&(x.untilPly==null||x.untilPly>b.ply))
  .reduce((n,x)=>n+(x.power||0),0);
 const power=Math.max(0,Math.max(1,side.ships[0].attackPower-
  enemy.ships[0].defensePower)+ctx.power+
  motherTerrainModifier(b,side).value-jam-guard);
 if(!power){events.push(emit(b,ctx.who,'block','Attacco ionico fermato dai disturbi'));return shot;}
 const amount=command.action==='total-discharge'?3:power;
 const hit=linceHit(b,ctx,events,target,amount,command.id,order,false,0);
 if(!hit.damage)return shot;
 const key=hit.target.kind==='machine'?'machineDamage':'escortDamage';
 shot[key]=hit.damage;
 shot.targets.push({kind:hit.target.kind,id:hit.target.unit.id,damage:hit.damage,
  destroyed:hit.target.unit.destroyed});
 if(command.action==='arc-discharge'&&ctx.mantaSilence)
  applyCorvoSilence(b,ctx.who,hit.target.kind,hit.target.unit,events,command.id,order);
 if(command.action==='total-discharge'&&!hit.target.unit.destroyed)
  applyCorvoUnitBlock(b,ctx.who,'machine',hit.target.unit,events,command.id);
 return shot;
}

function motherTerrainModifier(b,side,motherShot=true){
 const raw=protectedTerrainModifier(terrainSalvoModifier(b.terrain,side.ships[0].id),side,b.ply,motherShot);
 return raw.value>0&&counterSuppresses(b,side,'D19')?{...raw,value:0,environment:0,affinity:0}:raw;
}

function resolveSalvo(b,ctx,events,order){
 ctx.terrainNormalSalvo=true;
 startNebulaVolley(ctx);
 const side=b.sides[ctx.who],defender=b.sides[other(ctx.who)],mother=side.ships[0],enemy=defender.ships[0];
 ctx.royalMotherShot=!ctx.independentWeaponShot;
 let selected=selectedEnemyTarget(defender,order,b.ply);
 if(!selected){events.push(emit(b,ctx.who,'no-shot','Bersaglio non valido'));return {damage:0};}
 if(side.fireBlocked||side.fireDisabledUntil>b.ply){
  side.fireBlocked=false;side.fireDisabledUntil=0;
  if(side.lastDisarmedPly!==b.ply-2){
   side.lastDisarmedPly=b.ply;events.push(emit(b,ctx.who,'no-shot','Questo attacco è bloccato'));return {damage:0,blocked:true};
  }
  events.push(emit(b,ctx.who,'card','Le Armi non possono essere bloccate per due turni consecutivi'));
 }
 const jam=side.buffs.filter(x=>x.kind==='jam').reduce((sum,x)=>sum+(x.power||0),0);
 side.buffs=side.buffs.filter(x=>x.kind!=='jam');
 const guardPower=defender.buffs.filter(x=>x.kind==='guard'&&(x.untilPly==null||x.untilPly>b.ply)).reduce((sum,x)=>sum+(x.power||0),0);
 const terrain=motherTerrainModifier(b,side,!ctx.independentWeaponShot);
 const modernShot=Number.isFinite(ctx.generatorShotDamage)||
  Number.isFinite(ctx.independentWeaponPowerShot);
 const emergency=!modernShot&&!operational(mother,'weapons');
 // La corazza riduce la potenza, ma non rende una nave invulnerabile.
 // Il tiro di emergenza conserva almeno 1 potenza prima degli effetti temporanei.
 const basePower=modernShot?
  Math.max(0,Number(ctx.generatorShotDamage??ctx.independentWeaponPowerShot)):
  Math.max(1,(emergency?1:mother.attackPower??1+mother.weaponRating)-(enemy.defensePower||0));
 const rawPower=Math.max(0,basePower+ctx.power+terrain.value-jam-guardPower);
 let power=modernShot||ctx.elementalShot?rawPower:supportNormalBoost(side,rawPower,b.ply);
 if(!ctx.independentWeaponShot){const reduced=applyExpansionWeakening(mother,power,b.ply);power=reduced.amount;if(reduced.reduced)events.push(emit(b,ctx.who,'robot-expansion-weaken-consume','Attacco indebolito: '+reduced.reduced+' HP',{cardId:reduced.cardId,targetId:mother.id,actualReduced:reduced.reduced}));}
 if(!modernShot&&!ctx.elementalShot)recordCoordinationBoost(b,ctx.who,events,side,rawPower,power,supportNormalBoost);
 if(power===0){events.push(emit(b,ctx.who,'block','Potenza zero: l’attacco fallisce'));return {damage:0,partId:order.partId,played:visiblePlayed(ctx.cards),power};}
 if(emergency)events.push(emit(b,ctx.who,'emergency-shot','Tiro di emergenza: l’Arsenale è distrutto'));
 const guards=protectingFleetUnits(defender,b.ply);
 const mantaFork=!!(order.mantaFork&&mantaForkActive(side,b.ply)&&mantaCapacitorActive(side,b.ply));
 if(mantaFork){
  if(!spendMantaEnergy(side,b.ply,1))throw Error('Forcella senza energia');
  ensureMantaState(side).lastForkPly=b.ply;
  events.push(emit(b,ctx.who,'card','Forcella ionica divide il tiro in due colpi leggeri',
   {cardId:'nx-r02-07'}));
 }
 if(selected.kind==='part'&&linceMarkedRouteReady(side,b.ply,selected.unit.id)){
  if(!cancelLinceBypass(b,ctx.who,events,side.lince.route.cardId)){
   ctx.bypass=true;ctx.routeMarkedBypass=true;
  }
 }
 if(['part','module'].includes(selected.kind)&&guards.length&&!ctx.bypass){
   selected={kind:guards[0].kind,unit:guards[0].unit};
   ctx.sharkPrimary={kind:selected.kind,id:selected.unit.id};
  }
 // Aggiramento abilita un solo componente dietro le unità: multicolpo non
 // moltiplica un'eccezione di accesso in un attacco all'intera madre.
 const count=mantaFork?2:guards.length&&selected.kind==='part'&&ctx.bypass?1:
  Math.min(4,(emergency?1:ctx.multiTargets)+(b.terrain?.id==='T10'&&!counterSuppresses(b,side,'D19')?1:0));
 const forkUnits=mantaFork?mantaEnemyUnits(defender):[];
 const otherFork=forkUnits.find(x=>x.kind===order.mantaSecondTargetKind&&
  x.unit.id===order.mantaSecondTargetId&&x.unit.id!==selected.unit.id)||
  forkUnits.find(x=>x.unit.id!==selected.unit.id);
 let targets=mantaFork?[selected,...(otherFork?[otherFork]:[])]:selected.kind==='part'?
  (side.ruleset===HP_SYNC_RULESET?[selected]:
   [selected,...enemy.parts.filter(p=>unitAlive(p)&&p!==selected.unit).slice(0,count-1).map(unit=>({kind:'part',unit}))]):
  selected.kind==='module'?[selected]:
   [selected,...guards.filter(g=>g.unit!==selected.unit).slice(0,count-1).map(g=>({kind:g.kind,unit:g.unit}))];
 if(side.ruleset===HP_SYNC_RULESET){
  const second=defender.escorts.find(e=>unitEnabled(e,b.ply)&&e.id!==selected.unit.id&&
   (!order.planciaSecondTargetId||e.id===order.planciaSecondTargetId));
  if(selected.kind==='escort'&&second&&power>1&&planciaSplitCount(side,b.ply)>0&&
   consumePlanciaSplit(side,b.ply)){
   const primary=Math.max(1,Math.min(power-1,Number.isInteger(order.planciaSplitAmount)?order.planciaSplitAmount:Math.ceil(power/2)));
   targets=[{...selected,splitAmount:primary},{kind:'escort',unit:second,splitAmount:power-primary}];
  }
  // Il sabotaggio si applica anche ai due bersagli creati
  // dall'amplificazione, altrimenti quella aggirerebbe il blocco.
  if(targets.length>1&&consumePlanciaRestriction(defender,b.ply))targets=[targets[0]];
 }
 ctx.pierceLeft=b.terrain?.id==='T06'&&!terrainImmunity(b.sides[ctx.who],b.ply)?0:ctx.pierce;
 const hits=[],weaponContacts=[];
 for(const [hitIndex,planned] of targets.entries()){
  if(mother.hp<=0||enemy.hp<=0)break;
  ctx.royalFirstShot=hitIndex===0;
  if(hitIndex>0&&cancelPrismaSecondaryHit(b,ctx,events,planned,selected))continue;
  if(interceptHologramHit(b,ctx,events,planned,planned.splitAmount??power,{protectingFleetUnits,motherPart,linceHit,startNebulaVolley,emit}))continue;
  const redirected=redirectFleetHit(b,ctx,events,planned);
  const {kind,unit}=redirected;
  if(blockNebulaRepeat(b,ctx,events,redirected))continue;
  if(!unitAlive(unit))continue;
  if(blockHit(b,defender,kind,unit,ctx,events)){if(ctx.independentWeaponShot)weaponContacts.push({id:unit.id,kind,slot:unit.slot,damage:0,defenseBlocked:true});continue;}
  if(stormNetStops(b,ctx,events,redirected))continue;
  let amount=stormConsumeHeavy(b,ctx,events,redirected,
   planned.splitAmount!=null?planned.splitAmount:mantaFork?1:
   (planned.kind==='part'&&side.ruleset!==HP_SYNC_RULESET)||
   planned.kind==='module'||redirected.royalSameDamage?1:
   power+(kind==='escort'&&redirected.stormOriginKind!=='machine'&&b.terrain?.id==='T04'&&!counterSuppresses(b,side,'D19')?1:0));
  if(hitIndex===0&&!mantaFork&&['escort','machine'].includes(kind)&&
   arkModuleActive(side,'nx-l04-07',b.ply)&&
   side.ark?.repairedPly===b.ply&&side.ark.launcherUsedPly!==b.ply){
   side.ark.launcherUsedPly=b.ply;
   amount=Math.max(3,amount);
   events.push(emit(b,ctx.who,'ark-launcher',
    'Lanciatore di stelle: dopo una vera riparazione, colpo normale pesante',{
     cardId:'nx-l04-07',targetKind:kind,targetId:unit.id,damage:amount}));
  }
  const afterArmor=obsidianTransformDamage(b,ctx,events,redirected,amount);
  const damage=royalDistributeDamage(b,ctx,events,defender,kind,unit,
   sharkCapDamage(b,defender,kind,unit,
   mantaCapDamage(b,defender,kind,unit,afterArmor,events),events));
  if(ctx.independentWeaponShot)weaponContacts.push({id:unit.id,kind,slot:unit.slot,damage,destroyed:unit.destroyed,defenseBlocked:false});
  if(damage){
   hits.push({id:unit.id,kind,slot:unit.slot,damage,destroyed:unit.destroyed,
    name:kind==='part'?VITAL_LABELS[unit.id]:unit.name});
   flushImmediateContact(b,ctx,events,ctx.counterAttackCardId);
   onLinceDamage(b,ctx,events,{kind,unit,damage},order,kind==='part'&&ctx.bypass);
   onCorvoDamage(b,ctx,events,{kind,unit,damage},null);
   onSharkAttackHit(b,ctx,events,{kind,unit,damage});
   stormOnHit(b,ctx,events,{kind,unit,damage});
   chargeMantaOnDamage(b,ctx.who,damage,events);
  }else flushImmediateContact(b,ctx,events,ctx.counterAttackCardId);
 }
 const damage=hits.filter(h=>h.kind==='part').reduce((sum,h)=>sum+h.damage,0);
 const escortDamage=hits.filter(h=>h.kind==='escort').reduce((sum,h)=>sum+h.damage,0);
 const machineDamage=hits.filter(h=>h.kind==='machine').reduce((sum,h)=>sum+h.damage,0);
 const moduleDamage=hits.filter(h=>h.kind==='module').reduce((sum,h)=>sum+h.damage,0);
 const main=selected.unit,targetKind=selected.kind;
 const data={shipIndex:0,shipName:enemy.name,partId:targetKind==='part'?main.id:order.partId||null,
  targetKind,targetId:main.id,damage,escortDamage,machineDamage,moduleDamage,destroyed:main.destroyed,
  escortSlot:targetKind==='escort'?main.slot:null,machineSlot:targetKind==='machine'?main.slot:null,
  escortName:targetKind==='escort'?main.name:null,escortDestroyed:targetKind==='escort'&&main.destroyed,
  played:visiblePlayed(ctx.cards),targets:hits,terrainBonus:terrain.value,power,emergency,
  ...(ctx.independentWeaponShot?{
   independentWeaponShot:true,weaponContacts,weaponChargeContributions:ctx.independentWeaponDetails||[],
   weaponContributors:[...new Set(ctx.independentWeaponContributors||[])]
  }:{})};
 events.push(emit(b,ctx.who,'impact',hits.length?'Attacco: '+hits.map(h=>h.name+' −'+h.damage).join(', '):'Tutti i colpi sono stati bloccati',data));
 triggerReactions(b,ctx.who,damage+escortDamage+machineDamage+moduleDamage,events);
 return data;
}
function finishTurn(b,ctx,events){
 if(b.ruleset===HP_SYNC_RULESET){
  events.push(...settleIndependentSupportDamage(b,ctx.who));
  events.push(...resolveIndependentSupportOwnTurn(b,ctx.who,{
   hit:(support,target,raw,localEvents)=>counterDirectSupportImpact(b,ctx.who,support,target,raw,localEvents),
   postHit:(support,target,actual,localEvents)=>{
    const j=peakJournals.get(b),contact=j?.supportContact;
    if(contact){delete j.supportContact;finishPeakContact(b,contact,localEvents);}
    const enemy=b.sides[other(ctx.who)];
    if(b.robotExpansionReview&&actual>0)enemy.weaponObservedHpLoss=(enemy.weaponObservedHpLoss||0)+actual;
    tryImmediateRobot(b,ctx.who,{kind:target===enemy.ships[0]?'part':'escort',id:target.id,damage:actual},localEvents,ctx.nowMs);
   },
   onDeath:(bb,owner,attacker,unit,localEvents)=>reviveRemainderSupport(bb,owner,attacker,unit,localEvents,{settle:false})
  }));
 }
 arkCustodianTurn(b,ctx,events);
 royalSovereignTurn(b,ctx,events);
 stormEndOwnTurn(b,ctx,events);
 mantaNavigatorTurn(b,ctx,events);
 const side=b.sides[ctx.who];
 // Un turno senza carte risolte e senza danni con mano piena permette
 // ricambio FISICO a costo del turno: una carta scartata, una nuova
 // pescata dal proprio mazzo/scarti. Niente Energia o attacco gratuito.
 if(b.strategicNoDeterioration&&ctx.cards.length===0&&!side.sequentialPlayed?.length&&
  !ctx.order?.activateElemental&&!(side.lastDamage>0)&&
  side.hand.length>=FLEET_HAND_SIZE){
  const requested=ctx.order?.recoverHandCardIndex;
  const index=Number.isInteger(requested)&&requested>=0&&
   requested<side.hand.length?requested:0;
  const [discarded]=side.hand.splice(index,1);
  side.discard.push(discarded);
  side.handRecoveries=(side.handRecoveries||0)+1;
  events.push(emit(b,ctx.who,'hand-recovery',
   'Mano bloccata: una carta scartata per il ricambio di fine turno',
   {cardId:discarded,paidOwnTurn:true}));
 }
 recordCharacterEnergyRecharge(b,ctx.who,events,ctx.characterPriorRechargeTurn);
 endCharacterTurn(b,ctx.who,ctx.order?.character,events);
 settleCounterRobotSwap(b,b.ply+1,events);
 cleanupRemainderTempCards(b,b.ply+1);
 ctx.cards=[...(side.sequentialPlayed||[]),...ctx.cards];
 delete side.sequentialPlayed;
 delete side.sequentialBypass;
 side.turnCount++;refill(b,side);
 if(side.priorityPending&&side.commander?.untilPly<=b.ply+2)clearPriority(b,side);
 completeFleetTurn(b,ctx,events);
 startTurnSupports(b,events);
}

// Called once for the opening turn and once after each change of player.
// Keep the phase playing so per-second effects continue during the choice.
function startTurnSupports(b,events){
 synchronizeRemainderSuppressions(b);
 if(b.phase!=='playing')return;
 beginCharacterTurn(b,events);
 const side=b.sides[b.turn];
 // Select living slots once, before wind shear and scouting. A destruction
 // cannot move an Epic suspension onto the other slot later in the turn.
 delete side.commandSuspended;
 if(side.independentSupportRoster&&side.ruleset===HP_SYNC_RULESET){
  const count=commandPassiveSuspensions(side,b.ply);
  const affected=count?side.escorts.filter(e=>e.hp>0&&!e.destroyed&&e.linked!==false&&!waterHidden(side,e,b.ply)&&
   (e.silencedUntilPly||0)<=b.ply&&(e.disabledUntilPly||0)<=b.ply&&(e.jammedUntilPly||0)<=b.ply&&
   (e.supportSkillIds||[e.supportSkillId]).some(id=>id&&id!=='sacrifice'))
   .sort((a,z)=>a.slot-z.slot).slice(0,count):[];
  if(affected.length)side.commandSuspended={ply:b.ply,slots:affected.map(e=>e.slot)};
  for(const e of affected)events.push(emit(b,b.turn,'escort',
   e.name+' · bonus passivo sospeso dalla Centralina',{escortSlot:e.slot,component:'command'}));
 }
 applyWindShear(b,events,emit,enforceDestroyedSystems);
 const scouts=livingSkillSupports(b.sides[b.turn],'extra-draw',b.ply).slice(0,2).map(e=>({
  slot:e.slot,rarity:escortRarity(e)||'Comune'
 }));
 b.scouting=processScouting(b,events,scouts,0);
}

// Never put the candidate IDs in the public events or log.
function takeScoutingCard(side,count,index){
 const candidates=side.deck.splice(0,count);
 side.hand.push(candidates.splice(index,1)[0]);
 side.deck.push(...candidates);
}
function processScouting(b,events,scouts,drawn){
 const side=b.sides[b.turn];
 for(let i=0;i<scouts.length;i++){
  recycleFleetDiscard(b,side);
  const {rarity,slot}=scouts[i];
  const count=Math.min(side.deck.length,Math.round(supportFactor(side)*scoutingDepth(rarity)));
  if(!count)break;
  recordCharacterSupportBoost(b,b.turn,events,count,Math.min(side.deck.length,scoutingDepth(rarity)),{count},{privateTo:b.turn});
  if(b.scoutingPlayer===b.turn)
   return {who:b.turn,slot,rarity,count,drawn,remaining:scouts.slice(i+1)};
  // For automatic turns prefer the highest rarity, then original deck order.
  const rank=j=>scoutingDepth(exclusiveRarityAtLevel(card(side.deck[j]),side.ships[0].level));
  let best=0;
  for(let j=1;j<count;j++)if(rank(j)>rank(best))best=j;
  takeScoutingCard(side,count,best);
  drawn++;
 }
 if(drawn)events.push(emit(b,b.turn,'support-draw','Pescata aggiuntiva: +'+drawn+' carte'));
 return null;
}

export function chooseScoutingCard(battle,index,nowMs){
 const pick=battle?.scouting;
 if(!pick||battle.phase!=='playing'||battle.turn!==pick.who||!Number.isInteger(index)||index<0||index>=pick.count)
  throw new RangeError('Scelta Cartasonda non valida');
 const b=clone(battle);
 takeScoutingCard(b.sides[pick.who],pick.count,nowMs>=b.deadlineMs?0:index);
 b.scouting=processScouting(b,b.lastEvents??=[],pick.remaining,pick.drawn+1);
 return b;
}

function completeFleetTurn(b,ctx,events){
 const side=b.sides[ctx.who];
 // La Scarica ha gia' risolto e va negli scarti: lo slot Attacco torna libero.
 side.attackSlots=(side.attackSlots||[]).map(id=>
  card(id)?.effectSpec?.type==='siphonStrike'?null:id);
 // Ogni turno PROPRIO consuma la stessa quota, indipendentemente
 // da quanto tempo reale il giocatore ha usato per premere ESEGUI.
 // Non c'e deterioramento: gli HP scendono solo per danni reali.
 if(b.strategicNoDeterioration&&b.phase==='playing'&&
  b.sides.A.ships[0].hp>0&&b.sides.B.ships[0].hp>0){
  const quota=b.strategicSecondsPerTurn;
  const state=advanceTimedComponents(side,(side.componentElapsedSeconds||0)+quota,
   {drainFraction:0});
  for(const id of state.newlyExpired)events.push(emit(b,ctx.who,
   'component-expired',id+' esaurito dopo '+state.elapsedSeconds+
   ' secondi strategici personali',{component:id,atOwnSecond:state.elapsedSeconds}));
  enforceDestroyedSystems(side,b.ply);
 }
 const tactical=coveredTacticalPlan(b,ctx.who,ctx.cards.length+(ctx.immediateCharacterPlayed?1:0),remainderTrapCanTrigger);
 if(tactical&&commitRemainderTrap(b,tactical,events))b.sides[tactical.owner].counterRemainderTacticalPly=tactical.nextOwnPly;
 if(side.counterRemainderTacticalPly===b.ply)delete side.counterRemainderTacticalPly;
 delete side.counterCharacterCancelledPly;
 if(b.robotExpansionReview){side.expansionPreviousPlayedCount=ctx.cards.length+(ctx.immediateCharacterPlayed?1:0);side.expansionPreviousPlayedPly=b.ply;side.expansionHpLossAtOwnEnd=side.weaponObservedHpLoss||0;}
 side.lastPlayed=visiblePlayed(ctx.cards);b.ply++;b.round=1+Math.floor(b.ply/2);b.turn=other(ctx.who);
 for(const key of ['A','B'])restoreStrategyStates(b,key,{events,emit});
 b.terrain=activeTerrain(b.terrain,b.ply);
 tickProvisionalBurns(b,events,{limitedMotherDamage,emit});
 tickElementalComboBurns(b,events);
 b.turnStartedAtMs=ctx.nowMs;b.supportSecondsProcessed=0;
 for(const [id,side] of Object.entries(b.sides)){
  expireSide(side,b.ply,b,events,id);corvoSafetySwitch(b,id,events);
 }
 for(const key of ['A','B'])restoreStrategyStates(b,key,{events,emit});
 synchronizeRemainderSuppressions(b);
 if(b.sides.A.ships[0].hp>0&&b.sides.B.ships[0].hp>0)startElementalCounterTurn(b,events,{emit,roll});
 const modern=b.ruleset===HP_SYNC_RULESET;
 const deadA=modern?b.sides.A.ships[0].hp<=0:allVitalsDestroyed(b.sides.A.ships[0]);
 const deadB=modern?b.sides.B.ships[0].hp<=0:allVitalsDestroyed(b.sides.B.ships[0]);
 if(deadA||deadB){b.phase='finished';b.winner=deadA&&deadB?'draw':deadA?'B':'A';
  b.finishReason=modern?(deadA&&deadB?'Entrambe le navi madri distrutte.':'Nave madre a zero HP.'):
   deadA&&deadB?'Entrambe le navi hanno perso tutti i componenti.':'Una nave ha perso tutti i suoi componenti.';}
 else if(b.ply>=2*FLEET_MAX_ROUNDS){
  b.phase='finished';b.winner='draw';b.finishReason='Pareggio: raggiunto il limite di '+MAX_FLEET_ROUNDS+' round.';
  events.push(emit(b,'system','finish','Pareggio dopo '+FLEET_MAX_ROUNDS+' round'));
 }
 if(b.phase==='finished'){
  b.finishedAtMs=ctx.nowMs;events.push(emit(b,'system','finish','Partita terminata: '+b.winner));
 }
 b.deadlineMs=ctx.nowMs+FLEET_TURN_SECONDS*1000;b.lastEvents=events;
}
// Direct Support impacts are already calibrated outside the Mother/Robot
// attack pipeline. Counter defenses can still intercept them, without adding
// elemental modifiers or triggering the Mother-only burn/Robot-only freeze.
function counterDirectSupportImpact(b,who,support,target,raw,events,autonomous=true){
 const reduced=applyExpansionWeakening(support,raw,b.ply,{autonomous});raw=reduced.amount;if(reduced.reduced)events.push(emit(b,who,'robot-expansion-weaken-consume','Attacco indebolito: '+reduced.reduced+' HP',{cardId:reduced.cardId,targetId:support.id,actualReduced:reduced.reduced}));
 const defender=b.sides[other(who)],kind=target===defender.ships[0]?'part':'escort';
 const ctx={who,attackElement:support.element||b.sides[who].ships[0].element,
  counterAttackCardId:support.catalogSupportId};
 let amount=counterWallImpact(b,ctx,events,emit,discardDefense,defender,kind,target,raw);
 amount=counterPreventImpact(b,ctx,events,emit,defender,kind,target,amount);
 amount=applyRemainderContact(b,ctx,events,defender,kind,target,amount);
 const expShield=target.robotExpansionShield;if(expShield?.untilPly>b.ply&&expShield.amount>0&&amount>0){const absorbed=Math.min(amount,expShield.amount);amount-=absorbed;expShield.amount-=absorbed;if(expShield.amount<=0)delete target.robotExpansionShield;events.push(emit(b,who,'robot-expansion-shield-absorb','Scudo Robot Attack: '+absorbed+' HP',{actualAbsorbed:absorbed,targetId:target.id,cardId:expShield.cardId}));}
 const contact=beginPeakContact(b,who,kind,target,ctx),journal=peakJournals.get(b);
 const actual=kind==='part'?limitedPeakMotherLoss(target,amount,b.ply,contact):peakLoss(contact,target.id,Math.min(target.hp,amount));
 counterAfterImpact(b,ctx,events,emit,advanceTimedComponents,defender,actual);
 if(contact)journal.supportContact=contact;
 return actual;
}
// Instant action. Advance real-time effects before checking HP, never the turn.
export function sacrificeIndependentFleetSupport(battle,who,supportId,nowMs=Date.now()){
 if(battle?.phase!=='playing'||battle.turn!==who||battle.ruleset!==HP_SYNC_RULESET||
  !Number.isFinite(nowMs)||!Number.isFinite(battle.deadlineMs)||
  nowMs<battle.deadlineMs-FLEET_TURN_SECONDS*1000||nowMs>=battle.deadlineMs)
  return {ok:false,battle,events:[],reason:'Puoi sacrificare il supporto solo durante i tuoi 30 secondi'};
 const timed=advanceFleetCombatTime(battle,nowMs);
 const b=clone(timed.battle),events=[...timed.events];
 const side=b.sides[who],enemy=b.sides[other(who)];
 const e=livingSkillSupports(side,'sacrifice',b.ply).find(u=>u.id===supportId);
 if(b.phase!=='playing'||side.ships[0].hp<=0||enemy.ships[0].hp<=0||
  !e||!(e.maxHp>0)||e.hp<e.maxHp*.8)
  return {ok:false,battle:timed.battle,events,reason:'Serve un supporto operativo con Sacrificio e almeno l’80% degli HP'};
 e.hp=0;e.destroyed=true;e.linked=false;
 // Sacrificing a fusion also triggers Energy Conversion or Final Storm.
 e.supportObservedHp=0;
 e.supportDeathResolved=!phoenixCopies(e)&&!e.supportSkillIds?.includes('death-storm');
 const mother=enemy.ships[0],rawDamage=Math.max(1,Math.ceil(mother.maxHp*.25));
 const damage=counterDirectSupportImpact(b,who,e,mother,rawDamage,events,false);
 mother.hp=Math.max(0,mother.hp-damage);
 if(b.robotExpansionReview&&damage>0)enemy.weaponObservedHpLoss=(enemy.weaponObservedHpLoss||0)+damage;
 events.push(emit(b,who,'support-sacrifice',
  e.name+' si sacrifica: −'+damage+' HP alla madre avversaria',
  {supportId:e.catalogSupportId,slot:e.slot,target:'mother',damage}));
 tryImmediateRobot(b,who,{kind:'part',id:mother.id,damage},events,nowMs);
 side.instantSacrificeDamage=(side.instantSacrificeDamage||0)+damage;
 events.push(...settleIndependentSupportDamage(b,who));
 if(mother.hp<=0||side.ships[0].hp<=0){
  b.phase='finished';b.winner=mother.hp<=0&&side.ships[0].hp<=0?'draw':mother.hp<=0?who:other(who);b.finishedAtMs=nowMs;
  b.finishReason='Nave madre a zero HP.';
  events.push(emit(b,'system','finish','Partita terminata: '+b.winner));
 }
 b.lastEvents=events;
 return {ok:true,battle:b,events,damage};
}
// Una sola funzione per far avanzare i supporti e i tre timer della nuova
// partita; i test storici senza modalita' Generatore restano invariati.
export function advanceFleetCombatTime(battle,nowMs){
 // Veleno e Rigenerazione sono effetti al SECONDO REALE durante i 30s
 // di preparazione (anche se le carte nuove non sono ancora risolte).
 // Solo i TIMER DEI COMPONENTI usano la quota strategica per turno.
 const timed=advanceNextCommandAcceleration(advanceIndependentSupportTime(battle,nowMs,{onDeath:(bb,owner,attacker,unit,ev)=>reviveRemainderSupport(bb,owner,attacker,unit,ev,{settle:false})}),nowMs,{clone,emit,enforceDestroyedSystems});
 if(battle?.strategicNoDeterioration)return timed;
 if(!battle?.newGeneratorCombat||timed.battle?.phase!=='playing')
  return timed;
 // Test strategico opt-in: i tre componenti si consumano a quota fissa
 // alla conclusione del PROPRIO turno, non durante la preparazione.
 // La battaglia ufficiale e le abilita' in tempo reale sono invariate.
 if(timed.battle.componentClockMode==='strategy-per-turn')return timed;
 // Sperimentazione opt-in: sul turno avversario il cronometro del
 // giocatore fermo non scorre. La modalita live esistente resta invariata.
 if(timed.battle.componentClockMode==='active-player-only'){
  const b=timed.changed?timed.battle:clone(timed.battle);
  const advanced=advanceBattleActivePlayerComponentClock(b,nowMs);
  if(advanced.changed)for(const side of Object.values(advanced.battle.sides))
   enforceDestroyedSystems(side,advanced.battle.ply);
  return {battle:advanced.battle,events:[...timed.events,...advanced.events],
   changed:timed.changed||advanced.changed};
 }
 const elapsed=Math.max(0,Math.floor((nowMs-timed.battle.startedAtMs)/1000));
 if(elapsed<=(timed.battle.componentClockSeconds||0))return timed;
 const b=timed.changed?timed.battle:clone(timed.battle);
 const advanced=advanceBattleComponentClock(b,elapsed);
 for(const side of Object.values(advanced.battle.sides))
  enforceDestroyedSystems(side,advanced.battle.ply);
 return {battle:advanced.battle,events:[...timed.events,...advanced.events],changed:true};
}
// Shared action context. Immediate actions and end of turn must use the
// same effect implementation; never run a complete turn to apply one card.
function createFleetActionContext(who,nowMs,order){
 return {who,nowMs,order,cards:[],auroraAttacks:[],linceAttacks:[],prismaAttacks:[],corvoAttacks:[],
  falcoReleased:false,falcoPrepared:false,falcoCalibration:null,mantaAttacks:[],mantaSilence:false,
  sharkAttacks:[],sharkPierceLeft:0,sharkBypass:false,sharkLureUsed:false,sharkPrimary:null,
  nebulaAttacks:[],nebulaPierceLeft:0,nebulaUnredirectableCardId:null,
  stormAttacks:[],stormSinglePierceLeft:0,stormEscortVictims:new Set(),
  royalAttacks:[],royalSupportCommand:false,royalRelay:false,
  royalMotherShot:false,royalLanceUsed:false,royalSplitExtra:0,
  obsidianAttacks:[],obsidianPrepared:false,obsidianReleased:false,
  obsidianFractureDeclared:null,obsidianPierceLeft:0,
  obsidianNoRedirect:false,obsidianGuardArmed:false,
  arkAttacks:[],arkRepairEvents:[],arkNormalBoost:false,
  stormHitIds:new Set(),stormSuppressChain:false,stormFrontUsed:false,stormChainPlan:null,
  nebulaVolleySerial:0,nebulaSeen:new Map(),
  bypassPlayed:false,
  power:0,pierce:0,bypass:false,multiTargets:1,pierceLeft:0,effectSerial:0,
  independentWeaponPower:0,generatorShotDamage:null};
}
function finishRevealedStrategyWeapons(b,ctx,events,order,revealed,weaponEventsStart,weaponShot){
 const who=ctx.who,side=b.sides[who];
 // Le Armi rivelate dalla Strategia 32 usano i normali risolutori, poi
 // quelle che richiedono un turno preparatorio o una combinazione effettuano
 // un colpo immediato con il danno nominale stampato sulla carta.
 for(const machine of revealed){
  const fired=events.slice(weaponEventsStart).some(e=>e.machineId===machine.id&&
   (e.kind==='next-weapon-shot'||e.kind==='weapon-base-shot'||
    e.kind==='weapon-cryo-shot'||e.kind==='weapon-multi-shot'||
    e.kind==='weapon-designed-shot'||e.kind==='weapon-provisional-shot')&&
   (e.actualDamage>0||e.defenseBlocked||e.blocked||
    e.impacts?.some(hit=>hit.actualDamage>0||hit.defenseBlocked)));
  if(fired||side.fireBlocked||side.fireDisabledUntil>b.ply||
   side.ships[0].hp<=0||b.sides[other(who)].ships[0].hp<=0)continue;
  const enemy=b.sides[other(who)],guards=protectingFleetUnits(enemy,b.ply),
   requested=selectedEnemyTarget(enemy,order,b.ply),
   target=requested&&(!guards.length||!['part','module'].includes(requested.kind))?
    requested:guards.length?{kind:guards[0].kind,unit:guards[0].unit}:
    selectedEnemyTarget(enemy,{targetKind:'part',targetId:'weapons'},b.ply);
  const spec=card(machine.sourceCardId)?.effectSpec;
  const nominal=machine.baseDamage||machine.weaponProfile?.baseDamage||
   machine.weaponProfile?.damages?.[0]||machine.soloDamage||machine.chainDamage||
   Math.max(1,Math.round(side.ships[0].attackPower/3));
  const power=arsenalBonus(side,machine,b.ply,nominal);
  const oldElement=ctx.attackElement,oldMachine=ctx.activeWeaponMachineId;
  ctx.attackElement=machine.weaponElementId;ctx.activeWeaponMachineId=machine.id;
  const hit=target&&power>0?linceHit(b,ctx,events,target,power,machine.sourceCardId,order,false,0):
   {damage:0,target};
  ctx.attackElement=oldElement;ctx.activeWeaponMachineId=oldMachine;
  // Un'Arma con un proiettile rinviato non può sparare di nuovo dopo essere
  // stata scartata dalla Strategia.
  if(side.nextEclipsePending?.machine?.id===machine.id)side.nextEclipsePending=null;
  events.push(emit(b,who,'strategy-weapon-shot',machine.name+' · colpo rivelato',{
   cardId:machine.sourceCardId,machineId:machine.id,machineSlot:machine.slot,
   elementId:machine.weaponElementId,nominalDamage:spec?.baseDamage||nominal,
   actualDamage:hit.damage||0,targetKind:hit.target?.kind||null,
   targetId:hit.target?.unit?.id||null}));
  weaponShot=mergeFalcoShots(weaponShot,{damage:hit.target?.kind==='part'?hit.damage||0:0,
   escortDamage:hit.target?.kind==='escort'?hit.damage||0:0,
   machineDamage:hit.target?.kind==='machine'?hit.damage||0:0,
   moduleDamage:hit.target?.kind==='module'?hit.damage||0:0,
   targets:hit.damage&&hit.target?[{kind:hit.target.kind,id:hit.target.unit.id,
    damage:hit.damage,destroyed:!!hit.target.unit.destroyed}]:[],played:[machine.sourceCardId]});
 }
 for(const machine of revealed)
  if(machine.sourceCardId&&!machine.cardDiscarded)side.discard.push(machine.sourceCardId);
 side.machines=side.machines.filter(m=>!m.strategyVirtual);
 ctx.activeWeaponMachineId=null;ctx.counterAttackCardId=null;
 return weaponShot;
}
export function resolveFleetNextTurn(battle,who,order={},nowMs=0){
 if(battle?.ruleset!==HP_SYNC_RULESET||!peakEntry(battle,who))return resolveFleetNextTurnOnce(battle,who,order,nowMs);
 const trace=makePeakTrace(who);
 const preview=resolveFleetNextTurnOnce(battle,who,order,nowMs,trace);
 if(!preview.ok)return preview;
 const selected=choosePeakTrace(trace);
 if(!selected)return preview;
 const journal=makePeakTrace(who,'commit',selected);
 const committed=resolveFleetNextTurnOnce(battle,who,order,nowMs,journal);
 if(!committed.ok||journal.applied!==1)throw Error('D01 committed turn mismatch');
 return committed;
}
function resolveFleetNextTurnOnce(battle,who,order={},nowMs=0,peakJournal=null){
 // Risolvi gli effetti temporizzati REALMENTE trascorsi (massimo 30s).
 // I tick gia' elaborati durante la preparazione non si ripetono.
 // I timer dei componenti rimangono a quota fissa in finishTurn.
 const timed=advanceFleetCombatTime(battle,nowMs);
 if(order?.cards?.length>0&&
  (timed.battle?.sides?.[who]?.provisionalHandFrozenUntilMs||0)>nowMs)
  return {ok:false,reason:'Mano congelata, il timer continua',
   battle:timed.battle,events:timed.events};
 if(timed.battle.phase==='finished')
  return {ok:true,battle:timed.battle,events:timed.events,shot:{damage:0,timedFinish:true}};
 // Plancia fuori uso: la scelta manuale del supporto non ha effetto.
 // A parita' di bersagli disponibili colpisce prima lo slot 0.
 if(timed.battle?.sides?.[who]){
  order=planciaRestrictedTargetOrder(timed.battle.sides[who],
   timed.battle.sides[other(who)],order,timed.battle.ply);
 }
 const error=validateFleetTurn(timed.battle,who,order);
 if(error)return {ok:false,reason:error,battle:timed.battle,events:timed.events};
 const b=clone(timed.battle),events=[...timed.events],side=b.sides[who];
 if(peakJournal)peakJournals.set(b,peakJournal);
 b.terrain=activeTerrain(b.terrain,b.ply);
 for(const [id,s] of Object.entries(b.sides)){
  expireSide(s,b.ply,b,events,id);corvoSafetySwitch(b,id,events);
 }
 const cards=takeCards(side,order.cards||[]);
 const playedCharacter=side.characterPlayed;let characterFourthPlayPaid=0;
 if(!cards.includes('strategy-40')&&!side.sequentialPlayed?.includes('strategy-40')&&cards.length+(playedCharacter?1:0)>3&&
  (characters[cards.find(id=>characters[id])]?.n||activeNumber(side))===34){
  const index=side.hand.indexOf(order.character?.sacrifice);
  const paid=side.hand.splice(index<0?0:index,1);side.discard.push(...paid);characterFourthPlayPaid=paid.length;
 }
 const ctx=createFleetActionContext(who,nowMs,order);
 ctx.comboPairedIds=cards;
 ctx.effectSerial=side.sequentialPlayed?.length||0;
 ctx.bypass=!!side.sequentialBypass;ctx.bypassPlayed=!!side.sequentialBypass;
 ctx.provisionalFreshEnergySpent=side.sequentialFreshIonicSpent||0;
 ctx.immediateCharacterPlayed=!!side.characterPlayed&&side.counterCharacterCancelledPly!==b.ply;ctx.characterPriorRechargeTurn=side.rechargedTurn;
 if(!order.pass){
  const planned=selectedEnemyTarget(b.sides[other(who)],order,b.ply);
  ctx.sharkPrimary=planned?{kind:planned.kind,id:planned.unit.id}:null;
  const enemies=stormUnits(b.sides[other(who)],b.ply);
  const picked=enemies.find(t=>t.kind===order.stormChainTargetKind&&
   t.unit.id===order.stormChainTargetId&&t.unit.id!==planned?.unit.id)||
   enemies.find(t=>t.unit.id!==planned?.unit.id);
  ctx.stormChainPlan=picked?{kind:picked.kind,id:picked.unit.id}:null;
 }
 for(const charge of side.charges.filter(c=>c.atPly===b.ply))ctx.power+=charge.amount;
 side.charges=side.charges.filter(c=>c.atPly>b.ply);
 // Il Caricatore annulla una carica prima del suo rilascio automatico.
 const priority=id=>card(id)?.effectSpec?.family==='D13'||card(id)?.effectSpec?.type==='falco'&&
  card(id).effectSpec.action==='emergency-loader';
 for(const id of cards.filter(priority))if(applyCard(b,who,id,ctx,events,order))ctx.cards.push(id);
 const releasedShot=falcoReleaseAtTurnStart(b,who,ctx,events,order);
 const obsidianShot=obsidianReleaseAtTurnStart(b,who,ctx,events,order);
 // Terreno e Personaggio Falco precedono la preparazione.
 for(const id of cards.filter(id=>cardRole(id)==='terrain'))
  if(applyCard(b,who,id,ctx,events,order))ctx.cards.push(id);
 applyCharacterRepeat(b,who,ctx,events);
 for(const id of cards.filter(id=>id==='ex-r01-01'))
  if(applyCard(b,who,id,ctx,events,order))ctx.cards.push(id);
 const after=cards.filter(id=>cardRole(id)!=='terrain'&&!priority(id)&&
  id!=='ex-r01-01');
 nebulaHideForTurn(b,ctx,events,order); // Occultamento precede eventuale Ago nello stesso turno
 after.sort((x,y)=>Number(isFalcoPreparation(y))-Number(isFalcoPreparation(x)));
 // Collasso dei Due Campi risolve dopo le altre carte preparate nel medesimo turno.
 after.sort((x,y)=>Number(card(x)?.effectSpec?.type==='fieldReset')-Number(card(y)?.effectSpec?.type==='fieldReset'));
 for(const id of after)if(applyCard(b,who,id,ctx,events,order)){ctx.cards.push(id);if(cardVisualFamily(card(id),cardRole(id))==='weapon')counterRobotPlayed(b,who,id,events,emit);}
 for(const m of [...(side.machines||[])]){
  if(order.pass||!m.sourceCardId||m.deployedPly===b.ply||!unitEnabled(m,b.ply)||unitSilenced(m,b.ply)||weaponSlotLocked(side,m.slot,b.ply))continue;
  // A machine that has actually fired before is eligible; a charging or new
  // machine must not be mistaken for a reactivation.
  if(!(Number.isInteger(m.counterLastFirePly)&&m.counterLastFirePly<b.ply))continue;
  const legacyRepeat=m.damageMode==='repeat-shot'&&m.deployedPly===b.ply-2||
   m.weaponProfile?.pattern==='repeat'&&m.deployedPly===b.ply-2||
   m.weaponProfile?.pattern==='magma-mortar'&&weaponFiresOnOwnTurn(m.deployedPly,b.ply,3);
  if(!(m.weaponProfile?.expansion?expansionReady(m,b.ply):b.robotAttackOverhaul?robotRepeatReady(m,b.ply,legacyRepeat):legacyRepeat))continue;
  const plan=coveredRobotPlan(b,{actor:who,cardId:m.sourceCardId,unitId:m.id,slot:m.slot,newlyPlayed:false,persistentReactivation:true},remainderTrapCanTrigger);
  if(plan&&commitRemainderTrap(b,plan,events)){side.machines=side.machines.filter(x=>x.id!==m.id);if(!m.cardDiscarded)side.discard.push(m.sourceCardId);}
 }
 if(!order.pass)processCounterRobotSwap(b,who,events);
 if(!ctx.cards.includes('strategy-40')&&ctx.cards.length+(ctx.immediateCharacterPlayed?1:0)>3){
  const n=activeNumber(side);if(n===42||n===34&&characterFourthPlayPaid>0)characterEffectEvent(b,who,events,side.commander.id,'fourth-play',{discardedCount:n===34?characterFourthPlayPaid:0,count:4});
 }
 beforeAttacks(b,who,order,events);
 const holoHooks={unitEnabled,unitSilenced,weaponSlotLocked,arsenalBonus,emit};
 prepareHolographicReplica(b,ctx,events,holoHooks);
 prepareHolographicProjection(b,ctx,events,holoHooks);
 reserveProvisionalMortarFuel(b,ctx,{unitEnabled,unitSilenced,weaponSlotLocked,card});
 if(!b.newGeneratorCombat)resolveElementalActivation(b,who,order,ctx,events);
 arkArchiveAction(b,ctx,events);
 obsidianUseBastionGuard(b,ctx,events,order);
 nebulaArchonTerrainTrade(b,ctx,events,order);
 nebulaRevealOnOwnTurn(b,ctx,events);
 processHelios(b,who,ctx,events,order);
 const nextWeaponHooks={activeLightCharacter:(side,ply)=>!side.counterCharacterSuppressed&&!!side.commander?.id&&side.commander.untilPly>ply&&operational(side.ships[0],characterSystem(side)),ply:b.ply,unitEnabled,unitSilenced,weaponSlotLocked,startNebulaVolley,protectingFleetUnits,
  selectedEnemyTarget,motherPart,arsenalBonus,linceHit,spendElementalEnergy,card,emit};
 prepareNextSingularity(b,ctx,nextWeaponHooks);
 lockNextEclipseGuess(b,ctx,events,order,nextWeaponHooks);
 const eclipseShot=releaseNextEclipse(b,ctx,events,order,nextWeaponHooks);
 applyBossPassive(b,ctx,events);escortPassive(b,side,ctx,events,order);
 side.stagedComboCards=[];side.attackSlots=ctx.fieldReset?[]:
  ctx.cards.filter(id=>cardRole(id)==='attack').slice(0,
   ctx.cards.includes('strategy-40')||side.sequentialPlayed?.includes('strategy-40')?ctx.cards.length:attackCardCapacity(side));
 const revealed=side.machines.filter(m=>m.strategyVirtual);
 const weaponEventsStart=events.length;
 ctx.sequentialCards=side.sequentialPlayed||[];
 ctx.freshEnergyCards=[...ctx.sequentialCards,...ctx.cards];
 const nextShot=resolveNextBalancedWeaponShots(b,ctx,events,order,nextWeaponHooks);
 const legacyWeaponShot=mergeFalcoShots(
  resolveProvisionalWeaponShots(b,ctx,events,order,{other,unitAlive,unitEnabled,unitSilenced,weaponSlotLocked,
  startNebulaVolley,protectingFleetUnits,selectedEnemyTarget,motherPart,arsenalBonus,
  linceHit,discardDefense,spendElementalEnergy,card,emit,terrainCatalog:TERRAIN_CATALOG}),
  mergeFalcoShots(resolveDesignedWeaponShots(b,ctx,events,order),
   mergeFalcoShots(resolveApprovedBaseWeaponShots(b,ctx,events,order),
    resolveMultiWeaponShots(b,ctx,events,order))));
 let weaponShot=mergeFalcoShots(eclipseShot,mergeFalcoShots(nextShot,mergeFalcoShots(legacyWeaponShot,finishNextSingularity(b,ctx,events,order,nextWeaponHooks))));
 weaponShot=finishRevealedStrategyWeapons(b,ctx,events,order,revealed,weaponEventsStart,weaponShot);
 if(b.newGeneratorCombat)resolveModernGeneratorActivation(b,who,order,ctx,events);
 ctx.counterMotherShot=!b.newGeneratorCombat||ctx.generatorShotDamage!=null;
 const ownShot=order.pass||side.ships[0].hp<=0||ctx.counterGeneratorCancelled?{damage:0,played:visiblePlayed(ctx.cards)}:
  ctx.generatorShotDamage!=null?resolveSalvo(b,ctx,events,order):
  ctx.elementalShot?resolveSalvo(b,ctx,events,order):
  ctx.falcoCalibration?falcoCalibrationShot(b,ctx,events,order):
  ctx.falcoPrepared||ctx.falcoReleased||ctx.obsidianPrepared||ctx.obsidianReleased?
  {damage:0,played:visiblePlayed(ctx.cards)}:
  ctx.corvoAttacks.length?resolveCorvoShots(b,ctx,events,order):
  ctx.mantaAttacks.length?resolveMantaShots(b,ctx,events,order):
  ctx.sharkAttacks.length?resolveSharkShots(b,ctx,events,order):
  ctx.nebulaAttacks.length?resolveNebulaShots(b,ctx,events,order):
  ctx.stormAttacks.length?resolveStormShots(b,ctx,events,order):
  ctx.royalAttacks.length?resolveRoyalShots(b,ctx,events,order):
  ctx.obsidianAttacks.length?resolveObsidianShots(b,ctx,events,order):
  ctx.arkAttacks.length?resolveArkShots(b,ctx,events,order):
  ctx.prismaAttacks.length?resolvePrismaShots(b,ctx,events,order):
  ctx.linceAttacks.length?resolveLinceShots(b,ctx,events,order):
  ctx.auroraAttacks.length?resolveAuroraShots(b,ctx,events,order,ctx.auroraAttacks):
  resolveAuroraShots(b,ctx,events,order)||
   (b.newGeneratorCombat?{damage:0,played:visiblePlayed(ctx.cards)}:
    resolveSalvo(b,ctx,events,order));
 resolveCounterMotherResponse(b,who,ctx,events);
 // Le Armi degli alloggiamenti che prima aggiungevano solo potenza allo
 // sparo gratuito adesso effettuano il proprio colpo autonomo.
 ctx.counterMotherShot=false;
 const independentShot=b.newGeneratorCombat&&!order.pass&&
  ctx.independentWeaponPower>0&&side.ships[0].hp>0?
  resolveSalvo(b,{...ctx,power:0,generatorShotDamage:null,
   independentWeaponPowerShot:ctx.independentWeaponPower,
   independentWeaponShot:true,elementalShot:true},events,order):
  {damage:0,played:[]};
 const shot=mergeFalcoShots(weaponShot,
  mergeFalcoShots(independentShot,mergeFalcoShots(obsidianShot,
   mergeFalcoShots(releasedShot,ownShot))));
 for(const m of side.machines||[])if(events.some(ev=>ev.who===who&&ev.machineId===m.id&&
  (ev.projectileEmitted===true||ev.actualDamage>0||ev.defenseBlocked===true||ev.impacts?.some(hit=>hit.projectileEmitted||hit.actualDamage>0||hit.defenseBlocked))))m.counterLastFirePly=b.ply;
 restoreHolographicReplica(b,ctx);
 if(ctx.royalSplitExtra)shot.escortDamage=(shot.escortDamage||0)+ctx.royalSplitExtra;
 const sacrificeDamage=side.instantSacrificeDamage||0;
 delete side.instantSacrificeDamage;
 side.lastDamage=(shot.damage||0)+(shot.escortDamage||0)+(shot.machineDamage||0)+(shot.moduleDamage||0)+(ctx.siphonDamage||0)+(ctx.guardianComboDamage||0)+sacrificeDamage+(side.sequentialDamage||0);
 delete side.sequentialDamage;
 delete side.sequentialFreshIonicSpent;
 side.discard.push(...ctx.cards.filter(id=>!['character','defense','terrain'].includes(cardRole(id))&&card(id)?.effectSpec?.type!=='energy'&&card(id)?.effectSpec?.type!=='dismantle'&&card(id)?.effectSpec?.type!=='systemModifier'&&card(id)?.effectSpec?.type!=='deployMachine'&&!isAuroraModule(id)&&!isLinceModule(id)&&!isPrismaModule(id)&&!isCorvoModule(id)&&!isFalcoModule(id)&&!isFalcoPreparation(id)&&!isMantaModule(id)&&!isSharkModule(id)&&!isNebulaModule(id)&&!isStormModule(id)&&!isRoyalModule(id)&&!isObsidianModule(id)&&!isObsidianPreparation(id)&&!isArkModule(id)));
 resolveNextOpponentReactions(b,ctx,events,nextWeaponHooks);
 if(playedCharacter)ctx.cards.unshift(playedCharacter);
 finishTurn(b,ctx,events);
 return {ok:true,battle:b,events,shot};
}
// Sequential action transaction: supported effects use the same resolution
// pipeline without advancing the turn. Unsupported effects remain explicit.
const immediateBalancedSlugs=new Set(['marea-laterale','pressione-isobarica','stratal-clamp','quartz-fault-loom',
 'sismico-tettonico','tempeste-silicee','vortici-ciclonici','spinta-eolica','boato-cosmico',
 'harmonic-pressure-harp','venturi-wake-shear','light-prism-deflector','light-photon-weave',
 'fotoni-riflessi','inversione-vitale','drone-parassita','massa-inerziale','convertitore-cinetico','estrattore-materia-oscura','eclissi-quantistica','implosore-singolarita','proiettore-olografico','replicatore-olografico','macigni-tettonici','collettore-frammenti','concentrazione-solare','oscurita-gravitazionale','tenebre-infinite']);
const endDependentRobotSlugs=new Set(['macigni-tettonici','collettore-frammenti','concentrazione-solare','oscurita-gravitazionale','tenebre-infinite']);
const immediateLegacyPatterns=new Set(['elemental-combo','target-dependent','multi','sweep','character','energy-tier','single','spread',
 'energy-charge-burst','repeat','energy-fan','induction','character-health','percent','weapon-slot-freeze']);
const immediateProvisionalPatterns=new Set(['incinerator','binary-overload','thermal-coupler','ice-needle','boreal-binary',
 'character-turret','low-tide','high-tide','wandering-shrapnel','thermal-reclaimer','metal-base-shot','cascade-piercer',
 'ion-probe','thunder-hammer','command-lance','wind-cycloreactor','magma-mortar','growing-thunder-core','storm-capacitor','magnetic-grapple','alloy-collision']);
const immediateAreaPatterns=new Set(['sweep','spread','energy-fan','ice-needle','wind-cycloreactor']);
const immediateAreaSlugs=new Set(['sismico-tettonico','tempeste-silicee','vortici-ciclonici','spinta-eolica','boato-cosmico']);
function immediateRobotSpec(spec){
 return spec?.type==='deployMachine'&&(isExpansionSpec(spec)||['base-shot','polarity-shot','double-shot','repeat-shot','sweep-shot','energy-burst-shot','discard-attacks','sequence'].includes(spec.damageMode)||
  spec.weaponProfile?.nextBalanced&&immediateBalancedSlugs.has(spec.weaponProfile.slug)||
  spec.damageMode==='designed-shot'&&(spec.weaponProfile?.provisional?immediateProvisionalPatterns.has(spec.weaponProfile.pattern):
   !spec.weaponProfile?.nextBalanced&&immediateLegacyPatterns.has(spec.weaponProfile?.pattern)));
}
export function isImmediateFleetCard(id){
 const spec=card(id)?.effectSpec;
 if(ROBOT_COMBO_BY_ID[id]?.comboMode==='symbiosis')return false;
 return !!spec&&(immediateRobotSpec(spec)||
  ['energy','terrain','elementalTerrain','elementalCounter','counterRemainder','trap','systemModifier','fieldReset','shipFusion','guardianCombo','siphonStrike','bypass','fusion'].includes(spec.type)||
  spec.type==='approvedStrategy'&&[1,2,3,4,5,6,7,8,9,10,11,12,14,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,'inherit-robot-turns'].includes(spec.number));
}
export function playImmediateFleetCard(battle,who,index,order={},nowMs=0){
 if(battle?.ruleset!==HP_SYNC_RULESET||!peakEntry(battle,who))return playImmediateFleetCardOnce(battle,who,index,order,nowMs);
 const trace=makePeakTrace(who);
 const preview=playImmediateFleetCardOnce(battle,who,index,order,nowMs,trace);
 if(!preview.ok)return preview;
 const selected=choosePeakTrace(trace);if(!selected)return preview;
 const journal=makePeakTrace(who,'commit',selected);
 const committed=playImmediateFleetCardOnce(battle,who,index,order,nowMs,journal);
 if(!committed.ok||journal.applied!==1)throw Error('D01 committed card mismatch');
 return committed;
}
function playImmediateFleetCardOnce(battle,who,index,order={},nowMs=0,peakJournal=null){
 const fail=(reason,state=battle,events=[])=>({ok:false,reason,battle:state,events});
 if(!battle||battle.phase!=='playing'||battle.turn!==who||battle.scouting||
  nowMs>=battle.deadlineMs)return fail('Turno non disponibile');
 const id=battle.sides[who]?.hand[index],def=card(id),spec=def?.effectSpec;
 if(!Number.isInteger(index)||!spec)return fail('Carta non disponibile');
 const robot=immediateRobotSpec(spec);
 if(!isImmediateFleetCard(id))
  return fail('Effetto non ancora collegato alla risoluzione sequenziale');
 const timed=advanceFleetCombatTime(battle,nowMs);
 const b=clone(timed.battle),side=b.sides[who],events=[...timed.events];
 if(peakJournal)peakJournals.set(b,peakJournal);
 synchronizeRemainderSuppressions(b);
 if(b.phase!=='playing'||(side.provisionalHandFrozenUntilMs||0)>nowMs)
  return fail('Mano non disponibile',timed.battle,timed.events);
 const previous=side.sequentialPlayed||[];
 const selected={...order,cards:[index],pass:!robot,activateElemental:false};
 if(robot){
  const enemy=b.sides[other(who)];
  if(hiddenMother(enemy)&&side.hydraGuessPly!==b.ply&&![0,1,2].includes(selected.hydraSlot))
   return fail('Scelta necessaria: posizione della Madre nascosta',timed.battle,timed.events);
  if(spec.weaponProfile?.slug==='eclissi-quantistica'){
   if(![1,2,3].includes(selected.nextEclipseTurn))return fail('Scelta necessaria: turno segreto di riapparizione',timed.battle,timed.events);
  }
  if(spec.weaponProfile?.pattern==='weapon-slot-freeze'){
   const slots=[0,1].filter(i=>!weaponSlotLocked(enemy,i,b.ply));
   if(slots.length===1)selected.weaponFreezeSlot=slots[0];
   else if(slots.length>1&&!slots.includes(selected.weaponFreezeSlot))return fail('Scelta necessaria: slot da congelare',timed.battle,timed.events);
  }
  const targets=availableFleetTargets(enemy,b.ply).filter(t=>!t.blocked&&t.hp>0);
  if(isExpansionSpec(spec)&&!targets.some(t=>t.kind===selected.targetKind&&t.id===selected.targetId)){if(selected.targetKind||selected.targetId)return fail('Scegli un bersaglio avversario legale',timed.battle,timed.events);
   const recipe=expansionRecipe(def),manual=recipe.placementTarget?.pick==='selected'||recipe.stages[0]?.actions.some(a=>a.op==='damage'&&a.target?.pick==='selected');
   if(manual&&targets.filter(t=>t.kind==='part'||t.kind==='escort').length>1)return fail('Scegli un bersaglio avversario',timed.battle,timed.events);
   const first=targets.find(t=>t.kind==='escort'||t.kind==='part');if(!first)return fail('Nessun bersaglio disponibile',timed.battle,timed.events);Object.assign(selected,{targetKind:first.kind,targetId:first.id});}
  else if(['polarity-shot','sweep-shot'].includes(spec.damageMode)||immediateAreaSlugs.has(spec.weaponProfile?.slug)||immediateAreaPatterns.has(spec.weaponProfile?.pattern)||['eclissi-quantistica','implosore-singolarita','proiettore-olografico'].includes(spec.weaponProfile?.slug)){
   // Area/polarity attacks already determine their own targets.
   const fallback=targets[0];if(!fallback)return fail('Nessun bersaglio disponibile',timed.battle,timed.events);
   Object.assign(selected,{targetKind:fallback.kind,targetId:fallback.id});
  }else if(targets.length===1){
   Object.assign(selected,{targetKind:targets[0].kind,targetId:targets[0].id});
  }else if(!targets.some(t=>t.kind===selected.targetKind&&t.id===selected.targetId)){
   return fail('Scegli un bersaglio avversario',timed.battle,timed.events);
  }
 }
 const reason=validateFleetTurn(b,who,selected);
 if(reason)return fail(reason,timed.battle,timed.events);
 if(id!=='strategy-40'&&tacticalPlayCap(b,who,turnLimit(side,[id],selected))<=0)
  return fail('Limite di giocate raggiunto',timed.battle,timed.events);
 if(cardRole(id)==='terrain'&&previous.some(c=>cardRole(c)==='terrain'))
  return fail('Massimo una Carta Terreno per turno',timed.battle,timed.events);
 if(cardRole(id)==='attack'&&(!previous.includes('strategy-40')&&id!=='strategy-40'||attackCardCapacity(side)<3)&&previous.filter(c=>cardRole(c)==='attack').length>=attackCardCapacity(side))
  return fail('Limite Arsenale raggiunto',timed.battle,timed.events);
 if(activeElementalCounters(b.sides[other(who)],b.ply,'D22').length&&
  previous.some(c=>counterRestrictionCategory(card(c),cardRole(c))===counterRestrictionCategory(def,cardRole(id))))
  return fail('Restrizione tattica: massimo una nuova carta per categoria',timed.battle,timed.events);

 if(spec.type==='elementalCounter'&&spec.family==='D08'){
  if(previous.some(c=>card(c)?.effectSpec?.family==='D08'))return fail('Scegli un solo Rifugio di marea per turno',timed.battle,timed.events);
  const candidates=side.escorts.filter(u=>unitAlive(u)&&!waterHidden(side,u,b.ply));
  if(candidates.length===1&&!selected.counterSupportId)selected.counterSupportId=candidates[0].id;
  if(!candidates.some(u=>u.id===selected.counterSupportId))return fail('Scegli un Supporto vivo da immergere',timed.battle,timed.events);
 }
 if(spec.type==='elementalCounter'&&spec.family==='D18'&&previous.some(c=>card(c)?.effectSpec?.family==='D18'))
  return fail('Una sola clonazione del supporto per turno',timed.battle,timed.events);
 if(spec.type==='approvedStrategy'){
  const choice={...(selected.strategyChoices?.[id]||{})};
  for(const key of strategyChoicePrompts(b,who,def,[index],choice).map(p=>p.key)){
   const prompt=strategyChoicePrompts(b,who,def,[index],choice).find(p=>p.key===key);
   const values=[...new Set(prompt.options.map(o=>o.value))];
   if(!values.length)return fail('Nessuna scelta disponibile',timed.battle,timed.events);
   if(choice[prompt.key]===undefined&&values.length===1)choice[prompt.key]=values[0];
   if(!values.includes(choice[prompt.key]))return fail('Scelta necessaria: '+prompt.label,timed.battle,timed.events);
  }
  selected.strategyChoices={...selected.strategyChoices,[id]:choice};
 }
 const ctx=createFleetActionContext(who,nowMs,selected);
 ctx.effectSerial=previous.length;
 side.hand.splice(index,1);
 if(side.chaos?.index>index)side.chaos.index--;
 if(!applyCard(b,who,id,ctx,events,selected)){
  if(!ctx.activationIntercepted)return fail('Carta non risolta',timed.battle,timed.events);
  side.sequentialPlayed=[...previous,id];b.lastEvents=events;
  return {ok:true,battle:b,events,shot:{damage:0,played:[id],cancelled:true}};
 }
 if(spec.type==='bypass'&&ctx.bypass)side.sequentialBypass=true;
 if(spec.type==='fieldReset')for(const target of Object.values(b.sides))delete target.sequentialBypass;
 if((spec.type==='approvedStrategy'&&spec.number!==32)||['fieldReset','shipFusion','guardianCombo','siphonStrike','bypass','fusion'].includes(spec.type))side.discard.push(id);
 let shot={damage:ctx.siphonDamage||0,played:[id]};
 if(ctx.siphonDamage)side.sequentialDamage=(side.sequentialDamage||0)+ctx.siphonDamage;
 if(spec.type==='approvedStrategy'&&spec.number===32){
  const revealed=side.machines.filter(m=>m.strategyVirtual);
  ctx.cards.push(id);ctx.onlyVirtualWeapons=true;
  const nextHooks={activeLightCharacter:(s,ply)=>!!s.commander?.id&&s.commander.untilPly>ply&&operational(s.ships[0],characterSystem(s)),ply:b.ply,unitEnabled,unitSilenced,weaponSlotLocked,startNebulaVolley,protectingFleetUnits,
   selectedEnemyTarget,motherPart,arsenalBonus,linceHit,spendElementalEnergy,card,emit};
  reserveProvisionalMortarFuel(b,ctx,{unitEnabled,unitSilenced,weaponSlotLocked,card});
  const start=events.length;
  shot=mergeFalcoShots(resolveNextBalancedWeaponShots(b,ctx,events,selected,nextHooks),
   mergeFalcoShots(resolveProvisionalWeaponShots(b,ctx,events,selected,{other,unitAlive,unitEnabled,unitSilenced,weaponSlotLocked,
    startNebulaVolley,protectingFleetUnits,selectedEnemyTarget,motherPart,arsenalBonus,linceHit,discardDefense,spendElementalEnergy,card,emit,terrainCatalog:TERRAIN_CATALOG}),
    mergeFalcoShots(resolveDesignedWeaponShots(b,ctx,events,selected),
     mergeFalcoShots(resolveApprovedBaseWeaponShots(b,ctx,events,selected),resolveMultiWeaponShots(b,ctx,events,selected)))));
  shot=finishRevealedStrategyWeapons(b,ctx,events,selected,revealed,start,shot);
  side.discard.push(id);
  side.sequentialDamage=(side.sequentialDamage||0)+(shot.damage||0)+(shot.escortDamage||0)+(shot.machineDamage||0)+(shot.moduleDamage||0);
  events.push(...settleIndependentSupportDamage(b,who));
 }
 if(robot){
  const machine=side.machines.find(m=>m.sourceCardId===id&&m.source===id+'@'+b.ply+'-'+previous.length);
  if(!machine){
   // A revealed T14 can remove the newly deployed one-slot Combo before launch.
   // Preserve the actual played card/physical charge/trap transaction, not a
   // false rollback merely because this genuine interception removed its unit.
   if(spec.weaponProfile?.standaloneCombo&&events.some(e=>e.family==='T14'&&e.action==='robot-lock'&&e.triggerCardId===id)){
    side.sequentialPlayed=[...previous,id];b.lastEvents=events;
    return {ok:true,battle:b,events,shot:{damage:0,played:[id],cancelled:true}};
   }
   return fail('Robot Attack non schierata',timed.battle,timed.events);
  }
  ctx.cards.push(id);ctx.onlyImmediateMachine=machine.id;
  resolveHydraGuess(b,who,selected,events);
  if(endDependentRobotSlugs.has(spec.weaponProfile?.slug)){
   machine.sequentialTarget={kind:selected.targetKind,id:selected.targetId};
   counterRobotPlayed(b,who,id,events,emit);
   side.sequentialPlayed=[...previous,id];
   events.push(emit(b,who,'weapon-pending','Effetto combinato preparato: si risolve quando il conteggio o la combinazione sono determinati',{cardId:id,machineId:machine.id}));
   b.lastEvents=events;
   return {ok:true,battle:b,events,shot};
  }
  ctx.freshEnergyCards=[...previous,id];
  ctx.provisionalFreshEnergySpent=side.sequentialFreshIonicSpent||0;
  reserveProvisionalMortarFuel(b,ctx,{unitEnabled,unitSilenced,weaponSlotLocked,card});
  counterRobotPlayed(b,who,id,events,emit);
  const nextHooks={activeLightCharacter:(s,ply)=>!!s.commander?.id&&s.commander.untilPly>ply&&operational(s.ships[0],characterSystem(s)),ply:b.ply,unitEnabled,unitSilenced,weaponSlotLocked,startNebulaVolley,protectingFleetUnits,
   selectedEnemyTarget,motherPart,arsenalBonus,linceHit,spendElementalEnergy,card,emit};
  prepareNextSingularity(b,ctx,nextHooks);
  if(spec.weaponProfile?.slug==='replicatore-olografico')prepareHolographicReplica(b,ctx,events,{unitEnabled,unitSilenced,weaponSlotLocked,arsenalBonus,emit});
  const actualShotMachine=ctx.holoReplica?.copy||machine;
  if(spec.weaponProfile?.slug==='proiettore-olografico'||actualShotMachine.weaponProfile?.slug==='proiettore-olografico')prepareHolographicProjection(b,ctx,events,{unitEnabled,unitSilenced,weaponSlotLocked,arsenalBonus,emit});
  shot=mergeFalcoShots(resolveNextBalancedWeaponShots(b,ctx,events,selected,nextHooks),
   mergeFalcoShots(actualShotMachine.weaponProfile?.provisional?resolveProvisionalWeaponShots(b,ctx,events,selected,{other,unitAlive,unitEnabled,unitSilenced,weaponSlotLocked,
   startNebulaVolley,protectingFleetUnits,selectedEnemyTarget,motherPart,arsenalBonus,linceHit,discardDefense,spendElementalEnergy,card,emit,terrainCatalog:TERRAIN_CATALOG}):null,
   mergeFalcoShots(resolveDesignedWeaponShots(b,ctx,events,selected),
    mergeFalcoShots(resolveApprovedBaseWeaponShots(b,ctx,events,selected),resolveMultiWeaponShots(b,ctx,events,selected)))))||shot;
  if(['discard-attacks','sequence'].includes(actualShotMachine.damageMode)&&b.newGeneratorCombat&&side.independentSupportRoster){
   escortPassive(b,side,ctx,events,selected);
   if(ctx.independentWeaponPower>0)shot=mergeFalcoShots(shot,resolveSalvo(b,{...ctx,power:0,generatorShotDamage:null,
    independentWeaponPowerShot:ctx.independentWeaponPower,independentWeaponShot:true,elementalShot:true},events,selected));
  }
  restoreHolographicReplica(b,ctx);
  if(machine.expansionPendingPly!==b.ply)machine.immediateShotPly=b.ply;
  side.sequentialFreshIonicSpent=ctx.provisionalFreshEnergySpent||0;
  side.sequentialDamage=(side.sequentialDamage||0)+(shot.damage||0)+(shot.escortDamage||0)+(shot.machineDamage||0)+(shot.moduleDamage||0);
  events.push(...settleIndependentSupportDamage(b,who));
 }
 const deadA=b.sides.A.ships[0].hp<=0,deadB=b.sides.B.ships[0].hp<=0;
 if(deadA||deadB){b.phase='finished';b.winner=deadA&&deadB?'draw':deadA?'B':'A';b.finishedAtMs=nowMs;b.finishReason='Nave madre a zero HP.';events.push(emit(b,'system','finish','Partita terminata: '+b.winner));}
 side.sequentialPlayed=[...previous,id];
 enforceDestroyedSystems(side,b.ply);
 b.lastEvents=events;
 return {ok:true,battle:b,events,shot};
}

// Paired action is transactional and consumes exactly two plays without ending the turn.
export function playImmediateFleetComboPair(battle,who,indices,order={},nowMs=0){
 const once=(journal=null)=>{
  const fail=(reason,state=battle,events=[])=>({ok:false,reason,battle:state,events});
  if(!battle||battle.phase!=='playing'||battle.turn!==who||battle.scouting||nowMs>=battle.deadlineMs)return fail('Turno non disponibile');
  if(!Array.isArray(indices)||indices.length!==2||new Set(indices).size!==2||indices.some(i=>!Number.isInteger(i)))return fail('Seleziona entrambe le carte');
  const timed=advanceFleetCombatTime(battle,nowMs),b=clone(timed.battle),side=b.sides[who],events=[...timed.events];
  if(journal)peakJournals.set(b,journal);
  if(b.phase!=='playing'||(side.provisionalHandFrozenUntilMs||0)>nowMs)return fail('Mano non disponibile',timed.battle,timed.events);
  const ids=indices.map(i=>side.hand[i]),a=ROBOT_COMBO_BY_ID[ids[0]],pair=robotComboPairFor(ids[0]);
  if(!a||pair.mode!=='symbiosis'||a.comboMateId!==ids[1])return fail('Seleziona due metà compatibili',timed.battle,timed.events);
  const prev=side.sequentialPlayed||[],enemy=b.sides[other(who)];
  synchronizeRemainderSuppressions(b);
  const selected={...order,cards:indices,pass:false,activateElemental:false};
  let targets=availableFleetTargets(enemy,b.ply).filter(t=>!t.blocked&&t.hp>0);
  if(pair.effect==='disableSupport')targets=targets.filter(t=>t.kind==='escort');
  if(pair.effect==='mother')targets=targets.filter(t=>t.kind==='part');
  if(!targets.length)return fail('Nessun bersaglio compatibile',timed.battle,timed.events);
  if(hiddenMother(enemy)&&side.hydraGuessPly!==b.ply&&![0,1,2].includes(selected.hydraSlot))return fail('Scelta necessaria: posizione della Madre nascosta',timed.battle,timed.events);
  if(targets.length===1||['split','supports'].includes(pair.effect))Object.assign(selected,{targetKind:targets[0].kind,targetId:targets[0].id});
  else if(!targets.some(t=>t.kind===selected.targetKind&&t.id===selected.targetId))return fail('Scegli un bersaglio avversario',timed.battle,timed.events);
  const reason=validateFleetTurn(b,who,selected);
  if(reason)return fail(reason,timed.battle,timed.events);
  const ctx=createFleetActionContext(who,nowMs,selected);ctx.effectSerial=prev.length;ctx.onlyComboPair=pair.id;ctx.comboPairedIds=ids;
  resolveHydraGuess(b,who,selected,events);
  takeCards(side,indices);
  if(Number.isInteger(side.chaos?.index))side.chaos.index-=indices.filter(i=>i<side.chaos.index).length;
  for(const id of ids){
   ctx.activationIntercepted=false;
   const ok=applyCard(b,who,id,ctx,events,selected);
   if(!ok&&!ctx.activationIntercepted)return fail('Coppia non risolta',timed.battle,timed.events);
   if(ok){ctx.cards.push(id);counterRobotPlayed(b,who,id,events,emit);}
  }
  const shot=resolveDesignedWeaponShots(b,ctx,events,selected)||{damage:0,played:[]};
  for(const m of side.machines.filter(m=>m.weaponProfile?.comboPairId===pair.id&&m.deployedPly===b.ply))m.immediateShotPly=b.ply;
  side.sequentialPlayed=[...prev,...ids];
  side.sequentialDamage=(side.sequentialDamage||0)+(shot.damage||0)+(shot.escortDamage||0)+(shot.machineDamage||0)+(shot.moduleDamage||0);
  events.push(...settleIndependentSupportDamage(b,who));
  const deadA=b.sides.A.ships[0].hp<=0,deadB=b.sides.B.ships[0].hp<=0;
  if(deadA||deadB){b.phase='finished';b.winner=deadA&&deadB?'draw':deadA?'B':'A';b.finishedAtMs=nowMs;b.finishReason='Nave madre a zero HP.';events.push(emit(b,'system','finish','Partita terminata: '+b.winner));}
  enforceDestroyedSystems(side,b.ply);b.lastEvents=events;
  return {ok:true,battle:b,events,shot};
 };
 if(battle?.ruleset!==HP_SYNC_RULESET||!peakEntry(battle,who))return once();
 const trace=makePeakTrace(who),preview=once(trace);if(!preview.ok)return preview;
 const picked=choosePeakTrace(trace);if(!picked)return preview;
 const journal=makePeakTrace(who,'commit',picked),result=once(journal);
 if(!result.ok||journal.applied!==1)throw Error('D01 committed pair mismatch');
 return result;
}
export function characterInitialChoices(b,who,id,choice={}){
 const n=characters[id]?.n,s=b.sides[who];if(!n)return [];
 const entries=Object.entries(s.componentTimers||{});
 const keys=entries.map(([k])=>k);
 const prompts=[];
 const add=(key,label,values)=>{const distinct=[...new Set(values)];if(distinct.length)prompts.push({key,label,values:distinct});};
 if([2,3,6,13].includes(n))add('part','componente',keys);
 if(n===3)add('donor','componente da sacrificare',entries.filter(([k,t])=>k!==choice.part&&t.remainingSeconds>0).map(([k])=>k));
 if(n===5)add('strategy','Strategia da recuperare',s.discard.filter(id=>cardVisualFamily(card(id),cardRole(id))==='strategy'));
 if(n===6)add('wreck','relitto',s.escorts.filter(u=>u.hp<=0||u.destroyed).map(u=>u.id));
 return prompts;
}
export function playImmediateFleetCharacter(b,who,index,order={},nowMs=0){
 const id=b.sides[who]?.hand[index],choice={...(order.character||{})};
 if(!characters[id])return {ok:false,reason:'Personaggio non disponibile',battle:b,events:[]};
 for(const key of characterInitialChoices(b,who,id,choice).map(p=>p.key)){
  const prompt=characterInitialChoices(b,who,id,choice).find(p=>p.key===key);
  if(!prompt)continue;
  if(choice[key]===undefined&&prompt.values.length===1)choice[key]=prompt.values[0];
  if(!prompt.values.includes(choice[key]))return {ok:false,reason:'Scelta necessaria: '+prompt.label,battle:b,events:[]};
 }
 const result=playFleetCharacter(b,who,index,choice,nowMs);
 return result.ok?result:{...result,reason:'Personaggio non giocabile',events:result.events||[]};
}
export function autoImmediateFleetAction(b,who=b.turn,nowMs=0){
 const comboHand=b.sides[who].hand;
 for(let i=0;i<comboHand.length;i++){
  const c=ROBOT_COMBO_BY_ID[comboHand[i]];if(c?.comboMode!=='symbiosis'||!c.playable&&b.mode!=='robot-combo-review')continue;
  const mate=comboHand.indexOf(c.comboMateId);if(mate<=i)continue;
  const targets=availableFleetTargets(b.sides[other(who)],b.ply).filter(t=>!t.blocked&&t.hp>0);
  for(const t of targets){const result=playImmediateFleetComboPair(b,who,[i,mate],{targetKind:t.kind,targetId:t.id,hydraSlot:0},nowMs);if(result.ok)return result;}
 }

 const plan=autoFleetTurn(b,who),index=plan.cards?.[0],side=b.sides[who];
 if(!Number.isInteger(index))return null;
 if(characters[side.hand[index]]){
  const choice={};for(const key of characterInitialChoices(b,who,side.hand[index],choice).map(p=>p.key)){
   const p=characterInitialChoices(b,who,side.hand[index],choice).find(p=>p.key===key);if(p)choice[key]=p.values[0];
  }
  const result=playImmediateFleetCharacter(b,who,index,{character:choice},nowMs);return result.ok?result:null;
 }
 if(!isImmediateFleetCard(side.hand[index]))return null;
 const id=side.hand[index],def=card(id),order={...plan,cards:[index]};
 if(def.effectSpec.type==='approvedStrategy'){
  const choices={};for(const key of strategyChoicePrompts(b,who,def,[index],choices).map(p=>p.key)){
   const p=strategyChoicePrompts(b,who,def,[index],choices).find(p=>p.key===key);if(p?.options.length)choices[key]=p.options[0].value;
  }
  order.strategyChoices={...order.strategyChoices,[id]:choices};
 }
 if(def.effectSpec.weaponProfile?.slug==='eclissi-quantistica')order.nextEclipseTurn=2;
 if(def.effectSpec.weaponProfile?.pattern==='weapon-slot-freeze')order.weaponFreezeSlot=[0,1].find(i=>!weaponSlotLocked(b.sides[other(who)],i,b.ply));

 if(hiddenMother(b.sides[other(who)]))order.hydraSlot=0;
 if(def.effectSpec.family==='D08')order.counterSupportId=side.escorts.find(u=>unitAlive(u)&&!waterHidden(side,u,b.ply))?.id;
 const result=playImmediateFleetCard(b,who,index,order,nowMs);
 return result.ok?result:null;
}
export function autoFleetTurn(b,who=b.turn){
 const side=b.sides[who],enemy=b.sides[other(who)],ownPartId=weakestPart(side)?.id;
 const part=enemy.ships[0].parts.filter(unitAlive).sort((a,z)=>a.hp-z.hp)[0];
 const projected=hologramDisplayEscorts(enemy,b.ply);
 const guard=projected&&protectingFleetUnits(enemy,b.ply).length?availableFleetTargets(enemy,b.ply).filter(t=>t.kind==='escort').sort((a,z)=>a.hp-z.hp)[0]:protectingFleetUnits(enemy,b.ply).filter(t=>crossGuardTarget(enemy,b.ply)?.id!==t.id).sort((a,z)=>a.hp-z.hp)[0];
 const defaultOrder=guard?{targetKind:guard.kind,targetId:guard.id,partId:part?.id,
  ...(guard.kind==='escort'?{escortSlot:guard.slot}:{machineSlot:guard.slot})}:
  {targetKind:'part',targetId:part?.id,partId:part?.id};
 const ability=elementalAbility(side.ships[0].id);
 const availableElements=activeFleetElements(side.ships[0].id,side.ships[0].level);
 const promisingElement=b.ruleset===HP_SYNC_RULESET&&ability?availableElements.find(element=>{
  const handCount=side.hand.filter(id=>card(id)?.effectSpec?.type==='energy'&&
   card(id)?.effectSpec?.elementId===element).slice(0,FLEET_MAX_PLAYED)
   .reduce((sum,id)=>sum+card(id).effectSpec.charges,0);
  return chargedElementalEnergy(side,element)+handCount>=effectiveSupportEnergyCost(side,ability,b.ply);
 }):null;
 const candidates=side.hand.map((id,i)=>({id,i,role:cardRole(id),def:card(id)}))
  .filter(x=>!chaosBlocks(side,x.id,x.i)&&!effectUnavailableReason(x.def,side,b,{ownPartId}))
  .filter(x=>!promisingElement||x.role!=='attack');
 const score=x=>x.def.effectSpec.type==='energy'?9:x.def.effectSpec.type==='dismantle'?11:
  x.def.effectSpec.type==='ark'&&x.def.effectSpec.action==='ark-fusion'?12:
  x.def.effectSpec.type==='royal'&&
  x.def.effectSpec.action==='crown-fusion'?12:x.def.effectSpec.type==='fusion'?10:x.def.effectSpec.type==='shipFusion'?10:x.def.effectSpec.type==='deployMachine'?8:
  x.def.effectSpec.type==='bypass'&&guard?7:x.def.effectSpec.type==='repair'?6:
  x.role==='attack'?5:x.role==='character'?4:x.role==='defense'?3:x.role==='terrain'?1:2;
 candidates.sort((a,z)=>score(z)+bossAiScoreAdjustment(b,who,z.def)-score(a)-bossAiScoreAdjustment(b,who,a.def)||a.i-z.i);
 const cards=[];
 const arkArchiveOpportunity=side.ships[0].id==='L04'&&
  arkModuleActive(side,'nx-l04-01',b.ply)&&arkModulesInDiscard(side).length>0&&
  (side.ark?.archiveUsedPly??-999)!==b.ply;
 for(const c of candidates){
  if(arkArchiveOpportunity&&side.hand.length-cards.length<=1)break;
  if(cards.length>=tacticalPlayCap(b,who,turnLimit(side,cards.map(i=>side.hand[i]),{cards}))-(obsidianPending(side)?.releasePly<=b.ply?1:0))break;
  const attack=c.def.effectSpec;
  const direct=attack?.type==='lince'&&LINCE_BYPASS_ACTIONS.includes(attack.action)||
   attack?.type==='shark'&&attack.action==='ruthless-response';
  const short=attack?.type==='corvo'&&attack.action==='targeted-short'||
   attack?.type==='manta'&&attack.action==='total-discharge';
  const machine=enemy.machines?.find(u=>unitAlive(u));
  const obsidianMachine=attack?.type==='obsidian'&&attack.action==='black-howitzer'&&machine;
  const target=(short||obsidianMachine)&&machine?{targetKind:'machine',targetId:machine.id,
   machineSlot:machine.slot,partId:part?.id}:direct&&part?
   {targetKind:'part',targetId:part.id,partId:part.id}:defaultOrder;
  const alreadyDirect=cards.some(i=>card(side.hand[i]).effectSpec?.type==='lince'&&
   LINCE_BYPASS_ACTIONS.includes(card(side.hand[i]).effectSpec?.action)||
   card(side.hand[i]).effectSpec?.type==='shark'&&
   card(side.hand[i]).effectSpec?.action==='ruthless-response');
  const preview=alreadyDirect&&part?{targetKind:'part',targetId:part.id,partId:part.id}:target;
  const royalRelayNeeded=side.ships[0].id==='L01'&&!royalPart(side,'weapons')&&
   royalCapableModule(side,'nx-l01-01',b.ply)&&
   royalSupports(side,b.ply).length>0&&
   [...cards,c.i].some(i=>ROYAL_ATTACK_ACTIONS.includes(card(side.hand[i])?.effectSpec?.action));
  if(validateFleetTurn(b,who,{...preview,ownPartId,cards:[...cards,c.i],pass:!part,
   royalRelay:royalRelayNeeded,
   royalRelayEscortId:royalRelayNeeded?royalSupports(side,b.ply)[0].id:null}))continue;
  cards.push(c.i);
 }
 const bypass=cards.some(i=>card(side.hand[i]).effectSpec.type==='bypass'||
  card(side.hand[i]).effectSpec.type==='lince'&&
  LINCE_BYPASS_ACTIONS.includes(card(side.hand[i]).effectSpec.action)||
  card(side.hand[i]).effectSpec.type==='shark'&&
  card(side.hand[i]).effectSpec.action==='ruthless-response');
 const marked=side.lince?.route?.usePly===b.ply?
  enemy.ships[0].parts.find(p=>p.id===side.lince.route.partId&&!p.destroyed):null;
 const hasShort=cards.some(i=>side.hand[i]==='nx-c03-07'||
  side.hand[i]==='nx-r02-09'||side.hand[i]==='nx-l03-02');
 const shortTarget=enemy.machines?.find(m=>unitAlive(m));
 const target=hasShort&&shortTarget?
  {targetKind:'machine',targetId:shortTarget.id,machineSlot:shortTarget.slot,
   partId:part?.id}:(bypass&&part||marked&&!cards.some(i=>card(side.hand[i]).effectSpec.type==='lince'&&
  LINCE_ATTACK_ACTIONS.includes(card(side.hand[i]).effectSpec.action)))?
  {targetKind:'part',targetId:(marked||part).id,partId:(marked||part).id}:defaultOrder;
 const readyElement=availableElements.find(element=>ability&&
  chargedElementalEnergy(side,element)+cards.filter(i=>
   card(side.hand[i])?.effectSpec?.type==='energy'&&
   card(side.hand[i])?.effectSpec?.elementId===element)
   .reduce((sum,i)=>sum+card(side.hand[i]).effectSpec.charges,0)>=effectiveSupportEnergyCost(side,ability,b.ply));
 const modernPhysicalCards=generatorCardCount(side)+cards.filter(i=>
  card(side.hand[i])?.effectSpec?.type==='energy').length;
 const modernReady=!!(b.newGeneratorCombat&&!generatorCoolingOwnTurns(side)&&modernPhysicalCards*energyDivisor(side)>=2);
 const activateElemental=b.newGeneratorCombat?modernReady:
  !!readyElement&&b.ruleset===HP_SYNC_RULESET&&
  !cards.some(i=>cardRole(side.hand[i])==='attack')&&
  side.elementalLastActivationPly!==b.ply;
 const helm=side.commander?.id==='ex-c01-01'||cards.some(i=>side.hand[i]==='ex-c01-01');
 const machines=(side.machines||[]).filter(unitAlive);
 const nebulaAiHide=side.ships[0].id==='E01'&&
  !cards.some(i=>card(side.hand[i])?.effectSpec?.action==='wandering-mist')&&
  !nebulaHideReason(side,b.ply);
 const nebulaAiEscort=nebulaAiHide?nebulaVisibleSupports(side,b.ply)[0]:null;
 const royalAiRelay=side.ships[0].id==='L01'&&!royalPart(side,'weapons')&&
  royalCapableModule(side,'nx-l01-01',b.ply)&&royalSupports(side,b.ply).length>0&&
  cards.some(i=>ROYAL_ATTACK_ACTIONS.includes(card(side.hand[i])?.effectSpec?.action));
 const royalSpare=side.hand.filter((id,i)=>!cards.includes(i));
 const arkArchiveAi=side.ships[0].id==='L04'&&
  arkModuleActive(side,'nx-l04-01',b.ply)&&arkModulesInDiscard(side).length>0&&
  royalSpare.length>0&&(side.ark?.archiveUsedPly??-999)!==b.ply;
 const arkKeeperAi=side.ships[0].id==='L04'&&
  (side.commander?.id==='ex-l04-01'&&side.commander.untilPly>b.ply||
   cards.some(i=>side.hand[i]==='ex-l04-01'))&&
  royalSpare.length>(arkArchiveAi?1:0);
 const obsidianAiGuard=side.ships[0].id==='L03'&&
  !!obsidianFusedEscort(side,b.ply)&&
  !cards.some(i=>side.hand[i]==='nx-l03-08');
 const royalAiSovereign=side.ships[0].id==='L01'&&royalSupports(side,b.ply).length>=2&&
  !!royalSpare.length&&(side.commander?.id==='ex-l01-01'&&side.commander.untilPly>b.ply||
  cards.some(i=>side.hand[i]==='ex-l01-01'));
 return {...target,ownPartId,cards,
  pass:b.newGeneratorCombat?false:activateElemental&&ability.kind==='effect'?true:!part,
  activateElemental,elementalElement:activateElemental?
   (b.newGeneratorCombat?side.ships[0].element:readyElement):null,
  elementalTargetId:activateElemental?enemy.escorts.find(e=>escortEnabled(enemy,e,b.ply))?.id:null,
  arkArchive:arkArchiveAi,arkArchiveDiscardId:arkArchiveAi?royalSpare[0]:null,
  arkRecoverModuleId:arkArchiveAi?arkModulesInDiscard(side)[0]:null,
  arkCustodianSwap:arkKeeperAi,
  arkCustodianBottomId:arkKeeperAi?royalSpare[arkArchiveAi?1:0]:null,
  obsidianGuard:obsidianAiGuard,
  royalRelay:royalAiRelay,royalRelayEscortId:royalAiRelay?royalSupports(side,b.ply)[0].id:null,
  royalSovereignTrade:royalAiSovereign,royalDiscardId:royalSpare[0]||null,
  royalPickId:side.deck[0]||null,
  nebulaHide:!!nebulaAiEscort,nebulaHideEscortId:nebulaAiEscort?.id,
  heliosTrade:helm&&bypass&&side.hand.length>cards.length,
  radentRecall:bypass&&installedModule(side,'utility')?.cardId==='nx-c01-01'&&machines.length>0,
  radentMachineId:machines[0]?.id,
  linceRecallWeapon:cards.some(i=>side.hand[i]==='nx-c01-09')&&
   installedModule(side,'weapon')?.hp<installedModule(side,'weapon')?.maxHp};
}
// Risoluzione immediata di un ordine preparato: la terza carta e PASSA
// non attendono lo scadere dei 30 secondi. In caso di ordine non più valido,
// conserva il massimo numero possibile di carte giocabili, senza bloccare il turno.
export function resolvePreparedFleetTurn(battle,who,preparedOrder={},nowMs=0){
 return withCounterBlockNotice(resolvePreparedOrder(battle,who,preparedOrder,nowMs),battle,who);
}
function resolvePreparedOrder(battle,who,preparedOrder,nowMs){
 if(!battle||battle.phase!=='playing'||battle.turn!==who)
  return {ok:false,reason:'Non è il tuo turno',battle,events:[]};
 const order=preparedOrder&&typeof preparedOrder==='object'&&!Array.isArray(preparedOrder)?
  preparedOrder:{partId:null,cards:[],pass:true};
 const awaiting=!!order.awaitingTargetSelection;
 const full=awaiting?{ok:false,reason:'Bersaglio non scelto entro il turno'}:
  resolveFleetNextTurn(battle,who,order,nowMs);
 if(full.ok)return full;
 const side=battle.sides[who],requested=Array.isArray(order.cards)?order.cards:[];
 const indices=[...new Set(requested.filter(i=>Number.isInteger(i)&&i>=0&&i<side.hand.length))]
  .slice(0,requested.some(i=>side.hand[i]==='strategy-40')?side.hand.length:tacticalPlayCap(battle,who,turnLimit(side,requested.map(i=>side.hand[i]),order)));
 // Gli effetti non offensivi possono risolversi anche quando la mira non è valida.
 const available=awaiting?indices.filter(i=>{
  const id=side.hand[i],spec=card(id)?.effectSpec;
  return cardRole(id)!=='attack'||['systemModifier','fieldReset','dismantle','siphonStrike','approvedStrategy'].includes(spec?.type);
 }):indices;
 const attempts=[];
 function addVariants(cards){
  const orderForCards={...order,cards,pass:awaiting?true:order.pass,
   activateElemental:awaiting?false:order.activateElemental,
   mantaFork:awaiting?false:order.mantaFork,
   royalRelay:awaiting?false:order.royalRelay,
   awaitingTargetSelection:false};
  attempts.push(orderForCards);
  if(orderForCards.sacrificeEscortId!=null)
   attempts.push({...orderForCards,sacrificeEscortId:undefined});
  if(!awaiting)attempts.push({...orderForCards,pass:true,activateElemental:false,
   mantaFork:false,royalRelay:false,sacrificeEscortId:undefined});
 }
 for(let count=available.length;count>=1;count--){
  const combinations=(start,chosen)=>{
   if(chosen.length===count){addVariants(chosen);return;}
   for(let i=start;i<=available.length-(count-chosen.length);i++)
    combinations(i+1,[...chosen,available[i]]);
  };
  combinations(0,[]);
 }
 for(const candidate of attempts){
  const partial=resolveFleetNextTurn(battle,who,candidate,nowMs);
  if(partial.ok)return {...partial,invalidPrepared:full.reason,
   playedPreparedCards:candidate.cards.length,
   droppedPreparedCards:requested.length-candidate.cards.length,
   skippedSacrifice:!!order.sacrificeEscortId&&!candidate.sacrificeEscortId};
 }
 // Nessun insieme valido: il turno passa comunque, senza consumare le carte.
 const fallback=resolveFleetNextTurn(battle,who,{partId:null,cards:[],pass:true},nowMs);
 return fallback.ok?{...fallback,invalidPrepared:full.reason,
  playedPreparedCards:0,droppedPreparedCards:requested.length}:fallback;
}

export function timeoutFleetTurn(battle,nowMs,preparedOrder=null){
 if(!battle||battle.phase!=='playing'||nowMs<battle.deadlineMs)
  return {ok:false,battle,events:[]};
 while(battle.scouting)battle=chooseScoutingCard(battle,0,nowMs);
 return resolvePreparedFleetTurn(battle,battle.turn,
  preparedOrder||{partId:null,cards:[],pass:true},nowMs);
}

// Commit one character without advancing the turn, the timer or the draw.
export function playFleetCharacter(battle,who,index,choice={},nowMs=0){
 const s=battle.sides[who],id=s?.hand[index];
 if(battle.phase!=='playing'||battle.turn!==who||battle.scouting||nowMs>=battle.deadlineMs||
  !Number.isInteger(index)||!characters[id]||s.characterPlayed||turnLimit(s,[id],{cards:[index]})<=0||
  (s.provisionalHandFrozenUntilMs||0)>nowMs||chaosBlocks(s,id,index))return {ok:false,battle};
 const timed=advanceFleetCombatTime(battle,nowMs);
 const b=clone(timed.battle),side=b.sides[who],events=[...timed.events];
 if(b.phase!=='playing'||effectUnavailableReason(card(id),side,b))return {ok:false,battle:timed.battle};
 side.hand.splice(index,1);
 if(side.chaos?.index>index)side.chaos.index--;
 synchronizeRemainderSuppressions(b);
 const intercepted=coveredActivationPlan(b,{actor:who,def:card(id),legacyRole:'character',isRealActivation:true},remainderTrapCanTrigger);
 if(intercepted&&commitRemainderTrap(b,intercepted,events)){
  side.discard.push(id);side.characterPlayed=id;side.counterCharacterCancelledPly=b.ply;b.lastEvents=events;return {ok:true,battle:b,events};
 }
 if(side.commander)removeSource(side,side.commander.source);
 installCharacter(b,who,id,choice,events);copyRemainderActivation(b,who,card(id),events);
 side.characterPlayed=id;enforceDestroyedSystems(side,b.ply);
 b.lastEvents=events;
 return {ok:true,battle:b,events};
}
