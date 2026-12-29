(function(){
'use strict';
const q=s=>document.querySelector(s), R=globalThis.FulmineRegole;
const art=k=>globalThis.__SIX_ART__?.[k]||'./art/'+k;
const app=q('#app'),stage=q('#stage'),actions=q('#azioni'),menu=q('#azioni-pannello'),buildingEls=new Map(),masks=new Map(),restauri=new Map();
const jade=CityJade.panel(app,menu,()=>{
 leggiNumero=new Intl.NumberFormat(CityJade.lang);
 if(scene==='citta'&&typeof sel==='string')render();
}),words=CityJade.t;
const sceneInterne=Object.freeze({arena:'interno-arena.webp',recupero:'interno-recupero.webp',arenaRovina:'interno-arena-rovina.webp'});
const fondaliPronti=new Map();
function preparaInterno(nome){
 const url=art(nome);
 if(!fondaliPronti.has(url)){
  const im=new Image();im.decoding='async';im.src=url;fondaliPronti.set(url,im);
  im.decode().catch(()=>{});
 }
}
function preparaScene(){
 const l=Object.values(sceneInterne);let i=0;
 const prossimo=()=>{preparaInterno(l[i++]);if(i<l.length)setTimeout(prossimo,150);};
 prossimo();
}
if(typeof requestIdleCallback==='function')requestIdleCallback(preparaScene,{timeout:2100});
else setTimeout(preparaScene,850);
function cameraInterno(foto,spazio,nome){
 const url=art(nome);
 if(spazio.dataset.fondale===url)return;
 const marcatore=q('#caricamento-interno');
 spazio.dataset.fondale=url;spazio.dataset.pronto='attesa';marcatore.textContent='Caricamento…';
 foto.src=url;
 const pronto=()=>{if(spazio.dataset.fondale===url)spazio.dataset.pronto='si';};
 if(foto.complete&&foto.naturalWidth)pronto();
 else foto.decode().then(pronto,()=>{
  if(spazio.dataset.fondale!==url)return;
  delete spazio.dataset.fondale;spazio.dataset.pronto='errore';marcatore.textContent='Fondale non disponibile';
 });
 app.style.setProperty('--interno-retro','url("'+url+'")');
}

const B={
 centrale:{nome:'Centrale di Fulmine',x:24,y:27.6,w:16.5,info:'Sulla terrazza occidentale. Produce crediti ed energia Fulmine dopo il restauro.'},
 torre:{nome:'Torre d’osservazione',x:66.6,y:22.45,w:16.5,info:'Sulla piazzola della cresta, in fondo al sentiero. Dalla finestra si può osservare il panorama di Fulmine.'},
 hangar:{nome:'Officina di Fulmine',x:74,y:32.7,w:29,info:'Due postazioni separate per Madre e Supporto. Le lavorazioni disponibili sono di collaudo.'},
 shop:{nome:'Shop',x:24.6,y:42,w:28,info:'Pacchetti, carte singole, mazzi e scambi. Gli acquisti usano i crediti prodotti dalla Centrale di Fulmine.'},
 serrature:{nome:'Edificio delle quattro serrature',x:78,y:43.9,w:24,info:'Tre serrature usano frammenti comuni. L’ultima richiede il frammento speciale a due punte.'},
 recupero:{nome:'Stanza delle decisioni',x:19,y:52,w:20,info:'L’interno è visitabile dopo il restauro.'},
 arena:{nome:'Arena di Voltillery',x:46.5,y:66.8,w:75,info:'Qui ti attende Soreno Nerqavol. In collaudo puoi visitare senza duellare.'}
};
let stato=R.create(),sel=null,scene='citta',openFrom=null,detail=null;
const dialoghi=window.FulmineDialoghi,vol=window.VolteraEconomia;
const ponte=window.CampagnaPonte;const exteriorPaused=()=>dialoghi?.exteriorPaused===true;let sessionBossReward=false;
function economiaFulmine(){
 const balance={get:()=>stato.crediti,set:v=>{stato.crediti=v}};
 const e=CampagnaEconomia.create('Fulmine',{balance,persist:!!ponte?.active});
 if(e.status().level)stato.riparati.add('centrale');
 if(e.market.isRestored())stato.riparati.add('shop');
 if(e.workshop.isRestored())stato.riparati.add('hangar');
 return e;
}
let eco=economiaFulmine();
const motiviSpesa={inactive:'Prima restaura la Centrale.',credits:'Crediti Fulmine insufficienti.',energy:'Energia Fulmine insufficiente.',max:'La Centrale è già al livello massimo.',owned:'Il miglioramento è già attivo nella prova.',invalid:'Azione non disponibile.'};
const elementi={
 centrale:'La Centrale è in produzione.',
 torre:'La vetrata panoramica protegge il binocolo; sopra svetta il parafulmine.',
 hangar:'La baia aperta mostra dove si riparano e potenziano le macchine Fulmine.',
 shop:'La vetrina espone carte e pacchetti Fulmine.',
 serrature:'Sul portale si distinguono le tre chiusure, una per botola.',
 arena:'L’anello e le tribune sono stati ripristinati.',
 recupero:'L’ingresso è agibile.'
};
// Calibrated to the actual steps and paving in the 550×979 map. Array index
// is the permanent identity (GLB, portrait, R.incontri); never reorder it.
const people=[
 ['Juqelvessa',56.2,66.1,2.9,'Stipite destro dell’ingresso dell’arena'],
 ['Ingegnere dei sistemi',36.8,66.1,2.58,'Stipite sinistro dell’ingresso dell’arena'],
 ['Tecnico del sacrificio',58.8,46.2,2.58,'Scala della Camera delle serrature'],
 ['Operatrice degli scudi',47.5,74.4,2.77,'Piede della scalinata dell’arena'],
 ['Lirena Vessalun',42.0,42.5,2.20,'Scala dello Shop'],
 ['Tecnico di recupero',33.9,52.5,2.02,'Scala dell’edificio da recuperare'],
 ['Capomeccanico',57.8,34.2,1.94,'Scala dell’Hangar / Officina'],
 ['Ingegnere energetico',38.0,29.5,2.29,'Scala della Centrale di Fulmine'],
 ['Ufficiale del reattore',58.4,22.2,1.82,'Accesso alla Torre d’osservazione']
];
const marcia=Object.freeze([8,7,6,4,2,5,3,1,0]);
const numeroPasso=i=>marcia.indexOf(i)+1;
function coords(node,o){for(const k of ['x','y','w'])if(o[k]!==undefined)node.style.setProperty('--'+k,o[k]+'%');}
function updateMask(id,img){try{const c=document.createElement('canvas'),s=Math.min(1,370/img.naturalWidth);c.width=Math.ceil(img.naturalWidth*s);c.height=Math.ceil(img.naturalHeight*s);const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,c.width,c.height);masks.set(id,ctx.getImageData(0,0,c.width,c.height));}catch{masks.delete(id);}}
for(const [id,b] of Object.entries(B)){
 const ombra=document.createElement('div');ombra.className='ombra';ombra.dataset.edificio=id;coords(ombra,b);
 const gruppo=document.createElement('div');gruppo.className='edificio-unita';gruppo.dataset.edificio=id;coords(gruppo,b);
 const img=document.createElement('img');img.className='edificio';img.alt='';img.dataset.edificio=id;img.id='e-'+id;coords(img,b);
 img.addEventListener('load',()=>updateMask(id,img));gruppo.append(img);globalThis.FulmineVolumi?.mount(id,gruppo,img,masks);q('#strutture').append(ombra,gruppo);buildingEls.set(id,img);
 if(id==='arena'){
  for(const stato of ['rovina','ok']){
   const varco=document.createElement('img');varco.className='arena-varco';varco.dataset.varco=stato;
   varco.alt='';varco.setAttribute('aria-hidden','true');varco.src=art('arena-portale-'+stato+'.svg');gruppo.append(varco);
  }
 }
 if(id!=='centrale'&&id!=='arena'){
 const dettaglio=FulmineRestauri.dettaglia(id);dettaglio.classList.add('impianto','finiture');dettaglio.dataset.finitura=id;coords(dettaglio,b);gruppo.append(dettaglio);
 const circuito=FulmineRestauri.decora(id);circuito.classList.add('impianto');coords(circuito,b);circuito.dataset.impianto=id;circuito.setAttribute('hidden','');gruppo.append(circuito);restauri.set(id,{circuito,dettaglio});}
 const access=document.createElement('button');access.type='button';access.className='accesso';access.textContent=b.nome;access.onclick=()=>toccaEdificio(id);q('#scelte-accessibili').append(access);
}
const registro=q('#registro-sfidanti'), apriRegistro=q('#apri-sfidanti'), righeSfidanti=[];
const avatar=i=>dialoghi?.art('avatar',i)||art('avatar-'+String(i+1).padStart(2,'0')+'.webp');
const schedaVolto=i=>dialoghi?.art('ritratto',i)||art('ritratto-'+String(i+1).padStart(2,'0')+'.webp');
apriRegistro.onclick=()=>registro.showModal();
registro.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation();});
marcia.forEach((i,passo)=>{
 const [nome,x,y,altezza,posto]=people[i],numero=passo+1;
 const bt=document.createElement('button');bt.type='button';bt.className='persona';bt.dataset.incontro=i+1;bt.dataset.passo=numero;bt.dataset.posto=posto;bt.title=nome+' · '+posto;bt.setAttribute('aria-label','Incontro '+numero+': '+nome);bt.style.setProperty('--stat',altezza*1.66*1.08);coords(bt,{x,y});
 const f=document.createElement('img');f.alt='';f.src=avatar(i);
 const stemma=document.createElement('span');stemma.className='stemma-sfida';stemma.setAttribute('aria-hidden','true');stemma.innerHTML='<svg class="icona-sfida" viewBox="0 0 16 16" aria-hidden="true"><use href="#lame"></use></svg><span class="numero-sfida">'+(i+1)+'</span>';
 stemma.querySelector('.numero-sfida').textContent=numero;
 if(numero===8||numero===9)stemma.style.left=numero===8?'calc(50% - 13px)':'calc(50% + 13px)';
 const sagoma=document.createElement('span');sagoma.className='area-figura';sagoma.setAttribute('aria-hidden','true');
 bt.append(f,sagoma,stemma);bt.onclick=()=>dialoghi?dialoghi.talk(i):scegli(i);q('#personaggi').append(bt);
 const li=document.createElement('li'),riga=document.createElement('button'),ritratto=document.createElement('img'),voce=document.createElement('span'),nomeRiga=document.createElement('strong'),luogo=document.createElement('small'),esito=document.createElement('span');
 riga.type='button';riga.className='riga-sfida';riga.dataset.passo=numero;ritratto.alt='';ritratto.src=schedaVolto(i);nomeRiga.textContent=numero+'. '+nome;luogo.textContent=posto;esito.className='esito-sfida';voce.append(nomeRiga,luogo);riga.append(ritratto,voce,esito);li.append(riga);q('#lista-sfidanti').append(li);
 riga.onclick=()=>{registro.close();if(dialoghi)dialoghi.talk(i);else{scegli(i);actions.querySelector('button:not(:disabled)')?.focus();}};
 righeSfidanti.push({riga,esito,bt,stemma,nome,i,numero});
});
const chiavi=document.createElement('div'),botole=document.createElement('div');chiavi.className='parete';botole.className='pavimento';
let chiaveInCorso=0, timerChiave=0;
const motoRidotto=matchMedia('(prefers-reduced-motion: reduce)');
function usaChiave(n){
 if(chiaveInCorso||scene!=='serrature'||stato.botole.has(n))return;
 const b=chiavi.children[n-1];chiaveInCorso=n;b.dataset.gira='true';b.setAttribute('aria-busy','true');
 const apri=()=>{if(scene==='serrature'&&R.apriBotola(stato,n,officinaStage?.staged===true))render();
 b.removeAttribute('aria-busy');delete b.dataset.gira;chiaveInCorso=0;timerChiave=0;};
 if(motoRidotto.matches)apri();else timerChiave=setTimeout(apri,340);
}
function ripristinaChiave(){
 if(timerChiave)clearTimeout(timerChiave);
 if(chiaveInCorso){const b=chiavi.children[chiaveInCorso-1];delete b.dataset.gira;b.removeAttribute('aria-busy');}
 chiaveInCorso=0;timerChiave=0;
}
for(let n=1;n<=3;n++){
 const b=document.createElement('button'),f=document.createElement('div');
 b.type='button';b.className='serratura';b.dataset.serratura=n;b.setAttribute('aria-label','Usa chiave di prova '+n);
 b.innerHTML='<span class="numero-serratura">'+['I','II','III'][n-1]+'</span><svg class="chiave-di-prova" aria-hidden="true" viewBox="0 0 52 24"><path d="M17 9H47V13H42V17H37V13H18A8 8 0 1 1 17 9Z" fill="#b5844b" stroke="#291d15" stroke-width="2" stroke-linejoin="round"/><circle cx="10" cy="12" r="3" fill="#24211e"/><path d="M22 10H44" stroke="#efcc8e" stroke-width="1"/></svg>';
 b.onclick=()=>usaChiave(n);chiavi.append(b);
 f.className='botola';f.dataset.botola=n;f.innerHTML='<div class="botola-coperchio" aria-hidden="true"><i></i><i></i><i></i><span></span></div><span class="botola-esito" aria-live="polite"></span>';botole.append(f);
}
q('#serrature').append(chiavi,botole);
function pick(e){
 for(const [id,im] of [...buildingEls].sort((a,b)=>a[0]===sel?-1:b[0]===sel?1:Object.keys(B).indexOf(b[0])-Object.keys(B).indexOf(a[0]))){
 const b=im.parentElement.getBoundingClientRect(),m=masks.get(id),dx=(e.clientX-b.left)/b.width,dy=(e.clientY-b.top)/b.height;if(!m||dx<0||dy<0||dx>=1||dy>=1)continue;
 if(m.data[(Math.floor(dy*m.height)*m.width+Math.floor(dx*m.width))*4+3]>95)return id;
 }return null;
}
app.addEventListener('click',e=>{if(scene==='citta'&&!e.target.closest('button,#azioni-pannello'))toccaEdificio(pick(e));});
q('#pieno').onclick=async()=>{
 try{
  // Keep the Helios header and the city in the same fullscreen layer.
  const host=window.frameElement?.closest('#collaudo-fulmine')?.ownerDocument;
  const doc=host||document;
  if(doc.fullscreenElement)await doc.exitFullscreen();
  else await (host?.documentElement||app).requestFullscreen?.();
 }catch{}
};
function tornaAMappa(){
 if(window.parent===window){location.href='../';return;}
 window.parent.postMessage({type:'campagna2040:fulmine',exit:'mappa'},location.origin);
}
q('#apri-home').onclick=tornaAMappa;
const mira=q('#mira-binocolo'),veduta=q('#veduta');let ottica={x:58,y:38,z:1.55}, trascino=null;
const arrotonda=(n,min,max)=>Math.max(min,Math.min(max,n));
function miraA(x,y,z=ottica.z){
 ottica={x:arrotonda(x,25,75),y:arrotonda(y,29,75),z:arrotonda(z,1.35,2.38)};
 veduta.style.setProperty('--mira-x',ottica.x+'%');veduta.style.setProperty('--mira-y',ottica.y+'%');veduta.style.setProperty('--mira-z',ottica.z);
}
function apriOttica(){miraA(58,38,1.55);entra('binocolo');mira.focus({preventScroll:true});}
q('#ottica').onclick=apriOttica;
mira.addEventListener('pointerdown',e=>{mira.setPointerCapture(e.pointerId);trascino={id:e.pointerId,x:e.clientX,y:e.clientY};});
mira.addEventListener('pointermove',e=>{if(trascino?.id!==e.pointerId)return;const d=mira.getBoundingClientRect();
 miraA(ottica.x-(e.clientX-trascino.x)/d.width*72,ottica.y-(e.clientY-trascino.y)/d.height*72);
 trascino.x=e.clientX;trascino.y=e.clientY;
});
for(const tipo of ['pointerup','pointercancel','lostpointercapture'])mira.addEventListener(tipo,()=>{trascino=null;});
mira.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();
 miraA(ottica.x+(e.key==='ArrowRight'?4:e.key==='ArrowLeft'?-4:0),ottica.y+(e.key==='ArrowDown'?4:e.key==='ArrowUp'?-4:0));});
