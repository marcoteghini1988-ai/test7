/* The stage never moves for a tap. Place the deed controls under the selected
   building with as little overlap as possible with adjoining visible plots. */
(() => {
 'use strict';
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,Math.max(lo,hi)));
 function posiziona({app,stage,menu,sel,x,y,buildingEls,masks}){
  const rr=app.getBoundingClientRect(), sr=stage.getBoundingClientRect();
  const w=menu.offsetWidth,h=menu.offsetHeight;
  if(!w||!h||!sr.height)return false;
  const edge=8, maxX=rr.width-w-edge, maxY=rr.height-h-edge;
  const preferred=clamp(x-w*.5,edge,maxX);
  const below=y+7;
  const minTop=clamp(below,edge,maxY);
  const ox=x+rr.left, oy=y+rr.top;
  const others=[...buildingEls].filter(([k,e])=>k!==sel&&e.complete&&e.naturalWidth).map(([k,e])=>({
   b:e.getBoundingClientRect(), mask:masks.get(k), arena:k==='arena'
  }));
  function coverage(left,top){
   const rx=rr.left+left, ry=rr.top+top;
   let penalty=0;
   for(const {b,mask,arena} of others){
    const l=Math.max(rx,b.left),r=Math.min(rx+w,b.right),t=Math.max(ry,b.top),f=Math.min(ry+h,b.bottom);
    if(l>=r||t>=f)continue;
    if(!mask){penalty+=(r-l)*(f-t)*.48;continue;}
    const inc=6,n=mask.width;
    for(let i=l+inc*.5;i<r+inc*.2;i+=inc)for(let j=t+inc*.5;j<f+inc*.2;j+=inc){
     const u=(i-b.left)/b.width,v=(j-b.top)/b.height;if(u<0||u>=1||v<0||v>=1)continue;
     if(mask.data[(Math.floor(v*mask.height)*n+Math.floor(u*n))*4+3]>140)
      penalty+=inc*inc*(arena?.73:1)*(v>.66?1.65:1);
    }
   }
   return penalty;
  }
  let best={left:preferred,top:minTop,s:Infinity};
  for(const dx of [0,-15,15,-32,32,-49,49,-73,73,edge-preferred,maxX-preferred]){
   const l=clamp(preferred+dx,edge,maxX);
   if(x<l-12||x>l+w+12)continue; // the arrow must still identify this building
   for(const dy of [0,7,14,24,34]){
    const t=clamp(below+dy,edge,maxY);
    const s=coverage(l,t)+Math.abs(l-preferred)*19+dy*24;
    if(s<best.s)best={left:l,top:t,s};
   }
  }
  menu.style.setProperty('--menu-x',Math.round(best.left)+'px');
  menu.style.setProperty('--menu-y',Math.round(best.top)+'px');
  menu.style.setProperty('--menu-freccia',Math.round(clamp(ox-rr.left-best.left,11,w-11))+'px');
  menu.style.setProperty('--menu-raccordo',Math.round(Math.max(0,best.top-(oy-rr.top)-4))+'px');
  return true;
 }
 globalThis.FulmineInterazione={posiziona};
})();
