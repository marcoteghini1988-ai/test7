import {presentationAge} from './fleetNext/robotPresentationClock.js';
import {preloadElement,drawNamedElementalShot} from './namedElementalVfx.js';
import {robotNineOrigin,reviewedNineAudio} from './robotNineMedia.js';
import {gravityReviewedMediaPlan} from './gravityReviewedMedia.mjs';
import {drawGravityReviewedFigure,drawReviewedGravityShot,gravityReviewedLaunchAt} from './gravityReviewedRaster.js';
import {requestRobotFieldImpact,clearRobotFieldImpact} from './robotFieldImpact.js';
import React, { useLayoutEffect, useRef } from 'react';
import { combatTargetElement, boardHullPoint } from './chainWeaponCanvas.js';
import { weaponLaunchOrigin } from './weaponKinematics.js';
import { cardFacePath } from './fleetNext/rules.js';
import { gravityTimings, gravityFamily, gravityDescriptor } from './gravityBattleSequence.js';
import { clip, soft, opticalSurface } from './gravityArtwork.js';
import { hammer, twins, catenary, axial } from './gravityShots.js';
import { ballast, well, blanket, pressure, singularity, darkness } from './gravityFields.js';
import {playGravityAction,preloadElementalAudio,playElementalCue,cancelElementalAudio} from './audio.js';
import {requestWeaponHaptic,cancelWeaponHaptics} from './weaponHaptics.js';
import './GravityBattleEffects.css';
const pigments = ['#dcad83', '#a9cbea', '#ceafe6', '#ecd395'];
const painters = [null, hammer, twins, catenary, axial, pressure, singularity, darkness, darkness];
function context(canvas) {
  const c = canvas.getContext('2d');
  c.setTransform(2, 0, 0, 2, 0, 0);
  return c;
}
function geometry(root, a, ply) {
  const rect = root.getBoundingClientRect(),
    to = combatTargetElement(root, a),
    origin = weaponLaunchOrigin({
      ...a,
      launchPly: ply
    });
  const target = to ? boardHullPoint(to, rect) : {
    x: 225,
    y: a.who === 'A' ? 125 : 449,
    radius: 30
  };
  const visual = to?.querySelector('.f3d-escort-hull,.f3d-craft-hover') || null;
  const pile = root.querySelector('.fleet-card-pile--discard')?.getBoundingClientRect();
  const A = pile ? {
    x: (pile.x + pile.width / 2 - rect.x) * 450 / rect.width,
    y: (pile.y + pile.height / 2 - rect.y) * 800 / rect.height
  } : {
    x: 81,
    y: 547
  };
  const aperture = {
    x: 170 + Math.min(1, a.machineSlot || 0) * 103,
    y: a.who === 'A' ? 405 : 198
  };
  return {
    origin,
    grounded:to?.dataset.machineMobility==='grounded',
    allyOrigin:a.absorbedCardId?weaponLaunchOrigin({...a,cardId:a.absorbedCardId,machineSlot:a.allySlot??(a.machineSlot===0?1:0),launchPly:ply}):null,
    target,
    visual,
    tier: a.tier,
    action: a,
    well: aperture,
    piles: {
      A,
      B: {
        x: 80,
        y: 176
      }
    }
  };
}
export default function GravityBattleEffects({fx:e,ply:t}) {
 const ref=useRef(null);
 useLayoutEffect(()=>{
  const el=ref.current,root=el.closest(".f3d-approved-layout"),canvas=el.querySelector("canvas"),ctx=context(canvas),label=el.querySelector(".gravity-impact-label");
  const actions=e.gravityActions,plans=actions.map(a=>gravityReviewedMediaPlan(a));
  for(const a of actions)for(const id of [a.cardId,a.shownId])if(id){preloadElement(id);preloadElementalAudio(id);}
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches,texture=actions.some(a=>[3,4,6].includes(a.family))?opticalSurface(root):null;
  const layers=actions.map((a,index)=>{
   const l=geometry(root,a,t);l.texture=texture;
   const plan=plans[index];const o=plan.family<=4?robotNineOrigin(a):null;l.figureReady=!!o;
   if(o)l.origin=o;
   if(a.type==="amplify"||a.type==="field"){
    const r=root.getBoundingClientRect();l.covered=[...root.querySelectorAll(".live-slot--occupied")].map(node=>{const b=node.getBoundingClientRect();return{x:(b.x+b.width/2-r.x)*450/r.width,y:(b.y+b.height/2-r.y)*800/r.height,w:b.width*450/r.width,h:b.height*800/r.height,stage:{personaggio:1,difesa:1,trappola:2,attacco:2,energia:3}[node.dataset.slotRole]||3}});
   }
   if(a.type==="amplify"){const top=a.discards.B.at(-1),src=top&&(cardFacePath(top)||"/assets/special-cards/module-card-planet_char_1.png");if(src){l.discardFace=new Image;l.discardFace.src=src;}}
   return l;
  });
  let last=-1,frame=0,stopAudio=null,vibrated=false,contactCue=false,attached=true,launchCue=false;
  if(texture)Promise.resolve().then(async()=>{const bg=new Image;bg.src=root.querySelector(".live-background")?.style.backgroundImage.match(/url\(["']?(.*?)["']?\)/)?.[1]||"";await bg.decode().catch(()=>{});if(attached){const ready=opticalSurface(root);layers.forEach(l=>l.texture=ready);}});
  const phase=e.startedAt;
  function reset(index){const l=layers[index],v=l?.visual;if(v){v.style.removeProperty("scale");v.style.removeProperty("translate");v.style.removeProperty("filter");}}
  function cue(id,p,pan,max,a){if(reviewedNineAudio(id,p,a))playElementalCue(id,p,pan,max,a);}
  const contactAt=gravityTimings.reveal+gravityTimings.flight*gravityTimings.hit;
  function draw(time){
   let ms=time-(e.gravityOffset||0);ctx.clearRect(0,0,450,800);if(ms<0){el.style.visibility="hidden";return;}
   el.style.visibility="visible";let index=0;
   while(index<actions.length-1&&ms>=actions[index].duration){ms-=actions[index].duration;index++;}
   if(!actions[index]||ms>=actions[index].duration){el.style.visibility="hidden";reset(index);return;}
   const a=actions[index],l=layers[index],plan=plans[index];
   if(index!==last){reset(last);last=index;vibrated=contactCue=launchCue=false;el.style.setProperty("--gravity-ink",pigments[a.tier]);stopAudio?.();stopAudio=null;if(!plan.valid)stopAudio=playGravityAction(a);}
   const launch=gravityReviewedLaunchAt(a,contactAt);
   if(plan.valid&&!launchCue&&plan.cue&&ms>=launch){launchCue=true;const id=plan.figureId||a.cardId;cue(id,plan.cue,(l.origin.x-225)/225,e.pace>1?.46:void 0,a);}
   const u=clip((ms-gravityTimings.reveal)/gravityTimings.flight),hit=gravityTimings.hit,retire=soft((ms-a.duration+260)/260);el.dataset.action=a.type;
   if(ms>=gravityTimings.reveal){
    ctx.save();ctx.globalAlpha*=1-retire;const painted=reduced&&u<hit?Math.min(u,.61):u;
    if(plan.valid&&(plan.family>4||l.figureReady))drawGravityReviewedFigure(ctx,a,ms,contactAt,reduced,e.pace||1);
    if(plan.emptyRelease||a.type==="release"&&!plan.canFly){if(painted<.36)painters[a.family](ctx,l,painted);}
    else if(plan.valid){
      const direct=plan.family<=4&&a.type==="shot";
      if(direct&&plan.canFly){
       const own=drawReviewedGravityShot(ctx,a,l,ms,contactAt,a.duration,reduced,plan);
       if(!own){
        const shot={...a,fires:plan.canFly};const drawn=drawNamedElementalShot(ctx,{shot,profile:{tier:a.tier,flightMs:contactAt,impactMs:Math.max(300,a.duration-contactAt)},from:l.origin,to:l.target,start:0},ms,{reduced});
        if(!drawn&&(ms<contactAt||plan.damageContact))painters[a.family](ctx,l,painted);
       }else if(a.defenseBlocked&&ms>=contactAt){drawNamedElementalShot(ctx,{shot:{...a,fires:true},profile:{tier:a.tier,flightMs:0,impactMs:a.duration-contactAt},from:l.target,to:l.target,start:0},ms-contactAt,{reduced});}
      }else if(!direct){
       // Real native field/singularity/ballast remains authoritative.
       if(a.type==="pressure"&&!plan.damageContact&&u>=hit)ballast(ctx,l.target,l.tier,u,0);
       else if(a.type==="release"&&!plan.damageContact&&u>=hit){/* No impact from empty or blocked release. */}
       else painters[a.family](ctx,l,painted);
       drawReviewedGravityShot(ctx,a,l,ms,contactAt,a.duration,reduced,plan);
      }
    }else painters[a.family](ctx,l,painted);
    ctx.restore();
   }
   const z=(u-hit)/(1-hit),onHit=z>=0&&(plan.damageContact||plan.contactCue==="native-block");
   if(onHit&&!contactCue){contactCue=true;
    if(plan.damageContact){
     const id=plan.contactAudioFamily===8?a.partnerCardId:a.cardId;cue(id,"impact",(l.target.x-225)/225,.60,a);
     if(!reduced){const target=combatTargetElement(root,a);if(target)requestRobotFieldImpact(root,{...a,fires:true},"gravita",l.target,{phase,group:index,target,pace:e.pace||1,age:Math.max(0,ms-contactAt)});}
    }else playElementalCue(a.cardId,"block",(l.target.x-225)/225,e.pace>1?.14:void 0);
   }
   label.hidden=!onHit;if(onHit){label.textContent=plan.damageContact?"−"+a.actualDamage+" HP":"PARATO";label.style.left=clip(l.target.x,47,403)+"px";label.style.top=clip(l.target.y-(l.target.radius||25)-11-4*soft(z),65,573)+"px";label.style.opacity=(1-retire)*(.58+.42*soft(z*8));}
   if(l.visual){let squeeze=0,shake=0;
    const compression=plan.damageContact||a.type==="lock"||a.type==="hold";
    if(compression&&(["pressure","release"].includes(a.type)||a.family===3||a.family===4)&&u>.5&&u<hit)squeeze=Math.sin(Math.PI*clip((u-.5)/.32))*(a.family===3?.08:.13);
    if(onHit&&plan.damageContact){shake=Math.sin(z*18)*Math.exp(-z*8)*(a.family===1?4:2);if(!vibrated){vibrated=true;if(!reduced)requestWeaponHaptic("gravity-attack","impact",a.tier);}}
    if(!reduced){l.visual.style.scale=1+squeeze*.45+" "+(1-squeeze);l.visual.style.translate=shake+"px "+(l.grounded?0:Math.abs(shake)*.4)+"px";l.visual.style.filter=onHit&&plan.damageContact&&z<.62?"brightness("+(1+.36*Math.exp(-z*6))+") drop-shadow(0 0 "+(3+3*(1-z))+"px "+pigments[a.tier]+")":"";}
   }
  }
  const tick=()=>{draw(presentationAge(e.clock,performance.now(),e.startedAt,e.pace||1));frame=requestAnimationFrame(tick);},silence=()=>{if(document.visibilityState==="hidden"){stopAudio?.();cancelElementalAudio();cancelWeaponHaptics();clearRobotFieldImpact(root,phase);}};
  document.addEventListener("visibilitychange",silence);tick();
  return()=>{document.removeEventListener("visibilitychange",silence);attached=false;stopAudio?.();cancelElementalAudio();cancelAnimationFrame(frame);reset(last);clearRobotFieldImpact(root,phase);};
 },[e,t]);
 return <div ref={ref} className="gravity-vfx" aria-label="Effetto di battaglia Gravità"><canvas width="900" height="1600" aria-hidden="true"/><div className="gravity-impact-label" hidden/></div>;
}
export function GravityResidue({
  battle,
  active
}) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const canvas = ref.current,
      root = canvas.closest('.f3d-approved-layout'),
      ctx = context(canvas);
    ctx.clearRect(0, 0, 450, 800);
    if (!battle) return;
    const fields = [];
    for (const who of ['A', 'B']) for (const m of battle.sides[who].machines || []) {
      const id = m.sourceCardId,
        f = gravityFamily(id);
      if (f < 5 || f > 7 || m.destroyed || m.hp <= 0 || m.untilPly <= battle.ply || active?.some(a => a.cardId === id && a.who === who)) continue;
      const tier = gravityDescriptor(id).tier;
      const mine = {
        cardId: id,
        who,
        tier,
        machineSlot: m.slot,
        targetKind: m.nextMassTarget === 'mother' ? 'part' : 'escort',
        targetId: m.nextMassTarget
      };
      const g = geometry(root, mine, battle.ply);
      if (f === 5 && m.nextMassTarget) ballast(ctx, g.target, tier, 0);
      if (f === 6) well(ctx, g.well, 13 + tier, 0, tier, .78);
      if (f === 7) fields.push({
        percent: Math.min(100, (Math.floor(Math.max(0, battle.ply - m.deployedPly - 1) / 2) + 1) * 33),
        tier
      });
    }
    if (fields.length) {
      const f = fields.sort((a, b) => b.percent - a.percent)[0];
      ctx.save();
      ctx.globalAlpha = .53;
      blanket(ctx, f.percent, 1, 0, f.tier);
      ctx.restore();
    }
  }, [battle, active]);
  return <div className="gravity-residue" aria-hidden="true"><canvas ref={ref} width="900" height="1600" /></div>;
}