q('#azzera').onclick=()=>{stato=R.create();eco=economiaFulmine();openFrom=null;scegli(null);};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented&&scene!=='home'){if(scene==='binocolo')entra('torre');else if(scene!=='citta')indietro();else scegli(null);}});
function suonaEdificio(id,restauro=false){if(typeof id==='string')app.dispatchEvent(new CustomEvent('fulmine:edificio',{detail:{edificio:id,restauro}}));}
function scegli(id){if(scene==='serrature')ripristinaChiave();const nuovo=id!==sel;scene='citta';sel=id;render();if(nuovo)suonaEdificio(id);}
function toccaEdificio(id){
 const same=id===sel;if(!same&&id&&dialoghi?.deny(id))return;
 if(id)window.dispatchEvent(new CustomEvent("eclissi:r92-building",{detail:{id}}));
 if(same){scegli(null);return;}
 scegli(id);
}
function entra(sc,id=sel){if(scene==='citta')openFrom=id;scene=sc;detail=id??detail;sel=null;render();}
const arenaRipristinoKey='eclissi-fulmine-arena-restored-v1';
function conservaArenaRipristinata(){
 if(window.__eclissiStageStorage!==true||ponte?.active!==true||stato.boss!==true||!stato.riparati.has('arena'))return;
 try{localStorage.setItem(arenaRipristinoKey,'1');}catch{}
}
function caricaArenaRipristinata(){
 if(window.__eclissiStageStorage!==true||ponte?.active!==true||stato.boss!==true)return;
 try{if(localStorage.getItem(arenaRipristinoKey)==='1')stato.riparati.add('arena');}catch{}
}
const stageArenaRewardAmounts={"facile":15,"media":30,"difficile":45}, stageArenaRewardTiers={"1":"difficile","3":"media","9":"facile"};
 let stageArenaPending=null,stageArenaSequence=0;
 const stageArenaOpen=()=>window.__eclissiStageStorage===true&&ponte?.active===true&&!!window.frameElement&&vol.snapshot()?.boss===true&&vol.snapshot()?.restored.includes('arena')===true&&typeof eco.market.creditStageArena==='function';
 function installStageArenaBridge(){
  const frame=window.frameElement;if(!frame||Object.hasOwn(frame,'volteraArenaReward'))return;
  frame.volteraArenaReward=Object.freeze({accept(opponent,attempt){
   const pending=stageArenaPending;
   if(!stageArenaOpen()||!pending||pending.opponent!==opponent||pending.attempt!==attempt)return null;
   stageArenaPending=null;
   let finished=false;
   return Object.freeze({city:'fulmine',opponent,settle(){
    if(finished)return {ok:true,already:true};
    const receipt=eco.market.creditStageArena(attempt,pending.tier);
    if(receipt?.ok)finished=true;
    return receipt?.ok?{...receipt,element:'Crediti Fulmine',offered:stageArenaRewardAmounts[pending.tier]}:receipt;
   }});
  }});
 }
 function startStageArena(opponent){
  if(!stageArenaOpen()||!Object.hasOwn(stageArenaRewardTiers,opponent)||!Number.isInteger(opponent))return;
  installStageArenaBridge();
  const attempt=[Date.now(),++stageArenaSequence,Math.random().toString(36).slice(2)].join(':');
  stageArenaPending={opponent,attempt,tier:stageArenaRewardTiers[opponent]};
  parent.postMessage({type:'campagna2040:arena-elementale',opponent,attempt},location.origin);
 }
 
