import React,{useLayoutEffect,useRef,useState} from 'react';
import {FleetPileCardFace} from './FleetDeckPiles.jsx';
import {getCardTextLocale} from './cardTextLocale.js';
import './CommandStrategyEffect.css';

export default function CommandStrategyEffect({event}){
 const {targetSide,cardId,before,after,operation,supportSlots,tier}=event;
 const root=useRef(null),[fleet,setFleet]=useState(null);
 const off=operation==='disable',it=getCardTextLocale()==='it';
 useLayoutEffect(()=>{
  const node=root.current,box=node.getBoundingClientRect();
  const side=node.closest('.f3d-original-arena')?.querySelector('[data-fleet-side="'+targetSide+'"]');
  function center(selector){
   const r=side?.querySelector(selector)?.getBoundingClientRect();
   if(!r?.width||!box.width||!box.height)return null;
   return [(r.left+r.width/2-box.left)*450/box.width,(r.top+r.height/2-box.top)*800/box.height];
  }
  setFleet({core:center('.official-mother'),ends:supportSlots.map(slot=>center('.live-escort--'+slot)).filter(Boolean)});
 },[targetSide,supportSlots]);
 const [x,y]=fleet?.core||[225,targetSide==='A'?480:320];
 return <div ref={root} className="strategy-fx command-fx" data-strategy-effect={cardId}
  data-strategy-actor={event.who} style={{'--signal':off?'#ff8763':'#54f5ed'}}>
  <span className="command-reveal"><FleetPileCardFace id={cardId}/></span>
  <svg viewBox="0 0 450 800" preserveAspectRatio="none" aria-hidden="true">
   {fleet?.ends.map(([a,b],i)=>{
    const begin=off?[a,b]:[x,y],end=off?[x,y]:[a,b];
    const arc=Array.from({length:16},(_,j)=>{
     const t=j/15,noise=Math.sin(j*2.32+tier)*Math.sin(Math.PI*t)*(off?9:3);
     return [begin[0]+t*(end[0]-begin[0]),begin[1]+t*(end[1]-begin[1])+noise].join(',');
    }).join(' ');
    return <g key={i} className="command-link">
     <polyline points={arc} pathLength="100" strokeWidth="5"/>
     <polyline points={arc} pathLength="100" stroke="white" strokeWidth="1.6"/>
     <g transform={'translate('+a+' '+b+')'}>
      {Array.from({length:6+tier*2},(_,j)=><g key={j} transform={'rotate('+j*137.5+')'}>
       <path d="M0 1l2 12 -3 -5Z" className="command-spark"/>
      </g>)}
     </g>
    </g>;
   })}
   <g transform={'translate('+x+' '+y+')'}><g className="command-chip">
    {[0,90,180,270].map(deg=><path key={deg} transform={'rotate('+deg+')'}
     d="M-12 19v6m6-6v6m6-6v6m6-6v6m6-6v6" strokeWidth="3"/>)}
    <rect x="-19" y="-19" width="38" height="38" rx="5" fill="#071925" strokeWidth="3"/>
    <rect x="-14" y="-14" width="28" height="28" rx="3" fill="#173040"/>
    <path d={off?'M-8 0H8':'M-8 0H8 M0 -8V8'} stroke="white" strokeWidth="3.5"/>
   </g></g>
  </svg>
  <div className="command-result">
   <small>{it?'INTERCETTAZIONE DEI SUPPORTI':'SUPPORT INTERCEPTION'}</small>
   <strong>{before}% → {after}%</strong>
  </div>
 </div>;
}
