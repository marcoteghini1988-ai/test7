import React,{useState} from 'react';
import {spriteWearStage} from './fleet25dPresentation.js';
import FleetGroundedSprite from './FleetGroundedSprite.jsx';
import './FusionSprite25D.css';

// A pair is a single machine. Keep its approved historical card illustration
// visible while its native two-view sprite loads, or if it can't be loaded.
// The shared grounding renderer owns its one silhouette shadow and wear.
export default function FusionSprite25D({sprite,side,hp,maxHp,name}){
 const [status,setStatus]=useState('loading');
 const wear=spriteWearStage(hp,maxHp);
 return <>
  {status!=='ready'&&<img className="f3d-escort-hull fusion25d-fallback" data-fusion-fallback={status==='error'?'fallback':'loading'} data-fusion-fallback-wear={wear} src={sprite.fallbackArt} alt={name} draggable={false}/>}
  {status!=='error'&&<FleetGroundedSprite kind="support" id={sprite.pairKey} rarity="Leggendaria" {...{sprite,side,hp,maxHp,name}} className="fleet25d-slot--fusion" onReady={()=>setStatus('ready')} onError={()=>setStatus('error')}/>}
 </>;
}
