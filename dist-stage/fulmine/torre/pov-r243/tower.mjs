import * as T from '../../../valigia3d/three/build/three.module.js';
const host=document.querySelector('#stage'),heading=document.querySelector('#heading'),speech=document.querySelector('#speech'),action=document.querySelector('#action');
const scene=new T.Scene();scene.background=new T.Color(0x302a22); scene.fog=new T.Fog(0x322c25,15,34);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;
host.append(renderer.domElement);
const camera=new T.PerspectiveCamera(83,1,.05,60);
const resize=()=>{renderer.setSize(host.clientWidth,host.clientHeight,false);camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix()};window.addEventListener('resize',resize);resize();
const loader=new T.TextureLoader(); const files=['stone','floor','stair','ceiling','bronze','r221-reader-activity-poster','r222-reader-look-poster','r193-tech-activity-poster','reader-closed'];
const textures=Object.fromEntries(await Promise.all(files.map(async k=>{const tex=await loader.loadAsync((k.startsWith('r221-')||k.startsWith('r222-')||k.startsWith('r193-')?'../':'')+k+'.webp');tex.colorSpace=T.SRGBColorSpace;if(['stone','floor','stair','ceiling','bronze'].includes(k)){tex.wrapS=tex.wrapT=T.RepeatWrapping;}tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return [k,tex]})));
function mat(col,tex=null,rough=.7,met=.1){let m=new T.MeshStandardMaterial({color:col,roughness:rough,metalness:met,map:tex?textures[tex]:null});return m}
const stone=mat(0xb7ae9e,'stone',.83,.07),trim=mat(0x91857e,'stone',.62,.15),dark=mat(0x62544b,'stone',.83,.1),top=mat(0xc0b5aa,'floor',.53,.1),bronze=mat(0xba864b,null,.33,.72),gold=mat(0xd0a367,null,.35,.68),brassDark=mat(0x58422e,null,.45,.6),tread=mat(0xb8aa98,'stair',.54,.12),ceil=mat(0x7d6d5f,'ceiling',.66,.08),wood=mat(0x5d4935,null,.58,.1),book=[0x826b45,0x443c32,0x355954,0x78604f].map(c=>mat(c,null,.68,.08));
const cyan=new T.MeshStandardMaterial({color:0x2496b0,emissive:0x20b2de,emissiveIntensity:.75,roughness:.27,metalness:.1});
const glow=new T.MeshStandardMaterial({color:0xffe6bf,emissive:0xffa43d,emissiveIntensity:2.1,roughness:.35});
const glass=new T.MeshStandardMaterial({color:0x3e9aaf,metalness:.35,roughness:.22,transparent:true,opacity:.38,side:T.DoubleSide});
const reflectCanvas=document.createElement('canvas');reflectCanvas.width=reflectCanvas.height=128;let rc=reflectCanvas.getContext('2d'),rg=rc.createRadialGradient(64,64,0,64,64,63);rg.addColorStop(0,'rgba(255,176,77,.53)');rg.addColorStop(.28,'rgba(244,157,78,.23)');rg.addColorStop(1,'rgba(255,147,50,0)');rc.fillStyle=rg;rc.fillRect(0,0,128,128);const reflection=new T.CanvasTexture(reflectCanvas);const poolMat=new T.MeshBasicMaterial({map:reflection,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-1});
const boxg=new T.BoxGeometry(1,1,1);
function mesh(geo,material,x=0,y=0,z=0){const o=new T.Mesh(geo,material);o.position.set(x,y,z);scene.add(o);return o}
function box(x,y,z,w,h,d,m,rot=0){const o=mesh(boxg,m,x,y,z);o.scale.set(w,h,d);o.rotation.y=rot;return o}
function ring(r,y,t,m){const o=mesh(new T.TorusGeometry(r,t,8,90),m,0,y,0);o.rotation.x=Math.PI/2;return o}
function cyl(a,b,r,m,segments=12,r2=r){let A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),o=mesh(new T.CylinderGeometry(r2,r,v.length(),segments),m);o.position.copy(A).addScaledVector(v,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
function cap(x,y,z,r,m){return mesh(new T.SphereGeometry(r,12,8),m,x,y,z)}
function arcPoint(r,a,y){return [Math.cos(a)*r,y,Math.sin(a)*r]}
function panel(x,y,z,w,h,d,m,a){return box(x,y,z,w,h,d,m,a)}
function sector(inner,outer,a0,a1,y,depth,m){
 let shape=new T.Shape(), n=Math.max(2,Math.ceil(Math.abs(a1-a0)*20));let points=[];
 for(let i=0;i<=n;i++){let a=a0+(a1-a0)*i/n;points.push([Math.cos(a)*outer,Math.sin(a)*outer])}
 for(let i=n;i>=0;i--){let a=a0+(a1-a0)*i/n;points.push([Math.cos(a)*inner,Math.sin(a)*inner])}
 points.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();
 const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false});const pos=geo.attributes.position,uv=geo.attributes.uv,nor=geo.attributes.normal; for(let i=0;i<pos.count;i++){if(Math.abs(nor.getZ(i))>.7){uv.setXY(i,pos.getX(i)*.45,pos.getY(i)*.45)}else {uv.setXY(i,(pos.getX(i)+pos.getY(i))*.7,pos.getZ(i)*.7)}}uv.needsUpdate=true;const o=mesh(geo,m,0,y-depth,0);o.rotation.x=-Math.PI/2;return o
}
const R=5.1,H=4.4,INNER=2.95,OUTER=4.93,STEPS=24,A0=.50,A1=-1.52;
function addFloor(y,opening=null){sector(0.001,INNER+.02,0,Math.PI*2,y,.24,top);
 const chunks=opening?[[opening[1],opening[0]],[opening[0]+Math.PI*2,opening[1]+Math.PI*2]]:null;
 if(!opening)sector(INNER-.02,R,0,Math.PI*2,y,.24,top);
 else {const [from,to]=opening;sector(INNER-.02,R,from,to+Math.PI*2,y,.24,top);sector(OUTER,R,to,from,y,.24,top)}
 for(let r of [2.83,3.04])ring(r,y+.006,.009,brassDark);
 // tile grout visible at grazing angles
 for(let k=-2;k<=2;k++){const q=k*1.12,span=Math.sqrt(Math.max(0,INNER*INNER-q*q))-.035;cyl([q,y+.003,-span],[q,y+.003,span],.002,dark,5);cyl([-span,y+.003,q],[span,y+.003,q],.002,dark,5)}
 if(opening){for(let i=0;i<42;i++){let a=opening[1]+(opening[0]-opening[1])*i/42,b=opening[1]+(opening[0]-opening[1])*(i+1)/42;cyl(arcPoint(INNER,a,y-.24),arcPoint(INNER,b,y-.24),.036,bronze);cyl(arcPoint(INNER,a,y-.03),arcPoint(INNER,b,y-.03),.029,bronze)}for(let i=0;i<28;i++){const a=opening[1]+(opening[0]-opening[1])*i/27;let A=arcPoint(INNER,a,y+.01),B=arcPoint(INNER,a,y+.83);if(i%3===0)cyl(A,B,.035,bronze);if(i<27){let b=opening[1]+(opening[0]-opening[1])*(i+1)/27;cyl(B,arcPoint(INNER,b,y+.83),.06,bronze)}}}
}
addFloor(0);addFloor(H,[A0,A1]);addFloor(H*2,[A0+Math.PI,A1+Math.PI]);
// ceiling: slab is actual floor above. Bronze concentric inlays on unobstructed center.
for(let level=0;level<2;level++){
 const y=level*H;
 ring(R-.15,y+H-.27,.075,bronze);ring(R-.21,y+.11,.038,bronze);
 ring(2.67,y+H-.255,.048,bronze);ring(1.75,y+H-.255,.042,bronze);ring(.77,y+H-.255,.038,gold);
 for(let k=0;k<12;k++){let a=k*Math.PI/6;const x=R*Math.cos(a),z=R*Math.sin(a),rot=-a+Math.PI/2;
   // faceted stone pilasters and panel bays
   let mid=(k+.5)*Math.PI/6;let mx=(R+.05)*Math.cos(mid),mz=(R+.05)*Math.sin(mid);
   panel(mx,y+H/2,mz,2.77,H,.23,stone,-mid+Math.PI/2);
   panel(mx*.981,y+.45,mz*.981,2.62,.78,.26,trim,-mid+Math.PI/2);
   panel(mx*.984,y+H-0.42,mz*.984,2.65,.46,.32,trim,-mid+Math.PI/2);
   panel(x*.94,y+1.99,z*.94,.31,3.87,.42,trim,rot);
   panel(x*.935,y+.20,z*.935,.51,.4,.52,trim,rot);
   panel(x*.937,y+3.33,z*.937,.43,.12,.5,bronze,rot);
   panel(x*.936,y+.76,z*.936,.48,.12,.49,bronze,rot);
   // arched relief along each bay, frame spans between pilasters.
   let t0=(k+.5)*Math.PI/6, alpha=-t0+Math.PI/2;
   let ux=Math.cos(alpha),uz=-Math.sin(alpha), ax=(R-.34)*Math.cos(t0),az=(R-.34)*Math.sin(t0);
   for(let q=0;q<16;q++){let v=q*Math.PI/16,w=(q+1)*Math.PI/16;let A=[ax+Math.cos(v)*1.12*ux,y+2.55+Math.sin(v)*.77,az+Math.cos(v)*1.12*uz],B=[ax+Math.cos(w)*1.12*ux,y+2.55+Math.sin(w)*.77,az+Math.cos(w)*1.12*uz];cyl(A,B,.078,trim,6)}
   if(k%2===0){let a2=(k+.52)*Math.PI/6;let lx=4.77*Math.cos(a2),lz=4.77*Math.sin(a2);cyl([lx,y+1.75,lz],[lx,y+2.63,lz],.066,glow);for(let ly of [1.71,2.67]){cyl([lx,y+ly-.035,lz],[lx,y+ly+.035,lz],.105,bronze);cap(lx,y+ly,lz,.055,gold)}
     let lamp=new T.PointLight(0xffad5b,13,7,2);lamp.position.set(lx*.96,y+2.18,lz*.96);scene.add(lamp);const po=mesh(new T.PlaneGeometry(.72,2.1),poolMat,lx*.83,y+.013,lz*.83);po.rotation.x=-Math.PI/2;po.rotation.z=a2;
   } else {let a2=(k+.5)*Math.PI/6;let lx=4.75*Math.cos(a2),lz=4.75*Math.sin(a2);panel(lx,y+3.19,lz,.91,.39,.08,dark,-a2+Math.PI/2);
     for(let q=0;q<4;q++)panel(lx*.99,y+3.07+.075*q,lz*.99,.88,.028,.08,brassDark,-a2+Math.PI/2)}
 }
 const a=-Math.PI/2,px=level===0?0:1.55,pz=level===0?-4.31:-1.55;
 const base=mesh(new T.CylinderGeometry(.76,.88,.52,32),trim,px,y+.26,pz);cyl([px,y+.52,pz],[px,y+H-.28,pz],.19,cyan,24);
 cyl([px-.25,y+.53,pz],[px-.25,y+H-.25,pz],.047,bronze);cyl([px+.25,y+.53,pz],[px+.25,y+H-.25,pz],.047,bronze);
 for(let q=0;q<6;q++){let aa=q*Math.PI/3;cyl([px+.33*Math.cos(aa),y+.49,pz+.30*Math.sin(aa)],[px+.2*Math.cos(aa),y+H-.28,pz+.20*Math.sin(aa)],.045,brassDark)}
 for(let ly of [.53,1.28,2.73,3.96]){const rr=mesh(new T.TorusGeometry(.24,.065,8,24),gold,px,y+ly,pz);rr.rotation.x=Math.PI/2;cap(px,y+ly,pz+.21,.093,bronze)}
 const lamp=new T.PointLight(0x25bcfa,7,7,2);lamp.position.set(px+.05,y+2.4,pz+.23);scene.add(lamp);
 // upper room shelves of archival boxes and technical books
 if(level===1){
 for(let side of [-1,1]){let bx=side===-1?-3.08:-1.60,bz=side===-1?-3.55:-4.41;box(bx,y+1.56,bz,1.35,2.03,.22,dark);
 for(let h of [.65,1.25,1.86,2.47]){box(bx,y+h,bz+.13,1.35,.065,.37,bronze);if(h<2.4)for(let k=0;k<6;k++){let w=.15+(k%2)*.034;box(bx-.54+k*.18,y+h+.19,bz+.14,w,.33+(k%3)*.06,.31,book[k%4]);box(bx-.54+k*.18,y+h+.17,bz+.306,w*.75,.018,.012,gold)}}}
 }
}
function stairs(y,start,end){
 const fasciaVerts=[],fasciaUvs=[];
 for(let q=0;q<72;q++){const f=q/72,g=(q+1)/72,a=start+(end-start)*f,b=start+(end-start)*g,ya=y+H*f,yb=y+H*g;
 const A=arcPoint(INNER-.088,a,ya-.01),B=arcPoint(INNER-.088,b,yb-.01),C=arcPoint(INNER-.088,b,yb-.38),D=arcPoint(INNER-.088,a,ya-.38);
 fasciaVerts.push(...A,...D,...B,...D,...C,...B);fasciaUvs.push(f*6,1,f*6,0,g*6,1,f*6,0,g*6,0,g*6,1)
 }
 const fa=new T.BufferGeometry();fa.setAttribute('position',new T.Float32BufferAttribute(fasciaVerts,3));fa.setAttribute('uv',new T.Float32BufferAttribute(fasciaUvs,2));fa.computeVertexNormals();const fm=trim.clone();fm.side=T.DoubleSide;mesh(fa,fm)
 for(let i=0;i<STEPS;i++){
 let a=start+(end-start)*i/STEPS,b=start+(end-start)*(i+1)/STEPS,ys=y+H*(i+1)/STEPS;
 sector(INNER,OUTER,a,b,ys,.23,tread);
 // thin brass nosing, same arc-shaped step edge (no image manipulation)
 cyl(arcPoint(INNER+.02,a,ys+.006),arcPoint(OUTER-.02,a,ys+.006),.022,gold,8);
 let aa=(a+b)/2,ya=ys+.005;let p=arcPoint(INNER+.045,aa,ya),p2=arcPoint(INNER+.045,aa,ya+.92);
 sector(INNER-.07,INNER+.075,a,b,ys,.45,trim);sector(INNER+.075,OUTER-.035,a,b,ys-.23,.16,trim);
 if(i%2===0){cyl(p,p2,.035,bronze);cap(...p2,.048,gold)}
 let next=arcPoint(INNER+.045,(a+b)/2+(end-start)/STEPS,ya+.92+H/STEPS);
 if(i<STEPS-1){cyl(p2,next,.063,bronze,12);let b1=arcPoint(INNER-.01,aa,ys-.03),b2=arcPoint(INNER-.01,aa+(end-start)/STEPS,ys-.03+H/STEPS);cyl(b1,b2,.043,bronze,12);}
 if(i<STEPS-1){
 const v0=arcPoint(INNER+.046,aa,ya+.13),v1=arcPoint(INNER+.046,aa,ya+.79),v2=arcPoint(INNER+.046,aa+(end-start)/STEPS,ya+.79+H/STEPS),v3=arcPoint(INNER+.046,aa+(end-start)/STEPS,ya+.13+H/STEPS);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...v0,...v1,...v2,...v0,...v2,...v3],3));g.computeVertexNormals();mesh(g,glass);
 }
 }
 for(let a of [start,end]){const yy=y+(a===start?0:H);const p=arcPoint(INNER+.045,a,yy),p2=arcPoint(INNER+.045,a,yy+.98);cyl(p,p2,.073,bronze,16);cap(...p2,.105,gold)}
}
stairs(0,A0,A1);stairs(H,A0+Math.PI,A1+Math.PI);
scene.add(new T.HemisphereLight(0xd3c2b1,0x5b483b,1.35));let ambient=new T.AmbientLight(0xada39a,.68);scene.add(ambient);
const guardTex=(name)=>new T.MeshBasicMaterial({map:textures[name],transparent:true,alphaTest:.02,depthWrite:false,side:T.DoubleSide,toneMapped:false});
function guard(name,x,y,z,h=1.76){const tex=textures[name].image;let w=h*tex.width/tex.height;const o=mesh(new T.PlaneGeometry(w,h),guardTex(name),x,y+h/2,z);return o}
const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;let cx=shadowCanvas.getContext('2d'),gr=cx.createRadialGradient(64,64,5,64,64,60);gr.addColorStop(0,'rgba(0,0,0,.68)');gr.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=gr;cx.fillRect(0,0,128,128);const shadowTex=new T.CanvasTexture(shadowCanvas);const shadowMat=new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
function contact(x,y,z){let s=mesh(new T.PlaneGeometry(1.05,.82),shadowMat,x,y+.015,z);s.rotation.x=-Math.PI/2;return s}
let reader=guard('r221-reader-activity-poster',-.36,0,1.0,1.89),tech=guard('r193-tech-activity-poster',.48,H,-.77,1.87);
contact(reader.position.x,0,reader.position.z);contact(tech.position.x,H,tech.position.z);
let start=new T.Vector3(-2,1.64,4.15),initialLook=new T.Vector3(1.35,1.28,-.45);camera.position.copy(start);camera.lookAt(initialLook);
const ease=t=>t*t*(3-2*t),clamp=(t)=>Math.max(0,Math.min(1,t));
const pathR=3.62;
const foot0=new T.Vector3(...arcPoint(pathR,A0,1.64)),foot1=new T.Vector3(...arcPoint(pathR,A1,H+1.64));
const p2=new T.Vector3(-1.65,H+1.64,-3.35),land=new T.Vector3(-1.75,H+1.64,-1.70);
const approach=new T.CatmullRomCurve3([start,new T.Vector3(.8,1.64,3.05),foot0]);
const exit=new T.CatmullRomCurve3([foot1,p2,land]);
const forward=(p,v,amount=3)=>p.clone().addScaledVector(v,amount);
function stairPosition(t){
 const a=A0+(A1-A0)*t;let y=H*t;return new T.Vector3(...arcPoint(pathR,a,y+1.64));
}
function stairFocus(t){
 let q=Math.min(1,t+.24);let p=stairPosition(q);if(t>.76){p.lerp(p2,clamp((t-.76)/.24)*.88)}p.y-=.40;return p
}
const vec=new T.Vector3(),look=new T.Vector3();
const up=new T.Vector3(0,1,0),lookMatrix=new T.Matrix4(),orientation=(p,v)=>new T.Quaternion().setFromRotationMatrix(lookMatrix.lookAt(p,v,up));
function setPath(time){
 // One physical camera. Quaternions blend on the unit sphere, avoiding the
 // singular target-crossing that can create a sudden 35° turn at a landing.
 let t=clamp(time/11.8)*11.8, rot;
 if(t<.7){
   camera.position.copy(start);
   rot=orientation(start,initialLook).slerp(orientation(start,forward(start,approach.getTangentAt(0))),ease(t/.7));
 }else if(t<3.2){
   let k=clamp((t-.7)/2.5);
   camera.position.copy(approach.getPointAt(k));rot=orientation(camera.position,forward(camera.position,approach.getTangentAt(k)));
   if(k>.76)rot.slerp(orientation(foot0,stairFocus(0)),ease((k-.76)/.24));
 }else if(t<9.5){
   let k=clamp((t-3.2)/6.3);
   camera.position.copy(stairPosition(k));rot=orientation(camera.position,stairFocus(k));
 }else{
   let k=clamp((t-9.5)/2.3);camera.position.copy(exit.getPointAt(k));
   // Turn continuously while stepping onto the landing, a single gentle
   // yaw from the stair tangent toward the next custodian.
   rot=orientation(foot1,stairFocus(1)).slerp(orientation(land,new T.Vector3(tech.position.x,H+1.53,tech.position.z)),ease(k));
 }
 if(t>.7&&t<11.8){let env=Math.min(1,(t-.7)*3,(11.8-t)*3);camera.position.y+=Math.sin(t*2*Math.PI*1.9)*.026*env;}
 camera.quaternion.copy(rot);camera.updateMatrixWorld();return t;
}
let state='waiting',started=0,manual=false,transitionT=0,closeAt=0;
const closeMat=guardTex('reader-closed'),readMat=guardTex('r221-reader-activity-poster');
function pose(k){reader.material=k>=12?closeMat:readMat;return k}
reader.rotation.y=Math.atan2(start.x-reader.position.x,start.z-reader.position.z);tech.rotation.y=Math.atan2(land.x-tech.position.x,land.z-tech.position.z);
function faceActors(){} // stationary drawn sprites only, turn toward viewer during relevant shot.
function draw(){faceActors();renderer.render(scene,camera)}
function setState(s){
 state=s; if(s==='waiting'){reader.material=guardTex('r221-reader-activity-poster');camera.position.copy(start);camera.lookAt(initialLook);heading.textContent='TORRE D’OSSERVAZIONE · PIANO TERRA';speech.hidden=false;speech.innerHTML='<button id="action">Parla al custode</button><div id="qa">Prototipo isolato · nessun salvataggio modificato</div>';}
 if(s==='closing'){speech.hidden=true;closeAt=performance.now();pose(24);}
 if(s==='dialogue'){pose(24);speech.hidden=false;speech.innerHTML='<div>«La vetta è protetta. Se vuoi salire, dimostrami di essere pronto.»</div><button style="margin-top:12px">Simula la vittoria</button><div id="qa">Solo collaudo</div>'}
 if(s==='walking'){pose(24);speech.hidden=true;started=performance.now();transitionT=0}
 if(s==='arrived'){setPath(11.8);heading.textContent='TORRE D’OSSERVAZIONE · PRIMO PIANO';speech.hidden=false;speech.innerHTML='<div>«Questo quadro alimenta la vetta.»</div><div id="qa">Prova della prima salita completata</div><button style="margin-top:12px">Riprova dall’ingresso</button>'}
 draw();
}
speech.addEventListener('click',e=>{if(e.target.tagName!=='BUTTON')return;if(state==='waiting')setState('closing');else if(state==='dialogue')setState('walking');else if(state==='arrived')setState('waiting')});
renderer.domElement.addEventListener('click',()=>{if(state==='waiting')setState('closing')});
function frame(now){if(!manual&&state==='closing'){let t=clamp((now-closeAt)/120);draw();if(t>=1)setState('dialogue')}if(state==='walking'&&!manual){transitionT=(now-started)/1000;if(transitionT>.28&&reader.material===closeMat)reader.material=readMat;setPath(transitionT);draw();if(transitionT>=11.8)setState('arrived')}requestAnimationFrame(frame)}requestAnimationFrame(frame);
window.addEventListener('resize',draw);window.towerQA={state:()=>state,position:()=>camera.position.toArray(),quaternion:()=>camera.quaternion.toArray(),floors:[0,H],duration:11.8,seek:(t)=>{manual=true;state='walking';speech.hidden=true;setPath(t);draw();return {position:camera.position.toArray(),q:camera.quaternion.toArray(),fov:camera.fov}},probe:(t)=>{manual=true;setPath(t);return {position:camera.position.toArray(),q:camera.quaternion.toArray(),fov:camera.fov}},capture:(t)=>{manual=true;state='walking';setPath(t);pose(t<.28?24:0);draw();return renderer.domElement.toDataURL('image/jpeg',.92)},capturePose:(k)=>{manual=true;camera.position.copy(start);camera.lookAt(initialLook);pose(k);draw();return renderer.domElement.toDataURL('image/jpeg',.92)},restore:()=>{manual=false;setState('waiting')},arrive:()=>setState('arrived')};setState('waiting');
