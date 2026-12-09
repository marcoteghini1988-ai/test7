// Original procedural score. No sampled recordings, libraries, MIDI files or
// external requests. PCM is rendered only for the active scene, then looped.
const TAU=2*Math.PI;
const configurations={
 village:['Home Beacon',82,60,'major',[0,4,7,9],[0,5,9,4],'warm','village'],
 hangar:['Brass and Bearings',96,48,'major',[0,5,4,9],[0,5,4,7],'clock','hangar'],
 shop:['Lantern Market',88,65,'major',[0,9,4,2],[0,4,7,9],'pluck','market'],
 command:['Constellation Ledger',84,57,'major',[0,2,5,9],[0,9,4,5],'warm','command'],
 arena:['Meeting of Rivals',104,55,'major',[0,4,2,7],[0,5,9,7],'drive','arena-lobby'],
 museum:['Empty Pedestals',76,60,'minor',[0,7,3,10],[0,8,3,5],'glass','museum'],
 battle:['Tactical Orbit',112,50,'minor',[0,2,7,5],[0,3,5,7],'drive','arena'],
 pvp:['Equal Rivals',128,53,'minor',[0,7,10,2],[0,7,3,5],'drive','arena'],
 'region:1':['Green Bastion',78,55,'major',[0,2,7,4],[0,5,7,4],'flute','forest'],
 'region:2':['Red Forge',94,50,'minor',[0,3,2,7],[0,3,7,5],'pluck','canyon'],
 'region:3':['Toxic Gardens',72,54,'minor',[0,1,6,3],[0,6,3,1],'glass','toxic'],
 'region:6':['Ring Observatory',92,57,'major',[0,7,2,9],[0,4,5,7],'clock','clock'],
 'region:7':['Ionic Citadel',108,55,'minor',[0,5,7,10],[0,2,3,7],'pulse','ionic'],
 'region:8':['Abyssal Trench',66,48,'minor',[0,7,3,5],[0,5,3,7],'warm','ocean'],
 'region:9':['Twilight Necropolis',68,51,'minor',[0,6,3,1],[0,1,6,3],'glass','shadow'],
 'region:11':['Cryogenic Maze',74,62,'major',[0,7,11,4],[0,4,9,5],'glass','glacier'],
 'region:14':['Duskwave Reactor',102,52,'minor',[0,2,8,7],[0,3,7,2],'pulse','solar'],
 'region:17':['Orbital Graveyard',88,49,'minor',[0,5,1,7],[0,5,1,3],'pluck','salvage'],
 'region:19':['Incandescent Caldera',100,48,'minor',[0,7,5,3],[0,3,5,7],'drive','lava'],
 'region:20':['Four Seals Crypt',80,58,'major',[0,4,9,7],[0,9,5,4],'clock','prismatic'],
 'boss:1':['Verdant Guardian',118,55,'minor',[0,7,5,3],[0,5,3,7],'flute','forest'],
 'boss:2':['Hammer of Tharsis',126,50,'minor',[0,1,7,3],[0,3,7,1],'drive','canyon'],
 'boss:3':['Matriarch Spiral',108,54,'minor',[0,6,1,3],[0,6,1,3],'glass','toxic'],
 'boss:6':['Fourth Card Strategist',124,57,'minor',[0,9,2,5],[0,3,5,7],'clock','clock'],
 'boss:7':['Sentinel Conduit',132,55,'minor',[0,2,10,7],[0,2,7,3],'pulse','ionic'],
 'boss:8':['Generator Tamer',105,48,'minor',[0,5,8,3],[0,5,8,7],'warm','ocean'],
 'boss:9':['Shadow Raider',112,51,'minor',[0,6,1,7],[0,1,3,6],'pluck','shadow'],
 'boss:11':['Hydra of Glass',116,62,'minor',[0,11,7,3],[0,3,7,1],'glass','glacier'],
 'boss:14':['Sky Subverter',128,52,'minor',[0,8,7,2],[0,8,3,7],'pulse','solar'],
 'boss:17':['Scrap Sacrificer',122,49,'minor',[0,1,5,10],[0,1,5,7],'pluck','salvage'],
 'boss:19':['Lava Devourer',136,48,'minor',[0,7,1,3],[0,1,3,7],'drive','lava'],
 'boss:20':['The Fourfold Seal',140,58,'minor',[0,4,6,11],[0,6,3,7],'clock','prismatic'],
};
export const WORLD_AUDIO_SCENES=Object.freeze(Object.keys(configurations));
export function worldAudioProfile(id){
 const data=configurations[id];if(!data)return null;
 const [title,bpm,root,mode,motif,chords,voice,biome]=data;
 return {id,title,bpm,root,mode,motif:[...motif],chords:[...chords],voice,biome,boss:id.startsWith('boss:'),combat:id.startsWith('boss:')||id==='pvp'||id==='battle'};
}
const timbres={
 warm:[1,.19,.06,.02],flute:[1,.07,.12,.015],pluck:[1,.36,.23,.1,.055],glass:[1,.1,.18,.06,.04,.1],
 clock:[1,.08,.25,.03,.07],pulse:[1,.5,.08,.22,.03,.1],drive:[1,.37,.30,.18,.13,.08],bass:[1,.21,.11],
 pad:[1,.15,.05],bell:[1,0,.11,0,.19,0,.04],
};
const size=2048, tables={};
for(const [name,parts] of Object.entries(timbres)){
 const table=new Float32Array(size),total=parts.reduce((a,b)=>a+b,0);
 for(let i=0;i<size;i++){for(let j=0;j<parts.length;j++)table[i]+=parts[j]*Math.sin(TAU*i/size*(j+1))/total;}
 tables[name]=table;
}
const hz=midi=>440*2**((midi-69)/12);
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const seedOf=s=>[...s].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619),2166136261)>>>0;
function randState(seed){return ()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296;};}
function circularStereo(n){return [new Float32Array(n),new Float32Array(n)];}
function note(dst,sr,start,dur,midi,volume,voice,pan=0,shape='pluck'){
 if(volume===0||midi===null)return;
 const table=tables[voice]||tables.warm, n=dst[0].length, offset=Math.round(start*sr);
 const frames=Math.round(dur*sr), attack=Math.max(1,Math.round((shape==='pad'?.32:shape==='bass'?.04:.012)*sr)), release=Math.max(1,Math.round((shape==='pad'?.48:.1)*sr));
 const stride=hz(midi)*size/sr, left=volume*Math.sqrt((1-pan)/2),right=volume*Math.sqrt((1+pan)/2);
 let phase=0;
 for(let i=0;i<frames;i++){
  const attackEnv=Math.min(1,i/attack),releaseEnv=Math.min(1,(frames-i-1)/release);
  let env=attackEnv*releaseEnv;
  if(shape==='pluck')env*=Math.exp(-3*i/frames);
  const value=table[Math.floor(phase)&(size-1)]*env;
  const p=(offset+i)%n;dst[0][p]+=value*left;dst[1][p]+=value*right;phase+=stride;
 }
}
function drum(dst,sr,start,kind,amp,random,pan=0){
 const frames=Math.round(sr*(kind==='kick'?.24:kind==='snare'?.17:.07)),offset=Math.round(start*sr),n=dst[0].length;
 let phase=0,prev=0;
 for(let i=0;i<frames;i++){
  const t=i/sr,noise=random()*2-1;phase+=TAU*(44+105*Math.exp(-t*38))/sr;
  const sample=kind==='kick'?Math.sin(phase):kind==='snare'?noise*.75+Math.sin(TAU*165*t)*.25:(noise-prev)*.5;
  prev=noise;const v=sample*amp*Math.exp(-t*(kind==='kick'?17:kind==='snare'?23:72))*Math.min(1,i/18)*Math.min(1,(frames-i)/18);
  const p=(offset+i)%n;dst[0][p]+=v*Math.sqrt((1-pan)/2);dst[1][p]+=v*Math.sqrt((1+pan)/2);
 }
}
export function renderWorldMusic(id,{sampleRate=16000}={}){
 const profile=worldAudioProfile(id);if(!profile)return null;
 const beat=60/profile.bpm, bars=8, n=Math.round(sampleRate*beat*4*bars), dst=circularStereo(n), rand=randState(seedOf(id));
 // Recalculate beat from the exact sample-rounded duration, eliminating timing
 // drift over indefinitely repeated PCM loops.
 const b=n/sampleRate/(bars*4),minor=profile.mode==='minor';
 for(let bar=0;bar<bars;bar++){
  const t=bar*4*b,ch=profile.chords[bar%4],base=profile.root+ch;
  const harmony=[0,minor?3:4,7,12];
  harmony.forEach((v,j)=>note(dst,sampleRate,t-.0,b*4.30,base+v-12,.105,'pad',(-.6+j*.4),'pad'));
  // The second half is a melodic answer, not an identical four-bar copy.
  for(let step=0;step<4;step++){
   const motifIndex=(step+(bar%2)+(bar>=4?2:0))%4;
   const melodic=profile.root+profile.motif[motifIndex]+(bar>=4&&step===3?12:0)+(bar%4===3?-2:0);
   note(dst,sampleRate,t+step*b+(profile.voice==='clock'?.08*b:0),b*(profile.combat?.82:1.23),melodic,.22,profile.voice,step%2?.28:-.28,profile.voice==='warm'?'pad':'pluck');
   if((profile.combat||bar%2===1)&&step%2===0)note(dst,sampleRate,t+(step+.5)*b,b*.72,melodic+7,.07,'bell',.55);
   const bass=base-24+(step===3?7:0);
   note(dst,sampleRate,t+step*b,b*.88,bass,profile.combat?.27:.17,'bass',0,'bass');
  }
  for(let h=0;h<8;h++){
   if(profile.combat){
    if(h%4===0||h===5)drum(dst,sampleRate,t+h*b/2,'kick',.30,rand);
    if(h===2||h===6)drum(dst,sampleRate,t+h*b/2,'snare',.15,rand,-.1);
    drum(dst,sampleRate,t+h*b/2,'hat',h%2?.053:.085,rand,h%2?.45:-.45);
   }else if(h===0||h===5)drum(dst,sampleRate,t+h*b/2,'hat',.042,rand,.25);
  }
 }
 // Cross-loop pad tails above were mixed with modulo addressing. Apply only
 // a 4ms equal-power seam correction for exact continuity without audible gap.
 finishLoop(dst,sampleRate,.76);
 return {channels:dst,sampleRate,seconds:n/sampleRate,profile};
}
const ambience={
 village:[180,0.35,2.4,620,3.1],hangar:[135,.31,4.7,860,2.2],market:[280,.27,2.8,1100,1.5],command:[220,.15,3.2,1200,1.2],'arena-lobby':[170,.42,5.3,780,2.7],museum:[97,.12,1.7,420,.6],forest:[400,.75,6.4,1400,3.8],canyon:[104,.48,1.3,420,2.2],toxic:[270,.63,7.4,850,1.7],
 clock:[190,.22,1.7,920,1.1],ionic:[720,.66,3.6,1750,2.8],ocean:[85,.82,2.6,350,.7],shadow:[95,.42,1.1,500,1.9],
 glacier:[220,.62,7.7,1900,1.8],solar:[135,.58,2.7,950,1.5],salvage:[245,.38,4.8,1050,1.3],lava:[70,.82,5.5,530,2.9],prismatic:[340,.27,9.7,1750,1.4],arena:[95,.28,3.2,670,2.2],
};
export function renderWorldAmbience(id,{sampleRate=16000,seconds=12}={}){
 const p=worldAudioProfile(id);if(!p)return null;
 const n=Math.round(sampleRate*seconds),dst=circularStereo(n),random=randState(seedOf(p.biome)),[cut,air,pulses,high,rate]=ambience[p.biome];
 // Circular lowpass filtering and harmonic modulations at integer loop bins:
 // genuine wind, bubbling, air, electrical hiss and ticking textures.
 let slow=0,fast=0;const a=1-Math.exp(-TAU*cut/sampleRate),b=1-Math.exp(-TAU*high/sampleRate);
 const cycles=Math.max(1,Math.round(rate*seconds)),oct=Math.round(pulses*seconds);
 const noise=Float32Array.from({length:n},()=>random()*2-1);
 for(let j=-Math.ceil(sampleRate);j<n;j++){
  const i=(j+n)%n,v=noise[i];slow+=a*(v-slow);fast+=b*(v-fast);
  if(j<0)continue;
  const phase=TAU*i/n,wave=.65+.35*Math.sin(phase*cycles),gate=.5+.5*Math.sin(phase*oct+Math.sin(phase*3));
  let sound=slow*.18+fast*.08*air*wave;
  if(p.biome==='ocean'||p.biome==='toxic'||p.biome==='lava')sound+=Math.sin(phase*(p.biome==='ocean'?Math.round(46*seconds):Math.round(73*seconds)))*gate*.026;
  if(p.biome==='clock'||p.biome==='prismatic')sound+=Math.sin(phase*Math.round((p.biome==='clock'?740:520)*seconds))*Math.pow(gate,14)*.025;
  if(p.biome==='ionic'||p.biome==='solar')sound+=Math.sin(phase*Math.round(120*seconds))*wave*.021;
  if(p.biome==='forest'||p.biome==='glacier')sound+=Math.sin(phase*Math.round(1450*seconds)+2*Math.sin(phase*cycles))*Math.pow(gate,20)*.012;
  dst[0][i]=sound*(.84+.12*Math.sin(phase*2));dst[1][i]=sound*(.84-.12*Math.sin(phase*2));
 }
 finishLoop(dst,sampleRate,.28);
 return {channels:dst,sampleRate,seconds:n/sampleRate,profile:p};
}
function finishLoop(dst,sr,maxPeak){
 const length=dst[0].length;let peak=0;
 for(const ch of dst){
  const count=Math.max(4,Math.round(.004*sr));
  for(let i=0;i<count;i++){
   const t=(i+1)/(count+1),w=.5-.5*Math.cos(Math.PI*t), avg=(ch[length-count+i]+ch[i])/2;
   ch[i]=ch[i]*w+avg*(1-w);ch[length-count+i]=ch[length-count+i]*(1-w)+avg*w;
  }
  const edge=(ch[0]+ch[length-1])/2;ch[0]=edge;ch[length-1]=edge;
  for(let i=0;i<length;i++)peak=Math.max(peak,Math.abs(ch[i]));
 }
 const gain=Math.min(1,maxPeak/Math.max(peak,1e-8));
 if(gain<1)for(const ch of dst)for(let i=0;i<length;i++)ch[i]*=gain;
}
function toBuffer(ctx,pcm){
 const b=ctx.createBuffer(2,pcm.channels[0].length,pcm.sampleRate);
 pcm.channels.forEach((data,i)=>b.copyToChannel(data,i));return b;
}
// Existing buses own preferences/master limiter. This creates no AudioContext,
// never resumes it, and never bypasses the user's BGM/SFX volume/mute.
export function createWorldAudio(ctx,musicBus,ambientBus=musicBus,{fadeSeconds=.45,render=renderWorldMusic,renderAmbience=renderWorldAmbience}={}){
 if(!ctx||!musicBus)return null;
 let active=null,pending=null,disposed=false;const cache=new Map(),retiring=new Set();
 function get(id){
  if(cache.has(id)){const found=cache.get(id);cache.delete(id);cache.set(id,found);return found;}
  const result=[toBuffer(ctx,render(id)),toBuffer(ctx,renderAmbience(id))];
  cache.set(id,result);while(cache.size>2)cache.delete(cache.keys().next().value);return result;
 }
 function make(buffer,bus,level){
  if(!bus)return null;
  const source=ctx.createBufferSource(),gain=ctx.createGain(),at=ctx.currentTime;
  source.buffer=buffer;source.loop=true;source.connect(gain);gain.connect(bus);
  gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(level,at+fadeSeconds);
  source.start(at);return {source,gain,stop:()=>{try{source.stop();}catch{}source.disconnect();gain.disconnect();}};
 }
 function retire(scene,immediate=false){
  if(!scene)return;
  for(const track of scene.tracks.filter(Boolean)){
   if(immediate){track.stop();continue;}
   retiring.add(track);const at=ctx.currentTime,g=track.gain.gain;
   g.cancelScheduledValues(at);g.setValueAtTime(g.value,at);g.linearRampToValueAtTime(0,at+fadeSeconds);
   track.source.onended=()=>{track.source.disconnect();track.gain.disconnect();retiring.delete(track);};
   try{track.source.stop(at+fadeSeconds+.02);}catch{track.stop();retiring.delete(track);}
  }
 }
 function startPending(){
  if(disposed||!pending||ctx.state!=='running'||pending===active?.id)return false;
  const id=pending,[music,amb]=get(id),old=active;
  active={id,tracks:[make(music,musicBus,.80),make(amb,ambientBus,.62)]};
  retire(old);return true;
 }
 const onState=()=>startPending();ctx.addEventListener?.('statechange',onState);
 return {
  setScene(id){if(disposed||!worldAudioProfile(id))return false;pending=id;startPending();return true;},
  get scene(){return active?.id??pending;},
  stop(){pending=null;const old=active;active=null;retire(old,ctx.state!=='running');},
  dispose(){if(disposed)return;disposed=true;pending=null;ctx.removeEventListener?.('statechange',onState);retire(active,true);active=null;for(const item of retiring)item.stop();retiring.clear();cache.clear();},
 };
}
