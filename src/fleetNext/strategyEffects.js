import {strategyInheritanceChoice,strategyInheritanceUnavailable,applyStrategyTurnInheritance} from '../overhaul/strategyInheritance.js';
import {suspendZone} from './fieldRemoval.js';
// Esecuzione delle Strategie numerate. Le carte hanno sempre una posizione
// fisica: mano, mazzo, pila Energia, campo oppure scarti del proprietario.
import {card,cardRole} from './rules.js';
import {shuffleFleetCards,recycleFleetDiscard} from './deckCycle.js';
import {chargeElementalEnergy} from './elementalAbilities.js';
import {weaponNextEvolution} from './weaponRarityEvolutions.js';
import {activateTerrain} from './terrains.js';

const opponent=who=>who==='A'?'B':'A';
const isWeapon=id=>card(id)?.effectSpec?.type==='deployMachine';
const isTerrain=id=>['terrain','elementalTerrain'].includes(card(id)?.effectSpec?.type);
const isEnergy=id=>card(id)?.effectSpec?.type==='energy';
const isCharacter=id=>cardRole(id)==='character';
const isFusion=id=>card(id)?.effectSpec?.type==='shipFusion';
const element=id=>card(id)?.effectSpec?.elementId||card(id)?.elementId||null;
const pluck=(array,id)=>{const at=array.indexOf(id);return at<0?null:array.splice(at,1)[0];};
const pick=(array,desired)=>array.includes(desired)?desired:array[0];
function draw(b,side,count){
 const cards=[];
 for(let i=0;i<count;i++){
  recycleFleetDiscard(b,side);
  if(!side.deck.length)break;
  const id=side.deck.shift();cards.push(id);side.hand.push(id);
 }
 return cards;
}
function takeFromDeck(b,side,id){
 const result=pluck(side.deck,id);
 if(result){side.hand.push(result);side.deck=shuffleFleetCards(side.deck,b);}
 return result;
}
function selected(choice,key,available){return pick(available,choice?.[key]);}
export function strategyUnavailable(def,side,battle){
 if(def?.effectSpec?.type!=='approvedStrategy')return '';
 const n=def.effectSpec.number,foe=battle?.sides?.A===side?battle?.sides?.B:battle?.sides?.A;
 if(!foe)return 'Avversario non disponibile';
 if(n==='inherit-robot-turns')return side.counterDiscardLocked?'Scarti sigillati dalla Counter avversaria':strategyInheritanceUnavailable(battle,battle.sides.A===side?'A':'B');
 if(side.counterDiscardLocked&&[4,14,23,24,26,27,28].includes(n))return 'Scarti sigillati dalla Counter avversaria';
 if(side.counterEnergyLocked&&n===32)return 'Energia bloccata dalla Counter avversaria';
 if([4,14,23,24,27].includes(n)){
  const valid=side.discard.filter(id=>n===4?isWeapon(id):[14,27].includes(n)?isTerrain(id):true);
  if(valid.length<(n===23?2:1))return 'Carte compatibili insufficienti negli scarti';
 }
 if([6,9,12].includes(n)&&!side.hand.some(id=>id!==def.id))return 'Serve un’altra carta in mano';
 if([11,21,29].includes(n)&&!side.deck.some(id=>n===11?isCharacter(id):n===21?isWeapon(id):isFusion(id)))
  return 'Nessuna carta compatibile nel mazzo';
 if(n===8&&!(side.machines||[]).some(m=>m.hp>0&&!m.destroyed))return 'Nessuna carta Robot Attack attiva';
 if(n===9&&!side.hand.some(id=>isWeapon(id)&&side.hand.filter(x=>x===id).length>=2&&weaponNextEvolution(id)))
  return 'Servono due carte Robot Attack identiche evolvibili nella mano';
 if([10,12].includes(n)&&!foe.hand.length)return 'La mano avversaria è vuota';
 if(n===22&&side.deck.length===0)return 'Il mazzo è vuoto';
 if(n===25&&(!(side.machines||[]).some(m=>m.hp>0&&!m.destroyed)||
  !(foe.machines||[]).some(m=>m.hp>0&&!m.destroyed)))return 'Servono due carte Robot Attack già negli slot';
 if(n===26&&!foe.discard.length)return 'Gli scarti avversari sono vuoti';
 if(n===27&&battle?.terrain?.source==='boss_override')return 'Il Terreno è temporaneamente bloccato';
 if(n===29&&!side.escorts?.some(e=>e.hp>0&&!e.destroyed&&!e.fused&&
  (e.supportRarity==='Leggendaria'||e.supportLevel>=5)))return 'Nessun supporto idoneo alla Fusione';
 if(n===30&&!battle?.terrain?.id)return 'Non è presente un Terreno';
 if(n===33&&(!side.componentTimers||!foe.componentTimers))
  return 'Servono componenti con timer attivo su entrambe le macchine madri';
 if([34,35,36,37].includes(n)){
  const zone=def.effectSpec.zone;
  const active=zone==='weapons'?(foe.machines||[]).some(m=>m.hp>0&&!m.destroyed):
   zone==='character'?!!foe.commander:
   (foe.defenses||[]).some(d=>!!d.hidden===(zone==='traps'));
  if(!active)return 'Nessuna carta attiva nella zona avversaria';
 }
 if(n===38&&!(foe.energyPile||[]).length)return 'La pila Energia avversaria è vuota';
 return '';
}

