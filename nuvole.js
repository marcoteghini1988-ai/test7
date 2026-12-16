/*
 * Two genuine photographic cloud layers, translated in space (never warped).
 * A registered matte replaces only the sky. Mountains, sunbeams, trees and
 * the three thin copper conductors remain on the stationary ground plate.
 */
(() => {
 'use strict';
 const c2=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
 const mod=(a,b)=>((a%b)+b)%b;
 const lerp=(a,b,t)=>a+(b-a)*t;
 function smooth(a,b,v){
   const f=Math.max(0,Math.min(1,(v-a)/(b-a)));return f*f*(3-2*f);
 }
 function edge(x,points){
   for(let i=1;i<points.length;i++){
     if(x<=points[i][0]){
       const [p,y]=points[i-1],[q,z]=points[i];return lerp(y,z,(x-p)/(q-p));
     }
   }
   return points.at(-1)[1];
 }
 const mobile={
   size:[940,310],plate:[940,1674],
   horizon:[[0,72],[.10,95],[.22,176],[.28,152],[.30,174],[.39,189],[.428,169],[.48,170],[.50,194],[.57,200],[.63,190],[.653,167],[.69,179],[.73,161],[.78,154],[.82,134],[.865,115],[.895,129],[1,156]],
   // Coordinates in the ground plate: these are copper rods, not part of sky.
   towers:[[405,152,8,66],[606,174,8,55],[796,105,14,92]],
   alpha:(x,y)=>smooth(100,300,x)*(.985-.12*(1-smooth(5,115,y))),
 };
 const full={
   size:[1480,193],plate:[1480,833],
   horizon:[[0,64],[.08,68],[.15,78],[.23,74],[.30,57],[.36,88],[.40,90],[.45,86],[.48,81],[.52,94],[.56,93],[.605,76],[.635,69],[.68,86],[.71,72],[.76,56],[.83,65],[.90,44],[.93,53],[1,24]],
   towers:[[690,85,7,30],[806,97,5,23],[910,53,8,62]],
   alpha:(x,y)=>smooth(275,570,x)*(1-.13*smooth(1260,1475,x))*(1-(1-smooth(112,134,y))*smooth(351,380,x)*(1-smooth(540,611,x))),
 };
 function mask(selected){
   const [w,h]=selected.size,c=c2(w,h),cx=c.getContext('2d'),buf=cx.createImageData(w,h);
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
     const boundary=edge(x/w,selected.horizon);
     let a=(1-smooth(boundary-26,boundary+5,y))*selected.alpha(x,y);
     if(!a)continue;
     for(const [tx,ty,rx,ht] of selected.towers){
       if(Math.abs(x-tx)>rx*1.6)continue;
       a*=1-(1-smooth(rx*.55,rx*1.6,Math.abs(x-tx)))*smooth(ty-10,ty+1,y)*(1-smooth(ty+ht-5,ty+ht+6,y));
     }
     buf.data[(x+y*w)*4+3]=Math.round(255*a);
   }
   cx.putImageData(buf,0,0);return c;
 }
 // Alpha fades are texture-edge mattes only; no blur is applied to the cloud pixels.
 function pigment(atlas,w,h,top,bottom,fadeTop,fadeBottom){
   const c=c2(w,h),cx=c.getContext('2d');
   const aw=atlas.naturalWidth||atlas.width,ah=atlas.naturalHeight||atlas.height;
   const sourceH=ah*(bottom-top), sourceY=ah*top;
   cx.drawImage(atlas,0,sourceY,aw,sourceH,0,0,w,h);
   if(fadeTop||fadeBottom){
     const g=cx.createLinearGradient(0,0,0,h);
     g.addColorStop(0,fadeTop?'rgba(0,0,0,0)':'#000');g.addColorStop(fadeTop,'#000');
     g.addColorStop(1-fadeBottom,'#000');g.addColorStop(1,fadeBottom?'rgba(0,0,0,0)':'#000');
     cx.globalCompositeOperation='destination-in';cx.fillStyle=g;cx.fillRect(0,0,w,h);
   }
   return c;
 }
 function row(ctx,img,start,y,w){
   const len=img.width;
   for(let i=Math.floor(-start/len)-1;i<Math.floor((w-start)/len)+1;i++){
     const x=start+i*len;
     if(i%2===0)ctx.drawImage(img,x,y);
     else{ctx.save();ctx.translate(x+len,0);ctx.scale(-1,1);ctx.drawImage(img,0,y);ctx.restore();}
   }
 }
 function create(canvas,img,wide=false){
   const preset=wide?full:mobile, [w,h]=preset.size,[plateW,plateH]=preset.plate;
   const screen=canvas.getContext('2d',{alpha:true});if(!screen)return null;
   const key=mask(preset),frame=c2(w,h),cx=frame.getContext('2d');
   let far,near,rect=[0,0,1,1];
   function install(){
     if(far||!img?.naturalWidth)return;
     // Both strips are extracted from actual cloud banks in the painted sky.
     // Keep the relative shape of each photograph, then shift the whole bank.
     const clip=wide?[.39,0,.43,.057]:[.246,0,.598,.062];
     const [a,b,x,y]=clip, cut=c2(Math.round(img.naturalWidth*x),Math.round(img.naturalHeight*y));
     cut.getContext('2d').drawImage(img,img.naturalWidth*a,img.naturalHeight*b,cut.width,cut.height,0,0,cut.width,cut.height);
     const projectedW=wide?w*.99:w*1.14;
     far=pigment(cut,Math.round(projectedW),Math.round(wide?105:158),0,.66,0,.28);
     near=pigment(cut,Math.round(projectedW*1.07),Math.round(wide?101:159),.21,1,.20,.25);
   }
   install();
   function resize(){
     const box=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.42);
     const sw=Math.max(1,Math.round(box.width*dpr)), sh=Math.max(1,Math.round(box.height*dpr));
     if(canvas.width!==sw||canvas.height!==sh){canvas.width=sw;canvas.height=sh;}
     const layoutW=wide?Math.max(sw,sh*plateW/plateH):sw;
     rect=[(sw-layoutW)/2,0,layoutW,sh*h/plateH];
   }
   function draw(t){
     if(!far||!near){install();if(!far||!near)return;}
     cx.clearRect(0,0,w,h);
     cx.globalCompositeOperation='source-over';cx.globalAlpha=1;
     const ground=cx.createLinearGradient(0,0,0,h);
     ground.addColorStop(0,'#1b2b40');ground.addColorStop(.58,'#314755');ground.addColorStop(1,'#47636b');
     cx.fillStyle=ground;cx.fillRect(0,0,w,h);
     row(cx,far,-mod(w*.14+t*w*.009,far.width*2),0,w);
     cx.globalAlpha=.91;
     row(cx,near,-mod(w*.22+t*w*.019,near.width*2),Math.floor(h*.095),w);
     cx.globalAlpha=1;
     cx.globalCompositeOperation='destination-in';cx.drawImage(key,0,0);
     screen.clearRect(0,0,canvas.width,canvas.height);screen.drawImage(frame,...rect);
   }
   resize();return {draw,resize};
 }
 globalThis.FulmineNuvole=Object.freeze({create});
})();
