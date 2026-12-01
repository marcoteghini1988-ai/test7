// Transazioni fisiche delle Strategie sulla vera plancia di battaglia.
// I fronti sono quelli delle carte effettivamente coinvolte nell'evento.
import React,{useEffect,useState} from 'react';
import {card} from './fleetNext/rules.js';
import {cardTextName} from './cardTextPresentation.js';
import {FleetPileCardBack,FleetPileCardFace} from './FleetDeckPiles.jsx';
import {strategyCardScene} from './strategyCardRoutes.js';
import {STRATEGY_EFFECT_MS} from './strategyBattleTiming.js';
import './StrategyBattleEffects.css';

const name=id=>cardTextName(card(id))||id||'';
function detail(number,event){
 switch(number){
  case 1:return `${event.drawn?.length||0} carte dal mazzo alla mano`;
  case 2:return `${name(event.discardedId)} negli scarti · ${event.drawn?.length||0} pescate`;
  case 3:return `${name(event.selectedId)} in mano · le altre nel mazzo`;
  case 4:return `${name(event.selectedId)} dagli scarti alla cima del mazzo`;
  case 5:return `${name(event.discardedId)} negli scarti · due carte in mano`;
  case 6:return `${name(event.sacrificed)} negli scarti · ${name(event.searched)} in mano`;
  case 7:return `${event.seen?.length||0} carte scoperte e prese in mano`;
  case 8:return `${name(event.weaponCardId)} · prossimo colpo ai supporti +20`;
  case 9:return `${name(event.selectedId)} · ${card(event.selectedId)?.rarita||''} → ${card(event.evolvedTo)?.rarita||''}`;
  case 10:return `${name(event.selectedId)} nel mazzo avversario`;
  default:return '';
 }
}

function TravelingCard({route}){
 const {from,via,to}=route;
 const style={left:`${from[0]-27}px`,top:`${from[1]-41}px`,
  '--fx-mid-x':`${via[0]-from[0]}px`,'--fx-mid-y':`${via[1]-from[1]}px`,
  '--fx-end-x':`${to[0]-from[0]}px`,'--fx-end-y':`${to[1]-from[1]}px`,
  '--fx-duration':`${route.duration}s`,'--fx-delay':`${route.delay}s`};
 const flip=route.origin==='deck'&&route.destination==='deck'?'reveal-return':
  route.origin==='deck'?'reveal':route.destination==='deck'?'return':'face';
 return <div className={'strategy-fx-card'+(route.selected?' strategy-fx-card--selected':'')+
  (route.evolved?' strategy-fx-card--evolved':'')}
  style={style} data-strategy-moving-card={route.id} data-strategy-motion={route.key}
  data-strategy-from={route.origin} data-strategy-to={route.destination}
  aria-label={`${name(route.id)}: ${route.key}`}>
  <div className={'strategy-fx-card-inner strategy-fx-card-inner--'+flip}>
   <span className="strategy-fx-card-front"><FleetPileCardFace id={route.id}/></span>
   <span className="strategy-fx-card-back"><FleetPileCardBack/></span>
  </div>
  {route.boost&&<strong className="strategy-fx-buff">+20<br/><small>SUPPORTI</small></strong>}
 </div>;
}

function OpponentHand({hand}){
 if(!hand)return null;
 return <div className="strategy-fx-opponent-hand" aria-label="Carte nella mano avversaria">
  {hand.places.map(([x,y],i)=><span key={i} className="strategy-fx-hidden-card"
   style={{left:`${x-27}px`,top:`${y-41}px`}} data-strategy-opponent-hand={i}>
   <FleetPileCardBack/>
  </span>)}
  <span className="strategy-fx-opponent-label" style={{top:`${hand.places[0][1]+50}px`}}>
   MANO AVVERSARIA
  </span>
 </div>;
}

function ShufflingCards({at}){
 if(!at)return null;
 return <div className="strategy-fx-shuffle" style={{left:`${at[0]-27}px`,top:`${at[1]-41}px`}}
  aria-label="Carte rimischiate nel mazzo">
  {[0,1,2].map(i=><span key={i} style={{'--shuffle-index':i}}><FleetPileCardBack/></span>)}
 </div>;
}

export default function StrategyBattleEffects({fx}){
 const events=(fx?.events||[]).filter(e=>e?.kind==='strategy'&&
  /^strategy-(0[1-9]|10)$/.test(e?.cardId||''));
 const [active,setActive]=useState(0);
 useEffect(()=>{setActive(0);},[fx?.nonce]);
 useEffect(()=>{
  if(active>=events.length-1)return;
  const timer=window.setTimeout(()=>setActive(x=>x+1),STRATEGY_EFFECT_MS);
  return ()=>window.clearTimeout(timer);
 },[active,fx?.nonce,events.length]);
 if(!events.length||active>=events.length)return null;
 const event=events[active],scene=strategyCardScene(event);
 return <div key={fx.nonce+':'+active} className={'strategy-fx strategy-fx--'+scene.number}
  data-strategy-effect={event.cardId} data-strategy-actor={scene.who}
  aria-label={`${name(event.cardId)}: ${detail(scene.number,event)}`}>
  <OpponentHand hand={scene.opponentHand}/>
  <ShufflingCards at={scene.shuffle}/>
  {scene.routes.map((route,i)=><TravelingCard key={route.key+':'+i} route={route}/>)}
  <div className="strategy-fx-active" data-strategy-active-card={event.cardId}
   style={{'--fx-enter-y':scene.who==='B'?'-170px':'360px'}}>
   <span className="strategy-fx-active-face"><FleetPileCardFace id={event.cardId}/></span>
   <span className="strategy-fx-active-text">
    <small>STRATEGY · {String(scene.number).padStart(2,'0')}</small>
    <strong>{name(event.cardId)}</strong>
    <em>{detail(scene.number,event)}</em>
   </span>
  </div>
 </div>;
}
