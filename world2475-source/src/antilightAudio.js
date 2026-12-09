// The shadow draws breath on charge and cuts to a dry inward click at contact.
// Each timbre follows the single needle, including its stop at the shield.
const lengths={charge:.32,fire:.48,impact:.44,block:.39};
const buffers=new WeakMap(),playing=new Set();
export function antilightHaptics(phase,tier) {
  return ({charge:[8+tier*2],fire:[16+tier*4],impact:[23+tier*4,18,8],block:[8,23,11]})[phase]||[];
}
export function antilightWave(phase,tier,rate=48000) {
  const size=Math.ceil((lengths[phase]+.025*tier)*rate);
  const out=new Float32Array(size);
  let seed=3391+23*tier,filtered=0,previous=0,angle=0;
  for(let i=0;i<size;i++){
    const t=i/rate,u=i/(size-1),fade=Math.min(1,t/.01,(1-u)*30);
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    filtered+=.055*((seed/2147483648-1)-filtered);
    const air=filtered*3+(filtered-previous)*2;
    previous=filtered;
    const hz=phase==='charge'?82+u*u*152:phase==='fire'?325*Math.exp(-4*u)+54:
      phase==='block'?270*Math.exp(-5*u)+138:127*Math.exp(-6*u)+45;
    angle+=2*Math.PI*hz/rate;
    const tone=Math.sin(angle)+.25*Math.sin(2.012*angle);
    const envelope=phase==='charge'?u**1.5:Math.exp(-(phase==='fire'?3.6:5.3)*u);
    const flutter=phase==='fire'?(.77+.23*Math.cos((2+tier)*Math.PI*u)):1;
    const sheen=phase==='block'?.23*Math.sin(angle*3.93)*Math.exp(-14*u):0;
    out[i]=fade*envelope*flutter*((phase==='impact'?.50:.27)*tone+air*(phase==='charge'?.40:.22)+sheen);
  }
  return out;
}
export function cancelAntilightSounds(){
  for(const node of playing){try{node.stop();}catch{}}
  playing.clear();
}
export function playAntilightSound(ctx,dest,type,pitch=1,pan=0,level=1,timeScale=1){
  const m=/^antilight_(charge|fire|impact|block)_([0-3])$/.exec(type);
  if(!m)return false;
  let cache=buffers.get(ctx);
  if(!cache){cache=new Map();buffers.set(ctx,cache);}
  let buffer=cache.get(type);
  if(!buffer){
    const samples=antilightWave(m[1],Number(m[2]),ctx.sampleRate);
    buffer=ctx.createBuffer(1,samples.length,ctx.sampleRate);
    buffer.copyToChannel(samples,0);cache.set(type,buffer);
  }
  const src=ctx.createBufferSource(),gain=ctx.createGain(),panner=ctx.createStereoPanner?.();
  src.buffer=buffer;src.playbackRate.value=pitch/Math.max(.15,timeScale);
  gain.gain.value=level;src.connect(gain);
  if(panner){panner.pan.value=Math.max(-1,Math.min(1,pan));gain.connect(panner);panner.connect(dest);}
  else gain.connect(dest);
  src.onended=()=>{playing.delete(src);src.disconnect();gain.disconnect();panner?.disconnect();};
  playing.add(src);src.start();return true;
}
