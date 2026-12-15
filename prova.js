(function(){
'use strict';
const $=q=>document.querySelector(q);
const app=$('#fulmine'),stage=$('#immagine'),actions=$('#azioni');
const labels={torre:'Torre d’osservazione',officina:'Officina elementale',deposito:'Deposito della valle',arena:'Arena di Voltillery'};
const people=[
 [1,'Juqelvessa','Ho portato i feriti al riparo. Sulla via della valle ci serve una flotta capace di proteggerli.',48,76],
 [2,'Ingegnere dei sistemi','Le linee a valle sono interrotte. Prima di scendere, mostrami come tieni una centralina in funzione.',22,67],
 [3,'Tecnico del sacrificio','Ho isolato un circuito per salvare il quartiere. Non tutte le perdite sono inutili.',81,63],
 [4,'Operatrice degli scudi','Ai cancelli non basta la forza: devi riuscire a coprire chi avanza con te.',56,73],
 [5,'Lirena Vessalun','Dopo il furto dalla Cripta, il registro delle partenze è diventato la nostra prima traccia.',20,56],
 [6,'Tecnico di recupero','Queste macerie erano l’officina. Nelle sfide non conta quante volte torni sullo stesso avversario.',62,51],
 [7,'Capomeccanico','Riaprire l’officina aiuterà la città, ma non sbloccherà il cancello dell’arena.',85,50],
 [8,'Ingegnere energetico','La scarica ha seguito i cavi fino alla valle. Da qui si vedono ancora i piloni dell’arena.',37,46.2],
 [9,'Ufficiale del reattore','L’ultimo incontro è qui, prima della discesa. Soreno aspetta con Voltillery.',44,42.4]
];
const encounterIds=people.map(([n])=>'TEN-IONIC-'+String(n).padStart(2,'0'));
const digits=n=>String(n).padStart(2,'0');
const art=k=>globalThis.__FULMINE_IMAGES__?.[k]||'./art/'+k;
let state={wins:new Set(),restored:false},view='citta',selected=null;
let exitFocus=null;
const buildingEls=[...document.querySelectorAll('.edificio')];
const silhouettes=new Map();
for(const im of buildingEls){const getMask=()=>{try{const mask=document.createElement('canvas'),s=Math.min(1,370/im.naturalWidth);mask.width=Math.ceil(im.naturalWidth*s);mask.height=Math.ceil(im.naturalHeight*s);const ctx=mask.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0,mask.width,mask.height);const data=ctx.getImageData(0,0,mask.width,mask.height);silhouettes.set(im.id,data);}catch{silhouettes.delete(im.id);}};
im.addEventListener('load',getMask);if(im.complete&&im.naturalWidth)getMask();
const b=document.createElement('button');b.type='button';b.className='accesso';b.dataset.access=im.id;b.textContent=labels[im.id];b.onclick=()=>choose(im.id);$('#accessi-tastiera').append(b);}
people.forEach(([n,name,,x,y])=>{const b=document.createElement('button');b.type='button';b.className='persona';b.dataset.persona=n;b.setAttribute('aria-label','Incontro '+n+': '+name);b.style.setProperty('--x',x+'%');b.style.setProperty('--y',y+'%');b.onclick=()=>choose(n-1);const im=document.createElement('img');im.alt='';im.setAttribute('aria-hidden','true');im.src=art('avatar-'+digits(n)+'.webp');b.append(im);$('#persone').append(b);});
function tappedBuilding(e){
 const x=e.clientX,y=e.clientY;
 for(const im of buildingEls.slice().reverse()){const b=im.getBoundingClientRect();if(x<b.left||x>=b.right||y<b.top||y>=b.bottom)continue;const mask=silhouettes.get(im.id);if(!mask)continue;
 const tx=Math.floor(mask.width*(x-b.left)/b.width),ty=Math.floor(mask.height*(y-b.top)/b.height);
 if(mask.data[4*(ty*mask.width+tx)+3]>100)return im.id;}
 return null;
}
stage.addEventListener('click',e=>{if(view!=='citta'||e.target.closest('button'))return;choose(tappedBuilding(e));});
const actionsAdd=(title,fn,{secondary=false,disabled=false}={})=>{const b=document.createElement('button');b.type='button';b.textContent=title;b.className='azione'+(secondary?' secondary':'');b.disabled=disabled;b.onclick=fn;actions.append(b);return b;};
function choose(id){view='citta';selected=id;paint();}
function open(v){exitFocus=selected??exitFocus;view=v;selected=null;paint();actions.querySelector('button')?.focus({preventScroll:true});}
function goBack(){const id=exitFocus;exitFocus=null;choose(id);}
function isOpen(){return encounterIds.every(id=>state.wins.has(id));}
function status(){return state.wins.size+'/9';}
function paint(){
 const openGate=isOpen();app.dataset.view=view;app.dataset.restored=String(state.restored);app.dataset.gate=openGate?'aperto':'chiuso';app.dataset.selection=selected??'';
 $('#vittorie').textContent=status();
 for(const im of buildingEls)im.dataset.active=String(im.id===selected);
 for(const b of $('#persone').children){const i=Number(b.dataset.persona)-1;b.dataset.active=String(i===selected);b.dataset.won=String(state.wins.has(encounterIds[i]));}
 const workshop=$('#officina');const src=art(state.restored?'officina-ricostruita.webp':'officina-rovina.webp');
 if(workshop.getAttribute('src')!==src){workshop.setAttribute('src',src);silhouettes.delete('officina');}
 actions.replaceChildren();
 let vista='',cat='TERRITORIO 01 · FULMINE',title='La vallata dopo la tempesta',desc='Tocca un edificio o uno sfidante.';
 if(view==='torre'){vista='Sala d’osservazione';title='La vetrata sulla valle';desc='Dalla finestra si riconoscono i tetti di Fulmine e l’anello dell’arena.';
 actionsAdd('Usa il binocolo',()=>open('binocolo'));actionsAdd('Torna in città',goBack,{secondary:true});}
 else if(view==='binocolo'){vista='Binocolo';title='L’arena vista dalla torre';desc='La stessa vallata, osservata da vicino. Nessun indizio definitivo è mostrato.';
 actionsAdd('Torna alla finestra',()=>open('torre'));actionsAdd('Torna in città',goBack,{secondary:true});}
 else if(view==='arena'){vista='Arena di Voltillery';title='Soreno Nerqavol / Voltillery';desc='Ingresso aperto nel collaudo. Battaglia, premio e salvataggi non sono collegati.';actionsAdd('Torna in città',goBack);}
 else if(view==='officina'||view==='deposito'){vista=labels[view];title=labels[view];desc=view==='officina'?'Tetto e portale restaurati sullo stesso lotto. Il servizio non è ancora collegato.':'Gli abitanti hanno messo qui al riparo le scorte rimaste intatte.';actionsAdd('Torna in città',goBack);}
 else if(typeof selected==='number'){const [n,name,line]=people[selected],id=encounterIds[selected];cat='INCONTRO '+digits(n)+' / 09 · '+(n<=7?'ROVER DI BRUGHIERA':n===8?'SEME ORBITALE':'PORTA SERRA');
 title=name;desc=line;
 if(state.wins.has(id))actionsAdd('Vittoria già simulata',()=>{},{disabled:true,secondary:true});
 else actionsAdd('Simula vittoria',()=>{state.wins.add(id);paint();});
 actionsAdd('Chiudi',()=>choose(null),{secondary:true});}
 else if(selected){title=labels[selected];
 if(selected==='torre'){desc='La torre domina le terrazze, sopra il sentiero che scende all’arena.';actionsAdd('Entra',()=>open('torre'));}
 if(selected==='officina'){desc=state.restored?'Lo stesso edificio, con tetto e struttura ricostruiti.':'Il tetto è crollato. Restaura per confrontare i due stati sullo stesso lotto.';
 if(state.restored){actionsAdd('Visita',()=>open('officina'));actionsAdd('Rivedi la rovina',()=>{state.restored=false;paint()},{secondary:true});}
 else actionsAdd('Restaura · simulazione',()=>{state.restored=true;paint();});}
 if(selected==='deposito'){desc='Intatto e accessibile dal sentiero alto.';actionsAdd('Visita',()=>open('deposito'));}
 if(selected==='arena'){desc=openGate?'Nove incontri distinti superati nella simulazione.':'L’ingresso richiede nove vittorie distinte. Restaurare un edificio non conta.';
 actionsAdd(openGate?'Entra nell’arena':'Ingresso chiuso',()=>open('arena'),{disabled:!openGate,secondary:!openGate});}
 actionsAdd('Chiudi',()=>choose(null),{secondary:true});}
 $('#vista').textContent=vista;$('#categoria').textContent=cat;$('#titolo').textContent=title;$('#descrizione').textContent=desc;
}
$('.ottica').onclick=()=>open('binocolo');
$('#reset').onclick=()=>{state={wins:new Set(),restored:false};exitFocus=null;choose(null);};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(view==='binocolo')open('torre');else if(view!=='citta')goBack();else choose(null);}});
paint();
})();
