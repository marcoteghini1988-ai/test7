import {playBuildingRestoration} from '../audio.js';
// The same-origin city owns the touch target and all three artwork planes.
export function prepareBuilding(doc,id,trial=false){
 const plot=doc?.querySelector('[data-edificio-home="'+id+'"]');
 if(!plot)return null;
 if(!doc.querySelector('style[data-restoration]')){
  const style=doc.createElement('style');
  style.dataset.restoration='';
  style.textContent=(trial?`
 main button[data-edificio-home="arena"]{-webkit-tap-highlight-color:transparent;transition:transform 230ms cubic-bezier(.2,.8,.2,1),filter 230ms}
 main button[data-edificio-home="arena"][aria-pressed="true"]{
  transform:translate(-50%,calc(-100% - 5px)) scale(1.09)!important;
  filter:drop-shadow(1px 3px 2px #1c130da8) drop-shadow(2px 6px 5px #1d130b91);
 }
 main button[data-edificio-home="arena"]:focus-visible{outline:2px solid #fff3ae;outline-offset:3px}
 @media(prefers-reduced-motion:reduce){main button[data-edificio-home="arena"]{transition:none}}
`:'')+`
 button[data-restoring]::before,button[data-restoring]::after,
 button[data-restoring]>img,button[data-restoring]>.arena-corpo,button[data-restoring]>.volume-edificio{opacity:0}
 button[data-restoring]>canvas{position:absolute;bottom:0;left:-25%;width:150%;max-width:none;height:auto;transform:translateY(33.333333%);pointer-events:none}
 `;
  doc.head.append(style);
 }
 const motion=doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)');
 const arena=id==='arena';
 const cache=new Map();
 function load(level){
  if(!cache.has(level)){
   const files=arena?['arena-piede','arena','arena-affioramenti']:[id,'terra-'+id];
   const planes=files.map(part=>{
    const image=doc.createElement('img');
    image.src='./volumi/'+part+'-'+level+'.webp';
    return image;
   });
   cache.set(level,Promise.all(planes.map(im=>im.decode())).then(()=>compose(doc,planes)).catch(()=>null));
  }
  return cache.get(level);
 }
 let busy=false;
 return {
  get busy(){return busy;},
  prime(level){load(level);load(level+1);},
  async play(level){
   if(busy)return;
   const previous=level-1;
   if(trial&&plot.getAttribute('aria-pressed')!=='true')plot.click();
   if(motion.matches){playBuildingRestoration();return;}
   busy=true;
   const canvas=surface(doc);
   canvas.setAttribute('aria-hidden','true');
   try{
    const [oldArt,newArt]=await Promise.all([load(previous),load(level)]);
    if(!oldArt||!newArt||!plot.isConnected||plot.hidden)return;
    canvas.width=canvas.height=768;
    const ctx=canvas.getContext('2d');
    ctx.translate(128,128);
    const render=starVeil(doc,oldArt,newArt);
    plot.append(canvas);
    plot.dataset.restoring=String(level);
    let start,sounded=false;
    await new Promise(resolve=>{
     function draw(){
      // A queued frame timestamp can predate canvas preparation.
      const now=performance.now();
      start??=now;
      const t=(now-start)/3264;
      if(t>=1||motion.matches||!plot.isConnected||plot.hidden)return resolve();
      // The metallic resonance starts 620 ms into the cue, as the veil opens.
      const elapsed=now-start;
      if(!sounded && elapsed>=1408){
       sounded=true;
       playBuildingRestoration((elapsed-1408)/1000);
      }
      try{render(ctx,t);}catch{return resolve();}
      requestAnimationFrame(draw);
     }
     ctx.drawImage(oldArt.original,0,0);
     requestAnimationFrame(draw);
    });
   }catch{/* Failed images or canvas allocation leave the native city visible. */}
   finally{
    canvas.remove();
    delete plot.dataset.restoring;
    busy=false;
   }
  }
 };
}

// A square in artwork coordinates. Bottom of the walls at y=384, with
// 33/236 of a building width reserved below them for the original rocks.
function surface(doc){
 const canvas=doc.createElement('canvas');
 canvas.width=canvas.height=512;
 return canvas;
}
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);


function compose(doc,planes){
 const arena=planes.length===3;
 const [base,body,rocks]=arena?planes:[null,...planes];
 const original=surface(doc),floor=surface(doc);

 const height=512*body.naturalHeight/body.naturalWidth;
 const ground=arena?[0,384-512*58/236,512,512*91/236]:[0,384-height,512,height];
 for(const plane of [original,floor]){
  const c=plane.getContext('2d');
  if(base)c.drawImage(base,...ground);
  if(plane===original)c.drawImage(body,0,384-height,512,height);
  c.drawImage(rocks,...ground);
 }
 return {original,floor,height,arena};
}

