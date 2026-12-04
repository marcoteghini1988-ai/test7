import React,{useEffect,useRef,useState} from 'react';
import {playSound} from '../audio.js';
import './ProgressionRewardAnimation.css';
const reducedMotion=()=>typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const cue=name=>{try{playSound(name);}catch{/* Audio must never change a receipt. */}};
export const rewardCue=cue;
const gradeClass={Comune:'common',Rara:'rare',Epica:'epic',Leggendaria:'legendary'};
function ShopCapsule({title,rarity,count,opening}){
 return <div className={'pr-capsule '+(opening?'pr-opening':'')} data-grade={gradeClass[rarity]||'common'} aria-hidden="true">
  <div className="pr-orbit pr-orbit-a"/><div className="pr-orbit pr-orbit-b"/><div className="pr-capsule-shadow"/>
  <div className="pr-foil-pack"><div className="pr-pack-top"><i/><i/><i/><i/></div><div className="pr-pack-face"><div className="pr-pack-crest"><b>◈</b><i/></div><strong>{title}</strong><small>{rarity||'COLLEZIONE'}</small><div className="pr-pack-count">{count}<span>CARTE</span></div><div className="pr-diag"/></div><div className="pr-pack-bottom"/></div>
  <div className="pr-opening-glow"/><div className="pr-card-fan">{[0,1,2].map(i=><span key={i}/>)}</div>
 </div>;
}
function ChestDevice(){return <div className="pr-chest-device" aria-hidden="true"><div className="pr-chest-beam"/><div className="pr-chest-cap"><i/><i/><i/></div><div className="pr-chest-body"><span>◈</span></div><div className="pr-chest-rays">{Array.from({length:8},(_,i)=><i key={i} style={{'--ray':i}}/>)}</div></div>;}
export default function ProgressionRewardAnimation({receipt,renderCard,onClose}){
 const reduce=useRef(reducedMotion()).current;
 const purchase=receipt.mode==='purchase',chest=receipt.mode==='chest';
 const [phase,setPhase]=useState(purchase?'payment':chest?'opening':'reveal');
 const [revealed,setRevealed]=useState(0),audioAt=useRef(0),openPlayed=useRef(false),root=useRef(null);
 const total=receipt.cards.length;
 useEffect(()=>{root.current?.focus({preventScroll:true});},[]);
 useEffect(()=>{
  if(phase==='payment'){const t=setTimeout(()=>setPhase('sealed'),reduce?0:700);return()=>clearTimeout(t);}
  if(phase==='opening'){const t=setTimeout(()=>setPhase('reveal'),reduce?0:850);return()=>clearTimeout(t);}
  if(phase==='reveal'&&revealed<total){
   const t=setTimeout(()=>setRevealed(v=>reduce?total:Math.min(total,v+1)),reduce?0:total>10?130:360);
   return()=>clearTimeout(t);
  }
 },[phase,revealed,total,reduce]);
 useEffect(()=>{
  if(phase!=='reveal'||revealed<=audioAt.current)return;
  // Each sequential real reveal has one cue. Bulk/reduced-motion display
  // uses the last grade once rather than overlapping forty sounds.
  if(revealed-audioAt.current===1)cue('reward:reveal:'+receipt.cards[revealed-1].rarity);
  else if(revealed>0)cue('reward:reveal:'+receipt.cards[revealed-1].rarity);
  audioAt.current=revealed;
 },[phase,revealed,receipt]);
 function open(){
  if(openPlayed.current)return;openPlayed.current=true;cue('reward:pack');setPhase('opening');
 }
 function skip(){
  if(purchase&&!openPlayed.current){openPlayed.current=true;cue('reward:pack');}
  setPhase('reveal');setRevealed(total);
 }
 const complete=phase==='reveal'&&revealed>=total;
 return <div className="pr-overlay" role="dialog" aria-modal="true" aria-label={total?'Carte ottenute':chest?(receipt.sourceId?.startsWith('stars:')?'Premio stelle':'Premio forziere'):'Ricompensa ottenuta'} tabIndex={-1} ref={root} onKeyDown={e=>{if(e.key==='Escape')onClose?.();}}>
  <section className="pr-window" data-mode={receipt.mode} data-phase={phase}>
   <header className="pr-header"><div><small>{purchase?'TRANSAZIONE SALVATA':chest?'PREMIO RISCATTATO':'COLLEZIONE AGGIORNATA'}</small><h2>{receipt.title}</h2></div><button aria-label="Chiudi animazione" onClick={onClose}>×</button></header>
   <div className={'pr-receipt '+(phase==='payment'?'pr-payment':'')}>
    <div><small>Prima</small><b>{receipt.beforeCredits}</b></div><div className="pr-credit-chip" aria-hidden="true">◈</div><div><small>Ora</small><b>{receipt.afterCredits}</b></div>
    {receipt.debit>0&&<strong className="pr-debit" data-debit={receipt.debit}>−{receipt.debit} crediti</strong>}
    {receipt.awardedCredits>0&&<strong className="pr-credit-award" data-award={receipt.awardedCredits}>+{receipt.awardedCredits} crediti</strong>}
   </div>
   {purchase&&['payment','sealed','opening'].includes(phase)&&<><ShopCapsule title={receipt.title} rarity={receipt.rarity} count={total} opening={phase==='opening'}/><p>{phase==='payment'?'Acquisto registrato':phase==='sealed'?'Pacchetto pronto. Aprilo per scoprire le carte reali.':'Apertura in corso…'}</p>{phase==='sealed'&&<button className="pr-primary" onClick={open}>{total===40?'Apri mazzo':'Apri pacchetto'}</button>}</>}
   {chest&&phase==='opening'&&<><ChestDevice/><p>Forziere aperto · ricompensa registrata</p></>}
   {phase==='reveal'&&<><h3>{total?'Carte ottenute ('+total+')':'Ricompensa ottenuta'}</h3>{total>0&&<><div className="pr-reveal-progress"><progress max={total} value={revealed}/><span>{revealed}/{total}</span></div><div className="pr-reveal-grid">{receipt.cards.slice(0,revealed).map(row=><div key={row.index} className="pr-revealed-card" data-card-id={row.id} data-rarity={row.rarity} data-duplicate={row.duplicate?'true':'false'}><span className={'pr-copy-badge '+(row.duplicate?'duplicate':'new')}>{row.duplicate?'DOPPIONE · ×'+row.copies:'NUOVA'}</span>{renderCard?.(row.id,row.copies)}<small className="pr-grade-label">{row.rarity}</small></div>)}</div></>}</>}
   <footer className="pr-actions">{!complete?<button onClick={skip}>{phase==='reveal'?'Mostra tutte le carte':'Salta animazione'}</button>:<button className="pr-primary" onClick={onClose}>Continua</button>}</footer>
  </section>
 </div>;
}
