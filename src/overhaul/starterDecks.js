// Three independent play styles. Each is adapted to the already selected
// Common Mother so four matching physical Energy cards are usable (quick=2,
// heavy=4); no eight dead off-element Energy cards. Existing decks are never
// regranted or replaced. Every granted list is exactly 40 canonical Common cards.
import {card,cardCopyLimit} from '../fleetNext/rules.js';
import {NEXT_DECK_LIMIT,canSelectNewGeneric} from '../fleetNext/nextDeckLoadout.js';
import {STARTER_MOTHERS} from './starterMotherData.js';
const expand=entries=>Object.entries(entries).flatMap(([id,count])=>Array(count).fill(id));
const motherElement=Object.freeze({...Object.fromEntries(STARTER_MOTHERS.map(m=>[m.id,m.elementId])),N00:'ionic',trailforge:'metallic'});
const names={balanced:'Equilibrato',offensive:'Offensivo',defensive:'Difensivo'};
const descriptions={
 balanced:'Raffiche e difese versatili, recupero di carte e controllo del Terreno.',
 offensive:'Massima pressione con Robot Attack, Terreno offensivo e reazioni di supporto.',
 defensive:'Corazze e assorbimenti, recupero e Terreno difensivo; risponde con attacchi prolungati.'
};
const counters={
 balanced:expand({'counter-d14-c':2,'counter-d17-c':2,'counter-t02-c':2,'counter-d06-c':1,'counter-d23-c':1}),
 offensive:expand({'counter-d06-c':2,'counter-d17-c':2,'counter-t02-c':1,'counter-d14-c':1,'counter-d23-c':1}),
 defensive:expand({'counter-d14-c':3,'counter-d17-c':3,'counter-t02-c':4,'counter-d06-c':1,'counter-d23-c':1})
};
const strategies={
 balanced:expand({'strategy-01':2,'strategy-04':2,'strategy-34-c':1,'strategy-38-c':1}),
 offensive:expand({'strategy-01':2,'strategy-04':2,'strategy-34-c':1}),
 defensive:expand({'strategy-01':1,'strategy-34-c':2,'strategy-38-c':2})
};
const weaponCounts={balanced:18,offensive:20,defensive:15};
const terrainRole={balanced:'EQ',offensive:'ATT',defensive:'DEF'};
const ownWeapons={
 plasma:[...Array(5).fill('weapon-confirmed-plasma-nucleo'),...Array(2).fill('weapon-designed-plasma-lanciafiamme-ventaglio')],
 cryogenic:['weapon-confirmed-cryogenic-pistoni','weapon-confirmed-cryogenic-pistoni','weapon-designed-cryogenic-batteria-dardi-polari','weapon-confirmed-cryogenic-pistoni','weapon-designed-cryogenic-batteria-dardi-polari','weapon-new-cryogenic-03','weapon-confirmed-cryogenic-pistoni','weapon-designed-cryogenic-batteria-dardi-polari'],
 refrigerant:Array(5).fill('weapon-confirmed-refrigerant-compression'),
 metallic:['weapon-confirmed-metallic-maglio','weapon-confirmed-metallic-slitta','weapon-confirmed-metallic-maglio','weapon-confirmed-metallic-slitta','weapon-confirmed-metallic-maglio','weapon-confirmed-metallic-slitta','weapon-confirmed-metallic-maglio','weapon-confirmed-metallic-slitta'],
 ionic:['weapon-base-ionic-03','weapon-base-ionic-02','weapon-base-ionic-03','weapon-base-ionic-02','weapon-base-ionic-03','weapon-base-ionic-02','weapon-base-ionic-03','weapon-base-ionic-02']
};
const genericWeapons=['weapon-base-gravity-03','weapon-base-radiant-03','weapon-base-void-03','weapon-base-ionic-03','weapon-base-mineral-02','weapon-base-aerial-02'];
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
function makeStarterDeck(style,motherId){
 const id=Object.hasOwn(motherElement,motherId)?motherId:'N00',element=motherElement[id];
 const weapons=ownWeapons[element].slice(0,style==='offensive'?8:style==='balanced'?7:6),counts=deckCounts(weapons);
 for(let i=0;weapons.length<weaponCounts[style]&&i<genericWeapons.length*10;i++){
  const cardId=genericWeapons[i%genericWeapons.length];if((counts[cardId]||0)>=Math.min(4,cardCopyLimit(cardId)))continue;
  weapons.push(cardId);counts[cardId]=(counts[cardId]||0)+1;
 }
 const terrain='ET-'+element.toUpperCase()+'-'+terrainRole[style]+'-C';
 const cards=Object.freeze([...Array(4).fill('energy-'+element),...weapons,...counters[style],...strategies[style],terrain,terrain,'ET-'+element.toUpperCase()+'-EQ-C',style==='offensive'?'character-general-02':'character-general-01']);
 const error=validateOfficialDeck(cards,{rarity:'Comune'});if(error)throw Error('Starter '+style+'/'+id+': '+error);
 return Object.freeze({id:style,motherId:id,elementId:element,name:names[style],description:descriptions[style],cards});
}
const variants=Object.freeze(Object.fromEntries(Object.keys(motherElement).map(m=>[m,Object.freeze(Object.fromEntries(Object.keys(names).map(style=>[style,makeStarterDeck(style,m)])))])));
export function starterDeckForMother(style,motherId='S01'){return (variants[motherId]||variants.N00)[style]||null;}
export const STARTER_DECKS=variants.S01; // Three visible style choices; selection adapts to actual Mother.
export const APPROVED_TRAILFORGE_STARTER_DECKS=variants.trailforge;
export const STARTER_CARD_IDS=Object.freeze([...new Set(Object.entries(variants).filter(([id])=>id!=='trailforge').flatMap(([,row])=>Object.values(row).flatMap(d=>d.cards)))]);
export function grantStarterDeck(inventory,id,{motherId='S01'}={}){
 const starter=starterDeckForMother(id,motherId);if(!starter)return {ok:false,reason:'Mazzo iniziale inesistente',inventory};
 // Max, never replace: prior owners retain every copy.
 const owned={...(inventory?.owned||{})};
 for(const [cardId,n] of Object.entries(deckCounts(starter.cards)))owned[cardId]=Math.max(owned[cardId]||0,n);
 return {ok:true,inventory:{...inventory,owned},deck:[...starter.cards],motherId:starter.motherId};
}
