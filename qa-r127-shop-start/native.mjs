#!/usr/bin/env node
import {createServer} from 'node:http';import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync,readFileSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';import {tmpdir} from 'node:os';import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'dist-staging'),out=resolve(process.argv[3]||'r95-library-native'),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';mkdirSync(out,{recursive:true});
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const pin=process.env.R127_PIN||'446630bbf2854b4cbe6568816c554adbe9b6bcdb';
const root='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/'+pin+'/dist-stage/';
const map=JSON.parse(readFileSync(join(dir,'asset-map.json'),'utf8'));
const observed=new Set(),cache=new Map(),pending=new Map(),proxyFailures=[];
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function remoteGet(f,remote,known){
 if(cache.has(f))return cache.get(f);
 if(pending.has(f))return pending.get(f);
 const task=(async()=>{
  let last=0,reason='';
  for(let i=0;i<7;i++){
   try{
    // Bypass a failed raw edge only for a retry of the same public pinned asset.
    const url=i&&remote.includes('raw.githubusercontent.com')?remote+(remote.includes('?')?'&':'?')+'qa-r123-retry='+i:remote;
    const rsp=await fetch(url,{signal:AbortSignal.timeout(60000)});
    last=rsp.status;
    if(rsp.ok){
     const buf=Buffer.from(await rsp.arrayBuffer());cache.set(f,buf);
     if(i)console.log('Proxy recovered',f,'attempt',i+1,buf.length);
     return buf;
    }
    reason='HTTP '+rsp.status;
    if(last===404&&!known)break;
   }catch(e){reason=String(e);last=0}
   await pause(Math.min(5000,350*2**i)+Math.random()*180)
  }
  proxyFailures.push({path:f,status:last,reason});console.error('PROXY_FINAL_FAILURE',f,last,reason);
  return null;
 })();
 pending.set(f,task);
 try{return await task}finally{pending.delete(f)}
}
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://127.0.0.1');if(!u.pathname.startsWith(prefix)){res.writeHead(404).end();return}
 const f=decodeURIComponent(u.pathname.slice(prefix.length))||'index.html';
 const local=resolve(dir,f);if(local.startsWith(dir+'/')&&existsSync(local)&&statSync(local).isFile()){observed.add(f);res.setHeader('content-type',map.paths[f]||type[extname(f)]||'application/octet-stream');createReadStream(local).pipe(res);return}
 const remote=map.shared[f]?.[0]||root+f.split('/').map(encodeURIComponent).join('/');
 const mime=map.shared[f]?.[1]||map.paths[f]||type[extname(f)]||'application/octet-stream';
 const buf=await remoteGet(f,remote,!!(map.shared[f]||map.paths[f]));
 if(!buf){res.writeHead(502).end();return}
 observed.add(f);res.setHeader('content-type',mime);res.end(buf)
}catch(e){console.error('PROXY_ERROR',String(e));res.writeHead(502).end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const baseURL='http://127.0.0.1:'+port+prefix+'index.html';const baseOrigin=new URL(baseURL).origin;
const chrome=process.env.CHROME_BIN||['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].find(existsSync);assert.ok(chrome);const proc=spawn(chrome,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--remote-debugging-port=0','--user-data-dir='+mkdtempSync(join(tmpdir(),'r95-library-')),'--no-first-run','about:blank'],{stdio:['ignore','ignore','pipe']});const sleep=ms=>new Promise(r=>setTimeout(r,ms));let output='';proc.stderr.on('data',d=>output+=d.toString());let socket;
try{
 for(let i=0;i<350&&!output.includes('DevTools listening on')&&proc.exitCode===null;i++)await sleep(100);assert(output.includes('DevTools listening on'),'CDP browser unavailable: '+output.slice(-2200));const d=new URL(output.match(/DevTools listening on (ws:\/\/[^\s]+)/)[1]);const target=(await (await fetch('http://'+d.host+'/json/list')).json()).find(x=>x.type==='page');socket=new WebSocket(target.webSocketDebuggerUrl);await new Promise((ok,fail)=>{socket.addEventListener('open',ok,{once:true});socket.addEventListener('error',fail,{once:true})});const inf=new Map();let seq=0,errors=[],dialogs=[],loaderErrors=[],cast=[],recording=false;const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;inf.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});socket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&inf.has(m.id)){const f=inf.get(m.id);inf.delete(m.id);m.error?f.reject(Error(JSON.stringify(m.error))):f.resolve(m.result)}else if(m.method==='Page.screencastFrame'){
 if(recording){const file='cast-'+String(cast.length).padStart(5,'0')+'.jpg';writeFileSync(join(out,file),Buffer.from(m.params.data,'base64'));cast.push({file,t:m.params.metadata.timestamp||Date.now()/1000})}
 void send('Page.screencastFrameAck',{sessionId:m.params.sessionId});
 }else if(m.method==='Runtime.exceptionThrown'){errors.push(m.params.exceptionDetails.text+' '+(m.params.exceptionDetails.exception?.description||''))}else if(m.method==='Page.javascriptDialogOpening'){dialogs.push(m.params.message);void send('Page.handleJavaScriptDialog',{accept:false});}});const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 async function wait(fn,label,ms=20000){const t=Date.now();while(Date.now()-t<ms){try{const x=await fn();if(x)return x}catch{}await sleep(180)}throw Error('Missing '+label+': '+String(await ev('document.body?.innerText?.slice(0,2000)')))}
 const rect=sel=>ev(`(()=>{const sel=${JSON.stringify(sel)};function f(doc,dx=0,dy=0){for(const e of doc.querySelectorAll(sel)){const r=e.getBoundingClientRect();const cs=doc.defaultView.getComputedStyle(e);if(r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'&&!e.disabled){return {x:r.x+r.width/2+dx,y:r.y+r.height/2+dy,w:r.width,h:r.height,text:e.textContent,aria:e.getAttribute('aria-label'),checked:e.getAttribute('aria-checked'),background:cs.backgroundColor}}}for(const fr of doc.querySelectorAll('iframe')){try{const r=fr.getBoundingClientRect();const a=f(fr.contentDocument,dx+r.x,dy+r.y);if(a)return a}catch{}}return null}return f(document)})()`);const byText=rx=>ev(`(()=>{const re=new RegExp(${JSON.stringify(rx)},'i');function f(doc,dx=0,dy=0){for(const e of doc.querySelectorAll('button')){const r=e.getBoundingClientRect(),cs=doc.defaultView.getComputedStyle(e);if(r.width&&r.height&&cs.visibility!=='hidden'&&cs.display!=='none'&&!e.disabled&&re.test((e.innerText||e.getAttribute('aria-label')||'').trim()))return {x:r.x+r.width/2+dx,y:r.y+r.height/2+dy,text:e.innerText}}for(const fr of doc.querySelectorAll('iframe')){try{const r=fr.getBoundingClientRect(),a=f(fr.contentDocument,dx+r.x,dy+r.y);if(a)return a}catch{}}return null}return f(document)})()`);
 const tap=async(r)=>{assert.ok(r);await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x,y:r.y,id:1}]});await sleep(75);await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});};const touchRect=sel=>ev(`(()=>{const sel=${JSON.stringify(sel)};
 function localHit(doc,elem,x,y){let n=doc.elementFromPoint(x,y);for(let i=0;n?.shadowRoot&&i<6;i++){const deep=n.shadowRoot.elementFromPoint(x,y);if(!deep||deep===n)break;n=deep;}return n&&(n===elem||elem.contains(n))}
 function deepQuery(root,sel){const out=[...root.querySelectorAll(sel)];for(const e of root.querySelectorAll('*'))if(e.shadowRoot)out.push(...deepQuery(e.shadowRoot,sel));return out}
 function search(doc,sx=1,sy=1,dx=0,dy=0,ancestor=(x,y)=>true){
   const vw=doc.defaultView.innerWidth,vh=doc.defaultView.innerHeight;
   for(const e of deepQuery(doc,sel)){const r=e.getBoundingClientRect(),cs=doc.defaultView.getComputedStyle(e);
     if(!r.width||!r.height||cs.visibility==='hidden'||cs.display==='none'||e.disabled||e.closest('[inert],[hidden],[aria-hidden=true]'))continue;
     // Building hit boxes may overlap the map grip at their centre. Probe only
     // points actually inside the desired visible control and frame hit path.
     for(const fy of [.50,.68,.82,.35,.20,.90,.10])for(const fx of [.50,.35,.65,.20,.80,.10,.90]){
       const x=r.x+r.width*fx,y=r.y+r.height*fy;
       if(x<12||x>vw-12||y<12||y>vh-12||dx+x*sx<12||dx+x*sx>window.innerWidth-12||dy+y*sy<12||dy+y*sy>window.innerHeight-12||!localHit(doc,e,x,y)||!ancestor(x,y))continue;
       return{x:dx+x*sx,y:dy+y*sy,w:r.width*sx,h:r.height*sy,text:e.textContent,aria:e.getAttribute('aria-label'),hit:doc.elementFromPoint(x,y)?.outerHTML?.slice(0,250)};
     }
   }
   for(const fr of doc.querySelectorAll('iframe'))try{if(fr.closest('[inert],[hidden],[aria-hidden=true]'))continue;const r=fr.getBoundingClientRect(),inner=fr.contentDocument;
      const fx=r.width/fr.offsetWidth||1,fy=r.height/fr.offsetHeight||1;
      const bx=r.x+fr.clientLeft*fx,by=r.y+fr.clientTop*fy;
      const v=search(inner,sx*fx,sy*fy,dx+bx*sx,dy+by*sy,(x,y)=>localHit(doc,fr,bx+x*fx,by+y*fy)&&ancestor(bx+x*fx,by+y*fy));if(v)return v;
   }catch{}
   return null;
 }return search(document)})()`);
 const hit=async(sel)=>tap(await wait(()=>touchRect(sel),sel));
 async function closeMapIfOpen(){const m=await touchRect('.pull-grip[aria-expanded="true"]');if(m){console.log('Closing map before Home building touch');await tap(m);await wait(async()=>!(await rect('.pull-grip[aria-expanded="true"]')),'map closed',6000);await sleep(550);}}
 // qv() is ONLY called after the terrain texture and patches have loaded
 // and the WebGL renderer's first animation frame runs. The six buttons are
 // created before those awaits, with unset style.left/top and overlap at a
 // CSS static fallback position. They are NOT ready merely when DOM exists.
 const projectedHome=()=>ev(`(()=>{const frame=document.querySelector('iframe.approved-village-city');if(!frame||frame.closest('[inert],[hidden]'))return null;const doc=frame.contentDocument;if(!doc)return null;const plots=[...doc.querySelectorAll('button[data-edificio-home]')];if(plots.length!==6)return null;const out=plots.map(e=>{const r=e.getBoundingClientRect(),img=e.querySelector('img[data-plot]');return{id:e.dataset.edificioHome,left:e.style.left,top:e.style.top,iw:img?.style.width,loaded:!!img?.complete&&img.naturalWidth>0,x:r.x,y:r.y,w:r.width,h:r.height};});if(out.some(p=>!p.left||!p.top||!p.iw||!p.loaded||p.w<20||p.h<20))return null;if(new Set(out.map(p=>p.left+':'+p.top)).size!==6)return null;return out;})()`);
 async function waitHomeProjection(){
  const interrupted=()=>ev(`(()=>{const d=document.querySelector('iframe.approved-village-city')?.contentDocument;return /Caricamento interrotto|loading interrupted/i.test(d?.querySelector('#message')?.textContent||'')})()`);
  for(let attempt=0;attempt<3;attempt++){
   let got=await wait(async()=>{
    if(await interrupted())return {interrupted:true};
    const a=await projectedHome();if(!a)return null;await sleep(300);
    const b=await projectedHome();if(JSON.stringify(a)!==JSON.stringify(b))return null;
    await sleep(300);const c=await projectedHome();
    return JSON.stringify(b)===JSON.stringify(c)?c:null;
   },'Home real qv projection/terrain ready',150000).catch(()=>null);
   if(Array.isArray(got))return got;
   console.log('Home real renderer interrupted/unready, retry navigation',attempt+1,'proxy failures',JSON.stringify(proxyFailures));
   if(attempt<2){loaderErrors.push(...errors);errors.length=0;await boot();await closeMapIfOpen();await sleep(600)}
  }
  console.error('Home projection diagnostics',await ev(`(()=>{const f=document.querySelector('iframe.approved-village-city'),d=f?.contentDocument;return{outerText:document.body?.innerText?.slice(0,1000),frameSrc:f?.src,frameInert:f?.inert,message:d?.querySelector('#message')?.textContent,plots:[...(d?.querySelectorAll('button[data-edificio-home]')||[])].map(b=>({id:b.dataset.edificioHome,left:b.style.left,top:b.style.top,image:b.querySelector('img')?.src,loaded:b.querySelector('img')?.complete,naturalWidth:b.querySelector('img')?.naturalWidth}))}})()`));
  await capture('home-projection-timeout-'+Date.now());throw Error('Missing Home real qv projection after retry; proxy failures '+JSON.stringify(proxyFailures));
 }
 async function enterHomeBuilding(id,inside){const sel='button[data-edificio-home="'+id+'"]';await closeMapIfOpen();const projection=await waitHomeProjection();
 await ev(`(()=>{window.__r123Cues=window.__r123Cues||[];const b=window.__eclissiR81Bus;if(!b||b.__r123Observed)return false;const old=b.play;b.play=function(owner,name,valid,volume){const n=document.querySelector('.bay-cell[aria-hidden="false"] .hangar-native-r33');const entry={name,frame:n?.dataset.nativeFrame,task:n?.dataset.lavoro,bay:n?.dataset.posto,played:null};window.__r123Cues.push(entry);const p=old.call(this,owner,name,valid,volume);Promise.resolve(p).then(v=>entry.played=!!v).catch(()=>entry.played=false);return p};b.__r123Observed=true;return true})()`);
 console.log('Home projected plots',projection);await capture('home-'+id+'-before-touch-'+Date.now());const target=await wait(()=>touchRect(sel),'touchable visible '+sel,30000);console.log('Native building tap',id,target);await tap(target);await sleep(500);await capture('home-'+id+'-after-touch-'+Date.now());
   // The building must be genuinely selected before pressing the entry button.
   await wait(async()=>await rect(sel+'[aria-pressed="true"]')||await rect(inside),'selected '+id,12000);
   if(!(await rect(inside))){await hit('button.enter,button#enter');}
   await wait(()=>rect(inside),'native room '+id,35000);
 }const capture=async(name)=>{const shot=await send('Page.captureScreenshot',{format:'png'});writeFileSync(join(out,name+'.png'),Buffer.from(shot.data,'base64'));};

 // Native public-path QA. All storage isolated by fresh temporary Chromium profile.
 // No real purchase, paid pack or actual user account. Optional setup only uses
 // the trial economy helper, explicitly recorded as fixture-prepared.
 await send('Page.enable');await send('Runtime.enable');
 const report=[];
 const fsel=city=>'#collaudo-'+city+' iframe,iframe[data-territorio="'+city+'"]';
 const frameExpr=city=>'document.querySelector('+JSON.stringify(fsel(city))+')';
 const docExpr=city=>'('+frameExpr(city)+')?.contentDocument';
 const details=()=>ev(`(()=>{const out=[];function scan(d,n=0){if(!d||n>4)return;const buttons=[];function add(r){for(const b of r.querySelectorAll('button')){const a=b.getBoundingClientRect(),c=b.ownerDocument.defaultView.getComputedStyle(b);if(a.width>0&&a.height>0&&c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0&&buttons.length<45)buttons.push({label:b.innerText.trim().slice(0,100)||b.getAttribute('aria-label')||b.title,disabled:b.disabled,w:Math.round(a.width),h:Math.round(a.height)});}for(const h of r.querySelectorAll('*'))if(h.shadowRoot)add(h.shadowRoot);}add(d);out.push({url:d.URL,text:d.body?.innerText?.slice(0,2200),buttons,dialogs:[...d.querySelectorAll('dialog[open]')].map(e=>({label:e.getAttribute('aria-label'),id:e.id,klass:e.className,text:e.innerText.slice(0,900)})),brokenImages:[...d.images].filter(e=>e.complete&&!e.naturalWidth&&!e.hidden&&e.getBoundingClientRect().width>0).map(e=>e.src).slice(0,12)});for(const fr of d.querySelectorAll('iframe'))try{if(!fr.closest('[hidden],[inert]'))scan(fr.contentDocument,n+1)}catch{}}scan(document);return out})()`);
 const selectorText=(sel)=>ev(`(()=>{const s=${JSON.stringify(sel)};function find(d){const e=d?.querySelector(s);if(e)return{label:e.getAttribute('aria-label'),text:e.innerText?.slice(0,1600),dataset:{...e.dataset}};for(const f of d?.querySelectorAll('iframe')||[])try{const r=find(f.contentDocument);if(r)return r}catch{}return null}return find(document)})()`);
 const safeTap=async(sel,ms=12000)=>tap(await wait(()=>touchRect(sel),sel,ms));
 const maybeTap=async(sel)=>{let r=await touchRect(sel);if(!r)return false;await tap(r);await sleep(250);return true;};
 async function swipe(sel,left=true,ms=10000){const r=await wait(()=>rect(sel),sel,ms);const y=r.y+r.h*.22,x1=r.x+(left?.28:-.28)*r.w,x2=r.x+(left?-.28:.28)*r.w;await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x1,y,id:1}]});for(let i=1;i<=16;i++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x1+(x2-x1)*i/16,y,id:1}]});await sleep(22)}await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(700);}
 async function boot(){
  await send('Page.navigate',{url:baseURL});
  const splash=await wait(async()=>await byText('ENTRA ALLA BASE|ENTER.*BASE')||await touchRect('.pull-grip[aria-expanded]'),'boot',35000);
  if(await byText('ENTRA ALLA BASE|ENTER.*BASE'))await tap(splash);
  const end=Date.now()+55000;while(Date.now()<end){if(await touchRect('.pull-grip[aria-expanded]'))return;const input=await rect('input[type="text"]:not([hidden]),input:not([type]):not([hidden])');if(input){await tap(input);await send('Input.insertText',{text:'Collaudo QA Shop start R127'});const c=await byText('CONFERMA.*ENTRA|CONFIRM.*ENTER');if(c)await tap(c);}
   const skip=await byText('^Salta$|^Skip$|^Avanti$|^Next$|^Continua$|^Continue$');if(skip)await tap(skip);await sleep(350);}
  throw Error('Home map handle not found');
 }
 async function dismissGreeting(){
  for(let n=0;n<6;n++){const q=await touchRect('dialog.fd-vignetta[open] button.jade-key,dialog[open][aria-label*="Arrivo"] button.jade-key');if(!q)break;await tap(q);await sleep(350);}
 }



 const width=Number(process.env.R127_WIDTH||393),height=width===393?852:920;
 const scope=process.env.R127_SCOPE||'home';const rec={width,height,scope,fixtureOnly:true,levels:{},guides:{},regions:{},upgrades:[],errors:[],result:'FAIL'};
 try{
  await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
  await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await boot();await dismissGreeting();
  const inv=()=>ev("(()=>{const s=JSON.parse(localStorage.getItem('eclissi_fleet_collection_v2'));return {level:s.village?.tracks?.shop?.level||1,job:s.village?.tracks?.shop?.job,credits:s.credits,owned:s.owned,packsOpened:s.packsOpened,market:s.market}})()");
  // Actual active room in main or same-origin territory iframe, never hidden DOM.
  const finder="function find(d){const m=d.querySelector('.market-room');if(m&&m.getClientRects().length&&!m.closest('[hidden],[inert]'))return m;for(const f of d.querySelectorAll('iframe'))try{if(!f.hidden&&!f.closest('[hidden],[inert]')){const a=find(f.contentDocument);if(a)return a}}catch{}return null}";
  const readM=expression=>ev('(()=>{'+finder+';const m=find(document);if(!m)return null;return '+expression+'})()');
  const status=()=>readM("({city:m.dataset.r126City,level:+m.dataset.r126Level,rarity:m.dataset.r126Rarity,stop:m.querySelector('.market-walk')?.dataset.stop,locked:m.querySelector('.market-walk')?.dataset.r126ExchangeLocked,page:m.dataset.page,clerk:m.querySelector('.home-bar-clerk-r34')?.dataset.r58Sleeping,landmark:m.querySelector('.market-world')?.dataset.regionalBarR55})");
  const guide=()=>readM("(()=>{const g=m.querySelector('.home-bar-greeting-r48[data-r126-guide]:not([hidden])');if(!g)return null;const r=g.getBoundingClientRect(),w=m.ownerDocument.defaultView.innerWidth,h=m.ownerDocument.defaultView.innerHeight;return{stop:g.dataset.r126Guide,city:g.dataset.r126Shop,text:g.textContent,rect:{x:r.x,y:r.y,w:r.width,h:r.height},viewport:{w,h}}})()");
  const seen=()=>ev("Object.keys(localStorage).filter(k=>k.startsWith('eclissi-r126-shop-guide:')).sort()");
  async function checkGuide(city,stop){
   const g=await wait(async()=>{let v=await guide();return v?.city===city&&v?.stop===stop?v:null},city+' '+stop+' first guide',35000);
   assert.ok(g.text.length>24,g.text);assert.ok(g.rect.x>=7&&g.rect.x+g.rect.w<=g.viewport.w-7,JSON.stringify(g));assert.ok(g.rect.y>=-3&&g.rect.y+g.rect.h<=g.viewport.h+3,JSON.stringify(g));
   rec.guides[city+':'+stop]=g;await capture(width+'-'+city+'-'+stop+'-guide');
  }
  async function expectNoGuide(){await wait(async()=>{let v=await status();return v?.clerk==='true'},'clerk parked',35000);assert.equal(await guide(),null,'unexpected repeat guide')}
  async function move(stop,left=true){await swipe('.market-walk',left,18000);await wait(async()=>{let z=await status();return z?.stop===stop?z:null},'native stop '+stop,18000)}
  async function openLedger(stop){await safeTap('.market-walk [data-stall="'+stop+'"]',18000);await wait(async()=>{let z=await status();return z?.page===stop?z:null},'ledger '+stop,16000);assert.equal(await guide(),null);}
  async function closeLedger(){await safeTap('.market-room .ledger header button.jade-key');await wait(async()=>{let z=await status();return z&&!z.page?z:null},'ledger closed',16000)}
  async function selectedShop(){
   await closeMapIfOpen();await waitHomeProjection();
   const sel='button[data-edificio-home="shop"]';
   if(!await rect(sel+'[aria-pressed="true"]')){await safeTap(sel,30000);await wait(()=>rect(sel+'[aria-pressed="true"]'),'Home Shop selected',15000)}
  }
  async function openHome(n){
   await selectedShop();await hit('button.enter,button#enter');
   let v=await wait(async()=>{let z=await status();return z?.city==='home'?z:null},'Home real Shop entry',35000);
   assert.equal(v.level,n);assert.equal(v.stop,'packs');assert.equal(v.page,'');assert.equal(v.rarity,['','Comune','Comune','Rara','Epica','Leggendaria'][n]);
   return v
  }
  async function closeShop(){await safeTap('.approved-village-panel-head .eclissi-room-return');await wait(async()=>!(await status()),'shop room closed',18000);await sleep(800)}
  async function gateProof(city){
   const before=await inv();
   await swipe('.market-walk',true,15000);
   const v=await status();assert.equal(v.stop,'singles');assert.equal(v.level,1);assert.equal(v.locked,'true');
   await wait(()=>readM("!!m.querySelector('[data-r126-lock-feedback=true]')"),'locked exchange feedback');
   await capture(width+'-'+city+'-exchange-blocked-swipe');
   // Same native control supports keyboard arrows. Give the current showcase focus
   // just as tabbing would, then dispatch the real ArrowRight key.
   await readM("(()=>{m.querySelector('[data-stall=singles]').focus({preventScroll:true});return true})()");
   await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39,nativeVirtualKeyCode:39});
   await send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39,nativeVirtualKeyCode:39});
   await sleep(350);assert.equal((await status()).stop,'singles');assert.equal((await status()).page,'');
   const disabled=await readM("m.querySelector('[data-stall=swap]')?.getAttribute('aria-disabled')");assert.equal(disabled,'true');
   const direct=await touchRect('.market-walk [data-stall=swap]');if(direct){await tap(direct);await sleep(250);assert.equal((await status()).page,'');assert.equal((await status()).stop,'singles')}
   assert.deepEqual(await inv(),before,'blocked access changed inventory');return {swipe:'blocked',keyboard:'blocked',directVisible:!!direct,level:1}
  }
  async function examineLevel(n,city='home',first=false){
   const before=await inv();const regionalBefore=city==='home'?null:await readM("m.ownerDocument.defaultView.frameElement.campaignMarket.snapshot()");let findings={level:n,city,regionalBefore:regionalBefore&&{credits:regionalBefore.credits,revision:regionalBefore.revision}};
   let initial=await status();assert.equal(initial.level,n);assert.equal(initial.stop,'decks');
   if(first){await checkGuide(city,'decks');if(city==='home'){await sleep(11500);assert.equal((await guide())?.stop,'decks','guide vanished before read');await safeTap('.r126-guide-close');assert.equal(await guide(),null);rec.guideStayedUntilDismissed=true}}else await expectNoGuide();
   await openLedger('decks');
   findings.decks=await readM("[...m.querySelectorAll('[data-deck]')].map(e=>({tier:+e.dataset.r112Tier,required:+e.dataset.r126RequiredLevel,disabled:e.disabled}))");
   assert.ok(findings.decks.length>0);for(const d of findings.decks)assert.equal(d.disabled,d.required>n,JSON.stringify(d));
   await capture(width+'-'+city+'-L'+n+'-decks');await closeLedger();
   await move('packs',true);if(first){await checkGuide(city,'packs');assert.doesNotMatch((await guide()).text,/before buying|prima di acquistarlo|before purchase/i)}else await expectNoGuide();
   await openLedger('packs');
   findings.packs=await readM("[...m.querySelectorAll('[data-pack]')].map(e=>({id:e.dataset.pack,required:+e.dataset.r126RequiredLevel,unlocked:e.dataset.r126Unlocked==='true'}))");
   assert.equal(findings.packs.length,6);for(const p of findings.packs)assert.equal(p.unlocked,p.required<=n,JSON.stringify(p));
   assert.deepEqual(Object.fromEntries(findings.packs.map(p=>[p.id,p.required])),{'shop-pack-0':1,'shop-pack-1':3,'shop-pack-2':4,'shop-pack-3':5,'shop-pack-mixed-common':3,'shop-pack-mixed-rare':4});
   // Touch each real pack rack choice without buying. Check disabled purchase when locked.
   for(const p of findings.packs){
    await readM("(()=>{m.querySelector('[data-pack="+p.id+"]')?.scrollIntoView({block:'nearest'});return true})()");
    await safeTap('.pack-table [data-pack="'+p.id+'"]',15000);
    await wait(()=>readM("m.querySelector('[data-pack="+p.id+"]')?.getAttribute('aria-pressed')==='true'"),'select pack '+p.id);
    let b=await readM("(()=>{const b=m.querySelector('.buy-pack');return{disabled:b.disabled,text:b.textContent}})()");
    if(!p.unlocked){assert.equal(b.disabled,true,p.id);assert.ok(b.text.includes(String(p.required)),JSON.stringify(b))}else if(city==='home'){assert.equal(b.disabled,false,p.id+' unlocked but action disabled '+JSON.stringify(b))}else if(b.disabled){assert.match(b.text,/credit|credito|crediti|crédit/i,p.id+' unlocked rarity but wrong disabled reason '+JSON.stringify(b));assert.doesNotMatch(b.text,/unlock|sblocca|niveau|level/i)}
    p.buy=b;
   }
   await capture(width+'-'+city+'-L'+n+'-packs');await closeLedger();
   await move('singles',true);if(first)await checkGuide(city,'singles');else await expectNoGuide();
   await openLedger('singles');await safeTap('.ledger .choice-trigger');
   findings.singles=await readM("[...m.querySelectorAll('.choice-menu [role=option]')].map(e=>e.textContent)");
   assert.equal(findings.singles.length,[0,1,1,2,3,4][n]);await capture(width+'-'+city+'-L'+n+'-singles');
   await safeTap('.ledger .choice-trigger');await closeLedger();
   if(n===1){findings.exchange=await gateProof(city)}
   else{
    await move('swap',true);
    if(n===2&&city==='home'||first||city==='fulmine'&&!(await seen()).includes('eclissi-r126-shop-guide:fulmine:swap'))await checkGuide(city,'swap');else await expectNoGuide();
    await openLedger('swap');
    findings.exchange=await readM("[...m.querySelectorAll('.exchange-unit .dial button')].map(e=>({required:+e.dataset.r126RequiredLevel,disabled:e.disabled,text:e.textContent}))");
    assert.equal(findings.exchange.length,4);for(const d of findings.exchange)assert.equal(d.disabled,d.required>n);
    assert.deepEqual(findings.exchange.map(d=>d.required),[1,3,4,5]);await capture(width+'-'+city+'-L'+n+'-swap');await closeLedger();
   }
   assert.deepEqual(await inv(),before,'inspection changed inventory');if(city!=='home'){const regionalAfter=await readM("m.ownerDocument.defaultView.frameElement.campaignMarket.snapshot()");assert.equal(regionalAfter.credits,regionalBefore.credits,'local credits changed');assert.equal(regionalAfter.revision,regionalBefore.revision,'local receipt revision changed')}return findings
  }
  async function doUpgrade(n,cancel=false){
   await selectedShop();let before=await inv();assert.equal(before.level,n);
   await safeTap('button.up,button#upgrade',18000);
   await wait(()=>rect('dialog.r109-home-upgrade[open]'),'real Shop upgrade confirmation',20000);
   const quote=await ev("document.querySelector('dialog.r109-home-upgrade[open]').innerText");assert.ok(quote.includes(String(n+1)),quote);
   await capture(width+'-upgrade-'+n+'-to-'+(n+1)+(cancel?'-cancel':''));
   if(cancel){await safeTap('dialog.r109-home-upgrade[open] footer button:first-child');await wait(async()=>!(await rect('dialog.r109-home-upgrade[open]')),'cancelled');assert.deepEqual(await inv(),before,'cancel spent or upgraded');rec.cancel={before:before.level,after:(await inv()).level};return}
   for(let j=0;j<2;j++){let q=await touchRect('dialog.r109-home-upgrade[open] footer button:last-child');if(!q)break;await tap(q);await sleep(800)}
   await wait(async()=>((await inv()).level===n+1),'native completed upgrade '+(n+1),25000);const after=await inv();assert.equal(after.level,n+1);
   assert.deepEqual(after.owned,before.owned);assert.equal(after.packsOpened,before.packsOpened);rec.upgrades.push({from:n,to:n+1,quote,beforeCredits:before.credits,afterCredits:after.credits});
   await wait(async()=>!(await rect('dialog.r109-home-upgrade[open]')),'confirmation closed')
  }

  async function openMap(){
   await sleep(700);
   if(!(await rect('.pull-grip[aria-expanded=true]')))await safeTap('.pull-grip[aria-expanded=false]',18000);
   await wait(()=>touchRect('.pull-sheet[data-open=true][data-moving=false] .collaudo2040-hotspot'),'map open stable',18000);
   await sleep(500);
  }
  async function travelTo(city){
   const target=city===null?'.map-village-in-scene':'.collaudo2040-hotspot[data-territorio="'+city+'"]';
   const arrived=()=>city===null?ev("!!document.querySelector('iframe.approved-village-city:not([data-away=true])')&&!document.querySelector('#collaudo-fulmine:not([hidden])')"):ev('!!document.querySelector('+JSON.stringify('#collaudo-fulmine:not([hidden]) iframe[data-territorio="'+city+'"]:not([hidden])')+')');
   for(let j=0;j<3;j++){
    await openMap();const q=await wait(()=>touchRect(target),target,18000);console.log('MAP_TOUCH',city,q);await tap(q);
    let ok=await wait(arrived,'active map territory '+city,5000).catch(()=>false);if(ok){await sleep(600);return}
    await sleep(900)
   }
   throw Error('Map native travel did not activate '+city)
  }
 const fulminePoint=(id,offset=0)=>ev(`(()=>{const id=${JSON.stringify(id)},offset=${offset};function scan(d,dx=0,dy=0,sx=1,sy=1){const img=d.querySelector('#strutture img.edificio[data-edificio="'+id+'"]');if(img&&img.complete&&img.naturalWidth){const b=img.parentElement.getBoundingClientRect(),c=d.createElement('canvas');c.width=Math.max(16,Math.round(b.width*3));c.height=Math.max(16,Math.round(b.height*3));const x=c.getContext('2d',{willReadFrequently:true});const canvases=[...img.parentElement.querySelectorAll('.corpo-fulmine canvas')];
 if(canvases.length){for(const plane of canvases){const r=plane.getBoundingClientRect();x.drawImage(plane,(r.x-b.x)*c.width/b.width,(r.y-b.y)*c.height/b.height,r.width*c.width/b.width,r.height*c.height/b.height)}}else x.drawImage(img,0,0,c.width,c.height);const a=x.getImageData(0,0,c.width,c.height).data;
 let points=[];for(const fy of [.48,.36,.25,.60,.7,.13,.8,.53,.42,.3,.2,.65,.76])for(const fx of [.5,.4,.6,.3,.7,.2,.8,.45,.55,.35,.65]){const xx=b.left+b.width*fx,yy=b.top+b.height*fy,t=d.elementFromPoint(xx,yy);if(xx>4&&yy>4&&xx<d.defaultView.innerWidth-4&&yy<d.defaultView.innerHeight-4&&a[(Math.floor(c.height*fy)*c.width+Math.floor(c.width*fx))*4+3]>100&&t&&!t.closest('button,#azioni-pannello'))points.push({x:dx+xx*sx,y:dy+yy*sy});}return points[offset]||null;}
 for(const fr of d.querySelectorAll('iframe'))try{if(fr.closest('[inert],[hidden],[aria-hidden=true]'))continue;const r=fr.getBoundingClientRect(),x=r.width/fr.offsetWidth||1,y=r.height/fr.offsetHeight||1;const ans=scan(fr.contentDocument,dx+(r.x+fr.clientLeft*x)*sx,dy+(r.y+fr.clientTop*y)*sy,sx*x,sy*y);if(ans)return ans;}catch{}return null;}return scan(document)})()`);

  async function fulminePlot(){
   if(await ev("document.querySelector('#collaudo-fulmine iframe[data-territorio=fulmine]')?.contentDocument?.querySelector('#app')?.dataset.selezione==='shop'"))return true;
   for(let j=0;j<7;j++){
    const q=await wait(()=>fulminePoint('shop',j*3),'opaque Fulmine shop pixel '+j,15000);await tap(q);
    let ok=await wait(()=>ev("document.querySelector('#collaudo-fulmine iframe[data-territorio=fulmine]')?.contentDocument?.querySelector('#app')?.dataset.selezione==='shop'"),'actual Fulmine shop selected',1600).catch(()=>false);if(ok)return true;
    const c=await byText('^Chiudi$');if(c)await tap(c);await sleep(250)
   }return false
  }
  async function visitCity(city){
   const active=await ev('!!document.querySelector('+JSON.stringify('#collaudo-fulmine:not([hidden]) iframe[data-territorio="'+city+'"]:not([hidden])')+')');
   if(!active)await travelTo(city);
   await closeMapIfOpen();await sleep(650);
   if(city==='fulmine'){const intro=await byText('^Entra in città$|^Enter the city$');if(intro){await tap(intro);await sleep(650)}assert.ok(await wait(()=>ev("Array.from(document.querySelectorAll('iframe')).some(f=>{try{return f.contentWindow.CampagnaPonte?.active===true}catch{return false}})"),'real Fulmine bridge active',120000))}
   const sel=city==='fulmine'?'.edificio-unita[data-edificio=shop]':'button.edificio[data-edificio=shop]';
   await wait(()=>city==='fulmine'?fulminePoint('shop'):rect(sel),'real '+city+' Shop on city map',60000);
   await sleep(800);
   if(city==='fulmine')assert.ok(await wait(fulminePlot,'Fulmine alpha plot selected',22000),'Fulmine plot selection failed');
   else{
    // Returning from the same regional shop can leave its building selected.
    // Avoid toggling the existing selection off, and wait for actual contextual UI.
    if(!(await rect(sel+'[aria-pressed="true"]')))await safeTap(sel,25000);
    await wait(()=>rect(sel+'[aria-pressed="true"]'),'actual '+city+' Shop selected',10000);
   }
   await sleep(450);
   await tap(await wait(async()=>await touchRect('button.enter,button#enter,button[data-action=enter]')||await byText('^Entra$|^Enter$'),'city Shop entry action',20000));
   const v=await wait(async()=>{let z=await status();return z?.city===city?z:null},'native '+city+' Shop lazy room',40000);
   assert.equal(v.stop,'packs');assert.equal(v.landmark,city);return v
  }
  async function homeFromCity(){
   await closeShop();await travelTo(null);await waitHomeProjection();
  }

  function noDeckSpoilers(){return readM("(()=>({shelf:m.querySelectorAll('[data-stall=decks] [data-r127-closed-deck]').length,shelfFaces:m.querySelectorAll('[data-stall=decks] .stall-face[data-id]').length,ledgerFaces:[...m.querySelectorAll('.ledger .stall-face[data-id]')].filter(q=>!q.closest('details:not([open])')).length,displayBoxes:m.querySelectorAll('.ledger [data-r127-closed-deck]').length,contents:!!m.querySelector('[data-r127-deck-contents]')}))()")}
  async function confirmQuote(cancel){
    const sel='dialog.r112-shop-quote[open]';await wait(()=>touchRect(sel+' footer button:first-child'),'shop quote',20000);
    await capture(width+'-shop-'+(cancel?'cancel':'confirm')+'-'+Date.now());
    if(cancel){await safeTap(sel+' footer button:first-child');await wait(async()=>!(await rect(sel)),'shop quote cancelled');return}
    for(let i=0;i<2;i++){const r=await touchRect(sel+' footer button:last-child');if(!r)break;await tap(r);await sleep(600)}
    await wait(async()=>!(await rect(sel)),'shop confirmation closed',18000)
  }
  async function keyAction(sel,key,code,number){
    await readM("(()=>{m.querySelector("+JSON.stringify(sel)+").focus({preventScroll:true});return true})()");
    await send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:number,nativeVirtualKeyCode:number});
    await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:number,nativeVirtualKeyCode:number});
  }
  async function purchaseProof(){
    // Isolated fixture: empty most card collection, enough normal trial credits.
    // No purchase in any real user profile; actual native quote + receipt path.
    await ev("(()=>{const k='eclissi_fleet_collection_v2',s=JSON.parse(localStorage.getItem(k));s.owned={};s.credits=50000;s.village.savedDecks=[null,null,null];localStorage.setItem(k,JSON.stringify(s));dispatchEvent(new Event('eclissi-shop-changed'));return true})()");
    await boot();await openHome(2);const before=await inv();
    await openLedger('packs');let packPre=await readM("({cards:m.querySelectorAll('.ledger .stall-face[data-id]').length,pack:!!m.querySelector('.unboxing'),slots:m.querySelector('.pack-table .offer p')?.textContent})");assert.equal(packPre.cards,0);assert.equal(packPre.pack,false);
    await safeTap('.buy-pack');await wait(()=>rect('dialog.r112-shop-quote[open]'),'pack quote');assert.equal(await readM("m.querySelectorAll('.ledger .stall-face[data-id]').length"),0);await confirmQuote(true);assert.deepEqual(await inv(),before);
    await safeTap('.buy-pack');await confirmQuote(false);await wait(()=>readM("m.querySelector('.unboxing')?.dataset.stage==='sealed'"),'actual purchased sealed pack',25000);await capture(width+'-paid-pack-sealed');
    await keyAction('.seal-pull','ArrowRight','ArrowRight',39);await wait(()=>readM("m.querySelector('.unboxing')?.dataset.stage==='tray'"),'real sealed sticker removal');
    await keyAction('.tray-pull','ArrowDown','ArrowDown',40);await wait(()=>readM("m.querySelector('.unboxing')?.dataset.stage==='cards'&&m.querySelector('.unboxing')?.dataset.ready==='true'"),'cards loaded after opening',40000);
    for(let i=1;i<=5;i++){await safeTap('.turn-card[data-up=false]');await wait(()=>readM("Number(m.querySelector('.five')?.dataset.count)>="+i),"turned card "+i);await sleep(490)}
    const visible=await readM("m.querySelector('.featured')?.getAttribute('aria-label')");assert.ok(visible?.length>5);await capture(width+'-paid-pack-revealed');
    await safeTap('.finish-case');await wait(()=>readM("!m.querySelector('.unboxing')"),'pack completed');assert.equal((await inv()).packsOpened,before.packsOpened+1);await closeLedger();
    await move('decks',false);await openLedger('decks');const boxes=await noDeckSpoilers();assert.ok(boxes.displayBoxes>0&&boxes.shelf>0);assert.equal(boxes.shelfFaces,0);assert.equal(boxes.ledgerFaces,0);
    await safeTap('.deck-display button[data-deck]:not([disabled])');await wait(()=>rect('.deck-buy'),'missing copies deck price');const pre=await noDeckSpoilers();assert.equal(pre.ledgerFaces,0);assert.equal(pre.contents,false);assert.ok(await readM("!!m.querySelector('[data-r127-deck-sealed-note]')"));const deckBefore=await inv();
    await safeTap('.deck-buy');await wait(()=>rect('dialog.r112-shop-quote[open]'),'deck quote');assert.equal((await noDeckSpoilers()).ledgerFaces,0);await confirmQuote(true);assert.deepEqual(await inv(),deckBefore);
    await safeTap('.deck-buy');await confirmQuote(false);await wait(()=>rect('[data-r127-deck-reveal]'),'purchased deck inspect available',25000);assert.equal((await noDeckSpoilers()).ledgerFaces,0);await safeTap('[data-r127-deck-reveal]');await wait(()=>readM("m.querySelectorAll('[data-r127-deck-contents] .stall-face[data-id]').length>0"),'actual possessed deck cards after purchase',30000);assert.ok(await rect('.prepare'));await capture(width+'-paid-deck-revealed');
    const cardCount=await readM("m.querySelectorAll('[data-r127-deck-contents] .stall-face[data-id]').length");
    return {sealedOffer:packPre,packPaidOpenedAndTurned:true,packCancelNoSpend:true,deckClosedBeforeBuy:true,deckCancelNoSpend:true,ownedDeckExplicitCards:cardCount,prepare:true};
  }
  async function checkInitialAndOrder(city,reopen,first=true){
    const before=await inv(),regionBefore=city==='home'?null:await readM("m.ownerDocument.defaultView.frameElement.campaignMarket.snapshot()");
    let st=await status();assert.equal(st.stop,'packs');assert.equal(st.page,'');
    assert.deepEqual(await readM("[...m.querySelectorAll('.market-walk [data-stall]')].map(e=>e.dataset.stall)"),['decks','packs','singles','swap']);
    if(first)await checkGuide(city,'packs');else await expectNoGuide();
    await capture(width+'-'+city+'-pack-entry');
    // Move to the first physical room on the LEFT, open/close it: close ledger returns there.
    await move('decks',false);if(first)await checkGuide(city,'decks');else await expectNoGuide();
    await openLedger('decks');const cover=await noDeckSpoilers();assert.ok(cover.displayBoxes>0&&cover.shelf>0);assert.equal(cover.shelfFaces,0);assert.equal(cover.ledgerFaces,0);await closeLedger();assert.equal((await status()).stop,'decks');
    await move('packs',true);await expectNoGuide();await openLedger('packs');
    assert.equal(await readM("m.querySelectorAll('[data-pack]').length"),6);await closeLedger();assert.equal((await status()).stop,'packs');
    await move('singles',true);if(first)await checkGuide(city,'singles');else await expectNoGuide();
    await openLedger('singles');await closeLedger();assert.equal((await status()).stop,'singles');
    if(st.level===1)await gateProof(city);else{await move('swap',true);await checkGuide(city,'swap');await openLedger('swap');await closeLedger();assert.equal((await status()).stop,'swap')}
    assert.deepEqual(await inv(),before,'inspection changed inventory');
    if(regionBefore){const after=await readM("m.ownerDocument.defaultView.frameElement.campaignMarket.snapshot()");assert.equal(after.credits,regionBefore.credits);assert.equal(after.revision,regionBefore.revision)}
    await closeShop();await reopen();assert.equal((await status()).stop,'packs');assert.equal((await status()).page,'');await expectNoGuide();await capture(width+'-'+city+'-pack-reentry');
    return {start:'packs',order:['decks','packs','singles','swap'],ledgerReturn:'same stop',reentry:'packs',noRepeatedGuide:true,level:st.level,exchange:st.level===1?'blocked':'available'}
  }
  assert.equal((await inv()).level,1);
  if(scope==='home'){
    await openHome(1);rec.levels.L1=await checkInitialAndOrder('home',()=>openHome(1));await closeShop();
    await doUpgrade(1,false);await openHome(2);rec.levels.L2=await checkInitialAndOrder('home',()=>openHome(2),false);await closeShop();
    await boot();await openHome(2);await expectNoGuide();assert.equal((await status()).stop,'packs');rec.reload='packs';await closeShop();rec.purchase=await purchaseProof();
  } else {
    await visitCity('fulmine');rec.regions.fulmine=await checkInitialAndOrder('fulmine',()=>visitCity('fulmine'));await homeFromCity();
    await visitCity('acqua');rec.regions.acqua=await checkInitialAndOrder('acqua',()=>visitCity('acqua'));await homeFromCity();
    await boot();await visitCity('acqua');await expectNoGuide();assert.equal((await status()).stop,'packs');rec.reload='acqua packs';
  }
  assert.equal(errors.length,0,'runtime errors '+errors.join(';'));assert.equal(proxyFailures.length,0,'proxy errors');rec.result='PASS'
 }catch(e){rec.error=String(e);console.error(e);await capture(width+'-failure').catch(()=>{});try{rec.details=await details()}catch{}}
 rec.errors=errors;rec.dialogs=dialogs;rec.proxyFailures=proxyFailures;rec.loaderErrors=loaderErrors;console.log(JSON.stringify(rec));writeFileSync(join(out,'report.json'),JSON.stringify(rec,null,2));if(rec.result!=='PASS')process.exitCode=1;
 }finally{socket?.close();proc.kill();server.close();}
