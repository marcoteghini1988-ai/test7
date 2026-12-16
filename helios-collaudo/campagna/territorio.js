(() => {
 'use strict';
 const q=(s,p=document)=>p.querySelector(s), app=q('#app'), stage=q('#stage'), backdrop=q('#sfondo'), ambient=q('#sfondo-largo');
 const layer=q('#strutture'), foes=q('#personaggi'), plate=q('#azioni-pannello'), actions=q('#azioni');
 const inspection=q('#ispezione'), insActions=q('#comandi-ispezione'), register=q('#registro'), roster=q('#lista-sfidanti');
 const note=q('#notifica'), money=q('#crediti'), supply=q('#energia'), progress=q('#totale-sfide');
 const wide=matchMedia('(min-aspect-ratio: 9/10)');
 const E={roles:{production:'Produzione locale',workshop:'Officina',shop:'Emendatore e pacchetti',locks:'Serrature',arena:'Arena',salvage:'Deposito',landmark:'Luogo del villaggio'},
   reasons:{inactive:'Attiva prima la produzione locale.',max:'La produzione è già al livello massimo.',credits:'Non ci sono abbastanza crediti locali.',energy:'Energia locale insufficiente.',invalid:'Azione non disponibile in questa prova.',owned:'Azione già completata.',locked:'Servono nove vittorie distinte.'}};
 const repairable=it=>it.role!=='landmark'||it.restorable===true||!!it.restoredArt;
 const text=(node,value)=>{const s=String(value??'');if(node.textContent!==s)node.textContent=s;};
 const pick=(a,b)=>a!==undefined&&a!==null?a:b;
 const nonnegative=(v,f)=>Number.isSafeInteger(v)&&v>=0?v:f;
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const coords=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&x<=100&&y>=0&&y<=100;
 const slugOk=/^[a-z][a-z0-9-]{0,40}$/;
 let cfg, eco, slug, demo, chosen=null, room=null, lastFocus=null, noticeTimer=0, layerBounds={w:1,h:1};
 const wins=new Set(), restored=new Set(), trialLocks=new Map();
 let wonBoss=false;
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
 function failure(reason){say(E.reasons[reason]||'Azione non disponibile in questa prova.');}
 function showState(title,line){
   app.dataset.scena='caricamento';q('#stato').hidden=false;text(q('#stato h2'),title);text(q('#stato-testo'),line);
   stage.hidden=true;plate.hidden=true;inspection.hidden=true;
 }
 function urlOf(path,base){
   if(typeof path!=='string'||!path.trim())return '';
   const u=new URL(path,base);
   return u.origin===location.origin&&(u.protocol==='https:'||u.protocol==='http:')?u.href:'';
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
     const lm={...x,role,art:urlOf(x.art,base),restoredArt:urlOf(x.restoredArt,base),interior:urlOf(x.interior,base)};
     keys.add(lm.id);return lm;
   });
   const opponents=data.opponents.map((x,idx)=>{
     if(!x||!faqReady(x.name)||!coords(x.x,x.y))throw Error('Posizione sfidante incompleta');
     return {...x,id:idx+1,portrait:urlOf(x.portrait,base),art:urlOf(x.art,base)};
   });
   if(!landmarks.some(x=>x.role==='arena')||!landmarks.some(x=>x.role==='production'))throw Error('Manca un ruolo richiesto');
   const background=urlOf(data.background,base);
   if(!background)throw Error('Tavola non disponibile');
   return {...data,landmarks,opponents,background,wideBackground:urlOf(data.wideBackground,base)};
 }
 async function imageReady(node,url){
   node.src=url;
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
   const useWide=wide.matches&&!!cfg.wideBackground, url=useWide?cfg.wideBackground:cfg.background;
   if(ambient.dataset.url!==url){
     ambient.dataset.url=url;
     ambient.onerror=()=>{if(ambient.getAttribute('src')!==cfg.background){ambient.onerror=null;ambient.dataset.url=cfg.background;ambient.src=cfg.background;app.dataset.pianoLargo='false';}};
     ambient.src=url;
   }
   app.dataset.pianoLargo=String(useWide&&ambient.getAttribute('src')===cfg.wideBackground);
 }
 wide.addEventListener('change',updateAmbient);
 function stageSize(){
   if(stage.hidden)return;
   const r=stage.getBoundingClientRect();
   layerBounds={w:Math.max(1,r.width),h:Math.max(1,r.height)};
   stage.dataset.sembraLargo=String(r.width+42<window.innerWidth);
   stage.style.setProperty('--tavola-w',r.width+'px');stage.style.setProperty('--tavola-h',r.height+'px');
   for(const {item,node} of buildings.values()){
     const box=node.getBoundingClientRect();
     node.style.setProperty('--taglio-x',-(box.left-r.left)+'px');node.style.setProperty('--taglio-y',-(box.top-r.top)+'px');
   }
 }
 function updateLayout(){
   cancelAnimationFrame(layoutRaf);
   layoutRaf=requestAnimationFrame(()=>{
     stageSize();
     if(!inspection.hidden&&room) cropView(room);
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
 function buildingImage(record){
   const {item,node,art,lift}=record, ok=restored.has(item.id), src=(ok&&item.restoredArt)||item.art;
   node.dataset.stato=ok?'restaurato':repairable(item)?'rovina':'presente';
   if(src&&art.getAttribute('src')!==src){art.hidden=false;lift.hidden=true;art.src=src;}
   if(!src){art.hidden=true;lift.hidden=false;}
 }
 function mountBuildings(){
   for(const it of cfg.landmarks){
     const n=button('',e=>choose('building',it.id,e.detail===0,true));n.className='edificio';n.dataset.edificio=it.id;n.dataset.ruolo=it.role;
     n.setAttribute('aria-pressed','false');n.setAttribute('aria-label',it.name);n.title=it.name;place(n,it,true);
     const f=document.createElement('img');f.alt='';f.className='edificio-foto';f.draggable=false;
     const lift=document.createElement('span');lift.className='edificio-rilievo';const photo=document.createElement('img');photo.alt='';photo.draggable=false;photo.src=cfg.background;lift.append(photo);
     f.addEventListener('error',()=>{f.hidden=true;lift.hidden=false;});
     n.append(f,lift);layer.append(n);
     const record={item:it,node:n,art:f,lift};
     buildings.set(it.id,record);buildingImage(record);
   }
 }
 function mountPeople(){
   for(const it of cfg.opponents){
     const n=button('',e=>choose('guard',it.id,e.detail===0,true));n.className='persona';n.dataset.incontro=it.id;
     n.title=it.name;n.setAttribute('aria-label','Incontro '+it.id+': '+it.name);n.setAttribute('aria-pressed','false');place(n,it);
     if(it.art){const f=document.createElement('img');f.alt='';f.className='persona-immagine';f.src=it.art;n.append(f);f.onerror=()=>f.remove();}
     const s=document.createElement('span');s.className='stemma';s.setAttribute('aria-hidden','true');
     const badge=icon('sfida');const rank=document.createElement('span');rank.textContent=it.id;s.append(badge,rank);n.append(s);
     foes.append(n);people.set(it.id,{item:it,node:n,badge});
     const li=document.createElement('li');
     const row=button('',()=>{register.close();choose('guard',it.id,true,false);},{alt:true});
     if(it.portrait){const p=document.createElement('img');p.alt='';p.src=it.portrait;row.append(p);p.onerror=()=>p.remove();}
     const title=document.createElement('span');title.textContent=it.id+'. '+it.name;
     const state=document.createElement('small');row.append(title,state);
     li.append(row);roster.append(li);rosterRows.set(it.id,state);
   }
 }
 function updateMarkers(){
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
 function restoreBuilding(it){
   if(!wonBoss){failure('locked');return false;}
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
   restored.add(it.id);updateMarkers();refreshEconomy();
   say(it.name+' restaurato.'+(it.role==='production'?' Produzione locale attiva.':''));
   return true;
 }
 function sceneToMap(){
   inspection.hidden=true;room=null;roomControls={};
   stage.hidden=false;app.dataset.scena='citta';delete app.dataset.interno;
   q('#guida').hidden=false;updateLayout();
 }
 function unchoose(returnFocus=false){
   const target=lastFocus;chosen=null;plate.hidden=true;lastFocus=null;
   q('#guida').hidden=stage.hidden;updateMarkers();
   if(returnFocus&&target?.isConnected&&!stage.hidden)target.focus({preventScroll:true});
 }
 function choose(type,id,kbd=false,toggle=false){
   if(app.dataset.scena!=='citta')return;
   const m=type==='building'?buildings:people, rec=m.get(id);if(!rec)return;
   if(toggle&&chosen&&chosen.type===type&&chosen.id===id){unchoose(kbd);return;}
   chosen={type,id};lastFocus=rec.node;plate.hidden=false;q('#guida').hidden=true;
   renderPopover();
   if(kbd)q('#titolo-azioni').focus({preventScroll:true});
 }
 function renderPopover(){
   if(!chosen)return;
   actions.replaceChildren();
   const caption=q('#categoria-azioni'), title=q('#titolo-azioni'), desc=q('#descrizione-azioni');
   if(chosen.type==='guard'){
     const p=people.get(chosen.id).item, done=wins.has(p.id);
     text(caption,done?'Sfidante · vittoria registrata':'Incontro di collaudo · '+p.id+'/9');
     text(title,p.name);text(desc,p.description||'La vittoria è dimostrativa, non un combattimento del gioco.');
     actions.append(button(done?'Vittoria già registrata':'Simula vittoria',()=>{
       if(wins.has(p.id))return;
       if(demo.encounterReward)eco.credit(demo.encounterReward);
       wins.add(p.id);updateMarkers();renderPopover();refreshEconomy();
       say(wins.size===9?'Nove vittorie distinte: l’Arena è aperta.':'Vittoria registrata per '+p.name+'.');
       q('#titolo-azioni').focus({preventScroll:true});
     },{disabled:done,control:'vittoria'}));
   }else{
     const it=buildings.get(chosen.id).item, done=restored.has(it.id), arena=it.role==='arena', open=!arena||wins.size===9;
     text(caption,done?'Restaurato · '+E.roles[it.role]:E.roles[it.role]+(repairable(it)?' · in rovina':''));
     text(title,it.name);
     const stato=arena&&!open?'Arena chiusa: servono nove vittorie distinte ('+wins.size+'/9).':
                 !done&&!wonBoss&&repairable(it)?'Restauro dopo il boss dimostrativo.':'';
     text(desc,stato||it.description||'Edificio del villaggio.');
     if(arena&&open){actions.append(button('Entra nell’Arena',()=>inspect(it),{control:'ispeziona'}));}
     else if(!arena){actions.append(button('Ispeziona',()=>inspect(it),{control:'ispeziona'}));}
     if(!done&&wonBoss&&repairable(it)){
       const label='Restaura'+(demo.restoreCost?' · '+demo.restoreCost+' crediti':'');
       actions.append(button(label,()=>{if(restoreBuilding(it)){renderPopover();q('#titolo-azioni').focus({preventScroll:true});}},{control:'restaura'}));
     }
   }
   actions.append(button('Chiudi',()=>unchoose(true),{alt:true,control:'chiudi'}));
   updateMarkers();updateLayout();
 }
 function cropView(it){
   if(!it)return;
   const r=app.getBoundingClientRect(), rendering=q('#ritaglio-ispezione');
   const scale=Math.max(r.width/layerBounds.w,r.height/layerBounds.h)*clamp(34/it.w,1.12,2.52);
   const w=layerBounds.w*scale,h=layerBounds.h*scale;
   rendering.style.setProperty('--taglio-w',w.toFixed(2)+'px');rendering.style.setProperty('--taglio-h',h.toFixed(2)+'px');
   const y=it.y-it.h*.55;
   const dx=clamp(r.width*.5-it.x*w/100,r.width-w,0),dy=clamp(r.height*.43-y*h/100,r.height-h,0);
   rendering.style.setProperty('--taglio-ispx',dx.toFixed(2)+'px');
   rendering.style.setProperty('--taglio-ispy',dy.toFixed(2)+'px');
   inspection.style.setProperty('--figura-x',(dx+(it.x-it.w/2)*w/100).toFixed(2)+'px');
   inspection.style.setProperty('--figura-y',(dy+(it.y-it.h)*h/100).toFixed(2)+'px');
   inspection.style.setProperty('--figura-w',(it.w*w/100).toFixed(2)+'px');
   inspection.style.setProperty('--figura-h',(it.h*h/100).toFixed(2)+'px');
 }
 function view(it){
   const pic=q('#foto-ispezione'), crop=q('#ritaglio-ispezione'), cropPhoto=q('img',crop);
   const src=it.interior||(restored.has(it.id)&&it.restoredArt)||it.art;
   const mode=it.interior?'interno':src?'figura':'cartografia';
   if(cropPhoto.getAttribute('src')!==cfg.background)cropPhoto.src=cfg.background;
   function actual(m){
     inspection.dataset.modalita=m;
     crop.hidden=m==='interno';
     text(q('#firma-ispezione'),m==='interno'?'Vista interna':m==='figura'?'Rilievo del luogo':'Ispezione dalla mappa');
   }
   if(src){
     pic.hidden=false;pic.onload=()=>{if(room===it)actual(mode);};
     pic.onerror=()=>{if(room===it)actual('cartografia');};
     actual('cartografia');pic.src=src;
     if(pic.complete&&pic.naturalWidth)actual(mode);
   }else{pic.hidden=true;actual('cartografia');}
   cropView(it);
 }
 function inspect(it){
   if(it.role==='arena'&&wins.size!==9){failure('locked');return;}
   stageSize();
   room=it;app.dataset.scena='ispezione';app.dataset.interno=it.id;
   stage.hidden=true;plate.hidden=true;inspection.hidden=false;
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
   const r=eco.purchase(kind);
   if(!r.ok){failure(r.reason);return;}
   refreshEconomy();say(kind==='pack'?'Pacchetto registrato nel collaudo.':'Potenziamento registrato nel collaudo.');
 }
 function renderRoom(focusHeading=false){
   const it=room;if(!it)return;
   const isRestored=restored.has(it.id), now=eco.status();
   const cat=q('#categoria-ispezione'), title=q('#titolo-ispezione'), body=q('#testo-ispezione');
   text(cat, E.roles[it.role]+(isRestored?' · restaurato':repairable(it)?' · in rovina':''));
   text(title,it.name);text(body,it.description||'Ispezione del luogo sulla mappa.');
   roomControls={};insActions.replaceChildren();q('#produzione').hidden=!['production','salvage'].includes(it.role);
   if(it.role==='production'){
     text(body,now.level?'Energia e crediti del territorio si accumulano automaticamente. Al raggiungimento del limite, l’energia si ferma.':'Prima del restauro, il livello è 0 e la produzione è inattiva.');
     roomControls.up=button('Potenziamento',()=>{
       const r=eco.upgrade();if(!r.ok){failure(r.reason);return;}refreshEconomy();say('Produzione al livello '+eco.status().level+'.');
     },{control:'potenzia-produzione'});insActions.append(roomControls.up);
     if(demo.consumeCost){roomControls.consume=button('Prova consumo · '+demo.consumeCost+' energia',()=>{
       const r=eco.consume(demo.consumeCost);if(!r.ok){failure(r.reason);return;}refreshEconomy();say('Consumo di '+demo.consumeCost+' energia registrato nel collaudo.');
     },{alt:true,control:'consuma'});insActions.append(roomControls.consume);}
   }
   if(it.role==='salvage'){
     text(body,(it.description?it.description+' ':'')+'Il deposito mostra la capienza del territorio. L’energia viene accreditata automaticamente; non c’è un ritiro manuale.');
   }
   if(it.role==='arena'){
     text(cat,'Arena · combattimento dimostrativo');
     text(title,cfg.boss.name+' / '+cfg.boss.machine);
     text(body,wonBoss?'Boss dimostrativo già sconfitto. I restauri del villaggio sono disponibili; non è una battaglia ufficiale.':'La simulazione sblocca i restauri e assegna '+demo.bossReward+' crediti locali di prova. Non è un combattimento del gioco.');
     const b=button(wonBoss?'Sconfitta già registrata':'Simula sconfitta del boss',()=>{
       if(wonBoss||wins.size!==9)return;
       const r=eco.credit(demo.bossReward);if(r?.ok===false){failure(r.reason);return;}
       wonBoss=true;refreshEconomy();renderRoom(true);say('Boss dimostrativo sconfitto. Restaurare ora è possibile.');
     },{disabled:wonBoss,control:'boss'});insActions.append(b);
   }
   if(it.role==='locks'&&isRestored){
     const set=locksSet(it.id);
     text(body,(it.description?it.description+' ':'')+set.size+'/3 chiavi usate nel collaudo. Nessun premio è assegnato.');
     for(let i=1;i<=3;i++)insActions.append(button(set.has(i)?'Serratura '+i+' aperta':'Prova chiave '+i,()=>{
       if(set.has(i))return;set.add(i);renderRoom(true);say('Serratura '+i+' aperta. Nessuna ricompensa assegnata.');
     },{disabled:set.has(i),control:'chiave-'+i}));
   }
   if(it.role==='workshop'||it.role==='shop'){
     const kinds=it.role==='workshop'?[['machine','Potenzia macchina']]:[['pack','Pacchetto'],['card','Potenzia carta']];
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
   insActions.append(button('Torna al villaggio',returnFromRoom,{alt:true,control:'torna'}));
   refreshEconomy(now);
   if(focusHeading)title.focus({preventScroll:true});
 }
 function refreshEconomy(status=eco?.status()){
   if(!status)return;
   text(money,status.credits);text(supply,status.energy+'/'+status.capacity);
   app.dataset.livello=String(status.level);
   if(q('#produzione').hidden===false){
     text(q('#livello-produzione'),'Livello '+status.level+'/3');
     text(q('#energia-produzione'),status.energy+'/'+status.capacity);
     text(q('#ritmo-produzione'),status.level?status.creditsPerMinute+' crediti · '+status.energyPerMinute+' energia/min':'Inattiva');
   }
   if(roomControls.up){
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
     const ex=cfg.demo||{};
     demo={encounterReward:nonnegative(ex.encounterReward,0),bossReward:nonnegative(ex.bossReward,350),restoreCost:nonnegative(ex.restoreCost,50),consumeCost:nonnegative(ex.consumeCost,5)};
     if(!globalThis.CampagnaEconomia?.create)throw Error('Motore economico mancante');
     eco=CampagnaEconomia.create(cfg.element);
     await imageReady(backdrop,cfg.background);
     const ratio=clamp(backdrop.naturalWidth/backdrop.naturalHeight,.40,1.42);
     app.style.setProperty('--larghezza-tavola',(ratio*100).toFixed(4)+'dvh');
     if(typeof cfg.accent==='string'&&/^#[a-f0-9]{3}(?:[a-f0-9]{3})?$/i.test(cfg.accent))app.style.setProperty('--accento',cfg.accent);
     app.dataset.citta=cfg.id;document.title=cfg.name+' · Campagna 2040';text(q('#nome-citta'),cfg.name);text(q('#elemento'),cfg.element);
     updateAmbient();mountBuildings();mountPeople();sceneToMap();updateMarkers();refreshEconomy();
     q('#stato').hidden=true;q('#saldo').hidden=false;q('#apri-sfidanti').hidden=false;
     clearInterval(tickTimer);tickTimer=setInterval(()=>{if(!document.hidden)refreshEconomy();},1300);
   }catch(e){console.warn('Territorio 2040:',e.message);showState('Territorio non disponibile','Manca una tavola o un dato del territorio. Torna alla mappa della Home.');}
 }
 boot();
})();
