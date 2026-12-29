from pathlib import Path
R=Path(__file__).parent

def load(p): return (R/'base'/p).read_text()
def save(p,s):
 out=R/'candidate'/p;out.parent.mkdir(parents=True,exist_ok=True);out.write_text(s)
def rep(s,a,b):
 assert s.count(a)==1,(a[:120],s.count(a));return s.replace(a,b)
# Shared renderer: explicitly opt-in decorative visibility during a real journey;
# no interaction, claims, economy, receipts, or behavior of non-opt-in callers altered.
p='campagna/r156-fragment-rewards.mjs';s=load(p)
s=rep(s,"if(dead)return;const current=isActive();\n  if(!current&&!busy()&&!visible(cfg.host)","if(dead)return;const current=isActive();let retained=false;try{retained=!current&&!busy()&&!!cfg.retainDuringTravel?.();}catch{}\n  if(!current&&!retained&&!busy()&&!visible(cfg.host)")
s=rep(s,"const show=current&&ready;layer.hidden=!show;\n  if(show)layer.dataset.r156FragmentRewards=city;else delete layer.dataset.r156FragmentRewards;\n  chests.forEach((b,i)=>{b.dataset.open=String(opened[i]);b.disabled=!show||busy();});\n  pack.hidden=!show||!packReady||!!overlay||working||receiving;pack.disabled=pack.hidden;position();", "const show=(current||retained)&&ready;layer.hidden=!show;\n  if(current&&ready)layer.dataset.r156FragmentRewards=city;else delete layer.dataset.r156FragmentRewards;\n  if(retained&&ready)layer.dataset.r176Retained='true';else delete layer.dataset.r176Retained;\n  chests.forEach((b,i)=>{b.dataset.open=String(opened[i]);b.disabled=!current||!ready||busy();});\n  pack.hidden=!show||!packReady||!!overlay||working||receiving;pack.disabled=!current||pack.hidden;position();")
s=rep(s,"Promise.all([styles(),...chests.map((_,i)=>getAtlas(i))]).then(([,a,b])=>{if(dead)return;decoded[0]=a;decoded[1]=b;for(let i=0;i<2;i++)paint(canvases[i],decoded[i],0);ready=true;position();refresh();}).catch(()=>{if(!dead){layer.dataset.r156AssetError='true';refresh();}});", "const visualReady=Promise.all([styles(),...chests.map((_,i)=>getAtlas(i))]).then(([,a,b])=>{if(dead)return false;decoded[0]=a;decoded[1]=b;for(let i=0;i<2;i++)paint(canvases[i],decoded[i],0);ready=true;position();refresh();return true;}).catch(()=>{if(!dead){layer.dataset.r156AssetError='true';refresh();}return false;});")
s=rep(s,"const api=Object.freeze({refresh,dispose,busy,rebind,reset});return api;", "const api=Object.freeze({refresh,dispose,busy,rebind,reset,whenReady:()=>visualReady});return api;")
s+= '''\n/* R176: registered camera art only. Native reward state remains the sole authority. */
export async function prepareFragmentRewardArt(city){const [,a,b]=await Promise.all([styles(),fragmentChestAtlas(city,0),fragmentChestAtlas(city,1)]);return [a,b];}
export function captureRegisteredLanding(background,root,selectors,matchViewport=false){
 const rect=root.getBoundingClientRect(),scale=Math.min(2.2,1100/Math.max(1,rect.width),1800/Math.max(1,rect.height)),W=matchViewport?Math.round(rect.width*scale):background.naturalWidth,H=matchViewport?Math.round(rect.height*scale):background.naturalHeight,c=document.createElement('canvas');c.width=W;c.height=H;
 if(!W||!H||!rect.width||!rect.height)throw Error('Landing art not ready');const g=c.getContext('2d');g.drawImage(background,0,0,W,H);const poses=[];
 for(const n of root.querySelectorAll(selectors)){if(n.closest('[hidden]'))continue;const r=n.getBoundingClientRect();if(!r.width||!r.height)continue;const cs=getComputedStyle(n),tag=n.tagName;let x=(r.left-rect.left)*W/rect.width,y=(r.top-rect.top)*H/rect.height,w=r.width*W/rect.width,h=r.height*H/rect.height;
  if(tag==='CANVAS'||tag==='IMG'){const iw=n.naturalWidth||n.width,ih=n.naturalHeight||n.height;if(!iw||!ih)continue;
   if(tag==='IMG'&&cs.objectFit==='contain'){const z=Math.min(r.width/iw,r.height/ih),nw=iw*z*W/rect.width,nh=ih*z*H/rect.height;const pos=cs.objectPosition.split(' '),ax=parseFloat(pos[0])/100,ay=parseFloat(pos[1])/100;x+=(w-nw)*(Number.isFinite(ax)?ax:.5);y+=(h-nh)*(Number.isFinite(ay)?ay:.5);w=nw;h=nh;}
   g.save();g.globalAlpha=Math.min(1,Math.max(0,Number(cs.opacity)||0));if(tag==='CANVAS'){g.shadowColor='#17121388';g.shadowBlur=W*.004;g.shadowOffsetY=H*.002;}g.drawImage(n,x,y,w,h);g.restore();poses.push(tag==='CANVAS'?n.dataset.frame||n.dataset.progress||'canvas':'img');
  }else if(n.textContent.trim()){g.save();g.font=cs.fontWeight+' '+(parseFloat(cs.fontSize)*H/rect.height)+'px '+cs.fontFamily;g.fillStyle=cs.color;g.textAlign='center';g.textBaseline='middle';g.shadowColor='#1b1210';g.shadowBlur=W*.004;g.fillText(n.textContent.trim(),x+w/2,y+h/2);g.restore();poses.push('letter');}
 }
 c.dataset.r176Pose=poses.join(',');return c;
}
export async function registeredLandingImage(canvas){const im=new Image();im.dataset.r176Pose=canvas.dataset.r176Pose||'';im.src=canvas.toDataURL('image/png');await im.decode();return im;}
'''
save(p,s)
# Separate source/destination landing containers: preserve props during noninteractive travel.
for city,p,rv,prefix in [('ombra','campagna/custode-ombra/custode.js','fragmentRewards','oc'),('metallo','campagna/cantiere-metallo/cantiere.js','fragmentRewards','mc'),('fuoco','campagna/cantiere-fuoco/cantiere.js','rewards','fc'),('gravita','campagna/cantiere-masse-erranti/scene.js','rewards','gvcs'),('ghiaccio','campagna/ghiaccio-interni/salvage/scene.js','fragmentRewards','iturb')]:
 s=load(p)
 if city=='ombra':
  s=rep(s,"void import(new URL('../../r156-fragment-rewards.mjs',base).href).then(m=>{if(d.isConnected){fragmentRewards=m.mountFragmentRewards(","const r176RewardReady=import(new URL('../../r156-fragment-rewards.mjs',base).href).then(m=>{if(d.isConnected){fragmentRewards=m.mountFragmentRewards(")
  s=rep(s,"active:()=>mode==='lower'&&s.unlocked&&!panelMode});fragmentRewards?.refresh();}}).catch(console.warn);", "active:()=>mode==='lower'&&s.unlocked&&!panelMode&&!d.dataset.boarding,retainDuringTravel:()=>mode==='moving'||!!d.dataset.boarding});fragmentRewards?.refresh();return fragmentRewards.whenReady();}}).catch(()=>false);")
 elif city in ('metallo','ghiaccio'):
  rel='../../../' if city=='ghiaccio' else '../../';s=rep(s,f"void import(new URL('{rel}r156-fragment-rewards.mjs',base).href).then(m=>{{",f"const r176RewardReady=import(new URL('{rel}r156-fragment-rewards.mjs',base).href).then(m=>{{")
  s=rep(s,"active:()=>mode==='lower'&&s.unlocked&&!panelMode&&!d.dataset.boarding});", "active:()=>mode==='lower'&&s.unlocked&&!panelMode&&!d.dataset.boarding,retainDuringTravel:()=>mode==='moving'||!!d.dataset.boarding});")
  s=rep(s,"fragmentRewards.refresh();\n }).catch(e=>console.warn('R156 "+city+" reward scene not ready',e));", "fragmentRewards.refresh();return fragmentRewards.whenReady();\n }).catch(e=>{console.warn('R156 "+city+" reward scene not ready',e);return false;});")
 else:
  s=rep(s,"import(new URL('../../r156-fragment-rewards.mjs',base)).then(({mountFragmentRewards})=>{", "const r176RewardReady=import(new URL('../../r156-fragment-rewards.mjs',base)).then(({mountFragmentRewards})=>{")
  s=rep(s,"active:activeRewards});rewards.refresh();}).catch(error=>console.error('R156 "+city+"',error));", "active:activeRewards,retainDuringTravel:()=>mode==='moving'||!!d.dataset.boarding});rewards.refresh();return rewards.whenReady();}).catch(error=>{console.error('R156 "+city+"',error);return false;});")
 if city in ('ombra','metallo'):
  s=rep(s,"function travel(target){\n  if(","async function travel(target){\n  if(")
  guard="mode==='moving'||target===mode"+("||fragmentRewards?.busy()" if city=='ombra' else "")+")return;\n  const from=mode";s=rep(s,guard,guard.split(")return;")[0]+"||d.dataset.boarding)return;\n  d.dataset.boarding='true';update();if(!await r176RewardReady||!d.isConnected){delete d.dataset.boarding;if(d.isConnected){update();message('I forzieri non sono ancora pronti. Riprova.');}return;}\n  const from=mode")
  can="can=!panelMode&&!chestAnimating&&mode!=='moving'" if city=='ombra' else "can=!panelMode&&mode!=='moving'"
  s=rep(s,can,can.replace("&&mode", "&&!d.dataset.boarding&&mode"))
  s=rep(s,"exit.disabled=!upstairs;footer.hidden=", "exit.disabled=!upstairs||!!d.dataset.boarding;footer.hidden=")
  s=rep(s,"delete d.dataset.rideProgress;mode=target;update();", "delete d.dataset.rideProgress;delete d.dataset.boarding;mode=target;update();")
  if city=='ombra':s=rep(s,"if(mode!=='upper'||panelMode||chestAnimating||fragmentRewards?.busy())return;", "if(mode!=='upper'||panelMode||chestAnimating||d.dataset.boarding||fragmentRewards?.busy())return;")
  else:s=rep(s,"if(mode!=='upper'||panelMode)return;clearTimeout(timer);", "if(mode!=='upper'||panelMode||d.dataset.boarding)return;clearTimeout(timer);")
 elif city in ('fuoco','gravita'):
  # The existing guard handles boarding; ensure visible late-loaded props before movement commits.
  s=rep(s,"d.dataset.boarding='true';\n  const from=mode", "d.dataset.boarding='true';update();if(!await r176RewardReady||!d.isConnected){delete d.dataset.boarding;if(d.isConnected){update();message('I forzieri non sono ancora pronti. Riprova.');}return;}\n  const from=mode")
  if city=='fuoco':
   s=rep(s,"can=!panelMode&&mode!=='moving'", "can=!panelMode&&!d.dataset.boarding&&mode!=='moving'")
   s=rep(s,"exit.disabled=!upstairs;footer.hidden=", "exit.disabled=!upstairs||!!d.dataset.boarding;footer.hidden=")
 if city=='ghiaccio':
  s=rep(s,"can=!panelMode&&!chestAnimating&&mode!=='moving'","can=!panelMode&&!chestAnimating&&!d.dataset.boarding&&mode!=='moving'")
  s=rep(s,"exit.disabled=!upstairs||chestAnimating;footer.hidden=","exit.disabled=!upstairs||chestAnimating||!!d.dataset.boarding;footer.hidden=")
  # Snapshot the registered real room props into the existing physical cabin POV renderer.
  s=rep(s,"const down=target==='lower',from=down?upper:lower,to=down?lower:upper;\n  d.dataset.boarding='true';fragmentRewards?.refresh();const cabin=", "const down=target==='lower';let from=down?upper:lower,to=down?lower:upper;\n  d.dataset.boarding='true';update();fragmentRewards?.refresh();const cabin=")
  s=rep(s,"try{await Promise.all([from,to,cabin,mesh,shaft].map(im=>im.decode()));}catch{delete d.dataset.boarding;message('Non riesco ad aprire la cabina. Riprova.');return;}", """try{await Promise.all([from,to,cabin,mesh,shaft].map(im=>im.decode()));if(!await r176RewardReady)throw Error('Forzieri non pronti');
   const m=await import(new URL('../../../r156-fragment-rewards.mjs',base).href),saved=chests.map(b=>b.hidden),gemHidden=gem.hidden;
   if(!isClaimed())await gem.querySelector('img').decode();
   try{chests.forEach(b=>b.hidden=false);gem.hidden=isClaimed();fragmentRewards.refresh();
    const a=m.captureRegisteredLanding(upper,upperScene,'.iturb-chest canvas,.iturb-letter',true),b=m.captureRegisteredLanding(lower,lowerScene,'.r156-fragment-chest canvas,.r156-fragment-pack img,.iturb-gem img',true);
    const pair=await Promise.all([m.registeredLandingImage(a),m.registeredLandingImage(b)]);from=down?pair[0]:pair[1];to=down?pair[1]:pair[0];
   }finally{chests.forEach((b,i)=>b.hidden=saved[i]);gem.hidden=gemHidden;}
  }catch{delete d.dataset.boarding;update();fragmentRewards?.refresh();message('Non riesco ad aprire la cabina. Riprova.');return;}""")
  s=rep(s,"mode='moving';update();message(down?'':'');", "d.dataset.r176From=down?'upper':'lower';mode='moving';update();message(down?'':'');")
  s=rep(s,"delete d.dataset.boarding;window.__eclissiR82Local.stop(d,'elevator');", "delete d.dataset.boarding;delete d.dataset.r176From;window.__eclissiR82Local.stop(d,'elevator');")
  s=rep(s,"catch{delete d.dataset.boarding;mode=down?'upper':'lower';update();}", "catch{delete d.dataset.boarding;delete d.dataset.r176From;mode=down?'upper':'lower';update();}")
  s=rep(s,"layer.className='r8-ice-cab-journey';layer.setAttribute('aria-hidden','true');layer.append(canvas);world.append(layer);", "layer.className='r8-ice-cab-journey';layer.setAttribute('aria-hidden','true');layer.style.visibility='hidden';canvas.dataset.r176From=from.dataset.r176Pose||'';canvas.dataset.r176To=to.dataset.r176Pose||'';layer.append(canvas);world.append(layer);")
  s=rep(s,"host.dataset.liftPhase=p.phase;host.dataset.rideProgress=String(Math.round(p.ride*100));if(t<1)", "host.dataset.liftPhase=p.phase;host.dataset.rideProgress=String(Math.round(p.ride*100));layer.style.visibility='visible';if(t<1)")
  # No stylesheet new entry: scope specific source-landing hold to existing stylesheet.
  css='campagna/ghiaccio-interni/salvage/scene.css';t=load(css)+"\n/* Hold the actual departure platform behind the hidden first camera frame. */\n.ghiaccio-turbine[data-mode=moving][data-r176-from=lower] .iturb-lower-scene{opacity:1}.ghiaccio-turbine[data-mode=moving][data-r176-from=lower] .iturb-upper-scene{opacity:0}\n";save(css,t)
 if city in ('ombra','metallo','ghiaccio','fuoco'):
  marker="function takeGem(){if(";s=rep(s,marker,marker+"d.dataset.boarding||")
 save(p,s)
