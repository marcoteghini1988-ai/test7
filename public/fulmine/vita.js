/* One weather clock. The portrait map owns every playable feature; on wider
 * displays only the air continues across the adjoining cliff artwork. */
(() => {
 'use strict';
 const app=document.querySelector('#app'),stage=document.querySelector('#stage'),
   base=document.querySelector('#base'),building=document.querySelector('#strutture'),
   view=document.querySelector('#territorio');
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),wide=matchMedia('(min-aspect-ratio: 2/3)');
 const touch=matchMedia('(pointer: coarse)'),touchAlso=matchMedia('(any-pointer: coarse)');
 const handheld=()=>touch.matches||((navigator.maxTouchPoints||0)>1&&touchAlso.matches);
 function layer(id,where,before=null){
   const el=document.createElement('canvas');el.id=id;el.setAttribute('aria-hidden','true');where.insertBefore(el,before);return el;
 }
 const water=layer('paesaggio-mosso',stage,building),cloud=layer('nuvole-citta',stage,building),
   plants=layer('piante-citta',stage,building),rain=layer('tempesta',stage,building),front=layer('pioggia-vicina',stage),
   flank=layer('meteo-laterale',app,stage),sky=layer('cielo-torre',view.parentNode),drops=layer('pioggia-torre',view.parentNode);
 const ctx=rain.getContext('2d'),frontCtx=front.getContext('2d'),sideCtx=flank.getContext('2d'),lensCtx=drops.getContext('2d');
 flank.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
 for(const c of [sky,drops])c.style.cssText='position:absolute;top:3%;left:0;width:100%;height:94%;pointer-events:none';
 let raf=0,prev=0,t=0,initialized=false,acqua,nuvole,piante,osservatorio,host;
 try{host=window.frameElement?.closest('#collaudo-fulmine');}catch{}
 const tower=()=>['torre','binocolo'].includes(app.dataset.scena);
 const visible=()=>!document.hidden&&!host?.hidden&&app.dataset.scena!=='home';
 const playing=()=>visible()&&!motion.matches&&(app.dataset.scena==='citta'||tower());
 function size(c,max=1.42){
   const dpr=Math.min(devicePixelRatio||1,max);
   const w=Math.max(1,Math.round(c.clientWidth*dpr)),h=Math.max(1,Math.round(c.clientHeight*dpr));
   if(c.width!==w||c.height!==h){c.width=w;c.height=h;}
 }
 function resize(){
   if(!playing())return;
   if(tower()){size(sky,2);size(drops,2);osservatorio?.resize();return;}
   size(rain);size(front);size(plants);acqua?.resize?.();nuvole?.resize?.();
   if(wide.matches)size(flank,1);
 }
 function initialize(){
   if(!base.complete||!base.naturalWidth)return;
   if(tower()){
     if(!osservatorio&&view.complete&&view.naturalWidth){
       try{osservatorio=globalThis.FulmineNuvole?.create(sky,view,false,true);}catch{}
     }
     return;
   }
   if(initialized)return;
   initialized=true;
   try{acqua=globalThis.FulminePaesaggio?.create(water,base,false);}catch{}
   app.dataset.paesaggio=acqua?'attivo':'statico';
   try{nuvole=globalThis.FulmineNuvole?.create(cloud,base,false);}catch{}
   if(nuvole)cloud.dataset.ready='true';
   globalThis.FulminePiante?.load(plants,false).then(x=>{
     piante=x;if(x){plants.dataset.ready='true';resize();}
   }).catch(()=>{});
 }
 function paint(){
   const storm=globalThis.FulmineTempesta;
   if(tower()){
     osservatorio?.draw(t);
     if(lensCtx)storm?.draw(lensCtx,t,drops.width,drops.height,app,true);
     return;
   }
   acqua?.draw(t);nuvole?.draw(t);piante?.draw(t);
   if(ctx)storm?.draw(ctx,t,rain.width,rain.height,app);
   if(frontCtx)storm?.foreground(frontCtx,t,front.width,front.height,app);
   if(!flank.hidden&&sideCtx)storm?.flanks(sideCtx,t,flank.width,flank.height,rain.width/rain.height,app);
 }
 function draw(now){
   if(!playing()){raf=0;prev=0;return;}
   if(!prev)prev=now;
   if(now-prev>=28){t+=Math.min(.13,(now-prev)/1000);prev=now;paint();}
   raf=requestAnimationFrame(draw);
 }
 function refresh(){
   app.dataset.inquadratura=handheld()?'compatta':'estesa';
   const active=visible();
   if(app.dataset.presente!==String(active)){
     app.dataset.presente=String(active);app.dispatchEvent(new CustomEvent('fulmine:presenza'));
   }
   flank.hidden=!playing()||tower()||!wide.matches;
   drops.hidden=sky.hidden=!playing()||!tower();
   if(playing()){
     initialize();resize();
     if(!raf){paint();raf=requestAnimationFrame(draw);}
     else if(tower())paint();
   }else{cancelAnimationFrame(raf);raf=prev=0;}
 }
 base.addEventListener('load',refresh);view.addEventListener('load',refresh);
 document.addEventListener('visibilitychange',refresh);
 if(host)new MutationObserver(refresh).observe(host,{attributes:true,attributeFilter:['hidden']});
 new MutationObserver(refresh).observe(app,{attributes:true,attributeFilter:['data-scena']});
 const boxes=new ResizeObserver(resize);boxes.observe(stage);boxes.observe(app);
 for(const mq of [motion,wide,touch,touchAlso])mq.addEventListener?.('change',refresh);
 refresh();
})();
