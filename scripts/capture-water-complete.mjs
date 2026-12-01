import fs from 'node:fs/promises';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {WATER_COMPLETION_VARIANTS,waterWeaponEffectProfile} from '../src/waterWeaponSpec.js';

const {chromium}=createRequire(import.meta.url)('playwright-core');
const out=path.resolve('artifacts/water-complete-review');
const fps=24;
const cases=WATER_COMPLETION_VARIANTS.flatMap(card=>card.key==='isobar-rare'?
 [{card,turn:1},{card,turn:2}]:[{card,turn:1}]);
const keyOf=({card,turn})=>card.key+(turn===2?'-second-turn':'');
const url=process.env.WATER_REVIEW_URL||'http://127.0.0.1:5173/water-review.html';

// Collect the buffers that the game's sound bus actually starts, with their
// real pitch, level, pan and game-clock timestamps. The frame export may run
// slower than an actual match; replay the same cues on the video timeline.
function observeGameAudio(){
 localStorage.setItem('eclissi_muted_bgm','true');localStorage.setItem('eclissi_muted_sfx','false');
 const links=new WeakMap(),cues=[];
 const connect=AudioNode.prototype.connect,start=AudioBufferSourceNode.prototype.start;
 AudioNode.prototype.connect=function(destination,...args){
  const result=connect.call(this,destination,...args);links.set(this,destination);return result;
 };
 AudioBufferSourceNode.prototype.start=function(...args){
  if(this.buffer&&this.context instanceof AudioContext&&window.recordingStart!==undefined){
   let gain=1,pan=0,limiter=null;
   for(let node=links.get(this);node;node=links.get(node)){
    if(node instanceof GainNode)gain*=node.gain.value;
    if(node instanceof StereoPannerNode)pan=node.pan.value;
    if(node instanceof DynamicsCompressorNode){limiter=Object.fromEntries(['threshold','knee','ratio','attack','release'].map(k=>[k,node[k].value]));break;}
   }
   cues.push({t:(performance.now()-window.recordingStart)/1000+Math.max(0,(args[0]||0)-this.context.currentTime),buffer:this.buffer,rate:this.playbackRate.value,gain,pan,limiter});
  }
  return start.apply(this,args);
 };
 window.renderGameAudio=async seconds=>{
  const sampleRate=48000,ctx=new OfflineAudioContext(2,Math.ceil(seconds*sampleRate),sampleRate),master=ctx.createDynamicsCompressor();
  const settings=cues.find(c=>c.limiter)?.limiter;
  if(settings)for(const [name,value] of Object.entries(settings))master[name].value=value;
  master.connect(ctx.destination);
  for(const cue of cues){
   const source=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner();
   source.buffer=cue.buffer;source.playbackRate.value=cue.rate;gain.gain.value=cue.gain;pan.pan.value=cue.pan;
   source.connect(gain);gain.connect(pan);pan.connect(master);source.start(cue.t);
  }
  const rendered=await ctx.startRendering(),left=rendered.getChannelData(0),right=rendered.getChannelData(1);
  const pcm=new Int16Array(left.length*2);let peak=0;
  for(let i=0;i<left.length;i++){pcm[2*i]=Math.round(32767*Math.max(-1,Math.min(1,left[i])));pcm[2*i+1]=Math.round(32767*Math.max(-1,Math.min(1,right[i])));peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]));}
  const bytes=new Uint8Array(pcm.buffer);let binary='';
  for(let i=0;i<bytes.length;i+=16000)binary+=String.fromCharCode(...bytes.subarray(i,i+16000));
  return {data:btoa(binary),peak,sampleRate,cues:cues.map(({t,rate,gain,pan})=>({t,rate,gain,pan}))};
 };
}

// Use the original CSS animations and the game's own requestAnimationFrame
// handlers. Drive them from one clock so slow video encoders cannot drop a hit.
function inspectFrame(){
 const now=performance.now();window.frameAnimations??=new WeakMap();
 for(const a of document.getAnimations()){
  let first=window.frameAnimations.get(a);
  if(first===undefined){first=now;a.pause();window.frameAnimations.set(a,first);}
  a.currentTime=now-first;
 }
 const host=document.querySelector('.weapon-cinema[data-presentation]');
 const phase=host?.dataset.phase,canvas=host?.querySelector('.weapon-cinema-air');let ink=0;
 if(canvas&&['flight','contact'].includes(phase)){
  window.inkSample??=Object.assign(document.createElement('canvas'),{width:90,height:160});
  const sample=window.inkSample.getContext('2d',{willReadFrequently:true});sample.clearRect(0,0,90,160);sample.drawImage(canvas,0,0,90,160);
  const pixels=sample.getImageData(0,0,90,160).data;for(let i=3;i<pixels.length;i+=4)if(pixels[i]>15)ink++;
 }
 return {phase,kind:host?.dataset.activeWeapon,ink,
  reveal:[...document.querySelectorAll('img.maglio-card-reveal')].filter(i=>Number(getComputedStyle(i).opacity)>.8).map(i=>i.getAttribute('src')),
  reactions:[...document.querySelectorAll('[data-weapon-motion]')].map(e=>e.dataset.weaponMotion),
  shots:[...document.querySelectorAll('.maglio-shot')].map(e=>({...e.dataset}))};
}

