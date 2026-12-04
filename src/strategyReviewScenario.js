import {FOURTH_STRATEGY_IDS} from './strategyBattleTiming.js';
import {createFleetNextBattle} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {card} from './fleetNext/rules.js';

const WEAPON='weapon-base-ionic-01';
const OTHER_WEAPON='weapon-base-ionic-02';
const PLASMA_WEAPON='weapon-confirmed-plasma-nucleo';
const ENERGY='energy-plasma';
const TERRAIN='ET-PLASMA-ATT-C';
const CHARACTER='ex-c01-01';
export const STRATEGY_REVIEW_CASES=Object.freeze([
 1,2,3,4,5,6,7,8,9,10,11,12,14,21,22,23,24,25,26,27,
 28,29,30,31,32,33,'34-c','34-r','34-e','34-l',...FOURTH_STRATEGY_IDS.map(id=>id.slice(9))
]);
const baseDeck=Array.from({length:40},(_,i)=>[
 'strategy-01','strategy-03',WEAPON,OTHER_WEAPON][i%4]);

// Dieci stati controllati della stessa battaglia ufficiale. Non sono un
// renderer alternativo: i click passano da OfficialFleetBattle3D e dal motore.
export function strategyReviewBattle(number){
 if(!STRATEGY_REVIEW_CASES.includes(number))throw Error('Strategia sconosciuta');
 const battle=createFleetNextBattle({shipA:'N00',shipB:'C02',levelA:1,levelB:1,
  raritaA:'Comune',raritaB:'Comune',deckA:baseDeck,deckB:baseDeck,
  supportRosterB:number===8?[
   {supportId:'support-model-n00',instanceId:'strategy-review-support-0',slot:0},
   {supportId:'support-model-c01',instanceId:'strategy-review-support-1',slot:1}
  ]:null,
  mode:'pvp',seed:20261201+STRATEGY_REVIEW_CASES.indexOf(number),nowMs:Date.now(),
  ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true});
 const me=battle.sides.A,foe=battle.sides.B;
 const id=`strategy-${String(number).padStart(2,'0')}`;
 me.hand=[id,WEAPON,OTHER_WEAPON,'strategy-01','strategy-03',
  WEAPON,'strategy-05'];
 me.deck=[OTHER_WEAPON,WEAPON,'strategy-01',WEAPON,'strategy-03',
  ...baseDeck.slice(0,20)];
 foe.hand=[WEAPON,'strategy-01',OTHER_WEAPON,'strategy-03',
  WEAPON,'strategy-02','strategy-05'];
 foe.deck=[...baseDeck.slice(0,25)];
 if(number===4)me.discard=[WEAPON];
 if(number===7)me.deck=['strategy-03','strategy-01',WEAPON,...baseDeck.slice(0,20)];
 if(number===9)me.hand=[id,WEAPON,WEAPON,'strategy-01','strategy-03',OTHER_WEAPON,'strategy-05'];
 if(number===8){
  const w=card(WEAPON),s=w.effectSpec;
  me.machines.push({id:'review:machine',slot:0,name:w.name,
   sourceCardId:WEAPON,source:'review:weapon',hp:s.hp,maxHp:s.hp,
   power:s.power||0,damageMode:s.damageMode||null,weaponElementId:s.elementId,
   baseDamage:s.baseDamage||null,weaponProfile:s.weaponProfile||null,
   shotCount:s.shotCount||1,deployedPly:-2,untilPly:6,destroyed:false});
 }
 if(number===11)me.deck=[CHARACTER,...me.deck];
 if(number===12)foe.hand=[OTHER_WEAPON,'strategy-01',WEAPON,'strategy-03',
  WEAPON,'strategy-02','strategy-05'];
 if(number===14||number===27)me.discard=[TERRAIN,WEAPON];
 if(number===21)me.deck=[WEAPON,...me.deck];
 if(number===22)me.deck=[PLASMA_WEAPON,ENERGY,WEAPON,CHARACTER,TERRAIN,
  OTHER_WEAPON,'strategy-03',...baseDeck.slice(0,20)];
 if(number===23||number===24)me.discard=[WEAPON,TERRAIN,ENERGY];
 if(number===25){
  const slotted=(cardId,id)=>{const w=card(cardId),s=w.effectSpec;return {
   id,slot:0,name:w.name,sourceCardId:cardId,source:id,
   hp:s.hp||80,maxHp:s.hp||80,power:s.power||0,
   damageMode:s.damageMode||null,weaponElementId:s.elementId,
   baseDamage:s.baseDamage||null,weaponProfile:s.weaponProfile||null,
   shotCount:s.shotCount||1,deployedPly:-2,untilPly:9,destroyed:false
  };};
  me.machines.push(slotted(WEAPON,'review:own-weapon'));
  foe.machines.push(slotted(OTHER_WEAPON,'review:opponent-weapon'));
 }
 if(number===26)foe.discard=[OTHER_WEAPON,ENERGY];
 const slotted=(cardId,slot,label)=>{
  const w=card(cardId),spec=w.effectSpec;return {
   id:label,slot,name:w.name,sourceCardId:cardId,source:label,
   hp:spec.hp||80,maxHp:spec.hp||80,power:spec.power||0,
   damageMode:spec.damageMode||null,weaponElementId:spec.elementId,
   baseDamage:spec.baseDamage||null,weaponProfile:spec.weaponProfile||null,
   shotCount:spec.shotCount||1,deployedPly:-2,untilPly:99,destroyed:false
  };
 };
 if(number===28)me.discard=[WEAPON,OTHER_WEAPON,TERRAIN];
 if(number===29){
  me.deck=['fusion-ship-n00',...me.deck];
  me.escorts=[{id:'review:legendary-support',slot:0,hp:100,maxHp:100,
   supportRarity:'Leggendaria',supportLevel:5,linked:true,destroyed:false,fused:false}];
 }
 if(number===30)battle.terrain={id:TERRAIN,cardId:TERRAIN,owner:'B',startedPly:-1};
 if(number===31)me.machines=[
  slotted(WEAPON,0,'review:boost-weapon-a'),
  slotted(OTHER_WEAPON,1,'review:boost-weapon-b')];
 if(number===32){
  me.machines=[];
  me.deck=[ENERGY,WEAPON,OTHER_WEAPON,TERRAIN,CHARACTER,...baseDeck.slice(0,20)];
 }
 if(number===33){
  me.discard=[ENERGY,ENERGY,ENERGY];
  foe.discard=[ENERGY,ENERGY,ENERGY];
  for(const side of [me,foe]){
   side.componentElapsedSeconds=0;
   side.componentTimers=Object.fromEntries(['weapons','command','bridge'].map((part,i)=>
    [part,{running:true,initialSeconds:100+i*20,
     remainingSeconds:100+i*20,expired:false}]));
  }
 }
 if(typeof number==='string'&&number.startsWith('34-'))foe.machines=[
  slotted(WEAPON,0,'review:suspended-weapon-a'),
  slotted(OTHER_WEAPON,1,'review:suspended-weapon-b')];
 if(FOURTH_STRATEGY_IDS.includes(id)){
  const n=Number(id.slice(9,11));
  me.hand=[id,'strategy-39','strategy-01','strategy-39','strategy-07','strategy-05','strategy-28'];
  foe.hand=[];foe.deck=Array(40).fill('strategy-01');
  if(n===35||n===36)foe.defenses=[{id:n===35?'nx-c01-01':'trap-fusion-denial',
   hidden:n===36,source:'covered',untilPly:6}];
  if(n===37)foe.commander={id:'gen-216',source:'pilot',untilPly:6};
  if(n===38){foe.energyPile=Array(4).fill(ENERGY);foe.elementalCharges={plasma:4}}
 }
 return battle;
}
