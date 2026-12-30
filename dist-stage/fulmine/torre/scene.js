

/* R74: a rigid 2.5D chest shell. All painted surfaces use the same physical
 * hinge, 3D rotation and perspective. Unlike a vertical image scale the cap,
 * rim and inner face preserve thickness through the edge-on angle. */
const R74Chest=(()=>{
 const P=(x,y)=>({x,y}),lerp=(a,b,t)=>a+(b-a)*t,clamp=x=>Math.max(0,Math.min(1,x));
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const HINGE_L=P(114,365),HINGE_R=P(616,376),FRONT_L=P(10,414),FRONT_R=P(560,426),DEPTH=283;
 const mix=(a,b,t)=>P(lerp(a.x,b.x,t),lerp(a.y,b.y,t));
 function plane(u,v,z=0){
  const l=mix(HINGE_L,FRONT_L,v),r=mix(HINGE_R,FRONT_R,v);
  const c=mix(l,r,u);return P(c.x,c.y-z);
 }
 function point(u,v,z,theta){
  const si=Math.sin(theta),co=Math.cos(theta);
  return plane(u,v*co-z/DEPTH*si,z*co+DEPTH*v*si);
 }
 function closedPoint(x,y,theta){
  // Inverse mapping of the authentic outer painted dome at the closed angle.
  // Rows follow its depth and curvature, not a single flat billboard.
  const v=.30+.70*clamp((y-263)/164);
  const l=plane(0,v),r=plane(1,v);
  const u=(x-l.x)/(r.x-l.x),z=plane(u,v).y-y;
  return point(u,v,z,theta);
 }
 function openPoint(x,y,theta){
  // The actual inner face and top shell are sampled from the OPEN painting.
  // Invert its calibrated open projection, sharing the same hinge axis.
  const z=8+52*clamp((228-y)/148);
  const v2=-z/DEPTH,l=plane(0,v2),r=plane(1,v2);
  const u=(x-l.x)/(r.x-l.x),v=(plane(u,v2).y-y)/DEPTH;
  return point(u,v,z,theta);
 }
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
 function mesh(g,img,x0,x1,y0,y1,cols,rows,projection,alpha=1){
  if(alpha<.001)return;
  g.save();g.globalAlpha=alpha;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const l=lerp(x0,x1,i/cols),r=lerp(x0,x1,(i+1)/cols),t=lerp(y0,y1,j/rows),b=lerp(y0,y1,(j+1)/rows);
   const s=[P(l,t),P(r,t),P(r,b),P(l,b)];
   quad(g,img,s,s.map(p=>projection(p.x,p.y)));
  }
  g.restore();
 }
 function thickness(g,img,theta,alpha){
  if(alpha<.001)return;
  // Actual bronze lip and side cap share the same hinge-axis geometry. The cap
  // is a series of solid curved trapezoids of nonzero height; it cannot become
  // a zero-thickness sheet when the broad face is edge-on.
  g.save();g.globalAlpha=alpha;
  const n=10;
  for(let i=0;i<n;i++){
   const a=i/n,b=(i+1)/n,za=104*Math.sin(Math.PI*a)+13,zb=104*Math.sin(Math.PI*b)+13;
   const uv=[[a,0],[b,0],[b,zb],[a,za]];
   const s=uv.map(([v,z])=>point(1,v,z,0)),d=uv.map(([v,z])=>point(1,v,z,theta));
   quad(g,img,s,d);
  }
  // The front bronze bevel keeps a real 17-unit wall during opening.
  for(let i=0;i<6;i++){
   const a=i/6,b=(i+1)/6;
   const uv=[[a,17],[b,17],[b,0],[a,0]];
   const s=uv.map(([u,z])=>point(u,1,z,0)),d=uv.map(([u,z])=>point(u,1,z,theta));
   quad(g,img,s,d);
  }
  g.restore();
 }
 // Genuine solid curved lid: a quarter/half cylindrical shell with continuous
 // side caps, underside and lip. Depth-sort projected faces and cull the back.
 const LID_DEPTH=220;
 function model(u,v,z,theta){
  const si=Math.sin(theta),co=Math.cos(theta),vv=v*co-z/LID_DEPTH*si,zz=z*co+LID_DEPTH*v*si;
  return {screen:plane(u,vv,zz),depth:vv+.22*zz/LID_DEPTH};
 }
 function area(ds){let a=0;for(let i=0;i<ds.length;i++){const p=ds[i],q=ds[(i+1)%ds.length];a+=p.x*q.y-q.x*p.y}return a/2}
 function paintPoly(g,d,color){g.beginPath();d.forEach((v,i)=>i?g.lineTo(v.x,v.y):g.moveTo(v.x,v.y));g.closePath();g.fillStyle=color;g.fill();}
 const dome=v=>13+119*Math.sin(Math.PI*v);
 function drawLid(g,parts,angle){
  const faces=[],outer=parts['lid-closed'],inside=parts['lid-open'];
  function add(vs,source,img,color){
   const ps=vs.map(v=>model(...v,angle)),dest=ps.map(p=>p.screen);
   if(area(dest)<.2)return;
   faces.push({dest,source,img,color,depth:ps.reduce((a,p)=>a+p.depth,0)/4});
  }
  const closed=v=>plane(v[0],v[1],v[2]);
  const interior=v=>{
   const [u,d]=v,back=mix(P(115,354),P(586,365),u),front=mix(P(94,231),P(608,244),u);return mix(back,front,d);
  };
  // Curved painted top: model both halves of the arch, including rear surface
  // which becomes visible during the actual three-dimensional rotation.
  for(let i=0;i<12;i++){
   const a=i/12,b=(i+1)/12;
   for(let j=0;j<6;j++){
    const l=j/6,r=(j+1)/6,v=[[l,a,dome(a)],[r,a,dome(a)],[r,b,dome(b)],[l,b,dome(b)]];
    add(v,v.map(closed),outer,'#59422b');
   }
  }
  // Inner metallic face: reverse winding, visible after lid pivots. A real face
  // with nonzero depth between it and the dome, not an alpha swap of sprites.
  for(let i=0;i<6;i++)for(let j=0;j<6;j++){
   const a=i/6,b=(i+1)/6,l=j/6,r=(j+1)/6,v=[[l,b,0],[r,b,0],[r,a,0],[l,a,0]];
   add(v,v.map(interior),inside,'#272523');
  }
  // Curved solid side caps, including the far side if it turns toward camera.
  for(let i=0;i<12;i++){
   const a=i/12,b=(i+1)/12;
   const vr=[[1,a,0],[1,b,0],[1,b,dome(b)],[1,a,dome(a)]];
   add(vr,vr.map(closed),outer,'#4e3929');
   const vl=[[0,b,0],[0,a,0],[0,a,dome(a)],[0,b,dome(b)]];
   add(vl,vl.map(v=>closed([1,v[1],v[2]])),outer,'#473625');
  }
  // Front and rear bronze lips have a physical 13-unit thickness at ALL angles.
  for(let i=0;i<6;i++){
   const l=i/6,r=(i+1)/6,vf=[[l,1,13],[r,1,13],[r,1,0],[l,1,0]];
   add(vf,vf.map(closed),outer,'#a07037');
   const vb=[[r,0,13],[l,0,13],[l,0,0],[r,0,0]];
   add(vb,vb.map(v=>closed([v[0],1,v[2]])),outer,'#79502d');
  }
  // Add a small authentic bronze latch in the middle of the front lip, on
  // exactly that front plane, rather than a fixed overlay that breaks hinges.
  const latch=[[.46,1,19],[.54,1,19],[.54,1,-17],[.46,1,-17]];
  add(latch,[P(250,384),P(309,384),P(309,440),P(250,440)],outer,'#996e37');
  faces.sort((a,b)=>a.depth-b.depth);
  for(const f of faces){
   paintPoly(g,f.dest,f.color);quad(g,f.img,f.source,f.dest);
  }
  // Explicit bronze hinge bar from the closed/open art seam. The rear hinge
  // remains at the fixed 3D world coordinates throughout.
  g.save();g.strokeStyle='#6b482a';g.lineWidth=7;g.lineCap='round';
  g.beginPath();g.moveTo(HINGE_L.x+25,HINGE_L.y+1);g.lineTo(HINGE_R.x-20,HINGE_R.y-1);g.stroke();
  g.strokeStyle='#c38d44';g.lineWidth=2;g.stroke();g.restore();
 }
 function draw(canvas,parts,p){
  p=clamp(p);const g=canvas.getContext('2d');g.clearRect(0,0,650,650);
  if(p===0){g.drawImage(parts.base,0,0);g.drawImage(parts['lid-closed'],0,0);canvas.dataset.progress='0.000';return;}
  g.globalAlpha=smooth(p/.24);g.drawImage(parts.cavity,0,0);g.globalAlpha=1;
  drawLid(g,parts,p*Math.PI*.51);
  g.drawImage(parts.base,0,0);
  canvas.dataset.progress=p.toFixed(3);
 }
 return Object.freeze({draw});
})();

