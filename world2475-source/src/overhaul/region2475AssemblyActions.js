// Main contextual interactions only; child runtime remains the authority for
// proximity, correct machine, physical animation and emitted completion.
export const ASSEMBLY_MAIN_ACTIONS=Object.freeze({
 1:{node:'ricevitore',mother:'N00',label:'Riattiva la Forgia',method:'forge'},
 2:{node:'argano',mother:'N00',label:'Riattiva con Voltillery',method:'use'},
 3:{node:'valvola',mother:'C01',label:'Sblocca il drenaggio',method:'interact'},
 4:{node:'ingresso',mother:'C02',label:'Attraversa il sifone',method:'use-auto'},
 5:{node:'ante',mother:'C03',label:'Apri il passaggio',method:'request'},
 6:{node:'ovest',mother:'R01',label:'Riallinea la passerella',method:'use'},
 7:{node:'molo_O',mother:'R02',label:'Attraversa la corrente',method:'interact-pos'},
 8:{node:'F',mother:'R04',label:'Sposta il masso',method:'interact'},
 9:{node:'riva',mother:'E01',label:'Crea il ponte di ghiaccio',method:'interact'},
 10:{node:'ovest',mother:'E02',label:'Attraversa il ponte crollato',method:'action'},
 11:{node:'luce_ingresso',mother:'L01',label:'Illumina la grotta',method:'use-pos'},
 12:{node:'ingresso',mother:'L03',label:'Stabilizza il sentiero',method:'use-auto'},
});
export function invokeAssemblyMainAction(region,index,position){
 const a=ASSEMBLY_MAIN_ACTIONS[index];if(!a||!region||!position)return false;const u=region.group?.userData||{};
 switch(a.method){
  case 'forge':return u.region01?.activateForge?.(a.mother)??false;
  case 'use':return region.use?.(a.mother)??false;
  case 'use-auto':return region.use?.()??false;
  case 'use-pos':return region.use?.(a.mother,position)??false;
  case 'request':return u.requestAction?.(a.mother)??false;
  case 'interact':return region.interact?.()??u.interact?.()??false;
  case 'interact-pos':return region.interact?.(position)??false;
  case 'action':return region.action?.()??false;
  default:return false;
 }
}

// Secondary locations and reverse landings use the same native child actions.
// Destinations identify real declared graph nodes, never teleport coordinates.
export const ASSEMBLY_CONTEXT_ACTIONS=Object.freeze([
 {region:3,node:'approdo',label:'Usa la macchina per immergerti',method:'interact'},
 {region:3,node:'camera',label:'Riemergi con la Madre',method:'interact'},
 {region:4,node:'sbarco',label:'Ritorna attraverso il sifone',method:'use-auto'},
 {region:4,node:'arena',label:'Aziona il ricevitore C03',method:'local-c03'},
 {region:5,node:'alto',label:'Abbassa il ponte con E02',method:'use',mother:'E02'},
 {region:5,node:'rit',label:'Sblocca il supporto R01',method:'use',mother:'R01'},
 {region:6,node:'vestibolo',label:'Illumina con L01',method:'use',mother:'L01'},
 {region:6,node:'scarico',label:'Prosciuga con R02',method:'use',mother:'R02'},
 {region:11,node:'point:46,35,0',label:'Stabilizza la lastra con L03',method:'use-pos',mother:'L03'},
 {region:7,node:'molo_E',label:'Ritorna con la chiatta',method:'interact-pos'},
 {region:7,node:'porta_A',label:'Apri l’archivio',method:'interact-pos'},
 {region:7,node:'porta_O',label:'Apri l’officina',method:'interact-pos'},
 {region:7,node:'arena',label:'Esamina il deposito',method:'interact-pos'},
 {region:7,node:'arena',key:'arena-l03',label:'Solleva l’architrave con L03',method:'local-l03'},
 {region:7,node:'registro',label:'Esamina il registro',method:'interact-pos'},
 {region:12,node:'casa',label:'Esamina la casa',method:'use-auto'},
 {region:12,node:'archivio',label:'Esamina l’archivio',method:'use-auto'},
 {region:12,node:'leggio',label:'Aziona il leggio',method:'use-auto'},
 {region:12,node:'officina',label:'Aziona le macchine',method:'use-auto'},
 {region:12,node:'leva1',label:'Allinea il primo sigillo',method:'use-auto'},
 {region:12,node:'leva2',label:'Allinea il secondo sigillo',method:'use-auto'},
 {region:12,node:'leva3',label:'Allinea il terzo sigillo',method:'use-auto'},
 {region:12,node:'leva4',label:'Allinea il quarto sigillo',method:'use-auto'},
 {region:10,node:'est',label:'Ritorna in volo',method:'action'},
 {region:10,node:'officina',label:'Aziona il meccanismo',method:'action'},
 {region:10,node:'registro',label:'Esamina il registro',method:'action'},
]);
export function invokeAssemblyContextAction(region,action,position){
 if(!region||!action||!position)return false;
 switch(action.method){case 'use':return region.use?.(action.mother)??false;case 'use-pos':return region.use?.(action.mother,position)??false;case 'local-c03':return region.useLocalC03?.(position)??false;case 'local-l03':return region.useLocalL03?.(position)??false;case 'interact':return region.interact?.()??region.group?.userData?.interact?.()??false;case 'interact-pos':return region.interact?.(position)??false;case 'action':return region.action?.()??false;case 'use-auto':return region.use?.()??false;default:return false;}
}

