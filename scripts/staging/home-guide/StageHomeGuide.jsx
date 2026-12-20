import React,{useEffect,useState} from 'react';
import {createPortal} from 'react-dom';
import './StageHomeGuide.css';

export const HOME_GUIDES={
 album:{name:'Mira',role:'Bibliotecaria',work:'riordina gli album',lines:[]},
 hangar:{name:'Tessa',role:'Meccanica',work:'controlla gli attrezzi',lines:[
  'Qui rimettiamo in sesto le macchine. La postazione centrale è per la Madre.',
  'Usa le frecce per raggiungere le postazioni di supporto disponibili.'
 ]},
 shop:{name:'Neri',role:'Venditore',work:'sistema la merce',lines:[
  'Cerchi carte o un mazzo? Scorri tra gli espositori e tocca quello che ti interessa.',
  'Dopo un acquisto puoi aprire il pacchetto qui. Le carte che scopri vanno in collezione.'
 ]},
 arena:{name:'Dario',role:'Allenatore',work:'controlla le sfide sul suo tablet',lines:[
  'Prima di entrare in plancia scegli l’ingresso della modalità che vuoi provare.',
  'Le sfide competitive hanno la loro classifica. Le partite della campagna partono invece dalla mappa.'
 ]},
 crypt:{name:'Iva',role:'Custode della Cripta',work:'cura le postazioni delle Madri',lines:[
  'Ogni postazione ha una storia. Scorri per scoprire a quale macchina appartiene.',
  'Quando riporti una Madre, trova il suo posto. Se è ancora danneggiato, restauralo prima di collocarla.'
 ]},
 events:{name:'Ada',role:'Addetta alle missioni',work:'aggiorna il registro delle sfide',lines:[
  'Qui trovi le missioni di oggi. Il registro ti fa vedere a che punto sei.',
  'Quando ne completi una, torna qui a ritirare la ricompensa.'
 ]},
};
const artwork=import.meta.glob('./residenti/*.webp',{eager:true,query:'?url',import:'default'});
const path=(room,pose)=>artwork['./residenti/'+room+'-'+pose+'.webp'];
const seenKey='eclissi.collaudo.home-guide.v2.';
const seenInMemory=new Set();
function hasSeen(room){
 try{return seenInMemory.has(room)||localStorage.getItem(seenKey+room)==='1';}catch{return seenInMemory.has(room);}
}
function markSeen(room){
 seenInMemory.add(room);
 try{localStorage.setItem(seenKey+room,'1');}catch{}
}

export default function StageHomeGuide({room}){
 if(globalThis.__eclissiStageStorage!==true||!HOME_GUIDES[room])return null;
 return <Resident key={room} room={room}/>;
}

function Resident({room}){
 const {name,role,work,lines}=HOME_GUIDES[room];
 const [guide,setGuide]=useState(()=>hasSeen(room)?null:0);
 const [help,setHelp]=useState(false);
 const [libraryState,setLibraryState]=useState({selected:false,book:false,inspection:false});
 useEffect(()=>{
  if(room!=='album')return;
  const observe=()=>{
   const scene=document.querySelector('.rr-scene.gallery');
   const book=!!scene?.querySelector('.g-book');
   const selected=!!scene?.querySelector('.wall-index button[aria-pressed="true"] img');
   const inspection=!!scene?.querySelector('.g-inspection');
   setLibraryState(old=>old.book===book&&old.selected===selected&&old.inspection===inspection?old:{book,selected,inspection});
  };
  const observer=new MutationObserver(observe);
  observer.observe(document.querySelector('.approved-village-home')||document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed']});
  observe();return()=>observer.disconnect();
 },[room]);
 const first=guide!==null;
 const line=room==='album'?
   libraryState.book?'Scorri sulle pagine per sfogliare. Le carte in trasparenza sono quelle che ti mancano.':
   libraryState.selected?'Quando l’album è salito, tocca la copertina per aprirlo.':
   'Tocca un simbolo sul menu a destra: dal pavimento salirà l’album di quella categoria.':
   lines[guide??0];
 const copy=first||help?(help&&room==='shop'?'Come posso aiutarti oggi?':line):null;
 const poseA=path(room,'a'),poseB=path(room,'b');
 const close=()=>{if(first){markSeen(room);setGuide(null);}setHelp(false);};
 const next=()=>{
  if(first&&room!=='album'&&guide+1<lines.length)setGuide(guide+1);
  else close();
 };
 const bookView=room==='album'&&(libraryState.book||libraryState.inspection);
 if(!poseA)return null;
 return createPortal(<div className="shg-residents" data-room={room} data-speaking={!!copy} data-book={bookView?'true':undefined}>
  <button className="shg-resident" type="button" aria-label={name+', '+role+'; '+work}
   aria-expanded={!!copy} title={role} onClick={()=>{
    if(first)return;
    setHelp(v=>!v);
   }}>
   <img className="shg-pose-a" src={poseA} alt="" draggable="false"/>
   {poseB&&<img className="shg-pose-b" src={poseB} alt="" draggable="false"/>}
  </button>
  {copy&&!libraryState.inspection&&<section className="shg-bubble" aria-label={'Parla '+name}>
   <img className="shg-portrait" src={poseB||poseA} alt="" draggable="false"/>
   <div className="shg-dialog-copy"><h3>{name} · {role}</h3><p aria-live="polite">{copy}</p>
   <div className="shg-bubble-actions">
    {first&&<button type="button" className="shg-skip" onClick={close}>Salta</button>}
    {(!first||room!=='album'||libraryState.book)&&<button type="button" onClick={next}>
     {first&&room!=='album'&&guide+1<lines.length?'Continua':first?'Ho capito':'Chiudi'}
    </button>}
   </div></div>
  </section>}
 </div>,document.body);
}
