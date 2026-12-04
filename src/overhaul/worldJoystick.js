// Independent 360-degree analog input: circular clamp and rescaled dead zone.
export function joystickVector(dx,dz,radius,deadzone=.14){
 const r=Number(radius);if(!(r>0)||!Number.isFinite(dx)||!Number.isFinite(dz))return {x:0,z:0,knobX:0,knobZ:0};
 const length=Math.hypot(dx,dz),raw=Math.min(1,length/r),scale=length>0?Math.min(1,r/length):0;
 const knobX=dx*scale,knobZ=dz*scale;
 const magnitude=raw<=deadzone?0:(raw-deadzone)/(1-deadzone);
 return {x:length?dx/length*magnitude:0,z:length?dz/length*magnitude:0,knobX,knobZ};
}
