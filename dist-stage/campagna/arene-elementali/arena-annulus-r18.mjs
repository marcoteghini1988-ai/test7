// Home Arena R13 prototype: real orthographic texture atlas, no perspective-image
// resampling. All visible surfaces share a single annular coordinate system.
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)},wrap=(v,n)=>(v%n+n)%n,TAU=Math.PI*2;
export const loadPic=url=>new Promise((resolve,reject)=>{const a=new Image();a.crossOrigin='anonymous';a.onload=()=>resolve(a);a.onerror=()=>reject(Error('Arena R13: '+url));a.src=url;});
function cover(ctx,im,x,y,w,h,anchor=.5){const r=Math.max(w/im.width,h/im.height),iw=im.width*r,ih=im.height*r;ctx.drawImage(im,x+(w-iw)/2,y+(h-ih)*anchor,iw,ih);}
function bitmap(im,sx,sy,sw,sh){const c=document.createElement('canvas');c.width=sw;c.height=sh;const x=c.getContext('2d',{alpha:false});x.drawImage(im,sx,sy,sw,sh,0,0,sw,sh);return {c,x,w:sw,h:sh,p:x.getImageData(0,0,sw,sh).data};}
function sample(out,idx,tex,u,v,light=1){
 const x=clamp(u,0,.999999)*(tex.w-1),y=clamp(v,0,.999999)*(tex.h-1),ix=x|0,iy=y|0,fx=x-ix,fy=y-iy;
 const z=(iy*tex.w+ix)*4,z2=z+tex.w*4,P=tex.p;
 for(let c=0;c<3;c++){
  const a=P[z+c]+(P[z+c+4]-P[z+c])*fx,b=P[z2+c]+(P[z2+c+4]-P[z2+c])*fx;
  out[idx+c]=(a+(b-a)*fy)*light;
 }
 out[idx+3]=255;
}
// Region-specific portal coordinates belong to the artist's orthographic atlas.
// All coordinates are normalized to the TOP LEFT quadrant, never screen-space.
function portalBounds(meta={}){
 const left=Number(meta.left??.274),right=Number(meta.right??.724),top=Number(meta.top??.201),bottom=Number(meta.bottom??.924),archCenterY=Number(meta.archCenterY??top+(right-left)*.49);
 if(!(0<=left&&left<right&&right<=1&&0<=top&&top<archCenterY&&archCenterY<bottom&&bottom<=1))throw new Error('R18 portal metadata');
 const polygon=Array.isArray(meta.polygon??meta.path)?meta.polygon??meta.path:null;
 if(polygon&&(!polygon.length||polygon.some(p=>!Array.isArray(p)||p.length!==2||!p.every(x=>Number.isFinite(x)&&x>=0&&x<=1))))throw new Error('R18 portal polygon');
 return{left,right,top,bottom,archCenterY,polygon};
}
export function newArenaPainter(canvas,pics,meta,count,onHit,workers=[]){
 const ctx=canvas.getContext('2d',{alpha:false}),{atlas,field,door}=pics;
 // R158: draw resident art as an independent native-resolution layer. The
 // expensive tunnel texture continues to use its bounded software raster.
 // Pixel geometry and hit boxes remain those of the same original projection.
 // Native cutouts use device compositing rather than the tunnel's downsampled
 // canvas, so the detailed face/clothing does not inherit panorama blur.
 const actorLayer=document.createElement('div');actorLayer.className='r158-arena-residents';actorLayer.hidden=true;actorLayer.setAttribute('aria-hidden','true');
 Object.assign(actorLayer.style,{position:'absolute',inset:'0',overflow:'hidden',pointerEvents:'none',userSelect:'none'});
 const actorImages=[];
 // Regional guides are loaded lazily after painter construction; reconcile the
 // live workers array when it is populated rather than snapshotting [] here.
 function ensureActors(){for(const [k,source] of workers.entries()){if(!source||actorImages[k])continue;const el=source instanceof HTMLImageElement?source:document.createElement('img');if(el!==source)el.src=source.src;el.alt='';el.draggable=false;el.dataset.actorIndex=String(k);el.dataset.nativePixels=(source.naturalWidth||source.width)+'x'+(source.naturalHeight||source.height);el.hidden=true;Object.assign(el.style,{position:'absolute',display:'none',objectFit:'contain',objectPosition:'center bottom',pointerEvents:'none',imageRendering:'auto',maxWidth:'none',maxHeight:'none',padding:'0',margin:'0'});actorLayer.append(el);actorImages[k]=el;}if(actorImages.some(Boolean)&&!actorLayer.isConnected&&canvas.parentElement)canvas.insertAdjacentElement('afterend',actorLayer);}
 ensureActors();
 function hideActors(){actorLayer.hidden=true;for(const im of actorImages)if(im){im.hidden=true;im.style.display='none';}}
 function placeActors(actors,w,h){
  if(!actorLayer.isConnected||!actors.length||canvas.hidden){hideActors();return;}
  actorLayer.hidden=false;actorLayer.style.opacity=String(1-smooth((travel-.68)/.18));const seen=new Set();
  for(const [rank,a] of actors.entries()){const im=actorImages[a.k];if(!im)continue;seen.add(a.k);im.hidden=false;im.style.display='block';Object.assign(im.style,{left:100*(a.ax-a.wi*.5)/w+'%',top:100*(a.ay-a.ht)/h+'%',width:100*a.wi/w+'%',height:100*a.ht/h+'%',zIndex:String(rank)});im.dataset.projectedBounds=JSON.stringify([a.ax-a.wi*.5,a.ay-a.ht,a.ax+a.wi*.5,a.ay]);}
  for(const [k,im] of actorImages.entries())if(im&&!seen.has(k)){im.hidden=true;im.style.display='none';}
 }

 const n=atlas.width>>1,m=atlas.height>>1;
 const portal=bitmap(atlas,0,0,n,m),outerWall=bitmap(atlas,n,0,n,m),floor=bitmap(atlas,0,m,n,m),ceiling=bitmap(atlas,n,m,n,m);
 const {left,right,top,bottom,archCenterY,polygon}=portalBounds(meta);
 const inner=8.2,outer=11.6,radius=10.85,roof=3.45,eye=1.63,sector=TAU/count,halfBay=2.7;
 // All gates use identical native leaves. Lazily cache a dozen motion phases,
 // rather than read back a fresh canvas for every door on every frame.
 const gateFrames=new Map(),steps=16;
 function gateTexture(f){
  const key=Math.round(clamp(f)*steps);
  if(gateFrames.has(key))return gateFrames.get(key);
  f=key/steps;
  const c=document.createElement('canvas'),w=Math.min(n,768),h=Math.round(m*w/n);c.width=w;c.height=h;
  const x=c.getContext('2d',{alpha:false});x.drawImage(portal.c,0,0,w,h);
  x.save();x.beginPath();
  if(polygon){polygon.forEach(([u,v],i)=>i?x.lineTo(u*w,v*h):x.moveTo(u*w,v*h));}
  else {x.moveTo(left*w,bottom*h);x.lineTo(left*w,archCenterY*h);
   x.ellipse((left+right)*.5*w,archCenterY*h,(right-left)*w/2,(archCenterY-top)*h,0,Math.PI,TAU);x.lineTo(right*w,bottom*h);}
  x.closePath();x.clip();
  const px=left*w,py=top*h,pw=(right-left)*w,ph=(bottom-top)*h;cover(x,field,px,py,pw,ph,.64);
  const shift=pw*.5*f,ds=door.width*.075,dw=door.width*.425;
  x.drawImage(door,ds,0,dw,door.height,px-shift,py,pw*.5,ph);
  x.drawImage(door,door.width*.5,0,dw,door.height,px+pw*.5+shift,py,pw*.5,ph);
  x.restore();
  const b={w,h,p:x.getImageData(0,0,w,h).data};gateFrames.set(key,b);return b;
 }
 const gates=Array.from({length:count},()=>({open:0,bitmap:gateTexture(0)}));
 function buildGate(g,f){g.bitmap=gateTexture(f);g.open=f;}
 let pos=0,previous=0,targetDirection=1,lookDirection=1,last=0,settled=false,phase='aperta',travel=0,auto=0,raf=0,walk=0,dead=false;
 let walkPose=null,paintKey='',paintStable=false;
 const ambient=createPrebossAmbient(canvas,field,ctx);let ambientRAF=0,ambientAt=0;
 function stopAmbient(){cancelAnimationFrame(ambientRAF);ambientRAF=0;ambient.stop();}
 function animateAmbient(ts){ambientRAF=0;if(dead||phase!=='prima'||!ambient.active()){stopAmbient();return;}if(ts-ambientAt>=42){ambientAt=ts;paint(ts);}if(!ambientRAF)ambientRAF=requestAnimationFrame(animateAmbient);}
 function ambientVisibility(){if(dead)return;if(phase==='prima'){if(ambient.active()){paintStable=false;paint();}else stopAmbient();}}
 document.addEventListener('visibilitychange',ambientVisibility);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),buffer=document.createElement('canvas'),bc=buffer.getContext('2d',{alpha:false});let img=null;
 const hitCylinder=(px,pz,dx,dz,r,far=false)=>{const A=dx*dx+dz*dz,B=px*dx+pz*dz,C=px*px+pz*pz-r*r,D=B*B-A*C;if(D<0)return Infinity;const s=Math.sqrt(D),a=(-B-s)/A,b=(-B+s)/A;return far?(b>.001?b:Infinity):(a>.001?a:b>.001?b:Infinity)};
 function projection(w,h){
  const th=pos*sector,q=smooth(travel),walkCenter=clamp(walkPose?.center??0),wide=clamp(walkPose?.wide??.38),rad=radius-(radius-(inner+outer)*.5)*walkCenter-(radius-inner+.32)*q,
   yaw=(walkPose?.yaw??0)*(1-q),
   direction=th+Math.PI-yaw,dx=Math.sin(direction),dz=Math.cos(direction);
  return{th,rad,px:rad*Math.sin(th),pz:rad*Math.cos(th),dx,dz,rx:dz,rz:-dx,fx:Math.max(w*.65,h*.40)*(1-wide)+Math.max(w*.46,h*.255)*wide,cx:w*.5,cy:h*.44,eye:eye+(walkPose?.bob??0)};
 }
 function renderWorld(w,h,cam,current,canHit){
  const bw=Math.min(w,canHit?Math.min(w,1080):(w>600?440:320)),bh=Math.round(h*bw/w);
  if(!img||buffer.width!==bw||buffer.height!==bh){buffer.width=bw;buffer.height=bh;img=bc.createImageData(bw,bh)}
  const out=img.data,deltaX=w/bw,deltaY=h/bh,wallBounds={l:Infinity,r:-Infinity,t:Infinity,b:-Infinity};
  // Every column intersects the actual inner wall or the actual outer wall.
  const rays=Array.from({length:bw},(_,i)=>{
   const u=((i+.5)*deltaX-cam.cx)/cam.fx,dx=cam.dx+cam.rx*u,dz=cam.dz+cam.rz*u,
    a=hitCylinder(cam.px,cam.pz,dx,dz,inner),b=hitCylinder(cam.px,cam.pz,dx,dz,outer,true),inside=a<b,d=inside?a:b,
    th=Math.atan2(cam.px+dx*d,cam.pz+dz*d),k=Math.round(th/sector),relative=(th-k*sector)*inner,
    ytop=cam.cy-(roof-cam.eye)*cam.fx/d,ybottom=cam.cy+cam.eye*cam.fx/d,
    isDoor=inside&&Math.abs(relative)<halfBay,doorU=.5+relative/(halfBay*2),panelCount=inside?count*3:count*6,
    wallU=isDoor?doorU:wrap(th/TAU*panelCount+.5,1),tex=isDoor?gates[wrap(k,count)].bitmap:outerWall;
   if(isDoor&&wrap(k,count)===current&&doorU>=left&&doorU<=right){
    wallBounds.l=Math.min(wallBounds.l,i*deltaX);wallBounds.r=Math.max(wallBounds.r,(i+1)*deltaX);
    wallBounds.t=Math.min(wallBounds.t,ytop+(ybottom-ytop)*top);wallBounds.b=Math.max(wallBounds.b,ytop+(ybottom-ytop)*bottom);
   }
   return{dx,dz,d,th,ytop,ybottom,wallU,tex,inside};
  });
  const panels=floor,roofing=ceiling,fp=Math.round(TAU*radius/3.15),cp=Math.round(TAU*radius/3.7);
  for(let yy=0;yy<bh;yy++){
   const sy=(yy+.5)*deltaY,vv=sy-cam.cy,up=vv<0,distPlane=(up?roof-cam.eye:cam.eye)*cam.fx/Math.max(.001,Math.abs(vv));
   for(let xx=0;xx<bw;xx++){
    const a=rays[xx],p=4*(yy*bw+xx);
    if(sy>=a.ytop&&sy<=a.ybottom){
     const shade=clamp(1.05-a.d*.016,.65,1.05)*(a.inside?1:.95);
     sample(out,p,a.tex,a.wallU,(sy-a.ytop)/(a.ybottom-a.ytop),shade);
    }else{
     const px=cam.px+a.dx*distPlane,pz=cam.pz+a.dz*distPlane,rr=Math.hypot(px,pz),theta=Math.atan2(px,pz),rNorm=clamp((rr-inner)/(outer-inner));
     const u=wrap(theta/TAU*(up?cp:fp),1),v=up?rNorm:wrap(rNorm*1.1,1);
     // Warm luminance is grounded at the lamps, not a painted reflection or a
     // perspective photo pasted onto the floor. Radial/longitudinal tile joints follow the ring.
     const lamp=.94+.09*Math.cos(theta*count*3),shade=clamp((up?.78:1.04)*lamp-distPlane*.011,.64,1.04);
     sample(out,p,up?roofing:panels,u,v,shade);
    }
   }
  }
  bc.putImageData(img,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(buffer,0,0,w,h);
  let actorHit=null,actors=[];
  for(let k=0;k<count;k++){
   const im=workers[k];if(!im)continue;
   const regionalGuide=count===3&&canvas.dataset.r85ArenaCity!=='home',th=k*sector+(regionalGuide?Math.min(.115,w/h*.22):.145),rr=inner+(regionalGuide?.24:.32),wx=rr*Math.sin(th)-cam.px,wz=rr*Math.cos(th)-cam.pz,z=wx*cam.dx+wz*cam.dz;if(z<.20)continue;
   const ax=cam.cx+(wx*cam.rx+wz*cam.rz)*cam.fx/z,ay=cam.cy+cam.eye*cam.fx/z,ht=1.66*cam.fx/z,wi=ht*(im.naturalWidth||im.width)/(im.naturalHeight||im.height);if(ax+wi/2<0||ax-wi/2>w||ay-ht>h)continue;actors.push({k,im,ax,ay,ht,wi,z});
  }
  actors.sort((a,b)=>b.z-a.z);ensureActors();
  for(const a of actors){
   const {im,k,ax,ay,ht,wi}=a;
   ctx.save();ctx.translate(ax,ay);ctx.scale(wi*.42,ht*.036);const shadow=ctx.createRadialGradient(0,0,0,0,0,1);shadow.addColorStop(0,'#0006');shadow.addColorStop(1,'#0000');ctx.fillStyle=shadow;ctx.fillRect(-1,-1,2,2);ctx.restore();if(!actorImages[k]||!actorLayer.isConnected)ctx.drawImage(im,ax-wi*.5,ay-ht,wi,ht);
   if(k===current)actorHit=[ax-wi*.5,ay-ht,ax+wi*.5,ay];
  }
  placeActors(actors,w,h);
  const b=wallBounds,hit=canHit&&Number.isFinite(b.l)?[clamp(b.l/w),clamp(b.t/h),clamp(b.r/w)-clamp(b.l/w),clamp(b.b/h)-clamp(b.t/h)]:null;
  onHit?.(hit,hit?actorHit:null);
 }
 function paint(now=performance.now()){
  if(dead||!canvas.width||!canvas.height)return;const w=canvas.width,h=canvas.height,current=wrap(Math.round(pos),count),fraction=pos-Math.round(pos);
  if(phase!=='aperta'){hideActors();cover(ctx,field,0,0,w,h,.55);if(phase==='prima'&&ambient.active()){ambient.draw(now);if(!ambientRAF)ambientRAF=requestAnimationFrame(animateAmbient);}else stopAmbient();if(phase==='rovina'){ctx.fillStyle='rgba(20,25,30,.19)';ctx.fillRect(0,0,w,h);}canvas.dataset.arenaProjection='regional-field-r18';canvas.dataset.orbitPosition=String(pos);onHit?.(null);paintStable=true;paintKey=[pos,phase,settled,travel,w,h].join(':');return;}
  stopAmbient();const dt=last?Math.min(50,now-last):16;last=now;
  lookDirection+=reduce.matches?targetDirection-lookDirection:clamp(targetDirection-lookDirection,-.17,.17);
  let animation=false;
  for(let k=0;k<count;k++){
   const g=gates[k],target=k===current&&settled&&Math.abs(fraction)<.045?1:0;
   const f=reduce.matches?target:clamp(g.open+Math.sign(target-g.open)*Math.min(Math.abs(target-g.open),dt/600));
   if(Math.abs(f-g.open)>.0001){window.__eclissiR85Actions?.gate(canvas,g,target,f,canvas.dataset.r85ArenaCity);buildGate(g,f);}animation||=Math.abs(target-f)>.001;
  }
  const cam=projection(w,h);
  if(travel>=.86||cam.rad<inner+.04){hideActors();cover(ctx,field,0,0,w,h,.55);onHit?.(null);}
  else {renderWorld(w,h,cam,current,settled&&Math.abs(fraction)<.045&&!travel&&gates[current].open>=.999&&!walkPose);
    if(travel>.68){ctx.save();ctx.globalAlpha=smooth((travel-.68)/.18);cover(ctx,field,0,0,w,h,.55);ctx.restore();}
  }
  canvas.dataset.arenaProjection='direct-circular-swipe-r18';canvas.dataset.arenaWalkStage=walkPose?.stage??'door';canvas.dataset.orbitPosition=String(pos);canvas.dataset.arenaApproach=travel.toFixed(3);
  paintStable=!animation;paintKey=[pos,phase,settled,travel,canvas.width,canvas.height,walkPose?.yaw??0,walkPose?.bob??0,walkPose?.center??0,walkPose?.wide??0,walkPose?.stage??'door'].join(':');
  if(animation&&settled&&!auto)auto=requestAnimationFrame(ts=>{auto=0;paint(ts)});
 }
 function render(p=pos,ph=phase,s=settled,q=travel,pose=null){if((!s||ph!=='aperta')&&auto){cancelAnimationFrame(auto);auto=0;}const d=p-previous;if(Math.abs(d)>.0001&&Math.abs(d)<count*.75)targetDirection=d>0?1:-1;previous=p;pos=p;phase=ph;settled=s;travel=q;walkPose=pose;const key=[pos,phase,settled,travel,canvas.width,canvas.height,walkPose?.yaw??0,walkPose?.bob??0,walkPose?.center??0,walkPose?.wide??0,walkPose?.stage??'door'].join(':');if(!paintStable||key!==paintKey)paint();}
 // R132: measured center of each authored field, including the cover/crop
 // used by paint(). Ground anchors therefore track the same stone in both
 // the narrow phone and folded/tablet view, not a screen-space percentage.
 const fieldCenters=Object.freeze({
  fulmine:[.522,.574,.083],luce:[.505,.649,.094],acqua:[.482,.595,.083],
  ombra:[.501,.603,.089],metallo:[.501,.601,.088],ghiaccio:[.502,.565,.088],
  vento:[.501,.597,.090],fuoco:[.500,.585,.090],terra:[.499,.581,.090],gravita:[.512,.625,.102]
 });
 render.placement=()=>{
  const r=canvas.getBoundingClientRect(),slug=canvas.dataset.r85ArenaCity,mark=fieldCenters[slug];
  if(phase!=='prima'||!mark)return{x:r.width*.5,y:r.height*.64,height:Math.min(r.height*.17,r.width*.30,165)};
  const scale=Math.max(r.width/field.width,r.height/field.height),fw=field.width*scale,fh=field.height*scale;
  // R153/R154: use the actual authored floor point, never a fixed screen-height offset.
  // Acqua matches the user's marked stone inside the circular field. Each other
  // region uses its individually measured center under the same cover crop.
  // Fulmine/Luce retain their already approved source anchors byte-for-byte.
  const x=(r.width-fw)*.5+mark[0]*fw,y=(r.height-fh)*.55+mark[1]*fh;
  const height=Math.min(fh*mark[2]*1.78,r.width*.34,r.height*.23,206);
  canvas.dataset.r132FieldCenter=JSON.stringify({x,y,height,source:mark.slice(0,2)});
  return{x,y,height};
 };
 render.approach=(done,step)=>{
  if(walk||dead)return false;if(phase!=='aperta'){done();return true;}
  const room=canvas.closest('dialog');room?.setAttribute('data-arena-approach','true');
  const at=performance.now();walk=-1;
  function go(now){if(dead)return;travel=reduce.matches?1:clamp((now-at)/1480);paint(now);step?.();if(travel<1){raf=requestAnimationFrame(go);return;}
   done();if(!dead)walk=setTimeout(()=>{if(dead)return;walk=0;travel=0;room?.removeAttribute('data-arena-approach');paint();step?.()},900);}
  raf=requestAnimationFrame(go);return true;
 };
 render.invalidate=()=>{if(dead)return;paintStable=false;paint();};
 render.dispose=()=>{dead=true;hideActors();actorLayer.remove();stopAmbient();document.removeEventListener('visibilitychange',ambientVisibility);cancelAnimationFrame(raf);cancelAnimationFrame(auto);clearTimeout(walk)};
 return render;
}

