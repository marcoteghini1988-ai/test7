// T17 canonical single-card reaction helpers. No hand identity escapes ranking
// until the selected physical card is committed by the caller.
const legacyKinds=new Set(['weapon-discard','weapon-sequence','weapon-escort']);
const attackKinds=new Set(['weapon-base-shot','weapon-cryo-shot','weapon-multi-shot','weapon-designed-shot','weapon-provisional-shot','next-weapon-shot','weapon-discard','weapon-sequence','weapon-escort']);
export function immediateNominal(events,machineId){
 let amount=0,projectiles=0;
 const multiplier=events.find(e=>e.kind==='next-weapon-holo-copy'&&e.machineId===machineId)?.multiplier??1;
 for(const e of events){
  if(e.machineId!==machineId||!attackKinds.has(e.kind)||e.projectileEmitted===false||e.appliedPower===0)continue;
  if(legacyKinds.has(e.kind)&&!events.some(x=>x.kind==='impact'&&x.independentWeaponShot&&x.power>0))continue;
  if(Array.isArray(e.impacts)){
   for(const h of e.impacts){
    if(h.projectileEmitted===false||h.appliedPower===0||!(h.nominalDamage>0)||!h.targetKind)continue;
    amount+=h.nominalDamage;projectiles++;
   }
  }else if(e.nominalDamage>0){
   amount+=e.nominalDamage+(e.comboTriggered?e.comboNominalDamage||0:0);projectiles++;
  }
 }
 return {amount:Math.round(amount*multiplier*100)/100,projectiles};
}
export function redactImmediatePreviewTraps(side){
 const hidden=(side.defenses||[]).filter(d=>d.hidden);
 const sources=new Set(hidden.map(d=>d.source));
 side.defenses=(side.defenses||[]).map((d,i)=>d.hidden?{id:'covered-trap',source:'covered-preview:'+i,hidden:true,untilPly:null}:d);
 side.defenseSlots=side.defenses.map(d=>d.id);
 side.protections=(side.protections||[]).filter(d=>!sources.has(d.source));
 side.reactions=(side.reactions||[]).filter(d=>!sources.has(d.source));
}
function shiftMachine(m,ply){
 if(!m)return;
 // Timing on the owner's future calendar: immediate attack counts as stage 1.
 // Real impact/disabled/expiry effects on other cards retain their real ply.
 if(m.deployedPly===ply){m.deployedPly--;if(Number.isFinite(m.untilPly))m.untilPly--;}
 if(m.sequenceEnteredPly===ply)m.sequenceEnteredPly--;
 if(m.lastChargePly===ply)m.lastChargePly--;
 if(m.jawLatch?.launchPly===ply){m.jawLatch.launchPly--;if(Number.isFinite(m.jawLatch.untilPly))m.jawLatch.untilPly--;}
 if(m.replicaState)shiftMachine(m.replicaState,ply);
}
export function retimeImmediateRobot(b,who,machineId,fired=true){
 const side=b.sides[who],enemy=b.sides[who==='A'?'B':'A'],ply=b.ply;
 const m=side.machines.find(m=>m.id===machineId);
 shiftMachine(m,ply);
 if(m){
  if(fired)m.counterLastFirePly=ply;
  m.counterImmediatePly=ply;
  // A naturally expiring/one-stage card leaves the actual slot right now.
  if(Number.isFinite(m.untilPly)&&m.untilPly<=ply+1){
   if(!m.cardDiscarded){side.discard.push(m.sourceCardId);m.cardDiscarded=true;}
   side.machines=side.machines.filter(x=>x!==m);
  }
 }
 const status=side.provisionalWeaponStatus;
 if(status?.lowTide?.ply===ply)status.lowTide.ply--;
 if(status?.ionProbe?.ply===ply){status.ionProbe.ply--;status.ionProbe.expiresPly--;}
 if(side.nextBoato?.ply===ply)side.nextBoato.ply--;
 if(enemy.cryoCrystal?.owner===who&&enemy.cryoCrystal.appliedPly===ply){enemy.cryoCrystal.appliedPly--;enemy.cryoCrystal.expiresPly--;}
 return side.machines.find(x=>x.id===machineId)||null;
}
