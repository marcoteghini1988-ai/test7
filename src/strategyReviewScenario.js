import {createFleetNextBattle} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {card} from './fleetNext/rules.js';

const WEAPON='weapon-base-ionic-01';
const OTHER_WEAPON='weapon-base-mineral-01';
const baseDeck=Array.from({length:40},(_,i)=>[
 'strategy-01','strategy-03',WEAPON,OTHER_WEAPON][i%4]);

// Dieci stati controllati della stessa battaglia ufficiale. Non sono un
// renderer alternativo: i click passano da OfficialFleetBattle3D e dal motore.
export function strategyReviewBattle(number){
 if(!Number.isInteger(number)||number<1||number>10)throw Error('Strategia sconosciuta');
 const battle=createFleetNextBattle({shipA:'N00',shipB:'C01',levelA:1,levelB:1,
  raritaA:'Comune',raritaB:'Comune',deckA:baseDeck,deckB:baseDeck,
  supportRosterB:number===8?[
   {supportId:'support-model-n00',instanceId:'strategy-review-support-0',slot:0},
   {supportId:'support-model-c01',instanceId:'strategy-review-support-1',slot:1}
  ]:null,
  mode:'pvp',seed:20261201+number,nowMs:Date.now(),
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
 if(number===4)me.discard=[OTHER_WEAPON];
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
 return battle;
}
