/* Back-to-front: source, accepted water, moving clouds, cut-out vegetation,
 * lightning and rain, then interactive buildings and near rain. */
(() => {
 'use strict';
 const app=document.querySelector('#app'),stage=document.querySelector('#stage'),base=document.querySelector('#base');
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),wide=matchMedia('(min-aspect-ratio: 2/3)');
 const touch=matchMedia('(pointer: coarse)'),touchAlso=matchMedia('(any-pointer: coarse)');
 // A foldable or touch tablet keeps the phone composition, irrespective of width.
 const handheld=()=>touch.matches||((navigator.maxTouchPoints||0)>1&&touchAlso.matches);
 const extended=()=>wide.matches&&!handheld();
 const art=n=>globalThis.__SIX_ART__?.[n]||'./art/'+n;
 function layer(id,where,before=null){
   const el=document.createElement('canvas');el.id=id;el.setAttribute('aria-hidden','true');where.insertBefore(el,before);return el;
 }
 const building=document.querySelector('#strutture'), wings=document.querySelector('.respiro');
 const pack=(large)=> {
   const p=large?wings:stage,b=large?null:building;
   return {
     large,
     cAcqua:layer(large?'paesaggio-largo':'paesaggio-mosso',p,b),
     cNuvole:layer(large?'nuvole-largo':'nuvole-citta',p,b),
     cPiante:layer(large?'piante-largo':'piante-citta',p,b)
   };
 };
 const map=pack(false),sides=pack(true),rain=layer('tempesta',stage,building),ctx=rain.getContext('2d',{alpha:true});
 const front=layer('pioggia-vicina',stage),frontCtx=front.getContext('2d',{alpha:true});
 let raf=0,prev=0,t=0,landImage;
 globalThis.FulmineAbitanti?.create(document.querySelector('#abitanti'));
 function dim(c){
   const r=c.getBoundingClientRect(), dpr=Math.min(devicePixelRatio||1,1.42);
   return [Math.max(1,Math.round(r.width*dpr)),Math.max(1,Math.round(r.height*dpr))];
 }
 function sizeCanvas(canvas){
   const [w,h]=dim(canvas);
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
 }
 function sizes(p){
   p.acqua?.resize?.();
   sizeCanvas(p.cNuvole);p.nuvole?.resize?.();
   sizeCanvas(p.cPiante);p.piante?.resize?.();
 }
 function resize(){if(!shouldRun())return;sizeCanvas(rain);sizeCanvas(front);sizes(map);if(extended())sizes(sides);}
 function make(p,img){
   if(p.initialized||!img.complete||!img.naturalWidth)return;
   p.initialized=true;
   try{p.acqua=globalThis.FulminePaesaggio?.create(p.cAcqua,img,p.large);}catch{}
   if(!p.large)app.dataset.paesaggio=p.acqua?'attivo':'statico';
   try{p.nuvole=globalThis.FulmineNuvole?.create(p.cNuvole,img,p.large);}catch{}
   if(p.nuvole)p.cNuvole.dataset.ready='true';
   try{
     Promise.resolve(globalThis.FulminePiante?.load(p.cPiante,p.large)).then(x=>{
       p.piante=x;if(x){p.cPiante.dataset.ready='true';resize();}
     }).catch(()=>{});
   }catch{}
   resize();
 }
 function initialize(){
   make(map,base);
   if(extended()&&!landImage){
     landImage=new Image();landImage.onload=()=>make(sides,landImage);
     landImage.src=art('citta-natura.webp');
   }
 }
 function shouldRun(){return !motion.matches&&!document.hidden&&app.dataset.scena==='citta';}
 function drawPack(p){
   p.acqua?.draw(t);p.nuvole?.draw(t);p.piante?.draw(t);
 }
 function draw(now){
   if(!shouldRun()){raf=0;prev=0;return;}
   if(!prev)prev=now;
   if(now-prev>=28){
     t+=Math.min(.075,(now-prev)/1000);prev=now;
     drawPack(map);if(extended())drawPack(sides);
     if(ctx)globalThis.FulmineTempesta?.draw(ctx,t,rain.width,rain.height,app);
     if(frontCtx)globalThis.FulmineTempesta?.foreground(frontCtx,t,front.width,front.height);
   }
   raf=requestAnimationFrame(draw);
 }
 function refresh(){
   app.dataset.inquadratura=handheld()?'compatta':'estesa';
   if(shouldRun()){initialize();resize();if(!raf)raf=requestAnimationFrame(draw);}
   else {if(raf)cancelAnimationFrame(raf);raf=0;prev=0;if(ctx)ctx.clearRect(0,0,rain.width,rain.height);}
 }
 base.addEventListener('load',refresh); document.addEventListener('visibilitychange',refresh);
 new MutationObserver(refresh).observe(app,{attributes:true,attributeFilter:['data-scena']});
 new ResizeObserver(resize).observe(stage);
 motion.addEventListener?.('change',refresh);wide.addEventListener?.('change',refresh);
 touch.addEventListener?.('change',refresh);touchAlso.addEventListener?.('change',refresh);
 refresh();
})();
