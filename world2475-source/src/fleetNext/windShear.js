import {risanestroGrade} from './risanestro.js';
// Keep terrain-half as the save key. Only the official C04 uses Wind Shear.
export const isScythe=e=>e?.shipModelId==='C04'||e?.catalogSupportId==='support-model-c04'||
 !!(e?.fused&&e.fusionModelIds?.includes('C04'));
export const shearSeconds=r=>({Comune:5,Rara:10,Epica:15,Leggendaria:20})[r]||5;
export function shearLines(r,it){
 const n=shearSeconds(r);
 return it?['All’inizio di ogni tuo turno,','se la Falce è attiva,','toglie '+n+' secondi','alla Centralina avversaria.']:
  ['At the start of each of your turns,','if this support is active,','subtract '+n+' seconds from','the enemy Control Unit’s timer.'];
}
export const scytheArt=(rarity,view,root='/assets')=>
 root+'/support-machines/terrainbreaker-scythe/'+risanestroGrade(rarity)+'-'+view+'.webp';
