import React,{useState} from 'react';
import Fleet3DModelSlot from './Fleet3DModelSlot.jsx';
import {spriteWearStage} from './fleet25dPresentation.js';
import './FleetSprite25D.css';
export default function FleetSprite25D({kind,id,rarity,side,name,sprite,hp=1,maxHp=1,detail=false}){
 const [status,setStatus]=useState('loading');
 const stage=spriteWearStage(hp,maxHp);
 if(status==='error')return <Fleet3DModelSlot kind={kind} id={id} rarity={rarity} side={side} detail={detail} name={name} art={sprite.art} alive={hp>0}/>;
 return <span className={'fleet25d-slot fleet25d-slot--'+kind+(detail?' fleet25d-slot--detail':'')} data-sprite25d={status} data-sprite-side={side} data-sprite-model={id} data-sprite-rarity={rarity} data-sprite-mobility={sprite.mobility} data-sprite-wear={stage}
  style={{'--sprite-mask':`url("${sprite.art}")`}} role="img" aria-label={name+' · 2.5D'}>
  <span className="fleet25d-body"><img src={sprite.art} alt="" draggable={false} onLoad={()=>setStatus('ready')} onError={()=>setStatus('error')}/></span>
 </span>;
}
