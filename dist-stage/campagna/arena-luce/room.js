(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const base=new URL('./',document.currentScript.src),app=document.querySelector('#app');
const plans=[
 {id:'boss',tier:'Boss',name:'Vamor Vemarquil',note:'Macchina Madre Eclisse Reale · Sacrificatore degli Scarti',action:'Sfida il boss'},
 {id:1,tier:'Facile',name:'Juqelvessa',note:'Ingresso occidentale · Luce',action:'Inizia la rivincita'},
 {id:5,tier:'Media',name:'Lirena Vessalun',note:'Ingresso centrale · Luce',action:'Inizia la rivincita'},
 {id:9,tier:'Difficile',name:'Ufficiale del reattore',note:'Ingresso orientale · Luce',action:'Inizia la rivincita'},

];
let dialog=null;
const create=(name,cls,value)=>{const n=document.createElement(name);n.className=cls||'';if(value)n.textContent=value;return n;};
const button=(cls,label,text)=>{const b=create('button',cls,text);b.type='button';b.setAttribute('aria-label',label);return b;};
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v)), wrap=(i,n)=>(i%n+n)%n;
const arenaReady=()=>import(new URL('./orbit-hd.js',base).href);
// R147 Luce: prime the exact approved field and authored Vamor before entering.
const r147Field=new URL('../arene-elementali/arena-art-r8/luce-field.webp',base).href;
const r147Boss=new URL('r147-vamor-standing.webp',base).href;
if(new URLSearchParams(location.search).get('c')==='luce'){for(const src of [r147Field,r147Boss]){const art=new Image();art.src=src;art.decode?.().catch(()=>{});}}
const sorenoLines=[
 'L’Eclisse Reale custodisce il riflesso della valle. Ora è nelle mie mani.',
 'Se vuoi restituirla alla Cripta, vieni a prendertela.'
];
function open({progress,challenge,trial,onClose,onSorenoDuel,phaseControl}={}){
 if(dialog?.isConnected||typeof progress!=='function'||typeof challenge!=='function')return false;
 const el=create('dialog','fa-room arena-luce-native');el.setAttribute('aria-label','Arena di Eclisse Reale');el.dataset.r147LuceBoot='loading';
 dialog=el;
 let stopHUD=()=>{};
 function arenaHUD(){
  const frames=[],observers=[];let host=null,hud=null,w=window,frame=0;
  try{while(w!==w.parent){
   const f=w.frameElement;if(!f)break;
   frames.push(f);w=w.parent;
   hud=w.document.querySelector('.pull-home-hud .helios-thread');
   if(hud){host=f;break;}
  }}catch{}
  if(!host||!hud)return ()=>{};
  const room=el.classList.contains('arena-luce-native')?'arena-luce':'arena-fulmine';
  host.dataset.internoImmersivo=room;
  const place=()=>{
   const origin=frames.reduce((n,f)=>n+f.getBoundingClientRect().top+f.clientTop,0);
   const bottom=Math.max(hud.getBoundingClientRect().bottom,...[...hud.querySelectorAll('.home-pilot-mark,.collaudo2040-zaino,.thread-repairs,.helios-settings')].map(e=>e.getBoundingClientRect().bottom));
   el.style.setProperty('--arena-hud-clear',Math.max(0,Math.ceil(bottom-origin))+'px');
  };
  const measure=()=>{place();cancelAnimationFrame(frame);frame=requestAnimationFrame(place);};
  const ob=new ResizeObserver(measure);ob.observe(hud);frames.forEach(f=>ob.observe(f));observers.push(ob);
  if(host.parentElement){
   const change=new MutationObserver(measure);change.observe(host.parentElement,{attributes:true,attributeFilter:['data-inside','style','hidden']});observers.push(change);
  }
  w.addEventListener('resize',measure,{passive:true});window.addEventListener('resize',measure,{passive:true});
  w.visualViewport?.addEventListener('resize',measure,{passive:true});
  measure();
  return ()=>{observers.forEach(o=>o.disconnect());cancelAnimationFrame(frame);w.removeEventListener('resize',measure);window.removeEventListener('resize',measure);
   w.visualViewport?.removeEventListener('resize',measure);
   if(host.dataset.internoImmersivo===room)delete host.dataset.internoImmersivo;
  };
 }
 
 const viewport=create('div','fa-panorama');
 viewport.tabIndex=0;
 viewport.setAttribute('aria-label','Interno dell’Arena di Luce');
 const sky=create('div','fa-sky');sky.setAttribute('aria-hidden','true');sky.hidden=true;
 const canvas=create('canvas','fa-orbit');canvas.setAttribute('aria-hidden','true');canvas.hidden=true;
 viewport.append(sky,canvas);el.append(viewport);
 const exit=button('fa-exit eclissi-room-return','Torna in città');
 exit.title='Torna in città';
 exit.innerHTML="<svg width=\"29\" height=\"29\" viewBox=\"0 0 32 32\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4\"/></svg>";
 const header=create('div','fa-sign');
 header.append(create('h2','','Arena di Eclisse Reale'));
 el.append(header,exit);
 // The doorway is itself the selector. No independent grid of difficulty buttons.
 const door=button('fa-door','Ingresso dell’Arena');door.hidden=true;
 const plate=create('span','fa-door-name');door.append(plate);el.append(door);
 const encounter=create('div','fa-encounter');encounter.hidden=true;
 const actors=create('canvas','fa-actor-canvas');actors.setAttribute('role','img');
 actors.setAttribute('aria-label','Vamor Vemarquil in piedi accanto a Eclisse Reale leggendaria.');
 const rest=create('img','fa-actor-preview');
 rest.alt='';rest.hidden=true;rest.setAttribute('aria-hidden','true');
 // Legacy flat preview deliberately never loaded: the real machine and new boss share one scene.
 encounter.append(rest,actors);
 viewport.append(encounter);
 const modelStatus=create('p','fa-model-state');modelStatus.hidden=true;modelStatus.setAttribute('role','status');el.append(modelStatus);
 const bossTap=button('fa-boss-hit','Parla con Vamor Vemarquil');bossTap.hidden=true;el.append(bossTap);
 const speech=create('section','fa-speech');speech.hidden=true;speech.setAttribute('aria-label','Dialogo con Vamor Vemarquil');
 const portrait=create('img','fa-speech-portrait');portrait.alt='';portrait.src=new URL('r147-vamor-portrait.webp',base).href;
 const textBox=create('div','fa-speech-copy');
 const quote=create('p','fa-quote');quote.setAttribute('aria-live','polite');
 const next=button('fa-speech-next jade-key','Continua','Continua');
 textBox.append(create('h3','','Vamor Vemarquil'),quote,next);
 speech.append(portrait,textBox);el.append(speech);
 let line=-1,duelSent=false;
 function advance(){
  if(duelSent||ended||phase()!=='prima'||(!mock&&!eligible(plans[0],current())))return;
  line++;
  if(line<sorenoLines.length){
   quote.textContent=sorenoLines[line];refresh();next.focus({preventScroll:true});return;
  }
  if(mock){line=-1;notice='Dialogo completato · nessun duello nella prova.';refresh();return;}
  duelSent=true;line=-1;refresh();const launch=()=>{if(ended)return;close();if(typeof onSorenoDuel==='function')onSorenoDuel();else challenge('boss');};if(paint?.approach)paint.approach(launch,resize);else launch();
 }
 bossTap.onclick=()=>{if(line===-1){if(mock==='prima'||eligible(plans[0],current()))advance();else block();}};
 next.onclick=advance;
 const roster=create('div','fa-rostrum');
 const opponent=create('h3','fa-name');
 const detail=create('p','fa-detail');
 const status=create('p','fa-status');status.setAttribute('role','status');
 const infoBtn=button('fa-info jade-key','Regole dell’Arena','Info');
 const action=button('fa-action jade-key','Sfida il boss','Sfida il boss');
 const steps=create('div','fa-luce-steps');steps.setAttribute('aria-hidden','true');
 const jewels=plans.slice(1).map(()=>{const mark=create('i','','◇');steps.append(mark);return mark;});
 const commands=create('div','fa-commands');commands.append(infoBtn,action);
 roster.append(steps,opponent,detail,status,commands);el.append(roster);
 const swipeHint=create('span','fa-luce-swipe','Scorri a sinistra o a destra');swipeHint.setAttribute('aria-hidden','true');swipeHint.hidden=true;el.append(swipeHint);
 const info=create('section','fa-rules');info.hidden=true;info.setAttribute('aria-label','Regole dell’Arena di Luce');
 const rulesClose=button('fa-rules-close jade-key','Chiudi le regole','Chiudi');
 const phases=create('div','fa-phase-demo');phases.hidden=true;
 const phaseLabel=create('p','','Solo collaudo: simula le fasi senza modificare il salvataggio.');
 const phaseButtons=[
  ['prima','Prima del boss'],['rovina','Dopo il boss, da ricostruire'],['aperta','Arena ricostruita'],['reale','Torna allo stato reale'],
 ].map(([key,title])=>{const btn=button('jade-key',title,title);btn.onclick=()=>{mock=key==='reale'?null:key;notice='';showInfo(false);};return btn;});
 phases.append(phaseLabel,...phaseButtons);
 info.append(create('h3','','Sfide di Luce'),
  create('p','','Puoi sfidare Vamor dopo gli incontri richiesti. Non c’è un ordine obbligatorio.'),
  create('p','','Dopo la vittoria, esci e ricostruisci l’Arena in città. Solo allora puoi percorrere la galleria sotto gli spalti e scegliere uno dei tre ingressi.'),
  create('p','','Facile: valori standard, 15 Crediti Luce. Media: +5% danni e HP di Madre e Supporti avversari, 30 Crediti Luce. Difficile: +10%, 45 Crediti Luce. Le simulazioni non assegnano premi.'),
  phases,rulesClose);
 el.append(info);
 let ended=false,drag=null,selected=0,mock=null,notice='',fired=0,paint=null,load=null,point=0,goal=0,raf=0,dragRAF=0,lastPhase=null,lastSwipe=-1000;
 const encounterAbort=new AbortController();
 let figures=null,figuresLoading=null,figuresError=false;
 async function tryEncounter(){
  if(figuresLoading||figuresError||ended)return;
  figuresLoading=import(new URL('./encounter3d.js',base).href)
   .then(({makeEncounter})=>makeEncounter(actors,base,encounterAbort.signal,{models:['https://raw.githubusercontent.com/marcoteghini1988-ai/test7/834c1bb60e4cf7021c1141795c2d004a572ae709/public/world2475/assets/character-art-compact/boss-character-17.glb',new URL('../../world2475/assets/mother-art-compact/L01-Leggendaria.glb',base).href],airborne:false,bossArt:r147Boss,motherVisual:"L01-official-v1"}))
   .then(model=>{if(ended){model.dispose();return;}figures=model;refresh();resize();})
   .catch(err=>{
    if(ended||err.name==='AbortError')return;
    figuresError=true;encounter.dataset.error='true';notice='Non riesco a caricare i modelli. Riapri l’Arena per riprovare.';refresh();
   });
 }
 function visibilityChanged(){figures?.visible(!encounter.hidden&&!document.hidden);}
 document.addEventListener('visibilitychange',visibilityChanged);
 const observer=new ResizeObserver(resize);observer.observe(viewport);
 function current(){return progress()||{};}
 function phase(s=current()){
  return mock||(s.bossDefeated===true?(s.restored===true?'aperta':'rovina'):'prima');
 }
 function resize(){
  if(ended)return;
  const w=Math.max(1,viewport.clientWidth),h=Math.max(1,viewport.clientHeight);
  const ratio=Math.min(2,Math.max(1.25,devicePixelRatio),1350/Math.max(w,h));
  const cw=Math.max(1,Math.round(w*ratio)),ch=Math.max(1,Math.round(h*ratio));
  if(canvas.width!==cw)canvas.width=cw;
  if(canvas.height!==ch)canvas.height=ch;
  paint?.(point,phase(),Math.abs(point-goal)<.002&&!drag?.horizontal);
  const layout=paint?.placement?.()??{x:w*.5,y:h*.64,height:Math.min(w*.30,h*.17,165)};
  rest.style.left=layout.x-layout.height*.40+'px';
  rest.style.top=layout.y-layout.height*1.04+'px';
  rest.style.width=layout.height*2.35+'px';
  figures?.resize(w,h,ratio,layout);
  rest.hidden=true; // Never show legacy flattened boss/machine artwork.
  const target=figures?.bossTarget(w,h)||{x:layout.x,y:layout.y-layout.height*.50,width:44,height:Math.max(44,layout.height+12)};
  if(target){
   bossTap.style.left=target.x+'px';bossTap.style.top=target.y+'px';
   bossTap.style.width=target.width+'px';bossTap.style.height=target.height+'px';
  }
  bossTap.hidden=phase()!=='prima'||!paint||!figures||!speech.hidden||!info.hidden;
 }
 async function startOrbit(){
  if(load)return load;
  load=arenaReady().then(({nativeOrbit})=>nativeOrbit(canvas,base)).then(draw=>{
   if(ended){draw.dispose?.();return;}
   paint=draw;refresh();resize();el.dataset.r147LuceBoot='ready';
  }).catch(()=>{if(!ended){notice='La visuale a rotazione non si è caricata. Riapri l’Arena per riprovare.';refresh();}});
  return load;
 }
 function eligible(p,s){
  if(mock)return false;
  if(mock||s.crossCity!==true)return false;
  if(p.id==='boss')return s.bossDefeated!==true&&s.bossAvailable===true&&s.won===9;
  return s.bossDefeated===true&&s.restored===true&&s.available?.includes(p.id);
 }
 function trialEligible(p,s){
  if(mock)return false;
  if(s.tryout!==true||s.crossCity!==true||typeof trial!=='function')return false;
  return p.id==='boss'?phase(s)==='prima'&&s.bossDefeated!==true&&s.tryBoss===true:s.available?.includes(p.id)&&mock==='aperta';
 }
 function refresh(){
  if(ended)return;
  const s=current(),f=phase(s),rotating=f==='aperta';
  if(lastPhase!==f){
   cancelAnimationFrame(raf);cancelAnimationFrame(dragRAF);dragRAF=0;
   selected=rotating?1:0;goal=selected;if(point!==goal)move(goal);
  }
  if(lastPhase!==null&&lastPhase!==f)notice='';
  lastPhase=f;
  const p=plans[rotating?selected:0];
  const can=!s.dialogueTour&&f!=='rovina'&&eligible(p,s),canTry=!s.dialogueTour&&f!=='rovina'&&!can&&trialEligible(p,s);
  const won=clamp(Number(s.won)||0,0,9);
  el.dataset.fase=f;el.dataset.sandbox=String(!!mock);el.dataset.opponent=String(p.id);
  if(!load)void startOrbit();else if(paint)paint(point,f,Math.abs(point-goal)<.002&&!drag?.horizontal);
  canvas.hidden=!paint;
  viewport.setAttribute('aria-label',rotating?'Galleria dell’Arena di Luce. Scorri a destra o sinistra.':'Interno dell’Arena di Luce.');
  if(rotating){
   viewport.setAttribute('role','slider');viewport.setAttribute('aria-valuemin','1');
   viewport.setAttribute('aria-valuemax','3');viewport.setAttribute('aria-valuenow',String(selected));viewport.setAttribute('aria-valuetext',p.tier);
  }else{
   for(const name of ['role','aria-valuemin','aria-valuemax','aria-valuenow','aria-valuetext'])viewport.removeAttribute(name);
  }
  const intro=f==='prima',talking=intro&&line>=0;
  if(!intro)line=-1;
  speech.hidden=!talking;exit.hidden=talking;
  viewport.inert=talking||!info.hidden;
  roster.hidden=intro;swipeHint.hidden=!rotating;steps.hidden=!rotating;
  jewels.forEach((j,i)=>{j.textContent=i===selected-1?'◆':'◇';j.dataset.lit=String(i===selected-1);});
  bossTap.hidden=!intro||!paint||!figures||talking||!info.hidden;
  // The scene and encounter become visible only after the actual field and figures are ready.
  encounter.hidden=!intro||!paint||!figures||!info.hidden;
  if(intro)void tryEncounter();
  visibilityChanged();
  door.hidden=!rotating||!paint||!info.hidden;
  door.disabled=!can&&!canTry;
  plate.textContent=rotating?p.tier:'';
  door.setAttribute('aria-label',rotating?'Ingresso '+p.tier.toLowerCase()+' · '+p.name:'Ingresso dell’Arena');
  opponent.textContent=f==='rovina'?'Arena da ricostruire':rotating?'Sfida '+p.tier.toLowerCase():p.name;
  detail.textContent=f==='rovina'?'Torna in città per usare il comando di restauro.':p.note;
  if(rotating)detail.textContent=p.note+' · Vittoria: +'+({1:15,5:30,9:45}[p.id])+' Crediti Luce';
  action.hidden=s.dialogueTour||f==='rovina'||(f==='aperta'&&p.id==='boss');
  const actionLabel=rotating?'Gioca':p.action;
  action.textContent=actionLabel;action.setAttribute('aria-label',actionLabel);action.disabled=!can&&!canTry;
  phases.hidden=true;
  status.textContent=notice||(paint&&s.dialogueTour&&f!=='rovina'?'Collaudo dei dialoghi · Nessun duello.':!paint?'Caricamento dell’Arena…':f==='rovina'?'Il boss è stato sconfitto. Gli ingressi non sono ancora agibili.':mock?'Prova delle fasi · Nessun premio o progresso.':rotating?'Scorri nella galleria per cambiare ingresso.':can?'9/9 vittorie · Sfida del boss disponibile.':canTry?won+'/9 vittorie · Prova senza premi né progressi.':won+'/9 vittorie · Sconfiggi gli sfidanti di Luce.');
  if(rotating)status.textContent=notice||s.arenaNotice||'';
  status.hidden=rotating&&!status.textContent;
  if(intro){
   modelStatus.hidden=talking||!notice||!info.hidden;modelStatus.textContent=notice;
  }else modelStatus.hidden=true;
 }
 function move(next,settled=true){point=next;paint?.(point,phase(),settled&&Math.abs(point-goal)<.002&&!drag?.horizontal);}
 function settle(next){
  window.__eclissiR85Actions?.travel(canvas,'luce',goal,next);el.dataset.arenaPortalReady='false';cancelAnimationFrame(raf);goal=next;selected=1+wrap(next-1,plans.length-1);notice='';refresh();
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){move(next);return;}
  const start=performance.now(),from=point;
  function animate(now){
   const f=Math.min(1,Math.max(0,(now-start)/440));
   move(next+(from-next)*(1-f)**3,f===1);
   if(f<1&&!ended)raf=requestAnimationFrame(animate);
  }
  raf=requestAnimationFrame(animate);
 }
 function block(){notice=phase()==='rovina'?'Ricostruisci l’Arena in città per scorrere e visitare gli ingressi.':'Prima sconfiggi il boss. Gli altri ingressi non sono accessibili.';refresh();}
 function showInfo(on){if(on&&(phase()!=='aperta'||el.dataset.arenaPortalReady!=='true'))return;
  info.hidden=!on;viewport.inert=on;roster.inert=on;refresh();
  (on?rulesClose:infoBtn).focus({preventScroll:true});
 }
 function close(){
  if(ended)return;ended=true;cancelAnimationFrame(raf);cancelAnimationFrame(dragRAF);observer.disconnect();
  document.removeEventListener('visibilitychange',visibilityChanged);
  encounterAbort.abort();figures?.dispose();paint?.dispose?.();
  stopHUD();el.close();el.remove();dialog=null;app.removeEventListener('fulmine:arena-progress',refresh);
  delete app.dataset.arenaInterno;app.dispatchEvent(new Event('fulmine:presenza'));onClose?.();
 }
 function fire(){
  const s=current(),f=phase(s),p=plans[f==='aperta'?selected:0],now=Date.now();
  if(f==='rovina'||(f==='aperta'&&el.dataset.arenaPortalReady!=='true')||(f==='aperta'&&p.id==='boss')||(!eligible(p,s)&&!trialEligible(p,s))||now-fired<750)return;
  fired=now;if(p.id==='boss'&&eligible(p,s)){advance();return;}const launch=()=>{if(ended)return;if(eligible(p,current()))challenge(p.id);else if(trialEligible(p,current()))trial(p.id);};if(paint?.approach)paint.approach(launch);else launch();
 }
 action.onclick=fire;
 door.onclick=()=>{if(performance.now()-lastSwipe>300)fire();};
 infoBtn.onclick=()=>showInfo(true);rulesClose.onclick=()=>showInfo(false);exit.onclick=close;
 el.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(line<0)(info.hidden?close():showInfo(false));}});
 el.addEventListener('cancel',e=>{e.preventDefault();if(line<0)(info.hidden?close():showInfo(false));});
 el.addEventListener('pointerdown',e=>{
  if(phase()!=='aperta'||!e.isPrimary||e.button!==0||!(viewport.contains(e.target)||door.contains(e.target))||!info.hidden)return;
  (door.contains(e.target)?door:viewport).setPointerCapture?.(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,span:Math.min(viewport.clientWidth*.79,viewport.clientHeight*.53),start:point};
 });
 el.addEventListener('pointermove',e=>{
  if(e.pointerId!==drag?.id)return;
  const d=drag,dx=e.clientX-d.x,dy=d.y-e.clientY;
  if(!d.horizontal){
   if(Math.hypot(dx,dy)<8)return;
   if(Math.abs(dx)<Math.abs(dy)*1.2){drag=null;return;}
   d.horizontal=true;el.dataset.arenaPortalReady='false';cancelAnimationFrame(raf);d.start=point;
  }
  if(phase()!=='aperta'){if(!notice)block();return;}
  point=d.start+clamp(dx/d.span,-1,1);
  if(!dragRAF)dragRAF=requestAnimationFrame(()=>{dragRAF=0;paint?.(point,phase(),false);});
 });
 const finish=e=>{
  const d=drag;if(e.pointerId!==d?.id)return;drag=null;
  if(d.horizontal)lastSwipe=performance.now();
  if(!d.horizontal||phase()!=='aperta')return;
  cancelAnimationFrame(dragRAF);dragRAF=0;const dx=e.clientX-d.x;
  settle(e.type==='pointerup'&&Math.abs(dx)>Math.min(d.span*.21,64)?(dx>0?Math.floor(d.start+.08)+1:Math.ceil(d.start-.08)-1):goal);
 };
 el.addEventListener('pointerup',finish);el.addEventListener('pointercancel',finish);el.addEventListener('lostpointercapture',finish);
 viewport.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();
  if(phase()!=='aperta'){block();return;}
  settle(e.key==='Home'?goal-selected+1:e.key==='End'?goal+plans.length-1-selected:goal+(e.key==='ArrowRight'?1:-1));
 });
 document.body.append(el);el.showModal();stopHUD=arenaHUD();app.dataset.arenaInterno='aperto';
 app.dispatchEvent(new Event('fulmine:presenza'));app.addEventListener('fulmine:arena-progress',refresh);
 refresh();resize();viewport.focus({preventScroll:true});
 window.ArenaCollaudo?.mount(el,{get:()=>phaseControl?.get()??mock,set:value=>{if(phaseControl){phaseControl.set(value);mock=null;}else mock=value;line=-1;notice='';drag=null;showInfo(false);resize();}});
 return true;
}

window.LuceArena=Object.freeze({open(o){
 const go=id=>o.challenge(id);
 return open({phaseControl:o.phaseControl,progress:()=>{
    const r=o.state();
    return {won:r.wonCount,bossDefeated:r.won,bossAvailable:r.boss,restored:r.restored,
      crossCity:r.crossCity,available:[1,5,9].filter(o.available),elementArena:true,arenaNotice:r.arenaNotice};
  },challenge:go, onSorenoDuel:()=>go('boss'),onClose:o.close});
 },refresh:()=>app.dispatchEvent(new Event('fulmine:arena-progress')),get opened(){return !!dialog?.isConnected;}});

})();
