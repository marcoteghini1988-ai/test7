import fs from 'node:fs/promises';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {WATER_COMPLETION_VARIANTS,waterWeaponEffectProfile} from '../src/waterWeaponSpec.js';
import {synthesizeWaterAudio,waterWeaponSoundPlan} from '../src/waterWeaponAudio.js';

const require=createRequire(import.meta.url),{chromium}=require('playwright-core');
const output=path.resolve('artifacts/water-complete-review'),raw=path.join(output,'raw');
await fs.mkdir(raw,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||
 execFileSync('sh',['-c','command -v google-chrome || command -v chromium-browser || command -v chromium'],
 {encoding:'utf8'}).trim(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const manifest=[];
function saveWav(pcm){
 const count=pcm.channels[0].length,buffer=Buffer.alloc(44+count*4);
 buffer.write('RIFF',0);buffer.writeUInt32LE(buffer.length-8,4);buffer.write('WAVEfmt ',8);
 buffer.writeUInt32LE(16,16);buffer.writeUInt16LE(1,20);buffer.writeUInt16LE(2,22);
 buffer.writeUInt32LE(pcm.sampleRate,24);buffer.writeUInt32LE(pcm.sampleRate*4,28);
 buffer.writeUInt16LE(4,32);buffer.writeUInt16LE(16,34);buffer.write('data',36);buffer.writeUInt32LE(count*4,40);
 for(let i=0;i<count;i++)for(let ch=0;ch<2;ch++){
  const sample=Math.max(-1,Math.min(1,pcm.channels[ch][i]));
  buffer.writeInt16LE(Math.round(sample*(sample<0?32768:32767)),44+(i*2+ch)*2);
 }
 return buffer;
}
const cases=[...WATER_COMPLETION_VARIANTS.map(c=>({card:c,stage:1})),
 {card:WATER_COMPLETION_VARIANTS.find(c=>c.kind==='isobar'&&c.rarity==='Rara'),stage:2}];
try{
 for(const {card:c,stage}of cases){
  const key=c.key+(stage===2?'-second-turn':'');
  const context=await browser.newContext({viewport:{width:900,height:1645},deviceScaleFactor:1,
   locale:'en-US',reducedMotion:'no-preference',recordVideo:{dir:raw,size:{width:900,height:1645}}});
  const page=await context.newPage(),video=page.video(),errors=[];const started=Date.now();
  page.on('pageerror',error=>errors.push(String(error)));
  try{
   await page.goto('http://127.0.0.1:5173/water-review.html',{waitUntil:'domcontentloaded',timeout:30000});
   await page.getByLabel('Arma Acqua').selectOption(c.kind);
   await page.getByLabel('Rarità Acqua').selectOption(c.id);
   if(stage===2)await page.getByLabel('Turno Isobarico').selectOption('2');
   const face=page.locator(`aside img[src="/water-review/${c.key}.jpg"]`);
   await face.waitFor({timeout:30000});
   if(!await face.evaluate(node=>node.complete&&node.naturalWidth>0))throw Error('Card face not loaded: '+key);
   const card=page.locator('[data-fleet-hand-index="0"]');
   await card.waitFor({timeout:30000});
   if(!await card.isEnabled())throw Error('Card disabled: '+key);
   const actualFace=await card.locator('img').first().getAttribute('src');
   if(stage===1&&actualFace!==`/water-review/${c.key}.jpg`)throw Error('Wrong active hand face: '+actualFace);
   const offset=Math.max(0,(Date.now()-started)/1000-.3);
   await card.click();
   await page.getByRole('button',{name:'ESEGUI',exact:true}).click();
   const kind=waterWeaponEffectProfile(c.id).kind;
   const shot=page.locator(`.maglio-shot[data-weapon-kind="${kind}"]`).first();
   await shot.waitFor({timeout:12000});
   const origin=await shot.getAttribute('data-origin-edge');
   const impact=Number(await shot.getAttribute('data-actual-damage'));
   if(!origin||!(impact>0))throw Error('No physical Water shot: '+key+' '+origin+' '+impact);
   if(stage===1){
    const reveal=page.locator('.maglio-card-reveal').first();
    await reveal.waitFor({timeout:3000});
    if(await reveal.getAttribute('src')!==`/water-review/${c.key}.jpg`)
     throw Error('Wrong revealed card: '+key);
   }
   await page.waitForTimeout(5100);
   if(errors.length)throw Error('Page errors: '+errors.join('; '));
   await page.screenshot({path:path.join(output,key+'.png')});
   await context.close();
   const source=await video.path(),profile=waterWeaponEffectProfile(c.id);
   const fire=waterWeaponSoundPlan(profile.sound.fire),hit=waterWeaponSoundPlan(profile.sound.impact);
   const firePath=path.join(raw,key+'-fire.wav'),hitPath=path.join(raw,key+'-impact.wav');
   await fs.writeFile(firePath,saveWav(synthesizeWaterAudio(fire)));
   await fs.writeFile(hitPath,saveWav(synthesizeWaterAudio(hit)));
   const clip=path.join(output,key+'.mp4');
   execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-ss',String(offset),'-i',source,
    '-itsoffset','1.50','-i',firePath,'-itsoffset',String(1.5+profile.flightMs/1000),'-i',hitPath,
    '-filter_complex','[1:a][2:a]amix=inputs=2:duration=longest:dropout_transition=0,volume=1.8[a]',
    '-map','0:v:0','-map','[a]','-t','5.2','-vf','scale=540:960:force_original_aspect_ratio=decrease,pad=540:960:(ow-iw)/2:(oh-ih)/2',
    '-c:v','libx264','-preset','veryfast','-crf','25','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k',clip]);
   manifest.push({key,id:c.id,kind,stage,actualDamage:impact,originEdge:origin,
    face:stage===1?actualFace:null,audio:'same synthesized Water PCM cues as live battle renderer',errors});
   console.log('Verified actual battle: '+key+' '+kind+' '+impact+' HP');
  }catch(error){
   await page.screenshot({path:path.join(output,key+'-error.png')}).catch(()=>{});
   await fs.writeFile(path.join(output,key+'-error.txt'),String(error)+'\n'+errors.join('\n')+'\n'+
    (await page.locator('body').innerText().catch(()=>'')));
   await context.close();throw error;
  }
 }
 const list=manifest.map(item=>`file '${path.join(output,item.key+'.mp4').replaceAll("'","'\\''")}'`).join('\n')+'\n';
 await fs.writeFile(path.join(output,'clips.txt'),list);
 execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','concat','-safe','0',
  '-i',path.join(output,'clips.txt'),'-c','copy',path.join(output,'Acqua_13_Evoluzioni_Battaglia_Ufficiale.mp4')]);
 await fs.writeFile(path.join(output,'results.json'),JSON.stringify(manifest,null,2));
}finally{await browser.close();}
