// Keep terrain-half as the save key. Only the official C04 uses Wind Shear.
export const isScythe=e=>e?.shipModelId==='C04'||e?.catalogSupportId==='support-model-c04'||
 !!(e?.fused&&e.fusionModelIds?.includes('C04'));
export const shearSeconds=r=>({Comune:5,Rara:10,Epica:15,Leggendaria:20})[r]||5;
export function shearLines(r,it){
 const n=shearSeconds(r);
 return it?['Finché la Falce è attiva, la prima carta','Terreno attivata da uno dei due giocatori',
  'in ogni turno toglie '+n+' secondi','alla Centralina avversaria.']:
  ['While this support is active, the first','Terrain card either player activates',
   'each turn cuts '+n+' seconds off','the enemy Control Unit’s remaining time.'];
}
