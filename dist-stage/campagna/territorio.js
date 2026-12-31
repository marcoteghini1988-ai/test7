(() => {
 'use strict';
 const q=(s,p=document)=>p.querySelector(s), app=q('#app'), stage=q('#stage'), backdrop=q('#sfondo'), ambient=q('#sfondo-largo');
 const layer=q('#strutture'), foes=q('#personaggi'), plate=q('#azioni-pannello'), actions=q('#azioni');
 const jade=CityJade.panel(app,plate,()=>{
  for(const {item,node} of buildings.values()){
   node.title=CityJade.name(slug,item.id,item.name);
   node.setAttribute('aria-label',node.title);
  }
  if(chosen?.type==='building'&&!plate.hidden)renderPopover();
 }),words=CityJade.t;
 const inspection=q('#ispezione'), insActions=q('#comandi-ispezione'), register=q('#registro'), roster=q('#lista-sfidanti');
 const note=q('#notifica'), money=q('#crediti'), supply=q('#energia'), progress=q('#totale-sfide');
 const wide=matchMedia('(min-aspect-ratio: 9/10)'),luceWide=matchMedia('(min-aspect-ratio: 4/5)');
 const E={roles:{production:'Produzione locale',workshop:'Officina',shop:'Pacchetti e carte',locks:'Serrature',arena:'Arena',salvage:'Deposito',landmark:'Luogo del villaggio'},
   reasons:{inactive:'Attiva prima la produzione locale.',max:'La produzione è già al livello massimo.',credits:'Non ci sono abbastanza crediti locali.',energy:'Energia locale insufficiente.',invalid:'Azione non disponibile in questa prova.',owned:'Azione già completata.',locked:'Servono nove vittorie distinte.'}};
 const repairable=()=>true;
 const text=(node,value)=>{const s=String(value??'');if(node.textContent!==s)node.textContent=s;};
 const pick=(a,b)=>a!==undefined&&a!==null?a:b;
 const nonnegative=(v,f)=>Number.isSafeInteger(v)&&v>=0?v:f;
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const coords=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&x<=100&&y>=0&&y<=100;
 const slugOk=/^[a-z][a-z0-9-]{0,40}$/;
 const rawArt=q('meta[name="campagna-art-root"]')?.content;
 const artRoot=/^https:\/\/raw\.githubusercontent\.com\/marcoteghini1988-ai\/test7\/[a-f0-9]{40}\/public\/campagna\/citta\/$/.test(rawArt||'')?rawArt:'';
 let cfg, eco, slug, demo, chosen=null, room=null, lastFocus=null, noticeTimer=0;
 const wins=new Set(), restored=new Set(), trialLocks=new Map();
 const ponte=window.CampagnaPonte;
 const officinaStage=window.CampagnaOfficina;
 let sessionBossReward=false;const sessionWins=new Set();
 function creditLocalCampaign(){
   if(!ponte?.active||!eco)return;
   for(const id of wins)if(!sessionWins.has(id)){sessionWins.add(id);if(demo.encounterReward)eco.credit(demo.encounterReward);}
   if(actualBoss&&!sessionBossReward){sessionBossReward=true;eco.credit(demo.bossReward);}
 }
 let wonBoss=false,actualBoss=false,luceRebuilding=false;
 const buildings=new Map(), people=new Map(), rosterRows=new Map();
 let roomControls={};
 let layoutRaf=0, tickTimer=0;
 const N='http://www.w3.org/2000/svg';
 function icon(id){
   const el=document.createElementNS(N,'svg'), use=document.createElementNS(N,'use');el.setAttribute('class','icona');el.setAttribute('aria-hidden','true');
   use.setAttribute('href','#i-'+id);el.append(use);return el;
 }
 function button(label,fire,opt={}){
   const b=document.createElement('button');b.type='button';b.textContent=label;b.className=opt.alt?'secondario':'';
   if(opt.control)b.dataset.azione=opt.control;
   b.disabled=!!opt.disabled;b.addEventListener('click',fire);return b;
 }
 function say(message){
   clearTimeout(noticeTimer);text(note,'');requestAnimationFrame(()=>text(note,message));
   noticeTimer=setTimeout(()=>text(note,''),4200);
 }
 function failure(reason){say(['credits','energy'].includes(reason)?words.low:E.reasons[reason]||'Azione non disponibile in questa prova.');}
 function showState(title,line){
   app.dataset.scena='caricamento';q('#stato').hidden=false;text(q('#stato h2'),title);text(q('#stato-testo'),line);
   jade.hide();stage.hidden=true;plate.hidden=true;inspection.hidden=true;
 }
 function urlOf(path,base){
   if(typeof path!=='string'||!path.trim())return '';
   const u=new URL(path,base);
   if(u.origin!==location.origin||!['https:','http:'].includes(u.protocol))return '';
   const city=new URL('.',base).pathname;
   if(artRoot&&u.pathname.startsWith(city)&&!u.search&&!u.hash){
     if(slug==='terra'&&u.pathname.includes('/terra/art/r180-earth/'))return u.href;
     if(slug==='ombra'&&(u.pathname.includes('/ombra/art/ombra-scale-r1/')||u.pathname.includes('/ombra/art/r238/')||u.pathname.includes('/ombra/art/r240/')))return u.href;
     const file=u.pathname.slice(city.length), id=city.split('/').at(-2);
     if(id==='fuoco'&&slug==='fuoco'&&/^art\/workshop-termica(?:-[a-z]+)?\.webp$/.test(file))return u.href;
     if(id==='fuoco'&&slug==='fuoco'&&file.startsWith('art/dischi-rame-r181/'))return u.href;
     if(id==='luce'&&slug==='luce'&&/^art\/officina-lenti-(?:ruin|restored)(?:-(?:tetto|corpo))?\.webp$/.test(file))return u.href;
     if(id==='luce'&&slug==='luce'&&/^art\/forgia-luce-(?:shop|locks|salvage)-(?:ruin|restored)(?:-(?:tetto|corpo))?\.webp$/.test(file))return u.href;
     if(id==='acqua'&&slug===id&&file.startsWith('art/strati/'))return u.href;
     if(id==='ghiaccio'&&slug===id&&file.startsWith('art/volumi-20261222/'))return u.href;
     if(['vento','metallo'].includes(id)&&slug===id&&file.startsWith('art/volumi-'+id+'-r2-22/'))return u.href;
     if(['vento','metallo'].includes(id)&&slug===id&&file.startsWith('art/citta-r3-22/'))return u.href;
     if(id==='ghiaccio'&&slug===id&&file.startsWith('art/volumi-ghiaccio-r3/'))return u.href;
     if(id==='metallo'&&slug===id&&file.startsWith('art/volumi-metallo-r4/'))return u.href;
     if(id==='gravita'&&slug===id&&(file.startsWith('art/pendolo-r10/')||file.startsWith('art/r242/')))return u.href;
     if(id===slug&&/^art\/[a-zA-Z0-9_/-]+\.webp$/.test(file))return new URL(id+'/'+file,artRoot).href;
   }
   return u.href;
 }
 function faqReady(v){return typeof v==='string'&&v.trim().length>0;}
 function readConfig(data,base,requested){
   if(!data||data.id!==requested||!faqReady(data.name)||!faqReady(data.element)||!faqReady(data.background)||
      !data.boss||!faqReady(data.boss.name)||!faqReady(data.boss.machine)||!Array.isArray(data.landmarks)||
      !data.landmarks.length||!Array.isArray(data.opponents)||data.opponents.length!==9)throw Error('Configurazione incompleta');
   const keys=new Set();
   const landmarks=data.landmarks.map(x=>{
     if(!x||!slugOk.test(x.id)||keys.has(x.id)||!faqReady(x.name)||!coords(x.x,x.y)||
        !(Number.isFinite(x.w)&&Number.isFinite(x.h)&&x.w>0&&x.w<=100&&x.h>0&&x.h<=x.y))throw Error('Coordinate edificio incomplete');
     const role=Object.hasOwn(E.roles,x.id)?x.id:(Object.hasOwn(E.roles,x.role)?x.role:'landmark');
     const lm={...x,role,volume:readVolume(x.volume,base),art:urlOf(x.art,base),restoredArt:urlOf(x.restoredArt,base),interior:urlOf(x.interior,base),restoredInterior:urlOf(x.restoredInterior,base),stateArt:x.stateArt?Object.fromEntries(Object.entries(x.stateArt).map(([k,p])=>[k,urlOf(p,base)])):null};
     if(!lm.art||!lm.restoredArt||lm.art===lm.restoredArt)throw Error('Servono due asset originali per '+lm.name);
     if((role==='arena'||role==='landmark')&&!lm.interior)throw Error('Interno o veduta dedicata mancante: '+lm.name);
     keys.add(lm.id);return lm;
   });
   const opponents=data.opponents.map((x,idx)=>{
     if(!x||!faqReady(x.name)||!coords(x.x,x.y))throw Error('Posizione sfidante incompleta');
     return {...x,id:idx+1,portrait:urlOf(x.portrait,base),art:urlOf(x.art,base)};
   });
   if(!landmarks.some(x=>x.role==='arena')||!landmarks.some(x=>x.role==='production'))throw Error('Manca un ruolo richiesto');
   const background=urlOf(data.background,base);
   if(!background||!urlOf(data.wideBackground,base))throw Error('Paesaggio verticale e panoramico richiesti');
   return {...data,landmarks,opponents,background,wideBackground:urlOf(data.wideBackground,base),foreground:urlOf(data.foreground,base)};
 }
 function setArt(node,url){
   // Canvas-based motion layers must be able to sample the exact original pixels.
   if(artRoot&&url.startsWith(artRoot))node.crossOrigin='anonymous';
   else node.removeAttribute('crossorigin');
   node.src=url;
 }
 async function imageReady(node,url){
   setArt(node,url);
   if(node.complete&&node.naturalWidth)return;
   if(typeof node.decode==='function'){try{await node.decode();}catch(e){if(!node.naturalWidth)throw e;}}
   else await new Promise((resolve,reject)=>{node.onload=resolve;node.onerror=reject;});
 }
 function exit(){
   if(register.open)register.close();
   if(window.parent!==window){window.parent.postMessage({type:'campagna2040:territorio',exit:'mappa'},location.origin);return;}
   location.href='../';
 }
 q('#apri-home').addEventListener('click',exit);
 function updateAmbient(){
   if(!cfg)return;
   const useWide=((slug==='vento'||(slug==='terra'&&cfg?.exteriorRevision==='R180-earth-native-v1')||(slug==='ombra'&&['R238-ombra-common-plane','R240-ombra-isolated-volumes'].includes(cfg?.exteriorRevision)))?matchMedia('(min-aspect-ratio: 2/3)').matches:['luce','ghiaccio','ombra'].includes(slug)?luceWide.matches:wide.matches)&&!!cfg.wideBackground, url=useWide?cfg.wideBackground:cfg.background;
   if(ambient.dataset.url!==url){
     ambient.dataset.url=url;
     ambient.onerror=()=>{if(ambient.getAttribute('src')!==cfg.background){ambient.onerror=null;ambient.dataset.url=cfg.background;setArt(ambient,cfg.background);app.dataset.pianoLargo='false';}};
     setArt(ambient,url);
   }
   app.dataset.pianoLargo=String(useWide&&ambient.getAttribute('src')===cfg.wideBackground);
 }
 wide.addEventListener('change',updateAmbient);matchMedia('(min-aspect-ratio: 2/3)').addEventListener('change',()=>{if(slug==='vento'||(slug==='terra'&&cfg?.exteriorRevision==='R180-earth-native-v1')||(slug==='ombra'&&['R238-ombra-common-plane','R240-ombra-isolated-volumes'].includes(cfg?.exteriorRevision)))updateAmbient()});luceWide.addEventListener('change',()=>{if(['luce','ghiaccio','ombra'].includes(slug))updateAmbient();});
 function updateLayout(){
   cancelAnimationFrame(layoutRaf);
   layoutRaf=requestAnimationFrame(()=>{
     if(!stage.hidden)stage.dataset.sembraLargo=String(stage.getBoundingClientRect().width+18<window.innerWidth);
     if(!plate.hidden&&chosen) alignPlate();
   });
 }
 function alignPlate(){
   const a=app.getBoundingClientRect();const n=chosen.type==='building'?buildings.get(chosen.id)?.node:people.get(chosen.id)?.node;
   if(!n)return;
   const r=n.getBoundingClientRect(), left=r.left+r.width*.5-a.left;
   const gap=8, margin=9, height=plate.offsetHeight,width=plate.offsetWidth;
   const debajo=r.bottom-a.top+gap, arriba=r.top-a.top-height-gap;
   const onTop=debajo+height>a.height-margin&&arriba>margin;
   const x=clamp(left-width*.5,margin,Math.max(margin,a.width-width-margin));
   const y=clamp(onTop?arriba:debajo,margin,Math.max(margin,a.height-height-margin));
   plate.dataset.verso=onTop?'sopra':'sotto';
   plate.style.setProperty('--p-x',x+'px');plate.style.setProperty('--p-y',y+'px');
   plate.style.setProperty('--flap',clamp(left-x,12,Math.max(12,width-12))+'px');
 }
 function place(node,item,area=false){
   node.style.setProperty('--x',item.x+'%');node.style.setProperty('--y',item.y+'%');
   if(area){node.style.setProperty('--w',item.w+'%');node.style.setProperty('--h',item.h+'%');}
 }
 // Optional local depth planes. Source pixels share one bottom-centred frame.
 function readVolume(v,base){
   try{
     const size=n=>Number.isInteger(n)&&n>0&&n<=8192;
     if(!v||!size(v.w)||!size(v.h)||!v.states)return null;
     const states={};
     for(const key of ((['terra','gravita','ombra'].includes(slug))?['ruin','1','2','3','4']:['ruin','1','2','3'])){
       const parts=v.states[key];
       if(!Array.isArray(parts)||parts.length<2||parts.length>16)continue;
       const clean=parts.map(p=>{
         if(!p||![p.x,p.y].every(n=>Number.isInteger(n)&&n>=0)||!size(p.w)||!size(p.h)||
           p.x+p.w>v.w||p.y+p.h>v.h||!Number.isFinite(p.z)||Math.abs(p.z)>1||
           typeof p.src!=='string'||!/^art\/[a-zA-Z0-9_/-]+\.webp$/.test(p.src))return null;
         const src=urlOf(p.src,base);
         return src?{...p,src}:null;
       });
       if(clean.every(Boolean))states[key]=clean;
     }
     return states.ruin&&states[1]?{w:v.w,h:v.h,states}:null;
   }catch{return null;}
 }
 const R141_SHOP_MOUNTS={"acqua":{"h":276,"parts":[{"h":115,"level":2,"src":"acqua-l2.webp","w":208,"x":86,"y":-37,"z":0.48},{"h":178,"level":3,"src":"acqua-l3.webp","w":213,"x":48,"y":84,"z":0.92},{"h":136,"level":4,"src":"acqua-l4.webp","w":102,"x":379,"y":-60,"z":0.57}],"w":552},"fuoco":{"h":251,"parts":[{"h":94,"level":2,"src":"fuoco-l2.webp","w":121,"x":222,"y":132,"z":0.48},{"h":118,"level":3,"src":"fuoco-l3.webp","w":125,"x":76,"y":112,"z":0.92},{"h":96,"level":4,"src":"fuoco-l4.webp","w":76,"x":240,"y":47,"z":0.57}],"w":347},"ghiaccio":{"h":498,"parts":[{"h":156,"level":2,"src":"ghiaccio-l2.webp","w":174,"x":111,"y":68,"z":0.48},{"h":166,"level":3,"src":"ghiaccio-l3.webp","w":157,"x":126,"y":308,"z":0.92},{"h":112,"level":4,"src":"ghiaccio-l4.webp","w":72,"x":376,"y":-21,"z":0.57}],"w":544},"gravita":{"h":258,"parts":[{"h":129,"level":2,"src":"gravita-l2.webp","w":180,"x":70,"y":-40,"z":0.48},{"h":138,"level":3,"src":"gravita-l3.webp","w":147,"x":270,"y":108,"z":0.92},{"h":119,"level":4,"src":"gravita-l4.webp","w":110,"x":339,"y":-34,"z":0.57}],"w":486},"luce":{"h":313,"parts":[{"h":74,"level":2,"src":"luce-l2.webp","w":185,"x":74,"y":-12,"z":0.48},{"h":153,"level":3,"src":"luce-l3.webp","w":142,"x":107,"y":154,"z":0.92},{"h":121,"level":4,"src":"luce-l4.webp","w":95,"x":310,"y":-41,"z":0.57}],"w":440},"metallo":{"h":253,"parts":[{"h":101,"level":2,"src":"metallo-l2.webp","w":154,"x":24,"y":-34,"z":0.48},{"h":107,"level":3,"src":"metallo-l3.webp","w":114,"x":114,"y":140,"z":0.92},{"h":86,"level":4,"src":"metallo-l4.webp","w":83,"x":226,"y":-25,"z":0.57}],"w":341},"ombra":{"h":880,"parts":[{"h":192,"level":2,"src":"ombra-l2.webp","w":192,"x":670,"y":530,"z":0.48},{"h":336,"level":3,"src":"ombra-r160-l3.webp","w":295,"x":246,"y":489,"z":0.92},{"h":182,"level":4,"src":"ombra-l4.webp","w":124,"x":572,"y":35,"z":0.57}],"w":900},"terra":{"h":351,"parts":[{"h":115,"level":2,"src":"terra-l2.webp","w":196,"x":71,"y":-16,"z":0.48},{"h":145,"level":3,"src":"terra-l3.webp","w":146,"x":251,"y":172,"z":0.92},{"h":105,"level":4,"src":"terra-l4.webp","w":105,"x":296,"y":-11,"z":0.57}],"w":452},"vento":{"h":348,"parts":[{"h":100,"level":2,"src":"vento-l2.webp","w":161,"x":152,"y":32,"z":0.48},{"h":136,"level":3,"src":"vento-l3.webp","w":147,"x":48,"y":194,"z":0.92},{"h":116,"level":4,"src":"vento-l4.webp","w":80,"x":296,"y":-28,"z":0.57}],"w":435}};
 function shopParts(record,key){
   const city=R141_SHOP_MOUNTS[slug];if(record.item.role!=='shop'||!city||Number(key)<2||
     (slug==='gravita'&&cfg?.exteriorRevision==='R242-gravita-isolated-volumes')||
     (slug==='terra'&&cfg?.exteriorRevision==='R180-earth-native-v1')||(slug==='ombra'&&['R238-ombra-common-plane','R240-ombra-isolated-volumes'].includes(cfg?.exteriorRevision)))return [];
   return city.parts.filter(p=>p.level<=Number(key)).map(p=>({...p,src:new URL('./shop-livelli-r141/'+p.src,location.href).href}));
 }
 function drawVolume(record,key){
   const {node,item}=record,v=item.volume;
   if(!v||record.depthKey===key||!CSS.supports('width','1cqw'))return;
   record.depthKey=key;
   const parts=[...(v.states[key]||(slug==="ombra"&&item.role==="production"&&key==="4"?v.states["3"]:null)||v.states[1]),...shopParts(record,key)];
   const frame=document.createElement('span'),body=document.createElement('span');
   frame.className='volume';frame.setAttribute('aria-hidden','true');
   frame.style.setProperty('--ratio',v.w/v.h);
   body.className='volume-corpo';frame.append(body);
   const ready=parts.map(p=>{
     const img=new Image();img.alt='';img.draggable=false;img.decoding='async';
     img.style.left=p.x/v.w*100+'%';img.style.top=p.y/v.h*100+'%';
     img.style.width=p.w/v.w*100+'%';img.style.height=p.h/v.h*100+'%';
     img.style.setProperty('--quota',p.z);if(p.level)img.dataset.r141ShopPart=String(p.level);
     if(p.ground===true)frame.prepend(img);else body.append(img);
     setArt(img,p.src);
     return img.decode().then(()=>{if(img.naturalWidth!==p.w||img.naturalHeight!==p.h)throw Error('Invalid section');});
   });
   const replace=next=>{
     if(record.depthKey!==key||!node.isConnected)return;
     record.frame?.remove();record.frame=next;
     if(next){node.append(next);node.dataset.volume=key;}
     else delete node.dataset.volume;
   };
   Promise.all(ready).then(()=>replace(frame)).catch(()=>replace(null));
 }

 // R242 Gravità: hit area is actual alpha silhouette, not the padded sprite rectangle.
 function gravitaHit(record,key){
   if(slug!=='gravita'||cfg?.exteriorRevision!=='R242-gravita-isolated-volumes'||record.hitKey===key)return;
   const shapes=record.item.hitContours?.[key];if(!Array.isArray(shapes)||!shapes.length)return;
   const hit=[];for(const coords of shapes){
     if(!Array.isArray(coords)||coords.length<3||coords.length>180||!coords.every(p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isFinite(n)&&n>=0&&n<=100)))continue;
     const span=document.createElement('span');span.className='gravita-hit';span.setAttribute('aria-hidden','true');span.style.clipPath='polygon('+coords.map(p=>p[0]+'% '+p[1]+'%').join(',')+')';hit.push(span);
   }
   if(!hit.length)return;record.hitKey=key;record.node.querySelectorAll(':scope>.gravita-hit').forEach(n=>n.remove());record.node.append(...hit);record.node.dataset.r242Hit='true';
 }
 function buildingImage(record){
   const {item,node,art}=record;
   const shop=item.role==='shop',shopLevel=shop?Math.max(0,Math.min(4,Number(eco.market.level?.()??(eco.market.isRestored()?1:0)))):0;
   const ok=shop?shopLevel>0:restored.has(item.id),key=ok?(shop?String(shopLevel):item.role==='production'?String(eco.status().level):'1'):'ruin',src=ok?(item.stateArt?.[key]||((slug==='ombra'&&item.role==='production'&&key==='4')?item.stateArt?.['3']:null)||item.restoredArt):item.art;
   if(shop)node.dataset.r141ShopLevel=String(shopLevel);
   node.dataset.stato=ok?'restaurato':'rovina';
   gravitaHit(record,key);
   if(art.getAttribute('src')!==src)setArt(art,src);
   if(item.volume){
     node.classList.add('con-volume');
     drawVolume(record,key);
   }
 }
 function mountBuildings(){
   for(const it of cfg.landmarks){
     const n=button('',e=>choose('building',it.id,e.detail===0,true));n.className='edificio';n.dataset.edificio=it.id;n.dataset.ruolo=it.role;
     n.setAttribute('aria-pressed','false');n.title=CityJade.name(slug,it.id,it.name);n.setAttribute('aria-label',n.title);place(n,it,true);
     const f=document.createElement('img');f.alt='';f.className='edificio-foto';f.draggable=false;
     f.addEventListener('error',()=>{f.hidden=true;n.dataset.assetMancante='true';});
     n.append(f);layer.append(n);
     const record={item:it,node:n,art:f};buildings.set(it.id,record);buildingImage(record);
   }
 }
 function mountPeople(){
   for(const it of cfg.opponents){
     const n=button('',e=>choose('guard',it.id,e.detail===0,true));n.className='persona';n.dataset.incontro=it.id;
     n.title=it.name;n.setAttribute('aria-label','Incontro '+it.id+': '+it.name);n.setAttribute('aria-pressed','false');place(n,it);
     if(slug==='luce'&&Number.isFinite(it.depth))n.style.setProperty('--luce-depth',String(it.depth));
     if(it.art){const f=document.createElement('img');f.alt='';f.className='persona-immagine';setArt(f,it.art);n.append(f);f.onerror=()=>f.remove();}
     const s=document.createElement('span');s.className='stemma';s.setAttribute('aria-hidden','true');
     const badge=icon('sfida');const rank=document.createElement('span');rank.textContent=it.id;s.append(badge,rank);n.append(s);
     foes.append(n);people.set(it.id,{item:it,node:n,badge});
     const li=document.createElement('li');
     const row=button('',()=>{register.close();choose('guard',it.id,true,false);},{alt:true});
     if(it.portrait){const p=document.createElement('img');p.alt='';setArt(p,it.portrait);row.append(p);p.onerror=()=>p.remove();}
     const title=document.createElement('span');title.textContent=it.id+'. '+it.name;
     const state=document.createElement('small');row.append(title,state);
     li.append(row);roster.append(li);rosterRows.set(it.id,state);
   }
 }
 function updateMarkers(){
   const weatherPhase=wonBoss?'stabile':'instabile';if(app.dataset.r86Weather!==weatherPhase)app.dataset.r86Weather=weatherPhase;
   for(const [id,b] of buildings){
     b.node.setAttribute('aria-pressed',String(chosen?.type==='building'&&chosen?.id===id&&!plate.hidden));
     buildingImage(b);
   }
   for(const [id,p] of people){
     const done=wins.has(id);
     p.node.dataset.vinto=String(done);
     p.node.setAttribute('aria-pressed',String(chosen?.type==='guard'&&chosen?.id===id&&!plate.hidden));
     p.badge.querySelector('use').setAttribute('href',done?'#i-vinto':'#i-sfida');
     text(rosterRows.get(id),done?'Vinta':'Da sfidare');
   }
   text(progress,wins.size+'/9');
 }
 
 const arenaStage=()=>window.__eclissiStageStorage===true;
 // Exterior pre-boss encounters remain in cfg.opponents for the later campaign playtest.
 const exteriorPrebossPaused=true;
 const finalCityMap=()=>arenaStage()&&exteriorPrebossPaused&&window.__eclissiDefinitiveCities!==false;
 const stageInspection=()=>arenaStage()&&window.parent!==window&&ponte?.active===true;
 const arenaSupported=new Set(["fuoco","acqua","ombra","metallo","ghiaccio","vento","luce","terra","gravita"]);
 const arenaTiers={"1":{"name":"Facile","amount":15},"5":{"name":"Media","amount":30},"9":{"name":"Difficile","amount":45}};
 let arenaPending=null,arenaSequence=0,arenaPreview=false,arenaNotice='';
 const arenaPhaseKey=()=> 'eclissi.collaudo.arena-fase.v2:'+slug;
 function readArenaPhase(){if(finalCityMap()||!arenaStage()||!slug)return null;try{const p=localStorage.getItem(arenaPhaseKey());return ['prima','rovina','aperta'].includes(p)?p:null;}catch{return null;}}
 function syncArenaPhase(){
  if(!arenaStage())return;
  const phase=readArenaPhase();
  wonBoss=phase?phase!=='prima':actualBoss;
  if(phase==='aperta'&&eco?.market)eco.market.restoreStageArena?.();
  const ready=phase?phase==='aperta':eco?.market?.isStageArenaRestored?.()===true;
  if(ready&&wonBoss)restored.add('arena');else restored.delete('arena');
 }
 function setArenaPhase(phase){
  if(finalCityMap()||!arenaStage())return;
  try{if(phase)localStorage.setItem(arenaPhaseKey(),phase);else localStorage.removeItem(arenaPhaseKey());}catch{return;}
  syncArenaPhase();arenaPreview=false;
  if(cfg&&buildings.size){updateMarkers();refreshEconomy();if(chosen&&!plate.hidden)renderPopover();
   if(room?.role==='arena'){if(slug==='gravita')view(room);renderRoom(false);}}
 }
 const arenaPhaseControl={get:readArenaPhase,set:setArenaPhase};
 const earnedArenaReady=()=>arenaStage()&&arenaSupported.has(slug)&&ponte?.active===true&&wonBoss&&restored.has('arena')&&eco?.market?.isStageArenaRestored?.()===true;
 function bindArenaBridge(){
  const target=window.frameElement;if(!target||target.campagnaArenaReward)return false;
  target.campagnaArenaReward=Object.freeze({accept(opponent,attempt){
   const ticket=arenaPending;
   if(!earnedArenaReady()||room?.role!=='arena'||!ticket||ticket.opponent!==opponent||ticket.attempt!==attempt||!ponte.available(opponent))return null;
   arenaPending=null;let done=false;
   return Object.freeze({city:slug,opponent,settle(){
    if(done)return {ok:true,already:true};
    const result=eco.market.creditStageArena(attempt,opponent);
    if(result?.ok)done=true;
    if(result?.ok&&!result.already){
     arenaNotice=result.credited>0?'+'+result.credited+' Crediti '+cfg.element+(result.credited<ticket.offer?' · deposito al limite':''):'Deposito al limite · nessun credito aggiunto';
     if(room?.role==='arena'){renderRoom(false);refreshEconomy();}
    }
    return result?.ok?{...result,offered:ticket.offer,element:'Crediti '+cfg.element}:result;
   }});
  }});
  return true;
 }
 function startEarnedArena(opponent){
  if(!earnedArenaReady()||!Object.hasOwn(arenaTiers,opponent)||!ponte.available(opponent))return;
  bindArenaBridge();const attempt=[Date.now(),++arenaSequence,Math.random().toString(36).slice(2)].join(':');
  arenaPending={opponent,attempt,offer:arenaTiers[opponent].amount};
  parent.postMessage({type:'campagna2040:arena-elementale',opponent,attempt},location.origin);
 }
 function restoredArenaActions(it,title,body,cat,booked){
  text(title,it.name);text(cat,'Arena di '+cfg.element);
  const supported=arenaSupported.has(slug);
  let equipped='Boss: '+cfg.boss.name+(cfg.boss.machine!==cfg.boss.name?' · Madre: '+cfg.boss.machine:'');
  if(!ponte?.active){
   text(body,equipped+'. Vista di collaudo: apri dal gioco per combattere.');return;
  }
  if(!supported){
   text(body,equipped+'. L’Arena del Nadir è visitabile; Nucleo del Collasso non è ancora giocabile. Nessuno scontro o premio è simulato qui.');
  }else if(!wonBoss){
   text(body,equipped+'. Affronta il boss sul campo. Le tre rivincite si aprono dopo il restauro.');
   insActions.append(button('Sfida il boss',()=>ponte.challenge('boss'),{disabled:!ponte.available('boss'),control:'sfida-boss'}));
  }else if(!booked){
   text(body,'Il boss è stato sconfitto. Restaura l’Arena dall’esterno per aprire i tre ingressi.');
  }else{
   const balance=eco.crypt?.balance?.();
   text(body,'Scegli una rivincita reale. '+(Number.isSafeInteger(balance)?'Deposito: '+balance+' Crediti '+cfg.element+'. ':'')+(arenaNotice||'Premio previsto solo dopo una vera vittoria e nei limiti del deposito.'));
   const entries=document.createElement('div');entries.className='arena-ingressi';entries.setAttribute('aria-label','Ingressi delle rivincite');
   for(const [id,tier] of Object.entries(arenaTiers)){
    const opponent=Number(id),b=button(tier.name,()=>startEarnedArena(opponent),{disabled:!earnedArenaReady()||!ponte.available(opponent),control:'arena-'+tier.name.toLowerCase()});
    const score=document.createElement('small');score.textContent='+'+tier.amount+' crediti';b.append(score);
    b.setAttribute('aria-label',tier.name+' · '+tier.amount+' Crediti '+cfg.element);entries.append(b);
   }
   insActions.append(entries);
  }
  if(!finalCityMap()&&!booked&&it.restoredInterior){
   const toggle=button(arenaPreview?'Rivedi le rovine':'Anteprima visiva del restauro',()=>{
    arenaPreview=!arenaPreview;view(it);renderRoom(false);
   },{alt:true,control:'arena-anteprima'});
   toggle.setAttribute('aria-pressed',String(arenaPreview));insActions.append(toggle);
  }
 }


 // These are the generic campaign's displayed demo costs. This adapter does
 // not add an economy, debit money, intercept native markets, or alter combat.
 function confirmTerritoryTrialCost({id,title,read,valid,perform}){
   if(!valid())return;
   const initial=read();
   if(!initial||!initial.every(([,value])=>Number.isSafeInteger(value)&&value>=0)){failure('invalid');return;}
   if(!initial.some(([,value])=>value>0)){if(valid())perform();return;}
   const preview=window.CampagnaCentrale?.previewPayment;
   if(!preview){failure('invalid');return;}
   const readQuote=()=>{
    if(!valid())return null;
    const total=read();
    if(!total||!total.every(([,value])=>Number.isSafeInteger(value)&&value>=0)||!total.some(([,value])=>value>0))return null;
    return {ok:true,total,paid:[],short:[],prisms:0,
     detail:'Costo indicativo della prova. Nessuna risorsa viene addebitata in questa azione di collaudo.'};
   };
   void preview({id,title,read:readQuote,valid}).then(accepted=>{
    if(!accepted||!valid())return;
    if(JSON.stringify(accepted)!==JSON.stringify(readQuote())){
     say('Il costo è cambiato. Controlla il nuovo importo.');return;
    }
    perform();
   });
 }
 function restoreBuilding(it){
   if(arenaStage()&&it.role==='arena'){
     if(!ponte?.active||!wonBoss){failure('locked');return false;}
     if(restored.has(it.id)){failure('owned');return false;}
     if(!eco.market.restoreStageArena?.()){failure('invalid');return false;}
     restored.add(it.id);setArenaPhase('aperta');updateMarkers();refreshEconomy();window.EclissiImprovementVeil?.play(buildings.get(it.id)?.node,'restauro-arena');say(CityJade.name(slug,it.id,it.name)+' · '+words.done);return true;
   }
   if(!wonBoss&&!officinaStage?.staged){failure('locked');return false;}
   if(restored.has(it.id)){failure('owned');return false;}
   if(typeof eco.spendCredits!=='function'&&demo.restoreCost){failure('invalid');return false;}
   const pay=demo.restoreCost?eco.spendCredits(demo.restoreCost):{ok:true};
   if(!pay.ok){failure(pay.reason);return false;}
   if(it.role==='production'&&!eco.status().level){
     const start=eco.activate();
     if(!start.ok&&start.reason!=='owned'){
       if(demo.restoreCost)eco.credit(demo.restoreCost);failure(start.reason);return false;
     }
   }
   if(it.role==='shop'&&!eco.market.restore()){
     if(demo.restoreCost)eco.credit(demo.restoreCost);
     failure('invalid');return false;
   }
   if(officinaStage?.staged&&it.role==='workshop'&&!eco.workshop.restore()){
     if(demo.restoreCost)eco.credit(demo.restoreCost);
     failure('invalid');return false;
   }
   if(finalCityMap()&&['landmark','locks','salvage'].includes(it.id)&&!eco.auxiliaryBuildings?.restore(it.id)){
     failure('invalid');return false;
   }
   restored.add(it.id);updateMarkers();refreshEconomy();window.EclissiImprovementVeil?.play(buildings.get(it.id)?.node,'restauro-'+it.id);
   say(CityJade.name(slug,it.id,it.name)+' · '+words.done);
   return true;
 }
 function sceneToMap(){
   inspection.querySelector(':scope > .arena-fasi-collaudo')?.remove();
   inspection.hidden=true;room=null;roomControls={};
   stage.hidden=false;app.dataset.scena='citta';delete app.dataset.interno;
   q('#guida').hidden=false;updateLayout();
 }
 function unchoose(returnFocus=false){
   jade.hide();const target=lastFocus;chosen=null;plate.hidden=true;lastFocus=null;
   q('#guida').hidden=stage.hidden;updateMarkers();
   if(returnFocus&&target?.isConnected&&!stage.hidden)target.focus({preventScroll:true});
 }
 function choose(type,id,kbd=false,toggle=false){
   if(app.dataset.scena!=='citta')return;
   const m=type==='building'?buildings:people, rec=m.get(id);if(!rec)return;if(type==="building")window.dispatchEvent(new CustomEvent("eclissi:r92-building",{detail:{id}}));
   if(toggle&&chosen&&chosen.type===type&&chosen.id===id){unchoose(kbd);return;}
   chosen={type,id};lastFocus=rec.node;plate.hidden=false;q('#guida').hidden=true;
   renderPopover();
   if(kbd){if(type==='building')jade.focus();else q('#titolo-azioni').focus({preventScroll:true});}
 }
 function bilancioCentrale(){
   const box=document.createElement('section');
   box.className='risorse-centrale';
   box.setAttribute('aria-label','Risorse di questa centrale');
   for(const [key,label] of [['crediti','Crediti centrale '+cfg.element],['energia','Energia']]){
     const cell=document.createElement('div');
     cell.dataset.risorsaCentrale=key;
     const name=document.createElement('strong');text(name,label);
     const saldo=document.createElement('b');saldo.className='risorsa-saldo';
     const spazio=document.createElement('span');spazio.className='risorsa-spazio';
     const ritmo=document.createElement('span');ritmo.className='risorsa-ritmo';
     cell.append(name,saldo,spazio,ritmo);box.append(cell);
   }
   const note=document.createElement('small');text(note,'Valori provvisori di collaudo');box.append(note);
   return box;
 }
 const creditoOrario=rate=>new Intl.NumberFormat('it-IT',{maximumFractionDigits:2}).format(rate);
 function aggiornaBilancioCentrale(box,status){
   if(!box)return;
   for(const [key,count,max,rate] of [
     ['crediti',eco.crypt.balance(),status.marketCapacity,status.creditsPerMinute*60],
     ['energia',status.energy,status.capacity,status.energyPerMinute]
   ]){
     const cell=q('[data-risorsa-centrale="'+key+'"]',box);
     text(q('.risorsa-saldo',cell),count+'/'+max);
     text(q('.risorsa-spazio',cell),words.free+': '+Math.max(0,max-count));
     text(q('.risorsa-ritmo',cell),(key==='crediti'?creditoOrario(rate)+' / ora':rate+' / min')+(max>0&&count>=max?' · '+words.full:''));
   }
 }
 function progressioneCentrale(level){
   const list=document.createElement('ol');
   list.className='livelli-centrale';
   list.setAttribute('aria-label','Tre livelli della centrale');
   for(let n=1;n<=3;n++){
     const item=document.createElement('li');
     item.dataset.raggiunto=String(n<=level);
     if(n===level)item.setAttribute('aria-current','step');
     const name=document.createElement('strong');
     text(name,'Livello '+n);
     item.append(name);
     if(n===1){const note=document.createElement('span');text(note,'Ricostruzione');item.append(note);}
     list.append(item);
   }
   return list;
 }
 function potenziaCentrale(){
   const preview=window.CampagnaCentrale?.previewPayment,adapt=window.CampagnaCentrale?.quoteView;
   if(!preview||!adapt)return false;
   const valid=()=>!plate.hidden||room?.role==='production';
   preview({id:'preventivo-centrale-generica',title:'Costo del potenziamento',
    read:()=>adapt(cfg.element,eco.quoteUpgrade()),valid})
    .then(quote=>{
     if(!quote||!valid())return;
     const r=eco.upgrade(quote);
     if(r.ok){refreshEconomy();window.EclissiImprovementVeil?.play(buildings.get(chosen?.id)?.node,'potenziamento-centrale');say(words.production+' · '+words.level+' '+eco.status().level+'/'+CampagnaEconomia.maxLevel);if(!plate.hidden){renderPopover();jade.focus();}}
     else if(r.reason==='quote'){say('Il preventivo è cambiato. Controlla il costo aggiornato.');potenziaCentrale();}
     else failure(r.reason);
    });
   return false;
 }
  function renderPopover(){
   if(!chosen||plate.hidden)return;
   actions.replaceChildren();
   const caption=q('#categoria-azioni'), title=q('#titolo-azioni'), desc=q('#descrizione-azioni');
   if(chosen.type==='guard'){
     jade.hide();
     const p=people.get(chosen.id).item, done=wins.has(p.id);
     text(caption,done?'Sfidante · vittoria registrata':'Incontro di collaudo · '+p.id+'/9');
     text(title,p.name);text(desc,p.description||'La vittoria è dimostrativa, non un combattimento del gioco.');
     if(ponte?.active){
      text(caption,done?'Sfidante · vittoria registrata':'Sfidante · '+p.id+'/9');
      text(desc,p.description||'Incontro della campagna.');
      const available=ponte.available(p.id);
      actions.append(button(available?(done?'Riaffronta':'Sfida'):'Incontro non ancora disponibile',
       ()=>ponte.challenge(p.id),{disabled:!available,control:'sfida'}));
     }else actions.append(button(done?'Vittoria già registrata':'Simula vittoria',()=>{
       if(wins.has(p.id))return;
       if(demo.encounterReward)eco.credit(demo.encounterReward);
       wins.add(p.id);updateMarkers();renderPopover();refreshEconomy();
       say(wins.size===9?'Nove vittorie distinte: l’Arena è aperta.':'Vittoria registrata per '+p.name+'.');
       q('#titolo-azioni').focus({preventScroll:true});
     },{disabled:done,control:'vittoria'}));
   }else{
     const it=buildings.get(chosen.id).item, done=restored.has(it.id), arena=it.role==='arena', strict=finalCityMap();
     const bossRoute=arena&&strict&&!wonBoss&&ponte?.active&&ponte.available('boss');
     const open=strict?done||bossRoute:!arena||wins.size===9||officinaStage?.staged||stageInspection();
     const central=it.role==='production', resource=central?eco.status():null;
     const centraleADueDepositi=central&&!!eco.plantDeposits;
     const luceCentral=central&&(slug==='luce'||centraleADueDepositi),scelte=slug==='luce'&&it.id==='salvage';
     text(caption,scelte?(done?'Restaurato · Sala delle Scelte':'Sala delle Scelte · in rovina'):luceCentral?'Centrale · '+(luceRebuilding?'ricostruzione in corso':done?'ricostruita':'in rovina'):central?'Centrale · '+(resource.level?'livello '+resource.level+' di 3':'in rovina'):done?'Restaurato · '+E.roles[it.role]:E.roles[it.role]+(repairable(it)?' · in rovina':''));
     text(title,CityJade.name(slug,it.id,it.name));
     const stato=strict&&!done?(bossRoute?'Il boss è presente. Sconfiggilo per ricostruire l’Arena.':arena&&!wonBoss?'Il boss non è ancora disponibile.':'Ricostruisci l’edificio prima di entrare.'):arena&&!open?'Arena chiusa: servono nove vittorie distinte ('+wins.size+'/9).':
                 !done&&!wonBoss&&!officinaStage?.staged&&repairable(it)?(ponte?.active?'Restauro dopo la vittoria contro il boss.':'Restauro dopo il boss dimostrativo.'):'';
     text(desc,central?('Produce Crediti ed Energia '+cfg.element+'. '+(luceRebuilding?'Ricostruzione in corso.':done?'Entra per consultare scorte e produzione oraria e migliorare separatamente i due depositi.':'Ricostruisci la Centrale per attivare i due depositi.'+(stato?' '+stato:''))):(stato||it.description||'Edificio del villaggio.'));
     if(central&&!luceCentral){
       const box=bilancioCentrale();aggiornaBilancioCentrale(box,resource);
       actions.append(progressioneCentrale(resource.level),box);
     }
     const buttons=[];
     if(strict){
       if(bossRoute)buttons.push({kind:'enter',caption:'Sfida il boss',fire:()=>inspect(it,true)});
       else if(done)buttons.push({kind:'enter',fire:()=>inspect(it)});
     }else if(open&&(!luceCentral||done||stageInspection()))buttons.push({kind:stageInspection()?'enter':luceCentral||arena||scelte||(['ghiaccio','vento','fuoco','terra','gravita'].includes(slug)&&['landmark','locks','salvage'].includes(it.id)&&arenaStage())||(slug==='gravita'&&['landmark','locks','salvage'].includes(it.id)&&arenaStage())||(slug==='fuoco'&&['landmark','locks','salvage'].includes(it.id)&&arenaStage())||(slug==='ombra'&&it.id==='salvage'&&arenaStage())||(it.role==='shop'&&(done||officinaStage?.staged))||(it.role==='workshop'&&officinaStage?.staged)||(['luce','acqua','ombra','metallo','ghiaccio'].includes(slug)&&it.id==='locks'&&arenaStage())?'enter':'inspect',fire:()=>inspect(it)});
     if(!done&&(!luceCentral||!luceRebuilding)&&(wonBoss||officinaStage?.staged)&&repairable(it)&&(!arena||!arenaStage()||wonBoss)){
       buttons.push({kind:central?'rebuild':'restore',caption:arena?CityJade.t.restore:luceCentral?CityJade.t.rebuild:undefined,cost:arena&&arenaStage()?null:demo.restoreCost,fire:()=>{
         const valid=()=>app.dataset.scena==='citta'&&!plate.hidden&&chosen?.type==='building'&&chosen.id===it.id&&
          !luceRebuilding&&!restored.has(it.id)&&(wonBoss||officinaStage?.staged)&&repairable(it)&&
          (!arena||!arenaStage()||wonBoss);
         const perform=()=>{
          if(!valid())return;
          if(!luceCentral){if(restoreBuilding(it)){renderPopover();jade.focus();}return;}
          luceRebuilding=true;renderPopover();say('Ricostruzione in corso.');
          // No timer, animation or economy write begins before confirmation.
          requestAnimationFrame(()=>requestAnimationFrame(()=>{
           try{restoreBuilding(it);}finally{luceRebuilding=false;if(chosen?.type==='building'&&chosen.id===it.id){renderPopover();jade.focus();}}
          }));
         };
         if(window.__eclissiStageStorage!==true||(arena&&arenaStage())){perform();return;}
         confirmTerritoryTrialCost({id:'costo-restauro-territorio',title:'Costo del restauro · '+CityJade.name(slug,it.id,it.name),
          read:()=>[['Crediti',demo.restoreCost]],valid,perform});
       }});
     }
     if(it.role==='shop'&&done&&eco.market.level?.()>0&&eco.market.level()<4){buttons.push({kind:'upgrade',caption:'Migliora',fire:()=>window.upgradeCampaignMarket?.({city:slug,eco,target:buildings.get(it.id)?.node,valid:()=>app.dataset.scena==='citta'&&chosen?.id===it.id&&!plate.hidden,onUpdate:()=>{refreshEconomy();renderPopover();jade.focus()}})});}
     if(central&&done&&!luceCentral&&resource.nextUpgrade!==null){
       buttons.push({kind:'upgrade',cost:resource.nextUpgrade,fire:()=>{
         if(potenziaCentrale()){renderPopover();jade.focus();}
       }});
     }
     jade.show({city:slug,id:it.id,label:it.name,node:buildings.get(it.id).node,restored:done,
      level:it.role==='shop'?eco.market.level?.():central&&!luceCentral?resource.level:null,centralStyle:centraleADueDepositi,busy:luceCentral&&luceRebuilding,
      depositAllAtMax:luceCentral&&done&&Object.values(eco.plantDeposits?.snapshot()?.deposits??{})
        .filter(d=>d.level>=4&&d.nextCost===null&&!d.remaining).length===2,buttons,exit:()=>unchoose(true),
      description:central?(CityJade.lang==='en'?'Produces '+cfg.element+' Credits and Energy. '+(done?'Enter to view stocks, hourly output and each deposit upgrade.':'Rebuild first; production stays off until restoration.'):'Produce Crediti ed Energia '+cfg.element+'. '+(done?'Entra per vedere scorte, produzione oraria e potenziamenti dei due depositi.':'Ricostruisci prima: la produzione resta inattiva fino al restauro.')):undefined,summary:done?words.done:words.ruin,status:strict?stato:!open?words.locked+' ('+wins.size+'/9)':!done&&!wonBoss&&!officinaStage?.staged?words.boss:''});
   }
   if(chosen.type==='guard')actions.append(button('Chiudi',()=>unchoose(true),{alt:true,control:'chiudi'}));
   updateMarkers();updateLayout();
 }
 function view(it){
   const pic=q('#foto-ispezione'), ok=restored.has(it.id)||(arenaStage()&&it.role==='arena'&&arenaPreview);
   const interior=ok&&it.restoredInterior||it.interior;
   const src=interior||(ok?it.restoredArt:it.art);
   const mode=interior?'interno':'figura';
   const label=q('#firma-ispezione');
   inspection.dataset.modalita=mode;
   text(label,interior?(it.role==='landmark'?'Veduta dal luogo':'Vista interna'):'Edificio');
   pic.hidden=true;
   pic.onerror=()=>{if(room===it){pic.hidden=true;text(label,'Vista non disponibile');}};
   pic.onload=()=>{if(room===it)pic.hidden=false;};
   setArt(pic,src);
   if(pic.complete&&pic.naturalWidth)pic.hidden=false;
 }
 let earnedLuceStars={};
 const lucePrismiLocks='eclissi.collaudo.luce.prismi-locks.v1';
 function readLucePrismi(){try{return JSON.parse(localStorage.getItem(lucePrismiLocks)||'{}')||{};}catch{return {};}}
 const isLuceCentralOnline=()=>eco?.lucePlant?.snapshot()?.active===true;
 const lucePrismiWallet=Object.freeze({
  commonFragments(){const used=Object.values(readLucePrismi()).filter(v=>v==='comune').length;return Math.max(0,3-used);},
  lockOpen(id){return Object.hasOwn(readLucePrismi(),id);},
  openLock(id,kind){
   if(!['sinistra','centro','destra','quarta'].includes(id)||kind!==(id==='quarta'?'speciale':'comune'))return {ok:false};
   // Only the far-right energy reserve requires an operating Central.
   if(id==='destra'&&!isLuceCentralOnline())return {ok:false};
   const saved=readLucePrismi();if(saved[id]===kind)return{ok:true,already:true};
   if(kind==='comune'&&this.commonFragments()<1)return {ok:false};
   try{
    if(kind==='speciale'&&localStorage.getItem('eclissi.collaudo.luce.frammento-quarto.v1')!=='trovato')return{ok:false};
    localStorage.setItem(lucePrismiLocks,JSON.stringify({...saved,[id]:kind}));return {ok:true};
   }catch{return {ok:false};}
  }
 });
 function enterTerra(it){
   if(slug!=='terra')return false;
   const mod={landmark:window.TerraLandmark,locks:window.TerraLocks,salvage:window.TerraSalvage}[it.id];
   if(!mod?.open({eco,onClose:()=>{sceneToMap();choose('building',it.id,true,false);},onUpdate:()=>{refreshEconomy();updateMarkers();}}))return false;
   room=it;app.dataset.scena='ispezione';app.dataset.interno=it.id;jade.hide();stage.hidden=true;plate.hidden=true;return true;
 }
 function inspect(it,bossRoute=false){
   if(finalCityMap()&&!restored.has(it.id)){
     if(!(bossRoute===true&&it.role==='arena'&&!wonBoss&&ponte?.active&&ponte.available('boss'))){
       say('Ricostruisci l’edificio prima di entrare.');return;
     }
   }
   if(slug==='vento'&&window.VentoLandmark?.open){
     const v=it.id==='landmark'?window.VentoLandmark:it.id==='locks'?window.VentoLocks:it.id==='salvage'?window.VentoSalvage:null;
     if(v?.open({eco,onClose:()=>{sceneToMap();choose('building',it.id,true,false);},onUpdate:()=>{refreshEconomy();updateMarkers();}})){
       room=it;app.dataset.scena='ispezione';app.dataset.interno=it.id;
       jade.hide();stage.hidden=true;plate.hidden=true;return;
     }
   }

   if(slug==='ghiaccio'&&it.id==='landmark'&&window.GhiaccioLandmark?.open({eco,onClose:()=>{sceneToMap();choose('building',it.id,true,false);},onUpdate:()=>{refreshEconomy();updateMarkers();}})){
      room=it;app.dataset.scena='ispezione';app.dataset.interno=it.id;jade.hide();stage.hidden=true;plate.hidden=true;return;
   }
   if(slug==='ghiaccio'&&it.id==='locks'&&window.GhiaccioLocks?.open({eco,onClose:()=>{sceneToMap();choose('building',it.id,true,false);},onUpdate:()=>{refreshEconomy();updateMarkers();}})){
      room=it;app.dataset.scena='ispezione';app.dataset.interno=it.id;jade.hide();stage.hidden=true;plate.hidden=true;return;
   }
   if(slug==='ghiaccio'&&it.id==='salvage'&&window.GhiaccioSalvage?.open({eco,onClose:()=>{sceneToMap();choose('building',it.id,true,false);},onUpdate:()=>{refreshEconomy();updateMarkers();}})){
      room=it;app.dataset.scena='ispezione';app.dataset.interno=it.id;jade.hide();stage.hidden=true;plate.hidden=true;return;
   }
   if(enterTerra(it))return;
   if(slug==='metallo'&&it.id==='salvage'&&window.MetalloCantiere?.open({
     onClose:()=>{sceneToMap();choose('building',it.id,true,false);}
   })){
     room=it;app.dataset.scena='ispezione';app.dataset.interno=it.id;
     jade.hide();stage.hidden=true;plate.hidden=true;return;
   }
   if(slug==='metallo'&&it.id==='landmark'&&window.TerminaleMetallo?.open({
     onClose:()=>{sceneToMap();choose('building',it.id,true,false);}
   })){
     room=it;app.dataset.scena='ispezione';app.dataset.interno=it.id;
     jade.hide();stage.hidden=true;plate.hidden=true;return;
   }
   if(slug==='fuoco'){
     const scene=it.id==='landmark'?window.FuocoBraciere:it.id==='locks'?window.FuocoQuattroDischi:it.id==='salvage'?window.FuocoCantiere:null;
     if(scene?.open({eco,onClose:()=>{sceneToMap();choose('building',it.id,true,false);},onUpdate:()=>{refreshEconomy();updateMarkers();}})){
       room=it;app.dataset.scena='ispezione';app.dataset.interno=it.id;jade.hide();stage.hidden=true;plate.hidden=true;return;
     }
   }
   if(slug==='gravita'){
     const scene=it.id==='landmark'?window.GravitaLandmark:it.id==='locks'?window.GravitaLocks:it.id==='salvage'?window.GravitaSalvage:null;
     if(scene?.open({eco,onClose:()=>{sceneToMap();choose('building',it.id,true,false);},onUpdate:()=>{refreshEconomy();updateMarkers();}})){
       room=it;app.dataset.scena='ispezione';app.dataset.interno=it.id;jade.hide();stage.hidden=true;plate.hidden=true;return;
     }
   }
   if(slug==='ombra'&&it.id==='landmark'&&window.CastelloSoglia?.open({
     onClose:()=>{sceneToMap();choose('building',it.id,true,false);}
   })){
     room=it;app.dataset.scena='ispezione';app.dataset.interno=it.id;
     jade.hide();stage.hidden=true;plate.hidden=true;return;
   }

   if(slug==='acqua'&&it.id==='salvage'&&window.RimessaAcqua?.open({
     onClose:()=>{sceneToMap();choose('building',it.id,true,false);}
   })){
     room=it;app.dataset.scena='ispezione';app.dataset.interno=it.id;
     jade.hide();stage.hidden=true;plate.hidden=true;return;
   }
   if(slug==='metallo'&&it.id==='locks'&&window.MetalloCaveau?.open({eco,onClose:()=>{sceneToMap();choose('building',it.id,true,false);},onUpdate:()=>{refreshEconomy();updateMarkers();}})){
     room=it;app.dataset.scena='ispezione';app.dataset.interno=it.id;jade.hide();stage.hidden=true;plate.hidden=true;return;
   }
   if(slug==='ombra'&&it.id==='locks'&&window.OmbraQuattroSuggelli?.open({eco,onClose:()=>{sceneToMap();choose('building',it.id,true,false);},onUpdate:()=>{refreshEconomy();updateMarkers();}})){
     room=it;app.dataset.scena='ispezione';app.dataset.interno=it.id;jade.hide();stage.hidden=true;plate.hidden=true;return;
   }
   if(slug==='acqua'&&it.id==='locks'&&window.CameraConchiglia?.open({
     eco,onClose:()=>{sceneToMap();choose('building',it.id,true,false);},
     onUpdate:()=>{refreshEconomy();updateMarkers();},
     reward:async i=>window.ConchigliaPremi.open(i,eco)
   })){
     room=it;app.dataset.scena='ispezione';app.dataset.interno=it.id;
     jade.hide();stage.hidden=true;plate.hidden=true;return;
   }
   if(slug==='acqua'&&it.id==='landmark'&&window.LoggiaMaree?.open({
     onClose:()=>{sceneToMap();choose('building',it.id,true,false);}
   })){
     room=it;app.dataset.scena='ispezione';app.dataset.interno=it.id;
     jade.hide();stage.hidden=true;plate.hidden=true;return;
   }
   if(slug==='luce'&&arenaStage()&&it.id==='locks'&&window.LuceQuattroPrismi){
     const openPrismi=()=>{
       const opts={wallet:lucePrismiWallet,eco,centralOnline:isLuceCentralOnline,
          onUpdate:()=>{refreshEconomy();updateMarkers();},
          onClose:()=>{sceneToMap();choose('building',it.id,true,false);}};
       if(!window.LuceQuattroPrismi.open(opts))return false;
       room=it;app.dataset.scena='ispezione';app.dataset.interno=it.id;
       jade.hide();stage.hidden=true;plate.hidden=true;return true;
     };
     if(openPrismi())return;
   }
   if(slug==='luce'&&it.id==='landmark'&&window.CasaSpecchiLuce){
     if(window.CasaSpecchiLuce.open({onClose:()=>{sceneToMap();choose('building',it.id,true,false);}})){
       jade.hide();stage.hidden=true;plate.hidden=true;return;
     }
   }
   if(slug==='ombra'&&it.id==='salvage'&&window.OmbraCustode?.open({onClose:()=>{sceneToMap();choose('building',it.id,true,false);}})){
     room=it;app.dataset.scena='ispezione';app.dataset.interno=it.id;
     jade.hide();stage.hidden=true;plate.hidden=true;return;
   }
   if(slug==='luce'&&it.id==='salvage'&&window.LuceScelte){
     if(!restored.has(it.id)&&!officinaStage?.staged&&!stageInspection()){say('Prima restaura la Sala delle Scelte.');return;}
     void window.LuceScelte.open({onClose:()=>{sceneToMap();choose('building',it.id,true,false);},onError:()=>say('Non riesco ad aprire la Sala delle Scelte. Riprova.')}).then(opened=>{
       if(!opened||!window.LuceScelte.opened)return;
       room=it;app.dataset.scena='ispezione';app.dataset.interno=it.id;
       jade.hide();stage.hidden=true;plate.hidden=true;
     });
     return;
   }
   if(it.role==='production'&&window.CampagnaCentrale?.open({
     slug,element:cfg.element,title:CityJade.name(slug,it.id,it.name),description:it.description,
     eco,onClose:()=>choose('building',it.id,true,false),onUpdate:()=>{refreshEconomy();updateMarkers();}
   }))return;
   if(it.role==='arena'&&wins.size!==9&&!officinaStage?.staged&&!stageInspection()){failure('locked');return;}
   // The native battle/settlement bridge remains the sole authority.
   if(arenaStage()&&it.role==='arena'&&window.CampagnaArena?.open({
     slug,element:cfg.element,accent:cfg.accent,title:it.name,boss:cfg.boss,tiers:arenaTiers,
     interior:it.interior,restoredInterior:it.restoredInterior,phaseControl:arenaPhaseControl,
     state:()=>({won:wonBoss,restored:wonBoss&&restored.has(it.id),wonCount:finalCityMap()||arenaStage()&&!window.__eclissiProgressionTrial?9:wins.size,arenaNotice}),
     available:id=>id==='boss'?!wonBoss&&(arenaStage()||wins.size===9)&&!!ponte?.active&&ponte.available('boss'):earnedArenaReady()&&ponte.available(id),
     challenge:id=>{if(id==='boss'){if(!wonBoss&&(arenaStage()||wins.size===9)&&ponte?.active&&ponte.available('boss'))ponte.challenge('boss');}else startEarnedArena(id);},
     close:()=>{sceneToMap();choose('building',it.id,true,false);}
   })){
     room=it;app.dataset.scena='ispezione';app.dataset.interno=it.id;
     jade.hide();stage.hidden=true;plate.hidden=true;return;
   }
   if(slug==='luce'&&arenaStage()&&it.role==='arena'&&window.LuceArena?.open({
     title:it.name,boss:cfg.boss,tiers:arenaTiers,phaseControl:arenaPhaseControl,
     state:()=>({won:wonBoss,restored:wonBoss&&restored.has(it.id),boss:!!ponte?.available('boss'),wonCount:finalCityMap()||arenaStage()&&!window.__eclissiProgressionTrial?9:wins.size,crossCity:!!ponte?.active,arenaNotice}),
     available:id=>id==='boss'?!wonBoss&&!!ponte?.active&&ponte.available('boss'):earnedArenaReady()&&ponte.available(id),
     challenge:id=>{if(id==='boss'){if(!wonBoss&&ponte?.active&&ponte.available('boss'))ponte.challenge('boss');}else startEarnedArena(id);},
     close:()=>{sceneToMap();choose('building',it.id,true,false);}
   })){
     room=it;app.dataset.scena='ispezione';app.dataset.interno=it.id;
     jade.hide();stage.hidden=true;plate.hidden=true;return;
   }
   if(it.role==='workshop'&&officinaStage?.staged){
     const opened=officinaStage.open({city:slug,label:CityJade.name(slug,it.id,it.name),onClose:()=>choose('building',it.id,true,false)});
     if(!opened)failure('invalid');
     return;
   }
   if(it.role==='shop'&&(restored.has(it.id)||officinaStage?.staged||stageInspection())){
     if(!ponte?.active){say('Per usare lo Shop, entra nel territorio dalla mappa del gioco.');return;}
     if(!window.openCampaignMarket){failure('invalid');return;}
     window.openCampaignMarket({city:slug,eco,label:CityJade.name(slug,it.id,it.name),onClose:()=>choose('building',it.id,true,false)});
     return;
   }
   room=it;arenaPreview=false;app.dataset.scena='ispezione';app.dataset.interno=it.id;
   jade.hide();stage.hidden=true;plate.hidden=true;inspection.hidden=false;
   view(it);renderRoom(true);
 }
 function returnFromRoom(){
   const it=room;sceneToMap();
   if(it)choose('building',it.id,true,false);
 }
 function locksSet(id){
   if(!trialLocks.has(id))trialLocks.set(id,new Set());
   return trialLocks.get(id);
 }
 const displayPrice=(price)=>price?price.credits+' crediti + '+price.energy+' energia':'';
 function buy(kind){
   const target=room;
   const perform=()=>{
    const r=eco.purchase(kind);
    if(!r.ok){failure(r.reason);return;}
    refreshEconomy();say(kind==='pack'?'Pacchetto registrato nel collaudo.':'Potenziamento registrato nel collaudo.');
   };
   if(window.__eclissiStageStorage!==true){perform();return;}
   confirmTerritoryTrialCost({id:'costo-acquisto-territorio',title:kind==='pack'?'Costo del pacchetto':'Costo del potenziamento',
    read:()=>{const p=eco.status().prices?.[kind];return p?[['Crediti '+cfg.element,p.credits],['Energia '+cfg.element,p.energy]]:null;},
    valid:()=>!!target&&room===target&&!inspection.hidden&&app.dataset.scena==='ispezione',perform});
 }
 function renderRoom(focusHeading=false){
   const it=room;if(!it)return;
   if(slug==='luce'&&it.id==='locks'&&document.querySelector('dialog[data-luce-prismi][open]'))return;
   if(it.role==='arena'&&window.CampagnaArena?.opened){window.CampagnaArena.refresh();return;}
   if(slug==='luce'&&it.role==='arena'&&window.LuceArena?.opened){window.LuceArena.refresh();return;}
   const isRestored=restored.has(it.id), now=eco.status();
   const cat=q('#categoria-ispezione'), title=q('#titolo-ispezione'), body=q('#testo-ispezione');
   text(cat, E.roles[it.role]+(isRestored?' · restaurato':repairable(it)?' · in rovina':''));
   text(title,it.name);text(body,it.description||'Ispezione del luogo sulla mappa.');
   roomControls={};insActions.replaceChildren();q('#produzione').hidden=it.role!=='salvage';
   if(it.role==='production'){
     text(body,now.level?'Il deposito dei Crediti si riempie da zero in quattro giorni. I Crediti del territorio si usano anche nella Cripta; l’Energia si accumula a parte.':'La ricostruzione porta la centrale al livello 1.');
     roomControls.levels=progressioneCentrale(now.level);
     roomControls.resources=bilancioCentrale();
     aggiornaBilancioCentrale(roomControls.resources,now);
     insActions.append(roomControls.levels,roomControls.resources);
     roomControls.up=button('Potenziamento',potenziaCentrale,{control:'potenzia-produzione'});
     insActions.append(roomControls.up);
     if(!finalCityMap()&&demo.consumeCost){roomControls.consume=button('Prova consumo · '+demo.consumeCost+' energia',()=>{
       const perform=()=>{const r=eco.consume(demo.consumeCost);if(!r.ok){failure(r.reason);return;}refreshEconomy();say('Consumo di '+demo.consumeCost+' energia registrato nel collaudo.');};
       if(window.__eclissiStageStorage!==true){perform();return;}
       confirmTerritoryTrialCost({id:'costo-consumo-territorio',title:'Costo del consumo di prova',
        read:()=>[['Energia '+cfg.element,demo.consumeCost]],valid:()=>room===it&&!inspection.hidden&&app.dataset.scena==='ispezione',perform});
     },{alt:true,control:'consuma'});insActions.append(roomControls.consume);}
   }
   if(it.role==='salvage'){
     text(body,(it.description?it.description+' ':'')+'Il deposito mostra la capienza del territorio. L’energia viene accreditata automaticamente; non c’è un ritiro manuale.');
   }
   if(it.role==='arena'&&arenaStage()){
    if(slug==='gravita'&&readArenaPhase()&&!wonBoss){
     text(cat,'Arena di '+cfg.element);text(title,it.name);
     text(body,!wonBoss?'Boss presente · duello non ancora disponibile.':!isRestored?'Boss sconfitto · ricostruisci l’Arena.':'Arena ricostruita · veduta di prova; rotazione e duelli non ancora disponibili.');
    }else restoredArenaActions(it,title,body,cat,isRestored);
    if(!finalCityMap()&&slug==='gravita'){
     const panel=inspection.querySelector(':scope > .arena-fasi-collaudo');
     if(!panel)window.ArenaCollaudo?.mount(inspection,{get:readArenaPhase,set:setArenaPhase,note:'Stato del collaudo di Nadir. Le sfide locali si aprono dopo il restauro.'});
    }
   }
   else if(it.role==='arena'){
     text(cat,ponte?.active?'Arena · Boss':'Arena · combattimento dimostrativo');
     text(title,cfg.boss.name.trim().toLocaleLowerCase('it')===cfg.boss.machine.trim().toLocaleLowerCase('it')?cfg.boss.name:cfg.boss.name+' / '+cfg.boss.machine);
     text(body,wonBoss?'Boss dimostrativo già sconfitto. I restauri del villaggio sono disponibili; non è una battaglia ufficiale.':'La simulazione sblocca i restauri e assegna '+demo.bossReward+' crediti locali di prova. Non è un combattimento del gioco.');
     if(ponte?.active){
      const available=ponte.available('boss');
      text(body,available?'La sfida usa la battaglia e i salvataggi del gioco.':(ponte.bossPending()?'Nucleo del Collasso è ancora in preparazione.':'Il boss non è ancora disponibile.'));
      insActions.append(button(wonBoss?'Riaffronta il boss':'Sfida il boss',()=>ponte.challenge('boss'),{disabled:!available,control:'sfida-boss'}));
     }else{
     const b=button(wonBoss?'Sconfitta già registrata':'Simula sconfitta del boss',()=>{
       if(wonBoss||wins.size!==9)return;
       const r=eco.credit(demo.bossReward);if(r?.ok===false){failure(r.reason);return;}
       wonBoss=true;refreshEconomy();renderRoom(true);say('Boss dimostrativo sconfitto. Restaurare ora è possibile.');
     },{disabled:wonBoss,control:'boss'});insActions.append(b);
     }
   }
   if(!finalCityMap()&&it.role==='locks'&&(isRestored||officinaStage?.staged)){
     const set=locksSet(it.id);
     text(body,(it.description?it.description+' ':'')+set.size+'/3 chiavi usate nel collaudo. Nessun premio è assegnato.');
     for(let i=1;i<=3;i++)insActions.append(button(set.has(i)?'Serratura '+i+' aperta':'Prova chiave '+i,()=>{
       if(set.has(i))return;set.add(i);renderRoom(true);say('Serratura '+i+' aperta. Nessuna ricompensa assegnata.');
     },{disabled:set.has(i),control:'chiave-'+i}));
   }
   if(it.role==='shop')text(body,officinaStage?.staged?'Nel collaudo il mercato è accessibile subito, e il restauro resta disponibile.':'Restaura lo Shop per sbloccare il mercato di '+cfg.element+'. Gli acquisti usano i crediti prodotti dalla centrale locale.');
   if(it.role==='workshop'){
     const kinds=[['machine','Potenzia macchina']];
     if(isRestored){
       text(body,(it.description?it.description+' ':'')+'Prezzi, inventario e spese appartengono solo al collaudo locale.');
       for(const [kind,label] of kinds){
         const price=displayPrice(now.prices?.[kind]);if(!price)continue;
         const b=button(label+' · '+price,()=>buy(kind),{control:'acquista-'+kind});
         roomControls[kind]=b;insActions.append(b);
       }
       const inventory=document.createElement('p');inventory.id='inventario-prova';inventory.className='inventario-prova';inventory.setAttribute('aria-live','off');insActions.append(inventory);roomControls.inventory=inventory;
     }else{
       text(body,(it.description?it.description+' ':'')+'Restaurare questo edificio sblocca le operazioni di prova.');
     }
   }
   const back=button('Torna al villaggio',returnFromRoom,{alt:true,control:'torna'});
   if(window.__eclissiStageStorage===true&&window.parent!==window){
    const top=inspection.querySelector('.eclissi-city-room-head')||inspection.appendChild(Object.assign(document.createElement('header'),{className:'eclissi-city-room-head'}));
    const head=document.createElement('strong');head.dataset.cittaRoomTitle='';head.textContent=CityJade.name(slug,it.id,it.name);
    back.dataset.cittaRoomBack='';back.setAttribute('aria-label','Torna al villaggio');back.innerHTML="<svg viewBox=\"0 0 32 32\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4\"/></svg>";top.replaceChildren(back,head);
   }else insActions.append(back);
   refreshEconomy(now);
   if(focusHeading)title.focus({preventScroll:true});
 }
 function refreshEconomy(status=eco?.status()){
   if(!status)return;
   text(money,eco.crypt.balance());text(supply,eco.crypt.resource()+'/'+status.capacity);
   if(chosen?.type==='building'&&!plate.hidden)aggiornaBilancioCentrale(q('.risorse-centrale',actions),status);
   aggiornaBilancioCentrale(roomControls.resources,status);
   if(app.dataset.livello!==String(status.level)){
     app.dataset.livello=String(status.level);
     for(const record of buildings.values())if(record.item.role==='production'&&record.item.volume)buildingImage(record);
   }
   if(q('#produzione').hidden===false){
     text(q('#livello-produzione'),'Livello '+status.level+'/3');
     text(q('#energia-produzione'),eco.crypt.resource()+'/'+status.capacity);
     text(q('#ritmo-produzione'),status.level?creditoOrario(status.creditsPerMinute*60)+' crediti centrale/ora · '+status.energyPerMinute+' energia/min':'Inattiva');
   }
   if(roomControls.levels){
     for(const [index,item] of [...roomControls.levels.children].entries()){
       item.dataset.raggiunto=String(index+1<=status.level);
       if(index+1===status.level)item.setAttribute('aria-current','step');
       else item.removeAttribute('aria-current');
     }
   }
   if(roomControls.up){
     roomControls.up.hidden=status.level>0&&status.nextUpgrade===null;
     roomControls.up.disabled=!status.level||status.nextUpgrade===null;
     text(roomControls.up,!status.level?'Potenziamenti inattivi':status.nextUpgrade===null?'Livello 3 raggiunto':'Livello '+(status.level+1)+' · '+status.nextUpgrade+' crediti');
   }
   if(roomControls.consume)roomControls.consume.disabled=!status.level;
   for(const kind of ['card','machine'])if(roomControls[kind])roomControls[kind].disabled=!!status.inventory?.[kind];
   if(roomControls.inventory){
     const i=status.inventory||{};
     text(roomControls.inventory,'Collaudo: '+(i.pack||0)+' pacchetti, '+(i.card||0)+' potenziamenti carta, '+(i.machine||0)+' potenziamenti macchina.');
   }
 }
 q('#apri-sfidanti').addEventListener('click',()=>{if(!register.open)register.showModal();});
 stage.addEventListener('click',e=>{if(!e.target.closest('button'))unchoose();});
 document.addEventListener('keydown',e=>{
   if(e.key!=='Escape'||register.open||e.defaultPrevented)return;
   if(room){e.preventDefault();returnFromRoom();}
   else if(chosen){e.preventDefault();unchoose(true);}
 });
 window.addEventListener('eclissi:territory-shop-level',e=>{if(cfg&&eco&&e.detail?.city===slug){const shop=[...buildings.values()].find(x=>x.item.role==='shop');if(shop)buildingImage(shop);}});
 window.addEventListener('resize',updateLayout,{passive:true});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){refreshEconomy();updateLayout();}});
 if(typeof ResizeObserver==='function')new ResizeObserver(updateLayout).observe(stage);
 async function boot(){
   try{
     slug=new URL(location.href).searchParams.get('c')||'';
     if(!slugOk.test(slug)){showState('Territorio non disponibile','Torna alla mappa e seleziona un villaggio.');return;}
     const request=new URL('./citta/'+slug+'/city.json',location.href);
     const response=await fetch(request,{credentials:'same-origin'});
     if(!response.ok)throw Error('Configurazione non disponibile');
     cfg=readConfig(await response.json(),response.url||request.href,slug);
     if(slug==='luce'&&window.__eclissiStageStorage===true){
       const geometry={"landmark":[25.9,29.3,28.7,10.95],"production":[78.45,34.77,20.8,11.58],"workshop":[22,42.4,29.2,9.6],"locks":[78.7,49.05,20.9,7.27],"shop":[15.85,54.35,22.95,6.82],"salvage":[81.4,66.55,28.7,8.59],"arena":[26,80,48.65,19.04]}, peopleLayout={"1":[43.4,90.23,0.99],"2":[57.9,83.15,0.95],"3":[58.1,76.1,0.9],"4":[57.8,69.78,0.86],"5":[42,61.49,0.82],"6":[53,53.35,0.78],"7":[43.1,46,0.74],"8":[57.2,38.17,0.71],"9":[48.45,30.23,0.67]};
       cfg={...cfg,background:new URL('./luce-terreno-valle-finale.webp',location.href).href,wideBackground:new URL('./luce-terreno-crinale-r160.webp',location.href).href,landmarks:cfg.landmarks.map(item=>{
         const rev={"shop":[16,54.3,24.3,8.76],"locks":[78.35,49.05,21.8,10.52],"salvage":[81.4,66.55,27.1,9.42]};
         const fondazioni={locks:[80.2,50.55,21.9,8.4],salvage:[83.4,69.15,23.1,8.45]};
         const setting=fondazioni[item.id]||rev[item.id]||geometry[item.id];if(!setting)return item;
         const [x,y,w,h]=setting;
         if(fondazioni[item.id]&&item.volume){
           const states=Object.fromEntries(Object.entries(item.volume.states).map(([key,parts])=>[key,parts.map((p,i)=>({...p,z:i===0?.34:.12}))]));
           return {...item,x,y,w,h,volume:{...item.volume,states}};
         }
         return {...item,x,y,w,h};
       }),opponents:cfg.opponents.map(item=>{
         const setting=peopleLayout[item.id];if(!setting)return item;
         const [x,y,depth]=setting;return {...item,x,y,depth};
       })};
     }
     const ex=cfg.demo||{};
     demo={encounterReward:nonnegative(ex.encounterReward,0),bossReward:nonnegative(ex.bossReward,350),restoreCost:nonnegative(ex.restoreCost,50),consumeCost:nonnegative(ex.consumeCost,5)};
     if(!globalThis.CampagnaEconomia?.create)throw Error('Motore economico mancante');
     eco=CampagnaEconomia.create(cfg.element,{persist:!!ponte?.active});creditLocalCampaign();
     for(const it of cfg.landmarks){
       if((it.role==='production'&&eco.status().level)||(it.role==='shop'&&eco.market.isRestored())||(officinaStage?.staged&&it.role==='workshop'&&eco.workshop.isRestored())||(arenaStage()&&it.role==='arena'&&eco.market.isStageArenaRestored?.())||(finalCityMap()&&eco.auxiliaryBuildings?.isRestored(it.id)))restored.add(it.id);
     }
     syncArenaPhase();
     await imageReady(backdrop,cfg.background);
     if(slug==='terra'&&window.__eclissiStageStorage===true&&cfg.exteriorRevision!=='R180-earth-native-v1'){
       // Authored transparent rocky buttress directly below the existing timber
       // terrace. Original slate/copper rock, bridge, stairway and all volumes stay fixed.
       const support=document.createElement('img');support.id='terra-foundation-r112';support.alt='';support.draggable=false;support.setAttribute('aria-hidden','true');
       Object.assign(support.style,{position:'absolute',left:'1.4%',top:'66.2%',width:'32.4%',height:'auto',zIndex:'1',pointerEvents:'none',maskImage:'linear-gradient(to bottom, #000 0%, #000 90%, transparent 100%)'});
       support.onerror=()=>support.remove();support.src=new URL('./citta/terra/art/fondazione-r112.webp',location.href).href;stage.insertBefore(support,layer);
     }
     if(slug==='luce'&&arenaStage()){
       const names=['letto-naturale','facciata-restaurata','facciata-danneggiata'];
       try{
         const layerArt=await Promise.all(names.map(async name=>{
           const img=new Image();img.className='arena-luce-'+name;img.alt='';img.draggable=false;
           // R160 stage: the arena steps are authored into the same unified terrain.
           await imageReady(img,name==='letto-naturale'&&window.__eclissiStageStorage===true?cfg.background:new URL('./arena-luce/'+name+'.webp',location.href).href);return img;
         }));
         layerArt[0].setAttribute('aria-hidden','true');stage.insertBefore(layerArt[0],layer);
         const building=document.createElement('span');building.className='arena-luce-facciata';
         building.setAttribute('aria-hidden','true');
         building.append(...layerArt.slice(1));layer.prepend(building);
         cfg={...cfg,landmarks:cfg.landmarks.map(x=>x.id==='arena'?{...x,x:27.6,y:80.1,w:53.8,h:20.3,volume:null}:x)};
         app.dataset.arenaNelTerreno='true';
       }catch(e){console.warn('Tavola Arena di Luce:',e.message);}
     }
     if(cfg.foreground){
       const foreground=q('#occlusione-primo-piano');
       await imageReady(foreground,cfg.foreground);
       foreground.hidden=false;
     }

     const ratio=clamp(backdrop.naturalWidth/backdrop.naturalHeight,.40,1.42);
     app.style.setProperty('--larghezza-tavola',(ratio*100).toFixed(4)+'dvh');
     if(typeof cfg.accent==='string'&&/^#[a-f0-9]{3}(?:[a-f0-9]{3})?$/i.test(cfg.accent))app.style.setProperty('--accento',cfg.accent);
     app.dataset.citta=cfg.id;app.toggleAttribute('data-ombra-r238',cfg.id==='ombra'&&['R238-ombra-common-plane','R240-ombra-isolated-volumes'].includes(cfg.exteriorRevision));document.title=cfg.name+' · Campagna 2040';text(q('#nome-citta'),cfg.name);text(q('#elemento'),cfg.element);
     updateAmbient();mountBuildings();if(!finalCityMap())mountPeople();sceneToMap();updateMarkers();refreshEconomy();
     q('#stato').hidden=true;q('#saldo').hidden=false;q('#apri-sfidanti').hidden=finalCityMap();
     if(finalCityMap()){q('#apri-sfidanti').remove();register.remove();}
     clearInterval(tickTimer);tickTimer=setInterval(()=>{if(!document.hidden)refreshEconomy();},1300);
   }catch(e){console.warn('Territorio 2040:',e.message);showState('Territorio non disponibile','Manca una tavola o un dato del territorio. Torna alla mappa della Home.');}
 }
 ponte?.subscribe(snapshot=>{
   if(slug==='luce')earnedLuceStars=snapshot.stars||{};
   wins.clear();for(const id of snapshot.won)wins.add(id);
   actualBoss=snapshot.bossDefeated;wonBoss=actualBoss;creditLocalCampaign();syncArenaPhase();
   if(!cfg||buildings.size===0)return;
   updateMarkers();if(chosen)renderPopover();if(room)renderRoom(true);
 });
 boot();
})();

