import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {createStarterMotherModel} from '../../src/overhaul/starterMotherModels.js';
import {starterMotherDefinition} from '../../src/overhaul/starterMotherData.js';
const q=new URLSearchParams(location.search),id=q.get('id')||'S01',view=q.get('view')||'front',t=Number(q.get('time')||.9),intensity=Number(q.get('activity')||0);
const model=createStarterMotherModel(T,id),data=starterMotherDefinition(id),art=view==='art';
if(!model||!data)throw Error('Unknown starter');
const renderer=new T.WebGLRenderer({alpha:!art,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
renderer.setPixelRatio(1);renderer.setSize(innerWidth,innerHeight,false);
renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=art?1.06:1.20;
renderer.shadowMap.enabled=art;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.setClearColor(0x000000,art?1:0);document.getElementById('stage').append(renderer.domElement);
const scene=new T.Scene();
const room=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer),target=pmrem.fromScene(room,.04);
scene.environment=target.texture;scene.environmentIntensity=art?1.5:1.15;
scene.add(model.group);model.update(t,intensity);model.group.updateMatrixWorld(true);
const bounding=new T.Box3().setFromObject(model.group),center=bounding.getCenter(new T.Vector3()),size=bounding.getSize(new T.Vector3());
const hemi=new T.HemisphereLight('#e4f5ff','#182131',art?.74:1.35);scene.add(hemi);
function lamp(color,power,pos,shadow=false){
 const d=new T.DirectionalLight(color,power);d.position.set(...pos);d.castShadow=shadow;
 if(shadow){d.shadow.mapSize.set(2048,2048);d.shadow.camera.left=-6;d.shadow.camera.right=6;d.shadow.camera.bottom=-6;d.shadow.camera.top=6;d.shadow.bias=-.00025;d.shadow.normalBias=.025;}
 scene.add(d);return d;
}
lamp('#fff4df',art?4.4:2.4,[-4,7,5],art);lamp(data.accent,art?3.2:1.5,[4,3,-6]);lamp('#b8d8fb',art?.65:1.2,[4,4,5]);
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
const random=rng(31+id.charCodeAt(2)),M=(c,metal=.1,rough=.8)=>new T.MeshStandardMaterial({color:c,metalness:metal,roughness:rough});
const Em=(c,power=1.4)=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:power,toneMapped:false,roughness:.35});
function object(g,m,p,s,r=[0,0,0]){const o=new T.Mesh(g,m);o.position.set(...p);o.scale.set(...s);o.rotation.set(...r);o.receiveShadow=true;o.castShadow=true;scene.add(o);return o;}
if(art){
 const palette=id==='S01'?{sky:'#271715',ground:'#322e2b',stone:'#281f1b',edge:'#592b20'}:id==='S02'?{sky:'#152c4a',ground:'#31546d',stone:'#223a51',edge:'#679cac'}:{sky:'#112f3b',ground:'#24464e',stone:'#122d37',edge:'#37787a'};
 scene.background=new T.Color(palette.sky);scene.fog=new T.FogExp2(palette.sky,.045);
 const ground=M(palette.ground,.36,.48),stone=M(palette.stone,.22,.75),edge=M(palette.edge,.52,.36),lit=Em(data.accent,.85);
 const floor=object(new T.PlaneGeometry(120,120),ground,[0,-.055,0],[1,1,1],[-Math.PI/2,0,0]);floor.castShadow=false;
 // Ground terrace beneath the machine, low frequency surface facets.
 object(new T.CylinderGeometry(2.85,3.15,.16,10),stone,[0,-.055,0],[1,1,1]);
 object(new T.CylinderGeometry(2.83,2.83,.04,10),ground,[0,.021,0],[1,1,1]);
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=128;shadowCanvas.height=128;
 const sx=shadowCanvas.getContext('2d'),gradient=sx.createRadialGradient(64,64,6,64,64,63);gradient.addColorStop(0,'rgba(0,0,0,.70)');gradient.addColorStop(.5,'rgba(0,0,0,.43)');gradient.addColorStop(1,'rgba(0,0,0,0)');sx.fillStyle=gradient;sx.fillRect(0,0,128,128);
 const shadowTexture=new T.CanvasTexture(shadowCanvas),contact=new T.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false});
 const groundShadow=object(new T.PlaneGeometry(4.35,4.0),contact,[0,.045,0],[1,1,1],[-Math.PI/2,0,0]);groundShadow.castShadow=false;groundShadow.receiveShadow=false;
 for(let i=0;i<10;i++){const a=i*Math.PI*2/10;
  const x=Math.sin(a)*2.70,z=Math.cos(a)*2.70;
  object(new T.BoxGeometry(.62,.025,.055),lit,[x,.052,z],[1,1,1],[0,a,0]);
 }
 const rock=new T.IcosahedronGeometry(1,0),crystal=new T.OctahedronGeometry(1,0),cube=new T.BoxGeometry(1,1,1),col=new T.CylinderGeometry(1,1,1,7);
 if(id==='S01'){
  // Distant blackened forge ribs, cracked orange seams and suspended sparks.
  for(let i=0;i<6;i++){const a=i*Math.PI/5+Math.PI*.66,x=Math.cos(a)*7,z=Math.sin(a)*7-2;
   object(cube,stone,[x,2.2,z],[1.1,4.5,1.2],[0,a,.09]);
   object(cube,edge,[x,4.55,z],[1.7,.35,1.7],[0,a,0]);
   object(cube,lit,[x,2.1,z+.62],[.09,3.4,.055]);
  }
  for(let i=0;i<25;i++){const a=random()*Math.PI*2,r=3.1+random()*7,x=Math.cos(a)*r,z=Math.sin(a)*r;object(rock,i%3===0?edge:stone,[x,random()*.2,z],[.35+random(),.25+random()*.45,.5+random()],[random(),a,.1]);}
  const point=new T.PointLight('#ff651d',38,12,2);point.position.set(-2.1,1.4,-2.2);scene.add(point);
 }else if(id==='S02'){
  // Crystalline ice formations and layered glacier walls.
  const ice=new T.MeshPhysicalMaterial({color:'#81bcd7',metalness:.25,roughness:.20,clearcoat:1,iridescence:.42});
  for(let i=0;i<27;i++){const x=-6.8+(i%9)*1.7+(random()-.5)*.7,z=-4.7-Math.floor(i/9)*1.8,h=.9+random()*3.0;object(crystal,i%4===0?ice:edge,[x,h*.63,z],[.52+random()*.3,h,.5],[.14,random()*2.5,.12]);}
  for(let i=0;i<18;i++){const a=random()*Math.PI*2,r=3.3+random()*6;object(rock,i%2?stone:ice,[Math.cos(a)*r,.11,Math.sin(a)*r],[.48,.28,.52],[.1,a,.09]);}
  const point=new T.PointLight('#7be6ff',42,15,2);point.position.set(1.6,2.5,-3.2);scene.add(point);
 }else{
  // Submerged port: deep teal structures with luminous water reflections.
  const aqua=new T.MeshPhysicalMaterial({color:'#256f83',metalness:.65,roughness:.18,clearcoat:1});
  object(new T.PlaneGeometry(110,110),aqua,[0,-.075,0],[1,1,1],[-Math.PI/2,0,0]);
  for(let i=0;i<8;i++){const a=i*.4,x=-6+i*1.7,z=-5.5+(i%2)*.45;
   object(col,stone,[x,1.7,z],[.48,3.7,.48],[0,a,0]);object(col,edge,[x,3.58,z],[.73,.25,.73]);object(new T.TorusGeometry(.39,.045,6,22),lit,[x,2.65,z],[1,1,1],[Math.PI/2,0,0]);
  }
  for(let i=0;i<14;i++){const a=random()*Math.PI*2,r=3.2+random()*6;
   const bar=object(cube,i%3?stone:edge,[Math.cos(a)*r,.04,Math.sin(a)*r],[.3,.16,1.0],[0,a,.1]);
  }
  const point=new T.PointLight('#47ffd7',35,12,2);point.position.set(-2.3,1.4,-2.2);scene.add(point);
 }
 // Sparse original atmospheric motes with depth, never in the card typography.
 const positions=[],colors=[];const c=new T.Color(data.accent);
 for(let j=0;j<100;j++){const x=(random()-.5)*18,y=random()*5,z=(random()-.5)*17-1;if(Math.hypot(x,z)<2)continue;positions.push(x,y,z);colors.push(c.r,c.g,c.b);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 scene.add(new T.Points(g,new T.PointsMaterial({size:id==='S01'?.038:.027,vertexColors:true,transparent:true,opacity:.55,depthWrite:false})));
}
const aspect=innerWidth/innerHeight,fov=art?33:32,camera=new T.PerspectiveCamera(fov,aspect,.05,110);
const max=Math.max(size.x,size.y,size.z),distance=(max/(2*Math.tan(fov*Math.PI/360)))*(art?1.35:1.34);
const direction=art?new T.Vector3(.68,.52,1.05).normalize():view==='rear'?new T.Vector3(0,.24,-1).normalize():new T.Vector3(0,.24,1).normalize();
const look=center.clone();if(art)look.y-=.13;
camera.position.copy(look).addScaledVector(direction,distance);camera.lookAt(look);
renderer.render(scene,camera);
document.body.dataset.ready='true';document.body.dataset.drawcalls=renderer.info.render.calls;document.body.dataset.triangles=renderer.info.render.triangles;
document.body.dataset.webgl=renderer.getContext().getParameter(renderer.getContext().VERSION);
window.STARTER_QA={model,data,scene,renderer,camera,update:(time,activity)=>{model.update(time,activity);renderer.render(scene,camera);}};
