import React from 'react';
import neriA from './residenti/shop-a.webp';
import neriB from './residenti/shop-b.webp';
import atlas from './marketStaff.webp';
import './marketStaff.css';

const EVENT='eclissi:home-market-clerk';
const STAFF={
 decks:{name:'Lia',role:'Addetta ai mazzi',stop:'decks',work:'controlla le confezioni',line:'Qui vedi com’è composto ogni mazzo. Aprilo per guardare le carte prima di acquistarlo.',x:18.8,y:77.5,h:38.2,ratio:.667,column:'0%',mask:'64%'},
 packs:{name:'Neri',role:'Venditore',stop:'packs',work:'controlla le buste appena arrivate',line:'Scegli una busta dallo scaffale. Dopo l’acquisto puoi aprirla qui e vedere le carte, una per una.',x:34.2,y:82.5,h:36.4,ratio:.554},
 singles:{name:'Elio',role:'Addetto alle carte singole',stop:'singles',work:'ispeziona una carta',line:'Qui puoi scegliere una carta precisa. Tocca quella che ti interessa per vederla da vicino e controllare il prezzo.',x:65.9,y:78.5,h:39.2,ratio:.667,column:'50%',mask:'66.5%'},
 swap:{name:'Vera',role:'Tecnica del banco scambi',stop:'swap',work:'controlla gli scarti con lo scanner',line:'Inserisci solo i doppioni richiesti. Lo scambio non prende mai l’ultima copia che hai di una carta.',x:92.4,y:82.8,h:38.2,ratio:.667,column:'100%'},
};
export function HomeMarketClerks({stop,overlay,canTalk}){
 if(globalThis.__eclissiStageStorage!==true||overlay)return null;
 return Object.values(STAFF).map(d=>{
  const active=stop===d.stop;
  const portrait=d.stop==='packs'?{url:neriA}:{url:atlas,column:d.column};
  return <button type="button" className="market-staff" key={d.stop} tabIndex={active?0:-1}
   data-staff-stop={d.stop} data-behind={!!d.mask} data-current={active}
   aria-hidden={active?undefined:true} aria-label={d.name+' · '+d.work}
   style={{'--staff-x':d.x+'%','--staff-y':d.y+'%','--staff-height':d.h+'%','--staff-ratio':d.ratio,
    '--staff-mask':d.mask,'--staff-column':d.column,'--staff-atlas':'url('+atlas+')'}}
   onClick={e=>{e.stopPropagation();if(active&&canTalk?.()!==false)window.dispatchEvent(new CustomEvent(EVENT,{detail:{...d,portrait}}));}}>
   {d.stop==='packs'?<><img src={neriA} alt="" draggable="false"/><img data-second="true" src={neriB} alt="" draggable="false"/></>:<span className="market-staff-figure" aria-hidden="true"/>}
  </button>;
 });
}
