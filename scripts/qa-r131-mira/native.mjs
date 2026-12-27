#!/usr/bin/env node
import {createServer} from 'node:http';import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';import {tmpdir} from 'node:os';import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'dist-staging'),out=resolve(process.argv[3]||'r95-library-native'),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';mkdirSync(out,{recursive:true});
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const pin='82a9b6c465e30127dd11ada971d20ac12037c306';
const root='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/'+pin+'/dist-stage/';
const map=await (await fetch(root+'asset-map.json')).json();
const observed=new Set(),patched=new Set();
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://127.0.0.1');if(!u.pathname.startsWith(prefix)){res.writeHead(404).end();return}
 const f=decodeURIComponent(u.pathname.slice(prefix.length))||'index.html';
 const local=join(dir,f);
 if(f==='fulmine/residenti/arte/cf80/mira-cart-bridge.webp'&&existsSync(local)){patched.add(f);observed.add(f);res.setHeader('content-type','image/webp');createReadStream(local).pipe(res);return}
 const remote=map.shared[f]?.[0]||root+f.split('/').map(encodeURIComponent).join('/');
 const mime=map.shared[f]?.[1]||map.paths[f]||type[extname(f)]||'application/octet-stream';
 let rsp;for(let i=0;i<6;i++){rsp=await fetch(remote,{signal:AbortSignal.timeout(30000)}).catch(()=>null);if(rsp?.ok||rsp?.status===404)break;await new Promise(r=>setTimeout(r,200*(i+1)))}
 if(!rsp?.ok){res.writeHead(rsp?.status||502).end();return}
 const buf=Buffer.from(await rsp.arrayBuffer());observed.add(f);res.setHeader('content-type',mime);res.end(buf)
}catch(e){res.writeHead(502).end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const baseURL='http://127.0.0.1:'+port+prefix+'index.html';const baseOrigin=new URL(baseURL).origin;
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
 const width=Number(process.env.R131_WIDTH||393),height=width===393?852:920;
 const rec={width,height,fixtureOnly:true,states:{},errors:[]};
 try {
 await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});
 await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
 await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 await goCity('fulmine',true);let intro=await byText('^Entra in città$');if(intro){await tap(intro);await sleep(700)}await capture(width+'-city');
 const setup=await ev(`(()=>{const w=${frameExpr('fulmine')}?.contentWindow,v=w?.VolteraEconomia;if(w?.__eclissiStageStorage!==true||!v?.simulate||!v?.snapshot)throw Error('Not disposable trial');for(let i=1;i<=9;i++)v.simulate(i,3);v.simulate('boss');return{boss:v.snapshot().boss===true}})()`);
 assert.equal(setup.boss,true);assert.ok(await fixturePrepare('fulmine','centrale',rec),'fixture restored central');
 await sleep(600);await dismissGreeting();await selectBuilding('fulmine','centrale');
 const entry=await wait(async()=>await touchRect('button.enter,button#enter')||await byText('^Entra$|^Enter$'),'native enter',12000);await tap(entry);
 await wait(()=>rect('dialog.fc-room[open]'),'real native central',45000);
 const state=()=>ev(`(()=>{const f=${frameExpr('fulmine')},d=f?.contentDocument,p=d?.querySelector('.fc-pane[aria-hidden=false]'),b=p?.querySelector('.cf68-worker'),c=b?.querySelector('canvas'),r=b?.getBoundingClientRect(),fr=f?.getBoundingClientRect();if(!b||!r||!c||b.closest('[hidden]')||r.width<5||r.height<10)return null;let bbox=null,area=0;if(!c.hidden){const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let l=c.width,t=c.height,h=0,w=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(a[(y*c.width+x)*4+3]>128){l=Math.min(l,x);w=Math.max(w,x);t=Math.min(t,y);h=Math.max(h,y);area++}bbox=[l,t,w,h];}const style=b.ownerDocument.defaultView.getComputedStyle(b);return{bbox,area,zone:p.dataset.cf68Zone,mode:p.dataset.cf68Mode,waiting:p.dataset.cf80Waiting,bridge:p.dataset.cf80Bridge,flip:style.getPropertyValue('--cf68-flip'),room:p.dataset.room,name:b.title,kind:p.dataset.cf68Action,frame:b.dataset.frame,x:r.x+fr.x,y:r.y+fr.y,width:r.width,height:r.height,contact:p.dataset.cf75Contact,cache:+p.dataset.cf79AtlasCache,canvas:c.hidden?null:c.toDataURL(),visible:true}})()`);
 const greetingProbe=name=>ev(`(()=>{const d=${docExpr('fulmine')},dlg=d?.querySelector('.vt-centrale-dialogue:not([hidden])'),im=dlg?.querySelector('img.vt-resident-portrait');return im?.complete&&im.naturalWidth>0&&dlg.innerText.includes(${JSON.stringify(name)})?{text:dlg.innerText,src:im.src,width:im.naturalWidth,height:im.naturalHeight}:null})()`);
 const showGreeting=async(name)=>{let g;try{g=await wait(()=>greetingProbe(name),'first native '+name+' greeting',6500)}catch{await safeTap('.fc-pane[aria-hidden="false"] .cf68-worker',15000);g=await wait(()=>greetingProbe(name),'first native '+name+' portrait',15000)}await capture(width+'-'+name.replace(' ','-')+'-greeting');await safeTap('.vt-centrale-dialogue:not([hidden]) button.vt-resident-next');return g};
 rec.mira=await showGreeting('Mira Valli');const a=await wait(state,'Mira original worker',15000);assert.equal(a.name,'Mira Valli');await capture(width+'-mira-original');delete a.canvas;rec.miraState=a;

 const got={},trace=[],start=Date.now(); let last='',shotCount=0;
 while(Date.now()-start<105000){
  const v=await state();if(v?.name==='Mira Valli'){
   const k=[v.zone,v.kind].join('-'),c=v.canvas;delete v.canvas;
   trace.push({elapsed:Date.now()-start,...v});
   if(!got[k]||last!==v.frame&&v.kind==='cart-release'&&shotCount<24||last!==v.frame&&shotCount<24&&v.kind?.startsWith('turn-')&&Math.random()<0.02){
     if(!got[k])got[k]=v;
     const id=String(trace.length).padStart(4,'0')+'-'+k;shotCount++;
     if(c)writeFileSync(join(out,width+'-'+id+'-canvas.png'),Buffer.from(c.split(',')[1],'base64'));await capture(width+'-'+id);console.log('Native state',k,JSON.stringify(v));
   }
   last=v.frame;
  }await sleep(60);
 }
 
 rec.states=got;writeFileSync(join(out,'trace.json'),JSON.stringify(trace));assert.ok(got['floor-work']&&got['floor-tool']&&got['floor-walk']&&got['floor-push'],'actual work, tool, walk and push');
 const bridge=trace.filter(v=>v.frame?.includes(':cart-bridge:'));
 assert.ok(patched.has('fulmine/residenti/arte/cf80/mira-cart-bridge.webp'),'actual corrected bridge fetched');rec.bridge={samples:bridge.length,areas:bridge.map(v=>v.area),frames:[...new Set(bridge.map(v=>v.frame))]};assert.ok(bridge.length&&bridge.every(v=>v.area>3000),'visible full body during cart bridge');
 const badRatio=trace.filter(v=>Math.abs(v.width/v.height-5/6)>.005);assert.equal(badRatio.length,0,'fixed aspect ratio in real native pane');
 const empty=trace.filter(v=>v.bbox&&v.area===0);assert.equal(empty.length,0,'no empty rendered body');
 const actualBuild=await touchRect('.fc-pane[aria-hidden=false] button.fc-command.up:not(.fc-speed)');
 if(actualBuild){
  await tap(actualBuild);await sleep(350);await capture(width+'-upgrade-quote');
  const confirm=await byText('^Conferma$|^Usa [\\d., ]+ Prism[io]
 await safeTap('button.fc-return,button[aria-label="Torna a Città Fulmine"]');await wait(()=>ev(`!!${docExpr('fulmine')}?.querySelector('#e-centrale')&&!Array.from(${docExpr('fulmine')}?.querySelectorAll('dialog[open]')||[]).length`),'return city',16000);
 rec.returned=true;await capture(width+'-returned');rec.result='PASS';
 }catch(e){rec.result='FAIL';rec.error=String(e);await capture(width+'-failure').catch(()=>{});}
 rec.patched=[...patched];rec.observed=[...observed].filter(x=>x.includes('/ennio-')||x.includes('/mira-'));rec.errors=errors;rec.dialogs=dialogs;
 console.log(JSON.stringify(rec));writeFileSync(join(out,'report.json'),JSON.stringify(rec,null,2));if(rec.result!=='PASS')process.exitCode=1;
 }finally{socket?.close();proc.kill();server.close();}
);
  if(confirm){await tap(confirm);await sleep(900);const active=await selectorText('.fc-pane[aria-hidden=false]');rec.build={confirmation:!!confirm,pane:active};await capture(width+'-upgrade-start');
   const buildStart=Date.now();while(Date.now()-buildStart<35000){const v=await state();if(v?.name==='Mira Valli'&&v.mode==='costruzione'&&(v.kind==='tool'||v.kind==='work')){
    const c=v.canvas;delete v.canvas;rec.build.motion=v;assert.ok(v.area>3000);if(c)writeFileSync(join(out,width+'-upgrade-canvas.png'),Buffer.from(c.split(',')[1],'base64'));await capture(width+'-upgrade-work');break;
   }await sleep(125);}
  }
 }
 console.log('R131 candidate geometry',JSON.stringify({bridge:rec.bridge,badRatio:badRatio.length,empty:empty.length,build:rec.build}));

 await safeTap('button.fc-return,button[aria-label="Torna a Città Fulmine"]');await wait(()=>ev(`!!${docExpr('fulmine')}?.querySelector('#e-centrale')&&!Array.from(${docExpr('fulmine')}?.querySelectorAll('dialog[open]')||[]).length`),'return city',16000);
 rec.returned=true;await capture(width+'-returned');rec.result='PASS';
 }catch(e){rec.result='FAIL';rec.error=String(e);await capture(width+'-failure').catch(()=>{});}
 rec.patched=[...patched];rec.observed=[...observed].filter(x=>x.includes('/ennio-')||x.includes('/mira-'));rec.errors=errors;rec.dialogs=dialogs;
 console.log(JSON.stringify(rec));writeFileSync(join(out,'report.json'),JSON.stringify(rec,null,2));if(rec.result!=='PASS')process.exitCode=1;
 }finally{socket?.close();proc.kill();server.close();}
