// Coordinates on the original 869 x 1141 watercourse. Each strip records
// its downstream travel per cycle, period, feather and shoreline.
const strips = [
 [0,17,.54,4,[52,437,104,438,102,464,100,483,105,510,101,520,47,522,49,485,48,453]],
 [-3,12,.85,5,[45,511,98,507,109,519,122,527,99,537,47,536,39,526]],
 [-9,5,1.64,7,[1,527,22,524,42,519,46,532,101,533,132,525,147,546,146,563,102,580,48,591,9,575,1,575]],
 [12,4,1.93,7,[1,619,33,643,58,669,115,699,167,709,191,739,181,766,112,772,89,787,56,782,47,749,17,708,1,688]],
 [-10,7,1.89,6,[2,900,65,897,103,902,126,953,95,988,56,992,0,1000]],
 [-4,14,.84,5,[709,380,752,368,812,393,868,383,868,423,830,445,784,457,756,443,745,409,716,398]],
 [-13,4,1.24,4,[866,670,867,694,814,678,760,673,813,666]],
 [-11,5,1.65,6,[820,771,867,756,867,886,815,872,738,858,788,851,819,815]],
 [12,9,1.06,4,[766,862,825,869,861,894,868,943,830,932,813,908,792,886]]
]
function current(photo, parent, [dx,dy,period,soft,points]) {
 const xs=points.filter((_,i)=>!(i%2)),ys=points.filter((_,i)=>i%2)
 const left=Math.min(...xs),top=Math.min(...ys),w=Math.max(...xs)-left,h=Math.max(...ys)-top
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 Object.assign(canvas.style,{position:'absolute',pointerEvents:'none',left:left/8.69+'%',top:top/11.41+'%',width:w/8.69+'%',height:h/11.41+'%'})
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(photo,left,top,w,h,0,0,w,h)
 const texture=ctx.getImageData(0,0,w,h).data
 ctx.clearRect(0,0,w,h)
 ctx.beginPath()
 xs.forEach((x,i)=>ctx.lineTo(x-left,ys[i]-top))
 ctx.fill()
 const out=ctx.getImageData(0,0,w,h),dst=out.data
 const edge=new Uint8Array(w*h)
 // Interior distance bounds both optical displacement and sampling reach.
 for(let i=0;i<w*h;i++){
   if(i%w&&i>=w&&i%w!==w-1&&i<w*(h-1)&&dst[4*i+3]>230)
     edge[i]=1+Math.min(edge[i-1],edge[i-w])
 }
 for(let i=w*h-1;i>=0;i--)if(edge[i])edge[i]=Math.min(edge[i],1+edge[i+1],1+edge[i+w])
 const active=[],field=new Float32Array(w*h*4)
 for(let i=0;i<w*h;i++){
   dst[i*4+3]=0
   if(edge[i]<2)continue
   let x=i%w,y=Math.floor(i/w)
   // Preserve dry stones in rapids and reeds within the reflections.
   if(texture[i*4]>texture[i*4+2]+5)continue
   const gain=Math.min(1,(edge[i]-1)/soft)
   const scale=Math.min(1,(edge[i]-1)/(.52*Math.max(Math.abs(dx),Math.abs(dy))+3.7))
   dst[i*4+3]=Math.round(255*gain)
   field.set([scale,.091*x+.14*y+.51*Math.sin(y*.3),.21*x-.097*y+.55*Math.cos(x*.12),.84+.16*Math.sin(x*.125+y*.043)],4*i)
   active.push(i)
 }
 const ids=Uint16Array.from(active)
 parent.append(canvas)
 function sample(a,k,u,v){
  const x=Math.floor(u),y=Math.floor(v),p=a+4*(x+y*w)+k,b=u-x,c=v-y
  return (1-c)*(texture[p]*(1-b)+texture[p+4]*b)+c*(texture[p+4*w]*(1-b)+texture[p+4*w+4]*b)
 }
 return {canvas,draw(time){
  const phase=(time/period)%1,next=(phase+.5)%1,blend=.5-.5*Math.cos(phase*Math.PI*2)
  const t=time*3.65
  for(let j=0;j<ids.length;j++){
   let a=ids[j]*4,reach=field[a],velocity=reach*field[a+3]
   const rx=reach*(1.7*Math.sin(field[a+1]-t)+.81*Math.sin(field[a+2]+t*.63))
   const ry=reach*(1.52*Math.cos(field[a+2]-t*.82)+.8*Math.cos(field[a+1]+t*.47))
   const d=(.5-phase)*velocity,e=(.5-next)*velocity
   for(let k=0;k<3;k++)
    dst[a+k]=sample(a,k,rx+dx*d,ry+dy*d)*blend+sample(a,k,rx+dx*e,ry+dy*e)*(1-blend)
  }
  ctx.putImageData(out,0,0)
 }}
}
export async function mount({app,stage,backdrop,plane}){
 await backdrop.decode()
 const layer=plane('ambiente')
 const tiles=strips.map(strip=>current(backdrop,layer,strip))
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let closed=false,paused=false,frame=0,previous=0,elapsed=0
 function step(now){
  frame=requestAnimationFrame(step)
  if(now-previous<39)return
  elapsed+=previous?Math.min(100,now-previous)/1000:0
  previous=now
  for(const tile of tiles)tile.draw(elapsed)
 }
 function sync(){
  const stop=closed||paused||reduced.matches||document.hidden||stage.hidden||app.dataset.scena==='ispezione'||!stage.isConnected
  if(stop){cancelAnimationFrame(frame);frame=previous=0}
  else if(!frame)frame=requestAnimationFrame(step)
  for(const tile of tiles)tile.canvas.hidden=reduced.matches
 }
 const watch=new MutationObserver(sync)
 watch.observe(stage,{attributes:true,attributeFilter:['hidden']})
 watch.observe(app,{attributes:true,attributeFilter:['data-scena']})
 document.addEventListener('visibilitychange',sync)
 reduced.addEventListener('change',sync)
 sync()
 return {setPaused(value){paused=value;sync()},destroy(){
  closed=true;sync();watch.disconnect()
  document.removeEventListener('visibilitychange',sync);reduced.removeEventListener('change',sync)
  for(const tile of tiles)tile.canvas.remove()
 }}
}
