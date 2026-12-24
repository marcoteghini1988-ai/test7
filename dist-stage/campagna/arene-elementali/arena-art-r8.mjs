// Authored raster architecture, layered portal and field. One renderer for all arena galleries.
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)},wrap=(v,n)=>(v%n+n)%n;
export const loadPic=url=>new Promise((resolve,reject)=>{const a=new Image();a.crossOrigin='anonymous';a.onload=()=>resolve(a);a.onerror=()=>reject(Error('Arena R8: '+url));a.src=url;});
function cover(ctx,im,x,y,w,h,anchor=.5){const r=Math.max(w/im.width,h/im.height),iw=im.width*r,ih=im.height*r;ctx.drawImage(im,x+(w-iw)/2,y+(h-ih)*anchor,iw,ih);}
export function newArenaPainter(canvas,pics,bounds,count,onHit,workers=[]){
 const ctx=canvas.getContext('2d',{alpha:false}),art=document.createElement('canvas'),out=art.getContext('2d',{alpha:false});
 const {gallery,field,door}=pics;art.width=gallery.width;art.height=gallery.height;
 const [l,t,r,b]=bounds,aw=art.width,ah=art.height,gx=l*aw,gy=t*ah,gw=(r-l)*aw,gh=(b-t)*ah;
 let lastPosition=0,lastPhase='prima',lastSettled=false,travel=0,dead=false,raf=0,walk=0,auto=0,lastKey=-1,open=0,targetOpen=0,lastMs=0;
 function matrix(w,h,zoom=1,shift=0,ay=.5){const scale=Math.max(w/aw,h/ah)*zoom;const dw=aw*scale,dh=ah*scale;return [(w-dw)*.5+shift,(h-dh)*ay,dw,dh]}
 function portalDoor(p){out.save();out.clearRect(0,0,aw,ah);cover(out,field,0,0,aw,ah,.52);
  // Two half-gates retract into the solid jamb; facade alpha cuts each gate at the real arch.
  const d=gw*.5*p,sw=door.width*.5;out.drawImage(door,0,0,sw,door.height,gx-d,gy,gw/2,gh);out.drawImage(door,sw,0,door.width-sw,door.height,gx+gw*.5+d,gy,gw*.5,gh);out.drawImage(gallery,0,0);out.restore();}
 function rectHit(w,h){const [x,y,dw,dh]=matrix(w,h);return [clamp((x+l*dw)/w),clamp((y+t*dh)/h),clamp((r-l)*dw/w),clamp((b-t)*dh/h)]}
 function placeActor(w,h,i,x=0){const actor=workers[i];if(!actor)return null;const dy=h*.765,ht=h*.205,wi=ht*(actor.width/actor.height),dx=w*.79+x;ctx.save();ctx.translate(dx,dy);ctx.scale(wi*.42,ht*.036);const shadow=ctx.createRadialGradient(0,0,0,0,0,1);shadow.addColorStop(0,'#0006');shadow.addColorStop(1,'#0000');ctx.fillStyle=shadow;ctx.fillRect(-1,-1,2,2);ctx.restore();ctx.drawImage(actor,dx-wi*.5,dy-ht,wi,ht);return[dx-wi*.5,dy-ht,dx+wi*.5,dy];}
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
  // Each bay is a curved gallery panel. As the finger turns the camera, its image moves laterally,
  // with shallow projection/slope on each flank; no identical old doors or battlefield textures.
  const dt=lastMs?Math.min(40,now-lastMs):16;lastMs=now;
  if(lastKey!==i){open=0;lastKey=i;}
  targetOpen=lastSettled&&Math.abs(fraction)<.045?1:0;
  if(Math.abs(targetOpen-open)>0.001)open=clamp(open+(targetOpen>open?1:-1)*dt/650);else open=targetOpen;
  for(const z of [-1,1,0]){const rel=z-fraction;if(Math.abs(rel)>1.4)continue;const shift=-rel*w*.90;const [x,y,dw,dh]=matrix(w,h,1.02,shift);portalDoor(z===0?smooth(open):0);ctx.drawImage(art,x,y,dw,dh);}
  const actor=Math.abs(fraction)<.14&&travel===0?placeActor(w,h,current,-fraction*w*.9):null;
  const hit=lastSettled&&Math.abs(fraction)<.045?rectHit(w,h):null;
  onHit?.(hit,actor);canvas.dataset.arenaProjection='authored-gallery-r8';canvas.dataset.orbitPosition=String(lastPosition);canvas.dataset.arenaApproach=travel.toFixed(3);
  if(Math.abs(targetOpen-open)>.001&&!auto)auto=requestAnimationFrame(ts=>{auto=0;paint(ts)});
 }
 function render(position=lastPosition,phase=lastPhase,settled=lastSettled,progress=travel){lastPosition=position;lastPhase=phase;lastSettled=settled;travel=progress;paint();}
 render.placement=()=>{const r=canvas.getBoundingClientRect();return{x:r.width*.43,y:r.height*.64,height:clamp(r.height*.17,72,180)}};
 render.approach=(done,step)=>{if(walk||dead)return false;canvas.closest('dialog')?.setAttribute('data-arena-approach','true');const at=performance.now(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;function go(now){if(dead)return;const p=reduced?1:clamp((now-at)/1800);travel=p;paint(now);step?.();if(p<1){raf=requestAnimationFrame(go);return;}done();if(!dead)walk=setTimeout(()=>{if(dead)return;walk=0;travel=0;canvas.closest('dialog')?.removeAttribute('data-arena-approach');paint();step?.();},950);}walk=-1;raf=requestAnimationFrame(go);return true;};
 render.dispose=()=>{dead=true;cancelAnimationFrame(raf);cancelAnimationFrame(auto);clearTimeout(walk);};
 return render;
}
