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
   const ax=cam.cx+(wx*cam.rx+wz*cam.rz)*cam.fx/z,ay=cam.cy+cam.eye*cam.fx/z,ht=1.66*cam.fx/z,wi=ht*im.width/im.height;if(ax+wi/2<0||ax-wi/2>w||ay-ht>h)continue;actors.push({k,im,ax,ay,ht,wi,z});
  }
  for(const a of actors.sort((a,b)=>b.z-a.z)){
   const {im,k,ax,ay,ht,wi}=a;
   ctx.save();ctx.translate(ax,ay);ctx.scale(wi*.42,ht*.036);const shadow=ctx.createRadialGradient(0,0,0,0,0,1);shadow.addColorStop(0,'#0006');shadow.addColorStop(1,'#0000');ctx.fillStyle=shadow;ctx.fillRect(-1,-1,2,2);ctx.restore();ctx.drawImage(im,ax-wi*.5,ay-ht,wi,ht);
   if(k===current)actorHit=[ax-wi*.5,ay-ht,ax+wi*.5,ay];
  }
  const b=wallBounds,hit=canHit&&Number.isFinite(b.l)?[clamp(b.l/w),clamp(b.t/h),clamp(b.r/w)-clamp(b.l/w),clamp(b.b/h)-clamp(b.t/h)]:null;
  onHit?.(hit,hit?actorHit:null);
 }
 function paint(now=performance.now()){
  if(dead||!canvas.width||!canvas.height)return;const w=canvas.width,h=canvas.height,current=wrap(Math.round(pos),count),fraction=pos-Math.round(pos);
  if(phase!=='aperta'){cover(ctx,field,0,0,w,h,.55);if(phase==='rovina'){ctx.fillStyle='rgba(20,25,30,.19)';ctx.fillRect(0,0,w,h);}canvas.dataset.arenaProjection='regional-field-r18';canvas.dataset.orbitPosition=String(pos);onHit?.(null);paintStable=true;paintKey=[pos,phase,settled,travel,w,h].join(':');return;}
  const dt=last?Math.min(50,now-last):16;last=now;
  lookDirection+=reduce.matches?targetDirection-lookDirection:clamp(targetDirection-lookDirection,-.17,.17);
  let animation=false;
  for(let k=0;k<count;k++){
   const g=gates[k],target=k===current&&settled&&Math.abs(fraction)<.045?1:0;
   const f=reduce.matches?target:clamp(g.open+Math.sign(target-g.open)*Math.min(Math.abs(target-g.open),dt/600));
   if(Math.abs(f-g.open)>.0001){window.__eclissiR85Actions?.gate(canvas,g,target,f,canvas.dataset.r85ArenaCity);buildGate(g,f);}animation||=Math.abs(target-f)>.001;
  }
  const cam=projection(w,h);
  if(travel>=.86||cam.rad<inner+.04){cover(ctx,field,0,0,w,h,.55);onHit?.(null);}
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
  fulmine:[.501,.450,.083],luce:[.507,.659,.094],acqua:[.502,.560,.083],
  ombra:[.501,.603,.089],metallo:[.501,.601,.088],ghiaccio:[.502,.565,.088],
  vento:[.501,.597,.090],fuoco:[.500,.585,.090],terra:[.499,.581,.090],gravita:[.512,.625,.102]
 });
 render.placement=()=>{
  const r=canvas.getBoundingClientRect(),slug=canvas.dataset.r85ArenaCity,mark=fieldCenters[slug];
  if(phase!=='prima'||!mark)return{x:r.width*.5,y:r.height*.64,height:Math.min(r.height*.17,r.width*.30,165)};
  const scale=Math.max(r.width/field.width,r.height/field.height),fw=field.width*scale,fh=field.height*scale;
  const x=(r.width-fw)*.5+mark[0]*fw,y=(r.height-fh)*.55+mark[1]*fh;
  const height=Math.min(fh*mark[2],r.width*.23,150);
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
 render.dispose=()=>{dead=true;cancelAnimationFrame(raf);cancelAnimationFrame(auto);clearTimeout(walk)};
 return render;
}
