// Makes a phone-shaped review reel from actual local OfficialFleetBattle3D
// recordings. Sound is rendered from the same windWeaponAudio profiles as the
// live game. It is an edited review capture, not a public PvP recording.
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {windWeaponSoundPlan,synthesizeWindAudio} from '../../../src/windWeaponAudio.js';

const source=path.resolve(process.argv[2]||'wind-review-captures');
const output=path.resolve(process.argv[3]||'wind-review-video');
fs.mkdirSync(output,{recursive:true});
const font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';
const manifest=JSON.parse(fs.readFileSync(new URL('../../../asset-sources/card-reviews/wind-20261201/cards.json',import.meta.url)));
const slugs=['air-shear','counter-vortex','air-spike','squall-pulse','discard-cyclone',
 'crosswind-push','pressure-collision','recoil-wake','harmonic-pressure','venturi-collapse'];
const familySlugs=Object.fromEntries([...new Set(manifest.cards.map(c=>c.familyId))].map((id,i)=>[id,slugs[i]]));
const cases=manifest.cards.map(c=>[c.texts.en.title.join(' '),familySlugs[c.familyId],
 ({comune:0,rara:1,epica:2,leggendaria:3})[c.raritySlug],
 ({'squall-pulse':3,'discard-cyclone':3,'crosswind-push':2,'pressure-collision':3,
  'venturi-collapse':2})[familySlugs[c.familyId]]||1]);
function run(bin,args){const r=spawnSync(bin,args,{encoding:'utf8'});if(r.status!==0)throw Error(`${bin}: ${r.stderr?.slice(-1800)}`);}
// Capture startup varies with asset loading. Locate the red lower panel of
// the enlarged weapon front so every clip starts before its real reveal.
function revealStart(file){
 const width=250,height=160,frameBytes=width*height*3;
 const r=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-i',file,
  '-vf','fps=10,crop=250:160:560:530','-t','15','-f','rawvideo','-pix_fmt','rgb24','-'],
 {maxBuffer:25*1024*1024});
 if(r.status!==0)throw Error(`Cannot inspect card reveal: ${r.stderr?.toString().slice(-800)}`);
 for(let frame=0;frame<r.stdout.length/frameBytes;frame++){
  let red=0;const offset=frame*frameBytes;
  for(let px=offset;px<offset+frameBytes;px+=3){
   const R=r.stdout[px],G=r.stdout[px+1],B=r.stdout[px+2];
   if(R>80&&R>G*1.4&&R>B*1.3)red++;
  }
  if(red>3000)return frame/10;
 }
 throw Error(`The enlarged weapon card was not visible in ${file}`);
}
function wav(samples,sampleRate=48000){
 const pcm=Buffer.alloc(samples.length*2),head=Buffer.alloc(44);
 head.write('RIFF',0);head.writeUInt32LE(36+pcm.length,4);head.write('WAVEfmt ',8);
 head.writeUInt32LE(16,16);head.writeUInt16LE(1,20);head.writeUInt16LE(2,22);
 head.writeUInt32LE(sampleRate,24);head.writeUInt32LE(sampleRate*4,28);
 head.writeUInt16LE(4,32);head.writeUInt16LE(16,34);head.write('data',36);head.writeUInt32LE(pcm.length,40);
 for(let i=0;i<samples.length;i++)pcm.writeInt16LE(Math.round(Math.max(-.95,Math.min(.95,samples[i]))*32767),i*2);
 return Buffer.concat([head,pcm]);
}
function audioFor(slug,tier,targets,duration,combo){
 const rate=48000,mix=new Float32Array(Math.ceil(duration*rate)*2);
 const first=combo?'pressure-collision':slug,charge=first==='discard-cyclone'?.48:.24;
 const flight=first==='pressure-collision'?1.05:first==='discard-cyclone'?1.15:first==='air-spike'?.8:.9;
 // The battle clock waits 980 ms plus 520 ms for each revealed card. Its
 // Wind packet then spends its true compressor time before emission.
 const revealClock=.05,fire=revealClock+.98+(combo?2:1)*.52+charge;
 const cues=[{kind:first,phase:'charge',at:fire-charge},
  {kind:first,phase:'fire',at:fire},
  ...Array.from({length:combo?3:targets},(_,i)=>({kind:first,phase:'impact',at:fire+flight+i*.045,pan:i-1}))];
 if(combo){
  const secondFire=fire+flight+.85+.22+.24;
  cues.push({kind:slug,phase:'charge',at:secondFire-.24},{kind:slug,phase:'fire',at:secondFire},
   {kind:slug,phase:'impact',at:secondFire+.9});
 }
 for(const cue of cues){const plan=windWeaponSoundPlan(`wind-${cue.kind}_${cue.phase}_${tier}`);
  const sound=synthesizeWindAudio(plan,{sampleRate:rate}),start=Math.round(cue.at*rate);
  for(let i=0;i<sound.channels[0].length&&start+i<mix.length/2;i++){
   const gain=(cue.phase==='impact'?.95:1.3)*(targets>1&&cue.phase==='impact'?.7:1);
   mix[(start+i)*2]+=sound.channels[0][i]*gain*(cue.pan>0?.75:1);
   mix[(start+i)*2+1]+=sound.channels[1][i]*gain*(cue.pan<0?.75:1);
  }
 }
 return wav(mix,rate);
}
const assembled=[];
for(let i=0;i<cases.length;i++){
 const [name,slug,tier,targets]=cases[i],combo=slug==='recoil-wake',duration=combo?7:5;
 const raw=fs.readdirSync(source).find(file=>file.startsWith(`${String(i+1).padStart(2,'0')}-`)&&file.endsWith('.webm'));
 if(!raw)throw Error('Missing capture '+(i+1));
 const recording=path.join(source,raw),revealAt=revealStart(recording),trim=Math.max(.5,revealAt-.7);
 const label=`${i+1}/${cases.length}  ${name}  [${manifest.cards[i].texts.en.rarity}]`;
 const vf=`crop=575:1024:395:0,scale=648:1152:flags=lanczos,pad=720:1280:36:80:color=0x060e18,`+
  `drawtext=fontfile=${font}:text='${label}':fontcolor=white:fontsize=18:x=36:y=24,`+
  `drawtext=fontfile=${font}:text='VENTO  |  PROVA LOCALE':fontcolor=0x9ecbd9:fontsize=16:x=36:y=1247`;
 const silent=path.join(output,`${i+1}-silent.mp4`),audio=path.join(output,`${i+1}.wav`),clip=path.join(output,`${i+1}.mp4`);
 run('ffmpeg',['-hide_banner','-loglevel','error','-y','-ss',String(trim),'-t',String(duration),'-i',recording,'-vf',vf,
  '-r','30','-an','-c:v','libx264','-preset','veryfast','-crf','21','-pix_fmt','yuv420p',silent]);
 fs.writeFileSync(audio,audioFor(slug,tier,targets,duration,combo));
 run('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',silent,'-i',audio,'-c:v','copy','-c:a','aac',
  '-b:a','160k','-af','volume=6dB,alimiter=limit=0.88','-shortest',clip]);
 assembled.push(clip);
 console.log(`${i+1}/${cases.length} reveal at ${revealAt.toFixed(1)}s; clip begins at ${trim.toFixed(1)}s`);
}
const concat=path.join(output,'list.txt');fs.writeFileSync(concat,assembled.map(file=>`file '${file}'`).join('\n')+'\n');
const movie=path.join(output,'Vento_Effetti_Battaglia_Anteprima.mp4');
run('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',concat,'-c','copy','-movflags','+faststart',movie]);
console.log(movie);
