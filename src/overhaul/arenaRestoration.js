// The same-origin city owns the touch target and all three artwork planes.
export function prepareArena(doc){
 const plot=doc?.querySelector('[data-edificio-home="arena"]');
 if(!plot)return null;
 const style=doc.createElement('style');
 style.textContent=`
 main button[data-edificio-home="arena"]{-webkit-tap-highlight-color:transparent;transition:transform 230ms cubic-bezier(.2,.8,.2,1),filter 230ms}
 main button[data-edificio-home="arena"][aria-pressed="true"]{
  transform:translate(-50%,calc(-100% - 5px)) scale(1.09)!important;
  filter:drop-shadow(1px 3px 2px #1c130da8) drop-shadow(2px 6px 5px #1d130b91);
 }
 main button[data-edificio-home="arena"]:focus-visible{outline:2px solid #fff3ae;outline-offset:3px}
 @media(prefers-reduced-motion:reduce){main button[data-edificio-home="arena"]{transition:none}}
 button[data-restoring]::before,button[data-restoring]::after,
 button[data-restoring]>img,button[data-restoring]>.arena-corpo,button[data-restoring]>.volume-edificio{opacity:0}
 button[data-restoring]>canvas{position:absolute;bottom:0;left:-25%;width:150%;height:auto;transform:translateY(16.666667%);pointer-events:none}
 `;
 doc.head.append(style);
 const motion=doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)');
 const art=plot.querySelector('img[data-plot="arena"]');
 const cache=new Map();
 function load(level){
  if(!cache.has(level)){
   const planes=['piede-','','affioramenti-'].map(part=>{
    const image=doc.createElement('img');
    image.src='./volumi/arena-'+part+level+'.webp';
    return image;
   });
   cache.set(level,Promise.all(planes.map(im=>im.decode())).then(()=>compose(doc,planes)).catch(()=>null));
  }
  return cache.get(level);
 }
 let current=Number(art.src.match(/arena-(\d)\.webp/)?.[1]||1);
 load(current);
 load(current+1);
 let busy=false;
 return {
  get busy(){return busy;},
  async play(level){
   if(busy||level!==current+1)return;
   const previous=current;
   current=level;
   if(level<4)load(level+1);
   if(plot.getAttribute('aria-pressed')!=='true')plot.click();
   if(motion.matches)return;
   busy=true;
   const canvas=surface(doc);
   canvas.width=canvas.height=768;
   canvas.setAttribute('aria-hidden','true');
   try{
    const [oldArt,newArt]=await Promise.all([load(previous),load(level)]);
    if(!oldArt||!newArt||!plot.isConnected)return;
    const ctx=canvas.getContext('2d');
    ctx.translate(128,256);
    const cloud=dustBurst(doc);
    plot.append(canvas);
    plot.dataset.restoring=String(level);
    let start;
    await new Promise(resolve=>{
     function draw(now){
      start??=now;
      const t=(now-start)/2680;
      if(t>=1||motion.matches||!plot.isConnected||plot.hidden)return resolve();
      cloud(ctx,t,oldArt,newArt);
      requestAnimationFrame(draw);
     }
     ctx.drawImage(oldArt,0,0);
     requestAnimationFrame(draw);
    });
   }finally{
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
function compose(doc,[base,body,rocks]){
 const canvas=surface(doc),ctx=canvas.getContext('2d');
 const height=512*body.height/body.width;
 ctx.drawImage(base,0,384-512*58/236,512,512*91/236);
 ctx.drawImage(body,0,384-height,512,height);
 ctx.drawImage(rocks,0,384-512*58/236,512,512*91/236);
 return canvas;
}
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);

// A small, softly lit density field. Generate once per burst, never per pixel per frame.
function dustSprite(doc,random){
 const sprite=doc.createElement('canvas');
 sprite.width=sprite.height=128;
 const ctx=sprite.getContext('2d'),pixels=ctx.createImageData(128,128);
 const grid=Float32Array.from({length:65*65},random);
 function noise(x,y){
  const i=Math.floor(x)+65*Math.floor(y),u=smooth(x%1),v=smooth(y%1);
  return (1-v)*((1-u)*grid[i]+u*grid[i+1])+v*((1-u)*grid[i+65]+u*grid[i+66]);
 }
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
  const u=x/64-1,v=y/64-1,r=u*u+v*v;
  if(r>=1)continue;
  const n=.48*noise(x/27,y/27)+.28*noise(x/11,y/11)+.16*noise(x/5,y/5)+.08*noise(x/2,y/2);
  const density=smooth((1-r)*1.6+1.8*(n-.66))*smooth((1-r)*3);
  const light=smooth(.55-.36*v-.18*u+.95*(n-.5));
  const i=4*(x+128*y);
  pixels.data[i]=146+109*light;
  pixels.data[i+1]=98+132*light;
  pixels.data[i+2]=60+121*light;
  pixels.data[i+3]=255*density*(.42+.58*n);
 }
 ctx.putImageData(pixels,0,0);
 return sprite;
}

function dustBurst(doc){
 let seed=7093;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const sprites=Array.from({length:5},()=>dustSprite(doc,random));
 // The far half of the elliptical foundation is occluded by the actual walls.
 const banks=[-1,1].map(side=>Array.from({length:52},(_,i)=>{
  const angle=Math.PI*(i+random())/52;
  const x=Math.cos(angle),z=Math.sin(angle)*side;
  const low=i%4===0;
  return {x,z,low,delay:random()*.09,r:68+random()*56,
   rise:low?12+random()*38:105+random()*192,
   roll:random()*2-1,sprite:sprites[i%sprites.length]};
 }));
 const grains=Array.from({length:310},()=>{
  const a=Math.PI*random(),x=Math.cos(a),z=Math.sin(a);
  return {x,z,launch:random()*.23,speed:75+random()*284,drift:random()*100-50,
   size:1.2+random()**2*3.5,glint:random()*.48+.07,life:.34+random()*.42};
 });
 const glow=doc.createElement('canvas');
 glow.width=glow.height=48;
 const g=glow.getContext('2d'),halo=g.createRadialGradient(24,24,0,24,24,24);
 halo.addColorStop(0,'#fffff6');halo.addColorStop(.18,'#fffbcf');
 halo.addColorStop(.32,'#ffd666bd');halo.addColorStop(1,'#ffac2600');
 g.fillStyle=halo;g.fillRect(0,0,48,48);
 function bank(ctx,particles,t){
  for(const p of particles){
   const age=Math.max(0,t-p.delay),spread=1-Math.exp(-age*9);
   const lift=1-Math.exp(-age*4);
   const opacity=smooth(age/.15)*(1-smooth((t-.405)/(p.low?.31:.44+.1*p.roll)));
   if(!opacity)continue;
   const x=256+p.x*(186+spread*(p.low?79:42))+p.roll*age*62;
   const y=320+62*p.z-lift*p.rise-age*age*67;
   const r=p.r*(.17+.91*spread)*(1+.12*p.z);
   ctx.save();
   ctx.translate(x,y);
   ctx.rotate(p.roll*(.25+age*.85));
   ctx.scale(1,p.low?.34:.56+.52*lift);
   ctx.globalAlpha=opacity*(p.low?.54:.68);
   ctx.drawImage(p.sprite,-r,-r,2*r,2*r);
   ctx.restore();
  }
 }
 return (ctx,t,oldArt,newArt)=>{
  ctx.clearRect(-128,-256,768,768);
  bank(ctx,banks[0],t);
  ctx.drawImage(t<.405?oldArt:newArt,0,0);
  bank(ctx,banks[1],t);
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  for(const p of grains){
   const age=t-p.launch;
   if(age<0||age>=p.life)continue;
   const lift=1-Math.exp(-age*5);
   const x=256+p.x*(179+lift*74)+p.drift*lift;
   const y=317+p.z*65-lift*p.speed+age*age*155;
   // Brief reflected sunlight as individual flecks turn, strongest at the lit rim.
   const glint=Math.exp(-(((age-p.glint)/.033)**2));
   const sun=.78-.18*p.x+.18*lift;
   ctx.globalAlpha=Math.min(1,sun*(.44+.88*glint)*smooth(age/.055)*(1-smooth(age/p.life)));
   const r=p.size*(3.1+2.3*glint);
   ctx.drawImage(glow,x-r,y-r,2*r,2*r);
  }
  ctx.restore();
 };
}
