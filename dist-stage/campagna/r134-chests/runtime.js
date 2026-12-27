/* R134: all local chests use independent authentic painted surfaces on one fixed hinge. */
(()=>{'use strict';if(window.EclissiRigidChests)return;
const P=(x,y)=>({x,y}),lerp=(a,b,t)=>a+(b-a)*t,clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>P(lerp(a.x,b.x,t),lerp(a.y,b.y,t)),vec=v=>P(...v),smooth=p=>{p=clamp(p);return p*p*(3-2*p)};
 function triangle(g,img,s0,s1,s2,d0,d1,d2){
  const ux=s1.x-s0.x,uy=s1.y-s0.y,vx=s2.x-s0.x,vy=s2.y-s0.y,det=ux*vy-uy*vx;
  const dux=d1.x-d0.x,duy=d1.y-d0.y,dvx=d2.x-d0.x,dvy=d2.y-d0.y;
  if(Math.abs(det)<.01||Math.abs(dux*dvy-duy*dvx)<.02)return;
  const a=(dux*vy-dvx*uy)/det,b=(duy*vy-dvy*uy)/det,c=(dvx*ux-dux*vx)/det,d=(dvy*ux-duy*vx)/det;
  // Fractional shared edge overlap avoids raster seams, never changes silhouette.
  const center=P((d0.x+d1.x+d2.x)/3,(d0.y+d1.y+d2.y)/3);
  const expand=p=>{const x=p.x-center.x,y=p.y-center.y,len=Math.hypot(x,y)||1;return P(p.x+.65*x/len,p.y+.65*y/len)};
  [d0,d1,d2].map(expand).forEach((p,i)=>{if(i===0){g.save();g.beginPath();g.moveTo(p.x,p.y)}else g.lineTo(p.x,p.y)});
  g.closePath();g.clip();g.transform(a,b,c,d,d0.x-a*s0.x-c*s0.y,d0.y-b*s0.x-d*s0.y);g.drawImage(img,0,0);g.restore();
 }
 function quad(g,img,s,d){triangle(g,img,s[0],s[1],s[3],d[0],d[1],d[3]);triangle(g,img,s[1],s[2],s[3],d[1],d[2],d[3]);}

function area(ds){let a=0;for(let i=0;i<ds.length;i++){const p=ds[i],q=ds[(i+1)%ds.length];a+=p.x*q.y-q.x*p.y}return a/2}
function polygon(g,pts){g.beginPath();pts.forEach((v,i)=>i?g.lineTo(v.x,v.y):g.moveTo(v.x,v.y));g.closePath()}
function clipImage(g,im,pts){g.save();polygon(g,pts.map(vec));g.clip();g.drawImage(im,0,0);g.restore();}
function meshImage(g,img,bounds,project,cols=12,rows=12,reverse=false){const [x0,y0,x1,y1]=bounds;for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=lerp(x0,x1,i/cols),b=lerp(x0,x1,(i+1)/cols),c=lerp(y0,y1,j/rows),d=lerp(y0,y1,(j+1)/rows),s=[P(a,c),P(b,c),P(b,d),P(a,d)],v=s.map(z=>project(z.x,z.y));if(!reverse||area(v)>0)quad(g,img,s,v)}}
function transparentLayer(w,h,paint){const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'));return c}
const CONFIG={"acqua":{"C":[472,439],"O":[469,528],"h":[[18,247],[350,201]],"f":[[127,328],[465,266]],"u":[[96,96],[415,55]],"cH":[[29.30277185501066,147.48187633262262],[354.2643923240938,87.58422174840085]],"cF":[[139,229],[470,153]],"dome":84,"base":[[16,249],[350,200],[467,267],[469,528],[0,528],[0,259]],"peak":84,"t":15},"ombra":{"C":[450,306],"O":[450,315],"h":[[52,126],[337,103]],"f":[[111,178],[430,137]],"u":[[117,79],[389,61]],"cH":[[60,102],[331,63]],"cF":[[119,154],[424,97]],"dome":44,"base":[[46,127],[337,102],[430,136],[450,315],[0,315]],"peak":58,"t":14},"metallo":{"C":[352,329],"O":[357,438],"h":[[20,185],[270,151]],"f":[[87,310],[353,260]],"u":[[52,64],[305,33]],"cH":[[44.93837535014005,44.75070028011204],[269.1624649859944,-0.4733893557422988]],"cF":[[111,168],[351,107]],"dome":32,"base":[[15,181],[268,147],[357,264],[357,438],[0,438]],"peak":32,"t":11},"ghiaccio":{"C":[386,300],"O":[377,375],"h":[[42,170],[335,170]],"f":[[19,225],[360,225]],"u":[[26,37],[350,37]],"cH":[[35.54907161803713,95.6870026525199],[348.40318302387266,95.6870026525199]],"cF":[[12,152],[374,152]],"dome":87,"base":[[32,164],[337,164],[376,229],[377,375],[0,375],[0,238]],"peak":90.6870026525199,"t":12},"vento":{"C":[440,396],"O":[423,439],"h":[[16,203],[330,168]],"f":[[95,263],[421,222]],"u":[[112,95],[413,67]],"cH":[[53.825059101654844,151.5886524822695],[342.34278959810877,85.82978723404256]],"cF":[[136,214],[437,142]],"dome":88,"base":[[15,202],[332,166],[423,221],[423,439],[0,439],[0,216]],"peak":88,"t":14},"gravita":{"C":[416,328],"O":[422,429],"h":[[110,177],[395,198]],"f":[[10,228],[315,250]],"u":[[79,37],[366,48]],"cH":[[107.5781990521327,70.72511848341233],[387.86255924170615,90.739336492891]],"cF":[[9,121],[309,142]],"dome":60,"base":[[110,175],[397,196],[422,248],[422,429],[0,429],[0,225]],"peak":65.72511848341233,"t":14},"fuoco":{"C":[492,377],"O":[447,449],"h":[[26,210],[341,168]],"f":[[123,285],[446,234]],"u":[[63,54],[381,31]],"cH":[[22.234899328859058,91.4496644295302],[365.4295302013423,50.35570469798658]],"cF":[[129,174],[481,123]],"dome":28,"base":[[20,208],[340,167],[447,232],[447,449],[0,449],[0,223]],"peak":45.35570469798658,"t":14},"terra":{"C":[452,369],"O":[433,442],"h":[[39,204],[392,204]],"f":[[5,275],[428,275]],"u":[[17,58],[414,58]],"cH":[[39.491916859122405,101.88452655889145],[412.4203233256351,101.88452655889145]],"cF":[[4,176],[450,176]],"dome":90,"base":[[37,201],[394,201],[433,273],[433,442],[0,442],[0,273]],"peak":96.88452655889145,"t":14},"luce0":{"C":[146,111],"O":[162,183],"h":[[18,91],[143,91]],"f":[[12,126],[155,126]],"u":[[12,35],[152,35]],"cH":[[15,19],[134,19]],"cF":[[5,52],[144,52]],"dome":27,"t":6,"base":[[13,88],[146,88],[161,128],[162,183],[0,183],[0,127]]},"luce1":{"C":[141,111],"O":[157,176],"h":[[18,88],[140,88]],"f":[[9,121],[147,121]],"u":[[12,32],[145,32]],"cH":[[10,18],[132,18]],"cF":[[4,52],[139,52]],"dome":27,"t":6,"base":[[13,85],[143,85],[157,122],[157,176],[0,176],[0,123]]},"luce2":{"C":[149,111],"O":[165,185],"h":[[18,92],[145,92]],"f":[[9,130],[154,130]],"u":[[12,37],[154,37]],"cH":[[12,18],[139,18]],"cF":[[4,52],[147,52]],"dome":27,"t":6,"base":[[13,88],[148,88],[165,130],[165,185],[0,185],[0,126]]}}, palettes={acqua:'#705c40',ombra:'#514437',metallo:'#625d56',ghiaccio:'#7e766b',vento:'#846d4e',gravita:'#4a3e45',fuoco:'#71402b',terra:'#6e4323'};
/* Exact reference cap silhouettes, cut at painted body seams. Each texture
 * vertex is inverse-projected into the hinge's 3D coordinates at the angle
 * of its reference painting. It then rotates as a rigid surface on that axle. */
const RASTER_SEAM={
 acqua:[[0,175],[139,242],[472,182]],ombra:[[0,112],[119,160],[450,120]],metallo:[[0,153],[110,183],[352,130]],ghiaccio:[[0,161],[386,161]],vento:[[0,156],[136,225],[440,169]],gravita:[[0,125],[310,149],[416,114]],fuoco:[[0,141],[129,189],[492,146]],terra:[[0,181],[452,181]],luce0:[[0,55],[146,55]],luce1:[[0,55],[141,55]],luce2:[[0,55],[149,55]]
};
const rasterCache=new Map();
function makeProjection(H,F,U,maxAngle){
 const D=Math.max(40,(Math.hypot(U[0].x-H[0].x,U[0].y-H[0].y)+Math.hypot(U[1].x-H[1].x,U[1].y-H[1].y))/2);
 function point(u,v,z,A){const h=mix(H[0],H[1],u),f=mix(F[0],F[1],u),o=mix(U[0],U[1],u),dx=f.x-h.x,dy=f.y-h.y,ux=(o.x-h.x-Math.cos(maxAngle)*dx)/Math.sin(maxAngle),uy=(o.y-h.y-Math.cos(maxAngle)*dy)/Math.sin(maxAngle),d=v*Math.cos(A)-z/D*Math.sin(A),e=v*Math.sin(A)+z/D*Math.cos(A);return P(h.x+dx*d+ux*e,h.y+dy*d+uy*e)}
 function inverse(X,Y,v,A){const l=point(0,v,0,A),r=point(1,v,0,A);let u=(X-l.x)/Math.max(1,r.x-l.x),z=0;
  for(let n=0;n<6;n++){const q=point(u,v,z,A),du=point(u+.0001,v,z,A),dz=point(u,v,z+.01,A),a=(du.x-q.x)*10000,b=(dz.x-q.x)*100,c=(du.y-q.y)*10000,d=(dz.y-q.y)*100,det=a*d-b*c;if(Math.abs(det)<.001)break;const ex=X-q.x,ey=Y-q.y;u+=(d*ex-b*ey)/det;z+=(-c*ex+a*ey)/det;}
  return[u,v,z];
 }
 return {point,inverse};
}
function capSurface(im,bounds,projection,inverseMap,cols=16,rows=12){
 const [x0,y0,x1,y1]=bounds,faces=[];for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=lerp(x0,x1,i/cols),b=lerp(x0,x1,(i+1)/cols),c=lerp(y0,y1,j/rows),d=lerp(y0,y1,(j+1)/rows),s=[P(a,c),P(b,c),P(b,d),P(a,d)];faces.push({s,v:s.map(q=>inverseMap(q.x,q.y))});}
 return {im,faces,projection};
}
function poseSurface(g,s,A,opacity=1){if(opacity<=.001)return;g.save();g.globalAlpha=opacity;for(const f of s.faces){const d=f.v.map(v=>s.projection.point(...v,A));if(d.every(q=>Number.isFinite(q.x)&&Number.isFinite(q.y)&&Math.abs(q.x)<3000&&Math.abs(q.y)<3000))quad(g,s.im,f.s,d);}g.restore()}
function prepRegional(c,closed,opened,city){
 const H=c.h.map(vec),F=c.f.map(vec),U=c.u.map(vec),Pj=makeProjection(H,F,U,Math.PI*.48);
 const [w,h]=c.C,[W,B]=c.O,s=W/w,ty=B-h*s,seam=RASTER_SEAM[city]||[[0,c.cF[0][1]],[w,c.cF[1][1]]],closedCap=transparentLayer(w,h,g=>clipImage(g,closed,[[0,0],[w,0],...seam.slice().reverse()]));
 const openCap=transparentLayer(W,B,g=>clipImage(g,opened,[[0,0],[W,0],[W,H[1].y-4],[H[1].x,H[1].y],[H[0].x,H[0].y],[0,H[0].y+5]]));
 const cmax=Math.max(...seam.map(q=>q[1])),avgH=(H[0].y+H[1].y)/2,avgU=(U[0].y+U[1].y)/2;
 const close=capSurface(closedCap,[0,0,w,Math.min(h,cmax+2)],Pj,(x,y)=>{const v=.12+.88*clamp(y/Math.max(1,cmax));return Pj.inverse(x*s,y*s+ty,v,0)});
 const open=capSurface(openCap,[0,0,W,Math.min(B,Math.max(...H.map(q=>q.y))+7)],Pj,(x,y)=>{const u=clamp(x/W),bottom=lerp(H[0].y,H[1].y,u),top=lerp(U[0].y,U[1].y,u),v=clamp((bottom-y)/Math.max(1,bottom-top));return Pj.inverse(x,y,v,Math.PI*.48)});
 const band=capSurface(closedCap,[0,Math.max(0,cmax-c.t*2),w,cmax+2],Pj,(x,y)=>{const v=.12+.88*clamp(y/Math.max(1,cmax));return Pj.inverse(x*s,y*s+ty,v,0)},8,3);return {H,F,U,Pj,close,open,band,closedCap,openCap,s,ty,seam};
}
function model(g,c,closed,opened,p,city){
 let a=rasterCache.get(city);if(!a){a=prepRegional(c,closed,opened,city);rasterCache.set(city,a)}
 const {H,F,U,Pj,close,open,closedCap,s,ty}=a,A=p*Math.PI*.48,t=c.t;
 // Fixed body, cavity, floor contact and bronze hinge are the original painting.
 clipImage(g,opened,c.base);
 const closedPlane=[Pj.point(0,0,0,A),Pj.point(1,0,0,A),Pj.point(1,1,0,A),Pj.point(0,1,0,A)],frontVisible=area(closedPlane)>0;
 // The top and inside are the two authored faces of one cap. Only a narrow
 // edge-on interval blends their raster textures, never the body or location.
 const d=area(closedPlane),den=Math.max(1,Math.abs(area([Pj.point(0,0,0,0),Pj.point(1,0,0,0),Pj.point(1,1,0,0),Pj.point(0,1,0,0)]))),edge=clamp(.5+d/den*2.7);
 if(edge>=.5){poseSurface(g,close,A,1);poseSurface(g,open,A,1-edge)}else{poseSurface(g,open,A,1);poseSurface(g,close,A,edge)}
 if(edge>.20&&edge<.80)poseSurface(g,a.band,A,1);

}

// Authored offline raster frames of the same physical hinge mesh above.
 // Predecoded when the room mounts. Gameplay uses one raster blit per frame.
 const atlasRoot=new URL('./atlas/',document.currentScript.src),atlasSpec={"acqua":[240,270,469,528],"ombra":[270,189,450,315],"metallo":[220,270,357,438],"ghiaccio":[270,269,377,375],"vento":[260,270,423,439],"gravita":[266,270,422,429],"fuoco":[269,270,447,449],"terra":[265,270,433,442],"luce0":[162,183,162,183],"luce1":[157,176,157,176],"luce2":[165,185,165,185],"fulmine0":[219,248,219,248],"fulmine1":[236,261,236,261],"fulmine2":[152,270,167,296]},atlasCache=new Map();
 function prepare(city){if(!atlasSpec[city])return Promise.resolve(false);if(!atlasCache.has(city)){const banks=[0,1].map(n=>img(new URL(city+'-'+n+'.webp',atlasRoot).href));const record={banks,ready:false,promise:null};record.promise=Promise.all(banks.map(im=>im.decode())).then(()=>{record.ready=true;return true}).catch(()=>false);atlasCache.set(city,record)}return atlasCache.get(city).promise}
 function atlasFrame(g,city,p,w,h){const r=atlasCache.get(city),spec=atlasSpec[city];if(!r?.ready||!spec)return false;const i=Math.max(0,Math.min(35,Math.round(p*35))),k=i%18,bank=r.banks[Math.floor(i/18)],[fw,fh]=spec;g.drawImage(bank,(k%6)*fw,Math.floor(k/6)*fh,fw,fh,0,0,w,h);g.canvas.dataset.frame=String(i);return true;}


function draw(canvas,c,closed,opened,p,city){p=clamp(p);if(canvas.width!==c.O[0]||canvas.height!==c.O[1]){canvas.width=c.O[0];canvas.height=c.O[1]}const g=canvas.getContext('2d');g.clearRect(0,0,canvas.width,canvas.height);g.imageSmoothingQuality='high';if(atlasFrame(g,city,p,canvas.width,canvas.height)){canvas.dataset.progress=p.toFixed(3);return}if(p>=.999){g.drawImage(opened,0,0)}else if(p<=.001){const s=c.O[0]/c.C[0];g.drawImage(closed,0,c.O[1]-c.C[1]*s,c.C[0]*s,c.C[1]*s)}else{model(g,c,closed,opened,p,city)}canvas.dataset.progress=p.toFixed(3);}
const jobs=new WeakMap(),images=new Map(),reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function img(url){if(!images.has(url)){const im=new Image();im.src=url;images.set(url,im)}return images.get(url)}
function stop(canvas){const prev=jobs.get(canvas);if(prev){cancelAnimationFrame(prev.raf);jobs.delete(canvas);prev.cancel?.()}}
function anim(canvas,render,p,target,duration=1100,done,cancel){
 stop(canvas);const job={p,raf:0,cancel};jobs.set(canvas,job);const finish=()=>{jobs.delete(canvas);done?.()};
 if(reduce()||p===target){render(target);job.p=target;finish();return}
 let elapsed=0,last=performance.now();
 function tick(now){if(!canvas.isConnected){stop(canvas);return}
  // Preserve the actual sequence on overloaded/returning browsers rather than
  // skipping from the closed lid to the final pose after a delayed callback.
  // Normal 30/60fps duration is unchanged; each presented frame advances at
  // most 34ms of motion (about two of the 36 raster poses).
  elapsed+=Math.max(0,Math.min(34,now-last));last=now;
  const t=clamp(elapsed/duration);job.p=lerp(p,target,smooth(t));render(job.p);
  if(t<1)job.raf=requestAnimationFrame(tick);else finish();
 }
 job.raf=requestAnimationFrame(tick);
}
function holdReceipt(button){
 if(reduce())return ()=>{};const panel=button.closest('dialog')?.querySelector('.oc-panel,.mc-panel,.iturb-panel,.wr-panel,.gvcs-panel,.fc-panel,.rai-panel,.tr-panel');if(!panel||panel.hidden)return ()=>{};
 const token=String(performance.now());panel.dataset.r134Wait=token;panel.style.visibility='hidden';panel.inert=true;
 const release=()=>{if(panel.dataset.r134Wait===token){delete panel.dataset.r134Wait;panel.style.visibility='';panel.inert=false}};
 // Safety valve if the room is closed or a decode fails; a visible run will
 // normally release on its actual final presented frame.
 setTimeout(release,15000);return release;
}
function attach(button,city,closedUrl,openUrl,opened,label,initial){const c=CONFIG[city],a=img(closedUrl),b=img(openUrl);if(!c||!button)return;let canvas=button.querySelector('canvas.r134-regional-chest');const first=!canvas;if(first){canvas=document.createElement('canvas');canvas.className='r134-regional-chest';canvas.setAttribute('aria-hidden','true');Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',objectFit:'contain',objectPosition:'center bottom',pointerEvents:'none',filter:'drop-shadow(0 5px 4px #0007)'});button.prepend(canvas);}
 const target=opened?1:0,stamp=String(target),old=canvas.dataset.target;if(old===stamp)return;canvas.dataset.target=stamp;const release=target===1&&((!first&&old==='0')||(first&&initial===0))?holdReceipt(button):()=>{};
 Promise.allSettled([a.decode(),b.decode(),prepare(city)]).then(()=>{if(!canvas.isConnected||canvas.dataset.target!==stamp||!a.naturalWidth||!b.naturalWidth){release();return}for(const im of button.querySelectorAll('img')){if(im.src===a.src||im.src===b.src)im.style.visibility='hidden';}const render=p=>{draw(canvas,c,a,b,p,city);if(label){label.style.visibility=(target&&p<.94)?'hidden':'';}};const from=first?(initial??target):Number(canvas.dataset.progress??old??target);anim(canvas,render,from,target,1100,release,release);});
}
// Separate floor well, top plate, reverse face, bevel and fixed hinge. 
const HATCH={fulmine:{size:[746,314],h:[[109,100],[638,100]],f:[[29,284],[715,284]],u:[[93,13],[652,13]],depth:18,baseY:86,color:'#775033'},luce:{size:[764,424],h:[[119,132],[633,132]],f:[[41,388],[724,388]],u:[[89,8],[670,8]],depth:18,baseY:121,color:'#ac884b'}};
function hatchDraw(canvas,closed,opened,p,city){
 const q=HATCH[city],g=canvas.getContext('2d');p=clamp(p);if(canvas.width!==q.size[0]||canvas.height!==q.size[1]){canvas.width=q.size[0];canvas.height=q.size[1]}g.clearRect(0,0,...q.size);
 if(p===0){g.drawImage(closed,0,0);canvas.dataset.progress='0.000';return}if(p>=.999){g.drawImage(opened,0,0);canvas.dataset.progress='1.000';return}
 g.save();g.beginPath();g.rect(0,q.baseY,q.size[0],q.size[1]-q.baseY);g.clip();g.drawImage(opened,0,0);g.restore();
 const H=q.h.map(vec),F=q.f.map(vec),U=q.u.map(vec),A=p*Math.PI*.48,maxA=Math.PI*.48;
 function pt(u,v,z){const h=mix(H[0],H[1],u),f=mix(F[0],F[1],u),o=mix(U[0],U[1],u),dx=f.x-h.x,dy=f.y-h.y,ux=(o.x-h.x-Math.cos(maxA)*dx)/Math.sin(maxA),uy=(o.y-h.y-Math.cos(maxA)*dy)/Math.sin(maxA),D=Math.max(50,Math.hypot(ux,uy));const a=v*Math.cos(A)-z/D*Math.sin(A),b=v*Math.sin(A)+z/D*Math.cos(A);return P(h.x+dx*a+ux*b,h.y+dy*a+uy*b)}
 const top=[[0,0,0],[1,0,0],[1,1,0],[0,1,0]],bottom=[[0,1,-q.depth],[1,1,-q.depth],[1,0,-q.depth],[0,0,-q.depth]];
 const outside=top.map(v=>pt(...v)),inside=bottom.map(v=>pt(...v));
 const srcTop=[H[0],H[1],F[1],F[0]],srcInside=[U[0],U[1],H[1],H[0]];
 for(const [a,b] of [[0,1],[1,2],[2,3],[3,0]]){const d=[outside[a],outside[b],pt(...top[b].slice(0,2),-q.depth),pt(...top[a].slice(0,2),-q.depth)];polygon(g,d);g.fillStyle=q.color;g.fill();quad(g,closed,[srcTop[a],srcTop[b],P(srcTop[b].x,srcTop[b].y+q.depth),P(srcTop[a].x,srcTop[a].y+q.depth)],d);}
 if(area(outside)>0)quad(g,closed,srcTop,outside);
 else quad(g,opened,srcInside,inside);
 // Hinge and doorway lip remain stationary, sampled from the open original.
 const yy=q.h[0][1];g.drawImage(opened,0,yy-5,q.size[0],14,0,yy-5,q.size[0],14);
 canvas.dataset.progress=p.toFixed(3);
}
function hatchAttach(canvas,city,closedUrl,openUrl,opened,initial){const a=img(closedUrl),b=img(openUrl),target=opened?1:0,stamp=String(target);if(canvas.dataset.target===stamp)return;const first=canvas.dataset.target===undefined;canvas.dataset.target=stamp;Promise.allSettled([a.decode(),b.decode()]).then(()=>{if(!canvas.isConnected||canvas.dataset.target!==stamp||!a.naturalWidth||!b.naturalWidth)return;const start=first?(initial??target):Number(canvas.dataset.progress??target);anim(canvas,p=>hatchDraw(canvas,a,b,p,city),start,target,1372);});}
const fulmineCaps=new WeakMap();
function fulmineDraw(g,m,a,i,p){
 const {w,h,hinge,rear,top,bandEnd}=a;if(atlasFrame(g,'fulmine'+i,p,w,h))return;const H=[P(w*.075,hinge),P(w*.925,hinge)],F=[P(w*.03,bandEnd),P(w*.97,bandEnd)],U=[P(w*.025,5),P(w*.975,5)],A=p*Math.PI*.48;
 if(p<=0){g.drawImage(m.shell,0,0);g.drawImage(m.top,0,0);g.drawImage(m.band,0,0);return}
 if(p>=.999){g.drawImage(m.lid,0,0);g.drawImage(m.cavity,0,0);g.drawImage(m.face,0,0);return}
 g.drawImage(m.cavity,0,0);g.drawImage(m.face,0,0);
 let cache=fulmineCaps.get(m);if(!cache){const cap=transparentLayer(w,h,ctx=>{ctx.drawImage(m.top,0,0);ctx.drawImage(m.band,0,0)}),Pj=makeProjection(H,F,U,Math.PI*.48),closedMap=(x,y)=>{const v=.12+.88*clamp((y-(rear-26))/(bandEnd-(rear-26)));return Pj.inverse(x,y,v,0)},openMap=(x,y)=>Pj.inverse(x,y,clamp((hinge-y)/Math.max(1,hinge-5)),Math.PI*.48);
 const close=capSurface(cap,[0,0,w,bandEnd+6],Pj,closedMap),open=capSurface(m.lid,[0,0,w,hinge+1],Pj,openMap);
 const front=capSurface(m.band,[0,Math.max(0,top-5),w,bandEnd+5],Pj,closedMap,8,3);
 cache={Pj,close,open,front};fulmineCaps.set(m,cache)}
 const {Pj,close,open,front}=cache,poly=A=>[Pj.point(0,0,0,A),Pj.point(1,0,0,A),Pj.point(1,1,0,A),Pj.point(0,1,0,A)],edge=clamp(.5+2.7*area(poly(A))/Math.max(1,Math.abs(area(poly(0)))));
 if(edge>=.5){poseSurface(g,close,A,1);poseSurface(g,open,A,1-edge)}else{poseSurface(g,open,A,1);poseSurface(g,close,A,edge)}
 if(edge>.20&&edge<.80)poseSurface(g,front,A,1);
 // The original hinges remain aligned to the physical rim across the rotation.
 g.drawImage(m.cavity,0,hinge,w,Math.min(14,h-hinge),0,hinge,w,Math.min(14,h-hinge));
}
window.EclissiRigidChests=Object.freeze({attach,draw,anim,img,model,quad,clipImage,CONFIG,hatchDraw,hatchAttach,fulmineDraw,prepare,atlasSpec,stop});
})();
