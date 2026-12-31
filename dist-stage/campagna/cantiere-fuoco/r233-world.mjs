/* R233 — one connected foundry / lower chamber, using the original art as
 * material reference. No photo backdrop, fake zoom or reverse video.
 * Camera, hatch, railings, both floors and all five rigid chests share units. */
import * as T from '../../valigia3d/three/build/three.module.js';

const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const CY=4.2, EYE=1.64, FIRST=-.25, STEPS=18, RUN=.43, RISE=CY/STEPS, END=FIRST-RUN*STEPS, OPEN_REAR=-5.28;
const TOP_Z=8.35, TOP_EYE=2.38, CHEST_Z=2.75, BOT_Z=END-.95;
export function makeFoundry({host,upper,lower,shaft,chest,openChest,hatch,fragment,materials}){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.35));
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.NoToneMapping;renderer.toneMappingExposure=1.0;
 renderer.domElement.className='fc-r233-world';renderer.domElement.setAttribute('aria-hidden','true');host.append(renderer.domElement);
 const scene=new T.Scene();scene.background=new T.Color(0x191313);
 const camera=new T.PerspectiveCamera(78,1,.045,75);
 const disposables=[];const track=x=>(disposables.push(x),x);
 const tex=(c)=>{let t=track(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t};
 function crop(img,x,y,w,h,repeatX=1,repeatY=1){
  const c=document.createElement('canvas');c.width=Math.max(16,Math.round(w));c.height=Math.max(16,Math.round(h));let g=c.getContext('2d');g.drawImage(img,x,y,w,h,0,0,c.width,c.height);let t=tex(c);if(repeatX!==1||repeatY!==1){t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.repeat.set(repeatX,repeatY)}return t;
 }
 // Rectify the authored oblique front/side photographs onto physical face UVs.
 // Bilinear sampling gives artwork on the mesh, rather than a skewed sprite.
 function rectify(img,quad,w=256,h=192){
  const src=document.createElement('canvas');src.width=img.naturalWidth;src.height=img.naturalHeight;const sg=src.getContext('2d',{willReadFrequently:true});sg.drawImage(img,0,0);const data=sg.getImageData(0,0,src.width,src.height).data;
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),out=g.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=x/(w-1),v=y/(h-1),a=quad[0],b=quad[1],d=quad[3],e=quad[2];const X=Math.max(0,Math.min(src.width-1,Math.round((a[0]*(1-u)+b[0]*u)*(1-v)+(d[0]*(1-u)+e[0]*u)*v))),Y=Math.max(0,Math.min(src.height-1,Math.round((a[1]*(1-u)+b[1]*u)*(1-v)+(d[1]*(1-u)+e[1]*u)*v)));const k=(Y*src.width+X)*4,j=(y*w+x)*4;
   if(data[k+3]<120){out.data[j]=61;out.data[j+1]=39;out.data[j+2]=28;out.data[j+3]=255}else{out.data[j]=data[k];out.data[j+1]=data[k+1];out.data[j+2]=data[k+2];out.data[j+3]=255;}
  }
  g.putImageData(out,0,0);return tex(c);
 }
 const lam=(map,color=0xffffff,extra={})=>track(new T.MeshLambertMaterial({map,color,...extra}));
 const std=(map,color,roughness=.65,metalness=.1)=>track(new T.MeshStandardMaterial({map,color,roughness,metalness}));
 const raw=(map,color=0xffffff,extra={})=>track(new T.MeshBasicMaterial({map,color,...extra}));
 // Original material atlas created for this foundry: orthographic neutral albedo,
 // no baked objects or scene illumination. Geometry gets actual diffuse light.
 const side=materials.naturalWidth/2,sh=materials.naturalHeight/2;
 const tile=(col,row,rx=1,ry=1)=>crop(materials,col*side+2,row*sh+2,side-4,sh-4,rx,ry);
 const brickMap=tile(0,0,2,2),brick=lam(brickMap,0xded7ce);
 const sideStone=std(tile(0,0,3,2),0xd6d0c8,.93,.01);sideStone.bumpMap=sideStone.map;sideStone.bumpScale=.045;
 const archStone=std(crop(materials,10,13,Math.floor(side*.48),Math.floor(sh*.20),1,1),0xc7c1bc,.88,.01);archStone.map.wrapS=archStone.map.wrapT=T.RepeatWrapping;archStone.bumpMap=archStone.map;archStone.bumpScale=.025;
 const rock=std(tile(1,1,2,2),0xd4cdc4,.95,.0);rock.bumpMap=rock.map;rock.bumpScale=.055;
 const bronze=std(tile(0,1),0xcfa77a,.78,.22);
 const edge=std(tile(0,1),0xf0c7a2,.64,.34);
 const iron=std(tile(0,1,2,1),0x8e969c,.81,.13);
 const tread=std(tile(0,1,2,1),0xc0a895,.82,.16);
 const dark=lam(tile(1,1),0x756f69);
 const ember=raw(null,0xfc7628),lampMat=std(crop(upper,443,264,31,34),0xffdbc3,.43,.05);lampMat.emissive=new T.Color(0xffb76b);lampMat.emissiveIntensity=.9;
 const black=lam(tile(1,1),0x332c28);
 const upperFloorTex=tile(1,0),lowerFloorTex=tile(1,0);
 upperFloorTex.wrapS=upperFloorTex.wrapT=lowerFloorTex.wrapS=lowerFloorTex.wrapT=T.RepeatWrapping;upperFloorTex.offset.set(.19,.28);lowerFloorTex.offset.set(.47,.13);
 const floorMats=std(upperFloorTex,0xc5beb3,.48,.05),cavernFloor=std(lowerFloorTex,0xbeb8ac,.40,.06);floorMats.bumpMap=upperFloorTex;floorMats.bumpScale=.035;cavernFloor.bumpMap=lowerFloorTex;cavernFloor.bumpScale=.028;
  const shadowTex=(()=>{let c=document.createElement('canvas');c.width=c.height=128;let g=c.getContext('2d');let r=g.createRadialGradient(64,64,16,64,64,64);r.addColorStop(0,'rgba(15,9,5,.82)');r.addColorStop(.58,'rgba(18,9,4,.45)');r.addColorStop(1,'rgba(20,12,8,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return tex(c)})();
 const contact=raw(shadowTex,0xffffff,{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 const warmPoolTex=(()=>{let c=document.createElement('canvas');c.width=c.height=128;let g=c.getContext('2d');let r=g.createRadialGradient(64,64,1,64,64,64);r.addColorStop(0,'rgba(255,155,64,.28)');r.addColorStop(.28,'rgba(240,110,35,.18)');r.addColorStop(.63,'rgba(220,82,20,.05)');r.addColorStop(1,'rgba(220,80,20,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return tex(c)})();
 const poolMat=raw(warmPoolTex,0xffffff,{transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-1});
 const geomBox=track(new T.BoxGeometry(1,1,1)),geomPlane=track(new T.PlaneGeometry(1,1));
 function box(parent,x,y,z,w,h,d,m){let o=new T.Mesh(geomBox,m);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o}
 function plane(parent,x,y,z,w,h,m,rx=0,ry=0){let o=new T.Mesh(geomPlane,m);o.position.set(x,y,z);o.scale.set(w,h,1);o.rotation.set(rx,ry,0);parent.add(o);return o}
 function shadow(parent,x,y,z,w,d){return plane(parent,x,y+.012,z,w,d,contact,-Math.PI/2)}
 function warmPool(x,y,z,w,d){return plane(scene,x,y+.008,z,w,d,poolMat,-Math.PI/2)}
 function cyl(parent,a,b,r,m,segments=16){let av=new T.Vector3(...a),bv=new T.Vector3(...b),v=bv.clone().sub(av);let g=track(new T.CylinderGeometry(r,r,v.length(),segments));let o=new T.Mesh(g,m);o.position.copy(av).addScaledVector(v,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());parent.add(o);return o}
 function torus(parent,x,y,z,R,r,m,rx=0,ry=0,arc=Math.PI*2){let o=new T.Mesh(track(new T.TorusGeometry(R,r,8,32,arc)),m);o.position.set(x,y,z);o.rotation.set(rx,ry,0);parent.add(o);return o}
 function group(parent,x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
 function floor(y,zA,zB,half,mats,skipHole=false){
  function tile(x1,x2,z1,z2){
   const w=x2-x1,d=z2-z1;
   box(scene,(x1+x2)/2,y-.13,(z1+z2)/2,w,.24,d,dark);
   const geo=track(new T.PlaneGeometry(w,d));
   let uv=geo.attributes.uv;for(let i=0;i<uv.count;i++){const u=uv.getX(i),v=uv.getY(i);uv.setXY(i,(x1+u*w+half)/(half*2)*2.1,((z2-v*d)-zA)/3.1)}uv.needsUpdate=true;
   let m=new T.Mesh(geo,mats);m.position.set((x1+x2)/2,y,(z1+z2)/2);m.rotation.x=-Math.PI/2;scene.add(m);
  }
  if(skipHole){tile(-half,-1.02,zA,zB);tile(1.02,half,zA,zB);tile(-1.02,1.02,zA,OPEN_REAR);tile(-1.02,1.02,FIRST,zB);}else tile(-half,half,zA,zB);
 }
  floor(CY,-7.2,10.4,3.35,floorMats,true);
 // Raised entry sill, supporting the initial viewing height. Three shallow
 // real steps join it to the working floor, before the hatch approach.
 const entryRaise=TOP_EYE-EYE;
 for(let i=0;i<3;i++){const y=CY+entryRaise*(i+1)/3,z=7.1+i*.36;box(scene,0,y-entryRaise/6,z,6.65,entryRaise/3,.38,sideStone);box(scene,0,y+.004,z-.16,6.66,.018,.055,edge);}
 box(scene,0,CY+entryRaise/2,9.25,6.65,entryRaise,2.50,sideStone);
 plane(scene,0,CY+entryRaise+.012,9.25,6.66,2.50,floorMats,-Math.PI/2);
 floor(0,END-10.7,END+.24,3.5,cavernFloor,false);
 // Exact physical hole perimeter; no floor plane under the stairs.
 const holeW=2.04,holeD=FIRST-OPEN_REAR;
 for(const x of [-1.03,1.03])box(scene,x,CY+.035,(FIRST+OPEN_REAR)/2,.13,.10,holeD+.12,bronze);
 for(const z of [FIRST,OPEN_REAR])box(scene,0,CY+.035,z,holeW+.10,.10,.13,bronze);
 // Copper edging around the first opening identifies the hinge and makes it thick.
 const hinge=group(scene,0,CY+.125,OPEN_REAR);const hatchTex=crop(hatch,5,5,hatch.naturalWidth-10,hatch.naturalHeight-10);
 const hatchTop=std(hatchTex,0xe0b28a,.62,.46);
 box(hinge,0,0,holeD/2,1.94,.18,holeD-.05,[bronze,bronze,hatchTop,iron,bronze,bronze]);
 for(const x of [-.85,.85])box(hinge,x,.105,holeD*.50,.075,.05,holeD-.22,edge);
 for(const z of [.12,holeD-.14])box(hinge,0,.105,z,1.76,.05,.075,edge);
 for(const x of [-.84,.84])box(hinge,x,-.113,holeD*.50,.09,.08,holeD-.22,edge);
 for(const z of [.14,holeD*.34,holeD*.67,holeD-.14])box(hinge,0,-.116,z,1.77,.08,.096,edge);
 cyl(hinge,[-.79,-.12,.18],[.79,-.12,holeD-.18],.035,bronze,12);
 cyl(hinge,[.79,-.12,.18],[-.79,-.12,holeD-.18],.035,bronze,12);
 for(const x of [-.62,.62])cyl(scene,[x-.15,CY+.14,OPEN_REAR],[x+.15,CY+.14,OPEN_REAR],.075,edge);
 // actual three-dimensional handle (not a printed handle)
 cyl(hinge,[-.20,.12,holeD-.40],[-.20,.24,holeD-.40],.034,bronze);
 cyl(hinge,[.20,.12,holeD-.40],[.20,.24,holeD-.40],.034,bronze);
 cyl(hinge,[-.20,.24,holeD-.40],[.20,.24,holeD-.40],.035,bronze);
 const lock=group(hinge,.80,.19,holeD-.40);box(lock,0,.17,.02,.36,.30,.13,edge);torus(lock,0,.34,.02,.13,.035,edge,0,0,Math.PI);box(lock,0,.13,.092,.055,.09,.015,black);
 // Solid descending stair: steel treads with a genuine riser and two continuous rails.
 for(let i=0;i<STEPS;i++){
  const y=CY-RISE*(i+1),z=FIRST-RUN*(i+.5);
  box(scene,0,y-.15,z,1.95,.30,RUN+.002,tread);box(scene,0,y-.02,z+RUN*.48,1.98,.055,.045,edge);
  box(scene,0,y-.30,z,2.02,.29,RUN,iron);
 }
 for(const side of [-1,1]){
  const X=side*1.02;
  for(let i=0;i<=STEPS;i+=2){let y=CY-RISE*i,z=FIRST-RUN*i;cyl(scene,[X,y,z],[X,y+.86,z],.031,bronze,10);}
  cyl(scene,[X,CY+.88,FIRST],[X,.88,END],.048,bronze,12);
  cyl(scene,[X,CY+.43,FIRST],[X,.43,END],.025,iron,10);
  // Below the hatch, a stone-lined shaft carries the stairs into the chamber.
  for(let i=0;i<6;i++){let z=FIRST-1.6-i*1.05,y=CY-RISE*((FIRST-z)/RUN);
   box(scene,side*1.31,y-.13,z,.43,.45,1.08,rock);if(z<OPEN_REAR+.3)box(scene,side*1.32,y+1.0,z,.40,2.50,1.08,rock);
  }
  cyl(scene,[side*1.21,CY-.2,FIRST],[side*1.21,.20,END],.05,bronze,12);
 }
 // Upper foundry: massive rough-stone buttresses and vaulted ribs with real depth.
 const upperY=CY;
 for(const side of [-1,1]){
  box(scene,side*3.47,upperY+1.48,1.6,.38,3.0,17.4,sideStone);
  box(scene,side*3.30,upperY+.15,1.6,.36,.33,17.4,archStone);
  for(const z of [-5.5,-1.7,2.2,6.1,9.3]){
   box(scene,side*3.18,upperY+1.55,z,.43,3.12,.54,archStone);
   box(scene,side*3.17,upperY+.24,z,.62,.48,.72,archStone);
   box(scene,side*3.19,upperY+2.94,z,.56,.27,.68,archStone);
  }
 }
 function arch(z,y,r,thick,depth,mat){
  const rad=r,outer=r+thick;for(let i=0;i<18;i++){
   const a=Math.PI*i/18+.007,b=Math.PI*(i+1)/18-.007;
   let s=new T.Shape();s.moveTo(Math.cos(a)*rad,Math.sin(a)*rad);s.absarc(0,0,rad,a,b,false);s.lineTo(Math.cos(b)*outer,Math.sin(b)*outer);s.absarc(0,0,outer,b,a,true);s.closePath();
   let g=track(new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelThickness:.018,bevelSize:.018,bevelSegments:1,curveSegments:2}));
   // Extrude UVs are in world units; normalize so the stone map reads as rock on each segment.
   let U=g.attributes.uv,P=g.attributes.position,N=g.attributes.normal;for(let k=0;k<U.count;k++){let x=P.getX(k),y=P.getY(k),z=P.getZ(k);if(Math.abs(N.getZ(k))>.45)U.setXY(k,x*1.9,y*1.9);else U.setXY(k,Math.atan2(y,x)*r*1.7,z*2.7)}U.needsUpdate=true;
   let o=new T.Mesh(g,mat);o.position.set(0,y,z-depth/2);scene.add(o);
  }
 }
 for(const z of [-5.5,-1.7,2.2,6.1,9.3])arch(z,upperY+2.70,3.12,.31,.50,archStone);
 // Curved masonry roof between the true arch ribs; irregular dark steel rafters.
 const roofGeo=track(new T.BufferGeometry()),roofV=[],roofUV=[],roofI=[];
 for(let j=0;j<=1;j++)for(let i=0;i<=36;i++){
  const theta=i*Math.PI/36;roofV.push(3.43*Math.cos(theta),upperY+2.72+3.43*Math.sin(theta),j?10.4:-7.2);roofUV.push(i/36*4,j*5);
 }
 for(let i=0;i<36;i++){let a=i,b=i+1,c=i+37,d=i+38;roofI.push(a,c,b,b,c,d)}
 roofGeo.setAttribute('position',new T.Float32BufferAttribute(roofV,3));roofGeo.setAttribute('uv',new T.Float32BufferAttribute(roofUV,2));roofGeo.setIndex(roofI);roofGeo.computeVertexNormals();
 let roof=new T.Mesh(roofGeo,lam(tile(0,0),0xb9b2aa,{side:T.DoubleSide}));roof.material.map.wrapS=roof.material.map.wrapT=T.MirroredRepeatWrapping;scene.add(roof);
  // Roof is supplemented by actual cross-purlins; these also silhouette against the far window.
 for(const x of [-1.95,-.65,.65,1.95]){let y=upperY+2.7+Math.sqrt(3.16*3.16-x*x);cyl(scene,[x,y,-7.1],[x,y,10.2],.062,iron,10);}
 // Back wall has projected original foundry vista as a real, distant window
 // set in stone. It is not a camera-facing background and never changes size independently.
 box(scene,0,upperY+.44,-7.12,6.7,.88,.24,sideStone);
 for(const side of [-1,1])box(scene,side*3.07,upperY+2.68,-7.12,.60,5.36,.28,sideStone);
 box(scene,0,upperY+5.25,-7.12,6.7,1.30,.26,sideStone);
 const upperVista=raw(crop(upper,220,543,450,304),0xf5eee9);
 // Outside scenery lies beyond the opening and only appears through the
 // physical arch. It is not a camera-facing room background.
 plane(scene,0,upperY+3.07,-10.0,8.35,5.72,upperVista);
 arch(-7.03,upperY+2.31,2.66,.34,.38,archStone);
 for(const x of [-2.85,2.85])box(scene,x,upperY+1.18,-6.84,.39,2.36,.50,archStone);
 box(scene,0,upperY+.88,-6.83,6.1,.18,.47,archStone);
  // Front wall, seen when returning from the staircase: detailed stone bays.
 box(scene,0,upperY+2.72,10.58,6.8,5.45,.32,sideStone);
 for(const x of [-2.25,0,2.25]){box(scene,x,upperY+1.50,10.35,.23,3,.18,archStone);box(scene,x,upperY+.9,10.26,.53,.58,.14,bronze);}
 // Industrial pipes and coupling rings, exactly physical rather than painted.
 function pipePath(points,r=.12,material=bronze){
  const vs=points.map(a=>new T.Vector3(...a));let curve=new T.CatmullRomCurve3(vs,false,'centripetal',.5);
  let geom=track(new T.TubeGeometry(curve,Math.max(28,points.length*10),r,16,false));scene.add(new T.Mesh(geom,material));
  for(let i=0;i<points.length;i++){const a=vs[i],v=curve.getTangent(i/(points.length-1)).normalize();cyl(scene,[a.x-v.x*.047,a.y-v.y*.047,a.z-v.z*.047],[a.x+v.x*.047,a.y+v.y*.047,a.z+v.z*.047],r*1.27,edge,20);}
 }
  pipePath([[-3.04,upperY+.18,7.2],[-3.04,upperY+2.65,7.2],[-2.90,upperY+2.85,7.2],[-2.90,upperY+2.85,-6.8],[-3.40,upperY+2.85,-6.8]],.14);
 pipePath([[3.04,upperY+.17,-4.8],[3.04,upperY+2.2,-4.8],[2.9,upperY+2.45,-4.8],[2.9,upperY+2.45,8.0],[3.43,upperY+2.45,8.0]],.11);
 const molten=raw(crop(upper,54,465,26,115,1,4),0xffcf9a);molten.map.wrapT=T.RepeatWrapping;
 // Furnace vessels and hot copper conduits, set in real machinery at the sides.
 for(const side of [-1,1]){
  const X=side*2.88,Z=side<0?-4.1:5.0;
  let q=group(scene,X,upperY,Z);
  cyl(q,[0,.15,0],[0,1.37,0],.37,bronze,24);cyl(q,[0,1.32,0],[0,1.47,0],.42,edge,24);
  let burn=new T.Mesh(track(new T.CylinderGeometry(.375,.375,.56,22,1,true,side<0?Math.PI/2:-Math.PI/2,Math.PI*.65)),molten);burn.position.y=.69;q.add(burn);
  for(let i=0;i<5;i++){let a=(side<0?Math.PI*.55:-Math.PI*.55)+i*Math.PI*.13;cyl(q,[Math.cos(a)*.393,.39,Math.sin(a)*.393],[Math.cos(a)*.393,.98,Math.sin(a)*.393],.026,iron,10)}
  cyl(q,[0,.34,0],[0,.39,0],.43,edge,24);cyl(q,[0,.98,0],[0,1.03,0],.43,edge,24);
  pipePath([[X,upperY+1.4,Z],[X,upperY+2.63,Z],[X-side*.26,upperY+2.82,Z],[X-side*.26,upperY+2.82,Z-1.6],[side*3.48,upperY+2.82,Z-1.6]],.13);
  let tube=new T.Mesh(track(new T.CylinderGeometry(.134,.134,.75,20,1,true)),molten);tube.position.set(X,upperY+2.06,Z);scene.add(tube);
  for(const yy of [1.73,2.38])cyl(scene,[X,upperY+yy-.04,Z],[X,upperY+yy+.04,Z],.17,edge,20);
  let light=new T.PointLight(0xff9a53,12,4.2,1.8);light.position.set(X-side*.48,upperY+.9,Z);scene.add(light);warmPool(side*2.1,upperY,Z,2.4,3.0);
 }
 // Hoist frame and suspended hook on the right, distinctive Cantiere detail.
 const crane=group(scene,2.45,upperY,-3.65);
 box(crane,0,.18,0,.58,.36,.65,iron);box(crane,0,1.64,0,.20,3.15,.22,bronze);
 box(crane,-.62,3.12,0,1.43,.17,.22,bronze);cyl(crane,[0,1.8,0],[-1.28,3.10,0],.045,iron,12);
 cyl(crane,[-1.15,3.10,0],[-1.15,2.00,0],.022,iron,10);torus(crane,-1.15,1.86,0,.15,.035,edge,0,0,Math.PI*1.52);
 for(let i=0;i<6;i++)box(crane,-.52-i*.12,3.13,.14,.042,.07,.028,edge);
 
 // Upper work bays: original shelves/cargo texture on physical narrow storage racks.
 for(const side of [-1,1])for(const z of [-5.6,-2.5,4.9]){
  const q=group(scene,side*2.85,upperY,z);
  for(const a of [-.30,.30])for(const b of [-.70,.70])box(q,a,.91,b,.07,1.82,.07,iron);
  for(let i=0;i<4;i++){const y=.15+i*.49;box(q,0,y,0,.65,.085,1.46,bronze);
   for(let j=0;j<3;j++){let Z=-.43+j*.43;if(i%2===0){box(q,0,y+.12,Z,.36,.19,.33,bronze);box(q,0,y+.22,Z,.28,.024,.28,edge);}else{
    cyl(q,[-.17,y+.12,Z],[.17,y+.12,Z],.11,bronze,12);cyl(q,[-.18,y+.12,Z],[-.16,y+.12,Z],.113,edge,12);
   }}
  }
 }
  function lantern(x,y,z,size=.23,hang=false){
  if(hang)cyl(scene,[x,y+.05,z],[x,y+1.12,z],.018,iron,8);
  let q=group(scene,x,y,z);cyl(q,[0,-size*.62,0],[0,size*.50,0],size*.59,lampMat,20);torus(q,0,-size*.56,0,size*.61,.021,bronze,Math.PI/2);torus(q,0,size*.45,0,size*.61,.021,bronze,Math.PI/2);
  cyl(q,[0,-size*.78,0],[0,-size*.64,0],size*.72,edge,16);
  cyl(q,[0,size*.62,0],[0,size*.75,0],size*.70,edge,16);
  for(let i=0;i<6;i++){let a=i*Math.PI/3;cyl(q,[Math.cos(a)*size*.66,-size*.62,Math.sin(a)*size*.66],[Math.cos(a)*size*.66,size*.62,Math.sin(a)*size*.66],.023,bronze,8)}
  return q;
 }
 for(const z of [-5.5,-1.7,2.2,6.1]){lantern(0,upperY+3.85,z,.24,true);warmPool(0,upperY,z,2.4,3.2)}warmPool(0,upperY,-5.7,4.9,3.1);
 for(const side of [-1,1])for(const z of [-1.3,-4.2,-6.1])lantern(side*1.2,CY-RISE*((FIRST-z)/RUN)+1.55,z,.13);
 // Lower machine chamber: heavy basalt walls, copper circulation and balcony railings.
 const lowBack=END-10.32;
 box(scene,0,2.67,lowBack,7.25,5.34,.40,rock);
 // Photoreal rock/copper detailing is material-mapped onto a fixed wall behind the pedestal.
 const lowerWall=std(tile(1,1,3,2),0xded7ce,.96,.0);lowerWall.bumpMap=lowerWall.map;lowerWall.bumpScale=.045;
 plane(scene,0,2.65,lowBack+.222,6.7,4.95,lowerWall);pipePath([[-2.25,.25,lowBack+.62],[-2.25,2.90,lowBack+.62],[-1.95,3.17,lowBack+.62],[1.95,3.17,lowBack+.62],[2.25,2.90,lowBack+.62],[2.25,.25,lowBack+.62]],.20);for(const X of [-2.25,2.25]){let tube=new T.Mesh(track(new T.CylinderGeometry(.206,.206,.42,24,1,true)),molten);tube.position.set(X,1.36,lowBack+.62);scene.add(tube);for(const k of [-.24,.24])cyl(scene,[X,1.36+k-.03,lowBack+.62],[X,1.36+k+.03,lowBack+.62],.24,edge,20);warmPool(X*.74,0,lowBack+1.4,2.5,3.2);}
 for(const side of [-1,1]){
  box(scene,side*3.05,2.65,(END+lowBack)/2,.36,5.3,END-lowBack+.8,rock);
  for(const z of [END-.45,END-3.1,END-6.0,END-9.2])box(scene,side*2.87,2.25,z,.34,4.6,.38,archStone);
  box(scene,side*2.83,3.35,(END+lowBack)/2,.83,.15,END-lowBack,iron);
  cyl(scene,[side*2.48,3.95,END],[side*2.48,3.95,lowBack],.033,bronze,10);
  for(let z=END-.3;z>lowBack;z-=.9)cyl(scene,[side*2.48,3.38,z],[side*2.48,3.96,z],.025,bronze,8);
  pipePath([[side*2.54,.22,END-8.8],[side*2.54,3.30,END-8.8],[side*2.38,3.60,END-8.8],[side*2.38,3.60,END+.25]],.22);
  for(const z of [END-.6,END-4.2,END-8.8])lantern(side*2.78,2.03,z,.20);
  // furnace insets remain mounted in real wall, with a warm emissive opening.
  for(const z of [END-4.8,END-8.0]){box(scene,side*2.87,.72,z,.06,1.18,.74,bronze);box(scene,side*2.82,.72,z,.04,.85,.46,ember);for(let n=0;n<4;n++)box(scene,side*2.77,.72,z-.17+.11*n,.04,.90,.023,iron);}
  const lava=raw(crop(lower,side<0?2:785,550,110,211),0xffead5);plane(scene,side*2.83,.77,END-8.8,.92,1.45,lava,0,-side*Math.PI/2);warmPool(side*1.9,0,END-8.65,2.8,3.6);
  const warm=new T.PointLight(0xff9b54,8.0,5.2,1.7);warm.position.set(side*2.34,1.0,END-8.8);scene.add(warm);
 }
 box(scene,0,5.42,(END+lowBack)/2,7.1,.20,END-lowBack+.5,rock);
 for(const z of [END-.2,END-2.8,END-5.8,END-8.8]){box(scene,0,5.23,z,6.0,.23,.24,iron);if(z<END-2)cyl(scene,[-2.65,4.72,z],[2.65,4.72,z],.17,bronze,18)}
 // The stair room is joined to the lower cavern by a solid entry arch.
 for(const side of [-1,1])box(scene,side*1.28,.97,END-.05,.42,2.0,.5,archStone);
 arch(END-.05,2.00,1.13,.27,.39,archStone);
 const lowerReturnWall=group(scene);for(const side of [-1,1])box(lowerReturnWall,side*2.26,1.9,END+.20,2.08,3.80,.24,rock);
 // Textured pedestals, actual horizontal support surfaces, all parallel in world.
 const plinthFront=lam(rectify(upper,[[335,1174],[565,1174],[553,1250],[343,1250]],256,120),0xf1dfcb);
 const plinthTop=lam(rectify(upper,[[353,1101],[548,1101],[565,1162],[333,1162]],256,180),0xe3d6c9);
 const plinthSide=lam(rectify(upper,[[338,1173],[559,1173],[551,1249],[345,1249]],256,120),0xd6c8b7);
 function plinth(x,y,z,w=1.18,d=.82,height=.55){
  const p=group(scene,x,y,z);shadow(scene,x,y,z,w*1.65,d*1.70);
  box(p,0,.045,0,w*1.03,.09,d*1.04,edge);
  box(p,0,height*.50,0,w*.96,height*.84,d*.94,[plinthSide,plinthSide,plinthTop,plinthSide,plinthFront,plinthSide]);
  box(p,0,height-.055,0,w,.10,d,[bronze,bronze,plinthTop,bronze,bronze,bronze]);
  for(const a of [-1,1])for(const b of [-1,1])box(p,a*w*.44,height*.52,b*d*.43,.065,height*.78,.065,bronze);
  return height;
 }
 // Orthorectified face maps from the real Cantiere chest artwork. Lid is a
 // separate thick mesh with its own pivot; rear hinge never displays front lock.
 const chestFront=lam(rectify(chest,[[145,194],[477,151],[467,282],[141,345]],320,168),0xffead5);
 const chestSide=lam(rectify(chest,[[11,139],[134,197],[134,339],[12,283]],180,200),0xe2c9b3);
 const chestTop=lam(rectify(chest,[[69,45],[312,7],[472,75],[191,129]],320,180),0xf2d6c3);
 const chestRock=lam(crop(chest,200,215,100,81),0xe5ccbb);
 const insideLid=lam(rectify(openChest,[[82,75],[367,44],[322,162],[43,194]],304,200),0xf3e7d5,{emissive:new T.Color(0x34251b),emissiveIntensity:.48});
 const chestRim=std(crop(chest,120,312,65,41),0xe9b58e,.61,.41);
 function chestAt(x,y,z,w=.96,d=.64){
  let root=group(scene,x,y,z),h=.44;
  shadow(scene,x,y,z,w*1.30,d*1.38);
  // Four physical walls around a hollow dark interior, not a closed solid cube.
  box(root,0,.045,0,w,.09,d,chestRim);
  box(root,0,h*.53,d*.5-.045,w,h*.89,.09,[chestRim,chestRim,chestRim,chestRim,chestFront,chestRock]);
  box(root,0,h*.53,-d*.5+.045,w,h*.89,.09,[chestRim,chestRim,chestRim,chestRim,chestRock,chestRock]);
  box(root,-w*.5+.045,h*.53,0,.09,h*.89,d-.10,[chestSide,chestSide,chestRim,chestRim,chestRim,chestRim]);
  box(root,w*.5-.045,h*.53,0,.09,h*.89,d-.10,[chestSide,chestSide,chestRim,chestRim,chestRim,chestRim]);
  box(root,0,.10,0,w*.80,.045,d*.73,black);
  for(const a of [-1,1])for(const b of [-1,1])box(root,a*w*.45,.09,b*d*.43,.14,.17,.13,chestRim);
  for(const a of [-1,1]){box(root,a*w*.41,h*.55,-d*.50-.005,.065,h*.72,.033,chestRim);cyl(root,[a*w*.30-.07,h+.01,-d*.5-.012],[a*w*.30+.07,h+.01,-d*.5-.012],.035,bronze,10)}
  const pivot=group(root,0,h,-d*.5-.005);
  box(pivot,0,.052,d*.50,w+.025,.104,d+.032,[chestSide,chestSide,chestTop,insideLid,chestFront,chestRock]);
  box(pivot,0,-.013,.028,w+.018,.025,.060,chestRim);box(pivot,0,-.013,d-.024,w+.018,.025,.060,chestRim);for(const X of [-w*.47,w*.47])box(pivot,X,-.013,d*.50,.055,.025,d-.06,chestRim);
  function curvedPanel(x1,x2,material,raise=0){
   const vs=[],uv=[],idx=[],N=16;
   for(let i=0;i<=N;i++){const v=i/N,Z=v*(d+.026)-.013,Y=.103+.075*Math.sin(v*Math.PI)+raise;vs.push(x1,Y,Z,x2,Y,Z);uv.push(0,v,1,v)}
   for(let i=0;i<N;i++){const a=i*2,b=a+1,c=a+2,e=a+3;idx.push(a,b,c,b,e,c)}
   let g=track(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();let mesh=new T.Mesh(g,material);pivot.add(mesh);
  }
  chestTop.side=T.DoubleSide;chestRim.side=T.DoubleSide;curvedPanel(-w*.5-.013,w*.5+.013,chestTop);
  for(const a of [-1,1])curvedPanel(a*w*.35-.038,a*w*.35+.038,chestRim,.012);
  box(pivot,0,.015,d+.025,.25,.12,.06,chestRim);
  return {root,pivot,letter:new T.Vector3(x,y+.31,z+.19),center:new T.Vector3(x,y+.30,z),lid:p=>pivot.rotation.x=-clamp(p)*1.78};
 }
 const topChests=[-1.36,0,1.36].map(x=>chestAt(x,upperY+plinth(x,upperY,CHEST_Z,1.19,.84,.46),CHEST_Z,1.00,.64));
 const lowerChests=[-1.23,1.23].map(x=>chestAt(x,plinth(x,0,END-6.25,1.20,.84,.62),END-6.25,1.02,.65));
 const prizeZ=END-8.35;
 const prizeMat=lam(crop(lower,343,692,205,20,1,1),0xdfd5c8);for(const [y,r,d] of [[.06,1.05,.12],[.19,.91,.16],[.34,.78,.17]])cyl(scene,[0,y-d/2,prizeZ],[0,y+d/2,prizeZ],r,prizeMat,48);
 shadow(scene,0,0,prizeZ,2.7,2.7);
 let gemTexture=track(new T.Texture(fragment));gemTexture.needsUpdate=true;gemTexture.colorSpace=T.SRGBColorSpace;
 const gemMat=track(new T.SpriteMaterial({map:gemTexture,transparent:true,depthWrite:false}));let gemSprite=new T.Sprite(gemMat);gemSprite.position.set(0,.83,prizeZ);gemSprite.scale.set(.74,.58,1);scene.add(gemSprite);
 // Localised warm lights, one in each room; cheap ambient/fill do not flatten the texture.
 scene.add(new T.HemisphereLight(0xf5f2ee,0xc0b8ab,1.9));scene.add(new T.AmbientLight(0xffffff,1.05));
 const lightTop=new T.PointLight(0xffc48f,17,10,1.6);lightTop.position.set(0,upperY+3.3,2.1);scene.add(lightTop);
 const lightBot=new T.PointLight(0xffc58a,16,11,1.75);lightBot.position.set(0,3.0,END-5.2);scene.add(lightBot);
 const fill=new T.DirectionalLight(0xe4ddcf,.82);fill.position.set(-2,8,5);scene.add(fill);
 // Geometry batching for mobile: combine fixed meshes with the same
 // material into world-space buffers. Dynamic hinges, chests and gem remain
 // individual objects. No rasterization or texture change is involved.
 function batchStatic(){
  scene.updateMatrixWorld(true);const dynamic=new Set([hinge,...topChests.map(c=>c.root),...lowerChests.map(c=>c.root),gemSprite]);const groups=new Map();
  scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material)||!o.geometry?.attributes.position||!o.geometry.attributes.uv||!o.geometry.attributes.normal)return;
   for(let p=o;p;p=p.parent)if(dynamic.has(p))return;
   if(!groups.has(o.material))groups.set(o.material,[]);groups.get(o.material).push(o);
  });
  const point=new T.Vector3(),normal=new T.Vector3(),matrix=new T.Matrix3();
  for(const [material,objects] of groups){if(objects.length<3)continue;
   let size=objects.reduce((n,o)=>n+(o.geometry.index?.count||o.geometry.attributes.position.count),0),P=new Float32Array(size*3),N=new Float32Array(size*3),U=new Float32Array(size*2),offset=0;
   for(const o of objects){const g=o.geometry,A=g.attributes,idx=g.index,count=idx?.count||A.position.count;matrix.getNormalMatrix(o.matrixWorld);
    for(let i=0;i<count;i++){const k=idx?idx.getX(i):i;point.fromBufferAttribute(A.position,k).applyMatrix4(o.matrixWorld);normal.fromBufferAttribute(A.normal,k).applyMatrix3(matrix).normalize();let j=(offset+i)*3,l=(offset+i)*2;P[j]=point.x;P[j+1]=point.y;P[j+2]=point.z;N[j]=normal.x;N[j+1]=normal.y;N[j+2]=normal.z;U[l]=A.uv.getX(k);U[l+1]=A.uv.getY(k);}
    offset+=count;o.removeFromParent();
   }
   let geo=track(new T.BufferGeometry());geo.setAttribute('position',new T.BufferAttribute(P,3));geo.setAttribute('normal',new T.BufferAttribute(N,3));geo.setAttribute('uv',new T.BufferAttribute(U,2));geo.computeBoundingSphere();scene.add(new T.Mesh(geo,material));
  }
 }
 batchStatic();
 let disposed=false,mode='upper',cameraState=null,opened=0;
 const vec=(x,y,z)=>new T.Vector3(x,y,z);
 const topPose={p:vec(0,CY+TOP_EYE,TOP_Z),yaw:0,pitch:-.10};
 const bottomPose={p:vec(0,EYE,BOT_Z),yaw:0,pitch:-.075};
 function position(p,yaw,pitch){camera.position.copy(p);camera.rotation.order='YXZ';camera.rotation.set(pitch,-yaw,0,'YXZ');camera.updateMatrixWorld(true);cameraState={x:p.x,y:p.y,z:p.z,yaw,pitch}}
 function resize(){let w=host.clientWidth||host.parentElement.clientWidth||393,h=host.clientHeight||host.parentElement.clientHeight||852;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();return [w,h]}
 resize();position(topPose.p,topPose.yaw,topPose.pitch);
 function setDoor(fraction){opened=clamp(fraction);hinge.rotation.x=-opened*1.83;}
 const path=(arr)=>new T.CatmullRomCurve3(arr.map(v=>vec(...v)),false,'centripetal',.5);
 const approach=path([[0,CY+TOP_EYE,TOP_Z],[.90,CY+EYE,5.15],[2.23,CY+EYE,3.14],[2.23,CY+EYE,1.92],[0,CY+EYE,.30]]);
 const departure=path([[0,CY+EYE,.30],[1.75,CY+EYE,1.62],[2.22,CY+EYE,3.18],[1.95,CY+EYE,5.0],[1.42,CY+EYE+.30,7.25],[.72,CY+TOP_EYE,9.05],[-.10,CY+TOP_EYE,9.12],[0,CY+TOP_EYE,TOP_Z]]);
 function yawFrom(v){return Math.atan2(v.x,-v.z)}
 function blendAngle(a,b,t){let d=((b-a+Math.PI*3)%(Math.PI*2))-Math.PI;return a+d*t}
 function curveCam(curve,p,from,to,pitch=-.12){
  let v=curve.getPointAt(clamp(p)),tangent=curve.getTangentAt(clamp(p)),yaw=yawFrom(tangent);
  yaw=blendAngle(from,yaw,ease(p/.16));yaw=blendAngle(yaw,to,ease((p-.81)/.19));
  const dist=p*curve.getLength();v.y+=Math.sin(dist*14)*.017*Math.sin(Math.PI*p);
  position(v,yaw,pitch);
 }
 function stair(p,down){
  const q=clamp(p),z=down?.30+(BOT_Z-.30)*q:BOT_Z+(.30-BOT_Z)*q;
  const base=CY-clamp((FIRST-z)/(RUN*STEPS))*CY;
  const distance=q*Math.abs(BOT_Z-.30),bob=Math.sin(distance*14)*.019*Math.sin(Math.PI*q);
  position(vec(Math.sin(distance*7)*.018*Math.sin(Math.PI*q),base+EYE+bob,z),down?0:Math.PI,down?-.12:.12);
 }
 function travel(t,down){
  t=clamp(t);if(down){
   setDoor(ease(t/.11));if(t<.11)position(topPose.p,0,topPose.pitch);
   else if(t<.49)curveCam(approach,(t-.11)/.38,0,0,-.16);
   else stair((t-.49)/.51,true);
   if(t>=1)position(bottomPose.p,0,bottomPose.pitch);
  }else{
   setDoor(1);if(t<.15){let p=ease(t/.15);position(bottomPose.p,Math.PI*p,-.075+.195*p)}
   else if(t<.59)stair((t-.15)/.44,false);
   else if(t<.65){
    // Physically hold the view of rear chest faces upon emerging, from the
    // top of the staircase. The camera has not jumped to the old front image.
    position(vec(0,CY+EYE,.30),Math.PI,.05);
   }else if(t<.98){let p=(t-.65)/.33,v=departure.getPointAt(p),tangent=departure.getTangentAt(p),yaw=yawFrom(tangent);
    if(p<.45){let a=yaw<0?yaw+Math.PI*2:yaw;yaw=clamp(a,Math.PI-.45,Math.PI+.45);}
    else yaw=Math.PI+Math.PI*ease((p-.45)/.55);
    // The rotation takes place while the player has crossed the chest row
    // and is stepping round its front in the free entrance aisle. It never
    // turns toward a nearby column or requires a reversed staircase camera.
    v.y+=Math.sin(p*departure.getLength()*14)*.017*Math.sin(Math.PI*p);
    position(v,yaw,.025+(topPose.pitch-.025)*ease((p-.82)/.18));setDoor(1-ease(p/.38));}
   else{position(topPose.p,0,topPose.pitch);setDoor(0)}
   if(t>=1)position(topPose.p,0,topPose.pitch);
  }
  return cameraState;
 }
 function settle(m){mode=m;setDoor(m==='lower'?1:0);let q=m==='lower'?bottomPose:topPose;position(q.p,q.yaw,q.pitch);}
 function sync({top=[],bottom=[],unlocked=false,claimed=false}={}){
  topChests.forEach((c,i)=>c.lid(top[i]||0));lowerChests.forEach((c,i)=>c.lid(bottom[i]||0));lock.visible=!unlocked;gemSprite.visible=!claimed;
 }
 function projectPoint(p){const v=p.clone().project(camera);return {x:(v.x+1)*.5*renderer.domElement.clientWidth,y:(1-v.y)*.5*renderer.domElement.clientHeight,visible:v.z>-1&&v.z<1};}
 function bounds(obj){
  obj.updateMatrixWorld(true);let b=new T.Box3().setFromObject(obj);const points=[];
  for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z])points.push(projectPoint(vec(x,y,z)));
  let xs=points.map(p=>p.x),ys=points.map(p=>p.y);return {x:Math.min(...xs),y:Math.min(...ys),w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys)};
 }
 function hotspots(){return {top:topChests.map(c=>({box:bounds(c.root),letter:projectPoint(c.letter)})),bottom:lowerChests.map(c=>({box:bounds(c.root),letter:projectPoint(c.letter)})),lock:bounds(lock),hatch:bounds(hinge),gem:bounds(gemSprite)}}
 function draw(){if(!disposed)renderer.render(scene,camera);}
 draw();
 return {resize,travel,settle,sync,hotspots,draw,get cameraState(){return cameraState},dispose(){disposed=true;for(const x of disposables)x.dispose();renderer.dispose();renderer.domElement.remove();renderer.forceContextLoss?.()}};
}
