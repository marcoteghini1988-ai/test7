// Ombra. Coordinates follow the 560 × 1122 inner camera, also on the Fold.
const clamp = x => Math.max(0,Math.min(1,x))
function smooth(x){x=clamp(x);return x*x*(3-2*x)}
function canvas(w,h){
  const node=document.createElement('canvas')
  node.width=w; node.height=h
  return node
}
// Periodic turbulence. Only the strip of air or shade moves; its aperture stays fixed.
function strip(seed,shade){
  const tile=canvas(512,112), ctx=tile.getContext('2d')
  const im=ctx.createImageData(512,112)
  const r=(a,b)=>{
    let v=Math.imul(a+seed,174761)^Math.imul(b,106963)
    v=Math.imul(v^(v>>>13),0x5bd1e995)
    return ((v^(v>>>15))>>>0)/4294967296
  }
  function noise(x,y,n){
    x*=n/512; y*=n/112
    let i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j)
    const row=k=>r(i&(n-1),k)*(1-u)+u*r((i+1)&(n-1),k)
    return row(j)*(1-v)+row(j+1)*v
  }
  for(let j=0;j<112;j++)for(let i=0;i<512;i++){
    const y=j+19*noise(i,j,4)+7*noise(i,j,8)
    const cloud=.49*noise(i,y,4)+.26*noise(i,y,8)+.15*noise(i,y,16)+.07*noise(i,y,32)+.03*noise(i,y,64)
    const a=shade?smooth((cloud-.28)*2.45):smooth((cloud-.32)*2.1)
    const k=(j*512+i)*4
    im.data[k]=shade?8:167; im.data[k+1]=shade?17:196; im.data[k+2]=shade?33:218
    im.data[k+3]=a*(shade?88:149)
  }
  ctx.putImageData(im,0,0)
  return tile
}
export function mount({app,stage,backdrop,plane,weather}){
  const host=plane('ambiente'), media=matchMedia('(prefers-reduced-motion: reduce)')
  const layers=[]
  let paused=false,visible=true,disposed=false,origin=0,elapsed=0,timer=0,raf=0
  function field(top,h,width,seed,speed,aperture,shade=false){
    const H=Math.round(h*width/560)
    const node=canvas(width,H),ctx=node.getContext('2d')
    node.style.cssText='position:absolute;pointer-events:none;left:0;width:100%;top:'+top/11.22+'%;height:'+h/11.22+'%'
    node.setAttribute('aria-hidden','true')
    const mask=canvas(width,H), mc=mask.getContext('2d',{willReadFrequently:true})
    let plate
    if(!shade && backdrop?.naturalWidth){
      try {
        mc.drawImage(backdrop,0,-top*H/h,width,1122*H/h)
        plate=mc.getImageData(0,0,width,H).data
      }catch{mask.width=width}
    }
    const im=mc.createImageData(width,H)
    for(let j=0;j<H;j++)for(let i=0;i<width;i++){
      const x=(i+.5)*560/width, y=top+(j+.5)*h/H,k=(j*width+i)*4
      let a=aperture(x,y)*smooth(i/22)*smooth((width-i)/22)*smooth(j/7)*smooth((H-j)/7)
      // Exclude warm cliff faces and dark branches from the blue valley.
      if(plate)a*=smooth((plate[k+2]-plate[k]-9)/28)*smooth((plate[k+1]-30)/40)
      im.data[k+3]=255*clamp(a)
    }
    mc.putImageData(im,0,0)
    const texture=strip(seed,shade)
    const shift=shade?width*.34:width
    host.append(node)
    layers.push({node,paint(t){
      ctx.clearRect(0,0,width,H)
      ctx.save()
      if(shade)ctx.transform(1,0,-.32,1,.32*H,0)
      else ctx.transform(1,-.046,0,1,0,0)
      const dx=(t*speed+seed*51)%512
      for(let x=dx-512;x<width+shift;x+=512)ctx.drawImage(texture,x,0,512,H+width*.05)
      ctx.restore()
      ctx.globalCompositeOperation='destination-in'
      ctx.drawImage(mask,0,0)
      ctx.globalCompositeOperation='source-over'
    }})
  }
  function prepare(){
    // Far saddle, then the lower cut behind the keep.
    field(121,91,316,11,6.2,(x,y)=>{
      const axis=178-18*Math.cos((x-269)/61)
      return .77*smooth((x-103)/80)*smooth((30-Math.abs(y-axis))/21)
    })
    field(193,157,368,23,14.6,(x,y)=>{
      const axis=251+23*Math.sin((x-26)/103)-.085*(x-255)
      return smooth((x-32)/86)*smooth((53-Math.abs(y-axis))/34)
    })
    // The shadow crosses the upper bend, narrows past the seals, then falls onto the lower steps.
    // Ombra R1: narrow path
    const path=[[405,289,19],[451,262,16],[505,269,17],[556,298,21],[610,248,20],[666,216,20],[735,212,23],[800,180,22],[865,231,23],[938,246,24],[1000,212,26],[1070,178,27],[1122,178,29]]
    field(397,725,253,5,14,(x,y)=>{
      let i=1
      while(i<path.length-1 && y>path[i][0])i++
      const [a,c,w]=path[i-1],[b,d,v]=path[i],u=clamp((y-a)/(b-a))
      return smooth((w+(v-w)*u-Math.abs(x-c-(d-c)*u))/39)*smooth((y-401)/54)
    },true)
  }
  let weatherTime=0,lastWeatherTime=0;
  function frame(now){
    raf=0
    if(!origin)return
    if(!stage.isConnected){destroy();return}
    const t=(elapsed+now-origin)/1000,power=weather.strength();
    const dt=Math.max(0,Math.min(.15,t-lastWeatherTime));lastWeatherTime=t;weatherTime+=dt*(.57+.43*power);
    for(const layer of layers){layer.node.style.opacity=String(.23+.77*power);layer.paint(weatherTime);}
    if(Math.sin(weatherTime*.83)>.95)weather.cue('shadow',power)
    timer=setTimeout(()=>{raf=requestAnimationFrame(frame)},48)
  }
  function sync(){
    const run=!disposed&&!paused&&!media.matches&&!document.hidden&&visible&&stage.isConnected&&!stage.hidden&&!app.hidden&&app.dataset.scena!=='ispezione'
    if(run&&!origin){
      if(!layers.length)prepare()
      origin=performance.now()||.01
      raf=requestAnimationFrame(frame)
    }else if(!run&&origin){
      elapsed+=performance.now()-origin;origin=0
      clearTimeout(timer);cancelAnimationFrame(raf)
    }
    for(const {node} of layers)node.hidden=media.matches
  }
  const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()})
  io.observe(stage)
  const mo=new MutationObserver(sync)
  for(const el of [stage,app])mo.observe(el,{attributes:true,attributeFilter:['hidden','data-scena','style','class']})
  media.addEventListener('change',sync)
  document.addEventListener('visibilitychange',sync)
  function destroy(){
    disposed=true;sync();io.disconnect();mo.disconnect()
    media.removeEventListener('change',sync)
    document.removeEventListener('visibilitychange',sync)
    for(const {node} of layers)node.remove()
    layers.length=0
  }
  sync()
  return {setPaused(value){paused=!!value;sync()},destroy}
}
