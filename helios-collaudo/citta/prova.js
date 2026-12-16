(function(){
'use strict';
const q=s=>document.querySelector(s), R=globalThis.FulmineRegole;
const art=k=>globalThis.__SIX_ART__?.[k]||'./art/'+k;
const app=q('#app'),stage=q('#stage'),actions=q('#azioni'),menu=q('#azioni-pannello'),buildingEls=new Map(),masks=new Map(),restauri=new Map();
const B={
 centrale:{nome:'Centrale di Fulmine',x:67.8,y:24.1,w:12.5,info:'Sulla terrazza alta, lungo il sentiero di cresta. Alimenta la Cripta attraverso il Condotto di Fulmine.'},
 torre:{nome:'Torre d’osservazione',x:24,y:27.6,w:17,info:'Sulla terrazza alta. Dalla finestra si può osservare il panorama di Fulmine.'},
 hangar:{nome:'Hangar / Officina',x:74,y:32.7,w:29,info:'Miglioramenti per le macchine Fuoco compatibili, in crediti Fulmine.'},
 shop:{nome:'Shop',x:24.6,y:42,w:28,info:'Pacchetti e miglioramenti per le carte Fuoco, in crediti Fulmine.'},
 serrature:{nome:'Edificio delle tre serrature',x:78,y:45.7,w:24,info:'Tre chiavi aprono tre botole. I contenuti non sono ancora decisi.'},
 recupero:{nome:'Edificio da recuperare',x:19,y:52,w:20,info:'Il contenuto si scopre dopo il restauro. È ancora da definire.'},
 arena:{nome:'Arena di Voltillery',x:46.5,y:66.8,w:75,info:'Nove vittorie distinte danno accesso al boss Soreno Nerqavol.'}
};
let stato=R.create(),sel=null,scene='citta',openFrom=null,detail=null;
const elementi={
 centrale:'Il condotto è acceso e porta energia fuori dalla città, verso la Cripta.',
 torre:'La vetrata panoramica protegge il binocolo; sopra svetta il parafulmine.',
 hangar:'La baia aperta mostra dove si riparano e potenziano le macchine Fuoco.',
 shop:'La vetrina espone carte e pacchetti Fuoco.',
 serrature:'Sul portale si distinguono le tre chiusure, una per botola.',
 arena:'L’anello di conduzione corre sopra le tribune, dietro l’ingresso dell’arena.',
 recupero:'La facciata è ricostruita, ma il portone resta sigillato. Il contenuto non è ancora deciso.'
};
// x/y is the contact of the boots with the actual paving, not the sprite center.
const people=[
 ['Juqelvessa',42.1,80.5,2.9,'Viale d’ingresso'],
 ['Ingegnere dei sistemi',12.6,64.0,2.58,'Piazzale ovest dell’arena'],
 ['Tecnico del sacrificio',87.5,64.0,2.58,'Piazzale est dell’arena'],
 ['Operatrice degli scudi',46.6,73.5,2.77,'Piede della scalinata dell’arena'],
 ['Lirena Vessalun',47.3,42.3,2.20,'Curva davanti allo shop'],
 ['Tecnico di recupero',54.0,36.1,2.02,'Viale davanti all’officina'],
 ['Capomeccanico',59.9,32.4,1.94,'Accesso alla terrazza dell’officina'],
 ['Ingegnere energetico',41.8,48.2,2.29,'Tornante vicino alla camera delle serrature'],
 ['Ufficiale del reattore',56.1,25.9,1.82,'Sentiero alto dopo la torre']
];
function coords(node,o){for(const k of ['x','y','w'])if(o[k]!==undefined)node.style.setProperty('--'+k,o[k]+'%');}
function updateMask(id,img){try{const c=document.createElement('canvas'),s=Math.min(1,370/img.naturalWidth);c.width=Math.ceil(img.naturalWidth*s);c.height=Math.ceil(img.naturalHeight*s);const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,c.width,c.height);masks.set(id,ctx.getImageData(0,0,c.width,c.height));}catch{masks.delete(id);}}
for(const [id,b] of Object.entries(B)){
 const ombra=document.createElement('div');ombra.className='ombra';coords(ombra,b);
 const img=document.createElement('img');img.className='edificio';img.alt='';img.dataset.edificio=id;img.id='e-'+id;coords(img,b);
 img.addEventListener('load',()=>updateMask(id,img));q('#strutture').append(ombra,img);buildingEls.set(id,img);
 if(id!=='centrale'){
 const dettaglio=FulmineRestauri.dettaglia(id);dettaglio.classList.add('impianto','finiture');dettaglio.dataset.finitura=id;coords(dettaglio,b);q('#strutture').append(dettaglio);
 const circuito=FulmineRestauri.decora(id);circuito.classList.add('impianto');coords(circuito,b);circuito.dataset.impianto=id;circuito.setAttribute('hidden','');q('#strutture').append(circuito);restauri.set(id,{circuito,dettaglio});}
 const access=document.createElement('button');access.type='button';access.className='accesso';access.textContent=b.nome;access.onclick=()=>scegli(id);q('#scelte-accessibili').append(access);
}
const registro=q('#registro-sfidanti'), apriRegistro=q('#apri-sfidanti'), righeSfidanti=[];
const avatar=i=>art('avatar-'+String(i+1).padStart(2,'0')+'.webp');
apriRegistro.onclick=()=>registro.showModal();
registro.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation();});
people.forEach(([nome,x,y,altezza,posto],i)=>{
 const bt=document.createElement('button');bt.type='button';bt.className='persona';bt.dataset.incontro=i+1;bt.dataset.posto=posto;bt.title=nome+' · '+posto;bt.setAttribute('aria-label','Incontro '+(i+1)+': '+nome);bt.style.setProperty('--stat',altezza*1.66);coords(bt,{x,y});
 const f=document.createElement('img');f.alt='';f.src=avatar(i);
 const stemma=document.createElement('span');stemma.className='stemma-sfida';stemma.setAttribute('aria-hidden','true');stemma.innerHTML='<svg class="icona-sfida" viewBox="0 0 16 16" aria-hidden="true"><use href="#lame"></use></svg><span class="numero-sfida">'+(i+1)+'</span>';
 const sagoma=document.createElement('span');sagoma.className='area-figura';sagoma.setAttribute('aria-hidden','true');
 bt.append(f,sagoma,stemma);bt.onclick=()=>scegli(i);q('#personaggi').append(bt);
 const li=document.createElement('li'),riga=document.createElement('button'),ritratto=document.createElement('img'),voce=document.createElement('span'),nomeRiga=document.createElement('strong'),luogo=document.createElement('small'),esito=document.createElement('span');
 riga.type='button';riga.className='riga-sfida';ritratto.alt='';ritratto.src=avatar(i);nomeRiga.textContent=(i+1)+'. '+nome;luogo.textContent=posto;esito.className='esito-sfida';voce.append(nomeRiga,luogo);riga.append(ritratto,voce,esito);li.append(riga);q('#lista-sfidanti').append(li);
 riga.onclick=()=>{registro.close();scegli(i);actions.querySelector('button:not(:disabled)')?.focus();};
 righeSfidanti.push({riga,esito,bt,stemma,nome});
});
const chiavi=document.createElement('div'),botole=document.createElement('div');chiavi.className='parete';botole.className='pavimento';
for(let n=1;n<=3;n++){const b=document.createElement('button'),f=document.createElement('div');b.type='button';b.className='serratura';b.dataset.serratura=n;b.textContent=n;b.setAttribute('aria-label','Usa chiave di prova '+n);b.onclick=()=>{R.apriBotola(stato,n);render();};chiavi.append(b);f.className='botola';f.dataset.botola=n;botole.append(f);}
q('#serrature').append(chiavi,botole);
function pick(e){
 for(const [id,im] of [...buildingEls].sort((a,b)=>a[0]===sel?-1:b[0]===sel?1:Object.keys(B).indexOf(b[0])-Object.keys(B).indexOf(a[0]))){
 const b=im.getBoundingClientRect(),m=masks.get(id),dx=(e.clientX-b.left)/b.width,dy=(e.clientY-b.top)/b.height;if(!m||dx<0||dy<0||dx>=1||dy>=1)continue;
 if(m.data[(Math.floor(dy*m.height)*m.width+Math.floor(dx*m.width))*4+3]>95)return id;
 }return null;
}
app.addEventListener('click',e=>{if(scene==='citta'&&!e.target.closest('button,#azioni-pannello'))scegli(pick(e));});
q('#pieno').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(app.requestFullscreen)await app.requestFullscreen();}catch{}};
let ultimoCondotto;
function hostHelios(exit){
 if(window.parent===window){if(exit)location.href='../';return;}
 const powered=R.condottoAcceso(stato);
 if(!exit&&powered===ultimoCondotto)return;
 ultimoCondotto=powered;
 window.parent.postMessage({type:'campagna2040:fulmine',powered,exit},location.origin);
}
q('#apri-home').onclick=()=>hostHelios('mappa');
q('#ottica').onclick=()=>entra('binocolo');
q('#azzera').onclick=()=>{stato=R.create();openFrom=null;scegli(null);};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&scene!=='home'){if(scene==='binocolo')entra('torre');else if(scene!=='citta')indietro();else scegli(null);}});
function suonaEdificio(id,restauro=false){if(typeof id==='string')app.dispatchEvent(new CustomEvent('fulmine:edificio',{detail:{edificio:id,restauro}}));}
function scegli(id){const nuovo=id!==sel;scene='citta';sel=id;render();if(nuovo)suonaEdificio(id);}
function entra(sc,id=sel){if(scene==='citta')openFrom=id;scene=sc;detail=id??detail;sel=null;render();}
function indietro(){const o=openFrom;openFrom=null;scegli(o);}
function azione(t,f,{alt=false,dis=false,nota}={}){
 if(dis&&menu.dataset.posizione==='edificio'){
   const statoAzioni=q('#stato-azioni');
   statoAzioni.textContent=[statoAzioni.textContent,nota||t].filter(Boolean).join(' · ');
   statoAzioni.hidden=false;return;
 }
 const b=document.createElement('button');b.type='button';b.textContent=t;b.className=alt?'secondario':'';b.disabled=dis;b.onclick=f;actions.append(b);}
