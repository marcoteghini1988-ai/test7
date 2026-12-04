import React,{useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import * as THREE from 'three';
import {FleetPileCardFace,FleetPileCardBack} from '../FleetDeckPiles.jsx';
import {OFFICIAL_FLEET_DRAW_BACK} from '../officialDeckBackArt.js';
import {strategyPresentationEvents,strategyPresentationPlan,strategyEventDuration} from './strategyVfx.js';
import {createStrategyMeshCue} from './strategyMeshes.js';
import {playStrategyCue,primeStrategyAudio} from './strategyAudio.js';
import './Strategy3DEffects.css';

const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
const colorHex=n=>'#'+n.toString(16).padStart(6,'0');
const other=s=>s==='B'?'A':'B';
function anchorsFor(el){
 const arena=el.closest('.f3d-original-arena')||el.parentElement,base=arena.getBoundingClientRect();
 const find=selector=>arena.querySelector(selector);
 const ct=selector=>{const r=find(selector)?.getBoundingClientRect();return r?.width&&r?.height&&base.width?[450*(r.left+r.width*.5-base.left)/base.width,800*(r.top+r.height*.5-base.top)/base.height]:null;};
 return {
  mother:s=>ct('[data-fleet-side="'+s+'"] .official-mother'),
  escort:(s,n)=>ct('[data-fleet-side="'+s+'"] .live-escort--'+n),
  weapon:(s,n)=>ct('[data-weapon-actor="'+s+'"][data-weapon-slot="'+n+'"]')||ct('[data-fleet-weapon-side="'+s+'"][data-fleet-'+(s==='B'?'enemy-':'')+'weapon-slot="'+n+'"]'),
  slot:(s,n)=>ct('[data-fleet-card-slot="'+s+'-'+n+'"]'),
  component:(s,k)=>ct('[data-fleet-side="'+s+'"] [data-counter-component="'+k+'"]')||ct('.f3d-vital-strip--'+s+' [data-counter-component="'+k+'"]'),
  hand:s=>s==='A'?ct('[data-fleet-hand-index="2"]'):null,
  deck:s=>s==='A'?ct('.fleet-card-pile--draw'):null,discard:s=>s==='A'?ct('.fleet-card-pile--discard'):null,
  energy:s=>ct('[data-fleet-card-slot="'+s+'-5"]'),terrain:ct('[data-card-family="terrain"]')||[225,400]
 };
}
function physicalRoutes(plan,a){
 const who=plan.who,foe=other(who),p=plan.p;
 const known=[
  [p.deck,a.deck(who)],[p.discard,a.discard(who)],[p.hand,a.hand(who)],
  [p.enemyDeck,a.deck(foe)],[p.enemyDiscard,a.discard(foe)],[p.enemyHand,a.hand(foe)],
  [p.terrain,a.terrain],[p.energy,a.energy(who)],
  ...p.ownSlots.map((x,i)=>[x,a.weapon(who,i)]),...p.enemySlots.map((x,i)=>[x,a.weapon(foe,i)])
 ].filter(x=>x[0]&&x[1]);
 const remap=pt=>{let cand=known.find(([f])=>Math.hypot(f[0]-pt[0],f[1]-pt[1])<14);return cand?[cand[1][0]+pt[0]-cand[0][0],cand[1][1]+pt[1]-cand[0][1]]:pt;};
 return plan.routes.map((r,i)=>{
  const q={...r,from:remap(r.from),via:r.via,to:remap(r.to)};
  if(plan.profile.number>=35&&plan.profile.number<=38){const slot={35:1,36:2,37:0,38:5}[plan.profile.number],src=a.slot(foe,slot);
   if(src){if(plan.returning)q.to=src;else q.from=src;}}
  return q;
 });
}
function CardSurface({id,hidden=false}){
 return <div className="s3-card-volume">
  <span className="s3-side s3-front">{hidden||!id?<FleetPileCardBack src={OFFICIAL_FLEET_DRAW_BACK}/>:<FleetPileCardFace id={id}/>}</span>
  <span className="s3-side s3-back"><FleetPileCardBack src={OFFICIAL_FLEET_DRAW_BACK}/></span>
  <span className="s3-card-edge"/>
 </div>;
}
function Traveling({route,refNode}){
 const style={'--card-accent':route.selected?'var(--s3-accent)':'#84939d'};
 return <div className={'s3-moving'+(route.selected?' s3-selected':'')+(route.evolved?' s3-evolved':'')}
  style={style} ref={refNode} data-s3-route={route.key} data-s3-card={route.hidden?'covered':route.id||undefined}
  data-s3-hidden={route.hidden||undefined} aria-label={route.hidden?'Carta coperta':undefined}>
  <div className="s3-moving-tilt"><CardSurface id={route.id} hidden={route.hidden}/></div>
  {route.boost&&<span className="s3-value">{route.boostLabel||'+20'}</span>}
 </div>;
}
function routeTransform(r,u,profile){
 const travel=clamp(u),phase=travel<.48?smooth(travel/.48):travel<=.62?1:smooth((travel-.62)/.38);
 const first=travel<.62,a=first?r.from:r.via,b=first?r.via:r.to;
 const f=first?Math.min(1,phase):phase,x=mix(a[0],b[0],f),y=mix(a[1],b[1],f);
 const hover=Math.sin(travel*Math.PI),spin=Math.sin(travel*Math.PI*2)*7;
 // Front from the deck is a true card flip; a secret stays covered, including
 // its data attributes. No hidden ID enters React props for the face.
 let ry=r.origin==='deck'?180*(1-smooth(u/.34)):0;
 if(r.destination==='deck'&&u>.69)ry=180*smooth((u-.69)/.31);
 if(r.hidden)ry=0;
 const rz=spin*(profile.motion==='swap'?1.7:1)+(r.ordinal%5-2)*hover*2;
 const sx=.64+.53*hover+(r.selected?.11*hover:0),rx=travel<.5?-16*Math.sin(travel*Math.PI*2):12*Math.sin((travel-.5)*Math.PI*2);
 return {x,y,ry,rz,rx,scale:sx,z:18+hover*65,alpha:travel>.98?1-smooth((travel-.98)/.02):1};
}
function StrategyActiveScene({event,viewer,nonce}){
 const root=useRef(null),canvas=useRef(null),activeRef=useRef(null),routeNodes=useRef([]),[geom,setGeom]=useState(null);
 const plan=useMemo(()=>strategyPresentationPlan(event,viewer),[event,viewer]);
 useLayoutEffect(()=>{if(!root.current||!plan)return;const a=anchorsFor(root.current);setGeom({a,routes:physicalRoutes(plan,a)});},[plan]);
 const routes=geom?.routes||plan?.routes||[];
 useEffect(()=>{
  const el=root.current;if(!el||!plan||!geom)return;
  let renderer=null,scene=null,cue=null,raf=0,stop=false;
  const cv=canvas.current;try{
   renderer=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:false,powerPreference:'low-power'});
   renderer.setClearColor(0,0);renderer.setPixelRatio(Math.min(1.5,window.devicePixelRatio||1));renderer.setSize(450,800,false);
   renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
   scene=new THREE.Scene();scene.add(new THREE.HemisphereLight(0xe6f4ff,0x252b3a,2.0));const key=new THREE.DirectionalLight(0xffe0b8,3.0);key.position.set(40,130,90);scene.add(key);
   cue=createStrategyMeshCue(THREE,{...plan,routes},geom.a);scene.add(cue.group);
  }catch{renderer?.dispose();renderer=null;}
  const cam=new THREE.OrthographicCamera(-225,225,400,-400,.1,500);cam.position.z=300;
  const duration=plan.duration,start=performance.now(),reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let contact=false,played=false;const last={ms:0};
  const revealDuration=Math.min(.24,780/duration);
  const frame=now=>{
   if(stop)return;const elapsed=now-start,t=clamp(elapsed/duration);
   if(!played&&!plan.profile.utilityAudio){playStrategyCue(plan.eventCardId,'reveal',{haptic:false});played=true;}
   if(!contact&&t>.36){if(!plan.revealOnly&&!plan.profile.utilityAudio)playStrategyCue(plan.eventCardId,'commit');contact=true;}
   const rg=reduced?Math.min(1,t*1.8):t;
   if(activeRef.current){
    const card=activeRef.current,entry=smooth(rg/(revealDuration*.72)),exit=smooth((rg-revealDuration*.66)/Math.max(.01,.31-revealDuration*.66)),
     startY=plan.who==='B'?92:720,end=geom.a.slot(plan.who,3)||[225,plan.who==='B'?255:501],from=geom.a.hand(plan.who)||[225,startY];
    const x=mix(mix(from[0],225,entry),end[0],exit),y=mix(mix(from[1],390,entry),end[1],exit);
    card.style.left=x/4.5+'%';card.style.top=y/8+'%';card.style.opacity=String(t>.32?1-smooth((t-.32)/.12):1);
    card.style.transform='translate(-50%,-50%) rotateY('+((1-entry)*180)+'deg) rotateX('+(-12*(1-entry))+'deg) scale('+mix(.55+.63*entry,.42,exit)+')';
   }
   for(let i=0;i<routes.length;i++){
    const route=routes[i],node=routeNodes.current[i];if(!node)continue;
    const delay=Math.max(230,route.delay*1000+230),time=Math.min(route.duration*1000,duration-delay-50),u=(elapsed-delay)/Math.max(120,time);
    if(u<0||u>=1){node.style.opacity='0';continue;}
    const out=routeTransform(route,reduced?Math.min(1,u*1.25):u,plan.profile);node.style.opacity=String(out.alpha);
    node.style.left=out.x/4.5+'%';node.style.top=out.y/8+'%';
    const tilted=node.firstElementChild;
    if(tilted)tilted.style.transform='translateZ('+out.z+'px) rotateX('+out.rx+'deg) rotateY('+out.ry+'deg) rotateZ('+out.rz+'deg) scale('+out.scale+')';
   }
   if(renderer&&cue&&now-last.ms>=32){last.ms=now;cue.update(reduced?.60:t);renderer.render(scene,cam);}
   if(t<1)raf=requestAnimationFrame(frame);
  };raf=requestAnimationFrame(frame);
  return()=>{stop=true;cancelAnimationFrame(raf);cue?.dispose();renderer?.dispose();renderer?.forceContextLoss();};
 },[plan,geom,nonce]);
 if(!plan)return null;
 return <div ref={root} className="strategy3d-effect" data-strategy-effect={event.cardId} data-strategy-actor={plan.who}
  data-strategy-family={plan.profile.family} data-strategy-motion={plan.profile.motion}
  data-strategy-return={plan.returning||undefined} style={{'--s3-accent':colorHex(plan.profile.color)}}>
  <canvas className="s3-volumetric" ref={canvas} aria-hidden="true"/>
  <div className="s3-card-stage">
   {plan.discardSpread?.map((id,i)=><div key={'discard-'+i} className="s3-discard-relic" style={{left:(plan.p.discard[0]+(i-1.5)*15)/4.5+'%',top:(plan.p.discard[1]-i%2*9)/8+'%'}}><CardSurface id={id}/></div>)}
   {plan.opponentHand?.places?.map(([x,y],i)=><div key={'hand-'+i} className="s3-covered-static" style={{left:x/4.5+'%',top:y/8+'%'}}><CardSurface hidden/></div>)}
   {routes.map((route,i)=><Traveling key={route.key+':'+i} route={route} refNode={el=>routeNodes.current[i]=el}/>)}
   {!plan.profile.suppressCardReveal&&<div className="s3-active" ref={activeRef} data-strategy-active-card={event.cardId}><CardSurface id={event.cardId}/></div>}
  </div>
 </div>;
}
export default function Strategy3DEffects({fx,viewerWho='A'}){
 const events=useMemo(()=>strategyPresentationEvents(fx?.events||[]),[fx?.events]);
 const [index,setIndex]=useState(0),nonce=fx?.nonce;
 useLayoutEffect(()=>{setIndex(0);},[nonce]);
 useEffect(()=>{if(index>=events.length-1)return;const timer=window.setTimeout(()=>setIndex(i=>i+1),strategyEventDuration(events[index]));return()=>clearTimeout(timer);},[index,nonce,events]);
 if(!events[index])return null;
 return <StrategyActiveScene key={nonce+':'+index} event={events[index]} viewer={viewerWho} nonce={nonce}/>;
}
export {primeStrategyAudio};
