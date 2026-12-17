/*
 * Genuine photographic cloud and fog layers, translated in space (never warped).
 * Sky mattes spare trees, conductors and warm rays; individual valley ribbons
 * are split from the terrain, which is optically dehazed in just those strips.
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
   size:[940,353],plate:[940,1674],
   horizon:[[0,72],[.10,95],[.22,176],[.28,152],[.30,174],[.39,189],[.428,169],[.48,170],[.50,194],[.57,200],[.63,190],[.653,167],[.69,179],[.73,161],[.78,154],[.82,134],[.865,115],[.895,129],[1,156]],
   // Coordinates in the ground plate: these are copper rods, not part of sky.
   towers:[[405,152,8,66],[606,174,8,55],[796,105,14,92]],
   alpha:(x,y)=>smooth(100,300,x)*(.985-.12*(1-smooth(5,115,y))),
   west:[70,339,121,15],
   fog:[
     ['ovest-lontana',10,24,28,.26,[[126,193],[163,206],[192,207],[222,203],[254,204],[280,199],[307,201]]],
     ['ovest-dietro-i-pini',14,16,45,.62,[[186,235],[221,243],[260,250],[313,251],[350,255],[395,254],[436,258],[475,260]]],
     ['ovest-al-piede',16,14,39,.33,[[285,276],[321,278],[352,279],[391,282],[428,285],[456,285],[490,287],[525,286]]],
     ['sella-lontana',9,23,-34,.84,[[460,219],[489,224],[520,228],[554,227],[590,230],[617,232]]],
     ['gola-centrale',13,17,52,.47,[[462,274],[493,275],[523,268],[555,261],[590,255],[627,246],[662,236],[695,227]]],
     ['cresta-est',12,20,-42,.59,[[635,240],[665,232],[695,223],[728,216],[759,213],[794,207],[822,206],[853,204],[887,196],[922,194]]],
     ['est-bassa',17,17,63,.18,[[592,317],[627,312],[659,305],[689,299],[725,298],[766,290],[788,288],[819,284],[853,281]]],
     ['est-alta-in-spalla',12,20,-31,.49,[[822,251],[848,246],[875,240],[902,238],[933,229]]],
     ['varco-vicino',15,14,37,.73,[[361,306],[386,307],[416,306],[449,307],[479,309],[517,306],[557,307],[587,311]]],
   ],
 };
 const full={
   size:[1480,211],plate:[1480,833],
   horizon:[[0,64],[.08,68],[.15,78],[.23,74],[.30,57],[.36,88],[.40,90],[.45,86],[.48,81],[.52,94],[.56,93],[.605,76],[.635,69],[.68,86],[.71,72],[.76,56],[.83,65],[.90,44],[.93,53],[1,24]],
   towers:[[690,85,7,30],[806,97,5,23],[910,53,8,62]],
   alpha:(x,y)=>smooth(275,570,x)*(1-.13*smooth(1260,1475,x))*(1-(1-smooth(112,134,y))*smooth(351,380,x)*(1-smooth(540,611,x))),
   west:[97,387,63,12],
   fog:[
     ['vallata-ovest-lontana',8,26,34,.24,[[75,77],[102,82],[133,88],[162,88],[185,90],[207,92],[233,97],[254,97],[279,102]]],
     ['vallata-ovest-vicina',11,17,48,.65,[[180,105],[214,110],[247,115],[274,111],[300,116],[334,118],[362,119],[392,113],[416,117]]],
     ['passo-ovest-fondo',10,19,43,.56,[[519,116],[546,121],[573,129],[602,132],[632,133],[662,131],[689,130]]],
     ['passo-ovest-margine',13,16,39,.43,[[555,142],[582,143],[610,148],[637,149],[661,152],[689,150],[710,148],[739,154]]],
     ['sella-centrale-lontana',9,23,-34,.85,[[680,122],[708,127],[738,131],[768,128],[789,124],[812,126],[841,129]]],
     ['sella-centrale',14,17,54,.43,[[662,164],[690,160],[723,162],[752,161],[781,155],[812,145],[841,132],[869,123],[902,119],[928,114]]],
     ['passo-centrale-basso',12,15,49,.31,[[753,178],[779,178],[800,180],[827,174],[851,172],[876,168],[902,166],[929,164]]],
     ['versante-est-alto',11,25,-61,.66,[[980,116],[1010,104],[1038,100],[1068,94],[1093,88],[1124,88],[1160,87],[1198,77],[1249,73],[1290,64],[1330,53],[1368,50],[1411,54],[1452,48],[1480,43]]],
     ['versante-est-medio',14,20,-70,.31,[[996,138],[1029,131],[1061,126],[1095,121],[1130,112],[1158,105],[1191,97],[1215,93],[1247,86],[1273,79],[1311,75],[1350,66],[1380,65],[1412,65],[1454,61]]],
     ['versante-est-vicino',14,16,64,.61,[[1009,175],[1041,172],[1074,173],[1102,168],[1139,164],[1166,157],[1198,151],[1230,140],[1260,134],[1285,127],[1313,120]]],
     ['forra-destra',12,17,-53,.17,[[1267,146],[1299,137],[1335,131],[1374,122],[1402,112],[1440,106],[1480,95]]],
   ],
 };
 function mask(selected,source){
   const [w,h]=selected.size,c=c2(w,h),cx=c.getContext('2d'),buf=cx.createImageData(w,h);
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
     const boundary=edge(x/w,selected.horizon);
     let a=(1-smooth(boundary-26,boundary+5,y))*selected.alpha(x,y);
     // An extra left cloud area: keep warm shafts, trees and the bright opening
     // anchored; replace only blue slate cloud pixels in between.
     const [wax,wex,wy,margin]=selected.west, at=(x+y*w)*4;
     if(x>wax&&x<wex&&y<wy&&y<boundary){
       const [r,g,b]=[source[at],source[at+1],source[at+2]];
       const blue=smooth(7,32,b-r)*smooth(-1,11,b-g)*(1-smooth(108,158,r));
       const wing=smooth(wax,wax+margin,x)*(1-smooth(wex-30,wex,x))*(1-smooth(wy-35,wy,y));
       a=Math.max(a,blue*wing*.77);
     }
     if(!a)continue;
     for(const [tx,ty,rx,ht] of selected.towers){
       if(Math.abs(x-tx)>rx*1.6)continue;
       a*=1-(1-smooth(rx*.55,rx*1.6,Math.abs(x-tx)))*smooth(ty-10,ty+1,y)*(1-smooth(ty+ht-5,ty+ht+6,y));
     }
     buf.data[(x+y*w)*4+3]=Math.round(255*a);
   }
   cx.putImageData(buf,0,0);return c;
 }
 // The original fog is not left fixed under a matching copy. Solve
 // C = B*(1-a) + F*a in each registered pale-blue ribbon: B is stationary
 // terrain, F the air component. Move the extracted veil on its own transform.
 const pigmentFog=[152,191,213];
 function separateFog(preset,raw){
   const [w,h]=preset.size,back=c2(w,h),bc=back.getContext('2d');
   const cover=bc.createImageData(w,h),trail=new Float32Array(w*h),clips=[];
   // Alpha maximum is .46; a foreground forest will not be pulled into a ribbon.
   function fields(px,py,points,R){
     const x0=points[0][0],x1=points.at(-1)[0];
     let v=-1;
     for(let j=1;j<points.length;j++){
       if(px<=points[j][0]){
         const [x,y]=points[j-1],[u,z]=points[j];
         v=lerp(y,z,(px-x)/(u-x));break;
       }
     }
     if(v<0)return 0;
     return (1-smooth(R*.22,R,Math.abs(py-v)))*
       smooth(x0,x0+Math.min(27,(x1-x0)*.20),px)*
       (1-smooth(x1-Math.min(27,(x1-x0)*.20),x1,px));
   }
   for(const [name,radius,sec,travel,phase,points] of preset.fog){
     const x0=Math.max(0,points[0][0]),x1=Math.min(w,points.at(-1)[0]+1);
     const ymin=Math.max(0,Math.floor(Math.min(...points.map(t=>t[1]))-radius));
     const ymax=Math.min(h,Math.ceil(Math.max(...points.map(t=>t[1]))+radius));
     const cw=x1-x0,ch=ymax-ymin, c=c2(cw,ch),cc=c.getContext('2d');
     const part=cc.createImageData(cw,ch);
     for(let y=ymin;y<ymax;y++)for(let x=x0;x<x1;x++){
       const k=(x+y*w)*4,cropAt=(x-x0+(y-ymin)*cw)*4;
       const matte=fields(x,y,points,radius);
       if(matte<.008)continue;
       const r=raw[k],g=raw[k+1],b=raw[k+2];
       const l=r*.2126+g*.7152+b*.0722;
       // Select haze, not dark conifers, rock shadows or foliage.
       const air=smooth(43,119,l)*smooth(4,32,b-r)*smooth(-3,12,b-g)*(1-smooth(137,175,r));
       const alpha=Math.min(.46,matte*air*.58);
       if(alpha<.012)continue;
       const tint=[Math.min(184,Math.max(116,pigmentFog[0]+(r-75)*.26)),
         Math.min(215,Math.max(148,pigmentFog[1]+(g-105)*.26)),
         Math.min(234,Math.max(174,pigmentFog[2]+(b-134)*.26))];
       const backAlpha=Math.min(.52,1-(1-trail[k/4])*(1-alpha));trail[k/4]=backAlpha;
       for(let ch=0;ch<3;ch++){
         part.data[cropAt+ch]=tint[ch];
         // Drawing this tint subtraction as an opaque-ish patch over the
         // original needs the backplate alpha raked with the same ribbon edge.
         const B=Math.max(0,(raw[k+ch]-tint[ch]*backAlpha)/(1-backAlpha));
         const bake=smooth(.008,.20,backAlpha);
         cover.data[k+ch]=lerp(raw[k+ch],B,bake);
       }
       cover.data[k+3]=255*smooth(.007,.16,backAlpha);
       part.data[cropAt+3]=255*alpha;
     }
     cc.putImageData(part,0,0);
     clips.push({name, c, x:x0,y:ymin,sec,travel,phase,
       slope:(points.at(-1)[1]-points[0][1])/Math.max(1,x1-x0)});
   }
   bc.putImageData(cover,0,0);return {back,clips};
 }
 function drift(ctx,ribbons,t){
   for(const {c,x,y,sec,travel,phase,slope} of ribbons){
     const p=mod((t+.33*Math.sin(.59*t+phase*6))/sec+phase,1);
     for(const tick of [p,mod(p+.5,1)]){
       const dx=(tick-.5)*travel;
       ctx.globalAlpha=Math.sin(Math.PI*tick)**2;
       ctx.drawImage(c,x+dx,y+dx*slope+Math.sin(.61*t+phase*7)*c.height*.053);
     }
   }
   ctx.globalAlpha=1;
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
 // The observation room is looking across the same divide, closer to
 // the old rods. Keep the terrain, sun shafts and foreground tree fixed to
 // the panorama; draw weather behind the brass and inside both lenses.
 const view={
   plate:[941,1672],size:[941,1010],
   horizon:[[0,564],[.20,588],[.38,586],[.435,573],[.52,577],[.615,548],[.71,574],[.83,560],[1,570]],
   towers:[],alpha:(x,y)=>smooth(153,260,x)*smooth(62,185,y),
   west:[400,401,0,1],fog:[
    ['valle-nord',17,21,-62,.35,[[121,649],[196,642],[272,651],[344,639],[440,625]]],
    ['valle-sella',23,16,-53,.91,[[412,673],[535,655],[634,666],[750,655],[857,642]]],
    ['cresta-alta',25,20,78,.38,[[80,742],[163,737],[261,718],[373,741],[470,754],[576,722],[698,690]]],
    ['foschia-est',29,19,-64,.12,[[508,792],[603,777],[694,773],[779,744],[923,704]]],
    ['foschia-bassa',32,18,81,.57,[[224,818],[345,858],[499,900],[645,860],[767,823],[915,786]]],
    ['bosco-ovest',28,14,-88,.64,[[322,903],[462,942],[583,975],[686,953],[875,867]]]
   ]
 };
 function create(canvas,img,wide=false,tower=null){
   const preset=tower?view:wide?full:mobile, [w,h]=preset.size,[plateW,plateH]=preset.plate;
   const screen=canvas.getContext('2d',{alpha:true});if(!screen)return null;
   const frame=c2(w,h),cx=frame.getContext('2d');
   let key,fog;
   let far,near,rect=[0,0,1,1];
   function install(){
     if(far||!img?.naturalWidth)return;
     const read=c2(w,h),readContext=read.getContext('2d',{willReadFrequently:true});
     readContext.drawImage(img,0,0,w,h,0,0,w,h);
     const raw=readContext.getImageData(0,0,w,h).data;
     key=mask(preset,raw);fog=separateFog(preset,raw);
     // Both strips are extracted from actual cloud banks in the painted sky.
     // Keep the relative shape of each photograph, then shift the whole bank.
     const clip=tower?[.315,.026,.64,.128]:wide?[.39,0,.43,.057]:[.246,0,.598,.062];
     const src=img;
     const [a,b,x,y]=clip, cut=c2(Math.round(src.naturalWidth*x),Math.round(src.naturalHeight*y));
     cut.getContext('2d').drawImage(src,src.naturalWidth*a,src.naturalHeight*b,cut.width,cut.height,0,0,cut.width,cut.height);
     const projectedW=tower?w*1.50:wide?w*.99:w*1.14;
     far=pigment(cut,Math.round(projectedW),Math.round(tower?319:wide?105:158),0,tower?.86:.66,0,.28);
     near=pigment(cut,Math.round(projectedW*1.07),Math.round(tower?422:wide?101:159),tower?.04:.21,1,.20,tower?.10:.25);
   }
   install();
   function resize(){
     const box=tower?{width:canvas.clientWidth,height:canvas.clientHeight}:canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,tower?2:1.42);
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
     const air=t+.33*Math.sin(t*.66);
     row(cx,far,-mod(w*.14+air*w*.009,far.width*2),0,w);
     cx.globalAlpha=.91;
     row(cx,near,-mod(w*.22+air*w*.019,near.width*2),(tower?179:h*.095)+1.9*Math.sin(t*.28),w);
     cx.globalAlpha=1;
     cx.globalCompositeOperation='destination-in';cx.drawImage(key,0,0);
     cx.globalCompositeOperation='destination-over';cx.drawImage(fog.back,0,0);
     cx.globalCompositeOperation='source-over';drift(cx,fog.clips,t);
     screen.clearRect(0,0,canvas.width,canvas.height);screen.drawImage(frame,...rect);
   }
   resize();return {draw,resize};
 }
 globalThis.FulmineNuvole=Object.freeze({create});
})();
