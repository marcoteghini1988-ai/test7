(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const key='eclissi.campagna.chiave-cripta.v1';
const elements=Object.freeze(['fulmine','fuoco','acqua','ombra','metallo','ghiaccio','vento','luce','terra','gravita']);
// A clue can be earned and tracked before its final narrative and visual are authored.
const rewards=Object.freeze({
 fulmine:Object.freeze({fragment:'Gemma di Fulmine',source:'torre-vetta',clue:Object.freeze({id:'anello-indizio-fulmine',title:'Indizio sull’anello',content:null})}),
 acqua:Object.freeze({fragment:'Gemma Acqua',source:'loggia-delle-maree',clue:Object.freeze({id:'anello-indizio-acqua',title:'Indizio sull’anello',content:'Cerca il segno della corrente dove l’acqua passa sotto la pietra.'})}),
 luce:Object.freeze({fragment:'Frammento di Luce',source:'casa-degli-specchi',clue:Object.freeze({id:'anello-indizio-luce',title:'Indizio sull’anello',content:null})}),
 ombra:Object.freeze({fragment:'Gemma Ombra',source:'castello',clue:Object.freeze({id:'anello-indizio-ombra',title:'Indizio sull’anello',content:null})}),
 metallo:Object.freeze({fragment:'Gemma Metallo',source:'terminale-merci',clue:Object.freeze({id:'anello-indizio-metallo',title:'Indizio sull’anello',content:null})}),
 ghiaccio:Object.freeze({fragment:'Gemma Ghiaccio',source:'belvedere-del-prisma',clue:Object.freeze({id:'anello-indizio-ghiaccio',title:'Indizio sull’anello',content:null})}),
 vento:Object.freeze({fragment:'Gemma Vento',source:'belvedere-delle-arpe-eolie',clue:Object.freeze({id:'anello-indizio-vento',title:'Indizio sull’anello',content:null})}),
 fuoco:Object.freeze({fragment:'Gemma Fuoco',source:'braciere-delle-sette-fiamme',clue:Object.freeze({id:'anello-indizio-fuoco',title:'Indizio sull’anello',content:null})}),
 terra:Object.freeze({fragment:'Gemma Terra',source:'gallerie-della-vena-nera',clue:Object.freeze({id:'anello-indizio-terra',title:'Indizio sull’anello',content:null})}),
 gravita:Object.freeze({fragment:'Gemma Gravità',source:'pendolo-dei-due-cieli',clue:Object.freeze({id:'anello-indizio-gravita',title:'Indizio sull’anello',content:null})})
});
const fresh=()=>({version:1,fragments:Object.fromEntries(elements.map(id=>[id,false])),clues:{},ring:{found:false,assembled:false}});
let volatileState=fresh(), storageFailed=false;
function read(){
 if(storageFailed)return volatileState;
 const state=fresh();
 try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(saved?.version!==1)return state;
  for(const id of elements)state.fragments[id]=saved.fragments?.[id]===true;
  for(const id of Object.keys(rewards)){
   const clue=rewards[id].clue.id;
   if(saved.clues?.[clue]===true)state.clues[clue]=true;
  }
  state.ring.found=saved.ring?.found===true;
  state.ring.assembled=state.ring.found&&Object.values(state.fragments).every(Boolean)&&saved.ring?.assembled===true;
  return state;
 }catch{return state;}
}
function collect(element,kind='both'){
 if(!Object.hasOwn(rewards,element)||!['both','fragment','clue'].includes(kind))return null;
 const state=read(),reward=rewards[element];
 const gem=kind!=='clue'&&!state.fragments[element],clue=kind!=='fragment'&&state.clues[reward.clue.id]!==true;
 const first=gem||clue;
 if(first){
  if(gem)state.fragments[element]=true;
  if(clue)state.clues[reward.clue.id]=true;
  try{localStorage.setItem(key,JSON.stringify(state));}
  catch{storageFailed=true;volatileState=state;}
  // Existing event: refresh current inventory and the same-origin parent HUD.
  let w=window;
  for(let i=0;i<5;i++){
   try{w.dispatchEvent(new w.CustomEvent('eclissi:anello-frammento',{detail:{element,kind}}));if(w===w.parent)break;w=w.parent;}
   catch{break;}
  }
 }
 return {...reward,first,part:kind};
}
window.EclissiAnelloCripta=Object.freeze({read,collect,collectPart:collect,rewards});
})();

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
 {art:'piano-terra-r69',floor:'Piano terra',keeper:'Custode della salita',portrait:'ritratto-r67-0',figure:'custode-1',
  lines:'Tengo il passaggio della scala. L’abbiamo ricostruita dopo il blackout: da qui si sale, ma non lascio passare chiunque.'},
 {art:'piano-primo-r71',floor:'Primo piano',keeper:'Tecnica del quadro',portrait:'ritratto-1-r71',figure:'custode-2',
  lines:'Sul mio tester controllo che il condotto porti corrente alla vetta. Se salta questo quadro, lassù resta tutto al buio.'},
 {art:'piano-secondo-r71',floor:'Secondo piano',keeper:'Custode del segnale',portrait:'ritratto-2-r71',figure:'custode-3',
  lines:'Controllo il segnale di sicurezza alla finestra. Quando questa lanterna è accesa, chi sta in vetta sa che la scala è agibile.'},
 {art:'vetta-r73',floor:'Vetta',keeper:'Addetta all’osservatorio',portrait:'ritratto-3-r71',lines:'Da questa postazione regolo il binocolo: punta al retro della Cripta. Il forziere qui accanto è custodito da chi presidia la torre.'},
];
// Hit areas follow the stairs painted in each 2:3 backdrop, also when the scene crops.
const stairZones=[
 {up:[[56,82],[56,73],[58,65],[65,57],[71,49],[75,41],[76,35],[74,30],[70,26],[69,22],[82,22],[92,28],[95,40],[95,85]]},
 {up:[[63,69],[63,62],[66,51],[75,41],[84,33],[85,26],[78,22],[68,17],[95,15],[100,24],[100,74],[90,75]],down:[[0,60],[20,60],[35,63],[43,67],[46,75],[42,91],[28,95],[0,97]]},
 {up:[[68,64],[70,55],[72,47],[80,36],[86,25],[74,15],[99,11],[100,70],[94,69]],down:[[0,57],[22,57],[37,61],[45,67],[47,77],[41,92],[27,96],[0,97]]},
 {down:[[0,56],[17,58],[28,62],[41,66],[45,75],[41,88],[34,94],[0,95]]}
];
const src=name=>new URL(name+'.webp',base).href;
const poses=rooms.map((room,i)=>{const pose=i===0?'custode-r67-0':'custode-'+i+'-r71';return [pose,pose]});
const preload=[...rooms.map(x=>x.art),'cripta-retro',...rooms.map(x=>x.portrait),...poses.flat(),'custode-libro-r71','baule-vetta-r71','custode-walk-r71','r73-reader','r73-technician','r73-window-man','r73-window-woman','r73-walk1','r73-walk2','r73-clue','r73-chest-base','r73-chest-lid-closed','r73-chest-lid-open','r73-chest-cavity'].map(name=>{
 const img=new Image();img.decoding='async';img.src=src(name);return img;
});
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
  const album=art('custode-r67-'+i,'tf-presidio-atlante');
  const a=create('span','tf-fase tf-fase-a'),b=create('span','tf-fase tf-fase-b');
  for(const node of [a,b])node.style.backgroundImage='url('+album.src+')';
  a.style.backgroundPositionX='0%';b.style.opacity='0';
  actor.presidio={a,b};actor.dataset.azione=[
   'Presidia in piedi il passaggio per la scala',
   'Legge il tester accanto al condotto',
   'Controlla il segnale alla finestra',
   'Mette a fuoco il binocolo'
  ][i];
  actor.setAttribute('aria-expanded','false');
  actor.append(fallback,a,b);
  actor.addEventListener('click',()=>{if(!inOptic&&!ended&&i===floor){if(i<3&&trialState[i]!=='done')challengeGuard(i);else setSpeech(!speechOpen);}});
  // The R67 painted civilian is the visible resident on every floor; no old astronaut atlas.
  panel.append(actor);
  for(const [way,outline] of Object.entries(stairZones[i])){
   const delta=way==='up'?1:-1;
   const hit=button('tf-stair tf-stair-'+way,(delta>0?'Sali: ':'Scendi: ')+rooms[i+delta].floor);
   const xs=outline.map(([x])=>x),ys=outline.map(([,y])=>y);
   const left=Math.min(...xs),top=Math.min(...ys),width=Math.max(...xs)-left,height=Math.max(...ys)-top;
   Object.assign(hit.style,{left:left+'%',top:top+'%',width:width+'%',height:height+'%',
    clipPath:'polygon('+outline.map(([x,y])=>((x-left)*100/width)+'% '+((y-top)*100/height)+'%').join(',')+')'});
   hit.addEventListener('click',()=>{if(walking)return;if(delta>0&&i<3&&trialState[i]!=='done'){challengeGuard(i);return;}render(i+delta);});panel.append(hit);
  }
  plate.append(panel);
  return panel;
 });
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
   {kind:'fragment',title:'Gemma di Fulmine',url:new URL('../../campagna/anello-cripta/fulmine.webp',base).href,x:64.5,y:52.4},
   {kind:'clue',title:'Indizio sull’anello',url:src('r73-clue'),x:77.2,y:52.4}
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
    if(hasReward(spec.kind)||rewardNodes.has(spec.kind))continue;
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
     flyInventory(icon,spec);gift.remove();rewardNodes.delete(spec.kind);
     if(rewardSpecs.every(v=>hasReward(v.kind)))chest.setAttribute('aria-label','Forziere dei protettori · svuotato');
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
     if(p>.015){chestCanvas.hidden=false;old.hidden=true;R74Chest.draw(chestCanvas,chestParts,q);}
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
 next.addEventListener('click',()=>setSpeech(false));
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
 const routes=[
   {from:[64,78.5],to:[48,70],walk:'custode-walk-r71',cols:8,rows:4,count:32,ms:1280,activity:'r73-reader',activityMs:5200},
   {from:[67,74],to:[46.5,56],walk:'r73-walk1',cols:6,rows:5,count:30,ms:1450,activity:'r73-technician',activityMs:4800},
   {from:[73,65],to:[39,52],walk:'r73-walk2',cols:6,rows:5,count:30,ms:1900,activity:null},
 ];
 const doneArt=['custode-libro-r71','custode-1-r71','r73-window-man','r73-window-woman'];
 const activityTitles=['Legge e sfoglia il libro','Misura il condotto elettrico','Guarda fuori dalla finestra','Osserva il panorama dalla finestra'];
 let walking=false,walkRAF=0,victoryTimer=0,activityRAF=0;
 let chestRAF=0,chestOpened=false,chestBusy=false;
 const animateFilm=(space,k,cols,rows)=>{
   space.style.backgroundPosition=((k%cols)/(cols-1)*100)+'% '+(Math.floor(k/cols)/(rows-1)*100)+'%';
   space.dataset.frame=String(k);
 };
 function stopActivity(){
   cancelAnimationFrame(activityRAF);activityRAF=0;
   for(const node of floors) {
     const f=node.querySelector('.tf-r73-activity');if(f)f.remove();
     const img=node.querySelector('.tf-presidio-posa');if(img)img.style.visibility='';
   }
 }
 function resumeActivity(){
   stopActivity();
   if(ended||inOptic||walking||trialState[floor]!=='done'||floor>1)return;
   const route=routes[floor], actor=floors[floor].querySelector('.tf-presenza'), img=actor.querySelector('.tf-presidio-posa');
   const film=create('span','tf-r73-film tf-r73-activity');
   film.style.backgroundImage='url('+src(route.activity)+')';
   film.style.backgroundSize='800% 400%';
   actor.append(film);img.style.visibility='hidden';
   let start=performance.now();
   const step=t=>{
     if(ended||inOptic||walking||floor>1||film.closest('.tf-floor')!==floors[floor])return;
     const p=((t-start)%route.activityMs)/route.activityMs;
     // A natural pause between each page turn or meter inspection.
     const k=Math.min(31,Math.max(0,Math.floor((p-.27)/.32*32)));animateFilm(film,k,8,4);
     activityRAF=requestAnimationFrame(step);
   };
   activityRAF=requestAnimationFrame(step);
 }
 function syncCustode(){
   if(ended)return;
   for(let i=0;i<4;i++){
     const panel=floors[i],actor=panel.querySelector('.tf-presenza'),img=actor.querySelector('.tf-presidio-posa');
     const state=trialState[i],done=state==='done';
     panel.dataset.trialCustode=state;
     panel.dataset.custodeVinto=String(done);
     if(state!=='walk'){
       const desired=src(done?doneArt[i]:poses[i][0]);
       if(img.src!==desired)img.src=desired;
     }
     actor.dataset.azione=done?activityTitles[i]:'Presidia il passaggio della scala';
     actor.setAttribute('aria-label',done?'Parla: '+rooms[i].keeper:'Sfida: '+rooms[i].keeper);
     panel.querySelector('.tf-stair-up')?.setAttribute('aria-label',done?'Sali: '+rooms[i+1].floor:'Sfida il custode prima di salire');
   }
 }
 function beginWalk(i){
   if(ended||i!==floor||trialState[i]!=='victory')return;
   const route=routes[i],actor=floors[i].querySelector('.tf-presenza'),img=actor.querySelector('.tf-presidio-posa');
   trialState[i]='walk';syncCustode();
   const film=create('span','tf-r73-film tf-r73-walk');
   film.style.backgroundImage='url('+src(route.walk)+')';
   film.style.backgroundSize=(route.cols*100)+'% '+(route.rows*100)+'%';
   actor.append(film);img.style.visibility='hidden';
   let start=performance.now();
   const step=t=>{
     if(ended||i!==floor){film.remove();walking=false;return;}
     const p=clamp((t-start)/route.ms,0,1),u=p*p*(3-2*p);
     const cycle=i===2?1.8:1;const k=Math.min(route.count-1,Math.floor((p*cycle%1)*route.count));
     actor.style.setProperty('--feet-x',(route.from[0]+(route.to[0]-route.from[0])*u)+'%');
     actor.style.setProperty('--feet-y',(route.from[1]+(route.to[1]-route.from[1])*u)+'%');
     if(i===0)actor.style.setProperty('--person-h',(27.4-2.1*u)+'cqh');
     animateFilm(film,k,route.cols,route.rows);
     if(p<1)walkRAF=requestAnimationFrame(step);
     else{
       film.remove();img.style.visibility='';actor.style.removeProperty('--feet-x');actor.style.removeProperty('--feet-y');actor.style.removeProperty('--person-h');
       walking=false;trialState[i]='done';syncCustode();resumeActivity();
     }
   };
   walkRAF=requestAnimationFrame(step);
 }
 function challengeGuard(i=floor){
   if(ended||walking||i>2||trialState[i]!=='guard')return;
   setSpeech(false);stopActivity();
   walking=true;trialState[i]='victory';syncCustode();
   // Only a test victory in this interior. Native campaign bridge/credits/stars
   // remain untouched. Reopening the tower allows the whole sequence to be tested.
   victoryTimer=setTimeout(()=>beginWalk(i),760);
 }
 const reduced={matches:true,addEventListener(){},removeEventListener(){}},steps=[0,1,2,3,2,1,0];
 let motion=0,lastPaint=-1,phaseAt=performance.now();
 function animateGuard(t){
  motion=0;
  if(ended||inOptic||document.hidden||reduced.matches)return;
  if(t-lastPaint>=24){
   lastPaint=t;
   const actor=floors[floor].querySelector('.tf-presenza');
   const {a,b}=actor.presidio;
   const oneTurn=[5200,6000,6900,5600][floor];
   const p=(t-phaseAt)%oneTurn/oneTurn*6;
   const i=Math.floor(p),u=p-i,e=u*u*(3-2*u);
   a.style.backgroundPositionX=(steps[i]/3*100)+'%';
   b.style.backgroundPositionX=(steps[i+1]/3*100)+'%';
   b.style.opacity=e.toFixed(3);
  }
  motion=requestAnimationFrame(animateGuard);
 }
 function syncGuard(){
  cancelAnimationFrame(motion);motion=0;
  if(!ended&&!inOptic&&!document.hidden&&!reduced.matches)motion=requestAnimationFrame(animateGuard);
 }
 document.addEventListener('visibilitychange',syncGuard);
 reduced.addEventListener('change',syncGuard);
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
  speaker.textContent=room.keeper;quote.textContent=room.lines;
  if(room.portrait)portrait.src=src(room.portrait);
  listen.hidden=!room.keeper;sight.hidden=floor!==rooms.length-1;
  syncCustode();setSpeech(false);if(floor<3&&trialState[floor]!=='done')listen.hidden=true;resumeActivity();title.textContent=room.floor;
  if(focus)title.focus({preventScroll:true});
 }
 function transform(){
  const viewport=view.getBoundingClientRect();
  const maxX=(z-1)*viewport.width*.48,maxY=(z-1)*viewport.height*.48;
  x=clamp(x,-maxX,maxX);y=clamp(y,-maxY,maxY);
  rear.style.transform='translate('+x+'px,'+y+'px) scale('+z+')';
  plus.disabled=z>=3;minus.disabled=z<=1;
 }
 function zoom(mult){z=clamp(z*mult,1,3);transform();}
 function setOptic(on){
  if(inOptic===on||ended)return;
  closeChest();
  inOptic=on;optic.hidden=!on;syncGuard();if(on)stopActivity();else resumeActivity();
  if(on){x=0;y=0;z=1.12;el.dataset.ottica='aperta';transform();view.focus({preventScroll:true});}
  else {delete el.dataset.ottica;touches.clear();lastPinch=0;sight.focus({preventScroll:true});}
 }
 function close(){
  if(ended)return;
  ended=true;cancelAnimationFrame(walkRAF);cancelAnimationFrame(chestRAF);clearTimeout(victoryTimer);stopActivity();touches.clear();syncGuard();document.removeEventListener('visibilitychange',syncGuard);reduced.removeEventListener('change',syncGuard);
  libera();el.close();el.remove();
  if(session===el)session=null;
  delete app.dataset.torreInterno;
  app.dispatchEvent(new Event('fulmine:presenza'));
  if(typeof onClose==='function')onClose();
 }
 function setSpeech(value){if(value)closeChest();speechOpen=value;speech.hidden=!value;listen.hidden=value||!rooms[floor].keeper;listen.setAttribute('aria-expanded',String(value));floors[floor].querySelector('.tf-presenza')?.setAttribute('aria-expanded',String(value));}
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
