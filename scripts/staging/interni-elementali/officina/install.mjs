import {waterCover} from './water-cover.mjs';
import {readFile, writeFile, copyFile} from 'node:fs/promises';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url));
export const localRooms=Object.freeze({
 acqua:{support:'acqua-maree-supporto.webp',mother:'acqua-maree-madre.webp'},
 metallo:{support:'metallo-acciaieria-supporto.webp',mother:'metallo-acciaieria-madre.webp'}
});
function once(input,anchor,value){
 if(input.split(anchor).length!==2)throw new Error('Interni Officine: riferimento non univoco: '+anchor.slice(0,90));
 return input.replace(anchor,value);
}
export function workshopRoom(source){
 if(source.includes('OFFICINA_CAMERE_LOCALI'))return source;
 source=once(source,'function mountReadyCity(k){',`const OFFICINA_CAMERE_LOCALI=Object.freeze(${JSON.stringify(localRooms)});
const localRoomURL=(city,side,fallback)=>new URL(
 city==='luce'?'luce-officina-sala.webp':city==='fulmine'?'fulmine-pedana.webp':
 OFFICINA_CAMERE_LOCALI[city]?.[side]||fallback,document.baseURI).href;
function mountReadyCity(k){`);
 source=once(source,`const roomArt=id==='luce'?new URL('./luce-officina-sala.webp',location.href).href:id==='fulmine'?new URL('./fulmine-pedana.webp',location.href).href:C().room;`,
 `const roomArt=localRoomURL(id,side,C().room);`);
 source=once(source,`  const optical=k==='luce'&&embeddedWorkshop;
  let approvedArt;
  if(optical){
   // Keeping Image alive until reveal also keeps the decoded foreground warm.
   approvedArt=new Image();
   approvedArt.src=new URL('./luce-officina-sala.webp',location.href).href;
   await approvedArt.decode();
   if(id!==k||ticket!==territoryToken)return;
  }`,
 `  // Decode the two actual rooms before returning the focus to the game.
  // Never reveal the selector or an old picture during a native entry.
  const paths=[...new Set(['support','mother'].map(side=>localRoomURL(k,side,payload.room)))];
  const decoded=await Promise.all(paths.map(async path=>{
   const picture=new Image();picture.src=path;await picture.decode();return picture;
  }));
  if(id!==k||ticket!==territoryToken)return;`);
 source=once(source,`  if(optical&&approvedArt.naturalWidth&&!$('inside').hidden){`,
 `  if(embeddedWorkshop&&decoded.every(art=>art.naturalWidth)&&!$('inside').hidden){`);
 source=once(source,`   if(k==='luce'&&embeddedWorkshop)parent.postMessage({type:'officina-collaudo:failed',city:k},location.origin);`,
 `   if(embeddedWorkshop)parent.postMessage({type:'officina-collaudo:failed',city:k},location.origin);`);
 source=once(source,`  if(embeddedWorkshop)enterWorkshop();`,`  if(embeddedWorkshop){
   $('inside').dataset.cittaOfficina='true';
   try{$('luce-workshop-title').textContent=frameElement?.title?.trim()||'Officina';}catch{$('luce-workshop-title').textContent='Officina';}
   enterWorkshop();
  }`);
 source=once(source,'</head>',`<style id="officina-titolo-territorio">
 #inside[data-citta-officina] .approved-village-panel-head{display:flex;align-items:center;min-height:46px;right:max(9px,env(safe-area-inset-right,0px));pointer-events:none}
 #inside[data-citta-officina] #exit{flex:none;pointer-events:auto}
 #inside[data-citta-officina] #luce-workshop-title{display:block;position:absolute;left:50%;transform:translateX(-50%);width:calc(100% - 104px);max-width:560px;margin:0;text-align:center;color:#ffebbe;font:700 clamp(15px,4.2vw,24px)/1.14 Georgia,serif;text-shadow:0 2px 6px #21170d}
 #inside[data-citta-officina] :is(.helios-tools,.bay-caption){display:none!important}
 </style></head>`);
 return source;
}
export function workshopEntry(source){
 if(source.includes('stage-room-decode-v1'))return source;
 source=once(source,`const optical=city==='luce';`,`const optical=true; // stage-room-decode-v1`);
 source=once(source,`progress.textContent='Apertura dell’Officina di Luce…';`,`progress.textContent='Apertura: '+label+'…';`);
 source=once(source,`progress.textContent='Impossibile aprire l’Officina di Luce.';`,`progress.textContent='Impossibile aprire: '+label+'.';`);
 return once(source,`  let watchdog;
  function failed(){
   clearTimeout(watchdog);
   if(!optical||!progress.isConnected)return;`,
 `  let watchdog, failedOnce=false;
  function failed(){
   clearTimeout(watchdog);
   if(failedOnce||!optical||!progress.isConnected)return;
   failedOnce=true;`);
}
export async function install(root){
 const office=join(root,'collaudo/officine');
 const coverStyle=await readFile(join(here,'water-cover.css'),'utf8');
 const files=[[join(office,'index.html'),s=>waterCover(workshopRoom(s),coverStyle)],
 [join(root,'campagna/officine-ingresso-staging.js'),workshopEntry]];
 const edits=await Promise.all(files.map(async([target,patch])=>[target,patch(await readFile(target,'utf8'))]));
 const assets=[...Object.values(localRooms).flatMap(entry=>Object.values(entry)),'acqua-paratia.webp','acqua-riflessi.webp','acqua-retro.webp','metallo-paratia.webp','metallo-scintille.webp','metallo-retro.webp'];
 await Promise.all(assets.map(name=>readFile(join(here,name))));
 await Promise.all([
 ...assets.map(name=>copyFile(join(here,name),join(office,name))),
 ...edits.map(([target,content])=>writeFile(target,content))
 ]);
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 if(!process.argv[2])throw new Error('Passare la directory radice del collaudo.');
 await install(resolve(process.argv[2]));
}
