import data from './launchCharacters.json' with {type:'json'};
import {getCardTextLocale} from '../cardTextLocale.js';

export const characterList=Object.freeze(data.map(row=>{
 const boss=row.sector!=null,turns=parseInt(row.en.duration,10)||0;
 return Object.freeze({...row,turns,nome:row.it.name,name:row.en.name,
  rarita:row.rank,categoria:'Personaggio',sottotipo:'Personaggio',famiglia:'personaggio',
  kind:'character',evolution:false,element:null,playable:true,
  pool:boss?'boss':'general',...(boss?{planetId:Number(row.id.split('-').at(-1)),maxCopies:1,acquisition:'boss_victory'}:{}),
  effetto:row.it.duration+' · '+row.it.body,effectSpec:Object.freeze({type:'launchCharacter',number:row.n})});
}));
const byId=items=>Object.freeze(Object.assign(Object.create(null),Object.fromEntries(items.map(c=>[c.id,c]))));
export const characters=byId(characterList);
export const crew=byId(characterList.filter(c=>c.pool==='general'));
export const bosses=byId(characterList.filter(c=>c.pool==='boss'));
export const characterByNumber=Object.fromEntries(characterList.map(c=>[c.n,c]));
const root=(import.meta.env?.VITE_ASSET_ROOT||'/assets').replace(/\/+$/,'');
export function characterArt(id,hd=false,lang=getCardTextLocale()){
 const c=characters[id];
 return c?root+'/launch-characters/'+String(c.n).padStart(2,'0')+(hd?'':'-'+lang)+'.webp':null;
}
export const priorityKey='fleet_character_11_priority_v1';
export function readPriority(){
 try {const a=JSON.parse(globalThis.localStorage?.getItem(priorityKey)||'[]');return Array.isArray(a)?a.filter(x=>typeof x==='string').slice(0,40):[];}catch{return [];}
}
export const balance=Object.freeze({medic:.03,restart:15,salvage:20,maintenance:5,
 coordination:.25,heal:.05,sacrifice:.1,firstHit:.3,recycle:3,motherBonus:.2});
export function activeNumber(side){
 const c=side?.commander;
 if(!c||side.counterCharacterSuppressed||c.suspendedUntil!=null||side.chaos?.slot==='character'||side.chaos?.component==='bridge')return 0;
 if(!c.fixed&&(side.componentTimers?.bridge?.expired||side.ships?.[0]?.parts?.some(p=>p.id==='bridge'&&(p.destroyed||p.dismantled||p.hp<=0))))return 0;
 return characters[c.id]?.n||0;
}
export const energyDivisor=side=>[8,14].includes(activeNumber(side))?2:1;
export const supportFactor=side=>activeNumber(side)===10&&!side.commander.broken&&
 side.escorts.filter(e=>!e.destroyed&&e.hp>0).length>=2?1+balance.coordination:1;
