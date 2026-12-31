/* R233 – a single connected, physically modeled mine.
 * All rooms, gates, rails, alcoves and final altar occupy one metric world.
 * The camera does not scale or replace an image. Materials use newly drawn
 * orthographic surface textures, geometry, physically based light and fog.
 * No baked room plate, projected backdrop or flat "portal image" is used. */
import * as THREE from '../../valigia3d/three/build/three.module.js';
const STOPS=[.15,13.7,26.9],GATES=[6.9,20.8,34.4],FINAL=39.40,ALTAR=44.5,EYE=1.67;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const center=z=>.38*Math.sin(z*.19)+.11*Math.sin(z*.51);
const near=(x,c,r)=>Math.exp(-(((x-c)/r)**2));
const widthAt=z=>2.14+1.0*near(z,2.1,3.8)+1.16*near(z,15.2,4.0)+1.17*near(z,29.3,4.45)+1.37*near(z,43.8,4.2);
const heightAt=z=>3.86+1.08*near(z,2.1,4.1)+.72*near(z,15.0,4.2)+1.16*near(z,29,4)+1.6*near(z,44.5,4.8);
const C=(v)=>new THREE.Color(v);
function rng(seed=5293){let x=seed>>>0;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}}
let rnd=rng();
const rand=(a,b)=>a+(b-a)*rnd();
const shade=(hex,s)=>C(hex).multiplyScalar(s);
const geomCache={};
function roundedBox(w,h,d,b=.035){
 const key=[w,h,d,b].map(n=>n.toFixed(3)).join(':');if(geomCache[key])return geomCache[key];
 const s=new THREE.Shape(),r=Math.min(b,w/4,h/4),x=-w/2,y=-h/2;
 s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
 const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.01,d-2*r),bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:r*.62,bevelThickness:r,curveSegments:2});g.translate(0,0,-(d-2*r)/2);g.computeVertexNormals();geomCache[key]=g;return g;
}
function atlasUV(g,scale=1){
 const p=g.attributes.position,uv=g.attributes.uv;if(!uv)return g;
 for(let i=0;i<uv.count;i++){uv.setXY(i,uv.getX(i)*scale,uv.getY(i)*scale)}uv.needsUpdate=true;return g;
}
function mesh(g,m,x=0,y=0,z=0,parent){
 const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent?.add(o);return o;
}
function box(parent,m,w,h,d,x,y,z,bevel=.02){return mesh(roundedBox(w,h,d,bevel),m,x,y,z,parent)}
function cyl(parent,m,r1,r2,h,x,y,z,sides=12){return mesh(new THREE.CylinderGeometry(r1,r2,h,sides),m,x,y,z,parent)}
function beam(parent,m,a,b,w=.15,d=w){const v=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(v),o=box(parent,m,w,delta.length(),d,0,0,0,w*.1);o.position.copy(v.add(end).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return o}
function axisRing(parent,m,r,t,x,y,z,arc=Math.PI*2){const g=new THREE.TorusGeometry(r,t,8,Math.max(20,Math.round(48*arc/(2*Math.PI))),arc);return mesh(g,m,x,y,z,parent)}
function disk(parent,m,r,h,x,y,z,sides=64){const d=cyl(parent,m,r,r,h,x,y,z,sides);d.rotation.x=Math.PI/2;return d}
function uvShape(parent,m,points,depth,x,y,z,bevel=.025){
 const sh=new THREE.Shape(points.map(p=>new THREE.Vector2(...p))),g=new THREE.ExtrudeGeometry(sh,{depth,bevelEnabled:bevel>0,bevelSegments:1,bevelSize:bevel,bevelThickness:bevel,steps:1,curveSegments:4});
 g.translate(0,0,-depth/2);return mesh(g,m,x,y,z,parent)
}
const texturesURL=new URL('r233-art/',import.meta.url);
let materialCache;
async function materials(){
 if(materialCache)return materialCache;
 const loader=new THREE.TextureLoader(),names=['strata','shale','floor','granite','oak','iron','bronze','ore'],maps={};
 const wrap=(t,srgb)=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=4;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;return t};
 await Promise.all(names.map(async n=>{const [a,b]=await Promise.all([loader.loadAsync(new URL(n+'.webp',texturesURL).href),loader.loadAsync(new URL(n+'-normal.webp',texturesURL).href)]);maps[n]={map:wrap(a,true),normalMap:wrap(b,false)}}));
 const mat=(n,c,rough=.86,metal=0,norm=.5,repeat=1)=>{
  const t=maps[n],a=t.map.clone(),b=t.normalMap.clone();a.repeat.set(repeat,repeat);b.repeat.copy(a.repeat);a.needsUpdate=b.needsUpdate=true;
  return new THREE.MeshStandardMaterial({map:a,normalMap:b,normalScale:new THREE.Vector2(norm,norm),color:c,roughness:rough,metalness:metal});
 };
 materialCache={rock:mat('strata',0xa8adb0,.94,0,.58,1),shale:mat('shale',0xa9a7a5,.96,0,.55,1),floor:mat('floor',0xa8a6a2,.89,0,.64,1.1),granite:mat('granite',0xb7b5b1,.89,0,.65,.90),
 timber:mat('oak',0xa99c8b,.88,0,.58,.76),oak:mat('oak',0xc3b9ab,.84,0,.61,1.08),iron:mat('iron',0x6d7277,.65,.62,.48,1),rail:mat('iron',0xc2bec0,.40,.65,.24,.8),bronze:mat('bronze',0xc2a170,.53,.45,.46,.88),darkBronze:mat('bronze',0x7d6953,.77,.50,.48,.9),ore:mat('ore',0xac906b,.78,0,.65,.8),
 lamp:new THREE.MeshStandardMaterial({color:0xffdd9b,emissive:0xffa53c,emissiveIntensity:1.75,roughness:.48}),
 lampDark:new THREE.MeshStandardMaterial({color:0x532918,emissive:0x71310b,emissiveIntensity:.3,roughness:.65}),
 black:new THREE.MeshStandardMaterial({color:0x191b1d,roughness:1,metalness:.1}),
 crystal:new THREE.MeshStandardMaterial({color:0xb76e31,roughness:.32,metalness:.13,emissive:0x6f2806,emissiveIntensity:.18,flatShading:false}),
};
 const planks=materialCache.oak.clone();planks.map=materialCache.oak.map.clone();planks.normalMap=materialCache.oak.normalMap.clone();for(const t of [planks.map,planks.normalMap]){t.rotation=Math.PI/2;t.center.set(.5,.5);t.needsUpdate=true;}materialCache.planks=planks;return materialCache;
}
function softShadowTexture(){
 const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),grad=g.createRadialGradient(32,32,1,32,32,32);grad.addColorStop(0,'rgba(0,0,0,.52)');grad.addColorStop(.54,'rgba(0,0,0,.28)');grad.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=grad;g.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
