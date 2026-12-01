// Capture the real OfficialFleetBattle3D review match, not a mock animation.
// Run in a workspace with Playwright, Chromium and ffmpeg installed.
// The raw WebM files are temporary review artifacts, not playable assets.
const fs=require('node:fs');
const path=require('node:path');
const {createServer}=require('../../../node_modules/vite');
const {chromium}=require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules','playwright'));
const root=path.resolve(__dirname,'../../..');
const output=path.resolve(process.argv[2]||path.join(root,'wind-review-captures'));
const cards=require('../../../asset-sources/card-reviews/wind-20261201/cards.json').cards;
(async()=>{
 fs.mkdirSync(output,{recursive:true});
 const server=await createServer({root,server:{host:'127.0.0.1',port:4174,strictPort:true}});
 await server.listen();let browser;
 try{
  const launch=()=>chromium.launch({executablePath:process.env.WIND_REVIEW_CHROMIUM||'/tmp/chromium',
   headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  browser=await launch();let sinceLaunch=0;
  for(let i=0;i<cards.length;i++){
   const {id,familyId}=cards[i],combo=familyId.endsWith('convertitore-cinetico');
   const destination=path.join(output,`${String(i+1).padStart(2,'0')}-${id}.webm`);
   if(fs.existsSync(destination)){console.log(i+1,id,'capture already complete');continue;}
   // HD fronts can exhaust a browser's decoded-image cache across matches.
   if(sinceLaunch>=1){await browser.close();browser=await launch();sinceLaunch=0;}
   const context=await browser.newContext({viewport:{width:1365,height:1024},
    recordVideo:{dir:output,size:{width:1365,height:1024}}});
   const page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:4174/wind-review.html');
   await page.locator('aside select').first().selectOption(familyId);
   await page.locator('aside select').nth(1).selectOption(id);
   await page.locator('aside button').click();
   if(combo){await page.locator('.live-special-hand button').nth(4).click();await page.locator('.live-special-hand button').first().click();}
   else await page.locator('.live-special-hand button').first().click();
   await page.getByRole('button',{name:/ESEGUI/}).click();
   await page.waitForTimeout(combo?9000:5800);
   const active=await page.locator('[data-active-weapon]').evaluateAll(els=>[...new Set(els.map(e=>e.dataset.activeWeapon).filter(Boolean))]);
   const result=(await page.locator('body').innerText()).match(/VELO RISANESTRO\s*\d+\s*\/\s*\d+/)?.[0]||'';
   await page.close();const raw=await page.video().path();await context.close();
   fs.renameSync(raw,destination);sinceLaunch++;
   console.log(i+1,id,active,result,'errors',errors.length);
   if(errors.length)throw Error(errors.join('\n'));
  }
 }finally{await browser?.close();await server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
