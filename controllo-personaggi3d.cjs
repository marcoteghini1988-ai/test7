const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.QA_DIR||'/tmp/fulmine3d-qa';
const provalo=new URL(process.env.QA_URL||'http://127.0.0.1:4173/');provalo.searchParams.set('vista','citta');const url=provalo.href;
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 for(const [name,width,height,touch] of [['telefono',390,827,true],['fold',720,620,true],['orizzontale',740,360,true],['stretto',320,640,true],['desktop',1200,900,false]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
  const bad=[];page.on('pageerror',e=>bad.push(e.message));page.on('response',x=>{if(x.status()>=400)bad.push(x.url());});
  page.on('console',m=>{if(m.type()==='error'||m.text().includes('non disponibili')||m.text().includes('non disponibile'))console.log('browser:',m.text());});
  await page.goto(url);await page.locator('#app[data-figura3d=attivo]').waitFor({timeout:40000});
  assert.equal(await page.locator('.persona[data-modelo="3d"]').count(),9);
  assert.equal(await page.locator('#figure-citta').count(),1);
  assert.equal(await page.locator('#abitanti').count(),0);
  const fixed=await page.locator('#figure-citta').getAttribute('data-quadro');
  await page.waitForTimeout(100);
  assert.equal(await page.locator('#figure-citta').getAttribute('data-quadro'),fixed);
  await page.screenshot({path:out+'/'+name+'-mappa.png'});
  for(let i=1;i<=9;i++){
   for(const selector of ['.stemma-sfida','.area-figura']){
    const b=await page.locator('[data-incontro="'+i+'"] '+selector).boundingBox();
    if(touch)await page.touchscreen.tap(b.x+b.width*.5,b.y+b.height*.48);
    else await page.mouse.click(b.x+b.width*.5,b.y+b.height*.48);
    assert.equal(await page.locator('#app').getAttribute('data-selezione'),String(i-1),name+': '+selector+' '+i);
    const portrait=page.locator('#figura-3d');await portrait.waitFor();
    if(i===1&&selector==='.stemma-sfida'){
      const shot=()=>portrait.evaluate(c=>c.toDataURL());const initial=await shot();
      await page.screenshot({path:out+'/'+name+'-figura.png'});
      const dial=page.getByLabel('Ruota il modello');await dial.focus();await page.keyboard.press('End');
      assert.notEqual(await shot(),initial,'la rotazione non cambia inquadratura');
      await page.getByRole('button',{name:'Primo piano'}).click();
      assert.equal(await page.getByRole('button',{name:'Primo piano'}).getAttribute('aria-pressed'),'true');
      await page.screenshot({path:out+'/'+name+'-dettaglio.png'});
    }
    await page.getByRole('button',{name:'Chiudi',exact:true}).filter({visible:true}).click();
   }
  }
  await page.getByRole('button',{name:'Torre d’osservazione',exact:true}).focus();await page.keyboard.press('Enter');
  await page.getByRole('button',{name:'Entra',exact:true}).click();
  assert.equal(await page.locator('#figure-citta').isVisible(),false);
  assert.deepEqual(bad,[]);
  console.log(name,'9 modelli, tocchi e rotazione 3D OK');
  await page.close();
 }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
