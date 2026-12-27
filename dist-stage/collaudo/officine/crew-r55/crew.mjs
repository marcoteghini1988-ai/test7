/* Stage R55: the exact R33/R36 Hangar skeletal poses, registered to the
 * painted workshop benches. Every station owns its own independent timeline.
 * The machine, evolution ledger, FX/audio and gestures remain native. */
import {LEFT,RIGHT,frameAt,durationFrames} from './motion.mjs';
const DATA = await fetch(new URL('./native-motion.json',import.meta.url),{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('Motion ledger');return r.json()});
const ROOM = document.querySelector('#inside'), STAGE=document.querySelector('#stage');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const MODEL = {
 // [left x, left foot, right x, right foot, back-aisle depth, tile height, palette, bench roles]
 fulmine:{support:[21,56.9,79,56.6,1.8,13.4,'rafi','connettori e bobine'],mother:[21,56.9,79,56.6,1.8,13.8,'tessa','alimentazione e diagnostica']},
 luce:{support:[20,56.2,80,56.1,1.4,13.6,'tessa','lenti e dispositivi ottici'],mother:[20,56.2,80,56.1,1.4,13.9,'nora','calibrazione e diagnostica']},
 acqua:{support:[23,58.8,77,58.9,2.1,14.1,'nora','pressione e valvole'],mother:[21,55.8,79,55.7,1.3,13.9,'tessa','circuiti idraulici']},
 metallo:{support:[21,59.0,79,58.9,1.4,14.1,'rafi','utensili e alimentazione'],mother:[20,59.1,80,59.1,1.4,14.1,'nora','diagnostica e saldatura']},
 ombra:{support:[21,59.0,79,59.1,1.4,13.6,'nora','rilevatori a campo schermato'],mother:[21,59.1,79,59.3,1.6,14.0,'tessa','banchi schermati']},
 fuoco:{support:[21,60.9,79,60.9,1.8,14.4,'tessa','raffreddamento e sensori termici'],mother:[21,60.1,79,60.1,1.7,14.1,'rafi','condotti e termometri']},
 ghiaccio:{support:[22,58.6,78,58.6,1.5,13.8,'nora','sensori e scambiatori'],mother:[21,61.8,79,61.6,1.1,14.2,'rafi','impianto di raffreddamento']},
 vento:{support:[22,58.2,78,58.2,1.3,14.0,'nora','pressione e stazione pneumatica'],mother:[21,59.3,79,59.4,1.4,14.1,'tessa','turbine e pannello di controllo']},
 terra:{support:[21,59.4,79,59.3,1.3,14.0,'rafi','smerigliatura e sensori minerali'],mother:[21,57.8,79,58.1,1.4,13.6,'tessa','banco di analisi e macine']},
 gravita:{support:[21,58.2,79,58.1,1.2,13.8,'tessa','bobine inerziali e misuratori'],mother:[21,57.8,79,57.7,1.0,13.8,'nora','giunti e stazione gravimetrica']}
};
const cache=new Map(), staff=new Map();
const workFrames=DATA.clips.work.length, workMS=workFrames*1000/DATA.fps;
const metres=(name)=>DATA.clips[name].at(-1).dx;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
function atlas(model,city,side){
 const key=city+'-'+side;
 if(!cache.has(key)){
  const local=new Image();local.src=new URL('./r128/tecnico-'+key+'.webp',import.meta.url).href;
  const load=local.decode().then(()=>({img:local,refined:true})).catch(async err=>{
   // Only the appearance is revised. Preserve the existing rig even on failed asset download.
   const old=new Image();old.src=new URL('./tecnico-'+model+'.webp',import.meta.url).href;
   try{await old.decode();console.warn('Aspetto locale non disponibile',key,err);return {img:old,refined:false};}
   catch(error){cache.delete(key);console.warn('Tecnico non disponibile',key,error);return null;}
  });
  cache.set(key,load);
 }
 return cache.get(key);
}
function profile(cell){
 const side=cell.id==='motherCell'?'mother':'support';
 return MODEL[cell.dataset.element]?.[side]||null;
}
function make(cell,p){
 const node=document.createElement('div');node.className='r55-workshop-technician';node.dataset.city=cell.dataset.element;
 node.dataset.side=cell.id==='motherCell'?'mother':'support';node.setAttribute('role','img');
 node.setAttribute('aria-label','Tecnico al banco: '+p[7]);
 node.style.setProperty('--tech-height',p[5]+'%');
 const canvas=document.createElement('canvas');canvas.width=DATA.width;canvas.height=DATA.height;canvas.setAttribute('aria-hidden','true');
 node.append(canvas);cell.append(node);
 const s={cell,p,node,canvas,ctx:canvas.getContext('2d',{alpha:true}),model:p[6],image:null,ready:false,elapsed:0,loops:2,frame:null,last:null,hold:false,idx:cell.id==='supportCell'?0:1,btn:null};
 // Fulmine has authored guide dialogue: keep the original action and speech,
 // moving only its hit target to the new physical actor and disabling it in transit.
 if(cell.dataset.element==='fulmine'){
  const btn=document.createElement('button');btn.type='button';btn.className='r55-workshop-guide';btn.setAttribute('aria-label','Parla con '+(s.idx?'Dario':'Sira'));btn.tabIndex=-1;btn.disabled=true;node.append(btn);s.btn=btn;
  btn.onclick=()=>cell.querySelector('.vt-off-worker button')?.click();
 }
 staff.set(cell,s);
 atlas(s.model,s.node.dataset.city,s.node.dataset.side).then(result=>{if(!result||staff.get(cell)!==s)return;s.image=result.img;s.node.dataset.r128Atlas=result.refined?s.node.dataset.city+'-'+s.node.dataset.side:'fallback';s.ready=true;paint(s);wake();});
 resize(s);
 return s;
}
function resize(s){
 const rect=s.cell.getBoundingClientRect();
 if(!rect.width||!rect.height)return;
 s.width=rect.width;s.height=rect.height;
 const h=clamp(rect.height*(s.p[5]+.8)/100,76,165),w=rect.width*(s.p[2]-s.p[0]+14)/100;
 const loops=clamp(Math.round((w/(h/DATA.ortho)-metres('start')-metres('stop'))/metres('walk')),1,7);
 if(loops!==s.loops){s.elapsed*=durationFrames(DATA,loops)/durationFrames(DATA,s.loops);s.loops=loops;s.frame=null;}
}
function paint(s){
 if(!s.ready||!s.ctx)return;
 const q=frameAt(DATA,s.elapsed,s.idx,reduced.matches,s.loops);
 const [l0,y0,r0,y1,arc,baseHeight]=s.p;const h=baseHeight+.8;
 // Keep the worker along the outer edges of the real side benches, outside the
 // circular safety screen. Raised wall may occlude the feet, not the whole body.
 const lx=l0-7,ly=y0+1.5,rx=r0+7,ry=y1+1.5;
 // Same measured bone trajectory as Hangar; coordinates are normalized on the
 // actual lane from the left workbench to the right workbench. The lane bends
 // behind the rear edge of the service ring, never across its centre.
 const t=clamp((q.x-LEFT)/(RIGHT-LEFT),-.012,1.012), f=clamp(t,0,1);
 const x=lx+(rx-lx)*t;
 const y=ly+(ry-ly)*f-arc*Math.sin(Math.PI*f)+(q.y-53.8)*.55;
 const depth=(y-(ly+ry)/2)*.24;
 const margin=s.width&&s.height ? (clamp(s.height*(h+depth)/100,76,165)*.375+3+Math.max(0,(s.width-innerWidth)/2))*100/s.width : 13;
 s.node.style.left=clamp(x,margin,100-margin).toFixed(3)+'%';s.node.style.top=y.toFixed(3)+'%';
 s.node.style.setProperty('--tech-height',(h+depth).toFixed(3)+'%');
 if(s.frame!==q.frame||s.flip!==q.flip){
  const c=s.ctx, w=DATA.width, h=DATA.height;c.clearRect(0,0,w,h);c.save();
  if(q.flip){c.translate(w,0);c.scale(-1,1)}
  c.drawImage(s.image,(q.frame%DATA.atlasCols)*w,Math.floor(q.frame/DATA.atlasCols)*h,w,h,0,0,w,h);c.restore();
  s.frame=q.frame;s.flip=q.flip;
 }
 s.node.dataset.nativeFrame=String(q.frame);s.node.dataset.task=q.task;s.node.dataset.lato=q.side;s.node.dataset.ready='true';
 if(s.btn){const enabled=q.task==='banco'&&!s.cell.inert&&s.cell.getAttribute('aria-hidden')==='false';s.btn.disabled=!enabled;s.btn.tabIndex=enabled?0:-1;}
 s.task=q.task;
}
function active(s){return !ROOM.hidden&&!document.hidden&&s.cell.getAttribute('aria-hidden')==='false'&&STAGE?.dataset.dragging!=='true'&&STAGE?.dataset.arrival==='ready'&&s.ready&&!reduced.matches}
let raf=0;
function tick(now){
 raf=0;let animate=false;
 for(const s of staff.values()){
  if(!active(s)){s.last=null;continue;}
  animate=true;
  const step=s.last==null?0:Math.min(now-s.last,80);s.last=now;
  s.elapsed+=step;
  const next=frameAt(DATA,s.elapsed,s.idx,false,s.loops);
  // During an enclosed evolution the mechanic remains at an actual bench.
  // If an evolution begins mid-transit, finish the native gait on the back
  // aisle then loop the measured work action; no teleport or abrupt snap.
  if(s.cell.dataset.energized==='true'&&s.task==='banco'&&next.task!=='banco'){
   s.elapsed-=workMS;
  }
  paint(s);
 }
 if(animate&&raf===0)raf=requestAnimationFrame(tick);
}
function wake(){if(!raf&&[...staff.values()].some(active))raf=requestAnimationFrame(tick);}
function sync(){
 for(const cell of ROOM.querySelectorAll('.bay-cell')){
  const p=profile(cell),old=staff.get(cell);
  if(!p)continue;
  if(!old||old.p!==p){old?.node.remove();make(cell,p);}
  else{resize(old);paint(old);}
 }
 wake();
}
let queued=false;function schedule(){if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;sync()})}}
const observer=new MutationObserver(schedule);
observer.observe(ROOM,{subtree:true,attributes:true,attributeFilter:['hidden','aria-hidden','data-element','data-energized','data-dragging','data-arrival']});
const ro=new ResizeObserver(schedule);ro.observe(STAGE);
document.addEventListener('visibilitychange',schedule);reduced.addEventListener('change',schedule);
window.addEventListener('pagehide',()=>{observer.disconnect();ro.disconnect();cancelAnimationFrame(raf)},{once:true});
sync();
