(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const base=new URL('./',document.currentScript.src),root=document.querySelector('#app');
if(!root)return;
const statusKey='eclissi.collaudo.voltera-residenti.v1.';
const rooms=[
 ['serrature','.f1-room[open]',null,.74,.68,.18,'Nives','Tecnica delle serrature',
  'Se il frammento non combacia, non forzarlo. Ogni alloggio ha una sua misura.','verifica un frammento'],
 ['decisioni','.fd-room[open]','.fd-world',.481,.636,.215,'Tecnico di recupero','Stanza delle decisioni',
  'Registro ogni traccia prima di riporla. I tre bauli si aprono con l’aiuto degli amici. Le lettere che trovi servono per la botola.','riordina i registri'],
 ['arena','.fa-room[open][data-fase=aperta]',null,.28,.61,.082,'Lena','Addetta alla pista',
  'Controllo che la pista scarichi a terra. Dopo il restauro puoi scorrere tra le tre sfide e scegliere da dove iniziare.','controlla la pista'],
];
const active=new Map();
const el=(doc,tag,className,value)=>{const a=doc.createElement(tag);a.className=className;if(value)a.textContent=value;return a;};
const frameSelector='iframe';
const abs=name=>new URL(name,base).href;
function modeSeen(id){try{return localStorage.getItem(statusKey+id)==='1';}catch{return false;}}
function markSeen(id){try{localStorage.setItem(statusKey+id,'1');}catch{}}
function link(doc){
 if(!doc.head||doc.querySelector('[data-vt-residents-css]'))return;
 const s=doc.createElement('link');s.rel='stylesheet';s.href=abs('scene.css');s.dataset.vtResidentsCss='1';doc.head.append(s);
}
// Voltèra: station belongs to one native scene; motion stays at the workbench.
const stationsFixed={
 'serrature':{layout:[.69,.67,.193],post:[.25,-.85,.85],visible:d=>d.getAttribute('data-stanza')==='centro'&&!d.querySelector('.f1-world[data-sala=centro][data-fase=apertura],.f1-world[data-sala=centro][data-fase=salita]'),anchor:d=>d.querySelector('.f1-world[data-sala=centro] .f1-plate'),pan:'.f1-stage'},
 'decisioni':{layout:[.44,.635,.217],post:[.235,-.67,.67],visible:d=>!d.querySelector('.fd-panel:not([hidden])'),anchor:d=>d.querySelector('.fd-world')},
 'shop':{layout:[.275,.82,.22],post:[.20,-.81,.81],visible:d=>!!d.querySelector('.market-room[data-page=""] .market-walk[data-stop=packs]'),anchor:d=>d.querySelector('.market-walk'),pan:'.market-walk'},
 'arena':{layout:[.86,.74,.094],post:[.24,-.60,.60],visible:d=>d.getAttribute('data-opponent')==='9'&&d.getAttribute('data-fase')==='aperta'&&!d.querySelector('.fa-rules:not([hidden])'),anchor:d=>d.querySelector('.fa-panorama'),pan:'.fa-panorama'},
};
function contactFor(id,wrap,host,doc,character,work){
 const config=stationsFixed[id];if(!config)return;
 const station=el(doc,'div','vt-work-station');station.setAttribute('aria-hidden','true');
 const prop=el(doc,'img','');prop.alt='';prop.src=abs('arte/postazione-'+id+'.webp');station.append(prop);
 wrap.dataset.operator=id;wrap.append(station);
 const body=work.cloneNode();body.className='vt-work-body';const upper=work.cloneNode();upper.className='vt-work-upper';character.append(body,upper);
 let observer,drag=false,start=0,pointer=null,timer;
 const frame=doc.defaultView;
 function visibility(){
  const show=config.visible(host)&&!drag;
  if(show===wrap.hidden)wrap.hidden=!show;
 }
 function watch(layout){
  observer=new frame.MutationObserver(layout);
  observer.observe(host,{subtree:true,attributes:true,childList:true,attributeFilter:['data-stanza','data-opponent','data-fase','data-stop','data-page','hidden']});
  if(config.pan){
   host.addEventListener('pointerdown',down,true);
   host.addEventListener('pointermove',move,{passive:true,capture:true});
   host.addEventListener('pointerup',up,true);host.addEventListener('pointercancel',up,true);
  }
  function down(e){if(!e.isPrimary||!e.target.closest(config.pan))return;pointer=e.pointerId;start=e.clientX;}
  function move(e){if(pointer===e.pointerId&&Math.abs(start-e.clientX)>12){drag=true;visibility();}}
  function up(e){if(pointer!==e.pointerId)return;pointer=null;if(!drag)return;
   frame.clearTimeout(timer);timer=frame.setTimeout(()=>{drag=false;layout();},410);
  }
  observersClean=()=>{host.removeEventListener('pointerdown',down,true);host.removeEventListener('pointermove',move,true);host.removeEventListener('pointerup',up,true);host.removeEventListener('pointercancel',up,true);};
 }
 let observersClean=()=>{};
 return {layout:config.layout,anchor:()=>config.anchor(host),visibility,watch,size(h){
  const [x,y,scale]=config.post;
  wrap.style.setProperty('--tool-h',h*scale+'px');
  wrap.style.setProperty('--station-x',h*x+'px');
  wrap.style.setProperty('--station-y',h*y+'px');
 },clean(){observer?.disconnect();observersClean();frame.clearTimeout(timer);}};
}

function setUp(host,doc,conf){
 const [id,,anchor,fx,fy,targetHeight,name,role,message,work]=conf;
 if(!doc.body||host.querySelector(':scope > .vt-resident-layer'))return null;
 link(doc);
 const wrap=el(doc,'div','vt-resident-layer');wrap.dataset.resident=id;wrap.hidden=true;
 const character=el(doc,'button','vt-resident-sprite');character.type='button';
 character.setAttribute('aria-label',name+', '+work);character.title=name;
 const image=pose=>{
  const img=el(doc,'img','vt-resident-'+pose);img.src=abs('arte/'+id+'-'+pose+'.webp');img.alt='';img.draggable=false;return img;
 };
 const first=image('a'),second=image('b');
 const rasterWorkName=['serrature','decisioni','arena'].includes(id)?'volt-'+id:null;
 if(rasterWorkName)wrap.dataset.rasterWork='true';
 const reduceMotion=doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)');
 const syncRaster=()=>{
  if(!rasterWorkName)return;
  const art=abs('../../campagna/npc-motion/'+rasterWorkName+
      ((speaking||wrap.hidden||doc.hidden||reduceMotion.matches)?'-still':'')+'.webp');
  if(first.src!==art)first.src=art;
 };
 character.append(first,second);
 const contact=contactFor(id,wrap,host,doc,character,second);
 const speech=el(doc,'section','vt-resident-speech');speech.setAttribute('aria-label','Dialogo con '+name);
 const portrait=image('b');portrait.className='vt-resident-portrait';
 const caption=el(doc,'div','vt-resident-copy');
 const quote=el(doc,'p','',message);quote.setAttribute('aria-live','polite');
 const done=el(doc,'button','vt-resident-next jade-key','Continua');done.type='button';
 caption.append(el(doc,'h3','',name),quote,done);
 speech.append(portrait,caption);
 wrap.append(character,speech);
 host.append(wrap);
 let speaking=!modeSeen(id),removed=false;
 function update(){speech.hidden=!speaking;wrap.dataset.speaking=String(speaking);character.setAttribute('aria-expanded',String(speaking));syncRaster();}
 character.onclick=()=>{speaking=!speaking;if(!speaking)markSeen(id);update();};
 done.onclick=()=>{markSeen(id);speaking=false;update();};
 function layout(){
  if(removed)return;
  contact?.visibility();syncRaster();
  const container=(contact?.anchor()||(anchor?host.querySelector(anchor):null))||host;
  const target=container.getBoundingClientRect(),box=wrap.getBoundingClientRect();
  if(!box.width||!box.height)return;
  const [cx,cy,ch]=contact?.layout||[fx,fy,targetHeight];
  const height=Math.max(42,Math.min(box.height*.29,target.height*ch));
  const x=Math.max(27,Math.min(box.width-27,target.left-box.left+target.width*cx));
  const y=Math.max(height+24,Math.min(box.height-58,target.top-box.top+target.height*cy));
  wrap.style.setProperty('--x',x+'px');wrap.style.setProperty('--y',y+'px');wrap.style.setProperty('--h',height+'px');
  contact?.size(height);
 }
 const observer=new doc.defaultView.ResizeObserver(layout);
 observer.observe(host);observer.observe(wrap);const art=anchor&&host.querySelector(anchor);if(art)observer.observe(art);
 first.addEventListener('load',layout,{once:true});update();wrap.hidden=false;layout();
 contact?.watch(layout);
 reduceMotion.addEventListener('change',syncRaster);doc.addEventListener('visibilitychange',syncRaster);
 return ()=>{removed=true;observer.disconnect();contact?.clean();reduceMotion.removeEventListener('change',syncRaster);doc.removeEventListener('visibilitychange',syncRaster);wrap.remove();};
}
const centralPeople=[
 ['centrale','crediti','mira','Mira Valli','preme il comando di diagnosi del contatore',
 'Premo il comando di diagnosi: le due spie confermano che il contatore dei Crediti risponde. Sono i crediti che spendi allo Shop.',
 .72,.775,.135,.117,0],
 ['centrale-energia','risorsa','ennio','Ennio Serra','innesta la sonda nella presa di taratura',
 'Inserisco la sonda nella presa di taratura. Vedi la corrente rispondere nel condotto? È così che controllo quanta Energia entra nelle celle.',
 .705,.778,.138,.115,.008]
];
let centralDialog;
const centralActors=new Map();
function makeCentraleResident(dialog,pane,conf){
 const [id,room,key,name,work,line,x,y,h,stride,slope]=conf;
 const doc=pane.ownerDocument;
 const actor=el(doc,'div','vt-centrale-persona');
 actor.dataset.station=room;actor.dataset.state='pronto';
 for(const [css,value] of [['x',x],['y',y],['h',h],['start',stride],['slope',slope]])
  actor.style.setProperty('--tech-'+css,(100*value)+'%');
 const root=el(doc,'button','vt-resident-sprite');root.type='button';
 root.title=name;root.setAttribute('aria-label',name+', '+work);root.setAttribute('aria-expanded','false');
 const pose=(file,cls)=>{
  const img=el(doc,'img',cls);img.src=abs('arte/'+key+'-'+file+'.webp');img.alt='';img.draggable=false;return img;
 };
 // Coordinates use the actual copper divider and front edge of the energy
 // rack. Sprite offsets are measured on the artwork so the finger and
 // probe meet the fixed sockets even when the aspect ratio changes.
 const contact=key==='mira'
  ? {x:.680,y:.663,tipX:50,tipY:153,station:[.050,.019],read:[.541,.7357,.1035,.0208],confirm:[.5254,.5117,.1445,.0234]}
  : {x:.615,y:.691,tipX:37,tipY:128,station:[.032,.024],read:[.57227,.47265,.0371,.09245],confirm:[.610,.681,.010,.018]};
 actor.dataset.contact='vero';
 const station=pose('stazione','vt-centrale-socket');
 station.style.cssText=`--sx:${contact.x*100}%;--sy:${contact.y*100}%;--sw:${contact.station[0]*100}%;--sh:${contact.station[1]*100}%`;
 const light=(file,cls,coords)=>{
  const image=pose(file,'vt-centrale-lettura '+cls);
  for(const [i,name] of ['left','top','width','height'].entries())image.style[name]=coords[i]*100+'%';
  return image;
 };
 const live=light('lettura','vt-centrale-segnale',contact.read);
 const reply=light('conferma','vt-centrale-riscontro',contact.confirm);
 actor.append(station,live,reply);
 const transfer=()=>{
  const H=pane.clientHeight,W=pane.clientWidth;
  if(!W||!H)return;
  actor.style.setProperty('--tech-x',(contact.x*W+(246-contact.tipX)*h*H/492)+'px');
  actor.style.setProperty('--tech-y',(contact.y*H+(492-contact.tipY)*h*H/492)+'px');
 };
 const fitting=new doc.defaultView.ResizeObserver(transfer);
 fitting.observe(pane);
 actor.dataset.contactX=String(contact.tipX);
 actor.dataset.contactY=String(contact.tipY);
 const workPose=pose('contatto','vt-resident-b vt-centrale-pressione vt-ct-4');
 const quietPose=pose('rig-0','vt-resident-a vt-centrale-pressione vt-ct-0');
 const between=[1,2,3].map(n=>pose('rig-'+n,'vt-centrale-pressione vt-ct-intermedia vt-ct-'+n));
 const figures=[quietPose,workPose,...between];
 for(let i=1;i<=3;i++)figures.push(pose('passo-'+i,'vt-centrale-step vt-centrale-step-'+i));
 root.append(...figures);actor.append(root);pane.append(actor);transfer();
 const bubble=el(doc,'section','vt-resident-layer vt-centrale-dialogue');
 bubble.hidden=true;bubble.dataset.crew=id;bubble.setAttribute('aria-label','Dialogo con '+name);
 const sheet=el(doc,'div','vt-resident-speech'),copy=el(doc,'div','vt-resident-copy');
 const quote=el(doc,'p','',line);quote.setAttribute('aria-live','polite');
 const done=el(doc,'button','vt-resident-next jade-key','Continua');done.type='button';
 copy.append(el(doc,'h3','',name),quote,done);sheet.append(pose('lavoro-b','vt-resident-portrait'),copy);
 bubble.append(sheet);dialog.append(bubble);
 const reduced=doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)');
 let active=false,arrived=false,speaking=false,started=false,timer=0,dead=false,count=0,round=0;
 function stopRound(){
  clearTimeout(round);round=0;delete actor.dataset.giro;
  if(arrived)actor.dataset.state='lavoro';
 }
 function scheduleRound(){
  stopRound();
  if(!active||!arrived||speaking||reduced.matches||dead)return;
  round=setTimeout(()=>{
   if(dead||!active||speaking||doc.hidden){scheduleRound();return;}
   actor.dataset.giro='andata';actor.dataset.state='cammino';
   round=setTimeout(()=>{
    actor.dataset.giro='lettura';actor.dataset.state='pronto';
    round=setTimeout(()=>{
     actor.dataset.giro='ritorno';actor.dataset.state='cammino';
     round=setTimeout(scheduleRound,1670);
    },1480);
   },1670);
  },key==='ennio'?6800:8200);
 }
 function setSpeech(on){
  speaking=on;bubble.hidden=!active||!on;
  actor.dataset.speaking=String(on);root.setAttribute('aria-expanded',String(on));
  if(on)stopRound();else scheduleRound();
 }
 function finish(){
  clearTimeout(timer);
  if(dead)return;
  actor.dataset.state='lavoro';arrived=true;
  if(active&&!modeSeen(id))setSpeech(true);else scheduleRound();
 }
 root.onclick=()=>{
  if(!active)return;
  if(!arrived){finish();setSpeech(true);return;}
  if(speaking)markSeen(id);setSpeech(!speaking);
 };
 done.onclick=()=>{markSeen(id);setSpeech(false);root.focus({preventScroll:true});};
 const update=(on)=>{
  if(dead||active===on)return;
  active=on;
  if(!on){++count;clearTimeout(timer);stopRound();bubble.hidden=true;return;}
  if(arrived){setSpeech(speaking);return;}
  if(reduced.matches){finish();return;}
  if(started){finish();return;}
  // Take a few physical steps in this scene alone, after all frames decode.
  const ticket=++count;
  Promise.all([...figures,station,live,reply].map(img=>img.decode())).then(()=>{
   if(dead||!active||ticket!==count)return;
   started=true;actor.dataset.state='cammino';
   timer=setTimeout(finish,1670);
  }).catch(()=>{if(!dead&&ticket===count)finish();});
 };
 return {update,dispose(){dead=true;clearTimeout(timer);stopRound();fitting.disconnect();actor.remove();bubble.remove();}};
}
function syncCentraleResidents(){
 const dialog=document.querySelector('.fc-room[open]');
 if(dialog!==centralDialog){for(const person of centralActors.values())person.dispose();centralActors.clear();centralDialog=dialog;}
 if(!dialog)return;
 for(const conf of centralPeople){
  const [id,room]=conf,pane=dialog.querySelector('.fc-pane[data-room="'+room+'"]');
  if(!pane)continue;
  if(!centralActors.has(id))centralActors.set(id,makeCentraleResident(dialog,pane,conf));
  centralActors.get(id).update(pane.getAttribute('aria-hidden')==='false');
 }
}

