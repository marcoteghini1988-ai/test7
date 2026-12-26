import {presentationAge} from './fleetNext/robotPresentationClock.js';
import {namedElementalEffect as namedElemental,preloadElement,drawNamedElementalShot} from './namedElementalVfx.js';
import React,{useEffect,useRef} from 'react';
import {Scene} from 'three';
import {MaglioSoftwareRenderer} from './maglioSoftwareRenderer.js';
import {createProjectileCamera,worldPointToBoard,disposeProjectile} from './maglioProjectile3D.js';
import {metalProjectileFlightFrame} from './metalWeaponProjectile3D.js';
import {createChainWeaponModel,articulateChainWeapon} from './chainWeaponProjectile3D.js';
import {chainWeaponVariant,chainWeaponEffectProfile,collisionGroups,collisionMotionPlan,collisionFrame,collisionHullFrame,activeGrappleLinks} from './chainWeaponBattleVisuals.js';
import {weaponPortalOrigin,weaponEffectProfile,weaponShotStartMs,weaponVisualCards} from './maglioBattleVisuals.js';
import {combatTargetElement,boardHullPoint,createEffectCanvas,drawMagneticChain,drawLatch,drawMetalContact} from './chainWeaponCanvas.js';
import {drawCollisionExplosion} from './collisionExplosion.js';
import {prepareCinematicEntry,drawCollisionConvergence,drawDefenseDismantle} from './weaponCinematicRenderer.js';
import {weaponFlightFrame,applyWeaponFlightPose,weaponLaunchOrigin} from './weaponKinematics.js';

