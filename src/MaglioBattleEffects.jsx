import PairedComboOverlay from './PairedComboOverlay.jsx';
import StandaloneComboOverlay from './StandaloneComboOverlay.jsx';
import {standaloneComboOrigin,standaloneComboPose} from './standaloneComboMedia.js';
import {STANDALONE_COMBO_BY_ID} from './fleetNext/standaloneComboData.js';
import {isNewMixedCombo,mixedDirectedRoute} from './mixedComboDirection.js';
import {expansionSignature,expansionSound} from './robotExpansionVfx.js';
import {reviewedJawActive,jawHapticPhase,jawPhasePlan} from './terraMetalPresentation.js';
import {reviewedNine,reviewedNineDamage,reviewedNineAudio,preloadReviewedNine} from './robotNineMedia.js';
import {reviewedFulmineShot,reviewedFulmineDamage} from './fulmineReviewedPolicy.js';
import {requestRobotFieldImpact,clearRobotFieldImpact} from './robotFieldImpact.js';
import {buildRobotFigureEntries,robotFigureOrigin,preloadRobotFigure} from './robotAttackFigure.js';
import RobotAttackFigureOverlay from './RobotAttackFigureOverlay.jsx';
import {schedulePresentation} from './fleetNext/robotPresentationClock.js';
import {namedElementalEffect as namedElemental} from './namedElementalVfx.js';
import {fulmineVfx} from './fulmineAuthoredVfx.js';
import {antilightVariant} from './antilightPiercerSpec.js';
import {cancelAntilightSounds} from './antilightAudio.js';
import {coreTargetingVariant,isCoreTargetingKind} from './coreTargetingSpec.js';
import {waterWeaponVariant,isWaterWeaponKind} from './waterWeaponSpec.js';
import {cancelWaterWeaponSounds} from './waterWeaponAudio.js';
import {cancelWindWeaponSounds} from './windWeaponAudio.js';
import {windWeaponVariant} from './windWeaponSpec.js';
import {iceWeaponVariant} from './iceWeaponSpec.js';
import {cancelIceWeaponSounds} from './iceWeaponAudio.js';
import {cancelCoreTargetingSounds} from './coreTargetingAudio.js';
import {fanFragmentVariant,FAN_FRAGMENT_KINDS} from './fanFragmentSpec.js';
import {cancelFanFragmentSounds} from './fanFragmentAudio.js';
import {thermalFireVariant} from './thermalFireSpec.js';
import {cancelThermalFireSounds} from './thermalFireAudio.js';
import React,{useEffect,useLayoutEffect,useMemo,useRef,useState} from 'react';
import {card,cardPreviewFacePath as cardFacePath,cardRole} from './fleetNext/rules.js';
import {projectFleetSlots,projectMachineBerths} from './fleetNext/battlePresentation.js';
import {weaponEffectProfile,weaponPortalOrigin,weaponVisualCards,weaponShotStartMs,weaponExpiryStartMs} from './maglioBattleVisuals.js';
import CoreThunderCardState from './CoreThunderCardState.jsx';
import WeaponCardInteractions from './WeaponCardInteractions.jsx';
import IonicWeaponProjectileScene from './IonicWeaponProjectileScene.jsx';
import MaglioProjectileScene from './MaglioProjectileScene.jsx';
import MetalWeaponProjectileScene from './MetalWeaponProjectileScene.jsx';
import MetalWeaponShotAccents from './MetalWeaponShotAccents.jsx';
import {thermalChargeForShot} from './metalWeaponBattleVisuals.js';
import {isMetalRobotKind} from './metalRobotSpec.js';
import {playSound,preloadFulmineAudio,playFulmineAudio,cancelFulmineAudio,preloadElementalAudio,playElementalCue,cancelElementalAudio} from './audio.js';
import MagneticWeaponEffects from './MagneticWeaponEffects.jsx';
import PrecisionWeaponEffects from './PrecisionWeaponEffects.jsx';
import CinematicWeaponEffects from './CinematicWeaponEffects.jsx';
import {weaponLaunchOrigin,weaponContactPoint} from './weaponKinematics.js';
import WeaponSalvoCardMarks from './WeaponSalvoCardMarks.jsx';
import {weaponSalvoAudioCue} from './weaponSalvoAudio.js';
import {collisionGroups,chainWeaponVariant,COLLISION_RELEASE_AFTER_MS} from './chainWeaponBattleVisuals.js';
import {combatTargetElement,boardHullPoint} from './chainWeaponCanvas.js';
import {requestWeaponHaptic,cancelWeaponHaptics} from './weaponHaptics.js';
import {commandLanceVariant} from './commandLanceSpec.js';
import {cancelCommandLanceSounds} from './commandLanceAudio.js';
import {stormCapacitorVariant,STORM_CAPACITOR_KIND,stormContributionPlan} from './stormCapacitorSpec.js';
import {cancelStormCapacitorSounds} from './stormCapacitorAudio.js';
import {batchWeaponVariant,BATCH_KINDS} from './weaponBatchSpec.js';
import {cancelBatchWeaponSounds} from './weaponBatchAudio.js';
import {fireOverloadVariant} from './fireOverloadSpec.js';
import {cancelFireOverloadSounds} from './fireOverloadAudio.js';
import TriphaseBattleEffects from './TriphaseBattleEffects.jsx';
import EarthBattleEffects from './EarthBattleEffects.jsx';
import FireOverloadTransfers from './FireOverloadTransfers.jsx';
import './MaglioBattleEffects.css';

