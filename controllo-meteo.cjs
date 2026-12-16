const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.QA_DIR||'/tmp/fulmine-meteo-qa';
const url=process.env.QA_URL||'http://127.0.0.1:4173/';
const old=process.env.OLD_WEATHER;
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',args:['--no-sandbox','--disable-webgl']});
 try{
 for(const [name,width,height] of [['telefono',390,827],['desktop',1200,900]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'});
  await page.goto(url);await page.waitForFunction(()=>document.querySelector('#base').complete&&document.querySelector('#base').naturalWidth);
  assert.equal(await page.locator('#tempesta').isVisible(),false);
  if(old)await page.addScriptTag({content:'window.FulmineMeteoNuovo=window.FulmineTempesta;\n'+fs.readFileSync(old,'utf8')});
  const metrics={};
  for(const key of old?['prima','dopo']:['dopo']){
   metrics[key]=await page.evaluate(key=>{
    const ref=key==='prima'?window.FulmineTempesta:(window.FulmineMeteoNuovo||window.FulmineTempesta);
    const canvas=document.querySelector('#tempesta'),root=document.querySelector('#stage'),r=root.getBoundingClientRect();
    canvas.style.setProperty('display','block','important');
    canvas.width=Math.round(r.width);canvas.height=Math.round(r.height);
    window.qaCanvas=canvas;window.qaCtx=canvas.getContext('2d');window.qaOwner=document.createElement('span');window.qaDraw=ref.draw;
    window.events=0;qaOwner.addEventListener('fulmine:meteo',()=>window.events++);
    ref.draw(qaCtx,1.3,canvas.width,canvas.height,qaOwner);
    return [...qaCtx.getImageData(0,200,canvas.width,canvas.height-210).data].reduce((a,v,i)=>a+(i%4===3&&v>12),0);
   },key);
   await page.screenshot({path:out+'/'+name+'-'+key+'-pioggia.jpg',quality:92});
   const bolt=await page.evaluate(()=>{
    qaDraw(qaCtx,2.30,qaCanvas.width,qaCanvas.height,qaOwner);
    qaDraw(qaCtx,2.42,qaCanvas.width,qaCanvas.height,qaOwner);
    const {data}=qaCtx.getImageData(0,0,qaCanvas.width,112);
    return [...data].reduce((a,v,i)=>a+(i%4===3&&v>170&&data[i-1]>220),0);
   });
   await page.screenshot({path:out+'/'+name+'-'+key+'-fulmine.jpg',quality:92});
   const events=await page.evaluate(()=>{
    const trace=[];
    for(const t of [2.62,3.8,7.0,9.95,11.3,12.5]){
     qaDraw(qaCtx,t,qaCanvas.width,qaCanvas.height,qaOwner);trace.push(events);
    }return trace;
   });
   assert.deepEqual(events.slice(0,4),[1,1,1,1],'nessuna sequenza ravvicinata di lampi');
   metrics[key+'Bolt']=bolt;
  }
  if(old){assert(metrics.dopo>metrics.prima*2,'Aumento della pioggia troppo debole');assert(metrics.dopoBolt>metrics.primaBolt,'Fulmine non più marcato');}
  console.log(name,metrics);await page.close();
 }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
