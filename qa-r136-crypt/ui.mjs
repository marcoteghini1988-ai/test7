#!/usr/bin/env node
import {createServer} from 'node:http';import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';import {tmpdir} from 'node:os';import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'dist-staging'),out=resolve(process.argv[3]||'r94-crypt-native'),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';mkdirSync(out,{recursive:true});
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const PIN='a3c220ed7ce12b263a3fe11a97c66b4e79baeab2';
const WORKER="'use strict';\nconst PREFIX=\"/test7/collaudo-gioco/\", RAW=\"https://raw.githubusercontent.com/marcoteghini1988-ai/test7/a3c220ed7ce12b263a3fe11a97c66b4e79baeab2/dist-stage/\";\nconst load=()=>fetch(RAW+'asset-map.json',{mode:'cors',credentials:'omit',cache:'force-cache'}).then(async r=>{if(!r.ok)throw Error('Catalogo '+r.status);const m=await r.json();if(!m?.paths||!Object.hasOwn(m.paths,'gioco.html'))throw Error('Catalogo non valido');return m;});\nlet stored;\nconst catalog=()=>stored||=(load().catch(error=>{stored=null;throw error;}));\nself.addEventListener('install',e=>e.waitUntil(catalog().then(()=>self.skipWaiting())));\nself.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));\nself.addEventListener('fetch',event=>{\n const req=event.request,u=new URL(req.url);\n if(!['GET','HEAD'].includes(req.method)||u.origin!==self.location.origin||!u.pathname.startsWith(PREFIX))return;\n let path;\n try{path=u.pathname.slice(PREFIX.length).split('/').map(decodeURIComponent).join('/');}catch{return;}\n if(!path||path==='index.html'||(path==='stage-worker.js'||/^stage-worker-[a-f0-9]{40}\\.js$/.test(path))||path.includes('\\\\')||path.split('/').some(part=>part==='.'||part==='..'))return;\n if(path.endsWith('/'))path+='index.html';\n event.respondWith((async()=>{\n  try{\n   const m=await catalog();const headers=new Headers();\n   if(req.headers.has('Range'))headers.set('Range',req.headers.get('Range'));\n   const remote=path.split('/').map(encodeURIComponent).join('/');\n   const [shared,sharedMime]=Object.hasOwn(m.shared,path)?m.shared[path]:[];\n   const immutable=typeof shared==='string'&&shared.startsWith('https://raw.githubusercontent.com/marcoteghini1988-ai/test7/')&&\n    /^[a-f0-9]{40}$/.test(shared.split('/')[5]||'')&&shared===shared.split('/').slice(0,6).join('/')+'/public/'+remote;\n   if(!Object.hasOwn(m.paths,path)&&!immutable)return new Response('File non disponibile',{status:404});\n   const source=await fetch(immutable?shared:RAW+(path==='gioco.html'?'index.html':remote),{method:req.method,mode:'cors',credentials:'omit',headers,cache:'force-cache'});\n   if(!source.ok)return new Response('File non disponibile',{status:source.status});\n   const out=new Headers({'Content-Type':immutable?sharedMime:m.paths[path],'X-Content-Type-Options':'nosniff'});\n   for(const key of ['Accept-Ranges','Content-Range'])if(source.headers.has(key))out.set(key,source.headers.get(key));\n   return new Response(req.method==='HEAD'?null:source.body,{status:source.status,headers:out});\n  }catch{return new Response('Il collaudo non è riuscito a caricare questa risorsa.',{status:503});}\n })());\n});\n";
const LAUNCHER="<!doctype html><html lang=\"it\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Eclissi Stellare · Collaudo</title><style>body{background:#121c22;color:white;font:16px system-ui;margin:2em}</style></head><body><p id=\"status\">Avvio di Eclissi Stellare…</p><script>\n (async()=>{\n const status=document.getElementById('status');\n try{\n  if(!navigator.serviceWorker)throw Error();\n  const expected = new URL('./stage-worker-a3c220ed7ce12b263a3fe11a97c66b4e79baeab2.js',location.href).href;\n  const sw = navigator.serviceWorker;\n  await sw.register(expected,{scope:'./',updateViaCache:'none'});\n  await new Promise((ready,fail)=>{\n   const timeout=setTimeout(()=>{sw.removeEventListener('controllerchange',check);fail(Error('Timeout'));},24000);\n   function check(){\n    if(sw.controller?.scriptURL!==expected)return;\n    clearTimeout(timeout);sw.removeEventListener('controllerchange',check);ready();\n   }\n   sw.addEventListener('controllerchange',check);check();\n  });\n  const entry = new URLSearchParams(location.search).has('demoValigia') ? './valigia3d/index.html' : './gioco.html';\n  location.replace(entry+location.search+location.hash);\n }catch{status.textContent='Non riesco ad avviare il collaudo. Ricarica la pagina o prova un altro browser.';}\n })();</script></body></html>";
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

 try{
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await send('Page.navigate',{url:local});
  await startPage();await capture('home-'+width);
  assert.ok(await ev("window.EclissiAnelloCripta && window.__eclissiStageStorage===true"),'ledger loaded before canonical app');
  await ev("window.__r124NativeRef=window.__eclissiR90Native;window.__r124MusicRef=window.__eclissiR85Music;true");
  await checkIdentity('home');
  const ids=['fulmine','fuoco','acqua','ombra','metallo','ghiaccio','vento','luce','terra','gravita'],native=['ionic','plasma','refrigerant','void','metallic','cryogenic','aerial','radiant','mineral','gravity'],ships=['N00','C01','C02','C03','R01','E01','E02','L01','L03','L-GRAVITY'],sequence=['vento','fuoco','acqua','metallo','ombra','luce','ghiaccio','terra','gravita','fulmine'];
  const state=()=>ev("window.EclissiAnelloCripta.puzzleStatus()");
  let st=await state();
  assert.equal(st.allMothersOwned,true);assert.equal(st.allGems,true);assert.equal(st.ownedClues.length,10);assert.equal(st.door.gems.length,0);assert.equal(st.progress.length,0);assert.equal(st.tiles.filter(Boolean).length,0);
  const show=async sel=>{await ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return false;e.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});return true})()`);await sleep(300);return wait(()=>touchRect(sel),sel,12000)};
  await hit('.kit53-inventory-trigger');await wait(()=>rect('.inv53-object-pocket'),'Inventory object pocket',30000);await sleep(500);
  await tap(await show('.inv53-object-pocket'));await wait(()=>rect('.inv80-clues h3'),'native clue compartment',15000);
  await tap(await show('.r127-puzzle-compartment-hint'));await wait(()=>rect('.r127-puzzle-panel'),'clue puzzle dialog',15000);await sleep(350);
  for(const [i,id] of st.layoutOrder.entries()){
    await tap(await show('[data-r127-piece="'+id+'"]:not([disabled])'));await tap(await show('[data-r127-slot="'+i+'"]'));await wait(async()=>(await state()).tiles[i]===id,'native mounted '+id,8000);
  }
  st=await state();assert.equal(st.cluesSolved,true);assert.deepEqual(st.sequence,sequence);assert.equal(st.door.gems.length,0);await capture('solved-'+width);
  await hit('.r127-puzzle-close');await send('Page.navigate',{url:local});await startPage();assert.equal((await state()).cluesSolved,true);
  await ev("window.__r124NativeRef=window.__eclissiR90Native;window.__r124MusicRef=window.__eclissiR85Music;true");

  const gate=()=>wait(()=>touchRect('.r127-door-scene[data-r127-door-loaded=true]'),'physical gate artwork decoded',30000);
  async function visitGate(){const iva=await wait(()=>touchRect('.r127-crypt-curator'),'Iva exterior',25000);await tap(iva);await wait(()=>rect('.r127-crypt-iva-dialog'),'Iva explanation');await tap(await wait(()=>byText('Avvicinati alla porta'),'Iva to physical door'));await gate();await sleep(550)}
  await visitGate();assert.equal(await ev("document.querySelectorAll('.r127-door-socket img').length"),0);assert.equal(await ev("document.querySelectorAll('.r127-tray-gem img').length"),10);await capture('door-ten-'+width);
  async function gem(id,n){await hit((n%2?'.r127-door-socket[data-r127-gem="':'.r127-tray-gem[data-r127-tray-gem="')+id+'"]');await wait(async()=>await ev("document.querySelectorAll('.r127-door-socket[data-r127-inserted=true]').length")===n,'inserted '+id);await sleep(120)}
  for(let n=1;n<=4;n++)await gem(ids[n-1],n);
  assert.equal((await state()).door.gems.length,4);await capture('door-partial-'+width);await send('Page.navigate',{url:local});await startPage();await visitGate();assert.equal((await state()).door.gems.length,4);assert.equal(await ev("window.EclissiAnelloCripta.placeDoorGem('fulmine').duplicate"),true);
  for(let n=5;n<=10;n++)await gem(ids[n-1],n);
  st=await state();assert.equal(st.door.gems.length,10);assert.equal(st.door.opened,true);
  await wait(()=>ev("document.querySelector('.r127-crypt-gate')?.dataset.r136Charge==='true'"),'actual door charge');await sleep(280);await capture('door-charge-'+width);
  await wait(()=>ev("document.querySelector('.r127-crypt-gate')?.dataset.r127Open==='true'"),'door begins opening');await sleep(500);await capture('door-opening-'+width);
  await wait(()=>touchRect('[data-r136-replay-button]'),'door settled');await capture('door-open-'+width);
  const images=await ev("[...document.querySelectorAll('.r127-door-socket img')].map(i=>({loaded:i.complete&&i.naturalWidth>0,src:i.getAttribute('src')}))");assert.equal(images.length,10);assert.ok(images.every(x=>x.loaded),JSON.stringify(images));
  const savedDoor=await ev("JSON.stringify(window.EclissiAnelloCripta.read())");await hit('[data-r136-replay-button]');await wait(()=>ev("document.querySelector('.r127-crypt-gate')?.dataset.r136Replay==='true'&&document.querySelectorAll('.r127-tray-gem').length===10"),'replay ten');assert.equal(await ev("JSON.stringify(window.EclissiAnelloCripta.read())"),savedDoor);await capture('door-replay-'+width);
  for(let n=1;n<=10;n++)await gem(ids[n-1],n);await wait(()=>byText('^Entra$|^Enter$'),'door replay complete');assert.equal(await ev("JSON.stringify(window.EclissiAnelloCripta.read())"),savedDoor);
  await tap(await wait(()=>byText('^Entra$|^Enter$'),'Enter through open physical door'));
  const ready=await wait(async()=>{const z=await stage();if(!z||!z.header||!z.w||!z.h)return null;if(compat)return z.flat||z.ready==='true'?z:null;return z.walk==='done'&&z.ready==='true'&&!z.flat?z:null},'native Crypt scene ready',90000);
  report.steps.push({phase:'crypt-ready',scene:ready});await wait(()=>touchRect('.r128-iva-inside-wrap .jade-key'),'Iva inside',20000);await hit('.r128-iva-inside-wrap .jade-key');await capture('crypt-empty-'+width);assert.equal((await stage()).title,'Postazione 1/10');
  assert.equal((await state()).needsNativeReset,false,'stale historical placement not cleaned');
  assert.equal((await state()).progress.length,0);
  assert.equal(await ev("document.querySelector('.crypt-lab footer').innerText.includes('Restaura')"),false);
  await wait(()=>touchRect('.crypt-lab footer button.crypt-key'),'real placement button');
  const wallet=()=>ev("(()=>{const v=JSON.parse(localStorage.getItem('eclissi_fleet_collection_v2'));return {credits:v.credits,minerals:v.minerals,prisms:v.village.specialCurrency,ships:JSON.parse(localStorage.getItem('eclissi_ship_collection')).cards.map(c=>[c.shipId,c.rarita]),gem:Object.values(window.EclissiAnelloCripta.read().fragments).filter(Boolean).length}})()");
  const before=await wallet();
  const select=async(target)=>{for(let n=0;n<12;n++){const cur=Number((await stage()).title?.match(/Postazione (\d+)\//)?.[1]);if(cur===target)return;if(!Number.isFinite(cur))throw Error('missing station index');const look=await wait(()=>touchRect('.crypt-lab .crypt-look'),'swipe Crypt');
   const dir=((cur-target+10)%10)<5?1:-1;const a={x:look.x,y:look.y,w:look.w};
   await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a.x,y:a.y,id:1}]});
   await sleep(60);await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:a.x+dir*Math.min(100,a.w*.22),y:a.y,id:1}]});await sleep(80);
   await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(650);
  }throw Error('Could not scroll to '+id+' title='+JSON.stringify(await stage()))};
  const place=async(slot,id)=>{await select(slot);assert.equal((await stage()).title,'Postazione '+slot+'/10');await hit('.crypt-lab footer button.crypt-key');await wait(()=>touchRect('.r130-mother-select'),'Mother selector');assert.equal(await ev("document.querySelectorAll('.r130-mother-card').length"),10-(await state()).progress.length);await tap(await show('[data-r130-choice="'+id+'"]'));await wait(async()=>!(await rect('.r130-mother-select')),'selector closed');await sleep(750);return state();};
  await select(2);assert.equal(await rect('.crypt-lab footer button.crypt-key'),null,'future station must not accept placement');await select(1);
  await hit('.crypt-lab footer button.crypt-key');await capture('mother-selector-'+width);await hit('.r130-mother-panel>.jade-key');assert.equal((await state()).progress.length,0);
  st=await place(1,'vento');assert.deepEqual(st.progress,['vento']);assert.equal((await stage()).title,'Postazione 1/10 · Vortiluce');await capture('first-mother-'+width);
  if(!compat){await wait(async()=>((await stage()).keys||'').split('|')[0]?.startsWith('E02:'),'actual Vento model at station 1',90000);await capture('first-mother-model-'+width);await hit('.crypt-lab footer button[data-r94-zoom=true]');await wait(async()=>(await stage()).focus==='true','inspect placed Mother');assert.equal((await stage()).header,false);await hit('.crypt-lab footer button[data-r94-zoom=true]');await wait(async()=>(await stage()).focus==='false','retreat from Mother');}
  st=await place(2,'acqua');assert.equal(st.progress.length,0);assert.equal(st.actualPlaced.length,0);await wait(async()=>(await stage()).title==='Postazione 1/10','reset orientation');await capture('wrong-reset-'+width);
  if(process.env.QA_SMOKE==='1'){assert.equal(st.progress.length,0);assert.deepEqual(await wallet(),before);await checkIdentity('webgl smoke');console.log('R131 PASS native Android WebGL physical door, first actual Mother, wrong reset',width);writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2));}else{
  for(const [i,id] of sequence.entries()){
   st=await place(i+1,id);assert.deepEqual(st.progress,sequence.slice(0,i+1),'native ordered '+id);assert.equal(st.actualPlaced.length,i+1);report.steps.push({phase:'place-'+id,progress:st.progress,actual:st.actualPlaced});
  }
  assert.equal(st.complete,true);assert.equal(st.portalReady,true);assert.deepEqual(await wallet(),before);

  await wait(()=>ev("document.querySelector('.crypt-look')?.dataset.r136Finale==='rotating'"),'actual platform starts');await sleep(750);let rotation1=await ev("Number(document.querySelector('.crypt-look').dataset.r136Rotation)");await capture('platform-moving-'+width);await sleep(850);let rotation2=await ev("Number(document.querySelector('.crypt-look').dataset.r136Rotation)");assert.ok(rotation2>rotation1);await wait(()=>ev("['opening','settled'].includes(document.querySelector('.crypt-look')?.dataset.r136Finale)"),'settled in front of actual doorway',12000);await capture('secret-opening-or-settled-'+width);await wait(()=>ev("document.querySelector('.crypt-look')?.dataset.r136Finale==='settled'"),'door fully open',10000);await capture('secret-open-'+width);assert.ok(await ev("JSON.parse(localStorage.getItem('eclissi_fleet_collection_v2')).village.cryptPortalRevealed===true"));assert.ok(await byText('Entra nel territorio segreto'));await ev("window.__r124NativeRef=window.__eclissiR90Native;window.__r124MusicRef=window.__eclissiR85Music;true");await checkIdentity('crypt complete');
  const savedMothers=await ev("JSON.stringify(window.EclissiAnelloCripta.read())");const w=await wallet();await hit('[data-r136-replay-mothers]');await wait(async()=>(await stage()).title==='Postazione 1/10','replay reset real orientation');await capture('machine-replay-'+width);assert.equal(await ev("JSON.stringify(window.EclissiAnelloCripta.read())"),savedMothers);assert.deepEqual(await wallet(),w);
  await hit('.crypt-lab footer button.crypt-key');await tap(await show('[data-r130-choice="vento"]'));await wait(async()=>(await stage()).title.includes('Vortiluce'),'replay actual first model');assert.equal(await ev("JSON.stringify(window.EclissiAnelloCripta.read())"),savedMothers);assert.deepEqual(await wallet(),w);
  await select(2);await hit('.crypt-lab footer button.crypt-key');await tap(await show('[data-r130-choice="acqua"]'));await wait(async()=>(await stage()).title==='Postazione 1/10','replay wrong reset');assert.equal(await ev("JSON.stringify(window.EclissiAnelloCripta.read())"),savedMothers);
  await send('Page.navigate',{url:local});await startPage();assert.equal((await state()).progress.length,10);await visitGate();await wait(()=>touchRect('[data-r136-replay-button]'),'persistent door');await capture('door-persistent-'+width);
  assert.ok(!errors.some(x=>/Cannot redefine property|Invalid hook call|TypeError|ReferenceError/.test(x)),JSON.stringify(errors));
  console.log('R131 PASS native Crypt gate 9/10, 10 gems 9 mothers, all sockets persist, stale reset, clue gate, wrong reset, correct ten actual native placements, no charges, portal and reload persistence',width,height,compat);
  writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2));}
 }catch(e){try{report.error=String(e);report.diagnostics=await ev(`(()=>({text:document.body?.innerText?.slice(0,2500),entry:document.querySelector('script[type=module]')?.src,worker:navigator.serviceWorker.controller?.scriptURL,root:document.querySelector('#root')?.childElementCount,buttons:[...document.querySelectorAll('button')].map(b=>({label:b.getAttribute('aria-label'),class:b.className,text:b.innerText})).slice(0,50),status:window.EclissiAnelloCripta?.puzzleStatus()}))()`)}catch{}try{await capture('failure-'+width)}catch{}writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));throw e;}
}finally{socket?.close();proc.kill();server.close();}