// Arrival is based on the avatar's actual position, not simply a UI click.
// Spawning beside an exit never causes a bounce. An explicitly selected route
// may enter its destination immediately if the avatar is already at its door.
export function automaticWorldArrival(destinations,position,armed,{moved=false,targetId=null}={}){
 for(const d of destinations){if(!d.autoEnter||d.locked){armed.delete(d.id);continue;}const radius=d.arrivalRadius??.85,dist=Math.hypot((d.walkX??d.x)-position.x,(d.walkZ??d.z)-position.z);if(!armed.has(d.id))armed.set(d.id,dist>radius+.22);else if(dist>radius+.22)armed.set(d.id,true);if(dist>radius)continue;if(targetId!=null&&targetId!==d.id)continue;if(targetId===d.id||moved&&armed.get(d.id)){armed.set(d.id,false);return d.id;}}return null;
}
