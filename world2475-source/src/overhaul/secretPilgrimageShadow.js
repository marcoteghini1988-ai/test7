// Stage 6: natural moonlit ravine and spectral veil in an actual cliff
// passage. Corvo a Impulsi uses its canonical reflective shadow ability to
// align the optical distortion; the existing stone ledge becomes traversable.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {loadArtModel} from '../fleet3dArtModels.js';
import {triggerExplorationCue} from './explorationAudio.js';
import {playSound} from '../audio.js';
import {pathCenterAt} from './secretPilgrimageLayout.js';
import {secretTerrainSpan,taperConnectedTerrainEnd} from './secretPilgrimageStreaming.js';
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const ease=n=>n*n*(3-2*n);
export const SHADOW_START_Z=-94,SHADOW_GATE_Z=-105,SHADOW_END_Z=-118;
export function shadowRavineFloor(x,z){
 const zz=clamp(z,SHADOW_END_Z,SHADOW_START_Z),c=pathCenterAt(zz),d=x-c,seam=clamp((SHADOW_START_Z-z)/2,0,1);
 // Lower near-path shoulders preserve the approved fixed camera sightline;
 // true high cliffs remain beyond the ledge and the opposite ravine stays deep.
 const cliff=clamp((-d-2.05)/4.8,0,1)*(1.45+2.0*Math.cos(x*.36-z*.51)**2);
 const alcove=.60*Math.exp(-(((z+103.6)/1.8)**2));
 const drop=clamp((d-1.75-alcove)/2.5,0,1)*(2.0+.75*Math.sin(z*.43+x*.29)**2);
 const farBank=clamp((d-9.0)/4.1,0,1)*(3.5+2.0*Math.cos(z*.31+x*.40)**2);
 return -.14+seam*(cliff-drop+farBank);
}
export function createShadowRavine(T,control,{standaloneBackdrop=false,connectedNext=false}={}){
 const floorAt=(x,z)=>{const h=shadowRavineFloor(x,z);return connectedNext?taperConnectedTerrainEnd(h,z,SHADOW_END_Z):h;};
 const group=new T.Group();group.name='Moonlit cliff ravine and refractive veil';group.userData.walkSurfaces=[];
 let disposed=false,requested=false,model=null,loading=false,elapsed=0,previous=0,finished=false,rockRoot=null,link=null;
 const materials=[],geometries=[],textures=[],loader=new T.TextureLoader(),gltf=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 function tex(name){const t=loader.load('/assets/secret-pilgrimage-2475/materials/'+name+'.jpg');t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;textures.push(t);return t;}
 function mat(name,col,roughness=.82,extra={}){const m=new T.MeshStandardMaterial({map:tex(name),color:col,roughness,side:T.DoubleSide,...extra});materials.push(m);return m;}
 function basic(col,extra={}){const m=new T.MeshStandardMaterial({color:col,...extra});materials.push(m);return m;}
 function mesh(g,m){geometries.push(g);const o=new T.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;group.add(o);return o;}
 const cliff=mat('shadow-rock',0xe0e8f1),road=mat('shadow-path',0xd6e2ed,.64),river=mat('water-river',0xb4cddd,.37,{metalness:.15});
 const span=secretTerrainSpan(SHADOW_START_Z,SHADOW_END_Z,{entryBackdrop:standaloneBackdrop?8:0,exitBackdrop:standaloneBackdrop?8:0});
 const terrain=new T.PlaneGeometry(45,span.length,124,Math.max(72,Math.ceil(span.length*3)));terrain.rotateX(-Math.PI/2);
 for(let i=0;i<terrain.attributes.position.count;i++){const p=terrain.attributes.position,x=p.getX(i)-9,z=p.getZ(i)+span.centerZ;p.setXYZ(i,x,floorAt(x,z),z);terrain.attributes.uv.setXY(i,x/1.9,z/1.9);}terrain.computeVertexNormals();const ground=mesh(terrain,cliff);ground.castShadow=false;group.userData.walkSurfaces.push(ground);
 // Narrow natural ledge carved in the cliff line, not a separate platform.
 const vs=[],uv=[],ix=[],steps=150;
 for(let i=0;i<=steps;i++){const z=-94-24*i/steps,c=pathCenterAt(z),w=1.52+.10*Math.sin(z*.8);for(const s of [-1,1]){const x=c+s*w;vs.push(x,floorAt(x,z)+.025,z);uv.push(x/1.65,z/1.65);}if(i){const k=i*2;ix.push(k-2,k-1,k+1,k-2,k+1,k);}}
 const ribbon=new T.BufferGeometry();ribbon.setAttribute('position',new T.Float32BufferAttribute(vs,3));ribbon.setAttribute('uv',new T.Float32BufferAttribute(uv,2));ribbon.setIndex(ix);ribbon.computeVertexNormals();const ledge=mesh(ribbon,road);ledge.castShadow=false;group.userData.walkSurfaces.push(ledge);
 const riverGeo=new T.PlaneGeometry(6,24,32,110);riverGeo.rotateX(-Math.PI/2);
 for(let i=0;i<riverGeo.attributes.position.count;i++){const p=riverGeo.attributes.position,z=p.getZ(i)-106,c=pathCenterAt(z),x=p.getX(i)+c+5.1;p.setXYZ(i,x,-1.62+.03*Math.sin(z*2+x*1.1),z);riverGeo.attributes.uv.setXY(i,x/2,z/2);}
 riverGeo.computeVertexNormals();mesh(riverGeo,river).castShadow=false;
 // Natural arches span the ravine from jagged supports high above the river.
 function rockArch(z,cx,width,height){
  // Rounded irregular geological arch with correctly wrapped longitudinal
  // and circumference UVs, rather than box-ring sides with degenerate UVs.
  const points=[];for(let j=0;j<=40;j++){const a=j*Math.PI/40,r=1+.045*Math.sin(j*.8);points.push(new T.Vector3(cx+width*.5*Math.cos(a)*r,-2.12+height*Math.sin(a)*r,z+.17*Math.sin(j*.46)));}
  const curve=new T.CatmullRomCurve3(points),geo=new T.TubeGeometry(curve,76,.54,14,false),p=geo.attributes.position,uv=geo.attributes.uv,base=new T.Vector3();
  for(let i=0;i<p.count;i++){const u=uv.getX(i),v=uv.getY(i);curve.getPointAt(u,base);const scale=1+.13*Math.sin(u*37+v*21)+.045*Math.cos(u*81-v*19);p.setXYZ(i,base.x+(p.getX(i)-base.x)*scale,base.y+(p.getY(i)-base.y)*scale,base.z+(p.getZ(i)-base.z)*scale);uv.setXY(i,u*7.2,v*1.65);}
  geo.computeVertexNormals();const o=mesh(geo,cliff);return o;
 }
 rockArch(-110,pathCenterAt(-110)+7.7,8.3,4.8);rockArch(-116,pathCenterAt(-116)+8.0,8.8,5.1);
 // Authored volumetric stone sculptures along the natural bank.
 function requestRocks(){if(requested)return;requested=true;gltf.load('/assets/authored-natural-base-3d/grounded-compact/moss-rock.glb',f=>{
  if(disposed)return;rockRoot=f.scene;rockRoot.traverse(o=>{if(o.isMesh){if(!o.geometry.attributes.normal)o.geometry.computeVertexNormals();o.material=cliff;o.castShadow=true;o.receiveShadow=true;}});
  const b=new T.Box3().setFromObject(rockRoot),sz=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());
  for(let i=0;i<31;i++){const z=-95-i*.71,sgn=i%3===0?1:-1,nearGate=Math.abs(z+105)<3.0,x=pathCenterAt(z)+sgn*((nearGate?4.0:3.4)+.6*Math.cos(i)),w=nearGate?1.2+(i%3)*.22:1.1+(i%5)*.40,s=w/Math.max(sz.x,sz.z),o=new T.Group(),clone=rockRoot.clone(true);clone.scale.multiplyScalar(s);clone.position.set(-c.x*s,-b.min.y*s,-c.z*s);o.position.set(x,floorAt(x,z)-.08,z);o.rotation.y=i*.7;o.add(clone);group.add(o);}
 });}
 // Spectral distortion produced by mineral surfaces in the narrow opening.
 // Its silhouette feathers naturally to the rocky edges; it is not a box.
 const veilGeo=new T.PlaneGeometry(4.05,3.65,32,29),vp=veilGeo.attributes.position;
 const gateX=pathCenterAt(SHADOW_GATE_Z);
 for(let i=0;i<vp.count;i++){const x=vp.getX(i),y=vp.getY(i);vp.setXYZ(i,gateX+x,y+1.56,SHADOW_GATE_Z+.18*Math.sin(x*2.9+y*.83)+.10*Math.sin(y*4.2));}
 veilGeo.computeVertexNormals();geometries.push(veilGeo);
 const uniforms={uTime:{value:0},uProgress:{value:0},uSource:{value:0}};
 const veilMat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`varying vec2 vUv;uniform float uTime,uProgress,uSource;void main(){
   float edge=smoothstep(0.0,.16,vUv.x)*smoothstep(0.0,.16,1.0-vUv.x)*smoothstep(0.0,.12,vUv.y)*smoothstep(0.0,.20,1.0-vUv.y);
   float w=sin(vUv.x*16.0+vUv.y*7.0+uTime*.8)+.6*sin(vUv.y*13.0-vUv.x*7.0-uTime*.5);
   float h=fract(vUv.x*.38+vUv.y*.19+w*.10+uTime*.026+uProgress*.53);
   vec3 spectral=.49+.49*cos(6.28318*(h+vec3(.0,.33,.67)));
   float bands=.12+.27*pow(abs(sin(vUv.x*19.0+vUv.y*10.0+w*.72)),4.5);
   float dd=(vUv.x-uSource)*5.0;float pulse=exp(-dd*dd)*uProgress;
   vec3 soft=mix(vec3(.54,.68,.82),spectral,.48);vec3 col=mix(soft,vec3(.20,.24,.37),pulse*.66);
   float opacity=edge*bands*(1.0-uProgress)*(.68+.32*sin(vUv.y*3.14159));
   gl_FragColor=vec4(col,opacity);}`});materials.push(veilMat);
 const veil=new T.Mesh(veilGeo,veilMat);group.add(veil);
 // A second soft, displaced layer gives depth to the atmospheric refraction.
 const veil2=new T.Mesh(veilGeo,veilMat);veil2.position.z=-.22;veil2.scale.y=.98;group.add(veil2);
 const mineralMat=basic(0x40587c,{metalness:.54,roughness:.29,emissive:0x101d3b,emissiveIntensity:.26});
 for(const side of [-1,1])for(let j=0;j<5;j++){const n=mesh(new T.OctahedronGeometry(.18+j*.04,0),mineralMat);n.position.set(gateX+side*(1.80+.12*j),.16+.17*j,SHADOW_GATE_Z+.15*Math.sin(j));n.scale.set(.72,1.5+.3*j,.55);n.rotation.set(.23*j,.51*j,.35*side);}
 const localMoon=new T.PointLight(0xa7c9ff,5.5,11,1.5);localMoon.position.set(gateX+2.5,3.9,-106.2);group.add(localMoon);
 const reflectionLight=new T.PointLight(0x8477e3,0,4.8,1.6);group.add(reflectionLight);
 const linkMat=new T.MeshBasicMaterial({color:0x8379d4,transparent:true,opacity:.65,depthWrite:false,toneMapped:false});materials.push(linkMat);
 const box=new T.Box3(),origin=new T.Vector3();
 function summon(){loading=true;loadArtModel(T,'mother','C03','Leggendaria').then(a=>{loading=false;if(disposed){a?.dispose();return;}if(!a){control.current.onFailure?.('C03');return;}model=a;box.setFromObject(a.group);const sz=box.getSize(new T.Vector3()),c=box.getCenter(new T.Vector3()),s=2.05/Math.max(.01,sz.x,sz.z);a.group.scale.multiplyScalar(s);const x=pathCenterAt(-103.8)+1.10,z=-103.6;a.group.position.set(x-c.x*s,floorAt(x,z)-box.min.y*s+.05,z-c.z*s);a.group.rotation.y=Math.PI;group.add(a.group);elapsed=0;finished=false;triggerExplorationCue('reflection',{playSound});}).catch(()=>{loading=false;control.current.onFailure?.('C03');});}
 function update(time,pos){
  const dt=previous?Math.min(.18,Math.max(0,time-previous)):.016;previous=time;const c=control.current,active=c.cue==='C03',passed=c.passed.includes('C03');
  requestRocks();river.map.offset.y=-time*.09;river.map.offset.x=.025*Math.sin(time*.3);
  if(active&&!model&&!loading)summon();if(active&&model){elapsed+=dt;model.update(time);}
  const progress=passed?1:active&&model?ease(clamp((elapsed-.5)/2.55,0,1)):0;
  uniforms.uTime.value=time;uniforms.uProgress.value=progress;uniforms.uSource.value=progress;
  veil.visible=veil2.visible=progress<.995;
  const activeReflection=active&&model&&elapsed>.25&&elapsed<3.1;
  reflectionLight.intensity=activeReflection?5.2*(.6+.4*Math.sin(elapsed*4.5)**2):0;
  if(activeReflection){box.setFromObject(model.group).getCenter(origin);group.worldToLocal(origin);origin.y=Math.max(.7,origin.y+.20);reflectionLight.position.copy(origin);
   if(!link){const target=new T.Vector3(gateX,1.45,SHADOW_GATE_Z),mid=origin.clone().lerp(target,.55);mid.y+=.42;link=new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(origin.clone(),mid,target),22,.048,7,false),linkMat);group.add(link);}
   link.visible=true;linkMat.opacity=.36+.30*Math.sin(elapsed*5)**2;
  }else if(link)link.visible=false;
  if(active&&model&&elapsed>=3.25&&!finished){finished=true;c.onComplete?.('C03');}
  if(!active&&model){model.group.removeFromParent();model.dispose();model=null;}
  c.onShadowState?.({progress,motherVisible:!!model});group.userData.progress=progress;group.userData.motherVisible=!!model;
 }
 return {group,update,dispose(){disposed=true;model?.dispose();link?.geometry.dispose();if(rockRoot){const gs=new Set();rockRoot.traverse(o=>{if(o.geometry)gs.add(o.geometry);});gs.forEach(g=>g.dispose());}geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());group.clear();}};
}
