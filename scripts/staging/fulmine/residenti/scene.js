(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const base=new URL('./',document.currentScript.src),root=document.querySelector('#app');
if(!root)return;
const statusKey='eclissi.collaudo.voltera-residenti.v1.';
const rooms=[
 ['centrale','.fc-room[open]', '.fc-plate',.74,.77,.13,'Mira Valli','Tecnica della Centrale',
  'Controllo che la corrente arrivi ai due depositi. I Crediti vanno allo Shop; l’Energia serve ai restauri.','legge il contatore'],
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
function sync(){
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
observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','data-fase']});
window.VolteraResidents=Object.freeze({
 reset(){for(const [id] of rooms)try{localStorage.removeItem(statusKey+id);}catch{}}
});
link(document);sync();
})();
