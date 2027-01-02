import React,{useEffect,useLayoutEffect,useRef} from 'react';
import {presentationAge,schedulePresentation} from './fleetNext/robotPresentationClock.js';
import {standaloneImage,standaloneRasterUrl,standaloneGlow} from './standaloneComboMedia.js';
import {mixedFlightTransform} from './mixedComboDirection.js';
import {playPairedComboCue,preloadPairedComboAudio,playSound,cancelPairedComboAudio} from './audio.js';
import {requestWeaponHaptic,cancelWeaponHaptics} from './weaponHaptics.js';
import {boardHullPoint,combatTargetElement} from './chainWeaponCanvas.js';
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);};
function stamp(ctx,url,x,y,size,opacity,transform=null){const im=standaloneImage(url);if(!im||opacity<=0)return;const s=size/Math.max(im.naturalWidth,im.naturalHeight),w=im.naturalWidth*s,h=im.naturalHeight*s;
 ctx.save();ctx.translate(x,y);ctx.rotate(transform?.rotation||0);ctx.globalAlpha=clamp(opacity);ctx.drawImage(im,-w*(transform?.headX??.5),-h*(transform?.headY??.5),w,h);ctx.restore();}
export default function PairedComboOverlay({events,paths,startedAt,pace,clock}){
 const ref=useRef(null);const pairs=paths.filter(p=>p.shot.pairedCombo);
 useEffect(()=>{
  if(!pairs.length)return;
  const timers=[];const schedule=(t,fn)=>timers.push(schedulePresentation(clock,t,()=>{if(!document.hidden)fn();},startedAt,pace));
  for(const p of pairs){const {shot,profile,start,to}=p,role=shot.phase==='solo'?'solo':'combo',pan=(to.x-225)/225;
   preloadPairedComboAudio(shot.cardId,role);
   if(!shot.burnTick)schedule(start,()=>playPairedComboCue(shot.cardId,role,'launch',pan));
   schedule(start+profile.flightMs,()=>{if(shot.defenseBlocked){playSound('shield',0,pan,.3);requestWeaponHaptic('robot-expansion-v1','block',1);}else if(shot.actualDamage>0){playPairedComboCue(shot.cardId,role,'contact',pan);requestWeaponHaptic('robot-expansion-v1','impact',2);}});
  }
  const onHide=()=>{if(document.hidden){cancelPairedComboAudio();cancelWeaponHaptics();}};document.addEventListener('visibilitychange',onHide);return ()=>{timers.forEach(f=>f());document.removeEventListener('visibilitychange',onHide);cancelPairedComboAudio();cancelWeaponHaptics();};
 },[paths,startedAt,pace,clock]);
 useLayoutEffect(()=>{
  const cv=ref.current,root=cv?.closest('.f3d-approved-layout');if(!cv||!root||!pairs.length)return;
  const ctx=cv.getContext('2d');cv.width=675;cv.height=1200;ctx.setTransform(1.5,0,0,1.5,0,0);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)'),shieldEvents=events.filter(e=>e.kind==='robot-combo-shield');
  let raf=0;
  const hullFor=(who,ev,own)=>{const unit=combatTargetElement(root,{...ev,who:own?(who==='A'?'B':'A'):who});return unit?boardHullPoint(unit,root.getBoundingClientRect()):null;};
  function frame(now){
   const age=presentationAge(clock,now,startedAt,pace);ctx.clearRect(0,0,450,800);let pending=false,fieldAlpha=0,fieldColor='#fff';
   for(const p of pairs){const {shot,from,to,profile,start}=p,t=age-start,hit=t-profile.flightMs;
    pending||=t<profile.flightMs+profile.impactMs;
    if(t<0||hit>=profile.impactMs)continue;
    const c=standaloneGlow[shot.elementId]||'#fff';
    if(t<profile.flightMs&&!shot.burnTick&&!reduce.matches){const u=ease(t/profile.flightMs),dx=to.x-from.x,dy=to.y-from.y;
     stamp(ctx,standaloneRasterUrl(shot.visual,'flight'),from.x+dx*u,from.y+dy*u,126,Math.min(1,t/45),mixedFlightTransform(shot.visual,Math.atan2(dy,dx)));
    }else if(hit>=0&&(shot.actualDamage>0||shot.defenseBlocked)){
     const q=ease(hit/profile.impactMs),a=1-q;stamp(ctx,standaloneRasterUrl(shot.visual,'contact'),to.x,to.y,(shot.actualDamage>95?200:150)*(1+.35*q),a);
     if(!reduce.matches&&hit<130){fieldAlpha=Math.max(fieldAlpha,.08*(1-hit/130));fieldColor=c;}
     if(shot.actualDamage>0){ctx.save();ctx.globalAlpha=a;ctx.fillStyle='#fff4db';ctx.strokeStyle='#07101c';ctx.lineWidth=3;ctx.textAlign='center';ctx.font='bold 17px sans-serif';const label='−'+shot.actualDamage+' HP';ctx.strokeText(label,to.x,to.y-34-18*q);ctx.fillText(label,to.x,to.y-34-18*q);ctx.restore();}
    }
   }
   for(const ev of shieldEvents){
    const hits=pairs.filter(p=>p.shot.cardId===ev.cardId&&p.shot.who===ev.who&&p.shot.phase==='combo');
    if(!hits.length)continue;
    const when=Math.max(...hits.map(p=>p.start+p.profile.flightMs)),t=age-when;
    pending||=t<520;
    if(t<0||t>=520)continue;
    const to=hullFor(ev.who,ev,true);if(!to)continue;
    const q=ease(t/520);stamp(ctx,standaloneRasterUrl('metallo-guard','contact'),to.x,to.y,Math.max(110,to.radius*2.7),1-q);
    ctx.save();ctx.globalAlpha=1-q;ctx.font='bold 17px sans-serif';ctx.textAlign='center';ctx.fillStyle='#dcffe9';ctx.strokeStyle='#07101c';ctx.lineWidth=3;const l='SCUDO '+ev.amount+' HP';ctx.strokeText(l,to.x,to.y-35);ctx.fillText(l,to.x,to.y-35);ctx.restore();
   }
   if(fieldAlpha>0){ctx.save();ctx.globalAlpha=fieldAlpha;ctx.fillStyle=fieldColor;ctx.fillRect(0,45,450,590);ctx.restore();}
   if(pending)raf=requestAnimationFrame(frame);
  }
  raf=requestAnimationFrame(frame);return ()=>{cancelAnimationFrame(raf);ctx.clearRect(0,0,450,800);};
 },[paths,events,startedAt,pace,clock]);
 if(!pairs.length)return null;
 return <canvas ref={ref} aria-hidden="true" className="paired-combo-overlay" data-paired-contacts={pairs.length} style={{position:'absolute',inset:0,width:450,height:800,pointerEvents:'none',zIndex:4}}/>;
}