// Scelte visibili nella plancia durante la preparazione. Il numero resta
// il titolo provvisorio; i nomi commerciali saranno fissati separatamente.
export function strategyChoicePrompts(b,who,def,selectedCards=[],choice={}){
 if(def?.effectSpec?.type!=='approvedStrategy')return [];
 const n=def.effectSpec.number,side=b.sides[who],foe=b.sides[opponent(who)];
 if(n==='inherit-robot-turns')return strategyInheritanceChoice(b,who);
 const remaining=side.hand.filter((_,i)=>!selectedCards.includes(i));
 const item=(id,i)=>({value:id,label:`${card(id)?.name||id} · ${i+1}`});
 const from=(ids,key,label)=>({key,label,options:ids.map(item)});
 const top=(count,key,label)=>({key,label,options:side.deck.slice(0,count).map((id,i)=>({value:i,label:`${i+1}. ${card(id)?.name||id}`}))});
 const enemyHand=(key='index')=>({key,label:'Carta nella mano avversaria',options:foe.hand.map((id,i)=>({value:i,label:`Carta coperta ${i+1}`}))});
 const machines=(owner,key,label)=>({key,label,options:(owner.machines||[]).filter(m=>m.hp>0&&!m.destroyed&&!m.strategyVirtual)
  .map(m=>({value:m.id,label:`Slot ${m.slot+1}: ${m.name}`}))});
 switch(n){
  case 2:case 6:return [from(remaining,'discard','Carta da sacrificare'),
   ...(n===6?[from(side.deck,'pick','Carta da prendere dal mazzo')]:[])];
  case 3:return [top(5,'index','Scegli una delle prime cinque carte')];
  case 4:return [from(side.discard.filter(isWeapon),'pick','Carta Robot Attack dagli scarti')];
  case 5:{const preview=structuredClone(b),seen=draw(preview,preview.sides[who],3);
   return seen.length?[{key:'index',label:'Tra le carte pescate, quale scartare',options:seen.map((id,i)=>({value:i,label:`${i+1}. ${card(id)?.name||id}`}))}]:[];}
  case 8:return [machines(side,'machine','Carta Robot Attack da potenziare')];
  case 9:return [from(remaining.filter(id=>isWeapon(id)&&side.hand.filter(x=>x===id).length>=2&&weaponNextEvolution(id)),
   'pick','Carta Robot Attack da evolvere sacrificando una copia')];
  case 10:return [enemyHand()];
  case 11:return [from(side.deck.filter(isCharacter),'pick','Personaggio da cercare')];
  case 12:return [from(remaining,'discard','Tua carta da scambiare'),enemyHand()];
  case 14:case 27:return [from(side.discard.filter(isTerrain),'pick','Terreno dagli scarti')];
  case 21:return [from(side.deck.filter(isWeapon),'pick','Carta Robot Attack dal mazzo')];
  case 22:{const seen=side.deck.slice(0,7),pairs=seen.flatMap(w=>isWeapon(w)?seen.filter(e=>isEnergy(e)&&element(e)===element(w)).map(e=>[w,e]):[]);
   if(!pairs.length)return [];
   return [from([...new Set(pairs.map(([w])=>w))],'weapon','Carta Robot Attack fra le prime sette'),
    from([...new Set(pairs.filter(([w])=>!choice.weapon||w===choice.weapon).map(([,e])=>e))],'energy','Energia dello stesso elemento')];}
  case 23:{const remaining=[...side.discard];if(choice.pick)pluck(remaining,choice.pick);
   return [from(side.discard,'pick','Prima carta dagli scarti'),from(remaining,'second','Seconda carta dagli scarti')];}
  case 24:return [from(side.discard,'pick','Carta dagli scarti')];
  case 25:return [machines(side,'machine','Tua carta Robot Attack nello slot'),
   machines(foe,'opponentMachine','Carta Robot Attack avversaria nello slot')];
  case 26:return [from(foe.discard,'pick','Carta negli scarti avversari')];
  case 29:return [from(side.deck.filter(isFusion),'pick','Fusione da cercare')];
  default:return [];
 }
}

