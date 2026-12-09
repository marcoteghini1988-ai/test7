import {useWorldLocale} from './worldUiLocale.js';
import React from 'react';
// Visual projection only: each objective remains an independent boolean from
// official state. Celebrations never set stars or provide rewards.
export function WorldStars({states=[],celebration=null,compact=false}){
 const {t}=useWorldLocale();
 const earned=Array.from({length:3},(_,i)=>Boolean(states?.[i]));
 return <span role="img" aria-label={earned.filter(Boolean).length+t(' di 3 stelle',' of 3 stars')} className={'world3d-stars'+(compact?' compact':'')}>
  {earned.map((value,i)=>{
   const animate=value&&Boolean(celebration?.newStars?.[i]);
   const token=animate?String(celebration.key??celebration.nonce):'steady';
   return <span key={i+'-'+token} data-star-index={i+1} data-star-earned={value?'true':'false'} data-star-new={animate?'true':'false'}
    aria-hidden="true" className={'world3d-star'+(value?' earned':'')+(animate?' new':'')} style={{'--star-delay':(i*105)+'ms'}}>{value?'★':'☆'}</span>;
  })}
 </span>;
}
