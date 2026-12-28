// Robot Attack only. One material-specific impact body, mixed into the existing
// resolved contact recording, not an additional cue. No change to damage or timing.
// Restrict high ringing components and preserve the original material signature.
export const ROBOT_PRESSURE_PROFILES=Object.freeze({
 fulmine:[175,73,1250,.90,.32,.115],
 fuoco:[145,56,980,.98,.30,.15],
 acqua:[141,63,760,.82,.39,.11],
 ghiaccio:[196,78,1380,.76,.44,.10],
 terra:[118,45,710,1.05,.26,.18],
 metallo:[170,51,740,1.12,.18,.15],
 vento:[186,65,880,.85,.39,.095],
 ombra:[122,47,670,.92,.29,.17],
 luce:[204,82,1600,.80,.48,.10],
 gravita:[108,44,620,1.10,.23,.19],
});
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function pressureMix(channels,rate,element,seconds=.36){
 const spec=ROBOT_PRESSURE_PROFILES[element];if(!spec||!channels?.length||!(rate>0))return channels;
 const [top,bottom,cut,weight,material,decay]=spec;
 const n=Math.max(1,Math.floor(rate*seconds));const result=channels.map(()=>new Float32Array(n));
 const coeff=f=>1-Math.exp(-2*Math.PI*f/rate);
 const al=coeff(48),ah=coeff(380),aa=coeff(140),am=coeff(cut),abase=coeff(45);
 let seed=12731+top*31,lo=0,hi=0,body=0,phi=0;
 const low=channels.map(()=>0),dc=channels.map(()=>0),p1=channels.map(()=>0),p2=channels.map(()=>0),p3=channels.map(()=>0);
 const post=coeff(['metallo','terra','gravita','ombra'].includes(element)?690:['fulmine','ghiaccio','luce'].includes(element)?1050:900);
 const srcN=channels[0].length;
 for(let i=0;i<n;i++){
  const t=i/rate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const white=seed/2147483648-1;
  lo+=al*(white-lo);hi+=ah*(white-hi);body+=aa*(white-body);
  phi+=2*Math.PI*(bottom+(top-bottom)*Math.exp(-t/.053))/rate;
  const hit=(1-Math.exp(-t/.0045))*Math.exp(-t/decay);
  const texture=(hi-lo)*2.1+(body-lo)*1.0;
  // Broad pressure plus short descending body, never an exposed sustained ring.
  const slam=weight*hit*(.43*Math.sin(phi)+.085*Math.sin(2*phi)+texture*.90);
  const fade=clamp((n-i)/(rate*.035),0,1);
  for(let c=0;c<channels.length;c++){
   const x=i<srcN?(channels[c][i]||0):0;
   low[c]+=am*(x-low[c]);dc[c]+=abase*(x-dc[c]);
   const original=(low[c]-dc[c])*material;
   const v=Math.tanh((slam+original)*1.95)*.94;p1[c]+=post*(v-p1[c]);p2[c]+=post*(p1[c]-p2[c]);p3[c]+=post*(p2[c]-p3[c]);
   result[c][i]=p3[c]*fade*1.25;
  }
 }
 let peak=0;for(const c of result)for(const v of c)peak=Math.max(peak,Math.abs(v));if(peak>.94)for(const c of result)for(let i=0;i<c.length;i++)c[i]*=.94/peak;
 return result;
}
const memo=new WeakMap();
export function robotImpactBuffer(ctx,buffer,element,offset,duration,maximum){
 if(!ROBOT_PRESSURE_PROFILES[element]||!buffer||!ctx)return null;
 const rate=buffer.sampleRate,start=Math.round(offset*rate),end=Math.min(buffer.length,start+Math.round(duration*rate));
 const length=Math.min(Math.max(.36,duration),maximum||.40,.48);if(end<=start||length<=.015)return null;
 let cache=memo.get(buffer);if(!cache){cache=new Map();memo.set(buffer,cache);}
 const key=element+'|'+start+'|'+end+'|'+Math.round(length*rate);
 if(cache.has(key))return cache.get(key);
 const input=Array.from({length:buffer.numberOfChannels},(_,c)=>buffer.getChannelData(c).subarray(start,end));
 const pcm=pressureMix(input,rate,element,length),out=ctx.createBuffer(pcm.length,pcm[0].length,rate);
 pcm.forEach((v,c)=>out.copyToChannel(v,c));cache.set(key,out);return out;
}
// Only real damaging contacts receive the bright/large, single pulse.
// All flash artwork is the actual already-authorized contact raster.
export function robotImpactFlash(ms,{reduced=false,blocked=false,grounded=false,tier=0}={}){
 const safe={alpha:0,outer:0,scale:1};
 if(ms<0||ms>430||blocked)return safe;
 const t=Math.max(0,ms),burst=Math.min(1,.70+t/18)*Math.exp(-t/185);
 return {alpha:(reduced?.40:1)*burst,outer:(reduced?.40:1)*Math.exp(-t/265)*.85,scale:(2.25+.92*Math.min(1,t/330))*(1+tier*.055)};
}
