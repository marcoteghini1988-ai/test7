// Authored raster architecture, layered portal and field. One renderer for all arena galleries.
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)},wrap=(v,n)=>(v%n+n)%n;
export const loadPic=url=>new Promise((resolve,reject)=>{const a=new Image();a.crossOrigin='anonymous';a.onload=()=>resolve(a);a.onerror=()=>reject(Error('Arena R8: '+url));a.src=url;});
function cover(ctx,im,x,y,w,h,anchor=.5){const r=Math.max(w/im.width,h/im.height),iw=im.width*r,ih=im.height*r;ctx.drawImage(im,x+(w-iw)/2,y+(h-ih)*anchor,iw,ih);}
export function newArenaPainter(canvas,pics,bounds,count,onHit,workers=[]){
 const ctx=canvas.getContext('2d',{alpha:false}),art=document.createElement('canvas'),out=art.getContext('2d',{alpha:false});
 const {gallery,field,door}=pics;art.width=gallery.width;art.height=gallery.height;
 const closed=document.createElement('canvas');closed.width=art.width;closed.height=art.height;
 const closedCtx=closed.getContext('2d',{alpha:false});
 const stepAngle=2*Math.PI/count,halfWidth=Math.tan(stepAngle/2),cameraRadius=.32;
 const [l,t,r,b]=bounds,aw=art.width,ah=art.height,gx=l*aw,gy=t*ah,gw=(r-l)*aw,gh=(b-t)*ah;
 let lastPosition=0,lastPhase='prima',lastSettled=false,travel=0,dead=false,raf=0,walk=0,auto=0,lastMs=0;
 const gates=Array.from({length:count},()=>({open:0,texture:null}));

 function matrix(w,h,zoom=1,shift=0,ay=.5){const scale=Math.max(w/aw,h/ah)*zoom;const dw=aw*scale,dh=ah*scale;return [(w-dw)*.5+shift,(h-dh)*ay,dw,dh]}
 function portalDoor(p,out=art.getContext('2d',{alpha:false})){out.save();out.clearRect(0,0,aw,ah);cover(out,field,0,0,aw,ah,.52);
  // Two half-gates retract into the solid jamb; facade alpha cuts each gate at the real arch.
  const d=gw*.5*p,sw=door.width*.5;out.drawImage(door,0,0,sw,door.height,gx-d,gy,gw/2,gh);out.drawImage(door,sw,0,door.width-sw,door.height,gx+gw*.5+d,gy,gw*.5,gh);out.drawImage(gallery,0,0);out.restore();}
 portalDoor(0);closedCtx.drawImage(art,0,0);
 // A circular dolly runs inside a continuous ring of arcade bays. Each vertical
 // ray actually intersects the near-facing architectural plane. Texture columns
 // have independent depth, so jambs, arches, ceiling and floor foreshorten while
 // crossing a corner instead of swapping full-size screenshots.
 function orbit(w,h,current,fraction){
  const [mx,my,dw,dh]=matrix(w,h,1.02),camAngle=lastPosition*stepAngle;
  const fx=(1-cameraRadius)*dw/(2*halfWidth),cx=w/2,cy=h/2;
  const ca=Math.cos(camAngle),sa=Math.sin(camAngle),ix=cameraRadius*sa,iz=cameraRadius*ca;
  const faces=[];
  for(let n=0;n<count;n++){
   const a=n*stepAngle,nx=Math.sin(a),nz=Math.cos(a);
   faces.push([nx,nz,1-ix*nx-iz*nz]);
  }
  const stride=Math.max(3,Math.round(w/180)),columns=[];let minDepth=Infinity;
  for(let sx=0;sx<w;sx+=stride){
   const sw=Math.min(stride,w-sx),u=(sx+sw*.5-cx)/fx;
   const dx=sa+ca*u,dz=ca-sa*u;
   let d=Infinity,tx=0,k=-1;
   for(let n=0;n<count;n++){
    const [nx,nz,num]=faces[n],den=dx*nx+dz*nz;if(den<=.00001)continue;
    const z=num/den;if(z<=0||z>=d)continue;
    const t=(ix+z*dx)*nz-(iz+z*dz)*nx;
    if(Math.abs(t)>halfWidth+1e-5)continue;
    d=z;tx=t;k=n;
   }
   if(k<0)continue;
   const depth=(1-cameraRadius)/d;minDepth=Math.min(minDepth,depth);columns.push([sx,sw,tx,k,depth]);
  }
  // Preserve the vertical perspective across the whole scene while its outer
  // flanks move away. Keep all rays within authored pixels, no stretched edges.
  const vseat=Math.max(1,h/(dh*minDepth));
  for(const [sx,sw,tx,k,depth] of columns){
   const ph=dh*depth*vseat,py=cy-ph*.5;
   const src=clamp((tx/halfWidth+1)*.5*aw,0,aw-1);
   const tex=gates[k].texture||closed;
   const sample=Math.min(aw-src,Math.max(1,sw*aw/dw/depth));
   ctx.drawImage(tex,src,0,sample,ah,sx,py,sw,ph);
  }
  // Existing attendants are also anchored to their own bay; project their
  // floor position instead of hiding them halfway through a swipe.
  const actors=[];
  for(let k=0;k<count;k++){
    if(!workers[k])continue;
    const [nx,nz]=faces[k],t=(w*.79-cx)/dw*2*halfWidth;
    const wx=nx+t*nz-ix,wz=nz-t*nx-iz,z=wx*sa+wz*ca;
    if(z<=0)continue;
    const depth=(1-cameraRadius)/z;
    const ax=cx+(wx*ca-wz*sa)*fx/z,ay=cy+(h*.765-cy)*depth*vseat;
    const ht=h*.205*depth*vseat,wi=ht*(workers[k].width/workers[k].height);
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
 function rectHit(w,h){const [x,y,dw,dh]=matrix(w,h,1.02);return [clamp((x+l*dw)/w),clamp((y+t*dh)/h),clamp((r-l)*dw/w),clamp((b-t)*dh/h)]}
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
  onHit?.(hit,hit?actor:null);canvas.dataset.arenaProjection='perspective-orbit-r9';canvas.dataset.orbitPosition=String(lastPosition);canvas.dataset.arenaApproach=travel.toFixed(3);
  if(animating&&!auto)auto=requestAnimationFrame(ts=>{auto=0;paint(ts)});
 }
 function render(position=lastPosition,phase=lastPhase,settled=lastSettled,progress=travel){lastPosition=position;lastPhase=phase;lastSettled=settled;travel=progress;paint();}
 render.placement=()=>{const r=canvas.getBoundingClientRect();return{x:r.width*.43,y:r.height*.64,height:clamp(r.height*.17,72,180)}};
 render.approach=(done,step)=>{if(walk||dead)return false;canvas.closest('dialog')?.setAttribute('data-arena-approach','true');const at=performance.now(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;function go(now){if(dead)return;const p=reduced?1:clamp((now-at)/1800);travel=p;paint(now);step?.();if(p<1){raf=requestAnimationFrame(go);return;}done();if(!dead)walk=setTimeout(()=>{if(dead)return;walk=0;travel=0;canvas.closest('dialog')?.removeAttribute('data-arena-approach');paint();step?.();},950);}walk=-1;raf=requestAnimationFrame(go);return true;};
 render.dispose=()=>{dead=true;cancelAnimationFrame(raf);cancelAnimationFrame(auto);clearTimeout(walk);};
 return render;
}
