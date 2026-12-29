import {mountBlizzard} from '../../ghiaccio-weather-r163.mjs';
// Coordinates follow the 390 × 827 centre plate. The fjord extends beyond it on wide screens.
export function mount({app,stage,plane,weather}) {
  const host = plane('ambiente');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const {sin,cos,PI} = Math;
  let seed=4817;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  let wide=false, active=false, paused=false, dead=false, inView=true;
  let frame=0, timer=0, last=0, time=0;

  // Narrow strips of windblown surface snow. Each follows a shelf and dissipates
  // before the road. The distant crest is upstream of the nearer broken seracs.
  const runs=[
    // x, y, travel, descent, rise, spread, velocity, count, depth
    [-22,89,202,43,24,13,26,93,.64],
    [-19,154,134,9,20,12,37,68,.88],
    [-13,183,106,40,18,9,56,42,1],
    [314,495,123,30,22,11,62,55,1.13],
    [307,563,154,37,26,15,80,62,1.30],
    [-215,136,239,24,14,10,40,76,.78],
    [400,574,199,58,37,16,83,89,1.24]
  ].map(([x,y,span,fall,loft,spread,speed,n,depth],index)=>({
    x,y,span,fall,loft,spread,depth,index,
    particles:Array.from({length:n},()=>({
      phase:random(),rate:speed*(.69+.56*random())/span,
      dy:(random()+random()-1)*spread*2,
      lift:.65+.72*random(),angle:random()*2*PI,
      size:(.37+.78*random()**2)*depth
    }))
  }));
  // Soft powder travelling along the same streamline, drawn from a small
  // precomputed feathered footprint instead of blurring the landscape.
  const plume=document.createElement('canvas');
  plume.width=80;plume.height=40;
  const p=plume.getContext('2d');
  p.scale(2,1);
  const g=p.createRadialGradient(20,20,0,20,20,20);
  g.addColorStop(0,'rgba(213,241,255,.88)');
  g.addColorStop(.48,'rgba(202,237,255,.4)');
  g.addColorStop(1,'rgba(200,234,255,0)');
  p.fillStyle=g;p.fillRect(0,0,40,40);
  function sheet(left,top,w,h,ids) {
    const canvas=document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');
    canvas.style.cssText='position:absolute;pointer-events:none;display:block';
    host.append(canvas);
    return {canvas,ctx:canvas.getContext('2d'),left,top,w,h,ids};
  }
  const sheets=[sheet(-225,58,412,177,[0,1,2,5]),sheet(301,438,302,217,[3,4,6])];
  const snowfall=mountBlizzard(app,()=>!dead&&!paused&&!stage.hidden&&app.dataset.scena==='citta'&&!document.querySelector('dialog[open]')?{phase:weather.stable()?'calm':'storm'}:null,{z:4,label:'citta'});
  function resize(){
    if(dead)return;
    wide=app.dataset.pianoLargo==='true' && app.clientWidth>stage.clientWidth+18;
    for(const a of sheets){
      const {canvas,ctx,left,top,w,h}=a;
      const x=wide?left:Math.max(0,left),width=(wide?left+w:Math.min(390,left+w))-x;
      canvas.style.left=x/390*100+'%';canvas.style.top=top/827*100+'%';
      canvas.style.width=width/390*100+'%';canvas.style.height=h/827*100+'%';
      canvas.width=width*2;canvas.height=h*2;
      ctx.setTransform(2,0,0,2,-2*x,-2*top);
      ctx.lineCap='round';ctx.strokeStyle='#effaff';
    }
  }
  function paint(){
    const power=weather.stable()?0:weather.strength(),wind=time+power*(.24*sin(time*1.27)+.1*sin(time*.63));
    if(sin(time*1.48)>.92)weather.cue('ice',power);
    for(const a of sheets){
      const {ctx,left,top,w,h,ids}=a;
      ctx.clearRect(left,top,w,h);
      for(const id of ids){
        if(!wide&&id>4)continue;
        const r=runs[id];
        const gust=.55+.26*sin(time*1.48-id*.85)+.16*cos(time*.86+id);
        const arch=r.loft*(.86+.12*sin(time*1.19+id));
        for(const q of r.particles){
          const u=(q.phase+wind*q.rate)%1;
          const arc=sin(PI*u);
          const x=r.x+u*r.span;
          const y=r.y+u*r.fall-arc*arch*q.lift+q.dy+arc*3*sin(time*1.6+q.angle+u*6);
          const strength=power*arc*(.58+.48*gust)*(.66+.32*sin(q.angle+time*4.1));
          if(q.angle<1.8){
            ctx.globalAlpha=.085*strength;
            ctx.drawImage(plume,x-18*r.depth,y-6,36*r.depth,12);
          }
          const dx=q.size*(.94+gust*1.35),dy=dx*(r.fall-PI*arch*q.lift*cos(PI*u))/r.span;
          ctx.globalAlpha=strength;
          ctx.lineWidth=q.size;
          ctx.beginPath();ctx.moveTo(x-dx,y-dy);ctx.lineTo(x,y);ctx.stroke();
        }
      }
      ctx.globalAlpha=1;
    }
  }
  function tick(now){
    if(!active)return;
    if(last)time+=Math.min(75,now-last)*.001*(.55+.45*weather.strength());
    last=now;paint();
    timer=setTimeout(()=>{if(active)frame=requestAnimationFrame(tick)},32);
  }
  function sync(){
    const play=!dead&&!paused&&!document.hidden&&!reduced.matches&&inView&&
      stage.isConnected&&!stage.hidden&&app.dataset.scena==='citta'&&stage.clientWidth>0;
    if(play===active)return;
    active=play;
    for(const {canvas} of sheets)canvas.style.visibility=play?'visible':'hidden';
    if(play){last=0;frame=requestAnimationFrame(tick)}
    else{clearTimeout(timer);cancelAnimationFrame(frame)}
  }
  const layout=()=>{resize();sync()};
  const ro=new ResizeObserver(layout);
  ro.observe(stage);ro.observe(app);
  const mo=new MutationObserver(layout);
  mo.observe(app,{attributes:true,attributeFilter:['data-scena','data-piano-largo','hidden','style']});
  mo.observe(stage,{attributes:true,attributeFilter:['hidden','style']});
  const io=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync()});
  io.observe(stage);
  reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  layout();
  return {
    setPaused(value){paused=!!value;snowfall.setPaused(paused);sync()},
    destroy(){
      dead=true;snowfall.destroy();sync();ro.disconnect();mo.disconnect();io.disconnect();
      document.removeEventListener('visibilitychange',sync);
      reduced.removeEventListener('change',sync);
      for(const {canvas} of sheets)canvas.remove();
    }
  };
}
