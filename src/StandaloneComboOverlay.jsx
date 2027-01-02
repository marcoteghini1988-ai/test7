import React,{useEffect,useLayoutEffect,useMemo,useRef} from 'react';
import {STANDALONE_COMBO_BY_ID} from './fleetNext/standaloneComboData.js';
import {standaloneComboPose,standaloneComboOrigin,standaloneFigureUrl,standaloneRasterUrl,standaloneImage,standaloneGlow,preloadStandaloneCombo} from './standaloneComboMedia.js';
import {presentationAge,schedulePresentation} from './fleetNext/robotPresentationClock.js';
import {combatTargetElement,boardHullPoint} from './chainWeaponCanvas.js';
import {playStandaloneCue,preloadStandaloneAudio,cancelStandaloneAudio,playSound} from './audio.js';
import {isNewMixedCombo,mixedDirectedRoute,mixedFlightTransform} from './mixedComboDirection.js';
import {requestWeaponHaptic,cancelWeaponHaptics} from './weaponHaptics.js';
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);};
const stamp=(ctx,url,x,y,w,a,rot=0)=>{const im=standaloneImage(url);if(!im||a<=0)return;const h=w*im.naturalHeight/im.naturalWidth;ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.globalAlpha=clamp(a);ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore();};
// Most directional rasters have their own distinct native heading and leading point.
const stampMixedFlight=(ctx,url,x,y,maxSize,a,transform)=>{
 const im=standaloneImage(url);if(!im||a<=0||!transform)return;
 const scale=maxSize/Math.max(im.naturalWidth,im.naturalHeight),w=im.naturalWidth*scale,h=im.naturalHeight*scale;
 ctx.save();ctx.translate(x,y);ctx.rotate(transform.rotation);ctx.globalAlpha=clamp(a);
 ctx.drawImage(im,-w*transform.headX,-h*transform.headY,w,h);ctx.restore();
};
const nativeAngle={'fuoco-02':0,'fuoco-07':-.75,'fuoco-08':Math.PI,'fuoco-09':Math.PI,'fuoco-10':Math.PI,'fuoco-11':Math.PI};
// Actual robot bodies are two distinct authored WebPs. Never mirror a pose.
export default function StandaloneComboOverlay({events,shots,shotStart,startedAt,clock,pace}){
 const host=useRef(null),canvas=useRef(null);
 const activations=useMemo(()=>events.filter(e=>e.standaloneCombo&&e.kind==='weapon-designed-shot'&&e.contributions?.length).map(e=>({event:e,row:STANDALONE_COMBO_BY_ID[e.cardId],offset:shots.find(s=>s.activationId===e.activationId)?.activationStartMs||0})).filter(x=>x.row),[events,shots]);
 useEffect(()=>{
  const timers=[];const schedule=(t,fn)=>timers.push(schedulePresentation(clock,t,()=>{if(!document.hidden)fn();},startedAt,pace));
  for(const a of activations){const {event,row,offset}=a;preloadStandaloneAudio(row.id);const at=shotStart+offset;
   for(const c of event.contributions){const pos=standaloneComboPose(row,c.contributor,event.who),pan=(pos.x-225)/225;
    schedule(at+c.start,()=>playStandaloneCue(row.id,c.contributor,'launch',pan));
    if(c.role==='attack'){for(const [i,p] of c.contacts.entries())schedule(at+p.contactMs,()=>{if(!p.defenseBlocked&&p.actualDamage>0){playStandaloneCue(row.id,c.contributor,'contact',pan);requestWeaponHaptic('robot-expansion-v1','impact',2);}else if(p.defenseBlocked){playSound('shield',0,pan,.3);requestWeaponHaptic('robot-expansion-v1','block',1);}});}
    else if(c.role==='heal'||c.role==='shield'||c.role==='prepare')schedule(at+c.hit,()=>playStandaloneCue(row.id,c.contributor,'contact',pan));
   }
  }
  const onHide=()=>{if(document.hidden){cancelStandaloneAudio();cancelWeaponHaptics();}};document.addEventListener('visibilitychange',onHide);
  return ()=>{timers.forEach(f=>f());document.removeEventListener('visibilitychange',onHide);cancelStandaloneAudio();cancelWeaponHaptics();};
 },[activations,shotStart,startedAt,clock,pace]);
 useLayoutEffect(()=>{
  const el=host.current,root=el?.closest('.f3d-approved-layout');if(!el||!root||!canvas.current||!activations.length)return;
  const c=canvas.current,x=c.getContext('2d');c.width=675;c.height=1200;x.setTransform(1.5,0,0,1.5,0,0);
  const nodes=[...el.querySelectorAll('img[data-combo-contributor]')],reduce=window.matchMedia('(prefers-reduced-motion: reduce)');let raf=0,board=root.getBoundingClientRect();const locations=new Map();const ro=new ResizeObserver(()=>{board=root.getBoundingClientRect();locations.clear();});ro.observe(root);
  for(const a of activations)preloadStandaloneCombo(a.row.id,a.event.who).then(ok=>{if(el.isConnected)el.dataset.assetsReady=String(ok);});
  const destination=(who,t,own=false)=>{const key=[who,t.targetKind,t.targetId,own].join('|');if(locations.has(key))return locations.get(key);const target=combatTargetElement(root,{...t,who:own?(who==='A'?'B':'A'):who});const point=target?boardHullPoint(target,board):null;if(point)locations.set(key,point);return point;};
  const nodeFor=(activation,c)=>nodes.find(n=>n.dataset.activation===activation&&Number(n.dataset.comboContributor)===c);
  function frame(now){
   const age=presentationAge(clock,now,startedAt,pace);x.clearRect(0,0,450,800);let pending=false,fieldAlpha=0,fieldColor='#fff';
   for(const a of activations){const {row,event,offset}=a,who=event.who,t=age-shotStart-offset,dir=who==='A'?-1:1,mixed=isNewMixedCombo(row);pending||=t<row.durationMs;
    for(const c of event.contributions){const p=standaloneComboPose(row,c.contributor,who),node=nodeFor(event.activationId,c.contributor),color=standaloneGlow[c.elementId]||'#a4d5ff',begin=c.start-230,end=Math.max(c.hit,...(c.contacts||[]).map(q=>q.contactMs))+240;
     const alpha=ease((t-begin)/130)*(1-ease((t-end)/150)),enter=ease((t-begin)/165),pulse=reduce.matches?.5:.48+.52*Math.exp(-(((t-c.start)/100)**2));
     if(node){node.style.opacity=String(alpha);node.style.transform=`translateY(${reduce.matches?0:(1-enter)*100*-dir}px) scale(${reduce.matches?1:.78+.22*enter+.05*pulse})`;node.style.filter=`drop-shadow(0 0 ${7+8*pulse}px ${color}) drop-shadow(0 0 3px ${color})`;node.dataset.figureActive=alpha>.05?'true':'false';}
     if(!mixed&&alpha>.005)stamp(x,standaloneRasterUrl(c.visual,'flight'),p.x,p.y,p.width*1.35,alpha*(.22+.24*pulse));
     const oldFrom=standaloneComboOrigin({...c,cardId:row.id,who}),next=standaloneComboPose(row,Math.min(c.contributor+1,row.beats.length),who);
     const contacts=c.role==='attack'?c.contacts:[{launchMs:c.start,contactMs:c.hit,targetKind:c.targetKind,targetId:c.targetId,actualDamage:0,role:c.role}];
     for(const hit of contacts){const to=c.role==='prepare'?(mixed?{x:next.x,y:next.y}:{x:next.x,y:next.y+dir*25}):destination(who,hit,c.role!=='attack');if(!to)continue;
      const route=mixed?mixedDirectedRoute(p,to):null,from=route?route.from:oldFrom;
      const dt=t-hit.launchMs,flight=Math.max(100,hit.contactMs-hit.launchMs),u=ease(dt/flight),a2=hit.actualDamage>95?175:126;
      if(dt>=0&&dt<flight&&!reduce.matches){
       const px=from.x+(to.x-from.x)*u,py=from.y+(to.y-from.y)*u;
       if(mixed){
        const transform=mixedFlightTransform(c.visual,route.heading);
        stampMixedFlight(x,standaloneRasterUrl(c.visual,'flight'),px,py,a2*(.68+.32*ease(dt/100)),Math.min(1,dt/50),transform);

       }else{
        const rotation=Math.atan2(to.y-from.y,to.x-from.x)+(nativeAngle[c.visual]??Math.PI/2);stamp(x,standaloneRasterUrl(c.visual,'flight'),px,py,a2,Math.min(1,dt/50),rotation);
       }
      }
      const ct=t-hit.contactMs,validContact=hit.actualDamage>0&&!hit.defenseBlocked,protect=c.role==='shield'||c.role==='heal';
      if(ct>=0&&ct<380&&(validContact||hit.defenseBlocked||protect||c.role==='prepare')){
       const q=ease(ct/380),w=(validContact?(hit.actualDamage>95?220:158):protect?110:75)*(1+.40*q),opacity=(1-q)*(validContact?1:.65);stamp(x,standaloneRasterUrl(mixed&&protect&&c.elementId==='metallic'?'metallo-guard':c.visual,'contact'),to.x,to.y,mixed&&protect?Math.max(w,(to.radius||32)*2.5):w,opacity);
       if(validContact&&!reduce.matches&&ct<140){fieldAlpha=Math.max(fieldAlpha,(hit.actualDamage>90?.12:.07)*(1-ct/140));fieldColor=color;}
       if(validContact||protect){x.save();x.globalAlpha=opacity;x.fillStyle=protect?'#dcffe9':'#fff4db';x.font='bold 17px sans-serif';x.textAlign='center';x.strokeStyle='#07101c';x.lineWidth=3;const text=validContact?`−${hit.actualDamage} HP`:protect?(c.resultingShield!==undefined?`SCUDO ${c.resultingShield} HP`:`+${c.actualHealing??c.actualShield} ${c.role==='heal'?'HP':'◈'}`):'';x.strokeText(text,to.x,to.y-34-q*18);x.fillText(text,to.x,to.y-34-q*18);x.restore();}
      }
     }
    }
   }
   if(fieldAlpha>0){x.save();x.globalAlpha=fieldAlpha;x.fillStyle=fieldColor;x.fillRect(0,45,450,590);x.restore();}
   if(pending)raf=requestAnimationFrame(frame);
  }
  raf=requestAnimationFrame(frame);return ()=>{cancelAnimationFrame(raf);ro.disconnect();x.clearRect(0,0,450,800);};
 },[activations,shotStart,startedAt,clock,pace]);
 if(!activations.length)return null;
 return <div ref={host} className="standalone-combo-overlay" aria-hidden="true" style={{position:'absolute',inset:0,pointerEvents:'none',zIndex:3}} data-combo-cards={activations.map(a=>a.row.id).join(',')}>
  {activations.flatMap(({row,event})=>event.contributions.map(c=>{const p=standaloneComboPose(row,c.contributor,event.who);return <img key={event.activationId+'|'+c.contributor} alt="" draggable={false} src={standaloneFigureUrl(row,c.contributor,event.who)} data-activation={event.activationId} data-combo-contributor={c.contributor} data-figure-side={event.who} data-figure-view={p.view} style={{position:'absolute',left:p.x-p.width/2,top:p.y-p.width/2,width:p.width,height:p.width,objectFit:'contain',opacity:0,pointerEvents:'none',zIndex:3}}/>;}))}
  <canvas ref={canvas} style={{position:'absolute',inset:0,width:450,height:800,pointerEvents:'none',zIndex:4}}/>
 </div>;
}
