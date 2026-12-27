#!/usr/bin/env node
import {createServer} from 'node:http';import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';import {tmpdir} from 'node:os';import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'dist-staging'),out=resolve(process.argv[3]||'r94-crypt-native'),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';mkdirSync(out,{recursive:true});
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const PIN='8a878af22082e81c67c9040d38b6350ebfc93a92';
const WORKER="'use strict';\nconst PREFIX=\"/test7/collaudo-gioco/\", RAW=\"https://raw.githubusercontent.com/marcoteghini1988-ai/test7/8a878af22082e81c67c9040d38b6350ebfc93a92/dist-stage/\";\nconst load=()=>fetch(RAW+'asset-map.json',{mode:'cors',credentials:'omit',cache:'force-cache'}).then(async r=>{if(!r.ok)throw Error('Catalogo '+r.status);const m=await r.json();if(!m?.paths||!Object.hasOwn(m.paths,'gioco.html'))throw Error('Catalogo non valido');return m;});\nlet stored;\nconst catalog=()=>stored||=(load().catch(error=>{stored=null;throw error;}));\nself.addEventListener('install',e=>e.waitUntil(catalog().then(()=>self.skipWaiting())));\nself.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));\nself.addEventListener('fetch',event=>{\n const req=event.request,u=new URL(req.url);\n if(!['GET','HEAD'].includes(req.method)||u.origin!==self.location.origin||!u.pathname.startsWith(PREFIX))return;\n let path;\n try{path=u.pathname.slice(PREFIX.length).split('/').map(decodeURIComponent).join('/');}catch{return;}\n if(!path||path==='index.html'||(path==='stage-worker.js'||/^stage-worker-[a-f0-9]{40}\\.js$/.test(path))||path.includes('\\\\')||path.split('/').some(part=>part==='.'||part==='..'))return;\n if(path.endsWith('/'))path+='index.html';\n event.respondWith((async()=>{\n  try{\n   const m=await catalog();const headers=new Headers();\n   if(req.headers.has('Range'))headers.set('Range',req.headers.get('Range'));\n   const remote=path.split('/').map(encodeURIComponent).join('/');\n   const [shared,sharedMime]=Object.hasOwn(m.shared,path)?m.shared[path]:[];\n   const immutable=typeof shared==='string'&&shared.startsWith('https://raw.githubusercontent.com/marcoteghini1988-ai/test7/')&&\n    /^[a-f0-9]{40}$/.test(shared.split('/')[5]||'')&&shared===shared.split('/').slice(0,6).join('/')+'/public/'+remote;\n   if(!Object.hasOwn(m.paths,path)&&!immutable)return new Response('File non disponibile',{status:404});\n   const source=await fetch(immutable?shared:RAW+(path==='gioco.html'?'index.html':remote),{method:req.method,mode:'cors',credentials:'omit',headers,cache:'force-cache'});\n   if(!source.ok)return new Response('File non disponibile',{status:source.status});\n   const out=new Headers({'Content-Type':immutable?sharedMime:m.paths[path],'X-Content-Type-Options':'nosniff'});\n   for(const key of ['Accept-Ranges','Content-Range'])if(source.headers.has(key))out.set(key,source.headers.get(key));\n   return new Response(req.method==='HEAD'?null:source.body,{status:source.status,headers:out});\n  }catch{return new Response('Il collaudo non è riuscito a caricare questa risorsa.',{status:503});}\n })());\n});\n";
const LAUNCHER="<!doctype html><html lang=\"it\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Eclissi Stellare · Collaudo</title><style>body{background:#121c22;color:white;font:16px system-ui;margin:2em}</style></head><body><p id=\"status\">Avvio di Eclissi Stellare…</p><script>\n (async()=>{\n const status=document.getElementById('status');\n try{\n  if(!navigator.serviceWorker)throw Error();\n  const expected = new URL('./stage-worker-8a878af22082e81c67c9040d38b6350ebfc93a92.js',location.href).href;\n  const sw = navigator.serviceWorker;\n  await sw.register(expected,{scope:'./',updateViaCache:'none'});\n  await new Promise((ready,fail)=>{\n   const timeout=setTimeout(()=>{sw.removeEventListener('controllerchange',check);fail(Error('Timeout'));},24000);\n   function check(){\n    if(sw.controller?.scriptURL!==expected)return;\n    clearTimeout(timeout);sw.removeEventListener('controllerchange',check);ready();\n   }\n   sw.addEventListener('controllerchange',check);check();\n  });\n  const entry = new URLSearchParams(location.search).has('demoValigia') ? './valigia3d/index.html' : './gioco.html';\n  location.replace(entry+location.search+location.hash);\n }catch{status.textContent='Non riesco ad avviare il collaudo. Ricarica la pagina o prova un altro browser.';}\n })();</script></body></html>";
const compat=process.env.QA_COMPAT==='1',baseline=process.env.QA_BASELINE==='1';
const server=createServer((req,res)=>{const u=new URL(req.url,'http://127.0.0.1');
 if(u.pathname===prefix||u.pathname===prefix+'index.html'){res.setHeader('content-type','text/html');res.end(LAUNCHER);return;}
 if(u.pathname===prefix+'stage-worker-'+PIN+'.js'){res.setHeader('content-type','text/javascript');res.end(WORKER);return;}
 res.writeHead(404).end();
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const local='http://127.0.0.1:'+port+prefix+'index.html?v=qa-r126-arena';
const publicURL='https://marcoteghini1988-ai.github.io/test7/collaudo-gioco/index.html?v=aefda026&build=8b440ca';
const chrome=process.env.CHROME_BIN||['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].find(existsSync);assert.ok(chrome);const proc=spawn(chrome,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader',...(compat?['--disable-webgl','--disable-webgl2']:[]),'--remote-debugging-port=0','--user-data-dir='+mkdtempSync(join(tmpdir(),'crypt94-')),'--no-first-run','about:blank'],{stdio:['ignore','ignore','pipe']});const sleep=ms=>new Promise(r=>setTimeout(r,ms));let output='';proc.stderr.on('data',d=>output+=d.toString());let socket;
try{
 for(let i=0;i<350&&!output.includes('DevTools listening on')&&proc.exitCode===null;i++)await sleep(100);assert(output.includes('DevTools listening on'),'CDP browser unavailable '+output.slice(-2200));const d=new URL(output.match(/DevTools listening on (ws:\/\/[^\s]+)/)[1]);const target=(await (await fetch('http://'+d.host+'/json/list')).json()).find(x=>x.type==='page');socket=new WebSocket(target.webSocketDebuggerUrl);await new Promise((ok,fail)=>{socket.addEventListener('open',ok,{once:true});socket.addEventListener('error',fail,{once:true})});const inf=new Map();let seq=0,errors=[],dialogs=[],moduleUrls=[];const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;inf.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});socket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&inf.has(m.id)){const f=inf.get(m.id);inf.delete(m.id);m.error?f.reject(Error(JSON.stringify(m.error))):f.resolve(m.result)}else if(m.method==='Network.requestWillBeSent'&&/\/assets\/index-[A-Za-z0-9_-]+\.js(?:[?#]|$)/.test(m.params.request.url)){moduleUrls.push(m.params.request.url)}else if(m.method==='Runtime.exceptionThrown'){errors.push(m.params.exceptionDetails.text+' '+(m.params.exceptionDetails.exception?.description||''))}else if(m.method==='Page.javascriptDialogOpening'){dialogs.push(m.params.message);void send('Page.handleJavaScriptDialog',{accept:false});}});const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 async function wait(fn,label,ms=20000){const t=Date.now();while(Date.now()-t<ms){try{const x=await fn();if(x)return x}catch{}await sleep(180)}throw Error('Missing '+label+': '+String(await ev('document.body?.innerText?.slice(0,2000)')))}
 const rect=sel=>ev(`(()=>{const sel=${JSON.stringify(sel)};function f(doc,dx=0,dy=0){for(const e of doc.querySelectorAll(sel)){const r=e.getBoundingClientRect();const cs=doc.defaultView.getComputedStyle(e);if(r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'&&!e.disabled){return {x:r.x+r.width/2+dx,y:r.y+r.height/2+dy,w:r.width,h:r.height,text:e.textContent,aria:e.getAttribute('aria-label'),checked:e.getAttribute('aria-checked'),background:cs.backgroundColor}}}for(const fr of doc.querySelectorAll('iframe')){try{const r=fr.getBoundingClientRect();const a=f(fr.contentDocument,dx+r.x,dy+r.y);if(a)return a}catch{}}return null}return f(document)})()`);const byText=rx=>ev(`(()=>{const re=new RegExp(${JSON.stringify(rx)},'i');function f(doc,dx=0,dy=0){for(const e of doc.querySelectorAll('button')){const r=e.getBoundingClientRect(),cs=doc.defaultView.getComputedStyle(e);if(r.width&&r.height&&cs.visibility!=='hidden'&&cs.display!=='none'&&!e.disabled&&re.test((e.innerText||e.getAttribute('aria-label')||'').trim()))return {x:r.x+r.width/2+dx,y:r.y+r.height/2+dy,text:e.innerText}}for(const fr of doc.querySelectorAll('iframe')){try{const r=fr.getBoundingClientRect(),a=f(fr.contentDocument,dx+r.x,dy+r.y);if(a)return a}catch{}}return null}return f(document)})()`);
 const tap=async(r)=>{assert.ok(r);await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x,y:r.y,id:1}]});await sleep(75);await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});};const hit=async(sel)=>tap(await wait(()=>rect(sel),sel));const capture=async(name)=>{const shot=await send('Page.captureScreenshot',{format:'png'});writeFileSync(join(out,name+'.png'),Buffer.from(shot.data,'base64'));};
 const settings='button[title="Impostazioni"],button[aria-label="Impostazioni"],button[title="Settings"],button[aria-label="Settings"]';
 await send('Page.enable');await send('Runtime.enable');await send('Network.enable');



 const width=Number(process.env.QA_WIDTH||393),height=width===720?920:852;
 const report={width,height,compat,baseline,steps:[],errors,dialogs,moduleUrls};
 const touchRect=sel=>ev(`(()=>{const sel=${JSON.stringify(sel)};function hit(d,e,x,y){let n=d.elementFromPoint(x,y);while(n?.shadowRoot){let k=n.shadowRoot.elementFromPoint(x,y);if(!k||k===n)break;n=k;}return n&&(n===e||e.contains(n));}
 function query(root,sel){const a=[...root.querySelectorAll(sel)];for(const e of root.querySelectorAll('*'))if(e.shadowRoot)a.push(...query(e.shadowRoot,sel));return a;}
 function f(d,dx=0,dy=0,sx=1,sy=1,check=()=>true){
  for(const e of query(d,sel)){const b=e.getBoundingClientRect(),c=d.defaultView.getComputedStyle(e);if(!b.width||!b.height||c.visibility==='hidden'||c.display==='none'||e.disabled||e.closest('[inert],[hidden],[aria-hidden=true]'))continue;
   for(const fy of [.50,.68,.33,.80,.20])for(const fx of [.50,.34,.65,.20,.80]){const x=b.x+b.width*fx,y=b.y+b.height*fy;if(x<8||x>d.defaultView.innerWidth-8||y<8||y>d.defaultView.innerHeight-8||!hit(d,e,x,y)||!check(x,y))continue;return{x:dx+x*sx,y:dy+y*sy,w:b.width*sx,h:b.height*sy,aria:e.getAttribute('aria-label'),text:e.textContent};}
  }
  for(const fr of d.querySelectorAll('iframe'))try{if(fr.closest('[inert],[hidden],[aria-hidden=true]'))continue;const b=fr.getBoundingClientRect(),x=b.width/fr.offsetWidth||1,y=b.height/fr.offsetHeight||1;const a=f(fr.contentDocument,dx+(b.x+fr.clientLeft*x)*sx,dy+(b.y+fr.clientTop*y)*sy,sx*x,sy*y,(cx,cy)=>{const px=b.x+fr.clientLeft*x+cx*x,py=b.y+fr.clientTop*y+cy*y;return hit(d,fr,px,py)&&check(px,py)});if(a)return a;}catch{}
  return null;
 }return f(document)})()`);
 async function closeMap(){
  for(let n=0;n<3;n++){
   const home=await touchRect('button.map-village-in-scene');const grip=await touchRect('button.pull-grip[aria-expanded=true]');
   if(!home&&!grip)return;
   await tap(home||grip);await sleep(850);
  }
  await wait(async()=>!(await touchRect('button.map-village-in-scene'))&&!(await touchRect('button.pull-grip[aria-expanded=true]')),'closed map',10000);
 }
 async function startPage(){
  const target=await wait(async()=>await byText('ENTRA ALLA BASE|ENTER.*BASE')||await touchRect('button[data-edificio-home="museum"]'),'base splash or existing Home',65000);
  if(await byText('ENTRA ALLA BASE|ENTER.*BASE'))await tap(target);
  const t=Date.now();while(Date.now()-t<55000){
   await closeMap();const b=await touchRect('button[data-edificio-home="museum"]');if(b)return b;
   const input=await rect('input[type="text"]:not([hidden]),input:not([type]):not([hidden])');
   if(input){await tap(input);await send('Input.insertText',{text:'Collaudo R126'});const conf=await byText('CONFERMA.*ENTRA|CONFIRM.*ENTER');if(conf)await tap(conf);}
   const skip=await byText('^Salta$|^Skip$|^Avanti$|^Next$|^Continua$|^Continue$');if(skip)await tap(skip);await sleep(300);
  }
  return await wait(()=>touchRect('button[data-edificio-home="museum"]'),'native Crypt building',35000);
 }

 const modes=['normal','wagers','arenas','daily','elite'],requires={normal:1,wagers:2,arenas:3,daily:3,elite:4};
 const roomState=()=>ev(`(()=>{const n=document.querySelector('.arena-room'),c=n?.querySelector('canvas'),d=n?.querySelector('dialog'),play=n?.querySelector('.arena-actions button:last-child');if(!n||!c)return null;return{mode:n.dataset.mode,level:Number(n.dataset.r126ArenaLevel),required:Number(n.dataset.r126RequiresLevel),locked:n.dataset.r126Locked,projection:c.dataset.arenaProjection,canvasLocked:c.dataset.r126Locked,gateOpen:Number(c.dataset.r126GateOpen),orbit:Number(c.dataset.orbitPosition),ready:n.dataset.arenaPortalReady,lockedReady:n.dataset.r126LockedReady,disabled:!!play?.disabled,guide:d?.open&&d.dataset.r126Guide==='true',dialog:d?.open,portrait:d?.querySelector('img')?.src,text:d?.innerText?.slice(0,1200),status:n.querySelector('.arena-status')?.textContent,play:play?.textContent,canvasWidth:c.width,canvasHeight:c.height}})()`);
 async function waitState(level,mode){
  return wait(async()=>{const v=await roomState();if(!v||v.level!==level||v.mode!==mode||!v.projection||!Number.isFinite(v.gateOpen)||Math.abs(v.orbit-Math.round(v.orbit))>.08)return null;const locked=level<requires[mode];return locked?v.gateOpen===0?v:null:v.gateOpen>=.998?v:null},'native level '+level+' mode '+mode+' settled',75000)
 }
 async function selectHomeArena(){
  for(let n=0;n<3;n++){
   await closeMap();
   const fs='.r112-fallback-building[data-edificio-home="arena"]';
   const fallback=await touchRect(fs);
   if(fallback){
    if(!await rect(fs+'[aria-pressed=true]')){await tap(fallback);await sleep(550)}
    const a=await touchRect('.r112-fallback-actions button:nth-child(2)');
    if(a)return true;
   }
   const b=await touchRect('button[data-edificio-home=arena]');if(!b)continue;await tap(b);await sleep(600);
   if(await touchRect('button.enter,button#enter'))return false;
  }
  throw Error('Arena Home selection unavailable');
 }
 async function enterArena(){
  const fallback=await selectHomeArena();
  const target=await wait(()=>touchRect(fallback?'.r112-fallback-actions button:nth-child(2)':'button.enter,button#enter'),'Arena actual enter',20000);await tap(target);
  await wait(()=>roomState(),'Arena room',60000);
 }
 async function exitArena(){
  const target=await wait(()=>touchRect('.eclissi-room-return'),'return Home',25000);await tap(target);await wait(async()=>!(await roomState()),'Arena exited',20000);await sleep(550);await closeMap();
 }
 async function upgrade(next){
  const fallback=await selectHomeArena();
  const target=await wait(()=>touchRect(fallback?'.r112-fallback-actions button:nth-child(3)':'button.up,button#upgrade'),'native upgrade',15000);await tap(target);
  await wait(()=>touchRect('dialog.r109-home-upgrade[open] footer button:last-child'),'native quote upgrade '+next,25000);await capture('upgrade-'+next+'-quote-'+width);
  for(let j=0;j<2;j++){const yes=await touchRect('dialog.r109-home-upgrade[open] footer button:last-child');if(!yes)break;await tap(yes);await sleep(550)}
  await wait(async()=>!(await rect('dialog.r109-home-upgrade[open]'))&&!await rect('.home-shop-upgrade-sheet'),'upgrade confirmed '+next,25000);await sleep(700);
 }
 async function swipeRight(){
  const b=await wait(()=>rect('.arena-view canvas'),'actual arena canvas');const x1=b.x-b.w*.29,x2=b.x+b.w*.29,y=b.y+b.h*.08;
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x1,y,id:1}]});
  for(let k=1;k<=15;k++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x1+(x2-x1)*k/15,y,id:1}]});await sleep(24)}
  await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }
 async function swipeLeft(){
  const b=await wait(()=>rect('.arena-view canvas'),'actual arena canvas');const x1=b.x+b.w*.29,x2=b.x-b.w*.29,y=b.y+b.h*.08;
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x1,y,id:1}]});for(let k=1;k<=15;k++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x1+(x2-x1)*k/15,y,id:1}]});await sleep(24)}await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }
 async function closeInfo(){
  const c=await wait(()=>touchRect('.arena-room dialog[open] header button'),'close guide/Info');await tap(c);await wait(async()=>!(await roomState())?.dialog,'closed guide');
 }
 async function checkDoor(level,mode,seen){
  const locked=level<requires[mode];let v=await waitState(level,mode);
  assert.equal(v.required,requires[mode]);assert.equal(v.locked,String(locked));assert.equal(v.canvasLocked,String(locked));assert.equal(v.disabled,locked);
  if(!locked&&!seen.has(mode)){
   const g=await wait(async()=>{const q=await roomState();return q?.guide?q:null},'first guide '+mode,20000);
   assert.ok(g.portrait.endsWith('r126-arena-'+mode+'-portrait.webp'));assert.ok(g.text.length>20);
   await wait(()=>ev("!!document.querySelector('.arena-room dialog[open] img')?.naturalWidth"),'guide image rendered');
   await capture('level'+level+'-'+mode+'-first-guide-'+width);seen.add(mode);await closeInfo();
  }else{
   await sleep(600);v=await roomState();assert.ok(!v.guide,'guide repeated or shown while locked '+mode+' '+level);
  }
  v=await waitState(level,mode);assert.equal(v.ready,locked?'false':'true');assert.equal(v.lockedReady,locked?'true':'false');assert.ok(await touchRect('.arena-actions button:first-child'),'visible Info for settled gate');
  await capture('level'+level+'-'+mode+'-'+(locked?'locked':'open')+'-'+width);
  if(locked){
   const b=await ev(`(()=>{const e=document.querySelector('.arena-actions button:last-child'),r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
   await tap(b);await sleep(400);const still=await roomState();assert.equal(still.mode,mode);assert.equal(still.locked,'true');assert.equal(still.gateOpen,0);assert.ok(!still.guide);
  }
  // Manual Info is always accessible, even a locked door; it does not mark the first-visit guide.
  if(mode==='wagers'||mode==='normal'||mode==='elite'){
   await tap(await wait(()=>touchRect('.arena-actions button:first-child'),'native Info '+mode));
   await wait(async()=>{const q=await roomState();return q?.dialog?q:null},'manual info '+mode);const info=await roomState();assert.ok(!info.guide);assert.ok(info.portrait.endsWith('r126-arena-'+mode+'-portrait.webp'));await closeInfo();
  }
  report.steps.push({phase:'door',level,mode,locked,gateOpen:v.gateOpen,disabled:v.disabled,actual:v,seen:[...seen]});
 }
 try{
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await send('Page.navigate',{url:local});await startPage();await closeMap();assert.ok((await ev('navigator.serviceWorker.controller?.scriptURL'))?.endsWith('stage-worker-'+PIN+'.js'));
  const seen=new Set();
  for(let level=1;level<=4;level++){
   await enterArena();await checkDoor(level,'normal',seen);
   for(const mode of modes.slice(1)){await swipeRight();await checkDoor(level,mode,seen);}
   // Confirm reverse swipe preserves gate state/direction and does not repeat guidance.
   await swipeLeft();const reverse=await waitState(level,'daily');assert.equal(reverse.locked,String(level<3));assert.ok(!reverse.guide);
   await exitArena();if(level<4)await upgrade(level+1);
  }
  assert.equal(seen.size,5,'five unique guides');report.guideFlags=await ev("JSON.parse(localStorage.getItem('eclissi.arena.attendant-guides.v1')||'{}')");
  assert.ok(modes.every(k=>report.guideFlags[k]===true),'saved first-visit flags');
  // Native wager/Elite controls must reach the actual established confirmation UI, not an altered action.
  await enterArena();await waitState(4,'normal');await swipeRight();await waitState(4,'wagers');
  await tap(await wait(()=>touchRect('.arena-actions button:last-child'),'wagers Gioca'));
  await wait(()=>rect('dialog.r7-arena-desk[open]'),'real wager confirmation desk',25000);await capture('wagers-real-action-'+width);
  report.steps.push({phase:'wager-action',visible:true,text:await ev("document.querySelector('dialog.r7-arena-desk')?.innerText?.slice(0,1200)")});
  // Reload preserves level and seen flags and avoids entering any battle.
  await send('Page.navigate',{url:local});await startPage();await enterArena();await waitState(4,'normal');await swipeLeft();await waitState(4,'elite');
  await tap(await wait(()=>touchRect('.arena-actions button:last-child'),'elite Gioca'));
  await wait(()=>rect('dialog.r14-elite-confirm[open]'),'real Elite confirmation',25000);await capture('elite-real-action-'+width);
  report.steps.push({phase:'elite-action',visible:true,text:await ev("document.querySelector('dialog.r14-elite-confirm')?.innerText?.slice(0,1200)")});
  assert.ok(!errors.some(x=>/SyntaxError|Cannot redefine|Invalid hook|r126Arena/.test(x)),JSON.stringify(errors));
  console.log('R126 PASS real Home arena levels 1–4, 20 gate checks, five guides, real upgrades and confirmation panels',width,height);
  writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
 }catch(e){try{report.error=String(e);report.diagnostics=await ev('document.body?.innerText?.slice(0,2500)');report.room=await roomState()}catch{}try{await capture('failure-'+width)}catch{}writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));throw e;}
}finally{socket?.close();proc.kill();server.close();}
