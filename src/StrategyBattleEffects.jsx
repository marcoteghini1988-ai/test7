// Transazioni fisiche delle Strategie sulla vera plancia di battaglia.
// I fronti sono quelli delle carte effettivamente coinvolte nell'evento.
import CommandStrategyEffect from './CommandStrategyEffect.jsx';
import React,{useEffect,useState} from 'react';
import {card} from './fleetNext/rules.js';
import {cardTextName} from './cardTextPresentation.js';
import {FleetPileCardBack,FleetPileCardFace} from './FleetDeckPiles.jsx';
import {strategyCardScene} from './strategyCardRoutes.js';
import {isAnimatedStrategyCard,strategyAnimationMs} from './strategyBattleTiming.js';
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
  case 11:return `${name(event.selectedId)} dal mazzo alla mano`;
  case 12:return `${name(event.ownCard)} e ${name(event.opponentCard)} si scambiano tra le mani`;
  case 14:return `${name(event.recovered?.[0])} dagli scarti alla mano`;
  case 21:return `${name(event.selectedId)} dal mazzo alla mano`;
  case 22:return event.selected?.length===2?
   `${name(event.selected[0])} e ${name(event.selected[1])} in mano · le altre in fondo al mazzo`:
   'Nessuna coppia Robot Attack + Energia dello stesso elemento';
  case 23:return `Due carte dagli scarti alla mano · ${event.opponentDrawn||0} pescate avversarie`;
  case 24:return `${name(event.recovered?.[0])} dagli scarti alla mano`;
  case 25:return event.kind==='strategy-return'?'Carte Robot Attack nei loro slot dopo il turno avversario':
   'Le due carte Robot Attack negli slot si scambiano fino alla fine del turno avversario';
  case 26:return `${name(event.selectedId)} dagli scarti avversari alla tua mano`;
  case 27:return `${name(event.selectedId)} dagli scarti allo slot Terreno condiviso`;
  case 28:return `${event.recycledIds?.length||0} carte dagli scarti nel mazzo · una pescata`;
  case 29:return `${name(event.selectedId)} dal mazzo alla mano per la fusione`;
  case 30:return `${name(event.terrainCardId)} dallo slot condiviso agli scarti del proprietario`;
  case 31:return `Primo colpo di ogni carta Robot Attack +${event.amount||20} HP per ${event.turns||3} turni`;
  case 32:return event.energy?.length?
   `${event.energy.length} Energia attivata · ${event.Weapons?.length||0} carte Robot Attack sparano e vanno negli scarti`:
   'Nessuna Energia: cinque carte rimischiate nel mazzo';
  case 33:return `${event.energyCards||0} Energie negli scarti · −${event.seconds||0}s ai componenti attivi`;
  case 34:return event.kind==='strategy-return'?
   `${event.returnCards?.length||0} carte Robot Attack tornano negli slot dopo i turni di sospensione`:
   event.tier===4?`${event.count||0} carte Robot Attack negli scarti dell’avversario`:
   `${event.count||0} carte Robot Attack sospese per ${event.tier||1} turno/i avversari`;
  case 35:case 36:case 37:{
   const target={35:'Difese',36:'Trappole coperte',37:'Personaggio'}[number];
   if(event.kind==='strategy-return')return target+' · rientro con durata residua';
   if(event.tier===4)return target+' · negli scarti del proprietario';
   return target+' · sospensione per '+event.tier+(event.tier===1?' turno avversario':' turni avversari');}
  case 38:return event.count+' '+(event.count===1?'Energia scartata':'Energie scartate')+' · cariche residue perse';
  case 39:return 'Danno elementale neutro tra le Madri fino a fine turno avversario';
  case 40:return 'Limite di tre rimosso per questo turno · requisiti degli slot invariati';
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
  (route.hidden?' strategy-fx-card--hidden':'')+
  (route.evolved?' strategy-fx-card--evolved':'')}
  style={style} data-strategy-moving-card={route.id} data-strategy-motion={route.key}
  data-strategy-from={route.origin} data-strategy-to={route.destination}
  aria-label={route.hidden?'Carta coperta':`${name(route.id)}: ${route.key}`}>
  <div className={'strategy-fx-card-inner strategy-fx-card-inner--'+flip}>
   <span className="strategy-fx-card-front">{route.hidden?<FleetPileCardBack/>:<FleetPileCardFace id={route.id}/>}</span>
   <span className="strategy-fx-card-back"><FleetPileCardBack/></span>
  </div>
  {route.boost&&<strong className="strategy-fx-buff">{route.boostLabel||'+20'}<br/><small>{route.boostSubtitle||'SUPPORTI'}</small></strong>}
 </div>;
}

