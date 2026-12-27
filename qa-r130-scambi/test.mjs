 const width=Number(process.env.R128_WIDTH||393),height=width===393?852:920,rec={width,height,fixtureOnly:true,checks:{},errors:[],result:'FAIL'};
 try{
  await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await boot();await closeMapIfOpen();await waitHomeProjection();
  await safeTap('button[data-edificio-home="shop"]');await sleep(550);
  await safeTap('button.up,.r112-fallback-actions button:nth-of-type(3)',20000);
  await wait(()=>touchRect('dialog.r109-home-upgrade[open] footer button:last-child'),'actual Shop upgrade quote',30000);
  await safeTap('dialog.r109-home-upgrade[open] footer button:last-child');
  await sleep(3500);
  for(let n=0;n<3;n++){if(await touchRect('dialog.r109-home-upgrade[open] footer button:last-child')){await safeTap('dialog.r109-home-upgrade[open] footer button:last-child');await sleep(650)}}
  await waitHomeProjection();
  const storage=await ev(`(()=>{const keys=Object.keys(localStorage);return keys.filter(k=>k.includes("fleet_collection")).map(k=>[k,JSON.parse(localStorage.getItem(k))?.schema])})()`);console.log('inventory keys',storage);
  const fixture=await ev(`(()=>{const keys=Object.keys(localStorage).filter(k=>k.includes("fleet_collection"));for(const k of keys){let x=JSON.parse(localStorage.getItem(k));if(x?.owned){x.owned["counter-d01-c"]=5;x.owned["energy-ionic"]=5;x.owned["counter-d02-c"]=5;localStorage.setItem(k,JSON.stringify(x))}}return keys})()`);console.log('fixture keys prepared',fixture);assert.ok(fixture.length);
  await boot();await closeMapIfOpen();
  await enterHomeBuilding('shop','.market-room');await dismissGreeting();
  assert.equal(await ev("document.querySelector('.market-room').dataset.r126Level"),'2');
  await swipe('.market-walk',true);await dismissGreeting();
  await swipe('.market-walk',true);await dismissGreeting();
  await safeTap('button[data-stall=swap]');await wait(()=>rect('.r130-exchange'),'full screen machine');await dismissGreeting();
  const measure=()=>ev(`(()=>{const e=document.querySelector('.ledger[data-layout=swap]'),r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,vw:innerWidth,vh:innerHeight,stock:document.querySelector('.feed-stock')?.getBoundingClientRect().toJSON(),action:document.querySelector('[data-r130-confirm]')?.getBoundingClientRect().toJSON(),label:document.querySelector('.r130-receive')?.innerText,lang:document.querySelector('.market-room')?.lang}})()`);
  const m=await measure();console.log('layout',m);assert.ok(await touchRect('.ledger[data-layout=swap]>header button.jade-key'),'actual counter back visible and touchable');assert.equal(await ev("getComputedStyle(document.querySelector('.approved-village-hud')).visibility"),'hidden');assert.equal(await ev("getComputedStyle(document.querySelector('.approved-village-panel-head')).visibility"),'hidden');await capture(width+'-exchange-start');assert.ok(m.w>=m.vw-2&&m.h>=m.vh-2&&Math.abs(m.x)<3&&Math.abs(m.y)<3);assert.match(m.label,/casuale|random/i);
  const filled=()=>ev("document.querySelectorAll('.r130-card-slot[data-filled=true]').length");
  const inventory=()=>ev(`(()=>{const a=Object.keys(localStorage).filter(k=>k.includes("fleet_collection")).map(k=>[k,localStorage.getItem(k)]);return a})()`);
  const baseline=await inventory();const available=await ev("Array.from(document.querySelectorAll('.feed-stock button[data-input]')).map(b=>({id:b.dataset.input,title:b.getAttribute('aria-label')}))");console.log('eligible',available);assert.ok(available.length>0);
  await safeTap('.feed-stock button[data-input]');await wait(async()=>await filled()===1,'first selected card');await capture(width+'-one-selected');
  await safeTap('[data-r130-undo]');await wait(async()=>await filled()===0,'undo last');
  await safeTap('.feed-stock button[data-input]');await wait(async()=>await filled()===1,'first card again');
  await safeTap('.feed-stock button[data-input]');await wait(async()=>await filled()===2,'second selected');
  await capture(width+'-full-recipe');await safeTap('[data-r130-confirm]');await wait(()=>rect('dialog.market-prism-confirm[open]'),'real confirmation');await capture(width+'-confirmation');await safeTap('dialog.market-prism-confirm[open] footer button:first-child');await sleep(300);assert.deepEqual(await inventory(),baseline);assert.equal(await filled(),2);await capture(width+'-cancel');
  await safeTap('.ledger[data-layout=swap]>header button.jade-key');await wait(async()=>!(await rect('.r130-exchange')),'back to actual shop counter');assert.equal(await ev("getComputedStyle(document.querySelector('.approved-village-hud')).visibility"),'visible');await capture(width+'-back-to-counter');await safeTap('button[data-stall=swap]');await wait(()=>rect('.r130-exchange'),'reopen machine');assert.equal(await filled(),0);await safeTap('.feed-stock button[data-input]');await wait(async()=>await filled()===1,'first selected again');await safeTap('.feed-stock button[data-input]');await wait(async()=>await filled()===2,'second selected again');
  await safeTap('[data-r130-confirm]');await wait(()=>rect('dialog.market-prism-confirm[open]'),'real confirmation');await safeTap('dialog.market-prism-confirm[open] footer button:last-child');await wait(()=>rect('.r130-exchange .collect'),'real dispensed reward',15000);await capture(width+'-dispensed');
  const after=await inventory();assert.notDeepEqual(after,baseline);console.log('exchange changed only fixture inventory');rec.checks={fullscreen:m,stock:available,selectionUndo:true,cancelNoSpend:true,exchangeDispensed:true};
  assert.equal(errors.length,0,'runtime errors '+errors.join(';'));assert.equal(proxyFailures.length,0,'proxy errors');rec.result='PASS';
 }catch(e){rec.error=String(e);console.error(e);await capture(width+'-failure').catch(()=>{})}
 rec.errors=errors;rec.dialogs=dialogs;rec.proxyFailures=proxyFailures;rec.loaderErrors=loaderErrors;console.log(JSON.stringify(rec));writeFileSync(join(out,'report.json'),JSON.stringify(rec,null,2));if(rec.result!=='PASS')process.exitCode=1;
 }finally{socket?.close();proc.kill();server.close();}
