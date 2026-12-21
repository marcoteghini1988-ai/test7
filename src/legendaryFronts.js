import {hasFusion40,fusion40Art,fusion40Fields} from './fusion40Fronts.js';
import {fullBleedArt as previousArt,fullBleedFields as previousFields} from './fullBleedCard.js';
import {normalizeCardTextLocale} from './cardTextLocale.js';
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
export const isLegendaryTrap=id=>Object.hasOwn(traps,id);
export const hasLegendaryFront=id=>editions.has(id)||isLegendaryTrap(id)||hasFusion40(id);
export function fullBleedArt(id){
 if(hasFusion40(id))return fusion40Art(id);
 if(!hasLegendaryFront(id))return previousArt(id);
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
 return {locale,name:a.name,category:a.category.toUpperCase(),accent:'#96f0b0',labelColor:'#96f0b0',glyph:'M2 50L22 12L33 29L41 18L62 50ZM15 43H49L41 30L33 41L22 24ZM3 54H61V60H3Z',tier:3,rarity:a.rarity.toUpperCase(),primary,miniPrimary:primary,unit,context,lines,description:[context,primary,...lines].join(' '),fixed:true,element,elementGlyph:robotElementGlyph(elementId)||'fire',elementColor:['#ffae6d','#4fe8ff','#89e7ff','#91d5ff','#ffc280','#b1f6e0','#ffe095','#c896ff','#dae8fa','#fca0dc'][['plasma','refrigerant','cryogenic','ionic','mineral','aerial','radiant','void','metallic','gravity'].indexOf(elementId)]}
}

export function fullBleedFields(id,language){
 if(hasFusion40(id))return fusion40Fields(id,normalizeCardTextLocale(language));
 if(!hasLegendaryFront(id))return previousFields(id,language);
 const locale=normalizeCardTextLocale(language);
 if(isLegendaryTrap(id))return trap(id,locale);
 return id.startsWith('ET-')?terrain(id,locale):previousFields(id,language);
}
