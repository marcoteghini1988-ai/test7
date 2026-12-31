/* R239 — technicians in the credit-deposit room. All figure pixels derive from
 * newly drawn 2.5D RGBA illustrations; no model, animation rig, WebGL or prior
 * character art. The room/economy own every state. The foot anchors never move. */
const base=new URL('./',import.meta.url),clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const W=360,H=620,AX=180,AY=604;
function make(doc,tag,cls){return Object.assign(doc.createElement(tag),{className:cls});}
function style(o,args){Object.assign(o.style,args);}
async function picture(file){const i=new Image();i.decoding='async';i.src=new URL(file,base).href;await i.decode();return i;}
const geminiRequested=win=>{try{return new URLSearchParams(win.top.location.search).get('geminiTrial')==='1'||new URLSearchParams(win.location.search).get('geminiTrial')==='1';}catch{return new URLSearchParams(win.location.search).get('geminiTrial')==='1';}};
let geminiTextures;
function geminiAssets(){return geminiTextures||(geminiTextures=(async()=>{const r=await fetch(new URL('gemini/trial.json',base));if(!r.ok)throw Error('Prova Gemini non disponibile');const m=await r.json();for(const key of ['ground','upper'])m[key].images=await Promise.all(m[key].pages.map(n=>picture('gemini/'+n)));return m;})());}
function geminiFrame(ctx,track,index,x,y,w,h){const n=clamp(index,0,track.count-1),per=track.cols*track.rows,slot=n%per;ctx.drawImage(track.images[Math.floor(n/per)],slot%track.cols*track.width,Math.floor(slot/track.cols)*track.height,track.width,track.height,x,y,w,h);}
let textures;
function loadCrew(){return textures||(textures=(async()=>{const res=await fetch(new URL('sprites.json',base));if(!res.ok)throw Error('Atlante dei tecnici non disponibile');const meta=await res.json();const parts=await Promise.all(meta.map(async a=>({...a,bodyImage:await picture(a.body),rearImage:a.rear?await picture(a.rear):null,armImages:await Promise.all(a.arms.map(async v=>({...v,image:await picture(v.file)})))})));return parts;})());}
export function mountCrew({dialog,pane,seen,markSeen}){
 const doc=pane.ownerDocument,win=doc.defaultView,reduced=win.matchMedia('(prefers-reduced-motion: reduce)');
 let active=false,dead=false,ready=false,raf=0,elapsed=0,last=0,openOnce=false,introTimer=0,clock=0,observer;
 const geminiOn=geminiRequested(win);let trial=null,trialStart=null,trialCanvas=null,trialCtx=null;
 const positions=[{id:'uno',x:.3005,y:.772,h:.172,label:'Nadia Vale, tecnico dei depositi 1 e 2',name:'Nadia Vale',line:'Controllo il primo deposito. Quando avvii il miglioramento del secondo, lavoro dall’altro lato senza abbandonare questa postazione.'},{id:'due',x:.704,y:.772,h:.172,label:'Dario Venn, tecnico dei depositi 3 e 4',name:'Dario Venn',line:'Mi occupo del terzo e del quarto deposito quando vengono aggiunti.'},{id:'alto',x:.515,y:.473,h:.093,label:'Rhea Calder, controllo del reattore dal pianerottolo',name:'Rhea Calder',line:'Verifico i valori del reattore sul terminale diagnostico dal pianerottolo.'}];
 const host=make(doc,'div','fc239-crew');style(host,{position:'absolute',inset:'0',pointerEvents:'none',overflow:'hidden',zIndex:'9'});host.setAttribute('aria-label','Tecnici della centrale');host.hidden=true;pane.append(host);
 const crew=positions.map(cfg=>{const btn=make(doc,'button','fc239-tech');btn.type='button';btn.dataset.crew=cfg.id;btn.setAttribute('aria-label',cfg.label);style(btn,{position:'absolute',left:cfg.x*100+'%',top:cfg.y*100+'%',padding:'0',margin:'0',border:'0',background:'transparent',boxShadow:'none',borderRadius:'0',outline:'none',overflow:'visible',transform:`translate(-50%,-${AY/H*100}%)`,width:'0px',height:'0px',pointerEvents:'auto'});const c=make(doc,'canvas','fc239-figure');c.width=W;c.height=H;c.setAttribute('aria-hidden','true');style(c,{width:'100%',height:'100%',display:'block',pointerEvents:'none'});
 const shadow=make(doc,'span','fc239-shadow');style(shadow,{position:'absolute',left:'50%',top:AY/H*100+'%',width:'48%',height:'4.9%',transform:'translate(-50%,-45%)',borderRadius:'50%',background:'radial-gradient(ellipse,#17120f93 0%,#1b140c44 43%,transparent 73%)',pointerEvents:'none'});btn.append(shadow,c);host.append(btn);return {cfg,btn,canvas:c,ctx:c.getContext('2d',{alpha:true}),direction:-1,target:-1,turn:null,visible:true,lastDraw:-1,asset:null};});
 const rail=make(doc,'img','fc239-rail');rail.src=new URL('rail-mask.webp',base).href;rail.alt='';rail.draggable=false;style(rail,{position:'absolute',left:'26.953125%',top:'45.1822916667%',width:'46.58203125%',height:'3.3203125%',objectFit:'fill',pointerEvents:'none',zIndex:'10'});pane.append(rail);rail.hidden=true;
 // Two genuinely recovered excerpts (not a fabricated complete route). The
 // ground clip contains original static feet; upper clip uses original scene
 // geometry and is behind the native rail. No whole-room video assets.
 if(geminiOn){
  trialCanvas=make(doc,'canvas','fc246-upper-trial');trialCanvas.setAttribute('aria-hidden','true');style(trialCanvas,{position:'absolute',pointerEvents:'none',zIndex:'9',display:'none'});pane.insertBefore(trialCanvas,rail);
  geminiAssets().then(m=>{if(dead)return;trial=m;const [x,y,w,h]=m.upper.rectPx;trialCanvas.width=m.upper.width;trialCanvas.height=m.upper.height;style(trialCanvas,{left:x/m.sceneWidth*100+'%',top:y/m.sceneHeight*100+'%',width:w/m.sceneWidth*100+'%',height:h/m.sceneHeight*100+'%'});trialCtx=trialCanvas.getContext('2d',{alpha:true});pane.dataset.geminiReady='true';}).catch(e=>{pane.dataset.geminiError=String(e);console.error('Prova Gemini',e);});
 }
 function resetGemini(){trialStart=null;for(const a of [crew[0],crew[2]]){a.btn.style.visibility='';a.btn.style.opacity='';a.btn.style.pointerEvents='auto';}if(trialCanvas)trialCanvas.style.display='none';delete pane.dataset.geminiPhase;delete pane.dataset.geminiFrame;}
 function drawGemini(){
  if(!trial||!trialCtx||!active||!ready||dead||reduced.matches){if(trialStart!==null)resetGemini();return;}
  if(trialStart===null)trialStart=clock;
  // A 0.667-second gesture, a brief distinct transition, and a 1.75-second
  // continuous upper-level excerpt. Hold endpoints, fade only between clips;
  // no invented displacement/cross-room walk, never draw Nadia twice.
  const t=(clock-trialStart)%4.8,g=crew[0],r=crew[2];let phase='pausa',idx=0;
  let groundOpacity=0,upperOpacity=0;
  if(t<1.45){
   phase='deposito';idx=Math.floor(Math.max(0,t-.17)*24);
   groundOpacity=t<.17?t/.17:t>1.17?(1.45-t)/.28:1;
   g.ctx.clearRect(0,0,W,H);geminiFrame(g.ctx,trial.ground,idx,0,0,W,H);
  }else if(t>=1.8&&t<4.2){
   phase='pianerottolo';let u=t-1.8;idx=Math.floor(Math.max(0,u-.15)*24);
   upperOpacity=u<.15?u/.15:u>1.97?(2.4-u)/.43:1;
   trialCtx.clearRect(0,0,trialCanvas.width,trialCanvas.height);geminiFrame(trialCtx,trial.upper,idx,0,0,trialCanvas.width,trialCanvas.height);
  }
  g.btn.style.opacity=String(clamp(groundOpacity));g.btn.style.visibility=groundOpacity>0?'visible':'hidden';g.btn.style.pointerEvents=groundOpacity>.6?'auto':'none';
  r.btn.style.visibility='hidden';r.btn.style.pointerEvents='none';
  trialCanvas.style.display=upperOpacity>0?'block':'none';trialCanvas.style.opacity=String(clamp(upperOpacity));
  pane.dataset.geminiPhase=phase;pane.dataset.geminiFrame=String(clamp(idx,0,phase==='pianerottolo'?trial.upper.count-1:trial.ground.count-1));
  g.btn.dataset.orientation='sinistra';pane.dataset.geminiSource='video-utente-24fps';
 }

 // A partly installed module comes from actual central art (not a generated prop).
 // It follows the real pending level/progress and never changes the economic state.
 const partial=make(doc,'img','fc239-pending-module');partial.src=new URL('../../../centrale/modulo-crediti.webp',base).href;partial.alt='';partial.draggable=false;style(partial,{position:'absolute',zIndex:'2',pointerEvents:'none',objectFit:'fill',display:'none',transform:'translate(-50%,-100%)'});pane.append(partial);
 const bubble=make(doc,'section','vt-resident-layer vt-centrale-dialogue');bubble.hidden=true;bubble.setAttribute('aria-label','Dialogo con un tecnico della centrale');
 const sheet=make(doc,'div','vt-resident-speech'),portrait=make(doc,'img','vt-resident-portrait'),copy=make(doc,'div','vt-resident-copy'),title=make(doc,'h3',''),line=make(doc,'p',''),close=make(doc,'button','vt-resident-next jade-key');portrait.alt='';close.type='button';close.textContent='Continua';copy.append(title,line,close);sheet.append(portrait,copy);bubble.append(sheet);dialog.append(bubble);
 function speak(a){if(!active||!ready||!a.visible)return;clearTimeout(introTimer);title.textContent=a.cfg.name;line.textContent=a.cfg.line;portrait.src=new URL(a.asset.portrait,base).href;bubble.setAttribute('aria-label','Dialogo con '+a.cfg.name);bubble.hidden=false;markSeen?.();}
 function silence(){bubble.hidden=true;}
 close.addEventListener('click',silence);crew.forEach(a=>a.btn.addEventListener('click',()=>speak(a)));
 function resize(){const b=pane.getBoundingClientRect();for(const a of crew){const hh=b.height*a.cfg.h;const ww=hh*W/H;style(a.btn,{width:ww+'px',height:hh+'px'});}}
 const ro=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;ro?.observe(pane);
 function state(){const level=clamp(Number(pane.dataset.miglioramento)||0,0,3),building=pane.hasAttribute('data-in-lavorazione'),target=building?Math.min(3,level+1):level;return {level,building,target};}
 function changeFace(a,direction,initial){a.target=direction;if(initial||reduced.matches){a.direction=direction;a.turn=null;}else if(a.direction!==direction){a.turn={start:elapsed,from:a.direction,to:direction};}else a.turn=null;}
 function syncPartial(s){const props=[...pane.querySelectorAll('.fc-prop')],n=props[s.target];if(s.building&&n&&s.level<3){const progress=clamp(Number(pane.dataset.cf75Progress)||0);for(const [k,v] of [['left','--x'],['top','--y'],['width','--w'],['height','--h']])partial.style[k]=n.style.getPropertyValue(v);partial.style.clipPath=`inset(${Math.round((1-(.34+.63*progress))*100)}% 0 0 0)`;partial.style.display='block';}else partial.style.display='none';}
 function sync(initial=false){if(!active||!ready||dead)return;const s=state();const second=s.level>=2||(s.level===1&&s.building);const desired=[s.target>=1?1:-1,s.target>=3?1:-1,-1];for(let i=0;i<crew.length;i++){const a=crew[i],show=i!==1||second; if(a.visible!==show){a.visible=show;a.btn.hidden=!show;changeFace(a,desired[i],true);}else if(initial||a.target!==desired[i])changeFace(a,desired[i],initial);a.btn.dataset.target=desired[i]<0?'sinistra':'destra';a.btn.dataset.deposit=i===0?(desired[i]<0?'1':'2'):i===1?(desired[i]<0?'3':'4'):'reattore';a.btn.dataset.visible=String(show);}
 pane.dataset.r239Level=String(s.level);pane.dataset.r239Building=String(s.building);pane.dataset.r239Second=String(second);pane.dataset.r239FirstTarget=String(desired[0]<0?1:2);pane.dataset.r239SecondTarget=String(desired[1]<0?3:4);syncPartial(s);}
 // The entire lower body remains bit-identical during work. The articulated
 // hands/tool are original rigid raster segments; only their elbow angles vary.
 function draw(a,t){const ctx=a.ctx,asset=a.asset;if(!a.visible||!asset)return;ctx.clearRect(0,0,W,H);let rear=false,dir=a.direction,turning=false,task=1;
 if(a.turn){const f=clamp((elapsed-a.turn.start)/.64);turning=true;
  if(f<.25){dir=a.turn.from;task=1-ease(f/.25);}
  else if(f<.68&&asset.rearImage){rear=true;task=0;}
  else{dir=a.turn.to;task=ease((f-.68)/.32);}
  if(f>=1){a.direction=a.turn.to;a.turn=null;turning=false;task=1;dir=a.direction;}
 }
 a.btn.dataset.orientation=rear?'retro':dir<0?'sinistra':'destra';a.btn.dataset.turning=String(turning);a.btn.dataset.anchor=a.cfg.x.toFixed(4)+','+a.cfg.y.toFixed(4);
 if(rear){ctx.drawImage(asset.rearImage,0,0);return;}
 ctx.save();if(dir===1){ctx.translate(2*AX,0);ctx.scale(-1,1);}
 ctx.drawImage(asset.bodyImage,0,0);
 const perform=reduced.matches?0:task;const phase=(t+asset.phase)%asset.tempo/asset.tempo;
 // Two brief tightening strokes followed by a rest; nothing changes the torso,
 // clothing color, legs, foot contact or character's location.
 const pulse=(phase<.51?Math.sin(phase/.51*Math.PI*2)*.72:Math.sin((phase-.51)/.49*Math.PI)*.17)*perform;
 const lift=Math.sin(phase*Math.PI*2+.4)*.26*perform;
 for(const arm of asset.armImages){ctx.save();ctx.translate(arm.px,arm.py);ctx.rotate((arm.angle*pulse+arm.secondary*lift)*Math.PI/180);ctx.drawImage(arm.image,arm.x-arm.px,arm.y-arm.py);ctx.restore();}
 ctx.restore();}
 function step(now){raf=0;if(!active||!ready||dead)return;if(doc.hidden){last=0;raf=win.requestAnimationFrame(step);return;}const dt=last?Math.min(.075,Math.max(0,(now-last)/1000)):0;last=now;elapsed+=dt;clock+=dt;for(const a of crew){if(a.visible){draw(a,clock);}}if(geminiOn)drawGemini();raf=win.requestAnimationFrame(step);}
 function start(){if(!active||!ready||dead)return;host.hidden=false;rail.hidden=false;trialStart=null;resize();sync(true);for(const a of crew){a.btn.hidden=!a.visible;draw(a,clock);}last=0;if(!raf)raf=win.requestAnimationFrame(step);if(!openOnce){openOnce=true;if(!seen?.())introTimer=win.setTimeout(()=>speak(crew[0]),450);}}
 observer=new MutationObserver(()=>sync(false));observer.observe(pane,{attributes:true,attributeFilter:['data-miglioramento','data-in-lavorazione','data-cf75-progress']});
 const assets=Promise.all([loadCrew(),rail.decode(),partial.decode()]).then(([a])=>{if(dead)return;for(let i=0;i<crew.length;i++)crew[i].asset=a[i];ready=true;pane.dataset.r239Ready='true';pane.dataset.r239Model='original-raster-2.5d';start();}).catch(e=>{if(!dead){pane.dataset.r239Error=String(e);console.error('Tecnici 2.5D R239',e);}});
 return {update(on){if(dead||active===on)return;active=on;if(on)start();else{clearTimeout(introTimer);silence();host.hidden=true;rail.hidden=true;if(geminiOn)resetGemini();partial.style.display='none';win.cancelAnimationFrame(raf);raf=0;last=0;}},dispose(){dead=true;clearTimeout(introTimer);win.cancelAnimationFrame(raf);observer.disconnect();ro?.disconnect();host.remove();trialCanvas?.remove();rail.remove();partial.remove();bubble.remove();delete pane.dataset.r239Ready;},whenReady:()=>assets};
}
