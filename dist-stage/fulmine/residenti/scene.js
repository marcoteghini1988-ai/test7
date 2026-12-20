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
 ['officina','dialog.officina-urbana-staging[open]',null,.23,.58,.182,'Sira','Tecnica dell’Officina',
  'Controllo l’isolamento delle bobine prima di avviare un lavoro. La postazione di sinistra è per i supporti, quella di destra per le Madri.','controlla una bobina con il tablet'],
 ['shop','dialog[open][aria-label="Mercato del territorio"]',null,.25,.81,.22,'Nilo','Venditore di Voltèra',
  'Questi pacchetti sono di Fulmine. Quando ne scegli uno, paghi con i crediti prodotti dalla Centrale.','scansiona i pacchetti'],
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
 character.append(first,second);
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
 function update(){speech.hidden=!speaking;wrap.dataset.speaking=String(speaking);character.setAttribute('aria-expanded',String(speaking));}
 character.onclick=()=>{speaking=!speaking;if(!speaking)markSeen(id);update();};
 done.onclick=()=>{markSeen(id);speaking=false;update();};
 function layout(){
  if(removed)return;
  const container=(anchor?host.querySelector(anchor):null)||host;
  const target=container.getBoundingClientRect(),box=wrap.getBoundingClientRect();
  if(!box.width||!box.height)return;
  const height=Math.max(42,Math.min(box.height*.29,target.height*targetHeight));
  const x=Math.max(27,Math.min(box.width-27,target.left-box.left+target.width*fx));
  const y=Math.max(height+24,Math.min(box.height-58,target.top-box.top+target.height*fy));
  wrap.style.setProperty('--x',x+'px');wrap.style.setProperty('--y',y+'px');wrap.style.setProperty('--h',height+'px');
 }
 const observer=new doc.defaultView.ResizeObserver(layout);
 observer.observe(host);observer.observe(wrap);const art=anchor&&host.querySelector(anchor);if(art)observer.observe(art);
 first.addEventListener('load',layout,{once:true});update();wrap.hidden=false;layout();
 return ()=>{removed=true;observer.disconnect();wrap.remove();};
}
const centralPeople=[
 ['centrale','crediti','mira','Mira Valli','legge il contatore dei crediti',
 'Controllo i contatori dei Crediti Fulmine. Quando fai un acquisto allo Shop, è da qui che partono.',
 .72,.775,.135,.117,0],
 ['centrale-energia','risorsa','ennio','Ennio Serra','calibra la cella di energia',
 'Allineo la sonda al condotto e misuro quanta Energia Fulmine entra nelle celle. Quando sono piene, la produzione si ferma.',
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
 const figures=[pose('lavoro-a','vt-resident-a'),pose('lavoro-b','vt-resident-b')];
 for(let i=1;i<=3;i++)figures.push(pose('passo-'+i,'vt-centrale-step vt-centrale-step-'+i));
 root.append(...figures);actor.append(root);pane.append(actor);
 const bubble=el(doc,'section','vt-resident-layer vt-centrale-dialogue');
 bubble.hidden=true;bubble.dataset.crew=id;bubble.setAttribute('aria-label','Dialogo con '+name);
 const sheet=el(doc,'div','vt-resident-speech'),copy=el(doc,'div','vt-resident-copy');
 const quote=el(doc,'p','',line);quote.setAttribute('aria-live','polite');
 const done=el(doc,'button','vt-resident-next jade-key','Continua');done.type='button';
 copy.append(el(doc,'h3','',name),quote,done);sheet.append(pose('lavoro-b','vt-resident-portrait'),copy);
 bubble.append(sheet);dialog.append(bubble);
 const reduced=doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)');
 let active=false,arrived=false,speaking=false,started=false,timer=0,dead=false,count=0;
 function setSpeech(on){
  speaking=on;bubble.hidden=!active||!on;
  actor.dataset.speaking=String(on);root.setAttribute('aria-expanded',String(on));
 }
 function finish(){
  clearTimeout(timer);
  if(dead)return;
  actor.dataset.state='lavoro';arrived=true;
  if(active&&!modeSeen(id))setSpeech(true);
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
  if(!on){++count;clearTimeout(timer);bubble.hidden=true;return;}
  if(arrived){setSpeech(speaking);return;}
  if(reduced.matches){finish();return;}
  if(started){finish();return;}
  // Take a few physical steps in this scene alone, after all frames decode.
  const ticket=++count;
  Promise.all(figures.map(img=>img.decode())).then(()=>{
   if(dead||!active||ticket!==count)return;
   started=true;actor.dataset.state='cammino';
   timer=setTimeout(finish,1670);
  }).catch(()=>{if(!dead&&ticket===count)finish();});
 };
 return {update,dispose(){dead=true;clearTimeout(timer);actor.remove();bubble.remove();}};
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
