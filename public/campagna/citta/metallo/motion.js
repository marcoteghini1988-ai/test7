// Darsena. Le coordinate delle maschere si riferiscono alle due proiezioni v42.
export function mount({app, stage, backdrop, plane}) {
  const sea = plane('ambiente'), wide = app.querySelector('#sfondo-largo')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const pools = []
  let requested = false, visible = true, running = false, disposed = false
  let timer = 0, time = 0, prev = 0, winch = null

  // Ogni ritaglio campiona solo l'acqua dell'immagine già decodificata.
  function pool(img, points, side, count) {
    if (!img?.naturalWidth) return
    const W = side ? 744 : 390, H = side ? 620 : 827
    const X = points.map(p=>p[0]), Y = points.map(p=>p[1])
    const x=Math.min(...X), y=Math.min(...Y), w=Math.max(...X)-x, h=Math.max(...Y)-y
    const canvas=document.createElement('canvas')
    canvas.width=w*2; canvas.height=h*2
    canvas.setAttribute('aria-hidden','true')
    const css = canvas.style
    css.position='absolute'; css.pointerEvents='none'
    css.clipPath='polygon('+points.map(([a,b])=>((a-x)/w*100)+'% '+((b-y)/h*100)+'%').join(',')+')'
    css.left=x/W*100+'%';css.top=y/H*100+'%';css.width=w/W*100+'%';css.height=h/H*100+'%'
    if (side) {
      const box=stage.getBoundingClientRect(), full=wide.getBoundingClientRect()
      const k=Math.max(full.width/W,full.height/H)
      css.left=(full.left-box.left+full.width/2+(x-W/2)*k)+'px'
      css.top=(full.top-box.top+full.height/2+(y-H/2)*k)+'px'
      css.width=w*k+'px';css.height=h*k+'px'
      css.opacity='.78';css.filter='brightness(.92) saturate(.96)'
      css.maskImage='linear-gradient(90deg, #000 0%, #000 86%, transparent)'
    }
    sea.append(canvas)
    const g=canvas.getContext('2d'), sw=img.naturalWidth/W, sh=img.naturalHeight/H
    const tile=document.createElement('canvas')
    tile.width=w*2+20;tile.height=h*2+12
    tile.getContext('2d').drawImage(img,(x-5)*sw,(y-3)*sh,(w+10)*sw,(h+6)*sh,0,0,tile.width,tile.height)
    const sin=Math.sin
    const ripples=Array.from({length:count},(_,i)=>({
      x:(i*73.67)%w, y:(i*41.83)%h, f:.44+(i%7)*.063, phase:i*3.71,
      width:3+(i*17%15), color:side?'255,215,148':'163,224,215'
    }))
    function draw(t) {
      for(let j=0;j<h*2;j+=2){
        const u=j*.18-t*2.4, v=j*.53+t*1.7
        const dx=3.3*sin(u)+2*sin(v)+sin(j*.87-t)
        const dy=1.65*sin(u*.61+t*3.2)+1.2*sin(v*.8)
        g.drawImage(tile,10+dx,j+6+dy,w*2,2,0,j,w*2,2)
      }
      for(const r of ripples){
        const p=(r.f*t+r.phase)%1, a=sin(p*Math.PI)**2
        const u=2*(r.x+(side?3:11)*p+4*sin(r.phase+Math.floor(t*r.f+r.phase)*3.5))
        const v=2*(r.y+(side?6:1.7)*p)
        g.fillStyle='rgba('+r.color+','+(.54*a)+')'
        g.fillRect(u,v,r.width*a+1,1.65)
        g.fillRect(u-3,v+3,r.width*.33*a,1)
      }
    }
    pools.push({canvas,draw})
  }
  function layout(){
    if(disposed)return
    for(const p of pools)p.canvas.remove()
    pools.length=0
    if(reduced.matches)return
    pool(backdrop,[[164,531],[172,511],[201,504],[236,509],[275,516],[351,523],[389,529],[389,570],[375,575],[373,589],[333,581],[306,582],[267,579],[240,580],[206,575],[188,564],[184,537]],false,54)
    if(app.dataset.pianoLargo==='true' && wide?.naturalWidth>wide?.naturalHeight){
      pool(wide,[[12,213],[80,192],[138,178],[120,205],[103,230],[77,230],[74,241],[33,257],[29,293],[103,309],[155,333],[199,345],[175,366],[146,346],[111,358],[55,348],[46,352],[34,315],[12,311]],true,80)
      pool(wide,[[516,400],[604,411],[608,418],[663,427],[614,449],[571,452],[539,444],[535,427],[516,424]],true,23)
    }
    for(const p of pools)p.draw(time)
  }

  // Lo stesso piano e la stessa quota della gru. La giunta è fra i due cavi
  // verticali, sopra il tamburo anche alla massima corsa.
  function release(){
    if(!winch)return
    winch.animation.cancel()
    winch.img.style.clipPath=winch.clip
    winch.load.remove()
    winch=null
  }
  function crane(){
    const img=stage.querySelector('[data-edificio="landmark"][data-stato="restaurato"] .volume-corpo img[src*="landmark-braccio-1.webp"]')
    if(reduced.matches || !img){release();return}
    if(img===winch?.img)return
    release()
    const load=img.cloneNode(false), clip=img.style.clipPath
    load.dataset.argano='carico'
    load.style.clipPath='inset(43% 76% 0 0)'
    load.style.pointerEvents='none'
    img.style.clipPath='polygon(0 0,100% 0,100% 100%,24% 100%,24% 44%,0 44%)'
    img.after(load)
    const animation=load.animate([
      {translate:'0 0%',offset:0},{translate:'0 0%',offset:.12,easing:'ease-in-out'},
      {translate:'0 -22%',offset:.44},{translate:'0 -22%',offset:.56,easing:'ease-in-out'},
      {translate:'0 0%',offset:.95},{translate:'0 0%',offset:1}
    ],{id:'argano-metallo',duration:7900,iterations:Infinity})
    winch={img,clip,load,animation}
    if(!running)animation.pause()
  }
  function frame(){
    if(!running)return
    const now=performance.now()
    time+=Math.min(110,now-prev)*.001;prev=now
    for(const p of pools)p.draw(time)
    timer=setTimeout(frame,55)
  }
  function sync(){
    if(disposed)return
    crane()
    const go=visible&&!requested&&!document.hidden&&!reduced.matches&&app.dataset.scena==='citta'&&!stage.hidden&&!app.hidden&&stage.isConnected
    if(go===running)return
    running=go
    if(go){winch?.animation.play();prev=performance.now();frame()}
    else {clearTimeout(timer);winch?.animation.pause()}
  }
  function reset(){layout();sync()}
  const size=new ResizeObserver(layout)
  size.observe(stage); size.observe(app)
  const seen=new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()})
  seen.observe(stage)
  const changes=new MutationObserver(sync)
  changes.observe(app,{attributes:true,attributeFilter:['data-scena','hidden']})
  changes.observe(stage,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','data-stato','data-volume']})
  document.addEventListener('visibilitychange',sync)
  reduced.addEventListener('change',reset)
  for(const img of [backdrop,wide])img?.addEventListener('load',layout)
  reset()
  return {
    setPaused(value){requested=!!value;sync()},
    destroy(){
      disposed=true;running=false;clearTimeout(timer)
      changes.disconnect();size.disconnect();seen.disconnect()
      document.removeEventListener('visibilitychange',sync)
      reduced.removeEventListener('change',reset)
      for(const img of [backdrop,wide])img?.removeEventListener('load',layout)
      release()
      for(const p of pools)p.canvas.remove()
      pools.length=0
    }
  }
}
