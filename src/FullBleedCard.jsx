import {hasExpansionFront} from './robotExpansionFronts.js';
import {hasEventHorizonFace} from "./eventHorizonFaces.js";
import {hasEnergy40Front} from './energy40Fronts.js';
import {hasCounter40Front} from './counter40Fronts.js';
import {hasD02Front} from './counterD02Fronts.js';
import {hasStrategyFront} from './strategyFrontRegistry.js';
import {hasTerrainFront} from './terrainRobotFronts.js';
import React,{createContext,useContext,useId,useLayoutEffect,useRef,useState} from 'react';
import {fullBleedArt,fullBleedFields,hasLegendaryFront} from './legendaryFronts.js';
import {CARD_VIEWBOX,ICON_SLOTS,cardFrontLayout} from './cardFrontLayout.js';
import './WeaponSalvoCardMarks.css';
import './FullBleedCard.css';

// Only opted-in cards follow this override. Existing families keep their own localization.
export const FullBleedLocale=createContext(null);
const shapes={
robot:'M18 14 L27 8 H37 L46 14 L52 23 L50 40 L43 49 L38 54 H26 L21 49 L14 40 L12 23 Z M18 25 L20 37 L25 43 L32 45 L39 43 L44 37 L46 25 L37 21 H27 Z M32 26 A7 7 0 1 1 31.99 26 Z M8 24 L12 22 L13 41 L8 36 Z M56 24 L52 22 L51 41 L56 36 Z M24 48 L28 47 L32 48 L36 47 L40 48 L37 50 H27 Z',
fire:'M32 4 C42 16 45 23 43 34 C48 31 51 24 51 21 C57 29 60 39 56 48 C52 58 44 62 32 62 C20 62 10 54 8 45 C6 36 10 28 17 20 C15 28 17 32 21 35 C21 24 27 16 32 4 Z M33 32 C32 39 23 43 24 50 C24 55 27 58 32 58 C36 58 40 56 41 52 C43 46 37 39 33 32 Z'
};
 const metals=[
  ['#86929c','#c3cdd5','#7f8a93','#aab5bf','#99a4ae'],
  ['#e1a378','#ffe9c9','#b67a50','#f3c297','#e0ad7b'],
  ['#a6bbce','#f7fcff','#92acbf','#e7f3ff','#c6d9e8'],
  ['#a7f4fa','#f6d2ff','#bbf3eb','#ffe5bb','#dbb9ff']
 ];
function Glyph({kind,slot,accent,prefix}){
 const {x,y,size}=ICON_SLOTS[slot];
 const id=prefix+slot;
 return <g data-slot={slot+"Icon"} transform={`translate(${x} ${y}) scale(${size/64}) translate(-32 -32)`}>
  <defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1="10" y1="6" x2="46" y2="61">
   <stop stopColor="#fff4df"/><stop offset=".42" stopColor={accent}/><stop offset="1" stopColor={accent} stopOpacity=".68"/>
  </linearGradient></defs>
  <path d={shapes[kind]||kind} stroke="#100a08" strokeWidth="2.2" strokeLinejoin="round" fillRule="evenodd" fill={`url(#${id})`}/>
 </g>;
}

export function FullBleedInk({cardId,language,className='',style}){
 const app=useContext(FullBleedLocale);
 const f=fullBleedFields(cardId,app??language);
 return <CardInk fields={f} {...{cardId,className,style}}/>;
}

