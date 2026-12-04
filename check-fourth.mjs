import {chromium} from 'playwright-core';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {FOURTH_STRATEGY_IDS} from './src/strategyBattleTiming.js';
mkdirSync('shots',{recursive:true});
const b=await chromium.launch({channel:'chrome',args:['--no-sandbox']});
try{
 const page=await b.newPage({viewport:{width:720,height:1325}});
 const errors=[];
 page.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 for (const id of FOURTH_STRATEGY_IDS){
  const label=id.slice(9);
  await page.goto('http://127.0.0.1:5173/strategy-review.html?case='+label+'&capture=1',{waitUntil:'domcontentloaded'});
  const chosen=page.locator('[data-fleet-hand-index="0"]');
  await chosen.waitFor();
  assert.ok(await chosen.isEnabled(),id+' unavailable');
  await chosen.click();
  if(label==='40')for(let k=1;k<=3;k++)await page.locator('[data-fleet-hand-index="'+k+'"]').click();
  await page.getByRole('button',{name:'ESEGUI',exact:true}).click();
  const active=page.locator('[data-strategy-effect="'+id+'"]');
  await active.waitFor({timeout:8000});
  await page.waitForTimeout(1500);
  const n=Number(label.slice(0,2)),expected=n<=37?1:n===38?'crel'.indexOf(label[3])+1:0;
  assert.equal(await active.locator('[data-strategy-moving-card]').count(),expected);
  if(n===36)assert.equal(await active.locator('.strategy-fx-card-front img').count(),0);
  if(n===39)assert.equal(await active.locator('.strategy-parity').count(),2);
  if(n===40)assert.match(await active.locator('.strategy-release').innerText(),/4 CARTE/);
  const images=await active.locator('img').evaluateAll(nodes=>nodes.map(i=>[i.src,i.naturalWidth]));
  assert.ok(images.some(([url,w])=>url.includes(id)&&w>0),JSON.stringify(images));
  assert.ok(images.every(([,w])=>w>0),JSON.stringify(images));
  for(const suffix of ['-text-base.jpg','.jpg'])assert.ok((await page.request.get('http://127.0.0.1:5173/assets/strategy-cards/'+id+suffix)).ok());
  assert.deepEqual(errors,[]);
  await page.screenshot({type:'jpeg',quality:85,path:'shots/'+id+'.jpg'});
  console.log(id+' OK');
 }
}finally{await b.close()}