# Terra's single scene root cannot simply keep a live layer while zooming. Bake the
# real source objects, retain the actual upper photo for return, and predecode the
# same lower atlas used by its native destination. No fake transfers.
p='campagna/terra-interiors/other.js';s=load(p)
s=rep(s,"let s=read(K,null),floor='upper',moving=false,rewards=null,mountGeneration=0;", "let s=read(K,null),floor='upper',moving=false,rewards=null,mountGeneration=0,upperLanding=null;")
s=rep(s,"function render(){const generation=++mountGeneration;const previous=Array.from(frame.querySelectorAll('.tr-chest'))", "function render(arrivalPlate=null){const generation=++mountGeneration;const previous=Array.from(frame.querySelectorAll('.tr-chest'))")
# Wait for exact native destination drawing before uncovering the final image (no one-frame naked floor).
a="status.textContent=claimed?'Apri i forzieri oppure risali con il montacarichi.':'Raccogli il frammento e apri i due forzieri.';\n  }\n }\n function closePanel()"
b="""status.textContent=claimed?'Apri i forzieri oppure risali con il montacarichi.':'Raccogli il frammento e apri i due forzieri.';
  }
  if(arrivalPlate){arrivalPlate.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:12;pointer-events:auto!important;transform:none;opacity:1';arrivalPlate.className='tr-bg tr-r176-arrived';arrivalPlate.setAttribute('aria-hidden','true');frame.append(arrivalPlate);let attempts=0,stable=0;
   const uncover=()=>{if(!d.isConnected||generation!==mountGeneration){arrivalPlate.remove();return;}const actual=floor==='upper'?[...frame.querySelectorAll('.tr-chest canvas[data-frame]')]:[...frame.querySelectorAll('.r156-fragment-chest canvas[data-frame]')];const ready=actual.length===(floor==='upper'?3:2)&&actual.every(c=>c.width>0&&c.height>0&&!c.closest('[hidden]'));if(ready)stable++;else stable=0;if(stable>=2||++attempts>200){arrivalPlate.remove();return;}requestAnimationFrame(uncover);};requestAnimationFrame(uncover);
  }
 }
 function closePanel()"""