const FINAL_STAGE_ACTIONS=Object.freeze([
 ['N00','relay','Riattiva il faro'],['C01','thaw','Sciogli il ghiaccio'],['C02','dive','Attraversa il sifone'],['C03','reflection','Apri il varco speculare'],['R01','magnet','Ricomponi la passerella'],['R02','current','Attraversa la corrente'],['R04','stone','Libera la strada di roccia'],['E01','freeze','Congela il guado'],['E02','flight','Attraversa il precipizio'],['L01','light','Illumina le incisioni'],['L03','ground','Stabilizza la frana']
]);
function finalStageDestinations(network){
 const results=[];
 FINAL_STAGE_ACTIONS.forEach(([mother,key,label],i)=>{
  const edge=network.edges.find(e=>e.region===12&&e.localEdge?.id==='12:via:'+String(i+1).padStart(2,'0')+':'+key);
  if(!edge)return;const transport=edge.mode!=='walk';
  for(const reverse of transport?[false,true]:[false]){
   const graphNodeId=reverse?edge.to:edge.from,n=network.nodes.find(n=>n.id===graphNodeId);if(!n)continue;
   results.push({id:'action:12:via:'+String(i+1).padStart(2,'0')+(reverse?':reverse':''),graphNodeId,region:12,method:transport?'final-transport':'final-walk',mother,edgeId:edge.id,reverse,label:reverse?'Ritorna con '+mother:label,x:n.point[0],z:n.point[1],walkX:n.point[0],walkZ:n.point[1],labelHidden:true,hiddenDiscovery:true});
  }
 });
 return results;
}
export function assemblyActionDestinations(network){
 const finalActions=finalStageDestinations(network),hasValley=finalActions.length>0;
 return [...Object.entries(ASSEMBLY_MAIN_ACTIONS).map(([index,a])=>({index:Number(index),a,primary:true})),...ASSEMBLY_CONTEXT_ACTIONS.map(a=>({index:a.region,a,primary:false}))].filter(({index,primary})=>!(hasValley&&index===12&&primary)).flatMap(({index,a,primary})=>{
  const id='region:'+String(index).padStart(2,'0')+'|'+a.node,n=network.nodes.find(n=>n.id===id);
  if(!n)return [];
  return [{id:'action:'+index+(primary?'':':'+(a.key||a.node)),graphNodeId:id,region:Number(index),method:primary?null:a.method,mother:a.mother,label:a.label,x:n.point[0],z:n.point[1],walkX:n.point[0],walkZ:n.point[1],labelHidden:true,hiddenDiscovery:true}];
 }).concat(finalActions);
}