(()=>{
'use strict';
const script=document.currentScript;
const base=new URL('./',script.src);
const figures=script.dataset.figures==='1';
const app=document.querySelector('#app');
const rooms=[
 {art:'piano-terra-r69',floor:'Piano terra',keeper:'Custode della salita',portrait:'r220-reader-portrait',figure:'custode-1',
  lines:'La scala è stata ricostruita dopo il blackout, ma la vetta è ancora protetta. Se vuoi salire, dimostrami di essere pronto.',after:'La via è libera. Sto consultando le cronache della torre.'},
 {art:'piano-primo-r71',floor:'Primo piano',keeper:'Tecnica del quadro',portrait:'r193-tech-portrait',figure:'custode-2',
  lines:'Questo quadro alimenta la vetta. Non posso lasciare che uno sconosciuto salga senza aver dimostrato di sapersi difendere.',after:'Prosegui pure; devo controllare il condotto prima che si interrompa la corrente.'},
 {art:'r187-floor-2',floor:'Secondo piano',keeper:'Custode del segnale',portrait:'r193-window-portrait',figure:'custode-3',
  lines:'Sorveglio il segnale dalla finestra e proteggo l’ultima scala. Prima di salire mi devi affrontare.',after:'La via è libera. Torno al segnale: l’addetta all’osservatorio ti aspetta in cima.'},
 {art:'r187-floor-3',floor:'Vetta',keeper:'Addetta all’osservatorio',portrait:'r193-roof-portrait',lines:'Benvenuto alla vetta. Guarda nel binocolo: da qui si distingue il retro della Cripta. Puoi aprire il forziere.',after:'Hai raccolto ciò che la torre custodiva. Conservalo con cura. Se vuoi, il binocolo resta a tua disposizione.'},
];
// Hit areas follow the stairs painted in each 2:3 backdrop, also when the scene crops.
const stairZones=[
 {up:[[56,82],[56,73],[58,65],[65,57],[71,49],[75,41],[76,35],[74,30],[70,26],[69,22],[82,22],[92,28],[95,40],[95,85]]},
 {up:[[63,69],[63,62],[66,51],[75,41],[84,33],[85,26],[78,22],[68,17],[95,15],[100,24],[100,74],[90,75]],down:[[0,60],[20,60],[35,63],[43,67],[46,75],[42,91],[28,95],[0,97]]},
 {up:[[68,64],[70,55],[72,47],[80,36],[86,25],[74,15],[99,11],[100,70],[94,69]],down:[[0,57],[22,57],[37,61],[45,67],[47,77],[41,92],[27,96],[0,97]]},
 {down:[[0,56],[17,58],[28,62],[41,66],[45,75],[41,88],[34,94],[0,95]]}
];
const src=name=>new URL(name+'.webp',base).href;
const poses=['reader','tech','window','roof'].map((role,i)=>{const stem=(role==='reader'?'r220-':role==='roof'?'r198-':'r193-')+role+'-';return [stem+(i===3?'activity':'guard')+'-poster',stem+'-activity-poster']});
const preload=[...rooms.map(x=>x.art),'cripta-retro',...rooms.map(x=>x.portrait),...poses.flat(),'baule-vetta-r71','r73-clue','r73-chest-base','r73-chest-lid-closed','r73-chest-lid-open','r73-chest-cavity'].map(name=>{const img=new Image();img.decoding='async';img.src=src(name);return img;});
// R187: the two high windows look onto Voltèra's live weather. The original
// 1024×1536 plate is registered to hand-traced sky and glass mattes, preserving
// each mullion, compass spoke, railing and all interior fixtures. A clean
// storm backdrop is preloaded as a fail-safe; no baked sun or lightning.
// R188: the roof has a matched full-pane wet/dry panorama; broad cloud haze
// feathers into the distant valley rather than terminating at the mountain line.
const R187Weather=(()=>{
 const W=1024,H=680,S=.75,rate=40;
 const names=['r187-cielo','r187-2-sky','r187-2-glass','r187-3-sky','r187-3-glass','r188-vetta-storm-wet','r187-floor-3'];
 const assets=Object.fromEntries(names.map(name=>{const im=new Image();im.decoding='async';im.src=src(name);return[name,im]}));
 const ready=Promise.all(Object.values(assets).map(im=>im.decode())).then(()=>true).catch(()=>false);
 const rand=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const rainRand=rand(0x1870a),drops=Array.from({length:190},()=>[rainRand(),rainRand(),rainRand(),rainRand()]);
 const canvas=()=>{const c=document.createElement('canvas');c.width=W*S;c.height=H*S;return c};
 const context=c=>{const g=c.getContext('2d');g.setTransform(S,0,0,S,0,0);return g};
 const clear=g=>{g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,W,H)};
 const mask=(g,im)=>{g.globalCompositeOperation='destination-in';g.drawImage(im,0,0,W,H,0,0,W,H);g.globalCompositeOperation='source-over'};
 function route(a,b,depth,spread,r,pts=[]){if(!depth){pts.push(a);return pts}const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.max(1,Math.hypot(dx,dy)),u=.43+.14*r(),j=(r()-.5)*spread;
  const mid=[a[0]+dx*u+dy/d*j,a[1]+dy*u-dx/d*j];route(a,mid,depth-1,spread*.56,r,pts);route(mid,b,depth-1,spread*.56,r,pts);return pts;}
 function build(i,n){const r=rand(0x187f00+n*2777+i*19),anchor=(i===2?[295,430,567,156]:[510,744,215,580])[(n-1)%4],y=i===2?327:178;
  const a=[anchor+(r()-.5)*25,y-16],b=[anchor+(r()-.5)*95,i===2?506:386],trunk=route(a,b,6,56,r);trunk.push(b);
  const forks=[];for(let j=1;j<=4;j++){const v=trunk[10+j*10],side=j%2?1:-1,end=[v[0]+side*(19+r()*40),v[1]+18+r()*53];const p=route(v,end,4,27,r);p.push(end);forks.push(p)}return {trunk,forks};}
 const stroke=(g,p)=>{g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length;i++)g.lineTo(...p[i]);g.stroke()};
 function paintBolt(g,strike,age){if(!strike||age<0||age>1.17)return 0;const energy=age<.08?age/.08:Math.exp(-(age-.08)*3.9)*(.84+.16*Math.cos(age*36)**2);
  g.save();g.globalCompositeOperation='screen';const fog=g.createRadialGradient(strike.trunk[0][0],strike.trunk[0][1]+50,0,strike.trunk[0][0],strike.trunk[0][1]+50,180);
  fog.addColorStop(0,`rgba(116,188,255,${energy*.28})`);fog.addColorStop(1,'rgba(116,188,255,0)');g.fillStyle=fog;g.fillRect(0,0,W,H);
  g.lineJoin='round';g.lineCap='round';g.strokeStyle=`rgba(89,159,255,${energy*.42})`;g.lineWidth=7;stroke(g,strike.trunk);g.lineWidth=3.5;for(const p of strike.forks)stroke(g,p);
  g.strokeStyle=`rgba(219,244,255,${energy*.96})`;g.lineWidth=2;stroke(g,strike.trunk);g.strokeStyle=`rgba(174,217,255,${energy*.73})`;g.lineWidth=.9;for(const p of strike.forks)stroke(g,p);g.restore();return energy;}
 function paintRain(g,t,light){g.save();g.lineCap='round';for(const [x,y,z,fade] of drops){const px=((x*1180+(-30-18*z)*t)%1180+1180)%1180-78,py=((y*840+(168+124*z)*t)%840+840)%840-80;
  const len=8+z*13;g.strokeStyle=`rgba(196,221,238,${(.08+.08*fade)*(1+.65*light)})`;g.lineWidth=.6+z*.55;g.beginPath();g.moveTo(px,py);g.lineTo(px-len*.29,py+len);g.stroke()}g.restore()}
 function mount(panels,app){
  const layers=new Map([2,3].map(i=>{const c=canvas();c.className='tf-r187-weather';c.setAttribute('aria-hidden','true');c.dataset.weatherFloor=''+i;panels[i].insertBefore(c,panels[i].children[1]);return[i,{c,g:context(c),count:0,phase:'',next:0,flash:-10,strike:null,frames:0}]}));
  const scratch=canvas(),sg=context(scratch);let raf=0,active=-1,t0=0,last=0,dead=false,loaded=false;
  const dry=()=>{const p=app.dataset.r86Weather;if(p)return p==='stabile';const s=window.VolteraEconomia?.snapshot?.();return s?.arenaTrialPhase?s.boss===true:(app.dataset.boss==='true'||app.dataset.dialoghi==='dopo')};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function display(at){if(dead||active<2||document.hidden||!loaded)return;const i=active,l=layers.get(i),{c,g}=l;if(at-last<rate){raf=requestAnimationFrame(display);return}last=at;
   const t=(at-t0)/1000,phase=dry()?'stabile':'instabile';if(l.phase!==phase){l.phase=phase;l.next=t+(phase==='stabile'?2.4:1.8);l.flash=-10;l.strike=null;if(i===3){const plate=panels[i].querySelector('img.tf-backdrop');if(plate)plate.src=assets[phase==='instabile'?'r188-vetta-storm-wet':'r187-floor-3'].src}}
   if(t>=l.next){l.count++;l.strike=build(i,l.count);l.flash=t;l.next=t+(phase==='stabile'?[9.2,12.4,8.6,11.3]:[6.1,8.2,5.4,7.6])[(l.count-1)%4]}
   const movement=reduced.matches?0:Math.sin(t*.15)*95;clear(g);clear(sg);sg.drawImage(assets['r187-cielo'],-170+movement,(i===3?65:205)+Math.sin(t*.09)*9,1330,880);
   let flash=0;if(i===2){flash=paintBolt(sg,l.strike,t-l.flash);mask(sg,assets[`r187-${i}-sky`]);g.drawImage(scratch,0,0,W,H)}else{mask(sg,assets['r187-3-sky']);g.drawImage(scratch,0,0,W,H);clear(sg);flash=paintBolt(sg,l.strike,t-l.flash);mask(sg,assets['r187-3-glass']);g.drawImage(scratch,0,0,W,H)}
   if(phase==='instabile'&&!reduced.matches){clear(sg);paintRain(sg,t,flash);mask(sg,assets[`r187-${i}-glass`]);g.drawImage(scratch,0,0,W,H)}
   c.dataset.weatherPhase=phase;c.dataset.raining=String(phase==='instabile'&&!reduced.matches);c.dataset.cloudX=movement.toFixed(2);c.dataset.strikes=String(l.count);c.dataset.flash=flash.toFixed(3);c.dataset.frames=String(++l.frames);c.dataset.ready='true';raf=requestAnimationFrame(display);
  }
  function stop(){cancelAnimationFrame(raf);raf=0;active=-1}
  function show(i){if(dead)return;if(active===i&&raf)return;stop();if(i<2||document.hidden)return;active=i;t0=performance.now();last=0;const l=layers.get(i);l.phase='';l.flash=-10;l.strike=null;if(loaded)raf=requestAnimationFrame(display)}
  ready.then(ok=>{if(dead||!ok)return;loaded=true;if(active>=2&&!document.hidden)raf=requestAnimationFrame(display)});
  return{show,stop,close(){dead=true;stop();clear(sg);for(const l of layers.values())clear(l.g)}};
 }
 return Object.freeze({mount});
})();

