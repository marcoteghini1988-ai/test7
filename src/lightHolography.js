import {TAU,clamp,portion,smooth,mix,between,path,follow,frame,local,ellipse,halo,stroke,polygon,curve,loaded} from './lightCanvasPrimitives.js';
import {lightContactMs,fractureMs,counterTravel} from './lightTimings.js';
import {drawContact} from './lightContacts.js';
import {flashShield} from './lightProjectiles.js';

function scanPacket(c,track,u,tier,curtain){
 const p=track(u);
 if(curtain){
  // A veil of discrete dots advances across the fleet. Only the advancing
  // material is luminous; the support remains untouched until its arrival.
  local(c,p,-.11,()=>{
   for(let j=0;j<6;j++)for(let i=-5-tier;i<=5+tier;i++){
    const x=i*5+j%2*2.5,y=j*3.1+Math.cos(i*.38)*3;
    ellipse(c,x,y,1.3+(j===0)*.6,1.3,j===0?'#f4fcff':j%2?'#79f8cf':'#70d9df');
   }
   for(const s of [-1,1])stroke(c,[[s*32,0],[s*38,4],[s*37,9]],'#adf8d8',1.8);
  });
 }else{
  frame(c,track,u,()=>{
   for(let j=0;j<6+tier;j++){
    const x=-j*3.8,w=(23+j*.5);
    stroke(c,[[x-5,-w],[x+5,w]],j===0?'#e7fcff':j%2?'#599ed2':'#88dce5',j===0?2.8:1.2);
   }
   for(const y of [-20,20])stroke(c,[[-21,y],[-4,y],[0,y+3]],'#c5eeff',2.2);
  });
 }
}
function copyCard(c,g,p,h,progress,ghost){
 const w=h*.687,top=-h/2;
 local(c,p,0,()=>{
  c.save();
  c.beginPath();c.rect(-w/2,top,w,h*clamp(progress));c.clip();
  if(loaded(g.copy)){
   c.drawImage(g.copy,-w/2,top,w,h);
   if(loaded(g.copyText))c.drawImage(g.copyText,-w/2,top,w,h);
  }
  else{c.fillStyle='#15364b';c.fillRect(-w/2,top,w,h);for(let i=0;i<6;i++)stroke(c,[[-w*.33,top+15+i*9],[w*.33,top+15+i*9]],'#9cd9ec',1.4);}
  c.fillStyle=ghost?'#4ed5f34f':'#65e9ff1e';c.fillRect(-w/2,top,w,h);
  for(let y=top+3;y<h/2;y+=4)stroke(c,[[-w/2,y],[w/2,y]],ghost?'#7fe1f48c':'#dfffff50',.9);
  c.strokeStyle=ghost?'#98efff':'#f1ffff';c.lineWidth=2;c.strokeRect(-w/2,top,w,h);
  c.restore();
  if(progress<.99){const y=top+progress*h;stroke(c,[[-w/2-4,y],[w/2+4,y]],'#dfffff',2.4);}
 });
}
export function paintCopy(c,g,age){
 const t=lightContactMs.replica,source=g.copyFrom,end=g.copyTo;
 if(age<t){scanPacket(c,path(g.origin,source),age/t,g.tier,false);return;}
 const start=age-t,scan=portion(start,0,620),travel=portion(start,690,1520);
 if(!travel){copyCard(c,g,source,84,scan,false);return;}
 const track=path(source,end,source.x<225?34:-34);
 if(travel<1)follow(c,track,travel-.18,travel,'#89deefb0',3);
 c.save();c.globalAlpha*=1-portion(start,1620,1830)*.75;
 copyCard(c,g,track(smooth(travel)),mix(84,58,travel),1,true);c.restore();
}
export function paintShuffle(c,g,age){
 const t=lightContactMs.projector,decoy=g.projections.find(p=>p.decoy);
 if(!decoy)return;
 if(age<t){scanPacket(c,path(g.origin,decoy.start),age/t,g.tier,true);return;}
 const beat=age-t,expose=portion(beat,0,490),move=smooth(portion(beat,470,1740));
 for(const [i,unit] of g.projections.entries()){
  const wave=Math.sin(move*Math.PI),p=between(unit.start,unit.end,move);
  p.y+=wave*(i%2===0?-31:28);
  if(unit.decoy){p.x+=Math.sin(Math.PI*expose)*13+26*(1-move)*expose;p.y-=14*expose*(1-move);}
  if(!loaded(unit.image))continue;
  const w=mix(unit.width,unit.endWidth,move),h=mix(unit.height,unit.endHeight,move);
  c.save();
  if(unit.decoy&&expose<1){c.beginPath();c.rect(p.x-w/2,p.y-h/2,w,h*expose);c.clip();}
  c.drawImage(unit.image,p.x-w/2,p.y-h/2,w,h);
  if(unit.decoy&&move<.33){
   c.globalAlpha*=1-move/.33;
   for(let j=1;j<10;j++){const y=p.y-h*.39+h*.08*j;
    stroke(c,[[p.x-w*.27,y],[p.x+w*.27,y]],'#adffe577',1);}
  }
  c.restore();
 }
}
function fracture(c,g,u){
 if(!g.decoy)return;
 const p=g.decoy,img=g.decoyImg,w=g.decoyWidth||66,h=g.decoyHeight||60;
 if(loaded(img)){
  const cols=6,rows=5;
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   const k=i+j*cols,dx=(i-2.5)*u*(6.3+k%4),dy=(j-1.6)*u*(5+k%5)+u*u*22;
   c.save();c.globalAlpha*=1-u;
   c.translate(p.x+(i+.5-cols/2)*w/cols+dx,p.y+(j+.5-rows/2)*h/rows+dy);c.rotate((k%7-3)*u*.27);
   c.drawImage(img,i*img.naturalWidth/cols,j*img.naturalHeight/rows,img.naturalWidth/cols,img.naturalHeight/rows,-w/cols/2,-h/rows/2,w/cols,h/rows);
   if(k%3===0)stroke(c,[[-w/cols/2,-h/rows/2],[w/cols/2,-h/rows/2]],'#adffe9',1.2);c.restore();
  }
 }
}
export function paintCounter(c,g,age){
 if(age<fractureMs){fracture(c,g,clamp(age/fractureMs));return;}
 if(!g.a.hits?.length)return;
 const time=age-fractureMs,u=clamp(time/counterTravel);
 if(u<1){
  const route=path(g.origin,g.target,0,22);frame(c,route,u,()=>{
   for(let i=0;i<7+g.tier;i++){
    const d=i*5.7,angle=i*.87+age*.007,reach=(4+i*.52);
    const x=-d,y=Math.sin(angle)*reach;
    polygon(c,[[x+5,y],[x-3,y-3],[x-6,y+2]],i%2?'#abf7e5':'#e2ffd7','#4c9fa0',1.3);
   }
  });
 }else if(g.a.defenseBlocked)flashShield(c,g.target,clamp((time-counterTravel)/800),g.tier);
 else drawContact(c,g,g.target,time-counterTravel,'deflector');
}