function sync(){
 syncCentraleResidents();
 for(const conf of rooms){
  const [id,selector]=conf,dialog=document.querySelector(selector);
  const old=active.get(id);
  if(old?.dialog!==dialog&&old){old.dispose?.();active.delete(id);}
  if(!dialog||active.has(id))continue;
  const frame=dialog.querySelector(':scope > '+frameSelector);
  if(frame){
   let dispose=null;
   const loaded=()=>{
    try{
     const doc=frame.contentDocument;
     if(!doc||!doc.body||frame.contentWindow.location.origin!==location.origin||doc.URL==='about:blank')return;
     dispose?.();dispose=setUp(doc.body,doc,conf);
    }catch{}
   };
   frame.addEventListener('load',loaded);loaded();
   active.set(id,{dialog,dispose:()=>{frame.removeEventListener('load',loaded);dispose?.();}});
  }else{
   const dispose=setUp(dialog,document,conf);
   if(dispose)active.set(id,{dialog,dispose});
  }
 }
}
let raf=0;
function schedule(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;sync();});}
const observer=new MutationObserver(schedule);
observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','data-fase','aria-hidden']});
window.VolteraResidents=Object.freeze({
 reset(){for(const [id] of [...rooms,...centralPeople])try{localStorage.removeItem(statusKey+id);}catch{}}
});
link(document);sync();
})();
