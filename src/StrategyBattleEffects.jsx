// Effetti di revisione delle prime dieci Strategie, sulla plancia ufficiale.
// Ogni sequenza parte esclusivamente dall'evento `strategy` del motore.
import React,{useEffect,useState} from 'react';
import {card} from './fleetNext/rules.js';
import {cardTextName} from './cardTextPresentation.js';
import {STRATEGY_EFFECT_MS} from './strategyBattleTiming.js';
import './StrategyBattleEffects.css';
const name=id=>cardTextName(card(id))||id||'';
const cardSymbol={weapon:'M8 16L16 8M9 8l7 7M8 8l8 8',plain:'M8 9h8M8 12h8M8 15h6'};

function Flight({from,to,delay=0,duration=1.4,color='#ffb957',kind='plain',spin=0,large=false}){
 return <g transform={`translate(${from[0]} ${from[1]})`}>
  <g className="strategy-fx-flight" style={{'--fx-dx':`${to[0]-from[0]}px`,
   '--fx-dy':`${to[1]-from[1]}px`,'--fx-spin':`${spin}deg`,
   animationDelay:`${delay}s`,animationDuration:`${duration}s`}}>
   <rect x={large?-16:-11} y={large?-23:-16} width={large?32:22} height={large?46:32}
    rx="3" fill="#182733" stroke={color} strokeWidth="1.7"/>
   <path d="M-6-10H6V10H-6Z" fill="none" stroke={color} opacity=".55"/>
   <path d={cardSymbol[kind]} transform="translate(-12 -12)" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round"/>
  </g>
 </g>;
}
function Pulse({x,y,r=25,delay=0,color='#ffb957',className=''}){
 return <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth="2"
  className={'strategy-fx-pulse '+className} style={{animationDelay:`${delay}s`}}/>;
}
function Trace({d,delay=0,color='#ffb957',width=3}){
 return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round"
  className="strategy-fx-trace" style={{animationDelay:`${delay}s`}}/>;
}
function Fan({count=5,y=385,selected=0,from=[370,490],delay=.27}){
 const spacing=count===5?47:63,first=225-(count-1)*spacing/2;
 return Array.from({length:count},(_,i)=><Flight key={i} from={from}
  to={[first+i*spacing,y+(i%2)*7]} delay={delay+i*.085} duration={.85+i*.045}
  color={i===selected?'#fff0ad':'#e69b4a'} spin={(i-(count-1)/2)*8}/>);
}
function EffectShapes({number,event,who,machineSlot=0,supportXs=[]}){
 const ownDeck=who==='B'?[370,75]:[370,485],ownDiscard=who==='B'?[80,75]:[80,485];
 const hand=who==='B'?[225,105]:[225,690];
 const enemyHand=who==='B'?[225,690]:[225,112];
 const enemyDeck=who==='B'?[370,485]:[370,82];
 switch(number){
  case 1:return <>
   <Pulse x={ownDeck[0]} y={ownDeck[1]} r={21}/><Pulse x={ownDeck[0]} y={ownDeck[1]} r={34} delay={.25}/>
   <Trace d={`M${ownDeck[0]} ${ownDeck[1]} Q410 596 ${hand[0]} ${hand[1]}`} delay={.2}/>
   <Trace d={`M${ownDeck[0]} ${ownDeck[1]} Q320 590 ${hand[0]} ${hand[1]}`} delay={.45} color="#ffe0a6"/>
   {[0,1].map(i=><Flight key={i} from={[ownDeck[0]+(i?12:-12),ownDeck[1]]}
    to={[hand[0]+(i?22:-22),hand[1]]} delay={.44+i*.35} duration={1.55} spin={i?17:-17}/>)}
  </>;
  case 2:return <>
   <Trace d={`M${hand[0]} ${hand[1]} Q20 610 ${ownDiscard[0]} ${ownDiscard[1]}`} delay={.12} color="#ff8466"/>
   <Flight from={hand} to={ownDiscard} delay={.1} duration={.88} color="#ff866b" spin={-90}/>
   <Pulse x={ownDiscard[0]} y={ownDiscard[1]} delay={.7} color="#ff866b"/>
   {[0,1,2].map(i=><Flight key={i} from={ownDeck} to={[hand[0]+(i-1)*34,hand[1]]}
    delay={.94+i*.24} duration={1.1} spin={(i-1)*12}/>)}
  </>;
  case 3:return <>
   <Fan count={5} selected={Math.max(0,Math.min(4,Number(event?.choiceIndex)||0))}/>
   <path d="M104 380Q225 324 346 380" className="strategy-fx-scanline" fill="none" stroke="#ffe2a1" strokeWidth="3"/>
   <Flight from={[225,385]} to={hand} delay={1.43} duration={1.05} color="#fff0ad" large/>
   {[0,1,2,3].map(i=><Flight key={i} from={[135+i*60,400]} to={ownDeck}
    delay={1.6+i*.13} duration={.95} spin={160+i*65}/>)}
  </>;
  case 4:return <>
   <Pulse x={ownDiscard[0]} y={ownDiscard[1]} r={39} color="#92cdd7"/>
   <path d="M121 464A120 92 0 1 1 348 476" className="strategy-fx-rewind" fill="none" stroke="#ffc66f" strokeWidth="3"/>
   <Trace d={`M${ownDiscard[0]} ${ownDiscard[1]} Q225 316 ${ownDeck[0]} ${ownDeck[1]}`} delay={.48} color="#bce9e8"/>
   <Flight from={ownDiscard} to={ownDeck} delay={.65} duration={1.6} color="#bce9e8" kind="weapon" large spin={-360}/>
   <Pulse x={ownDeck[0]} y={ownDeck[1]} delay={2.15} r={28}/>
  </>;
  case 5:return <>
   <path d="M225 355V454M154 455H296M156 455l-33 38h66ZM294 455l-33 38h66Z" fill="none"
    stroke="#ffd68d" strokeWidth="2.2" className="strategy-fx-scales"/>
   <Fan count={3} y={406} delay={.25}/>
   {[0,1,2].filter(i=>i!==(event.choiceIndex??2)).map((index,i)=><Flight key={index}
    from={[162+index*63,408]} to={[hand[0]+(i?18:-18),hand[1]]}
    delay={1.4+i*.18} duration={1.1} color="#ffd98d"/>)}
   <Flight from={[162+(event.choiceIndex??2)*63,410]} to={ownDiscard}
    delay={1.62} duration={1.1} color="#ff8867" spin={-95}/>
  </>;
  case 6:return <>
   <Pulse x={ownDiscard[0]} y={ownDiscard[1]} r={24} color="#ff9e74"/>
   <Pulse x={225} y={410} r={74} delay={.55} color="#e0aa64"/>
   <Trace d={`M${hand[0]} ${hand[1]} Q98 435 ${ownDiscard[0]} ${ownDiscard[1]}`} delay={.12} color="#fba585"/>
   <Flight from={hand} to={ownDiscard} delay={.16} duration={.9} color="#ff8e72" spin={-120}/>
   {[0,1,2].map(i=><path key={i} d={`M${165+i*22} 340l40 140`} stroke="#ffd077"
    strokeWidth="1.4" className="strategy-fx-lattice" style={{animationDelay:`${.9+i*.12}s`}}/>)}
   <Trace d={`M${ownDeck[0]} ${ownDeck[1]} Q330 325 ${hand[0]} ${hand[1]}`} delay={1.22} color="#ffe5a0"/>
   <Flight from={ownDeck} to={hand} delay={1.52} duration={1.2} color="#fff1b7" large spin={18}/>
  </>;
  case 7:return <>
   <Fan count={Math.max(1,Math.min(3,event?.seen?.length||3))} y={397} delay={.24}/>
   <path d="M127 332v134M127 332h196M323 332v134M127 466h196" fill="none" stroke="#ffb85b"
    strokeWidth="2" className="strategy-fx-scanner"/>
   <path d="M128 345H322" className="strategy-fx-scanline" stroke="#fff0ad" strokeWidth="4"/>
   {card(event.seen?.at(-1))?.effectSpec?.type==='deployMachine'&&
    <Pulse x={170+Math.min(3,event.seen.length)*55-55} y={397} r={29} delay={1.14} color="#fff0ad"/>}
   {Array.from({length:Math.max(1,Math.min(3,event?.seen?.length||3))},(_,i)=><Flight key={i}
    from={[170+i*55,397]} to={[hand[0]+(i-1)*25,hand[1]]} delay={1.55+i*.13}
    duration={1.05} color={card(event.seen?.[i])?.effectSpec?.type==='deployMachine'?'#fff0ad':'#ffb957'}
    kind={card(event.seen?.[i])?.effectSpec?.type==='deployMachine'?'weapon':'plain'}/>)}
  </>;
  case 8:{const weaponX=machineSlot===1?263:187;
   return <>
   <Pulse x={weaponX} y={580} r={33} color="#ffc264"/>
   {supportXs.map((x,index)=><React.Fragment key={x}>
    <Trace d={`M${weaponX} 565Q${225+(index?90:-90)} 355 ${x} 135`}
     delay={.35+index*.13} color="#ffcf80" width={2}/>
    <Pulse x={x} y={135} r={29} delay={.8+index*.16}/>
   </React.Fragment>)}
   <text x={weaponX} y="584" textAnchor="middle" className="strategy-fx-number">+20</text>
  </>;
  }
  case 9:return <>
   <Flight from={[170,660]} to={ownDiscard} delay={.18} duration={.95} color="#ffaf5e" kind="weapon" spin={-120}/>
   <Flight from={[280,660]} to={[225,445]} delay={.3} duration={.86} color="#ffaf5e" kind="weapon" spin={120}/>
   {[0,45,90,135].map(deg=><path key={deg} d="M0-57L10-21L0-28L-10-21Z"
    transform={`translate(225 445) rotate(${deg})`} fill="#ffcc7b" className="strategy-fx-shard"
    style={{animationDelay:'1.2s'}}/>)}
   <Pulse x={225} y={445} r={49} delay={1.23} color="#e3afff"/>
   <Flight from={[225,445]} to={hand} delay={1.42} duration={1.08} color="#edc8ff" kind="weapon" large/>
   <path d="M225 440v-60m-13 14 13-14 13 14" fill="none" stroke="#e9b9ff" strokeWidth="3" className="strategy-fx-upgrade"/>
  </>;
  case 10:return <>
   {[0,1,2,3].map(i=><Flight key={i} from={[enemyHand[0]+(i-1.5)*35,enemyHand[1]]}
    to={[enemyHand[0]+(i-1.5)*35,enemyHand[1]+52]} delay={.18+i*.06}
    duration={.7} color={i===2?'#fff1a8':'#bd91ef'}/>)}
   <Pulse x={enemyHand[0]+18} y={enemyHand[1]+42} r={29} delay={.93} color="#fff1a8"/>
   <Trace d={`M${enemyHand[0]+18} ${enemyHand[1]+42} Q420 160 ${enemyDeck[0]} ${enemyDeck[1]}`}
    delay={1.2} color="#d2a2ff"/>
   <Flight from={[enemyHand[0]+18,enemyHand[1]+42]} to={enemyDeck} delay={1.38}
    duration={1.05} color="#f1d8ff" spin={310} large/>
   <Pulse x={enemyDeck[0]} y={enemyDeck[1]} r={33} delay={2.36} color="#d8aaff"/>
  </>;
  default:return null;
 }
}

