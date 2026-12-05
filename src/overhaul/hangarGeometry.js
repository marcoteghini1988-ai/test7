import {createFleet3DModel} from '../fleet3dRegistry.js';
import {fleet3DMobility} from '../fleet3dMobility.js';
import pavementUrl from './hangar-art/pavement-muted.webp';
import groundUrl from './hangar-art/ground-muted.webp';

export const HANGAR_BOUNDS={minX:-7.65,maxX:7.65,minZ:-6.9,maxZ:8.55};
const obstacles=[
 [-4.65,-4.45,1.9,2.00],[0,-4.80,2.15,2.25],[4.65,-4.45,1.90,2.00],
 [-6.8,3.1,1.05,1.45],[6.8,3.1,1.05,1.45],[-7.05,-.2,.70,1.15],[7.05,-.2,.70,1.15],
 [-7.15,6.7,.62,.75],[7.15,6.7,.62,.75]
];
export function hangarWalkable(x,z){return x>=HANGAR_BOUNDS.minX&&x<=HANGAR_BOUNDS.maxX&&z>=HANGAR_BOUNDS.minZ&&z<=HANGAR_BOUNDS.maxZ&&!obstacles.some(([ox,oz,rx,rz])=>Math.abs(x-ox)<rx&&Math.abs(z-oz)<rz);}
function freeLine(a,b){const n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.1);for(let i=0;i<=n;i++){const f=i/Math.max(1,n);if(!hangarWalkable(a.x+(b.x-a.x)*f,a.z+(b.z-a.z)*f))return false;}return true;}
// Deterministic, collision-checked A* with line-of-sight simplification.
export function hangarRoute(from,to){
 if(!hangarWalkable(to.x,to.z))return [];if(freeLine(from,to))return [to];
 const step=.25, nx=61,nz=62,origin={x:-7.5,z:-6.75}; const point=(ix,iz)=>({x:origin.x+ix*step,z:origin.z+iz*step});
 const candidates=p=>{const ix=Math.round((p.x-origin.x)/step),iz=Math.round((p.z-origin.z)/step);let best=null,dist=Infinity;for(let x=ix-2;x<=ix+2;x++)for(let z=iz-2;z<=iz+2;z++){const v=point(x,z),d=Math.hypot(v.x-p.x,v.z-p.z);if(x>=0&&x<nx&&z>=0&&z<nz&&d<dist&&freeLine(p,v)){best=z*nx+x;dist=d;}}return best;};
 const s=candidates(from),g=candidates(to);if(s==null||g==null)return [];
 const h=k=>Math.hypot(k%nx-g%nx,Math.floor(k/nx)-Math.floor(g/nx));const open=[s],prev=new Map(),cost=new Map([[s,0]]),seen=new Set();
 while(open.length){open.sort((a,b)=>cost.get(a)+h(a)-cost.get(b)-h(b));const k=open.shift();if(seen.has(k))continue;seen.add(k);if(k===g){const grid=[];let j=k;while(j!=null){grid.unshift(point(j%nx,Math.floor(j/nx)));j=prev.get(j);}grid.push(to);const path=[];let p=from;while(grid.length){let i=grid.length-1;while(i>0&&!freeLine(p,grid[i]))i--;if(!freeLine(p,grid[i]))return [];p=grid[i];path.push(p);grid.splice(0,i+1);}return path;}
  const x=k%nx,z=Math.floor(k/nx),a=point(x,z);for(const [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,1],[-1,-1],[1,-1]]){const X=x+dx,Z=z+dz;if(X<0||X>=nx||Z<0||Z>=nz)continue;const n=Z*nx+X;if(seen.has(n)||!freeLine(a,point(X,Z)))continue;const c=cost.get(k)+Math.hypot(dx,dz);if(c<(cost.get(n)??Infinity)){prev.set(n,k);cost.set(n,c);open.push(n);}}}
 return [];
}
export function createHangarWorld(T,bays,{repair}={}){
 const group=new T.Group(),geos=new Set(),mats=new Set(),textures=new Set(),models=[],rotors=[],lamps=[],workers=[];
 let seed=135032;const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
 const mat=(color,opts={})=>{const m=new T.MeshStandardMaterial({color,roughness:.7,metalness:.1,...opts});mats.add(m);return m;};
 const material={
  base:mat('#373431'),mortar:mat('#504638'),stone:mat('#b69a75',{roughness:.98}),sand:mat('#d9b891',{roughness:.94}),brick:mat('#92704f',{roughness:.95}),
  steel:mat('#646c6b',{metalness:.55,roughness:.42}),iron:mat('#363b3a',{metalness:.45,roughness:.6}),bronze:mat('#94663c',{metalness:.74,roughness:.42}),
  copper:mat('#b87a46',{metalness:.66,roughness:.44}),black:mat('#282e2c',{roughness:.92}),wood:mat('#85512e',{roughness:.92}),
  patina:mat('#548a83',{metalness:.55,roughness:.58}),tile:mat('#aa5638',{roughness:.95}),tile2:mat('#cb7449',{roughness:.96}),leather:mat('#644637',{roughness:.93}),cream:mat('#c9b896',{roughness:.94}),warm:mat('#ffcf83',{emissive:'#f0902f',emissiveIntensity:1.35}),
  cool:mat('#8ddacb',{emissive:'#57a798',emissiveIntensity:.85}),red:mat('#bf6548',{emissive:'#9b3922',emissiveIntensity:.4}),glass:mat('#457d83',{metalness:.4,roughness:.25}),
 };
 const box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,24),sphere=new T.SphereGeometry(1,16,10),plane=new T.PlaneGeometry(1,1);[box,cyl,sphere,plane].forEach(x=>geos.add(x));
 function mesh(g,m,x,y,z,sx=1,sy=1,sz=1,ry=0,parent=group){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.y=ry;o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
 const b=(m,x,y,z,sx,sy,sz,ry=0,p=group)=>mesh(box,m,x,y,z,sx,sy,sz,ry,p);
 const c=(m,x,y,z,sx,sy,sz,p=group)=>mesh(cyl,m,x,y,z,sx,sy,sz,0,p);
 const ball=(m,x,y,z,sx,sy,sz,p=group)=>mesh(sphere,m,x,y,z,sx,sy,sz,0,p);
 function tor(m,x,y,z,r,th=.035,flat=false,parent=group){const g=new T.TorusGeometry(r,th,7,40);geos.add(g);const o=mesh(g,m,x,y,z,1,1,1,0,parent);if(flat)o.rotation.x=Math.PI/2;return o;}
 function tube(m,pts,r=.065,parent=group){const path=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),g=new T.TubeGeometry(path,Math.max(10,pts.length*5),r,8,false);geos.add(g);return mesh(g,m,0,0,0,1,1,1,0,parent);}
 function tex(url,sx,sy){const t=new T.TextureLoader().load(url);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(sx,sy);t.anisotropy=8;textures.add(t);return t;}
 const pavement=mat('#e1e0d8',{map:tex(pavementUrl,6,7),roughness:.95,metalness:0}),ground=mat('#a19d8d',{map:tex(groundUrl,9,9),roughness:.98});
 const walltex=mat('#d6c9b6',{map:tex(pavementUrl,6,1.7),roughness:1,metalness:0});
 // Hand-painted six-direction studio reflection. Gives dark metallic machines
 // a readable outline and visible specular forms without changing their design.
 const faces=Array.from({length:6},(_,i)=>{const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d'),gradient=g.createLinearGradient(0,0,128,128);gradient.addColorStop(0,i===2?'#f8e5c7':'#bbb4a3');gradient.addColorStop(.50,i===3?'#68533b':'#9b9a87');gradient.addColorStop(1,'#514d44');g.fillStyle=gradient;g.fillRect(0,0,128,128);if(i!==3){g.fillStyle=i%2?'#cce0d4':'#fff0cc';g.fillRect(i%2?15:87,6,19,95);g.fillStyle='#eee4cf';g.fillRect(18,15,78,10);}return cv;});
 const reflection=new T.CubeTexture(faces);reflection.colorSpace=T.SRGBColorSpace;reflection.needsUpdate=true;textures.add(reflection);

 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const ctx=canvas.getContext('2d');const grad=ctx.createRadialGradient(64,64,5,64,64,63);grad.addColorStop(0,'rgba(18,17,14,.78)');grad.addColorStop(.48,'rgba(18,17,14,.50)');grad.addColorStop(1,'rgba(18,17,14,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
 const shadowTex=new T.CanvasTexture(canvas);textures.add(shadowTex);const shadowMat=new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,opacity:.48});mats.add(shadowMat);
 function shade(x,z,w,d,y=.16){const o=mesh(plane,shadowMat,x,y,z,w,d,1);o.rotation.x=-Math.PI/2;o.renderOrder=1;return o;}
 function floorRect(m,x,z,w,d,y=.13){return b(m,x,y,z,w,.035,d);}
 b(material.base,0,-.24,.1,17.9,.68,19.2);const outer=mesh(plane,ground,0,-.57,0,55,52,1);outer.rotation.x=-Math.PI/2;
 const paving=mesh(plane,pavement,0,.105,.12,17.2,18.85,1);paving.rotation.x=-Math.PI/2;
 const entryPaving=mesh(plane,pavement,0,-.53,13.9,5.45,9,1);entryPaving.rotation.x=-Math.PI/2;
 for(const x of [-2.86,2.86]){b(material.stone,x,-.39,13.7,.35,.24,8.6);for(let z=10;z<18;z+=1.3)b(material.sand,x,-.26,z,.38,.045,.07);}

 // The warm stone floor remains visible with inset bronze utility runs and inset central walkway.
 for(const x of [-8.42,8.42]){b(material.sand,x,.15,.1,.40,.14,18.4);for(let z=-8;z<9;z+=.72)b(material.brick,x,.22,z,.42,.07,.035);}
 for(const x of [-2.36,2.36]){floorRect(material.iron,x,.7,.15,15.1,.137);floorRect(material.bronze,x-.06,.7,.035,15.1,.162);floorRect(material.bronze,x+.06,.7,.035,15.1,.162);for(let z=-6.9;z<7.5;z+=.41)floorRect(material.steel,x,z,.13,.035,.167);}
 for(let z=-.2;z<8;z+=1.1){floorRect(material.bronze,-1.9,z,.22,.035);floorRect(material.bronze,1.9,z,.22,.035);}
 // Cutaway masonry: layered stone base, visible individual ashlar courses, ribbed columns and decorative capitals.
 b(walltex,0,2.30,-8.43,17.5,4.55,.55);b(material.mortar,0,.32,-8.06,17.75,.62,.25);b(material.sand,0,.69,-7.98,17.65,.16,.30);
 b(material.sand,0,4.53,-8.02,17.78,.18,.75);b(material.bronze,0,4.69,-8.06,17.94,.12,.83);
 for(let row=0;row<6;row++)for(let x=-8.1+(row%2)*.55;x<8.3;x+=1.10){const stone=rand()>.68?material.sand:rand()>.3?material.stone:material.brick;b(stone,x,.88+row*.575,-8.11,1.075,.548,.11);}
 const pillar=(x,z,h)=>{b(material.mortar,x,.26,z,.83,.52,.82);b(material.sand,x,.61,z,.71,.17,.74);b(material.brick,x,h*.5,z,.51,h-.95,.53);b(material.stone,x,h*.54,z-.25,.33,h-1.05,.08);for(let y=1.12;y<h-.5;y+=.62)b(material.sand,x,y,z,.55,.07,.59);b(material.sand,x,h-.34,z,.72,.18,.74);b(material.bronze,x,h-.17,z,.82,.13,.82);};
 for(const x of [-8.30,-2.37,2.37,8.30])pillar(x,-7.73,4.68);
 for(const sign of [-1,1]){
  const x=sign*8.48;b(walltex,x,.85,.1,.45,1.65,17.6);b(material.sand,x,1.73,.1,.62,.14,17.9);b(material.bronze,x,1.84,.1,.65,.10,17.9);
  for(let row=0;row<3;row++)for(let z=-8.1+(row%2)*.45;z<8.5;z+=.95)b(rand()>.42?material.stone:material.sand,x-sign*.26,.35+row*.47,z,.09,.45,.92);
  for(const z of [-6.9,-3.35,1.05,5.2])pillar(sign*8.10,z,2.32);
 }
 // Roof visibly cut away, preserved structural timber ends and bronze framing across the bays.
 for(const x of [-8.10,-2.37,2.37,8.10]){b(material.wood,x,4.68,-6.4,.24,.24,3.6);b(material.bronze,x,4.60,-4.67,.38,.32,.32);b(material.iron,x,4.80,-7.6,.32,.16,1.04);}
 b(material.wood,0,4.76,-7.36,16.5,.32,.34);b(material.bronze,0,4.58,-7.15,16.5,.11,.12);
 // Terracotta roof cutaway with copper gutters. Open interior remains unobstructed.
 for(let i=0;i<35;i++){const x=-8.2+i*.48;const tile=b(i%3===0?material.tile2:material.tile,x,4.91,-8.46,.455,.085,1.23);tile.rotation.x=.21;const cap=b(material.tile2,x,5.06,-8.99,.45,.10,.20);cap.rotation.x=.08;}
 tube(material.copper,[[-8.7,4.7,-7.85],[-8.4,4.65,-7.85],[0,4.65,-7.85],[8.4,4.65,-7.85],[8.7,4.35,-7.85]],.10);
 for(const x of [-7.25,7.25]){const top=new T.Group();top.position.set(x,4.77,-8.25);group.add(top);c(material.bronze,0,.28,0,.24,.56,.24,top);c(material.patina,0,.71,0,.31,.29,.31,top);c(material.bronze,0,.89,0,.34,.10,.34,top);}

 // Backlit arch machinery niches: actual voussoirs, recessed dark grilles, conduits and lamps.
 function lamp(x,y,z,warm=true){b(material.iron,x,y,z,.36,.59,.29);b(warm?material.warm:material.cool,x,y,z+.17,.25,.36,.055);b(material.bronze,x,y+.24,z+.12,.43,.075,.34);b(material.bronze,x,y-.24,z+.12,.43,.075,.34);for(const k of [-1,1])b(material.bronze,x+k*.115,y,z+.21,.032,.43,.025);lamps.push({x,y,z});}
 function plate(text,x,y,z,w=1.6,accent='#efc37c'){
  const canv=document.createElement('canvas');canv.width=512;canv.height=128;const g=canv.getContext('2d');g.fillStyle='#302d27';g.fillRect(0,0,512,128);g.strokeStyle='#9d895b';g.lineWidth=7;g.strokeRect(8,8,496,112);g.fillStyle=accent;g.font='bold 42px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,67);const tex=new T.CanvasTexture(canv);tex.colorSpace=T.SRGBColorSpace;textures.add(tex);const m=mat('#fff4de',{map:tex,roughness:.8});return b(m,x,y,z,w,.38,.075);
 }
 for(let i=0;i<bays.length;i++){
  const f=bays[i],x=f.x,z=f.z,central=f.kind==='mother',r=central?2.00:1.73,accent=central?material.warm:material.cool;
  b(material.black,x,1.75,-7.99,3.62,2.46,.16);b(material.iron,x,1.78,-7.88,3.27,2.28,.18);
  for(let j=0;j<12;j++)b(material.steel,x-1.49+j*.27,1.77,-7.75,.07,1.90,.10);
  for(const k of [-1,1]){b(material.sand,x+k*1.72,1.64,-7.77,.39,2.62,.36);b(material.bronze,x+k*1.72,2.93,-7.52,.49,.16,.35);lamp(x+k*1.96,2.05,-7.42,central);}
  for(let j=0;j<=12;j++){const a=Math.PI*j/12,o=b(j%3===0?material.sand:material.stone,x+Math.cos(a)*1.75,2.79+Math.sin(a)*1.12,-7.70,.47,.31,.40);o.rotation.z=a-Math.PI/2;const band=b(material.patina,x+Math.cos(a)*1.51,2.79+Math.sin(a)*.90,-7.48,.38,.13,.16);band.rotation.z=a-Math.PI/2;}
  const pipeZ=-7.18;
  tube(material.copper,[[x-1.43,.45,pipeZ],[x-1.43,1.1,pipeZ],[x-1.23,1.33,pipeZ],[x-.73,1.33,pipeZ]],.083);
  tube(material.copper,[[x+1.43,.45,pipeZ],[x+1.43,1.1,pipeZ],[x+1.23,1.33,pipeZ],[x+.73,1.33,pipeZ]],.083);
  for(const k of [-1,1]){c(material.iron,x+k*1.37,.42,-7.03,.31,.55,.25);c(material.bronze,x+k*1.37,.73,-7.03,.32,.10,.26);c(accent,x+k*1.37,.80,-7.03,.17,.05,.17);}
  plate(central?'BAIA MADRE':'SUPPORTO '+(i===0?'I':'II'),x,4.16,-7.49,central?2.18:1.85,central?'#efcb88':'#a2d7c9');
  // Actual bay lift: octagonal, bevelled in levels, plates and segmented rail around grounded equipment.
  shade(x,z,r*2.6,r*2.3,.155);c(material.iron,x,.18,z,r*1.05,.16,r*1.05);c(material.bronze,x,.27,z,r*.99,.10,r*.99);c(material.steel,x,.325,z,r*.92,.06,r*.92);
  tor(material.iron,x,.365,z,r*.82,.065,true);tor(accent,x,.38,z,r*.90,.023,true);
  for(let j=0;j<12;j++){const a=j*Math.PI/6;const px=x+Math.cos(a)*r*.73,pz=z+Math.sin(a)*r*.73;b(material.black,px,.365,pz,.16,.035,.45,-a);c(material.bronze,x+Math.cos(a)*r*.98,.345,z+Math.sin(a)*r*.98,.067,.085,.067);}
  // Painted identification on a physical inset front plate.
  floorRect(material.iron,x,z+r+.38,1.2,.34,.152);for(let k=0;k<7;k++)floorRect(central?material.bronze:material.steel,x-.48+k*.16,z+r+.38,.08,.25,.18);
  if(f.model){const model=createFleet3DModel(T,f.kind,f.model,f.rarity||'Comune');if(model?.group){const o=model.group;o.traverse(n=>{if(n.isMesh)for(const m of Array.isArray(n.material)?n.material:[n.material])if(m?.isMeshStandardMaterial&&!m.envMap){m.envMap=reflection;m.envMapIntensity=.92;m.needsUpdate=true;}});const bbox=new T.Box3().setFromObject(o),sz=bbox.getSize(new T.Vector3()),center=bbox.getCenter(new T.Vector3());const scale=(central?3.43:2.72)/Math.max(sz.x,sz.z,sz.y*.8,.01),pivot=new T.Group();pivot.position.set(x,.39+(fleet3DMobility(f.kind,f.model)==='airborne'?.34:0),z);pivot.scale.setScalar(scale);pivot.add(o);o.position.set(-center.x,-bbox.min.y,-center.z);group.add(pivot);models.push(model);shade(x,z,r*1.55,r*1.22,.37);}}
  else { // Empty equipment cradle is truthful, not a phantom owned machine.
   for(const k of [-1,1]){b(material.iron,x+k*.55,.42,z,.30,.11,1.65);b(material.bronze,x+k*.55,.49,z,.14,.04,1.47);}
   for(const k of [-1,1]){b(material.black,x,.41,z+k*.67,1.45,.12,.25);b(accent,x,.49,z+k*.67,.64,.04,.065);}
  }
 }
 // Copper power lines up the sidewalls, articulated fans and hanging maintenance gantries.
 for(const sign of [-1,1]){
  const x=sign*7.96;tube(material.copper,[[x,.36,-7.4],[x,1.08,-7.4],[x,1.32,-6.8],[x,1.32,-2.9],[x,1.32,2.4],[x,1.32,6.8],[x,.58,7.2]],.084);
  for(let z=-6;z<7;z+=1.3)b(material.bronze,x,1.34,z,.25,.29,.11);
  for(const z of [-5.7,-.65,5.8]){const spin=new T.Group();spin.position.set(sign*7.8,1.32,z);spin.rotation.y=sign*Math.PI/2;group.add(spin);tor(material.bronze,0,0,0,.33,.035,false,spin);const rotor=new T.Group();spin.add(rotor);for(let j=0;j<6;j++){const a=j*Math.PI/3,o=b(material.steel,Math.cos(a)*.17,Math.sin(a)*.17,0,.28,.075,.065,0,rotor);o.rotation.z=a;}ball(material.iron,0,0,.045,.078,.078,.055,spin);rotors.push(rotor);}
 }
 // Bespoke furniture. Wooden cabinets, cast-metal tool heads, gauges, instrument screens, upholstery.
 function crate(x,z,s=1){shade(x,z,s*1.6,s*1.5);b(material.wood,x,.36*s,z,.74*s,.64*s,.67*s);for(const k of [-1,1]){b(material.bronze,x+k*.29*s,.36*s,z,.06*s,.66*s,.70*s);b(material.bronze,x,.36*s,z+k*.29*s,.76*s,.065*s,.045*s);}b(material.iron,x,.70*s,z,.79*s,.085*s,.73*s);b(material.iron,x,.44*s,z+.35*s,.23*s,.08*s,.04*s);}
 function toolbox(x,y,z){b(material.red,x,y,z,.58,.22,.31);b(material.red,x,y+.14,z,.56,.07,.33);b(material.iron,x,y+.20,z,.21,.08,.055);for(const k of [-1,1])b(material.bronze,x+k*.19,y,z+.175,.06,.12,.045);}
 function console(x,z,mode){
  shade(x,z,2.55,3.1);const m=mode==='repair'?material.warm:material.cool;
  for(const k of [-1,1])b(material.iron,x+k*.54,.57,z,.16,.98,1.65);
  b(material.wood,x,.62,z,1.29,.87,1.49);b(material.bronze,x,1.105,z,1.59,.13,1.86);
  for(let j=0;j<3;j++){b(material.wood,x,.32+j*.22,z+.78,1.12,.19,.085);b(material.iron,x,.32+j*.22,z+.84,.32,.05,.06);}
  b(material.iron,x,1.33,z-.45,.99,.43,.16);const display=b(material.glass,x,1.36,z-.35,.83,.31,.065);display.rotation.x=-.12;
  for(let j=0;j<6;j++)b(m,x-.29+j*.115,1.34,z-.312,.067,.035,.015);
  for(let j=0;j<3;j++)b(material.steel,x-.47+j*.17,1.20,z+.29,.11,.065,.21);
  if(mode==='repair'){toolbox(x+.36,1.24,z+.42);tube(material.iron,[[x-.36,1.18,z+.5],[x-.15,1.21,z+.6],[x-.04,1.2,z+.25]],.053);c(material.bronze,x-.35,1.235,z+.51,.11,.045,.11);}
  else {for(let j=0;j<3;j++)b(material.cream,x+.42,1.19+j*.04,z+.43,.44,.045,.38,j*.12);b(material.wood,x+.40,1.32,z+.43,.48,.055,.4);}
  plate(mode==='repair'?'OFFICINA':'BANCO TATTICO',x,1.69,z-.39,1.4,'#e3c78e');
 }
 console(-6.8,3.1,'deck');console(6.8,3.1,'repair');
 for(const k of [-1,1]){const x=k*7.05,z=-.2;shade(x,z,1.4,2.65);b(material.wood,x,.76,z,.88,1.40,1.92);b(material.iron,x,1.49,z,1.01,.13,2.03);for(let j=0;j<4;j++){b(material.wood,x,.40+j*.25,z+k*.985,.76,.18,.07);b(material.bronze,x,.40+j*.25,z+k*1.035,.28,.05,.06);}toolbox(x,1.69,z+.43);for(let j=0;j<3;j++)c(material.copper,x,1.72,z-.58+j*.23,.105,.36,.105);}
 crate(-7.1,6.7);crate(7.1,6.7);
 // Small wheeled cart and parts rack remain beyond the walkable corridor.
 for(const side of [-1,1]){
  const x=side*7.75,z=6.30;const cart=new T.Group();cart.position.set(x,.08,z);group.add(cart);
  b(material.wood,0,.47,0,.57,.18,.78,0,cart);for(const k of [-1,1]){const wheel=tor(material.iron,k*.34,.28,0,.25,.044,false,cart);wheel.rotation.y=Math.PI/2;c(material.copper,k*.34,.28,0,.065,.08,.065,cart);b(material.wood,k*.24,.58,0,.07,.22,.79,0,cart);}
  for(let j=0;j<4;j++){const gear=tor(material.bronze,-.14+j*.095,.60+j*.03,0,.13,.045,true,cart);gear.rotation.z=j*.3;}c(material.steel,0,.67,.18,.13,.27,.13,cart);
 }

 // Entry threshold, physical sign, low walls and flowerpots outside the traversable doorway.
 for(const x of [-3.15,3.15]){pillar(x,8.88,2.23);lamp(x,1.48,8.53,true);}
 b(material.sand,0,.165,8.82,5.4,.15,.82);for(let x=-2.4;x<2.6;x+=.48)b(material.bronze,x,.255,8.87,.18,.025,.47);
 for(const x of [-6.5,6.5]){c(material.brick,x,.34,8.8,.35,.50,.26);for(let j=0;j<7;j++){const a=j*Math.PI/3.5;ball(material.cream,x+Math.cos(a)*.21,.70+rand()*.16,8.8+Math.sin(a)*.21,.15,.34,.10);}}
 // Workshop active only if actual repair state exists. Indicator and articulated technicians, no fake progress timer.
 if(repair){const x=5.70,z=4.75;const p=new T.Group();p.position.set(x,0,z);group.add(p);shade(x,z,.9,.85);c(material.iron,0,.46,0,.20,.52,.16,p);b(material.leather,0,.88,0,.43,.43,.28,0,p);ball(material.cream,0,1.24,0,.19,.21,.19,p);ball(material.bronze,0,1.34,0,.23,.13,.21,p);for(const k of [-1,1])b(material.iron,k*.12,.27,0,.16,.37,.19,0,p);const arm=new T.Group();arm.position.set(-.25,1.00,0);p.add(arm);b(material.leather,-.11,-.15,.1,.18,.41,.18,0,arm);b(material.steel,-.17,-.31,.24,.21,.12,.29,0,arm);workers.push(arm);}
 // Instance opaque repeated masonry, beams, furniture + bolts. Thousands of
 // triangles stay genuine 3D while repeated draw calls shrink substantially.
 const batches=new Map(),instanceBatches=[];
 for(const child of group.children){if(!child.isMesh||child.material.transparent||Array.isArray(child.material))continue;const key=child.geometry.uuid+':'+child.material.uuid+':'+child.castShadow+':'+child.receiveShadow;const arr=batches.get(key)||[];arr.push(child);batches.set(key,arr);}
 let batched=0;for(const list of batches.values()){if(list.length<4)continue;const first=list[0],instanced=new T.InstancedMesh(first.geometry,first.material,list.length);instanced.castShadow=first.castShadow;instanced.receiveShadow=first.receiveShadow;for(let i=0;i<list.length;i++){list[i].updateMatrix();instanced.setMatrixAt(i,list[i].matrix);group.remove(list[i]);}instanced.instanceMatrix.needsUpdate=true;instanced.computeBoundingSphere();group.add(instanced);instanceBatches.push(instanced);batched+=list.length;}
 group.userData.hangarBatchedInstances=batched;
 return {group,update(t){models.forEach(m=>m.update?.(t,0));rotors.forEach((r,i)=>{r.rotation.z=t*(.75+i*.04);});workers.forEach(a=>a.rotation.x=Math.sin(t*1.7)*.15);},dispose(){instanceBatches.forEach(m=>m.dispose());models.forEach(m=>m.dispose?.());geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());}};
}
