(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const base=new URL('./',document.currentScript.src),app=document.querySelector('#app');
const wrap=(n,len)=>((n%len)+len)%len,clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
// Registered screens have reviewed artwork and a hitbox for each physical gate.
const panorami={
 acqua:{image:'acqua-hd/rovina.webp'}
};
const supported=new Set(Object.keys(panorami));
const node=(tag,cls,txt)=>{const a=document.createElement(tag);a.className=cls||'';if(txt)a.textContent=txt;return a;};
const btn=(cls,label,txt)=>{const b=node('button',cls,txt);b.type='button';b.setAttribute('aria-label',label);return b;};
const art=(img,path)=>{img.crossOrigin='anonymous';img.src=path;return img.decode();};
let dialog,render;
function hud(el,signal){
 let w=window,top=null,frame=null,host=null;const frames=[];
 try{while(w!==w.parent){
   frame=w.frameElement;frames.push(frame);w=w.parent;top=w.document.querySelector('.pull-home-hud .helios-thread');
   if(top){host=frame;break;}
 }}catch{}
 if(!top||!host)return;
 host.dataset.internoImmersivo='arena-luce';
 const place=()=>{
  const origin=frames.reduce((n,f)=>n+f.getBoundingClientRect().top+f.clientTop,0);
  const bottom=Math.max(top.getBoundingClientRect().bottom,...Array.from(top.querySelectorAll('.home-pilot-mark,.collaudo2040-zaino,.thread-repairs,.helios-settings'),x=>x.getBoundingClientRect().bottom));
  el.style.setProperty('--arena-hud-clear',Math.max(0,Math.ceil(bottom-origin))+'px');
 };
 const obs=new ResizeObserver(place);obs.observe(top);frames.forEach(x=>obs.observe(x));
 w.addEventListener('resize',place,{passive:true,signal});w.visualViewport?.addEventListener('resize',place,{passive:true,signal}); place();
 signal.addEventListener('abort',()=>{obs.disconnect();if(host.dataset.internoImmersivo==='arena-luce')delete host.dataset.internoImmersivo;},{once:true});
}
function open(o){
 if(!supported.has(o.slug)||dialog?.isConnected||!o.interior)return false;
 let mock=null;
 const actual=o;
 o={...actual,state:()=>mock?{...actual.state(),won:mock!=='prima',restored:mock==='aperta',wonCount:9,arenaNotice:''}:actual.state(),
  available:id=>mock?id==='boss'&&mock==='prima':actual.available(id),challenge:id=>{if(!mock)actual.challenge(id);}};
 const el=node('dialog','fa-room arena-elementare-native arena-acqua-nativa');el.setAttribute('aria-label',o.title);
 const work=new AbortController(),{signal}=work;
 dialog=el;
 const viewport=node('div','fa-panorama'),sky=node('div','fa-sky'),staticView=node('img','aea-art'),canvas=node('canvas','fa-orbit'),figures=node('canvas','aea-models');
 const authored=panorami[o.slug];
 staticView.alt='';staticView.draggable=false;staticView.src=authored?new URL(authored.image,base).href:o.interior;figures.hidden=true;
 canvas.hidden=true;sky.hidden=true;viewport.tabIndex=0;
 viewport.append(sky,staticView,canvas,figures);el.append(viewport);
 const header=node('header','fa-sign');header.append(node('h2','',o.title));el.append(header);
 const exit=btn('fa-exit eclissi-room-return','Torna in città');
 exit.innerHTML='<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';el.append(exit);
 const boss=btn('fa-boss-hit','Parla con '+o.boss.name),door=btn('fa-door','Ingresso'),plate=node('span','fa-door-name');door.append(plate);el.append(boss,door);
 const speech=node('section','fa-speech'),portrait=node('img','fa-speech-portrait'),info=node('div','fa-speech-copy'),quote=node('p','fa-quote');
 portrait.alt=''; quote.setAttribute('aria-live','polite');
 const next=btn('fa-speech-next jade-key','Continua','Continua');
 info.append(node('h3','',o.boss.name),quote,next);speech.append(portrait,info);el.append(speech);
 const footer=node('div','fa-rostrum'),tier=node('h3','fa-name'),prize=node('p','fa-detail'),status=node('p','fa-status'),enter=btn('fa-action jade-key','Entra','Entra');
 status.setAttribute('role','status');footer.append(tier,prize,status,enter);el.append(footer);
 const swipe=node('p','aea-swipe','Scorri a destra o a sinistra');el.append(swipe);
 const entries=Object.entries(o.tiers).map(([id,t])=>({id:Number(id),...t}));
 let sentAt=-Infinity,profile=null,orbit=null,orbitLoading=false,model=null,selected=0,position=0,direction=0,animation=0,drag=null,dispatched=false,line=-1,notice='',actorError=false,oldPhase='';
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const phase=(s=o.state())=>s.won?(s.restored?'aperta':'rovina'):'prima';
 const close=()=>{if(signal.aborted)return;work.abort();cancelAnimationFrame(animation);orbit?.dispose?.();model?.dispose();el.close();el.remove();dialog=null;render=null;delete app.dataset.arenaInterno;if(app.dataset.interno==='arena')o.close();};
 const hitbox=(b,pct)=>{
  if(!pct){b.hidden=true;return;}const [l,t,w,h]=pct;
  b.style.cssText='left:'+l*100+'%;top:'+t*100+'%;width:'+w*100+'%;height:'+h*100+'%';b.hidden=false;
 };
 const draw=(settled=true)=>{orbit?.(position,settled);};
 function resize(){
  const w=viewport.clientWidth,h=viewport.clientHeight;if(!w||!h)return;
  const ratio=Math.min(1.3,1000/Math.max(w,h),Math.max(1,devicePixelRatio));
  const orbitRatio=Math.min(2,1800/Math.max(w,h),Math.max(1,devicePixelRatio));
  if(canvas.width!==Math.round(w*orbitRatio)||canvas.height!==Math.round(h*orbitRatio)){canvas.width=Math.round(w*orbitRatio);canvas.height=Math.round(h*orbitRatio);}
  draw();
  if(!profile||!staticView.naturalWidth)return;
  const scale=Math.max(w/staticView.naturalWidth,h/staticView.naturalHeight);
  const sw=staticView.naturalWidth*scale,sh=staticView.naturalHeight*scale;
  const [xp,yp]=profile.feet;
  const x=clamp((w-sw)*.5+xp*sw,w*.20,w*.63), y=(h-sh)*.5+yp*sh;
  const figHeight=clamp(profile.height*sh,48,Math.min(w*.22,h*.11,108));
  model?.resize(w,h,ratio,{x,y,height:figHeight});
  const target=model?.bossTarget(w,h)??{x,y:y-figHeight*.46,width:50,height:figHeight+11};
  boss.style.left=target.x+'px';boss.style.top=target.y+'px';boss.style.width=target.width+'px';boss.style.height=target.height+'px';
 }
 function loadOrbit(){
  if(orbitLoading||signal.aborted)return;
  orbitLoading=true;
  import(new URL('orbit-acqua.mjs',base).href).then(m=>m.acquaOrbit(canvas,sky,base,pct=>{
   if(phase()==='aperta')hitbox(door,pct);
  })).then(paint=>{
   if(signal.aborted){paint.dispose?.();return;}
   orbit=paint;refresh();resize();
  }).catch(()=>{if(!signal.aborted){notice='La visuale a rotazione non si è caricata. Riapri l’Arena per riprovare.';refresh();}});
 }
 function refresh(){
  if(signal.aborted)return;
  const s=o.state(),state=phase(s),duels=state==='aperta';
  if(oldPhase!==state){oldPhase=state;selected=0;direction=0;position=0;notice='';drag=null;cancelAnimationFrame(animation);}
  el.dataset.fase=state;el.dataset.difficolta=duels?entries[selected].name:'';
  const speaking=state==='prima'&&line>=0;
  if(state!=='prima')line=-1;
  const ready=!!orbit;
  staticView.hidden=duels&&!!orbit;
  canvas.hidden=!duels||!orbit;sky.hidden=canvas.hidden;
  figures.hidden=state!=='prima'||!model;
  boss.hidden=state!=='prima'||speaking||!profile;
  boss.disabled=speaking;model?.visible(!figures.hidden&&!document.hidden);
  speech.hidden=!speaking;exit.hidden=speaking;
  swipe.hidden=!duels||!ready;door.hidden=!duels||!ready||speaking;firedLabel();
  footer.hidden=speaking||state==='prima'&&!notice;
  tier.hidden=!duels;prize.hidden=!duels;enter.hidden=!duels;
  const entry=entries[selected];
  tier.textContent=entry.name;
  prize.textContent='Vittoria: +'+entry.amount+' Crediti '+o.element+', entro la capienza del deposito.';
  enter.textContent='Sfida '+entry.name.toLowerCase();enter.setAttribute('aria-label',enter.textContent);
  for(const [key,value] of [['role','slider'],['aria-valuemin','1'],['aria-valuemax','3'],['aria-valuenow',String(selected+1)],['aria-valuetext',entry.name]]){if(duels)viewport.setAttribute(key,value);else viewport.removeAttribute(key);}
  enter.disabled=!o.available(entry.id);door.disabled=enter.disabled;
  status.textContent=notice||(duels?s.arenaNotice||(!ready?'Caricamento…':''):state==='rovina'?'Ricostruisci l’Arena in città per visitare gli ingressi.':actorError?'Modelli non caricati. Il dialogo è comunque disponibile.':'');
  if(state==='prima'&&actorError&&!speaking)footer.hidden=false;
  status.hidden=!status.textContent;
  viewport.inert=speaking;
  viewport.setAttribute('aria-label',duels?'Anello dell’Arena. Scorri a destra o a sinistra.':o.title);
  if(duels)loadOrbit();
  if(duels&&orbit&&!drag)draw();
 }
 function firedLabel(){const name=entries[selected].name;door.setAttribute('aria-label','Ingresso '+name.toLowerCase());plate.textContent=name;}
 function block(){notice=phase()==='rovina'?'Ricostruisci l’Arena in città per visitare gli ingressi.':'Prima sconfiggi il boss. Gli altri ingressi non sono ancora accessibili.';refresh();}
 function advance(){
  if(dispatched||!profile||phase()!=='prima')return;
  if(!o.available('boss')){notice='Sconfiggi i nove sfidanti per affrontare '+o.boss.name+'.';refresh();return;}
  if(++line<profile.lines.length){quote.textContent=profile.lines[line];refresh();next.focus({preventScroll:true});return;}
  if(mock){line=-1;notice='Dialogo completato · nessun duello nella prova.';refresh();return;}
  dispatched=true;close();o.challenge('boss');
 }
 function go(){
  if(dispatched||drag||phase()!=='aperta'||!o.available(entries[selected].id)||performance.now()-sentAt<750)return;
  sentAt=performance.now();
  // Do not close the room: the authoritative reward bridge binds the ticket
  // to the current room and settles only after a genuine victory.
  o.challenge(entries[selected].id);
 }
 function slide(target){
  if(phase()!=='aperta'||!orbit){block();return;}
  selected=wrap(target,entries.length);notice='';direction=target;cancelAnimationFrame(animation);refresh();
  const start=performance.now(),from=position;
  function paint(now){const f=reduced()?1:Math.min((now-start)/330,1);position=target+(from-target)*(1-f)**3;draw(f===1);if(f!==1&&!signal.aborted)animation=requestAnimationFrame(paint);}
  paint(start);
 }
 exit.onclick=close;boss.onclick=advance;next.onclick=advance;enter.onclick=go;door.onclick=go;
 const escape=e=>{e.preventDefault();e.stopPropagation();if(line<0)close();};
 el.addEventListener('cancel',escape,{signal});
 el.addEventListener('keydown',e=>{if(e.key==='Escape')escape(e);},{signal});
 el.addEventListener('keydown',e=>{if(line>=0||!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();if(phase()!=='aperta')block();else slide(direction+(e.key==='ArrowRight'?1:-1));},{signal});
 viewport.addEventListener('pointerdown',e=>{if(e.button!==0||!e.isPrimary)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,from:position};viewport.setPointerCapture?.(e.pointerId);},{signal});
 viewport.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.horizontal){if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(dy)*1.15)return;drag.horizontal=true;cancelAnimationFrame(animation);}
  if(phase()!=='aperta'||!orbit){if(!notice)block();return;}
  position=drag.from-clamp(dx/Math.min(460,el.clientWidth*.8),-1,1);draw(false);
 },{signal});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])viewport.addEventListener(type,e=>{
  if(drag?.id!==e.pointerId)return;const d=drag;drag=null;if(!d.horizontal||phase()!=='aperta'||!orbit)return;
  const dx=e.clientX-d.x;slide(direction+(type==='pointerup'&&Math.abs(dx)>Math.min(60,el.clientWidth*.16)?(dx>0?-1:1):0));
 },{signal});
 const ro=new ResizeObserver(resize);ro.observe(viewport);signal.addEventListener('abort',()=>ro.disconnect(),{once:true});
 document.addEventListener('visibilitychange',refresh,{signal}); staticView.addEventListener('load',resize,{signal});
 document.body.append(el);el.showModal();hud(el,signal);app.dataset.arenaInterno='aperto';
 render=refresh;refresh(); viewport.focus({preventScroll:true});
 window.ArenaCollaudo?.mount(el,{get:()=>o.phaseControl?.get()??mock,set:value=>{if(o.phaseControl){o.phaseControl.set(value);mock=null;}else mock=value;line=-1;notice='';drag=null;refresh();resize();}});
 import(new URL('acqua-profili.js',base).href).then(m=>{
  if(signal.aborted)return;
  profile=m.profilo(o.slug);if(!profile)return;
  portrait.src=profile.portrait;refresh();resize();
  return import(new URL('../arena-luce/encounter3d.js',base).href)
   .then(m=>m.makeEncounter(figures,base,signal,{models:profile.models,trim:profile.trim,ink:profile.ink}))
   .then(m=>{if(signal.aborted){m.dispose();return;}model=m;refresh();resize();});
 }).catch(()=>{if(!signal.aborted){actorError=true;refresh();}});
 return true;
}
const prior=window.CampagnaArena;
window.CampagnaArena=Object.freeze({
 open:o=>o?.slug==='acqua'?open(o):prior?.open(o),
 refresh:()=>{if(dialog?.isConnected)render?.();else prior?.refresh();},
 get opened(){return !!dialog?.isConnected||!!prior?.opened;}
});
})();
