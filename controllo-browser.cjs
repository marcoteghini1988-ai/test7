/* Run against the demo server with Playwright available. */
const {chromium}=require(process.env.PLAYWRIGHT || 'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.QA_DIR||'/tmp/fulmine-alta-qa';
const url=process.env.QA_URL||'http://127.0.0.1:4189/';
const names=['torre','hangar','shop','serrature','recupero','arena'];
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium', args:['--no-sandbox']});
 try{
 for(const [key,width,height] of [['telefono',390,827],['stretto',360,800],['desktop',1200,900],['fold',720,620]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
  const bad=[];page.on('pageerror',e=>bad.push(e.message));page.on('response',r=>{if(r.status()>=400)bad.push(r.url()+' '+r.status());});
  await page.goto(url);await page.waitForFunction(()=>[...document.images].filter(el=>el.getAttribute('src')).every(i=>i.complete&&i.naturalWidth));
  const app=page.locator('#app'),ss=async n=>{if(key==='telefono')await page.screenshot({path:out+'/'+n+'.jpg',quality:90});};
  const action=s=>page.locator('#azioni').getByRole('button',{name:s,exact:typeof s==='string'});
  const building=n=>page.locator('#e-'+n);
  async function pick(n){
    // Touch a small opaque area in the middle of the visible building sprite.
    const coords=await building(n).evaluate(im=>{
      const r=im.getBoundingClientRect(),c=document.createElement('canvas');c.width=200;c.height=200;
      const ctx=c.getContext('2d');ctx.drawImage(im,0,0,200,200);
      for(const [x,y] of [[.5,.57],[.47,.5],[.45,.42],[.67,.68]]){
        if(ctx.getImageData(x*200,y*200,1,1).data[3]>160)return [r.left+r.width*x,r.top+r.height*y];
      }
    });
    assert(coords);await page.mouse.click(...coords);assert.equal(await app.getAttribute('data-selezione'),n);
    assert.equal(await page.locator('.edificio[data-in-rilievo=true]').count(),1);
  }
  assert.equal(await page.locator('#azioni-pannello').isVisible(),false);
  assert.equal(await page.locator('.impianto:visible').count(),0);
  const posizione=await building('torre').evaluate(x=>['--x','--y','--w'].map(k=>x.style.getPropertyValue(k)));
  assert.deepEqual(posizione,['24%','27.6%','17%']);
  const a=await building('torre').boundingBox();
  for(const n of names.slice(1)){
    const b=await building(n).boundingBox();assert(a.y+a.height<b.y+b.height,`Torre non sopra ${n}`);
  }
  assert(await page.evaluate(()=>document.body.scrollHeight<=innerHeight&&document.body.scrollWidth<=innerWidth));
  await ss('01-citta-in-rovina');
  await pick('torre');await page.waitForTimeout(300);await ss('02-piazzola');
  assert.equal(await action('Restauro dopo il boss').isDisabled(),true);
  await action('Entra').click();assert.equal(await page.locator('#titolo').textContent(),'La parte alta di Fulmine');await ss('03-finestra');
  const panorama=await page.locator('#territorio').getAttribute('src');
  assert(panorama.includes('veduta-parte-alta.webp')||panorama.startsWith('data:image/webp;'));
  await page.getByRole('button',{name:'Binocolo',exact:true}).click();
  assert.equal(await app.getAttribute('data-scena'),'binocolo');assert.equal(await page.locator('#titolo').textContent(),'Panorama di Fulmine');assert.equal(await page.locator('#territorio').getAttribute('src'),panorama);
  await page.waitForTimeout(300);await ss('04-binocolo');
  await action('Torna in città').click();await action('Chiudi').click();
  for(let i=1;i<=9;i++){await page.locator('[data-incontro="'+i+'"]').click({force:true});await action('Simula vittoria').click();await action('Chiudi').click();}
  await pick('arena');await action('Entra nell’arena').click();await action('Simula sconfitta del boss').click();await action('Torna in città').click();await action('Chiudi').click();
  for(const n of names){
    await pick(n);await action(/^Restaura/).click();
    await page.waitForFunction(id=>{const x=document.getElementById('e-'+id);return x.complete && x.naturalWidth && x.dataset.stato==='ok';},n);
    assert(await page.locator('[data-impianto="'+n+'"]').isVisible());
    assert.match(await page.locator('#categoria').innerText(),/RESTAURATO/);await page.waitForTimeout(280);await ss('restauro-'+n);
    await action('Chiudi').click();
  }
  assert.equal(await page.locator('.impianto:visible').count(),6);
  assert.equal(await page.locator('#hud-crediti').textContent(),'0 crediti Fulmine');await ss('05-citta-restaurata');
  await pick('serrature');await action('Entra').click();await action('Usa chiave 2').click();
  assert.deepEqual(await page.locator('[data-aperta="true"]').evaluateAll(x=>x.map(e=>e.dataset.botola)),['2']);
  await action('Usa chiave 1').click();await action('Usa chiave 3').click();
  assert.equal(await page.locator('[data-aperta="true"]').count(),3);assert.deepEqual(bad,[]);
  console.log(key,width,height,'OK');await page.close();
 }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
