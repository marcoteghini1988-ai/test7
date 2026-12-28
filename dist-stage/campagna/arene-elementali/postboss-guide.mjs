// R133 regional Arena helpers. Existing authored local character sprites only.
// Each guide is a real resident, not a boss, projected by the annulus renderer.
// Home is deliberately excluded. No economy/battle mutation: challenge callback
// and authoritative battle bridge remain the existing native game.
const local=Object.freeze({
 fulmine:['../../fulmine/residenti/arte/arena-a.webp','../../fulmine/residenti/arte/decisioni-a.webp','../../fulmine/residenti/arte/officina-a.webp'],
 luce:['../specchi/elara.webp','../specchi/orin.webp','../specchi/nessa.webp'],
 acqua:['../loggia/arte/r158-custode-1.webp','../loggia/arte/r158-custode-2.webp','../loggia/arte/r158-custode-3.webp'],
 ombra:['../castello/arte/r158-custode-1.webp','../castello/arte/r158-custode-2.webp','../castello/arte/r158-custode-3.webp'],
 metallo:['../terminale-metallo/arte/r158-custode-1.webp','../terminale-metallo/arte/r158-custode-2.webp','../terminale-metallo/arte/r158-custode-3.webp'],
 ghiaccio:['../ghiaccio-interni/landmark/arte/custode-1.webp','../ghiaccio-interni/landmark/arte/custode-2.webp','../ghiaccio-interni/landmark/arte/custode-3.webp'],
 vento:['../vento-interni/arte/custode-1.webp','../vento-interni/arte/custode-2.webp','../vento-interni/arte/custode-3.webp'],
 fuoco:['../braciere/arte/custode-1.webp','../braciere/arte/custode-2.webp','../braciere/arte/custode-3.webp'],
 terra:['../terra-interiors/art/custode-1.webp','../terra-interiors/art/custode-2.webp','../terra-interiors/art/custode-3.webp'],
 gravita:['../pendolo-due-cieli/arte/custode-1.webp','../pendolo-due-cieli/arte/custode-2.webp','../pendolo-due-cieli/arte/custode-3.webp']
});
export const isRegional=slug=>Object.hasOwn(local,slug);
export const tierNames=['Facile','Media','Difficile'];
const elementNames={fulmine:'Fulmine',luce:'Luce',acqua:'Acqua',ombra:'Ombra',metallo:'Metallo',ghiaccio:'Ghiaccio',vento:'Vento',fuoco:'Fuoco',terra:'Terra',gravita:'Gravità'};
const wrap=(n,len)=>((n%len)+len)%len,cap=n=>Math.min(1,Math.max(0,n));
const existingNames={fulmine:['Lena',null,null],luce:['Elara','Orin','Nessa']};
const descriptions=[
 element=>'Questa è la sfida facile. La Madre e i Supporti avversari hanno punti vita e danni standard. Se vinci ottieni 15 Crediti '+element+'.',
 element=>'Qui affronti la sfida media. Madre e Supporti avversari hanno il 5% in più di punti vita e danni. Se vinci ottieni 30 Crediti '+element+'.',
 element=>'Questa è la sfida difficile. Madre e Supporti avversari hanno il 10% in più di punti vita e danni. Se vinci ottieni 45 Crediti '+element+'.'
];
function make(tag,cls,text){const e=document.createElement(tag);e.className=cls||'';if(text)e.textContent=text;return e;}
function label(e,name){e.type='button';e.setAttribute('aria-label',name);return e}
function stylesheet(){
 if(document.getElementById('eclissi-r133-guide-css'))return;
 const s=make('style','');s.id='eclissi-r133-guide-css';
 s.textContent=`
 dialog.fa-room[data-r133-door-count="3"] > .vt-resident-layer[data-resident="arena"]{display:none!important}
 dialog.fa-room button.r133-arena-guide-touch{position:absolute!important;z-index:5!important;display:block!important;transform:none!important;padding:0!important;margin:0!important;min-width:0!important;min-height:0!important;background:transparent!important;border:0!important;outline:none!important;box-shadow:none!important;border-radius:0!important;-webkit-tap-highlight-color:transparent!important;touch-action:manipulation;cursor:pointer}
 dialog.fa-room button.r133-arena-guide-touch[hidden],dialog.fa-room section.r133-arena-guide-speech[hidden]{display:none!important}
 dialog.fa-room:has(.fa-rules:not([hidden])) button.r133-arena-guide-touch,dialog.fa-room[data-arena-approach=true] button.r133-arena-guide-touch{visibility:hidden!important;pointer-events:none!important}
 dialog.fa-room[data-r133-guide-open=true] :is(.fa-panorama,.fa-door,.fa-rostrum,.aea-swipe,.fa-luce-swipe){pointer-events:none!important}
 dialog.fa-room[data-r133-guide-open=true] :is(.fa-rostrum,.aea-swipe,.fa-luce-swipe){visibility:hidden!important}
 dialog.fa-room section.r133-arena-guide-speech{z-index:19!important}
 dialog.fa-room section.r133-arena-guide-speech .fa-speech-portrait{object-fit:contain!important;object-position:center bottom!important;background:none!important}
 `;document.head.append(s);
}
function portrait(im){
 const c=document.createElement('canvas'),h=Math.max(1,Math.round(im.height*.46));c.width=im.width;c.height=h;c.getContext('2d').drawImage(im,0,0,im.width,h,0,0,c.width,c.height);return c.toDataURL('image/webp',.94);
}
export async function loadRegionalGuides(base,slug,loadPic){
 const paths=local[slug];if(!paths)return [];
 return Promise.all(paths.map(p=>loadPic(new URL(p,base).href)));
}
export function attachRegionalGuide(room,canvas,slug,workers){
 if(!room||!isRegional(slug)||workers.length!==3)return null;
 stylesheet();room.dataset.r133DoorCount='3';room.dataset.r133Guides='3';
 const hit=label(make('button','r133-arena-guide-touch'),'Parla con il referente');hit.hidden=true;
 const speech=make('section','fa-speech r133-arena-guide-speech');speech.hidden=true;speech.setAttribute('aria-label','Dialogo con il referente dell’Arena');
 const pic=make('img','fa-speech-portrait');pic.alt='';
 const copy=make('div','fa-speech-copy'),title=make('h3',''),quote=make('p','fa-quote');quote.setAttribute('aria-live','polite');
 const next=label(make('button','fa-speech-next jade-key','Continua'),'Continua');
 copy.append(title,quote,next);speech.append(pic,copy);room.append(hit,speech);
 const images=workers.map(portrait),seen=new Set();let selected=0,box=null,phase='',settled=false,opened=false,raf=0,disposed=false;
 const key=i=>'eclissi.arena-guida.v1:'+slug+':'+i;
 const wasSeen=i=>{if(seen.has(i))return true;try{return localStorage.getItem(key(i))==='1'}catch{return false;}};
 const remember=i=>{seen.add(i);try{localStorage.setItem(key(i),'1')}catch{}};
 const state=()=>phase==='aperta'&&settled&&!!box&&!room.querySelector('.fa-rules:not([hidden])')&&room.dataset.arenaApproach!=='true';
 function show(){
  if(disposed||opened||!state())return;
  opened=true;room.dataset.r133GuideOpen='true';speech.hidden=false;hit.hidden=true;
  speech.dataset.tier=tierNames[selected];title.textContent=(existingNames[slug]?.[selected]||'Referente')+' · '+tierNames[selected];quote.textContent=descriptions[selected](elementNames[slug]);pic.src=images[selected];
  next.focus({preventScroll:true});
 }
 function close(accept=false){
  if(!opened)return;
  if(accept)remember(selected);opened=false;speech.hidden=true;delete room.dataset.r133GuideOpen;hit.hidden=!state();
  if(accept&&state())room.querySelector('.fa-panorama')?.focus({preventScroll:true});
 }
 function auto(){
  cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{
   if(disposed||opened||!state()||wasSeen(selected))return;
   const action=room.querySelector('.fa-action');
   if(action&&!action.hidden&&!action.disabled)show();
  });
 }
 function update(point,nextPhase,ready,doorBounds,actorBounds){
  if(disposed)return;const nextIndex=wrap(Math.round(point),3);
  if(opened&&(nextPhase!=='aperta'||nextIndex!==selected||!ready))close(false);
  selected=nextIndex;phase=nextPhase;settled=ready;box=doorBounds&&actorBounds;
  room.dataset.r133CurrentTier=phase==='aperta'?tierNames[selected]:'';
  hit.setAttribute('aria-label','Parla con il referente della sfida '+tierNames[selected].toLowerCase());
  hit.dataset.tier=tierNames[selected];
  if(!box||!state()||opened){hit.hidden=true;return;}
  const [l,t,r,b]=actorBounds;room.dataset.r133ActorBounds=JSON.stringify([l/canvas.width,t/canvas.height,r/canvas.width,b/canvas.height]);const x=cap(l/canvas.width),y=cap(t/canvas.height),right=cap(r/canvas.width),bottom=cap(b/canvas.height);
  Object.assign(hit.style,{left:(100*x)+'%',top:(100*y)+'%',width:(100*(right-x))+'%',height:(100*(bottom-y))+'%'});
  hit.hidden=false;auto();
 }
 hit.addEventListener('pointerdown',e=>e.stopPropagation());
 hit.addEventListener('click',e=>{e.stopPropagation();show()});
 next.addEventListener('click',()=>close(true));
 const keys=e=>{if(!opened)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close(true);}else if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();}};
 const cancel=e=>{if(opened){e.preventDefault();e.stopImmediatePropagation();close(true);}};
 room.addEventListener('keydown',keys,true);room.addEventListener('cancel',cancel,true);
 return {update,dispose(){disposed=true;cancelAnimationFrame(raf);close(false);room.removeEventListener('keydown',keys,true);room.removeEventListener('cancel',cancel,true);hit.remove();speech.remove();}};
}
