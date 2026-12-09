import {escortRarity} from './risanestro.js';

export const nebulaRarity=r=>r==='Leggendaria'?r:'Epica';
export const nebulaArt=(r,view,root='/assets')=>
 root+'/support-machines/nebula-shield/'+(r==='Leggendaria'?'legendary':'epic')+'-'+view+'.webp';
export const legendaryNebula=e=>escortRarity(e)==='Leggendaria'&&(
 e.catalogSupportId==='support-model-e01'||e.shipModelId==='E01'||
 (e.fused&&e.fusionModelIds?.includes('E01')));

export function nebulaLines(r,it){
 if(r!=='Leggendaria')return it?
  ['Finché questo supporto è attivo,','la Macchina Madre ignora i malus','del Terreno e ne conserva i bonus.']:
  ['While this support is active,','your Mother Machine ignores Terrain','penalties and keeps all Terrain bonuses.'];
 return it?
  ['Finché è attivo, la Madre converte i malus','del Terreno ai suoi danni inflitti in bonus','di pari valore. Ignora gli altri malus','del Terreno e ne conserva i bonus.']:
  ['While active, your Mother Machine turns','Terrain penalties to its outgoing damage','into equal bonuses. It ignores other Terrain','penalties and keeps all Terrain bonuses.'];
}
