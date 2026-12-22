import {fullBleedArt} from '../legendaryFronts.js';
import React,{useEffect,useRef,useState} from 'react';
import './LibraryRoom.css';

const groupOrder=['Madri','Supporti','Robot Attack','Strategia','Personaggio','Terreno','Energia','Counter','Pre-boss'];
const cloth=['#75483d','#354f58','#694936','#40506a','#5e4256','#536344','#8c6438','#3e5761','#58463f'];
const own=e=>e.owned>0||e.discovered;
const group=e=>({mother:'Madri',support:'Supporti',preboss:'Pre-boss'})[e.kind]||e.category;
const coverNames=['madri','supporti','robot','strategia','personaggio','terreno','energia','counter','preboss'];
const symbols={"Madri": "type-madri.png", "Supporti": "type-supporti.png", "Robot Attack": "type-robot.png", "Strategia": "type-strategia.png", "Personaggio": "type-personaggio.png", "Terreno": "type-terreno.png", "Energia": "type-energia.png", "Counter": "type-counter.png"};
// Only reserved, not-yet-active cards retain their historical fronts.
const albumFaces={"sys-generator-minus-c":["485b730b6f4db2.webp","81289c64dd49df.webp"],"sys-generator-minus-e":["5e288c55cfecb0.webp","33b2923042cbe1.webp"],"sys-generator-minus-l":["f5f6eb704f35a9.webp","b474bc1e0f4532.webp"],"sys-generator-minus-r":["7f99546c8dc44a.webp","f0c7b7745ccea6.webp"]};
const ease=t=>t*t*(3-2*t);
function useFloorLift(){
 const state=useRef({door:0,lift:0,current:null,target:null}),raf=useRef(0);
 const [frame,draw]=useState({...state.current});
 useEffect(()=>()=>cancelAnimationFrame(raf.current),[]);
 function request(target){
  const s=state.current;s.target=target;
  cancelAnimationFrame(raf.current);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){
   Object.assign(s,{current:target,door:target?1:0,lift:target?1:0});draw({...s});return;
  }
  let last=performance.now();
  function tick(now){
   const dt=Math.min(48,now-last);last=now;
   if(s.current!==s.target&&s.lift>0)s.lift=Math.max(0,s.lift-dt/470);
   else if(s.target&&s.door<1)s.door=Math.min(1,s.door+dt/490);
   else if(s.current!==s.target)s.current=s.target;
   else if(s.current&&s.lift<1)s.lift=Math.min(1,s.lift+dt/620);
   else if(!s.target&&s.door>0)s.door=Math.max(0,s.door-dt/490);
   draw({...s});
   if(s.current!==s.target||s.door!==(s.target?1:0)||s.lift!==(s.target?1:0))raf.current=requestAnimationFrame(tick);
  }
  raf.current=requestAnimationFrame(tick);
 }
 return [frame,request];
}
const roomArt=import.meta.env.BASE_URL+'assets/biblioteca-v12/';
// Pages streams card fronts from the same immutable Git revision as the game.
const pinnedAssets = (import.meta.env.VITE_ASSET_ROOT || '').replace(/\/+$/, '');
const faceArt = /^https:\/\/raw\.githubusercontent\.com\/marcoteghini1988-ai\/test7\/[a-f0-9]{40}\/public\/assets$/.test(pinnedAssets)
 ? pinnedAssets+'/biblioteca-v12/faces/' : roomArt+'faces/';
