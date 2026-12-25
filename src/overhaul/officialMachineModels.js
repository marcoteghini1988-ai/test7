// Canonical, previously authored battle-model files from the official V8
// recovery. The newest 8 redesigned Mother card editions are deliberately
// excluded until their corresponding new 3D models are approved.
import {EVENT_HORIZON} from '../fleetNext/officialMotherIds.js';
const rarities=['Comune','Rara','Epica','Leggendaria'];
const motherNative=Object.freeze({N00:0,C01:0,C02:0,C03:0,R01:0,R02:1,R04:1,E01:0,E02:0,L01:3,L03:3,...(EVENT_HORIZON.releaseReady?{"L-GRAVITY":0}:{})});
const supportNative=Object.freeze({N00:0,C01:0,C02:0,C03:0,C04:0,R01:1,R02:1,E01:2,E03:2,L01:3,L02:3,L03:3,L04:3});
export const MOTHER_REDESIGNS_PENDING=Object.freeze(['L04']);
export const OFFICIAL_MOTHER_MODEL_KEYS=Object.freeze(Object.entries(motherNative).flatMap(([id,start])=>rarities.slice(start).map(r=>`${id}-${r}`)));
export const OFFICIAL_SUPPORT_MODEL_KEYS=Object.freeze(Object.entries(supportNative).flatMap(([id,start])=>rarities.slice(start).map(r=>`${id}-${r}`)));
const root=(assetRoot='/assets')=>String(assetRoot).replace(/\/+$/,'').replace(/\/assets$/,'')+'/world2475/assets';
export const officialModelDirectory=(kind,assetRoot='/assets')=>root(assetRoot)+'/'+(kind==='mother'?'mother-art-compact/':'support-art-compact/');
export function hasOfficialMachineModel(kind,id,rarity){return (kind==='mother'?OFFICIAL_MOTHER_MODEL_KEYS:kind==='support'?OFFICIAL_SUPPORT_MODEL_KEYS:[]).includes(`${id}-${rarity}`);}
const isEvolution=(kind,id,rarity)=>kind==='mother'&&id==='C01'&&['Rara','Epica','Leggendaria'].includes(rarity);
export function officialMachineModelPath(kind,id,rarity,assetRoot='/assets'){
 if(!hasOfficialMachineModel(kind,id,rarity))return null;
 if(kind==='mother'&&id==='L-GRAVITY')return root(import.meta.env?.VITE_ASSET_ROOT||assetRoot)+'/event-horizon-approved/L-GRAVITY-'+rarity+'.glb';
 if(kind==='mother'&&id==='N00')return root(import.meta.env?.VITE_ASSET_ROOT||assetRoot)+'/voltillery-ram/N00-'+rarity+'.glb';
 if(kind==='mother'&&id==='E02'){
  const base=import.meta.env?.VITE_ASSET_ROOT||assetRoot;
  return root(base)+'/vortiluce-to3d/E02-'+rarity+'.glb';
 }
 if(kind==='mother'&&id==='E01'){
  const base=import.meta.env?.VITE_ASSET_ROOT||assetRoot;
  return root(base)+'/nefelarca-to3d/E01-'+rarity+'.glb';
 }
 if(kind==='mother'&&id==='R01'){
  const base=import.meta.env?.VITE_ASSET_ROOT||assetRoot;
  return root(base)+'/falco-to3d/R01-'+rarity+'.glb';
 }
 if(kind==='mother'&&id==='C03'){
  const base=import.meta.env?.VITE_ASSET_ROOT||assetRoot;
  return root(base)+'/corvo-to3d/C03-'+rarity+'.glb';
 }
 if(kind==='mother'&&id==='C02'){
  const base=import.meta.env?.VITE_ASSET_ROOT||assetRoot;
  return root(base)+'/vespa-to3d/C02-'+rarity+'.glb';
 }
 if(isEvolution(kind,id,rarity)){
  const base=import.meta.env?.VITE_ASSET_ROOT||assetRoot;
  return root(base)+'/lince-to3d/C01-'+rarity+'.glb';
 }
 return officialModelDirectory(kind,assetRoot)+id+'-'+rarity+'.glb';
}
// The 4 Guardian cards retain their already approved visual source, including
// the old C02/R01 echo models until those redesigns receive new 3D geometry.
export const GUARDIAN_ECHO_MODEL_IDS=Object.freeze(['C01','E02','N00','C02','E01','L03','L01','C03','R01']);
export function guardianEchoModelPath(id,assetRoot='/assets'){
 if(id==='N00')return root(assetRoot)+'/voltillery-2475/N00-Leggendaria.glb';
 if(!GUARDIAN_ECHO_MODEL_IDS.includes(id))return null;
 if(['C01','C02','C03','R01','E01','E02'].includes(id))return officialModelDirectory('mother',assetRoot)+id+'-Leggendaria.glb';
 return officialMachineModelPath('mother',id,'Leggendaria',assetRoot)||officialModelDirectory('mother',assetRoot)+id+'-Leggendaria.glb';
}
export const RELEASE_MACHINE_FILES=Object.freeze([...new Set([
 'mother-art-compact/manifest.json','support-art-compact/manifest.json',
 ...OFFICIAL_MOTHER_MODEL_KEYS.map(k=>{const i=k.lastIndexOf('-');return officialMachineModelPath('mother',k.slice(0,i),k.slice(i+1)).split('/world2475/assets/').at(-1)}),
 ...OFFICIAL_SUPPORT_MODEL_KEYS.map(k=>'support-art-compact/'+k+'.glb'),
 ...GUARDIAN_ECHO_MODEL_IDS.map(id=>guardianEchoModelPath(id).split('/world2475/assets/').at(-1))
])]);

