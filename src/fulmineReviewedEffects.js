import {reviewedFulmineKey,reviewedFulmineDamage} from './fulmineReviewedPolicy.js';
const clamp=x=>Math.max(0,Math.min(1,x));const ease=x=>clamp(x)**2*(3-2*clamp(x));
let urls={};try{urls=import.meta.glob('./assets/fulmine-vfx/*.webp',{eager:true,query:'?url',import:'default'});}catch{}
const images=new Map();const get=k=>{const url=urls['./assets/fulmine-vfx/'+k+'.webp'];if(!url||typeof Image==='undefined')return null;if(!images.has(url)){const im=new Image();im.decoding='async';im.src=url;images.set(url,im);}const im=images.get(url);return im.complete&&im.naturalWidth?im:null};
export const preloadReviewedFulmine=()=>['dart','arc','chain','ring','beam','bolt','branch','impact1','impact2','impact3','storm','simul','orb'].forEach(get);
const sprite=(ctx,key,x,y,w,h,alpha=1,angle=0)=>{const im=get(key);if(!im||alpha<=0||w<=0||h<=0)return;ctx.save();ctx.globalAlpha=clamp(alpha);ctx.globalCompositeOperation='screen';ctx.translate(x,y);ctx.rotate(angle);ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore();};
const between=(ctx,key,a,b,u,w)=>{const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);sprite(ctx,key,a.x+dx*u*.5,a.y+dy*u*.5,w,len*u+12,.94,Math.atan2(dy,dx)+Math.PI/2);};
const special=new Set(['probe','hammer','hammer-bonus','triphase-1','triphase-2','triphase-3']);
// Actual timings come from the resolved path, not from demo frame times.
export function drawReviewedFulmineSpecial(ctx,path,age,{reduced=false,contactPose=null}={}){
 const key=reviewedFulmineKey(path.shot);if(!special.has(key))return false;
 const {shot,profile:p,from,to}=path,elapsed=age-path.start,ms=elapsed-p.flightMs,rarity=1+(p.tier||0)*.05;
 if(!get('impact1'))return false;
 const seq=key.startsWith('triphase-'),stage=seq?Number(key.at(-1)):0,strength=stage>1&&!shot.triphaseChained?.46:1;
 if(elapsed<0){if(!reduced&&p.chargeMs) sprite(ctx,'orb',from.x,from.y,48+26*ease(1+elapsed/p.chargeMs),48+26*ease(1+elapsed/p.chargeMs),.75*ease(1+elapsed/p.chargeMs));return true;}
 if(ms<0&&!reduced){const u=clamp(elapsed/p.flightMs),x=from.x+(to.x-from.x)*u,y=from.y+(to.y-from.y)*u,phi=Math.atan2(to.y-from.y,to.x-from.x)+Math.PI/2;
  if(key==='probe'){between(ctx,'bolt',from,to,u,43*rarity);sprite(ctx,'dart',x,y,50*rarity,82*rarity,1,phi);}
  else if(key.startsWith('hammer')){const bend=(key==='hammer'?-1:1)*60*Math.sin(Math.PI*u);sprite(ctx,'arc',x+bend,y,146*rarity,134*rarity,1,phi+u*5);sprite(ctx,'chain',x+bend,y,114,42,.65,phi+Math.PI/2);}
  else if(stage===1){between(ctx,'bolt',from,to,u,65*rarity);sprite(ctx,'orb',x,y,47,47,.95);}
  else if(stage===2){between(ctx,'beam',from,to,u,88*strength*rarity);sprite(ctx,'branch',x,y,108*strength,115*strength,.8,phi);}
  else{between(ctx,'beam',from,to,u,142*strength*rarity);sprite(ctx,'simul',x,y,178*strength,180*strength,.94,phi);sprite(ctx,'orb',x,y,108*strength,108*strength,1);}}
 if(ms>=0&&ms<Math.min(p.impactMs,reduced?240:530)){
  const x=to.x+(contactPose?.x||0),y=to.y+(contactPose?.y||0)+(contactPose?.lift||0),hit=reviewedFulmineDamage(shot),u=ease(ms/500),fade=1-u;
  if(!hit){sprite(ctx,'impact2',x,y,50,50,fade*.56);return true;}
  const power=key==='probe'?.65:key==='hammer-bonus'?1.5:key==='hammer'?1.05:stage*.48*strength,sz=148+power*65;
  sprite(ctx,key==='probe'?'impact1':key.startsWith('hammer')?'impact3':'impact2',x,y,reduced?90:(sz+110*u)*rarity,reduced?90:(sz+95*u)*rarity,fade*(reduced?.5:.95));
  if(!reduced)sprite(ctx,'ring',x,y,sz+180*u,75+95*u,fade*.76);
 }
 return true;
}
export function fulmineFieldArt(ctx,to,ms,shot,allowFlash=true){
 if(ms<0||ms>530||!reviewedFulmineDamage(shot))return;
 const key=reviewedFulmineKey(shot),u=ease(ms/480),b=Math.min(1,.4+ms/30)*(1-u),z=to.y,x=to.x,dir=shot.who==='A'?1:-1;
 ctx.save();ctx.beginPath();ctx.rect(0,42,450,576);ctx.clip();
 if(key==='branch'){sprite(ctx,'chain',x,z+dir*185*u,310+310*u,71+95*u,b*.68,.16);for(const n of [64,386])sprite(ctx,'arc',n,z+dir*205*u,240+80*u,225+120*u,b*.52,n<225?-.72:.72);}
 else if(key==='dart'||key==='probe'){for(let i=0;i<3;i++)sprite(ctx,'chain',x+(i-1)*110*u,z+dir*(45+i*90)*u,100+95*u,65+80*u,b*.69,(i-1)*.6);if(key==='probe')sprite(ctx,'ring',x,z,150+210*u,65+85*u,b*.7);}
 else if(key==='whip'){sprite(ctx,'arc',x-100+200*u,z+dir*220*u,330+150*u,235+90*u,b*.8,u*1.7);sprite(ctx,'chain',x+50,z+dir*180*u,320,115,b*.45,-.3);}
 else if(key==='bolt'||key==='triphase-1'){sprite(ctx,'impact1',x,z,330+470*u,240+310*u,b*.82,.05);sprite(ctx,'ring',x,z+dir*180*u,250+300*u,65+110*u,b*.7);}
 else if(key==='orb'){sprite(ctx,'ring',x,z,260+500*u,155+350*u,b*.76,u*.4);sprite(ctx,'impact1',x,z,210+350*u,200+270*u,b*.66);}
 else if(key==='beam'||key==='triphase-2'){const s=key==='triphase-2'&&!shot.triphaseChained?.52:1;sprite(ctx,'arc',x,z+dir*175*u,(320+155*u)*s,(460+125*u)*s,b*.6,dir*.15);sprite(ctx,'ring',x,z,(210+495*u)*s,(90+120*u)*s,b*.64);}
 else if(key==='storm'||key==='triphase-3'){const s=key==='triphase-3'&&!shot.triphaseChained?.52:1;sprite(ctx,'chain',x,z+dir*60*u,(430+190*u)*s,(180+100*u)*s,b*.79,u*.17);for(let i=0;i<3;i++)sprite(ctx,'arc',x+(i-1)*120,z+dir*150*u,195*s,270*s,b*.47,(i-1)*.35);if(key==='triphase-3'&&shot.triphaseChained)sprite(ctx,'storm',225,z+dir*210*u,500,395,b*.72);}
 else if(key==='vortex'){sprite(ctx,'ring',x,z,520-280*u,430-250*u,b*.75,u*2.7);sprite(ctx,'arc',x,z+dir*140*(1-u),430-180*u,340-160*u,b*.50,-u*2);}
 else if(key?.startsWith('hammer')){for(const n of [80,370])sprite(ctx,'arc',n,z+dir*165*u,225,230,b*.75,n<225?-.4:.6);sprite(ctx,'chain',x,z+dir*180*u,440,108,b*.63);sprite(ctx,'impact3',x,z,240+280*u,200+210*u,b*.8);}
 if(allowFlash&&ms<145){ctx.fillStyle='rgba(126,196,255,'+(.11*Math.exp(-ms/58))+')';ctx.fillRect(0,42,450,576);}
 ctx.restore();
}