// Share the album index with the market without rebuilding or duplicating any fronts.
export function albumFront(id,locale){
 const entry=albumFaces[id];
 return entry?faceArt+entry[locale==='it'?1:0]:null;
}
function FloorMechanism({frame,label,final,secret,art,action}){
 const d=ease(frame.door),h=ease(frame.lift),ready=frame.current&&frame.current===frame.target&&h===1;
 return <div className="lift-drawing mech6" data-door={frame.door.toFixed(2)} data-lift={frame.lift.toFixed(2)}>
 <div className="stone-seam" style={{opacity:1-d}}/>
 <div className="shaft-aperture" style={{opacity:1-Math.max(0,(h-.93)/.07),clipPath:'inset(0 '+((1-d)*50)+'%)'}}><img alt="" src={roomArt+'shaft.webp'}/></div>
 {d>0&&d<1&&<div className="stone-carriage">{[-1,1].map(dir=><i key={dir} style={{clipPath:dir<0?'inset(0 50% 0 0)':'inset(0 0 0 50%)',transform:'translateX('+(dir*d*50)+'%)'}}/>)}</div>}
 {frame.current&&<div className="lift-travel-window"><div className="lift-assembly" style={{transform:'translateY('+((1-h)*110)+'%)'}}>
 <div className="lift-stone-deck" aria-hidden="true"><i/></div>
 <div className="moving-stand">
 <img src={roomArt+(final?'cabinet.webp':'cover-'+coverNames[groupOrder.indexOf(label)]+'.webp')} alt=""/>
 {!final&&symbols[label]&&<svg className="closed-volume-mark" viewBox="0 0 720 773" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><image href={roomArt+symbols[label]} width="142" height="142" transform="matrix(1 .066 -.14 .80 322 108)"/></svg>}
 {final&&(art?<span className="case-card" aria-hidden="true" style={{display:"flex",alignItems:"center",lineHeight:0}}>{art}</span>:<span className="case-mark">{secret?'?':'◇'}</span>)}
 </div></div></div>}
 {ready&&<button className="lift-touch" aria-label={(final?'Esamina ':'Sfoglia ')+label} onClick={action}/>}
 </div>;
}
function LibraryReturn({kind,label}){
 const doorway=kind==='door';
 return <button type="button" className={'library-return return-'+kind} aria-label={label} title={label} onClick={()=>history.back()}>
 <svg viewBox="0 0 40 46" aria-hidden="true" focusable="false">{doorway?<g strokeLinejoin="round">
 <path d="M5 43V6l14-3v37" fill="none" stroke="#342e27" strokeWidth="4"/>
 <path d="M5 42V6l14-3v36" fill="none" stroke="#d3b28a" strokeWidth="2"/>
 <path d="M29 22H13m6-6-7 6 7 6" fill="none" stroke="#352d26" strokeWidth="5"/>
 <path d="M29 22H13m6-6-7 6 7 6" fill="none" stroke="#fff0c9" strokeWidth="2.4"/>
 </g>:<g><path d="M10 3h21v34l-10-6-11 7z" fill="#644236" stroke="#37281f"/><path d="M13 5h15v28l-7-4-8 5z" fill="#895541"/><path d="M10 4h21" stroke="#dfbf83" strokeWidth="3"/><path d="m21 11-6 5 6 5m-5-5h9v8" fill="none" stroke="#fff0cc" strokeWidth="1.8" strokeLinejoin="round"/></g>}</svg>
 </button>;
}
function AlbumSpread({items,page,pages,volume,turn,inspect,face}){
 const [leaf,setLeaf]=useState(null),finger=useRef(null),timer=useRef(0),block=useRef(0);
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 function finish(commit){
  const drag=finger.current;if(!drag)return;
  finger.current=null;block.current=performance.now()+380;
  const end=commit?1:0;
  const apply=()=>{if(commit)turn(drag.direction);setLeaf(null);timer.current=0;};
  if(reduced()){apply();return;}
  setLeaf({direction:drag.direction,width:drag.width,t:end,settling:true});timer.current=setTimeout(apply,215);
 }
 function down(e){if(!e.isPrimary||e.button!==0||timer.current)return;finger.current={id:e.pointerId,x:e.clientX,y:e.clientY,direction:0,t:0};}
 function move(e){
  const drag=finger.current;if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.direction){
   if(Math.abs(dx)<6||Math.abs(dx)<Math.abs(dy))return;
   drag.direction=dx<0?1:-1;
   if(page+drag.direction<0||page+drag.direction>=pages){finger.current=null;return}
   e.currentTarget.setPointerCapture(e.pointerId);
  }
  drag.t=Math.min(.99,Math.max(0,-dx*drag.direction/(e.currentTarget.clientWidth*.53)));
  drag.width=e.currentTarget.clientWidth/2;setLeaf({direction:drag.direction,width:drag.width,t:drag.t});
 }
 function up(e,cancel){const drag=finger.current;if(!drag||e.pointerId!==drag.id)return;if(drag.direction)finish(!cancel&&drag.t>=.28);else finger.current=null;}
 function paper(index,side,copy=false){
  const set=items.slice(index*8+side*4,index*8+side*4+4);
  return <div className="leaf-paper" data-side={side}>{set.map(e=>{
   const content=<>{face(e)}<small>{String(e.number).padStart(3,'0')}</small></>;
   return copy?<span className="leaf-slot" key={e.id}>{content}</span>:<button className="g-slot leaf-slot" data-card-id={e.id} data-owned={e.owned>0} key={e.id} aria-label={e.name+', carta '+e.number+(e.owned>0?', posseduta':', da conquistare')} onClick={()=>inspect(e)}>{content}</button>;
  })}<em>{index*2+side+1}</em></div>
 }
 const moving=leaf&&!reduced();
 const dest=moving?page+leaf.direction:page,r=leaf?.direction===1;
 return <article className="g-book album8" aria-label={'Album '+volume}>
 <div className="g-spread" data-page={page+1} tabIndex="0" aria-label="Pagine dell’album. Sfoglia con le frecce." onPointerDown={down} onPointerMove={move} onPointerUp={e=>up(e,false)} onPointerCancel={e=>up(e,true)} onClickCapture={e=>{if(performance.now()<block.current){e.preventDefault();e.stopPropagation()}}}>
 {paper(moving&&!r?dest:page,0)}{paper(moving&&r?dest:page,1)}
 {leaf&&!reduced()&&<div className={'turning-leaf sheet9 '+(r?'right':'left')} aria-hidden="true"
 style={{transform:'rotateY('+((r?-1:1)*leaf.t*180)+'deg)',transition:leaf.settling?'transform 210ms ease-out':'none','--bend':Math.sin(leaf.t*Math.PI)}}>
 <div className="sheet-side sheet-recto" data-side={r?1:0}>{paper(page,r?1:0,true)}</div>
 <div className="sheet-side sheet-verso" data-side={r?0:1}>{paper(dest,r?0:1,true)}</div>
 <i className="paper-edge"/>
 </div>}
 </div><LibraryReturn kind="bookmark" label="Chiudi album e torna alla sala"/></article>
}