async function selectValue(page,label,value){
 await page.getByLabel(label).evaluate((element,value)=>{element.value=value;element.dispatchEvent(new Event('change',{bubbles:true}));},value);
 await page.clock.runFor(64);
}
async function record(browser,scenario){
 const {card,turn}=scenario,key=keyOf(scenario),dir=path.join(out,'frames',key);
 const context=await browser.newContext({viewport:{width:684,height:1216},deviceScaleFactor:1,reducedMotion:'no-preference',locale:'en-US'});
 await context.addInitScript(observeGameAudio);const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(String(e)));
 try{
  await fs.mkdir(dir,{recursive:true});
  const time=new Date();await page.clock.install({time});await page.clock.pauseAt(new Date(Number(time)+1000));
  await page.goto(url,{waitUntil:'networkidle',timeout:60000});
  await selectValue(page,'Arma Acqua',card.kind);await selectValue(page,'Rarità Acqua',card.id);
  if(turn===2)await selectValue(page,'Turno Isobarico','2');
  await page.addStyleTag({content:'aside:has([aria-label="Arma Acqua"]){display:none!important}'});
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.src).map(i=>i.decode().catch(()=>{})));});
  const missing=await page.locator('.f3d-approved-layout img').evaluateAll(nodes=>nodes.filter(i=>i.src&&!i.naturalWidth).map(i=>i.src));
  if(missing.length)throw Error('Missing arena art: '+missing.join(', '));
  const hand=page.locator('[data-fleet-hand-index="0"]'),face='/water-review/'+card.key+'.jpg';
  if(turn===1&&await hand.locator('img').first().getAttribute('src')!==face)throw Error('Unexpected artwork in hand: '+key);
  if(turn===1&&!await hand.isEnabled())throw Error('Hand card unavailable: '+key);
  await page.evaluate(()=>{window.dispatchEvent(new Event('click'));window.recordingStart=performance.now();});
  const bothSides=key==='ram-legendary';
  const observations={flight:0,contact:0,reveal:0,reactions:0,shots:[]};
  let opponentStart=null,opponentShot=null,opponentContact=0,end=bothSides?13500:6500;
  const kind=waterWeaponEffectProfile(card.id).kind;
  let frames=0,elapsed=0;
  while(elapsed<end){
   if(turn===1&&frames===9)await hand.evaluate(el=>el.click());
   if(frames===21){const execute=page.getByRole('button',{name:'ESEGUI',exact:true});if(!await execute.isEnabled())throw Error('Turn unavailable: '+key);await execute.evaluate(el=>el.click());}
   const v=await page.evaluate(inspectFrame);
   if(v.kind===kind&&['flight','contact'].includes(v.phase)&&v.ink>1)observations[v.phase]++;
   if(v.reveal.includes(face))observations.reveal++;
   if(v.reactions.includes(kind))observations.reactions++;
   const shots=v.shots.filter(s=>s.shooter==='A'&&s.weaponKind===kind&&Number(s.stage)===turn);
   if(shots.length>observations.shots.length){
    observations.shots=shots;
    if(!bothSides)end=875+Math.max(...shots.map(s=>Number(s.impactAtMs)))+1300;
   }
   if(bothSides){
    const enemy=v.shots.find(s=>s.shooter==='B'&&s.weaponKind===kind);
    if(enemy&&opponentStart===null){
     opponentStart=elapsed;opponentShot=enemy;
     end=elapsed+Number(enemy.impactAtMs)+1300;
    }
    if(enemy&&v.phase==='contact'&&v.ink>1&&v.reactions.includes(kind))opponentContact++;
   }
   await page.screenshot({path:path.join(dir,String(frames).padStart(4,'0')+'.jpg'),type:'jpeg',quality:86,animations:'allow',timeout:15000});
   const next=Math.round(++frames*1000/fps);await page.clock.runFor(next-elapsed);elapsed=next;
  }
  const audio=await page.evaluate(seconds=>window.renderGameAudio(seconds),frames/fps);
  if(errors.length||!observations.shots.length||!observations.shots.every(s=>Number(s.actualDamage)>0)||observations.flight<3||observations.contact<2||!observations.reactions||(turn===1&&!observations.reveal)||audio.cues.length<3||audio.peak<.001)
   throw Error('Incomplete battle evidence '+key+' '+JSON.stringify({observations,cues:audio.cues.length,peak:audio.peak,errors}));
  if(bothSides&&(!opponentContact||opponentShot?.originEdge!=='opponent-launch-band'||!(Number(opponentShot.actualDamage)>0)))throw Error('Enemy return shot missing: '+key);
  const pcm=path.join(dir,'sound.pcm');await fs.writeFile(pcm,Buffer.from(audio.data,'base64'));
  const title=card.nameEnProposed,rarity=card.rarity+(turn===2?'  ·  Turno 2':'');
  const color={Rara:'0xe3bd8d',Epica:'0xd4e3ef',Leggendaria:'0xffdc92'}[card.rarity];
  const font='font=DejaVu Sans',filter=`pad=720:1280:18:64:color=0x0b1621,drawtext=${font}:text='${title}':fontsize=29:fontcolor=white:x=20:y=16,drawtext=${font}:text='${rarity}':fontsize=22:fontcolor=${color}:x=w-tw-20:y=22`;
  execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-framerate',String(fps),'-i',path.join(dir,'%04d.jpg'),'-f','s16le','-ar',String(audio.sampleRate),'-ac','2','-i',pcm,'-frames:v',String(frames),'-vf',filter,'-c:v','libx264','-preset','veryfast','-threads','2','-crf','21','-profile:v','main','-level','3.1','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-movflags','+faststart',path.join(out,key+'.mp4')]);
  const result={key,id:card.id,kind,turn,frames,seconds:frames/fps,observations,opponentStart,opponentShot,opponentContact,audioCues:audio.cues,errors};
  await fs.writeFile(path.join(out,key+'.json'),JSON.stringify(result,null,2));
  console.log(key,JSON.stringify({frames,flight:observations.flight,contact:observations.contact,reveal:observations.reveal,damage:observations.shots.map(s=>s.actualDamage)}));
 }catch(error){await page.screenshot({path:path.join(out,key+'-error.jpg'),type:'jpeg',timeout:4000}).catch(()=>{});throw error;}
 finally{await context.close();}
}
async function assemble(){
 const results=await Promise.all(cases.map(s=>fs.readFile(path.join(out,keyOf(s)+'.json'),'utf8').then(JSON.parse)));
 const lines=results.map(r=>`file '${r.key}.mp4'`).join('\n')+'\n';await fs.writeFile(path.join(out,'clips.txt'),lines);
 // Keep one continuous audio track so encoder priming never shifts a later hit.
 const pcm=await Promise.all(results.map(r=>fs.readFile(path.join(out,'frames',r.key,'sound.pcm'))));
 const fullAudio=path.join(out,'match.pcm');await fs.writeFile(fullAudio,Buffer.concat(pcm));
 const chapters=[];let totalFrames=0;
 for(const [i,r] of results.entries()){
  const start=Math.round(totalFrames*1000/fps);totalFrames+=r.frames;
  const end=Math.round(totalFrames*1000/fps),card=cases[i].card;
  const label=card.nameEnProposed+' · '+card.rarity+(r.turn===2?' · Turno 2':'');
  const enemyStart=r.opponentStart==null?end:start+r.opponentStart;
  chapters.push(`[CHAPTER]\nTIMEBASE=1/1000\nSTART=${start}\nEND=${enemyStart}\ntitle=${label}`);
  if(enemyStart<end)chapters.push(`[CHAPTER]\nTIMEBASE=1/1000\nSTART=${enemyStart}\nEND=${end}\ntitle=${label} · Avversario`);
 }
 const metadata=path.join(out,'chapters.txt');await fs.writeFile(metadata,';FFMETADATA1\n'+chapters.join('\n')+'\n');
 execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','concat','-safe','1','-i',path.join(out,'clips.txt'),
  '-f','s16le','-ar','48000','-ac','2','-i',fullAudio,'-f','ffmetadata','-i',metadata,'-map','0:v:0','-map','1:a:0','-map_metadata','2','-map_chapters','2',
  '-vf',`setpts=N/(${fps}*TB),scale=in_range=full:out_range=tv,format=yuv420p`,'-r',String(fps),'-c:v','libx264','-preset','veryfast','-threads','3','-crf','19',
  '-profile:v','main','-level','3.1','-color_range','tv','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-c:a','aac','-b:a','128k',
  '-movflags','+faststart',path.join(out,'Acqua_13_Evoluzioni_Battaglia.mp4')]);
 await fs.writeFile(path.join(out,'results.json'),JSON.stringify(results,null,2));
}
await fs.mkdir(out,{recursive:true});
const selected=process.argv.slice(2);
if(selected[0]==='--assemble')await assemble();
else{
 const chrome=process.env.CHROME_BIN||execFileSync('sh',['-c','command -v google-chrome || command -v chromium-browser || command -v chromium'],{encoding:'utf8'}).trim();
 const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 try{for(const scenario of cases)if(!selected.length||selected.includes(keyOf(scenario)))await record(browser,scenario);}finally{await browser.close();}
 if(!selected.length)await assemble();
}
