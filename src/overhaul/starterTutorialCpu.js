// First-area practice rivals are real Common machines with legal, visible
// decks. No damage modifiers, forced result, extra HP reduction or hidden
// AI handicap. The same normal combat engine and CPU policy play each deck.
import {STARTER_MOTHER_IDS,isStarterMotherId} from './starterMotherData.js';
import {starterDeckForMother,validateOfficialDeck} from './starterDecks.js';
const seedIndex=(seed,n)=>Math.abs(Math.trunc(Number(seed)||0))%n;
function practiceDeck(shipId,style,{regeneration=true}={}){
 const template=starterDeckForMother(style,shipId);
 const cards=template.cards.map(id=>!regeneration&&id==='counter-d23-c'?'counter-t02-c':id);
 const error=validateOfficialDeck(cards,{rarity:'Comune'});if(error)throw Error('Mazzo addestramento: '+error);
 return cards;
}
// Return null outside the first campaign area or early-level simulated PvP;
// all actual bosses and subsequent official rival scaling stay intact.
export function starterTutorialOpponent({mode='campaign',sectorNumber,playerMotherId,seed=0,boss=false}={}){
 if(boss||!isStarterMotherId(playerMotherId)||!Number.isInteger(sectorNumber)||sectorNumber<1)return null;
 const pvp=mode==='pvp';
 if(!pvp&&!['campaign','adventure'].includes(mode))return null;
 if(pvp?sectorNumber>7:sectorNumber>9)return null;
 const i=STARTER_MOTHER_IDS.indexOf(playerMotherId),rotate=STARTER_MOTHER_IDS[(i+1+seedIndex(seed,3))%3];
 let shipId,style,regeneration,label,stage;
 if(sectorNumber===1){
  shipId=playerMotherId;style='offensive';regeneration=false;label='Duello di addestramento';stage=1;
 }else if(sectorNumber<=3){
  shipId=rotate;style='offensive';regeneration=false;label='Rivale cadetto';stage=2;
 }else if(sectorNumber<=6){
  shipId=rotate;style='balanced';regeneration=false;label='Rivale esperto';stage=3;
 }else{
  shipId=rotate;style='balanced';regeneration=true;label='Guardia veterana della prima regione';stage=4;
 }
 return Object.freeze({shipId,rarity:'Comune',deck:Object.freeze(practiceDeck(shipId,style,{regeneration})),label,stage,style});
}
