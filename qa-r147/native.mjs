#!/usr/bin/env node
import {createServer} from 'node:http';import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';import {tmpdir} from 'node:os';import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'dist-staging'),out=resolve(process.argv[3]||'r95-library-native'),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';mkdirSync(out,{recursive:true});
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const pin='2aae2733c4e8c602922e5e597407969d682a6dfb';
const root='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/'+pin+'/dist-stage/';
const map=await (await fetch(root+'asset-map.json')).json();
const observed=new Set(),patched=new Set();
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://127.0.0.1');if(!u.pathname.startsWith(prefix)){res.writeHead(404).end();return}
 const f=decodeURIComponent(u.pathname.slice(prefix.length))||'index.html';
 const local=join(dir,f);
 if(existsSync(local)){patched.add(f);observed.add(f);res.setHeader('content-type',type[extname(f)]||'application/octet-stream');createReadStream(local).pipe(res);return}
 const remote=map.shared[f]?.[0]||root+f.split('/').map(encodeURIComponent).join('/');
 const mime=map.shared[f]?.[1]||map.paths[f]||type[extname(f)]||'application/octet-stream';
 let rsp;for(let i=0;i<6;i++){rsp=await fetch(remote,{signal:AbortSignal.timeout(30000)}).catch(()=>null);if(rsp?.ok||rsp?.status===404)break;await new Promise(r=>setTimeout(r,200*(i+1)))}
 if(!rsp?.ok){res.writeHead(rsp?.status||502).end();return}
 const buf=Buffer.from(await rsp.arrayBuffer());observed.add(f);res.setHeader('content-type',mime);res.end(buf)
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

 const width=Number(process.env.R143_WIDTH||393),height=width===393?852:920;const rec={width,height,fixtureOnly:true,steps:[],errors:[]};
 const room='dialog#casa-degli-specchi[open]';
 const snap=()=>ev(`(()=>{const d=${docExpr('luce')},r=d?.querySelector('#casa-degli-specchi[open]');if(!r)return null;const p=r.querySelector('.r133-stage:not([hidden])'),a=p?.querySelector('.r133-guardian'),g=p?.querySelector('.r133-gate'),m=p?.querySelector('.r133-mirror'),img=p?.querySelector('.r133-background'),f=p?.querySelector('.r133-gate-wing'),rays=p?.querySelector('.r133-rays'),clue=p?.querySelector('.r133-clue'),gem=p?.querySelector('.r133-gem'),tg=p?.querySelector('.r143-gem-button'),tc=p?.querySelector('.r143-clue-button'),pose=a?.querySelector('.r143-pose'),rct=e=>e?e.getBoundingClientRect().toJSON():null,cs=e=>e?d.defaultView.getComputedStyle(e):null,ledger=d.defaultView.EclissiAnelloCripta?.read?.();return{data:{...r.dataset},visibleRooms:[...r.querySelectorAll('.r133-stage:not([hidden])')].map(e=>e.dataset.room),stageRect:rct(p),stageMotion:p?.dataset.motion,actor:{name:a?.dataset.guardian,disabled:a?.disabled,rect:rct(a),img:a?.querySelector('img')?.naturalWidth,opacity:cs(a)?.opacity,transform:cs(a)?.transform,motion:a?.dataset.r143Motion,pose:cs(pose)?.backgroundPosition,poseName:cs(pose)?.animationName,poseOpacity:cs(pose)?.opacity},gate:g&&{closed:g.dataset.closed,disabled:g.disabled,rect:rct(g),wing:cs(f)?.transform},mirror:{rect:rct(m),rotation:cs(p?.querySelector('.r133-rotor'))?.transform},beam:{aligned:rays?.dataset.aligned,path:rays?.querySelector('.r133-outgoing-core')?.getAttribute('d'),opacity:rays?.style.getPropertyValue('--beam-opacity')},background:{src:img?.src,naturalWidth:img?.naturalWidth,naturalHeight:img?.naturalHeight},treasureHidden:p?.querySelector('.r133-treasures')?.hidden,gem:gem&&{hidden:tg.hidden,disabled:tg.disabled,rect:rct(gem),src:gem.src,loaded:gem.complete&&gem.naturalWidth>0},clue:clue&&{hidden:tc.hidden,disabled:tc.disabled,rect:rct(clue),number:clue.dataset.r140Clue,loaded:clue.complete&&clue.naturalWidth>0},repeatHidden:r.querySelector('.r143-repeat')?.hidden,reviewHidden:r.querySelector('.r146-review')?.hidden,receipt:r.querySelector('.specchi-ricevuta')?.textContent,ledger:{gem:ledger?.fragments?.luce===true,clue:ledger?.clues?.['anello-indizio-luce']===true,official:d.defaultView.EclissiAnelloCripta?.discoveredClue?.('luce')},viewport:{width:d.defaultView.innerWidth,height:d.defaultView.innerHeight}}})()`);
 const expect=async(i,phase,ms=12000)=>await wait(async()=>{let s=await snap();return s?.data?.sala===String(i)&&s.data.fase===phase&&(phase!=='attesa'||!s.stageMotion)?s:null},'native room '+i+' '+phase,ms);
 const visible=(s)=>s.actor.rect.left>=-.5&&s.actor.rect.right<=s.viewport.width+.5&&s.actor.rect.top>=0&&s.actor.rect.bottom<=s.viewport.height+.5&&s.actor.img>0;
 const mount=async()=>{
  await closeMapIfOpen();await sleep(400);
  const oldEntry=await touchRect('button.enter,button#enter');
  if(oldEntry){
   // An entry tap already starts the room. Never reuse that coordinate while the scene mounts.
   await tap(oldEntry);await wait(()=>rect(room),'native Casa degli Specchi after single entry tap',35000);
  }else{
   await safeTap('button.edificio[data-edificio="landmark"]',35000);await sleep(650);
   const target=await wait(async()=>{if(await rect(room))return {opened:true};const r=await touchRect('button.enter,button#enter')||await byText('^Entra$|^Enter$');return r?{entry:r}:null},'actual landmark entry or opened room',15000);
   if(target.entry&&!(await rect(room))){const live=await touchRect('button.enter,button#enter');if(live&&!(await rect(room)))await tap(live);}
   await wait(()=>rect(room),'native Casa degli Specchi after landmark tap',35000);
  }
  await wait(async()=>{const s=await snap();return s?.background?.naturalWidth>0&&s.actor.img>0&&s.actor.motion==='ready'?s:null},'actual authored artwork loaded',30000);
 };
 async function goSequence(replay=false){
  for(let i=1;i<=3;i++){
   const before=await expect(i,'attesa'),prefix=(replay?'replay-':'')+i;
   assert.ok(visible(before),'guardian fully in actual viewport '+i);assert.equal(before.actor.disabled,false);assert.equal(before.visibleRooms.length,1);assert.equal(before.data.cleared,String(i-1));if(!replay)await capture(width+'-'+prefix+'-before');
   if(i<3){assert.equal(before.gate.closed,'true');assert.equal(before.gate.disabled,true);}else{assert.equal(before.treasureHidden,true);assert.equal(await touchRect(room+' .r143-reward'),null);}
   const motion=replay?null:await motionProof(i,before);
   const guardianSel=room+' .r133-stage:not([hidden]) .r133-guardian';
   const style=()=>ev(`(()=>{const d=${docExpr('luce')},b=d.querySelector(${JSON.stringify(guardianSel)}),v=d.defaultView.getComputedStyle(b),p=d.defaultView.getComputedStyle(b.querySelector('.r143-pose'));return{tap:v.webkitTapHighlightColor,bg:v.backgroundColor,outline:v.outlineStyle,shadow:v.boxShadow,active:b.matches(':active'),keyboard:b.matches(':focus-visible'),filter:p.filter,policy:!!d.querySelector('#eclissi-r147-tap-feedback')}})()`);
   const clean=(x)=>{assert.equal(x.policy,true);assert.equal(x.tap,'rgba(0, 0, 0, 0)');assert.equal(x.bg,'rgba(0, 0, 0, 0)');assert.equal(x.outline,'none');assert.equal(x.shadow,'none');};
   const resting=await style();clean(resting);const tgt=await wait(()=>touchRect(guardianSel),'guardian touch target');
   await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:tgt.x,y:tgt.y,id:1}]});await sleep(175);const held=await style();clean(held);await capture(width+'-guardian-'+i+'-held');
   await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});const dialog=await expect(i,'dialogo');const released=await style();clean(released);(rec.tapChecks??=[]).push({i,replay,tap:{resting,held,released}});assert.equal(dialog.actor.img,before.actor.img);if(!replay)await capture(width+'-'+prefix+'-dialog');
   await safeTap(room+' .specchi-vignetta:not([hidden]) button.specchi-key');
   let during=await wait(async()=>{const t=await snap();return t&&['orienta','apertura','premio','raccolto'].includes(t.data.fase)?t:null},'mirror orientation');
   if(!replay){await capture(width+'-'+prefix+'-during');}
   const after=await expect(i,i<3?'pronto':'premio',15000);
   assert.equal(after.beam.aligned,'true');assert.equal(after.actor.disabled,true);assert.ok(visible(after),'guardian remains in scene after victory '+i);
   assert.ok(Math.abs(after.actor.rect.height-before.actor.rect.height)<.3&&Math.abs(after.actor.rect.width-before.actor.rect.width)<.3,'same guardian geometry before/after');
   assert.notEqual(after.mirror.rotation,before.mirror.rotation,'mirror physically rotated');
   if(i<3){assert.equal(after.gate.closed,'false');assert.equal(after.gate.disabled,false);assert.notEqual(after.gate.wing,before.gate.wing);}
   if(!replay)await capture(width+'-'+prefix+'-after');
   rec.steps.push({i,replay,before,during,after,motion});console.log('R133 room',i,replay,JSON.stringify({before:before.data,after:after.data,beam:after.beam,gate:after.gate,actor:after.actor.rect,background:after.background}));
   if(i<3){
    if(i===1&&!replay){await exitRoom();await mount();const re=await wait(async()=>{const x=await snap();return x?.data?.cleared==='1'&&((x.data.sala==='1'&&x.data.fase==='pronto')||(x.data.sala==='2'&&x.data.fase==='attesa'))?x:null},'resume after first victory');rec.partialChallengeResume=re.data;if(re.data.sala==='2')continue;assert.equal(re.gate.closed,'false');}
    await safeTap(room+(i===1?' .r133-stage:not([hidden]) .r133-gate:not(:disabled)':' .r133-next:not([hidden])'));
    if(!replay){const trans=await wait(async()=>{const t=await snap();return t?.data?.fase==='transito'?t:null},'actual moving through gate',3000);rec.steps.at(-1).transition=trans;await capture(width+'-'+prefix+'-passage');}
    await expect(i+1,'attesa',12000);
   }
  }
 }

 const key='eclissi.campagna.chiave-cripta.v1',placeKey='eclissi.collaudo.luce.specchi.v1';
 rec.flights=[];
 async function motionProof(i,before){
  const first=before.actor.pose,seen=new Set([first]);let changed=null;
  for(let n=0;n<60;n++){await sleep(85);let x=await snap();seen.add(x.actor.pose);assert.equal(x.actor.opacity,'1');assert.equal(x.actor.poseOpacity,'1');assert.equal(x.actor.transform,before.actor.transform);assert.ok(Math.abs(x.actor.rect.bottom-before.actor.rect.bottom)<.5&&Math.abs(x.actor.rect.height-before.actor.rect.height)<.5,'planted feet');if(x.actor.pose!==first&&!changed){changed=x;await capture(width+'-pose-'+i+'-motion');}if(seen.size>=20)break}
  assert.ok(seen.size>=16,'actual intermediate pose frames changed: '+seen.size);assert.equal(before.actor.poseName,'r146-study');return {positions:[...seen],first,changed:changed?.actor};
 }
 async function exitRoom(){await safeTap(room+' .specchi-exit');await wait(async()=>!(await snap()),'exit to Luce');await sleep(350);}
 async function listen(){await ev("window.__r143Arrivals=[];window.addEventListener('eclissi:r80-reward-arrival',e=>window.__r143Arrivals.push(e.detail));true")}
 async function pick(kind,preview=false){
   const before=await snap(),beforeCount=await ev("window.__r143Arrivals.length");
   await safeTap(room+' .r143-'+(kind==='fragment'?'gem':'clue')+'-button:not([hidden])');
   const flight=await wait(()=>ev("(()=>{const d="+docExpr('luce')+";const items=[...document.querySelectorAll('.r80-reward-flight'),...d.querySelectorAll('.r80-reward-flight')].map(e=>({...e.dataset}));return items.length?items:null})()"),'real icon flight',3000);
   assert.equal(flight.length,1);assert.equal(flight[0].rewardKind,'inventory');assert.equal(flight[0].preview,String(preview));rec.flights.push({kind,flight});await capture(width+'-'+kind+'-flight');
   const arrival=await wait(()=>ev("window.__r143Arrivals.length>"+beforeCount+"?window.__r143Arrivals.at(-1):null"),'actual inventory arrival',5000);
   assert.equal(arrival.kind,'inventory');assert.equal(arrival.preview,preview);assert.ok(Math.hypot(arrival.x-arrival.targetX,arrival.y-arrival.targetY)<3);rec.flights.at(-1).arrival=arrival;
   const after=await snap();assert.equal(after.ledger.gem,kind==='fragment'||before.ledger.gem);assert.equal(after.ledger.clue,kind==='clue'||before.ledger.clue);
   if(!preview){assert.equal(after.gem.hidden,after.ledger.gem);assert.equal(after.clue.hidden,after.ledger.clue);}else{assert.equal(after[kind==='fragment'?'gem':'clue'].hidden,true);assert.equal(after.data.r146Preview,'true');assert.deepEqual(before.ledger,after.ledger);}await capture(width+'-'+kind+'-claimed');return after;
 }

 try{
 await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 await boot();rec.cityAudit=[];
 const scan=()=>ev(`(()=>{let docs=[];function visit(d){if(!d)return;const w=d.defaultView;if(!w||!d.head||!d.location.pathname.startsWith("/test7/collaudo-gioco/"))return;let targets=[...d.querySelectorAll('button,[role=button],a[href],[tabindex]')].filter(e=>e.getClientRects().length&&w.getComputedStyle(e).visibility!=='hidden');docs.push({url:d.location.pathname,policy:!!d.querySelector('#eclissi-r147-tap-feedback'),targets:targets.length,bad:targets.filter(e=>w.getComputedStyle(e).webkitTapHighlightColor!=='rgba(0, 0, 0, 0)').map(e=>e.outerHTML.slice(0,100))});for(const f of d.querySelectorAll('iframe'))try{if(f.getClientRects().length)visit(f.contentDocument)}catch{}}visit(document);return docs})()`);
 await waitHomeProjection();const homeAudit=await wait(async()=>{const a=await scan();return a.some(x=>x.url.includes('helios-home')&&x.policy&&x.targets>=6)&&a.every(x=>x.policy&&x.bad.length===0)?a:null},'home policy after native document loading',30000);rec.cityAudit.push({city:'home',docs:homeAudit});assert.ok(homeAudit.every(x=>x.policy&&x.bad.length===0));
 for(const c of ['fulmine','acqua','ombra','metallo','ghiaccio','vento','fuoco','terra','gravita','luce']){await goCity(c,true);await dismissGreeting();const a=await wait(async()=>{const a=await scan();return a.length>=2&&a.every(x=>x.policy&&x.bad.length===0)?a:null},'loaded native policy '+c,30000);assert.ok(a.every(x=>x.policy&&x.bad.length===0),JSON.stringify(a));rec.cityAudit.push({city:c,docs:a});console.log('R147 all visible targets',c,JSON.stringify(a));}

 // Isolated fixture clears only Luce receipts to test both real collection and safe visual replay.
 await ev("(()=>{const k="+JSON.stringify(key)+",s=JSON.parse(localStorage.getItem(k)||'{}');delete s.fragments.luce;delete s.clues['anello-indizio-luce'];localStorage.setItem(k,JSON.stringify(s));localStorage.setItem("+JSON.stringify(placeKey)+",JSON.stringify({cleared:0,shown:1,reward:false}));return true})()");
 await mount();await listen();await goSequence(false);let win=await expect(3,'premio');assert.equal(win.ledger.gem,false);assert.equal(win.ledger.clue,false);assert.equal(win.gem.hidden,false);assert.equal(win.clue.hidden,false);
 await pick(width===393?'fragment':'clue');await pick(width===393?'clue':'fragment');assert.equal((await expect(3,'raccolto')).ledger.official.element,'fuoco');
 let saved=await expect(3,'raccolto');assert.equal(saved.gem.hidden,true);assert.equal(saved.clue.hidden,true);assert.equal(saved.reviewHidden,false);
 const ledgerBefore=await ev("localStorage.getItem("+JSON.stringify(key)+")");
 await sleep(650);await safeTap(room+' .r146-review:not([hidden])');let preview=await expect(3,'premio');assert.equal(preview.data.r146Preview,'true');assert.equal(preview.gem.hidden,false);assert.equal(preview.clue.hidden,false);
 await sleep(550);await capture(width+'-preview-altar-both');await pick('clue',true);await pick('fragment',true);await expect(3,'raccolto');assert.equal(await ev("localStorage.getItem("+JSON.stringify(key)+")"),ledgerBefore,'exact real ledger unchanged after visual preview');
 // Replay all three actual rooms, including the formerly hidden final rewards.
 await sleep(650);await safeTap(room+' .r143-repeat:not([hidden])');await goSequence(true);preview=await expect(3,'premio');assert.equal(preview.data.r146Preview,'true');assert.equal(preview.gem.hidden,false);assert.equal(preview.clue.hidden,false);await capture(width+'-replay-both');
 await pick('fragment',true);await pick('clue',true);await expect(3,'raccolto');assert.equal(await ev("localStorage.getItem("+JSON.stringify(key)+")"),ledgerBefore);await exitRoom();rec.afterExitLedger=await ev("localStorage.getItem("+JSON.stringify(key)+")");assert.equal(rec.afterExitLedger,ledgerBefore);await mount();await sleep(650);rec.reopenObserved=await snap();saved=await expect(3,'raccolto');assert.equal(saved.gem.hidden,true);assert.equal(saved.clue.hidden,true);await exitRoom();
 await boot();await safeTap('.kit53-inventory-trigger');await wait(()=>rect('.inv53-object-pocket'),'real inventory pocket',30000);
 await ev("window.__r143Clicks=[];document.addEventListener('click',e=>window.__r143Clicks.push({el:e.target.outerHTML?.slice(0,160),at:Date.now()}),true);true");
 await sleep(1400);await capture(width+'-inventory-open');
 for(let n=0;n<5&&!await rect('.r140-object-full');n++){
  await ev("document.querySelector('.inv53-object-pocket').scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})");await sleep(600);
  const x=await wait(()=>touchRect('.inv53-object-pocket'),'actual pocket hit');console.log('TOUCH INVENTORY',n,JSON.stringify(x));await tap(x);await sleep(750);
 }
 rec.clicks=await ev("window.__r143Clicks");console.log('INVENTORY CLICKS',JSON.stringify(rec.clicks));await wait(()=>rect('.r140-object-full'),'actual full-screen objects',20000);
 await wait(()=>ev("document.querySelector('[data-r140-number=\\\"2\\\"][data-filled=true]')?.getAttribute('aria-label')==='Indizio 2 · Fuoco' && !!document.querySelector('[data-r140-kind=gem][data-r140-id=luce][data-filled=true]')"),'actual inventory both receipts',30000);
 await capture(width+'-inventory-both');await ev("document.querySelector('[data-r140-number=\\\"2\\\"]').scrollIntoView({block:'center',behavior:'instant'})");await sleep(450);await safeTap('[data-r140-number="2"]');await wait(()=>ev("document.querySelector('.r140-object-detail h3')?.textContent==='2 · Fuoco'"),'actual official clue detail');await capture(width+'-inventory-clue-detail');rec.inventory=true;rec.result='PASS';
 }catch(e){rec.result='FAIL';rec.error=String(e);await capture(width+'-failure').catch(()=>{});rec.diagnostics=await details().catch(()=>null);}
 rec.errors=errors;rec.dialogs=dialogs;if(errors.length)rec.result='FAIL';rec.observed=[...observed].filter(x=>x.includes('/specchi/'));if(rec.errors.length)console.log('Runtime errors',JSON.stringify(rec.errors));console.log('R143 report',JSON.stringify(rec));writeFileSync(join(out,'report.json'),JSON.stringify(rec,null,2));if(rec.result!=='PASS')process.exitCode=1;
 }finally{socket?.close();proc.kill();server.close();}
