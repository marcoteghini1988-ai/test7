/* Each pose is a true offline 3D render of the same model at the same camera;
   the fixed body and rear hinge never move. One common crop for all 36 poses. */
const base=new URL('./arte/',import.meta.url), N=36;
let pending;
export function getChest(){return pending??=Promise.all([0,1].map(i=>{const img=new Image;img.src=new URL('custode-chest-r160-'+i+'.webp',base);return img.decode().then(()=>img)})).then(imgs=>{
 const W=imgs[0].naturalWidth/6,H=imgs[0].naturalHeight/3;
 return {W,H,render(canvas,p){const f=Math.min(N-1,Math.max(0,Math.round(p*(N-1)))),j=f%18;
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  const g=canvas.getContext('2d');g.clearRect(0,0,W,H);g.drawImage(imgs[f<18?0:1],(j%6)*W,(j/6|0)*H,W,H,0,0,W,H);
  canvas.dataset.frame=String(f);canvas.dataset.progress=p.toFixed(3);
 }};
}).catch(e=>{pending=null;throw e;});}
export async function playChest(canvas,reduce=false){const a=await getChest();let elapsed=0,last=null;
 return new Promise(resolve=>{function tick(now){if(!canvas.isConnected){resolve(false);return}
  if(last!==null)elapsed+=Math.min(34,Math.max(0,now-last));last=now;let t=reduce?1:Math.min(1,elapsed/1080);a.render(canvas,t*t*(3-2*t));
  if(t<1)requestAnimationFrame(tick);else resolve(true);
 }requestAnimationFrame(tick);});}
