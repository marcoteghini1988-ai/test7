const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.QA_DIR||'/tmp/fulmine-meteo-qa';
const provalo=new URL(process.env.QA_URL||'http://127.0.0.1:4173/');provalo.searchParams.set('vista','citta');const url=provalo.href;
const old=process.env.OLD_WEATHER, rainOnly=process.env.RAIN_ONLY==='1';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',args:['--no-sandbox','--disable-webgl']});
 try{
 for(const [name,width,height,touch] of [['telefono',390,827,true],['fold',720,620,true],['desktop',1200,900,false]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
  await page.goto(url);await page.waitForFunction(()=>document.querySelector('#base').complete&&document.querySelector('#base').naturalWidth);
  assert.equal(await page.locator('#tempesta').isVisible(),false);
  if(rainOnly)assert.equal(await page.locator('#pioggia-vicina').isVisible(),false);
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
    const near=document.querySelector('#pioggia-vicina');
    if(near){
      near.style.setProperty('display','block','important');
      near.width=canvas.width;near.height=canvas.height;
      window.qaFront=near;window.qaFrontCtx=near.getContext('2d');window.qaForeground=ref.foreground;
      ref.foreground?.(qaFrontCtx,1.3,near.width,near.height);
    }
    const a=qaCtx.getImageData(0,200,canvas.width,canvas.height-210).data;
    const b=near?qaFrontCtx.getImageData(0,200,near.width,near.height-210).data:null;
    let visible=0;for(let i=3;i<a.length;i+=4){if((a[i]+(b?.[i]||0)*(1-a[i]/255))>18)visible++;}
    return visible;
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
  if(old){
   assert(metrics.dopo>metrics.prima*(rainOnly?1.5:2),'Aumento della pioggia troppo debole');
   if(rainOnly){assert(Math.abs(metrics.dopoBolt-metrics.primaBolt)<55,'Modificata la resa dei fulmini');}
   else assert(metrics.dopoBolt>metrics.primaBolt,'Fulmine non più marcato');
  }
  if(rainOnly){
   const vicino=await page.evaluate(()=>{
    qaForeground(qaFrontCtx,1.3,qaFront.width,qaFront.height);
    const a=qaFrontCtx.getImageData(0,0,qaFront.width,qaFront.height).data;
    qaForeground(qaFrontCtx,1.47,qaFront.width,qaFront.height);
    const b=qaFrontCtx.getImageData(0,0,qaFront.width,qaFront.height).data;
    let vis=0,diff=0;for(let i=3;i<a.length;i+=4){if(a[i]>25)vis++;if(Math.abs(a[i]-b[i])>18)diff++;}
    return {vis,diff,pointer:getComputedStyle(qaFront).pointerEvents,pixels:qaFront.width*qaFront.height};
   });
   assert(vicino.vis>250&&vicino.diff>450,'Pioggia vicina invisibile o statica');
   assert(vicino.vis<vicino.pixels*.06,'Pioggia vicina troppo coprente');
   assert.equal(vicino.pointer,'none');
   await page.locator('#apri-sfidanti').click();
   assert.equal(await page.locator('#registro-sfidanti[open] .riga-sfida').count(),9);
  }
  console.log(name,metrics);await page.close();
 }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
