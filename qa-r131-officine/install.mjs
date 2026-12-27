// R131 detached stage-only workshop replay. Assumes the R130+ approved anchoring.
import {readFileSync,writeFileSync,mkdirSync,copyFileSync,existsSync} from 'node:fs';
import {resolve,dirname,join} from 'node:path';import {createHash} from 'node:crypto';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Stage only');
const dest=resolve(process.argv[2]||'dist-stage'),bundle=resolve(process.argv[3]||'r131-art-output');
const patches=[
  [
    "collaudo/officine/index.html",
    "const f={...original,x:plate.x,ground:plate.y,machineY:plate.y+(original.machineY-original.ground)};",
    "// R131 calibrated to the visible painted platform, not the small prototype support sockets.\n const R131_PROPORTIONS={\n  fulmine:{support:34,mother:46},luce:{support:34,mother:46.426},\n  acqua:{support:36,mother:47.858},ombra:{support:36,mother:44.082},\n  metallo:{support:35,mother:44.807},ghiaccio:{support:35,mother:44.993},\n  vento:{support:37,mother:48.806},fuoco:{support:36,mother:45.83},\n  terra:{support:35,mother:45.384},gravita:{support:38,mother:47}\n };\n const w=R131_PROPORTIONS[city]?.[side]??original.w;\n const f={...original,w,x:plate.x,ground:plate.y,machineY:plate.y+(original.machineY-original.ground)};\n cell.dataset.r131MachineScale=JSON.stringify({previous:original.w,current:w});"
  ],
  [
    "collaudo/officine/crew-r55/crew.mjs",
    "const cache=new Map(), staff=new Map();",
    "// R131: stage-only first-use briefing. Durable per element and each distinct real station.\nconst ELEMENTS=Object.freeze({fulmine:'Fulmine',luce:'Luce',acqua:'Acqua',metallo:'Metallo',ombra:'Ombra',fuoco:'Fuoco',ghiaccio:'Ghiaccio',vento:'Vento',terra:'Terra',gravita:'Gravità'});\nconst FEMALE_GUIDES=new Set(['luce-support','acqua-mother','ombra-mother','fuoco-support','vento-mother','terra-mother','gravita-support']);\nconst guideName=(city,side)=>city==='fulmine'?(side==='mother'?'Dario':'Sira'):('Tecnic'+(FEMALE_GUIDES.has(city+'-'+side)?'a':'o')+(side==='mother'?' delle Madri':' dei Supporti'));\nconst GUIDE_KEY='eclissi_workshop_guide_r131';\nconst guideKey=(s,side=s.node.dataset.side)=>GUIDE_KEY+':'+s.node.dataset.city+':'+side;\nconst encountered=new Set();let speaking=null;\nconst hasGuide=k=>{try{return encountered.has(k)||localStorage.getItem(k)==='1'}catch{return encountered.has(k)}};\nconst guideSeen=s=>hasGuide(guideKey(s));\nfunction rememberGuide(s){const k=guideKey(s);encountered.add(k);try{localStorage.setItem(k,'1')}catch{}}\nfunction portrait(s){\n const img=document.createElement('img');img.alt='';img.className='r131-guide-portrait';\n const url=new URL('./r131/portrait-'+s.node.dataset.city+'-'+s.node.dataset.side+'.webp',import.meta.url);\n img.src=url.href;\n const fallback=()=>{try{img.src=s.canvas.toDataURL('image/png');img.onerror=null;}catch{img.remove()}};\n img.onerror=fallback;\n return img;\n}\nfunction maybeGuide(s){\n if(window.__eclissiStageStorage!==true||guideSeen(s)||speaking||!s.ready||ROOM.hidden||document.hidden||s.cell.inert||s.cell.getAttribute('aria-hidden')!=='false'||STAGE?.dataset.arrival!=='ready'||STAGE?.dataset.dragging==='true'||document.querySelector('dialog[open]'))return;\n const city=s.node.dataset.city,side=s.node.dataset.side,element=ELEMENTS[city];if(!element)return;\n const first=!hasGuide(guideKey(s,side==='mother'?'support':'mother'));\n const unit=side==='mother'?'una Madre':'un Supporto';\n const dlg=document.createElement('dialog');dlg.className='r131-workshop-dialog';dlg.dataset.element=city;dlg.dataset.side=side;dlg.id='r131-workshop-guide';dlg.setAttribute('aria-labelledby','r131-guide-speaker');\n const panel=document.createElement('div');panel.className='r131-guide-body';\n const title=document.createElement('b');title.id='r131-guide-speaker';title.textContent=guideName(city,side);\n const words=document.createElement('p');\n words.textContent=first\n  ? 'Benvenuto! Qui puoi migliorare esclusivamente le macchine di '+element+'. Scegli '+unit+' che possiedi e posizionala sulla pedana. L’evoluzione usa Crediti ed Energia di '+element+': controlla il costo e il tempo, poi conferma. Nell’altra postazione trovi le '+(side==='mother'?'macchine di Supporto.':'Macchine Madri.')\n  : 'Questa è la postazione '+(side==='mother'?'delle Madri':'dei Supporti')+'. Scegli '+unit+' di '+element+' in tuo possesso. Posizionala, controlla il costo e avvia l’evoluzione solo dopo aver confermato.';\n const next=document.createElement('button');next.type='button';next.className='jade-key';next.textContent='Continua';\n panel.append(title,words,next);dlg.append(portrait(s),panel);document.body.append(dlg);speaking=dlg;\n const finish=()=>{rememberGuide(s);speaking=null;if(dlg.open)dlg.close();dlg.remove();if(s.btn){s.btn.disabled=true;s.btn.tabIndex=-1;}};\n next.onclick=finish;dlg.addEventListener('cancel',e=>{e.preventDefault();finish()});\n try{dlg.showModal();next.focus({preventScroll:true})}catch{speaking=null;dlg.remove()}\n}\nconst guideStyle=document.createElement('style');guideStyle.dataset.r131WorkshopGuide='true';\nguideStyle.textContent=`\n#r131-workshop-guide{box-sizing:border-box;position:fixed;inset:auto 0 max(112px,calc(env(safe-area-inset-bottom,0px) + 108px));margin:auto;width:min(94vw,550px);max-width:95vw;max-height:70vh;overflow:auto;padding:10px 12px;border:1px solid #d5b571;border-radius:12px;background:linear-gradient(145deg,#2c4944,#162e2e 59%,#0e1e22);color:#fff3d4;box-shadow:0 12px 26px #000b;font:600 clamp(13px,3.8vw,16px)/1.35 system-ui}\n#r131-workshop-guide[open]{display:flex;align-items:end;gap:10px}\n#r131-workshop-guide::backdrop{background:#080d1233}\n.r131-guide-portrait{display:block;width:min(25%,100px);height:auto;max-height:178px;object-fit:contain;object-position:bottom;align-self:end}\n.r131-guide-body{min-width:0;flex:1}\n.r131-guide-body b{color:#ffe7ab;font:700 clamp(16px,4.4vw,21px)/1.2 Georgia}\n.r131-guide-body p{margin:5px 0 9px}\n.r131-guide-body button.jade-key{float:right;min-height:46px;min-width:44px;border-radius:26px;padding:8px 16px;color:#fff4d7;border:2px solid #ddb878;background:radial-gradient(ellipse at top,#30ab9f,#006864 48%,#082831 90%);font:700 15px/1.24 Georgia,serif;box-shadow:0 4px 0 #092c34,0 5px 6px #0008;overflow-wrap:anywhere}\n.r131-guide-body button.jade-key:active{transform:translateY(4px);box-shadow:inset 0 5px 6px #000b;background:linear-gradient(#03141c,#0d635d)}\n.r131-guide-body button.jade-key:focus-visible{outline:2px solid white;outline-offset:2px}\n@media(min-width:650px){#r131-workshop-guide{padding:14px 18px;gap:16px}.r131-guide-portrait{max-height:184px;width:110px}}\n`;\ndocument.head.append(guideStyle);\nconst cache=new Map(), staff=new Map();"
  ],
  [
    "collaudo/officine/crew-r55/crew.mjs",
    " // Fulmine has authored guide dialogue: keep the original action and speech,\n // moving only its hit target to the new physical actor and disabling it in transit.\n if(cell.dataset.element==='fulmine'){\n  const btn=document.createElement('button');btn.type='button';btn.className='r55-workshop-guide';btn.setAttribute('aria-label','Parla con '+(s.idx?'Dario':'Sira'));btn.tabIndex=-1;btn.disabled=true;node.append(btn);s.btn=btn;\n  btn.onclick=()=>cell.querySelector('.vt-off-worker button')?.click();\n }",
    " // All shops retain the existing worker motion. This guide belongs to the actual active worker,\n // not a detached help button. Automatic only on the first visit to each distinct bay.\n const btn=document.createElement('button');btn.type='button';btn.className='r55-workshop-guide';\n btn.setAttribute('aria-label','Parla con '+guideName(cell.dataset.element,node.dataset.side));\n btn.tabIndex=-1;btn.disabled=true;node.append(btn);s.btn=btn;\n btn.onclick=()=>maybeGuide(s);"
  ],
  [
    "collaudo/officine/crew-r55/crew.mjs",
    " if(s.btn){const enabled=q.task==='banco'&&!s.cell.inert&&s.cell.getAttribute('aria-hidden')==='false';s.btn.disabled=!enabled;s.btn.tabIndex=enabled?0:-1;}",
    " if(s.btn){const enabled=q.task==='banco'&&!s.cell.inert&&s.cell.getAttribute('aria-hidden')==='false'&&!guideSeen(s);s.btn.disabled=!enabled;s.btn.tabIndex=enabled?0:-1;}\n maybeGuide(s);"
  ],
  [
    "collaudo/officine/crew-r55/crew.mjs",
    "  const local=new Image();local.src=new URL('./r128/tecnico-'+key+'.webp',import.meta.url).href;\n  const load=local.decode().then(()=>({img:local,refined:true})).catch(async err=>{\n   // Only the appearance is revised. Preserve the existing rig even on failed asset download.\n   const old=new Image();old.src=new URL('./tecnico-'+model+'.webp',import.meta.url).href;\n   try{await old.decode();console.warn('Aspetto locale non disponibile',key,err);return {img:old,refined:false};}\n   catch(error){cache.delete(key);console.warn('Tecnico non disponibile',key,error);return null;}\n  });",
    "  // Preserve the approved motion ledger, use the individually painted regional texture.\n  // Source atlas pixel density is independent from the original rig's footprint.\n  const load=(async()=>{\n   for(const [path,factor,art] of [['./r131/tecnico-'+key+'.webp',1.5,'r131'],['./r128/tecnico-'+key+'.webp',1,'r128'],['./tecnico-'+model+'.webp',1,'r55']]){\n    const img=new Image();img.src=new URL(path,import.meta.url).href;\n    try{await img.decode();return {img,factor,art,refined:art!=='r55'}}catch(error){console.warn('Aspetto tecnico non disponibile',key,path,error)}\n   }\n   cache.delete(key);return null;\n  })();"
  ],
  [
    "collaudo/officine/crew-r55/crew.mjs",
    "canvas.width=DATA.width;canvas.height=DATA.height;",
    "canvas.width=DATA.width*1.5;canvas.height=DATA.height*1.5;"
  ],
  [
    "collaudo/officine/crew-r55/crew.mjs",
    "s.image=result.img;s.node.dataset.r128Atlas=result.refined?s.node.dataset.city+'-'+s.node.dataset.side:'fallback';s.ready=true;",
    "s.image=result.img;s.factor=result.factor;s.node.dataset.r128Atlas=result.refined?s.node.dataset.city+'-'+s.node.dataset.side:'fallback';s.node.dataset.r131Art=result.art;s.ready=true;"
  ],
  [
    "collaudo/officine/crew-r55/crew.mjs",
    "  const c=s.ctx, w=DATA.width, h=DATA.height;c.clearRect(0,0,w,h);c.save();\n  if(q.flip){c.translate(w,0);c.scale(-1,1)}\n  c.drawImage(s.image,(q.frame%DATA.atlasCols)*w,Math.floor(q.frame/DATA.atlasCols)*h,w,h,0,0,w,h);c.restore();",
    "  const c=s.ctx,w=s.canvas.width,h=s.canvas.height,sw=DATA.width*s.factor,sh=DATA.height*s.factor;c.clearRect(0,0,w,h);c.save();\n  if(q.flip){c.translate(w,0);c.scale(-1,1)}\n  c.drawImage(s.image,(q.frame%DATA.atlasCols)*sw,Math.floor(q.frame/DATA.atlasCols)*sh,sw,sh,0,0,w,h);c.restore();"
  ],
  [
    "collaudo/officine/crew-r55/crew.mjs",
    "fulmine:{support:[21,56.9,79,56.6,1.8,13.4,'rafi','connettori e bobine'],mother:[21,56.9,79,56.6,1.8,13.8,'tessa','alimentazione e diagnostica']},",
    "fulmine:{support:[21,56.9,79,56.6,1.8,13.4,'tessa','connettori e bobine'],mother:[21,56.9,79,56.6,1.8,13.8,'nora','alimentazione e diagnostica']},"
  ]
];
function once(s,a,b,path){const n=s.split(a).length-1;if(n!==1)throw Error(path+' anchor count '+n+' '+a.slice(0,70));return s.replace(a,b)}
const paths=[...new Set(patches.map(p=>p[0]))];
const sha=buf=>createHash('sha256').update(buf).digest('hex');
const receipts=[];
for(const p of paths){
 const at=join(dest,p),before=readFileSync(at,'utf8');
 let s=before;for(const [q,a,b] of patches)if(q===p)s=once(s,a,b,p);
 writeFileSync(at,s);receipts.push({path:p,before:sha(before),after:sha(s)});
}
const art=JSON.parse(readFileSync(join(bundle,'art-manifest.json'),'utf8'));
if(Object.keys(art.files).length!==40)throw Error('Missing 20 native atlases + 20 portraits');
const mapPath=join(dest,'asset-map.json'),map=JSON.parse(readFileSync(mapPath,'utf8'));
for(const [p,hash] of Object.entries(art.files)){
 if(!p.startsWith('collaudo/officine/crew-r55/r131/')||!p.endsWith('.webp'))throw Error('Unexpected artifact '+p);
 const source=join(bundle,p),at=join(dest,p);if(sha(readFileSync(source))!==hash)throw Error('Artwork hash '+p);
 mkdirSync(dirname(at),{recursive:true});if(resolve(source)!==resolve(at))copyFileSync(source,at);
 if(map.shared[p])throw Error('Colliding shared path '+p);
 map.paths[p]='image/webp';
}
writeFileSync(mapPath,JSON.stringify(map));console.log(JSON.stringify({version:'R131 workshop',receipts,art},null,2));
