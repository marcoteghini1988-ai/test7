import React,{useLayoutEffect,useRef,useState} from 'react';
const clamp=(x)=>Math.max(0,Math.min(1,x));
const rnd=(n,s=0)=>((Math.sin(n*127.1+s*311.7)*43758.5453123)%1+1)%1;
const sprites=new Map();
function soft(c,x,y,rx,ry,color,intensity){if(intensity<.005)return;
 let sprite=sprites.get(color);if(!sprite){sprite=document.createElement('canvas');sprite.width=sprite.height=48;const gctx=sprite.getContext('2d');const g=gctx.createRadialGradient(24,24,0,24,24,24);g.addColorStop(0,`rgba(${color},1)`);g.addColorStop(.25,`rgba(${color},.42)`);g.addColorStop(1,`rgba(${color},0)`);gctx.fillStyle=g;gctx.fillRect(0,0,48,48);sprites.set(color,sprite);}
 c.save();c.globalCompositeOperation='screen';c.globalAlpha=clamp(intensity);c.drawImage(sprite,x-rx,y-ry,rx*2,ry*2);c.restore();}
export default function RisanestroHealVfx({slot,hp}){
 const ref=useRef(null),[target,setTarget]=useState(null);
 useLayoutEffect(()=>{
  const cv=ref.current,fighter=cv?.parentElement,from=fighter?.querySelector('.live-escort--'+slot+' :is(.risanestro-three-hull,.fleet3d-model-slot--support)'),to=fighter?.querySelector('.official-mother .fleet-ship-img');if(!cv||!from||!to)return;
  const box=cv.getBoundingClientRect(),r=from.getBoundingClientRect(),m=to.getBoundingClientRect();if(!box.width||!box.height)return;
  const W=450,H=206,dpr=Math.min(2,window.devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;const c=cv.getContext('2d');
  const x=(r.left+r.width*.5-box.left)*W/box.width,y=(r.top+r.height*.58-box.top)*H/box.height,tx=(m.left+m.width*.5-box.left)*W/box.width,ty=(m.top+m.height*.55-box.top)*H/box.height;
  setTarget({x:tx/W*100,y:Math.max(8,ty/H*100-12)});const start=performance.now();let frame;
  const path=(u,n=0)=>{const flare=Math.sin(Math.PI*u),jitter=Math.sin(u*9+n*.8)*4;return{x:x+(tx-x)*u+(rnd(n,1)-.5)*24*flare,y:y+(ty-y)*u+36*flare+jitter*flare};};
  function draw(now){const t=(now-start)/950,u=clamp(t);c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);if(t>=1)return;const env=Math.min(1,u*7,(1-u)*5);
   // Dense repair nanomotes are ejected from the physical core and follow
   // a curved path, then scatter into metal seams on the receiving Mother.
   soft(c,x,y,15,12,'10,238,187',.72*env);soft(c,x,y,4,5,'211,255,242',env);
   for(let i=0;i<105;i++){const delay=rnd(i,7)*.45,v=clamp((u-delay)/.60);if(v===0||v===1)continue;const p=path(v,i),life=env*Math.sin(Math.PI*v)**.65;
    const scale=.65+rnd(i,3)*1.8;soft(c,p.x,p.y,scale*2.5,scale*1.65,'35,255,202',life*.85);
    if(i%4===0){const q=path(Math.max(0,v-.035),i);c.save();c.strokeStyle=`rgba(185,255,241,${life*.75})`;c.lineWidth=.65;c.beginPath();c.moveTo(q.x,q.y);c.lineTo(p.x,p.y);c.stroke();c.restore();soft(c,p.x,p.y,.95,.95,'239,255,250',life*.82);}
   }
   const arrived=clamp((u-.32)*2.1);soft(c,tx,ty,46+20*arrived,28,'20,231,160',arrived*env*.82);soft(c,tx,ty,17,9,'162,255,220',arrived*env*.75);
   for(let i=0;i<32;i++){const a=rnd(i,2)*Math.PI*2,q=clamp((u-.35-rnd(i,4)*.16)/.5);if(!q)continue;const rad=8+q*(27+rnd(i,1)*22),px=tx+Math.cos(a)*rad,py=ty+Math.sin(a)*rad*.45;soft(c,px,py,2+rnd(i,3),1.5,'74,255,163',(1-q)*arrived*env*.75);}
   frame=requestAnimationFrame(draw);
  }frame=requestAnimationFrame(draw);return()=>cancelAnimationFrame(frame);
 },[slot,hp]);
 return <><canvas ref={ref} className="risanestro-heal-canvas" data-risanestro-heal={hp} aria-hidden="true"/>{target&&<span className="risanestro-heal-caption" style={{left:target.x+'%',top:target.y+'%'}}>+{hp} HP</span>}</>;
}
