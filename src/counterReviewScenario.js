// Controlled, real engine states; OfficialFleetBattle3D owns all subsequent
// play selection and turn resolution. No fabricated visual event is generated.
import {createFleetNextBattle} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {activateTerrain} from './fleetNext/terrains.js';
import {FUSION_DENIAL_TRAP} from './fleetNext/rules.js';
import {ALL_COUNTER_CARDS,ELEMENTAL_COUNTER_CARDS} from './fleetNext/counterElementalCards.js';

const RA='weapon-confirmed-plasma-nucleo';
const ENERGY='energy-plasma';
const fallbackDeck=Array(40).fill('strategy-01');
const supportRoster=(side)=>[
 {supportId:'support-model-n00',instanceId:'counter-review-'+side+'-0',slot:0},
 {supportId:'support-model-c01',instanceId:'counter-review-'+side+'-1',slot:1}
];
export const COUNTER_REVIEW_CASES=Object.freeze(ALL_COUNTER_CARDS.map(card=>card.id));
export const counterReviewDefinition=id=>ALL_COUNTER_CARDS.find(card=>card.id===id);
export function counterReviewBattle(id,nowMs=Date.now(),opponent=false){
 const def=counterReviewDefinition(id);
 if(!def)throw Error('Unknown Counter preview '+id);
 const b=createFleetNextBattle({shipA:opponent?'C01':'N00',shipB:opponent?'N00':'C01',levelA:1,levelB:1,
  raritaA:'Comune',raritaB:'Comune',deckA:fallbackDeck,deckB:fallbackDeck,
  supportRosterA:(def.counterFamily==='D21'||!opponent&&def.counterFamily==='D13')?supportRoster('A').map(s=>({...s,rarita:'Leggendaria'})):supportRoster('A'),supportRosterB:(def.counterFamily==='D21'||opponent&&def.counterFamily==='D13')?supportRoster('B').map(s=>({...s,rarita:'Leggendaria'})):supportRoster('B'),
  mode:'pvp',seed:20261204+COUNTER_REVIEW_CASES.indexOf(id),nowMs,
  ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true});
 b.sides.A.hand=[id,RA,'strategy-01','strategy-03','strategy-05','strategy-04','strategy-07'];
 b.sides.A.deck=[...fallbackDeck];
 b.sides.B.hand=[RA];
 b.sides.B.deck=[RA,...fallbackDeck];
 if(def.counterFamily==='D06'){
  b.sides.B.hand=[ENERGY,ENERGY,ENERGY];
 }
 // For the light scan, the known trap is a legitimate, already-set card.
 // Its identity is not accessible to the enemy UI until the Counter reveals it.
 if(def.counterFamily==='D12'||def.counterFamily==='D13'){
  b.sides.B.defenses=[{id:FUSION_DENIAL_TRAP.id,source:'counter-review:covered',
   hidden:true,armedAtPly:-2,untilPly:null,trigger:'shipFusion',action:'cancel'}];
  b.sides.B.defenseSlots=[FUSION_DENIAL_TRAP.id];
  if(def.counterFamily==='D13')b.sides.A.hand[1]='fusion-ship-r01';
 }
 if(def.counterFamily==='D22')b.sides.B.hand=[RA,RA,'strategy-01'];
 if(def.counterFamily==='D04'||def.counterFamily==='D17'){
  b.sides.B.hand=['weapon-confirmed-refrigerant-gemellata-rarity-e'];
 }
 if(def.counterFamily==='D17'){
  const defenders=opponent?b.sides.B:b.sides.A;
  defenders.escorts=[];
 }
 if(def.counterFamily==='D03'){const owner=opponent?b.sides.B:b.sides.A;owner.escorts[0].hp=10;}
 if(def.counterFamily==='D18'){const owner=opponent?b.sides.B:b.sides.A;owner.escorts=owner.escorts.slice(0,1);owner.escorts[0].hp=Math.round(owner.escorts[0].maxHp*.45);}
 if(def.counterFamily==='D19'){b.terrain=activateTerrain(b.terrain,'ET-PLASMA-ATT-C',-1,opponent?'A':'B').terrain;}
 if(def.counterFamily==='D21'){const foe=opponent?b.sides.A:b.sides.B;foe.discard=['fusion-ship-r01'];b.sides.B.hand=['fusion-ship-c01',RA];}
 if(def.counterFamily==='D23'){
  const defenders=opponent?b.sides.B:b.sides.A;
  for(const z of [defenders.ships[0],...defenders.escorts])z.hp=Math.round(z.maxHp*.65);
 }
 if(opponent){
  const own=b.sides.A,enemy=b.sides.B;
  const hand=own.hand,deck=own.deck,defenses=own.defenses,slots=own.defenseSlots;
  own.hand=enemy.hand;own.deck=enemy.deck;own.defenses=enemy.defenses;own.defenseSlots=enemy.defenseSlots;
  enemy.hand=def.counterFamily==='D13'?[id,'fusion-ship-r01']:[id];enemy.deck=deck;
  enemy.defenses=defenses;enemy.defenseSlots=slots;
  b.turn='B';
 }
 return b;
}
