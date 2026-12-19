import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
import {pathToFileURL} from 'node:url';

// The landing ring in fulmine-pedana.webp is the fixed physical datum.
// Only the shield rises. No actuators, conduits or new scenery over the bay.
export function domeGeometry(stage,img,w,h){
 if(!stage?.width||!stage.height||!img?.width||!img.height||!w||!h)return null;
 const scale=Math.min(img.width/w,img.height/h), W=w*scale, H=h*scale;
 const x=(img.left+(img.width-W)*.5-stage.left)*1024/stage.width;
 const y=(img.bottom-H-stage.top)*1536/stage.height;
 const width=W*1024/stage.width, bottom=y+H*1536/stage.height;
 const rx=Math.min(425,Math.max(289,Math.max(512-x,x+width-512)+97));
 const floor=989, top=Math.max(410,Math.min(floor-324,y-104));
 return {cx:512,ry:floor-top,rx,floor,depth:rx*.234, contact:Math.min(bottom,floor)};
}

function installFulmineDome(){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'), layers=new Map();
 let frame=0,work=null;
 const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
 const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
 const random=seed=>()=>{seed=Math.imul(seed,1664525)+1013904223>>>0;return seed/4294967296;};
 function sprite(k){
  const n=document.createElement('canvas');n.width=96;n.height=96;
  const c=n.getContext('2d');const image=c.createImageData(96,96),rng=random(825+k*1759);
  const a=Float32Array.from({length:441},rng);
  const noise=(x,y)=>{const j=Math.floor(x),i=Math.floor(y),u=ease(x-j),v=ease(y-i);
   const p=(a[i*21+j]??0)*(1-u)+(a[i*21+j+1]??0)*u;
   const q=(a[(i+1)*21+j]??0)*(1-u)+(a[(i+1)*21+j+1]??0)*u;return p+(q-p)*v;};
  for(let i=0;i<96*96;i++){
   const u=(i%96)/95,v=Math.floor(i/96)/95, d=Math.hypot((u-.5)*2,(v-.5)*2);
   const f=.64*noise(u*6,v*6)+.25*noise(u*12,v*12)+.11*noise(u*18,v*18);
   image.data.set([165+65*f,209+38*f,243+12*f,Math.round(235*ease(1-d)*ease((f-.25)*2.5))],i*4);
  }
  c.putImageData(image,0,0);return n;
 }
 let cloudSprites;
 function mount(cell){
  const hauler=cell.querySelector('.bay-hauler');if(!hauler)return null;
  const mk=klass=>{const el=document.createElement('canvas');el.className='fulmine-dome '+klass;el.setAttribute('aria-hidden','true');
   // A bounded 768 x 1152 surface in each plane. Canvas never intercepts touches.
   el.width=768;el.height=1152;hauler.append(el);const c=el.getContext('2d');if(!c){el.remove();return null;}c.scale(.75,.75);return {el,c};};
  const behind=mk('dome-deep'), front=mk('dome-near');
  if(!behind||!front){behind?.el.remove();front?.el.remove();return null;}
  return {hauler,behind,front,cell};
 }
 function bowl(c,g){
  const {cx,rx,ry,floor,depth}=g;
  c.beginPath();c.moveTo(cx-rx,floor);
  c.bezierCurveTo(cx-rx*1.022,floor-ry*.63,cx-rx*.59,floor-ry,cx,floor-ry);
  c.bezierCurveTo(cx+rx*.59,floor-ry,cx+rx*1.022,floor-ry*.63,cx+rx,floor);
  c.ellipse(cx,floor,rx,depth,0,0,Math.PI);c.closePath();
 }
 function glow(c,x,y,rx,ry,stops){
  c.save();c.translate(x,y);c.scale(rx,ry);
  const p=c.createRadialGradient(0,0,0,0,0,1);stops.forEach(([at,col])=>p.addColorStop(at,col));
  c.fillStyle=p;c.fillRect(-1,-1,2,2);c.restore();
 }
 function arc(c,cx,cy,rx,ry,a,b,width,color){c.beginPath();c.ellipse(cx,cy,rx,ry,0,a,b);c.lineWidth=width;c.strokeStyle=color;c.stroke();}
 function bolt(c,g,id,age,energy){
  const {cx,rx,ry,floor}=g, rng=random(id*37199+19874);
  const strength=(.19+.81*Math.sin(Math.PI*clamp(age))**2)*energy;
  if(strength<.025)return;
  // Build a repeatable jagged fork. Geometry never crosses the glass clip.
  const side=id%2?-1:1, x0=cx+(0.52+rng()*.16)*rx*side, y0=floor-(.44+rng()*.29)*ry;
  const x1=cx+(-.46+rng()*.87)*rx, y1=floor-(.12+rng()*.40)*ry;
  let points=[[x0,y0],[x1,y1]];
  for(let level=0;level<5;level++){
   const next=[points[0]];
   for(let j=1;j<points.length;j++){
    const [xa,ya]=points[j-1],[xb,yb]=points[j], dx=xb-xa, dy=yb-ya;
    const turn=(rng()-.5)*(level===0?.34:.53), pivot=.33+.34*rng();
    next.push([xa+dx*pivot-dy*turn,ya+dy*pivot+dx*turn],points[j]);
   }
   points=next;
  }
  const stroke=(pts,w,col)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=w;c.stroke();};
  c.save();c.globalAlpha=strength*.82;c.lineCap='round';c.lineJoin='round';
  c.shadowColor='#439fff';c.shadowBlur=16;
  stroke(points,6.8,'rgba(61,146,238,.68)');c.shadowBlur=8;
  stroke(points,2.9,'#a9deff');
  stroke(points,1.14,'#efffff');
  const [bx,by]=points[8+id%9];
  stroke([[bx,by],[bx-rx*.085*side,by-ry*.09],[bx-rx*.11*side,by-ry*.12],[bx-rx*.19*side,by-ry*.14]],1,'#a9daff');
  c.restore();
 }
 function paint(o,g,t,power,calm){
  const c=o.behind.c, f=o.front.c, {cx,rx,ry,floor,depth}=g;
  c.clearRect(0,0,1024,1536);f.clearRect(0,0,1024,1536);
  const breath=calm?.78:.78+.22*Math.sin(t*2.35);
  // Light sources are fixed to the painted room: wall coils, conductors
  // recessed into the ring, the overhead crossbeam and the metal floor.
  c.save();c.globalAlpha=power;
  const teal=[[0,'rgba(191,252,255,.82)'],[.22,'rgba(79,237,251,.44)'],[.56,'rgba(41,189,238,.12)'],[1,'transparent']];
  for(const x of [65,959]){
   glow(c,x,486,91,96,teal);
   c.save();c.shadowBlur=10;c.shadowColor='#58d8f3';c.globalAlpha*=.65+.25*breath;
   for(const y of [444,462,481,500,518]){
    c.beginPath();c.moveTo(x-23,y);c.quadraticCurveTo(x,y+5,x+23,y);c.strokeStyle='#c1ffff';c.lineWidth=2.2;c.stroke();
   }
   c.restore();
   glow(c,x+(x<512?35:-35),665,138,296,[[0,'rgba(28,158,195,.22)'],[.53,'rgba(29,160,197,.09)'],[1,'transparent']]);
  }
  glow(c,cx,490,320,105,[[0,'rgba(92,184,218,.20)'],[.54,'rgba(90,158,199,.09)'],[1,'transparent']]);
  glow(c,cx,floor+65,rx*1.12,depth*2.06,[[0,'rgba(104,199,251,.38)'],[.48,'rgba(60,162,243,.14)'],[1,'transparent']]);
  arc(c,cx,floor,rx,depth,Math.PI,Math.PI*2,4.2,'rgba(112,216,255,.8)');
  c.restore();
  // Back atmosphere is behind the model. Front atmosphere and glass have a
  // hard spatial clip: fog/bolts cannot spill into the hall or over controls.
  if(!cloudSprites)cloudSprites=[0,1,2,3].map(sprite);
  function mist(a,front){
   a.save();a.globalAlpha=power;bowl(a,g);a.clip();
   const fog=a.createLinearGradient(0,floor-ry,0,floor+depth);
   fog.addColorStop(0,front?'rgba(75,154,200,.035)':'rgba(81,175,226,.14)');
   fog.addColorStop(.65,front?'rgba(84,166,224,.13)':'rgba(57,128,176,.25)');
   fog.addColorStop(1,front?'rgba(150,213,243,.28)':'rgba(182,226,250,.29)');
   a.fillStyle=fog;a.fillRect(cx-rx,floor-ry,rx*2,ry+depth);
   const R=random(front?55:113);
   for(let i=0;i<(front?20:17);i++){
    const u=R(),v=R(),k=R(),s=R(),q=R();
    const turn=t*(.22+.27*s)+6.283*u, rise=(v+t*.075*(.6+s))%1;
    const spread=rx*(.47+.41*rise), x=cx+Math.cos(turn)*spread*(.43+.58*k);
    const y=floor+depth*.46-rise*ry*.81+Math.sin(turn)*depth*.23;
    const w=rx*(.70+.98*k),h=ry*(.28+.47*q), density=front?.55:.78;
    a.globalAlpha=power*density*(.28+.72*Math.sin(Math.PI*rise));
    a.drawImage(cloudSprites[i%4],x-w*.5,y-h*.5,w,h);
   }
   if(front&&!calm){
    const sec=t+.92, j=Math.floor(sec/1.26), m=sec%1.26;
    bolt(a,g,j,m/1.26,power);
    const tail=(sec+.54)%1.81;
    if(tail<1.22)bolt(a,g,Math.floor((sec+.54)/1.81)+23,tail/1.22,power*.56);
   }
   a.restore();
  }
  mist(c,false);mist(f,true);
  f.save();f.globalAlpha=power;
  // Grazing reflection on a curved, transparent surface, with a bright lip on
  // the existing floor, rather than a colored disc sitting on top of the ship.
  const edge=f.createLinearGradient(cx-rx,floor,cx+rx,floor);
  edge.addColorStop(0,'rgba(148,236,255,.72)');edge.addColorStop(.21,'rgba(127,221,254,.35)');
  edge.addColorStop(.48,'rgba(204,244,255,.075)');edge.addColorStop(.80,'rgba(124,220,254,.31)');edge.addColorStop(1,'rgba(185,246,255,.64)');
  bowl(f,g);f.strokeStyle=edge;f.lineWidth=2.7;f.stroke();
  f.save();bowl(f,g);f.clip();
  glow(f,cx-rx*.64,floor-ry*.54,rx*.26,ry*.80,[[0,'rgba(143,227,252,.20)'],[.43,'rgba(113,200,234,.09)'],[1,'transparent']]);
  glow(f,cx+rx*.83,floor-ry*.26,rx*.15,ry*.64,[[0,'rgba(89,212,246,.18)'],[1,'transparent']]);
  f.restore();
  arc(f,cx,floor,rx-7,depth-3,.15,Math.PI-.16,6.0,'rgba(52,176,248,.26)');
  arc(f,cx,floor,rx,depth,.16,Math.PI-.16,2.4,'rgba(174,235,255,.74)');
  for(const a of [.28,.66,1.16,1.95,2.49,2.86]){
   const x=cx+rx*Math.cos(a),y=floor+depth*Math.sin(a);
   glow(f,x,y,36,13,[[0,'rgba(216,250,255,.85)'],[.21,'rgba(88,217,255,.62)'],[1,'transparent']]);
  }
  f.restore();
 }
 function hide(){for(const o of layers.values()){o.behind.el.hidden=true;o.front.el.hidden=true;o.cell.removeAttribute('data-dome-active');}}
 function animate(){
  frame=0;
  if(!work||document.hidden||work.cell.getAttribute('aria-hidden')==='true'||Date.now()>=work.due){hide();return;}
  const {cell,button,due,total}=work, prev=layers.get(cell), o=prev||mount(cell);
  if(!o)return;
  if(!prev)layers.set(cell,o);
  const img=button.querySelector('img');
  const g=domeGeometry(o.hauler.getBoundingClientRect(),img.getBoundingClientRect(),img.naturalWidth,img.naturalHeight);
  if(!g){frame=requestAnimationFrame(animate);return;}
  const now=Date.now(), elapsed=Math.max(0,now-due+total),calm=reduced.matches;
  const raise=calm?1:ease(elapsed/780), fade=calm?1:.76+.24*ease((due-now)/420);
  o.behind.el.hidden=false;o.front.el.hidden=false;cell.setAttribute('data-dome-active','true');
  if(!o.lastPaint||now-o.lastPaint>=32){
   paint(o,{...g,ry:g.ry*(.20+.80*raise)},calm?2:elapsed/1000,(.38+.62*raise)*fade,calm);o.lastPaint=now;
  }
  if(!calm)frame=requestAnimationFrame(animate);
 }
 function sync(city,cell,side,button,state,due,total){
  if(city!=='fulmine'||state!=='working'||!Number.isFinite(due)||!Number.isFinite(total)||total<=0){
   if(work){work=null;if(frame){cancelAnimationFrame(frame);frame=0;}hide();}return;
  }
  if(work?.cell!==cell)hide();
  work={cell,button,due,total};if(!frame)frame=requestAnimationFrame(animate);
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;hide()}else if(work&&!frame)frame=requestAnimationFrame(animate)});
 return sync;
}

