// Opt-in to a real surface provider for assembled worlds with floors above
// and below the legacy city datum. No guessed height may authorize movement.
import {validGroundStep} from './worldPhysicalCollision.js';
export function authoritativeSurfaceHeight(authority,x,z,expectedHeight){
 if(typeof authority!=='function')return null;
 const h=authority(x,z,Number.isFinite(expectedHeight)?expectedHeight:undefined);
 return Number.isFinite(h)?h:null;
}
export function checkAuthoritativeGroundStep(authority,from,to,expectedHeight,{ability=false}={}){
 const a=authoritativeSurfaceHeight(authority,from.x,from.z,expectedHeight);
 if(a===null)return {ok:false,reason:'current-surface-missing'};
 const b=authoritativeSurfaceHeight(authority,to.x,to.z,a);
 if(b===null)return {ok:false,reason:'destination-surface-missing',fromHeight:a};
 if(!validGroundStep(a,b,{ability}))return {ok:false,reason:'height-step',fromHeight:a,toHeight:b};
 return {ok:true,fromHeight:a,toHeight:b};
}
// A real ride ending on a supported deck retains traversal authority across
// that single physical transition; ordinary walks still obey height limits.
export function hasAuthorizedRideTransition(traversal,from,to){
 if(typeof traversal!=='function')return false;
 return !!traversal(to.x,to.z)||traversal(from.x,from.z)?.mode==='ride';
}
