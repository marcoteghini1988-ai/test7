#!/usr/bin/env node
import {createServer} from 'node:http';import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync,readFileSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';import {tmpdir} from 'node:os';import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'dist-stage'),out=resolve(process.argv[3]||'r158-luce-native'),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';mkdirSync(out,{recursive:true});
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const pin=process.env.QA_BASE||'607997b9765a14db1a96d79d17a1202a6fc8ac3f';
const root='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/'+pin+'/dist-stage/';
let map;for(let i=0;i<6&&!map;i++){try{const r=await fetch(root+'asset-map.json?qa='+i,{signal:AbortSignal.timeout(20000)});if(r.ok)map=await r.json()}catch{}}assert.ok(map);const cache=new Map();
const observed=new Set(),patched=new Set();
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://127.0.0.1');if(!u.pathname.startsWith(prefix)){res.writeHead(404).end();return}
 const f=decodeURIComponent(u.pathname.slice(prefix.length))||'index.html';
 const local=join(dir,f);
 if(local.startsWith(dir+'/')&&existsSync(local)&&statSync(local).isFile()){patched.add(f);observed.add(f);res.setHeader('content-type',type[extname(f)]||'application/octet-stream');createReadStream(local).pipe(res);return}
 const remote=map.shared[f]?.[0]||root+f.split('/').map(encodeURIComponent).join('/');
 const mime=map.shared[f]?.[1]||map.paths[f]||type[extname(f)]||'application/octet-stream';
 if(cache.has(f)){res.setHeader('content-type',mime);res.end(cache.get(f));return;}let rsp;for(let i=0;i<6;i++){rsp=await fetch(remote,{signal:AbortSignal.timeout(30000)}).catch(()=>null);if(rsp?.ok||rsp?.status===404)break;await new Promise(r=>setTimeout(r,200*(i+1)))}
 if(!rsp?.ok){res.writeHead(rsp?.status||502).end();return}
 const buf=Buffer.from(await rsp.arrayBuffer());cache.set(f,buf);observed.add(f);res.setHeader('content-type',mime);res.end(buf)
}catch(e){res.writeHead(502).end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const baseURL='http://127.0.0.1:'+port+prefix+'index.html?finale=1';const baseOrigin=new URL(baseURL).origin;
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
 }const capture=async(name)=>{const shot=await send('Page.captureScreenshot',{format:'jpeg',quality:94});writeFileSync(join(out,name+'.jpg'),Buffer.from(shot.data,'base64'));};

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
 const common=(landmark,locks,salvage)=>[
 ['production','dialog.cgc-room[open],dialog.cdt-room[open]','central','.cgc-exit'],
 ['workshop','dialog.officina-urbana-staging[open],#inside:not([hidden])','workshop','#inside button#exit'],
 ['shop','dialog[open][aria-label="Mercato del territorio"]','shop','.market-room .eclissi-room-return,.market-room button[aria-label="Torna in città"]'],
 ['landmark',landmark,'tower','button.eclissi-room-return'],
 ['locks',locks,'locks','button.eclissi-room-return'],
 ['salvage',salvage,'choices','button.eclissi-room-return'],
 ['arena','dialog.fa-room[open]','arena','.fa-exit']];
 const config={
  fulmine:[
   ['centrale','dialog.fc-room[open]','central','button[aria-label="Torna a Città Fulmine"]'],
   ['torre','dialog.tf-room[open]','tower','.tf-exit'],
   ['hangar','dialog.officina-urbana-staging[open],#inside:not([hidden])','workshop','#inside button#exit'],
   ['shop','dialog[open][aria-label="Mercato del territorio"]','shop','.market-room .eclissi-room-return,.market-room button[aria-label="Torna in città"]'],
   ['serrature','dialog.f1-room[open]','locks','.f1-return'],
   ['recupero','dialog.fd-room[open]','choices','.fd-exit'],
   ['arena','dialog.fa-room[open]','arena','.fa-exit']],
  luce:[
   ['landmark','dialog.specchi-room[open]','mirrors','.specchi-exit'],
   ['production','dialog.cgc-room[open],dialog.cdt-room[open]','central','.cgc-exit'],
   ['workshop','dialog.officina-urbana-staging[open],#inside:not([hidden])','workshop','#inside button#exit'],
   ['shop','dialog[open][aria-label="Mercato del territorio"]','shop','.market-room .eclissi-room-return,.market-room button[aria-label="Torna in città"]'],
   ['locks','dialog.f1-room[open]','locks','.f1-return'],
   ['salvage','dialog.lsc-room[open]','choices','.lsc-exit'],
   ['arena','dialog.fa-room[open]','arena','.fa-exit']]
 ,
  acqua:common('dialog.loggia-scene[open]','dialog.cc-scena[open]','dialog[open][aria-label*="Imbarcazioni"]'),
  ombra:common('dialog.castello-scene[open]','dialog.os-scena[open]','dialog.ombra-custode[open]'),
  metallo:common('dialog.term-scene[open]','dialog.cv-scena[open]','dialog.metallo-cantiere[open]'),
  ghiaccio:common('dialog.ice-belvedere[open]','dialog.ig-scena[open]','dialog.ghiaccio-turbine[open]'),
  vento:common('dialog.wind-landmark[open]','dialog.vw-scena[open]','dialog.vento-rimessa[open]'),
  fuoco:common('dialog.braciere-scene[open]','dialog.fd-scena[open]','dialog.fuoco-cantiere[open]'),
  gravita:common('dialog.pendolo-scene[open]','dialog.gv-scena[open]','dialog.gravita-cantiere[open]'),
  terra:common('dialog.terra-room[open]','dialog.terra-locks[open]','dialog.terra-room[open]')
 };
 async function goCity(city,force=false){
  if(!force&&!(await touchRect('.pull-grip[aria-expanded="true"]'))&&await ev(`(()=>{const f=${frameExpr(city)},r=f?.getBoundingClientRect();return !!f&&!f.closest('[inert],[hidden]')&&!!r?.width&&!!r?.height&&!!f.contentDocument?.querySelector(${JSON.stringify(city==='fulmine'?'#e-centrale':'button.edificio[data-edificio="production"]')})})()`))return;
  if(force||!(await touchRect('.pull-grip[aria-expanded]')))await boot();
  const ready=()=>ev(`(()=>{const f=${frameExpr(city)},r=f?.getBoundingClientRect();return !!f&&!f.closest('[inert],[hidden]')&&!!r?.width&&!!r?.height&&!!f.contentDocument?.querySelector(${JSON.stringify(city==='fulmine'?'#e-centrale':'button.edificio[data-edificio="production"]')})})()`);
  for(let turn=0;turn<5&&!await ready();turn++){
   if(await touchRect('.pull-grip[aria-expanded="false"]')){await safeTap('.pull-grip[aria-expanded="false"]');await sleep(900);}
   const map=await touchRect('.pull-grip[aria-expanded="true"]');if(!map){await sleep(1000);continue;}
   await sleep(900);
   const target=await touchRect('button[data-territorio="'+city+'"]');
   if(target){await tap(target);try{await wait(ready,'city click '+city,8000);break}catch(e){console.log('Retry city target '+city+' '+turn);}}
   await sleep(700);
  }
  await wait(ready,'actual city iframe '+city,35000);await sleep(1000);await dismissGreeting();
 }
 const fulminePoint=(id,offset=0)=>ev(`(()=>{const id=${JSON.stringify(id)},offset=${offset};function scan(d,dx=0,dy=0,sx=1,sy=1){const img=d.querySelector('#strutture img.edificio[data-edificio="'+id+'"]');if(img&&img.complete&&img.naturalWidth){const b=img.parentElement.getBoundingClientRect(),c=d.createElement('canvas');c.width=Math.max(16,Math.round(b.width*3));c.height=Math.max(16,Math.round(b.height*3));const x=c.getContext('2d',{willReadFrequently:true});const canvases=[...img.parentElement.querySelectorAll('.corpo-fulmine canvas')];
 if(canvases.length){for(const plane of canvases){const r=plane.getBoundingClientRect();x.drawImage(plane,(r.x-b.x)*c.width/b.width,(r.y-b.y)*c.height/b.height,r.width*c.width/b.width,r.height*c.height/b.height)}}else x.drawImage(img,0,0,c.width,c.height);const a=x.getImageData(0,0,c.width,c.height).data;
 let points=[];for(const fy of [.48,.36,.25,.60,.7,.13,.8,.53,.42,.3,.2,.65,.76])for(const fx of [.5,.4,.6,.3,.7,.2,.8,.45,.55,.35,.65]){const xx=b.left+b.width*fx,yy=b.top+b.height*fy,t=d.elementFromPoint(xx,yy);if(xx>4&&yy>4&&xx<d.defaultView.innerWidth-4&&yy<d.defaultView.innerHeight-4&&a[(Math.floor(c.height*fy)*c.width+Math.floor(c.width*fx))*4+3]>100&&t&&!t.closest('button,#azioni-pannello'))points.push({x:dx+xx*sx,y:dy+yy*sy});}return points[offset]||null;}
 for(const fr of d.querySelectorAll('iframe'))try{if(fr.closest('[inert],[hidden],[aria-hidden=true]'))continue;const r=fr.getBoundingClientRect(),x=r.width/fr.offsetWidth||1,y=r.height/fr.offsetHeight||1;const ans=scan(fr.contentDocument,dx+(r.x+fr.clientLeft*x)*sx,dy+(r.y+fr.clientTop*y)*sy,sx*x,sy*y);if(ans)return ans;}catch{}return null;}return scan(document)})()`);
 async function selectBuilding(city,id){
  for(let n=0;n<12;n++){const q=await fulminePoint(id,n*3);if(!q)continue;await tap(q);await sleep(450);if(await ev(`Boolean(${docExpr(city)}?.querySelector('#strutture img.edificio[data-edificio="${id}"]')?.dataset.inRilievo==='true')`))return;const close=await byText('^Chiudi$');if(close)await tap(close);}
  throw Error('Building not visually selected '+id);
 }
 async function cancelQuote(rec,label,openSelector){
  const q=await touchRect(openSelector);if(!q){rec.tests.push({name:label,status:'not available'});return false;}
  await tap(q);await sleep(450);
  const c=await byText('^Annulla$|^Cancel$');
  if(!c){rec.tests.push({name:label,status:'unverified',reason:'No explicit Annulla/Cancel appeared'});return false;}
  await capture(rec.key+'-'+label+'-quote');const before=await details();
  await tap(c);await sleep(350);
  const closed=!(await byText('^Annulla$|^Cancel$'));
  rec.tests.push({name:label,status:closed?'observed':'unverified',quote:before,explicitCancelClosed:closed});return closed;
 }
 async function fixturePrepare(city,id,rec){
  if(city!=='fulmine'||id==='torre'||id==='arena')return false;
  const r=await ev(`(()=>{const f=${frameExpr(city)},w=f?.contentWindow,v=w?.VolteraEconomia;if(w?.__eclissiStageStorage!==true||!v?.start||!v?.snapshot)return {ok:false,reason:'fixture disabled'};if(v.snapshot().restored.includes('${id}'))return {ok:true,already:true};let q=v.start('${id}');if(!q.ok&&q.reason==='confirm-prisms')q=v.start('${id}',q.prisms);if(q.ok)v.advance(180);return{ok:v.snapshot().restored.includes('${id}'),setup:q};})()`);
  rec.fixturePreparation=r;return r?.ok;
 }
 async function exercise(rec,room,kind){
  if(kind==='central'){
   const before=await selectorText(room);await cancelQuote(rec,'migliora-1','button.fc-command.up,button.cdt-button[aria-label*="Miglior"],button[aria-label*="Migliora deposito"]');
   await swipe(room);const after=await selectorText(room);await capture(rec.key+'-deposito-2');
   rec.tests.push({name:'swipe-due-depositi',status:JSON.stringify(before)!==JSON.stringify(after)?'observed':'unverified',before,after});
   await cancelQuote(rec,'migliora-2','button.fc-command.up,button.cdt-button[aria-label*="Miglior"],button[aria-label*="Migliora deposito"]');
  }else if(kind==='shop'){
   await wait(()=>rect('.market-room .market-walk'),'native market four stations',40000);
   for(const expected of ['decks','packs','singles','exchange']){
    const b=await touchRect('.market-room [data-stall="'+expected+'"]');
    if(!b){rec.tests.push({name:'stall-'+expected,status:'unverified',reason:'Not currently touchable'});try{await swipe('.market-walk');}catch{}continue;}
    const before=await selectorText('.market-walk');await capture(rec.key+'-'+expected+'-counter');
    await tap(b);await sleep(500);
    const ledger=await selectorText('.market-room .ledger');
    if(ledger){await capture(rec.key+'-'+expected+'-ledger');await maybeTap('.market-room .ledger header button');}
    rec.tests.push({name:'stall-'+expected,status:ledger?'observed':'unverified',before,ledger});
    if(expected!=='exchange')try{await swipe('.market-walk');}catch(e){rec.tests.push({name:'swipe-'+expected,status:'unverified',reason:String(e)});}
   }
  }else if(kind==='workshop'){
   await wait(()=>rect('#inside:not([hidden]) #stage'),'native actual workshop',40000);await capture(rec.key+'-support');
   const b=await selectorText('#supportCell');try{await swipe('#inside #stage');}catch{}
   const a=await selectorText('#motherCell');await capture(rec.key+'-second-bay');
   rec.tests.push({name:'workshop-switch',status:a&&b?'observed DOM (verify screenshot)':'unverified',before:b,after:a});
  }else if(kind==='locks'){
   const before=await selectorText(room);await swipe(room);const after=await selectorText(room);await capture(rec.key+'-second-room');
   rec.tests.push({name:'locks-swipe',status:JSON.stringify(before)!==JSON.stringify(after)?'observed':'unverified',before,after});
   // No fragments consumed. Opening actual chest tested only if obtained from real progress.
  }else if(kind==='choices'){
   const clicked=await maybeTap(room+' .fd-hatch,'+room+' .lsc-hatch');await capture(rec.key+'-hatch');
   const attempt=await byText('^Prova il lucchetto$');
   rec.tests.push({name:'botola-lucchetto',status:clicked?'observed (verify screen)':'unverified',attempt:!!attempt,state:await details()});
   if(attempt){await tap(attempt);await sleep(300);await capture(rec.key+'-lock-incorrect');rec.tests.push({name:'combinazione-sbagliata',status:'observed screenshot',state:await details()});}
  }else if(kind==='mirrors'){
   const clicked=await maybeTap('.specchi-touch');if(clicked){await sleep(1800);await capture(rec.key+'-mirror-after-touch');}
   rec.tests.push({name:'specchio',status:clicked?'observed screenshot':'unverified',state:await details()});
  }else if(kind==='tower'){
   const interaction=await maybeTap(room+' [aria-label*="Custode"],'+room+' [aria-label*="custode"],'+room+' .tf-guard');
   if(interaction){await sleep(300);await capture(rec.key+'-custode');}
   rec.tests.push({name:'custode',status:interaction?'observed screenshot':'not available',state:await details()});
  }else if(kind==='arena'){
   const controls=await selectorText(room);const btn=await byText('^Fasi arena$|Arena phases|Boss presente');
   if(btn){await tap(btn);await sleep(300);await capture(rec.key+'-fasi-menu');}
   rec.tests.push({name:'arena-preboss',status:'observed screenshot',controls,state:await details()});
  }
 }