const point=(rect,board)=>({
 x:((rect.left+rect.width/2)-board.left)*450/board.width,
 y:((rect.top+rect.height/2)-board.top)*800/board.height
});

function targetForShot(root,shot){
 const fleet=root.querySelector(`[data-fleet-side="${shot.who==='A'?'B':'A'}"]`);
 if(shot.targetKind==='part')return fleet?.querySelector('.official-mother');
 return [...(fleet?.querySelectorAll('[data-combat-id]')||[])].find(el=>
  el.dataset.combatId===shot.targetId&&el.dataset.combatKind===shot.targetKind);
}

function placementTarget(root,side,ply,cardIds,id){
 const definition=card(id);
 if(definition?.effectSpec?.type==='deployMachine'){
  const previous=projectMachineBerths(side,cardIds,ply);
  const next=projectMachineBerths(side,[...cardIds,id],ply);
  const berth=next.findIndex((entry,i)=>entry?.pending&&entry.id===id&&
   (!previous[i]?.pending||previous[i].id!==id));
  return berth<0?null:root.querySelector(`[data-fleet-weapon-slot="${berth}"]`);
 }
 const current=projectFleetSlots(side,cardIds,'A');
 const next=projectFleetSlots(side,[...cardIds,id],'A');
 let index=next.findIndex((entry,i)=>entry?.id===id&&entry?.pending&&!current[i]);
 if(index<0){
  const role=cardRole(id);
  index=definition?.effectSpec?.type==='energy'?5:role==='character'?0:
   role==='defense'?(definition?.effectSpec?.type==='trap'?2:1):4;
 }
 return root.querySelector(`[data-fleet-card-slot="A-${index}"]`);
}

// Le tre carte percorrono la distanza reale fra mano e slot della plancia.
function measurePlacements(root,selectedCards,playerSide,ply,board,faceFor=cardFacePath){
 if(!playerSide)return [];
 const already=[];
 return selectedCards.flatMap((entry,index)=>{
  const source=root.querySelector(`[data-fleet-hand-index="${entry.index}"]`);
  const target=placementTarget(root,playerSide,ply,already,entry.id);
  already.push(entry.id);
  if(!source||!target)return [];
  const a=point(source.getBoundingClientRect(),board);
  const b=point(target.getBoundingClientRect(),board);
  return [{...entry,index,from:a,to:b,art:faceFor(entry.id,entry.grade)}];
 });
}

const visualCards=(shots,selectedCards,events,faceFor=cardFacePath,extraRevealIds=[])=>{
 return weaponVisualCards(shots,selectedCards,events,extraRevealIds).filter(c=>faceFor(c.id,c.grade));
};

function WeaponProjectile(){
 return <><ellipse rx="8" ry="18" fill="#8eeaff" opacity=".2"/>
   <path d="M0-18 L6 5 L0 15 L-6 5 Z" fill="#9deaff" stroke="#f1ffff" strokeWidth="1.2"/></>;
}

