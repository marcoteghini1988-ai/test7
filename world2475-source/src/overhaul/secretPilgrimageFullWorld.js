// Separate full12 local staging only. The existing first-five/default
// composite never imports these additional environments until approved.
import {createSecretPilgrimageFirstWorld} from './secretPilgrimageFirstWorld.js';
import {createShadowRavine} from './secretPilgrimageShadow.js';
import {createMagneticBridgeRavine} from './secretPilgrimageMagneticBridge.js';
import {createSubmergedCavern} from './secretPilgrimageSubmerged.js';
import {createLandslideRoad} from './secretPilgrimageLandslide.js';
import {createFrozenRiver} from './secretPilgrimageFreezeRiver.js';
import {createHighPassFlight} from './secretPilgrimageFlight.js';
import {createPrismaticArch,FINAL_ARCH_EXIT} from './secretPilgrimagePrismaticArch.js';
import {PILGRIMAGE_BOUNDS,PILGRIMAGE_STAGES} from './secretPilgrimageLayout.js';
export const FULL_SECRET_BOUNDS=PILGRIMAGE_BOUNDS;
export const FULL_SECRET_EXIT=FINAL_ARCH_EXIT;
const defs=[
 ['C03','shadow',createShadowRavine,{hemi:.78,sun:.66,rim:.42,exposure:1.02,background:'#273548'}],
 ['R01','magnetic-bridge',createMagneticBridgeRavine,{hemi:1.16,sun:2.12,rim:.25,exposure:1.0,background:'#738895'}],
 ['R02','submerged',createSubmergedCavern,null],
 ['R04','landslide',createLandslideRoad,{hemi:1.28,sun:2.32,rim:.25,exposure:1.0,background:'#7895a0'}],
 ['E01','frozen-river',createFrozenRiver,{hemi:1.28,sun:2.08,rim:.30,exposure:1.03,background:'#a2bac8'}],
 ['E02','flight',createHighPassFlight,{hemi:1.25,sun:2.32,rim:.22,exposure:1.0,background:'#86acc8'}],
 ['L04','prismatic-arch',createPrismaticArch,{hemi:1.28,sun:2.35,rim:.25,exposure:1.0,background:'#88afbd'}]
];
export const FULL_SECRET_ADDITIONAL_ENVIRONMENTS=Object.freeze(defs.map(([shipId,name,factory,lighting])=>{
 const stage=PILGRIMAGE_STAGES.find(s=>s.shipId===shipId);
 return Object.freeze({shipId,name,factory:(T,c)=>factory(T,c,{connectedNext:true}),lighting,startZ:stage.center[0][1],endZ:stage.center.at(-1)[1],showBeforeZ:stage.center[0][1]+18});
}));
export function createFullSecretPilgrimageWorld(T,control,options={}){
 const additional=options.hiddenCityConnected?FULL_SECRET_ADDITIONAL_ENVIRONMENTS.map(e=>e.shipId==='L04'?{...e,factory:(T,c)=>createPrismaticArch(T,c,{connectedNext:true,finalBackdrop:false})}:e):FULL_SECRET_ADDITIONAL_ENVIRONMENTS;
 return createSecretPilgrimageFirstWorld(T,control,{...options,streaming:true,additionalEnvironments:additional});
}
