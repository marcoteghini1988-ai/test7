import {enrichVillage,enrichBiome,createWarmVillageMaterials,buildWarmVillageLandmark,buildWarmVillagePortal,buildWarmVillageCottage,buildWarmVillageFountain,buildWarmVillageGarden,buildWarmVillageFurniture} from './worldDetails.js';
import {WORLD_BUILDINGS,VILLAGE_PORTALS,VILLAGE_COTTAGES,VILLAGE_GARDENS,VILLAGE_FOUNTAINS,VILLAGE_FURNITURE,worldWaypoints,worldRegion} from './worldCatalog.js';

const TAU=Math.PI*2;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function workshop(T,name){
 const group=new T.Group();group.name=name;
 const materials=new Map(),geometries=new Map(),instances=new Map(),animated=[],owned=new Set();
 function material(color,{metalness=.2,roughness=.78,glow=0,opacity=1,side=T.FrontSide}={}){
  const key=[color,metalness,roughness,glow,opacity,side].join('/');
  if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color,metalness,roughness,emissive:glow?color:'#000000',emissiveIntensity:glow,transparent:opacity<1,opacity,depthWrite:opacity===1,side}));
  return materials.get(key);
 }
 function geom(kind,segments=12){
  const key=kind+'/'+segments;if(geometries.has(key))return geometries.get(key);
  const g=kind==='gable'?new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-.5,0),new T.Vector2(.5,0),new T.Vector2(0,1)]),{depth:1,bevelEnabled:false,curveSegments:1}):kind==='box'?new T.BoxGeometry(1,1,1):kind==='sphere'?new T.SphereGeometry(1,segments,Math.max(5,Math.floor(segments/2))):kind==='rock'?new T.IcosahedronGeometry(1,0):kind==='crystal'?new T.OctahedronGeometry(1,0):kind==='cone'?new T.ConeGeometry(1,1,segments):kind==='ring'?new T.TorusGeometry(1,.07,6,segments):kind==='disc'?new T.CylinderGeometry(1,1,1,segments):new T.CylinderGeometry(1,1,1,segments);
  geometries.set(key,g);return g;
 }
 function object(g,m,parent=group){
  const a=new T.Mesh(g,m);a.castShadow=true;a.receiveShadow=true;parent.add(a);return a;
 }
 function mesh(kind,m,pos,scale,rot=[0,0,0],parent=group,segments=12){
  const g=geom(kind,segments);
  if(parent===group&&!m.transparent){
   const key=g.uuid+'/'+m.uuid;if(!instances.has(key))instances.set(key,{g,m,matrices:[]});
   const dummy=new T.Object3D();dummy.position.set(...pos);dummy.scale.set(...scale);dummy.rotation.set(...rot);dummy.updateMatrix();
   instances.get(key).matrices.push(dummy.matrix.clone());return dummy;
  }
  const o=object(g,m,parent);o.position.set(...pos);o.scale.set(...scale);o.rotation.set(...rot);return o;
 }
 function part(pos=[0,0,0],parent=group){const p=new T.Group();p.position.set(...pos);parent.add(p);return p;}
 function custom(g,m,parent=group){owned.add(g);return object(g,m,parent);}
 function finalize(){
  // Batch opaque immutable submeshes even inside static architectural groups;
  // animated nodes keep their own transforms while their fixed armor is batched.
  group.updateMatrixWorld(true);
  const moving=[];
  group.traverse(o=>{if(o.userData.worldAnimated)moving.push(o);});
  function compact(root){
   const inverse=new T.Matrix4().copy(root.matrixWorld).invert(),groups=new Map();
   const scan=o=>{
    if(o!==root&&o.userData.worldAnimated)return;
    if(o.isMesh&&!o.isInstancedMesh&&!o.material.transparent){
     const key=o.geometry.uuid+'/'+o.material.uuid;
     if(!groups.has(key))groups.set(key,{g:o.geometry,m:o.material,objects:[],matrices:[]});
     const b=groups.get(key);b.objects.push(o);b.matrices.push(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld));
    }
    for(const c of o.children)scan(c);
   };
   scan(root);
   for(const {g,m,objects,matrices} of groups.values()){
    if(root===group){
     const key=g.uuid+'/'+m.uuid;
     if(!instances.has(key))instances.set(key,{g,m,matrices:[]});
     instances.get(key).matrices.push(...matrices);objects.forEach(o=>o.removeFromParent());
    }else if(objects.length>1){
     const o=new T.InstancedMesh(g,m,matrices.length);matrices.forEach((matrix,i)=>o.setMatrixAt(i,matrix));o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();root.add(o);objects.forEach(x=>x.removeFromParent());
    }
   }
  }
  for(const o of moving)if(o.isGroup&&!o.userData.worldExternal)compact(o);
  // Surface custom geometry has vertex colours; it can still be instanced once.
  compact(group);
  for(const {g,m,matrices} of instances.values()){
   const o=new T.InstancedMesh(g,m,matrices.length);matrices.forEach((matrix,i)=>o.setMatrixAt(i,matrix));o.instanceMatrix.needsUpdate=true;o.castShadow=true;o.receiveShadow=true;o.computeBoundingSphere();group.add(o);
  }
  instances.clear();return {group,update:(time,intensity=0)=>animated.forEach(fn=>fn(time,intensity)),dispose:()=>{for(const g of geometries.values())g.dispose();for(const g of owned)g.dispose();for(const m of materials.values())m.dispose();}};
 }
 return {T,group,material,geom,object,mesh,part,custom,animated,finalize};
}
function groundSurface(W,{ground,seed=42,width=60,depth=65,centerZ=-5,flatZone=20}){
 const {T,custom}=W,rng=random(seed),g=new T.PlaneGeometry(width,depth,56,60);g.rotateX(-Math.PI/2);
 const a=g.attributes.position,c=[];const base=new T.Color(ground);
 for(let i=0;i<a.count;i++){
  const x=a.getX(i),z=a.getZ(i)+centerZ; a.setZ(i,z);
  const edge=Math.max(0,Math.abs(x)-flatZone,Math.abs(z-centerZ)-flatZone);
  const y=-.14+clamp(edge/7,0,1)*(Math.sin(x*.65+z*.27)*1.35+Math.cos(z*.45)*.8-1.1);
  a.setY(i,y);const stratum=.07*Math.sin(x*.67+z*.49)+.045*Math.cos(x*1.58-z*.74)+.035*Math.sin(z*2.1);const p=base.clone().multiplyScalar(.92+stratum+rng()*.085+edge*.006);c.push(p.r,p.g,p.b);
 }
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.97,metalness:.02});
 const mesh=custom(g,mat);mesh.userData.extraMaterial=mat;
 // Use custom material ownership via workshop's dispose wrapper at factory layer.
 return mat;
}
function road(W,points,color='#748a8d',accent='#a6e8d6',width=2.2){
 const {mesh,material}=W,m=material(color,{roughness:.9,metalness:.13}),edge=material('#1c3440',{metalness:.6}),glow=material(accent,{glow:.42});
 for(let i=1;i<points.length;i++){
  const [x0,z0]=points[i-1],[x1,z1]=points[i],dx=x1-x0,dz=z1-z0,len=Math.hypot(dx,dz),cx=(x0+x1)/2,cz=(z0+z1)/2,rot=Math.atan2(dx,dz);
  mesh('box',edge,[cx,.025,cz],[width+.36,.12,len+.2],[0,rot,0]);
  mesh('box',m,[cx,.095,cz],[width,.08,len+.16],[0,rot,0]);
  for(let s=1;s<Math.ceil(len/.75);s++){
   const t=s/Math.ceil(len/.75),x=x0+dx*t,z=z0+dz*t;
   mesh('box',edge,[x,.145,z],[width*.94,.018,.04],[0,rot,0]);
  }
  for(const k of [-1,1]){
   const ox=Math.cos(rot)*(width/2+.03)*k,oz=-Math.sin(rot)*(width/2+.03)*k;
   mesh('box',glow,[cx+ox,.086,cz+oz],[.05,.045,len],[0,rot,0]);
  }
 }
}
function trees(W,x,z,size,color='#305f43',seed=1){
 const {mesh,material}=W,r=random(seed),bark=material('#554936'),leaves=material(color),light=material('#6a9270');
 mesh('disc',bark,[x,size*.5,z],[.13*size,size,.13*size],[0,0,0],undefined,7);
 for(let i=0;i<3;i++)mesh('cone',i===1?light:leaves,[x+(r()-.5)*size*.18,size*(.92+i*.28),z],[size*.48-i*.11,size*.85,size*.48-i*.11],[0,r()*TAU,0],undefined,7);
}
function lantern(W,x,z,accent){
 const {mesh,material}=W,m=material('#263b47',{metalness:.6}),glow=material(accent,{glow:1.2});
 mesh('box',m,[x,.65,z],[.11,1.3,.11]);mesh('disc',m,[x,1.35,z],[.25,.13,.25]);mesh('box',glow,[x,1.48,z],[.22,.23,.22]);mesh('disc',m,[x,1.65,z],[.28,.11,.28]);
}
function plate(W,x,z,r,accent){
 const {mesh,material}=W;
 mesh('disc',material('#243847',{metalness:.65}),[x,.085,z],[r,.24,r],[0,0,0],undefined,8);
 mesh('disc',material('#77858a',{metalness:.55}),[x,.22,z],[r*.85,.08,r*.85],[0,0,0],undefined,8);
 mesh('ring',material(accent,{glow:.85}),[x,.29,z],[r*.73,r*.73,1],[Math.PI/2,0,0],undefined,32);
}
function arch(W,x,z,accent,rank=1,locked=false){
 const {mesh,material,part,animated}=W,m=material('#203444',{metalness:.72,roughness:.35}),trim=material('#758c99',{metalness:.7}),glow=material(locked?'#53626b':accent,{glow:locked?.12:1.5}),glass=material(locked?'#1a2631':accent,{glow:locked?0:.38,opacity:.28,side:W.T.DoubleSide});
 const p=part([x,0,z]);
 plate(W,x,z,1.5,locked?'#65717c':accent);
 for(const s of [-1,1]){
  mesh('box',m,[s*1.05,1.3,0],[.39,2.3,.52],[0,0,0],p);
  mesh('box',trim,[s*1.05,.28,0],[.65,.42,.82],[0,0,0],p);
  mesh('box',glow,[s*1.04,1.39,.28],[.13,1.8,.035],[0,0,0],p);
 }
 mesh('ring',m,[0,2.14,0],[1.11,1.11,2.4],[0,0,0],p,32);
 mesh('ring',glow,[0,2.14,.14],[.99,.99,.75],[0,0,0],p,32);
 mesh('disc',glass,[0,1.80,0],[.82,.055,1.2],[Math.PI/2,0,0],p,30);
 const co=mesh('crystal',glow,[0,3.48,0],[.27,.45,.27],[0,0,.12],p);co.userData.worldAnimated=true;animated.push(t=>{co.rotation.y=t*.8+rank;});
 for(let i=0;i<(rank-1)%3+1;i++)mesh('box',trim,[(i-(rank-1)%3/2)*.30,3.03,.18],[.18,.12,.15],[0,0,0],p);
}
function finishGround(world,extra){const dispose=world.dispose;world.dispose=()=>{dispose();extra.dispose();};return world;}

