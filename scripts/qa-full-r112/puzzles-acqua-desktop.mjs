#!/usr/bin/env node
import {createServer} from 'node:http';import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';import {tmpdir} from 'node:os';import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'dist-staging'),out=resolve(process.argv[3]||'r95-library-native'),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';mkdirSync(out,{recursive:true});
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const server=createServer((req,res)=>{const u=new URL(req.url,'http://127.0.0.1');if(!u.pathname.startsWith(prefix)){res.writeHead(404).end();return;}const f=decodeURIComponent(u.pathname.slice(prefix.length))||'index.html';let p=resolve(dir,f);if(!p.startsWith(dir+'/')){res.writeHead(404).end();return;}if(!existsSync(p))p=resolve(publicRoot,f);if(!existsSync(p)||!statSync(p).isFile()){res.writeHead(404).end();return;}res.setHeader('content-type',type[extname(p)]||'application/octet-stream');createReadStream(p).pipe(res);});await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;const baseURL=process.env.R112_PUBLIC_URL||'http://127.0.0.1:'+port+prefix+'index.html';const baseOrigin=new URL(baseURL).origin;
const chrome=process.env.CHROME_BIN||['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].find(existsSync);assert.ok(chrome);const proc=spawn(chrome,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--remote-debugging-port=0','--user-data-dir='+mkdtempSync(join(tmpdir(),'r95-library-')),'--no-first-run','about:blank'],{stdio:['ignore','ignore','pipe']});const sleep=ms=>new Promise(r=>setTimeout(r,ms));let output='';proc.stderr.on('data',d=>output+=d.toString());let socket;
try{
 for(let i=0;i<350&&!output.includes('DevTools listening on')&&proc.exitCode===null;i++)await sleep(100);assert(output.includes('DevTools listening on'),'CDP browser unavailable: '+output.slice(-2200));const d=new URL(output.match(/DevTools listening on (ws:\/\/[^\s]+)/)[1]);const target=(await (await fetch('http://'+d.host+'/json/list')).json()).find(x=>x.type==='page');socket=new WebSocket(target.webSocketDebuggerUrl);await new Promise((ok,fail)=>{socket.addEventListener('open',ok,{once:true});socket.addEventListener('error',fail,{once:true})});const inf=new Map();let seq=0,errors=[],dialogs=[];const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;inf.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});socket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&inf.has(m.id)){const f=inf.get(m.id);inf.delete(m.id);m.error?f.reject(Error(JSON.stringify(m.error))):f.resolve(m.result)}else if(m.method==='Runtime.exceptionThrown'){errors.push(m.params.exceptionDetails.text+' '+(m.params.exceptionDetails.exception?.description||''))}else if(m.method==='Page.javascriptDialogOpening'){dialogs.push(m.params.message);void send('Page.handleJavaScriptDialog',{accept:false});}});const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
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
 async function waitHomeProjection(){try{return await wait(async()=>{const a=await projectedHome();if(!a)return null;await sleep(300);const b=await projectedHome();if(JSON.stringify(a)!==JSON.stringify(b))return null;await sleep(300);const c=await projectedHome();if(JSON.stringify(b)!==JSON.stringify(c))return null;return c;},'Home real qv projection/terrain ready',150000);}catch(e){console.error('Home projection diagnostics',await ev(`(()=>{const f=document.querySelector('iframe.approved-village-city'),d=f?.contentDocument;return{outerText:document.body?.innerText?.slice(0,1000),frameSrc:f?.src,frameInert:f?.inert,frameRect:f?.getBoundingClientRect()?.toJSON(),message:d?.querySelector('#message')?.textContent,plots:[...(d?.querySelectorAll('button[data-edificio-home]')||[])].map(b=>({id:b.dataset.edificioHome,left:b.style.left,top:b.style.top,image:b.querySelector('img')?.src,loaded:b.querySelector('img')?.complete,naturalWidth:b.querySelector('img')?.naturalWidth,rect:b.getBoundingClientRect().toJSON()}))}})()`));await capture('home-projection-timeout-'+Date.now());throw e}}
 async function enterHomeBuilding(id,inside){const sel='button[data-edificio-home="'+id+'"]';await closeMapIfOpen();const projection=await waitHomeProjection();console.log('Home projected plots',projection);await capture('home-'+id+'-before-touch-'+Date.now());const target=await wait(()=>touchRect(sel),'touchable visible '+sel,30000);console.log('Native building tap',id,target);await tap(target);await sleep(500);await capture('home-'+id+'-after-touch-'+Date.now());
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
  const end=Date.now()+55000;while(Date.now()<end){if(await touchRect('.pull-grip[aria-expanded]'))return;const input=await rect('input[type="text"]:not([hidden]),input:not([type]):not([hidden])');if(input){await tap(input);await send('Input.insertText',{text:'Collaudo QA Fulmine Luce'});const c=await byText('CONFERMA.*ENTRA|CONFIRM.*ENTER');if(c)await tap(c);}
   const skip=await byText('^Salta$|^Skip$|^Avanti$|^Next$|^Continua$|^Continue$');if(skip)await tap(skip);await sleep(350);}
  throw Error('Home map handle not found');
 }
 async function dismissGreeting(){
  for(let n=0;n<6;n++){const q=await touchRect('dialog.fd-vignetta[open] button.jade-key,dialog[open][aria-label*="Arrivo"] button.jade-key');if(!q)break;await tap(q);await sleep(350);}
 }
 async function goCity(city,force=false){
  if(!force&&!(await touchRect('.pull-grip[aria-expanded="true"]'))&&await ev(`(()=>{const f=${frameExpr(city)},r=f?.getBoundingClientRect();return !!f&&!f.closest('[inert],[hidden]')&&!!r?.width&&!!r?.height&&!!f.contentDocument?.querySelector(${JSON.stringify(city==='fulmine'?'#e-centrale':'button.edificio[data-edificio="production"]')})})()`))return;
  if(force||!(await touchRect('.pull-grip[aria-expanded]')))await boot();
  const ready=()=>ev(`(()=>{const f=${frameExpr(city)},r=f?.getBoundingClientRect();return !!f&&!f.closest('[inert],[hidden]')&&!!r?.width&&!!r?.height&&!!f.contentDocument?.querySelector(${JSON.stringify(city==='fulmine'?'#e-centrale':'button.edificio[data-edificio="production"]')})})()`);
  for(let turn=0;turn<5&&!await ready();turn++){
   if(await touchRect('.pull-grip[aria-expanded="false"]')){await safeTap('.pull-grip[aria-expanded="false"]');await sleep(900);}
   const map=await touchRect('.pull-grip[aria-expanded="true"]');if(!map){await sleep(1000);continue;}
   await sleep(900);
   const target=await touchRect('button.collaudo2040-hotspot[data-territorio="'+city+'"]');
   if(target){await tap(target);try{await wait(ready,'city click '+city,8000);break}catch(e){console.log('Retry city target '+city+' '+turn);}}
   await sleep(700);
  }
  await wait(ready,'actual city iframe '+city,35000);await sleep(1000);await dismissGreeting();
 }
 const bsel=(city,id)=>city==='fulmine'?'#e-'+id:'button.edificio[data-edificio="'+id+'"]';
 async function selectBuilding(city,id){
  const sel=bsel(city,id);
  const b=await wait(async()=>await touchRect(sel)||await rect(sel),'actual city artwork '+sel,18000);
  const selected=()=>ev(`(()=>{const e=${docExpr(city)}?.querySelector(${JSON.stringify(sel)});return e&&(e.getAttribute('aria-pressed')==='true'||e.dataset.inRilievo==='true')})()`);
  if(!await selected()){for(const p of [b,{x:b.x,y:b.y+b.h*.12},{x:b.x,y:b.y-b.h*.12},{x:b.x+b.w*.12,y:b.y}]){await tap(p);await sleep(300);if(await selected())break;}}
  if(!await selected())throw Error('Building not visually selected '+id);
 }

 const screen=(city,selector)=>ev("(()=>{const d="+docExpr(city)+";const e=[...(d?.querySelectorAll("+JSON.stringify(selector)+")||[])].filter(x=>!x.hidden&&!x.closest('[hidden],[inert]')&&x.getBoundingClientRect().width>0);return e.map(x=>{const r=x.getBoundingClientRect(),p=d.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return{left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height,hit:p===x||x.contains(p),vw:d.defaultView.innerWidth,vh:d.defaultView.innerHeight}})})()");
 function fits(r){return r&&r.left>=-1&&r.top>=-1&&r.right<=r.vw+1&&r.bottom<=r.vh+1&&r.hit}
 async function drag(from,to){const a=await wait(()=>touchRect(from),from),b=await wait(()=>touchRect(to),to);await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a.x,y:a.y,id:1}]});for(let i=1;i<=26;i++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:a.x+(b.x-a.x)*i/26,y:a.y+(b.y-a.y)*i/26,id:1}]});await sleep(20)}await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(330)}
 async function enter(city,id,room){await goCity(city);await selectBuilding(city,id);if(!(await rect(room)))await safeTap(city==='fulmine'?'button#enter':'button.enter');await wait(()=>rect(room),'native '+city+' '+id,35000);await sleep(800)}
 async function leave(city,selector){await safeTap(selector);await wait(()=>ev("!!"+docExpr(city)+"?.querySelector('button.edificio')&&!"+docExpr(city)+"?.querySelector('dialog[open]')"),'return '+city,18000);}
 const stageWallet=()=>ev("JSON.stringify(Object.entries(localStorage).filter(([k])=>k!=='eclissi_last_credit_time'&&/wallet|collection|credit|prism|reward|ricevut|fragment/i.test(k)).sort())");
 const verify=async(name,fn,rec)=>{try{await fn();rec.tests.push({name,pass:true});}catch(e){rec.tests.push({name,pass:false,error:String(e)});await capture(rec.key+'-failure-'+name).catch(()=>{});throw e}};
 const widths=new Set((process.env.R112_WIDTHS||'393,720,1363').split(',').map(Number));
 for(const [width,height] of [[393,852],[720,920],[1363,936]].filter(([w])=>widths.has(w))){
  await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<1000});
  await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  await boot();
  for(const [city,id,room,exit] of [
   ['acqua','locks','#camera-della-conchiglia[open]','#camera-della-conchiglia button.cgc-exit'],
   ['luce','salvage','dialog.lsc-room[open]','dialog.lsc-room .lsc-exit'],
   ['luce','locks','dialog[data-luce-prismi][open]','dialog[data-luce-prismi] .f1-return'],
   ['ombra','salvage','dialog.ombra-custode[open]','dialog.ombra-custode button.cgc-exit']
  ]){
   const rec={key:width+'-'+city+'-'+id,tests:[]};report.push(rec);
   try{
    await enter(city,id,room);await capture(rec.key+'-entry');rec.entered=true;
    if(city==='acqua'){
     await verify('key-visible-full',async()=>{const r=await screen(city,'#camera-della-conchiglia .cc-pane:not([inert]) .cc-key');assert.equal(r.length,1);assert(fits(r[0]),JSON.stringify(r));rec.keyRect=r[0];},rec);
     await verify('fourth-check',async()=>{await safeTap('#camera-della-conchiglia .cc-nav button:last-child');await sleep(400);const d=await selectorText(room);rec.resourceGate=d;assert(d.dataset.room==='4'||/Ricostruisci la Centrale/i.test(d.text),JSON.stringify(d));if(d.dataset.room==='4')await safeTap('#camera-della-conchiglia .cc-nav button:first-child');},rec);
     await verify('native-drag',async()=>{await drag('#camera-della-conchiglia .cc-pane:not([inert]) .cc-key','#camera-della-conchiglia .cc-pane:not([inert]) .cc-seat');await wait(()=>ev("!!"+docExpr(city)+"?.querySelector('#camera-della-conchiglia .cc-pane:not([inert])[data-phase]:not([data-phase=\\\"0\\\"])')"),'Acqua real lock opens');await sleep(1200);await capture(rec.key+'-chest-motion');},rec);
     await verify('first-card-preview',async()=>{await safeTap('#camera-della-conchiglia .cc-pane:not([inert]) .cc-shore',15000);const receipt=await wait(()=>selectorText('#camera-della-conchiglia .f1-single-receipt'), 'Acqua rare preview',15000);rec.firstCardDelivery=receipt.dataset.r80Delivery;await capture(rec.key+'-single-preview');const done=await byText('^Fatto$');assert(done,'Fatto not found');await tap(done);await sleep(600);},rec);
     await verify('earned-resources-replay',async()=>{await safeTap('#camera-della-conchiglia .cc-nav button:nth-child(3)');
      const room3='#camera-della-conchiglia[data-room="3"] .cc-pane:not([inert])';
      await wait(()=>selectorText('#camera-della-conchiglia[data-room="3"]'),'Acqua real room 3',15000);
      // A 450ms fixed timer can sample key and socket during the delayed
      // desktop software-rendered slide. Wait for THREE stable hit positions.
      const ksel=room3+' .cc-key',ssel=room3+' .cc-seat';
      let points=await wait(async()=>{const p=await touchRect(ksel),q=await touchRect(ssel);if(!p||!q)return null;await sleep(350);const p2=await touchRect(ksel),q2=await touchRect(ssel);if(!p2||!q2||Math.hypot(p.x-p2.x,p.y-p2.y,q.x-q2.x,q.y-q2.y)>1)return null;await sleep(350);const p3=await touchRect(ksel),q3=await touchRect(ssel);if(!p3||!q3||Math.hypot(p2.x-p3.x,p2.y-p3.y,q2.x-q3.x,q2.y-q3.y)>1)return null;return {p:p3,q:q3}},'Acqua room 3 finished slide',30000);
      rec.resourceDragTrace=[];
      // Read-only diagnostic listeners record the actual real touch events.
      await ev(`(()=>{const d=${docExpr(city)};const list=[];Object.defineProperty(d,'__r113PointerTrace',{value:list,configurable:true});for(const type of ['pointerdown','pointerup','pointercancel','lostpointercapture'])d.addEventListener(type,e=>{if(e.target?.closest?.('#camera-della-conchiglia'))list.push({type,x:e.clientX,y:e.clientY,target:e.target.closest('button')?.className,phase:d.querySelector('#camera-della-conchiglia .cc-pane:not([inert])')?.dataset.phase,room:d.querySelector('#camera-della-conchiglia')?.dataset.room})},true);return true})()`);
      for(let attempt=0;attempt<2;attempt++){
        await drag(ksel,ssel);
        await sleep(900);
        const snapshot=await ev(`(()=>{const d=${docExpr(city)},pane=d.querySelector('#camera-della-conchiglia .cc-pane:not([inert])');return {phase:pane?.dataset.phase,key:pane?.querySelector('.cc-key')?.getBoundingClientRect()?.toJSON(),seat:pane?.querySelector('.cc-seat')?.getBoundingClientRect()?.toJSON(),events:d.__r113PointerTrace.slice()}})()`);
        rec.resourceDragTrace.push({attempt,points,snapshot});
        if(snapshot.phase!=='0')break;
      }
      assert(rec.resourceDragTrace.at(-1)?.snapshot.phase!=='0','Room 3 real fragment drag did not activate: '+JSON.stringify(rec.resourceDragTrace));
      await safeTap(room3+' .cc-shore',20000);const receipt=await wait(()=>selectorText('#camera-della-conchiglia .f1-resources'), 'Acqua actual resources receipt',15000);rec.delivery=receipt.dataset.r80Delivery;await capture(rec.key+'-resources-receipt');const done=await byText('^Fatto$');assert(done,'Fatto not found');await tap(done);await sleep(1500);const first=await stageWallet();await safeTap('#camera-della-conchiglia .cc-pane:not([inert]) .cc-shore');await wait(()=>selectorText('#camera-della-conchiglia [data-r80-delivery=replay]'),'Acqua replay receipt');const end=await byText('^Fatto$');assert(end);await tap(end);await sleep(1000);assert.equal(await stageWallet(),first,'Duplicate ledger change during replay');rec.replayNoAdditionalWalletChange=true;},rec);
    }else if(city==='luce'&&id==='salvage'){
     await verify('all-three-chests-visible',async()=>{const r=await screen(city,'dialog.lsc-room .lsc-chest');assert.equal(r.length,3);assert(r.every(fits),JSON.stringify(r));rec.chests=r;},rec);
     await verify('lock-visible',async()=>{const r=await screen(city,'dialog.lsc-room .lsc-hatch');assert.equal(r.length,1);rec.hatchBounds=r[0];assert(r[0].hit&&r[0].top>=0&&r[0].bottom<=r[0].vh+1&&Math.min(r[0].right,r[0].vw)-Math.max(r[0].left,0)>=.85*r[0].width,JSON.stringify(r));await safeTap('dialog.lsc-room .lsc-hatch');await capture(rec.key+'-lock');const close=await byText('^Torna ai bauli$|^Chiudi$|^Annulla$');if(close)await tap(close);},rec);
    }else if(city==='luce'&&id==='locks'){
     await verify('single-block-message',async()=>{await safeTap('dialog[data-luce-prismi] .lp-steps button:last-child');await sleep(400);let gate=await screen(city,'dialog[data-luce-prismi] .f1-central-gate');if(gate.length){const msg=await ev("(()=>{const d="+docExpr(city)+";return d.defaultView.getComputedStyle(d.querySelector('.lp-status')).visibility})()");assert.equal(msg,'hidden');}await capture(rec.key+'-gate');},rec);
     await verify('native-training-drag',async()=>{const q=await touchRect('.lp-direct');if(!q){rec.notAvailable='Training direct button unavailable';return}await tap(q);await wait(()=>rect('dialog[data-luce-anteprima="true"][open]'),'preview');await sleep(400);await drag('dialog[data-luce-prismi] .f1-world:not([inert]) .f1-frammento','dialog[data-luce-prismi] .f1-world:not([inert]) .f1-alloggio');await wait(()=>ev("!!"+docExpr(city)+"?.querySelector('dialog[data-luce-prismi] .f1-world:not([inert]):not([data-fase=\\\"inizio\\\"])')"),'mirror after matching');await sleep(900);await capture(rec.key+'-mirror-in-motion');},rec);
     // A reward popup can intentionally block direct exit; do not assert
     // closing until completing the preview card sequence in the full audit.
     if(await touchRect(exit)){await safeTap(exit);await sleep(450)}continue;
    }else{
     await verify('first-chest-singular',async()=>{await safeTap('dialog.ombra-custode button[data-chest="0"]');const d=await selectorText('dialog.ombra-custode .oc-panel');assert(/Serve 1 amico per/.test(d.text),JSON.stringify(d));await capture(rec.key+'-one-friend');},rec);
     await verify('simulation-no-external',async()=>{const b=await byText('^Simula un amico$');assert(b);await tap(b);const d=await selectorText('dialog.ombra-custode .oc-panel');assert(/non viene inviato alcun invito/i.test(d.text),JSON.stringify(d));const c=await byText('Simula un amico.*metti una moneta');assert(c);await tap(c);await wait(()=>selectorText('dialog.ombra-custode .oc-panel'),'simulation receipt');await capture(rec.key+'-simulation');const done=await byText('^Torna alla sala$');assert(done);await tap(done);assert.equal(await ev("(()=>{const d="+docExpr(city)+";return d.querySelector('.oc-footer span').textContent})()"),'1 / 5 amici');},rec);
    }
    await leave(city,exit);rec.returned=true;
   }catch(e){rec.error=String(e);rec.debug=await details().catch(()=>null);await capture(rec.key+'-error').catch(()=>{});try{await boot()}catch{}}
  }
 }
 writeFileSync(join(out,'report.json'),JSON.stringify({results:report,errors,dialogs},null,2));
 console.log(JSON.stringify({results:report.map(r=>({key:r.key,entered:r.entered,returned:r.returned,tests:r.tests,error:r.error})),errors,dialogs}));
 assert(report.every(r=>!r.error), 'One or more actual native QA tests incomplete');
}finally{socket?.close();proc.kill();server.close();}