function entraArenaFulmine(){
 if(dialoghi){
  // La fase narrativa non accede al ponte delle battaglie, né scrive vittorie o premi.
  return window.FulmineArena.open({
   phaseControl:exteriorPaused()?undefined:{get:()=>vol.snapshot()?.arenaTrialPhase||null,set:value=>{vol.setArenaPhase(value);redrawVoltera();}},
   progress:()=>{const real=stageArenaOpen(),s=vol.snapshot();return {externalEncountersPaused:exteriorPaused(),crossCity:ponte?.active===true,tryout:false,dialogueTour:false,won:exteriorPaused()?stato.wins.size:window.__eclissiProgressionTrial?stato.wins.size:9,bossDefeated:exteriorPaused()?s?.boss===true:window.__eclissiProgressionTrial?stato.boss===true:s?.arenaTrialPhase?s.boss===true:dialoghi.after()||s?.boss===true,restored:stato.riparati.has('arena'),bossAvailable:ponte?.available('boss')===true,tryBoss:false,available:real?[9,3,1]:[],elementArena:real};},
   challenge:opponent=>{if(exteriorPaused()&&opponent==='boss')ponte?.challenge('boss');else startStageArena(opponent);},onSorenoDuel:exteriorPaused()?undefined:()=>parent.postMessage({type:'campagna2040:duello-soreno'},location.origin),
   onClose:()=>{scegli('arena');jade.focus();}
  });
 }
 const progress=()=>({
  crossCity:ponte?.active===true,
  tryout:window.__eclissiStageStorage===true,
  won:stato.wins.size,
  bossDefeated:stato.boss===true,
  restored:stato.riparati.has('arena'),
  bossAvailable:R.arenaAperta(stato)&&ponte?.available('boss')===true,
  tryBoss:ponte?.available('boss')===true,
  available:[9,3,1].filter(id=>ponte?.available(id)===true)
 });
 return window.FulmineArena.open({progress,challenge:id=>ponte?.challenge(id),trial:id=>parent.postMessage({type:'campagna2040:prova-arena-fulmine',opponent:id},location.origin),onClose:()=>{scegli('arena');jade.focus();}});
}
function apriInternoDialoghi(id){
 if(!vol.snapshot()?.restored.includes(id)){jade.notice('Puoi vedere l’esterno; restaura l’edificio prima di usarlo.');return false;}
 const open=()=>id==='recupero'?window.FulmineDecisioni.open({onClose:()=>{scegli('recupero');jade.focus();},onError:()=>jade.notice('La stanza non si è caricata. Riprova.')}):id==='arena'?entraArenaFulmine():id==='centrale'?window.FulmineCentrale.open({plant:eco.plant,treasureTotals:()=>eco.status(),onClose:()=>{scegli('centrale');jade.focus();}}):id==='shop'?entraMercato():id==='hangar'?entraOfficina():id==='serrature'?window.FulmineFrammento.open({centralOnline:()=>vol.snapshot()?.restored.includes('centrale')===true,claimFourth:()=>eco.market.creditStageFourth(),reservesClaimed:()=>eco.market.stageResourceClaimed?.(),onClose:()=>{scegli('serrature');jade.focus();}}):id==='torre'?window.FulmineTorre.open({onClose:()=>{scegli('torre');jade.focus();}}):entra('dettaglio');
 return dialoghi?dialoghi.enter(id,open):open();
}
function entraMercato(){
 if(!ponte?.active||!window.openCampaignMarket){jade.notice('Per usare lo Shop, entra in Fulmine dalla mappa del gioco.');return false;}
 return window.openCampaignMarket({city:'fulmine',eco,onClose:()=>{scegli('shop');jade.focus();}});
}
const officinaStage=window.CampagnaOfficina;
function entraOfficina(){
 if(officinaStage?.staged){
  officinaStage.open({city:'fulmine',label:'Officina di Fulmine',onClose:()=>{scegli('hangar');jade.focus();}});
  return;
 }
 if(!stato.riparati.has('hangar')||document.getElementById('officina-dialog'))return;
 const dialog=document.createElement('dialog');dialog.id='officina-dialog';dialog.setAttribute('aria-label','Officina di Fulmine');
 dialog.style.cssText='padding:0;border:0;margin:0;width:100%;height:100%;max-width:none;max-height:none;overflow:hidden;background:#141512';
 const frame=document.createElement('iframe');frame.title='Officina di Fulmine';frame.style.cssText='display:block;width:100%;height:100%;border:0';
 frame.src='./officina/?incorporata=1';dialog.append(frame);
 function listen(e){if(e.origin===location.origin&&e.source===frame.contentWindow&&e.data?.type==='officina-fulmine:exit')dialog.close();}
 window.addEventListener('message',listen);
 dialog.addEventListener('close',()=>{window.removeEventListener('message',listen);dialog.remove();scegli('hangar');jade.focus();},{once:true});
 document.body.append(dialog);dialog.showModal();
}
function indietro(){const o=openFrom;openFrom=null;scegli(o);}
function azione(t,f,{alt=false,dis=false,nota}={}){
 if(dis&&menu.dataset.posizione==='edificio'){
   const statoAzioni=q('#stato-azioni');
   statoAzioni.textContent=[statoAzioni.textContent,nota||t].filter(Boolean).join(' · ');
   statoAzioni.hidden=false;return;
 }
 const b=document.createElement('button');b.type='button';b.textContent=t;b.className=alt?'secondario':'';b.disabled=dis;b.onclick=f;
 if(menu.dataset.posizione==='edificio'&&t==='Chiudi'){b.classList.add('chiudi-edificio');b.setAttribute('aria-label','Chiudi');b.textContent='×';}
 actions.append(b);}
