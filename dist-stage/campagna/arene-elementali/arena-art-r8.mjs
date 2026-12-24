// R12: first-person promenade on a physical ring. Independent concave outer
// and convex inner boundaries, floor/roof in the same world, gates on INSIDE.
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)},wrap=(v,n)=>(v%n+n)%n,tri=(v)=>1-Math.abs(wrap(v,2)-1);
const TAU=Math.PI*2;
export const loadPic=url=>new Promise((resolve,reject)=>{const a=new Image();a.crossOrigin='anonymous';a.onload=()=>resolve(a);a.onerror=()=>reject(Error('Arena: '+url));a.src=url;});
function cover(ctx,im,x,y,w,h,anchor=.5){const r=Math.max(w/im.width,h/im.height),iw=im.width*r,ih=im.height*r;ctx.drawImage(im,x+(w-iw)/2,y+(h-ih)*anchor,iw,ih);}
export function newArenaPainter(canvas,pics,bounds,count,onHit,workers=[]){
 const ctx=canvas.getContext('2d',{alpha:false}),{gallery,field,door}=pics;
 const aw=gallery.width,ah=gallery.height,[l,t,r,b]=bounds;
 const gx=l*aw,gy=t*ah,gw=(r-l)*aw,gh=(b-t)*ah;
 const make=(alpha=false)=>{const c=document.createElement('canvas');c.width=aw;c.height=ah;return[c,c.getContext('2d',{alpha})]};
 const [closed,closedCtx]=make(),[openTex,openCtx]=make(),[surface,surfaceCtx]=make(true);
 function portal(p,target){target.clearRect(0,0,aw,ah);cover(target,field,0,0,aw,ah,.52);
  const dis=gw*.5*p,sw=door.width*.5;
  target.drawImage(door,0,0,sw,door.height,gx-dis,gy,gw/2,gh);
  target.drawImage(door,sw,0,door.width-sw,door.height,gx+gw*.5+dis,gy,gw*.5,gh);
  target.drawImage(gallery,0,0);
 }
 portal(0,closedCtx);portal(1,openCtx);
 const source=closedCtx.getImageData(0,0,aw,ah).data;
 // Dimensions are metres in a single world. Walking is on the annulus, not
 // a camera at the middle of a cylinder looking out at repeating postcards.
 const inner=4.8,outer=8.2,walkR=6.9,roof=3.65,eye=1.62,sector=TAU/count;
 const wallTop=Math.max(0,t-(b-t)*.47),wallHeight=b-wallTop;
 let lastPosition=0,lastPhase='prima',lastSettled=false,travel=0,dead=false,raf=0,auto=0,walk=0,lastMs=0,motionDirection=1,lookDirection=1,previous=0;
 const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const gates=Array.from({length:count},()=>({open:0,texture:null,scratch:null}));
 function intersection(px,pz,dx,dz,rad,far=false){
  const A=dx*dx+dz*dz,B=px*dx+pz*dz,C=px*px+pz*pz-rad*rad,D=B*B-A*C;
  if(D<0)return Infinity;const s=Math.sqrt(D),a=(-B-s)/A,b=(-B+s)/A;
  return far?(b>.001?b:Infinity):(a>.001?a:b>.001?b:Infinity);
 }
 function camera(w,h){
  const theta=lastPosition*sector,between=Math.sin(Math.PI*wrap(lastPosition,1));
  // Face the doorway obliquely at rest; while travelling look down the
  // curved corridor in the direction of walking. No straight-room swap.
  const bias=lookDirection*(.24+1.10*between);
  const q=smooth(travel),rad=walkR-(walkR-inner+.35)*q;
  const heading=theta+Math.PI-bias*(1-q),dx=Math.sin(heading),dz=Math.cos(heading);
  return{theta,px:rad*Math.sin(theta),pz:rad*Math.cos(theta),dx,dz,rx:dz,rz:-dx,
    fx:Math.max(w*.65,h*.35),cx:w*.5,cy:h*.43,ey:eye,rad};
 }
 function ray(cam,u){
  const dx=cam.dx+cam.rx*u,dz=cam.dz+cam.rz*u;
  const near=intersection(cam.px,cam.pz,dx,dz,inner),far=intersection(cam.px,cam.pz,dx,dz,outer,true);
  const inwall=near<far,dist=inwall?near:far,xx=cam.px+dx*dist,zz=cam.pz+dz*dist,theta=Math.atan2(xx,zz);
  return{dx,dz,dist,inwall,theta,k:wrap(Math.floor(theta/sector+.5),count),u:wrap(theta/sector+.5,1)};
 }
 function sample(pixels,at,x,y){
  x=clamp(x,0,aw-1.001);y=clamp(y,0,ah-1.001);
  const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,p=(iy*aw+ix)*4,q=p+aw*4;
  for(let c=0;c<3;c++){
   const a=source[p+c]+(source[p+4+c]-source[p+c])*fx,b=source[q+c]+(source[q+4+c]-source[q+c])*fx;
   pixels[at+c]=a+(b-a)*fy;
  }
  pixels[at+3]=255;
 }
 let surf=null;
 function planes(w,h,cam){
  const sw=Math.min(w,w>600?380:325),sh=Math.ceil(h*sw/w);
  if(!surf||surf.w!==sw||surf.h!==sh){surface.width=sw;surface.height=sh;surf={w:sw,h:sh,image:surfaceCtx.createImageData(sw,sh)};}
  const pixels=surf.image.data;pixels.fill(0);const rays=Array.from({length:sw},(_,x)=>ray(cam,((x+.5)*w/sw-cam.cx)/cam.fx));
  for(let y=0;y<sh;y++){
   const sy=(y+.5)*h/sh-cam.cy,up=sy<0;
   if(Math.abs(sy)<.1)continue;
   const d=(up?roof-cam.ey:cam.ey)*cam.fx/Math.abs(sy);
   for(let x=0;x<sw;x++){
    const a=rays[x];if(d>=a.dist)continue;
    const px=cam.px+a.dx*d,pz=cam.pz+a.dz*d,rad=Math.hypot(px,pz);
    if(rad<inner-.015||rad>outer+.015)continue;
    const theta=Math.atan2(px,pz),u=wrap(theta/sector+.5,1),v=clamp((rad-inner)/(outer-inner));
    // The stone/metal bands remain constant in radius and cross every bay
    // without corners. The original raster floor and roof provide texture.
    const tx=up?(.08+.27*tri(u*4)):(.22+.56*tri(u*3));
    const ty=up?(.025+.16*tri(v*2)):(b+.025+Math.min(.11,(1-b)*.42)*v);
    const at=(y*sw+x)*4;sample(pixels,at,tx*(aw-1),ty*(ah-1));
    // Gentle physically consistent distance falloff on the materials.
    const light=clamp((up?.76:1.04)-d*.018,.62,1);
    pixels[at]*=light;pixels[at+1]*=light;pixels[at+2]*=light;
   }
  }
  surfaceCtx.putImageData(surf.image,0,0);ctx.drawImage(surface,0,0,w,h);
 }
 function passage(w,h,cam,current,settled){
  const stride=w>600?3:2,hit={x0:Infinity,x1:-Infinity,y0:Infinity,y1:-Infinity};let actorHit=null;
  for(let x=0;x<w;x+=stride){
   const sw=Math.min(stride,w-x),u=(x+sw*.5-cam.cx)/cam.fx,a=ray(cam,u);
   const tex=a.inwall?(gates[a.k].texture||closed):closed;
   // Outer masonry has no doors. Only the original side jamb/stone texture
   // is mirrored around the exterior circumference as a continuous strip.
   const texU=v=>v.inwall?v.u:((l*.90)*tri((v.theta/sector+.25)*4)+.03);
   const tx=texU(a);
   const top=cam.cy-(roof-cam.ey)*cam.fx/a.dist,bot=cam.cy+cam.ey*cam.fx/a.dist,ph=bot-top;
   const leftRay=ray(cam,(x-cam.cx)/cam.fx),rightRay=ray(cam,(x+sw-cam.cx)/cam.fx);
   const continuous=leftRay.inwall===a.inwall&&rightRay.inwall===a.inwall&&(!a.inwall||leftRay.k===rightRay.k);
   const sampleWidth=continuous?clamp(Math.abs(texU(rightRay)-texU(leftRay))*aw,.5,20):1;
   const sx=clamp(tx*(aw-1)-sampleWidth*.5,0,aw-sampleWidth);
   ctx.drawImage(tex,sx,wallTop*ah,sampleWidth,wallHeight*ah,x,top,sw,ph);
   if(!a.inwall){ctx.fillStyle='rgba(0,0,0,.13)';ctx.fillRect(x,top,sw,ph);}
   if(a.inwall&&a.k===current&&a.u>=l&&a.u<=r){
    const y0=top+(t-wallTop)/wallHeight*ph;
    hit.x0=Math.min(hit.x0,x);hit.x1=Math.max(hit.x1,x+sw);hit.y0=Math.min(hit.y0,y0);hit.y1=Math.max(hit.y1,bot);
   }
  }
  planes(w,h,cam);
  // Resident workers stand on the corridor's inner edge, projected in the
  // exact same spatial coordinate system as each portal.
  const actors=[];
  for(let k=0;k<count;k++){
   const im=workers[k];if(!im)continue;
   const th=(k+.32)*sector,rr=inner+.36,wx=rr*Math.sin(th)-cam.px,wz=rr*Math.cos(th)-cam.pz;
   const z=wx*cam.dx+wz*cam.dz;if(z<.20)continue;
   const ax=cam.cx+(wx*cam.rx+wz*cam.rz)*cam.fx/z,ay=cam.cy+cam.ey*cam.fx/z,ht=1.64*cam.fx/z,wi=ht*im.width/im.height;
   if(ax+wi/2<0||ax-wi/2>w||ay-ht>h)continue;actors.push({k,im,ax,ay,ht,wi,z});
  }
  for(const a of actors.sort((a,b)=>b.z-a.z)){
   const {im,k,ax,ay,ht,wi}=a;
   ctx.save();ctx.translate(ax,ay);ctx.scale(wi*.42,ht*.036);const shadow=ctx.createRadialGradient(0,0,0,0,0,1);shadow.addColorStop(0,'#0006');shadow.addColorStop(1,'#0000');ctx.fillStyle=shadow;ctx.fillRect(-1,-1,2,2);ctx.restore();
   ctx.drawImage(im,ax-wi*.5,ay-ht,wi,ht);
   if(k===current)actorHit=[ax-wi*.5,ay-ht,ax+wi*.5,ay];
  }
  const rect=Number.isFinite(hit.x0)?[clamp(hit.x0/w),clamp(hit.y0/h),clamp(hit.x1/w)-clamp(hit.x0/w),clamp(hit.y1/h)-clamp(hit.y0/h)]:null;
  return{rect:settled?rect:null,actorHit};
 }
 function paint(now=performance.now()){
  if(dead||!canvas.width||!canvas.height)return;
  const w=canvas.width,h=canvas.height,opened=lastPhase==='aperta';
  ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.fillStyle='#252c31';ctx.fillRect(0,0,w,h);
  const i=Math.round(lastPosition),current=wrap(i,count),fraction=lastPosition-i;
  // Before the boss, the player stands in the field where the existing boss
  // and Mother Machine overlays live. Never unlock gallery modes in ruins.
  if(!opened){cover(ctx,field,0,0,w,h,.55);if(lastPhase!=='prima'){ctx.fillStyle='rgba(20,25,30,.19)';ctx.fillRect(0,0,w,h);}onHit?.(null);return;}
  lookDirection+=reduceMotion.matches?motionDirection-lookDirection:clamp(motionDirection-lookDirection,-.17,.17);
  const cam=camera(w,h);
  if(travel>=.85||cam.rad<=inner+.04){
   cover(ctx,field,0,0,w,h,.55);onHit?.(null);return;
  }
  const dt=lastMs?Math.min(40,now-lastMs):16;lastMs=now;
  let animating=Math.abs(motionDirection-lookDirection)>.01;
  for(let k=0;k<count;k++){
   const g=gates[k],target=k===current&&lastSettled&&Math.abs(fraction)<.045?1:0,old=g.open;
   g.open=reduceMotion.matches?target:Math.abs(old-target)>.001?clamp(old+(target>old?1:-1)*dt/650):target;
   animating||=Math.abs(target-g.open)>.001;
   if(g.open===0){g.texture=null;continue}
   if(g.open===1){g.texture=openTex;continue}
   if(!g.scratch)g.scratch=make()[0];g.texture=g.scratch;
   if(old!==g.open)portal(smooth(g.open),g.texture.getContext('2d',{alpha:false}));
  }
  const hit=passage(w,h,cam,current,lastSettled&&Math.abs(fraction)<.045&&!travel);
  if(travel>.65){ctx.save();ctx.globalAlpha=smooth((travel-.65)/.2);cover(ctx,field,0,0,w,h,.55);ctx.restore();}
  onHit?.(hit.rect,hit.rect?hit.actorHit:null);
  canvas.dataset.arenaProjection='physical-annulus-r12';canvas.dataset.orbitPosition=String(lastPosition);canvas.dataset.arenaApproach=travel.toFixed(3);
  if(animating&&!auto)auto=requestAnimationFrame(ts=>{auto=0;paint(ts)});
 }
 function render(position=lastPosition,phase=lastPhase,settled=lastSettled,progress=travel){
  const d=position-previous;if(Math.abs(d)>.0001&&Math.abs(d)<count*.75)motionDirection=d>0?1:-1;
  previous=position;lastPosition=position;lastPhase=phase;lastSettled=settled;travel=progress;paint();
 }
 render.placement=()=>{const r=canvas.getBoundingClientRect();return{x:r.width*.43,y:r.height*.64,height:clamp(r.height*.17,72,180)}};
 render.approach=(done,step)=>{if(walk||dead)return false;canvas.closest('dialog')?.setAttribute('data-arena-approach','true');const at=performance.now(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function go(now){if(dead)return;const p=reduced?1:clamp((now-at)/1800);travel=p;paint(now);step?.();if(p<1){raf=requestAnimationFrame(go);return;}done();if(!dead)walk=setTimeout(()=>{if(dead)return;walk=0;travel=0;canvas.closest('dialog')?.removeAttribute('data-arena-approach');paint();step?.();},950);}
  walk=-1;raf=requestAnimationFrame(go);return true;};
 render.dispose=()=>{dead=true;cancelAnimationFrame(raf);cancelAnimationFrame(auto);clearTimeout(walk);};
 return render;
}
