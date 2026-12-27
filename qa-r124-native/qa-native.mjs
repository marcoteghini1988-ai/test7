#!/usr/bin/env node
import {createServer} from 'node:http';import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync,readFileSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';import {tmpdir} from 'node:os';import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'dist-staging'),out=resolve(process.argv[3]||'r95-library-native'),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';mkdirSync(out,{recursive:true});
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const pin=process.env.R124_PIN||'aefda026d5faabb3b91940d1499c443c2996c06b';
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
  const end=Date.now()+55000;while(Date.now()<end){if(await touchRect('.pull-grip[aria-expanded]'))return;const input=await rect('input[type="text"]:not([hidden]),input:not([type]):not([hidden])');if(input){await tap(input);await send('Input.insertText',{text:'Collaudo QA Hangar R124'});const c=await byText('CONFERMA.*ENTRA|CONFIRM.*ENTER');if(c)await tap(c);}
   const skip=await byText('^Salta$|^Skip$|^Avanti$|^Next$|^Continua$|^Continue$');if(skip)await tap(skip);await sleep(350);}
  throw Error('Home map handle not found');
 }
 async function dismissGreeting(){
  for(let n=0;n<6;n++){const q=await touchRect('dialog.fd-vignetta[open] button.jade-key,dialog[open][aria-label*="Arrivo"] button.jade-key');if(!q)break;await tap(q);await sleep(350);}
 }

 const width=Number(process.env.R124_WIDTH||393),height=width===393?852:920;
 const rec={width,height,fixtureOnly:true,states:{},staff:{},errors:[],result:'FAIL'};
 try{
  await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
  await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await boot();
  // Observe real sound dispatch without changing sound behavior.
  await ev(`(()=>{window.__r123Cues=[];const b=window.__eclissiR81Bus;if(!b||b.__r123Observed)return false;const old=b.play;b.play=function(owner,name,valid,volume){const n=document.querySelector('.bay-cell[aria-hidden="false"] .hangar-native-r33');const entry={name,frame:n?.dataset.nativeFrame,task:n?.dataset.lavoro,bay:n?.dataset.posto,played:null};window.__r123Cues.push(entry);const p=old.call(this,owner,name,valid,volume);Promise.resolve(p).then(v=>entry.played=!!v).catch(()=>entry.played=false);return p};b.__r123Observed=true;return true})()`);
  await enterHomeBuilding('hangar','section.machine-bay');
  await capture(width+'-hangar-entry');
  const actorState=()=>ev(`(()=>{const cell=document.querySelector('.machine-bay .bay-cell[aria-hidden="false"]'),n=cell?.querySelector('.hangar-native-r33[data-native-ready=true]'),c=n?.querySelector('canvas'),r=n?.getBoundingClientRect();const stage=document.querySelector('.machine-bay .bay-stage');if(!n||!c||!r||r.width<10||r.height<20||c.width!==144||c.height!==192||cell.closest('[hidden],[inert]')||stage?.dataset.arrival!=='ready')return null;const p=cell.querySelector('.bay-hauler');return{bay:+n.dataset.posto,frame:+n.dataset.nativeFrame,task:n.dataset.lavoro,side:n.dataset.lato,label:c.getAttribute('aria-label'),x:r.x,y:r.y,w:r.width,h:r.height,actorZ:getComputedStyle(n).zIndex,haulerZ:p?getComputedStyle(p).zIndex:null,atlasCanvas:c.toDataURL(),fallback:n.style.getPropertyValue('--tech-img'),arrival:stage.dataset.arrival}})()`);
  const selected=()=>ev(`document.querySelector('.machine-bay .bay-cell[aria-hidden="false"] .bay-machine')?.getAttribute('aria-label')||null`);
  const arrive=()=>ev(`document.querySelector('.machine-bay .bay-stage')?.dataset.arrival||null`);
  const portrait=()=>ev(`(()=>{const im=document.querySelector('.shg-residents[data-room=hangar][data-speaking=true] img.shg-portrait');return im?.complete&&im.naturalWidth>0?{src:im.src,w:im.naturalWidth,h:im.naturalHeight,text:im.closest('.shg-residents')?.innerText}:null})()`);
  // First-visit greeting is native and must use the matching new portrait.
  let guide=await portrait();
  if(!guide){try{guide=await wait(portrait,'initial Tessa greeting',6500)}catch{}}
  if(!guide){
   await wait(async()=>{const v=await actorState();return v?.bay===0&&v.task==='banco'},'Tessa ready at bench',35000);
   await safeTap('.hangar-tecnico-guida.hangar-native-guide');
   guide=await wait(portrait,'Tessa native guide portrait',12000)
  }
  assert.ok(guide.src.includes('/ritratto-tessa-r123.webp'),JSON.stringify(guide));
  assert.equal(guide.w,129);assert.equal(guide.h,480);rec.portrait=guide;
  await capture(width+'-tessa-dialogue');
  for(let i=0;i<8;i++){
   const dlg=await portrait();if(!dlg)break;
   const b=await touchRect('.shg-residents[data-room=hangar][data-speaking=true] .shg-bubble-actions button:not(.shg-skip)')||await touchRect('.shg-residents[data-room=hangar][data-speaking=true] .shg-bubble-actions button.shg-skip');
   if(!b)break;await tap(b);await sleep(300)
  }
  await wait(async()=>!(await portrait()),'guide closed',12000);
  await wait(async()=>await arrive()==='ready','mother pedestal ready',35000);
  const mother=await selected();assert.ok(mother&&mother.length>4,mother);rec.before=mother;
  let a=await wait(async()=>{let v=await actorState();return v?.bay===0?v:null},'native new Tessa canvas',30000);
  assert.match(a.label,/Tessa/);assert.ok(a.fallback.includes('tessa-banco-r123.webp'));assert.ok(+a.actorZ<+a.haulerZ||a.haulerZ===null,JSON.stringify(a));
  const take=async(name,v)=>{const copy={...v};delete copy.atlasCanvas;rec.states[name]=copy;writeFileSync(join(out,width+'-'+name+'-canvas.png'),Buffer.from(v.atlasCanvas.split(',')[1],'base64'));await capture(width+'-'+name);console.log('NATIVE_STATE',name,JSON.stringify(copy))};
  recording=true;await send('Page.startScreencast',{format:'jpeg',quality:90,maxWidth:width,maxHeight:height,everyNthFrame:2});
  const deadline=Date.now()+42000;
  while(Date.now()<deadline){
   const v=await actorState();if(!v||v.bay!==0){await sleep(100);continue}
   if(v.task==='banco'&&!rec.states['bench-left']&&v.side==='sinistra')await take('bench-left',v);
   if(v.task==='banco'&&v.frame>=33&&v.frame<=45&&!rec.states.diagnostic)await take('diagnostic',v);
   if(v.task==='giro'&&!rec.states.turn)await take('turn',v);
   if(v.task==='passaggio'&&v.frame>=171&&v.frame<=201&&!rec.states.walk)await take('walk',v);
   if(v.task==='banco'&&v.side==='destra'&&!rec.states['bench-right'])await take('bench-right',v);
   if(['bench-left','diagnostic','turn','walk','bench-right'].every(k=>rec.states[k]))break;
   await sleep(70)
  }
  assert.ok(rec.states['bench-left']&&rec.states.diagnostic&&rec.states.turn&&rec.states.walk&&rec.states['bench-right'],'all original Tessa task states missing');
  rec.staff.tessa={label:a.label,fallback:a.fallback};
  async function checkSupport(bay,name,slug,left){
    await swipe('.machine-bay .bay-stage',left,15000);
    const v0=await wait(async()=>{const v=await actorState();return v?.bay===bay?v:null},'native '+name+' support',30000);
    assert.match(v0.label,new RegExp(name,'i'));assert.ok(v0.fallback.includes(slug+'-banco-r124.webp'));assert.ok(+v0.actorZ<+v0.haulerZ||v0.haulerZ===null,JSON.stringify(v0));rec.staff[slug]={label:v0.label,fallback:v0.fallback};
    const keys=['bench-left','diagnostic','turn','walk','bench-right'];const captured={};
    const deadline=Date.now()+42000;
    while(Date.now()<deadline){
      const v=await actorState();if(!v||v.bay!==bay){await sleep(100);continue}
      const states=[
       ['bench-left',v.task==='banco'&&v.side==='sinistra'],
       ['diagnostic',v.task==='banco'&&v.frame>=33&&v.frame<=45],
       ['turn',v.task==='giro'],
       ['walk',v.task==='passaggio'&&v.frame>=171&&v.frame<=201],
       ['bench-right',v.task==='banco'&&v.side==='destra']
      ];
      for(const [k,ok] of states)if(ok&&!captured[k]){captured[k]=true;await take(slug+'-'+k,v)}
      if(keys.every(k=>captured[k]))break;
      await sleep(70)
    }
    assert.ok(keys.every(k=>captured[k]),name+' task checkpoints missing '+JSON.stringify(captured));
  }
  await checkSupport(1,'Rafi','rafi',false);
  await swipe('.machine-bay .bay-stage',true,15000);
  await wait(async()=>{const v=await actorState();return v?.bay===0?v:null},'back mother before second support',20000);
  await checkSupport(2,'Noran','nora',true);
  await swipe('.machine-bay .bay-stage',false,15000);
  await wait(async()=>{const v=await actorState();return v?.bay===0?v:null},'back mother',20000);
  recording=false;await send('Page.stopScreencast');
  if(cast.length>3){
   let list='';for(let i=0;i<cast.length;i++){list+="file '"+cast[i].file+"'\n";if(i+1<cast.length)list+='duration '+Math.max(.025,Math.min(.6,cast[i+1].t-cast[i].t)).toFixed(4)+'\n'}
   writeFileSync(join(out,'cast-list.txt'),list);rec.castFrames=cast.length
  }
  rec.cues=await ev(`(window.__r123Cues||[]).filter(x=>x.name?.includes('hangar')||x.name==='footmetal')`);
  rec.audio=await ev(`window.__eclissiR81Bus?.snapshot?.()||null`);
  for(let n=0;n<3;n++){
   assert.ok(rec.cues.some(x=>x.name?.includes('hangar')&&+x.frame>=36&&+x.frame<44&&x.bay===String(n)&&x.played===true)||rec.audio?.enabled===false,'task foley cue absent bay '+n+' '+JSON.stringify(rec.cues));
   assert.ok(rec.cues.some(x=>x.name==='footmetal'&&x.bay===String(n)&&x.played===true)||rec.audio?.enabled===false,'footsteps missing bay '+n)
  }
  // Real machine substitution, not a fixture change or alternate UI mechanism.
  await safeTap('.machine-bay .bay-cell[aria-hidden="false"] .bay-machine');
  const replace=await wait(()=>byText('Sostituisci|Replace'),'native replace button',15000);await tap(replace);
  const choice=await wait(()=>touchRect('.bay-choices button:not(:disabled)')||rect('.bay-choices button:not(:disabled)'),'real owned machine choices',18000);
  await ev(`(()=>{window.__hangarQAPhases=[];const s=document.querySelector('.machine-bay .bay-stage');const o=new MutationObserver(()=>window.__hangarQAPhases.push(s.dataset.arrival));o.observe(s,{attributes:true,attributeFilter:['data-arrival']});return true})()`);
  await tap(choice);await wait(async()=>{const v=await selected();return v&&v!==mother&&await arrive()==='ready'&&v},'native swapped machine',40000);
  const after=await selected(),phases=await ev('window.__hangarQAPhases');assert.notEqual(mother,after);assert.ok(phases.includes('leaving')&&phases.includes('entering'),JSON.stringify(phases));rec.after=after;rec.phases=phases;await capture(width+'-mother-swapped');
  rec.observed=[...observed].filter(x=>/tecnico-tessa-r123|tessa-banco-r123|ritratto-tessa-r123|tecnico-rafi-|tecnico-nora-|rafi-banco-|nora-banco-/.test(x));
  assert.ok(rec.observed.includes('assets/tecnico-tessa-r123.webp'));
  assert.ok(rec.observed.includes('assets/tecnico-rafi-r124.webp')&&rec.observed.includes('assets/tecnico-nora-r124.webp'));
  assert.equal(errors.length,0,'runtime errors '+errors.join(';'));assert.equal(proxyFailures.length,0,'proxy errors');
  rec.result='PASS'
 }catch(e){rec.error=String(e);console.error(e);await capture(width+'-failure').catch(()=>{})}
 rec.errors=errors;rec.dialogs=dialogs;rec.proxyFailures=proxyFailures;rec.loaderErrors=loaderErrors;console.log(JSON.stringify(rec));writeFileSync(join(out,'report.json'),JSON.stringify(rec,null,2));if(rec.result!=='PASS')process.exitCode=1;
 }finally{socket?.close();proc.kill();server.close();}
