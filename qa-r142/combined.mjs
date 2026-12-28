#!/usr/bin/env node
import {createServer} from 'node:http';import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';import {tmpdir} from 'node:os';import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'dist-staging'),out=resolve(process.argv[3]||'r94-crypt-native'),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';mkdirSync(out,{recursive:true});
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const PIN='6a50f3a10292ea8621f9dc5667377116321666f9';
const WORKER="'use strict';\nconst PREFIX=\"/test7/collaudo-gioco/\", RAW=\"https://raw.githubusercontent.com/marcoteghini1988-ai/test7/6a50f3a10292ea8621f9dc5667377116321666f9/dist-stage/\";\nconst load=()=>fetch(RAW+'asset-map.json',{mode:'cors',credentials:'omit',cache:'force-cache'}).then(async r=>{if(!r.ok)throw Error('Catalogo '+r.status);const m=await r.json();if(!m?.paths||!Object.hasOwn(m.paths,'gioco.html'))throw Error('Catalogo non valido');return m;});\nlet stored;\nconst catalog=()=>stored||=(load().catch(error=>{stored=null;throw error;}));\nself.addEventListener('install',e=>e.waitUntil(catalog().then(()=>self.skipWaiting())));\nself.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));\nself.addEventListener('fetch',event=>{\n const req=event.request,u=new URL(req.url);\n if(!['GET','HEAD'].includes(req.method)||u.origin!==self.location.origin||!u.pathname.startsWith(PREFIX))return;\n let path;\n try{path=u.pathname.slice(PREFIX.length).split('/').map(decodeURIComponent).join('/');}catch{return;}\n if(!path||path==='index.html'||(path==='stage-worker.js'||/^stage-worker-[a-f0-9]{40}\\.js$/.test(path))||path.includes('\\\\')||path.split('/').some(part=>part==='.'||part==='..'))return;\n if(path.endsWith('/'))path+='index.html';\n event.respondWith((async()=>{\n  try{\n   const m=await catalog();const headers=new Headers();\n   if(req.headers.has('Range'))headers.set('Range',req.headers.get('Range'));\n   const remote=path.split('/').map(encodeURIComponent).join('/');\n   const [shared,sharedMime]=Object.hasOwn(m.shared,path)?m.shared[path]:[];\n   const immutable=typeof shared==='string'&&shared.startsWith('https://raw.githubusercontent.com/marcoteghini1988-ai/test7/')&&\n    /^[a-f0-9]{40}$/.test(shared.split('/')[5]||'')&&shared===shared.split('/').slice(0,6).join('/')+'/public/'+remote;\n   if(!Object.hasOwn(m.paths,path)&&!immutable)return new Response('File non disponibile',{status:404});\n   const source=await fetch(immutable?shared:RAW+(path==='gioco.html'?'index.html':remote),{method:req.method,mode:'cors',credentials:'omit',headers,cache:'force-cache'});\n   if(!source.ok)return new Response('File non disponibile',{status:source.status});\n   const out=new Headers({'Content-Type':immutable?sharedMime:m.paths[path],'X-Content-Type-Options':'nosniff'});\n   for(const key of ['Accept-Ranges','Content-Range'])if(source.headers.has(key))out.set(key,source.headers.get(key));\n   return new Response(req.method==='HEAD'?null:source.body,{status:source.status,headers:out});\n  }catch{return new Response('Il collaudo non è riuscito a caricare questa risorsa.',{status:503});}\n })());\n});\n";
const LAUNCHER="<!doctype html><html lang=\"it\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Eclissi Stellare · Collaudo</title><style>body{background:#121c22;color:white;font:16px system-ui;margin:2em}</style></head><body><p id=\"status\">Avvio di Eclissi Stellare…</p><script>\n (async()=>{\n const status=document.getElementById('status');\n try{\n  if(!navigator.serviceWorker)throw Error();\n  const expected = new URL('./stage-worker-6a50f3a10292ea8621f9dc5667377116321666f9.js',location.href).href;\n  const sw = navigator.serviceWorker;\n  await sw.register(expected,{scope:'./',updateViaCache:'none'});\n  await new Promise((ready,fail)=>{\n   const timeout=setTimeout(()=>{sw.removeEventListener('controllerchange',check);fail(Error('Timeout'));},24000);\n   function check(){\n    if(sw.controller?.scriptURL!==expected)return;\n    clearTimeout(timeout);sw.removeEventListener('controllerchange',check);ready();\n   }\n   sw.addEventListener('controllerchange',check);check();\n  });\n  const entry = new URLSearchParams(location.search).has('demoValigia') ? './valigia3d/index.html' : './gioco.html';\n  location.replace(entry+location.search+location.hash);\n }catch{status.textContent='Non riesco ad avviare il collaudo. Ricarica la pagina o prova un altro browser.';}\n })();</script></body></html>";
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



 const width=Number(process.env.R142_WIDTH||393),height=width===720?920:852;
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

