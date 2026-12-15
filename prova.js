(function(){
'use strict';
const q=s=>document.querySelector(s), R=globalThis.FulmineRegole;
const art=k=>globalThis.__SIX_ART__?.[k]||'./art/'+k;
const app=q('#app'),stage=q('#stage'),actions=q('#azioni'),buildingEls=new Map(),masks=new Map(),restauri=new Map();
const B={
 torre:{nome:'Torre d’osservazione',x:24.2,y:15.5,w:15.2,info:'In vetta. Dalla finestra si vede la Biblioteca, oltre la città.'},
 hangar:{nome:'Hangar / Officina',x:74,y:32.7,w:29,info:'Miglioramenti per le macchine Fuoco compatibili, in crediti Fulmine.'},
 shop:{nome:'Shop',x:24.6,y:42,w:28,info:'Pacchetti e miglioramenti per le carte Fuoco, in crediti Fulmine.'},
 serrature:{nome:'Edificio delle tre serrature',x:78,y:45.7,w:24,info:'Tre chiavi aprono tre botole. I contenuti non sono ancora decisi.'},
 recupero:{nome:'Edificio da recuperare',x:19,y:52,w:20,info:'Il contenuto si scopre dopo il restauro. È ancora da definire.'},
 arena:{nome:'Arena di Voltillery',x:46.5,y:66.8,w:75,info:'Nove vittorie distinte danno accesso al boss Soreno Nerqavol.'}
};
let stato=R.create(),sel=null,scene='citta',openFrom=null,detail=null;
const elementi={
 torre:'Parafulmine in rame sopra la vetrata.',
 hangar:'Bobine di alimentazione elettrica lungo l’ingresso.',
 shop:'Insegna al plasma sotto la pensilina.',
 serrature:'Tre contatti elettrici sopra il portale, uno per serratura.',
 arena:'Anello di conduzione e scarica tra le guglie.',
 recupero:'Sigillo conduttivo sul portone. Il contenuto resta da definire.'
};
const people=[
 ['Juqelvessa',44,81],['Ingegnere dei sistemi',15,63],['Tecnico del sacrificio',86,61],
 ['Operatrice degli scudi',59,74],['Lirena Vessalun',9,45],['Tecnico di recupero',61,37.5],
 ['Capomeccanico',89,48],['Ingegnere energetico',53,45],['Ufficiale del reattore',48,31]
];
function coords(node,o){for(const k of ['x','y','w'])if(o[k]!==undefined)node.style.setProperty('--'+k,o[k]+'%');}
function updateMask(id,img){try{const c=document.createElement('canvas'),s=Math.min(1,370/img.naturalWidth);c.width=Math.ceil(img.naturalWidth*s);c.height=Math.ceil(img.naturalHeight*s);const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,c.width,c.height);masks.set(id,ctx.getImageData(0,0,c.width,c.height));}catch{masks.delete(id);}}
for(const [id,b] of Object.entries(B)){
 const ombra=document.createElement('div');ombra.className='ombra';coords(ombra,b);
 const img=document.createElement('img');img.className='edificio';img.alt='';img.dataset.edificio=id;img.id='e-'+id;coords(img,b);
 img.addEventListener('load',()=>updateMask(id,img));q('#strutture').append(ombra,img);buildingEls.set(id,img);
 const circuito=FulmineRestauri.decora(id);circuito.classList.add('impianto');coords(circuito,b);circuito.dataset.impianto=id;circuito.setAttribute('hidden','');q('#strutture').append(circuito);restauri.set(id,circuito);
 const access=document.createElement('button');access.type='button';access.className='accesso';access.textContent=b.nome;access.onclick=()=>scegli(id);q('#scelte-accessibili').append(access);
}
people.forEach(([nome,x,y],i)=>{
 const bt=document.createElement('button');bt.type='button';bt.className='persona';bt.dataset.incontro=i+1;bt.setAttribute('aria-label','Incontro '+(i+1)+': '+nome);coords(bt,{x,y});
 const f=document.createElement('img');f.alt='';f.src=art('avatar-'+String(i+1).padStart(2,'0')+'.webp');bt.append(f);bt.onclick=()=>scegli(i);q('#personaggi').append(bt);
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
stage.addEventListener('click',e=>{if(scene==='citta'&&!e.target.closest('button'))scegli(pick(e));});
q('#pieno').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(app.requestFullscreen)await app.requestFullscreen();}catch{}};
q('#ottica').onclick=()=>entra('binocolo');
q('#azzera').onclick=()=>{stato=R.create();openFrom=null;scegli(null);};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(scene==='binocolo')entra('torre');else if(scene!=='citta')indietro();else scegli(null);}});
function scegli(id){scene='citta';sel=id;render();}
function entra(sc,id=sel){if(scene==='citta')openFrom=id;scene=sc;detail=id??detail;sel=null;render();}
function indietro(){const o=openFrom;openFrom=null;scegli(o);}
function azione(t,f,{alt=false,dis=false}={}){const b=document.createElement('button');b.type='button';b.textContent=t;b.className=alt?'secondario':'';b.disabled=dis;b.onclick=f;actions.append(b);}
function close(){azione('Chiudi',()=>scegli(null),{alt:true});}
function stateOf(id){return stato.riparati.has(id)?'ok':'rovina';}
function aggiornaEdifici(){for(const [id,im] of buildingEls){const url=art(id+'-'+stateOf(id)+'.webp');if(im.getAttribute('src')!==url){masks.delete(id);im.setAttribute('src',url);}im.dataset.inRilievo=String(sel===id&&scene==='citta');im.dataset.stato=stateOf(id);const circuito=restauri.get(id);circuito.toggleAttribute('hidden',stateOf(id)!=='ok');circuito.dataset.inRilievo=im.dataset.inRilievo;}}
function render(){
 app.dataset.scena=scene;app.dataset.boss=String(stato.boss);app.dataset.selezione=String(sel??'');app.dataset.riparati=String(stato.riparati.size);
 q('#hud-sfide').textContent=stato.wins.size+'/9 sfide';q('#hud-crediti').textContent=stato.crediti+' crediti Fulmine';
 aggiornaEdifici();
 for(const p of q('#personaggi').children)p.dataset.vinto=String(stato.wins.has(R.incontri[Number(p.dataset.incontro)-1]));
 for(let i=1;i<=3;i++){const open=stato.botole.has(i),l=q('[data-serratura="'+i+'"]'),h=q('[data-botola="'+i+'"]');l.disabled=open;h.dataset.aperta=String(open);h.textContent=open?'Aperta':'Chiusa';}
 const visible=scene!=='citta'||sel!==null;q('#azioni-pannello').hidden=!visible;q('#suggerimento').hidden=visible;q('#azzera').hidden=visible;actions.replaceChildren();
 let cat='',tit='',descr='';if(!visible)return;
 if(scene==='torre'){cat='TORRE · VETRATA';tit='La Biblioteca oltre Fulmine';descr='Dalla vetta, il binocolo punta oltre la città, verso la Biblioteca sul bordo della gola.';azione('Usa il binocolo',()=>entra('binocolo'));azione('Torna in città',indietro,{alt:true});}
 else if(scene==='binocolo'){cat='TORRE · BINOCOLO';tit='Biblioteca di Helios';descr='La stessa veduta sulla gola, ingrandita attorno alla Biblioteca.';azione('Torna alla finestra',()=>entra('torre'));azione('Torna in città',indietro,{alt:true});}
 else if(scene==='serrature'){cat='3 CHIAVI · 3 BOTOLE';tit='Camera delle serrature';descr=stato.botole.size+'/3 botole aperte con le chiavi di prova. Il contenuto non è deciso.';
 for(let i=1;i<=3;i++)if(!stato.botole.has(i))azione('Usa chiave '+i,()=>{R.apriBotola(stato,i);render()});
 azione('Torna in città',indietro,{alt:true});}
 else if(scene==='dettaglio'){const b=B[detail];cat='COLLAUDO · '+(stato.riparati.has(detail)?'RESTAURATO':'ROVINA');tit=b.nome;descr=b.info;
 const ritratto=q('#dettaglio .ritratto'),foto=ritratto.querySelector('img');foto.src=art(detail+'-'+stateOf(detail)+'.webp');ritratto.querySelector('svg')?.remove();if(stato.riparati.has(detail))ritratto.append(FulmineRestauri.decora(detail));
 if(detail==='arena'){tit='Soreno Nerqavol / Voltillery';descr=stato.boss?'Boss sconfitto nella simulazione. I restauri sono ora disponibili.':'Il combattimento non è collegato. Questa azione prova soltanto lo sblocco dei restauri.';if(!stato.boss)azione('Simula sconfitta del boss',()=>{R.sconfiggiBoss(stato);render()});}
 if(detail==='hangar')azione('Migliora macchine Fuoco',()=>{}, {dis:true});
 if(detail==='shop'){azione('Pacchetti Fuoco',()=>{q('#descrizione').textContent='Pacchetti Fuoco pagati in crediti Fulmine. Catalogo e prezzi da definire.'});azione('Migliora carte Fuoco',()=>{q('#descrizione').textContent='Miglioramenti per carte Fuoco in crediti Fulmine. Carte e costi da definire.'});}
 if(detail==='recupero')descr='Edificio ripristinato. Il contenuto non è ancora deciso.';
 azione('Torna in città',indietro,{alt:true});}
 else if(typeof sel==='number'){cat='INCONTRO '+(sel+1)+' / 09';tit=people[sel][0];descr='Esito simulato: le battaglie e i salvataggi non sono collegati.';const key=R.incontri[sel],n=stato.wins.has(key);azione(n?'Vittoria già simulata':'Simula vittoria',()=>{R.vittoria(stato,key);render()},{dis:n});close();}
 else {const b=B[sel],done=stato.riparati.has(sel);cat=done?'RESTAURATO · 1/1':'ROVINA · 0/1';tit=b.nome;descr=b.info+(done?' '+elementi[sel]:'');
 if(sel==='torre')azione('Entra',()=>entra('torre'));
 if(sel==='arena')azione(R.arenaAperta(stato)?'Entra nell’arena':'Ingresso chiuso',()=>entra('dettaglio'),{dis:!R.arenaAperta(stato)});
 if(!['torre','arena'].includes(sel)&&done){const name={hangar:'Apri officina',shop:'Apri shop',serrature:'Entra',recupero:'Entra'}[sel];azione(name,()=>entra(sel==='serrature'?'serrature':'dettaglio'));}
 if(!done){if(!stato.boss)azione('Restauro dopo il boss',()=>{},{dis:true,alt:true});
 else azione('Restaura · '+R.costo+' crediti di prova',()=>{R.ripara(stato,sel);render()},{dis:stato.crediti<R.costo});}
 close();}
 q('#categoria').textContent=cat;q('#titolo').textContent=tit;q('#descrizione').textContent=descr;
}
render();
})();
