import {clip,smooth,lerp,noise,tau,heading,travel,sprite,shadow,crater,rubble,dust} from './earthMinerals.js';
function flint(ctx,g,u,after){
  const {from,to,tier}=g,spread=[25,49,66,79][tier],count=[5,8,11,15][tier];
  if(after>=0){crater(ctx,to,19+tier*4,after);rubble(ctx,to,after,'flint',8+tier*3,40+tier*8);dust(ctx,to,after,42+tier*6);return;}
  for(let i=0;i<count;i++){
    const side=i%2?1:-1,phase=noise(i+42)*tau,k=clip((u-.065*noise(i))/(1-.065*noise(i)));
    const fan=tier===3?(i%3-1)*spread*.72:(i/(count-1)-.5)*spread;
    const p=travel(from,to,smooth(k),fan+(noise(i+9)-.5)*18,9+noise(i+10)*20);
    p.x+=Math.sin(Math.PI*k)*side*Math.cos(k*(tier+1)*3+phase)*spread*.43;
    sprite(ctx,'flint',p.x,p.y,(i%4===0?36:20)+noise(i+2)*11,phase+k*10,heading(from,to)+side*.54*(1-k));
  }
}
function magnetite(ctx,g,u,after){
  const {from,to,tier}=g,rot=heading(from,to);
  if(after>=0){crater(ctx,to,29+tier*6,after,19);dust(ctx,to,after,78+tier*9,8);
    if(after<.42)sprite(ctx,'ram',to.x,to.y-3,58+tier*6,3,rot,.92,.72,1-after/.42);
    rubble(ctx,to,after,'basalt',7+tier*3,50+tier*9,22);return;}
  const t=u<.20?u*.36:.072+.928*((u-.20)/.8)**1.37,p=travel(from,to,t,0,9),size=81+12*tier;
  shadow(ctx,p.x+6,p.y+15,size*.48);
  const lock=1-smooth((u-.38)/.43);
  for(let i=0;i<[0,2,2,4][tier];i++){
    const side=i%2?1:-1,d=side*(8+lock*(8+tier*6)),z=(i<2?-.15:.12)*size;
    sprite(ctx,'ram',p.x+Math.cos(rot)*d+Math.sin(rot)*z,p.y+Math.sin(rot)*d-Math.cos(rot)*z,size*(tier===1?.36:.48),3+i,rot,.58,.91);
  }
  sprite(ctx,'ram',p.x,p.y,size,2+u*(tier+2),rot,.90,1.15);
}
function shell(ctx,g,u,after){
  const {from,to,tier}=g,n=2+tier;
  if(after>=0){crater(ctx,to,20+tier*5,after,8);rubble(ctx,to,after,'shell',5+tier*2,53+tier*9,54);dust(ctx,to,after,65);return;}
  const p=travel(from,to,smooth(u),-25,46),open=Math.sin(Math.PI*clip((u-.14)/.74))**.85;
  shadow(ctx,p.x,p.y+34*open,32+19*open);sprite(ctx,'basalt',p.x,p.y,40+tier*6,u*10);
  if(tier===3)sprite(ctx,'quartz',p.x,p.y-2,33,u*9,-u*2);
  for(let i=0;i<n;i++){const a=i*tau/n+u*2.7,r=10+open*(25+5*tier);
    sprite(ctx,'shell',p.x+Math.cos(a)*r,p.y+Math.sin(a)*r*.69,48+tier*4,i+u*8,a+Math.PI/2,1,.75+open*.28);}
}
function sirio(ctx,g,u,after){
  const {from,to,tier}=g,n=5+tier*2;
  if(after<0){
    for(let i=0;i<n;i++){const k=clip((u-noise(i+14)*.09)/.91),p=travel(from,to,smooth(k),(i-(n-1)/2)*(6+tier*2),24+noise(i+6)*18);
      sprite(ctx,'sirio',p.x,p.y,(i===0?47:23)+tier*2,i+k*5,heading(from,to)+(noise(i+19)-.5)*.8);}
    return;
  }
  rubble(ctx,to,after,'sirio',8+tier*3,33+tier*5,18);
  if(!g.lock)return;
  for(let i=0;i<5+tier;i++){const k=clip((after-i*.029)/.46),p=travel(to,g.lock,smooth(k),(i%2?1:-1)*(8+i*2),18);
    if(k<1)sprite(ctx,'sirio',p.x,p.y,19+i,3+i,heading(to,g.lock));}
  const grow=smooth((after-.20)/.45);
  for(let i=0;i<5+tier;i++){const a=i*tau/(5+tier);
    sprite(ctx,'sirio',g.lock.x+Math.cos(a)*19,g.lock.y+Math.sin(a)*9,grow*(23+10*noise(i+71)),i,a*.55,.76,1);}
}
function boulder(ctx,g,u,after){
  const {from,to,tier}=g,side=from.x<225?1:-1;
  if(after<0){
    const t=smooth(u),ground=travel(from,to,t,side*(36+tier*7));
    const height=Math.sin(Math.PI*t)*(66+tier*14),radius=72+tier*9,p={x:ground.x,y:ground.y-height};
    shadow(ctx,ground.x,ground.y+5,radius*.58*(1+.6*Math.sin(Math.PI*t)),.26,.45);
    for(let i=0;i<3+tier;i++){const lag=clip(t-.025*(i+1)),trail=travel(from,to,lag,side*(36+tier*7),66+tier*14);
      sprite(ctx,'dust',trail.x,trail.y,28+i*6,2+i,0,1.1,.60,.21);}
    sprite(ctx,'basalt',p.x,p.y,radius,1+t*10,side*t*2.1);
    for(let i=0;i<tier-1;i++){const a=side*t*2.1+2.6+i*2.8;
      sprite(ctx,'shell',p.x+Math.cos(a)*radius*.22,p.y+Math.sin(a)*radius*.20,radius*.48,i+t*8,a,1,.76);}
    return;
  }
  crater(ctx,to,35+tier*6,after);dust(ctx,to,after,95,8,9);rubble(ctx,to,after,'basalt',7+tier*3,56,48);
  for(const [j,end] of g.returns.entries()){
    for(let i=0;i<3+tier;i++){const k=clip((after-.06)/.83*(1+i*.019)),p=travel(to,end,k,(j%2?1:-1)*(18+7*i),34+i*4);
      if(k>0&&k<1)sprite(ctx,'flint',p.x,p.y,18+i*2,i+k*9,k*4+j);}
    if(!g.captured&&after>.73)dust(ctx,end,(after-.73)/.27,34,3,j);
  }
}
function collector(ctx,g,u,after){
  const {from,to,tier}=g,hub=g.hub||travel(from,to,.22),theta=u*4.9;
  if(after>=0){for(const target of g.targets){rubble(ctx,target.to,after,'flint',5+tier,35,11);dust(ctx,target.to,after,40);}return;}
  const k=clip((u-.46)/.54),intake=smooth(u/.48),n=6+3*tier,fade=1-smooth((u-.72)/.28);
  shadow(ctx,hub.x,hub.y+10,32+tier*4,.29,.45*fade);
  for(let i=0;i<4+tier;i++){const a=i*tau/(4+tier)+theta;
    sprite(ctx,'slate',hub.x+Math.cos(a)*24,hub.y+Math.sin(a)*13,31+tier*3,i+theta,a+.78,1,.63,fade);}
  for(let i=0;i<n;i++){
    if(k===0){const a=i*2.4+intake*(4+tier*.35),r=lerp(69+noise(i)*32,10,intake),p=travel(g.caught?hub:from,hub,intake);
      sprite(ctx,i%3?'flint':'quartz',p.x+Math.cos(a)*r,p.y+Math.sin(a)*r*.57,15+8*noise(i+1),i+u*11,a);}
    else{const dst=g.targets[i%g.targets.length].to,p=travel(hub,dst,smooth(k),(i%3-1)*(24+tier*4),22+tier*5);
      sprite(ctx,i%3?'flint':'quartz',p.x,p.y,14+(i%4)*4,i+k*9,heading(hub,dst)+k*.6);}
  }
}
export const projectilePainters={'flint-cluster':flint,'magnetite-pile':magnetite,'strata-shell':shell,'sirio-crystals':sirio,
  'tectonic-boulder':boulder,'fragment-collector':collector};
