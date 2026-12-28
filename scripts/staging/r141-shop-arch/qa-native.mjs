#!/usr/bin/env node
import {createServer} from 'node:http';import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';import {tmpdir} from 'node:os';import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'dist-staging'),out=resolve(process.argv[3]||'r94-crypt-native'),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';mkdirSync(out,{recursive:true});
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const PIN='60defdaa455d67d66bcba55120838d0ab36bddc3';
const WORKER="'use strict';\nconst PREFIX=\"/test7/collaudo-gioco/\", RAW=\"https://raw.githubusercontent.com/marcoteghini1988-ai/test7/60defdaa455d67d66bcba55120838d0ab36bddc3/dist-stage/\";\nconst load=()=>fetch(RAW+'asset-map.json',{mode:'cors',credentials:'omit',cache:'force-cache'}).then(async r=>{if(!r.ok)throw Error('Catalogo '+r.status);const m=await r.json();if(!m?.paths||!Object.hasOwn(m.paths,'gioco.html'))throw Error('Catalogo non valido');return m;});\nlet stored;\nconst catalog=()=>stored||=(load().catch(error=>{stored=null;throw error;}));\nself.addEventListener('install',e=>e.waitUntil(catalog().then(()=>self.skipWaiting())));\nself.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));\nself.addEventListener('fetch',event=>{\n const req=event.request,u=new URL(req.url);\n if(!['GET','HEAD'].includes(req.method)||u.origin!==self.location.origin||!u.pathname.startsWith(PREFIX))return;\n let path;\n try{path=u.pathname.slice(PREFIX.length).split('/').map(decodeURIComponent).join('/');}catch{return;}\n if(!path||path==='index.html'||(path==='stage-worker.js'||/^stage-worker-[a-f0-9]{40}\\.js$/.test(path))||path.includes('\\\\')||path.split('/').some(part=>part==='.'||part==='..'))return;\n if(path.endsWith('/'))path+='index.html';\n event.respondWith((async()=>{\n  try{\n   const m=await catalog();const headers=new Headers();\n   if(req.headers.has('Range'))headers.set('Range',req.headers.get('Range'));\n   const remote=path.split('/').map(encodeURIComponent).join('/');\n   const [shared,sharedMime]=Object.hasOwn(m.shared,path)?m.shared[path]:[];\n   const immutable=typeof shared==='string'&&shared.startsWith('https://raw.githubusercontent.com/marcoteghini1988-ai/test7/')&&\n    /^[a-f0-9]{40}$/.test(shared.split('/')[5]||'')&&shared===shared.split('/').slice(0,6).join('/')+'/public/'+remote;\n   if(!Object.hasOwn(m.paths,path)&&!immutable)return new Response('File non disponibile',{status:404});\n   const source=await fetch(immutable?shared:RAW+(path==='gioco.html'?'index.html':remote),{method:req.method,mode:'cors',credentials:'omit',headers,cache:'force-cache'});\n   if(!source.ok)return new Response('File non disponibile',{status:source.status});\n   const out=new Headers({'Content-Type':immutable?sharedMime:m.paths[path],'X-Content-Type-Options':'nosniff'});\n   for(const key of ['Accept-Ranges','Content-Range'])if(source.headers.has(key))out.set(key,source.headers.get(key));\n   return new Response(req.method==='HEAD'?null:source.body,{status:source.status,headers:out});\n  }catch{return new Response('Il collaudo non è riuscito a caricare questa risorsa.',{status:503});}\n })());\n});\n";
const LAUNCHER="<!doctype html><html lang=\"it\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Eclissi Stellare · Collaudo</title><style>body{background:#121c22;color:white;font:16px system-ui;margin:2em}</style></head><body><p id=\"status\">Avvio di Eclissi Stellare…</p><script>\n (async()=>{\n const status=document.getElementById('status');\n try{\n  if(!navigator.serviceWorker)throw Error();\n  const expected = new URL('./stage-worker-60defdaa455d67d66bcba55120838d0ab36bddc3.js',location.href).href;\n  const sw = navigator.serviceWorker;\n  await sw.register(expected,{scope:'./',updateViaCache:'none'});\n  await new Promise((ready,fail)=>{\n   const timeout=setTimeout(()=>{sw.removeEventListener('controllerchange',check);fail(Error('Timeout'));},24000);\n   function check(){\n    if(sw.controller?.scriptURL!==expected)return;\n    clearTimeout(timeout);sw.removeEventListener('controllerchange',check);ready();\n   }\n   sw.addEventListener('controllerchange',check);check();\n  });\n  const entry = new URLSearchParams(location.search).has('demoValigia') ? './valigia3d/index.html' : './gioco.html';\n  location.replace(entry+location.search+location.hash);\n }catch{status.textContent='Non riesco ad avviare il collaudo. Ricarica la pagina o prova un altro browser.';}\n })();</script></body></html>";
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

 try{
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await send('Page.navigate',{url:local});
  await startPage();await capture('home-'+width);
  const city=process.env.QA_CITY||'acqua',label={fulmine:'Fulmine',fuoco:'Fuoco',acqua:'Acqua',ombra:'Ombra',metallo:'Metallo',ghiaccio:'Ghiaccio',vento:'Vento',luce:'Luce',terra:'Terra',gravita:'Gravità'}[city];
  const homeBefore=await ev("JSON.parse(localStorage.getItem('eclissi_fleet_collection_v2')).village.tracks.shop.level");
  if(city==='fulmine'){await enterBuilding('shop');await wait(()=>rect('.market-room[data-r126-city="home"]'),'native Home shop',40000);assert.equal(await ev("Number(document.querySelector('.market-room').dataset.r126Level)"),homeBefore);assert.equal(await rect('.r141-shop-progress'),null);await capture('home-shop-unchanged-'+width);await send('Page.navigate',{url:local});await startPage();}
  // Existing restored-save fixture only. Fulmine uses its real world restored receipt; other cities use their real local ledger.
  if(city==='fulmine')await ev("(()=>{const k='eclissi.collaudo.voltera.v1',s=JSON.parse(localStorage.getItem(k)||'null')||{normal:0,normalCapacity:20000,energy:0,prisms:0,offset:0,restored:[],restoredAt:{},fragments:[],pending:{},wins:{},cardPending:{},cardReceipts:{},transactions:{},locks:{},boss:true};s.boss=true;s.restored=[...new Set([...s.restored,'centrale','shop'])];s.restoredAt={...(s.restoredAt||{}),centrale:Date.now(),shop:Date.now()};localStorage.setItem(k,JSON.stringify(s));return true})()");
  else await ev(`(()=>{const k='eclissi-stage-2040-centrale-v1:'+ ${JSON.stringify(label)},s=JSON.parse(localStorage.getItem(k)||'null')||{level:0,energy:0,credits:0,last:Date.now()/1000,revision:0,receipt:null};s.shopRestored=true;delete s.shopLevel;localStorage.setItem(k,JSON.stringify(s));return true})()`);
  const citySel='iframe[data-territorio="'+city+'"]';
  async function visit(){await closeMap();await tap(await wait(()=>touchRect('button.pull-grip'),'open map'));await sleep(1000);let h=await wait(()=>touchRect('button.collaudo2040-hotspot[data-territorio="'+city+'"]'),'city hotspot '+city,25000);await tap(h);await sleep(1200);if(!await ev('!!document.querySelector('+JSON.stringify(citySel)+')'))await ev('document.querySelector('+JSON.stringify('button.collaudo2040-hotspot[data-territorio="'+city+'"]')+').click()');await wait(()=>ev('!!document.querySelector('+JSON.stringify(citySel)+')?.contentDocument?.querySelector("#app")'),'native city root',40000);await sleep(1200)}
  async function cityShop(force=false){if(!force&&await touchRect('button.enter'))return;let point=await touchRect('button[data-edificio="shop"],.edificio[data-edificio="shop"]');if(!point&&city==='fulmine')point=await wait(()=>ev(`(()=>{const f=document.querySelector(${JSON.stringify(citySel)}),d=f?.contentDocument,e=d?.querySelector('#e-shop')||[...d.querySelectorAll('img')].find(x=>/shop-(?:rovina|ok)/.test(x.src));if(!e||!e.complete||!e.naturalWidth)return null;let r=e.getBoundingClientRect(),fr=f.getBoundingClientRect(),sx=fr.width/f.offsetWidth||1,sy=fr.height/f.offsetHeight||1,c=d.createElement('canvas');c.width=e.naturalWidth;c.height=e.naturalHeight;let g=c.getContext('2d');g.drawImage(e,0,0);let dat=g.getImageData(0,0,c.width,c.height).data,best=null;for(let x=Math.max(2,r.left+1);x<Math.min(d.defaultView.innerWidth-2,r.right);x+=4)for(let y=Math.max(2,r.top+1);y<Math.min(d.defaultView.innerHeight-2,r.bottom);y+=4){if(d.elementFromPoint(x,y)?.closest('button'))continue;let ix=Math.floor((x-r.left)/r.width*c.width),iy=Math.floor((y-r.top)/r.height*c.height);if(dat[(iy*c.width+ix)*4+3]<240)continue;let dist=(x-r.left-r.width/2)**2+(y-r.top-r.height/2)**2;if(!best||dist<best.dist)best={x:fr.left+x*sx,y:fr.top+y*sy,dist}}return best})()`),'opaque native Fulmine shop',25000);if(!point)point=await wait(()=>touchRect('button[data-edificio="shop"],.edificio[data-edificio="shop"]'),'native shop exterior '+city,30000);await tap(point);await sleep(700)}
  const frameExpr=`(()=>{const d=document.querySelector(${JSON.stringify(citySel)})?.contentDocument;const f=d?.querySelector('dialog[open] iframe');return f&&f.campaignMarket?f:null})()`;
  const market=()=>ev(`(()=>{const f=${frameExpr};if(!f)return null;return {state:f.campaignMarket.snapshot(),level:Number(f.contentDocument?.querySelector('.market-room')?.dataset.r141ShopLevel),stop:f.contentDocument?.querySelector('.market-walk')?.dataset.stop,rarity:f.contentDocument?.querySelector('.market-room')?.dataset.r126Rarity}})()`);
  async function enter(){await cityShop();await tap(await wait(()=>touchRect('button.enter'),'native shop Enter'));await wait(async()=>{let m=await market();return m&&Number.isFinite(m.level)},'actual native regional market',60000);await sleep(500)}
  // Keep the genuine campaign map selection and real cost confirmation path.
  // Legacy restored-save fixture only; no direct mutations during upgrades.
  const readExterior=()=>ev(`(()=>{const f=document.querySelector(${JSON.stringify(citySel)}),d=f?.contentDocument,n=d?.querySelector('[data-r141-shop-level]');if(!n)return null;const fr=f.getBoundingClientRect(),sx=fr.width/f.offsetWidth||1,sy=fr.height/f.offsetHeight||1;
   const box=e=>{const b=e.getBoundingClientRect();return {x:fr.left+(b.left+f.clientLeft)*sx,y:fr.top+(b.top+f.clientTop)*sy,w:b.width*sx,h:b.height*sy}};
   const b=box(n),volume=n.querySelector('.volume,.corpo-fulmine');return {level:Number(n.dataset.r141ShopLevel),volume:n.dataset.volume,stato:n.dataset.stato,base:b,body:volume?box(volume):null,selected:d.querySelector('#app')?.dataset.selezione,pressed:n.getAttribute('aria-pressed'),src:(n.querySelector('.edificio-foto,.edificio')||n).src,parts:[...n.querySelectorAll('img[data-r141-shop-part]')].map(img=>({level:Number(img.dataset.r141ShopPart),loaded:img.complete&&img.naturalWidth>0,src:img.src,bbox:box(img)}))}})()`);
  const stable=level=>wait(async()=>{let x=await readExterior();return x&&x.level===level&&x.volume===(city==='fulmine'?'ok-'+level:String(level))&&x.parts.length===level-1&&x.parts.every(p=>p.loaded)?x:null},'native exterior architecture L'+level,50000);
  async function neutral(){let m=await readExterior();if(await touchRect('button.enter')&&(m?.pressed==='true'||m?.selected==='shop')){await cityShop(true);await sleep(550)} }
  let base=null;
  async function mapShot(level){await neutral();const m=await stable(level);assert.equal(m.parts.length,level-1);assert.deepEqual(m.parts.map(p=>p.level),Array.from({length:level-1},(_,i)=>i+2));assert.ok(m.parts.every(p=>p.src.includes('/campagna/shop-livelli-r141/'+city+'-l'+p.level+'.webp')));if(city==='fulmine')assert.match(m.src,/fulmine-shop-ok\.webp$/);if(!base)base=m.base;else {for(const k of ['x','y','w','h'])assert.ok(Math.abs(base[k]-m.base[k])<2,'unchanged lot '+city+' '+k+': '+JSON.stringify([base,m.base]));}
   // All new entrance columns sit on or inside the original volume ground line.
   const own=m.body||m.base;for(const p of m.parts){assert.ok(p.bbox.w>0&&p.bbox.h>0,'nonempty painted part');assert.ok(p.bbox.y+p.bbox.h<=own.y+own.h+3,'module footing beyond base '+JSON.stringify(p));}
   await capture('map-L'+level+'-'+width);report.steps.push({phase:'native-map-level',...m});console.log('R141 MAP',city,width,JSON.stringify(m));
  }
  await visit();
  await mapShot(1);
  for(let level=2;level<=4;level++){
    await cityShop();await tap(await wait(()=>touchRect('button.up'),'native map upgrade '+city+' L'+level,30000));
    if(level===2){await tap(await wait(()=>byText('^Annulla$|^Cancel$'),'cancel real level upgrade'));await sleep(350);assert.equal((await readExterior()).level,1,'cancel must preserve L1');await cityShop();await tap(await wait(()=>touchRect('button.up'),'native retry external upgrade'));}
    const confirm=await wait(async()=>await byText('^(Usa|Use) .*Pris')||await byText('^Conferma$|^Confirm
    await mapShot(level);
  }
  // Same actual saved progression after page/id origin reload.
  await send('Page.navigate',{url:local});await startPage();await visit();await mapShot(4);
  assert.equal(await ev("JSON.parse(localStorage.getItem('eclissi_fleet_collection_v2')).village.tracks.shop.level"),homeBefore);
  assert.ok(!errors.some(x=>/TypeError|ReferenceError|Invalid hook call/.test(x)),JSON.stringify(errors));
  console.log('R141 PASS native cumulative elemental shop architecture',city,width);writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2));
 }catch(e){try{report.error=String(e);report.diagnostics=await ev(`(()=>({text:document.body?.innerText?.slice(0,2500),entry:document.querySelector('script[type=module]')?.src,worker:navigator.serviceWorker.controller?.scriptURL,root:document.querySelector('#root')?.childElementCount,buttons:[...document.querySelectorAll('button')].map(b=>({label:b.getAttribute('aria-label'),class:b.className,text:b.innerText})).slice(0,50),status:window.EclissiAnelloCripta?.puzzleStatus()}))()`)}catch{}try{await capture('failure-'+width)}catch{}writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));throw e;}
}finally{socket?.close();proc.kill();server.close();}),'native real payment confirm L'+level,30000);await tap(confirm);
    // External jade quote uses 'Usa X Prismi' as direct confirmation; if
    // this specific native version opens a follow-up quote, confirm it too.
    await sleep(450);if((await readExterior()).level<level){let follow=await byText('^Conferma$|^Confirm
    await mapShot(level);
  }
  // Same actual saved progression after page/id origin reload.
  await send('Page.navigate',{url:local});await startPage();await visit();await mapShot(4);
  assert.equal(await ev("JSON.parse(localStorage.getItem('eclissi_fleet_collection_v2')).village.tracks.shop.level"),homeBefore);
  assert.ok(!errors.some(x=>/TypeError|ReferenceError|Invalid hook call/.test(x)),JSON.stringify(errors));
  console.log('R141 PASS native cumulative elemental shop architecture',city,width);writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2));
 }catch(e){try{report.error=String(e);report.diagnostics=await ev(`(()=>({text:document.body?.innerText?.slice(0,2500),entry:document.querySelector('script[type=module]')?.src,worker:navigator.serviceWorker.controller?.scriptURL,root:document.querySelector('#root')?.childElementCount,buttons:[...document.querySelectorAll('button')].map(b=>({label:b.getAttribute('aria-label'),class:b.className,text:b.innerText})).slice(0,50),status:window.EclissiAnelloCripta?.puzzleStatus()}))()`)}catch{}try{await capture('failure-'+width)}catch{}writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));throw e;}
}finally{socket?.close();proc.kill();server.close();});if(follow)await tap(follow);}
    await mapShot(level);
  }
  // Same actual saved progression after page/id origin reload.
  await send('Page.navigate',{url:local});await startPage();await visit();await mapShot(4);
  assert.equal(await ev("JSON.parse(localStorage.getItem('eclissi_fleet_collection_v2')).village.tracks.shop.level"),homeBefore);
  assert.ok(!errors.some(x=>/TypeError|ReferenceError|Invalid hook call/.test(x)),JSON.stringify(errors));
  console.log('R141 PASS native cumulative elemental shop architecture',city,width);writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2));
 }catch(e){try{report.error=String(e);report.diagnostics=await ev(`(()=>({text:document.body?.innerText?.slice(0,2500),entry:document.querySelector('script[type=module]')?.src,worker:navigator.serviceWorker.controller?.scriptURL,root:document.querySelector('#root')?.childElementCount,buttons:[...document.querySelectorAll('button')].map(b=>({label:b.getAttribute('aria-label'),class:b.className,text:b.innerText})).slice(0,50),status:window.EclissiAnelloCripta?.puzzleStatus()}))()`)}catch{}try{await capture('failure-'+width)}catch{}writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));throw e;}
}finally{socket?.close();proc.kill();server.close();}