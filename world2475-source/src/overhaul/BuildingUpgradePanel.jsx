import React from 'react';
import {BUILDING_PLANS,buildingOffer,startBuildingUpgrade} from './buildingProgression.js';
import {useWorldLocale} from './worldUiLocale.js';
import './BuildingUpgradePanel.css';
const timer=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
export default function BuildingUpgradePanel({id,state,inventory,level,now,readOnly,onCommit}){
 const {t}=useWorldLocale(),offer=buildingOffer(state,inventory,id,level,now),b=offer.building,plan=offer.plan,title=t(({hangar:'Hangar',decks:'Archivio mazzi',arena:'Arena'})[id],({hangar:'Hangar',decks:'Deck archive',arena:'Arena'})[id]),max=BUILDING_PLANS[id].length;
 const current=BUILDING_PLANS[id][b.level-1],work=offer.reason==='working';
 return <section className={'build-upgrade '+(work?'build-working':'')} data-building={id} data-level={b.level} data-working={work}>
 <div className="build-upgrade-progress"><div><h2>{title}</h2><small>{t('Livello','Level')} {b.level}/{max} · {t(current.it,current.en)}</small></div><span>{Array.from({length:max},(_,i)=><i key={i} className={i<b.level?'built':''}/>)}</span></div>
 {work?<><div className="construction-art"><img src="/assets/authored-workshop-art/technicians/artisan-lantern-kneeling.webp" alt=""/><img src="/assets/authored-workshop-art/technicians/artisan-clipboard-standing.webp" alt=""/></div><strong>{t('Ampliamento in corso','Expansion underway')} · {timer(offer.remaining)}</strong><progress max={b.job.readyAt-b.job.startedAt} value={b.job.readyAt-b.job.startedAt-offer.remaining}/></>:plan?<><p>{t('Prossimo ampliamento','Next expansion')}: {t(plan.it,plan.en)}</p><span>LV {plan.xpLevel} · ◈ {plan.price} · {plan.minutes} min</span><button disabled={readOnly||!offer.ok} onClick={()=>onCommit(startBuildingUpgrade(state,inventory,id,level))}>{offer.reason==='xp'?t('Livello insufficiente','Level too low'):offer.reason==='credits'?t('Crediti insufficienti','Not enough credits'):t('Migliora','Upgrade')}</button></>:<strong>{t('Livello massimo','Maximum level')}</strong>}
 </section>;
}
