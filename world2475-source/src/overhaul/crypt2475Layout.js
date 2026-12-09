// 2475 crypt: twelve communicating rooms form a real circular museum around
// an open inner courtyard. Only the last room leads to the courtyard.
import {worldRoute} from './worldNavigation.js';
const TAU=Math.PI*2,STEP=TAU/12;
export const CRYPT2475_OUTER=18,CRYPT2475_INNER=8,CRYPT2475_BOUNDS=Object.freeze({minX:-19,maxX:19,minZ:-19,maxZ:20});
const p=(r,a)=>({x:Math.sin(a)*r,z:Math.cos(a)*r});
const normalize=a=>((a%TAU)+TAU)%TAU;
const angleDistance=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
export const CRYPT2475_ROOMS=Object.freeze(Array.from({length:12},(_,i)=>({index:i+1,angle:i*STEP,center:p(12.3,i*STEP),relic:i===0?{x:2.45,z:15.0}:p(15.5,i*STEP),fromDoor:i===0?p(17.65,0):p(12.3,(i-.5)*STEP),toDoor:i===11?p(8,(i)*STEP):p(12.3,(i+.5)*STEP)})));
export const CRYPT2475_ENTRY=p(18.7,0),CRYPT2475_COURTYARD_DOOR=p(8,11*STEP),CRYPT2475_BOULDER={x:.6,z:-.7,radius:2.55};
export function cryptRoomAt(x,z){const r=Math.hypot(x,z);if(r<CRYPT2475_INNER-.35)return 0;if(r>CRYPT2475_OUTER+.35)return -1;return Math.floor(normalize(Math.atan2(x,z)+STEP/2)/STEP)+1;}
export function crypt2475Walkable(x,z,{boulderMoved=false,courtOpen=true}={}){
 const r=Math.hypot(x,z),a=Math.atan2(x,z);
 if(r>19.1||r>CRYPT2475_OUTER+.25&&!(angleDistance(a,0)<.06&&r<19.1))return false;
 // Outer ring wall, with a single entrance to room 1.
 if(Math.abs(r-CRYPT2475_OUTER)<.27&&angleDistance(a,0)>.065)return false;
 // Inner ring wall permits courtyard access ONLY through room 12.
 if(Math.abs(r-CRYPT2475_INNER)<.28&&(!courtOpen||angleDistance(a,11*STEP)>.16))return false;
 if(r>=CRYPT2475_INNER+.12&&r<=CRYPT2475_OUTER-.12){
  for(let i=0;i<12;i++){const boundary=(i+.5)*STEP;
   if(r*Math.abs(Math.sin(a-boundary))<.30&&angleDistance(a,boundary)<.12){
    if(i===11||Math.abs(r-12.3)>1.25)return false;
   }
  }
  if(CRYPT2475_ROOMS.some(q=>Math.hypot(x-q.relic.x,z-q.relic.z)<2.25))return false;
 }
 if(r<CRYPT2475_INNER-.1){for(let i=0;i<5;i++){const q=p(5.9,i*TAU/6+.3);if(Math.hypot(x-q.x,z-q.z)<1.12)return false;}}
 const b=boulderMoved?{x:-5,z:-.9,radius:2.15}:CRYPT2475_BOULDER;
 return Math.hypot(x-b.x,z-b.z)>b.radius;
}
export function crypt2475Route(from,to,state){return worldRoute(from,to,(x,z)=>crypt2475Walkable(x,z,state),CRYPT2475_BOUNDS);}
export function cryptBoulderAction({truthRevealed=false,ownsEarth=false,near=false,boulderMoved=false,reviewMode=false}={}){
 if(boulderMoved)return 'entrance';
 if(!near)return 'none';
 if(reviewMode||truthRevealed&&ownsEarth)return 'move';
 return 'hint';
}
