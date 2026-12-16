/* Run against the demo server with Playwright available. */
const {chromium}=require(process.env.PLAYWRIGHT || 'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out=process.env.QA_DIR||'/tmp/fulmine-natura-percorso';
const provalo=new URL(process.env.QA_URL||'http://127.0.0.1:4189/');provalo.searchParams.set('vista','citta');const url=provalo.href;
const names=['torre','hangar','shop','serrature','recupero','arena','centrale'];
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium', args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 for(const [key,width,height] of [['telefono',390,827],['stretto',360,800],['desktop',1200,900],['fold',720,620],['orizzontale',740,360]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
  const bad=[];page.on('pageerror',e=>bad.push(e.message));page.on('response',r=>{if(r.status()>=400)bad.push(r.url()+' '+r.status());});
  await page.goto(url);await page.waitForFunction(()=>[...document.images].filter(el=>el.getAttribute('src')).every(i=>i.complete&&i.naturalWidth));
  const app=page.locator('#app'),ss=async n=>{if(key==='telefono'||key==='desktop'||key==='orizzontale')await page.screenshot({path:out+'/'+key+'-'+n+'.jpg',quality:90});};
  const action=s=>page.locator('#azioni').getByRole('button',{name:s,exact:typeof s==='string'});
  const building=n=>page.locator('#e-'+n);
  async function sotto(n){
    // After animation, the buttons are under the actual rendered building.
    await page.waitForTimeout(245);
    const ed=await building(n).boundingBox(),menu=await page.locator('#azioni-pannello').boundingBox();
    assert.equal(await page.locator('#azioni-pannello').getAttribute('data-posizione'),'edificio');
    assert(menu.y>=ed.y+ed.height-1,`Menu sopra l’edificio ${n}: ${JSON.stringify({ed,menu})}`);
    const center=ed.x+ed.width/2;
    assert(menu.x<=center&&center<=menu.x+menu.width,`Menu non ancorato a ${n}`);
    assert(menu.x>=0&&menu.y>=0&&menu.x+menu.width<=width&&menu.y+menu.height<=height,`Menu fuori schermo ${n}`);
    assert(menu.y<height-15,'Menu ancora fissato a fondo pagina');
    assert.equal(await page.locator('#azioni button[disabled]').count(),0);
  }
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
    await sotto(n);
  }
  assert.equal(await page.locator('#azioni-pannello').isVisible(),false);
  assert.equal(await page.locator('.impianto[data-impianto]:visible').count(),0);
  const posizione=await building('torre').evaluate(x=>['--x','--y','--w'].map(k=>x.style.getPropertyValue(k)));
  assert.deepEqual(posizione,['24%','27.6%','17%']);
  const a=await building('torre').boundingBox();
  for(const n of names.slice(1)){
    const b=await building(n).boundingBox();assert(a.y+a.height<b.y+b.height,`Torre non sopra ${n}`);
  }
  assert(await page.evaluate(()=>document.body.scrollHeight<=innerHeight&&document.body.scrollWidth<=innerWidth));
  const wide=await page.locator('.respiro').evaluate(el=>({bg:getComputedStyle(el).backgroundImage,size:el.getBoundingClientRect().toJSON()}));
  assert(wide.bg.includes('citta-natura.webp')||wide.bg.includes('data:image/webp;'));
  assert.equal(wide.size.width,width);assert.equal(wide.size.height,height);
  for(const n of names){const b=await building(n).boundingBox();assert(b.x>=0&&b.x+b.width<=width&&b.y>=0&&b.y+b.height<=height);}
  if(key==='desktop'){
    await page.getByRole('button',{name:'Schermo intero'}).click();
    await page.waitForFunction(()=>document.fullscreenElement?.id==='app');
    await page.getByRole('button',{name:'Schermo intero'}).click();
    await page.waitForFunction(()=>!document.fullscreenElement);
  }
  await ss('01-citta-in-rovina');
  await pick('torre');await page.waitForTimeout(300);await ss('02-piazzola');
  assert.equal(await action('Restauro dopo il boss').count(),0);
  assert.equal(await page.locator('#stato-azioni').textContent(),'Restauro dopo il boss');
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
  assert.equal(await page.locator('.impianto[data-impianto]:visible').count(),6);
  assert.equal(await page.locator('#hud-crediti').textContent(),'0 crediti Fulmine');await ss('05-citta-restaurata');
  await pick('serrature');await action('Entra').click();await action('Usa chiave 2').click();
  assert.deepEqual(await page.locator('[data-aperta="true"]').evaluateAll(x=>x.map(e=>e.dataset.botola)),['2']);
  await action('Usa chiave 1').click();await action('Usa chiave 3').click();
  assert.equal(await page.locator('[data-aperta="true"]').count(),3);assert.deepEqual(bad,[]);
  console.log(key,width,height,'OK');await page.close();
 }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
