import React,{useState,useEffect,useRef} from 'react';
import {PHASE16A_CAMPAIGN_PLANETS} from '../newCombat/phase16ACatalog.js';
import {worldRegion} from './worldCatalog.js';
import {CAMPAIGN_STAR_REWARDS,OFFICIAL_CARD_BY_ID} from './progressionCatalog.js';
import {VIRTUAL_PACKS} from './progressionEconomy.js';
import {competitionView,DAILY_RANKING_PRIZES,WEEKLY_RANKING_PRIZES} from './progressionCompetition.js';
import {regionStarRows,regionStarTotal,totalCampaignStars,MAX_CAMPAIGN_STARS} from './progressionStars.js';
import {claimCampaignStarReward,claimCompetitionReward,regionUnlocked} from './progressionState.js';
import {CardTile} from './ProgressionHub.jsx';
import ProgressionRewardAnimation,{rewardCue} from './ProgressionRewardAnimation.jsx';
import {rewardPresentation} from './progressionRewardPresentation.js';
import './ProgressionCommandCenter.css';
export const STAR_OBJECTIVE_LABELS=Object.freeze(['Vittoria','Vittoria con tutti i componenti della Madre integri','Vittoria con almeno il 50% HP della Madre']);
function RankTable({rows,kind}){
 return <div className="pc-rank"><div className="pc-rank-head"><span>Posizione</span><span>Partecipante</span><span>{kind==='daily'?'Migliore prova':'Punti'}</span></div>{rows.map(r=><div key={r.id} className={'pc-rank-row '+(r.isAi?'':'pc-player')+(r.rank<=3?' pc-podium':'')}><b>{r.rank}</b><span>{r.name}{r.isAi?<small> IA simulata</small>:<small> · Il tuo risultato</small>}</span><strong>{r.score}</strong></div>)}</div>;
}
function Stars({flags,celebrate=[]}){
 return <span className="pc-stars" aria-label={flags.filter(Boolean).length+' stelle su 3'}>{flags.map((v,i)=><span key={i} className={(v?'earned':'missing')+(celebrate[i]?' new':'')} title={STAR_OBJECTIVE_LABELS[i]}>{v?'★':'☆'}</span>)}</span>;
}
function chestLabel(r){
 if(r.kind==='credits')return r.credits+' crediti';
 if(r.kind==='pack')return VIRTUAL_PACKS.find(p=>p.id===r.packId)?.name||r.packId;
 return OFFICIAL_CARD_BY_ID[r.cardId]?.name||r.cardId;
}
function StarChest({reward,unlocked,claimed,opening,onClaim,readOnly}){
 return <button className={'pc-chest '+(claimed?'claimed':unlocked?'ready':'locked')+(opening?' opening':'')} disabled={readOnly||!unlocked||claimed||opening} onClick={onClaim} aria-label={'Forziere '+reward.stars+' stelle: '+(claimed?'riscattato':unlocked?'riscatta '+chestLabel(reward):'bloccato')}>
  <span className="pc-chest-graphic" aria-hidden="true"><i className="pc-chest-aura"/><i className="pc-chest-lid"/><i className="pc-chest-box"/><i className="pc-chest-lock"/></span>
  <strong>{reward.stars} ★</strong><small>{chestLabel(reward)}</small><small>{claimed?'Riscattato':unlocked?'Apri forziere':'Bloccato'}</small>
 </button>;
}
export default function ProgressionCommandCenter({state,inventory,nickname,onCommit,onBack,onEnterRegion,onChallenge,starCelebration,readOnly=false}){
 const [tab,setTab]=useState('campaign'),[now,setNow]=useState(Date.now()),[region,setRegion]=useState(1),[opening,setOpening]=useState(null),[reward,setReward]=useState(null),[notice,setNotice]=useState('');
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer);},[]);
 const rewardLock=useRef(false),animationTimer=useRef(null);useEffect(()=>()=>clearTimeout(animationTimer.current),[]);
 const comp=competitionView(state.competition,state.claimed,now,nickname),stars=state.campaignStars||{},total=totalCampaignStars(stars);
 const selected=worldRegion(region),rows=regionStarRows(stars,region);
 function claimStars(threshold){
  if(readOnly||rewardLock.current)return;
  const r=claimCampaignStarReward(state,inventory,threshold,{now});
  if(!r.ok){setNotice(r.reason);return;}
  rewardLock.current=true;
  const rec=rewardPresentation(r,inventory,{mode:'chest',title:'Forziere '+threshold+' stelle',sourceId:'stars:'+threshold});
  if(onCommit?.(r)===false){rewardLock.current=false;return;}
  rewardCue('reward:chest');setOpening(threshold);
  animationTimer.current=setTimeout(()=>{setOpening(null);setReward(rec);},window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?0:650);
 }
 function claimRanking(kind,period){
  if(readOnly||rewardLock.current)return;
  const r=claimCompetitionReward(state,inventory,kind,period,now);
  if(!r.ok){setNotice(r.reason);return;}
  rewardLock.current=true;const rec=rewardPresentation(r,inventory,{mode:'reward',title:'Premio classifica'});
  if(onCommit?.(r)===false){rewardLock.current=false;return;}
  setNotice('Premio classifica: +'+r.credits+' crediti');setReward(rec);
 }
 const isDaily=tab==='daily',rankingPrizes=isDaily?DAILY_RANKING_PRIZES:WEEKLY_RANKING_PRIZES;
 return <section className="ph-hub pc-center"><header className="ph-head"><button onClick={onBack}>‹ Villaggio</button><h1>Centro Comando</h1><div>{inventory.credits||0} crediti virtuali</div></header>
 <nav className="ph-tabs">{[['campaign','Mappa campagna'],['weekly','PvP settimanale'],['daily','Sfida giornaliera']].map(([id,label])=><button key={id} aria-pressed={tab===id} onClick={()=>setTab(id)}>{label}</button>)}</nav><p role="status">{notice}</p>
 {tab==='campaign'?<><div className="pc-progress"><strong>{total} / {MAX_CAMPAIGN_STARS} ★</strong><progress max={MAX_CAMPAIGN_STARS} value={total}/><small>Una stella per ogni obiettivo distinto; le stelle restano ottenute nei replay.</small></div><h2>Mappa degli obiettivi</h2><div className="pc-region-list">{PHASE16A_CAMPAIGN_PLANETS.map((p,i)=><button key={p.id} aria-pressed={region===p.id} onClick={()=>setRegion(p.id)}><strong>{i+1}. {p.name}</strong><small>{regionStarTotal(stars,p.id)}/30 ★ · {readOnly?'Visitabile in anteprima':regionUnlocked(state,p.id)?'Accessibile':'Bloccata'}</small></button>)}</div><h2>{selected?.title||selected?.name||'Regione '+region}</h2><ol className="pc-objectives">{STAR_OBJECTIVE_LABELS.map((label,i)=><li key={i}>★ {label}</li>)}</ol><div className="pc-sector-map">{rows.map(row=><article key={row.level}><strong>{row.level===10?'Boss':'Livello '+row.level}</strong><Stars flags={row.stars} celebrate={starCelebration?.planetId===region&&starCelebration?.sectorLevel===row.level?starCelebration.newStars:[]}/></article>)}</div><button disabled={!readOnly&&!regionUnlocked(state,region)} onClick={()=>onEnterRegion?.(region)}>Esplora questo luogo</button><h2>Forzieri delle stelle</h2><div className="pc-chests">{CAMPAIGN_STAR_REWARDS.map(r=><StarChest key={r.stars} reward={r} unlocked={total>=r.stars} claimed={state.claimed.includes('stars:'+r.stars)} opening={opening===r.stars} readOnly={readOnly||rewardLock.current} onClaim={()=>claimStars(r.stars)}/>)}</div></>:<>
 <p className="pc-offline">Classifica <b>locale simulata</b>. Tu contro 9 benchmark IA generati per il periodo, non altri giocatori reali. Solo le tue battaglie effettive determinano il tuo punteggio.</p>
 <h2>{isDaily?'Sfida del '+comp.day:'Settimana dal '+comp.week}</h2>
 {isDaily?<article className="pc-challenge"><strong>{comp.dailyChallenge.name}</strong><p>{comp.dailyChallenge.description}</p><small>Prove: {comp.dailyRecord.attempts} · Riuscite: {comp.dailyRecord.successful} · Miglior punteggio: {comp.dailyRecord.best}/1000</small><button onClick={()=>onChallenge?.('daily')}>Vai alla sfida nell’Arena</button></article>:<article className="pc-challenge"><strong>{comp.weeklyRecord.points} punti</strong><p>Vittoria +3 · Pareggio +1 · Sconfitta +0</p><small>{comp.weeklyRecord.wins} vittorie / {comp.weeklyRecord.matches} duelli</small><button onClick={()=>onChallenge?.('weekly')}>Vai ai duelli nell’Arena</button></article>}
 <RankTable rows={isDaily?comp.dailyRows:comp.weeklyRows} kind={tab}/>
 <h2>Premi dopo la chiusura del periodo</h2><div className="pc-prizes">{rankingPrizes.map((credits,i)=><div key={i}><strong>{i+1}°</strong><span>{credits} crediti</span></div>)}</div>
 <h3>Premi da riscattare</h3>{comp.pending.filter(r=>r.kind===tab).length===0?<p>Nessun premio disponibile.</p>:comp.pending.filter(r=>r.kind===tab).map(r=><article className="pc-pending" key={r.key}><span>{r.period} · {r.rank}° posto · {r.credits} crediti</span><button disabled={readOnly||!!reward} onClick={()=>claimRanking(r.kind,r.period)}>Riscatta</button></article>)}
 </>}
 {reward&&<ProgressionRewardAnimation receipt={reward} renderCard={(id,count)=><CardTile id={id} count={count}/>} onClose={()=>{rewardLock.current=false;setReward(null);}}/>}
 </section>;
}
