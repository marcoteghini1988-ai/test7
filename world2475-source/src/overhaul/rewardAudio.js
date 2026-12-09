// Original short feedback motifs for actual economy transitions. No samples.
const SPECS=Object.freeze({
 purchase:[.31,[330,440,660],.085,'triangle',[14,18,8]],
 pack:[.74,[147,220,294,440,587],.112,'sine',[16,30,12]],
 chest:[.9,[196,293,392,523,659],.108,'triangle',[22,32,18]],
 'repair-start':[.46,[110,165,137,220],.079,'triangle',[18,20,8]],
 'repair-complete':[.68,[262,392,523,784],.12,'sine',[13,26,17]],
 'reveal:common':[.24,[392,523],.075,'triangle',[8]],
 'reveal:rare':[.38,[370,554,740],.087,'sine',[9,16,8]],
 'reveal:epic':[.53,[294,440,587,881],.096,'triangle',[11,18,12]],
 'reveal:legendary':[.85,[247,370,494,740,988],.122,'sine',[15,21,13,27]]
});
const names={comune:'common',rara:'rare',epica:'epic',leggendaria:'legendary'};
export function rewardCueSpec(type){
 if(typeof type!=='string'||!type.startsWith('reward:'))return null;
 let key=type.slice(7).toLowerCase();
 if(key.startsWith('reveal:'))key='reveal:'+(names[key.slice(7)]||key.slice(7));
 const v=SPECS[key];return v?{duration:v[0],notes:[...v[1]],spacing:v[2],wave:v[3],vibration:[...v[4]]}:null;
}
export function playRewardCue(ctx,dest,type,{pitch=1,volume=1,pan=0,timeScale=1}={}){
 const p=rewardCueSpec(type);if(!p)return false;if(!ctx||!dest||ctx.state!=='running')return true;
 const start=ctx.currentTime,scale=Math.max(.5,Math.min(2,timeScale)),bus=ctx.createGain();
 bus.gain.value=Math.max(0,Math.min(.16,volume*.12));
 const stereo=ctx.createStereoPanner?.();if(stereo){stereo.pan.value=Math.max(-1,Math.min(1,pan));bus.connect(stereo);stereo.connect(dest);}else bus.connect(dest);
 let count=p.notes.length;for(let i=0;i<p.notes.length;i++){
  const t=start+i*p.spacing*scale,end=t+(p.duration*.58)*scale,osc=ctx.createOscillator(),gain=ctx.createGain();osc.type=p.wave;
  osc.frequency.setValueAtTime(p.notes[i]*pitch,t);gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.52/(1+i*.12),t+.018);gain.gain.exponentialRampToValueAtTime(.001,end);
  osc.connect(gain);gain.connect(bus);osc.onended=()=>{osc.disconnect();gain.disconnect();if(--count===0){bus.disconnect();stereo?.disconnect();}};osc.start(t);osc.stop(end);
 }return true;
}
