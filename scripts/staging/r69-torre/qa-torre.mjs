import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg'};
const server=createServer((req,res)=>{const u=new URL(req.url,'http://127.0.0.1');if(!u.pathname.startsWith(prefix)){res.writeHead(404).end();return;}const f=decodeURIComponent(u.pathname.slice(prefix.length))||'index.html';let p=resolve(dir,f);if(!p.startsWith(dir+'/')){res.writeHead(404).end();return;}if(!existsSync(p))p=resolve(publicRoot,f);if(!existsSync(p)||!statSync(p).isFile()){res.writeHead(404).end();return;}res.setHeader('content-type',type[extname(p)]||'application/octet-stream');createReadStream(p).pipe(res);});await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const chrome=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].find(existsSync);assert.ok(chrome);const proc=spawn(chrome,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=0','--user-data-dir='+mkdtempSync(join(tmpdir(),'torre67-')),'--no-first-run','about:blank'],{stdio:['ignore','ignore','pipe']});const sleep=ms=>new Promise(r=>setTimeout(r,ms));let output='';proc.stderr.on('data',d=>output+=d.toString());let socket;
try{
 for(let i=0;i<100&&!output.includes('DevTools listening on');i++)await sleep(100);const d=new URL(output.match(/DevTools listening on (ws:\/\/[^\s]+)/)[1]);const target=(await (await fetch('http://'+d.host+'/json/list')).json()).find(x=>x.type==='page');socket=new WebSocket(target.webSocketDebuggerUrl);await new Promise((ok,fail)=>{socket.addEventListener('open',ok,{once:true});socket.addEventListener('error',fail,{once:true})});const inf=new Map();let seq=0;socket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&inf.has(m.id)){const f=inf.get(m.id);inf.delete(m.id);m.error?f.reject(Error(JSON.stringify(m.error))):f.resolve(m.result)}});const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;inf.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 async function wait(fn,label,ms=10000){const t=Date.now();while(Date.now()-t<ms){try{const x=await fn();if(x)return x}catch{}await sleep(120)}throw Error('Missing '+label+': '+String(await ev('document.body?.innerText?.slice(0,2000)')))}
 const tap=async(r)=>{assert.ok(r);await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x,y:r.y,id:1}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});};
 const point=sel=>ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;const r=e.getBoundingClientRect();for(let x=Math.round(Math.max(0,r.left)+5);x<Math.min(innerWidth,r.right)-4;x+=7)for(let y=Math.round(Math.max(0,r.top)+5);y<Math.min(innerHeight,r.bottom)-4;y+=7){let o=document.elementFromPoint(x,y);if(o===e||e.contains(o))return {x,y}}return null})()`);
 const selectTower=()=>ev(`(()=>{const e=document.querySelector('#e-torre');if(!e?.complete||!e.naturalWidth)return null;const r=e.getBoundingClientRect(),c=document.createElement('canvas');c.width=e.naturalWidth;c.height=e.naturalHeight;const g=c.getContext('2d');g.drawImage(e,0,0);const data=g.getImageData(0,0,c.width,c.height).data;let best=null;for(let x=Math.max(2,r.left+1);x<Math.min(innerWidth-2,r.right);x+=4)for(let y=Math.max(2,r.top+1);y<Math.min(innerHeight-2,r.bottom);y+=4){const at=document.elementFromPoint(x,y);if(at?.closest('button'))continue;const ix=Math.floor((x-r.left)/r.width*c.width),iy=Math.floor((y-r.top)/r.height*c.height);if(data[(iy*c.width+ix)*4+3]<240)continue;const dist=(x-r.left-r.width/2)**2+(y-r.top-r.height/2)**2;if(!best||dist<best.dist)best={x,y,dist};}return best})()`);
 const named=label=>ev(`(()=>{const label=${JSON.stringify(label)};for(const e of document.querySelectorAll('button')){if(![e.innerText?.trim(),e.getAttribute('aria-label')].includes(label))continue;const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;if(r.width&&r.height&&e.contains(document.elementFromPoint(x,y))&&!e.disabled)return {x,y}}return null})()`);
 const enter=()=>ev(`(()=>{for(const e of document.querySelectorAll('button')){if(!/^(entra|enter)(\\s|$)/i.test((e.innerText||e.getAttribute('aria-label')||'').trim()))continue;const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;if(r.width&&r.height&&e.contains(document.elementFromPoint(x,y))&&!e.disabled)return {x,y}}return null})()`);
 await send('Page.enable');await send('Runtime.enable');
 for(const [w,h] of [[393,852],[720,920]]){
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await send('Page.navigate',{url:'http://127.0.0.1:'+port+prefix+'fulmine/index.html'});
  await wait(()=>ev('!!window.FulmineTorre?.open && !!document.querySelector("#e-torre")'),'native city map');
  await sleep(350);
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
  for(let i=0;i<4;i++){
   await wait(()=>ev(`document.querySelector('.tf-room')?.dataset.piano=== '${i}'`),'floor '+i);
   await wait(()=>ev(`(()=>{const e=document.querySelector('.tf-floor[data-piano="${i}"] .tf-presidio-posa');return e?.complete&&e.naturalWidth===450&&e.src.includes('custode-r67-${i}')})()`),'civilian sprite '+i);
   if(i===0)await wait(()=>ev(`(()=>{const e=document.querySelector('.tf-floor[data-piano="0"] .tf-backdrop');return e?.complete&&e.naturalWidth===1024&&e.src.includes('piano-terra-r69')})()`),'closed-ceiling ground-floor art');
   if(i<3){const p=await wait(()=>point('.tf-room button[aria-label="Continua"]'),'dialogue continue');await tap(p);}
   await sleep(400);
   const shot=await send('Page.captureScreenshot',{format:'png'});const qa=join(dir,'fulmine','torre','qa');mkdirSync(qa,{recursive:true});writeFileSync(join(qa,w+'-'+i+'.png'),Buffer.from(shot.data,'base64'));
   if(i<3)await tap(await wait(()=>point('.tf-floor[data-piano="'+i+'"] .tf-stair-up'),'painted upward stair'));
  }
  await tap(await wait(()=>point('button.tf-sight'),'binoculars'));await wait(()=>ev('document.querySelector(".tf-room")?.dataset.ottica==="aperta"'),'native binoculars open');await tap(await wait(()=>point('button.tf-back-sight'),'return to summit'));
  for(let i=3;i>0;i--){await tap(await wait(()=>point('.tf-floor[data-piano="'+i+'"] .tf-stair-down'),'painted downward stair'));await wait(()=>ev(`document.querySelector('.tf-room')?.dataset.piano==='${i-1}'`),'native descent '+i);if(i>1)await tap(await wait(()=>point('.tf-room button[aria-label="Continua"]'),'close dialogue after descent'));}
  await tap(await wait(()=>point('.tf-exit'),'exit'));await wait(()=>ev('!document.querySelector("dialog.tf-room")'),'city restored following native exit');console.log('R69 TORRE native city entry, four floors, physical touch up/down, residents and lens: PASS '+w+'x'+h);
 }
}finally{socket?.close();proc.kill();server.close()}
