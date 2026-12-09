import React,{useEffect,useRef,useState} from 'react';
import {cardDisplayFacePath,card} from '../fleetNext/rules.js';
import {cardTextName} from '../cardTextPresentation.js';
import {starterMotherCardAsset} from './starterMotherArt.js';
import {useWorldLocale} from './worldUiLocale.js';
import {categoryOf} from './progressionCatalog.js';
import './StarterSelectionScene.css';
const back='/assets/authored-reward-art/deck-back-preview.webp';
const styleNames={balanced:['Equilibrato','Balanced'],offensive:['Offensivo','Offensive'],defensive:['Difensivo','Defensive']};
const styleDescriptions={balanced:['Raffiche, difese e recupero per affrontare ogni elemento.','A flexible mix of attacks, defense and recovery.'],offensive:['Più Robot Attack per mantenere la pressione.','More Robot Attack cards to maintain pressure.'],defensive:['Contromisure e recupero per resistere agli attacchi.','Counters and recovery to survive sustained pressure.']};
const categoryNames={Energia:'Energy','Robot Attack':'Robot Attack',Strategia:'Strategy',Counter:'Counter',Terreno:'Terrain',Personaggio:'Character'};
export function SceneCard({id,onClick,action,actionDisabled=false,index,quantity}){
 const def=card(id),name=cardTextName(def)||id,path=cardDisplayFacePath(id);
 return <div className="ds-physical-card" data-scene-card={id}><button className="ds-card-face" type="button" onClick={onClick} aria-label={name} disabled={!onClick}>{path?<img loading="lazy" src={path} alt={name} draggable={false}/>:<span>{name}</span>}{index!=null&&<i>{index}</i>}</button>{quantity!=null&&<small>×{quantity}</small>}{action&&<button className="ds-card-action" disabled={actionDisabled} onClick={action.onClick} aria-label={action.label}>{action.symbol}</button>}</div>;
}
export function StarterMotherScene({mothers,onChoose,renderMachine,notice}){
 const {locale,t}=useWorldLocale(),[index,setIndex]=useState(0),[showCard,setShowCard]=useState(false);const m=mothers[index];
 const step=n=>{setIndex(i=>(i+n+mothers.length)%mothers.length);setShowCard(false)};
 return <section className="ds-scene ds-mother-scene" aria-label={t('Madre iniziale','Starter Mother')} data-starter-step="1">
 <header className="ds-scene-head"><small>{t('ALLOGGIAMENTO FLOTTA','FLEET BAY')} · 01 / 02</small><h1>{t('Scegli la tua Madre','Choose your Mother')}</h1></header>
 {m&&<><div className="ds-stage" data-starter-mother={m.id||m.shipId}>
 <button className="ds-round ds-prev" onClick={()=>step(-1)} aria-label={t('Precedente','Previous')}>‹</button>
 <div className="ds-machine-object">{showCard?<img className="ds-mother-card" src={starterMotherCardAsset(m.shipId||m.id,locale)} alt={m.name}/>:renderMachine?.({kind:'mother',model:{...m,shipId:m.shipId||m.id,rarita:'Comune'}})||<img className="ds-mother-object-art" src={m.visual} alt={m.name}/>}</div>
 <button className="ds-round ds-next" onClick={()=>step(1)} aria-label={t('Successiva','Next')}>›</button>
 <button type="button" className="ds-view-toggle" aria-pressed={showCard} onClick={()=>setShowCard(v=>!v)}>{showCard?t('Modello 3D','3D model'):t('Carta originale','Original card')}</button>
 </div><div className="ds-indicators">{mothers.map((x,i)=><button key={x.id||x.shipId} aria-label={x.name} aria-pressed={i===index} onClick={()=>{setIndex(i);setShowCard(false)}}/>)}</div>
 <div className="ds-info"><small>{t('COMUNE','COMMON')} · {locale==='it'?m.elementLabel||m.elementIt:m.elementEn||m.elementId}</small><h2>{m.name||m.nome}</h2><p>{locale==='it'?m.roleLabel||m.roleIt:m.roleEn}</p><p className="ds-machine-description">{locale==='it'?m.descriptionIt||m.description:m.descriptionEn||m.description}</p><div className="ds-instruments">{Object.entries(m.stats||{}).filter(([k,v])=>typeof v==='number').map(([k,v])=><div key={k}><small>{t(k,({HP:'HP',Attacco:'Attack','Difesa %':'Defense %','Colpo rapido':'Quick hit','Colpo pesante':'Heavy hit'})[k]||k)}</small><strong>{v}</strong></div>)}</div><p className="ds-machine-meta">{t('Riparazione','Repair')} {m.repairMinutes} min · {t('Rapido','Quick')} 2 {t('energie','energy')} · {t('Pesante','Heavy')} 4 {t('energie','energy')}</p></div>
 <button className="ds-confirm" onClick={()=>onChoose?.(m.shipId||m.id)}>{t('Scegli ','Choose ')}{m.name||m.nome}</button></>}
 <p className="ds-notice" role="status">{notice}</p></section>
}
export function StarterDeckScene({decks,onChoose,notice}){
 const {locale,t}=useWorldLocale(),[index,setIndex]=useState(0),[inspect,setInspect]=useState(null),rail=useRef(null);const deck=decks[index];
 useEffect(()=>{rail.current?.scrollTo({left:0,behavior:'instant'});setInspect(null)},[index]);
 const step=n=>setIndex(i=>(i+n+decks.length)%decks.length),counts={};for(const id of deck?.cards||[]){const c=categoryOf(card(id));counts[c]=(counts[c]||0)+1;}
 return <section className="ds-scene ds-deck-scene" data-starter-step="2" aria-label={t('Mazzo iniziale','Starter deck')}>
 <header className="ds-scene-head"><small>{t('BANCO TATTICO','TACTICAL BENCH')} · 02 / 02</small><h1>{t('Scegli il tuo primo mazzo','Choose your first deck')}</h1></header>
 <div className="ds-deck-display" data-starter-deck={deck?.id}><button className="ds-round" onClick={()=>step(-1)} aria-label={t('Mazzo precedente','Previous deck')}>‹</button><div className="ds-deck-stack" aria-label={t('Mazzo di 40 carte','40-card deck')}>{[0,1,2].map(i=><img key={i} src={back} alt="" style={{'--i':i}}/>)}<strong>40</strong></div><button className="ds-round" onClick={()=>step(1)} aria-label={t('Mazzo successivo','Next deck')}>›</button></div>
 <div className="ds-info"><small>{t('40 CARTE COMUNI · GRATUITO','40 COMMON CARDS · FREE')}</small><h2>{deck&&t(...styleNames[deck.id])}</h2><p>{deck&&t(...styleDescriptions[deck.id])}</p><div className="ds-preset-dots">{decks.map((d,i)=><button key={d.id} aria-pressed={i===index} onClick={()=>setIndex(i)}>{t(...styleNames[d.id])}</button>)}</div><div className="ds-instruments ds-counts">{Object.entries(counts).map(([c,n])=><div key={c}><small>{t(c,categoryNames[c]||c)}</small><strong>{n}</strong></div>)}</div></div>
 <div className="ds-rail-title"><span>{t('Sfoglia le 40 carte','Browse all 40 cards')}</span><span>‹ ─── ›</span></div><div className="ds-card-rail" ref={rail} data-starter-card-rail>{deck?.cards.map((id,i)=><SceneCard key={id+':'+i} id={id} index={i+1} onClick={()=>setInspect(id)}/>)}</div>
 <button className="ds-confirm" onClick={()=>deck&&onChoose(deck.id)}>{t('Scegli mazzo ','Choose deck ')}{deck&&t(...styleNames[deck.id])}</button>
 {inspect&&<div className="ds-inspector" role="dialog" aria-label={t('Dettagli carta','Card details')}><button className="ds-round" onClick={()=>setInspect(null)} aria-label={t('Chiudi','Close')}>×</button><img src={cardDisplayFacePath(inspect)} alt={cardTextName(card(inspect))}/></div>}
 <p className="ds-notice" role="status">{notice}</p></section>
}
