import {T,mesh,mat,seeded,box,rail,stone,dark,lamp} from './common.js';
const gauss=(x,z,a,b,s,t)=>Math.exp(-(((x-a)/s)**2)-(((z-b)/t)**2));
export const lots={torre:{x:-20,z:-16,y:4.7,r:9},officina:{x:-11,z:7,y:1.55,r:7},deposito:{x:-31,z:10,y:2.55,r:6},arena:{x:24,z:15,y:1.0,r:14}};
function raw(x,z){return .34+5.4*gauss(x,z,-23,-17,24,18)+5.0*gauss(x,z,-49,-8,15,28)+4.2*gauss(x,z,45,-15,14,30)+.44*Math.sin(x*.31)*Math.cos(z*.26)+.25*Math.sin((x+z)*.49)}
export function height(x,z){let y=raw(x,z);for(const l of Object.values(lots)){const f=T.MathUtils.smoothstep(Math.hypot(x-l.x,z-l.z),l.r*.73,l.r*1.35);y=T.MathUtils.lerp(l.y,y,f)}return y}
const riverX=z=>49+4*Math.sin(z*.068);
export const routes=[
 {p:[[-44,29],[-33,18],[-18,14],[-10,12],[0,20],[14,32],[24,29],[24,25]],w:2.3},
 {p:[[-18,14],[-24,6],[-29,-3],[-24,-10],[-20,-11]],w:1.55},
 {p:[[-19,14],[-25,15],[-31,14]],w:1.55},
 {p:[[0,20],[4,12],[8,6],[9,-7],[15,-18],[22,-33]],w:1.65}
];
const roadMat=mat(0x77756b),edgeMat=mat(0xa1977d);
function ribbon(parent,curve,half,material,raise){
 const v=[],idx=[];for(let i=0;i<=220;i++){const q=curve.getPointAt(i/220),d=curve.getTangentAt(i/220);for(const side of [-1,1]){const x=q.x-d.z*half*side,z=q.z+d.x*half*side;v.push(x,height(x,z)+raise,z)}if(i){const a=2*i;idx.push(a-2,a-1,a,a,a-1,a+1)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();const m=material.clone();m.side=T.DoubleSide;const r=mesh(g,m,parent);r.castShadow=false;return r;
}
export function terrain(parent){
 const rnd=seeded(1914),g=new T.PlaneGeometry(173,212,248,275);g.rotateX(-Math.PI/2);g.translate(0,0,16);const a=g.attributes.position,cols=[];const soil=new T.Color(),warm=new T.Color(0x9a9373),green=new T.Color(0x66765a),rock=new T.Color(0x848682);
 for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i),h=height(x,z),db=h-3.4;a.setY(i,h);soil.copy(green).lerp(warm,.22+.38*Math.sin(x*.085+z*.10)**2).lerp(rock,T.MathUtils.smoothstep(db,.5,5)*.8).multiplyScalar(.84+rnd()*.20+.10*Math.sin(x*.63)*Math.sin(z*.84));cols.push(soil.r,soil.g,soil.b)}
 g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.computeVertexNormals();mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1}),parent).castShadow=false;
 const curves=routes.map(({p,w})=>({curve:new T.CatmullRomCurve3(p.map(([x,z])=>new T.Vector3(x,0,z))),w}));
 const roadPoints=[];for(const {curve,w} of curves){ribbon(parent,curve,w+.25,edgeMat,.12);ribbon(parent,curve,w,roadMat,.15);for(let i=0;i<=64;i++)roadPoints.push(curve.getPointAt(i/64));}
 for(let i=0;i<42;i++){const c=new T.Vector3(); c.x=riverX(i*2.7-72);c.z=i*2.7-72;const v=box(parent,mat(i%2?0x477f83:0x50898a,.53,.2),4.8,.035,3,c.x,height(c.x,c.z)+.065,c.z);v.rotation.y=-.23*Math.cos(c.z*.07);v.castShadow=false}
 const boulder=new T.DodecahedronGeometry(1,0),pine=new T.ConeGeometry(1,2.1,7),trunk=new T.CylinderGeometry(.11,.18,2,7);
 const stoneVariants=[0x69716a,0x8c8a7b,0x555f55,0xa0a092].map(c=>mat(c)),pines=[0x344c3a,0x456047,0x536e4d].map(c=>mat(c));
 const chunks=new Map(), dummy=new T.Object3D();
 function put(geo,material,x,y,z,sx,sy,sz,ry){const key=geo.uuid+material.uuid;if(!chunks.has(key))chunks.set(key,{geo,material,mats:[]});dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(0,ry,0);dummy.updateMatrix();chunks.get(key).mats.push(dummy.matrix.clone())}
 for(let i=0;i<2000;i++){const x=(rnd()-.5)*143,z=(rnd()-.5)*126-12;if(Object.values(lots).some(l=>Math.hypot(x-l.x,z-l.z)<l.r+.6)||roadPoints.some(v=>Math.hypot(v.x-x,v.z-z)<3.15)||Math.abs(x-riverX(z))<3.2)continue;
 const y=height(x,z),s=rnd(); if(s<.20&&Math.abs(x)>19){const f=.55+rnd()*.78;put(trunk,dark,x,y+f,z,f,f,f,0);for(let j=0;j<3;j++){const w=(1.04-j*.22)*f;put(pine,pines[(i+j)%3],x,y+(1.47+j*.48)*f,z,w,f*(.75-j*.11),w,rnd()*6.28)}}
 else {const f=.06+rnd()**3*(Math.abs(x)>39?2.45:.73);put(boulder,stoneVariants[i%4],x,y+f*.24,z,f*(1.1+rnd()*.7),f*(.35+rnd()*.5),f,rnd()*6.28)}}
 for(const {geo,material,mats} of chunks.values()){const q=new T.InstancedMesh(geo,material,mats.length);mats.forEach((m,i)=>q.setMatrixAt(i,m));q.receiveShadow=true;q.castShadow=true;parent.add(q)}
 for(const x of [-43,-32,-21,-9,10,26,43]){const z=25+3*Math.sin(x);const y=height(x,z);rail(parent,dark,[x,y,z],[x,y+1.6,z],.085);box(parent,lamp,.34,.12,.19,x+.09,y+1.61,z)}
 const ridges=[[-100,-93,48],[-72,-105,36],[-41,-104,39],[-17,-114,42],[8,-117,29],[36,-109,53],[60,-99,47],[86,-96,35],[-102,-59,37],[98,-62,43]];
 ridges.forEach(([x,z,h],i)=>{const a=new T.ConeGeometry(25+i%4*4,h,7,3);const v=a.attributes.position;const col=[];for(let j=0;j<v.count;j++){v.setX(j,v.getX(j)+(rnd()-.5)*8);v.setY(j,v.getY(j)+(rnd()-.5)*5);const c=new T.Color(v.getY(j)>h*.26?0xa9aea9:0x596b68).multiplyScalar(.76+rnd()*.34);col.push(c.r,c.g,c.b)} a.setAttribute('color',new T.Float32BufferAttribute(col,3));a.computeVertexNormals();const o=mesh(a,new T.MeshStandardMaterial({roughness:1,flatShading:true,vertexColors:true}),parent,x,h*.43-4,z);o.rotation.y=i*.81;o.castShadow=false;});
}
