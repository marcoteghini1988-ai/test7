import {arenaBowl} from './arena-bowl-home.mjs';
const wrap=(n,len)=>(n%len+len)%len;
const surface=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d',{alpha:true});};
const load=async u=>{const a=new Image();a.src=u;await a.decode();return a;};
function sprite(im,variant=0){const c=surface(600,480);let box=[0,0,im.width,im.height];const raw=surface(im.width,im.height);raw.drawImage(im,0,0);const a=raw.getImageData(0,0,im.width,im.height).data;let l=im.width,r=0,t=im.height,b=0;for(let y=0;y<im.height;y++)for(let x=0;x<im.width;x++)if(a[(y*im.width+x)*4+3]>35){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}if(r>l&&b>t)box=[l,t,r-l+1,b-t+1];const [sx,sy,sw,sh]=box,k=Math.min(410/sw,310/sh),dw=sw*k,dh=sh*k,x=(600-dw)/2,y=446-dh;c.drawImage(im,sx,sy,sw,sh,x,y,dw,dh);if(variant!==1){const tint=variant===0?'hue-rotate(95deg) saturate(1.13)':'hue-rotate(270deg) saturate(1.18)';c.save();c.beginPath();c.ellipse(x+dw*.5,y+dh*.10,dw*.07,dh*.09,0,0,Math.PI*2);c.clip();c.filter=tint;c.drawImage(im,sx,sy,sw,sh,x,y,dw,dh);c.restore();}return {canvas:c.canvas,rect:[x+dw*.24,y+dh*.20,x+dw*.76,446]};}
// A whole entrance occupies one angular cell. Gate, sill and supports are
// projected together on the same cylindrical wall as the stands.
const BAY=810,HEIGHT=790,FOOT=676;
function portalImage(im,profile){
 if(profile!=='ghiaccio')return im;
 // Original Ice rendering includes photographed steps and a sliced crest
 // above the actual arch. Mask to the sculpted portal and keep the threshold.
 const c=surface(im.width,im.height),m=surface(im.width,im.height);
 c.drawImage(im,0,0);m.scale(im.width,im.height);
 m.beginPath();m.moveTo(.005,.918);m.lineTo(.018,.511);
 m.bezierCurveTo(.035,.363,.207,.185,.506,.190);
 m.bezierCurveTo(.815,.191,.972,.369,.986,.515);
 m.lineTo(.995,.918);m.lineTo(.984,.983);m.lineTo(.015,.983);m.closePath();
 const floor=m.createLinearGradient(0,.925,0,.976);
 floor.addColorStop(0,'#000');floor.addColorStop(1,'#0000');m.fillStyle=floor;m.fill();
 c.globalCompositeOperation='destination-in';c.drawImage(m.canvas,0,0);return c.canvas;
}
function baySprite(im,variant=0,fin=null,finHeight=.9,profile=''){
 const art=portalImage(im,profile),c=surface(BAY,HEIGHT),raw=surface(im.width,im.height);
 raw.drawImage(art,0,0);
 const a=raw.getImageData(0,0,im.width,im.height).data;
 let l=im.width,r=0,t=im.height,b=0;
 for(let y=0;y<im.height;y++)for(let x=0;x<im.width;x++)if(a[(y*im.width+x)*4+3]>35){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}
 const [sx,sy,sw,sh]=r>l&&b>t?[l,t,r-l+1,b-t+1]:[0,0,im.width,im.height];
 const k=Math.min(410/sw,310/sh),dw=sw*k,dh=sh*k,x=(BAY-dw)/2,y=FOOT-dh;
 if(fin){
  const maxWidth=(BAY-dw)/2+18;
  const fh=Math.min(finHeight*575,FOOT-4,maxWidth*fin.height/fin.width);
  const fw=fh*fin.width/fin.height;
  const offset=Math.max(2,x-fw+19);
  c.save();c.translate(offset+fw,FOOT-fh);c.scale(-1,1);c.drawImage(fin,0,0,fw,fh);c.restore();
  c.drawImage(fin,BAY-offset-fw,FOOT-fh,fw,fh);
 }
 c.drawImage(art,sx,sy,sw,sh,x,y,dw,dh);
 if(variant!==1&&profile!=='ghiaccio'){
  c.save();c.beginPath();c.ellipse(x+dw*.5,y+dh*.10,dw*.07,dh*.09,0,0,Math.PI*2);c.clip();c.filter=variant===0?'hue-rotate(95deg) saturate(1.13)':'hue-rotate(270deg) saturate(1.18)';c.drawImage(art,sx,sy,sw,sh,x,y,dw,dh);c.restore();
 }
 return {canvas:c.canvas,rect:[x+dw*.24,y+dh*.20,x+dw*.76,FOOT]};
}
export function renderHome(canvas,{wall,rail,floor,gates,sky,fin=null,ornament=null,finHeight=.9,gateProfile=''},onDoor){
 const ctx=canvas.getContext('2d'),n=gates.length,arc=2*Math.PI/n,coupled=!!fin||!!gateProfile,ports=gates.map((image,index)=>coupled?baySprite(image,index,fin,finHeight,gateProfile):sprite(image,index)),blank=surface(2,2).canvas,project=arenaBowl([wall,blank,rail,null,null],arc);const source=surface(1600,1600),plane=surface(1600,1600);source.drawImage(floor,0,0,1600,1600);let bowl,lastW,lastH;
 return (position,snapped=true)=>{const w=canvas.width,h=canvas.height;if(!w||!h)return;const eye=.84,altitude=.71,focal=Math.max(h*.59,w*.41),horizon=.215*h,mid=w/2;
  if(w!==lastW||h!==lastH){lastW=w;lastH=h;bowl=project(w,h,eye,altitude,focal,horizon);}
  ctx.fillStyle='#84949f';ctx.fillRect(0,0,w,h);if(sky){const dh=h*.225,dw=Math.max(w,dh*sky.width/sky.height);const sx=-wrap(position/n*dw,dw);for(let x=sx;x<w;x+=dw)ctx.drawImage(sky,x,0,dw,dh);}

  if(ornament){const theta=(1-position)*arc,cos=Math.cos(theta);if(cos>.12){const rad=2.12,d=eye+rad*cos,x=mid+focal*rad*Math.sin(theta)/d,y=horizon+(altitude-.87)*focal/d,tall=.82*focal/d,wide=tall*ornament.width/ornament.height;ctx.drawImage(ornament,x-wide/2,y-tall,wide,tall);}}
  plane.setTransform(1,0,0,1,800,800);plane.clearRect(-800,-800,1600,1600);plane.rotate(-position*arc);plane.drawImage(source.canvas,-800,-800);
  for(let y=Math.max(0,Math.floor(horizon+altitude*focal/(1+eye))-1);y<h;y++){const depth=altitude*focal/(y-horizon),span=800*depth*w/focal,sy=Math.min(1599,Math.max(0,800*(1+eye-depth)));ctx.drawImage(plane.canvas,800-span/2,sy,span,1,0,y,w,1);}
  bowl.draw(ctx,position);
  let box=null;const current=wrap(Math.round(position),n);
  for(let x=0;x<w;x++){const {bottom,entry,unit}=bowl.columns[x],u=position+entry,index=Math.floor(u),idx=wrap(index,n),port=ports[idx],sx=coupled?(u-index)*BAY:300+(u-index-.5)*810,lift=coupled?FOOT-17:429,artH=coupled?HEIGHT:480;if(sx>=0&&sx<(coupled?BAY:600))ctx.drawImage(port.canvas,sx,0,1,artH,x,bottom-lift*unit,1,artH*unit);const [l,t,r,b]=port.rect;if(snapped&&idx===current&&sx>=l&&sx<=r){const top=bottom+(t-lift)*unit,bot=bottom+(b-lift)*unit;if(!box)box=[x,top,x+1,bot];else{box[1]=Math.min(box[1],top);box[2]=x+1;box[3]=Math.max(box[3],bot);}}}
  onDoor?.(box?[(box[0]/w),(box[1]/h),(box[2]-box[0])/w,(box[3]-box[1])/h]:null);canvas.parentElement.style.setProperty('--vista',String(wrap(position/n+.5,1)-.5));canvas.dataset.arenaProjection='home-radial';canvas.dataset.orbitPosition=String(position);
 };
}
export async function regionOrbit(canvas,sky,base,slug,hit){const dir=new URL('home-r2/'+slug+'/',base),p=f=>load(new URL(f+'.webp',dir).href);const [wall,rail,floor,gate,skyArt,fin,ornament]=await Promise.all([p('bowl'),p('rail'),p('track'),p('gate'),p('sky'),p('fin'),(['ghiaccio','gravita'].includes(slug)?p('ornament'):Promise.resolve(null))]);return renderHome(canvas,{wall,rail,floor,gates:[gate,gate,gate],sky:skyArt,fin,ornament,gateProfile:slug,finHeight:slug==='metallo'?1.1:.88},hit);}
