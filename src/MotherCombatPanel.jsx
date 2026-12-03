import React from 'react';

function FleetVitalGlyph({type}){
 return <svg x="-65" y="-57" width="130" height="114" viewBox="0 0 32 28" aria-hidden="true" focusable="false"
  fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
  {type==='bridge'?<><path d="M3 22L7 8Q16 3 25 8L29 22ZM8 20L11 9M16 7V21M22 9L25 20M3 24H29"/>
   <path d="M8 11H24" strokeWidth=".8"/></>:type==='weapons'?<><path d="M3 22L10 14L24 5L29 3L27 9L14 20Z"/>
    <path d="M10 14L17 17M24 5L27 9M10 21L10 26L17 21M8 16L3 16L8 11M3 26L7 22"/></>:
   <><rect x="9" y="7" width="14" height="14" rx="1.5"/><rect x="12" y="10" width="8" height="8" rx=".5" strokeWidth=".8"/>
    <path d="M12 7V2M20 7V2M12 21V26M20 21V26M9 10H3M9 18H3M23 10H29M23 18H29"/>
    <path d="M3 8V12M3 16V20M29 8V12M29 16V20" strokeWidth=".8"/></>}
 </svg>;
}
export default function MotherCombatPanel({components,shots}){
 return <g fontFamily="Arial, Liberation Sans, sans-serif" textAnchor="middle" fontWeight="700" fill="#f8fbff">
  <path stroke="#8fb9cf" strokeWidth="4" opacity=".55" d="M342 3282h2388 M1138 3331v342 M1934 3331v342"/>
  {components.map(({id,label,value},i)=><g key={id} transform={'translate('+(740+i*796)+' 3387)'}>
   <g color="#9debf9"><FleetVitalGlyph type={id}/></g>
   <text y="144" fontSize="90" fill="#d7ecfa">{label}</text>
   <text y="266" fontSize="106" fill="#ffffff">{value}</text>
  </g>)}
  {shots.map(({id,label,cost},i)=>{
   const accent=i?'#ffe3a1':'#a2f2ff';
   return <g key={id} transform={'translate('+(927+i*1218)+' 3858)'}>
    <rect x="-580" y="-131" width="1160" height="275" rx="39" fill="#07182e" fillOpacity=".85" stroke={accent} strokeOpacity=".78" strokeWidth="5"/>
    <text y="-22" fontSize="87" fill={accent}>{label.toUpperCase()}</text>
    <text y="94" fontSize="86">{cost}</text>
   </g>
  })}
 </g>
}
