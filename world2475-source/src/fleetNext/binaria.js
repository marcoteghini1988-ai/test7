import {escortRarity,risanestroGrade} from './risanestro.js';

export const binariaRarity=r=>r==='Epica'||r==='Leggendaria'?r:'Rara';
export const binariaPercent=r=>({Rara:50,Epica:75,Leggendaria:100})[binariaRarity(r)];
export const binariaArt=(r,view,root='/assets')=>
 root+'/support-machines/binaria/'+risanestroGrade(binariaRarity(r))+'-'+view+'.webp';
export const binariaLines=(r,it)=>it?
 ['Finché è attiva, le tue carte','Robot Attack infliggono','il '+binariaPercent(r)+'% di danni in più.']:
 ['While active, your','Robot Attack cards deal',binariaPercent(r)+'% more damage.'];

// The historical level-only rosters and unrelated legacy escorts retain their old bonus.
export const twinChargeRarity=e=>e.fused?'Leggendaria':
 (e.shipModelId==='R01'||e.originShipId==='R01'||e.catalogSupportId==='support-model-r01')
 &&escortRarity(e)?binariaRarity(escortRarity(e)):'Leggendaria';
