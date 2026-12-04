import * as THREE from 'three';
import {motherMachineBattleArt} from './motherMachineArt.js';
import {escortArtwork} from './fleetBattleModels.js';
// Project approved artwork onto the real curved mesh, never a flat billboard.
// Alpha rejects source pixels outside the original silhouette; lateral surfaces
// remain PBR. The lighting, parallax and articulation remain genuinely 3D.
const cache=new Map();
function croppedTexture(url){if(!url)return Promise.resolve(null);if(cache.has(url))return cache.get(url);const p=new Promise(resolve=>{const im=new Image();im.decoding='async';im.crossOrigin='anonymous';im.onload=()=>{try{const factor=Math.min(1,768/Math.max(im.width,im.height)),w=Math.round(im.width*factor),h=Math.round(im.height*factor),scan=document.createElement('canvas');scan.width=w;scan.height=h;const c=scan.getContext('2d',{willReadFrequently:true});c.drawImage(im,0,0,w,h);const a=c.getImageData(0,0,w,h).data;let minX=w,minY=h,maxX=-1,maxY=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(a[(y*w+x)*4+3]>36){minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);}
 if(maxX<minX||maxY<minY){resolve(null);return;}const out=document.createElement('canvas');out.width=maxX-minX+1;out.height=maxY-minY+1;out.getContext('2d').drawImage(scan,minX,minY,out.width,out.height,0,0,out.width,out.height);const tex=new THREE.CanvasTexture(out);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;tex.needsUpdate=true;resolve(tex);}catch{resolve(null)}};im.onerror=()=>resolve(null);im.src=url;});cache.set(url,p);return p;}
export async function applyFleetSurfaceArt(model,kind,id,rarity,box,side,pitchAngle){if(id==='N00'&&kind==='support')return false;const art=side=>kind==='mother'?motherMachineBattleArt(id,rarity,side):escortArtwork({shipModelId:id,supportRarity:rarity},side);const [front,rear]=await Promise.all([croppedTexture(art('enemy')),croppedTexture(art('player'))]);if(!front||!rear)return false;
 const min=box.min.clone(),size=box.getSize(new THREE.Vector3()),sign=side==='player'?-1:1,cos=Math.cos(pitchAngle),sin=Math.sin(pitchAngle);const ys=[box.min.y*cos-sign*box.min.z*sin,box.min.y*cos-sign*box.max.z*sin,box.max.y*cos-sign*box.min.z*sin,box.max.y*cos-sign*box.max.z*sin];const projectedMin=Math.min(...ys),projectedSize=Math.max(...ys)-projectedMin;const seen=new Set();model.group.traverse(o=>{if(!o.isMesh)return;for(const mat of Array.isArray(o.material)?o.material:[o.material]){if(!mat||seen.has(mat)||!mat.isMeshStandardMaterial||mat.transparent||mat.emissiveIntensity>1.0)continue;seen.add(mat);mat.metalness=Math.min(.62,mat.metalness);mat.roughness=Math.max(.29,mat.roughness);
 const prior=mat.onBeforeCompile;mat.onBeforeCompile=(shader,renderer)=>{prior?.(shader,renderer);Object.assign(shader.uniforms,{fleetArtFront:{value:front},fleetArtRear:{value:rear},fleetArtMin:{value:min},fleetArtSize:{value:size},fleetArtStrength:{value:kind==='mother'?.84:.73},fleetArtProjection:{value:new THREE.Vector4(sign,cos,sin,projectedMin)},fleetArtHeight:{value:projectedSize}});
 shader.vertexShader='varying vec3 vFleetWorldPos;\nvarying vec3 vFleetWorldNormal;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
 vec4 fleetPos=vec4(transformed,1.0);vec3 fleetNormal=normal;
 #ifdef USE_INSTANCING
 fleetPos=instanceMatrix*fleetPos;fleetNormal=mat3(instanceMatrix)*fleetNormal;
 #endif
 vFleetWorldPos=(modelMatrix*fleetPos).xyz;vFleetWorldNormal=normalize(mat3(modelMatrix)*fleetNormal);`);
 shader.fragmentShader='uniform sampler2D fleetArtFront;\nuniform sampler2D fleetArtRear;\nuniform vec3 fleetArtMin;\nuniform vec3 fleetArtSize;\nuniform float fleetArtStrength;\nuniform vec4 fleetArtProjection;\nuniform float fleetArtHeight;\nvarying vec3 vFleetWorldPos;\nvarying vec3 vFleetWorldNormal;\n'+shader.fragmentShader;
 shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 float fleetSign=fleetArtProjection.x;float fleetV=(vFleetWorldPos.y*fleetArtProjection.y-fleetSign*vFleetWorldPos.z*fleetArtProjection.z-fleetArtProjection.w)/max(.001,fleetArtHeight);
 float fleetU=(vFleetWorldPos.x-fleetArtMin.x)/max(.001,fleetArtSize.x);
 vec2 fleetUV=clamp(vec2(fleetSign>0.0?fleetU:1.0-fleetU,fleetV),vec2(0.0),vec2(1.0));
 float fleetFacing=dot(normalize(vFleetWorldNormal),vec3(0.0,fleetArtProjection.z,fleetSign*fleetArtProjection.y));
 vec4 fleetArt=fleetSign>0.0?texture2D(fleetArtFront,fleetUV):texture2D(fleetArtRear,fleetUV);
 float fleetMask=clamp(smoothstep(.04,.70,fleetFacing)*fleetArt.a*fleetArtStrength,0.0,1.0);
 diffuseColor.rgb=mix(diffuseColor.rgb,fleetArt.rgb,fleetMask);`);
 shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\n totalEmissiveRadiance+=fleetArt.rgb*fleetMask*.075;`);
 };mat.customProgramCacheKey=()=>`fleet-projected-material-v3-${mat.type}`;mat.needsUpdate=true;}});return true;}
export function disposeFleetSurfaceArt(){for(const p of cache.values())p.then(tex=>tex?.dispose());cache.clear();}
