import fs from 'node:fs/promises';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';

const require=createRequire(import.meta.url);
const {chromium}=require('playwright-core');
const output=path.resolve('artifacts/strategy-second-review');
const raw=path.join(output,'raw');
await fs.mkdir(raw,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||
 execFileSync('sh',['-c','command -v google-chrome || command -v chromium-browser || command -v chromium'],
  {encoding:'utf8'}).trim(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const manifest=[];
const numbers=[11,12,14,21,22,23,24,25,26,27];
const expectedCards=[1,2,1,1,7,4,1,2,1,1];
try{
 for(const [index,number] of numbers.entries()){
  const id=`strategy-${String(number).padStart(2,'0')}`;
  const context=await browser.newContext({viewport:{width:900,height:1645},
   deviceScaleFactor:1,locale:'en-US',reducedMotion:'no-preference',
   recordVideo:{dir:raw,size:{width:900,height:1645}}});
  const started=Date.now();
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  const video=page.video();
  try{
   await page.goto(`http://127.0.0.1:5173/strategy-review.html?case=${number}&capture=1`,
    {waitUntil:'domcontentloaded',timeout:30000});
   await page.locator('[data-fleet-hand-index]').first().waitFor({timeout:30000});
   if(await page.locator('[data-fleet-hand-index]').count()!==7)
    throw Error('La mano ufficiale non ha sette carte');
   const chosen=page.locator('[data-fleet-hand-index="0"]');
   if(!await chosen.isEnabled())throw Error('Carta disabilitata '+id);
   const offset=Math.max(0,(Date.now()-started)/1000-.55);
   await chosen.click();
   await page.getByRole('button',{name:'ESEGUI',exact:true}).click();
   const effect=page.locator(`[data-strategy-effect="${id}"]`);
   await effect.waitFor({state:'visible',timeout:9000});
   await page.waitForTimeout(1950);
   const effectTitle=await effect.locator('.strategy-fx-active-text strong').innerText();
   const cardIds=await effect.locator('[data-strategy-moving-card]')
    .evaluateAll(cards=>cards.map(node=>node.dataset.strategyMovingCard));
   if(cardIds.length!==expectedCards[index])
    throw Error(`${id}: ${cardIds.length} carte animate invece di ${expectedCards[index]}`);
   const unloaded=await effect.locator('.strategy-fx-card-front img')
    .evaluateAll(images=>images.filter(img=>!img.complete||!img.naturalWidth).map(img=>img.src));
   if(unloaded.length)throw Error(`${id}: fronti non caricati: ${unloaded.join(', ')}`);
   await page.screenshot({path:path.join(output,`${id}.png`)});
   if(number===25){
    const returned=page.locator('[data-strategy-effect="strategy-25"][data-strategy-return="true"]');
    await returned.waitFor({state:'visible',timeout:15000});
    const returnedCards=await returned.locator('[data-strategy-moving-card]').count();
    if(returnedCards!==2)throw Error('Lo scambio non mostra il ritorno delle due Armi');
    await page.waitForTimeout(1550);
    await page.screenshot({path:path.join(output,id+'-return.png')});
   }else await page.waitForTimeout(2300);
   if(errors.length)throw Error('Errore JavaScript: '+errors.join('; '));
   await context.close();
   const source=await video.path();
   const clip=path.join(output,`${id}.mp4`);
   execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-ss',String(offset),
    '-i',source,'-t',number===25?'12.0':'5.0','-an','-c:v','libx264','-preset','veryfast','-crf','22',
    '-pix_fmt','yuv420p',clip]);
   manifest.push({number,id,title:effectTitle,clip,path:`${id}.png`,
    animatedCardIds:cardIds,observedEvent:true,returnObserved:number===25,consoleErrors:errors});
   console.log(`OK ${id}: evento reale e schermata ${effectTitle}`);
  }catch(error){
   await page.screenshot({path:path.join(output,`${id}-error.png`)}).catch(()=>{});
   await fs.writeFile(path.join(output,`${id}-error.txt`),
    String(error)+'\n'+errors.join('\n')+'\n'+(await page.locator('body').innerText().catch(()=>'')));
   await context.close();
   throw error;
  }
 }
 const list=manifest.map(item=>`file '${item.clip.replaceAll("'", "'\\''")}'`).join('\n')+'\n';
 await fs.writeFile(path.join(output,'clips.txt'),list);
 execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','concat','-safe','0',
  '-i',path.join(output,'clips.txt'),'-c','copy',path.join(output,'Secondo_Lotto_Effetti_Battaglia.mp4')]);
 await fs.writeFile(path.join(output,'results.json'),JSON.stringify(manifest,null,2));
}finally{await browser.close();}
