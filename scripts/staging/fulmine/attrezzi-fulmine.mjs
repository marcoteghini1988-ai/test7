import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
import {pathToFileURL} from 'node:url';

// The assets are painted bitmaps. These functions only fit, stack and move
// them around the real machine and the registered, illustrated workshop floor.
function coverGeometry(stage,img,w,h){
 if(!stage?.width||!stage.height||!img?.width||!img.height||!w||!h)return null;
 const scale=Math.min(img.width/w,img.height/h), W=w*scale, H=h*scale;
 const x=(img.left+(img.width-W)*.5-stage.left)*1024/stage.width;
 const y=(img.bottom-H-stage.top)*1536/stage.height;
 const width=W*1024/stage.width;
 const rx=Math.min(421,Math.max(282,Math.max(512-x,x+width-512)+94));
 const floor=989, top=Math.max(410,Math.min(floor-318,y-85));
 return {rx,floor,top};
}
// The painted rail was measured on the 1024×1536 foreground plate.
// Signed travel is a ground coordinate, not screen x or independent easing.
const wallTrack=Object.freeze({
 cx:512, cy:995, rx:350, ry:102, turnout:.091, entry:1.13, panels:9
});
export function measureWallRail(s,dir){
 const {cx,cy,rx,ry,turnout,entry}=wallTrack;
 const xJoin=rx*Math.sin(turnout),yJoin=cy-ry*Math.cos(turnout);
 if(s>=0){
  const a=turnout+s;
  return {x:cx+dir*rx*Math.sin(a),y:cy-ry*Math.cos(a)};
 }
 const nodes=[[0,2,779],[.16,4,798],[.40,6.2,831],[.61,8.4,849],
  [.77,12.6,869],[.88,16.9,881],[.95,23,888],[.98,26.8,892],[1,xJoin,yJoin]];
 const u=Math.max(0,1+s/entry);
 let i=nodes.findIndex((k,j)=>j>0&&u<=k[0])-1;
 if(i<0)i=nodes.length-2;
 const a=nodes[i],b=nodes[i+1],before=nodes[i-1]??a,after=nodes[i+2]??b;
 const dt=b[0]-a[0],t=(u-a[0])/dt,t2=t*t,t3=t2*t;
 const smooth=(key,joinSlope)=>{
  const left=(b[key]-before[key])/(b[0]-before[0]);
  const right=after===b?joinSlope:(after[key]-a[key])/(after[0]-a[0]);
  return (2*t3-3*t2+1)*a[key]+(t3-2*t2+t)*left*dt+(-2*t3+3*t2)*b[key]+(t3-t2)*right*dt;
 };
 return {x:cx+dir*smooth(1,rx*Math.cos(turnout)*entry),y:smooth(2,ry*Math.sin(turnout)*entry)};
}
function trackDoorSeam(){
 let lo=-wallTrack.entry,hi=0;
 for(let i=0;i<20;i++){const m=(lo+hi)/2;if(measureWallRail(m,1).y<848)lo=m;else hi=m;}
 return (lo+hi)/2;
}
export function wallRailLayout(travel){
 const {entry,panels,turnout}=wallTrack,loop=Math.PI-turnout;
 const door=trackDoorSeam(),side=Math.PI/2-turnout;
 const head=-entry+(entry+loop)*Math.max(0,Math.min(1,travel));
 const pitch=loop/panels, zones=[door,0,side], result=[];
 for(const dir of [-1,1]){
  for(let i=0;i<panels;i++){
   const hi=head-i*pitch,lo=hi-pitch;
   if(hi<=-entry)continue;
   const start=Math.max(-entry,lo);
   // Neighbor segments share exact bounds. A panel spans two short chords
   // of the painted curve; portal and silhouette boundaries never jump lanes.
   const cuts=[start,...[(lo+hi)/2,...zones].filter(x=>x>start+1e-8&&x<hi-1e-8).sort((a,b)=>a-b),hi];
   for(let j=1;j<cuts.length;j++){
    const a=cuts[j-1],b=cuts[j],m=(a+b)/2;
    result.push({dir,idx:i,kind:m<door?'hall':m<0?'raccordo':m<side?'dietro':'davanti',
     a,b,u0:(a-lo)/pitch,u1:(b-lo)/pitch,p0:measureWallRail(a,dir),p1:measureWallRail(b,dir)});
   }
  }
  // The tiny rear ends follow the return side of the drawn Y to close flush.
  // They deploy only over the last fraction, always attached to the rail.
  const k=Math.max(0,Math.min(1,(travel-.982)/.018));
  if(k>0){
   const rb=(a)=>({x:wallTrack.cx+dir*wallTrack.rx*Math.sin(a),y:wallTrack.cy-wallTrack.ry*Math.cos(a)});
   const a=turnout*(1-k);
   result.push({dir,idx:panels,kind:'sigillo',a:a-turnout,b:0,u0:0,u1:(turnout-a)/pitch,p0:rb(a),p1:rb(turnout)});
  }
 }
 return result;
}
function wallTextureSlice(p,w,h,body){
 const right=p.p1.x>=p.p0.x;
 let a=right?p.p0:p.p1,b=right?p.p1:p.p0;
 const u0=right?p.u0:1-p.u1,u1=right?p.u1:1-p.u0;
 const sw=228,sh=394,tx=w/1024,ty=h/1536;
 const x0=a.x*tx,x1=b.x*tx,y0=a.y*ty,y1=b.y*ty;
 const h0=body*(.55+(a.y-778)*.002)*ty,h1=body*(.55+(b.y-778)*.002)*ty;
 if(x1-x0<.08||u1-u0<1e-6||h1<=0)return null;
 const span=u1-u0,g=h0/h1-1,c=x0,f=y0-h0;
 const ax=x1-x0+g*x1,ay=y1-h1-f+g*(y1-h1);
 // Exact perspective mapping from the captured sprite subrectangle into
 // the rail's measured quad, including varying apparent height at each foot.
 const values=[ax/(sw*span),ay/(sw*span),0,g/(sw*span),0,h0/sh,0,0,0,0,1,0,
  c-ax*u0/span,f-ay*u0/span,0,1-g*u0/span];
 return {transform:'matrix3d('+values.map(v=>v.toFixed(7)).join(',')+')',
  clip:'inset(0 '+((1-u1)*100).toFixed(6)+'% 0 '+(u0*100).toFixed(6)+'%)',z:20+Math.round((a.y+b.y)*.25)};
}
function installFulmineCover(){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'), layers=new Map();
 let frame=0,work=null;
 const clamp=x=>Math.min(1,Math.max(0,x));
 const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
 const image=(name,cls)=>{
  const el=document.createElement('img');el.alt='';el.className=cls;el.draggable=false;
  el.src=new URL(name,document.baseURI);return el;
 };
 function plane(name,parent){
  const n=document.createElement('div');n.className='fulmine-layer '+name;
  n.setAttribute('aria-hidden','true');n.hidden=true;parent.append(n);return n;
 }
 function facePlate(){
  const tile=document.createElement('div');tile.className='fulmine-panel';
  tile.append(
   image('fulmine-scudo-esterno.webp','fulmine-componente fulmine-pelle-esterno'),
   image('fulmine-scudo-interno.webp','fulmine-componente fulmine-pelle-interno'),
   image('fulmine-trave.webp','fulmine-componente fulmine-trave'),
   image('fulmine-soglia.webp','fulmine-componente fulmine-soglia')
  );
  return tile;
 }
 function railHardware(jaw,truck){
  const node=document.createElement('div');node.className='fulmine-ferratura'+(jaw?' fulmine-jaw':truck?' fulmine-truck':'');
  if(!truck)node.append(image(jaw?'fulmine-ganascia.webp':'fulmine-montante.webp','fulmine-montante'));
  if(jaw||truck)node.append(image('fulmine-carrello.webp','fulmine-carrello'));
  return node;
 }
 function mount(cell){
  const stage=cell.querySelector('.bay-hauler');if(!stage)return null;
  const hall=plane('fulmine-hall',stage),back=plane('fulmine-back',stage),near=plane('fulmine-near',stage);
  const spray=el=>{
   const n=document.createElement('div');n.className='fulmine-storm';el.append(n);
   n.append(image('fulmine-nebbia.webp','fulmine-mist mist-one'),image('fulmine-nebbia.webp','fulmine-mist mist-two'));
   return n;
  };
  spray(back);const storm=spray(near);
  storm.append(image('fulmine-scarica.webp','fulmine-bolt bolt-one'),image('fulmine-scarica.webp','fulmine-bolt bolt-two'));
  const rear=image('fulmine-retro.webp','fulmine-retro');stage.prepend(rear);
  const doors=document.createElement('div');doors.className='fulmine-portoni';doors.hidden=true;rear.after(hall,doors);
  for(const name of ['sin','des'])doors.append(image('fulmine-anta-'+name+'.webp','fulmine-door door-'+name));
  const lock=image('fulmine-accoppiatore.webp','fulmine-accoppiatore');lock.hidden=true;near.append(lock);
  return {stage,hall,back,near,cell,doors,lock,tiles:[],hardware:new Map()};

 }
 function hide(){
  for(const o of layers.values()){
   o.hall.hidden=o.back.hidden=o.near.hidden=true;o.doors.style.setProperty('--door','0%');o.doors.hidden=o.cell.getAttribute('aria-hidden')==='true';o.cell.removeAttribute('data-dome-active');delete o.cell.dataset.pareteChiusa;
  }
 }
 function animate(){
  frame=0;
  if(!work||document.hidden||work.cell.getAttribute('aria-hidden')==='true'||Date.now()>=work.due){hide();return;}
  const {cell,button,due,total}=work, prev=layers.get(cell), o=prev||mount(cell);
  if(!o)return;
  if(!prev)layers.set(cell,o);
  const img=button.querySelector('img');
  const g=img&&coverGeometry(o.stage.getBoundingClientRect(),img.getBoundingClientRect(),img.naturalWidth,img.naturalHeight);
  if(!g){frame=requestAnimationFrame(animate);return;}
  const now=Date.now(), elapsed=Math.max(0,now-due+total),calm=reduced.matches;
  const forwardDelay=510, forwardTime=3130, returnTime=1580, doorCloseTime=280;
  const advance=calm?1:ease((elapsed-forwardDelay)/forwardTime);
  const retreat=calm?1:ease((due-now-doorCloseTime)/returnTime);
  const travel=Math.min(advance,retreat), power=calm?1:ease((travel-.62)/.31);
  const door=calm?1:Math.min(ease(elapsed/575),ease((due-now)/doorCloseTime));
  const body=(g.floor-g.top)*.80, w=o.stage.clientWidth, h=o.stage.clientHeight;
  for(const plane of [o.hall,o.back,o.near]){
   plane.hidden=false;
   plane.style.setProperty('--half',wallTrack.rx/10.24+'%');
   plane.style.setProperty('--crown',(g.floor-body-50)/15.36+'%');
   plane.style.setProperty('--span',(body+115)/15.36+'%');
   plane.style.setProperty('--current',power.toFixed(3));
  }
  o.doors.hidden=false;o.doors.style.setProperty('--door',(door*99)+'%');
  const pieces=wallRailLayout(travel);
  let count=0;
  for(const p of pieces){
   // One shaped cladding belt spans three articulated rail intervals. This
   // texture mapping changes the build, never the tracked world positions.
   const start=p.kind==='sigillo'?0:(2-p.idx%3);
   const tex=p.kind==='sigillo'?p:{...p,u0:(start+p.u0)/3,u1:(start+p.u1)/3};
   const ptx=wallTextureSlice(tex,w,h,body);
   if(!ptx)continue;
   const tile=o.tiles[count]||facePlate();o.tiles[count++]=tile;
   const layer=p.kind==='hall'?o.hall:p.kind==='davanti'?o.near:o.back;
   if(tile.parentElement!==layer)layer.append(tile);
   tile.hidden=false;tile.dataset.guide=p.kind;tile.dataset.lato=String(p.dir);tile.dataset.pannello=String(p.idx);
   tile.dataset.faccia=p.kind==='davanti'?'esterna':'interna';
   tile.style.transform=ptx.transform;tile.style.clipPath=ptx.clip;tile.style.zIndex=String(ptx.z);
  }
  while(count<o.tiles.length)o.tiles[count++].hidden=true;
  // The actual mechanical ribs use shared wall joints, not offsets
  // interpolated independently from the approved rail. Their wheels make
  // the depth ordering and contact at the portal visible even edge-on.
  const seen=new Set();
  for(const p of pieces){
   if(p.kind==='sigillo'||p.u1<.99999||p.idx%3===2)continue;
   const key=p.dir+':'+p.idx,jaw=p.idx===0,truck=p.idx%3===1;
   if(seen.has(key))continue;seen.add(key);
   const node=o.hardware.get(key)||railHardware(jaw,truck);o.hardware.set(key,node);
   const layer=p.kind==='hall'?o.hall:p.kind==='davanti'?o.near:o.back;
   if(node.parentElement!==layer)layer.append(node);
   const point=p.p1, depth=.55+(point.y-778)*.002;
   const width=body*depth*(jaw?.232:truck?.188:.266), height=body*depth*(jaw?1.014:1.027);
   // Slightly offset paired front jaws around their rail pivot. Their
   // faces meet exactly at the front seam; the wheels stay on the guide.
   const ownSide=p.dir<0?1:-1;
   node.hidden=false;
   node.dataset.lato=String(p.dir);
   node.dataset.guide=p.kind;
   node.style.left=point.x/10.24+'%';
   node.style.top=point.y/15.36+'%';
   node.style.width=width/10.24+'%';
   node.style.height=height/15.36+'%';
   node.style.zIndex=String(23+Math.round(point.y*.5));
   node.style.setProperty('--verso',String(ownSide));
   node.style.setProperty('--centro',jaw?(p.dir<0?'-98%':'-2%'):'-50%');
  }
  for(const [key,node] of o.hardware)if(!seen.has(key))node.hidden=true;
  const latchY=wallTrack.cy+wallTrack.ry, latchDepth=.55+(latchY-778)*.002;
  o.lock.hidden=travel<1;
  if(!o.lock.hidden){
   o.lock.style.left=wallTrack.cx/10.24+'%';o.lock.style.top=latchY/15.36+'%';
   o.lock.style.width=body*latchDepth*.245/10.24+'%';
   o.lock.style.height=body*latchDepth*.92/15.36+'%';
   o.lock.style.zIndex=String(22+Math.round(latchY*.5));
  }
  cell.dataset.pareteChiusa=String(travel>=1);
  cell.setAttribute('data-dome-active','true');
  if(!calm&&(elapsed<forwardDelay+forwardTime+30||due-now<returnTime+doorCloseTime+30))frame=requestAnimationFrame(animate);

 }
 function sync(city,cell,button,state,due,total){
  if(city==='fulmine'&&cell&&cell.getAttribute('aria-hidden')!=='true'){
   const o=layers.get(cell)||mount(cell);
   if(o){layers.set(cell,o);o.doors.hidden=false;}
  }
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
/* Fulmine staging only. Bitmap plates layered around the official machine. */
#inside .bay-cell[data-element=fulmine] :is(.local-fx,.local-model-fx){display:none}
#inside .bay-cell[data-element=fulmine] .fulmine-layer{position:absolute;inset:0;pointer-events:none;container-type:size}
#inside .bay-cell[data-element=fulmine] .fulmine-layer[hidden]{display:none}
#inside .bay-cell[data-element=fulmine] .fulmine-hall{
 z-index:0;clip-path:polygon(35.3% 39.15%,64.8% 39.15%,68.25% 41.5%,68.25% 55.35%,31.75% 55.35%,31.75% 41.5%);
}
#inside .bay-cell[data-element=fulmine] .fulmine-back{z-index:0}
#inside .bay-cell[data-element=fulmine] .fulmine-near{z-index:3}
#inside .bay-cell[data-element=fulmine] .fulmine-retro{
 position:absolute;display:block;pointer-events:none;inset:0;width:100%;height:100%;object-fit:fill;z-index:0;

}
#inside .bay-cell[data-element=fulmine] .fulmine-portoni{
 clip-path:polygon(9% 0,92% 0,100% 14%,100% 100%,0 100%,0 14%);
 position:absolute;display:flex;pointer-events:none;left:31.5%;top:39.1%;width:36.7%;height:16.5%;overflow:hidden;z-index:0;
}
#inside .bay-cell[data-element=fulmine] :is(.fulmine-portoni,.fulmine-panel,.fulmine-ferratura,.fulmine-accoppiatore)[hidden]{display:none}
#inside .bay-cell[data-element=fulmine] .fulmine-door{display:block;width:50%;height:100%;object-fit:fill}
#inside .bay-cell[data-element=fulmine] .door-sin{transform:translateX(calc(-1 * var(--door,0%)))}
#inside .bay-cell[data-element=fulmine] .door-des{transform:translateX(var(--door,0%))}
#inside .bay-cell[data-element=fulmine] .fulmine-panel{
 position:absolute;display:block;left:0;top:0;width:228px;height:394px;transform-origin:0 0;backface-visibility:hidden;
}
#inside .bay-cell[data-element=fulmine] .fulmine-componente{
 position:absolute;display:block;left:0;width:100%;object-fit:fill;pointer-events:none;
}
#inside .bay-cell[data-element=fulmine] .fulmine-trave{top:6.5%;height:17%;filter:brightness(.85);transition:filter 550ms ease-out}
#inside .bay-cell[data-element=fulmine][data-parete-chiusa=true] .fulmine-trave{filter:brightness(1.17) saturate(1.16)}
#inside .bay-cell[data-element=fulmine] .fulmine-soglia{top:90.8%;height:9.2%}
#inside .bay-cell[data-element=fulmine] :is(.fulmine-pelle-esterno,.fulmine-pelle-interno){top:53%;height:41.5%}
#inside .bay-cell[data-element=fulmine] .fulmine-panel[data-faccia=interna] .fulmine-pelle-esterno,
#inside .bay-cell[data-element=fulmine] .fulmine-panel[data-faccia=esterna] .fulmine-pelle-interno{display:none}
#inside .bay-cell[data-element=fulmine] .fulmine-ferratura{
 position:absolute;display:block;pointer-events:none;transform:translate(-50%,-100%);
}
#inside .bay-cell[data-element=fulmine] :is(.fulmine-montante,.fulmine-carrello){
 position:absolute;display:block;object-fit:fill;pointer-events:none;left:50%;
}
#inside .bay-cell[data-element=fulmine] .fulmine-montante{
 bottom:0;width:88%;height:100%;transform:translateX(var(--centro,-50%)) scaleX(var(--verso,1));transform-origin:50% 50%;
}
#inside .bay-cell[data-element=fulmine] .fulmine-jaw .fulmine-montante{bottom:8%;height:92%}
#inside .bay-cell[data-element=fulmine] .fulmine-carrello{
 bottom:-.5%;width:100%;height:13%;transform:translateX(-50%) scaleX(var(--verso,1));
}
#inside .bay-cell[data-element=fulmine] .fulmine-accoppiatore{
 position:absolute;display:block;object-fit:fill;pointer-events:none;transform:translate(-50%,-100%);
 animation:f-accoppa .19s ease-out both;
}
@keyframes f-accoppa{from{transform:translate(-50%,-88%);opacity:.28}to{transform:translate(-50%,-100%);opacity:1}}
@media(prefers-reduced-motion:reduce){
 #inside .bay-cell[data-element=fulmine] .fulmine-accoppiatore{animation:none}
}
#inside .bay-cell[data-element=fulmine] .fulmine-storm{
 z-index:12;position:absolute;left:50%;top:var(--crown);width:calc(var(--half) * 1.86);height:var(--span);
 transform:translateX(-50%);opacity:var(--current);overflow:hidden;
 mask-image:radial-gradient(ellipse 66% 63% at 50% 58%,#000 46%,#000b 67%,transparent 93%);
}
#inside .bay-cell[data-element=fulmine] :is(.fulmine-mist,.fulmine-bolt){
 position:absolute;width:100%;height:auto;object-fit:contain;display:block
}
#inside .bay-cell[data-element=fulmine] .mist-one{width:128%;left:-20%;top:26%;animation:f-mist-a 6.4s ease-in-out infinite alternate}
#inside .bay-cell[data-element=fulmine] .mist-two{width:123%;left:-10%;bottom:-1%;animation:f-mist-b 7.7s ease-in-out infinite alternate}
#inside .bay-cell[data-element=fulmine] .fulmine-back .fulmine-storm{opacity:calc(var(--current) * .81)}
#inside .bay-cell[data-element=fulmine] .fulmine-near .fulmine-mist{filter:opacity(.78)}
#inside .bay-cell[data-element=fulmine] .bolt-one{left:6%;top:22%;width:81%;animation:f-strike 3.2s ease-out infinite}
#inside .bay-cell[data-element=fulmine] .bolt-two{left:20%;bottom:3%;width:76%;transform:scaleX(-1) rotate(-13deg);animation:f-strike 4.7s 1.1s ease-out infinite both}
@keyframes f-mist-a{from{transform:translate(-5%,10%) scale(.86);opacity:.46} to{transform:translate(10%,-9%) scale(1.09);opacity:.82}}
@keyframes f-mist-b{from{transform:translate(8%,1%) scaleX(-1);opacity:.78} to{transform:translate(-11%,-11%) scaleX(-1.1);opacity:.49}}
@keyframes f-strike{0%,20%,27%,38%,100%{opacity:.13} 22%,30%{opacity:.94} 24%,34%{opacity:.27}}
@media(prefers-reduced-motion:reduce){
 #inside .bay-cell[data-element=fulmine] :is(.fulmine-mist,.fulmine-bolt){animation:none}
 #inside .bay-cell[data-element=fulmine] .fulmine-bolt{opacity:.32}
}
`;
export function integrate(html){
 const marker=' syncAudio(p,job,t);',setup='const $=id=>document.getElementById(id);',leave=' inside=false;expanded=false;gesture=null;';
 if(!html.includes('data-fulmine-service-bay')||html.includes('function installFulmineCover')||[marker,setup,leave].some(x=>html.split(x).length!==2))throw Error('Missing/duplicate staging Fulmine hooks');
 const code='const wallTrack=Object.freeze('+JSON.stringify(wallTrack)+');\n'+[coverGeometry,measureWallRail,trackDoorSeam,wallRailLayout,wallTextureSlice,installFulmineCover].map(f=>String(f)).join('\n');
 return html.replace('</style>',css+'</style>')
 .replace(setup,setup+'\n'+code+'\nconst syncFulmineCover=installFulmineCover();')
 .replace(marker," syncFulmineCover(id,$(active+'Cell'),$(active+'Machine'),p,job.due,jobs(active)[job.job]?.ms);\n"+marker)
 .replace(leave,leave+'syncFulmineCover(null);');
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const target=resolve(process.argv[2]||'.');if(!/stag|collaud/i.test(basename(target)))throw Error('Only staging may be patched');
 const room=join(target,'collaudo/officine'),file=join(room,'index.html');
 for(const name of ['fulmine-retro.webp','fulmine-anta-sin.webp','fulmine-anta-des.webp','fulmine-scudo-esterno.webp','fulmine-scudo-interno.webp','fulmine-trave.webp','fulmine-soglia.webp','fulmine-ganascia.webp','fulmine-montante.webp','fulmine-carrello.webp','fulmine-accoppiatore.webp','fulmine-nebbia.webp','fulmine-scarica.webp'])await copyFile(new URL('./'+name,import.meta.url),join(room,name));
 await writeFile(file,integrate(await readFile(file,'utf8')));
 console.log('Fulmine: new illustrated mechanical wall assembly, continuous calibrated rail, independent guides and interior storms.');
}
