import {ENERGY_CARD_BY_ID} from '../fleetNext/energyCards.js';
const root=(import.meta.env?.VITE_ASSET_ROOT||'/assets').replace(/\/+$/,'');
export function energyArtPath(id,locale='en',preview=false){
 return ENERGY_CARD_BY_ID[id]?root+'/energy-overhaul/'+(preview?'preview/':'fronts/')+(locale==='it'?'it':'en')+'/'+id+'.webp':null;
}
export function energyCleanBase(id){return ENERGY_CARD_BY_ID[id]?root+'/energy-overhaul/base/'+id+'.webp':null;}
