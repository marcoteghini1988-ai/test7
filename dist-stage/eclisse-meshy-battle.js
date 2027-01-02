/* Collaudo only. The physical Legendary Eclisse Reale mesh, approved in Arena
   trial, is now streamed on demand by the existing playable fleet renderer.
   Keep the service worker/catalog and all other model paths untouched. */
(() => {
 'use strict';
 const base = new URL('./campagna/arena-luce/', location.href);
 if (!location.pathname.startsWith('/test7/collaudo-gioco/')) return;
 const anchors = Object.freeze([Object.freeze({meshIndex:0,vertex:Object.freeze([99948,99947,99955]),weights:Object.freeze([0.026773157170787487,0.4868099667388198,0.4864168760903927])})]);
 const specs={"Comune":{"sha256":"4c3ef1d4f603c29e3b7732b4e1070bc106cddf72a4a7e8972696f57073b6a41b","size":14985292,"parts":["eclisse-comune-00.bin","eclisse-comune-01.bin","eclisse-comune-02.bin","eclisse-comune-03.bin","eclisse-comune-04.bin","eclisse-comune-05.bin","eclisse-comune-06.bin","eclisse-comune-07.bin","eclisse-comune-08.bin","eclisse-comune-09.bin","eclisse-comune-10.bin","eclisse-comune-11.bin","eclisse-comune-12.bin","eclisse-comune-13.bin","eclisse-comune-14.bin","eclisse-comune-15.bin","eclisse-comune-16.bin","eclisse-comune-17.bin","eclisse-comune-18.bin","eclisse-comune-19.bin","eclisse-comune-20.bin","eclisse-comune-21.bin","eclisse-comune-22.bin","eclisse-comune-23.bin","eclisse-comune-24.bin","eclisse-comune-25.bin","eclisse-comune-26.bin","eclisse-comune-27.bin","eclisse-comune-28.bin","eclisse-comune-29.bin","eclisse-comune-30.bin"],"card":"eclisse-comune-card.webp"},"Rara":{"sha256":"423907ccb9ef8cf7e16062b00a00a55675dfda77552e535eaa5d7c9a13597c9b","size":15805204,"parts":["eclisse-rara-00.bin","eclisse-rara-01.bin","eclisse-rara-02.bin","eclisse-rara-03.bin","eclisse-rara-04.bin","eclisse-rara-05.bin","eclisse-rara-06.bin","eclisse-rara-07.bin","eclisse-rara-08.bin","eclisse-rara-09.bin","eclisse-rara-10.bin","eclisse-rara-11.bin","eclisse-rara-12.bin","eclisse-rara-13.bin","eclisse-rara-14.bin","eclisse-rara-15.bin","eclisse-rara-16.bin","eclisse-rara-17.bin","eclisse-rara-18.bin","eclisse-rara-19.bin","eclisse-rara-20.bin","eclisse-rara-21.bin","eclisse-rara-22.bin","eclisse-rara-23.bin","eclisse-rara-24.bin","eclisse-rara-25.bin","eclisse-rara-26.bin","eclisse-rara-27.bin","eclisse-rara-28.bin","eclisse-rara-29.bin","eclisse-rara-30.bin","eclisse-rara-31.bin","eclisse-rara-32.bin"],"card":"eclisse-rara-card.webp"},"Epica":{"sha256":"a31a50006cc67f54ae709cbe5b47f1c50b594668932135925d8c48d432b62958","size":15624948,"parts":["eclisse-epica-00.bin","eclisse-epica-01.bin","eclisse-epica-02.bin","eclisse-epica-03.bin","eclisse-epica-04.bin","eclisse-epica-05.bin","eclisse-epica-06.bin","eclisse-epica-07.bin","eclisse-epica-08.bin","eclisse-epica-09.bin","eclisse-epica-10.bin","eclisse-epica-11.bin","eclisse-epica-12.bin","eclisse-epica-13.bin","eclisse-epica-14.bin","eclisse-epica-15.bin","eclisse-epica-16.bin","eclisse-epica-17.bin","eclisse-epica-18.bin","eclisse-epica-19.bin","eclisse-epica-20.bin","eclisse-epica-21.bin","eclisse-epica-22.bin","eclisse-epica-23.bin","eclisse-epica-24.bin","eclisse-epica-25.bin","eclisse-epica-26.bin","eclisse-epica-27.bin","eclisse-epica-28.bin","eclisse-epica-29.bin","eclisse-epica-30.bin","eclisse-epica-31.bin","eclisse-epica-32.bin"],"card":"eclisse-epica-card.webp"},"Leggendaria":{"sha256":"bd334184af92829a2bc0bd223fa59df9600e9ca062ec63ffd81e2a9839f09631","size":15320408,"parts":["eclisse-meshy-00.bin","eclisse-meshy-01.bin","eclisse-meshy-02.bin","eclisse-meshy-03.bin","eclisse-meshy-04.bin","eclisse-meshy-05.bin","eclisse-meshy-06.bin","eclisse-meshy-07.bin","eclisse-meshy-08.bin","eclisse-meshy-09.bin","eclisse-meshy-10.bin","eclisse-meshy-11.bin","eclisse-meshy-12.bin","eclisse-meshy-13.bin","eclisse-meshy-14.bin","eclisse-meshy-15.bin","eclisse-meshy-16.bin","eclisse-meshy-17.bin","eclisse-meshy-18.bin","eclisse-meshy-19.bin","eclisse-meshy-20.bin","eclisse-meshy-21.bin","eclisse-meshy-22.bin","eclisse-meshy-23.bin","eclisse-meshy-24.bin","eclisse-meshy-25.bin","eclisse-meshy-26.bin","eclisse-meshy-27.bin","eclisse-meshy-28.bin","eclisse-meshy-29.bin","eclisse-meshy-30.bin","eclisse-meshy-31.bin"]}};
 const profiles=Object.freeze(Object.fromEntries(Object.entries(specs).map(([tier,spec])=>{
  const prefix=tier==='Leggendaria'?'eclisse-meshy':'eclisse-'+tier.toLowerCase();
  const path=file=>new URL(file,base).pathname;
  return [tier,Object.freeze({modelPath:path('eclisse-meshy-'+tier+'.glb'),views:Object.freeze({enemy:path(prefix+'-front.webp'),player:path(prefix+'-rear.webp')}),card:spec.card?path(spec.card):null,anchors,sha256:spec.sha256})];
 })));
 const get=window.fetch.bind(window);
 const pending=new Map();
 function verifiedBytes(tier){
  if(pending.has(tier))return pending.get(tier);
  const spec=specs[tier];
  const load=(async()=>{
   const parts=Array(spec.parts.length);let next=0;
   await Promise.all(Array.from({length:6},async()=>{
    let i;while((i=next++)<parts.length){
     const r=await get(new URL(spec.parts[i],base),{cache:'force-cache'});
     if(!r.ok)throw Error('Eclisse Reale '+tier+': parte '+i+' non disponibile ('+r.status+')');
     parts[i]=await r.arrayBuffer();
    }
   }));
   const bytes=await new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
   if(bytes.byteLength!==spec.size)throw Error('Eclisse Reale: dimensione non valida');
   const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
   if(hash!==spec.sha256)throw Error('Eclisse Reale: dati non corrispondenti');
   document.documentElement.dataset.eclisseMeshyBattleAsset=hash;
   document.documentElement.dataset.eclisseMeshyBattleRarity=tier;
   return bytes;
  })().catch(error=>{pending.delete(tier);throw error;});
  pending.set(tier,load);return load;
 }
 function awaitBytes(tier,signal) {
  if(signal?.aborted)return Promise.reject(signal.reason||new DOMException('Aborted','AbortError'));
  const load=verifiedBytes(tier);
  if(!signal)return load;
  return new Promise((resolve,reject)=>{
   function abort(){reject(signal.reason||new DOMException('Aborted','AbortError'));}
   signal.addEventListener('abort',abort,{once:true});
   load.then(resolve,reject).finally(()=>signal.removeEventListener('abort',abort));
  });
 }
 // Exact same-origin virtual asset only; no external or game API requests are changed.
 window.fetch=function(input,init){
  let url;
  try{url=new URL(input instanceof Request?input.url:input,location.href);}catch{return get(input,init);}
  const method=String(init?.method||(input instanceof Request?input.method:'GET')).toUpperCase();
  const tier=Object.keys(profiles).find(t=>profiles[t].modelPath===url.pathname);
  if(url.origin!==location.origin||!tier||method!=='GET')return get(input,init);
  const signal=init?.signal||(input instanceof Request?input.signal:undefined);
  return awaitBytes(tier,signal).then(bytes=>new Response(bytes,{status:200,headers:{'Content-Type':'model/gltf-binary','Content-Length':String(bytes.byteLength)}}));
 };
 Object.defineProperty(globalThis,'__eclisseMeshyStage',{value:profiles,writable:false,configurable:false});
})();
