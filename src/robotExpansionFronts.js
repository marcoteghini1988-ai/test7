// Uses the signed-off V2 whole-card artwork; only text is rendered natively.
import rows from './fleetNext/robotExpansionData.json' with {type:'json'};
import {robotElementGlyph} from './terrainRobotFronts.js';
import {normalizeCardTextLocale,getCardTextLocale} from './cardTextLocale.js';
const byId=Object.freeze(Object.fromEntries(rows.map(r=>[r.id,r])));
const rarity=['Comune','Rara','Epica','Leggendaria'],rarityEN=['Common','Rare','Epic','Legendary'];
const colors={Fulmine:'#91d5ff',Fuoco:'#ffb26a',Acqua:'#4fe8ff',Ghiaccio:'#89e7ff',Vento:'#b1f6e0',Terra:'#ffc280',Metallo:'#dae8fa',Luce:'#ffe095',Ombra:'#c896ff','Gravità':'#fca0dc'};
export const hasExpansionFront=id=>Object.hasOwn(byId,id);
// Production artwork is immutable, separate from the Pages size budget.
export const expansionFrontPath=id=>hasExpansionFront(id)?(globalThis.__robotExpansionArtworkUrls?.get(id)||(import.meta.env?.VITE_ASSET_ROOT?'https://raw.githubusercontent.com/marcoteghini1988-ai/test7/d59e68eaed0baa8c154d8a05db0b4ac3192556c3/artwork-554/'+id+'.webp':null)||((import.meta.env?.BASE_URL||'/').replace(/\/?$/,'/')+'assets/fleet-weapon-fronts/robot-attack/expansion-v1/'+id+'.webp')):null;
export function expansionFrontFields(id,language=getCardTextLocale()){
 const r=byId[id];if(!r)return null;
 const locale=normalizeCardTextLocale(language),it=locale==='it'||!r.english,words=it?r.italian:r.english,tier=rarity.indexOf(r.rarity);
 const context=(it?r.attackName:r.attackNameEn).toUpperCase();
 return {name:it?r.name:r.nameEn,locale:it?'it':'en',category:'ROBOT ATTACK',context,primary:words.primary,miniPrimary:words.primary,lines:words.lines,cost:words.cost,duration:words.duration,rarity:(it?r.rarity:rarityEN[tier]).toUpperCase(),tier,accent:'#FF594C',labelColor:'#FF594C',glyph:'robot',elementGlyph:robotElementGlyph(r.elementId)||'fire',elementColor:colors[r.element],fixed:true,description:it?words.attackText:words.description};
}