let session=null;
const create=(name,cls,value)=>{
 const n=document.createElement(name);n.className=cls||'';if(value)n.textContent=value;return n;
};
const button=(cls,label,text)=>{
 const b=create('button',cls,text);b.type='button';b.setAttribute('aria-label',label);return b;
};
const art=(name,cls,alt='')=>Object.assign(create('img',cls),{src:src(name),alt,decoding:'sync',draggable:false});
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const towerTrialKey='eclissi.collaudo.fulmine.torre-custodi-v1';
// R200: visual route replay is separate from victories and chest ownership.
const readerMotionKey='eclissi.collaudo.fulmine.torre-reader-motion-r220';
function readerMotionSeen(){if(window.__eclissiStageStorage!==true)return false;try{return localStorage.getItem(readerMotionKey)==='1'}catch{return false}}
function markReaderMotionSeen(){if(window.__eclissiStageStorage===true)try{localStorage.setItem(readerMotionKey,'1')}catch{}}
function towerTrialWins(){
 if(window.__eclissiStageStorage!==true)return [];
 try{const raw=JSON.parse(localStorage.getItem(towerTrialKey)||'[]'),wins=[];if(Array.isArray(raw))for(let i=0;i<3&&raw.includes(i);i++)wins.push(i);return wins;}catch{return [];}
}
function saveTowerTrialWin(i){
 if(window.__eclissiStageStorage!==true)return;
 const wins=towerTrialWins();if(wins.length!==i)return;
 try{localStorage.setItem(towerTrialKey,JSON.stringify([...wins,i]));}catch{}
}

