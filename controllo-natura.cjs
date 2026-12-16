const {chromium}=require(process.env.PLAYWRIGHT || 'playwright');
const {PNG}=require(process.env.PNGJS || 'pngjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.QA_DIR||'/tmp/fulmine-natura';
const url=process.env.QA_URL||'http://127.0.0.1:4173/';
fs.mkdirSync(out,{recursive:true});
function difference(a,b,[x,y,w,h]){
 let sum=0,changed=0,n=0;
 for(let j=Math.floor(y*a.height);j<Math.floor((y+h)*a.height);j++){
  for(let i=Math.floor(x*a.width);i<Math.floor((x+w)*a.width);i++){
   const k=(j*a.width+i)*4;
   const d=(Math.abs(a.data[k]-b.data[k])+Math.abs(a.data[k+1]-b.data[k+1])+Math.abs(a.data[k+2]-b.data[k+2]))/3;
   sum+=d; changed+=d>3; n++;
  }
 }
 return {average:sum/n,changed:changed/n};
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',
  args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 const page=await browser.newPage({viewport:{width:390,height:827},deviceScaleFactor:1});
 const errors=[];page.on('pageerror',err=>errors.push(err.message));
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
   window.eventiMeteo=[];
   document.addEventListener('DOMContentLoaded',()=>document.querySelector('#app').addEventListener('fulmine:meteo',e=>eventiMeteo.push(e.detail)));
 });
 await page.goto(url);await page.waitForFunction(()=>document.querySelector('#app').dataset.paesaggio==='attivo');
 assert.equal(await page.locator('#scorre-acqua').count(),0);
 assert.equal(await page.locator('#meteo').count(),0);
 assert.equal(await page.locator('[data-edificio]').count(),6);
 assert.equal(await page.evaluate(()=>readMix()),0);
 // Hide only the rain/lightning canvas while comparing re-rendered pixels of the landscape.
 const still=await page.addStyleTag({content:'#tempesta{visibility:hidden!important}'});
 await page.waitForTimeout(380);
 const first=PNG.sync.read(await page.screenshot({path:out+'/01.png'}));
 await page.waitForTimeout(800);
 const second=PNG.sync.read(await page.screenshot({path:out+'/02.png'}));
 const regions={
  acqua:[.79,.889,.17,.072],albero:[.014,.055,.098,.12],fiori:[.02,.722,.21,.062],
  nuvole:[.43,.017,.24,.055],pietra:[.42,.66,.095,.075]
 };
 const changes=Object.fromEntries(Object.entries(regions).map(([k,r])=>[k,difference(first,second,r)]));
 console.log(changes);
 assert(changes.acqua.changed>.04,'la texture del torrente non si muove');
 assert(changes.albero.changed>.013,'non si muove il fogliame dell’albero');
 assert(changes.fiori.changed>.014,'non si muovono i fiori');
 assert(changes.nuvole.changed>.018,'non si muove la massa delle nuvole');
 assert(changes.pietra.average<.5,'si muove anche la pietra');
 await still.evaluate(x=>x.remove());
 const audio=page.getByRole('button',{name:'Suoni della città'});
 await audio.click();await page.waitForFunction(()=>readMix()>.0002);
 await page.waitForFunction(()=>eventiMeteo.length>0,undefined,{timeout:20000});
 assert((await page.evaluate(()=>eventiMeteo)).every(x=>x.tipo==='tuono'));
 const box=await page.locator('#e-torre').boundingBox();
 await page.mouse.click(box.x+box.width*.50,box.y+box.height*.57);
 assert(await page.getByRole('button',{name:'Entra',exact:true}).isVisible());
 const menu=await page.locator('#azioni-pannello').boundingBox();assert(menu.y>box.y+box.height);
 await audio.click();await page.waitForFunction(()=>readMix()<.00002);
 assert.deepEqual(errors,[]);
 await page.emulateMedia({reducedMotion:'reduce'});await page.reload();
 assert.equal(await page.locator('#paesaggio-mosso').isVisible(),false);
 assert.equal(await page.locator('#tempesta').isVisible(),false);
 console.log('Acqua, alberi, fiori, nuvole, pioggia/tuono, parti ferme e azioni: OK');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
