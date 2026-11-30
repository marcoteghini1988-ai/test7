import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {FAN_FRAGMENT_VARIANTS} from '../src/fanFragmentSpec.js';
const output=path.resolve('docs/collaudi/fan-fragment-2026-11-30');await fs.mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const began=Date.now(),context=await browser.newContext({viewport:{width:900,height:1600},recordVideo:{dir:path.join(output,'raw-video'),size:{width:900,height:1600}}});
await context.addInitScript(()=>{
 const connect=AudioNode.prototype.connect;
 AudioNode.prototype.connect=function(destination,...args){
  const result=connect.call(this,destination,...args);
  if(destination instanceof AudioDestinationNode){const ctx=this.context;
   if(!ctx.__fanCapture){ctx.__fanCapture=ctx.createMediaStreamDestination();const chunks=[],recorder=new MediaRecorder(ctx.__fanCapture.stream,{mimeType:'audio/webm;codecs=opus'});window.__fanAudioStart=Date.now();window.__fanAudioFinished=new Promise(resolve=>{recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};recorder.onstop=async()=>{const bytes=new Uint8Array(await new Blob(chunks).arrayBuffer());let text='';for(let i=0;i<bytes.length;i+=16384)text+=String.fromCharCode(...bytes.subarray(i,i+16384));resolve(btoa(text));};});window.__fanAudioRecorder=recorder;recorder.start(250);}
   connect.call(this,ctx.__fanCapture);
  }
  return result;
 };
});
const page=await context.newPage(),errors=[],cases=[];page.on('pageerror',e=>errors.push(String(e)));
try{
 await page.goto('http://127.0.0.1:5173/.maglio-review.html',{waitUntil:'networkidle'});
 await page.getByLabel('Carta Arma',{exact:true}).selectOption(FAN_FRAGMENT_VARIANTS[0].id);
 await page.locator('.f3d-approved-layout').waitFor();
 await page.evaluate(()=>{
  window.__fanObservations=[];window.__fanCase='';
  const sample=()=>{const phase=document.querySelector('.weapon-cinema')?.dataset.phase;if(!phase||phase==='waiting')return;const shots=[...document.querySelectorAll('.maglio-shot')].map(n=>({...n.dataset}));if(!shots.length)return;const key=window.__fanCase+':'+shots[0].shooter+':'+phase;if(window.__fanObservations.some(o=>o.key===key))return;window.__fanObservations.push({key,scenario:window.__fanCase,phase,shots,discard:[...document.querySelectorAll('[data-weapon-discard=counted]')].map(n=>({...n.dataset}))});};
  new MutationObserver(sample).observe(document.body,{subtree:true,attributes:true,childList:true});
 });
 await page.addStyleTag({content:'.maglio-review-controls{display:none!important}.maglio-review-host{height:100vh!important;flex:none!important}'});
 for(const c of FAN_FRAGMENT_VARIANTS){
  console.log('Capturing official battle',c.key);
  await page.getByLabel('Carta Arma',{exact:true}).selectOption(c.id,{force:true});
  await page.getByLabel('Enemy support count',{exact:true}).selectOption('2',{force:true});
  if(c.kind==='fragment'){
   await page.getByLabel('Own discarded Strategies',{exact:true}).selectOption(c.tier===2?'2':'8',{force:true});
   await page.getByLabel('Fire Energy in discard',{exact:true}).selectOption(c.tier===2?'common':'legendary',{force:true});
  }
  await page.waitForTimeout(350);await page.evaluate(key=>{window.__fanCase=key;},c.key);
  const enemy=page.locator('[data-fleet-side="B"] .live-escort').first();await enemy.click({force:true});
  await page.locator('[data-fleet-hand-index="0"]').click({force:true});
  await page.getByRole('button',{name:'ESEGUI',exact:true}).click({force:true});
  await page.waitForFunction(key=>window.__fanObservations.some(o=>o.scenario===key&&o.shots[0]?.shooter==='A'&&['contact','shield-contact'].includes(o.phase)),c.key,{timeout:20000});
  const a=await page.evaluate(key=>window.__fanObservations.find(o=>o.scenario===key&&o.shots[0]?.shooter==='A'&&['contact','shield-contact'].includes(o.phase)).shots,c.key);
  if(!a.some(s=>s.shooter==='A'&&Number(s.actualDamage)>0))throw Error('Missing actual player damage: '+c.key);
  await page.screenshot({path:path.join(output,c.key+'-battle.png'),timeout:15000}).catch(e=>console.warn('Optional still frame:',e.message));
  await page.waitForFunction(key=>window.__fanObservations.some(o=>o.scenario===key&&o.shots[0]?.shooter==='B'&&['contact','shield-contact'].includes(o.phase)),c.key,{timeout:22000});
  const b=await page.evaluate(key=>window.__fanObservations.find(o=>o.scenario===key&&o.shots[0]?.shooter==='B'&&['contact','shield-contact'].includes(o.phase)).shots,c.key);
  cases.push({key:c.key,player:a,opponent:b});
 }
 const epic=FAN_FRAGMENT_VARIANTS.find(c=>c.kind==='fragment');
 await page.getByLabel('Carta Arma',{exact:true}).selectOption(epic.id,{force:true});
 await page.getByLabel('Enemy support count',{exact:true}).selectOption('2',{force:true});
 await page.getByLabel('Fan Fragment Defense',{exact:true}).evaluate(el=>el.click());
 await page.evaluate(()=>{window.__fanCase='defense';});
 await page.locator('[data-fleet-side="B"] .live-escort').first().click({force:true});
 await page.locator('[data-fleet-hand-index="0"]').click({force:true});await page.getByRole('button',{name:'ESEGUI',exact:true}).click({force:true});
 await page.waitForFunction(()=>window.__fanObservations.some(o=>o.scenario==='defense'&&o.phase==='shield-contact'),null,{timeout:22000});
 await page.screenshot({path:path.join(output,'fragment-defense.png'),timeout:15000}).catch(e=>console.warn(e.message));
 const defense=await page.evaluate(()=>window.__fanObservations.find(o=>o.scenario==='defense'&&o.phase==='shield-contact').shots.filter(s=>s.defenseBlocked==='true'));
 if(!defense.length||defense.some(s=>Number(s.actualDamage)!==0))throw Error('Defense contact is inconsistent');
 if(errors.length)throw Error(errors.join('\n'));
 const audio=await page.evaluate(async()=>{if(!window.__fanAudioRecorder)throw Error('Game audio was not captured');window.__fanAudioRecorder.stop();return {base64:await window.__fanAudioFinished,start:window.__fanAudioStart};});
 await fs.writeFile(path.join(output,'game-audio.webm'),Buffer.from(audio.base64,'base64'));
 const observations=await page.evaluate(()=>window.__fanObservations);
 const video=page.video();await context.close();const videoPath=await video.path();
 const movie=path.join(output,'Fan_Fragment_Official_Battle.mp4');
 const ffmpeg=spawnSync('ffmpeg',['-y','-i',videoPath,'-i',path.join(output,'game-audio.webm'),'-filter_complex','[1:a]adelay='+Math.max(0,audio.start-began)+'|'+Math.max(0,audio.start-began)+'[a]','-map','0:v','-map','[a]','-c:v','libx264','-preset','veryfast','-crf','25','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-movflags','+faststart',movie],{encoding:'utf8'});
 if(ffmpeg.status!==0)throw Error(ffmpeg.stderr);
 const report={observations,date:'2026-11-30',sourceCommit:process.env.GITHUB_SHA||null,component:'OfficialFleetBattle3D',realEngine:true,realBrowserAudio:true,syntheticDamage:false,cases,defense,errors:[],video:path.basename(movie)};
 await fs.writeFile(path.join(output,'browser-review.json'),JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify({passed:true,cases:cases.length,defenseContacts:defense.length,video:movie}));
}catch(e){await page.screenshot({path:path.join(output,'capture-failure.png')}).catch(()=>{});await fs.writeFile(path.join(output,'failure.txt'),String(e)+'\n'+(await page.locator('body').innerText()).slice(-12000));throw e;}finally{await browser.close();}
