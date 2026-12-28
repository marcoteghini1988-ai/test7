// Presentation-only policy for the 8 approved gravity families.
// No state mutation; actual native gravity actions own duration, damage and target.
const ids=['weapon-base-gravity-01','weapon-base-gravity-02','weapon-base-gravity-03','weapon-base-gravity-04','weapon-design-20261126-gravity-massa-inerziale','weapon-design-20261126-gravity-implosore-singolarita','weapon-design-20261126-gravity-oscurita-gravitazionale','weapon-design-20261126-gravity-tenebre-infinite'];
const base=id=>String(id??'').replace(/-rarity-[rel]$/,'');
export const reviewedGravityFamily=id=>ids.indexOf(base(id))+1;
export function gravityReviewedMediaPlan(a={}){
 const family=reviewedGravityFamily(a.cardId), shownFamily=reviewedGravityFamily(a.shownId), valid=['A','B'].includes(a.who)&&!!family;
 const ret={valid,family,shownFamily,figureId:null,secondaryFigureId:null,cue:null,contactCue:null,damageContact:false,canFly:false,emptyRelease:false,point:null,coverage:null,retainNative:true};
 if(!valid)return ret;
 const t=a.type,positive=!!a.targetId&&Number(a.actualDamage)>0&&!a.defenseBlocked&&!a.counterPrevented&&a.projectileEmitted!==false&&!a.actualHealing;
 const block=!!a.targetId&&a.defenseBlocked&&a.projectileEmitted!==false&&!a.counterPrevented;
 const emitted=!!a.targetId&&a.projectileEmitted!==false&&!a.counterPrevented;
 if(family<=4&&t==='shot'){
   if(!emitted)return ret;
   return {...ret,figureId:a.cardId,cue:'fire',point:'figure',canFly:true,damageContact:positive,contactCue:positive?'impact':block?'native-block':null};
 }
 if(family===5){
   if(t==='lock')return {...ret,figureId:a.cardId,cue:'lock',point:'target'};
   if(t==='hold')return {...ret,cue:'hold',point:'target'};
   if(t==='pressure'&&a.opponentCards>0)return {...ret,figureId:a.cardId,cue:'fire',point:'target',damageContact:positive,contactCue:positive?'impact':block?'native-block':null};
   return ret;
 }
 if(family===6){
   if(t==='open')return {...ret,figureId:a.cardId,cue:'open',point:'well'};
   if(t==='absorb'&&a.absorbedCardId&&Number(a.absorbedDamage??a.storedDamage)>0)return {...ret,figureId:a.cardId,cue:'absorb',point:'well'};
   if(t==='release'){
      if(!(a.storedDamage>0))return {...ret,emptyRelease:true,point:'well'};
      if(!emitted)return ret;
      return {...ret,figureId:a.cardId,cue:'release',point:'well',canFly:true,damageContact:positive,contactCue:positive?'impact':block?'native-block':null};
   }
   return ret;
 }
 if(family===7&&['field','amplify'].includes(t)){
   const combined=t==='amplify'&&reviewedGravityFamily(a.partnerCardId)===8&&shownFamily===8&&Number(a.discardCards)>0;
   if(t==='amplify'&&!combined)return ret;
   const coverage=[33,66,100].includes(a.coveragePercent)?a.coveragePercent:null;
   return {...ret,figureId:combined?a.partnerCardId:a.cardId,secondaryFigureId:combined?a.cardId:null,cue:combined?'amplify':'field',point:combined?'generator':'field',coverage,damageContact:positive,contactCue:positive?'impact':block?'native-block':null,contactAudioFamily:combined?8:7,contactTargetCardId:a.cardId};
 }
 // An independently presented Amplifier never makes a shot.
 return ret;
}