function shadow(parent,m,x,z,w,d,y=.018){
 const o=mesh(new THREE.PlaneGeometry(w,d),m,x,y,z,parent);o.rotation.x=-Math.PI/2;o.castShadow=false;return o
}
function instances(parent,geometry,material,items,cast=true){
 // Small spatial batches keep instancing efficient while letting Three
 // cull whole stretches of sleepers, clips and rocks behind/outside camera.
 const chunks=new Map();
 for(const item of items){const z=item[0].elements[14],k=Math.floor(z/6);if(!chunks.has(k))chunks.set(k,[]);chunks.get(k).push(item)}
 for(const a of chunks.values()){const mesh=new THREE.InstancedMesh(geometry,material,a.length);a.forEach(([p,c],i)=>{mesh.setMatrixAt(i,p);if(c)mesh.setColorAt(i,c);});mesh.computeBoundingSphere();mesh.castShadow=cast;mesh.receiveShadow=true;parent.add(mesh)}
}
function cavern(scene,m){
 // Continuous irregular cross section, longitudinal ridges and naturally
 // asymmetric strata. The floor is separate physical stonework.
 const vs=[],uv=[],ids=[],nx=28,nz=140,z0=-5,z1=51;
 for(let j=0;j<=nz;j++){
  const z=lerp(z0,z1,j/nz),w=widthAt(z),h=heightAt(z),cx=center(z);
  for(let i=0;i<=nx;i++){
   const a=Math.PI*i/nx,s=Math.sin(a),c=Math.cos(a);
   const wob=.12*Math.sin(z*1.29+a*3.1)+.08*Math.sin(z*2.7-a*7)+.045*Math.cos(z*4.9+a*11);
   const x=cx+c*(w+wob)+.05*s*Math.sin(z*1.7+a*2),y=.15+s*(h+wob*2.0);
   vs.push(x,y,z);uv.push(z/4.2,i/nx*(Math.PI*w/4.2));
   if(j<nz&&i<nx){const k=j*(nx+1)+i;ids.push(k,k+1,k+nx+2,k,k+nx+2,k+nx+1);}
  }
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vs,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ids);g.computeVertexNormals();
 // Inward-facing rock: the camera is inside a real cave.
 const wall=m.rock.clone();wall.side=THREE.DoubleSide;const cave=mesh(g,wall,0,0,0,scene);cave.castShadow=false;
 const floor=mesh(new THREE.PlaneGeometry(10.2,56),m.floor,0,.002,23,scene);floor.rotation.x=-Math.PI/2;floor.material=floor.material.clone();floor.material.map=floor.material.map.clone();floor.material.map.repeat.set(3.2,15);floor.material.normalMap=floor.material.normalMap.clone();floor.material.normalMap.repeat.copy(floor.material.map.repeat);
 // Geometric flagstones, offset courses, irregular edges, genuine depth.
 const geom=[];for(let i=0;i<9;i++){
  const points=[];for(let k=0;k<8;k++){let a=2*Math.PI*k/8,rx=(k%2?.54:.64)*rand(.9,1.1),rz=(k%2?.45:.60)*rand(.9,1.1);points.push([Math.cos(a)*rx,Math.sin(a)*rz]);}
  const sh=new THREE.Shape(points.map(p=>new THREE.Vector2(...p))),g=new THREE.ExtrudeGeometry(sh,{depth:.07,bevelEnabled:true,bevelThickness:.018,bevelSize:.022,bevelSegments:1,curveSegments:1,steps:1});g.rotateX(-Math.PI/2);g.translate(0,-.045,0);geom.push(g);
 }
 const objects=geom.map(g=>({g,a:[]}));
 for(let z=-4.5;z<50;z+=.70){
  const w=widthAt(z),cx=center(z),offset=(Math.round(z/.7)%2)*.34;
  for(let x=-w-.25+offset;x<w+.3;x+=.82){
   if(Math.abs(x)<w-.75||rnd()<.63)continue;let id=Math.floor(rnd()*objects.length),p=new THREE.Object3D();p.position.set(cx+x+rand(-.055,.055),rand(-.014,.016),z+rand(-.04,.04));p.rotation.y=rand(-.14,.14);p.scale.set(rand(.65,.85),.42,rand(.55,.74));p.updateMatrix();
   objects[id].a.push([p.matrix.clone(),shade(0xd2c7b5,rand(.68,1.12))]);
  }
 }
 for(const v of objects)instances(scene,v.g,m.granite,v.a,false)
 // Jagged secondary rock masses soften the shaft profile. Each is actual
 // stone volume, shape and scale varied instead of a repeating wall sprite.
 const variants=[];
 for(let i=0;i<5;i++){
  const g=new THREE.SphereGeometry(1,12,9),a=g.attributes.position;
  for(let k=0;k<a.count;k++){const x=a.getX(k),y=a.getY(k),z=a.getZ(k),n=1+.14*Math.sin(x*5.1+y*3.17+i)*Math.cos(z*4.3-y*2.0)+.075*Math.sin((x+y-z)*12+i);a.setXYZ(k,x*n,y*n,z*n)}a.needsUpdate=true;g.computeVertexNormals();variants.push({g,a:[]});
 }
 for(let z=-3;z<50;z+=rand(.58,1.14)){
  for(const sign of [-1,1]){
   const w=widthAt(z),x=center(z)+sign*(w-rand(.05,.25)),p=new THREE.Object3D();p.position.set(x,rand(.28,.92),z+rand(-.35,.35));p.rotation.set(rand(-.5,.4),rand(-3.1,3.1),rand(-.35,.55));p.scale.set(rand(.29,.57),rand(.44,.9),rand(.48,1.12));p.updateMatrix();variants[Math.floor(rnd()*variants.length)].a.push([p.matrix.clone(),shade(0xb7aca1,rand(.65,1.06))]);
   // Only grounded natural rock masses. The continuous carved wall already
   // contains its own overhang geometry: an isolated upper boulder could
   // seem to float when the Fold exposes more of the side wall.
   if(rnd()<.44){
    // Retain the same deterministic stream for the remaining ground props,
    // doors and mineral clusters, without allocating an upper floating mesh.
    rand(1.7,2.6);rand(-.6,.6);
    rand(-.5,.4);rand(-3.1,3.1);rand(-.35,.55);
    rand(.3,.55);rand(.4,.8);rand(.55,1.0);rnd();rand(.68,1.05);
   }

  }
 }
 for(const v of variants)instances(scene,v.g,m.shale,v.a,true)
}
function tracks(scene,m){
 // Twin continuous curved steel rails with separate railhead, web and foot.
 const pathZ0=-4.5,pathZ1=38.6,step=.30,gauge=.95;
 const bpos=[],buv=[],bind=[],bn=Math.ceil((pathZ1-pathZ0)/step);
 for(let i=0;i<=bn;i++){const z=lerp(pathZ0,pathZ1,i/bn),x=center(z);const spread=.91+.07*Math.sin(z*1.7)+.035*Math.cos(z*5.1);bpos.push(x-spread,.012,z,x+spread,.012,z);buv.push(0,z*.8,1.4,z*.8);if(i<bn){let k=i*2;bind.push(k,k+1,k+3,k,k+3,k+2);}}
 const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(bpos,3));bg.setAttribute('uv',new THREE.Float32BufferAttribute(buv,2));bg.setIndex(bind);bg.computeVertexNormals();const bm=m.shale.clone();bm.color.multiplyScalar(.52);bm.side=THREE.DoubleSide;mesh(bg,bm,0,0,0,scene);

 function strip(xoff,w,y,h,material){
  const p=[],uv=[],idx=[],count=Math.ceil((pathZ1-pathZ0)/step);
  for(let i=0;i<=count;i++){const z=lerp(pathZ0,pathZ1,i/count),x=center(z)+xoff;
   p.push(x-w/2,y,z,x+w/2,y,z,x+w/2,y+h,z,x-w/2,y+h,z);
   for(let j=0;j<4;j++)uv.push(j/3,z*.55);
   if(i<count){const k=i*4;for(let j=0;j<4;j++){const a=k+j,b=k+(j+1)%4;idx.push(a,b,b+4,a,b+4,a+4);}}
  }const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();mesh(g,material,0,0,0,scene);
 }
 for(const x of [-gauge/2,gauge/2]){strip(x,.106,.045,.022,m.iron);strip(x,.042,.067,.042,m.iron);strip(x,.084,.109,.027,m.rail)}
 const tieGeom=roundedBox(1.59,.075,.19,.018),ties=[],boltGeom=new THREE.CylinderGeometry(.026,.029,.03,7),bolts=[];
 for(let z=-4.4;z<38.4;z+=.48){
  const p=new THREE.Object3D();p.position.set(center(z),.028,z);p.rotation.y=Math.atan2(center(z+.1)-center(z-.1),.2)*.7+rand(-.016,.016);p.updateMatrix();ties.push([p.matrix.clone(),shade(0xcab497,rand(.60,.98))]);
  for(const x of [-gauge/2-.078,-gauge/2+.078,gauge/2-.078,gauge/2+.078]){p.position.set(center(z)+x,.094,z);p.rotation.set(0,0,0);p.updateMatrix();bolts.push(p.matrix.clone());}
 }
 for(const [g,mat,a] of [[tieGeom,m.timber,ties],[boltGeom,m.iron,bolts.map(x=>[x,null])]])instances(scene,g,mat,a,true)
}
function stoneArch(parent,m,cx,z,inner,thick,baseY,depth=.68,full=false){
 const pieces=full?24:13,angles=full?Math.PI*2:Math.PI;
 for(let i=0;i<pieces;i++){
  const a=i*angles/pieces+.012,b=(i+1)*angles/pieces-.012,pts=[];
  for(const ang of [a,(a+b)/2,b])pts.push([inner*Math.cos(ang),inner*Math.sin(ang)]);
  for(const ang of [b,(a+b)/2,a])pts.push([(inner+thick)*Math.cos(ang),(inner+thick)*Math.sin(ang)]);
  const o=uvShape(parent,m.granite,pts,depth,cx,baseY,z,.018);o.material=o.material.clone();o.material.color.multiplyScalar(rand(.76,1.08));
 }
 if(!full)for(const sign of [-1,1]){
  const n=4,h=baseY/n;
  for(let i=0;i<n;i++){const x=cx+sign*(inner+thick/2);box(parent,m.granite,thick+.035,h-.025,depth+.045,x,h*(i+.5),z,.035);}
  box(parent,m.granite,thick+.22,.22,depth+.20,cx+sign*(inner+thick*.5),.11,z,.035);
  box(parent,m.bronze,thick+.12,.07,depth+.14,cx+sign*(inner+thick*.5),baseY-.03,z,.012);
 }
}
function bulkhead(scene,m,z,r,baseY,round=false){
 const cx=center(z),w=widthAt(z),h=heightAt(z),th=.50;
 stoneArch(scene,m,cx,z,r,th,baseY,.66,round);
 // Fill the material outside the arch with irregular massive quarry stone,
 // leaving only the real aperture. Thickness persists when camera crosses it.
 const xEdge=r+th;
 for(const sign of [-1,1]){
  for(let y=.35;y<h-.1;y+=.65){
   let x1=xEdge, x2=w+.55;
   if(round&&y>baseY+r*.68)x1=Math.max(xEdge*.62,Math.sqrt(Math.max(0,(r+th)**2-(y-baseY)**2)));
   if(!round&&y>baseY+r*.72)x1=Math.max(xEdge*.64,Math.sqrt(Math.max(0,(r+th)**2-(y-baseY)**2)));
   if(y>baseY+r+th-.04)x1=0;
   if(x1===0)continue;
   if(x2>x1+.02)box(scene,m.rock,x2-x1,.70,.70,cx+sign*((x2+x1)*.5),y,z,.04);
  }
 }
 let top=baseY+r+th-.12;if(h>top)box(scene,m.shale,w*2+.9,h-top+.4,.68,cx,top+(h-top+.4)/2,z,.06);
 // Threshold stone sill flush with the route, no floating blocks.
 if(round){const y=.09;box(scene,m.granite,2*r+.1,.12,.76,cx,y-.08,z,.03)}
 return cx;
}
function lampUnit(scene,m,lights,x,y,z,brightness=1){
 const g=new THREE.Group();g.position.set(x,y,z);scene.add(g);
 // Solid bronze lantern, warm glass cylinder inside a real protective cage.
 cyl(g,m.darkBronze,.126,.159,.095,0,-.22,0,12);cyl(g,m.darkBronze,.145,.12,.078,0,.19,0,12);
 const glass=cyl(g,m.lamp,.104,.114,.34,0,-.013,0,16);glass.castShadow=false;
 for(let i=0;i<8;i++){const a=i/8*2*Math.PI;beam(g,m.iron,[Math.cos(a)*.121,-.18,Math.sin(a)*.121],[Math.cos(a)*.117,.17,Math.sin(a)*.117],.019,.019);}
 for(const y of [-.14,.14]){const r=axisRing(g,m.bronze,.122,.016,0,y,0);r.rotation.x=Math.PI/2}
 cyl(g,m.bronze,.035,.075,.09,0,.272,0,10);const hook=axisRing(g,m.iron,.065,.016,0,.36,0);
 const pl={x,y,z,brightness};lights.push(pl);
}
function wallLamp(scene,m,lights,z,sign,y=2.35){
 const cx=center(z),h=heightAt(z);
 const wall=cx+sign*widthAt(z)*Math.sqrt(Math.max(.12,1-((y+.24-.15)/h)**2)),x=wall-sign*.38;
 // The bracket begins at the actual sloping cave wall and projects into
 // the shaft. Its glass and light are no longer partly buried in the rock.
 beam(scene,m.iron,[wall+sign*.11,y+.24,z],[x,y+.24,z],.05,.05);
 beam(scene,m.iron,[x,y+.24,z],[x,y+.06,z],.025,.025);
 lampUnit(scene,m,lights,x,y-.29,z,1.02);
}
function supports(scene,m,z,lights,kind=0){
 const cx=center(z),w=widthAt(z)-.35,h=heightAt(z)-.65;
 // Three-dimensional, tapered architectural timbers, correctly anchored.
 for(const s of [-1,1]){
  const x=cx+s*w;box(scene,m.granite,.48,.36,.53,x,.18,z,.045);
  beam(scene,m.timber,[x,.34,z],[x-s*.09,h-.38,z],.27,.28);
  beam(scene,m.oak,[x-s*.07,h-.87,z],[cx+s*(w-.92),h-.10,z],.21,.26);
  for(const y of [.48,h-.71]){box(scene,m.iron,.31,.095,.34,x-s*.03,y,z,.012);}
 }
 beam(scene,m.oak,[cx-w-.05,h-.13,z],[cx+w+.05,h-.13,z],.29,.34);
 if(kind){for(const s of [-1,1]){const x=cx+s*(w-.58);beam(scene,m.iron,[x,h-.28,z],[x,h-.48,z],.03,.03);lampUnit(scene,m,lights,x,h-.75,z,1.1)}}
}
function crate(scene,m,x,z,w=.63,h=.52,d=.57){
 box(scene,m.timber,w,h,d,x,h/2,z,.025);
 for(const a of [-1,1])for(const b of [-1,1])box(scene,m.oak,.048,h+.015,.055,x+a*w*.47,h/2,z+b*d*.48,.006);
 for(const y of [.09,h-.09]){box(scene,m.iron,w+.03,.052,.044,x,y,z-d/2-.015,.004);box(scene,m.iron,w+.03,.052,.044,x,y,z+d/2+.015,.004)}
 for(const s of [-1,1])beam(scene,m.oak,[x-w/2+.05,.05,z+s*(d/2+.012)],[x+w/2-.05,h-.05,z+s*(d/2+.012)],.09,.035);
}
function mineCart(scene,m,x,z,rotation=.08){
 const g=new THREE.Group();g.position.set(x,.10,z);g.rotation.y=rotation;scene.add(g);
 box(g,m.iron,.94,.18,1.35,0,.25,0,.04);
 for(const s of [-1,1])for(const f of [-1,1]){const o=cyl(g,m.iron,.19,.19,.105,s*.49,.14,f*.43,16);o.rotation.z=Math.PI/2;const hub=cyl(g,m.bronze,.075,.075,.12,s*.54,.14,f*.43,12);hub.rotation.z=Math.PI/2;}
 // Open bucket shell; dark ore inside rather than a solid toy box.
 box(g,m.iron,.88,.075,1.18,0,.39,0,.015);
 for(const s of [-1,1]){const pts=[[-.60,.39],[-.65,.91],[.65,.91],[.60,.39]];const o=uvShape(g,m.iron,pts,.055,s*.46,0,0,.012);o.rotation.y=Math.PI/2;o.rotation.z=0;}
 for(const s of [-1,1]){const pts=[[-.42,.39],[-.49,.91],[.49,.91],[.42,.39]];uvShape(g,m.iron,pts,.055,0,0,s*.60,.012);}
 box(g,m.bronze,.99,.08,.063,0,.94,-.63,.012);box(g,m.bronze,.99,.08,.063,0,.94,.63,.012);
 for(let i=0;i<14;i++){const o=mesh(new THREE.DodecahedronGeometry(rand(.11,.18),0),i%4?m.shale:m.ore,rand(-.30,.3),rand(.47,.66),rand(-.42,.42),g);o.rotation.set(rand(0,2),rand(0,2),rand(0,2));}
}
function oreCluster(scene,m,x,y,z,scale=1){
 const rock=mesh(new THREE.DodecahedronGeometry(.4*scale,1),m.ore,x,y+.10*scale,z,scene);rock.scale.set(1.3,.55,1.04);rock.rotation.y=rand(0,6);
 for(let i=0;i<5;i++){
 const h=rand(.24,.60)*scale,r=rand(.05,.14)*scale,p=new THREE.Group();p.position.set(x+rand(-.22,.22)*scale,y+.12*scale,z+rand(-.21,.21)*scale);p.rotation.set(rand(-.5,.5),rnd()*6,rand(-.5,.5));scene.add(p);
 const shaft=cyl(p,m.crystal,r*.78,r,h*.68,0,h*.33,0,5),tip=cyl(p,m.crystal,0,r*.78,h*.32,0,h*.84,0,5);shaft.castShadow=tip.castShadow=true;
 }
}
function roomArt(scene,m,lights,shadeM){
 // Each area has its own meaningful geometry instead of duplicate tunnel walls.
 for(const z of [-1.0,3.5,8.4,11.2,17.4,22.7,25.5,31.0,37.7,40.5])supports(scene,m,z,lights,[3.5,11.2,25.5,40.5].includes(z)?1:0);
 for(const z of [1.4,5.0,9.3,13.2,16.3,19.1,23.5,27.0,30.5,34.1,37.5,40.1,44.0]){
  wallLamp(scene,m,lights,z,1);if(Math.round(z)%2===0||z===5||z===34.1)wallLamp(scene,m,lights,z,-1);
 }
 for(const [z,s,k] of [[2.3,-1,1.1],[12.4,1,.75],[16.4,-1,1.2],[24.3,1,.8],[30.4,-1,1.2],[36.2,1,.85],[44.9,-1,1.25],[45.2,1,1.2]]){
  const x=center(z)+s*(widthAt(z)-.62);oreCluster(scene,m,x,.05,z,k);shadow(scene,shadeM,x,z,1.4,1.2,.026);
 }
 // Entrance: real supply alcove with carts, crates and worn pipework.
 mineCart(scene,m,center(1.9)-1.78,1.9,-.08);shadow(scene,shadeM,center(1.9)-1.78,1.9,1.55,1.85,.024);
 for(const [x,z] of [[1.95,2.3],[2.12,3.1],[1.92,16.3],[-1.95,28.7]]){crate(scene,m,center(z)+x,z);shadow(scene,shadeM,center(z)+x,z,1.11,1.1,.023);}
 for(const [z1,z2,s] of [[1,5,1],[13,19,-1],[28,34,1]]){
  const x=center((z1+z2)/2)+s*(widthAt((z1+z2)/2)-.35),y=2.78;
  beam(scene,m.darkBronze,[x,y,z1],[x,y,z2],.085,.085);
  for(let z=z1+.3;z<z2;z+=.92){const ring=axisRing(scene,m.iron,.066,.015,x,y,z);ring.rotation.x=0;beam(scene,m.iron,[x,y,z],[x+s*.21,y,z],.025,.025);}
 }
 // Middle excavation chamber: fixed winch assembly on its stone foundation.
 const z=16.95,x=center(z)-2.15;box(scene,m.granite,1.05,.19,1.3,x,.095,z,.04);
 box(scene,m.iron,.81,.24,1.05,x,.32,z,.04);
 for(const s of [-1,1]){box(scene,m.iron,.12,.73,.60,x+s*.35,.70,z,.024);const d=cyl(scene,m.bronze,.28,.28,.10,x+s*.37,.80,z,20);d.rotation.z=Math.PI/2;}
 const drum=cyl(scene,m.iron,.23,.23,.60,x,.80,z,20);drum.rotation.z=Math.PI/2;
 for(let i=0;i<7;i++){const ring=axisRing(scene,m.darkBronze,.235,.013,x-.29+i*.096,.8,z);ring.rotation.y=Math.PI/2}
 shadow(scene,shadeM,x,z,1.6,1.75,.026);
}
function woodGate(scene,m,index,r,baseY){
 const z=GATES[index],cx=bulkhead(scene,m,z,r,baseY,false),leaves=[];
 if(index===1){
  // Milled metal band reinforced by individual rivets around this industrial
  // lock, visually distinct from the original timber entrance.
  const a=axisRing(scene,m.darkBronze,r+.02,.055,cx,baseY,z-.38,Math.PI);
  for(const sign of [-1,1]){box(scene,m.iron,.15,baseY,.15,cx+sign*(r-.05),baseY/2,z-.39,.025);
   for(let j=0;j<4;j++)disk(scene,m.bronze,.041,.046,cx+sign*(r-.05),.28+j*.40,z-.49,8);
  }
  for(let i=0;i<13;i++){const a=i/12*Math.PI;disk(scene,m.bronze,.037,.039,cx+Math.cos(a)*(r+.04),baseY+Math.sin(a)*(r+.04),z-.46,8);}
 }

 for(const sign of [-1,1]){
  const g=new THREE.Group();g.position.set(cx+sign*r,0,z+.04);g.userData.moving=true;scene.add(g);
  // Each heavy wooden leaf is built from its own arched planks, bolt heads,
  // structural iron cross-braces and an actual hinge along the stone jamb.
  const inward=-sign,span=r-.027,n=index===1?4:6,w=span/n;
  for(let i=0;i<n;i++){
   const a=i*w,b=(i+1)*w-.013,topAt=t=>baseY+Math.sqrt(Math.max(0,r*r-(sign*r+inward*t)**2))-.035,pts=[[inward*a,.055],[inward*b,.055],[inward*b,topAt(b)],[inward*(a+b)/2,topAt((a+b)/2)],[inward*a,topAt(a)]];
   const o=uvShape(g,index===1?(i%2?m.iron:m.darkBronze):m.planks,pts,.14,0,0,0,.011);o.material=o.material.clone();o.material.color.multiplyScalar(rand(.79,1.08));
  }
  for(const y of [.44,1.32,2.07]){
   box(g,index===1?m.bronze:m.iron,span-.035,.095,.04,inward*span/2,y,-.101,.012);
   for(let i=0;i<5;i++){const xx=inward*(.10+i*(span-.2)/4);const b=disk(g,m.bronze,.027,.02,xx,y,-.128,8);}
  }
  if(index===0)beam(g,m.iron,[inward*.05,.48,-.105],[inward*(span-.055),1.31,-.105],.08,.04);
  else{
   for(let j=0;j<3;j++){const xx=inward*(.17+j*.38);box(g,m.iron,.075,1.55,.09,xx,1.16,-.122,.016);for(const y of [.45,.85,1.25,1.65])disk(g,m.bronze,.025,.02,xx,y,-.184,7)}
   const hub=disk(g,m.darkBronze,.19,.075,inward*(span-.2),1.20,-.16,24);axisRing(g,m.bronze,.15,.025,inward*(span-.2),1.20,-.215);
  }
  for(const y of [.38,1.42,2.2]){
   cyl(g,m.darkBronze,.077,.077,.19,0,y,0,12);
   box(g,m.iron,.15,.115,.18,inward*.035,y,0,.012);
  }
  const lock=axisRing(g,m.bronze,.065,.016,inward*(span-.13),1.25,-.145);leaves.push({g,sign});
 }
 return {set:p=>{for(const {g,sign}of leaves)g.rotation.y=sign*Math.PI*.53*p;},z,x:cx,openWidth:r*2,top:baseY+r};
}
function vaultGate(scene,m){
 const z=GATES[2],r=1.73,cy=1.80,cx=bulkhead(scene,m,z,r,cy,true);
 // Recessed carved ring, physical bronze and iron detail. The cylindrical
 // door has real thickness and rolls into an architectural side pocket.
 for(const [R,t,Z,mat] of [[r+.03,.052,z-.41,m.bronze],[r+.22,.035,z-.40,m.darkBronze],[r+.48,.027,z-.39,m.bronze]])axisRing(scene,mat,R,t,cx,cy,Z);
 const disc=new THREE.Group();disc.position.set(cx,cy,z+.045);disc.userData.moving=true;scene.add(disc);
 disk(disc,m.darkBronze,r-.075,.22,0,0,0,64);
 disk(disc,m.bronze,r-.138,.08,0,0,-.145,64);disk(disc,m.iron,r-.25,.07,0,0,-.195,64);
 for(const [R,t] of [[r-.12,.048],[r-.27,.022],[r*.67,.038],[r*.40,.038]])axisRing(disc,m.bronze,R,t,0,0,-.256);
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6,ux=Math.cos(a),uy=Math.sin(a),p=1.20;
  const bolt=disk(disc,m.bronze,.055,.05,ux*(r-.19),uy*(r-.19),-.275,8);
  if(i%2===0){beam(disc,m.darkBronze,[ux*.40,uy*.4,-.23],[ux*p,uy*p,-.23],.13,.09);disk(disc,m.bronze,.065,.06,ux*p,uy*p,-.30,10)}
 }
 disk(disc,m.bronze,.30,.15,0,0,-.32,28);disk(disc,m.iron,.13,.11,0,0,-.43,18);axisRing(disc,m.bronze,.47,.035,0,0,-.44);
 for(let i=0;i<6;i++){const a=i*Math.PI/3;beam(disc,m.bronze,[Math.cos(a)*.12,Math.sin(a)*.12,-.444],[Math.cos(a)*.45,Math.sin(a)*.45,-.444],.038,.038)}
 // Stone-and-metal housing into which the moving disc is visibly received.
 const wallX=cx+2.35;box(scene,m.granite,.46,3.72,.44,wallX,1.85,z-.43,.07);
 box(scene,m.darkBronze,.105,3.63,.10,wallX-.255,1.85,z-.69,.014);
 return {set:p=>{disc.position.x=cx+p*3.96;disc.rotation.z=p*-2.0;},z,x:cx,openWidth:r*2,top:cy+r};
}
function altar(scene,m,shadeM,lights){
 const z=ALTAR,x=center(z);
 // The altar belongs to the cavern: a fixed fitted base, stone plinth,
 // bronze ornamental insets, top cap with two unobstructed sockets.
 box(scene,m.granite,2.42,.16,1.92,x,.08,z,.055);
 box(scene,m.granite,2.08,.17,1.65,x,.245,z,.045);
 box(scene,m.shale,1.66,.73,1.30,x,.69,z,.045);
 for(const s of [-1,1]){
  box(scene,m.granite,.26,.80,1.22,x+s*.73,.70,z,.045);
  box(scene,m.bronze,.078,.69,.038,x+s*.70,.70,z-.67,.010);
 }
 box(scene,m.granite,1.91,.16,1.47,x,1.115,z,.05);
 box(scene,m.darkBronze,1.82,.05,1.38,x,1.208,z,.015);box(scene,m.darkBronze,1.77,.06,.053,x,.31,z-.667,.009);box(scene,m.bronze,1.74,.048,.045,x,1.017,z-.667,.009);
 // front medallion and bronze border integrated into stone, not a crate.
 const frontZ=z-.671;disk(scene,m.darkBronze,.268,.065,x,.72,frontZ,32);axisRing(scene,m.bronze,.222,.022,x,.72,frontZ-.055);
 disk(scene,m.bronze,.059,.055,x,.72,frontZ-.075,12);
 for(let i=0;i<6;i++){const a=i*Math.PI/3;beam(scene,m.bronze,[x+Math.cos(a)*.055,.72+Math.sin(a)*.055,frontZ-.074],[x+Math.cos(a)*.205,.72+Math.sin(a)*.205,frontZ-.074],.023,.022);}
 for(const s of [-1,1]){const bx=x+s*.43;const o=cyl(scene,m.bronze,.166,.182,.027,bx,1.249,z-.15,24);o.castShadow=false;const ring=axisRing(scene,m.darkBronze,.16,.012,bx,1.267,z-.15);ring.rotation.x=Math.PI/2;}
 shadow(scene,shadeM,x,z,3.15,2.8,.028);
 // Wide rear cavern enclosed by genuine stone geometry and a shrine arch.
 stoneArch(scene,m,x,47.55,2.02,.52,1.50,.66,false);
 for(const s of [-1,1]){
  const xx=x+s*2.10;box(scene,m.granite,.58,.26,.64,xx,.13,45.3,.04);
  beam(scene,m.bronze,[xx,.25,45.3],[xx,1.65,45.3],.09,.09);
  lampUnit(scene,m,lights,xx,1.89,45.3,1.35);
  oreCluster(scene,m,x+s*2.42,.06,46.6,1.15);
 }
 // Rear closed rock wall, shaped deep inside the cavern, not an image.
 const bvs=[],buv=[],bids=[],bx=16,by=12;
 for(let j=0;j<=by;j++)for(let i=0;i<=bx;i++){
  const xx=x+lerp(-4,4,i/bx),yy=lerp(-.10,6,j/by),zz=50.15-.58*Math.cos((xx-x)*.64)-.40*Math.sin(yy*.95)+.14*Math.sin(xx*2.9+yy*4.6);
  bvs.push(xx,yy,zz);buv.push((xx-x)*.30,yy*.30);if(i<bx&&j<by){const k=j*(bx+1)+i;bids.push(k,k+bx+1,k+1,k+1,k+bx+1,k+bx+2);}
 }
 const backG=new THREE.BufferGeometry();backG.setAttribute('position',new THREE.Float32BufferAttribute(bvs,3));backG.setAttribute('uv',new THREE.Float32BufferAttribute(buv,2));backG.setIndex(bids);backG.computeVertexNormals();const backMat=m.rock.clone();backMat.side=THREE.DoubleSide;mesh(backG,backMat,0,0,0,scene);
 return {x,z,top:1.267,items:[[x-.43,1.267,z-.15],[x+.43,1.267,z-.15]]};
}
function batchStatic(root){
 root.updateMatrixWorld(true);
 const inverse=root.matrixWorld.clone().invert(),groups=new Map(),moving=[];
 function visit(node){
  if(node!==root&&node.userData.moving){moving.push(node);return}
  if(node.isMesh&&!node.isInstancedMesh&&node.geometry&&node.material&&!Array.isArray(node.material)){
   const mat=node.material,key=[mat.map?.uuid||'',mat.normalMap?.uuid||'',mat.roughness,mat.metalness,mat.side,mat.transparent,mat.opacity,mat.emissive?.getHex()||0,mat.emissiveIntensity,mat.type,root.userData.moving?'moving':Math.floor(node.getWorldPosition(new THREE.Vector3()).z/8)].join('|');
   if(!groups.has(key))groups.set(key,{mat,items:[]});groups.get(key).items.push(node);return;
  }
  for(const child of [...node.children])visit(child)
 }
 visit(root);
 for(const {mat,items} of groups.values()){
  if(items.length<2)continue;
  const pp=[],nn=[],tt=[],cc=[];
  for(const o of items){
   const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone(),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,v=new THREE.Vector3(),nv=new THREE.Vector3(),mw=inverse.clone().multiply(o.matrixWorld),nm=new THREE.Matrix3().getNormalMatrix(mw),c=o.material.color||C(0xffffff);
   for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).applyMatrix4(mw);pp.push(v.x,v.y,v.z);
    nv.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();nn.push(nv.x,nv.y,nv.z);
    tt.push(u?u.getX(i):0,u?u.getY(i):0);cc.push(c.r,c.g,c.b);
   }
   o.removeFromParent();g.dispose()
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(tt,2));geo.setAttribute('color',new THREE.Float32BufferAttribute(cc,3));geo.computeBoundingSphere();
  const material=mat.clone();material.color.set(0xffffff);material.vertexColors=true;const merged=new THREE.Mesh(geo,material);merged.receiveShadow=true;merged.castShadow=!material.transparent;root.add(merged)
 }
 for(const g of moving)batchStatic(g);
}
function buildScene(m){
 rnd=rng(5293); // Re-entry rebuilds identical procedural rocks and details.
 const scene=new THREE.Scene();scene.background=C(0x17120e);scene.fog=new THREE.FogExp2(0x171719,.026);
 const hemi=new THREE.HemisphereLight(0xc3cdd8,0x6a645c,1.55);scene.add(hemi);
 const diffuse=new THREE.AmbientLight(0xc6cbd2,.53);scene.add(diffuse);
 const lights=[],shadeM=new THREE.MeshBasicMaterial({map:softShadowTexture(),transparent:true,opacity:.83,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 cavern(scene,m);tracks(scene,m);roomArt(scene,m,lights,shadeM);
 const gates=[woodGate(scene,m,0,1.48,1.75),woodGate(scene,m,1,1.43,1.72),vaultGate(scene,m)],pedestal=altar(scene,m,shadeM,lights);batchStatic(scene);
 for(let i=0;i<3;i++){const z=GATES[i],p=new THREE.SpotLight(i===2?0xffca99:0xffe0bc,i===2?25:18,8,Math.PI*.27,.72,2);p.position.set(center(z)-.40,2.68,z-2.0);p.target.position.set(center(z),1.2,z);scene.add(p,p.target);}

 // Only a limited number of nearest physical lanterns are actually lit on
 // mobile (fixed positions, smoothly varying contributions). Every lantern is
 // a real emissive model, retained across the continuous camera traversal.
 const lightSlots=[];for(let i=0;i<6;i++){const p=new THREE.PointLight(0xffd0ad,35,10.5,2);scene.add(p);lightSlots.push(p)}
 const fill=new THREE.PointLight(0xd8e3f1,5.5,9,2);scene.add(fill);
 const key=new THREE.SpotLight(0xffd3aa,12,12,Math.PI*.29,.61,2);key.castShadow=true;key.shadow.mapSize.set(512,512);key.shadow.camera.near=.20;key.shadow.camera.far=14;key.shadow.bias=-.0002;key.shadow.normalBias=.035;scene.add(key,key.target);
 return {scene,gates,lights,lightSlots,fill,key,pedestal,shadeM};
}
export async function createMineView(canvas){
 const m=await materials(),{scene,gates,lights,lightSlots,fill,key,pedestal,shadeM}=buildScene(m);
 const renderer=new THREE.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'});
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.setClearColor(0x17120e,1);
 const camera=new THREE.PerspectiveCamera(72,.5625,.055,36);let disposed=false,lastWidth=0,lastHeight=0,ratio=1,cameraZ=STOPS[0],doorStates=[0,0,0],keySrc=null,doorDirty=true;
 const v=new THREE.Vector3();
 function setGate(i,p){const before=doorStates[i];doorStates[i]=clamp(p,0,1);gates[i].set(doorStates[i]);if(Math.floor(before*6)!==Math.floor(doorStates[i]*6)||doorStates[i]===0||doorStates[i]===1)doorDirty=true;}
 function gateState(cleared){for(let i=0;i<3;i++)setGate(i,i<cleared?1:0)}
 function fit(q){const r=canvas.getBoundingClientRect();const w=Math.max(1,r.width),h=Math.max(1,r.height),p=Math.min(devicePixelRatio||1,1.4,1200/w,1600/h)*q;if(w!==lastWidth||h!==lastHeight||Math.abs(p-ratio)>.02){lastWidth=w;lastHeight=h;ratio=p;renderer.setPixelRatio(p);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}}
 function draw(z=STOPS[0],quality=1,bob=0){
  if(disposed)throw Error('Galleria non disponibile');
  fit(quality);cameraZ=z;const sway=Math.sin(z*6.8)*.020*Math.sin(Math.PI*clamp(bob,0,1)),rise=Math.cos(z*12.8)*.018*Math.sin(Math.PI*clamp(bob,0,1));
  const x=center(z),direction=(center(z+1.2)-center(z-.4))*.24;
  const nearAltar=clamp((z-36.5)/(FINAL-36.5),0,1);
  camera.position.set(lerp(x,pedestal.x,nearAltar*.52)+sway,EYE+rise,z);
  camera.lookAt(lerp(x+direction,pedestal.x,nearAltar),lerp(EYE-.085,1.45,nearAltar),lerp(z+4.0,pedestal.z,nearAltar));
  // Light positions remain stationary in the world. Select nearest fixtures,
  // and fade distant pools according to distance rather than moving the lights.
  const rank=[...lights].sort((a,b)=>Math.abs(a.z-z)-Math.abs(b.z-z));
  for(let i=0;i<lightSlots.length;i++){const src=rank[i],p=lightSlots[i];p.position.set(src.x-Math.sign(src.x-center(src.z))*.09,src.y,src.z);p.intensity=27*src.brightness*(1-clamp((Math.abs(src.z-z)-10)/13,0,1));}
  fill.position.set(x,EYE+.58,z-.58);fill.intensity=5.8;
  const source=rank[0],kid=source.z+':'+source.x;if(kid!==keySrc){keySrc=kid;key.position.set(source.x-Math.sign(source.x-center(source.z))*.14,source.y+.18,source.z);key.target.position.set(center(source.z),.15,source.z+1.9);doorDirty=true;}
  if(doorDirty&&quality>=.8){renderer.shadowMap.needsUpdate=true;doorDirty=false;}
  renderer.render(scene,camera);
  canvas.dataset.cameraZ=z.toFixed(3);canvas.dataset.cameraFov=camera.fov.toFixed(3);canvas.dataset.renderQuality=quality.toFixed(2);canvas.dataset.drawCalls=String(renderer.info.render.calls);canvas.dataset.triangles=String(renderer.info.render.triangles);canvas.dataset.gates=doorStates.map(p=>p.toFixed(3)).join(',');
 }
 function project(x,y,z){v.set(x,y,z).project(camera);return [(v.x+1)*.5,(1-v.y)*.5];}
 function gateHotspot(i,control){const g=gates[i],a=project(g.x-g.openWidth*.48,0.12,g.z),b=project(g.x+g.openWidth*.48,g.top-.05,g.z),l=Math.min(a[0],b[0]),r=Math.max(a[0],b[0]),top=Math.min(a[1],b[1]),bot=Math.max(a[1],b[1]);Object.assign(control.style,{left:((l+r)*50)+'%',top:((top+bot)*50)+'%',width:Math.max(16,(r-l)*100)+'%',height:Math.max(20,(bot-top)*100)+'%'});}
 function rewards(group){const controls=[...group.querySelectorAll('.r170-landmark-reward')];for(let i=0;i<controls.length;i++){const [x,y,z]=pedestal.items[i],p=project(x,y,z),q=project(x,y+.43,z),l=project(x-.22,y,z),r=project(x+.22,y,z),w=Math.abs(r[0]-l[0])*100,h=Math.abs(q[1]-p[1])*100;Object.assign(controls[i].style,{left:p[0]*100+'%',top:p[1]*100+'%',width:Math.max(w,9)+'%',height:Math.max(h,7)+'%'});}}
 function dispose(){if(disposed)return;disposed=true;renderer.dispose();const geom=new Set(),mats=new Set();scene.traverse(o=>{if(o.geometry&&!Object.values(geomCache).includes(o.geometry))geom.add(o.geometry);if(o.material&&!Object.values(m).includes(o.material))mats.add(o.material)});for(const g of geom)g.dispose();for(const mat of mats)mat.dispose();shadeM.map.dispose();}
 return {draw,dispose,setGate,gateState,gateHotspot,rewards,stops:[...STOPS],thresholds:[...GATES],end:FINAL};
}
