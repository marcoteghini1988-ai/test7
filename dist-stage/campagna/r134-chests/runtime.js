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
const capCache=new Map();
function getCap(im,c,city){const key=city+'-closed';if(capCache.has(key))return capCache.get(key);const [w,h]=c.C,lo=c.cF[0],hi=c.cF[1];let edge=Math.min(lo[1],hi[1]);let pts;
 if(city==='gravita')pts=[[0,0],[w,0],[w,Math.max(80,hi[1]-16)],[hi[0],hi[1]],[lo[0],lo[1]],[0,lo[1]]];
 else if(['ghiaccio','terra','luce0','luce1','luce2'].includes(city))pts=[[0,0],[w,0],[w,hi[1]],[hi[0],hi[1]],[lo[0],lo[1]],[0,lo[1]]];
 else pts=[[0,0],[w,0],[w,hi[1]],[hi[0],hi[1]],[lo[0],lo[1]],[0,Math.max(30,lo[1]-(lo[0]-0)*.55)]];
 const l=transparentLayer(w,h,g=>clipImage(g,im,pts));capCache.set(key,l);return l;}
function getOpenCap(im,c,city){const key=city+'-open';if(capCache.has(key))return capCache.get(key);const [w,h]=c.O,L=c.h[0],R=c.h[1];let pts=[[0,0],[w,0],[w,R[1]-8],[R[0],R[1]],[L[0],L[1]],[0,L[1]+4]];let l=transparentLayer(w,h,g=>clipImage(g,im,pts));capCache.set(key,l);return l;}
function model(g,c,closed,opened,p,city){
 const H=c.h.map(vec),F=c.f.map(vec),U=c.u.map(vec),CH=c.cH.map(vec),CF=c.cF.map(vec),w=c.O[0],h=c.O[1],t=c.t;
 const maxA=Math.PI*.48,A=p*maxA,D=Math.max(25,(Math.hypot(U[0].x-H[0].x,U[0].y-H[0].y)+Math.hypot(U[1].x-H[1].x,U[1].y-H[1].y))/2);
 const profile=v=>t+(city==='fuoco'||city==='metallo'?Math.sin(Math.PI*v)**.34:Math.sin(Math.PI*v))*c.dome;
 function src(v){const [u,d,z]=v,h=mix(CH[0],CH[1],u),f=mix(CF[0],CF[1],u),a=mix(h,f,d);return P(a.x,a.y-z*c.C[0]/c.O[0]);}
 function inner(v){const [u,d]=v;return mix(mix(H[0],H[1],u),mix(U[0],U[1],u),d);}
 function project([u,v,z]){const h=mix(H[0],H[1],u),f=mix(F[0],F[1],u),o=mix(U[0],U[1],u),dx=f.x-h.x,dy=f.y-h.y,ux=(o.x-h.x-Math.cos(maxA)*dx)/Math.sin(maxA),uy=(o.y-h.y-Math.cos(maxA)*dy)/Math.sin(maxA),d=v*Math.cos(A)-z/D*Math.sin(A),height=v*Math.sin(A)+z/D*Math.cos(A);return {p:P(h.x+dx*d+ux*height,h.y+dy*d+uy*height),depth:d+.15*height};}
 const shade=palettes[city]||'#7b5d38',s=c.O[0]/c.C[0],ty=c.O[1]-c.C[1]*s;
 // Raster cap is cut from its real closed art along the exact front/side seam.
 // At zero degrees the actual photographed silhouette is retained.
 if(p<=.001){g.drawImage(closed,0,ty,c.C[0]*s,c.C[1]*s);return}
 // Body is the fixed open painting (front, side panels, cavity, hinge).
 clipImage(g,opened,c.base);
 const yFront=(c.cF[0][1]+c.cF[1][1])/2,yTop=Math.max(0,Math.min(...c.cH.map(q=>q[1]))-c.dome-35),yEnd=Math.max(c.cF[0][1],c.cF[1][1])+c.t;
 const cap=getCap(closed,c,city);
 function closedProjection(x,y){const X=x*s,Y=y*s+ty;const v=.25+.75*clamp((y-yTop)/(Math.max(1,yFront-yTop)));const l=mix(H[0],F[0],v),r=mix(H[1],F[1],v);const u=(X-l.x)/Math.max(1,r.x-l.x),z=mix(l,r,u).y-Y;return project([u,v,z]).p}
 function openProjection(x,y){const t=clamp((y-Math.min(U[0].y,U[1].y))/(Math.max(H[0].y,H[1].y)-Math.min(U[0].y,U[1].y))),v=1-t,l=mix(H[0],U[0],v),r=mix(H[1],U[1],v),u=(x-l.x)/Math.max(1,r.x-l.x),qq=mix(l,r,u),z=0;const pt=project([u,v,z]).p;return P(pt.x,pt.y+(y-qq.y)*Math.sin(A)/Math.sin(maxA))}
 // Actual inside face is mapped to the rigid hinge, not scaled as a sheet.
 // The triangular outer texture retains its curved sides/real bevel.
 const innerQuad=[project([0,1,0]).p,project([1,1,0]).p,project([1,0,0]).p,project([0,0,0]).p],innerSrc=[U[0],U[1],H[1],H[0]];
 const outerQuad=[project([0,0,0]).p,project([1,0,0]).p,project([1,1,0]).p,project([0,1,0]).p];
 if(area(innerQuad)>0){
  // Sample the complete open lid painting, which includes shell thickness and
  // underside; at full angle it matches the native reference exactly.
  const lid=getOpenCap(opened,c,city);meshImage(g,lid,[0,0,c.O[0],Math.max(H[0].y,H[1].y)+8],openProjection,16,14);
 }
 if(area(outerQuad)>0||p<.72){meshImage(g,cap,[0,0,c.C[0],Math.min(c.C[1],yEnd+30)],closedProjection,16,14,true)}
 // Nonzero bevel under the cap, textured with bronze/ice/wood band.
 const lip=[project([0,1,t]).p,project([1,1,t]).p,project([1,1,0]).p,project([0,1,0]).p];
 if(area(lip)>0){const exact=[P(c.cF[0][0],c.cF[0][1]-t),P(c.cF[1][0],c.cF[1][1]-t),vec(c.cF[1]),vec(c.cF[0])];quad(g,closed,exact,lip)}
 // Preserve the photographed hinge barrels at their exact fixed coordinates.
 g.save();g.beginPath();H.forEach((v,i)=>i?g.lineTo(v.x,v.y):g.moveTo(v.x,v.y));g.lineWidth=t*.8;g.lineCap='round';g.strokeStyle=shade;g.stroke();g.restore();
}
function draw(canvas,c,closed,opened,p,city){p=clamp(p);if(canvas.width!==c.O[0]||canvas.height!==c.O[1]){canvas.width=c.O[0];canvas.height=c.O[1]}const g=canvas.getContext('2d');g.clearRect(0,0,canvas.width,canvas.height);g.imageSmoothingQuality='high';if(p>=.999){g.drawImage(opened,0,0)}else{model(g,c,closed,opened,p,city)}canvas.dataset.progress=p.toFixed(3);}
const jobs=new WeakMap(),images=new Map(),reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function img(url){if(!images.has(url)){const im=new Image();im.src=url;images.set(url,im)}return images.get(url)}
function anim(canvas,render,p,target,duration=1100){const prev=jobs.get(canvas);if(prev)cancelAnimationFrame(prev.raf);const job={p,raf:0};jobs.set(canvas,job);if(reduce()||p===target){render(target);job.p=target;return}const start=performance.now();function tick(now){if(!canvas.isConnected)return;const t=clamp((now-start)/duration);job.p=lerp(p,target,smooth(t));render(job.p);if(t<1)job.raf=requestAnimationFrame(tick);}job.raf=requestAnimationFrame(tick);}
function holdReceipt(button){if(reduce())return;const panel=button.closest('dialog')?.querySelector('.oc-panel,.mc-panel,.iturb-panel,.wr-panel,.gvcs-panel,.fc-panel,.rai-panel,.tr-panel');if(!panel||panel.hidden)return;let token=String(performance.now());panel.dataset.r134Wait=token;panel.style.visibility='hidden';panel.inert=true;setTimeout(()=>{if(panel.dataset.r134Wait===token){delete panel.dataset.r134Wait;panel.style.visibility='';panel.inert=false}},1180)}
function attach(button,city,closedUrl,openUrl,opened,label,initial){const c=CONFIG[city],a=img(closedUrl),b=img(openUrl);if(!c||!button)return;let canvas=button.querySelector('canvas.r134-regional-chest');const first=!canvas;if(first){canvas=document.createElement('canvas');canvas.className='r134-regional-chest';canvas.setAttribute('aria-hidden','true');Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',objectFit:'contain',objectPosition:'center bottom',pointerEvents:'none',filter:'drop-shadow(0 5px 4px #0007)'});button.prepend(canvas);}
 const target=opened?1:0,stamp=String(target),old=canvas.dataset.target;if(old===stamp)return;canvas.dataset.target=stamp;if(target===1&&((!first&&old==='0')||(first&&initial===0)))holdReceipt(button);
 Promise.allSettled([a.decode(),b.decode()]).then(()=>{if(!canvas.isConnected||canvas.dataset.target!==stamp||!a.naturalWidth||!b.naturalWidth)return;for(const im of button.querySelectorAll('img')){if(im.src===a.src||im.src===b.src)im.style.visibility='hidden';}const render=p=>{draw(canvas,c,a,b,p,city);if(label){label.style.visibility=(target&&p<.94)?'hidden':'';}};const from=first?(initial??target):Number(canvas.dataset.progress??target);anim(canvas,render,from,target);});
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
 const {w,h,hinge,rear,top,bandEnd}=a,H=[P(w*.075,hinge),P(w*.925,hinge)],F=[P(w*.03,bandEnd),P(w*.97,bandEnd)],U=[P(w*.025,5),P(w*.975,5)],thick=(bandEnd-top),A=p*Math.PI*.48,maxA=Math.PI*.48;
 if(p<=0){g.drawImage(m.shell,0,0);g.drawImage(m.top,0,0);g.drawImage(m.band,0,0);return}
 if(p>=.999){g.drawImage(m.lid,0,0);g.drawImage(m.cavity,0,0);g.drawImage(m.face,0,0);return}
 g.drawImage(m.cavity,0,0);g.drawImage(m.face,0,0);
 function pt(u,v,z){const h=mix(H[0],H[1],u),f=mix(F[0],F[1],u),o=mix(U[0],U[1],u),dx=f.x-h.x,dy=f.y-h.y,ux=(o.x-h.x-Math.cos(maxA)*dx)/Math.sin(maxA),uy=(o.y-h.y-Math.cos(maxA)*dy)/Math.sin(maxA),D=Math.max(50,Math.hypot(ux,uy));const d=v*Math.cos(A)-z/D*Math.sin(A),e=v*Math.sin(A)+z/D*Math.cos(A);return P(h.x+dx*d+ux*e,h.y+dy*d+uy*e)}
 let cap=fulmineCaps.get(m);if(!cap){cap=transparentLayer(w,h,ctx=>{ctx.drawImage(m.top,0,0);ctx.drawImage(m.band,0,0)});fulmineCaps.set(m,cap)}
 function closedProject(x,y){const v=.26+.74*clamp((y-(rear-26))/(bandEnd-(rear-26))),l=mix(H[0],F[0],v),r=mix(H[1],F[1],v),u=(x-l.x)/(r.x-l.x),z=mix(l,r,u).y-y;return pt(u,v,z)}
 function openProject(x,y){const v=clamp((hinge-y)/(hinge-5)),l=mix(H[0],U[0],v),r=mix(H[1],U[1],v),u=(x-l.x)/(r.x-l.x),t=pt(u,v,0);return P(t.x,t.y+(y-mix(l,r,u).y)*p)}
 const side=[pt(0,0,0),pt(1,0,0),pt(1,1,0),pt(0,1,0)];
 if(area(side)>0){meshImage(g,cap,[0,0,w,bandEnd+6],closedProject,14,12)}
 else {meshImage(g,m.lid,[0,0,w,hinge],openProject,14,12)}
 // Real bevel at the moving front rim, attached to exactly the same axle.
 const rim=[pt(0,1,thick*.48),pt(1,1,thick*.48),pt(1,1,0),pt(0,1,0)];
 if(Math.abs(area(rim))>0.1){quad(g,m.band,[P(0,top),P(w,top),P(w,bandEnd),P(0,bandEnd)],rim);}
 // Keep the original brass hinge barrels and cavity lip fixed.
 g.drawImage(m.cavity,0,hinge,w,Math.min(14,h-hinge),0,hinge,w,Math.min(14,h-hinge));
}
window.EclissiRigidChests=Object.freeze({attach,draw,anim,img,model,quad,clipImage,CONFIG,hatchDraw,hatchAttach,fulmineDraw});
})();
