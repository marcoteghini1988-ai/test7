import {FullBleedFace} from './FullBleedCard.jsx';
import {getCardTextLocale} from './cardTextLocale.js';
import React,{useState} from 'react';
import {createPortal} from 'react-dom';
import {useCardTextLocale} from './CardTextLayer.jsx';
import {characters,characterArt,activeNumber,priorityKey,readPriority} from './fleetNext/launchCharacters.js';
import {chargeTypes,chaosNames,chaosOptions,isStrategy} from './fleetNext/characterEffects.js';
import {card,VITAL_LABELS} from './fleetNext/rules.js';
import {FLEET_ELEMENTS} from './fleetNext/elementalAffinities.js';
import {cardTextName} from './cardTextPresentation.js';
const label=id=>cardTextName(card(id))||id;
const overlay={position:'fixed',inset:0,zIndex:99999,display:'grid',placeItems:'center',background:'#080815ed',color:'white'};
export function CharacterZoom({id,width}){
 useCardTextLocale();
 const lang=getCardTextLocale(),[open,set]=useState(false),d=characters[id][lang];
 return <>
  <button type="button" style={{display:'block',margin:'auto',padding:0,width,background:'none',border:0}} onClick={()=>set(true)}>
   <span className="character-replacement"><FullBleedFace cardId={id} language={lang} fallback={<img width={width} loading="lazy" src={characterArt(id,false,lang)} alt={d.name}/>}/></span>
  </button>
  {open&&createPortal(<div role="dialog" aria-label={d.name} style={overlay} onClick={()=>set(false)}>
   <button type="button" autoFocus aria-label="Chiudi" onKeyDown={e=>{if(e.key==='Escape')set(false);}}
    style={{position:'relative',padding:0,border:0,width:'min(97vw,63vh)'}}>
    <span className="character-replacement"><FullBleedFace cardId={id} language={lang} fallback={<><img style={{display:'block',width:'100%'}} src={characterArt(id,true)} alt={d.name}/>
    <img style={{position:'absolute',inset:0,width:'100%'}} src={'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(d.svg)} alt={d.body}/></>}/></span>
   </button>
  </div>,document.body)}
 </>;
}
export function PriorityList({deck}){
 const [ids,set]=useState(readPriority);
 function save(next){localStorage.setItem(priorityKey,JSON.stringify(next));set(next);}
 return <details><summary>Stratega di flotta · ordine delle carte</summary>
  <p>Aggiungi le carte in ordine di priorità. Lo Stratega sceglie le prime cinque ancora nel mazzo.</p>
  <ol>{ids.map((id,i)=><li key={i}>{label(id)} <button onClick={()=>save(ids.filter((_,j)=>i!==j))}>Rimuovi</button></li>)}</ol>
  <select value="" onChange={e=>save([...ids,e.target.value])} disabled={ids.length>=40}>
   <option value="">Aggiungi alla lista</option>
   {[...new Set(deck)].filter(id=>ids.filter(x=>x===id).length<deck.filter(x=>x===id).length).map(id=><option key={id} value={id}>{label(id)}</option>)}
  </select>
 </details>;
}
export function HydraChoice({select}){
 return createPortal(<div role="dialog" style={overlay}><section><p>In quale posizione si nasconde la Madre?</p>
  {['Sinistra','Centro','Destra'].map((v,i)=><button key={i} onClick={()=>select(i)}>{v}</button>)}
 </section></div>,document.body);
}
export function CharacterChoices({battle,indices,choice,set,play}){
 const s=battle.sides.A,idx=indices.find(i=>characters[s.hand[i]]),pending=idx!=null;
 const id=pending?s.hand[idx]:s.commander?.id,d=characters[id],n=pending?d.n:activeNumber(s);
 if(!d||!n)return null;
 const units=[s.ships[0],...s.escorts].filter(u=>u.hp>0&&!u.destroyed);
 const options=xs=>xs.map(u=>[u.id,(u.name||u.id)+' · '+u.hp+'/'+u.maxHp]);
 const parts=Object.entries(s.componentTimers||{}).map(([k,t])=>[k,VITAL_LABELS[k]+' · '+t.remainingSeconds+' s']);
 const discarded=ids=>[...new Set(ids)].map(x=>[x,label(x)]);
 const energy=(s.energyPile||[]).map((e,i)=>[i,(i+1)+' · '+chargeTypes(e).map(x=>FLEET_ELEMENTS[x]?.name).join('/')]);
 const select=(key,title,items,empty='Automatico')=><label key={key} style={{display:'block'}}>{title}
  <select value={choice[key]??''} onChange={e=>set({...choice,[key]:e.target.value})} style={{maxWidth:'100%'}}>
  <option value="">{empty}</option>{items.map(([value,text],i)=><option key={i} value={value}>{text}</option>)}</select></label>;
 const count=n===40?3:Math.max(0,(n===38?2:3)*(2-(pending?0:s.commander.recovered?.length||0)));
 return <section style={{padding:8,color:'white',background:'#36152f',borderRadius:8,minWidth:0,gridColumn:'1 / -1'}}>
  <b>{label(id)}</b>
  {pending&&[2,3,6,13].includes(n)&&select('part','Componente da riparare',parts)}
  {n===3&&select('donor','Componente da sacrificare',parts.filter(([k])=>k!==choice.part&&s.componentTimers[k].remainingSeconds>0))}
  {n===5&&select('strategy','Strategia da recuperare',discarded(s.discard.filter(isStrategy)))}
  {n===6&&select('wreck','Relitto',options(s.escorts.filter(u=>u.hp<=0||u.destroyed)))}
  {[12,14].includes(n)&&<>{select('pay','Energia da scartare',energy,'Nessuna')}
   {select('convert','Energia da convertire',energy,'Nessuna')}
   {select('element','Elemento richiesto',Object.entries(FLEET_ELEMENTS).map(([k,x])=>[k,x.name]),'Nessuno')}</>}
  {[31,41].includes(n)&&select('heal','Cura',options(units))}
  {n===41&&select('heal2','Seconda cura',options(units.filter(u=>u.id!==choice.heal)))}
  {n===32&&select('support','Supporto che paga HP',options(units.filter(x=>x!==s.ships[0])),'Nessuno')}
  {n===34&&select('sacrifice','Scarta per la quarta giocata',discarded(s.hand.filter((_,i)=>!indices.includes(i))),'Nessuno')}
  {!pending&&[35,42].includes(n)&&<p>Prossime carte · {s.deck.slice(0,n===35?3:5).map(label).join(' → ')}</p>}
  {n===42&&select('chaos','Caos del prossimo turno nemico',chaosOptions(battle,'A').map(i=>[i,chaosNames[i]]))}
  {n===40&&<label><input type="checkbox" checked={!!choice.recycle} onChange={e=>set({...choice,recycle:e.target.checked})}/> Rimetti 3 scarti in fondo al mazzo</label>}
  {[38,40,41].includes(n)&&s.discard.length>0&&<details><summary>Scegli le carte dagli scarti</summary>
   {Array.from({length:Math.min(count,s.discard.length)},(_,i)=><label key={i}>{i+1}
    <select value={choice.recover?.[i]||''} onChange={e=>{const a=[...(choice.recover||[])];a[i]=e.target.value;set({...choice,recover:a});}}>
     <option value="">Prima disponibile</option>{discarded(s.discard).map(([v,t])=><option key={v} value={v}>{t}</option>)}
    </select></label>)}</details>}
  {pending&&<button type="button" onClick={()=>play(idx)}>Gioca ora il Personaggio</button>}
 </section>;
}