const width=Number(process.env.R158_WIDTH||393),height=width===393?852:920;const city='luce',citySel='iframe[data-territorio="luce"]',rec={width,height,city,checks:[],result:'FAIL'};
const evCity=expression=>ev('document.querySelector('+JSON.stringify(citySel)+').contentWindow.eval('+JSON.stringify(expression)+')');
const get=side=>evCity(`(()=>{const d=document.querySelector('dialog.luce-plant[open]'),a=d?.querySelector('.r134-crew-layer[data-station="${side}"]');if(!a)return null;const p=a.parentElement.getBoundingClientRect(),r=a.querySelector('.r134-central-worker').getBoundingClientRect(),c=a.querySelector('canvas'),slot=[...d.querySelectorAll('.luce-art-pane[data-view="${side}"] .luce-vano')].map(e=>e.getBoundingClientRect().toJSON());return {...a.dataset,canvas:[c.width,c.height],box:r.toJSON(),surface:p.toJSON(),slots:slot,hidden:a.hidden,phase:d.dataset.phase}})()`);
const checkBacking=a=>{assert.equal(a.r161Detail,'native-480x576');assert.ok(a.canvas[1]>=Math.ceil(a.box.height*2*.96)&&a.canvas[1]<=576,'DPR backing covers displayed pixels '+JSON.stringify({canvas:a.canvas,box:a.box}));assert.ok(Math.abs(a.canvas[0]/a.canvas[1]-480/576)<.013,'native aspect ratio backing');};
const cadence=side=>evCity(`new Promise(resolve=>{const el=document.querySelector('.r134-crew-layer[data-station="${side}"]');let t0=performance.now(),last=0,frames=new Set(),raf=0,wait=0,slow=0,longest=0;function tick(ts){if(last){let dt=ts-last;if(dt>50)slow++;longest=Math.max(longest,dt)}last=ts;raf++;if(el?.dataset.r134Frame)frames.add(el.dataset.r134Frame);if(el?.dataset.r134Waiting)wait++;if(ts-t0>=4500)return resolve({raf,frames:frames.size,wait,slow,longest});requestAnimationFrame(tick)}requestAnimationFrame(tick)})`);
const sample=async(side,task,mode)=>wait(async()=>{let x=await get(side);return x&&!x.hidden&&x.r134Task===task&&(!mode||x.r134Mode===mode)&&(task==='work'||task==='tool'?!!x.r134Contact:true)&&x},side+':'+task+':'+mode,240000);
async function record(side,task,name,n=13,delay=300){const rows=[];for(let i=0;i<n;i++){const a=await get(side);rows.push(a);const data=await evCity(`document.querySelector('.r134-crew-layer[data-station="${side}"] canvas')?.toDataURL('image/png')`);if(data)writeFileSync(join(out,width+'-'+side+'-'+name+'-'+String(i).padStart(2,'0')+'.png'),Buffer.from(data.split(',')[1],'base64'));if(i===0||i===Math.floor(n/2)||i===n-1)await capture(width+'-'+side+'-'+name+'-room-'+i);await sleep(delay)}return rows}
try{
 await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:2,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 await boot();
 await ev("(()=>{const k='eclissi-stage-2040-centrale-v1:Luce',s=JSON.parse(localStorage.getItem(k)||'null')||{level:0,energy:0,credits:0,last:Date.now()/1000,revision:0,receipt:null};s.level=1;s.luceEnergyLevel=1;s.luceJobs={crediti:null,energia:null};localStorage.setItem(k,JSON.stringify(s));return true})()");
 await goCity('luce');const building=await wait(()=>touchRect('button[data-edificio="central"],button[data-edificio="production"],button[data-edificio="centrale"],button[data-edificio="plant"]'),'Centrale Tre Lampade exterior',30000);await tap(building);await sleep(650);
 const entry=await wait(async()=>{if(await rect('dialog.luce-plant[open]'))return {opened:true};const r=await touchRect('button.enter,button#enter')||await byText('^Entra$|^Enter$');return r?{entry:r}:null},'actual central entry or opened plant',15000);
 if(entry.entry&&!(await rect('dialog.luce-plant[open]'))){const live=await touchRect('button.enter,button#enter');if(live&&!(await rect('dialog.luce-plant[open]')))await tap(live);}
 await wait(()=>evCity("!!document.querySelector('dialog.luce-plant[open]')"),'native Central room',30000);
 async function finishGuide(){for(let k=0;k<8;k++){if(!await evCity("!!document.querySelector('[data-vt-resident-dialogue][open]')"))return;const b=await touchRect('[data-vt-resident-dialogue][open] button.jade-key,[data-vt-resident-dialogue][open] button');if(!b)break;await tap(b);await sleep(220)}}
 await finishGuide();
 const otherPrepaint=await wait(async()=>{let m=await get('energia');return m?.r134Ready==='true'&&m.r147Entry==='aisle'&&m.r158LuceRig==='native-whole-rotational-3d-hd'?m:null},'HD adjacent worker prepaint',40000);
 for(const [i,side] of [[0,'crediti'],[1,'energia']]){
  const prepaint=await wait(async()=>{const m=await get(side);return m?.r134Ready==='true'&&m.r158LuceRig==='native-whole-rotational-3d-hd'?m:null},'HD native crew initial paint',30000);
  if(i){const y=height*.4;await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:width*.76,y,id:7}]});for(let j=1;j<=10;j++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:width*(.76-j*.053),y,id:7}]});await sleep(35)}await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await wait(()=>evCity("document.querySelector('dialog.luce-plant')?.dataset.chamber==='energia'"),'native energy chamber');await finishGuide();}
  const entryRows=[prepaint];
  // The actual worker is shown from the aisle before it begins its approach.
  // The other pane already holds a painted worker before scrolling to it.
  for(let n=0;n<240;n++){
   const a=await get(side);if(a){
    entryRows.push(a);
    if(entryRows.length===1||a.r147Entry==='approach'&&entryRows.filter(x=>x.r147Entry==='approach').length===6)await capture(width+'-'+side+'-entry-'+entryRows.length);
    if(a.r147Entry==='arrived'){await capture(width+'-'+side+'-entry-arrived');break}
   }
   await sleep(70);
  }
  const movingEntry=entryRows.filter(a=>a.r147Entry==='approach'&&a.r134Task==='walk');
  assert.ok(i===0||entryRows.some(a=>a.r147Entry==='aisle'&&a.r134Ready==='true'),'adjacent whole pose already painted in aisle: '+side);
  if(movingEntry.length>=4){
  assert.ok(Math.max(...movingEntry.map(a=>+a.r134X*a.surface.width))-Math.min(...movingEntry.map(a=>+a.r134X*a.surface.width))>18,'actual physical arrival distance '+side);
  assert.ok(Math.max(...movingEntry.map(a=>a.box.height))-Math.min(...movingEntry.map(a=>a.box.height))<.2,'height remains fixed '+side);
  assert.ok(Math.max(...movingEntry.map(a=>a.box.width))-Math.min(...movingEntry.map(a=>a.box.width))<.2,'width remains fixed '+side);
  assert.ok(Math.max(...movingEntry.map(a=>+a.r134Y))-Math.min(...movingEntry.map(a=>+a.r134Y))<.005,'same dry aisle floor '+side);}
  const first=await sample(side,'work','deposito');assert.equal(first.r143Art,'native-whole-pose');assert.equal(first.r158LuceRig,'native-whole-rotational-3d-hd');checkBacking(first);
  assert.equal(first.r147Entry,'arrived');
  assert.equal(await evCity("document.querySelectorAll('dialog.luce-plant .luce-art-pane[data-attiva] .r134-crew-layer:not([hidden])').length"),1,'exactly one active room worker');
  assert.equal(await evCity("document.querySelectorAll('dialog.luce-plant .r134-crew-layer[data-r134-ready=true]:not([hidden])').length"),2,'adjacent room prepainted, not respawned on swipe');
  assert.equal(await evCity("Array.from(document.querySelectorAll('dialog.luce-plant .luce-operatore,.luce-mano,.luce-braccio')).filter(x=>x.getBoundingClientRect().width>0&&getComputedStyle(x).display!=='none').length"),0,'no legacy fixed hand/body overlay');
  const work=await record(side,'work','work',15,250);
  await sample(side,'turn','deposito');const turn=await record(side,'turn','turn',13,58);
  await sample(side,'walk','deposito');const walk=await record(side,'walk','walk',14,84);
  const moving=walk.filter(x=>x?.r134Task==='walk');
  assert.ok(moving.length>=2&&new Set(moving.map(x=>x.r134Frame)).size>=2,'actual walk progresses '+JSON.stringify(moving));
  assert.ok(Math.max(...moving.map(x=>+x.r134X))-Math.min(...moving.map(x=>+x.r134X))>.006,'walk root translates');
  assert.ok(turn.some(x=>x?.r134Task==='turn'),'actual turn sample');
  const bodyRows=[...turn,...moving,...work].filter(x=>x&&x.r134Ready==='true');
  assert.ok(Math.max(...bodyRows.map(x=>x.box.width))-Math.min(...bodyRows.map(x=>x.box.width))<.2,'body canvas width unchanged across motions');
  assert.ok(Math.max(...bodyRows.map(x=>x.box.height))-Math.min(...bodyRows.map(x=>x.box.height))<.2,'body canvas height unchanged across motions');
  assert.ok(bodyRows.every(x=>Math.abs(x.box.width/x.box.height-320/384)<.015),'whole-body aspect ratio maintained');
  await tap(await wait(()=>touchRect('.luce-upgrade:not([hidden]):not([disabled])'),'native upgrade'));
  for(let j=0;j<2;j++){const q=await wait(()=>byText('^(Usa .*Prism[ai]|Conferma|Use .*Prisms?|Confirm)$'),'payment approve',12000);await tap(q);await sleep(350);if(!(await evCity("!!document.querySelector('dialog.stage-prism-compact[open]')")))break}
  const build=await sample(side,'tool','costruzione');assert.equal(build.r158LuceRig,'native-whole-rotational-3d-hd');assert.equal(build.r134Station,'1');checkBacking(build);
  const tool=await record(side,'tool','tool',15,250);
  const checkContacts=(rows,name)=>{
   const hits=rows.filter(x=>x?.r134Contact&&x.r134Task===name);
   assert.ok(hits.length>=3&&new Set(hits.map(x=>x.r134Frame)).size>=3,'native '+name+' samples change');
   for(const hit of hits){const {surface,slots}=hit,k=slots[Number(hit.r134Station)],x=surface.x+surface.width*Number(hit.r134HandX),y=surface.y+surface.height*Number(hit.r134HandY);
    if(side==='crediti'&&name==='tool'){const oldFitting=Number(hit.r134Y)-Number(hit.r134Height)*(1-103.221/192);assert.ok(Math.abs(Number(hit.r134HandY)-oldFitting)*surface.height<8,'lower original tool fitting height retained '+JSON.stringify(hit));}
    assert.ok(+hit.r134ContactGap<12,'hand tip gap '+JSON.stringify(hit));assert.ok(k&&x>=k.left-5&&x<=k.right+5&&y>=k.top-5&&y<=k.bottom+5,'actual target slot contact '+JSON.stringify({x,y,k}));}
   assert.ok(Math.max(...hits.map(x=>+x.r134X))-Math.min(...hits.map(x=>+x.r134X))<.003,'feet fixed during '+name);
   return {samples:hits.length,maxGap:Math.max(...hits.map(x=>+x.r134ContactGap)),frames:new Set(hits.map(x=>x.r134Frame)).size};
  };
  const contact={work:checkContacts(work,'work'),tool:checkContacts(tool,'tool')};
    // Measure the real displayed native canvas alpha rather than only its CSS box.
  const metrics=await evCity(`(()=>{const c=document.querySelector('.r134-crew-layer[data-station="${side}"] canvas'),a=c.getContext('2d').getImageData(0,0,c.width,c.height).data,w=c.width,h=c.height,seen=new Uint8Array(w*h),groups=[];let total=0,x0=w,x1=0,y0=h,y1=0;for(let i=0;i<w*h;i++)if(a[i*4+3]>32){total++;let x=i%w,y=i/w|0;x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);if(seen[i])continue;let stack=[i],size=0;seen[i]=1;while(stack.length){let k=stack.pop();size++;let x=k%w,y=k/w|0;for(let n of [x>0?k-1:-1,x<w-1?k+1:-1,y>0?k-w:-1,y<h-1?k+w:-1])if(n>=0&&!seen[n]&&a[n*4+3]>32){seen[n]=1;stack.push(n)}}groups.push(size)}return{w,h,total,bounds:[x0,y0,x1,y1],largest:Math.max(...groups),groups:groups.sort((a,b)=>b-a).slice(0,4)}})()`);
  assert.ok(metrics.total>1000&&metrics.largest/metrics.total>.97,'whole actual native silhouette '+JSON.stringify(metrics));
  assert.ok(metrics.bounds[0]>=2&&metrics.bounds[2]<metrics.w&&metrics.bounds[3]>=metrics.h-Math.ceil(metrics.h*10/576)-2,'full registered body visible '+JSON.stringify(metrics));
  const ledger=await evCity("fetch(new URL('centrali/r161-central-special16/luce/motion-"+(side==='crediti'?'ennio':'mira')+".json',location.href)).then(r=>r.json()).then(m=>m.qa.wholeCels)");assert.equal(ledger,side==='crediti'?696:682,'native exact frame ledger');
  const assets=await evCity("performance.getEntriesByType('resource').map(e=>e.name).filter(s=>s.includes('/r161-central-special16/luce/art/'))");assert.ok(assets.some(u=>u.includes('luce-'+side+'-')),'actual R158 native HD atlas loaded');
  await tap(await wait(()=>touchRect('.luce-speed:not([hidden]):not([disabled])'),'native Accelerate'));
  for(let j=0;j<2;j++){const q=await wait(()=>byText('^(Usa .*Prism[ai]|Conferma|Use .*Prisms?|Confirm)$'),'accelerate approve',12000);await tap(q);await sleep(350);if(!(await evCity("!!document.querySelector('dialog.stage-prism-compact[open]')")))break}
  await wait(()=>evCity("document.querySelector('.luce-art-pane[data-view="+side+"]')?.dataset.r134Level==='2'"),'actual L2 completed',20000);
  await sample(side,'work','deposito');await capture(width+'-'+side+'-level2-resumed');
  const pace=await cadence(side);assert.ok(pace.frames>=Math.min(14,Math.max(3,pace.raf*.6))&&pace.wait/pace.raf<.20,'native frames advance without asset waits '+JSON.stringify(pace));
  rec.checks.push({side,pace,entryRows,work,turn,walk,tool,contact,metrics,assets,ledger,completed:true});
 }
 assert.ok(!errors.some(x=>/TypeError|ReferenceError|Invalid hook call/.test(x)),JSON.stringify(errors));rec.result='PASS';
}catch(e){rec.error=String(e);console.error('FAIL',rec.error);try{rec.failureState={crediti:await get('crediti'),energia:await get('energia')};console.error('FAIL_STATE',JSON.stringify(rec.failureState))}catch{}await capture(width+'-error').catch(()=>{});throw e}
finally{rec.errors=errors;console.log(JSON.stringify(rec));writeFileSync(join(out,'report.json'),JSON.stringify(rec,null,2))}
}finally{try{socket?.close()}catch{}proc.kill();server.close();}

