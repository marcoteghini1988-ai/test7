// One charge per Common card. Keep the card text and the battle reward in sync.
export const phoenixCount=r=>r==='Leggendaria'?4:2;
export const phoenixArt=(r,view,root='/assets')=>
 root+'/support-machines/energy-phoenix/'+(r==='Leggendaria'?'legendary':'epic')+'-'+view+'.webp';
export const phoenixCopies=e=>e.fused&&e.fusionModelIds?
 e.fusionModelIds.filter(id=>id==='E03').length:
 Number(e.shipModelId==='E03'||e.catalogSupportId==='support-model-e03');
export function phoenixLines(r,it){
 const n=phoenixCount(r);
 return it?['La prima volta che viene distrutta,','crea '+n+' carte Energia Comuni',
  'dell’elemento primario della Madre','nel tuo slot Energia.']:
  ['The first time this support is destroyed,','create '+n+' Common Energy cards',
   'of your Mother Machine’s primary element','in your Energy slot.'];
}
