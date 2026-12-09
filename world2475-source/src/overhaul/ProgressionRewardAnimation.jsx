import React,{useEffect,useRef,useState} from 'react';
import {playSound} from '../audio.js';
import {useWorldLocale} from './worldUiLocale.js';
import './ProgressionRewardAnimation.css';
const reducedMotion=()=>typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const cue=name=>{try{playSound(name);}catch{/* Audio must never change a receipt. */}};
export const rewardCue=cue;
const gradeClass={Comune:'common',Rara:'rare',Epica:'epic',Leggendaria:'legendary'};
const art='/assets/authored-reward-art/';
const enGrade={Comune:'Common',Rara:'Rare',Epica:'Epic',Leggendaria:'Legendary'};
function ShopCapsule({title,rarity,count,opening}){
 const grade=gradeClass[rarity]||'common',url=art+'pack-'+grade+'-front.webp';
 return <div className={'pr-capsule pr-authored-capsule '+(opening?'pr-opening':'')} data-grade={grade} aria-hidden="true">
 <div className="pr-capsule-shadow"/><div className="pr-authored-foil"><img className="pr-authored-pack-body" src={url} alt=""/><img className="pr-authored-pack-top" src={url} alt=""/></div>
 <img className="pr-authored-glow" src={art+'reward-glow.webp'} alt=""/>
 <div className="pr-authored-fan">{Array.from({length:Math.min(count,10)},(_,i)=><img key={i} alt="" src={art+'deck-back-preview.webp'} style={{'--i':i,'--n':Math.min(count,10)}}/>)}</div>
 </div>;
}
function PurchasedDeckDevice({count,opening}){return <div className={'pr-deck-device '+(opening?'pr-deck-opening':'')} data-purchase-object={count===1?'single':'deck'} aria-hidden="true">{Array.from({length:count===1?1:7},(_,i)=><img key={i} src={art+'deck-back-preview.webp'} alt="" style={{'--i':i}}/>)}</div>;}
function ChestDevice(){return <div className="pr-chest-device pr-authored-chest" aria-hidden="true"><img className="pr-authored-closed" src={art+'chest-closed.webp'} alt=""/><img className="pr-authored-open" src={art+'chest-open.webp'} alt=""/><img className="pr-authored-glow" src={art+'reward-glow.webp'} alt=""/></div>;}
export default function ProgressionRewardAnimation({receipt,renderCard,onClose}){
 const {t}=useWorldLocale();
 const reduce=useRef(reducedMotion()).current;
 const purchase=receipt.mode==='purchase',chest=receipt.mode==='chest';
 const [phase,setPhase]=useState(purchase?'payment':chest?'opening':'reveal');
 const [revealed,setRevealed]=useState(0),audioAt=useRef(0),openPlayed=useRef(false),root=useRef(null),rail=useRef(null),previousReveal=useRef(0);
 const total=receipt.cards.length;
 useEffect(()=>{root.current?.focus({preventScroll:true});},[]);
 useEffect(()=>{const delta=revealed-previousReveal.current;previousReveal.current=revealed;if(!rail.current)return;if(delta===1&&!reduce)rail.current.scrollTo({left:rail.current.scrollWidth,behavior:'smooth'});else if(delta>1)rail.current.scrollTo({left:0,behavior:'instant'});},[revealed,reduce]);
 useEffect(()=>{
  if(phase==='payment'){const t=setTimeout(()=>setPhase(total===1?'reveal':'sealed'),reduce?0:700);return()=>clearTimeout(t);}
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
 return <div className="pr-overlay" role="dialog" aria-modal="true" aria-label={total?t('Carte ottenute','Cards obtained'):chest?(receipt.sourceId?.startsWith('stars:')?t('Premio stelle','Star reward'):t('Premio forziere','Chest reward')):t('Ricompensa ottenuta','Reward received')} tabIndex={-1} ref={root} onKeyDown={e=>{if(e.key==='Escape')onClose?.();}}>
  <section className="pr-window" data-mode={receipt.mode} data-phase={phase}>
   <header className="pr-header"><div><small>{purchase?t('TRANSAZIONE SALVATA','TRANSACTION SAVED'):chest?t('PREMIO RISCATTATO','REWARD CLAIMED'):t('COLLEZIONE AGGIORNATA','COLLECTION UPDATED')}</small><h2>{receipt.title}</h2></div><button aria-label={t('Chiudi animazione','Close animation')} onClick={onClose}>×</button></header>
   <div className={'pr-receipt '+(phase==='payment'?'pr-payment':'')}>
    <div><small>{t('Prima','Before')}</small><b>{receipt.beforeCredits}</b></div><div className="pr-credit-chip" aria-hidden="true">◈</div><div><small>{t('Ora','Now')}</small><b>{receipt.afterCredits}</b></div>
    {receipt.debit>0&&<strong className="pr-debit" data-debit={receipt.debit}>−{receipt.debit} {t('crediti','credits')}</strong>}
    {receipt.awardedCredits>0&&<strong className="pr-credit-award" data-award={receipt.awardedCredits}>+{receipt.awardedCredits} {t('crediti','credits')}</strong>}
   </div>
   {purchase&&['payment','sealed','opening'].includes(phase)&&<>{total===40||total===1?<PurchasedDeckDevice count={total} opening={phase==='opening'}/>:<ShopCapsule title={receipt.title} rarity={receipt.rarity} count={total} opening={phase==='opening'}/>}<p>{phase==='payment'?t('Acquisto registrato','Purchase recorded'):phase==='sealed'?(total===40?t('Il mazzo è pronto. Sfoglia le carte.','The deck is ready. Browse the cards.'):t('Pacchetto pronto. Aprilo per scoprire le carte reali.','Pack ready. Open it to reveal your cards.')):t('Apertura in corso…','Opening…')}</p>{phase==='sealed'&&<button className="pr-primary" onClick={open}>{total===40?t('Apri mazzo','Open deck'):t('Apri pacchetto','Open pack')}</button>}</>}
   {chest&&phase==='opening'&&<><ChestDevice/><p>{t('Forziere aperto · ricompensa registrata','Chest opened · reward recorded')}</p></>}
   {phase==='reveal'&&<><h3>{total?t('Carte ottenute (','Cards obtained (')+total+')':t('Ricompensa ottenuta','Reward received')}</h3>{total>0&&<><div className="pr-reveal-progress"><progress max={total} value={revealed}/><span>{revealed}/{total}</span></div><div className="pr-reveal-grid" ref={rail} aria-label={t('Sfoglia le carte ottenute','Browse obtained cards')}>{receipt.cards.slice(0,revealed).map(row=><div key={row.index} className="pr-revealed-card" data-card-id={row.id} data-rarity={row.rarity} data-duplicate={row.duplicate?'true':'false'}><span className={'pr-copy-badge '+(row.duplicate?'duplicate':'new')}>{row.duplicate?t('DOPPIONE · ×','DUPLICATE · ×')+row.copies:t('NUOVA','NEW')}</span>{renderCard?.(row.id,row.copies)}<small className="pr-grade-label">{t(row.rarity,enGrade[row.rarity]||row.rarity)}</small></div>)}</div></>}</>}
   <footer className="pr-actions">{!complete?<button onClick={skip}>{phase==='reveal'?t('Mostra tutte le carte','Show all cards'):t('Salta animazione','Skip animation')}</button>:<button className="pr-primary" onClick={onClose}>{t('Continua','Continue')}</button>}</footer>
  </section>
 </div>;
}
