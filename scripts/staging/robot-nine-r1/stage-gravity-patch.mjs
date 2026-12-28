import {createHash} from 'node:crypto';
export const GRAVITY_STAGE_SHA='0ed77ab3c055e5aa03cdbc07705ca914fbec1f1eb693e19c81e5f01217c2025d';
export const GRAVITY_COMPONENT_SHA='e2656fc41eb256f92f7a0f0b8e4ba43b1c81b7c5806749e99f3c2147e4edfacd';
const sha=s=>createHash('sha256').update(s).digest('hex');
// Replaces solely Gravity's native display controller, reusing native React,
// clock, target geometry, audio bus, painters and engine action objects.
// Native GravityResidue Pje remains byte-for-byte unchanged.
const component=`function Lje({fx:e,ply:t}) {
 const ref=G.useRef(null);
 return G.useLayoutEffect(()=>{
  const el=ref.current,root=el.closest(".f3d-approved-layout"),canvas=el.querySelector("canvas"),ctx=hle(canvas),label=el.querySelector(".gravity-impact-label");
  const actions=e.gravityActions,plans=actions.map(a=>RbNine.gravityReviewedMediaPlan(a));
  for(const a of actions)for(const id of [a.cardId,a.shownId])if(id){P2(id);Dy(id);for(const url of RbNine.preloadReviewedNine(id))Hre(url);}
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches,texture=actions.some(a=>[3,4,6].includes(a.family))?yY(root):null;
  const layers=actions.map((a,index)=>{
   const l=Ale(root,a,t);l.texture=texture;
   const plan=plans[index];const o=plan.family<=4?RbNine.robotNineOrigin(a):null;l.figureReady=!!o;
   if(o)l.origin=o;
   if(a.type==="amplify"||a.type==="field"){
    const r=root.getBoundingClientRect();l.covered=[...root.querySelectorAll(".live-slot--occupied")].map(node=>{const b=node.getBoundingClientRect();return{x:(b.x+b.width/2-r.x)*450/r.width,y:(b.y+b.height/2-r.y)*800/r.height,w:b.width*450/r.width,h:b.height*800/r.height,stage:{personaggio:1,difesa:1,trappola:2,attacco:2,energia:3}[node.dataset.slotRole]||3}});
   }
   if(a.type==="amplify"){const top=a.discards.B.at(-1),src=top&&(Hh(top)||"/assets/special-cards/module-card-planet_char_1.png");if(src){l.discardFace=new Image;l.discardFace.src=src;}}
   return l;
  });
  let last=-1,frame=0,stopAudio=null,vibrated=false,contactCue=false,attached=true,launchCue=false;
  if(texture)Promise.resolve().then(async()=>{const bg=new Image;bg.src=root.querySelector(".live-background")?.style.backgroundImage.match(/url\\(["']?(.*?)["']?\\)/)?.[1]||"";await bg.decode().catch(()=>{});if(attached){const ready=yY(root);layers.forEach(l=>l.texture=ready);}});
  const phase=e.startedAt;
  function reset(index){const l=layers[index],v=l?.visual;if(v){v.style.removeProperty("scale");v.style.removeProperty("translate");v.style.removeProperty("filter");}}
  function cue(id,p,pan,max,a){if(RbNine.reviewedNineAudio(id,p,a))Z5(id,p,pan,max,a);}
  const contactAt=nu.reveal+nu.flight*nu.hit;
  function draw(time){
   let ms=time-(e.gravityOffset||0);ctx.clearRect(0,0,450,800);if(ms<0){el.style.visibility="hidden";return;}
   el.style.visibility="visible";let index=0;
   while(index<actions.length-1&&ms>=actions[index].duration){ms-=actions[index].duration;index++;}
   if(!actions[index]||ms>=actions[index].duration){el.style.visibility="hidden";reset(index);return;}
   const a=actions[index],l=layers[index],plan=plans[index];
   if(index!==last){reset(last);last=index;vibrated=contactCue=launchCue=false;el.style.setProperty("--gravity-ink",vY[a.tier]);stopAudio?.();stopAudio=null;if(!plan.valid)stopAudio=Ake(a);}
   const launch=RbNine.gravityReviewedLaunchAt(a,contactAt);
   if(plan.valid&&!launchCue&&plan.cue&&ms>=launch){launchCue=true;const id=plan.figureId||a.cardId;cue(id,plan.cue,(l.origin.x-225)/225,e.pace>1?.46:void 0,a);}
   const u=Sn((ms-nu.reveal)/nu.flight),hit=nu.hit,retire=ai((ms-a.duration+260)/260);el.dataset.action=a.type;
   if(ms>=nu.reveal){
    ctx.save();ctx.globalAlpha*=1-retire;const painted=reduced&&u<hit?Math.min(u,.61):u;
    if(plan.valid&&(plan.family>4||l.figureReady))RbNine.drawGravityReviewedFigure(ctx,a,ms,contactAt,reduced,e.pace||1);
    if(plan.emptyRelease||a.type==="release"&&!plan.canFly){if(painted<.36)wje[a.family](ctx,l,painted);}
    else if(plan.valid){
      const direct=plan.family<=4&&a.type==="shot";
      if(direct&&plan.canFly){
       const own=RbNine.drawReviewedGravityShot(ctx,a,l,ms,contactAt,a.duration,reduced,plan);
       if(!own){
        const shot={...a,fires:plan.canFly};const drawn=mh(ctx,{shot,profile:{tier:a.tier,flightMs:contactAt,impactMs:Math.max(300,a.duration-contactAt)},from:l.origin,to:l.target,start:0},ms,{reduced});
        if(!drawn&&(ms<contactAt||plan.damageContact))wje[a.family](ctx,l,painted);
       }else if(a.defenseBlocked&&ms>=contactAt){mh(ctx,{shot:{...a,fires:true},profile:{tier:a.tier,flightMs:0,impactMs:a.duration-contactAt},from:l.target,to:l.target,start:0},ms-contactAt,{reduced});}
      }else if(!direct){
       // Real native field/singularity/ballast remains authoritative.
       if(a.type==="pressure"&&!plan.damageContact&&u>=hit)$I(ctx,l.target,l.tier,u,0);
       else if(a.type==="release"&&!plan.damageContact&&u>=hit){/* No impact from empty or blocked release. */}
       else wje[a.family](ctx,l,painted);
       RbNine.drawReviewedGravityShot(ctx,a,l,ms,contactAt,a.duration,reduced,plan);
      }
    }else wje[a.family](ctx,l,painted);
    ctx.restore();
   }
   const z=(u-hit)/(1-hit),onHit=z>=0&&(plan.damageContact||plan.contactCue==="native-block");
   if(onHit&&!contactCue){contactCue=true;
    if(plan.damageContact){
     const id=plan.contactAudioFamily===8?a.partnerCardId:a.cardId;cue(id,"impact",(l.target.x-225)/225,.60,a);
     if(!reduced){const target=wl(root,a);if(target)RbNine.requestRobotFieldImpact(root,{...a,fires:true},"gravita",l.target,{phase,group:index,target,pace:e.pace||1,age:Math.max(0,ms-contactAt)});}
    }else Z5(a.cardId,"block",(l.target.x-225)/225,e.pace>1?.14:void 0);
   }
   label.hidden=!onHit;if(onHit){label.textContent=plan.damageContact?"−"+a.actualDamage+" HP":"PARATO";label.style.left=Sn(l.target.x,47,403)+"px";label.style.top=Sn(l.target.y-(l.target.radius||25)-11-4*ai(z),65,573)+"px";label.style.opacity=(1-retire)*(.58+.42*ai(z*8));}
   if(l.visual){let squeeze=0,shake=0;
    const compression=plan.damageContact||a.type==="lock"||a.type==="hold";
    if(compression&&(["pressure","release"].includes(a.type)||a.family===3||a.family===4)&&u>.5&&u<hit)squeeze=Math.sin(Math.PI*Sn((u-.5)/.32))*(a.family===3?.08:.13);
    if(onHit&&plan.damageContact){shake=Math.sin(z*18)*Math.exp(-z*8)*(a.family===1?4:2);if(!vibrated){vibrated=true;if(!reduced)$g("gravity-attack","impact",a.tier);}}
    if(!reduced){l.visual.style.scale=1+squeeze*.45+" "+(1-squeeze);l.visual.style.translate=shake+"px "+(l.grounded?0:Math.abs(shake)*.4)+"px";l.visual.style.filter=onHit&&plan.damageContact&&z<.62?"brightness("+(1+.36*Math.exp(-z*6))+") drop-shadow(0 0 "+(3+3*(1-z))+"px "+vY[a.tier]+")":"";}
   }
  }
  const tick=()=>{draw(Ns(e.clock,performance.now(),e.startedAt,e.pace||1));frame=requestAnimationFrame(tick);},silence=()=>{if(document.visibilityState==="hidden"){stopAudio?.();xh();Vh();RbNine.clearRobotFieldImpact(root,phase);}};
  document.addEventListener("visibilitychange",silence);tick();
  return()=>{document.removeEventListener("visibilitychange",silence);attached=false;stopAudio?.();xh();cancelAnimationFrame(frame);reset(last);RbNine.clearRobotFieldImpact(root,phase);};
 },[e,t]),m.jsxs("div",{ref,className:"gravity-vfx","aria-label":"Effetto di battaglia Gravità",children:[m.jsx("canvas",{width:"900",height:"1600","aria-hidden":"true"}),m.jsx("div",{className:"gravity-impact-label",hidden:true})]});
}`;
export function patchStageGravity(text,{strictOriginal=false}={}){
 if(strictOriginal&&sha(text)!==GRAVITY_STAGE_SHA)throw Error('R139 stage hash mismatch '+sha(text));
 const start=text.indexOf('function Lje({fx:e,ply:t})'),end=text.indexOf('function Pje({battle:e,active:t})');
 if(start<0||end<=start||sha(text.slice(start,end))!==GRAVITY_COMPONENT_SHA)throw Error('R139 Gravity component missing or changed');
 text=text.slice(0,start)+component+text.slice(end);
 // Native darkness: maintain exact blanket/telemetry/residue, but don't
 // animate a real target path when no projectile was emitted.
 function edit(old,next){const count=text.split(old).length-1;if(count!==1)throw Error('Ambiguous native Gravity anchor '+old+' '+count);text=text.replace(old,next);}
 edit('Rje(e,u,p.length,d==="A",a),a>.32&&a<.72&&Mje(e,u,i,','Rje(e,u,p.length,d==="A",a),r.projectileEmitted!==false&&r.targetId&&a>.32&&a<.72&&Mje(e,u,i,');
 edit('if(!s&&a>.2&&a<.74){const d={x:225,y:325}', 'if(!s&&r.projectileEmitted!==false&&r.targetId&&a>.2&&a<.74){const d={x:225,y:325}');
 return text;
}
