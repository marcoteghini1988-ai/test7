import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import {counterFamilyFromId,COUNTER_FAMILIES,otherSide} from './counterBattleVisuals.js';
import {FleetPileCardFace} from './FleetDeckPiles.jsx';
import {projectFleetSlots} from './fleetNext/battlePresentation.js';
import {card} from './fleetNext/rules.js';
import {cardTextName} from './cardTextPresentation.js';
import './CounterBattleEffects.css';

// Coordinates come from the actual fleet and card DOM. Fallbacks are only
// for effects whose target has no rendered model (e.g. an empty frozen berth).
function measure(root,side,element){
 const base=root.getBoundingClientRect(), r=element?.getBoundingClientRect();
 if(!r)return null;
 return {x:(r.left+r.width/2-base.left)*450/base.width,y:(r.top+r.height/2-base.top)*800/base.height,
  w:r.width*450/base.width,h:r.height*800/base.height,
  art:element.querySelector?.('.f3d-escort-hull')?.getAttribute('src')||null};
}
const fallback=side=>({x:225,y:side==='A'?525:265,w:115,h:90,art:null});
function geometry(root,event){
 const owner=event.who||'A',side=event.phase==='activate'&&['D12','D13'].includes(event.family)?otherSide(owner):(event.targetWho||owner);
 const findFleet=who=>root.querySelector('[data-fleet-side="'+who+'"]');
 const fleet=findFleet(side);
 const sourceFleet=findFleet(owner);
 const target=event.targetKind==='escort'?Array.from(fleet?.querySelectorAll('[data-combat-kind="escort"]')||[])
  .find(el=>el.dataset.combatId===event.targetId)||fleet?.querySelector('.live-escort--'+event.targetSlot):
  fleet?.querySelector('.official-mother');
 const ship=measure(root,side,target)||fallback(side);
 const origin=measure(root,owner,sourceFleet?.querySelector('.official-mother'))||fallback(owner);
 const slotIndex=Number.isInteger(event.targetSlot)?event.targetSlot:Number.isInteger(event.slot)?event.slot:0;
 const weapon=measure(root,side,root.querySelector('[data-weapon-actor="'+side+'"][data-weapon-slot="'+slotIndex+'"]'))
  ||measure(root,side,root.querySelector('[data-fleet-card-slot="'+side+'-'+(3+slotIndex)+'"]'))||ship;
 const slots=[1,2].map(i=>{
  const el=root.querySelector('[data-fleet-card-slot="'+side+'-'+i+'"]'),r=measure(root,side,el);
  return r?{...r,index:i,covered:el.classList.contains('live-slot--covered')}:null;
 }).filter(Boolean);
 const component=measure(root,side,root.querySelector('.f3d-vital-strip--'+side+' [data-counter-component="command"]'))||ship;
 return {ship,origin,weapon,slots,side,owner,component};
}
const areaY=side=>side==='A'?480:320;
const barrierY=side=>side==='A'?424:218;
const direction=side=>side==='A'?1:-1;
const displayAmount=e=>Number.isFinite(e.amount)?e.amount:null;
const asId=e=>e.family+'-'+e.phase+'-'+e.action;
function badge(x,y,label,fill='#d7f5ff'){
 const width=Math.max(96,Math.min(270,label.length*6.1+14));
 return <g transform={'translate('+x+' '+y+')'}><rect x={-width/2} y="-13" width={width} height="26" rx="6" fill="#091321" stroke={fill} strokeWidth="1.2" opacity=".92"/><text y="4" textAnchor="middle" fill={fill} fontSize="10" fontWeight="800">{label}</text></g>;
}
function flame(x,y,i){
 const dx=(i%7-3)*12,dy=Math.floor(i/7)*12-i*2,scale=.7+(i%5)*.12;
 return <g key={i} transform={'translate('+(x+dx)+' '+(y+dy)+') scale('+scale+')'}>
  <path className="counter-fire-flame" style={{'--counter-index':i}}
   d="M0 24C-15 21-21 4-12-9C-8-15-15-24-4-32C-8-17 4-19 4-39C17-28 9-14 19-7C31 13 16 27 0 24Z"
   fill="url(#counter-flame-outer)"/>
  <path className="counter-fire-flame" style={{'--counter-index':i+.4}}
   d="M0 20C-8 18-11 9-5 1C0-4-2-12 3-19C5-9 13-7 10 5C15 16 8 24 0 20Z"
   fill="url(#counter-flame-inner)"/>
 </g>;
}
function Fire({e,g}){
 const {ship,origin}=g,amount=displayAmount(e),react=e.phase!=='activate';
 return <g className="counter-fire">
  <defs>
   <radialGradient id="counter-flame-glow"><stop stopColor="#ffb533" stopOpacity=".85"/><stop offset=".4" stopColor="#f85d13" stopOpacity=".45"/><stop offset="1" stopColor="#ee2908" stopOpacity="0"/></radialGradient>
   <linearGradient id="counter-flame-outer" x1="0" y1="1" x2="0" y2="0"><stop stopColor="#ffce3e"/><stop offset=".4" stopColor="#f77b14"/><stop offset=".78" stopColor="#bb270b"/><stop offset="1" stopColor="#4b0805" stopOpacity=".18"/></linearGradient>
   <linearGradient id="counter-flame-inner" x1="0" y1="1" x2="0" y2="0"><stop stopColor="#fff3bf"/><stop offset=".52" stopColor="#ffd25b"/><stop offset="1" stopColor="#ec7419" stopOpacity=".2"/></linearGradient>
  </defs>
  <ellipse cx={ship.x} cy={ship.y+4} rx={Math.max(46,ship.w*.29)} ry={Math.max(36,ship.h*.35)} fill="url(#counter-flame-glow)" className="counter-fire-glow"/>
  {react&&Array.from({length:24},(_,i)=>{
   const t=i/23,mid=225+(ship.x-origin.x)/3;
   const px=(1-t)*(1-t)*origin.x+2*(1-t)*t*mid+t*t*ship.x+Math.sin(i*3.3)*11;
   const py=(1-t)*(1-t)*origin.y+2*(1-t)*t*405+t*t*ship.y;
   return <circle key={i} className="counter-fire-ember" style={{'--counter-index':i}} cx={px} cy={py} r={1.4+i%3*.7} fill={i%3?'#ffb13d':'#fff5b6'}/>;
  })}
  {Array.from({length:13},(_,i)=>flame(ship.x,ship.y+16,i))}
  {badge(ship.x,ship.y-55,amount!==null?(e.phase==='tick'?'BURN −'+amount+' HP':'BURN · '+amount+' HP/TURN'):'EMBER REPRISAL','#ffd397')}
 </g>;
}
function IceCrystal({width=62,height=78,prefix='ice'}){
 const bw=width,bh=height;
 return <g>
  <defs>
   <linearGradient id={prefix+'-ice'} x1="0" y1="0" x2="1" y2="1">
    <stop stopColor="#ecfdff" stopOpacity=".9"/><stop offset=".34" stopColor="#a0e8ff" stopOpacity=".58"/>
    <stop offset=".68" stopColor="#237fb6" stopOpacity=".46"/><stop offset="1" stopColor="#d4f7ff" stopOpacity=".76"/>
   </linearGradient>
   <radialGradient id={prefix+'-frost'}><stop stopColor="#e5fcff" stopOpacity=".82"/><stop offset="1" stopColor="#70d9fb" stopOpacity="0"/></radialGradient>
  </defs>
  <rect x={-bw/2} y={-bh/2} width={bw} height={bh} rx="3" fill={'url(#'+prefix+'-ice)'} stroke="#c7faff" strokeWidth="1.4"/>
  {Array.from({length:9},(_,i)=>{
   const x=-bw/2+i*bw/8,y=bh/2-(i%3)*3,tip=y-10-(i*13%29);
   const dx=(i%3-1)*8,w=8+i%4*2;
   return <g key={i} className="counter-ice-shard" style={{'--counter-index':i}}>
    <path d={`M${x-w/2} ${y}L${x+dx} ${tip}L${x+w/2} ${y}Z`} fill={'url(#'+prefix+'-ice)'} stroke="#dcfaff" strokeWidth=".8"/>
    <path d={`M${x+dx} ${tip}L${x} ${y}L${x+w/2} ${y}Z`} fill="#236da8" opacity=".44"/>
    <path d={`M${x+dx} ${tip}L${x-1} ${y-3}`} stroke="#e3fdff" strokeWidth=".6"/>
   </g>;
  })}
  {Array.from({length:7},(_,i)=>{
   const x=-bw/2+(i%2)*(bw-3),y=-bh/2+i*bh/7;
   return <g key={'branch'+i} transform={`translate(${x} ${y}) rotate(${i%2?180:0})`}>
    <path d="M0 0l12 8m-6 -4 6 -3m-3 6 8 3m-6 -6 4 -7" fill="none" stroke="#d6fcff" strokeWidth="1.1" opacity=".78"/>
    <ellipse cx="3" cy="0" rx="11" ry="7" fill={'url(#'+prefix+'-frost)'}/>
   </g>;
  })}
  {Array.from({length:25},(_,i)=><circle key={'speck'+i} cx={-bw/2+(i*17.1%bw)} cy={-bh/2+(i*19.7%bh)} r={.4+i%3*.33} fill="#f5ffff" opacity={.3+i%4*.15}/>)}
 </g>;
}
function Ice({e,g}){
 if(e.phase==='activate')return <g className="counter-ice"><g transform={`translate(225 ${barrierY(g.owner)})`}><ellipse rx="178" ry="17" fill="#a3edff" opacity=".15"/><path d="M-155 0q80 -12 155 0t155 0" stroke="#c7faff" strokeWidth="3" fill="none" opacity=".7"/></g>{badge(225,areaY(g.owner)+34*direction(g.owner),'CRYOGENIC LOCK','#c7fdff')}</g>;
 const {weapon}=g,gx=weapon.x,gy=weapon.y,bw=Math.min(80,Math.max(42,weapon.w)),bh=Math.min(96,Math.max(52,weapon.h));
 return <g transform={'translate('+gx+' '+gy+')'} className={e.phase==='release'?'counter-ice counter-thaw':'counter-ice'}>
  <IceCrystal width={bw} height={bh} prefix="counter-frost-film"/>
  {badge(0,-bh/2-22,e.phase==='release'?'THAW':'SLOT FROZEN','#c7fdff')}
 </g>;
}
function Water({e,g}){
 if(e.phase==='activate')return <g>{badge(225,areaY(g.owner),'TIDAL SANCTUARY','#90f8ff')}</g>;
 const {ship}=g, rx=Math.max(34,ship.w*.5),ry=Math.max(28,ship.h*.25);
 return <g transform={'translate('+ship.x+' '+ship.y+')'} className={'counter-water '+(e.action==='restore'||e.phase==='release'?'counter-emerge':'counter-submerge')}>
  <defs><clipPath id="counter-water-cut"><ellipse rx={rx} ry={ry+32}/></clipPath></defs>
  <ellipse cy="19" rx={rx+10} ry={ry} fill="#0783bd" fillOpacity=".75" stroke="#54d9ed" strokeWidth="2"/>
  {ship.art&&<image href={ship.art} x={-ship.w/2} y={-ship.h/2} width={ship.w} height={ship.h} className="counter-water-hull" clipPath="url(#counter-water-cut)"/>}
  {Array.from({length:4},(_,i)=><path key={i} className="counter-wave" style={{'--counter-index':i}} d={'M'+(-rx)+' '+(i*9-2)+' q'+(rx/2)+' -13 '+rx+' 0 t'+rx+' 0'} stroke={i%2?'#b6ffff':'#22a9da'} strokeWidth="5" fill="none"/>)}
  {badge(0,-ry-44,e.phase==='release'?'SUPPORT RETURNS':'SUPPORT SUBMERGED','#90f8ff')}
 </g>;
}
function Lightning({e,g}){
 if(e.phase==='activate')return <g className="counter-lightning"><ellipse cx="225" cy={barrierY(g.owner)} rx="202" ry="15" fill="#6ac4ff" opacity=".22"/>{badge(225,areaY(g.owner)+37*direction(g.owner),'ELECTRIFIED BARRIER','#aee9ff')}</g>;
 const {component:ship,origin}=g;
 const points=Array.from({length:13},(_,i)=>{
  const t=i/12;
  return [origin.x+(ship.x-origin.x)*t+(i===0||i===12?0:Math.sin(i*5.3)*10),
   origin.y+(ship.y-origin.y)*t+(i===0||i===12?0:Math.cos(i*2.7)*8)];
 });
 const path='M'+points.map(p=>p.join(' ')).join('L');
 return <g className="counter-lightning">
  <defs><filter id="counter-voltaic-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="3"/></filter></defs>
  <path d={path} fill="none" stroke="#48aaff" strokeWidth="11" filter="url(#counter-voltaic-glow)" opacity=".9"/>
  <path className="counter-bolt" d={path} fill="none" stroke="#b8eaff" strokeWidth="3.2" strokeLinejoin="round"/>
  {points.slice(1,-1).filter((_,i)=>i%2===0).map(([x,y],i)=><g key={i} className="counter-lightning-branch" style={{'--counter-index':i}}>
   <path d={`M${x} ${y}q${(i%2?1:-1)*13} -4 ${(i%2?1:-1)*24} -15l${(i%2?1:-1)*11} -9`} stroke="#5ab6ff" strokeWidth="2.2" fill="none" opacity=".75"/>
   <path d={`M${x} ${y}q${(i%2?1:-1)*13} -4 ${(i%2?1:-1)*24} -15l${(i%2?1:-1)*5} -4`} stroke="#f3faff" strokeWidth="1" fill="none"/>
  </g>)}
  {Array.from({length:12},(_,i)=><circle key={i} className="counter-lightning-spark" style={{'--counter-index':i}} cx={ship.x+Math.cos(i*2.4)*(8+i%4*6)} cy={ship.y+Math.sin(i*2.4)*(8+i%4*5)} r={1.2+i%2*.5} fill={i%2?'#fff':'#73baff'}/>)}
  <ellipse cx={ship.x} cy={ship.y} rx="19" ry="11" fill="#72caff" filter="url(#counter-voltaic-glow)" opacity=".65"/>
  {badge(ship.x,Math.max(28,ship.y-24),'CENTRALINA −'+(e.seconds??e.amount??5)+'s','#aee9ff')}
 </g>;
}
function Wall({e,g,persistent=false}){
 const y=barrierY(g.owner),dir=direction(g.owner),hp=e.remainingHp??e.remaining??e.wallHp,max=e.maxHp??500;
 const broken=e.phase==='destroy'||hp===0;
 return <g className={'counter-stone-wall'+(e.phase==='activate'?' counter-wall-raising':'')+(persistent?' counter-wall-persistent':'')+(broken?' counter-wall-collapse':'')} transform={'translate(0 '+y+')'}>
  <defs>
   <linearGradient id="counter-stone-front" x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#aaa492"/><stop offset=".45" stopColor="#706f65"/><stop offset=".9" stopColor="#383a35"/></linearGradient>
   <linearGradient id="counter-stone-top" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#d3c9ac"/><stop offset=".5" stopColor="#928a78"/><stop offset="1" stopColor="#5f5d50"/></linearGradient>
   <linearGradient id="counter-stone-side" x1="0" y1="0" x2="1" y2=".8"><stop stopColor="#737065"/><stop offset="1" stopColor="#252823"/></linearGradient>
   <filter id="counter-rock-shadow" x="-20%" y="-30%" width="140%" height="190%"><feDropShadow dx="1" dy="5" stdDeviation="3" floodColor="#11120f" floodOpacity=".8"/></filter>
  </defs>
  <ellipse cx="225" cy="16" rx="218" ry="21" fill="#000" opacity=".36"/>
  <g filter="url(#counter-rock-shadow)">
  {Array.from({length:4},(_,row)=>Array.from({length:8},(_,i)=>{
   const x=5+55*i-(row%2?13:0), yy=12-row*18;
   const w=50+(i*13+row*7)%11,h=20+(i*7+row*3)%7,k=4+(i*3+row)%5,depth=7+i%3;
   const front=`M${x+k} ${yy-h}L${x+w-k} ${yy-h+2}L${x+w} ${yy-4}L${x+w-6} ${yy+3}L${x+2} ${yy+1}L${x-3} ${yy-8}Z`;
   return <g key={row+':'+i} className="counter-stone-block" style={{'--counter-index':i+row*8,'--collapse-dir':dir}}>
    <path d={`M${x+k} ${yy-h}l${depth} -${depth} ${w-2*k} 1 -${depth} ${depth+1}Z`} fill="url(#counter-stone-top)" stroke="#827d6d" strokeWidth=".7"/>
    <path d={`M${x+w-k} ${yy-h+2}l${depth} -${depth+1} ${k+3} ${h-6} -${depth+3} ${depth+7}Z`} fill="url(#counter-stone-side)" stroke="#34372f" strokeWidth=".7"/>
    <path d={front} fill="url(#counter-stone-front)" stroke="#494b40" strokeWidth=".9"/>
    <path d={`M${x+6} ${yy-h+3}l12 1 9 5 17 -2m-26 -4 -2 7 -9 7`} fill="none" stroke="#42443d" strokeWidth=".7" opacity=".65"/>
    {Array.from({length:8},(_,j)=><circle key={j} cx={x+5+(j*13+i*7+row*4)%(w-11)} cy={yy-h+6+(j*5+i*2)%(h-8)} r={.5+j%3*.3} fill={j%2?'#c3bca9':'#33352e'} opacity=".55"/>)}
   </g>;
  }))}
  </g>
  {!persistent&&e.phase!=='activate'&&<path className="counter-wall-crack" d="M205 -65l-12 16 17 6-13 21m13 -21 23 -13 11 7" stroke="#f4d2a0" strokeWidth="2.5" fill="none"/>}
  {Number.isFinite(hp)&&<g transform="translate(151 -88)"><rect width="148" height="12" rx="3" fill="#101416" stroke="#bb9d79"/><rect x="2" y="2" width={144*Math.max(0,Math.min(1,hp/max))} height="8" rx="2" fill="#c5af70"/><text x="74" y="9" textAnchor="middle" fontSize="8" fontWeight="bold" fill="white">{hp}/{max} HP</text></g>}
 </g>;
}
function Wind({e,g}){
 const {ship}=g,y=barrierY(g.owner),dir=direction(g.owner);
 return <g className="counter-wind"><defs><linearGradient id="counter-wind-mist"><stop stopColor="#e2f6ff" stopOpacity=".0"/><stop offset=".5" stopColor="#c7e7f4" stopOpacity=".62"/><stop offset="1" stopColor="#c7e7f4" stopOpacity="0"/></linearGradient></defs>
  <path d={`M5 ${y-12*dir}Q225 ${y-40*dir}445 ${y+5*dir}Q225 ${y+38*dir}5 ${y+12*dir}Z`} fill="url(#counter-wind-mist)" opacity=".75"/>
  {Array.from({length:8},(_,i)=><path key={i} className="counter-wind-streak" style={{'--counter-index':i}}
  stroke={i%2?'#ecf9ff':'#8dd0e3'} strokeWidth={2+i%3} fill="none"
  d={'M'+(34+i*8)+' '+(y-38*dir+i*6)+' C'+(140+i*7)+' '+(y-48*dir)+' '+(305-i*4)+' '+(y+38*dir)+' 440 '+(y+14*dir-i*8)}/>)}
  {e.phase!=='activate'&&<g className="counter-wind-projectile" style={{'--counter-wind-x':ship.x+'px','--counter-wind-y':y+'px','--counter-wind-dir':dir}}>
   <path d="M0 -9L5 4 0 10 -5 4Z" fill="#fff7ce" stroke="#ffd25f" strokeWidth="2"/>
  </g>}
  {badge(ship.x,y+57*dir,e.phase==='activate'?'AERODYNAMIC BARRIER':'DEFLECTED'+(displayAmount(e)!==null?' · '+e.amount+' HP':''),'#c7f6ff')}
 </g>;
}
function Light({e,g}){
 return <g className="counter-light">{g.slots.map((slot,i)=><g key={i} transform={'translate('+slot.x+' '+slot.y+')'}>
  <rect x={-slot.w/2-3} y={-slot.h/2-3} width={slot.w+6} height={slot.h+6} fill="#f7eac4" fillOpacity=".15" stroke="#fff3b9" strokeWidth="2"/>
  <path className="counter-light-scan" d={'M'+(-slot.w/2-5)+' '+(-slot.h/2)+' h'+(slot.w+10)} stroke="#ffffdd" strokeWidth="5" style={{'--counter-slot-height':slot.h+'px'}}/>
 </g>)}
 {badge(225,g.side==='B'?330:470,e.phase==='reveal'?'REVEALED · '+(cardTextName(card(e.revealedCardId||e.discoveredCardId))||'TRAP').toUpperCase():'TRAP SCAN','#fff3b9')}</g>;
}
function Gravity({e,g}){
 if(e.phase==='activate')return <g>{badge(225,areaY(g.owner),'GRAVITIC SEAL','#e2bdff')}</g>;
 return <g className="counter-gravity">{g.slots.filter(s=>s.covered).map((slot,i)=><g key={i} transform={'translate('+slot.x+' '+slot.y+')'}>
  <path d={'M'+(-slot.w/2-5)+' '+(-slot.h/2-5)+' h'+(slot.w+10)+' v'+(slot.h+10)+' h-'+(slot.w+10)+'Z'} fill="#35164f" opacity=".45" stroke="#bf89ee" strokeWidth="2"/>
  {Array.from({length:3},(_,j)=><path key={j} className="counter-gravity-press" style={{'--counter-index':j}} d={'M'+(-21+j*20)+' '+(-slot.h/2-26)+'v20m-6 -7 6 8 6 -8'} stroke="#dcb4ff" strokeWidth="3" fill="none"/>)}
 </g>)}
 {badge(225,g.side==='B'?330:470,e.phase==='release'?'SEAL RELEASED':'TRAPS SEALED','#e2bdff')}</g>;
}
function Metal({e,g,persistent=false}){
 if(e.phase==='activate')return <g>{badge(225,areaY(g.owner),'FORGED SHELL','#e4f1fa')}</g>;
 const {ship}=g,rx=Math.max(34,ship.w*.35),ry=Math.max(23,ship.h*.30);
 return <g transform={'translate('+ship.x+' '+ship.y+')'} className={'counter-metal'+(persistent?' counter-metal-persistent':'')}>
  {['M-1 -1L-.2 -1.16-.05 -.6-.7 -.4Z','M.2 -1.16 1 -1 .7 -.4 .05 -.6Z','M-1 .08 -.65 -.34-.1 .1-.18 .82-.9 .64Z','M1 .08 .65 -.34 .1 .1 .18 .82 .9 .64Z'].map((d,i)=>
   <path key={i} className="counter-armor-plate" style={{'--counter-index':i}} transform={'scale('+rx+' '+ry+')'} d={d} fill={i%2?'#95a5ad':'#566c79'} fillOpacity=".84" stroke="#e4f1fa" strokeWidth=".065"/>)}
  {!persistent&&badge(0,-ry-27,e.phase==='apply'?'DAMAGE −'+(e.amount??5)+'%':'ARMOR · −'+(e.amount??0)+' HP','#e4f1fa')}
 </g>;
}
function ShadowVeil({owner,persistent=false}){
 const y=owner==='A'?400:53;
 return <g className={'counter-shadow-veil'+(persistent?' counter-shadow-persistent':'')}>
  <defs><linearGradient id={'shadow-veil-'+owner} x1="0" y1="0" x2="0" y2="1">
   <stop stopColor="#080011" stopOpacity=".06"/><stop offset=".36" stopColor="#150423" stopOpacity=".46"/>
   <stop offset="1" stopColor="#06000e" stopOpacity=".68"/></linearGradient>
   <radialGradient id={'shadow-fog-'+owner}><stop stopColor="#583078" stopOpacity=".52"/><stop offset=".56" stopColor="#25103b" stopOpacity=".36"/><stop offset="1" stopColor="#170724" stopOpacity="0"/></radialGradient>
  </defs>
  <rect x="4" y={y} width="442" height="344" rx="15" fill={'url(#shadow-veil-'+owner+')'}/>
  {Array.from({length:9},(_,i)=><ellipse key={i} className="counter-shadow-fog" style={{'--counter-index':i}}
   cx={i%3*164+52} cy={areaY(owner)-35+Math.floor(i/3)*65} rx={112+i%2*24} ry={52+i%3*11}
   fill={'url(#shadow-fog-'+owner+')'}/>)}
 </g>;
}
function Shadow({e,g,persistent=false}){
 const {ship}=g;
 if(e.phase==='activate'||persistent)return <g><ShadowVeil owner={g.owner} persistent={persistent}/>
  {!persistent&&badge(225,areaY(g.owner),'UMBRAL REPLICA','#cfa5ff')}</g>;
 return <g className="counter-shadow-shatter">
  <ShadowVeil owner={g.owner}/>
  <g transform={'translate('+ship.x+' '+ship.y+')'}>
   <defs><filter id="counter-illusion-glow" x="-50%" y="-50%" width="200%" height="200%">
    <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#e3bbff" floodOpacity="1"/>
    </filter></defs>
   {ship.art&&<image href={ship.art} x={-ship.w/2-6} y={-ship.h/2-8} width={ship.w+12} height={ship.h+16}
    className="counter-shadow-image" filter="url(#counter-illusion-glow)"/>}
   {Array.from({length:10},(_,i)=><ellipse key={i} className="counter-shadow-smoke" style={{'--counter-index':i,'--dy':(-26-i*5)+'px'}}
    cx={-ship.w/2+(i%5)*ship.w/4} cy={18-Math.floor(i/5)*22} rx={14+i%3*8} ry={17+i%4*5}
    fill={'url(#shadow-fog-'+g.owner+')'}/>)}
   {badge(0,-ship.h*.25-36,'ILLUSION · '+(displayAmount(e)??0)+' HP','#d4aefa')}
  </g>
 </g>;
}
const effects={D06:Fire,D07:Ice,D08:Water,D09:Lightning,D10:Wall,D11:Wind,D12:Light,D13:Gravity,D14:Metal,D15:Shadow};
function Release({e,g}){
 return <g>{badge(225,areaY(g.owner),'COUNTER EXPIRED','#c5d9e6')}</g>;
}
function MeasuredScene({event,persistent=false}){
 const ref=useRef(null),[g,setG]=useState(null);
 useLayoutEffect(()=>{
  const root=ref.current?.closest('.f3d-original-arena');if(!root)return;
  setG(geometry(root,event));
 },[event.who,event.targetWho,event.targetKind,event.targetId,event.targetSlot,event.slot]);
 const Effect=event.phase==='release'&&event.family!=='D08'?Release:effects[event.family];if(!Effect)return null;
 return <svg ref={ref} className={'counter-fx-scene'+(persistent?' counter-fx-persistent':'')} viewBox="0 0 450 800" aria-hidden="true" data-counter-scene={asId(event)}>
  {g&&<Effect e={event} g={g} persistent={persistent}/>}
  {g&&event.family==='D12'&&event.phase==='reveal'&&(event.revealedCardId||event.discoveredCardId)&&(()=>{
   const slot=g.slots.find(s=>s.index===event.actualSlot)||g.slots.find(s=>s.covered)||g.slots[0];
   return slot&&<foreignObject x={slot.x-slot.w/2} y={slot.y-slot.h/2} width={slot.w} height={slot.h} className="counter-reveal-slot">
    <FleetPileCardFace id={event.revealedCardId||event.discoveredCardId}/>
   </foreignObject>;
  })()}
 </svg>;
}
export default function CounterBattleEffects({fx}){
 const events=fx?.counterActions||[],[active,setActive]=useState(-1);
 useEffect(()=>{
  setActive(-1);const stamp=fx?.startedAt??performance.now();
  const elapsed=()=>performance.now()-stamp;
  const timers=events.flatMap((event,index)=>[
   window.setTimeout(()=>setActive(index),Math.max(0,event.at-elapsed())),
   window.setTimeout(()=>setActive(current=>current===index?-1:current),Math.max(0,event.at+event.duration-elapsed()))
  ]);return ()=>timers.forEach(window.clearTimeout);
 },[fx?.nonce]);
 const raw=events[active];
 if(!raw)return null;
 let event=raw;
 if(raw.family==='D12'&&raw.phase==='reveal'&&!Number.isInteger(raw.actualSlot)){
  const owner=raw.targetWho,id=raw.revealedCardId||raw.discoveredCardId;
  const side=fx.resolvedSides?.[owner];
  if(side&&id){const actualSlot=projectFleetSlots(side,[],owner,owner).findIndex(s=>s?.id===id);if(actualSlot>0)event={...raw,actualSlot};}
 }
 return <div key={fx.nonce+':'+active} className="counter-fx-event" style={{'--counter-ms':event.duration+'ms'}} data-counter-effect={event.family} data-counter-action={event.action} data-counter-phase={event.phase} data-counter-target-side={event.targetWho} data-counter-target-slot={event.targetSlot} role="status" aria-label={event.text||event.family+' '+event.action}>
  <MeasuredScene event={event}/>

 </div>;
}
// Persistent visuals are attached to authoritative visible defenses only.
// Never render a D15 target before its actual intercept event.
export function CounterResidue({battle}){
 const entries=Object.entries(battle?.sides||{}).flatMap(([who,side])=>(side.defenses||[])
  .filter(d=>d.untilPly==null||d.untilPly>battle.ply)
  .map(d=>({d,who,family:counterFamilyFromId(d.id)}))
  .filter(({family})=>family==='D10'||family==='D14'||family==='D15'));
 return entries.map(({d,who,family})=><MeasuredScene key={d.source||d.id} persistent
  event={{kind:'counter-effect',family,element:COUNTER_FAMILIES[family],phase:'persistent',action:'persistent',who,targetWho:who,
   targetSlot:d.targetSlot,targetId:d.targetId??d.counterTargetId,targetKind:d.targetKind??d.counterTargetKind,remainingHp:d.remainingHp??d.wallHp,maxHp:d.wallMaxHp??d.maxHp??500}}/>);
}

export function CounterIceSlot(){
 return <svg className="counter-ice-slot" viewBox="0 0 80 96" aria-label="Slot congelato">
  <g transform="translate(40 48)"><IceCrystal width={73} height={90} prefix="persistent-cryo-slot"/></g>
 </svg>;
}
