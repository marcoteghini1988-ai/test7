import React,{useEffect,useId,useRef,useState} from 'react';
import './StageShopChoice.css';

export function StageShopChoice({label,value,options,onChange}){
 const ref=useRef(null),trigger=useRef(null),list=useRef(null);
 const [open,setOpen]=useState(false),id=useId();
 const i=Math.max(0,options.findIndex(option=>option.value===value));
 function close(refocus){
  setOpen(false);
  if(refocus)trigger.current?.focus({preventScroll:true});
 }
 function focusChoice(index){
  const buttons=list.current?.querySelectorAll('button');
  buttons?.[(index+options.length)%options.length]?.focus({preventScroll:true});
 }
 useEffect(()=>{
  if(!open)return;
  focusChoice(i);
  const outside=e=>{if(!ref.current?.contains(e.target))close(false);};
  document.addEventListener('pointerdown',outside,true);
  return ()=>document.removeEventListener('pointerdown',outside,true);
 },[open,i]);
 return <div className="stage-shop-choice" ref={ref}
  onBlur={e=>{if(open&&e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))close(false);}}
  onKeyDown={e=>{
   if(e.key==='Escape'&&open){e.preventDefault();e.stopPropagation();close(true);return;}
   if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
   e.preventDefault();e.stopPropagation();
   if(!open){setOpen(true);return;}
   const buttons=Array.from(list.current?.querySelectorAll('button')||[]);
   const at=buttons.indexOf(document.activeElement);
   focusChoice(e.key==='Home'?0:e.key==='End'?options.length-1:at+(e.key==='ArrowDown'?1:-1));
  }}>
  <button type="button" className="jade-key choice-trigger" ref={trigger} aria-haspopup="listbox"
   aria-label={label+' · '+options[i]?.label} aria-expanded={open} aria-controls={id} onClick={()=>open?close(true):setOpen(true)}>
   <span>{options[i]?.label}</span>
   <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5"/></svg>
  </button>
  {open&&<div className="choice-menu" id={id} role="listbox" aria-label={label} ref={list}>
   {options.map((option,n)=><button type="button" key={option.value} role="option" aria-selected={n===i}
    onClick={()=>{onChange(option.value);close(true);}}>{option.label}<span aria-hidden="true">{n===i?'✓':''}</span></button>)}
  </div>}
 </div>;
}
