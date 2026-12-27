#!/usr/bin/env node
import {createServer} from 'node:http';import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';import {tmpdir} from 'node:os';import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'dist-staging'),out=resolve(process.argv[3]||'r94-crypt-native'),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';mkdirSync(out,{recursive:true});
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const PIN='529b59589867578e2824524cdef1e0c5e93c6ffd';
const WORKER="'use strict';\nconst PREFIX=\"/test7/collaudo-gioco/\", RAW=\"https://raw.githubusercontent.com/marcoteghini1988-ai/test7/529b59589867578e2824524cdef1e0c5e93c6ffd/dist-stage/\";\nconst load=()=>fetch(RAW+'asset-map.json',{mode:'cors',credentials:'omit',cache:'force-cache'}).then(async r=>{if(!r.ok)throw Error('Catalogo '+r.status);const m=await r.json();if(!m?.paths||!Object.hasOwn(m.paths,'gioco.html'))throw Error('Catalogo non valido');return m;});\nlet stored;\nconst catalog=()=>stored||=(load().catch(error=>{stored=null;throw error;}));\nself.addEventListener('install',e=>e.waitUntil(catalog().then(()=>self.skipWaiting())));\nself.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));\nself.addEventListener('fetch',event=>{\n const req=event.request,u=new URL(req.url);\n if(!['GET','HEAD'].includes(req.method)||u.origin!==self.location.origin||!u.pathname.startsWith(PREFIX))return;\n let path;\n try{path=u.pathname.slice(PREFIX.length).split('/').map(decodeURIComponent).join('/');}catch{return;}\n if(!path||path==='index.html'||(path==='stage-worker.js'||/^stage-worker-[a-f0-9]{40}\\.js$/.test(path))||path.includes('\\\\')||path.split('/').some(part=>part==='.'||part==='..'))return;\n if(path.endsWith('/'))path+='index.html';\n event.respondWith((async()=>{\n  try{\n   const m=await catalog();const headers=new Headers();\n   if(req.headers.has('Range'))headers.set('Range',req.headers.get('Range'));\n   const remote=path.split('/').map(encodeURIComponent).join('/');\n   const [shared,sharedMime]=Object.hasOwn(m.shared,path)?m.shared[path]:[];\n   const immutable=typeof shared==='string'&&shared.startsWith('https://raw.githubusercontent.com/marcoteghini1988-ai/test7/')&&\n    /^[a-f0-9]{40}$/.test(shared.split('/')[5]||'')&&shared===shared.split('/').slice(0,6).join('/')+'/public/'+remote;\n   if(!Object.hasOwn(m.paths,path)&&!immutable)return new Response('File non disponibile',{status:404});\n   const source=await fetch(immutable?shared:RAW+(path==='gioco.html'?'index.html':remote),{method:req.method,mode:'cors',credentials:'omit',headers,cache:'force-cache'});\n   if(!source.ok)return new Response('File non disponibile',{status:source.status});\n   const out=new Headers({'Content-Type':immutable?sharedMime:m.paths[path],'X-Content-Type-Options':'nosniff'});\n   for(const key of ['Accept-Ranges','Content-Range'])if(source.headers.has(key))out.set(key,source.headers.get(key));\n   return new Response(req.method==='HEAD'?null:source.body,{status:source.status,headers:out});\n  }catch{return new Response('Il collaudo non è riuscito a caricare questa risorsa.',{status:503});}\n })());\n});\n";
const LAUNCHER="<!doctype html><html lang=\"it\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Eclissi Stellare · Collaudo</title><style>body{background:#121c22;color:white;font:16px system-ui;margin:2em}</style></head><body><p id=\"status\">Avvio di Eclissi Stellare…</p><script>\n (async()=>{\n const status=document.getElementById('status');\n try{\n  if(!navigator.serviceWorker)throw Error();\n  const expected = new URL('./stage-worker-529b59589867578e2824524cdef1e0c5e93c6ffd.js',location.href).href;\n  const sw = navigator.serviceWorker;\n  await sw.register(expected,{scope:'./',updateViaCache:'none'});\n  await new Promise((ready,fail)=>{\n   const timeout=setTimeout(()=>{sw.removeEventListener('controllerchange',check);fail(Error('Timeout'));},24000);\n   function check(){\n    if(sw.controller?.scriptURL!==expected)return;\n    clearTimeout(timeout);sw.removeEventListener('controllerchange',check);ready();\n   }\n   sw.addEventListener('controllerchange',check);check();\n  });\n  const entry = new URLSearchParams(location.search).has('demoValigia') ? './valigia3d/index.html' : './gioco.html';\n  location.replace(entry+location.search+location.hash);\n }catch{status.textContent='Non riesco ad avviare il collaudo. Ricarica la pagina o prova un altro browser.';}\n })();</script></body></html>";
const compat=process.env.QA_COMPAT==='1',baseline=process.env.QA_BASELINE==='1';
const server=createServer((req,res)=>{const u=new URL(req.url,'http://127.0.0.1');
 if(u.pathname===prefix||u.pathname===prefix+'index.html'){res.setHeader('content-type','text/html');res.end(LAUNCHER);return;}
 if(u.pathname===prefix+'stage-worker-'+PIN+'.js'){res.setHeader('content-type','text/javascript');res.end(WORKER);return;}
 res.writeHead(404).end();
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const local='http://127.0.0.1:'+port+prefix+'index.html?v=qa-r125-relief';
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
   if(input){await tap(input);await send('Input.insertText',{text:'Collaudo R125'});const conf=await byText('CONFERMA.*ENTRA|CONFIRM.*ENTER');if(conf)await tap(conf);}
   const skip=await byText('^Salta$|^Skip$|^Avanti$|^Next$|^Continua$|^Continue$');if(skip)await tap(skip);await sleep(300);
  }
  return await wait(()=>touchRect('button[data-edificio-home="museum"]'),'native Crypt building',35000);
 }

 const selected=(id,kind)=>ev(`(()=>{const id=${JSON.stringify(id)},kind=${JSON.stringify(kind)};function f(d){const doc=d.defaultView;if(!doc?.__eclissiR125Relief)return null;const el=kind==='home'?Array.from(d.querySelectorAll('button[data-edificio-home]')).find(e=>e.dataset.edificioHome===id):Array.from(d.querySelectorAll('#strutture .edificio-unita[data-edificio],#strutture button.edificio[data-edificio]')).find(e=>e.dataset.edificio===id);if(!el)return null;
 const app=d.querySelector('#app');let vis=kind==='home'?(el.querySelector('.arena-corpo.pronto,.volume-edificio')||el.querySelector(':scope>img')):kind==='fulmine'?(el.querySelector('.corpo-fulmine')||el.querySelector('img.edificio')):(el.querySelector('.volume-corpo')||el.querySelector('.edificio-foto'));if(!vis)return null;if(app?.dataset.citta==='luce'&&app.dataset.arenaNelTerreno==='true'&&id==='arena')vis=d.querySelector('.arena-luce-facciata')||el;
 const cs=doc.getComputedStyle(vis),buttonStyle=doc.getComputedStyle(el),r=vis.getBoundingClientRect(),hit=el.getBoundingClientRect(),ground=kind==='fulmine'?el.previousElementSibling:kind==='home'?el:null;const foundation=kind==='home'?doc.getComputedStyle(el,'::after'):ground?doc.getComputedStyle(ground):null;
 const panel=kind==='home'?(d.querySelector('.r112-fallback-actions')||d.querySelector('.arena-selected-name')):d.querySelector('#azioni-pannello');
 const flow=kind==='home'?(!!panel&&panel.getClientRects().length>0):!!panel&&!panel.hidden;
 const selected=kind==='fulmine'?el.dataset.inRilievo:el.getAttribute('aria-pressed');return{pulse:vis.dataset.r125Relief||null,scale:cs.scale,translate:cs.translate,transform:cs.transform,filter:cs.filter,outline:buttonStyle.outlineStyle,outlineColor:buttonStyle.outlineColor,background:buttonStyle.backgroundColor,selected,flow,w:r.width,h:r.height,animation:vis.getAnimations().map(a=>a.playState),hit:[hit.x,hit.y,hit.width,hit.height],hitTransform:buttonStyle.transform,hitTranslate:buttonStyle.translate,foundationTransform:foundation?.transform,state:el.dataset.stato||null};}
 function scan(d){const s=f(d);if(s)return s;for(const fr of d.querySelectorAll('iframe'))try{if(fr.getClientRects().length){const x=scan(fr.contentDocument);if(x)return x;}}catch{}return null;}return scan(document)})()`);
 const cityIds=()=>ev(`(()=>[...document.querySelectorAll('#strutture .edificio-unita[data-edificio],#strutture button.edificio[data-edificio]')].map(e=>e.dataset.edificio))()`);
 const fulminePoint=(id,offset=0)=>ev(`(()=>{const id=${JSON.stringify(id)},offset=${offset};function scan(d,dx=0,dy=0,sx=1,sy=1){const img=d.querySelector('#strutture img.edificio[data-edificio="'+id+'"]');if(img&&img.complete&&img.naturalWidth){const b=img.parentElement.getBoundingClientRect(),c=d.createElement('canvas');c.width=Math.max(16,Math.round(b.width*3));c.height=Math.max(16,Math.round(b.height*3));const x=c.getContext('2d',{willReadFrequently:true});const canvases=[...img.parentElement.querySelectorAll('.corpo-fulmine canvas')];
 if(canvases.length){for(const plane of canvases){const r=plane.getBoundingClientRect();x.drawImage(plane,(r.x-b.x)*c.width/b.width,(r.y-b.y)*c.height/b.height,r.width*c.width/b.width,r.height*c.height/b.height)}}else x.drawImage(img,0,0,c.width,c.height);const a=x.getImageData(0,0,c.width,c.height).data;
 let points=[];for(const fy of [.48,.36,.25,.60,.7,.13,.8,.53,.42,.3,.2,.65,.76])for(const fx of [.5,.4,.6,.3,.7,.2,.8,.45,.55,.35,.65]){const xx=b.left+b.width*fx,yy=b.top+b.height*fy,t=d.elementFromPoint(xx,yy);if(xx>4&&yy>4&&xx<d.defaultView.innerWidth-4&&yy<d.defaultView.innerHeight-4&&a[(Math.floor(c.height*fy)*c.width+Math.floor(c.width*fx))*4+3]>100&&t&&!t.closest('button,#azioni-pannello'))points.push({x:dx+xx*sx,y:dy+yy*sy});}return points[offset]||null;}
 for(const fr of d.querySelectorAll('iframe'))try{if(fr.closest('[inert],[hidden],[aria-hidden=true]'))continue;const r=fr.getBoundingClientRect(),x=r.width/fr.offsetWidth||1,y=r.height/fr.offsetHeight||1;const ans=scan(fr.contentDocument,dx+(r.x+fr.clientLeft*x)*sx,dy+(r.y+fr.clientTop*y)*sy,sx*x,sy*y);if(ans)return ans;}catch{}return null;}return scan(document)})()`);
 const point=async(id,kind)=>kind==='fulmine'?fulminePoint(id):touchRect(kind==='home'?'button[data-edificio-home="'+id+'"]':'#strutture button.edificio[data-edificio="'+id+'"]');
 const measure=async(id,kind,phase)=>{const a=await wait(()=>selected(id,kind),id+' missing '+phase,20000);return a;};
 async function one(id,kind,index,photo=false){
  const before=await measure(id,kind,'before');
  // Record touch dispatch, not a synthetic click. Selection state comes from native handlers.
  let mid=null;
  for(let n=0;n<(kind==='fulmine'?7:1);n++){
   const loc=await wait(()=>kind==='fulmine'?fulminePoint(id,n*3):point(id,kind),kind+' clickable '+id,15000);
   await tap(loc);
   try{mid=await wait(async()=>{const p=await selected(id,kind);return p?.pulse==='true'&&Math.abs(parseFloat((p.translate||'').split(' ')[1]))>0.25?p:null;},kind+' pulse '+id,1600);break}catch(e){if(kind!=='fulmine')throw e;const close=await byText('^Chiudi$');if(close)await tap(close);await sleep(250)}
  }
  assert.ok(mid,kind+' no visible pulse '+id);
  assert.equal(mid.pulse,'true');assert.ok(Math.abs(parseFloat(mid.translate.split(' ')[1]))>0.25);assert.deepEqual(mid.hit,before.hit,kind+' hitbox shifted '+id);assert.equal(mid.hitTransform,before.hitTransform);assert.equal(mid.hitTranslate,before.hitTranslate);assert.equal(mid.foundationTransform,before.foundationTransform);if(photo)await capture(kind+'-'+id+'-'+(before.state||'home')+'-pulse-'+width);
  await wait(async()=>{const p=await selected(id,kind);return p&&p.pulse===null?p:null},kind+' actual settle '+id,5000);const after=await measure(id,kind,'settled');assert.equal(after.pulse,null,kind+' pulse not cleared '+id);assert.equal(after.scale,before.scale,kind+' persistent scale '+id);assert.equal(after.translate,before.translate,kind+' persistent translate '+id);assert.equal(after.transform,before.transform,kind+' persistent transform '+id);
  assert.equal(after.filter,before.filter,kind+' persistent filter '+id);assert.deepEqual(after.hit,before.hit,kind+' hitbox settled shifted '+id);assert.equal(after.selected,'true',kind+' original selection '+id);assert.ok(after.flow,kind+' panel hidden '+id);
  assert.ok(after.outline==='none'||after.outlineColor!=='rgb(0, 0, 255)',kind+' unexpected blue outline '+id);
  if(photo)await capture(kind+'-'+id+'-'+(before.state||'home')+'-rest-'+width);
  // Deselect same plot, test pulse return; if CTA covers its building use its native close only.
  const again=await point(id,kind);if(again){await tap(again);const double=await wait(async()=>{const p=await selected(id,kind);return p?.pulse==='true'?p:null},kind+' second pulse '+id,2400);await wait(async()=>{const p=await selected(id,kind);return p&&p.pulse===null?p:null},kind+' actual toggle settle '+id,5000);const off=await measure(id,kind,'toggle');assert.equal(off.selected,'false',kind+' toggled '+id);assert.equal(off.pulse,null);assert.equal(off.scale,before.scale);let rapid=null;if(photo){const at=await point(id,kind);if(at){await tap(at);await sleep(35);await tap(at);await wait(async()=>{const p=await selected(id,kind);return p&&p.pulse===null?p:null},kind+' rapid settle '+id,5000);rapid=await measure(id,kind,'rapid double tap');assert.equal(rapid.selected,'false',kind+' double tap did not toggle twice '+id);assert.deepEqual(rapid.hit,before.hit);assert.equal(rapid.pulse,null);}}report.steps.push({kind,id,before,mid,after,double,off,rapid});}
  else report.steps.push({kind,id,before,mid,after,skipToggle:'covered by contextual panel'});
 }
 try{
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await send('Page.navigate',{url:local});await startPage();await closeMap();assert.ok((await ev('navigator.serviceWorker.controller?.scriptURL'))?.endsWith('stage-worker-'+PIN+'.js'));
  const floor=process.env.QA_SCOPE||'all';
  if(floor==='home'||floor==='all'){
   await capture('home-initial-'+width);
   for(const [index,id] of ['museum','command','shop','hangar','arena'].entries()){
    await closeMap();try{await one(id,'home',index,index<=1)}catch(error){report.steps.push({kind:'home',id,checkFailure:String(error),state:await selected(id,'home')});await capture('home-'+id+'-test-failure-'+width);}
   }
   const monitor=await wait(()=>point('challenges','home'),'monitor');await tap(monitor);
   await sleep(350);await capture('home-monitor-'+width);report.steps.push({kind:'home',id:'challenges',nativeOpen:true});
  }
  if(floor==='map'){
   const city=(process.env.QA_CITIES||'luce').split(',')[0];
   const kind=city==='fulmine'?'fulmine':'territory';
   for(let attempt=0;attempt<3;attempt++){
    await closeMap();const grip=await wait(()=>touchRect('button.pull-grip[aria-expanded=false]'),'closed map grip');await tap(grip);await sleep(850);
    const target=await wait(()=>touchRect('button[data-territorio="'+city+'"]'),'native map '+city,20000);await tap(target);
    try{await wait(()=>selected('arena',kind),city+' embedded native renderer',17000);break}catch(e){if(attempt===2)throw e;}
   }
   await wait(()=>selected('arena',kind),city+' embedded native renderer',60000);await sleep(600);
   if(city==='fulmine'){const intro=await byText('Entra in città');if(intro){await tap(intro);await sleep(650);}}
   await capture(city+'-embedded-'+width);
   if(city==='fulmine'){assert.ok(await ev("Array.from(document.querySelectorAll('iframe')).some(f=>{try{return f.contentWindow.CampagnaPonte?.active===true}catch{return false}})"),'real Fulmine bridge active');for(const [k,id] of ['centrale','torre','hangar','shop','serrature','recupero','arena'].entries())try{await one(id,kind,k,k===0);}catch(error){report.steps.push({city,id,checkFailure:String(error),state:await selected(id,kind)});await capture('fulmine-'+id+'-failure-'+width)}}
   else{await one('arena',kind,0,true);await one('shop',kind,1,false);}
   report.steps.push({mapEntry:city,native:true});
  }
  const cities=(process.env.QA_CITIES||'fulmine,luce,acqua,ombra,metallo,ghiaccio,vento,fuoco,gravita,terra').split(',').filter(Boolean);
  if(floor!=='home'&&floor!=='map')for(const city of cities){
   // Same stage launcher/service worker and real campaign page entry, not a fixture.
   // Direct entry is intentionally additional isolation of the actual campaign renderers.
   const path=city==='fulmine'?'fulmine/index.html?vista=citta&cornice=helios&ed=mercati1':'campagna/territorio.html?c='+encodeURIComponent(city)+'&ed=mercati1';
   await send('Page.navigate',{url:'http://127.0.0.1:'+port+prefix+path});
   await wait(async()=>await ev('!!window.__eclissiR125Relief&&document.querySelector("#app")?.dataset.scena==="citta"&&document.querySelectorAll("#strutture .edificio").length>0'),city+' native city view',60000);
   if(city==='fulmine'){const intro=await byText('^Entra in città$');if(intro){await tap(intro);await sleep(750);}}
   await sleep(1200);const ids=await wait(cityIds,city+' building IDs');assert.ok(ids.length>=6,city+' building count '+ids);await capture(city+'-before-'+width);
   // Each actual building is tested at native dimensions on both Android and Fold.
   for(const [k,id] of ids.entries())try{await one(id,city==='fulmine'?'fulmine':'territory',k,k===0);}catch(error){report.steps.push({city,id,checkFailure:String(error),state:await selected(id,city==='fulmine'?'fulmine':'territory')});await capture(city+'-'+id+'-test-failure-'+width);}
   if(city==='ghiaccio'){await ev("localStorage.setItem('eclissi.collaudo.arena-fase.v2:ghiaccio','aperta');true");await send('Page.reload',{ignoreCache:false});await wait(async()=>await ev('!!window.__eclissiR125Relief&&document.querySelector("#app")?.dataset.scena==="citta"&&document.querySelector("#strutture button[data-edificio=arena]")?.dataset.stato==="restaurato"'),'restored Ghiaccio arena',60000);await sleep(850);try{await one('arena','territory',1,true);}catch(error){report.steps.push({city,id:'arena-restored',checkFailure:String(error),state:await selected('arena','territory')});}}

   report.steps.push({city,ids});
  }
  console.log(JSON.stringify(report));writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2));assert.ok(report.steps.some(x=>x.after),'no successful native samples');if(report.steps.some(x=>x.checkFailure))throw Error('Some native checks incomplete, see report');console.log('R125 PASS',width,height,compat,floor,report.steps.length);
 }catch(e){try{report.error=String(e);report.diagnostics=await ev('document.body?.innerText?.slice(0,2500)')}catch{}try{await capture('failure-'+width)}catch{}writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));throw e;}
}finally{socket?.close();proc.kill();server.close();}