export default function MaglioBattleEffects({shots=[],events=[],selectedCards=[],playerSide,ply,nonce,originalSides,resolvedSides,startedAt:effectStartedAt,reviewCardFacePath=null,extraRevealIds=[],pace=1,clock=null}){
 const ref=useRef(null),[paths,setPaths]=useState([]),[placements,setPlacements]=useState([]);
 const startedAt=useRef(effectStartedAt??performance.now()).current;
 const projectilePaths=useMemo(()=>paths.filter(p=>p.profile.kind==='gravity-maul'),[paths]);
 const metalPaths=useMemo(()=>paths.filter(p=>['steel-rail','thermal-reclaimer'].includes(p.profile.kind)),[paths]);
 const ionicPaths=useMemo(()=>paths.filter(p=>p.profile.kind==='ionic-dart'&&!fulmineVfx(p.shot)),[paths]);
 // The review match can show unapproved fronts without registering them as
 // playable art. Normal battles always use the official approved path.
 const faceFor=(id,grade)=>reviewCardFacePath?.(id,grade)||cardFacePath(id,grade);
 const reveals=visualCards(shots,selectedCards,events,faceFor,extraRevealIds);
 const figureEntries=useMemo(()=>buildRobotFigureEntries(shots),[shots,nonce]);
 const shotStart=weaponShotStartMs(reveals.length,shots);
 // Il suono segue l'evento reale e gli stessi tempi della traiettoria visiva.
 // La chiave nonce rimonta il componente a ogni risoluzione: nessun doppio audio
 // durante i ricalcoli delle coordinate del ResizeObserver.
 useEffect(()=>{
  const timers=[],collisionKeys=new Set();let requested=false;
  const authored=shots.filter(s=>reviewedFulmineShot(s));for(const id of new Set(authored.map(s=>s.cardId)))preloadFulmineAudio(id);const elemental=shots.filter(s=>expansionSignature(s)||(namedElemental(s)||reviewedNine(s))&&weaponEffectProfile(s.cardId,s)?.elementId!=='mineral');for(const id of new Set(elemental.map(s=>s.cardId)))preloadElementalAudio(id);
  const lance=shots.some(s=>commandLanceVariant(s.cardId)),storm=shots.some(s=>stormCapacitorVariant(s.cardId)),batch=shots.some(s=>batchWeaponVariant(s.cardId)),fire=events.some(e=>antilightVariant(e.cardId)||iceWeaponVariant(e.cardId)||waterWeaponVariant(e.cardId)||windWeaponVariant(e.cardId)||coreTargetingVariant(e.cardId)||fireOverloadVariant(e.cardId)||thermalFireVariant(e.cardId)||fanFragmentVariant(e.cardId));
  const visibility=()=>{if(document.visibilityState!=='visible'){cancelFulmineAudio();cancelElementalAudio();cancelCommandLanceSounds();cancelStormCapacitorSounds();cancelBatchWeaponSounds();cancelFireOverloadSounds();cancelThermalFireSounds();cancelFanFragmentSounds();cancelCoreTargetingSounds();cancelWaterWeaponSounds();cancelIceWeaponSounds();cancelWindWeaponSounds();cancelAntilightSounds();cancelWeaponHaptics();}};
  if(lance||storm||batch||fire||authored.length||elemental.length)document.addEventListener('visibilitychange',visibility);
  const schedule=(delay,callback)=>timers.push(schedulePresentation(clock,delay,callback,startedAt,pace));
  const cue=(profile,phase,time,shot)=>schedule(time,()=>{
   if(document.visibilityState!=='visible')return;
   const root=ref.current?.closest('.f3d-approved-layout'),target=root&&combatTargetElement(root,shot);
   const source=shot.cascadeTransfer&&root?combatTargetElement(root,{...shot,targetKind:shot.sourceTargetKind,targetId:shot.sourceTargetId}):null;
   const origin=source?boardHullPoint(source,root.getBoundingClientRect()):(standaloneComboOrigin(shot)||robotFigureOrigin(shot,figureEntries)||weaponLaunchOrigin(shot));
   const nine=reviewedNine(shot);if(phase==='impact'&&target&&nine&&profile.elementId!=='mineral'&&!reviewedJawActive(shot)&&reviewedNineDamage(shot,nine.element))requestRobotFieldImpact(root,shot,nine.element,weaponContactPoint(boardHullPoint(target,root.getBoundingClientRect()),shot),{phase:startedAt,target,pace,age:0});
   if(phase==='impact'&&target&&reviewedFulmineDamage(shot))requestRobotFieldImpact(root,shot,'fulmine',weaponContactPoint(boardHullPoint(target,root.getBoundingClientRect()),shot),{phase:startedAt,target,pace,age:0});
   const pan=target&&['impact','block'].includes(phase)?(boardHullPoint(target,root.getBoundingClientRect()).x-225)/225:
    origin?(origin.x-225)/225:0;
   if(shot.expansion){if(expansionSound(shot.cardId,phase,shot))playElementalCue(shot.cardId,phase,pan,phase==='impact'?.55:.35,shot);;}
   else if(reviewedFulmineShot(shot))playFulmineAudio(shot.cardId,phase==='impact'&&!reviewedFulmineDamage(shot)?'block':phase,pan,phase==='impact'?.57:pace>1?.30:undefined,shot);
   else if(fulmineVfx(shot))playFulmineAudio(shot.cardId,phase,pan,pace>1?.30:undefined);
   else if(nine&&!reviewedJawActive(shot)&&reviewedNineAudio(shot.cardId,phase,shot))playElementalCue(shot.cardId,phase,pan,phase==='impact'?.59:pace>1?.30:undefined,shot);
   else if(reviewedJawActive(shot)){
    if(reviewedNineAudio(shot.cardId,phase,shot))playElementalCue(shot.cardId,phase,pan,pace>1?.30:undefined,shot);
    else if(phase==='block'){const cue=weaponSalvoAudioCue(profile,shot,phase);playSound(cue.type,cue.pitchSemitones,pan,cue.level,cue.timeScale);}
    if(target&&reviewedNineDamage(shot,'metallo')&&['impact','onActualPullTurn','onActualFinalTear','onActualPairCollisionOnly','onActualFloorCollisionOnly'].includes(phase)){
      let point=weaponContactPoint(boardHullPoint(target,root.getBoundingClientRect()),shot);
      if(shot.jawCombo&&shot.contactMode==='pair'){const mate=shots.find(q=>q!==shot&&q.jawCombo&&q.visualGroupId===shot.visualGroupId&&q.targetId!==shot.targetId),unit=mate&&combatTargetElement(root,mate);if(unit){const a=weaponContactPoint(boardHullPoint(unit,root.getBoundingClientRect()),mate);point={x:(point.x+a.x)/2,y:(point.y+a.y)/2};}}
      requestRobotFieldImpact(root,shot,'metallo',point,{phase:startedAt,group:shot.jawCombo?shot.visualGroupId:undefined,target,pace,age:0});
    }
   }else if(namedElemental(shot))playElementalCue(shot.cardId,phase,pan,pace>1?.30:undefined,shot);
   else{const cue=weaponSalvoAudioCue(profile,shot,phase);playSound(cue.type,cue.pitchSemitones,pan,cue.level,cue.timeScale);}
   const result=requestWeaponHaptic(profile.kind,jawHapticPhase(phase),profile.tier,{salvoCount:shot.salvoCount,boost:profile.boost,
    finisher:shot.finisher,salvoLast:shot.salvoLast,destroyed:shot.destroyed,jawPhase:shot.jawPhase,inductionBonusPercent:shot.inductionBonusPercent,coreStage:shot.coreChargeStage||1,comboBonus:profile.kind==='thunder-hammer'&&shot.impactIndex===1});
   if(result.status==='requested')requested=true;
   if(ref.current){ref.current.dataset.hapticStatus=result.status;
    ref.current.dataset.hapticPhase=phase;ref.current.dataset.hapticPattern=JSON.stringify(result.pattern);}
  });
  for(const shot of shots){
   if(shot.standaloneCombo||shot.pairedCombo)continue; // dedicated cues on native clock
   if(!shot.fires&&!shot.defenseBlocked&&!shot.coreChargeLost&&!shot.energySpent)continue;
   const profile=weaponEffectProfile(shot.cardId,shot);
   if(!profile)continue;
   if(shot.expansion){
    const start=shotStart+(shot.delayMs||0);if(!shot.sharedSweep||shot.sweepLead)cue(profile,'fire',start,shot);
    cue(profile,shot.defenseBlocked?'block':shot.actualDamage>0?'impact':'contact',start+profile.flightMs,shot);continue;
   }
   if(reviewedFulmineShot(shot)){
    const start=shotStart+(shot.delayMs||0);
    if(profile.chargeMs>0&&(!shot.sharedSweep||shot.sweepLead)&&(!shot.coreChargeLost||shot.energySpent>0))cue(profile,'charge',Math.max(0,start-profile.chargeMs),shot);
    if(!shot.fires&&!shot.defenseBlocked)continue;
    if(!shot.sharedSweep||shot.sweepLead)cue(profile,shot.cascadeTransfer?'transfer':'fire',start,shot);
    cue(profile,shot.defenseBlocked?'block':'impact',start+profile.flightMs,shot);
    if(profile.kind==='ionic-probe'&&reviewedFulmineDamage(shot)&&shot.probeMarkAfter&&!shot.destroyed)cue(profile,'mark',start+profile.flightMs+35,shot);
    continue;
   }
   if(reviewedJawActive(shot)){const start=shotStart+(shot.delayMs||0);for(const step of jawPhasePlan(shot,profile,start,collisionKeys,COLLISION_RELEASE_AFTER_MS)||[])cue(profile,step.phase,step.time,shot);continue;}
   if(!profile.sound)continue;
   if(profile.kind==='alloy-collision'){
    const representative=shots.find(s=>s.visualGroupId===shot.visualGroupId&&s.jawCombo&&s.fires);
    if(representative&&representative!==shot)continue;
    if(collisionKeys.has(shot.visualGroupId))continue;
    collisionKeys.add(shot.visualGroupId);
   }
   const start=shotStart+(shot.delayMs||0);
   if(shot.burnTick){cue(profile,'impact',start,shot);continue;}
   if(profile.kind===BATCH_KINDS.judgment&&shot.fires&&!shot.defenseBlocked)cue(profile,'alignment',start+profile.flightMs-220,shot);
   if(profile.kind===BATCH_KINDS.mortar&&shot.impactIndex===0&&shot.energySpent>0)cue(profile,'energy',start-300,shot);
   if(profile.kind===STORM_CAPACITOR_KIND)for(const step of stormContributionPlan(shot,start))cue(profile,step.phase,step.at,shot);
   if((!shot.sharedSweep||shot.sweepLead)&&profile.kind!==STORM_CAPACITOR_KIND&&profile.sound.charge&&(profile.kind!=='growing-thunder-core'||shot.energySpent>0))
    cue(profile,'charge',Math.max(0,start-profile.chargeMs)+(profile.kind==='growing-thunder-core'?20:0),shot);
   if(profile.kind==='growing-thunder-core'){
    if(shot.coreChargeLost)cue(profile,'lost',Math.max(0,start-profile.chargeMs)+20,shot);
    if(shot.fires&&!shot.defenseBlocked)cue(profile,'compression',start+profile.flightMs-240,shot);
   }
   if(!shot.fires&&!shot.defenseBlocked)continue;
   if((!shot.sharedSweep||shot.sweepLead)&&(profile.kind!==FAN_FRAGMENT_KINDS.fan||shot.sweepLead))cue(profile,shot.cascadeTransfer?'transfer':'fire',start,shot);
   if(!reviewedNine(shot)&&namedElemental(shot)&&shot.comboActualDamage>0&&!shot.defenseBlocked)cue(profile,'impact',start+profile.flightMs+150,shot);
   cue(profile,shot.defenseBlocked?'block':(isMetalRobotKind(profile.kind)||isWaterWeaponKind(profile.kind)||isCoreTargetingKind(profile.kind))&&shot.actualDamage<=0?'contact':'impact',start+profile.flightMs,shot);
   if(profile.kind==='ionic-probe'&&reviewedFulmineDamage(shot)&&shot.probeMarkAfter&&!shot.destroyed)cue(profile,'mark',start+profile.flightMs+35,shot);
   if(profile.kind==='alloy-collision')cue(profile,'release',start+profile.flightMs+COLLISION_RELEASE_AFTER_MS,shot);
   if(profile.kind==='magnetic-grapple'&&['tear','release'].includes(shot.jawPhase)&&!shot.jawReleaseAfterCombo)
    cue(profile,'release',start+profile.flightMs+420,shot);
  }
  for(const event of events.filter(e=>e.kind==='weapon-break-defense'&&chainWeaponVariant(e.cardId))){
   cue(weaponEffectProfile(event.cardId),'defense',shotStart-180,event);
  }
  for(const event of events.filter(e=>e.kind==='weapon-core-expired'))
   cue(weaponEffectProfile(event.cardId),'release',weaponExpiryStartMs(shots,shotStart),event);
  return ()=>{timers.forEach(cancel=>cancel());clearRobotFieldImpact(ref.current?.closest('.f3d-approved-layout'),startedAt);if(authored.length)cancelFulmineAudio();if(elemental.length)cancelElementalAudio();if(requested)cancelWeaponHaptics();if(lance||storm||batch||fire||authored.length||elemental.length){document.removeEventListener('visibilitychange',visibility);cancelCommandLanceSounds();cancelStormCapacitorSounds();cancelBatchWeaponSounds();cancelFireOverloadSounds();cancelThermalFireSounds();cancelFanFragmentSounds();cancelCoreTargetingSounds();cancelWaterWeaponSounds();cancelIceWeaponSounds();cancelWindWeaponSounds();cancelAntilightSounds();}};
 },[nonce,shots,shotStart,pace,clock]);
 useLayoutEffect(()=>{
  const root=ref.current?.closest('.f3d-approved-layout');
  if(!root)return;
  const hitTargets=new Set();
  const measure=()=>{
   const board=root.getBoundingClientRect();
   if(!board.width||!board.height)return;
   setPlacements(measurePlacements(root,selectedCards,playerSide,ply,board,faceFor));
   const collisionShots=collisionGroups(shots).flat();
   setPaths(shots.filter(s=>s.fires||s.defenseBlocked||s.coreChargeLost||s.energySpent||collisionShots.includes(s)).flatMap(shot=>{
    const profile=weaponEffectProfile(shot.cardId,shot);
    const special=!!profile?.approved;
    const target=special?combatTargetElement(root,shot):targetForShot(root,shot);
    if(!target)return [];
    const measured=special?boardHullPoint(target,board):point(target.getBoundingClientRect(),board);
    const hullContact=special?weaponContactPoint(measured,shot):measured;
    const to=shot.counterContact?{...hullContact,y:shot.counterContact.owner==='A'?424:218}:hullContact;
    const source=shot.cascadeTransfer?combatTargetElement(root,{...shot,
     targetKind:shot.sourceTargetKind,targetId:shot.sourceTargetId}):null;
    if(shot.cascadeTransfer&&!source)return [];
    const row=STANDALONE_COMBO_BY_ID[shot.cardId];const directed=shot.standaloneCombo&&shot.contributor&&isNewMixedCombo(row)?{...mixedDirectedRoute(standaloneComboPose(row,shot.contributor,shot.who),to).from,edge:'standalone-combo-'+shot.who}:null;
    const from=directed||(source?{...boardHullPoint(source,board),edge:'previous-hull'}:(standaloneComboOrigin(shot)||robotFigureOrigin(shot,figureEntries)||weaponLaunchOrigin(shot)));
    if(!from||!profile)return [];
    const start=shotStart+(shot.delayMs||0);
    if(!profile.approved&&!shot.defenseBlocked&&!shot.counterPrevented){
     target.classList.add('f3d-ship-hit');
     target.style.setProperty('--ship-hit-delay',(start+profile.flightMs)/pace+'ms');
     hitTargets.add(target);
    }
    return [{shot,from,to,profile,start}];
   }));
  };
  measure();
  const observer=new ResizeObserver(measure);observer.observe(root);
  return ()=>{
   observer.disconnect();
   for(const target of hitTargets){
    target.classList.remove('f3d-ship-hit');
    target.style.removeProperty('--ship-hit-delay');
   }
  };
 },[shots,selectedCards,playerSide,ply,nonce,shotStart,reviewCardFacePath]);

 useLayoutEffect(()=>{
  if(!clock)return;
  const sync=()=>{
   for(const node of ref.current?.querySelectorAll('.maglio-card-flight,.maglio-card-reveal')||[]){
    for(const animation of node.getAnimations()){if(animation.playState!=='paused')animation.pause();animation.currentTime=clock.elapsed/pace;}
   }
  };
  sync();return clock.subscribe(sync);
 },[clock,pace,placements.length,reveals.length]);

 return <div ref={ref} className="maglio-battle-stage" aria-hidden="true"
  style={{'--robot-pace':pace}} data-robot-pace={pace} clock={clock} data-weapon-effects={paths.length} data-card-flights={placements.length}>
  {placements.map(({id,index,from,to,art})=>{
   const style={left:from.x-29,top:from.y-43,'--card-dx':to.x-from.x+'px',
    '--card-dy':to.y-from.y+'px','--card-delay':index*110/pace+'ms'};
   return art&&<React.Fragment key={nonce+'-place-'+index}>
    <img className="maglio-card-flight" src={art} alt="" draggable={false} style={style}/>
    <WeaponSalvoCardMarks cardId={id} className="maglio-card-flight" style={style}/>
   </React.Fragment>;
  })}
  {reveals.map(({id,grade},index)=>{
   if(figureEntries.some(e=>e.ids.has(id))||shots.some(s=>s.cardId===id&&s.standaloneCombo))return null;
   const destination=index<selectedCards.length?placements[index]?.to:null;
   const style={'--reveal-delay':(650+index*520)/pace+'ms',
     '--reveal-x':(destination?.x??225)-225+'px',
     '--reveal-y':(destination?.y??379.5)-379.5+'px'};
   return <React.Fragment key={nonce+'-reveal-'+index+'-'+id}>
    <img className="maglio-card-reveal" src={faceFor(id,grade)} alt="" draggable={false} style={style}/>
    <WeaponSalvoCardMarks cardId={id} className="maglio-card-reveal" style={style}/>
   </React.Fragment>;
  })}
  <StandaloneComboOverlay {...{events,shots,shotStart,startedAt,pace,clock}}/>
  <PairedComboOverlay {...{events,paths,shotStart,startedAt,pace,clock}}/>
  <RobotAttackFigureOverlay entries={figureEntries} shotStart={shotStart} startedAt={startedAt} pace={pace} clock={clock}/>
  <WeaponCardInteractions events={events} paths={paths} startedAt={startedAt} pace={pace} clock={clock} originalSides={originalSides} resolvedSides={resolvedSides}/>
  <CoreThunderCardState events={events} paths={paths} startedAt={startedAt} pace={pace} clock={clock} expiryAt={weaponExpiryStartMs(shots,shotStart)}/>
  <TriphaseBattleEffects paths={paths} startedAt={startedAt} pace={pace} clock={clock}/>
  <EarthBattleEffects paths={paths} startedAt={startedAt} pace={pace} clock={clock} originalSides={originalSides}/>
  <CinematicWeaponEffects paths={paths} events={events} originalSides={originalSides} shotStart={shotStart} startedAt={startedAt} pace={pace} clock={clock}/>
  <FireOverloadTransfers events={events} shots={shots} shotStart={shotStart} startedAt={startedAt} pace={pace} clock={clock} originalSides={originalSides} resolvedSides={resolvedSides}/>
  <IonicWeaponProjectileScene paths={ionicPaths} startedAt={startedAt} pace={pace} clock={clock}/>
  <MaglioProjectileScene paths={projectilePaths} startedAt={startedAt} pace={pace} clock={clock} cinematic/>
  <MetalWeaponProjectileScene paths={metalPaths} startedAt={startedAt} pace={pace} clock={clock} cinematic/>
  <MagneticWeaponEffects paths={paths} events={events} startedAt={startedAt} pace={pace} clock={clock}
   shotStart={shotStart} resolvedSides={resolvedSides} cinematic/>
  <PrecisionWeaponEffects paths={paths} startedAt={startedAt} pace={pace} clock={clock} cinematic/>
  <svg className="maglio-battle-effects" viewBox="0 0 450 800" focusable="false">
   {paths.map(({shot,from,to,profile,start},index)=>{
    if(profile.approved)return <g key={nonce+'-shot-'+index}
     className="maglio-shot magnetic-shot" data-shooter={shot.who}
     data-target-kind={shot.targetKind} data-target-id={shot.targetId}
     data-actual-damage={shot.actualDamage} data-expansion-signature={shot.expansion?profile.signatureId:undefined} data-expansion-media-fallback={shot.expansion?String(profile.fixtureMediaFallback):undefined} data-projectiles={profile.kind==='alloy-collision'?0:1}
     data-origin-edge={from.edge} data-flight-ms={profile.flightMs/pace}
     data-impact-at-ms={(start+profile.flightMs)/pace} data-projection={shot.expansion?'approved-raster-fixture':'perspective-3d'}
     data-visible-end={shot.standaloneCombo?shot.who==='A'?'rear':'front':shot.expansion?'no-directional-figure':shot.who==='A'?'rear':'front'} data-combo-contributor={shot.standaloneCombo?shot.contributor:undefined} data-weapon-kind={profile.kind}
     data-rarity={profile.rarity} data-sequence={profile.sequence}
     data-triphase-chained={shot.triphaseChained ?? undefined} data-triphase-slot={shot.triphaseFeeds?.length?shot.machineSlot:undefined}
     data-cascade-index={shot.cascadeIndex||0} data-source-target-id={shot.sourceTargetId||''}
     data-transfer-energy={shot.transferEnergySpent||0} data-stage={profile.stage??shot.stage??1}
     data-core-charge-stage={shot.coreChargeStage} data-core-broken={shot.coreChargeBroken}
     data-energy-spent={shot.energySpent||0} data-defense-blocked={shot.defenseBlocked||false}/>;
    const impactDelay=start+profile.flightMs;
    const gradientId='weapon-impact-'+nonce+'-'+index;
    const flashY=shot.who==='A'?790:10;
    const angle=Math.atan2(to.y-from.y,to.x-from.x)*180/Math.PI+90;
    const impactCore=profile.impactCore||profile.core;
    const impactGlow=profile.impactGlow||profile.glow;
    const impactSecondary=profile.impactSecondary||profile.secondary;
    const metal=['steel-rail','thermal-reclaimer'].includes(profile.kind);
    const volumetric=metal||profile.kind==='gravity-maul';
    const style={'--shot-core':profile.core,'--shot-glow':profile.glow,
     '--shot-secondary':profile.secondary,'--maglio-flight-ms':profile.flightMs+'ms',
     '--maglio-impact-ms':profile.impactMs+'ms'};
    return <g key={nonce+'-shot-'+index} className="maglio-shot"
     data-shooter={shot.who} data-target-kind={shot.targetKind}
     data-target-id={shot.targetId} data-actual-damage={shot.actualDamage}
     data-projectiles="1" data-origin-edge={from.edge}
     data-flight-ms={profile.flightMs} data-impact-at-ms={impactDelay}
     data-projection={volumetric?'perspective-3d':'legacy'}
     data-visible-end={volumetric?(shot.who==='A'?'rear':'front'):undefined}
     data-weapon-kind={profile.kind} data-rarity={profile.rarity} style={style}>
     <defs><radialGradient id={gradientId}>
      <stop offset="0" stopColor={impactCore} stopOpacity=".95"/>
      <stop offset=".42" stopColor={impactGlow} stopOpacity=".55"/>
      <stop offset="1" stopColor={impactGlow} stopOpacity="0"/>
     </radialGradient></defs>
     {!metal&&<g transform={'translate(225 '+flashY+')'} className="weapon-portal-flash"
      style={{'--maglio-flight-delay':start+'ms'}}>
      <ellipse rx="21" ry="9" fill={profile.glow} opacity=".8"/>
      <ellipse rx="9" ry="4" fill={profile.core}/>
     </g>}
     {!volumetric&&<g className="maglio-pulse-travel"
      style={{'--maglio-from-x':from.x+'px','--maglio-from-y':from.y+'px',
       '--maglio-to-x':to.x+'px','--maglio-to-y':to.y+'px',
       '--maglio-from-scale':shot.who==='A'?1.18:.68,
       '--maglio-to-scale':.68+Math.max(0,Math.min(1,to.y/800))*.5,
       '--maglio-flight-delay':start+'ms'}}>
      <g transform={'rotate('+angle+') scale('+profile.scale+')'}>
       {profile.kind!=='gravity-maul'&&Array.from({length:profile.trailBands},(_,i)=><path key={i}
        d={'M'+(-4-i*3)+' '+(20+i*3)+' Q0 '+(35+i*8)+' '+(4+i*3)+' '+(20+i*3)}
        fill="none" stroke={i%2?profile.secondary:profile.glow}
        strokeWidth={Math.max(1,2-i*.25)} opacity={.78-i*.15}/>)}
       <WeaponProjectile profile={profile}/>
      </g>
     </g>}
     {metal?<MetalWeaponShotAccents shot={shot} profile={profile} start={start} to={to} gradientId={gradientId}/>:
     <g transform={'translate('+to.x+' '+to.y+') scale('+profile.impactScale+')'}
      style={{'--maglio-impact-delay':impactDelay+'ms'}}>
      <g className="maglio-gravity-impact">
       <ellipse rx="48" ry="34" fill={'url(#'+gradientId+')'}/>
       {Array.from({length:profile.impactRings},(_,i)=><ellipse key={i}
        className="maglio-impact-ring" rx={22+i*8} ry={13+i*5}
        fill="none" stroke={i%2?impactSecondary:impactCore}
        strokeWidth={Math.max(1,2.1-i*.25)}
        style={{'--ring-delay':impactDelay+i*65+'ms'}}/>)}
       {Array.from({length:4+profile.tier*2},(_,i)=>{
        const a=i*Math.PI*2/(4+profile.tier*2);
        const x=Math.cos(a),y=Math.sin(a);
        return <path key={i} d={'M'+(x*14)+' '+(y*9)+' L'+(x*(29+profile.tier*4))+' '+(y*(20+profile.tier*3))}
         stroke={i%2?impactSecondary:impactCore} strokeWidth="1.4" strokeLinecap="round"/>;
       })}
      </g>
     </g>}
    </g>;
   })}
  </svg>
 </div>;
}

