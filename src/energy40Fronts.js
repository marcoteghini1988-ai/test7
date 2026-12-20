import {ENERGY_CARD_BY_ID} from './fleetNext/energyCards.js';
import {robotElementGlyph} from './terrainRobotFronts.js';

const elements=[["plasma","FUOCO","FIRE","#ffae6d"],["refrigerant","ACQUA","WATER","#4fe8ff"],["cryogenic","GHIACCIO","ICE","#89e7ff"],["ionic","FULMINE","LIGHTNING","#91d5ff"],["mineral","TERRA","EARTH","#ffc280"],["aerial","VENTO","WIND","#b1f6e0"],["radiant","LUCE","LIGHT","#ffe095"],["void","OMBRA","SHADOW","#c896ff"],["metallic","METALLO","METAL","#dae8fa"],["gravity","GRAVITÀ","GRAVITY","#fca0dc"]];
const ids=new Set(elements.flatMap(([element])=>['','-r','-e','-l'].map(suffix=>'energy-'+element+suffix)));
export const hasEnergy40Front=id=>ids.has(id);
export function energy40Art(id){
 if(!ids.has(id))return null;
 const root=import.meta.env?.VITE_ASSET_ROOT?'https://raw.githubusercontent.com/marcoteghini1988-ai/test7/8e8153fa93f2c3b15758014b82cafeac16c1ce95/public/assets/':(import.meta.env?.BASE_URL||'/')+'assets/';
 return root+'energy40/'+id+'.webp';
}
export function energy40Fields(id,locale){
 if(!ids.has(id))return null;
 const c=ENERGY_CARD_BY_ID[id],n=c.charges,tier=n-1,it=locale==='it';
 const [,italian,english,elementColor]=elements.find(([key])=>key===c.elementId);
 const element=it?italian:english,context=it?'PILA UNICA SENZA LIMITE':'ONE UNLIMITED PILE';
 const a={name:it?c.nome:english[0]+english.slice(1).toLowerCase()+' Energy',category:it?'ENERGIA':'ENERGY',
  primary:n+(it?(n===1?' CARICA':' CARICHE'):(n===1?' CHARGE':' CHARGES'))};
 const lines=it?['Aggiungi alla pila. Scarta la carta','quando esaurisci le cariche.','Il Generatore usa la carta intera,','incluse le cariche rimaste.']:['Add to the pile. Discard the card','when its last charge is spent.','The Generator uses the entire card,','including all remaining charges.']
 return {locale,name:a.name,category:a.category,accent:'#ffdf88',labelColor:'#ffdf88',glyph:'M17 5H47V12H54V59H10V12H17ZM17 18V53H47V18ZM32 20L22 38H31L28 51L43 32H34L38 20Z',tier,rarity:it?c.rarita.toUpperCase():['COMMON','RARE','EPIC','LEGENDARY'][tier],primary:a.primary,miniPrimary:a.primary,unit:element.toUpperCase(),context,lines,description:[context,a.primary,...lines].join(' '),fixed:true,element:element.toUpperCase(),elementGlyph:robotElementGlyph(c.elementId)||'fire',elementColor}
}
