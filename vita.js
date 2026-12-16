/* Clock and layers for the interactive backdrop. The art underneath is intact. */
(() => {
 'use strict';
 const app=document.querySelector('#app'), stage=document.querySelector('#stage'), base=document.querySelector('#base');
 const motion=matchMedia('(prefers-reduced-motion: reduce)'), wide=matchMedia('(min-aspect-ratio: 2/3)');
 const art=n=>globalThis.__SIX_ART__?.[n]||'./art/'+n;
 function layer(id,where,before=null){
   const el=document.createElement('canvas');el.id=id;el.setAttribute('aria-hidden','true');where.insertBefore(el,before);return el;
 }
 const world=layer('paesaggio-mosso',stage,document.querySelector('#strutture'));
 const distant=layer('paesaggio-largo',document.querySelector('.respiro'));
 const rain=layer('tempesta',stage,document.querySelector('#strutture'));
 const ctx=rain.getContext('2d',{alpha:true});
 let back, map, raf=0, prev=0, t=0, landImage;
 function dim(c){
   const r=c.getBoundingClientRect(), dpr=Math.min(devicePixelRatio||1,1.42);
   return [Math.max(1,Math.round(r.width*dpr)),Math.max(1,Math.round(r.height*dpr))];
 }
 function resize(){if(!shouldRun())return;
   const [w,h]=dim(rain);if(rain.width!==w||rain.height!==h){rain.width=w;rain.height=h;}
   map?.resize?.();if(wide.matches)back?.resize?.();
 }
 function initialize(){
   if(!map && base.complete&&base.naturalWidth&&globalThis.FulminePaesaggio){
     try{map=FulminePaesaggio.create(world,base,false);app.dataset.paesaggio=map?'attivo':'statico';}catch{app.dataset.paesaggio='statico';}
   }
   if(wide.matches && !landImage){
     landImage=new Image();
     landImage.onload=()=>{try{back=globalThis.FulminePaesaggio?.create(distant,landImage,true);}catch{}resize();};
     landImage.src=art('citta-natura.webp');
   }
 }
 function shouldRun(){return !motion.matches&&!document.hidden&&app.dataset.scena==='citta';}
 function draw(now){
   if(!shouldRun()){raf=0;prev=0;return;}
   if(!prev)prev=now;
   if(now-prev>=28){
     t+=Math.min(.075,(now-prev)/1000);prev=now;
     map?.draw(t);if(wide.matches)back?.draw(t);
     if(ctx){
       // The storm layer clears its own canvas before painting.
       globalThis.FulmineTempesta?.draw(ctx,t,rain.width,rain.height,app);
     }
   }
   raf=requestAnimationFrame(draw);
 }
 function refresh(){
   if(shouldRun()){initialize();resize();if(!raf)raf=requestAnimationFrame(draw);}
   else {if(raf)cancelAnimationFrame(raf);raf=0;prev=0;if(ctx)ctx.clearRect(0,0,rain.width,rain.height);}
 }
 base.addEventListener('load',refresh);
 document.addEventListener('visibilitychange',refresh);
 new MutationObserver(refresh).observe(app,{attributes:true,attributeFilter:['data-scena']});
 new ResizeObserver(resize).observe(stage);
 motion.addEventListener?.('change',refresh);wide.addEventListener?.('change',refresh);
 refresh();
})();