const clamp=n=>Math.max(0,Math.min(1,n));
const aliveAfter=(sides,shot)=>{
 const side=sides?.[shot.who==='A'?'B':'A'];if(!side)return true;
 const unit=shot.targetKind==='part'?side.ships[0]:side.escorts.find(e=>e.id===shot.targetId);
 return unit&&unit.hp>0&&!unit.destroyed;
};
function drawInductionField(ctx,from,to,profile,age,energy){
 const dx=to.x-from.x,dy=to.y-from.y,length=Math.hypot(dx,dy),nx=-dy/(length||1),ny=dx/(length||1);
 ctx.save();ctx.lineCap='round';
 for(let i=0;i<3;i++){
  ctx.beginPath();
  for(let n=0;n<=25;n++){
   const t=n/25,r=Math.sin(t*Math.PI)*(4+i*2)*Math.sin(t*Math.PI*5-age*.018+i*2.1);
   const x=from.x+dx*t+nx*r,y=from.y+dy*t+ny*r;
   n?ctx.lineTo(x,y):ctx.moveTo(x,y);
  }
  ctx.strokeStyle=[profile.core,profile.glow,profile.secondary][i];ctx.lineWidth=i?1:2.2;
  ctx.globalAlpha=.75;ctx.stroke();
 }
 if(profile.tier===3){
  // Il ponte e le protezioni diamantate rifrangono la stessa scarica.
  for(let i=0;i<4;i++){
   const u=(age*.001+i*.23)%1,x=from.x+dx*u,y=from.y+dy*u;
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx));
   ctx.strokeStyle=i%2?'#c0efff':'#e1c3ff';ctx.lineWidth=1;
   ctx.beginPath();ctx.moveTo(-3,0);ctx.lineTo(0,-2.4);ctx.lineTo(5,0);ctx.lineTo(0,2.4);ctx.closePath();ctx.stroke();ctx.restore();
  }
 }
 if(energy>=1){
  // Un varco nel campo di Difesa, mai un bypass della copertura dei supporti.
  ctx.translate(to.x,to.y);ctx.strokeStyle='#b9e5ff';ctx.lineWidth=1.5;
  for(const side of [-1,1]){
   ctx.beginPath();ctx.ellipse(side*9,0,19,13,0,side<0?Math.PI*.55:-Math.PI*.45,side<0?Math.PI*1.45:Math.PI*.45);ctx.stroke();
  }
 }
 ctx.restore();
}
function drawCollisionField(ctx,group,frame,elapsed,camera,reduced){
 const {profile,plan}=group,p=plan.contact,t=frame.pull;
 if(elapsed<0||frame.phase==='restored')return;
 const impactAge=elapsed-profile.flightMs;
 if(group.shots[0].jawCombo){
  group.shots[0].jawOrigins.forEach((origin,i)=>{
   const index=group.shots[0].contactMode==='floor'?0:i,center=group.centers[index],offset=plan.offsets[index];
   const target={x:center.x+offset.x*frame.pull+(group.shots[0].contactMode==='floor'?(i?7:-7):0),
    y:center.y+(offset.y-plan.forward)*frame.pull+plan.forward*frame.advance};
   const from=weaponLaunchOrigin({...group.shots[0],...origin,jawRole:i?'b':'a',stage:1,impactIndex:0,salvoIndex:0});
   if(impactAge<75)drawMagneticChain(ctx,from,target,profile,camera,elapsed,frame.pull,1);
  });
  return drawCollisionExplosion(ctx,p,profile,impactAge,camera,{reduced});
 }
 ctx.save();ctx.translate(p.x,p.y);ctx.globalAlpha=impactAge>=0?Math.max(0,1-impactAge/180):.45+t*.5;
 // Due poli curvi convergenti, coerenti con il giogo aperto della carta.
 const radius=54-t*23;
 for(const s of [-1,1]){
  ctx.beginPath();ctx.ellipse(s*(18-t*12),0,radius,25,0,s<0?Math.PI*.55:-Math.PI*.45,s<0?Math.PI*1.45:Math.PI*.45);
  ctx.strokeStyle=profile.secondary;ctx.lineWidth=2;ctx.stroke();
  ctx.beginPath();ctx.ellipse(s*(18-t*12),0,radius-5,22,0,s<0?Math.PI*.55:-Math.PI*.45,s<0?Math.PI*1.45:Math.PI*.45);
  ctx.strokeStyle=profile.glow;ctx.lineWidth=.8;ctx.stroke();
 }
 if(profile.tier===3){
  // Le staffe prismatiche chiudono una gabbia segmentata; niente altri colpi.
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4+Math.sin(elapsed*.001)*.1,r=radius+12;
   ctx.save();ctx.translate(Math.cos(a)*r,Math.sin(a)*r*.58);ctx.rotate(a);
   ctx.fillStyle=i%2?'#b4edff':'#d0bdff';
   ctx.beginPath();ctx.moveTo(-6,0);ctx.lineTo(0,-2.7);ctx.lineTo(6,0);ctx.lineTo(0,2.7);ctx.closePath();ctx.fill();ctx.restore();
  }
 }
 ctx.restore();
 if(frame.rush>.08&&!reduced){
  // Sfilacci di velocità DIETRO i due scafi, non altri proiettili.
  ctx.save();ctx.lineCap='round';
  group.centers.forEach((center,i)=>{
   const offset=plan.offsets[i],x=center.x+offset.x*frame.pull,
    y=center.y+(offset.y-plan.forward)*frame.pull+plan.forward*frame.advance;
   const dx=offset.x,dy=offset.y-plan.forward,len=Math.hypot(dx,dy)||1,
    ux=dx/len,uy=dy/len,trail=15+frame.rush*55;
   for(let n=-1;n<=1;n++){
    ctx.beginPath();ctx.moveTo(x-ux*22-uy*n*10,y-uy*22+ux*n*10);
    ctx.lineTo(x-ux*(22+trail)-uy*n*10,y-uy*(22+trail)+ux*n*10);
    ctx.globalAlpha=frame.rush*(n===0?.7:.35);
    ctx.strokeStyle=n===0?'#e6faff':profile.secondary;ctx.lineWidth=n===0?2.2:1;ctx.stroke();
   }
  });ctx.restore();
 }
 return drawCollisionExplosion(ctx,p,profile,impactAge,camera,{reduced});
}

