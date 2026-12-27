import {HEAVY_MEDIA} from './motherHeavyMedia.js';
export const INCARNATE_CONTACT_SECONDS=.62;
export const INCARNATE_DURATION_MS=1900;
export const INCARNATE_CONTACT=INCARNATE_CONTACT_SECONDS/(INCARNATE_DURATION_MS/1000);
export const INCARNATE_ASSETS=Object.values(HEAVY_MEDIA).map(m=>m.image);
export const isIncarnateHeavy=(q)=>q?.kind==='generator'&&q.tier==='heavy'&&Object.hasOwn(HEAVY_MEDIA,q.model);
const WIDTHS={N00:148,C01:156,C02:196,C03:183,R01:211,E01:184,E02:193,L01:166,L03:182,'L-GRAVITY':148};
const SWAY={C01:4,C02:10,C03:5,E02:14};
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const mix=(a,b,t)=>a+(b-a)*t;
const rad=Math.PI;
export function incarnateTargets(g,q){return g.targets?.filter(b=>b.actual).length?g.targets.filter(b=>b.actual):q.blocked&&g.attempted?[g.attempted]:[];}
export function incarnateSource(g){return g.source?.emissionPoints?.[0]||g.source?.projectionOrigin||null;}
function paint(c,im,box,x,y,w,h,opacity=1,angle=0,glow=0,anchor=.5){
 if(!im||!box||opacity<.007||w<=0||h<=0)return;
 const [sx,sy,sw,sh]=box;c.save();c.translate(x,y);c.rotate(angle);
 c.globalAlpha=clamp(opacity);if(glow){c.shadowColor='rgba(230,247,255,.55)';c.shadowBlur=glow;}
 c.drawImage(im,sx,sy,sw,sh,-w/2,-h*anchor,w,h);c.restore();
}
export function drawIncarnateHeavy(c,q,g,fraction,r,{reduced=false,blockIndicator}={}){
 const media=HEAVY_MEDIA[q.model],a=incarnateSource(g),im=media&&r.getImage(media.image);
 if(!media||!a||!im)return false;
 const t=clamp(fraction)*1.9,targets=incarnateTargets(g,q),id=q.model,box=media.boxes;
 const basis=WIDTHS[id];
 // Existing authored sprites are animated, not geometrically regenerated.
 const put=(name,x,y,w,h,o=1,angle=0,glow=0,anchor=.5)=>paint(c,im,box[name],x,y,w,h??w*box[name][3]/box[name][2],o,angle,glow,anchor);
 if(reduced){
  if(t>=.62&&t<1.1){for(const b of targets){if(!b.actual){blockIndicator?.(b,t);continue;}put('impact',b.x,b.y,Math.min(120,b.w*1.1),Math.min(105,b.h),.52);}}
  else if(t<.62)put('charge',g.source.x,g.source.y,Math.min(95,basis*.58),null,.35);
  return true;
 }
 if(t>.025&&t<.36){const q=smooth((t-.025)/.23),end=1-smooth((t-.27)/.09);put('charge',g.source.x,g.source.y,basis*.75,null,(.18+.48*q)*end,0,4);}
 for(const b of targets){
  const ang=Math.atan2(b.x-a.x,a.y-b.y),dis=Math.hypot(b.x-a.x,b.y-a.y);
  if(t>.26&&t<.73){
   const u=clamp((t-.29)/.33),p=smooth(u),x=mix(a.x,b.x,p),y=mix(a.y,b.y,p),op=(.35+.65*smooth((t-.26)/.06))*(1-smooth((t-.62)/.11)),s=1+.14*Math.sin(rad*u);
   if(!['L-GRAVITY','C03'].includes(id))put('flight',(a.x+x)/2,(a.y+y)/2,basis*.45,Math.max(20,dis*p+34),op*.43,ang,4);
   const sway=(SWAY[id]||0)*Math.sin(2*rad*u)*Math.sin(rad*u),xx=x+sway*Math.cos(ang),yy=y+sway*Math.sin(ang);
   let h=Math.max(160,Math.min(260,box.strike[3]/box.strike[2]*basis*s));if(id==='L03')h*=.87;
   const w=basis*s*(id==='L-GRAVITY'?1-.15*p:1);
   put('strike',xx,yy,w,h,op,ang,5,id==='N00'?.34:.22);
  }
  if(t<.62||t>=1.55)continue;
  const u=clamp((t-.62)/.87),v=smooth(u),env=Math.min(1,Math.max(0,(t-.62)*29))*(1-v);
  if(!b.actual){blockIndicator?.(b,t);continue;}
  // Contact belongs to the actual resolved unit, never an attempted or immune target.
  const x=b.x,y=b.y;
  switch(id){
   case 'N00':put('impact',x,y,255+135*v,240+110*v,env*.48,rad*.12*u,10);put('impact',x,y,168+90*v,180+40*v,env,0,6);break;
   case 'C01':put('impact',x,y+3,263+85*v,240+32*u,env*.64,0,7);put('impact',x,y,194+25*u,206,env,0,5);break;
   case 'C02':put('impact',x,y+15,210+140*v,167+20*u,env*.82,0,4);put('impact',x,y-6,163+65*u,160,env,0,4);break;
   case 'C03':put('impact',x,y,274-125*v,235-100*v,env,-.61*u,7);put('impact',x,y,155-50*u,171,env*.78,.38*u,5);break;
   case 'R01':{
    const main=Math.min(1,u*19)*(1-v);put('impact',x,y,255+132*v,138+92*v,main, .1*u,3);
    put('impact',x,y+18,235+126*v,123+84*u,main*.2,-.16*u,2);
    for(let j=0;j<6;j++){const phi=-rad*.96+j/5*rad*1.92,radius=18+(100+(j*23)%40)*v;put('shard'+j,x+Math.cos(phi)*radius,y+Math.sin(phi)*radius*.69+29*u*u,(42+(j*7)%16)*(1-.3*u),null,main*(1-u*.68),((j%2)?-1:1)*(.56+1.5*u),1);}break;
   }
   case 'E01':put('impact',x,y,165+85*v,215+15*u,env,0,4);put('impact',x,y+12,235+64*u,145,env*.4,1.22,4);break;
   case 'E02':put('impact',x,y,235+94*u,160+55*u,env*.89,1.48*u,4);put('impact',x,y,145+75*u,155,env*.9,-2.79*u,5);break;
   case 'L01':put('impact',x,y,245+121*u,210+75*u,env*.7,.52*u,10);put('impact',x,y,173+30*u,174,env,0,7);break;
   case 'L03':put('impact',x,y+29,243+106*v,170+39*u,env*.83,0,3);put('impact',x,y,175+66*u,212,env,0,3);break;
   case 'L-GRAVITY':put('impact',x,y,277-150*v,271-140*v,env*.98,-1.22*u,6);put('impact',x,y,182-109*u,182-109*u,env,.1+1.05*u,4);break;
  }
 }
 return true;
}
