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
function openArenaWager(slug){
 let w=window;
 try{while(w!==w.parent){const f=w.frameElement;if(typeof f?.openEclissiWager==='function'){f.openEclissiWager(slug);return;}w=w.parent;}
  if(typeof w.openEclissiWager==='function'){w.openEclissiWager(slug);return;}
  w.dispatchEvent(new w.CustomEvent('eclissi-wager-open',{detail:{element:slug}}));
 }catch{window.dispatchEvent(new CustomEvent('eclissi-wager-open',{detail:{element:slug}}));}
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
 const infoBtn=btn('fa-info jade-key','Regole dell’Arena','Info'),commands=node('div','fa-commands');commands.append(infoBtn,enter);status.setAttribute('role','status');footer.append(tier,prize,status,commands);el.append(footer);
 const rules=node('section','fa-rules'),rulesClose=btn('fa-rules-close jade-key','Chiudi','Chiudi');rules.hidden=true;rules.append(node('h3','','Regole dell’Arena'),node('p','',o.slug==='gravita'?'Event Horizon è ancora in preparazione. Nessuna sfida o premio è simulato.':'Le sfide Facile, Media e Difficile assegnano rispettivamente 15, 30 e 45 Crediti '+o.element+' per ogni vittoria, entro la capienza del deposito. Sfida puntata apre il banco delle puntate.'),rulesClose);el.append(rules);
 function showRules(on){if(on&&(phase()!=='aperta'||el.dataset.arenaPortalReady!=='true'))return;rules.hidden=!on;refresh();(on?rulesClose:infoBtn).focus({preventScroll:true});}
 const swipe=node('p','aea-swipe','Scorri a destra o a sinistra');el.append(swipe);
 const entries=[...Object.entries(o.tiers).map(([id,t])=>({id:Number(id),...t})),{id:'wager',name:'Sfida puntata',amount:0}];
 let dragRAF=0,lastSwipe=-1000;
 let sentAt=-Infinity,profile=null,orbit=null,orbitLoading=false,model=null,selected=0,position=0,direction=0,animation=0,drag=null,dispatched=false,line=-1,notice='',actorError=false,oldPhase='';
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const phase=(s=o.state())=>s.won?(s.restored?'aperta':'rovina'):'prima';
 const close=()=>{if(signal.aborted)return;work.abort();cancelAnimationFrame(animation);cancelAnimationFrame(dragRAF);orbit?.dispose?.();model?.dispose();el.close();el.remove();dialog=null;render=null;delete app.dataset.arenaInterno;if(app.dataset.interno==='arena')o.close();};
 const hitbox=(b,pct)=>{
  if(!pct){b.hidden=true;return;}const [l,t,w,h]=pct;
  b.style.cssText='left:'+l*100+'%;top:'+t*100+'%;width:'+w*100+'%;height:'+h*100+'%';b.hidden=false;
 };
 const draw=(settled=true)=>orbit?.(position,settled&&Math.abs(position-direction)<.002&&!drag?.horizontal,phase());
 function resize(){
  const w=viewport.clientWidth,h=viewport.clientHeight;if(!w||!h)return;
  const ratio=Math.min(1.3,1000/Math.max(w,h),Math.max(1,devicePixelRatio));
  const orbitRatio=Math.min(2,1350/Math.max(w,h),Math.max(1,devicePixelRatio));
  if(canvas.width!==Math.round(w*orbitRatio)||canvas.height!==Math.round(h*orbitRatio)){canvas.width=Math.round(w*orbitRatio);canvas.height=Math.round(h*orbitRatio);}
  draw();
  if(!profile||!orbit&&!staticView.naturalWidth)return;
  const scale=orbit?1:Math.max(w/staticView.naturalWidth,h/staticView.naturalHeight);
  const sw=staticView.naturalWidth*scale,sh=staticView.naturalHeight*scale;
  const [xp,yp]=profile.feet;
  const point=orbit?.placement?.(), x=point?.x??clamp((w-sw)*.5+xp*sw,w*.20,w*.63), y=point?.y??((h-sh)*.5+yp*sh);
  const figHeight=point?.height??clamp(profile.height*sh,48,Math.min(w*.22,h*.11,108));
  model?.resize(w,h,ratio,{x,y,height:figHeight});
  const target=model?.bossTarget(w,h)??{x,y:y-figHeight*.46,width:50,height:figHeight+11};
  boss.style.left=target.x+'px';boss.style.top=target.y+'px';boss.style.width=target.width+'px';boss.style.height=target.height+'px';
 }

 function loadOrbit(){
  if(orbitLoading||signal.aborted)return;orbitLoading=true;
  import(new URL('inside-field-r3.mjs',base).href).then(m=>m.regionOrbit(canvas,sky,base,o.slug,pct=>{if(phase()==='aperta')hitbox(door,pct);})).then(paint=>{if(signal.aborted){paint.dispose?.();return;}orbit=paint;el.dataset.arenaInside='true';refresh();resize();}).catch(()=>{if(!signal.aborted){notice='La visuale a rotazione non si è caricata. Riapri l’Arena per riprovare.';refresh();}});
 }

 function refresh(){
  if(signal.aborted)return;
  const s=o.state(),state=phase(s),duels=state==='aperta';
  if(oldPhase!==state){oldPhase=state;selected=0;direction=0;position=0;notice='';drag=null;cancelAnimationFrame(animation);cancelAnimationFrame(dragRAF);dragRAF=0;}
  el.dataset.fase=state;el.dataset.difficolta=duels?entries[selected].name:'';
  const speaking=state==='prima'&&line>=0;
  if(state!=='prima')line=-1;
  const ready=!!orbit;
  staticView.hidden=!!orbit;
  canvas.hidden=!orbit;sky.hidden=true;
  figures.hidden=state!=='prima'||!model;
  boss.hidden=state!=='prima'||speaking||!profile;
  boss.disabled=speaking;model?.visible(!figures.hidden&&!document.hidden);
  speech.hidden=!speaking;exit.hidden=speaking;
  swipe.hidden=!duels||!ready;door.hidden=!duels||!ready||speaking;firedLabel();
  footer.hidden=speaking||state==='prima'&&!notice;
  tier.hidden=!duels;prize.hidden=!duels;enter.hidden=!duels;infoBtn.hidden=!duels;if(!duels)rules.hidden=true;footer.inert=!rules.hidden;
  const entry=entries[selected];
  tier.textContent=entry.name;
  prize.textContent=entry.id==='wager'?'Puntate in Crediti '+o.element:'Vittoria: +'+entry.amount+' Crediti '+o.element+', entro la capienza del deposito.';
  enter.textContent=entry.id==='wager'?'Sfida puntata':'Gioca';enter.setAttribute('aria-label',enter.textContent);
  for(const [key,value] of [['role','slider'],['aria-valuemin','1'],['aria-valuemax','4'],['aria-valuenow',String(selected+1)],['aria-valuetext',entry.name]]){if(duels)viewport.setAttribute(key,value);else viewport.removeAttribute(key);}
  enter.disabled=entry.id!=='wager'&&!o.available(entry.id);door.disabled=enter.disabled;
  status.textContent=notice||(duels?s.arenaNotice||(!ready?'Caricamento…':''):state==='rovina'?'Ricostruisci l’Arena in città per visitare gli ingressi.':actorError?'Modelli non caricati. Il dialogo è comunque disponibile.':'');
  if(state==='prima'&&actorError&&!speaking)footer.hidden=false;
  status.hidden=!status.textContent;
  viewport.inert=speaking||!rules.hidden;
  viewport.setAttribute('aria-label',duels?'Galleria circolare sotto le gradinate. Scorri a destra o a sinistra.':o.title);
  loadOrbit();
  if(orbit&&!drag)draw();
 }
 function firedLabel(){const name=entries[selected].name;door.setAttribute('aria-label','Ingresso '+name.toLowerCase());plate.textContent=name;}
 function block(){notice=phase()==='rovina'?'Ricostruisci l’Arena in città per visitare gli ingressi.':'Prima sconfiggi il boss. Gli altri ingressi non sono ancora accessibili.';refresh();}
 function advance(){
  if(dispatched||!profile||phase()!=='prima')return;
  if(!o.available('boss')){notice='Sconfiggi i nove sfidanti per affrontare '+o.boss.name+'.';refresh();return;}
  if(++line<profile.lines.length){quote.textContent=profile.lines[line];refresh();next.focus({preventScroll:true});return;}
  if(mock){line=-1;notice='Dialogo completato · nessun duello nella prova.';refresh();return;}
  dispatched=true;line=-1;refresh();const launch=()=>{if(signal.aborted)return;close();o.challenge('boss');};if(orbit?.approach)orbit.approach(launch,resize);else launch();
 }
 function go(){
  if(dispatched||!rules.hidden||drag?.horizontal||el.dataset.arenaPortalReady!=='true'||phase()!=='aperta'||(entries[selected].id!=='wager'&&!o.available(entries[selected].id))||performance.now()-lastSwipe<300||performance.now()-sentAt<750)return;
  sentAt=performance.now();
  // Do not close the room: the authoritative reward bridge binds the ticket
  // to the current room and settles only after a genuine victory.
  const id=entries[selected].id,launch=()=>{if(signal.aborted||phase()!=='aperta')return;if(id==='wager')openArenaWager(o.slug);else if(o.available(id))o.challenge(id);};if(id==='wager')launch();else if(orbit?.approach)orbit.approach(launch);else launch();
 }
 function slide(target){
  if(phase()!=='aperta'||!orbit){block();return;}
  window.__eclissiR85Actions?.travel(canvas,o.slug,direction,target);el.dataset.arenaPortalReady='false';selected=wrap(target,entries.length);notice='';direction=target;cancelAnimationFrame(animation);refresh();
  const start=performance.now(),from=position;
  function paint(now){const f=reduced()?1:Math.min((now-start)/440,1);position=target+(from-target)*(1-f)**3;draw(f===1);if(f!==1&&!signal.aborted)animation=requestAnimationFrame(paint);}
  animation=requestAnimationFrame(paint);
 }
 exit.onclick=close;boss.onclick=advance;next.onclick=advance;enter.onclick=go;door.onclick=go;infoBtn.onclick=()=>showRules(true);rulesClose.onclick=()=>showRules(false);
 const escape=e=>{e.preventDefault();e.stopPropagation();if(line<0)(rules.hidden?close():showRules(false));};
 el.addEventListener('cancel',escape,{signal});
 el.addEventListener('keydown',e=>{if(e.key==='Escape')escape(e);},{signal});
 el.addEventListener('keydown',e=>{if(!rules.hidden||line>=0||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();if(phase()!=='aperta')block();else slide(e.key==='Home'?direction-selected:e.key==='End'?direction-selected+entries.length-1:direction+(e.key==='ArrowRight'?1:-1));},{signal});

 el.addEventListener('pointerdown',e=>{if(!rules.hidden||e.button!==0||!e.isPrimary||!(viewport.contains(e.target)||door.contains(e.target)))return;const capture=door.contains(e.target)?door:viewport;drag={id:e.pointerId,x:e.clientX,y:e.clientY,span:Math.min(viewport.clientWidth*.79,viewport.clientHeight*.53),start:position,capture};capture.setPointerCapture?.(e.pointerId);},{signal});
 el.addEventListener('pointermove',e=>{const d=drag;if(d?.id!==e.pointerId)return;const dx=e.clientX-d.x,dy=d.y-e.clientY;if(!d.horizontal){if(Math.hypot(dx,dy)<8)return;if(Math.abs(dx)<Math.abs(dy)*1.2){drag=null;return;}cancelAnimationFrame(animation);d.start=position;d.horizontal=true;el.dataset.arenaPortalReady='false';if(d.capture!==viewport){d.capture=viewport;viewport.setPointerCapture?.(e.pointerId);}}if(phase()!=='aperta'||!orbit){if(!notice)block();return;}position=d.start+clamp(dx/d.span,-1,1);if(!dragRAF)dragRAF=requestAnimationFrame(()=>{dragRAF=0;draw(false)});},{signal});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,e=>{const d=drag;if(d?.id!==e.pointerId||type==='lostpointercapture'&&e.target!==d.capture)return;drag=null;if(!d.horizontal)return;lastSwipe=performance.now();if(phase()!=='aperta'||!orbit)return;cancelAnimationFrame(dragRAF);dragRAF=0;const dx=e.clientX-d.x;slide(type==='pointerup'&&Math.abs(dx)>Math.min(d.span*.21,64)?(dx>0?Math.floor(d.start+.08)+1:Math.ceil(d.start-.08)-1):direction);},{signal});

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
