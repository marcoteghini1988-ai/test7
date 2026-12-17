import React from 'react';

const strings={
 it:['Dotazione','Impostazioni','Apri la mappa trascinando in basso','Chiudi la mappa trascinando in alto','Mappa della campagna','Apri la campagna','Archivio mappe e diario'],
 en:['Gear','Settings','Drag down to open the map','Drag up to close the map','Campaign map','Open campaign','Map archive and journal'],
 de:['Ausrüstung','Einstellungen','Zum Öffnen der Karte nach unten ziehen','Zum Schließen nach oben ziehen','Kampagnenkarte','Kampagne öffnen','Kartenarchiv und Tagebuch'],
 fr:['Équipement','Paramètres','Glisser vers le bas pour ouvrir la carte','Glisser vers le haut pour fermer la carte','Carte de campagne','Ouvrir la campagne','Archives et journal'],
 es:['Equipo','Ajustes','Desliza hacia abajo para abrir el mapa','Desliza hacia arriba para cerrar el mapa','Mapa de la campaña','Abrir campaña','Archivo de mapas y diario'],
 zh:['装备','设置','向下拖动打开地图','向上拖动收起地图','战役地图','打开战役','地图档案和日志']
};
export function homeText(locale){
 const [kit,settings,open,close,map,campaign,archive]=strings[locale]||strings.it;
 return {kit,settings,open,close,map,campaign,archive};
}
export function ExpeditionRoll(){
 return <svg viewBox="0 0 56 40" aria-hidden="true">
 <g transform="translate(28 5)" filter="url(#filo-shadow)" strokeLinecap="round" strokeLinejoin="round">
<path d="M-9-1v7m18-7v7" stroke="url(#filo-metal)" strokeWidth="1.4" />
<path d="M-20 8q-2 3 0 7l4 2h30l5-3q2-4 0-7l-4-1h-32z" fill="url(#filo-map)" stroke="#3b2b21" strokeWidth="1.18" />
<path d="M-14 8q-2 4 0 8m28-8q2 4 0 8" stroke="#765338" strokeWidth=".65" />
<path d="M-17 6.7q-2 5 0 10.1m32-10.1q2 5 0 10.1" fill="none" stroke="#f5d596" strokeWidth="1.3" />
<path d="M-19 9.5q-1 2 .3 4m.8-5.7q-1.6 4 0 7.5" stroke="#725034" strokeWidth=".52" fill="none" />
<path className="roll-tip" d="M-6 16h12v5l-6 6-6-6z" fill="url(#filo-badge)" stroke="url(#filo-metal)" strokeWidth="1.15" />
<path className="roll-tip" d="m-2.8 20 2.8 2.7 2.8-2.7" fill="none" stroke="#96d0bb" strokeWidth="1.18" />
<path d="M-12 9H12" stroke="#ffe8b6" opacity=".8" strokeWidth=".62" />
<path d="M-12 14H12" stroke="#90613a" opacity=".8" strokeWidth=".62" />
</g>
 </svg>;
}
export default function HomePilotMark({nickname,level,xp,threshold,onClick,onKit,onSettings,text,units,repair,cap,repairLabel,levelLabel}){
 const fill=86*Math.min(1,Math.max(0,xp/Math.max(1,threshold)));
 return <div className="helios-thread">
  <svg className="thread-art" viewBox="0 0 390 118" aria-hidden="true">
   <defs>
 <linearGradient id="filo-metal" x1="0" x2=".95" y1="0" y2=".7"><stop stopColor="#835735" /><stop offset=".23" stopColor="#f8dda0" /><stop offset=".49" stopColor="#b48149" /><stop offset=".7" stopColor="#fff0b0" /><stop offset="1" stopColor="#795031" /></linearGradient>
 <linearGradient id="filo-skin" x2=".8" y2="1"><stop stopColor="#d49254" /><stop offset=".38" stopColor="#75513a" /><stop offset="1" stopColor="#332924" /></linearGradient>
 <linearGradient id="filo-map" x1="0" y1=".3" x2=".85" y2=".7"><stop stopColor="#835437" /><stop offset=".18" stopColor="#dfb576" /><stop offset=".46" stopColor="#ffebae" /><stop offset=".72" stopColor="#cf9b5b" /><stop offset="1" stopColor="#785136" /></linearGradient>
 <linearGradient id="filo-glass" x2=".2" y2="1"><stop stopColor="#b5ecda" /><stop offset=".42" stopColor="#529f94" /><stop offset=".68" stopColor="#24686a" /><stop offset="1" stopColor="#123335" /></linearGradient>
 <radialGradient id="filo-badge"><stop stopColor="#35464a" /><stop offset=".78" stopColor="#1b3135" /><stop offset="1" stopColor="#10242a" /></radialGradient>
 <linearGradient id="filo-rule"><stop stopColor="#bd965a" stopOpacity="0" /><stop offset=".22" stopColor="#c59c5e" stopOpacity=".8" /><stop offset=".5" stopColor="#f9dda2" /><stop offset=".78" stopColor="#c59c5e" stopOpacity=".8" /><stop offset="1" stopColor="#bd965a" stopOpacity="0" /></linearGradient>
 <filter id="filo-shadow" x="-35%" y="-35%" width="180%" height="190%"><feGaussianBlur in="SourceAlpha" stdDeviation="1.25" /><feOffset dy="1.05" /><feComponentTransfer><feFuncA type="linear" slope=".88" /></feComponentTransfer><feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge></filter>
</defs>
   <path d="M5 57 C36 59 58 61 85 60 H155 Q178 60 187 65 Q195 70 203 65 Q211 60 235 60H313 Q347 61 385 56" fill="none" stroke="#101c23" opacity=".62" strokeWidth="1.9" />
   <path d="M5 56 C36 58 58 60 85 59 H155 Q178 59 187 64 Q195 69 203 64 Q211 59 235 59H313 Q347 60 385 55" fill="none" stroke="url(#filo-rule)" strokeWidth="1.15" />
   <path d="M170 58q10-2 17 2m16 0q7-4 17-2" stroke="#e9c585" strokeWidth=".55" fill="none" />
   <g transform="translate(33 34)" filter="url(#filo-shadow)">
 <path d="M-23 4Q-24-11-15-16M23 4Q24-11 15-16M-19 10q5 10 16 11m6 0q11-1 16-11" fill="none" stroke="url(#filo-metal)" strokeWidth="1.55" />
 <path d="M-18 9q5 8 15 9m6 0q10-1 15-9" fill="none" stroke="#d6b77f" strokeWidth=".5" strokeDasharray="1 1.6" />
 <path d="M-17-10l5-5 4 2L0-21l8 8 4-2 5 5M-23 4l4 4 1-4m41 0-4 4-1-4" fill="none" stroke="url(#filo-metal)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
 <path d="m0-16 3 3-3 3-3-3z" fill="#9ad7c3" stroke="#f8dca1" strokeWidth=".55" />
 <text x="0" y="-3" textAnchor="middle" fill="#ebc68c" letterSpacing="1.4" fontFamily="Noto Sans, sans-serif" fontWeight="700" fontSize="6.4">LV</text>
 <text x="0" y="12" textAnchor="middle" fill="#fff1cc" fontFamily="Noto Serif, Georgia, serif" fontWeight="700" fontSize="17">{String(level).padStart(2,'0')}</text>
 <path d="m0 18 2.8 2.8-2.8 2.8-2.8-2.8z" fill="#63aa9c" stroke="#eacb8f" strokeWidth=".55" />
</g>
   <g filter="url(#filo-shadow)">
 <text x="64" y="33.5" fill="#fff1d2" fontFamily="Noto Serif, Georgia, serif" fontSize="14.8" fontWeight="700" textLength={nickname.length>12?132:undefined} lengthAdjust="spacingAndGlyphs">{nickname}</text>
 <path d="M64 46H150M64 44h8m73 0h5" stroke="#756b59" strokeWidth=".63" />
 <path d={`M64 46h${fill}`} stroke="url(#filo-metal)" strokeWidth="1.8" strokeLinecap="round" />
 <path d="M70 46v3m8-3v2m8-2v3m8-3v2m8-2v3m8-3v2m13-2v2m8-2v3m8-3v2m8-2v3" stroke="#ccb082" strokeOpacity=".7" strokeWidth=".6" />
 <path transform={`translate(${fill-52} 0)`} d="m116 42 3 4-3 4-3-4z" fill="url(#filo-glass)" stroke="#f3d9a1" strokeWidth=".64" />
 <path d="M63 40l3 2-3 2-3-2zm86 0 3 2-3 2-3-2z" fill="#c6a472" />
</g>
   <g transform="translate(232 27)" filter="url(#filo-shadow)">
<g id="filo-dotazione" strokeLinejoin="round" strokeLinecap="round">
 
 <path d="M-19 2l2 5 7 3 6-.35 4 3 4-3 6 .35 7-3 2-5" fill="none" stroke="#382820" strokeWidth="3.3" />
 <path d="M-19 2l2 5 7 3 6-.35 4 3 4-3 6 .35 7-3 2-5" fill="none" stroke="url(#filo-metal)" strokeWidth="1.7" />
 
 <g transform="translate(-8.1 -1) rotate(-17)">
 <path d="M-5-8-2.6-11h5.2L5-8V5L2.6 8h-5.2L-5 5Z" fill="#172728" stroke="url(#filo-metal)" strokeWidth="1.25" />
 <path d="M-3.1-7h6.2v9L1 4h-2l-2.1-2Z" fill="url(#filo-glass)" stroke="#d6b87d" strokeWidth=".58" />
 <path d="M-3.5-8.6h7M-2.8 5h5.6" stroke="#e9c68a" strokeWidth=".72" />
 <path d="M0-5v7m-1.6-3L0-3l1.6 2" stroke="#d5efcb" strokeWidth=".42" opacity=".8" fill="none" />
 </g>
 <g transform="translate(8.1 -1) rotate(17)">
 <path d="M-5-8-2.6-11h5.2L5-8V5L2.6 8h-5.2L-5 5Z" fill="#172728" stroke="url(#filo-metal)" strokeWidth="1.25" />
 <path d="M-3.1-7h6.2v9L1 4h-2l-2.1-2Z" fill="url(#filo-glass)" stroke="#d6b87d" strokeWidth=".58" />
 <path d="M-3.5-8.6h7M-2.8 5h5.6" stroke="#e9c68a" strokeWidth=".72" />
 <path d="M0-5v7m-1.6-3L0-3l1.6 2" stroke="#d5efcb" strokeWidth=".42" opacity=".8" fill="none" />
 </g>
 
 <path d="M0 1 4.7 5.3 0 9.6-4.7 5.3Z" fill="url(#filo-metal)" stroke="#342820" strokeWidth=".72" />
 <path d="M0 3 2.4 5.3 0 7.6-2.4 5.3Z" fill="#214846" stroke="#fff0b0" strokeWidth=".44" />
 <path d="M-.9 5.3H.9" stroke="#c5e7cc" strokeWidth=".46" />
 </g>
</g>
   <g transform="translate(285 27)" filter="url(#filo-shadow)" strokeLinejoin="round">
 <path d="M-9-11-14-6v10l5 5h4V6l-6-4v-7l6-3v-3zM2-11 7-6v10L2 9h-3V6l5-4v-7l-5-3v-3z" fill="url(#filo-metal)" stroke="#cead74" strokeWidth=".55" />
 <path d="M-12-5v7m17-7v7M-9 10h11" fill="none" stroke="#553c29" strokeWidth=".85" />
 <path d="M-4-9 1-4 1 3-4 8-9 3-9-4z" fill="url(#filo-glass)" stroke="#c9dbac" strokeWidth=".66" />
 <path d="M-4-7v13m-4-8 4-2 4 2m-7 4 3 2 3-2" stroke="#daf6d5" strokeWidth=".45" opacity=".72" fill="none" />
 <text x="11" y="2.5" fill="#fff1d2" fontFamily="Noto Serif, Georgia, serif" fontSize="13.8" fontWeight="700">{repair.units}/{cap}</text>
   {repair.bonus>0&&<text x="21" y="-10" fill="#ffedb4" fontSize="9" fontWeight="bold">+{repair.bonus}</text>}
 <g fill="url(#filo-glass)" stroke="#e0c58c" strokeWidth=".4"><path d="m11 7 3-1 2 2-2 2-3-1z" opacity={repair.units>0?1:0.19} /><path d="m17 7 3-1 2 2-2 2-3-1z" opacity={repair.units>1?1:0.19} /><path d="m23 7 3-1 2 2-2 2-3-1z" opacity={repair.units>2?1:0.19} /><path d="m29 7 3-1 2 2-2 2-3-1z" opacity={repair.units>3?1:0.19} /></g>
</g>
   <g transform="translate(355 27)" filter="url(#filo-shadow)" strokeLinecap="round">
 <path d="M-13 9h26M-11-9h22" stroke="#8f693e" strokeWidth="1" /><path d="M-11-11h22M-12 11h24" stroke="url(#filo-metal)" strokeWidth=".68" />
 <path d="M-8-8V8M0-8V8M8-8V8" stroke="#392c22" strokeWidth="2.5" />
 <path d="M-8-8V8M0-8V8M8-8V8" stroke="url(#filo-metal)" strokeWidth=".85" />
 <path d="m-11-4 3-2 3 2v3l-3 2-3-2zm8 7 3-2 3 2v3l-3 2-3-2zm8-8 3-2 3 2v3l-3 2-3-2z" fill="url(#filo-metal)" stroke="#ffe0a3" strokeWidth=".45" />
 <path d="M-9-3h2m6 8h2m6-9h2" stroke="#583f2a" strokeWidth=".75" />
 <path d="m-15 0 2-2 2 2-2 2zm26 0 2-2 2 2-2 2z" fill="#74b9aa" stroke="#d0bb89" strokeWidth=".45" />
</g>
   <g fill="#fff0d4" fontFamily="Noto Sans, sans-serif" fontSize="7.6" fontWeight="700" letterSpacing=".24" textAnchor="middle" filter="url(#filo-shadow)">
   <text x="232" y="51" textLength={text.kit.length>10?51:undefined} lengthAdjust="spacingAndGlyphs">{text.kit.toUpperCase()}</text><text x="290" y="51" textLength={units.length>11?55:undefined} lengthAdjust="spacingAndGlyphs">{units.toUpperCase()}</text><text x="353" y="51" textLength={text.settings.length>11?60:undefined} lengthAdjust="spacingAndGlyphs">{text.settings.toUpperCase()}</text>
 </g>
  </svg>
  <button type="button" className="home-pilot-mark" aria-label={nickname+', '+levelLabel+' '+level+', '+xp+'/'+threshold+' XP'} onClick={onClick}/>
  <button type="button" className="collaudo2040-zaino" title={text.kit} aria-label={text.kit} aria-haspopup="dialog" onClick={onKit}/>
  <span className="thread-repairs" role="img" title={repairLabel} aria-label={repairLabel}/>
  <button type="button" className="helios-settings" aria-label={text.settings} title={text.settings} onClick={onSettings}/>
 </div>;
}
