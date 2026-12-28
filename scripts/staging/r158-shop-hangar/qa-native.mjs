#!/usr/bin/env node
import {createServer} from 'node:http';import {spawn} from 'node:child_process';
import {existsSync,createReadStream,statSync,mkdirSync,writeFileSync,mkdtempSync,readFileSync} from 'node:fs';
import {resolve,join,extname} from 'node:path';import {tmpdir} from 'node:os';import assert from 'node:assert/strict';
const dir=resolve(process.argv[2]||'dist-staging'),out=resolve(process.argv[3]||'r95-library-native'),publicRoot=resolve('public'),prefix='/test7/collaudo-gioco/';mkdirSync(out,{recursive:true});
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mjs':'text/javascript','.glb':'model/gltf-binary','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
const pin=process.env.R158_SHA;assert.ok(pin);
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





 const width=Number(process.env.R158_WIDTH||393),height=width===393?852:920,rec={width,height,rewards:[],errors:[],result:'FAIL'};
 const cities=(process.env.R158_CITIES||'home,fulmine,luce,acqua,ombra,metallo,ghiaccio,vento,fuoco,terra,gravita').split(',');
 const cityFrame=city=>'document.querySelector('+JSON.stringify('iframe[data-territorio="'+city+'"]')+')';
 const cityCode=(city,expr)=>ev('(()=>{const f='+cityFrame(city)+',d=f?.contentDocument,w=f?.contentWindow;if(!f||!d||!w)return null;return '+expr+'})()');
 async function mapToCity(city){
  const sel='button.collaudo2040-hotspot[data-territorio="'+city+'"]',active='.pull-sheet[data-open=true][data-moving=false] '+sel;
  const arrived=()=>cityCode(city,"!!f&&!f.hidden&&!f.closest('[hidden],[inert],[aria-hidden=true]')&&!!d?.querySelector('#app')&&!!d.querySelector('#strutture')&&f.getClientRects().length>0");
  for(let k=0;k<5;k++){
   await closeMapIfOpen();await safeTap('.pull-grip[aria-expanded=false]',25000);
   await wait(()=>touchRect(active),'active settled map point '+city,35000);await sleep(600);
   await tap(await wait(()=>touchRect(active),'native map tap '+city,15000));
   if(await wait(arrived,'active city '+city,9000).catch(()=>false))break;
   // Same visible live button fallback after touch misses, never spoof the app.
   if(await touchRect(active)){console.log('Native map tap missed, exact active map fallback '+city);await ev('document.querySelector('+JSON.stringify(active)+')?.click();true');if(await wait(arrived,'active city fallback '+city,12000).catch(()=>false))break}
  }
  await wait(arrived,'native city iframe '+city,120000);await sleep(1200);await closeMapIfOpen();await dismissGreeting();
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

 async function cityBuilding(city,id){
  const sel=city==='fulmine'?'#e-'+id:'button[data-edificio="'+id+'"]';
  if(city==='fulmine'){
   const intro=await byText('^Entra in città$|^Enter the city$');if(intro){await tap(intro);await sleep(650)}
   assert.ok(await wait(fulminePlot,'actual opaque Fulmine shop selected',50000));
  }else {await safeTap(sel,120000);await sleep(650);if(!(await touchRect('button.enter'))){const ok=await cityCode(city,'(()=>{const b=d.querySelector('+JSON.stringify(sel)+');if(!b)return false;b.click();return true})()');assert.ok(ok,'exact native building selection fallback');await sleep(800);}}
  await sleep(400);const target=await wait(()=>touchRect('button.enter,button#enter,button[data-action=enter]')||byText('^Entra$|^Enter$'),'real building entry '+city,35000);await tap(target);
 }



 const mode=process.env.R158_MODE||'shops';
 const finder="function find(d){const m=d.querySelector('.market-room');if(m&&m.getClientRects().length&&!m.closest('[hidden],[inert]'))return m;for(const f of d.querySelectorAll('iframe'))try{if(!f.hidden&&!f.closest('[hidden],[inert]')){const a=find(f.contentDocument);if(a)return a}}catch{}return null}";
 const readM=expression=>ev('(()=>{'+finder+';const m=find(document);if(!m)return null;return '+expression+'})()');
 const npc=()=>readM("(()=>{const c=m.querySelector('canvas.home-bar-clerk-r34');if(!c||!c.dataset.frame)return null;const t=c.getBoundingClientRect(),ctx=c.getContext('2d'),d=ctx.getImageData(0,0,c.width,c.height).data;let L=c.width,R=0,T=c.height,B=0,N=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>16){L=Math.min(L,x);R=Math.max(R,x+1);T=Math.min(T,y);B=Math.max(B,y+1);N++}return{city:m.dataset.r126City,level:+m.dataset.r126Level,stop:m.querySelector('.market-walk')?.dataset.stop,locked:m.querySelector('.market-walk')?.dataset.r126ExchangeLocked,canvas:[c.width,c.height],rect:t.toJSON(),bbox:[L,T,R,B],opaque:N,frame:c.dataset.frame,phase:c.dataset.phase,x:c.dataset.x,park:c.dataset.park,sleep:c.dataset.r58Sleeping,visible:c.dataset.visible,entry:c.dataset.entrySide}})()");
 const saveClerk=async(city,stop)=>{const a=await wait(async()=>{let x=await npc();return x?.stop===stop&&x.sleep==='true'&&x.visible==='true'&&x.opaque>500?x:null},'native parked '+city+' '+stop,45000);await sleep(650);const b=await npc();assert.equal(a.x,b.x,'clerk must stop moving');assert.equal(a.frame,b.frame,'clerk must stop animated walking');assert.deepEqual(a.canvas,[330,390],'native full frame');assert.ok(a.bbox[0]>=0&&a.bbox[1]>=0&&a.bbox[2]<=a.canvas[0]&&a.bbox[3]<=a.canvas[1]);assert.ok(a.rect.width>15&&a.rect.height>30);const guide=await touchRect('.r126-guide-close');if(guide)await tap(guide);await sleep(200);await capture(width+'-'+city+'-'+stop+'-parked');const png=await readM("m.querySelector('.home-bar-clerk-r34').toDataURL()");writeFileSync(join(out,width+'-'+city+'-'+stop+'-canvas.png'),Buffer.from(png.split(',')[1],'base64'));return{...b,ratio:[a.canvas[0]/a.rect.width,a.canvas[1]/a.rect.height]}}
 async function moveTo(stop,left,city){await swipe('.market-walk',left,25000);await wait(async()=>{let n=await npc();return n?.stop===stop?n:null},'native shop stop '+city+' '+stop,25000);return await saveClerk(city,stop)}
 async function shop(city){
  if(city==='home')await enterHomeBuilding('shop','.market-room');
  else {await mapToCity(city);await cityBuilding(city,'shop')}
  const init=await wait(npc,'native clerk canvas '+city,45000);assert.equal(init.city,city);
  let observations=[];assert.equal(init.stop,'packs','entry current official packs');
  observations.push(await saveClerk(city,'packs'));
  observations.push(await moveTo('decks',false,city));
  observations.push(await moveTo('packs',true,city));
  observations.push(await moveTo('singles',true,city));
  const n=await npc();
  if(n.locked==='true'){await swipe('.market-walk',true,20000);await wait(async()=>{let z=await npc();return z?.stop==='singles'&&z.sleep==='true'},'locked exchange retains stopped clerk');observations.push(await saveClerk(city,'singles'))}
  else {observations.push(await moveTo('swap',true,city))}
  console.log('PASS SHOP',city,width,JSON.stringify(observations.map(x=>({stop:x.stop,frame:x.frame,size:x.canvas,ratio:x.ratio,park:x.park}))));
  return{city,observations};
 }
 const actor=()=>ev("(()=>{const q=document.querySelector('.machine-bay .bay-cell[aria-hidden=false]'),n=q?.querySelector('.hangar-native-r33[data-native-ready=true]'),c=n?.querySelector('canvas'),s=document.querySelector('.machine-bay .bay-stage');if(!n||!c||s?.dataset.arrival!=='ready')return null;const r=n.getBoundingClientRect(),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let L=c.width,R=0,T=c.height,B=0,N=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>16){L=Math.min(L,x);R=Math.max(R,x+1);T=Math.min(T,y);B=Math.max(B,y+1);N++}return{bay:+n.dataset.posto,canvas:[c.width,c.height],nativeHd:n.dataset.nativeHd,rect:r.toJSON(),bbox:[L,T,R,B],opaque:N,frame:+n.dataset.nativeFrame,task:n.dataset.lavoro,side:n.dataset.lato,label:c.getAttribute('aria-label'),atlasCanvas:c.toDataURL(),fallback:n.style.getPropertyValue('--tech-img')}})()");
 async function hangar(){
  await enterHomeBuilding('hangar','section.machine-bay');
  async function dismissGuide(){for(let j=0;j<12;j++){const b=await touchRect('.shg-residents[data-room=hangar][data-speaking=true] .shg-bubble-actions button:not(.shg-skip)')||await touchRect('.shg-residents[data-room=hangar][data-speaking=true] .shg-bubble-actions button.shg-skip');if(!b)break;await tap(b);await sleep(220)}}
  await dismissGuide();let observations=[];
  async function inspect(bay,name){await wait(async()=>{let a=await actor();return a?.bay===bay?a:null},'native technician '+name,40000);await dismissGuide();let snapshots={},deadline=Date.now()+39000;while(Date.now()<deadline){
    const a=await actor();if(!a||a.bay!==bay||a.nativeHd!=='true'||a.opaque<500){await sleep(90);continue}
    const k=a.task==='banco'&&a.side==='sinistra'?'bench-left':a.task==='banco'&&a.side==='destra'?'bench-right':a.task==='giro'?'turn':a.task==='passaggio'&&a.frame>=170&&a.frame<=201?'walk':null;
    if(k&&!snapshots[k]){assert.match(a.label,new RegExp(name,'i'));assert.ok(a.bbox[0]>=0&&a.bbox[1]>=0&&a.bbox[2]<=a.canvas[0]&&a.bbox[3]<=a.canvas[1]);assert.deepEqual(a.canvas,[288,384],'native HD actual canvas');assert.equal(a.nativeHd,'true');assert.ok(a.canvas[1]>=a.rect.height);const b={...a};delete b.atlasCanvas;b.ratio=[a.canvas[0]/a.rect.width,a.canvas[1]/a.rect.height];snapshots[k]=b;writeFileSync(join(out,width+'-'+name+'-'+k+'-canvas.png'),Buffer.from(a.atlasCanvas.split(',')[1],'base64'));await capture(width+'-'+name+'-'+k)}
    if(Object.keys(snapshots).length>=4)break;await sleep(100)
   }assert.equal(Object.keys(snapshots).length,4,'missing motion checkpoints '+name+' '+JSON.stringify(Object.keys(snapshots)));observations.push({name,bay,snapshots});console.log('PASS NATIVE HANGAR',name,width,JSON.stringify(snapshots))
  }
  await inspect(0,'Tessa');await swipe('.machine-bay .bay-stage',false,20000);await inspect(1,'Rafi');await swipe('.machine-bay .bay-stage',true,20000);await wait(async()=>{let a=await actor();return a?.bay===0},'back mother',20000);await swipe('.machine-bay .bay-stage',true,20000);await inspect(2,'Noran');
  return observations
 }
 try{
 await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 if(mode==='hangar'){
  await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});await boot();
  // Disposable fixture unlocks all three bays; no acquisition or machine behavior is modified.
  await ev("(()=>{const k='eclissi_fleet_collection_v2',s=JSON.parse(localStorage.getItem(k)||'{}');s.village={...s.village,tracks:{...s.village?.tracks,hangar:{level:3,job:null}}};localStorage.setItem(k,JSON.stringify(s));return true})()");
  await boot();await closeMapIfOpen();rec.hangar=await hangar();
 }else for(const city of cities){await send('Storage.clearDataForOrigin',{origin:baseOrigin,storageTypes:'all'});await boot();await closeMapIfOpen();if(city==='home'){
  await ev("(()=>{const k='eclissi_fleet_collection_v2',s=JSON.parse(localStorage.getItem(k)||'{}');s.village={...s.village,tracks:{...s.village?.tracks,shop:{level:5,job:null}}};localStorage.setItem(k,JSON.stringify(s));return true})()");await boot();
 }rec.rewards.push(await shop(city))}
 rec.proxyFailures=proxyFailures;assert.equal(errors.length,0,JSON.stringify(errors));rec.result='PASS';
 }catch(e){rec.failure=String(e);console.error(String(e),JSON.stringify(await details()));await capture(width+'-failure').catch(()=>{});throw e}
 finally{rec.errors=errors;writeFileSync(join(out,'report.json'),JSON.stringify(rec,null,2));}
}finally{socket?.close();proc.kill();server.close();}
