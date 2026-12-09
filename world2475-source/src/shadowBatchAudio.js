const configs={
 ash:{freq:68,noise:.72,partials:[1,1.51],pulses:5},
 blade:{freq:280,noise:.21,partials:[1,2.77,3.98],pulses:1},
 rifle:{freq:570,noise:.10,partials:[1,1.04,2.03],pulses:1},
 eclipse:{freq:85,noise:.07,partials:[1,1.48,2.02],pulses:2},
 inversion:{freq:176,noise:.11,partials:[1,1.27],pulses:3},
 drone:{freq:123,noise:.36,partials:[1,2.21,3.41],pulses:8},
 extractor:{freq:142,noise:.12,partials:[1,1.5,2.51],pulses:4}
};
const banks=new WeakMap();
export function shadowHaptic(key,phase,tier){
 const sample={ash:[24,18,8],blade:[10,13,31],rifle:[5,27,5],eclipse:[29,44,12],inversion:[12,23,20],drone:[5,10,5,10,8],extractor:[9,17,14,14,9]}[key];
 if(!sample)return [];return phase==='charge'?[4+tier]:phase==='fire'?[sample[0]+tier*2]:sample.map((n,i)=>n+(i%2?0:tier));
}
function samples(key,phase,tier,rate){
 const cfg=configs[key],impact=phase==='impact',healing=phase==='heal',hide=phase==='hide',up=healing||phase==='charge';
 const duration=(impact?.60:up?.54:.49)+tier*.026,length=Math.ceil(duration*rate),out=new Float32Array(length);
 let angle=0,reverse=0,rng=127+cfg.freq,low=0;
 for(let i=0;i<length;i++){
  const u=i/length,dt=1/rate;
  rng=(Math.imul(rng,1664525)+1013904223)>>>0;low+=(rng/2147483648-1-low)*(key==='ash'?.08:.18);
  const base=cfg.freq*(impact?.72:1)*(1+tier*.045);
  const hz=base*(up?.60+u*.88:hide?1.20-u*.87:1.55*Math.exp(-2.8*u)+.48);
  angle+=Math.PI*2*hz*dt;reverse+=Math.PI*2*base*(.55+u*1.35)*dt;
  const tone=cfg.partials.reduce((sum,n,j)=>sum+Math.sin(angle*n)/(1+j*1.7),0);
  const twin=key==='inversion'?.48*Math.sin(reverse):0;
  const pulse=.70+.30*Math.cos(u*Math.PI*2*(cfg.pulses+tier*.4));
  const tail=up?Math.sin(u*Math.PI)**.8:Math.exp(-(impact?3.9:2.4)*u);
  const env=Math.min(1,u*45,(1-u)*24)*tail;
  out[i]=Math.max(-.84,Math.min(.84,env*pulse*((tone+twin)*.36*(1-cfg.noise)+low*cfg.noise*2.15)));
 }
 return out;
}
export function playShadowBatchSound(ctx,dest,type,pitch,pan,level,timeScale){
 const m=/^ombre_(ash|blade|rifle|eclipse|inversion|drone|extractor)_(charge|fire|impact|hide|heal)_([0-3])$/.exec(type);
 if(!m)return false;
 let bank=banks.get(ctx);if(!bank){bank=new Map();banks.set(ctx,bank);}
 let buffer=bank.get(type);
 if(!buffer){const wave=samples(m[1],m[2],Number(m[3]),ctx.sampleRate);
  buffer=ctx.createBuffer(1,wave.length,ctx.sampleRate);buffer.copyToChannel(wave,0);bank.set(type,buffer);}
 const src=ctx.createBufferSource(),gain=ctx.createGain(),stereo=ctx.createStereoPanner?.();
 src.buffer=buffer;src.playbackRate.value=pitch/timeScale;gain.gain.value=level;src.connect(gain);
 if(stereo){stereo.pan.value=pan;gain.connect(stereo);stereo.connect(dest);}else gain.connect(dest);
 src.onended=()=>{src.disconnect();gain.disconnect();stereo?.disconnect();};src.start();return true;
}
