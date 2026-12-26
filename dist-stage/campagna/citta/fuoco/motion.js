// Fuoco. Coordinates in the central 560 x 1190 plate or in the original volume.
export function mount({app,stage,plane,weather}) {
  const air=plane('ambiente'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const clip=x=>Math.max(0,Math.min(1,x)), {sin,cos}=Math;
  let seed=7613;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const table=Float32Array.from({length:16384},rand);
  // A periodic noise field carried upward by convection.
  function n(x,y){
    let a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;
    u*=u*(3-2*u);v*=v*(3-2*v);
    let i=a&127,j=(a+1)&127,k=(b&127)*128,l=((b+1)&127)*128;
    return ((1-u)*table[k+i]+u*table[k+j])*(1-v)+((1-u)*table[l+i]+u*table[l+j])*v;
  }
  function surface(host,W,H,x,y,w,h,scale=1) {
    const c=document.createElement('canvas');
    c.width=Math.ceil(w*scale);c.height=Math.ceil(h*scale);
    c.setAttribute('aria-hidden','true');
    c.style.cssText='pointer-events:none;position:absolute;display:block;max-width:none;left:'+x/W*100+'%;top:'+y/H*100+'%;width:'+w/W*100+'%;height:'+h/H*100+'%;';
    host.append(c);
    const ctx=c.getContext('2d');ctx.scale(c.width/w,c.height/h);ctx.translate(-x,-y);
    return ctx;
  }
  function glow(c,x,y,r,color,power){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba('+color+','+power+')');g.addColorStop(1,'rgba('+color+',0)');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  const sky=surface(air,560,1190,150,60,449,260,1.25);
  const sprites=Array.from({length:5},(_,j)=>{
    const c=document.createElement('canvas');c.width=c.height=64;
    const g=c.getContext('2d'),im=g.createImageData(64,64);
    for(let i=0;i<4096;i++){
      const x=i%64,y=i>>6,a=n(x*.09+j*19,y*.09)*.64+n(x*.26,y*.26)*.36;
      im.data.set([192+48*a,199+44*a,220+34*a,255*clip(1-Math.hypot(x-32,y-32)/31)**1.55*clip(a*1.9-.36)],i*4);
    }
    g.putImageData(im,0,0);return c;
  });
  function plume(c,x,y,h,wind,width,speed,alpha,t,index){
    for(let j=0;j<16;j++){
      const u=(t*speed+j/16)%1, phase=j*7.8+index;
      const r=width*(.38+1.23*u);
      const X=x+wind*u*u+width*u*.49*sin(phase+4*u)+width*.24*sin(9*u-1.4*t);
      const Y=y-h*u;
      c.globalAlpha=alpha*Math.min(1,9*u)*(1-u*u);
      c.drawImage(sprites[j%5],X-r,Y-r,2*r,2*r);
    }
    c.globalAlpha=1;
  }
  const flecks=Array.from({length:30},()=>[rand(),rand(),rand(),rand()]);
  function sparks(c,x,y,r,h,t,count,speed) {
    for(let j=0;j<count;j++){
      const [a,b,d,f]=flecks[j],u=(a+t*speed*(.6+d))%1;
      const X=x+(b-.5)*r+u*(r*.46+sin(11*u+51*a)*r*.34);
      const Y=y-h*(.5+f*.6)*u*(1.25-.25*u);
      const size=(.67+f*1.06)*(1-.38*u);
      c.globalAlpha=Math.min(1,u*10)*(1-u**3)*(.78+.22*sin(12*t+32*b));
      glow(c,X,Y,3.8*size,'255,91,12',.66);
      c.fillStyle=f>.45?'#ffde88':'#ff9242';
      c.fillRect(X,Y,size,2*size);
    }
    c.globalAlpha=1;
  }
  function basin(t) {
    sky.clearRect(150,60,449,260);
    const power=weather.strength();
    plume(sky,244,207,92*(.55+.45*power),34,23,.154,.42*power,t,0);
    plume(sky,269,182,73*(.55+.45*power),20,21,.17,.41*power,t,2);
    plume(sky,548,193,67*(.55+.45*power),-21,18,.141,.35*power,t,4);
    sky.save();sky.translate(419,278);sky.rotate(-.14);sky.scale(1,.23);
    glow(sky,0,0,64,'255,123,39',.14+power*(.08+.13*sin(t*2.8)));sky.restore();
    sparks(sky,415,276,53,49,t*.76,Math.ceil(16*power),.54);
    if(sin(t*2.8)>.93)weather.cue('fire',power);
  }
  // Heated gases rise, break into tongues and cool. The cup and ribs stay in their original planes.
  const flame=document.createElement('canvas');flame.width=68;flame.height=80;
  const fc=flame.getContext('2d'),im=fc.createImageData(68,80);
  function burn(t) {
    const gust=sin(4.2*t)*.13+.08*sin(8*t),heat=1+.14*sin(6*t)+.10*sin(10.1*t);
    for(let y=0;y<80;y++){
      const v=(79-y)/79,axis=v*(gust+.15*sin(v*8-5*t)+.09);
      for(let x=0;x<68;x++){
        const u=(x-33.5)/34-axis,Y=5*v-t*5.8;
        const eddy=n(3.7*u,Y),curl=n(8*u+eddy*1.8,Y*1.63);
        const q=1.12-Math.abs(u)*1.33-v*1.49/heat+(eddy-.5)*.78+(curl-.5)*.63+(n(u*20,Y*4)-.5)*.27;
        const i=(68*y+x)*4;
        im.data[i]=184+q*243;im.data[i+1]=49+q*212;im.data[i+2]=10+q*q*110;
        im.data[i+3]=255*clip((q+.08)*6)*clip((1-v)*7)*clip((1-Math.abs(u))*10);
      }
    }
    fc.putImageData(im,0,0);
  }
  const style=document.createElement('style');
  style.textContent='.volume-corpo canvas[data-fuoco]{transition:transform .28s ease}.edificio[aria-pressed=true] .volume-corpo canvas[data-fuoco]{transform:translate(calc(var(--quota)* -2.15cqw),calc(var(--quota)* 1.05cqw))}';
  stage.append(style);
  let cup,fire,torches,forge,oven,full;
  function onPart(part,W,H,x,y,w,h) {
    const ctx=surface(part.parentNode,W,H,x,y,w,h,1);
    ctx.canvas.dataset.fuoco='';ctx.canvas.style.setProperty('--quota',part.style.getPropertyValue('--quota'));
    part.after(ctx.canvas);return ctx;
  }
  function release(){
    if(cup)cup.style.removeProperty('clip-path');
    for(const c of [fire,torches,oven]) c?.canvas.remove();
    cup=fire=torches=forge=oven=null;
  }
  function bind(){
    const site=stage.querySelector('[data-edificio="landmark"]');
    const part=site?.querySelector('.volume-corpo img[src*="landmark-"][src$="-5.webp"]');
    const kiln=stage.querySelector('[data-edificio="workshop"] .volume-corpo img[src$="-2.webp"]');
    if(part===cup&&kiln===forge)return;
    release();cup=part;forge=kiln;
    if(cup){
      full=site.dataset.volume==='1';
      fire=onPart(cup,241,200,13,-111,212,238);
      // Both frames share a rim at y=93. Only remove the painted tips while the simulation runs.
      cup.style.clipPath='inset('+((full?90:41)/cup.naturalHeight*100)+'% 0 0)';
      const sides=site.querySelector('.volume-corpo img[src$="-7.webp"]');
      if(full&&sides)torches=onPart(sides,241,200,8,29,225,64);
    }
    if(forge)oven=onPart(forge,406,355,207,148,92,80);
  }
  function hearth(t){
    if(fire){
      const c=fire,r=full?53:29,h=full?113:65;
      c.clearRect(13,-111,212,238);
      plume(c,121,72,full?149:109,41,26,.35,.24,t,5);
      burn(t);
      glow(c,120,87,r*1.43,'255,92,16',.27+.11*sin(t*8));
      c.drawImage(flame,119-r,101-h,2*r,h);
      sparks(c,119,89,r*1.16,full?178:130,t,full?24:14,.72);
      if(torches){
        torches.clearRect(8,29,225,64);
        for(const x of [30,208]){
          glow(torches,x,76,18,'255,141,39',.34+.16*sin(t*8+x));
          torches.drawImage(flame,x-11,57+4*sin(x+t*6),22,21);
        }
      }
    }
    if(oven){
      oven.clearRect(207,148,92,80);
      glow(oven,258,191,33,'255,115,23',.29+.22*sin(t*5)+.06*sin(t*10.8));
      sparks(oven,257,197,15,31,t,6,1.42);
    }
  }
  let paused=false,visible=false,ended=false,raf=0,last=0,time=0;
  function loop(now){
    if(!raf)return;
    if(!last||now-last>=40){
      if(last)time+=Math.min(.1,(now-last)*.001);
      last=now;basin(time);hearth(time);
    }
    raf=requestAnimationFrame(loop);
  }
  function sync(){
    if(ended||paused||!visible||document.hidden||reduce.matches||stage.hidden||app.hidden||app.dataset.scena==='ispezione'||!stage.isConnected){
      cancelAnimationFrame(raf);raf=last=0;sky.canvas.style.display="none";release();return;
    }
    sky.canvas.style.display="block";bind();
    if(!raf)raf=requestAnimationFrame(loop);
  }
  const seen=new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()});
  seen.observe(stage);
  const watch=new MutationObserver(sync);
  watch.observe(app,{attributes:true,attributeFilter:['data-scena','hidden']});
  watch.observe(stage,{subtree:true,childList:true,attributes:true,attributeFilter:['data-volume','hidden']});
  document.addEventListener('visibilitychange',sync);
  reduce.addEventListener('change',sync);
  return {setPaused(value){paused=value;sync()},destroy(){
    ended=true;watch.disconnect();seen.disconnect();sync();
    document.removeEventListener('visibilitychange',sync);reduce.removeEventListener('change',sync);
    sky.canvas.remove();style.remove();
  }};
}
