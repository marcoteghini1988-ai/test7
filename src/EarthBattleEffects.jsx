import React,{useEffect,useLayoutEffect,useRef} from 'react';
import {boardHullPoint} from './chainWeaponCanvas.js';
import {earthEffectProfile} from './earthBattleSpec.js';
import {clip,mineralAtlas,mineralAtlasUrl} from './earthMinerals.js';
import {fieldPainters} from './earthFields.js';
import {projectilePainters} from './earthProjectiles.js';
import {playEarthAction} from './audio.js';
import './EarthBattleEffects.css';
const painters={...projectilePainters,...fieldPainters};
const other=who=>who==='A'?'B':'A';

export function EarthSlotCrust(){
  return <span className="earth-slot-crust" role="img" aria-label="Slot Robot Attack bloccato dai cristalli di Sirio">
    {[0,1,2,3].map(i=><i key={i} style={{backgroundImage:'url('+mineralAtlasUrl+')',
      backgroundPositionX:(i+2)/7*100+'%',transform:'translateX('+((i-1.5)*7)+'px) rotate('+((i-1.5)*22)+'deg)'}}/>)}
  </span>;
}
function slotCenter(root,board,who,slot){
  if(!Number.isInteger(slot))return null;
  let node=who==='A'?root.querySelector('[data-fleet-weapon-slot="'+slot+'"]'):null;
  node??=root.querySelector('[data-weapon-actor="'+who+'"][data-weapon-slot="'+slot+'"]');
  if(node)return boardHullPoint(node,board);
  const host=root.querySelector('[data-fleet-side="'+who+'"] .f3d-machine-berths');
  if(!host)return null;
  const marker=document.createElement('span');
  marker.className='f3d-machine-berth f3d-machine-berth--'+slot;marker.style.visibility='hidden';
  host.append(marker);const pos=boardHullPoint(marker,board);marker.remove();return pos;
}
function groupsFor(paths,root,originalSides){
  const board=root.getBoundingClientRect(),groups=new Map();
  for(const path of paths){
    const {shot,profile,from,to,start}=path;if(!earthEffectProfile(shot.cardId))continue;
    const key=[shot.who,shot.machineId||shot.machineSlot,shot.cardId,start].join(':');
    if(!groups.has(key)){
      const returns=[],caught=Number.isInteger(shot.collectorSlot);
      if(caught){const port=slotCenter(root,board,shot.who,shot.collectorSlot);if(port)returns.push(port);}
      else for(const loss of shot.recoil||[]){
        if(loss.damage<=0)continue;
        const fleet=root.querySelector('[data-fleet-side="'+shot.who+'"]');
        const ship=loss.id===originalSides?.[shot.who]?.ships?.[0]?.id?fleet?.querySelector('.official-mother'):
          [...(fleet?.querySelectorAll('[data-combat-kind="escort"]')||[])].find(el=>el.dataset.combatId===loss.id);
        if(ship)returns.push(boardHullPoint(ship,board));
      }
      groups.set(key,{profile,from,to,start,targets:[],tier:profile.tier,stage:shot.paidStage||shot.stage||1,
        captured:caught,caught:shot.caught,returns,lock:slotCenter(root,board,other(shot.who),shot.frozenSlot),
        hub:profile.kind==='fragment-collector'?slotCenter(root,board,shot.who,shot.machineSlot):null});
    }
    groups.get(key).targets.push(path);
  }
  return [...groups.values()];
}
export default function EarthBattleEffects({paths,startedAt,originalSides}){
  const host=useRef(null),heard=useRef(new Set()),audioStops=useRef([]),hasEarth=paths.some(p=>earthEffectProfile(p.shot.cardId));
  useEffect(()=>{
    const stop=()=>audioStops.current.splice(0).forEach(f=>f());
    const visibility=()=>{if(document.hidden)stop();};
    document.addEventListener('visibilitychange',visibility);
    return ()=>{stop();heard.current.clear();document.removeEventListener('visibilitychange',visibility);};
  },[startedAt]);
  useEffect(()=>{if(hasEarth)mineralAtlas();},[hasEarth]);
  useLayoutEffect(()=>{
    if(!hasEarth)return;
    const element=host.current,canvas=element.querySelector('canvas'),context=canvas.getContext('2d');if(!context)return;
    const root=element.closest('.f3d-approved-layout'),groups=groupsFor(paths,root,originalSides);
    const dpr=Math.min(2,window.devicePixelRatio||1);canvas.width=450*dpr;canvas.height=800*dpr;context.scale(dpr,dpr);
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame;
    function draw(time){
      context.clearRect(0,0,450,800);let active=null,more=false;
      for(const group of groups){
        const {start,profile}=group,age=time-startedAt-start,settle=age-profile.flightMs;
        if(settle<profile.impactMs)more=true;
        if(age<0||settle>=profile.impactMs)continue;
        active=group;
        const key=startedAt+':'+start+':'+profile.cardId;
        if(!heard.current.has(key)){heard.current.add(key);const stop=playEarthAction(profile,group.stage,age);if(stop)audioStops.current.push(stop);}
        const approach=clip(age/profile.flightMs),after=settle<0?-1:clip(settle/profile.impactMs);
        if(!reduced||settle>=0)painters[profile.kind](context,group,approach,after);
        else if(approach>.72)painters[profile.kind](context,group,.90,-1);
        if(after>=0&&after<.75)for(const {shot,to} of group.targets){
          if(!shot.actualDamage&&!shot.defenseBlocked)continue;
          const label=shot.actualDamage?'−'+shot.actualDamage+' HP':'PARATO';
          context.save();context.globalAlpha=clip((.75-after)*5);context.font='bold 13px Arial,sans-serif';context.textAlign='center';
          const x=clip(to.x,29,421),y=clip(to.y-(to.radius||20)-8-after*6,48,704);
          context.lineWidth=3.5;context.strokeStyle='#1f1614';context.strokeText(label,x,y);
          context.fillStyle='#ffedcd';context.fillText(label,x,y);context.restore();
        }
      }
      element.dataset.active=active?.profile.kind||'';element.dataset.stage=active?.stage||'';
      element.dataset.tier=active?.tier??'';element.dataset.atlasReady=String(!!mineralAtlas()?.naturalWidth);
      if(more)frame=requestAnimationFrame(draw);
    }
    frame=requestAnimationFrame(draw);return ()=>cancelAnimationFrame(frame);
  },[paths,startedAt,originalSides,hasEarth]);
  return hasEarth?<div className="earth-battle-materials" ref={host}><canvas aria-hidden="true"/></div>:null;
}
