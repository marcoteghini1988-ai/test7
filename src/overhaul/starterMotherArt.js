import {isStarterMotherId} from './starterMotherData.js';
const root=(import.meta.env?.VITE_ASSET_ROOT||'/assets').replace(/\/+$/,'');
const path=(id,file,assetRoot=root)=>isStarterMotherId(id)?assetRoot.replace(/\/+$/,'')+'/starter-mothers/'+id+'/'+file:null;
export function starterMotherBattleArt(id,side,assetRoot=root){
 return ['player','enemy','front','rear'].includes(side)?path(id,(side==='player'||side==='rear'?'rear':'front')+'.webp',assetRoot):null;
}
export function starterMotherCardAsset(id,locale='en',assetRoot=root){
 return path(id,'card-'+(locale==='it'?'it':'en')+'.webp',assetRoot);
}
export function starterMotherCardBase(id,assetRoot=root){return path(id,'card-text-base.webp',assetRoot);}
export function starterMotherIllustration(id,assetRoot=root){return path(id,'illustration.webp',assetRoot);}