function open({onClose}={}){
 if(session?.isConnected)return false;
 const approvedTowerTrial=window.__eclissiStageStorage===true,trialWins=towerTrialWins();
 const readerNeedsReplay=approvedTowerTrial&&trialWins.includes(0)&&!readerMotionSeen();
 const el=create('dialog','tf-room');el.setAttribute('aria-label','Torre d’osservazione di Fulmine');
 session=el;

 function allineaHudStanza(){
 const observers=[], contexts=[window];let target=null,raf=0,stopped=false;
 const update=()=>{
  if(stopped)return;
  try{
   let scope=window, dy=0, frame;
   for(let depth=0;depth<5;depth++){
    frame=scope.frameElement;if(!frame)break;
    dy+=frame.getBoundingClientRect().top+frame.clientTop;
    const hud=frame.ownerDocument.querySelector('.pull-home-hud .helios-thread');
    scope=scope.parent;
    if(hud){
      if(!target){target=frame;target.dataset.internoImmersivo='torre';
       const obs=new ResizeObserver(refresh);obs.observe(hud);obs.observe(frame);observers.push(obs);
       const change=new MutationObserver(refresh);if(frame.parentElement)change.observe(frame.parentElement,{attributes:true,attributeFilter:['data-inside','style','hidden']});observers.push(change);}
      el.style.setProperty('--stage-control-offset',Math.max(0,Math.ceil(hud.getBoundingClientRect().bottom-dy))+'px');return;
    }
   }
  }catch{}
 };
 const refresh=()=>{update();cancelAnimationFrame(raf);raf=requestAnimationFrame(update);};
 try{let scope=window;while(scope!==scope.parent&&contexts.length<5){scope=scope.parent;contexts.push(scope);}}catch{}
 for(const scope of contexts)try{scope.addEventListener('resize',refresh);scope.visualViewport?.addEventListener('resize',refresh);}catch{}
 refresh();
 return ()=>{stopped=true;cancelAnimationFrame(raf);for(const ob of observers)ob.disconnect();
  for(const scope of contexts)try{scope.removeEventListener('resize',refresh);scope.visualViewport?.removeEventListener('resize',refresh);}catch{}
  if(target?.dataset.internoImmersivo==='torre')delete target.dataset.internoImmersivo;
 };
}
 let libera=()=>{};
 const world=create('div','tf-world');
 const plate=create('div','tf-plate');
 world.append(plate);el.append(world);
 const floors=rooms.map((room,i)=>{
  const panel=create('section','tf-floor');panel.hidden=i!==0;panel.dataset.piano=String(i);
  panel.append(art(room.art,'tf-backdrop'));
  const actor=button('tf-presenza','Parla: '+room.keeper);
  const fallback=art(poses[i][i===3||(trialWins.includes(i)&&!(i===0&&readerNeedsReplay))?1:0],'tf-presidio-posa');
  const actorCanvas=create('canvas','tf-r80-frame'),reflectCanvas=create('canvas','tf-r80-reflect');actorCanvas.width=reflectCanvas.width=384;actorCanvas.height=reflectCanvas.height=480; // R118 native 2x raster, exact same CSS footprint
  actor.dataset.azione=[
   'Presidia in piedi il passaggio per la scala',
   'Legge il tester accanto al condotto',
   'Controlla il segnale alla finestra',
   'Osserva il panorama dalla finestra'
  ][i];
  actor.setAttribute('aria-expanded','false');
  fallback.addEventListener('error',()=>{if(fallback.src.includes('/r191-')||fallback.src.includes('/r193-'))return});
  actor.append(reflectCanvas,fallback,actorCanvas);
  actor.addEventListener('click',()=>{if(!inOptic&&!ended&&!walking&&i===floor)setSpeech(!speechOpen);});
  // The R67 painted civilian is the visible resident on every floor; no old astronaut atlas.
  panel.append(actor);
  for(const [way,outline] of Object.entries(stairZones[i])){
   const delta=way==='up'?1:-1;
   const hit=button('tf-stair tf-stair-'+way,(delta>0?'Sali: ':'Scendi: ')+rooms[i+delta].floor);
   const xs=outline.map(([x])=>x),ys=outline.map(([,y])=>y);
   const left=Math.min(...xs),top=Math.min(...ys),width=Math.max(...xs)-left,height=Math.max(...ys)-top;
   Object.assign(hit.style,{left:left+'%',top:top+'%',width:width+'%',height:height+'%',
    clipPath:'polygon('+outline.map(([x,y])=>((x-left)*100/width)+'% '+((y-top)*100/height)+'%').join(',')+')'});
   hit.addEventListener('click',()=>{if(walking)return;if(delta>0&&i<3&&trialState[i]!=='done'){setSpeech(true);return;}render(i+delta);});panel.append(hit);
  }
  plate.append(panel);
  return panel;
 });
 const weather=R187Weather.mount(floors,app);
 // Physical rooftop chest: a separate story collectible (not a lock-house key).
 const chest=button('tf-baule-vetta','Apri il forziere dei protettori');
 chest.append(art('baule-vetta-r71',''));
 const chestCanvas=create('canvas','tf-r73-chest-canvas');chestCanvas.width=650;chestCanvas.height=650;chestCanvas.hidden=true;chest.append(chestCanvas);
 chest.setAttribute('aria-expanded','false');
 floors[3].append(chest);
 // R74 physical loot — each object is a real independently claimed inventory item.
 const inspect={hidden:true}; // preserved Escape routing: no reward menu.
 function closeChest(){/* the open rigid chest and its remaining physical prizes persist in this room */}
 const chestParts={};
 for(const n of ['base','lid-closed','lid-open','cavity']){
   const im=new Image();im.src=src('r73-chest-'+n);chestParts[n]=im;
 }
 const chestReady=Promise.all(Object.values(chestParts).map(im=>im.decode()));
 const rewardSpecs=[
   {kind:'fragment',title:'Gemma di Fulmine',url:new URL('../../r127-gems/fulmine.webp',base).href,x:64.5,y:52.4},
   {kind:'clue',title:'Indizio 1 · 🌪️ Vento',url:window.EclissiAnelloCripta?.clueArt('fulmine')||src('r73-clue'),x:77.2,y:52.4}
 ];
 const rewardNodes=new Map();
 const hasReward=(kind)=>{
   const state=window.EclissiAnelloCripta?.read();
   return kind==='fragment'?state?.fragments?.fulmine===true:state?.clues?.['anello-indizio-fulmine']===true;
 };
 const chestOpenKey='eclissi.collaudo.fulmine.torre-forziere-v1';
 function readChestOpened(){
  try{return localStorage.getItem(chestOpenKey)==='true'||rewardSpecs.some(v=>hasReward(v.kind));}catch{return rewardSpecs.some(v=>hasReward(v.kind));}
 }
 function markChestOpened(){try{localStorage.setItem(chestOpenKey,'true');}catch{}}
 function restoreOpenedChest(){
  if(!chestOpened||chestPainted||chestBusy||floor!==3||ended||inOptic)return;
  chestBusy=true;chestReady.then(()=>{
   chestBusy=false;if(ended||inOptic||floor!==3)return;
   chest.querySelector('img').hidden=true;chestCanvas.hidden=false;R74Chest.draw(chestCanvas,chestParts,1);chestPainted=true;
   chest.setAttribute('aria-expanded','true');showRewards();
  }).catch(()=>{chestBusy=false;});
 }
 function showRewards(){
   if(ended||inOptic||floor!==3)return;
   chest.setAttribute('aria-expanded','true');
   for(const spec of rewardSpecs){
    if(hasReward(spec.kind)||rewardNodes.has(spec.kind))continue;window.EclissiRewardFx?.towerReveal();
    const gift=button('tf-r74-reward','Raccogli '+spec.title);
    gift.dataset.kind=spec.kind;gift.disabled=true;
    const icon=create('img','tf-r74-reward-icon');icon.src=spec.url;icon.alt='';icon.draggable=false;
    const caption=create('span','tf-r74-reward-caption',spec.title);
    gift.append(icon,caption);gift.style.left=spec.x+'%';gift.style.top=spec.y+'%';floors[3].append(gift);rewardNodes.set(spec.kind,gift);
    // Physically lift the icons from inside the now-open chest. Keep the
    // chest's exact ground footprint fixed. No receipt modal or auto-claim.
    const plateRect=plate.getBoundingClientRect();
    const sx=(72.8-spec.x)/100*plateRect.width,sy=(64.2-spec.y)/100*plateRect.height;
    const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?200:660;
    const rise=gift.animate([
     {transform:'translate(-50%,-50%) translate('+sx+'px,'+sy+'px) scale(.22)',opacity:0,offset:0},
     {transform:'translate(-50%,-50%) translate('+sx*.60+'px,'+sy*.27+'px) scale(.66)',opacity:1,offset:.58},
     {transform:'translate(-50%,-50%) scale(1)',opacity:1,offset:1}
    ],{duration,delay:spec.kind==='clue'?120:0,fill:'both',easing:'cubic-bezier(.22,.62,.34,1)'});
    rise.finished.catch(()=>{}).then(()=>{if(gift.isConnected)gift.disabled=false;});
    gift.addEventListener('click',()=>{
     if(gift.disabled||ended||inOptic||floor!==3)return;
     // Claim ONLY the item physically touched. A second touch or re-entry
     // reads the real state and cannot grant it twice.
     gift.disabled=true;
     if(hasReward(spec.kind)){gift.remove();rewardNodes.delete(spec.kind);return;}
     const receipt=window.EclissiAnelloCripta?.collectPart('fulmine',spec.kind);
     if(!receipt?.first){gift.disabled=false;return;}
     if(!window.EclissiRewardFx?.pickup(icon,'inventory'))window.EclissiRewardFx?.towerFlight();gift.remove();rewardNodes.delete(spec.kind);
     if(rewardSpecs.every(v=>hasReward(v.kind))){chest.setAttribute('aria-label','Forziere dei protettori · svuotato');chest.setAttribute('aria-disabled','true');chest.tabIndex=-1;chest.style.pointerEvents='none';chest.style.opacity='1';if(!afterShown.has(3)){afterShown.add(3);roofDoneTimer=setTimeout(()=>{if(!ended&&!inOptic&&floor===3)setSpeech(true);},1250);}}
    });
   }
   if(rewardSpecs.every(v=>hasReward(v.kind))){chest.setAttribute('aria-label','Forziere dei protettori · svuotato');chest.setAttribute('aria-disabled','true');chest.tabIndex=-1;chest.style.pointerEvents='none';chest.style.opacity='1';}
 }
 chest.addEventListener('click',async()=>{
   if(ended||inOptic||floor!==3||chestBusy||rewardSpecs.every(v=>hasReward(v.kind)))return;
   setSpeech(false);if(chestOpened){if(chestPainted)showRewards();else restoreOpenedChest();return;}
   chestBusy=true;await chestReady.catch(()=>{});if(ended||inOptic||floor!==3){chestBusy=false;return;}
   const old=chest.querySelector('img');let t0=performance.now();
   function step(t){
     if(ended||inOptic||floor!==3){chestBusy=false;return;}
     const p=clamp((t-t0)/1250,0,1),q=p*p*(3-2*p);
     if(p>.015){const firstLid=chestCanvas.hidden;chestCanvas.hidden=false;old.hidden=true;R74Chest.draw(chestCanvas,chestParts,q);if(firstLid)window.__eclissiR84HFL?.contact(chestCanvas,'tower-lid');}
     if(p<1)chestRAF=requestAnimationFrame(step);
     else{chestOpened=true;chestPainted=true;markChestOpened();chestBusy=false;showRewards();}
   }
   chestRAF=requestAnimationFrame(step);
 });
 const stamp=create('div','tf-stamp');
 const tower=create('span','','Torre d’osservazione');
 const title=create('h2','',rooms[0].floor);title.tabIndex=-1;
 stamp.append(tower,title);el.append(stamp);
 const speech=create('section','fa-speech tf-vignetta');speech.setAttribute('aria-label','Dialogo della Torre');
 const speaker=create('h3','');
 const quote=create('p','fa-quote');quote.setAttribute('aria-live','polite');
 const portrait=art(rooms[0].portrait,'fa-speech-portrait');
 const copy=create('div','fa-speech-copy'), next=button('fa-speech-next tf-avanti jade-key','Continua','Continua');
 next.addEventListener('click',()=>{if(floor<3&&trialState[floor]==='guard')challengeGuard(floor);else setSpeech(false);});
 const replay=button('fa-speech-next tf-riprova-reader jade-key','Riprova movimento del custode','Riprova movimento');replay.hidden=true;
 replay.addEventListener('click',()=>{if(!approvedTowerTrial||floor!==0||walking||trialState[0]!=='done')return;setSpeech(false);stopActivity();afterShown.delete(0);trialState[0]='guard';syncCustode();resumeActivity();setSpeech(true);});
 copy.append(speaker,quote,next,replay);speech.append(portrait,copy);el.append(speech);
 const listen=button('tf-listen jade-key','Mostra o nascondi la vignetta','❞');
 listen.setAttribute('aria-expanded','true');
 const sight=button('tf-sight','Usa il binocolo');
 sight.append(create('span','tf-sight-label','Guarda nel binocolo'));
 const leave=button('tf-exit jade-key','Torna a Città Fulmine');
 leave.title='Torna a Città Fulmine';
 leave.innerHTML='<svg viewBox="0 0 40 46" aria-hidden="true" focusable="false"><g stroke-linejoin="round"><path d="M5 43V6l14-3v37" fill="none" stroke="#342e27" stroke-width="4"/><path d="M5 42V6l14-3v36" fill="none" stroke="#d3b28a" stroke-width="2"/><path d="M29 22H13m6-6-7 6 7 6" fill="none" stroke="#352d26" stroke-width="5"/><path d="M29 22H13m6-6-7 6 7 6" fill="none" stroke="#fff0c9" stroke-width="2.4"/></g></svg>';
 el.append(listen,sight,leave);
 const optic=create('section','tf-optic');optic.hidden=true;optic.setAttribute('aria-label','Binocolo puntato verso il retro della Cripta');
 const view=create('div','tf-view');view.tabIndex=0;
 view.setAttribute('role','group');view.setAttribute('aria-label','Retro della Cripta. Trascina per inquadrare, avvicina due dita per cambiare ingrandimento o usa le frecce e i tasti più e meno.');
 const rear=art('cripta-retro','tf-rear','La Cripta, vista da dietro');view.append(rear);
 const plus=button('tf-zoom tf-plus jade-key','Avvicina','+');
 const minus=button('tf-zoom tf-minus jade-key','Allontana','−');
 const backSight=button('tf-way tf-back-sight jade-key','Torna alla vetta','‹  Vetta');
 const caption=create('p','tf-optic-caption','Retro della Cripta');
 optic.append(view,caption,plus,minus,backSight);el.append(optic);
 let floor=0,speechOpen=true,inOptic=false,ended=false,x=0,y=0,z=1.12;
 // R198: explicit user-approved local collaudo; guards block the stairs until the visual trial is won. No campaign battle writes.
 const trialState=[0,1,2].map(i=>trialWins.includes(i)&&!(i===0&&readerNeedsReplay)?'done':'guard').concat('done');
  const afterShown=new Set();let roofDoneTimer=0;
 // R80: purpose-built, true 3D-derived motion, each resident uses a different
 // real rig. All coordinates refer to the unchanged 1024×1536 tower plates.
 const R80={"reader":{"guard":{"count":3,"w":384,"h":480,"cols":4,"rows":1,"duration":6.0,"holds":[6000,0,0]},"route":{"count":33,"w":384,"h":480,"cols":6,"rows":6,"duration":1.7777777777777777,"fps":18,"turnN":7,"walkN":16,"endN":8,"setupN":2,"path":[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.005402567094515753,0.08794632438739791,0.11679113185530922,0.18115519253208867,0.29602100350058347,0.42813302217036175,0.45484247374562436,0.5421703617269545,0.6389381563593933,0.740291715285881,0.8070011668611435,0.8865927654609103,0.9496266044340724,1,1,1,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],"pathX":[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.005402567094515753,0.08794632438739791,0.11679113185530922,0.18115519253208867,0.29602100350058347,0.42813302217036175,0.45484247374562436,0.5421703617269545,0.6389381563593933,0.740291715285881,0.8070011668611435,0.8865927654609103,0.9496266044340724,1,1,1,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],"rootPixels":[0.0,0.0,0.0,0.0,0.0,0.0,0.0,1.12,18.29,24.29,37.68,61.57,89.05,94.61,112.77,132.9,153.98,167.86,184.41,197.52,208,208,208,208.0,208.0,208.0,208.0,208.0,208.0,208.0,208.0,208.0,208.0]},"activity":{"count":9,"w":384,"h":480,"cols":4,"rows":3,"duration":4.2,"holds":[1500,125,125,125,125,125,125,125,1825]}},"tech":{"guard":{"count":3,"w":384,"h":480,"cols":4,"rows":1,"duration":6,"holds":[6000,0,0]},"route":{"count":10,"w":384,"h":480,"cols":4,"rows":3,"duration":0.9,"fps":10,"turnN":2,"walkN":7,"endN":1,"setupN":0,"path":[0.0,0.0,0.08080808080808081,0.20202020202020202,0.41414141414141414,0.7575757575757576,0.9494949494949495,1.0,1.0,1.0],"pathX":[0.0,0.0,0.08080808080808081,0.20202020202020202,0.41414141414141414,0.7575757575757576,0.9494949494949495,1.0,1.0,1.0],"rootPixels":[0,0,8,20,41,75,94,99,99,99]},"activity":{"count":9,"w":384,"h":480,"cols":4,"rows":3,"duration":3.7,"holds":[900,150,150,150,300,160,590,250,1050]}},"window":{"guard":{"count":3,"w":384,"h":480,"cols":4,"rows":1,"duration":6.0,"holds":[6000,0,0]},"route":{"count":15,"w":384,"h":480,"cols":4,"rows":4,"duration":1.4,"fps":10,"turnN":4,"walkN":9,"endN":2,"setupN":0,"path":[0.0,0.0,0.0,0.0,0.0,0.20689655172413793,0.2413793103448276,0.25862068965517243,0.5517241379310345,0.7327586206896551,0.853448275862069,0.9827586206896551,1.0,1.0,1.0],"pathX":[0.0,0.0,0.0,0.0,0.0,0.20689655172413793,0.2413793103448276,0.25862068965517243,0.5517241379310345,0.7327586206896551,0.853448275862069,0.9827586206896551,1.0,1.0,1.0],"rootPixels":[0,0,0,0,0,24,28,30,64,85,99,114,116,116,116]},"activity":{"count":4,"w":384,"h":480,"cols":4,"rows":1,"duration":6.2,"holds":[2100,700,1400,2000]}},"roof":{"activity":{"count":10,"duration":7.46,"w":384,"h":480,"cols":4,"rows":3,"holds":[1800,120,600,120,900,120,1100,600,700,1400]}}};
 const R128={"reader":{"guard":{"count":3,"cols":4,"rows":1,"x":0,"y":0,"w":384,"h":480,"canvasW":384,"canvasH":480,"contact":[[51.04,-1.62,40.73],[51.04,-1.62,40.73],[51.04,-1.62,40.73]]},"route":{"count":33,"cols":6,"rows":6,"w":384,"h":480,"contact":[[51.04,-1.6,34.9],[46.09,-1.6,39.58],[46.88,-1.6,38.02],[44.79,-1.6,34.9],[48.7,-1.6,46.88],[46.74,-1.6,36.2],[47.01,-1.6,31.51],[48.18,-1.6,28],[54.04,-1.6,28],[52.73,-1.6,28],[47.79,-1.6,41.93],[49.61,-1.6,37.76],[44.79,-1.6,59.38],[44.66,-1.6,58.07],[45.96,-1.6,59.11],[43.62,-1.6,47.14],[35.03,-1.6,28],[39.97,-1.6,28],[48.05,-1.6,28],[49.22,-1.6,28],[48.05,-1.6,28],[50.78,-1.6,28],[47.14,-1.6,28],[48.7,-1.6,28],[48.57,-1.6,28],[49.35,-1.6,29.43],[52.6,-1.6,38.54],[51.04,-1.6,38.02],[44.79,-1.6,48.96],[46.22,-1.6,42.97],[51.04,-1.6,34.9],[51.17,-1.6,35.68],[51.17,-1.6,34.64]],"x":0,"y":0,"canvasW":384,"canvasH":480},"activity":{"count":9,"cols":4,"rows":3,"x":0,"y":0,"w":384,"h":480,"canvasW":384,"canvasH":480,"contact":[[51.17,-1.62,40.47],[51.17,-1.62,40.47],[51.04,-1.62,40.73],[50.91,-1.62,40.47],[51.17,-1.62,40.47],[51.04,-1.62,40.73],[50.91,-1.62,40.47],[51.04,-1.62,40.21],[51.04,-1.62,40.73]]}},"tech":{"guard":{"count":3,"cols":4,"rows":1,"x":0,"y":0,"w":384,"h":480,"canvasW":384,"canvasH":480,"contact":[[47.79,-1.83,30.57],[47.79,-1.83,30.57],[47.79,-1.83,30.57]]},"route":{"count":10,"cols":4,"rows":3,"x":0,"y":0,"w":384,"h":480,"canvasW":384,"canvasH":480,"contact":[[47.79,-1.83,30.57],[48.18,-1.62,30.83],[53.12,-1.62,24.58],[44.66,-1.62,47.76],[45.05,-1.62,58.44],[48.18,-1.42,45.94],[46.09,-1.62,31.88],[48.83,-1.62,32.14],[48.7,-1.62,30.83],[48.83,-1.62,32.14]]},"activity":{"count":9,"cols":4,"rows":3,"x":0,"y":0,"w":384,"h":480,"canvasW":384,"canvasH":480,"contact":[[48.83,-1.62,32.14],[49.09,-1.62,32.14],[49.09,-1.62,32.14],[48.96,-1.62,31.88],[48.96,-1.62,31.88],[49.09,-1.62,32.14],[48.83,-1.42,32.14],[49.09,-1.62,32.14],[49.09,-1.62,32.14]]}},"window":{"guard":{"count":3,"cols":4,"rows":1,"x":0,"y":0,"w":384,"h":480,"canvasW":384,"canvasH":480,"contact":[[50.91,-1.62,43.07],[50.91,-1.62,43.07],[50.91,-1.62,43.07]]},"route":{"count":15,"cols":4,"rows":4,"x":0,"y":0,"w":384,"h":480,"canvasW":384,"canvasH":480,"contact":[[50.91,-1.62,43.07],[50.78,-1.62,42.81],[48.7,-1.62,40.73],[49.09,-1.62,32.14],[48.44,-1.62,30.31],[55.73,-1.62,28.23],[57.16,-1.62,27.45],[41.28,-1.62,60.26],[47.14,-1.62,55.31],[46.35,-1.62,43.33],[45.7,-1.83,33.18],[50.26,-1.62,32.92],[47.92,-1.83,30.31],[48.57,-1.62,40.99],[48.57,-1.83,40.99]]},"activity":{"count":4,"cols":4,"rows":1,"x":0,"y":0,"w":384,"h":480,"canvasW":384,"canvasH":480,"contact":[[48.57,-1.83,40.99],[48.7,-1.62,40.73],[48.7,-1.62,40.73],[48.57,-1.83,40.99]]}},"roof":{"activity":{"count":10,"cols":4,"rows":3,"x":0,"y":0,"w":384,"h":480,"canvasW":384,"canvasH":480,"contact":[[48.57,-1.62,37.34],[48.57,-1.62,37.34],[48.57,-1.62,36.82],[48.57,-1.83,37.34],[48.44,-1.83,37.08],[48.57,-1.83,36.82],[48.57,-1.62,36.82],[48.7,-1.62,37.08],[48.7,-1.62,36.56],[48.57,-1.62,37.34]]}}};
 const R220={"route":{"count":189,"w":256,"h":480,"cols":8,"rows":4,"x":64,"y":0,"canvasW":384,"canvasH":480,"chunk":32,"sheets":6,"contact":[[56.77,-1.62,28.0],[56.9,-1.62,28.0],[56.9,-1.62,28.0],[56.9,-1.62,28.0],[56.9,-1.62,28.0],[57.16,-1.62,28.0],[57.16,-1.62,28.0],[57.29,-1.62,28.0],[57.42,-1.62,28.0],[57.42,-1.62,28.0],[57.55,-1.62,28.0],[57.68,-1.62,28.0],[57.68,-1.62,28.0],[57.94,-1.62,28.0],[57.94,-1.62,28.0],[58.07,-1.62,28.0],[58.33,-1.62,28.0],[58.33,-1.62,28.0],[58.59,-1.62,28.0],[58.59,-1.62,28.0],[58.2,-1.62,28.0],[58.2,-1.62,28.0],[58.59,-1.62,28.0],[58.46,-1.62,28.0],[58.59,-1.62,28.0],[57.81,-1.62,28.0],[58.33,-1.62,28.0],[58.46,-1.62,28.0],[58.72,-1.62,28.0],[58.85,-1.62,28.0],[58.59,-1.62,28.0],[58.72,-1.62,28.0],[58.72,-1.62,28.0],[50.39,-1.62,28.91],[50.26,-1.62,28.12],[50.13,-1.62,28.0],[50.0,-1.62,28.0],[49.87,-1.62,28.0],[49.74,-1.62,28.0],[49.61,-1.62,28.0],[49.09,-1.62,28.0],[48.83,-1.62,28.0],[48.57,-1.62,28.0],[48.18,-1.62,28.0],[47.79,-1.62,28.0],[47.27,-1.62,28.0],[47.79,-1.62,28.0],[47.66,-1.62,28.0],[47.01,-1.62,28.0],[45.83,-1.62,28.0],[44.4,-1.62,28.0],[43.1,-1.62,28.0],[41.67,-1.62,28.0],[41.02,-1.62,28.0],[40.36,-1.62,28.0],[39.84,-1.62,28.0],[39.58,-1.62,28.0],[39.97,-1.62,28.0],[39.58,-1.62,28.0],[39.32,-1.62,28.12],[39.06,-1.62,28.12],[39.06,-1.62,29.17],[39.06,-1.62,29.17],[39.06,-1.62,28.65],[39.32,-1.62,28.12],[39.45,-1.62,28.0],[39.32,-1.62,28.0],[36.2,-1.62,28.0],[36.85,-1.62,28.0],[35.94,-1.62,28.0],[36.07,-1.62,28.0],[36.98,-1.62,28.0],[38.15,-1.62,28.0],[37.5,-1.62,28.0],[38.41,-1.62,28.0],[39.06,-1.62,28.0],[39.71,-1.62,28.0],[40.49,-1.62,28.0],[41.15,-1.62,28.0],[41.93,-1.62,28.0],[42.45,-1.62,28.0],[43.23,-1.62,28.0],[43.62,-1.62,28.0],[44.27,-1.62,28.0],[44.79,-1.62,28.0],[45.18,-1.62,28.0],[45.57,-1.62,28.0],[46.09,-1.62,28.0],[46.35,-1.62,28.0],[46.88,-1.62,28.0],[47.14,-1.62,28.0],[47.53,-1.62,28.0],[47.92,-1.62,28.0],[48.18,-1.62,28.0],[48.44,-1.62,28.0],[48.7,-1.62,28.0],[49.22,-1.62,28.0],[49.35,-1.62,28.0],[49.74,-1.62,28.0],[50.0,-1.62,28.0],[50.26,-1.62,28.0],[50.78,-1.62,28.0],[47.79,-1.62,28.0],[47.66,-1.62,28.0],[47.53,-1.62,28.0],[47.79,-1.62,28.0],[48.18,-1.62,28.0],[48.44,-1.62,28.0],[48.57,-1.62,28.0],[48.7,-1.62,28.0],[48.96,-1.62,28.0],[48.83,-1.62,28.0],[49.22,-1.62,28.0],[48.96,-1.62,28.0],[49.35,-1.62,28.0],[49.48,-1.62,28.0],[49.35,-1.62,28.0],[49.35,-1.62,28.0],[49.22,-1.62,28.0],[49.35,-1.62,28.0],[54.17,-1.62,28.0],[54.17,-1.62,28.0],[54.17,-1.62,28.0],[54.43,-1.62,28.0],[54.43,-1.62,28.0],[54.43,-1.62,28.0],[54.43,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0]],"fps":60,"duration":3.1333333333333333,"turnN":0,"walkN":129,"endN":60,"path":[-0.0,0.0013904816948843068,0.0018245194583034986,0.002217918974854771,0.006629952214228877,0.012296249706501845,0.014343711129506878,0.015526282627345395,0.017844867543778408,0.02028667859135532,0.02293228455871543,0.024847390269108226,0.02725005277975446,0.030913444550074113,0.03317978745658215,0.03617994438879384,0.0389247758113783,0.042475848653479864,0.045325097226141677,0.04894848043995425,0.052284615257648326,0.055497549949110214,0.062199247856969384,0.06483957482727401,0.06678969057866438,0.06961223953708089,0.07343467177430864,0.07655409094613773,0.07963388606265227,0.08332033118711207,0.08836123098766512,0.09200969036624168,0.09557794873992821,0.10024315929748077,0.10383786652376552,0.10789673355983136,0.11332555605680224,0.11776461861555122,0.12193144689964792,0.12670700929960532,0.12670700929960532,0.13052239977826868,0.13678936614881726,0.14249693157831733,0.14978452014468435,0.15509636883425904,0.16275720961191018,0.17074208087565415,0.17506436466384398,0.18427010523024948,0.1916870849493048,0.19795095859286582,0.20662843166989744,0.21580149706486848,0.22528212440691012,0.23535810633779117,0.245721546561577,0.257118917923443,0.26829414047041156,0.2805726195348175,0.2930941237856603,0.3076108474495825,0.3183716427227247,0.3255517102670648,0.34882940692169534,0.3668730745847354,0.38262321863615695,0.4006980308958337,0.4212418497681472,0.44022509624872885,0.46084140334777357,0.4799282886885779,0.4997039192214039,0.5195434452151687,0.5394070475777208,0.5597522121440272,0.5790751858610971,0.598747185660235,0.6171367883036626,0.635598877780701,0.6534197748328323,0.67031508556736,0.6862981199713863,0.7007416535081505,0.7156588884514822,0.7286057932942428,0.7418744616681456,0.7527746870346967,0.764964338371114,0.7755918696462551,0.7850749504907581,0.7950379656344508,0.804313789713359,0.8141069328800862,0.8228981927406983,0.8312375453423033,0.8407097293887478,0.849610814637421,0.8576876389783743,0.8665295299665352,0.8750784786438695,0.8843675467253188,0.893059847710074,0.9018627768394196,0.910534836715476,0.9181379706206837,0.9248334603202703,0.9313411822521576,0.935566182130399,0.9408149208466774,0.9450064168791136,0.9497869139432351,0.9546671212684331,0.9591679236666981,0.9634373378442841,0.9685084161125704,0.972056388565523,0.9756690303577215,0.978607766939331,0.9818721386493917,0.984294339207376,0.986987637486064,0.98775581885995,0.9914596106535718,0.9934704508919926,0.9947645124114924,0.9963141181605008,0.9982338044503238,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],"pathX":[-0.0,0.0013904816948843068,0.0018245194583034986,0.002217918974854771,0.006629952214228877,0.012296249706501845,0.014343711129506878,0.015526282627345395,0.017844867543778408,0.02028667859135532,0.02293228455871543,0.024847390269108226,0.02725005277975446,0.030913444550074113,0.03317978745658215,0.03617994438879384,0.0389247758113783,0.042475848653479864,0.045325097226141677,0.04894848043995425,0.052284615257648326,0.055497549949110214,0.062199247856969384,0.06483957482727401,0.06678969057866438,0.06961223953708089,0.07343467177430864,0.07655409094613773,0.07963388606265227,0.08332033118711207,0.08836123098766512,0.09200969036624168,0.09557794873992821,0.10024315929748077,0.10383786652376552,0.10789673355983136,0.11332555605680224,0.11776461861555122,0.12193144689964792,0.12670700929960532,0.12670700929960532,0.13052239977826868,0.13678936614881726,0.14249693157831733,0.14978452014468435,0.15509636883425904,0.16275720961191018,0.17074208087565415,0.17506436466384398,0.18427010523024948,0.1916870849493048,0.19795095859286582,0.20662843166989744,0.21580149706486848,0.22528212440691012,0.23535810633779117,0.245721546561577,0.257118917923443,0.26829414047041156,0.2805726195348175,0.2930941237856603,0.3076108474495825,0.3183716427227247,0.3255517102670648,0.34882940692169534,0.3668730745847354,0.38262321863615695,0.4006980308958337,0.4212418497681472,0.44022509624872885,0.46084140334777357,0.4799282886885779,0.4997039192214039,0.5195434452151687,0.5394070475777208,0.5597522121440272,0.5790751858610971,0.598747185660235,0.6171367883036626,0.635598877780701,0.6534197748328323,0.67031508556736,0.6862981199713863,0.7007416535081505,0.7156588884514822,0.7286057932942428,0.7418744616681456,0.7527746870346967,0.764964338371114,0.7755918696462551,0.7850749504907581,0.7950379656344508,0.804313789713359,0.8141069328800862,0.8228981927406983,0.8312375453423033,0.8407097293887478,0.849610814637421,0.8576876389783743,0.8665295299665352,0.8750784786438695,0.8843675467253188,0.893059847710074,0.9018627768394196,0.910534836715476,0.9181379706206837,0.9248334603202703,0.9313411822521576,0.935566182130399,0.9408149208466774,0.9450064168791136,0.9497869139432351,0.9546671212684331,0.9591679236666981,0.9634373378442841,0.9685084161125704,0.972056388565523,0.9756690303577215,0.978607766939331,0.9818721386493917,0.984294339207376,0.986987637486064,0.98775581885995,0.9914596106535718,0.9934704508919926,0.9947645124114924,0.9963141181605008,0.9982338044503238,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0]},"activity":{"count":75,"w":256,"h":480,"cols":8,"rows":4,"x":64,"y":0,"canvasW":384,"canvasH":480,"chunk":32,"sheets":3,"contact":[[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0],[54.56,-1.62,28.0]],"fps":30,"duration":2.466666666666667,"holds":[2400,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336,33.333333333333336]},"guard":{"count":1,"w":256,"h":480,"cols":1,"rows":1,"x":64,"y":0,"canvasW":384,"canvasH":480,"chunk":1,"sheets":1,"contact":[[56.77,-1.62,28.0]],"fps":1,"duration":0.0,"holds":[1000.0]}};
 Object.assign(R80.reader,R220); Object.assign(R128.reader,R220);
 const roles=['reader','tech','window','roof'];
 const R193_POS={"roof":{"x":32,"y":49.5,"height":24,"stepPixels":0},"window":{"x":65,"y":55.5,"height":25,"stepPixels":-116},"tech":{"x":62.2,"y":60,"height":25.5,"stepPixels":-99}};
 const routes=[
   {from:[69.5,85,32.8],to:[48.18,85,32.8]},
   {from:[59,71,27],to:[58.8,55.8,23.5]},
   {from:[64,65,25.8],to:[42,51.8,22]},
   {from:[32,49.5,24],to:[32,49.5,24]}
 ];
 const activityTitles=['Legge il libro, sorregge il dorso e volta le pagine','Controlla il condotto elettrico con il tester e regola il selettore','Osserva il panorama e il segnale dalla finestra','Osserva il panorama dalla finestra'];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const cache=new Map();let clockId=0;
 let walking=false,walkRAF=0,victoryTimer=0,activityRAF=0;
 let chestRAF=0,chestOpened=readChestOpened(),chestBusy=false,chestPainted=false;
 const atlasKey=(i,mode)=>roles[i]+'-'+mode;
 function positionActor(i,q,qx=q){
   const node=floors[i].querySelector('.tf-presenza'),r=routes[i],a=r.from,b=r.to;
   // The hand-painted step faces screen-left and stays on one floor row.
   // Source-space movement is derived from the planted boot, not a second
   // independent path. cqh keeps the foot lock on both phone aspect ratios.
   if(i===0){
     // R199: blocking position is registered to the stair base on the 2:3 room plate.
     // Root displacement is the scaled 0.857 m Mixamo start/stop capture;
     // sprites are indivisible illustrated full-body cels sampled from its projected poses.
     const rootPixels=Math.max(0,Math.min(134.868351656,134.868351656*qx));
     const shift=rootPixels/480*32.8,startX=69.5,groundY=85;
     node.style.setProperty('--feet-x','calc('+startX+'% - '+shift.toFixed(5)+'cqh)');
     node.style.setProperty('--feet-y',groundY+'%');
     node.style.setProperty('--person-h','32.8cqh');
     const panel=floors[i];
     const pct=panel.clientWidth?startX-shift*panel.clientHeight/panel.clientWidth:startX;
     node.dataset.r80FootX=pct.toFixed(3);
     node.dataset.r80FootY=groundY.toFixed(3);node.dataset.r80Scale='32.800';
     node.dataset.r199RootPixels=rootPixels.toFixed(3);
     return;
   }
   // R193: all three residents are 2D cels. Their scale and depth are fixed;
   // any relocation uses the declared signed source-pixel support offsets.
   const pose=R193_POS[roles[i]];
   if(pose){
     const root=(pose.stepPixels||0)*Math.max(0,Math.min(1,qx));
     const shift=root/480*pose.height;
     node.style.setProperty('--feet-x','calc('+pose.x+'% '+(shift<0?'-':'+')+' '+Math.abs(shift).toFixed(5)+'cqh)');
     node.style.setProperty('--feet-y',pose.y+'%');
     node.style.setProperty('--person-h',pose.height+'cqh');
     const panel=floors[i];
     const pct=panel.clientWidth?pose.x+shift*panel.clientHeight/panel.clientWidth:pose.x;
     node.dataset.r80FootX=pct.toFixed(3);
     node.dataset.r80FootY=pose.y.toFixed(3);node.dataset.r80Scale=pose.height.toFixed(3);
     node.dataset.r193RootPixels=root.toFixed(3);
     return;
   }
   const lerp=(i)=>a[i]+(b[i]-a[i])*(i===0?qx:q);
   node.style.setProperty('--feet-x',lerp(0).toFixed(3)+'%');node.style.setProperty('--feet-y',lerp(1).toFixed(3)+'%');node.style.setProperty('--person-h',lerp(2).toFixed(3)+'cqh');
   node.dataset.r80FootX=lerp(0).toFixed(3);node.dataset.r80FootY=lerp(1).toFixed(3);node.dataset.r80Scale=lerp(2).toFixed(3);
 }
 function pruneAtlases(i){
   // Each floor owns its own decoded atlases. Releasing inactive floors keeps
   // mobile memory bounded; the browser can still reuse its HTTP cache.
   const p=roles[i]+'-';for(const [k,v] of cache)if(!k.startsWith(p)&&v.done)cache.delete(k);
 }
 // R189: full-body raster frames rendered from the articulated 3D models.
 function ensureAtlas(i,mode){
   const key=atlasKey(i,mode);let value=cache.get(key);if(value)return value.promise;
   const m=R80[roles[i]][mode],q=R128[roles[i]][mode];
   value={im:null,done:false,promise:null};cache.set(key,value);
   function load(name,check,wait=8500){return new Promise((resolve,reject)=>{
     const im=new Image();im.decoding='async';let done=false;const finish=(error)=>{if(done)return;done=true;clearTimeout(timer);im.onload=im.onerror=null;error?reject(error):resolve(im)};
     const timer=setTimeout(()=>finish(new Error('Atlante in ritardo '+name)),wait);
     im.onload=async()=>{try{if(im.decode)await im.decode();if(check&&!check(im))throw Error('Dimensione atlante '+name);finish()}catch(e){finish(e)}};
     im.onerror=()=>finish(Error('Atlante non disponibile '+name));im.src=src(name);if(im.complete&&im.naturalWidth&&im.onload)im.onload();
   })}
   value.promise=(async()=>{
     const revised=key==='reader-activity'||key==='reader-route',check=v=>v.naturalWidth===q.cols*q.w&&v.naturalHeight===q.rows*q.h;
     try{
       let im;
       if(i===0){
         const sheets=await Promise.all(Array.from({length:q.sheets},(_,j)=>{
           const name='r220-reader-'+mode+'-'+j;return load(name,check,18000).catch(()=>load(name,check,18000));
         }));
         im=sheets[0];im.__r220Sheets=sheets;
       }else{
         const name=(i===0?'r220-':i===3?'r198-':'r193-')+key;im=await load(name,check,12000).catch(()=>load(name,check,12000));
       }
       im.__r191=true;im.__r193=i!==0;im.__r140=true;im.__r131Book=revised;im.__r128=q;value.im=im;value.done=true;return im
     }
     catch(e){cache.delete(key);throw e}
   })();
   return value.promise;
 }
 function queueRoute(i){
   if(i>=3||trialState[i]!=='guard'||ended)return;
   // Decode the walk first, then the job; no image fetch is triggered in a
   // critical stride or at the very moment a page is turned.
   ensureAtlas(i,'route').then(()=>{
     if(!ended&&i===floor&&trialState[i]==='guard')return ensureAtlas(i,'activity');
   }).catch(()=>{});
 }
 function showPoster(i,mode){
   const actor=floors[i].querySelector('.tf-presenza');const img=actor.querySelector('.tf-presidio-posa');const key=atlasKey(i,mode);const p=src((i===0?'r220-':i===3?'r198-':'r193-')+key+'-poster');
   if(img.src!==p)img.src=p;actor.dataset.r80Mode='poster-'+mode;delete actor.dataset.r80Canvas;actor.dataset.frame='0';
 }
 function paintAt(i,mode,im,k){
   const actor=floors[i].querySelector('.tf-presenza');const m=R80[roles[i]][mode];k=Math.max(0,Math.min(m.count-1,k|0));
   if(actor.dataset.r80Mode===mode&&actor.dataset.frame===String(k)&&actor.dataset.r80Canvas==='true')return;
   const cvs=actor.querySelector('.tf-r80-frame'),ref=actor.querySelector('.tf-r80-reflect'),g=cvs.getContext('2d',{alpha:true});
   g.clearRect(0,0,cvs.width,cvs.height);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
   const q=im.__r128;
   // Exactly one indivisible full-body raster; no masking, independent
   // scaling of limbs, head/torso patch or second-body crossfade.
   const sheet=im.__r220Sheets?.[Math.floor(k/q.chunk)]??im,cell=im.__r220Sheets?k%q.chunk:k;
   g.drawImage(sheet,(cell%q.cols)*q.w,Math.floor(cell/q.cols)*q.h,q.w,q.h,q.x,q.y,q.w,q.h);
   actor.dataset.r128Quality=im.__r191?'painted-full-body-2x':'rigged-full-body-2x';
   actor.dataset.r140Quality='contextual-tower-uniform';
   actor.dataset.r189Quality=im.__r191?'painted-2d-cels':'fixed-length-3d-skeleton-render';if(im.__r191){actor.dataset.r191Quality='original-illustrated-full-cels';if(im.__r193)actor.dataset.r193Quality='original-illustrated-full-cels';if(i===3)actor.dataset.r198Roof='rear-three-quarter-window-observer';const c=q.contact?.[k];if(c){actor.style.setProperty('--r190-shadow-x',c[0]+'%');actor.style.setProperty('--r190-shadow-bottom',c[1]+'%');actor.style.setProperty('--r190-shadow-width',c[2]+'%');}}
   actor.dataset.r131Book=im.__r131Book?(im.__r191?'painted-page-turn':'rigged-contact'):'original';
   actor.dataset.r118Detail='single-frame-2x';
   const rg=ref.getContext('2d',{alpha:true});rg.clearRect(0,0,ref.width,ref.height);rg.drawImage(cvs,0,0);
   if(i===0)actor.dataset.r220Rig='blender-cmu-weighted-mesh';else delete actor.dataset.r220Rig;
   actor.dataset.r80Mode=mode;actor.dataset.r80Canvas='true';actor.dataset.frame=String(k);actor.dataset.frameCount=String(m.count);
   actor.dataset.r80Action=mode==='route'?(k<m.turnN?'si gira':k<m.turnN+m.walkN?'cammina':k<m.turnN+m.walkN+m.endN?'si orienta':'raggiunge il compito'):mode==='activity'?activityTitles[i]:'presidia';
   cvs.classList.toggle('tf-r73-activity',mode==='activity');cvs.classList.toggle('tf-r73-walk',mode==='route');
 }
 function stopActivity(){cancelAnimationFrame(activityRAF);activityRAF=0;clockId++;}
 function resumeActivity(){
   stopActivity();if(ended||inOptic||walking||document.hidden)return;
   const i=floor,mode=trialState[i]==='done'?'activity':'guard';if(i===3&&mode!=='activity')return;
   const token=clockId,actor=floors[i].querySelector('.tf-presenza');pruneAtlases(i);
   if(actor.dataset.r80Mode!==mode)showPoster(i,mode);
   ensureAtlas(i,mode).then(im=>{
     if(token!==clockId||ended||inOptic||walking||i!==floor||document.hidden)return;
     const m=R80[roles[i]][mode];let elapsed=0,prev=0;paintAt(i,mode,im,0);
     if(mode==='guard')queueRoute(i);
     const step=t=>{
       if(token!==clockId||ended||inOptic||walking||i!==floor||document.hidden)return;
       // Clamp skipped wall-clock intervals rather than jumping over several
       // poses on a phone resuming from decoding or a background tab.
       if(prev)elapsed+=Math.min(46,t-prev);prev=t;
       let k=0;
       if(!reduced.matches){
         if(m.holds){let tick=elapsed%m.holds.reduce((a,b)=>a+b,0);for(let n=0;n<m.holds.length;n++){if(tick<m.holds[n]){k=n;break;}tick-=m.holds[n];}}
         else k=Math.min(m.count-1,Math.floor(elapsed/1000*24)%(m.count-1));
       }
       paintAt(i,mode,im,k);activityRAF=requestAnimationFrame(step);
     };activityRAF=requestAnimationFrame(step);
   }).catch(()=>{});
 }
 function syncCustode(){
   if(ended)return;
   for(let i=0;i<4;i++){
     const panel=floors[i],actor=panel.querySelector('.tf-presenza');const state=trialState[i],done=state==='done';
     panel.dataset.trialCustode=state;panel.dataset.custodeVinto=String(done);
     if(state!=='walk'){positionActor(i,done?1:0);if(state!=='victory'&&actor.dataset.r80Mode!==(done?'activity':'guard'))showPoster(i,done?'activity':'guard');}
     actor.dataset.azione=done?activityTitles[i]:'Presidia il passaggio della scala';
     actor.setAttribute('aria-label',done?'Parla: '+rooms[i].keeper:'Sfida: '+rooms[i].keeper);
     panel.querySelector('.tf-stair-up')?.setAttribute('aria-label',done?'Sali: '+rooms[i+1].floor:'Sfida il custode prima di salire');
   }
 }
 function settleGuard(i){
   if(i===0||R193_POS[roles[i]])return;
   // The guard loop starts and ends at precisely the same neutral stance as
   // the route. Return along the shortest half of that captured idle loop
   // while the existing victory caption remains visible.
   const actor=floors[i].querySelector('.tf-presenza'),m=R80[roles[i]].guard;let initial=Number(actor.dataset.frame||0);const target=initial<m.count/2?0:m.count-1;
   const token=clockId;ensureAtlas(i,'guard').then(im=>{
     if(token!==clockId||ended||trialState[i]!=='victory')return;let start=0;
     function step(t){if(token!==clockId||ended||trialState[i]!=='victory')return;if(!start)start=t;const u=Math.min(1,(t-start)/620);paintAt(i,'guard',im,Math.round(initial+(target-initial)*u));if(u<1)activityRAF=requestAnimationFrame(step);}
     activityRAF=requestAnimationFrame(step);
   }).catch(()=>{});
 }
 async function beginWalk(i){
   if(ended||i!==floor||trialState[i]!=='victory')return;
   let im,job;try{[im,job]=await Promise.all([ensureAtlas(i,'route'),ensureAtlas(i,'activity')]);}catch{if(!ended&&i===floor){walking=false;trialState[i]='guard';syncCustode();resumeActivity();setSpeech(true);quote.textContent='Il movimento non è ancora caricato. Tocca Sfida per riprovare.';}return;}
   if(ended||i!==floor||trialState[i]!=='victory')return;stopActivity();
   const m=R80[roles[i]].route;trialState[i]='walk';syncCustode();
   let elapsed=0,prev=0;paintAt(i,'route',im,0);positionActor(i,0);
   const step=t=>{
     if(ended||i!==floor){walking=false;return;}
     if(prev)elapsed+=Math.min(46,t-prev);prev=t;
     const f=Math.min(m.count-1,(reduced.matches&&i!==0)?m.count-1:elapsed/1000*(m.fps||24)),k=Math.floor(f),p=f-k;
     const last=Math.min(m.count-1,k+1),a=m.path[k],b=m.path[last],x=m.pathX?.[k]??a,z=m.pathX?.[last]??b;
     // Keep the pivot on the ground until a new full cel is drawn. Moving an
     // old pose between cels would make the planted leg visibly slide.
     if(i===0){positionActor(i,a,x);floors[i].querySelector('.tf-presenza').dataset.r199Route='r220-cmu-weighted-mesh-cel-locked';}
     else if(R193_POS[roles[i]]){positionActor(i,a,x);floors[i].querySelector('.tf-presenza').dataset.r193Route='cel-locked-step';}
     else positionActor(i,a+(b-a)*p,x+(z-x)*p);
     paintAt(i,'route',im,k);
     if(f<m.count-1)walkRAF=requestAnimationFrame(step);
     else{saveTowerTrialWin(i);if(i===0){markReaderMotionSeen();cache.delete('reader-route')}walking=false;trialState[i]='done';positionActor(i,1);paintAt(i,'activity',job,0);syncCustode();resumeActivity();if(!afterShown.has(i)){afterShown.add(i);setSpeech(true);}}
   };walkRAF=requestAnimationFrame(step);
 }
 function challengeGuard(i=floor){
   if(ended||walking||i>2||trialState[i]!=='guard')return;
   if(!approvedTowerTrial){quote.textContent='Il duello del custode non è ancora disponibile.';return;}
   setSpeech(false);stopActivity();walking=true;trialState[i]='victory';listen.hidden=true;syncCustode();settleGuard(i);
   // Approved visual collaudo only: no battle, no campaign stars, no card reward.
   victoryTimer=setTimeout(()=>{if(ended||i!==floor||trialState[i]!=='victory')return;beginWalk(i);},760);
 }
 let phaseAt=performance.now();
 function syncGuard(){if(document.hidden)stopActivity();else if(!ended&&!inOptic&&!walking)resumeActivity();if(ended||inOptic||document.hidden)weather.stop();else weather.show(floor);}
 document.addEventListener('visibilitychange',syncGuard);reduced.addEventListener?.('change',syncGuard);

 const touches=new Map();
 let lastPinch=0;
 function render(next,focus=true){
  if(ended||inOptic)return;
  closeChest();
  floor=clamp(next,0,rooms.length-1);
  speechOpen=false;
  const room=rooms[floor];
  el.dataset.piano=String(floor);
  floors.forEach((f,i)=>f.hidden=i!==floor);phaseAt=performance.now();syncGuard();
  speaker.textContent=room.keeper;refreshSpeech();
  if(room.portrait)portrait.src=src(room.portrait);
  listen.hidden=!room.keeper;sight.hidden=floor!==rooms.length-1;
  syncCustode();setSpeech(false);resumeActivity();if(floor===3)restoreOpenedChest();title.textContent=room.floor;
  if(focus)title.focus({preventScroll:true});
 }
 function transform(){
  const viewport=view.getBoundingClientRect();
  const maxX=(z-1)*viewport.width*.48,maxY=(z-1)*viewport.height*.48;
  x=clamp(x,-maxX,maxX);y=clamp(y,-maxY,maxY);
  rear.style.transform='translate('+x+'px,'+y+'px) scale('+z+')';
  plus.disabled=z>=3;minus.disabled=z<=1;
 }
 function zoom(mult){const before=z;z=clamp(z*mult,1,3);transform();if(Math.abs(z-before)>.018)window.__eclissiR84HFL?.contact(optic,'optic');}
 function setOptic(on){
  if(inOptic===on||ended)return;
  closeChest();
  inOptic=on;optic.hidden=!on;syncGuard();if(on)stopActivity();else resumeActivity();
  if(on){x=0;y=0;z=1.12;el.dataset.ottica='aperta';transform();view.focus({preventScroll:true});}
  else {delete el.dataset.ottica;touches.clear();lastPinch=0;sight.focus({preventScroll:true});}
 }
 function close(){
  if(ended)return;
  ended=true;weather.close();cancelAnimationFrame(walkRAF);cancelAnimationFrame(chestRAF);clearTimeout(victoryTimer);clearTimeout(roofDoneTimer);stopActivity();touches.clear();syncGuard();document.removeEventListener('visibilitychange',syncGuard);reduced.removeEventListener('change',syncGuard);
  libera();el.close();el.remove();
  if(session===el)session=null;
  delete app.dataset.torreInterno;
  app.dispatchEvent(new Event('fulmine:presenza'));
  if(typeof onClose==='function')onClose();
 }
 function refreshSpeech(){const room=rooms[floor],guard=floor<3&&trialState[floor]==='guard',after=floor<3?trialState[floor]==='done':rewardSpecs.every(v=>hasReward(v.kind));quote.textContent=after?room.after:room.lines;const label=guard?'Sfida':'Continua';next.textContent=label;next.setAttribute('aria-label',label);speech.dataset.phase=after?'after':'before';next.disabled=walking;replay.hidden=!(approvedTowerTrial&&floor===0&&after);replay.disabled=walking;}
  function setSpeech(value){if(value&&walking)return;if(value){closeChest();refreshSpeech();}speechOpen=value;speech.hidden=!value;listen.hidden=value||walking||!rooms[floor].keeper;listen.setAttribute('aria-expanded',String(value));floors[floor].querySelector('.tf-presenza')?.setAttribute('aria-expanded',String(value));}
 listen.addEventListener('click',()=>setSpeech(!speechOpen));
 sight.addEventListener('click',()=>setOptic(true));backSight.addEventListener('click',()=>setOptic(false));
 leave.addEventListener('click',close);plus.addEventListener('click',()=>zoom(1.19));minus.addEventListener('click',()=>zoom(1/1.19));
 el.addEventListener('cancel',e=>{e.preventDefault();e.stopPropagation();inOptic?setOptic(false):close();});
 el.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(!inspect.hidden)closeChest(true);else inOptic?setOptic(false):close();return;}
 });
 const distance=()=>{const [a,b]=touches.values();return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0;};
 view.addEventListener('pointerdown',e=>{if(e.button!==0)return;view.setPointerCapture?.(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});lastPinch=distance();});
 view.addEventListener('pointermove',e=>{
  const last=touches.get(e.pointerId);if(!last)return;
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(touches.size>=2){const gap=distance();if(lastPinch>1)zoom(gap/lastPinch);lastPinch=gap;}
  else{x+=e.clientX-last.x;y+=e.clientY-last.y;transform();}
 });
 const endTouch=e=>{touches.delete(e.pointerId);lastPinch=distance();};
 view.addEventListener('pointerup',endTouch);view.addEventListener('pointercancel',endTouch);view.addEventListener('lostpointercapture',endTouch);
 view.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0017));},{passive:false});
 view.addEventListener('keydown',e=>{
  const delta={ArrowLeft:[33,0],ArrowRight:[-33,0],ArrowUp:[0,33],ArrowDown:[0,-33]}[e.key];
  if(delta){e.preventDefault();x+=delta[0];y+=delta[1];transform();}
  if(['+','=','-','−'].includes(e.key)){e.preventDefault();zoom(['+','='].includes(e.key)?1.19:1/1.19);}
 });
 document.body.append(el);el.showModal();libera=allineaHudStanza();
 app.dataset.torreInterno='aperto';
 app.dispatchEvent(new Event('fulmine:presenza'));
 render(0);
 return true;
}
window.FulmineTorre=Object.freeze({open});
})();

/* R80 reward hook */
