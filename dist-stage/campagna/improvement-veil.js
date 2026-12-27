(()=>{
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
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

/* Same particle renderer and duration as the approved Hangar starVeil.
   The current artwork remains the only artwork; a transparent veil is painted
   over its real bounds. No gameplay, wallet, timer, or save mutation. */
(function(){
 if(window.EclissiImprovementVeil)return;
 const active=new WeakMap();
 function play(target,label){
  if(!(target instanceof Element)||!target.isConnected||document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches||active.has(target))return false;
  const rect=target.getBoundingClientRect();
  if(rect.width<8||rect.height<8||rect.right<0||rect.left>innerWidth||rect.bottom<0||rect.top>innerHeight)return false;
  const dialog=target.closest('dialog[open]'),host=dialog||document.body,cv=document.createElement('canvas');
  cv.width=cv.height=768;cv.dataset.r110Veil=label||'miglioramento';cv.setAttribute('aria-hidden','true');
  Object.assign(cv.style,{position:'fixed',pointerEvents:'none',zIndex:'2147483000',display:'block',margin:'0',padding:'0',border:'0',maxWidth:'none',maxHeight:'none',transform:'none'});
  const c=cv.getContext('2d',{alpha:true});if(!c)return false;
  const transparent=document.createElement('canvas');transparent.width=transparent.height=512;
  const art={original:transparent,floor:transparent,height:Math.max(145,Math.min(392,512*rect.height/rect.width)),arena:false};
  const paint=starVeil(document,art,art);c.translate(128,128);
  host.append(cv);active.set(target,cv);let frame,first;
  function end(){if(frame)cancelAnimationFrame(frame);cv.remove();active.delete(target);}
  function draw(now){
   if(!target.isConnected||document.hidden||!cv.isConnected||(dialog&&!dialog.open))return end();
   const b=target.getBoundingClientRect(),width=Math.min(innerWidth*1.2,Math.max(b.width,b.height*1.3)),f=width/512;
   cv.style.width=cv.style.height=(768*f)+'px';
   cv.style.left=(b.left+b.width/2-384*f)+'px';cv.style.top=(b.bottom-512*f)+'px';
   first??=now;const t=(now-first)/3264;if(t>=1)return end();
   try{paint(c,t);}catch{return end();}
   frame=requestAnimationFrame(draw);
  }
  frame=requestAnimationFrame(draw);return true;
 }
 window.EclissiImprovementVeil=Object.freeze({play});
})();
})();
