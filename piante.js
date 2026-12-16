/* Vegetation compositing: carved original branches above static backing.
 * Each object's texture stays intact; it pivots at a surveyed branch or stem.
 * Atlas records: [atlasX, atlasY, sceneX, sceneY, width, height, pivotX, pivotY, maxRadians].
 */
(() => {
 'use strict';
 const layouts={"verticale":[940,1674,[[1,1,0,0,126,152,3.42,136.79,0.028],[129,1,0,150,97,142,11.96,261.62,0.046],[228,1,0,246,117,99,13.67,340.27,0.045],[347,1,883,202,57,134,941.71,326.59,0.051],[406,1,785,270,155,119,922.91,384.73,0.048],[1,309,830,335,72,116,898.98,444.58,0.05],[75,309,0,1094,119,104,49.56,1164.45,0.11],[196,309,94,1195,165,97,170.91,1287.56,0.089],[363,309,227,1233,150,80,312.76,1314.92,0.092],[1,545,47,1477,120,145,112.8,1615.86,0.103],[123,545,135,1527,85,85,182.87,1609.02,0.105],[210,545,633,1587,171,87,721.24,1680.84,0.088]]],"largo":[1480,833,[[1,1,0,0,94,78,55.88,78.61,0.052],[97,1,54,0,174,76,74.0,66.52,0.038],[273,1,73,56,139,94,81.55,89.2,0.039],[414,1,150,131,121,96,163.1,166.3,0.031],[1,197,419,0,118,115,472.69,128.5,0.035],[121,197,380,79,119,124,442.49,208.63,0.04],[242,197,1015,235,105,104,1058.65,355.27,0.04],[349,197,1414,122,66,132,1460.37,267.59,0.043],[417,197,135,626,157,124,203.88,721.13,0.097],[1,465,277,542,142,90,350.37,630.42,0.1],[145,465,1213,688,88,86,1251.96,775.55,0.094],[235,465,1289,626,107,90,1336.53,709.03,0.075],[344,465,1384,584,96,124,1436.2,686.36,0.07],[442,465,1280,729,139,88,1356.16,805.79,0.087]]]};
 const TAU=Math.PI*2;
 function load(canvas,wide=false) {
   const kind=wide?'largo':'verticale';
   const [sceneW,sceneH,sprites]=layouts[kind];
   const name='piante-'+kind+'.webp';
   const atlas=new Image();
   atlas.decoding='async';
   return new Promise((resolve,reject)=>{
     atlas.onerror=()=>reject(new Error('Immagine delle piante non disponibile'));
     atlas.onload=()=>{
       const ctx=canvas.getContext('2d',{alpha:true});
       if (!ctx) return reject(new Error('Canvas 2D non disponibile'));
       let alive=true,prevW=0,prevH=0,backing=null;
       function makeBacking(w,h) {
         const c=document.createElement('canvas');
         c.width=w;c.height=h;
         const g=c.getContext('2d',{alpha:true});
         g.setTransform(w/sceneW,0,0,h/sceneH,0,0);
         for(const [ax,ay,x,y,rw,rh] of sprites) g.drawImage(atlas,ax,ay,rw,rh,x,y,rw,rh);
         backing=c;prevW=w;prevH=h;
       }
       function draw(t) {
         const w=canvas.width,h=canvas.height;
         if(!alive||w<2||h<2||!Number.isFinite(t)) return;
         if (w!==prevW||h!==prevH) makeBacking(w,h);
         ctx.setTransform(1,0,0,1,0,0);
         ctx.clearRect(0,0,w,h);
         ctx.drawImage(backing,0,0);
         ctx.setTransform(w/sceneW,0,0,h/sceneH,0,0);
         for(let j=0;j<sprites.length;j++) {
           const [ax,ay,x,y,rw,rh,px,py,amp]=sprites[j];
           // The same gust arrives at related branches with a small phase lag.
           const local=t-.19*px/sceneW-.12*py/sceneH;
           const gust=.61*Math.sin(TAU*.38*local)+.22*Math.sin(TAU*.72*local+.55*j)+.12*Math.sin(TAU*1.35*local+2.17*j);
           ctx.save();
           ctx.translate(px,py);
           ctx.rotate(amp*gust);
           ctx.drawImage(atlas,ax,ay+rh+1,rw,rh,x-px,y-py,rw,rh);
           ctx.restore();
         }
       }
       function destroy() {
         alive=false;backing=null;
         ctx.setTransform(1,0,0,1,0,0);
         ctx.clearRect(0,0,canvas.width,canvas.height);
       }
       resolve({draw,destroy});
     };
     atlas.src=globalThis.__SIX_ART__?.[name] || './art/'+name;
   });
 }
 globalThis.FulminePiante={load};
})();
