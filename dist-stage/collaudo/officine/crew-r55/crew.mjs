/* Stage R55: the exact R33/R36 Hangar skeletal poses, registered to the
 * painted workshop benches. Every station owns its own independent timeline.
 * The machine, evolution ledger, FX/audio and gestures remain native. */
import {LEFT,RIGHT,frameAt,durationFrames} from './motion.mjs';
const DATA = await fetch(new URL('./native-motion.json',import.meta.url),{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('Motion ledger');return r.json()});
const ROOM = document.querySelector('#inside'), STAGE=document.querySelector('#stage');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const MODEL = {
 // [left x, left foot, right x, right foot, back-aisle depth, tile height, palette, bench roles]
 fulmine:{support:[21,56.9,79,56.6,1.8,13.4,'tessa','connettori e bobine'],mother:[21,56.9,79,56.6,1.8,13.8,'nora','alimentazione e diagnostica']},
 luce:{support:[25,59.2,75,59.1,2.4,13.6,'tessa','lenti e dispositivi ottici'],mother:[25,59.2,75,59.1,2.4,13.9,'nora','calibrazione e diagnostica']},
 acqua:{support:[23,58.8,77,58.9,2.1,14.1,'nora','pressione e valvole'],mother:[21,55.8,79,55.7,1.3,13.9,'tessa','circuiti idraulici']},
 metallo:{support:[21,59.0,79,58.9,1.4,14.1,'rafi','utensili e alimentazione'],mother:[20,59.1,80,59.1,1.4,14.1,'nora','diagnostica e saldatura']},
 ombra:{support:[21,59.0,79,59.1,1.4,13.6,'nora','rilevatori a campo schermato'],mother:[21,59.1,79,59.3,1.6,14.0,'tessa','banchi schermati']},
 fuoco:{support:[21,60.9,79,60.9,1.8,14.4,'tessa','raffreddamento e sensori termici'],mother:[21,60.1,79,60.1,1.7,14.1,'rafi','condotti e termometri']},
 ghiaccio:{support:[22,58.6,78,58.6,1.5,13.8,'nora','sensori e scambiatori'],mother:[21,61.8,79,61.6,1.1,14.2,'rafi','impianto di raffreddamento']},
 vento:{support:[22,58.2,78,58.2,1.3,14.0,'nora','pressione e stazione pneumatica'],mother:[21,59.3,79,59.4,1.4,14.1,'tessa','turbine e pannello di controllo']},
 terra:{support:[21,59.4,79,59.3,1.3,14.0,'rafi','smerigliatura e sensori minerali'],mother:[21,57.8,79,58.1,1.4,13.6,'tessa','banco di analisi e macine']},
 gravita:{support:[21,58.2,79,58.1,1.2,13.8,'tessa','bobine inerziali e misuratori'],mother:[21,57.8,79,57.7,1.0,13.8,'nora','giunti e stazione gravimetrica']}
};
// R131: stage-only first-use briefing. Durable per element and each distinct real station.
const ELEMENTS=Object.freeze({fulmine:'Fulmine',luce:'Luce',acqua:'Acqua',metallo:'Metallo',ombra:'Ombra',fuoco:'Fuoco',ghiaccio:'Ghiaccio',vento:'Vento',terra:'Terra',gravita:'Gravità'});
const FEMALE_GUIDES=new Set(['luce-support','acqua-mother','ombra-mother','fuoco-support','vento-mother','terra-mother','gravita-support']);
const guideName=(city,side)=>city==='fulmine'?(side==='mother'?'Dario':'Sira'):('Tecnic'+(FEMALE_GUIDES.has(city+'-'+side)?'a':'o')+(side==='mother'?' delle Madri':' dei Supporti'));
const GUIDE_KEY='eclissi_workshop_guide_r131';
const guideKey=(s,side=s.node.dataset.side)=>GUIDE_KEY+':'+s.node.dataset.city+':'+side;
const encountered=new Set();let speaking=null;
const hasGuide=k=>{try{return encountered.has(k)||localStorage.getItem(k)==='1'}catch{return encountered.has(k)}};
const guideSeen=s=>hasGuide(guideKey(s));
function rememberGuide(s){const k=guideKey(s);encountered.add(k);try{localStorage.setItem(k,'1')}catch{}}
function portrait(s){
 const img=document.createElement('img');img.alt='';img.className='r131-guide-portrait';
 const url=new URL(s.node.dataset.r131Art==='r158'?'./r158-native/'+s.node.dataset.city+'/portrait-'+s.node.dataset.side+'.webp':s.node.dataset.city==='acqua'&&s.node.dataset.r131Art==='r155'?'./r155-acqua/portrait-'+s.node.dataset.side+'.webp':s.node.dataset.city==='luce'&&s.node.dataset.r131Art==='r147'?'./r147-luce/portrait-'+s.node.dataset.side+'.webp':'./r131/portrait-'+s.node.dataset.city+'-'+s.node.dataset.side+'.webp',import.meta.url);
 img.src=url.href;
 const fallback=()=>{try{img.src=s.canvas.toDataURL('image/png');img.onerror=null;}catch{img.remove()}};
 img.onerror=fallback;
 return img;
}
function maybeGuide(s){
 if(window.__eclissiStageStorage!==true||guideSeen(s)||speaking||!s.ready||ROOM.hidden||document.hidden||s.cell.inert||s.cell.getAttribute('aria-hidden')!=='false'||STAGE?.dataset.arrival!=='ready'||STAGE?.dataset.dragging==='true'||document.querySelector('dialog[open]'))return;
 const city=s.node.dataset.city,side=s.node.dataset.side,element=ELEMENTS[city];if(!element)return;
 const first=!hasGuide(guideKey(s,side==='mother'?'support':'mother'));
 const unit=side==='mother'?'una Madre':'un Supporto';
 const dlg=document.createElement('dialog');dlg.className='r131-workshop-dialog';dlg.dataset.element=city;dlg.dataset.side=side;dlg.id='r131-workshop-guide';dlg.setAttribute('aria-labelledby','r131-guide-speaker');
 const panel=document.createElement('div');panel.className='r131-guide-body';
 const title=document.createElement('b');title.id='r131-guide-speaker';title.textContent=guideName(city,side);
 const words=document.createElement('p');
 words.textContent=first
  ? 'Benvenuto! Qui puoi migliorare esclusivamente le macchine di '+element+'. Scegli '+unit+' che possiedi e posizionala sulla pedana. L’evoluzione usa Crediti ed Energia di '+element+': controlla il costo e il tempo, poi conferma. Nell’altra postazione trovi le '+(side==='mother'?'macchine di Supporto.':'Macchine Madri.')
  : 'Questa è la postazione '+(side==='mother'?'delle Madri':'dei Supporti')+'. Scegli '+unit+' di '+element+' in tuo possesso. Posizionala, controlla il costo e avvia l’evoluzione solo dopo aver confermato.';
 const next=document.createElement('button');next.type='button';next.className='jade-key';next.textContent='Continua';
 panel.append(title,words,next);dlg.append(portrait(s),panel);document.body.append(dlg);speaking=dlg;
 const finish=()=>{rememberGuide(s);speaking=null;if(dlg.open)dlg.close();dlg.remove();if(s.btn){s.btn.disabled=true;s.btn.tabIndex=-1;}};
 next.onclick=finish;dlg.addEventListener('cancel',e=>{e.preventDefault();finish()});
 try{dlg.showModal();next.focus({preventScroll:true})}catch{speaking=null;dlg.remove()}
}
const guideStyle=document.createElement('style');guideStyle.dataset.r131WorkshopGuide='true';
guideStyle.textContent=`
#r131-workshop-guide{box-sizing:border-box;position:fixed;inset:auto 0 max(112px,calc(env(safe-area-inset-bottom,0px) + 108px));margin:auto;width:min(94vw,550px);max-width:95vw;max-height:70vh;overflow:auto;padding:10px 12px;border:1px solid #d5b571;border-radius:12px;background:linear-gradient(145deg,#2c4944,#162e2e 59%,#0e1e22);color:#fff3d4;box-shadow:0 12px 26px #000b;font:600 clamp(13px,3.8vw,16px)/1.35 system-ui}
#r131-workshop-guide[open]{display:flex;align-items:end;gap:10px}
#r131-workshop-guide::backdrop{background:#080d1233}
.r131-guide-portrait{display:block;width:min(25%,100px);height:auto;max-height:178px;object-fit:contain;object-position:bottom;align-self:end}
.r131-guide-body{min-width:0;flex:1}
.r131-guide-body b{color:#ffe7ab;font:700 clamp(16px,4.4vw,21px)/1.2 Georgia}
.r131-guide-body p{margin:5px 0 9px}
.r131-guide-body button.jade-key{float:right;min-height:46px;min-width:44px;border-radius:26px;padding:8px 16px;color:#fff4d7;border:2px solid #ddb878;background:radial-gradient(ellipse at top,#30ab9f,#006864 48%,#082831 90%);font:700 15px/1.24 Georgia,serif;box-shadow:0 4px 0 #092c34,0 5px 6px #0008;overflow-wrap:anywhere}
.r131-guide-body button.jade-key:active{transform:translateY(4px);box-shadow:inset 0 5px 6px #000b;background:linear-gradient(#03141c,#0d635d)}
.r131-guide-body button.jade-key:focus-visible{outline:2px solid white;outline-offset:2px}
@media(min-width:650px){#r131-workshop-guide{padding:14px 18px;gap:16px}.r131-guide-portrait{max-height:184px;width:110px}}
`;
document.head.append(guideStyle);
const cache=new Map(), staff=new Map();
// R160 phase-paged native atlases: retain compressed pages, decode only active/current
// and predicted upcoming phases. All cels retain exact offsets and native dimensions.
// ImageBitmap.close releases decoded surfaces; no visual rescale or frame interpolation.
async function nativePager(folder,part,pageCount=6){
 if(!Array.isArray(part.pages)||part.pages.length!==pageCount||part.frames.some(a=>a.length!==7||a[6]<0||a[6]>=part.pages.length))throw Error('Registro paginato HD non valido');
 const source=await Promise.all(part.pages.map(async p=>{
  const url=new URL(p.file,folder).href,warm=window.__eclissiWorkshopBlobWarm;
  if(warm?.has(url)){
   const pending=warm.get(url);warm.delete(url);
   try{return await pending;}catch{/* Retry a failed warm fetch using the exact same asset. */}
  }
  const response=await fetch(url,{credentials:'same-origin'});
  if(!response.ok)throw Error('Pagina animazione HD');
  return response.blob();
 }));
 const decoded=new Map(),pending=new Map();let retained=new Set(),disposed=false;
 function drop(i){const image=decoded.get(i);if(image?.close)image.close();decoded.delete(i);}
 const api={
  peek:i=>decoded.get(i)||null,
  ensure(i){
   if(disposed||decoded.has(i))return Promise.resolve(decoded.get(i));
   if(pending.has(i))return pending.get(i);
   const p=(async()=>{
    let image;
    if(typeof createImageBitmap==='function')image=await createImageBitmap(source[i]);
    else{const url=URL.createObjectURL(source[i]);try{image=new Image();image.src=url;await image.decode()}finally{URL.revokeObjectURL(url)}}
    const expected=part.pages[i].size;
    if((image.width||image.naturalWidth)!==expected[0]||(image.height||image.naturalHeight)!==expected[1]){image.close?.();throw Error('Dimensione pagina HD');}
    if(disposed||!retained.has(i)){image.close?.();return null}
    decoded.set(i,image);return image;
   })().finally(()=>pending.delete(i));
   pending.set(i,p);return p;
  },
  retain(ids){retained=new Set(ids);for(const i of decoded.keys())if(!retained.has(i))drop(i);},
  stats(){return {pages:decoded.size,bytes:[...decoded.keys()].reduce((sum,i)=>sum+part.pages[i].size[0]*part.pages[i].size[1]*4,0)}},
  dispose(){disposed=true;retained.clear();for(const i of decoded.keys())drop(i);}
 };
 return api;
}
function nextPagedFrames(s,elapsed=s.elapsed){
 const frames=s.packedFrames;
 // R179 Ombra native gait can briefly visit a page for 5 frames (~208ms).
 // Sparse time probes can miss that repeated short phase, evict its page and
 // force a decode at the next footfall. Scan actual upcoming native poses,
 // retain only the nearest 3 distinct page IDs (current plus next two).
 if(s.node.dataset.city==='ombra'&&s.canvas.width===672){
  const dense=new Set();
  for(let t=0;t<=2300&&dense.size<3;t+=40)dense.add(frames[frameAt(DATA,elapsed+t,s.idx,reduced.matches,s.loops).frame][6]);
  return dense;
 }
 // Look ahead through the actual motion ledger; page changes are prefetched
 // before traversal, including wrapped work/walk clips.
 const ids=new Set([0,300,800,1500,2300].map(t=>frames[frameAt(DATA,elapsed+t,s.idx,reduced.matches,s.loops).frame][6]));
 return ids;
}
function prefetchPaged(s,elapsed=s.elapsed){
 if(!s.pager)return;
 const ids=nextPagedFrames(s,elapsed);s.pager.retain(ids);
 s.pageRequests??=new Set();
 for(const id of ids)if(!s.pager.peek(id)&&!s.pageRequests.has(id)){
  s.pageRequests.add(id);void s.pager.ensure(id).then(()=>{if(staff.get(s.cell)===s){markPaged(s);wake()}}).catch(error=>{s.node.dataset.hdPageError=error.message;console.warn('Pagina tecnico HD',error)}).finally(()=>s.pageRequests.delete(id));
 }
}
function markPaged(s){
 if(!s.pager)return;
 const stats=s.pager.stats();s.node.dataset.hdPages=String(stats.pages);s.node.dataset.hdDecodedBytes=String(stats.bytes);s.node.dataset.hdPageWait=String(s.pageWait||0);
}
// R147: two native, whole-body 288x384 renders of the Luce workers. Their trimmed rectangles
// reassemble the original pose frame exactly, with no interpolation or body-part projection.
let luceMeta;
async function luceAtlas(side){
 luceMeta??=fetch(new URL('./r147-luce/frames.json',import.meta.url),{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('Luce motion manifest');return r.json()});
 const meta=await luceMeta;const part=meta.frames[side];if(!part||part.frames.length!==245||!([[288,384],[504,672],[672,896]].some(([w,h])=>meta.resolution[0]===w&&meta.resolution[1]===h)))throw Error('Luce motion frames');
 if(part.pages){const pager=await nativePager(new URL('./r147-luce/',import.meta.url),part,meta.resolution[0]===672?10:6);return {pager,factor:meta.resolution[0]/DATA.width,art:'r147',refined:true,frames:part.frames,resolution:meta.resolution};}
 const warm=await window.__eclissiR147LuceWorkshopWarm;let img=warm?.[side];if(!img){img=new Image();img.src=new URL('./r147-luce/'+part.file,import.meta.url).href;await img.decode();}
 if(img.naturalWidth!==part.size[0]||img.naturalHeight!==part.size[1])throw Error('Luce motion atlas');
 return {img,factor:meta.resolution[0]/DATA.width,art:'r147',refined:true,frames:part.frames,resolution:meta.resolution};
}
// R160: native 448×600 whole-body renders, marine workwear and measured room perspective.
let acquaMeta;
async function acquaAtlas(side){
 acquaMeta??=fetch(new URL('./r155-acqua/frames.json',import.meta.url),{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('Acqua motion manifest');return r.json()});
 const meta=await acquaMeta,part=meta.frames[side];if(!part||part.frames.length!==245||!([[448,600],[504,675],[672,900]].some(([w,h])=>meta.resolution[0]===w&&meta.resolution[1]===h)))throw Error('Acqua motion frames');
 if(part.pages){const pager=await nativePager(new URL('./r155-acqua/',import.meta.url),part,meta.resolution[0]===672?10:6);return {pager,factor:meta.resolution[0]/DATA.width,art:'r155',refined:true,frames:part.frames,resolution:meta.resolution};}
 const warm=await window.__eclissiR155AcquaWorkshopWarm;let img=warm?.[side];if(!img){img=new Image();img.src=new URL('./r155-acqua/'+part.file,import.meta.url).href;await img.decode();}
 if(img.naturalWidth!==part.size[0]||img.naturalHeight!==part.size[1])throw Error('Acqua motion atlas');
 return {img,factor:meta.resolution[0]/DATA.width,art:'r155',refined:true,frames:part.frames,resolution:meta.resolution};
}
// R158_NATIVE_WORKSHOP_REGISTRY — whole 336×448 native UV cels; exact historical timeline.
let r158WorkshopManifest;
const r158WorkshopCity=(city)=>city!=='acqua'&&city!=='luce';
async function r158WorkshopAtlas(city,side){
 if(!r158WorkshopCity(city))return null;
 r158WorkshopManifest??=fetch(new URL('./r158-native/manifest.json',import.meta.url),{credentials:'same-origin'}).then(r=>r.ok?r.json():null).catch(()=>null);
 const registry=await r158WorkshopManifest;if(!registry?.cities?.includes(city))return null;
 const folder=new URL('./r158-native/'+city+'/',import.meta.url);
 const meta=await fetch(new URL('frames.json',folder),{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('Registro tecnico HD');return r.json()});
 const part=meta.frames?.[side];const refinedHD=['fuoco','ghiaccio','gravita','ombra'].includes(city)||(['metallo','terra','vento'].includes(city)&&side==='mother')||(['fulmine'].includes(city)&&side==='support');const res=refinedHD&&part?.resolution?part.resolution:meta.resolution;
 if(!part||part.frames.length!==245||!([[336,448],[504,672],...(refinedHD?[[672,896]]:[])].some(([w,h])=>res[0]===w&&res[1]===h)))throw Error('Cel tecnico HD non valido');
 if(part.pages){const pager=await nativePager(folder,part,refinedHD&&res[0]===672?10:6);return {pager,factor:res[0]/DATA.width,art:'r158',refined:true,frames:part.frames,resolution:res};}
 let img;for(let attempt=0;attempt<3;attempt++){img=new Image();img.src=new URL(part.file,folder).href;try{await img.decode();break}catch(error){if(attempt===2)throw error;await new Promise(r=>setTimeout(r,200*(attempt+1)));}}
 if(img.naturalWidth!==part.size[0]||img.naturalHeight!==part.size[1])throw Error('Atlante tecnico HD non valido');
 return {img,factor:meta.resolution[0]/DATA.width,art:'r158',refined:true,frames:part.frames,resolution:meta.resolution};
}
const workFrames=DATA.clips.work.length, workMS=workFrames*1000/DATA.fps;
const metres=(name)=>DATA.clips[name].at(-1).dx;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
function atlas(model,city,side){
 const key=city+'-'+side;
 if(!cache.has(key)){
  // Preserve the approved motion ledger, use the individually painted regional texture.
  // Source atlas pixel density is independent from the original rig's footprint.
  const load=(async()=>{
   try{const native=await r158WorkshopAtlas(city,side);if(native)return native;}catch(error){console.warn('Atlante regionale HD non disponibile',city,side,error);}
   if(city==='acqua'){try{return await acquaAtlas(side)}catch(error){console.warn('Atlante Acqua R155 non disponibile',side,error);}}
   if(city==='luce'){try{return await luceAtlas(side)}catch(error){console.warn('Atlante Luce R147 non disponibile',side,error);}}
   for(const [path,factor,art] of [['./r131/tecnico-'+key+'.webp',1.5,'r131'],['./r128/tecnico-'+key+'.webp',1,'r128'],['./tecnico-'+model+'.webp',1,'r55']]){
    const img=new Image();img.src=new URL(path,import.meta.url).href;
    try{await img.decode();return {img,factor,art,refined:art!=='r55'}}catch(error){console.warn('Aspetto tecnico non disponibile',key,path,error)}
   }
   cache.delete(key);return null;
  })();
  cache.set(key,load);
 }
 return cache.get(key);
}
function profile(cell){
 const side=cell.id==='motherCell'?'mother':'support';
 return MODEL[cell.dataset.element]?.[side]||null;
}
function make(cell,p){
 const node=document.createElement('div');node.className='r55-workshop-technician';node.dataset.city=cell.dataset.element;
 node.dataset.side=cell.id==='motherCell'?'mother':'support';node.setAttribute('role','img');
 node.setAttribute('aria-label','Tecnico al banco: '+p[7]);
 node.style.setProperty('--tech-height',p[5]+'%');
 const canvas=document.createElement('canvas');canvas.width=DATA.width*1.5;canvas.height=DATA.height*1.5;canvas.setAttribute('aria-hidden','true');
 node.append(canvas);cell.append(node);
 const s={cell,p,node,canvas,ctx:canvas.getContext('2d',{alpha:true}),model:p[6],image:null,ready:false,elapsed:0,loops:2,frame:null,last:null,hold:false,idx:cell.id==='supportCell'?0:1,btn:null};
 // All shops retain the existing worker motion. This guide belongs to the actual active worker,
 // not a detached help button. Automatic only on the first visit to each distinct bay.
 const btn=document.createElement('button');btn.type='button';btn.className='r55-workshop-guide';
 btn.setAttribute('aria-label','Parla con '+guideName(cell.dataset.element,node.dataset.side));
 btn.tabIndex=-1;btn.disabled=true;node.append(btn);s.btn=btn;
 btn.onclick=()=>maybeGuide(s);
 staff.set(cell,s);
 atlas(s.model,s.node.dataset.city,s.node.dataset.side).then(result=>{if(!result||staff.get(cell)!==s)return;s.image=result.img;s.pager=result.pager||null;s.factor=result.factor;s.packedFrames=result.frames||null;if(result.resolution){s.canvas.width=result.resolution[0];s.canvas.height=result.resolution[1]}s.node.dataset.r128Atlas=result.refined?s.node.dataset.city+'-'+s.node.dataset.side:'fallback';s.node.dataset.r131Art=result.art;s.ready=true;if(result.art==='r158')resize(s);if(s.pager){const page=s.packedFrames[frameAt(DATA,s.elapsed,s.idx,reduced.matches,s.loops).frame][6];s.pager.retain([page]);void s.pager.ensure(page).then(()=>{if(staff.get(cell)===s){paint(s);wake()}}).catch(error=>{s.node.dataset.hdPageError=error.message;console.warn('Pagina iniziale tecnico HD',error)})}else{paint(s);wake()}});
 resize(s);
 return s;
}
// R160_ACQUA_CONTACT: the two original 1024×1536 room paintings are kept.
// The equipment, door and ring remain at their native perspective. Endpoints
// are physically anchored to the REAR usable table edges on each side, not
// foreground table corners (which inflated both workers). Native reel stature
// is derived from the confirmed Fulmine/Luce/Metallo comparators: the visible
// head-to-boot extent is lower than the door, not a tile-height surrogate.
function acquaGeometry(s){
 const folded=clamp(((s.width/s.height)-436.21875/852)/(720/1080-436.21875/852),0,1);
 const lerp=(a,b)=>a+(b-a)*folded,mother=s.node.dataset.side==='mother';
 const h=(mother?lerp(146,183):lerp(156,192))*s.height/lerp(852,1080);
 const p=mother?{left:[232,728],right:[794,721],hand:[.279,-.373],bend:.85}:
 {left:[230,734],right:[799,724],hand:[.330,-.345],bend:.85};
 const dx=p.hand[0]*h*.75/s.width*100,dy=p.hand[1]*h/s.height*100;
 return {lx:p.left[0]/1024*100+dx,ly:p.left[1]/1536*100-dy,
  rx:p.right[0]/1024*100-dx,ry:p.right[1]/1536*100-dy,bend:p.bend,h};
}
// R158_FULMINE_CONTACT: left tool workbench and right tool/spool shelf.
// Phone and Fold coordinates measured from actual native screenshots. Foot
// stays on the dry aisle in front of furniture; hand reaches painted worktop.
function fulmineGeometry(s){
 const folded=clamp(((s.width/s.height)-436.21875/852)/(720/1080-436.21875/852),0,1);
 const lerp=(a,b)=>a+(b-a)*folded,mother=s.node.dataset.side==='mother';
 return {lx:lerp(30.2,29.3),ly:lerp(59.4,59.15),rx:lerp(71.3,73.0),ry:lerp(59.2,58.9),bend:.28,h:lerp(mother?146:143,mother?180:176)*s.height/lerp(852,1080)};
}
// R158_METALLO_CONTACT: painted left tool table/caged shelves and right
// forge worktop/orange service station. Grounded stature and hand approach
// measured on the actual native portrait and unfolded room, not canvas margins.
function metalloGeometry(s){
 const folded=clamp(((s.width/s.height)-436.21875/852)/(720/1080-436.21875/852),0,1);
 const lerp=(a,b)=>a+(b-a)*folded,mother=s.node.dataset.side==='mother';
 return mother?{lx:lerp(22.4,21.25),ly:lerp(60.4,60.4),rx:lerp(77.6,83.33),ry:lerp(60.4,60.4),bend:.28,h:lerp(155,200)*s.height/lerp(852,1080)}:
 {lx:lerp(21.9,18.6),ly:lerp(60.7,60.7),rx:lerp(77.4,77.1),ry:lerp(60.7,60.7),bend:.28,h:lerp(156,192)*s.height/lerp(852,1080)};
}
// R158_LATE_WORKSHOP_CONTACT: measured ORIGINAL room art 1024x1536, not
// screen snapshots distorted by Fold. Each endpoint corresponds to an actual
// physical worktop, turbine valve, pipe manifold, stone grinder or gravimetric
// control. Body-native span/stance convert from real hand reach to foot center.
const r158LateWorkshops=Object.freeze({
 vento:{
  // R165: approved support right station is untouched; left hand reaches lower-right turbine casing nearer the rear door.
  // Mother workers move into both physical benches, with a precise uniform 10% reduction at both device sizes.
  mother:{left:[121,848],right:[908,848],hand:[.277,-.363],height:[142.2,176.4],bend:2.5},
  support:{left:[219,779],right:[910,823],hand:[.330,-.332],height:[156,192],bend:2.0}},
 fuoco:{
  mother:{left:[110,862],right:[861,850],hand:[.330,-.359],height:[160,200],bend:1.6},
  support:{left:[120,830],right:[910,810],hand:[.277,-.363],height:[154,192],bend:1.6}},
 terra:{
  mother:{left:[190,800],right:[870,800],hand:[.277,-.363],height:[152,192],bend:1.3},
  support:{left:[165,850],right:[850,848],hand:[.330,-.332],height:[156,195],bend:1.5}},
 gravita:{
  mother:{left:[155,780],right:[851,808],hand:[.330,-.332],height:[155,195],bend:1.25},
  support:{left:[160,786],right:[900,800],hand:[.277,-.363],height:[152,192],bend:1.15}}
});
function r158LateGeometry(s){
 const p=r158LateWorkshops[s.node.dataset.city]?.[s.node.dataset.side];if(!p)return null;
 const folded=clamp(((s.width/s.height)-436.21875/852)/(720/1080-436.21875/852),0,1);
 const lerp=(a,b)=>a+(b-a)*folded,h=lerp(...p.height)*s.height/lerp(852,1080);
 // Every room image fills the physical bay rectangle with original UV.
 // The existing timeline has a 90.0924% bottom-pivot and a 3:4 tile ratio.
 const handDx=p.hand[0]*h*.75/s.width*100,handDy=p.hand[1]*h/s.height*100;
 const ry=p.right[1]/1536*100-handDy;
 // Keep the accepted right support scale mathematically identical: recalibrating
 // only the left hand anchor must not shift the former depth-scale midpoint.
 const depthMid=s.node.dataset.city==='vento'&&s.node.dataset.side==='support'?((846/1536*100-handDy)+ry)/2:undefined;
 return {lx:p.left[0]/1024*100+handDx,ly:p.left[1]/1536*100-handDy,
 rx:p.right[0]/1024*100-handDx,ry,bend:p.bend,h,depthMid};
}
// R158_GHIACCIO_CONTACT: cold-room shelf and worktops, not the void
// beside the forge. Explicit native stature/foot registration by viewport.
function ghiaccioGeometry(s){
 const folded=clamp(((s.width/s.height)-436.21875/852)/(720/1080-436.21875/852),0,1);
 const lerp=(a,b)=>a+(b-a)*folded,mother=s.node.dataset.side==='mother';
 return mother?{lx:lerp(22.2,18.4),ly:lerp(63.1,63.1),rx:lerp(77.8,81.5),ry:lerp(63.05,63.05),bend:.28,h:lerp(160,205)*s.height/lerp(852,1080)}:
 {lx:lerp(22.0,19.8),ly:lerp(60.05,60.05),rx:lerp(77.2,76.5),ry:lerp(60.05,60.05),bend:.28,h:lerp(156,194)*s.height/lerp(852,1080)};
}
function r158WorkshopGeometry(s){
 if(s.node.dataset.r131Art!=='r158')return null;
 const regional=r158LateGeometry(s);if(regional)return regional;
 return s.node.dataset.city==='fulmine'?fulmineGeometry(s):s.node.dataset.city==='metallo'?metalloGeometry(s):s.node.dataset.city==='ghiaccio'?ghiaccioGeometry(s):null;
}
function resize(s){
 const rect=s.cell.getBoundingClientRect();
 if(!rect.width||!rect.height)return;
 s.width=rect.width;s.height=rect.height;
 const aq=s.node.dataset.city==='acqua'?acquaGeometry(s):null,fl=r158WorkshopGeometry(s);
 const h=fl?fl.h:aq?aq.h:clamp(rect.height*(s.p[5]+.8)/100,76,165),w=rect.width*(fl?fl.rx-fl.lx:aq?aq.rx-aq.lx:s.node.dataset.city==='luce'?39.4:(s.p[2]-s.p[0]+14))/100;
 // In the narrow room the native start+stop gait already spans the aisle;
 // don't force another full stride and slide the character's feet.
 const loops=clamp(Math.round((w/(h/DATA.ortho)-metres('start')-metres('stop'))/metres('walk')),(aq||fl)?0:1,7);
 if(loops!==s.loops){s.elapsed*=durationFrames(DATA,loops)/durationFrames(DATA,s.loops);s.loops=loops;s.frame=null;}
}
function paint(s){
 if(!s.ready||!s.ctx)return;
 const q=frameAt(DATA,s.elapsed,s.idx,reduced.matches,s.loops);
 const [l0,y0,r0,y1,arc,baseHeight]=s.p;const h=baseHeight+.8;
 // Keep the worker along the outer edges of the real side benches, outside the
 // circular safety screen. Raised wall may occlude the feet, not the whole body.
 let lx=l0-7,ly=y0+1.5,rx=r0+7,ry=y1+1.5,bend=arc;
 // R151 Luce: the actual painted optical worktable is on the left and the
 // optical lathe is on the small rear-right cabinet, not on the display rack.
 // The workers face outward into those two worktops. Match the perspective
 // at both phone and unfolded aspect ratios, with feet on the rear aisle.
 if(s.node.dataset.city==='luce'){
  const fold=clamp(((s.width/s.height)-393/852)/(720/920-393/852),0,1);
  lx=25.3;ly=58.10-.40*fold;rx=64.7;ry=56.45-1.23*fold;bend=.22;
 }
 const aq=s.node.dataset.city==='acqua'?acquaGeometry(s):null,fl=r158WorkshopGeometry(s);
 if(aq){({lx,ly,rx,ry,bend}=aq);}
 if(fl){({lx,ly,rx,ry,bend}=fl);}
 // Same measured bone trajectory as Hangar; coordinates are normalized on the
 // actual lane from the left workbench to the right workbench. The lane bends
 // behind the rear edge of the service ring, never across its centre.
 const t=clamp((q.x-LEFT)/(RIGHT-LEFT),-.012,1.012), f=clamp(t,0,1);
 const x=lx+(rx-lx)*t;
 const y=ly+(ry-ly)*f-bend*Math.sin(Math.PI*f)+(q.y-53.8)*.55;
 const depth=(y-(fl?.depthMid??(ly+ry)/2))*.24;
 const tileHeight=fl?clamp(fl.h*(1+depth*.006),115,206):aq?clamp(aq.h*(1+depth*.006),112,206):clamp(s.height*(h+depth)/100,76,165);
 const margin=s.width&&s.height ? (tileHeight*.375+3+Math.max(0,(s.width-innerWidth)/2))*100/s.width : 13;
 s.node.style.left=clamp(x,margin,100-margin).toFixed(3)+'%';s.node.style.top=y.toFixed(3)+'%';
 s.node.style.setProperty('--tech-height',(aq||fl)?tileHeight.toFixed(2)+'px':(h+depth).toFixed(3)+'%');
 // Physical pixel height is explicit for these two bays so the historical
 // generic 152px workshop cap cannot silently shrink the hydraulic crew.
 if(aq){s.node.style.height=tileHeight.toFixed(2)+'px';s.node.style.transform='translate(-50%,-91.3%)';}
 if(fl){s.node.style.height=tileHeight.toFixed(2)+'px';s.node.style.transform='translate(-50%,-90.0924%)';}

 if(s.frame!==q.frame||s.flip!==q.flip){
  let image=s.image;
  if(s.pager){const page=s.packedFrames[q.frame][6];image=s.pager.peek(page);if(!image){if(!s.pageLoading){s.pageLoading=true;s.pager.retain([page]);void s.pager.ensure(page).then(()=>{s.pageLoading=false;if(staff.get(s.cell)===s){paint(s);wake()}}).catch(error=>{s.pageLoading=false;s.node.dataset.hdPageError=error.message;})}return;}}
  const c=s.ctx,w=s.canvas.width,h=s.canvas.height,sw=DATA.width*s.factor,sh=DATA.height*s.factor;c.clearRect(0,0,w,h);c.save();
  if(q.flip){c.translate(w,0);c.scale(-1,1)}
  if(s.packedFrames){const a=s.packedFrames[q.frame];c.drawImage(image,a[0],a[1],a[2],a[3],a[4],a[5],a[2],a[3]);}
  else c.drawImage(image,(q.frame%DATA.atlasCols)*sw,Math.floor(q.frame/DATA.atlasCols)*sh,sw,sh,0,0,w,h);c.restore();
  s.frame=q.frame;s.flip=q.flip;
 }
 s.node.dataset.nativeFrame=String(q.frame);s.node.dataset.task=q.task;s.node.dataset.lato=q.side;s.node.dataset.ready='true';
 if(s.btn){const enabled=q.task==='banco'&&!s.cell.inert&&s.cell.getAttribute('aria-hidden')==='false'&&!guideSeen(s);s.btn.disabled=!enabled;s.btn.tabIndex=enabled?0:-1;}
 maybeGuide(s);
 s.task=q.task;
 if(s.pager){
  // Hidden bay keeps its already drawn static cel but releases all decoded pages.
  if(s.cell.getAttribute('aria-hidden')==='false'&&!ROOM.hidden)prefetchPaged(s);
  else{s.pager.retain([])}
  markPaged(s)
 }
}
function active(s){return !ROOM.hidden&&!document.hidden&&s.cell.getAttribute('aria-hidden')==='false'&&STAGE?.dataset.dragging!=='true'&&STAGE?.dataset.arrival==='ready'&&s.ready&&!reduced.matches}
let raf=0;
function tick(now){
 raf=0;let animate=false;
 for(const s of staff.values()){
  if(!active(s)){s.last=null;continue;}
  animate=true;
  const step=s.last==null?0:Math.min(now-s.last,80);s.last=now;
  let elapsed=s.elapsed+step;
  let next=frameAt(DATA,elapsed,s.idx,false,s.loops);
  // During an enclosed evolution the mechanic remains at an actual bench.
  // If an evolution begins mid-transit, finish the native gait on the back
  // aisle then loop the measured work action; no teleport or abrupt snap.
  if(s.cell.dataset.energized==='true'&&s.task==='banco'&&next.task!=='banco'){
   elapsed-=workMS;next=frameAt(DATA,elapsed,s.idx,false,s.loops);
  }
  if(s.pager&&!s.pager.peek(s.packedFrames[next.frame][6])){
   if(s.node.dataset.ready==='true')s.pageWait=(s.pageWait||0)+1;prefetchPaged(s,elapsed);markPaged(s);continue;
  }
  s.elapsed=elapsed;paint(s);
 }
 if(animate&&raf===0)raf=requestAnimationFrame(tick);
}
function wake(){if(!raf&&[...staff.values()].some(active))raf=requestAnimationFrame(tick);}
function sync(){
 for(const cell of ROOM.querySelectorAll('.bay-cell')){
  const p=profile(cell),old=staff.get(cell);
  if(!p)continue;
  if(!old||old.p!==p){old?.node.remove();make(cell,p);}
  else{resize(old);paint(old);}
 }
 wake();
}
let queued=false;function schedule(){if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;sync()})}}
const observer=new MutationObserver(schedule);
observer.observe(ROOM,{subtree:true,attributes:true,attributeFilter:['hidden','aria-hidden','data-element','data-energized','data-dragging','data-arrival']});
const ro=new ResizeObserver(schedule);ro.observe(STAGE);
document.addEventListener('visibilitychange',schedule);reduced.addEventListener('change',schedule);
window.addEventListener('pagehide',()=>{observer.disconnect();ro.disconnect();cancelAnimationFrame(raf);for(const s of staff.values())s.pager?.dispose();staff.clear();cache.clear()},{once:true});
sync();
