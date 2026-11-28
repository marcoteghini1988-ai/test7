import {fireOverloadTimeline,fireOverloadHullPose,fireOverloadVariant} from '../../../src/fireOverloadSpec.js';
import {drawOverloadFlight,drawOverloadContact,drawOverloadTransfer} from '../../../src/fireOverloadRenderer.js';
import {judgmentGlow as glow} from '../../../src/judgmentTemporalRenderer.js';
const TAU=Math.PI*2,other=w=>w==='A'?'B':'A';
export const englishRarity={Rara:'Rare',Epica:'Epic',Leggendaria:'Legendary'};
const mother=w=>({x:225,y:w==='A'?548:235}),escort=(w,i)=>({x:i?325:125,y:w==='A'?472:315});
const berth=(w,slot)=>({x:slot?112:50,y:w==='A'?652:157});
const position=(battle,who,kind,id)=>kind==='escort'?escort(who,battle.sides[who].escorts.findIndex(e=>e.id===id)):mother(who);
const label=(ctx,text,x,y,size=10,color='#e3f0fc')=>{ctx.font=`600 ${size}px "Eclissi Preview",sans-serif`;ctx.textAlign='center';ctx.fillStyle=color;ctx.fillText(text,x,y);};
export const modeNames={normal:'Normal resolution',defense:'Defense active',disabled:'Firing disabled'};
export function drawFireOverloadReview(ctx,s,ms,assets,{reducedMotion=false}={}){
 const rows=fireOverloadTimeline(s),row=rows.find(r=>ms<r.end)||rows.at(-1),{frame,plan}=row,age=Math.max(0,ms-row.start),positions={};
 ctx.clearRect(0,0,450,800);ctx.drawImage(assets.arena,0,0,450,800);
 for(const who of ['B','A']){
  const side=frame.initial.sides[who];
  const units=[{unit:side.ships[0],isMother:true,p:mother(who)},...side.escorts.map((unit,i)=>({unit,isMother:false,p:escort(who,i)}))];
  for(const {unit,isMother,p}of units){
   if(!isMother&&(unit.hp<=0||unit.destroyed))continue;
   const impacts=plan.hits.filter(h=>h.who!==who&&(isMother?h.targetKind==='part':h.targetId===unit.id));
   const pose=impacts.map(h=>fireOverloadHullPose(h,age-h.impactAt,reducedMotion)).reduce((a,v)=>({dx:a.dx+v.dx,dy:a.dy+v.dy,roll:a.roll+v.roll,light:a.light+v.light}),{dx:0,dy:0,roll:0,light:0});
   const damage=impacts.filter(h=>age>=h.impactAt).reduce((n,h)=>n+h.actualDamage,0);
   const cost=who===s.who?plan.costs.filter(c=>age>=c.at).flatMap(c=>c.loss).filter(c=>c.id===unit.id).reduce((n,c)=>n+c.damage,0):0;
   const healing=isMother&&who===s.who?plan.returns.filter(e=>e.type==='heal'&&age>=e.end).reduce((n,e)=>n+e.actualHealing,0):0;
   const hp=Math.min(unit.maxHp,Math.max(0,unit.hp-damage-cost+healing)),q={x:p.x+pose.dx,y:p.y+pose.dy};
   positions[who+':'+(isMother?'mother':unit.id)]=q;
   const size=isMother?142:89,img=assets.hulls[who+':'+(isMother?unit.id:unit.shipModelId)];
   const destroyedAt=impacts.find(h=>h.destroyed&&age>=h.impactAt)?.impactAt,fade=hp<=0&&destroyedAt!=null?Math.max(0,1-(age-destroyedAt)/650):1;
   ctx.save();ctx.globalAlpha*=fade;ctx.fillStyle='#0009';ctx.beginPath();ctx.ellipse(q.x,q.y+size*.26,size*.36,size*.08,0,0,TAU);ctx.fill();
   ctx.translate(q.x,q.y);ctx.rotate(pose.roll);ctx.filter=`brightness(${1+pose.light})`;ctx.drawImage(img,-size/2,-size/2,size,size);ctx.restore();
   const width=isMother?96:64;ctx.fillStyle='#071522ee';ctx.fillRect(p.x-width/2,p.y+size*.41,width,5);ctx.fillStyle=who==='A'?'#6fd8d5':'#f2a8b8';ctx.fillRect(p.x-width/2,p.y+size*.41,width*hp/unit.maxHp,5);label(ctx,`${hp} / ${unit.maxHp}`,p.x,p.y+size*.41+16,8);
  }
  for(const machine of side.machines.filter(m=>m.hp>0&&!m.destroyed&&m.untilPly>frame.initial.ply)){
   if(assets.cards[machine.sourceCardId]){const p=berth(who,machine.slot);ctx.drawImage(assets.cards[machine.sourceCardId],p.x-24,p.y-36,48,72);}
  }
 }
 if(frame.stage===1&&assets.cards[s.cardId]){const p=berth(s.who,s.slot);ctx.drawImage(assets.cards[s.cardId],p.x-24,p.y-36,48,72);}
 for(const h of plan.hits){
  const defender=other(h.who),base=position(frame.initial,defender,h.targetKind,h.targetId),p=positions[defender+':'+(h.targetKind==='escort'?h.targetId:'mother')]||base;
  drawOverloadFlight(ctx,h,age-h.launchAt,base,{reduced:reducedMotion});drawOverloadContact(ctx,h,age-h.impactAt,p,{reduced:reducedMotion});
  if(h.blocked){const d={x:388,y:defender==='B'?350:453};if(assets.defense)ctx.drawImage(assets.defense,d.x-18,d.y-18,36,36);if(age>=h.impactAt)glow(ctx,d,24,'#a9e5ff',Math.exp(-(age-h.impactAt)/180)*.5);}
 }
 for(const e of plan.costs)for(const loss of e.loss){
  if(!(loss.damage>0))continue;const side=frame.initial.sides[s.who],kind=loss.id===side.ships[0].id?'part':'escort';
  drawOverloadTransfer(ctx,position(frame.initial,s.who,kind,loss.id),berth(s.who,e.machineSlot),age-e.at,e.end-e.at,{tier:3,kind:'cost',reduced:reducedMotion});
 }
 for(const e of plan.returns){
  const from=position(frame.initial,e.sourceWho,e.sourceTargetKind,e.sourceTargetId),to=e.type==='heal'?mother(s.who):berth(s.who,e.machineSlot);
  drawOverloadTransfer(ctx,from,to,age-e.at,e.end-e.at,{heal:e.type==='heal',tier:s.rarity==='Leggendaria'?3:2,reduced:reducedMotion});
  if(e.type==='charge'&&age>=e.end&&age<e.end+600)glow(ctx,to,27,'#ffb365',Math.exp(-(age-e.end)/220)*.35);
 }
 ctx.fillStyle='#06101ff5';ctx.fillRect(0,0,450,108);
 // A Coupler sequence also contains its companion Binary action. The title
 // must name the action on screen, rather than mislabel the Binary as Coupler.
 const activeId=plan.reveals.filter(r=>age>=r.at).at(-1)?.cardId||s.cardId,active=fireOverloadVariant(activeId),activeKind=active?.kind||s.kind;
 const activeHits=plan.hits.filter(h=>h.cardId===activeId),activeCost=plan.costs.find(e=>e.cardId===activeId),activeStage=activeHits[0]?.stage||activeCost?.stage||frame.stage;
 label(ctx,({binary:'BINARY OVERLOAD CANNON',coupler:'THERMOPHAGIC COUPLER',howitzer:'CRUCIBLE HOWITZER'}[activeKind]),225,26,15);
 label(ctx,`${englishRarity[active?.rarity||s.rarity].toUpperCase()} · OWN TURN ${activeStage} · SIDE ${s.who} · SLOT ${(activeHits[0]?.machineSlot??activeCost?.machineSlot??s.slot)+1}`,225,49,9.5,'#bfd9ec');
 const caption=plan.disabled?'Firing disabled':activeHits.length?`${activeHits.length} ${activeHits.length===1?'resolved contact':'resolved contacts'}${activeId!==s.cardId?' · Companion action':''}`:'Recharge: no projectile';
 label(ctx,caption,225,76,11,'#f2d0a0');
 ctx.fillStyle='#06101ff5';ctx.fillRect(0,708,450,92);
 const reached=plan.hits.filter(h=>age>=h.impactAt),damage=reached.reduce((n,h)=>n+h.actualDamage,0),absorbed=plan.returns.filter(e=>e.type==='charge'&&age>=e.end).reduce((n,e)=>n+e.actualAbsorbed,0),healed=plan.returns.filter(e=>e.type==='heal'&&age>=e.end).reduce((n,e)=>n+e.actualHealing,0),cost=plan.costs.filter(e=>age>=e.at).reduce((n,e)=>n+e.selfDamage,0);
 label(ctx,`${damage} TURN HP DEALT · ${absorbed} STORED · ${healed} HEALED`,225,732,10);
 label(ctx,cost?`${cost} allied HP feed the Binary`:s.kind==='howitzer'?'One arcing capsule · no Energy cost':'Return flows require actual recharge or healing',225,754,9.5,'#c5dbed');
 label(ctx,'Combat-event study · not a recorded match',225,778,8,'#9db6cc');
 for(const r of plan.reveals){
  if(age<r.at||age>=r.end||!assets.cards[r.cardId])continue;
  const t=(age-r.at)/(r.end-r.at),ease=Math.min(1,t*3),size=60+80*Math.sin(ease*Math.PI/2),p=berth(s.who,s.slot);
  const x=p.x+(225-p.x)*ease,y=p.y+(390-p.y)*ease;
  ctx.save();ctx.globalAlpha*=Math.min(1,(1-t)*5);ctx.drawImage(assets.cards[r.cardId],x-size/2,y-size*.75,size,size*1.5);ctx.restore();
 }
}
