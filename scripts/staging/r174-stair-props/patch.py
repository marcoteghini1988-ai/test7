from pathlib import Path
R=Path(__file__).parent
for city,path,frag,upperCall in [('fulmine','fulmine/decisioni/scene.js','gem','R70_BAULI.travel(r8OpenPaint,chests)'),('luce','campagna/scelte-luce/scene.js','fragment','r134Travel()')]:
 s=(R/'base'/path).read_text()
 def replace(a,b):
  global s
  assert s.count(a)==1,(city,a[:120],s.count(a));s=s.replace(a,b)
 # Only stairs10, not other travel renderers: show the first real composited frame, not empty sheet.
 a=s.index(' async function stairs10(');b=s.index('\n return Object.freeze',a);old=s[a:b];new=old.replace("const view=sheet(host),ctx=view.ctx;if(!ctx){view.remove();if(valid())onFinish?.();return false;}","const view=sheet(host),ctx=view.ctx;if(!ctx){view.remove();if(valid())onFinish?.();return false;}\n  view.layer.style.visibility='hidden';view.c.dataset.r174Props=lower.dataset?.r174Props||'';view.c.dataset.r174Pose=lower.dataset?.r174Pose||'';\n  const reveal=()=>{view.layer.style.visibility='visible';view.c.dataset.r174FirstFrame='true';};")
 turn="const a=smooth(elapsed/turnMs);ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;r10drawFit(ctx,turnStart,W,H,r10fit(host,turnStart,city,false,W,H));ctx.globalAlpha=a;r10drawFit(ctx,lower,W,H,r10fit(host,lower,city,false,W,H));ctx.globalAlpha=1;requestAnimationFrame(tick);return;"
 aligned="const a=smooth(elapsed/turnMs),p=r10fit(host,turnStart,city,false,W,H),q=r10fit(host,lower,city,false,W,H),fit=Object.fromEntries(['x','y','w','h'].map(k=>[k,p[k]+(q[k]-p[k])*a]));ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;r10drawFit(ctx,turnStart,W,H,fit);ctx.globalAlpha=a;r10drawFit(ctx,lower,W,H,fit);ctx.globalAlpha=1;reveal();requestAnimationFrame(tick);return;"
 assert turn in new;new=new.replace(turn,aligned)
 tail="host.dataset.journeyProgress=String(Math.round(t*100));if(t<1)requestAnimationFrame(tick);else complete(true);";assert tail in new;new=new.replace(tail,"host.dataset.journeyProgress=String(Math.round(t*100));reveal();if(t<1)requestAnimationFrame(tick);else complete(true);")
 replace(old,new)
 replace(f"{{layer,picture,travelPicture,stairs,{frag},resizeBelow,rewards:null}}",f"{{layer,view,picture,travelPicture,stairs,{frag},resizeBelow,rewards:null}}")
 if city=='luce':replace("return localStorage.getItem('eclissi.collaudo.luce.frammento-quarto.v1')==='trovato';","return ['trovato','usato'].includes(localStorage.getItem('eclissi.collaudo.luce.frammento-quarto.v1'));")
 # A single transparent raster uses the real positioned DOM assets. No fabricated reward.
 h='''  function r174Props(c){
   const rect=c.view.getBoundingClientRect(),W=c.picture.naturalWidth,H=c.picture.naturalHeight,cv=document.createElement('canvas');cv.width=W;cv.height=H;
   if(!rect.width||!rect.height||!W||!H)throw Error('Sotterraneo non misurabile');
   const g=cv.getContext('2d');let props=[],poses=[];
   const project=(n,kind)=>{if(!n||n.closest('[hidden]'))return;const r=n.getBoundingClientRect();if(!r.width||!r.height)return;
    const iw=n.naturalWidth||n.width,ih=n.naturalHeight||n.height;if(!iw||!ih)return;
    let x=(r.left-rect.left)*W/rect.width,y=(r.top-rect.top)*H/rect.height,w=r.width*W/rect.width,h=r.height*H/rect.height;
    if(n.tagName==='IMG'&&getComputedStyle(n).objectFit==='contain'){const z=Math.min(w/iw,h/ih),nw=iw*z,nh=ih*z;x+=(w-nw)/2;y+=(h-nh)/2;w=nw;h=nh;}
    g.save();if(kind==='fragment'){g.shadowColor='__GLOW__';g.shadowBlur=W*.015;}else if(kind==='chest'){g.shadowColor='#17121388';g.shadowOffsetY=H*.002;g.shadowBlur=W*.004;}
    g.drawImage(n,x,y,w,h);g.restore();props.push(kind);poses.push(kind==='chest'?n.dataset.frame:kind);
   };
   for(const n of c.view.querySelectorAll('.r156-fragment-chest canvas[data-frame]'))project(n,'chest');
   for(const n of c.view.querySelectorAll('.r156-fragment-pack img'))project(n,'pack');
   if(!fragmentCollected())project(c.__FRAG__.querySelector('img'),'fragment');
   return {cv,props,poses};
  }
  async function r174Plate(bg,props){
   await bg.decode();const cv=document.createElement('canvas');cv.width=bg.naturalWidth;cv.height=bg.naturalHeight;
   const g=cv.getContext('2d');g.drawImage(bg,0,0);g.drawImage(props.cv,0,0,cv.width,cv.height);
   const im=new Image();if(bg.dataset.r105Cellar==='true')im.dataset.r105Cellar='true';im.dataset.r174Props=props.props.join(',');im.dataset.r174Pose=props.poses.join(',');im.src=cv.toDataURL('image/png');await im.decode();return im;
  }
  async function r174PrepareArrival(c){
   // Give the native reward renderer time to decode its actual canvases;
   // no credits, letters or cards are granted during preparation.
   const end=performance.now()+15000;let rewardLayer;
   while(!closing&&performance.now()<end){rewardLayer=c.view.querySelector('.r156-fragment-rewards');if(c.rewards&&rewardLayer?.querySelectorAll('canvas[data-frame]').length===2)break;await new Promise(r=>setTimeout(r,60));}
   if(closing||!rewardLayer||rewardLayer.querySelectorAll('canvas[data-frame]').length!==2)throw Error('Forzieri non pronti');
   if(!fragmentCollected())await c.__FRAG__.querySelector('img').decode();
   c.rewards.refresh();const was={hidden:c.layer.hidden,inert:c.layer.inert,visibility:c.layer.style.visibility,rewards:rewardLayer.hidden,fragment:c.__FRAG__.hidden};
   try{c.layer.style.visibility='hidden';c.layer.inert=true;c.layer.hidden=false;c.resizeBelow();rewardLayer.hidden=false;c.__FRAG__.hidden=fragmentCollected();
    const p=r174Props(c);if(p.props.filter(x=>x==='chest').length!==2)throw Error('Forzieri non misurabili');return await r174Plate(c.picture,p);
   }finally{rewardLayer.hidden=was.rewards;c.__FRAG__.hidden=was.fragment;c.layer.hidden=was.hidden;c.layer.inert=was.inert;c.layer.style.visibility=was.visibility;}
  }
'''.replace('__FRAG__',frag).replace('__GLOW__','#fff3ae' if city=='luce' else '#8ce7ff')
 replace('  async function descend(){',h+'  async function descend(){')
 replace("mode='descend';update();const c=cellar();\n   try{await c.picture.decode();}catch", "mode='descend';update();const c=cellar();let arrival;\n   try{await c.picture.decode();arrival=await r174PrepareArrival(c);}catch")
 replace(f"upper:await {upperCall},lower:c.picture,style:",f"upper:await {upperCall},lower:arrival,style:")
 replace(f"const c=cellar();mode='ascend';c.layer.inert=true;c.rewards?.refresh();\n   await EclissiTravelR7.stairs10({{host:el,upper:await {upperCall},lower:c.travelPicture,turnStart:c.picture,style:",f"const c=cellar();let props;try{{props=r174Props(c)}}catch{{toast('Non riesco ad aprire le scale. Riprova.');return;}}mode='ascend';c.layer.inert=true;\n   let lower,turnStart;try{{[lower,turnStart]=await Promise.all([r174Plate(c.travelPicture,props),r174Plate(c.picture,props)])}}catch{{mode='underground';c.layer.inert=false;c.rewards?.refresh();toast('Non riesco ad aprire le scale. Riprova.');return;}}\n   await EclissiTravelR7.stairs10({{host:el,upper:await {upperCall},lower,turnStart,style:")
 replace("delete el.dataset.cellar;c.layer.hidden=true;c.layer.inert=false;exit.hidden=false;", "delete el.dataset.cellar;c.layer.hidden=true;c.layer.inert=false;c.rewards?.refresh();exit.hidden=false;")
 out=R/'candidate'/path;out.parent.mkdir(parents=True,exist_ok=True);out.write_text(s)
