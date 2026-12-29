#!/usr/bin/env node
import {createServer} from 'node:http';import {spawn} from 'node:child_process';
import {existsSync,readFileSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';import {tmpdir} from 'node:os';import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'dist-staging'),out=resolve(process.argv[3]||'r95-library-native'),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';mkdirSync(out,{recursive:true});
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const pin=process.env.R158_PIN||'b8948149a47b3cab617addc7a9423bc659bcaeb6';
const root='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/'+pin+'/dist-stage/';
const map=await (await fetch(root+'asset-map.json')).json();
const observed=new Set(),patched=new Set(),httpErrors=[];
const server=createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://127.0.0.1');if(!u.pathname.startsWith(prefix)){res.writeHead(404).end();return}
 let f=decodeURIComponent(u.pathname.slice(prefix.length))||'index.html';if(f.endsWith('/'))f+='index.html';
 if(f.startsWith('qa-workshop-payload/')){const name=f.slice('qa-workshop-payload/'.length); if(!/^[a-z]+\.json$/.test(name)){res.writeHead(404).end();return;}const u='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/3eba50c514bfe0c212ac690123667e8730fe7da0/public/assets/officine-collaudo/'+name;const rr=await fetch(u,{signal:AbortSignal.timeout(30000)});if(!rr.ok){httpErrors.push([f,rr.status]);res.writeHead(rr.status).end();return;}const data=Buffer.from(await rr.arrayBuffer());observed.add(f);res.setHeader('content-type','application/json');res.end(data);return;}
 const local=join(dir,f);
 if(existsSync(local)){patched.add(f);observed.add(f);res.setHeader('content-type',type[extname(f)]||'application/octet-stream');if(f==='collaudo/officine/index.html'){const html=readFileSync(local,'utf8').replace('https://raw.githubusercontent.com/marcoteghini1988-ai/test7/3eba50c514bfe0c212ac690123667e8730fe7da0/public/assets/officine-collaudo/',prefix+'qa-workshop-payload/');res.end(html);return;}createReadStream(local).pipe(res);return}
 const remote=map.shared[f]?.[0]||root+f.split('/').map(encodeURIComponent).join('/');
 const mime=map.shared[f]?.[1]||map.paths[f]||type[extname(f)]||'application/octet-stream';
 let rsp;for(let i=0;i<6;i++){rsp=await fetch(remote,{signal:AbortSignal.timeout(30000)}).catch(()=>null);if(rsp?.ok||rsp?.status===404)break;await new Promise(r=>setTimeout(r,200*(i+1)))}
 if(!rsp?.ok){httpErrors.push([f,remote,rsp?.status||502]);res.writeHead(rsp?.status||502).end();return}
 let buf=Buffer.from(await rsp.arrayBuffer());if(f==='collaudo/officine/index.html'){let html=buf.toString().replace('https://raw.githubusercontent.com/marcoteghini1988-ai/test7/3eba50c514bfe0c212ac690123667e8730fe7da0/public/assets/officine-collaudo/',prefix+'qa-workshop-payload/');buf=Buffer.from(html);}observed.add(f);res.setHeader('content-type',mime);res.end(buf)
}catch(e){res.writeHead(502).end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const baseURL='http://127.0.0.1:'+port+prefix+'index.html?finale=1';const baseOrigin=new URL(baseURL).origin;
const chrome=process.env.CHROME_BIN||['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].find(existsSync);assert.ok(chrome);const proc=spawn(chrome,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--remote-debugging-port=0','--user-data-dir='+mkdtempSync(join(tmpdir(),'r95-library-')),'--no-first-run','about:blank'],{stdio:['ignore','ignore','pipe']});const sleep=ms=>new Promise(r=>setTimeout(r,ms));let output='';proc.stderr.on('data',d=>output+=d.toString());let socket;
try{
 for(let i=0;i<350&&!output.includes('DevTools listening on')&&proc.exitCode===null;i++)await sleep(100);assert(output.includes('DevTools listening on'),'CDP browser unavailable: '+output.slice(-2200));const d=new URL(output.match(/DevTools listening on (ws:\/\/[^\s]+)/)[1]);const target=(await (await fetch('http://'+d.host+'/json/list')).json()).find(x=>x.type==='page');socket=new WebSocket(target.webSocketDebuggerUrl);await new Promise((ok,fail)=>{socket.addEventListener('open',ok,{once:true});socket.addEventListener('error',fail,{once:true})});const inf=new Map();let seq=0,errors=[],dialogs=[],networkFailures=[],warnings=[];const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;inf.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});socket.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&inf.has(m.id)){const f=inf.get(m.id);inf.delete(m.id);m.error?f.reject(Error(JSON.stringify(m.error))):f.resolve(m.result)}else if(m.method==='Network.loadingFailed'){networkFailures.push(m.params)}else if(m.method==='Runtime.consoleAPICalled'&&['warning','error'].includes(m.params.type)){warnings.push(m.params.args.map(a=>a.description||a.value));}else if(m.method==='Runtime.exceptionThrown'){errors.push(m.params.exceptionDetails.text+' '+(m.params.exceptionDetails.exception?.description||''))}else if(m.method==='Page.javascriptDialogOpening'){dialogs.push(m.params.message);void send('Page.handleJavaScriptDialog',{accept:false});}});const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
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
 await send('Page.enable');await send('Runtime.enable');await send('Performance.enable');await send('Network.enable');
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
  await wait(async()=>await fulminePoint(id,0),'actual visible Fulmine building pixels',45000);
  for(let n=0;n<16;n++){const q=await fulminePoint(id,n*2);if(!q)continue;await tap(q);await sleep(450);
   const button=await touchRect('button.enter');
   const chosen=await ev(`(()=>{const d=${docExpr(city)};if(!d)return false;const selected=d.querySelector('#strutture img.edificio[data-edificio="${id}"]');const tagged=d.querySelector('[data-r116-city-tag]:not([hidden])')?.textContent||'';return !!selected&&/Hangar workshop|Officina di Fulmine/i.test(tagged);})()`);
   if(button&&chosen)return;
   const close=await touchRect('button.close');if(close)await tap(close);
  }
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


 const city=process.env.R158_CITY||'metallo';const refined=side=>['luce','acqua','ombra','ghiaccio','fuoco','gravita'].includes(city)||(['vento','metallo','terra'].includes(city)&&side==='mother')||(city==='fulmine'&&side==='support');const baseline=JSON.parse(readFileSync(new URL('./baseline-contact.json',import.meta.url),'utf8'));const width=Number(process.env.R158_WIDTH||393),height=width===393?852:920;const rec={width,height,fixtureOnly:true,steps:[],errors:[]};
 const snap=()=>ev(`(()=>{const t=${docExpr(city)},fr=t?.querySelector('dialog.officina-urbana-staging[open] iframe'),d=fr?.contentDocument;if(!d)return null;const cell=d.querySelector('.bay-cell[aria-hidden=false]'),a=cell?.querySelector('.r55-workshop-technician'),c=a?.querySelector('canvas'),v=d.defaultView;if(!a||!c)return null;const r=a.getBoundingClientRect(),ctx=c.getContext('2d'),im=ctx.getImageData(0,0,c.width,c.height).data;let minX=c.width,minY=c.height,maxX=-1,maxY=-1,n=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){if(im[(y*c.width+x)*4+3]>35){minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);n++}}let hand=null;if(a.dataset.task==='banco'){const left=a.dataset.lato==='sinistra';let best=left?c.width:-1;for(let y=Math.round(c.height*.40);y<Math.round(c.height*.67);y++)for(let x=0;x<c.width;x++){const i=(y*c.width+x)*4,R=im[i],G=im[i+1],B=im[i+2];if(im[i+3]>100&&(left?x<best:x>best)){best=x;hand=[r.x+x/c.width*r.width,r.y+y/c.height*r.height];}}}const guide=d.querySelector('#r131-workshop-guide[open]'),pic=guide?.querySelector('img');return{legacyWarmPromise:!!v.__eclissiR155AcquaWorkshopWarm,blobWarmSize:v.__eclissiWorkshopBlobWarm?.size??null,paging:[...d.querySelectorAll('.r55-workshop-technician')].map(n=>({side:n.dataset.side,active:n.closest('.bay-cell')?.getAttribute('aria-hidden')==='false',pageWait:+(n.dataset.hdPageWait||0),pages:+(n.dataset.hdPages||0),decoded:+(n.dataset.hdDecodedBytes||0),error:n.dataset.hdPageError||null})),hand,feet:[r.x+r.width*.5,r.y+r.height*(a.dataset.city==='acqua'?.913:a.dataset.city==='luce'?.905:.900924)],stature:(maxY-minY)/c.height*r.height,city:a.dataset.city,side:a.dataset.side,art:a.dataset.r131Art,task:a.dataset.task,lato:a.dataset.lato,frame:Number(a.dataset.nativeFrame),ready:a.dataset.ready,canvas:[c.width,c.height],bounds:[minX,minY,maxX,maxY,n],rect:r.toJSON(),cssHeight:v.getComputedStyle(a).height,inlineHeight:a.style.getPropertyValue('--tech-height'),computedHeight:v.getComputedStyle(a).getPropertyValue('--tech-height'),cellRect:cell.getBoundingClientRect().toJSON(),rules:[...d.styleSheets].flatMap(sh=>{try{return [...sh.cssRules].filter(r=>r.cssText?.includes('r55-workshop-technician')&&r.cssText?.includes('height:')).map(r=>r.cssText.slice(0,250));}catch{return[]}}),visible:v.getComputedStyle(a).visibility,frVisible:t.defaultView.getComputedStyle(fr).visibility,stage:d.querySelector('#stage')?.dataset.arrival,frameW:v.innerWidth,frameH:v.innerHeight,guide:guide&&{side:guide.dataset.side,text:guide.textContent,img:pic?.src,imgW:pic?.naturalWidth},button:cell.querySelector('.bay-machine')?.getAttribute('aria-expanded'),title:d.querySelector('#luce-workshop-title')?.textContent}})()`);
 const waitSide=side=>wait(async()=>{const x=await snap();return x?.side===side&&x.art===(city==='acqua'?'r155':city==='luce'?'r147':'r158')&&x.ready==='true'&&x.frVisible==='visible'&&x.stage==='ready'?x:null},'native active '+side+' worker',40000);
 async function guide(side){let x=await wait(async()=>{const s=await snap();return s?.guide?.side===side&&s.guide.imgW>0?s:null},'native first-access guide '+side,15000);if(refined(side))assert.ok(x.guide.imgW>=680,'native high-resolution guide portrait');assert.ok(x.guide.img.includes((city==='acqua'?'/r155-acqua/':city==='luce'?'/r147-luce/':'/r158-native/'+city+'/')+'portrait-'+side+'.webp'));assert.ok(new RegExp(({acqua:'acqua|water',fulmine:'fulmine|lightning',luce:'luce|light',metallo:'metallo|metal',ghiaccio:'ghiaccio|ice',ombra:'ombra|shadow',vento:'vento|wind',fuoco:'fuoco|fire',terra:'terra|earth',gravita:'gravità|gravity'})[city],'i').test(x.guide.text));await capture(width+'-'+side+'-guide');await safeTap('#r131-workshop-guide button.jade-key');await wait(async()=>!(await snap())?.guide,'dismiss guide');return x.guide;}
 async function motion(side){let x=await waitSide(side);const rec={side,first:x,guide:await guide(side),samples:[],pics:[],contact:[],pageWaitDuringMotion:[],decodedMax:0,hiddenDecodedMax:0,errorsPaging:[]};let end=Date.now()+110000,lastTask='',lowest=Infinity,highest=-Infinity;const ids=new Set(),tasks=new Set();do{let s=await snap();if(s?.side===side&&s.art===(city==='acqua'?'r155':city==='luce'?'r147':'r158')&&s.ready==='true'){const own=s.paging.find(p=>p.active);if(own){rec.pageWaitDuringMotion.push(own.pageWait);rec.decodedMax=Math.max(rec.decodedMax,s.paging.reduce((n,p)=>n+p.decoded,0));rec.hiddenDecodedMax=Math.max(rec.hiddenDecodedMax,...s.paging.filter(p=>!p.active).map(p=>p.decoded),0);rec.errorsPaging.push(...s.paging.filter(p=>p.error).map(p=>p.error));}const expectedRes=refined(side)?(city==='acqua'?[672,900]:[672,896]):[504,672];assert.deepEqual(s.canvas,expectedRes);assert.ok(s.bounds[4]>20250&&s.bounds[0]>=0&&s.bounds[2]<expectedRes[0]&&s.bounds[1]>0&&s.bounds[3]<expectedRes[1],'uncropped native whole-body cel');assert.ok(s.rect.left>-.5&&s.rect.right<=s.frameW+.5,'full tile visible');assert.ok(Math.abs(s.rect.width/s.rect.height-.75)<.02,'native aspect');assert.ok(s.stature>50&&s.stature<240,'unchanged existing scene scale');ids.add(s.frame);tasks.add(s.task);lowest=Math.min(lowest,s.rect.left);highest=Math.max(highest,s.rect.left);if(s.task!==lastTask){lastTask=s.task;rec.samples.push(s);await capture(width+'-'+side+'-'+s.task+'-'+sampleCount++);}if(s.task==='banco'&&s.frame>=24&&s.frame<=40&&s.hand&&!rec.contact.some(a=>a.lato===s.lato)){rec.contact.push(s);await capture(width+'-'+side+'-contact-'+s.lato);}if(tasks.has('banco')&&tasks.has('giro')&&tasks.has('passaggio')&&ids.size>=26&&rec.contact.length===2)break;}await sleep(85)}while(Date.now()<end);rec.pageWaitMotionDelta=(rec.pageWaitDuringMotion.at(-1)||0)-(rec.pageWaitDuringMotion[0]||0);rec.pageWaitMotionRange=[rec.pageWaitDuringMotion[0],rec.pageWaitDuringMotion.at(-1)];rec.errorsPaging=[...new Set(rec.errorsPaging)];assert.equal(rec.errorsPaging.length,0,'no page decode errors');assert.equal(rec.pageWaitMotionDelta,0,'no page boundary stalls during active motion');assert.equal(rec.hiddenDecodedMax,0,'inactive bay has no decoded atlas pages');assert.ok(rec.decodedMax<105*1024*1024,'decoded working set bounded');rec.frameCount=ids.size;rec.tasks=[...tasks];rec.xSpan=highest-lowest;assert.ok(ids.size>=26,'native poses');assert(tasks.has('banco')&&tasks.has('giro')&&tasks.has('passaggio'),'native motion phases');assert.equal(rec.contact.length,2,'two working sides');for(const v of rec.contact){const b=baseline[city][String(width)][side][v.lato];assert.ok(b,'exact old native contact evidence');const handTolX=.038*v.rect.width+2,handTolY=.052*v.rect.height+2;assert.ok(Math.abs(v.hand[0]-b.hand[0])<handTolX&&Math.abs(v.hand[1]-b.hand[1])<handTolY,'unchanged anatomical contact '+city+' '+side+' '+v.lato+' old '+b.hand+' new '+v.hand);assert.ok(Math.abs(v.rect.height-b.rect.height)<2.5&&Math.abs(v.rect.width-b.rect.width)<2.5,'unchanged physical scale '+city+' '+side+' '+v.lato);assert.ok(Math.abs(v.feet[0]-b.feet[0])<3&&Math.abs(v.feet[1]-b.feet[1])<3,'unchanged native floor registration '+city+' '+side+' '+v.lato);}return rec;}
 async function perf(side){return {side,metrics:(await send('Performance.getMetrics')).metrics,dom:await send('Memory.getDOMCounters'),browser:await ev(`(()=>{const d=${docExpr(city)}?.querySelector('dialog.officina-urbana-staging[open] iframe')?.contentDocument,w=d?.defaultView;if(!w)return null;return new Promise(resolve=>{let samples=[],start;function frame(ts){if(start===undefined)start=ts; samples.push(ts); if(ts-start<2500) { w.requestAnimationFrame(frame);return; } const intervals=samples.slice(1).map((v,i)=>v-samples[i]).sort((a,b)=>a-b);resolve({dpr:w.devicePixelRatio,rafCount:samples.length,median:intervals[Math.floor(intervals.length*.5)],p95:intervals[Math.floor(intervals.length*.95)],max:intervals.at(-1),resources:w.performance.getEntriesByType('resource').filter(r=>r.name.includes('crew-r55')&&r.name.endsWith('.webp')).map(r=>({name:r.name,duration:r.duration,decodedBodySize:r.decodedBodySize,transferSize:r.transferSize}))})}w.requestAnimationFrame(frame)})})()`)}}
 let sampleCount=0;
 try{
 await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:2,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 await goCity(city,true);await dismissGreeting();await closeMapIfOpen();
 if(city==='fulmine'){await fixturePrepare(city,'hangar',rec);await selectBuilding(city,'hangar');}else await safeTap('button.edificio[data-edificio=workshop]',30000);await sleep(700);
 let open=await rect('dialog.officina-urbana-staging[open]');if(!open){await safeTap('button.enter',20000);}
 await wait(()=>rect('#inside:not([hidden]) #stage'),'actual optical workshop',45000);
 // The stock workshop's initial active bay is Supporto; honor saved state if different.
 let first=await wait(async()=>{const x=await snap();return x?.ready==='true'&&x.frVisible==='visible'&&x.stage==='ready'?x:null},'actual optical worker visible',45000);let other=first.side==='support'?'mother':'support';rec.steps.push(await motion(first.side));rec.performance=[await perf(first.side)];
 // Actual ordinary navigation button, then other station.
 await safeTap(other==='mother'?'#motherTab':'#supportTab');await waitSide(other);rec.steps.push(await motion(other));rec.performance.push(await perf(other));
 // The actual machine button must still open its existing owned catalog.
 await safeTap(other==='mother'?'#motherMachine':'#supportMachine');await sleep(650);const detail=await details();rec.machineInteraction=detail;await capture(width+'-machine-catalog');
 const machineVis=await ev(`(()=>{const d=${docExpr(city)}?.querySelector('dialog.officina-urbana-staging[open] iframe')?.contentDocument;if(!d)return null;return [...d.querySelectorAll('dialog[open],iframe')].map(e=>({id:e.id,title:e.getAttribute('title'),text:(e.textContent||'').slice(0,400),visible:e.getBoundingClientRect().width>0}))})()`);rec.catalog=machineVis;let machineState=await snap();assert.equal(machineState.button,'true','native machine chooser expanded');rec.machineExpanded=machineState.button;
 await safeTap(other==='mother'?'#motherMachine':'#supportMachine');await sleep(250);
 await safeTap('button[data-r112-catalog-trigger]');await wait(()=>rect('dialog.r112-owned-catalog[open]'),'real owned machine catalog',15000);await sleep(1000);await capture(width+'-owned-machine-catalog');rec.ownedCatalog=true;
 if(city==='acqua'||city==='luce'){rec.nativeWarm=await ev(`(async()=>{const v=${docExpr(city)}?.querySelector('dialog.officina-urbana-staging[open] iframe')?.contentWindow;if(!v)return null;const p=${city==='acqua'?'v.__eclissiR155AcquaWorkshopWarm':'v.__eclissiR147LuceWorkshopWarm'};const result=await p;return {promise:!!p,decodedLegacy:!!result&&Object.values(result).some(x=>x instanceof v.Image&&x.naturalWidth>0),compressedPending:v.__eclissiWorkshopBlobWarm?.size??null};})()`);assert.equal(rec.nativeWarm.promise,true,'official Acqua prewarm invoked');assert.equal(rec.nativeWarm.decodedLegacy,false,'paged Acqua does not decode two monolithic atlas elements');assert.equal(rec.nativeWarm.compressedPending,0,'both actor pagers consumed all compressed warm pages');}
 rec.result='PASS';
 }catch(e){rec.result='FAIL';rec.error=String(e);await capture(width+'-failure').catch(()=>{});rec.diagnostics=await details().catch(()=>null);}
 rec.errors=errors;rec.dialogs=dialogs;rec.httpErrors=httpErrors;rec.networkFailures=networkFailures;rec.warnings=warnings;if(errors.length)rec.result='FAIL';rec.observed=[...observed].filter(x=>x.includes('/officine/'));rec.patched=[...patched];console.log('R158 regional workshop',JSON.stringify(rec));writeFileSync(join(out,'report.json'),JSON.stringify(rec,null,2));if(rec.result!=='PASS')process.exitCode=1;
 }finally{socket?.close();proc.kill();server.close();}

