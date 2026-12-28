#!/usr/bin/env node
import {createServer} from 'node:http';import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';import {tmpdir} from 'node:os';import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'dist-staging'),out=resolve(process.argv[3]||'r94-crypt-native'),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';mkdirSync(out,{recursive:true});
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const PIN='e99bee2c1e11bec87627e45db9473128979c77b5';
const WORKER="'use strict';\nconst PREFIX=\"/test7/collaudo-gioco/\", RAW=\"https://raw.githubusercontent.com/marcoteghini1988-ai/test7/e99bee2c1e11bec87627e45db9473128979c77b5/dist-stage/\";\nconst load=()=>fetch(RAW+'asset-map.json',{mode:'cors',credentials:'omit',cache:'force-cache'}).then(async r=>{if(!r.ok)throw Error('Catalogo '+r.status);const m=await r.json();if(!m?.paths||!Object.hasOwn(m.paths,'gioco.html'))throw Error('Catalogo non valido');return m;});\nlet stored;\nconst catalog=()=>stored||=(load().catch(error=>{stored=null;throw error;}));\nself.addEventListener('install',e=>e.waitUntil(catalog().then(()=>self.skipWaiting())));\nself.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));\nself.addEventListener('fetch',event=>{\n const req=event.request,u=new URL(req.url);\n if(!['GET','HEAD'].includes(req.method)||u.origin!==self.location.origin||!u.pathname.startsWith(PREFIX))return;\n let path;\n try{path=u.pathname.slice(PREFIX.length).split('/').map(decodeURIComponent).join('/');}catch{return;}\n if(!path||path==='index.html'||(path==='stage-worker.js'||/^stage-worker-[a-f0-9]{40}\\.js$/.test(path))||path.includes('\\\\')||path.split('/').some(part=>part==='.'||part==='..'))return;\n if(path.endsWith('/'))path+='index.html';\n event.respondWith((async()=>{\n  try{\n   const m=await catalog();const headers=new Headers();\n   if(req.headers.has('Range'))headers.set('Range',req.headers.get('Range'));\n   const remote=path.split('/').map(encodeURIComponent).join('/');\n   const [shared,sharedMime]=Object.hasOwn(m.shared,path)?m.shared[path]:[];\n   const immutable=typeof shared==='string'&&shared.startsWith('https://raw.githubusercontent.com/marcoteghini1988-ai/test7/')&&\n    /^[a-f0-9]{40}$/.test(shared.split('/')[5]||'')&&shared===shared.split('/').slice(0,6).join('/')+'/public/'+remote;\n   if(!Object.hasOwn(m.paths,path)&&!immutable)return new Response('File non disponibile',{status:404});\n   const source=await fetch(immutable?shared:RAW+(path==='gioco.html'?'index.html':remote),{method:req.method,mode:'cors',credentials:'omit',headers,cache:'force-cache'});\n   if(!source.ok)return new Response('File non disponibile',{status:source.status});\n   const out=new Headers({'Content-Type':immutable?sharedMime:m.paths[path],'X-Content-Type-Options':'nosniff'});\n   for(const key of ['Accept-Ranges','Content-Range'])if(source.headers.has(key))out.set(key,source.headers.get(key));\n   return new Response(req.method==='HEAD'?null:source.body,{status:source.status,headers:out});\n  }catch{return new Response('Il collaudo non è riuscito a caricare questa risorsa.',{status:503});}\n })());\n});\n";
const LAUNCHER="<!doctype html><html lang=\"it\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Eclissi Stellare · Collaudo</title><style>body{background:#121c22;color:white;font:16px system-ui;margin:2em}</style></head><body><p id=\"status\">Avvio di Eclissi Stellare…</p><script>\n (async()=>{\n const status=document.getElementById('status');\n try{\n  if(!navigator.serviceWorker)throw Error();\n  const expected = new URL('./stage-worker-e99bee2c1e11bec87627e45db9473128979c77b5.js',location.href).href;\n  const sw = navigator.serviceWorker;\n  await sw.register(expected,{scope:'./',updateViaCache:'none'});\n  await new Promise((ready,fail)=>{\n   const timeout=setTimeout(()=>{sw.removeEventListener('controllerchange',check);fail(Error('Timeout'));},24000);\n   function check(){\n    if(sw.controller?.scriptURL!==expected)return;\n    clearTimeout(timeout);sw.removeEventListener('controllerchange',check);ready();\n   }\n   sw.addEventListener('controllerchange',check);check();\n  });\n  const entry = new URLSearchParams(location.search).has('demoValigia') ? './valigia3d/index.html' : './gioco.html';\n  location.replace(entry+location.search+location.hash);\n }catch{status.textContent='Non riesco ad avviare il collaudo. Ricarica la pagina o prova un altro browser.';}\n })();</script></body></html>";
const compat=process.env.QA_COMPAT==='1',baseline=process.env.QA_BASELINE==='1';
const server=createServer((req,res)=>{const u=new URL(req.url,'http://127.0.0.1');
 if(u.pathname===prefix||u.pathname===prefix+'index.html'){res.setHeader('content-type','text/html');res.end(LAUNCHER);return;}
 if(u.pathname===prefix+'stage-worker-'+PIN+'.js'){res.setHeader('content-type','text/javascript');res.end(WORKER);return;}
 res.writeHead(404).end();
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const local='http://127.0.0.1:'+port+prefix+'index.html?v=qa-r131-cryptslots&finale=1';
const publicURL='https://marcoteghini1988-ai.github.io/test7/collaudo-gioco/index.html?v=aefda026&build=8b440ca';
const chrome=process.env.CHROME_BIN||['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].find(existsSync);assert.ok(chrome);const proc=spawn(chrome,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader',...(compat?['--disable-webgl','--disable-webgl2']:[]),'--remote-debugging-port=0','--user-data-dir='+mkdtempSync(join(tmpdir(),'crypt94-')),'--no-first-run','about:blank'],{stdio:['ignore','ignore','pipe']});const sleep=ms=>new Promise(r=>setTimeout(r,ms));let output='';proc.stderr.on('data',d=>output+=d.toString());let socket;
try{
 for(let i=0;i<350&&!output.includes('DevTools listening on')&&proc.exitCode===null;i++)await sleep(100);assert(output.includes('DevTools listening on'),'CDP browser unavailable '+output.slice(-2200));const d=new URL(output.match(/DevTools listening on (ws:\/\/[^\s]+)/)[1]);const target=(await (await fetch('http://'+d.host+'/json/list')).json()).find(x=>x.type==='page');socket=new WebSocket(target.webSocketDebuggerUrl);await new Promise((ok,fail)=>{socket.addEventListener('open',ok,{once:true});socket.addEventListener('error',fail,{once:true})});const inf=new Map();let seq=0,errors=[],dialogs=[],moduleUrls=[];const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;inf.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});socket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&inf.has(m.id)){const f=inf.get(m.id);inf.delete(m.id);m.error?f.reject(Error(JSON.stringify(m.error))):f.resolve(m.result)}else if(m.method==='Network.requestWillBeSent'&&/\/assets\/index-[A-Za-z0-9_-]+\.js(?:[?#]|$)/.test(m.params.request.url)){moduleUrls.push(m.params.request.url)}else if(m.method==='Runtime.exceptionThrown'){errors.push(m.params.exceptionDetails.text+' '+(m.params.exceptionDetails.exception?.description||''))}else if(m.method==='Page.javascriptDialogOpening'){dialogs.push(m.params.message);void send('Page.handleJavaScriptDialog',{accept:false});}});const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 async function wait(fn,label,ms=20000){const t=Date.now();while(Date.now()-t<ms){try{const x=await fn();if(x)return x}catch{}await sleep(180)}throw Error('Missing '+label+': '+String(await ev('document.body?.innerText?.slice(0,2000)')))}
 const rect=sel=>ev(`(()=>{const sel=${JSON.stringify(sel)};function f(doc,dx=0,dy=0){for(const e of doc.querySelectorAll(sel)){const r=e.getBoundingClientRect();const cs=doc.defaultView.getComputedStyle(e);if(r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'&&!e.disabled){return {x:r.x+r.width/2+dx,y:r.y+r.height/2+dy,w:r.width,h:r.height,text:e.textContent,aria:e.getAttribute('aria-label'),checked:e.getAttribute('aria-checked'),background:cs.backgroundColor}}}for(const fr of doc.querySelectorAll('iframe')){try{const r=fr.getBoundingClientRect();const a=f(fr.contentDocument,dx+r.x,dy+r.y);if(a)return a}catch{}}return null}return f(document)})()`);const byText=rx=>ev(`(()=>{const re=new RegExp(${JSON.stringify(rx)},'i');function f(doc,dx=0,dy=0){for(const e of doc.querySelectorAll('button')){const r=e.getBoundingClientRect(),cs=doc.defaultView.getComputedStyle(e);if(r.width&&r.height&&cs.visibility!=='hidden'&&cs.display!=='none'&&!e.disabled&&re.test((e.innerText||e.getAttribute('aria-label')||'').trim()))return {x:r.x+r.width/2+dx,y:r.y+r.height/2+dy,text:e.innerText}}for(const fr of doc.querySelectorAll('iframe')){try{const r=fr.getBoundingClientRect(),a=f(fr.contentDocument,dx+r.x,dy+r.y);if(a)return a}catch{}}return null}return f(document)})()`);
 const tap=async(r)=>{assert.ok(r);await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x,y:r.y,id:1}]});await sleep(75);await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});};const hit=async(sel)=>tap(await wait(()=>touchRect(sel),sel));const capture=async(name)=>{const shot=await send('Page.captureScreenshot',{format:'png'});writeFileSync(join(out,name+'.png'),Buffer.from(shot.data,'base64'));};
 const settings='button[title="Impostazioni"],button[aria-label="Impostazioni"],button[title="Settings"],button[aria-label="Settings"]';
 await send('Page.enable');await send('Runtime.enable');await send('Network.enable');



 const width=Number(process.env.R143_WIDTH||393),height=width===720?920:852;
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
  await wait(async()=>{if(await ev("document.body?.innerText?.includes('Non riesco ad avviare')")){await send('Page.navigate',{url:local});await sleep(2500);return false}return await ev("!!document.querySelector('#root')||document.body?.innerText?.includes('ENTRA ALLA BASE')")},'launch settled',90000);
  const target=await wait(async()=>await byText('ENTRA ALLA BASE|ENTER.*BASE')||await touchRect('button[data-edificio-home="museum"]'),'base splash or existing Home',65000);
  if(await byText('ENTRA ALLA BASE|ENTER.*BASE'))await tap(target);
  const t=Date.now();while(Date.now()-t<55000){
   await closeMap();const b=await touchRect('button[data-edificio-home="museum"]');if(b)return b;
   const input=await rect('input[type="text"]:not([hidden]),input:not([type]):not([hidden])');
   if(input){await tap(input);await send('Input.insertText',{text:'Collaudo R131'});const conf=await byText('CONFERMA.*ENTRA|CONFIRM.*ENTER');if(conf)await tap(conf);}
   const skip=await byText('^Salta$|^Skip$|^Avanti$|^Next$|^Continua$|^Continue$');if(skip)await tap(skip);await sleep(300);
  }
  return await wait(()=>touchRect('button[data-edificio-home="museum"]'),'native Crypt building',35000);
 }
 async function enterBuilding(id){
  const entered=()=>id==='museum'?rect('.r127-crypt-gate-wrap'):rect('.bay-stage');
  for(let attempt=0;attempt<3;attempt++){
   await closeMap();
   const fs='.r112-fallback-building[data-edificio-home="'+id+'"]';
   const fallback=await touchRect(fs);
   if(fallback){
    const selected=await rect(fs+'[aria-pressed="true"]');if(!selected)await tap(fallback);await sleep(400);
    if(await entered())return;
    if(await touchRect('button.map-village-in-scene'))continue;
    const picked=await wait(async()=>await touchRect(fs+'[aria-pressed=true]')||await touchRect('.r112-fallback-actions button:nth-child(2)'),'fallback selected '+id,12000);
    assert.ok(picked,'fallback selection');
    await tap(await wait(()=>touchRect('.r112-fallback-actions button:nth-child(2)'),'exact fallback Enter '+id,15000));
    await sleep(350);return;
   }
   const sel='button[data-edificio-home="'+id+'"]';
   const t=await wait(()=>touchRect(sel),'native building '+id,40000);const selected=await rect(sel+'[aria-pressed="true"]');if(!selected)await tap(t);await sleep(350);
   if(await entered())return;
   if(await touchRect('button.map-village-in-scene'))continue;
   const enter=await wait(async()=>await touchRect(id==='museum'?'.crypt-access .crypt-key,button.enter,button#enter':'button.enter,button#enter')||await byText(id==='museum'?'Enter.*Crypt|Entra.*Cripta|^Entra$|^Enter$':'^Entra$|^Enter$'),'native Enter '+id,15000);
   await tap(enter);await sleep(350);return;
  }
  throw Error('Could not select '+id+' without opening map');
 }
 const stage=()=>ev(`(()=>{const n=document.querySelector('.crypt-lab'),c=n?.querySelector('.crypt-look canvas');return n?{focus:n.dataset.r94Focus,header:!!n.querySelector('header button'),key:c?.dataset.r94SpinningModel,spin:Number(c?.dataset.motherSpin),keys:c?.dataset.motherModelKeys,models:c?.dataset.models,walk:c?.dataset.walk,ready:c?.dataset.ready,title:n.querySelector('footer strong')?.textContent,flat:!!n.querySelector('.crypt-cpu'),w:n.getBoundingClientRect().width,h:n.getBoundingClientRect().height,images:[...n.querySelectorAll('img')].map(i=>({loaded:i.complete&&i.naturalWidth>0,src:i.getAttribute('src')}))}:null})()`);
 const checkApp=()=>ev(`(()=>({entry:[...document.querySelectorAll('script[type="module"][src]')].map(x=>x.src),resources:performance.getEntriesByType('resource').map(e=>e.name).filter(s=>/\\/assets\\/index-[A-Za-z0-9_-]+\\.js(?:[?#]|$)/.test(s)),native:window.__eclissiR90Native===window.__r124NativeRef,music:window.__eclissiR85Music===window.__r124MusicRef,root:document.querySelector('#root')?.childElementCount,worker:navigator.serviceWorker.controller?.scriptURL}))()`);
 const checkIdentity=async phase=>{const a=await checkApp();report.steps.push({phase,...a});assert.ok(a.root,'React root empty');assert.equal(a.native,true,'native audio instance replaced');assert.equal(a.music,true,'music instance replaced');assert.equal(a.entry.length,1);assert.ok(!new URL(a.entry[0]).search&&!new URL(a.entry[0]).hash,'main module not canonical');assert.equal(new Set(a.resources).size,1,'main module has multiple URL identities');assert.ok(a.resources.every(s=>!new URL(s).search&&!new URL(s).hash));assert.ok(!errors.some(x=>/Cannot redefine property|Invalid hook call/.test(x)),JSON.stringify(errors));};

