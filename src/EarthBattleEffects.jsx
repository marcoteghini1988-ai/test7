import {presentationAge} from './fleetNext/robotPresentationClock.js';
import {namedElementalEffect as namedElemental,preloadElement,drawNamedElementalShot,drawNamedActivation,createNamedHullReactions} from './namedElementalVfx.js';
import {combatTargetElement} from './chainWeaponCanvas.js';
import React,{useEffect,useLayoutEffect,useRef} from 'react';
import {boardHullPoint} from './chainWeaponCanvas.js';
import {earthEffectProfile} from './earthBattleSpec.js';
import {clip,mineralAtlas,mineralAtlasUrl} from './earthMinerals.js';
import {fieldPainters} from './earthFields.js';
import {projectilePainters} from './earthProjectiles.js';
import {playEarthAction,preloadElementalAudio,playElementalCue,cancelElementalAudio} from './audio.js';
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
      const returns=[],returnHits=[],caught=Number.isInteger(shot.collectorSlot);
      if(caught){const port=slotCenter(root,board,shot.who,shot.collectorSlot);if(port)returns.push(port);}
      else for(const loss of shot.recoil||[]){
        if(loss.damage<=0)continue;
        const fleet=root.querySelector('[data-fleet-side="'+shot.who+'"]');
        const ship=loss.id===originalSides?.[shot.who]?.ships?.[0]?.id?fleet?.querySelector('.official-mother'):
          [...(fleet?.querySelectorAll('[data-combat-kind="escort"]')||[])].find(el=>el.dataset.combatId===loss.id);
        if(ship){const pos=boardHullPoint(ship,board);returns.push(pos);returnHits.push({ship,pos,damage:loss.damage});}
      }
      groups.set(key,{profile,from,to,start,targets:[],tier:profile.tier,stage:shot.paidStage||shot.stage||1,
        captured:caught,caught:shot.caught,returns,returnHits,lock:slotCenter(root,board,other(shot.who),shot.frozenSlot),
        hub:profile.kind==='fragment-collector'?slotCenter(root,board,shot.who,shot.machineSlot):null});
    }
    groups.get(key).targets.push(path);
  }
  return [...groups.values()];
}
export default function EarthBattleEffects({paths,startedAt,originalSides,pace=1,clock=null}){
  const host=useRef(null),heard=useRef(new Set()),audioStops=useRef([]),hasEarth=paths.some(p=>earthEffectProfile(p.shot.cardId));
  useEffect(()=>{
    const stop=()=>{audioStops.current.splice(0).forEach(f=>f());cancelElementalAudio();};
    const visibility=()=>{if(document.hidden)stop();};
    document.addEventListener('visibilitychange',visibility);
    return ()=>{stop();heard.current.clear();document.removeEventListener('visibilitychange',visibility);};
  },[startedAt]);
  useEffect(()=>{if(hasEarth){mineralAtlas();for(const p of paths.filter(p=>earthEffectProfile(p.shot.cardId))){preloadElement(p.shot.cardId);preloadElementalAudio(p.shot.cardId);}}},[hasEarth]);
  useLayoutEffect(()=>{
    if(!hasEarth)return;
    const element=host.current,canvas=element.querySelector('canvas'),context=canvas.getContext('2d');if(!context)return;
    const root=element.closest('.f3d-approved-layout'),groups=groupsFor(paths,root,originalSides);
    const dpr=Math.min(2,window.devicePixelRatio||1);canvas.width=450*dpr;canvas.height=800*dpr;context.scale(dpr,dpr);
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches,reactions=createNamedHullReactions();
    let frame;
    function draw(time){
      context.clearRect(0,0,450,800);reactions.begin();let active=null,more=false;
      for(const group of groups){
        const {start,profile}=group,age=presentationAge(clock,time,startedAt,pace)-start,settle=age-profile.flightMs;
        if(settle<profile.impactMs)more=true;
        if(age<0||settle>=profile.impactMs)continue;
        active=group;
        const key=startedAt+':'+start+':'+profile.cardId;
        const first=group.targets[0]?.shot,authored=first&&namedElemental(first);
        if(!heard.current.has(key)){heard.current.add(key);if(authored)playElementalCue(first.cardId,'fire',(group.from.x-225)/225,pace>1?.30:undefined);else{const stop=playEarthAction(profile,group.stage,age);if(stop)audioStops.current.push(stop);}}
        const approach=clip(age/profile.flightMs),after=settle<0?-1:clip(settle/profile.impactMs);
        let drawn=false;
        if(authored){
          const retain=authored.policy?.startsWith('retain-native');if(retain&&!reduced) painters[profile.kind](context,group,approach,after);
          for(const [i,p]of group.targets.entries()){
            // Area advances once toward actual targets, then individual contacts.
            const groupArea=group.targets.length>1&&['seismic-fault','silica-storm','fragment-collector'].includes(profile.kind);
            drawn=drawNamedElementalShot(context,p,presentationAge(clock,time,startedAt,pace),{reduced,groupTargets:groupArea?group.targets.map(v=>v.to):null,primary:!retain&&(!groupArea||i===0)})||drawn;
            if(settle>=0){const tag=key+':contact:'+i;if(!heard.current.has(tag)){heard.current.add(tag);playElementalCue(p.shot.cardId,p.shot.defenseBlocked?'block':p.shot.actualDamage>0?'impact':'contact',(p.to.x-225)/225,pace>1?.30:undefined);}reactions.hit(combatTargetElement(root,p.shot),p.shot,settle,profile.impactMs,reduced);}
          }
          // Slot crystals, fragment return/capture and gathering are real secondary
          // events. Preserve the existing mechanics rather than making a fake shot.
          if(drawn&&after>=0&&group.lock)drawNamedActivation(context,first.cardId,group.lock,settle,profile.impactMs,{reduced});
          if(drawn&&after>=0&&group.returns.length)for(const end of group.returns){const q=clip(settle/profile.impactMs);drawNamedActivation(context,first.cardId,{x:group.to.x+(end.x-group.to.x)*q,y:group.to.y+(end.y-group.to.y)*q},settle,profile.impactMs,{reduced});}
          if(drawn&&!group.captured&&settle>=profile.impactMs*.73)for(const h of group.returnHits||[])reactions.hit(h.ship,{cardId:first.cardId,who:first.who==='A'?'B':'A',actualDamage:h.damage},settle-profile.impactMs*.73,profile.impactMs*.27,reduced);
          if(drawn&&group.hub&&age<profile.flightMs*.46)drawNamedActivation(context,first.cardId,group.hub,age,profile.flightMs*.46,{reduced});
        }
        if(!drawn){if(!reduced||settle>=0)painters[profile.kind](context,group,approach,after);else if(approach>.72)painters[profile.kind](context,group,.90,-1);}
        if(after>=0&&after<.75)for(const {shot,to} of group.targets){
          if(!shot.actualDamage&&!shot.defenseBlocked)continue;
          const label=shot.actualDamage?'−'+shot.actualDamage+' HP':'PARATO';
          context.save();context.globalAlpha=clip((.75-after)*5);context.font='bold 13px Arial,sans-serif';context.textAlign='center';
          const x=clip(to.x,29,421),y=clip(to.y-(to.radius||20)-8-after*6,48,704);
          context.lineWidth=3.5;context.strokeStyle='#1f1614';context.strokeText(label,x,y);
          context.fillStyle='#ffedcd';context.fillText(label,x,y);context.restore();
        }
      }
      reactions.end();element.dataset.active=active?.profile.kind||'';element.dataset.stage=active?.stage||'';
      element.dataset.tier=active?.tier??'';element.dataset.atlasReady=String(!!mineralAtlas()?.naturalWidth);
      if(more)frame=requestAnimationFrame(draw);
    }
    frame=requestAnimationFrame(draw);return ()=>{cancelAnimationFrame(frame);reactions.clear();};
  },[paths,startedAt,originalSides,hasEarth]);
  return hasEarth?<div className="earth-battle-materials" ref={host}><canvas aria-hidden="true"/></div>:null;
}
