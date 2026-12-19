(() => {
'use strict';
const base=new URL('./',document.currentScript.src), root=document.querySelector('#app');
const rooms=[
 {id:'crediti',title:'Deposito dei crediti',description:'Crediti Fulmine per gli acquisti nello Shop locale.'},
 {id:'risorsa',title:'Deposito della risorsa',description:'Risorsa Fulmine separata dai crediti dello Shop.'},
];
const levels=[0,0];             // Visual proof only, never persisted to the economy.
const placements={
 crediti:[[.199,.715,.149,.182],[.402,.715,.149,.182],[.602,.715,.149,.182],[.806,.715,.149,.182]],
 risorsa:[[.183,.622,.132,.170],[.395,.622,.132,.170],[.609,.622,.132,.170],[.823,.622,.132,.170]],
};
let session=null;
const url=name=>new URL(name+'.webp',base).href;
const preload=new Map();
for(const {id} of rooms)for(const name of [id,'modulo-'+id]){
 const image=new Image();image.src=url(name);image.decoding='async';preload.set(name,image);
}
const create=(name,cls)=>Object.assign(document.createElement(name),{className:cls});
const label=(el,s)=>{el.setAttribute('aria-label',s);return el;};
const makeButton=(cls,text)=>{const b=label(create('button',cls),text);b.type='button';return b;};
const raster=(name,cls)=>Object.assign(create('img',cls),{src:url(name),alt:'',decoding:'async',draggable:false});
function silenceCity(on){
 if(on)root.dataset.centraleInterno='aperto';else delete root.dataset.centraleInterno;
 root.dispatchEvent(new Event('fulmine:presenza'));
}
function open({onClose}={}){
 if(session?.isConnected)return false;
 const el=label(create('dialog','fc-room'),'Centrale di Fulmine');
 const world=create('div','fc-world'), plate=create('div','fc-plate');world.append(plate);el.append(world);
 const header=create('div','fc-title'), kicker=create('p','fc-kicker'), heading=create('h2','fc-heading');
 kicker.textContent='Centrale di Fulmine';header.append(kicker,heading);el.append(header);
 const status=create('p','fc-sr');status.setAttribute('role','status');status.setAttribute('aria-live','polite');el.append(status);
 const exit=makeButton('fc-return','Torna a Città Fulmine');
 exit.title=exit.getAttribute('aria-label');
 // Same interface doorway control as the Biblioteca/first Fulmine chamber.
 exit.innerHTML='<svg viewBox="0 0 40 46" aria-hidden="true" focusable="false"><g stroke-linejoin="round"><path d="M5 43V6l14-3v37" fill="none" stroke="#342e27" stroke-width="4"/><path d="M5 42V6l14-3v36" fill="none" stroke="#d3b28a" stroke-width="2"/><path d="M29 22H13m6-6-7 6 7 6" fill="none" stroke="#352d26" stroke-width="5"/><path d="M29 22H13m6-6-7 6 7 6" fill="none" stroke="#fff0c9" stroke-width="2.4"/></g></svg>';
 el.append(exit);
 const arrows=rooms.map(({title},i)=>{
  const b=makeButton('fc-way fc-way-'+i,'Vai a '+title.toLowerCase());
  b.title=b.getAttribute('aria-label');b.textContent=i===0?'\u2039':'\u203a';el.append(b);
  b.addEventListener('click',()=>selectRoom(i,true));return b;
 });
 const panes=rooms.map(({id,title})=>{
  const pane=label(create('section','fc-pane'),title);pane.dataset.room=id;
  pane.append(raster(id,'fc-bg'));
  const props=[0,1,2,3].map(step=>{
   const fig=raster('modulo-'+id,'fc-prop');
   const [x,y,w,h]=placements[id][step];fig.style.setProperty('--x',100*x+'%');
   fig.style.setProperty('--y',100*y+'%');fig.style.setProperty('--w',100*w+'%');fig.style.setProperty('--h',100*h+'%');
   pane.append(fig);return fig;
  });
  const control=create('div','fc-control');
  const current=create('p','fc-current'), command=makeButton('fc-command','Migliora il deposito');
  command.textContent='Migliora il deposito';control.append(current,command);pane.append(control);plate.append(pane);
  return {pane,props,current,command};
 });
 let active=0,ended=false,drag=null,mutedClickUntil=0, transition=null,busy=[null,null];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const setStatus=(s)=>{status.textContent=s;};
 function render(){
  const {id,title,description}=rooms[active];
  el.dataset.deposit=id;heading.textContent=title;
  panes.forEach(({pane,props,current,command},i)=>{
   const level=levels[i], opened=i===active;pane.inert=!opened;pane.setAttribute('aria-hidden',String(!opened));
   pane.dataset.miglioramento=String(level);props.forEach((img,j)=>img.toggleAttribute('data-attiva',level>=j));
   current.textContent=level?'Miglioramento '+level+' di 3':'Impianto base';
   command.textContent=level<3?'Migliora il deposito':'Rivedi dall’inizio';
   command.setAttribute('aria-label',level<3?'Prova il miglioramento '+(level+1)+' di 3, '+rooms[i].title.toLowerCase():'Rivedi dall’inizio, '+rooms[i].title.toLowerCase());
   command.setAttribute('aria-disabled',String(!!busy[i]));arrows[i].hidden=opened;
  });
  return description;
 }
 function selectRoom(i,focus){
  if(i===active||i<0||i>1||ended)return;
  clearTimeout(transition);el.dataset.transizione=i>active?'destra':'sinistra';active=i;
  setStatus(rooms[i].title+'. '+render());
  transition=setTimeout(()=>delete el.dataset.transizione,reduced?0:340);
  if(focus)panes[i].command.focus({preventScroll:true});
 }
 panes.forEach(({command},i)=>command.addEventListener('click',async()=>{
  if(ended||i!==active||busy[i]||performance.now()<mutedClickUntil)return;
  const level=levels[i];
  if(level===3){levels[i]=0;render();setStatus(rooms[i].title+': tornato alla configurazione base nella prova.');return;}
  const token={timer:null};busy[i]=token;render();
  const im=preload.get('modulo-'+rooms[i].id);
  try{await im.decode();}catch{
   if(ended||busy[i]!==token)return;
   busy[i]=null;render();setStatus('L’illustrazione non è disponibile. Riprova.');return;
  }
  if(ended||busy[i]!==token)return;
  levels[i]=level+1;render();
  setStatus(rooms[i].title+', miglioramento '+(level+1)+' di 3. Nessun credito o risorsa è stato modificato.');
  token.timer=setTimeout(()=>{
   if(ended||busy[i]!==token)return;busy[i]=null;render();
  },reduced?0:360);
 }));
 el.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||e.target.closest('.fc-return,.fc-way'))return;
  mutedClickUntil=0;drag={id:e.pointerId,x:e.clientX,y:e.clientY};
 });
 el.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;
  const x=e.clientX-d.x,y=e.clientY-d.y;
  if(Math.abs(x)<45||Math.abs(x)<Math.abs(y)*1.3)return;
  mutedClickUntil=performance.now()+160;selectRoom(active+(x<0?1:-1),false);
 });
 el.addEventListener('pointercancel',()=>{drag=null;});
 el.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();el.close();return;}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();e.stopPropagation();selectRoom(active+(e.key==='ArrowRight'?1:-1),true);
  }
 },true);
 exit.addEventListener('click',()=>el.close());
 el.addEventListener('cancel',e=>{e.preventDefault();el.close();});
 el.addEventListener('close',()=>{
  if(ended)return;ended=true;clearTimeout(transition);
  for(const entry of busy)if(entry)clearTimeout(entry.timer);
  session=null;el.remove();silenceCity(false);onClose?.();
 },{once:true});
 setStatus(render());session=el;document.body.append(el);el.showModal();silenceCity(true);exit.focus({preventScroll:true});
 return true;
}
window.FulmineCentrale=Object.freeze({open});
})();
