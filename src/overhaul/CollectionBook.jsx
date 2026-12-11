import React,{useEffect,useRef,useState} from 'react';
import {card,cardDisplayFacePath} from '../fleetNext/rules.js';
import {cardTextName} from '../cardTextPresentation.js';
import {useCardTextLocale} from '../CardTextLayer.jsx';
import './CollectionBook.css';
const pageSize=6;
const assetRoot=(import.meta.env?.VITE_ASSET_ROOT||'/assets').replace(/\/+$/,'');
const back='/assets/authored-reward-art/deck-back-preview.webp';
export function CollectionBook({entries,onInspect,includeMystery=false,renderCard=null,mysteryEntry=null,onMystery=null}){
 const locale=useCardTextLocale(),t=(it,en)=>locale==='it'?it:en,[page,setPage]=useState(0),[outgoing,setOutgoing]=useState(null),[direction,setDirection]=useState(1),[jump,setJump]=useState(''),start=useRef(null),timer=useRef(null);
 const total=Math.max(1,Math.ceil(entries.length/pageSize)+(includeMystery?1:0));
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 function go(n){const next=Math.min(total-1,Math.max(0,n));if(next===page)return;clearTimeout(timer.current);setDirection(next>page?1:-1);setOutgoing(page);setPage(next);timer.current=setTimeout(()=>setOutgoing(null),460);}
 function byCard(e){e.preventDefault();const n=Math.max(1,Math.min(entries.length,Number(jump)||0));if(jump)go(Math.floor((n-1)/pageSize));}
 function spread(at,old=false){const secret=includeMystery&&at===total-1;return <div className={'book-pages '+(secret?'book-secret-pages':'')} data-page={at+1} aria-hidden={old||undefined}>
 {secret?<div className="book-mystery" data-mystery-entry={mysteryEntry?.owned>0?'revealed':'concealed'}>{mysteryEntry?.owned>0?<button type="button" className="book-owned" disabled={old} onClick={()=>onMystery?.()}>{renderCard?renderCard(mysteryEntry):<img src={mysteryEntry.front||cardDisplayFacePath(mysteryEntry.id)} alt={mysteryEntry.name}/>}</button>:<button type="button" className="book-unknown" disabled={old||!onMystery} onClick={()=>onMystery?.()} aria-label={t('Carta mitica misteriosa','Mysterious Mythic card')}><img src={back} alt=""/><strong>?</strong></button>}<p>{t('Mitica','Mythic')}</p><small>{mysteryEntry?.owned>0?t('Posseduta','Owned'):t('La sua identità è un mistero.','Its identity remains a mystery.')}</small></div>:entries.slice(at*pageSize,at*pageSize+pageSize).map((x,i)=>{const n=at*pageSize+i+1,name=x.name||cardTextName(card(x.id))||x.id;return <div className="book-slot" data-album-number={n} data-owned={x.owned>0} key={x.id}><span className="book-number">N. {String(n).padStart(3,'0')}</span>{(x.owned>0||x.discovered)?<button className="book-owned" disabled={old} onClick={()=>onInspect?.(x.id)} aria-label={name+' · '+(x.owned>0?t('Posseduta','Owned'):t('Scoperta','Discovered'))}>{renderCard?renderCard(x):<img src={x.front||cardDisplayFacePath(x.id)} alt={name} draggable={false}/>}<small>{x.owned>0?'×'+x.owned:t('Scoperta','Discovered')}</small></button>:<button className="book-empty" disabled={old} onClick={()=>onInspect?.(x.id)} aria-label={t('Carta ','Card ')+n+t(' non posseduta',' not owned')}><span>◇</span><small>{t('Da scoprire','Undiscovered')}</small></button>}</div>})}
 </div>}
 return <section className="collection-book" aria-label={t('Album delle carte','Card album')} data-book-page={page+1} data-book-total={total} style={{'--book-art':'url("'+assetRoot+'/authored-collection/book-spread.webp")'}}>
 <div className="book-spread" onPointerDown={e=>{start.current={x:e.clientX,y:e.clientY}}} onPointerUp={e=>{const s=start.current;start.current=null;if(s&&Math.abs(e.clientX-s.x)>55&&Math.abs(e.clientX-s.x)>Math.abs(e.clientY-s.y)*1.2)go(page+(e.clientX<s.x?1:-1));}} onPointerCancel={()=>{start.current=null}}>
 {spread(page)}{outgoing!==null&&<div key={outgoing+':'+page} className="book-turn-sheet" data-direction={direction} aria-hidden="true">{spread(outgoing,true)}</div>}
 </div><footer className="book-controls"><button className="book-round" aria-label={t('Pagina precedente','Previous page')} onClick={()=>go(page-1)} disabled={!page}>‹</button><span>{t('Pagine','Pages')} {page+1} / {total}</span><button className="book-round" aria-label={t('Pagina successiva','Next page')} onClick={()=>go(page+1)} disabled={page===total-1}>›</button></footer>
 <div className="book-ribbon"><form onSubmit={byCard}><label>{t('Carta n.','Card no.')} <input aria-label={t('Numero carta','Card number')} value={jump} type="number" min="1" max={entries.length} onChange={e=>setJump(e.target.value)}/></label><button type="submit">{t('Vai','Go')}</button></form><button onClick={()=>go(total-1)}>{t('Ultima pagina','Last page')}</button></div>
 </section>
}
