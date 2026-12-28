/* Rimessa-only: original painted Acqua layers assembled as one physical hinged
 * cap; 36 offline raster poses, one fixed body/cavity/ground point. No other
 * building's chest renderer is replaced. */
const atlasSize=[320,299],banks=[0,1].map(n=>{
 const im=new Image();im.decoding='async';im.src=new URL(`arte/r155-rigid-chest-${n}.webp`,import.meta.url).href;return im;
});
const decoded=Promise.all(banks.map(im=>im.decode())).then(()=>true).catch(()=>false),records=new WeakMap();
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const smooth=t=>t*t*(3-2*t);
function frame(r,p){
 const c=r.canvas,g=c.getContext('2d'),[w,h]=atlasSize,k=Math.max(0,Math.min(35,Math.round(p*35))),i=k%18;
 g.clearRect(0,0,w,h);g.imageSmoothingQuality='high';g.drawImage(banks[k>=18?1:0],(i%6)*w,Math.floor(i/6)*h,w,h,0,0,w,h);
 c.dataset.frame=String(k);c.dataset.progress=p.toFixed(3);r.p=p;
 if(r.label){r.label.style.visibility=p>=.96?'':'hidden';}
}
function animate(r,target,initial){
 const id=++r.serial;cancelAnimationFrame(r.raf);r.finish?.();r.finish=null;
 r.promise=new Promise(resolve=>{r.finish=resolve;const done=()=>{if(id===r.serial){r.finish=null;resolve();}};
  decoded.then(ok=>{
   if(!ok||id!==r.serial||!r.canvas.isConnected){done();return}
   for(const im of r.button.querySelectorAll('.rai-chest-closed,.rai-chest-open'))im.style.visibility='hidden';
   r.canvas.hidden=false;
   const from=initial?target:r.p;
   if(reduce()||from===target){frame(r,target);done();return}
   frame(r,from);let elapsed=0,previous=performance.now();
   const tick=now=>{if(id!==r.serial||!r.canvas.isConnected){done();return}elapsed+=Math.min(34,Math.max(0,now-previous));previous=now;const t=Math.min(1,elapsed/1080);frame(r,from+(target-from)*smooth(t));if(t<1)r.raf=requestAnimationFrame(tick);else done();};r.raf=requestAnimationFrame(tick);
  });
 });return r.promise;
}
export function paintChest(button,opened,label=null){
 let r=records.get(button),first=!r;if(first){const c=document.createElement('canvas');c.className='rai-rigid-chest-r155';c.width=atlasSize[0];c.height=atlasSize[1];c.hidden=true;c.setAttribute('aria-hidden','true');button.prepend(c);r={button,canvas:c,p:opened?1:0,target:null,serial:0,raf:0,label,promise:Promise.resolve(),finish:null};records.set(button,r);}
 if(label)r.label=label;const target=opened?1:0;
 if(r.target===target)return r.promise;r.target=target;r.canvas.dataset.target=String(target);if(r.label)r.label.style.visibility='hidden';return animate(r,target,first);
}
export const chestSettled=button=>records.get(button)?.promise??Promise.resolve();
