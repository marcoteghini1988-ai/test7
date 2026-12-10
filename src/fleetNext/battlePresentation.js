import {robotNominalForTurn} from '../overhaul/robotBalance.js';
import {shadowBaseMachine} from '../antilightPiercerSpec.js';
import {card,cardRole} from './rules.js';
import {isTrapCard} from './simpleEffects.js';
import {counterSlotAssignments} from './counterSlotPlacement.js';
import {supportWeaponCharge,arsenalBonus,sequenceUpgradeTarget} from './newCardEffects.js';
import {stormCapacitorNominal,withFinalStormNominal} from './stormCapacitorNominals.js';
import {approvedBatchNominal,withFinalBatchNominal} from './approvedBatchNominals.js';
import {hasBalancedMother} from './confirmedCardBalance.js';
import {CAMPAIGN_SHIP_ORDER} from './progression.js';
import {chargedElementalEnergy,matchingPhysicalEnergyCharges} from './elementalAbilities.js';

// Una carta coperta avversaria non consegna identità o rarità al renderer.
export function projectFleetSlots(side,chosenCards=[],owner='A',viewer='A',battle=null){
 const slots=Array(6).fill(null);
 const visible=(id,hidden=false,pending=false)=>hidden&&owner!==viewer?
  {hidden:true,pending:false}:{id,hidden,pending};
 if(side.commander?.id)slots[0]=visible(side.commander.id);
 const defenses=side.defenses?.length?side.defenses:
  (side.defenseSlots||[]).map(id=>({id,hidden:isTrapCard(card(id))}));
 for(const {entry,slot,hidden} of counterSlotAssignments(defenses,e=>e.hidden||isTrapCard(card(e.id))))
 {
  const value=visible(entry.id,hidden&&!entry.publicRevealed);
  if(battle&&!value.hidden&&Number.isFinite(entry.untilPly)){
   if(entry.untilPly<=battle.ply)continue;
   value.remainingTurns=Math.ceil((entry.untilPly-battle.ply)/2);
  }
  slots[slot]=value;
 }
 // Due slot Attacco e uno Energia; la pila effettiva resta illimitata.
 // Il terzo Attacco esistente si sovrappone al secondo slot senza cambiare le regole.
 const active=new Map();
 if(battle){
  const add=(id,until,ownTurns=false)=>{
   if(!id||!(until>battle.ply))return;
   const first=battle.ply+(ownTurns&&battle.turn!==owner?1:0);
   active.set(id,Math.max(active.get(id)||0,Math.ceil((until-first)/2)));
  };
  add('strategy-31',side.strategyWeaponBoost?.untilPly,true);
  add('strategy-25',side.strategySwappedWeapons?.returnAtPly);
  add('strategy-39',side.strategyNeutralMatchupUntilPly);
  const foe=battle.sides[owner==='A'?'B':'A'];
  for(const suspension of foe.strategySuspensions||[]){
   if(suspension.originActor===owner)add(suspension.sourceCardId,suspension.returnAtPly);
  }
 }
 const attacks=[...active.keys(),...(side.attackSlots||[]).filter(id=>id&&!active.has(id))];
 const attackEntry=id=>active.has(id)?{...visible(id),remainingTurns:active.get(id)}:visible(id);
 attacks.slice(0,2).forEach((id,i)=>{slots[i+3]=attackEntry(id);});
 if(attacks.length>2&&slots[4]){
  slots[4].stackCount=attacks.length-1;
  const timed=attacks.slice(2).filter(id=>active.has(id)).map(attackEntry);
  if(timed.length)slots[4].additionalActive=timed;
 }
 const energyPile=side.energyPile||[];
 const lastEnergy=energyPile[energyPile.length-1];
 const energyId=typeof lastEnergy==='string'?lastEnergy:lastEnergy?.id;
 if(energyId)slots[5]={...visible(energyId),stackCount:energyPile.length,neutralEnergy:!!lastEnergy?.counterNeutral||lastEnergy?.types?.includes('neutral')};
 for(const id of chosenCards){
  const definition=card(id),role=cardRole(id);
  const energy=definition?.effectSpec?.type==='energy';
  const positions=energy?[5]:role==='character'?[0]:role==='defense'?(isTrapCard(definition)?[2,1]:[1,2]):
   role==='terrain'||definition?.effectSpec?.type==='deployMachine'?[]:[3,4];
  const index=positions.find(i=>!slots[i]);
  if(index!==undefined)slots[index]=visible(id,isTrapCard(definition),true);
  else if(energy&&slots[5])slots[5]={...slots[5],stackCount:(slots[5].stackCount||1)+1};
 }
 return slots;
}

