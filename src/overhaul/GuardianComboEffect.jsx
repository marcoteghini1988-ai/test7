import {FullBleedFace} from '../FullBleedCard.jsx';
import React,{useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {motherMachineBattleArt} from '../motherMachineArt.js';
import {getCardTextLocale} from '../cardTextLocale.js';
import {guardianComboPlan,guardianComboFrame,guardianComboFacePath,isGuardianComboEvent,guardianComboDuration} from './guardianComboPresentation.js';
import './GuardianComboEffect.css';

export {isGuardianComboEvent,guardianComboDuration};
const ASSET_ROOT=(import.meta.env?.VITE_ASSET_ROOT||'/assets').replace(/\/+$/,'');
const ECHO_ART=ASSET_ROOT+'/guardian-combo/art/gravity-echo.webp';
const colorHex=n=>'#'+n.toString(16).padStart(6,'0');
const place=(o,x,y,z=0)=>o.position.set(x-225,400-y,z);
const clamp=x=>Math.max(0,Math.min(1,x));
const disposeMaterial=m=>{for(const key of ['map','normalMap','metalnessMap','roughnessMap','emissiveMap','aoMap','alphaMap'])m?.[key]?.dispose?.();m?.dispose?.()};
function disposeTree(root){const g=new Set(),m=new Set();root.traverse(o=>{if(o.geometry)g.add(o.geometry);for(const a of Array.isArray(o.material)?o.material:[o.material])if(a)m.add(a);});g.forEach(x=>x.dispose());m.forEach(disposeMaterial);}
function anchorPoint(arena,selector){
 const e=arena?.querySelector(selector),r=e?.getBoundingClientRect(),base=arena?.getBoundingClientRect();
 return r?.width&&r.height&&base?.width&&base.height?[450*(r.left+r.width*.5-base.left)/base.width,800*(r.top+r.height*.5-base.top)/base.height]:null;
}
function sceneAnchors(root,event,viewerWho){
 const arena=root.closest('.f3d-original-arena')||root.parentElement;
 const side=event.targetSide|| (event.who==='A'?'B':'A');
 const t=event.target||{};
 const kind=typeof t==='object'?t.kind||t.type:'';
 const n=typeof t==='object'?t.slot??t.index:null;
 const id=typeof t==='object'?t.id:null;
 const f='[data-fleet-side="'+side+'"] ';
 let target=null;
 if(kind==='escort'||kind==='support'){
  if(Number.isInteger(n))target=anchorPoint(arena,f+'.live-escort--'+n);
  if(!target&&id&&globalThis.CSS?.escape)target=anchorPoint(arena,f+'[data-escort-id="'+CSS.escape(String(id))+'"]');
 }
 if(kind==='part'&&id&&globalThis.CSS?.escape)target=anchorPoint(arena,f+'[data-counter-component="'+CSS.escape(String(id))+'"]');
 target??=anchorPoint(arena,f+'.official-mother');
 // A luminescent apparition forms from the activated card's lane, distinct from
 // the existing Mother and supports even when it has their same design.
 return {target:target||undefined,source:[225,event.who===viewerWho?735:65]};
}
function createRenderer(canvas){
 const r=new T.WebGLRenderer({canvas,alpha:true,antialias:false,powerPreference:'low-power'});
 r.setClearColor(0,0);r.setPixelRatio(Math.min(1.4,window.devicePixelRatio||1));r.setSize(450,800,false);
 r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.04;
 return r;
}
function basic(color,opacity=1){return new T.MeshBasicMaterial({color,transparent:true,opacity,toneMapped:false,depthWrite:false,blending:T.AdditiveBlending})}
function metal(color,emissive=0x101020){return new T.MeshStandardMaterial({color,metalness:.65,roughness:.29,emissive,emissiveIntensity:.8,transparent:true,opacity:1});}
function put(group,g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);group.add(o);return o;}
function rayRing(group,r,t,color){return put(group,new T.TorusGeometry(r,t,5,56),basic(color,.65))}
const taper=(u)=>Math.sin(Math.PI*u)**.72;
function blade(group,color,len=34,w=8){
 const s=new T.Shape();s.moveTo(-w*.33,-len*.32);s.bezierCurveTo(w*.9,-len*.02,w*.7,len*.29,0,len*.72);s.bezierCurveTo(-w*.65,len*.24,-w*.63,-len*.04,-w*.33,-len*.32);
 const m=metal(color,color);const o=put(group,new T.ExtrudeGeometry(s,{depth:1.4,bevelEnabled:true,bevelSegments:1,bevelSize:.8,bevelThickness:.5,curveSegments:6,steps:1}),m);return o;
}
function energyCoil(group,color,r,pitch,phase=0){
 // Continuous curved volumetric ribbon, not segmented screen lines.
 const points=[];for(let i=0;i<=56;i++){let u=i/56,a=u*Math.PI*3.2+phase;points.push(new T.Vector3(Math.cos(a)*r*taper(.12+.76*u),pitch*(u-.5),Math.sin(a)*r));}
 const c=new T.CatmullRomCurve3(points);return put(group,new T.TubeGeometry(c,56,2.1,5,false),basic(color,.84));
}
function createImpact(family,fx){
 const group=new T.Group(),ring=rayRing(group,15,2.4, family.color),ring2=rayRing(group,15,1.8,0xfff9e1),bits=[];
 const authoredBurst=put(group,new T.PlaneGeometry(168,168),new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:0,toneMapped:false,blending:T.AdditiveBlending}),0,0,-3);authoredBurst.visible=false;authoredBurst.renderOrder=-1;
 for(let i=0;i<40;i++){
  const unit=family.key==='frost'?new T.OctahedronGeometry(2.6,0):family.key==='eclipse'?new T.BoxGeometry(4.3,1.1,2):new T.IcosahedronGeometry(2.4,0);
  const o=put(group,unit,basic(i%4===0?0xffffff:family.color,.9));bits.push(o);
 }
 return {group,update(frame,plan){const t=frame.t,u=clamp((t-.79)/.18);group.visible=t>=.79&&t<.99;if(!group.visible)return;place(group,...plan.target,55);
  const k=1.1+u*9;ring.scale.set(k,k,1);ring2.scale.set(k*1.25,k*.9,1);ring.material.opacity=(1-u)*.92;ring2.material.opacity=(1-u)*.70;
  authoredBurst.visible=!!fx.ready;
  if(authoredBurst.visible){if(authoredBurst.material.map!==fx.map){authoredBurst.material.map=fx.map;authoredBurst.material.needsUpdate=true;}authoredBurst.scale.setScalar((family.key==='convergence'?1.25:1)*(.92+u*2.0));authoredBurst.material.opacity=Math.sin(Math.PI*Math.min(1,u+.12))*.92;authoredBurst.rotation.z=u*(family.key==='eclipse'?1:.38);}
  bits.forEach((o,i)=>{const a=i*Math.PI*2/bits.length+.135;const distance=(18+u*125)*(i%2?1:.7);o.position.set(Math.cos(a)*distance,Math.sin(a)*distance,(i%4-1.5)*u*20);o.rotation.set(u*4+i,u*8,u*2);o.material.opacity=(1-u)*(1-u);});
 },dispose:()=>disposeTree(group)};
}
function buildScene(canvas,plan,notifyReady){
 const renderer=createRenderer(canvas),scene=new T.Scene();
 // All animated echoes, luminous strands and the final effect share one GPU context.
 const camera=new T.OrthographicCamera(-225,225,400,-400,.1,1500);camera.position.z=900;
 scene.add(new T.HemisphereLight(0xd6eeff,0x555b6b,2.15));
 const key=new T.DirectionalLight(0xffe4c5,3.15);key.position.set(-180,220,230);scene.add(key);
 const fill=new T.DirectionalLight(0x7ab9ff,1.5);fill.position.set(160,80,250);scene.add(fill);
 const front=new T.DirectionalLight(0xf4f7ff,.78);front.position.set(-40,-100,300);scene.add(front);
 const loader=new GLTFLoader();loader.setMeshoptDecoder(MeshoptDecoder);
 let disposed=false;
 const models=plan.summons.map(s=>{
  const group=new T.Group(),shape=new T.Group(),aura=new T.Group();group.add(shape,aura);scene.add(group);
  const ring=rayRing(aura,.49,.012,s.color);ring.rotation.x=-.55;ring.position.z=-.12;
  const halo=rayRing(aura,.49,.007,s.color);halo.rotation.y=.3;halo.position.z=-.13;
  const entry={s,group,shape,aura,aReady:false,layers:[]};
  if(s.modelPath) loader.load(s.modelPath,gltf=>{
   if(disposed){disposeTree(gltf.scene);return;}
   const root=gltf.scene;root.updateMatrixWorld(true);const b=new T.Box3().setFromObject(root),size=b.getSize(new T.Vector3()),mid=b.getCenter(new T.Vector3()),largest=Math.max(size.x,size.y,size.z);
   if(!Number.isFinite(largest)||largest<=.0001){disposeTree(root);return;}
   root.position.sub(mid);const model=new T.Group();model.add(root);model.scale.setScalar(1/largest);shape.add(model);
   const all=[];root.traverse(o=>{if(o.isMesh){for(const m of Array.isArray(o.material)?o.material:[o.material])if(m&&!all.includes(m)){all.push(m);m.transparent=true;m.depthWrite=true;}}});entry.layers=all;entry.aReady=true;notifyReady(s.index,true);
  },undefined,()=>notifyReady(s.index,false));
  // The tenth echo is a unique approved art cutout, mounted as a luminous
  // volumetric apparition; it is not a substitute collectible Mother mesh.
  if(s.gravity)new T.TextureLoader().load(ECHO_ART,tex=>{
   if(disposed){tex.dispose();return;}tex.colorSpace=T.SRGBColorSpace;
   const h=tex.image.height/tex.image.width;
   const m=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide});
   const p=put(shape,new T.PlaneGeometry(Math.min(1,1/h),Math.min(1,h)),m);
   p.rotation.x=.18;entry.layers=[m];entry.aReady=true;notifyReady(s.index,true);
  },undefined,()=>notifyReady(s.index,false));
  return entry;
 });
 const fx={map:null,ready:false};
 const impact=createImpact(plan.family,fx);scene.add(impact.group);
 return {update(frame){
   const t=frame.t;
   for(let i=0;i<models.length;i++){
    const out=frame.models[i],m=models[i];m.group.visible=out.opacity>.003;

    if(!m.group.visible)continue;place(m.group,out.x,out.y,18+i*.45);
    m.group.scale.setScalar(out.size);m.shape.rotation.x=out.gravity?0:.40+out.rotation*.35;
    m.shape.rotation.y=out.gravity?0:(plan.actorNear?Math.PI:0)+out.rotation*.72;
    m.shape.rotation.z=out.rotation*.6;
    m.aura.rotation.z=t*4+i*.3;
    for(const mat of m.layers)mat.opacity=out.opacity;
    m.aura.visible=!m.aReady||t<.30||(t>.35&&t<.48);
   }
   impact.update(frame,plan);renderer.render(scene,camera);

  },dispose(){disposed=true;impact.dispose();for(const m of models)disposeTree(m.group);fx.map?.dispose();renderer.dispose();renderer.forceContextLoss();}};
}
// Independent authored projectile sprites are rendered over the model scene in both
// WebGL and fallback modes. No shared projectile exists before actual contact.
const elementImages=new Map();
function shotImage(effect){
 if(!elementImages.has(effect)){const img=new Image();img.src=ASSET_ROOT+'/guardian-combo/elemental/'+effect+'.webp';elementImages.set(effect,img);}
 return elementImages.get(effect);
}
function drawElementalShots(cv,frame,plan){
 const ctx=cv?.getContext('2d');if(!ctx)return;ctx.clearRect(0,0,450,800);
 const ten=plan.summons.length===10;
 for(const shot of frame.shots){
  const img=shotImage(shot.effect);
  if(!shot.active&&shot.charge<=0)continue;
  const hue=colorHex(shot.color),u=shot.progress,size=ten?58:89;
  ctx.save();ctx.translate(shot.x,shot.y);ctx.rotate(shot.angle);
  if(shot.active){
   // Trailing sparks vary by element and are anchored behind the authored sprite.
   ctx.globalCompositeOperation='lighter';
   for(let j=0;j<13;j++){const phase=((frame.t*9+j*.137+shot.index*.12)%1),spread=(shot.effect==='ionic'?22:shot.effect==='aerial'?17:9)*phase;
    ctx.globalAlpha=(1-phase)*.62;ctx.fillStyle=j%3===0?'#ffffff':hue;ctx.shadowColor=hue;ctx.shadowBlur=5;
    const sx=Math.sin(j*2.4+frame.t*40)*spread,sy=phase*size*.8;
    ctx.beginPath();ctx.ellipse(sx,sy,shot.effect==='mineral'||shot.effect==='metallic'?2.5:1.3,2+phase*3,phase,0,Math.PI*2);ctx.fill();
   }
  }
  ctx.globalAlpha=shot.active?Math.min(1,.45+u*4):shot.charge*.7;
  ctx.shadowColor=hue;ctx.shadowBlur=shot.active?8:13;
  if(img.complete&&img.naturalWidth){ctx.globalCompositeOperation='source-over';const h=size*(shot.active?1.55:.65),w=h*img.naturalWidth/img.naturalHeight;ctx.drawImage(img,-w/2,-h/2,w,h);}
  else {ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(0,0,0,0,0,size*.28);g.addColorStop(0,'#fff');g.addColorStop(.28,hue);g.addColorStop(1,'#0000');ctx.fillStyle=g;ctx.fillRect(-size/2,-size/2,size,size);}
  ctx.restore();
 }
 if(frame.t>=.79&&frame.t<.99){
  const u=clamp((frame.t-.79)/.2),[x,y]=plan.target,r=(ten?162:128)*(.16+u);
  ctx.save();ctx.globalCompositeOperation='screen';ctx.translate(x,y);
  const flash=ctx.createRadialGradient(0,0,0,0,0,r);
  flash.addColorStop(0,'rgba(255,255,255,'+Math.max(0,.95-u*2.4)+')');
  flash.addColorStop(.18,'rgba(255,240,203,'+Math.max(0,.86-u*1.65)+')');
  flash.addColorStop(.48,colorHex(plan.family.color)+Math.round(155*(1-u)).toString(16).padStart(2,'0'));
  flash.addColorStop(1,'#0000');ctx.fillStyle=flash;ctx.fillRect(-r,-r,r*2,r*2);
  for(let j=0;j<(ten?60:32);j++){
   const a=j*2.399963,d=(15+r*u)*(j%5+3)/7;ctx.globalAlpha=(1-u)**1.4;ctx.strokeStyle=colorHex(plan.summons[j%plan.summons.length].color);ctx.lineWidth=1.3+j%3;
   ctx.beginPath();ctx.moveTo(Math.cos(a)*d,Math.sin(a)*d);ctx.lineTo(Math.cos(a)*(d+12*(1-u)),Math.sin(a)*(d+12*(1-u)));ctx.stroke();
  }ctx.restore();
 }
}
let audioCtx=null,audioMix=null;
const muted=key=>{try{return localStorage.getItem(key)==='true'}catch{return false}};
export function primeGuardianComboAudio(){
 const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Audio||typeof document==='undefined')return false;
 try{if(!audioCtx){audioCtx=new Audio();audioMix=audioCtx.createDynamicsCompressor();audioMix.threshold.value=-20;audioMix.ratio.value=5;audioMix.connect(audioCtx.destination);}
 if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});return true;}catch{return false;}
}
function audioCue(family,phase){
 if(typeof document==='undefined'||document.visibilityState!=='visible'||navigator.userActivation?.hasBeenActive===false)return;
 if(!muted('eclissi_muted_sfx')){
  if(!audioCtx)primeGuardianComboAudio();
  if(audioCtx?.state==='running')try{
   const now=audioCtx.currentTime,d=phase==='reveal'?.40:phase==='merge'?.83:family.key==='convergence'?1.08:.78;
   const gain=audioCtx.createGain();gain.gain.setValueAtTime(.001,now);gain.gain.linearRampToValueAtTime(phase==='impact'?.075:.035,now+.09);gain.gain.exponentialRampToValueAtTime(.0001,now+d);gain.connect(audioMix);
   const tones=family.key==='storm'?[1,1.5,2.07]:family.key==='frost'?[1,2.41,3.08]:family.key==='eclipse'?[1,1.11,1.5]:[1,1.25,1.5,2,2.5];
   tones.forEach((ratio,i)=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=family.key==='storm'&&i===0?'triangle':family.key==='eclipse'&&i===0?'triangle':'sine';const freq=family.frequency*ratio*(phase==='reveal'?2.4:phase==='merge'?1.6:1);o.frequency.setValueAtTime(freq,now);o.frequency.exponentialRampToValueAtTime(freq*(phase==='merge'?1.85:phase==='impact'?.61:1.28),now+d);g.gain.value=1/tones.length;o.connect(g);g.connect(gain);o.start(now+i*.015);o.stop(now+d+.06);});
   const noise=audioCtx.createBufferSource(),buf=audioCtx.createBuffer(1,Math.floor(audioCtx.sampleRate*d),audioCtx.sampleRate),data=buf.getChannelData(0);let rng=1237+family.frequency;
   for(let i=0;i<data.length;i++){rng=Math.imul(rng,1664525)+1013904223|0;data[i]=(rng/2147483648)*(1-i/data.length)**2*(phase==='impact'?.08:.018);}
   noise.buffer=buf;const filter=audioCtx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=family.frequency*(family.key==='frost'?20:8);noise.connect(filter);filter.connect(gain);noise.start(now);
   window.setTimeout(()=>gain.disconnect(),(d+.18)*1000);
  }catch{}
 }
 if(phase==='impact')try{if(localStorage.getItem('eclissi_haptics_enabled')!=='false')navigator.vibrate?.(family.haptic);}catch{}
}
// Each element also has its own audible departure, the shared bass impact remains singular.
function elementalLaunchCue(shot){
 if(muted('eclissi_muted_sfx')||audioCtx?.state!=='running')return;
 const tuning={plasma:[172,'sawtooth',1.7],aerial:[380,'sine',.48],ionic:[660,'triangle',2.3],refrigerant:[235,'sine',.66],cryogenic:[880,'triangle',.76],mineral:[94,'triangle',.5],radiant:[570,'sine',1.8],void:[135,'sine',.42],metallic:[440,'triangle',.67],gravity:[62,'sine',.38]};
 try{const [f,shape,end]=tuning[shot.effect]||[200,'sine',.6],now=audioCtx.currentTime,d=.30;
 const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=shape;o.frequency.setValueAtTime(f,now);o.frequency.exponentialRampToValueAtTime(f*end,now+d);
 g.gain.setValueAtTime(.0001,now);g.gain.linearRampToValueAtTime(.014,now+.035);g.gain.exponentialRampToValueAtTime(.0001,now+d);
 o.connect(g);g.connect(audioMix);o.start(now);o.stop(now+d+.02);o.onended=()=>g.disconnect();}catch{}
}
function EchoFallback({s,side,refNode}){
 const art=s.gravity?ECHO_ART:motherMachineBattleArt(s.id,'Leggendaria',side,ASSET_ROOT);
 return <div className="gc-echo-fallback" ref={refNode} style={{'--echo-color':colorHex(s.color)}} data-guardian-echo={s.id}
   data-guardian-model={s.gravity?'authored-gravity-cutout':'loading'} aria-label={s.name}>
   {art&&<img src={art} alt="" draggable="false"/>}
   <i className="gc-echo-aura"/><span>{s.name}</span>
 </div>;
}
export default function GuardianComboEffect({event,viewerWho='A',locale=getCardTextLocale(),nonce}){
 const root=useRef(null),rendererCanvas=useRef(null),fallbackCanvas=useRef(null),cardNode=useRef(null),fallbackNodes=useRef([]),scoreNode=useRef(null),fallbackFxNode=useRef(null);
 const [anchors,setAnchors]=useState(null);const plan=useMemo(()=>anchors&&guardianComboPlan(event,viewerWho,anchors),[event,viewerWho,anchors]);
 useLayoutEffect(()=>{if(root.current&&isGuardianComboEvent(event))setAnchors(sceneAnchors(root.current,event,viewerWho));},[event,viewerWho]);
 useEffect(()=>{
  if(!plan)return;
  let engine=null,stop=false,raf=0,lastMs=0,lastPhase='';const launched=new Set();
  const ready=Array(plan.summons.length).fill(false),notifyReady=(i,ok)=>{if(stop)return;ready[i]=ok;const el=fallbackNodes.current[i];if(el)el.dataset.guardianModel=ok?(plan.summons[i].gravity?'authored-gravity-cutout':'authored-glb'):'official-art-fallback';};
  try{engine=buildScene(rendererCanvas.current,plan,notifyReady);}catch{engine=null;}
  root.current.dataset.guardianRenderer=engine?'webgl':'art-fallback';
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,start=performance.now();
  const tick=now=>{
   if(stop)return;const t=clamp((now-start)/plan.duration),frame=guardianComboFrame(plan,t);
   if(frame.phase!==lastPhase){root.current.dataset.guardianPhase=frame.phase;lastPhase=frame.phase;if(lastPhase==='reveal'||lastPhase==='charge'||lastPhase==='impact')audioCue(plan.family,lastPhase==='charge'?'merge':lastPhase);}
   for(const shot of frame.shots)if(shot.active&&!launched.has(shot.id)){launched.add(shot.id);elementalLaunchCue(shot);}
   for(const m of frame.models){const el=fallbackNodes.current[m.index];if(el){
    el.style.left=m.x/4.5+'%';el.style.top=m.y/8+'%';el.style.width=m.size/4.5+'%';el.style.opacity=m.opacity.toFixed(3);el.style.transform='translate(-50%,-50%) rotate('+(!reduced?m.rotation*15:0)+'deg)';
    // The labels stay visible under authored meshes; only the fallback art hides.
    el.classList.toggle('gc-echo-model-loaded',!!engine&&ready[m.index]);}}
   if(cardNode.current){const entry=Math.min(1,t/.1),dock=clamp((t-.12)/.13),actorY=plan.actorNear?660:140;
    cardNode.current.style.left=(50+(86-50)*dock)+'%';cardNode.current.style.top=((400+(actorY-400)*dock)/8)+'%';cardNode.current.style.width=(24+6*entry-10*dock)+'%';cardNode.current.style.opacity=frame.cardOpacity.toFixed(3);}
   if(fallbackFxNode.current){const node=fallbackFxNode.current,u=clamp((t-.79)/.2),active=t>=.79&&t<.99;
    node.style.left=plan.target[0]/4.5+'%';node.style.top=plan.target[1]/8+'%';node.style.width=(plan.family.key==='convergence'?77:66)*( .9+u*.65)+'%';
    node.style.opacity=active?String(Math.min(1,(u+.16)*6)*(1-u)**.75):'0';
   }
   if(scoreNode.current){scoreNode.current.style.left=plan.target[0]/4.5+'%';scoreNode.current.style.top=plan.target[1]/8+'%';scoreNode.current.style.opacity=t>.80?clamp(1-(t-.91)/.09):0;}
   if(now-lastMs>=32){lastMs=now;root.current.dataset.guardianActiveShots=String(frame.shots.filter(s=>s.active).length);try{if(engine)engine.update(frame);drawElementalShots(fallbackCanvas.current,frame,plan);}catch{engine?.dispose();engine=null;root.current.dataset.guardianRenderer='art-fallback';}}
   if(t<1)raf=requestAnimationFrame(tick);
  };raf=requestAnimationFrame(tick);
  return()=>{stop=true;cancelAnimationFrame(raf);engine?.dispose();};
 },[plan,nonce]);
 if(!isGuardianComboEvent(event))return null;
 const family=plan?.family,loc=locale==='it'?'it':'en',side=plan?.actorNear?'player':'enemy';
 const damage=Number.isFinite(event.damage)?event.damage:null;
 return <div ref={root} className="guardian-combo-effect" data-guardian-combo-card={event.cardId} data-guardian-actor={event.who} data-guardian-viewer={viewerWho}
  style={{'--gc-accent':colorHex(family?.color||0xffdfad)}} aria-label={family?.[loc==='it'?'it':'name']||'Guardian Combo'} aria-live="off">
  <canvas ref={rendererCanvas} className="gc-scene" aria-hidden="true"/>
  <canvas ref={fallbackCanvas} className="gc-scene gc-fallback-canvas" width="450" height="800" aria-hidden="true"/>
  {plan&&<img ref={fallbackFxNode} className="gc-authored-fallback-fx" src={ASSET_ROOT+'/guardian-combo/impact/'+plan.family.key+'.webp'} alt="" aria-hidden="true" draggable="false"/>}
  {plan&&<><div className="gc-combo-heading" style={{top:plan.actorNear?'34%':'66%'}}>
   <span>{loc==='it'?'EVOCATORE':'GUARDIAN ECHOES'} • {plan.summons.length} • {loc==='it'?'0 ENERGIA':'0 ENERGY'}</span>
   <strong>{family[loc==='it'?'it':'name']}</strong>
   {Number.isFinite(event.nominalDamage)&&<span className="gc-combined-atk">{loc==='it'?'ATTACCO COMBINATO':'COMBINED ATTACK'}: {event.nominalDamage}</span>}
  </div>
  {plan.summons.map((s,i)=><EchoFallback key={s.id+':'+i} s={s} side={side} refNode={el=>fallbackNodes.current[i]=el}/>)}
  <div className="gc-active-card" ref={cardNode} data-guardian-active-card={event.cardId}><FullBleedFace cardId={event.cardId} language={loc} fallback={<img src={guardianComboFacePath(event.cardId,loc)} alt={family[loc==='it'?'it':'name']} draggable="false"/>}/></div>
  {damage!==null&&<div ref={scoreNode} className="gc-contact-score" data-guardian-actual-damage={damage}><span>{loc==='it'?'IMPATTO':'IMPACT'}</span><strong>{damage===0?'0':String(damage)}</strong></div>}</>}
 </div>;
}
