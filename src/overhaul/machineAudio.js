import {playMotherHeavyAudio} from './motherHeavyAudio.js';
// Distinct original synthesized machine Foley on the existing battle SFX bus.
// Audio uses only event-driven cues, never a constant sound from passive status.
const TABLE={
 'mother-S01':[77,283,1700,26,.49,.27,[14,16,9],[27,20,8]],'mother-S02':[193,590,4300,27,.28,.20,[8,21,7,12,5],[17,28,10]],'mother-S03':[118,220,2900,28,.35,.24,[10,28,6],[24,19,9]],
 'mother-N00':[84,260,1800,1,.70,.20,[13,22,8],[26,24,11]],'mother-C01':[67,170,760,2,.54,.34,[19,12,9],[34,20,12]],
 'mother-C02':[160,820,5300,3,.23,.18,[7,18,6,14,5],[16,18,9]],'mother-C03':[53,128,1100,4,.52,.23,[12,40,8],[25,28,10]],
 'mother-R01':[136,390,4400,5,.31,.35,[9,8,9],[23,12,12]],'mother-R02':[107,204,2700,6,.36,.20,[8,34,8],[28,14,10]],
 'mother-L-GRAVITY':[39,103,620,26,.76,.17,[22,40,9],[42,32,18]],'mother-R04':[43,124,890,7,.65,.27,[21,40,8],[40,32,16]],'mother-E01':[174,430,3800,8,.29,.14,[8,26,5],[15,30,8]],
 'mother-E02':[61,325,6200,9,.50,.37,[12,14,6,20,8],[31,13,16]],'mother-L01':[52,460,2400,10,.52,.15,[13,45,13],[37,32,14]],
 'mother-L03':[48,153,950,11,.76,.31,[24,24,13],[46,28,16]],'mother-L04':[91,280,3200,12,.42,.19,[12,20,7,15,7],[29,20,12]],
 'support-N00':[180,690,1900,13,.19,.12,[4,24,5],[6,24,4]],'support-C01':[95,370,1700,14,.32,.17,[11,35,8],[16,40,8]],
 'support-C02':[190,900,4000,15,.22,.08,[5,14,5],[7,18,5]],'support-C03':[145,730,2900,16,.25,.1,[5,10,5],[9,12,7]],
 'support-C04':[120,240,2300,17,.34,.32,[10,28,7],[19,14,12]],'support-R01':[130,340,3200,18,.32,.27,[8,12,8],[12,16,10]],
 'support-R02':[92,510,4000,19,.29,.21,[7,30,7],[9,24,7]],'support-E01':[115,430,2600,20,.22,.22,[8,30,6],[10,30,7]],
 'support-E03':[75,210,3500,21,.42,.35,[18,23,12],[23,42,8]],'support-L01':[50,220,5100,22,.64,.32,[16,45,12],[40,22,18]],
 'support-L02':[85,210,1800,23,.31,.21,[9,34,10],[15,30,7]],'support-L03':[45,220,6700,24,.65,.43,[20,12,15],[38,16,18]],
 'support-L04':[64,260,5500,25,.52,.37,[10,12,14],[29,14,13]],
};
export function machineSoundPlan(type){const m=/^machine-(mother|support)-([A-Z]\d\d|L-GRAVITY)-(launch|contact|charge|ability|block)(-heavy)?$/.exec(type||'');if(!m)return null;const row=TABLE[m[1]+'-'+m[2]];if(!row)return null;const [f,metal,hiss,index,body,air,h0,h1]=row;const contact=m[3]==='contact'||m[3]==='block';return {powered:!!m[4],f,metal,hiss,index,body,air,phase:m[3],duration:contact?.72:m[3]==='charge'?.68:1.06,pattern:[...(contact?h1:h0)],kind:m[1]};}
export function synthesizeMachineCue(p,sampleRate=44100){const n=Math.ceil(sampleRate*p.duration),a=new Float32Array(n),b=new Float32Array(n);let seed=9937+p.index*17317,lo=0,hi=0,mid=0,phi=0,phi2=0;
 const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296*2-1;};const filter=f=>1-Math.exp(-2*Math.PI*Math.min(f,sampleRate*.43)/sampleRate),al=filter(p.f),am=filter(p.metal),ah=filter(p.hiss),hit=p.phase==='contact'||p.phase==='block';
 for(let i=0;i<n;i++){let t=i/sampleRate,u=t/p.duration,nz=noise();lo+=al*(nz-lo);mid+=am*(nz-mid);hi+=ah*(nz-hi);
  const env=(1-Math.exp(-t*(hit?110:17)))*(1-u)**(hit?1.8:.95),r=p.index%5,w=p.index%7;
  phi+=2*Math.PI*p.f*(hit?1-.55*u:.71+.85*u+.12*Math.sin(t*15*p.index))/sampleRate;
  phi2+=2*Math.PI*p.metal*(1+.07*Math.sin(t*(8+w*7)))*(hit?1-.24*u:1+.34*u)/sampleRate;
  let rumble=(lo*3.3+.20*Math.sin(phi)+.06*Math.sin(phi*2.02))*p.body,friction=(mid-lo)*(.60+.40*Math.sin(t*(21+p.index*2.4)))*p.body,
    sheen=(hi-mid)*p.air*(.44+.56*Math.sin(t*(36+r*11)+Math.sin(t*(17+w*4)))**2),harmonic=.075*Math.sin(phi2+.3*Math.sin(phi*2))*Math.exp(-u*(hit?4:1));
  if([3,8,10,13,16,20].includes(p.index))harmonic+=.045*Math.sin(phi2*1.91)*(1-u)**2;
  if([5,9,18,19,24,25].includes(p.index))sheen+=.14*(hi-mid)*Math.max(0,Math.sin(t*(95+p.index*2)))**5;
  if(p.index===4||p.index===7||p.index===23)rumble+=.08*Math.sin(phi*.51+Math.sin(t*13));
  // The powered generator has a rising subharmonic at launch and a second
  // resonant transient on contact, mixed before the existing limiter.
  if(p.powered){
   const delay=.09+(p.index%4)*.012;
   const echo=hit&&t>delay?Math.exp(-(t-delay)*13):0;
   rumble+=.18*Math.sin(phi*.5)*(hit?Math.exp(-u*4):Math.sin(Math.PI*u));
   harmonic+=echo*(.12*Math.sin(phi2*1.5)+.16*(mid-lo));
  }
  let out=Math.tanh((rumble+friction+sheen+harmonic)*env*(p.phase==='block'?.54:1.1));a[i]=out*(1+.11*Math.sin(t*4+p.index));b[i]=out*(1-.11*Math.sin(t*4+p.index));
 }return {channels:[a,b],sampleRate,duration:p.duration};}