export default function MagneticWeaponEffects({paths=[],events=[],startedAt,shotStart,resolvedSides,cinematic=false,pace=1,clock=null}){
 const host=useRef(null);
 useEffect(()=>{
  const element=host.current,root=element?.closest('.f3d-approved-layout');if(!root)return;
  const special=paths.filter(p=>chainWeaponVariant(p.shot.cardId));for(const p of special)if(namedElemental(p.shot))preloadElement(p.shot.cardId);
  const breaks=events.filter(e=>e.kind==='weapon-break-defense'&&chainWeaponVariant(e.cardId)?.kind==='induction');
  if(!special.length&&!breaks.length)return;
  const {canvas,ctx}=createEffectCanvas(element),meshCanvas=document.createElement('canvas');element.append(meshCanvas);
  const renderer=new MaglioSoftwareRenderer(meshCanvas,{contactShadow:false});renderer.setPixelRatio(1.5);renderer.setSize(450,800);
  const camera=createProjectileCamera(),scene=new Scene();
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const entries=special.filter(p=>p.profile.kind!=='alloy-collision'&&(p.shot.fires||p.shot.defenseBlocked)).map(path=>
   ({...path,model:createChainWeaponModel(path.profile.kind,path.profile.tier,path.profile.jawRole)}));
  for(const entry of entries)entry.model.scale.setScalar(entry.shot.visualScale||1);
  for(const entry of entries)if(entry.profile.inductionBoostRatio)entry.model.traverse(mesh=>{
   if(mesh.isMesh&&mesh.name.startsWith('Piastra induttiva')){mesh.material.emissive.set(entry.profile.secondary);mesh.material.emissiveIntensity=.12+.18*entry.profile.inductionBoostRatio;}
  });
  const collisions=collisionGroups(special.map(p=>p.shot)).flatMap(shots=>{
   const pairs=shots.map(s=>special.find(p=>p.shot===s));
   const board=root.getBoundingClientRect();
   const targets=shots.map(s=>combatTargetElement(root,s));if(targets.some(t=>!t))return [];
   const centers=targets.map(el=>boardHullPoint(el,board));
   const floor=shots[0].contactMode==='floor';
   const dx=floor?0:centers[1].x-centers[0].x,dy=floor?1:centers[1].y-centers[0].y,length=Math.hypot(dx,dy)||1;
   return [{shots,profile:pairs[0].profile,start:pairs[0].start,targets,centers,
    axis:{x:dx/length,y:dy/length},
    jaws:shots[0].jawOrigins?.map((_,i)=>createChainWeaponModel('magnetic-grapple',pairs[0].profile.tier,i?'b':'a'))||[],
    previous:targets.map(t=>({translate:t.style.translate,hull:t.querySelector('.f3d-escort-visual,.f3d-craft-hover')||t,
     opacity:(t.querySelector('.f3d-escort-visual,.f3d-craft-hover')||t).style.opacity,
     properties:['roll','pitch','lift','light','thrust'].map(name=>[name,t.style.getPropertyValue('--collision-'+name)])})),
    // Porta l'urto davanti alla formazione: due supporti non attraversano
    // la madre ferma che occupa il centro del loro schieramento.
    plan:floor?{forward:0,contact:{x:centers[0].x,y:centers[0].y+18},offsets:[{x:0,y:18}]}:
     collisionMotionPlan(...centers,{forward:shots[0].who==='A'?78:-72})}];
  });
  element.dataset.renderer='volume-depth-buffer';element.dataset.camera='table-fixed';
  const defenseArt=new Map();
  let raf=0,previous=-Infinity;
  const restore=group=>group.targets.forEach((target,i)=>{
   target.style.translate=group.previous[i].translate;delete target.dataset.collisionMotion;
   group.previous[i].properties.forEach(([name,value])=>value?
    target.style.setProperty('--collision-'+name,value):target.style.removeProperty('--collision-'+name));
  });
  const draw=now=>{
   const age=presentationAge(clock,now,startedAt,pace);
   if(now-previous<1000/30){raf=requestAnimationFrame(draw);return;}previous=now;
   ctx.clearRect(0,0,450,800);scene.clear();let pending=false;
   for(const entry of entries){
    const {from,to,start,profile,model,shot}=entry,elapsed=age-start,t=elapsed/profile.flightMs;
    if(t<0){
     pending=true;
     if(!cinematic&&elapsed>=-profile.chargeMs){
      const p=clamp(1+elapsed/profile.chargeMs),origin=from;
      ctx.save();ctx.translate(origin.x,origin.y);ctx.globalAlpha=p*.85;
      if(profile.kind==='induction'){
       for(let i=0;i<3;i++){
        const x=(i-1)*(18-p*9);ctx.fillStyle=i%2?profile.secondary:'#778b9c';
        ctx.fillRect(x-3,-14+(i-1)*(7-p*5),6,28);
        ctx.fillStyle=profile.glow;ctx.fillRect(x-2,-11+(i-1)*(7-p*5),4,3);
       }
       if(profile.tier===3){
        ctx.strokeStyle='#cebfff';ctx.lineWidth=1.8;
        ctx.beginPath();ctx.moveTo(-23,10);ctx.lineTo(-18,-17);ctx.lineTo(18,-17);ctx.lineTo(23,10);ctx.stroke();
       }
      }else{
       for(const s of [-1,1]){ctx.beginPath();ctx.ellipse(s*12,0,8,5,p*Math.PI*3,0,Math.PI*2);
        ctx.strokeStyle=profile.secondary;ctx.lineWidth=2;ctx.stroke();}
      }
      ctx.restore();
     }
     continue;
    }
    if(elapsed>profile.flightMs+profile.impactMs)continue;pending=true;
    const held=profile.kind==='magnetic-grapple'&&shot.jawWasLatched;
    const movingTarget=(held||t>=1)&&combatTargetElement(root,shot);
    const contact=movingTarget?boardHullPoint(movingTarget,root.getBoundingClientRect()):to;
    const pose=cinematic?weaponFlightFrame(from,contact,held?1:t,camera,model.userData.frontZ*model.scale.z,{shot,kind:profile.kind}):metalProjectileFlightFrame(from,contact,held?1:clamp(t),camera,model.userData.frontZ);
    const progress=profile.kind==='magnetic-grapple'?held?1:clamp((t-.82)/.18):clamp(t*1.9);
    articulateChainWeapon(model,progress);
    if(cinematic)applyWeaponFlightPose(model,pose);else{model.position.copy(pose.center);model.rotation.y=pose.yaw;}
    const after=t>=1,alive=aliveAfter(resolvedSides,shot);
    element.dataset.shooter=shot.who;element.dataset.visibleEnd=pose.visibleEnd;
    element.dataset.sequence=profile.sequence;element.dataset.progress=clamp(t).toFixed(3);
    element.dataset.phase=after?'latched':'flight';element.dataset.nose=JSON.stringify(worldPointToBoard(pose.nose,camera));
    if(profile.kind==='magnetic-grapple'){
     const releasing=after&&['tear','release'].includes(shot.jawPhase)&&!shot.jawReleaseAfterCombo;
     const fade=after&&(!alive||shot.defenseBlocked||releasing)?clamp(1-(elapsed-profile.flightMs)/450):1;
     drawMagneticChain(ctx,from,worldPointToBoard(pose.center,camera),profile,camera,age,after?.65:0,fade);
     if(!after||alive&&!shot.defenseBlocked&&(!releasing||elapsed-profile.flightMs<350))scene.add(model);
     if(after&&shot.fires&&!shot.defenseBlocked){drawLatch(ctx,contact,profile,1,fade);if(!cinematic)drawMetalContact(ctx,contact,profile,elapsed-profile.flightMs,520);}
    }else{
     if(!after){
      scene.add(model);
      const tail={x:from.x+(to.x-from.x)*Math.max(0,t-.16),y:from.y+(to.y-from.y)*Math.max(0,t-.16)};
      if(!cinematic)drawInductionField(ctx,tail,worldPointToBoard(pose.nose,camera),profile,age,0);
     }else{
      if(!shot.defenseBlocked&&!cinematic){
       drawMetalContact(ctx,to,profile,elapsed-profile.flightMs);
       if(profile.tier===3){
        const q=clamp((elapsed-profile.flightMs)/profile.impactMs);
        ctx.save();ctx.translate(to.x,to.y);ctx.globalAlpha=1-q;
        for(let i=0;i<3;i++){
         const a=i*Math.PI*2/3,r=8+q*35;ctx.save();ctx.translate(Math.cos(a)*r,Math.sin(a)*r*.65);ctx.rotate(a);
         ctx.strokeStyle=i%2?'#b5f0ff':'#e0c2ff';ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(3,0);ctx.lineTo(0,6);ctx.lineTo(-3,0);ctx.closePath();ctx.stroke();ctx.restore();
        }
        ctx.restore();
       }
      }
      ctx.globalAlpha=clamp(1-(elapsed-profile.flightMs)/profile.impactMs);
      if(shot.defenseBlocked){
       ctx.strokeStyle='#9cdbff';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(to.x,to.y,24,17,0,0,Math.PI*2);ctx.stroke();
       element.dataset.phase='defense-block';
      }else if(!cinematic||shot.inductionMode==='defense')drawInductionField(ctx,{x:to.x-5,y:to.y+(shot.who==='A'?30:-30)},to,profile,age,shot.inductionMode==='defense'?shot.energyCardsSeen||0:0);
      ctx.globalAlpha=1;
     }
    }
   }
   for(const group of collisions){
    const elapsed=age-group.start,frame=collisionFrame(elapsed,group.profile);
    if(frame.phase!=='restored')pending=true;
    if(frame.phase==='waiting')continue;
    element.dataset.collisionPhase=frame.phase;element.dataset.shooter=group.shots[0].who;
    element.dataset.sequence=group.profile.sequence;
    element.dataset.collisionTargets=JSON.stringify(group.shots.map(s=>({kind:s.targetKind,id:s.targetId,damage:s.actualDamage})));
    group.targets.forEach((target,i)=>{
     const direction=(i===0?1:-1)*Math.sign(group.axis.x||1)*(group.shots[0].who==='A'?-1:1);
     const pose=collisionHullFrame(elapsed,group.profile,{direction,reduced});
     if(group.shots[0].contactMode==='floor'&&!reduced){pose.pitch-=18*frame.pull;pose.lift+=8*frame.pull;}
     const offset=group.plan.offsets[i],kick=i===0?-pose.recoil:pose.recoil;
     const x=reduced?0:offset.x*frame.pull+group.axis.x*kick+pose.shake,
      y=reduced?0:(offset.y-group.plan.forward)*frame.pull+group.plan.forward*frame.advance+group.axis.y*kick-pose.shake*.45;
     target.style.translate=`${x}px ${y}px`;target.dataset.collisionMotion=frame.phase;
     for(const [name,unit]of [['roll','deg'],['pitch','deg'],['lift','px'],['light',''],['thrust','']])
      target.style.setProperty('--collision-'+name,pose[name].toFixed(4)+unit);
     if(group.shots[i]?.destroyed&&elapsed>=group.profile.flightMs)
      group.previous[i].hull.style.opacity=String(1-clamp((elapsed-group.profile.flightMs)/320));
    });
    if(group.shots[0].jawCombo&&elapsed<group.profile.flightMs+75){
     group.jaws.forEach((model,i)=>{
      const index=group.shots[0].contactMode==='floor'?0:i,target=boardHullPoint(group.targets[index],root.getBoundingClientRect());
      if(group.shots[0].contactMode==='floor')target.x+=i?7:-7;
      const origin=group.shots[0].jawOrigins[i],from=weaponLaunchOrigin({...group.shots[0],...origin,jawRole:i?'b':'a',stage:1,impactIndex:0,salvoIndex:0});
      applyWeaponFlightPose(model,weaponFlightFrame(from,target,1,camera,model.userData.frontZ,{shot:group.shots[0],kind:'magnetic-grapple'}));
      articulateChainWeapon(model,1);scene.add(model);
     });
    }
    if(cinematic&&!group.shots[0].jawCombo){
     group.cinemaEntry??=prepareCinematicEntry({shot:group.shots[0],profile:group.profile,
      from:weaponPortalOrigin(group.shots[0].who),to:group.plan.contact,start:group.start},camera);
     if(group.cinemaEntry)drawCollisionConvergence(ctx,ctx,group.cinemaEntry,group.plan.contact,elapsed,reduced);
    }
    element.dataset.collisionBurst=drawCollisionField(ctx,group,frame,elapsed,camera,reduced)||'none';
    if(elapsed>=group.profile.flightMs)for(const [i,shot]of group.shots.entries()){const to=boardHullPoint(group.targets[i],root.getBoundingClientRect());drawNamedElementalShot(ctx,{shot,profile:group.profile,from:to,to,start:0},elapsed,{reduced,primary:false});}
    if(frame.phase==='restored')restore(group);
   }
   for(const event of breaks){
    const elapsed=age-(shotStart-180);if(elapsed<0){pending=true;continue;}if(elapsed>1000)continue;pending=true;
    const target=root.querySelector(`[data-fleet-card-slot="${event.who==='A'?'B':'A'}-1"]`);
    if(!target)continue;
    const p=boardHullPoint(target,root.getBoundingClientRect()),t=elapsed/1000;
    if(cinematic){
     const art=target.querySelector('.f3d-slot-art,.f3d-card-fallback');
     if(art){if(!defenseArt.has(art))defenseArt.set(art,art.style.opacity);art.style.opacity=String(clamp(1-elapsed/140));}
     drawDefenseDismantle(ctx,p,weaponEffectProfile(event.cardId),elapsed,camera,{reduced});
     element.dataset.defenseBroken=event.defenseCardId;continue;
    }
    ctx.save();ctx.translate(p.x,p.y);ctx.globalAlpha=1-t;
    for(let i=0;i<7;i++){
     const a=i*Math.PI*2/7,r=9+t*35;
     ctx.save();ctx.translate(Math.cos(a)*r,Math.sin(a)*r*.6);ctx.rotate(a+t*2);
     ctx.fillStyle=i%2?'#b9dcec':'#ffd399';ctx.fillRect(-3,-5,6,10);ctx.restore();
    }
    ctx.restore();element.dataset.defenseBroken=event.defenseCardId;
   }
   renderer.render(scene,camera);
   if(pending)raf=requestAnimationFrame(draw);
  };
  raf=requestAnimationFrame(draw);
  return ()=>{cancelAnimationFrame(raf);collisions.forEach(group=>{restore(group);group.previous.forEach(p=>p.hull.style.opacity=p.opacity);group.jaws.forEach(disposeProjectile);});
   defenseArt.forEach((opacity,art)=>{art.style.opacity=opacity;});
   entries.forEach(e=>disposeProjectile(e.model));renderer.dispose();canvas.remove();meshCanvas.remove();};
 },[paths,events,startedAt,shotStart,resolvedSides,cinematic]);
 return <div ref={host} className="maglio-projectiles-3d magnetic-weapon-effects"/>;
}

