#!/usr/bin/env node
import {createServer} from 'node:http';import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync,readFileSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';import {tmpdir} from 'node:os';import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'dist-stage'),out=resolve(process.argv[3]||'r157-acqua-native'),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';mkdirSync(out,{recursive:true});
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const pin=process.env.QA_BASE||'b8948149a47b3cab617addc7a9423bc659bcaeb6';
const root='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/'+pin+'/dist-stage/';
const map=JSON.parse(readFileSync(join(dir,'asset-map.json'),'utf8'));const cache=new Map();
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



const width=Number(process.env.R158_WIDTH||393),height=width===393?852:920;
const city=process.env.R158_CITY||'vento',citySel='iframe[data-territorio="'+city+'"]',rec={width,height,city,checks:[],result:'FAIL'};
const cfg={
 ombra:{key:'Ombra',crediti:[.660,.215,.421],energia:[.680,.218,.396]},
 metallo:{key:'Metallo',crediti:[.664,.205,.414],energia:[.792,.205,.410]},
 ghiaccio:{key:'Ghiaccio',crediti:[.704,.193,.403],energia:[.672,.192,.400]},
 vento:{key:'Vento',crediti:[.686,.189,.401],energia:[.621,.188,.405]},
 fuoco:{key:'Fuoco',crediti:[.735,.209,.405],energia:[.672,.190,.401]},
 terra:{key:'Terra',crediti:[.686,.188,.401],energia:[.731,.175,.396]},
 gravita:{key:'Gravità',crediti:[.662,.211,.405],energia:[.700,.162,.385]}
}[city];assert(cfg,city);