const caches=new WeakMap();
export function playMachineAbilitySound(ctx,dest,type,pitch=1,pan=0,level=1,timeScale=1){if(playMotherHeavyAudio(ctx,dest,type,pan,level))return true;const p=machineSoundPlan(type);if(!p)return false;if(!ctx||!dest||ctx.state==='suspended')return true;let c=caches.get(ctx);if(!c){c=new Map();caches.set(ctx,c);}let buffer=c.get(type);if(!buffer){const pcm=synthesizeMachineCue(p,ctx.sampleRate);buffer=ctx.createBuffer(2,pcm.channels[0].length,ctx.sampleRate);pcm.channels.forEach((v,i)=>buffer.copyToChannel(v,i));c.set(type,buffer);}
 const source=ctx.createBufferSource(),gain=ctx.createGain(),panner=ctx.createStereoPanner?.();source.buffer=buffer;source.playbackRate.value=pitch/Math.max(.3,timeScale);gain.gain.value=Math.max(0,Math.min(1,level))*.8;source.connect(gain);if(panner){panner.pan.value=Math.min(1,Math.max(-1,pan));gain.connect(panner);panner.connect(dest);}else gain.connect(dest);source.onended=()=>{source.disconnect();gain.disconnect();panner?.disconnect()};source.start();return true;}
export function requestMachineHaptic(type,{nav=globalThis.navigator,doc=globalThis.document,storage=globalThis.localStorage}={}){const p=machineSoundPlan(type),pattern=p?.pattern||[],reply=status=>({status,pattern,physicalVerified:false});if(!pattern.length)return reply('none');try{if(storage?.getItem('eclissi_haptics_enabled')==='false')return reply('muted');}catch{}if(doc?.visibilityState!=='visible')return reply('hidden');if(!nav?.vibrate)return reply('unsupported');if(nav.userActivation?.hasBeenActive===false)return reply('needs-activation');try{return reply(nav.vibrate(pattern)?'requested':'rejected');}catch{return reply('unsupported');}}
