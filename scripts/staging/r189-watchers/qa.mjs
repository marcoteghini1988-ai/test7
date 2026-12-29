import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg'};
const pin=process.env.R189_SHA;
const root='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/'+pin+'/dist-stage/';
let map;
for(let attempt=0;attempt<7&&!map;attempt++){
 try{const r=await fetch(root+'asset-map.json',{signal:AbortSignal.timeout(20000),cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);const j=await r.json();if(j?.paths&&j?.shared)map=j;}catch(e){console.log('manifest retry',attempt+1,String(e));await new Promise(r=>setTimeout(r,700*(attempt+1)));}
}
assert.ok(map,'Pinned manifest unavailable');
const observed=new Set();
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://127.0.0.1');if(!u.pathname.startsWith(prefix)){res.writeHead(404).end();return}
 const f=decodeURIComponent(u.pathname.slice(prefix.length))||'index.html';
 const local=join(dir,'dist-stage',f);if(existsSync(local)&&statSync(local).isFile()){observed.add(f);res.setHeader('content-type',type[extname(f)]||'application/octet-stream');createReadStream(local).pipe(res);return;}
 const remote=map.shared[f]?.[0]||root+f.split('/').map(encodeURIComponent).join('/');
 const mime=map.shared[f]?.[1]||map.paths[f]||type[extname(f)]||'application/octet-stream';
 let rsp;for(let i=0;i<3;i++){rsp=await fetch(remote,{signal:AbortSignal.timeout(30000)}).catch(()=>null);if(rsp?.ok||rsp?.status===404)break}
 if(!rsp?.ok){res.writeHead(rsp?.status||502).end();return}
 const buf=Buffer.from(await rsp.arrayBuffer());observed.add(f);res.setHeader('content-type',mime);res.end(buf)
}catch(e){res.writeHead(502).end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const chrome=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].find(existsSync);assert.ok(chrome);const proc=spawn(chrome,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--no-first-run','--remote-debugging-port=0','--user-data-dir='+mkdtempSync(join(tmpdir(),'torre80-')),'--no-first-run','about:blank'],{stdio:['ignore','ignore','pipe']});const sleep=ms=>new Promise(r=>setTimeout(r,ms));let output='';proc.stderr.on('data',d=>output+=d.toString());let socket;
try{
 for(let i=0;i<350&&!output.includes('DevTools listening on')&&proc.exitCode===null;i++)await sleep(100);assert(output.includes('DevTools listening on'),'CDP browser unavailable: '+output.slice(-2200));const d=new URL(output.match(/DevTools listening on (ws:\/\/[^\s]+)/)[1]);const target=(await (await fetch('http://'+d.host+'/json/list')).json()).find(x=>x.type==='page');socket=new WebSocket(target.webSocketDebuggerUrl);await new Promise((ok,fail)=>{socket.addEventListener('open',ok,{once:true});socket.addEventListener('error',fail,{once:true})});const exceptions=[];const inf=new Map();let seq=0;socket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')exceptions.push(m.params.exceptionDetails.text+' '+(m.params.exceptionDetails.exception?.description||''));if(m.id&&inf.has(m.id)){const f=inf.get(m.id);inf.delete(m.id);m.error?f.reject(Error(JSON.stringify(m.error))):f.resolve(m.result)}});const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;inf.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 async function wait(fn,label,ms=35000){const t=Date.now();while(Date.now()-t<ms){try{const x=await fn();if(x)return x}catch{}await sleep(120)}throw Error('Missing '+label+': '+String(await ev('document.body?.innerText?.slice(0,2000)')))}
 const tap=async(r)=>{assert.ok(r);await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x,y:r.y,id:1}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});};
 const point=sel=>ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;const r=e.getBoundingClientRect();for(let x=Math.round(Math.max(0,r.left)+5);x<Math.min(innerWidth,r.right)-4;x+=7)for(let y=Math.round(Math.max(0,r.top)+5);y<Math.min(innerHeight,r.bottom)-4;y+=7){let o=document.elementFromPoint(x,y);if(o===e||e.contains(o))return {x,y}}return null})()`);
 const selectTower=()=>ev(`(()=>{const e=document.querySelector('#e-torre');if(!e?.complete||!e.naturalWidth)return null;const r=e.getBoundingClientRect(),c=document.createElement('canvas');c.width=e.naturalWidth;c.height=e.naturalHeight;const g=c.getContext('2d');g.drawImage(e,0,0);const data=g.getImageData(0,0,c.width,c.height).data;let best=null;for(let x=Math.max(2,r.left+1);x<Math.min(innerWidth-2,r.right);x+=4)for(let y=Math.max(2,r.top+1);y<Math.min(innerHeight-2,r.bottom);y+=4){const at=document.elementFromPoint(x,y);if(at?.closest('button'))continue;const ix=Math.floor((x-r.left)/r.width*c.width),iy=Math.floor((y-r.top)/r.height*c.height);if(data[(iy*c.width+ix)*4+3]<240)continue;const dist=(x-r.left-r.width/2)**2+(y-r.top-r.height/2)**2;if(!best||dist<best.dist)best={x,y,dist};}return best})()`);
 const center=sel=>ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;const r=e.getBoundingClientRect();const x=r.x+r.width*.5,y=r.y+r.height*.5;const t=document.elementFromPoint(x,y);return e.contains(t)?{x,y}:null})()`);
 const openConversation=async(i)=>{
  const s='.tf-floor[data-piano="'+i+'"] .tf-presenza',visible=()=>ev("!!document.querySelector('.tf-room .tf-vignetta:not([hidden])')");
  if(await visible())return;
  await tap(await wait(()=>center(s),'center of native actor '+i));await sleep(600);
  if(!await visible()){console.log("Actor touch did not show dialogue, trying native listen center",i);await tap(await wait(()=>center('.tf-listen'),'listen button center'));await sleep(600);}
  assert.equal(await visible(),true,'actual touch opens speech on floor '+i);
 };
 const named=label=>ev(`(()=>{const label=${JSON.stringify(label)};for(const e of document.querySelectorAll('button')){if(![e.innerText?.trim(),e.getAttribute('aria-label')].includes(label))continue;const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;if(r.width&&r.height&&e.contains(document.elementFromPoint(x,y))&&!e.disabled)return {x,y}}return null})()`);
 const enter=()=>ev(`(()=>{function locate(root){const e=root.querySelector('button.enter');if(e){const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;if(r.width&&r.height&&!e.hidden&&!e.disabled){let hit=root.elementFromPoint(x,y);if(e===hit||e.contains(hit))return {x,y}}}for(const host of root.querySelectorAll('*'))if(host.shadowRoot){const p=locate(host.shadowRoot);if(p)return p}return null}return locate(document)})()`);

 await send('Page.enable');await send('Runtime.enable');
 for(const [w,h] of (Number(process.env.R189_WIDTH)===720?[[720,920]]:[[393,852]])){
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await send('Page.navigate',{url:'http://127.0.0.1:'+port+prefix+'fulmine/index.html'});
  await wait(()=>ev('!!window.FulmineTorre?.open && !!document.querySelector("#e-torre")'),'native city map');
  await sleep(350);await ev('localStorage.clear();sessionStorage.clear();true');
  await send('Page.navigate',{url:'http://127.0.0.1:'+port+prefix+'fulmine/index.html'});await wait(()=>ev('!!window.VolteraEconomia'),'clean native trial');
  // Prepare a legitimate post-Soreno state via the native stage-only simulation
  // API on the disposable browser profile. This is setup only; the tower itself
  // must be entered and traversed with the real city UI and touch controls.
  const seeded=await ev(`(()=>{const v=window.VolteraEconomia;if(!v)return false;for(let i=1;i<=9;i++)if(!v.simulate(i,3).ok)return false;return v.simulate('boss',3).ok&&v.snapshot().boss===true})()`);
  assert.equal(seeded,true,'stage trial progress preparation');
  await send('Page.navigate',{url:'http://127.0.0.1:'+port+prefix+'fulmine/index.html'});
  await wait(()=>ev('window.FulmineDialoghi?.after()===true && !!window.FulmineTorre?.open'),'native city after Soreno');
  await sleep(350);
  await tap(await wait(selectTower,'opaque tower sprite'));
  await wait(()=>ev('document.querySelector("#app")?.dataset.selezione==="torre"'),'tower selected through city touch');
  await tap(await wait(enter,'native Enter in city'));
  await wait(()=>ev('!!document.querySelector("dialog.tf-room[open]")'),'native tower open');
  const before=await ev('JSON.stringify(window.VolteraEconomia.snapshot().wins)');
  const qa=resolve(process.argv[3]||'qa-r80-torre');mkdirSync(qa,{recursive:true});
  async function shot(n){const z=await send('Page.captureScreenshot',{format:'png'});writeFileSync(join(qa,w+'-'+n+'.png'),Buffer.from(z.data,'base64'));}
  for(let i=0;i<4;i++){
   await wait(()=>ev(`document.querySelector('.tf-room')?.dataset.piano=== '${i}'`),'floor '+i);
   await wait(()=>ev(`(()=>{const e=document.querySelector('.tf-floor[data-piano="${i}"] .tf-presidio-posa');return e?.complete&&e.naturalWidth>0})()`),'sprite '+i);
   if(i<3){
    await wait(()=>ev(`document.querySelector('.tf-floor[data-piano="${i}"]').dataset.trialCustode==='guard'`),'guard '+i);
    await wait(()=>ev(`document.querySelector('.tf-floor[data-piano="${i}"] .tf-presenza').dataset.r80Mode==='guard'`),'decoded guard atlas');
    const beforePos=await ev(`document.querySelector('.tf-floor[data-piano="${i}"] .tf-presenza').dataset.r80FootY`);const sizeBefore=await ev(`(()=>{const a=document.querySelector('.tf-floor[data-piano="${i}"] .tf-presenza'),r=a.getBoundingClientRect();return {w:r.width,h:r.height,scale:Number(a.dataset.r80Scale),foot:Number(a.dataset.r80FootY)}})()`);assert.equal(sizeBefore.scale,[32.8,27,25.8][i]);console.log('R128 native guard scale',i,sizeBefore);
    const detail=await wait(()=>ev(`(()=>{const a=document.querySelector('.tf-floor[data-piano="${i}"] .tf-presenza');return a?.dataset.r188Quality==='continuous-painted-single-silhouette'&&a.querySelector('.tf-r80-frame')?.width===384&&a.querySelector('.tf-r80-frame')?.height===480})()`),'refined 2x guard '+i);assert.equal(detail,true);
    const role=['reader','tech','window'][i];const identities=await ev(`(()=>{const a=document.querySelector('.tf-floor[data-piano="${i}"] .tf-presenza');const p=document.querySelector('.tf-room .fa-speech-portrait');return {poster:a.querySelector('.tf-presidio-posa').src,portrait:p?.src}})()`);
    assert.ok(identities.poster.includes((role==='window'?'r189-':'r188-')+role+'-guard-poster.webp'));if(role==='window')assert.equal(await ev(`document.querySelector('.tf-floor[data-piano="2"] .tf-presenza').dataset.r189Quality`),'fixed-length-3d-skeleton-render');assert.ok(identities.portrait.includes('r188-'+role+'-portrait.webp'));
    console.log('R128 identity/guard',role,identities);
    await shot('guard-'+i);
    await tap(await wait(()=>point('.tf-floor[data-piano="'+i+'"] .tf-presenza'),'custodian touch'));
    await wait(()=>ev(`document.querySelector('.tf-vignetta')?.dataset.phase==='before'&&!document.querySelector('.tf-vignetta').hidden`),'before duel dialogue '+i);const prior=await ev('document.querySelector(".tf-vignetta .fa-quote").textContent');assert.ok(prior.length>35);assert.equal(await ev('document.querySelector(".tf-avanti").textContent'),'Sfida');assert.equal(await ev(`document.querySelector('.tf-floor[data-piano="${i}"]').dataset.trialCustode`),'guard');await shot('before-dialog-'+i);await tap(await wait(()=>point('.tf-vignetta .tf-avanti'),'Sfida from dialogue'));
    await wait(()=>ev(`document.querySelector('.tf-floor[data-piano="${i}"]').dataset.trialCustode==='victory'`),'simulated victory '+i);
    await wait(()=>ev(`!!document.querySelector('.tf-floor[data-piano="${i}"] .tf-r73-walk')`),'walk '+i);
    const turnFrames=await ev(`new Promise(resolve=>{const a=document.querySelector('.tf-floor[data-piano="${i}"] .tf-presenza'),c=a.querySelector('.tf-r80-frame'),out={};let steps=0;function frame(){const k=Number(a.dataset.frame);if(a.dataset.r80Mode==='route'&&k<=24&&!out[k])out[k]=c.toDataURL('image/png').split(',')[1];if(k>=24||steps++>100||a.dataset.r80Mode!=='route')resolve(out);else requestAnimationFrame(frame)}frame()})`);
    for(const [k,png] of Object.entries(turnFrames))writeFileSync(join(qa,w+'-turn-'+i+'-'+k+'.png'),Buffer.from(png,'base64'));
    assert.ok(Object.keys(turnFrames).length>=2,'native turn samples');
    await sleep(450);assert.equal(await ev(`document.querySelector('.tf-floor[data-piano="${i}"] .tf-presenza').dataset.r188Quality`),'continuous-painted-single-silhouette');await shot('walk-'+i);
    const n=await ev(`Number(document.querySelector('.tf-floor[data-piano="${i}"] .tf-presenza').dataset.frame)`);assert.ok(n>12);
    const middle=await ev(`new Promise(resolve=>{const a=document.querySelector('.tf-floor[data-piano="${i}"] .tf-presenza'),c=a.querySelector('.tf-r80-frame'),out={};let steps=0;function frame(){const k=Number(a.dataset.frame);if(a.dataset.r80Mode==='route'&&!out[k]&&(k%3===0||[32,42,50,55,60,64,68,72,78,84].includes(k)))out[k]=c.toDataURL('image/png').split(',')[1];if(steps++>300||a.dataset.r80Mode!=='route')resolve(out);else requestAnimationFrame(frame)}frame()})`);
    for(const [k,png] of Object.entries(middle))writeFileSync(join(qa,w+'-mid-route-'+i+'-'+k+'.png'),Buffer.from(png,'base64'));
    assert.ok(Object.keys(middle).length>=4,'native mid-route samples '+i);

    await wait(()=>ev(`document.querySelector('.tf-floor[data-piano="${i}"]').dataset.trialCustode==='done'`),'settled '+i);
    await wait(()=>ev(`!!document.querySelector('.tf-floor[data-piano="${i}"] .tf-r73-activity')`),'active work '+i);
    const afterPos=await ev(`document.querySelector('.tf-floor[data-piano="${i}"] .tf-presenza').dataset.r80FootY`);assert.ok(Number(afterPos)<Number(beforePos),'real movement in depth');const sizeAfter=await ev(`(()=>{const a=document.querySelector('.tf-floor[data-piano="${i}"] .tf-presenza'),r=a.getBoundingClientRect();return {w:r.width,h:r.height,scale:Number(a.dataset.r80Scale),foot:Number(a.dataset.r80FootY)}})()`);assert.equal(sizeAfter.scale,[28.2,23.5,22][i]);assert.ok(Math.abs(sizeAfter.w/sizeAfter.h-.8)<.03);console.log('R128 native activity scale',i,sizeAfter);
    await wait(()=>ev('!document.querySelector(".tf-vignetta").hidden&&document.querySelector(".tf-vignetta").dataset.phase==="after"'),'automatic post duel dialogue');assert.notEqual(await ev('document.querySelector(".tf-vignetta .fa-quote").textContent'),prior);await shot('automatic-after-dialog-'+i);await tap(await wait(()=>point('.tf-vignetta .tf-avanti'),'close post duel dialogue'));if(i===0){assert.equal(await ev(`document.querySelector('.tf-floor[data-piano="0"] .tf-presenza').dataset.r131Book`),'painted-contact');const frames=await ev(`new Promise(resolve=>{const a=document.querySelector('.tf-floor[data-piano="0"] .tf-presenza'),c=a.querySelector('.tf-r80-frame'),out={};const t=performance.now();function loop(){const k=Number(a.dataset.frame);if([0,24,40,44,48,52,56,60,64,68,72,80,96,116].includes(k)&&!out[k])out[k]=c.toDataURL('image/png').split(',')[1];if(performance.now()-t>6100)resolve(out);else requestAnimationFrame(loop)}loop()})`);for(const [k,png] of Object.entries(frames))writeFileSync(join(qa,w+'-book-frame-'+k+'.png'),Buffer.from(png,'base64'));assert.ok(Object.keys(frames).length>=9,'whole book cycle native samples');}
    const selector='.tf-floor[data-piano="'+i+'"] .tf-presenza';const snapshot=()=>ev(`(()=>{const a=document.querySelector('${selector}');return [Number(a.dataset.frame),a.dataset.r80Canvas,a.querySelectorAll('canvas.tf-r80-frame').length,getComputedStyle(a.querySelector('.tf-presidio-posa')).visibility]})()`);
    const first=await snapshot();await sleep(780);const second=await snapshot();assert.notEqual(first[0],second[0]);assert.deepEqual(second.slice(1),['true',1,'hidden']);await sleep(1200);assert.equal(await ev(`document.querySelector('.tf-floor[data-piano="${i}"] .tf-presenza').dataset.r188Quality`),'continuous-painted-single-silhouette');await shot('done-'+i);
    // Native rendered job samples, on the actual room background, never synthetic montage.
    for(let n=0;n<3;n++){await sleep(550);await shot('activity-'+i+'-'+n);assert.equal(await ev(`document.querySelector('.tf-floor[data-piano="${i}"] .tf-presenza').dataset.r188Quality`),'continuous-painted-single-silhouette');}
    await openConversation(i);
    await wait(()=>ev(`(()=>{const e=document.querySelector('.tf-room .tf-vignetta');return !!e&&!e.hidden&&e.querySelector('.fa-speech-portrait').complete})()`),'visible coherent portrait '+i);
    await shot('dialog-'+i);await tap(await wait(()=>point('.tf-vignetta button.tf-avanti'),'close character conversation '+i));
    await tap(await wait(()=>point('.tf-floor[data-piano="'+i+'"] .tf-stair-up'),'painted upward stair'));
   }else{
    await wait(()=>ev(`document.querySelector('.tf-floor[data-piano="3"] .tf-presenza').dataset.r80Mode==='activity'`),'roof scan activity');
    assert.equal(await ev('document.querySelector(\'.tf-floor[data-piano="3"] .tf-presenza\').dataset.r188Quality'),'continuous-painted-single-silhouette');
    const roofId=await ev(`(()=>{const a=document.querySelector('.tf-floor[data-piano="3"] .tf-presenza');return {poster:a.querySelector('.tf-presidio-posa').src,portrait:document.querySelector('.tf-room .fa-speech-portrait')?.src}})()`);assert.ok(roofId.poster.includes('r189-roof-activity-poster.webp'));assert.equal(await ev(`document.querySelector('.tf-floor[data-piano="3"] .tf-presenza').dataset.r189Quality`),'fixed-length-3d-skeleton-render');assert.ok(roofId.portrait.includes('r188-roof-portrait.webp'));console.log('R128 identity/roof',roofId);
    await shot('summit');await sleep(1200);await shot('summit-activity');
    const scans=await ev(`new Promise(resolve=>{const a=document.querySelector('.tf-floor[data-piano="3"] .tf-presenza'),c=a.querySelector('.tf-r80-frame'),out={};const t=performance.now();function loop(){const k=Number(a.dataset.frame);if(k%4===0&&!out[k])out[k]=c.toDataURL('image/png').split(',')[1];if(performance.now()-t>4450)resolve(out);else requestAnimationFrame(loop)}loop()})`);for(const [k,png] of Object.entries(scans))writeFileSync(join(qa,w+'-roof-scan-'+k+'.png'),Buffer.from(png,'base64'));assert.ok(Object.keys(scans).length>=19,'complete native roof scan loop');
    await openConversation(3);
    await wait(()=>ev("!!document.querySelector('.tf-vignetta:not([hidden]) .fa-speech-portrait')?.complete"),'summit portrait visible');await shot('dialog-3');
    await tap(await wait(()=>point('.tf-vignetta button.tf-avanti'),'close summit conversation'));
    await tap(await wait(()=>point('.tf-baule-vetta'),'roof chest'));
    await wait(()=>ev('!document.querySelector(".tf-r73-chest-canvas").hidden'),'physical lid animation');
    await sleep(300);await shot('opening');
    await wait(()=>ev('document.querySelector(".tf-r73-chest-canvas").dataset.progress==="1.000"'),'final open lid');
    await wait(()=>ev('document.querySelectorAll(".tf-r74-reward:not(:disabled)").length===2'),'two independent rewards');await shot('rewards');
    for(const kind of ['fragment','clue']){await tap(await wait(()=>point('.tf-r74-reward[data-kind="'+kind+'"]'),'physical prize '+kind));await sleep(950)}
    assert.equal(await ev('window.EclissiAnelloCripta.read().fragments.fulmine'),true);assert.equal(await ev('window.EclissiAnelloCripta.read().clues["anello-indizio-fulmine"]'),true);
    await wait(()=>ev('document.querySelector(".tf-vignetta").dataset.phase==="after"&&!document.querySelector(".tf-vignetta").hidden'),'roof after rewards');await shot('roof-after-rewards');await tap(await wait(()=>point('.tf-vignetta .tf-avanti'),'close roof after dialogue'));await shot('open-chest');
   }
  }
  assert.equal(await ev('JSON.stringify(window.VolteraEconomia.snapshot().wins)'),before,'trial never modifies campaign wins');
  await tap(await wait(()=>point('button.tf-sight'),'binoculars'));await wait(()=>ev('document.querySelector(".tf-room")?.dataset.ottica==="aperta"'),'native binoculars open');await tap(await wait(()=>point('button.tf-back-sight'),'return to summit'));
  for(let i=3;i>0;i--){await tap(await wait(()=>point('.tf-floor[data-piano="'+i+'"] .tf-stair-down'),'painted downward stair'));await wait(()=>ev(`document.querySelector('.tf-room')?.dataset.piano==='${i-1}'`),'native descent '+i);}
  await tap(await wait(()=>point('.tf-exit'),'exit'));await wait(()=>ev('!document.querySelector("dialog.tf-room")'),'city restored following native exit');const detailFiles=[...observed].filter(x=>/^fulmine\/torre\/r(?:188|189)-(reader|tech|window|roof)-/.test(x)&&!x.includes('poster')&&!x.includes('portrait'));assert.equal(exceptions.length,0,JSON.stringify(exceptions));assert.equal(detailFiles.length,10,JSON.stringify(detailFiles));
  console.log('R188 TORRE native city entry, 10 decoded contextual uniform full-body sheets, identity in dialog/poster/atlas, three trial wins, movement, two rewards, physical touch ascent/descent: PASS '+w+'x'+h);
 }
}finally{socket?.close();proc.kill();server.close()}
