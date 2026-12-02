import {clip,smooth,lerp,noise,heading,travel,sprite,shadow,rubble,dust,shape} from './earthMinerals.js';
function splitFloor(ctx,from,to,progress,tier,stage,seed,strength=1){
  const n=14,dir=Math.atan2(to.y-from.y,to.x-from.x),nx=-Math.sin(dir),ny=Math.cos(dir);
  const reach=progress*n,aftershock=stage>1?.62:1;
  let previous=from;
  for(let i=1;i<=n&&i<=reach+1;i++){
    const t=i/n,bend=(noise(i*8+seed)-.5)*(26+tier*5)*Math.sin(t*Math.PI);
    const p={x:lerp(from.x,to.x,t)+nx*bend,y:lerp(from.y,to.y,t)+ny*bend};
    const v=clip(reach-i+1),q=travel(previous,p,v),w=aftershock*strength*(4+tier*1.6)*(1+.4*noise(i+seed))*Math.min(1,v*3);
    const a=previous,b=q,dx=nx*w,dy=ny*w;
    shape(ctx,[[a.x-dx,a.y-dy],[b.x-dx,b.y-dy],[b.x+dx,b.y+dy],[a.x+dx,a.y+dy]],'#211a16');
    shape(ctx,[[a.x+dx,a.y+dy],[b.x+dx,b.y+dy],[b.x+dx*2,b.y+dy*2-3],[a.x+dx*1.5,a.y+dy*1.5-2]],'#c08b58');
    if(i%2===0&&v>.25)sprite(ctx,'slate',q.x+dx*1.5,q.y+dy*1.5-3,(18+6*tier)*aftershock*strength,i+seed,dir+1.1,1,.65,v);
    if(i%4===0&&v>.6)shape(ctx,[[q.x,q.y],[q.x-nx*w*4-4,q.y-ny*w*4],[q.x-4,q.y-2]],'#88715a');
    previous=p;
  }
}
function quake(ctx,g,u,after){
  const {from,tier,targets,stage}=g,junction=travel(from,g.to,.58,(tier-1)*8);
  const reach=after<0?smooth(u):1,fade=after<0?1:1-smooth((after-.56)/.44);
  ctx.save();ctx.globalAlpha*=fade;
  splitFloor(ctx,from,junction,clip(reach/.49),tier,stage,12);
  for(const [i,t] of targets.entries()){
    if(reach<=.43)continue;
    splitFloor(ctx,junction,t.to,clip((reach-.43)/.57),tier,stage,62+i*7);
    if(tier>=2){const spur=travel(junction,t.to,.55),tip={x:spur.x+(i%2?-1:1)*(18+7*tier),y:spur.y+(from.y>400?13:-13)};
      splitFloor(ctx,spur,tip,clip((reach-.64)/.30),tier,stage,i+29,tier===3?.67:.43);}
  }
  ctx.restore();
  if(after>=0)for(const t of targets){dust(ctx,t.to,after,(stage>1?44:62)+tier*6,5);rubble(ctx,t.to,after,'slate',(stage>1?3:6)+tier,32+tier*4,24);}
}
function storm(ctx,g,u,after){
  const {from,tier,stage,targets}=g,targetY=targets.reduce((sum,t)=>sum+t.to.y,0)/targets.length;
  const t=after<0?smooth(u):1,fade=after<0?Math.min(u*8,1):1-smooth(after);
  const y=lerp(from.y,targetY,t),dir=from.y>targetY?-1:1,radius=lerp(49,169,t),density=2+stage*2+tier,middle=lerp(from.x,225,t);
  for(let layer=0;layer<density;layer++)for(let i=0;i<8;i++){
    const n=layer*8+i,s=(i-3.5)/3.7,x=middle+s*radius+Math.sin(u*(4+tier)+n*1.7)*8;
    const z=dir*(Math.cos(s*(2+tier*.45)+u*5)*(13+stage*3)-layer*5);
    sprite(ctx,'dust',x,y+z,67+tier*5+stage*9+15*noise(n),n%8,s*.22,1.35,.67,fade*(.22+stage*.045));
  }
  ctx.save();ctx.globalAlpha*=fade;
  for(let i=0;i<48+14*stage+8*tier;i++){
    const side=noise(i*3+1)*2-1,x=middle+side*radius+Math.sin(u*11+i)*9;
    const py=y+dir*(Math.cos(side*(2+tier*.45)+u*5)*15+((noise(i*3+2)+u*.8)%1-.55)*(33+stage*13)),s=1+2.6*noise(i+77);
    shape(ctx,[[x,py],[x+s,py-2*s],[x+s*.76,py+s]],i%4?'#d8ae6f':'#fff0c1');
  }
  ctx.restore();
  if(after>=0)for(const t of targets){rubble(ctx,t.to,after,'shell',stage+3,18+tier*3,45);dust(ctx,t.to,after,48+9*stage);}
}
function clamp(ctx,g,u,after){
  const {from,to,tier,stage}=g,regrip=stage===2;
  const center=after<0?travel(regrip?to:from,to,regrip?1:smooth(clip(u/.77)),0,regrip?0:14):to;
  const gap=after>=0?lerp(11,38,smooth((after-.45)/.55)):regrip?lerp(21,62,Math.sin(Math.PI*u)):lerp(14,65+tier*9,Math.sin(Math.PI*u));
  const fade=after<0?1:1-smooth((after-.61)/.39);
  for(const side of [-1,1]){
    const x=center.x+side*gap,tilt=side*(.21+.53*(after<0?Math.sin(u*Math.PI):0));
    shadow(ctx,x,center.y+12,31,.32,.49*fade);
    for(let j=0;j<=tier;j++)sprite(ctx,'slate',x+side*j*3,center.y-j*3,55+tier*6,j+2,tilt+side*1.25,1.06,.78,fade);
    if(tier===3)sprite(ctx,'ram',x+side*13,center.y+10,33,1,1.52,.68,1,fade);
  }
  if(after>=0){rubble(ctx,to,after,'slate',4+tier*2,31+tier*5,47);dust(ctx,to,after,58+tier*5);}
}
function quartz(ctx,g,u,after){
  const {from,to,tier}=g,progress=after<0?smooth(u):1,fade=after<0?1:1-smooth((after-.55)/.45);
  const nodes=14+tier*2,angle=heading(from,to);
  for(let i=1;i<=nodes;i++){
    const f=i/nodes,grow=smooth((progress-f+.09)/.09);if(!grow)continue;
    const w=Math.sin(f*Math.PI),p=travel(from,to,f);
    p.x+=w*(Math.sin(f*11+1)*13+(noise(i+12)-.5)*15);p.y+=w*Math.sin(i*2.7)*6;
    sprite(ctx,'quartz',p.x,p.y,(21+noise(i+46)*12+(i===nodes?11:0))*grow,i+1,angle+(noise(i)-.5)*.8,.88,1.16,fade);
    if(i%3===0||i===nodes)for(let j=0;j<=tier;j++){const side=j%2?1:-1,d=(7+4*j)*grow;
      sprite(ctx,'quartz',p.x+side*d,p.y-(4+j)*grow,(19+3*j)*grow,i+j,angle+side*(.64+.16*j),.73,1,fade);}
  }
  if(after>=0){rubble(ctx,to,after,'quartz',6+tier*3,46+tier*5,87);dust(ctx,to,after,30,3);}
}
export const fieldPainters={'seismic-fault':quake,'silica-storm':storm,'stratal-clamp':clamp,'quartz-fault-loom':quartz};
