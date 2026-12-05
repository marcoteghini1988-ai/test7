import * as T from 'three';
import {createRegionWorld,createBossArenaWorld as createBaseArena} from '../../../src/overhaul/worldGeometry.js';
import {createBossArenaWorld} from '../../../src/overhaul/worldBossArenas.js';
import {upgradeRegionVisuals} from '../../../src/overhaul/regionVisualUpgrade.js';
import {worldRegion} from '../../../src/overhaul/worldCatalog.js';
import {createWorldAvatar} from '../../../src/overhaul/worldAvatar.js';
const q=new URLSearchParams(location.search),id=Number(q.get('id')||1),arena=q.get('arena')==='1',wide=q.get('wide')!=='0',upgrade=q.get('base')!=='1',overview=q.get('overview')==='1';
const p=worldRegion(id),scene=new T.Scene();scene.background=new T.Color(p.sky);scene.fog=new T.Fog(p.sky,arena?36:40,arena?90:95);
const world=arena?(upgrade?createBossArenaWorld(T,id):createBaseArena(T,id)):createRegionWorld(T,id,{isUnlocked:()=>true,isCompleted:n=>n<=3});
if(!arena&&upgrade)upgradeRegionVisuals(T,world,id);
scene.add(world.group);
if(!arena){const a=createWorldAvatar(T,'male');a.group.position.set(0,.18,12.8);scene.add(a.group);a.update(1,false);}
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=arena?1.05:1.12;renderer.setSize(innerWidth,innerHeight,false);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const hemi=new T.HemisphereLight(p.light,'#182434',arena?1.8:2.0);scene.add(hemi);
const sun=new T.DirectionalLight('#fff3db',arena?3.1:3.2);sun.position.set(-18,24,16);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-25;sun.shadow.camera.right=25;sun.shadow.camera.top=28;sun.shadow.camera.bottom=-28;sun.shadow.camera.near=.1;sun.shadow.camera.far=95;sun.shadow.normalBias=.025;sun.shadow.bias=-.00012;scene.add(sun,sun.target);
const rim=new T.DirectionalLight(p.accent,1.1);rim.position.set(11,12,-16);scene.add(rim);
document.body.appendChild(renderer.domElement);const camera=new T.PerspectiveCamera(arena?(wide?45:42):43,innerWidth/innerHeight,.1,180);
if(arena){camera.position.set(0,wide?16.8:22,wide?25:30);camera.lookAt(0,1.5,-2.5);}
else if(overview){camera.position.set(0,44,21);camera.lookAt(0,0,-5);}
else{camera.position.set(0,15.8,27.1);camera.lookAt(0,0,10.8);}
world.update(2.3);renderer.render(scene,camera);
const a=world.group.userData.regionVisualUpgrade;document.body.dataset.ready='true';document.body.dataset.calls=renderer.info.render.calls;document.body.dataset.triangles=renderer.info.render.triangles;document.body.dataset.detail=JSON.stringify(a||null);
window.qaWorld={world,renderer,scene,camera};window.renderAt=t=>{world.update(t);renderer.render(scene,camera);return renderer.info.render.calls;};
