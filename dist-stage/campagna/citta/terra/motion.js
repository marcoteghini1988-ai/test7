// Coordinates in the central portrait plate (390 x 827), also used in wide mode.
export function mount({app, stage, plane, weather}) {
  const host = plane('ambiente')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const sites = [
    // Loose copper seam above the tanks, then the split under the market.
    {x:190, y:178, w:160, h:130, lip:[291,226], ledge:[278,258], foot:[246,291], period:6.7, offset:0.16},
    {x:36, y:269, w:160, h:129, lip:[105,289], ledge:[123,330], foot:[96,374], period:7.9, offset:4.1}
  ]
  let seed=117
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const dust=document.createElement('canvas')
  dust.width=dust.height=72
  const b=dust.getContext('2d')
  // Soft irregular grains of different sizes form the plume, cached once.
  for(let i=0;i<100;i++){
    const a=random()*6.283, r=random()*25, x=36+r*Math.cos(a), y=36+r*Math.sin(a)
    const g=b.createRadialGradient(x,y,0,x,y,5+random()*6)
    g.addColorStop(0,'rgba(255,212,155,.31)')
    g.addColorStop(1,'rgba(213,155,114,0)')
    b.fillStyle=g
    b.fillRect(x-11,y-11,22,22)
  }
  for(const s of sites){
    const el=document.createElement('canvas')
    el.width=s.w*2; el.height=s.h*2
    Object.assign(el.style,{position:'absolute',pointerEvents:'none',left:s.x/3.9+'%',top:s.y/8.27+'%',width:s.w/3.9+'%',height:s.h/8.27+'%'})
    el.setAttribute('aria-hidden','true')
    host.append(el)
    s.c=el.getContext('2d')
    s.c.setTransform(2,0,0,2,-2*s.x,-2*s.y)
    s.stones=Array.from({length:12},()=>[random()*.46,random()*12-6,.45+random()*1.2,random()*6])
    s.cloud=Array.from({length:17},()=>[random()*.86,random()*26-13,random(),random()])
  }
  function draw(s,t){
    const c=s.c
    c.clearRect(s.x,s.y,s.w,s.h)
    const power=weather.strength(),tick=(t+s.offset)%s.period;
    if(tick>1.04&&tick<1.38)weather.cue('earth',power)
    const [x,y]=s.foot
    for(const [lag,dx,r,angle] of s.stones){
      const age=tick-lag
      if(age<0||age>1.38) continue
      const first=age<.48, last=age>=1.04
      const from=first?s.lip:last?s.foot:s.ledge, to=first?s.ledge:s.foot
      const u=first?age/.48:last?(age-1.04)/.34:(age-.48)/.56
      const px=from[0]+dx+u*(last?dx:to[0]-from[0])
      const py=from[1]+(to[1]-from[1])*u*u-(first?0:last?14:26)*u*(1-u)
      c.save()
      c.globalAlpha=(.28+.72*power)*Math.min(1,age*7,(1.38-age)*6)
      c.translate(px,py); c.rotate(angle+age*7)
      c.fillStyle='#633c29'; c.fillRect(-r,-r*.6,2*r,1.4*r)
      c.fillStyle='#f1b87c'; c.fillRect(-r,-r*.6,1.65*r,.63*r)
      c.restore()
    }
    for(const [lag,dx,v,k] of s.cloud){
      const age=tick-.93-lag
      if(age<0||age>4)continue
      const u=age/4
      const px=x+dx+u*(22+32*v)+3*Math.sin(6*u+dx)
      const py=y-u*(15+31*k)-6*Math.sin(u*3.14)-3*v
      const radius=6+(13+12*k)*Math.sqrt(u)
      c.globalAlpha=.28*power*Math.min(1,age*3)*(1-u)**1.6
      c.drawImage(dust,px-radius,py-radius*.72,radius*2,radius*1.44)
      if(k>.24){
        c.globalAlpha=.9*Math.sin(Math.PI*u)
        c.fillStyle='#ffe0a6'
        c.fillRect(px,py-7*k,1.1,.9)
      }
    }
    c.globalAlpha=1
  }
  let dead=false, paused=false, visible=false, frame=0, last=0, time=0
  function step(now){
    if(!last)last=now-44
    if(now-last>=40){
      time+=Math.min(100,now-last)/1000*(.37+.63*weather.strength())
      for(const s of sites)draw(s,time)
      last=now
    }
    frame=requestAnimationFrame(step)
  }
  function sync(){
    const active=!dead&&!paused&&visible&&!reduce.matches&&!document.hidden&&
      app.dataset.scena!=='ispezione'&&!stage.hidden&&!app.hidden&&stage.isConnected&&
      stage.getClientRects().length&&getComputedStyle(stage).visibility==='visible'
    if(active&&!frame){last=0;frame=requestAnimationFrame(step)}
    if(!active&&frame){cancelAnimationFrame(frame);frame=0}
    for(const s of sites)s.c.canvas.hidden=!active
  }
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()})
  const mo=new MutationObserver(sync)
  for(const el of [stage,app])mo.observe(el,{attributes:true,attributeFilter:['hidden','data-scena','class','style']})
  io.observe(stage)
  reduce.addEventListener('change',sync)
  document.addEventListener('visibilitychange',sync)
  sync()
  return {
    setPaused(value){paused=!!value;sync()},
    destroy(){
      dead=true;sync();io.disconnect();mo.disconnect()
      reduce.removeEventListener('change',sync)
      document.removeEventListener('visibilitychange',sync)
      for(const s of sites)s.c.canvas.remove()
    }
  }
}