// Neutral vector layer. The caller owns the illustration, content and glyphs.
export function CardInk({fields:f,cardId,className='',style}){
 const prefix='fb'+useId().replace(/[^a-z0-9_-]/gi,'');
 const ref=useRef(null),[mini,setMini]=useState(false);
 useLayoutEffect(()=>{
  const svg=ref.current;
  const measure=()=>setMini(svg.clientWidth>0&&svg.clientWidth<110&&!svg.closest('.inspect,.g-inspection'));
  measure();
  const observer=new ResizeObserver(measure);
  observer.observe(svg);
  return ()=>observer.disconnect();
 },[]);
 const prism=f.tier===3,outline=f.combo||hasExpansionFront(cardId)||hasEventHorizonFace(cardId)||hasLegendaryFront(cardId)||hasEnergy40Front(cardId)||hasCounter40Front(cardId)||hasD02Front(cardId)||hasTerrainFront(cardId)||hasStrategyFront(cardId);
 const stop=f.tier===1?[0,.47,.64,.8,1]:[0,.35,.60,.81,1];
 const colors={category:f.labelColor||f.accent,title:'#fff5e3',primary:'#fff2dc',cost:'#ffd9a8',duration:'#ffd9a8',rarity:`url(#${prefix}metal)`};
 // Fit only the overflowing line, after font load and every locale change.
 useLayoutEffect(()=>{
  const svg=ref.current;
  function fit(){
   if(!svg.isConnected)return;
   for(const text of svg.querySelectorAll('text')){
    const size=Number(text.dataset.size);
    text.removeAttribute('textLength');
    text.setAttribute('font-size',size);
    const width=text.getComputedTextLength();
    const limit=Number(text.dataset.width);
    if(width>limit){
     text.setAttribute('font-size',size*limit*.96/width);
     // Account for pixel rounding in small SVG viewports.
     if(text.getComputedTextLength()>limit)text.setAttribute('textLength',limit*.96);
    }
   }
  }
  fit();
  document.fonts?.ready.then(fit);
 },[f,mini]);
 const shade=(cx,cy,rx,ry,opacity)=><ellipse {...{cx,cy,rx,ry,opacity}} fill={`url(#${prefix}shade)`}/>;
 return <svg ref={ref} className={'weapon-salvo-marks card-text-layer full-bleed-ink '+className} style={style}
  viewBox={CARD_VIEWBOX} preserveAspectRatio="none" aria-hidden="true" focusable="false"
  data-fixed={f.fixed?'true':undefined} data-ink-outline={outline?'true':undefined} data-card-text-id={cardId} data-card-text-locale={f.locale} data-size={mini?'mini':'full'}>
  <defs>
   <radialGradient id={prefix+'shade'}>
    <stop stopColor="#090807"/><stop offset=".52" stopColor="#0a0807" stopOpacity=".67"/><stop offset="1" stopColor="#0a0807" stopOpacity="0"/>
   </radialGradient>
   <linearGradient id={prefix+'metal'} gradientUnits="userSpaceOnUse" x1={prism?203:275} y1="908" x2={prism?443:371} y2="947">
    {(metals[f.tier]||metals[0]).map((color,i)=><stop key={i} offset={stop[i]} stopColor={color}/>)}
   </linearGradient>
  </defs>
  {!outline&&<>
  {shade(310,101,300,65,.35)}
  {shade(315,785,290,95,prism?.78:.54)}
  {shade(329,852,316,113,prism?.73:.51)}
  {shade(323,926,106,38,.51)}
  </>}
  {f.glyph&&<Glyph kind={f.glyph} slot="category" accent={f.accent} prefix={prefix}/>}
  {f.elementGlyph&&<Glyph kind={f.elementGlyph} slot="element" accent={f.elementColor||'#ffc075'} prefix={prefix}/>}
  {f.combo&&f.patch&&<image href={f.patch} x="0" y="0" width="650" height="975"/>}
  <g data-card-translatable-text="true">
   {(f.pairBaked?[]:f.combo?f.locale==='it'?(cardId==='standalone-combo-miste-02'?[{slot:'title',value:f.name.toUpperCase(),x:325,y:98,size:31,width:545,anchor:'middle'}]:cardId==='standalone-combo-ghiaccio-03'?[{slot:'context',value:f.context,x:325,y:637,size:25,width:550,anchor:'middle'}]:[]):cardFrontLayout(f,false).filter(v=>v.slot!=='category'):cardFrontLayout(f,mini)).map(({slot,value,x,y,size,width,anchor})=>
    <text key={slot} data-slot={slot} data-width={width} data-size={size}
     lengthAdjust="spacingAndGlyphs" x={x} y={y} fontSize={size} fill={colors[slot]||'#fff4e5'} textAnchor={anchor}
     dominantBaseline="central">{value}</text>)}
   {!f.combo&&!mini&&f.cost&&f.duration&&<circle cx="325" cy="896" r="2.4" fill="#ffe2b7"/>}
  </g>
 </svg>;
}

export function FullBleedFace({cardId,language,fallback}){
 const locale=useContext(FullBleedLocale)??language;
 return <CardFront cardId={cardId} art={fullBleedArt(cardId,locale)} fields={fullBleedFields(cardId,locale)} fallback={fallback}/>;
}

export function CardFront({art,fields:f,cardId,fallback=null}){
 const [failed,setFailed]=useState(null);
 if(!art||failed===art)return fallback;

 return <span className="full-bleed-face" role="img" aria-label={[f.name,f.category,f.element,f.description||f.lines?.join(" "),f.rarity].filter(Boolean).join(' · ')}>
  <img src={art} draggable="false" alt="" onError={()=>setFailed(art)}/>
  <CardInk cardId={cardId} fields={f}/>
 </span>;
}
