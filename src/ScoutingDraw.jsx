import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import {cardPreviewFacePath} from './fleetNext/rules.js';
import {cardTextName,cardTextDescription} from './cardTextPresentation.js';
import {describeEffect} from './fleetNext/simpleEffects.js';
import {getCardTextLocale} from './cardTextLocale.js';
import WeaponSalvoCardMarks from './WeaponSalvoCardMarks.jsx';
import {scoutingDepth} from './fleetNext/cartasonda.js';

const CHOICE_SECONDS=10;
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
export default function ScoutingDraw({pick,side,displayedCard,onChoose}){
 const root=useRef(null),finish=useRef(onChoose);
 finish.current=onChoose;
 const [selected,select]=useState(null);
 const [ready,setReady]=useState(false);
 const [seconds,setSeconds]=useState(CHOICE_SECONDS);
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
  if(selected===null&&!reduced)motion(raven,[{filter:'brightness(1)'},{filter:'brightness(1.6) drop-shadow(0 0 8px #c77fff)'},{filter:'brightness(1)'}],1100);
  buttons.forEach((btn,i)=>{
   const [cx,cy]=center(btn,[225,328]);
   const pos=([x,y],size,angle=0)=>'translate('+(x-cx)+'px,'+(y-cy)+'px) scale('+size+') rotate('+angle+'deg)';
   const start={transform:'none',opacity:1};
   if(selected===null){
    motion(btn,[{transform:pos(deck,.35,8),opacity:0},{transform:pos(bird,.55,-12),offset:.53,opacity:1},start],850,i*110);
   }else if(i===selected){
    btn.style.zIndex='2';btn.style.filter='drop-shadow(0 0 9px #ffe48b)';
    const focus={transform:pos([225,334],1.12)};
    motion(btn,[start,{...focus,offset:.25},{...focus,offset:.6},{transform:pos(hand,.54,10)}],1550);
   }else motion(btn,[start,{transform:pos(deck,.38,6),opacity:.85,offset:.85},
    {transform:pos(deck,.26),opacity:0}],640,i*85);
  });
  const delay=reduced?100:selected===null?860+(count-1)*110:1560;
  const timer=setTimeout(()=>selected===null?setReady(true):finish.current(selected),delay);
  return ()=>{clearTimeout(timer);animations.forEach(a=>a.cancel());};
 },[count,selected,pick.slot]);
 useEffect(()=>{
  if(!ready||selected!==null)return;
  root.current.querySelector('button')?.focus({preventScroll:true});
  const end=Date.now()+(count===1?720:CHOICE_SECONDS*1000);
  const timer=setInterval(()=>{
   const left=end-Date.now();
   if(left<=0)select(old=>old??0);
   else setSeconds(Math.ceil(left/1000));
  },100);
  return ()=>clearInterval(timer);
 },[ready,selected,count]);
 const prompt=selected!==null?(it?'1 in mano · le altre in fondo al mazzo':'1 to hand · the rest to the bottom'):
  (it?'Scegli 1 carta su ':'Choose 1 of ')+count;
 return <div className="scouting-draw" ref={root} role="dialog" aria-modal="true"
  aria-label={it?'Pescata mirata':'Scouting draw'}>
  <header>{(it?'Corvo Cartasonda':'Cartasonda Raven')+' · '+rarity}
   <strong>{count===1?(it?'Pesca 1 carta extra':'Draw 1 extra card'):prompt}</strong>
   {count>1&&selected===null&&<small>{seconds+' s · '+(it?'Alla scadenza prendi la prima':'First card selected on timeout')}</small>}
  </header>
  <div className="scouting-options" style={{'--scout-width':width+'px'}}>
   {side.deck.slice(0,count).map((id,i)=><Candidate key={i} index={i} id={id}
    def={displayedCard(id,side.newGeneratorCombat)} level={side.exclusiveUpgrades?.[id]||1}
    disabled={!ready||selected!==null} onChoose={()=>select(old=>old??i)}/>)}
  </div>
 </div>;
}
