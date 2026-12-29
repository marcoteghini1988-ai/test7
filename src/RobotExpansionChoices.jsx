import React from 'react';
import {card} from './fleetNext/rules.js';
import {getCardTextLocale} from './cardTextLocale.js';
const actionsAt=(recipe,turn=1)=>recipe?.stages?.find(s=>s.turn===turn)?.actions||[];
export const expansionDecisionInfo=(id,turn=1)=>{
 const recipe=card(id)?.effectSpec?.weaponProfile?.expansionRecipe;
 if(!recipe)return null;
 const actions=actionsAt(recipe,turn),choice=actions.find(a=>a.distribution==='player-choice');
 const shield=turn===1&&recipe.stages.flatMap(s=>s.actions).some(a=>a.op==='shield'&&a.target==='selected-support');
 const optional=actions.map(a=>a.cost?.mode==='optional'?a.cost:a.bonus?.cost?.mode==='optional'?a.bonus.cost:null).filter(Boolean).map(c=>c.amount);
 return {distribution:choice?.choices||[],shield,optional:optional.length?Math.max(...optional):0};
};
export const hasExpansionDecision=id=>{const c=expansionDecisionInfo(id);return !!(c&&(c.distribution.length||c.shield||c.optional));};
export function activeExpansionOptional(b,who='A'){
 if(!b?.robotExpansionReview||b.turn!==who)return [];
 return (b.sides[who].machines||[]).flatMap(m=>{
  const turn=1+(b.ply-m.deployedPly)/2;
  if(!m.weaponProfile?.expansion||m.hp<=0||m.destroyed||m.immediateShotPly===b.ply||!Number.isInteger(turn)||turn<1||b.ply>=m.untilPly)return [];
  const info=expansionDecisionInfo(m.sourceCardId,turn);return info?.optional?[{id:m.id,cardId:m.sourceCardId,amount:info.optional}]:[];
 });
}
export default function RobotExpansionChoices({battle,cardId,selected,change,commit,activeEnergy,changeEnergy}){
 if(!battle?.robotExpansionReview||battle.turn!=='A')return null;
 const it=getCardTextLocale()==='it',t=(a,b)=>it?a:b,info=expansionDecisionInfo(cardId),supportOptions=(battle.sides.A.escorts||[]).filter(s=>!s.destroyed&&s.hp>0),choice=selected||{},ongoing=activeExpansionOptional(battle);
 const ready=(!info?.distribution.length||info.distribution.includes(choice.distribution))&&(!info?.shield||supportOptions.length<=1||supportOptions.some(s=>s.id===choice.supportId));
 return <div data-expansion-options="true" className="f3d-selected-effects">
 {cardId&&hasExpansionDecision(cardId)&&<>
  {info.distribution.length>0&&<label>{t('Distribuisci gli impatti','Distribute the impacts')} <select aria-label={t('Distribuzione impatti','Impact distribution')} value={choice.distribution||''} onChange={e=>change({...choice,distribution:e.target.value})}><option value="">{t('Seleziona','Select')}</option>{info.distribution.map(v=><option key={v} value={v}>{v==='same'?t('Stessa macchina','Same machine'):t('Macchine distinte','Distinct machines')}</option>)}</select></label>}
  {info.shield&&<label>{t('Supporto alleato da proteggere','Allied Support to protect')} <select aria-label={t('Supporto alleato','Allied Support')} value={choice.supportId||(supportOptions.length===1?supportOptions[0].id:'')} onChange={e=>change({...choice,supportId:e.target.value})}><option value="">{t('Seleziona','Select')}</option>{supportOptions.map(s=><option key={s.id} value={s.id}>{s.name||s.id} · {s.hp}/{s.maxHp} HP</option>)}</select></label>}
  {info.optional>0&&<label><input type="checkbox" checked={!!choice.optionalEnergy} onChange={e=>change({...choice,optionalEnergy:e.target.checked})}/>{t(`Spendi ${info.optional} cariche Energia per l'effetto facoltativo`,`Spend ${info.optional} Energy charges for the optional effect`)}</label>}
  <button type="button" disabled={!ready} onClick={()=>commit({...choice,supportId:choice.supportId||(supportOptions.length===1?supportOptions[0].id:undefined)})}>{t('Attiva Robot Attack','Activate Robot Attack')}</button>
 </>}
 {ongoing.map(x=><label key={x.id}><input type="checkbox" checked={!!activeEnergy[x.id]} onChange={e=>changeEnergy(x.id,e.target.checked)}/>{it?card(x.cardId)?.nome:card(x.cardId)?.name}: {t(`spendi ${x.amount} cariche extra`,`spend ${x.amount} extra charges`)}</label>)}
 </div>;
}
