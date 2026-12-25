import {officialModelDirectory,prepareMachineSurface,officialMachineModelPath,hasOfficialMachineModel} from './overhaul/officialMachineModels.js';
// Artist-reconstructed game sculptures. Streaming per equipped rarity avoids
// loading the entire catalog on mobile. Gameplay rules are unchanged.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),cache=new Map();
const manifests=new Map();let clock=0;
const root=(import.meta.env?.VITE_ASSET_ROOT||'/assets').replace(/\/+$/,'');
const roots={mother:officialModelDirectory('mother',root),support:officialModelDirectory('support',root),fusion:root+'/fusion-art-compact/',npc:root+'/authored-npc-mothers/models/'};
function manifest(kind){if(!manifests.has(kind))manifests.set(kind,fetch(roots[kind]+'manifest.json').then(r=>r.ok?r.json():[]).catch(()=>[]));return manifests.get(kind)}
export const ordinaryArtModelPath=(kind,fileKey)=>{if(kind==='mother'||kind==='support'){const i=fileKey.lastIndexOf('-');return officialMachineModelPath(kind,fileKey.slice(0,i),fileKey.slice(i+1),root);}return roots[kind]+fileKey+'.glb';};
const key=(id,rarity)=>id+'-'+rarity;
function evict(){const entries=[...cache.entries()].filter(([,e])=>!e.refs&&e.file).sort((a,b)=>a[1].at-b[1].at);while(cache.size>4&&entries.length){const [k,e]=entries.shift();cache.delete(k);const materials=new Set(),geometries=new Set(),textures=new Set();e.file.scene.traverse(o=>{if(!o.isMesh)return;if(o.geometry)geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!m)continue;materials.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v)}});geometries.forEach(x=>x.dispose());materials.forEach(x=>x.dispose());textures.forEach(x=>x.dispose());}}
export async function loadArtModel(T,kind,id,rarity,fusionPartner=null){
 const isFusion=kind==='support'&&!!fusionPartner;
 if(isFusion)kind='fusion';
 if(kind==='mother'&&/^NPC-/.test(id))kind='npc';
 if(!roots[kind])return null;
 const fileKey=kind==='npc'?id:isFusion?[id,fusionPartner].sort().join('-'):key(id,rarity),artAssetPath=ordinaryArtModelPath(kind,fileKey),k=kind+':'+artAssetPath;if(!artAssetPath)return null;const entries=await manifest(kind);
 if(!entries.some(e=>isFusion?e.pair===fileKey:e.id===id&&e.rarity===rarity)&&!(kind==='mother'&&id==='L-GRAVITY'&&hasOfficialMachineModel(kind,id,rarity)))return null;
 if(!cache.has(k)){const e={refs:0,at:++clock,file:null};e.promise=loader.loadAsync(artAssetPath).then(file=>{prepareMachineSurface(file.scene,artAssetPath);e.file=file;return file;}).catch(error=>{cache.delete(k);throw error});cache.set(k,e)}
 const e=cache.get(k);e.refs++;e.at=++clock;
 let file;try{file=await e.promise}catch(err){e.refs--;throw err}
 const group=clone(file.scene);group.scale.setScalar(2.4);
 const mixer=new T.AnimationMixer(group),clip=file.animations[0];if(clip)mixer.clipAction(clip).play();
 evict();let disposed=false;return {group,__art:true,artAssetPath,motionName:clip?.name||null,update(t){if(clip)mixer.setTime(t)},dispose(){if(disposed)return;disposed=true;mixer.stopAllAction();mixer.uncacheRoot(group);e.refs--;e.at=++clock;evict()}};
}