export function createVillageWorld(T,{isPortalUnlocked=()=>false}={}){
 const W=workshop(T,'Village: Warm artisan borough'),r=random(2911),A=createWarmVillageMaterials(W);
 const {mesh,custom,part}=W;
 // Original approved warm ground texture extends underneath the entire place.
 const groundGeo=new T.PlaneGeometry(70,70,24,24);groundGeo.rotateX(-Math.PI/2);groundGeo.translate(0,-.15,-7.5);
 const gp=groundGeo.attributes.position,uv=groundGeo.attributes.uv;
 for(let i=0;i<gp.count;i++){const x=gp.getX(i),z=gp.getZ(i);const edge=Math.max(0,Math.abs(x)-24,Math.abs(z+7.5)-26);gp.setY(i,-.15+Math.min(1,edge*.13)*(Math.sin(x*.44+z*.21)*.5-.45));uv.setXY(i,x/5,z/5);}
 groundGeo.computeVertexNormals();custom(groundGeo,A.ground);
 // One merged road geometry with softly rounded masonry courts. UVs remain
 // continuous in world-space; no glowing strips or rectangular road grid.
 const paths=[{w:3.1,pts:[[0,18],[.1,12],[-.1,7.0],[0,-2.1],[-.6,-5.5]]},{w:2.65,pts:[[-24,13],[-15,13.2],[-10,13.45],[-4,10.6],[1,10.8],[9,10.85],[16.5,12],[24,11.5]]},{w:2.6,pts:[[-24,-.1],[-12,-.1],[-6,1.1],[-1.8,1],[4.5,-.8],[12,-2.35],[18.5,-1.8],[24,-2.4]]},{w:2.7,pts:[[-12,-.1],[-7,-3],[-5.0,-7.0],[-5,-13],[0,-15.6],[5,-13],[5,-7],[9,-3],[12,-2.35]]},{w:3.1,pts:[[0,-15.6],[0,-19.2],[1,-25.3],[0,-32.2]]},{w:2.9,pts:[[-19,-16.35],[-13.5,-16.35],[-4.5,-16.35],[4.5,-16.35],[13.5,-16.35],[19,-16.35]]},{w:2.9,pts:[[-19,-22.35],[-13.5,-22.35],[-4.5,-22.35],[4.5,-22.35],[13.5,-22.35],[19,-22.35]]},{w:2.9,pts:[[-19,-28.35],[-13.5,-28.35],[-4.5,-28.35],[4.5,-28.35],[13.5,-28.35],[19,-28.35]]},{w:2.1,pts:[[-13.5,-16.35],[-13.5,-22.35],[-13.5,-28.35]]},{w:2.1,pts:[[13.5,-16.35],[13.5,-22.35],[13.5,-28.35]]},{w:1.8,pts:[[-20,16],[-16.0,12.8],[-16,5.8],[-17,-4],[-17.4,-11.6],[-19,-16.35]]},{w:1.8,pts:[[20,17],[18.5,11],[17,4],[18,-4],[18,-12],[19,-16.35],[19,-27]]}];
 const courts=[{x:0,z:3.3,rx:4.8,rz:5.6},{x:0,z:-5.0,rx:3.1,rz:2.0},{x:-10,z:13.45,rx:3.1,rz:1.7},{x:9,z:10.85,rx:3.0,rz:1.7},{x:-12,z:-.1,rx:3.2,rz:1.65},{x:12,z:-2.35,rx:3.2,rz:1.85},{x:-15.7,z:6.6,rx:2.3,rz:2.25},{x:15.7,z:-11.7,rx:2.1,rz:2.1}];
 const dist=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);};
 // Seamless rounded alpha masks (bilinear sampling), not grid-step polygons.
 // The old approved texture is still tiled in world-space along the road.
 const masks=[],layerMaterials=[],texCount=512,maskRGBA=fn=>{const data=new Uint8Array(texCount*texCount*4);for(let py=0;py<texCount;py++)for(let px=0;px<texCount;px++){const x=-24+48*px/(texCount-1),z=18-51*py/(texCount-1),val=Math.round(clamp(fn(x,z),0,1)*255),idx=(py*texCount+px)*4;data[idx]=data[idx+1]=data[idx+2]=val;data[idx+3]=255;}const tx=new T.DataTexture(data,texCount,texCount,T.RGBAFormat);tx.minFilter=tx.magFilter=T.LinearFilter;tx.needsUpdate=true;masks.push(tx);return tx;};
 const segs=paths.flatMap(p=>p.pts.slice(1).map((b,i)=>({a:p.pts[i],b,r:p.w*.5}))).map(s=>({...s,minX:Math.min(s.a[0],s.b[0])-s.r-.6,maxX:Math.max(s.a[0],s.b[0])+s.r+.6,minZ:Math.min(s.a[1],s.b[1])-s.r-.6,maxZ:Math.max(s.a[1],s.b[1])+s.r+.6}));
 function signed(x,z){let d=8;for(const s of segs)if(x>=s.minX&&x<=s.maxX&&z>=s.minZ&&z<=s.maxZ)d=Math.min(d,dist(x,z,s.a,s.b)-s.r);for(const c of courts)if(Math.abs(x-c.x)<c.rx+.6&&Math.abs(z-c.z)<c.rz+.6)d=Math.min(d,(Math.hypot((x-c.x)/c.rx,(z-c.z)/c.rz)-1)*Math.min(c.rx,c.rz));return d;}
 function planeLayer(mat,mask,y,repeat=22){const g=new T.PlaneGeometry(48,51);g.rotateX(-Math.PI/2);g.translate(0,y,-7.5);const a=mat.clone();a.alphaMap=mask;a.transparent=true;a.depthWrite=false;a.polygonOffset=true;a.polygonOffsetFactor=-1;a.opacity=1;a.needsUpdate=true;
  if(a.map){a.map=a.map.clone();a.map.repeat.set(repeat,repeat*51/48);a.map.needsUpdate=true;a.bumpMap=a.map;layerMaterials.push(a.map);}layerMaterials.push(a);const o=custom(g,a);o.castShadow=false;o.receiveShadow=true;}
 const grassPatches=[...VILLAGE_GARDENS.map(g=>({x:g.x,z:g.z,rx:1.65,rz:1.45})),...VILLAGE_COTTAGES.map(g=>({x:g.x,z:g.z,rx:g.halfX+1.25,rz:g.halfZ+1.12})),{x:-20,z:-30,rx:3.5,rz:3.2},{x:21,z:5.0,rx:2.3,rz:9.4},{x:-22,z:9.4,rx:2.0,rz:12}];
 const grassMask=maskRGBA((x,z)=>{let d=10;for(const g of grassPatches){const wave=.2*Math.sin(x*2.3+z*.7)+.17*Math.sin(z*1.4-x*.8);d=Math.min(d,(Math.hypot((x-g.x)/g.rx,(z-g.z)/g.rz)-1)*Math.min(g.rx,g.rz)+wave);}return clamp((.37-d)/.70,0,1)*clamp((signed(x,z)-.05)/.45,0,1);});
 planeLayer(A.grass,grassMask,-.095,30);
 planeLayer(A.roadEdge,maskRGBA((x,z)=>clamp((.24-signed(x,z))/.29,0,1)*.64),-.068,1);
 planeLayer(A.pave,maskRGBA((x,z)=>clamp((.09-signed(x,z))/.23,0,1)),-.028,23);
 for(const b of WORLD_BUILDINGS)buildWarmVillageLandmark(W,A,b);
 for(const c of VILLAGE_COTTAGES)buildWarmVillageCottage(W,A,c);
 for(const p of VILLAGE_PORTALS)buildWarmVillagePortal(W,A,p,isPortalUnlocked(p.id));
 for(const f of VILLAGE_FOUNTAINS)buildWarmVillageFountain(W,A,f);
 for(const g of VILLAGE_GARDENS)buildWarmVillageGarden(W,A,g);
 for(const f of VILLAGE_FURNITURE)buildWarmVillageFurniture(W,A,f);
 enrichVillage(W,WORLD_BUILDINGS,A);
 // Subtle realistic contact shadows even on mobile devices without full dynamic
 // shadow maps. A single instanced textured plane covers foundations/props.
 const n=96,rgba=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4,d=Math.hypot((x-(n-1)*.5)/(n*.5),(y-(n-1)*.5)/(n*.5));rgba[i]=48;rgba[i+1]=33;rgba[i+2]=20;rgba[i+3]=Math.round(105*Math.pow(Math.max(0,1-d),.85));}
 const tex=new T.DataTexture(rgba,n,n,T.RGBAFormat);tex.needsUpdate=true;const sm=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});const shadowGeo=new T.PlaneGeometry(1,1);shadowGeo.rotateX(-Math.PI/2);
 const contact=[...WORLD_BUILDINGS,...VILLAGE_COTTAGES,...VILLAGE_PORTALS.map(p=>({...p,halfX:1.3,halfZ:1.3})),...VILLAGE_FOUNTAINS.map(f=>({...f,halfX:f.r,halfZ:f.r})),...VILLAGE_GARDENS.map(f=>({...f,halfX:f.r,halfZ:f.r})),...VILLAGE_FURNITURE];const shadows=new T.InstancedMesh(shadowGeo,sm,contact.length),dummy=new T.Object3D();contact.forEach((p,i)=>{dummy.position.set(p.x-.15,-.016,p.z-.12);dummy.scale.set(p.halfX*2.9,1,p.halfZ*2.9);dummy.updateMatrix();shadows.setMatrixAt(i,dummy.matrix);});shadows.computeBoundingSphere();W.group.add(shadows);
 // Warm landscaped edge beyond the walkable map: logs, varied cypresses and
 // natural boulders frame the settlement without making invisible obstacles.
 for(let i=0;i<40;i++){const x=(r()<.5?-1:1)*(25+r()*5),z=-34+r()*53,size=.9+r()*1.05;mesh('disc',A.wood,[x,.35,z],[.12,.9,.12],[0,0,0],undefined,8);for(let q=0;q<5;q++)mesh('sphere',q%2?A.leaf:A.leafDark,[x+.10*Math.sin(q+i),.6+q*.29*size,z],[size*(.46-q*.06),.47*size,size*(.41-q*.05)],[0,0,0],undefined,12);}
 for(let i=0;i<35;i++){const x=(r()<.5?-1:1)*(25+r()*7),z=-37+r()*59;mesh('rock',i%3?A.stone:A.basalt,[x,-.15,z],[.7+r()*1.9,.5+r()*.9,.8+r()*1.2],[r(),r()*TAU,r()]);}
 const world=W.finalize(),dispose=world.dispose;world.dispose=()=>{dispose();A.dispose();tex.dispose();sm.dispose();shadowGeo.dispose();for(const t of masks)t.dispose();for(const m of layerMaterials)m.dispose();};return world;
}