const evCity=expression=>ev('document.querySelector('+JSON.stringify(citySel)+').contentWindow.eval('+JSON.stringify(expression)+')');
const get=side=>evCity(`(()=>{const d=document.querySelector('dialog.cdt-room[open]'),a=d?.querySelector('.r134-crew-layer[data-station="${side}"]');if(!a)return null;const p=a.parentElement.getBoundingClientRect(),r=a.querySelector('.r134-central-worker').getBoundingClientRect(),c=a.querySelector('canvas'),img=d.querySelector('.cdt-pane[data-view="${side}"] .cdt-paint');return {...a.dataset,box:r.toJSON(),surface:p.toJSON(),canvas:[c.width,c.height],image:img.currentSrc,hidden:a.hidden,phase:d.dataset.phase,chamber:d.dataset.chamber}})()`);
const checkBacking=a=>{assert.equal(a.r161Detail,'native-480x576');assert.ok(a.canvas[1]>=Math.ceil(a.box.height*2*.96)&&a.canvas[1]<=576,'DPR backing covers displayed pixels '+JSON.stringify({canvas:a.canvas,box:a.box}));assert.ok(Math.abs(a.canvas[0]/a.canvas[1]-480/576)<.013,'native aspect ratio backing');};
const cadence=side=>evCity(`new Promise(resolve=>{const el=document.querySelector('.r134-crew-layer[data-station="${side}"]');let t0=performance.now(),last=0,frames=new Set(),raf=0,wait=0,slow=0,longest=0;function tick(ts){if(last){let dt=ts-last;if(dt>50)slow++;longest=Math.max(longest,dt)}last=ts;raf++;if(el?.dataset.r134Frame)frames.add(el.dataset.r134Frame);if(el?.dataset.r134Waiting)wait++;if(ts-t0>=4500)return resolve({raf,frames:frames.size,wait,slow,longest});requestAnimationFrame(tick)}requestAnimationFrame(tick)})`);
const sample=async(side,task,mode)=>wait(async()=>{let x=await get(side);return x&&!x.hidden&&x.r134Task===task&&(!mode||x.r134Mode===mode)&&(task==='work'||task==='tool'?!!x.r134Contact:true)&&x},side+':'+task+':'+mode,240000);
async function record(side,name,n=16,delay=160){const rows=[];for(let i=0;i<n;i++){const a=await get(side);rows.push(a);if(i===0||i===Math.floor(n/2)||i===n-1)await capture(width+'-'+side+'-'+name+'-room-'+i);await sleep(delay)}return rows}
async function approve(sel){await tap(await wait(()=>touchRect(sel),'native deposit button'));for(let j=0;j<2;j++){const q=await wait(()=>byText('^(Usa .*Prism[ai]|Conferma|Use .*Prisms?|Confirm)$'),'payment approve',20000);await tap(q);await sleep(350);if(!(await evCity("!!document.querySelector('dialog.stage-prism-compact[open]')")))break}}
try{
 await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:2,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 await boot();
 await ev(`(()=>{const k='eclissi-stage-2040-centrale-v1:'+${JSON.stringify(cfg.key)},s=JSON.parse(localStorage.getItem(k)||'null')||{level:0,energy:0,credits:0,last:Date.now()/1000,revision:0,receipt:null};s.level=1;s.luceEnergyLevel=1;s.luceJobs={crediti:null,energia:null};localStorage.setItem(k,JSON.stringify(s));return true})()`);
 await goCity(city);
 const sel='button[data-ruolo="production"],button[data-edificio="central"],button[data-edificio="production"],button[data-edificio="centrale"],button[data-edificio="plant"]';
 const building=await wait(()=>touchRect(sel),'regional Central exterior',30000);await tap(building);await sleep(650);
 const isSelected=()=>evCity(`document.querySelector(${JSON.stringify(sel)})?.getAttribute('aria-pressed')==='true'`);
 if(!(await isSelected())&&!(await evCity("!!document.querySelector('dialog.cdt-room[open]')"))){
   // The latest exterior has depth-layer hit regions; a visual tap at a
   // translated touch coordinate may select an overlapping shop on Fold.
   // Drive the actual production UI control directly (no localStorage
   // bypass), verify its own selected state, then use its Enter control.
   const selected=await evCity(`(()=>{const b=document.querySelector(${JSON.stringify(sel)});if(!b)return false;b.click();return true})()`);assert.ok(selected,'production UI selection');
 }
 if(!(await evCity("!!document.querySelector('dialog.cdt-room[open]')"))){
  await wait(isSelected,'actual production selection',20000);
  await capture(width+'-vento-selected-production');
  // The jade panel is drawn by the parent shell, not the inner city document.
  // Touch the actual visible Enter control after the city confirms production selected.
  const enter=await wait(async()=>await byText('^Entra$|^Enter$')||await touchRect('button.enter,button#enter'),'visible Seven Sails Plant Enter',20000);
  await tap(enter);await sleep(450);

 }
 await wait(()=>evCity("!!document.querySelector('dialog.cdt-room[open]')"),'native Central room',30000);
 async function finishGuide(){for(let k=0;k<8;k++){if(!await evCity("!!document.querySelector('[data-vt-resident-dialogue][open]')"))return;const b=await touchRect('[data-vt-resident-dialogue][open] button.jade-key,[data-vt-resident-dialogue][open] button');if(!b)break;await tap(b);await sleep(220)}}
 await finishGuide();
 for(const [i,side] of [[0,'crediti'],[1,'energia']]){
  if(i){await swipe('dialog.cdt-room[open]');await wait(()=>evCity("document.querySelector('dialog.cdt-room')?.dataset.chamber==='energia'"),'native energy chamber');await finishGuide();}
  let iceHistory=null;
  if(side==='crediti'&&city==='ghiaccio'){
   await evCity(`(()=>{const a=document.querySelector('.r134-crew-layer[data-station="crediti"]');window.__iceTrack=[];window.__iceTrackActive=true;
    function frame(ts){if(!window.__iceTrackActive)return;const x=document.querySelector('.r134-crew-layer[data-station="crediti"]');if(x?.dataset.r134Frame&&!x.hidden){const r=x.querySelector('.r134-central-worker').getBoundingClientRect();const d=x.dataset;window.__iceTrack.push({t:ts,x:+d.r134X,y:+d.r134Y,h:+d.r134Height,w:r.width,boxh:r.height,z:d.r134Zone,task:d.r134Task,f:d.r134Frame,wait:!!d.r134Waiting});}requestAnimationFrame(frame)}requestAnimationFrame(frame);return true;})()`);
   const phase=async(label,check,ms=240000)=>{const a=await wait(async()=>{let x=await get(side);return x&&!x.hidden&&check(x)&&x},label,ms);checkBacking(a);assert.ok(Math.abs(a.box.width/a.box.height-480/576)<.015,'native body aspect');await capture(width+'-ghiaccio-'+label);return a;};
   const climb=await phase('scala-sinistra',x=>x.r134Task==='ice-stairs-up'&&+x.r134Y<.61&&+x.r134Y>.39);
   assert.ok(+climb.r134X<.13&&+climb.r134X>.02);
   const upper=await phase('lavoro-superiore',x=>x.r134Task==='work'&&x.r134Zone==='passerella superiore'&&!!x.r134Contact);
   assert.ok(Math.abs(+upper.r134Y-516/1536)<.004&&+upper.r134ContactGap<15&&Math.abs(+upper.r134HandX-.224)<.035,'real upper valve '+JSON.stringify(upper));
   const cross=await phase('attraversamento-passerella',x=>x.r134Task==='walk'&&x.r134Zone==='passerella superiore'&&+x.r134X>.45&&+x.r134X<.75);
   assert.ok(Math.abs(+cross.r134Y-516/1536)<.004);
   const descent=await phase('scala-destra',x=>x.r134Task==='ice-stairs-down'&&+x.r134Y>.41&&+x.r134Y<.63);
   assert.ok(+descent.r134X>.87&&+descent.r134X<.99);
   const front=await phase('lavoro-davanti',x=>x.r134Task==='work'&&x.r134Zone==='pavimento'&&!!x.r134Contact);
   assert.ok(Math.abs(+front.r134Y-.704)<.004&&+front.r134ContactGap<15&&Math.abs(+front.r134HandX-.193)<.035,'real lower grate contact '+JSON.stringify(front));
   const rows=await evCity("window.__iceTrackActive=false;window.__iceTrack");
   const phases=['ice-stairs-up','ice-stairs-down'];
   for(const name of phases){let a=rows.filter(q=>q.task===name);assert.ok(a.length>=80&&new Set(a.map(q=>q.f)).size>=18,name+' animate true native gait');assert.ok(a.every(q=>Math.abs(q.w/q.boxh-480/576)<.015&&q.y>=.332&&q.y<=.704),name+' intact native geometry');assert.ok(a.every((q,i)=>!i||Math.hypot((q.x-a[i-1].x)*393,(q.y-a[i-1].y)*852)<15),name+' no position jump');}
   iceHistory={climb,upper,cross,descent,front,observed:rows.length,routeRows:rows.filter(q=>q.task.startsWith('ice-')).length};
  }
  const first=iceHistory?.front||await sample(side,'work','deposito');const entryRows=[first];assert.equal(first.r158Rig,'native-whole-rotational-3d-hd');checkBacking(first);await capture(width+'-'+side+'-native-work-initial');
  let gravitaMask=null;
  if(city==='gravita'&&side==='crediti'){
   gravitaMask=await wait(async()=>{let m=await evCity(`(()=>{const a=document.querySelector('.r134-crew-layer[data-station="crediti"]'),fg=a?.querySelector('canvas[data-r165-gravity-rail=true]');if(!fg||fg.dataset.r165RailReady!=='true')return null;const p=fg.getContext('2d').getImageData(0,0,fg.width,fg.height).data,source=a.parentElement.querySelector('.cdt-paint')||document.querySelector('.cdt-pane[data-view=crediti] .cdt-paint'),ref=document.createElement('canvas');ref.width=fg.width;ref.height=fg.height;const g=ref.getContext('2d');g.drawImage(source,0,0,fg.width,fg.height);const pts=[[220,959],[220,979],[220,998],[249,970],[220,1008],[220,925],[220,968],[420,990],[610,966],[790,988]],pixels=pts.map(([x,y])=>({x,y,alpha:p[(y*fg.width+x)*4+3],rgb:[...p.slice((y*fg.width+x)*4,(y*fg.width+x)*4+3)],source:[...g.getImageData(x,y,1,1).data.slice(0,3)]}));let count=0,ymin=99999,ymax=0;for(let i=3;i<p.length;i+=4)if(p[i]>1){count++;let y=((i-3)/4/fg.width)|0;ymin=Math.min(ymin,y);ymax=Math.max(ymax,y)}return {width:fg.width,height:fg.height,count,ymin,ymax,pixels,filter:getComputedStyle(fg).filter,fit:getComputedStyle(fg).objectFit,maskRect:fg.getBoundingClientRect().toJSON(),sourceRect:source.getBoundingClientRect().toJSON(),sourceFit:getComputedStyle(source).objectFit,position:getComputedStyle(fg).objectPosition,sourcePosition:getComputedStyle(source).objectPosition,z:getComputedStyle(fg).zIndex,src:fg.dataset.r165RailSource,strips:[...a.querySelectorAll('.r134-rail-strip')].map(e=>e.tagName)}})()`);return m||null},'native exact Gravity foreground alpha',30000);
   assert.equal(gravitaMask.width,1024);assert.equal(gravitaMask.height,1536);assert.ok(gravitaMask.count>12000&&gravitaMask.count<35000&&gravitaMask.ymin>=957&&gravitaMask.ymax<=1013,'precise physical rail alpha bounds');
   assert(gravitaMask.pixels.slice(0,5).every(p=>p.alpha>=240&&JSON.stringify(p.rgb)===JSON.stringify(p.source)),'rail actual source RGB preserved '+JSON.stringify(gravitaMask.pixels));
   assert(gravitaMask.pixels.slice(5).every(p=>p.alpha===0),'background or interstices incorrectly occlude body '+JSON.stringify(gravitaMask.pixels));
   assert.equal(gravitaMask.filter,'none');assert.equal(gravitaMask.fit,gravitaMask.sourceFit);assert.equal(gravitaMask.position,gravitaMask.sourcePosition);const effective=(r,fit,pos)=>{if(fit==='fill')return {x:r.x,y:r.y,width:r.width,height:r.height};const sc=fit==='cover'?Math.max(r.width/1024,r.height/1536):Math.min(r.width/1024,r.height/1536),w=1024*sc,h=1536*sc,p=pos.split(' ').map(x=>parseFloat(x)/100);return {x:r.x+(r.width-w)*(Number.isFinite(p[0])?p[0]:.5),y:r.y+(r.height-h)*(Number.isFinite(p[1])?p[1]:.5),width:w,height:h};};gravitaMask.maskContent=effective(gravitaMask.maskRect,gravitaMask.fit,gravitaMask.position);gravitaMask.sourceContent=effective(gravitaMask.sourceRect,gravitaMask.sourceFit,gravitaMask.sourcePosition);for(const k of ['x','y','width','height'])assert(Math.abs(gravitaMask.maskContent[k]-gravitaMask.sourceContent[k])<.6,'same actual rendered image area '+k+' '+JSON.stringify({mask:gravitaMask.maskContent,src:gravitaMask.sourceContent}));assert.equal(gravitaMask.z,'2');assert.deepEqual(gravitaMask.strips,['CANVAS']);await capture(width+'-gravita-mask-work');
  }else if(city==='gravita'&&side==='energia'){
   let old=await evCity(`(()=>{const a=document.querySelector('.r134-crew-layer[data-station="energia"]');return [...a.querySelectorAll('.r134-rail-strip')].map(e=>({tag:e.tagName,clip:e.style.clipPath}))})()`);
   assert(old.length===3&&old.every(x=>x.tag==='IMG'&&x.clip.startsWith('inset(')),'untouched energy room foreground '+JSON.stringify(old));
  }
  const [floor,workX,buildX]=cfg[side];
  const check=(a,x)=>{if(city==='vento'&&side==='crediti'){const y=+a.r134HandY;assert.ok(y>=.593&&y<=.609,'actual lower metal pressure frame contact '+JSON.stringify(a));assert.ok(+a.r134Y>=.674&&+a.r134Y<=.694&&(+a.r134Y-.669)*a.surface.height<25,'feet just in front of actual storage plinth');assert.ok(Math.abs(+a.r134Height-.12869)<.001,'original native body scale retained');}const iceUpper=side==='crediti'&&city==='ghiaccio'&&a.r134Zone==='passerella superiore',actualFloor=iceUpper?516/1536:floor,actualX=iceUpper?[.224,.412,.587,.775][+a.r134Station]:x;assert.ok(Math.abs(+a.r134Y-actualFloor)<.006,'ground/upper platform '+JSON.stringify(a));assert.ok(Math.abs(+a.r134HandX-actualX)<.031,'physical valve/turbine/upper fastening contact '+JSON.stringify(a));if(city==='ombra'){const y=+a.r134HandY;const target=side==='crediti'?.570:.583;assert.ok(Math.abs(y-target)<.014,'hand within actual brass/copper fitting band '+JSON.stringify(a));assert.ok(+a.r134Y<(side==='crediti'?.67:.69),'directly in front of plinth');}assert.ok(+a.r134ContactGap<15,'actual projected hand gap '+JSON.stringify(a));assert.equal(a.r158Rig,'native-whole-rotational-3d-hd');checkBacking(a);};
  check(first,workX);const work=await record(side,'work',15,180);
  const hits=work.filter(x=>x?.r134Contact&&x.r134Task==='work');assert.ok(hits.length>=3&&new Set(hits.map(x=>x.r134Frame)).size>=3,'native inspection motion');
  for(const a of hits)check(a,workX);
  let ventoRoute=null;
  if(city==='vento'&&side==='crediti'){
   const atL1=await evCity(`new Promise(resolve=>{const el=document.querySelector('.r134-crew-layer[data-station="crediti"]'),rows=[],end=performance.now()+9000;function f(){const d=el.dataset;rows.push({task:d.r134Task,x:+d.r134X,y:+d.r134Y,slot:+d.r134Station,frame:d.r134Frame});if(performance.now()<end)requestAnimationFrame(f);else resolve(rows)}requestAnimationFrame(f)})`);
   assert.ok(atL1.length>15,'actual L1 movement samples');
   assert.ok(atL1.every(q=>q.x>.20&&q.x<.30&&Math.abs(q.y-.686)<.004),'L1 stays close to installed first deposit; no walks to empty cells');
   ventoRoute={level1:atL1};
  }
  await approve('.cdt-button[aria-label*="Migliora"]:not([hidden])');
  const build=await sample(side,'tool','costruzione');assert.equal(build.r134Station,'1');check(build,buildX);
  const tool=await record(side,'tool',15,180);const fasten=tool.filter(x=>x?.r134Contact&&x.r134Task==='tool');assert.ok(fasten.length>=3&&new Set(fasten.map(x=>x.r134Frame)).size>=3,'native tool motion');for(const a of fasten)check(a,buildX);
  const bodyRows=[...entryRows,...work,...tool].filter(a=>a?.r134Ready==='true');if(!(side==='crediti'&&city==='ghiaccio')){assert.ok(Math.max(...bodyRows.map(x=>x.box.width))-Math.min(...bodyRows.map(x=>x.box.width))<.2,'no width deformation');assert.ok(Math.max(...bodyRows.map(x=>x.box.height))-Math.min(...bodyRows.map(x=>x.box.height))<.2,'no height deformation');}else{for(const r of bodyRows)assert.ok(Math.abs(r.box.height/r.surface.height-+r.r134Height)<.002,'uniform native perspective, no body resize artifact');}
  assert.ok(bodyRows.every(x=>Math.abs(x.box.width/x.box.height-320/384)<.015),'whole-body aspect ratio maintained');
  const metrics=await evCity(`(()=>{const c=document.querySelector('.r134-crew-layer[data-station="${side}"] canvas'),a=c.getContext('2d').getImageData(0,0,c.width,c.height).data,w=c.width,h=c.height,seen=new Uint8Array(w*h),groups=[];let total=0,x0=w,x1=0,y0=h,y1=0;for(let i=0;i<w*h;i++)if(a[i*4+3]>32){total++;let x=i%w,y=i/w|0;x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);if(seen[i])continue;let stack=[i],size=0;seen[i]=1;while(stack.length){let k=stack.pop();size++;let x=k%w,y=k/w|0;for(let n of [x>0?k-1:-1,x<w-1?k+1:-1,y>0?k-w:-1,y<h-1?k+w:-1])if(n>=0&&!seen[n]&&a[n*4+3]>32){seen[n]=1;stack.push(n)}}groups.push(size)}return{w,h,total,bounds:[x0,y0,x1,y1],largest:Math.max(...groups),groups:groups.sort((a,b)=>b-a).slice(0,4)}})()`);
  assert.ok(metrics.total>1000&&metrics.largest/metrics.total>.96,'intact whole native silhouette '+JSON.stringify(metrics));assert.ok(metrics.bounds[0]>=2&&metrics.bounds[2]<metrics.w&&metrics.bounds[3]>=metrics.h-Math.ceil(metrics.h*10/576)-2,'ground registered complete body '+JSON.stringify(metrics));
  const assets=await evCity(`performance.getEntriesByType('resource').map(e=>e.name).filter(s=>s.includes('/r161-central-detail/${city}/art/'))`);assert.ok(assets.some(u=>u.includes(city+'-'+side+'-')),'actual HD atlases loaded');
  await approve('.cdt-button:not([hidden]):not([disabled]):not([aria-label*="Migliora"])');
  await wait(()=>evCity("document.querySelector('.cdt-pane[data-view="+side+"]')?.dataset.r134Level==='2'"),'actual L2 completed',30000);
  await wait(async()=>{const a=await get(side);return a?.r134Task==='work'&&a.r134Mode==='deposito'&&!!a.r134Contact&&a},side+' level2 resumed',240000);await capture(width+'-'+side+'-level2-resumed');
  if(ventoRoute){
   const initial=await sample(side,'work','deposito');const second=await wait(async()=>{let a=await get(side);return a&&a.r134Task==='work'&&a.r134Mode==='deposito'&&a.r134Contact&&a.r134Station!==initial.r134Station&&a},'actual other installed Vento L2 deposit',240000);
   for(const a of [initial,second]){assert.ok(['0','1'].includes(a.r134Station),'only installed cells worked');check(a,[.189,.401][+a.r134Station]);}
   await capture(width+'-vento-crediti-second-built-deposit');ventoRoute.bothL2=[initial,second];
  }
  if(city==='gravita'&&side==='crediti'){const crossing=await wait(async()=>{let a=await get(side);return a&&a.r134Task==='walk'&&+a.r134X>.27&&+a.r134X<.36&&a},'actual crossing between built deposits behind true rail',240000);assert.ok(Math.abs(+crossing.r134Y-.662)<.004,'raised walkway foot contact preserved');assert.ok(crossing.r158Rig==='native-whole-rotational-3d-hd','same animation');await capture(width+'-gravita-real-walkway-crossing');gravitaMask.crossing=crossing;}
  const pace=await cadence(side);assert.ok(pace.frames>=Math.min(14,Math.max(3,pace.raf*.6))&&pace.wait/pace.raf<.20,'native frames advance without asset waits '+JSON.stringify(pace));
  rec.checks.push({side,pace,entryRows,work,tool,metrics,assets,iceHistory,ventoRoute,gravitaMask,completed:true});
 }
 assert.ok(!errors.some(x=>/TypeError|ReferenceError|Invalid hook call/.test(x)),JSON.stringify(errors));rec.result='PASS';
}catch(e){rec.error=String(e);console.error('FAIL',rec.error);await capture(width+'-error').catch(()=>{});throw e}
finally{rec.errors=errors;console.log(JSON.stringify(rec));writeFileSync(join(out,'report.json'),JSON.stringify(rec,null,2))}
}finally{try{socket?.close()}catch{}proc.kill();server.close();}
