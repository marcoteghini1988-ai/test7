// Stage 5: frozen mountain road. The route is a natural icy slope with
// layered ice and icicles; thermal C01 melts the actual surface, exposing
// its wet stone path. The avatar never rides the machine.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {loadArtModel} from '../fleet3dArtModels.js';
import {triggerExplorationCue} from './explorationAudio.js';
import {playSound} from '../audio.js';
import {pathCenterAt} from './secretPilgrimageLayout.js';
import {secretTerrainSpan,taperConnectedTerrainEnd} from './secretPilgrimageStreaming.js';
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const ease=n=>n*n*(3-2*n);
export const ICE_START_Z=-72,ICE_GATE_Z=-82,ICE_END_Z=-94;
export const ICE_PATCH={start:-81.6,end:-87.0};
export function iceMountainFloor(x,z){
 const cz=clamp(z,ICE_END_Z,ICE_START_Z),c=pathCenterAt(cz),d=Math.abs(x-c);
 const progress=clamp((ICE_START_Z-z)/(ICE_START_Z-ICE_END_Z),0,1);
 const trail=.26*Math.sin(Math.PI*progress)**2-.14;
 const shoulder=clamp((d-2.1)/4.6,0,1)*(.9+2.1*Math.pow(Math.cos(x*.47+z*.53),2));
 const river=clamp((c-x-2.25)/1.5,0,1)*Math.exp(-Math.pow((z+85.0)/6.6,6));
 const rocky=shoulder*(1-.75*river)-1.18*river;
 return trail+rocky*clamp((ICE_START_Z-z)/2,0,1);
}
export function icePatchHalfWidth(z){
 if(z>ICE_PATCH.start||z<ICE_PATCH.end)return 0;
 const t=(ICE_PATCH.start-z)/(ICE_PATCH.start-ICE_PATCH.end);
 return 2.25*Math.sin(Math.PI*clamp(t,0,1))**.18*(.96+.07*Math.sin(z*2.1)+.05*Math.cos(z*4.6));
}
export function icePatchHeight(x,z){
 const width=icePatchHalfWidth(z);if(width<.001)return 0;
 const d=Math.abs(x-pathCenterAt(z));if(d>width)return 0;
 const length=(ICE_PATCH.start-z)/(ICE_PATCH.start-ICE_PATCH.end);
 const cap=Math.sin(Math.PI*clamp(length,0,1))**.46;
 const edge=ease(clamp((width-d)/.27,0,1));
 return cap*(.16+.16*Math.cos(x*1.3+z*.83)**2)*(1-.12*d)*edge;
}
export function createIcyMountain(T,control,{standaloneBackdrop=false,connectedNext=false}={}){
 const floorAt=(x,z)=>{const h=iceMountainFloor(x,z);return connectedNext?taperConnectedTerrainEnd(h,z,ICE_END_Z):h;};
 const group=new T.Group();group.name='Frozen mountain road, snow cliffs and thawing ice';group.userData.walkSurfaces=[];
 let disposed=false,sourceModel=null,loading=false,requested=false,elapsed=0,previous=0,finished=false,lastQ=-1,rockRoot=null;
 const materials=[],geometries=[],textures=[],loader=new T.TextureLoader(),gltf=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 function tex(name,normal=false){const t=loader.load('/assets/secret-pilgrimage-2475/materials/'+name+(normal?'-normal.png':'.jpg'));t.colorSpace=normal?T.NoColorSpace:T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;textures.push(t);return t;}
 function mat(name,color,roughness=.8,normal=true,extra={}){const m=new T.MeshStandardMaterial({map:tex(name),normalMap:normal?tex(name,true):null,normalScale:new T.Vector2(.6,.6),color,roughness,side:T.DoubleSide,...extra});materials.push(m);return m;}
 function basic(c,extra={}){const m=new T.MeshStandardMaterial({color:c,...extra});materials.push(m);return m;}
 function mesh(g,m){geometries.push(g);const o=new T.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;group.add(o);return o;}
 const snow=mat('snow-rock',0xe9f3f7,.9,false),wet=mat('snow-path',0xadb7b8,.54,false),ice=mat('ice',0xe2eef2,.34,true,{metalness:.05,transparent:true,opacity:.94,vertexColors:true,depthWrite:false}),riverIce=mat('ice',0x8fc4db,.27,true,{metalness:.11}),icicleMat=mat('ice',0xbaddec,.19,true,{metalness:.06,transparent:true,opacity:.86});
 const span=secretTerrainSpan(ICE_START_Z,ICE_END_Z,{entryBackdrop:standaloneBackdrop?8:0,exitBackdrop:standaloneBackdrop||!connectedNext?8:0});
 const terrain=new T.PlaneGeometry(43,span.length,118,Math.max(66,Math.ceil(span.length*3)));terrain.rotateX(-Math.PI/2);const pa=terrain.attributes.position;
 for(let i=0;i<pa.count;i++){const x=pa.getX(i)+7,z=pa.getZ(i)+span.centerZ;pa.setXYZ(i,x,floorAt(x,z),z);terrain.attributes.uv.setXY(i,x/2.0,z/2.0);}terrain.computeVertexNormals();const land=mesh(terrain,snow);land.castShadow=false;group.userData.walkSurfaces.push(land);
 function ribbon(start,end,width,calcY,m,n=120){const vs=[],uv=[],ix=[];for(let i=0;i<=n;i++){const z=start+(end-start)*i/n,c=pathCenterAt(z),w=width*.5*(.98+.05*Math.sin(z*.67));for(const s of [-1,1]){const x=c+s*w;vs.push(x,calcY(x,z),z);uv.push(x/1.8,z/1.8);}if(i){const k=2*i;ix.push(k-2,k-1,k+1,k-2,k+1,k);}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return mesh(g,m);}
 const trail=ribbon(-72,-94,3.4,(x,z)=>floorAt(x,z)+.026,wet);group.userData.walkSurfaces.push(trail);
 // Frozen stream beside the actual road: a broad channel following the slope.
 const poolGeo=new T.PlaneGeometry(4.5,15,24,70);poolGeo.rotateX(-Math.PI/2);
 for(let i=0;i<poolGeo.attributes.position.count;i++){const p=poolGeo.attributes.position,z=p.getZ(i)-85,c=pathCenterAt(clamp(z,-94,-72));const x=p.getX(i)+c-4.6;p.setXYZ(i,x,-.58+.025*Math.sin(x*2.2+z),z);poolGeo.attributes.uv.setXY(i,x/1.6,z/1.6);}poolGeo.computeVertexNormals();mesh(poolGeo,riverIce).castShadow=false;
 // True uneven ice surface overlays the road, not an obstacle block.
 const iceGeo=new T.PlaneGeometry(4.25,ICE_PATCH.start-ICE_PATCH.end,28,48);iceGeo.rotateX(-Math.PI/2);
 const ip=iceGeo.attributes.position,heights=[],bases=[],colors=[];
 for(let i=0;i<ip.count;i++){
  const u=ip.getX(i)/2.125,z=ip.getZ(i)+(ICE_PATCH.start+ICE_PATCH.end)*.5,t=(ICE_PATCH.start-z)/(ICE_PATCH.start-ICE_PATCH.end),x=u*icePatchHalfWidth(z)+pathCenterAt(z),base=floorAt(x,z)+.029,h=icePatchHeight(x,z);
  const fade=ease(clamp((1-Math.abs(u))/.18,0,1))*ease(clamp(t/.09,0,1))*ease(clamp((1-t)/.09,0,1));
  ip.setXYZ(i,x,base+h,z);iceGeo.attributes.uv.setXY(i,x/1.35,z/1.35);colors.push(1,1,1,fade);bases[i]=base;heights[i]=h;
 }
 iceGeo.setAttribute('color',new T.Float32BufferAttribute(colors,4));iceGeo.computeVertexNormals();const iceRoad=mesh(iceGeo,ice);
 // Permanent irregular frost patches at the road banks blend the hazardous
 // ice into the frozen landscape instead of isolating a rectangular decal.
 const frost=mat('ice',0xd6e9ef,.39,true,{transparent:true,opacity:.72,vertexColors:true,depthWrite:false});
 for(let i=0;i<12;i++){
  const z=-77.9-i*.93,side=i%2?-1:1,cx=pathCenterAt(z)+side*(2.25+.28*Math.sin(i)),rx=.46+.18*(i%3),rz=.58+.19*(i%4),verts=[cx,floorAt(cx,z)+.036,z],uvs=[cx/1.4,z/1.4],cols=[1,1,1,.65],ids=[],n=18;
  for(let k=0;k<n;k++){const a=k*2*Math.PI/n,r=.87+.13*Math.sin(k*2.37+i),x=cx+rx*Math.cos(a)*r,zz=z+rz*Math.sin(a)*r;verts.push(x,floorAt(x,zz)+.038,zz);uvs.push(x/1.4,zz/1.4);cols.push(1,1,1,0);ids.push(0,1+k,1+(k+1)%n);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setAttribute('color',new T.Float32BufferAttribute(cols,4));g.setIndex(ids);g.computeVertexNormals();const o=mesh(g,frost);o.castShadow=false;
 }
 // Actual irregular icicle formations hang from natural side ledges.
 function icicleForm(length,rad,seed){const vs=[],uv=[],ix=[],rings=10,facets=11;for(let j=0;j<=rings;j++){const t=j/rings,r=rad*Math.pow(1-t,.88)*(1+.1*Math.sin(seed+j*.75))+.006;for(let k=0;k<facets;k++){const a=k*2*Math.PI/facets;vs.push(Math.cos(a)*r+.05*t*Math.sin(seed),-length*t,Math.sin(a)*r);uv.push(k/facets,t);}}for(let j=0;j<rings;j++)for(let k=0;k<facets;k++){const a=j*facets+k,b=j*facets+(k+1)%facets;ix.push(a,b,a+facets,b,b+facets,a+facets);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;}
 for(let i=0;i<35;i++){const z=-73.5-i*.54,side=i%3===0?-1:1,x=pathCenterAt(z)+side*(3.15+.4*Math.sin(i));const o=mesh(icicleForm(.45+(i%5)*.2,.075+(i%4)*.035,i),icicleMat);o.position.set(x,floorAt(x,z)+.85+.12*(i%3),z);o.rotation.z=.12*Math.sin(i);}
 // Individually authored natural rock sculptures retain real volume; use the
 // authored snowy material, with UV texture rather than palette colouring.
 function requestRocks(){if(requested)return;requested=true;gltf.load('/assets/authored-natural-base-3d/grounded-compact/moss-rock.glb',f=>{
  if(disposed)return;rockRoot=f.scene;
  rockRoot.traverse(o=>{if(o.isMesh){if(!o.geometry.attributes.normal)o.geometry.computeVertexNormals();o.material=snow;o.castShadow=true;o.receiveShadow=true;}});
  const b=new T.Box3().setFromObject(rockRoot),sz=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());
  for(let i=0;i<29;i++){const z=-73-i*.72,sgn=i%2?-1:1,x=pathCenterAt(z)+sgn*(3.3+.7*Math.sin(i*.8)**2),w=1.0+(i%6)*.57,s=w/Math.max(sz.x,sz.z),o=new T.Group(),clone=rockRoot.clone(true);clone.scale.multiplyScalar(s);clone.position.set(-c.x*s,-b.min.y*s,-c.z*s);o.position.set(x,floorAt(x,z)-.15,z);o.rotation.y=i*.84;o.add(clone);group.add(o);}
 });}
 // Warm light originates at C01's actual geometry and warms the ice, rather
 // than a generic painted object or global scene illumination.
 const heat=new T.SpotLight(0xffc478,0,8.3,Math.PI/4,.7,1.3),heatTarget=new T.Object3D();heat.target=heatTarget;group.add(heat,heatTarget);
 const glow=new T.PointLight(0xffad57,0,4.2,1.35);group.add(glow);
 const vapourTex=loader.load('/assets/secret-pilgrimage-2475/effects/geothermal-vapour.webp');vapourTex.colorSpace=T.SRGBColorSpace;textures.push(vapourTex);
 const vapourMat=new T.MeshBasicMaterial({map:vapourTex,color:0xe6f0f3,transparent:true,opacity:.6,depthWrite:false,side:T.DoubleSide,toneMapped:false});materials.push(vapourMat);
 const steamGeo=new T.PlaneGeometry(.8,1.1);geometries.push(steamGeo);const steam=new T.InstancedMesh(steamGeo,vapourMat,42);steam.frustumCulled=false;steam.instanceMatrix.setUsage(T.DynamicDrawUsage);steam.visible=false;group.add(steam);const dummy=new T.Object3D();
 const runoff=basic(0x88c0d0,{roughness:.22,metalness:.19,transparent:true,opacity:.65,side:T.DoubleSide});
 const waterGreen=ribbon(-82,-87,1.05,(x,z)=>floorAt(x,z)+.038,runoff,55);waterGreen.visible=false;waterGreen.castShadow=false;
 const box=new T.Box3(),origin=new T.Vector3();
 function summon(){loading=true;loadArtModel(T,'mother','C01','Leggendaria').then(a=>{loading=false;if(disposed){a?.dispose();return;}if(!a){control.current.onFailure?.('C01');return;}sourceModel=a;box.setFromObject(a.group);const sz=box.getSize(new T.Vector3()),c=box.getCenter(new T.Vector3()),s=2.05/Math.max(.01,sz.x,sz.z);a.group.scale.multiplyScalar(s);const x=pathCenterAt(-80.8)+1.17,z=-80.6;a.group.position.set(x-c.x*s,floorAt(x,z)-box.min.y*s+.05,z-c.z*s);a.group.rotation.y=Math.PI;group.add(a.group);elapsed=0;finished=false;triggerExplorationCue('thaw',{playSound});}).catch(()=>{loading=false;control.current.onFailure?.('C01');});}
 function update(time,pos){
  const dt=previous?Math.min(.18,Math.max(0,time-previous)):.016;previous=time;const c=control.current,active=c.cue==='C01',passed=c.passed.includes('C01');
  requestRocks();if(active&&!sourceModel&&!loading)summon();if(active&&sourceModel){elapsed+=dt;sourceModel.update(time);}
  const q=passed?1:active&&sourceModel?ease(clamp((elapsed-.55)/2.6,0,1)):0;
  // Actual ice thickness visibly reduces into the underlying wet road.
  if(Math.abs(q-lastQ)>.001){lastQ=q;for(let i=0;i<ip.count;i++)ip.setY(i,bases[i]+heights[i]*(1-q));ip.needsUpdate=true;iceGeo.computeVertexNormals();}
  iceRoad.visible=q<.99;ice.opacity=.94-.67*q;waterGreen.visible=q>.33&&!passed;runoff.opacity=.3+.4*q;
  steam.visible=active&&!!sourceModel&&elapsed>.65&&elapsed<3.4;
  if(steam.visible){for(let i=0;i<steam.count;i++){const z=-82-(i%14)*.30,x=pathCenterAt(z)+.9*Math.sin(i*1.8),t=(time*.55+i*.137)%1;dummy.position.set(x+.18*Math.sin(i+t*3),floorAt(x,z)+.16+1.4*t,z);dummy.rotation.set(0,.15*Math.sin(i),0);dummy.scale.set(.7+.8*t,.7+1.1*t,1);dummy.updateMatrix();steam.setMatrixAt(i,dummy.matrix);}steam.instanceMatrix.needsUpdate=true;}
  const warming=active&&!!sourceModel&&elapsed>.2&&elapsed<3.4;heat.intensity=warming?34*(1-.4*q):0;glow.intensity=warming?7.5:0;
  if(warming){box.setFromObject(sourceModel.group).getCenter(origin);group.worldToLocal(origin);origin.y=Math.max(.75,origin.y+.25);heat.position.copy(origin);glow.position.copy(origin);heatTarget.position.set(pathCenterAt(-84),floorAt(pathCenterAt(-84),-84),-84);}
  if(active&&sourceModel&&elapsed>=3.35&&!finished){finished=true;c.onComplete?.('C01');}
  if(!active&&sourceModel){sourceModel.group.removeFromParent();sourceModel.dispose();sourceModel=null;}
  c.onIceState?.({progress:q,motherVisible:!!sourceModel});group.userData.progress=q;group.userData.motherVisible=!!sourceModel;
 }
 return {group,update,dispose(){disposed=true;sourceModel?.dispose();if(rockRoot){const geos=new Set();rockRoot.traverse(o=>{if(o.geometry)geos.add(o.geometry);});geos.forEach(g=>g.dispose());}geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());group.clear();}};
}