const city='luce',citySel='iframe[data-territorio="luce"]',rec={width,height,city,checks:[],result:'FAIL'};
const evCity=expression=>ev('document.querySelector('+JSON.stringify(citySel)+').contentWindow.eval('+JSON.stringify(expression)+')');
async function visit(){await closeMap();await tap(await wait(()=>touchRect('button.pull-grip'),'open map'));await sleep(1000);let h=await wait(()=>touchRect('button.collaudo2040-hotspot[data-territorio="'+city+'"]'),'city hotspot '+city,25000);await tap(h);await sleep(1200);if(!await ev('!!document.querySelector('+JSON.stringify(citySel)+')'))await ev('document.querySelector('+JSON.stringify('button.collaudo2040-hotspot[data-territorio="'+city+'"]')+').click()');await wait(()=>ev('!!document.querySelector('+JSON.stringify(citySel)+')?.contentDocument?.querySelector("#app")'),'native city root',40000);await sleep(1200)}

const get=side=>evCity(`(()=>{const d=document.querySelector('dialog.luce-plant[open]'),a=d?.querySelector('.r134-crew-layer[data-station="${side}"]');if(!a)return null;const p=a.parentElement.getBoundingClientRect(),r=a.querySelector('.r134-central-worker').getBoundingClientRect(),slot=[...d.querySelectorAll('.luce-art-pane[data-view="${side}"] .luce-vano')].map(e=>e.getBoundingClientRect().toJSON());return {...a.dataset,box:r.toJSON(),surface:p.toJSON(),slots:slot,hidden:a.hidden,phase:d.dataset.phase}})()`);
const sample=async(side,task,mode)=>wait(async()=>{let x=await get(side);return x&&!x.hidden&&x.r134Task===task&&(!mode||x.r134Mode===mode)&&(task==='work'||task==='tool'?!!x.r134Contact:true)&&x},side+':'+task+':'+mode,60000);
async function record(side,task,name,n=13,delay=300){const rows=[];for(let i=0;i<n;i++){const a=await get(side);rows.push(a);const data=await evCity(`document.querySelector('.r134-crew-layer[data-station="${side}"] canvas')?.toDataURL('image/png')`);if(data)writeFileSync(join(out,width+'-'+side+'-'+name+'-'+String(i).padStart(2,'0')+'.png'),Buffer.from(data.split(',')[1],'base64'));if(i===0||i===Math.floor(n/2)||i===n-1)await capture(width+'-'+side+'-'+name+'-room-'+i);await sleep(delay)}return rows}
try{
 await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 await send('Page.navigate',{url:local});await startPage();
 await ev("(()=>{const k='eclissi-stage-2040-centrale-v1:Luce',s=JSON.parse(localStorage.getItem(k)||'null')||{level:0,energy:0,credits:0,last:Date.now()/1000,revision:0,receipt:null};s.level=1;s.luceEnergyLevel=1;s.luceJobs={crediti:null,energia:null};localStorage.setItem(k,JSON.stringify(s));return true})()");
 await visit();const building=await wait(()=>touchRect('button[data-edificio="central"],button[data-edificio="production"],button[data-edificio="centrale"],button[data-edificio="plant"]'),'Centrale Tre Lampade exterior',30000);await tap(building);await sleep(500);
 await tap(await wait(()=>touchRect('button.enter,button#enter'),'Centrale Enter',30000));await wait(()=>evCity("!!document.querySelector('dialog.luce-plant[open]')"),'native Central room',30000);
 for(const [i,side] of ['crediti','energia'].entries()){
  if(i){const y=height*.4;await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:width*.76,y,id:7}]});for(let j=1;j<=10;j++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:width*(.76-j*.053),y,id:7}]});await sleep(35)}await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await wait(()=>evCity("document.querySelector('dialog.luce-plant')?.dataset.chamber==='energia'"),'native energy chamber')}
  const entryRows=[];
  // The actual worker is shown from the aisle before it begins its approach.
  // The other pane already holds a painted worker before scrolling to it.
  for(let n=0;n<125;n++){
   const a=await get(side);if(a){
    entryRows.push(a);
    if(entryRows.length===1||a.r147Entry==='approach'&&entryRows.filter(x=>x.r147Entry==='approach').length===6)await capture(width+'-'+side+'-entry-'+entryRows.length);
    if(a.r147Entry==='arrived'){await capture(width+'-'+side+'-entry-arrived');break}
   }
   await sleep(70);
  }
  const movingEntry=entryRows.filter(a=>a.r147Entry==='approach'&&a.r134Task==='walk');
  assert.ok(entryRows.some(a=>a.r147Entry==='aisle'&&a.r134Ready==='true'),'whole pose already painted in aisle: '+side+' '+JSON.stringify(entryRows.slice(0,3)));
  assert.ok(movingEntry.length>=4,'actual walk approach '+side);
  assert.ok(Math.max(...movingEntry.map(a=>a.box.x))-Math.min(...movingEntry.map(a=>a.box.x))>18,'actual physical arrival distance '+side);
  assert.ok(Math.max(...movingEntry.map(a=>a.box.height))-Math.min(...movingEntry.map(a=>a.box.height))<.2,'height remains fixed '+side);
  assert.ok(Math.max(...movingEntry.map(a=>a.box.width))-Math.min(...movingEntry.map(a=>a.box.width))<.2,'width remains fixed '+side);
  assert.ok(Math.max(...movingEntry.map(a=>+a.r134Y))-Math.min(...movingEntry.map(a=>+a.r134Y))<.005,'same dry aisle floor '+side);
  const first=await sample(side,'work','deposito');assert.equal(first.r143Art,'native-whole-pose');
  assert.equal(first.r147Entry,'arrived');
  assert.equal(await evCity("document.querySelectorAll('dialog.luce-plant .luce-art-pane[data-attiva] .r134-crew-layer:not([hidden])').length"),1,'exactly one active room worker');
  assert.equal(await evCity("document.querySelectorAll('dialog.luce-plant .r134-crew-layer[data-r134-ready=true]:not([hidden])').length"),2,'adjacent room prepainted, not respawned on swipe');
  assert.equal(await evCity("Array.from(document.querySelectorAll('dialog.luce-plant .luce-operatore,.luce-mano,.luce-braccio')).filter(x=>x.getBoundingClientRect().width>0&&getComputedStyle(x).display!=='none').length"),0,'no legacy fixed hand/body overlay');
  const work=await record(side,'work','work',15,250);
  await sample(side,'turn','deposito');const turn=await record(side,'turn','turn',8,95);
  await sample(side,'walk','deposito');const walk=await record(side,'walk','walk',10,130);
  const moving=walk.filter(x=>x?.r134Task==='walk');
  assert.ok(moving.length>=2&&new Set(moving.map(x=>x.r134Frame)).size>=2,'actual walk progresses '+JSON.stringify(moving));
  assert.ok(Math.max(...moving.map(x=>+x.r134X))-Math.min(...moving.map(x=>+x.r134X))>.006,'walk root translates');
  assert.ok(turn.some(x=>x?.r134Task==='turn'),'actual turn sample');
  const bodyRows=[...turn,...moving,...work].filter(x=>x&&x.r134Ready==='true');
  assert.ok(Math.max(...bodyRows.map(x=>x.box.width))-Math.min(...bodyRows.map(x=>x.box.width))<.2,'body canvas width unchanged across motions');
  assert.ok(Math.max(...bodyRows.map(x=>x.box.height))-Math.min(...bodyRows.map(x=>x.box.height))<.2,'body canvas height unchanged across motions');
  assert.ok(bodyRows.every(x=>Math.abs(x.box.width/x.box.height-192/230)<.015),'whole-body aspect ratio maintained');
  await tap(await wait(()=>touchRect('.luce-upgrade:not([hidden]):not([disabled])'),'native upgrade'));
  for(let j=0;j<2;j++){const q=await wait(()=>byText('^(Usa .*Prism[ai]|Conferma)$'),'payment approve',12000);await tap(q);await sleep(350);if(!(await evCity("!!document.querySelector('dialog.stage-prism-compact[open]')")))break}
  const build=await sample(side,'tool','costruzione');assert.equal(build.r143Art,'native-whole-pose');assert.equal(build.r134Station,'1');
  const tool=await record(side,'tool','tool',15,250);
  const checkContacts=(rows,name)=>{
   const hits=rows.filter(x=>x?.r134Contact&&x.r134Task===name);
   assert.ok(hits.length>=3&&new Set(hits.map(x=>x.r134Frame)).size>=3,'native '+name+' samples change');
   for(const hit of hits){const {surface,slots}=hit,k=slots[Number(hit.r134Station)],x=surface.x+surface.width*Number(hit.r134HandX),y=surface.y+surface.height*Number(hit.r134HandY);
    assert.ok(+hit.r134ContactGap<12,'hand tip gap '+JSON.stringify(hit));assert.ok(k&&x>=k.left-5&&x<=k.right+5&&y>=k.top-5&&y<=k.bottom+5,'actual target slot contact '+JSON.stringify({x,y,k}));}
   assert.ok(Math.max(...hits.map(x=>+x.r134X))-Math.min(...hits.map(x=>+x.r134X))<.003,'feet fixed during '+name);
   return {samples:hits.length,maxGap:Math.max(...hits.map(x=>+x.r134ContactGap)),frames:new Set(hits.map(x=>x.r134Frame)).size};
  };
  const contact={work:checkContacts(work,'work'),tool:checkContacts(tool,'tool')};
  const assets=await evCity("performance.getEntriesByType('resource').map(e=>e.name).filter(s=>s.includes('/r143-luce/art/'))");assert.ok(assets.some(u=>u.includes('luce-'+side+'-')),'actual versioned Luce frames loaded');
  await tap(await wait(()=>touchRect('.luce-speed:not([hidden]):not([disabled])'),'native Accelerate'));
  for(let j=0;j<2;j++){const q=await wait(()=>byText('^(Usa .*Prism[ai]|Conferma)$'),'accelerate approve',12000);await tap(q);await sleep(350);if(!(await evCity("!!document.querySelector('dialog.stage-prism-compact[open]')")))break}
  await wait(()=>evCity("document.querySelector('.luce-art-pane[data-view="+side+"]')?.dataset.r134Level==='2'"),'actual L2 completed',20000);
  await sample(side,'work','deposito');await capture(width+'-'+side+'-level2-resumed');
  rec.checks.push({side,entryRows,work,turn,walk,tool,contact,assets,completed:true});
 }
 assert.ok(!errors.some(x=>/TypeError|ReferenceError|Invalid hook call/.test(x)),JSON.stringify(errors));rec.result='PASS';
}catch(e){rec.error=String(e);console.error('FAIL',rec.error);await capture(width+'-error').catch(()=>{});throw e}
finally{rec.errors=errors;console.log(JSON.stringify(rec));writeFileSync(join(out,'report.json'),JSON.stringify(rec,null,2))}
}finally{try{socket?.close()}catch{}proc.kill();server.close();}
