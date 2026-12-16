/* Painted local workers. The atlas contains only transparent, registered
 * figurative poses. Nothing in this layer changes the scenery or game state. */
(() => {
 'use strict';
 const W=550,H=979,CELL=128;
 const name='abitanti-artigiani.webp';
 const lanternGlass=[[47,40],[46.5,40],[46,39],[45.5,38.5],[45,37],[44.5,36.5]];
 const locals=[
   {job:'riparazione-rame',base:[287,278],size:30.51,offset:1.04,period:7.8,
    score:[[.48,0],[.12,1],[.22,2],[.13,3],[.22,4],[.45,5],[.18,4],[.22,5],[.22,4],[.86,5],[.21,4],[.20,3],[.21,2],[.17,1],[1.38,0]]},
   {job:'controllo-lanterna',base:[276,754],size:36.16,offset:.34,period:10.1,
    score:[[1.63,0],[.23,1],[.25,2],[.21,3],[.27,4],[1.22,5],[.55,4],[.87,5],[.50,4],[.30,3],[.29,2],[.21,1],[.84,0]]}
 ];
 function create(container){
   if(!container?.append) return null;
   const media=matchMedia('(prefers-reduced-motion: reduce)');
   const cv=document.createElement('canvas');
   cv.width=W;cv.height=H;
   cv.style.cssText='display:block;width:100%;height:100%;pointer-events:none';
   cv.setAttribute('aria-hidden','true');
   container.setAttribute('aria-hidden','true');
   if(getComputedStyle(container).position==='static') Object.assign(container.style,{position:'absolute',inset:'0'});
   container.style.pointerEvents='none';
   const ctx=cv.getContext('2d',{alpha:true});
   const app=container.closest('[data-scena]');
   if(!ctx)return null;
   container.append(cv);
   const img=new Image();
   img.decoding='async';
   function pose(now,worker){
     const count=worker.score.reduce((sum,[duration])=>sum+duration,0);
     let beat=((now+worker.offset)%worker.period+worker.period)%worker.period;
     beat*=count/worker.period;
     for(const [duration,frame] of worker.score) {
       if(beat<=duration) return frame;
       beat-=duration;
     }
     return 0;
   }
   function ground(x,y,rx,ry,angle){
     ctx.save();ctx.translate(x,y);ctx.rotate(angle);
     ctx.scale(rx,ry);
     const g=ctx.createRadialGradient(0,0,0,0,0,1);
     g.addColorStop(0,'rgba(15,26,34,.54)');
     g.addColorStop(.59,'rgba(20,29,33,.27)');
     g.addColorStop(1,'rgba(14,22,29,0)');
     ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);
     ctx.restore();
   }
   let last=[-1,-1],readyFlag=false;
   function draw(t){
     if(!readyFlag||!Number.isFinite(t)) return;
     const frames=locals.map(w=>pose(t,w));
     if(frames.every((n,i)=>n===last[i])) return;
     last=frames;
     ctx.clearRect(0,0,W,H);
     ctx.imageSmoothingEnabled=true;
     ctx.imageSmoothingQuality='high';
     locals.forEach((worker,i)=>{
       const [x,y]=worker.base,size=worker.size,frame=frames[i];
       ground(x+2.35,y+.3,worker.size*.35,worker.size*.095,-.21);
       ctx.drawImage(img,frame*CELL,i*CELL,CELL,CELL,x-size*.5,y-size*.90625,size,size);
       // Local reflected light only, aligned with the actual lamp painted in this pose.
       if(i===1){
         const [lx,ly]=lanternGlass[frame], ox=x-size*.5+lx*size/CELL,oy=y-size*.90625+ly*size/CELL,r=2.7;
         const glow=ctx.createRadialGradient(ox,oy,0,ox,oy,r);
         glow.addColorStop(0,'rgba(255,215,146,.37)');
         glow.addColorStop(.42,'rgba(251,187,97,.14)');
         glow.addColorStop(1,'rgba(255,188,109,0)');
         ctx.fillStyle=glow;ctx.fillRect(ox-r,oy-r,2*r,2*r);
       }
     });
   }
   let r=0,stamp=0,t=0,destroyed=false;
   function shown(){return !destroyed&&!document.hidden&&(!app||app.dataset.scena==='citta');}
   function tick(now){
     r=0;
     if(!shown()||media.matches||!readyFlag)return;
     if(stamp)t+=Math.min(.10,(now-stamp)/1000);
     stamp=now;draw(t);
     r=requestAnimationFrame(tick);
   }
   function refresh(){
     container.hidden=app?.dataset.scena?app.dataset.scena!=='citta':false;
     if(shown()&&readyFlag&&!media.matches){
       if(!r)r=requestAnimationFrame(tick);
     }else{
       cancelAnimationFrame(r);r=0;stamp=0;
       if(shown()&&readyFlag)draw(0);
     }
   }
   const ob=app?new MutationObserver(refresh):null;
   ob?.observe(app,{attributes:true,attributeFilter:['data-scena']});
   document.addEventListener('visibilitychange',refresh);media.addEventListener('change',refresh);
   const ready=new Promise((resolve,reject)=>{
     img.onload=()=>{
       if(img.naturalWidth!==CELL*6||img.naturalHeight!==CELL*2) return reject(new Error('Atlante abitanti di dimensioni errate'));
       readyFlag=true;cv.dataset.ready='true';draw(0);refresh();resolve(true);
     };
     img.onerror=()=>reject(new Error('Immagine degli abitanti non disponibile'));
   });
   ready.catch(()=>{});
   img.src=globalThis.__SIX_ART__?.[name]||'./art/'+name;
   return {draw,ready,destroy(){
     destroyed=true;cancelAnimationFrame(r);ob?.disconnect();document.removeEventListener('visibilitychange',refresh);media.removeEventListener('change',refresh);cv.remove();
   }};
 }
 globalThis.FulmineAbitanti={create};
})();