s=rep(s,a,b)
start=s.index(' async function ride(to){');end=s.index(' function takeGem(){',start);old=s[start:end]
new=''' async function ride(to){
  if(rewards?.busy()||moving||!s.open||floor===to)return;
  const down=to==='lower',shaft=art('shaft','tr-shaft-r3'),rail=art('shaft','tr-rail-r3'),incomingArt=art(down?'salvageBottom':'salvageTop-open'),sourceArt=frame.querySelector('.tr-bg');
  // Capture before the native layer becomes inactive; it contains the exact open
  // or closed chest poses, letters and the unclaimed physical fragment/pack.
  const module=import(new URL('../r156-fragment-rewards.mjs',base));moving=true;lock(true);frame.inert=true;
  let departing,incoming;
  try{const m=await module;await Promise.all([sourceArt.decode(),shaft.decode(),rail.decode(),incomingArt.decode()]);
   departing=m.captureRegisteredLanding(sourceArt,frame,down?'.tr-chest canvas,.tr-letter':'.r156-fragment-chest canvas,.r156-fragment-pack img,.tr-gem img');
   if(down){upperLanding=departing;const atlases=await m.prepareFragmentRewardArt('terra');const bg=incomingArt,W=bg.naturalWidth,H=bg.naturalHeight,rect=frame.getBoundingClientRect(),cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');g.drawImage(bg,0,0);
    for(const [i,[x,y,w]] of [[23,81,27],[58,82,27]].entries()){const artCanvas=document.createElement('canvas');m.paintFragmentChest(artCanvas,atlases[i],0);const sw=W*w/100,sh=rect.width*w/100*artCanvas.height/artCanvas.width*H/rect.height;g.save();g.shadowColor='#17121388';g.shadowBlur=W*.004;g.shadowOffsetY=H*.002;g.drawImage(artCanvas,W*x/100-sw/2,H*y/100-sh,sw,sh);g.restore();}
    if(!['trovato','usato'].includes(localStorage.getItem(key))){const gemArt=art('frammento-speciale');await gemArt.decode();const r=rect,bw=Math.max(44,r.width*.13),bh=Math.max(44,r.height*.10),sc=Math.min(bw/gemArt.naturalWidth,bh/gemArt.naturalHeight),gw=gemArt.naturalWidth*sc*W/r.width,gh=gemArt.naturalHeight*sc*H/r.height;g.drawImage(gemArt,W*.44-gw/2,H*.62-gh,gw,gh);}
    cv.dataset.r176Pose='0,0'+(!['trovato','usato'].includes(localStorage.getItem(key))?',img':'');incoming=cv;
   }else{if(!upperLanding)throw Error('Superficie non pronta');incoming=upperLanding;}
  }catch(e){if(d.isConnected){moving=false;frame.inert=false;lock(floor!=='upper');rewards?.refresh();status.textContent='Il montacarichi non è ancora pronto. Riprova.';}return;}
  if(!d.isConnected)return;
  // Independent real camera plates. The native source stays present until the
  // first plate is installed, then all props move with their physical room.
  const layer=mk('div','tr-ride-r3');layer.style.zIndex='11';layer.append(shaft,rail);
  departing.className='tr-bg tr-r176-departing';departing.style.zIndex='9';departing.style.transformOrigin=down?'48% 51%':'84% 58%';
  incoming.className='tr-bg tr-arrival-r3';incoming.style.zIndex='10';incoming.style.opacity='0';incoming.style.transform='';
  frame.append(departing,incoming,layer);const h=frame.clientHeight;
  const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},ramp=(x,a,b)=>smooth((x-a)/(b-a));
  d.dataset.floor='moving';status.textContent=down?'Discesa nel pozzo…':'Risalita alla superficie…';rewards?.refresh();layer.style.opacity='0';
  let start=null,r84phase='';const duration=reduced.matches?250:7600;
  function tick(now){
   if(!d.isConnected)return;if(start===null)start=now;
   const t=clamp((now-start)/duration),board=ramp(t,0,.24),depart=ramp(t,.15,.29),arrive=ramp(t,.73,.87),step=ramp(t,.28,.74),exit=ramp(t,.85,1);
   departing.style.transform='scale('+(1+board*1.1)+')';
   if(t>.72){incoming.style.opacity='1';incoming.style.transform='scale('+(1+.55*(1-exit))+')'}
   layer.style.opacity=String(t<.72?depart:1-arrive);
   // The shaft texture is clipped to 140% of frame height; a travel span of
   // 66% leaves 74% coverage, overlapping the stationary railing at 71%.
   const pos=down?step:1-step;shaft.style.transform='translate3d(0,'+(-.66*h*pos)+'px,0)';
   const S=window.__eclissiR82Local, ph=t<.28?'board':t<.74?'ride':t<.85?'arrival':'exit';if(ph!==r84phase&&!reduced.matches){r84phase=ph;if(ph==='board')S.play(d,'stairs',duration*.24/1000,.30);else if(ph==='ride')S.play(d,'well',duration*.46/1000,.52);else if(ph==='arrival'){S.stop(d,'well');S.play(d,'brake',.45,.46)}else S.play(d,'stairs',duration*.15/1000,.28)}d.dataset.rideProgress=String(Math.round(step*100));
   if(t<1){requestAnimationFrame(tick);return;}
   frame.inert=false;floor=to;moving=false;delete d.dataset.rideProgress;render(incoming);
  }
  requestAnimationFrame(tick)
 }
'''
s=rep(s,old,new);save(p,s)