function asVirtualWeapon(b,who,id,index){
 const def=card(id),s=def.effectSpec;
 return {id:`strategy:${who}:${b.ply}:${index}`,sourceCardId:id,source:`strategy:${who}:${b.ply}:${index}`,
  name:def.name,slot:100+index,strategyVirtual:true,cardDiscarded:false,
  hp:s.hp,maxHp:s.hp,power:0,damageMode:s.damageMode,weaponElementId:s.elementId,
  baseDamage:s.baseDamage??null,perDiscardAttack:s.perDiscardAttack??null,
  maxNominalDamage:s.maxNominalDamage??null,energyMultiplier:s.energyMultiplier??null,
  perEscort:s.perEscort??null,sequenceStage:s.sequenceStage||null,
  soloDamage:s.soloDamage||null,chainDamage:s.chainDamage||null,
  crystalPolarity:s.crystalPolarity||null,comboBonus:s.comboBonus||null,
  shotCount:s.shotCount||1,extraDamage:s.extraDamage||0,maxExtraShots:s.maxExtraShots||0,
  weaponProfile:s.weaponProfile||null,deployedPly:b.ply,untilPly:b.ply+1,destroyed:false};
}
// A set trap must not expose its identity through the replay or the DOM.
function movedCards(cards,owner){
 return cards.map(item=>({
  cardId:item.hidden?'covered-trap':item.sourceCardId||item.id,
  slot:item.slot,owner:item.strategyOriginalOwner||owner
 }));
}
export function restoreStrategyStates(b,who,{events,emit}={}){
 const side=b.sides[who];
 for(const entry of side.strategySuspensions||[]){
  if(entry.returnAtPly>b.ply)continue;
  const paused=entry.returnAtPly-entry.suspendedAtPly;
  for(const item of entry.cards){
   if(item.untilPly!=null)item.untilPly+=paused;
   if(item.repeatAtPly!=null)item.repeatAtPly+=paused;
   if(item.deployedPly!=null)item.deployedPly+=paused;
   if(entry.zone==='weapons'){
    const occupant=side.machines.find(m=>m.slot===item.slot);
    if(occupant){side.machines=side.machines.filter(m=>m!==occupant);
     if(occupant.sourceCardId&&!occupant.cardDiscarded)
      b.sides[occupant.strategyOriginalOwner||who].discard.push(occupant.sourceCardId);}
    side.machines.push(item);
   }else if(entry.zone==='character'){
    if(side.commander?.id){
     side.discard.push(side.commander.id);
     side.protections=side.protections.filter(x=>x.source!==side.commander.source);
     side.reactions=side.reactions.filter(x=>x.source!==side.commander.source);
    }
    side.commander=item;
   }else{
    // Returning Counter cards have priority, but only evict if both shared
    // slots are occupied. Prefer the newest non-returning card of the same mode.
    while(side.defenses.length>=2){
     const candidates=side.defenses.filter(d=>!entry.cards.includes(d));
     const occupying=[...candidates].reverse().find(d=>!!d.hidden===!!item.hidden)||candidates.at(-1);
     if(!occupying)break;
     side.defenses=side.defenses.filter(d=>d!==occupying);
     side.protections=side.protections.filter(x=>x.source!==occupying.source);
     side.reactions=side.reactions.filter(x=>x.source!==occupying.source);
     if(occupying.id)side.discard.push(occupying.id);
    }
    side.defenses.push(item);side.defenseSlots=side.defenses.map(d=>d.id);
   }
  }
  for(const effect of [...(entry.protections||[]),...(entry.reactions||[])])
   if(effect.untilPly!=null)effect.untilPly+=paused;
  side.protections.push(...(entry.protections||[]));
  side.reactions.push(...(entry.reactions||[]));
  if(/^strategy-3[4-7]-[cre]$/.test(entry.sourceCardId||'')&&events&&emit)
   events.push(emit(b,entry.originActor||who,'strategy-return',
    'Le carte sospese tornano negli slot',{cardId:entry.sourceCardId,
     returnCards:movedCards(entry.cards,who)}));
 }
 side.strategySuspensions=(side.strategySuspensions||[]).filter(entry=>entry.returnAtPly>b.ply);
 if(side.strategySwappedWeapons?.returnAtPly<=b.ply){
  const exchange=side.strategySwappedWeapons;
  const returnCards=exchange.cards.map(({owner,machine,slot})=>({
   owner,cardId:machine.sourceCardId,slot,
   borrowedSlot:machine.slot,destroyed:!!(machine.destroyed||machine.hp<=0||machine.cardDiscarded)
  }));
  const originals=exchange.cards.map(entry=>{
   const carrier=Object.entries(b.sides).find(([,s])=>s.machines.some(m=>m.id===entry.machine.id));
   return {...entry,carrier:carrier?.[1]||null,
    live:carrier?.[1].machines.find(m=>m.id===entry.machine.id)||entry.machine};
  });
  for(const {live} of originals)
   for(const s of Object.values(b.sides))s.machines=s.machines.filter(m=>m.id!==live.id);
  for(const {owner,slot,carrier,live} of originals){
   const current=b.sides[owner];
   if(!carrier||live.destroyed||live.hp<=0||live.cardDiscarded){
    const id=live.sourceCardId;
    if(id){
     const misplaced=carrier!==current?carrier:null;
     if(misplaced)pluck(misplaced.discard,id);
     if(!current.discard.includes(id)||misplaced)current.discard.push(id);
    }
    continue;
   }
   const occupant=current.machines.find(m=>m.slot===slot);
   if(occupant){current.machines=current.machines.filter(m=>m!==occupant);
    if(occupant.sourceCardId&&!occupant.cardDiscarded)
     b.sides[occupant.strategyOriginalOwner||owner].discard.push(occupant.sourceCardId);}
   live.slot=slot;live.strategyOriginalOwner=null;current.machines.push(live);
  }
  for(const s of Object.values(b.sides))s.strategySwappedWeapons=null;
  if(events&&emit)events.push(emit(b,who,'strategy-return',
   'Le carte Robot Attack scambiate tornano ai proprietari',{cardId:'strategy-25',returnCards}));
 }
 for(const s of Object.values(b.sides))for(const loan of [...(s.strategyBorrowed||[])]){
  const index=s.discard.indexOf(loan.id);
  const inUse=s.hand.includes(loan.id)||s.deck.includes(loan.id)||
    s.energyPile.some(e=>(typeof e==='string'?e:e.id)===loan.id)||
    s.machines.some(m=>m.sourceCardId===loan.id)||
    s.defenses.some(d=>d.id===loan.id)||s.commander?.id===loan.id||
    b.terrain?.cardId===loan.id&&b.terrain.owner===
      (b.sides.A===s?'A':'B');
  if(index>=0&&!inUse){s.discard.splice(index,1);b.sides[loan.owner].discard.push(loan.id);
   s.strategyBorrowed=s.strategyBorrowed.filter(x=>x!==loan);}
 }
}
export function applyApprovedStrategy(b,who,def,order,{emit,advanceTimedComponents}={}){
 const n=def.effectSpec.number,side=b.sides[who],foe=b.sides[opponent(who)];
 const choice=order?.strategyChoices?.[def.id]||{};
 const note=(detail,extra={})=>emit(b,who,'strategy',def.name+' · '+detail,{cardId:def.id,...extra});
 const ownDiscard=filter=>side.discard.filter(filter);
 let result=null;
 if(side.counterDiscardLocked&&[4,14,23,24,26,27,28,'inherit-robot-turns'].includes(n)||side.counterEnergyLocked&&n===32)return note('blocked by enemy Counter');
 if(n==='inherit-robot-turns'){const r=applyStrategyTurnInheritance(b,who,choice.machine,{emit});return r.ok?r.event:note(r.reason);}
 switch(n){
  case 1:{const drawn=draw(b,side,2);result=note('draw '+drawn.length,{drawn});break;}
  case 2:{const id=selected(choice,'discard',side.hand);if(id)side.discard.push(pluck(side.hand,id));
   const drawn=draw(b,side,3);result=note('discard '+id+'; draw '+drawn.length,{discardedId:id,drawn});break;}
  case 3:{const seen=side.deck.splice(0,5),at=Number.isInteger(choice.index)&&choice.index>=0&&choice.index<seen.length?choice.index:0;
   const revealed=[...seen],selectedId=seen[at];if(seen.length)side.hand.push(seen.splice(at,1)[0]);side.deck=shuffleFleetCards([...side.deck,...seen],b);result=note('one of five taken', {seen,revealed,selectedId,choiceIndex:at});break;}
  case 4:{const id=selected(choice,'pick',ownDiscard(isWeapon));side.deck.unshift(pluck(side.discard,id));result=note('Robot Attack card put on top of deck',{selectedId:id});break;}
  case 5:{const seen=draw(b,side,3),at=Number.isInteger(choice.index)&&choice.index>=0&&choice.index<seen.length?choice.index:seen.length-1;
   if(seen.length){const id=seen[at];pluck(side.hand,id);side.discard.push(id);}result=note('draw three, discard one',{seen,choiceIndex:at,discardedId:seen[at]});break;}
  case 6:{const sacrificed=selected(choice,'discard',side.hand),searched=selected(choice,'pick',side.deck);
   if(sacrificed)side.discard.push(pluck(side.hand,sacrificed));if(searched)takeFromDeck(b,side,searched);result=note('sacrifice and search',{sacrificed,searched});break;}
  case 7:{const seen=[];for(let i=0;i<3;i++){recycleFleetDiscard(b,side);if(!side.deck.length)break;
   const id=side.deck.shift();side.hand.push(id);seen.push(id);if(isWeapon(id))break;}result=note('revealed '+seen.length,{seen});break;}
  case 8:{const machine=side.machines.find(m=>m.id===choice.machine)||side.machines[0];
   if(machine)side.strategySupportBoost={machineId:machine.id,untilPly:b.ply+1,amount:20,used:false};result=note('Robot Attack card gains 20 HP against Support',{machineId:machine?.id,machineSlot:machine?.slot,weaponCardId:machine?.sourceCardId});break;}
  case 9:{const candidates=side.hand.filter(id=>isWeapon(id)&&side.hand.filter(x=>x===id).length>=2&&weaponNextEvolution(id));
   const id=selected(choice,'pick',candidates),up=weaponNextEvolution(id);
   if(id&&up){pluck(side.hand,id);side.discard.push(id);const target=side.hand.indexOf(id);side.hand[target]=up.id;
    (side.strategyEvolutions??=[]).push({from:id,to:up.id});}result=note('duplicate sacrificed; Robot Attack card evolved',{selectedId:id,evolvedTo:up?.id});break;}
  case 10:{const at=Number.isInteger(choice.index)&&choice.index>=0&&choice.index<foe.hand.length?choice.index:0;
   const handCount=foe.hand.length,[id]=foe.hand.splice(at,1);if(id)foe.deck=shuffleFleetCards([...foe.deck,id],b);result=note('opponent card returned to deck',{selectedId:id,choiceIndex:at,handCount});break;}
  case 11:{const id=selected(choice,'pick',side.deck.filter(isCharacter));takeFromDeck(b,side,id);result=note('Character searched',{selectedId:id});break;}
  case 12:{const mine=selected(choice,'discard',side.hand),at=Number.isInteger(choice.index)&&choice.index>=0&&choice.index<foe.hand.length?choice.index:0;
   const opponentHandCount=foe.hand.length,theirs=foe.hand[at],mineAt=side.hand.indexOf(mine);
   if(mineAt>=0&&theirs){side.hand[mineAt]=theirs;foe.hand[at]=mine;
    (side.strategyBorrowed??=[]).push({id:theirs,owner:opponent(who)});
    (foe.strategyBorrowed??=[]).push({id:mine,owner:who});}result=note('hand cards exchanged',{ownCard:mine,opponentCard:theirs,opponentHandCount,choiceIndex:at});break;}
  case 14:case 24:case 23:{const candidates=n===14?ownDiscard(isTerrain):[...side.discard];
   const ids=[];for(let i=0;i<(n===23?2:1);i++){
    const selectedId=selected(choice,i?'second':'pick',candidates.filter(id=>side.discard.includes(id)));
    if(selectedId){side.hand.push(pluck(side.discard,selectedId));ids.push(selectedId);}}
   const foeDraw=n===23?draw(b,foe,2):[];result=note('cards recovered',{
    recovered:ids,opponentDrawn:foeDraw.length,opponentDrawnIds:foeDraw,
    discardChoices:candidates.slice(0,4)});break;}
  case 21:{const id=selected(choice,'pick',side.deck.filter(isWeapon));takeFromDeck(b,side,id);result=note('Robot Attack card found',{selectedId:id});break;}
  case 22:{const seen=side.deck.splice(0,7),revealed=[...seen],pairs=seen.flatMap(w=>isWeapon(w)?seen.filter(e=>isEnergy(e)&&element(e)===element(w)).map(e=>[w,e]):[]);
   const pair=pairs.find(([w,e])=>w===choice.weapon&&e===choice.energy)||pairs[0];
   if(pair){for(const id of pair){side.hand.push(pluck(seen,id));}}
   side.deck.push(...seen);result=note(pair?'matching Robot Attack and Energy cards found':'no matching pair',{seen,revealed,selected:pair||[]});break;}
  case 25:{const my=side.machines.find(m=>m.id===choice.machine)||side.machines[0],their=foe.machines.find(m=>m.id===choice.opponentMachine)||foe.machines[0];
   const firstSlot=my.slot,secondSlot=their.slot;
   side.machines=side.machines.filter(m=>m!==my);foe.machines=foe.machines.filter(m=>m!==their);
   my.slot=secondSlot;their.slot=firstSlot;my.strategyOriginalOwner=who;their.strategyOriginalOwner=opponent(who);
   my.untilPly=(my.untilPly||b.ply+2)+2;their.untilPly=(their.untilPly||b.ply+2)+2;
   side.machines.push(their);foe.machines.push(my);
   side.strategySwappedWeapons={returnAtPly:b.ply+2,cards:[{owner:who,machine:my,slot:firstSlot},{owner:opponent(who),machine:their,slot:secondSlot}]};
   result=note('active Robot Attack cards exchanged until after opponent turn',{
    ownMachineId:my.id,opponentMachineId:their.id,
    ownWeaponId:my.sourceCardId,opponentWeaponId:their.sourceCardId,
    ownSlot:firstSlot,opponentSlot:secondSlot});break;}
  case 26:{const id=selected(choice,'pick',foe.discard);if(id){pluck(foe.discard,id);side.hand.push(id);
    (side.strategyBorrowed??=[]).push({id,owner:opponent(who)});}result=note('borrowed opponent discard',{selectedId:id});break;}
  case 27:{const id=selected(choice,'pick',ownDiscard(isTerrain));
   if(id){pluck(side.discard,id);const activated=activateTerrain(b.terrain,id,b.ply,who,{boss:!!b.bossId,bossOverride:true});
    if(activated.ok){const old=b.terrain;b.terrain=activated.terrain;
     if(old?.cardId&&['A','B'].includes(old.owner)&&old.cardId!==b.terrain.underlying?.cardId)
      b.sides[old.owner].discard.push(old.cardId);
    }else side.discard.push(id);}result=note('Terrain replayed',{selectedId:id});break;}
  case 28:{const cards=[...side.discard];side.discard=[];side.deck=shuffleFleetCards([...side.deck,...cards],b);
   side.deckShuffle={serial:(side.deckShuffle?.serial||0)+1,cards,ply:b.ply,round:b.round};
   result=note('discard shuffled and one drawn',{recycled:cards.length,recycledIds:cards,
    drawn:draw(b,side,1)});break;}
  case 29:{const ids=side.deck.filter(isFusion),id=selected(choice,'pick',ids);
   takeFromDeck(b,side,id);result=note('Fusion Support searched',{selectedId:id,
    eligibleSupportId:side.escorts?.find(e=>e.hp>0&&!e.destroyed&&!e.fused&&
     (e.supportRarity==='Leggendaria'||e.supportLevel>=5))?.id||null});break;}
  case 30:{const old=b.terrain;if(old?.cardId&&['A','B'].includes(old.owner))b.sides[old.owner].discard.push(old.cardId);
   b.terrain=old?.underlying||{id:null};result=note('shared Terrain removed',{
    terrainId:old?.id||null,terrainCardId:old?.cardId||null,terrainOwner:old?.owner||null});break;}
  case 31:side.strategyWeaponBoost={untilPly:b.ply+6,amount:20,used:{}};
   result=note('Robot Attack cards gain 20 HP on first firing for three own turns',{
    activeWeapons:side.machines.filter(m=>m.hp>0&&!m.destroyed&&!m.strategyVirtual)
     .map(m=>({cardId:m.sourceCardId,slot:m.slot})),turns:3,amount:20});break;
  case 32:{const seen=side.deck.splice(0,5),energy=seen.filter(isEnergy);
   if(energy.length){const fireable=id=>isWeapon(id)&&card(id)?.comboMode!=='symbiosis'&&card(id)?.playable!==false;
    const fired=seen.filter(fireable);
    for(const id of energy)chargeElementalEnergy(side,element(id),id,{allowAnyElement:true});
    fired.forEach((id,i)=>side.machines.push(asVirtualWeapon(b,who,id,i)));
    side.deck=shuffleFleetCards([...side.deck,...seen.filter(id=>!isEnergy(id)&&!fireable(id))],b);
    result=note('Energy activated; revealed Robot Attack cards fire',{seen,energy,Weapons:fired});
   }else{side.deck=shuffleFleetCards([...side.deck,...seen],b);result=note('no Energy; five cards shuffled back',{seen});}break;}
  case 33:{const discardedEnergyIds={A:b.sides.A.discard.filter(isEnergy),
    B:b.sides.B.discard.filter(isEnergy)};
   const energy=discardedEnergyIds.A.length+discardedEnergyIds.B.length;
   const seconds=Math.min(30,energy*5),affected=[];
   for(const [key,target] of Object.entries(b.sides)){
    const active=Object.entries(target.componentTimers||{}).filter(([,t])=>!t.expired&&t.remainingSeconds>0)
     .sort((a,z)=>a[1].remainingSeconds-z[1].remainingSeconds)[0];
    if(!active||!seconds)continue;
    active[1].initialSeconds=Math.max(0,active[1].initialSeconds-seconds);
    advanceTimedComponents(target,target.componentElapsedSeconds||0,{drainFraction:0});
    affected.push({side:key,component:active[0],seconds});
   }result=note('timed components struck',{energyCards:energy,discardedEnergyIds,seconds,affected});break;}
  case 34:case 35:case 36:case 37:{
   const moved=suspendZone(b,who,def.effectSpec.zone,def.effectSpec.tier,def.id);
   const affectedCards=movedCards(moved,opponent(who)),count=moved.length;
   result=note(def.effectSpec.tier===4?'cards sent to discard':'cards temporarily suspended',
    {zone:def.effectSpec.zone,tier:def.effectSpec.tier,count,affectedCards});break;}
  case 38:{const count=def.effectSpec.tier===4?foe.energyPile.length:Math.min(def.effectSpec.tier,foe.energyPile.length);
   const removed=foe.energyPile.splice(0,count);
   for(const item of removed){const id=typeof item==='string'?item:item.id;
    const remaining=typeof item==='string'?1:item.remaining;
    const e=item.elementId||element(id);foe.elementalCharges[e]=Math.max(0,(foe.elementalCharges[e]||0)-remaining);
    if(!foe.elementalCharges[e])delete foe.elementalCharges[e];foe.discard.push(id);}
   result=note('physical Energy cards discarded',{count:removed.length,ids:removed.map(x=>typeof x==='string'?x:x.id)});break;}
  case 39:side.strategyNeutralMatchupUntilPly=b.ply+2;result=note('both mother machines neutral to each other until next turn ends');break;
  case 40:result=note('three-card limit lifted this turn',{selectedCount:order.cards?.length||1});break;
  default:throw Error('Strategia non implementata: '+n);
 }
 return result;
}