function azioneEconomica(label,operazione,esito,punto){
 azione(label,()=>{
  const r=operazione();render();
  if(punto&&scene==='dettaglio')q('#dettaglio').dataset.punto=punto;
  const out=q('#stato-azioni');out.hidden=false;out.textContent=r.ok?esito:(motiviSpesa[r.reason]||motiviSpesa.invalid);
 });
}
function costoDemo(tipo){
 const p=eco.status().prices[tipo];
 return p.credits+' cr. + '+p.energy+' energia';
}
const scalaCentrale=q('#livelli-centrale');
const tappaCentrale=[...scalaCentrale.children];
function aggiornaTappe(e){
 if(scalaCentrale.hidden)return;
 const costo=e.level===0?R.costo:e.nextUpgrade;
 tappaCentrale.forEach((item,i)=>{
  const n=i+1;
  let kind,label;
  if(n<e.level){kind='completo';label=words.complete;}
  else if(n===e.level){kind='attuale';label=words.current;}
  else if(n>e.level+1){kind='bloccato';label=words.pending;}
  else if(!stato.boss&&!officinaStage?.staged){kind='bloccato';label=words.after;}
  else if(!officinaStage?.staged&&e.credits<costo){kind='bloccato';label=words.need;}
  else{kind='disponibile';label=words.available;}
  if(item.dataset.tappa===kind&&item.lastElementChild.textContent===label)return;
  item.dataset.tappa=kind;
  if(kind==='attuale')item.setAttribute('aria-current','step');else item.removeAttribute('aria-current');
  item.lastElementChild.textContent=label;
 });
}
const riservaCentrale=q('#risorse-centrale');
const righeRisorse=[...riservaCentrale.querySelectorAll('dl')].map(riga=>({
 saldo:riga.querySelector('.saldo'),libero:riga.querySelector('.libero'),produzione:riga.querySelector('.produzione')
}));
let leggiNumero=new Intl.NumberFormat(CityJade.lang);
function aggiornaRiserva(e){
 if(riservaCentrale.hidden)return;
 const valori=[[e.marketCredits,e.marketCapacity,e.marketCreditsPerMinute],[e.energy,e.capacity,e.energyPerMinute]];
 valori.forEach(([saldo,capienza,rate],i)=>{
  const visibile=Number.isFinite(capienza);
  const scrive=(el,testo)=>{if(el.textContent!==testo)el.textContent=testo;};
  scrive(righeRisorse[i].saldo,leggiNumero.format(saldo)+' / '+(visibile?leggiNumero.format(capienza):'—'));
  scrive(righeRisorse[i].libero,words.free+': '+(visibile?leggiNumero.format(Math.max(0,capienza-saldo)):'—'));
  scrive(righeRisorse[i].produzione,'+'+leggiNumero.format(rate)+' / min');
 });
}
function aggiornaEconomia(){
 const e=eco.status();
 q('#hud-crediti').textContent=e.credits+' crediti Fulmine';
 aggiornaTappe(e);
 aggiornaRiserva(e);
 const out=q('#economia-dati');
 if(out.hidden)return;
 const valore='Energia Fulmine: '+e.energy+'/'+e.capacity;
 if(out.textContent!==valore)out.textContent=valore;
}
function close(){azione('Chiudi',()=>scegli(null),{alt:true});}
function stateOf(id){return stato.riparati.has(id)?'ok':'rovina';}
function allineaAzioni(){
 if(menu.hidden||menu.dataset.posizione!=='edificio'||typeof sel!=='string')return;
 const map=stage.getBoundingClientRect(),root=app.getBoundingClientRect(),b=B[sel];
 const x=map.left-root.left+map.width*b.x/100,y=map.top-root.top+map.height*b.y/100;
 if(globalThis.FulmineInterazione?.posiziona({app,stage,menu,sel,x,y,buildingEls,masks}))return;
 const margin=9,w=menu.offsetWidth, h=menu.offsetHeight;
 const left=Math.round(Math.max(margin,Math.min(x-w/2,root.width-w-margin)));
 const top=Math.round(Math.min(y+6,root.height-h-margin));
 menu.style.setProperty('--menu-x',left+'px');menu.style.setProperty('--menu-y',top+'px');
 menu.style.setProperty('--menu-freccia',Math.max(14,Math.min(w-14,x-left))+'px');
}
window.addEventListener('resize',allineaAzioni,{passive:true});
document.addEventListener('fullscreenchange',allineaAzioni);
if(typeof ResizeObserver==='function')new ResizeObserver(allineaAzioni).observe(menu);
function aggiornaEdifici(){for(const [id,im] of buildingEls){const shopLevel=id==='shop'&&stateOf(id)==='ok'?Math.max(1,Math.min(4,Number(eco.market.level?.()??1))):0;if(id==='shop')im.parentElement.dataset.r141ShopLevel=String(shopLevel);const url=shopLevel?new URL('../campagna/shop-livelli-r141/fulmine-shop-ok.webp',location.href).href:art(id+'-'+stateOf(id)+'.webp');if(im.getAttribute('src')!==url){masks.delete(id);im.setAttribute('src',url);}im.dataset.inRilievo=String(sel===id&&scene==='citta');im.dataset.stato=stateOf(id);im.parentElement.dataset.inRilievo=im.dataset.inRilievo;globalThis.FulmineVolumi?.sync(id,im,stateOf(id),id==='centrale'?eco.status().level:id==='shop'?shopLevel:0);const corredo=restauri.get(id);if(!corredo)continue;const {circuito,dettaglio}=corredo;circuito.toggleAttribute('hidden',stateOf(id)!=='ok');circuito.dataset.inRilievo=im.dataset.inRilievo;dettaglio.dataset.inRilievo=im.dataset.inRilievo;dettaglio.dataset.stato=stateOf(id);}}
const reasonsVoltera={normal:'Crediti normali insufficienti.',energy:'Energia Fulmine insufficiente.',slots:'Sono già attivi due restauri.',boss:'Prima sconfiggi Soreno nell’Arena.',already:'Restauro già avviato o completato.',prisms:'Prismi insufficienti.',quote:'Il preventivo è cambiato. Aprilo di nuovo.',storage:'Salvataggio non disponibile.'};
 const timerVoltera=ms=>{const sec=Math.max(0,Math.ceil(ms/1000));const h=Math.floor(sec/3600),m=Math.floor(sec/60)%60,s=sec%60;return (h?h+' h ':'')+m+' min '+String(s).padStart(2,'0')+' s';};
 function rushVoltera(id){
  const q=vol.quote(id);if(!q.ok){jade.notice(reasonsVoltera[q.reason]||'Restauro già concluso.');return;}
  if(!dialoghi?.rush){jade.notice('Preventivo: '+q.cost+' Prismi. Riapri il pannello per confermare.');return;}
  return dialoghi.rush(B[id].nome,q,()=>{const r=vol.finish(id,q.cost);
   if(!r.ok)jade.notice(reasonsVoltera[r.reason]||'Operazione non disponibile.');
   jade.focus();return r;
  });
 }
 let previousVoltera=null;
 function applyVoltera(){
  const s=vol.snapshot();if(!s)return;
  const old=previousVoltera;previousVoltera=s;
  stato.riparati=new Set(s.restored);
  // Only a new completed job, never an initially loaded or rewound save.
  if(old&&scene==='citta')for(const id of s.restored)if(!old.restored.includes(id)&&old.pending?.[id]){
   requestAnimationFrame(()=>window.EclissiImprovementVeil?.play(buildingEls.get(id),'restauro-'+id));
  }
  if(s.restored.includes('centrale')&&!eco.status().level)eco.activate(s.restoredAt?.centrale);
  if(s.restored.includes('shop')&&!eco.market.isRestored())eco.market.restore();
  if(s.restored.includes('hangar')&&!eco.workshop.isRestored())eco.workshop.restore();
  stato.boss=s.boss===true;stato.wins=new Set(Object.keys(s.wins).map(k=>R.incontri[Number(k)-1]).filter(Boolean));
  if(!old||old.boss!==s.boss||old.restored.includes('arena')!==s.restored.includes('arena'))app.dispatchEvent(new Event('fulmine:arena-progress'));
 }
 let redrawingVoltera=false;
 function redrawVoltera(){if(redrawingVoltera)return;redrawingVoltera=true;try{render();}finally{redrawingVoltera=false;}}
 window.addEventListener('eclissi:territory-shop-level',e=>{if(e.detail?.city==='fulmine')aggiornaEdifici();});
 function render(){
  applyVoltera();
 const risorse=eco.status();q('#economia-dati').hidden=true;
 scalaCentrale.hidden=true; // Deposits have independent progression inside the staged Centrale.
 riservaCentrale.hidden=scalaCentrale.hidden;
 aggiornaTappe(risorse);
 aggiornaRiserva(risorse);
 app.dataset.scena=scene;app.dataset.boss=String(stato.boss);app.dataset.selezione=String(sel??'');app.dataset.riparati=String(stato.riparati.size);
 mira.hidden=scene!=='binocolo';app.dataset.interno=scene==='dettaglio'?(detail||''):'';
 app.dataset.torreIntegra=String(stato.riparati.has('torre'));
 app.dataset.centraleAttiva=String(stato.riparati.has('centrale'));
 q('#nome-scena').textContent=scene==='home'?'Home':'Voltèra';
 q('#occhiello-scena').textContent=scene==='home'?'CAMPAGNA 2040 · MAPPA':'CAMPAGNA 2040 · TERRITORIO 01';
 q('#apri-home').hidden=scene!=='citta';
 q('#hud-crediti').hidden=scene==='home';
 q('#hud-sfide').textContent=stato.wins.size+'/9';apriRegistro.hidden=scene!=='citta';q('#hud-crediti').textContent=(officinaStage?.staged?'∞':stato.crediti)+' crediti Fulmine';
 aggiornaEdifici();
 righeSfidanti.forEach(({riga,esito,bt,stemma,nome,i,numero})=>{
 const vinto=stato.wins.has(R.incontri[i]);
 bt.dataset.vinto=String(vinto);bt.setAttribute('aria-label','Incontro '+numero+': '+nome+(vinto?' (vinto)':''));
 bt.setAttribute('aria-pressed',String(scene==='citta'&&sel===i));
 const libero=dialoghi?.after()===true;stemma.querySelector('use').setAttribute('href',vinto||libero?'#spunta':'#lame');riga.dataset.vinto=String(vinto);esito.textContent=libero?'Amichevole':vinto?'Vinto':'Da sfidare';
 });
 const ritrattoSfida=q('#ritratto-sfidante');const isPerson=scene==='citta'&&typeof sel==='number';ritrattoSfida.hidden=!isPerson||q('[data-incontro="'+(sel+1)+'"]')?.dataset.modelo==='3d';if(isPerson)ritrattoSfida.src=schedaVolto(sel);
 for(let i=1;i<=3;i++){const open=stato.botole.has(i),l=q('[data-serratura="'+i+'"]'),h=q('[data-botola="'+i+'"]');l.disabled=open;h.dataset.aperta=String(open);h.querySelector('.botola-esito').textContent=open?'Botola '+i+' aperta':'';}
 const visible=scene!=='home'&&(scene!=='citta'||sel!==null);menu.dataset.posizione=scene==='citta'&&typeof sel==='string'?'edificio':'scena';menu.hidden=!visible;q('#suggerimento').hidden=visible||scene==='home';q('#azzera').hidden=visible||scene==='home';actions.replaceChildren();q('#stato-azioni').textContent='';q('#stato-azioni').hidden=true;
 const onBuilding=visible&&menu.dataset.posizione==='edificio';
 if(!onBuilding)jade.hide();
 let cat='',tit='',descr='';if(!visible)return;
 if(scene==='torre'){cat='TORRE · OSSERVATORIO';tit='La parte alta di Fulmine';descr='Dalla finestra si segue la cresta fino ai parafulmini in lontananza.';azione('Usa il binocolo',apriOttica);azione('Torna in città',indietro,{alt:true});}
 else if(scene==='binocolo'){cat='TORRE · OTTICA';tit='Panorama di Fulmine';descr='Trascina per seguire la cresta. Da tastiera, usa le frecce.';azione('Avvicina',()=>miraA(ottica.x,ottica.y,ottica.z+.22));azione('Allontana',()=>miraA(ottica.x,ottica.y,ottica.z-.22),{alt:true});azione('Torna alla finestra',()=>entra('torre'),{alt:true});azione('Torna in città',indietro,{alt:true});}
 else if(scene==='serrature'){cat='3 CHIAVI · 3 BOTOLE';tit='Camera delle serrature';descr=stato.botole.size+'/3 botole aperte con le chiavi di prova. Il contenuto non è deciso.';
 for(let i=1;i<=3;i++)if(!stato.botole.has(i))azione('Usa chiave '+i,()=>usaChiave(i));
 azione('Torna in città',indietro,{alt:true});}
 else if(scene==='dettaglio'){
 const spazio=q('#dettaglio'),foto=q('#foto-interno'),b=B[detail];
 spazio.dataset.punto='centro';spazio.dataset.lingua=detail;spazio.dataset.aperto=String(stato.boss);
 cameraInterno(foto,spazio,detail==='arena'&&!stato.riparati.has('arena')?sceneInterne.arenaRovina:sceneInterne[detail]);
 cat='COLLAUDO · '+(stato.riparati.has(detail)?'RESTAURATO':'ROVINA');tit=b.nome;descr=b.info;
 if(detail==='arena'){
   cat='ARENA · PEDANA';tit='Soreno Nerqavol / Voltillery';
   descr=stato.boss?'Boss sconfitto. Solo nella prova: 300 crediti Fulmine più 50 per collaudare la Centrale.':'Il combattimento non è collegato. Questa azione prova soltanto lo sblocco dei restauri.';
   if(ponte?.active){
    descr='La sfida usa la battaglia e i salvataggi del gioco.';
    azione(stato.boss?'Riaffronta il boss':'Sfida il boss',()=>ponte.challenge('boss'),{dis:!ponte.available('boss')});
   }else if(!stato.boss)azione('Simula sconfitta del boss',()=>{R.sconfiggiBoss(stato);render()});
 }
 if(detail==='recupero'){
   cat='RESTAURO · SOGLIA';tit='Edificio da recuperare';
   descr='L’atrio è tornato agibile. Il portone interno resta sigillato; il contenuto non è ancora deciso.';
   azione('Esamina il sigillo',()=>{spazio.dataset.punto='sigillo';q('#descrizione').textContent='Il sigillo Fulmine è integro. La soglia è visitabile, ma il portone resta chiuso.';});
 }
 azione('Torna in città',indietro,{alt:true});}
 else if(typeof sel==='number'){cat='SFIDANTE '+numeroPasso(sel)+' / 09';tit=people[sel][0];descr=people[sel][4]+' · Incontro di prova.';const key=R.incontri[sel],n=stato.wins.has(key);if(ponte?.active){
  descr=people[sel][4];const id=sel+1,available=ponte.available(id);
  azione(available?(n?'Riaffronta':'Sfida'):'Incontro non ancora disponibile',()=>ponte.challenge(id),{dis:!available});
 }else azione(n?'Vittoria già simulata':'Simula vittoria',()=>{R.vittoria(stato,key);render()},{dis:n});close();}
 else {const b=B[sel],done=stato.riparati.has(sel);cat=done?'RESTAURATO · 1/1':'ROVINA · 0/1';tit=b.nome;descr=b.info+(done?' '+elementi[sel]:'');
 if(sel==='centrale'&&done)cat='RICOSTRUITA';
 }
 q('#categoria').textContent=cat;q('#titolo').textContent=tit;const descrizione=q('#descrizione');descrizione.textContent=descr;
 if(onBuilding){
  const central=sel==='centrale',done=stato.riparati.has(sel),locked=sel==='arena'&&!(exteriorPaused()?ponte?.available('boss')||stato.boss:R.arenaAperta(stato))&&!officinaStage?.staged;
  const buttons=[];
  const id=sel, w=vol.snapshot();
  const preBossArena=id==='arena'&&w?.boss!==true;
  if(preBossArena){
   if(ponte?.available('boss')===true)buttons.push({kind:'enter',caption:'Sfida il boss',fire:()=>{if(sel==='arena'&&vol.snapshot()?.boss!==true&&ponte?.available('boss')===true)return entraArenaFulmine();return false;}});
  }else if(done)buttons.push({kind:'enter',fire:()=>apriInternoDialoghi(id)});
  const job=w?.pending[id], spec=vol.builds[id];
  const missingPris=spec&&w?.unlimitedPrisms?vol.prismCost({normal:Math.max(0,spec.normal-w.normal),energy:Math.max(0,spec.energy-w.energy)}):0;
  const info=!w?'Salvataggio non disponibile':job?'Restauro in corso · '+timerVoltera(job.due-w.now):done?'Restaurato':
    id==='arena'&&!w.boss?'Prima sconfiggi Soreno nell’Arena.':spec.normal+' crediti normali'+(spec.energy?' + '+spec.energy+' Energia Fulmine':'')+' · '+spec.minutes+' min · '+Object.keys(w.pending).length+'/2 cantieri'+(missingPris?' · Mancante: '+missingPris+' Prismi di prova':'');
  if(job)buttons.push({kind:'upgrade',caption:'Completa prima',fire:()=>rushVoltera(id)});
  else if(w&&!done&&!preBossArena)buttons.push({kind:central?'rebuild':'restore',caption:central?'Ricostruisci':'Restaura',fire:()=>{
   const apply=(yes)=>vol.start(id,yes);
   const report=result=>{
    if(!result.ok)jade.notice(reasonsVoltera[result.reason]||'Restauro non disponibile.');
    else if(result.prisms)jade.notice('Restauro avviato. Quota mancante coperta da '+result.prisms+' Prismi di prova.');
    jade.focus();
   };
   const read=()=>{
    const snap=vol.snapshot(),spec=vol.builds[id];
    if(!snap||!spec||snap.restored.includes(id)||snap.pending[id]||(id==='arena'&&!snap.boss)||Object.keys(snap.pending).length>=2)return null;
    const paidNormal=Math.min(snap.normal,spec.normal),paidEnergy=Math.min(snap.energy,spec.energy);
    const missing={normal:spec.normal-paidNormal,energy:spec.energy-paidEnergy};
    const normal='Crediti normali',energy='Energia Fulmine';
    return {ok:true,total:[[normal,spec.normal],[energy,spec.energy]],paid:[[normal,paidNormal],[energy,paidEnergy]],
     short:[[normal,missing.normal],[energy,missing.energy]],prisms:vol.prismCost(missing),detail:spec.minutes+' min · Saldo invariato fino alla conferma.'};
   };
   dialoghi?.previewPayment({id:'preventivo-restauro-voltera',title:'Costo del restauro · '+B[id].nome,read,
    valid:()=>scene==='citta'&&sel===id,onInvalid:()=>jade.notice('Restauro non disponibile.' )})
    .then(accepted=>{
     if(!accepted||scene!=='citta'||sel!==id)return;
     const live=read();
     if(!live||JSON.stringify(live)!==JSON.stringify(accepted)){jade.notice('Il preventivo è cambiato. Controlla il costo aggiornato.');return;}
     report(apply(accepted.prisms));
    });
   
  }});
  if(id==='shop'&&done&&eco.market.level?.()>0&&eco.market.level()<4)buttons.push({kind:'upgrade',caption:'Migliora',fire:()=>window.upgradeCampaignMarket?.({city:'fulmine',eco,target:buildingEls.get(id),valid:()=>scene==='citta'&&sel===id,onUpdate:()=>{render();jade.focus()}})});
  jade.show({city:'fulmine',id:sel,node:buildingEls.get(sel),label:tit,buttons,
    restored:done,entryNote:locked?words.locked:Jade.words(CityJade.lang).restore,
    level:id==='shop'?eco.market.level?.():null,exit:()=>scegli(null),summary:done?words.done:words.ruin,
    description:id==='centrale'?(CityJade.lang==='en'?'Produces Lightning Credits and Energy. Enter the restored plant to view stocks, output and independent upgrades.':'Produce Crediti ed Energia Fulmine. Entra nella centrale restaurata per consultare scorte, resa e potenziamenti dei due depositi.'):undefined,status:info});
 }
 allineaAzioni();
}
render();
dialoghi?.mount({app,people,select:scegli});
window.addEventListener('voltera:economia',()=>queueMicrotask(redrawVoltera));
setInterval(()=>{aggiornaEconomia();const s=vol.snapshot();if(scene==='citta'&&s?.pending[sel])redrawVoltera();},1000);
if(ponte?.active){
 q('#azzera').hidden=true;
 ponte.subscribe(snapshot=>{
  if(exteriorPaused()&&snapshot.bossDefeated===true)vol.confirmBossDefeated?.();
  redrawVoltera();
  app.dispatchEvent(new Event('fulmine:arena-progress'));
 });
}
})();