function close(){azione('Chiudi',()=>scegli(null),{alt:true});}
function stateOf(id){return stato.riparati.has(id)?'ok':'rovina';}
function allineaAzioni(){
 if(menu.hidden||menu.dataset.posizione!=='edificio'||typeof sel!=='string')return;
 const map=stage.getBoundingClientRect(),root=app.getBoundingClientRect(),b=B[sel];
 const x=map.left-root.left+map.width*b.x/100,y=map.top-root.top+map.height*b.y/100;
 const margin=9,w=menu.offsetWidth, h=menu.offsetHeight;
 const left=Math.round(Math.max(margin,Math.min(x-w/2,root.width-w-margin)));
 const top=Math.round(Math.min(y+6,root.height-h-margin));
 menu.style.setProperty('--menu-x',left+'px');menu.style.setProperty('--menu-y',top+'px');
 menu.style.setProperty('--menu-freccia',Math.max(14,Math.min(w-14,x-left))+'px');
}
function allineaCondotto(){
 const base=stage.getBoundingClientRect(),im=buildingEls.get('centrale');
 if(!im.naturalWidth||!base.height||!base.width)return;
 const b=B.centrale, rel=.885, assetH=im.offsetHeight/base.height*979;
 // Anchor at the painted connector, not at the image centre or the viewport.
 const px=b.x*5.5, py=b.y*9.79-assetH*(1-rel);
 const d=`M ${px} ${py} C ${px-1} ${py+5} 371 238 384 239 L 408 237 Q 421 236 432 232 L 464 218 Q 472 214 485 214 L 515 206 Q 530 201 558 198`;
 for(const id of ['traccia','rame','alone','nucleo','flusso'])q('#condotto-'+id).setAttribute('d',d);
}
buildingEls.get('centrale').addEventListener('load',allineaCondotto);
window.addEventListener('resize',()=>{allineaAzioni();allineaCondotto();},{passive:true});
document.addEventListener('fullscreenchange',allineaAzioni);
if(typeof ResizeObserver==='function')new ResizeObserver(allineaAzioni).observe(menu);
function aggiornaEdifici(){for(const [id,im] of buildingEls){const url=art(id+'-'+stateOf(id)+'.webp');if(im.getAttribute('src')!==url){masks.delete(id);im.setAttribute('src',url);}im.dataset.inRilievo=String(sel===id&&scene==='citta');im.dataset.stato=stateOf(id);const corredo=restauri.get(id);if(!corredo)continue;const {circuito,dettaglio}=corredo;circuito.toggleAttribute('hidden',stateOf(id)!=='ok');circuito.dataset.inRilievo=im.dataset.inRilievo;dettaglio.dataset.inRilievo=im.dataset.inRilievo;dettaglio.dataset.stato=stateOf(id);}}
function render(){
 app.dataset.scena=scene;app.dataset.boss=String(stato.boss);app.dataset.selezione=String(sel??'');app.dataset.riparati=String(stato.riparati.size);
 const corrente=R.condottoAcceso(stato);app.dataset.condotto=String(corrente);
 q('#nome-scena').textContent=scene==='home'?'Home':'Città Fulmine';
 q('#occhiello-scena').textContent=scene==='home'?'CAMPAGNA 2040 · MAPPA':'CAMPAGNA 2040 · TERRITORIO 01';
 q('#apri-home').hidden=scene!=='citta';
 q('#hud-crediti').hidden=scene==='home';hostHelios();
 if(scene==='citta')allineaCondotto();
 q('#hud-sfide').textContent=stato.wins.size+'/9';apriRegistro.hidden=scene!=='citta';q('#hud-crediti').textContent=stato.crediti+' crediti Fulmine';
 aggiornaEdifici();
 righeSfidanti.forEach(({riga,esito,bt,stemma,nome},i)=>{
 const vinto=stato.wins.has(R.incontri[i]);
 bt.dataset.vinto=String(vinto);bt.setAttribute('aria-label','Incontro '+(i+1)+': '+nome+(vinto?' (vinto)':''));
 bt.setAttribute('aria-pressed',String(scene==='citta'&&sel===i));
 stemma.querySelector('use').setAttribute('href',vinto?'#spunta':'#lame');riga.dataset.vinto=String(vinto);esito.textContent=vinto?'Vinto':'Da sfidare';
 });
 const ritrattoSfida=q('#ritratto-sfidante');const isPerson=scene==='citta'&&typeof sel==='number';ritrattoSfida.hidden=!isPerson||q('[data-incontro="'+(sel+1)+'"]')?.dataset.modelo==='3d';if(isPerson)ritrattoSfida.src=avatar(sel);
 for(let i=1;i<=3;i++){const open=stato.botole.has(i),l=q('[data-serratura="'+i+'"]'),h=q('[data-botola="'+i+'"]');l.disabled=open;h.dataset.aperta=String(open);h.textContent=open?'Aperta':'Chiusa';}
 const visible=scene!=='home'&&(scene!=='citta'||sel!==null);menu.dataset.posizione=scene==='citta'&&typeof sel==='string'?'edificio':'scena';menu.hidden=!visible;q('#suggerimento').hidden=visible||scene==='home';q('#azzera').hidden=visible||scene==='home';actions.replaceChildren();q('#stato-azioni').textContent='';q('#stato-azioni').hidden=true;
 let cat='',tit='',descr='';if(!visible)return;
 if(scene==='torre'){cat='TORRE · VETRATA';tit='La parte alta di Fulmine';descr='La terrazza alta si affaccia sulla cresta e sulle montagne oltre la città.';azione('Usa il binocolo',()=>entra('binocolo'));azione('Torna in città',indietro,{alt:true});}
 else if(scene==='binocolo'){cat='TORRE · BINOCOLO';tit='Panorama di Fulmine';descr='La stessa veduta della parte alta, ingrandita.';azione('Torna alla finestra',()=>entra('torre'));azione('Torna in città',indietro,{alt:true});}
 else if(scene==='serrature'){cat='3 CHIAVI · 3 BOTOLE';tit='Camera delle serrature';descr=stato.botole.size+'/3 botole aperte con le chiavi di prova. Il contenuto non è deciso.';
 for(let i=1;i<=3;i++)if(!stato.botole.has(i))azione('Usa chiave '+i,()=>{R.apriBotola(stato,i);render()});
 azione('Torna in città',indietro,{alt:true});}
 else if(scene==='dettaglio'){const b=B[detail];cat='COLLAUDO · '+(stato.riparati.has(detail)?'RESTAURATO':'ROVINA');tit=b.nome;descr=b.info;
 const ritratto=q('#dettaglio .ritratto'),foto=ritratto.querySelector('img');foto.src=art(detail+'-'+stateOf(detail)+'.webp');ritratto.querySelector('svg')?.remove();if(stato.riparati.has(detail))ritratto.append(FulmineRestauri.decora(detail));
 if(detail==='arena'){tit='Soreno Nerqavol / Voltillery';descr=stato.boss?'Boss sconfitto. Solo nella prova: 300 crediti Fulmine più 50 per collaudare la Centrale.':'Il combattimento non è collegato. Questa azione prova soltanto lo sblocco dei restauri.';if(!stato.boss)azione('Simula sconfitta del boss',()=>{R.sconfiggiBoss(stato);render()});}
 if(detail==='hangar')azione('Migliora macchine Fuoco',()=>{}, {dis:true});
 if(detail==='shop'){azione('Pacchetti Fuoco',()=>{q('#descrizione').textContent='Pacchetti Fuoco pagati in crediti Fulmine. Catalogo e prezzi da definire.'});azione('Migliora carte Fuoco',()=>{q('#descrizione').textContent='Miglioramenti per carte Fuoco in crediti Fulmine. Carte e costi da definire.'});}
 if(detail==='recupero')descr='Edificio ripristinato. Il contenuto non è ancora deciso.';
 azione('Torna in città',indietro,{alt:true});}
 else if(typeof sel==='number'){cat='SFIDANTE '+(sel+1)+' / 09';tit=people[sel][0];descr=people[sel][4]+' · Incontro di prova.';const key=R.incontri[sel],n=stato.wins.has(key);azione(n?'Vittoria già simulata':'Simula vittoria',()=>{R.vittoria(stato,key);render()},{dis:n});close();}
 else {const b=B[sel],done=stato.riparati.has(sel);cat=done?'RESTAURATO · 1/1':'ROVINA · 0/1';tit=b.nome;descr=b.info+(done?' '+elementi[sel]:'');
 if(sel==='torre')azione('Entra',()=>entra('torre'));
 if(sel==='arena')azione(R.arenaAperta(stato)?'Entra nell’arena':'Ingresso chiuso',()=>entra('dettaglio'),{dis:!R.arenaAperta(stato),nota:'Ingresso dopo 9 vittorie'});
 if(sel==='centrale')azione('Vedi il condotto nella Home',()=>hostHelios('cripta'),{alt:true});
 if(!['torre','arena','centrale'].includes(sel)&&done){const name={hangar:'Apri officina',shop:'Apri shop',serrature:'Entra',recupero:'Entra'}[sel];azione(name,()=>entra(sel==='serrature'?'serrature':'dettaglio'));}
 if(!done){if(!stato.boss)azione('Restauro dopo il boss',()=>{},{dis:true,alt:true});
 else azione('Restaura · '+R.costo+' crediti',()=>{R.ripara(stato,sel);render();suonaEdificio(sel,true)},{dis:stato.crediti<R.costo});}
 close();}
 q('#categoria').textContent=cat;q('#titolo').textContent=tit;q('#descrizione').textContent=descr;allineaAzioni();
}
render();
})();
