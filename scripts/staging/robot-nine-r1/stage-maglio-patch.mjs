// R139 exact stage adapter — ordinary Maglio/Cinematic presentation only.
// Native combat, HP calculation, targets, timing, rarity and R3 Fulmine remain unchanged.
import {createHash} from 'node:crypto';
export const STAGE_PIN=Object.freeze({
 commit:'f4411916200c6623fe970931f950ed9564fb0c1a',
 entry:'assets/index-4C3M3Nce.js',
 sha256:'0ed77ab3c055e5aa03cdbc07705ca914fbec1f1eb693e19c81e5f01217c2025d'
});
export function patchStageMaglio(input,{modulePath='./robot-nine-stage.js',verifyPin=true,includeImport=true}={}){
 let text=String(input),count=0;
 const actual=createHash('sha256').update(text).digest('hex');
 if(verifyPin&&actual!==STAGE_PIN.sha256)throw Error('Maglio R139 exact baseline mismatch: '+actual);
 if(text.includes('function rbNineStageFigureOverlay')||text.includes('nineFigureEntries=G.useMemo'))throw Error('Maglio adapter already installed');
 const edit=(old,next)=>{
  const n=text.split(old).length-1;
  if(n!==1)throw Error('R139 Maglio anchor missing/ambiguous ('+n+'): '+old.slice(0,120));
  text=text.replace(old,next);count++;
 };
 // New reviewed sound URLs use existing audio context, stereo pan, master gain,
 // decoded cache, document visibility/cancellation, pause clock and named phase callback.
 edit('function Dy(e){for(const t of["charge","fire","impact","block","contact","activation"])',
      'function Dy(e){for(const url of RbNine.preloadReviewedNine(e)||[])Hre(url);for(const t of["charge","fire","impact","block","contact","activation"])');
 edit('function Z5(e,t,a=0,i){const n=_te(e,t);',
      'function Z5(e,t,a=0,i,shot=null,level=null){const nineUrl=shot?RbNine.reviewedNineAudio(e,t,shot):null,n=nineUrl?{url:nineUrl,phaseFile:true}:_te(e,t);');
 edit('E.gain.setValueAtTime(.8,v),E.gain.linearRampToValueAtTime(0,v+A)',
      'E.gain.setValueAtTime(level??(nineUrl?1:.8),v),nineUrl&&E.gain.setValueAtTime(level??1,v+Math.max(0,A-.045)),E.gain.linearRampToValueAtTime(0,v+A)');
 // Existing native renderer retains protected combos and special types; the nine reviewed
 // runtime handles only its explicitly supported ordinary raster shot paths.
 edit('if(RbFulmineR3.reviewedFulmineShot(a.shot)&&RbFulmineR3.drawAuthoredFulmine(t,a,i,{reduced:r,contactPose:o}))return;if(XOe(t,a,i,{reduced:r,contactPose:o}))return;',
      'if(RbFulmineR3.reviewedFulmineShot(a.shot)&&RbFulmineR3.drawAuthoredFulmine(t,a,i,{reduced:r,contactPose:o}))return;if(a.profile.elementId!=="mineral"&&!rbNineStageJaw(a.shot)&&RbNine.drawReviewedNineShot(t,a,i,{reduced:r,contactPose:o,groupTargets:a.authoredTargets,primary:!a.shot.sharedSweep||a.shot.sweepLead}))return;if(XOe(t,a,i,{reduced:r,contactPose:o}))return;');
 // Add local strong recoil only on actual ordinary reviewed contact, retaining native
 // contact pose as the starting point. Special linked, latched and transferred paths
 // remain exactly native; Earth and jaws are handled by their dedicated adapters.
 edit('ot=je?RbFulmineR3.reviewedFulmineShot(K)?RbFulmineR3.fulmineHullPose(W,Q,{reduced:k,grounded:Qe.target.dataset.machineMobility==="grounded"}):hu(K)?',
      'ot=je?RbFulmineR3.reviewedFulmineShot(K)?RbFulmineR3.fulmineHullPose(W,Q,{reduced:k,grounded:Qe.target.dataset.machineMobility==="grounded"}):RbNine.reviewedNine(K.cardId)&&H.elementId!=="mineral"&&!rbNineStageJaw(K)&&!K.allyShipId&&!K.jawPhase&&!K.jawCombo&&!K.cascadeTransfer&&!K.burnTick?RbNine.reviewedNineHullPose(H,K,Q,{reduced:k,grounded:Qe.target.dataset.machineMobility==="grounded",previous:un(K)?jte(K,Q,H.impactMs,{reduced:k,grounded:Qe.target.dataset.machineMobility==="grounded",previous:fO(H,K,Q,{reduced:k})}):fO(H,K,Q,{reduced:k})}):hu(K)?');
 // Use existing native React renderer clock/layout; keep thirteen R3 figures as published.
 edit('figureEntries=G.useMemo(()=>RbFulmineR3.buildRobotFigureEntries(e),[e,r]),I=W1(V.length)',
      'figureEntries=G.useMemo(()=>RbFulmineR3.buildRobotFigureEntries(e),[e,r]),nineFigureEntries=G.useMemo(()=>RbNine.buildNineFigureEntries(e),[e,r]),I=W1(V.length)');
 edit('const w=[],q=new Set;let L=!1;const P=e.filter(j=>RbFulmineR3.reviewedFulmineShot(j)||hu(j));',
      'const w=[],q=new Set,nineAudioGroups=new Set;let L=!1;const P=e.filter(j=>RbFulmineR3.reviewedFulmineShot(j)||hu(j));');
 edit('const N=e.filter(j=>{var K;return un(j)&&((K=ki(j.cardId,j))==null?void 0:K.elementId)!=="mineral"});',
      'const N=e.filter(j=>{var K;return (un(j)||RbNine.reviewedNine(j.cardId))&&((K=ki(j.cardId,j))==null?void 0:K.elementId)!=="mineral"});');
 // Origin preference: previous actually struck hull > unchanged Fulmine R3 > measured
 // Nine directional emitter > legacy viewport edge. Dedicated native Boato ally routing remains.
 edit('RbFulmineR3.robotFigureOrigin(Q,figureEntries)||mm(Q)',
      'RbFulmineR3.robotFigureOrigin(Q,figureEntries)||RbNine.robotNineOrigin(Q,nineFigureEntries)||mm(Q)');
 edit('RbFulmineR3.robotFigureOrigin(B,figureEntries)||mm(B)',
      'RbFulmineR3.robotFigureOrigin(B,figureEntries)||RbNine.robotNineOrigin(B,nineFigureEntries)||mm(B)');
 // Only real damaging targets get a new material field. Earth/jaw have dedicated cue schedules.
 edit('if(K==="impact"&&ee&&RbFulmineR3.reviewedFulmineDamage(Q))RbFulmineR3.requestRobotFieldImpact(Y,Q,"fulmine",s8e(pr(ee,Y.getBoundingClientRect()),Q),{phase:v,target:ee,pace:u,age:0});if(RbFulmineR3.reviewedFulmineShot(Q))',
      'if(K==="impact"&&ee&&RbFulmineR3.reviewedFulmineDamage(Q))RbFulmineR3.requestRobotFieldImpact(Y,Q,"fulmine",s8e(pr(ee,Y.getBoundingClientRect()),Q),{phase:v,target:ee,pace:u,age:0});const nineRow=RbNine.reviewedNine(Q.cardId),nineOrdinary=!!nineRow&&j.elementId!=="mineral"&&!rbNineStageJaw(Q),ninePhase=K==="transfer"?"fire":K,nineUrl=nineOrdinary?RbNine.reviewedNineAudio(Q.cardId,ninePhase,Q):null; if(nineOrdinary&&K==="impact"&&ee&&RbNine.reviewedNineDamage(Q,nineRow.element))RbNine.requestRobotFieldImpact(Y,Q,nineRow.element,s8e(pr(ee,Y.getBoundingClientRect()),Q),{phase:v,target:ee,pace:u,age:0});if(RbFulmineR3.reviewedFulmineShot(Q))');
 // A simultaneous area effect gets one actual launch/impact recording at its true
 // scheduled instant; separate real delayed darts remain separate. Keep native fallbacks.
 edit('else if(hu(Q))yke(Q.cardId,K,me,u>1?.3:void 0);else if(un(Q))Z5(Q.cardId,K,me,u>1?.3:void 0);',
      'else if(nineUrl){const pulse=[Q.who,Q.machineId||Q.cardId,Q.cardId,ninePhase,X].join(":");if(!nineAudioGroups.has(pulse)){nineAudioGroups.add(pulse);Z5(Q.cardId,ninePhase,me,undefined,Q)}}else if(hu(Q))yke(Q.cardId,K,me,u>1?.3:void 0);else if(un(Q))Z5(Q.cardId,K,me,u>1?.3:void 0);');
 // Polar opposite extra power is already represented by one real aggregate hit.
 // Suppress only redundant +150 ms sound if the approved aggregate cue is available.
 edit('un(j)&&j.comboActualDamage>0&&!j.defenseBlocked&&H(K,"impact",X+K.flightMs+150,j)',
      'un(j)&&j.comboActualDamage>0&&!j.defenseBlocked&&!((j.cardId==="weapon-new-cryogenic-03"||j.cardId.startsWith("weapon-new-cryogenic-03-rarity-")||j.cardId==="weapon-new-cryogenic-05"||j.cardId.startsWith("weapon-new-cryogenic-05-rarity-"))&&RbNine.reviewedNineAudio(j.cardId,"impact",j))&&H(K,"impact",X+K.flightMs+150,j)');
 edit('RbFulmineR3.clearRobotFieldImpact(f.current?.closest(".f3d-approved-layout"),v),P.length',
      'RbFulmineR3.clearRobotFieldImpact(f.current?.closest(".f3d-approved-layout"),v),RbNine.clearRobotFieldImpact(f.current?.closest(".f3d-approved-layout"),v),P.length');
 edit('if(figureEntries.some(e=>e.ids.has(w)))return null;',
      'if(figureEntries.some(e=>e.ids.has(w))||nineFigureEntries.some(e=>e.ids.has(w)))return null;');
 edit('m.jsx(fulmineR3FigureOverlay,{entries:figureEntries,shotStart:I,startedAt:v,pace:u,clock:p}),m.jsx(Hje',
      'm.jsx(fulmineR3FigureOverlay,{entries:figureEntries,shotStart:I,startedAt:v,pace:u,clock:p}),m.jsx(rbNineStageFigureOverlay,{entries:nineFigureEntries,shotStart:I,startedAt:v,pace:u,clock:p}),m.jsx(Hje');
 const impl = [
 'function rbNineStageJaw(shot){const id=String(shot?.cardId||"").replace(/-rarity-[rel]$/,"");return typeof rbNineJawActive==="function"?rbNineJawActive(shot):id==="weapon-designed-metallic-ganasce-magnetiche"||id==="weapon-designed-metallic-collassatore-lega"}',
 'function rbNineStageFigureOverlay({entries,shotStart,startedAt,pace=1,clock}){const ref=G.useRef(null);G.useLayoutEffect(()=>{if(!entries.length||!ref.current)return;const media=matchMedia("(prefers-reduced-motion: reduce)"),nodes=[...ref.current.children];let raf=0;const draw=now=>{const age=Ns(clock,now,startedAt,pace);for(let i=0;i<entries.length;i++){const f=RbNine.robotFigureFrame(entries[i],age,shotStart,pace,media.matches),node=nodes[i];node.style.opacity=f.opacity.toFixed(3);node.style.transform="scale("+f.scale.toFixed(4)+")";node.dataset.figureActive=f.opacity>.01?"true":"false"}if(entries.some(entry=>age<shotStart+entry.lastDelay+470*pace))raf=requestAnimationFrame(draw)};raf=requestAnimationFrame(draw);return()=>cancelAnimationFrame(raf)},[entries,shotStart,startedAt,pace,clock]);return m.jsx("div",{ref,"aria-hidden":true,className:"robot-attack-figure-layer","data-nine-figure-layer":"true",children:entries.map(({key,who,pose})=>m.jsx("img",{alt:"",draggable:false,src:pose.url,className:"robot-attack-figure","data-figure-side":who,"data-figure-view":pose.view,"data-nine-figure":"true",style:{position:"absolute",width:pose.width,height:pose.width*pose.aspect,left:pose.cx-pose.width/2,top:pose.cy-pose.width*pose.aspect/2,objectFit:"contain",opacity:0,transformOrigin:"50% 50%",zIndex:2,filter:"drop-shadow(0 0 9px "+(pose.glow||"rgba(160,218,230,.48)")+")",pointerEvents:"none"}},key))})}'
 ].join('\n');
 if(includeImport){if(/import\s+\*\s+as\s+RbNine\b/.test(text))throw Error('RbNine already imported');text='import * as RbNine from '+JSON.stringify(modulePath)+';\n'+text;}
 text+='\n'+impl+'\n';
 return text;
}
export default patchStageMaglio;
