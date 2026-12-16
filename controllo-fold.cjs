const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.QA_DIR||'/tmp/fulmine-fold-qa';
const provalo=new URL(process.env.QA_URL||'http://127.0.0.1:4173/');provalo.searchParams.set('vista','citta');const url=provalo.href;
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',args:['--no-sandbox','--disable-webgl']});
 try{
  const c=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:390,height:827},deviceScaleFactor:1});
  const p=await c.newPage(), requests=[];p.on('request',r=>requests.push(r.url()));
  await p.goto(url);await p.waitForFunction(()=>document.querySelector('#app').dataset.inquadratura==='compatta');
  const profile=await p.evaluate(()=>Array.from(document.querySelectorAll('.edificio')).map(e=>[e.id,e.style.getPropertyValue('--x'),e.style.getPropertyValue('--y'),e.style.getPropertyValue('--w')]));
  assert.equal(profile.length,6);
  for(const [name,width,height] of [['telefono',390,827],['fold',720,620],['tablet',800,1050],['orizzontale',1024,680]]){
   await p.setViewportSize({width,height});
   await p.waitForFunction(()=>[...document.querySelectorAll('.edificio')].every(e=>e.complete&&e.naturalWidth));
   const state=await p.evaluate(()=>{
    const elements=[...document.querySelectorAll('.edificio')];
    return {mode:document.querySelector('#app').dataset.inquadratura,cols:[...document.querySelectorAll('#paesaggio-largo,#nuvole-largo,#piante-largo')].map(e=>getComputedStyle(e).display),profile:elements.map(e=>[e.id,e.style.getPropertyValue('--x'),e.style.getPropertyValue('--y'),e.style.getPropertyValue('--w')]),bounds:elements.map(e=>e.getBoundingClientRect().toJSON())};
   });
   assert.equal(state.mode,'compatta');assert.deepEqual(state.profile,profile);assert(state.cols.every(x=>x==='none'));
   assert(state.bounds.every(b=>b.left>=0&&b.top>=0&&b.right<=width&&b.bottom<=height));
   const box=await p.locator('#e-torre').boundingBox();
   await p.touchscreen.tap(box.x+box.width*.50,box.y+box.height*.56);
   const actions=await p.locator('#azioni-pannello').boundingBox();
   assert(actions&&actions.y>=box.y+box.height-1);
   await p.screenshot({path:out+'/'+name+'.jpg',quality:92});
   await p.getByRole('button',{name:'Chiudi',exact:true}).click();
   console.log(name,width,height,'stessa mappa');
  }
  assert(!requests.some(r=>/citta-natura\.webp(?:\?|$)/.test(r)),'inquadratura extra richiesta su touch');
  await c.close();
  const pc=await browser.newPage({viewport:{width:1200,height:900}});
  await pc.goto(url);await pc.waitForFunction(()=>document.querySelector('#app').dataset.inquadratura==='estesa');
  assert(await pc.locator('#paesaggio-largo').isVisible());
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
