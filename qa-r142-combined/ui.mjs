#!/usr/bin/env node
import {createServer} from 'node:http';import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';import {tmpdir} from 'node:os';import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'dist-staging'),out=resolve(process.argv[3]||'r94-crypt-native'),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';mkdirSync(out,{recursive:true});
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const PIN=process.env.QA_PIN||'__PIN__';
const WORKER="'use strict';\nconst PREFIX=\"/test7/collaudo-gioco/\", RAW=\"https://raw.githubusercontent.com/marcoteghini1988-ai/test7/__PIN__/dist-stage/\";\nconst load=()=>fetch(RAW+'asset-map.json',{mode:'cors',credentials:'omit',cache:'force-cache'}).then(async r=>{if(!r.ok)throw Error('Catalogo '+r.status);const m=await r.json();if(!m?.paths||!Object.hasOwn(m.paths,'gioco.html'))throw Error('Catalogo non valido');return m;});\nlet stored;\nconst catalog=()=>stored||=(load().catch(error=>{stored=null;throw error;}));\nself.addEventListener('install',e=>e.waitUntil(catalog().then(()=>self.skipWaiting())));\nself.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));\nself.addEventListener('fetch',event=>{\n const req=event.request,u=new URL(req.url);\n if(!['GET','HEAD'].includes(req.method)||u.origin!==self.location.origin||!u.pathname.startsWith(PREFIX))return;\n let path;\n try{path=u.pathname.slice(PREFIX.length).split('/').map(decodeURIComponent).join('/');}catch{return;}\n if(!path||path==='index.html'||(path==='stage-worker.js'||/^stage-worker-[a-f0-9]{40}\\.js$/.test(path))||path.includes('\\\\')||path.split('/').some(part=>part==='.'||part==='..'))return;\n if(path.endsWith('/'))path+='index.html';\n event.respondWith((async()=>{\n  try{\n   const m=await catalog();const headers=new Headers();\n   if(req.headers.has('Range'))headers.set('Range',req.headers.get('Range'));\n   const remote=path.split('/').map(encodeURIComponent).join('/');\n   const [shared,sharedMime]=Object.hasOwn(m.shared,path)?m.shared[path]:[];\n   const immutable=typeof shared==='string'&&shared.startsWith('https://raw.githubusercontent.com/marcoteghini1988-ai/test7/')&&\n    /^[a-f0-9]{40}$/.test(shared.split('/')[5]||'')&&shared===shared.split('/').slice(0,6).join('/')+'/public/'+remote;\n   if(!Object.hasOwn(m.paths,path)&&!immutable)return new Response('File non disponibile',{status:404});\n   const source=await fetch(path==='assets/index-4C3M3Nce.js'?'/qa-override/'+path:immutable?shared:RAW+(path==='gioco.html'?'index.html':remote),{method:req.method,mode:'cors',credentials:'omit',headers,cache:'force-cache'});\n   if(!source.ok)return new Response('File non disponibile',{status:source.status});\n   const out=new Headers({'Content-Type':immutable?sharedMime:m.paths[path],'X-Content-Type-Options':'nosniff'});\n   for(const key of ['Accept-Ranges','Content-Range'])if(source.headers.has(key))out.set(key,source.headers.get(key));\n   return new Response(req.method==='HEAD'?null:source.body,{status:source.status,headers:out});\n  }catch{return new Response('Il collaudo non è riuscito a caricare questa risorsa.',{status:503});}\n })());\n});\n";
const LAUNCHER="<!doctype html><html lang=\"it\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Eclissi Stellare · Collaudo</title><style>body{background:#121c22;color:white;font:16px system-ui;margin:2em}</style></head><body><p id=\"status\">Avvio di Eclissi Stellare…</p><script>\n (async()=>{\n const status=document.getElementById('status');\n try{\n  if(!navigator.serviceWorker)throw Error();\n  const expected = new URL('./stage-worker-__PIN__.js',location.href).href;\n  const sw = navigator.serviceWorker;\n  await sw.register(expected,{scope:'./',updateViaCache:'none'});\n  await new Promise((ready,fail)=>{\n   const timeout=setTimeout(()=>{sw.removeEventListener('controllerchange',check);fail(Error('Timeout'));},24000);\n   function check(){\n    if(sw.controller?.scriptURL!==expected)return;\n    clearTimeout(timeout);sw.removeEventListener('controllerchange',check);ready();\n   }\n   sw.addEventListener('controllerchange',check);check();\n  });\n  const entry = new URLSearchParams(location.search).has('demoValigia') ? './valigia3d/index.html' : './gioco.html';\n  location.replace(entry+location.search+location.hash);\n }catch{status.textContent='Non riesco ad avviare il collaudo. Ricarica la pagina o prova un altro browser.';}\n })();</script></body></html>";

