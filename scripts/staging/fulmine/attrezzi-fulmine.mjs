import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
import {pathToFileURL} from 'node:url';

// The assets are painted bitmaps. These functions only fit, stack and move
// them around the real machine and the existing, unmodified workshop floor.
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
 function mount(cell){
  const stage=cell.querySelector('.bay-hauler');if(!stage)return null;
  const back=plane('fulmine-back',stage),near=plane('fulmine-near',stage);
  const spray=el=>{
   const n=document.createElement('div');n.className='fulmine-storm';el.append(n);
   n.append(image('fulmine-nebbia.webp','fulmine-mist mist-one'),image('fulmine-nebbia.webp','fulmine-mist mist-two'));
   return n;
  };
  spray(back);const storm=spray(near);
  storm.append(image('fulmine-scarica.webp','fulmine-bolt bolt-one'),image('fulmine-scarica.webp','fulmine-bolt bolt-two'));
  const doors=document.createElement('div');doors.className='fulmine-portoni';doors.hidden=true;stage.prepend(doors);
  for(const name of ['sin','des'])doors.append(image('fulmine-portone-'+name+'.webp','fulmine-door door-'+name));
  const ring=image('fulmine-anello.webp','fulmine-ring');back.append(ring);
  const ribs=Array.from({length:6},()=>image('fulmine-costola.webp','fulmine-rib'));
  for(const rib of ribs)near.append(rib);
  return {stage,back,near,cell,doors,ring,ribs};

 }
 function hide(){
  for(const o of layers.values()){
   o.back.hidden=o.near.hidden=true;o.doors.style.setProperty('--door','0%');o.doors.hidden=o.cell.getAttribute('aria-hidden')==='true';o.cell.removeAttribute('data-dome-active');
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
  const enter=calm?1:ease((elapsed-480)/1480);
  const withdraw=calm?1:ease((due-now)/820);
  const arrival=Math.min(enter,withdraw);
  const spread=ease((arrival-.28)/.72);
  const power=ease((arrival-.80)/.20);
  const door=calm?1:Math.min(ease(elapsed/780),ease((due-now)/430));
  for(const plane of [o.back,o.near]){
   plane.hidden=false;
   plane.style.setProperty('--half',spread*g.rx/10.24+'%');
   plane.style.setProperty('--crown',g.top/15.36+'%');
   plane.style.setProperty('--span',(g.floor-g.top+82)/15.36+'%');
   plane.style.setProperty('--current',power.toFixed(3));
  }
  o.doors.hidden=false;o.doors.style.setProperty('--door',(door*99)+'%');
  const scale=.43+.57*arrival, base=640+arrival*(g.floor-640);
  const radius=g.rx*(.33+.67*spread)*scale, rise=g.floor-g.top;
  o.ring.style.left='50%';
  o.ring.style.top=(base-12)/15.36+'%';
  o.ring.style.width=2.06*radius/10.24+'%';
  o.ring.style.height=radius*.43/15.36+'%';
  o.ring.style.opacity=String(clamp(enter*8)*withdraw);
  for(let i=0;i<o.ribs.length;i++){
   const theta=(i/o.ribs.length)*2*Math.PI+(calm?0:elapsed/1000*.62);
   const sin=Math.sin(theta),cos=Math.cos(theta);
   const rib=o.ribs[i], plane=sin<0?o.back:o.near;
   if(rib.parentElement!==plane)plane.append(rib);
   rib.style.left=(512+cos*radius)/10.24+'%';
   rib.style.top=(base+sin*radius*.19)/15.36+'%';
   rib.style.height=(rise*(.42+.59*arrival)*(1+sin*.11))/15.36+'%';
   rib.style.opacity=String(clamp(enter*8)*withdraw*(sin<0?.69:.96));
   rib.style.transform='translate(-50%,-100%) scaleX('+((cos<0?-1:1)*(.6+.4*Math.abs(cos)))+')';
   rib.style.zIndex=String(2+Math.round((1+sin)*6));
  }
  cell.setAttribute('data-dome-active','true');
  if(!calm)frame=requestAnimationFrame(animate);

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
#inside .bay-cell[data-element=fulmine] .fulmine-back{z-index:0}
#inside .bay-cell[data-element=fulmine] .fulmine-near{z-index:3}
#inside .bay-cell[data-element=fulmine] .fulmine-portoni{
 position:absolute;display:flex;pointer-events:none;left:34%;top:32.3%;width:32%;height:15.8%;overflow:hidden;z-index:0;
 filter:drop-shadow(0 6px 6px #101c21b0)
}
#inside .bay-cell[data-element=fulmine] .fulmine-portoni[hidden]{display:none}
#inside .bay-cell[data-element=fulmine] .fulmine-door{display:block;width:50%;height:100%;object-fit:fill}
#inside .bay-cell[data-element=fulmine] .door-sin{transform:translateX(calc(-1 * var(--door)))}
#inside .bay-cell[data-element=fulmine] .door-des{transform:translateX(var(--door))}
#inside .bay-cell[data-element=fulmine] .fulmine-rib{
 position:absolute;width:auto;max-width:22%;display:block;object-fit:contain;filter:drop-shadow(1px 5px 6px #0e1b2440)
}
#inside .bay-cell[data-element=fulmine] .fulmine-ring{
 position:absolute;height:auto;display:block;transform:translate(-50%,-37%);z-index:1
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
#inside .bay-cell[data-element=fulmine][data-dome-active] .bay-hauler{
 box-shadow:inset 0 0 3cqw #64dbff20
}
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
 const code=[coverGeometry,installFulmineCover].map(f=>String(f)).join('\n');
 return html.replace('</style>',css+'</style>')
 .replace(setup,setup+'\n'+code+'\nconst syncFulmineCover=installFulmineCover();')
 .replace(marker," syncFulmineCover(id,$(active+'Cell'),$(active+'Machine'),p,job.due,jobs(active)[job.job]?.ms);\n"+marker)
 .replace(leave,leave+'syncFulmineCover(null);');
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const target=resolve(process.argv[2]||'.');if(!/stag|collaud/i.test(basename(target)))throw Error('Only staging may be patched');
 const room=join(target,'collaudo/officine'),file=join(room,'index.html');
 for(const name of ['fulmine-portone-sin.webp','fulmine-portone-des.webp','fulmine-costola.webp','fulmine-anello.webp','fulmine-nebbia.webp','fulmine-scarica.webp'])await copyFile(new URL('./'+name,import.meta.url),join(room,name));
 await writeFile(file,integrate(await readFile(file,'utf8')));
 console.log('Fulmine: illustrated sliding doors and orbiting cage with separate storm plates.');
}
