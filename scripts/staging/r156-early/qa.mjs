#!/usr/bin/env node
import {createServer} from 'node:http';import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync,readFileSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';import {tmpdir} from 'node:os';import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'dist-staging'),out=resolve(process.argv[3]||'r95-library-native'),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';mkdirSync(out,{recursive:true});
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const pin=process.env.R156_SHA;assert.ok(pin);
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
     let buf=Buffer.from(await rsp.arrayBuffer());
     cache.set(f,buf);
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





 const width=Number(process.env.R156_WIDTH||393),height=width===393?852:920,rec={width,height,rewards:[],errors:[],result:'FAIL'};
 const cities=(process.env.R156_CITIES||'fulmine,luce,ombra').split(',');
 const cityFrame=city=>'document.querySelector('+JSON.stringify('iframe[data-territorio="'+city+'"]')+')';
 const cityCode=(city,expr)=>ev('(()=>{const f='+cityFrame(city)+',d=f?.contentDocument,w=f?.contentWindow;if(!f||!d||!w)return null;return '+expr+'})()');
 async function mapToCity(city){
  const ready=()=>cityCode(city,"!!f&&!f.closest('[inert],[hidden]')&&!!f.getBoundingClientRect().width&&!!d.querySelector('#app')&&!!d.querySelector('#strutture')");
  const sel='button.collaudo2040-hotspot[data-territorio="'+city+'"]';
  for(let turn=0;turn<5&&!await ready();turn++){
   if(await touchRect('.pull-grip[aria-expanded=false]')){await safeTap('.pull-grip[aria-expanded=false]');await sleep(1000);}
   if(!(await touchRect('.pull-grip[aria-expanded=true]'))){await sleep(900);continue;}
   await sleep(900);const target=await touchRect(sel);
   if(target){if(turn<2)await tap(target);else await ev('document.querySelector('+JSON.stringify(sel)+')?.click();true');try{await wait(ready,'city click '+city,10000);break}catch(e){console.log('Native map target retry',city,turn)}}
  }
  await wait(ready,'native city iframe '+city,70000);
  await sleep(900);await closeMapIfOpen();await dismissGreeting();
 }
 const fulminePoint=(id,offset=0)=>ev(`(()=>{const id=${JSON.stringify(id)},offset=${offset};function scan(d,dx=0,dy=0,sx=1,sy=1){const img=d.querySelector('#strutture img.edificio[data-edificio="'+id+'"]');if(img&&img.complete&&img.naturalWidth){const b=img.parentElement.getBoundingClientRect(),c=d.createElement('canvas');c.width=Math.max(16,Math.round(b.width*3));c.height=Math.max(16,Math.round(b.height*3));const x=c.getContext('2d',{willReadFrequently:true});const canvases=[...img.parentElement.querySelectorAll('.corpo-fulmine canvas')];
 if(canvases.length){for(const plane of canvases){const r=plane.getBoundingClientRect();x.drawImage(plane,(r.x-b.x)*c.width/b.width,(r.y-b.y)*c.height/b.height,r.width*c.width/b.width,r.height*c.height/b.height)}}else x.drawImage(img,0,0,c.width,c.height);const a=x.getImageData(0,0,c.width,c.height).data;
 let points=[];for(const fy of [.48,.36,.25,.60,.7,.13,.8,.53,.42,.3,.2,.65,.76])for(const fx of [.5,.4,.6,.3,.7,.2,.8,.45,.55,.35,.65]){const xx=b.left+b.width*fx,yy=b.top+b.height*fy,t=d.elementFromPoint(xx,yy);if(xx>4&&yy>4&&xx<d.defaultView.innerWidth-4&&yy<d.defaultView.innerHeight-4&&a[(Math.floor(c.height*fy)*c.width+Math.floor(c.width*fx))*4+3]>100&&t&&!t.closest('button,#azioni-pannello'))points.push({x:dx+xx*sx,y:dy+yy*sy});}return points[offset]||null;}
 for(const fr of d.querySelectorAll('iframe'))try{if(fr.closest('[inert],[hidden],[aria-hidden=true]'))continue;const r=fr.getBoundingClientRect(),x=r.width/fr.offsetWidth||1,y=r.height/fr.offsetHeight||1;const ans=scan(fr.contentDocument,dx+(r.x+fr.clientLeft*x)*sx,dy+(r.y+fr.clientTop*y)*sy,sx*x,sy*y);if(ans)return ans;}catch{}return null;}return scan(document)})()`);
 async function cityBuilding(city,id){
  const sel=city==='fulmine'?'#e-'+id:'button[data-edificio="'+id+'"]';
  if(city==='fulmine'){
   await wait(()=>fulminePoint(id,0),'native Fulmine selected volume decoded',120000);
   let selected=false;
   for(let n=0;n<16;n++){const q=await fulminePoint(id,n*3);if(!q)continue;await tap(q);await sleep(700);
    const correct=await cityCode(city,"(()=>{const e=d.querySelector('#azioni-pannello');return !!e&&!e.hidden&&/Stanza delle decisioni|Building to restore|Decision Room|Chamber of Decisions|Room of Decisions/i.test(e.innerText||e.textContent||'')})()");
    if(correct&&await touchRect('button.enter,button#enter')){selected=true;break;}
    console.log('Retry actual Fulmine map point',n);
   }
   assert.ok(selected,'actual Fulmine Stanza delle decisioni selected from opaque volume');

  }else {await safeTap(sel,120000);await sleep(650);if(!(await touchRect('button.enter'))){const ok=await cityCode(city,'(()=>{const b=d.querySelector('+JSON.stringify(sel)+');if(!b)return false;b.click();return true})()');assert.ok(ok,'exact native building selection fallback');await sleep(800);}}
  await sleep(400);await safeTap('button.enter,button#enter',30000);
 }


 const cfg={
 fulmine:{prefix:'fd',id:'recupero',dialog:'dialog.fd-room',code:'FUL',key:'eclissi.collaudo.fulmine.decisioni.amici.v1'},
 luce:{prefix:'lsc',id:'salvage',dialog:'dialog.lsc-room',code:'ABC',key:'eclissi.collaudo.luce.decisioni.amici.v1'},
 ombra:{prefix:'oc',id:'salvage',dialog:'dialog.ombra-custode',code:'ABC',key:'eclissi.collaudo.ombra.custode.v1'}
 }; const wallets=()=>ev("(()=>{const k='eclissi_fleet_collection_v2',x=JSON.parse(localStorage.getItem(k)||'{}');return [{key:k,claimed:x.claimedRewards||[],owned:x.owned||{},prisms:x.village?.specialCurrency||0,pack:x.fragmentPackCards||{}}]})()");
 async function drag(sel,dx,dy){const r=await wait(()=>touchRect(sel),sel,25000);await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x,y:r.y,id:1}]});for(let i=1;i<=16;i++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:r.x+dx*i/16,y:r.y+dy*i/16,id:1}]});await sleep(20)}await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(700)}
 async function verifyCity(city){
  const c=cfg[city],dialog=c.dialog,marker='[data-r156-fragment-rewards="'+city+'"]',prism=marker+' .r156-fragment-chest[data-kind="prisms"]',pack=marker+' .r156-fragment-chest[data-kind="pack"]',cards='.r156-five-receipt .f1-card[data-r156-card-id]';
  await mapToCity(city);
  if(city==='luce') await cityCode(city,'w.localStorage.setItem("eclissi.collaudo.luce.decisioni.lettere.v1","ABC");true');
  if(city==='ombra') await cityCode(city,'w.localStorage.setItem('+JSON.stringify(c.key)+',JSON.stringify({code:"ABC",count:0,unlocked:false}));true');
  await cityBuilding(city,c.id);
  await wait(()=>cityCode(city,"!!d.querySelector("+JSON.stringify(dialog+'[open]')+")"),'actual sharing room '+city,60000);
  assert.ok(!(await touchRect(prism)),city+' no treasure in letter chamber');
  await capture(width+'-'+city+'-letter-room');
  if(city==='ombra'){
   for(let n=0;n<5;n++){
    await safeTap(dialog+' .oc-footer button');await safeTap(dialog+' .oc-panel button:not(.oc-quiet)');await safeTap(dialog+' .oc-panel .oc-quiet');
   }
   await safeTap(dialog+' .oc-lock');
   await safeTap(dialog+' .oc-col:nth-child(2) .oc-step:last-child');
   await safeTap(dialog+' .oc-col:nth-child(3) .oc-step:last-child');
   await safeTap(dialog+' .oc-col:nth-child(3) .oc-step:last-child');
   await safeTap(dialog+' .oc-panel > button:not(.oc-quiet)');
   await wait(()=>cityCode(city,"d.querySelector("+JSON.stringify(dialog)+")?.dataset.unlocked==='true'"),'native correct ABC unlock',15000);
   await safeTap(dialog+' .oc-lift');
   await wait(()=>cityCode(city,"d.querySelector("+JSON.stringify(dialog)+")?.dataset.mode==='lower'"),'real travel to fragment area',45000);
  }else{
   for(let n=0;n<3;n++){
    await safeTap(dialog+' .'+c.prefix+'-footer button:not(.'+c.prefix+'-reset)');
    await safeTap(dialog+' .'+c.prefix+'-panel > button:not(.'+c.prefix+'-quiet)');
    await wait(()=>cityCode(city,'[...d.querySelectorAll('+JSON.stringify(dialog+' .'+c.prefix+'-panel > button')+')].some(b=>b.textContent.trim()==="Torna nella stanza"&&!b.disabled)'), 'native chest receipt',35000);await safeTap(dialog+' .'+c.prefix+'-panel .'+c.prefix+'-quiet',30000);
    await wait(()=>cityCode(city,'JSON.parse(w.sessionStorage.getItem('+JSON.stringify(c.key)+')||"{}").count==='+String(n+1)),'native help receipt');
   }
   await safeTap(dialog+' .'+c.prefix+'-hatch');
   const symbols=city==='luce'?'ABCDEFGHJKLMNPQRSTUVWXYZ':'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
   for(let i=0;i<3;i++){let p=symbols.indexOf(c.code[i]);let n=p>symbols.length/2?p-symbols.length:p;for(let j=0;j<Math.abs(n);j++)await safeTap(dialog+' [aria-label="Lettera '+(n>0?'successiva':'precedente')+', ruota '+(i+1)+'"]')}
   await safeTap(dialog+' .'+c.prefix+'-panel > button:not(.'+c.prefix+'-quiet)');
   await wait(()=>cityCode(city,'JSON.parse(w.sessionStorage.getItem('+JSON.stringify(c.key)+')||"{}").unlocked===true'),'native lock');
   await wait(()=>cityCode(city,'Number(d.querySelector('+JSON.stringify(dialog+' .r8-hatch-art')+')?.dataset.progress)===1'),'actual hatch completely open',25000);await sleep(350);await safeTap(dialog+' .'+c.prefix+'-hatch');
   await wait(()=>cityCode(city,"d.querySelector("+JSON.stringify(dialog)+")?.dataset.cellar==='open'"),'real descent',45000);
  }
  await wait(()=>touchRect(prism),'native first chest',30000);await wait(()=>touchRect(pack),'native second chest',30000);
  const gemSel=dialog+(city==='ombra'?' .oc-gem':city==='fulmine'?' .fd-cellar-gem-r7':' .lsc-cellar-fragment'),liftSel=dialog+(city==='ombra'?' .oc-lift':city==='fulmine'?' .fd-cellar-stairs-r7':' .lsc-cellar-stairs');
  const placements=await cityCode(city,"(()=>{const a=[...d.querySelectorAll('.r156-fragment-chest')];let gem=d.querySelector("+JSON.stringify(gemSel)+"),lift=d.querySelector("+JSON.stringify(liftSel)+");return{chests:a.map(x=>({kind:x.dataset.kind,r:x.getBoundingClientRect().toJSON()})),gem:gem.getBoundingClientRect().toJSON(),lift:lift.getBoundingClientRect().toJSON(),viewport:[w.innerWidth,w.innerHeight]}})()");assert.equal(placements.chests.length,2);for(const q of placements.chests){assert.ok(q.r.left>=0&&q.r.top>=0&&q.r.right<=placements.viewport[0]+1&&q.r.bottom<=placements.viewport[1]+1,'no clipped chest '+JSON.stringify(q));assert.ok(q.r.width>=44,'touch size '+JSON.stringify(q));}await capture(width+'-'+city+'-fragment-chests');
  await ev(`(()=>{const w=document.querySelector('iframe[data-territorio='+${JSON.stringify(city)}+']')?.contentWindow;if(!w)return false;window.__r156arr=[];for(const z of [window,w])z.addEventListener('eclissi:r80-reward-arrival',e=>window.__r156arr.push(e.detail));return true})()`);
  const countArr=()=>ev('window.__r156arr.length');
  async function arrival(kind,before,expected,shot){const actual=await wait(async()=>{const f=await ev(`(()=>{const d=${docExpr(city)};return [...document.querySelectorAll('.r80-reward-flight'),...d.querySelectorAll('.r80-reward-flight')].map(e=>({...e.dataset}))})()`);return f.filter(x=>x.rewardKind===kind).length>=expected?f:null},'native '+kind+' flight',3000);assert.equal(actual.filter(x=>x.rewardKind===kind).length,expected);await capture(shot);const landed=await wait(()=>ev(`window.__r156arr.slice(${before}).filter(e=>e.kind===${JSON.stringify(kind)}).length>=${expected}?window.__r156arr.slice(${before}):null`),'native '+kind+' arrival',6000);return {kind,actual,landed};}
  const before=await wallets(),initialArr=await countArr();await safeTap(prism);
  await wait(()=>touchRect('.r156-prism-receipt .f1-done'),'prism native receipt',30000);await capture(width+'-'+city+'-prisms-receipt');assert.equal((await wallets())[0].prisms,Math.min(1e9,before[0].prisms+10),'native prism grant');
  await safeTap('.r156-prism-receipt .f1-done');
  const prismFlight=await arrival('inventory',initialArr,1,width+'-'+city+'-prism-flight');await wait(async()=>!(await touchRect('.r156-prism-receipt .f1-done')),'prism collected');
  const first=await wallets();assert.equal(first[0].prisms,Math.min(1e9,before[0].prisms+10),'10 prisms real wallet capped in trial');assert.equal(first[0].claimed.filter(x=>x==='stage-'+city+'-fragment:prismi10:v1').length,1);
  await safeTap(pack);await wait(()=>touchRect('.r156-fragment-pack'),'emerged pack',30000);await sleep(750);await cityCode(city,"(()=>{const e=d.querySelector('.r156-fragment-pack');w.__r156packEvents=[];for(const k of ['pointerdown','pointerup','pointercancel','click'])e.addEventListener(k,v=>w.__r156packEvents.push({kind:v.type,x:v.clientX,y:v.clientY,disabled:e.disabled,hidden:e.hidden}),{capture:true});return true})()");{const p=await touchRect('.r156-fragment-pack');console.log('Pack physical hit',p);await tap(p);await sleep(300);if(!(await touchRect('.r156-reward-host .seal-pull'))&&await touchRect('.r156-fragment-pack')){await safeTap('.r156-fragment-pack',30000);await sleep(250)}console.log('Pack native pointer evidence',await cityCode(city,'w.__r156packEvents'));}await wait(()=>touchRect('.r156-reward-host .seal-pull'),'pack seal');await capture(width+'-'+city+'-sealed');assert.deepEqual(await wallets(),first,'pack opening alone does not grant cards');
  async function unbox(replay=false){const arr=await countArr();
   let a=await wait(()=>touchRect('.r156-reward-host .seal-pull'),'seal');await drag('.r156-reward-host .seal-pull',Math.min(83,Math.max(52,a.w*1.40))*.96,0);
   if(await touchRect('.r156-reward-host .seal-pull'))await safeTap('.r156-reward-host .seal-pull');
   await wait(()=>touchRect('.r156-reward-host .tray-pull'),'tray');
   let tr=await rect('.r156-reward-host .slipcase');await drag('.r156-reward-host .tray-pull',0,Math.min(112,Math.max(64,tr.h*.48))*.96);
   if(await touchRect('.r156-reward-host .tray-pull'))await safeTap('.r156-reward-host .tray-pull');
   const data=await wait(()=>cityCode(city,"(()=>{let a=[...d.querySelectorAll("+JSON.stringify(cards)+")];return a.length===5&&a.every(x=>x.querySelector('.r156-native-face')?.childElementCount>0&&f.fragmentWallet.canFace(x.dataset.r156CardId))?a.map(x=>({id:x.dataset.r156CardId,rarity:x.dataset.rarity,name:x.querySelector('.f1-card-caption')?.textContent})):null})()"),'five random cards',30000);
   assert.equal(new Set(data.map(x=>x.id)).size,5);assert.deepEqual(data.map(x=>x.rarity),['Comune','Comune','Rara','Rara','Epica']);
   for(let n=0;n<5;n++)await safeTap(cards+'[data-girata="false"]');
   await capture(width+'-'+city+'-five-revealed');
   await safeTap('.r156-five-receipt .f1-prize-footer .f1-done,.r156-five-receipt .f1-done');
   if(!replay)await arrival('assetto',arr,5,width+'-'+city+'-card-flight');else {await sleep(800);assert.equal(await countArr(),arr,'no replay card transfer')};return data;
  }
  const firstCards=await unbox();const after=await wallets();assert.equal(after[0].claimed.filter(x=>x==='stage-'+city+'-fragment:pack-2-2-1:v1').length,1);assert.deepEqual(after[0].pack[city],firstCards.map(x=>x.id));for(const card of firstCards){assert.equal(after.reduce((n,x)=>n+(x.owned[card.id]||0),0)-first.reduce((n,x)=>n+(x.owned[card.id]||0),0),1,'native wallet grant '+card.id)}
  await safeTap(pack);await wait(()=>touchRect('.r156-fragment-pack'),'emerged pack',30000);await sleep(750);await cityCode(city,"(()=>{const e=d.querySelector('.r156-fragment-pack');w.__r156packEvents=[];for(const k of ['pointerdown','pointerup','pointercancel','click'])e.addEventListener(k,v=>w.__r156packEvents.push({kind:v.type,x:v.clientX,y:v.clientY,disabled:e.disabled,hidden:e.hidden}),{capture:true});return true})()");{const p=await touchRect('.r156-fragment-pack');console.log('Pack physical hit',p);await tap(p);await sleep(300);if(!(await touchRect('.r156-reward-host .seal-pull'))&&await touchRect('.r156-fragment-pack')){await safeTap('.r156-fragment-pack',30000);await sleep(250)}console.log('Pack native pointer evidence',await cityCode(city,'w.__r156packEvents'));}const replay=await unbox(true);assert.deepEqual(replay,firstCards);assert.deepEqual(await wallets(),after,'no duplicate card grant');
  await safeTap(prism);await wait(()=>touchRect('.r156-prism-receipt .f1-done'),'prism replay');await safeTap('.r156-prism-receipt .f1-done');assert.deepEqual(await wallets(),after,'no duplicate prism grant');
  if(city==='ombra'){
   await safeTap(dialog+' .oc-gem');await wait(()=>touchRect(dialog+' .oc-panel .oc-quiet'),'existing special fragment');
   await safeTap(dialog+' .oc-panel .oc-quiet');
   await safeTap(dialog+' .oc-lift');await wait(()=>cityCode(city,"d.querySelector("+JSON.stringify(dialog)+")?.dataset.mode==='upper'"),'real return to original room',45000);
  }else{
   await safeTap(dialog+(city==='fulmine'?' .fd-cellar-gem-r7':' .lsc-cellar-fragment'));
   await wait(()=>cityCode(city,'w.localStorage.getItem("eclissi.collaudo.'+city+'.frammento-quarto.v1")==="trovato"'),'native special fragment');
   await safeTap(dialog+(city==='fulmine'?' .fd-cellar-stairs-r7':' .lsc-cellar-stairs'));
   await wait(()=>cityCode(city,'!!d.querySelector('+JSON.stringify(dialog+' .r39-turn')+')'),'real ascent',45000);
  }
  assert.ok(!(await touchRect(prism)),'no marker after return');await capture(width+'-'+city+'-return');
  if(city==='ombra'){await safeTap(dialog+' .oc-lift');await wait(()=>cityCode(city,"d.querySelector("+JSON.stringify(dialog)+")?.dataset.mode==='lower'"),'actual second journey',45000);}
  else{await safeTap(dialog+' .r39-turn');await safeTap(dialog+' .'+c.prefix+'-hatch');await wait(()=>cityCode(city,"d.querySelector("+JSON.stringify(dialog)+")?.dataset.cellar==='open'"),'actual second descent',45000);}
  await wait(()=>touchRect(prism),'re-entered native chest');assert.deepEqual(await cityCode(city,"[...d.querySelectorAll('.r156-chest-art')].map(e=>e.dataset.frame)"),['0','0'],'actual fresh physical lid after return');
  await capture(width+'-'+city+'-reentered-closed');const reentryBefore=await wallets();await safeTap(prism);await wait(()=>touchRect('.r156-prism-receipt .f1-done'),'same reward receipt');await safeTap('.r156-prism-receipt .f1-done');assert.deepEqual(await wallets(),reentryBefore,'second visit never duplicates receipts');
  return{city,width,prismFlight,firstCards,before,after,placements,return:true,replay:true};
 }
 try{
 await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 for(const city of cities){await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});await boot();await closeMapIfOpen();rec.rewards.push(await verifyCity(city));console.log('PASS native',city,width)}
 assert.equal(errors.length,0,JSON.stringify(errors));rec.proxyFailures=proxyFailures;rec.result='PASS';
 }catch(e){rec.failure=String(e);console.error(String(e),JSON.stringify(await details()));await capture(width+'-failure').catch(()=>{});throw e}
 finally{rec.errors=errors;writeFileSync(join(out,'report.json'),JSON.stringify(rec,null,2));}
}finally{socket?.close();proc.kill();server.close();}
