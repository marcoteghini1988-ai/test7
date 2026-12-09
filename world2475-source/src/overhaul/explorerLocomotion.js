// A symmetrical distance-driven jogging cycle. Each stance slides backwards
// relative to the moving body by exactly its travelled distance; swing is eased.
export const EXPLORER_SPEED=2.8;
export const GAIT_DISTANCE=1.36;
const stance=.52;
export function footAtDistance(distance,side){const p=((distance/GAIT_DISTANCE+side*.5)%1+1)%1;const span=GAIT_DISTANCE*stance,half=span/2;if(p<stance)return {z:half-p*GAIT_DISTANCE,lift:0,stance:true};const s=(p-stance)/(1-stance),ease=s*s*(3-2*s);return {z:-half+span*ease,lift:.18*Math.sin(Math.PI*s)**1.5,stance:false};}
export function makeExplorerGait(T,group,model){
 const pelvis=model.getObjectByName('pelvis'),bones=['L','R'].map(s=>({hip:model.getObjectByName('thigh.'+s),knee:model.getObjectByName('shin.'+s),foot:model.getObjectByName('foot.'+s)}));if(!pelvis||bones.some(b=>!b.hip||!b.knee||!b.foot))return null;
 group.updateMatrixWorld(true);const v=()=>new T.Vector3(),q=()=>new T.Quaternion();const worldPos=o=>o.getWorldPosition(v()),relative=o=>group.worldToLocal(worldPos(o));const scale=pelvis.parent.getWorldScale(v()).y;
 for(const b of bones){b.base=relative(b.foot);b.ankleRotation=group.getWorldQuaternion(q()).invert().multiply(b.foot.getWorldQuaternion(q()));b.upper=worldPos(b.hip).distanceTo(worldPos(b.knee));b.lower=worldPos(b.knee).distanceTo(worldPos(b.foot));}
 const basePelvis=pelvis.position.clone(),turn=q(),parent=q(),rot=q(),oldDir=v(),newDir=v();let distance=0,blend=0;
 function aim(bone,child,target){const a=worldPos(bone),c=worldPos(child);oldDir.copy(c).sub(a).normalize();newDir.copy(target).sub(a).normalize();turn.setFromUnitVectors(oldDir,newDir);bone.getWorldQuaternion(rot);rot.premultiply(turn);bone.parent.getWorldQuaternion(parent).invert();bone.quaternion.copy(parent.multiply(rot));bone.updateMatrixWorld(true);}
 return function step(dt,speed){
  const active=speed>.025;blend+=((active?1:0)-blend)*(1-Math.exp(-dt*13));if(active)distance+=speed*dt;
  if(blend<.005)return;const phase=distance/GAIT_DISTANCE;pelvis.position.y=basePelvis.y+(-.095+.025*Math.cos(phase*Math.PI*4))*blend/scale;pelvis.position.x=basePelvis.x;pelvis.position.z=basePelvis.z;group.updateMatrixWorld(true);
  for(const [i,b] of bones.entries()){
   const gait=footAtDistance(distance,i),rest=b.base.clone();rest.z+=gait.z*blend;rest.y+=gait.lift*blend;const target=group.localToWorld(rest),hip=worldPos(b.hip),dir=target.clone().sub(hip),d=Math.max(.01,Math.min(dir.length(),b.upper+b.lower-.003));dir.normalize();const a=(b.upper*b.upper-b.lower*b.lower+d*d)/(2*d),h=Math.sqrt(Math.max(0,b.upper*b.upper-a*a));
   // Knees bend forward on both legs, independent of imported bone twist.
   const forward=group.localToWorld(new T.Vector3(0,0,1)).sub(group.getWorldPosition(v()));forward.addScaledVector(dir,-forward.dot(dir)).normalize();const knee=hip.clone().addScaledVector(dir,a).addScaledVector(forward,h);const end=hip.clone().addScaledVector(dir,d);
   aim(b.hip,b.knee,knee);aim(b.knee,b.foot,end);const desired=group.getWorldQuaternion(q()).multiply(b.ankleRotation);b.foot.quaternion.copy(b.foot.parent.getWorldQuaternion(q()).invert().multiply(desired));b.foot.updateMatrixWorld(true);
  }
 };
}
