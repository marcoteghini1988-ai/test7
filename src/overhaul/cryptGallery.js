import {inks,energized,fittings} from './cryptRecess.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

import {prepareMachineSurface,officialMachineModelPath} from './officialMachineModels.js';
import {nativeMotherRarity} from '../fleetNext/shipRarity.js';

const base=import.meta.env.BASE_URL;
const root=base+'world2475/assets/';
const step=Math.PI/5;
const tau=Math.PI*2;
function dispose(group,full=false){
 const used=new Set();
 group.traverse(o=>{if(o.geometry)used.add(o.geometry);for(const m of [].concat(o.material||[])){used.add(m);if(m.map)used.add(m.map);if(full)for(const t of Object.values(m))if(t?.isTexture)used.add(t)}});
 used.forEach(o=>o.dispose());
}
// Radial joints and changing patina are continuous across the ten bays.
function marble(ring){
 const c=document.createElement('canvas');c.width=c.height=1536;
 const ctx=c.getContext('2d');ctx.translate(768,768);
 const fill=ctx.createRadialGradient(0,0,0,0,0,768);
 ['#25272a','#706659','#4d4946','#776e66','#312e2f'].forEach((v,i)=>fill.addColorStop(i/4,v));
 ctx.fillStyle=fill;ctx.fillRect(-768,-768,1536,1536);
 function line(x,y,r,w,col){
  ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke();
 }
 for(let i=0;i<80;i++){
  ctx.fillStyle='#100f10';ctx.fillRect(0,90,1.5,680);
  ctx.fillStyle='#baac96';ctx.fillRect(1.5,90,1,680);ctx.rotate(tau/80);
 }
 for(let i=1;i<=12;i++){line(0,0,i*64,2,'#141415');line(0,0,i*64+2,1,'#cac2ae')}
 for(const r of ring?[96,182,280,352,614,672]:[100,306,400,468,662]){
  line(0,0,r,14,'#221f1d');line(0,0,r,10,'#ac7944');line(0,0,r,5,'#533627');line(0,0,r+4,2,'#fee1a6');
 }
 for(let i=0;i<10;i++){
  const y=ring?485:552;
  ctx.save();ctx.translate(0,y);
  const shade=ctx.createRadialGradient(0,0,30,0,0,163);
  shade.addColorStop(0,'#050609');shade.addColorStop(.6,'#070708da');shade.addColorStop(1,'#05060900');
  ctx.fillStyle=shade;ctx.fillRect(-168,-168,336,336);ctx.restore();ctx.rotate(step);
 }
 const d=ctx.getImageData(0,0,1536,1536);let seed=17;
 for(let i=0;i<d.data.length;i+=4){
  seed=seed*16807%2147483647;
  const n=seed/2147483647*18-9;
  for(let k=0;k<3;k++)d.data[i+k]+=n;
 }
 ctx.putImageData(d,0,0);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map;
}
function batch(group){
 const buckets=new Map();
 for(const mesh of group.children){
  mesh.updateMatrix();const g=mesh.geometry.clone().applyMatrix4(mesh.matrix);
  if(!buckets.has(mesh.material))buckets.set(mesh.material,[]);
  buckets.get(mesh.material).push(g);
 }
 group.clear();
 for(const [m,parts] of buckets)group.add(new T.Mesh(mergeGeometries(parts),m));
}
export function gallery(canvas,ring,initial,fail,present){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.08,86);
 scene.background=new T.Color(0x151314);
 const hall=new T.Group();scene.add(hall);
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 const mat=(color,metalness=.1,roughness=.6)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide});
 const black=mat(0x26232a),brass=mat(0xcd9655,.38,.37),steel=mat(0x716259,.45,.33),dark=mat(0x443737),cream=mat(0xd8c4a0),stone=mat(0x897a69),ash=mat(0x5a514c);
 const lit=new T.MeshBasicMaterial({color:0xffdc95}),glass=new T.MeshBasicMaterial({color:0x84d3cf});
 const resources=[black,brass,steel,dark,cream,stone,ash,lit,glass];
 let stopped=false,dirty=true,frame=0,position=initial,zoom=0,current;
 // Wait only for the room surfaces. A failed image retains its material colour.
 const surfaces=new T.LoadingManager();
 let loaded=false,sized=false,firstFrame=null;
 surfaces.onLoad=()=>{loaded=true;dirty=true};
 const gl=renderer.getContext();
 const limestone=new T.TextureLoader(surfaces).load(root+'city-2475/materials/limestone.jpg',()=>{dirty=true});
 limestone.colorSpace=T.SRGBColorSpace;limestone.wrapS=limestone.wrapT=T.RepeatWrapping;limestone.repeat.set(1.4,1.6);
 for(const m of [stone,cream,ash,dark]){
  m.map=limestone;
  // Project limestone in physical units, including the unwrapped stelae.
  m.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
    vec3 p=vec3(position.x*length(modelMatrix[0].xyz),position.y*length(modelMatrix[1].xyz),position.z*length(modelMatrix[2].xyz));
    vMapUv=vec2(position.x*.09+position.z*.12+p.x*.15+p.z*.16,p.y*.29+position.z*.07);`);
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   diffuseColor.rgb*=clamp(1.8*diffuseColor.r+.93,.91,1.4);
   diffuseColor.rgb*=.88+.16*sin(vMapUv.x*93.+vMapUv.y*2.)*sin(vMapUv.y*141.+sin(vMapUv.x*26.));`);
  };
 }
 const floor=mat(0xffffff,.15,.48);floor.map=marble(ring);
 const unit=new T.BoxGeometry(),disc=new T.CylinderGeometry(1,1,1,72);
 function put(parent,geometry,m,x,y,z,w=1,h=1,d=1){
  const o=new T.Mesh(geometry,m);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o;
 }
 const box=(p,m,x,y,z,w,h,d)=>put(p,unit,m,x,y,z,w,h,d);
 const drum=(p,m,y,z,r,h)=>put(p,disc,m,0,y,z,r,h,r);
 const mount=(p,y=0,z=0)=>{const g=new T.Group();g.position.set(0,y,z);p.add(g);return g};
 const floorPlane=put(hall,new T.PlaneGeometry(54,54),floor,0,-2.55,0);floorPlane.rotation.x=-Math.PI/2;
 // The roof is supported by ten pairs of inclined fins. The light well
 // between the two rings illuminates the continuous stone apron below.
 const textures=new T.TextureLoader(surfaces);
 const materials=(import.meta.env.VITE_ASSET_ROOT||base+'assets/').replace(/assets\/?$/,'world2475/assets/city-2475/materials/');
 function finish(name,color,metal=.12){
  const m=mat(name==='bronze-trim'?0x886845:0x383b40,metal,.55);
  const tex=textures.load(materials+'museum-'+name+'.jpg',()=>{
   if(stopped){tex.dispose();return}
   m.color.setHex(color);m.map=tex;m.needsUpdate=true;dirty=true;
  });
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  return m;
 }
 const slate=finish('charcoal-stone',0xbecada);
 const panel=finish('engraved-wall',0xafa8a1);
 const bronze=finish('bronze-trim',0xdac4aa,.36);
 const sky=new T.HemisphereLight(0xffefdb,0x718099,.86);scene.add(sky);
 const main=new T.DirectionalLight(0xffedd2,2.2);main.position.set(-5,8,3);scene.add(main);
 const edge=new T.DirectionalLight(0x98edff,2.3);edge.position.set(3,6,-8);scene.add(edge);
 const lamp=new T.PointLight(0xffb56e,108,14);lamp.position.set(-4,4,-15);scene.add(lamp);
 const rim=new T.PointLight(0x8ffffa,169,17);rim.position.set(3,7,-18);scene.add(rim);
 scene.fog=new T.FogExp2(0x17263a,.017);
 const seam=(p,r,y,w,h,m)=>{
  const geo=new T.LatheGeometry([[r-w,y],[r+w,y],[r+w,y+h],[r-w,y+h],[r-w,y]].map(a=>new T.Vector2(...a)),120);
  return put(p,geo,m,0,0,0);
 };
 // Continuous steps and the two halves of the vault.
 // The well drops below the entry bridge. The annular gallery rises
 // independently of the machine sockets, which retain their actual dimensions.
 drum(hall,black,-2.8,0,28,.4);
 const radius=16.5, height=14.1;
 const span=radius/10, rise=height/7.65;
 seam(hall,10.6,-2.6,.42,2.65,slate);
 for(const y of [-2.26,-1.85,-.65,-.34])seam(hall,10.14,y,.06,.06,y===-1.85?lit:bronze);
 // Crown and radial tension members under the roof cap.
 drum(hall,steel,13.82,0,1.85,.44);
 drum(hall,glass,13.57,0,1.59,.09);
 seam(hall,1.42,13.44,.044,.17,bronze);
 seam(hall,.75,13.45,.048,.14,brass);
 drum(hall,slate,13.41,0,.59,.22);
 drum(hall,lit,13.28,0,.34,.05);
 seam(hall,1.74,13.52,.08,.12,brass);
 const pavement=mount(scene);
 for(let i=0;i<19;i++){
  const dz=15-i*1.55;
  for(let j=-1;j<=1;j++){
   const x=j*1.94;
   box(pavement,(i+j)%3===0?ash:slate,x,-.27,dz,1.925,.61,1.532);
   box(pavement,steel,x,.037,dz-.738,1.89,.008,.035);
  }
  for(const side of [-1,1]){
   box(pavement,bronze,side*2.76,.043,dz,.09,.02,1.54);
   box(pavement,stone,side*3.15,-.4,dz,.45,1.08,1.54);
   box(pavement,steel,side*3.16,.158,dz,.49,.055,1.54);
   box(pavement,lit,side*2.936,.162,dz,.039,.068,i%3===0?1.46:.14);
   if(i%3===0&&i<=18){
    box(pavement,slate,side*3.14,.5,dz,.52,.69,.79);
    box(pavement,brass,side*3.14,.84,dz,.56,.07,.8);
    box(pavement,lit,side*3.14,.64,dz+.4,.34,.09,.015);
    if(i<18)box(pavement,bronze,side*3.14,.47,dz-2.31,.16,.11,4.67);
   }
  }
 }
 for(let j=0;j<4;j++){
  box(pavement,ash,0,.075+j*.096,-10.67-j*.49,5.8,.093,.49);
  box(pavement,brass,0,.123+j*.096,-10.46-j*.49,5.8,.013,.056);
 }
 batch(pavement);
 for(const [r,y,w,h,m] of [[6.6,0,.15,.14,steel],[6.9,0,.24,.23,ash],[7.16,.22,.04,.04,lit],[7.34,0,.18,.36,stone],[10.3,0,2.8,.43,slate],[7.55,.39,.04,.05,brass],[12.92,.41,.03,.02,lit],[13.65,0,.55,.64,ash],[14.4,0,.55,.84,stone],[15.2,0,.55,1.08,black],[14,7.24,3,.6,slate],[11.1,7,.33,.3,steel],[10.76,7.03,.04,.06,lit],[10.88,6.91,.1,.08,brass],[9,7.65,1.9,.14,glass],[7.25,7.18,.36,.45,bronze],[7.5,7.12,.035,.1,lit],[6.89,7.08,.05,.12,brass],[4,7.47,3.1,.6,slate],[4.4,7.34,.23,.18,steel],[4.17,7.33,.022,.05,lit]])seam(hall,r*span,y>=5?y*rise:y,w*span,y>=5?h*rise:h,m);
 // Terrace joints catch the skylight behind the stations.
 for(const [r,y,w,h,m] of [[15.6,1.1,.38,.66,slate],[15.4,1.76,.4,.066,brass],[15.42,1.83,.33,.17,black],[15.58,2,.24,.042,lit],[15.76,2.05,.21,.23,steel],[15,5.77,1.18,.32,slate],[14,5.74,.22,.04,lit],[14.07,6.09,.33,.16,bronze],[13.92,6.25,.19,.12,black],[13.88,6.36,.16,.026,brass],[13.85,7.05,.21,.24,steel],[9.08,7.38,.07,.19,bronze],[10.25,7.35,.032,.24,steel],[7.9,7.28,.03,.34,brass]])seam(hall,r*span,y>=5?y*rise:y,w*span,y>=5?h*rise:h,m);
 for(const [r,y,w,h,m] of [[25.52,9.16,.29,.22,bronze],[25.53,9.42,.58,.24,slate],[25.34,9.65,.18,.068,lit]])seam(hall,r,y,w,h,m);
 const mist=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
  vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v; void main(){
    float x=v.x-.5;
    float k=pow(max(0.,1.-4.*x*x),2.)*pow(v.y,1.4);
    gl_FragColor=vec4(.38,.86,1.,k*(.38+.055*sin(x*85.)+.04*sin(x*51.)));
  }`
 });
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;
 const pen=shadowCanvas.getContext('2d'),mask=pen.createRadialGradient(64,64,2,64,64,64);
 mask.addColorStop(0,'#020306fa');mask.addColorStop(.57,'#030505c5');mask.addColorStop(1,'#03040800');pen.fillStyle=mask;pen.fillRect(0,0,128,128);
 const shadow=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false});
 const shadeAt=(p,y,z,w,d)=>{const s=put(p,new T.PlaneGeometry(w,d),shadow,0,y,z);s.rotation.x=-Math.PI/2;return s};
 // Deep radial masonry seams terminate at the brass threshold of each bay.
 const soot=mat(0x090b10),axis=new T.Vector3(0,0,1);
 const metals={brass,bronze,steel,slate,stone,copper:mat(0xb76e48,.47,.39),ivory:mat(0xe3dcc4,.09,.26)};
 const bays=[],z=-radius;
 const signatures=[
  'M160 13 L87 94 H128 L108 147 L189 62 H145 Z',
  'M38 127 L98 47 L122 65 L145 45 L218 127 M82 121 L121 80 L151 103 M118 38 L112 11 M140 32 L160 15',
  'M30 102 Q67 134 111 70 T219 51 Q159 41 162 88 Q169 125 220 113 M34 127 Q85 157 130 108',
  'M44 128 V28 H72 V60 H105 V18 H151 V60 H184 V28 H212 V128 H148 V100 A20 20 0 0 0 108 100 V128 Z',
  'M54 28 H202 V57 H155 V84 H101 V57 H54 Z M53 132 H203 M94 112 L126 94 L162 112',
  'M70 64 L120 14 L179 48 L164 117 L115 146 Z M120 14 L111 73 L115 146 M70 64 L111 73 L179 48',
  'M42 34 Q136 8 214 39 L77 69 L175 80 L100 101 L151 116 L115 139',
  'M125 12 L162 78 L125 144 L88 78 Z M80 37 L44 80 L80 126 M171 37 L207 80 L171 126',
  'M45 134 L68 38 H188 L211 134 M83 134 L100 70 H156 L173 134 M44 134 H215',
  'M58 36 H198 L128 128 Z M101 36 L128 78 L155 36'
 ];
 for(let i=0;i<10;i++){
  const bay=mount(hall);bay.rotation.y=-i*step;
  const solid=mount(bay),ready=mount(bay),pod=mount(bay,0,z),broken=mount(bay,0,z);
  const shade=shadeAt(bay,.83,z,5,3.8);
  bays.push({bay,ready,pod,broken,shade});
  const shell=mount(bay);shell.scale.set(span,rise,span);
  // Recessed ambulatory. Keep the far wall several metres behind the sockets.
  for(let j=-2;j<=2;j++){
   const a=j*step/5;
   for(const [r,w,m] of [[16.2,2.08,j===0?panel:slate],[16,.052,brass]]){
    const b=a+(m===brass?.0628:0);
    box(shell,m,-Math.sin(b)*r,4,-Math.cos(b)*r,w,7.4,.18).rotation.y=b;
   }
   box(shell,steel,-Math.sin(a)*9,7.43,-Math.cos(a)*9,.075,.24,3.85).rotation.y=a;
   for(let k=-1;k<2;k++){
    const b=a+k*step/15;
    box(shell,bronze,-Math.sin(b)*13.95,6.7,-Math.cos(b)*13.95,.062,.87,.12).rotation.y=b;
    if(Math.abs(b)>.124)box(shell,steel,-Math.sin(b)*15.1,1.39,-Math.cos(b)*15.1,.07,.8,.25).rotation.y=b;
   }
   if(j)box(shell,bronze,-Math.sin(a)*15.7,3.94,-Math.cos(a)*15.7,.12,3.58,.33).rotation.y=a;
   if(j)box(shell,lit,-Math.sin(a)*15.51,4.72,-Math.cos(a)*15.51,.04,1.8,.04).rotation.y=a;

  }
  // The larger radial ribs transfer the clerestory load to the paired piers.
  for(let j=-1;j<=1;j++){
   const a=j*step/3;
   box(shell,slate,-Math.sin(a)*3.8,7.36,-Math.cos(a)*3.8,.156,.23,5.9).rotation.y=a;
   box(shell,bronze,-Math.sin(a)*3.8,7.22,-Math.cos(a)*3.8,.079,.049,5.9).rotation.y=a;
  }
  // A masonry portal and two progressively darker arches set back from the stairs.
  const recess=mount(bay);
  box(recess,soot,0,5.53,-26.05,8.2,9.8,.2);
  for(let k=0;k<3;k++){
   const depth=-22.98-k*1.46,r=3.02-k*.42;
   const facing=k===0?stone:k===1?dark:soot;
   for(const side of [-1,1]){
    for(let row=0;row<6;row++)
     box(recess,facing,side*(r+.37),1.45+row*.84,depth,.74,.82,1.18);
    box(recess,k?steel:bronze,side*(r+.34),5.95,depth,1.03,.26,1.39);
    box(recess,k?black:slate,side*(r+.36),1.4,depth,1.1,1,1.47);
    box(recess,k?black:steel,side*(r-.025),3.48,depth,.11,5,1.14);
   }
   for(let n=0;n<19;n++){
    const a=(n-9)*Math.PI/19;
    const block=(m,rad,w,h,d,offset)=>box(recess,m,Math.sin(a)*rad,6.04+Math.cos(a)*rad,depth+offset,w,h,d).rotation.z=-a;
    block(k?facing:!n||n===18||n===9?bronze:stone,r+.38,r*.167,n===9?1.15:.79,1.2,0);
    block(k?black:bronze,r+.015,r*.17,.115,1.22,.02);
    if(!k)block(brass,r+.71,(r+.68)*.164,.055,.1,.61);
   }
  }
  for(const s of [-1,1]){
   // End each gallery guard rail against its pier, clear of the arch.
   for(const [h,m] of [[3.18,steel],[3.35,brass]])
    box(recess,m,s*5.32,h,-24.18,5.19,.13,.29).rotation.y=-s*.21;
   box(recess,slate,s*5.1,5,-24,3.9,8.6,.73);
   box(recess,bronze,s*6.33,5,-23.55,.16,8.8,.24);
   box(recess,lit,s*6.23,5,-23.51,.041,5.82,.14);
   for(let j=0;j<4;j++)box(recess,dark,s*1.75,2.47+j*1.4,-26,.14,1.25,.34);
  }
  fittings(i,(m,x,y,w,h,d,a,dz)=>box(recess,metals[m],x,y,-23.2+dz,w,h,d).rotation.z=a);
  batch(recess);

  // Each socket has its own insulated feed. The metal sleeve stays in
  // place during repairs, the recessed glass and socket share one circuit.
  const feed=mat(0x14191d,.1,.84);
  bays[i].feed=feed;bays[i].ink=new T.Color(inks[i]||0);
  for(const s of [-1,1]){
   const points=[[1.55,.64,-17.74],[2.8,.69,-19.45],[2.86,1.31,-22.05],[2.86,5.93,-22.05]];
   for(let j=1;j<points.length;j++){
    const vector=([x,y,z])=>new T.Vector3(s*x,y,z);
    const start=vector(points[j-1]),end=vector(points[j]),mid=start.clone().lerp(end,.5);
    const delta=end.clone().sub(start),length=delta.length();
    const casing=box(solid,steel,...mid.toArray(),.41,.34,length+.13);
    casing.quaternion.setFromUnitVectors(axis,delta.normalize());
    const strip=box(solid,feed,mid.x,mid.y+(j===3?0:.17),mid.z+(j===3?.17:0),.2,.064,length+.05);
    strip.quaternion.copy(casing.quaternion);
    for(let k=0;k<length;k+=1.13){
     const collar=start.clone().addScaledVector(delta,k);
     box(solid,bronze,...collar.toArray(),.5,.48,.12).quaternion.copy(casing.quaternion);
    }
   }
   box(solid,brass,s*2.86,5.96,-22.05,.5,.23,.54);
  }
  const gasket=put(ready,new T.RingGeometry(1.88,2.05,72),feed,0,.797,z);
  gasket.rotation.x=-Math.PI/2;
  drum(pod,black,.79,0,1.86,.012);
  // Each boundary has exactly one shared strut, inclined towards the oculus.
  const rib=mount(bay);rib.scale.set(span,rise,span);rib.rotation.y=step/2;
  for(const [x,r,w,m] of [[0,-13,.65,stone],[-.31,-12.7,.07,brass],[.31,-12.7,.07,brass],[0,-12.66,.048,lit],[0,-9.5,.48,bronze],[-.23,-9.21,.053,brass],[.23,-9.21,.053,brass]]){
   box(rib,m,x,3.93,r,w,7.56,.55).rotation.x=r<-11?-.13:.18;
  }
  for(const [y,w,d,h,m] of [[.74,.79,1.28,1.12,slate],[.27,.88,1.36,.095,bronze],[.36,.84,1.32,.058,steel],[1.32,.82,1.26,.065,brass],[1.4,.7,1.16,.1,steel],[6.91,.76,1.53,.15,brass],[7.13,.95,2.5,.32,slate],[7.31,1.13,3.22,.08,steel]]){
   box(rib,m,0,y,-9.5+(y-3.93)*.18,w,h,d);
  }
  box(rib,lit,0,.96,-9.38,.14,.29,.06);
  for(const side of [-1,1]){
   box(rib,bronze,.78*side,6.3,-9,.14,2.72,.25).rotation.z=-side*.55;
   box(rib,steel,.76*side,6.31,-8.86,.049,2.71,.05).rotation.z=-side*.55;
   for(let j=0;j<4;j++)box(rib,brass,.24*side,2.3+j*1.18,-9.5+(-1.63+j*1.18)*.18,.082,.085,.65);
  }
  batch(rib);batch(shell);
  const baseShadow=shadeAt(bay,.466,-15.73,4.1,4.6);
  baseShadow.position.x=-5.13;
  const footprint=shadeAt(bay,.455,-14,2.3,9.3);
  footprint.position.x=-3.96;footprint.rotation.order='YXZ';footprint.rotation.y=.39;
  for(let j=-5;j<=5;j++){
   const a=j*step/11;
   box(solid,steel,-Math.sin(a)*17,.44,-Math.cos(a)*17,.024,.018,8.7).rotation.y=a;
  }
  // Each landing is cut independently into the outer terrace.
  for(let j=0;j<5;j++){
   const r=20.25+j*.76;
   box(solid,j%2?stone:ash,0,.435+j*.13,-r,5.4,.22,.8);
   box(solid,brass,0,.525+j*.13,-r+.39,5.4,.04,.04);
  }
  for(const side of [-1,1]){
   box(solid,slate,side*2.92,.68,-21.82,.47,.8,4.08).rotation.x=.145;
   box(solid,lit,side*2.92,1.09,-21.82,.055,.018,4.05).rotation.x=.145;
   for(let k=0;k<5;k++){
    box(solid,k===2?lit:steel,side*(2.97+.1*k),.47,-16.55,.074,.048,2.28-.27*k);
   }
  }
  for(const [r,w,m] of [[2.78,.034,brass],[2.88,.016,steel],[3.03,.048,stone]]){
   const joint=put(bay,new T.RingGeometry(r-w,r+w,80),m,0,.459,z);
   joint.rotation.x=-Math.PI/2;
  }
  // Bolted inspection hatches and sacrificial edge plates follow the sockets.
  for(let j=0;j<20;j++){
   const a=j*tau/20;
   const radial=(m,r,y,w,h,d)=>box(solid,m,Math.sin(a)*r,y,z+Math.cos(a)*r,w,h,d).rotation.y=a;
   radial(j%2?slate:steel,2.55,.474,.72,.042,.28);
   radial(brass,2.56,.501,.074,.019,.075);
   if(j%5===0)radial(lit,2.73,.48,.35,.025,.035);
  }
  const plate=document.createElement('canvas');plate.width=512;plate.height=160;
  const ink=plate.getContext('2d');
  ink.fillStyle='#f6d29d';ink.textAlign='center';ink.font='bold 122px Georgia';
  ink.fillText(String(i+1).padStart(2,'0'),256,119);
  for(const x of [15,348])ink.fillRect(x,75,148,3);
  const numeral=new T.CanvasTexture(plate);numeral.colorSpace=T.SRGBColorSpace;
  put(bay,new T.PlaneGeometry(2.25,.67),new T.MeshBasicMaterial({map:numeral,transparent:true}),0,3.22,-25.8);
  // Engraved territorial relief, still legible from the inspection point.
  const crest=document.createElement('canvas');crest.width=512;crest.height=320;
  const ctx=crest.getContext('2d');ctx.scale(2,2);ctx.lineJoin='bevel';
  const path=new Path2D(signatures[i]);
  ctx.strokeStyle='#1e1813';ctx.lineWidth=13;ctx.stroke(path);
  ctx.translate(0,-2);ctx.lineWidth=7;ctx.strokeStyle='#ebc589';ctx.stroke(path);
  const tile=new T.CanvasTexture(crest);tile.colorSpace=T.SRGBColorSpace;
  put(bay,new T.PlaneGeometry(2.65,1.65),new T.MeshBasicMaterial({map:tile,transparent:true}),0,6.08,-25.82);
  const beam=put(bay,new T.PlaneGeometry(9,14),mist,0,7.3,-19.56);beam.rotation.z=-.22;beam.rotation.x=.18;
  shadeAt(bay,.445,z,6.3,6.1);
  // Interlocking sections sit almost flush with the apron.
  drum(solid,black,.46,z,2.35,.05);
  drum(solid,brass,.49,z,2.27,.028);
  drum(solid,black,.51,z,2.23,.04);
  for(let j=0;j<40;j++){
   const a=j*tau/40;
   box(solid,j%4?steel:feed,Math.sin(a)*2.31,.505,z+Math.cos(a)*2.31,.04,.015,.1).rotation.y=a;
  }
  drum(pod,steel,.59,0,2.14,.11);drum(pod,feed,.66,0,2.125,.075);
  drum(pod,slate,.735,0,2.13,.11);drum(pod,black,.795,0,1.64,.02);
  for(let j=0;j<10;j++){
   const a=j*step;
   box(pod,brass,Math.sin(a)*1.93,.8,Math.cos(a)*1.93,.75,.03,.045).rotation.y=a;
   box(ready,feed,Math.sin(a)*1.78,.81,z+Math.cos(a)*1.78,.28,.035,.07).rotation.y=a;
  }
  for(let j=0;j<27;j++){
   const a=j*2.38+i,k=(j*17%23)/11;
   put(broken,new T.DodecahedronGeometry(.65),[ash,slate,steel][j%3],Math.sin(a)*k,.59+(.41-k*.18)*(j%2),Math.cos(a)*k,.32+(j%4)*.19,.31,.69).rotation.set(.14*Math.cos(j),a,.42*Math.sin(j));
  }
  for(const group of [solid,broken,pod,ready])batch(group);
 }
 // Walk under the same raked lintel as the Home silhouette.
 const gate=mount(scene,0,12.5);
 for(const side of [-1,1]){
  box(gate,slate,side*3.84,3,0,4.4,7,1.45).rotation.z=side*.09;
  box(gate,bronze,side*1.72,3,.78,.34,7,.38).rotation.z=side*.09;
  box(gate,lit,side*1.59,3,.98,.046,6,.028).rotation.z=side*.09;
 }
 box(gate,slate,0,6.4,0,10,2,2);
 box(gate,lit,0,5.36,.79,3.22,.056,.08);
 batch(gate);
 const observer=new ResizeObserver(()=>{
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  renderer.setPixelRatio(Math.min(1.6,devicePixelRatio));renderer.setSize(w,h,false);
  camera.aspect=w/h;
  camera.fov=2*Math.atan(Math.max(ring?.64:.66,Math.min(ring?.98:.96,(ring?.55:.422)/camera.aspect)))*180/Math.PI;
  camera.setViewOffset(w,h,0,h*Math.min(.086,Math.max(0,camera.aspect-.65)*.18),w,h);
  camera.updateProjectionMatrix();sized=true;dirty=true;
  if(firstFrame){gl.deleteSync(firstFrame);firstFrame=null}
 });
 observer.observe(canvas);
 function machine(unit,station){
  const {motherId:id}=station.guardian;
  const rarity=station.motherRarity||nativeMotherRarity(id);
  const key=id+':'+rarity;
  if(unit.modelKey!==key){
   if(unit.model){unit.bay.remove(unit.model);dispose(unit.model,unit.model.userData.ram);unit.model=null;}
   unit.modelKey=key;unit.error=false;unit.loading=false;
  }
  if(unit.loading||unit.model||unit.error)return;
  const url=officialMachineModelPath('mother',id,rarity,base+'assets');
  if(!url){unit.error=true;dirty=true;return}
  unit.loading=true;
  loader.load(url,g=>{
   if(stopped||unit.modelKey!==key){dispose(g.scene,id==='N00');return}
   const model=g.scene;
   prepareMachineSurface(model,url);

   model.updateMatrixWorld(true);model.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update()});
   const box=new T.Box3().setFromObject(model,true),sz=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
   const k=(ring?4.25:4)/(['E01','E02'].includes(id)?sz.x:Math.max(sz.x,sz.y,sz.z));
   model.scale.multiplyScalar(k);model.position.set(-center.x*k,(.88)-box.min.y*k,z-center.z*k);
   if(['E02','N00','L-GRAVITY'].includes(id)){
    // Rotate the true model about its own centre rather than moving the whole hall.
    const pivot=new T.Group();pivot.position.set(0,.88-box.min.y*k,z);
    model.position.set(-center.x*k,0,-center.z*k);pivot.add(model);unit.bay.add(pivot);pivot.userData.ram=id==='N00';unit.model=pivot;
   }else{unit.bay.add(model);unit.model=model;}
   unit.loading=false;dirty=true;
  },undefined,()=>{if(unit.modelKey===key){unit.error=true;unit.loading=false;dirty=true}});
 }
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let entered,previous;
 function draw(now){
  frame=requestAnimationFrame(draw);
  if(!dirty||!current||!loaded||!sized||gl.isContextLost())return;
  // Compile and draw under the live facade. Start the walk on the first
  // visible frame, never while the GPU is still preparing the entrance.
  if(firstFrame){
   const status=gl.clientWaitSync(firstFrame,0,0);
   if(status===gl.TIMEOUT_EXPIRED)return;
   gl.deleteSync(firstFrame);firstFrame=null;
   if(status===gl.WAIT_FAILED){fail();return}
   entered=now;
  }
  dirty=false;
  const {stations,images}=current;
  if(previous&&!reduce.matches&&Math.abs(current.zoom-zoom)>.005){
   zoom+=(current.zoom-zoom)*(1-Math.exp(-Math.min(120,now-previous)/85));dirty=true;
  }else zoom=current.zoom;
  previous=now;

  // Keep the original eye height through the lintel. Lift the gaze only
  // on the open bridge, after the stone header is behind the viewer.
  const elapsed=reduce.matches?2400:now-(entered??now);
  const walk=Math.min(1,elapsed/1500);
  const reveal=T.MathUtils.smoothstep(elapsed,1130,2220);
  const far=1-walk*walk*(3-2*walk);
  hall.rotation.y=position*step+.22*far;
  gate.visible=walk<1;
  dirty||=gate.visible||reveal<1;
  const eyeZ=9.75+7.35*far-1.45*reveal-17.5*zoom;
  camera.position.set(0,5.2-2.07*far+2*reveal-3.05*zoom,eyeZ);
  camera.lookAt(0,2.05+.65*reveal-.28*zoom,z);
  bays.forEach((unit,i)=>{
   const st=stations[i],ready=st.restored;
   // Keep the adjacent arches visible at the wider resting angle.
   const active=Math.abs(((i-position)%10+15)%10-5)<3.45;
   unit.bay.visible=active;unit.ready.visible=ready;unit.shade.visible=st.motherPlaced;
   unit.feed.emissive.copy(unit.ink).multiplyScalar(energized(st)?1.03:0);
   const repair=st.job?1-st.remainingMs/(st.job.readyAt-st.job.startedAt):0;
   unit.pod.visible=ready||repair>0;unit.pod.position.y=ready?0:-1.36*(1-repair);
   unit.broken.scale.setScalar(1-repair);unit.broken.position.y=.6*repair;
   unit.broken.visible=!ready;
   if(active&&st.motherPlaced)machine(unit,st);
   if(!active&&unit.model){unit.bay.remove(unit.model);dispose(unit.model,unit.model.userData.ram);unit.model=null;}
   if(unit.model){unit.model.visible=st.motherPlaced;
    if(['E02','N00','L-GRAVITY'].includes(st.guardian.motherId)){
     const inspecting=current.zoom>0&&Math.abs(((i-position)%10+15)%10-5)<.1;
     unit.model.rotation.y=inspecting?(current.modelSpin||0):0;
     if(inspecting)canvas.dataset.motherSpin=String(unit.model.rotation.y);else delete canvas.dataset.motherSpin;
    }
   }
   if(images[i])images[i].hidden=!active||!!unit.model||z*Math.cos((position-i)*step)>=eyeZ-.2;
  });
  camera.updateMatrixWorld();
  for(const [i,node] of images.entries()){
   if(!node||node.hidden)continue;
   const angle=(position-i)*step;
   const foot=new T.Vector3(z*Math.sin(angle),.83,z*Math.cos(angle)).project(camera);
   const top=new T.Vector3(z*Math.sin(angle),4.99,z*Math.cos(angle)).project(camera);
   const s=(top.y-foot.y)*.5;
   node.style.cssText='left:'+((foot.x+1)*50)+'%;bottom:'+((foot.y+1)*50)+'%;height:'+(s*100)+'%;width:'+(s*100/camera.aspect)+'%';
  }
  renderer.render(scene,camera);
  if(entered===undefined){
   firstFrame=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
   if(!firstFrame){fail();return}
   gl.flush();dirty=true;return;
  }
  if(entered===now)present();
  canvas.dataset.walk=reveal===1?'done':'entering';canvas.dataset.ready='true';
  canvas.dataset.feeds=bays.map(b=>b.feed.emissive.getHex()?'1':'0').join('');
  canvas.dataset.models=bays.filter(b=>b.model).length;
 }
 frame=requestAnimationFrame(draw);
 canvas.addEventListener('webglcontextlost',fail);
 return {sync(state){
  current=state;position=state.position;dirty=true;
 },destroy(){
  stopped=true;cancelAnimationFrame(frame);observer.disconnect();canvas.removeEventListener('webglcontextlost',fail);
  if(firstFrame)gl.deleteSync(firstFrame);
  for(const bay of bays)if(bay.model?.userData.ram){bay.bay.remove(bay.model);dispose(bay.model,true)}
  dispose(scene);renderer.dispose();unit.dispose();disc.dispose();resources.forEach(m=>m.dispose());
 }};
}

