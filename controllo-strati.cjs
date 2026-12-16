/* Integration QA: actual layers and a no-regression check against the
   accepted river engine. Run on the standalone page or the HTTP demo. */
const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const {PNG}=require(process.env.PNGJS||'pngjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.QA_DIR||'/tmp/fulmine-strati-qa';
const provalo=new URL(process.env.QA_URL||'http://127.0.0.1:4173/');provalo.searchParams.set('vista','citta');const url=provalo.href;
const prev=process.env.OLD_WATER;
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',args:['--no-sandbox','--disable-webgl']});
 try{
 const page=await browser.newPage({viewport:{width:390,height:827},deviceScaleFactor:1});
 const errors=[];const bad=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',x=>{if(x.status()>=400)bad.push(x.url());});
 await page.addInitScript(()=>document.addEventListener('DOMContentLoaded',()=>{
  window.lightnings=0;document.querySelector('#app').addEventListener('fulmine:meteo',()=>window.lightnings++);
 }));
 await page.goto(url);
 await page.waitForFunction(()=>['nuvole-citta','piante-citta'].every(id=>document.getElementById(id)?.dataset.ready==='true'));
 const readable=id=>page.evaluate(id=>{
   const c=document.getElementById(id);return c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(x=>x!==0);
 },id);
 for(const id of ['nuvole-citta','piante-citta']){
  await page.waitForFunction(id=>{const c=document.getElementById(id);return c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(x=>x!==0);},id);
  assert(await readable(id));
 }
 const shot=async n=>page.screenshot({path:out+'/'+n+'.png'});
 const pixels=async id=>PNG.sync.read(Buffer.from((await page.locator('#'+id).evaluate(c=>c.toDataURL('image/png'))).split(',')[1],'base64')).data;
 const clouds1=await pixels('nuvole-citta'), leaves1=await pixels('piante-citta');
 await shot('01-telefono');await page.waitForTimeout(770);
 const clouds2=await pixels('nuvole-citta'),leaves2=await pixels('piante-citta');
 assert(!clouds1.equals(clouds2),'la sagoma delle nuvole rimane ferma');
 assert(!leaves1.equals(leaves2),'i ritagli delle piante rimangono fermi');
 await shot('02-telefono');
 await page.waitForFunction(()=>window.lightnings>0,undefined,{timeout:20000});
 await shot('03-tempesta');
 if(prev){
  await page.addScriptTag({content:'window.FulmineSoloAcqua=window.FulminePaesaggio;\n'+fs.readFileSync(prev,'utf8')});
  const result=await page.evaluate(()=>{
    const source=document.getElementById('base');
    const render=engine=>{
      const c=document.createElement('canvas');const m=engine.create(c,source,false);m.draw(2.36);
      const ctx=c.getContext('2d');return ctx.getImageData(400,849,150,129).data;
    };
    const a=render(FulminePaesaggio),b=render(FulmineSoloAcqua);
    // Compare three rectangles entirely within the foaming current under the bridge.
    const crops=[[32,13,22,10],[65,49,22,10],[101,64,32,12]];
    let diff=0,n=0;
    for(const [x,y,w,h] of crops)for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)for(let k=0;k<3;k++){
      const p=(j*150+i)*4+k;diff+=Math.abs(a[p]-b[p]);n++;
    }
    return {diff,n};
  });
  assert.equal(result.diff,0,'I campioni di corrente devono essere identici all’ultima versione.');
 }
 await page.setViewportSize({width:1200,height:900});
 await page.waitForFunction(()=>['nuvole-largo','piante-largo'].every(id=>document.getElementById(id)?.dataset.ready==='true'));
 for(const id of ['nuvole-largo','piante-largo'])assert(await readable(id));
 await shot('04-desktop');
 await page.emulateMedia({reducedMotion:'reduce'});await page.reload();
 for(const id of ['nuvole-citta','piante-citta','paesaggio-mosso','tempesta'])assert(!(await page.locator('#'+id).isVisible()));
 assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);
 console.log('Piante e nuvole separate, acqua invariata, telefono/desktop e moto ridotto: OK');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
