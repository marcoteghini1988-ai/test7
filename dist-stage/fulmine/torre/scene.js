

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
 {art:'piano-terra-r69',floor:'Piano terra',keeper:'Custode della salita',portrait:'r190-reader-portrait',figure:'custode-1',
  lines:'La scala è stata ricostruita dopo il blackout, ma la vetta è ancora protetta. Se vuoi salire, dimostrami di essere pronto.',after:'Hai superato la prova. Ti lascio passare: ora posso tornare alle cronache della torre.'},
 {art:'piano-primo-r71',floor:'Primo piano',keeper:'Tecnica del quadro',portrait:'r188-tech-portrait',figure:'custode-2',
  lines:'Questo quadro alimenta la vetta. Non posso lasciare che uno sconosciuto salga senza aver dimostrato di sapersi difendere.',after:'Ben combattuto. Prosegui pure; devo controllare il condotto prima che si interrompa la corrente.'},
 {art:'r187-floor-2',floor:'Secondo piano',keeper:'Custode del segnale',portrait:'r188-window-portrait',figure:'custode-3',
  lines:'Sorveglio il segnale dalla finestra e proteggo l’ultima scala. Prima di salire mi devi affrontare.',after:'La via è libera. Torno al segnale: l’addetta all’osservatorio ti aspetta in cima.'},
 {art:'r187-floor-3',floor:'Vetta',keeper:'Addetta all’osservatorio',portrait:'r188-roof-portrait',lines:'Benvenuto alla vetta. Guarda nel binocolo: da qui si distingue il retro della Cripta. Hai superato i tre custodi, quindi puoi aprire il forziere.',after:'Hai raccolto ciò che la torre custodiva. Conservalo con cura. Se vuoi, il binocolo resta a tua disposizione.'},
];
// Hit areas follow the stairs painted in each 2:3 backdrop, also when the scene crops.
const stairZones=[
 {up:[[56,82],[56,73],[58,65],[65,57],[71,49],[75,41],[76,35],[74,30],[70,26],[69,22],[82,22],[92,28],[95,40],[95,85]]},
 {up:[[63,69],[63,62],[66,51],[75,41],[84,33],[85,26],[78,22],[68,17],[95,15],[100,24],[100,74],[90,75]],down:[[0,60],[20,60],[35,63],[43,67],[46,75],[42,91],[28,95],[0,97]]},
 {up:[[68,64],[70,55],[72,47],[80,36],[86,25],[74,15],[99,11],[100,70],[94,69]],down:[[0,57],[22,57],[37,61],[45,67],[47,77],[41,92],[27,96],[0,97]]},
 {down:[[0,56],[17,58],[28,62],[41,66],[45,75],[41,88],[34,94],[0,95]]}
];
const src=name=>new URL(name+'.webp',base).href;
const poses=['reader','tech','window','roof'].map((role,i)=>{const pose=(role==='reader'?'r190-':'r189-')+role+'-'+(i===3?'activity':'guard')+'-poster';return [pose,pose]});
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
function open({onClose}={}){
 if(session?.isConnected)return false;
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
  const fallback=art(poses[i][i===0?0:1],'tf-presidio-posa');
  const actorCanvas=create('canvas','tf-r80-frame'),reflectCanvas=create('canvas','tf-r80-reflect');actorCanvas.width=reflectCanvas.width=384;actorCanvas.height=reflectCanvas.height=480; // R118 native 2x raster, exact same CSS footprint
  actor.dataset.azione=[
   'Presidia in piedi il passaggio per la scala',
   'Legge il tester accanto al condotto',
   'Controlla il segnale alla finestra',
   'Mette a fuoco il binocolo'
  ][i];
  actor.setAttribute('aria-expanded','false');
  fallback.addEventListener('error',()=>{if(fallback.src.includes('/r190-'))fallback.src=fallback.src.replace('/r190-','/r189-');else if(fallback.src.includes('/r189-'))fallback.src=fallback.src.replace('/r189-','/r188-')});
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
 function targetInventory(){
   // Same-origin parent coordinates include every actual embedded city frame.
   let w=window,dx=0,dy=0;
   for(let i=0;i<5;i++){
    try{
     const doc=w.document;
     const target=doc.querySelector('#filo-inventario')||doc.querySelector('.kit53-inventory-trigger');
     if(target){
      const r=target.getBoundingClientRect();
      if(r.width>0&&r.height>0)return {doc,target,rect:r,dx,dy};
     }
     if(w===w.parent)break;
     const frame=w.frameElement;if(!frame)break;const r=frame.getBoundingClientRect();
     dx+=r.left+frame.clientLeft;dy+=r.top+frame.clientTop;w=w.parent;
    }catch{break;}
   }
   return null;
 }
 function flyInventory(origin,spec){
   const target=targetInventory(),r=origin.getBoundingClientRect();
   const doc=target?.doc||document;
   const node=doc.createElement('img');node.src=spec.url;node.alt='';node.className='tf-r74-flight';
   const dx=target?.dx||0,dy=target?.dy||0;
   const left=r.left+dx,top=r.top+dy,cx=left+r.width/2,cy=top+r.height/2;
   const tx=target?target.rect.left+target.rect.width/2:Math.max(28,innerWidth-30),
         ty=target?target.rect.top+target.rect.height/2:26;
   Object.assign(node.style,{position:'fixed',left:left+'px',top:top+'px',width:r.width+'px',height:r.height+'px',objectFit:'contain',pointerEvents:'none',zIndex:'2147483647',transformOrigin:'center center',filter:'drop-shadow(0 2px 6px #ebd38eaa)'});
   // The tower dialogue itself is a native top-layer modal; append there only
   // in the stand-alone test. The actual game target is in the parent HUD.
   (doc===document?el:doc.body).append(node);
   node.dataset.target=target?.target.id||'inventory-trigger-standalone';
   node.dataset.targetX=String(tx);node.dataset.targetY=String(ty);
   const ex=tx-cx,ey=ty-cy,finalScale=target?Math.min(.4,Math.max(.16,target.rect.width/r.width*.67)):.22;
   const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?260:850;
   const anim=node.animate([
    {transform:'translate(0px,0px) scale(1)',opacity:1,offset:0},
    {transform:'translate('+ex*.23+'px,'+(ey*.30-22)+'px) scale(.9)',opacity:1,offset:.34},
    {transform:'translate('+ex*.79+'px,'+ey*.80+'px) scale(.49)',opacity:1,offset:.80},
    {transform:'translate('+ex+'px,'+ey+'px) scale('+finalScale+')',opacity:.25,offset:1}
   ],{duration,easing:'cubic-bezier(.30,.09,.38,1)',fill:'forwards'});
   anim.finished.catch(()=>{}).finally(()=>{
    const landed=node.getBoundingClientRect(),actualX=landed.left+landed.width/2,actualY=landed.top+landed.height/2;
    if(target&&node.isConnected){
     doc.defaultView.dispatchEvent(new doc.defaultView.CustomEvent('eclissi:r74-inventory-arrival',{detail:{kind:spec.kind,target:target.target.id||'inventory-trigger',actualX,actualY,targetX:tx,targetY:ty}}));
    }
    node.remove();
    if(target?.target?.isConnected)target.target.animate([{filter:'brightness(1)'},{filter:'brightness(1.7)'},{filter:'brightness(1)'}],{duration:420});
   });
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
     window.EclissiRewardFx?.towerFlight();flyInventory(icon,spec);gift.remove();rewardNodes.delete(spec.kind);
     if(rewardSpecs.every(v=>hasReward(v.kind))){chest.setAttribute('aria-label','Forziere dei protettori · svuotato');if(!afterShown.has(3)){afterShown.add(3);roofDoneTimer=setTimeout(()=>{if(!ended&&!inOptic&&floor===3)setSpeech(true);},1250);}}
    });
   }
   if(rewardSpecs.every(v=>hasReward(v.kind)))chest.setAttribute('aria-label','Forziere dei protettori · svuotato');
 }
 chest.addEventListener('click',async()=>{
   if(ended||inOptic||floor!==3||chestBusy)return;
   setSpeech(false);if(chestOpened){showRewards();return;}
   chestBusy=true;await chestReady.catch(()=>{});if(ended||inOptic||floor!==3){chestBusy=false;return;}
   const old=chest.querySelector('img');let t0=performance.now();
   function step(t){
     if(ended||inOptic||floor!==3){chestBusy=false;return;}
     const p=clamp((t-t0)/1250,0,1),q=p*p*(3-2*p);
     if(p>.015){const firstLid=chestCanvas.hidden;chestCanvas.hidden=false;old.hidden=true;R74Chest.draw(chestCanvas,chestParts,q);if(firstLid)window.__eclissiR84HFL?.contact(chestCanvas,'tower-lid');}
     if(p<1)chestRAF=requestAnimationFrame(step);
     else{chestOpened=true;chestBusy=false;showRewards();}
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
 copy.append(speaker,quote,next);speech.append(portrait,copy);el.append(speech);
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
 // R73 TOWER TRIAL: temporary in-tower outcomes only; zero campaign battle writes.
 const trialState=['guard','guard','guard','done'];
  const afterShown=new Set();let roofDoneTimer=0;
 // R80: purpose-built, true 3D-derived motion, each resident uses a different
 // real rig. All coordinates refer to the unchanged 1024×1536 tower plates.
 const R80={"reader":{"guard":{"count":32,"duration":3,"w":192,"h":240,"cols":8,"rows":4},"route":{"count":116,"duration":4.833333333333333,"path":[1.7695225770440118e-10,-0.004325374081062574,-0.007322757934773875,-0.007679103846328144,-0.00704246334040181,-0.010030616368788473,-0.01370072350648177,-0.01739525558604227,-0.020614292607587462,-0.022612775967448002,-0.022140864192731306,-0.01838709513167699,-0.01807261889011047,-0.023780063680518212,-0.03277105675731406,-0.04119618083225851,-0.0485060389471574,-0.051468724121284705,-0.051932949532135564,-0.05229407370773046,-0.04567657670702706,-0.029161728297694294,-0.008817282359379532,0.013507757065141984,0.04218368504748257,0.07458358222406238,0.10267201100246695,0.1246745471884524,0.14377610145395125,0.16202189688683816,0.1831107489173574,0.19831160291728453,0.205824588957149,0.205824588957149,0.24307958284636808,0.28126776987790136,0.32290167309602064,0.3645339395057196,0.4153223175713755,0.46210237300591833,0.504496648940002,0.5468899870270988,0.5881952456572509,0.6266189782680858,0.6629392439541207,0.6984362569380106,0.7339671739752345,0.7713273881030429,0.8119427098649842,0.8539067263748426,0.8801659465387934,0.8984908396326422,0.9145548490697186,0.9309658265014572,0.9455192298711981,0.958186251350743,0.9689803393119781,0.9771105171452851,0.9834824265258377,0.9889494728211677,0.9935721029238583,0.9972358641110678,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],"turnN":33,"walkN":30,"endN":33,"setupN":20,"w":192,"h":240,"cols":8,"rows":15,"pathX":[0,-0.006996726102935351,-0.021050468396477767,-0.04520468464658448,-0.07202045862167279,-0.0887426301245104,-0.09824532695853568,-0.10028900926460221,-0.08882990139633075,-0.05898300159590809,-0.007297398705354498,0.050281869498911363,0.07629890679480025,0.08564646857201902,0.11911607684135614,0.1456549460234674,0.1717952655142979,0.1880404747411223,0.17819113195967506,0.17231462945192239,0.17552930055167773,0.17946376758569424,0.18396271304182155,0.17662864201272443,0.14556481308362304,0.10729219272623526,0.08415028673817572,0.08280565807465247,0.09494594856468623,0.11185851221879431,0.12880568477075013,0.13203025647363564,0.12561238015204676,0.12561238015204676,0.17261344329052644,0.2108334780972443,0.24337919012298162,0.27632906954400666,0.33219412057820674,0.3908588144224611,0.43844764304667005,0.4810045453467309,0.5179244801967291,0.5505801455743968,0.5815411273070638,0.6107858380466831,0.6451567373028125,0.6827778384361771,0.7130809054048747,0.737747600304105,0.7655675844842664,0.7866782823500287,0.8002269168302283,0.8194793742396294,0.8491012105720004,0.8775844487356661,0.9050675243220175,0.9310083721074947,0.9522587731491418,0.9691384660326248,0.9832157216584192,0.9925491383450359,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]},"activity":{"count":72,"duration":3,"w":192,"h":240,"cols":8,"rows":9}},"tech":{"guard":{"count":43,"duration":2.8,"w":192,"h":240,"cols":8,"rows":6},"route":{"count":116,"duration":4.833333333333333,"path":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.0010893246187363833,0.004357298474945533,0.009803921568627453,0.017429193899782133,0.027233115468409584,0.03921568627450981,0.05337690631808279,0.06971677559912853,0.08823529411764706,0.10784313725490195,0.12745098039215685,0.14705882352941177,0.16666666666666666,0.18627450980392157,0.20588235294117646,0.22549019607843135,0.24509803921568626,0.2647058823529412,0.28431372549019607,0.30392156862745096,0.32352941176470584,0.34313725490196073,0.36274509803921573,0.3823529411764706,0.4019607843137255,0.4215686274509804,0.4411764705882353,0.4607843137254902,0.4803921568627451,0.5,0.5196078431372549,0.5392156862745098,0.5588235294117647,0.5784313725490196,0.5980392156862746,0.6176470588235294,0.6372549019607844,0.6568627450980392,0.6764705882352943,0.6960784313725491,0.715686274509804,0.7352941176470589,0.7549019607843138,0.7745098039215687,0.7941176470588236,0.8137254901960785,0.8333333333333334,0.8529411764705883,0.8725490196078431,0.8921568627450982,0.911764705882353,0.9302832244008715,0.9466230936819172,0.9607843137254902,0.9727668845315904,0.9825708061002179,0.9901960784313726,0.9956427015250545,0.9989106753812637,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],"turnN":20,"walkN":60,"endN":20,"setupN":16,"w":192,"h":240,"cols":8,"rows":15},"activity":{"count":121,"duration":5.041666666666667,"w":192,"h":240,"cols":8,"rows":16}},"window":{"guard":{"count":43,"duration":2.8,"w":192,"h":240,"cols":8,"rows":6},"route":{"count":90,"duration":3.75,"path":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.0019777698666983107,0.007911079466793243,0.0177999288002848,0.03164431786717297,0.04944424666745778,0.07023060796645703,0.09119496855345911,0.1121593291404612,0.1331236897274633,0.15408805031446543,0.17505241090146753,0.1960167714884696,0.2169811320754717,0.2379454926624738,0.2589098532494759,0.279874213836478,0.30083857442348005,0.3218029350104822,0.34276729559748426,0.3637316561844864,0.3846960167714885,0.4056603773584906,0.42662473794549266,0.4475890985324948,0.46855345911949686,0.48951781970649894,0.510482180293501,0.5314465408805031,0.5524109014675053,0.5733752620545073,0.5943396226415093,0.6153039832285114,0.6362683438155136,0.6572327044025156,0.6781970649895177,0.6991614255765198,0.7201257861635219,0.741090146750524,0.7620545073375261,0.7830188679245282,0.8039832285115304,0.8249475890985325,0.8459119496855345,0.8668763102725366,0.8878406708595388,0.9088050314465408,0.9297693920335429,0.9505557533325423,0.9683556821328271,0.9822000711997152,0.9920889205332067,0.9980222301333017,1,1,1,1,1,1,1,1,1,1,1,1,1],"turnN":24,"walkN":54,"endN":12,"setupN":0,"w":192,"h":240,"cols":8,"rows":12},"activity":{"count":97,"duration":4.041666666666667,"w":192,"h":240,"cols":8,"rows":13}},"roof":{"activity":{"count":97,"duration":4.041666666666667,"w":192,"h":240,"cols":8,"rows":13}}};
 const R128={"reader":{"guard":{"count":32,"cols":8,"rows":4,"x":118,"y":17,"w":186,"h":430,"canvasW":384,"canvasH":480,"contact":[[47.4,-2.12,35.94],[47.4,-2.12,35.94],[47.53,-1.92,36.2],[47.53,-1.92,36.2],[47.53,-1.92,36.2],[47.53,-1.92,36.2],[47.53,-1.92,36.2],[47.53,-1.92,36.2],[47.4,-1.92,35.94],[47.4,-1.92,35.94],[47.4,-1.92,35.94],[47.4,-1.92,35.94],[47.4,-1.92,35.94],[47.4,-1.92,35.94],[47.4,-1.92,35.94],[47.4,-1.92,35.94],[47.4,-1.92,35.94],[47.4,-1.92,35.94],[47.4,-1.92,35.94],[47.4,-1.92,35.94],[47.4,-1.92,35.94],[47.4,-1.92,35.94],[47.4,-1.92,35.94],[47.4,-1.92,35.94],[47.53,-1.92,36.2],[47.53,-1.92,36.2],[47.53,-1.92,36.2],[47.53,-1.92,36.2],[47.53,-1.92,36.2],[47.53,-1.92,36.2],[47.4,-2.12,35.94],[47.4,-2.12,35.94]]},"route":{"count":116,"cols":8,"rows":15,"x":64,"y":10,"w":255,"h":441,"canvasW":384,"canvasH":480,"contact":[[47.4,-2.12,35.94],[47.4,-1.92,35.94],[47.01,-1.92,35.68],[46.61,-1.71,35.94],[45.96,-1.5,36.2],[45.18,-1.08,37.24],[44.53,-0.87,38.02],[44.79,-0.87,37.5],[55.99,-0.87,24],[56.64,-0.87,24],[58.2,-0.67,24],[60.55,-0.46,24],[56.12,-0.04,24.74],[55.08,0.17,24],[55.47,0.17,24],[52.34,0.17,24],[50.26,0.38,24],[50,0.79,24.48],[49.22,0.79,24.48],[49.09,0.38,24.22],[49.74,-0.67,24],[49.74,-1.08,24],[49.61,-1.29,24],[49.35,-1.5,24],[48.57,-2.12,24],[45.57,-2.75,24],[44.27,-2.96,24],[44.27,-2.12,24],[44.14,-1.5,24],[48.18,-0.25,24],[48.96,0.79,25],[54.17,0.38,24],[53.78,0.17,24],[53.78,0.17,24],[54.69,-0.46,24],[54.95,-0.87,24],[55.21,-1.29,24],[55.86,-1.71,24],[56.64,-2.75,24],[57.81,-2.12,24],[58.33,-0.67,24],[52.47,1.42,26.82],[45.44,1.83,24],[46.35,1,24],[46.74,0.58,24],[47.53,-0.25,24],[47.79,-0.67,24],[48.44,-0.67,24],[48.96,-1.29,24],[48.57,-2.12,24],[47.53,-1.08,24],[45.7,1,24],[43.75,2.46,24],[41.67,1.42,24],[45.05,1.83,27.08],[45.83,2.25,30.73],[46.48,1.83,30.47],[47.14,1.63,30.73],[47.53,1.63,31.51],[48.05,1.21,30.47],[48.44,1,30.21],[48.7,1,30.73],[48.96,0.79,30.21],[49.09,0.58,29.43],[49.09,0.58,29.43],[48.57,0.79,29.95],[48.18,1,30.21],[48.18,1,29.17],[48.05,1,28.91],[48.57,1.21,27.86],[49.87,0.38,26.82],[49.22,-0.46,24],[50.13,-0.46,24],[50.65,-0.46,24],[52.08,0.17,26.56],[51.43,0.38,26.82],[50.91,0.58,26.82],[50.65,0.38,26.82],[50.65,0.17,26.82],[51.04,-0.25,27.08],[51.56,-0.46,27.08],[48.57,-0.67,34.11],[49.35,-1.29,33.59],[50.26,-1.5,33.33],[48.7,-1.71,29.17],[49.09,-1.5,29.43],[50.39,-1.5,32.03],[51.43,-1.5,34.64],[51.17,-1.5,35.68],[50,-1.71,35.42],[48.96,-1.71,35.94],[48.05,-1.92,35.68],[47.27,-2.12,35.68],[46.74,-2.12,35.68],[46.48,-2.12,35.68],[46.35,-2.12,35.94],[46.61,-2.12,35.94],[46.88,-2.12,35.94],[47.14,-2.12,35.94],[47.4,-2.12,35.94],[47.53,-2.12,36.2],[47.66,-2.12,35.94],[47.92,-2.33,35.94],[48.31,-2.54,36.2],[48.7,-2.75,35.94],[49.09,-2.75,36.2],[49.09,-2.96,36.2],[48.96,-3.17,35.94],[49.09,-3.17,36.2],[48.7,-2.96,35.94],[48.31,-2.75,36.2],[47.92,-2.54,35.94],[47.66,-2.33,35.94],[47.66,-2.12,35.94],[47.53,-2.12,36.2],[47.4,-2.12,35.94]]},"activity":{"count":72,"cols":8,"rows":9,"x":119,"y":36,"w":155,"h":411,"canvasW":384,"canvasH":480,"contact":[[47.4,-2.12,35.94],[47.4,-2.12,35.94],[47.4,-2.12,35.94],[47.4,-2.12,35.94],[47.4,-2.12,35.94],[47.4,-2.12,35.94],[47.4,-2.12,35.94],[47.4,-2.12,35.94],[47.4,-2.12,35.94],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.4,-2.12,35.94],[47.4,-2.12,35.94],[47.4,-2.12,35.94],[47.4,-2.12,35.94],[47.4,-2.12,35.94],[47.4,-2.12,35.94],[47.4,-2.12,35.94],[47.4,-2.12,35.94],[47.4,-2.12,35.94],[47.4,-2.12,35.94],[47.4,-2.12,35.94],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.66,-2.12,35.94],[47.66,-2.12,35.94],[47.66,-2.12,35.94],[47.66,-2.12,35.94],[47.66,-2.12,35.94],[47.66,-2.12,35.94],[47.66,-2.12,35.94],[47.66,-2.12,35.94],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.53,-2.12,36.2],[47.4,-2.12,35.94],[47.4,-2.12,35.94],[47.4,-2.12,35.94]]}},"tech":{"guard":{"count":43,"cols":8,"rows":6,"x":130,"y":19,"w":124,"h":427,"canvasW":384,"canvasH":480},"route":{"count":116,"cols":8,"rows":15,"x":84,"y":19,"w":172,"h":453,"canvasW":384,"canvasH":480},"activity":{"count":121,"cols":8,"rows":16,"x":69,"y":22,"w":167,"h":427,"canvasW":384,"canvasH":480}},"window":{"guard":{"count":43,"cols":8,"rows":6,"x":111,"y":21,"w":162,"h":440,"canvasW":384,"canvasH":480,"neutralBottom":459,"floorAnchor":443.055},"route":{"count":90,"cols":8,"rows":12,"x":99,"y":21,"w":182,"h":459,"canvasW":384,"canvasH":480,"neutralBottom":459,"floorAnchor":443.055},"activity":{"count":97,"cols":8,"rows":13,"x":69,"y":20,"w":216,"h":435,"canvasW":384,"canvasH":480,"neutralBottom":459,"floorAnchor":443.055}},"roof":{"activity":{"count":97,"cols":8,"rows":13,"x":78,"y":49,"w":196,"h":431,"canvasW":384,"canvasH":480,"neutralBottom":479,"floorAnchor":471.055}}};
 const roles=['reader','tech','window','roof'];
 const routes=[
   {from:[56,83,32.8],to:[42,70.8,28.2]},
   {from:[59,71,27],to:[58.8,55.8,23.5]},
   {from:[64,65,25.8],to:[42,51.8,22]},
   {from:[32,49.5,24],to:[32,49.5,24]}
 ];
 const activityTitles=['Legge il libro, sorregge il dorso e volta le pagine','Misura il condotto elettrico con tester e sonda','Osserva il segnale poggiandosi al corrimano','Osserva il panorama dalla finestra'];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const cache=new Map();let clockId=0;
 let walking=false,walkRAF=0,victoryTimer=0,activityRAF=0;
 let chestRAF=0,chestOpened=false,chestBusy=false;
 const atlasKey=(i,mode)=>roles[i]+'-'+mode;
 function positionActor(i,q,qx=q){
   const node=floors[i].querySelector('.tf-presenza'),r=routes[i],a=r.from,b=r.to;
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
     try{const im=await load((i===0?'r190-':'r189-')+key,check);im.__r190=i===0;im.__r189=true;im.__r140=true;im.__r131Book=revised;im.__r128=q;value.im=im;value.done=true;return im}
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
   const actor=floors[i].querySelector('.tf-presenza');const img=actor.querySelector('.tf-presidio-posa');const key=atlasKey(i,mode);const p=src((i===0?'r190-':'r189-')+key+'-poster');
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
   g.drawImage(im,(k%q.cols)*q.w,Math.floor(k/q.cols)*q.h,q.w,q.h,q.x,q.y,q.w,q.h);
   actor.dataset.r128Quality='rigged-full-body-2x';
   actor.dataset.r140Quality='contextual-tower-uniform';
   actor.dataset.r189Quality='fixed-length-3d-skeleton-render';if(im.__r190){actor.dataset.r190Quality='professional-rig-mocap';const c=q.contact?.[k];if(c){actor.style.setProperty('--r190-shadow-x',c[0]+'%');actor.style.setProperty('--r190-shadow-bottom',c[1]+'%');actor.style.setProperty('--r190-shadow-width',c[2]+'%');}}
   actor.dataset.r131Book=im.__r131Book?'rigged-contact':'original';
   actor.dataset.r118Detail='single-frame-2x';
   const rg=ref.getContext('2d',{alpha:true});rg.clearRect(0,0,ref.width,ref.height);rg.drawImage(cvs,0,0);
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
       const k=reduced.matches?0:Math.min(m.count-1,Math.floor(elapsed/1000*24)%(m.count-1));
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
   let im,job;try{[im,job]=await Promise.all([ensureAtlas(i,'route'),ensureAtlas(i,'activity')]);}catch{if(!ended&&i===floor){walking=false;trialState[i]='guard';syncCustode();resumeActivity();}return;}
   if(ended||i!==floor||trialState[i]!=='victory')return;stopActivity();
   const m=R80[roles[i]].route;trialState[i]='walk';syncCustode();
   let elapsed=0,prev=0;paintAt(i,'route',im,0);positionActor(i,0);
   const step=t=>{
     if(ended||i!==floor){walking=false;return;}
     if(prev)elapsed+=Math.min(46,t-prev);prev=t;
     const f=Math.min(m.count-1,reduced.matches?m.count-1:elapsed/1000*24),k=Math.floor(f),p=f-k;
     const last=Math.min(m.count-1,k+1),a=m.path[k],b=m.path[last],x=m.pathX?.[k]??a,z=m.pathX?.[last]??b;positionActor(i,a+(b-a)*p,x+(z-x)*p);paintAt(i,'route',im,k);
     if(f<m.count-1)walkRAF=requestAnimationFrame(step);
     else{walking=false;trialState[i]='done';positionActor(i,1);paintAt(i,'activity',job,0);syncCustode();resumeActivity();if(!afterShown.has(i)){afterShown.add(i);setSpeech(true);}}
   };walkRAF=requestAnimationFrame(step);
 }
 function challengeGuard(i=floor){
   if(ended||walking||i>2||trialState[i]!=='guard')return;
   setSpeech(false);stopActivity();walking=true;trialState[i]='victory';listen.hidden=true;syncCustode();settleGuard(i);
   // Same stage-only victory; never write a campaign outcome or spend a card.
   victoryTimer=setTimeout(()=>beginWalk(i),760);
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
  syncCustode();setSpeech(false);resumeActivity();title.textContent=room.floor;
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
 function refreshSpeech(){const room=rooms[floor],guard=floor<3&&trialState[floor]==='guard',after=floor<3?trialState[floor]==='done':rewardSpecs.every(v=>hasReward(v.kind));quote.textContent=after?room.after:room.lines;const label=guard?'Sfida':'Continua';next.textContent=label;next.setAttribute('aria-label',label);speech.dataset.phase=after?'after':'before';next.disabled=walking;}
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