export default function LibraryRoom({entries,mystery,renderCard,onExit,onMystery}){
 const list=entries.map((e,i)=>({...e,number:i+1})),finals=[...list.filter(e=>e.kind==='guardian'),mystery];
 const groups=[...new Set(list.filter(e=>e.kind!=='guardian').map(group).filter(Boolean))].sort((a,b)=>(groupOrder.includes(a)?groupOrder.indexOf(a):99)-(groupOrder.includes(b)?groupOrder.indexOf(b):99));

 const Book=useRef(AlbumSpread).current;
 const [frame,requestLift]=useFloorLift();
 const StableFloorMechanism=useRef(FloorMechanism).current;
 const [view,setView]=useState({}),[marks,setMarks]=useState({});
 const id=useRef(null),exit=useRef(onExit),wall=useRef(null);exit.current=onExit;
 useEffect(()=>{const room=crypto.randomUUID();id.current=room;history.pushState({...history.state,gallery:room,galleryView:{}},'');
  const pop=()=>{if(history.state?.gallery===room)setView(history.state.galleryView||{});else exit.current()};
  window.addEventListener('popstate',pop);return()=>window.removeEventListener('popstate',pop);},[]);
 function enter(next){history.pushState({...history.state,gallery:id.current,galleryView:next},'');setView(next);}
 const volume=view.volume;
 const items=volume?list.filter(e=>group(e)===volume&&e.kind!=='guardian'):[];
 const pages=Math.max(1,Math.ceil(items.length/8)),page=Math.min(marks[volume]||0,pages-1);
 function turn(n){setMarks(old=>({...old,[volume]:Math.min(pages-1,Math.max(0,(old[volume]||0)+n))}));}
 const selected=view.card?([...list,mystery].find(e=>e?.id===view.card)):null;
 const italian=finals.some(e=>e.front?.includes('/it/'));
 function face(e){
  const files=!fullBleedArt(e.id)&&albumFaces[e.id],isFinal=e.kind==='guardian'||e.kind==='mythic';
  if(isFinal&&!own(e))return <span className="g-unknown" aria-label="Da scoprire">?</span>;
  return <div className={'g-face '+(e.owned>0?'obtained':'imprint')}>{files?<img src={faceArt+files[italian?1:0]} draggable="false" alt={e.name}/>:renderCard(e)}</div>;
 }
 const finalEntry=finals.find(e=>e.id===frame.current),hiddenMythic=finalEntry?.kind==='mythic'&&!own(finalEntry);
 const displayLabel=hiddenMythic?'Mitica misteriosa':finalEntry?.name||frame.current||'';
 useEffect(()=>{
  const rail=wall.current;if(!rail)return;
  function align(){const row=rail.firstElementChild?.getBoundingClientRect().height;if(!row)return;
   const first=Math.round(rail.scrollTop/row);
   Array.from(rail.children).forEach((el,i)=>{el.style.opacity=i>=first&&i<first+4?'1':'0';});
  }
  align();rail.addEventListener('scroll',align,{passive:true});const resize=new ResizeObserver(align);resize.observe(rail);
  return ()=>{rail.removeEventListener('scroll',align);resize.disconnect()};
 },[volume,selected?.id]);
 return <section className="rr-scene gallery" aria-label="Sala delle collezioni" onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();history.back();}else if(volume&&!selected&&e.target.tagName!=='SELECT'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();turn(e.key==='ArrowRight'?1:-1);}}}>
 <div className="g-environment" aria-hidden="true"><div className="g-glass"><picture><source media="(prefers-reduced-motion: reduce)" srcSet={roomArt+'lake.webp'}/><img src={roomArt+'lake-flow.webp'} alt=""/></picture></div></div>
 {!volume&&!selected&&<>
 <LibraryReturn kind="door" label="Esci dalla Biblioteca e torna alla Home"/>
 <div className="lift-space"><StableFloorMechanism frame={frame} label={displayLabel} final={!!finalEntry} secret={hiddenMythic} color={cloth[groups.indexOf(frame.current)%cloth.length]} art={finalEntry&&own(finalEntry)?renderCard(finalEntry):null} action={()=>finalEntry?enter({card:finalEntry.id}):enter({volume:frame.current})}/></div>
 <nav ref={wall} className="wall-index wall6" aria-label="Categorie e finali della Biblioteca">
 {groups.map(g=>({key:g,label:g})).concat(finals.map((e,i)=>({key:e.id,final:i+1,label:e.kind==='mythic'&&!own(e)?'Mitica misteriosa':e.name}))).map(x=><button key={x.key} title={x.label} aria-label={'Richiama '+x.label} aria-pressed={frame.target===x.key} onClick={()=>requestLift(frame.target===x.key?null:x.key)}>
 {symbols[x.key]?<img alt="" src={roomArt+symbols[x.key]}/>:x.final?<i aria-hidden="true">{['I','II','III','?'][x.final-1]}</i>:null}
 <span>{x.label}</span></button>)}
 </nav></>}
 {volume&&!selected&&<Book key={volume} items={items} volume={volume} page={page} pages={pages} turn={turn} face={face} inspect={e=>enter({volume,card:e.id})}/>}
 {selected&&<article className="g-inspection" aria-label="Carta ingrandita"><LibraryReturn kind="inspection" label={volume?"Riponi la carta nel libro":"Torna alla teca"}/>{face(selected)}<strong>{selected.kind!=='mythic'||own(selected)?selected.name:selected.kind==='mythic'?'Mitica · ?':selected.kind==='guardian'?selected.name:'Da scoprire'}</strong><small>{own(selected)?selected.owned?'Posseduta ×'+selected.owned:'Scoperta':'Non ancora ottenuta'}</small>{selected.kind==='mythic'&&!own(selected)&&<button onClick={onMystery}>Inserisci codice</button>}</article>}
 </section>;
}
