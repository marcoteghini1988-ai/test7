// Home store staging: a single actor, four deliberate entrances.
// Actual viewport coordinates in the unchanged 1983×793 panoramic store.
export const WIDTH=1983,HEIGHT=793,P=135.2,FLOOR=585;
export const stops=['decks','packs','singles','swap'];
export const centers=[370,806,1262,1663].map(x=>x/WIDTH);
export const entrySide={decks:-1,packs:1,singles:1,swap:-1};
const TICK=1000/27;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function placement(stop,left,right,tileWidth=150){
 const side=entrySide[stop]??-1,span=Math.max(1,right-left);
 // Leave the actual product display and the machine in the middle free.
 const sideInset=span*.20;
 const park=side<0?left+sideInset:right-sideInset;
 const edge=Math.min(tileWidth*.5,47)+5;
 const outside=side<0?left-edge:right+edge;
 return {side,park,outside,span,left,right};
}
export class ClerkMotion{
 constructor(meta,initial='decks'){
  this.meta=meta;this.stop=initial;this.phase='await';this.target=0;this.x=0;this.y=0;this.acc=0;this.visible=false;this.flip=false;this.sample=meta.clips.idle.samples[0];
  this.bounds=null;this.depart=0;this.revision=0;this.lastBounds=null;this.stillSince=0;this.idleSpan=null;
 }
 setTarget(stop){
  if(!stops.includes(stop)||stop===this.stop)return;
  this.stop=stop;this.revision++;this.stillSince=0;this.acc=0;this.lastBounds=null;
  // Retain the old physical sprite while the camera begins the slide; walk
  // out of the incoming viewport if it would otherwise still be visible.
  this.phase=this.visible?'depart':'await';this.depart=0;
  this.ready=false;
 }
 resetStill(stop,left,right){
  if(!stops.includes(stop))return;
  this.stop=stop;this.bounds=placement(stop,left,right,this.meta.tileW*this.meta.scale);
  this.x=this.target=this.bounds.park;this.idleSpan=this.bounds.span;this.y=0;this.flip=false;this.phase='idle';this.visible=true;this.sample=this.meta.clips.idle.samples[0];this.idleTicks=0;this.ready=true;this.acc=0;
 }
 observe(left,right,elapsed,settled){
  const b={left,right};this.bounds=placement(this.stop,left,right,this.meta.tileW*this.meta.scale);
  // On window rotation preserve side alignment, not an obsolete pixel position.
  if(this.phase==='idle'&&settled&&this.idleSpan!==null&&Math.abs(this.bounds.span-this.idleSpan)>2){
   this.x=this.target=this.bounds.park;this.idleSpan=this.bounds.span;
  }
  if(this.phase==='depart'){
   const index=stops.indexOf(this.stop),center=centers[index]*WIDTH,dir=this.x<center?-1:1;
   this.flip=dir<0;
   const frames=this.meta.clips.walk.samples;this.depart+=Math.min(elapsed,80);
   this.sample=frames[Math.floor(this.depart/TICK)%frames.length];
   this.x+=dir*Math.min(elapsed,80)*.14; // real walk pace, while actual camera slides
   const margin=this.meta.tileW*this.meta.scale*.5+4;
   if(this.x<left-margin||this.x>right+margin){
    this.visible=false;this.phase='await';this.acc=0;
   }
   if(settled&&!this.visible)this.phase='await';
   // If still visible in the overlapping Fold viewport, continue exiting.
   return;
  }
  if(this.phase==='await'&&settled)this.begin(this.bounds);
 }
 begin(b){
  this.target=b.park;this.idleSpan=b.span;this.x=b.outside;this.y=0;this.dir=-b.side;this.flip=this.dir<0;this.visible=true;this.ready=false;
  // A short entry is already walking from outside. A wider Fold entrance
  // uses the original walk start before the measured stop. No pose teleports.
  const length=Math.abs(b.park-b.outside),a=this.meta.clips.start.endX,c=this.meta.clips.stop.endX,f=this.meta.clips.front.endX;
  this.queue=length>145?['start','halt','front']:['halt','front'];
  const total=this.queue.reduce((sum,n)=>sum+this.meta.clips[n].endX,0);
  this.scale=length/Math.max(1,total);
  this.acc=0;this.next();
 }
 next(){
  const name=this.queue.shift();
  if(!name){this.x=this.target;this.y=0;this.phase='idle';this.idleTicks=0;this.sample=this.meta.clips.idle.samples[0];this.flip=false;this.ready=true;return;}
  this.phase=name;this.baseX=this.x;this.baseY=this.y;this.i=0;this.sample=this.meta.clips[name].samples[0];
 }
 step(){
  if(this.phase==='idle'){this.animateIdle();return;}
  if(!['start','walk','stop','halt','front'].includes(this.phase))return;
  const clip=this.meta.clips[this.phase];this.i++;
  if(this.i>=clip.samples.length){
   this.x=this.baseX+clip.endX*this.dir*this.scale;
   this.y=clamp(this.baseY+clip.endY*this.scale,-4,4);
   this.next();return;
  }
  this.sample=clip.samples[this.i];this.x=this.baseX+this.sample.dx*this.dir*this.scale;this.y=clamp(this.baseY+this.sample.dy*this.scale,-4,4);
 }
 animateIdle(){
  // Natural asymmetrical rest, soft breathing/head movement, then a short
  // measured check of her wrist reader. No mannequin pose or endless gesture.
  const check=this.meta.clips.check?.samples;
  if(!check?.length)return;
  const t=this.idleTicks=(this.idleTicks||0)+1;
  const n=check.length,relaxed=14,entry=Math.ceil(relaxed*27/22),hold=30,rest=108,ticks=Math.round((n-1-relaxed)*27/22),cycle=ticks*2+hold+rest;
  if(t<entry){this.sample=check[Math.min(relaxed,Math.floor(t*22/27))];return;}
  const k=(t-entry)%cycle;
  if(k<rest){const a=Math.round(2*Math.sin(k*Math.PI/18));this.sample=check[relaxed+a];return;}
  const a=k-rest;
  if(a<ticks){this.sample=check[Math.min(n-1,relaxed+Math.floor(a*22/27))];return;}
  if(a<ticks+hold){this.sample=check[n-1];return;}
  this.sample=check[Math.max(relaxed,n-1-Math.floor((a-ticks-hold)*22/27))];
 }
 advance(ms){this.acc+=clamp(ms,0,180);let n=0;while(this.acc>=TICK&&n<6){this.acc-=TICK;this.step();n++}return this.view()}
 view(){return {x:this.x,y:this.y,frame:this.sample.frame,flip:this.flip,phase:this.phase,target:this.stop,visible:this.visible,ready:this.phase==='idle'&&this.ready===true,revision:this.revision,park:this.target}}
}
export function paintClerk(canvas,hit,images,meta,state){
 const {tileW:w,tileH:h,cols,perPage}=meta;
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return;
 const page=Math.floor(state.frame/perPage),i=state.frame%perPage,img=images[page];
 if(!img)return;
 ctx.clearRect(0,0,w,h);ctx.save();
 if(state.flip){ctx.translate(w,0);ctx.scale(-1,1)}
 if(state.visible)ctx.drawImage(img,(i%cols)*w,Math.floor(i/cols)*h,w,h,0,0,w,h);
 ctx.restore();
 const x=state.x,top=FLOOR+state.y-meta.floorInTile*meta.scale;
 canvas.style.left=x/WIDTH*100+'%';canvas.style.top=top/HEIGHT*100+'%';
 canvas.style.width=w*meta.scale/WIDTH*100+'%';canvas.style.height=h*meta.scale/HEIGHT*100+'%';
 canvas.dataset.phase=state.phase;canvas.dataset.x=x.toFixed(3);canvas.dataset.target=state.target;
 canvas.dataset.frame=String(state.frame);canvas.dataset.visible=String(state.visible);canvas.dataset.park=String(state.park);
 if(hit){hit.style.left=x/WIDTH*100+'%';hit.style.top=(top+15)/HEIGHT*100+'%';hit.dataset.ready=String(state.ready);hit.tabIndex=state.ready?0:-1;hit.disabled=!state.ready}
}