const city=process.env.R142_CITY||'acqua';
const rec={width,height,city,rooms:[],result:'FAIL'};
const f1=['fulmine','luce'].includes(city);
const ful=city==='fulmine';
const building=ful?'#e-serrature':'button[data-edificio=locks]';
const dialogue=ful?'.f1-r132-speech:not([hidden])':'.r134-speech:not([hidden])';
const active=()=>evCity("document.querySelector('dialog[open] "+(f1?".f1-world:not([inert])":".cc-pane:not([inert])")+"')?.dataset."+(f1?'sala':'room')+"||document.querySelector('dialog[open]')?.dataset.room||document.querySelector('dialog[open]')?.dataset.stanza");
const openRoom=()=>evCity("!!document.querySelector('dialog[open] "+(ful?".f1-r132-guide-layer":".r134-guide-layer")+"')");
const guide=()=>evCity("!!document.querySelector('dialog[open] "+dialogue+"')");
const psel=ful?'.f1-world:not([inert]) .f1-r132-custode':(f1?'.f1-world:not([inert]) .r134-custode':'.cc-pane:not([inert]) .r134-custode');
const label={acqua:'Acqua',luce:'Luce',ombra:'Ombra',metallo:'Metallo',ghiaccio:'Ghiaccio',vento:'Vento',fuoco:'Fuoco',terra:'Terra',gravita:'Gravità',fulmine:'Fulmine'}[city];
const citySel='iframe[data-territorio="'+city+'"]';
const evCity=expression=>ev('document.querySelector('+JSON.stringify(citySel)+').contentWindow.eval('+JSON.stringify(expression)+')');
async function visit(){await closeMap();await tap(await wait(()=>touchRect('button.pull-grip'),'open map'));await sleep(1000);let h=await wait(()=>touchRect('button.collaudo2040-hotspot[data-territorio="'+city+'"]'),'city hotspot '+city,25000);await tap(h);await sleep(1200);if(!await ev('!!document.querySelector('+JSON.stringify(citySel)+')'))await ev('document.querySelector('+JSON.stringify('button.collaudo2040-hotspot[data-territorio="'+city+'"]')+').click()');await wait(()=>ev('!!document.querySelector('+JSON.stringify(citySel)+')?.contentDocument?.querySelector("#app")'),'native city root',40000);await sleep(1200)}
async function selectAndEnter(){
 await wait(()=>evCity("!!document.querySelector("+JSON.stringify(building)+")"),'native lock building',120000);await sleep(350);
 let point=await touchRect(ful?'.edificio[data-edificio="serrature"]':building);
 if(!point&&ful)point=await wait(()=>ev(`(()=>{const f=document.querySelector(${JSON.stringify(citySel)}),d=f?.contentDocument,e=d?.querySelector('#e-serrature');if(!e||!e.complete||!e.naturalWidth)return null;let r=e.getBoundingClientRect(),fr=f.getBoundingClientRect(),sx=fr.width/f.offsetWidth||1,sy=fr.height/f.offsetHeight||1,c=d.createElement('canvas');c.width=e.naturalWidth;c.height=e.naturalHeight;let g=c.getContext('2d');g.drawImage(e,0,0);let dat=g.getImageData(0,0,c.width,c.height).data,best=null;for(let x=Math.max(2,r.left+1);x<Math.min(d.defaultView.innerWidth-2,r.right);x+=4)for(let y=Math.max(2,r.top+1);y<Math.min(d.defaultView.innerHeight-2,r.bottom);y+=4){if(d.elementFromPoint(x,y)?.closest('button'))continue;let ix=Math.floor((x-r.left)/r.width*c.width),iy=Math.floor((y-r.top)/r.height*c.height);if(dat[(iy*c.width+ix)*4+3]<240)continue;let dist=(x-r.left-r.width/2)**2+(y-r.top-r.height/2)**2;if(!best||dist<best.dist)best={x:fr.left+x*sx,y:fr.top+y*sy,dist}}return best})()`),'opaque native Fulmine locks',25000);
 if(!point)point=await wait(()=>touchRect(building),'native locks exterior '+city,30000);
 await tap(point);await sleep(700);
 const entry=await wait(()=>touchRect('button.enter,button#enter'),'native Enter',30000);await tap(entry);await wait(openRoom,'native lock room opened',30000);await sleep(500);
}
async function closeGuide(){await hit(dialogue+' button');await wait(async()=>!(await guide()),'dialogue closed');await sleep(400)}
async function next(dir,idx){if(f1)await hit(dir>0?'.f1-nav-des':'.f1-nav-sin');else await hit('dialog[open] .cc-step:nth-child('+(idx+1)+')');await sleep(750);}
const pose=()=>evCity(`(()=>{const b=document.querySelector('dialog[open] ${psel}'),im=b?.querySelector('img');if(!b||!im?.complete||!im.naturalWidth)return null;const p=b.closest('.cc-pane,.f1-world'),r=b.getBoundingClientRect(),socket=p?.querySelector('.f1-alloggio,.cc-seat,.os-seat,.cv-seat,.ig-seat,.vw-seat,.fd-seat,.gv-seat'),k=socket?.getBoundingClientRect();const key=p?.querySelector('.f1-frammento,.cc-key,.os-key,.cv-key,.ig-key,.vw-key,.fd-key,.gv-key');return {r:r.toJSON(),key:key?.getBoundingClientRect().toJSON(),socket:k?.toJSON(),img:im.src,size:[im.naturalWidth,im.naturalHeight],motion:im.dataset.r142Pose,aria:b.getAttribute('aria-label')};})()`);
async function captureRoom(name,hasGuide){
 const record={name,guide:hasGuide};rec.rooms.push(record);
 const actual=await active();record.active=actual;
 if(hasGuide){
  await wait(guide,'first actual dialogue '+name);
  const a=await wait(pose,'painted sprite in dialogue');assert.match(a.img,/-still\.webp$/);record.speech=await evCity("document.querySelector("+JSON.stringify(dialogue)+"+' p')?.textContent");
  assert.ok(record.speech?.length>20);await capture(width+'-'+city+'-'+name+'-speech');await closeGuide();
  const b=await wait(async()=>{let p=await pose();return p?.motion==='study-motion'&&p.img.endsWith('-inspect.webp')?p:null},'moving study sprite '+name);
  record.actor=b;assert.ok(b.r.left>=-1&&b.r.right<=width+1&&b.r.height>85);assert.ok(b.size[0]>100&&b.size[1]>=600);
  const disjoint=(r,k)=>!k||k.width===0||k.height===0||r.right<=k.left+3||r.left>=k.right-3||r.top>=k.bottom-3||r.bottom<=k.top+3;
  assert.ok(disjoint(b.r,b.socket),'custodian does not obstruct socket');assert.ok(disjoint(b.r,b.key),'custodian does not obstruct fragment');
  await capture(width+'-'+city+'-'+name+'-pose1');await sleep(1820);await capture(width+'-'+city+'-'+name+'-pose2');
  await hit('dialog[open] '+psel);await wait(guide,'touch reopens dialogue');await closeGuide();
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await wait(async()=>{const p=await pose();return p?.motion==='study-still'},'reduced-motion sprite');await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});await wait(async()=>{const p=await pose();return p?.motion==='study-motion'},'natural motion restored');
 }else{assert.ok(!(await guide()));assert.ok(!(await pose()),'no extra NPC in other room');await capture(width+'-'+city+'-'+name);}
}
try{
 await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 await send('Page.navigate',{url:local});await startPage();await capture(width+'-home');
 // Proper bridge + persistent QA save. No real user resources touched.
 if(ful)await ev("(()=>{const k='eclissi.collaudo.voltera.v1',s=JSON.parse(localStorage.getItem(k)||'null')||{normal:0,normalCapacity:20000,energy:0,prisms:0,offset:0,restored:[],restoredAt:{},fragments:[],pending:{},wins:{},cardPending:{},cardReceipts:{},transactions:{},locks:{},boss:true};s.restored=[...new Set([...s.restored,'centrale','serrature'])];s.restoredAt={...(s.restoredAt||{}),centrale:Date.now(),serrature:Date.now()};localStorage.setItem(k,JSON.stringify(s));return true})()");
 else await ev(`(()=>{const k='eclissi-stage-2040-centrale-v1:'+ ${JSON.stringify(label)},s=JSON.parse(localStorage.getItem(k)||'null')||{level:0,energy:0,credits:0,last:Date.now()/1000,revision:0,receipt:null};s.level=1;s.luceEnergyLevel=1;s.luceJobs={crediti:null,energia:null};localStorage.setItem(k,JSON.stringify(s));return true})()`);
 await ev("localStorage.setItem("+JSON.stringify(city==='acqua'?'eclissi.collaudo.acqua.frammento-speciale.v1':'eclissi.collaudo.'+city+'.frammento-quarto.v1')+",'trovato');true");
 await visit();
 await selectAndEnter();
 if(f1){await captureRoom('centro',true);await next(-1);await captureRoom('sinistra',false);await next(1);assert.equal(await guide(),false,'dialogue only once');await next(1);await captureRoom('quarta',true);await next(1);await captureRoom('destra',false)}
 else {await captureRoom('room1',true);await next(1,1);await captureRoom('room2',true);await next(1,2);await captureRoom('room3',false);await next(1,3);await captureRoom('room4',false)}
 assert.equal(new Set(rec.rooms.map(r=>r.active)).size,4,'four distinct real rooms');
 if(f1)await next(-1);else await next(-1,1);
 const activeSel=f1?'.f1-world:not([inert])':'.cc-pane:not([inert])';
 const keySel=activeSel+' :is(.f1-frammento,.cc-key,.os-key,.cv-key,.ig-key,.vw-key,.fd-key,.gv-key)',seatSel=activeSel+' :is(.f1-alloggio,.cc-seat,.os-seat,.cv-seat,.ig-seat,.vw-seat,.fd-seat,.gv-seat)';
 const phase=()=>evCity("document.querySelector("+JSON.stringify(activeSel)+")?.dataset.fase||document.querySelector("+JSON.stringify(activeSel)+")?.dataset.phase");
 const before=await phase(),kpt=await wait(()=>touchRect(keySel),'native special fragment',20000),spt=await wait(()=>touchRect(seatSel),'native special socket',20000);
 await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:kpt.x,y:kpt.y,id:1}]});for(let i=1;i<=16;i++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:kpt.x+(spt.x-kpt.x)*i/16,y:kpt.y+(spt.y-kpt.y)*i/16,id:1}]});await sleep(24)}await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 const after=await wait(async()=>{let p=await phase();return p&&p!==before?p:null},'native key accepted',15000);
 await wait(async()=>{let p=await pose();return p?.motion==='study-still'},'custodian pauses when lock moves');
 rec.placement={before,after};await capture(width+'-'+city+'-special-real-insert');

 const seen=await evCity(`Object.keys(localStorage).filter(k=>k.includes('.guide-serrature.v1.')&&localStorage.getItem(k)==='1')`);assert.equal(seen.length,2);
 if(errors.some(x=>/TypeError|ReferenceError|Invalid hook call/.test(x)))throw Error('script errors '+JSON.stringify(errors));
 rec.result='PASS';console.log('PASS',JSON.stringify(rec));  
}catch(e){rec.error=String(e);console.error('FAIL',rec.error,JSON.stringify(rec));await capture(width+'-'+city+'-error').catch(()=>{});throw e}
finally{rec.errors=errors;writeFileSync(join(out,'report.json'),JSON.stringify(rec,null,2))}
}finally{try{socket?.close()}catch{}proc.kill();server.close();}
