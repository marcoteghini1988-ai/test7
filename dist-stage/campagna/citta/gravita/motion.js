// R242: Pendolo dei due cieli. Local effect retains its original orbital coordinates,
// remapped to the left terrace on the 862 × 1825 terrain, never onto the avenue.
export function mount({app,stage,plane,weather}) {
  const field = plane('ambiente')
  const canvas = document.createElement('canvas')
  canvas.width = 264
  canvas.height = 228
  canvas.setAttribute('aria-hidden','true')
  Object.assign(canvas.style, {
    position:'absolute', left: 16/862*100+'%', top: 976/1825*100+'%',
    width:276/862*100+'%', height:192/1825*100+'%', pointerEvents:'none'
  })
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  field.append(canvas)
  ctx.setTransform(2,0,0,2,-450,-1666)
  const pendulum = stage.querySelector('[data-edificio="landmark"]')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const {sin,cos,PI,exp,min,max,hypot} = Math
  const tau = 2*PI
  const smooth = t => t*t*(3-2*t)
  // Origine sul lastricato, raggio, salita, periodo, fase, deriva tangenziale.
  const chips = [
    [246,924,6.2,58,5.18,.14,-6],
    [335,937,7.4,61,6.03,.52,8],
    [324,911,4.6,58,4.21,.82,-3],
    [257,908,3.8,49,3.84,.37,4],
    [312,931,3.1,34,3.46,.04,5]
  ].map(([x,y,r,rise,period,offset,drift],i)=>{
    // Due fratture irregolari intorno a un nucleo di scisto.
    const vertices = [[-.13,.06,.64],[.08,-.12,-.58]]
    const faces = []
    for(let n=0;n<7;n++){
      const a=tau*n/7, d=.9+.18*cos(11*n+4*i)
      vertices.push([d*cos(a),.76*d*sin(a),.15*sin(5*n+i)])
      const j=2+n,k=2+(n+1)%7
      faces.push([0,j,k],[1,k,j])
    }
    return {x,y,r,rise,period,offset,drift,vertices,faces,i}
  })

  function stone(rock,x,y,tilt,turn){
    const {r,vertices,faces,i}=rock
    const ct=cos(tilt),st=sin(tilt),ca=cos(turn),sa=sin(turn)
    const points=vertices.map(([u,v,w])=>{
      const a=u*ct+w*st
      return [a*ca-v*sa,a*sa+v*ca,w*ct-u*st]
    })
    ctx.lineJoin='round'
    for(const [a,b,c] of faces){
      const A=points[a],B=points[b],C=points[c]
      const ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2]
      const vx=C[0]-A[0],vy=C[1]-A[1],vz=C[2]-A[2]
      const nx=uy*vz-uz*vy, ny=uz*vx-ux*vz, nz=ux*vy-uy*vx
      if(nz<=0)continue
      const lit=max(0,(-.46*nx-.8*ny+.39*nz)/hypot(nx,ny,nz))
      const tint=lit*(.93+.07*cos(i+b))
      ctx.fillStyle='rgb('+[30+120*tint,32+128*tint,48+148*tint].map(Math.round).join(',')+')'
      ctx.beginPath()
      ctx.moveTo(x+r*A[0],y+r*A[1])
      ctx.lineTo(x+r*B[0],y+r*B[1])
      ctx.lineTo(x+r*C[0],y+r*C[1])
      ctx.closePath()
      ctx.strokeStyle=ctx.fillStyle
      ctx.lineWidth=.58
      ctx.fill()
      ctx.stroke()
      if(lit>.66){
        ctx.beginPath()
        ctx.moveTo(x+r*B[0],y+r*B[1])
        ctx.lineTo(x+r*C[0],y+r*C[1])
        ctx.strokeStyle='rgba(211,192,255,.85)'
        ctx.lineWidth=.86
        ctx.stroke()
      }
    }
  }
  function draw(time){
    ctx.clearRect(225,833,132,114)
    const raised=pendulum?.dataset.stato==='restaurato',power=weather.strength()
    for(const rock of chips){
      const {x,y,r,rise,period,offset,drift,i}=rock
      const p=(time/period+offset)%1
      // Accelerazione alla partenza, richiamo verso il centro, poi caduta libera e rimbalzo.
      let h
      if(p<.46) h=smooth(p/.46)
      else if(p<.63) h=1+.028*sin(PI*(p-.46)/.17)
      else if(p<.86) h=1-((p-.63)/.23)**2
      else if(p<.94) {const t=(p-.86)/.08;h=.22*t*(1-t)}
      else h=0
      if(i===0&&p>=.86&&p<.94)weather.cue('gravity',power);
      h*=.34+.66*power;
      const pull=h*h*(291-x)*.36
      const dx=pull+drift*h*sin(tau*p+i)
      const dy=h*(rise+(raised?5:0))
      // L'ombra perde densità appena la pietra si separa dalla fuga.
      ctx.save()
      ctx.translate(x+dx*.26+dy*.12,y+r*.46+dy*.035)
      ctx.scale(1,.36)
      const size=r*(1.45+h*1.8)
      const shadow=ctx.createRadialGradient(0,0,0,0,0,size)
      shadow.addColorStop(0,'rgba(27,17,22,'+(.77*exp(-dy*.057))+')')
      shadow.addColorStop(1,'rgba(24,16,23,0)')
      ctx.fillStyle=shadow
      ctx.fillRect(-size,-size,2*size,2*size)
      ctx.restore()
      stone(rock,x+dx,y-dy,i*.6+h*2.1,.75*i+h*(i%2?-1:1)*(1.45+.5*sin(tau*p)))
      if(i<3&&h>.04){
        for(let j=0;j<2;j++){
          const a=(i+j)*3+p*5
          ctx.fillStyle=j?'rgba(53,38,36,.85)':'rgba(198,180,255,.87)'
          ctx.beginPath()
          ctx.ellipse(x+dx*.75+(r+4)*cos(a),y-dy*(.62+.22*j)+2*sin(a),1.65,1.08,a,0,tau)
          ctx.fill()
        }
      }
    }
  }
  let paused=false, disposed=false, visible=false, frame=0, last=0, elapsed=0
  function tick(now){
    frame=0
    if(disposed || !canvas.isConnected || !stage.isConnected) return
    if(!last || now-last>=32){
      if(last)elapsed+=min(now-last,100)/1000*(.52+.48*weather.strength())
      last=now
      draw(elapsed)
    }
    frame=requestAnimationFrame(tick)
  }
  function sync(){
    const show=!disposed && visible && !paused && !reduce.matches && !document.hidden &&
      !stage.hidden && !app.hidden && app.dataset.scena==='citta' && canvas.isConnected &&
      (stage.checkVisibility?.({visibilityProperty:true,opacityProperty:true})??stage.getClientRects().length>0)
    canvas.hidden=reduce.matches
    if(!show){
      cancelAnimationFrame(frame)
      frame=last=0
    }else if(!frame)frame=requestAnimationFrame(tick)
  }
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()})
  observer.observe(stage)
  const changes=new MutationObserver(sync)
  for(let el=field;el;el=el.parentElement)
    changes.observe(el,{attributes:true,attributeFilter:['hidden','class','style','data-scena','aria-hidden']})
  reduce.addEventListener('change',sync)
  document.addEventListener('visibilitychange',sync)
  sync()
  return {
    setPaused(value){paused=!!value;sync()},
    destroy(){
      disposed=true
      cancelAnimationFrame(frame)
      observer.disconnect()
      changes.disconnect()
      reduce.removeEventListener('change',sync)
      document.removeEventListener('visibilitychange',sync)
      canvas.remove()
    }
  }
}
