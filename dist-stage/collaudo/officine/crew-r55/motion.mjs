// Native 24 Hz sprites from a matched Rocketbox skeleton.
// The bay's existing perspective and its machine/deck remain unmodified.
export const LEFT=20.7, RIGHT=79.3, FLOOR=53.8;
const len=(meta,name)=>meta.clips[name].length;
const last=(meta,name)=>meta.clips[name].at(-1).dx;
const walkSpan=(meta,loops)=>last(meta,'start')+loops*last(meta,'walk')+last(meta,'stop');
export function loopsFor(meta,node){
  const w=node.parentElement.getBoundingClientRect().width,h=node.getBoundingClientRect().height;
  if(!w||!h)return 2;
  const metres=(w*(RIGHT-LEFT)/100)/(h/meta.ortho);
  return Math.max(1,Math.min(7,Math.round((metres-last(meta,'start')-last(meta,'stop'))/last(meta,'walk'))));
}
export function durationFrames(meta,loops=2){
  return 2*(len(meta,'work')+(len(meta,'turn')-1)+(len(meta,'start')-1)+loops*(len(meta,'walk')-1)+len(meta,'stop'));
}
export function frameAt(meta,elapsed,index=0,reduced=false,loops=2){
  const clips=meta.clips, work=len(meta,'work'), turn=len(meta,'turn')-1, start=len(meta,'start')-1, cycle=len(meta,'walk')-1, stop=len(meta,'stop');
  const half=work+turn+start+cycle*loops+stop;
  let time=Math.floor(Math.max(0,elapsed)*meta.fps/1000)% (half*2);
  // Rafi starts at the right workbench. The others have separate local state.
  if(index===1)time=(time+half)%(half*2);
  if(reduced)time=(index===1?half:0);
  const reverse=time>=half, sig=reverse?-1:1, u=reverse?time-half:time;
  const from=reverse?RIGHT:LEFT,to=reverse?LEFT:RIGHT;
  const span=RIGHT-LEFT, unit=span/walkSpan(meta,loops);
  // Rightward sprites are authored facing +X. Mirror only the naturally symmetric action
  // on the opposing bench; no arbitrary body-part shifts or root slides.
  if(u<work){
    const sample=clips.work[u];
    return {frame:sample.frame,flip:!reverse,x:from-sig*sample.dx*unit,y:FLOOR,task:'banco',side:reverse?'destra':'sinistra'};
  }
  let f=u-work;
  if(f<turn){
    const sample=clips.turn[f];
    return {frame:sample.frame,flip:!reverse,x:from-sig*sample.dx*unit,y:FLOOR+sample.dy*.7,task:'giro',side:reverse?'destra':'sinistra'};
  }
  const depart=from-sig*last(meta,'turn')*unit;
  // Native endpoint duplicates are omitted at gait joins, so there is no one-frame stop between cycles.
  // All translation samples come from the original bone's measured displacement.
  // Normalization is a single scene scale, not a second animated sliding track.
  f-=turn;
  let sample, distance;
  if(f<start){sample=clips.start[f];distance=sample.dx;}
  else if((f-=start)<cycle*loops){const rep=Math.floor(f/cycle);sample=clips.walk[f%cycle];distance=last(meta,'start')+rep*last(meta,'walk')+sample.dx;}
  else{f-=cycle*loops;sample=clips.stop[Math.min(f,stop-1)];distance=last(meta,'start')+loops*last(meta,'walk')+sample.dx;}
  const progress=Math.max(0,Math.min(1,distance/walkSpan(meta,loops)));
  return {frame:sample.frame,flip:reverse,x:depart+(to-depart)*progress,y:FLOOR,task:'passaggio',side:reverse?'sinistra':'destra'};
}
export function paintNative(node,canvas,guide,img,meta,state){
  const ctx=canvas.getContext('2d',{alpha:true});
  if(!ctx)return;
  const tileW=meta.width,tileH=meta.height,cols=meta.atlasCols;
  if(canvas.width!==tileW||canvas.height!==tileH){canvas.width=tileW;canvas.height=tileH;}
  ctx.clearRect(0,0,tileW,tileH);ctx.save();
  if(state.flip){ctx.translate(tileW,0);ctx.scale(-1,1)}
  ctx.drawImage(img,(state.frame%cols)*tileW,Math.floor(state.frame/cols)*tileH,tileW,tileH,0,0,tileW,tileH);
  ctx.restore();
  for(const el of [node,guide])if(el){
    el.style.setProperty('--tech-x',state.x+'%');el.style.setProperty('--tech-y',state.y+'%');
  }
  node.style.setProperty('--tech-floor',meta.floorRef[1]*100+'%');
  node.dataset.lavoro=state.task;node.dataset.lato=state.side;
  if(guide)guide.dataset.nativeTask=state.task;
  node.dataset.nativeFrame=String(state.frame);node.dataset.nativeReady='true';
}
