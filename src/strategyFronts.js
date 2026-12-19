import it from './fleetNext/strategyTexts.it.json' with {type:'json'};
import en from './fleetNext/strategyTexts.en.json' with {type:'json'};
import {CARD_CATEGORY_COLORS} from './fleetNext/cardCategory.js';

// Exact editions only. Tier, then [action, short action, hand qualifier, details] in IT and EN.
const fronts={
 "strategy-01":[0, ["PESCA 2 CARTE", "PESCA 2", "CARTE", ["Dal tuo mazzo alla tua mano."]], ["DRAW 2 CARDS", "DRAW 2", "CARDS", ["From your deck into your hand."]]],
 "strategy-02":[1, ["SCARTA 1, POI PESCA 3", "SCARTA 1", "PESCA 3", ["Scegli la carta da scartare dalla mano."]], ["DISCARD 1, THEN DRAW 3", "DISCARD 1", "DRAW 3", ["Choose which card to discard from your hand."]]],
 "strategy-03":[1, ["SCEGLI 1 SU 5", "PRENDI 1", "SU 5", ["Guarda le prime 5 carte del tuo mazzo.", "Prendine 1 e rimescola le altre nel mazzo."]], ["PICK 1 OF 5", "TAKE 1", "OF 5", ["Look at the top 5 cards of your deck.", "Take 1 and shuffle the rest back in."]]],
 "strategy-04":[0, ["RECUPERA 1 ROBOT ATTACK", "RECUPERA 1", "IN CIMA", ["Sceglilo dai tuoi scarti e mettilo", "in cima al tuo mazzo."]], ["RECOVER 1 ROBOT ATTACK", "RETURN 1", "TO TOP", ["Choose it from your discard pile and", "put it on top of your deck."]]],
 "strategy-05":[1, ["PESCA 3, POI SCARTA 1", "PESCA 3", "SCARTA 1", ["Scegli quale delle 3 carte pescate scartare."]], ["DRAW 3, THEN DISCARD 1", "DRAW 3", "DISCARD 1", ["Discard your choice of the 3 cards drawn."]]],
 "strategy-06":[3, ["SACRIFICA 1, CERCA 1", "SACRIFICA 1", "CERCA 1", ["Scarta 1 carta dalla mano. Prendi in mano", "una carta a scelta dal mazzo e rimescola."]], ["SACRIFICE 1, SEARCH FOR 1", "SACRIFICE 1", "SEARCH FOR 1", ["Discard 1 card from your hand. Take any", "card from your deck into your hand. Shuffle."]]],
 "strategy-07":[2, ["RIVELA FINO A 3 CARTE", "RIVELA 1–3", "PRENDI TUTTE", ["Fermati al primo Robot Attack del mazzo.", "Prendi in mano tutte le carte rivelate."]], ["REVEAL UP TO 3 CARDS", "REVEAL 1–3", "TAKE ALL", ["Stop at the first Robot Attack in your deck.", "Take all revealed cards into your hand."]]],
 "strategy-08":[1, ["+20 HP CONTRO UN SUPPORTO", "+20 HP", "VS SUPPORTO", ["Scegli un tuo Robot Attack attivo. Potenzia", "il primo colpo su un Supporto in questo turno."]], ["+20 HP VS SUPPORT", "+20 HP", "VS SUPPORT", ["Choose an active Robot Attack of yours.", "Boost its next hit on a Support this turn."]]],
 "strategy-09":[2, ["+1 RARITÀ NEL DUELLO", "+1 RARITÀ", "USA 2 COPIE", ["Con 2 Robot Attack identici ed evolvibili", "in mano, scarta 1 copia ed evolvi l’altra."]], ["+1 RARITY THIS DUEL", "+1 RARITY", "USE 2 COPIES", ["With 2 identical upgradable Robot Attacks", "in hand, discard 1 to upgrade the other."]]],
 "strategy-10":[2, ["RIMESCOLA 1 CARTA", "RIMESCOLA 1", "MANO NEMICA", ["Scegli 1 carta dalla mano avversaria.", "Rimescolala nel mazzo avversario."]], ["SHUFFLE 1 CARD BACK", "RETURN 1", "ENEMY HAND", ["Choose 1 card from your opponent’s hand.", "Shuffle it back into their deck."]]],
};
export const hasStrategyFront=id=>Object.hasOwn(fronts,id);
export function strategyFrontFields(id,locale){
 const italian=locale==='it',row=fronts[id],tier=row[0];
 const [primary,miniPrimary,unit,lines]=row[italian?1:2];
 const accent=CARD_CATEGORY_COLORS.strategy.toUpperCase();
 return {locale,tier,primary,miniPrimary,unit,lines,accent,labelColor:accent,
  glyph:'M24 5H40V21H35V29H54V42H60V58H44V42H49V34H15V42H20V58H4V42H10V29H29V21H24Z M28 9V17H36V9Z M8 46V54H16V46ZM48 46V54H56V46Z',
  name:(italian?it:en).names[Number(id.slice(9))],
  category:italian?'STRATEGIA':'STRATEGY',
  rarity:(italian?['COMUNE','RARA','EPICA','LEGGENDARIA']:['COMMON','RARE','EPIC','LEGENDARY'])[tier],
  description:[primary,...lines].join(' · ')};
}
