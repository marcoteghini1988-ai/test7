import {FullBleedFace} from './FullBleedCard.jsx';
import {hasReplacementFace,machineReplacementId} from './replacementFaces.js';
import React,{useId,useSyncExternalStore} from 'react';
import {getCardTextLocale,subscribeCardTextLocale} from './cardTextLocale.js';
import {motherMachineCardAsset,motherMachineCardFields} from './motherMachineCards.js';

import MotherCombatPanel from './MotherCombatPanel.jsx';
import {motherPanelData} from './motherPanelData.js';

const ASSET_ROOT=(import.meta.env.VITE_ASSET_ROOT||'/assets').replace(/\/+$/,'');

export default function MotherMachineCardFront({shipId,rarita}){
 const locale=useSyncExternalStore(subscribeCardTextLocale,getCardTextLocale,getCardTextLocale);
 const spec=motherMachineCardFields(shipId,rarita,locale);
 const titleId=useId();
 if(!spec)return null;
 if(shipId==="L-GRAVITY"&&hasReplacementFace(machineReplacementId("mother",shipId,rarita)))return <span className="replacement-machine-face"><FullBleedFace cardId={machineReplacementId("mother",shipId,rarita)} language={locale}/></span>;
 const panel=motherPanelData(shipId,locale);
 // Keep long equipment descriptions in the expanded dialog only.
 const [name,element,category,stats]=spec.fields;
 const labels=[name,element,category,{...stats,y:Math.min(stats.y,3185)},spec.fields.at(-1)];
 const summary=[stats.text,...panel.components.map(c=>c.label+' '+c.value),
  ...panel.shots.map(s=>s.label+' '+s.cost)].join(' · ');
 const artwork=motherMachineCardAsset(shipId,rarita,ASSET_ROOT);
 const newId=machineReplacementId('mother',shipId,rarita);
 const original = <svg className="mother-machine-card-front" viewBox="0 0 3072 4608"
  role="img" aria-labelledby={titleId} aria-describedby={titleId+'-stats'} data-element-id={spec.elementId}
  data-mother-card-rarity={rarita}>
  <title id={titleId}>{spec.name+' · '+spec.category+' · '+spec.element+' · '+spec.rarity}</title>
  <desc id={titleId+'-stats'}>{summary}</desc>
  <image href={artwork} width="3072" height="4608"/>
  {labels.map((field,index)=><text key={index} x="1536" y={field.y}
   textAnchor="middle" dominantBaseline="middle" fontSize={field.size}
   fontWeight={field.normal?400:700} fill={field.color}
   stroke="#1B2838" strokeWidth="2" paintOrder="stroke"
   fontFamily="Arial, DejaVu Sans, sans-serif"
   textLength={field.text.length*field.size*.57>field.maxWidth?field.maxWidth:undefined}
   lengthAdjust="spacingAndGlyphs">{field.text}</text>)}
  <MotherCombatPanel {...panel}/>

 </svg>;
 return hasReplacementFace(newId)?<span className="replacement-machine-face"><FullBleedFace cardId={newId} language={locale} fallback={original}/></span>:original;
}