function outcome(number,event){
 switch(number){
  case 1:return '2 cards · deck → hand';
  case 2:return '1 discarded · 3 cards drawn';
  case 3:return '1 chosen · the others reshuffled';
  case 4:return `${name(event.selectedId)} · discard → top of deck`;
  case 5:return '3 drawn · 2 kept · 1 discarded';
  case 6:return `${name(event.sacrificed)} → discard · ${name(event.searched)} → hand`;
  case 7:return `${event.seen?.length||0} revealed · all taken into hand`;
  case 8:return '+20 HP on the next hit against an opposing Support';
  case 9:return `${name(event.selectedId)} → ${name(event.evolvedTo)}`;
  case 10:return `${name(event.selectedId)} → opponent’s shuffled deck`;
  default:return '';
 }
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
 const event=events[active],number=Number(event.cardId.slice(-2));
 const side=event.who||'A',opponent=side==='A'?'B':'A';
 const machineSlot=fx?.resolvedSides?.[side]?.machines?.find(m=>m.id===event.machineId)?.slot||0;
 const supportXs=(fx?.resolvedSides?.[opponent]?.escorts||[])
  .filter(e=>e.hp>0&&!e.destroyed).map(e=>e.slot===1?350:100);
 return <div key={fx.nonce+':'+active} className={'strategy-fx strategy-fx--'+number}
  data-strategy-effect={event.cardId} data-strategy-actor={event.who||'A'}
  aria-label={`${name(event.cardId)}: ${outcome(number,event)}`}>
  <svg className="strategy-fx-stage" viewBox="0 0 450 800" aria-hidden="true">
   <defs><radialGradient id="strategy-fx-wash"><stop stopColor="#f9b350" stopOpacity=".31"/>
    <stop offset="1" stopColor="#f9b350" stopOpacity="0"/></radialGradient></defs>
   <ellipse cx="225" cy="414" rx="154" ry="125" fill="url(#strategy-fx-wash)" className="strategy-fx-wash"/>
   <EffectShapes number={number} event={event} who={side}
    machineSlot={machineSlot} supportXs={supportXs}/>
  </svg>
  <div className="strategy-fx-caption"><small>STRATEGY · {String(number).padStart(2,'0')}</small>
   <strong>{name(event.cardId)}</strong><span>{outcome(number,event)}</span></div>
 </div>;
}
