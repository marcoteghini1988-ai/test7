// Visual definitions, never the authoritative combat values. Card statistics
// are read verbatim from the official elemental Terrain catalogue.
import {ELEMENTAL_TERRAIN_BY_ID,ELEMENTAL_TERRAIN_CARDS} from '../fleetNext/elementalTerrainCards.js';
const rows=[
 ['plasma','Fire','Fuoco','fuoco',0x351315,0x9c3821,0xff6b10,0xffd087,'forge',['Star Forge','Magmatic Bastion','Plasma Crown']],
 ['refrigerant','Water','Acqua','acqua',0x061d36,0x075f88,0x14bde1,0xafffff,'rapids',['Raging Currents','Protective Seafloor','Thalassofluence Tide']],
 ['cryogenic','Ice','Ghiaccio','ghiaccio',0x173950,0x5da1bd,0xacffff,0xe6fcff,'glacier',['Cryogenic Storm','Rime Wall','Permafrost Realm']],
 ['ionic','Lightning','Fulmine','fulmine',0x292344,0x3c487d,0x9cc7ff,0xfcfe92,'ionic',['Ionic Arc Storm','Faraday Cage','Thunderbolt Core']],
 ['mineral','Earth','Terra','terra',0x241f1b,0x775b36,0xcf9a4f,0xecd19b,'geology',['Seismic Fault','Basalt Fortress','Heart of the Planet']],
 ['aerial','Wind','Vento','vento',0x153c46,0x407b85,0xb4eedb,0xf1fff9,'wind',['Stellar Cyclone','Wind Barrier','Turbulent Horizon']],
 ['radiant','Light','Luce','luce',0x564324,0xb1a56b,0xffdb78,0xffffff,'solar',['Solar-Radiant Plain','Radiant Dome','Dawnlight Field']],
 ['void','Shadow','Ombra','ombra',0x140e2e,0x351b52,0x9762ee,0xe3c1ff,'void',['Vortex of Darkness','Veil of the Void','Penumbra Field']],
 ['metallic','Metal','Metallo','metallo',0x212f3b,0x73808b,0x9de1ee,0xdef5ff,'metal',['Titanium Rain','Ferrous Fortress','Mechanical Citadel']],
 ['gravity','Gravity','Gravità','gravita',0x251d48,0x4e4c82,0xbd8aff,0xf3d7ff,'orbit',['Gravity Well','Orbital Shield','Controlled Singularity']]
];
export const TERRAIN_OVERHAUL_ELEMENTS=Object.freeze(Object.fromEntries(rows.map(([id,en,it,badge,base,mid,glow,bright,theme,names])=>[
 id,Object.freeze({id,en,it,badge,base,mid,glow,bright,theme,names:Object.freeze(names)})
])));
const modes=['ATT','DEF','EQ'];
const styles=[
 {id:'ATT',name:'Offensive',it:'Offensivo',layout:'diagonal',effect:'attack'},
 {id:'DEF',name:'Defensive',it:'Difensivo',layout:'shelter',effect:'defense'},
 {id:'EQ',name:'Balanced',it:'Equilibrato',layout:'symmetry',effect:'both'}
];
const seedOf=s=>[...s].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261);
export const TERRAIN_OVERHAUL_PROFILES=Object.freeze(rows.flatMap(([elementId])=>modes.map((mode,i)=>{
 const key='ET-'+elementId.toUpperCase()+'-'+mode;
 const card=ELEMENTAL_TERRAIN_BY_ID[key+'-C'],element=TERRAIN_OVERHAUL_ELEMENTS[elementId];
 if(!card)throw Error('Missing official terrain '+key);
 return Object.freeze({key,elementId,element,mode,index:i,style:Object.freeze(styles[i]),name:card.name,nameEn:element.names[i],seed:seedOf(key)});
})));
const byKey=Object.freeze(Object.fromEntries(TERRAIN_OVERHAUL_PROFILES.map(p=>[p.key,p])));
function terrainIdOf(value){
 const id=typeof value==='string'?value:value?.cardId||value?.id;
 return typeof id==='string'?id:'';
}
export function terrainOverhaulProfile(value){
 const id=terrainIdOf(value);
 const key=id.replace(/-[CREL]$/,'');
 return Object.hasOwn(byKey,key)?byKey[key]:null;
}
const ranks=new Map([['C',0],['R',1],['E',2],['L',3]]);
export const terrainOverhaulTier=value=>ranks.get(terrainIdOf(value).split('-').at(-1))??0;
export function terrainOverhaulText(id,locale='en'){
 const c=ELEMENTAL_TERRAIN_BY_ID[id],p=terrainOverhaulProfile(id);if(!c||!p)return null;
 const it=locale==='it',attack=c.attackPercent,defense=c.defensePercent;
 const name=it?c.name:p.nameEn,type=it?p.style.it:p.style.name,rarity=it?c.rarita:({Comune:'Common',Rara:'Rare',Epica:'Epic',Leggendaria:'Legendary'})[c.rarita];
 const effect=it
  ?p.mode==='ATT'?'+ '+attack+'% attacchi '+p.element.it:p.mode==='DEF'?'+ '+defense+'% difese '+p.element.it:'+ '+attack+'% attacchi e '+defense+'% difese '+p.element.it
  :p.mode==='ATT'?'+'+attack+'% '+p.element.en+' attack':p.mode==='DEF'?'+'+defense+'% '+p.element.en+' defense':'+'+attack+'% '+p.element.en+' attack and defense';
 const description=it?effect+'. Vale per entrambi i giocatori fino alla sostituzione o annullamento del Terreno.'
  :effect+'. Applies to both players until this Terrain is replaced or countered.';
 return {id,name,description,effect,type,category:it?'Terreno':'Terrain',rarity,element:it?p.element.it:p.element.en,attackPercent:attack,defensePercent:defense,permanent:true};
}
export function terrainOverhaulFacePath(id,locale='en',preview=false){
 if(!ELEMENTAL_TERRAIN_BY_ID[id])return null;
 return '/assets/terrain-overhaul/'+(preview?'preview/':'fronts/')+(locale==='it'?'it':'en')+'/'+id+'.webp';
}
export function terrainOverhaulBasePath(id){
 return ELEMENTAL_TERRAIN_BY_ID[id]?'/assets/terrain-overhaul/base/'+id+'.webp':null;
}
export function terrainOverhaulArtworkPath(id){
 const p=terrainOverhaulProfile(id);return p?'/assets/terrain-overhaul/art/'+p.key+'.webp':null;
}
export const TERRAIN_OVERHAUL_CARD_IDS=Object.freeze(ELEMENTAL_TERRAIN_CARDS.map(c=>c.id));