function DiscardSpread({ids,at}){
 if(!ids?.length)return null;
 return <div className="strategy-fx-discard-spread" data-strategy-discard-spread={ids.length}>
  {ids.map((id,i)=><span key={id+':'+i} style={{left:`${at[0]-27+(i-(ids.length-1)/2)*17}px`,
   top:`${at[1]-41-(i%2)*10}px`}} data-strategy-discard-choice={id}>
   <FleetPileCardFace id={id}/>
  </span>)}
 </div>;
}

function TerrainDeployment({id,at}){
 if(!id)return null;
 return <span className="strategy-fx-terrain-deployed" data-strategy-terrain-preview={id}
  style={{left:`${at[0]-38}px`,top:`${at[1]-57}px`}}><FleetPileCardFace id={id}/></span>;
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

const componentLabel={weapons:'Arsenale',command:'Centralina',bridge:'Plancia'};
function TimedComponents({changes,position}){
 if(!changes?.length)return null;
 return <div className="strategy-fx-timers" data-strategy-timers={changes.length}>
  {changes.map(({side,component,seconds},i)=><span key={side+component+i}
   style={{left:`${(side==='A'?position.ownSlots:position.enemySlots)[i%2][0]-45}px`,
    top:`${(side==='A'?position.ownSlots:position.enemySlots)[i%2][1]-100}px`}}
   data-strategy-timer={side+':'+component}>
   {side==='A'?'TU':'AVVERSARIO'} · {componentLabel[component]||component}<strong>−{seconds}s</strong>
  </span>)}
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
 const events=(fx?.events||[]).filter(e=>['strategy','strategy-return'].includes(e?.kind)&&
  isAnimatedStrategyCard(e?.cardId));
 const [active,setActive]=useState(0);
 useEffect(()=>{setActive(0);},[fx?.nonce]);
 useEffect(()=>{
  if(active>=events.length-1)return;
  const timer=window.setTimeout(()=>setActive(x=>x+1),strategyAnimationMs(events[active]));
  return ()=>window.clearTimeout(timer);
 },[active,fx?.nonce,events.length]);
 if(!events.length||active>=events.length)return null;
 const event=events[active];
 if(event.cardId.startsWith('sys-command-'))return <CommandStrategyEffect key={fx.nonce+':'+active} event={event}/>;
 const scene=strategyCardScene(event);
 return <div key={fx.nonce+':'+active} className={'strategy-fx strategy-fx--'+scene.number}
  style={{'--strategy-total':`${(strategyAnimationMs(event)-20)/1000}s`}}
  data-strategy-effect={event.cardId} data-strategy-actor={scene.who}
  data-strategy-return={event.kind==='strategy-return'||undefined}
  aria-label={`${name(event.cardId)}: ${detail(scene.number,event)}`}>
  <OpponentHand hand={scene.opponentHand}/>
  <DiscardSpread ids={scene.discardSpread} at={scene.p.discard}/>
  <ShufflingCards at={scene.shuffle}/>
  {scene.number===39&&['A','B'].map(side=>
   <strong key={side} className="strategy-parity" style={{top:side==='A'?510:146}}>NEUTRO</strong>)}
  {scene.number===40&&<strong className="strategy-release" style={{top:scene.who==='A'?632:180}}>
   <s>MAX 3</s> {event.selectedCount} {event.selectedCount===1?'CARTA SCELTA':'CARTE SCELTE'}
  </strong>}
  {scene.routes.map((route,i)=><TravelingCard key={route.key+':'+i} route={route}/>)}
  <TerrainDeployment id={scene.terrainDeploy} at={scene.p.terrain}/>
  <TimedComponents changes={scene.timerChanges} position={scene.p}/>
  <div className="strategy-fx-active" data-strategy-active-card={event.cardId}
   style={{'--fx-enter-y':scene.who==='B'?'-170px':'360px'}}>
   <span className="strategy-fx-active-face"><FleetPileCardFace id={event.cardId}/></span>
   <span className="strategy-fx-active-text">
    <small>STRATEGY · {String(scene.number).padStart(2,'0')}{event.kind==='strategy-return'?' · RETURN':''}</small>
    <strong>{name(event.cardId)}</strong>
    <em>{detail(scene.number,event)}</em>
   </span>
  </div>
 </div>;
}