export function fleetEventText(event,viewer='A'){
 if(event.privateTo&&event.privateTo!==viewer)return 'L’avversario ha effettuato una scansione privata.';
 if(event.kind==='trap-set')return event.who===viewer?
  'Trappola preparata coperta.':'L’avversario prepara una trappola coperta.';
 return event.text||'';
}

export function fleetTurnNotice(events,viewer='A'){
 const cancelled=events.find(event=>event.kind==='terrain-cancelled');
 if(cancelled)return fleetEventText(cancelled,viewer);
 const prepared=events.filter(event=>event.kind==='trap-set');
 if(prepared.length)return prepared.length>1?
  (prepared[0].who===viewer?'Due trappole preparate coperte.':'L’avversario prepara due trappole coperte.'):
  fleetEventText(prepared[0],viewer);
 return events.slice(-2).map(event=>fleetEventText(event,viewer)).join(' · ');
}


// I sistemi nuovi conservano le coordinate fisiche delle quattro parti originali.
// La Plancia usa il punto del vecchio motore; i sistemi assenti non sono bersagli.
export const FLEET_PHYSICAL_VITALS=Object.freeze({engine:'bridge',weapons:'weapons',shieldGenerator:'generator',command:'command'});
export const FLEET_VITAL_NAMES=Object.freeze({bridge:'Plancia',weapons:'Arsenale',generator:'Generatore',command:'Centralina'});
export function projectFleetDefense(mother){
 const parts=Object.fromEntries(Object.entries(FLEET_PHYSICAL_VITALS).map(([physical,id])=>{
  const part=mother.parts.find(p=>p.id===id);
  const hp=part?Math.max(0,Math.ceil(2*part.hp/part.maxHp)):2;
  return [physical,{hp,max:2,unlocked:!!part&&!part.dismantled,
   exposed:!!part&&!part.dismantled,signature:null}];
 }));
 return {kind:'mother',shipId:mother.id,parts,shield:{hp:0,max:1},exposureOrder:[]};
}
function designedWeaponPreview(side,machine,ply){
 const profile=machine.weaponProfile;
 const nominalPly=ply+Math.abs((ply-(machine.deployedPly??ply))%2);
 if(!profile)return null;
 if(profile.pattern==='percent')return {damagePercent:profile.damagePercent};
 const stage=Math.max(0,Math.floor((ply-machine.deployedPly)/2));
 const batchNominal=approvedBatchNominal(machine,{stage:stage+1});
 if(batchNominal!==null)return {nominalDamage:arsenalBonus(side,withFinalBatchNominal(machine),ply,batchNominal)};
 if(profile.pattern==='binary-overload')return stage===1||stage===3?
  {damageFormula:'Costo: '+(stage===1?profile.motherCostPercent:profile.allyCostPercent)+'% HP alleati'}:
  {damagePercent:profile.damageStages[stage]};
 if(profile.pattern==='low-tide')return {damageFormula:profile.baseDamage+' HP + '+profile.damagePerDiscard+' HP × scarti dei due giocatori'};
 if(profile.pattern==='high-tide')return {damageFormula:'Potenza di Bassa Marea ×'+profile.comboMultiplier+' (massimo '+profile.maxDamage+' HP)'};
 const pile=(side.energyPile||[]).filter(entry=>matchingPhysicalEnergyCharges(entry,machine.weaponElementId)>0);
 const cost=profile.energyCostPerTier??card(machine.sourceCardId)?.effectSpec?.weaponProfile?.energyCostPerTier??0;
 const charges=pile.reduce((n,entry)=>n+matchingPhysicalEnergyCharges(entry,machine.weaponElementId),0);
 const tier=Math.min(2,profile.pattern==='energy-tier'&&cost>0?
  Math.floor(Math.min(charges,chargedElementalEnergy(side,machine.weaponElementId))/cost):pile.length);
 let nominal=profile.baseDamage??profile.motherDamage??profile.damages?.[0]??null;
 if(profile.pattern==='ice-needle')nominal=profile.supportDamage;
 if(profile.pattern==='boreal-binary')nominal=profile.baseDamage+profile.secondDamage;
 if(profile.pattern==='incinerator')nominal=stage?profile.secondDamage:profile.baseDamage;
 if(profile.pattern==='wind-cycloreactor')nominal=profile.damageStages[stage];
 if(profile.pattern==='thermal-reclaimer')nominal=profile.baseDamage+Math.min(profile.maxExtraDamage,
  Math.round(Math.max(0,(side.weaponObservedHpLoss||0)-(machine.observedHpLoss||0))*profile.damageConversionPercent/100));
 if(profile.pattern==='growing-thunder-core')nominal=machine.chargeBroken?profile.baseDamage:
  profile.damageStages[stage]??profile.baseDamage;
 if(profile.pattern==='storm-capacitor')return {nominalDamage:arsenalBonus(side,withFinalStormNominal(machine),ply,
  stormCapacitorNominal(side,machine,(side.escorts||[]).filter(e=>e.hp>0&&!e.destroyed).length))};
 if(['energy-tier','energy-fan'].includes(profile.pattern))nominal=profile.damages?.[tier];
 if(profile.pattern==='character-health')nominal=profile.damages?.[0];
 const commander=card(side.commander?.id);
 const match=commander&&side.commander?.untilPly>ply&&
  (commander.name||commander.nome||'').toLowerCase().includes(
   (profile.characterName||'').toLowerCase());
 if(profile.pattern==='character'&&match&&nominal!=null)
  nominal=Math.round(nominal*(1+profile.bonusPercent/100));
 if(profile.pattern==='command-lance'&&match)nominal+=profile.characterBonusDamage;
 if(profile.pattern==='character-health'&&match){
  const mother=side.ships?.[0],lost=mother?.maxHp>0?
   100*(1-mother.hp/mother.maxHp):0;
  nominal=profile.damages?.[lost>=50?2:lost>=25?1:0];
 }
 return Number.isFinite(nominal)?{nominalDamage:arsenalBonus(side,machine,ply,robotNominalForTurn(machine,nominalPly,nominal))}:{};
}
export function projectMachineBerths(side,chosenCards=[],ply=0){
 const slots=Array(2).fill(null);
 for(const unit of side.machines||[])if(unit.hp>0&&!unit.destroyed&&unit.slot>=0&&unit.slot<2){
  const charge=supportWeaponCharge(side,unit,cardRole);
  const displayed=shadowBaseMachine(unit,side.newGeneratorCombat&&side.componentDeteriorationFraction===0);
  const baseShot=['base-shot','polarity-shot','double-shot','repeat-shot','sweep-shot','energy-burst-shot'].includes(unit.damageMode)?
   arsenalBonus(side,displayed,ply,robotNominalForTurn(unit,ply+Math.abs((ply-(unit.deployedPly??ply))%2),displayed.baseDamage)):null;
  const designedPreview=unit.damageMode==='designed-shot'?designedWeaponPreview(side,unit,ply):null;
  slots[unit.slot]={...unit,pending:false,
   ...(baseShot!==null?{nominalDamage:baseShot}:{}),
   ...(designedPreview||{}),
   ...(charge?{nominalDamage:hasBalancedMother(side?.ships?.[0])?
     arsenalBonus(side,unit,ply,charge.damage):charge.damage,
    discardAttackCount:charge.attackCards,
    matchingEnergy:charge.energyMatched,supportCount:charge.supportCount,
     sequenceStage:charge.stage,chained:charge.chained}: {})};
 }
 for(const id of chosenCards){
  const def=card(id);
  if(def?.effectSpec?.type!=='deployMachine')continue;
  const previous=sequenceUpgradeTarget(side,def,ply);
  const index=previous?.slot??slots.findIndex(slot=>!slot);
  if(index<0)continue;
  slots[index]={id,slot:index,name:def.nome||def.name,pending:true,hp:def.effectSpec.hp,maxHp:def.effectSpec.hp};
 }
 return slots;
}


const CAMPAIGN_PLANET_IDS=Object.freeze([1,2,3,6,7,8,9,11,14,17,19,20]);
// Le dodici flotte principali seguono i dodici capitoli. I cinque modelli
// alternativi già posseduti restano disponibili nell'Hangar.
export function campaignFleetShipId({planetId=null,sectorNumber=null}={}){
 const bySector=Number.isInteger(sectorNumber)&&sectorNumber>=1&&sectorNumber<=120?
  Math.floor((sectorNumber-1)/10):-1;
 const index=planetId==null?bySector:CAMPAIGN_PLANET_IDS.indexOf(Number(planetId));
 return CAMPAIGN_SHIP_ORDER[index]||null;
}

// Count only owner's future turns at which the deployed card can still act.
export function remainingRobotOwnTurns(machine,battle,owner){
 if(!machine||machine.pending||machine.untilPly==null)return null;
 const nextOwnPly=battle.ply+(battle.turn===owner?0:1);
 return Math.max(0,Math.ceil((machine.untilPly-nextOwnPly)/2));
}