const css=`
/* Fulmine ONLY: remove old conduit artwork including the always-visible wires. */
#inside .bay-cell[data-element=fulmine] :is(.local-fx,.local-model-fx){display:none}
#inside .bay-cell[data-element=fulmine] .fulmine-dome{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#inside .bay-cell[data-element=fulmine] .fulmine-dome[hidden]{display:none}
#inside .bay-cell[data-element=fulmine] .dome-deep{z-index:0}
#inside .bay-cell[data-element=fulmine] .dome-near{z-index:3}
`;
export function integrate(html){
 const marker=' syncAudio(p,job,t);',setup='const $=id=>document.getElementById(id);',leave=' inside=false;expanded=false;gesture=null;';
 if(!html.includes('data-fulmine-service-bay')||html.includes('function installFulmineDome')||[marker,setup,leave].some(x=>html.split(x).length!==2))throw Error('Missing/duplicate staging Fulmine hooks');
 const code=[domeGeometry,installFulmineDome].map(f=>String(f)).join('\n');
 return html.replace('</style>',css+'</style>')
 .replace(setup,setup+'\n'+code+'\nconst syncFulmineDome=installFulmineDome();')
 .replace(marker," syncFulmineDome(id,$(active+'Cell'),active,$(active+'Machine'),p,job.due,jobs(active)[job.job]?.ms);\n"+marker)
 .replace(leave,leave+'syncFulmineDome(null);');
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const target=resolve(process.argv[2]||'.');if(!/stag|collaud/i.test(basename(target)))throw Error('Only staging may be patched');
 const file=join(target,'collaudo/officine/index.html');
 await writeFile(file,integrate(await readFile(file,'utf8')));
 console.log('Fulmine: dome, contained storm and room lighting mounted only for active evolutions.');
}
