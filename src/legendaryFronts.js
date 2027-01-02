import {reviewedRobotCostText} from './fleetNext/robotLegacyEnergy.js';
import {namedElementalFields} from './namedElementalVfx.js';
import {namedFulmineFields} from './fulmineAttacks.js';
import {hasReplacementFace,replacementArt,replacementFields} from './replacementFaces.js';
import {hasRestyled111,restyled111Art,restyled111Fields} from './restyled111Fronts.js';
import {hasFusion40,fusion40Art,fusion40Fields} from './fusion40Fronts.js';
import {fullBleedArt as previousArt,fullBleedFields as previousFields} from './fullBleedCard.js';
import {normalizeCardTextLocale,getCardTextLocale} from './cardTextLocale.js';
import {REMAINING_COUNTER_BY_ID} from './overhaul/counterRemainderCatalog.js';
import {terrainOverhaulText as words} from './overhaul/terrainOverhaul.js';
import {robotElementGlyph} from './terrainRobotFronts.js';
import {counter40Fields} from './counter40Fronts.js';

const root='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/fb2bee6cbec6034261456d4681b5b4849c69886d/asset-sources/prisma64/';
const editions=new Set([
 "counter-d02-plasma-l",
 "counter-d02-refrigerant-l",
 "counter-d02-cryogenic-l",
 "counter-d02-ionic-l",
 "counter-d02-mineral-l",
 "counter-d02-aerial-l",
 "counter-d02-radiant-l",
 "counter-d02-void-l",
 "counter-d02-metallic-l",
 "counter-d02-gravity-l",
 "counter-d01-l",
 "counter-d05-l",
 "counter-d06-l",
 "counter-d07-l",
 "counter-d09-l",
 "counter-d10-l",
 "counter-d11-l",
 "counter-d13-l",
 "counter-d15-l",
 "counter-d17-l",
 "counter-d18-l",
 "counter-d21-l",
 "counter-d23-l",
 "counter-t01-l",
 "counter-t03-l",
 "energy-plasma-l",
 "energy-refrigerant-l",
 "energy-cryogenic-l",
 "energy-ionic-l",
 "energy-mineral-l",
 "energy-aerial-l",
 "energy-radiant-l",
 "energy-void-l",
 "energy-metallic-l",
 "energy-gravity-l",
 "ET-PLASMA-ATT-L",
 "ET-REFRIGERANT-ATT-L",
 "ET-CRYOGENIC-ATT-L",
 "ET-IONIC-ATT-L",
 "ET-MINERAL-ATT-L",
 "ET-AERIAL-ATT-L",
 "ET-RADIANT-ATT-L",
 "ET-VOID-ATT-L",
 "ET-METALLIC-ATT-L",
 "ET-GRAVITY-ATT-L"
]);
// Full Italian inscriptions, separate from the textless artwork.
const traps={
 "counter-t05-l": [
  "STOP FUSIONE",
  [
   "Impedisce al nemico di attivare",
   "una Fusione. Il suo Supporto",
   "resta al suo posto."
  ]
 ],
 "counter-t06-l": [
  "BLOCCA",
  [
   "Se c’è già un Terreno attivo,",
   "il nuovo Terreno nemico",
   "non può sostituirlo."
  ]
 ],
 "counter-t09-l": [
  "ENERGIA NEUTRA",
  [
   "Devia una nuova Energia nemica",
   "nel tuo slot. Diventa neutra",
   "e conserva tutte le sue cariche."
  ]
 ],
 "counter-t15-l": [
  "RIFLETTI",
  [
   "Rivolgi contro il nemico la sua",
   "Strategia che rimuove un componente",
   "temporaneo o un Robot Attack.",
   "Serve un bersaglio nemico",
   "equivalente e valido."
  ]
 ],
 "counter-t16-l": [
  "1 TURNO",
  [
   "Dopo che una Strategia nemica",
   "si è risolta, ne ricevi una copia",
   "in mano solo per il prossimo turno.",
   "Esclude le Fusioni."
  ]
 ],
 "counter-t19-l": [
  "SOMMA I TURNI",
  [
   "Aggiungi l’intera durata iniziale",
   "del nuovo Robot Attack nemico",
   "al tuo Robot Attack più potente",
   "in mano. Il nemico conserva",
   "tutti i suoi turni."
  ]
 ],
 "counter-t20-l": [
  "10% HP",
  [
   "Rianima il tuo Supporto appena distrutto",
   "con il 10% degli HP massimi, senza",
   "costo per la Madre. L’effetto passivo",
   "di distruzione non si ripete."
  ]
 ],
 "counter-t22-l": [
  "MUTA ELEMENTO",
  [
   "Il nuovo Terreno nemico assume",
   "l’elemento primario della tua Madre.",
   "Resta condiviso e conserva",
   "rarità e bonus."
  ]
 ],
 "counter-t23-l": [
  "2 ENERGIE",
  [
   "Al colpo potente nemico la tua Madre",
   "risponde con un tiro rapido se ha",
   "2 Energie e non è in raffreddamento.",
   "Entrambi i colpi si risolvono",
   "con i costi normali."
  ]
 ],
 "counter-t02-l": [
  "−100%",
  [
   "Assorbe questa quota del primo colpo",
   "che infligge danni alle tue macchine.",
   "Poi la Trappola va negli scarti."
  ]
 ],
 "counter-t14-l": [
  "SCARTA",
  [
   "Scarta il Robot Attack appena giocato",
   "dal nemico prima che possa sparare."
  ]
 ],
 "counter-t21-character-l": [
  "ANNULLA",
  [
   "Annulla l’attivazione della carta",
   "nemica di tipo Personaggio.",
   "Solo di rarità pari o inferiore."
  ]
 ],
 "counter-t21-defense-l": [
  "ANNULLA",
  [
   "Annulla l’attivazione della carta",
   "nemica di tipo Difesa scoperta.",
   "Solo di rarità pari o inferiore."
  ]
 ],
 "counter-t21-trap-l": [
  "ANNULLA",
  [
   "Annulla l’effetto della Trappola nemica",
   "quando scatta. Può essere posata.",
   "Solo di rarità pari o inferiore."
  ]
 ],
 "counter-t21-strategy-l": [
  "ANNULLA",
  [
   "Annulla l’attivazione della carta",
   "nemica di tipo Strategia.",
   "Solo di rarità pari o inferiore."
  ]
 ],
 "counter-t21-terrain-l": [
  "ANNULLA",
  [
   "Annulla l’attivazione della carta",
   "nemica di tipo Terreno.",
   "Solo di rarità pari o inferiore."
  ]
 ],
 "counter-t21-weapon-l": [
  "ANNULLA",
  [
   "Annulla l’attivazione della carta",
   "nemica di tipo Robot Attack.",
   "Solo di rarità pari o inferiore."
  ]
 ],
 "counter-t25-l": [
  "COPIA",
  [
   "Se possibile, copia un Robot Attack,",
   "Personaggio, Strategia o Difesa scoperta",
   "nemici di rarità pari o inferiore.",
   "L’originale resta. La copia vale solo",
   "in duello e non entra in collezione."
  ]
 ],
 "counter-t26-l": [
  "+40%",
  [
   "Se possibile, clona un Robot Attack",
   "nemico di rarità pari o inferiore.",
   "Solo la copia infligge danni aumentati.",
   "L’originale resta. La copia vale",
   "solo in questo duello."
  ]
 ]
};
const extraEpics={"t07":[["RICERCA MIRATA","Ferma una ricerca mirata nel mazzo nemico."],["TARGETED SEARCH","Stop an enemy targeted deck search."]],"t08":[["PROTEGGI LA MANO","Annulla una Strategia che osserva, scambia","o ruba dalla tua mano."],["PROTECT HAND","Negate a Strategy that examines, swaps or","steals from your hand."]],"t10":[["RECUPERA 1 CARTA","Quando il nemico recupera una carta dagli","scarti, recupera una carta dai tuoi."],["RECOVER 1 CARD","When the enemy retrieves one card from","discard, retrieve one from yours."]],"t11":[["1 SCARTO","Quando il nemico ti forza a scartare, anche","lui scarta una carta."],["1 DISCARD","When the enemy forces you to discard, the","enemy discards one too."]],"t12":[["MANCA IL BERSAGLIO","Una Robot Attack nemica che aggira i","Supporti per colpire la Madre manca il","bersaglio."],["MISS","A Robot Attack bypassing your Supports to","hit the Mother misses."]],"t13":[["FINE ANTICIPATA","Una Robot Attack persistente nemica termina","prima della riattivazione in un turno","successivo."],["END EARLY","A persistent enemy Robot Attack ends before","reactivation in a later turn."]],"t17":[["CONTRATTACCO","Il colpo passa. Con uno slot libero,","schiera e usa la Robot Attack idonea più","debole in mano."],["COUNTERATTACK","Let the hit land. If a slot is free, play","and fire your weakest eligible Robot Attack","in hand."]],"t18":[["RUBA IL BONUS","Ruba il bonus Strategia nemico per il","prossimo colpo della tua Robot Attack","attiva più debole. Il colpo base parte."],["STEAL BOOST","Transfer the enemy Strategy boost to your","weakest active Robot Attack’s next hit. The","enemy base hit still fires."]],"t24":[["3 GIOCATE → 4","Quando il nemico risolve 3 giocate, puoi","giocare 4 carte nel tuo prossimo turno."],["3 PLAYS → 4","When the opponent resolves 3 plays, you can","play 4 cards on your next turn."]]};
const extraQuartets={"t02":[[["−25%","Assorbe il 25% del primo singolo colpo in","arrivo, poi va negli scarti."],["−25%","Absorb 25% of the first incoming hit;","discard this Counter."]],{"00":"−50%","01":"Assorbe il 50% del primo singolo colpo in","10":"−50%","11":"Absorb 50% of the first incoming hit;"},{"00":"−75%","01":"Assorbe il 75% del primo singolo colpo in","10":"−75%","11":"Absorb 75% of the first incoming hit;"}],"t14":[[["1 TURNO","La nuova Robot Attack nemica non attacca","per 1 turni propri."],["1 TURN","The newly played enemy Robot Attack cannot","attack for 1 enemy turn(s)."]],{"00":"2 TURNI","02":"per 2 turni propri.","10":"2 TURNS","12":"attack for 2 enemy turn(s)."},{"00":"3 TURNI","02":"per 3 turni propri.","10":"3 TURNS","12":"attack for 3 enemy turn(s)."}],"t21-character":[[["ANNULLA","Annulla l’attivazione di una carta","Personaggio nemica di rarità pari o","inferiore."],["CANCEL","Cancel an enemy Character activation of","equal or lower rarity."]]],"t21-defense":[[["ANNULLA","Annulla l’attivazione di una carta Difesa","nemica di rarità pari o inferiore."],["CANCEL","Cancel an enemy Open Counter activation of","equal or lower rarity."]]],"t21-strategy":[[["ANNULLA","Annulla l’attivazione di una carta","Strategia nemica di rarità pari o","inferiore."],["CANCEL","Cancel an enemy Strategy activation of","equal or lower rarity."]]],"t21-terrain":[[["ANNULLA","Annulla l’attivazione di una carta Terreno","nemica di rarità pari o inferiore."],["CANCEL","Cancel an enemy Terrain activation of equal","or lower rarity."]]],"t21-trap":[[["ANNULLA","Annulla l’attivazione di una carta Trappola","nemica di rarità pari o inferiore."],["CANCEL","Cancel an enemy Covered Counter activation","of equal or lower rarity."]]],"t21-weapon":[[["ANNULLA","Annulla l’attivazione di una carta Robot","Attack nemica di rarità pari o inferiore."],["CANCEL","Cancel an enemy Robot Attack activation of","equal or lower rarity."]]],"t25":[[["COPIA","Copia una Robot Attack, Personaggio,","Strategia o Counter scoperta nemica di","rarità pari o inferiore. L’originale resta."],["COPY","Copy an eligible enemy Robot Attack,","Character, Strategy or open Counter up to","this card’s rarity. Original remains."]]],"t26":[[["+10%","Copia una Robot Attack nemica di rarità","pari o inferiore con danno +10%."],["+10%","Copy an enemy Robot Attack up to this","card’s rarity with +10% damage."]],{"00":"+20%","02":"pari o inferiore con danno +20%.","10":"+20%","12":"card’s rarity with +20% damage."},{"00":"+30%","02":"pari o inferiore con danno +30%.","10":"+30%","12":"card’s rarity with +30% damage."}]};
const extraTrap=id=>id.startsWith('counter-')&&((id.endsWith('-e')&&Object.hasOwn(extraEpics,id.slice(8,-2)))||(/[cre]$/.test(id)&&Object.hasOwn(extraQuartets,id.slice(8,-2))));
const extraTerrain=id=>/^ET-(PLASMA|REFRIGERANT|CRYOGENIC|IONIC|MINERAL|AERIAL|RADIANT|VOID|METALLIC|GRAVITY)-ATT-[CRE]$/.test(id);
const finish=['#edizione-c','#edizione-r','#edizione-e'];
const trapRecovery='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/806c599470cc615742d95f9bf2ae699ddf268ecd/public/assets/counter-cards/traps18/';
function extraTrapFields(id,locale){
 const tier='cre'.indexOf(id.at(-1)),key=id.slice(8,-2),it=locale==='it',i=it?0:1,c=REMAINING_COUNTER_BY_ID[id];
 const f=counter40Fields('counter-t03-l',locale);
 const group=extraQuartets[key],change=group?.[tier],slots=(extraEpics[key]??group[0])[i];
 const [primary,...lines]=change?.[i]??slots.map((w,j)=>change?.[''+i+j]??w);
 const unit=it?'COPERTA':'HIDDEN',context=it?'TRAPPOLA COPERTA':'FACE-DOWN TRAP';
 const description=key==='t24'?(it?'Quando il nemico risolve 3 giocate, puoi giocare 4 carte nel tuo prossimo turno.':'When the opponent resolves 3 plays, you can play 4 cards on your next turn.'):(it?c.descriptionIt:c.description);
 return {...f,locale,name:it?c.nome:c.name,tier,rarity:(it?['COMUNE','RARA','EPICA']:['COMMON','RARE','EPIC'])[tier],unit,context,primary,miniPrimary:primary,description,lines};
}
export const isLegendaryTrap=id=>Object.hasOwn(traps,id);
export const hasLegendaryFront=id=>hasReplacementFace(id)||hasRestyled111(id)||editions.has(id)||isLegendaryTrap(id)||hasFusion40(id)||extraTerrain(id)||extraTrap(id);
export function fullBleedArt(id,language){
 if(hasReplacementFace(id))return replacementArt(id);
 if(hasRestyled111(id))return restyled111Art(id);
 if(extraTerrain(id)){const key=id.slice(0,-1)+'L';return root+key+(key==='ET-IONIC-ATT-L'?'.png':'.webp')+finish['CRE'.indexOf(id.at(-1))];}
 if(extraTrap(id)){const tier='cre'.indexOf(id.at(-1)),approved=Object.hasOwn(extraEpics,id.slice(8,-2));return approved?trapRecovery+id+(id==='counter-t24-e'?(normalizeCardTextLocale(language??getCardTextLocale())==='en'?'-en':'-it'):'')+'.webp':root+id.slice(0,-1)+'l.webp'+finish[tier];}
 if(hasFusion40(id))return fusion40Art(id);
 if(!hasLegendaryFront(id))return previousArt(id,language);
 return root+id+(id==='ET-IONIC-ATT-L'?'.png':'.webp');
}
function wrap(description){
 const lines=[];
 for(const word of description.split(' ')){
  if(!lines.length||lines.at(-1).length+word.length>=39)lines.push(word);
  else lines[lines.length-1]+=' '+word;
 }
 return lines;
}
function trap(id,locale){
 const c=REMAINING_COUNTER_BY_ID[id],it=locale==='it';
 const [heading,italian]=traps[id];
 const {category,accent,labelColor,glyph,tier,rarity,unit,context,fixed}=counter40Fields('counter-t03-l',locale);
 const name=it?c.nome:c.name,description=it?c.descriptionIt:c.description;
 const primary=it?heading:description.split(' ')[0].toUpperCase();
 return {locale,name,category,accent,labelColor,glyph,tier,rarity,unit,context,fixed,
  primary,miniPrimary:primary,lines:it?italian:wrap(description.slice(primary.length+1)),description};
}
function terrain(id,locale){
 const it=locale==='it',a=words(id,locale),element=a.element.toUpperCase(),elementId=id.split('-')[1].toLowerCase()
 const primary='+'+a.attackPercent+'%',unit='ATK '+element,context=(it?'ATTACCHI ':'ATTACK · ')+element
 const lines=it?['Per entrambi i giocatori, aumenta','solo il danno di questo elemento.','Dura finché il Terreno non viene','sostituito o annullato.']:['For both players, boosts only','damage of this element. Lasts','until this Terrain is replaced','or countered.']
 return {locale,name:a.name,category:a.category.toUpperCase(),accent:'#96f0b0',labelColor:'#96f0b0',glyph:'M2 50L22 12L33 29L41 18L62 50ZM15 43H49L41 30L33 41L22 24ZM3 54H61V60H3Z',tier:'CREL'.indexOf(id.at(-1)),rarity:a.rarity.toUpperCase(),primary,miniPrimary:primary,unit,context,lines,description:[context,primary,...lines].join(' '),fixed:true,element,elementGlyph:robotElementGlyph(elementId)||'fire',elementColor:['#ffae6d','#4fe8ff','#89e7ff','#91d5ff','#ffc280','#b1f6e0','#ffe095','#c896ff','#dae8fa','#fca0dc'][['plasma','refrigerant','cryogenic','ionic','mineral','aerial','radiant','void','metallic','gravity'].indexOf(elementId)]}
}

function baseFullBleedFields(id,language){
 if(hasReplacementFace(id))return replacementFields(id,language);
 if(hasRestyled111(id))return restyled111Fields(id,language);
 if(hasFusion40(id))return fusion40Fields(id,normalizeCardTextLocale(language));
 if(!hasLegendaryFront(id))return previousFields(id,language);
 const locale=normalizeCardTextLocale(language);
 if(extraTrap(id))return extraTrapFields(id,locale);
 if(isLegendaryTrap(id))return trap(id,locale);
 return id.startsWith('ET-')?terrain(id,locale):previousFields(id,language);
}

export function fullBleedFields(id,language){return reviewedRobotCostText(id,namedElementalFields(id,namedFulmineFields(id,baseFullBleedFields(id,language))),normalizeCardTextLocale(language??getCardTextLocale()));}
