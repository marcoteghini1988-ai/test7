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
