import React,{useLayoutEffect,useRef} from 'react';
const face=new FontFace('HeliosPilot','url('+import.meta.env.BASE_URL+'world2475/scripts/overhaul/fonts/SpaceGrotesk_700Bold.ttf)',{weight:'700'});
document.fonts.add(face);
export default function HomePilotMark({nickname,level,xp,threshold,onClick}){
 const holder=useRef(null),canvas=useRef(null);
 useLayoutEffect(()=>{
  const node=holder.current,art=canvas.current;
  let alive=true;
  function paint(){
   if(!alive||!node.clientWidth)return;
   const w=node.clientWidth,dpr=Math.min(3,window.devicePixelRatio||1),digits=String(level),custom=digits.endsWith('4');
   const pen=art.getContext('2d'),font='700 19px HeliosPilot, system-ui';pen.font='italic 700 34px HeliosPilot, system-ui';
   const prefix=custom?digits.slice(0,-1):digits;
   const shift=pen.measureText(prefix).width,left=custom?54+shift:24+shift;
   pen.font=font;
   const measure=s=>{const m=pen.measureText(s);return m.actualBoundingBoxLeft+m.actualBoundingBoxRight;};
   const lines=[];let line='';
   for(const word of String(nickname).split(/\s+/)){
    const joined=line?line+' '+word:word;
    if(line&&measure(joined)>w-left-6){lines.push(line);line='';}
    for(const c of (line?' ':'')+word){
     if(line&&measure(line+c)>w-left-6){lines.push(line);line='';}
     line+=c;
    }
   }lines.push(line);
   const h=56+22*(lines.length-1);art.style.height=h+'px';art.width=Math.ceil(w*dpr);art.height=Math.ceil(h*dpr);
   pen.scale(dpr,dpr);pen.lineJoin='round';
   pen.shadowColor='#182d3b';pen.shadowBlur=1.5*dpr;pen.shadowOffsetY=.8*dpr;
   function stroke(points,color,width){
    pen.beginPath();points.forEach(([x,y],i)=>i?pen.lineTo(x,y):pen.moveTo(x,y));pen.strokeStyle=color;pen.lineWidth=width;pen.stroke();
   }
   function text(s,x,y){pen.strokeStyle='#33424b';pen.lineWidth=.8;pen.strokeText(s,x,y);pen.fillStyle='#fff8e8';pen.fillText(s,x,y);}
   pen.font='700 9px HeliosPilot, system-ui';text('LV.',14,13);
   pen.font='italic 700 34px HeliosPilot, system-ui';if(prefix)text(prefix,12,47);
   let footX=33+shift,footY=48;
   if(custom){
    const shape=[[29.8,17],[34,17],[21,33.7],[35.3,33.7],[38.1,21.5],[42.1,18.7],[39.2,33.7],[46.5,33.7],[44,36.5],[38.6,36.5],[36.7,46],[33,49],[31.8,48],[34.6,36.5],[14.4,36.5],[14.4,33.4]].map(([x,y])=>[x+shift,y]);
    stroke([...shape,shape[0]],'#504d50',1);pen.fillStyle='#f9eccd';pen.fill();
   }else{
    const y=Math.floor(45*dpr),row=pen.getImageData(0,y,Math.ceil(left*dpr),1).data;
    let x=row.length/4-1;while(x>0&&(row[4*x]<160||row[4*x+3]<140))x--;footX=x/dpr;footY=y/dpr;
   }
   pen.font=font;lines.forEach((s,i)=>text(s,left+pen.measureText(s).actualBoundingBoxLeft,30+i*22));
   const width=Math.max(...lines.map(measure)),y=h-12,end=left+width,mark=left+width*Math.min(1,Math.max(0,xp/Math.max(1,threshold)));
   stroke([[footX,footY],[left-11,footY],[left-5,y],[left,y]],'#615343',3);
   stroke([[footX,footY],[left-11,footY],[left-5,y],[left,y]],'#ffe3a9',1.8);
   stroke([[left,y],[end,y]],'#516575',1.5);
   if(mark>left){stroke([[left,y],[mark,y]],'#69533d',3);stroke([[left,y],[mark,y]],'#ffe3a9',1.8);}
   stroke([[mark-1,y+2],[mark+1,y-3]],'#304554',2.4);stroke([[mark-1,y+1],[mark+1,y-3]],'#fff2d1',1);
  }
  const ro=new ResizeObserver(paint);ro.observe(node);paint();face.load().then(paint).catch(()=>{});return()=>{alive=false;ro.disconnect();};
 },[nickname,level,xp,threshold]);
 return <button ref={holder} className="home-pilot-mark" onClick={onClick} aria-label={nickname+', livello '+level+', progressione'}><canvas aria-hidden="true" ref={canvas}/></button>;
}
