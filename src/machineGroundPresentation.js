import {MACHINE_FOOTPRINTS} from './machineFootprints.js';
import {fleet3DMobility} from './fleet3dMobility.js';
import {campaignEncounterMotherById} from './overhaul/campaignEncounterMothers.js';
import {officialSupportShipFor} from './fleetNext/supportModelRegistry.js';

// Only the visual presentation reads these values; no battle state is mutated.
export function machineVisualMobility(kind,id,{resolved=false}={}){
 const canonical=kind==='mother'?(resolved?id:campaignEncounterMotherById(id)?.modelId||id):officialSupportShipFor(id)||id;
 return fleet3DMobility(kind,canonical);
}
export function machineWearRatio(hp,maxHp){
 if(!Number.isFinite(hp)||!Number.isFinite(maxHp)||maxHp<=0)return 0;
 return hp<=0?1:Math.min(.999999,Math.max(0,1-hp/maxHp));
}
export function machineWearStage(hp,maxHp){
 const w=machineWearRatio(hp,maxHp);
 return machineWearStageFromRatio(w);
}
export function machineWearStageFromRatio(wear){return wear>=1?'0':wear>=.75?'25':wear>=.25?'75':'100';}
export function footprintForMachineArt(art,anchor=null,aspect=1){
 const key=String(art||'').split('/assets/').at(-1).split(/[?#]/)[0];
 const row=MACHINE_FOOTPRINTS[key];
 if(anchor){const {aspect:a,left,right,top,bottom,footLeft,footRight}=anchor;
  if([a,left,right,top,bottom].every(Number.isFinite)&&a>0&&right>left&&bottom>top)
   return {aspect:a,left,right,top,bottom,footLeft:Number.isFinite(footLeft)?footLeft:left,footRight:Number.isFinite(footRight)?footRight:right,transparent:true};}
 if(row){const [aspect,left,right,top,bottom,footLeft,footRight,transparent]=row;return {aspect,left,right,top,bottom,footLeft,footRight,transparent:!!transparent};}
 return {aspect,left:.08,right:.92,top:.06,bottom:.93,footLeft:.2,footRight:.8,transparent:false};
}
export function machineFootprintVars(footprint){
 const {aspect,left,right,bottom,footLeft,footRight}=footprint;
 const center=(left+right)/2;
 return {'--machine-aspect':aspect,'--machine-anchor-x':`${center*100}%`,'--machine-anchor-y':`${bottom*100}%`,
  '--machine-foot-width':`${Math.max(.15,footRight-footLeft)*100}%`,'--machine-silhouette-width':`${Math.max(.2,right-left)*100}%`};
}
