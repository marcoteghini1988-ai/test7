// Authored raster architecture, layered portal and field. One renderer for all arena galleries.
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)},wrap=(v,n)=>(v%n+n)%n,mirror=(v,lo,hi)=>lo+(hi-lo)-Math.abs(wrap(v-lo,2*(hi-lo))-(hi-lo));
export const loadPic=url=>new Promise((resolve,reject)=>{const a=new Image();a.crossOrigin='anonymous';a.onload=()=>resolve(a);a.onerror=()=>reject(Error('Arena R8: '+url));a.src=url;});
function cover(ctx,im,x,y,w,h,anchor=.5){const r=Math.max(w/im.width,h/im.height),iw=im.width*r,ih=im.height*r;ctx.drawImage(im,x+(w-iw)/2,y+(h-ih)*anchor,iw,ih);}
export function newArenaPainter(canvas,pics,bounds,count,onHit,workers=[]){
 const ctx=canvas.getContext('2d',{alpha:false}),art=document.createElement('canvas'),out=art.getContext('2d',{alpha:false});
 const {gallery,field,door}=pics;art.width=gallery.width;art.height=gallery.height;
 const closed=document.createElement('canvas');closed.width=art.width;closed.height=art.height;
 const closedCtx=closed.getContext('2d',{alpha:false});
 const stepAngle=2*Math.PI/count,cameraRadius=.42;
 const [l,t,r,b]=bounds,aw=art.width,ah=art.height,gx=l*aw,gy=t*ah,gw=(r-l)*aw,gh=(b-t)*ah;
 let lastPosition=0,lastPhase='prima',lastSettled=false,travel=0,dead=false,raf=0,walk=0,auto=0,lastMs=0;
 const gates=Array.from({length:count},()=>({open:0,texture:null}));

 function matrix(w,h,zoom=1,shift=0,ay=.5){const scale=Math.max(w/aw,h/ah)*zoom;const dw=aw*scale,dh=ah*scale;return [(w-dw)*.5+shift,(h-dh)*ay,dw,dh]}
 function portalDoor(p,out=art.getContext('2d',{alpha:false})){out.save();out.clearRect(0,0,aw,ah);cover(out,field,0,0,aw,ah,.52);
  // Two half-gates retract into the solid jamb; facade alpha cuts each gate at the real arch.
  const d=gw*.5*p,sw=door.width*.5;out.drawImage(door,0,0,sw,door.height,gx-d,gy,gw/2,gh);out.drawImage(door,sw,0,door.width-sw,door.height,gx+gw*.5+d,gy,gw*.5,gh);out.drawImage(gallery,0,0);out.restore();}
 portalDoor(0);closedCtx.drawImage(art,0,0);
 // The floor is a separate horizontal, continuous annular plane, textured
 // from the original artist's stone/metal floor. Its coordinates are resolved
 // once per screen size and rotate continuously with the world (not with the
 // wall image). This removes the old V-shaped seam and glued tile reflections.
 const floor=document.createElement('canvas'),floorCtx=floor.getContext('2d',{alpha:true});
 const sourceFloor=closedCtx.getImageData(0,0,aw,ah).data;
 let surfaceMap=null;
 function drawSurfaces(w,h,fx,dh,yaw){
  const key=w+':'+h,fw=Math.min(w,w>600?300:260),fh=Math.ceil(h*fw/w);
  if(surfaceMap?.key!==key){floor.width=fw;floor.height=fh;surfaceMap={key,image:floorCtx.createImageData(fw,fh),cols:new Float64Array(fw*4),position:NaN};}
  if(surfaceMap.position===lastPosition){ctx.drawImage(floor,0,0,w,h);return;}
  surfaceMap.position=lastPosition;
  const {image,cols}=surfaceMap,pixels=image.data;pixels.fill(0);
  const near=1-cameraRadius,cy=h/2,cx=w/2,cs=Math.cos(yaw),sn=Math.sin(yaw);
  const floorH=(b-.5)*dh*near,ceilingTop=t*.79,roofH=(.5-ceilingTop)*dh*near;
  for(let xx=0;xx<fw;xx++){
    const u=((xx+.5)*w/fw-cx)/fx,dx=sn+cs*u,dz=cs-sn*u,dot=cameraRadius*dz,A=1+u*u;
    cols[xx*4]=dx;cols[xx*4+1]=dz;
    const d=(-dot+Math.sqrt(dot*dot+A*(1-cameraRadius*cameraRadius)))/A;
    cols[xx*4+2]=cy+floorH/d;cols[xx*4+3]=cy-roofH/d;
  }
  for(let yy=0;yy<fh;yy++){
   const sy=(yy+.5)*h/fh,screenY=sy-cy,upper=screenY<0;
   if(Math.abs(screenY)<1)continue;const plane=upper?roofH:floorH,d=plane/Math.abs(screenY);
   const surfRatio=upper?ceilingTop-.5:b-.5;
   for(let xx=0;xx<fw;xx++){
    const off=xx*4,edgeY=cols[off+(upper?3:2)],fade=clamp((upper?edgeY-sy:sy-edgeY)/Math.max(3,12*h/852));
    if(fade<=0)continue;
    const px=d*cols[off],pz=cameraRadius+d*cols[off+1];
    const phi=Math.atan2(px,pz),rad=Math.hypot(px,pz);
    const yp=.5+surfRatio*near/Math.max(.09,rad-cameraRadius);
    // Fold texture coordinates past the nearest authored plane rather than
    // stretching the last scanline when a wide sweep looks along the arc.
    const sy0=upper?(yp<.006?mirror(yp,.006,.13):Math.min(ceilingTop,yp)):(yp>.994?mirror(yp,.78,.994):Math.max(b,yp));
    const realY=clamp(sy0*ah,0,ah-1),sampleY=Math.floor(realY),verticalMix=realY-sampleY;
    const row=sampleY*aw*4,dst=4*(xx+yy*fw),f=wrap(lastPosition+phi/stepAngle+.5,1);
    const x=(upper?f:.5+.26*Math.sin(2*Math.PI*f))*(aw-1),xa=Math.floor(x),frac=x-xa; 
    const p=row+xa*4,q=Math.min(row+(aw-1)*4,p+4);
    // Blend wall-to-wall material repeat boundaries. Floor's continuous bands
    // are sampled along the annular radius, without any segmented seams.
    const edge=Math.min(f,1-f),mix=upper?(1-smooth(edge/.09))*.5:0,opp=row+Math.round((1-f)*(aw-1))*4;
    const nextRow=sampleY<ah-1?aw*4:0;
    for(let c=0;c<3;c++){
     const a0=(sourceFloor[p+c]*(1-frac)+sourceFloor[q+c]*frac)*(1-mix)+sourceFloor[opp+c]*mix;
     const a1=(sourceFloor[p+c+nextRow]*(1-frac)+sourceFloor[q+c+nextRow]*frac)*(1-mix)+sourceFloor[opp+c+nextRow]*mix;
     pixels[dst+c]=a0+(a1-a0)*verticalMix;
    }
    pixels[dst+3]=Math.round(255*fade);
   }
  }
  floorCtx.putImageData(image,0,0);ctx.drawImage(floor,0,0,w,h);
 }
 // R10 actual smooth cylindrical wall. Camera moves along an annulus and
 // rays intersect the curved masonry rather than the four flat R9 planes.
 function orbit(w,h,current,fraction){
  const [mx,my,dw,dh]=matrix(w,h,1.02),camAngle=lastPosition*stepAngle;
  const near=1-cameraRadius,fx=near*dw/stepAngle,cx=w/2,cy=h/2;
  const yaw=.40*Math.sin(Math.PI*wrap(lastPosition,1)),sn=Math.sin(yaw),cs=Math.cos(yaw);
  const stride=Math.max(3,Math.round(w/180)),columns=[];
  for(let sx=0;sx<w;sx+=stride){
   const sw=Math.min(stride,w-sx),u=(sx+sw*.5-cx)/fx;
   const dx=sn+cs*u,dz=cs-sn*u,dot=cameraRadius*dz,A=1+u*u;
   const d=(-dot+Math.sqrt(dot*dot+A*(1-cameraRadius*cameraRadius)))/A;
   const phi=Math.atan2(d*dx,cameraRadius+d*dz);
   const along=lastPosition+phi/stepAngle;
   const k=wrap(Math.floor(along+.5),count),t=wrap(along+.5,1);
   const depth=near/d,ph=dh*depth,py=cy-ph*.5;
   columns.push([sx,sw,t,k,depth,ph,py]);
  }
  for(const [sx,sw,t,k,depth,ph,py] of columns){
   const src=clamp(t*aw,0,aw-1),tex=gates[k].texture||closed;
   const sample=Math.min(aw-src,Math.max(1,sw*aw/dw/depth));
   ctx.drawImage(tex,src,0,sample,ah,sx,py,sw,ph);
  }
  drawSurfaces(w,h,fx,dh,yaw);
  const ca=Math.cos(camAngle+yaw),sa=Math.sin(camAngle+yaw),ix=cameraRadius*Math.sin(camAngle),iz=cameraRadius*Math.cos(camAngle);
  const actors=[];
  for(let k=0;k<count;k++){
    if(!workers[k])continue;
    const a=k*stepAngle+(w*.79-cx)/dw*stepAngle;
    const wx=Math.sin(a)-ix,wz=Math.cos(a)-iz,z=wx*sa+wz*ca;
    if(z<=0)continue;
    const depth=near/z;
    const ax=cx+(wx*ca-wz*sa)*fx/z,ay=cy+(h*.765-cy)*depth;
    const ht=h*.205*depth,wi=ht*(workers[k].width/workers[k].height);
    if(ax+wi/2<0||ax-wi/2>w||ay-ht>h)continue;
    actors.push({k,ax,ay,ht,wi,z});
  }
  let actorHit=null;
  for(const a of actors.sort((a,b)=>b.z-a.z)){
   const box=placeActor(a.ax,a.ay,a.ht,a.wi,a.k);
   if(a.k===current)actorHit=box;
  }
  return actorHit;
 }
 function rectHit(w,h){
  const [, ,dw,dh]=matrix(w,h,1.02),near=1-cameraRadius,fx=near*dw/stepAngle,cx=w/2,cy=h/2;
  const left=(l-.5)*stepAngle,right=(r-.5)*stepAngle;
  const px=a=>cx+Math.sin(a)*fx/(Math.cos(a)-cameraRadius);
  const x0=clamp(px(left)/w),x1=clamp(px(right)/w);
  const scale=Math.max(near/(Math.cos(left)-cameraRadius),near/(Math.cos(right)-cameraRadius));
  const y0=clamp((cy+(t-.5)*dh*scale)/h),y1=clamp((cy+(b-.5)*dh*scale)/h);
  return [x0,y0,x1-x0,y1-y0];
 }
 function placeActor(dx,dy,ht,wi,i){const actor=workers[i];if(!actor)return null;ctx.save();ctx.translate(dx,dy);ctx.scale(wi*.42,ht*.036);const shadow=ctx.createRadialGradient(0,0,0,0,0,1);shadow.addColorStop(0,'#0006');shadow.addColorStop(1,'#0000');ctx.fillStyle=shadow;ctx.fillRect(-1,-1,2,2);ctx.restore();ctx.drawImage(actor,dx-wi*.5,dy-ht,wi,ht);return[dx-wi*.5,dy-ht,dx+wi*.5,dy];}
 function paint(now=performance.now()){
  if(dead||!canvas.width||!canvas.height)return;const w=canvas.width,h=canvas.height,opened=lastPhase==='aperta';
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#252c31';ctx.fillRect(0,0,w,h);
  const i=Math.round(lastPosition),current=wrap(i,count),fraction=lastPosition-i;
  if(!opened){cover(ctx,field,0,0,w,h,.55);if(lastPhase!=='prima'){ctx.fillStyle='rgba(20,25,30,.19)';ctx.fillRect(0,0,w,h);}onHit?.(null);return}
  if(travel>0){
   // Opened field is present behind the art before and during the approach, never the older arena.
   cover(ctx,field,0,0,w,h,.55);
   const q=smooth(travel),scale=Math.max(w/aw,h/ah)*(1+5*q),dw=aw*scale,dh=ah*scale,cx=(l+r)/2,cy=(t+b)/2;
   const x=(w-dw)/2*(1-q)+(w*.5-cx*dw)*q,y=(h-dh)/2*(1-q)+(h*.51-cy*dh)*q;
   if(travel<.999){ctx.save();ctx.globalAlpha=1-smooth((travel-.80)/.20);ctx.drawImage(gallery,x,y,dw,dh);ctx.restore();}
   onHit?.(null);return;
  }
  // The door remains physical: open after the selected bay has settled.
  const dt=lastMs?Math.min(40,now-lastMs):16;lastMs=now;
  let animating=false;
  for(let k=0;k<count;k++){
    const g=gates[k],target=k===current&&lastSettled&&Math.abs(fraction)<.045?1:0;
    const old=g.open;g.open=Math.abs(old-target)>.001?clamp(old+(target>old?1:-1)*dt/650):target;
    animating||=Math.abs(target-g.open)>.001;
    if(g.open===0){g.texture=null;continue}
    if(!g.texture){g.texture=document.createElement('canvas');g.texture.width=aw;g.texture.height=ah}
    if(old!==g.open)portalDoor(smooth(g.open),g.texture.getContext('2d',{alpha:false}));
  }
  const actor=orbit(w,h,current,fraction);
  const hit=lastSettled&&Math.abs(fraction)<.045?rectHit(w,h):null;
  onHit?.(hit,hit?actor:null);canvas.dataset.arenaProjection='cylindrical-orbit-r10';canvas.dataset.orbitPosition=String(lastPosition);canvas.dataset.arenaApproach=travel.toFixed(3);
  if(animating&&!auto)auto=requestAnimationFrame(ts=>{auto=0;paint(ts)});
 }
 function render(position=lastPosition,phase=lastPhase,settled=lastSettled,progress=travel){lastPosition=position;lastPhase=phase;lastSettled=settled;travel=progress;paint();}
 render.placement=()=>{const r=canvas.getBoundingClientRect();return{x:r.width*.43,y:r.height*.64,height:clamp(r.height*.17,72,180)}};
 render.approach=(done,step)=>{if(walk||dead)return false;canvas.closest('dialog')?.setAttribute('data-arena-approach','true');const at=performance.now(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;function go(now){if(dead)return;const p=reduced?1:clamp((now-at)/1800);travel=p;paint(now);step?.();if(p<1){raf=requestAnimationFrame(go);return;}done();if(!dead)walk=setTimeout(()=>{if(dead)return;walk=0;travel=0;canvas.closest('dialog')?.removeAttribute('data-arena-approach');paint();step?.();},950);}walk=-1;raf=requestAnimationFrame(go);return true;};
 render.dispose=()=>{dead=true;cancelAnimationFrame(raf);cancelAnimationFrame(auto);clearTimeout(walk);};
 return render;
}