// R143: animate the arena's actual painted materials, never move the field or architecture.
const r143Clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const r143Smooth=(a,b,x)=>{const t=r143Clamp((x-a)/(b-a));return t*t*(3-2*t)};
const r143Profile={
 fulmine:['#c9e6ff','storm'],luce:['#ffe6ad','rays'],acqua:['#b9ffeb','caustics'],
 ombra:['#c4a0ff','shadow'],metallo:['#d6f1ff','metal'],ghiaccio:['#d9faff','ice'],
 vento:['#e4faff','wind'],fuoco:['#ffbb6c','embers'],terra:['#e6c6a0','dust'],gravita:['#f0a8ff','orb']
};
function createPrebossAmbient(canvas,field,ctx){
 let mask=null,layer=null,lc=null,key='',frame=0,last=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const slug=()=>canvas.dataset.r85ArenaCity;
 function build(){
  const city=slug(),w=canvas.width,h=canvas.height,k=city+':'+w+':'+h;
  if(k===key)return;key=k;
  const sw=Math.min(300,w),sh=Math.round(h*sw/w);
  mask=document.createElement('canvas');mask.width=sw;mask.height=sh;
  const mc=mask.getContext('2d',{willReadFrequently:true}),r=Math.max(sw/field.width,sh/field.height),fw=field.width*r,fh=field.height*r;
  mc.drawImage(field,(sw-fw)/2,(sh-fh)*.55,fw,fh);
  const im=mc.getImageData(0,0,sw,sh),p=im.data;
  for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){
   const j=(y*sw+x)*4,R=p[j]/255,G=p[j+1]/255,B=p[j+2]/255,ny=y/sh,nx=x/sw;
   const sky=(1-r143Smooth(.16,.29,ny)),blue=r143Smooth(.03,.16,B-R),violet=r143Smooth(.015,.13,Math.min(R,B)-G),warm=r143Smooth(.06,.22,R-B),light=(R+G+B)/3;
   let a=0;
   switch(city){
    case 'fulmine': a=sky*r143Smooth(.018,.1,B-R)*r143Smooth(.08,.30,light);break;
    case 'luce': a=sky*(.25+.75*r143Smooth(.32,.68,light))*r143Smooth(.015,.15,Math.abs(B-R));break;
    case 'acqua': a=r143Smooth(.40,.58,ny)*r143Smooth(.03,.20,Math.min(G,B)-R)*r143Smooth(.12,.42,light);break;
    case 'ombra': a=sky*(.25+.75*violet)*r143Smooth(.10,.43,light);break;
    case 'metallo': a=r143Smooth(.20,.36,ny)*(1-r143Smooth(.52,.67,ny))*r143Smooth(.35,.76,light)*(.35+.65*blue);break;
    case 'ghiaccio': a=r143Smooth(.05,.18,ny)*r143Smooth(.045,.19,B-R)*r143Smooth(.22,.62,light);break;
    case 'vento': a=sky*r143Smooth(.025,.16,B-R)*r143Smooth(.24,.56,light);break;
    case 'fuoco': a=r143Smooth(.20,.33,ny)*warm*r143Smooth(.12,.42,light)*r143Smooth(.03,.18,R-G);break;
    case 'terra': a=r143Smooth(.38,.60,ny)*warm*r143Smooth(.20,.51,light);break;
    case 'gravita': a=(1-r143Smooth(.20,.34,ny))*violet*r143Smooth(.10,.36,light);break;
   }
   p[j]=p[j+1]=p[j+2]=255;p[j+3]=Math.round(255*r143Clamp(a));
  }
  mc.putImageData(im,0,0);
  layer=document.createElement('canvas');layer.width=sw;layer.height=sh;lc=layer.getContext('2d');
 }
 function draw(now){
  const city=slug(),p=r143Profile[city];if(!p||reduced.matches||document.hidden)return false;
  build();const w=layer.width,h=layer.height,t=now/1000;lc.clearRect(0,0,w,h);
  const [ink,mode]=p;
  function radial(x,y,rx,ry,alpha){
   lc.save();lc.translate(x*w,y*h);lc.scale(rx*w,ry*h);
   const g=lc.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,ink);g.addColorStop(1,'#ffffff00');
   lc.globalAlpha=alpha;lc.fillStyle=g;lc.fillRect(-1,-1,2,2);lc.restore();
  }
  function band(y,drift,alpha,width=.028){
   const g=lc.createLinearGradient(0,(y-width)*h,w*.2,(y+width)*h);
   g.addColorStop(0,'#ffffff00');g.addColorStop(.5,ink);g.addColorStop(1,'#ffffff00');
   lc.globalAlpha=alpha;lc.fillStyle=g;lc.fillRect(0,(y-.075+drift)*h,w,.15*h);lc.globalAlpha=1;
  }
  if(mode==='storm'){
   // No permanent lightning in the base plate. One short, irregular discharge at a time,
   // no repeating strobe. The actual bolt and all glow vanish between events.
   const period=8.7,cycle=Math.floor((t+1.4)/period),f=(t+1.4)%period;
   const rand=n=>{const a=Math.sin(n*127.1+cycle*311.7)*43758.5453;return a-Math.floor(a);};
   const flash=f<.46?Math.pow(1-f/.46,1.35):0;
   if(flash>0){
    const sx=.19+.59*rand(2),sy=.005+.012*rand(9);
    radial(sx,.09,.46,.16,.46*flash);
    const points=[[sx*w,sy*h]];for(let i=1;i<=13;i++){const prev=points[i-1];points.push([prev[0]+(rand(i+20)-.48)*w*.065,sy*h+i*h*.0106]);}
    function bolt(path,alpha,width){lc.save();lc.globalAlpha=alpha;lc.strokeStyle=ink;lc.lineCap='round';lc.lineJoin='round';lc.lineWidth=width;lc.beginPath();path.forEach(([x,y],i)=>i?lc.lineTo(x,y):lc.moveTo(x,y));lc.stroke();lc.restore();}
    bolt(points,flash*.25,Math.max(2,w*.012));bolt(points,flash*.97,Math.max(.7,w*.0024));
    for(const i of [4,8]){const p=points[i],branch=[p];let x=p[0],y=p[1];const side=rand(i)>.5?1:-1;for(let j=0;j<5;j++){x+=side*w*(.007+.019*rand(44+i+j));y+=h*(.005+.006*rand(55+i+j));branch.push([x,y]);}bolt(branch,flash*.58,Math.max(.4,w*.0014));}
   }
   canvas.dataset.r145Lightning=flash>0?'active':'absent';
  } else if(mode==='rays'){
   const x=.55+.18*Math.sin(t*.34);
   lc.save();lc.globalAlpha=.23;const g=lc.createLinearGradient(x*w,0,w*.35,h*.32);g.addColorStop(0,ink);g.addColorStop(1,'#ffffff00');lc.fillStyle=g;
   for(let i=0;i<3;i++){lc.beginPath();lc.moveTo(x*w,0);lc.lineTo((x-.42+i*.18)*w,h*.35);lc.lineTo((x-.28+i*.18)*w,h*.35);lc.closePath();lc.fill();}lc.restore();radial(x,.06,.34,.19,.2);
  } else if(mode==='caustics'){
   for(let i=0;i<5;i++){const y=.43+((i*.19+t*.12)%1)*.60;band(y,0,.24,.022);}
   radial(.3+.23*Math.sin(t*1.1),.78,.53,.16,.17);
  } else if(mode==='shadow'){
   radial(.5+.32*Math.sin(t*.38),.13,.48,.20,.25);radial(.63-.27*Math.sin(t*.49),.22,.39,.17,.13);
  } else if(mode==='metal'){
   radial(.5+.4*Math.sin(t*.48),.43,.25,.13,.32);band(.42+Math.sin(t*.5)*.045,0,.13,.016);
  } else if(mode==='ice'){
   radial(.5+.20*Math.sin(t*.48),.30,.35,.27,.25);band(.72+.13*Math.sin(t*.65),0,.19,.025);
  } else if(mode==='wind'){
   radial(((t*.038)%1.5)-.25,.13,.47,.21,.23);radial(((t*.048+.75)%1.5)-.25,.23,.55,.13,.20);
  } else if(mode==='embers'){
   radial(.5,.57,.53,.31,.16+.15*(.5+.5*Math.sin(t*1.3)));
   for(let i=0;i<9;i++){const y=.74-((i*.17+t*.09)%1)*.37;radial(.1+(i*.19)% .8,y,.015,.013,.26);}
  } else if(mode==='dust'){
   radial(((t*.035)%1.5)-.25,.66,.48,.09,.16);radial(((t*.024+.65)%1.5)-.25,.76,.42,.09,.12);
  } else if(mode==='orb'){
   radial(.52,.07,.30,.15,.19+.15*(.5+.5*Math.sin(t*.78)));radial(.55,.18,.45,.22,.11);
  }
  lc.globalCompositeOperation='destination-in';lc.globalAlpha=1;lc.drawImage(mask,0,0);lc.globalCompositeOperation='source-over';
  ctx.save();ctx.globalCompositeOperation='screen';ctx.drawImage(layer,0,0,canvas.width,canvas.height);ctx.restore();
  if(mode==='storm'){
   const cw=canvas.width,ch=canvas.height,seed=n=>{const v=Math.sin(n*91.73)*43758.5453;return v-Math.floor(v);};
   ctx.save();ctx.lineCap='round';
   for(let j=0;j<3;j++){
    ctx.beginPath();const speed=.48+j*.22,n=180+j*68;
    for(let i=0;i<n;i++){const z=i+334*j,p=((seed(z+12)+t*speed)%1+1)%1,x=((seed(z+741)-p*.095+1)%1)*cw,y=p*ch,len=(.0045+.0085*j)*ch*(.48+.92*seed(z+94));ctx.moveTo(x,y);ctx.lineTo(x-len*.21,y+len);}
    ctx.lineWidth=Math.max(.45,cw*(.0007+j*.00034));ctx.strokeStyle='rgba(190,214,238,'+(.065+j*.046)+')';ctx.stroke();
   }
   // Small dispersing impact rings on the wet stone, constrained to foreground floor.
   for(let i=0;i<32;i++){const q=(seed(i+881)+t*.72)%1,x=seed(i+456)*cw,y=(.58+.39*seed(i+324))*ch,s=(y/ch-.48)*cw*.026;ctx.beginPath();ctx.ellipse(x,y,Math.max(.1,s*q),Math.max(.1,s*q*.34),0,0,Math.PI*2);ctx.strokeStyle='rgba(204,222,239,'+(.21*(1-q))+')';ctx.lineWidth=Math.max(.6,cw*.001);ctx.stroke();}
   ctx.restore();canvas.dataset.r145Rain='moving';
  }
  canvas.dataset.r143Ambient=mode;canvas.dataset.r143AmbientFrame=String(++frame);return true;
 }
 function active(){return !!r143Profile[slug()]&&!reduced.matches&&!document.hidden;}
 function stop(){delete canvas.dataset.r143Ambient;delete canvas.dataset.r143AmbientFrame;delete canvas.dataset.r145Rain;delete canvas.dataset.r145Lightning;}
 return {draw,active,stop};
}

