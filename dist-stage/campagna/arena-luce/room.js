(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const folder=new URL('./',document.currentScript.src);
const art=new URL('ambulacro.webp',folder).href;
const srcRuin=new URL('ambulacro-spento.webp',folder).href;
const centers=[.10,.50,.898], tiers=[1,5,9];
let live=null;
const el=(tag,cls,label)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(label)a.textContent=label;return a;};
const btn=(cls,label)=>{const a=el('button',cls);a.type='button';a.setAttribute('aria-label',label);return a;};
const svg='<svg width="29" height="29" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';
function open(o){
 if(live)return false;
 const d=el('dialog','arena-luce-immersione');d.setAttribute('aria-label',o.title);
 const image=el('img','arena-luce-muratura');image.alt='';image.draggable=false;image.src=art;
 const veil=el('div','arena-luce-velo');veil.setAttribute('aria-hidden','true');
 const floor=el('div','arena-luce-pan');floor.tabIndex=0;
 const door=btn('arena-luce-porta','Ingresso dell’Arena');
 const exit=btn('arena-luce-uscita','Torna a Città Luce');exit.innerHTML=svg;
 const top=el('h2','arena-luce-nome',o.title);
 const caption=el('div','arena-luce-caption');
 const tierLabel=el('h3','arena-luce-tier');
 const detail=el('p','arena-luce-dettaglio');detail.setAttribute('aria-live','polite');
 const prev=btn('arena-luce-sinistra','Ingresso precedente'),next=btn('arena-luce-destra','Ingresso successivo');
 prev.textContent='‹';next.textContent='›';
 const fire=btn('arena-luce-combate','Sfida il boss');
 caption.append(prev,tierLabel,next,detail,fire);floor.append(image,veil,door);d.append(floor,exit,top,caption);
 let selected=1, phase='', board=null, watcher=null, drag=null, ignore=0, notice='';
 const bounded=(n,a,b)=>Math.max(a,Math.min(b,n));
 function place(){
  const w=d.clientWidth,h=d.clientHeight,span=Math.max(w,h*1.5),hh=span/1.5;
  const target=centers[selected]*span,dest=bounded(w*.5-target,w-span,0);
  d.style.setProperty('--imm-pano-w',span+'px');
  d.style.setProperty('--imm-pano-h',hh+'px');
  d.style.setProperty('--imm-pano-shift',dest+'px');
  d.style.setProperty('--imm-door-x',(target+dest)+'px');
  d.style.setProperty('--imm-door-y',(Math.min((h-hh)*.12,0)+hh*.565)+'px');
 }
 function refresh(){
  const state=o.state();
  const nextPhase=state.restored?'restaurata':state.won?'chiusa':'boss';
  if(nextPhase!==phase){phase=nextPhase;selected=1;notice='';}
  d.dataset.fase=phase;
  const restored=phase==='restaurata', boss=phase==='boss';
  const id=tiers[selected], tier=o.tiers[id], label=restored?'Sfida '+tier.name.toLowerCase():'Sfida il boss';
  const target=restored?id:'boss';
  const newArt=boss||phase==='chiusa'?srcRuin:art;
  if(image.getAttribute('src')!==newArt)image.src=newArt;
  image.onerror=()=>{image.onerror=null;image.src=art;};
  tierLabel.textContent=restored?tier.name:boss?o.boss.name:'Arena da ricostruire';
  detail.textContent=notice||(restored?'Vittoria: +'+tier.amount+' Crediti Luce, entro la capienza del deposito.':boss?o.boss.machine+(state.boss?'':' · Sconfiggi gli sfidanti di Luce.'):'Torna in città e ricostruisci l’Arena per visitare gli ingressi.');
  fire.hidden=door.hidden=phase==='chiusa';fire.disabled=door.disabled=!o.available(target);
  fire.textContent=label;fire.setAttribute('aria-label',label);door.setAttribute('aria-label',restored?'Porta '+tier.name.toLowerCase():label+' dall’ingresso');
  prev.hidden=next.hidden=!restored;
  floor.setAttribute('aria-label',restored?'Panorama dell’Arena: '+tier.name:'Interno dell’Arena di Luce');
  place();
 }
 function move(step){if(phase!=='restaurata'){notice=phase==='boss'?'Prima sconfiggi il boss. Le altre porte sono chiuse.':'Ricostruisci l’Arena per visitare gli ingressi.';refresh();return;}
  selected=(selected+step+3)%3;notice='';refresh();
 }
 function send(){if(performance.now()<ignore)return;let id=phase==='restaurata'?tiers[selected]:phase==='boss'?'boss':null;if(id!==null&&o.available(id))o.challenge(id);}
 function close(){
  watcher?.disconnect();if(board?.dataset.internoImmersivo==='arena-luce')delete board.dataset.internoImmersivo;
  d.close();d.remove();live=null;o.close();
 }
 d.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1);}});
 d.addEventListener('cancel',e=>{e.preventDefault();close();});
 floor.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;drag=[e.pointerId,e.clientX,e.clientY];});
 floor.addEventListener('pointerup',e=>{if(!drag||drag[0]!==e.pointerId)return;const x=e.clientX-drag[1],y=e.clientY-drag[2];drag=null;
   if(Math.abs(x)>35&&Math.abs(x)>Math.abs(y)*1.25){ignore=performance.now()+350;move(x<0?1:-1);}
 });
 floor.addEventListener('pointercancel',()=>{drag=null;});
 exit.onclick=close;prev.onclick=()=>move(-1);next.onclick=()=>move(1);fire.onclick=door.onclick=send;
 document.body.append(d);d.showModal();
 try{
  board=window.frameElement;const hud=board?.ownerDocument.querySelector('.pull-home-hud .helios-thread');
  if(hud){board.dataset.internoImmersivo='arena-luce';
   watcher=new ResizeObserver(()=>{d.style.setProperty('--imm-hud',Math.max(0,hud.getBoundingClientRect().bottom-board.getBoundingClientRect().top)+'px');place();});
   watcher.observe(hud);watcher.observe(d);
   d.style.setProperty('--imm-hud',Math.max(0,hud.getBoundingClientRect().bottom-board.getBoundingClientRect().top)+'px');
  }
 }catch{}
 if(!watcher){watcher=new ResizeObserver(place);watcher.observe(d);}
 live={refresh};refresh();exit.focus({preventScroll:true});return true;
}
window.LuceArena=Object.freeze({open,refresh:()=>live?.refresh(),get opened(){return live!==null;}});
})();