function nearRoute(x,z,points,distance=3){
 for(let i=1;i<points.length;i++){
  const [ax,az]=points[i-1],[bx,bz]=points[i],dx=bx-ax,dz=bz-az;
  const t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1),0,1);
  if(Math.hypot(x-(ax+dx*t),z-(az+dz*t))<distance)return true;
 }
 return false;
}
function biomeLandmarks(W,p,points,{arena=false}={}){
 const {mesh,material,part,animated,T}=W,r=random(p.id*743+17);
 const accent=material(p.accent,{metalness:.25,glow:.75,roughness:.32}),lit=material(p.light,{glow:1.4,roughness:.3}),dark=material(p.sky,{roughness:.83}),base=material(p.ground,{roughness:.87}),stone=material('#67717d',{metalness:.48,roughness:.65});
 const spots=[];
 for(let i=0;i<(arena?100:82);i++){
  const x=(r()-.5)*46,z=(r()-.5)*48-4;
  if(arena?Math.hypot(x,z)<11:nearRoute(x,z,points,3.0))continue;
  if(!arena&&Math.abs(x)<2.5&&z>9)continue;
  spots.push([x,z,.55+r()*1.6]);
 }
 for(let i=0;i<spots.length;i++){
  const [x,z,s]=spots[i],rot=r()*TAU;
  switch(p.biome){
   case 'forest':
    if(i%3!==0){trees(W,x,z,s,'#365f45',i+18);break;}
    mesh('rock',dark,[x,.45*s,z],[s*.8,s*.75,s*.77],[.2,rot,.25]);
    mesh('crystal',accent,[x+.25*s,s*.96,z],[s*.23,s*.70,s*.23],[.25,rot,-.14]);break;
   case 'canyon':
    for(let j=0;j<3;j++)mesh('disc',j%2?base:dark,[x+.09*j,s*(.45+j*.65),z],[s*(1-j*.17),s*.61,s*(.85-j*.13)],[0,rot,0],undefined,6);
    if(i%4===0)mesh('box',accent,[x,s*1.42,z+.38*s],[s*.3,s*.66,.13],[0,rot,0]);break;
   case 'toxic':
    mesh('disc',dark,[x,.02,z],[s*1.3,.10,s*1.15],[0,rot,0],undefined,12);
    mesh('disc',accent,[x,.095,z],[s*1.1,.05,s],[0,rot,0],undefined,12);
    if(i%2===0){mesh('disc',stone,[x,s*.47,z],[s*.15,s*.96,s*.15]);mesh('sphere',material(p.light,{opacity:.52,glow:.35}),[x,s*1.1,z],[s*.67,s*.48,s*.67]);}
    break;
   case 'clock':
    mesh('disc',stone,[x,.55*s,z],[s*.38,s*1.1,s*.38],[0,0,0],undefined,8);
    mesh('ring',accent,[x,s*1.72,z],[s*.84,s*.84,s],[0,rot*.25,0],undefined,24);
    for(let j=0;j<8;j++){const a=j*TAU/8;mesh('box',lit,[x+Math.sin(a)*.7*s,s*(1.72+.7*Math.cos(a)),z+.06],[.085*s,.18*s,.09],[0,0,-a]);}
    break;
   case 'ionic':
    mesh('cone',stone,[x,s*.91,z],[.41*s,s*1.82,.41*s],[0,rot,0],undefined,6);
    mesh('sphere',lit,[x,s*1.85,z],[.22*s,.22*s,.22*s],[0,0,0],undefined,10);
    for(let j=1;j<=3;j++)mesh('ring',accent,[x,s*(.45+j*.32),z],[s*(.44-j*.05),s*(.44-j*.05),.45*s],[Math.PI/2,0,0],undefined,16);
    break;
   case 'ocean':
    mesh('rock',dark,[x,.35*s,z],[s*1.3,s*.75,s],[rot,rot,.22]);
    for(let j=0;j<4;j++){const a=j*TAU/4+rot;mesh('cone',j%2?accent:base,[x+Math.cos(a)*.3*s,s*(.9+j*.16),z+Math.sin(a)*.3*s],[s*.18,s*1.4,s*.18],[.4*Math.cos(a),0,.4*Math.sin(a)],undefined,7);}
    if(i%7===0)mesh('sphere',material(p.light,{metalness:.15,roughness:.19,opacity:.25}),[x,s*.55,z],[s*1.2,s*1.2,s*1.2],[0,0,0],undefined,18);
    break;
   case 'shadow':
    mesh('rock',dark,[x,.65*s,z],[s*.65,s*.95,s*.65],[.2,rot,.15]);
    for(let j=0;j<3;j++)mesh('crystal',j===1?accent:dark,[x+(j-1)*s*.33,s*(1.15+j*.18),z],[s*.34,s*(1.0+j*.17),s*.31],[.15,rot,(j-1)*.31]);break;
   case 'glacier':
    for(let j=0;j<3;j++)mesh('crystal',j===1?lit:base,[x+(j-1)*s*.5,s*(1.0+j*.16),z],[s*.57,s*(1.25+j*.25),s*.51],[.15,rot,(j-1)*.12]);
    mesh('rock',dark,[x,.07,z],[s*1.25,s*.17,s*.95],[0,rot,0]);break;
   case 'solar':
    mesh('disc',dark,[x,.30*s,z],[s*.71,s*.6,s*.71],[0,0,0],undefined,8);
    mesh('disc',stone,[x,s*.94,z],[s*.16,s*1.3,s*.16],[0,0,0],undefined,8);
    mesh('ring',accent,[x,s*1.52,z],[s*.72,s*.72,.9*s],[.30,rot,0],undefined,24);
    mesh('sphere',lit,[x,s*1.52,z],[s*.2,s*.2,s*.2],[0,0,0],undefined,9);break;
   case 'salvage':
    mesh('rock',dark,[x,s*.52,z],[s*.82,s*.74,s],[.6,rot,.3]);
    mesh('box',stone,[x+.15*s,s*.82,z],[s*1.35,s*.3,s*.6],[.23,rot,.6]);
    mesh('ring',accent,[x-.15*s,s*.72,z+.32*s],[s*.48,s*.48,s],[.23,rot,.6],undefined,12);
    if(i%4===0)mesh('box',lit,[x,s*.95,z],[s*.2,.12,s*.6],[.2,rot,0]);break;
   case 'lava':
    mesh('rock',dark,[x,s*.72,z],[s*.93,s*1.08,s*.77],[.1,rot,.1]);
    for(let j=0;j<3;j++){const a=rot+j*2.09;mesh('box',lit,[x+Math.cos(a)*s*.44,.05,z+Math.sin(a)*s*.44],[s*.1,.07,s*1.7],[0,-a+Math.PI/2,0]);}
    if(i%5===0){mesh('cone',base,[x,1.0*s,z],[s*1.4,2*s,s*1.4],[0,rot,0],undefined,7);mesh('sphere',lit,[x,2.1*s,z],[s*.31,s*.32,s*.31]);}
    break;
   case 'prismatic':{
    const colors=['#ff649f','#62e7ce','#f7db6c','#9b9aff'];
    mesh('disc',stone,[x,.33*s,z],[s*.58,s*.6,s*.58],[0,0,0],undefined,6);mesh('crystal',material(colors[i%4],{glow:.83,roughness:.3}),[x,s*1.27,z],[s*.37,s*1.0,s*.37],[.12,rot,.13]);break;}
  }
 }
 // Huge distant skyline identity distinct in each domain.
 const skyline=part([0,0,-25]);
 switch(p.biome){
  case 'clock':
   for(const angle of [-.19,.19])mesh('ring',accent,[0,8,-2],[10,5,4],[angle,0,angle],skyline,64);
   break;
  case 'ocean':
   for(let i=0;i<5;i++)mesh('sphere',material('#2f80b8',{opacity:.38,roughness:.18}),[(i-2)*7,1.7,-3],[4,5,4],[0,0,0],skyline,24);break;
  case 'solar':{
   const sun=mesh('sphere',lit,[0,12,-3],[5,5,5],[0,0,0],skyline,32);sun.userData.worldAnimated=true;animated.push(t=>{const s=5+.10*Math.sin(t*.7);sun.scale.setScalar(s);});break;}
  case 'lava':
   for(let i=0;i<3;i++)mesh('cone',dark,[(i-1)*11,4.5,-2],[5,10,5],[0,i,0],skyline,7);
   break;
  default:
   for(let i=0;i<6;i++)mesh('rock',i%2?base:dark,[(i-2.5)*8,2,-3],[6,5+2*Math.sin(i*2+p.id),5],[.3,i*1.2,.1],skyline);
 }
}
function guardian(W,x,z,p,level,completed){
 const {mesh,material,part,animated}=W;
 const s=level===10?1.2:.54+level*.022,body=material(completed?'#546974':p.sky,{metalness:.75,roughness:.34}),armor=material('#718593',{metalness:.65,roughness:.3}),eye=material(completed?'#7ef19f':p.accent,{glow:1.35});
 const g=part([x,.15,z]);g.rotation.y=Math.PI;
 mesh('rock',body,[0,1.2*s,0],[.67*s,.63*s,.58*s],[0,0,0],g);
 mesh('box',armor,[0,1.55*s,.04],[.63*s,.25*s,.51*s],[0,0,0],g);
 mesh('box',eye,[0,1.51*s,.55*s],[.41*s,.12*s,.07*s],[0,0,0],g);
 for(const a of [-1,1]){
  mesh('box',armor,[a*.70*s,1.14*s,0],[.37*s,.42*s,.54*s],[0,0,-a*.16],g);
  mesh('box',body,[a*.40*s,.45*s,0],[.42*s,.70*s,.49*s],[0,0,a*.17],g);
  mesh('box',armor,[a*.42*s,.08*s,.17*s],[.47*s,.23*s,.73*s],[0,0,0],g);
 }
 if(level===10)for(let i=0;i<5;i++)mesh('crystal',eye,[(i-2)*.26,2.06-Math.abs(i-2)*.18,-.03],[.20,.36,.19],[0,0,(i-2)*-.15],g);
 g.userData.worldAnimated=true;animated.push(t=>{g.rotation.y=Math.PI+Math.sin(t*.7+level)*.16;g.position.y=.15+Math.sin(t*1.8+level)*.025;});
}
function chest(W,x,z,p,opened,animateOpen=false){
 const {mesh,material,part,animated}=W,g=part([x,0,z]),metal=material('#554531',{metalness:.62}),gold=material('#c7a77a',{metalness:.72,roughness:.24}),light=material(opened?'#72e3a8':p.accent,{glow:.9});
 mesh('box',metal,[0,.27,0],[.79,.48,.53],[0,0,0],g);
 mesh('box',gold,[0,.08,0],[.85,.1,.59],[0,0,0],g);
 const lid=part([0,.52,-.25],g);lid.name='Exploration chest lid';lid.userData.chestOpened=opened;lid.userData.chestAnimating=opened&&animateOpen;mesh('box',gold,[0,.05,.25],[.85,.18,.55],[0,0,0],lid);lid.rotation.x=opened&&!animateOpen?-1.05:0;
 mesh('box',light,[0,.27,.285],[.21,.22,.06],[0,0,0],g);
 for(const s of [-1,1])mesh('box',gold,[s*.27,.27,.28],[.08,.46,.08],[0,0,0],g);
 if(!opened){const gem=mesh('crystal',light,[0,1.02,0],[.1,.17,.1],[0,0,0],g);gem.userData.worldAnimated=true;animated.push(t=>{gem.position.y=1.0+.08*Math.sin(t*2);gem.rotation.y=t;});}
 if(opened&&animateOpen){
  lid.userData.worldAnimated=true;
  const gems=part([0,.40,0],g);gems.userData.worldAnimated=true;
  for(let i=0;i<5;i++){const a=i*TAU/5;mesh('crystal',light,[Math.sin(a)*.11,.08+i*.034,Math.cos(a)*.11],[.065,.095,.065],[0,a,0],gems);}
  let start=null;animated.push(t=>{if(start==null)start=t;const u=Math.min(1,Math.max(0,(t-start)/.85));lid.rotation.x=-1.05*(1-Math.pow(1-u,3));gems.position.y=.40+u*.75;gems.rotation.y=u*2.5;gems.scale.setScalar(Math.max(0,Math.sin(Math.PI*u)));gems.visible=u<1;});
 }
}
export function createRegionWorld(T,planetId,{isCompleted=()=>false,isChestOpened=()=>false,animateChestOpened=()=>false,isUnlocked=()=>false,bossFactory=null}={}){
 const p=worldRegion(planetId);if(!p)return null;
 const W=workshop(T,'Region '+p.name),ground=groundSurface(W,{ground:p.ground,seed:p.id*113,width:60,depth:65,centerZ:-4,flatZone:18});
 const waypoints=worldWaypoints(p.id),points=[[0,13],...waypoints.map(q=>[q.x,q.z])];const extraModels=[];
 biomeLandmarks(W,p,points);enrichBiome(W,p,points,nearRoute);
 road(W,points,'#637281',p.accent,2.0);
 for(const q of waypoints){
  const n=q.sectorLevel,access=isUnlocked(n),complete=isCompleted(n);
  plate(W,q.x,q.z,n===10?2.2:1.25,complete?'#81dea0':access?p.accent:'#616d75');
  let bossModel=null;
  if(n===10&&typeof bossFactory==='function'){
   try{bossModel=bossFactory(p.id);}catch(_){bossModel=null;}
  }
  if(bossModel?.group?.isGroup){
   const box=new T.Box3().setFromObject(bossModel.group),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
   const scale=3.25/Math.max(.01,size.x,size.y,size.z);
   bossModel.group.scale.multiplyScalar(scale);
   bossModel.group.position.set(q.x-center.x*scale,.32-box.min.y*scale,q.z-.4-center.z*scale);
   bossModel.group.userData.worldAnimated=true;bossModel.group.userData.worldExternal=true;
   W.group.userData.bossModelId=bossModel.id??'official-model';W.group.add(bossModel.group);
   extraModels.push(bossModel);W.animated.push(t=>bossModel.update?.(t,.08));
  }else guardian(W,q.x,q.z-.65,p,n,complete);
  if([3,6,9].includes(n)){
   const opened=isChestOpened(n),animate=opened&&animateChestOpened(n);
   chest(W,q.x+1.12,q.z+.85,p,opened,animate);
   if(animate)(W.group.userData.animatedChestLevels??=[]).push(n);
  }
  if(n<10)lantern(W,q.x-1.12,q.z+.4,access?p.accent:'#64737c');
 }
 arch(W,0,-18,p.accent,p.order,false);
 const result=finishGround(W.finalize(),ground),dispose=result.dispose;
 result.dispose=()=>{extraModels.forEach(m=>m.dispose?.());dispose();};
 return result;
}
// Monumental rear architecture makes each boss domain recognisable even at
// phone size; distant props are not the only difference between environments.
function arenaMonument(W,p){
 const {mesh,material}=W,solid=material(p.sky,{metalness:.56,roughness:.52}),plate=material(p.ground,{metalness:.5,roughness:.46}),light=material(p.accent,{glow:.65}),highlight=material(p.light,{glow:1.1});
 const z=-12.5;
 switch(p.biome){
  case 'forest':
   for(const s of [-1,1]){mesh('box',solid,[s*5,2.2,z],[2.5,4.55,2.4]);mesh('cone',plate,[s*5,5.1,z],[2.0,2,2],[0,Math.PI/4,0],undefined,4);mesh('crystal',light,[s*5,4.9,z+1.3],[.65,1.4,.48]);}
   mesh('box',plate,[0,4.65,z],[8,1.25,1.8]);mesh('box',light,[0,4.55,z+1.02],[6.5,.25,.10]);break;
  case 'canyon':
   for(const s of [-1,1]){mesh('disc',solid,[s*5,2.65,z],[2.2,5.3,2.2],[0,0,0],undefined,6);mesh('disc',plate,[s*5,5.6,z],[2.5,.66,2.5],[0,0,0],undefined,6);for(let i=0;i<3;i++)mesh('box',highlight,[s*5,1.5+i*1.2,z+2.04],[1.3,.18,.12]);}
   mesh('box',solid,[0,3.5,z],[7,4.5,2.1]);mesh('ring',light,[0,4,z+1.1],[2.3,2.3,2],[0,0,0],undefined,28);break;
  case 'toxic':
   for(const s of [-1,1]){mesh('sphere',material('#94c95d',{opacity:.62,metalness:.08,roughness:.18}),[s*5,2.4,z],[3.4,3.8,2.7],[0,0,0],undefined,24);mesh('disc',solid,[s*5,.40,z],[3.6,.75,3.6],[0,0,0],undefined,18);for(let j=0;j<3;j++)mesh('ring',light,[s*5,1.1+j*1.05,z],[2.9,2.9,.55],[Math.PI/2,0,0],undefined,24);}
   mesh('ring',plate,[0,4,z],[2.7,2.7,3],[0,0,0],undefined,18);break;
  case 'clock':
   mesh('ring',solid,[0,5.6,z],[5.2,5.2,3.4],[0,0,0],undefined,48);mesh('ring',light,[0,5.6,z+.2],[4.7,4.7,1.3],[0,0,0],undefined,48);
   for(let i=0;i<12;i++){const a=i*TAU/12;mesh('box',highlight,[Math.sin(a)*4.25,5.6+Math.cos(a)*4.25,z+.4],[.20,.62,.13],[0,0,-a]);}
   mesh('box',plate,[0,7.0,z+.4],[.2,3.4,.19],[0,0,-.44]);mesh('box',light,[1.15,5.4,z+.55],[2.85,.25,.16],[0,0,-.21]);break;
  case 'ionic':
   for(const s of [-1,1]){mesh('cone',solid,[s*4.9,3.2,z],[2.3,6.4,2.3],[0,0,0],undefined,8);for(let y=2;y<7;y++)mesh('ring',light,[s*4.9,y,z],[2.0-y*.20,2.0-y*.20,1.2],[Math.PI/2,0,0],undefined,24);mesh('sphere',highlight,[s*4.9,6.8,z],[.7,.7,.7]);}
   mesh('box',light,[0,6.8,z],[8.45,.23,.30]);break;
  case 'ocean':
   for(const s of [-1,1]){mesh('sphere',material('#397baf',{opacity:.69,metalness:.05,roughness:.1}),[s*5,2.1,z],[3.9,3.1,3.5],[0,0,0],undefined,24);mesh('disc',solid,[s*5,.5,z],[4.0,1,4],[0,0,0],undefined,18);mesh('ring',light,[s*5,2.0,z],[3.7,3.7,.6],[Math.PI/2,0,0],undefined,32);}
   mesh('ring',plate,[0,3.7,z+1],[3,3,3],[0,0,0],undefined,24);break;
  case 'shadow':
   for(let i=0;i<5;i++){const x=(i-2)*2.3,h=4.3+2.2*(1-Math.abs(i-2)/2);mesh('crystal',solid,[x,h*.55,z],[1.7,h*.60,1.7],[0,i*.25,0]);mesh('crystal',light,[x,h*.75,z+1],[.19,h*.32,.22],[0,i*.25,0]);}
   break;
  case 'glacier':
   for(const s of [-1,1]){mesh('crystal',plate,[s*5.25,3.6,z],[2.3,5.7,2.2],[0,0,s*.14]);mesh('crystal',highlight,[s*5.35,3.8,z+1.2],[1.2,4.1,.9],[0,0,s*.2]);}
   for(let i=0;i<7;i++){const a=Math.PI*i/6;mesh('crystal',i%2?plate:light,[Math.cos(a)*5,3+Math.sin(a)*5,z],[1.45,2.4,1.45],[0,0,-a+Math.PI/2]);}break;
  case 'solar':
   mesh('ring',solid,[0,5.0,z],[5.4,5.4,4],[0,0,0],undefined,48);mesh('ring',light,[0,5,z+.45],[4.9,4.9,2],[0,0,0],undefined,48);mesh('sphere',highlight,[0,5,z],[2.55,2.55,2.55],[0,0,0],undefined,24);
   for(const s of [-1,1])mesh('box',plate,[s*5.8,1.6,z],[1.8,3.2,1.8]);break;
  case 'salvage':
   for(const s of [-1,1])for(let i=0;i<4;i++){mesh('box',i%2?plate:solid,[s*(4.9+i*.45),.7+i*1.15,z],[3.4-i*.23,1.15,2],[0,s*.13,s*.14]);mesh('ring',light,[s*(4.9+i*.45),.7+i*1.15,z+1.05],[.70,.70,1],[0,0,s*.14],undefined,12);}
   mesh('box',solid,[0,4.55,z],[9,1.35,2.3],[0,0,-.14]);break;
  case 'lava':
   mesh('cone',solid,[0,3.5,z],[6.1,7.8,5.9],[0,0,0],undefined,9);mesh('disc',highlight,[0,7.05,z],[1.3,.45,1.3],[0,0,0],undefined,12);
   for(const s of [-1,1]){mesh('box',light,[s*2.05,2.4,z+3.2],[.5,4.7,.2],[0,0,s*.43]);mesh('rock',plate,[s*6.4,2.1,z],[2.8,3.1,2.5]);}break;
  case 'prismatic':{
   const cols=['#ef82af','#68e4d9','#f7dc80','#b5a8ff'];for(let i=0;i<4;i++){const x=(i-1.5)*3.4;mesh('disc',solid,[x,1.0,z],[1.42,2.0,1.42],[0,0,0],undefined,6);mesh('crystal',material(cols[i],{glow:.75,metalness:.42,roughness:.27}),[x,4.5,z],[1.3,3.5,1.3],[0,i*.4,0]);}break;}
 }
}
// Actual base arena scene only. Terrain cards are independent overlays and are
// deliberately not imported or queried. Consumer supplies camera/lights.
export function createBossArenaWorld(T,planetId){
 const p=worldRegion(planetId);if(!p)return null;
 const W=workshop(T,'Boss arena base: '+p.name),ground=groundSurface(W,{ground:p.ground,seed:p.id*113,width:66,depth:66,centerZ:0,flatZone:13});
 biomeLandmarks(W,p,[],{arena:true});arenaMonument(W,p);enrichBiome(W,p,[],nearRoute,{arena:true});
 const {mesh,material}=W,structure=material('#233444',{metalness:.8,roughness:.38}),deck=material('#697d87',{metalness:.6,roughness:.46}),seam=material(p.accent,{glow:.66}),mark=material('#324650',{metalness:.7});
 const sides={forest:8,canyon:6,toxic:24,clock:16,ionic:8,ocean:32,shadow:4,glacier:6,solar:24,salvage:10,lava:7,prismatic:12}[p.biome];
 mesh('disc',structure,[0,.05,0],[10,.45,10],[0,0,0],undefined,sides);
 mesh('disc',deck,[0,.31,0],[9.5,.09,9.5],[0,0,0],undefined,sides);
 // Keep the centre quiet for cards. Perimeter seams reflect the architecture.
 if(['clock','solar','ocean','toxic'].includes(p.biome)){
  mesh('ring',seam,[0,.37,0],[8.6,8.6,.34],[Math.PI/2,0,0],undefined,64);
  mesh('ring',mark,[0,.37,0],[4.3,4.3,.20],[Math.PI/2,0,0],undefined,48);
 }else{
  for(let i=0;i<sides;i++){const a=i*TAU/sides,b=(i+1)*TAU/sides,x=(Math.sin(a)+Math.sin(b))*4.1,z=(Math.cos(a)+Math.cos(b))*4.1;
   mesh('box',seam,[x,.38,z],[16.4*Math.sin(Math.PI/sides),.045,.10],[0,(a+b)/2,0]);}
 }
 for(let i=0;i<12;i++){
  const a=i*TAU/12,x=Math.cos(a)*10,z=Math.sin(a)*10;
  mesh('box',structure,[x,.85,z],[.45,1.3,.45],[0,a,0]);mesh('box',seam,[x,1.57,z],[.38,.2,.38],[0,a,0]);mesh('box',mark,[x*.55,.38,z*.55],[1.1,.035,.16],[0,-a,0]);
 }
 return {...finishGround(W.finalize(),ground),sky:p.sky,accent:p.accent,title:p.title};
}
