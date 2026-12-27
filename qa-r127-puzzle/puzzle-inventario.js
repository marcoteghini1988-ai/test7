(()=>{
'use strict';
if(window.__eclissiStageStorage!==true || window.__eclissiR127CluePuzzle)return;
window.__eclissiR127CluePuzzle=true;
const API=()=>window.EclissiAnelloCripta;
const art=new URL('../../fulmine/torre/cripta-retro.webp',document.currentScript.src).href;
const names={fulmine:'Fulmine',luce:'Luce',acqua:'Acqua',ombra:'Ombra',metallo:'Metallo',ghiaccio:'Ghiaccio',vento:'Vento',fuoco:'Fuoco',terra:'Terra',gravita:'Gravità'};
// These are the official game catalog's Gt/iw symbols, not newly designed icons.
const symbols={fulmine:'⚡',luce:'☀️',acqua:'💧',ombra:'🌑',metallo:'⚙️',ghiaccio:'❄️',vento:'🌪️',fuoco:'🔥',terra:'🪨',gravita:'🪐'};
const W=1536,H=1024,C=5,R=2,w=W/C,h=H/R;
const shuffle=[5,0,9,3,7,2,8,1,6,4];
const xy=(x,y)=>[x,y], fmt=p=>p.map(x=>Math.round(x*100)/100).join(' ');
function edge(a,b,tab){
 const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),depth=tab*Math.min(w,h)*.15;
 const p=(s,d=0)=>xy(a[0]+dx*s-dy/l*depth*d,a[1]+dy*s+dx/l*depth*d);
 return tab?[
  ['L',p(.37)],['C',p(.42),p(.44,.15),p(.40,.48)],['C',p(.30,.95),p(.40,1.30),p(.50,1.30)],
  ['C',p(.60,1.30),p(.70,.95),p(.60,.48)],['C',p(.56,.15),p(.58),p(.63)],['L',b]
 ]:[['L',b]];
}
function reverse(a,e){
 const starts=[a,...e.map(x=>x[x.length-1])];return e.map((s,i)=>s[0]==='L'?['L',starts[i]]:['C',s[2],s[1],starts[i]]).reverse();
}
function rowEdge(r,c){const a=xy(c*w,r*h),b=xy((c+1)*w,r*h);return [a,edge(a,b,r===0||r===R?0:(c%2?1:-1))];}
function colEdge(r,c){const a=xy(c*w,r*h),b=xy(c*w,(r+1)*h);return [a,edge(a,b,c===0||c===C?0:((r+c)%2?1:-1))];}
function pathFor(i){
 const r=Math.floor(i/C),c=i%C;
 const [a,top]=rowEdge(r,c),[,right]=colEdge(r,c+1),[b,bot]=rowEdge(r+1,c),[l,left]=colEdge(r,c);
 return 'M'+fmt(a)+[...top,...right,...reverse(b,bot),...reverse(l,left)].map(s=>s[0]+s.slice(1).map(fmt).join(' ')).join(' ')+'Z';
}
const paths=Array.from({length:10},(_,i)=>pathFor(i));
const make=(tag,attrs={},children=[])=>{const el=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(v===null||v===undefined)continue;if(k==='class')el.className=v;else if(k==='text')el.textContent=v;else el.setAttribute(k,String(v));}for(const c of children)el.append(c);return el};
const svg=(tag,attrs={})=>{const el=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const[k,v]of Object.entries(attrs))el.setAttribute(k,String(v));return el};
function paintFragment(target,i,id){
 const clip=svg('clipPath',{id,clipPathUnits:'userSpaceOnUse'});clip.append(svg('path',{d:paths[i]}));
 const defs=svg('defs');defs.append(clip);target.append(defs);
 target.append(svg('image',{href:art,x:0,y:0,width:W,height:H,'clip-path':'url(#'+id+')',preserveAspectRatio:'none'}));
}
function tileGraphic(i,owned,id){
 const x=i%C*w,y=Math.floor(i/C)*h,pad=65;
 const el=svg('svg',{viewBox:[x-pad,y-pad,w+2*pad,h+2*pad].join(' '),class:'r127-piece-art','aria-hidden':'true'});
 el.append(svg('path',{d:paths[i],fill:owned?'#211a15':'#1a2429',stroke:owned?'#d7ad72':'#596568','stroke-width':7,'stroke-linejoin':'round'}));
 if(owned){
  paintFragment(el,i,id);
  el.append(svg('path',{d:paths[i],fill:'none',stroke:'#c2a678','stroke-opacity':'.86','stroke-width':4,'stroke-linejoin':'round'}));
 } else {
  el.append(svg('path',{d:paths[i],fill:'none',stroke:'#626f71','stroke-dasharray':'12 12','stroke-width':4}));
  const icon=svg('text',{x:x+w/2,y:y+h/2,'text-anchor':'middle','dominant-baseline':'middle',fill:'#8e9694','font-size':68,'font-family':'Georgia, serif'});icon.textContent='?';el.append(icon);
 }
 return el;
}
let modal=null,returnFocus=null,status=null,selected=null,drag=null,ghost=null,lastDrag=0,message='',messageKind='neutral';
function currentStatus(){const raw=API()?.puzzleStatus?.();if(!raw||!Array.isArray(raw.layoutOrder)||raw.layoutOrder.length!==10||new Set(raw.layoutOrder).size!==10)return null;return raw;}
function say(text,kind='neutral'){message=text;messageKind=kind;if(!modal)return;const node=modal.querySelector('.r127-puzzle-status');if(node){node.textContent=message;node.dataset.kind=kind}}
function getTiles(s){return Array.isArray(s?.tiles)?Array.from({length:10},(_,i)=>s.tiles[i]||null):Array(10).fill(null);}
function getOwned(s){return new Set(Array.isArray(s?.ownedClues)?s.ownedClues:[]);}
function placed(s){return getTiles(s).filter(Boolean).length;}
function board(s){
 const tiles=getTiles(s),done=s.cluesSolved===true;
 const figure=make('div',{class:'r127-board-wrap'});
 const picture=svg('svg',{viewBox:'0 0 '+W+' '+H,class:'r127-board-art','aria-hidden':'true'});
 if(done&&placed(s)===10)picture.append(svg('image',{href:art,width:W,height:H,preserveAspectRatio:'none'}));
 else {
  for(let i=0;i<10;i++){
   picture.append(svg('path',{d:paths[i],fill:tiles[i]?'#82714c':'#243337',stroke:'#101719','stroke-width':6,'stroke-linejoin':'round'}));
   if(tiles[i])paintFragment(picture,i,'r127-mounted-'+i);
  }
  for(let i=0;i<10;i++)picture.append(svg('path',{d:paths[i],fill:'none',stroke:tiles[i]?'#d9b786':'#697471','stroke-opacity':tiles[i]?'.8':'.6','stroke-width':tiles[i]?3:4,'stroke-linejoin':'round','stroke-dasharray':tiles[i]?'none':'10 10'}));
 }
 figure.append(picture);
 if(!done){
  const grid=make('div',{class:'r127-slot-hitgrid'});
  for(let i=0;i<10;i++){
   const b=make('button',{type:'button',class:'r127-slot','data-r127-slot':i,'data-filled':!!tiles[i],'aria-label':'Posizione '+(i+1)+(tiles[i]?' · Frammento inserito':' · Vuota'),'aria-disabled':!!tiles[i]});
   if(!tiles[i])b.append(make('span',{class:'r127-slot-cross','aria-hidden':'true',text:'·'}));
   grid.append(b);
  }figure.append(grid);
 }
 return figure;
}
function sequenceBoard(s){
 const out=make('div',{class:'r127-sequence'});
 const seq=Array.isArray(s.sequence)?s.sequence:null;
 if(!seq||seq.length!==10||seq.some(id=>!symbols[id])){
  out.append(make('h3',{text:'Mosaico ricomposto'}),make('p',{text:'L’immagine è completa. La sequenza non è ancora disponibile.'}));return out;
 }
 out.append(make('h3',{text:'Ordine di inserimento delle Macchine Madri'}),make('p',{text:'Segui i numeri: prima riga da sinistra a destra, seconda riga da destra a sinistra.'}));
 const grid=make('ol',{class:'r127-sequence-grid','aria-label':'Ordine di inserimento delle dieci Macchine Madri'});
 seq.forEach((id,i)=>{
  const li=make('li',{'data-r127-order':i+1,'data-element':id,'aria-label':(i+1)+'. '+names[id]});
  li.style.gridRow=String(i<5?1:2);li.style.gridColumn=String(i<5?i+1:10-i);
  li.append(make('span',{class:'r127-sequence-number',text:String(i+1)}),make('span',{class:'r127-sequence-symbol','aria-hidden':'true',text:symbols[id]}),make('span',{class:'r127-sequence-name',text:names[id]}));
  grid.append(li);
 });out.append(grid);
 return out;
}
function tray(s){
 const box=make('div',{class:'r127-pieces'});
 const own=getOwned(s),inserted=new Set(getTiles(s).filter(Boolean));
 box.append(make('h3',{text:'Frammenti degli indizi · '+own.size+'/10'}));
 const grid=make('div',{class:'r127-piece-tray'});
 for(const i of shuffle){
  const id=s.layoutOrder[i],isOwned=own.has(id),isMounted=inserted.has(id),disabled=!isOwned||isMounted;
  const b=make('button',{type:'button',class:'r127-piece','data-r127-piece':id,'data-owned':isOwned,'data-mounted':isMounted,'aria-disabled':disabled,'aria-pressed':selected===id,disabled:disabled?'':null,'aria-label':'Frammento '+(names[id]||id)+' · '+(isMounted?'Inserito':isOwned?'Raccolto':'Non raccolto')});
  b.append(tileGraphic(i,isOwned&&!isMounted,'r127-fragment-'+i),make('span',{class:'r127-piece-name',text:names[id]||id}));
  if(isMounted)b.append(make('span',{class:'r127-piece-mark','aria-hidden':'true',text:'✓'}));
  else if(!isOwned)b.append(make('span',{class:'r127-piece-mark','aria-hidden':'true',text:'⟐'}));
  grid.append(b);
 }box.append(grid);return box;
}
function refresh(){
 if(!modal)return;
 const s=currentStatus();if(!s){say('Gli indizi non sono disponibili in questo momento.','error');return}
 status=s;
 const owned=getOwned(s),tiles=getTiles(s);
 if(selected&&(!owned.has(selected)||tiles.includes(selected)))selected=null;
 const p=placed(s),done=s.cluesSolved===true;
 const scroll=modal.querySelector('.r127-puzzle-scroll');
 const was=scroll.scrollTop;
 scroll.replaceChildren(
  make('div',{class:'r127-puzzle-summary'},[make('span',{text:done?'Mosaico ricomposto':'Ricostruisci l’immagine della Cripta'}),make('strong',{text:p+'/10'})]),
  make('p',{class:'r127-puzzle-instructions',text:done?'L’indizio rivela come riattivare la Cripta.':'Trascina un frammento raccolto nella sua posizione, oppure toccalo e scegli uno spazio.'}),
  board(s),
  make('p',{class:'r127-puzzle-status',role:'status','aria-live':'polite','data-kind':messageKind,text:message||(!owned.size?'Trova gli indizi negli edifici speciali delle città.':done?'Tutti i frammenti combaciano.':'Scegli un frammento raccolto.')}),
  done?sequenceBoard(s):tray(s)
 );
 scroll.scrollTop=was;
}
function updateSelected(){
 if(!modal)return;
 modal.querySelectorAll('[data-r127-piece]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.r127Piece===selected)));
 modal.dataset.selected=selected||'';
}
function select(id){
 if(!status||!getOwned(status).has(id)||getTiles(status).includes(id))return;
 selected=id;updateSelected();say('Frammento '+(names[id]||id)+' selezionato. Tocca uno spazio vuoto.');
}
function place(id,i){
 if(!modal||!status||!id){say('Scegli prima un frammento raccolto.');return}
 if(getTiles(status)[i]){say('Qui è già inserito un frammento. Prova uno spazio vuoto.','error');return}
 const res=API()?.placeClue?.(id,i);
 if(res?.ok){selected=null;message='Il frammento combacia.';messageKind='success';refresh();updateSelected();if(status?.cluesSolved){say('Mosaico completo. Leggi l’ordine rivelato.','success');modal.querySelector('.r127-sequence')?.scrollIntoView?.({block:'nearest',behavior:'smooth'})}}
 else {message='Il frammento non combacia. Prova un’altra posizione.';messageKind='error';if(res?.reason==='missing-clue')message='Questo indizio non è ancora raccolto.';say(message,'error');const b=modal.querySelector('[data-r127-slot="'+i+'"]');b?.classList.add('r127-slot-rejected');setTimeout(()=>b?.classList.remove('r127-slot-rejected'),320);}
}
function clearDrag(){
 if(ghost)ghost.remove();ghost=null;drag=null;
}
function startPointer(ev){
 const tile=ev.target.closest('[data-r127-piece]');
 if(!tile||tile.disabled||ev.button!==0||drag)return;
 const id=tile.dataset.r127Piece;
 if(!status||!getOwned(status).has(id)||getTiles(status).includes(id))return;
 drag={id,pointerId:ev.pointerId,x:ev.clientX,y:ev.clientY,tile,moved:false};tile.setPointerCapture?.(ev.pointerId);
}
function movePointer(ev){
 if(!drag||drag.pointerId!==ev.pointerId)return;
 if(!drag.moved&&Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)<8)return;
 if(!drag.moved){drag.moved=true;selected=drag.id;updateSelected();ghost=make('div',{class:'r127-piece r127-piece-ghost','aria-hidden':'true'});const i=status.layoutOrder.indexOf(drag.id);ghost.append(tileGraphic(i,true,'r127-drag-fragment'),make('span',{class:'r127-piece-name',text:names[drag.id]||drag.id}));ghost.style.width=drag.tile.getBoundingClientRect().width+'px';ghost.style.height=drag.tile.getBoundingClientRect().height+'px';ghost.style.pointerEvents='none';document.body.append(ghost)}
 ghost.style.left=ev.clientX+'px';ghost.style.top=ev.clientY+'px';ev.preventDefault();
 modal.querySelectorAll('.r127-slot-hover').forEach(n=>n.classList.remove('r127-slot-hover'));
 document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-r127-slot]')?.classList.add('r127-slot-hover');
}
function endPointer(ev){
 if(!drag||drag.pointerId!==ev.pointerId)return;
 const d=drag,slot=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-r127-slot]');
 modal?.querySelectorAll('.r127-slot-hover').forEach(n=>n.classList.remove('r127-slot-hover'));
 clearDrag();
 if(d.moved){lastDrag=performance.now();ev.preventDefault();if(ev.type==='pointerup'&&slot)place(d.id,Number(slot.dataset.r127Slot));else say('Frammento '+names[d.id]+' selezionato. Tocca uno spazio vuoto.')}
}
function closePuzzle(){
 if(!modal)return;clearDrag();modal.remove();modal=null;
 document.documentElement.classList.remove('r127-puzzle-open');
 document.body.classList.remove('r127-puzzle-open');
 window.removeEventListener('eclissi:anello-puzzle',onLedger);window.removeEventListener('eclissi:anello-frammento',onLedger);window.removeEventListener('storage',onLedger);
 const focus=returnFocus;returnFocus=null;selected=null;status=null;
 if(focus?.isConnected)focus.focus({preventScroll:true});
}
let pending=false;
function onLedger(){
 if(!modal||pending)return;pending=true;queueMicrotask(()=>{pending=false;if(modal&&!drag)refresh()});
}
function openPuzzle(trigger,preferId){
 if(modal)return;
 const s=currentStatus();if(!s)return;
 returnFocus=trigger;selected=null;message='';messageKind='neutral';status=s;lastDrag=0;
 modal=make('div',{class:'r127-puzzle-layer'});
 modal.append(make('div',{class:'r127-puzzle-shade','aria-hidden':'true'}));
 const dialog=make('section',{class:'r127-puzzle-panel',role:'dialog','aria-modal':'true','aria-labelledby':'r127-puzzle-title'});
 const head=make('header',{class:'r127-puzzle-header'});
 const title=make('div',{class:'r127-puzzle-title',id:'r127-puzzle-title',text:'Il mosaico della Cripta'});
 head.append(title,make('button',{type:'button',class:'jade-key r127-puzzle-close',text:'Chiudi','aria-label':'Chiudi il puzzle degli indizi'}));
 dialog.append(head,make('div',{class:'r127-puzzle-scroll'}));modal.append(dialog);document.body.append(modal);
 document.body.classList.add('r127-puzzle-open');document.documentElement.classList.add('r127-puzzle-open');
 window.addEventListener('eclissi:anello-puzzle',onLedger);window.addEventListener('eclissi:anello-frammento',onLedger);window.addEventListener('storage',onLedger);
 modal.addEventListener('click',ev=>{
  if(ev.target.closest('.r127-puzzle-close')){closePuzzle();return}
  if(performance.now()-lastDrag<300)return;
  const tile=ev.target.closest('[data-r127-piece]');if(tile&&!tile.disabled){select(tile.dataset.r127Piece);return}
  const slot=ev.target.closest('[data-r127-slot]');if(slot){place(selected,Number(slot.dataset.r127Slot));return}
 });
 modal.addEventListener('pointerdown',startPointer);modal.addEventListener('pointermove',movePointer);modal.addEventListener('pointerup',endPointer);modal.addEventListener('pointercancel',endPointer);
 refresh();if(preferId&&getOwned(s).has(preferId)&&!getTiles(s).includes(preferId))select(preferId);
 modal.querySelector('.r127-puzzle-close').focus({preventScroll:true});
}
function clueTrigger(target){return target?.closest?.('.inv80-clues h3, .inv80-clues .inv80-clue, .r127-puzzle-compartment-hint');}
function prefer(trigger){
 const label=trigger?.getAttribute('aria-label')||'';
 for(const [id,n] of Object.entries(names))if(label.startsWith('Indizio '+n+' ·'))return id;return null;
}
document.addEventListener('click',ev=>{
 const trigger=clueTrigger(ev.target);if(!trigger||modal||!currentStatus())return;
 ev.preventDefault();ev.stopImmediatePropagation();openPuzzle(trigger,prefer(trigger));
},true);
document.addEventListener('keydown',ev=>{
 if(modal){
  if(ev.key==='Escape'){ev.preventDefault();ev.stopImmediatePropagation();closePuzzle();return}
  if(ev.key==='Tab'){const focus=Array.from(modal.querySelectorAll('button:not([disabled]),[tabindex="0"]'));if(!focus.length)return;const i=focus.indexOf(document.activeElement);if(ev.shiftKey&&i<=0){ev.preventDefault();focus.at(-1).focus()}else if(!ev.shiftKey&&(i===focus.length-1||i<0)){ev.preventDefault();focus[0].focus()}}
  return;
 }
 const trigger=clueTrigger(ev.target);if(trigger?.matches('h3,.r127-puzzle-compartment-hint')&&['Enter',' '].includes(ev.key)&&currentStatus()){ev.preventDefault();ev.stopImmediatePropagation();openPuzzle(trigger,null)}
},true);
// Enhance the existing compartment title, never add a global inventory action.
let observed=false;
function augment(){
 if(observed)return;observed=true;queueMicrotask(()=>{
  observed=false;
  for(const h of document.querySelectorAll('.inv80-clues h3:not([data-r127-clue-title]), .r127-puzzle-compartment-hint:not([data-r127-clue-title])')){
   h.dataset.r127ClueTitle='true';h.setAttribute('role','button');h.tabIndex=0;h.setAttribute('aria-label','Apri il mosaico degli indizi della Cripta');
  }
  if(modal&&!document.querySelector('.inv53-object-tray'))closePuzzle();
 });
}
new MutationObserver(augment).observe(document.documentElement,{subtree:true,childList:true});
augment();
})();
