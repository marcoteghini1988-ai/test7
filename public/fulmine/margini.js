/* Registered flanks: small leaf and blossom cutouts in the new Fold artwork.
 * Insert beneath the cable and the rain. Nothing runs for a portrait screen. */
(() => {
 'use strict';
 const parent=document.querySelector('.respiro'),air=document.querySelector('#meteo-laterale');
 if(!parent||!air)return;
 const img=new Image(), parts=[];
 let field,cache,raf=0,time=0;
 // x, y, radii, pivot, type. Coordinates at half of the 2048 × 1024 plate.
 const slots=[
  [48,24,64,33,119,51],[147,14,55,26,121,39],[234,24,66,34,214,44],
  [310,17,38,25,290,35],[318,59,32,34,334,79],[226,76,51,32,188,77],
  [160,136,68,31,96,164],[101,243,92,29,25,222],[198,283,55,36,244,286],
  [186,192,60,22,141,205,1],[308,127,45,20,343,148,1],
  [251,219,50,37,283,244,1],[324,215,35,26,352,229,1],
  [201,266,52,21,179,284,1],[277,273,57,20,299,286,1],
  [316,312,35,24,334,323,1],[273,360,51,31,284,382],
  [150,386,89,37,109,398],[45,441,79,43,9,466],[192,419,64,30,162,439,1],
  [257,472,52,32,220,501],[324,383,30,26,342,409,1],
  [326,451,32,42,315,484],[306,490,49,26,336,515],
  [687,77,30,28,680,101],[738,110,41,20,763,125],
  [829,90,66,28,870,99,1],[889,59,63,29,923,78],[976,46,74,26,1005,68],
  [751,172,46,25,778,176,1],[839,163,44,22,861,178],
  [958,187,78,27,994,211,1],[892,218,58,25,926,242],
  [786,230,60,24,798,247,1],[699,254,31,20,712,268],
  [735,308,46,27,757,324,1],[831,282,53,31,851,300],
  [960,267,87,36,1014,274],[810,334,57,23,835,347,1],
  [716,342,48,30,685,365],[751,384,63,26,771,404],
  [944,384,83,41,1009,413],[886,443,77,26,926,470,1],
  [721,464,48,38,695,487,1],[790,416,42,30,837,448],
  [794,484,63,35,830,500],[922,502,84,38,981,506]
 ];
 const sat=x=>Math.max(0,Math.min(1,x));
 function crop(g,[cx,cy,a,b,ox,oy,purple]){
   const x0=Math.max(0,cx-a)*2,y0=Math.max(0,cy-b)*2;
   const w=Math.min(cx<512?690:2048,(cx+a)*2)-x0,h=Math.min(1024,(cy+b)*2)-y0;
   const back=g.getImageData(x0,y0,w,h),raw=back.data;
   const leaf=g.createImageData(w,h),pixels=leaf.data;
   let area=0;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
     const i=4*(y*w+x),r=raw[i],green=raw[i+1],blue=raw[i+2];
     const hue=purple?Math.min(r-green,blue-green):Math.min(green-blue,r-blue+12);
     if(hue<8||Math.max(r,green)<41)continue;
     const dx=((x+x0)*.5-cx)/a,dy=((y+y0)*.5-cy)/b;
     const alpha=sat((1-dx*dx-dy*dy)*3.2)*sat((hue-8)/18);
     if(alpha<.03)continue;
     pixels[i]=r;pixels[i+1]=green;pixels[i+2]=blue;pixels[i+3]=255*alpha;
     area+=alpha;
   }
   if(area<62)return;
   // Replace only the separated pixels, borrowing the nearest bark or rock.
   // Static surroundings remain the original plate at full resolution.
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
     const i=4*(y*w+x),alpha=pixels[i+3]/255;
     if(!alpha){raw[i+3]=0;continue;}
     let j=i;
     for(let k=1;k<10&&j===i;k++){
       if(x>=k&&pixels[i-4*k+3]===0)j=i-4*k;
       else if(x+k<w&&pixels[i+4*k+3]===0)j=i+4*k;
       else if(y>=k&&pixels[i-4*k*w+3]===0)j=i-4*k*w;
       else if(y+k<h&&pixels[i+4*k*w+3]===0)j=i+4*k*w;
     }
     for(let ch=0;ch<3;ch++)raw[i+ch]=j===i?raw[i+ch]*.56:raw[j+ch];
     raw[i+3]=255*alpha;
   }
   const spr=document.createElement('canvas');spr.width=w;spr.height=h;
   spr.getContext('2d').putImageData(leaf,0,0);
   const patch=document.createElement('canvas');patch.width=w;patch.height=h;
   patch.getContext('2d').putImageData(back,0,0);cache.drawImage(patch,x0,y0);
   parts.push({spr,x:x0,y:y0,px:ox*2,py:oy*2,amp:(purple?2.45:3.65)/(2*Math.hypot(a,b)),purple});
 }
 function init(){
   if(img.naturalWidth!==2048||img.naturalHeight!==1024)return;
   const make=()=>{const c=document.createElement('canvas');c.width=2048;c.height=1024;return c;};
   const g=make().getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);
   cache=make().getContext('2d');slots.forEach(r=>crop(g,r));
   const c=make();c.id='foglie-margini';c.setAttribute('aria-hidden','true');
   c.style.cssText='position:absolute;top:0;left:50%;width:max(100%,200dvh);height:100%;transform:translateX(-50%);pointer-events:none';
   field=c.getContext('2d');parent.prepend(c);refresh();
 }
 function tick(now){
   if(air.hidden||document.hidden){raf=0;return;}
   if(now-time>44){
     time=now;const t=now*.001;
     for(const x of [0,1350]){
       field.clearRect(x,0,698,1024);field.drawImage(cache.canvas,x,0,698,1024,x,0,698,1024);
     }
     for(let j=0;j<parts.length;j++){
       const {spr,x,y,px,py,amp,purple}=parts[j];
       const loc=t+px/1320-py/4200;
       const bend=.42*Math.sin(.66*loc)+.25*Math.sin(2.61*loc+py*.004)+.27*Math.sin((purple?5.3:3.42)*loc+j*1.72)+.11*Math.sin(7.7*loc+j);
       field.save();field.translate(px,py);field.rotate(amp*bend);
       field.drawImage(spr,x-px,y-py);field.restore();
     }
   }
   raf=requestAnimationFrame(tick);
 }
 function refresh(){
   const on=!air.hidden&&!document.hidden;
   if(field)field.canvas.hidden=!on;
   if(!on){cancelAnimationFrame(raf);raf=0;return;}
   if(!img.src)img.src=globalThis.__SIX_ART__?.['citta-paesaggio-largo.webp']||'./art/citta-paesaggio-largo.webp';
   if(field&&!raf)raf=requestAnimationFrame(tick);
 }
 img.onload=init;
 document.addEventListener('visibilitychange',refresh);
 new MutationObserver(refresh).observe(air,{attributes:true,attributeFilter:['hidden']});
 refresh();
})();
