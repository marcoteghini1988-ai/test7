/** Full native credit room route from CF234. Motion samples are actual
 * user-supplied Gemini video pixels stripped of scenery, not whole-room
 * video, generated limbs or a 3D rig. The game owns location and economy. */
const base=new URL('./',import.meta.url),clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const W=240,H=320,AX=120,AY=308,FLOOR=.148,UPPER=.074;
const make=(d,t,c)=>Object.assign(d.createElement(t),{className:c});
const style=(n,o)=>Object.assign(n.style,o);
let textures;
async function img(url){let i=new Image();i.decoding='async';i.src=url.href;await i.decode();return i;}
function assets(){return textures||(textures=(async()=>{let r=await fetch(new URL('motion/motion.json',base));if(!r.ok)throw Error('Motion assets unavailable');let a=await r.json();await Promise.all(Object.keys(a).filter(k=>k!=='cart').map(async key=>{a[key].images=await Promise.all(a[key].pages.map(p=>img(new URL('motion/'+p,base))));}));return a;})());}
const pos=(x,y=.783,zone='floor',dir=-1,visible=true)=>({x,y,zone,dir,visible});
const floor=(x,y=.783,dir=-1,visible=true)=>pos(x,y,'floor',dir,visible);
const upper=(x,visible=true)=>pos(x,.474,'upper',-1,visible);
const slotCenters=[.199,.402,.602,.806];const target=slot=>floor(Math.min(.930,slotCenters[clamp(slot|0,0,3)]+.096),.758,-1);
const same=(a,b)=>a.zone===b.zone&&Math.abs(a.x-b.x)<.006&&Math.abs(a.y-b.y)<.006;
const sample=(ctx,track,idx,mirror=false)=>{idx=clamp(Math.floor(idx),0,track.count-1);let n=track.cols*track.rows,s=idx%n;ctx.clearRect(0,0,W,H);ctx.save();if(mirror){ctx.translate(W,0);ctx.scale(-1,1);}ctx.drawImage(track.images[Math.floor(idx/n)],(s%track.cols)*track.width,Math.floor(s/track.cols)*track.height,track.width,track.height,0,0,W,H);ctx.restore();};
export function mountCrew({dialog,pane,seen,markSeen}){
 const doc=pane.ownerDocument,win=doc.defaultView,reduced=win.matchMedia('(prefers-reduced-motion: reduce)');
 const host=make(doc,'div','fc239-crew');style(host,{position:'absolute',inset:'0',pointerEvents:'none',overflow:'hidden',zIndex:'9'});host.setAttribute('aria-label','Tecnico della centrale');host.hidden=true;pane.append(host);
 const cart=make(doc,'img','fc247-cart');cart.src=new URL('motion/cart.webp',base).href;cart.alt='Carrello tecnico';cart.draggable=false;style(cart,{position:'absolute',objectFit:'contain',pointerEvents:'none',transform:'translate(-50%,-100%)',zIndex:'1'});host.append(cart);
 const actor=make(doc,'button','fc239-tech');actor.type='button';actor.dataset.crew='uno';actor.setAttribute('aria-label','Nadia Vale, tecnico dei depositi');style(actor,{position:'absolute',zIndex:'2',padding:'0',margin:'0',border:'0',boxShadow:'none',background:'transparent',borderRadius:'0',outline:'none',overflow:'visible',transform:`translate(-50%,-${AY/H*100}%)`,pointerEvents:'auto'});let c=make(doc,'canvas','fc239-figure');c.width=W;c.height=H;c.setAttribute('aria-hidden','true');style(c,{width:'100%',height:'100%',display:'block',pointerEvents:'none'});
 const shadow=make(doc,'span','fc239-shadow');style(shadow,{position:'absolute',left:'50%',top:AY/H*100+'%',width:'48%',height:'4.9%',transform:'translate(-50%,-45%)',borderRadius:'50%',background:'radial-gradient(ellipse,#17120f93 0%,#1b140c44 43%,transparent 73%)',pointerEvents:'none'});actor.append(shadow,c);host.append(actor);
 const rail=make(doc,'img','fc239-rail');rail.src=new URL('rail-mask.webp',base).href;rail.alt='';rail.draggable=false;style(rail,{position:'absolute',left:'26.953125%',top:'45.1822916667%',width:'46.58203125%',height:'3.3203125%',objectFit:'fill',pointerEvents:'none',zIndex:'10'});pane.append(rail);rail.hidden=true;
 const partial=make(doc,'img','fc239-pending-module');partial.src=new URL('../../../centrale/modulo-crediti.webp',base).href;partial.alt='';partial.draggable=false;style(partial,{position:'absolute',zIndex:'2',pointerEvents:'none',objectFit:'fill',display:'none',transform:'translate(-50%,-100%)'});pane.append(partial);
 const bubble=make(doc,'section','vt-resident-layer vt-centrale-dialogue');bubble.hidden=true;bubble.setAttribute('aria-label','Dialogo con un tecnico della centrale');
 const sheet=make(doc,'div','vt-resident-speech'),portrait=make(doc,'img','vt-resident-portrait'),copy=make(doc,'div','vt-resident-copy'),title=make(doc,'h3',''),line=make(doc,'p',''),close=make(doc,'button','vt-resident-next jade-key');portrait.alt='';portrait.src=new URL('nadia-portrait.webp',base).href;close.type='button';close.textContent='Continua';copy.append(title,line,close);sheet.append(portrait,copy);bubble.append(sheet);dialog.append(bubble);
 const ctx=c.getContext('2d',{alpha:true});let active=false,dead=false,ready=false,raf=0,last=null,elapsed=0,motion=null,queue=[],current=null,age=0,p=floor(1.15,.790,-1),cx=1.009,openOnce=false,introPending=false,buildTarget=null,stage='ingresso',lastFrame=null;
 const speak=()=>{if(!active||!ready||!p.visible)return;title.textContent='Nadia Vale';line.textContent='Controllo i depositi dei Crediti Fulmine. Quando aggiungi un deposito nuovo mi occupo del montaggio.';bubble.hidden=false;markSeen?.();introPending=false;};
 const silence=()=>{bubble.hidden=true;last=null;};
 close.addEventListener('click',silence);actor.addEventListener('click',speak);
 const state=()=>{let level=clamp(Number(pane.dataset.miglioramento)||0,0,3),building=pane.hasAttribute('data-in-lavorazione'),loading=pane.hasAttribute('data-caricamento');return{level,building,loading,slot:building?Math.min(3,level+1):loading?level:null}};
 function syncPartial(s){let props=[...pane.querySelectorAll('.fc-prop')],n=props[Math.min(3,s.level+1)];if(s.building&&n&&s.level<3){let progress=clamp(Number(pane.dataset.cf75Progress)||0);for(let[k,v]of[['left','--x'],['top','--y'],['width','--w'],['height','--h']])partial.style[k]=n.style.getPropertyValue(v);partial.style.clipPath=`inset(${Math.round((1-(.34+.63*progress))*100)}% 0 0 0)`;partial.style.display='block';}else partial.style.display='none';}
 function resize(){let b=pane.getBoundingClientRect(),hh=b.height*(p.zone==='upper'?UPPER:FLOOR)*H/293;style(actor,{width:hh*W/H+'px',height:hh+'px'});const ch=.0814*b.height;style(cart,{height:ch+'px',width:ch*450/308+'px'});}
 const ro=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;ro?.observe(pane);
 const add=(to,clip,ms,extra={})=>queue.push({to,clip,ms,...extra});
 const idle=(ms,clip='idle',extra={})=>add(null,clip,ms,extra);
 const snap=(to,ms)=>add(to,null,ms,{snap:true});
 // Whole-body loops are sampled at a cadence derived from source stride at
 // native scale. Horizontal travel is continuous and never taken from the
 // generator's increasing character size or invented scenery.
 const stride={west:.08014,east:.06491,upper:.03479,return:.06209};
 function walk(to,clip,from=p){let dist=Math.abs(to.x-from.x),track=motion[clip],cycles=Math.max(1,Math.round(dist/stride[clip]));let ms=cycles*track.count/24*1000;add(to,clip,ms,{cycles,mirror:false});}
 function approach(to,from=p){if(!same(to,from))add(to,'approach',motion.approach.count/24*1000,{mirror:false});}
 function departDepth(to){add(to,'pivot',900,{mirror:false});}
 function work(slot,construction=false){stage=construction?'costruzione':'deposito';buildTarget=construction?slot:null;let q=target(slot);if(!same(p,q))goWork(q);add(q,'work',motion.work.count/24*1000,{work:true,slot});}
 function goWork(q){
  if(p.zone==='upper'){let edge=.19;if(p.x>edge+.003)walk(upper(edge), 'upper',p);snap(upper(edge,false),2600);snap(floor(-.15,.783,1),1);let from=floor(-.15,.783,1);walk(floor(q.x,.783,1),'return',from);approach(q,floor(q.x,.783,from.dir));return;}
  let from={...p};if(!p.visible){from=floor(p.x<.5?-.15:1.15,.783,p.x<.5?1:-1);snap(from,1);}
  let dir=q.x>=from.x?1:-1;let y=(Math.min(from.x,q.x)<.726&&Math.max(from.x,q.x)>.526)?.772:.783;let lane=floor(from.x,y,dir);if(Math.abs(from.y-y)>.010)add(lane,'pivot',850,{mirror:dir<0});
  if(Math.abs(q.x-lane.x)>.015)walk(floor(q.x,y,dir),dir>0?'return':'west',lane);
  approach(q,floor(q.x,y,dir));
 }
 function entrance(){
  stage='ingresso';queue=[];current=null;age=0;p=floor(1.15,.790,-1);cx=1.009;
  // Same-source torso and actual step pixels, separated below the hands;
  // repeated complete step phase, then original push/release frames.
  // No drawn limb or generated foot pose.
  add(floor(.790,.790,-1),'push',4*motion.push.count/24*1000,{push:true,cycles:4});
  add(floor(.767,.790,-1),'pushFinish',motion.pushFinish.count/24*1000,{push:true});
  idle(790,'release',{release:true});idle(260,'idle',{intro:true});
  let q=target(state().slot??state().level),dir=q.x>=.767?1:-1;
  // First make a small step into the lane behind the parked cart. Only
  // afterwards traverse horizontally, with the cart in front of the feet.
  add(floor(.767,.772,dir),'pivot',750,{mirror:dir<0});
  if(Math.abs(.767-q.x)>.015)walk(floor(q.x,.772,dir),dir>0?'return':'west',floor(.767,.772,dir));
  approach(q,floor(q.x,.772,dir));add(q,'work',motion.work.count/24*1000,{work:true,slot:state().level});
 }
 function routine(){
  let s=state(),q=target(s.level);stage='turno';buildTarget=null;
  if(!same(p,q)){goWork(q);add(q,'work',motion.work.count/24*1000,{work:true,slot:s.level});return;}
  // Work, exit through the right passage, transit unseen, visible upper
  // right-to-left traversal, transit unseen, enter through the left passage.
  departDepth(floor(q.x,.772,1));
  let lane=floor(q.x,.772,1);if(Math.abs(.774-q.x)>.012)walk(floor(.774,.772,.774>=q.x?1:-1),.774>=q.x?'east':'west',lane);
  idle(500,'returnStop');
  walk(floor(1.15,.783,1),'east',floor(.774,.772,1));
  snap(floor(1.15,.783,1,false),2300);
  snap(upper(.81,false),1);snap(upper(.81,true),1);
  walk(upper(.19,true),'upper',upper(.81,true));snap(upper(.19,false),2600);
  snap(floor(-.15,.783,1,true),1);walk(floor(.295,.783,1),'return',floor(-.15,.783,1,true));
  add(floor(.295,.783,-1),'pivot',900,{reverse:true});
  approach(target(0),floor(.295,.783,-1));add(target(0),'work',motion.work.count/24*1000,{work:true,slot:0});
  if(!same(target(0),q)){
    departDepth(floor(.295,.785,1));walk(floor(q.x,.785,1),'return',floor(.295,.785,1));approach(q,floor(q.x,.785,1));add(q,'work',motion.work.count/24*1000,{work:true,slot:s.level});
  }
 }
 function paint(step,t){
  const show=p.visible&&active;actor.style.visibility=show?'visible':'hidden';actor.style.pointerEvents=show?'auto':'none';style(actor,{left:p.x*100+'%',top:p.y*100+'%'});actor.dataset.anchor=p.x.toFixed(5)+','+p.y.toFixed(5);actor.dataset.orientation=p.dir<0?'sinistra':'destra';actor.dataset.visible=String(show);actor.dataset.zone=p.zone;actor.dataset.deposit=step?.slot!==undefined?String(step.slot+1):'';style(cart,{left:cx*100+'%',top:'79%',zIndex:p.zone==='floor'&&p.y<.782?'3':'1'});cart.dataset.x=cx.toFixed(5);rail.hidden=!active;resize();
  let idx=0,key=step?.clip||'idle';const track=motion[key]||motion.idle;
  if(step?.cycles)idx=Math.floor(t*step.cycles*track.count)%track.count;else idx=Math.min(track.count-1,Math.floor(t*track.count));
  if(step?.reverse)idx=track.count-1-idx;
  const mirror=step?.mirror===true;
  let tag=key+'-'+idx+'-'+mirror;if(show&&tag!==lastFrame){sample(ctx,track,idx,mirror);lastFrame=tag;}
  pane.dataset.r247Phase=key;pane.dataset.r247Stage=stage;pane.dataset.r247Frame=String(idx);pane.dataset.r247Source=track.source;pane.dataset.r247Zone=p.zone;pane.dataset.r247Shown=String(show);pane.dataset.r247Building=String(state().building);pane.dataset.r247Level=String(state().level);pane.dataset.r247Target=String(buildTarget===null?'':buildTarget+1);
 }
 function tick(now){
  raf=0;if(!active||!ready||dead)return;
  if(doc.hidden||!bubble.hidden){last=null;raf=win.requestAnimationFrame(tick);return;}
  const dt=last===null?0:Math.min(100,Math.max(0,now-last));last=now;
  let s=state();syncPartial(s);
  // Finish current segment safely. Reroute at its next natural boundary
  // instead of teleporting or changing feet while the user upgrades.
  if(!current){
   if(stage!=='ingresso'&&s.slot!==null&&s.slot!==buildTarget){queue=[];work(s.slot,true);}
   else if(stage==='costruzione'&&s.slot===null){queue=[];buildTarget=null;work(s.level,false);}
   else if(!queue.length){if(s.slot!==null){queue=[];work(s.slot,true);}else if(stage==='ingresso'){stage='deposito';routine();}else routine();}
   if(queue.length){current={...queue.shift(),from:{...p}};age=0;if(current.snap)p={...current.to};if(current.intro&&introPending){paint(current,0);speak();raf=win.requestAnimationFrame(tick);return;}}
  }
  if(current){age+=dt;const t=clamp(age/Math.max(1,current.ms));let a=current.from,b=current.to||a;if(!current.snap)p={...b,x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};if(current.push)cx=p.x-.141;else if(current.release)cx=.626;
   paint(current,reduced.matches?0:t);if(t>=1){p={...b};if(current.work&&stage==='ingresso')stage='deposito';current=null;}
  }else paint(null,0);
  raf=win.requestAnimationFrame(tick);
 }
 function start(){if(!active||!ready||dead)return;host.hidden=false;rail.hidden=false;introPending=!seen?.();openOnce=true;entrance();syncPartial(state());paint({clip:'push'},0);last=null;if(!raf)raf=win.requestAnimationFrame(tick);}
 let observer=new MutationObserver(()=>{if(active&&ready)syncPartial(state());});observer.observe(pane,{attributes:true,attributeFilter:['data-miglioramento','data-in-lavorazione','data-caricamento','data-cf75-progress']});
 const loaded=Promise.all([assets(),cart.decode(),rail.decode(),partial.decode()]).then(([a])=>{if(dead)return;motion=a;ready=true;pane.dataset.r239Ready='true';pane.dataset.r247Ready='true';pane.dataset.r239Model='gemini-five-source-24fps';start();}).catch(e=>{pane.dataset.r247Error=String(e);console.error('Tecnico video R247',e);});
 return{update(on){if(dead||active===on)return;active=on;if(on)start();else{silence();host.hidden=true;rail.hidden=true;partial.style.display='none';win.cancelAnimationFrame(raf);raf=0;last=null;}},dispose(){dead=true;win.cancelAnimationFrame(raf);observer.disconnect();ro?.disconnect();host.remove();rail.remove();partial.remove();bubble.remove();delete pane.dataset.r247Ready;delete pane.dataset.r239Ready;},whenReady:()=>loaded};
}
