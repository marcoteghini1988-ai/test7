// R48: entirely new authored 2.5D NPC frames. No imported mocap, no idle loop.
export const WIDTH=1983,HEIGHT=793,FLOOR=585;
export const stops=['decks','packs','singles','swap'];
export const centers=[370,806,1262,1663].map(x=>x/WIDTH);
export const entrySide={decks:-1,packs:1,singles:1,swap:-1};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));const wrap=(n,m)=>((n%m)+m)%m;
const speed=122,cycleDistance=134; // world pixels per second and per natural gait cycle
function progress(u){const r=.12,span=1-r;if(u<r)return u*u/(2*r*span);if(u>1-r)return 1-(1-u)*(1-u)/(2*r*span);return (u-r/2)/span}
export function placement(stop,left,right,tileWidth=170,returning=false){const side=(entrySide[stop]??-1)*(returning?-1:1),span=Math.max(1,right-left);return {side,park:side<0?left+span*.20:right-span*.20,outside:side<0?left-tileWidth*.5-5:right+tileWidth*.5+5,span,left,right}}
export class ClerkMotion{
 constructor(meta,initial='decks'){this.meta=meta;this.stop=initial;this.returning=false;this.phase='await';this.x=0;this.y=0;this.target=0;this.frame=meta.rest;this.visible=false;this.ready=false;this.dir=1;this.time=0;this.lastBounds=null;this.revision=0;this.idleSpan=null;}
 clip(name){return this.meta.clips[name+(this.dir>0?'R':'L')]}
 sample(name,t){const c=this.clip(name);this.frame=c.start+Math.round(clamp(t,0,1)*(c.length-1))}
 setTarget(stop){if(!stops.includes(stop)||stop===this.stop)return;this.returning=stops.indexOf(stop)<stops.indexOf(this.stop);this.stop=stop;this.revision++;this.ready=false;if(this.visible){if(!['depart-turn','depart-walk','depart-pending'].includes(this.phase))this.phase='depart-pending'}else this.phase='await';}
 resetStill(stop,left,right){if(!stops.includes(stop))return;this.setTarget(stop);const b=placement(stop,left,right,this.meta.tileW*this.meta.scale,this.returning);this.x=this.target=b.park;this.idleSpan=b.span;this.frame=this.meta.rest;this.visible=true;this.ready=true;this.phase='idle';}
 begin(b){this.target=b.park;this.idleSpan=b.span;this.x=b.outside;this.startX=this.x;this.dir=-b.side;this.distance=Math.abs(this.target-this.startX);this.duration=this.distance/speed*1000+120;this.travel=0;this.time=0;this.phase='walk';this.visible=true;this.ready=false;this.sampleWalk(0,true)}
 sampleWalk(traveled,enter){const c=this.clip('walk'),stride=c.length;let n=traveled/cycleDistance*stride;if(enter)n+=this.meta.walkPass-this.distance/cycleDistance*stride;this.frame=c.start+wrap(Math.round(n),stride)}
 disappear(){this.visible=false;this.ready=false;this.phase='await';this.frame=this.meta.rest;this.time=0;}
 observe(left,right,elapsed,settled){const b=placement(this.stop,left,right,this.meta.tileW*this.meta.scale,this.returning);this.bounds=b;const margin=this.meta.tileW*this.meta.scale*.5+4;
  if(this.phase==='depart-pending'){
   if(this.x<left-margin||this.x>right+margin){this.disappear();return;}
   this.dir=this.x<(left+right)*.5?-1:1;this.time=0;this.travel=0;
   if(this.frame===this.meta.rest){this.phase='depart-turn';this.sample('turn',1)}else{this.phase='depart-walk';this.sampleWalk(0,false)}
  }
  if((this.phase==='depart-walk'||this.phase==='depart-turn')&&(this.x<left-margin||this.x>right+margin)){this.disappear();return;}
  if(this.phase==='await'&&settled)this.begin(b);
  else if(this.phase==='idle'&&settled&&this.idleSpan!==null&&Math.abs(b.span-this.idleSpan)>2){this.x=this.target=b.park;this.idleSpan=b.span;}
 }
 advance(ms){ms=clamp(ms,0,100);this.time+=ms;
  switch(this.phase){
   case 'walk':{const u=clamp(this.time/this.duration,0,1);this.travel=this.distance*progress(u);this.x=this.startX+this.dir*this.travel;this.sampleWalk(this.travel,true);if(u>=1){this.x=this.target;this.phase='stop';this.time=0;this.sample('stop',0)}break;}
   case 'stop':{const t=clamp(this.time/185,0,1);this.sample('stop',t);if(t>=1){this.phase='turn';this.time=0;this.sample('turn',0)}break;}
   case 'turn':{const t=clamp(this.time/735,0,1);this.sample('turn',t);if(t>=1){this.frame=this.meta.rest;this.phase='idle';this.ready=true;this.time=0;}break;}
   case 'depart-turn':{const t=clamp(this.time/480,0,1);this.sample('turn',1-t);if(t>=1){this.phase='depart-walk';this.time=0;this.travel=0;this.sampleWalk(0,false)}break;}
   case 'depart-walk':{this.travel+=ms*speed/1000;this.x+=this.dir*ms*speed/1000;this.sampleWalk(this.travel,false);break;}
   // Idle is intentionally completely still. No arm gestures, no bobbing, no loop.
   case 'idle':this.frame=this.meta.rest;break;
  }return this.view();
 }
 view(){return {x:this.x,y:0,frame:this.frame,flip:false,phase:this.phase,target:this.stop,visible:this.visible,ready:this.phase==='idle'&&this.ready===true,revision:this.revision,park:this.target,returning:this.returning,entrySide:(entrySide[this.stop]??-1)*(this.returning?-1:1)}}
}
export function paintClerk(canvas,hit,images,meta,state){
 const {tileW:w,tileH:h,cols,perPage}=meta;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return;const page=Math.floor(state.frame/perPage),i=state.frame%perPage,img=images[page];if(!img)return;
 ctx.clearRect(0,0,w,h);if(state.visible)ctx.drawImage(img,(i%cols)*w,Math.floor(i/cols)*h,w,h,0,0,w,h);
 const x=state.x,top=FLOOR-meta.floorInTile*meta.scale;canvas.style.left=x/WIDTH*100+'%';canvas.style.top=top/HEIGHT*100+'%';canvas.style.width=w*meta.scale/WIDTH*100+'%';canvas.style.height=h*meta.scale/HEIGHT*100+'%';
 canvas.dataset.phase=state.phase;canvas.dataset.x=x.toFixed(3);canvas.dataset.target=state.target;canvas.dataset.frame=String(state.frame);canvas.dataset.visible=String(state.visible);canvas.dataset.park=String(state.park);canvas.dataset.returning=String(state.returning);canvas.dataset.entrySide=String(state.entrySide);
 if(hit){hit.style.left=x/WIDTH*100+'%';hit.style.top=(top+15)/HEIGHT*100+'%';hit.dataset.ready=String(state.ready);hit.tabIndex=state.ready?0:-1;hit.disabled=!state.ready}
}

