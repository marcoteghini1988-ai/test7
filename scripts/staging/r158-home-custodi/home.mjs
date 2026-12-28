#!/usr/bin/env node
import {createServer} from 'node:http';import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync,readFileSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';import {tmpdir} from 'node:os';import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'dist-staging'),out=resolve(process.argv[3]||'r95-library-native'),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';mkdirSync(out,{recursive:true});
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const pin=process.env.R128_COMBINED_PIN;assert.ok(pin);
const root='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/'+pin+'/dist-stage/';
let map;for(let i=0;i<7&&!map;i++){try{const r=await fetch(root+'asset-map.json?qa='+i,{signal:AbortSignal.timeout(20000)});if(r.ok)map=await r.json()}catch{}if(!map)await new Promise(r=>setTimeout(r,500*(i+1)))}assert.ok(map);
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
  const end=Date.now()+55000;while(Date.now()<end){if(await touchRect('.pull-grip[aria-expanded]'))return;const input=await rect('input[type="text"]:not([hidden]),input:not([type]):not([hidden])');if(input){await tap(input);await send('Input.insertText',{text:'Collaudo QA Hangar R125'});const c=await byText('CONFERMA.*ENTRA|CONFIRM.*ENTER');if(c)await tap(c);}
   const skip=await byText('^Salta$|^Skip$|^Avanti$|^Next$|^Continua$|^Continue$');if(skip)await tap(skip);await sleep(350);}
  throw Error('Home map handle not found');
 }
 async function dismissGreeting(){
  for(let n=0;n<6;n++){const q=await touchRect('dialog.fd-vignetta[open] button.jade-key,dialog[open][aria-label*="Arrivo"] button.jade-key');if(!q)break;await tap(q);await sleep(350);}
 }



 const width=Number(process.env.R128_WIDTH||393),height=width===393?852:920,rec={width,height,fixtureOnly:true,checks:{},errors:[],result:'FAIL'};
 try{
  await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  const lev=()=>ev("Number(document.querySelector('.approved-village-home')?.dataset.r128MonitorLevel)");
  const actor=()=>ev(`(()=>{const a=document.querySelector('.r128-monitor-ada');if(!a||a.hidden)return null;const p=a.getBoundingClientRect(),c=getComputedStyle(a);return{pose:a.dataset.pose,anchor:a.dataset.anchor,x:p.x,y:p.y,w:p.width,h:p.height,background:c.backgroundColor,tapHighlight:c.webkitTapHighlightColor,unread:a.dataset.unread,arriving:a.dataset.arriving,imageHeight:a.querySelector('img:first-child').getBoundingClientRect().height,filter:getComputedStyle(a.querySelector('img:first-child')).filter}})()`);
  async function ready(){await closeMapIfOpen();return await wait(async()=>{if(await projectedHome())return 'native';if(await touchRect('.r112-fallback:not([inert]) [data-edificio-home="challenges"]'))return 'fallback';return null},'Home real projection or compatible renderer',140000)}
  async function monitor(n){await ready();await safeTap('button[data-edificio-home="challenges"]',30000);await wait(()=>rect('[data-r126-terminal]'),'direct native monitor');assert.equal(await ev("document.querySelector('[data-r126-terminal]').dataset.monitorCount"),String(n));assert.equal(await ev("document.querySelector('[data-r126-terminal]').dataset.monitorPage"),'goals');assert.equal(await actor(),null);await capture(width+'-board-'+n);if(n>1){await swipe('.r126-monitor-viewport',true);await wait(async()=>await ev("document.querySelector('[data-r126-terminal]').dataset.monitorPage")==='attack','actual ranking page');assert.match(await ev("document.querySelector('.r126-monitor-page[aria-hidden=false]').innerText"),/ONLINE|online|collegato/i)}await safeTap('.r8-monitor-power');await wait(async()=>!(await rect('[data-r126-terminal]')),'monitor close');await ready()}
  async function upgrade(target){await ready();await safeTap('button[data-edificio-home="arena"]',30000);await sleep(550);await wait(()=>rect('button[data-edificio-home="arena"][aria-pressed=true]'),'arena selected');await safeTap('button.up,.r112-fallback-actions button:nth-of-type(3)',20000);await wait(()=>touchRect('dialog.r109-home-upgrade[open] footer button:last-child'),'actual upgrade quote',30000);await capture(width+'-upgrade-'+target);for(let n=0;n<3;n++){if(await lev()===target)break;const b=await touchRect('dialog.r109-home-upgrade[open] footer button:last-child');if(b)await tap(b);await sleep(500)}await wait(async()=>await lev()===target,'completed actual arena upgrade '+target,30000);await wait(()=>ev("document.querySelector('.approved-village-home')?.dataset.r128MonitorHome==='true'"),'Home restored',35000);await sleep(2500);await ready()}
  await boot();await ready();assert.equal(await lev(),1);assert.equal(await actor(),null);await capture(width+'-pre-L1');
  // Mira: actual Biblioteca native plot, original rear pose and visible first guide.
  await safeTap('button[data-edificio-home="command"]',30000);await sleep(650);
  if(!(await rect('.rr-scene.gallery')))await safeTap('button.enter,button#enter',30000);
  await wait(()=>rect('.rr-scene.gallery'),'native Biblioteca',35000);
  const mira=await wait(()=>ev(`(()=>{const e=document.querySelector('.shg-lookout'),i=e?.querySelector('img');if(!i?.complete||!i.naturalWidth)return null;const p=e.getBoundingClientRect(),r=i.getBoundingClientRect(),c=getComputedStyle(i);return{src:i.currentSrc||i.src,natural:[i.naturalWidth,i.naturalHeight],rect:p.toJSON(),art:r.toJSON(),animation:c.animationName,transform:c.transform,label:e.getAttribute('aria-label')}})()`),'Mira native rear artwork decoded',30000);
  assert.match(mira.src,/album-finestra-DK6PcEg-/);assert.deepEqual(mira.natural,[162,630]);assert.match(mira.label,/Mira/);assert.ok(mira.natural[1]>=mira.art.height*2,'actual Mira source density');assert.equal(mira.animation,'none');await capture(width+'-mira-library');
  if(!(await rect('.shg-bubble')))await safeTap('.shg-lookout');
  await wait(()=>rect('.shg-bubble'),'native Mira dialogue');const miratext=await ev("document.querySelector('.shg-bubble').innerText");assert.match(miratext,/Mira|Bibliotecaria/i);await capture(width+'-mira-guide');
  if(await touchRect('.shg-bubble .shg-skip'))await safeTap('.shg-bubble .shg-skip');else {const q=await touchRect('.shg-bubble-actions button');if(q)await tap(q);}
  await wait(async()=>!(await rect('.shg-bubble')),'Mira guide closed');
  await safeTap('.rr-scene.gallery .library-return.return-door');await wait(async()=>!(await rect('.rr-scene.gallery')),'return native Home');await ready();rec.checks.mira={...mira,dialogue:miratext};
  await safeTap('.r127-crypt-curator',30000);await wait(()=>rect('.r127-crypt-iva-dialog'),'Iva native outside');assert.equal(await ev("document.querySelector('.r127-crypt-iva-dialog p').textContent"),"Solo chi possiede le dieci gemme degli elementi può entrare nella Cripta.");await capture(width+'-iva');await safeTap('.r127-crypt-gate .eclissi-room-return');await wait(async()=>!(await rect('.r127-crypt-gate-wrap')),'Iva closed');await ready();await monitor(1);
  await upgrade(2);assert.equal(await actor(),null);await capture(width+'-pre-L2');await monitor(1);
  await ev(`(()=>{window.__r129AdaArrivalSeen=false;new MutationObserver(()=>{if(document.querySelector('.r128-monitor-ada[data-arriving=true]:not([hidden])'))window.__r129AdaArrivalSeen=true}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['data-arriving','hidden']});return true})()`);await upgrade(3);
  const a=await wait(actor,'Ada unlocked');assert.equal(a.pose,'talk');assert.equal(a.background,'rgba(0, 0, 0, 0)');assert.equal(a.tapHighlight,'rgba(0, 0, 0, 0)');assert.ok(a.h>=58&&a.imageHeight>=58);assert.equal(a.unread,'true');assert.equal(await ev('window.__r129AdaArrivalSeen'),true);await wait(()=>ev(`(()=>{const a=document.querySelector('.r128-monitor-ada');return [...a.querySelectorAll('img')].every(i=>i.complete&&i.naturalWidth===360&&i.naturalHeight===780)})()`),'both civilian images decoded');await capture(width+'-L3-ada-initial');
  const boardRect=await rect('button[data-edificio-home="challenges"]');assert.ok(a.x+a.w<=boardRect.x-boardRect.w/2+2,'Ada overlaps monitor');const adTap=await wait(()=>touchRect('.r128-monitor-ada'),'Ada actual touch path');await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:adTap.x,y:adTap.y,id:1}]});await sleep(100);await capture(width+'-ada-pressed');await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await wait(()=>rect('.r128-monitor-ada-guide'),'Ada dialogue');const dialogue=await ev("document.querySelector('.r128-monitor-ada-guide').innerText");assert.match(dialogue,/world rankings|classifiche mondiali/i);assert.match(dialogue,/online service|servizio online/i);await capture(width+'-ada-guide');await safeTap('.r128-monitor-ada-guide .jade-key');await wait(async()=>(await actor())?.pose==='watch','Ada turned towards monitor');await capture(width+'-L3-ada-watch');assert.equal(await ev("localStorage.getItem('eclissi.collaudo.home-guide.monitor-ada.v1')"),'1');assert.equal((await actor()).unread,'false');
  await monitor(4);await wait(async()=>(await actor())?.pose==='watch','Ada visible again after monitor closes');await boot();await ready();assert.equal(await lev(),3);await wait(async()=>(await actor())?.pose==='watch','Ada still watches after reload');assert.equal(await rect('.r128-monitor-ada-guide'),null);await capture(width+'-L3-ada-persist');
  await safeTap('.r128-monitor-ada');await wait(()=>rect('.r128-monitor-ada-guide'),'repeat dialogue on touch');await safeTap('.r128-monitor-ada-guide .jade-key');await upgrade(4);await wait(async()=>(await actor())?.pose==='watch','L4 keeps Ada');await monitor(5);await wait(async()=>(await actor())?.pose==='watch','Ada visible again after L4 monitor closes');await capture(width+'-L4-ada-persist');
  rec.checks.monitor={L1:'no Ada, goals',L2:'no Ada, goals',L3:'Ada first tap, dialogue, world rankings not live, turns right, persistent on reload and direct monitor with 4 pages',L4:'Ada stays watching, direct monitor five pages',actor:await actor()};
  assert.equal(errors.length,0,'runtime errors '+errors.join(';'));assert.equal(proxyFailures.length,0,'proxy errors');rec.result='PASS';
 }catch(e){rec.error=String(e);console.error(e);await capture(width+'-failure').catch(()=>{})}
 rec.errors=errors;rec.dialogs=dialogs;rec.proxyFailures=proxyFailures;rec.loaderErrors=loaderErrors;console.log(JSON.stringify(rec));writeFileSync(join(out,'report.json'),JSON.stringify(rec,null,2));if(rec.result!=='PASS')process.exitCode=1;
 }finally{socket?.close();proc.kill();server.close();}
