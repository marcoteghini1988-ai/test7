import {renderWorldMusic,renderWorldAmbience,WORLD_AUDIO_SCENES} from '../../src/overhaul/worldAudio.js';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
// Review montage: each original score 6 sec + 1 sec of environmental audio.
// Generated locally; not a runtime dependency.
const sr=16000,sec=7,n=sr*sec,pcm=Buffer.alloc(WORLD_AUDIO_SCENES.length*n*4),chapters=[];
for(let k=0;k<WORLD_AUDIO_SCENES.length;k++){
 const id=WORLD_AUDIO_SCENES[k],m=renderWorldMusic(id),a=renderWorldAmbience(id);
 chapters.push({startSecond:k*sec,id,title:m.profile.title,bpm:m.profile.bpm});
 for(let i=0;i<n;i++)for(let c=0;c<2;c++){
  const time=i/sr,env=Math.min(1,time/.12,(sec-time)/.20),music=time<6?m.channels[c][i]*Math.min(1,(6-time)/.2)*.78:0;
  const v=(music+a.channels[c][i]*.75)*env;
  pcm.writeInt16LE(Math.round(Math.max(-1,Math.min(1,v))*32767),(k*n+i)*4+c*2);
 }
}
const result=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','s16le','-ar',String(sr),'-ac','2','-i','pipe:0','-codec:a','libmp3lame','-b:a','64k','docs/overhaul-world-audio-review.mp3'],{input:pcm,maxBuffer:16*1024**2});
if(result.status!==0)throw Error(result.stderr?.toString());
writeFileSync('docs/overhaul-world-audio-chapters.json',JSON.stringify(chapters,null,2));
console.log('27 original audio excerpts in 189 seconds');
