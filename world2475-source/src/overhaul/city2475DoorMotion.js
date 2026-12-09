// All civic exterior sculptures already contain separate sliding leaves.
// Never start auto-walking before the doorway physically opens.
const clamp=(p)=>Math.max(0,Math.min(1,p)),ease=p=>p*p*(3-2*p);
export function civicDoorTick(progress,dt,active){const goal=active?1:0;if(progress===goal)return goal;return clamp(progress+(goal>progress?1:-1)*Math.min(.2,Math.max(0,dt))*1.75);}
export function civicDoorPositions(leftBase,rightBase,progress){const gap=Math.max(.8,Math.abs(rightBase-leftBase)*1.04),p=ease(clamp(progress));return {left:leftBase-gap*p,right:rightBase+gap*p};}
export function civicEntryReady({doorOpen,layoutReady}){return layoutReady===true&&doorOpen>=1;}
