// Original preview art paths and text copied/translated from the real catalog.
import data from './strategyArtData.json' with {type:'json'};
const cards=Object.freeze(Object.fromEntries(data.map(d=>[d.id,Object.freeze(d)])));
export const STRATEGY_OVERHAUL_ART_IDS=Object.freeze(data.map(d=>d.id));
const ROOT=(import.meta.env?.VITE_ASSET_ROOT||'/assets').replace(/\/+$/,'')+'/strategy-overhaul';
export const strategyOverhaulFacePath=(id,locale='en')=>cards[id]?ROOT+'/'+(locale==='it'?'it':'en')+'/'+id+'.webp':null;
export const strategyOverhaulBasePath=id=>cards[id]?ROOT+'/base/'+id+'.webp':null;
export const strategyOverhaulTextlessArtPath=id=>cards[id]?ROOT+'/art/'+id+'.webp':null;
export const strategyOverhaulText=(id,locale='en')=>cards[id]?.[locale==='it'?'it':'en']||null;