// Rimane montato fra i turni: gli arpioni non svaniscono a fine animazione.
// Legge gli scafi veri a ogni fotogramma, seguendo hovering, urto e distruzioni.
export function MagneticGrappleTethers({battle,resolving,fx}){
 const host=useRef(null);
 useEffect(()=>{
  const element=host.current,root=element?.closest('.f3d-approved-layout');
  const links=activeGrappleLinks(battle);if(!root||!links.length)return;
  const {canvas,ctx}=createEffectCanvas(element),camera=createProjectileCamera();
  const shots=fx?.weaponShots||[],groups=collisionGroups(shots);
  const reveals=weaponVisualCards(shots,fx?.selectedCards||[]);
  const start=weaponShotStartMs(reveals.length);
  let raf=0,previous=-Infinity;
  const draw=now=>{
   if(now-previous<1000/30){raf=requestAnimationFrame(draw);return;}previous=now;
   const age=resolving?presentationAge(fx.clock,now,fx.startedAt,fx.pace||1):0,board=root.getBoundingClientRect();
   ctx.clearRect(0,0,450,800);let visible=0;
   for(const link of links){
    const collision=groups.find(g=>g[0].who===link.who&&g.some(s=>s.targetId===link.targetId));
    const cs=collision?.[0],cp=cs&&weaponEffectProfile(cs.cardId,cs);
    const collisionElapsed=cs?age-start-(cs.delayMs||0):0;
    if(cs&&collisionElapsed>cp.flightMs+75)continue;
    const release=shots.find(s=>s.machineId===link.machineId&&['tear','release'].includes(s.jawPhase)&&!s.jawReleaseAfterCombo);
    if(resolving&&release&&age>=start+(release.delayMs||0)+weaponEffectProfile(release.cardId,release).flightMs+420)continue;
    // Elimina un aggancio alla distruzione effettivamente risolta del bersaglio.
    if(resolving&&!aliveAfter(fx.resolvedSides,link)){
     const hit=shots.find(s=>s.who===link.who&&s.targetId===link.targetId&&s.fires);
     if(hit&&age>=start+(hit.delayMs||0)+weaponEffectProfile(hit.cardId).flightMs)continue;
    }
    const target=combatTargetElement(root,link);if(!target)continue;
    const p=boardHullPoint(target,board),profile=chainWeaponEffectProfile(link.cardId);
    const tension=cs?collisionFrame(collisionElapsed,cp).pull:.55;
    drawMagneticChain(ctx,weaponLaunchOrigin(link),p,profile,camera,now,tension,.82);
    drawLatch(ctx,p,profile);visible++;
   }
   element.dataset.activeLinks=String(visible);
   element.dataset.targetIds=JSON.stringify(links.map(l=>l.targetId));
   raf=requestAnimationFrame(draw);
  };
  raf=requestAnimationFrame(draw);
  return ()=>{cancelAnimationFrame(raf);canvas.remove();};
 },[battle,resolving,fx]);
 return <div ref={host} className="magnetic-persistent-tethers" aria-hidden="true"/>;
}
