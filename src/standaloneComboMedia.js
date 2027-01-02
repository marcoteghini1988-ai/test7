import {newComboAsset} from './newComboAssetRoot.js';
import {isNewMixedCombo} from './mixedComboDirection.js';
import {STANDALONE_COMBO_BY_ID} from './fleetNext/standaloneComboData.js';
const local=(import.meta.env?.BASE_URL||'/').replace(/\/?$/,'/')+'assets/robot-standalone-combo/';
// Production can bind an immutable repository asset root separately from the Pages payload.
const root=(import.meta.env?.VITE_COMBO_ASSET_ROOT||local).replace(/\/?$/,'/');
export const standaloneAsset=file=>root+file;
const rowAsset=(row,path)=>isNewMixedCombo(row)?newComboAsset(path):standaloneAsset(path);
export const standaloneComboFrontPath=id=>STANDALONE_COMBO_BY_ID[id]?rowAsset(STANDALONE_COMBO_BY_ID[id],'faces/'+id+'.webp'):null;
export const standaloneComboHas=id=>Object.hasOwn(STANDALONE_COMBO_BY_ID,id);
export const standaloneGlow=Object.freeze({ionic:'#50adff',plasma:'#ff6114',refrigerant:'#2ae7f7',cryogenic:'#91caff',aerial:'#b1f6e0',mineral:'#ffb146',metallic:'#bedDff',radiant:'#ffe095',void:'#c896ff',gravity:'#bd51ff'});
const imageCache=new Map();
function load(url){if(typeof Image==='undefined')return null;if(!imageCache.has(url)){const im=new Image();im.decoding='async';im.src=url;const promise=im.decode().then(()=>im).catch(()=>null);imageCache.set(url,{im,promise});}return imageCache.get(url);}
export const standaloneFigureUrl=(row,contributor,who)=>rowAsset(row,`figures/${row.group}/${String(row.index).padStart(2,'0')}-${String(contributor).padStart(2,'0')}-${who==='A'?'rear':'front'}.webp`);
export const standaloneRasterUrl=(visual,phase)=>(visual==='metallo-guard'?newComboAsset:standaloneAsset)(`vfx/${visual}-${phase}.webp`);
export const standaloneCueUrl=(row,contributor,phase)=>rowAsset(row,`audio/${row.id}-${contributor}-${phase}.mp3`);
export const preloadStandaloneRasters=urls=>Promise.all(urls.map(load).filter(Boolean).map(x=>x.promise));
export const standaloneImage=url=>{const x=load(url);return x?.im.complete&&x.im.naturalWidth?x.im:null;};
export async function preloadStandaloneCombo(id,who){const r=STANDALONE_COMBO_BY_ID[id];if(!r)return true;const urls=r.beats.flatMap(b=>[standaloneFigureUrl(r,b.contributor,who),standaloneRasterUrl(b.visual,'flight'),standaloneRasterUrl(b.visual,'contact')]);if(id==='standalone-combo-miste-07')urls.push(standaloneRasterUrl('metallo-guard','contact'));const entries=urls.map(load).filter(Boolean);if(!entries.length)return false;return (await Promise.all(entries.map(e=>e.promise))).every(Boolean);}
export function standaloneComboPose(row,c,who){const n=row.beats.length,lanes=n===2?[150,300]:n===3?[121,225,329]:[87,179,271,363];return {x:lanes[c-1],y:who==='A'?406+(c%2?-6:6):278+(c%2?-6:6),width:n===4?95:108,view:who==='A'?'rear':'front'};}
export function standaloneComboOrigin(s){const row=STANDALONE_COMBO_BY_ID[s.cardId];if(!row||!s.contributor)return null;const p=standaloneComboPose(row,s.contributor,s.who);return {...p,y:p.y+(s.who==='A'?-34:34),edge:'standalone-combo-'+s.who,view:p.view};}
export const standaloneComboProfile=(id,shot=null)=>{const r=STANDALONE_COMBO_BY_ID[id];if(!r)return null;const elementId=shot?.elementId||r.elementId,color=standaloneGlow[elementId]||'#fff';return {approved:true,kind:'standalone-combo',cardId:id,familyId:id,elementId,rarity:r.rarity,tier:['Comune','Rara','Epica','Leggendaria'].indexOf(r.rarity),core:color,glow:color,secondary:color,flightMs:Math.max(100,(shot?.contactMs??720)-(shot?.launchMs??350)),impactMs:390,chargeMs:0,standaloneCombo:true};};
import {robotElementGlyph} from './terrainRobotFronts.js';
import {normalizeCardTextLocale,getCardTextLocale} from './cardTextLocale.js';
import {FLEET_ELEMENTS} from './fleetNext/elementalAffinities.js';
const enElement={ionic:'Lightning',plasma:'Fire',refrigerant:'Water',cryogenic:'Ice',aerial:'Wind',mineral:'Earth',metallic:'Metal',radiant:'Light',void:'Shadow',gravity:'Gravity'};
function textLines(text,max=51){const lines=[];let line='';for(const word of text.split(' ')){if(line&&line.length+word.length+1>max){lines.push(line);line='';}line+=(line?' ':'')+word;}if(line)lines.push(line);return lines;}
export function standaloneComboFields(id,language=getCardTextLocale()){
 const r=STANDALONE_COMBO_BY_ID[id];if(!r)return null;const locale=normalizeCardTextLocale(language),it=locale==='it',name=it?r.name:r.nameEn,attack=it?r.attackName:r.attackNameEn,tier=['Comune','Rara','Epica','Leggendaria'].indexOf(r.rarity),body=it?r.it:r.en;
 const elements=[...new Set(r.beats.map(b=>b.elementId))],labels=elements.map(e=>it?FLEET_ELEMENTS[e].name:enElement[e]);const cost=r.cost+(it?' Energia':' Energy')+(r.cost?' '+(it?FLEET_ELEMENTS[r.elementId].name:enElement[r.elementId]):'');
 const lines=textLines(body);if(elements.length>1)lines.push(labels.join(' → '));
 return {name,locale,category:'ROBOT ATTACK COMBO',context:attack.toUpperCase(),primary:'ATK '+r.primary,miniPrimary:r.primary,lines,cost,duration:it?'1 turno':'1 turn',rarity:(it?r.rarity:['Common','Rare','Epic','Legendary'][tier]).toUpperCase(),tier,accent:'#FF594C',labelColor:'#FF594C',fixed:true,combo:true,patch:it?(id==='standalone-combo-ghiaccio-03'||id==='standalone-combo-miste-02'?standaloneAsset('patches/'+id+'-it.webp'):null):rowAsset(r,'patches/'+id+'-en.webp'),description:[r.primary,body,cost,it?'1 turno':'1 turn'].join(' · ')};
}
