const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.QA_DIR||'/tmp/fulmine-abitanti-qa';
const url=process.env.QA_URL||'http://127.0.0.1:4173/';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',args:['--no-sandbox','--disable-webgl']});
 try{
 for(const [name,width,height,touch] of [['telefono',390,827,true],['fold',720,620,true],['desktop',1200,900,false],['orizzontale',740,360,true]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:touch,isMobile:touch});
  const bad=[];page.on('pageerror',e=>bad.push(e.message));page.on('response',x=>{if(x.status()>=400)bad.push(x.url());});
  await page.goto(url);
  const challenge=page.locator('.persona');
  await page.waitForFunction(()=>[...document.querySelectorAll('.persona img')].every(e=>e.complete&&e.naturalWidth));
  assert.equal(await challenge.count(),9);
  const shapes=await challenge.evaluateAll(x=>x.map(n=>{const img=n.querySelector('img'),t=n.getBoundingClientRect(),a=img.getBoundingClientRect();return {t:t.toJSON(),a:a.toJSON(),posto:n.dataset.posto};}));
  assert(shapes.every(s=>s.t.width>=(height>500?40:24.9)&&s.t.height>=(height>500?38:22.9)&&s.a.height>=.027*height&&s.a.height<.052*height&&s.posto));
  assert(shapes[0].a.height>shapes[8].a.height*1.35);
  await page.locator('#apri-sfidanti').click();
  assert.equal(await page.locator('#registro-sfidanti[open] .riga-sfida').count(),9);
  await page.locator('.riga-sfida').nth(3).click();
  assert.equal(await page.locator('#titolo').textContent(),'Operatrice degli scudi');
  assert(await page.locator('#ritratto-sfidante').isVisible());
  await page.getByRole('button',{name:'Chiudi',exact:true}).filter({visible:true}).click();
  for(let i=1;i<=9;i++){
   const ob=page.locator('[data-incontro="'+i+'"] '+(i%2===1?'.stemma-sfida':'.area-figura')), b=await ob.boundingBox();
   const x=b.x+b.width*.5,y=b.y+b.height*.53;
   if(touch)await page.touchscreen.tap(x,y);
   else await page.mouse.click(x,y);
   assert.equal(await page.locator('#app').getAttribute('data-selezione'),String(i-1),'Sfida non selezionata: '+i);
   await page.getByRole('button',{name:'Simula vittoria',exact:true}).click();
   await page.getByRole('button',{name:'Chiudi',exact:true}).click();
  }
  assert.equal(await page.locator('#hud-sfide').textContent(),'9/9');
  await page.locator('#apri-sfidanti').click();
  assert.equal(await page.locator('.riga-sfida[data-vinto="true"]').count(),9);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#registro-sfidanti[open]').count(),0);
  assert.equal(await page.locator('#abitanti').getAttribute('aria-hidden'),'true');
  assert.equal(await page.locator('#abitanti [data-incontro]').count(),0);
  assert(await page.locator('#abitanti > *').count()>0,'nessun abitante decorativo');
  await page.locator('#azzera').click();
  await page.screenshot({path:out+'/'+name+'-mappa.png'});
  await page.locator('#apri-sfidanti').click();
  await page.screenshot({path:out+'/'+name+'-elenco.png'});
  await page.keyboard.press('Escape');
  const first=await page.locator('#stage').screenshot({path:out+'/'+name+'-prima.png'});
  await page.waitForTimeout(950);
  const second=await page.locator('#stage').screenshot({path:out+'/'+name+'-dopo.png'});
  assert(!first.equals(second));
  assert.deepEqual(bad,[]);
  console.log(name, 'nove sfide toccabili, passi in scala e abitanti separati');
  await page.close();
 }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
