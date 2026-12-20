import {readFile,writeFile} from 'node:fs/promises';
import {basename,join,resolve} from 'node:path';

const root=resolve(process.argv[2]||'.');
if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(root)!=='dist-staging')throw Error('Solo nel gioco di collaudo.');
const cityPath=join(root,'campagna','territorio.js'),cssPath=join(root,'campagna','territorio.css');
const launchPath=join(root,'campagna','officine-ingresso-staging.js'),roomPath=join(root,'collaudo','officine','index.html');
const one=(source,oldText,newText,label)=>{
 if(source.split(oldText).length!==2)throw Error('Luce: aggancio non univoco: '+label);
 return source.replace(oldText,()=>newText);
};
let [city,css,launch,room]=await Promise.all([cityPath,cssPath,launchPath,roomPath].map(file=>readFile(file,'utf8')));
city=one(city,'const fondazioni={locks:[83.1,49.05,21.5,10.05],salvage:[86.55,67.1,25.9,9.15]};',
 // Ground anchors at the two visible path landings; dimensions follow the distance
 // of each building. Preserve individual ruin/restored artwork and its door hitbox.
 'const fondazioni={locks:[81.4,49.55,19.45,8.95],salvage:[84.15,67.3,22.8,8.2]};','fondazioni');
css+=`
/* Two separate buildings, their footprints stop short of terrace stonework. */
#app[data-citta="luce"] [data-edificio="locks"].edificio{
 --ombra-lato:.7%;--ombra-larga:82%;--ombra-profonda:10%;--ombra-fondo:#241c11b5;
}
#app[data-citta="luce"] [data-edificio="salvage"].edificio{
 --ombra-lato:1.75%;--ombra-larga:90%;--ombra-profonda:11%;--ombra-fondo:#302414b8;
}
#app[data-citta="luce"] :is([data-edificio="locks"],[data-edificio="salvage"]).edificio::before{
 bottom:-2%;transform:translateX(calc(-50% + var(--ombra-lato))) rotate(-3deg);
 background:radial-gradient(ellipse at 47% 48%,var(--ombra-fondo) 0%,#30211183 38%,#4032253c 59%,transparent 77%);
 opacity:.92;
}
#app[data-citta="luce"] [data-edificio="locks"]:not([aria-pressed=true]) :is(.edificio-foto,.volume-corpo){
 filter:brightness(.93) saturate(.91);
}
#app[data-citta="luce"] [data-edificio="salvage"]:not([aria-pressed=true]) :is(.edificio-foto,.volume-corpo){
 filter:brightness(.91) saturate(.91);
}
`;
launch=one(launch,"frame.referrerPolicy='same-origin';frame.src=shell.href;",`frame.referrerPolicy='same-origin';frame.src=shell.href;
  // Luce renders approved art behind this neutral interstitial until the child
  // has decoded it. Never show the workshop's legacy exterior to embedded users.
  const optical=city==='luce';
  const progress=document.createElement('div');
  if(optical){
   frame.style.visibility='hidden';
   progress.setAttribute('role','status');
   progress.style.cssText='position:absolute;inset:0;display:grid;place-content:center;text-align:center;padding:1rem;gap:.8rem;background:#141512;color:#f0dfb8;font:600 1rem system-ui';
   progress.textContent='Apertura dell’Officina di Luce…';
  }
  let watchdog;
  function failed(){
   clearTimeout(watchdog);
   if(!optical||!progress.isConnected)return;
   progress.textContent='Impossibile aprire l’Officina di Luce.';
   const back=document.createElement('button');back.type='button';back.textContent='Torna alla città';
   back.style.cssText='justify-self:center;cursor:pointer;color:inherit;background:#262b28;border:1px solid #bca46e;border-radius:.4rem;padding:.65rem 1rem;font:inherit';
   back.onclick=()=>dialog.close();progress.append(back);back.focus();
  }`,'iframe');
launch=one(launch,"if(e.origin===location.origin&&e.source===frame.contentWindow&&e.data?.type==='officina-collaudo:exit'&&e.data?.city===city)\n    dialog.close();",`if(e.origin!==location.origin||e.source!==frame.contentWindow||e.data?.city!==city)return;
   if(e.data.type==='officina-collaudo:exit')dialog.close();
   if(optical&&e.data.type==='officina-collaudo:failed')failed();
   if(optical&&e.data.type==='officina-collaudo:ready'&&progress.isConnected){
    clearTimeout(watchdog);progress.remove();frame.style.visibility='visible';
    try{frame.contentDocument?.getElementById('exit')?.focus({preventScroll:true});}catch{}
   }`,'segnale finestra');
launch=launch.replaceAll("window.removeEventListener('message',close);dialog.remove();currentDialog=null;","clearTimeout(watchdog);window.removeEventListener('message',close);dialog.remove();currentDialog=null;");
launch=one(launch,'dialog.append(frame);document.body.append(dialog);currentDialog=dialog;',`dialog.append(frame);
  if(optical){dialog.append(progress);watchdog=setTimeout(failed,22000);}
  document.body.append(dialog);currentDialog=dialog;`,'apertura');
room=one(room,"cell.querySelector('.workshop-room').src=C().room;",`const roomArt=id==='luce'?new URL('./luce-officina-sala.webp',location.href).href:id==='fulmine'?new URL('./fulmine-pedana.webp',location.href).href:C().room;
  const roomImage=cell.querySelector('.workshop-room');
  if(roomImage.getAttribute('src')!==roomArt)roomImage.src=roomArt;`,'sorgente interna');
room=one(room,"  if(id==='fulmine'||id==='luce')cell.querySelector('.workshop-room').src=new URL(id==='luce'?'./luce-officina-sala.webp':'./fulmine-pedana.webp',location.href);\n",'','rimozione doppio assegnamento');
room=one(room,'  Object.assign(CITY[k],payload);\n  mountReadyCity(k);',`  Object.assign(CITY[k],payload);
  const optical=k==='luce'&&embeddedWorkshop;
  let approvedArt;
  if(optical){
   // Keeping Image alive until reveal also keeps the decoded foreground warm.
   approvedArt=new Image();
   approvedArt.src=new URL('./luce-officina-sala.webp',location.href).href;
   await approvedArt.decode();
   if(id!==k||ticket!==territoryToken)return;
  }
  mountReadyCity(k);`,'decodifica');
room=one(room,"  if(embeddedWorkshop)enterWorkshop();\n }catch(error){\n  if(id===k&&ticket===territoryToken)indicateTerritory('failed');",`  if(embeddedWorkshop)enterWorkshop();
  if(optical&&approvedArt.naturalWidth&&!$('inside').hidden){
   parent.postMessage({type:'officina-collaudo:ready',city:k},location.origin);
  }
 }catch(error){
  if(id===k&&ticket===territoryToken){
   indicateTerritory('failed');
   if(k==='luce'&&embeddedWorkshop)parent.postMessage({type:'officina-collaudo:failed',city:k},location.origin);
  }`,'completamento');
await Promise.all([[cityPath,city],[cssPath,css],[launchPath,launch],[roomPath,room]].map(([f,s])=>writeFile(f,s)));