// TO3D supplies a colour texture but no metal/roughness map. Match the
// approved lighting in every view, including the Crypt's standalone loader.
export function prepareMachineSurface(group,url){
 if(url.includes('/voltillery-ram/N00-')){
  group.rotation.y-=Math.PI/2;
  group.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material))m.metalness*=.65});return;
 }
 // Vortiluce's approved GLBs already carry metal/roughness and emissive maps.
 // Preserve those textures; balance the metallic response in the non-HDR crypt.
 if(/\/vortiluce-to3d\/E02-(Comune|Rara|Epica|Leggendaria)\.glb$/.test(url)){
  group.traverse(node=>{if(node.isMesh)for(const m of [].concat(node.material)){if(m.metalnessMap)m.metalness*=.62;}});return;
 }
 const nefelarca=url.match(/\/nefelarca-to3d\/E01-(Comune|Rara|Epica|Leggendaria)\.glb$/);
 if(nefelarca){
  group.rotation.y+=nefelarca[1]==='Comune'?-Math.PI/2:0;
  group.traverse(node=>{if(node.isMesh)for(const m of [].concat(node.material)){m.roughness=nefelarca[1]==='Leggendaria'?.46:.64;m.metalness=nefelarca[1]==='Leggendaria'?.22:.14;}});return;
 }
 const falco=url.match(/\/falco-to3d\/R01-(Comune|Rara|Epica|Leggendaria)\.glb$/);
 if(falco){
  group.rotation.y+=({Comune:-Math.PI/2,Rara:0,Epica:0,Leggendaria:Math.PI})[falco[1]];
  group.traverse(node=>{if(node.isMesh)for(const m of [].concat(node.material)){m.roughness=.65;m.metalness=.15;}});return;
 }
 if(/\/corvo-to3d\/C03-(Comune|Rara|Epica|Leggendaria)\.glb$/.test(url)){
  group.traverse(node=>{if(node.isMesh)for(const m of [].concat(node.material)){m.roughness=.66;m.metalness=.14;}});return;
 }
 if(/\/vespa-to3d\/C02-(Comune|Rara|Epica|Leggendaria)\.glb$/.test(url)){
  group.traverse(node=>{if(node.isMesh)for(const m of [].concat(node.material)){m.roughness=.64;m.metalness=.12;}});return;
 }
 if(!url.endsWith('/mother-art-compact/C01-Comune.glb')&&!/\/lince-to3d\/C01-(Rara|Epica|Leggendaria)\.glb$/.test(url))return;
 group.traverse(node=>{
  if(!node.isMesh)return;
  for(const material of [].concat(node.material)){
   material.roughness=.76;
   material.metalness=.16;
  }
 });
}

// A Guardian echo is an independent consumer of the original Legendary sculpture.
export function streamedMachineFile(file,light){
 return light && (/^event-horizon-approved\/L-GRAVITY-(Comune|Rara|Epica|Leggendaria)\.glb$/.test(file)||/^voltillery-ram\/N00-(Comune|Rara|Epica|Leggendaria)\.glb$/.test(file)||/^vortiluce-to3d\/E02-(Comune|Rara|Epica|Leggendaria)\.glb$/.test(file)||/^nefelarca-to3d\/E01-(Comune|Rara|Epica|Leggendaria)\.glb$/.test(file)||/^falco-to3d\/R01-(Comune|Rara|Epica|Leggendaria)\.glb$/.test(file)||/^lince-to3d\/C01-(Rara|Epica|Leggendaria)\.glb$/.test(file)||/^corvo-to3d\/C03-(Comune|Rara|Epica|Leggendaria)\.glb$/.test(file)||/^vespa-to3d\/C02-(Comune|Rara|Epica|Leggendaria)\.glb$/.test(file));
}
