import {ELEMENTS} from './overhaul/counterRemainderCatalog.js';
import {robotElementGlyph} from './terrainRobotFronts.js';
import {CARD_CATEGORY_COLORS} from './fleetNext/cardCategory.js';

const colors={plasma:'#ff9445',refrigerant:'#4fe8ff',cryogenic:'#89e7ff',ionic:'#91d5ff',mineral:'#ffc280',aerial:'#b1f6e0',radiant:'#ffe095',void:'#c896ff',metallic:'#dae8fa',gravity:'#fca0dc'};
const editions=new Map(Object.keys(colors).flatMap(el=>[...'crel'].map((grade,tier)=>['counter-d02-'+el+'-'+grade,{el,tier}])));
export const hasD02Front=id=>editions.has(id);
export function d02Fields(id,locale){
 const {el,tier}=editions.get(id),it=locale==='it',turns=tier===3?2:1,p=25*(tier+1);
 const name=it?'Protezione '+ELEMENTS[el][1]:ELEMENTS[el][0]+' Aegis';
 const rarity=(it?['COMUNE','RARA','EPICA','LEGGENDARIA']:['COMMON','RARE','EPIC','LEGENDARY'])[tier];
const glyph='M32 2L58 12V28Q58 48 32 62Q6 48 6 28V12ZM32 10L13 17V28Q13 43 32 54Q51 43 51 28V17ZM32 15L46 21V29Q46 41 32 48Z'
 const element=ELEMENTS[el][it?1:0],unit=it?(turns===2?'2 TURNI':'1 TURNO'):(turns===2?'2 TURNS':'1 TURN')
 const primary='−'+p+'% '+element.toUpperCase()
 const lines=it?['Riduce solo i danni in arrivo di tipo '+element,turns===2?'per 2 turni avversari.':'per 1 turno avversario.','Se più Protezioni coprono lo stesso colpo,','vale solo la più forte.','']:['Reduces only incoming '+element+' damage',turns===2?'for 2 enemy turns.':'for 1 enemy turn.','If several Aegis cards cover the same hit,','only the strongest applies.','']
 const accent=CARD_CATEGORY_COLORS.counter.toUpperCase()
 return {locale,name,category:'COUNTER',accent,labelColor:accent,glyph,element,elementGlyph:robotElementGlyph(el)||'fire',elementColor:colors[el],tier,rarity,primary,miniPrimary:'−'+p+'%',unit,lines,description:[primary,...lines.filter(Boolean)].join(' '),fixed:true};
}
