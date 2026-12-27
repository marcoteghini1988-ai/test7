// Vallata: different wind speeds above the ridge and between buildings.
export function mount({app,stage,plane,weather}) {
  const parent=plane('ambiente');
  if(!parent)return {setPaused(){},destroy(){}};
  const canvas=document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none'});
  parent.append(canvas);
  const c=canvas.getContext('2d');
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const tau=Math.PI*2;
  const motes=Array.from({length:24},(_,i)=>({x:(i*.618)%1,y:.25+(i*.371)%1*.64,t:i*1.67}));
  let frame=0,t=0,last=0,live=true,paused=false;
  const resize=()=>{
    const r=stage.getBoundingClientRect();
    canvas.width=Math.round(r.width);canvas.height=Math.round(r.height);
  };
  const observer=new ResizeObserver(resize);observer.observe(stage);resize();
  function draw(now){
    if(!live||paused||document.hidden||media.matches||app.dataset.scena!=='citta'){frame=0;last=0;return;}
    const power=weather.strength();t+=last?Math.min(.051,(now-last)/1000)*(.36+.64*power):0;last=now;
    if(Math.sin(t*.65)>.92)weather.cue('wind',power);
    const w=canvas.width,h=canvas.height;
    c.clearRect(0,0,w,h);
    for(let i=0;i<5;i++){
      const x=(((t*(.018+i*.002)+i*.302)%1)*1.6-.3)*w;
      const y=(.102+i*.029+Math.sin(t*.37+i)*.005)*h;
      const r=w*(.11+i*.016)*(.86+.44*power);
      c.save();c.translate(x,y);c.scale(1,.125+i*.01);
      const grad=c.createRadialGradient(0,0,0,0,0,r);
      grad.addColorStop(0,'rgba(226,239,235,'+(.055+.260*power*power)+')');grad.addColorStop(1,'rgba(226,239,235,0)');
      c.fillStyle=grad;c.fillRect(-r,-r,r*2,r*2);c.restore();
    }
    for(const m of motes){
      const x=(m.x+t*(.04+Math.sin(m.t)*.007)+Math.sin(t*.65+m.t)*.016)%1;
      const y=m.y-Math.sin(t*.91+m.t)*.006-Math.sin(t*2+m.t)*.004;
      c.globalAlpha=Math.max(0,Math.sin(t*.47+m.t))*(.2+.35*power)*Math.sin(x*Math.PI);
      c.fillStyle='#dbcda0';
      c.beginPath();c.ellipse(x*w,y*h,1.2,.46,Math.sin(t*2.7+m.t)*.65,0,tau);c.fill();
    }
    c.globalAlpha=1;
    frame=requestAnimationFrame(draw);
  }
  function sync(){
    if(!frame&&live&&!paused&&!document.hidden&&!media.matches&&app.dataset.scena==='citta')frame=requestAnimationFrame(draw);
  }
  const state=new MutationObserver(sync);state.observe(app,{attributes:true,attributeFilter:['data-scena']});
  document.addEventListener('visibilitychange',sync);media.addEventListener('change',sync);sync();
  return {setPaused(value){paused=value;sync();},destroy(){live=false;cancelAnimationFrame(frame);observer.disconnect();state.disconnect();media.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);canvas.remove();}};
}