const compat=process.env.QA_COMPAT==='1',baseline=process.env.QA_BASELINE==='1';
const server=createServer((req,res)=>{const u=new URL(req.url,'http://127.0.0.1');
 if(u.pathname===prefix||u.pathname===prefix+'index.html'){res.setHeader('content-type','text/html');res.end(LAUNCHER.replaceAll('__PIN__',PIN));return;}
 if(u.pathname===prefix+'stage-worker-'+PIN+'.js'){res.setHeader('content-type','text/javascript');res.end(WORKER.replaceAll('__PIN__',PIN));return;}
 if(u.pathname.startsWith('/qa-override/')){const p=u.pathname.slice('/qa-override/'.length);if(p==='assets/index-4C3M3Nce.js'){res.setHeader('content-type','text/javascript');createReadStream(join(dir,p)).pipe(res);return;}}
 res.writeHead(404).end();
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const local='http://127.0.0.1:'+port+prefix+'index.html?v=qa-r138-turn&finale=1';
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
   if(input){await tap(input);await send('Input.insertText',{text:'Collaudo R138'});const conf=await byText('CONFERMA.*ENTRA|CONFIRM.*ENTER');if(conf)await tap(conf);}
   const skip=await byText('^Salta$|^Skip$|^Avanti$|^Next$|^Continua$|^Continue$');if(skip)await tap(skip);await sleep(300);
  }
  return await wait(()=>touchRect('button[data-edificio-home="museum"]'),'native Crypt building',35000);
 }
 async function enterBuilding(id){
  const entered=()=>id==='museum'?rect('.r127-crypt-gate-wrap'):id==='arena'?rect('.arena-room'):rect('.bay-stage');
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
  async function boot(){for(let attempt=0;attempt<2;attempt++){await send('Page.navigate',{url:local});try{await startPage();return}catch(e){console.log('Native launcher retry',attempt,String(e));if(attempt===1)throw e;}}}await boot();await wait(()=>ev("!!window.__r138QA"),"QA hook",60000);
  const preparation=await ev("window.__r137QA.prepare()");assert.equal(preparation.decks.every(d=>d.length===40),true);
  const scenario=process.env.QA_CASE||'ordinary',locale=process.env.QA_LOCALE||'it';
  await ev("localStorage.setItem('eclissi_lang',"+JSON.stringify(locale)+");window.__r138QA.setCase("+JSON.stringify(scenario)+")");
  await boot();await wait(()=>ev("!!window.__r138QA"),"QA hook");
  try{await enterBuilding('arena')}catch(e){await closeMap();const chosen=await ev(`(()=>{const f=[...document.querySelectorAll('iframe')].find(x=>x.contentDocument?.querySelector('button[data-edificio-home="arena"]'));const d=f?.contentDocument||document;const a=d.querySelector('button[data-edificio-home="arena"]');if(!a)return false;a.click();return true})()`);assert.ok(chosen);await sleep(600);await tap(await wait(()=>touchRect('button.enter')||byText('^Entra$|^Enter$'),'native Home arena Enter',30000))}
  await wait(()=>rect('.arena-room'),'native Home arena',40000);await wait(()=>ev("document.querySelector('.arena-room')?.dataset.arenaPortalReady==='true'"),'Home normal entrance ready',60000);await sleep(500);
  if(await rect('dialog[data-r126-guide][open]'))await tap(await wait(()=>touchRect('dialog[data-r126-guide][open] header button'),'Home guide close'));
  await tap(await wait(()=>touchRect('.arena-actions button:last-child'),'Home Gioca'));
  const get=()=>ev("window.__r138QA.status()");
  const st=await wait(async()=>{const s=await get();return s.plan&&s.current?s:null},'actual battle native fixture after Home Gioca',60000);
  assert.equal(st.deckReport.ok,true);console.log('VALID EQUIPPED 40',JSON.stringify(st.deckReport));console.log('CPU REAL 4',JSON.stringify(st.cpu));const first=st.initialPly,plan=st.plan;
  report.scenario=scenario;report.fixture=st;console.log('FIXTURE',JSON.stringify({name:scenario,plan,first,hand:st.current.hand}));
  await wait(()=>rect('.f3d-approved-pass'),'real Fine turno button',35000);
  const label=await ev("document.querySelector('.f3d-approved-pass')?.getAttribute('aria-label')");
  assert.equal(label,baseline?'ESEGUI':locale==='en'?'End turn':'Fine turno');
  const labelMetrics=await ev(`(()=>{const b=document.querySelector('.f3d-approved-pass'),l=b.querySelector('.f3d-pass-label'),r=b.getBoundingClientRect(),q=l.getBoundingClientRect();return {text:l.textContent,w:r.width,h:r.height,lw:q.width,lh:q.height,contained:q.left>=r.left-2&&q.right<=r.right+2&&q.top>=r.top-2&&q.bottom<=r.bottom+2}})()`);
  assert.ok(labelMetrics.contained,JSON.stringify(labelMetrics));report.label=labelMetrics;await capture('native-'+scenario+'-entry-'+width);
  async function play(id,expected,final=false){
   const b=await get();const i=b.current.hand.indexOf(id);assert.ok(i>=0,'real card still in hand '+id);
   const sel='.live-hand-special[data-fleet-hand-index="'+i+'"]';
   await tap(await wait(()=>touchRect(sel),'real native card '+id,18000));
   await wait(async()=>{const t=await get();return t.current.busy||t.current.used>=expected||t.current.ply>first?t:null},'card accepted '+id,10000);
   // No artificial second end-turn action: any attempt during the third effect
   // sees the native interlock and disabled button, then waits for settlement.
   if(final&&scenario==='ordinary'&&!baseline){
    const q=await ev("({busy:document.querySelector('.live-viewport')?.getAttribute('aria-busy'),disabled:document.querySelector('.f3d-approved-pass')?.disabled})");
    if(q.busy==='true')assert.equal(q.disabled,true);
    report.interlock=q;await capture('native-fourth-effect-'+width);
   }
   const t=await wait(async()=>{const t=await get();return t.current.ply>first||(!t.current.busy&&t.current.used>=expected)?t:null},'card effect settled '+id,30000);
   report.steps.push({card:id,expected,actual:t.current,history:t.history});await capture('native-'+scenario+'-action-'+expected+'-'+width);return t;
  }
  async function stayed(used,label){
   await sleep(900);const t=await get();assert.equal(t.current.ply,first,label);assert.equal(t.current.turn,'A',label);assert.equal(t.current.used,used,label);assert.equal(t.current.busy,false,label);return t;
  }
  async function handed(label){
   const x=await wait(async()=>{const t=await get();return t.history.some(h=>h.ply===first+1&&h.turn==='B')?t:null},label,25000);
   assert.ok(x.history.some(h=>h.ply===first+1&&h.turn==='B'));
   const changes=x.history.filter((h,i)=>i===0||h.ply!==x.history[i-1].ply);
   assert.equal(changes.filter(h=>h.ply===first+1).length,1,'no duplicate handoff');
   assert.ok(changes.every((h,i)=>i===0||h.ply===changes[i-1].ply+1),'native ply never jumps');
   report.handoff={label,changes,history:x.history};await capture('native-'+scenario+'-handoff-'+width);return x;
  }
  if(scenario==='timeout'){
   await handed('natural native timeout');
  }else if(scenario==='manual'){
   await play(plan.path[0],1);await stayed(1,'early pass still optional');await tap(await wait(()=>touchRect('.f3d-approved-pass'),'manual End turn'));await handed('early manual handoff');
  }else if(scenario==='pending'){
   for(let i=0;i<plan.path.length;i++){await play(plan.path[i],i+1);await stayed(i+1,'other action remains');}
   const x=await get(),index=x.current.hand.indexOf(plan.target.id);assert.ok(index>=0);await tap(await wait(()=>touchRect('.live-hand-special[data-fleet-hand-index="'+index+'"]'),'native targeted fourth card'));
   await wait(async()=>{const t=await get();return t.current.chosen.length===1?t:null},'pending target selected but not committed',12000);
   await sleep(1200);const pending=await get();assert.equal(pending.current.ply,first);assert.equal(pending.current.used,3);assert.equal(pending.current.chosen.length,1);report.pending=pending;
   await capture('native-target-pending-'+width);
   const chosen=await ev(`(()=>{const v=${JSON.stringify(plan.target.value)},s=[...document.querySelectorAll('.live-card-inspector select')].find(x=>[...x.options].some(o=>o.value===v));if(!s)return false;const setter=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set;setter.call(s,v);s.dispatchEvent(new Event('change',{bubbles:true}));return true})()`);assert.ok(chosen,'actual native strategy choice select');await handed('selected choice resolves and ends automatically');
  }else{
   for(let i=0;i<plan.path.length;i++){
    const final=i===plan.path.length-1;await play(plan.path[i],i+1,final);
    if(!final){await stayed(i+1,'remaining legal card action '+(i+1));if(scenario==='opencommands'&&i===1){await tap(await wait(()=>touchRect('.f3d-commands-toggle'),'open command panel'));assert.equal(await ev("document.querySelector('.f3d-commands-toggle')?.getAttribute('aria-expanded')"),'true');}}
   }
   if(scenario==='unlimited'){
    await stayed(4,'Strategy 40 remains legally playable at ordinary cap');await play('strategy-40',5);await stayed(5,'unlimited cards remain possible');await tap(await wait(()=>touchRect('.f3d-approved-pass'),'manual End turn after unlimited'));await handed('unlimited strategy then manual handoff');
   }else if(scenario==='generator'){
    await stayed(4,'generator reserve still a legal separate action');
    await tap(await wait(()=>touchRect('.f3d-generator-bar:not([disabled])'),'native generator reserve still possible',15000));await handed('reserved generator executes and hands off');
   }else if(baseline){
    const x=await stayed(3,'R137 reproduced: three committed cards and no effects, still waits');
    report.baselineReproduced=x;await capture('baseline-stuck-after-third-'+width);
   }else await handed('action cap reached and automatic handoff');
  }
  const done=await get();report.final=done;assert.equal(errors.length,0,JSON.stringify(errors));
  writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2));console.log('R138 native PASS',scenario,width,baseline,label,JSON.stringify(report.handoff?.changes||report.baselineReproduced?.current));
 }catch(e){try{report.error=String(e);report.diagnostics=await ev("document.body.innerText.slice(0,2000)");report.failureState=await ev("window.__r138QA?.status()")}catch{}try{await capture('failure-'+width)}catch{}writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));throw e;}
}finally{socket?.close();proc.kill();server.close();}
