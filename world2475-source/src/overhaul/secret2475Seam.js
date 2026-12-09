// Actual shared world-space seam: the crypt rock and the pilgrimage gate are
// the same physical object. No spawn relocation or alternate canvas.
import {crypt2475SecretRampAt} from './crypt2475SecretGeometry.js';
import {CRYPT2475_BOULDER,cryptBoulderAction} from './crypt2475Layout.js';
import {PILGRIMAGE_STAGES,pathCenterAt,pilgrimageWalkable,pilgrimageRoute,gateApproach} from './secretPilgrimageLayout.js';
const earth=PILGRIMAGE_STAGES[0];
export const SECRET_START_ROCK=Object.freeze({x:pathCenterAt(earth.gateZ),z:earth.gateZ});
export const SECRET_CRYPT_TRANSLATION=Object.freeze({x:CRYPT2475_BOULDER.x-SECRET_START_ROCK.x,z:CRYPT2475_BOULDER.z-SECRET_START_ROCK.z});
export const secretToCrypt=(x,z)=>({x:x+SECRET_CRYPT_TRANSLATION.x,z:z+SECRET_CRYPT_TRANSLATION.z});
export const cryptToSecret=(x,z)=>({x:x-SECRET_CRYPT_TRANSLATION.x,z:z-SECRET_CRYPT_TRANSLATION.z});
export const COURT_SECRET_APPROACH=secretToCrypt(gateApproach(earth).x,gateApproach(earth).z+1.75);
export const COURT_CAVE_MOUTH=secretToCrypt(pathCenterAt(-4),-4);
export function courtSecretAction(state){
 // No hint names Mother or offers an action until truth and ownership;
 // review mode unlocks the ability but never performs it.
 return cryptBoulderAction(state);
}
export function secretSeamWalkable(x,z,passed=[]){
 const p=cryptToSecret(x,z);const ramp=passed.includes('L03')?crypt2475SecretRampAt(z):null;return (!ramp||Math.abs(x-ramp.x)<ramp.halfWidth-.12)&&pilgrimageWalkable(p.x,p.z,passed);
}
export function secretSeamRoute(from,to,passed=[]){
 if(!secretSeamWalkable(from.x,from.z,passed)||!secretSeamWalkable(to.x,to.z,passed))return [];
 const a=cryptToSecret(from.x,from.z),b=cryptToSecret(to.x,to.z);
 const out=pilgrimageRoute(a,b,passed).map(p=>secretToCrypt(p.x,p.z));
 return out.map((p,i)=>{const ramp=passed.includes('L03')&&i<out.length-1?crypt2475SecretRampAt(p.z):null;return ramp?{x:ramp.x,z:p.z}:p;});
}
