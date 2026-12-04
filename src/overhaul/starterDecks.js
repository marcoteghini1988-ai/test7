// The 40-slot official modern deck uses canonical card IDs, not artwork IDs.
// Each starter is deliberately playable on a fresh Voltillery (N00): no Supports,
// no legendary fusion, no boss character, no card depending on a prior unlock.
import {card,cardCopyLimit} from '../fleetNext/rules.js';
import {NEXT_DECK_LIMIT,canSelectNewGeneric} from '../fleetNext/nextDeckLoadout.js';
const expand=entries=>Object.freeze(Object.entries(entries).flatMap(([id,count])=>Array(count).fill(id)));
const baseEnergy={'energy-ionic':4,'energy-plasma':3,'energy-cryogenic':3,'energy-void':2};
const lists={
 balanced:{
  ...baseEnergy,
  'weapon-base-ionic-01':3,'weapon-base-ionic-02':3,'weapon-base-ionic-03':3,'weapon-confirmed-plasma-nucleo':2,'weapon-confirmed-cryogenic-pistoni':2,
  'counter-d06-c':2,'counter-d14-c':2,'counter-d17-c':2,'counter-d23-c':1,
  'strategy-01':2,'strategy-04':1,'strategy-38-c':1,'ET-IONIC-EQ-C':2,'character-general-01':1,'character-general-02':1
 },
 offensive:{
  ...baseEnergy,
  'weapon-base-ionic-01':3,'weapon-base-ionic-02':4,'weapon-base-ionic-03':4,'weapon-confirmed-plasma-nucleo':4,'weapon-base-void-03':1,
  'counter-d06-c':1,'counter-d17-c':2,'counter-d23-c':1,
  'strategy-01':2,'strategy-04':2,'ET-IONIC-ATT-C':3,'character-general-02':1
 },
 defensive:{
  ...baseEnergy,
  'weapon-base-ionic-01':3,'weapon-base-ionic-02':2,'weapon-base-ionic-03':2,'weapon-confirmed-cryogenic-pistoni':3,
  'counter-d06-c':2,'counter-d14-c':3,'counter-d17-c':3,'counter-d23-c':2,
  'strategy-01':2,'strategy-34-c':2,'ET-IONIC-DEF-C':2,'character-general-01':2
 }
};
const names={balanced:'Equilibrato',offensive:'Offensivo',defensive:'Difensivo'};
const descriptions={balanced:'Raffiche e difese versatili, recupero di carte e controllo del Terreno.',offensive:'Pressione con Robot Attack, energia abbondante e Terreno offensivo.',defensive:'Corazze, rigenerazione e Terreno difensivo; risponde con attacchi prolungati.'};
export function deckCounts(ids){const counts={};for(const id of ids||[])counts[id]=(counts[id]||0)+1;return counts;}
export function validateOfficialDeck(ids,{rarity,owned,complete=true}={}){
 if(!Array.isArray(ids)||ids.length>NEXT_DECK_LIMIT||(complete&&ids.length!==NEXT_DECK_LIMIT))return 'Servono esattamente '+NEXT_DECK_LIMIT+' carte.';
 for(const [id,n] of Object.entries(deckCounts(ids))){
  const c=card(id);
  if(!c||c.playable===false||!canSelectNewGeneric(id)||cardCopyLimit(id)<n)return 'Carta non legale o oltre limite: '+id;
  if(rarity&&c.rarita!==rarity)return 'Rarità non ammessa: '+id;
  if(owned&&n>(owned[id]||0))return 'Copie non possedute: '+id;
 }
 return '';
}
export const STARTER_DECKS=Object.freeze(Object.fromEntries(Object.entries(lists).map(([id,entries])=>{
 const deck=expand(entries),error=validateOfficialDeck(deck,{rarity:'Comune'}); if(error)throw Error('Mazzo iniziale '+id+': '+error+' ('+deck.length+')');
 return [id,Object.freeze({id,name:names[id],description:descriptions[id],cards:deck})];
})));
export const STARTER_CARD_IDS=Object.freeze([...new Set(Object.values(STARTER_DECKS).flatMap(d=>d.cards))]);
export function grantStarterDeck(inventory,id){
 const starter=STARTER_DECKS[id];if(!starter)return {ok:false,reason:'Mazzo iniziale inesistente',inventory};
 // Max, never replace: old owners keep every prior copy, and the same operation
 // can be retried after a failed storage write without duplicating the grant.
 const owned={...(inventory?.owned||{})};
 for(const [cardId,n] of Object.entries(deckCounts(starter.cards)))owned[cardId]=Math.max(owned[cardId]||0,n);
 return {ok:true,inventory:{...inventory,owned},deck:[...starter.cards]};
}
