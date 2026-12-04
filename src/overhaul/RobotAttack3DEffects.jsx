import React,{useEffect,useMemo,useRef} from 'react';
import * as THREE from 'three';
import {robotPresentationJobs,robotOffscreenOrigin} from './robotVfx.js';
import {primeRobotAudio,playRobotCue} from './robotAudio.js';
import './RobotAttack3DEffects.css';
const TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const mix=(h,i)=>((Math.imul(h^(i*0x9e3779b1),2654435761)>>>0)%10000)/10000;
const seed=id=>Array.from(id).reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619),2166136261)>>>0;
function targetPosition(root,job){
 const side=job.targetSide||(job.who==='A'?'B':'A'),fleet=root?.querySelector('[data-fleet-side="'+side+'"]');
 if(!fleet)return null;
 let node=job.targetKind==='part'||job.targetKind==='mother'||job.targetKind==='fleet'?fleet.querySelector('.official-mother'):Array.from(fleet.querySelectorAll('[data-combat-id]')).find(el=>el.dataset.combatId===job.targetId&&(!job.targetKind||el.dataset.combatKind===job.targetKind));
 if(job.targetKind==='slot'){
  const slot=Number.isInteger(job.slot)?job.slot:0;
  node=root.querySelector('[data-weapon-actor="'+side+'"][data-weapon-slot="'+slot+'"]')||
   Array.from(root.querySelectorAll(side==='A'?'[data-slot-role="attacco"]':'[data-slot-role="robot"]'))[slot];
 }
 if(job.targetKind==='support-group'){const nodes=Array.from(fleet.querySelectorAll('.live-escort:not(.live-escort--lost)'));if(!nodes.length)return null;const rects=nodes.map(n=>n.getBoundingClientRect()),b=root.getBoundingClientRect();const x=rects.reduce((n,r)=>n+(r.left+r.width/2),0)/rects.length,y=rects.reduce((n,r)=>n+(r.top+r.height/2),0)/rects.length;return {x:(x-b.left)*450/b.width,y:(y-b.top)*800/b.height,radius:40};}
 if(job.stateKind==='shadow-heal'&&!node&&/mother/i.test(job.targetId||''))node=fleet.querySelector('.official-mother');
 const actual=node?.querySelector('.fleet3d-model-slot--ready');
 node=actual||node;if(!node)return null;
 const r=node.getBoundingClientRect(),b=root.getBoundingClientRect();
 if(!b.width||!b.height)return null;
 return {x:(r.left+r.width/2-b.left)*450/b.width,y:(r.top+r.height/2-b.top)*800/b.height,radius:clamp(r.width*450/b.width*.25,10,45)};
}
function createGeometryCache(){
 const cache=new Map();
 return {get(key,build){if(!cache.has(key))cache.set(key,build());return cache.get(key);},
  dispose(){for(const g of cache.values())g.dispose();cache.clear();}};
}
function mesh(g,geometry,mat,position=[0,0,0],scale=[1,1,1]){
 const m=new THREE.Mesh(geometry,mat);m.position.set(...position);m.scale.set(...scale);g.add(m);return m;
}
function materials(profile,blocked=false){
 const [a,b,c]=profile.colors;
 const make=(color,opacity=1,solid=false)=>solid?new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.35,metalness:.40,roughness:.28,transparent:opacity<1,opacity}):
  new THREE.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,blending:THREE.AdditiveBlending});
 const core=make(b,.97),glow=make(a,.38),edge=make(c,.68),solid=make(a,1,true);
 const blast=make(blocked?'#8bf4ff':a,.84),spark=make(blocked?'#e4ffff':b,.94),shadow=make(c,.24);
 return {core,glow,edge,solid,blast,spark,shadow,dispose(){for(const m of [core,glow,edge,solid,blast,spark,shadow])m.dispose();}};
}
function commonGeo(cache){
 return {sphere:cache.get('sphere',()=>new THREE.SphereGeometry(1,10,8)),ico:cache.get('ico',()=>new THREE.IcosahedronGeometry(1,1)),
  shard:cache.get('shard',()=>new THREE.OctahedronGeometry(1)),ring:cache.get('ring',()=>new THREE.TorusGeometry(1,.075,7,26)),
  crystalRing:cache.get('hexring',()=>new THREE.TorusGeometry(1,.07,4,6)),cone:cache.get('cone',()=>new THREE.ConeGeometry(1,2,8)),
  cylinder:cache.get('tube',()=>new THREE.CylinderGeometry(1,1,2,8)),petal:cache.get('petal',()=>new THREE.TetrahedronGeometry(1)),
  plane:cache.get('plane',()=>new THREE.PlaneGeometry(1,1))};
}
function addRings(group,geo,mat,size,n,twist=0){
 for(let i=0;i<n;i++){const x=mesh(group,i%3===0?geo.crystalRing:geo.ring,mat,[0,0,0],[size*(.75+i*.22),size*(.75+i*.22),size]);x.rotation.set(Math.PI*.5+i*.23,i*.48+twist,i*.7);}
}
function softGlowTexture(){
 const width=64,data=new Uint8Array(width*width*4);
 for(let y=0;y<width;y++)for(let x=0;x<width;x++){const d=Math.hypot(x-width/2,y-width/2)/(width/2),a=Math.max(0,1-d);const i=(y*width+x)*4;data[i]=data[i+1]=data[i+2]=255;data[i+3]=Math.round(255*a*a*a);}
 const t=new THREE.DataTexture(data,width,width,THREE.RGBAFormat);t.needsUpdate=true;return t;
}
function sculptImpact(group,geo,cache,m,p,h,blocked){
 const shards=[],kind=blocked?'electric':p.impact;
 if(kind==='electric'){
  for(let k=0;k<9+p.tier*2;k++){
   const a=TAU*k/(9+p.tier*2),key='impact-electric:'+p.id+':'+k;
   const geom=cache.get(key,()=>{const points=[new THREE.Vector3(0,0,0)];for(let j=1;j<8;j++){const r=j*2.8,offset=(mix(h+k*11,j)-.5)*5;points.push(new THREE.Vector3(Math.cos(a)*r+Math.sin(a)*offset,Math.sin(a)*r-Math.cos(a)*offset,Math.sin(j*.8+k)*2.4));}return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),18,.6,4,false);});
   const q=mesh(group,geom,k%3?m.spark:m.blast);q.rotation.z=(mix(h,k)-.5)*.2;shards.push(q);
  }
 }else if(['fracture','debris','spark','prism','embers'].includes(kind)){
  const count=14+p.tier*3;
  for(let k=0;k<count;k++){const a=k*TAU/count,r=3+mix(h,k)*9;const q=mesh(group,kind==='debris'?geo.ico:kind==='embers'?geo.cone:geo.shard,k%3?m.blast:m.spark,[Math.cos(a)*r,Math.sin(a)*r,(mix(h,k+15)-.5)*r],[.65+mix(h,k+6),1.8+mix(h,k+20)*2,.65+mix(h,k+11)]);q.rotation.set(k*.5,k*.9,a-Math.PI*.5);shards.push(q);}
 }else if(['splash','gust'].includes(kind)){
  for(let k=0;k<14+p.tier;k++){const a=k*TAU/(14+p.tier);const q=mesh(group,geo.sphere,k%3?m.blast:m.spark,[Math.cos(a)*8,Math.sin(a)*5,(mix(h,k)-.5)*7],[.8,3+.7*mix(h,k+13),1]);q.rotation.z=a-Math.PI*.5;shards.push(q);}
 }else{
  for(let k=0;k<6;k++){
   const key='impact-vortex:'+p.id+':'+k,geom=cache.get(key,()=>{const pts=[];for(let j=0;j<15;j++){const f=j/14,a=f*TAU*1.15+k*TAU/6;pts.push(new THREE.Vector3(Math.cos(a)*f*19,Math.sin(a)*f*19,(f-.5)*6));}return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.7,5,false);});
   shards.push(mesh(group,geom,k%2?m.blast:m.spark));
  }
 }
 return shards;
}
function makeProjectile(job,geo,cache){
 const p=job.profile,n=p.size*1.25,h=seed(job.cardId),g=new THREE.Group(),body=new THREE.Group();g.add(body);
 const m=materials(p,job.blocked);
 // Each form changes the actual volumetric geometry, not just colour.
 switch(p.form){
 case 'comet':
  mesh(body,geo.sphere,m.core,[0,4,0],[n,n*1.3,n]);
  mesh(body,geo.cone,m.glow,[0,-n*1.8,0],[n*1.4,n*2.7,n*1.2]).rotation.z=Math.PI;
  for(let i=0;i<p.segments;i++){const q=i*TAU/p.segments;mesh(body,geo.shard,m.edge,[Math.cos(q)*n*.8,-n*.4,Math.sin(q)*n*.8],[n*.35,n*1.25,n*.35]).rotation.z=q*.25;}
  break;
 case 'orb':
  mesh(body,geo.ico,m.solid,[0,0,0],[n,n,n]);mesh(body,geo.sphere,m.glow,[0,0,0],[n*1.45,n*1.45,n*1.45]);addRings(body,geo,m.edge,n,3,p.twist);break;
 case 'shard':
  mesh(body,geo.shard,m.solid,[0,0,0],[n*.54,n*2.25,n*.54]);mesh(body,geo.shard,m.glow,[0,0,0],[n*.85,n*2.7,n*.85]);
  for(let i=0;i<p.segments;i++){const q=i*TAU/p.segments;const w=mesh(body,geo.shard,m.edge,[Math.cos(q)*n,-n*.35,Math.sin(q)*n],[n*.22,n*.85,n*.22]);w.rotation.z=.3*Math.sin(q);}
  break;
 case 'arc':{
  mesh(body,geo.shard,m.core,[0,n*.3,0],[n*.35,n*1.65,n*.3]);
  for(let i=0;i<3+(p.tier||0);i++){
   const key='arc:'+job.cardId+':'+i,g2=cache.get(key,()=>{const pts=[];for(let a=0;a<8;a++)pts.push(new THREE.Vector3((mix(h+i*31,a)-.5)*n*1.6,(a-3.5)*n*.63,Math.sin(a*1.5+i)*n*.55));return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),12,n*.11,4,false);});
   mesh(body,g2,i%2?m.edge:m.core);
  }
  break;}
 case 'wave':
  for(let i=0;i<p.segments;i++){const w=mesh(body,geo.ring,i%2?m.edge:m.glow,[0,(i-p.segments/2)*n*.42,0],[n*(1.4+i*.14),n*.58,n*.60]);w.rotation.x=Math.PI/4+i*.12;}
  mesh(body,geo.sphere,m.core,[0,n*.5,0],[n*.5,n,n*.5]);break;
 case 'vortex':case 'spiral':{
  const coils=p.form==='vortex'?3:2;
  for(let k=0;k<coils;k++){const key=p.form+':'+job.cardId+':'+k,g2=cache.get(key,()=>{const pts=[];for(let i=0;i<=28;i++){const t=i/28,ang=t*TAU*(1.2+p.twist)+k*TAU/coils;const r=n*(p.form==='vortex'?.16+t*1.2:.80);pts.push(new THREE.Vector3(Math.cos(ang)*r,(t-.5)*n*3,Math.sin(ang)*r));}return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),32,n*.14,5,false);});mesh(body,g2,k%2?m.edge:m.core);}
  mesh(body,geo.sphere,m.glow,[0,0,0],[n*.58,n*1.7,n*.58]);break;}
 case 'lattice':{
  mesh(body,geo.ico,m.core,[0,0,0],[n*.64,n,n*.64]);addRings(body,geo,m.edge,n,3+p.tier,p.twist);
  for(let k=0;k<p.segments;k++){const a=k*TAU/p.segments;mesh(body,geo.shard,m.solid,[Math.cos(a)*n,n*.3*Math.sin(a*3),Math.sin(a)*n],[n*.28,n*.42,n*.28]);}break;}
 case 'petals':
  mesh(body,geo.ico,m.core,[0,n*.4,0],[n*.48,n*.85,n*.48]);
  for(let i=0;i<p.petals;i++){const a=i*TAU/p.petals,s=mesh(body,geo.petal,i%2?m.solid:m.edge,[Math.cos(a)*n*.82,-n*.3,Math.sin(a)*n*.82],[n*.34,n*1.55,n*.53]);s.rotation.set(a*.4,Math.PI*.4+ a,a*.7);}
  break;
 case 'fragment':
  for(let i=0;i<p.segments+1;i++){const q=i*TAU/(p.segments+1),r=n*(.55+mix(h,i)*.5),s=mesh(body,geo.ico,i%3===0?m.core:m.solid,[Math.cos(q)*r,(mix(h,i+17)-.5)*n*2,Math.sin(q)*r],[n*.38,n*(.35+mix(h,i+7)*.35),n*.37]);s.rotation.set(i*.64,q,i*.85);}
  break;
 case 'beam':
  mesh(body,geo.cylinder,m.core,[0,0,0],[n*.29,n*2.45,n*.29]);mesh(body,geo.cylinder,m.glow,[0,0,0],[n*.72,n*2.65,n*.72]);addRings(body,geo,m.edge,n*.7,3,p.twist);break;
 default:mesh(body,geo.sphere,m.core,[0,0,0],[n,n,n]);break;
 }
 const trail=new THREE.Group();g.add(trail);
 const beads=[];for(let i=0;i<p.trail;i++)beads.push(mesh(trail,geo.sphere,m.glow,[0,0,0],[n*.48,n*.48,n*.48]));
 const impact=new THREE.Group();g.add(impact);impact.visible=false;
 const rings=[];
 const sculpt=new THREE.Group();impact.add(sculpt);const sculpted=sculptImpact(sculpt,geo,cache,m,p,h,job.blocked);
 const glowMap=softGlowTexture(),glowMaterial=new THREE.SpriteMaterial({map:glowMap,color:p.colors[0],transparent:true,opacity:.95,depthWrite:false,blending:THREE.AdditiveBlending});
 const glowSprite=new THREE.Sprite(glowMaterial);impact.add(glowSprite);glowSprite.scale.set(n*7,n*7,1);glowSprite.position.z=-2;
 for(let i=0;i<2+p.tier;i++){const ring=mesh(impact,geo.ring,i===0?m.blast:m.shadow,[0,0,0],[1,1,1]);rings.push(ring);ring.rotation.x=job.blocked?.15:0;}
 if(job.blocked)mesh(impact,geo.sphere,m.glow,[0,0,0],[n*1.5,n*1.5,n*1.5]);
 else mesh(impact,geo.ico,m.blast,[0,0,0],[n*.8,n*.8,n*.8]);
 const particles=[];const count=10+p.tier*4+(p.impact==='debris'||p.impact==='fracture'?6:0);
 const particleGeo=['fracture','prism','debris','spark'].includes(p.impact)?geo.shard:geo.sphere;
 for(let i=0;i<count;i++){
  const a=i*TAU/count+mix(h,i)*.35,depth=(mix(h,i+52)-.5)*1.4;
  const part=mesh(impact,particleGeo,i%3===0?m.blast:m.spark,[0,0,0],[n*.13,n*.23,n*.13]);particles.push({part,a,depth,size:.6+mix(h,i+77),velocity:.5+mix(h,i+27),phase:i*.6});
 }
 g.userData={job,body,trail,beads,impact,rings,particles,sculpt,sculpted,glowMap,glowMaterial,glowSprite,materials:m,origin:robotOffscreenOrigin(job.who,p,job.packetIndex),target:null,fired:false,didImpact:false};
 return g;
}
function path(origin,target,profile,t,packet){
 const u=clamp(t),env=Math.sin(Math.PI*u),baseX=origin.x+(target.x-origin.x)*u,baseY=origin.y+(target.y-origin.y)*u;
 let dx=0,dz=0;
 switch(profile.movement){
 case 'arc':dx=profile.arcBend*env;dz=60*env;break;
 case 'weave':dx=Math.sin(u*TAU*1.3+packet*.6)*profile.arcBend*.47*env;dz=30*env;break;
 case 'orbit':dx=Math.sin(u*TAU*1.5+packet*1.2)*profile.arcBend*.75*env;dz=Math.cos(u*TAU*1.5)*50*env;break;
 case 'fan':dx=(packet%2?1:-1)*profile.arcBend*.5*env;dz=28*env;break;
 case 'swell':dx=Math.sin(u*Math.PI*2)*profile.arcBend*.27*env;dz=48*env;break;
 default:dx=profile.arcBend*.05*env;dz=10*env;
 }
 return new THREE.Vector3(baseX+dx,baseY,dz);
}
function animate(g,elapsed,reduced){
 const u=g.userData,j=u.job,p=j.profile;
 if(!u.target)return false;
 if(elapsed<j.startMs||elapsed>j.contactMs+j.impactMs){g.visible=false;return false;}
 g.visible=true;
 if(!u.fired){u.fired=true;playRobotCue(j.associatedCardId||j.appearanceCardId||j.cardId,j.stateOnly?'state':'launch',{last:j.finalPacket,physicalHaptic:j.stateOnly||j.independentOverhaul||j.finalPacket});}
 if(j.stateOnly){
  const t=clamp((elapsed-j.startMs)/j.impactMs),pulse=Math.sin(Math.PI*t),radius=Math.min(40,Math.max(16,u.target.radius));
  u.body.visible=false;u.trail.visible=false;u.impact.visible=true;u.impact.position.set(u.target.x,u.target.y,8);
  u.sculpt.scale.setScalar(.6+pulse*1.25);u.sculpt.rotation.z=p.spin*t*.8;
  u.glowSprite.scale.set(radius*2.8,radius*2.8,1);u.glowMaterial.opacity=.45*pulse;
  for(const [i,r] of u.rings.entries()){r.visible=j.stateKind==='gravity-lock'||j.stateKind==='gravity-absorption';r.scale.setScalar(radius*(.8+i*.25+pulse*.4));r.rotation.set(i*.7,t*.65+i*.3,t*2);}
  for(const v of u.particles){const a=v.a+t*TAU*.5,r=radius*(.8-.3*pulse);v.part.position.set(Math.cos(a)*r,Math.sin(a)*r,v.depth*r);v.part.scale.setScalar(Math.max(.01,v.size*pulse));}
  u.materials.blast.opacity=.36*pulse;u.materials.spark.opacity=.52*pulse;u.materials.shadow.opacity=.24*pulse;
  return true;
 }
 if(elapsed<j.contactMs){
  const t=clamp((elapsed-j.startMs)/j.flightMs),pos=path(u.origin,u.target,p,t,j.packetIndex);
  u.body.visible=true;u.trail.visible=true;u.impact.visible=false;u.body.position.copy(pos);
  const next=path(u.origin,u.target,p,Math.min(1,t+.007),j.packetIndex);
  const dir=next.sub(pos);u.body.rotation.set(reduced?0:Math.sin(t*TAU)*.18,reduced?0:t*p.spin*TAU,-Math.atan2(dir.x,dir.y));
  for(let i=0;i<u.beads.length;i++){const q=path(u.origin,u.target,p,Math.max(0,t-(i+1)*.025),j.packetIndex),b=u.beads[i],s=p.size*(.46-(i/u.beads.length)*.35);b.position.copy(q);b.scale.setScalar(Math.max(.3,s));}
  return true;
 }
 if(!u.didImpact){u.didImpact=true;playRobotCue(j.associatedCardId||j.appearanceCardId||j.cardId,'impact',{blocked:j.blocked,last:j.finalPacket,physicalHaptic:j.independentOverhaul||j.finalPacket});}
 u.body.visible=false;u.trail.visible=false;u.impact.visible=true;u.impact.position.set(u.target.x,u.target.y,4);
 const t=clamp((elapsed-j.contactMs)/j.impactMs),smooth=1-Math.pow(1-t,2),radius=(14+u.target.radius*.92+p.size*.60)*(j.blocked?.8:1);
 for(let i=0;i<u.rings.length;i++){const r=u.rings[i],q=clamp((t-i*.09)/(1-i*.09));r.scale.setScalar(.8+radius*1.6*q);r.visible=(j.blocked||p.impact==='compression'||p.impact==='eclipse')&&(q>0||i===0);r.rotation.z=(i%2?1:-1)*q*TAU*.18;if(p.impact==='compression')r.scale.multiplyScalar(1-q*.53);}
 u.sculpt.scale.setScalar((.6+smooth*2.1)*(p.impact==='compression'?1-t*.55:1));
 u.sculpt.rotation.z=(p.impact==='electric'?Math.sin(t*23)*.05:t*p.spin*.25);
 u.glowSprite.scale.set(radius*(1.4+smooth*2.5),radius*(1.4+smooth*2.5),1);u.glowMaterial.opacity=Math.max(0,.88*(1-t)*(1-t));
 for(const v of u.particles){const s=radius*(.15+v.velocity*1.5)*smooth;v.part.position.set(Math.cos(v.a)*s,Math.sin(v.a)*s*.78,v.depth*s);
  if(p.impact==='embers')v.part.position.y-=s*.34;
  if(p.impact==='eclipse'||p.impact==='compression')v.part.position.multiplyScalar(1-.6*t);
  v.part.rotation.set(t*4+v.phase,t*3,v.a);v.part.scale.setScalar(Math.max(.01,v.size*p.size*.29*(1-t)));
 }
 u.materials.blast.opacity=.84*(1-t);u.materials.spark.opacity=.94*(1-t);u.materials.shadow.opacity=.35*(1-t);
 return true;
}
function disposeProjectile(g){g.userData.glowMaterial.dispose();g.userData.glowMap.dispose();g.userData.materials.dispose();g.removeFromParent();}
export default function RobotAttack3DEffects({fx=null,boardRef,rootSelector='.es-root.official-duel-3d',disabled=false,jobs:providedJobs,reviewElapsedMs=null}){
 const container=useRef(null),rendererRef=useRef(null);
 const jobs=useMemo(()=>providedJobs||robotPresentationJobs(fx),[providedJobs,fx]);
 // Mount once with the battle so an actual tap/click can unlock audio.
 useEffect(()=>{const unlock=()=>primeRobotAudio();document.addEventListener('pointerdown',unlock,{passive:true});return()=>document.removeEventListener('pointerdown',unlock);},[]);
 useEffect(()=>{
  if(disabled||!jobs.length||!container.current)return;
  const box=container.current,root=boardRef?.current||box.closest(rootSelector)||box.parentElement;
  let renderer;
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power',premultipliedAlpha:true});
   renderer.setClearColor(0,0);renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio||1,1.4));renderer.setSize(450,800,false);
  }catch{box.dataset.robotFxStatus='webgl-unavailable';return;}
  rendererRef.current=renderer;box.appendChild(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(0,450,0,800,.1,3000);camera.position.set(0,0,1500);camera.lookAt(0,0,0);
  scene.add(new THREE.HemisphereLight(0xffffff,0x20334a,2.0));const key=new THREE.DirectionalLight(0xeaffff,2.4);key.position.set(-80,-100,250);scene.add(key);
  const cache=createGeometryCache(),geo=commonGeo(cache),live=new Map();
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,started=Number.isFinite(fx?.startedAt)?fx.startedAt:performance.now();let raf=0,frames=0;
  const render=now=>{
   const elapsed=Number.isFinite(reviewElapsedMs)?reviewElapsedMs:now-started;let active=0;
   for(const j of jobs){
    if(elapsed<j.startMs-30||elapsed>j.contactMs+j.impactMs+40)continue;
    let g=live.get(j.key);if(!g){g=makeProjectile(j,geo,cache);const t=targetPosition(root,j);if(!t){disposeProjectile(g);continue;}g.userData.target=t;live.set(j.key,g);scene.add(g);}
    if(animate(g,elapsed,reduced))active++;
   }
   for(const [k,g] of live)if(elapsed>g.userData.job.contactMs+g.userData.job.impactMs+40){disposeProjectile(g);live.delete(k);}
   renderer.render(scene,camera);frames++;
   box.dataset.robotFxStatus='ready';box.dataset.robotFxFrames=String(frames);box.dataset.robotActive=String(active);box.dataset.robotElapsed=String(Math.round(elapsed));
   if(!Number.isFinite(reviewElapsedMs)&&elapsed<Math.max(...jobs.map(j=>j.contactMs+j.impactMs))+100)raf=requestAnimationFrame(render);
  };
  raf=requestAnimationFrame(render);
  return()=>{cancelAnimationFrame(raf);for(const g of live.values())disposeProjectile(g);cache.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();rendererRef.current=null;};
 },[jobs,fx?.nonce,disabled,boardRef,rootSelector,reviewElapsedMs]);
 return <div className="robotattack-3d-layer" ref={container} aria-hidden="true" data-robot-job-count={jobs.length}/>;
}
