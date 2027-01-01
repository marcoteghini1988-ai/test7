/** Authored Meshy 3D rig, original baked motion, native deposit paths. No cart. */
const base=new URL('./',import.meta.url),clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const W=240,H=320,AX=120,AY=300,FLOOR=.148,UPPER=.074;
const WALK_SPEED=1;
const make=(d,t,c)=>Object.assign(d.createElement(t),{className:c});
const style=(n,o)=>Object.assign(n.style,o);
let textures;
const imgCache=new Map();
const pageURL=p=>new URL('motion/'+p,base);
function img(url){
 const key=url.href||url;
 if(!imgCache.has(key)){
  let pending=(async()=>{let i=new Image();i.decoding='async';i.src=key;await i.decode();return i;})();
  imgCache.set(key,pending);pending.catch(()=>{if(imgCache.get(key)===pending)imgCache.delete(key);});
 }
 return imgCache.get(key);
}
function assets(){return textures||(textures=(async()=>{let r=await fetch(new URL('motion/motion.json',base));if(!r.ok)throw Error('Motion assets unavailable');return r.json();})());}
function loadTrack(a,k){
 let t=a[k];if(!t)return Promise.resolve(null);if(t.images)return Promise.resolve(t);
 if(!t.loading)t.loading=Promise.all(t.pages.map(p=>img(pageURL(p)))).then(images=>{t.images=images;return t;}).catch(e=>{delete t.loading;throw e;});
 return t.loading;
}
function prewarm(a,keys){for(let k of new Set(keys.filter(Boolean)))loadTrack(a,k).catch(e=>console.warn('Motion decode',k,e));}
// Keep current/next motion atlases and maintenance, not all 85 decoded sheets.
function trimTracks(a,keys){
 const keep=new Set(keys.filter(Boolean)),urls=new Set();
 for(const [k,t] of Object.entries(a)){
  if(keep.has(k)||(t.loading&&!t.images)){for(const p of t.pages){const u=pageURL(p);urls.add(u.href||u);}}
  else {delete t.images;delete t.loading;}
 }
 for(const k of imgCache.keys())if(!urls.has(k))imgCache.delete(k);
}
const pos=(x,y=.770,zone='floor',dir=-1,visible=true)=>({x,y,zone,dir,visible});
const floor=(x,y=.770,dir=-1,visible=true)=>pos(x,y,'floor',dir,visible);
const upper=(x,visible=true)=>pos(x,.474,'upper',-1,visible);
const slotCenters=[.199,.402,.602,.806];const target=slot=>floor(slotCenters[clamp(slot|0,0,3)]+.019,.770,-1);
const same=(a,b)=>a.zone===b.zone&&Math.abs(a.x-b.x)<.006&&Math.abs(a.y-b.y)<.006;
function sample(ctx,track,idx){
 idx=clamp(Math.floor(idx),0,track.count-1);let n=track.cols*track.rows,s=idx%n,sx=(s%track.cols)*track.width,sy=Math.floor(s/track.cols)*track.height;
 const page=track.images[Math.floor(idx/n)],w=track.width,h=track.height;
 ctx.clearRect(0,0,W,H);ctx.drawImage(page,sx,sy,w,h,0,0,W,H);
}
export function mountCrew({dialog,pane,seen,markSeen}){
 const doc=pane.ownerDocument,win=doc.defaultView,reduced=win.matchMedia('(prefers-reduced-motion: reduce)');
 const host=make(doc,'div','fc239-crew');style(host,{position:'absolute',inset:'0',pointerEvents:'none',overflow:'hidden',zIndex:'9'});host.setAttribute('aria-label','Tecnico della centrale');host.hidden=true;pane.append(host);
 const actor=make(doc,'button','fc239-tech');actor.type='button';actor.dataset.crew='uno';actor.setAttribute('aria-label','Nadia Vale, tecnico dei depositi');style(actor,{position:'absolute',zIndex:'2',padding:'0',margin:'0',border:'0',boxShadow:'none',background:'transparent',borderRadius:'0',outline:'none',overflow:'visible',transform:`translate(-50%,-${AY/H*100}%)`,pointerEvents:'auto'});let c=make(doc,'canvas','fc239-figure');c.width=W;c.height=H;c.setAttribute('aria-hidden','true');style(c,{width:'100%',height:'100%',display:'block',pointerEvents:'none'});
 const shadow=make(doc,'span','fc239-shadow');style(shadow,{position:'absolute',left:'50%',top:AY/H*100+'%',width:'48%',height:'4.9%',transform:'translate(-50%,-45%)',borderRadius:'50%',background:'radial-gradient(ellipse,#17120f93 0%,#1b140c44 43%,transparent 73%)',pointerEvents:'none'});actor.append(shadow,c);host.append(actor);
 const rail=make(doc,'img','fc239-rail');rail.src=new URL('rail-mask.webp',base).href;rail.alt='';rail.draggable=false;style(rail,{position:'absolute',left:'26.953125%',top:'45.1822916667%',width:'46.58203125%',height:'3.3203125%',objectFit:'fill',pointerEvents:'none',zIndex:'10'});pane.append(rail);rail.hidden=true;
 const partial=make(doc,'img','fc239-pending-module');partial.src=new URL('../../../centrale/modulo-crediti.webp',base).href;partial.alt='';partial.draggable=false;style(partial,{position:'absolute',zIndex:'2',pointerEvents:'none',objectFit:'fill',display:'none',transform:'translate(-50%,-100%)'});pane.append(partial);
 const bubble=make(doc,'section','vt-resident-layer vt-centrale-dialogue');bubble.hidden=true;bubble.setAttribute('aria-label','Dialogo con un tecnico della centrale');
 const sheet=make(doc,'div','vt-resident-speech'),portrait=make(doc,'img','vt-resident-portrait'),copy=make(doc,'div','vt-resident-copy'),title=make(doc,'h3',''),line=make(doc,'p',''),close=make(doc,'button','vt-resident-next jade-key');portrait.alt='';portrait.src=new URL('nadia-portrait.webp',base).href;close.type='button';close.textContent='Continua';copy.append(title,line,close);sheet.append(portrait,copy);bubble.append(sheet);dialog.append(bubble);
 const ctx=c.getContext('2d',{alpha:true});let active=false,dead=false,ready=false,raf=0,last=null,elapsed=0,motion=null,queue=[],current=null,age=0,p=floor(1.15,.770,-1),openOnce=false,introPending=false,buildTarget=null,stage='ingresso',lastFrame=null,lastFootLock=null;
 const speak=()=>{if(!active||!ready||!p.visible)return;title.textContent='Nadia Vale';line.textContent='Controllo i depositi dei Crediti Fulmine. Quando aggiungi un deposito nuovo mi occupo del montaggio.';bubble.hidden=false;markSeen?.();introPending=false;};
 const silence=()=>{bubble.hidden=true;last=null;};
 close.addEventListener('click',silence);actor.addEventListener('click',speak);
 const state=()=>{let level=clamp(Number(pane.dataset.miglioramento)||0,0,3),building=pane.hasAttribute('data-in-lavorazione'),loading=pane.hasAttribute('data-caricamento');return{level,building,loading,slot:building?Math.min(3,level+1):null}};
 function syncPartial(s){let props=[...pane.querySelectorAll('.fc-prop')],n=props[Math.min(3,s.level+1)];if(s.building&&n&&s.level<3){let progress=clamp(Number(pane.dataset.cf75Progress)||0);for(let[k,v]of[['left','--x'],['top','--y'],['width','--w'],['height','--h']])partial.style[k]=n.style.getPropertyValue(v);partial.style.clipPath=`inset(${Math.round((1-(.34+.63*progress))*100)}% 0 0 0)`;partial.style.display='block';}else partial.style.display='none';}
 function resize(){let b=pane.getBoundingClientRect(),hh=b.height*(p.zone==='upper'?UPPER:FLOOR)*H/293;style(actor,{width:hh*W/H+'px',height:hh+'px'});}
 const ro=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;ro?.observe(pane);
 const add=(to,clip,ms,extra={})=>queue.push({to,clip,ms,...extra});
 const idle=(ms,clip='idleBack',extra={})=>add(null,clip,ms,extra);
 const snap=(to,ms)=>add(to,null,ms,{snap:true});
 const dur=clip=>motion[clip].count/motion[clip].fps*1000;
 let poseKind='west';
 // Root motion is measured at the visible supporting sole in the source
 // gait (pixels per stride), not inferred from a generic travel speed.
 // The same calibration is used at both scales of the actual room.
 function spriteUnit(zone){let b=pane.getBoundingClientRect();return b.height/b.width*(zone==='upper'?UPPER:FLOOR)*H/(293*240);}
 function walk(to,clip,from=p){
   let dist=Math.abs(to.x-from.x),track=motion[clip],unit=spriteUnit(from.zone),full=track.stridePx*unit,best=null;
   const suffixes=['','Quarter','37','Short','55','62','68','75','88','94'];
   for(let n=0;n<=Math.ceil(dist/full)+1;n++)for(const suffix of suffixes){
     if(!n&&!suffix)continue;let partial=suffix?motion[clip+suffix].stridePx*unit:0;
     let distance=n*full+partial,error=Math.abs(dist/distance-1);
     if(!best||error<best.error-1e-8)best={n,suffix,distance,error};
   }
   // An unseen exit can finish at the natural footfall rather than stretching
   // the entire last stride. Any subsequent reposition happens offscreen.
   if(to.zone==='floor'&&to.x>=1.15&&from.x<to.x){const naturalX=from.x+best.distance;if(naturalX>=1.10&&naturalX<=1.28){to={...to,x:naturalX};dist=best.distance;}}
   let ratio=dist/best.distance,part=best.n*full/best.distance;
   if(best.n){let end=best.suffix?{...to,x:from.x+(to.x-from.x)*part,y:from.y+(to.y-from.y)*part}:to;add(end,clip,best.n*dur(clip)/WALK_SPEED,{cycles:best.n,pose:clip,groundRatio:ratio});}
   if(best.suffix)add(to,clip+best.suffix,dur(clip+best.suffix)/WALK_SPEED,{cycles:1,pose:clip,groundRatio:ratio});
   return best.suffix==='Short'?'Half':best.suffix;
 }
 function walkingProgress(step,t){
   let tr=step.clip&&motion[step.clip];
   if(t>=1)return 1;
   if(step.cycles&&tr?.rootMotion){
     const phase=t*step.cycles*tr.count,cycle=Math.floor(phase/tr.count),frame=Math.floor(phase%tr.count);
     // Keep the contact displacement tied to the exact displayed frame.
     return (cycle*tr.stridePx+tr.rootMotion[frame])/(step.cycles*tr.stridePx);
   }
   if(tr?.transitionRoot){let idx=Math.min(tr.count-1,Math.floor(t*tr.count));return tr.transitionRoot[idx];}
   return t;
 }
 function turnBack(q,dir,half=''){let clip=(dir>0?'turnR':'turnL')+(half||'');add(q,clip,dur(clip),{pose:'back',stationaryPivot:true});}
 function departure(from,dir){let clip=dir>0?'backEast':'backWest';let step={...from,dir};add(step,clip,dur(clip),{pose:dir>0?'east':'west',stationaryPivot:true});return step;}
 function work(slot,construction=false){stage=construction?'costruzione':'deposito';buildTarget=construction?slot:null;let q=target(slot);if(!same(p,q))goWork(q);add(q,'work',dur('work'),{work:true,slot,pose:'back'});}
 function goWork(q){
  if(p.zone==='upper'){
   if(p.x>.19+.003)walk(upper(.19),'west',p);
   snap(upper(.19,false),1300);snap(floor(-.15,.770,1,true),1);let half=walk(floor(q.x,.770,1),'east',floor(-.15,.770,1));turnBack(q,1,half);return;
  }
  let from={...p};if(!p.visible){from=floor(p.x<.5?-.15:1.15,.770,p.x<.5?1:-1);snap(from,1);}
  let dir=q.x>=from.x?1:-1, lane=from;
  if(poseKind==='back')lane=departure(from,dir);
  let half=false;
  if(Math.abs(q.x-lane.x)>.008)half=walk(floor(q.x,.770,dir),dir>0?'east':'west',lane);
  turnBack(q,dir,half);
 }
 function entrance(){
  stage='ingresso';queue=[];current=null;age=0;p=floor(1.15,.770,-1);poseKind='west';
  let q=target(state().slot??state().level);let half=walk(floor(q.x,.770,-1),'west',p);turnBack(q,-1,half);
  idle(200,'idleBack',{intro:true,pose:'back'});add(q,'work',dur('work'),{work:true,slot:state().slot??state().level,pose:'back'});
 }
 function routine(){
  let s=state(),q=target(s.level);stage='turno';buildTarget=null;
  if(!same(p,q)){goWork(q);add(q,'work',dur('work'),{work:true,slot:s.level,pose:'back'});return;}
  let lane=departure(q,1);walk(floor(1.15,.770,1),'east',lane);
  // Only while outside the frame do we move between room levels.
  snap(floor(1.15,.770,1,false),1400);snap(upper(.85,false),1);snap(upper(.85,true),1);
  walk(upper(.15,true),'west',upper(.85,true));snap(upper(.15,false),1600);
  snap(floor(-.15,.770,1,true),1);let half=walk(floor(q.x,.770,1),'east',floor(-.15,.770,1));turnBack(q,1,half);
  add(q,'work',dur('work'),{work:true,slot:s.level,pose:'back'});
 }
 function prepare(currentStep=null){
  const wanted=['idleBack','work',currentStep?.clip,...queue.slice(0,3).map(s=>s.clip)];
  if(currentStep?.work&&!queue.length)wanted.push('backEast','backWest','east','west');
  prewarm(motion,wanted);trimTracks(motion,wanted);pane.dataset.meshyAtlasHeld=String(imgCache.size);
 }
 function paint(step,t){
  const show=p.visible&&active;actor.style.visibility=show?'visible':'hidden';actor.style.pointerEvents=show?'auto':'none';style(actor,{left:p.x*100+'%',top:p.y*100+'%'});actor.dataset.anchor=p.x.toFixed(5)+','+p.y.toFixed(5);actor.dataset.orientation=p.dir<0?'sinistra':'destra';actor.dataset.visible=String(show);actor.dataset.zone=p.zone;actor.dataset.deposit=step?.slot!==undefined?String(step.slot+1):'';rail.hidden=!active;resize();
  let idx=0,key=step?.clip||'idleBack';const track=motion[key]||motion.idleBack;if(!track.images)return;
  if(step?.cycles)idx=t>=1?track.count-1:Math.floor(t*step.cycles*track.count)%track.count;else idx=Math.min(track.count-1,Math.floor(t*track.count));
  let tag=key+'-'+idx;if(show&&tag!==lastFrame){sample(ctx,track,idx);lastFrame=tag;}
  lastFootLock=null;pane.dataset.soleAdjustment='';pane.dataset.pivotStationary=String(!!step?.stationaryPivot);
  pane.dataset.walkContactScale=step?.groundRatio?.toFixed(4)||'';pane.dataset.r247Phase=key;pane.dataset.r247Stage=stage;pane.dataset.r247Frame=String(idx);pane.dataset.r247Source=track.source;pane.dataset.r247Zone=p.zone;pane.dataset.r247Shown=String(show);pane.dataset.r247Building=String(state().building);pane.dataset.r247Level=String(state().level);pane.dataset.r247Target=String(buildTarget===null?'':buildTarget+1);
 }
 function tick(now){
  raf=0;if(!active||!ready||dead)return;
  if(doc.hidden||!bubble.hidden){last=null;raf=win.requestAnimationFrame(tick);return;}
  const dt=last===null?0:Math.min(100,Math.max(0,now-last));last=now;
  let s=state();syncPartial(s);
  // Finish current segment safely. Reroute at its next natural boundary
  // instead of teleporting or changing feet while the user upgrades.
  if(!current){
   if(p.visible&&p.zone==='floor'&&poseKind==='back'&&s.slot!==null&&s.slot!==buildTarget&&stage!=='ingresso'){queue=[];work(s.slot,true);}
   else if(!queue.length){if(s.slot!==null){work(s.slot,true);}else if(stage==='costruzione'||stage==='ingresso'){buildTarget=null;work(s.level,false);}else routine();}
   if(queue.length){let next=queue[0];if(next.clip&&!motion[next.clip].images){loadTrack(motion,next.clip).then(()=>{last=null;}).catch(e=>{pane.dataset.r247Error=String(e)});raf=win.requestAnimationFrame(tick);return;}current={...queue.shift(),from:{...p},entryLock:lastFootLock};age=0;prepare(current);if(current.snap)p={...current.to};if(current.intro&&introPending){paint(current,0);speak();raf=win.requestAnimationFrame(tick);return;}}
  }
  if(current){age+=dt;const t=clamp(age/Math.max(1,current.ms));let a=current.from,b=current.to||a;if(!current.snap){if(current.stationaryPivot){p={...b,x:a.x,y:a.y};}else{let u=walkingProgress(current,t);p={...b,x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*t};}}
   paint(current,reduced.matches?0:t);if(t>=1){p={...b};if(current.pose)poseKind=current.pose;if(current.work&&stage==='ingresso')stage='deposito';current=null;}
  }else paint(null,0);
  raf=win.requestAnimationFrame(tick);
 }
 function start(){if(!active||!ready||dead)return;host.hidden=false;rail.hidden=false;introPending=!seen?.();openOnce=true;entrance();prepare({clip:'west'});syncPartial(state());paint({clip:'west'},0);last=null;if(!raf)raf=win.requestAnimationFrame(tick);}
 let observer=new MutationObserver(()=>{if(active&&ready)syncPartial(state());});observer.observe(pane,{attributes:true,attributeFilter:['data-miglioramento','data-in-lavorazione','data-caricamento','data-cf75-progress']});
 const loaded=Promise.all([assets().then(async a=>{await Promise.all(['west','idleBack'].map(k=>loadTrack(a,k)));return a;}),rail.decode(),partial.decode()]).then(([a])=>{if(dead)return;motion=a;ready=true;pane.dataset.r239Ready='true';pane.dataset.r247Ready='true';pane.dataset.r239Model='ACCAD-female-mocap-native-72fps-clavicle-aligned';start();}).catch(e=>{pane.dataset.r247Error=String(e);console.error('Tecnico Meshy',e);});
 return{update(on){if(dead||active===on)return;active=on;if(on)start();else{silence();host.hidden=true;rail.hidden=true;partial.style.display='none';win.cancelAnimationFrame(raf);raf=0;last=null;}},dispose(){dead=true;win.cancelAnimationFrame(raf);observer.disconnect();ro?.disconnect();host.remove();rail.remove();partial.remove();bubble.remove();if(motion){trimTracks(motion,[]);imgCache.clear();}delete pane.dataset.r247Ready;delete pane.dataset.r239Ready;},whenReady:()=>loaded};
}

