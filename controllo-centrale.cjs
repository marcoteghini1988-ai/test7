const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.QA_DIR||'/tmp/fulmine-centrale-qa';
const url=process.env.QA_URL||'http://127.0.0.1:4173/';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 for(const [name,width,height] of [['telefono',390,827],['fold',720,620],['stretto',320,640],['orizzontale',740,360]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  const bad=[];page.on('pageerror',e=>bad.push(e.message));page.on('response',x=>{if(x.status()>=400)bad.push(x.url());});
  await page.goto(url);
  const app=page.locator('#app'), menu=page.locator('#azioni'), tap=(s)=>menu.getByRole('button',{name:s,exact:typeof s==='string'}).tap();
  const shot=async n=>page.screenshot({path:out+'/'+name+'-'+n+'.png'});
  const city=()=>page.getByRole('button',{name:'Entra a Città Fulmine',exact:true}).tap();
  const home=()=>page.getByRole('button',{name:'Mappa Home',exact:true}).tap();
  const state=async(acceso,scena)=>{
   assert.equal(await app.getAttribute('data-scena'),scena);
   assert.equal(await app.getAttribute('data-condotto'),String(acceso));
   if(scena==='home')assert.equal(await page.locator('#home-prova [data-acceso],#home-prova[data-acceso]').first().getAttribute('data-acceso'),String(acceso));
  };
  await state(false,'home');await shot('01-home-spenta');await city();await state(false,'citta');
  await page.waitForFunction(()=>[...document.querySelectorAll('.edificio')].every(e=>e.complete&&e.naturalWidth));
  assert.equal(await page.locator('.edificio').count(),7);
  const centra=page.locator('#e-centrale');
  const select=async name=>{await page.locator('#scelte-accessibili').getByRole('button',{name,exact:true}).focus();await page.keyboard.press('Enter');};
  // Select the seventh building by tapping its actual opaque artwork, not a debug button.
  const point=await centra.evaluate(im=>{
    const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d');ctx.drawImage(im,0,0,64,64);const r=im.getBoundingClientRect();
    for(const y of [.65,.55,.72,.44,.30])for(const x of [.58,.5,.68,.44,.72])if(ctx.getImageData(x*64,y*64,1,1).data[3]>160)return[r.left+r.width*x,r.top+r.height*y];
   });
  assert(point);await page.touchscreen.tap(...point);
  assert.equal(await app.getAttribute('data-selezione'),'centrale');
  assert.equal(await menu.getByRole('button',{name:/^Restaura/}).count(),0);
  assert.match(await page.locator('#stato-azioni').textContent(),/dopo il boss/);
  await tap('Chiudi');await shot('02-citta-spenta');
  for(let i=1;i<=9;i++){await page.locator('.persona[data-incontro="'+i+'"] .stemma-sfida').tap();await tap('Simula vittoria');await tap('Chiudi');}
  await select('Arena di Voltillery');await tap('Entra nell’arena');await tap('Simula sconfitta del boss');
  assert.match(await page.locator('#descrizione').textContent(),/50 per collaudare la Centrale/);
  await tap('Torna in città');await tap('Chiudi');
  for(const n of ['Torre d’osservazione','Hangar / Officina','Shop','Edificio delle tre serrature','Edificio da recuperare','Arena di Voltillery']){
   await select(n);await tap(/^Restaura/);await tap('Chiudi');
  }
  await state(false,'citta');assert.equal(await page.locator('#hud-crediti').textContent(),'50 crediti Fulmine');
  await home();await state(false,'home');await city();await select('Centrale di Fulmine');
  await tap(/^Restaura/);await state(true,'citta');
  assert.equal(await centra.getAttribute('data-stato'),'ok');
  assert((await page.locator('#condotto-flusso').getAttribute('d')).includes('557'));
  assert.equal(await page.locator('#hud-crediti').textContent(),'0 crediti Fulmine');
  await tap('Chiudi');await shot('03-citta-accesa');await home();
  await state(true,'home');await shot('04-home-accesa');await city();await state(true,'citta');
  await page.getByRole('button',{name:'Azzera prova',exact:true}).tap();await state(false,'citta');await home();await state(false,'home');
  assert.deepEqual(bad,[]);await page.close();console.log(name,'Home → città → settimo restauro → Cripta; reset OK');
 }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
