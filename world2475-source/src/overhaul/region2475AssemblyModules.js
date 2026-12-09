// Static build discovery only. Vite creates separate chunks; no region is instantiated here.
import {REGION_MODULE_KEYS} from './region2475AssemblyRegistry.js';
const sources=import.meta.glob(['./regions2475/region*/world.js','./regions2475/region13/index.js']);
export function availableAssemblyModules(){return Object.fromEntries(Object.entries(REGION_MODULE_KEYS).map(([id,key])=>[id,Boolean(sources['./regions2475/'+key])]));}
export async function loadAssemblyModule(id,key=REGION_MODULE_KEYS[id]){const fn=sources['./regions2475/'+key];if(!fn)throw Error('Region module not delivered: '+id);return fn();}

// Private candidate modules. The legacy assembly stays unchanged unless the
// opt-in campaign graph is requested; the final-valley provider is not yet selected.
const candidateSources=import.meta.glob(['./regions2475/region*/campaignCandidate.js','./regions2475/region*/campaign-candidate.js','./regions2475/region12/campaignCandidateRoot.js']);
const candidateKeys=Object.freeze({6:'region06/campaignCandidate.js',7:'region07/campaignCandidate.js',8:'region08/campaignCandidate.js',9:'region09/campaign-candidate.js',11:'region11/campaignCandidate.js'});
export async function loadCampaignAssemblyModule(id,key=REGION_MODULE_KEYS[id]){const candidate=candidateKeys[id];if(!candidate)return loadAssemblyModule(id,key);const fn=candidateSources['./regions2475/'+candidate];if(!fn)throw Error('Campaign candidate unavailable: '+id);return fn();}

export async function loadFinalValleyAssemblyModule(id,key=REGION_MODULE_KEYS[id]){if(id!==12)return loadCampaignAssemblyModule(id,key);const fn=candidateSources['./regions2475/region12/campaignCandidateRoot.js'];if(!fn)throw Error('Final valley candidate unavailable');return fn();}

// Isolated visual review modules only. Physical graph, campaign receipts and default module map do not change.
const regionalArtSources=import.meta.glob(['./regions2475/region01/officina-camera/world.js','./regions2475/region01/combined-art/world.js','./regions2475/region01/composizione-c/world.js']);
export async function loadRegionalArtAssemblyModule(id,key=REGION_MODULE_KEYS[id],{finalValley=false,combined=false,compositionC=false}={}){
 if(id===1){const fn=regionalArtSources['./regions2475/region01/'+(compositionC?'composizione-c':combined?'combined-art':'officina-camera')+'/world.js'];if(!fn)throw Error('Regional art candidate unavailable: '+id);return fn();}
 return finalValley?loadFinalValleyAssemblyModule(id,key):loadCampaignAssemblyModule(id,key);
}


const finalArtKeys=Object.freeze({
  1:'region01/composizione-c/world.js',2:'region02/world-candidate-sightlines.js',
  3:'region03/artFinalCandidate.js',4:'region04/worldFinalCandidate.js',
  5:'region05/campaignCandidate.js',6:'region06/assemblyCandidateK.js',
  7:'region07/artFinalCandidate.js',8:'region08/previewRegion.js',
  9:'region09/artFinalCandidate.js',10:'region10/world-finale.js',
  11:'region11/assemblyCandidate.js',12:'region12/previewAssemblata.js'
});
const finalArtSources=import.meta.glob([
 './regions2475/region01/composizione-c/world.js','./regions2475/region02/world-candidate-sightlines.js',
 './regions2475/region03/artFinalCandidate.js','./regions2475/region04/worldFinalCandidate.js',
 './regions2475/region05/campaignCandidate.js','./regions2475/region06/assemblyCandidateK.js',
 './regions2475/region07/artFinalCandidate.js','./regions2475/region08/previewRegion.js',
 './regions2475/region09/artFinalCandidate.js','./regions2475/region10/world-finale.js',
 './regions2475/region11/assemblyCandidate.js','./regions2475/region12/previewAssemblata.js'
]);
export async function loadFinalArtAssemblyModule(id,key=REGION_MODULE_KEYS[id]){
 if(!finalArtKeys[id])return loadCampaignAssemblyModule(id,key);
 const load=finalArtSources['./regions2475/'+finalArtKeys[id]];
 if(!load)throw Error('Final art candidate unavailable: '+id);
 const module=await load();
 return {...module,createRegion(T,control,frame){
  const region=module.createRegion(T,control,frame),data=region.group.userData;
  if(id===8&&region.villageCamera){
   const camera=new T.PerspectiveCamera(39,1,.05,200);
   data.renderView=({worldPosition,width,height})=>{
    const view=region.villageCamera();
    if(!worldPosition||worldPosition.distanceTo(view.foot)>12)return null;
    camera.position.copy(view.position);camera.lookAt(view.target);camera.aspect=width/height;
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true);return {camera};
   };
  }
  if(id===10&&region.cameraView){
   const camera=new T.OrthographicCamera();
   data.renderView=({width,height})=>{
    const aspect=width/height,view=region.cameraView(aspect),h=view.halfHeight;
    camera.left=-h*aspect;camera.right=h*aspect;camera.top=h;camera.bottom=-h;
    camera.near=.05;camera.far=200;camera.position.copy(view.position);camera.lookAt(view.target);
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true);return {camera,room:data.cityInterior?'cantiere':undefined};
   };
  }
  return region;
 }};
}
