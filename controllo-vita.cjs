const {chromium}=require(process.env.PLAYWRIGHT || 'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.QA_DIR||'/tmp/fulmine-vita';
const url=process.env.QA_URL||'http://127.0.0.1:4173/';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium', args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:390,height:827},deviceScaleFactor:1});
 const errors=[];page.on('pageerror',err=>errors.push(err.message));
 // Observe the actual audio rendered at the destination, not a fake sound object.
 await page.addInitScript(()=>{
   const Native=AudioContext; let analyzer, graph;
   window.AudioContext=class extends Native{constructor(...a){super(...a);graph=this;analyzer=this.createAnalyser();}};
   const original=AudioNode.prototype.connect;
   AudioNode.prototype.connect=function(node,...a){
     const result=original.call(this,node,...a);
     if(graph && this.context===graph && node===graph.destination)original.call(this,analyzer);
     return result;
   };
   window.readMix=()=>{if(!analyzer)return 0; const f=new Float32Array(analyzer.fftSize);analyzer.getFloatTimeDomainData(f);return Math.sqrt(f.reduce((v,s)=>v+s*s,0)/f.length);};
   window.eventiVita=[];
   document.addEventListener('DOMContentLoaded',()=>{
    for(const n of ['fulmine:meteo','fulmine:edificio'])document.querySelector('#app').addEventListener(n,e=>eventiVita.push(e.detail));
   });
 });
 await page.goto(url);await page.locator('#meteo').waitFor();
 const audio=page.getByRole('button',{name:'Suoni della città'});
 assert.equal(await audio.getAttribute('aria-pressed'),'false');assert.equal(await page.evaluate(()=>readMix()),0);
 assert.equal(await page.locator('.finiture').count(),6);
 const cloud=()=>page.locator('.nuvola').first().evaluate(x=>getComputedStyle(x).transform);
 const water=()=>page.locator('#scorre-acqua').evaluate(x=>getComputedStyle(x).strokeDashoffset);
 const [c,w]=await Promise.all([cloud(),water()]);
 await page.waitForTimeout(320);
 assert.notEqual(await cloud(),c);assert.notEqual(await water(),w);
 await audio.click();await page.waitForFunction(()=>readMix()>.0002);assert.equal(await audio.getAttribute('aria-pressed'),'true');
 await page.screenshot({path:out+'/01-citta.jpg',quality:92});
 await page.waitForFunction(()=>document.querySelector('#fulmini').classList.contains('lampo')&&Number(getComputedStyle(document.querySelector('#fulmini')).opacity)>.6);
 await page.locator('#fulmini').evaluate(e=>{e.style.animation='none';e.style.opacity='.94';});
 await page.screenshot({path:out+'/02-scarica.jpg',quality:92});
 assert((await page.evaluate(()=>eventiVita)).some(e=>e.tipo==='tuono'));
 const box=await page.locator('#e-torre').boundingBox();
 await page.mouse.click(box.x+box.width*.50,box.y+box.height*.57);
 assert((await page.evaluate(()=>eventiVita)).some(e=>e.edificio==='torre'));
 await page.waitForTimeout(300);await page.screenshot({path:out+'/03-torre.jpg',quality:92});
 await audio.click();assert.equal(await audio.getAttribute('aria-pressed'),'false');
 await page.waitForFunction(()=>readMix()<.00002);
 assert.deepEqual(errors,[]);
 await page.emulateMedia({reducedMotion:'reduce'});await page.reload();
 assert.equal(await page.locator('.nuvola').first().evaluate(x=>getComputedStyle(x).animationName),'none');
 assert.equal(await page.locator('#scorre-acqua').evaluate(x=>getComputedStyle(x).animationName),'none');
 assert.equal(await page.locator('#fulmini').isVisible(),false);
 console.log('Movimento di nuvole e acqua, scarica visibile, audio attivabile e muto, suono edificio, moto ridotto: OK');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
