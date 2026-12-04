// Protected by the existing battle SFX bus (master limiter, mute and volume).
// Original procedural Foley, not a melody or reused weapon beep.
const profiles={
 D03:{low:132,mid:1100,hiss:4200,crackle:.08,body:.18,air:.21,dur:1.32},
 D18:{low:94,mid:850,hiss:3800,crackle:.18,body:.22,air:.16,dur:1.51},
 D19:{low:65,mid:620,hiss:2100,crackle:.10,body:.25,air:.11,dur:1.3},
 D21:{low:147,mid:965,hiss:5100,crackle:.19,body:.19,air:.12,dur:1.4},
 D04:{low:160,mid:1200,hiss:5200,crackle:.24,body:.15,air:.10,dur:1.2},
 D05:{low:83,mid:710,hiss:4300,crackle:.18,body:.21,air:.15,dur:1.46},
 D17:{low:120,mid:1100,hiss:6800,crackle:.06,body:.12,air:.22,dur:1.38},
 D22:{low:205,mid:530,hiss:1800,crackle:.13,body:.22,air:.08,dur:1.08},
 D23:{low:240,mid:1750,hiss:4600,crackle:.025,body:.08,air:.18,dur:1.5},
 D06:{low:95,mid:1250,hiss:4100,crackle:.13,body:.21,air:.13,dur:1.35},
 D07:{low:190,mid:2950,hiss:7600,crackle:.32,body:.08,air:.10,dur:1.24},
 D08:{low:78,mid:690,hiss:2800,crackle:.04,body:.20,air:.19,dur:1.50},
 D09:{low:59,mid:2200,hiss:8600,crackle:.30,body:.23,air:.18,dur:1.10},
 D10:{low:57,mid:430,hiss:1800,crackle:.17,body:.30,air:.12,dur:1.42},
 D11:{low:108,mid:960,hiss:3900,crackle:.035,body:.11,air:.26,dur:1.20},
 D12:{low:233,mid:1600,hiss:5400,crackle:.025,body:.065,air:.12,dur:1.12},
 D13:{low:43,mid:310,hiss:970,crackle:.07,body:.28,air:.08,dur:1.22},
 D14:{low:135,mid:960,hiss:4600,crackle:.27,body:.19,air:.12,dur:1.33},
 D15:{low:71,mid:550,hiss:2400,crackle:.045,body:.12,air:.24,dur:1.55}
};
export function counterVfxSoundPlan(type){
 const m=/^counter-vfx-(D(?:0[3-9]|1[0-5789]|2[123]))-(activate|apply|prevent|tick|destroy|release|reveal)$/.exec(type||'');
 if(!m)return null;return {family:m[1],phase:m[2],...profiles[m[1]]};
}
const clamp=x=>Math.min(1,Math.max(0,x));
export function synthesizeCounterVfx(plan,sampleRate=44100){
 const duration=plan.dur*(plan.phase==='activate'?.83:1),count=Math.ceil(duration*sampleRate);
 const channels=[new Float32Array(count),new Float32Array(count)];
 const id=Number(plan.family.slice(1));let seed=12345+id*30019+['activate','apply','prevent','tick','destroy','release','reveal'].indexOf(plan.phase)*1777;
 let low=0,mid=0,upper=0,prev=0,trans=0,phi=0,ring=0;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const impact=plan.phase==='prevent'||plan.phase==='destroy'||plan.phase==='tick',activate=plan.phase==='activate';
 const release=plan.phase==='release';
 const aLow=1-Math.exp(-2*Math.PI*plan.low/sampleRate),aMid=1-Math.exp(-2*Math.PI*plan.mid/sampleRate),aHigh=1-Math.exp(-2*Math.PI*Math.min(plan.hiss,sampleRate*.46)/sampleRate);
 for(let i=0;i<count;i++){
  const t=i/sampleRate,u=t/duration,noise=rand()*2-1;
  low+=aLow*(noise-low);mid+=aMid*(noise-mid);upper+=aHigh*(noise-upper);
  const band=mid-low,high=(upper-mid);
  const attack=1-Math.exp(-t*(impact?185:activate?16:36)),decay=(1-u)**(impact?1.45:1.05);
  const env=attack*decay*(release?Math.sin(Math.PI*(.2+.8*u)):1);
  if(rand()<(plan.crackle/(sampleRate/9000))*.0017){trans=(.2+.8*rand())*(.35+.65*(1-u));ring=1;}
  trans*=.977;ring*=.9992;
  const rumble=low*2.7+Math.sin(phi)*.12;phi+=2*Math.PI*plan.low*(1-.42*u)/sampleRate;
  const turbulent=band*(.70+.29*Math.sin(23*t+2.4*Math.sin(t*7.1)));
  const sizzle=high*(.55+.45*Math.sin(t*id*14+Math.sin(t*35))**2);
  let colored=trans*(.40*high+.26*band)+ring*.025*Math.sin(2*Math.PI*(plan.mid*(1-.08*u))*t);
  if(id===8)colored+=.06*Math.sin(2*Math.PI*(240+110*Math.sin(t*9))*t)*Math.sin(19*t)**4;
  if(id===14||id===7)colored+=ring*.04*Math.sin(2*Math.PI*(plan.mid*.71)*t)*Math.exp(-4*t);
  if(id===13)colored+=.06*Math.sin(2*Math.PI*(38+12*(1-u))*t)*Math.sin(Math.PI*u);
  if(id===12)colored+=.035*Math.sin(2*Math.PI*(450+950*u)*t)*Math.sin(Math.PI*u);
  const body=(rumble*plan.body+turbulent*plan.body*.9+sizzle*plan.air*.46+colored)*env;
  const panDrift=.07*Math.sin(2*Math.PI*(.6+id*.019)*t);
  const sample=Math.tanh(body*(impact?1.28:.9));channels[0][i]=sample*(1-panDrift)+prev*.04;
  channels[1][i]=sample*(1+panDrift)-prev*.035;prev=sample;
 }
 return {channels,sampleRate,duration};
}
const caches=new WeakMap();
export function playCounterVfxSound(ctx,dest,type,pitch=1,pan=0,level=1,timeScale=1){
 const plan=counterVfxSoundPlan(type);if(!plan)return false;
 let cache=caches.get(ctx);if(!cache){cache=new Map();caches.set(ctx,cache);}
 let b=cache.get(type);if(!b){const pcm=synthesizeCounterVfx(plan,ctx.sampleRate);b=ctx.createBuffer(2,pcm.channels[0].length,ctx.sampleRate);pcm.channels.forEach((v,i)=>b.copyToChannel(v,i));cache.set(type,b);}
 const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.playbackRate.value=pitch/Math.max(.2,timeScale);g.gain.value=Math.max(0,level)*.8;
 s.connect(g);let p;if(ctx.createStereoPanner){p=ctx.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));g.connect(p);p.connect(dest);}else g.connect(dest);
 s.onended=()=>{s.disconnect();g.disconnect();p?.disconnect();};s.start();return true;
}
