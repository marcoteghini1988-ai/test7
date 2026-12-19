(()=>{
'use strict';
const script=document.currentScript;
const base=new URL('./',script.src);
const figures=script.dataset.figures==='1';
const app=document.querySelector('#app');
const rooms=[
 {art:'piano-terra',floor:'Piano terra',keeper:'Ingegnere di ricostruzione',portrait:'ritratto-1',figure:'custode-1',
  lines:'Dopo il blackout la scala era spezzata. L’ho rimessa in piedi perché nessuno dimenticasse ciò che si vede da quassù.'},
 {art:'piano-primo-scale',floor:'Primo piano',keeper:'Tecnico di conversione energetica',portrait:'ritratto-2',figure:'custode-2',
  lines:'Tengo vivo il circuito del binocolo. Se manca corrente, da qui non si distingue più niente.'},
 {art:'piano-secondo-scale',floor:'Secondo piano',keeper:'Maestro dell’energia',portrait:'ritratto-3',figure:'custode-3',
  lines:'Chi è salito fin qui ha imparato dove guardare, non cosa cercare. In vetta, lascia che siano i tuoi occhi a decidere.'},
 {art:'vetta-scala-sinistra',floor:'Vetta',keeper:'',lines:''},
];
const src=name=>new URL(name+'.webp',base).href;
const preload=[...rooms.map(x=>x.art),'cripta-retro',...rooms.slice(0,3).map(x=>x.portrait),...(figures?rooms.slice(0,3).map(x=>x.figure):[])].map(name=>{
 const img=new Image();img.decoding='async';img.src=src(name);return img;
});
let session=null;
const create=(name,cls,value)=>{
 const n=document.createElement(name);n.className=cls||'';if(value)n.textContent=value;return n;
};
const button=(cls,label,text)=>{
 const b=create('button',cls,text);b.type='button';b.setAttribute('aria-label',label);return b;
};
const art=(name,cls,alt='')=>Object.assign(create('img',cls),{src:src(name),alt,decoding:'sync',draggable:false});
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
function open({onClose}={}){
 if(session?.isConnected)return false;
 const el=create('dialog','tf-room');el.setAttribute('aria-label','Torre d’osservazione di Fulmine');
 session=el;
 const world=create('div','tf-world');
 const plate=create('div','tf-plate');
 world.append(plate);el.append(world);
 const floors=rooms.map((room,i)=>{
  const panel=create('section','tf-floor');panel.hidden=i!==0;panel.dataset.piano=String(i);
  panel.append(art(room.art,'tf-backdrop'));
  if(figures&&i<3)panel.append(art(room.figure,'tf-custode'));
  plate.append(panel);
  return panel;
 });
 const stamp=create('div','tf-stamp');
 const tower=create('span','','Torre d’osservazione');
 const title=create('h2','',rooms[0].floor);title.tabIndex=-1;
 stamp.append(tower,title);el.append(stamp);
 const speech=create('figure','tf-speech');
 const speaker=create('figcaption','');
 const quote=create('blockquote','');
 const portrait=art(rooms[0].portrait,'tf-portrait');
 speech.append(portrait,speaker,quote);el.append(speech);
 const ascent=button('tf-way tf-up jade-key','Sali al primo piano');
 const descent=button('tf-way tf-down jade-key','Scendi al piano terra');
 const arrows=(b,s,text)=>{
  b.replaceChildren(create('span','tf-chevron',s),create('span','tf-way-label',text));
 };
 const listen=button('tf-listen jade-key','Mostra o nascondi la vignetta','❞');
 listen.setAttribute('aria-expanded','true');
 const sight=button('tf-sight','Usa il binocolo');
 sight.append(create('span','tf-sight-label','Guarda nel binocolo'));
 const leave=button('tf-exit jade-key','Torna a Città Fulmine');
 leave.title='Torna a Città Fulmine';
 leave.innerHTML='<svg viewBox="0 0 40 46" aria-hidden="true" focusable="false"><g stroke-linejoin="round"><path d="M5 43V6l14-3v37" fill="none" stroke="#342e27" stroke-width="4"/><path d="M5 42V6l14-3v36" fill="none" stroke="#d3b28a" stroke-width="2"/><path d="M29 22H13m6-6-7 6 7 6" fill="none" stroke="#352d26" stroke-width="5"/><path d="M29 22H13m6-6-7 6 7 6" fill="none" stroke="#fff0c9" stroke-width="2.4"/></g></svg>';
 el.append(ascent,descent,listen,sight,leave);
 const optic=create('section','tf-optic');optic.hidden=true;optic.setAttribute('aria-label','Binocolo puntato verso il retro della Cripta');
 const view=create('div','tf-view');view.tabIndex=0;
 view.setAttribute('role','group');view.setAttribute('aria-label','Retro della Cripta. Trascina per inquadrare, avvicina due dita per cambiare ingrandimento o usa le frecce e i tasti più e meno.');
 const rear=art('cripta-retro','tf-rear','La Cripta, vista da dietro');view.append(rear);
 const plus=button('tf-zoom tf-plus jade-key','Avvicina','+');
 const minus=button('tf-zoom tf-minus jade-key','Allontana','−');
 const backSight=button('tf-way tf-back-sight jade-key','Torna alla vetta','‹  Vetta');
 const caption=create('p','tf-optic-caption','Retro della Cripta');
 optic.append(view,caption,plus,minus,backSight);el.append(optic);
 let floor=0,speechOpen=true,inOptic=false,ended=false,gesture=null,x=0,y=0,z=1.12;
 const touches=new Map();
 let lastPinch=0;
 function render(next,focus=true){
  if(ended||inOptic)return;
  floor=clamp(next,0,rooms.length-1);
  speechOpen=true;
  const room=rooms[floor];
  el.dataset.piano=String(floor);
  floors.forEach((f,i)=>f.hidden=i!==floor);
  ascent.hidden=floor===rooms.length-1;descent.hidden=floor===0;
  if(!ascent.hidden){const label=floor===2?'Vetta':'Sali';ascent.setAttribute('aria-label','Sali: '+rooms[floor+1].floor);arrows(ascent,'⌃',label);}
  if(!descent.hidden){descent.setAttribute('aria-label','Scendi: '+rooms[floor-1].floor);arrows(descent,'⌄','Scendi');}
  speaker.textContent=room.keeper;quote.textContent=room.lines;
  if(room.portrait)portrait.src=src(room.portrait);
  speech.hidden=!room.keeper;listen.hidden=!room.keeper;sight.hidden=!!room.keeper;
  listen.setAttribute('aria-expanded','true');title.textContent=room.floor;
  if(focus)title.focus({preventScroll:true});
 }
 function transform(){
  const viewport=view.getBoundingClientRect();
  const maxX=(z-1)*viewport.width*.48,maxY=(z-1)*viewport.height*.48;
  x=clamp(x,-maxX,maxX);y=clamp(y,-maxY,maxY);
  rear.style.transform='translate('+x+'px,'+y+'px) scale('+z+')';
  plus.disabled=z>=3;minus.disabled=z<=1;
 }
 function zoom(mult){z=clamp(z*mult,1,3);transform();}
 function setOptic(on){
  if(inOptic===on||ended)return;
  inOptic=on;optic.hidden=!on;
  if(on){x=0;y=0;z=1.12;el.dataset.ottica='aperta';transform();view.focus({preventScroll:true});}
  else {delete el.dataset.ottica;touches.clear();lastPinch=0;sight.focus({preventScroll:true});}
 }
 function close(){
  if(ended)return;
  ended=true;touches.clear();
  el.close();el.remove();
  if(session===el)session=null;
  delete app.dataset.torreInterno;
  app.dispatchEvent(new Event('fulmine:presenza'));
  if(typeof onClose==='function')onClose();
 }
 listen.addEventListener('click',()=>{
  speechOpen=!speechOpen;speech.hidden=!speechOpen;
  listen.setAttribute('aria-expanded',String(speechOpen));
 });
 ascent.addEventListener('click',()=>render(floor+1));descent.addEventListener('click',()=>render(floor-1));
 sight.addEventListener('click',()=>setOptic(true));backSight.addEventListener('click',()=>setOptic(false));
 leave.addEventListener('click',close);plus.addEventListener('click',()=>zoom(1.19));minus.addEventListener('click',()=>zoom(1/1.19));
 el.addEventListener('cancel',e=>{e.preventDefault();e.stopPropagation();inOptic?setOptic(false):close();});
 el.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();inOptic?setOptic(false):close();return;}
  if(inOptic)return;
  if(e.key==='ArrowUp'||e.key==='PageUp'||e.key==='ArrowDown'||e.key==='PageDown'){
   e.preventDefault();render(floor+(['ArrowUp','PageUp'].includes(e.key)?1:-1));
  }
 });
 world.addEventListener('pointerdown',e=>{if(inOptic||!e.isPrimary||e.button!==0)return;gesture={id:e.pointerId,x:e.clientX,y:e.clientY};world.setPointerCapture?.(e.pointerId);});
 world.addEventListener('pointerup',e=>{
  if(gesture?.id!==e.pointerId)return;
  const dy=e.clientY-gesture.y,dx=e.clientX-gesture.x;gesture=null;
  if(Math.abs(dy)>58&&Math.abs(dy)>1.3*Math.abs(dx))render(floor+(dy<0?1:-1));
 });
 world.addEventListener('pointercancel',()=>gesture=null);
 const distance=()=>{const [a,b]=touches.values();return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0;};
 view.addEventListener('pointerdown',e=>{if(e.button!==0)return;view.setPointerCapture?.(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});lastPinch=distance();});
 view.addEventListener('pointermove',e=>{
  const last=touches.get(e.pointerId);if(!last)return;
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(touches.size>=2){const gap=distance();if(lastPinch>1)zoom(gap/lastPinch);lastPinch=gap;}
  else{x+=e.clientX-last.x;y+=e.clientY-last.y;transform();}
 });
 const endTouch=e=>{touches.delete(e.pointerId);lastPinch=distance();};
 view.addEventListener('pointerup',endTouch);view.addEventListener('pointercancel',endTouch);view.addEventListener('lostpointercapture',endTouch);
 view.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0017));},{passive:false});
 view.addEventListener('keydown',e=>{
  const delta={ArrowLeft:[33,0],ArrowRight:[-33,0],ArrowUp:[0,33],ArrowDown:[0,-33]}[e.key];
  if(delta){e.preventDefault();x+=delta[0];y+=delta[1];transform();}
  if(['+','=','-','−'].includes(e.key)){e.preventDefault();zoom(['+','='].includes(e.key)?1.19:1/1.19);}
 });
 document.body.append(el);el.showModal();
 app.dataset.torreInterno='aperto';
 app.dispatchEvent(new Event('fulmine:presenza'));
 render(0);
 return true;
}
window.FulmineTorre=Object.freeze({open});
})();