// The particles occupy free space, including a margin around the artwork.
// Bake soft, turbulently lit billows once, then advect each independently.
function starVeil(doc,oldArt,newArt){
 let seed=277;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const noiseTable=Float32Array.from({length:4096},rand);
 function noise(x,y){
  const a=Math.floor(x),b=Math.floor(y),u=smooth(x-a),v=smooth(y-b);
  const row=i=>noiseTable[i&4095]*(1-u)+noiseTable[(i+1)&4095]*u;
  return row(a+b*64)*(1-v)+row(a+b*64+64)*v;
 }
 const clouds=Array.from({length:6},(_,index)=>{
  const image=doc.createElement('canvas');
  image.width=image.height=128;
  const c=image.getContext('2d'),pixels=c.createImageData(128,128);
  for(let j=0;j<128*128;j++){
   const x=(j%128-64)/64,y=((j>>7)-64)/64;
   const a=x*2+index*8,b=y*2+21;
   const n=.48*noise(a,b)+.25*noise(2*a,2*b)+.15*noise(4*a,4*b)+
    .08*noise(8*a,8*b)+.04*noise(16*a,16*b);
   const density=smooth(1-x*x-y*y)*smooth((n-.24)*2.3);
   const light=135+135*n-36*y-21*x+24*(rand()-.5);
   const gold=index%2;
   pixels.data.set([light+39*gold,light+14*gold,light+13-42*gold,255*density],4*j);
  }
  c.putImageData(pixels,0,0);
  return image;
 });
 const flecks=[0,1,2].map(i=>{
  const sprite=doc.createElement('canvas');sprite.width=sprite.height=32;
  const c=sprite.getContext('2d'),g=c.createRadialGradient(16,16,0,16,16,16);
  g.addColorStop(0,'white');g.addColorStop(i===2?.36:.2,'#fffdec');
  g.addColorStop(.43,i===1?'#fff9ec89':'#ffce6399');g.addColorStop(1,'transparent');
  c.fillStyle=g;c.fillRect(0,0,32,32);
  return sprite;
 });
 // Preserve the approved Arena projection. For the wider, lower buildings,
 // project the cloud relative to the taller of the two real facades.
 const scale=oldArt.arena?1:Math.max(oldArt.height,newArt.height)/286;
 const banks=Array.from({length:76},(_,i)=>{
  const rear=i<16,side=i<34;
  const x=side?(i%2?466:46)+70*(rand()-.5):42+428*rand();
  const y=rear?125+105*rand():155+177*rand();
  return {rear,x,y,r:92+90*rand(),phase:rand()*6.28,speed:95+120*rand(),
   delay:rand()*.09+(side?0:.06),sprite:clouds[i%6]};
 });
 const grains=Array.from({length:1550},(_,i)=>{
  const bank=banks[i%banks.length],depth=rand(),near=depth>.956;
  return {rear:bank.rear,x:bank.x+(rand()+rand()-1)*(i%5===0?195:98),y:bank.y+((i%6===0)?330:136)*(rand()-.5),
   speed:bank.speed+depth*76,phase:rand()*6.28,delay:rand()*.22,
   r:near?7+rand()*7:1.8+rand()*3.5,depth,sprite:flecks[near?2:i%2]};
 });
 return (ctx,t)=>{
  ctx.clearRect(-128,-128,768,768);
  const cover=smooth((t-.35)/.1)*(1-smooth((t-.55)/.1));
  const change=smooth((t-.43)/.14);
  for(const rear of [true,false]){
   if(!rear){
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=1-cover;ctx.drawImage((t<.5?oldArt:newArt).original,0,0);
    ctx.globalAlpha=cover*(1-change);ctx.drawImage(oldArt.floor,0,0);
    ctx.globalAlpha=cover*change;ctx.drawImage(newArt.floor,0,0);
    ctx.restore();
   }
   ctx.save();
   for(const p of banks){
    if(p.rear!==rear)continue;
    const lift=t-.5;
    const x=p.x+33*Math.sin(p.phase+lift*3);
    const y=384+scale*(p.y-384-lift*p.speed+19*Math.cos(p.phase+t*5));
    const alpha=smooth((t-p.delay)/.34)*smooth((.98-t-p.delay)/.34);
    ctx.globalAlpha=alpha**1.85*.76;
    const r=p.r*(.94+.14*Math.sin(t*5+p.phase));
    ctx.drawImage(p.sprite,x-r,y-r*.84*scale,2*r,1.68*r*scale);
   }
   ctx.globalCompositeOperation='lighter';
   for(const p of grains){
    if(p.rear!==rear)continue;
    const x=p.x+(13+30*p.depth)*Math.sin(p.phase+t*4);
    const y=384+scale*(p.y-384-(t-.5)*p.speed+10*Math.cos(p.phase+7*t));
    const alive=smooth((t-p.delay)/.21)*smooth((1-t-p.delay*.64)/.26);
    const fade=smooth((x+124)/50)*smooth((636-x)/50)*smooth((y+110)/60)*smooth((520-y)/90);
    ctx.globalAlpha=fade*alive*(.14+.86*(.5+.5*Math.cos(p.phase+t*(9+p.depth*10)))**3);
    ctx.drawImage(p.sprite,x-p.r,y-p.r,p.r*2,p.r*2);
   }
   ctx.restore();
  }
 };
}
