import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
import {pathToFileURL} from 'node:url';

// The landing ring in fulmine-pedana.webp is the fixed physical datum.
// A vented, opaque hood lowers into the existing docking area.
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
 // The open front is a real gap: the storm is clipped by the hood and
 // the floor, not shaded by a transparent surface.
 function chamber(c,g){
  const {cx,rx,ry,floor,depth}=g, y=floor-ry;
  c.beginPath();c.moveTo(cx-rx*.82,y+36);c.lineTo(cx+rx*.82,y+36);
  c.lineTo(cx+rx*.94,floor+depth*.20);
  c.quadraticCurveTo(cx,floor+depth*1.52,cx-rx*.94,floor+depth*.20);
  c.closePath();
 }
 function hood(f,g,drop,power,breath){
  const {cx,rx,ry,floor,depth}=g;
  const y=floor-ry-(1-drop)*Math.min(ry*.37,190), w=rx;
  const path=(pts)=>{f.beginPath();pts.forEach(([a,b],i)=>i?f.lineTo(cx+a*w,y+b):f.moveTo(cx+a*w,y+b));f.closePath();};
  const shade=(a,b,colors)=>{const q=f.createLinearGradient(0,y+a,0,y+b);for(const [n,c] of colors)q.addColorStop(n,c);return q;};
  const painted=(pts,fill,line='#292429',width=2)=>{path(pts);f.fillStyle=fill;f.fill();if(line){f.lineWidth=width;f.strokeStyle=line;f.stroke();}};
  f.save();f.lineJoin='round';
  // Copper-edged dark steel, lit warmly from the existing ceiling and
  // electrically from below. The chamfer and underside have distinct planes.
  const metal=shade(-52,83,[[0,'#5e6060'],[.17,'#485254'],[.38,'#283638'],[.57,'#405054'],[.76,'#1c292e'],[1,'#0c151c']]);
  const top=[[-1,42],[-.92,-18],[-.66,-62],[.66,-62],[.92,-18],[1,42],[.83,65],[-.83,65]];
  painted(top,metal,'#1c2123',5);
  painted([[-.91,-14],[-.65,-58],[.65,-58],[.91,-14],[.73,2],[-.73,2]],
    shade(-62,4,[[0,'#686d68'],[.12,'#8e8776'],[.36,'#555a55'],[1,'#354044']]),'#7b6e59',2);
  painted([[-1,42],[-.82,21],[.82,21],[1,42],[.83,65],[-.83,65]],
    shade(21,66,[[0,'#333b3d'],[.33,'#202528'],[.86,'#131d23'],[1,'#395c65']]),'#9f7b50',2.4);
  // Metal wear follows perspective rather than looking like fresh painted UI.
  f.save();path(top);f.clip();
  const grain=random(31677);
  for(let i=0;i<180;i++){
   const x=cx+w*(grain()*2-1), yy=y-63+grain()*132, len=2+grain()*18;
   f.fillStyle=i%3?'rgba(181,162,117,.12)':'rgba(2,12,17,.24)';
   f.fillRect(x,yy,len,1+grain()*.65);
  }
  f.restore();
  // Guide baffles come down with the hood. They block only the edges.
  for(const sign of [-1,1]){
   const h=Math.min(ry*.47,216);
   const p=[[.83*sign,62],[.993*sign,43],[1.018*sign,h],[.947*sign,h+31],[.854*sign,h+9]];
   painted(p,shade(43,h+31,[[0,'#434443'],[.30,'#263941'],[.82,'#1b2b35'],[1,'#75614a']]),'#745d46',2.4);
   painted([[.873*sign,73],[.937*sign,60],[.956*sign,h-6],[.906*sign,h+2]],
    '#152731','#49595c',1.8);
   for(let j=0;j<4;j++)painted([[.883*sign,95+j*14],[.934*sign,91+j*14],[.935*sign,96+j*14],[.883*sign,100+j*14]],
    j===3?'#3eaabe':'#5a6668',null);
  }
  // Brushed ribs and fixed fasteners, no moving arm or cables.
  for(const x of [-.79,-.56,-.30,.30,.56,.79]){
   painted([[x-.028,-12],[x+.026,-12],[x+.036,18],[x-.027,18]],'#283235','#8c7960',1.5);
   f.beginPath();f.arc(cx+x*w,y+43,3.8,0,Math.PI*2);f.fillStyle='#aa8b64';f.fill();
  }
  f.globalAlpha=.32+.56*power*breath;
  f.lineCap='round';f.shadowBlur=15;f.shadowColor='#65d9ff';f.strokeStyle='#9eefef';f.lineWidth=3.0;
  for(const start of [-.69,-.19,.31]){
   f.beginPath();f.moveTo(cx+start*w,y+59);f.lineTo(cx+(start+.33)*w,y+59);f.stroke();
  }
  f.restore();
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
  // Build a repeatable jagged fork. Geometry never crosses the hood clip.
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
 function paint(o,g,t,power,calm,drop){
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
  // Back atmosphere is behind the model. Front atmosphere has a
  // hard spatial clip: fog/bolts cannot spill into the hall or over controls.
  if(!cloudSprites)cloudSprites=[0,1,2,3].map(sprite);
  function mist(a,front){
   a.save();a.globalAlpha=power;chamber(a,g);a.clip();
   const fog=a.createLinearGradient(0,floor-ry,0,floor+depth);
   fog.addColorStop(0,front?'rgba(75,154,200,0)':'rgba(81,175,226,.02)');
   fog.addColorStop(.65,front?'rgba(84,166,224,.035)':'rgba(57,128,176,.09)');
   fog.addColorStop(1,front?'rgba(150,213,243,.12)':'rgba(182,226,250,.15)');
   a.fillStyle=fog;a.fillRect(cx-rx,floor-ry,rx*2,ry+depth);
   const R=random(front?55:113);
   for(let i=0;i<(front?20:17);i++){
    const u=R(),v=R(),k=R(),s=R(),q=R();
    const turn=t*(.22+.27*s)+6.283*u, rise=(v+t*.075*(.6+s))%1;
    const spread=rx*(.47+.41*rise), x=cx+Math.cos(turn)*spread*(.43+.58*k);
    const y=floor+depth*.46-rise*ry*.81+Math.sin(turn)*depth*.23;
    const w=rx*(.70+.98*k),h=ry*(.28+.47*q), density=front?.42:.70;
    a.globalAlpha=power*density*(.15+.85*Math.sin(Math.PI*rise));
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
  arc(f,cx,floor,rx-7,depth-3,.15,Math.PI-.16,6.0,'rgba(52,176,248,.26)');
  arc(f,cx,floor,rx,depth,.16,Math.PI-.16,1.8,'rgba(174,235,255,.39)');
  for(const a of [.28,.66,1.16,1.95,2.49,2.86]){
   const x=cx+rx*Math.cos(a),y=floor+depth*Math.sin(a);
   glow(f,x,y,36,13,[[0,'rgba(216,250,255,.85)'],[.21,'rgba(88,217,255,.62)'],[1,'transparent']]);
  }
  f.restore();
  hood(f,g,drop,power,breath);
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
  const closing=calm?1:ease(elapsed/970), opening=calm?1:ease((due-now)/570);
  const drop=Math.min(closing,opening), power=ease((drop-.28)/.72);
  o.behind.el.hidden=false;o.front.el.hidden=false;cell.setAttribute('data-dome-active','true');
  if(!o.lastPaint||now-o.lastPaint>=32){
   paint(o,g,calm?2:elapsed/1000,power,calm,drop);o.lastPaint=now;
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
 console.log('Fulmine: descending metal hood, contained storm and active room lighting.');
}
