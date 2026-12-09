// Numeri di lavoro: l'autore sceglierà nomi, illustrazioni e bilanciamento finali.
// I numeri respinti non generano carte; la proposta 41 non è stata approvata.
import {STRATEGY_TURN_INHERITANCE_CARD,STRATEGY_TURN_INHERITANCE_NUMBER} from '../overhaul/strategyInheritanceCard.js';
import en from './strategyTexts.en.json' with {type:'json'};
const rarities=['Comune','Rara','Epica','Leggendaria'];
const copyLimit={Comune:5,Rara:4,Epica:3,Leggendaria:2};
const firstTenRarities={2:'Rara',3:'Rara',5:'Rara',6:'Leggendaria',7:'Epica',8:'Rara',9:'Epica',10:'Epica',
 11:'Rara',12:'Leggendaria',21:'Rara',22:'Epica',23:'Rara',24:'Epica',25:'Leggendaria',26:'Epica',27:'Rara',28:'Rara',29:'Rara',30:'Comune',
 31:'Epica',32:'Leggendaria',33:'Epica'};
const format=(value,fields)=>value.replace(/\{(\w+)\}/g,(_,key)=>String(fields[key]??''));
const zones={34:'weapons',35:'defenses',36:'traps',37:'character'};
const definitions=Object.entries(en.descriptions).map(([number,description])=>({number:Number(number),description,rarity:firstTenRarities[number]||'Comune'}));
for(const [number,zone] of Object.entries(zones))for(let tier=0;tier<4;tier++){
 const rarity=rarities[tier];
 definitions.push({number:Number(number),rarity,zone,
  description:tier===3?en.permanent[number]:
   format(en.suspension[number],{turns:tier+1,turnWord:tier?'turns':'turn'})});
}
for(let tier=0;tier<4;tier++){
 const rarity=rarities[tier];
 definitions.push({number:38,rarity,
  description:tier===3?en.energyAll:format(en.energy,{count:tier+1,cardWord:tier?'cards':'card'})});
}
export const APPROVED_STRATEGY_CARDS=Object.freeze([...definitions.map(({number,description,rarity,zone})=>{
 const id=`strategy-${String(number).padStart(2,'0')}${[34,35,36,37,38].includes(number)?'-'+rarity[0].toLowerCase():''}`;
 return Object.freeze({id,name:en.names?.[number]||`Strategy ${String(number).padStart(2,'0')}`,
  nome:en.names?.[number]||`Strategy ${String(number).padStart(2,'0')}`,
  category:'Strategia',categoria:'Strategia',kind:'attack',rarita:rarity,
  playable:true,nativeFace:true,maxCopiesPerDeck:copyLimit[rarity],
  effectProposed:description,effectSpec:Object.freeze({type:'approvedStrategy',number,
   ...(zone?{zone}:{}),...([34,35,36,37,38].includes(number)?{tier:rarities.indexOf(rarity)+1}:{})})});
}),STRATEGY_TURN_INHERITANCE_CARD]);
export const APPROVED_STRATEGY_BY_ID=Object.freeze(Object.fromEntries(APPROVED_STRATEGY_CARDS.map(c=>[c.id,c])));
export const APPROVED_STRATEGY_FAMILIES=Object.freeze([...new Set([...definitions.map(d=>d.number),STRATEGY_TURN_INHERITANCE_NUMBER])]);
if(APPROVED_STRATEGY_FAMILIES.length!==34||APPROVED_STRATEGY_CARDS.length!==49||
 new Set(APPROVED_STRATEGY_CARDS.map(c=>c.id)).size!==49)throw Error('Registro Strategie approvate incoerente');
