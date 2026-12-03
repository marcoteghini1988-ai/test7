import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import {cardPreviewFacePath} from './fleetNext/rules.js';
import {cardTextName,cardTextDescription} from './cardTextPresentation.js';
import {describeEffect} from './fleetNext/simpleEffects.js';
import {getCardTextLocale} from './cardTextLocale.js';
import WeaponSalvoCardMarks from './WeaponSalvoCardMarks.jsx';
import {scoutingDepth} from './fleetNext/cartasonda.js';


function Candidate({def,id,level,onChoose,index,disabled}){
 const [broken,setBroken]=useState(false);
 const face=cardPreviewFacePath(id,level);
 const name=cardTextName(def)||id;
 const detail=def?cardTextDescription(def,describeEffect(def,level)):'';
 return <button type="button" data-scout-index={index} disabled={disabled} title={detail}
  aria-label={name+' · '+detail} onClick={onChoose}>
  {face&&!broken?<><img src={face} alt="" onError={()=>setBroken(true)}/>
   <WeaponSalvoCardMarks cardId={id}/></>:<><b>{name}</b><small>{detail}</small></>}
 </button>;
}

// This private picker is rendered only for the local player's draw.
export default function ScoutingDraw({pick,side,displayedCard,onChoose,seconds}){
 const root=useRef(null),finish=useRef(onChoose);
 finish.current=onChoose;
 const animatePick=useRef(null);
 const it=getCardTextLocale()==='it';
 const count=pick.count;
 const rarity=it?pick.rarity:['Common','Rare','Epic','Legendary'][scoutingDepth(pick.rarity)-1];
 const width=Math.min(125,384/count);
 useLayoutEffect(()=>{
  const host=root.current,arena=host.parentElement;
  const bounds=host.getBoundingClientRect(),scale=bounds.width/450||1;
  const center=(node,fallback)=>{
   if(!node)return fallback;
   const r=node.getBoundingClientRect();
   return [(r.left+r.width/2-bounds.left)/scale,(r.top+r.height/2-bounds.top)/scale];
  };
  const deck=center(arena.querySelector('.fleet-card-pile--draw'),[365,540]);
  const raven=arena.querySelector('.live-fighter--player .live-escort--'+pick.slot+' img[src*="/cartasonda/"]');
  const bird=center(raven,[pick.slot?370:80,450]);
  const hand=center(Array.from(arena.querySelectorAll('[data-fleet-hand-index]')).at(-1),[395,720]);
  const buttons=host.querySelectorAll('[data-scout-index]');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animations=[];
  const motion=(node,frames,duration,delay=0)=>{
   if(node?.animate)animations.push(node.animate(frames,{duration:reduced?1:duration,
    delay:reduced?0:delay,easing:'ease-in-out',fill:'both'}));
  };
  if(!reduced)motion(raven,[{filter:'brightness(1)'},{filter:'brightness(1.6) drop-shadow(0 0 8px #c77fff)'},{filter:'brightness(1)'}],600);
  const positions=Array.from(buttons,btn=>center(btn,[225,328]));
  const pos=(i,[x,y],size,angle=0)=>'translate('+(x-positions[i][0])+'px,'+(y-positions[i][1])+'px) scale('+size+') rotate('+angle+'deg)';
  buttons.forEach((btn,i)=>motion(btn,[{transform:pos(i,deck,.35,8),opacity:0},
   {transform:pos(i,bird,.55,-12),offset:.43,opacity:1},{transform:'none',opacity:1}],380,i*35));
  buttons[0]?.focus({preventScroll:true});
  // Animate an inert copy so the real hand is usable immediately.
  animatePick.current=index=>{
   if(reduced||!host.animate)return;
   const copy=host.cloneNode(true);
   copy.querySelector('header').remove();
   copy.setAttribute('inert','');copy.setAttribute('aria-hidden','true');
   copy.removeAttribute('role');copy.removeAttribute('aria-modal');
   Object.assign(copy.style,{pointerEvents:'none',background:'none',zIndex:'999'});
   arena.appendChild(copy);
   copy.querySelectorAll('button').forEach((btn,i)=>{
    btn.removeAttribute('data-scout-index');
    btn.animate([{transform:'none',opacity:1},
     {transform:pos(i,i===index?hand:deck,i===index ? .54 : .32),opacity:0}],
     {duration:420,easing:'ease-in',fill:'forwards'});
   });
   window.setTimeout(()=>copy.remove(),450);
  };
  return ()=>animations.forEach(a=>a.cancel());
 },[count,pick.slot]);
 function select(index){
  animatePick.current?.(index);
  finish.current(index);
 }
 useEffect(()=>{
  if(count!==1)return;
  const timer=setTimeout(()=>select(0),600);
  return ()=>clearTimeout(timer);
 },[count]);
 const prompt=(it?'Scegli 1 carta su ':'Choose 1 of ')+count;
 return <div className="scouting-draw" ref={root} role="dialog" aria-modal="true"
  aria-label={it?'Pescata mirata':'Scouting draw'}>
  <header>{(it?'Corvo Cartasonda':'Cartasonda Raven')+' · '+rarity}
   <strong>{count===1?(it?'Pesca 1 carta extra':'Draw 1 extra card'):prompt}</strong>
   <small>{(it?'Il tuo turno':'Your turn')+' · '+seconds+' s'+(count===1?'':it?' · A 0 prendi la prima':' · At 0 take the first')}</small>
  </header>
  <div className="scouting-options" style={{'--scout-width':width+'px'}}>
   {side.deck.slice(0,count).map((id,i)=><Candidate key={i} index={i} id={id}
    def={displayedCard(id,side.newGeneratorCombat)} level={side.exclusiveUpgrades?.[id]||1}
    disabled={seconds===0} onChoose={()=>select(i)}/>)}
  </div>
 </div>;
}
