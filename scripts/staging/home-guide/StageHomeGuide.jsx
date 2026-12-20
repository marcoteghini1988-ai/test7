import React,{useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {characterArt} from '../fleetNext/launchCharacters.js';
import './StageHomeGuide.css';

export const HOME_GUIDES={
 album:['Biblioteca','Archivista',5,'Tocca un simbolo sul menu laterale: dal pavimento salirà l’album della categoria. Tocca la copertina per aprirlo e scorri sulle pagine per sfogliarlo. Le carte in trasparenza sono quelle che ti mancano.'],
 hangar:['Officina','Capomeccanico',7,'Qui controlli e ripari la tua Madre. Nella postazione centrale puoi anche scegliere quale portare in battaglia. Le frecce ti portano alle postazioni di supporto disponibili.'],
 shop:['Mercato','Venditore',6,'Dal bancone scegli cosa vedere: pacchetti, carte singole, mazzi o scambi. Tocca un articolo per vedere cosa contiene e quanto costa. Un pacchetto contiene cinque carte: dopo l’acquisto, aprilo per scoprirle.'],
 arena:['Arena','Stratega di flotta',11,'Scegli una modalità tra quelle disponibili per vedere le regole e iniziare la sfida. Le modalità competitive hanno punteggi e classifiche: non confonderle con le sfide della campagna.'],
 crypt:['Cripta','Custode',13,'Scorri tra le postazioni per scoprire a quale Madre sono dedicate. Quando hai recuperato una Madre, segui la sua postazione: restaurala se necessario, poi colloca la macchina.'],
 events:['Eventi','Ufficiale di servizio',9,'Qui trovi le missioni giornaliere. Controlla gli obiettivi e l’avanzamento; torna qui quando ne completi uno per vedere le ricompense disponibili.'],
};
const seenKey='eclissi.collaudo.home-guide.v1.';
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
 return room==='album'?<LibraryGuide/>:<Guide key={room} room={room}/>;
}

function LibraryGuide(){
 const [step,setStep]=useState(()=>hasSeen('album')?null:'index');
 useEffect(()=>{
  if(!step||step==='pages')return;
  function observe(){
   const scene=document.querySelector('.rr-scene.gallery');
   const category=scene?.querySelector('.wall-index button[aria-pressed="true"] img');
   if(scene?.querySelector('.g-book'))setStep('pages');
   else if(step==='index'&&category)setStep('cover');
   else if(step==='cover'&&scene&&!category&&!scene.querySelector('.g-inspection'))setStep('index');
  }
  const changes=new MutationObserver(observe);
  changes.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-pressed']});
  observe();
  return ()=>changes.disconnect();
 },[step]);
 if(!step)return null;
 const copy={
  index:'Tocca un simbolo sul menu a destra: dal pavimento salirà l’album della categoria.',
  cover:'Quando l’album è salito, tocca la copertina per aprirlo.',
  pages:'Scorri verso sinistra o destra per girare pagina. Le carte in trasparenza sono quelle che ti mancano.',
 }[step];
 return createPortal(<aside className="shg-library" aria-label="Guida Biblioteca">
  <img src={characterArt('character-general-05',true,'it')} alt=""/>
  <p aria-live="polite">{copy}</p>
  <button type="button" onClick={()=>{markSeen('album');setStep(null);}}>{step==='pages'?'Ho capito':'Salta'}</button>
 </aside>,document.body);
}

function Guide({room}){
 const [first,setFirst]=useState(()=>!hasSeen(room));
 const [tip,setTip]=useState(false);
 const dialog=useRef(null);
 const previous=useRef(null);
 const [name,role,n,copy]=HOME_GUIDES[room];
 const art=characterArt('character-general-'+String(n).padStart(2,'0'),true,'it');
 useEffect(()=>{
  if(!first)return;
  const node=dialog.current;
  previous.current=document.activeElement;
  node.showModal();
  return ()=>{if(node.open)node.close();const target=previous.current;if(target?.isConnected&&target!==document.body)target.focus({preventScroll:true});};
 },[first]);
 function finish(){markSeen(room);setFirst(false);}
 return <>
  {room==='shop'&&!first&&<aside className="shg-seller" aria-label="Venditore del Mercato">
   {tip&&<div id="shg-seller-tip" className="shg-seller-tip"><p>Come posso aiutarti oggi?</p><p>{copy}</p></div>}
   <button type="button" aria-label="Venditore: Come posso aiutarti oggi?" aria-expanded={tip} aria-controls={tip?'shg-seller-tip':undefined} onClick={()=>setTip(v=>!v)}><img src={art} alt=""/><span aria-hidden="true">?</span></button>
  </aside>}
  {first&&createPortal(<dialog className="shg-guide" ref={dialog} onCancel={e=>{e.preventDefault();finish();}} aria-labelledby="shg-title" aria-describedby="shg-copy">
    <div className="shg-portrait"><img src={art} alt=""/></div>
    <div className="shg-text">
     <p className="shg-role">{role}</p>
     <h2 id="shg-title">{name}</h2><p id="shg-copy">{copy}</p>
     <div className="shg-actions"><button type="button" onClick={finish}>Salta</button><button type="button" autoFocus onClick={finish}>Ho capito</button></div>
    </div>
   </dialog>,document.body)}
 </>;
}
